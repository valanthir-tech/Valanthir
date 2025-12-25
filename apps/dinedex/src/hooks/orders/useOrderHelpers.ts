import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { OrderWithItems, UseOrdersOptions, OrderFilters } from './types'

// ============================================================================
// HOOK
// ============================================================================

export function useOrderHelpers({ restaurantId, autoFetch = false }: UseOrdersOptions) {
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
        setError(fetchError.message)
        throw fetchError
      }

      setOrders(data as OrderWithItems[] || [])
      return data as OrderWithItems[] || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch orders'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET ORDER
  // ============================================================================

  const getOrder = useCallback(async (orderId: string): Promise<OrderWithItems | null> => {
    if (!restaurantId) return null

    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*),
          table:tables(table_number, name),
          customer:customers(name, phone),
          staff:staff!orders_staff_id_fkey(display_name)
        `)
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (error) throw error
      return data as OrderWithItems
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch order'
      setError(message)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // DELETE ORDER
  // ============================================================================

  const deleteOrder = useCallback(async (orderId: string): Promise<boolean> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error: deleteError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)

      if (deleteError) throw deleteError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete order'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // BULK DELETE ORDERS
  // ============================================================================

  const bulkDeleteOrders = useCallback(async (orderIds: string[]): Promise<boolean> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error: deleteError } = await supabase
        .from('orders')
        .delete()
        .in('id', orderIds)
        .eq('restaurant_id', restaurantId)

      if (deleteError) throw deleteError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete orders'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET TODAY ORDERS COUNT
  // ============================================================================

  const getTodayOrdersCount = useCallback(async (): Promise<number> => {
    if (!restaurantId) return 0

    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { count, error } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restaurantId)
        .gte('created_at', today.toISOString())

      if (error) throw error
      return count || 0
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get orders count'
      setError(message)
      return 0
    }
  }, [restaurantId])

  // ============================================================================
  // CONFIRM QR ORDER
  // ============================================================================

  const confirmQROrder = useCallback(async (orderId: string): Promise<OrderWithItems | null> => {
    if (!restaurantId) return null

    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status: 'confirmed' })
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)

      if (updateError) throw updateError
      return await getOrder(orderId)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to confirm order'
      setError(message)
      return null
    }
  }, [restaurantId, getOrder])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    orders,
    isLoading,
    error,
    fetchOrders,
    getOrder,
    deleteOrder,
    bulkDeleteOrders,
    getTodayOrdersCount,
    confirmQROrder,
  }
}

