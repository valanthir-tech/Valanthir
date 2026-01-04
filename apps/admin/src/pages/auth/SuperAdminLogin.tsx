import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'
import supabase from '@/lib/supabase'

// Import brand logo
import valanthirLogo from '@/assets/valanthir_white.png'

const SuperAdminLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const hasTriedLogin = useRef(false)
  
  const navigate = useNavigate()
  const { isAuthenticated, isSuperAdmin, isLoading: authLoading } = useSuperAdminAuth()

  // Redirect if already logged in as super admin (only on initial load, not after login attempt)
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
      // Sign in with Supabase
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (signInError) {
        setError(signInError.message || 'Invalid credentials')
        setIsLoading(false)
        return
      }
      
      // Check if the user is a super admin by fetching from profiles
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('is_super_admin')
          .eq('id', user.id)
          .single()
        
        console.log('Profile data:', profileData, 'Error:', profileError)
        
        if (!profileData?.is_super_admin) {
          await supabase.auth.signOut()
          setError('Access denied. This portal is for Super Admins only.')
          setIsLoading(false)
          return
        }
        
        // User is a super admin, navigate to dashboard
        navigate('/dashboard')
      } else {
        setError('Failed to get user after login')
        setIsLoading(false)
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('An unexpected error occurred. Please try again.')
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
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#262626] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#404040] transition-colors text-sm"
                placeholder="Email"
                required
                autoComplete="email"
              />
            </div>

            {/* Password Field */}
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#262626] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#404040] transition-colors text-sm"
                placeholder="Password"
                required
                autoComplete="current-password"
              />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[#262626] hover:bg-[#333333] text-white font-medium rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Signing in...</span>
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <p className="text-center mt-6 text-gray-500 text-sm">
            Don't have an account?{' '}
            <Link 
              to="/contact" 
              className="text-white hover:underline"
            >
              Sign up
            </Link>
          </p>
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
          <span>•</span>
          <a href="#" className="hover:text-gray-400 transition-colors">
            Privacy
          </a>
        </div>

        {/* Copyright */}
        <p className="text-center text-gray-700 text-xs mt-4">
          © {new Date().getFullYear()} Valanthir Technologies
        </p>
      </div>
    </div>
  )
}

export default SuperAdminLogin
