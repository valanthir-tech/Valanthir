import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { 
  Order, 
  OrderInsert, 
  OrderUpdate, 
  OrderItem,
  OrderStatus,
  PaymentStatus 
} from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface OrderWithItems extends Order {
  order_items: OrderItem[]
  table?: { table_number: number; name: string | null } | null
  customer?: { name: string; phone: string | null } | null
  staff?: { display_name: string | null } | null
}

interface UseOrdersOptions {
  restaurantId: string
  autoFetch?: boolean
}

interface OrderFilters {
  status?: OrderStatus | OrderStatus[]
  paymentStatus?: PaymentStatus
  orderType?: 'dine_in' | 'takeaway' | 'delivery'
  tableId?: string
  customerId?: string
  staffId?: string
  dateFrom?: string
  dateTo?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useOrders({ restaurantId, autoFetch = false }: UseOrdersOptions) {
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH ORDERS
  // ============================================================================

  const fetchOrders = useCallback(async (filters?: OrderFilters) => {
    if (!restaurantId) {
      // Don't set error, just return empty - restaurant will load soon
      setOrders([])
      return []
    }

    setIsLoading(true)
    setError(null)

    try {
      let ordersData: any[] = []

      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        console.log('[useOrders] Fetching orders via RPC for staff:', currentStaff.id)
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_orders', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[useOrders] RPC error fetching orders:', rpcError)
          throw rpcError
        }

        interface RpcResponse<T = unknown> {
          success: boolean
          data?: T
          error?: string
        }
        
        const rpcData = rawRpcData as unknown as RpcResponse<any[]>

        if (rpcData?.success && rpcData.data) {
          ordersData = rpcData.data
          console.log('[useOrders] Orders fetched via RPC:', ordersData.length)
        } else {
          console.warn('[useOrders] RPC returned no orders data')
          ordersData = []
        }

        // Apply filters to RPC data
        if (filters) {
          if (filters.status) {
            const statusArray = Array.isArray(filters.status) ? filters.status : [filters.status]
            ordersData = ordersData.filter((o: any) => statusArray.includes(o.status))
          }
          if (filters.paymentStatus) {
            ordersData = ordersData.filter((o: any) => o.payment_status === filters.paymentStatus)
          }
          if (filters.orderType) {
            ordersData = ordersData.filter((o: any) => o.order_type === filters.orderType)
          }
          if (filters.tableId) {
            ordersData = ordersData.filter((o: any) => o.table_id === filters.tableId)
          }
          if (filters.customerId) {
            ordersData = ordersData.filter((o: any) => o.customer_id === filters.customerId)
          }
          if (filters.dateFrom) {
            ordersData = ordersData.filter((o: any) => new Date(o.created_at) >= new Date(filters.dateFrom!))
          }
          if (filters.dateTo) {
            ordersData = ordersData.filter((o: any) => new Date(o.created_at) <= new Date(filters.dateTo!))
          }
        }

        // Fetch related data (order_items, table, customer, staff) for each order
        const ordersWithDetails = await Promise.all(
          ordersData.map(async (order: any) => {
            const [itemsResult, tableResult, customerResult, staffResult] = await Promise.all([
              supabase.from('order_items').select('*').eq('order_id', order.id),
              order.table_id ? supabase.from('tables').select('table_number, name').eq('id', order.table_id).single() : Promise.resolve({ data: null }),
              order.customer_id ? supabase.from('customers').select('name, phone').eq('id', order.customer_id).single() : Promise.resolve({ data: null }),
              order.staff_id ? supabase.from('staff').select('display_name').eq('id', order.staff_id).single() : Promise.resolve({ data: null })
            ])

            return {
              ...order,
              order_items: itemsResult.data || [],
              table: tableResult.data || null,
              customer: customerResult.data || null,
              staff: staffResult.data || null
            }
          })
        )

        setOrders(ordersWithDetails as OrderWithItems[])
        return ordersWithDetails as OrderWithItems[]
      }

      // Direct query for authenticated users
      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items(*),
          table:tables(table_number, name),
          customer:customers(name, phone),
          staff:staff!orders_staff_id_fkey(display_name)
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.status) {
        if (Array.isArray(filters.status)) {
          query = query.in('status', filters.status)
        } else {
          query = query.eq('status', filters.status)
        }
      }

      if (filters?.paymentStatus) {
        query = query.eq('payment_status', filters.paymentStatus)
      }

      if (filters?.orderType) {
        query = query.eq('order_type', filters.orderType)
      }

      if (filters?.tableId) {
        query = query.eq('table_id', filters.tableId)
      }

      if (filters?.customerId) {
        query = query.eq('customer_id', filters.customerId)
      }

      if (filters?.dateFrom) {
        query = query.gte('created_at', filters.dateFrom)
      }

      if (filters?.dateTo) {
        query = query.lte('created_at', filters.dateTo)
      }

      const { data, error: fetchError } = await query

      if (fetchError) {
        console.error('useOrders: Query error:', fetchError)
        throw fetchError
      }
      
      console.log('useOrders: Fetched orders:', data?.length || 0, 'for restaurant:', restaurantId)
      if (data && data.length > 0) {
        console.log('useOrders: Sample order:', {
          id: data[0].id,
          order_number: data[0].order_number,
          status: data[0].status,
          payment_status: data[0].payment_status,
          order_type: data[0].order_type,
          has_customer: !!data[0].customer,
          has_staff: !!data[0].staff,
          has_table: !!data[0].table
        })
      }
      
      setOrders((data as unknown as OrderWithItems[]) || [])
      
      return (data as unknown as OrderWithItems[]) || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch orders'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, currentStaff?.id, user])

  // ============================================================================
  // GET SINGLE ORDER
  // ============================================================================

  const getOrder = useCallback(async (orderId: string): Promise<OrderWithItems | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }
    
    try {
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*, menu_item:menu_items(name)),
          table:tables(table_number, name, space:spaces(name)),
          customer:customers(*),
          staff:staff!orders_staff_id_fkey(display_name, phone)
        `)
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (fetchError) throw fetchError
      return data as unknown as OrderWithItems
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch order'
      setError(message)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // CREATE ORDER
  // ============================================================================

  const createOrder = useCallback(async (
    orderData: Omit<OrderInsert, 'restaurant_id' | 'order_number'> & { order_number?: string },
    items?: Omit<OrderItem, 'id' | 'order_id' | 'created_at' | 'updated_at'>[],
    options?: {
      staffId?: string
      userId?: string  // For owner's user_id (to set created_by)
      autoCreateKOT?: boolean
    }
  ): Promise<Order | null> => {
    setIsLoading(true)
    setError(null)

    try {
      // Determine staff_id and user_id based on options
      // If staffId is provided, it's a staff member creating the order
      // If userId is provided (without staffId), it's an owner creating the order
      const staffId = options?.staffId || orderData.staff_id || null
      const userId = options?.userId || null

      // Prepare order data as JSONB
      const orderDataJsonb = {
        order_number: orderData.order_number || null,
        order_type: orderData.order_type || 'dine_in',
        table_id: orderData.table_id || null,
        customer_id: orderData.customer_id || null,
        guest_count: orderData.guest_count || 1,
        status: orderData.status || 'pending',
        payment_status: orderData.payment_status || 'unpaid',
        subtotal: orderData.subtotal || 0,
        discount_amount: orderData.discount_amount || 0,
        discount_percent: orderData.discount_percent || null,
        discount_reason: orderData.discount_reason || null,
        service_charge: orderData.service_charge || 0,
        tax_amount: orderData.tax_amount || 0,
        total_amount: orderData.total_amount || 0,
        paid_amount: orderData.paid_amount || 0,
        delivery_address: orderData.delivery_address || null,
        delivery_fee: orderData.delivery_fee || null,
        delivery_notes: orderData.delivery_notes || null,
        notes: orderData.notes || null,
        kitchen_notes: orderData.kitchen_notes || null,
      }

      // Prepare order items as JSONB array
      const orderItemsJsonb = items && items.length > 0
        ? items.map(item => ({
            menu_item_id: item.menu_item_id,
            item_name: item.item_name,
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            total_price: item.total_price || 0,
            addons: item.addons || null,
            addons_total: item.addons_total || 0,
            notes: item.notes || null,
            status: item.status || 'pending',
            serve_status: (item as any).serve_status || 'NOT_SERVED',
            served_qty: (item as any).served_qty || 0,
          }))
        : null

      // Call RPC function to create order (bypasses RLS)
      const { data: rawRpcResult, error: rpcError } = await supabase
        .rpc('create_order', {
          p_restaurant_id: restaurantId,
          p_table_id: orderData.table_id || undefined,
          p_order_type: (orderData.order_type || 'dine_in') as string,
          p_items: orderItemsJsonb || [],
          p_customer_id: orderData.customer_id || undefined,
          p_notes: orderData.notes || undefined,
          p_staff_id: staffId || undefined,
          p_user_id: userId || undefined,
        })
        .single()

      if (rpcError) {
        console.error('[useOrders] RPC error creating order:', rpcError)
        throw rpcError
      }

      interface CreateOrderResult {
        success: boolean
        error?: string
        order?: any
      }
      
      const rpcResult = rawRpcResult as unknown as CreateOrderResult

      if (!rpcResult || !rpcResult.success) {
        const errorMsg = rpcResult?.error || 'Failed to create order'
        console.error('[useOrders] Order creation failed:', errorMsg)
        throw new Error(errorMsg)
      }

      // Extract order from RPC result
      const order = rpcResult.order as any
      console.log('Order created successfully via RPC:', order?.id, order?.order_number)

      // Return the order (RPC already includes order_items)
      return order as Order
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create order'
      setError(message)
      console.error('[useOrders] Error creating order:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE ORDER
  // ============================================================================

  const updateOrder = useCallback(async (
    orderId: string,
    updates: OrderUpdate
  ): Promise<Order | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: updateError } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', orderId)
        .select()
        .single()

      if (updateError) throw updateError
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update order'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  // ============================================================================
  // UPDATE ORDER STATUS
  // ============================================================================

  const updateOrderStatus = useCallback(async (
    orderId: string,
    status: OrderStatus
  ): Promise<boolean> => {
    const timestamps: Partial<OrderUpdate> = { status }

    // Add appropriate timestamp
    const now = new Date().toISOString()
    switch (status) {
      case 'preparing':
        timestamps.preparing_at = now
        break
      case 'ready':
        timestamps.ready_at = now
        break
      case 'completed':
        timestamps.completed_at = now
        break
      case 'cancelled':
        timestamps.cancelled_at = now
        break
    }

    const result = await updateOrder(orderId, timestamps)

    // If order status becomes 'preparing', update associated KOTs to 'preparing'
    if (status === 'preparing') {
      const { data: kots, error: kotFetchError } = await supabase
        .from('kot')
        .select('id, status')
        .eq('order_id', orderId)

      if (kotFetchError) {
        console.error('Error fetching KOTs for order status update:', kotFetchError)
      } else if (kots && kots.length > 0) {
        const kotsToUpdate = kots.filter(k => 
          k.status !== 'preparing' && 
          k.status !== 'completed' && 
          k.status !== 'served' && 
          k.status !== 'cancelled'
        )
        if (kotsToUpdate.length > 0) {
          const { error: kotUpdateError } = await supabase
            .from('kot')
            .update({ 
              status: 'preparing', 
              started_at: now 
            })
            .in('id', kotsToUpdate.map(k => k.id))

          if (kotUpdateError) {
            console.error('Error updating KOT status to preparing:', kotUpdateError)
          }
        }
      }
    }

    // If order is completed, update table status to available
    if (status === 'completed') {
      const { data: order } = await supabase
        .from('orders')
        .select('table_id, order_type')
        .eq('id', orderId)
        .single()

      if (order && order.table_id && order.order_type === 'dine_in') {
        await supabase
          .from('tables')
          .update({ status: 'available' })
          .eq('id', order.table_id)
      }
    }

    return result !== null
  }, [updateOrder])

  // ============================================================================
  // RECALCULATE ORDER TOTALS
  // ============================================================================

  const recalculateOrderTotals = useCallback(async (orderId: string): Promise<boolean> => {
    try {
      // Get all order items
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select('total_price, addons_total')
        .eq('order_id', orderId)
        .neq('status', 'cancelled')

      if (itemsError) throw itemsError

      // Calculate subtotal
      // total_price should include base price + addons, but for backward compatibility
      // we add both total_price and addons_total (in case old items don't include addons in total_price)
      const subtotal = items?.reduce((sum, item) => {
        // total_price = (base_price + addons_per_item) * quantity (from new items)
        // OR total_price = base_price * quantity (from old items)
        // So we add both to be safe, but ideally total_price should include everything
        return sum + (item.total_price || 0) + (item.addons_total || 0)
      }, 0) || 0

      // Get restaurant tax rate
      const { data: order } = await supabase
        .from('orders')
        .select('restaurant:restaurants(tax_rate), discount_amount, service_charge')
        .eq('id', orderId)
        .single()

      const taxRate = (order?.restaurant as { tax_rate: number } | null)?.tax_rate || 13
      const discountAmount = order?.discount_amount || 0
      const serviceCharge = order?.service_charge || 0

      const taxableAmount = subtotal - discountAmount
      const taxAmount = (taxableAmount * taxRate) / 100
      const totalAmount = taxableAmount + taxAmount + serviceCharge

      // Update order
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          subtotal,
          tax_amount: taxAmount,
          total_amount: totalAmount,
        })
        .eq('id', orderId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      console.error('Failed to recalculate totals:', err)
      return false
    }
  }, [])

  // ============================================================================
  // ADD ITEMS TO ORDER
  // ============================================================================

  const addOrderItems = useCallback(async (
    orderId: string,
    items: Omit<OrderItem, 'id' | 'order_id' | 'created_at' | 'updated_at'>[]
  ): Promise<boolean> => {
    try {
      const orderItems = items.map(item => ({
        ...item,
        order_id: orderId,
      }))

      const { error: insertError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (insertError) throw insertError

      // Recalculate order totals
      await recalculateOrderTotals(orderId)

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add items'
      setError(message)
      return false
    }
  }, [recalculateOrderTotals])

  // ============================================================================
  // ADD ITEMS TO EXISTING ORDER (WITH NEW KOT)
  // ============================================================================

  const addItemsToOrder = useCallback(async (
    orderId: string,
    items: Omit<OrderItem, 'id' | 'order_id' | 'created_at' | 'updated_at'>[],
    options?: {
      staffId?: string
      createNewKOT?: boolean // Default: true - always create new KOT for new items
    }
  ): Promise<{ order: Order | null; kot: any | null }> => {
    setIsLoading(true)
    setError(null)

    try {
      // Insert new order items
      const orderItems = items.map(item => ({
        ...item,
        order_id: orderId,
        kot_id: null, // Will be set after KOT creation
        status: 'pending',
        serve_status: 'NOT_SERVED',
        served_qty: 0,
      }))

      const { data: insertedItems, error: insertError } = await supabase
        .from('order_items')
        .insert(orderItems)
        .select('id')

      if (insertError) throw insertError
      const insertedItemIds = insertedItems?.map(item => item.id) || []

      if (insertedItemIds.length === 0) {
        throw new Error('No items were inserted')
      }

      // Create new KOT for these items (multiple KOTs per order support)
      let kot = null
      const shouldCreateKOT = options?.createNewKOT !== false

      if (shouldCreateKOT) {
        // Get or create KOT settings
        let { data: kotSettings } = await supabase
          .from('kot_settings')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .maybeSingle()

        if (!kotSettings) {
          const defaultSettings = {
            restaurant_id: restaurantId,
            kot_prefix: 'KOT',
            kot_number_start: 1,
            kot_number_current: 1,
            auto_print: false,
            print_on_order: false,
            print_on_update: false,
            copies_count: 1,
            show_table_info: true,
            show_customer_info: false,
            show_waiter_name: true,
            show_order_time: true,
            show_cooking_instructions: true,
            paper_size: 'Thermal',
            font_size: 'medium',
            route_by_category: true,
          }

          const { data: newSettings, error: createSettingsError } = await supabase
            .from('kot_settings')
            .insert(defaultSettings)
            .select()
            .single()

          if (createSettingsError) throw createSettingsError
          kotSettings = newSettings
        }

        // Count existing KOTs for this order to generate sequential number
        const { count: existingKOTCount } = await supabase
          .from('kot')
          .select('*', { count: 'exact', head: true })
          .eq('order_id', orderId)

        // Generate sequential KOT number per order
        const kotSequence = (existingKOTCount || 0) + 1
        const kotNumber = `${kotSettings.kot_prefix}-${String(kotSequence).padStart(3, '0')}`

        const kotStatus = 'sent_to_kitchen' // New items from POS go directly to kitchen
        const now = new Date().toISOString()

        // Create new KOT
        const { data: newKOT, error: kotError } = await supabase
          .from('kot')
          .insert({
            restaurant_id: restaurantId,
            order_id: orderId,
            kot_number: kotNumber,
            created_by: options?.staffId || null,
            status: kotStatus,
            priority: 'normal',
            sent_to_kitchen_at: now,
          })
          .select()
          .single()

        if (kotError) throw kotError
        kot = newKOT

        // Update order items with new KOT ID
        const { error: updateItemsError } = await supabase
          .from('order_items')
          .update({
            kot_id: kot.id,
            status: 'sent',
            sent_to_kitchen_at: now,
          })
          .in('id', insertedItemIds)

        if (updateItemsError) {
          console.error('Failed to update order items with KOT ID:', updateItemsError)
        }

        // Increment global KOT counter
        await supabase
          .from('kot_settings')
          .update({ kot_number_current: (kotSettings.kot_number_current || 1) + 1 })
          .eq('id', kotSettings.id)
      }

      // Recalculate order totals
      await recalculateOrderTotals(orderId)

      // Get updated order
      const updatedOrder = await getOrder(orderId)

      return {
        order: updatedOrder,
        kot,
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add items to order'
      setError(message)
      return { order: null, kot: null }
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, getOrder, recalculateOrderTotals])

  // ============================================================================
  // DELETE ORDER (SOFT DELETE)
  // ============================================================================

  const deleteOrder = useCallback(async (orderId: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      // Get order with all related data
      const { data: orderData, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*)
        `)
        .eq('id', orderId)
        .single()

      if (fetchError) throw fetchError
      if (!orderData) throw new Error('Order not found')

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      // Move order and order_items to trash
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'orders',
          record_ids: [orderId],
          record_data: {
            order: orderData,
            order_items: orderData.order_items || []
          },
          deleted_by: user.id
        })

      if (trashError) throw trashError

      // Delete order items first (foreign key constraint)
      if (orderData.order_items && orderData.order_items.length > 0) {
        const itemIds = orderData.order_items.map((item: any) => item.id)
        const { error: itemsDeleteError } = await supabase
          .from('order_items')
          .delete()
          .in('id', itemIds)

        if (itemsDeleteError) throw itemsDeleteError
      }

      // Delete order
      const { error: deleteError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId)

      if (deleteError) throw deleteError

      // Refresh orders list
      await fetchOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete order'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchOrders])

  // ============================================================================
  // BULK UPDATE ORDER STATUS
  // ============================================================================

  const bulkUpdateOrderStatus = useCallback(async (
    orderIds: string[],
    status: OrderStatus
  ): Promise<boolean> => {
    if (orderIds.length === 0) return false

    setIsLoading(true)
    setError(null)

    try {
      const timestamps: Partial<OrderUpdate> = { status }
      const now = new Date().toISOString()

      // Add appropriate timestamp
      switch (status) {
        case 'confirmed':
          timestamps.confirmed_at = now
          break
        case 'preparing':
          timestamps.preparing_at = now
          break
        case 'ready':
          timestamps.ready_at = now
          break
        case 'completed':
          timestamps.completed_at = now
          timestamps.served_at = now
          break
        case 'cancelled':
          timestamps.cancelled_at = now
          break
      }

      const { error: updateError } = await supabase
        .from('orders')
        .update(timestamps)
        .in('id', orderIds)

      if (updateError) throw updateError

      // Refresh orders list
      await fetchOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update orders'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchOrders])

  // ============================================================================
  // BULK DELETE ORDERS
  // ============================================================================

  const bulkDeleteOrders = useCallback(async (orderIds: string[]): Promise<boolean> => {
    if (orderIds.length === 0) return false

    setIsLoading(true)
    setError(null)

    try {
      // Get all orders with their items
      const { data: ordersData, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*)
        `)
        .in('id', orderIds)

      if (fetchError) throw fetchError
      if (!ordersData || ordersData.length === 0) throw new Error('Orders not found')

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      // Move all orders to trash
      const trashInserts = ordersData.map(order => ({
        restaurant_id: restaurantId,
        table_name: 'orders',
        record_ids: [order.id],
        record_data: {
          order: order,
          order_items: order.order_items || []
        },
        deleted_by: user.id
      }))

      const { error: trashError } = await supabase
        .from('trash')
        .insert(trashInserts)

      if (trashError) throw trashError

      // Delete all order items first
      const allItemIds = ordersData.flatMap(order => 
        (order.order_items || []).map((item: any) => item.id)
      )

      if (allItemIds.length > 0) {
        const { error: itemsDeleteError } = await supabase
          .from('order_items')
          .delete()
          .in('id', allItemIds)

        if (itemsDeleteError) throw itemsDeleteError
      }

      // Delete all orders
      const { error: deleteError } = await supabase
        .from('orders')
        .delete()
        .in('id', orderIds)

      if (deleteError) throw deleteError

      // Refresh orders list
      await fetchOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete orders'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchOrders])

  // ============================================================================
  // PARTIAL SERVE FUNCTIONALITY
  // ============================================================================

  const serveOrderItem = useCallback(async (
    itemId: string,
    servedQuantity: number,
    staffId?: string
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      // Get current item
      const { data: item, error: itemError } = await (supabase
        .from('order_items')
        .select('id, quantity, order_id, serve_status, served_qty') as any)
        .eq('id', itemId)
        .single()

      if (itemError || !item) {
        throw new Error('Order item not found')
      }

      // Cast item to expected shape since select types don't match runtime
      const orderItem = item as { id: string; quantity: number; order_id: string; serve_status: string | null; served_qty: number | null }

      // Validate served quantity
      if (servedQuantity < 0 || servedQuantity > orderItem.quantity) {
        throw new Error(`Served quantity must be between 0 and ${orderItem.quantity}`)
      }

      // Determine serve_status based on served quantity
      let serveStatus: 'NOT_SERVED' | 'PARTIALLY_SERVED' | 'SERVED'
      if (servedQuantity === 0) {
        serveStatus = 'NOT_SERVED'
      } else if (servedQuantity < orderItem.quantity) {
        serveStatus = 'PARTIALLY_SERVED'
      } else {
        serveStatus = 'SERVED'
      }

      const now = new Date().toISOString()
      const updateData: any = {
        served_qty: servedQuantity,
        serve_status: serveStatus,
      }

      // Set served_at timestamp if serving for the first time
      if (servedQuantity > 0 && (!orderItem.served_qty || orderItem.served_qty === 0)) {
        updateData.served_at = now
      }

      // Update item
      const { error: updateError } = await supabase
        .from('order_items')
        .update(updateData)
        .eq('id', itemId)

      if (updateError) throw updateError

      // Check if all items in the order are fully served
      const { data: allItems, error: itemsError } = await (supabase
        .from('order_items')
        .select('id, quantity, served_qty, serve_status') as any)
        .eq('order_id', orderItem.order_id)
        .neq('status', 'cancelled')

      if (itemsError) {
        console.error('Error checking order items:', itemsError)
      } else if (allItems) {
        // Cast to expected shape
        const typedItems = allItems as Array<{ id: string; quantity: number; served_qty: number | null; serve_status: string | null }>
        // Check if all items are fully served
        const allServed = typedItems.every(i => 
          i.serve_status === 'SERVED' && 
          (i.served_qty || 0) >= i.quantity
        )

        // If all items are served, update order status to completed
        if (allServed) {
          await supabase
            .from('orders')
            .update({ 
              status: 'completed',
              completed_at: now,
            })
            .eq('id', orderItem.order_id)
        }
      }

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to serve item'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  // ============================================================================
  // UPDATE ORDER ITEM STATUS
  // ============================================================================

  const updateOrderItemStatus = useCallback(async (
    itemId: string,
    status: string
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const updates: Record<string, unknown> = { status }
      const now = new Date().toISOString()

      // Add appropriate timestamp based on status
      switch (status) {
        case 'sent_to_kitchen':
          updates.sent_to_kitchen_at = now
          break
        case 'ready':
          updates.ready_at = now
          break
        case 'served':
          updates.served_at = now
          break
      }

      // Get order_id and kot_id before updating
      const { data: itemData, error: itemFetchError } = await supabase
        .from('order_items')
        .select('order_id, kot_id')
        .eq('id', itemId)
        .single()

      if (itemFetchError) throw itemFetchError
      const orderId = itemData?.order_id
      const kotId = itemData?.kot_id

      const { error: updateError } = await supabase
        .from('order_items')
        .update(updates)
        .eq('id', itemId)

      if (updateError) throw updateError

      // Recalculate and update order status based on all item statuses
      if (orderId) {
        const { data: allItems, error: itemsFetchError } = await supabase
          .from('order_items')
          .select('status')
          .eq('order_id', orderId)

        if (!itemsFetchError && allItems && allItems.length > 0) {
          const itemStatuses = allItems.map(item => item.status)
          const allServed = itemStatuses.every(s => s === 'served')
          const allReady = itemStatuses.every(s => s === 'ready' || s === 'served')
          const anyReady = itemStatuses.some(s => s === 'ready' || s === 'served')
          const anySentToKitchen = itemStatuses.some(s => s === 'sent_to_kitchen' || s === 'ready' || s === 'served')

          let newOrderStatus: OrderStatus | null = null
          const orderUpdates: Partial<OrderUpdate> = {}

          // Determine order status based on item statuses (priority order)
          if (allServed) {
            // All items served - order is ready for payment
            newOrderStatus = 'ready'
            orderUpdates.ready_at = now
          } else if (allReady) {
            // All items ready (but not all served yet)
            newOrderStatus = 'ready'
            if (!orderUpdates.ready_at) orderUpdates.ready_at = now
          } else if (anyReady || anySentToKitchen) {
            // Some items ready/served, but not all - still preparing others
            newOrderStatus = 'preparing'
            if (!orderUpdates.preparing_at) orderUpdates.preparing_at = now
          } else if (anySentToKitchen) {
            // Items sent to kitchen but not ready yet
            newOrderStatus = 'preparing'
            if (!orderUpdates.preparing_at) orderUpdates.preparing_at = now
          }

          if (newOrderStatus) {
            const { data: currentOrder } = await supabase
              .from('orders')
              .select('status, table_id, order_type')
              .eq('id', orderId)
              .single()

            if (currentOrder && currentOrder.status !== newOrderStatus) {
              orderUpdates.status = newOrderStatus
              const { error: orderUpdateError } = await supabase
                .from('orders')
                .update(orderUpdates)
                .eq('id', orderId)

              if (orderUpdateError) {
                console.error('Error updating order status:', orderUpdateError)
              }

              // If order status becomes 'preparing', update KOT status
              if (newOrderStatus === 'preparing' && kotId) {
                const { data: currentKot } = await supabase
                  .from('kot')
                  .select('status')
                  .eq('id', kotId)
                  .single()

                if (currentKot && currentKot.status !== 'in_progress' && currentKot.status !== 'completed' && currentKot.status !== 'cancelled') {
                  await supabase
                    .from('kot')
                    .update({ status: 'in_progress', started_at: now })
                    .eq('id', kotId)
                }
              }

              // If order is completed and has a table, mark table as available
              if (newOrderStatus === 'completed' && currentOrder.table_id && currentOrder.order_type === 'dine_in') {
                await supabase
                  .from('tables')
                  .update({ status: 'available' })
                  .eq('id', currentOrder.table_id)
              }
            }
          }
        }
      }

      // Refresh orders to get updated data
      await fetchOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update order item status'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchOrders])

  // ============================================================================
  // BULK UPDATE ORDER ITEM STATUS
  // ============================================================================

  const bulkUpdateOrderItemStatus = useCallback(async (
    itemIds: string[],
    status: string
  ): Promise<boolean> => {
    if (itemIds.length === 0) return false

    setIsLoading(true)
    setError(null)

    try {
      const updates: Record<string, unknown> = { status }
      const now = new Date().toISOString()

      // Add appropriate timestamp based on status
      switch (status) {
        case 'sent_to_kitchen':
          updates.sent_to_kitchen_at = now
          break
        case 'ready':
          updates.ready_at = now
          break
        case 'served':
          updates.served_at = now
          break
      }

      // Get order_ids and kot_ids before updating
      const { data: itemsData, error: itemsFetchError } = await supabase
        .from('order_items')
        .select('order_id, kot_id')
        .in('id', itemIds)

      if (itemsFetchError) throw itemsFetchError

      const { error: updateError } = await supabase
        .from('order_items')
        .update(updates)
        .in('id', itemIds)

      if (updateError) throw updateError

      // Group items by order_id and update each order's status
      if (itemsData && itemsData.length > 0) {
        const orderIds = [...new Set(itemsData.map(item => item.order_id).filter(Boolean))]
        const kotIds = [...new Set(itemsData.map(item => item.kot_id).filter(Boolean))]

        for (const orderId of orderIds) {
          const { data: allItems, error: allItemsError } = await supabase
            .from('order_items')
            .select('status')
            .eq('order_id', orderId)

          if (!allItemsError && allItems && allItems.length > 0) {
            const itemStatuses = allItems.map(item => item.status)
            const allServed = itemStatuses.every(s => s === 'served')
            const allReady = itemStatuses.every(s => s === 'ready' || s === 'served')
            const anyReady = itemStatuses.some(s => s === 'ready' || s === 'served')
            const anySentToKitchen = itemStatuses.some(s => s === 'sent_to_kitchen' || s === 'ready' || s === 'served')

            let newOrderStatus: OrderStatus | null = null
            const orderUpdates: Partial<OrderUpdate> = {}

            // Determine order status based on item statuses (priority order)
            if (allServed) {
              newOrderStatus = 'ready'
              orderUpdates.ready_at = now
            } else if (allReady) {
              newOrderStatus = 'ready'
              if (!orderUpdates.ready_at) orderUpdates.ready_at = now
            } else if (anyReady || anySentToKitchen) {
              newOrderStatus = 'preparing'
              if (!orderUpdates.preparing_at) orderUpdates.preparing_at = now
            } else if (anySentToKitchen) {
              newOrderStatus = 'preparing'
              if (!orderUpdates.preparing_at) orderUpdates.preparing_at = now
            }

            if (newOrderStatus) {
              const { data: currentOrder } = await supabase
                .from('orders')
                .select('status, table_id, order_type')
                .eq('id', orderId)
                .single()

              if (currentOrder && currentOrder.status !== newOrderStatus) {
                orderUpdates.status = newOrderStatus
                const { error: orderUpdateError } = await supabase
                  .from('orders')
                  .update(orderUpdates)
                  .eq('id', orderId)

                if (orderUpdateError) {
                  console.error('Error updating order status:', orderUpdateError)
                }

                // If order status becomes 'preparing', update associated KOTs
                if (newOrderStatus === 'preparing') {
                  const { data: kots, error: kotFetchError } = await supabase
                    .from('kot')
                    .select('id, status')
                    .eq('order_id', orderId)

                  if (kotFetchError) {
                    console.error('Error fetching KOTs for order status update:', kotFetchError)
                  } else if (kots && kots.length > 0) {
                    const kotsToUpdate = kots.filter(k => k.status !== 'in_progress' && k.status !== 'completed' && k.status !== 'cancelled')
                    if (kotsToUpdate.length > 0) {
                      await supabase
                        .from('kot')
                        .update({ status: 'in_progress', started_at: now })
                        .in('id', kotsToUpdate.map(k => k.id))
                    }
                  }
                }

                // If order is completed and has a table, mark table as available
                if (newOrderStatus === 'completed' && currentOrder.table_id && currentOrder.order_type === 'dine_in') {
                  await supabase
                    .from('tables')
                    .update({ status: 'available' })
                    .eq('id', currentOrder.table_id)
                }
              }
            }
          }
        }
      }

      // Refresh orders to get updated data
      await fetchOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update order items status'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchOrders])

  // ============================================================================
  // GET TODAY'S ORDERS COUNT
  // ============================================================================

  const getTodayOrdersCount = useCallback(async (): Promise<number> => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { count } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('restaurant_id', restaurantId)
      .gte('created_at', today.toISOString())

    return count || 0
  }, [restaurantId])

  // ============================================================================
  // CONFIRM QR ORDER (Send KOT to Kitchen)
  // ============================================================================

  const confirmQROrder = useCallback(async (
    orderId: string,
    staffId?: string
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      // Find pending KOT for this order
      const { data: kots, error: kotFetchError } = await supabase
        .from('kot')
        .select('id, status')
        .eq('order_id', orderId)
        .eq('status', 'pending')

      if (kotFetchError) throw kotFetchError

      if (!kots || kots.length === 0) {
        setError('No pending KOT found for this order')
        return false
      }

      const now = new Date().toISOString()

      // Update all pending KOTs to sent_to_kitchen
      const { error: kotUpdateError } = await supabase
        .from('kot')
        .update({
          status: 'sent_to_kitchen',
          sent_to_kitchen_at: now,
        })
        .in('id', kots.map(k => k.id))

      if (kotUpdateError) throw kotUpdateError

      // Update order items status
      const { error: itemsUpdateError } = await supabase
        .from('order_items')
        .update({
          status: 'sent',
          sent_to_kitchen_at: now,
        })
        .eq('order_id', orderId)
        .eq('status', 'pending')

      if (itemsUpdateError) {
        console.error('Failed to update order items:', itemsUpdateError)
        // Don't throw - KOT update succeeded
      }

      // Refresh orders
      await fetchOrders()

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to confirm QR order'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchOrders, restaurantId])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    orders,
    isLoading,
    error,
    fetchOrders,
    getOrder,
    confirmQROrder,
    createOrder,
    updateOrder,
    updateOrderStatus,
    addOrderItems,
    recalculateOrderTotals,
    deleteOrder,
    bulkUpdateOrderStatus,
    bulkDeleteOrders,
    updateOrderItemStatus,
    bulkUpdateOrderItemStatus,
    addItemsToOrder,
    serveOrderItem,
    getTodayOrdersCount,
  }
}

export default useOrders

