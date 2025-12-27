import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { KOT, KOTInsert, KOTUpdate, KOTStatus, OrderItem } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface KOTWithDetails extends KOT {
  order: {
    id: string
    order_number: string
    order_type: string
    table?: { table_number: number; name: string | null } | null
  } | null
  items: OrderItem[]
  department?: { name: string } | null
  created_by_staff?: { display_name: string | null } | null
}

interface UseKOTOptions {
  restaurantId: string
  autoFetch?: boolean
  departmentId?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useKOT({ restaurantId, autoFetch = true, departmentId }: UseKOTOptions) {
  const [kotList, setKotList] = useState<KOTWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // STAFF ID RESOLUTION HELPER
  // ============================================================================

  // Helper to resolve staff.id from user context
  // Handles both staff users (currentStaff.id) and owners (lookup staff record)
  const resolveStaffId = useCallback(async (
    providedStaffId?: string
  ): Promise<string | null> => {
    // If staffId is provided and matches currentStaff, use it (staff user case)
    if (providedStaffId && currentStaff?.id === providedStaffId) {
      return providedStaffId
    }

    // If we have currentStaff, use it (staff user case)
    if (currentStaff?.id) {
      return currentStaff.id
    }

    // For owners: try to find their staff record
    if (user?.id && restaurantId) {
      const { data: staffRecord } = await supabase
        .from('staff')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .eq('user_id', user.id)
        .maybeSingle()
      
      return staffRecord?.id || null
    }

    // Fallback: if providedStaffId exists but doesn't match, return null
    // (prevents FK violation)
    return null
  }, [currentStaff, user, restaurantId])

  // ============================================================================
  // FETCH KOT
  // ============================================================================

  const fetchKOT = useCallback(async (filters?: {
    status?: KOTStatus | KOTStatus[]
    departmentId?: string
    orderId?: string
    resetDate?: string // ISO date string - only show KOTs created after this date
  }) => {
    setIsLoading(true)
    setError(null)

    try {
      let kotData: any[] = []

      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        console.log('[useKOT] Fetching KOTs via RPC for staff:', currentStaff.id)
        const { data: rpcData, error: rpcError } = await supabase
          .rpc('get_staff_kots', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[useKOT] RPC error fetching KOTs:', rpcError)
          throw rpcError
        }

        if (rpcData?.success && rpcData.data) {
          kotData = rpcData.data
          console.log('[useKOT] KOTs fetched via RPC:', kotData.length)
        } else {
          console.warn('[useKOT] RPC returned no KOT data')
          kotData = []
        }

        // Apply filters to RPC data
        if (filters) {
          if (filters.resetDate) {
            kotData = kotData.filter((k: any) => new Date(k.created_at) >= new Date(filters.resetDate!))
          }
          const deptFilter = filters.departmentId || departmentId
          if (deptFilter) {
            kotData = kotData.filter((k: any) => k.department_id === deptFilter)
          }
          if (filters.status) {
            const statusArray = Array.isArray(filters.status) ? filters.status : [filters.status]
            kotData = kotData.filter((k: any) => statusArray.includes(k.status))
          }
          if (filters.orderId) {
            kotData = kotData.filter((k: any) => k.order_id === filters.orderId)
          }
        }

        // Fetch related data for each KOT
        const kotWithDetails = await Promise.all(
          kotData.map(async (kot: any) => {
            const [orderResult, deptResult, staffResult, itemsResult] = await Promise.all([
              supabase.from('orders').select('id, order_number, order_type, table:tables(table_number, name)').eq('id', kot.order_id).single(),
              kot.department_id ? supabase.from('departments').select('name').eq('id', kot.department_id).single() : Promise.resolve({ data: null }),
              kot.created_by ? supabase.from('staff').select('display_name').eq('id', kot.created_by).single() : Promise.resolve({ data: null }),
              supabase.from('order_items').select('*').eq('kot_id', kot.id).order('created_at', { ascending: true })
            ])

            return {
              ...kot,
              order: orderResult.data || null,
              department: deptResult.data || null,
              created_by_staff: staffResult.data || null,
              items: itemsResult.data || []
            }
          })
        )

        setKotList(kotWithDetails as KOTWithDetails[])
        return kotWithDetails as KOTWithDetails[]
      }

      // Direct query for authenticated users
      let query = supabase
        .from('kot')
        .select(`
          *,
          order:orders(id, order_number, order_type, table:tables(table_number, name)),
          department:departments(name),
          created_by_staff:staff!kot_created_by_fkey(display_name)
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      // Apply reset date filter - only show KOTs created after reset date
      if (filters?.resetDate) {
        query = query.gte('created_at', filters.resetDate)
      }

      // Apply filters
      const deptFilter = filters?.departmentId || departmentId
      if (deptFilter) {
        query = query.eq('department_id', deptFilter)
      }

      if (filters?.status) {
        if (Array.isArray(filters.status)) {
          query = query.in('status', filters.status)
        } else {
          query = query.eq('status', filters.status)
        }
      }

      if (filters?.orderId) {
        query = query.eq('order_id', filters.orderId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      // Fetch items for each KOT
      const kotWithItems = await Promise.all(
        (data || []).map(async (kot) => {
          // Fetch order items linked to this KOT
          const { data: items, error: itemsError } = await supabase
            .from('order_items')
            .select('*')
            .eq('kot_id', kot.id)
            .order('created_at', { ascending: true })

          if (itemsError) {
            console.error(`Error fetching items for KOT ${kot.id}:`, itemsError)
          }

          // If no items found with kot_id, try fetching from order_id as fallback
          let finalItems = items || []
          if (finalItems.length === 0 && kot.order_id) {
            const { data: orderItems } = await supabase
              .from('order_items')
              .select('*')
              .eq('order_id', kot.order_id)
              .is('kot_id', null) // Items not yet assigned to any KOT
              .order('created_at', { ascending: true })
            
            if (orderItems && orderItems.length > 0) {
              // Update these items to link them to this KOT
              const itemIds = orderItems.map(item => item.id)
              await supabase
                .from('order_items')
                .update({ kot_id: kot.id })
                .in('id', itemIds)
              
              finalItems = orderItems
            }
          }

          return { ...kot, items: finalItems || [] }
        })
      )

      setKotList(kotWithItems as KOTWithDetails[])
      return kotWithItems as KOTWithDetails[]
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch KOT'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, departmentId])

  // Auto-fetch on mount - fetch all KOTs regardless of status
  // KOTs should remain visible until reset is clicked
  useEffect(() => {
    if (autoFetch && restaurantId) {
      // Fetch all KOTs - no status filter
      // They will remain visible until reset button is clicked or auto-reset triggers
      fetchKOT()
    }
  }, [autoFetch, restaurantId, fetchKOT])

  // ============================================================================
  // CREATE KOT
  // ============================================================================

  const createKOT = useCallback(async (
    orderId: string,
    itemIds: string[],
    options?: {
      departmentId?: string
      createdBy?: string
      priority?: 'normal' | 'rush' | 'vip'
      notes?: string
    }
  ): Promise<KOT | null> => {
    try {
      // Generate KOT number
      const kotNumber = `KOT-${Date.now().toString(36).toUpperCase()}`

      const { data: kot, error: createError } = await supabase
        .from('kot')
        .insert({
          restaurant_id: restaurantId,
          order_id: orderId,
          kot_number: kotNumber,
          department_id: options?.departmentId,
          created_by: options?.createdBy,
          priority: options?.priority || 'normal',
          notes: options?.notes,
          status: 'pending',
        })
        .select()
        .single()

      if (createError) throw createError

      // Update order items with KOT ID
      if (itemIds.length > 0) {
        const { error: updateError } = await supabase
          .from('order_items')
          .update({ 
            kot_id: kot.id,
            status: 'sent_to_kitchen',
            sent_to_kitchen_at: new Date().toISOString(),
          })
          .in('id', itemIds)

        if (updateError) throw updateError
      }

      // Refresh KOT list
      await fetchKOT()
      return kot
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create KOT'
      setError(message)
      return null
    }
  }, [restaurantId, fetchKOT])

  // ============================================================================
  // UPDATE KOT STATUS
  // ============================================================================

  const updateKOTStatus = useCallback(async (
    kotId: string,
    status: KOTStatus,
    staffId?: string
  ): Promise<boolean> => {
    try {
      const updates: any = { status }
      const now = new Date().toISOString()

      // Resolve staff ID for staff-related fields
      const resolvedStaffId = await resolveStaffId(staffId)

      // Add appropriate timestamp and staff based on status
      switch (status) {
        case 'sent_to_kitchen':
          updates.sent_to_kitchen_at = now
          break
        case 'acknowledged':
          updates.acknowledged_at = now
          updates.acknowledged_by = resolvedStaffId  // Use resolved ID
          break
        case 'preparing':
          updates.started_at = now
          break
        case 'completed':
          updates.completed_at = now
          updates.completed_by = resolvedStaffId  // Use resolved ID
          // Update order items status when KOT is completed
          await supabase
            .from('order_items')
            .update({ 
              status: 'ready',
              ready_at: now,
            })
            .eq('kot_id', kotId)
          // Update order status to ready
          const kot = kotList.find(k => k.id === kotId)
          if (kot?.order_id) {
            await supabase
              .from('orders')
              .update({ status: 'ready', ready_at: now })
              .eq('id', kot.order_id)
          }
          break
        case 'served':
          updates.served_at = now
          updates.served_by = resolvedStaffId  // Use resolved ID
          // Update order status to completed when served
          const servedKot = kotList.find(k => k.id === kotId)
          if (servedKot?.order_id) {
            await supabase
              .from('orders')
              .update({ status: 'completed', completed_at: now })
              .eq('id', servedKot.order_id)
          }
          break
      }

      const { error: updateError } = await supabase
        .from('kot')
        .update(updates)
        .eq('id', kotId)

      if (updateError) throw updateError

      // Update local state
      setKotList(prev => prev.map(k => 
        k.id === kotId ? { ...k, status, ...updates } : k
      ))

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update KOT status'
      setError(message)
      return false
    }
  }, [kotList, resolveStaffId])

  // ============================================================================
  // MARK KOT AS PRINTED
  // ============================================================================

  const markAsPrinted = useCallback(async (kotId: string): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('kot')
        .update({ printed_at: new Date().toISOString() })
        .eq('id', kotId)

      if (updateError) throw updateError

      // Update local state
      setKotList(prev => prev.map(k => 
        k.id === kotId ? { ...k, printed_at: new Date().toISOString() } : k
      ))

      return true
    } catch (err) {
      console.error('Failed to mark as printed:', err)
      return false
    }
  }, [])

  // ============================================================================
  // MARK KOT AS READY (Creates delivery tracking)
  // ============================================================================

  const markKOTReady = useCallback(async (
    kotId: string,
    staffId?: string
  ): Promise<boolean> => {
    try {
      // Get KOT with order info
      const kot = kotList.find(k => k.id === kotId)
      if (!kot || !kot.order_id) {
        setError('KOT not found')
        return false
      }

      // Update KOT status to completed
      const success = await updateKOTStatus(kotId, 'completed', staffId)
      if (!success) return false

      // Create delivery tracking record
      // Import useDeliveryTracking dynamically to avoid circular dependency
      const { useDeliveryTracking } = await import('./useDeliveryTracking')
      // We need to create tracking directly since we can't use the hook here
      // Check if tracking already exists
      const { data: existingTracking } = await supabase
        .from('order_delivery_tracking')
        .select('*')
        .eq('order_id', kot.order_id)
        .maybeSingle()

      if (!existingTracking) {
        // Create new tracking record
        const { error: trackingError } = await supabase
          .from('order_delivery_tracking')
          .insert({
            order_id: kot.order_id,
            restaurant_id: restaurantId,
            status: 'ready_for_pickup',
          })

        if (trackingError) {
          console.error('Failed to create delivery tracking:', trackingError)
          // Don't fail the whole operation - KOT is already marked as completed
        }
      } else {
        // Update existing tracking to ready_for_pickup
        const { error: trackingError } = await supabase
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

        if (trackingError) {
          console.error('Failed to update delivery tracking:', trackingError)
        }
      }

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to mark KOT as ready'
      setError(message)
      return false
    }
  }, [kotList, restaurantId, updateKOTStatus])

  // ============================================================================
  // GET KOT STATS
  // ============================================================================

  const getKOTStats = useCallback(() => {
    const pending = kotList.filter(k => k.status === 'pending').length
    const preparing = kotList.filter(k => k.status === 'preparing').length
    const completed = kotList.filter(k => k.status === 'completed').length
    const rush = kotList.filter(k => k.priority === 'rush' && k.status !== 'completed').length

    return {
      total: kotList.length,
      pending,
      preparing,
      completed,
      rush,
    }
  }, [kotList])

  // ============================================================================
  // REAL-TIME SUBSCRIPTION
  // ============================================================================

  useEffect(() => {
    if (!restaurantId) return

    const channel = supabase
      .channel(`kot-${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'kot',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          // Refresh KOT list on any change
          fetchKOT({ status: ['pending', 'acknowledged', 'in_progress'] })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId, fetchKOT])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    kotList,
    isLoading,
    error,
    fetchKOT,
    createKOT,
    updateKOTStatus,
    markKOTReady,
    markAsPrinted,
    getKOTStats,
  }
}

export default useKOT

