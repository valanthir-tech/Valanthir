import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { Loader } from '@/components/ui'
import Checkbox from '@/components/shared/Checkbox'
import { ROUTES } from '@/config/routes'
import { Eye, EyeOff, AlertCircle } from 'lucide-react'
import { loginSchema, type LoginInput } from '@/lib/validation/auth.schema'
import { useRateLimit } from '@/hooks/useRateLimit'

const Login = () => {
  const navigate = useNavigate()
  const { signInWithEmail: authSignIn } = useSupabaseAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [globalError, setGlobalError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { checkRateLimit, isLocked } = useRateLimit({
    maxAttempts: 5,
    windowMs: 60000, // 5 attempts per minute
    cooldownMs: 60000 // 1 minute cooldown
  })

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true
    }
  })

  const onSubmit = async (data: LoginInput) => {
    if (!checkRateLimit()) {
      setGlobalError('Too many login attempts. Please try again in a minute.')
      return
    }

    setGlobalError('')
    setIsLoading(true)

    try {
      const { error: emailError } = await authSignIn(data.email, data.password, data.rememberMe)
      if (emailError) {
        setGlobalError(emailError.message || 'Invalid email or password')
        setIsLoading(false)
      } else {
        navigate(ROUTES.dashboard)
        setTimeout(() => setIsLoading(false), 1000)
      }
    } catch (err) {
      console.error('Login error:', err)
      setGlobalError('An unexpected error occurred')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden flex">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-gradient-to-br from-orange-200/50 to-red-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-orange-100/50 to-red-100/40 rounded-full blur-3xl" />
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-gradient-to-r from-orange-200/30 to-red-100/20 rounded-full blur-3xl" />
      </div>

      {/* Left Side - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-center px-12 xl:px-20">
        <Link to="/" className="inline-flex items-center mb-12">
          <img src="/DineDex.svg" alt="DineDex" className="h-12 w-auto" />
        </Link>

        <h1 className="text-5xl xl:text-6xl font-light text-gray-900 leading-tight mb-6">
          Welcome back to your{' '}
          <span className="text-orange-300">restaurant dashboard</span>
        </h1>

        <p className="text-xl text-gray-500 font-light mb-12 max-w-lg">
          Manage orders, track inventory, and grow your business with Nepal's leading restaurant management platform.
        </p>

        <div className="flex gap-12">
          {[
            { value: '200+', label: 'Restaurants' },
            { value: '50K+', label: 'Orders/Day' },
            { value: '99%', label: 'Uptime' },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-3xl font-light text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 relative z-10 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-3 justify-center">
              <img src="/DineDex.svg" alt="DineDex" className="w-10 h-10 rounded-xl" />
              <span className="text-xl font-light text-gray-900">
                Dine<span className="text-orange-500 font-medium">Dex</span>
              </span>
            </Link>
          </div>

          {/* Login Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 p-8 sm:p-10">
            <div className="mb-8">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-medium mb-4">
                WELCOME BACK
              </span>
              <h2 className="text-3xl font-light text-gray-900 mb-2">Sign in</h2>
              <p className="text-gray-500 font-light">Access your restaurant dashboard</p>
            </div>

            {/* Global Error */}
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

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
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
                  disabled={isLoading || isLocked}
                  autoComplete="username"
                />
                {errors.email && (
                  <p className="text-sm text-red-600 ml-1">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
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
                    placeholder="••••••••"
                    disabled={isLoading || isLocked}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isLoading || isLocked}
                  >
                    {showPassword ? (
                      <Eye className="w-5 h-5" />
                    ) : (
                      <EyeOff className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-600 ml-1">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center cursor-pointer group gap-3">
                  <Controller
                    name="rememberMe"
                    control={control}
                    render={({ field: { value, onChange, name, ref } }) => (
                      <Checkbox
                        checked={!!value}
                        onChange={onChange}
                        name={name}
                      />
                    )}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm text-orange-500 hover:text-orange-600 font-medium transition-colors">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isLoading || isLocked}
                className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader size="sm" color="white" className="mr-2" />
                    Signing in...
                  </span>
                ) : isLocked ? (
                  'Too many attempts'
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/staff-login"
                className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-500 font-medium transition-colors"
              >
                Staff Login
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link to="/signup" className="text-orange-500 hover:text-orange-600 font-semibold transition-colors">
                  Start free trial
                </Link>
              </p>
            </div>

            {/* Demo Credentials - ONLY shown in development mode */}
            {import.meta.env.DEV && (
              <details className="mt-6">
                <summary className="cursor-pointer text-sm text-gray-400 hover:text-gray-600 font-medium flex items-center gap-2 transition-colors">
                  Demo credentials (DEV only)
                </summary>
                <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                  <p className="font-medium text-yellow-900 mb-2">⚠️ Development Mode Only</p>
                  <p><span className="font-medium">Email:</span> demo@demo.com</p>
                  <p><span className="font-medium">Password:</span> demo</p>
                </div>
              </details>
            )}
          </div>

          <div className="mt-8 text-center">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 font-medium transition-colors">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
