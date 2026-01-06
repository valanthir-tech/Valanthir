// ============================================================================
// USE PURCHASE INVOICES HOOK
// Provides CRUD operations for supplier purchase invoices/bills
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

// ============================================================================
// TYPES
// ============================================================================

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'overpaid'
export type InvoiceStatus = 'draft' | 'confirmed' | 'cancelled'

export interface PurchaseInvoiceItem {
  id: string
  invoice_id: string
  inventory_item_id: string | null
  item_name: string
  item_code: string | null
  quantity: number
  unit: string
  unit_price: number
  discount_amount: number
  tax_amount: number
  total_amount: number
  notes: string | null
  created_at: string
}

export interface PurchaseInvoice {
  id: string
  restaurant_id: string
  invoice_number: string
  supplier_invoice_number: string | null
  invoice_date: string
  due_date: string | null
  supplier_id: string | null
  supplier_name: string
  supplier_phone: string | null
  supplier_address: string | null
  supplier_pan: string | null
  subtotal: number
  discount_amount: number
  discount_percent: number | null
  tax_amount: number
  tax_percent: number
  shipping_amount: number
  total_amount: number
  paid_amount: number
  due_amount: number
  payment_status: PaymentStatus
  notes: string | null
  attachment_url: string | null
  status: InvoiceStatus
  created_by: string | null
  confirmed_by: string | null
  confirmed_at: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancellation_reason: string | null
  created_at: string
  updated_at: string
  items?: PurchaseInvoiceItem[]
}

export interface PurchaseItemInput {
  inventory_item_id?: string
  item_name: string
  item_code?: string
  quantity: number
  unit: string
  unit_price: number
  discount_amount?: number
  tax_amount?: number
  notes?: string
}

export interface PurchaseInvoiceInsert {
  supplier_id?: string
  supplier_name: string
  supplier_phone?: string
  supplier_address?: string
  supplier_pan?: string
  supplier_invoice_number?: string
  invoice_date?: string
  due_date?: string
  items: PurchaseItemInput[]
  discount_amount?: number
  discount_percent?: number
  tax_percent?: number
  shipping_amount?: number
  notes?: string
  attachment_url?: string
}

export interface PurchaseInvoiceFilters {
  status?: InvoiceStatus | 'all'
  paymentStatus?: PaymentStatus | 'all'
  supplierId?: string | 'all'
  dateFrom?: string
  dateTo?: string
  searchQuery?: string
}

interface UsePurchaseInvoicesOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function usePurchaseInvoices({ restaurantId, autoFetch = true }: UsePurchaseInvoicesOptions) {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH INVOICES
  // ============================================================================

  const fetchInvoices = useCallback(async (filters?: PurchaseInvoiceFilters) => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('purchase_invoices')
        .select(`
          *,
          items:purchase_invoice_items(*)
        `)
        .eq('restaurant_id', restaurantId)
        .order('invoice_date', { ascending: false })
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters?.paymentStatus && filters.paymentStatus !== 'all') {
        query = query.eq('payment_status', filters.paymentStatus)
      }

      if (filters?.supplierId && filters.supplierId !== 'all') {
        query = query.eq('supplier_id', filters.supplierId)
      }

      if (filters?.dateFrom) {
        query = query.gte('invoice_date', filters.dateFrom)
      }

      if (filters?.dateTo) {
        query = query.lte('invoice_date', filters.dateTo)
      }

      if (filters?.searchQuery) {
        query = query.or(`supplier_name.ilike.%${filters.searchQuery}%,invoice_number.ilike.%${filters.searchQuery}%,supplier_invoice_number.ilike.%${filters.searchQuery}%`)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setInvoices((data || []) as PurchaseInvoice[])
    } catch (err) {
      console.error('Error fetching purchase invoices:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch purchase invoices')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchInvoices()
    }
  }, [autoFetch, restaurantId, fetchInvoices])

  // ============================================================================
  // CALCULATE TOTALS
  // ============================================================================

  const calculateTotals = useCallback((items: PurchaseItemInput[], discountAmount = 0, discountPercent?: number, taxPercent = 13, shippingAmount = 0) => {
    const itemsSubtotal = items.reduce((sum, item) => {
      const itemTotal = (item.quantity * item.unit_price) - (item.discount_amount || 0)
      return sum + itemTotal
    }, 0)

    // Apply discount
    let discountValue = discountAmount
    if (discountPercent && discountPercent > 0) {
      discountValue = (itemsSubtotal * discountPercent) / 100
    }

    const subtotalAfterDiscount = itemsSubtotal - discountValue

    // Calculate tax
    const taxAmount = (subtotalAfterDiscount * taxPercent) / 100

    const totalAmount = subtotalAfterDiscount + taxAmount + shippingAmount

    return {
      subtotal: itemsSubtotal,
      discountAmount: discountValue,
      taxAmount,
      totalAmount
    }
  }, [])

  // ============================================================================
  // GENERATE INVOICE NUMBER
  // ============================================================================

  const generateInvoiceNumber = useCallback(async (): Promise<string> => {
    try {
      const { data, error } = await supabase
        .rpc('generate_purchase_invoice_number', {
          p_restaurant_id: restaurantId
        })

      if (error) throw error
      return data as string
    } catch (err) {
      console.error('Error generating invoice number:', err)
      return `PI-${Date.now().toString().slice(-8)}`
    }
  }, [restaurantId])

  // ============================================================================
  // CREATE INVOICE
  // ============================================================================

  const createInvoice = useCallback(async (invoice: PurchaseInvoiceInsert, saveAsDraft = true) => {
    if (!restaurantId) {
      return { success: false, error: 'Restaurant ID required' }
    }

    if (!invoice.items || invoice.items.length === 0) {
      return { success: false, error: 'At least one item is required' }
    }

    setError(null)

    try {
      // Generate invoice number
      const invoiceNumber = await generateInvoiceNumber()

      // Get staff ID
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

      // Calculate totals
      const { subtotal, discountAmount, taxAmount, totalAmount } = calculateTotals(
        invoice.items,
        invoice.discount_amount,
        invoice.discount_percent,
        invoice.tax_percent,
        invoice.shipping_amount
      )

      // Create invoice
      const { data: invoiceData, error: invoiceError } = await supabase
        .from('purchase_invoices')
        .insert({
          restaurant_id: restaurantId,
          invoice_number: invoiceNumber,
          supplier_invoice_number: invoice.supplier_invoice_number || null,
          invoice_date: invoice.invoice_date || new Date().toISOString().split('T')[0],
          due_date: invoice.due_date || null,
          supplier_id: invoice.supplier_id || null,
          supplier_name: invoice.supplier_name,
          supplier_phone: invoice.supplier_phone || null,
          supplier_address: invoice.supplier_address || null,
          supplier_pan: invoice.supplier_pan || null,
          subtotal,
          discount_amount: discountAmount,
          discount_percent: invoice.discount_percent || null,
          tax_amount: taxAmount,
          tax_percent: invoice.tax_percent || 13,
          shipping_amount: invoice.shipping_amount || 0,
          total_amount: totalAmount,
          paid_amount: 0,
          payment_status: 'unpaid',
          notes: invoice.notes || null,
          attachment_url: invoice.attachment_url || null,
          status: saveAsDraft ? 'draft' : 'confirmed',
          created_by: createdByStaffId,
          confirmed_by: saveAsDraft ? null : createdByStaffId,
          confirmed_at: saveAsDraft ? null : new Date().toISOString(),
        })
        .select()
        .single()

      if (invoiceError) throw invoiceError

      // Create invoice items
      const items = invoice.items.map(item => {
        const itemTotal = (item.quantity * item.unit_price) - (item.discount_amount || 0)
        return {
          invoice_id: invoiceData.id,
          inventory_item_id: item.inventory_item_id || null,
          item_name: item.item_name,
          item_code: item.item_code || null,
          quantity: item.quantity,
          unit: item.unit,
          unit_price: item.unit_price,
          discount_amount: item.discount_amount || 0,
          tax_amount: item.tax_amount || 0,
          total_amount: itemTotal,
          notes: item.notes || null
        }
      })

      const { error: itemsError } = await supabase
        .from('purchase_invoice_items')
        .insert(items)

      if (itemsError) throw itemsError

      // Create transaction if confirmed
      if (!saveAsDraft) {
        await supabase.from('transactions').insert({
          restaurant_id: restaurantId,
          purchase_invoice_id: invoiceData.id,
          type: 'expense',
          amount: totalAmount,
          tax_amount: taxAmount,
          transaction_date: invoice.invoice_date || new Date().toISOString().split('T')[0],
          category: 'purchase',
          description: `Purchase from ${invoice.supplier_name}`,
          party_name: invoice.supplier_name,
          recorded_by: createdByStaffId,
          reference_type: 'purchase_invoice',
          reference_id: invoiceData.id,
          status: 'completed'
        })
      }

      await fetchInvoices()
      return { success: true, data: invoiceData }
    } catch (err) {
      console.error('Error creating purchase invoice:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create purchase invoice'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, generateInvoiceNumber, calculateTotals, fetchInvoices])

  // ============================================================================
  // CONFIRM INVOICE
  // ============================================================================

  const confirmInvoice = useCallback(async (invoiceId: string) => {
    setError(null)

    try {
      // Get staff ID
      let confirmedByStaffId: string | null = null
      if (currentStaff?.id) {
        confirmedByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        confirmedByStaffId = staffRecord?.id || null
      }

      // Get invoice data
      const { data: invoice, error: fetchError } = await supabase
        .from('purchase_invoices')
        .select('*')
        .eq('id', invoiceId)
        .single()

      if (fetchError) throw fetchError
      if (invoice.status !== 'draft') {
        return { success: false, error: 'Only draft invoices can be confirmed' }
      }

      const { data, error: updateError } = await supabase
        .from('purchase_invoices')
        .update({
          status: 'confirmed',
          confirmed_by: confirmedByStaffId,
          confirmed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', invoiceId)
        .select()
        .single()

      if (updateError) throw updateError

      // Create transaction
      await supabase.from('transactions').insert({
        restaurant_id: restaurantId,
        purchase_invoice_id: invoiceId,
        type: 'expense',
        amount: invoice.total_amount,
        tax_amount: invoice.tax_amount,
        transaction_date: invoice.invoice_date,
        category: 'purchase',
        description: `Purchase from ${invoice.supplier_name}`,
        party_name: invoice.supplier_name,
        recorded_by: confirmedByStaffId,
        reference_type: 'purchase_invoice',
        reference_id: invoiceId,
        status: 'completed'
      })

      await fetchInvoices()
      return { success: true, data }
    } catch (err) {
      console.error('Error confirming purchase invoice:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to confirm purchase invoice'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, fetchInvoices])

  // ============================================================================
  // RECORD PAYMENT
  // ============================================================================

  const recordPayment = useCallback(async (invoiceId: string, amount: number, paymentMethod: string, referenceNumber?: string) => {
    setError(null)

    try {
      // Get invoice
      const { data: invoice, error: fetchError } = await supabase
        .from('purchase_invoices')
        .select('*')
        .eq('id', invoiceId)
        .single()

      if (fetchError) throw fetchError
      if (invoice.status !== 'confirmed') {
        return { success: false, error: 'Only confirmed invoices can receive payments' }
      }

      const newPaidAmount = (invoice.paid_amount || 0) + amount
      let newPaymentStatus: PaymentStatus = 'partial'
      
      if (newPaidAmount >= invoice.total_amount) {
        newPaymentStatus = 'paid'
      } else if (newPaidAmount > invoice.total_amount) {
        newPaymentStatus = 'overpaid'
      }

      const { data, error: updateError } = await supabase
        .from('purchase_invoices')
        .update({
          paid_amount: newPaidAmount,
          payment_status: newPaymentStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', invoiceId)
        .select()
        .single()

      if (updateError) throw updateError

      await fetchInvoices()
      return { success: true, data }
    } catch (err) {
      console.error('Error recording payment:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to record payment'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [fetchInvoices])

  // ============================================================================
  // CANCEL INVOICE
  // ============================================================================

  const cancelInvoice = useCallback(async (invoiceId: string, reason: string) => {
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
        .from('purchase_invoices')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          cancelled_by: cancelledByStaffId,
          cancellation_reason: reason,
          updated_at: new Date().toISOString()
        })
        .eq('id', invoiceId)
        .select()
        .single()

      if (cancelError) throw cancelError

      // Cancel related transaction
      await supabase
        .from('transactions')
        .update({ status: 'cancelled' })
        .eq('purchase_invoice_id', invoiceId)

      await fetchInvoices()
      return { success: true, data }
    } catch (err) {
      console.error('Error cancelling purchase invoice:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel purchase invoice'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, fetchInvoices])

  // ============================================================================
  // GET STATS
  // ============================================================================

  const getStats = useCallback(() => {
    const confirmed = invoices.filter(i => i.status === 'confirmed')
    
    const totalPurchases = confirmed.reduce((sum, i) => sum + i.total_amount, 0)
    const totalPaid = confirmed.reduce((sum, i) => sum + i.paid_amount, 0)
    const totalDue = confirmed.reduce((sum, i) => sum + (i.total_amount - i.paid_amount), 0)
    const totalTax = confirmed.reduce((sum, i) => sum + i.tax_amount, 0)

    const unpaidCount = confirmed.filter(i => i.payment_status === 'unpaid').length
    const partialCount = confirmed.filter(i => i.payment_status === 'partial').length
    const paidCount = confirmed.filter(i => i.payment_status === 'paid').length

    // Top suppliers
    const supplierTotals: Record<string, { name: string; amount: number; count: number }> = {}
    confirmed.forEach(i => {
      if (!supplierTotals[i.supplier_name]) {
        supplierTotals[i.supplier_name] = { name: i.supplier_name, amount: 0, count: 0 }
      }
      supplierTotals[i.supplier_name].amount += i.total_amount
      supplierTotals[i.supplier_name].count++
    })

    const topSuppliers = Object.values(supplierTotals)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)

    return {
      totalPurchases,
      totalPaid,
      totalDue,
      totalTax,
      invoiceCount: confirmed.length,
      unpaidCount,
      partialCount,
      paidCount,
      topSuppliers
    }
  }, [invoices])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    invoices,
    isLoading,
    error,
    fetchInvoices,
    createInvoice,
    confirmInvoice,
    recordPayment,
    cancelInvoice,
    calculateTotals,
    generateInvoiceNumber,
    getStats
  }
}
