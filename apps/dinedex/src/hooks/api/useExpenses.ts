// ============================================================================
// USE EXPENSES HOOK
// Provides CRUD operations and real-time subscriptions for expenses
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { Expense, ExpenseCategory, ExpenseStatus } from '@/lib/database.types'

// Type for inserting expenses
export type ExpenseInsert = {
  restaurant_id: string
  category: string
  description: string
  amount: number
  expense_date?: string
  vendor_name?: string | null
  invoice_number?: string | null
  notes?: string | null
  receipt_url?: string | null
  status?: string
  submitted_by?: string | null
}

// Type for updating expenses
export type ExpenseUpdate = Partial<Omit<ExpenseInsert, 'restaurant_id'>> & {
  approved_by?: string | null
  approved_at?: string | null
  rejection_reason?: string | null
  paid_at?: string | null
}

interface UseExpensesOptions {
  restaurantId: string
  autoFetch?: boolean
}

interface ExpenseFilters {
  status?: ExpenseStatus | 'all'
  category?: ExpenseCategory | 'all'
  dateFrom?: string
  dateTo?: string
  searchQuery?: string
}

interface ExpenseStats {
  totalExpenses: number
  paidAmount: number
  pendingAmount: number
  approvedAmount: number
  rejectedAmount: number
  countByCategory: Record<string, { count: number; amount: number }>
  countByStatus: Record<string, number>
}

export function useExpenses({ restaurantId, autoFetch = true }: UseExpensesOptions) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, currentStaff } = useSupabaseAuth()

  // Fetch expenses with optional filters
  const fetchExpenses = useCallback(async (filters?: ExpenseFilters) => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('expenses')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('expense_date', { ascending: false })

      // Apply filters
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category)
      }

      if (filters?.dateFrom) {
        query = query.gte('expense_date', filters.dateFrom)
      }

      if (filters?.dateTo) {
        query = query.lte('expense_date', filters.dateTo)
      }

      if (filters?.searchQuery) {
        query = query.or(`description.ilike.%${filters.searchQuery}%,vendor_name.ilike.%${filters.searchQuery}%,invoice_number.ilike.%${filters.searchQuery}%`)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setExpenses(data || [])
    } catch (err) {
      console.error('Error fetching expenses:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch expenses')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Create a new expense
  const createExpense = useCallback(async (expense: ExpenseInsert) => {
    setError(null)

    try {
      const expenseStatus = expense.status || 'pending'
      const expenseDate = expense.expense_date || new Date().toISOString().split('T')[0]

      const { data, error: createError } = await supabase
        .from('expenses')
        .insert([{
          ...expense,
          status: expenseStatus,
          expense_date: expenseDate
        }])
        .select()
        .single()

      if (createError) throw createError

      // Create transaction record if expense is created as paid
      const isOwner = !!user
      const isStaff = !!currentStaff && !user
      if (expenseStatus === 'paid' && (isOwner || isStaff)) {
        // Get staff_id for recorded_by
        let recordedByStaffId: string | null = null
        if (isStaff) {
          recordedByStaffId = currentStaff.id
        } else if (isOwner) {
          // For owners, try to find their staff record
          const { data: staffRecord } = await supabase
            .from('staff')
            .select('id')
            .eq('restaurant_id', restaurantId)
            .eq('user_id', user.id)
            .maybeSingle()
          recordedByStaffId = staffRecord?.id || null
        }

        const { error: transactionError } = await supabase
          .from('transactions')
          .insert({
            restaurant_id: restaurantId,
            expense_id: data.id,
            type: 'expense',  // Fixed: use lowercase 'expense' to match constraint
            amount: expense.amount,
            tax_amount: null,
            transaction_date: expenseDate,
            category: expense.category,
            description: expense.description || `Expense: ${expense.category}`,
            recorded_by: recordedByStaffId,
          })

        if (transactionError) {
          console.error('Failed to create transaction record for expense:', transactionError)
          // Don't fail the expense creation if transaction creation fails
        }
      }

      return { success: true, data }
    } catch (err) {
      console.error('Error creating expense:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create expense'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, user, currentStaff])

  // Update an expense
  const updateExpense = useCallback(async (expenseId: string, updates: ExpenseUpdate) => {
    setError(null)

    try {
      const { data, error: updateError } = await supabase
        .from('expenses')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', expenseId)
        .select()
        .single()

      if (updateError) throw updateError
      return { success: true, data }
    } catch (err) {
      console.error('Error updating expense:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update expense'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [])

  // Update expense status (approve, reject, mark as paid)
  const updateExpenseStatus = useCallback(async (
    expenseId: string,
    status: ExpenseStatus,
    options?: {
      approvedBy?: string
      rejectionReason?: string
    }
  ) => {
    setError(null)

    try {
      // Get expense details first
      const { data: expense, error: fetchError } = await supabase
        .from('expenses')
        .select('*')
        .eq('id', expenseId)
        .single()

      if (fetchError || !expense) {
        throw new Error('Expense not found')
      }

      const updates: Record<string, unknown> = {
        status,
        updated_at: new Date().toISOString()
      }

      if (status === 'approved' && options?.approvedBy) {
        updates.approved_by = options.approvedBy
        updates.approved_at = new Date().toISOString()
      }

      if (status === 'rejected' && options?.rejectionReason) {
        updates.rejection_reason = options.rejectionReason
      }

      if (status === 'paid') {
        updates.paid_at = new Date().toISOString()
      }

      const { data, error: updateError } = await supabase
        .from('expenses')
        .update(updates)
        .eq('id', expenseId)
        .select()
        .single()

      if (updateError) throw updateError

      // Create transaction record when expense is paid
      const isOwner = !!user
      const isStaff = !!currentStaff && !user
      if (status === 'paid' && (isOwner || isStaff)) {
        const transactionDate = expense.expense_date || new Date().toISOString().split('T')[0]
        
        // Get staff_id for recorded_by
        let recordedByStaffId: string | null = null
        if (isStaff) {
          recordedByStaffId = currentStaff.id
        } else if (isOwner) {
          // For owners, try to find their staff record
          const { data: staffRecord } = await supabase
            .from('staff')
            .select('id')
            .eq('restaurant_id', restaurantId)
            .eq('user_id', user.id)
            .maybeSingle()
          recordedByStaffId = staffRecord?.id || null
        }

        const { error: transactionError } = await supabase
          .from('transactions')
          .insert({
            restaurant_id: restaurantId,
            expense_id: expenseId,
            type: 'expense',  // Fixed: use lowercase 'expense' to match constraint
            amount: expense.amount,
            tax_amount: null,
            transaction_date: transactionDate,
            category: expense.category,
            description: expense.description || `Expense: ${expense.category}`,
            recorded_by: recordedByStaffId,
          })

        if (transactionError) {
          console.error('Failed to create transaction record for expense:', transactionError)
          // Don't fail the expense update if transaction creation fails
        }
      }

      return { success: true, data }
    } catch (err) {
      console.error('Error updating expense status:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update expense status'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, user, currentStaff])

  // Delete an expense
  const deleteExpense = useCallback(async (expenseId: string) => {
    setError(null)

    try {
      // First, get the expense data before deletion
      const { data: expenseData, error: fetchError } = await supabase
        .from('expenses')
        .select('*')
        .eq('id', expenseId)
        .single()

      if (fetchError) throw fetchError
      if (!expenseData) throw new Error('Expense not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: expenseData.restaurant_id,
          table_name: 'expenses',
          record_ids: [expenseId],
          record_data: expenseData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from expenses table
      const { error: deleteError } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expenseId)

      if (deleteError) throw deleteError
      return { success: true }
    } catch (err) {
      console.error('Error deleting expense:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete expense'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [])

  // Calculate expense statistics
  const getExpenseStats = useCallback((): ExpenseStats => {
    const stats: ExpenseStats = {
      totalExpenses: 0,
      paidAmount: 0,
      pendingAmount: 0,
      approvedAmount: 0,
      rejectedAmount: 0,
      countByCategory: {},
      countByStatus: {
        pending: 0,
        approved: 0,
        rejected: 0,
        paid: 0
      }
    }

    expenses.forEach(expense => {
      stats.totalExpenses += expense.amount

      // Count by status
      const status = expense.status as ExpenseStatus
      stats.countByStatus[status] = (stats.countByStatus[status] || 0) + 1

      if (status === 'paid') {
        stats.paidAmount += expense.amount
      } else if (status === 'pending') {
        stats.pendingAmount += expense.amount
      } else if (status === 'approved') {
        stats.approvedAmount += expense.amount
      } else if (status === 'rejected') {
        stats.rejectedAmount += expense.amount
      }

      // Count by category
      const category = expense.category
      if (!stats.countByCategory[category]) {
        stats.countByCategory[category] = { count: 0, amount: 0 }
      }
      stats.countByCategory[category].count++
      stats.countByCategory[category].amount += expense.amount
    })

    return stats
  }, [expenses])

  // Set up real-time subscription
  useEffect(() => {
    if (!restaurantId) return

    const channel = supabase
      .channel(`expenses:${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expenses',
          filter: `restaurant_id=eq.${restaurantId}`
        },
        (payload) => {
          // Handle real-time expense updates
          if (payload.eventType === 'INSERT') {
            setExpenses(prev => [payload.new as Expense, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setExpenses(prev =>
              prev.map(expense =>
                expense.id === (payload.new as Expense).id
                  ? (payload.new as Expense)
                  : expense
              )
            )
          } else if (payload.eventType === 'DELETE') {
            setExpenses(prev =>
              prev.filter(expense => expense.id !== (payload.old as { id: string }).id)
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId])

  // Auto-fetch on mount if enabled
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchExpenses()
    }
  }, [autoFetch, restaurantId, fetchExpenses])

  return {
    expenses,
    isLoading,
    error,
    fetchExpenses,
    createExpense,
    updateExpense,
    updateExpenseStatus,
    deleteExpense,
    getExpenseStats
  }
}

export type UseExpensesReturn = ReturnType<typeof useExpenses>
