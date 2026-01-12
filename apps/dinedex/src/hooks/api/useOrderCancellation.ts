import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { UseOrdersOptions } from '../orders/types'

// ============================================================================
// TYPES
// ============================================================================

export interface CancelOrderResult {
  success: boolean
  order_id?: string
  cancelled_items_count?: number
  prepared_items_count?: number
  refund_created?: boolean
  refund_amount?: number
  warnings?: string[]
  error?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useOrderCancellation({ restaurantId }: UseOrdersOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, currentStaff } = useSupabaseAuth()

  // ============================================================================
  // CANCEL ORDER
  // ============================================================================

  const cancelOrder = useCallback(async (
    orderId: string,
    reason: string,
    refundRequired: boolean = false
  ): Promise<CancelOrderResult> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return { success: false, error: 'Restaurant ID is required' }
    }

    if (!reason || reason.trim() === '') {
      setError('Cancellation reason is required')
      return { success: false, error: 'Cancellation reason is required' }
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
      // Determine who is cancelling - staff or user (owner)
      const cancelledBy = currentStaff?.id || user?.id || undefined

      const rpcParams = {
        p_order_id: orderId,
        p_reason: reason.trim(),
        ...(cancelledBy ? { p_staff_id: cancelledBy } : {})
      }
      const { data: rawRpcResult, error: rpcError } = await supabase.rpc('cancel_order', rpcParams as any)

      if (rpcError) {
        console.error('RPC cancel order error:', rpcError)
        const errorMsg = `Failed to cancel order: ${rpcError.message}`
        setError(errorMsg)
        return { success: false, error: errorMsg }
      }

      interface CancelOrderResult {
        success: boolean
        error?: string
        order_id?: string
        cancelled_items_count?: number
        prepared_items_count?: number
        refund_created?: boolean
        refund_amount?: number
        warnings?: string[]
      }

      const rpcResult = rawRpcResult as unknown as CancelOrderResult

      if (!rpcResult || !rpcResult.success) {
        const errorMsg = rpcResult?.error || 'Failed to cancel order'
        setError(errorMsg)
        return { success: false, error: errorMsg }
      }

      // Extract warnings if present
      const warnings = rpcResult.warnings || []

      return {
        success: true,
        order_id: rpcResult.order_id,
        cancelled_items_count: rpcResult.cancelled_items_count,
        prepared_items_count: rpcResult.prepared_items_count,
        refund_created: rpcResult.refund_created || false,
        refund_amount: rpcResult.refund_amount || 0,
        warnings: warnings.length > 0 ? warnings : undefined
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to cancel order'
      setError(message)
      console.error('Cancel order error:', err)
      return { success: false, error: message }
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, user, currentStaff])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    cancelOrder,
    isLoading,
    error
  }
}

