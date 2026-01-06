// ============================================================================
// USE JOURNAL VOUCHERS HOOK
// Provides CRUD operations for journal entries with double-entry validation
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

// ============================================================================
// TYPES
// ============================================================================

export type VoucherType = 'journal' | 'contra' | 'adjustment' | 'opening'
export type VoucherStatus = 'draft' | 'posted' | 'cancelled'
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'

export interface JournalVoucherEntry {
  id: string
  voucher_id: string
  account_id: string | null
  account_name: string
  account_type: AccountType
  debit_amount: number
  credit_amount: number
  narration: string | null
  sort_order: number
  created_at: string
}

export interface JournalVoucher {
  id: string
  restaurant_id: string
  voucher_number: string
  voucher_date: string
  voucher_type: VoucherType
  description: string
  total_debit: number
  total_credit: number
  status: VoucherStatus
  notes: string | null
  reference_type: string | null
  reference_id: string | null
  created_by: string | null
  approved_by: string | null
  approved_at: string | null
  posted_at: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancellation_reason: string | null
  created_at: string
  updated_at: string
  entries?: JournalVoucherEntry[]
}

export interface JournalEntryInput {
  account_id?: string
  account_name: string
  account_type: AccountType
  debit_amount: number
  credit_amount: number
  narration?: string
}

export interface JournalVoucherInsert {
  voucher_type: VoucherType
  voucher_date?: string
  description: string
  entries: JournalEntryInput[]
  notes?: string
  reference_type?: string
  reference_id?: string
}

export interface JournalVoucherFilters {
  type?: VoucherType | 'all'
  status?: VoucherStatus | 'all'
  dateFrom?: string
  dateTo?: string
  searchQuery?: string
}

interface UseJournalVouchersOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useJournalVouchers({ restaurantId, autoFetch = true }: UseJournalVouchersOptions) {
  const [vouchers, setVouchers] = useState<JournalVoucher[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH VOUCHERS
  // ============================================================================

  const fetchVouchers = useCallback(async (filters?: JournalVoucherFilters) => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('journal_vouchers')
        .select(`
          *,
          entries:journal_voucher_entries(*)
        `)
        .eq('restaurant_id', restaurantId)
        .order('voucher_date', { ascending: false })
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.type && filters.type !== 'all') {
        query = query.eq('voucher_type', filters.type)
      }

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters?.dateFrom) {
        query = query.gte('voucher_date', filters.dateFrom)
      }

      if (filters?.dateTo) {
        query = query.lte('voucher_date', filters.dateTo)
      }

      if (filters?.searchQuery) {
        query = query.or(`voucher_number.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      // Cast to JournalVoucher[] since database returns string types for enum-like columns
      setVouchers((data || []) as JournalVoucher[])
    } catch (err) {
      console.error('Error fetching journal vouchers:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch journal vouchers')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchVouchers()
    }
  }, [autoFetch, restaurantId, fetchVouchers])

  // ============================================================================
  // VALIDATE ENTRIES (Double-entry principle)
  // ============================================================================

  const validateEntries = useCallback((entries: JournalEntryInput[]): { valid: boolean; error?: string } => {
    if (entries.length < 2) {
      return { valid: false, error: 'At least 2 entries required for a journal voucher' }
    }

    const totalDebit = entries.reduce((sum, e) => sum + (e.debit_amount || 0), 0)
    const totalCredit = entries.reduce((sum, e) => sum + (e.credit_amount || 0), 0)

    if (totalDebit === 0 && totalCredit === 0) {
      return { valid: false, error: 'Total debit and credit cannot both be zero' }
    }

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return { 
        valid: false, 
        error: `Debit (Rs. ${totalDebit.toLocaleString()}) must equal Credit (Rs. ${totalCredit.toLocaleString()})` 
      }
    }

    // Check each entry has either debit OR credit, not both
    for (const entry of entries) {
      if (entry.debit_amount > 0 && entry.credit_amount > 0) {
        return { valid: false, error: `Account "${entry.account_name}" cannot have both debit and credit` }
      }
      if (entry.debit_amount === 0 && entry.credit_amount === 0) {
        return { valid: false, error: `Account "${entry.account_name}" must have either debit or credit amount` }
      }
      if (!entry.account_name || entry.account_name.trim() === '') {
        return { valid: false, error: 'All entries must have an account name' }
      }
    }

    return { valid: true }
  }, [])

  // ============================================================================
  // GENERATE VOUCHER NUMBER
  // ============================================================================

  const generateVoucherNumber = useCallback(async (type: VoucherType): Promise<string> => {
    try {
      const { data, error } = await supabase
        .rpc('generate_voucher_number', {
          p_restaurant_id: restaurantId,
          p_voucher_type: type
        })

      if (error) throw error
      return data as string
    } catch (err) {
      console.error('Error generating voucher number:', err)
      const prefix = type === 'journal' ? 'JV' : type === 'contra' ? 'CV' : 'AJ'
      return `${prefix}-${Date.now().toString().slice(-8)}`
    }
  }, [restaurantId])

  // ============================================================================
  // CREATE VOUCHER (Draft)
  // ============================================================================

  const createVoucher = useCallback(async (voucher: JournalVoucherInsert, saveAsDraft = true) => {
    if (!restaurantId) {
      return { success: false, error: 'Restaurant ID required' }
    }

    setError(null)

    // Validate entries if not saving as draft
    if (!saveAsDraft) {
      const validation = validateEntries(voucher.entries)
      if (!validation.valid) {
        setError(validation.error || 'Invalid entries')
        return { success: false, error: validation.error }
      }
    }

    try {
      // Generate voucher number
      const voucherNumber = await generateVoucherNumber(voucher.voucher_type)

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

      const totalDebit = voucher.entries.reduce((sum, e) => sum + (e.debit_amount || 0), 0)
      const totalCredit = voucher.entries.reduce((sum, e) => sum + (e.credit_amount || 0), 0)

      // Create voucher
      const { data: voucherData, error: voucherError } = await supabase
        .from('journal_vouchers')
        .insert({
          restaurant_id: restaurantId,
          voucher_number: voucherNumber,
          voucher_date: voucher.voucher_date || new Date().toISOString().split('T')[0],
          voucher_type: voucher.voucher_type,
          description: voucher.description,
          total_debit: totalDebit,
          total_credit: totalCredit,
          status: saveAsDraft ? 'draft' : 'posted',
          notes: voucher.notes || null,
          reference_type: voucher.reference_type || null,
          reference_id: voucher.reference_id || null,
          created_by: createdByStaffId,
          posted_at: saveAsDraft ? null : new Date().toISOString(),
        })
        .select()
        .single()

      if (voucherError) throw voucherError

      // Create entries
      const entries = voucher.entries.map((entry, index) => ({
        voucher_id: voucherData.id,
        account_id: entry.account_id || null,
        account_name: entry.account_name,
        account_type: entry.account_type,
        debit_amount: entry.debit_amount || 0,
        credit_amount: entry.credit_amount || 0,
        narration: entry.narration || null,
        sort_order: index
      }))

      const { error: entriesError } = await supabase
        .from('journal_voucher_entries')
        .insert(entries)

      if (entriesError) throw entriesError

      // Create transaction record if posted
      if (!saveAsDraft) {
        await supabase.from('transactions').insert({
          restaurant_id: restaurantId,
          journal_voucher_id: voucherData.id,
          type: 'adjustment',
          amount: totalDebit,
          transaction_date: voucher.voucher_date || new Date().toISOString().split('T')[0],
          category: voucher.voucher_type,
          description: voucher.description,
          recorded_by: createdByStaffId,
          reference_type: 'journal_voucher',
          reference_id: voucherData.id,
          status: 'completed'
        })
      }

      await fetchVouchers()
      return { success: true, data: voucherData }
    } catch (err) {
      console.error('Error creating journal voucher:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create journal voucher'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, generateVoucherNumber, validateEntries, fetchVouchers])

  // ============================================================================
  // UPDATE VOUCHER (Draft only)
  // ============================================================================

  const updateVoucher = useCallback(async (voucherId: string, voucher: Partial<JournalVoucherInsert>) => {
    setError(null)

    try {
      // Check if voucher is draft
      const { data: existingVoucher, error: fetchError } = await supabase
        .from('journal_vouchers')
        .select('status')
        .eq('id', voucherId)
        .single()

      if (fetchError) throw fetchError
      if (existingVoucher.status !== 'draft') {
        return { success: false, error: 'Only draft vouchers can be edited' }
      }

      const updates: Record<string, unknown> = {
        updated_at: new Date().toISOString()
      }

      if (voucher.voucher_date) updates.voucher_date = voucher.voucher_date
      if (voucher.description) updates.description = voucher.description
      if (voucher.notes !== undefined) updates.notes = voucher.notes

      // Update entries if provided
      if (voucher.entries) {
        const totalDebit = voucher.entries.reduce((sum, e) => sum + (e.debit_amount || 0), 0)
        const totalCredit = voucher.entries.reduce((sum, e) => sum + (e.credit_amount || 0), 0)
        updates.total_debit = totalDebit
        updates.total_credit = totalCredit

        // Delete existing entries
        await supabase
          .from('journal_voucher_entries')
          .delete()
          .eq('voucher_id', voucherId)

        // Insert new entries
        const entries = voucher.entries.map((entry, index) => ({
          voucher_id: voucherId,
          account_id: entry.account_id || null,
          account_name: entry.account_name,
          account_type: entry.account_type,
          debit_amount: entry.debit_amount || 0,
          credit_amount: entry.credit_amount || 0,
          narration: entry.narration || null,
          sort_order: index
        }))

        await supabase.from('journal_voucher_entries').insert(entries)
      }

      const { data, error: updateError } = await supabase
        .from('journal_vouchers')
        .update(updates)
        .eq('id', voucherId)
        .select()
        .single()

      if (updateError) throw updateError

      await fetchVouchers()
      return { success: true, data }
    } catch (err) {
      console.error('Error updating journal voucher:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update journal voucher'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [fetchVouchers])

  // ============================================================================
  // POST VOUCHER (Draft → Posted)
  // ============================================================================

  const postVoucher = useCallback(async (voucherId: string) => {
    setError(null)

    try {
      // Fetch voucher with entries
      const { data: voucher, error: fetchError } = await supabase
        .from('journal_vouchers')
        .select(`
          *,
          entries:journal_voucher_entries(*)
        `)
        .eq('id', voucherId)
        .single()

      if (fetchError) throw fetchError
      if (voucher.status !== 'draft') {
        return { success: false, error: 'Only draft vouchers can be posted' }
      }

      // Validate entries
      const entries: JournalEntryInput[] = voucher.entries.map((e: any) => ({
        account_name: e.account_name,
        account_type: e.account_type as AccountType,
        debit_amount: e.debit_amount || 0,
        credit_amount: e.credit_amount || 0
      }))

      const validation = validateEntries(entries)
      if (!validation.valid) {
        return { success: false, error: validation.error }
      }

      // Get staff ID
      let approvedByStaffId: string | null = null
      if (currentStaff?.id) {
        approvedByStaffId = currentStaff.id
      } else if (user?.id) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restaurantId)
          .eq('user_id', user.id)
          .maybeSingle()
        approvedByStaffId = staffRecord?.id || null
      }

      // Update status to posted
      const { data, error: updateError } = await supabase
        .from('journal_vouchers')
        .update({
          status: 'posted',
          approved_by: approvedByStaffId,
          approved_at: new Date().toISOString(),
          posted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', voucherId)
        .select()
        .single()

      if (updateError) throw updateError

      // Create transaction record
      await supabase.from('transactions').insert({
        restaurant_id: restaurantId,
        journal_voucher_id: voucherId,
        type: 'adjustment',
        amount: voucher.total_debit,
        transaction_date: voucher.voucher_date,
        category: voucher.voucher_type,
        description: voucher.description,
        recorded_by: approvedByStaffId,
        reference_type: 'journal_voucher',
        reference_id: voucherId,
        status: 'completed'
      })

      await fetchVouchers()
      return { success: true, data }
    } catch (err) {
      console.error('Error posting journal voucher:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to post journal voucher'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, validateEntries, fetchVouchers])

  // ============================================================================
  // CANCEL VOUCHER
  // ============================================================================

  const cancelVoucher = useCallback(async (voucherId: string, reason: string) => {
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
        .from('journal_vouchers')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          cancelled_by: cancelledByStaffId,
          cancellation_reason: reason,
          updated_at: new Date().toISOString()
        })
        .eq('id', voucherId)
        .select()
        .single()

      if (cancelError) throw cancelError

      // Update related transaction
      await supabase
        .from('transactions')
        .update({ status: 'cancelled' })
        .eq('journal_voucher_id', voucherId)

      await fetchVouchers()
      return { success: true, data }
    } catch (err) {
      console.error('Error cancelling journal voucher:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel journal voucher'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [restaurantId, currentStaff, user, fetchVouchers])

  // ============================================================================
  // DELETE VOUCHER (Draft only)
  // ============================================================================

  const deleteVoucher = useCallback(async (voucherId: string) => {
    setError(null)

    try {
      // Check if draft
      const { data: voucher, error: fetchError } = await supabase
        .from('journal_vouchers')
        .select('status')
        .eq('id', voucherId)
        .single()

      if (fetchError) throw fetchError
      if (voucher.status !== 'draft') {
        return { success: false, error: 'Only draft vouchers can be deleted' }
      }

      const { error: deleteError } = await supabase
        .from('journal_vouchers')
        .delete()
        .eq('id', voucherId)

      if (deleteError) throw deleteError

      await fetchVouchers()
      return { success: true }
    } catch (err) {
      console.error('Error deleting journal voucher:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete journal voucher'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [fetchVouchers])

  // ============================================================================
  // GET STATS
  // ============================================================================

  const getStats = useCallback(() => {
    const posted = vouchers.filter(v => v.status === 'posted')
    const drafts = vouchers.filter(v => v.status === 'draft')

    const totalDebit = posted.reduce((sum, v) => sum + v.total_debit, 0)
    const totalCredit = posted.reduce((sum, v) => sum + v.total_credit, 0)

    const byType: Record<string, number> = {}
    posted.forEach(v => {
      if (!byType[v.voucher_type]) byType[v.voucher_type] = 0
      byType[v.voucher_type]++
    })

    return {
      totalVouchers: vouchers.length,
      postedCount: posted.length,
      draftCount: drafts.length,
      cancelledCount: vouchers.filter(v => v.status === 'cancelled').length,
      totalDebit,
      totalCredit,
      byType
    }
  }, [vouchers])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    vouchers,
    isLoading,
    error,
    fetchVouchers,
    createVoucher,
    updateVoucher,
    postVoucher,
    cancelVoucher,
    deleteVoucher,
    validateEntries,
    generateVoucherNumber,
    getStats
  }
}
