import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import React from 'react'
import { useToast } from '@/contexts/ToastContext'

interface SetupPlan {
  id: string
  name: string
  description: string
  price: number
  priceLabel: string
  isPopular?: boolean
  features: string[]
}

const ChangePlan = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const [comparisonPeriod, setComparisonPeriod] = useState<'1-year' | '6-months'>('1-year')
  const [showComparison, setShowComparison] = useState(false)

  const setupPlans: SetupPlan[] = [
    {
      id: 'soft-setup',
      name: 'Soft Setup',
      description: 'Software only solution',
      price: 15000,
      priceLabel: 'One-time setup fee',
      features: [
        'Complete software installation',
        'Staff training (2 sessions)',
        'Use your existing devices',
        'Initial menu setup'
      ]
    },
    {
      id: 'hard-setup',
      name: 'Hard Setup',
      description: 'Complete hardware + software',
      price: 30000,
      priceLabel: 'One-time setup fee',
      isPopular: true,
      features: [
        'Everything in Soft Setup',
        'POS terminal hardware',
        'Receipt printer',
        'Cash drawer',
        'On-site installation'
      ]
    },
    {
      id: 'monthly-plan',
      name: 'Monthly Plan',
      description: 'Subscription service',
      price: 7500,
      priceLabel: '/month',
      features: [
        'Unlimited orders',
        'All premium features',
        '24/7 technical support',
        'Free software updates',
        'Cloud backup'
      ]
    }
  ]

  const comparisonFeatures = [
    {
      category: 'Orders',
      features: [
        { name: 'Dine In Orders', free: 'yes', basic: 'yes', premium: 'yes', platinum: 'yes' },
        { name: 'Delivery Orders', free: '100/month', basic: 'Unlimited', premium: 'Unlimited', platinum: 'Unlimited' },
        { name: 'Reservation Orders', free: 'yes', basic: 'yes', premium: 'yes', platinum: 'yes' },
        { name: 'Digital Menu Orders', free: 'yes', basic: 'yes', premium: 'yes', platinum: 'yes' },
        { name: 'Customer Orders', free: 'no', basic: 'yes', premium: 'yes', platinum: 'yes' },
        { name: 'KOT History', free: 'no', basic: 'yes', premium: 'yes', platinum: 'yes' }
      ]
    },
    {
      category: 'Menu',
      features: [
        { name: 'Dishes', free: '100', basic: '500', premium: '1000', platinum: 'Unlimited' },
        { name: 'Categories', free: '10', basic: '20', premium: '100', platinum: '100' },
        { name: 'Add-Ons', free: '5', basic: '50', premium: '250', platinum: '500' },
        { name: 'Submenus', free: '3', basic: '3', premium: '20', platinum: '50' },
        { name: 'Menusets', free: '1', basic: '1', premium: '5', platinum: '10' }
      ]
    },
    {
      category: 'Table & Spaces',
      features: [
        { name: 'Table', free: '10', basic: '20', premium: '50', platinum: 'Unlimited' },
        { name: 'Spaces', free: 'no', basic: '5', premium: '10', platinum: '50' }
      ]
    },
    {
      category: 'Finance',
      features: [
        { name: 'Day Book', free: 'no', basic: 'yes', premium: 'yes', platinum: 'yes' },
        { name: 'Income & Expense', free: 'no', basic: '5/day', premium: '50/day', platinum: 'Unlimited' },
        { name: 'Payment In & Out', free: 'no', basic: '5/day', premium: '50/day', platinum: 'Unlimited' },
        { name: 'Payment Accounts', free: 'no', basic: '3', premium: '5', platinum: '20' },
        { name: 'Payment Modes', free: 'no', basic: '3', premium: '5', platinum: '20' },
        { name: 'Reports', free: 'no', basic: 'Basic', premium: 'Advanced', platinum: 'Advanced' }
      ]
    },
    {
      category: 'Inventory',
      features: [
        { name: 'Stock Listings', free: 'no', basic: '100', premium: '1000', platinum: 'Unlimited' },
        { name: 'Automatic Inventory', free: 'no', basic: 'no', premium: 'yes', platinum: 'yes' }
      ]
    },
    {
      category: 'Parties',
      features: [
        { name: 'Staffs', free: '2', basic: '5', premium: '24', platinum: 'Unlimited' },
        { name: 'Suppliers', free: 'no', basic: '100', premium: '500', platinum: 'Unlimited' },
        { name: 'Customers', free: '10', basic: '30', premium: '500', platinum: 'Unlimited' }
      ]
    },
    {
      category: 'Setting',
      features: [
        { name: 'Custom User Roles', free: 'no', basic: 'no', premium: 'yes', platinum: 'yes' },
        { name: 'KOT Types', free: '2', basic: '5', premium: '20', platinum: '50' },
        { name: 'Printers', free: '2', basic: '5', premium: '10', platinum: '50' }
      ]
    },
    {
      category: 'Other',
      features: [
        { name: 'Support', free: 'Community', basic: 'Local Business Hours', premium: 'Local Business Hours', platinum: '24/7 Premium Support' },
        { name: 'Storage', free: '100 MB', basic: '10 GB', premium: '250 GB', platinum: 'Unlimited' },
        { name: 'Activity Logs', free: '15 days', basic: '30 days', premium: 'Unlimited', platinum: 'Unlimited' },
        { name: 'Trash', free: '15 days', basic: '30 days', premium: '60 days', platinum: '90 days' }
      ]
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-5">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dinedex/settings/billing-subscription')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Choose Your Setup</h1>
              <p className="text-sm text-gray-500">Select the setup that best fits your restaurant needs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 max-w-7xl mx-auto">
        {/* Description */}
        <div className="text-center mb-10">
          <p className="text-gray-600 text-lg">
            Choose the setup that fits your restaurant. All plans include full features and 24/7 support.
          </p>
        </div>

        {/* Setup Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {setupPlans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all hover:shadow-xl ${
                plan.isPopular
                  ? 'border-orange-500 bg-gradient-to-br from-orange-500 to-red-500 text-white scale-105'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Popular Badge */}
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-yellow-400 text-gray-900 px-6 py-1.5 rounded-full font-bold text-sm uppercase shadow-md">
                    Popular
                  </div>
                </div>
              )}

              <div className="p-8">
                {/* Plan Header */}
                <div className="mb-6">
                  <h3 className={`text-2xl font-bold mb-2 ${plan.isPopular ? 'text-white' : 'text-gray-900'}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm ${plan.isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                    {plan.description}
                  </p>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-bold ${plan.isPopular ? 'text-white' : 'text-orange-600'}`}>
                      ₨{plan.price.toLocaleString()}
                    </span>
                    <span className={`text-lg ${plan.isPopular ? 'text-white/90' : 'text-gray-600'}`}>
                      {plan.id === 'monthly-plan' ? '/month' : ''}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 ${plan.isPopular ? 'text-white/80' : 'text-gray-500'}`}>
                    {plan.id === 'monthly-plan' ? 'After setup fee' : plan.priceLabel}
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <svg 
                        className={`w-5 h-5 flex-shrink-0 mt-0.5 ${plan.isPopular ? 'text-white' : 'text-green-600'}`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className={`text-sm ${plan.isPopular ? 'text-white' : 'text-gray-700'}`}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <button
                  onClick={() => {
                    toast.success('Plan Selected', `You selected ${plan.name}`)
                  }}
                  className={`w-full px-6 py-3 rounded-lg font-bold transition-all ${
                    plan.isPopular
                      ? 'bg-white text-orange-600 hover:bg-gray-100'
                      : 'bg-white text-orange-600 border-2 border-orange-600 hover:bg-orange-50'
                  }`}
                >
                  Get Started
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Toggle */}
        <div className="text-center my-12">
          <button
            onClick={() => setShowComparison(!showComparison)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
          >
            {showComparison ? 'Hide' : 'Show'} Plans and Features Comparison
            <svg
              className={`w-5 h-5 transition-transform ${showComparison ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Comparison Table */}
        {showComparison && (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-md">
            {/* Comparison Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Plans and features</h2>
                <div className="inline-flex bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button
                    onClick={() => setComparisonPeriod('1-year')}
                    className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
                      comparisonPeriod === '1-year'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    1 Year
                  </button>
                  <button
                    onClick={() => setComparisonPeriod('6-months')}
                    className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
                      comparisonPeriod === '6-months'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    6 Months
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Compare the features and benefits of each plan to find the best fit for your restaurant.
              </p>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Table Header */}
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900 w-1/5">Feature</th>
                    <th className="px-6 py-4 text-center border-l border-gray-200 w-1/5">
                      <div className="font-bold text-gray-900">Free</div>
                      <div className="text-xs text-gray-500 mt-1">Free Forever</div>
                      <button className="mt-2 px-4 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50">
                        Downgrade Plan
                      </button>
                    </th>
                    <th className="px-6 py-4 text-center border-l border-gray-200 w-1/5">
                      <div className="font-bold text-gray-900">Basic</div>
                      <div className="text-xs text-gray-500 mt-1">
                        ₨{comparisonPeriod === '1-year' ? '10,000' : '5,500'}/
                        {comparisonPeriod === '1-year' ? '1 Year' : '6 Months'}
                      </div>
                      <button className="mt-2 px-4 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50">
                        Downgrade Plan
                      </button>
                    </th>
                    <th className="px-6 py-4 text-center border-l border-gray-200 w-1/5 bg-orange-50">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="font-bold text-gray-900">Premium</span>
                      </div>
                      <div className="text-xs text-orange-600 font-semibold mb-1">Recommended</div>
                      <div className="text-xs text-gray-500 mb-2">
                        ₨{comparisonPeriod === '1-year' ? '24,000' : '15,000'}/
                        {comparisonPeriod === '1-year' ? '1 Year' : '6 Months'}
                      </div>
                      <button className="px-4 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-semibold hover:bg-orange-600">
                        Renew Plan
                      </button>
                    </th>
                    <th className="px-6 py-4 text-center border-l border-gray-200 w-1/5">
                      <div className="font-bold text-gray-900">Platinum</div>
                      <div className="text-xs text-gray-500 mt-1">
                        ₨{comparisonPeriod === '1-year' ? '48,000' : '28,000'}/
                        {comparisonPeriod === '1-year' ? '1 Year' : '6 Months'}
                      </div>
                      <button className="mt-2 px-4 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg text-xs font-semibold hover:from-orange-600 hover:to-red-600">
                        Upgrade Plan
                      </button>
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                  {comparisonFeatures.map((category, categoryIndex) => (
                    <React.Fragment key={categoryIndex}>
                      {/* Category Header */}
                      <tr className="bg-gray-50">
                        <td colSpan={5} className="px-6 py-3 text-sm font-bold text-gray-900 border-t border-gray-200">
                          {category.category}
                        </td>
                      </tr>
                      {/* Features */}
                      {category.features.map((feature, featureIndex) => (
                        <tr key={featureIndex} className="border-t border-gray-200 hover:bg-gray-50">
                          <td className="px-6 py-3 text-sm text-gray-700">{feature.name}</td>
                          <td className="px-6 py-3 text-sm text-center border-l border-gray-200">
                            {feature.free === 'yes' ? (
                              <svg className="w-5 h-5 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : feature.free === 'no' ? (
                              <svg className="w-5 h-5 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            ) : (
                              <span className="text-gray-900">{feature.free}</span>
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm text-center border-l border-gray-200">
                            {feature.basic === 'yes' ? (
                              <svg className="w-5 h-5 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : feature.basic === 'no' ? (
                              <svg className="w-5 h-5 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            ) : (
                              <span className="text-gray-900">{feature.basic}</span>
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm text-center border-l border-gray-200 bg-orange-50">
                            {feature.premium === 'yes' ? (
                              <svg className="w-5 h-5 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : feature.premium === 'no' ? (
                              <svg className="w-5 h-5 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            ) : (
                              <span className="text-gray-900 font-semibold">{feature.premium}</span>
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm text-center border-l border-gray-200">
                            {feature.platinum === 'yes' ? (
                              <svg className="w-5 h-5 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : feature.platinum === 'no' ? (
                              <svg className="w-5 h-5 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            ) : (
                              <span className="text-gray-900">{feature.platinum}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChangePlan
