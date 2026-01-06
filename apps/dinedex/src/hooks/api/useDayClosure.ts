// ============================================================================
// USE DAY CLOSURE HOOK
// Provides operations for day-end closing, reconciliation, and reporting
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

// ============================================================================
// TYPES - Matches day_closures table schema
// ============================================================================

export type ClosureStatus = 'open' | 'closed' | 'verified'

export interface DayClosure {
  id: string
  restaurant_id: string
  closure_date: string
  // Opening balances
  opening_cash: number | null
  opening_bank: number | null
  opening_digital: number | null
  opening_counter: number | null
  // Closing balances
  closing_cash: number | null
  closing_bank: number | null
  closing_digital: number | null
  closing_counter: number | null
  // Cash reconciliation
  physical_cash_count: number | null
  cash_difference: number | null
  difference_reason: string | null
  // Order counts
  total_orders: number | null
  completed_orders: number | null
  cancelled_orders: number | null
  dine_in_orders: number | null
  takeaway_orders: number | null
  delivery_orders: number | null
  // Sales totals
  total_sales: number | null
  credit_sales: number | null
  total_vat_collected: number | null
  total_service_charge: number | null
  // Receipts by method
  cash_receipts: number | null
  card_receipts: number | null
  digital_receipts: number | null
  bank_receipts: number | null
  total_receipts: number | null
  // Payments
  cash_payments: number | null
  bank_payments: number | null
  total_payments: number | null
  // Expenses
  total_expenses: number | null
  // Status & metadata
  status: string | null
  notes: string | null
  closed_by: string | null
  closed_at: string | null
  verified_by: string | null
  verified_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface DayClosureInsert {
  closure_date: string
  opening_cash: number
  notes?: string
}

export interface DaySummary {
  orders: {
    total: number
    completed: number
    cancelled: number
    pending: number
  }
  sales: {
    total: number
    subtotal: number
    tax: number
    discount: number
  }
  payments: {
    cash: number
    card: number
    esewa: number
    khalti: number
    fonepay: number
    bank_transfer: number
    credit: number
    cheque: number
  }
  expenses: {
    total: number
    count: number
    byCategory: Record<string, number>
  }
  receipts: {
    in: number
    out: number
    net: number
  }
}

interface UseDayClosureOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useDayClosure({ restaurantId, autoFetch = true }: UseDayClosureOptions) {
  const [closures, setClosures] = useState<DayClosure[]>([])
  const [currentDay, setCurrentDay] = useState<DayClosure | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH CLOSURES
  // ============================================================================

  const fetchClosures = useCallback(async (startDate?: string, endDate?: string) => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('day_closures')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('closure_date', { ascending: false })

      if (startDate) {
        query = query.gte('closure_date', startDate)
      }
      if (endDate) {
        query = query.lte('closure_date', endDate)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setClosures(data || [])
    } catch (err) {
      console.error('Error fetching day closures:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch day closures')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET CURRENT DAY
  // ============================================================================

  const fetchCurrentDay = useCallback(async () => {
    if (!restaurantId) return

    try {
      const today = new Date().toISOString().split('T')[0]
      
      const { data, error: fetchError } = await supabase
        .from('day_closures')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('closure_date', today)
        .maybeSingle()

      if (fetchError) throw fetchError
      setCurrentDay(data)
    } catch (err) {
      console.error('Error fetching current day:', err)
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchClosures()
      fetchCurrentDay()
    }
  }, [autoFetch, restaurantId, fetchClosures, fetchCurrentDay])

  // ============================================================================
  // GET DAY SUMMARY (Calculates totals from orders, expenses, receipts)
  // ============================================================================

  const getDaySummary = useCallback(async (date: string): Promise<DaySummary> => {
    const defaultSummary: DaySummary = {
      orders: { total: 0, completed: 0, cancelled: 0, pending: 0 },
      sales: { total: 0, subtotal: 0, tax: 0, discount: 0 },
      payments: { cash: 0, card: 0, esewa: 0, khalti: 0, fonepay: 0, bank_transfer: 0, credit: 0, cheque: 0 },
      expenses: { total: 0, count: 0, byCategory: {} },
      receipts: { in: 0, out: 0, net: 0 }
    }

    try {
      // Get orders for the date - use total_amount (correct column name)
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('id, status, subtotal, tax_amount, discount_amount, total_amount')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', `${date}T00:00:00`)
        .lt('created_at', `${date}T23:59:59`)

      if (ordersError) throw ordersError

      // Calculate order stats
      const orderStats = {
        total: orders?.length || 0,
        completed: orders?.filter(o => o.status === 'completed').length || 0,
        cancelled: orders?.filter(o => o.status === 'cancelled').length || 0,
        pending: orders?.filter(o => !['completed', 'cancelled'].includes(o.status)).length || 0
      }

      // Calculate sales from completed orders only
      const completedOrders = orders?.filter(o => o.status === 'completed') || []
      const salesStats = {
        total: completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
        subtotal: completedOrders.reduce((sum, o) => sum + (o.subtotal || 0), 0),
        tax: completedOrders.reduce((sum, o) => sum + (o.tax_amount || 0), 0),
        discount: completedOrders.reduce((sum, o) => sum + (o.discount_amount || 0), 0)
      }

      // Get payments for the date to get payment methods
      const { data: payments, error: paymentsError } = await supabase
        .from('payments' as never)
        .select('amount, payment_method, status')
        .eq('restaurant_id', restaurantId)
        .eq('status', 'completed')
        .gte('created_at', `${date}T00:00:00`)
        .lt('created_at', `${date}T23:59:59`) as { data: { amount: number; payment_method: string; status: string }[] | null; error: unknown }

      // Calculate payments by method from payments table
      const paymentMethods = {
        cash: 0, card: 0, esewa: 0, khalti: 0, fonepay: 0, bank_transfer: 0, credit: 0, cheque: 0
      }
      
      if (!paymentsError && payments) {
        payments.forEach(payment => {
          const method = (payment.payment_method || 'cash').toLowerCase().replace('-', '_')
          if (method in paymentMethods) {
            paymentMethods[method as keyof typeof paymentMethods] += payment.amount || 0
          } else {
            paymentMethods.cash += payment.amount || 0
          }
        })
      }

      // Get expenses for the date
      const { data: expenses, error: expensesError } = await supabase
        .from('expenses')
        .select('amount, category')
        .eq('restaurant_id', restaurantId)
        .gte('expense_date', date)
        .lte('expense_date', date)

      if (expensesError) throw expensesError

      const byCategory: Record<string, number> = {}
      expenses?.forEach(exp => {
        const cat = exp.category || 'Other'
        byCategory[cat] = (byCategory[cat] || 0) + exp.amount
      })

      const expenseStats = {
        total: expenses?.reduce((sum, e) => sum + e.amount, 0) || 0,
        count: expenses?.length || 0,
        byCategory
      }

      // Get receipts for the date
      const { data: receipts, error: receiptsError } = await supabase
        .from('receipts')
        .select('receipt_type, amount')
        .eq('restaurant_id', restaurantId)
        .eq('status', 'completed')
        .gte('receipt_date', date)
        .lte('receipt_date', date)

      if (receiptsError) throw receiptsError

      const receiptsIn = receipts?.filter(r => ['payment_in', 'advance'].includes(r.receipt_type))
        .reduce((sum, r) => sum + r.amount, 0) || 0
      const receiptsOut = receipts?.filter(r => ['payment_out', 'refund'].includes(r.receipt_type))
        .reduce((sum, r) => sum + r.amount, 0) || 0

      return {
        orders: orderStats,
        sales: salesStats,
        payments: paymentMethods,
        expenses: expenseStats,
        receipts: {
          in: receiptsIn,
          out: receiptsOut,
          net: receiptsIn - receiptsOut
        }
      }
    } catch (err) {
      console.error('Error calculating day summary:', err)
      return defaultSummary
    }
  }, [restaurantId])

  // ============================================================================
  // OPEN DAY
  // ============================================================================

  const openDay = useCallback(async (data: DayClosureInsert) => {
    if (!restaurantId) {
      return { success: false, error: 'Restaurant ID required' }
    }

    setError(null)

    try {
      // Check if day already exists
      const { data: existing } = await supabase
        .from('day_closures')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .eq('closure_date', data.closure_date)
        .maybeSingle()

      if (existing) {
        return { success: false, error: 'Day already opened' }
      }

      // Get staff ID
      let openedByStaffId: string | null = null
      if (currentStaff?.id) {
        openedByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        openedByStaffId = staffRecord?.id || null
      }

      const { data: newDay, error: insertError } = await supabase
        .from('day_closures')
        .insert({
          restaurant_id: restaurantId,
          closure_date: data.closure_date,
          opening_cash: data.opening_cash,
          opening_bank: 0,
          opening_digital: 0,
          opening_counter: 0,
          status: 'open',
          notes: data.notes || null
        })
        .select()
        .single()

      if (insertError) throw insertError

      setCurrentDay(newDay)
      await fetchClosures()
      return { success: true, data: newDay }
    } catch (err) {
      console.error('Error opening day:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to open day'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, fetchClosures])

  // ============================================================================
  // CLOSE DAY
  // ============================================================================

  const closeDay = useCallback(async (closureId: string, closingCash: number, notes?: string) => {
    setError(null)

    try {
      // Get current day data
      const { data: day, error: fetchError } = await supabase
        .from('day_closures')
        .select('*')
        .eq('id', closureId)
        .single()

      if (fetchError) throw fetchError
      if (day.status !== 'open') {
        return { success: false, error: 'Day is not open' }
      }

      // Get day summary
      const summary = await getDaySummary(day.closure_date)

      // Calculate expected cash
      const openingCash = day.opening_cash || 0
      const expectedCash = openingCash + summary.payments.cash - summary.expenses.total + summary.receipts.net

      // Get staff ID
      let closedByStaffId: string | null = null
      if (currentStaff?.id) {
        closedByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        closedByStaffId = staffRecord?.id || null
      }

      const { data: closedDay, error: updateError } = await supabase
        .from('day_closures')
        .update({
          closing_cash: closingCash,
          physical_cash_count: closingCash,
          cash_difference: closingCash - expectedCash,
          total_sales: summary.sales.total,
          total_orders: summary.orders.total,
          completed_orders: summary.orders.completed,
          cancelled_orders: summary.orders.cancelled,
          cash_receipts: summary.payments.cash,
          card_receipts: summary.payments.card,
          digital_receipts: summary.payments.esewa + summary.payments.khalti + summary.payments.fonepay,
          total_receipts: summary.payments.cash + summary.payments.card + summary.payments.esewa + summary.payments.khalti + summary.payments.fonepay + summary.payments.bank_transfer,
          credit_sales: summary.payments.credit,
          total_expenses: summary.expenses.total,
          total_vat_collected: summary.sales.tax,
          status: 'closed',
          notes: notes || day.notes,
          closed_by: closedByStaffId,
          closed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', closureId)
        .select()
        .single()

      if (updateError) throw updateError

      setCurrentDay(null)
      await fetchClosures()
      return { success: true, data: closedDay }
    } catch (err) {
      console.error('Error closing day:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to close day'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, getDaySummary, fetchClosures])

  // ============================================================================
  // VERIFY DAY (was reconcileDay)
  // ============================================================================

  const verifyDay = useCallback(async (closureId: string, verificationNotes: string) => {
    setError(null)

    try {
      const { data: day, error: fetchError } = await supabase
        .from('day_closures')
        .select('*')
        .eq('id', closureId)
        .single()

      if (fetchError) throw fetchError
      if (day.status !== 'closed') {
        return { success: false, error: 'Day must be closed before verification' }
      }

      let verifiedByStaffId: string | null = null
      if (currentStaff?.id) {
        verifiedByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        verifiedByStaffId = staffRecord?.id || null
      }

      const { data, error: updateError } = await supabase
        .from('day_closures')
        .update({
          status: 'verified',
          verified_by: verifiedByStaffId,
          verified_at: new Date().toISOString(),
          difference_reason: verificationNotes,
          updated_at: new Date().toISOString()
        })
        .eq('id', closureId)
        .select()
        .single()

      if (updateError) throw updateError

      await fetchClosures()
      return { success: true, data }
    } catch (err) {
      console.error('Error verifying day:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify day'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, fetchClosures])

  // ============================================================================
  // GET STATISTICS
  // ============================================================================

  const getStats = useCallback((dateRange?: { start: string; end: string }) => {
    let filtered = closures
    if (dateRange) {
      filtered = closures.filter(c => 
        c.closure_date >= dateRange.start && c.closure_date <= dateRange.end
      )
    }

    const closed = filtered.filter(c => c.status !== 'open')

    return {
      totalDays: closed.length,
      totalSales: closed.reduce((sum, c) => sum + (c.total_sales || 0), 0),
      totalOrders: closed.reduce((sum, c) => sum + (c.total_orders || 0), 0),
      totalExpenses: closed.reduce((sum, c) => sum + (c.total_expenses || 0), 0),
      totalCashDifference: closed.reduce((sum, c) => sum + (c.cash_difference || 0), 0),
      avgDailySales: closed.length > 0 ? closed.reduce((sum, c) => sum + (c.total_sales || 0), 0) / closed.length : 0,
      avgDailyOrders: closed.length > 0 ? closed.reduce((sum, c) => sum + (c.total_orders || 0), 0) / closed.length : 0,
      paymentBreakdown: {
        cash: closed.reduce((sum, c) => sum + (c.cash_receipts || 0), 0),
        card: closed.reduce((sum, c) => sum + (c.card_receipts || 0), 0),
        digital: closed.reduce((sum, c) => sum + (c.digital_receipts || 0), 0),
        credit: closed.reduce((sum, c) => sum + (c.credit_sales || 0), 0)
      }
    }
  }, [closures])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    closures,
    currentDay,
    isLoading,
    error,
    fetchClosures,
    fetchCurrentDay,
    getDaySummary,
    openDay,
    closeDay,
    verifyDay,
    getStats
  }
}
