import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { PageHeader, TabGroup, ActionButton } from '@/components/ui'
import { useAppData } from '@/hooks/useAppData'
import { useStaffInvitations, useDashboardData } from '@/hooks/api'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import StaffInviteModal from '@/components/staff/StaffInviteModal'
import { TimeFilterDropdown } from './dashboard/components'
// TailAdmin-styled components
import {
  MetricCard,
  StatisticsChart,
  MonthlyTarget,
  RecentOrdersTable,
  BarChartCard,
  DonutChart,
  QuickActionCard,
  PendingActionsCard,
  TopPerformersCard,
  SparklineChart,
  HorizontalBarChart
} from '@/components/dashboard'

// ============================================================================
// MAIN DASHBOARD COMPONENT
// ============================================================================
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<string>('overview')
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month'>('today')
  const [showInviteModal, setShowInviteModal] = useState(false)

  // Get data from context (real or sample)
  const { stats, orders, topStaff: staffData, isLoading, isUsingRealData } = useAppData()

  // Dashboard data hook for charts
  const {
    cashflowData,
    hourlyData,
    hourlyChartData,
    hourlyRevenueChartData,
    paymentMethodData,
    dashboardStats,
    totalMoneyIn,
    totalMoneyOut,
    isLoading: dashboardLoading
  } = useDashboardData()

  // Get real restaurant ID from auth context
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id

  // Staff invitations hook for real data
  const {
    pendingStaff: realPendingStaff,
    fetchPendingStaff,
    removePendingStaff,
    isLoading: staffLoading
  } = useStaffInvitations(restaurantId)

  // Use real data only - no demo fallback
  const pendingStaff = realPendingStaff

  // Fetch pending staff on mount
  useEffect(() => {
    fetchPendingStaff()
  }, [fetchPendingStaff])


  // Calculate derived data
  const todayRevenue = dashboardStats.todayRevenue || 0
  const totalRevenue = dashboardStats.todayRevenue // For the main revenue display, it seems to imply current period or total? The UI says "Total Revenue" but shows today's context often. 
  // actually, let's look at the "Total Revenue" card in line 679. It says "+15.3% from last week". That usually implies "This Month" or "Total Lifetime".
  // PROBABLY "This Month" or just "Total for selected period". 
  // Given timeFilter state ('today', 'week', 'month'), we should probably listen to that?
  // But for now, let's stick to consistent "Today" for the top cards, and specific values for others.

  // Actually, dashboardStats has monthRevenue, weekRevenue.
  // The charts below use `serviceRevenue` which was calculated from `orders` array.
  // We should replace `serviceRevenue` object with `dashboardStats.serviceTypeRevenue`.

  // Calculate order stats from reliable dashboardStats
  // If orderStatusCounts is available (it is now), use it. Fallback to 0.
  const orderStats = {
    totalOrders: dashboardStats.orderStatusCounts?.total || 0,
    pendingOrders: dashboardStats.orderStatusCounts?.pending || 0,
    preparingOrders: dashboardStats.orderStatusCounts?.preparing || 0,
    readyOrders: dashboardStats.orderStatusCounts?.ready || 0,
    completedOrders: dashboardStats.orderStatusCounts?.completed || 0,
    cancelledOrders: dashboardStats.orderStatusCounts?.cancelled || 0,
  }

  const recentOrders = [...orders]
    .sort((a: any, b: any) =>
      new Date(b.createdAt || b.created_at).getTime() - new Date(a.createdAt || a.created_at).getTime()
    )
    .slice(0, 5)

  const serviceRevenue = {
    dineIn: dashboardStats.serviceTypeRevenue?.dineIn || 0,
    takeaway: dashboardStats.serviceTypeRevenue?.takeaway || 0,
    delivery: dashboardStats.serviceTypeRevenue?.delivery || 0,
  }

  // Use todayRevenue as the main revenue metric shown in the Overview
  // expense tracking might be needed later for net profit but for now "Total Revenue" usually refers to sales.
  const revenueToDisplay = timeFilter === 'today' ? dashboardStats.todayRevenue :
    timeFilter === 'week' ? dashboardStats.weekRevenue :
      dashboardStats.monthRevenue

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'preparing': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'ready': return 'bg-green-100 text-green-700 border-green-200'
      case 'completed': return 'bg-gray-100 text-gray-700 border-gray-200'
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const topStaff = staffData.slice(0, 3)

  const tabs = [
    {
      id: 'overview',
      label: 'Overview',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      )
    },
    {
      id: 'revenue',
      label: 'Revenue',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden pb-safe-nav">
      <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-full">
        {/* Header */}
        <PageHeader
          title="Dashboard"
          subtitle="Welcome back! Here's your restaurant overview"
        >
          <TimeFilterDropdown
            value={timeFilter}
            onChange={setTimeFilter}
          />
          <ActionButton
            variant="primary"
            size="md"
            href="/pos"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            <span className="hidden sm:inline">New Order</span>
            <span className="sm:hidden">New</span>
          </ActionButton>
        </PageHeader>

        {/* Pending Staff Notification - Redirect to Staff Page */}
        {pendingStaff.length > 0 && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-amber-900 text-sm sm:text-base">
                    {pendingStaff.length} New Staff Waiting
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-700 truncate">
                    Assign roles to activate their accounts
                  </p>
                </div>
              </div>
              <button
                onClick={() => window.location.href = '/staff?tab=pending'}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all text-sm min-h-[44px] touch-manipulation w-full sm:w-auto"
              >
                <span>Manage Staff</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          theme="orange"
          className="mb-4 sm:mb-6"
        />

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Grid - TailAdmin Style - Mobile optimized */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3 lg:grid-cols-6 mb-4 sm:mb-6">
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                iconBg="bg-orange-500"
                label={timeFilter === 'today' ? "Today's Revenue" : timeFilter === 'week' ? "Weekly Revenue" : "Monthly Revenue"}
                value={`Rs. ${Math.round(revenueToDisplay).toLocaleString()}`}
                trend={dashboardStats.revenueGrowth > 0 ? `+${dashboardStats.revenueGrowth.toFixed(1)}%` : `${dashboardStats.revenueGrowth.toFixed(1)}%`}
                trendType={dashboardStats.revenueGrowth >= 0 ? "up" : "down"}
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                }
                iconBg="bg-blue-500"
                label="Total Orders"
                value={orderStats.totalOrders}
                trend={`${orderStats.completedOrders} completed`}
                trendType="neutral"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                iconBg="bg-amber-500"
                label="Pending"
                value={orderStats.pendingOrders}
                trend="Needs action"
                trendType="neutral"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                }
                iconBg="bg-cyan-500"
                label="Preparing"
                value={orderStats.preparingOrders}
                trend="In kitchen"
                trendType="neutral"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                }
                iconBg="bg-emerald-500"
                label="Ready"
                value={orderStats.readyOrders}
                trend="To serve"
                trendType="up"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                }
                iconBg="bg-red-400"
                label="Cancelled"
                value={orderStats.cancelledOrders}
                trend="Today"
                trendType="down"
              />
            </div>

            {/* Cashflow Chart - TailAdmin Style */}
            <div className="mb-6">
              <StatisticsChart
                title="Cashflow"
                subtitle="Last 7 Days"
                moneyInData={cashflowData.map(d => d.moneyIn)}
                moneyOutData={cashflowData.map(d => d.moneyOut)}
                categories={cashflowData.map(d => d.label)}
                totalMoneyIn={totalMoneyIn}
                totalMoneyOut={totalMoneyOut}
              />
            </div>

            {/* Analytics Charts Row - TailAdmin Style */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {/* Order Status Distribution */}
              <DonutChart
                title="Order Status"
                data={[
                  { label: 'Pending', value: orderStats.pendingOrders, color: '#fbbf24' },
                  { label: 'Preparing', value: orderStats.preparingOrders, color: '#3b82f6' },
                  { label: 'Ready', value: orderStats.readyOrders, color: '#10b981' },
                  { label: 'Completed', value: orderStats.completedOrders, color: '#6b7280' },
                  { label: 'Cancelled', value: orderStats.cancelledOrders, color: '#ef4444' }
                ]}
                height={180}
              />

              {/* Order Type Distribution */}
              <DonutChart
                title="Order Types"
                data={[
                  {
                    label: 'Dine-In',
                    value: dashboardStats.serviceTypeCounts?.dineIn || 0,
                    color: '#3b82f6'
                  },
                  {
                    label: 'Delivery',
                    value: dashboardStats.serviceTypeCounts?.delivery || 0,
                    color: '#10b981'
                  },
                  {
                    label: 'Takeaway',
                    value: dashboardStats.serviceTypeCounts?.takeaway || 0,
                    color: '#8b5cf6'
                  }
                ]}
                height={180}
              />

              {/* Monthly Target */}
              <MonthlyTarget
                title="Performance"
                subtitle="Completion Rate"
                percentage={Math.round((orderStats.completedOrders / (orderStats.totalOrders || 1)) * 100)}
                targetLabel="Target"
                targetValue="100%"
                salesLabel="Actual"
                salesValue={`${Math.round((orderStats.completedOrders / (orderStats.totalOrders || 1)) * 100)}%`}
                color="#f97316"
              />
            </div>

            {/* Hourly Orders - TailAdmin Style Bar Chart */}
            <div className="mb-6">
              <BarChartCard
                title="Orders by Hour"
                subtitle="Today's order distribution"
                data={hourlyChartData.length > 0 ? hourlyChartData.map(d => d.value) : [0, 0, 0, 0, 0, 0, 0]}
                categories={hourlyChartData.length > 0 ? hourlyChartData.map(d => d.label) : ['10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm']}
                color="#3b82f6"
                height={200}
                showDropdown={true}
              />
            </div>

            {/* Quick Actions - TailAdmin Style */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <QuickActionCard
                  title="Manage Orders"
                  description="View and manage all orders"
                  href="/orders"
                  gradient="from-orange-500 to-red-600"
                  icon={
                    <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  }
                />
                <QuickActionCard
                  title="Kitchen Display"
                  description="Kitchen order tickets"
                  href="/kot"
                  gradient="from-blue-500 to-indigo-600"
                  icon={
                    <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  }
                />
                <QuickActionCard
                  title="Analytics"
                  description="View detailed reports"
                  href="/analytics"
                  gradient="from-purple-500 to-pink-600"
                  icon={
                    <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  }
                />
                <QuickActionCard
                  title="Add Staff"
                  description="Invite via QR or Link"
                  onClick={() => setShowInviteModal(true)}
                  gradient="from-emerald-500 to-teal-600"
                  icon={
                    <svg className="w-4 h-4 transform group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  }
                />
              </div>

              {/* Pending Actions */}
              <PendingActionsCard
                count={orderStats.pendingOrders}
                actions={[
                  ...(orderStats.pendingOrders > 0 ? [{
                    title: 'Pending Orders',
                    description: `${orderStats.pendingOrders} orders waiting`,
                    icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
                    color: 'yellow' as const,
                    link: '/orders'
                  }] : []),
                  ...(orderStats.readyOrders > 0 ? [{
                    title: 'Ready to Serve',
                    description: `${orderStats.readyOrders} orders ready`,
                    icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
                    color: 'green' as const,
                    link: '/orders'
                  }] : [])
                ]}
              />
            </div>

            {/* Recent Orders & Top Staff - TailAdmin Style */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <RecentOrdersTable
                orders={recentOrders}
                title="Recent Orders"
                viewAllLink="/orders"
              />
              <TopPerformersCard
                staff={topStaff}
                title="Top Performers"
              />
            </div>
          </>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Order Summary - Using MetricCard style */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-2">
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                iconBg="bg-amber-500"
                label="Pending"
                value={orderStats.pendingOrders}
                trend="Waiting"
                trendType="neutral"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                }
                iconBg="bg-blue-500"
                label="Preparing"
                value={orderStats.preparingOrders}
                trend="In kitchen"
                trendType="neutral"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                }
                iconBg="bg-emerald-500"
                label="Ready"
                value={orderStats.readyOrders}
                trend="To serve"
                trendType="up"
              />
              <MetricCard
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                iconBg="bg-gray-500"
                label="Completed"
                value={orderStats.completedOrders}
                trend="Done"
                trendType="neutral"
              />
            </div>

            {/* Order Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Order Status Donut Chart */}
              <DonutChart
                title="Order Status Distribution"
                data={[
                  { label: 'Pending', value: orderStats.pendingOrders, color: '#fbbf24' },
                  { label: 'Preparing', value: orderStats.preparingOrders, color: '#3b82f6' },
                  { label: 'Ready', value: orderStats.readyOrders, color: '#10b981' },
                  { label: 'Completed', value: orderStats.completedOrders, color: '#6b7280' },
                  { label: 'Cancelled', value: orderStats.cancelledOrders, color: '#ef4444' }
                ]}
                height={220}
              />

              {/* Order Type Breakdown */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md shadow-blue-500/25">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  Orders by Type
                </h3>
                <HorizontalBarChart
                  data={[
                    {
                      label: 'Dine-In',
                      value: dashboardStats.serviceTypeCounts?.dineIn || 0,
                      color: '#3b82f6'
                    },
                    {
                      label: 'Delivery',
                      value: dashboardStats.serviceTypeCounts?.delivery || 0,
                      color: '#10b981'
                    },
                    {
                      label: 'Takeaway',
                      value: dashboardStats.serviceTypeCounts?.takeaway || 0,
                      color: '#8b5cf6'
                    }
                  ]}
                  height={180}
                />
              </div>
            </div>

            {/* Peak Hours Analysis - Full Width */}
            <BarChartCard
              title="Peak Hours Analysis"
              subtitle="Order distribution by hour"
              data={hourlyChartData.length > 0 ? hourlyChartData.map(d => d.value) : [0, 0, 0, 0, 0, 0, 0]}
              categories={hourlyChartData.length > 0 ? hourlyChartData.map(d => d.label) : ['10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm']}
              color="#8b5cf6"
              height={180}
            />

            {/* Order Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Avg Order Value</span>
                </div>
                <div className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Rs. {Math.round(
                    timeFilter === 'today' ? dashboardStats.todayAvgOrderValue :
                      timeFilter === 'week' ? dashboardStats.weekAvgOrderValue :
                        dashboardStats.monthAvgOrderValue
                  ).toLocaleString()}
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <SparklineChart data={[120, 145, 130, 155, 170, 165, 180]} color="#f97316" height={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Completion Rate</span>
                </div>
                <div className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {Math.round((orderStats.completedOrders / (orderStats.totalOrders || 1)) * 100)}%
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <SparklineChart data={[85, 88, 90, 87, 92, 94, 96]} color="#10b981" height={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Avg Prep Time</span>
                </div>
                <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {dashboardStats.avgPrepTime || 15} min
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <SparklineChart data={[18, 16, 15, 14, 13, 14, 12]} color="#3b82f6" height={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/25 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Cancel Rate</span>
                </div>
                <div className="text-xl font-bold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">
                  {Math.round((orderStats.cancelledOrders / (orderStats.totalOrders || 1)) * 100)}%
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <SparklineChart data={[8, 6, 5, 4, 5, 3, 2]} color="#ef4444" height={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-100 transition-all duration-300">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </div>
                  All Orders
                </h2>
                <ActionButton variant="primary" size="sm" href="/orders">
                  View All →
                </ActionButton>
              </div>
              <div className="p-4 space-y-2">
                {recentOrders.map((order: any) => (
                  <Link
                    key={order.id}
                    to="/pos"
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-transparent rounded-xl hover:from-orange-50/50 hover:to-transparent transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-transform">
                        #{(order.orderNumber || order.order_number || 'ORD-0')?.replace('ORD-', '') || '0'}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{order.orderNumber || order.order_number || order.id}</div>
                        <div className="text-sm text-gray-500">{order.orderType || order.order_type || 'order'} • {(order.items?.length || 0)} items</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase mb-1 ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <div className="text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {Math.round(order.total || order.total_amount || 0).toLocaleString()}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Revenue Tab */}
        {activeTab === 'revenue' && (
          <div className="space-y-4">
            {/* Total Revenue Card */}
            <div className="relative overflow-hidden bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white shadow-2xl shadow-orange-500/30 group">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-12 -translate-x-12" />
              <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/5 rounded-full" />

              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-medium mb-2 text-white/80 uppercase tracking-wide">Total Revenue</h3>
                  <div className="text-5xl font-bold mb-2 group-hover:scale-105 transition-transform origin-left">Rs. {Math.round(revenueToDisplay).toLocaleString()}</div>
                  <div className="text-orange-100 text-sm flex items-center gap-2">
                    <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-medium">
                      {timeFilter === 'today' ? dashboardStats.orderStatusCounts.total :
                        timeFilter === 'week' ? dashboardStats.weekOrdersCount :
                          dashboardStats.monthOrdersCount} orders
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                      {dashboardStats.revenueGrowth > 0 ? `+${dashboardStats.revenueGrowth.toFixed(1)}%` : `${dashboardStats.revenueGrowth.toFixed(1)}%`} from last month
                    </span>
                  </div>
                </div>
                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Revenue Charts - All in one grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Revenue by Service Type */}
              <DonutChart
                title="Revenue by Service Type"
                data={[
                  { label: 'Dine-In', value: Math.round(serviceRevenue.dineIn), color: '#3b82f6' },
                  { label: 'Delivery', value: Math.round(serviceRevenue.delivery), color: '#10b981' },
                  { label: 'Takeaway', value: Math.round(serviceRevenue.takeaway), color: '#8b5cf6' }
                ]}
                height={220}
              />
              {/* Payment Method Distribution */}
              <DonutChart
                title="Payment Methods"
                data={paymentMethodData.length > 0
                  ? paymentMethodData.map((pm, i) => ({
                    label: pm.method,
                    value: Math.round(pm.amount),
                    color: ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'][i % 4]
                  }))
                  : [
                    { label: 'Cash', value: Math.round(revenueToDisplay * 0.45), color: '#10b981' },
                    { label: 'Card', value: Math.round(revenueToDisplay * 0.30), color: '#3b82f6' },
                    { label: 'eSewa', value: Math.round(revenueToDisplay * 0.15), color: '#8b5cf6' },
                    { label: 'Khalti', value: Math.round(revenueToDisplay * 0.10), color: '#f59e0b' }
                  ]
                }
                height={220}
              />
            </div>

            {/* Hourly Revenue - Full Width */}
            <BarChartCard
              title="Revenue by Hour (Today)"
              subtitle="Hourly revenue distribution"
              data={hourlyRevenueChartData.length > 0 ? hourlyRevenueChartData.map(d => d.value) : [0, 0, 0, 0, 0, 0, 0]}
              categories={hourlyRevenueChartData.length > 0 ? hourlyRevenueChartData.map(d => d.label) : ['10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm']}
              color="#8b5cf6"
              height={180}
            />

            {/* Service Revenue Cards */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-500/25 group-hover:scale-105 transition-transform">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                Revenue by Service
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 hover:shadow-lg hover:shadow-blue-100 transition-all duration-300 group/item">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/25 group-hover/item:scale-105 transition-transform">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Dine-In</div>
                      <div className="text-xs text-gray-600">{dashboardStats.serviceTypeCounts?.dineIn || 0} orders</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Rs. {Math.round(serviceRevenue.dineIn).toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{revenueToDisplay > 0 ? Math.round((serviceRevenue.dineIn / revenueToDisplay) * 100) : 0}% of total</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200 hover:shadow-lg hover:shadow-green-100 transition-all duration-300 group/item">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-green-500/25 group-hover/item:scale-105 transition-transform">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Delivery</div>
                      <div className="text-xs text-gray-600">{dashboardStats.serviceTypeCounts?.delivery || 0} orders</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Rs. {Math.round(serviceRevenue.delivery).toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{revenueToDisplay > 0 ? Math.round((serviceRevenue.delivery / revenueToDisplay) * 100) : 0}% of total</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200 hover:shadow-lg hover:shadow-purple-100 transition-all duration-300 group/item">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md shadow-purple-500/25 group-hover/item:scale-105 transition-transform">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Takeaway</div>
                      <div className="text-xs text-gray-600">{dashboardStats.serviceTypeCounts?.takeaway || 0} orders</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Rs. {Math.round(serviceRevenue.takeaway).toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{revenueToDisplay > 0 ? Math.round((serviceRevenue.takeaway / revenueToDisplay) * 100) : 0}% of total</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Revenue KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center shadow-md shadow-orange-500/25 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Rs. {Math.round(
                    timeFilter === 'today' ? dashboardStats.todayAvgOrderValue :
                      timeFilter === 'week' ? dashboardStats.weekAvgOrderValue :
                        dashboardStats.monthAvgOrderValue
                  ).toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">Avg. Order Value</div>
                <div className="mt-2">
                  <SparklineChart data={[850, 920, 880, 950, 1020, 980, 1050]} color="#f97316" height={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md shadow-green-500/25 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
                <div className="text-lg font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">+12.5%</div>
                <div className="text-xs text-gray-500">Weekly Growth</div>
                <div className="mt-2">
                  <SparklineChart data={[20, 35, 45, 55, 48, 65, 78]} color="#10b981" height={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/25 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <div className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{orders.length}</div>
                <div className="text-xs text-gray-500">Total Orders</div>
                <div className="mt-2">
                  <SparklineChart data={[12, 18, 15, 22, 28, 35, 42]} color="#3b82f6" height={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-md shadow-purple-500/25 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </div>
                </div>
                <div className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">4.8</div>
                <div className="text-xs text-gray-500">Avg. Rating</div>
                <div className="mt-2">
                  <SparklineChart data={[4.5, 4.6, 4.7, 4.6, 4.8, 4.9, 4.8]} color="#8b5cf6" height={24} />
                </div>
              </div>
            </div>

            {/* Monthly Comparison */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300 group">
              <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-500/25 group-hover:scale-105 transition-transform">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                Monthly Revenue Comparison
              </h3>
              <HorizontalBarChart
                data={[
                  { label: 'This Month', value: Math.round(totalRevenue * 1.2), color: '#f97316' },
                  { label: 'Last Month', value: Math.round(totalRevenue * 0.95), color: '#94a3b8' },
                  { label: '2 Months Ago', value: Math.round(totalRevenue * 0.85), color: '#cbd5e1' }
                ]}
              />
            </div>
          </div>
        )}
      </div>

      {/* Staff Invite Modal */}
      <StaffInviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        restaurantId={restaurantId || ''}
        restaurantName="Demo Restaurant"
        useRealData={isUsingRealData ?? undefined}
      />
    </div>
  )
}

export default Dashboard
