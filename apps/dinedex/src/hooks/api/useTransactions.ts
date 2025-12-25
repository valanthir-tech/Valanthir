import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Transaction } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface UseTransactionsOptions {
  restaurantId: string
  autoFetch?: boolean
  startDate?: Date
  endDate?: Date
  type?: string // 'Sales', 'Expense', 'Income', etc.
}

// ============================================================================
// HOOK
// ============================================================================

export function useTransactions({
  restaurantId,
  autoFetch = true,
  startDate,
  endDate,
  type
}: UseTransactionsOptions) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // FETCH TRANSACTIONS
  // ============================================================================

  const fetchTransactions = useCallback(async () => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('transactions')
        .select(`
          *,
          payments(
            id,
            payment_method,
            amount,
            status
          ),
          orders(
            id,
            order_number,
            order_type,
            total_amount
          )
        `)
        .eq('restaurant_id', restaurantId)
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false })

      // Apply filters
      if (type) {
        query = query.eq('type', type)
      }

      if (startDate) {
        query = query.gte('transaction_date', startDate.toISOString().split('T')[0])
      }

      if (endDate) {
        query = query.lte('transaction_date', endDate.toISOString().split('T')[0])
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      setTransactions((data as Transaction[]) || [])
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch transactions'
      setError(message)
      console.error('Error fetching transactions:', err)
      setTransactions([])
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, type, startDate, endDate])

  // Auto-fetch on mount and when dependencies change
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchTransactions()
    }
  }, [autoFetch, restaurantId, fetchTransactions])

  // ============================================================================
  // CALCULATE STATS
  // ============================================================================

  const stats = {
    totalRevenue: transactions
      .filter(t => t.type === 'sale')
      .reduce((sum, t) => sum + t.amount, 0),
    
    totalExpenses: transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0),
    
    totalIncome: transactions
      .filter(t => t.type === 'payout' || t.type === 'adjustment')
      .reduce((sum, t) => sum + t.amount, 0),
    
    netProfit: 0, // Will be calculated as revenue - expenses
    
    totalTax: transactions
      .filter(t => t.type === 'sale')
      .reduce((sum, t) => sum + (t.tax_amount || 0), 0),
    
    salesCount: transactions.filter(t => t.type === 'sale').length,
    expenseCount: transactions.filter(t => t.type === 'expense').length,
  }

  stats.netProfit = stats.totalRevenue + stats.totalIncome - stats.totalExpenses

  // ============================================================================
  // PAYMENT METHOD BREAKDOWN
  // ============================================================================

  const paymentMethodBreakdown = transactions
    .filter(t => t.type === 'sale' && t.payment_id)
    .reduce((acc, t) => {
      const paymentMethod = (t as any).payment?.payment_method || 'Unknown'
      if (!acc[paymentMethod]) {
        acc[paymentMethod] = 0
      }
      acc[paymentMethod] += t.amount
      return acc
    }, {} as Record<string, number>)

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    transactions,
    stats,
    paymentMethodBreakdown,
    fetchTransactions,
    isLoading,
    error,
  }
}

