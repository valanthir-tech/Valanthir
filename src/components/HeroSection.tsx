import { useEffect, useRef, useState } from 'react'

const HeroSection = () => {
  const heroWrapperRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const handleScroll = () => {
      if (!heroWrapperRef.current) return
      const scrolled = window.scrollY
      if (scrolled < 1000) {
        heroWrapperRef.current.style.transform = `translateY(${scrolled * 0.4}px)`
        heroWrapperRef.current.style.opacity = `${Math.max(0, 1 - scrolled / 600)}`
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-32 pb-20 bg-[#050505]">
      {/* Background Atmosphere — grayscale */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <div className="absolute top-0 left-0 w-full h-full opacity-40 mix-blend-screen grayscale">
          <img
            src="https://framerusercontent.com/images/9zvwRJAavKKacVyhFCwHyXW1U.png?width=1536&height=1024"
            alt=""
            className="w-full h-full object-cover object-center opacity-80"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050505] z-10" />
      </div>

      {/* Hero Content */}
      <div className="container mx-auto px-6 relative text-center flex flex-col items-center justify-center h-full" style={{ zIndex: 20 }}>
        <div ref={heroWrapperRef} className="max-w-4xl mx-auto">
          <div className="animate-fade-in-up flex flex-col items-center gap-4 mb-6" style={{ opacity: 0 }}>
            <span className="text-white/50 text-xs sm:text-sm uppercase tracking-[0.3em] font-medium">Software Studio · Kathmandu · Est. 2024</span>
            <h1
              className="text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] font-medium leading-[1.1] tracking-tight text-white font-serif"
              style={{ textShadow: '0 0 40px rgba(255,255,255,0.25), 0 0 12px rgba(255,255,255,0.5)' }}
            >
              We design, build <br />
              <span className="italic font-light text-gray-300">&amp; scale digital products.</span>
            </h1>
          </div>

          <div className="animate-fade-in-up-delay" style={{ opacity: 0 }}>
            <p
              className="text-sm sm:text-base md:text-lg text-gray-400 max-w-2xl mx-auto mb-12 sm:mb-16 font-light tracking-wide leading-relaxed"
              style={{ textShadow: '0 0 20px rgba(255,255,255,0.15)' }}
            >
              From lightning-fast web platforms to custom mobile applications and robust administrative dashboards. We engineer solutions to the highest standards, because we run our own successful products on the exact same architecture.
            </p>
          </div>

          <div className="animate-fade-in-up-delay-2 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6" style={{ opacity: 0 }}>
            <a href="#contact" className="relative group cursor-pointer w-full sm:w-auto">
              <div className="absolute inset-0 bg-white/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative border border-white bg-white px-8 py-3.5 rounded-full flex items-center justify-center text-sm text-black uppercase tracking-widest font-medium hover:scale-105 transition-transform duration-300">
                Start a project
              </div>
            </a>
            
            <a href="#works" className="relative group cursor-pointer w-full sm:w-auto">
              <div className="absolute inset-0 bg-white/5 blur-lg rounded-full opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
              <div className="relative border border-white/20 bg-white/5 backdrop-blur-sm px-8 py-3.5 rounded-full flex items-center justify-center text-sm text-white/80 uppercase tracking-widest font-medium hover:bg-white/10 hover:border-white/30 transition-all duration-300">
                Explore our products
              </div>
            </a>

            <a href="#process" className="text-sm text-white/60 hover:text-white uppercase tracking-widest transition-colors duration-300 font-medium underline underline-offset-8 decoration-white/20 hover:decoration-white/50 py-3.5">
              Discover our process
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
