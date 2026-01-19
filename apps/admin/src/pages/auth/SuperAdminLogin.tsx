
import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'

// Import brand logo
import valanthirLogo from '@/assets/valanthir_white.png'

const SuperAdminLogin = () => {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const hasTriedLogin = useRef(false)

  const navigate = useNavigate()
  const {
    isAuthenticated,
    isSuperAdmin,
    isLoading: authLoading,
    requestMagicLink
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
    setSuccess('')
    setIsLoading(true)
    hasTriedLogin.current = true

    try {
      // Use the provider-agnostic auth adapter
      const result = await requestMagicLink(email)

      if (result.success) {
        setSuccess(result.message || 'If your account is verified, a magic link has been sent to your email.')
      } else {
        setError(result.error?.message || 'Failed to send login link.')
      }

    } catch (err) {
      console.error('Login error:', err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      {/* Login Card */}
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <img
            src={valanthirLogo}
            alt="Valanthir"
            className="h-8 w-auto"
          />
          <span className="text-white text-xl font-semibold tracking-tight">
            Valanthir
          </span>
        </div>

        {/* Form Card */}
        <div className="bg-[#141414] border border-[#262626] rounded-xl p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-white mb-2">Admin Panel Access</h2>
            <p className="text-gray-500 text-sm">Enter your email to receive a secure login link.</p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-green-400 text-sm text-center font-medium">Check your email</p>
              <p className="text-green-400/80 text-xs text-center mt-1">{success}</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          {/* Login Form */}
          {!success && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#262626] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#404040] transition-colors text-sm"
                  placeholder="admin@valanthir.com"
                  required
                  autoComplete="email"
                />
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#ffffff] hover:bg-[#e0e0e0] text-black font-semibold rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Sending Link...</span>
                  </>
                ) : (
                  'Send Magic Link'
                )}
              </button>
            </form>
          )}

          {success && (
            <button
              onClick={() => setSuccess('')}
              className="w-full mt-4 py-2 text-gray-500 hover:text-white transition-colors text-sm"
            >
              Try different email
            </button>
          )}

          {/* Sign Up Link */}
          {!success && (
            <div className="mt-6 border-t border-[#262626] pt-6">
              <p className="text-center text-gray-600 text-xs">
                Protected by Valanthir Secure Auth. <br />
                Access is restricted to authorized personnel only.
              </p>
            </div>
          )}
        </div>

        {/* Footer Links */}
        <div className="flex items-center justify-center gap-4 mt-8 text-xs text-gray-600">
          <Link to="/" className="hover:text-gray-400 transition-colors">
            Home
          </Link>
          <span>•</span>
          <Link to="/contact" className="hover:text-gray-400 transition-colors">
            Support
          </Link>
        </div>
      </div>
    </div>
  )
}

export default SuperAdminLogin
