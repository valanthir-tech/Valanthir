import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { 
  Payment, 
  PaymentMethod,
  PaymentStatus
} from '@/lib/database.types'
import type { UseOrdersOptions } from './types'

// ============================================================================
// TYPES
// ============================================================================

export interface ProcessPaymentData {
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

export interface ProcessPaymentResult {
  payment: Payment | null
  paymentProcessed: boolean
  orderCompleted: boolean
  error?: string
  paymentId?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function usePayments({ restaurantId }: UseOrdersOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, currentStaff } = useSupabaseAuth()

  // ============================================================================
  // PROCESS PAYMENT
  // ============================================================================

  const processPayment = useCallback(async (
    paymentData: ProcessPaymentData
  ): Promise<ProcessPaymentResult> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return {
        payment: null,
        paymentProcessed: false,
        orderCompleted: false,
        error: 'Restaurant ID is required'
      }
    }

    // Check authentication - support both owner and staff
    const isOwner = !!user
    const isStaff = !!currentStaff && !user
    if (!isOwner && !isStaff) {
      setError('User not authenticated')
      return {
        payment: null,
        paymentProcessed: false,
        orderCompleted: false,
        error: 'User not authenticated'
      }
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

      // Use RPC function to process payment (bypasses RLS)
      const { data: rpcResult, error: rpcError } = await supabase.rpc('process_payment', {
        p_restaurant_id: restaurantId,
        p_order_id: paymentData.orderId,
        p_payment_method: dbPaymentMethod,
        p_amount: paymentData.amount,
        p_tender_amount: paymentData.tenderAmount || null,
        p_change_amount: paymentData.changeAmount || null,
        p_reference_number: paymentData.referenceNumber || null,
        p_provider_transaction_id: paymentData.providerTransactionId || null,
        p_notes: paymentData.notes || null,
        p_staff_id: receivedByStaffId,
        p_user_id: userId,
        p_mark_order_completed: paymentData.markOrderCompleted || false
      })

      if (rpcError) {
        console.error('RPC payment processing error:', rpcError)
        const errorMsg = `Payment failed: ${rpcError.message}`
        setError(errorMsg)
        return {
          payment: null,
          paymentProcessed: false,
          orderCompleted: false,
          error: errorMsg
        }
      }

      // Validate RPC result structure
      if (!rpcResult || typeof rpcResult !== 'object') {
        const errorMsg = 'Invalid response from payment server'
        setError(errorMsg)
        return {
          payment: null,
          paymentProcessed: false,
          orderCompleted: false,
          error: errorMsg
        }
      }

      // Handle state guard validation errors
      // Payment may succeed but order completion may fail
      if (!rpcResult.success) {
        // Check if payment was processed but order completion failed
        if (rpcResult?.payment_id && rpcResult?.error) {
          // Safely extract error message - handle both string and Error object
          const errorMsg = typeof rpcResult.error === 'string' 
            ? rpcResult.error 
            : rpcResult.error instanceof Error
            ? rpcResult.error.message
            : String(rpcResult.error || 'Payment processed but order completion failed')
          setError(errorMsg)
          
          // Construct payment object from RPC result
          const payment: Payment = {
            id: rpcResult.payment_id,
            restaurant_id: restaurantId,
            order_id: paymentData.orderId,
            payment_method: paymentData.paymentMethod as PaymentMethod,
            amount: paymentData.amount,
            tender_amount: paymentData.tenderAmount || null,
            change_amount: paymentData.changeAmount || null,
            reference_number: paymentData.referenceNumber || null,
            provider_transaction_id: paymentData.providerTransactionId || null,
            received_by: receivedByStaffId,
            notes: paymentData.notes || null,
            status: 'completed' as PaymentStatus,
            paid_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as Payment

          return {
            payment,
            paymentProcessed: true,
            orderCompleted: false,
            error: errorMsg,
            paymentId: rpcResult.payment_id
          }
        }

        // Complete failure
        const errorMsg = rpcResult?.error || 'Payment processing failed'
        setError(errorMsg)
        return {
          payment: null,
          paymentProcessed: false,
          orderCompleted: false,
          error: errorMsg
        }
      }

      // Success - payment processed and order completed (if requested)
      const payment: Payment = rpcResult.payment 
        ? (rpcResult.payment as Payment)
        : {
        id: rpcResult.payment_id,
        restaurant_id: restaurantId,
        order_id: paymentData.orderId,
            payment_method: paymentData.paymentMethod as PaymentMethod,
        amount: paymentData.amount,
        tender_amount: paymentData.tenderAmount || null,
        change_amount: paymentData.changeAmount || null,
        reference_number: paymentData.referenceNumber || null,
        provider_transaction_id: paymentData.providerTransactionId || null,
        received_by: receivedByStaffId,
        notes: paymentData.notes || null,
            status: 'completed' as PaymentStatus,
        paid_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Payment

      return {
        payment,
        paymentProcessed: true,
        orderCompleted: paymentData.markOrderCompleted ? true : false,
        paymentId: rpcResult.payment_id
      }
    } catch (err) {
      // Safely extract error message
      let message: string
      try {
        message = err instanceof Error ? err.message : String(err || 'Failed to process payment')
      } catch {
        message = 'Failed to process payment'
      }
      
      try {
        setError(message)
      } catch {
        // Ignore setError failures
      }
      
      console.error('Payment processing error:', err)
      
      // ALWAYS return valid object - this is critical
      return {
        payment: null,
        paymentProcessed: false,
        orderCompleted: false,
        error: message
      }
    } finally {
      try {
        setIsLoading(false)
      } catch {
        // Ignore setIsLoading failures
      }
    }
  }, [restaurantId, user, currentStaff])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    processPayment,
    isLoading,
    error,
  }
}

