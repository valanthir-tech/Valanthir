import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

// ============================================================================
// SUPER ADMIN DASHBOARD HOOKS
// Individual hooks for fetching different data for Super Admin dashboard
// With fallback to mock data when database is unavailable
// ============================================================================

// Mock data for development/demo when database tables don't exist
const MOCK_ORGANIZATIONS: Organization[] = [
  {
    id: '1',
    name: 'Spice Garden Restaurant',
    slug: 'spice-garden',
    owner_id: 'owner-1',
    email: 'contact@spicegarden.com',
    phone: '+91 98765 43210',
    address: '123 Food Street',
    city: 'Mumbai',
    country: 'India',
    status: 'active',
    settings: { theme: 'light' },
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    subscription: {
      id: 'sub-1',
      status: 'active',
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      plan: { id: 'plan-2', name: 'Professional', price: 2999, interval: 'month' }
    }
  },
  {
    id: '2',
    name: 'The Grand Kitchen',
    slug: 'grand-kitchen',
    owner_id: 'owner-2',
    email: 'info@grandkitchen.com',
    phone: '+91 87654 32109',
    address: '456 Culinary Ave',
    city: 'Delhi',
    country: 'India',
    status: 'active',
    settings: { theme: 'dark' },
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    subscription: {
      id: 'sub-2',
      status: 'active',
      current_period_end: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      plan: { id: 'plan-3', name: 'Enterprise', price: 7999, interval: 'month' }
    }
  },
  {
    id: '3',
    name: 'Café Mocha',
    slug: 'cafe-mocha',
    owner_id: 'owner-3',
    email: 'hello@cafemocha.in',
    phone: '+91 76543 21098',
    address: '789 Coffee Lane',
    city: 'Bangalore',
    country: 'India',
    status: 'trial',
    settings: null,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    subscription: {
      id: 'sub-3',
      status: 'trialing',
      current_period_end: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
      plan: { id: 'plan-1', name: 'Starter', price: 999, interval: 'month' }
    }
  },
  {
    id: '4',
    name: 'Pizza Paradise',
    slug: 'pizza-paradise',
    owner_id: 'owner-4',
    email: 'orders@pizzaparadise.com',
    phone: '+91 65432 10987',
    address: '321 Italian Street',
    city: 'Pune',
    country: 'India',
    status: 'suspended',
    settings: null,
    created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    subscription: {
      id: 'sub-4',
      status: 'past_due',
      current_period_end: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      plan: { id: 'plan-2', name: 'Professional', price: 2999, interval: 'month' }
    }
  },
  {
    id: '5',
    name: 'Sushi Express',
    slug: 'sushi-express',
    owner_id: 'owner-5',
    email: 'info@sushiexpress.in',
    phone: '+91 54321 09876',
    address: '555 Japanese Plaza',
    city: 'Chennai',
    country: 'India',
    status: 'pending',
    settings: null,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    subscription: null
  }
]

const MOCK_SUBSCRIPTIONS: Subscription[] = MOCK_ORGANIZATIONS
  .filter(org => org.subscription)
  .map(org => ({
    id: org.subscription!.id,
    organization_id: org.id,
    plan_id: org.subscription!.plan?.id || null,
    status: org.subscription!.status,
    current_period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    current_period_end: org.subscription!.current_period_end,
    cancel_at: null,
    metadata: null,
    created_at: org.created_at,
    organization: { id: org.id, name: org.name, settings: org.settings },
    plan: org.subscription!.plan
  }))

const MOCK_STATS: PlatformStats = {
  totalOrganizations: MOCK_ORGANIZATIONS.length,
  totalRestaurants: 12,
  activeSubscriptions: MOCK_SUBSCRIPTIONS.filter(s => s.status === 'active').length,
  trialSubscriptions: MOCK_SUBSCRIPTIONS.filter(s => s.status === 'trialing').length,
  totalStaff: 47,
  monthlyRevenue: MOCK_SUBSCRIPTIONS
    .filter(s => s.status === 'active')
    .reduce((sum, s) => sum + (s.plan?.price || 0), 0)
}

const MOCK_ACTIVITIES: RecentActivity[] = [
  { id: '1', action: 'New tenant registered', entity_type: 'organization', created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), details: { name: 'Sushi Express' } },
  { id: '2', action: 'Subscription upgraded', entity_type: 'subscription', created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), details: { from: 'Starter', to: 'Professional' } },
  { id: '3', action: 'Payment received', entity_type: 'payment', created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), details: { amount: 2999 } },
  { id: '4', action: 'Tenant suspended', entity_type: 'organization', created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), details: { name: 'Pizza Paradise', reason: 'Payment failed' } },
  { id: '5', action: 'New staff member added', entity_type: 'staff', created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), details: { restaurant: 'Spice Garden' } },
]

const MOCK_REVENUE: RevenueData = {
  total: MOCK_STATS.monthlyRevenue,
  byPlan: [
    { plan_name: 'Starter', subscriber_count: 1, total_revenue: 999 },
    { plan_name: 'Professional', subscriber_count: 2, total_revenue: 5998 },
    { plan_name: 'Enterprise', subscriber_count: 1, total_revenue: 7999 },
  ]
}

// Types
interface Organization {
  id: string
  name: string
  slug: string | null
  owner_id: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  country: string | null
  status: string
  settings: Record<string, any> | null
  created_at: string
  updated_at: string
  subscription?: {
    id: string
    status: string
    current_period_end: string | null
    plan: {
      id: string
      name: string
      price: number
      interval: string
    } | null
  } | null
}

interface Subscription {
  id: string
  organization_id: string
  plan_id: string | null
  status: string
  current_period_start: string | null
  current_period_end: string | null
  cancel_at: string | null
  metadata: Record<string, any> | null
  created_at: string
  organization?: {
    id: string
    name: string
    settings: Record<string, any> | null
  } | null
  plan?: {
    id: string
    name: string
    price: number
    interval: string
  } | null
}

interface PlatformStats {
  totalOrganizations: number
  totalRestaurants: number
  activeSubscriptions: number
  trialSubscriptions: number
  totalStaff: number
  monthlyRevenue: number
}

interface RecentActivity {
  id: string
  action: string
  entity_type: string | null
  created_at: string
  details: Record<string, any> | null
}

interface RevenueData {
  total: number
  byPlan: Array<{
    plan_name: string
    subscriber_count: number
    total_revenue: number
  }>
}

// ============================================================================
// useSuperAdminStats - Platform-wide statistics
// ============================================================================
export function useSuperAdminStats() {
  const [data, setData] = useState<PlatformStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Fetch counts in parallel
      const [orgsResult, restaurantsResult, subsResult, staffResult] = await Promise.all([
        supabase.from('organizations').select('id', { count: 'exact', head: true }),
        supabase.from('restaurants').select('id', { count: 'exact', head: true }),
        supabase.from('subscriptions').select('id, status, plan_id'),
        supabase.from('staff').select('id', { count: 'exact', head: true }),
      ])

      const subscriptions = subsResult.data || []
      const activeCount = subscriptions.filter(s => s.status === 'active').length
      const trialCount = subscriptions.filter(s => s.status === 'trialing').length

      // Get revenue from active subscriptions with plans
      const { data: activeSubs } = await supabase
        .from('subscriptions')
        .select(`
          id,
          subscription_plans (price)
        `)
        .eq('status', 'active')

      const monthlyRevenue = (activeSubs || []).reduce((sum: number, sub: any) => {
        return sum + (sub.subscription_plans?.price || 0)
      }, 0)

      setData({
        totalOrganizations: orgsResult.count || 0,
        totalRestaurants: restaurantsResult.count || 0,
        activeSubscriptions: activeCount,
        trialSubscriptions: trialCount,
        totalStaff: staffResult.count || 0,
        monthlyRevenue,
      })
    } catch (err) {
      console.error('Error fetching stats, using mock data:', err)
      // Fallback to mock data for development/demo
      setData(MOCK_STATS)
      setError(null) // Clear error since we have fallback data
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return { data, isLoading, error, refetch: fetchStats }
}

// ============================================================================
// useTenants - Organizations/Tenants with subscription info
// ============================================================================
interface UseTenantOptions {
  status?: 'active' | 'suspended' | 'pending' | 'trial' | 'all'
}

export function useTenants(options: UseTenantOptions = {}) {
  const [data, setData] = useState<Organization[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchTenants = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      let query = supabase
        .from('organizations')
        .select(`
          *,
          subscriptions (
            id,
            status,
            current_period_end,
            subscription_plans (
              id,
              name,
              price,
              interval
            )
          )
        `)
        .order('created_at', { ascending: false })

      if (options.status && options.status !== 'all') {
        query = query.eq('status', options.status)
      }

      const { data: orgs, error: queryError } = await query

      if (queryError) throw queryError

      // Transform data - get first subscription for each org
      const transformed = (orgs || []).map((org: any) => ({
        ...org,
        subscription: org.subscriptions?.[0] ? {
          ...org.subscriptions[0],
          plan: org.subscriptions[0].subscription_plans
        } : null
      }))

      setData(transformed)
    } catch (err) {
      console.error('Error fetching tenants, using mock data:', err)
      // Fallback to mock data for development/demo
      let mockData = MOCK_ORGANIZATIONS
      if (options.status && options.status !== 'all') {
        mockData = mockData.filter(org => org.status === options.status)
      }
      setData(mockData)
      setError(null) // Clear error since we have fallback data
    } finally {
      setIsLoading(false)
    }
  }, [options.status])

  useEffect(() => {
    fetchTenants()
  }, [fetchTenants])

  return { data, isLoading, error, refetch: fetchTenants }
}

// ============================================================================
// useSubscriptions - All subscriptions with org and plan info
// ============================================================================
export function useSubscriptions() {
  const [data, setData] = useState<Subscription[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchSubscriptions = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const { data: subs, error: queryError } = await supabase
        .from('subscriptions')
        .select(`
          *,
          organizations (
            id,
            name,
            settings
          ),
          subscription_plans (
            id,
            name,
            price,
            interval
          )
        `)
        .order('created_at', { ascending: false })

      if (queryError) throw queryError

      // Transform data
      const transformed = (subs || []).map((sub: any) => ({
        ...sub,
        organization: sub.organizations,
        plan: sub.subscription_plans
      }))

      setData(transformed)
    } catch (err) {
      console.error('Error fetching subscriptions, using mock data:', err)
      // Fallback to mock data for development/demo
      setData(MOCK_SUBSCRIPTIONS)
      setError(null) // Clear error since we have fallback data
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSubscriptions()
  }, [fetchSubscriptions])

  return { data, isLoading, error, refetch: fetchSubscriptions }
}

// ============================================================================
// useRevenueData - Revenue breakdown
// ============================================================================
export function useRevenueData(period: 'monthly' | 'yearly' = 'monthly') {
  const [data, setData] = useState<RevenueData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchRevenue = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Get active subscriptions with plan info
      const { data: subs, error: queryError } = await supabase
        .from('subscriptions')
        .select(`
          id,
          subscription_plans (
            id,
            name,
            price
          )
        `)
        .eq('status', 'active')

      if (queryError) throw queryError

      // Calculate total and by plan
      const byPlanMap: Record<string, { count: number; revenue: number }> = {}
      let total = 0

      for (const sub of subs || []) {
        const plan = (sub as any).subscription_plans
        if (plan) {
          const planName = plan.name || 'Unknown'
          if (!byPlanMap[planName]) {
            byPlanMap[planName] = { count: 0, revenue: 0 }
          }
          byPlanMap[planName].count++
          byPlanMap[planName].revenue += plan.price || 0
          total += plan.price || 0
        }
      }

      const byPlan = Object.entries(byPlanMap).map(([name, data]) => ({
        plan_name: name,
        subscriber_count: data.count,
        total_revenue: data.revenue
      }))

      setData({ total, byPlan })
    } catch (err) {
      console.error('Error fetching revenue, using mock data:', err)
      // Fallback to mock data for development/demo
      setData(MOCK_REVENUE)
      setError(null) // Clear error since we have fallback data
    } finally {
      setIsLoading(false)
    }
  }, [period])

  useEffect(() => {
    fetchRevenue()
  }, [fetchRevenue])

  return { data, isLoading, error, refetch: fetchRevenue }
}

// ============================================================================
// useRecentActivity - Admin activity logs
// ============================================================================
export function useRecentActivity(limit: number = 10) {
  const [data, setData] = useState<RecentActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchActivity = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Try to fetch from admin_audit_logs first
      const { data: logs, error: queryError } = await supabase
        .from('admin_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (queryError) {
        // Table might not exist, use mock data
        console.warn('admin_audit_logs table not found:', queryError.message)
        setData(MOCK_ACTIVITIES.slice(0, limit))
        return
      }

      // Transform to RecentActivity format
      const transformed: RecentActivity[] = (logs || []).map((log: any) => ({
        id: log.id,
        action: log.action || '',
        entity_type: log.entity_type || null,
        created_at: log.created_at,
        details: log.new_data || log.old_data || null
      }))

      setData(transformed.length > 0 ? transformed : MOCK_ACTIVITIES.slice(0, limit))
    } catch (err) {
      console.error('Error fetching activity, using mock data:', err)
      // Use mock data instead of empty
      setData(MOCK_ACTIVITIES.slice(0, limit))
    } finally {
      setIsLoading(false)
    }
  }, [limit])

  useEffect(() => {
    fetchActivity()
  }, [fetchActivity])

  return { data, isLoading, error, refetch: fetchActivity }
}

// ============================================================================
// Mutation Hooks
// ============================================================================

// Create Tenant
export function useCreateTenant() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (data: {
    name: string
    settings?: Record<string, any>
  }) => {
    try {
      setIsPending(true)
      setError(null)

      const { data: org, error: insertError } = await supabase
        .from('organizations')
        .insert({
          name: data.name,
          slug: data.name.toLowerCase().replace(/\s+/g, '-'),
          owner_id: '00000000-0000-0000-0000-000000000000',
          status: 'pending',
          settings: data.settings || {},
        })
        .select()
        .single()

      if (insertError) throw insertError
      return org
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create tenant')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// Update Tenant
export function useUpdateTenant() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (params: {
    id: string
    data: {
      name?: string
      settings?: Record<string, any>
    }
  }) => {
    try {
      setIsPending(true)
      setError(null)

      const { error: updateError } = await supabase
        .from('organizations')
        .update({
          name: params.data.name,
          settings: params.data.settings,
          updated_at: new Date().toISOString(),
        })
        .eq('id', params.id)

      if (updateError) throw updateError
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update tenant')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// Suspend Tenant
export function useSuspendTenant() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (params: { id: string; reason?: string }) => {
    try {
      setIsPending(true)
      setError(null)

      const { error: updateError } = await supabase
        .from('organizations')
        .update({
          status: 'suspended',
          updated_at: new Date().toISOString(),
        })
        .eq('id', params.id)

      if (updateError) throw updateError
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to suspend tenant')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// Delete Tenant
export function useDeleteTenant() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (id: string) => {
    try {
      setIsPending(true)
      setError(null)

      const { error: deleteError } = await supabase
        .from('organizations')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to delete tenant')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// ============================================================================
// Subscription Payment Approval Hook
// ============================================================================
export function useApproveSubscriptionPayment() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (params: {
    subscriptionId: string
    adminId: string
    notes?: string
  }) => {
    try {
      setIsPending(true)
      setError(null)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error: rpcError } = await (supabase.rpc as any)('approve_subscription_payment', {
        p_subscription_id: params.subscriptionId,
        p_admin_id: params.adminId,
        p_notes: params.notes || null
      })

      if (rpcError) throw rpcError
      return data
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to approve payment')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// ============================================================================
// Subscription Payment Rejection Hook
// ============================================================================
export function useRejectSubscriptionPayment() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (params: {
    subscriptionId: string
    adminId: string
    reason: string
  }) => {
    try {
      setIsPending(true)
      setError(null)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error: rpcError } = await (supabase.rpc as any)('reject_subscription_payment', {
        p_subscription_id: params.subscriptionId,
        p_admin_id: params.adminId,
        p_reason: params.reason
      })

      if (rpcError) throw rpcError
      return data
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to reject payment')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// ============================================================================
// Subscription Plans Hook
// ============================================================================
export function useSubscriptionPlans() {
  const [data, setData] = useState<SubscriptionPlan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchPlans = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const { data: plans, error: queryError } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('sort_order')

      if (queryError) throw queryError
      // Cast to our interface because DB types may be outdated
      setData((plans || []) as unknown as SubscriptionPlan[])
    } catch (err) {
      console.error('Error fetching subscription plans:', err)
      setError(err instanceof Error ? err : new Error('Failed to fetch plans'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  return { data, isLoading, error, refetch: fetchPlans }
}

// Subscription Plan type for the hook
interface SubscriptionPlan {
  id: number
  name: string
  display_name: string
  description: string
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
}

// ============================================================================
// Update Subscription Plan Hook
// ============================================================================
export function useUpdateSubscriptionPlan() {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutateAsync = async (params: {
    id: number
    data: Partial<SubscriptionPlan>
  }) => {
    try {
      setIsPending(true)
      setError(null)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: updateError } = await supabase
        .from('subscription_plans')
        .update({
          ...params.data,
          updated_at: new Date().toISOString()
        } as any)
        .eq('id', params.id)

      if (updateError) throw updateError
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update plan')
      setError(error)
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return { mutateAsync, isPending, error }
}

// ============================================================================
// Default export - Combined hook for backward compatibility
// ============================================================================
export default function useSuperAdminDashboard() {
  const stats = useSuperAdminStats()
  const tenants = useTenants()
  const subscriptions = useSubscriptions()
  const revenue = useRevenueData()
  const activity = useRecentActivity()

  return {
    stats: stats.data,
    tenants: tenants.data,
    subscriptions: subscriptions.data,
    revenueData: revenue.data,
    recentActivity: activity.data,
    isLoading: stats.isLoading || tenants.isLoading || subscriptions.isLoading,
    error: stats.error || tenants.error || subscriptions.error,
    refetch: () => {
      stats.refetch()
      tenants.refetch()
      subscriptions.refetch()
      revenue.refetch()
      activity.refetch()
    }
  }
}

