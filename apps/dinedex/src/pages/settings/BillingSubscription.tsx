import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, Loader } from '@/components/ui'
import { useSubscription } from '@/hooks/api'

const BillingSubscription = () => {
  const navigate = useNavigate()

  const { currentPlan, usage, subscriptionHistory, isLoading } = useSubscription()

  const getUsagePercentage = (current: number, limit: number) => {
    if (limit === 0) return 0
    return (current / limit) * 100
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 80) return 'from-red-500 to-rose-600'
    if (percentage >= 50) return 'from-orange-500 to-amber-600'
    return 'from-green-500 to-emerald-600'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Billing & Subscription"
          subtitle="Manage your subscription and billing information"
          backLink="/settings"
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading subscription..." size="lg" />
          </div>
        ) : (
          <>
            {/* Premium Banner */}
            <div className="bg-gradient-to-r from-orange-500 via-red-500 to-rose-600 rounded-2xl shadow-lg p-6 md:p-8 mb-6 text-white overflow-hidden relative">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
              </div>
              <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold mb-1">DineDex Premium</h2>
                    <p className="text-orange-100">Unlock all premium features for your restaurant</p>
                    <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full mt-3 backdrop-blur-sm">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-bold">{currentPlan.daysRemaining} Days Remaining</span>
                    </div>
                  </div>
                </div>
                <div className="text-left md:text-right">
                  <div className="text-6xl md:text-7xl font-bold">{currentPlan.daysRemaining}</div>
                  <div className="text-orange-100 text-lg">Days Left</div>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mb-6">
              {/* Current Plan Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Current Plan</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600 mb-1">
                      {currentPlan.name}
                    </div>
                    <div className="text-sm text-gray-600">{currentPlan.type}</div>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <div className="text-sm text-gray-500 mb-1">Active Since</div>
                    <div className="text-lg font-bold text-gray-900">{currentPlan.startDate}</div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 space-y-2">
                    <ActionButton
                      variant="primary"
                      size="md"
                      fullWidth
                      onClick={() => navigate('/settings/billing-subscription/renew')}
                      icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                    >
                      Renew Plan
                    </ActionButton>
                    <ActionButton
                      variant="outline"
                      size="md"
                      fullWidth
                      onClick={() => navigate('/settings/billing-subscription/change-plan')}
                    >
                      Change Plan
                    </ActionButton>
                  </div>
                </div>
              </div>

              {/* Usage Details Card */}
              <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  Usage Details
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(usage).map(([key, value]) => {
                    const percentage = getUsagePercentage(value.current, value.limit)
                    return (
                      <div key={key} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-gray-700 capitalize">{key}</span>
                          <span className="text-sm font-bold text-gray-900">
                            {value.current}/{value.limit}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                          <div
                            className={`h-2 rounded-full bg-gradient-to-r ${getUsageColor(percentage)} transition-all`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500">{percentage.toFixed(1)}% used</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Previous Subscription Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  Subscription History
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Plan</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Purchase Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Expiry Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Payment</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {subscriptionHistory.map((subscription) => (
                      <tr key={subscription.id} className="hover:bg-gray-50 transition-all">
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">{subscription.plan_name}</div>
                          <div className="text-sm text-gray-500">₨ {subscription.amount.toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(subscription.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(subscription.expiry_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                            {subscription.payment_method}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${subscription.status === 'expired' ? 'bg-red-100 text-red-700' :
                              subscription.status === 'active' ? 'bg-green-100 text-green-700' :
                                subscription.status === 'cancelled' ? 'bg-gray-100 text-gray-700' :
                                  'bg-blue-100 text-blue-700'
                            }`}>
                            {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-orange-600 hover:text-orange-700 font-semibold text-sm flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Invoice
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {subscriptionHistory.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg font-medium">No subscription history</p>
                  <p className="text-sm">Your subscription history will appear here</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default BillingSubscription
