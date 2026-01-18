import { Link } from 'react-router-dom'
import { useState } from 'react'
import usePWA from '../hooks/usePWA'
import IOSInstallModal from '../components/shared/IOSInstallModal'


// ============================================================================
// TESTIMONIALS DATA
// ============================================================================
const testimonials = [
  {
    name: 'Rajesh Sharma',
    role: 'Owner, Himalayan Kitchen',
    location: 'Kathmandu',
    quote: 'DineDex transformed our operations. Order processing is 50% faster and we\'ve reduced errors to nearly zero.',
    rating: 5,
  },
  {
    name: 'Priya Thapa',
    role: 'Manager, Everest Cafe',
    location: 'Pokhara',
    quote: 'The real-time analytics help us make smarter decisions. Best investment we\'ve made for our restaurant.',
    rating: 5,
  },
  {
    name: 'Sunil Gurung',
    role: 'Owner, Mountain View Restaurant',
    location: 'Chitwan',
    quote: 'Setup was seamless and the support team is incredible. Our staff learned the system in just one day.',
    rating: 5,
  },
]

// ============================================================================
// FAQ COMPONENT
// ============================================================================
const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const faqs = [
    {
      question: 'Do I need my own hardware for the Soft Setup?',
      answer: 'Yes, with Soft Setup you use your existing devices (computer, tablet, or smartphone). We install our software and train your staff.',
    },
    {
      question: 'What hardware is included in the Hard Setup?',
      answer: 'Hard Setup includes a complete POS terminal, receipt printer, and cash drawer. All hardware is included in the Rs. 30,000 setup fee.',
    },
    {
      question: 'Can I upgrade from Soft Setup to Hard Setup later?',
      answer: 'Absolutely! You can upgrade anytime. You\'ll only pay the difference between the setup fees.',
    },
    {
      question: 'Is there a contract period for the monthly subscription?',
      answer: 'No long-term contracts required. Pay month-to-month at Rs. 7,500. Cancel anytime with 30 days notice.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept Khalti, eSewa, bank transfer, and cash payments.',
    },
    {
      question: 'Do you provide training for my staff?',
      answer: 'Yes! Both Soft and Hard setups include comprehensive staff training. We also provide ongoing support and documentation.',
    },
  ]

  return (
    <section id="faq" className="py-24 sm:py-32 relative">
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-sm font-medium mb-6">
            FAQ
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-6">
            Frequently Asked{' '}
            <span className="text-orange-300">Questions</span>
          </h2>
          <p className="text-xl text-gray-500 font-light">
            Everything you need to know about DineDex
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`rounded-2xl border transition-all duration-300 ${openIndex === index
                ? 'border-orange-200 bg-orange-50/50'
                : 'border-gray-200 bg-white hover:border-orange-200'
                }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between"
              >
                <span className="font-medium text-gray-900 pr-8 text-lg">
                  {faq.question}
                </span>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 flex-shrink-0 ${openIndex === index
                    ? 'bg-orange-500 text-white rotate-180'
                    : 'bg-gray-100 text-gray-600'
                    }`}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                  }`}
              >
                <div className="px-6 pb-5">
                  <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
const DineDexHome = () => {
  const { installApp, isInstallable, isInstalled, showIOSInstructions, closeIOSInstructions } = usePWA()

  return (
    <div className="bg-white relative overflow-hidden">
      {/* iOS Instructions Modal */}
      {showIOSInstructions && (
        <IOSInstallModal
          onClose={closeIOSInstructions}
          themeColor="from-orange-500 to-red-500"
          productName="DineDex"
        />
      )}
      {/* Global Background - Grid + Blobs spread across entire page */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />

        {/* Top area blobs */}
        <div className="absolute top-[5%] right-[20%] w-[600px] h-[600px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        <div className="absolute top-[15%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-orange-100/50 to-red-100/40 rounded-full blur-3xl" />

        {/* Middle-top area blobs */}
        <div className="absolute top-[25%] right-[5%] w-[400px] h-[400px] bg-gradient-to-bl from-red-100/40 to-orange-100/30 rounded-full blur-3xl" />
        <div className="absolute top-[35%] left-[30%] w-[450px] h-[450px] bg-gradient-to-r from-orange-200/40 to-red-100/30 rounded-full blur-3xl" />

        {/* Middle area blobs */}
        <div className="absolute top-[45%] right-[25%] w-[500px] h-[500px] bg-gradient-to-tl from-orange-100/40 to-red-200/30 rounded-full blur-3xl" />
        <div className="absolute top-[55%] left-[5%] w-[400px] h-[400px] bg-gradient-to-br from-red-200/40 to-orange-100/30 rounded-full blur-3xl" />

        {/* Middle-bottom area blobs */}
        <div className="absolute top-[65%] right-[10%] w-[450px] h-[450px] bg-gradient-to-l from-orange-200/40 to-red-100/30 rounded-full blur-3xl" />
        <div className="absolute top-[75%] left-[20%] w-[500px] h-[500px] bg-gradient-to-tr from-red-100/40 to-orange-200/30 rounded-full blur-3xl" />

        {/* Bottom area blobs */}
        <div className="absolute top-[85%] right-[30%] w-[400px] h-[400px] bg-gradient-to-bl from-orange-100/40 to-red-100/30 rounded-full blur-3xl" />
        <div className="absolute top-[90%] left-[0%] w-[550px] h-[550px] bg-gradient-to-r from-red-200/40 to-orange-100/30 rounded-full blur-3xl" />
      </div>

      {/* ====================================================================
          HERO SECTION
      ==================================================================== */}
      <section className="relative min-h-screen flex items-center">

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              {/* Badge */}
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white border border-orange-100 shadow-sm mb-8">
                <span className="flex items-center gap-2 text-orange-600 text-sm font-medium">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
                  </svg>
                  #1 AI Powered Restaurant Management in Nepal
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-light text-gray-900 leading-[1.1] mb-8">
                Run your restaurant{' '}
                <span className="text-orange-300">smarter, not harder</span>
              </h1>

              {/* Description */}
              <p className="text-xl sm:text-2xl text-gray-500 font-light leading-relaxed mb-10 max-w-xl">
                Complete POS, inventory, table management, and analytics.
                Built specifically for Nepali restaurants.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-row gap-3 mb-12 items-center flex-wrap">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full text-base font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  Start Free Trial
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>

                {/* PWA Install Button - Visible on all platforms */}
                {!isInstalled && (
                  <button
                    onClick={installApp}
                    className="group inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-full text-base font-medium hover:border-orange-300 hover:text-orange-600 transition-all duration-300 whitespace-nowrap"
                  >
                    Install App
                    <img
                      src="/icons/favicon.svg"
                      alt=""
                      className="w-5 h-5 object-contain grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                    />
                  </button>
                )}

                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-full text-base font-medium hover:border-orange-300 hover:text-orange-600 transition-all duration-300 whitespace-nowrap"
                >
                  Watch Demo
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex gap-12">
                {[
                  { value: '200+', label: 'Restaurants' },
                  { value: '99%', label: 'Uptime' },
                  { value: '24/7', label: 'Support' },
                ].map((stat, i) => (
                  <div key={i}>
                    <div className="text-3xl sm:text-4xl font-light text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right - Dashboard Preview */}
            <div className="relative">
              {/* Main Card */}
              <div className="relative bg-white rounded-3xl shadow-2xl shadow-gray-200/60 p-6 border border-gray-100">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Today's Overview</div>
                      <div className="text-sm text-gray-500">Live Dashboard</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-full text-sm font-medium">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Live
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { label: 'Orders', value: '156', change: '+12%', color: 'orange' },
                    { label: 'Revenue', value: 'Rs. 89K', change: '+23%', color: 'green' },
                    { label: 'Tables', value: '18/24', change: '75%', color: 'blue' },
                  ].map((item, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-4">
                      <div className="text-sm text-gray-500 mb-1">{item.label}</div>
                      <div className="text-2xl font-semibold text-gray-900">{item.value}</div>
                      <div className={`text-xs mt-1 ${item.color === 'green' ? 'text-green-600' :
                        item.color === 'orange' ? 'text-orange-600' :
                          'text-blue-600'
                        }`}>
                        {item.change}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chart Placeholder */}
                <div className="bg-gradient-to-br from-gray-50 to-orange-50/30 rounded-xl p-4 h-32 flex items-end justify-around">
                  {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                    <div
                      key={i}
                      className="w-6 bg-gradient-to-t from-orange-500 to-red-400 rounded-t-lg transition-all duration-500"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              {/* Floating Cards */}
              <div className="absolute -left-8 top-1/4 bg-white rounded-2xl shadow-xl p-4 border border-gray-100 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">Order #156</div>
                    <div className="text-xs text-gray-500">Completed</div>
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 bottom-20 bg-white rounded-2xl shadow-xl p-4 border border-gray-100 animate-float animation-delay-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">+Rs. 12,500</div>
                    <div className="text-xs text-gray-500">Today's Sales</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* ====================================================================
          FEATURES SECTION
      ==================================================================== */}
      <section id="features" className="py-24 sm:py-32 relative">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="relative text-center mb-20">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-sm font-medium mb-6">
              FEATURES
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-6">
              Everything you need to{' '}
              <span className="text-orange-300">manage your restaurant</span>
            </h2>
            <p className="text-xl text-gray-500 font-light max-w-3xl mx-auto">
              Comprehensive features designed specifically for restaurant operations in Nepal
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Smart POS System',
                description: 'Fast, intuitive point-of-sale with support for multiple payment methods including Khalti and eSewa.',
                icon: (
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                ),
                color: 'orange',
              },
              {
                title: 'Order Management',
                description: 'Handle dine-in, takeaway, and delivery orders seamlessly with real-time kitchen display.',
                icon: (
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                ),
                color: 'blue',
              },
              {
                title: 'Table Management',
                description: 'Visual floor plan, reservations, and automatic table status tracking.',
                icon: (
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                ),
                color: 'purple',
              },
              {
                title: 'Kitchen Display (KOT)',
                description: 'Digital kitchen order tickets with priority management and preparation tracking.',
                icon: (
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                ),
                color: 'green',
              },
              {
                title: 'Inventory Control',
                description: 'Track stock levels, get low-stock alerts, and reduce waste with smart forecasting.',
                icon: (
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                ),
                color: 'cyan',
              },
              {
                title: 'Analytics Dashboard',
                description: 'Real-time insights on sales, popular items, peak hours, and staff performance.',
                icon: (
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                ),
                color: 'red',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group p-8 rounded-3xl bg-white border border-gray-100 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110 ${feature.color === 'orange' ? 'bg-orange-100 text-orange-600' :
                    feature.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                      feature.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                        feature.color === 'green' ? 'bg-green-100 text-green-600' :
                          feature.color === 'cyan' ? 'bg-cyan-100 text-cyan-600' :
                            'bg-red-100 text-red-600'
                    }`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          PRICING SECTION
      ==================================================================== */}
      <section id="pricing" className="py-24 sm:py-32 relative">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="relative text-center mb-20">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-sm font-medium mb-6">
              PRICING
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-6">
              Simple, transparent{' '}
              <span className="text-orange-300">pricing</span>
            </h2>
            <p className="text-xl text-gray-500 font-light max-w-2xl mx-auto">
              Choose the setup that fits your restaurant. All plans include full features and 24/7 support.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Soft Setup */}
            <div className="relative bg-white rounded-3xl p-8 border border-gray-200 hover:border-orange-200 hover:shadow-xl transition-all duration-300 group">
              <div className="mb-8">
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">Soft Setup</h3>
                <p className="text-gray-500">Software only solution</p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-light text-gray-900">Rs. 15,000</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">One-time setup fee</p>
              </div>

              <ul className="space-y-4 mb-8">
                {[
                  'Complete software installation',
                  'Staff training (2 sessions)',
                  'Use your existing devices',
                  'Initial menu setup',
                  'Email support',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-600">{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/signup"
                className="block w-full py-4 px-6 text-center rounded-full border-2 border-gray-200 text-gray-700 font-medium hover:border-orange-500 hover:text-orange-600 transition-all duration-300"
              >
                Get Started
              </Link>
            </div>

            {/* Hard Setup - Popular */}
            <div className="relative bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-8 text-white shadow-2xl shadow-orange-500/25 md:-translate-y-4">
              {/* Popular Badge */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1.5 bg-yellow-400 text-orange-900 rounded-full text-sm font-bold shadow-lg">
                  MOST POPULAR
                </span>
              </div>

              <div className="mb-8 pt-4">
                <h3 className="text-2xl font-semibold mb-2">Hard Setup</h3>
                <p className="text-orange-100">Complete hardware + software</p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-light">Rs. 30,000</span>
                </div>
                <p className="text-sm text-orange-100 mt-2">One-time setup fee</p>
              </div>

              <ul className="space-y-4 mb-8">
                {[
                  'Everything in Soft Setup',
                  'POS terminal hardware',
                  'Thermal receipt printer',
                  'Cash drawer',
                  'On-site installation',
                  'Priority 24/7 support',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-green-300 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-white">{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/signup"
                className="block w-full py-4 px-6 text-center rounded-full bg-white text-orange-600 font-semibold hover:bg-orange-50 transition-all duration-300"
              >
                Get Started
              </Link>
            </div>

            {/* Monthly Subscription */}
            <div className="relative bg-white rounded-3xl p-8 border border-gray-200 hover:border-orange-200 hover:shadow-xl transition-all duration-300 group">
              <div className="mb-8">
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">Monthly Plan</h3>
                <p className="text-gray-500">After setup fee</p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-light text-gray-900">Rs. 7,500</span>
                  <span className="text-gray-500">/mo</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Billed monthly</p>
              </div>

              <ul className="space-y-4 mb-8">
                {[
                  'Unlimited orders',
                  'All premium features',
                  '24/7 technical support',
                  'Free software updates',
                  'Cloud backup',
                  'Multi-device access',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-600">{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/signup"
                className="block w-full py-4 px-6 text-center rounded-full border-2 border-gray-200 text-gray-700 font-medium hover:border-orange-500 hover:text-orange-600 transition-all duration-300"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          HOW IT WORKS SECTION
      ==================================================================== */}
      <section id="how-it-works" className="py-24 sm:py-32 relative">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="relative text-center mb-20">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-sm font-medium mb-6">
              HOW IT WORKS
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-6">
              Get started in{' '}
              <span className="text-orange-300">4 simple steps</span>
            </h2>
          </div>

          {/* Steps */}
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Contact Us',
                description: 'Schedule a free consultation. We\'ll understand your needs and recommend the best solution.',
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'Choose Plan',
                description: 'Select Soft Setup (software only) or Hard Setup (complete hardware + software package).',
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'Installation',
                description: 'Our team installs the system and provides comprehensive training. Takes just 1-2 days.',
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ),
              },
              {
                step: '04',
                title: 'Go Live',
                description: 'Start taking orders, managing inventory, and growing your restaurant business!',
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
              },
            ].map((item, i) => (
              <div key={i} className="relative text-center group">
                {/* Connector Line */}
                {i < 3 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-px bg-gradient-to-r from-orange-200 to-transparent" />
                )}

                {/* Step Number */}
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-100 to-red-50 flex items-center justify-center text-orange-500 group-hover:from-orange-500 group-hover:to-red-500 group-hover:text-white transition-all duration-300">
                  {item.icon}
                </div>

                <div className="text-sm font-bold text-orange-500 mb-2">{item.step}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          TESTIMONIALS SECTION
      ==================================================================== */}
      <section id="testimonials" className="py-24 sm:py-32 relative">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-sm font-medium mb-6">
              TESTIMONIALS
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-6">
              Loved by restaurants{' '}
              <span className="text-orange-300">across Nepal</span>
            </h2>
          </div>

          {/* Testimonials Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-100 transition-all duration-300"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <svg key={j} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                    </svg>
                  ))}
                </div>

                {/* Quote */}
                <p className="text-gray-600 leading-relaxed mb-8 text-lg">
                  "{testimonial.quote}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-semibold text-lg">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.role}</div>
                    <div className="text-xs text-gray-400">{testimonial.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQSection />

      {/* ====================================================================
          CTA SECTION
      ==================================================================== */}
      <section className="py-24 sm:py-32 bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 relative overflow-hidden">
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-orange-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-red-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] bg-orange-300/15 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-white mb-6">
            Ready to transform{' '}
            <span className="text-orange-200">your restaurant?</span>
          </h2>
          <p className="text-xl text-orange-100 mb-10 max-w-2xl mx-auto font-light">
            Join 200+ restaurants across Nepal using DineDex to streamline operations and boost revenue.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-orange-600 rounded-full text-lg font-semibold hover:bg-orange-50 hover:shadow-xl transition-all duration-300"
            >
              Start Free Trial
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white/30 text-white rounded-full text-lg font-medium hover:bg-white/10 transition-all duration-300"
            >
              Contact Sales
            </Link>
          </div>

          {/* Trust Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-xl mx-auto">
            {[
              { value: '200+', label: 'Active Restaurants' },
              { value: '99%', label: 'Satisfaction Rate' },
              { value: '24/7', label: 'Support Available' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl sm:text-4xl font-light text-white mb-1">{stat.value}</div>
                <div className="text-sm text-orange-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default DineDexHome
