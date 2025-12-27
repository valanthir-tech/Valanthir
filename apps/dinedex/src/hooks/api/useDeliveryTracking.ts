import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Order } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

export type DeliveryTrackingStatus = 
  | 'ready_for_pickup'
  | 'picked_up'
  | 'delivered'
  | 'released'

export interface OrderDeliveryTracking {
  id: string
  order_id: string
  restaurant_id: string
  status: DeliveryTrackingStatus
  picked_up_by: string | null
  picked_up_at: string | null
  delivered_by: string | null
  delivered_at: string | null
  released_by: string | null
  released_at: string | null
  release_reason: string | null
  wait_time_seconds: number | null
  delivery_time_seconds: number | null
  created_at: string
  updated_at: string
}

export interface OrderWithDeliveryTracking extends Order {
  delivery_tracking?: OrderDeliveryTracking | null
  table?: { table_number: number; name: string | null } | null
  order_items?: Array<{
    id: string
    item_name: string
    quantity: number
    status: string
  }>
}

interface UseDeliveryTrackingOptions {
  restaurantId: string
  waiterId?: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useDeliveryTracking({ 
  restaurantId, 
  waiterId,
  autoFetch = false 
}: UseDeliveryTrackingOptions) {
  const [readyOrders, setReadyOrders] = useState<OrderWithDeliveryTracking[]>([])
  const [pickedOrders, setPickedOrders] = useState<OrderWithDeliveryTracking[]>([])
  const [myOrders, setMyOrders] = useState<OrderWithDeliveryTracking[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // CREATE DELIVERY TRACKING
  // ============================================================================

  const createDeliveryTracking = useCallback(async (
    orderId: string
  ): Promise<OrderDeliveryTracking | null> => {
    try {
      // Check if tracking already exists
      const { data: existing } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle()

      if (existing) {
        // Update existing tracking to ready_for_pickup
        const { data: updated, error: updateError } = await supabase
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
            wait_time_seconds: null,
            delivery_time_seconds: null,
          })
          .eq('id', existing.id)
          .select()
          .single()

        if (updateError) throw updateError
        return updated as OrderDeliveryTracking
      }

      // Create new tracking record
      const { data: order } = await supabase
        .from('orders')
        .select('restaurant_id')
        .eq('id', orderId)
        .single()

      if (!order) throw new Error('Order not found')

      const { data: tracking, error: insertError } = await supabase
        .from('order_delivery_tracking')
        .insert({
          order_id: orderId,
          restaurant_id: order.restaurant_id,
          status: 'ready_for_pickup',
        })
        .select()
        .single()

      if (insertError) throw insertError
      return tracking as OrderDeliveryTracking
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create delivery tracking'
      setError(message)
      console.error('createDeliveryTracking error:', err)
      return null
    }
  }, [])

  // ============================================================================
  // PICK UP ORDER
  // ============================================================================

  const pickUpOrder = useCallback(async (
    orderId: string,
    waiterId: string
  ): Promise<boolean> => {
    try {
      // Get tracking record
      const { data: tracking, error: fetchError } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle()

      if (fetchError) throw fetchError

      if (!tracking) {
        // Create tracking if it doesn't exist
        const newTracking = await createDeliveryTracking(orderId)
        if (!newTracking) throw new Error('Failed to create tracking')
      }

      // Calculate wait time if order was ready
      let waitTimeSeconds: number | null = null
      if (tracking?.status === 'ready_for_pickup' && tracking.created_at) {
        const readyTime = new Date(tracking.created_at).getTime()
        const pickupTime = new Date().getTime()
        waitTimeSeconds = Math.floor((pickupTime - readyTime) / 1000)
      }

      // Update tracking
      const { error: updateError } = await supabase
        .from('order_delivery_tracking')
        .update({
          status: 'picked_up',
          picked_up_by: waiterId,
          picked_up_at: new Date().toISOString(),
          wait_time_seconds: waitTimeSeconds,
        })
        .eq('order_id', orderId)

      if (updateError) throw updateError

      // Update order items
      const { error: itemsError } = await supabase
        .from('order_items')
        .update({
          picked_up_by: waiterId,
          picked_up_at: new Date().toISOString(),
        })
        .eq('order_id', orderId)
        .eq('status', 'ready')

      if (itemsError) {
        console.error('Failed to update order items:', itemsError)
        // Don't throw - tracking update succeeded
      }

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to pick up order'
      setError(message)
      console.error('pickUpOrder error:', err)
      return false
    }
  }, [createDeliveryTracking])

  // ============================================================================
  // MARK DELIVERED
  // ============================================================================

  const markDelivered = useCallback(async (
    orderId: string,
    waiterId: string
  ): Promise<boolean> => {
    try {
      // Get tracking record
      const { data: tracking, error: fetchError } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('order_id', orderId)
        .single()

      if (fetchError) throw fetchError
      if (!tracking) throw new Error('Tracking record not found')

      // Calculate delivery time
      let deliveryTimeSeconds: number | null = null
      if (tracking.picked_up_at) {
        const pickupTime = new Date(tracking.picked_up_at).getTime()
        const deliveryTime = new Date().getTime()
        deliveryTimeSeconds = Math.floor((deliveryTime - pickupTime) / 1000)
      }

      // Update tracking
      const { error: updateError } = await supabase
        .from('order_delivery_tracking')
        .update({
          status: 'delivered',
          delivered_by: waiterId,
          delivered_at: new Date().toISOString(),
          delivery_time_seconds: deliveryTimeSeconds,
        })
        .eq('order_id', orderId)

      if (updateError) throw updateError

      // Update order items
      const { error: itemsError } = await supabase
        .from('order_items')
        .update({
          delivered_by: waiterId,
          delivered_at: new Date().toISOString(),
        })
        .eq('order_id', orderId)
        .eq('picked_up_by', waiterId)

      if (itemsError) {
        console.error('Failed to update order items:', itemsError)
        // Don't throw - tracking update succeeded
      }

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to mark as delivered'
      setError(message)
      console.error('markDelivered error:', err)
      return false
    }
  }, [])

  // ============================================================================
  // RELEASE ORDER
  // ============================================================================

  const releaseOrder = useCallback(async (
    orderId: string,
    waiterId: string,
    reason?: string
  ): Promise<boolean> => {
    try {
      // Update tracking
      const { error: updateError } = await supabase
        .from('order_delivery_tracking')
        .update({
          status: 'ready_for_pickup',
          released_by: waiterId,
          released_at: new Date().toISOString(),
          release_reason: reason || null,
          picked_up_by: null,
          picked_up_at: null,
        })
        .eq('order_id', orderId)

      if (updateError) throw updateError

      // Update order items - clear pickup info
      const { error: itemsError } = await supabase
        .from('order_items')
        .update({
          picked_up_by: null,
          picked_up_at: null,
        })
        .eq('order_id', orderId)
        .eq('picked_up_by', waiterId)

      if (itemsError) {
        console.error('Failed to update order items:', itemsError)
        // Don't throw - tracking update succeeded
      }

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to release order'
      setError(message)
      console.error('releaseOrder error:', err)
      return false
    }
  }, [])

  // ============================================================================
  // FETCH READY ORDERS
  // ============================================================================

  const fetchReadyOrders = useCallback(async (): Promise<OrderWithDeliveryTracking[]> => {
    if (!restaurantId) return []

    setIsLoading(true)
    setError(null)

    try {
      // Fetch orders with tracking status ready_for_pickup
      const { data: trackingRecords, error: trackingError } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('status', 'ready_for_pickup')
        .order('created_at', { ascending: true })

      if (trackingError) throw trackingError

      // Fetch orders with details from tracking
      let ordersWithTracking: OrderWithDeliveryTracking[] = []
      if (trackingRecords && trackingRecords.length > 0) {
        const orderIds = trackingRecords.map(t => t.order_id)
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select(`
            *,
            table:tables(table_number, name),
            order_items(id, item_name, quantity, status)
          `)
          .in('id', orderIds)

        if (ordersError) throw ordersError

        // Combine orders with tracking data
        ordersWithTracking = (orders || []).map(order => {
          const tracking = trackingRecords.find(t => t.order_id === order.id)
          return {
            ...order,
            delivery_tracking: tracking || null,
          } as OrderWithDeliveryTracking
        })
      }

      // Also fetch orders with status='ready' that don't have tracking records
      // This ensures orders are visible even if tracking wasn't created
      const trackedOrderIds = trackingRecords?.map(t => t.order_id) || []
      let readyOrdersWithoutTracking: any[] = []
      
      // Fetch all orders with status='ready'
      const { data: allReadyOrders, error: readyOrdersError } = await supabase
        .from('orders')
        .select(`
          *,
          table:tables(table_number, name),
          order_items(id, item_name, quantity, status)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('status', 'ready')
      
      if (readyOrdersError) {
        // Don't throw - just log and continue with tracking orders
        if (import.meta.env.DEV) {
          console.warn('Error fetching ready orders without tracking:', readyOrdersError)
        }
      } else if (allReadyOrders && allReadyOrders.length > 0) {
        // Filter out orders that already have tracking records
        readyOrdersWithoutTracking = allReadyOrders.filter(order => 
          !trackedOrderIds.includes(order.id)
        )
      }

      // Add orders without tracking (they're ready but no tracking record exists)
      if (readyOrdersWithoutTracking && readyOrdersWithoutTracking.length > 0) {
        const ordersWithoutTracking = readyOrdersWithoutTracking.map(order => ({
          ...order,
          delivery_tracking: null,
        } as OrderWithDeliveryTracking))
        
        ordersWithTracking = [...ordersWithTracking, ...ordersWithoutTracking]
      }

      setReadyOrders(ordersWithTracking)
      return ordersWithTracking
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch ready orders'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH PICKED ORDERS
  // ============================================================================

  const fetchPickedOrders = useCallback(async (): Promise<OrderWithDeliveryTracking[]> => {
    if (!restaurantId) return []

    setIsLoading(true)
    setError(null)

    try {
      const { data: trackingRecords, error: trackingError } = await supabase
        .from('order_delivery_tracking')
        .select(`
          *,
          picked_up_by_staff:staff!order_delivery_tracking_picked_up_by_fkey(display_name, id)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('status', 'picked_up')
        .order('picked_up_at', { ascending: true })

      if (trackingError) throw trackingError

      if (!trackingRecords || trackingRecords.length === 0) {
        setPickedOrders([])
        return []
      }

      // Fetch orders with details
      const orderIds = trackingRecords.map(t => t.order_id)
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          table:tables(table_number, name),
          order_items(id, item_name, quantity, status)
        `)
        .in('id', orderIds)

      if (ordersError) throw ordersError

      // Combine orders with tracking data
      const ordersWithTracking = (orders || []).map(order => {
        const tracking = trackingRecords.find(t => t.order_id === order.id)
        return {
          ...order,
          delivery_tracking: tracking || null,
        } as OrderWithDeliveryTracking
      })

      setPickedOrders(ordersWithTracking)
      return ordersWithTracking
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch picked orders'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH MY ORDERS
  // ============================================================================

  const fetchMyOrders = useCallback(async (): Promise<OrderWithDeliveryTracking[]> => {
    if (!restaurantId || !waiterId) return []

    setIsLoading(true)
    setError(null)

    try {
      const { data: trackingRecords, error: trackingError } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('picked_up_by', waiterId)
        .in('status', ['picked_up', 'delivered'])
        .order('picked_up_at', { ascending: false })

      if (trackingError) throw trackingError

      if (!trackingRecords || trackingRecords.length === 0) {
        setMyOrders([])
        return []
      }

      // Fetch orders with details
      const orderIds = trackingRecords.map(t => t.order_id)
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          table:tables(table_number, name),
          order_items(id, item_name, quantity, status)
        `)
        .in('id', orderIds)

      if (ordersError) throw ordersError

      // Combine orders with tracking data
      const ordersWithTracking = (orders || []).map(order => {
        const tracking = trackingRecords.find(t => t.order_id === order.id)
        return {
          ...order,
          delivery_tracking: tracking || null,
        } as OrderWithDeliveryTracking
      })

      setMyOrders(ordersWithTracking)
      return ordersWithTracking
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch my orders'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, waiterId])

  // ============================================================================
  // AUTO-RELEASE MECHANISM
  // ============================================================================

  const checkAndAutoRelease = useCallback(async (): Promise<number> => {
    if (!restaurantId) return 0

    try {
      // Find orders in picked_up status for >5 minutes
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()

      const { data: stuckOrders, error: fetchError } = await supabase
        .from('order_delivery_tracking')
        .select('order_id, id')
        .eq('restaurant_id', restaurantId)
        .eq('status', 'picked_up')
        .lt('picked_up_at', fiveMinutesAgo)

      if (fetchError) throw fetchError

      if (!stuckOrders || stuckOrders.length === 0) return 0

      // Release all stuck orders
      const orderIds = stuckOrders.map(o => o.order_id)
      const { error: updateError } = await supabase
        .from('order_delivery_tracking')
        .update({
          status: 'ready_for_pickup',
          released_by: null,
          released_at: new Date().toISOString(),
          release_reason: 'Auto-released after 5 minutes',
          picked_up_by: null,
          picked_up_at: null,
        })
        .in('order_id', orderIds)

      if (updateError) throw updateError

      // Clear order items pickup info
      const { error: itemsError } = await supabase
        .from('order_items')
        .update({
          picked_up_by: null,
          picked_up_at: null,
        })
        .in('order_id', orderIds)
        .not('picked_up_by', 'is', null)

      if (itemsError) {
        console.error('Failed to update order items on auto-release:', itemsError)
      }

      return stuckOrders.length
    } catch (err) {
      console.error('Auto-release error:', err)
      return 0
    }
  }, [restaurantId])

  // ============================================================================
  // AUTO-FETCH
  // ============================================================================

  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchReadyOrders()
      fetchPickedOrders()
      if (waiterId) {
        fetchMyOrders()
      }
    }
  }, [autoFetch, restaurantId, waiterId, fetchReadyOrders, fetchPickedOrders, fetchMyOrders])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    readyOrders,
    pickedOrders,
    myOrders,
    isLoading,
    error,
    createDeliveryTracking,
    pickUpOrder,
    markDelivered,
    releaseOrder,
    fetchReadyOrders,
    fetchPickedOrders,
    fetchMyOrders,
    checkAndAutoRelease,
  }
}

export default useDeliveryTracking

