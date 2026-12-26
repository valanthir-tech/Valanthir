import { useState, useEffect } from 'react'

const Footer = () => {
  const [time, setTime] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }
      setTime(new Intl.DateTimeFormat('en-US', options).format(now))
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <footer className="py-10 md:py-12 border-t border-white/10 bg-[#050505] text-white/70 text-xs font-mono">
      <div className="container mx-auto px-6 max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand & Location */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4 text-center sm:text-left">
          <span className="font-display font-bold text-lg uppercase tracking-tight text-white">
            Valanthir
          </span>
          <span className="hidden sm:inline text-white/25" aria-hidden="true">/</span>
          <span>Kathmandu, Nepal</span>
          <span className="hidden sm:inline text-white/25" aria-hidden="true">/</span>
          <span className="text-white/85 tabular-nums">
            {time ? `${time} NPT` : 'Kathmandu Time'}
          </span>
        </div>

        {/* Social Links */}
        <nav aria-label="Social links" className="flex items-center gap-2 sm:gap-4 uppercase tracking-widest text-[11px]">
          <a
            href="https://wa.me/9779813957139?text=Hi%20Valanthir%2C%20I%20want%20to%20talk%20about%20a%20project."
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 inline-flex items-center text-white/75 hover:text-white transition-colors duration-200 focus-ring rounded-md"
          >
            WhatsApp
          </a>
          <a
            href="https://www.instagram.com/valanthir/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 inline-flex items-center text-white/75 hover:text-white transition-colors duration-200 focus-ring rounded-md"
          >
            Instagram
          </a>
          <a
            href="https://www.linkedin.com/company/valanthir/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 inline-flex items-center text-white/75 hover:text-white transition-colors duration-200 focus-ring rounded-md"
          >
            LinkedIn
          </a>
        </nav>

        {/* Copyright */}
        <div className="text-white/55 text-[11px] tracking-wider">
          &copy; {new Date().getFullYear()} Valanthir Studio. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
