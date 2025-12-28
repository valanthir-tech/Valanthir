import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, Loader, Badge, Button } from '@/components/ui'
import { FilterBar, FilterSelect, FilterSearch, FilterResults } from '@/components/ui/FilterBar'
import Checkbox from '@/components/shared/Checkbox'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useOrders, useKOT, useOrderCancellation } from '@/hooks/api'
import { CancelOrderModal } from './components/CancelOrderModal'
import type { OrderStatus, Order } from '@/lib/database.types'

const Orders = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isStaffPortal = location.pathname.startsWith('/dinedex/staff-portal')
  const toast = useToast()
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<string>('orders')
  
  // Theme is handled by StaffLayout wrapper - no need for theme logic here
  
  // Bulk operations state
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set())
  const [isBulkMode, setIsBulkMode] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null)
  const [showBulkStatusModal, setShowBulkStatusModal] = useState(false)
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false)
  
  // Item selection state
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [isItemMode, setIsItemMode] = useState(false)
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set())
  const [showItemStatusModal, setShowItemStatusModal] = useState(false)

  // Cancel order state
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null)

  // Get restaurant context and current user
  const { currentRestaurant } = useSupabaseAuth()
  const currentUser = useCurrentUser()
  const { orders: contextOrders, menuItems, tables, isLoading: contextLoading, refreshOrders } = useRestaurantData()
  
  // Use the orders hook for CRUD operations
  const { 
    updateOrderStatus,
    deleteOrder,
    bulkUpdateOrderStatus,
    bulkDeleteOrders,
    updateOrderItemStatus,
    bulkUpdateOrderItemStatus,
    confirmQROrder,
    isLoading: ordersLoading,
    error: ordersError 
  } = useOrders({ 
    restaurantId: currentRestaurant?.id || '' 
  })

  // Use order cancellation hook
  const {
    cancelOrder,
    isLoading: cancelLoading
  } = useOrderCancellation({
    restaurantId: currentRestaurant?.id || '' 
  })

  // Fetch KOTs to check for pending QR orders
  const { kotList } = useKOT({ 
    restaurantId: currentRestaurant?.id || '', 
    autoFetch: true 
  })

  // Helper to check if order has pending KOT (QR order that needs confirmation)
  const hasPendingKOT = (orderId: string) => {
    return kotList.some((kot: any) => 
      kot.order_id === orderId && kot.status === 'pending'
    )
  }

  // Helper to check if order was created via QR code (customer-created)
  // QR orders have staff_id = null, POS orders have staff_id set
  const isQROrder = (order: Order) => {
    return !order.staff_id // QR orders have null staff_id
  }

  // Handle confirm QR order
  const handleConfirmQROrder = async (orderId: string) => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('orders', 'create')) {
        toast.error('You don\'t have permission to confirm orders')
        return
      }
    }

    const success = await confirmQROrder(orderId)
    if (success) {
      toast.success('Order confirmed and sent to kitchen')
      refreshOrders()
    } else {
      toast.error('Failed to confirm order')
    }
  }

  // Handle cancel order
  const handleCancelOrder = async (reason: string, refundRequired: boolean) => {
    if (!orderToCancel) return

    const result = await cancelOrder(orderToCancel.id, reason, refundRequired)
    
    if (result.success) {
      // Show warnings if any
      if (result.warnings && result.warnings.length > 0) {
        result.warnings.forEach(warning => {
          toast.warning('Cancellation Warning', warning)
        })
      }

      // Show refund confirmation if refund was created
      if (result.refund_created && result.refund_amount) {
        toast.success(
          'Order cancelled and refund processed',
          `Refund of Rs. ${result.refund_amount.toLocaleString()} has been created`
        )
      } else {
        toast.success('Order cancelled successfully')
      }

      // Refresh orders
      await refreshOrders()
      setShowCancelModal(false)
      setOrderToCancel(null)
    } else {
      toast.error('Failed to cancel order', result.error)
    }
  }

  const openCancelModal = (order: Order) => {
    // Only allow cancellation of non-cancelled, non-completed orders
    if (order.status === 'cancelled') {
      toast.warning('Order already cancelled', 'This order has already been cancelled')
      return
    }
    if (order.status === 'completed') {
      toast.warning('Cannot cancel completed order', 'Completed orders cannot be cancelled')
      return
    }
    setOrderToCancel(order)
    setShowCancelModal(true)
  }

  // Helper to get menu item by ID
  const getMenuItemById = (id: string) => menuItems.find(item => item.id === id)
  
  // Helper to get table by ID
  const getTableById = (id: string) => tables.find(table => table.id === id)

  // Filter orders from context (real Supabase data)
  const filteredOrders = useMemo(() => {
    return contextOrders.filter(order => {
      const matchesStatus = filterStatus === 'all' || order.status === filterStatus
      const matchesType = filterType === 'all' || order.order_type === filterType
      const matchesSearch = searchQuery === '' || 
        order.order_number?.toLowerCase().includes(searchQuery.toLowerCase())
      
      return matchesStatus && matchesType && matchesSearch
    })
  }, [contextOrders, filterStatus, filterType, searchQuery])

  // Stats computed from real data
  const orderStats = useMemo(() => ({
    total: contextOrders.length,
    pending: contextOrders.filter(o => o.status === 'pending').length,
    preparing: contextOrders.filter(o => o.status === 'preparing').length,
    ready: contextOrders.filter(o => o.status === 'ready').length,
    completed: contextOrders.filter(o => o.status === 'completed').length,
  }), [contextOrders])

  const totalRevenue = useMemo(() => 
    filteredOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0),
    [filteredOrders]
  )

  const isLoading = contextLoading || ordersLoading

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'preparing': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'ready': return 'bg-green-100 text-green-700 border-green-200'
      case 'completed': return 'bg-gray-100 text-gray-700 border-gray-200'
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200'
      case 'sent_to_kitchen': return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'served': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getItemStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'sent_to_kitchen': return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'ready': return 'bg-green-100 text-green-700 border-green-200'
      case 'served': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'dine-in': return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'takeaway': return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'delivery': return 'bg-green-50 text-green-700 border-green-200'
      default: return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const tabs = [
    { id: 'orders', label: 'Orders', badge: orderStats.pending > 0 ? orderStats.pending : undefined },
    { id: 'tables', label: 'Tables' },
    { id: 'kot', label: 'KOT' }
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ]

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'dine-in', label: 'Dine-in' },
    { value: 'takeaway', label: 'Takeaway' },
    { value: 'delivery', label: 'Delivery' }
  ]

  const handleTabChange = (tabId: string) => {
    if (tabId === 'tables') {
      navigate(isStaffPortal ? '/dinedex/staff-portal/tables' : '/dinedex/tables')
    } else if (tabId === 'kot') {
      navigate(isStaffPortal ? '/dinedex/staff-portal/kitchen' : '/dinedex/kot')
    } else {
      setActiveTab(tabId)
    }
  }

  // Handle order deletion
  const handleDeleteOrder = async (orderId: string) => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('orders', 'delete')) {
        toast.error('You don\'t have permission to delete orders')
        return
      }
    }

    const success = await deleteOrder(orderId)
    if (success) {
      toast.success('Order Deleted', 'Order has been moved to trash')
      setShowDeleteModal(false)
      setOrderToDelete(null)
      await refreshOrders()
    } else {
      toast.error('Delete Failed', ordersError || 'Failed to delete order')
    }
  }

  // Handle bulk status update
  const handleBulkStatusUpdate = async (status: OrderStatus) => {
    if (selectedOrders.size === 0) return

    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('orders', 'edit')) {
        toast.error('You don\'t have permission to update orders')
        return
      }
    }

    const success = await bulkUpdateOrderStatus(Array.from(selectedOrders), status)
    if (success) {
      toast.success('Orders Updated', `${selectedOrders.size} order(s) status updated to ${status}`)
      setShowBulkStatusModal(false)
      setSelectedOrders(new Set())
      setIsBulkMode(false)
      await refreshOrders()
    } else {
      toast.error('Update Failed', ordersError || 'Failed to update orders')
    }
  }

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedOrders.size === 0) return

    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('orders', 'delete')) {
        toast.error('You don\'t have permission to delete orders')
        return
      }
    }

    const success = await bulkDeleteOrders(Array.from(selectedOrders))
    if (success) {
      toast.success('Orders Deleted', `${selectedOrders.size} order(s) moved to trash`)
      setShowBulkDeleteModal(false)
      setSelectedOrders(new Set())
      setIsBulkMode(false)
      await refreshOrders()
    } else {
      toast.error('Delete Failed', ordersError || 'Failed to delete orders')
    }
  }

  // Toggle order selection
  const toggleOrderSelection = (orderId: string) => {
    const newSelected = new Set(selectedOrders)
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId)
    } else {
      newSelected.add(orderId)
    }
    setSelectedOrders(newSelected)
  }

  // Select all orders
  const selectAllOrders = () => {
    setSelectedOrders(new Set(filteredOrders.map(o => o.id)))
  }

  // Clear selection
  const clearSelection = () => {
    setSelectedOrders(new Set())
    setIsBulkMode(false)
    setSelectedItems(new Set())
    setIsItemMode(false)
  }

  // Toggle order expansion
  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders)
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId)
    } else {
      newExpanded.add(orderId)
    }
    setExpandedOrders(newExpanded)
  }

  // Toggle item selection
  const toggleItemSelection = (itemId: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId)
    } else {
      newSelected.add(itemId)
    }
    setSelectedItems(newSelected)
  }

  // Select all items in an order
  const selectAllItemsInOrder = (orderId: string) => {
    const order = filteredOrders.find(o => o.id === orderId)
    if (!order) return
    
    const orderItems = (order as any).order_items || []
    const newSelected = new Set(selectedItems)
    orderItems.forEach((item: any) => {
      if (item.id) newSelected.add(item.id)
    })
    setSelectedItems(newSelected)
  }

  // Handle item status update
  const handleItemStatusUpdate = async (status: string) => {
    if (selectedItems.size === 0) return

    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('orders', 'edit')) {
        toast.error('You don\'t have permission to update order items')
        return
      }
    }

    const success = await bulkUpdateOrderItemStatus(Array.from(selectedItems), status)
    if (success) {
      toast.success('Items Updated', `${selectedItems.size} item(s) status updated to ${status}`)
      setShowItemStatusModal(false)
      setSelectedItems(new Set())
      setIsItemMode(false)
      await refreshOrders()
    } else {
      toast.error('Update Failed', ordersError || 'Failed to update items')
    }
  }

  const itemStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'sent_to_kitchen', label: 'Sent to Kitchen' },
    { value: 'ready', label: 'Ready' },
    { value: 'served', label: 'Served' },
  ]

  return (
    <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Orders"
          subtitle="Manage and track all restaurant orders"
        >
          <ActionButton
            variant="primary"
            size="md"
            href="/dinedex/pos"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            New Order
          </ActionButton>
        </PageHeader>

        {/* Tabs */}
        <div className="mb-6">
          <TabGroup
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            theme="orange"
            className="flex-1"
          />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
            label="All Orders"
            value={orderStats.total}
            iconBg="bg-gray-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Pending"
            value={orderStats.pending}
            trend="Needs action"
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
            value={orderStats.preparing}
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
            value={orderStats.ready}
            trend="To serve"
            trendType="up"
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Completed"
            value={orderStats.completed}
            iconBg="bg-gray-500"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Revenue"
            value={`Rs. ${Math.round(totalRevenue).toLocaleString()}`}
            trend="+15.3% today"
            trendType="up"
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
        </div>

        {/* Filter Bar */}
        <FilterBar className="mb-6 relative z-20">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search orders..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Status:"
            value={filterStatus}
            onChange={setFilterStatus}
            options={statusOptions}
          />
          <FilterSelect
            label="Type:"
            value={filterType}
            onChange={setFilterType}
            options={typeOptions}
          />
          <FilterResults shown={filteredOrders.length} total={contextOrders.length} />
          <ActionButton
            variant={isBulkMode ? "primary" : "outline"}
            size="sm"
            onClick={() => {
              setIsBulkMode(!isBulkMode)
              if (!isBulkMode) {
                setSelectedOrders(new Set())
              } else {
                setIsItemMode(false)
                setSelectedItems(new Set())
              }
            }}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            }
          >
            {isBulkMode ? 'Cancel' : 'Bulk Select Orders'}
          </ActionButton>
          <ActionButton
            variant={isItemMode ? "primary" : "outline"}
            size="sm"
            onClick={() => {
              setIsItemMode(!isItemMode)
              if (!isItemMode) {
                setSelectedItems(new Set())
              } else {
                setIsBulkMode(false)
                setSelectedOrders(new Set())
              }
            }}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            }
          >
            {isItemMode ? 'Cancel' : 'Select Items'}
          </ActionButton>
        </FilterBar>

        {/* Bulk Actions Bar - Orders */}
        {isBulkMode && selectedOrders.size > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">
                {selectedOrders.size} order(s) selected
              </span>
              <button
                onClick={selectAllOrders}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium"
              >
                Select All
              </button>
            </div>
            <div className="flex items-center gap-2">
              <ActionButton
                variant="outline"
                size="sm"
                onClick={() => setShowBulkStatusModal(true)}
                disabled={ordersLoading}
              >
                Update Status
              </ActionButton>
              <ActionButton
                variant="outline"
                size="sm"
                onClick={() => setShowBulkDeleteModal(true)}
                disabled={ordersLoading}
                className="hover:!border-red-500 hover:!text-red-600"
              >
                Delete
              </ActionButton>
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={clearSelection}
              >
                Cancel
              </ActionButton>
            </div>
          </div>
        )}

        {/* Bulk Actions Bar - Items */}
        {isItemMode && selectedItems.size > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">
                {selectedItems.size} item(s) selected
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ActionButton
                variant="outline"
                size="sm"
                onClick={() => setShowItemStatusModal(true)}
                disabled={ordersLoading}
              >
                Update Status
              </ActionButton>
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={clearSelection}
              >
                Cancel
              </ActionButton>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading orders..." />
          </div>
        )}

        {/* Error State */}
        {ordersError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600">{ordersError}</p>
            <button 
              onClick={() => refreshOrders()}
              className="mt-2 text-sm text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Orders Grid */}
        {!isLoading && filteredOrders.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>}
            title="No Orders Found"
            description={contextOrders.length === 0 
              ? "No orders yet. Create your first order to get started."
              : "No orders match your search. Try adjusting your filters."
            }
            actionLabel="Create New Order"
            actionHref="/dinedex/pos"
          />
        ) : !isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 relative z-0">
            {filteredOrders.map(order => {
              // Get table from the joined data or lookup
              const table = (order as any).table || (order.table_id ? getTableById(order.table_id) : null)
              const orderItems = (order as any).order_items || []

              const timeAgo = (() => {
                const date = new Date(order.created_at)
                const now = new Date()
                const diffMs = now.getTime() - date.getTime()
                const diffMins = Math.floor(diffMs / 60000)
                const diffHours = Math.floor(diffMins / 60)
                
                if (diffMins < 1) return 'Just now'
                if (diffMins < 60) return `${diffMins}m ago`
                if (diffHours < 24) return `${diffHours}h ago`
                return date.toLocaleDateString()
              })()

              // Format order type for display
              const orderTypeDisplay = order.order_type === 'dine_in' ? 'Dine In' 
                : order.order_type === 'takeaway' ? 'Takeaway' 
                : 'Delivery'

              const isSelected = selectedOrders.has(order.id)

              return (
                <div 
                  key={order.id}
                  className={`bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group relative z-0 ${
                    isBulkMode 
                      ? isSelected 
                        ? 'border-orange-500 ring-2 ring-orange-200 cursor-pointer' 
                        : 'border-gray-100 cursor-pointer'
                      : 'border-gray-100 hover:border-orange-200 cursor-pointer'
                  }`}
                  onClick={(e) => {
                    if (isBulkMode) {
                      e.stopPropagation()
                      toggleOrderSelection(order.id)
                    } else {
                      // All checkout happens from POS Active Orders - redirect to POS
                      navigate('/dinedex/pos')
                    }
                  }}
                >
                  {/* Action Buttons */}
                  {!isBulkMode && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Cancel Button - Only for non-cancelled, non-completed orders */}
                      {order.status !== 'cancelled' && order.status !== 'completed' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            openCancelModal(order)
                          }}
                          className="w-8 h-8 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center shadow-lg"
                          title="Cancel order"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                      {/* Delete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setOrderToDelete(order.id)
                        setShowDeleteModal(true)
                      }}
                        className="w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg"
                      title="Delete order"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                    </div>
                  )}

                  {/* Card Header */}
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100 group-hover:from-orange-50 group-hover:to-white transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 flex items-start gap-3">
                        {/* Selection Checkbox */}
                        {isBulkMode && (
                          <div className="flex-shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={isSelected}
                              onChange={(e) => {
                                e.stopPropagation()
                                toggleOrderSelection(order.id)
                              }}
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-base text-gray-900 group-hover:text-orange-600 transition-colors flex items-center gap-2">
                            <span>
                            {table ? `Table ${table.table_number || table.number}` : order.order_type === 'delivery' ? 'Delivery' : 'Takeaway'}
                            </span>
                            {order.status === 'ready' && (
                              <svg 
                                className="w-5 h-5 text-orange-600 animate-pulse" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                                aria-label="Order ready"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                              </svg>
                            )}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs font-medium text-gray-500">
                              #{order.order_number}
                            </span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getTypeBadge(order.order_type?.replace('_', '-') || 'dine-in')}`}>
                              {orderTypeDisplay}
                            </span>
                            {/* Session Badge for Dine-in Orders */}
                            {order.order_type === 'dine_in' && (order as any).session_id && (
                              <Badge variant="info" size="sm">
                                Session
                              </Badge>
                            )}
                            <span className="text-xs text-gray-500">{timeAgo}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="p-4">
                    <div className="space-y-2 mb-4">
                      {(expandedOrders.has(order.id) ? orderItems : orderItems.slice(0, 3)).map((item: any, idx: number) => {
                        const menuItem = item.menu_item || getMenuItemById(item.menu_item_id)
                        const isItemSelected = selectedItems.has(item.id)
                        const itemStatus = item.status || 'pending'
                        
                        return (
                          <div 
                            key={item.id || idx} 
                            className={`flex items-center gap-2 text-sm p-2 rounded-lg transition-all ${
                              isItemMode 
                                ? isItemSelected 
                                  ? 'bg-orange-50 border-2 border-orange-300' 
                                  : 'bg-gray-50 border-2 border-transparent hover:border-gray-200'
                                : 'bg-transparent'
                            }`}
                            onClick={(e) => {
                              if (isItemMode) {
                                e.stopPropagation()
                                toggleItemSelection(item.id)
                              }
                            }}
                          >
                            {isItemMode && (
                              <div onClick={(e) => e.stopPropagation()}>
                                <Checkbox
                                  checked={isItemSelected}
                                  onChange={(e) => {
                                    e.stopPropagation()
                                    toggleItemSelection(item.id)
                                  }}
                                />
                              </div>
                            )}
                            <span className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-100 to-red-100 text-orange-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {item.quantity}
                            </span>
                            <span className="text-gray-700 truncate flex-1">
                              {menuItem?.name || item.item_name || 'Unknown Item'}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium border flex-shrink-0 ${getItemStatusColor(itemStatus)}`}>
                              {itemStatus.replace('_', ' ')}
                            </span>
                          </div>
                        )
                      })}
                      {orderItems.length > 3 && !expandedOrders.has(order.id) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleOrderExpansion(order.id)
                          }}
                          className="text-xs text-orange-600 hover:text-orange-700 font-medium pl-8 flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                          +{orderItems.length - 3} more items
                        </button>
                      )}
                      {expandedOrders.has(order.id) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleOrderExpansion(order.id)
                          }}
                          className="text-xs text-orange-600 hover:text-orange-700 font-medium pl-8 flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                          Show less
                        </button>
                      )}
                      {isItemMode && orderItems.length > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            selectAllItemsInOrder(order.id)
                          }}
                          className="text-xs text-orange-600 hover:text-orange-700 font-medium pl-8"
                        >
                          Select all items
                        </button>
                      )}
                      {orderItems.length === 0 && (
                        <div className="text-xs italic text-gray-400">
                          No items
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-500">{orderItems.length} items</span>
                        <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                          Rs. {Math.round(order.total_amount || 0).toLocaleString()}
                        </span>
                      </div>
                      
                      <span className={`block w-full text-center px-3 py-2 rounded-xl text-xs font-bold uppercase border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      
                      {/* QR Order Confirmation Button - Only show for QR orders (customer-created) */}
                      {isQROrder(order) && hasPendingKOT(order.id) && order.status === 'pending' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleConfirmQROrder(order.id)
                          }}
                          disabled={ordersLoading}
                          className="mt-2 w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          ✓ Confirm Order & Send to Kitchen
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && orderToDelete && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Delete Order</h3>
                <p className="text-sm text-gray-500 mt-1">This action cannot be undone</p>
              </div>
              <div className="p-6">
                <p className="text-gray-700">
                  Are you sure you want to delete this order? The order will be moved to trash and can be restored within 15 days.
                </p>
              </div>
              <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                <ActionButton
                  variant="outline"
                  onClick={() => {
                    setShowDeleteModal(false)
                    setOrderToDelete(null)
                  }}
                  disabled={ordersLoading}
                >
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="primary"
                  onClick={() => handleDeleteOrder(orderToDelete)}
                  disabled={ordersLoading}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {ordersLoading ? 'Deleting...' : 'Delete Order'}
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Status Update Modal */}
        {showBulkStatusModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Update Order Status</h3>
                <p className="text-sm text-gray-500 mt-1">{selectedOrders.size} order(s) selected</p>
              </div>
              <div className="p-6">
                <p className="text-gray-700 mb-4">Select new status for selected orders:</p>
                <div className="space-y-2">
                  {statusOptions.filter(opt => opt.value !== 'all').map(option => (
                    <button
                      key={option.value}
                      onClick={() => handleBulkStatusUpdate(option.value as OrderStatus)}
                      disabled={ordersLoading}
                      className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 hover:border-orange-400 hover:bg-orange-50 transition-all disabled:opacity-50"
                    >
                      <span className="font-medium text-gray-900">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-gray-100 flex justify-end">
                <ActionButton
                  variant="outline"
                  onClick={() => setShowBulkStatusModal(false)}
                  disabled={ordersLoading}
                >
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Delete Confirmation Modal */}
        {showBulkDeleteModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Delete Orders</h3>
                <p className="text-sm text-gray-500 mt-1">{selectedOrders.size} order(s) selected</p>
              </div>
              <div className="p-6">
                <p className="text-gray-700">
                  Are you sure you want to delete {selectedOrders.size} order(s)? They will be moved to trash and can be restored within 15 days.
                </p>
              </div>
              <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                <ActionButton
                  variant="outline"
                  onClick={() => setShowBulkDeleteModal(false)}
                  disabled={ordersLoading}
                >
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="primary"
                  onClick={handleBulkDelete}
                  disabled={ordersLoading}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {ordersLoading ? 'Deleting...' : `Delete ${selectedOrders.size} Order(s)`}
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Item Status Update Modal */}
        {showItemStatusModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Update Item Status</h3>
                <p className="text-sm text-gray-500 mt-1">{selectedItems.size} item(s) selected</p>
              </div>
              <div className="p-6">
                <p className="text-gray-700 mb-4">Select new status for selected items:</p>
                <div className="space-y-2">
                  {itemStatusOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => handleItemStatusUpdate(option.value)}
                      disabled={ordersLoading}
                      className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 hover:border-orange-400 hover:bg-orange-50 transition-all disabled:opacity-50"
                    >
                      <span className="font-medium text-gray-900">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-gray-100 flex justify-end">
                <ActionButton
                  variant="outline"
                  onClick={() => setShowItemStatusModal(false)}
                  disabled={ordersLoading}
                >
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Order Modal */}
        <CancelOrderModal
          isOpen={showCancelModal}
          onClose={() => {
            setShowCancelModal(false)
            setOrderToCancel(null)
          }}
          onConfirm={handleCancelOrder}
          order={orderToCancel}
          isLoading={cancelLoading}
        />
      </div>
  )
}

export default Orders
