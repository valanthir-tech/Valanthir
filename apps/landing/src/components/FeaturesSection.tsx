const FeaturesSection = () => {
  const features = [
    {
      title: 'Real-Time Analytics',
      description: 'Monitor your business performance with live dashboards and detailed insights.',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      title: 'Cloud-Based Platform',
      description: 'Access your data anywhere, anytime with our secure cloud infrastructure.',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
        </svg>
      ),
    },
    {
      title: 'Automated Workflows',
      description: 'Save time with intelligent automation for repetitive tasks and processes.',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: 'Team Collaboration',
      description: 'Work together seamlessly with built-in communication and sharing tools.',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      title: 'Advanced Security',
      description: 'Enterprise-grade security with encryption, backups, and compliance.',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
    {
      title: 'Mobile Apps',
      description: 'Native iOS and Android apps for managing your business on the go.',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
    },
  ]

  return (
    <section id="features" className="section bg-transparent relative overflow-hidden">
      {/* Subtle background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
      </div>
      
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center mb-14 sm:mb-16 lg:mb-20 px-2 sm:px-0">
          <span className="inline-flex items-center px-5 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-base font-light mb-8">
            WHY CHOOSE US
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-display font-light text-white mb-8">
            Everything You Need in{' '}
            <span className="text-gray-400">One Platform</span>
          </h2>
          <p className="text-xl sm:text-2xl lg:text-3xl text-gray-400 max-w-4xl mx-auto font-light">
            Built for modern businesses who want to grow faster, work smarter, 
            and stay ahead of the competition.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-20">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group glass-card p-6 sm:p-8 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white/10 flex items-center justify-center text-white mb-6 sm:mb-8 group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-light text-white mb-4">
                {feature.title}
              </h3>
              <p className="text-base sm:text-lg lg:text-xl text-gray-400 leading-relaxed font-light">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Feature Highlight */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 items-center">
          <div className="px-2 sm:px-0">
            <span className="inline-flex items-center px-5 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-base font-light mb-8">
              INNOVATION
            </span>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-display font-light text-white mb-8">
              Built for the Future of Business
            </h3>
            <p className="text-lg sm:text-xl lg:text-2xl text-gray-400 mb-10 leading-relaxed font-light">
              Our platform leverages cutting-edge technology to deliver solutions 
              that adapt to your needs and scale with your growth.
            </p>
            <ul className="space-y-5 mb-10">
              {[
                'AI-powered insights and recommendations',
                'Seamless integrations with 100+ tools',
                'Customizable workflows and automation',
                'Enterprise-grade performance and reliability',
              ].map((item, i) => (
                <li key={i} className="flex items-start">
                  <svg className="w-6 h-6 sm:w-7 sm:h-7 text-green-500 mr-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-base sm:text-lg lg:text-xl text-gray-300 font-light">{item}</span>
                </li>
              ))}
            </ul>
            <a
              href="#features"
              className="inline-flex items-center gap-3 bg-white text-dark-900 px-8 py-4 rounded-full text-lg font-light hover:bg-gray-100 transition-all duration-300 hover:shadow-lg hover:shadow-white/10"
            >
              Explore All Features
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
          </div>

          <div className="relative px-2 sm:px-0">
            <div className="relative z-10 glass-card p-6 sm:p-8">
              {/* Feature illustration */}
              <div className="space-y-4">
                {[
                  { color: 'bg-gradient-to-r from-blue-500 to-purple-500', label: 'AI Processing' },
                  { color: 'bg-gradient-to-r from-cyan-500 to-teal-500', label: 'Cloud Sync' },
                  { color: 'bg-gradient-to-r from-orange-500 to-red-500', label: 'Real-time Updates' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors duration-200">
                    <div className="flex items-center space-x-4 min-w-0 flex-1">
                      <div className={`w-10 h-10 ${item.color} rounded-lg flex-shrink-0`}></div>
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="h-2 w-24 bg-white/20 rounded"></div>
                        <div className="text-xs text-gray-500">{item.label}</div>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ))}
                
                {/* Progress indicator */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400">System Performance</span>
                    <span className="text-sm text-white font-semibold">98.5%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-[98.5%] bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-radial from-white/5 via-transparent to-transparent rounded-2xl filter blur-2xl transform scale-110"></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
