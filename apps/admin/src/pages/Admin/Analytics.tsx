import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState } from 'react'

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7d')

  const platformMetrics = {
    totalRevenue: 87500,
    totalTenants: 7,
    activeUsers: 156,
    aiCallsMade: 1247,
    systemUptime: 99.9,
    avgResponseTime: 145,
  }

  const productPerformance = [
    { name: 'DineDex', tenants: 6, revenue: 59500, growth: 23.5, color: 'bg-orange-500' },
    { name: 'InventorIQ', tenants: 3, revenue: 18000, growth: 15.2, color: 'bg-brand-primary' },
    { name: 'ClientConnect', tenants: 2, revenue: 10000, growth: 8.7, color: 'bg-brand-secondary' },
  ]

  const revenueByPlan = [
    { plan: 'Platinum', count: 1, revenue: 25000, percentage: 28.6 },
    { plan: 'Premium', count: 2, revenue: 27000, percentage: 30.9 },
    { plan: 'Basic', count: 2, revenue: 15000, percentage: 17.1 },
    { plan: 'Free', count: 2, revenue: 0, percentage: 0 },
  ]

  const userActivity = [
    { date: 'Nov 3', users: 120, sessions: 340, duration: 28 },
    { date: 'Nov 4', users: 135, sessions: 389, duration: 32 },
    { date: 'Nov 5', users: 128, sessions: 356, duration: 29 },
    { date: 'Nov 6', users: 142, sessions: 412, duration: 35 },
    { date: 'Nov 7', users: 151, sessions: 445, duration: 38 },
    { date: 'Nov 8', users: 148, sessions: 428, duration: 36 },
    { date: 'Nov 9', users: 156, sessions: 467, duration: 41 },
  ]

  const topFeatures = [
    { feature: 'Menu Management', usage: 487, percentage: 89 },
    { feature: 'Order Processing', usage: 456, percentage: 84 },
    { feature: 'Inventory Tracking', usage: 423, percentage: 78 },
    { feature: 'Analytics Dashboard', usage: 398, percentage: 73 },
    { feature: 'AI Insights', usage: 312, percentage: 57 },
    { feature: 'Customer Management', usage: 287, percentage: 53 },
  ]

  const systemHealth = [
    { metric: 'API Response Time', value: '145ms', status: 'good', trend: 'down' },
    { metric: 'Database Load', value: '42%', status: 'good', trend: 'stable' },
    { metric: 'Server CPU', value: '38%', status: 'good', trend: 'up' },
    { metric: 'Memory Usage', value: '67%', status: 'warning', trend: 'up' },
    { metric: 'Error Rate', value: '0.03%', status: 'good', trend: 'down' },
  ]

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Mobile Header */}
          <div className="mb-4 md:mb-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h1 className="text-xl md:text-3xl font-bold text-gray-900">Analytics</h1>
                <p className="text-xs md:text-sm text-gray-600 mt-0.5">Platform insights</p>
              </div>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary bg-white"
              >
                <option value="24h">24h</option>
                <option value="7d">7 days</option>
                <option value="30d">30 days</option>
                <option value="90d">90 days</option>
                <option value="1y">1 year</option>
              </select>
            </div>
          </div>

          {/* Quick Stats Cards - Mobile Optimized */}
          <div className="grid grid-cols-2 gap-3 mb-4 md:mb-6">
            {/* Revenue Card */}
            <div className="col-span-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white shadow-lg active:scale-95 transition-all">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-xs font-medium opacity-90 mb-1">Total Revenue</div>
                  <div className="text-2xl md:text-3xl font-bold mb-1">NPR {platformMetrics.totalRevenue.toLocaleString()}</div>
                  <div className="flex items-center gap-1 text-xs">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                    </svg>
                    <span className="font-semibold">+23.5%</span>
                    <span className="opacity-75">vs last period</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Compact Stats */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Tenants</div>
              </div>
              <div className="text-xl font-bold text-gray-900">{platformMetrics.totalTenants}</div>
              <div className="text-xs text-blue-600 font-semibold">+2 new</div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Users</div>
              </div>
              <div className="text-xl font-bold text-gray-900">{platformMetrics.activeUsers}</div>
              <div className="text-xs text-green-600 font-semibold">+12 today</div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">AI Calls</div>
              </div>
              <div className="text-xl font-bold text-gray-900">{platformMetrics.aiCallsMade}</div>
              <div className="text-xs text-purple-600 font-semibold">+156 new</div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Uptime</div>
              </div>
              <div className="text-xl font-bold text-green-900">{platformMetrics.systemUptime}%</div>
              <div className="text-xs text-green-600 font-semibold">All good</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
            {/* Product Performance */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">Product Performance</h3>
              <div className="space-y-4">
                {productPerformance.map((product, idx) => (
                  <div key={idx}>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${product.color}`}></div>
                        <span className="font-semibold text-sm md:text-base text-gray-900">{product.name}</span>
                      </div>
                      <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm">
                        <span className="text-gray-600">{product.tenants} tenants</span>
                        <span className="font-semibold text-brand-primary">NPR {product.revenue.toLocaleString()}</span>
                        <span className="font-semibold text-green-600">+{product.growth}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className={`${product.color} h-2 rounded-full`} style={{ width: `${product.growth * 3}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue by Plan */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">Revenue by Plan</h3>
              <div className="space-y-4">
                {revenueByPlan.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center text-xs md:text-sm font-bold ${
                        item.plan === 'Platinum' ? 'bg-yellow-100 text-yellow-700' :
                        item.plan === 'Premium' ? 'bg-purple-100 text-purple-700' :
                        item.plan === 'Basic' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {item.count}
                      </div>
                      <div>
                        <div className="font-semibold text-sm md:text-base text-gray-900">{item.plan}</div>
                        <div className="text-xs text-gray-500">{item.percentage}% of total</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-xs md:text-sm text-brand-primary">NPR {item.revenue.toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
            {/* User Activity Trend */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">User Activity Trend</h3>
              <div className="space-y-2 md:space-y-3 overflow-x-auto">
                {userActivity.map((day, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0 min-w-max md:min-w-0">
                    <div className="font-medium text-sm md:text-base text-gray-700 w-16">{day.date}</div>
                    <div className="flex items-center gap-4 md:gap-6 text-xs md:text-sm">
                      <div>
                        <span className="text-gray-500">Users: </span>
                        <span className="font-semibold text-gray-900">{day.users}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Sessions: </span>
                        <span className="font-semibold text-gray-900">{day.sessions}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Avg: </span>
                        <span className="font-semibold text-gray-900">{day.duration}m</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Features */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">Most Used Features</h3>
              <div className="space-y-3 md:space-y-4">
                {topFeatures.map((feature, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs md:text-sm font-medium text-gray-900">{feature.feature}</span>
                      <span className="text-xs md:text-sm text-gray-600">{feature.usage} uses</span>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="bg-brand-primary h-2 rounded-full transition-all" style={{ width: `${feature.percentage}%` }}></div>
                      </div>
                      <span className="text-xs md:text-sm font-semibold text-brand-primary w-10 md:w-12">{feature.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Health */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
            <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">System Health</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
              {systemHealth.map((item, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-3 md:p-4 active:scale-95 transition-all">
                  <div className="flex items-center justify-between mb-1 md:mb-2">
                    <div className="text-xs md:text-sm text-gray-600 truncate">{item.metric}</div>
                    {item.trend === 'down' && (
                      <svg className="w-3 h-3 md:w-4 md:h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                      </svg>
                    )}
                    {item.trend === 'up' && (
                      <svg className="w-3 h-3 md:w-4 md:h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    )}
                    {item.trend === 'stable' && (
                      <svg className="w-3 h-3 md:w-4 md:h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
                      </svg>
                    )}
                  </div>
                  <div className={`text-lg md:text-2xl font-bold mb-0.5 md:mb-1 ${
                    item.status === 'good' ? 'text-green-600' :
                    item.status === 'warning' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {item.value}
                  </div>
                  <div className={`text-xs font-semibold uppercase ${
                    item.status === 'good' ? 'text-green-600' :
                    item.status === 'warning' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {item.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Analytics

