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
      }
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err.message || 'An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-900/20 via-[#050505] to-[#050505] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZlcnNpb249IjEuMSIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxGluayIgdmlld0JveD0iMCAwIDcwMCA3MDAiIHdpZHRoPSI3MDAiIGhlaWdodD0iNzAwIiBvcGFjaXR5PSIxIj48ZGVmcz48ZmlsdGVyIGlkPSJmIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iMC42NSIgbnVtT2N0YXZlcz0iMyIgc3RpdGNoVGlsZXM9InN0aXRjaCIvPjwvZmlsdGVyPjwvZGVmcz48cmVjdCB3aWR0aD0iNzAwIiBoZWlnaHQ9IjcwMCIgZmlsbD0idHJhbnNwYXJlbnQiLz48cmVjdCB3aWR0aD0iNzAwIiBoZWlnaHQ9IjcwMCIgZmlsbD0iIzAwMDAwMCIgb3BhY2l0eT0iMSIgZmlsdGVyPSJ1cmwoI2YpIi8+PC9zdmc+')] opacity-[0.03] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md relative z-10 appearance-none">
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl p-8 md:p-10 ring-1 ring-white/5">

          {/* Header */}
          <div className="flex flex-col items-center justify-center mb-10 space-y-6">
            <div className="relative">
              <img
                src={valanthirLogo}
                alt="Valanthir"
                className="h-12 w-auto relative opacity-90 transition-opacity hover:opacity-100"
              />
            </div>
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-medium text-white tracking-tight">Welcome Back</h1>
              <p className="text-neutral-400 text-sm">Sign in to access the admin dashboard</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                <p className="text-red-400 text-xs font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              {/* Email Input */}
              <div className="group space-y-1.5">
                <label className="text-xs font-medium text-neutral-400 ml-1 group-focus-within:text-white transition-colors">Email Address</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-white transition-colors">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-neutral-950/50 border border-neutral-800 text-neutral-200 rounded-xl pl-11 pr-4 py-3 placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/30 transition-all text-sm"
                    placeholder="admin@valanthir.com"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="group space-y-1.5">
                <label className="text-xs font-medium text-neutral-400 ml-1 group-focus-within:text-white transition-colors">Password</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-white transition-colors">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-neutral-950/50 border border-neutral-800 text-neutral-200 rounded-xl pl-11 pr-11 py-3 placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/30 transition-all text-sm"
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3.5 bg-white text-black hover:bg-neutral-200 font-medium rounded-xl transition-all shadow-[0_0_20px_-12px_rgba(255,255,255,0.5)] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className="text-neutral-500 hover:text-neutral-300 text-xs transition-colors duration-300"
            >
              Back to Home
            </Link>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center mt-6">
          <p className="text-neutral-600 text-xs">Protected by Valanthir Security</p>
        </div>
      </div>
    </div>
  )
}

export default SuperAdminLogin
