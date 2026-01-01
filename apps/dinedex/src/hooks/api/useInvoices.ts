import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { BillData } from '@/utils/printUtils'
import type { InvoiceSettings } from '@/utils/printUtils'

// ============================================================================
// TYPES
// ============================================================================

export interface RestaurantInvoice {
  id: string
  restaurant_id: string
  order_id: string
  payment_id: string | null
  invoice_number: string
  invoice_type: string
  invoice_date: string
  invoice_time: string
  customer_name: string | null
  customer_phone: string | null
  table_number: string | null
  order_type: 'dine-in' | 'takeaway' | 'delivery' | null
  subtotal: number
  discount_amount: number
  discount_percent: number | null
  tax_amount: number
  tax_percent: number | null
  service_charge: number
  total_amount: number
  payment_method: 'cash' | 'card' | 'digital' | 'bank' | null
  payment_status: 'paid' | 'unpaid'
  tender_amount: number | null
  change_amount: number | null
  waiter_name: string | null
  billed_by: string | null
  items: Array<{
    name: string
    quantity: number
    price: number
    notes?: string
    addOns?: string[]
  }>
  invoice_settings_snapshot: InvoiceSettings | null
  html_content: string | null
  remarks: string | null
  metadata: Record<string, unknown>
  retention_days: number
  expires_at: string
  created_at: string
  updated_at: string
}

interface UseInvoicesOptions {
  restaurantId: string
}

interface SaveInvoiceData {
  orderId: string
  paymentId?: string
  billData: BillData
  invoiceSettings?: InvoiceSettings
  htmlContent: string
  retentionDays?: number
}

interface FetchInvoicesFilters {
  startDate?: string
  endDate?: string
  invoiceNumber?: string
  orderId?: string
  paymentStatus?: 'paid' | 'unpaid'
  limit?: number
  offset?: number
}

// ============================================================================
// HOOK
// ============================================================================

export function useInvoices({ restaurantId }: UseInvoicesOptions) {
  const [invoices, setInvoices] = useState<RestaurantInvoice[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)

  // ============================================================================
  // SAVE INVOICE
  // ============================================================================

  const saveInvoice = useCallback(async (
    invoiceData: SaveInvoiceData
  ): Promise<RestaurantInvoice | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      // Get subscription plan to determine retention days
      // Default: free=30, pro=90, premium=365
      const retentionDays = invoiceData.retentionDays || 90

      // Prepare invoice items
      const invoiceItems = invoiceData.billData.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        notes: item.notes,
        addOns: item.addOns
      }))

      // Create invoice record
      // Using type assertion as database schema may have additional columns not in generated types
      const { data: invoice, error: invoiceError } = await supabase
        .from('restaurant_invoices')
        .insert({
          restaurant_id: restaurantId,
          order_id: invoiceData.orderId,
          payment_id: invoiceData.paymentId || null,
          invoice_number: invoiceData.billData.invoiceNumber,
          invoice_type: 'Estimate Invoice', // Can be updated from settings
          invoice_date: new Date(invoiceData.billData.createdAt).toISOString().split('T')[0],
          invoice_time: new Date(invoiceData.billData.createdAt).toTimeString().split(' ')[0],
          customer_name: invoiceData.billData.customerName || null,
          customer_phone: invoiceData.billData.customerPhone || null,
          table_number: invoiceData.billData.tableNumber || null,
          order_type: invoiceData.billData.orderType,
          subtotal: invoiceData.billData.subtotal,
          discount_amount: invoiceData.billData.discount,
          discount_percent: invoiceData.billData.discountPercent || null,
          tax_amount: invoiceData.billData.tax,
          tax_percent: invoiceData.billData.taxPercent || null,
          service_charge: invoiceData.billData.serviceCharge || 0,
          total_amount: invoiceData.billData.total,
          payment_method: invoiceData.billData.paymentMethod,
          payment_status: invoiceData.billData.paymentStatus,
          tender_amount: invoiceData.billData.tenderAmount || null,
          change_amount: invoiceData.billData.changeAmount || null,
          waiter_name: invoiceData.billData.waiter || null,
          billed_by: invoiceData.billData.waiter || null,
          items: invoiceItems,
          invoice_settings_snapshot: invoiceData.invoiceSettings || null,
          html_content: invoiceData.htmlContent,
          remarks: invoiceData.billData.remarks || null,
          retention_days: retentionDays,
          metadata: {}
        } as any)
        .select()
        .single()

      if (invoiceError) throw invoiceError

      return invoice as unknown as RestaurantInvoice
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save invoice'
      setError(message)
      console.error('Error saving invoice:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH INVOICES
  // ============================================================================

  const fetchInvoices = useCallback(async (
    filters: FetchInvoicesFilters = {}
  ): Promise<RestaurantInvoice[]> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return []
    }

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('restaurant_invoices')
        .select('*', { count: 'exact' })
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters.startDate) {
        query = query.gte('invoice_date', filters.startDate)
      }
      if (filters.endDate) {
        query = query.lte('invoice_date', filters.endDate)
      }
      if (filters.invoiceNumber) {
        query = query.ilike('invoice_number', `%${filters.invoiceNumber}%`)
      }
      if (filters.orderId) {
        query = query.eq('order_id', filters.orderId)
      }
      if (filters.paymentStatus) {
        query = query.eq('payment_status', filters.paymentStatus)
      }

      // Apply pagination
      if (filters.limit) {
        query = query.limit(filters.limit)
      }
      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1)
      }

      const { data, error: fetchError, count } = await query

      if (fetchError) throw fetchError

      setTotalCount(count || 0)
      const invoices = (data || []) as unknown as RestaurantInvoice[]
      setInvoices(invoices)
      return invoices
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch invoices'
      setError(message)
      console.error('Error fetching invoices:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET INVOICE BY ID
  // ============================================================================

  const getInvoiceById = useCallback(async (
    invoiceId: string
  ): Promise<RestaurantInvoice | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('restaurant_invoices')
        .select('*')
        .eq('id', invoiceId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (fetchError) throw fetchError

      return data as unknown as RestaurantInvoice
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch invoice'
      setError(message)
      console.error('Error fetching invoice:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // DELETE INVOICE
  // ============================================================================

  const deleteInvoice = useCallback(async (
    invoiceId: string
  ): Promise<boolean> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error: deleteError } = await supabase
        .from('restaurant_invoices')
        .delete()
        .eq('id', invoiceId)
        .eq('restaurant_id', restaurantId)

      if (deleteError) throw deleteError

      // Remove from local state
      setInvoices(prev => prev.filter(inv => inv.id !== invoiceId))
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete invoice'
      setError(message)
      console.error('Error deleting invoice:', err)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // DOWNLOAD INVOICE HTML
  // ============================================================================

  const downloadInvoice = useCallback((invoice: RestaurantInvoice) => {
    if (!invoice.html_content) {
      setError('Invoice HTML content not available')
      return
    }

    // Create a blob and download
    const blob = new Blob([invoice.html_content], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `invoice-${invoice.invoice_number}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [])

  // ============================================================================
  // GET RETENTION DAYS BASED ON SUBSCRIPTION
  // ============================================================================

  const getRetentionDays = useCallback(async (): Promise<number> => {
    try {
      // Get restaurant's organization subscription
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('organization_id')
        .eq('id', restaurantId)
        .single()

      if (!restaurant || !restaurant.organization_id) return 90 // Default

      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('plan')
        .eq('organization_id', restaurant.organization_id)
        .eq('status', 'active')
        .single()

      if (!subscription) return 90 // Default

      // Map subscription plans to retention days
      const retentionMap: Record<string, number> = {
        'free': 30,
        'basic': 60,
        'pro': 90,
        'premium': 365,
        'platinum': 365,
        'enterprise': 365
      }

      return retentionMap[(subscription as any).plan] || 90
    } catch (err) {
      console.error('Error getting retention days:', err)
      return 90 // Default fallback
    }
  }, [restaurantId])

  return {
    invoices,
    isLoading,
    error,
    totalCount,
    saveInvoice,
    fetchInvoices,
    getInvoiceById,
    deleteInvoice,
    downloadInvoice,
    getRetentionDays
  }
}

