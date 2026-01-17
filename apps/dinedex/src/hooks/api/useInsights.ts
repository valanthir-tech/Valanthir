import { useState, useCallback, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { 
  MenuItem, 
  InventoryItem, 
  Customer,
  Order 
} from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

export interface PeakHourData {
  hour: number
  label: string
  orderCount: number
  revenue: number
}

export interface LowStockItem {
  id: string
  name: string
  currentStock: number
  minStockLevel: number
  unit: string
  averageUsage: number // Per day
  daysUntilEmpty: number
  recommendedOrder: number
  category: string
}

export interface MenuItemPerformance {
  id: string
  name: string
  categoryName: string
  orderCount: number
  revenue: number
  averageRating?: number
  profitMargin: number
  isUnderperforming: boolean
  trend: 'up' | 'down' | 'stable'
  percentageOfTotal: number
}

export interface RevenueForecast {
  currentWeekRevenue: number
  lastWeekRevenue: number
  projectedNextWeek: number
  growthPercentage: number
  confidence: 'high' | 'medium' | 'low'
  dailyAverages: { day: string; average: number }[]
}

export interface CustomerRetentionData {
  totalCustomers: number
  returningCustomers: number
  newCustomersThisMonth: number
  newCustomersLastMonth: number
  averageVisitFrequency: number // Days between visits
  lastMonthFrequency: number
  frequencyChange: number // Percentage change
  atRiskCustomers: number // Haven't ordered in 30+ days
  loyalCustomers: number // 5+ orders
}

export interface PricingInsight {
  itemId: string
  itemName: string
  currentPrice: number
  costPrice: number
  profitMargin: number
  averageCategoryPrice: number
  priceDeviation: number // Percentage from category average
  recommendation: 'increase' | 'decrease' | 'maintain'
  suggestedPrice: number
}

export interface InsightSummary {
  peakHours: PeakHourData[]
  busiestPeriods: string[]
  lowStockItems: LowStockItem[]
  menuPerformance: MenuItemPerformance[]
  underperformingItems: MenuItemPerformance[]
  topPerformingItems: MenuItemPerformance[]
  revenueForecast: RevenueForecast
  customerRetention: CustomerRetentionData
  pricingInsights: PricingInsight[]
}

interface UseInsightsOptions {
  restaurantId: string
}

// ============================================================================
// STATISTICAL HELPERS
// ============================================================================

/**
 * Calculate simple moving average for forecasting
 */
function calculateSMA(data: number[], period: number): number {
  if (data.length < period) return data.reduce((a, b) => a + b, 0) / data.length
  const subset = data.slice(-period)
  return subset.reduce((a, b) => a + b, 0) / period
}

/**
 * Calculate trend direction based on data points
 */
function calculateTrend(data: number[]): 'up' | 'down' | 'stable' {
  if (data.length < 2) return 'stable'
  const firstHalf = data.slice(0, Math.floor(data.length / 2))
  const secondHalf = data.slice(Math.floor(data.length / 2))
  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length
  const change = ((secondAvg - firstAvg) / firstAvg) * 100
  if (change > 5) return 'up'
  if (change < -5) return 'down'
  return 'stable'
}

/**
 * Calculate standard deviation for confidence levels
 */
function calculateStdDev(data: number[]): number {
  if (data.length < 2) return 0
  const mean = data.reduce((a, b) => a + b, 0) / data.length
  const squaredDiffs = data.map(value => Math.pow(value - mean, 2))
  return Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / data.length)
}

// ============================================================================
// HOOK
// ============================================================================

export function useInsights({ restaurantId }: UseInsightsOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [insights, setInsights] = useState<InsightSummary | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH PEAK HOURS DATA
  // ============================================================================

  const fetchPeakHours = useCallback(async (): Promise<PeakHourData[]> => {
    try {
      // Fetch orders from the last 30 days for pattern analysis
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('created_at, total_amount, status')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .in('status', ['completed', 'ready'])

      if (ordersError) throw ordersError

      // Initialize hourly buckets (restaurant hours 10am to 11pm)
      const hourlyData: Record<number, { count: number; revenue: number }> = {}
      for (let h = 10; h <= 23; h++) {
        hourlyData[h] = { count: 0, revenue: 0 }
      }

      // Aggregate orders by hour
      orders?.forEach(order => {
        const orderHour = new Date(order.created_at).getHours()
        if (orderHour >= 10 && orderHour <= 23) {
          hourlyData[orderHour].count += 1
          hourlyData[orderHour].revenue += order.total_amount || 0
        }
      })

      // Convert to array with labels
      const peakHours: PeakHourData[] = Object.entries(hourlyData).map(([hour, data]) => ({
        hour: parseInt(hour),
        label: `${parseInt(hour) > 12 ? parseInt(hour) - 12 : parseInt(hour)}${parseInt(hour) >= 12 ? 'PM' : 'AM'}`,
        orderCount: data.count,
        revenue: data.revenue
      }))

      return peakHours.sort((a, b) => b.orderCount - a.orderCount)
    } catch (err) {
      console.error('[useInsights] Error fetching peak hours:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH LOW STOCK ITEMS
  // ============================================================================

  const fetchLowStockItems = useCallback(async (): Promise<LowStockItem[]> => {
    try {
      // Fetch inventory items
      const { data: inventory, error: invError } = await supabase
        .from('inventory_items')
        .select('*')
        .eq('restaurant_id', restaurantId)

      if (invError) throw invError

      // Fetch order items from last 30 days to calculate usage
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: orderItems, error: orderItemsError } = await supabase
        .from('order_items')
        .select(`
          quantity,
          menu_item_id,
          created_at,
          order:orders!inner(restaurant_id, status, created_at)
        `)
        .eq('order.restaurant_id', restaurantId)
        .gte('order.created_at', thirtyDaysAgo.toISOString())
        .in('order.status', ['completed', 'ready'])

      if (orderItemsError) {
        // If order_items query fails, continue with inventory-only analysis
      }

      // Fetch menu items with inventory links
      const { data: menuItems, error: menuError } = await supabase
        .from('menu_items')
        .select('id, inventory_item_id')
        .eq('restaurant_id', restaurantId)
        .not('inventory_item_id', 'is', null)

      if (menuError) {
        // Could not fetch menu item inventory links - continue without them
      }

      // Calculate usage per inventory item
      const usageMap: Record<string, number> = {}
      
      if (orderItems && menuItems) {
        const menuToInventory = new Map(
          menuItems.map(m => [m.id, m.inventory_item_id])
        )

        orderItems.forEach(item => {
          const inventoryId = menuToInventory.get(item.menu_item_id)
          if (inventoryId) {
            usageMap[inventoryId] = (usageMap[inventoryId] || 0) + item.quantity
          }
        })
      }

      // Identify low stock items
      const lowStockItems: LowStockItem[] = []
      
      inventory?.forEach(item => {
        const totalUsage = usageMap[item.id] || 0
        const dailyUsage = totalUsage / 30 // Average per day
        const daysUntilEmpty = dailyUsage > 0 
          ? Math.floor(item.current_stock / dailyUsage) 
          : Infinity
        
        // Item is low if current stock is below min level OR will run out in 7 days
        const isLow = item.current_stock <= item.min_stock_level || 
                      (daysUntilEmpty <= 7 && daysUntilEmpty !== Infinity)
        
        if (isLow) {
          // Calculate recommended order quantity
          const weeklyUsage = dailyUsage * 7
          const bufferStock = item.min_stock_level * 1.5
          const recommendedOrder = Math.ceil(
            Math.max(weeklyUsage * 2, bufferStock) - item.current_stock
          )

          lowStockItems.push({
            id: item.id,
            name: item.name,
            currentStock: item.current_stock,
            minStockLevel: item.min_stock_level,
            unit: item.unit,
            averageUsage: Math.round(dailyUsage * 100) / 100,
            daysUntilEmpty: daysUntilEmpty === Infinity ? 999 : daysUntilEmpty,
            recommendedOrder: Math.max(recommendedOrder, 0),
            category: item.category
          })
        }
      })

      // Sort by urgency (days until empty)
      return lowStockItems.sort((a, b) => a.daysUntilEmpty - b.daysUntilEmpty)
    } catch (err) {
      console.error('[useInsights] Error fetching low stock items:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH MENU PERFORMANCE
  // ============================================================================

  const fetchMenuPerformance = useCallback(async (): Promise<MenuItemPerformance[]> => {
    try {
      // Fetch menu items with categories
      const { data: menuItems, error: menuError } = await supabase
        .from('menu_items')
        .select(`
          *,
          category:menu_categories(name)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('is_available', true)

      if (menuError) throw menuError

      // Fetch order items from last 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: orderItems, error: orderItemsError } = await supabase
        .from('order_items')
        .select(`
          menu_item_id,
          quantity,
          unit_price,
          total_price,
          order:orders!inner(restaurant_id, status, created_at)
        `)
        .eq('order.restaurant_id', restaurantId)
        .gte('order.created_at', thirtyDaysAgo.toISOString())
        .in('order.status', ['completed', 'ready'])

      if (orderItemsError) throw orderItemsError

      // Aggregate order data by menu item
      const itemSales: Record<string, { count: number; revenue: number }> = {}
      let totalOrders = 0
      let totalRevenue = 0

      orderItems?.forEach(item => {
        if (!itemSales[item.menu_item_id]) {
          itemSales[item.menu_item_id] = { count: 0, revenue: 0 }
        }
        itemSales[item.menu_item_id].count += item.quantity
        itemSales[item.menu_item_id].revenue += item.total_price || (item.quantity * item.unit_price)
        totalOrders += item.quantity
        totalRevenue += item.total_price || (item.quantity * item.unit_price)
      })

      // Calculate performance for each menu item
      const performance: MenuItemPerformance[] = menuItems?.map(item => {
        const sales = itemSales[item.id] || { count: 0, revenue: 0 }
        const costPrice = item.cost_price || 0
        const profitMargin = item.price > 0 
          ? ((item.price - costPrice) / item.price) * 100 
          : 0
        
        // Consider underperforming if less than 1% of total orders
        const percentageOfTotal = totalOrders > 0 
          ? (sales.count / totalOrders) * 100 
          : 0
        const isUnderperforming = percentageOfTotal < 1 && sales.count < 5

        return {
          id: item.id,
          name: item.name,
          categoryName: (item.category as any)?.name || 'Uncategorized',
          orderCount: sales.count,
          revenue: sales.revenue,
          profitMargin: Math.round(profitMargin * 10) / 10,
          isUnderperforming,
          trend: 'stable' as const, // Would need historical data for accurate trend
          percentageOfTotal: Math.round(percentageOfTotal * 100) / 100
        }
      }) || []

      return performance.sort((a, b) => b.orderCount - a.orderCount)
    } catch (err) {
      console.error('[useInsights] Error fetching menu performance:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH REVENUE FORECAST
  // ============================================================================

  const fetchRevenueForecast = useCallback(async (): Promise<RevenueForecast> => {
    try {
      const now = new Date()
      const fourWeeksAgo = new Date()
      fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28)

      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('created_at, total_amount, status')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', fourWeeksAgo.toISOString())
        .in('status', ['completed', 'ready'])

      if (ordersError) throw ordersError

      // Group orders by week
      const weeklyRevenue: number[] = [0, 0, 0, 0] // [4 weeks ago, 3 weeks ago, 2 weeks ago, last week]
      const dailyRevenue: Record<string, number[]> = {
        'Sunday': [], 'Monday': [], 'Tuesday': [], 'Wednesday': [], 
        'Thursday': [], 'Friday': [], 'Saturday': []
      }
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

      // Calculate week boundaries
      const getWeekStart = (date: Date) => {
        const d = new Date(date)
        d.setHours(0, 0, 0, 0)
        d.setDate(d.getDate() - d.getDay()) // Start of week (Sunday)
        return d
      }

      const currentWeekStart = getWeekStart(now)
      const lastWeekStart = new Date(currentWeekStart)
      lastWeekStart.setDate(lastWeekStart.getDate() - 7)
      const twoWeeksAgoStart = new Date(lastWeekStart)
      twoWeeksAgoStart.setDate(twoWeeksAgoStart.getDate() - 7)
      const threeWeeksAgoStart = new Date(twoWeeksAgoStart)
      threeWeeksAgoStart.setDate(threeWeeksAgoStart.getDate() - 7)

      orders?.forEach(order => {
        const orderDate = new Date(order.created_at)
        const amount = order.total_amount || 0
        
        // Determine which week this order belongs to
        if (orderDate >= currentWeekStart) {
          weeklyRevenue[3] += amount // Current week
        } else if (orderDate >= lastWeekStart) {
          weeklyRevenue[2] += amount // Last week
        } else if (orderDate >= twoWeeksAgoStart) {
          weeklyRevenue[1] += amount // 2 weeks ago
        } else if (orderDate >= threeWeeksAgoStart) {
          weeklyRevenue[0] += amount // 3 weeks ago
        }

        // Aggregate by day of week
        const dayName = dayNames[orderDate.getDay()]
        dailyRevenue[dayName].push(amount)
      })

      const currentWeekRevenue = weeklyRevenue[3]
      const lastWeekRevenue = weeklyRevenue[2]
      
      // Calculate growth rate
      const weeklyGrowthRate = lastWeekRevenue > 0 
        ? (currentWeekRevenue - lastWeekRevenue) / lastWeekRevenue 
        : 0

      // Simple moving average forecast with growth trend
      const avgWeekly = calculateSMA(weeklyRevenue, 4)
      const projectedNextWeek = Math.round(avgWeekly * (1 + weeklyGrowthRate * 0.5))

      const growthPercentage = Math.round(weeklyGrowthRate * 100)

      // Calculate daily averages
      const dailyAverages = dayNames.map(day => ({
        day,
        average: dailyRevenue[day].length > 0 
          ? Math.round(dailyRevenue[day].reduce((a, b) => a + b, 0) / dailyRevenue[day].length)
          : 0
      }))

      // Confidence based on data consistency
      const stdDev = calculateStdDev(weeklyRevenue)
      const coefficientOfVariation = avgWeekly > 0 ? stdDev / avgWeekly : 1
      let confidence: 'high' | 'medium' | 'low' = 'medium'
      if (coefficientOfVariation < 0.15) confidence = 'high'
      else if (coefficientOfVariation > 0.3) confidence = 'low'

      return {
        currentWeekRevenue,
        lastWeekRevenue,
        projectedNextWeek,
        growthPercentage,
        confidence,
        dailyAverages
      }
    } catch (err) {
      console.error('[useInsights] Error fetching revenue forecast:', err)
      return {
        currentWeekRevenue: 0,
        lastWeekRevenue: 0,
        projectedNextWeek: 0,
        growthPercentage: 0,
        confidence: 'low',
        dailyAverages: []
      }
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH CUSTOMER RETENTION DATA
  // ============================================================================

  const fetchCustomerRetention = useCallback(async (): Promise<CustomerRetentionData> => {
    try {
      const now = new Date()
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const sixtyDaysAgo = new Date()
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)

      // Fetch all customers with order stats
      const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('id, total_orders, last_order_at, created_at')
        .eq('restaurant_id', restaurantId)

      if (customersError) throw customersError

      // Fetch orders for frequency calculation
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('customer_id, created_at')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', sixtyDaysAgo.toISOString())
        .not('customer_id', 'is', null)

      if (ordersError) throw ordersError

      const totalCustomers = customers?.length || 0
      
      // New customers this month vs last month
      const newCustomersThisMonth = customers?.filter(c => 
        new Date(c.created_at) >= thirtyDaysAgo
      ).length || 0
      
      const newCustomersLastMonth = customers?.filter(c => {
        const createdAt = new Date(c.created_at)
        return createdAt >= sixtyDaysAgo && createdAt < thirtyDaysAgo
      }).length || 0

      // Returning customers (more than 1 order)
      const returningCustomers = customers?.filter(c => c.total_orders > 1).length || 0

      // Loyal customers (5+ orders)
      const loyalCustomers = customers?.filter(c => c.total_orders >= 5).length || 0

      // At-risk customers (haven't ordered in 30+ days but have ordered before)
      const atRiskCustomers = customers?.filter(c => {
        if (!c.last_order_at || c.total_orders === 0) return false
        const lastOrder = new Date(c.last_order_at)
        return lastOrder < thirtyDaysAgo
      }).length || 0

      // Calculate average visit frequency
      const customerVisits: Record<string, Date[]> = {}
      orders?.forEach(order => {
        if (order.customer_id) {
          if (!customerVisits[order.customer_id]) {
            customerVisits[order.customer_id] = []
          }
          customerVisits[order.customer_id].push(new Date(order.created_at))
        }
      })

      // Calculate frequency for this month and last month
      let thisMonthIntervals: number[] = []
      let lastMonthIntervals: number[] = []

      Object.values(customerVisits).forEach(visits => {
        if (visits.length < 2) return
        visits.sort((a, b) => a.getTime() - b.getTime())
        
        for (let i = 1; i < visits.length; i++) {
          const interval = (visits[i].getTime() - visits[i-1].getTime()) / (24 * 60 * 60 * 1000)
          if (visits[i] >= thirtyDaysAgo) {
            thisMonthIntervals.push(interval)
          } else if (visits[i] >= sixtyDaysAgo) {
            lastMonthIntervals.push(interval)
          }
        }
      })

      const averageVisitFrequency = thisMonthIntervals.length > 0
        ? Math.round(thisMonthIntervals.reduce((a, b) => a + b, 0) / thisMonthIntervals.length)
        : 0

      const lastMonthFrequency = lastMonthIntervals.length > 0
        ? Math.round(lastMonthIntervals.reduce((a, b) => a + b, 0) / lastMonthIntervals.length)
        : 0

      // Calculate frequency change (negative means visits are less frequent)
      const frequencyChange = lastMonthFrequency > 0 && averageVisitFrequency > 0
        ? Math.round(((lastMonthFrequency - averageVisitFrequency) / lastMonthFrequency) * 100)
        : 0

      return {
        totalCustomers,
        returningCustomers,
        newCustomersThisMonth,
        newCustomersLastMonth,
        averageVisitFrequency,
        lastMonthFrequency,
        frequencyChange,
        atRiskCustomers,
        loyalCustomers
      }
    } catch (err) {
      console.error('[useInsights] Error fetching customer retention:', err)
      return {
        totalCustomers: 0,
        returningCustomers: 0,
        newCustomersThisMonth: 0,
        newCustomersLastMonth: 0,
        averageVisitFrequency: 0,
        lastMonthFrequency: 0,
        frequencyChange: 0,
        atRiskCustomers: 0,
        loyalCustomers: 0
      }
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH PRICING INSIGHTS
  // ============================================================================

  const fetchPricingInsights = useCallback(async (): Promise<PricingInsight[]> => {
    try {
      // Fetch menu items with categories
      const { data: menuItems, error: menuError } = await supabase
        .from('menu_items')
        .select(`
          id,
          name,
          price,
          cost_price,
          category_id,
          category:menu_categories(name)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('is_available', true)

      if (menuError) throw menuError

      // Group by category to calculate averages
      const categoryPrices: Record<string, number[]> = {}
      menuItems?.forEach(item => {
        const categoryId = item.category_id
        if (!categoryPrices[categoryId]) {
          categoryPrices[categoryId] = []
        }
        categoryPrices[categoryId].push(item.price)
      })

      // Calculate category averages
      const categoryAvg: Record<string, number> = {}
      Object.entries(categoryPrices).forEach(([catId, prices]) => {
        categoryAvg[catId] = prices.reduce((a, b) => a + b, 0) / prices.length
      })

      // Generate pricing insights
      const insights: PricingInsight[] = menuItems?.map(item => {
        const avgPrice = categoryAvg[item.category_id] || item.price
        const deviation = ((item.price - avgPrice) / avgPrice) * 100
        const costPrice = item.cost_price || 0
        const profitMargin = item.price > 0 ? ((item.price - costPrice) / item.price) * 100 : 0

        let recommendation: 'increase' | 'decrease' | 'maintain' = 'maintain'
        let suggestedPrice = item.price

        // Recommend price increase if significantly below average and margin is healthy
        if (deviation < -10 && profitMargin > 30) {
          recommendation = 'increase'
          suggestedPrice = Math.round(avgPrice * 0.95) // Bring to 5% below average
        }
        // Recommend price decrease if significantly above average
        else if (deviation > 20 && profitMargin > 50) {
          recommendation = 'decrease'
          suggestedPrice = Math.round(avgPrice * 1.1) // Bring to 10% above average
        }

        return {
          itemId: item.id,
          itemName: item.name,
          currentPrice: item.price,
          costPrice,
          profitMargin: Math.round(profitMargin * 10) / 10,
          averageCategoryPrice: Math.round(avgPrice),
          priceDeviation: Math.round(deviation * 10) / 10,
          recommendation,
          suggestedPrice
        }
      }).filter(i => i.recommendation !== 'maintain') || []

      return insights.sort((a, b) => Math.abs(b.priceDeviation) - Math.abs(a.priceDeviation))
    } catch (err) {
      console.error('[useInsights] Error fetching pricing insights:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH ALL INSIGHTS
  // ============================================================================

  const fetchAllInsights = useCallback(async () => {
    if (!restaurantId) return null

    setIsLoading(true)
    setError(null)

    try {
      // Fetch all data in parallel
      const [
        peakHours,
        lowStockItems,
        menuPerformance,
        revenueForecast,
        customerRetention,
        pricingInsights
      ] = await Promise.all([
        fetchPeakHours(),
        fetchLowStockItems(),
        fetchMenuPerformance(),
        fetchRevenueForecast(),
        fetchCustomerRetention(),
        fetchPricingInsights()
      ])

      // Identify busiest periods - only from hours with actual orders
      const hoursWithOrders = peakHours.filter(h => h.orderCount > 0)
      const busiestPeriods: string[] = []
      
      if (hoursWithOrders.length > 0) {
        // Take top hours by order count (up to 6)
        const topHours = hoursWithOrders.slice(0, Math.min(6, hoursWithOrders.length))
        
        // Sort by hour to group consecutive periods
        const sortedTopHours = [...topHours].sort((a, b) => a.hour - b.hour)
        
        // Group consecutive hours into periods
        let periodStart = sortedTopHours[0].hour
        let periodEnd = periodStart
        
        for (let i = 1; i < sortedTopHours.length; i++) {
          const currentHour = sortedTopHours[i].hour
          
          // If consecutive hour (within 1 hour gap)
          if (currentHour <= periodEnd + 1) {
            periodEnd = currentHour
          } else {
            // Save current period and start new one
            busiestPeriods.push(formatPeriod(periodStart, periodEnd))
            periodStart = currentHour
            periodEnd = currentHour
          }
        }
        
        // Don't forget the last period
        busiestPeriods.push(formatPeriod(periodStart, periodEnd))
      }

      const insightsSummary: InsightSummary = {
        peakHours,
        busiestPeriods,
        lowStockItems,
        menuPerformance,
        underperformingItems: menuPerformance.filter(i => i.isUnderperforming).slice(0, 5),
        topPerformingItems: menuPerformance.slice(0, 5),
        revenueForecast,
        customerRetention,
        pricingInsights: pricingInsights.slice(0, 5)
      }

      setInsights(insightsSummary)
      return insightsSummary
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch insights'
      setError(message)
      console.error('[useInsights] Error:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [
    restaurantId,
    fetchPeakHours,
    fetchLowStockItems,
    fetchMenuPerformance,
    fetchRevenueForecast,
    fetchCustomerRetention,
    fetchPricingInsights
  ])

  return {
    insights,
    isLoading,
    error,
    fetchInsights: fetchAllInsights,
    // Individual fetchers for on-demand data
    fetchPeakHours,
    fetchLowStockItems,
    fetchMenuPerformance,
    fetchRevenueForecast,
    fetchCustomerRetention,
    fetchPricingInsights
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatPeriod(startHour: number, endHour: number): string {
  const formatHour = (h: number) => {
    if (h === 0) return '12 AM'
    if (h === 12) return '12 PM'
    const hour12 = h > 12 ? h - 12 : h
    const period = h >= 12 ? 'PM' : 'AM'
    return `${hour12} ${period}`
  }
  
  if (startHour === endHour) {
    // Single hour: show as range (e.g., "1 PM - 2 PM")
    return `${formatHour(startHour)} - ${formatHour(startHour + 1)}`
  }
  // Range of hours: show start to end+1 (e.g., "12 PM - 3 PM" for hours 12,13,14)
  return `${formatHour(startHour)} - ${formatHour(endHour + 1)}`
}

export default useInsights
