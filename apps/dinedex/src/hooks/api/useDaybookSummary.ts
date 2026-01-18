import { useState, useCallback, useMemo } from 'react'
import { supabase } from '@/lib/supabase'

// ============================================================================
// TYPES
// ============================================================================

export interface DaybookEntry {
    restaurant_id: string
    transaction_date: string
    entry_type: 'receipt' | 'payment'
    category: string
    account: string
    amount: number
    source_id: string
    source_table: string
    transaction_time: string
}

export interface AccountTotals {
    receipts: number
    payments: number
    balance: number
}

export interface DaybookSummary {
    entries: DaybookEntry[]
    accountTotals: Record<string, AccountTotals>
    totalReceipts: number
    totalPayments: number
    netBalance: number
}

export interface UseDaybookSummaryOptions {
    restaurantId: string
    autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useDaybookSummary({ restaurantId, autoFetch = false }: UseDaybookSummaryOptions) {
    const [entries, setEntries] = useState<DaybookEntry[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    /**
     * Fetch daybook entries for a specific date from the database view
     * This is the key optimization: the database does the aggregation, not the browser
     */
    const fetchDaybookForDate = useCallback(async (date: string, accountFilter?: string) => {
        if (!restaurantId) {
            setError('Restaurant ID is required')
            return
        }

        setIsLoading(true)
        setError(null)

        try {
            // Query the database view directly
            // Note: We cast to 'any' because the view is not in the auto-generated types
            let query = supabase
                .from('daily_daybook_summary' as any)
                .select('*')
                .eq('restaurant_id', restaurantId)
                .eq('transaction_date', date)
                .order('transaction_time', { ascending: false })

            // Apply account filter if specified
            if (accountFilter && accountFilter !== 'all') {
                query = query.eq('account', accountFilter)
            }

            const { data, error: fetchError } = await query

            if (fetchError) {
                console.error('Error fetching daybook:', fetchError)
                setError(fetchError.message)
                return
            }

            setEntries((data as unknown as DaybookEntry[]) || [])
        } catch (err) {
            console.error('Unexpected error:', err)
            setError('Failed to fetch daybook data')
        } finally {
            setIsLoading(false)
        }
    }, [restaurantId])

    /**
     * Calculate summary totals from entries (lightweight client-side aggregation
     * since we already have filtered data from the server)
     */
    const summary = useMemo((): DaybookSummary => {
        const accountTotals: Record<string, AccountTotals> = {
            'Cash': { receipts: 0, payments: 0, balance: 0 },
            'Bank Account': { receipts: 0, payments: 0, balance: 0 },
            'Counter': { receipts: 0, payments: 0, balance: 0 },
            'Payment Gateway': { receipts: 0, payments: 0, balance: 0 },
        }

        let totalReceipts = 0
        let totalPayments = 0

        entries.forEach(entry => {
            // Initialize account if not exists
            if (!accountTotals[entry.account]) {
                accountTotals[entry.account] = { receipts: 0, payments: 0, balance: 0 }
            }

            if (entry.entry_type === 'receipt') {
                accountTotals[entry.account].receipts += entry.amount
                totalReceipts += entry.amount
            } else {
                accountTotals[entry.account].payments += entry.amount
                totalPayments += entry.amount
            }
        })

        // Calculate balances
        Object.keys(accountTotals).forEach(account => {
            accountTotals[account].balance =
                accountTotals[account].receipts - accountTotals[account].payments
        })

        return {
            entries,
            accountTotals,
            totalReceipts,
            totalPayments,
            netBalance: totalReceipts - totalPayments
        }
    }, [entries])

    /**
     * Get formatted entries for display (matches the old DayBookEntry interface)
     */
    const formattedEntries = useMemo(() => {
        return entries.map(entry => ({
            id: entry.source_id,
            type: entry.entry_type,
            category: entry.category,
            account: entry.account,
            amount: entry.amount,
            date: entry.transaction_time,
            description: `${entry.category} - ${entry.source_table}`
        }))
    }, [entries])

    return {
        // Data
        entries,
        formattedEntries,
        summary,

        // State
        isLoading,
        error,

        // Actions
        fetchDaybookForDate,

        // Convenience getters
        totalReceipts: summary.totalReceipts,
        totalPayments: summary.totalPayments,
        netBalance: summary.netBalance,
        accountTotals: summary.accountTotals,
    }
}

export default useDaybookSummary
