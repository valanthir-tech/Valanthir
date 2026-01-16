import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'
import { Loader } from '@/components/ui'
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validation/auth.schema'
import { useRateLimit } from '@/hooks/useRateLimit'
import { Check, Mail, AlertCircle, ArrowLeft } from 'lucide-react'

/**
 * Forgot Password Page
 * Allows users to request a password reset email
 */
const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [globalError, setGlobalError] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  const { checkRateLimit, isLocked } = useRateLimit({
    maxAttempts: 3,
    windowMs: 60000 * 5, // 5 minutes
    cooldownMs: 60000 // 1 minute
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ''
    }
  })

  // We need to keep track of the email for the success screen
  const [submittedEmail, setSubmittedEmail] = useState('')

  const onSubmit = async (data: ForgotPasswordInput) => {
    if (!checkRateLimit()) {
      setGlobalError('Too many attempts. Please try again later.')
      return
    }

    setGlobalError('')
    setIsLoading(true)
    setSubmittedEmail(data.email)

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (resetError) throw resetError

      setIsSuccess(true)
      reset()
    } catch (err: any) {
      console.error('Password reset error:', err)

      // Don't reveal if email exists or not for security (user enumeration prevent)
      // But standard Supabase behavior might differ. 
      // Safe generic message:
      setGlobalError(err.message || 'Failed to send reset email. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center p-6">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-md">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-10 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-white" />
            </div>

            <h1 className="text-2xl font-semibold text-gray-900 mb-3">Check Your Email</h1>
            <p className="text-gray-500 mb-6">
              We've sent a password reset link to <span className="text-gray-900 font-medium">{submittedEmail}</span>
            </p>
            <p className="text-gray-400 text-sm mb-8">
              Didn't receive the email? Check your spam folder or try again with a different email address.
            </p>

            <div className="space-y-4">
              <button
                onClick={() => setIsSuccess(false)}
                className="w-full py-3.5 px-6 rounded-xl border-2 border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Try Different Email
              </button>

              <Link
                to="/login"
                className="block w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center p-6">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-orange-100/50 to-red-100/40 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 justify-center">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
          </Link>
        </div>

        {/* Form Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">Forgot Password?</h1>
            <p className="text-gray-500">Enter your email to receive a reset link</p>
          </div>

          {/* Global Error */}
          {globalError && (
            <div className="mb-6 bg-red-50 border border-red-100 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
              <p className="text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                {globalError}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                className={`w-full px-4 py-3.5 border-2 rounded-xl outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${errors.email
                  ? 'border-red-300 focus:border-red-500 bg-red-50/30'
                  : 'border-gray-200 focus:border-orange-400'
                  }`}
                placeholder="you@example.com"
                disabled={isLoading || isLocked}
                autoComplete="email"
                autoFocus
              />
              {errors.email && (
                <p className="text-sm text-red-600 ml-1">{errors.email.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || isLocked}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader size="sm" color="white" className="mr-2" />
                  Sending...
                </span>
              ) : isLocked ? (
                'Too many attempts'
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-500">
              Remember your password?{' '}
              <Link to="/login" className="text-orange-500 hover:text-orange-600 font-medium">
                Back to Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword

