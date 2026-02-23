import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

// ============================================================================
// Types
// ============================================================================

export interface SubscriptionPlan {
    id: number
    name: string
    display_name: string
    description: string | null
    price_monthly: number
    price_bimonthly?: number
    price_yearly: number
    currency: string
    trial_days: number
    // Resource Limits
    max_tables: number
    max_spaces: number
    max_staff_per_restaurant: number
    max_menu_items: number
    max_categories: number
    max_addons: number
    max_customers: number
    max_orders_per_month: number
    // Features
    dine_link_access: boolean
    insights_level: 'limited' | 'full' | 'advanced'
    data_retention_days: number
    custom_branding: boolean
    api_access: boolean
    // Legacy fields (for backwards compatibility)
    domain_routing_available?: boolean
    domain_routing_fee?: number
    data_access_grace_days?: number
    billing_period_days?: number
    monthly_report_email?: boolean
    is_unlimited?: boolean
    features?: string[]
    // Meta
    is_active: boolean
    sort_order: number
    created_at: string
    updated_at: string
}

export interface PlanFormData {
    name: string
    display_name: string
    description: string
    price_monthly: number
    price_bimonthly: number
    price_yearly: number
    currency: string
    trial_days: number
    is_active: boolean
    // Resource Limits
    max_tables: number
    max_spaces: number
    max_staff_per_restaurant: number
    max_menu_items: number
    max_categories: number
    max_addons: number
    max_customers: number
    max_orders_per_month: number
    // Features
    dine_link_access: boolean
    insights_level: 'limited' | 'full' | 'advanced'
    data_retention_days: number
    custom_branding: boolean
    api_access: boolean
}

export const DEFAULT_PLAN_VALUES: PlanFormData = {
    name: '',
    display_name: '',
    description: '',
    price_monthly: 0,
    price_bimonthly: 0,
    price_yearly: 0,
    currency: 'NPR',
    trial_days: 14,
    is_active: false,
    max_tables: 10,
    max_spaces: 2,
    max_staff_per_restaurant: 2,
    max_menu_items: 50,
    max_categories: 5,
    max_addons: 5,
    max_customers: 10,
    max_orders_per_month: 100,
    dine_link_access: false,
    insights_level: 'limited',
    data_retention_days: 15,
    custom_branding: false,
    api_access: false
}

export const DEFAULT_PLANS: Omit<SubscriptionPlan, 'id' | 'created_at' | 'updated_at'>[] = [
    {
        name: 'free',
        display_name: 'Free Plan',
        description: 'Perfect for trying out DineDex',
        price_monthly: 0,
        price_yearly: 0,
        currency: 'NPR',
        trial_days: 0,
        is_active: true,
        sort_order: 1,
        max_tables: 10,
        max_spaces: 2,
        max_staff_per_restaurant: 2,
        max_menu_items: 50,
        max_categories: 5,
        max_addons: 5,
        max_customers: 10,
        max_orders_per_month: 100,
        dine_link_access: false,
        insights_level: 'limited',
        data_retention_days: 15,
        custom_branding: false,
        api_access: false
    },
    {
        name: 'starter',
        display_name: 'Starter',
        description: 'Great for small restaurants getting started',
        price_monthly: 2500,
        price_yearly: 25000,
        currency: 'NPR',
        trial_days: 14,
        is_active: true,
        sort_order: 2,
        max_tables: 20,
        max_spaces: 5,
        max_staff_per_restaurant: 5,
        max_menu_items: 200,
        max_categories: 15,
        max_addons: 25,
        max_customers: 100,
        max_orders_per_month: 500,
        dine_link_access: true,
        insights_level: 'full',
        data_retention_days: 30,
        custom_branding: false,
        api_access: false
    },
    {
        name: 'premium',
        display_name: 'Premium',
        description: 'For growing restaurants with more needs',
        price_monthly: 7500,
        price_yearly: 75000,
        currency: 'NPR',
        trial_days: 14,
        is_active: true,
        sort_order: 3,
        max_tables: 50,
        max_spaces: 10,
        max_staff_per_restaurant: 25,
        max_menu_items: 1000,
        max_categories: 50,
        max_addons: 100,
        max_customers: 500,
        max_orders_per_month: -1, // unlimited
        dine_link_access: true,
        insights_level: 'advanced',
        data_retention_days: 90,
        custom_branding: true,
        api_access: false
    },
    {
        name: 'platinum',
        display_name: 'Platinum',
        description: 'Enterprise-grade for large operations',
        price_monthly: 15000,
        price_yearly: 150000,
        currency: 'NPR',
        trial_days: 14,
        is_active: true,
        sort_order: 4,
        max_tables: -1, // unlimited
        max_spaces: -1, // unlimited
        max_staff_per_restaurant: -1, // unlimited
        max_menu_items: -1, // unlimited
        max_categories: -1, // unlimited
        max_addons: -1, // unlimited
        max_customers: -1, // unlimited
        max_orders_per_month: -1, // unlimited
        dine_link_access: true,
        insights_level: 'advanced',
        data_retention_days: -1, // unlimited
        custom_branding: true,
        api_access: true
    }
]

interface UsePlansOptions {
    activeOnly?: boolean
}

// ============================================================================
// Main Hook - usePlans
// ============================================================================

export function usePlans(options: UsePlansOptions = {}) {
    const { activeOnly = false } = options

    const [plans, setPlans] = useState<SubscriptionPlan[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPlans = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            let query = supabase
                .from('subscription_plans')
                .select('*')
                .order('price_monthly', { ascending: true })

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

// ============================================================================
// Create Plan Hook
// ============================================================================

export function useCreatePlan() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const createPlan = async (planData: PlanFormData): Promise<{ success: boolean; error?: string; plan?: SubscriptionPlan }> => {
        setLoading(true)
        setError(null)

        try {
            // Get max sort_order
            const { data: existingPlans } = await supabase
                .from('subscription_plans')
                .select('sort_order')
                .order('sort_order', { ascending: false })
                .limit(1)

            const nextSortOrder = existingPlans && existingPlans.length > 0 
                ? (existingPlans[0].sort_order || 0) + 1 
                : 1

            const { data, error: insertError } = await supabase
                .from('subscription_plans')
                .insert({
                    ...planData,
                    sort_order: nextSortOrder,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })
                .select()
                .single()

            if (insertError) throw insertError

            return { success: true, plan: data as SubscriptionPlan }
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to create plan'
            setError(errorMsg)
            return { success: false, error: errorMsg }
        } finally {
            setLoading(false)
        }
    }

    return { createPlan, loading, error }
}

// ============================================================================
// Update Plan Hook
// ============================================================================

export function useUpdatePlan() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const updatePlan = async (planId: number, updates: Partial<PlanFormData>): Promise<{ success: boolean; error?: string }> => {
        setLoading(true)
        setError(null)

        try {
            const { error: updateError } = await supabase
                .from('subscription_plans')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', planId)

            if (updateError) throw updateError

            return { success: true }
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to update plan'
            setError(errorMsg)
            return { success: false, error: errorMsg }
        } finally {
            setLoading(false)
        }
    }

    return { updatePlan, loading, error }
}

// ============================================================================
// Delete Plan Hook
// ============================================================================

export function useDeletePlan() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const deletePlan = async (planId: number): Promise<{ success: boolean; error?: string }> => {
        setLoading(true)
        setError(null)

        try {
            // Check if plan has active subscriptions
            const { count } = await supabase
                .from('subscriptions')
                .select('id', { count: 'exact', head: true })
                .eq('plan_id', planId)
                .in('status', ['active', 'trial'])

            if (count && count > 0) {
                const errorMsg = `Cannot delete plan with ${count} active subscription${count > 1 ? 's' : ''}. Deactivate the plan instead.`
                setError(errorMsg)
                return { success: false, error: errorMsg }
            }

            const { error: deleteError } = await supabase
                .from('subscription_plans')
                .delete()
                .eq('id', planId)

            if (deleteError) throw deleteError

            return { success: true }
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to delete plan'
            setError(errorMsg)
            return { success: false, error: errorMsg }
        } finally {
            setLoading(false)
        }
    }

    return { deletePlan, loading, error }
}

// ============================================================================
// Duplicate Plan Hook
// ============================================================================

export function useDuplicatePlan() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { createPlan } = useCreatePlan()

    const duplicatePlan = async (plan: SubscriptionPlan): Promise<{ success: boolean; error?: string; plan?: SubscriptionPlan }> => {
        setLoading(true)
        setError(null)

        try {
            const duplicateData: PlanFormData = {
                name: `${plan.name}_copy`,
                display_name: `${plan.display_name} (Copy)`,
                description: plan.description || '',
                price_monthly: plan.price_monthly,
                price_yearly: plan.price_yearly,
                currency: plan.currency,
                trial_days: plan.trial_days,
                is_active: false, // Duplicates start as inactive
                max_tables: plan.max_tables,
                max_spaces: plan.max_spaces ?? 2,
                max_staff_per_restaurant: plan.max_staff_per_restaurant,
                max_menu_items: plan.max_menu_items,
                max_categories: plan.max_categories,
                max_addons: plan.max_addons ?? 5,
                max_customers: plan.max_customers ?? 10,
                max_orders_per_month: plan.max_orders_per_month,
                dine_link_access: plan.dine_link_access,
                insights_level: plan.insights_level || 'limited',
                data_retention_days: plan.data_retention_days,
                custom_branding: plan.custom_branding ?? false,
                api_access: plan.api_access ?? false
            }

            const result = await createPlan(duplicateData)
            
            if (!result.success) {
                setError(result.error || 'Failed to duplicate plan')
            }
            
            return result
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to duplicate plan'
            setError(errorMsg)
            return { success: false, error: errorMsg }
        } finally {
            setLoading(false)
        }
    }

    return { duplicatePlan, loading, error }
}

// ============================================================================
// Toggle Plan Status Hook
// ============================================================================

export function useTogglePlanStatus() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const toggleStatus = async (plan: SubscriptionPlan): Promise<{ success: boolean; error?: string }> => {
        setLoading(true)
        setError(null)

        try {
            const { error: updateError } = await supabase
                .from('subscription_plans')
                .update({
                    is_active: !plan.is_active,
                    updated_at: new Date().toISOString()
                })
                .eq('id', plan.id)

            if (updateError) throw updateError

            return { success: true }
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to toggle plan status'
            setError(errorMsg)
            return { success: false, error: errorMsg }
        } finally {
            setLoading(false)
        }
    }

    return { toggleStatus, loading, error }
}

// ============================================================================
// Subscriber Counts Hook
// ============================================================================

export function usePlanSubscriberCounts() {
    const [counts, setCounts] = useState<Record<number, number>>({})
    const [loading, setLoading] = useState(true)

    const fetchCounts = useCallback(async () => {
        setLoading(true)
        try {
            const { data } = await supabase
                .from('subscriptions')
                .select('plan_id')
                .in('status', ['active', 'trial'])

            if (data) {
                const countMap: Record<number, number> = {}
                data.forEach((sub: { plan_id: number }) => {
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

// ============================================================================
// Seed Default Plans (Utility)
// ============================================================================

export async function seedDefaultPlans(): Promise<{ success: boolean; error?: string; created: number }> {
    try {
        // Check existing plans
        const { data: existingPlans } = await supabase
            .from('subscription_plans')
            .select('name')

        const existingNames = new Set((existingPlans || []).map(p => p.name))
        
        // Filter out plans that already exist
        const plansToCreate = DEFAULT_PLANS.filter(p => !existingNames.has(p.name))
        
        if (plansToCreate.length === 0) {
            return { success: true, created: 0 }
        }

        const { error } = await supabase
            .from('subscription_plans')
            .insert(plansToCreate.map(p => ({
                ...p,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })))

        if (error) throw error

        return { success: true, created: plansToCreate.length }
    } catch (err: any) {
        return { success: false, error: err.message, created: 0 }
    }
}
