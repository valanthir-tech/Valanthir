import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 sm:py-5">
      <div
        className={`mx-auto max-w-3xl transition-all duration-500 ease-out rounded-full flex items-center justify-between ${isScrolled
            ? 'bg-white/[0.06] backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.3)] border border-white/[0.08] py-2.5 sm:py-3 px-5 sm:px-8'
            : 'bg-white/[0.03] backdrop-blur-md border border-white/[0.05] py-2.5 sm:py-3 px-5 sm:px-8'
          }`}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center transition-opacity hover:opacity-80">
          <span className="text-lg sm:text-xl font-bold tracking-tighter font-serif text-white">
            Valanthir.
          </span>
        </Link>

        {/* CTA Button */}
        <a
          href="#contact"
          className="inline-flex items-center justify-center px-5 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium bg-white text-black hover:bg-gray-200 hover:scale-105 transition-all duration-300"
        >
          Start Project
        </a>
      </div>
    </nav>
  )
}

export default Navbar
