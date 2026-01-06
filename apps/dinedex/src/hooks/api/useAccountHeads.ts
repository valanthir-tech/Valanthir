// ============================================================================
// USE ACCOUNT HEADS HOOK
// Provides CRUD operations for Chart of Accounts
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

// ============================================================================
// TYPES
// ============================================================================

export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense'
export type AccountSubType = 
  | 'current_asset' | 'fixed_asset' | 'bank' | 'cash'
  | 'current_liability' | 'long_term_liability' | 'payable'
  | 'capital' | 'retained_earnings'
  | 'sales' | 'other_income'
  | 'cost_of_goods' | 'operating_expense' | 'other_expense'

export interface AccountHead {
  id: string
  restaurant_id: string
  code: string
  name: string
  name_nepali?: string | null
  account_type: AccountType | string
  parent_id: string | null
  description: string | null
  opening_balance: number | null
  current_balance: number | null
  is_system: boolean | null
  is_active: boolean | null
  sort_order?: number | null
  created_at: string | null
  updated_at: string | null
  children?: AccountHead[]
}

export interface AccountHeadInsert {
  code: string
  name: string
  name_nepali?: string
  account_type: AccountType | string
  parent_id?: string
  description?: string
  opening_balance?: number
  is_active?: boolean
}

interface UseAccountHeadsOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useAccountHeads({ restaurantId, autoFetch = true }: UseAccountHeadsOptions) {
  const [accounts, setAccounts] = useState<AccountHead[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // FETCH ACCOUNTS
  // ============================================================================

  const fetchAccounts = useCallback(async (activeOnly = false) => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('account_heads')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('account_code', { ascending: true })

      if (activeOnly) {
        query = query.eq('is_active', true)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setAccounts((data || []) as AccountHead[])
    } catch (err) {
      console.error('Error fetching account heads:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch account heads')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchAccounts()
    }
  }, [autoFetch, restaurantId, fetchAccounts])

  // ============================================================================
  // BUILD TREE STRUCTURE
  // ============================================================================

  const buildAccountTree = useCallback((): AccountHead[] => {
    const accountMap = new Map<string, AccountHead>()
    const rootAccounts: AccountHead[] = []

    // First pass: create map of all accounts
    accounts.forEach(account => {
      accountMap.set(account.id, { ...account, children: [] })
    })

    // Second pass: build tree
    accounts.forEach(account => {
      const node = accountMap.get(account.id)!
      if (account.parent_id && accountMap.has(account.parent_id)) {
        const parent = accountMap.get(account.parent_id)!
        parent.children = parent.children || []
        parent.children.push(node)
      } else {
        rootAccounts.push(node)
      }
    })

    return rootAccounts
  }, [accounts])

  // ============================================================================
  // GET ACCOUNTS BY TYPE
  // ============================================================================

  const getAccountsByType = useCallback((type: AccountType) => {
    return accounts.filter(a => a.account_type === type && a.is_active)
  }, [accounts])

  // ============================================================================
  // CREATE ACCOUNT
  // ============================================================================

  const createAccount = useCallback(async (account: AccountHeadInsert) => {
    if (!restaurantId) {
      return { success: false, error: 'Restaurant ID required' }
    }

    // Validate account code uniqueness
    const existing = accounts.find(a => a.code === account.code)
    if (existing) {
      return { success: false, error: 'Account code already exists' }
    }

    setError(null)

    try {
      const { data, error: insertError } = await supabase
        .from('account_heads')
        .insert({
          restaurant_id: restaurantId,
          code: account.code,
          name: account.name,
          name_nepali: account.name_nepali || null,
          account_type: account.account_type,
          parent_id: account.parent_id || null,
          description: account.description || null,
          opening_balance: account.opening_balance || 0,
          current_balance: account.opening_balance || 0,
          is_system: false,
          is_active: account.is_active !== false
        })
        .select()
        .single()

      if (insertError) throw insertError

      await fetchAccounts()
      return { success: true, data }
    } catch (err) {
      console.error('Error creating account head:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create account head'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, accounts, fetchAccounts])

  // ============================================================================
  // UPDATE ACCOUNT
  // ============================================================================

  const updateAccount = useCallback(async (accountId: string, updates: Partial<AccountHeadInsert>) => {
    setError(null)

    try {
      // Check if system account
      const account = accounts.find(a => a.id === accountId)
      if (account?.is_system) {
        return { success: false, error: 'Cannot modify system accounts' }
      }

      // If updating code, check uniqueness
      if (updates.code) {
        const existing = accounts.find(a => a.code === updates.code && a.id !== accountId)
        if (existing) {
          return { success: false, error: 'Account code already exists' }
        }
      }

      const { data, error: updateError } = await supabase
        .from('account_heads')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', accountId)
        .select()
        .single()

      if (updateError) throw updateError

      await fetchAccounts()
      return { success: true, data }
    } catch (err) {
      console.error('Error updating account head:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update account head'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [accounts, fetchAccounts])

  // ============================================================================
  // DELETE ACCOUNT
  // ============================================================================

  const deleteAccount = useCallback(async (accountId: string) => {
    setError(null)

    try {
      // Check if system account
      const account = accounts.find(a => a.id === accountId)
      if (account?.is_system) {
        return { success: false, error: 'Cannot delete system accounts' }
      }

      // Check if has children
      const hasChildren = accounts.some(a => a.parent_id === accountId)
      if (hasChildren) {
        return { success: false, error: 'Cannot delete account with child accounts' }
      }

      // Check if has transactions (journal entries)
      const { count } = await supabase
        .from('journal_voucher_entries')
        .select('*', { count: 'exact', head: true })
        .eq('account_id', accountId)

      if (count && count > 0) {
        return { success: false, error: 'Cannot delete account with transactions. Deactivate it instead.' }
      }

      const { error: deleteError } = await supabase
        .from('account_heads')
        .delete()
        .eq('id', accountId)

      if (deleteError) throw deleteError

      await fetchAccounts()
      return { success: true }
    } catch (err) {
      console.error('Error deleting account head:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete account head'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [accounts, fetchAccounts])

  // ============================================================================
  // TOGGLE ACTIVE STATUS
  // ============================================================================

  const toggleActive = useCallback(async (accountId: string) => {
    const account = accounts.find(a => a.id === accountId)
    if (!account) {
      return { success: false, error: 'Account not found' }
    }

    return updateAccount(accountId, { is_active: !account.is_active })
  }, [accounts, updateAccount])

  // ============================================================================
  // INITIALIZE DEFAULT ACCOUNTS
  // ============================================================================

  const initializeDefaults = useCallback(async () => {
    if (!restaurantId) {
      return { success: false, error: 'Restaurant ID required' }
    }

    setError(null)

    try {
      const { data, error: rpcError } = await supabase
        .rpc('create_default_account_heads', {
          p_restaurant_id: restaurantId
        })

      if (rpcError) throw rpcError

      await fetchAccounts()
      return { success: true, data }
    } catch (err) {
      console.error('Error initializing default accounts:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize accounts'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, fetchAccounts])

  // ============================================================================
  // GET ACCOUNT BALANCE SUMMARY
  // ============================================================================

  const getBalanceSummary = useCallback(() => {
    const summary = {
      assets: { total: 0, accounts: [] as AccountHead[] },
      liabilities: { total: 0, accounts: [] as AccountHead[] },
      equity: { total: 0, accounts: [] as AccountHead[] },
      income: { total: 0, accounts: [] as AccountHead[] },
      expenses: { total: 0, accounts: [] as AccountHead[] }
    }

    accounts.filter(a => a.is_active).forEach(account => {
      switch (account.account_type) {
        case 'asset':
          summary.assets.total += account.current_balance || 0
          summary.assets.accounts.push(account)
          break
        case 'liability':
          summary.liabilities.total += account.current_balance || 0
          summary.liabilities.accounts.push(account)
          break
        case 'equity':
          summary.equity.total += account.current_balance || 0
          summary.equity.accounts.push(account)
          break
        case 'income':
          summary.income.total += account.current_balance || 0
          summary.income.accounts.push(account)
          break
        case 'expense':
          summary.expenses.total += account.current_balance || 0
          summary.expenses.accounts.push(account)
          break
      }
    })

    return summary
  }, [accounts])

  // ============================================================================
  // SEARCH ACCOUNTS
  // ============================================================================

  const searchAccounts = useCallback((query: string) => {
    if (!query.trim()) return accounts

    const searchTerm = query.toLowerCase()
    return accounts.filter(a => 
      a.name.toLowerCase().includes(searchTerm) ||
      a.code.toLowerCase().includes(searchTerm) ||
      a.description?.toLowerCase().includes(searchTerm)
    )
  }, [accounts])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    accounts,
    isLoading,
    error,
    fetchAccounts,
    buildAccountTree,
    getAccountsByType,
    createAccount,
    updateAccount,
    deleteAccount,
    toggleActive,
    initializeDefaults,
    getBalanceSummary,
    searchAccounts
  }
}
