import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { Customer } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface CustomerWithStats extends Customer {
  recent_orders?: {
    id: string
    order_number: string
    total_amount: number
    created_at: string
  }[]
}

interface UseCustomersOptions {
  restaurantId: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useCustomers({ restaurantId }: UseCustomersOptions) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH CUSTOMERS
  // ============================================================================

  const fetchCustomers = useCallback(async (options?: {
    search?: string
    limit?: number
    offset?: number
    sortBy?: 'name' | 'total_orders' | 'total_spent' | 'last_order_at'
    sortOrder?: 'asc' | 'desc'
  }) => {
    setIsLoading(true)
    setError(null)

    try {
      let customersData: any[] = []

      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        console.log('[useCustomers] Fetching customers via RPC for staff:', currentStaff.id)
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_customers', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[useCustomers] RPC error fetching customers:', rpcError)
          throw rpcError
        }

        interface RpcResponse<T = unknown> {
          success: boolean
          data?: T
          error?: string
        }
        
        const rpcData = rawRpcData as unknown as RpcResponse<any[]>

        if (rpcData?.success && rpcData.data) {
          customersData = rpcData.data
          console.log('[useCustomers] Customers fetched via RPC:', customersData.length)
        } else {
          console.warn('[useCustomers] RPC returned no customers data')
          customersData = []
        }

        // Apply search filter
        if (options?.search) {
          const searchLower = options.search.toLowerCase()
          customersData = customersData.filter((c: any) => 
            c.name?.toLowerCase().includes(searchLower) ||
            c.phone?.toLowerCase().includes(searchLower) ||
            c.email?.toLowerCase().includes(searchLower)
          )
        }

        // Apply sorting
        const sortBy = options?.sortBy || 'name'
        const sortOrder = options?.sortOrder === 'desc' ? -1 : 1
        customersData.sort((a: any, b: any) => {
          const aVal = a[sortBy] || ''
          const bVal = b[sortBy] || ''
          if (aVal < bVal) return -1 * sortOrder
          if (aVal > bVal) return 1 * sortOrder
          return 0
        })

        // Apply pagination
        const limit = options?.limit || 50
        const offset = options?.offset || 0
        const paginatedData = customersData.slice(offset, offset + limit)

        setCustomers(paginatedData)
        return { data: paginatedData, count: customersData.length }
      }

      // Direct query for authenticated users
      let query = supabase
        .from('customers')
        .select('*', { count: 'exact' })
        .eq('restaurant_id', restaurantId)

      // Search
      if (options?.search) {
        query = query.or(`name.ilike.%${options.search}%,phone.ilike.%${options.search}%,email.ilike.%${options.search}%`)
      }

      // Sorting
      const sortBy = options?.sortBy || 'name'
      const sortOrder = options?.sortOrder === 'desc' ? false : true
      query = query.order(sortBy, { ascending: sortOrder })

      // Pagination
      if (options?.limit) {
        query = query.limit(options.limit)
      }
      if (options?.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 50) - 1)
      }

      const { data, error: fetchError, count } = await query

      if (fetchError) throw fetchError
      setCustomers(data || [])
      
      return { data: data || [], count: count || 0 }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch customers'
      setError(message)
      return { data: [], count: 0 }
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET CUSTOMER BY PHONE
  // ============================================================================

  const getCustomerByPhone = useCallback(async (phone: string): Promise<Customer | null> => {
    try {
      const { data, error: fetchError } = await supabase
        .from('customers')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('phone', phone)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') throw fetchError
      return data
    } catch (err) {
      console.error('Failed to get customer by phone:', err)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // GET CUSTOMER WITH STATS
  // ============================================================================

  const getCustomerWithStats = useCallback(async (customerId: string): Promise<CustomerWithStats | null> => {
    try {
      const { data: customer, error: fetchError } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .single()

      if (fetchError) throw fetchError

      // Get recent orders
      const { data: orders } = await supabase
        .from('orders')
        .select('id, order_number, total_amount, created_at')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })
        .limit(5)

      return { ...customer, recent_orders: orders || [] }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get customer'
      setError(message)
      return null
    }
  }, [])

  // ============================================================================
  // CREATE CUSTOMER
  // ============================================================================

  const createCustomer = useCallback(async (
    data: Omit<Customer, 'id' | 'restaurant_id' | 'created_at' | 'updated_at' | 'total_orders' | 'total_spent' | 'loyalty_points'>
  ): Promise<Customer | null> => {
    try {
      const { data: customer, error: createError } = await supabase
        .from('customers')
        .insert({
          ...data,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) throw createError

      // Update local state
      setCustomers(prev => [customer, ...prev])
      return customer
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create customer'
      setError(message)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE CUSTOMER
  // ============================================================================

  const updateCustomer = useCallback(async (
    customerId: string,
    updates: Partial<Customer>
  ): Promise<Customer | null> => {
    try {
      const { data: customer, error: updateError } = await supabase
        .from('customers')
        .update(updates)
        .eq('id', customerId)
        .select()
        .single()

      if (updateError) throw updateError

      // Update local state
      setCustomers(prev => prev.map(c => c.id === customerId ? customer : c))
      return customer
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update customer'
      setError(message)
      return null
    }
  }, [])

  // ============================================================================
  // DELETE CUSTOMER
  // ============================================================================

  const deleteCustomer = useCallback(async (customerId: string): Promise<boolean> => {
    try {
      // First, get the customer data before deletion
      const { data: customerData, error: fetchError } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .single()

      if (fetchError) throw fetchError
      if (!customerData) throw new Error('Customer not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'customers',
          record_ids: [customerId],
          record_data: customerData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from customers table
      const { error: deleteError } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId)

      if (deleteError) throw deleteError

      // Update local state
      setCustomers(prev => prev.filter(c => c.id !== customerId))
      return true
    } catch (err) {
      console.error('Error deleting customer:', err)
      const message = err instanceof Error ? err.message : 'Failed to delete customer'
      setError(message)
      return false
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE CUSTOMER STATS (after order)
  // ============================================================================

  const updateCustomerStats = useCallback(async (
    customerId: string,
    orderAmount: number
  ): Promise<boolean> => {
    try {
      // Get current stats
      const { data: customer, error: fetchError } = await supabase
        .from('customers')
        .select('total_orders, total_spent')
        .eq('id', customerId)
        .single()

      if (fetchError) throw fetchError

      // Update stats
      const { error: updateError } = await supabase
        .from('customers')
        .update({
          total_orders: (customer?.total_orders || 0) + 1,
          total_spent: (customer?.total_spent || 0) + orderAmount,
          last_order_at: new Date().toISOString(),
        })
        .eq('id', customerId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      console.error('Failed to update customer stats:', err)
      return false
    }
  }, [])

  // ============================================================================
  // ADD LOYALTY POINTS
  // ============================================================================

  const addLoyaltyPoints = useCallback(async (
    customerId: string,
    points: number
  ): Promise<boolean> => {
    try {
      const { data: customer, error: fetchError } = await supabase
        .from('customers')
        .select('loyalty_points')
        .eq('id', customerId)
        .single()

      if (fetchError) throw fetchError

      const { error: updateError } = await supabase
        .from('customers')
        .update({
          loyalty_points: (customer?.loyalty_points || 0) + points,
        })
        .eq('id', customerId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      console.error('Failed to add loyalty points:', err)
      return false
    }
  }, [])

  // ============================================================================
  // SEARCH CUSTOMERS
  // ============================================================================

  const searchCustomers = useCallback(async (query: string): Promise<Customer[]> => {
    if (!query || query.length < 2) return []

    try {
      const { data, error: searchError } = await supabase
        .from('customers')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .or(`name.ilike.%${query}%,phone.ilike.%${query}%`)
        .limit(10)

      if (searchError) throw searchError
      return data || []
    } catch (err) {
      console.error('Search error:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    customers,
    isLoading,
    error,
    fetchCustomers,
    getCustomerByPhone,
    getCustomerWithStats,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    updateCustomerStats,
    addLoyaltyPoints,
    searchCustomers,
  }
}

export default useCustomers

