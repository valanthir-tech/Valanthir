import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, StatsCard, ActionButton, Loader, EmptyState } from '@/components/ui'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useInsights } from '@/hooks/api/useInsights'
import type { 
  PeakHourData, 
  LowStockItem, 
  MenuItemPerformance, 
  RevenueForecast, 
  CustomerRetentionData, 
  PricingInsight 
} from '@/hooks/api/useInsights'

// ============================================================================
// ICONS
// ============================================================================

const Icons = {
  clock: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  box: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
  bulb: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
  chart: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
  users: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  tag: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>,
  refresh: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
  arrowUp: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>,
  arrowDown: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>,
  alert: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  info: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
}

// ============================================================================
// INSIGHT CARD COMPONENT
// ============================================================================

interface InsightCardProps {
  type: 'info' | 'warning' | 'suggestion'
  title: string
  description: string
  icon: JSX.Element
  action?: string
  onAction?: () => void
  details?: JSX.Element
}

const InsightCard = ({ type, title, description, icon, action, onAction, details }: InsightCardProps) => {
  const typeBg = {
    info: 'from-blue-500 to-indigo-600',
    warning: 'from-yellow-500 to-amber-600',
    suggestion: 'from-green-500 to-emerald-600'
  }

  const typeBadge = {
    info: 'bg-blue-100 text-blue-700',
    warning: 'bg-yellow-100 text-yellow-700',
    suggestion: 'bg-green-100 text-green-700'
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group">
      <div className={`h-2 bg-gradient-to-r ${typeBg[type]}`}></div>
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${typeBg[type]} text-white flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-bold text-gray-900">{title}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${typeBadge[type]}`}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3 leading-relaxed">{description}</p>
            {details && <div className="mb-3">{details}</div>}
            {action && onAction && (
              <ActionButton variant="primary" size="sm" onClick={onAction}>
                {action} →
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// MINI BAR CHART COMPONENT
// ============================================================================

interface MiniBarChartProps {
  data: { label: string; value: number }[]
  maxBars?: number
  color?: string
}

const MiniBarChart = ({ data, maxBars = 8, color = 'bg-orange-500' }: MiniBarChartProps) => {
  const displayData = data.slice(0, maxBars)
  const maxValue = Math.max(...displayData.map(d => d.value), 1)

  return (
    <div className="flex items-end gap-1 h-16">
      {displayData.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div 
            className={`w-full ${color} rounded-t opacity-80 hover:opacity-100 transition-opacity min-h-[4px]`}
            style={{ height: `${Math.max((item.value / maxValue) * 100, 8)}%` }}
            title={`${item.label}: ${item.value}`}
          />
          <span className="text-[10px] text-gray-500 truncate w-full text-center">{item.label}</span>
        </div>
      ))}
    </div>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const RestaurantInsights = () => {
  const navigate = useNavigate()
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''

  const { insights, isLoading, error, fetchInsights } = useInsights({ restaurantId })
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)

  // Fetch insights on mount
  useEffect(() => {
    if (restaurantId) {
      fetchInsights().then(() => setLastRefreshed(new Date()))
    }
  }, [restaurantId, fetchInsights])

  // Calculate insight counts
  const insightCounts = useMemo(() => {
    if (!insights) return { info: 0, warning: 0, suggestion: 0 }
    
    let info = 0
    let warning = 0
    let suggestion = 0

    // Peak hours is always info
    if (insights.busiestPeriods.length > 0) info++
    
    // Low stock items are warnings
    warning += insights.lowStockItems.length > 0 ? 1 : 0
    
    // Underperforming items are suggestions
    suggestion += insights.underperformingItems.length > 0 ? 1 : 0
    
    // Revenue forecast is info
    if (insights.revenueForecast.projectedNextWeek > 0) info++
    
    // Customer retention is warning if declining
    if (insights.customerRetention.frequencyChange < 0) warning++
    else if (insights.customerRetention.atRiskCustomers > 0) warning++
    
    // Pricing insights are suggestions
    suggestion += insights.pricingInsights.length > 0 ? 1 : 0

    return { info, warning, suggestion }
  }, [insights])

  const handleRefresh = async () => {
    await fetchInsights()
    setLastRefreshed(new Date())
  }

  // Loading state
  if (isLoading && !insights) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader size="lg" text="Analyzing your restaurant data..." />
      </div>
    )
  }

  // Error state
  if (error && !insights) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <EmptyState
          icon={Icons.alert}
          title="Unable to load insights"
          description={error}
          action={
            <ActionButton variant="primary" onClick={handleRefresh}>
              Try Again
            </ActionButton>
          }
        />
      </div>
    )
  }

  // No restaurant selected
  if (!restaurantId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <EmptyState
          icon={Icons.info}
          title="No restaurant selected"
          description="Please select a restaurant to view insights"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader 
          title="Restaurant Insights" 
          subtitle="Data-driven recommendations to optimize your restaurant operations"
        >
          <div className="flex items-center gap-3">
            {lastRefreshed && (
              <span className="text-xs text-gray-500 hidden md:block">
                Last updated: {lastRefreshed.toLocaleTimeString()}
              </span>
            )}
            <ActionButton 
              variant="outline" 
              size="md" 
              icon={Icons.refresh}
              onClick={handleRefresh}
              disabled={isLoading}
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </ActionButton>
          </div>
        </PageHeader>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={Icons.info}
            label="Informational"
            value={insightCounts.info}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={Icons.alert}
            label="Warnings"
            value={insightCounts.warning}
            trend={insightCounts.warning > 0 ? "Needs attention" : "All good"}
            trendType={insightCounts.warning > 0 ? "down" : "up"}
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <StatsCard
            icon={Icons.bulb}
            label="Suggestions"
            value={insightCounts.suggestion}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
        </div>

        {/* No Data State */}
        {insights && insightCounts.info === 0 && insightCounts.warning === 0 && insightCounts.suggestion === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              {Icons.chart}
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No Insights Available Yet</h3>
            <p className="text-gray-600 text-sm max-w-md mx-auto">
              Start taking orders to generate insights about your restaurant's performance. 
              We need at least a few days of data to provide meaningful recommendations.
            </p>
          </div>
        )}

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          
          {/* 1. Peak Hour Prediction */}
          {insights && insights.busiestPeriods.length > 0 && (
            <InsightCard
              type="info"
              title="Peak Hour Analysis"
              description={`Your busiest hours are ${insights.busiestPeriods.join(' and ')}. Consider increasing staff during these times for optimal service.`}
              icon={Icons.clock}
              action="View Staff Schedule"
              onAction={() => navigate('/staff')}
              details={
                <MiniBarChart 
                  data={insights.peakHours.slice(0, 8).map(h => ({ 
                    label: h.label, 
                    value: h.orderCount 
                  }))}
                  color="bg-blue-500"
                />
              }
            />
          )}

          {/* 2. Low Stock Alert */}
          {insights && insights.lowStockItems.length > 0 && (
            <InsightCard
              type="warning"
              title="Low Stock Alert"
              description={`${insights.lowStockItems[0].name} is running low (${insights.lowStockItems[0].currentStock} ${insights.lowStockItems[0].unit} remaining). Based on usage patterns, recommend reordering ${insights.lowStockItems[0].recommendedOrder} ${insights.lowStockItems[0].unit}.`}
              icon={Icons.box}
              action="Manage Inventory"
              onAction={() => navigate('/inventory/stock')}
              details={
                insights.lowStockItems.length > 1 ? (
                  <div className="bg-yellow-50 rounded-lg p-2 text-xs">
                    <span className="font-semibold text-yellow-700">
                      +{insights.lowStockItems.length - 1} more items need attention
                    </span>
                    <div className="mt-1 text-yellow-600">
                      {insights.lowStockItems.slice(1, 4).map(item => item.name).join(', ')}
                      {insights.lowStockItems.length > 4 && '...'}
                    </div>
                  </div>
                ) : undefined
              }
            />
          )}

          {/* 3. Menu Optimization */}
          {insights && insights.underperformingItems.length > 0 && (
            <InsightCard
              type="suggestion"
              title="Menu Optimization"
              description={`${insights.underperformingItems[0].name} has low sales (${insights.underperformingItems[0].orderCount} orders, ${insights.underperformingItems[0].percentageOfTotal.toFixed(1)}% of total). Consider promoting this item or replacing it.`}
              icon={Icons.bulb}
              action="View Menu"
              onAction={() => navigate('/menu')}
              details={
                insights.underperformingItems.length > 1 ? (
                  <div className="bg-green-50 rounded-lg p-2 text-xs">
                    <span className="font-semibold text-green-700">
                      {insights.underperformingItems.length} items could be optimized
                    </span>
                    <div className="mt-1 text-green-600 flex flex-wrap gap-1">
                      {insights.underperformingItems.slice(0, 3).map((item, i) => (
                        <span key={i} className="bg-green-100 px-2 py-0.5 rounded">
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : undefined
              }
            />
          )}

          {/* 4. Revenue Forecast - Show when there's any revenue data */}
          {insights && (insights.revenueForecast.currentWeekRevenue > 0 || insights.revenueForecast.lastWeekRevenue > 0) && (
            <InsightCard
              type="info"
              title="Revenue Forecast"
              description={
                insights.revenueForecast.projectedNextWeek > 0
                  ? `Based on trends, expected revenue for next week is Rs. ${insights.revenueForecast.projectedNextWeek.toLocaleString()} (${insights.revenueForecast.growthPercentage >= 0 ? '↑' : '↓'} ${Math.abs(insights.revenueForecast.growthPercentage)}% from last week).`
                  : `This week's revenue: Rs. ${insights.revenueForecast.currentWeekRevenue.toLocaleString()}. Need more historical data for accurate forecasting.`
              }
              icon={Icons.chart}
              action="View Reports"
              onAction={() => navigate('/finance/reports')}
              details={
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex-1">
                    <div className="text-gray-500">This Week</div>
                    <div className="font-bold text-gray-900">
                      Rs. {insights.revenueForecast.currentWeekRevenue.toLocaleString()}
                    </div>
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${
                    insights.revenueForecast.growthPercentage >= 0 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {insights.revenueForecast.growthPercentage >= 0 ? Icons.arrowUp : Icons.arrowDown}
                    <span className="font-semibold">{Math.abs(insights.revenueForecast.growthPercentage)}%</span>
                  </div>
                  <div className="flex-1 text-right">
                    <div className="text-gray-500">Confidence</div>
                    <div className={`font-bold ${
                      insights.revenueForecast.confidence === 'high' ? 'text-green-600' :
                      insights.revenueForecast.confidence === 'medium' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {insights.revenueForecast.confidence.charAt(0).toUpperCase() + insights.revenueForecast.confidence.slice(1)}
                    </div>
                  </div>
                </div>
              }
            />
          )}

          {/* 5. Customer Retention */}
          {insights && (insights.customerRetention.frequencyChange !== 0 || insights.customerRetention.atRiskCustomers > 0) && (
            <InsightCard
              type={insights.customerRetention.frequencyChange < 0 || insights.customerRetention.atRiskCustomers > 5 ? 'warning' : 'info'}
              title="Customer Retention"
              description={
                insights.customerRetention.frequencyChange < 0
                  ? `Customer visit frequency has decreased by ${Math.abs(insights.customerRetention.frequencyChange)}%. Consider launching a loyalty program or promotional offers.`
                  : insights.customerRetention.atRiskCustomers > 0
                    ? `${insights.customerRetention.atRiskCustomers} customers haven't ordered in 30+ days. Consider re-engagement campaigns.`
                    : `Customer retention is stable. ${insights.customerRetention.loyalCustomers} loyal customers (5+ orders).`
              }
              icon={Icons.users}
              action="View Customers"
              onAction={() => navigate('/customer')}
              details={
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="font-bold text-gray-900">{insights.customerRetention.totalCustomers}</div>
                    <div className="text-gray-500">Total</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-2">
                    <div className="font-bold text-green-700">{insights.customerRetention.loyalCustomers}</div>
                    <div className="text-green-600">Loyal</div>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-2">
                    <div className="font-bold text-yellow-700">{insights.customerRetention.atRiskCustomers}</div>
                    <div className="text-yellow-600">At Risk</div>
                  </div>
                </div>
              }
            />
          )}

          {/* 6. Pricing Strategy */}
          {insights && insights.pricingInsights.length > 0 && (
            <InsightCard
              type="suggestion"
              title="Pricing Strategy"
              description={`${insights.pricingInsights[0].itemName} is priced ${Math.abs(insights.pricingInsights[0].priceDeviation).toFixed(0)}% ${insights.pricingInsights[0].priceDeviation < 0 ? 'below' : 'above'} category average. ${insights.pricingInsights[0].recommendation === 'increase' ? 'Consider a price increase.' : insights.pricingInsights[0].recommendation === 'decrease' ? 'Consider reducing the price.' : ''}`}
              icon={Icons.tag}
              action="View Menu Pricing"
              onAction={() => navigate('/menu')}
              details={
                <div className="bg-gray-50 rounded-lg p-2 text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-600">Current Price:</span>
                    <span className="font-bold">Rs. {insights.pricingInsights[0].currentPrice}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-600">Category Average:</span>
                    <span className="font-medium">Rs. {insights.pricingInsights[0].averageCategoryPrice}</span>
                  </div>
                  {insights.pricingInsights[0].recommendation !== 'maintain' && (
                    <div className="flex justify-between pt-1 border-t border-gray-200">
                      <span className="text-green-600">Suggested Price:</span>
                      <span className="font-bold text-green-700">Rs. {insights.pricingInsights[0].suggestedPrice}</span>
                    </div>
                  )}
                </div>
              }
            />
          )}
        </div>

        {/* Top Performing Items Section */}
        {insights && insights.topPerformingItems.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </span>
              Top Performing Items
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {insights.topPerformingItems.map((item, i) => (
                <div 
                  key={item.id}
                  className="bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl p-3 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-600' : 'bg-gray-300'
                    }`}>
                      {i + 1}
                    </span>
                    <span className="font-semibold text-gray-900 text-sm truncate flex-1" title={item.name}>
                      {item.name}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mb-1">{item.categoryName}</div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-700">{item.orderCount} orders</span>
                    <span className="text-xs font-bold text-green-600">Rs. {item.revenue.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary CTA */}
        <div className="bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 rounded-2xl p-6 md:p-8 text-white shadow-xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl md:text-2xl font-bold mb-1">Want Detailed Analytics?</h3>
                <p className="text-white/80 text-sm">View comprehensive reports and dive deeper into your restaurant performance</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/finance/reports')}
              className="w-full md:w-auto px-6 py-3 bg-white text-orange-600 rounded-xl font-bold hover:bg-orange-50 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              View Full Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RestaurantInsights
