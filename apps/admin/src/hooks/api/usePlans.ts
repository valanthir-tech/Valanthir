import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface SubscriptionPlan {
    id: number
    name: string
    display_name: string
    description: string | null
    price_monthly: number
    price_bimonthly: number
    price_yearly: number
    currency: string
    trial_days: number
    max_menu_items: number
    max_categories: number
    max_tables: number
    max_staff_per_restaurant: number
    max_orders_per_month: number
    insights_level: string
    dine_link_access: boolean
    domain_routing_available: boolean
    domain_routing_fee: number
    data_retention_days: number
    data_access_grace_days: number
    billing_period_days: number
    monthly_report_email: boolean
    is_unlimited: boolean
    features: string[]
    is_active: boolean
    sort_order: number
    created_at: string
    updated_at: string
}

interface UsePlansOptions {
    activeOnly?: boolean
}

export function usePlans(options: UsePlansOptions = {}) {
    const { activeOnly = false } = options

    const [plans, setPlans] = useState<SubscriptionPlan[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPlans = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            let query = (supabase as any)
                .from('subscription_plans')
                .select('*')
                .order('sort_order', { ascending: true })

            if (activeOnly) {
                query = query.eq('is_active', true)
            }

            const { data, error: fetchError } = await query

            if (fetchError) throw fetchError

            setPlans((data as SubscriptionPlan[]) || [])
        } catch (err: any) {
            console.error('Failed to fetch plans:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [activeOnly])

    useEffect(() => {
        fetchPlans()
    }, [fetchPlans])

    return { plans, loading, error, refetch: fetchPlans }
}

export function useCreatePlan() {
    const [loading, setLoading] = useState(false)

    const createPlan = async (planData: Partial<SubscriptionPlan>) => {
        setLoading(true)

        try {
            const { error } = await (supabase as any)
                .from('subscription_plans')
                .insert({
                    ...planData,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })

            if (error) throw error
            return { success: true }
        } catch (err: any) {
            return { success: false, error: err.message }
        } finally {
            setLoading(false)
        }
    }

    return { createPlan, loading }
}

export function useUpdatePlan() {
    const [loading, setLoading] = useState(false)

    const updatePlan = async (planId: number, updates: Partial<SubscriptionPlan>) => {
        setLoading(true)

        try {
            const { error } = await (supabase as any)
                .from('subscription_plans')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', planId)

            if (error) throw error
            return { success: true }
        } catch (err: any) {
            return { success: false, error: err.message }
        } finally {
            setLoading(false)
        }
    }

    return { updatePlan, loading }
}

export function useDeletePlan() {
    const [loading, setLoading] = useState(false)

    const deletePlan = async (planId: number) => {
        setLoading(true)

        try {
            // Check if plan has active subscriptions
            const { count } = await (supabase as any)
                .from('subscriptions')
                .select('id', { count: 'exact', head: true })
                .eq('plan_id', planId)
                .in('status', ['active', 'trial'])

            if (count && count > 0) {
                return {
                    success: false,
                    error: `Cannot delete plan with ${count} active subscriptions. Deactivate the plan instead.`
                }
            }

            const { error } = await (supabase as any)
                .from('subscription_plans')
                .delete()
                .eq('id', planId)

            if (error) throw error
            return { success: true }
        } catch (err: any) {
            return { success: false, error: err.message }
        } finally {
            setLoading(false)
        }
    }

    return { deletePlan, loading }
}

export function usePlanSubscriberCounts() {
    const [counts, setCounts] = useState<Record<number, number>>({})
    const [loading, setLoading] = useState(true)

    const fetchCounts = useCallback(async () => {
        setLoading(true)
        try {
            const { data } = await (supabase as any)
                .from('subscriptions')
                .select('plan_id')
                .in('status', ['active', 'trial'])

            if (data) {
                const countMap: Record<number, number> = {}
                data.forEach((sub: any) => {
                    countMap[sub.plan_id] = (countMap[sub.plan_id] || 0) + 1
                })
                setCounts(countMap)
            }
        } catch (err) {
            console.error('Failed to fetch subscriber counts:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchCounts()
    }, [fetchCounts])

    return { counts, loading, refetch: fetchCounts }
}
