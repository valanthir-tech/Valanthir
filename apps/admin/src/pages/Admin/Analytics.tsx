import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState } from 'react'
import { useAnalytics } from '@/hooks/api/useAnalytics'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

const Analytics = () => {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d' | '1y'>('7d')

  const {
    metrics,
    productPerformance,
    timeRangeData,
    featureUsage,
    loading,
    error
  } = useAnalytics({ timeRange })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-red-500">Error loading analytics: {error}</div>
      </div>
    )
  }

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
                onChange={(e) => setTimeRange(e.target.value as any)}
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
                  <div className="text-2xl md:text-3xl font-bold mb-1">Rs. {metrics?.totalRevenue.toLocaleString()}</div>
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

            {/* Tenants Stats */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Tenants</div>
              </div>
              <div className="text-xl font-bold text-gray-900">{metrics?.totalTenants}</div>
              <div className="text-xs text-blue-600 font-semibold">+2 new</div>
            </div>

            {/* Active Users */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Users</div>
              </div>
              <div className="text-xl font-bold text-gray-900">{metrics?.activeUsers}</div>
              <div className="text-xs text-green-600 font-semibold">+12 today</div>
            </div>

            {/* Total Orders */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Orders</div>
              </div>
              <div className="text-xl font-bold text-gray-900">{metrics?.totalOrders}</div>
              <div className="text-xs text-purple-600 font-semibold">+156 new</div>
            </div>

            {/* Uptime */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-xs text-gray-600">Uptime</div>
              </div>
              <div className="text-xl font-bold text-green-900">{metrics?.systemUptime}%</div>
              <div className="text-xs text-green-600 font-semibold">All good</div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
            {/* Revenue Trend Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">Revenue Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeRangeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Orders Bar Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">Orders by Day</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeRangeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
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
                        <span className="font-semibold text-brand-primary">Rs. {product.revenue.toLocaleString()}</span>
                        <span className="font-semibold text-green-600">+{product.growth}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className={`${product.color} h-2 rounded-full`} style={{ width: `${Math.min(product.growth * 5, 100)}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Features */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-4">Most Used Features</h3>
              <div className="space-y-3 md:space-y-4">
                {featureUsage.map((feature, idx) => (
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
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Analytics
