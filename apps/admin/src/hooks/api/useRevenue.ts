import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface RevenueMetrics {
    totalRevenue: number
    monthlyRecurringRevenue: number // MRR
    activeSubscriptions: number
    pendingPayments: number
    pendingAmount: number
    avgRevenuePerTenant: number
}

export interface RecentTransaction {
    id: string
    restaurant_id: string
    restaurant_name: string
    amount: number
    plan_name: string
    status: 'active' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'trialing' | 'unpaid' | 'paused'
    payment_method: string
    created_at: string
}

export function useRevenue(options: { timeRange: string }) {
    const [metrics, setMetrics] = useState<RevenueMetrics | null>(null)
    const [recentTransactions, setRecentTransactions] = useState<RecentTransaction[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchRevenueData = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            // Fetch subscriptions with plan details
            // Note: For revenue calculation we sum up plan prices of active subscriptions
            const { data: subs, error: subsError } = await supabase
                .from('subscriptions')
                .select(`
                id,
                status,
                restaurant_id,
                restaurants:restaurant_id (name),
                subscription_plans (
                    name,
                    price_monthly
                ),
                created_at
            `)
                .in('status', ['active', 'past_due', 'trialing']) // Relevant statuses

            if (subsError) throw subsError

            // Calculate Metrics
            let totalRevenue = 0
            let mrr = 0
            let activeCount = 0
            let pendingCount = 0
            let pendingAmount = 0

            const transactions: RecentTransaction[] = []

            subs?.forEach((sub: any) => {
                const price = sub.subscription_plans?.price_monthly || 0

                // Build recent transactions list (mocking transaction nature from subscription log for now)
                transactions.push({
                    id: sub.id,
                    restaurant_id: sub.restaurant_id,
                    restaurant_name: sub.restaurants?.name || 'Unknown',
                    amount: price,
                    plan_name: sub.subscription_plans?.name || 'Unknown',
                    status: sub.status,
                    payment_method: 'N/A', // Need payment method in DB
                    created_at: sub.created_at
                })

                if (sub.status === 'active') {
                    totalRevenue += price
                    mrr += price
                    activeCount++
                }

                // Assuming 'past_due' implies pending payment attention
                if (sub.status === 'past_due' || sub.status === 'unpaid') {
                    pendingCount++
                    pendingAmount += price
                }
            })

            setMetrics({
                totalRevenue, // This might need to be lifetime revenue, which requires a separate payments/invoices table. For now, it's annualized MRR or just MRR. Let's make it Total Active Value.
                monthlyRecurringRevenue: mrr,
                activeSubscriptions: activeCount,
                pendingPayments: pendingCount,
                pendingAmount: pendingAmount,
                avgRevenuePerTenant: activeCount > 0 ? totalRevenue / activeCount : 0
            })

            // Sort by created most recent
            transactions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            setRecentTransactions(transactions.slice(0, 10))

        } catch (err: any) {
            console.error('Failed to fetch revenue data:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [options.timeRange])

    useEffect(() => {
        fetchRevenueData()
    }, [fetchRevenueData])

    return { metrics, recentTransactions, loading, error, refetch: fetchRevenueData }
}
