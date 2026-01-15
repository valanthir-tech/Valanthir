import { useMemo, useCallback, useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useAppData } from '@/hooks/useAppData'
import { useKOT, useOrders, useDeliveryTracking, useNotifications } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'
import { Loader2 } from 'lucide-react'
import { Loader } from '@/components/ui'
import { MetricCard } from '@/components/dashboard'
import StaffLayout from './components/StaffLayout'
import { useColors } from '@/hooks/useColors'
import { ReadyOrdersGrid } from '@/components/staff/ReadyOrdersGrid'
import { PickedOrdersGrid } from '@/components/staff/PickedOrdersGrid'

interface QuickStat {
  label: string
  value: string | number
  trend?: string
  trendType?: 'up' | 'down' | 'neutral'
  icon: JSX.Element
  color: string
}

interface KOTItem {
  id: string
  orderNumber: string
  tableName: string
  items: { name: string; quantity: number; status: 'pending' | 'preparing' | 'ready' }[]
  time: string
  priority: 'normal' | 'rush'
}

interface TableItem {
  id: string
  number: number
  status: 'available' | 'occupied' | 'reserved' | 'cleaning'
  capacity: number
  order?: { items: number; total: number; time: string }
}

interface OrderItem {
  id: string
  orderNumber: string
  type: 'dine-in' | 'takeaway' | 'delivery'
  status: 'pending' | 'preparing' | 'ready' | 'completed'
  items: number
  total: number
  time: string
  table?: string
  customer?: string
}

interface DeliveryItem {
  id: string
  orderNumber: string
  customer: string
  address: string
  phone: string
  total: number
  status: 'assigned' | 'picked' | 'on_way' | 'delivered'
  time: string
}

const StaffDashboard = () => {
  const { currentStaff, currentRestaurant, canView, hasPermission } = useSupabaseAuth()
  const { orders, tables, kots, activeKOTs, stats, isLoading, refreshOrders, activeOrders } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()
  const colors = useColors()
  const [deliveryTab, setDeliveryTab] = useState<'all' | 'ready' | 'picked' | 'my'>('all')
  const [isServingOrder, setIsServingOrder] = useState(false)
  const [servingOrderId, setServingOrderId] = useState<string | null>(null)

  // Debug: Log connection status (only in development)
  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('[StaffDashboard] Connection Status:', {
        hasStaff: !!currentStaff,
        hasRestaurant: !!currentRestaurant,
        restaurantId: currentRestaurant?.id,
        staffId: currentStaff?.id,
        ordersCount: orders?.length || 0,
        tablesCount: tables?.length || 0,
        kotsCount: kots?.length || 0,
        isLoading,
      })
    }
  }, [currentStaff, currentRestaurant, orders, tables, kots, isLoading])

  // Get staff role from current staff (from Supabase)
  // Try multiple sources: currentStaff role, sessionStorage, or fetch from database
  const [staffRole, setStaffRole] = useState<string>(() => {
    // First try from currentStaff context
    if (currentStaff?.role?.name) {
      return currentStaff.role.name
    }
    // Try from sessionStorage
    if (typeof window !== 'undefined') {
      try {
        const raw = window.sessionStorage.getItem('staff_data')
        if (raw) {
          const parsed = JSON.parse(raw) as { role_name?: string }
          if (parsed.role_name) {
            return parsed.role_name
          }
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.warn('Failed to read role_name from sessionStorage:', err)
        }
      }
    }
    return 'Staff' // Default fallback
  })

  // Fetch role name from database if not available
  useEffect(() => {
    const fetchRoleName = async () => {
      // Always prioritize role name from context if it exists
      if (currentStaff?.role?.name) {
        setStaffRole(currentStaff.role.name)
        return
      }

      // Otherwise, fetch from database
      if (currentStaff?.id) {
        try {
          const { data: staffData, error } = await supabase
            .from('staff')
            .select(`
              role_id,
              role:roles(name)
            `)
            .eq('id', currentStaff.id)
            .single()

          if (!error && staffData?.role) {
            const roleName = (staffData.role as any)?.name
            if (roleName) {
              setStaffRole(roleName)
            }
          } else if (!error && staffData?.role_id) {
            // If role relation didn't work, try direct query
            const { data: roleData } = await supabase
              .from('roles')
              .select('name')
              .eq('id', staffData.role_id)
              .single()

            if (roleData?.name) {
              setStaffRole(roleData.name)
            }
          }
        } catch (err) {
          if (import.meta.env.DEV) {
            console.warn('Failed to fetch role name:', err)
          }
        }
      } else {
        // Try to get staff ID from sessionStorage (populated from JWT login)
        const staffData = sessionStorage.getItem('staff_data')
        const staffId = staffData ? JSON.parse(staffData)?.staff_id : null
        if (staffId) {
          try {
            const { data: staffData, error } = await supabase
              .from('staff')
              .select(`
                role_id,
                role:roles(name)
              `)
              .eq('id', staffId)
              .single()

            if (!error && staffData?.role) {
              const roleName = (staffData.role as any)?.name
              if (roleName) {
                setStaffRole(roleName)
              }
            }
          } catch (err) {
            if (import.meta.env.DEV) {
              console.warn('Failed to fetch role name from localStorage staff_id:', err)
            }
          }
        }
      }
    }

    fetchRoleName()
  }, [currentStaff?.id, currentStaff?.role?.name])

  // Derive staff name from context or sessionStorage (for staff-portal logins)
  let staffName = 'Staff'
  if (currentStaff?.display_name?.trim()) {
    staffName = currentStaff.display_name.trim()
  } else if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem('staff_data')
      if (raw) {
        const parsed = JSON.parse(raw) as { display_name?: string; email?: string }
        if (parsed.display_name && parsed.display_name.trim().length > 0) {
          staffName = parsed.display_name.trim()
        } else if (parsed.email) {
          staffName = parsed.email.split('@')[0]
        }
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('Failed to read staff_data from sessionStorage:', err)
      }
    }
  }

  const handleStaffLogout = useCallback(() => {
    try {
      // Clear JWT token and all staff session data
      localStorage.removeItem('staff_token')
      localStorage.removeItem('staff_restaurant_id')
      localStorage.removeItem('staff_session_expires')
      sessionStorage.removeItem('staff_data')
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('Error clearing staff storage on logout:', err)
      }
    } finally {
      // Use full reload to reset all staff context and routes
      window.location.href = '/staff-login'
    }
  }, [])

  // Helper to check permissions using database permissions
  const checkPermission = (module: string) => {
    const hasAccess = canView(module)
    return hasAccess
  }

  // Use KOT hook for waiter actions
  const { updateKOTStatus, fetchKOT } = useKOT({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })

  // Use Orders hook for partial serve functionality
  const { serveOrderItem } = useOrders({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })

  // Use Delivery Tracking hook
  const {
    readyOrders,
    pickedOrders,
    myOrders,
    isLoading: deliveryLoading,
    pickUpOrder,
    markDelivered,
    releaseOrder,
    fetchReadyOrders,
    fetchPickedOrders,
    fetchMyOrders,
    checkAndAutoRelease,
  } = useDeliveryTracking({
    restaurantId: currentRestaurant?.id || '',
    waiterId: currentStaff?.id,
    autoFetch: true,
  })

  // Use Notifications hook
  const { createNotification } = useNotifications({
    restaurantId: currentRestaurant?.id,
    userId: currentStaff?.id,
    autoFetch: false,
  })

  // Handle partial serving of order items
  const handlePartialServe = useCallback(async (itemId: string, servedQty: number) => {
    if (!currentStaff?.id) {
      toast.error('Error', 'Staff information not available')
      return
    }
    const success = await serveOrderItem(itemId, servedQty, currentStaff.id)
    if (success) {
      toast.success('Success', `Served ${servedQty} item(s)`)
      // Refresh data
      window.location.reload()
    } else {
      toast.error('Error', 'Failed to serve item')
    }
  }, [serveOrderItem, currentStaff?.id, toast])

  // Handle pick up order
  const handlePickUp = useCallback(async (orderId: string) => {
    if (!currentStaff?.id) {
      toast.error('Error', 'Staff information not available')
      return
    }
    const success = await pickUpOrder(orderId, currentStaff.id)
    if (success) {
      toast.success('Success', 'Order picked up successfully')
      await fetchReadyOrders()
      await fetchPickedOrders()
      await fetchMyOrders()
    } else {
      toast.error('Error', 'Failed to pick up order')
    }
  }, [pickUpOrder, currentStaff?.id, toast, fetchReadyOrders, fetchPickedOrders, fetchMyOrders])

  // Handle deliver order
  const handleDeliver = useCallback(async (orderId: string) => {
    if (!currentStaff?.id) {
      toast.error('Error', 'Staff information not available')
      return
    }
    const success = await markDelivered(orderId, currentStaff.id)
    if (success) {
      toast.success('Success', 'Order delivered successfully')
      await fetchPickedOrders()
      await fetchMyOrders()
    } else {
      toast.error('Error', 'Failed to mark order as delivered')
    }
  }, [markDelivered, currentStaff?.id, toast, fetchPickedOrders, fetchMyOrders])

  // Handle release order
  const handleRelease = useCallback(async (orderId: string, reason?: string) => {
    if (!currentStaff?.id) {
      toast.error('Error', 'Staff information not available')
      return
    }
    const success = await releaseOrder(orderId, currentStaff.id, reason)
    if (success) {
      toast.success('Success', 'Order released back to pool')
      await fetchReadyOrders()
      await fetchPickedOrders()
      await fetchMyOrders()
    } else {
      toast.error('Error', 'Failed to release order')
    }
  }, [releaseOrder, currentStaff?.id, toast, fetchReadyOrders, fetchPickedOrders, fetchMyOrders])

  // Auto-release check on mount and periodically
  useEffect(() => {
    if (!currentRestaurant?.id) return

    // Check immediately
    checkAndAutoRelease()

    // Check every minute
    const interval = setInterval(() => {
      checkAndAutoRelease()
    }, 60000)

    return () => clearInterval(interval)
  }, [currentRestaurant?.id, checkAndAutoRelease])

  // Real-time subscription for delivery tracking
  useEffect(() => {
    if (!currentRestaurant?.id) return

    const channel = supabase
      .channel('delivery-tracking')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'order_delivery_tracking',
          filter: `restaurant_id=eq.${currentRestaurant.id}`,
        },
        (payload) => {
          // Refresh orders when tracking updates
          fetchReadyOrders()
          fetchPickedOrders()
          if (currentStaff?.id) {
            fetchMyOrders()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentRestaurant?.id, currentStaff?.id, fetchReadyOrders, fetchPickedOrders, fetchMyOrders])

  // Notification when order becomes ready (via real-time subscription)
  useEffect(() => {
    if (!currentRestaurant?.id || !currentStaff?.id) return

    const channel = supabase
      .channel('delivery-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'order_delivery_tracking',
          filter: `restaurant_id=eq.${currentRestaurant.id} AND status=eq.ready_for_pickup`,
        },
        async (payload) => {
          const tracking = payload.new as any
          if (tracking) {
            // Get order details
            const { data: order } = await supabase
              .from('orders')
              .select('order_number, table:tables(table_number)')
              .eq('id', tracking.order_id)
              .single()

            // Create notification for all waiter staff
            // Get waiter role ID first
            const { data: waiterRole } = await supabase
              .from('roles')
              .select('id')
              .eq('name', 'Waiter')
              .maybeSingle()

            if (waiterRole) {
              const { data: waiters } = await supabase
                .from('staff')
                .select('id, user_id')
                .eq('restaurant_id', currentRestaurant.id)
                .eq('role_id', waiterRole.id)

              if (waiters && waiters.length > 0) {
                const orderNumber = order?.order_number || 'Order'
                const tableInfo = order?.table?.table_number ? `Table ${order.table.table_number}` : 'Takeaway'

                // Create notifications for all waiters
                for (const waiter of waiters) {
                  await createNotification({
                    title: 'New Order Ready',
                    message: `${orderNumber} is ready for pickup (${tableInfo})`,
                    type: 'order_ready',
                    priority: 'high',
                    action_url: '/staff-portal/dashboard',
                    action_data: { order_id: tracking.order_id },
                    user_id: waiter.user_id || waiter.id,
                    restaurant_id: currentRestaurant.id,
                  })
                }
              }
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentRestaurant?.id, currentStaff?.id, createNotification])

  // Handle serving completed KOTs (Waiter action) - Full serve all items
  const handleServeKOT = useCallback(async (kotId: string) => {
    if (!currentStaff?.id) {
      toast.error('Error', 'Staff information not available')
      return
    }

    // Use RPC to get KOT with items (bypasses RLS for staff)
    const { data: kotItemsData, error: kotError } = await supabase
      .rpc('get_staff_kot_with_items', {
        p_staff_id: currentStaff.id,
        p_kot_id: kotId
      })

    if (kotError || !kotItemsData || kotItemsData.length === 0) {
      console.error('Error fetching KOT items:', kotError)
      toast.error('Error', 'KOT items not found')
      return
    }

    // Filter to get items (rows with item_id)
    const items = kotItemsData.filter((row: any) => row.item_id)

    if (items.length === 0) {
      toast.error('Error', 'No items found in this KOT')
      return
    }

    // Serve all items fully using RPC
    const servePromises = items.map((item: any) =>
      supabase.rpc('staff_serve_order_item', {
        p_staff_id: currentStaff.id,
        p_item_id: item.item_id,
        p_serve_qty: item.quantity
      })
    )

    const results = await Promise.all(servePromises)
    const allSucceeded = results.every(r => !r.error && r.data === true)

    if (allSucceeded) {
      // Mark KOT as served using RPC
      const { data: success } = await supabase.rpc('staff_update_kot_status', {
        p_staff_id: currentStaff.id,
        p_kot_id: kotId,
        p_status: 'served'
      })

      if (success) {
        toast.success('Success', 'All items served and order marked as served')
        window.location.reload()
      }
    } else {
      toast.error('Error', 'Failed to serve some items')
    }
  }, [currentStaff?.id, toast])

  // Handle serve order (serve all items in an order)
  const handleServeOrder = useCallback(async (orderId: string) => {
    if (!currentStaff?.id) {
      toast.error('Error', 'Staff information not available')
      return
    }

    // Prevent concurrent operations
    if (isServingOrder) {
      return
    }

    setIsServingOrder(true)
    setServingOrderId(orderId)

    try {
      // Use RPC to fetch order items (bypasses RLS for staff)
      if (import.meta.env.DEV) {
        console.log(`[StaffDashboard] handleServeOrder: Fetching items for order ${orderId} via RPC`)
      }

      const { data: orderItemsData, error: itemsError } = await supabase
        .rpc('get_staff_order_with_items', {
          p_staff_id: currentStaff.id,
          p_order_id: orderId
        })

      if (itemsError) {
        console.error(`[StaffDashboard] RPC error fetching items for order ${orderId}:`, itemsError)
        throw new Error(`Failed to fetch order items: ${itemsError.message}`)
      }

      // Filter to get items (rows with item_id) and exclude cancelled
      const orderItems = (orderItemsData || []).filter((row: any) => row.item_id && row.item_status !== 'cancelled')

      if (import.meta.env.DEV) {
        console.log(`[StaffDashboard] Fetched ${orderItems.length} items for order ${orderId}`)
        if (orderItems.length > 0) {
          console.log(`[StaffDashboard] Items:`, orderItems.map((i: any) => ({ id: i.item_id, name: i.item_name, qty: i.quantity })))
        }
      }

      if (orderItems.length === 0) {
        // Also check if order has items in the orders array from context
        const orderFromContext = orders.find((o: any) => o.id === orderId) as any
        const contextItemsCount = orderFromContext?.order_items?.length || 0

        if (import.meta.env.DEV) {
          console.warn(`[StaffDashboard] Order ${orderId} has no items from RPC. Context shows ${contextItemsCount} items.`)
        }

        toast.error('Error', `Order has no items to serve${contextItemsCount > 0 ? ' (items may not be loaded yet)' : ''}`)
        return
      }

      // Filter out already fully served items
      const itemsToServe = orderItems.filter((item: any) => {
        const servedQty = item.served_qty || 0
        const quantity = item.quantity || 0
        return servedQty < quantity
      })

      if (itemsToServe.length === 0) {
        toast.warning('Info', 'All items in this order are already served')
        return
      }

      // Serve all items using RPC (serve full quantity for each item)
      const servePromises = itemsToServe.map((item: any) =>
        supabase.rpc('staff_serve_order_item', {
          p_staff_id: currentStaff.id,
          p_item_id: item.item_id,
          p_serve_qty: item.quantity
        })
      )

      const results = await Promise.all(servePromises)
      const allSucceeded = results.every(r => !r.error && r.data === true)
      const successCount = results.filter(r => !r.error && r.data === true).length

      if (allSucceeded) {
        toast.success('Success', `All ${itemsToServe.length} item(s) served successfully`)
      } else if (successCount > 0) {
        toast.warning('Partial Success', `${successCount} of ${itemsToServe.length} item(s) served`)
      } else {
        toast.error('Error', 'Failed to serve items')
        return
      }

      // Refresh data
      await refreshOrders()
      await fetchReadyOrders()
      await fetchPickedOrders()
      await fetchMyOrders()

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to serve order'
      toast.error('Error', message)
      console.error('handleServeOrder error:', err)
    } finally {
      setIsServingOrder(false)
      setServingOrderId(null)
    }
  }, [currentStaff?.id, serveOrderItem, toast, isServingOrder, refreshOrders, fetchReadyOrders, fetchPickedOrders, fetchMyOrders])

  // Handle process payment
  const handleProcessPayment = useCallback((orderId: string) => {
    // Navigate to POS page with order ID
    navigate(`/staff-portal/pos?orderId=${orderId}`)
  }, [navigate])

  // Map real data to display format
  const kotItems = useMemo<KOTItem[]>(() => {
    return activeKOTs.slice(0, 5).map((kot: any) => {
      // Get table name from order.table or fallback
      const tableName = kot.order?.table?.name ||
        (kot.order?.table?.table_number ? `Table ${kot.order.table.table_number}` : null) ||
        kot.tableName ||
        kot.table_name ||
        'Table'

      // Get order number from order.order_number or KOT number
      const orderNumber = kot.order?.order_number ||
        kot.kotNumber ||
        kot.kot_number ||
        'KOT-0'

      // Get items - check both kot.items and kot.order_items
      const items = (kot.items || kot.order_items || []).map((item: any) => ({
        name: item.item_name || item.name || item.menu_item?.name || 'Item',
        quantity: item.quantity || 1,
        status: item.status || 'pending'
      }))

      return {
        id: kot.id,
        orderNumber: orderNumber,
        tableName: tableName,
        items: items,
        time: kot.created_at || kot.createdAt ? getTimeAgo(kot.created_at || kot.createdAt) : '5 mins ago',
        priority: (kot.priority || 'normal') as 'normal' | 'rush'
      }
    })
  }, [activeKOTs])

  const tableItems = useMemo<TableItem[]>(() => {
    return tables.slice(0, 12).map((table: any) => ({
      id: table.id,
      number: parseInt(String(table.table_number || table.number || '1').replace(/\D/g, '') || '1') || 1,
      status: (table.status || 'available') as TableItem['status'],
      capacity: table.capacity || 4,
      order: table.current_order ? {
        items: table.current_order.items?.length || 0,
        total: table.current_order.total_amount || 0,
        time: getTimeAgo(table.current_order.created_at)
      } : undefined
    }))
  }, [tables])

  const orderItems = useMemo<OrderItem[]>(() => {
    if (import.meta.env.DEV) {
      console.log('[StaffDashboard] ========== ORDER ITEMS DEBUG ==========')
      console.log('[StaffDashboard] Total orders from context:', orders.length)
      console.log('[StaffDashboard] Active orders from context:', activeOrders?.length || 0)
      console.log('[StaffDashboard] All order statuses:', orders.map((o: any) => ({
        id: o.id,
        order_number: o.order_number,
        status: o.status,
        has_items: !!(o.order_items || o.items),
        items_count: Array.isArray(o.order_items || o.items) ? (o.order_items || o.items).length : 0,
        total_amount: o.total_amount || o.total
      })))

      // Group orders by status
      const statusGroups: Record<string, number> = {}
      orders.forEach((o: any) => {
        const status = o.status || 'unknown'
        statusGroups[status] = (statusGroups[status] || 0) + 1
      })
      console.log('[StaffDashboard] Orders by status:', statusGroups)

      orders.forEach((order: any) => {
        const itemsArray = order.order_items || order.items || []
        const itemsCount = Array.isArray(itemsArray) ? itemsArray.length : 0
        console.log(`[StaffDashboard] Order ${order.id} (${order.order_number || 'N/A'}): status=${order.status}, items=${itemsCount}, has order_items=${!!order.order_items}, has items=${!!order.items}, total=${order.total_amount || order.total}`)
        if (itemsCount === 0 && (order.total_amount || order.total) > 0) {
          console.warn(`[StaffDashboard] WARNING: Order ${order.id} has total ${order.total_amount || order.total} but 0 items!`)
        }
      })

      // Check what orders are being filtered out
      const filteredOut = orders.filter((o: any) => !['pending', 'preparing', 'ready'].includes(o.status))
      if (filteredOut.length > 0) {
        console.log(`[StaffDashboard] Filtered out ${filteredOut.length} orders with statuses:`, filteredOut.map((o: any) => ({ id: o.id, status: o.status, order_number: o.order_number })))
      }
    }

    // Filter orders: show pending, preparing, ready (active orders)
    // Exclude: completed, cancelled
    const filtered = orders.filter((o: any) => {
      const status = o.status
      const isActive = ['pending', 'preparing', 'ready'].includes(status)
      if (import.meta.env.DEV && !isActive && status) {
        // Log why orders are being filtered out (only in dev)
      }
      return isActive
    })

    if (import.meta.env.DEV) {
      console.log(`[StaffDashboard] After filtering: ${filtered.length} orders match ['pending', 'preparing', 'ready']`)
      if (filtered.length === 0 && orders.length > 0) {
        console.warn(`[StaffDashboard] ⚠️ WARNING: ${orders.length} orders exist but NONE match active status filter!`)
        console.warn(`[StaffDashboard] All orders have statuses:`, [...new Set(orders.map((o: any) => o.status))])
        console.warn(`[StaffDashboard] Consider: Showing all non-cancelled orders or adjusting filter to include more statuses`)
      }
      console.log('[StaffDashboard] ========================================')
    }

    return filtered
      .slice(0, 10)
      .map((order: any) => {
        // Get items count - check both order.items and order.order_items
        const itemsArray = order.order_items || order.items || []
        const itemsCount = Array.isArray(itemsArray) ? itemsArray.length : 0

        return {
          id: order.id,
          orderNumber: order.orderNumber || order.order_number || 'ORD-0',
          type: (order.orderType || order.order_type || 'dine-in').replace('_', '-') as OrderItem['type'],
          status: order.status as OrderItem['status'],
          items: itemsCount,
          total: order.total || order.total_amount || 0,
          time: getTimeAgo(order.createdAt || order.created_at),
          table: order.table?.table_number || order.tableName,
          customer: order.customer?.name || order.customerName
        }
      })
  }, [orders])

  // Demo deliveries (these would come from a delivery service in production)
  const deliveries = useMemo<DeliveryItem[]>(() => {
    return orders
      .filter((o: any) => (o.orderType || o.order_type) === 'delivery' && o.status !== 'completed')
      .slice(0, 5)
      .map((order: any, idx: number) => ({
        id: order.id,
        orderNumber: order.orderNumber || order.order_number || 'ORD-0',
        customer: order.customer?.name || order.customerName || 'Customer',
        address: order.delivery_address || order.customer?.address || 'Address not provided',
        phone: order.customer?.phone || '+977 98XXXXXXXX',
        total: order.total || order.total_amount || 0,
        status: (['assigned', 'picked', 'on_way'] as const)[idx % 3],
        time: getTimeAgo(order.createdAt || order.created_at)
      }))
  }, [orders])

  // Helper function to format time ago
  function getTimeAgo(dateString: string): string {
    if (!dateString) return 'Just now'
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} mins ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours} hrs ago`
    return `${Math.floor(diffHours / 24)} days ago`
  }

  const quickStats: QuickStat[] = [
    {
      label: 'Pending Orders',
      value: orderItems.filter(o => o.status === 'pending').length,
      icon: (
        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-amber-500 to-orange-600'
    },
    {
      label: 'Ready to Serve',
      value: orderItems.filter(o => o.status === 'ready').length,
      icon: (
        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-emerald-500 to-green-600'
    },
    {
      label: 'In Kitchen',
      value: kotItems.reduce((sum, k) => sum + k.items.filter(i => i.status === 'preparing').length, 0),
      icon: (
        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-blue-500 to-indigo-600'
    },
    {
      label: "Today's Sales",
      value: `Rs. ${(stats?.todaySales || 0).toLocaleString()}`,
      icon: (
        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-pink-500 to-rose-600'
    },
  ]

  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'preparing': 'bg-blue-100 text-blue-700 border-blue-200',
      'ready': 'bg-green-100 text-green-700 border-green-200',
      'completed': 'bg-gray-100 text-gray-700 border-gray-200',
      'available': 'bg-green-500',
      'occupied': colors.bg.primary,
      'reserved': 'bg-blue-500',
      'cleaning': 'bg-yellow-500',
      'assigned': 'bg-yellow-100 text-yellow-700',
      'picked': 'bg-blue-100 text-blue-700',
      'on_way': 'bg-purple-100 text-purple-700',
      'delivered': 'bg-green-100 text-green-700',
    }
    return statusColors[status] || 'bg-gray-100 text-gray-700'
  }

  return (
    <StaffLayout>
      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader text="Loading dashboard..." />
        </div>
      )}
      {!isLoading && (
        <div
          className="p-3 sm:p-4 md:p-6 lg:p-8"
        >
          {/* Welcome Header + Logout */}
          <div className="mb-4 sm:mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1
                className={`
                  text-xl sm:text-2xl md:text-3xl font-bold mb-1
                  text-gray-900
                `}
              >
                Welcome back, {staffName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-xs sm:text-sm md:text-base text-gray-500">
                  Here's what's happening today at{' '}
                  <span className="text-gray-900 font-medium">
                    {currentRestaurant?.name || 'your restaurant'}
                  </span>
                </p>
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] sm:text-xs font-medium ${colors.badge.role}`}>
                  Role: {staffRole}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleStaffLogout}
                className="inline-flex items-center justify-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors shadow-sm border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Quick Stats - same UI as main dashboard */}
          {(checkPermission('dashboard') || checkPermission('orders')) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6 md:mb-8">
              {quickStats.map((stat, idx) => (
                <MetricCard
                  key={idx}
                  icon={stat.icon}
                  iconBg={stat.color}
                  label={stat.label}
                  value={stat.value}
                  showBadge={false}
                />
              ))}
            </div>
          )}

          {/* Main Content Grid */}
          {(() => {
            const hasKOT = checkPermission('kot')
            const hasTables = checkPermission('tables')
            const hasOrders = checkPermission('orders')
            const hasDelivery = checkPermission('delivery')
            const hasPayments = checkPermission('payments') && hasPermission('payments', 'view')
            const hasInventory = checkPermission('inventory')
            const hasAnyWidget = hasKOT || hasTables || hasOrders || hasDelivery || hasPayments || hasInventory

            if (!hasAnyWidget) {
              return (
                <div
                  className={`
                    rounded-2xl border p-8 sm:p-12 text-center
                    bg-white border-gray-200
                  `}
                >
                  <div
                    className={`
                      w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-4
                      bg-gray-100
                    `}
                  >
                    <svg
                      className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                      />
                    </svg>
                  </div>
                  <h3
                    className={`
                      text-lg sm:text-xl font-bold mb-2
                      text-gray-900
                    `}
                  >
                    No Access Yet
                  </h3>
                  <p
                    className={`
                      text-sm sm:text-base mb-4
                      text-gray-600
                    `}
                  >
                    You don't have access to any modules yet. Please contact your manager to assign permissions.
                  </p>
                </div>
              )
            }

            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                {/* KOT Widget - Premium design */}
                {checkPermission('kot') && (
                  <div
                    className={`
                group rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-200
                bg-white border-gray-200 shadow-sm hover:shadow-md
              `}
                  >
                    <div
                      className={`
                  p-4 sm:p-5 md:p-6 border-b flex-1
                  bg-gray-50 text-gray-900 border-gray-200
                `}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 text-green-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <h2
                              className={`
                          font-semibold text-base sm:text-lg
                          text-gray-900
                        `}
                            >
                              Kitchen Orders
                            </h2>
                            <p className="text-[10px] sm:text-xs text-gray-500">Active KOTs</p>
                          </div>
                        </div>
                        <Link
                          to="/staff-portal/kitchen"
                          className={`
                      px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border text-xs sm:text-sm font-medium transition-colors
                      border-gray-300 text-gray-700 bg-white hover:bg-gray-50
                    `}
                        >
                          View All →
                        </Link>
                      </div>
                    </div>
                    <div className="divide-y max-h-96 overflow-y-auto divide-gray-100">
                      {kotItems.length === 0 ? (
                        <div className="p-12 text-center text-gray-400">
                          <div
                            className={`
                        w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4
                        bg-gray-100
                      `}
                          >
                            <svg
                              className="w-8 h-8 text-gray-300"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <p className="text-sm font-medium">No active KOTs</p>
                          <p className="text-xs mt-1 text-gray-400">New orders will appear here</p>
                        </div>
                      ) : (
                        kotItems.map(kot => (
                          <div
                            key={kot.id}
                            className={`
                        p-5 transition-colors
                        hover:bg-gray-50
                        ${kot.priority === 'rush' ? `${colors.bg.secondaryLight} border-l-4 ${colors.border.secondary}` : ''}
                      `}
                          >
                            {/* Order Header */}
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-base text-gray-900">{kot.orderNumber}</span>
                                {kot.priority === 'rush' && (
                                  <span className={`px-3 py-1 ${colors.bg.secondary} text-white text-xs font-bold rounded-full animate-pulse`}>RUSH</span>
                                )}
                              </div>
                              <span
                                className={`
                            text-xs px-3 py-1 rounded-full
                            text-gray-500 bg-gray-100
                          `}
                              >
                                {kot.time}
                              </span>
                            </div>
                            {/* Table Name */}
                            <div className="flex items-center gap-2 text-sm mb-4 text-gray-600">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                              </svg>
                              {kot.tableName}
                            </div>
                            {/* Items */}
                            <div className="space-y-2">
                              {kot.items.map((item, idx) => (
                                <div
                                  key={idx}
                                  className={`
                              flex items-center justify-between rounded-xl px-4 py-3 border
                              bg-white border-gray-100
                            `}
                                >
                                  <div className="flex items-center gap-3">
                                    <span className={`w-6 h-6 ${colors.bg.primaryLighter} ${colors.text.primaryDark} rounded-lg flex items-center justify-center text-xs font-bold`}>{item.quantity}</span>
                                    <span className="font-medium text-sm text-gray-800">{item.name}</span>
                                  </div>
                                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(item.status)}`}>
                                    {item.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                            {hasPermission('kot', 'edit') && (
                              <button className="mt-4 w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]">
                                Mark All Ready
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )
                }

                {/* Unified Orders Widget - Combines Active Orders and Ready to Serve */}
                {(checkPermission('orders') || checkPermission('ready_to_serve')) && (
                  <div
                    className={`
                group rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-200
                bg-white border-gray-200 shadow-sm hover:shadow-md
              `}
                  >
                    <div
                      className={`
                  p-4 sm:p-5 md:p-6 border-b flex items-center justify-between
                  bg-gray-50 border-gray-200
                `}
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 text-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                        <div>
                          <h2
                            className={`
                        font-semibold text-base sm:text-lg
                        text-gray-900
                      `}
                          >
                            Orders
                          </h2>
                          <p className="text-[10px] sm:text-xs text-gray-500">
                            {orderItems.length} active • {readyOrders.length} ready • {pickedOrders.length} picked
                          </p>
                        </div>
                      </div>
                      <Link
                        to="/staff-portal/orders"
                        className={`
                    px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border text-xs sm:text-sm font-medium transition-colors
                    border-gray-300 text-gray-700 bg-white hover:bg-gray-50
                  `}
                      >
                        View All →
                      </Link>
                    </div>
                    {/* Unified Tabs */}
                    <div className="border-b border-gray-200 bg-white">
                      <div className="flex gap-1 sm:gap-2 px-4 sm:px-5 md:px-6 pt-3 pb-2 overflow-x-auto">
                        <button
                          onClick={() => setDeliveryTab('all')}
                          className={`
                      px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap
                      ${deliveryTab === 'all'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
                    `}
                        >
                          All Active ({orderItems.length})
                        </button>
                        <button
                          onClick={() => setDeliveryTab('ready')}
                          className={`
                      px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap
                      ${deliveryTab === 'ready'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
                    `}
                        >
                          Ready ({readyOrders.length})
                        </button>
                        <button
                          onClick={() => setDeliveryTab('picked')}
                          className={`
                      px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap
                      ${deliveryTab === 'picked'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
                    `}
                        >
                          Picked ({pickedOrders.length})
                        </button>
                        {currentStaff?.id && (
                          <button
                            onClick={() => setDeliveryTab('my')}
                            className={`
                        px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap
                        ${deliveryTab === 'my'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
                      `}
                          >
                            My Orders ({myOrders.length})
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto divide-gray-100">
                      {deliveryTab === 'all' && (
                        <>
                          {orderItems.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                              <svg
                                className="w-12 h-12 mx-auto mb-2 text-gray-300"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                              </svg>
                              <p className="text-sm">No active orders</p>
                            </div>
                          ) : (
                            orderItems.map((order, idx) => (
                              <div
                                key={order.id}
                                className={`
                            p-3 md:p-4 transition-colors
                            hover:bg-gray-50
                            ${idx !== orderItems.length - 1 ? 'border-b border-gray-100' : ''}
                          `}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <span className="font-bold text-sm md:text-base truncate text-gray-900">{order.orderNumber}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] md:text-xs font-semibold border shrink-0 ${getStatusColor(order.status)}`}>
                                      {order.status}
                                    </span>
                                  </div>
                                  <span className={`font-bold text-sm md:text-base ${colors.text.primaryDark} ml-2 shrink-0`}>Rs. {order.total.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs md:text-sm text-gray-600">
                                  <span className="truncate flex-1">
                                    {order.table || order.customer || 'Takeaway'} • {order.items} items
                                  </span>
                                  <span className="text-[10px] md:text-xs ml-2 shrink-0">{order.time}</span>
                                </div>
                                {order.status === 'ready' && (checkPermission('tables') || hasPermission('payments', 'create')) && (
                                  <button
                                    onClick={() => {
                                      if (hasPermission('payments', 'create')) {
                                        handleProcessPayment(order.id)
                                      } else {
                                        handleServeOrder(order.id)
                                      }
                                    }}
                                    disabled={isServingOrder && servingOrderId === order.id}
                                    className="mt-3 w-full py-2.5 md:py-2 bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg text-xs md:text-sm transition-all touch-manipulation"
                                  >
                                    {isServingOrder && servingOrderId === order.id
                                      ? 'Serving...'
                                      : (hasPermission('payments', 'create') ? 'Process Payment' : 'Serve Order')
                                    }
                                  </button>
                                )}
                              </div>
                            ))
                          )}
                        </>
                      )}
                      {deliveryTab === 'ready' && (
                        <ReadyOrdersGrid
                          orders={readyOrders}
                          currentWaiterId={currentStaff?.id}
                          onPickUp={handlePickUp}
                          isLoading={deliveryLoading}
                        />
                      )}
                      {deliveryTab === 'picked' && (
                        <PickedOrdersGrid
                          orders={pickedOrders}
                          currentWaiterId={currentStaff?.id}
                          onDeliver={handleDeliver}
                          onRelease={handleRelease}
                          isLoading={deliveryLoading}
                        />
                      )}
                      {deliveryTab === 'my' && (
                        <PickedOrdersGrid
                          orders={myOrders}
                          currentWaiterId={currentStaff?.id}
                          onDeliver={handleDeliver}
                          onRelease={handleRelease}
                          isLoading={deliveryLoading}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Tables Widget - clean and minimal */}
                {checkPermission('tables') && (
                  <div
                    className={`
                group rounded-3xl border overflow-hidden transition-all duration-200
                bg-white border-gray-200 shadow-sm hover:shadow-md
              `}
                  >
                    <div
                      className={`
                  p-5 md:p-6 border-b
                  bg-gray-50 border-gray-200
                `}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-cyan-100 text-cyan-600 rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 297 297">
                              <path d="M181.115,236.463h-22.731V125.768h87.963c5.458,0,9.884-4.425,9.884-9.883V66.961c0-5.458-4.426-9.884-9.884-9.884H50.653 c-5.458,0-9.884,4.426-9.884,9.884v48.924c0,5.458,4.426,9.883,9.884,9.883h87.963v110.695h-22.731 c-5.459,0-9.884,4.426-9.884,9.884c0,5.458,4.425,9.884,9.884,9.884h65.23c5.458,0,9.884-4.426,9.884-9.884 C190.999,240.889,186.573,236.463,181.115,236.463z M60.536,76.845h175.928v29.156H60.536V76.845z" />
                              <path d="M0,246.347c0,5.458,4.426,9.884,9.884,9.884s9.883-4.426,9.883-9.884v-55.348h61.772v55.348 c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.883-4.426,9.883-9.884V148.5c0-5.458-4.425-9.884-9.883-9.884H19.767V50.653 c0-5.458-4.425-9.884-9.883-9.884S0,45.195,0,50.653V246.347z M19.767,158.384h61.772v12.849H19.767V158.384z" />
                              <path d="M195.693,246.347c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.884-4.426,9.884-9.884v-55.348h61.772v55.348 c0,5.458,4.425,9.884,9.883,9.884c5.458,0,9.884-4.426,9.884-9.884V50.653c0-5.458-4.426-9.884-9.884-9.884 c-5.458,0-9.883,4.426-9.883,9.884v87.963h-71.656c-5.458,0-9.884,4.426-9.884,9.884V246.347z M215.461,171.232v-12.849h61.772 v12.849H215.461z" />
                            </svg>
                          </div>
                          <div>
                            <h2 className="font-semibold text-lg text-gray-900">Tables</h2>
                            <p className="text-xs text-gray-500">Floor overview</p>
                          </div>
                        </div>
                        <Link
                          to="/staff-portal/tables"
                          className={`
                      px-4 py-2 rounded-full border text-sm font-medium transition-colors
                      border-gray-300 text-gray-700 bg-white hover:bg-gray-50
                    `}
                        >
                          View All →
                        </Link>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex gap-4 mb-5 text-xs">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></span>
                          <span className="text-gray-600">Available ({tableItems.filter(t => t.status === 'available').length})</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className={`w-3 h-3 ${colors.bg.primary} rounded-full shadow-sm`}></span>
                          <span className="text-gray-600">Occupied ({tableItems.filter(t => t.status === 'occupied').length})</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></span>
                          <span className="text-gray-600">Reserved ({tableItems.filter(t => t.status === 'reserved').length})</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-4 md:grid-cols-3 gap-3">
                        {tableItems.map(table => (
                          <button
                            key={table.id}
                            className={`
                        aspect-square rounded-xl border-2 p-2 transition-all active:scale-95 hover:scale-105
                        ${table.status === 'available'
                                ? 'bg-green-50 border-green-200 hover:border-green-400'
                                : table.status === 'occupied'
                                  ? `${colors.bg.primaryLight} ${colors.border.primaryLight} ${colors.hover.borderPrimary}`
                                  : table.status === 'reserved'
                                    ? 'bg-blue-50 border-blue-200 hover:border-blue-400'
                                    : false
                                      ? 'bg-yellow-900/20 border-yellow-500 hover:border-yellow-400'
                                      : 'bg-yellow-50 border-yellow-200 hover:border-yellow-400'
                              }
                      `}
                          >
                            <div className={`w-2 h-2 rounded-full mx-auto mb-1 ${getStatusColor(table.status)}`}></div>
                            <div className="text-xs md:text-sm font-bold text-gray-900">T{table.number}</div>
                            <div className="text-[9px] md:text-[10px] text-gray-500">{table.capacity} seats</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Orders Widget - clean layout */}

                {/* Delivery Widget - only when needed, neutral styling */}
                {checkPermission('delivery') && (
                  <div
                    className={`
                rounded-2xl border shadow-sm overflow-hidden
                bg-white border-gray-200
              `}
                  >
                    <div
                      className={`
                  p-3 md:p-4 flex items-center justify-between border-b
                  bg-gray-50 border-gray-200
                `}
                    >
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-8 h-8 md:w-9 md:h-9 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
                          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                          </svg>
                        </div>
                        <div>
                          <h2 className="font-semibold text-sm md:text-base">My Deliveries</h2>
                          <p className="text-[11px] md:text-xs text-gray-500">Assigned orders</p>
                        </div>
                      </div>
                      <span
                        className={`
                    px-2 md:px-3 py-1 rounded-full text-xs md:text-sm border
                    bg-white text-gray-700 border-gray-300
                  `}
                      >
                        {deliveries.length} active
                      </span>
                    </div>
                    <div className="divide-y max-h-96 overflow-y-auto divide-gray-100">
                      {deliveries.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <svg
                            className="w-12 h-12 mx-auto mb-2 text-gray-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                          </svg>
                          <p className="text-sm">No pending deliveries</p>
                        </div>
                      ) : (
                        deliveries.map(delivery => (
                          <div
                            key={delivery.id}
                            className={`
                        p-3 md:p-4 transition-colors
                        bg-white hover:bg-gray-50
                      `}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-sm md:text-base text-gray-900">{delivery.orderNumber}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] md:text-xs font-semibold ${getStatusColor(delivery.status)}`}>
                                {delivery.status.replace('_', ' ').toUpperCase()}
                              </span>
                            </div>
                            <div className="space-y-1 text-xs md:text-sm">
                              <div className="flex items-center gap-2">
                                <svg className="w-3 h-3 md:w-4 md:h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span className="text-gray-700 truncate">{delivery.customer}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <svg className="w-3 h-3 md:w-4 md:h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span className="text-gray-600 truncate flex-1">{delivery.address}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <svg className="w-3 h-3 md:w-4 md:h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                <span className="text-gray-600">{delivery.phone}</span>
                              </div>
                            </div>
                            <div
                              className={`
                          flex items-center justify-between mt-3 pt-3 border-t
                          border-gray-200
                        `}
                            >
                              <span className="font-bold text-sm md:text-base text-purple-600">Rs. {delivery.total.toLocaleString()}</span>
                              {delivery.status === 'assigned' && (
                                <button className={`px-3 md:px-4 py-2.5 md:py-2 ${colors.button.primary} font-semibold rounded-lg text-xs md:text-sm transition-all touch-manipulation`}>
                                  Pick Up
                                </button>
                              )}
                              {delivery.status === 'picked' && (
                                <button className="px-3 md:px-4 py-2.5 md:py-2 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold rounded-lg text-xs md:text-sm transition-all touch-manipulation">
                                  Start Delivery
                                </button>
                              )}
                              {delivery.status === 'on_way' && (
                                <button className="px-3 md:px-4 py-2.5 md:py-2 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold rounded-lg text-xs md:text-sm transition-all touch-manipulation">
                                  Mark Delivered
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Payments Widget - compact summary */}
                {checkPermission('payments') && hasPermission('payments', 'view') && (
                  <div
                    className={`
                rounded-2xl border shadow-sm overflow-hidden
                bg-white border-gray-200
              `}
                  >
                    <div
                      className={`
                  p-4 border-b flex items-center justify-between
                  bg-gray-50 border-gray-200
                `}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-yellow-100 text-yellow-600 rounded-lg flex items-center justify-center">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div>
                          <h2 className="font-semibold text-lg text-gray-900">Today's Summary</h2>
                          <p className="text-xs text-gray-500">High level payment overview</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div
                          className={`
                      rounded-xl p-4 text-center border
                      bg-green-50 border-green-200
                    `}
                        >
                          <div className="text-2xl md:text-3xl font-bold text-green-600">Rs. 52,400</div>
                          <div className="text-xs text-green-600 mt-1">Total Collected</div>
                        </div>
                        <div
                          className={`
                      rounded-xl p-4 text-center border
                      bg-blue-50 border-blue-200
                    `}
                        >
                          <div className="text-2xl md:text-3xl font-bold text-blue-600">38</div>
                          <div className="text-xs text-blue-600 mt-1">Transactions</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div
                          className={`
                      flex items-center justify-between p-3 rounded-lg
                      bg-gray-50
                    `}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-700">Cash</span>
                          </div>
                          <span className="font-bold text-gray-900">Rs. 32,150</span>
                        </div>
                        <div
                          className={`
                      flex items-center justify-between p-3 rounded-lg
                      bg-gray-50
                    `}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-700">Card</span>
                          </div>
                          <span className="font-bold text-gray-900">Rs. 15,250</span>
                        </div>
                        <div
                          className={`
                      flex items-center justify-between p-3 rounded-lg
                      bg-gray-50
                    `}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-700">Digital Wallet</span>
                          </div>
                          <span className="font-bold text-gray-900">Rs. 5,000</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Inventory Widget - minimal alerts */}
                {checkPermission('inventory') && (
                  <div
                    className={`
                rounded-2xl border shadow-sm overflow-hidden
                bg-white border-gray-200
              `}
                  >
                    <div
                      className={`
                  p-3 md:p-4 flex items-center justify-between border-b
                  bg-gray-50 border-gray-200
                `}
                    >
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-8 h-8 md:w-9 md:h-9 bg-teal-100 text-teal-600 rounded-lg flex items-center justify-center">
                          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        </div>
                        <div>
                          <h2 className="font-semibold text-sm md:text-base">Inventory Alerts</h2>
                          <p className="text-[11px] md:text-xs text-gray-500">Key stock updates</p>
                        </div>
                      </div>
                      <Link
                        to="/staff-portal/inventory"
                        className={`
                    text-xs md:text-sm font-medium
                    text-gray-700 hover:text-gray-900
                  `}
                      >
                        View All
                      </Link>
                    </div>
                    <div className="p-3 md:p-4">
                      <div className="space-y-3">
                        <div
                          className={`
                      p-3 border rounded-xl
                      ${colors.bg.secondaryLight} ${colors.border.secondaryLight}
                    `}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`w-2 h-2 ${colors.bg.secondary} rounded-full animate-pulse shrink-0`}></span>
                            <span className={`font-semibold text-xs md:text-sm ${colors.text.secondaryDark}`}>Low Stock</span>
                          </div>
                          <div className={`text-xs md:text-sm ${colors.text.secondaryDark}`}>Basmati Rice - Only 5kg left</div>
                        </div>
                        <div
                          className={`
                      p-3 border rounded-xl
                      bg-yellow-50 border-yellow-200
                    `}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="w-2 h-2 bg-yellow-500 rounded-full shrink-0"></span>
                            <span className="font-semibold text-xs md:text-sm text-yellow-700">Running Low</span>
                          </div>
                          <div className="text-xs md:text-sm text-yellow-600">Chicken - 10kg remaining</div>
                        </div>
                        <div
                          className={`
                      p-3 border rounded-xl
                      bg-blue-50 border-blue-200
                    `}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0"></span>
                            <span className="font-semibold text-xs md:text-sm text-blue-700">Pending Order</span>
                          </div>
                          <div className="text-xs md:text-sm text-blue-600">Vegetables shipment arriving today</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )
          })()}

          {/* Quick Actions - Modern design */}
          <div className="mt-6 sm:mt-8">
            <h3
              className={`
                text-lg sm:text-xl font-bold mb-4 sm:mb-5 flex items-center gap-2
                      text-gray-900
              `}
            >
              <span className={`w-1 h-5 sm:h-6 ${colors.gradient.primaryVertical} rounded-full`}></span>
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
              {checkPermission('orders') && (
                <Link
                  to="/staff-portal/orders"
                  className={`
                  group relative p-3 sm:p-4 border rounded-xl sm:rounded-2xl text-center transition-all duration-200 touch-manipulation
                  ${colors.card.default} ${colors.hover.borderPrimary} hover:shadow-md
                `}
                >
                  <div className="relative">
                    <div className={`w-10 h-10 sm:w-11 sm:h-11 ${colors.bg.primaryLighter} ${colors.text.primaryDark} rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform`}>
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-900">View Orders</div>
                  </div>
                </Link>
              )}
              {checkPermission('kot') && (
                <Link
                  to="/staff-portal/kitchen"
                  className={`
                  group relative p-3 sm:p-4 border rounded-xl sm:rounded-2xl text-center transition-all duration-200 touch-manipulation
                  bg-white border-gray-200 hover:border-green-300 hover:shadow-md
                `}
                >
                  <div className="relative">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-900">View KOT</div>
                  </div>
                </Link>
              )}
              {checkPermission('tables') && (
                <Link
                  to="/staff-portal/tables"
                  className={`
                  group relative p-3 sm:p-4 border rounded-xl sm:rounded-2xl text-center transition-all duration-200 touch-manipulation
                  bg-white border-gray-200 hover:border-cyan-300 hover:shadow-md
                `}
                >
                  <div className="relative">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-cyan-100 text-cyan-600 rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 297 297">
                        <path d="M181.115,236.463h-22.731V125.768h87.963c5.458,0,9.884-4.425,9.884-9.883V66.961c0-5.458-4.426-9.884-9.884-9.884H50.653 c-5.458,0-9.884,4.426-9.884,9.884v48.924c0,5.458,4.426,9.883,9.884,9.883h87.963v110.695h-22.731 c-5.459,0-9.884,4.426-9.884,9.884c0,5.458,4.425,9.884,9.884,9.884h65.23c5.458,0,9.884-4.426,9.884-9.884 C190.999,240.889,186.573,236.463,181.115,236.463z M60.536,76.845h175.928v29.156H60.536V76.845z" />
                        <path d="M0,246.347c0,5.458,4.426,9.884,9.884,9.884s9.883-4.426,9.883-9.884v-55.348h61.772v55.348 c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.883-4.426,9.883-9.884V148.5c0-5.458-4.425-9.884-9.883-9.884H19.767V50.653 c0-5.458-4.425-9.884-9.883-9.884S0,45.195,0,50.653V246.347z M19.767,158.384h61.772v12.849H19.767V158.384z" />
                        <path d="M195.693,246.347c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.884-4.426,9.884-9.884v-55.348h61.772v55.348 c0,5.458,4.425,9.884,9.883,9.884c5.458,0,9.884-4.426,9.884-9.884V50.653c0-5.458-4.426-9.884-9.884-9.884 c-5.458,0-9.883,4.426-9.883,9.884v87.963h-71.656c-5.458,0-9.884,4.426-9.884,9.884V246.347z M215.461,171.232v-12.849h61.772 v12.849H215.461z" />
                      </svg>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-900">Tables</div>
                  </div>
                </Link>
              )}
              {(checkPermission('menu_items') || checkPermission('menu_categories') || checkPermission('menu_addons')) && (
                <Link
                  to="/menu"
                  className={`
                  group relative p-3 sm:p-4 border rounded-xl sm:rounded-2xl text-center transition-all duration-200 touch-manipulation
                  bg-white border-gray-200 hover:border-purple-300 hover:shadow-md
                `}
                >
                  <div className="relative">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-900">Menu</div>
                  </div>
                </Link>
              )}
              {checkPermission('customers') && (
                <Link
                  to="/customer"
                  className={`
                  group relative p-3 sm:p-4 border rounded-xl sm:rounded-2xl text-center transition-all duration-200 touch-manipulation
                  bg-white border-gray-200 hover:border-blue-300 hover:shadow-md
                `}
                >
                  <div className="relative">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-900">Customers</div>
                  </div>
                </Link>
              )}
              {checkPermission('analytics') && (
                <Link
                  to="/analytics"
                  className={`
                  group relative p-3 sm:p-4 border rounded-xl sm:rounded-2xl text-center transition-all duration-200 touch-manipulation
                  bg-white border-gray-200 hover:border-yellow-300 hover:shadow-md
                `}
                >
                  <div className="relative">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-yellow-100 text-yellow-600 rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-900">Analytics</div>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      )
      }
    </StaffLayout >
  )
}

export default StaffDashboard



