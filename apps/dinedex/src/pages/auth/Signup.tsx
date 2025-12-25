import { useState } from 'react'
import { Link } from 'react-router-dom'
import { signUpWithEmail } from '@/lib/auth'
import { Loader } from '@/components/ui'
import Checkbox from '@/components/shared/Checkbox'

const Signup = () => {
  const [step, setStep] = useState<'method' | 'complete'>('method')
  const [isEmailLoading, setIsEmailLoading] = useState(false)
  const [error, setError] = useState('')
  const [showEmailForm, setShowEmailForm] = useState(false)
  
  const [formData, setFormData] = useState({
    restaurantName: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setIsEmailLoading(true)

    try {
      const { error: signUpError } = await signUpWithEmail(
        formData.email,
        formData.password,
        {
          full_name: formData.ownerName,
          restaurant_name: formData.restaurantName,
          phone: formData.phone,
          address: formData.address,
        }
      )
      
      if (signUpError) {
        setError(signUpError.message)
      } else {
        setStep('complete')
      }
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setIsEmailLoading(false)
    }
  }

  // Success state
  if (step === 'complete') {
    return (
      <div className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-green-200/50 to-emerald-200/40 rounded-full blur-3xl" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-green-100/50 to-emerald-100/40 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-md px-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-10 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 border border-green-100 text-green-600 text-xs font-medium mb-4">
              SUCCESS
            </span>
            
            <h2 className="text-3xl font-light text-gray-900 mb-3">Check Your Email!</h2>
            <p className="text-gray-500 font-light mb-8">
              We've sent a confirmation link to <strong className="text-gray-700">{formData.email}</strong>. 
              Click the link to verify your account.
            </p>

            <div className="bg-blue-50 rounded-2xl p-4 mb-8 text-left border border-blue-100">
              <p className="text-sm text-blue-700">
                <strong>Didn't receive the email?</strong><br />
                Check your spam folder or wait a few minutes.
              </p>
            </div>

            <Link
              to="/dinedex/login"
              className="inline-flex items-center justify-center w-full py-4 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-300"
            >
              Go to Login
              <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden flex">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-orange-100/50 to-red-100/40 rounded-full blur-3xl" />
        <div className="absolute top-[50%] right-[20%] w-[400px] h-[400px] bg-gradient-to-r from-orange-200/30 to-red-100/20 rounded-full blur-3xl" />
      </div>

      {/* Left Side - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-center px-12 xl:px-20">
        <Link to="/dinedex" className="inline-flex items-center gap-3 mb-12">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <span className="text-2xl font-light text-gray-900">
            Manage<span className="text-orange-500 font-medium">Restro</span>
          </span>
        </Link>

        <h1 className="text-5xl xl:text-6xl font-light text-gray-900 leading-tight mb-6">
          Start your journey to{' '}
          <span className="text-orange-300">smarter restaurant management</span>
        </h1>

        <p className="text-xl text-gray-500 font-light mb-12 max-w-lg">
          Join 200+ restaurants across Nepal. Get your free 14-day trial with no credit card required.
        </p>

        {/* What You Get */}
        <div className="space-y-4">
          <p className="text-sm font-medium text-gray-700 mb-4">What you'll get:</p>
          {[
            'Complete POS & order management',
            'Real-time KOT for kitchen',
            'Table reservations & QR menus',
            'Inventory & expense tracking',
            'Reports & analytics dashboard',
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-gray-600">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="w-full lg:w-1/2 relative z-10 flex items-center justify-center px-6 py-12">
        <div className={`w-full ${showEmailForm ? 'max-w-xl' : 'max-w-md'}`}>
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/dinedex" className="inline-flex items-center gap-3 justify-center">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="text-xl font-light text-gray-900">
                Manage<span className="text-orange-500 font-medium">Restro</span>
              </span>
            </Link>
          </div>

          {/* Signup Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 p-8 sm:p-10">
            {/* Header */}
            <div className="mb-8">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-medium mb-4">
                14-DAY FREE TRIAL
              </span>
              <h2 className="text-3xl font-light text-gray-900 mb-2">Create account</h2>
              <p className="text-gray-500 font-light">No credit card required</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-100 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            )}

            {!showEmailForm ? (
              <>
                {/* Email Sign Up Button */}
                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-300"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Sign up with Email
                </button>

                {/* Mobile Features List */}
                <div className="lg:hidden mt-8 pt-6 border-t border-gray-100">
                  <p className="text-sm font-medium text-gray-700 mb-4">What you'll get:</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      'POS System',
                      'Order Management',
                      'Table Reservations',
                      'Analytics',
                      'Inventory',
                      'QR Menus',
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                        <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleEmailSignUp} className="space-y-5">
                {/* Restaurant & Owner Info */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="restaurantName" className="block text-sm font-medium text-gray-700 mb-2">
                      Restaurant Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="restaurantName"
                      name="restaurantName"
                      value={formData.restaurantName}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                      placeholder="Your Restaurant"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="ownerName" className="block text-sm font-medium text-gray-700 mb-2">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="ownerName"
                      name="ownerName"
                      value={formData.ownerName}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                      placeholder="you@restaurant.com"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                      placeholder="+977 98XXXXXXXX"
                      required
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                    Restaurant Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                    placeholder="Kathmandu, Nepal"
                    required
                  />
                </div>

                {/* Password */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                      placeholder="Min. 8 characters"
                      required
                      minLength={8}
                    />
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                {/* Terms */}
                <label className="flex items-start cursor-pointer group gap-3">
                  <Checkbox
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                    required
                    className="mt-0.5"
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                    I agree to the{' '}
                    <Link to="/legal/terms" className="text-orange-500 hover:text-orange-600 font-medium">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/legal/privacy" className="text-orange-500 hover:text-orange-600 font-medium">
                      Privacy Policy
                    </Link>
                  </span>
                </label>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isEmailLoading}
                  className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
                >
                  {isEmailLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader size="sm" color="white" className="mr-2" />
                      Creating your account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>

                {/* Back */}
                <button
                  type="button"
                  onClick={() => setShowEmailForm(false)}
                  className="w-full text-center text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors"
                >
                  ← Other sign-up options
                </button>
              </form>
            )}

            {/* Login Link */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link to="/dinedex/login" className="text-orange-500 hover:text-orange-600 font-semibold transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Back to Home */}
          <div className="mt-8 text-center">
            <Link to="/dinedex" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 font-medium transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
