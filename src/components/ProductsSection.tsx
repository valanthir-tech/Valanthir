import { useNavigate } from 'react-router-dom'
import iphoneMockup from '../assets/iphone_mockup.png'

const ProductsSection = () => {
  const navigate = useNavigate()
  
  const products = [
    {
      id: 'dinedex',
      name: 'DineDex',
      tagline: 'Smart Restaurant Management',
      headline: 'Revolutionary restaurant operations, built for efficiency',
      description: 'Complete restaurant management powered by intelligent automation.',
      badge: 'AI Powered',
      previewFeatures: [
        { title: 'Order Tracking', desc: 'Real-time order status and kitchen management for seamless operations.' },
        { title: 'Smart Inventory', desc: 'Automated stock alerts and supplier management with predictive ordering.' },
      ],
      coreFeatures: [
        { 
          title: 'Intelligent POS', 
          desc: 'Smart point-of-sale system that learns your menu patterns and suggests optimizations.',
          icon: 'pos'
        },
        { 
          title: 'Table Management', 
          desc: 'Automatic table assignment and waitlist management for maximum turnover.',
          icon: 'table'
        },
      ],
      stats: [
        { value: '45%', label: 'Faster order processing' },
        { value: '2.5K', label: 'Orders managed daily' },
      ],
      ctaText: 'Learn about DineDex',
      ctaColor: 'bg-red-500 hover:bg-red-600',
      link: '/dinedex',
      available: true,
      mockUI: {
        activeItems: '24 orders active',
        sections: [
          { name: 'ACTIVE ORDERS', items: ['Table 5 - Main Course', 'Table 12 - Appetizers', 'Takeaway #45'] },
          { name: 'KITCHEN', items: ['Preparing', 'Ready', 'Served'] },
        ]
      }
    },
    // {
    //   id: 'ai-calling-agent',
    //   name: 'AI Calling Agent',
    //   tagline: 'Intelligent Voice Assistant',
    //   headline: 'Revolutionary AI calling, built for customer success',
    //   description: 'AI-powered calling system that handles customer interactions 24/7.',
    //   badge: 'Coming Soon',
    //   previewFeatures: [
    //     { title: 'Natural Conversations', desc: 'Human-like voice interactions powered by advanced language models.' },
    //     { title: 'Smart Routing', desc: 'Intelligent call routing based on customer intent and history.' },
    //   ],
    //   coreFeatures: [
    //     { 
    //       title: 'Voice Recognition', 
    //       desc: 'Advanced speech-to-text with 99% accuracy across multiple languages and accents.',
    //       icon: 'voice'
    //     },
    //     { 
    //       title: 'Sentiment Analysis', 
    //       desc: 'Real-time emotion detection to escalate calls when customers need human support.',
    //       icon: 'sentiment'
    //     },
    //   ],
    //   stats: [
    //     { value: '92%', label: 'Call resolution rate' },
    //     { value: '50K', label: 'Calls handled monthly' },
    //   ],
    //   ctaText: 'Learn about AI Calling',
    //   ctaColor: 'bg-blue-500 hover:bg-blue-600',
    //   link: '/ai-calling-agent',
    //   available: false,
    //   mockUI: {
    //     activeItems: '8 calls in queue',
    //     sections: [
    //       { name: 'ACTIVE CALLS', items: ['Appointment booking', 'Support inquiry', 'General info'] },
    //       { name: 'ANALYTICS', items: ['Resolved', 'Escalated', 'Pending'] },
    //     ]
    //   }
    // },
    // {
    //   id: 'inventory-system',
    //   name: 'InventoryFlow',
    //   tagline: 'Smart Inventory Control',
    //   headline: 'Revolutionary inventory tracking, built for accuracy',
    //   description: 'Advanced inventory management with real-time tracking and predictive analytics.',
    //   badge: 'Coming Soon',
    //   previewFeatures: [
    //     { title: 'Real-time Tracking', desc: 'Live inventory updates across all locations and warehouses.' },
    //     { title: 'Predictive Ordering', desc: 'AI-powered reorder suggestions based on sales trends and seasonality.' },
    //   ],
    //   coreFeatures: [
    //     { 
    //       title: 'Barcode Scanning', 
    //       desc: 'Fast and accurate inventory updates with mobile barcode and QR scanning.',
    //       icon: 'barcode'
    //     },
    //     { 
    //       title: 'Waste Reduction', 
    //       desc: 'Smart expiry tracking and FIFO management to minimize waste and losses.',
    //       icon: 'waste'
    //     },
    //   ],
    //   stats: [
    //     { value: '30%', label: 'Reduction in waste' },
    //     { value: '1.2M', label: 'Items tracked daily' },
    //   ],
    //   ctaText: 'Learn about InventoryFlow',
    //   ctaColor: 'bg-cyan-500 hover:bg-cyan-600',
    //   link: '/inventory-system',
    //   available: false,
    //   mockUI: {
    //     activeItems: '156 items low stock',
    //     sections: [
    //       { name: 'STOCK LEVELS', items: ['Vegetables - 89%', 'Proteins - 67%', 'Beverages - 45%'] },
    //       { name: 'ALERTS', items: ['Reorder needed', 'Expiring soon', 'Low stock'] },
    //     ]
    //   }
    // },
  ]

  return (
    <section id="products" className="bg-transparent py-20 sm:py-28 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16 sm:mb-20 lg:mb-24">
          <span className="inline-flex items-center px-5 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-base font-light mb-8">
            OUR PRODUCTS
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-display font-light text-white mb-8">
            Everything You Need to{' '}
            <span className="text-gray-400">Grow Your Business</span>
          </h2>
          <p className="text-xl sm:text-2xl lg:text-3xl text-gray-400 max-w-4xl mx-auto font-light">
            Comprehensive solutions designed to streamline operations, 
            enhance customer experience, and drive growth.
          </p>
        </div>

        {/* Product Cards */}
        <div className="space-y-20 lg:space-y-32">
          {products.map((product, index) => (
            <div 
              key={product.id}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start ${
                index % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              {/* Left Side - iPhone Mockup */}
              <div className={`${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                {product.id === 'dinedex' ? (
                  <img 
                    src={iphoneMockup}
                    alt={`${product.name} iPhone Mockup`}
                    className="w-full h-auto object-contain"
                  />
                ) : (
                  <div className="bg-dark-800 rounded-2xl p-4 sm:p-5 border border-white/5 overflow-hidden">
                    <div className="bg-dark-700/50 rounded-lg p-6 text-center">
                      <p className="text-gray-400 text-sm">Dashboard Preview</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Side - Feature Details */}
              <div className={`${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                {/* Main Headline */}
                <h3 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-display font-light text-white leading-tight mb-8">
                  {product.headline}
                </h3>

                {/* Core Features Section */}
                <div className="mb-8">
                  <h4 className="text-white font-light text-xl mb-6">Core Intelligence Features</h4>
                  <div className="space-y-5">
                    {product.coreFeatures.map((feature, fIdx) => (
                      <div key={fIdx} className="flex gap-4">
                        <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${
                          product.id === 'dinedex' ? 'bg-red-500/10' :
                          product.id === 'ai-calling-agent' ? 'bg-blue-500/10' :
                          'bg-cyan-500/10'
                        }`}>
                          {feature.icon === 'pos' && (
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <rect x="2" y="3" width="20" height="14" rx="2"/>
                              <path d="M8 21h8M12 17v4"/>
                            </svg>
                          )}
                          {feature.icon === 'table' && (
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <rect x="3" y="4" width="18" height="12" rx="2"/>
                              <path d="M3 10h18M8 16v4M16 16v4"/>
                            </svg>
                          )}
                          {feature.icon === 'voice' && (
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                              <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"/>
                            </svg>
                          )}
                          {feature.icon === 'sentiment' && (
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <circle cx="12" cy="12" r="10"/>
                              <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>
                            </svg>
                          )}
                          {feature.icon === 'barcode' && (
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M3 5v14M7 5v14M10 5v14M14 5v14M17 5v14M21 5v14"/>
                            </svg>
                          )}
                          {feature.icon === 'waste' && (
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                            </svg>
                          )}
                        </div>
                        <div>
                          <h5 className="text-white font-light text-lg mb-2">{feature.title}</h5>
                          <p className="text-base text-gray-500 leading-relaxed font-light">{feature.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preview Features */}
                <div className="mb-8">
                  <div className="space-y-6">
                    {product.previewFeatures.map((feature, fIdx) => (
                      <div key={fIdx}>
                        <h4 className="text-white font-light text-xl mb-2">{feature.title}</h4>
                        <p className="text-base text-gray-500 leading-relaxed font-light">{feature.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Explore Link */}
                <div className="mb-8">
                  <button
                    onClick={() => {
                      if (product.available) {
                        // Redirect to dinedex subdomain
                        if (product.id === 'dinedex') {
                          window.location.href = 'https://dinedex.valanthir.com';
                        } else {
                          window.scrollTo(0, 0);
                          navigate(product.link);
                        }
                      }
                    }}
                    disabled={!product.available}
                    className={`flex items-center gap-2 text-base font-light transition-colors ${
                      product.available 
                        ? 'text-white hover:text-gray-300 cursor-pointer' 
                        : 'text-gray-600 cursor-not-allowed'
                    }`}
                  >
                    Explore {product.name.toLowerCase().replace(' ', '-')} features
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </button>
                </div>

                {/* Stats */}
                <div className="flex gap-12 mb-8">
                  {product.stats.map((stat, sIdx) => (
                    <div key={sIdx}>
                      <div className="text-4xl sm:text-5xl lg:text-6xl font-display font-light text-white mb-2">
                        {stat.value}
                      </div>
                      <div className="text-base text-gray-500 font-light">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => {
                    if (product.available) {
                      window.scrollTo(0, 0);
                      navigate(product.link);
                    }
                  }}
                  disabled={!product.available}
                  className={`inline-flex items-center gap-2 px-8 py-4 rounded-full font-light text-lg transition-all ${
                    product.available 
                      ? `${product.ctaColor} text-white hover:shadow-lg` 
                      : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {product.ctaText}
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductsSection
