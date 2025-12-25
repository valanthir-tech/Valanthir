import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import Checkbox from '@/components/shared/Checkbox'
import { useStaffInvitations } from '@/hooks/api/useStaffInvitations'
import { supabase } from '@/lib/supabase'

/**
 * Staff Join Page
 * Handles accepting staff invitations from QR codes or links
 */
const StaffJoin = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, isAuthenticated, currentRestaurant } = useSupabaseAuth()
  const { verifyInvitation } = useStaffInvitations()
  
  const token = searchParams.get('token')
  
  const [step, setStep] = useState<'verify' | 'auth' | 'details' | 'success' | 'error'>('verify')
  const [inviteData, setInviteData] = useState<{
    restaurantName: string
    suggestedName?: string
    suggestedRoleLabel?: string
    suggestedRoleId?: string
    expiresAt: string
    suggestedEmail?: string
  } | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    pin: '',
    confirmPin: ''
  })
  const [confirmedIdentity, setConfirmedIdentity] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Store token in localStorage for resume capability
  useEffect(() => {
    if (token) {
      localStorage.setItem('pending_invitation_token', token)
    }
  }, [token])

  // Resume from localStorage if page reloaded
  useEffect(() => {
    const savedToken = localStorage.getItem('pending_invitation_token')
    if (savedToken && !token) {
      window.location.href = `/dinedex/join?token=${savedToken}`
    }
  }, [token])

  // Verify invite token on mount
  useEffect(() => {
    const verifyToken = async () => {
      const tokenToUse = token || localStorage.getItem('pending_invitation_token')
      
      if (!tokenToUse) {
        setStep('error')
        setError('Invalid invitation link. Please ask for a new invite.')
        return
      }

      setIsLoading(true)
      try {
        const invitation = await verifyInvitation(tokenToUse)
        
        if (!invitation) {
          setStep('error')
          setError('Invalid or expired invitation. Please ask for a new invite.')
          localStorage.removeItem('pending_invitation_token')
          return
        }
        
        // -------------------------------------------------------------------
        // ROOT DATA LOOKUP (no patchwork):
        // Resolve the real restaurant name and role name directly from tables
        // using the IDs on the invitation, so it always matches admin data.
        // -------------------------------------------------------------------

        // Get restaurant name from restaurants table or URL params
        let resolvedRestaurantName = 'Restaurant'
        try {
          const restaurantId = (invitation as any).restaurant_id
          if (restaurantId) {
            const { data: rest } = await supabase
              .from('restaurants')
              .select('name')
              .eq('id', restaurantId)
              .maybeSingle()
            if (rest?.name) {
              resolvedRestaurantName = rest.name
            }
          }
        } catch (err) {
          console.warn('Failed to resolve restaurant name for invitation:', err)
        }

        // Override with URL param if present (generated at invite creation time)
        const restaurantFromUrl = searchParams.get('r')
        if (restaurantFromUrl) {
          try {
            resolvedRestaurantName = decodeURIComponent(restaurantFromUrl)
          } catch {
            resolvedRestaurantName = restaurantFromUrl
          }
        }

        // As a last resort, fall back to currentRestaurant from owner context
        if (!restaurantFromUrl && currentRestaurant?.name) {
          resolvedRestaurantName = currentRestaurant.name
        }

        // Get role name from roles table (if present)
        let resolvedRoleLabel = 'Staff'
        try {
          const roleId = (invitation as any).suggested_role_id
          if (roleId) {
            const { data: role } = await supabase
              .from('roles')
              .select('name')
              .eq('id', roleId)
              .maybeSingle()
            if (role?.name) {
              resolvedRoleLabel = role.name
            }
          } else if ((invitation as any).role?.name) {
            // Fallback when verifyInvitation already joined role
            resolvedRoleLabel = (invitation as any).role.name
          }
        } catch (err) {
          console.warn('Failed to resolve role name for invitation:', err)
        }

        // Override role label with URL param if provided
        const roleFromUrl = searchParams.get('role')
        if (roleFromUrl) {
          try {
            resolvedRoleLabel = decodeURIComponent(roleFromUrl)
          } catch {
            resolvedRoleLabel = roleFromUrl
          }
        }

        setInviteData({
          restaurantName: resolvedRestaurantName,
          suggestedName: invitation.suggested_name,
          suggestedRoleLabel: resolvedRoleLabel,
          suggestedRoleId: (invitation as any).suggested_role_id,
          expiresAt: invitation.expires_at,
          suggestedEmail: (invitation as any).suggested_email
        })
        
        if (invitation.suggested_name) {
          setFormData(prev => ({
            ...prev,
            name: invitation.suggested_name || ''
          }))
        }
        
        setStep('details') // Always show form - staff can join without authentication
      } catch (err) {
        setStep('error')
        setError('Failed to verify invitation. Please try again.')
        localStorage.removeItem('pending_invitation_token')
      } finally {
        setIsLoading(false)
      }
    }

    verifyToken()
  }, [token, isAuthenticated, verifyInvitation])

  // Check email match after authentication
  useEffect(() => {
    if (user && inviteData?.suggestedEmail && step === 'details') {
      if (user.email && user.email !== inviteData.suggestedEmail) {
        setError(`This invitation was sent to ${inviteData.suggestedEmail}. Please sign in with the correct email.`)
        setStep('error')
      }
    }
  }, [user, inviteData, step])

  // Handle sign in redirect
  const handleSignIn = () => {
    navigate('/dinedex/login')
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      setError('Please enter your name')
      return
    }
    
    if (!formData.email.trim()) {
      setError('Please enter your email')
      return
    }
    
    if (formData.pin && formData.pin !== formData.confirmPin) {
      setError('PINs do not match')
      return
    }
    
    // PIN must be exactly 6 digits
    if (!formData.pin || formData.pin.length !== 6) {
      setError('PIN must be exactly 6 digits')
      return
    }

    // Require explicit confirmation that this is the right person / role
    if (!confirmedIdentity) {
      setError('Please confirm that the invitation details match you before joining.')
      return
    }

    if (!token) {
      setError('Invalid invitation token')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      // Use complete_staff_signup RPC for unauthenticated staff signup
      const { data, error: rpcError } = await supabase
        .rpc('complete_staff_signup', {
          p_token: token,
          p_email: formData.email,
          p_display_name: formData.name,
          p_phone: formData.phone || null,
          p_pin: formData.pin || null
        })
        .single()

      if (rpcError) throw rpcError

      if (data?.success) {
        // Clear localStorage on successful acceptance
        localStorage.removeItem('pending_invitation_token')
        setStep('success')
        // Redirect to staff login page after 2 seconds
        setTimeout(() => {
          navigate('/dinedex/staff-login')
        }, 2000)
      } else {
        setError(data?.error || 'Failed to join. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while joining. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Render different steps
  const renderStep = () => {
    switch (step) {
      case 'verify':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-orange-600 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Verifying Invitation</h2>
            <p className="text-gray-600">Please wait...</p>
          </div>
        )

      case 'auth':
        return (
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Join {inviteData?.restaurantName}</h2>
            <p className="text-gray-600 mb-8">Sign in to accept your invitation</p>

            <button
              onClick={handleSignIn}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-gradient-to-b from-[#F97316] to-[#EF4444] text-white rounded-xl hover:shadow-lg hover:shadow-orange-200/50 transition-all disabled:opacity-50"
            >
              <span className="font-medium">Sign In to Continue</span>
            </button>

            <p className="mt-6 text-sm text-gray-500">
              By continuing, you agree to our Terms of Service
            </p>
          </div>
        )

      case 'details':
        return (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900">Almost There!</h2>
              <p className="text-gray-600">Complete your profile to join {inviteData?.restaurantName}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Invitation summary / role context */}
              <div className="rounded-xl border border-gray-100 bg-gray-50/60 px-4 py-3 text-sm text-gray-700 space-y-1 mb-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-gray-900">Invitation Details</span>
                  {inviteData?.expiresAt && (
                    <span className="text-xs text-gray-500">
                      Expires: {new Date(inviteData.expiresAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <p>
                  <span className="font-medium">Restaurant:</span>{' '}
                  {inviteData?.restaurantName || 'Restaurant'}
                </p>
                {inviteData?.suggestedRoleLabel && (
                  <p>
                    <span className="font-medium">Role:</span>{' '}
                    {inviteData.suggestedRoleLabel}
                  </p>
                )}
                {inviteData?.suggestedName && (
                  <p>
                    <span className="font-medium">For:</span>{' '}
                    {inviteData.suggestedName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Display Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+977 98XXXXXXXX"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                />
              </div>

              {/* Explicit confirmation of identity & role */}
              <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-3 flex items-start gap-2">
                <Checkbox
                  checked={confirmedIdentity}
                  onChange={(e) => setConfirmedIdentity(e.target.checked)}
                  className="mt-0.5"
                />
                <label className="text-xs sm:text-sm text-amber-900">
                  I confirm that I am{' '}
                  <span className="font-semibold">
                    {formData.name || inviteData?.suggestedName || 'the invited staff member'}
                  </span>{' '}
                  joining{' '}
                  <span className="font-semibold">
                    {inviteData?.restaurantName || 'this restaurant'}
                  </span>
                  {inviteData?.suggestedRoleLabel && (
                    <>
                      {' '}
                      as <span className="font-semibold">{inviteData.suggestedRoleLabel}</span>
                    </>
                  )}
                  .
                </label>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-sm text-gray-500 mb-3">
                  Set a 6-digit PIN for login (required)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="password"
                      required
                      value={formData.pin}
                      onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                      placeholder="6-digit PIN"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                      inputMode="numeric"
                      minLength={6}
                      maxLength={6}
                    />
                  </div>
                  <div>
                    <input
                      type="password"
                      required
                      value={formData.confirmPin}
                      onChange={(e) => setFormData({ ...formData, confirmPin: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                      placeholder="Confirm PIN"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                      inputMode="numeric"
                      minLength={6}
                      maxLength={6}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-b from-[#F97316] to-[#EF4444] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-orange-200/50 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Joining...
                  </>
                ) : (
                  'Join Restaurant'
                )}
              </button>
            </form>
          </div>
        )

      case 'success':
        return (
          <div className="text-center py-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to the Team!</h2>
            <p className="text-gray-600 mb-8">
              You've successfully joined {inviteData?.restaurantName}. Redirecting to login...
            </p>
          </div>
        )

      case 'error':
        return (
          <div className="text-center py-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Invitation</h2>
            <p className="text-gray-600 mb-8">{error}</p>
            
            <button
              onClick={() => navigate('/dinedex')}
              className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all"
            >
              Go to Home
            </button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center p-4">
      {/* Background Elements - Matching Login Page */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-orange-100/50 to-red-100/40 rounded-full blur-3xl" />
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-gradient-to-r from-orange-200/30 to-red-100/20 rounded-full blur-3xl" />
      </div>

      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 w-full max-w-md p-8 sm:p-10 relative z-10">
        {/* Header Logo */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#F97316] to-[#EF4444] flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-xl font-light text-gray-900">
              Manage<span className="text-orange-500 font-medium">Restro</span>
            </span>
          </div>
        </div>

        {renderStep()}
      </div>
    </div>
  )
}

export default StaffJoin

