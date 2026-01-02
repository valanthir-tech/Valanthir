import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/contexts/ToastContext'
import { Loader } from '@/components/ui'

/**
 * Staff Login Page
 * Allows staff to log in with email + PIN
 */
export default function StaffLogin() {
  const navigate = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validate PIN
    if (pin.length !== 6) {
      setError('PIN must be exactly 6 digits')
      return
    }

    setIsLoading(true)

    try {
      // Call staff_login RPC
      const { data: rawData, error: rpcError } = await supabase
        .rpc('staff_login', {
          p_email: email,
          p_pin: pin
        })
        .single()

      if (rpcError) throw rpcError

      // RPC returns nested structure: { success, staff: {...}, restaurant: {...} }
      interface StaffLoginResult {
        success: boolean
        staff?: {
          id: string
          email: string
          display_name: string
          role_id: string
          role_name: string
          restaurant_id: string
          permissions: any
        }
        restaurant?: {
          id: string
          name: string
          currency: string
          timezone: string
        }
        error?: string
      }
      
      const data = rawData as unknown as StaffLoginResult

      console.log('[StaffLogin] RPC Response:', data)

      if (data?.success && data.staff) {
        // Store staff credentials in localStorage (for SupabaseAuthContext and StaffProtectedRoute)
        localStorage.setItem('staff_id', data.staff.id || '')
        localStorage.setItem('staff_restaurant_id', data.staff.restaurant_id || '')
        
        // Store session expiry (8 hours from now) for security
        const expiresAt = Date.now() + (8 * 60 * 60 * 1000) // 8 hours
        localStorage.setItem('staff_session_expires', expiresAt.toString())
        
        console.log('[StaffLogin] Stored credentials:', {
          staff_id: data.staff.id,
          restaurant_id: data.staff.restaurant_id
        })
        
        // Store staff data in session storage for the app to use
        sessionStorage.setItem('staff_data', JSON.stringify({
          staff_id: data.staff.id,
          restaurant_id: data.staff.restaurant_id,
          display_name: data.staff.display_name,
          email: data.staff.email,
          role_id: data.staff.role_id,
          role_name: data.staff.role_name,
          permissions: data.staff.permissions
        }))

        // Show success message
        setSuccess(true)
        toast.success('Success', `Welcome back, ${data.staff.display_name || 'Staff'}!`)
        
        // Redirect immediately - use window.location.href for full page reload
        // This ensures StaffProtectedRoute can read localStorage on page load
        // Small delay to ensure localStorage is persisted
        setTimeout(() => {
          window.location.href = '/dinedex/staff-portal'
        }, 500)
      } else {
        setError(data?.error || 'Invalid email or PIN')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center p-4">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-orange-100/50 to-red-100/40 rounded-full blur-3xl" />
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-gradient-to-r from-orange-200/30 to-red-100/20 rounded-full blur-3xl" />
      </div>

      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 w-full max-w-md p-8 sm:p-10 relative z-10">
        {/* Header */}
        <div className="mb-8">
          <Link to="/dinedex" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#F97316] to-[#EF4444] flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-xl font-light text-gray-900">
              Manage<span className="text-orange-500 font-medium">Restro</span>
            </span>
          </Link>

          <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-medium mb-4">
            STAFF PORTAL
          </span>
          <h1 className="text-3xl font-light text-gray-900 mb-2">Staff Login</h1>
          <p className="text-gray-500 font-light">Enter your email and PIN to access your dashboard</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-100 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-green-700 text-sm">Login successful! Redirecting to dashboard...</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-100 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-200 focus:border-orange-300 transition-all"
              placeholder="your.email@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              6-Digit PIN
            </label>
            <input
              type="password"
              required
              value={pin}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                setPin(value)
              }}
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-200 focus:border-orange-300 transition-all"
              placeholder="Enter your 6-digit PIN"
              inputMode="numeric"
              maxLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-gradient-to-b from-[#F97316] to-[#EF4444] text-white font-medium hover:shadow-lg hover:shadow-orange-200/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
          >
            {isLoading ? (
              <>
                <Loader size="sm" color="white" className="mr-2" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center space-y-3">
          <p className="text-sm text-gray-600">
            Not a staff member?{' '}
            <Link to="/dinedex/login" className="text-orange-500 hover:text-orange-600 font-medium transition-colors">
              Owner Login
            </Link>
          </p>
          <p className="text-xs text-gray-400">
            Need help? Contact your restaurant manager
          </p>
        </div>
      </div>
    </div>
  )
}
