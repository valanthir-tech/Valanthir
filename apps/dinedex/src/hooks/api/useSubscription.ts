import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { useSupabaseAuth } from '../../contexts/SupabaseAuthContext'

export interface SubscriptionPlan {
  id: number
  name: string
  display_name: string
  description: string | null
  price_monthly: number
  price_bimonthly: number | null
  price_yearly: number
  currency: string
  trial_days: number | null
  max_staff_per_restaurant: number
  max_menu_items: number
  max_orders_per_month: number
  max_restaurants: number
  max_categories: number | null
  max_tables: number | null
  insights_level: string | null
  dine_link_access: boolean | null
  domain_routing_available: boolean | null
  domain_routing_fee: number | null
  data_retention_days: number
  data_access_grace_days: number | null
  billing_period_days: number | null
  monthly_report_email: boolean | null
  is_unlimited: boolean | null
  features: unknown
}

export interface Subscription {
  id: string
  restaurant_id: string | null
  plan_id: number
  status: 'trial' | 'active' | 'pending_payment' | 'pending_approval' | 'expired' | 'payment_rejected' | 'data_access_expired' | 'cancelled'
  billing_cycle: string
  current_period_start: string
  current_period_end: string
  trial_ends_at: string | null
  data_access_expires_at: string | null
  auto_renew: boolean
  payment_method: string | null
  payment_proof_url: string | null
  transaction_id: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
  plan?: SubscriptionPlan
  metadata?: Record<string, unknown>
}

export interface SubscriptionHistory {
  id: string
  plan_name: string
  purchase_date: string
  expiry_date: string
  payment_method: string
  amount: number
  currency: string
  status: string
  remarks?: string
}

export interface Usage {
  members: { current: number; limit: number }
  tables: { current: number; limit: number }
  customers: { current: number; limit: number }
  dishes: { current: number; limit: number }
  addons: { current: number; limit: number }
  spaces: { current: number; limit: number }
}

export interface PaymentQRCodes {
  esewa_qr_url: string | null
  esewa_id: string | null
  esewa_name: string | null
  bank_qr_url: string | null
  bank_name: string | null
  bank_account_number: string | null
  bank_account_name: string | null
  bank_branch: string | null
}

export function useSubscription() {
  const { currentRestaurant } = useSupabaseAuth()
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null)
  const [subscriptionHistory, setSubscriptionHistory] = useState<SubscriptionHistory[]>([])
  const [paymentQRCodes, setPaymentQRCodes] = useState<PaymentQRCodes>({
    esewa_qr_url: null,
    esewa_id: null,
    esewa_name: null,
    bank_qr_url: null,
    bank_name: null,
    bank_account_number: null,
    bank_account_name: null,
    bank_branch: null
  })
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([])
  const [usage, setUsage] = useState<Usage>({
    members: { current: 0, limit: 10 },
    tables: { current: 0, limit: 20 },
    customers: { current: 0, limit: 100 },
    dishes: { current: 0, limit: 100 },
    addons: { current: 0, limit: 50 },
    spaces: { current: 0, limit: 5 }
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // Fetch payment QR codes from platform_settings
  const fetchPaymentQRCodes = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('key, value')
        .in('key', ['payment_esewa', 'payment_bank'])

      if (error) {
        console.error('Error fetching payment settings:', error)
        return
      }

      if (data) {
        const esewaSettings = data.find(s => s.key === 'payment_esewa')?.value as Record<string, string> | null
        const bankSettings = data.find(s => s.key === 'payment_bank')?.value as Record<string, string> | null

        setPaymentQRCodes({
          esewa_qr_url: esewaSettings?.qr_url || null,
          esewa_id: esewaSettings?.esewa_id || null,
          esewa_name: esewaSettings?.name || null,
          bank_qr_url: bankSettings?.qr_url || null,
          bank_name: bankSettings?.bank_name || null,
          bank_account_number: bankSettings?.account_number || null,
          bank_account_name: bankSettings?.account_name || null,
          bank_branch: bankSettings?.branch || null
        })
      }
    } catch (err) {
      console.error('Error fetching payment QR codes:', err)
    }
  }, [])

  // Fetch available subscription plans
  const fetchAvailablePlans = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (error) {
        console.error('Error fetching plans:', error)
        return
      }

      if (data) {
        setAvailablePlans(data as SubscriptionPlan[])
      }
    } catch (err) {
      console.error('Error fetching plans:', err)
    }
  }, [])

  const fetchSubscription = useCallback(async () => {
    if (!currentRestaurant?.id) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Fetch current active subscription with plan details
      const { data: subscriptionData, error: subscriptionError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('restaurant_id', currentRestaurant.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (subscriptionError) {
        console.error('Error fetching subscription:', subscriptionError)
      }

      if (subscriptionData) {
        // Fetch plan details separately
        const { data: planData } = await supabase
          .from('subscription_plans')
          .select('*')
          .eq('id', subscriptionData.plan_id)
          .single()

        const fullSubscription: Subscription = {
          ...subscriptionData,
          restaurant_id: subscriptionData.restaurant_id,
          status: subscriptionData.status as Subscription['status'],
          plan: planData as SubscriptionPlan | undefined
        }

        setCurrentSubscription(fullSubscription)

        // Set limits from plan
        if (planData) {
          setUsage(prev => ({
            members: { ...prev.members, limit: planData.max_staff_per_restaurant || 10 },
            tables: { ...prev.tables, limit: 50 }, // Tables not in plan, use default
            customers: { ...prev.customers, limit: 500 }, // Customers not in plan, use default
            dishes: { ...prev.dishes, limit: planData.max_menu_items || 100 },
            addons: { ...prev.addons, limit: 50 }, // Addons not in plan, use default
            spaces: { ...prev.spaces, limit: 10 } // Spaces not in plan, use default
          }))
        }
      }

      // Fetch subscription history
      const { data: historyData, error: historyError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('restaurant_id', currentRestaurant.id)
        .order('created_at', { ascending: false })

      if (historyError) {
        console.error('Error fetching subscription history:', historyError)
      }

      if (historyData && historyData.length > 0) {
        // Get all plan IDs
        const planIds = [...new Set(historyData.map(sub => sub.plan_id))]

        // Fetch all plans at once
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('*')
          .in('id', planIds)

        const plansMap = new Map(plansData?.map(p => [p.id, p]) || [])

        const formattedHistory: SubscriptionHistory[] = historyData.map(sub => {
          const plan = plansMap.get(sub.plan_id)
          return {
            id: sub.id,
            plan_name: plan?.display_name || plan?.name || 'Unknown Plan',
            purchase_date: sub.current_period_start,
            expiry_date: sub.current_period_end,
            payment_method: sub.payment_method || 'Card',
            amount: sub.billing_cycle === 'yearly' ? (plan?.price_yearly || 0) : (plan?.price_monthly || 0),
            currency: plan?.currency || 'PKR',
            status: sub.status,
            remarks: ''
          }
        })
        setSubscriptionHistory(formattedHistory)
      }

      // Fetch usage counts
      await fetchUsageCounts()

    } catch (err) {
      console.error('Error in useSubscription:', err)
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }, [currentRestaurant?.id])

  const fetchUsageCounts = async () => {
    if (!currentRestaurant?.id) return

    try {
      // Fetch counts in parallel
      const [
        { count: staffCount },
        { count: tablesCount },
        { count: customersCount },
        { count: menuItemsCount },
        { count: spacesCount }
      ] = await Promise.all([
        supabase.from('staff').select('*', { count: 'exact', head: true }).eq('restaurant_id', currentRestaurant.id),
        supabase.from('tables').select('*', { count: 'exact', head: true }).eq('restaurant_id', currentRestaurant.id),
        supabase.from('customers').select('*', { count: 'exact', head: true }).eq('restaurant_id', currentRestaurant.id),
        supabase.from('menu_items').select('*', { count: 'exact', head: true }).eq('restaurant_id', currentRestaurant.id),
        supabase.from('spaces').select('*', { count: 'exact', head: true }).eq('restaurant_id', currentRestaurant.id)
      ])

      // For addons, count from menu_item_addons or a separate table
      // Using a default count for now as addons table structure may vary
      const addonsCount = 0

      setUsage(prev => ({
        members: { ...prev.members, current: staffCount || 0 },
        tables: { ...prev.tables, current: tablesCount || 0 },
        customers: { ...prev.customers, current: customersCount || 0 },
        dishes: { ...prev.dishes, current: menuItemsCount || 0 },
        addons: { ...prev.addons, current: addonsCount || 0 },
        spaces: { ...prev.spaces, current: spacesCount || 0 }
      }))
    } catch (err) {
      console.error('Error fetching usage counts:', err)
    }
  }

  useEffect(() => {
    if (currentRestaurant) {
      fetchSubscription()
    }
    // Fetch payment QR codes and plans regardless of restaurant
    fetchPaymentQRCodes()
    fetchAvailablePlans()
  }, [currentRestaurant, fetchSubscription, fetchPaymentQRCodes, fetchAvailablePlans])

  const getDaysRemaining = () => {
    if (!currentSubscription?.current_period_end) return 0
    const endDate = new Date(currentSubscription.current_period_end)
    const today = new Date()
    const diffTime = endDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  const getCurrentPlan = () => {
    if (!currentSubscription) {
      return {
        name: 'Free Plan',
        type: 'Basic',
        startDate: '-',
        expiryDate: '-',
        daysRemaining: 0,
        status: 'inactive' as const
      }
    }

    return {
      name: currentSubscription.plan?.display_name || currentSubscription.plan?.name || 'Premium Plan',
      type: currentSubscription.billing_cycle === 'yearly' ? 'Annual' : currentSubscription.billing_cycle === 'bimonthly' ? 'Bi-Monthly' : 'Monthly',
      startDate: new Date(currentSubscription.current_period_start).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      expiryDate: new Date(currentSubscription.current_period_end).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      daysRemaining: getDaysRemaining(),
      status: currentSubscription.status,
      rejectionReason: currentSubscription.rejection_reason,
      trialEndsAt: currentSubscription.trial_ends_at,
      dataAccessExpiresAt: currentSubscription.data_access_expires_at
    }
  }

  // Submit payment with proof for pending subscription
  const submitPayment = useCallback(async (
    planId: number,
    billingCycle: 'monthly' | 'bimonthly' | 'yearly',
    paymentMethod: string,
    paymentProofUrl: string,
    transactionId?: string
  ) => {
    if (!currentRestaurant?.id) {
      throw new Error('No restaurant found')
    }

    try {
      // Get the plan details for billing period
      const { data: planData } = await supabase
        .from('subscription_plans')
        .select('billing_period_days, price_monthly, price_bimonthly, price_yearly')
        .eq('id', planId)
        .single()

      // Calculate period dates based on billing cycle
      const startDate = new Date()
      const endDate = new Date()
      let amount = 0

      if (billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1)
        amount = planData?.price_yearly || 0
      } else if (billingCycle === 'bimonthly') {
        endDate.setDate(endDate.getDate() + (planData?.billing_period_days || 60))
        amount = planData?.price_bimonthly || 0
      } else {
        endDate.setMonth(endDate.getMonth() + 1)
        amount = planData?.price_monthly || 0
      }

      // Create or update subscription with pending_approval status
      const { data: subscriptionData, error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert({
          restaurant_id: currentRestaurant.id,
          plan_id: planId,
          status: 'pending_approval',
          billing_cycle: billingCycle,
          current_period_start: startDate.toISOString(),
          current_period_end: endDate.toISOString(),
          payment_method: paymentMethod,
          payment_proof_url: paymentProofUrl || null,
          transaction_id: transactionId || null,
          auto_renew: false,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'restaurant_id',
          ignoreDuplicates: false
        })
        .select()
        .single()

      if (subscriptionError) throw subscriptionError

      // Create payment record in subscription_payments table
      if (subscriptionData) {
        const { error: paymentError } = await supabase
          .from('subscription_payments')
          .insert({
            subscription_id: subscriptionData.id,
            restaurant_id: currentRestaurant.id,
            plan_id: planId,
            amount: amount,
            currency: 'NPR',
            payment_method: paymentMethod,
            transaction_id: transactionId || null,
            payment_proof_url: paymentProofUrl || null,
            status: 'pending',
            billing_period_start: startDate.toISOString(),
            billing_period_end: endDate.toISOString()
          })

        if (paymentError) {
          console.error('Error creating payment record:', paymentError)
          // Don't throw - subscription was created, payment record is supplementary
        }
      }

      await fetchSubscription()
      return { success: true, data: subscriptionData }
    } catch (err) {
      console.error('Error submitting payment:', err)
      throw err
    }
  }, [currentRestaurant?.id, fetchSubscription])

  // Check if user can access features (trial or active subscription)
  const canAccessFeatures = useCallback(() => {
    if (!currentSubscription) return false

    const accessibleStatuses = ['trial', 'active', 'pending_payment', 'expired']
    if (!accessibleStatuses.includes(currentSubscription.status)) return false

    // If expired, check data access expiry
    if (currentSubscription.status === 'expired' && currentSubscription.data_access_expires_at) {
      return new Date(currentSubscription.data_access_expires_at) > new Date()
    }

    return true
  }, [currentSubscription])

  // Get subscription limits
  const getSubscriptionLimits = useCallback(() => {
    const defaults = {
      maxMenuItems: 50,
      maxCategories: 10,
      maxTables: 15,
      maxStaff: 10,
      dineLinkAccess: false,
      insightsLevel: 'limited'
    }

    if (!currentSubscription?.plan) return defaults

    const plan = currentSubscription.plan
    return {
      maxMenuItems: plan.max_menu_items === -1 ? Infinity : plan.max_menu_items,
      maxCategories: plan.max_categories === -1 ? Infinity : plan.max_categories,
      maxTables: plan.max_tables === -1 ? Infinity : plan.max_tables,
      maxStaff: plan.max_staff_per_restaurant === -1 ? Infinity : plan.max_staff_per_restaurant,
      dineLinkAccess: plan.dine_link_access,
      insightsLevel: plan.insights_level
    }
  }, [currentSubscription])

  return {
    currentSubscription,
    subscriptionHistory,
    usage,
    currentPlan: getCurrentPlan(),
    daysRemaining: getDaysRemaining(),
    paymentQRCodes,
    availablePlans,
    isLoading,
    error,
    refetch: fetchSubscription,
    submitPayment,
    canAccessFeatures,
    getSubscriptionLimits
  }
}

