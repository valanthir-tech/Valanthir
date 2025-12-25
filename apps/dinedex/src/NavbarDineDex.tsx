import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from './components/ui'
import DineDexLogo from './DineDex.png'

const NavbarDineDex = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location])

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Testimonials', href: '#testimonials' },
  ]

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault()
      const element = document.querySelector(href)
      if (element) {
        const offset = 80
        const elementPosition = element.getBoundingClientRect().top
        const offsetPosition = elementPosition + window.pageYOffset - offset
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        })
      }
      setIsMobileMenuOpen(false)
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 sm:py-5">
      <div
        className={`mx-auto max-w-5xl transition-all duration-500 ease-out rounded-full ${
          isScrolled
            ? 'bg-white/80 backdrop-blur-2xl border border-orange-100 shadow-lg shadow-orange-500/10 py-2.5 px-4 sm:px-6'
            : 'bg-white/60 backdrop-blur-xl border border-gray-200/50 py-3 px-5 sm:px-8'
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/dinedex" className="flex items-center group cursor-pointer">
            <img 
              src={DineDexLogo} 
              alt="DineDex" 
              className="h-6 sm:h-7 md:h-8 w-auto object-contain transition-all duration-300 group-hover:opacity-80 group-hover:scale-105"
              style={{ 
                imageRendering: 'crisp-edges',
                maxWidth: 'none'
              }}
            />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-gray-600 hover:text-orange-600 text-sm font-medium transition-colors duration-200"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/dinedex/login"
              className="text-gray-600 hover:text-orange-600 px-4 py-2 text-sm font-medium transition-colors duration-200"
            >
              Login
            </Link>
            <Link
              to="/dinedex/signup"
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-5 py-2 rounded-full text-sm font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-full hover:bg-orange-50 transition-colors duration-200"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg
              className="w-5 h-5 text-gray-700"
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
          <div className="mx-auto max-w-5xl bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 p-4 animate-fade-in origin-top transform transition-all duration-200">
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="block text-gray-700 py-3 px-4 text-center text-base font-medium hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors duration-200"
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-2 space-y-2 border-t border-gray-100 mt-2">
                <Link
                  to="/dinedex/login"
                  className="block text-gray-700 py-3 px-4 text-center text-base font-medium hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors duration-200"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/dinedex/signup"
                  className="block bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl text-center text-base font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

export default NavbarDineDex

