import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { UseOrdersOptions } from '../orders/types'

// ============================================================================
// TYPES
// ============================================================================

export interface TableSession {
  id: string
  restaurant_id: string
  table_id: string
  started_at: string
  ended_at: string | null
  status: 'active' | 'closed'
  guest_count: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface StartSessionResult {
  success: boolean
  session_id?: string
  error?: string
}

export interface CloseSessionResult {
  success: boolean
  error?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useTableSessions({ restaurantId }: UseOrdersOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, currentStaff } = useSupabaseAuth()

  // ============================================================================
  // START TABLE SESSION
  // ============================================================================

  const startTableSession = useCallback(async (
    tableId: string,
    guestCount?: number
  ): Promise<StartSessionResult> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return { success: false, error: 'Restaurant ID is required' }
    }

    // Check authentication
    const isOwner = !!user
    const isStaff = !!currentStaff && !user
    if (!isOwner && !isStaff) {
      setError('User not authenticated')
      return { success: false, error: 'User not authenticated' }
    }

    setIsLoading(true)
    setError(null)

    try {
      let staffId: string | null = null
      let userId: string | null = null
      
      if (isStaff) {
        staffId = currentStaff.id
      } else if (isOwner) {
        userId = user.id
      }

      const { data: rawRpcResult, error: rpcError } = await supabase.rpc('start_table_session', {
        p_restaurant_id: restaurantId,
        p_table_id: tableId,
        p_party_size: guestCount || 1,
        p_waiter_id: staffId || undefined
      })

      if (rpcError) {
        console.error('RPC start session error:', rpcError)
        const errorMsg = `Failed to start session: ${rpcError.message}`
        setError(errorMsg)
        return { success: false, error: errorMsg }
      }

      interface SessionRpcResult {
        success: boolean
        session_id?: string
        error?: string
      }
      
      const rpcResult = rawRpcResult as unknown as SessionRpcResult

      if (!rpcResult || !rpcResult.success) {
        const errorMsg = rpcResult?.error || 'Failed to start table session'
        setError(errorMsg)
        return { success: false, error: errorMsg }
      }

      return {
        success: true,
        session_id: rpcResult.session_id
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start table session'
      setError(message)
      console.error('Start session error:', err)
      return { success: false, error: message }
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, user, currentStaff])

  // ============================================================================
  // CLOSE TABLE SESSION
  // ============================================================================

  const closeTableSession = useCallback(async (
    sessionId: string
  ): Promise<CloseSessionResult> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return { success: false, error: 'Restaurant ID is required' }
    }

    // Check authentication
    const isOwner = !!user
    const isStaff = !!currentStaff && !user
    if (!isOwner && !isStaff) {
      setError('User not authenticated')
      return { success: false, error: 'User not authenticated' }
    }

    setIsLoading(true)
    setError(null)

    try {
      let staffId: string | null = null
      let userId: string | null = null
      
      if (isStaff) {
        staffId = currentStaff.id
      } else if (isOwner) {
        userId = user.id
      }

      const { data: rawRpcResult, error: rpcError } = await supabase.rpc('close_table_session', {
        p_session_id: sessionId,
        p_staff_id: staffId || undefined
      })

      if (rpcError) {
        console.error('RPC close session error:', rpcError)
        const errorMsg = `Failed to close session: ${rpcError.message}`
        setError(errorMsg)
        return { success: false, error: errorMsg }
      }

      interface SessionRpcResult {
        success: boolean
        error?: string
      }
      
      const rpcResult = rawRpcResult as unknown as SessionRpcResult

      if (!rpcResult || !rpcResult.success) {
        const errorMsg = rpcResult?.error || 'Failed to close table session'
        setError(errorMsg)
        return { success: false, error: errorMsg }
      }

      return { success: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to close table session'
      setError(message)
      console.error('Close session error:', err)
      return { success: false, error: message }
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, user, currentStaff])

  // ============================================================================
  // GET ACTIVE SESSION FOR TABLE
  // ============================================================================

  const getActiveSession = useCallback(async (
    tableId: string
  ): Promise<string | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    try {
      const { data, error: rpcError } = await supabase.rpc('get_active_session_for_table', {
        p_table_id: tableId
      })

      if (rpcError) {
        console.error('RPC get active session error:', rpcError)
        return null
      }

      return (data as unknown as string) || null
    } catch (err) {
      console.error('Get active session error:', err)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    startTableSession,
    closeTableSession,
    getActiveSession,
    isLoading,
    error
  }
}

