const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-transparent">

      {/* Content - Centered vertically and horizontally */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 text-center flex-1 flex flex-col items-center justify-center pt-24 sm:pt-32 md:pt-40 pb-20">
        {/* Badge */}
        <div className="animate-fade-in-up inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-dark-600/50 border border-white/10 backdrop-blur-sm mb-10">
          <span className="flex items-center gap-2 text-gray-400 text-base font-light">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" className="text-yellow-400"/>
            </svg>
            AI-Powered Solutions
          </span>
          <span className="w-px h-5 bg-white/20" />
          <span className="text-gray-500 text-base font-light">New in v3.0</span>
        </div>

        {/* Main Heading */}
        <h1 className="animate-fade-in-up font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-light text-white mb-8 leading-[1.05] tracking-tight">
          Grow faster with
          <br />
          <span className="text-gray-400">AI at your side</span>
        </h1>

        {/* Subtitle */}
        <p className="animate-fade-in-up-delay text-gray-400 text-lg sm:text-xl md:text-2xl lg:text-3xl max-w-4xl mx-auto leading-relaxed font-light">
          Valanthir is the next-generation platform powered by advanced AI. Get instant 
          solutions, smart automation, and intelligent assistance for your business.
        </p>
      </div>
    </section>
  )
}

export default HeroSection

