import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

// TODO: Add proper logo asset
const valanthirWhite = '/logo-white.svg'

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 sm:py-5">
      <div
        className={`mx-auto max-w-4xl transition-all duration-500 ease-out rounded-full ${
          isScrolled
            ? 'bg-dark-700/80 backdrop-blur-2xl border border-white/10 shadow-lg shadow-black/20 py-2.5 px-4 sm:px-6'
            : 'bg-dark-700/60 backdrop-blur-xl border border-white/5 py-3 px-5 sm:px-8'
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center group cursor-pointer">
            <img 
              src={valanthirWhite} 
              alt="Valanthir" 
              className="h-6 sm:h-7 md:h-8 w-auto object-contain transition-all duration-300 group-hover:opacity-80 group-hover:scale-105"
              style={{ 
                imageRendering: 'crisp-edges',
                maxWidth: 'none'
              }}
            />
          </Link>

          {/* CTA Button */}
          <div className="hidden md:flex items-center">
            <a
              href="#products"
              className="bg-white text-dark-900 px-6 py-2.5 rounded-full text-base font-light hover:bg-gray-100 transition-all duration-200 hover:shadow-lg hover:shadow-white/10"
            >
              Get Started
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-full hover:bg-white/10 transition-colors duration-200"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 px-4 md:hidden">
          <div className="mx-auto max-w-4xl bg-dark-700/95 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10 p-4 animate-fade-in origin-top transform transition-all duration-200">
            <div className="flex flex-col space-y-1">
              <a
                href="#products"
                className="block bg-white text-dark-900 py-3 rounded-xl text-center text-base font-light hover:bg-gray-100 transition-all duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Get Started
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
