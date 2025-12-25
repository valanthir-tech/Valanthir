import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Order, OrderUpdate, OrderItem, OrderStatus } from '@/lib/database.types'
import type { OrderWithItems, UseOrdersOptions, OrderFilters } from './types'

// ============================================================================
// HOOK
// ============================================================================

export function useUpdateOrder({ restaurantId }: UseOrdersOptions) {
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // FETCH ORDERS (Internal helper for refreshing after updates)
  // ============================================================================

  const fetchOrders = useCallback(async (filters?: OrderFilters) => {
    if (!restaurantId) {
      setOrders([])
      return []
    }

    setIsLoading(true)
    setError(null)

    try {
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

      if (fetchError) throw fetchError

      setOrders((data as unknown as OrderWithItems[]) || [])
      return (data as unknown as OrderWithItems[]) || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch orders'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE ORDER STATUS
  // ============================================================================

  const updateOrderStatus = useCallback(async (
    orderId: string,
    status: OrderStatus
  ): Promise<boolean> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update order status'
      setError(message)
      return false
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
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const { data, error: updateError } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)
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
  }, [restaurantId])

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
      const message = err instanceof Error ? err.message : 'Failed to recalculate order totals'
      setError(message)
      return false
    }
  }, [restaurantId])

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
      const { error: updateError } = await supabase
        .from('order_items')
        .update({ status })
        .eq('id', itemId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update item status'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  // ============================================================================
  // BULK UPDATE ORDER STATUS
  // ============================================================================

  const bulkUpdateOrderStatus = useCallback(async (
    orderIds: string[],
    status: OrderStatus
  ): Promise<boolean> => {
    if (!restaurantId || orderIds.length === 0) return false

    setIsLoading(true)
    setError(null)
    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status })
        .in('id', orderIds)
        .eq('restaurant_id', restaurantId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to bulk update orders'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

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
      const { error: updateError } = await supabase
        .from('order_items')
        .update({ status })
        .in('id', itemIds)

      if (updateError) throw updateError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to bulk update items'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  // ============================================================================
  // SERVE ORDER ITEM
  // ============================================================================

  const serveOrderItem = useCallback(async (
    itemId: string,
    servedQty: number,
    staffId?: string | null
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: updateError } = await supabase
        .from('order_items')
        .update({ 
          served_at: servedQty > 0 ? new Date().toISOString() : null,
          status: servedQty > 0 ? 'served' : 'pending'
        })
        .eq('id', itemId)

      if (updateError) throw updateError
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
  // RETURN
  // ============================================================================

  return {
    orders,
    isLoading,
    error,
    recalculateOrderTotals,
    fetchOrders,
    updateOrderStatus,
    updateOrder,
    updateOrderItemStatus,
    bulkUpdateOrderStatus,
    bulkUpdateOrderItemStatus,
    serveOrderItem,
  }
}

