import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Expertise', href: '#features' },
  { label: 'Craft', href: '#process' },
  { label: 'Work', href: '#works' },
  { label: 'Contact', href: '#contact' },
]

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled || mobileMenuOpen
            ? 'py-3 bg-[#050505]/95 backdrop-blur-xl border-b border-white/10'
            : 'py-4 md:py-6 bg-gradient-to-b from-[#050505]/85 via-[#050505]/40 to-transparent'
        }`}
      >
        <div className="container mx-auto px-6 max-w-7xl flex items-center justify-between gap-4">
          {/* Brand Mark */}
          <a
            href="#"
            className="flex items-center gap-3 group rounded-md focus-ring py-1"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="font-display font-bold text-xl md:text-2xl tracking-tighter uppercase text-white group-hover:opacity-80 transition-opacity">
              Valanthir
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              Available
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-8 text-xs font-mono uppercase tracking-widest text-white/75">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-white transition-colors duration-200 relative py-2 focus-ring rounded-sm after:absolute after:bottom-1 after:left-0 after:w-0 after:h-[1px] after:bg-white hover:after:w-full after:transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href="mailto:contact@valanthir.com"
              className="group relative inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 rounded-full text-xs font-mono uppercase tracking-wider text-white border border-white/35 bg-[#050505]/80 backdrop-blur-md hover:border-white hover:bg-white hover:text-black transition-all duration-200 focus-ring whitespace-nowrap"
            >
              <span>Let&apos;s talk</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setMobileMenuOpen(false)
              }}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/25 bg-[#050505]/80 backdrop-blur-md text-white hover:border-white transition-colors focus-ring"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Opaque Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-[#050505] flex flex-col justify-between pt-28 pb-10 px-6 md:hidden overflow-y-auto"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-white/50 mb-4">
                Navigation
              </span>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white hover:text-white/75 transition-colors py-2 min-h-[52px] flex items-center justify-between border-b border-white/10 focus-ring"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-5 h-5 text-white/40" aria-hidden="true" />
                </a>
              ))}
            </nav>

            <div className="border-t border-white/15 pt-6 mt-8 flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-white/55">
                Direct Inquiry
              </span>
              <a
                href="mailto:contact@valanthir.com"
                onClick={() => setMobileMenuOpen(false)}
                className="font-display text-2xl font-bold text-white hover:underline py-2 min-h-[44px] inline-flex items-center focus-ring"
              >
                contact@valanthir.com
              </a>
              <span className="text-xs text-white/55 font-mono">
                Kathmandu, Nepal · Remote-first studio
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar
