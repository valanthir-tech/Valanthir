
import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'

// Import brand logo
import valanthirLogo from '@/assets/valanthir_white.png'

const SuperAdminLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const hasTriedLogin = useRef(false)

  const navigate = useNavigate()
  const {
    isAuthenticated,
    isSuperAdmin,
    isLoading: authLoading,
    signInWithEmail
  } = useSuperAdminAuth()

  // Redirect if already logged in as super admin
  useEffect(() => {
    if (!authLoading && isAuthenticated && isSuperAdmin && !hasTriedLogin.current) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, isSuperAdmin, authLoading, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    hasTriedLogin.current = true

    try {
      const result = await signInWithEmail(email, password)

      if (result.error) {
        setError(result.error.message || 'Invalid email or password')
      } else {
        // Success handled by auth state change redirect
        // But we can verify explicitly
        // navigate('/dashboard') // Let the effect handle it
      }
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err.message || 'An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      {/* Login Card */}
      <div className="w-full max-w-[320px]">
        {/* Logo - Centered and Minimal */}
        <div className="flex justify-center mb-12">
          <img
            src={valanthirLogo}
            alt="Valanthir"
            className="h-10 w-auto opacity-90"
          />
        </div>

        {/* Minimal Form */}
        <div className="space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-xl font-light text-white tracking-wide">Admin Access</h1>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md">
              <p className="text-red-400 text-xs text-center">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-0 py-3 bg-transparent border-b border-[#333] text-white placeholder-gray-600 focus:outline-none focus:border-white transition-all text-sm font-light text-center"
                placeholder="Email Address"
                required
                autoComplete="email"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1 relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-0 py-3 bg-transparent border-b border-[#333] text-white placeholder-gray-600 focus:outline-none focus:border-white transition-all text-sm font-light text-center"
                placeholder="Password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-3 text-gray-600 hover:text-white transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 py-3 bg-white hover:bg-gray-200 text-black font-medium rounded-full transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="text-center pt-8">
            <Link to="/" className="text-gray-600 hover:text-white text-xs transition-colors">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SuperAdminLogin
