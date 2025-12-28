import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'

const Revenue = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Revenue & Finance</h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">Track revenue, transactions, and financial reports</p>
          </div>
          
          {/* Hero Revenue Card */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 md:p-8 mb-4 md:mb-6 shadow-lg">
            <div className="flex items-start justify-between">
              <div className="text-white">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm md:text-base opacity-90">Total Revenue</span>
                </div>
                <div className="text-3xl md:text-5xl font-bold mb-2">Rs. 87,500</div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    <span className="text-xs md:text-sm font-semibold">+23.5%</span>
                  </div>
                  <span className="text-xs md:text-sm opacity-75">this month</span>
                </div>
              </div>
              <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Stats Grid - 2 columns mobile, 3 desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
            {/* Monthly Recurring */}
            <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <span className="text-xs md:text-sm text-gray-600">Monthly</span>
              </div>
              <div className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Rs. 59.5K</div>
              <div className="text-xs text-blue-600 font-semibold">Active subscriptions</div>
            </div>

            {/* Average Per Tenant */}
            <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                </div>
                <span className="text-xs md:text-sm text-gray-600">Avg/Tenant</span>
              </div>
              <div className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Rs. 14.6K</div>
              <div className="text-xs text-purple-600 font-semibold">6 active tenants</div>
            </div>

            {/* Pending Payments */}
            <div className="bg-white rounded-xl p-4 md:p-6 border border-orange-200 bg-orange-50 shadow-sm active:scale-95 transition-all col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-xs md:text-sm text-orange-700">Pending</span>
              </div>
              <div className="text-xl md:text-2xl font-bold text-orange-900 mb-1">Rs. 28K</div>
              <div className="text-xs text-orange-700 font-semibold">3 awaiting approval</div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6 overflow-hidden">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <h2 className="text-lg md:text-xl font-bold text-gray-900">Recent Transactions</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {[
                { tenant: 'Himalayan Bistro', amount: 15000, plan: 'Premium', date: '2 hours ago', status: 'completed', method: 'eSewa' },
                { tenant: 'Kathmandu Kitchen', amount: 7500, plan: 'Basic', date: '1 day ago', status: 'completed', method: 'Bank Transfer' },
                { tenant: 'Butwal Bistro', amount: 12000, plan: 'Premium', date: '2 days ago', status: 'pending', method: 'eSewa' },
                { tenant: 'Everest Restaurant', amount: 25000, plan: 'Platinum', date: '3 days ago', status: 'completed', method: 'eSewa' },
              ].map((txn, i) => (
                <div key={i} className="p-4 hover:bg-gray-50 active:bg-gray-100 transition-all">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        txn.status === 'completed' ? 'bg-green-100' : 'bg-orange-100'
                      }`}>
                        {txn.status === 'completed' ? (
                          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                      </div>
                      
                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 truncate">{txn.tenant}</div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 mt-0.5">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${
                            txn.plan === 'Platinum' ? 'bg-yellow-100 text-yellow-700' :
                            txn.plan === 'Premium' ? 'bg-purple-100 text-purple-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {txn.plan}
                          </span>
                          <span>•</span>
                          <span>{txn.method}</span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline">{txn.date}</span>
                        </div>
                        <div className="sm:hidden text-xs text-gray-500 mt-1">{txn.date}</div>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-base md:text-lg font-bold text-green-600">
                        Rs. {txn.amount.toLocaleString()}
                      </div>
                      <div className={`text-xs font-semibold ${
                        txn.status === 'completed' ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {txn.status === 'completed' ? 'Paid' : 'Pending'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue Chart Placeholder */}
          <div className="bg-white rounded-xl p-6 md:p-8 border border-gray-200 text-center shadow-sm">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 md:w-10 md:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Revenue Analytics</h3>
            <p className="text-sm md:text-base text-gray-600">Interactive charts and detailed financial reports coming soon.</p>
          </div>
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Revenue

