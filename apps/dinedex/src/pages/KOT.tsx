import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, Loader } from '@/components/ui'
import { FilterBar, FilterSelect } from '@/components/ui/FilterBar'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useKOT, useOrders, useNotifications } from '@/hooks/api'
import { usePrint } from '../hooks/usePrint'
import { useToast } from '@/contexts/ToastContext'
import { supabase } from '@/lib/supabase'
import { generateKOTLayoutHTML, getKOTLayoutStructure, type KOTLayoutData, type KOTLayoutSettings } from '../utils/kotLayoutUtils'

// Types for KOT items
interface KOTItem {
  kotId: string
  kotNumber: string
  orderId: string
  orderNumber: string
  orderType: string
  tableName: string
  status: string
  priority: string
  createdAt: string
  itemId: string
  itemName: string
  category: string
  quantity: number
  addOns: string[]
  notes: string | null
  prepTime: number
}

// KOT Settings interface (matching KOTSetting.tsx)
interface KOTSettings {
  printCount?: number
  fontSize?: number
  compactView?: boolean
  footerText?: string
  autoResetDaybook?: boolean
  lastResetDate?: string
  headingDetails?: {
    kotNo: boolean
    orderType: boolean
    table: boolean
    orderBy: boolean
    time: boolean
  }
  lineItemDetails?: {
    sn: boolean
    dishes: boolean
    qty: boolean
  }
  footerDetails?: {
    kotRemarks: boolean
    dishRemarks: boolean
    printedBy: boolean
    printedAt: boolean
  }
}

const KOT = () => {
  const navigate = useNavigate()
  const { currentRestaurant } = useSupabaseAuth()
  const currentUser = useCurrentUser()
  const toast = useToast()
  const restaurantId = currentRestaurant?.id || ''
  
  // Get KOT settings from restaurant settings
  const settings = (currentRestaurant?.settings as Record<string, unknown>) || {}
  const kotSettings = settings.kot_settings as KOTSettings | undefined

  const layoutSettings: KOTLayoutSettings = {
    headingDetails: kotSettings?.headingDetails || {
      kotNo: true,
      orderType: true,
      table: true,
      orderBy: true,
      time: true
    },
    lineItemDetails: kotSettings?.lineItemDetails || {
      sn: true,
      dishes: true,
      qty: true
    },
    footerDetails: kotSettings?.footerDetails || {
      kotRemarks: true,
      dishRemarks: true,
      printedBy: true,
      printedAt: true
    },
    footerText: kotSettings?.footerText || 'Thank You!',
    fontSize: kotSettings?.fontSize || 12
  }
  
  // Get reset date from KOT settings to filter old KOTs
  const lastResetDate = kotSettings?.lastResetDate

  // Use KOT hook for real data - disable autoFetch so we can pass reset date filter
  const { 
    kotList, 
    isLoading: kotLoading, 
    fetchKOT, 
    updateKOTStatus,
    markAsPrinted,
    getKOTStats 
  } = useKOT({ 
    restaurantId, 
    autoFetch: false // We'll fetch manually with reset date filter
  })

  // Use Print hook
  const { previewKOT, printKOT } = usePrint({
    restaurantInfo: {
      name: currentRestaurant?.name || 'Restaurant',
      address: currentRestaurant?.address || '',
      phone: currentRestaurant?.phone || '',
      email: currentRestaurant?.email || undefined,
    }
  })

  // Use Orders hook to get orders without KOT (for creating new KOTs)
  const { 
    orders: pendingOrders, 
    fetchOrders,
    updateOrderStatus,
    isLoading: ordersLoading 
  } = useOrders({ restaurantId })

  // Use Notifications hook for waiter notifications
  const { createNotification } = useNotifications({
    restaurantId: currentRestaurant?.id,
  })

  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<string>('kot')
  const [acknowledgingKotId, setAcknowledgingKotId] = useState<string | null>(null)

  // Fetch KOTs with reset date filter
  useEffect(() => {
    if (restaurantId) {
      // Fetch all KOTs, but filter by reset date if set
      fetchKOT({ resetDate: lastResetDate })
      fetchOrders({ status: ['pending', 'preparing', 'ready'] })
    }
  }, [restaurantId, fetchKOT, fetchOrders, lastResetDate])

  // Group KOTs by KOT ID (display complete KOTs, not individual items)
  const groupedKOTs = useMemo(() => {
    return kotList.map((kot) => {
      const order = kot.order
      const tableName = order?.table 
        ? order.table.name || `Table ${order.table.table_number}`
        : order?.order_type === 'delivery' ? 'Delivery' : 'Takeaway'
      
      const totalDishes = kot.items.length
      const totalQty = kot.items.reduce((sum, item) => sum + item.quantity, 0)
      
      return {
        kotId: kot.id,
        kotNumber: kot.kot_number,
        orderId: kot.order_id,
        orderNumber: order?.order_number || kot.order_id,
        orderType: order?.order_type || 'dine_in',
        tableName,
        tableNumber: order?.table?.table_number,
        status: kot.status,
        priority: kot.priority || 'normal',
        createdAt: kot.created_at,
        items: kot.items,
        totalDishes,
        totalQty,
        createdBy: kot.created_by_staff?.display_name || 'Staff'
      }
    })
  }, [kotList])

  // Filter KOTs
  const filteredKOTs = groupedKOTs.filter(kot => {
    const statusMatch = filterStatus === 'all' || kot.status === filterStatus
    return statusMatch
  })

  // Get stats from hook
  const stats = getKOTStats()
  const statusCounts = {
    pending: stats.pending,
    preparing: stats.preparing,
    ready: kotList.filter(k => k.status === 'completed').length, // completed KOT = ready to serve
  }

  // Loading state
  const isLoading = kotLoading || ordersLoading

  // Handle status updates - Kitchen workflow
  const handleAcknowledge = useCallback(async (kotId: string) => {
    // Prevent double-click
    if (acknowledgingKotId) return

    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Authentication Required', 'Please log in to acknowledge KOTs')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('kot', 'update_status')) {
        toast.error('Permission Denied', 'You do not have permission to acknowledge KOTs')
        return
      }
    }

    setAcknowledgingKotId(kotId)
    try {
      const success = await updateKOTStatus(kotId, 'acknowledged', currentUser.id || undefined)
      if (success) {
        toast.success('KOT Acknowledged', 'Kitchen has acknowledged the order')
        fetchKOT()
      } else {
        toast.error('Failed', 'Could not acknowledge KOT. Please try again.')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to acknowledge KOT'
      toast.error('Error', message)
    } finally {
      setAcknowledgingKotId(null)
    }
  }, [updateKOTStatus, fetchKOT, currentUser, toast, acknowledgingKotId])

  const handleStartPreparing = useCallback(async (kotId: string) => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('kot', 'update_status')) {
        return
      }
    }

    const success = await updateKOTStatus(kotId, 'preparing', currentUser.id || undefined)
    if (success) {
      fetchKOT()
    }
  }, [updateKOTStatus, fetchKOT, currentUser])

  const handleMarkCompleted = useCallback(async (kotId: string) => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('kot', 'update_status')) {
        return
      }
    }

    // Update KOT status to completed (this also updates order to 'ready')
    const success = await updateKOTStatus(kotId, 'completed', currentUser.id || undefined)
    if (!success) {
      toast.error('Failed to mark order as completed')
      return
    }

    // Get KOT with order info
    const kot = kotList.find(k => k.id === kotId)
    if (!kot?.order_id || !currentRestaurant?.id) {
      fetchKOT()
      return
    }

    // Get order details
    const { data: order } = await supabase
      .from('orders')
      .select('order_type, order_number, table:tables(table_number, name)')
      .eq('id', kot.order_id)
      .single()

    if (!order) {
      fetchKOT()
      return
    }

    // For delivery/takeaway orders, create/update delivery tracking
    if (order.order_type === 'delivery' || order.order_type === 'takeaway') {
      const { data: existingTracking } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('order_id', kot.order_id)
        .maybeSingle()

      if (!existingTracking) {
        await supabase
          .from('order_delivery_tracking')
          .insert({
            order_id: kot.order_id,
            restaurant_id: currentRestaurant.id,
            status: 'ready_for_pickup',
          })
      } else {
        await supabase
          .from('order_delivery_tracking')
          .update({
            status: 'ready_for_pickup',
            picked_up_by: null,
            picked_up_at: null,
            delivered_by: null,
            delivered_at: null,
            released_by: null,
            released_at: null,
            release_reason: null,
          })
          .eq('id', existingTracking.id)
      }
    }

    // MANDATORY: Notify ALL waiters using permission matrix
    try {
      // Get waiter role ID from roles table
      const { data: waiterRole } = await supabase
        .from('roles')
        .select('id')
        .eq('name', 'Waiter')
        .maybeSingle()

      if (waiterRole) {
        // Get all active waiters for this restaurant
        const { data: waiters } = await supabase
          .from('staff')
          .select('id, user_id')
          .eq('restaurant_id', currentRestaurant.id)
          .eq('role_id', waiterRole.id)
          .eq('status', 'active')

        if (waiters && waiters.length > 0) {
          const orderNumber = order.order_number || 'Order'
          const tableInfo = order.table?.table_number
            ? `Table ${order.table.table_number}`
            : order.order_type === 'delivery'
              ? 'Delivery'
              : 'Takeaway'

          // Create notifications for ALL waiters
          for (const waiter of waiters) {
            await createNotification({
              title: 'New Order Ready',
              message: `${orderNumber} is ready for pickup (${tableInfo})`,
              type: 'order_ready',
              priority: 'high',
              action_url: '/dinedex/staff-portal/dashboard',
              action_data: { order_id: kot.order_id },
              user_id: waiter.user_id || waiter.id,
              restaurant_id: currentRestaurant.id,
            })
          }
        }
      }
    } catch (error) {
      console.error('Failed to notify waiters:', error)
      // Don't fail the whole operation, but log the error
    }

    // Show success message
    toast.success('Order marked as ready! Waiters have been notified.')
    fetchKOT()
  }, [updateKOTStatus, fetchKOT, currentUser, kotList, currentRestaurant, createNotification, toast])


  const handlePrintKOT = useCallback(async (kotId: string) => {
    // Find the KOT data
    const kot = kotList.find(k => k.id === kotId)
    if (!kot) return

    const order = kot.order
    const tableName = order?.table 
      ? order.table.name || `Table ${order.table.table_number}`
      : order?.order_type === 'delivery' ? 'Delivery' : 'Takeaway'
    
    // Convert to KOTLayoutData format
    const layoutData: KOTLayoutData = {
      kotNumber: kot.kot_number,
      orderType: order?.order_type || 'dine_in',
      tableName: order?.table ? tableName : undefined,
      orderBy: kot.created_by_staff?.display_name || undefined,
      orderAt: kot.created_at,
      items: kot.items.map(item => ({
        name: item.item_name,
        quantity: item.quantity,
        notes: item.notes || undefined,
        addOns: item.addons ? (Array.isArray(item.addons) ? item.addons.map((a: any) => a.name || a) : []) : undefined,
      })),
      totalDishes: kot.items.length,
      totalQty: kot.items.reduce((sum, item) => sum + item.quantity, 0),
      kotRemarks: kot.notes || undefined,
      printedBy: kot.created_by_staff?.display_name || undefined,
      printedAt: new Date().toISOString(),
    }

    // Mark as printed
    await markAsPrinted(kotId)
    
    // Generate HTML using shared layout utility
    const html = generateKOTLayoutHTML(layoutData, layoutSettings)
    
    // Open print preview window
    const printWindow = window.open('', '_blank', 'width=800,height=600')
    if (printWindow) {
      printWindow.document.write(html)
      printWindow.document.close()
    }
  }, [kotList, markAsPrinted, layoutSettings])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'sent_to_kitchen': return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'acknowledged': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'preparing': return 'bg-orange-100 text-orange-700 border-orange-200'
      case 'completed': return 'bg-green-100 text-green-700 border-green-200'
      case 'served': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'rush': return 'bg-red-500 text-white'
      case 'vip': return 'bg-purple-500 text-white'
      default: return ''
    }
  }

  const getCategoryBg = (category: string) => {
    switch (category) {
      case 'Momo': return 'from-red-500 to-rose-600'
      case 'Noodles': return 'from-yellow-500 to-amber-600'
      case 'Main Course': return 'from-orange-500 to-red-600'
      case 'Beverages': return 'from-blue-500 to-indigo-600'
      case 'Desserts': return 'from-pink-500 to-rose-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    return `${diffHours}h ago`
  }

  const tabs = [
    { id: 'orders', label: 'Orders' },
    { id: 'tables', label: 'Tables' },
    { id: 'kot', label: 'KOT', badge: statusCounts.pending + statusCounts.preparing }
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'sent_to_kitchen', label: 'Sent to Kitchen' },
    { value: 'acknowledged', label: 'Acknowledged' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'completed', label: 'Completed' },
    { value: 'served', label: 'Served' }
  ]

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'Momo', label: 'Momo' },
    { value: 'Noodles', label: 'Noodles' },
    { value: 'Main Course', label: 'Main Course' },
    { value: 'Beverages', label: 'Beverages' },
    { value: 'Desserts', label: 'Desserts' }
  ]

  const handleTabChange = (tabId: string) => {
    if (tabId === 'orders') {
      navigate('/dinedex/orders')
    } else if (tabId === 'tables') {
      navigate('/dinedex/tables')
    } else {
      setActiveTab(tabId)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Kitchen Display"
          subtitle="Kitchen Order Tickets - Track and manage orders"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => window.print()}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
            }
          >
            Print All
          </ActionButton>
        </PageHeader>

        {/* Tabs with POS Button */}
        <div className="flex items-center justify-between mb-6">
          <TabGroup
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            theme="orange"
            className="flex-1"
          />
          <ActionButton
            variant="outline"
            size="md"
            onClick={() => navigate('/dinedex/pos')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            }
            className="ml-4"
          >
            POS
          </ActionButton>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Pending"
            value={isLoading ? '...' : statusCounts.pending}
            trend="Waiting"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }
            label="Preparing"
            value={isLoading ? '...' : statusCounts.preparing}
            trend="In kitchen"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            }
            label="Ready"
            value={isLoading ? '...' : statusCounts.ready}
            trend="To serve"
            trendType="up"
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
            label="Total KOTs"
            value={isLoading ? '...' : filteredKOTs.length}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
        </div>

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSelect
            label="Status:"
            value={filterStatus}
            onChange={setFilterStatus}
            options={statusOptions}
          />
        </FilterBar>

        {/* KOT Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading kitchen orders..." />
          </div>
        ) : !restaurantId ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
            title="Restaurant Not Connected"
            description="Please log in with your restaurant account to view kitchen orders."
            action={
              <ActionButton variant="primary" href="/dinedex/login">
                Login to Restaurant
              </ActionButton>
            }
          />
        ) : filteredKOTs.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="currentColor" viewBox="0 0 64 64"><path d="M58.606,31.687c-0.364-0.567-0.903-0.975-1.521-1.255C56.466,30.152,55.755,30.001,55,30H41.375 c-0.111,0-0.213,0.029-0.313,0.063C40.963,30.029,40.861,30,40.75,30H6c-0.552,0-1,0.447-1,1v7c0.004,2.207,1.793,3.996,4,4h28.75 c2.207-0.004,3.996-1.793,4-4v-2H55c1.007-0.003,1.935-0.267,2.673-0.756c0.368-0.246,0.692-0.553,0.933-0.931 C58.848,33.938,59.001,33.481,59,33C59.001,32.519,58.848,32.062,58.606,31.687z M39.162,39.412C38.794,39.777,38.299,40,37.75,40 H9c-0.549,0-1.044-0.223-1.412-0.588C7.223,39.045,7,38.55,7,38v-6h32.75v6C39.75,38.55,39.527,39.045,39.162,39.412z M56.92,33.239c-0.093,0.15-0.316,0.354-0.657,0.507C55.925,33.899,55.482,34.001,55,34H41.75v-2H55 c0.643-0.003,1.215,0.184,1.564,0.42c0.175,0.116,0.293,0.241,0.356,0.341C56.983,32.863,56.999,32.932,57,33 C56.999,33.068,56.983,33.137,56.92,33.239z"/><path d="M10,34c-0.552,0-1,0.447-1,1v2c0,0.553,0.448,1,1,1s1-0.447,1-1v-2C11,34.447,10.552,34,10,34z"/><path d="M11.524,16.687c-1.128,1.549-1.528,3.164-1.524,4.569c0.015,2.819,1.472,4.789,1.524,4.876 c0.324,0.447,0.95,0.547,1.397,0.223c0.446-0.323,0.545-0.946,0.224-1.394h0l-0.002-0.003l0,0 c-0.036-0.036-1.157-1.693-1.143-3.702c0.004-1.046,0.271-2.188,1.143-3.396c1.128-1.549,1.528-3.165,1.524-4.57 c-0.015-2.819-1.472-4.79-1.524-4.877c-0.324-0.447-0.949-0.547-1.396-0.223c-0.446,0.323-0.545,0.946-0.224,1.394h0l0.002,0.003 l0,0c0.036,0.036,1.157,1.694,1.143,3.703C12.663,14.336,12.396,15.479,11.524,16.687z"/><path d="M32.524,16.687c-1.128,1.549-1.528,3.164-1.524,4.569c0.015,2.819,1.472,4.789,1.524,4.876 c0.324,0.447,0.95,0.547,1.397,0.223c0.446-0.323,0.545-0.946,0.224-1.394h0l-0.002-0.003l0,0 c-0.036-0.036-1.157-1.693-1.143-3.702c0.004-1.046,0.271-2.188,1.143-3.396c1.128-1.549,1.528-3.165,1.524-4.57 c-0.015-2.819-1.472-4.79-1.524-4.877c-0.324-0.447-0.949-0.547-1.396-0.223c-0.446,0.323-0.545,0.946-0.224,1.394h0l0.002,0.003 l0,0c0.036,0.036,1.157,1.694,1.143,3.703C33.663,14.336,33.396,15.479,32.524,16.687z"/><path d="M22.024,16.688c-1.128,1.549-1.528,3.164-1.524,4.568c0.015,2.819,1.472,4.789,1.524,4.876 c0.324,0.447,0.95,0.547,1.397,0.223c0.446-0.323,0.545-0.946,0.224-1.394h0l-0.002-0.003l0,0 c-0.036-0.036-1.157-1.693-1.143-3.702c0.004-1.045,0.271-2.187,1.143-3.395c1.128-1.55,1.528-3.166,1.524-4.571 c-0.015-2.819-1.472-4.79-1.524-4.877c-0.324-0.447-0.95-0.547-1.396-0.223c-0.446,0.323-0.545,0.946-0.224,1.394h0l0.002,0.003 l0,0c0.036,0.036,1.156,1.693,1.143,3.703C23.163,14.336,22.896,15.479,22.024,16.688z"/><path d="M38,51h-3.765c0.041-0.075,0.087-0.146,0.125-0.224c0.333-0.693,0.515-1.495,0.515-2.35 c-0.001-0.691-0.221-1.306-0.507-1.82c-0.435-0.773-1.024-1.36-1.506-1.778C32.38,44.413,32,44.173,31.97,44.154 c-0.326-0.206-0.739-0.206-1.065,0c-0.04,0.025-0.701,0.44-1.399,1.148c-0.349,0.356-0.709,0.787-0.998,1.304 c-0.287,0.515-0.506,1.129-0.507,1.82c0.001,0.951,0.236,1.831,0.646,2.573h-2.412c0.041-0.075,0.087-0.146,0.125-0.224 c0.333-0.693,0.515-1.495,0.515-2.35c-0.001-0.691-0.221-1.306-0.507-1.82c-0.435-0.773-1.024-1.36-1.506-1.778 C24.38,44.413,24,44.173,23.97,44.154c-0.326-0.206-0.739-0.206-1.065,0c-0.04,0.025-0.701,0.44-1.399,1.148 c-0.349,0.356-0.709,0.787-0.998,1.304c-0.287,0.515-0.506,1.129-0.507,1.82c0.001,0.951,0.236,1.831,0.646,2.573h-2.205 c0.013-0.026,0.03-0.051,0.043-0.078C18.817,50.229,19,49.427,19,48.573c-0.001-0.691-0.221-1.306-0.507-1.821 c-0.435-0.773-1.024-1.36-1.506-1.778c-0.482-0.415-0.862-0.655-0.892-0.674c-0.326-0.206-0.739-0.206-1.065,0 c-0.04,0.025-0.701,0.44-1.399,1.149c-0.349,0.355-0.709,0.786-0.998,1.303c-0.287,0.516-0.506,1.13-0.507,1.821 c0.001,0.888,0.201,1.716,0.561,2.427H9c-0.552,0-1,0.447-1,1s0.448,1,1,1h29c0.552,0,1-0.447,1-1S38.552,51,38,51z M30.254,47.58 c0.251-0.456,0.689-0.916,1.065-1.237c0.042-0.036,0.078-0.063,0.117-0.096c0.174,0.143,0.365,0.309,0.556,0.508 c0.251,0.261,0.486,0.561,0.645,0.854c0.16,0.295,0.239,0.571,0.239,0.818c0.002,0.754-0.225,1.42-0.529,1.844 c-0.151,0.213-0.317,0.364-0.471,0.455c-0.156,0.091-0.292,0.128-0.438,0.129c-0.145-0.001-0.282-0.038-0.438-0.129 c-0.23-0.135-0.49-0.412-0.682-0.815C30.124,49.509,30,48.992,30,48.427C29.999,48.172,30.084,47.886,30.254,47.58z M22.254,47.58 c0.251-0.456,0.689-0.916,1.065-1.237c0.042-0.036,0.078-0.063,0.117-0.096c0.174,0.143,0.365,0.309,0.556,0.508 c0.251,0.261,0.486,0.561,0.645,0.854c0.16,0.295,0.239,0.571,0.239,0.818c0.002,0.754-0.225,1.42-0.529,1.844 c-0.151,0.213-0.317,0.364-0.471,0.455c-0.156,0.091-0.292,0.128-0.438,0.129c-0.145-0.001-0.282-0.038-0.438-0.129 c-0.23-0.135-0.49-0.412-0.682-0.815C22.124,49.509,22,48.992,22,48.427C21.999,48.172,22.084,47.886,22.254,47.58z M15.125,50.871 c-0.23-0.135-0.49-0.412-0.683-0.815c-0.193-0.401-0.318-0.917-0.317-1.482c-0.001-0.255,0.084-0.542,0.254-0.848 c0.251-0.456,0.689-0.916,1.065-1.237c0.042-0.036,0.078-0.063,0.117-0.097c0.174,0.144,0.365,0.31,0.555,0.509 c0.251,0.261,0.486,0.561,0.645,0.854C16.921,48.05,17,48.326,17,48.573c0.002,0.754-0.224,1.42-0.529,1.843 C16.32,50.629,16.154,50.78,16,50.871c-0.156,0.091-0.292,0.128-0.438,0.129C15.417,50.999,15.281,50.962,15.125,50.871z"/></svg>}
            title="No KOTs in Kitchen"
            description="All orders are completed or no pending KOTs in the queue."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredKOTs.map((kot) => {
              const orderDate = new Date(kot.createdAt)
              const layoutStructure = getKOTLayoutStructure({
                kotNumber: kot.kotNumber,
                orderType: kot.orderType,
                tableName: kot.tableName,
                orderBy: kot.createdBy,
                orderAt: kot.createdAt,
                items: kot.items.map(item => ({
                  name: item.item_name,
                  quantity: item.quantity,
                  notes: item.notes || undefined,
                  addOns: item.addons ? (Array.isArray(item.addons) ? item.addons.map((a: any) => a.name || a) : []) : undefined,
                })),
                totalDishes: kot.totalDishes,
                totalQty: kot.totalQty,
                kotRemarks: undefined,
                printedBy: undefined,
                printedAt: undefined,
              }, layoutSettings)
              
              const formattedDate = layoutStructure.formatDate(kot.createdAt)
              const formattedOrderType = layoutStructure.formatOrderType(kot.orderType)
              
              return (
                <div 
                  key={kot.kotId}
                  className="bg-white rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-md transition-all overflow-hidden"
                  style={{ fontSize: `${layoutSettings.fontSize}px` }}
                >
                  {/* KOT Header */}
                  {layoutSettings.headingDetails.kotNo && (
                    <div className="p-4 border-b-2 border-dashed border-gray-200">
                      <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">
                        KOT {kot.kotNumber}
                      </h3>
                    </div>
                  )}
                  
                  {/* Order Details */}
                  <div className="p-4 border-t border-b border-gray-300 py-2 mb-3 text-xs space-y-1 text-gray-900">
                    {layoutSettings.headingDetails.orderType && (
                      <div className="text-gray-900">Type: {formattedOrderType}</div>
                    )}
                    {layoutSettings.headingDetails.table && kot.tableName && (
                      <div className="text-gray-900">Table: {kot.tableName}</div>
                    )}
                    {layoutSettings.headingDetails.orderBy && kot.createdBy && (
                      <div className="text-gray-900">Order By: {kot.createdBy}</div>
                    )}
                    {layoutSettings.headingDetails.time && (
                      <div className="text-gray-900">Order At: {formattedDate}</div>
                    )}
                  </div>

                  {/* Items List */}
                  <div className="p-4 border-b-2 border-dashed border-gray-200">
                    <table className="w-full text-xs mb-3">
                      <thead>
                        <tr className="border-b border-gray-300">
                          {layoutSettings.lineItemDetails.sn && (
                            <th className="text-left py-1 text-gray-900 font-semibold">S.N</th>
                          )}
                          {layoutSettings.lineItemDetails.dishes && (
                            <th className="text-left py-1 text-gray-900 font-semibold">Dishes</th>
                          )}
                          {layoutSettings.lineItemDetails.qty && (
                            <th className="text-right py-1 text-gray-900 font-semibold">QTY</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="text-xs">
                        {kot.items && kot.items.length > 0 ? (
                          kot.items.map((item, idx) => (
                            <tr key={item.id || idx} className="border-b border-gray-200">
                              {layoutSettings.lineItemDetails.sn && (
                                <td className="py-1 text-gray-900">{idx + 1}.</td>
                              )}
                              {layoutSettings.lineItemDetails.dishes && (
                                <td className="py-1 text-gray-900">
                                  <div>{item.item_name || 'Unknown Item'}</div>
                                  {item.addons && Array.isArray(item.addons) && item.addons.length > 0 && (
                                    <div className="text-gray-700 ml-2">
                                      + {item.addons.map((a: any) => a.name || a).join(', ')}
                                    </div>
                                  )}
                                  {item.notes && (
                                    <div className="text-gray-700 ml-2">Note: {item.notes}</div>
                                  )}
                                </td>
                              )}
                              {layoutSettings.lineItemDetails.qty && (
                                <td className="text-right py-1 text-gray-900 font-semibold">
                                  {item.quantity || 1}
                                </td>
                              )}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={3} className="py-4 text-center text-gray-400 text-xs">
                              No items found for this KOT
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Total */}
                  <div className="p-4 border-t border-gray-300 pt-2 mb-3 text-xs">
                    <div className="font-semibold text-gray-900">
                      Total (Dish/QTY): {kot.totalDishes}/{kot.totalQty}
                    </div>
                  </div>

                  {/* Footer Details */}
                  {(layoutSettings.footerDetails.kotRemarks || layoutSettings.footerDetails.printedBy || layoutSettings.footerDetails.printedAt) && (
                    <div className="p-4 text-xs space-y-1 mb-3 text-right">
                      {layoutSettings.footerDetails.kotRemarks && kot.items.some(item => item.notes) && (
                        <div className="text-gray-900">
                          <span className="font-semibold">KOT Remarks:</span>
                          <span className="text-gray-900"> {kot.items.filter(item => item.notes).map(item => item.notes).join(', ')}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Footer Text */}
                  {layoutSettings.footerText && (
                    <div className="p-4 text-center border-t border-gray-300 pt-2 text-sm font-semibold text-gray-900">
                      {layoutSettings.footerText}
                    </div>
                  )}

                  {/* Action Buttons - Kitchen Workflow */}
                  <div className="p-4 border-t border-gray-200 flex gap-2 flex-wrap">
                    {/* Kitchen Actions */}
                    {(kot.status === 'pending' || kot.status === 'sent_to_kitchen') && (
                      <button
                        onClick={() => handleAcknowledge(kot.kotId)}
                        disabled={acknowledgingKotId === kot.kotId}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {acknowledgingKotId === kot.kotId ? 'Acknowledging...' : 'Acknowledge'}
                      </button>
                    )}
                    {kot.status === 'acknowledged' && (
                      <button
                        onClick={() => handleStartPreparing(kot.kotId)}
                        className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Start Preparing
                      </button>
                    )}
                    {kot.status === 'preparing' && (
                      <button
                        onClick={() => handleMarkCompleted(kot.kotId)}
                        className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Mark Completed
                      </button>
                    )}
                    {kot.status === 'completed' && (
                      <div className="w-full px-3 py-2 bg-green-100 text-green-700 rounded-lg text-center font-semibold flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {kot.orderType === 'delivery' || kot.orderType === 'takeaway' 
                          ? 'Ready for Pickup' 
                          : 'Ready to Serve'}
                      </div>
                    )}
                    {kot.status === 'served' && (
                      <div className="w-full px-3 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-center font-semibold flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Served
                      </div>
                    )}
                    <button
                      onClick={() => handlePrintKOT(kot.kotId)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                      title="Print KOT"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      Print
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Results Count */}
        {filteredKOTs.length > 0 && (
          <div className="mt-6 text-center text-gray-500 text-sm">
            Showing <span className="font-bold text-gray-900">{filteredKOTs.length}</span> of {groupedKOTs.length} KOTs in kitchen queue
          </div>
        )}
      </div>
    </div>
  )
}

export default KOT
