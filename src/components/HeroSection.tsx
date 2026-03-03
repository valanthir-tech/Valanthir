import { useEffect, useRef, useState } from 'react'

const HeroSection = () => {
  const heroWrapperRef = useRef<HTMLDivElement>(null)
  const [currentTime, setCurrentTime] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      let hours = now.getHours()
      const minutes = now.getMinutes().toString().padStart(2, '0')
      const ampm = hours >= 12 ? 'PM' : 'AM'
      hours = hours % 12
      hours = hours ? hours : 12
      setCurrentTime(`${hours}:${minutes} ${ampm}`)
    }
    updateTime()
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [])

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
          <div className="animate-fade-in-up" style={{ opacity: 0 }}>
            <h1
              className="text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] font-medium leading-[1.1] tracking-tight mb-6 text-white font-serif"
              style={{ textShadow: '0 0 40px rgba(255,255,255,0.25), 0 0 12px rgba(255,255,255,0.5)' }}
            >
              Valanthir. <br />
              <span className="italic font-light text-gray-300">Built for Nepal.</span>
            </h1>
          </div>

          <div className="animate-fade-in-up-delay" style={{ opacity: 0 }}>
            <p
              className="text-sm sm:text-base md:text-lg text-gray-400 max-w-lg mx-auto mb-12 sm:mb-16 font-light tracking-wide leading-relaxed"
              style={{ textShadow: '0 0 20px rgba(255,255,255,0.15)' }}
            >
              We build the products Nepal's businesses deserve — from stunning websites and AI calling agents to smart POS systems and restaurant management software.
            </p>
          </div>

          <div className="animate-fade-in-up-delay-2 flex flex-col items-center gap-4 sm:gap-6" style={{ opacity: 0 }}>
            <a href="#services" className="relative group cursor-pointer">
              <div className="absolute inset-0 bg-white/10 blur-xl rounded-full opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
              <div className="relative border border-white/20 bg-white/5 backdrop-blur-sm px-6 sm:px-8 py-2.5 sm:py-3 rounded-full flex items-center gap-3 text-[11px] sm:text-xs md:text-sm text-white/80 uppercase tracking-[0.2em] hover:bg-white/10 transition-colors duration-300">
                <span>Enter the Ecosystem</span>
              </div>
            </a>

            <div className="flex items-center gap-4 text-[9px] sm:text-[10px] md:text-xs text-white/40 uppercase tracking-widest mt-6 sm:mt-8 font-mono">
              <span>{currentTime}</span>
              <span className="w-px h-3 bg-white/20" />
              <span>Valanthir Tech</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
