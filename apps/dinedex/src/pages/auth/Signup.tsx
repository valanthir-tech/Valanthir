import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signUpWithEmail } from '@/lib/auth'
import { Loader } from '@/components/ui'
import Checkbox from '@/components/shared/Checkbox'
import { signupSchema, type SignupInput } from '@/lib/validation/auth.schema'
import { useRateLimit } from '@/hooks/useRateLimit'
import {
  Check,
  ArrowLeft,
  Mail,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react'

const Signup = () => {
  const [step, setStep] = useState<'method' | 'complete'>('method')
  const [isEmailLoading, setIsEmailLoading] = useState(false)
  const [globalError, setGlobalError] = useState('')
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { checkRateLimit, isLocked } = useRateLimit({
    maxAttempts: 3, // Stricter for signup
    windowMs: 60000 * 5, // 5 minutes
    cooldownMs: 60000 // 1 minute
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      restaurantName: '',
      ownerName: '',
      email: '',
      phone: '',
      address: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
    }
  })

  const onSubmit = async (data: SignupInput) => {
    if (!checkRateLimit()) {
      setGlobalError('Too many signup attempts. Please try again later.')
      return
    }

    setGlobalError('')
    setIsEmailLoading(true)

    try {
      const { error: signUpError } = await signUpWithEmail(
        data.email,
        data.password,
        {
          full_name: data.ownerName,
          restaurant_name: data.restaurantName,
          phone: data.phone,
          address: data.address,
        }
      )

      if (signUpError) {
        setGlobalError(signUpError.message)
      } else {
        setStep('complete')
      }
    } catch {
      setGlobalError('An unexpected error occurred')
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
              <Check className="w-10 h-10 text-white" />
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 border border-green-100 text-green-600 text-xs font-medium mb-4">
              SUCCESS
            </span>

            <h2 className="text-3xl font-light text-gray-900 mb-3">Check Your Email!</h2>
            <p className="text-gray-500 font-light mb-8">
              We've sent a confirmation link to your email.
              Click the link to verify your account.
            </p>

            <div className="bg-blue-50 rounded-2xl p-4 mb-8 text-left border border-blue-100">
              <p className="text-sm text-blue-700">
                <strong>Didn't receive the email?</strong><br />
                Check your spam folder or wait a few minutes.
              </p>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full py-4 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-300"
            >
              Go to Login
              <ArrowRight className="w-5 h-5 ml-2" />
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
        <Link to="/" className="inline-flex items-center gap-3 mb-12">
          <img src="/DineDex.svg" alt="DineDex" className="w-12 h-12 rounded-xl" />
          <span className="text-2xl font-light text-gray-900">
            Dine<span className="text-orange-500 font-medium">Dex</span>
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
                <Check className="w-4 h-4 text-green-600" />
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
            <Link to="/" className="inline-flex items-center gap-3 justify-center">
              <img src="/DineDex.svg" alt="DineDex" className="w-10 h-10 rounded-xl" />
              <span className="text-xl font-light text-gray-900">
                Dine<span className="text-orange-500 font-medium">Dex</span>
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
            {globalError && (
              <div className="mb-6 bg-red-50 border border-red-100 rounded-2xl p-4 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  </div>
                  <p className="text-red-700 text-sm">{globalError}</p>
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
                  <Mail className="w-5 h-5" />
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
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Restaurant & Owner Info */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="restaurantName" className="block text-sm font-medium text-gray-700">
                      Restaurant Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="restaurantName"
                      {...register('restaurantName')}
                      className={`w-full px-4 py-3.5 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.restaurantName
                        ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                        : 'border-gray-200 focus:border-orange-400'
                        }`}
                      placeholder="Your Restaurant"
                      disabled={isEmailLoading || isLocked}
                    />
                    {errors.restaurantName && (
                      <p className="text-sm text-red-600 ml-1">{errors.restaurantName.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="ownerName" className="block text-sm font-medium text-gray-700">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="ownerName"
                      {...register('ownerName')}
                      className={`w-full px-4 py-3.5 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.ownerName
                        ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                        : 'border-gray-200 focus:border-orange-400'
                        }`}
                      placeholder="John Doe"
                      disabled={isEmailLoading || isLocked}
                    />
                    {errors.ownerName && (
                      <p className="text-sm text-red-600 ml-1">{errors.ownerName.message}</p>
                    )}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      {...register('email')}
                      className={`w-full px-4 py-3.5 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.email
                        ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                        : 'border-gray-200 focus:border-orange-400'
                        }`}
                      placeholder="you@restaurant.com"
                      disabled={isEmailLoading || isLocked}
                    />
                    {errors.email && (
                      <p className="text-sm text-red-600 ml-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      {...register('phone')}
                      className={`w-full px-4 py-3.5 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.phone
                        ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                        : 'border-gray-200 focus:border-orange-400'
                        }`}
                      placeholder="+977 98XXXXXXXX"
                      disabled={isEmailLoading || isLocked}
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-600 ml-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Restaurant Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="address"
                    {...register('address')}
                    className={`w-full px-4 py-3.5 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.address
                      ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                      : 'border-gray-200 focus:border-orange-400'
                      }`}
                    placeholder="Kathmandu, Nepal"
                    disabled={isEmailLoading || isLocked}
                  />
                  {errors.address && (
                    <p className="text-sm text-red-600 ml-1">{errors.address.message}</p>
                  )}
                </div>

                {/* Password */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        {...register('password')}
                        className={`w-full px-4 py-3.5 pr-12 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.password
                          ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                          : 'border-gray-200 focus:border-orange-400'
                          }`}
                        placeholder="Min. 8 characters"
                        disabled={isEmailLoading || isLocked}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        disabled={isEmailLoading || isLocked}
                      >
                        {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-sm text-red-600 ml-1">{errors.password.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmPassword"
                        {...register('confirmPassword')}
                        className={`w-full px-4 py-3.5 pr-12 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.confirmPassword
                          ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                          : 'border-gray-200 focus:border-orange-400'
                          }`}
                        placeholder="••••••••"
                        disabled={isEmailLoading || isLocked}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        disabled={isEmailLoading || isLocked}
                      >
                        {showConfirmPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-sm text-red-600 ml-1">{errors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                {/* Terms */}
                <div className="space-y-1">
                  <label className="flex items-start cursor-pointer group gap-3">
                    <Checkbox
                      checked={false} // Managed by RHF
                      {...register('agreeToTerms')}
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
                  {errors.agreeToTerms && (
                    <p className="text-sm text-red-600 ml-9">{errors.agreeToTerms.message}</p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isEmailLoading || isLocked}
                  className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
                >
                  {isEmailLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader size="sm" color="white" className="mr-2" />
                      Creating your account...
                    </span>
                  ) : isLocked ? (
                    'Too many attempts'
                  ) : (
                    'Create Account'
                  )}
                </button>

                {/* Back */}
                <button
                  type="button"
                  onClick={() => setShowEmailForm(false)}
                  className="w-full text-center text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              </form>
            )}

            {/* Login Link */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link to="/login" className="text-orange-500 hover:text-orange-600 font-semibold transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Back to Home */}
          <div className="mt-8 text-center">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 font-medium transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
