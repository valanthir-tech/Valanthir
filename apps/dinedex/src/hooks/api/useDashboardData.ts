import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from '../../lib/supabase'
import { useSupabaseAuth } from '../../contexts/SupabaseAuthContext'

export interface CashflowData {
  label: string
  fullDate: string
  moneyIn: number
  moneyOut: number
}

export interface HourlyData {
  hour: string
  label: string
  orders: number
  revenue: number
}

export interface PaymentMethodData {
  method: string
  count: number
  amount: number
}

export interface DashboardStats {
  todayRevenue: number
  yesterdayRevenue: number
  weekRevenue: number
  monthRevenue: number
  revenueGrowth: number
  // Counts
  weekOrdersCount: number
  monthOrdersCount: number
  // Avg Values per period
  todayAvgOrderValue: number
  weekAvgOrderValue: number
  monthAvgOrderValue: number
  // Legacy/General
  avgOrderValue: number


  avgPrepTime: number
  // Breakdowns
  orderStatusCounts: {
    pending: number
    preparing: number
    ready: number
    completed: number
    cancelled: number
    total: number
  }
  serviceTypeRevenue: {
    dineIn: number
    delivery: number
    takeaway: number
  }
  serviceTypeCounts: {
    dineIn: number
    delivery: number
    takeaway: number
  }
}

export function useDashboardData() {
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''

  const [cashflowData, setCashflowData] = useState<CashflowData[]>([])
  const [hourlyData, setHourlyData] = useState<HourlyData[]>([])
  const [paymentMethodData, setPaymentMethodData] = useState<PaymentMethodData[]>([])
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    todayRevenue: 0,
    yesterdayRevenue: 0,
    weekRevenue: 0,
    monthRevenue: 0,
    revenueGrowth: 0,
    todayAvgOrderValue: 0,
    weekAvgOrderValue: 0,
    monthAvgOrderValue: 0,
    weekOrdersCount: 0,
    monthOrdersCount: 0,
    avgOrderValue: 0,
    avgPrepTime: 0,
    orderStatusCounts: {
      pending: 0,
      preparing: 0,
      ready: 0,
      completed: 0,
      cancelled: 0,
      total: 0
    },
    serviceTypeRevenue: {
      dineIn: 0,
      delivery: 0,
      takeaway: 0
    },
    serviceTypeCounts: {
      dineIn: 0,
      delivery: 0,
      takeaway: 0
    }
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // Fetch cashflow data for last 7 days
  const fetchCashflowData = useCallback(async () => {
    if (!restaurantId) return []

    const today = new Date()
    const data: CashflowData[] = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      // Set to start and end of day in local time
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)

      const startStr = startOfDay.toISOString()
      const endStr = endOfDay.toISOString()

      const dayNum = date.getDate().toString().padStart(2, '0')
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })

      // Fetch orders (money in) for this day
      const { data: ordersData } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', startStr)
        .lte('created_at', endStr)
        .in('status', ['completed', 'ready', 'preparing', 'pending'])

      const moneyIn = ordersData?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0

      // Fetch expenses (money out) for this day
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('amount')
        .eq('restaurant_id', restaurantId)
        .gte('expense_date', startStr)
        .lte('expense_date', endStr)

      const moneyOut = expensesData?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0

      data.push({
        label: `${dayName} ${dayNum}`,
        fullDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        moneyIn,
        moneyOut
      })
    }

    return data
  }, [restaurantId])

  // Fetch hourly data for today
  const fetchHourlyData = useCallback(async () => {
    if (!restaurantId) return []

    const today = new Date()
    const dateStr = today.toISOString().split('T')[0]
    const data: HourlyData[] = []

    // Define hour ranges (restaurant hours typically 10am to 11pm)
    const hourRanges = [
      { start: 10, end: 11, label: '10am' },
      { start: 11, end: 12, label: '11am' },
      { start: 12, end: 13, label: '12pm' },
      { start: 13, end: 14, label: '1pm' },
      { start: 14, end: 15, label: '2pm' },
      { start: 15, end: 16, label: '3pm' },
      { start: 16, end: 17, label: '4pm' },
      { start: 17, end: 18, label: '5pm' },
      { start: 18, end: 19, label: '6pm' },
      { start: 19, end: 20, label: '7pm' },
      { start: 20, end: 21, label: '8pm' },
      { start: 21, end: 22, label: '9pm' },
      { start: 22, end: 23, label: '10pm' }
    ]

    for (const range of hourRanges) {
      const startHourDate = new Date(today)
      startHourDate.setHours(range.start, 0, 0, 0)

      const endHourDate = new Date(today)
      endHourDate.setHours(range.end, 0, 0, 0)

      const startStr = startHourDate.toISOString()
      const endStr = endHourDate.toISOString()

      const { data: ordersData, count } = await supabase
        .from('orders')
        .select('total_amount', { count: 'exact' })
        .eq('restaurant_id', restaurantId)
        .gte('created_at', startStr)
        .lt('created_at', endStr)

      const revenue = ordersData?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0

      data.push({
        hour: range.start.toString().padStart(2, '0'),
        label: range.label,
        orders: count || 0,
        revenue
      })
    }

    return data
  }, [restaurantId])

  // Fetch payment method breakdown
  const fetchPaymentMethodData = useCallback(async () => {
    if (!restaurantId) return []

    const today = new Date()
    const dateStr = today.toISOString().split('T')[0]

    // Get payments for today from the payments table
    const startOfDay = new Date(today)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(today)
    endOfDay.setHours(23, 59, 59, 999)

    const { data: paymentsData } = await supabase
      .from('payments')
      .select('payment_method, amount')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())
      .eq('status', 'completed')

    if (!paymentsData) return []

    // Group by payment method
    const methodMap = new Map<string, { count: number; amount: number }>()

    paymentsData.forEach(payment => {
      const method = payment.payment_method || 'cash'
      const existing = methodMap.get(method) || { count: 0, amount: 0 }
      methodMap.set(method, {
        count: existing.count + 1,
        amount: existing.amount + (payment.amount || 0)
      })
    })

    return Array.from(methodMap.entries()).map(([method, data]) => ({
      method: method.charAt(0).toUpperCase() + method.slice(1),
      count: data.count,
      amount: data.amount
    }))
  }, [restaurantId])

  // Fetch dashboard stats
  const fetchDashboardStats = useCallback(async () => {
    if (!restaurantId) return null

    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]

    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    const weekAgo = new Date(today)
    weekAgo.setDate(weekAgo.getDate() - 7)
    const weekAgoStr = weekAgo.toISOString().split('T')[0]

    const monthAgo = new Date(today)
    monthAgo.setDate(monthAgo.getDate() - 30)
    const monthAgoStr = monthAgo.toISOString().split('T')[0]

    // Helper to get ISO range for local date
    const getRange = (d: Date) => {
      const start = new Date(d); start.setHours(0, 0, 0, 0);
      const end = new Date(d); end.setHours(23, 59, 59, 999);
      return { start: start.toISOString(), end: end.toISOString() };
    }

    const todayRange = getRange(today)
    const yesterdayRange = getRange(yesterday)

    // Week: start of 7 days ago to end of today
    const weekStart = new Date(weekAgo); weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(today); weekEnd.setHours(23, 59, 59, 999);

    // Month: start of 30 days ago to end of today
    const monthStart = new Date(monthAgo); monthStart.setHours(0, 0, 0, 0);
    const monthEnd = new Date(today); monthEnd.setHours(23, 59, 59, 999);

    // Last Month (for growth): 60 days ago to 30 days ago
    const lastMonthStart = new Date(today)
    lastMonthStart.setDate(lastMonthStart.getDate() - 60)
    const lastMonthStartRangeVal = new Date(lastMonthStart); lastMonthStartRangeVal.setHours(0, 0, 0, 0);
    const lastMonthEndRangeVal = new Date(monthAgo); lastMonthEndRangeVal.setHours(23, 59, 59, 999); // Up to start of current month period? 
    // Actually Logic in original code: .gte(60 days ago) .lt(30 days ago)
    // So we use strict iso comparison
    const lastMonthStartIso = lastMonthStartRangeVal.toISOString()
    const lastMonthEndIso = monthStart.toISOString() // Start of this month period is exclusive end of previous

    // Fetch today's orders with details for breakdown
    const { data: todayOrdersDetails } = await supabase
      .from('orders')
      .select('status, order_type, total_amount')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', todayRange.start)
      .lte('created_at', todayRange.end)

    const orderStatusCounts = {
      pending: 0,
      preparing: 0,
      ready: 0,
      completed: 0,
      cancelled: 0,
      total: 0
    }

    const serviceTypeRevenue = {
      dineIn: 0,
      delivery: 0,
      takeaway: 0
    }

    const serviceTypeCounts = {
      dineIn: 0,
      delivery: 0,
      takeaway: 0
    }

    let todayRevenue = 0

    if (todayOrdersDetails) {
      orderStatusCounts.total = todayOrdersDetails.length
      todayOrdersDetails.forEach(o => {
        // Status counts
        const status = o.status?.toLowerCase() || ''
        if (status === 'pending') orderStatusCounts.pending++
        else if (status === 'preparing') orderStatusCounts.preparing++
        else if (status === 'ready') orderStatusCounts.ready++
        else if (status === 'completed') orderStatusCounts.completed++
        else if (status === 'cancelled') orderStatusCounts.cancelled++

        // Revenue & Service Breakdown (only for non-cancelled/non-pending typically, or maybe all?)
        // Usually revenue is counted for completed/ready/preparing orders, but maybe not cancelled or pending?
        // Let's stick to the previous logic: revenue for 'completed', 'ready', 'preparing', 'pending'
        if (['completed', 'ready', 'preparing', 'pending'].includes(status)) {
          const amount = o.total_amount || 0
          todayRevenue += amount

          const type = (o.order_type || '').toLowerCase().replace('-', '_')
          if (type === 'dine_in') {
            serviceTypeRevenue.dineIn += amount
            serviceTypeCounts.dineIn++
          } else if (type === 'delivery') {
            serviceTypeRevenue.delivery += amount
            serviceTypeCounts.delivery++
          } else if (type === 'takeaway') {
            serviceTypeRevenue.takeaway += amount
            serviceTypeCounts.takeaway++
          }
        }
      })
    }

    // Fetch yesterday's revenue
    const { data: yesterdayOrders } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', yesterdayRange.start)
      .lte('created_at', yesterdayRange.end)
      .in('status', ['completed', 'ready'])

    const yesterdayRevenue = yesterdayOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0

    // Fetch this week's revenue
    const { data: weekOrders } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', weekStart.toISOString())
      .in('status', ['completed', 'ready'])

    const weekRevenue = weekOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0

    // Fetch this month's revenue
    const { data: monthOrders } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', monthStart.toISOString())
      .in('status', ['completed', 'ready'])

    const monthRevenue = monthOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0

    // Fetch last month's revenue for growth calculation
    const { data: lastMonthOrders } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', lastMonthStartIso)
      .lt('created_at', lastMonthEndIso)
      .in('status', ['completed', 'ready'])

    const lastMonthRevenue = lastMonthOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0

    // Calculate growth
    const revenueGrowth = lastMonthRevenue > 0
      ? ((monthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
      : 0

    // Calculate average order values
    const todayCount = orderStatusCounts.total
    const todayAvgOrderValue = todayCount > 0 ? todayRevenue / todayCount : 0

    const weekCount = weekOrders?.length || 0
    const weekAvgOrderValue = weekCount > 0 ? weekRevenue / weekCount : 0

    const monthCount = monthOrders?.length || 0
    const monthAvgOrderValue = monthCount > 0 ? monthRevenue / monthCount : 0

    const weekOrdersCount = weekCount
    const monthOrdersCount = monthCount

    // Legacy support (defaults to month)
    const avgOrderValue = monthAvgOrderValue

    // For avg prep time, we'd need a prep_time field on orders
    // Using an estimate for now
    const avgPrepTime = 15 // minutes - this should come from actual data if available

    return {
      todayRevenue,
      yesterdayRevenue,
      weekRevenue,
      monthRevenue,
      revenueGrowth,
      todayAvgOrderValue,
      weekAvgOrderValue,
      monthAvgOrderValue,
      weekOrdersCount,
      monthOrdersCount,
      avgOrderValue,
      avgPrepTime,
      orderStatusCounts,
      serviceTypeRevenue,
      serviceTypeCounts
    }
  }, [restaurantId])

  // Fetch all dashboard data
  const fetchAllData = useCallback(async () => {
    if (!restaurantId) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      const [cashflow, hourly, paymentMethods, stats] = await Promise.all([
        fetchCashflowData(),
        fetchHourlyData(),
        fetchPaymentMethodData(),
        fetchDashboardStats()
      ])

      setCashflowData(cashflow)
      setHourlyData(hourly)
      setPaymentMethodData(paymentMethods)
      if (stats) setDashboardStats(stats)

    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard data'))
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchCashflowData, fetchHourlyData, fetchPaymentMethodData, fetchDashboardStats])

  useEffect(() => {
    fetchAllData()
  }, [fetchAllData])

  // Memoized computed values
  const totalMoneyIn = useMemo(() =>
    cashflowData.reduce((sum, d) => sum + d.moneyIn, 0),
    [cashflowData]
  )

  const totalMoneyOut = useMemo(() =>
    cashflowData.reduce((sum, d) => sum + d.moneyOut, 0),
    [cashflowData]
  )

  const peakHour = useMemo(() => {
    if (hourlyData.length === 0) return null
    return hourlyData.reduce((max, h) => h.orders > max.orders ? h : max, hourlyData[0])
  }, [hourlyData])

  // Get formatted hourly data for charts (simplified for bar chart)
  const hourlyChartData = useMemo(() => {
    // Return only key hours for cleaner display
    const keyHours = ['10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm']
    return hourlyData
      .filter(h => keyHours.includes(h.label))
      .map(h => ({
        label: h.label,
        value: h.orders
      }))
  }, [hourlyData])

  const hourlyRevenueChartData = useMemo(() => {
    const keyHours = ['10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm']
    return hourlyData
      .filter(h => keyHours.includes(h.label))
      .map(h => ({
        label: h.label,
        value: h.revenue
      }))
  }, [hourlyData])

  return {
    // Raw data
    cashflowData,
    hourlyData,
    paymentMethodData,
    dashboardStats,

    // Computed values
    totalMoneyIn,
    totalMoneyOut,
    peakHour,
    hourlyChartData,
    hourlyRevenueChartData,

    // State
    isLoading,
    error,

    // Actions
    refetch: fetchAllData
  }
}
