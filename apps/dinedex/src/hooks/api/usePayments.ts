import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { 
  Payment, 
  PaymentMethod,
  PaymentStatus
} from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface UsePaymentsOptions {
  restaurantId: string
}

interface ProcessPaymentData {
  orderId: string
  paymentMethod: PaymentMethod
  amount: number
  tenderAmount?: number
  changeAmount?: number
  referenceNumber?: string
  providerTransactionId?: string
  notes?: string
  markOrderCompleted?: boolean
}

/**
 * Payment processing result structure
 * Distinguishes between payment success and order completion success
 */
export interface PaymentResult {
  paymentProcessed: boolean
  orderCompleted: boolean
  payment: Payment | null
  error?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function usePayments({ restaurantId }: UsePaymentsOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, currentStaff } = useSupabaseAuth()

  // ============================================================================
  // PROCESS PAYMENT
  // ============================================================================

  const processPayment = useCallback(async (
    paymentData: ProcessPaymentData
  ): Promise<PaymentResult | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    // Check authentication - support both owner and staff
    const isOwner = !!user
    const isStaff = !!currentStaff && !user
    if (!isOwner && !isStaff) {
      setError('User not authenticated')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      // Get staff_id for received_by (staff members use staff.id, owners use user.id)
      let receivedByStaffId: string | null = null
      let userId: string | null = null
      
      if (isStaff) {
        receivedByStaffId = currentStaff.id
      } else if (isOwner) {
        userId = user.id
        // For owners, try to find their staff record
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        receivedByStaffId = staffRecord?.id || null
      }

      // Map frontend payment methods to database values
      const mapPaymentMethod = (method: string): string => {
        const methodMap: Record<string, string> = {
          'cash': 'cash',
          'card': 'card',
          'qr': 'qr',
          'wallet': 'wallet',
          'esewa': 'esewa',
          'khalti': 'khalti',
          'fonepay': 'fonepay',
          'bank_transfer': 'bank_transfer',
          'credit': 'credit',
          'other': 'other'
        }
        return methodMap[method.toLowerCase()] || 'other'
      }

      const dbPaymentMethod = mapPaymentMethod(paymentData.paymentMethod)

      // Use RPC function to process payment (bypasses RLS, handles full lifecycle)
      const { data: rawRpcResult, error: rpcError } = await supabase.rpc('process_payment', {
        p_restaurant_id: restaurantId,
        p_order_id: paymentData.orderId,
        p_payment_method: dbPaymentMethod,
        p_amount: paymentData.amount,
        p_tender_amount: paymentData.tenderAmount || undefined,
        p_change_amount: paymentData.changeAmount || undefined,
        p_reference_number: paymentData.referenceNumber || undefined,
        p_provider_transaction_id: paymentData.providerTransactionId || undefined,
        p_notes: paymentData.notes || undefined,
        p_staff_id: receivedByStaffId || undefined,
        p_user_id: userId || undefined,
        p_tip_amount: undefined,
        p_mark_order_completed: paymentData.markOrderCompleted ?? true, // Default to completing order
      })

      if (rpcError) {
        console.error('RPC payment processing error:', rpcError)
        throw new Error(`Payment failed: ${rpcError.message}`)
      }

      interface PaymentRpcResult {
        success: boolean
        error?: string
        payment_id?: string
        paymentProcessed?: boolean
        orderCompleted?: boolean
        payment?: any
      }
      
      const rpcResult = rawRpcResult as unknown as PaymentRpcResult

      // Handle complete failure (payment not processed)
      if (!rpcResult || (!rpcResult.success && rpcResult.paymentProcessed === false)) {
        const errorMsg = rpcResult?.error || 'Payment processing failed'
        throw new Error(errorMsg)
      }

      // Transform RPC response to PaymentResult
      // Handle both new structure (with paymentProcessed/orderCompleted) and old structure (backward compat)
      const paymentResult: PaymentResult = {
        paymentProcessed: rpcResult.paymentProcessed ?? (rpcResult.success && !!rpcResult.payment_id),
        orderCompleted: rpcResult.orderCompleted ?? false,
        payment: rpcResult.payment ? (rpcResult.payment as Payment) : null,
        error: rpcResult.error
      }

      // If payment object missing but payment_id exists, fetch it (backward compat or fallback)
      if (!paymentResult.payment && rpcResult.payment_id) {
        const { data: payment, error: fetchError } = await supabase
          .from('payments')
          .select('*')
          .eq('id', rpcResult.payment_id)
          .single()
        
        if (fetchError) {
          console.error('Failed to fetch payment:', fetchError)
          // Payment was created but can't fetch it - still return partial success
          paymentResult.payment = null
        } else {
          paymentResult.payment = payment as Payment
        }
      }

      // If still no payment object but payment was processed, construct from RPC result (last resort)
      if (!paymentResult.payment && paymentResult.paymentProcessed && rpcResult.payment_id) {
        paymentResult.payment = {
          id: rpcResult.payment_id,
          restaurant_id: restaurantId,
          order_id: paymentData.orderId,
          payment_method: paymentData.paymentMethod,
          amount: paymentData.amount,
          tender_amount: paymentData.tenderAmount || null,
          change_amount: paymentData.changeAmount || null,
          reference_number: paymentData.referenceNumber || null,
          provider_transaction_id: paymentData.providerTransactionId || null,
          received_by: receivedByStaffId,
          notes: paymentData.notes || null,
          status: 'completed',
          paid_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Payment
      }

      return paymentResult
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process payment'
      setError(message)
      console.error('Payment processing error:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, user, currentStaff])

  // ============================================================================
  // FETCH PAYMENTS FOR ORDER
  // ============================================================================

  const fetchOrderPayments = useCallback(async (
    orderId: string
  ): Promise<Payment[]> => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('payments')
        .select('*')
        .eq('order_id', orderId)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch payments'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  return {
    processPayment,
    fetchOrderPayments,
    isLoading,
    error,
  }
}

