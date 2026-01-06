// ============================================================================
// USE RECEIPTS HOOK
// Provides CRUD operations for payment receipts (in/out)
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

// ============================================================================
// TYPES
// ============================================================================

export type ReceiptType = 'payment_in' | 'payment_out' | 'advance' | 'refund'
export type PartyType = 'customer' | 'supplier' | 'staff' | 'other'
export type PaymentMethod = 'cash' | 'bank_transfer' | 'esewa' | 'khalti' | 'fonepay' | 'card' | 'cheque' | 'credit' | 'other'
export type ReceiptStatus = 'pending' | 'completed' | 'cancelled' | 'bounced'

export interface Receipt {
  id: string
  restaurant_id: string
  receipt_number: string
  receipt_type: ReceiptType
  receipt_date: string
  party_type: PartyType | null
  party_name: string | null
  party_phone: string | null
  party_address: string | null
  amount: number
  payment_method: PaymentMethod
  bank_name: string | null
  cheque_number: string | null
  cheque_date: string | null
  reference_number: string | null
  related_invoice_id: string | null
  related_order_id: string | null
  related_expense_id: string | null
  description: string | null
  notes: string | null
  status: ReceiptStatus
  received_by: string | null
  created_by: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancellation_reason: string | null
  created_at: string
  updated_at: string
}

export interface ReceiptInsert {
  receipt_type: ReceiptType
  receipt_date?: string
  party_type?: PartyType
  party_name?: string
  party_phone?: string
  party_address?: string
  amount: number
  payment_method: PaymentMethod
  bank_name?: string
  cheque_number?: string
  cheque_date?: string
  reference_number?: string
  related_invoice_id?: string
  related_order_id?: string
  related_expense_id?: string
  description?: string
  notes?: string
}

export interface ReceiptFilters {
  type?: ReceiptType | 'all'
  status?: ReceiptStatus | 'all'
  paymentMethod?: PaymentMethod | 'all'
  dateFrom?: string
  dateTo?: string
  searchQuery?: string
}

interface UseReceiptsOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useReceipts({ restaurantId, autoFetch = true }: UseReceiptsOptions) {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH RECEIPTS
  // ============================================================================

  const fetchReceipts = useCallback(async (filters?: ReceiptFilters) => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('receipts')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('receipt_date', { ascending: false })
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.type && filters.type !== 'all') {
        query = query.eq('receipt_type', filters.type)
      }

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters?.paymentMethod && filters.paymentMethod !== 'all') {
        query = query.eq('payment_method', filters.paymentMethod)
      }

      if (filters?.dateFrom) {
        query = query.gte('receipt_date', filters.dateFrom)
      }

      if (filters?.dateTo) {
        query = query.lte('receipt_date', filters.dateTo)
      }

      if (filters?.searchQuery) {
        query = query.or(`party_name.ilike.%${filters.searchQuery}%,receipt_number.ilike.%${filters.searchQuery}%,reference_number.ilike.%${filters.searchQuery}%`)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      // Cast to Receipt[] since database returns string types for enum-like columns
      setReceipts((data || []) as Receipt[])
    } catch (err) {
      console.error('Error fetching receipts:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch receipts')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchReceipts()
    }
  }, [autoFetch, restaurantId, fetchReceipts])

  // ============================================================================
  // GENERATE RECEIPT NUMBER
  // ============================================================================

  const generateReceiptNumber = useCallback(async (type: ReceiptType): Promise<string> => {
    try {
      const { data, error } = await supabase
        .rpc('generate_receipt_number', {
          p_restaurant_id: restaurantId,
          p_receipt_type: type
        })

      if (error) throw error
      return data as string
    } catch (err) {
      console.error('Error generating receipt number:', err)
      // Fallback
      const prefix = type === 'payment_in' ? 'RCPT' : type === 'payment_out' ? 'PAY' : 'RCPT'
      return `${prefix}-${Date.now().toString().slice(-8)}`
    }
  }, [restaurantId])

  // ============================================================================
  // CREATE RECEIPT
  // ============================================================================

  const createReceipt = useCallback(async (receipt: ReceiptInsert) => {
    if (!restaurantId) {
      return { success: false, error: 'Restaurant ID required' }
    }

    setError(null)

    try {
      // Generate receipt number
      const receiptNumber = await generateReceiptNumber(receipt.receipt_type)

      // Get staff ID for recorded_by
      let createdByStaffId: string | null = null
      if (currentStaff?.id) {
        createdByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        createdByStaffId = staffRecord?.id || null
      }

      const { data, error: createError } = await supabase
        .from('receipts')
        .insert({
          restaurant_id: restaurantId,
          receipt_number: receiptNumber,
          receipt_type: receipt.receipt_type,
          receipt_date: receipt.receipt_date || new Date().toISOString().split('T')[0],
          party_type: receipt.party_type || null,
          party_name: receipt.party_name || null,
          party_phone: receipt.party_phone || null,
          party_address: receipt.party_address || null,
          amount: receipt.amount,
          payment_method: receipt.payment_method,
          bank_name: receipt.bank_name || null,
          cheque_number: receipt.cheque_number || null,
          cheque_date: receipt.cheque_date || null,
          reference_number: receipt.reference_number || null,
          related_invoice_id: receipt.related_invoice_id || null,
          related_order_id: receipt.related_order_id || null,
          related_expense_id: receipt.related_expense_id || null,
          description: receipt.description || null,
          notes: receipt.notes || null,
          status: 'completed',
          received_by: createdByStaffId,
          created_by: createdByStaffId,
        })
        .select()
        .single()

      if (createError) throw createError

      // Create transaction record
      const transactionType = receipt.receipt_type === 'payment_in' || receipt.receipt_type === 'advance'
        ? 'payment_in'
        : 'payment_out'

      await supabase.from('transactions').insert({
        restaurant_id: restaurantId,
        receipt_id: data.id,
        type: transactionType,
        amount: receipt.amount,
        transaction_date: receipt.receipt_date || new Date().toISOString().split('T')[0],
        category: receipt.receipt_type,
        description: receipt.description || `${receipt.receipt_type} - ${receipt.party_name || 'N/A'}`,
        party_name: receipt.party_name || null,
        payment_method: receipt.payment_method,
        recorded_by: createdByStaffId,
        reference_type: 'receipt',
        reference_id: data.id,
        status: 'completed'
      })

      // Refresh receipts list
      await fetchReceipts()

      return { success: true, data }
    } catch (err) {
      console.error('Error creating receipt:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create receipt'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, generateReceiptNumber, fetchReceipts])

  // ============================================================================
  // CANCEL RECEIPT
  // ============================================================================

  const cancelReceipt = useCallback(async (receiptId: string, reason: string) => {
    setError(null)

    try {
      let cancelledByStaffId: string | null = null
      if (currentStaff?.id) {
        cancelledByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        cancelledByStaffId = staffRecord?.id || null
      }

      const { data, error: cancelError } = await supabase
        .from('receipts')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          cancelled_by: cancelledByStaffId,
          cancellation_reason: reason,
          updated_at: new Date().toISOString()
        })
        .eq('id', receiptId)
        .select()
        .single()

      if (cancelError) throw cancelError

      // Update related transaction
      await supabase
        .from('transactions')
        .update({ status: 'cancelled' })
        .eq('receipt_id', receiptId)

      await fetchReceipts()
      return { success: true, data }
    } catch (err) {
      console.error('Error cancelling receipt:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel receipt'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, fetchReceipts])

  // ============================================================================
  // GET STATS
  // ============================================================================

  const getStats = useCallback(() => {
    const paymentInReceipts = receipts.filter(r => 
      (r.receipt_type === 'payment_in' || r.receipt_type === 'advance') && r.status === 'completed'
    )
    const paymentOutReceipts = receipts.filter(r => 
      (r.receipt_type === 'payment_out' || r.receipt_type === 'refund') && r.status === 'completed'
    )

    const totalPaymentIn = paymentInReceipts.reduce((sum, r) => sum + r.amount, 0)
    const totalPaymentOut = paymentOutReceipts.reduce((sum, r) => sum + r.amount, 0)

    // Group by payment method
    const byPaymentMethod: Record<string, number> = {}
    receipts.filter(r => r.status === 'completed').forEach(r => {
      if (!byPaymentMethod[r.payment_method]) {
        byPaymentMethod[r.payment_method] = 0
      }
      if (r.receipt_type === 'payment_in' || r.receipt_type === 'advance') {
        byPaymentMethod[r.payment_method] += r.amount
      } else {
        byPaymentMethod[r.payment_method] -= r.amount
      }
    })

    return {
      totalPaymentIn,
      totalPaymentOut,
      netBalance: totalPaymentIn - totalPaymentOut,
      paymentInCount: paymentInReceipts.length,
      paymentOutCount: paymentOutReceipts.length,
      byPaymentMethod
    }
  }, [receipts])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    receipts,
    isLoading,
    error,
    fetchReceipts,
    createReceipt,
    cancelReceipt,
    generateReceiptNumber,
    getStats
  }
}
