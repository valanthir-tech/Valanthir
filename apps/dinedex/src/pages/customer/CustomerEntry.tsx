import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Loader } from '@/components/ui'

// Inline SVG Icons
const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)

const MailIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const PhoneIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
)

const UtensilsIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
)

type EntryMethod = 'select' | 'email' | 'phone'

const CustomerEntry = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const tableId = searchParams.get('table') || ''
  const tableNo = searchParams.get('tableNo') || 'Table'
  const restaurantSlug = searchParams.get('restaurant') || ''

  const [method, setMethod] = useState<EntryMethod>('select')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const validatePhone = (phone: string) => {
    return /^[0-9]{10,15}$/.test(phone.replace(/[\s-]/g, ''))
  }

  const handleContinue = async () => {
    setError('')

    if (method === 'email') {
      if (!email.trim()) {
        setError('Please enter your email')
        return
      }
      if (!validateEmail(email)) {
        setError('Please enter a valid email address')
        return
      }
    }

    if (method === 'phone') {
      if (!phone.trim()) {
        setError('Please enter your phone number')
        return
      }
      if (!validatePhone(phone)) {
        setError('Please enter a valid phone number (10-15 digits)')
        return
      }
    }

    setIsLoading(true)

    // Store customer info in sessionStorage for the ordering session
    const customerInfo = {
      type: method === 'select' ? 'guest' : method,
      email: method === 'email' ? email : null,
      phone: method === 'phone' ? phone : null,
      name: name || null,
      tableId,
      tableNo,
      timestamp: new Date().toISOString()
    }

    sessionStorage.setItem('customerInfo', JSON.stringify(customerInfo))

    // Small delay for UX
    await new Promise(resolve => setTimeout(resolve, 300))

    // Navigate to menu with table params and restaurant slug for theming
    const menuUrl = `/customer/menu?table=${tableId}&tableNo=${tableNo}${restaurantSlug ? `&restaurant=${restaurantSlug}` : ''}`
    navigate(menuUrl)
  }

  const handleGuestContinue = () => {
    const customerInfo = {
      type: 'guest',
      email: null,
      phone: null,
      name: null,
      tableId,
      tableNo,
      timestamp: new Date().toISOString()
    }

    sessionStorage.setItem('customerInfo', JSON.stringify(customerInfo))
    const menuUrl = `/customer/menu?table=${tableId}&tableNo=${tableNo}${restaurantSlug ? `&restaurant=${restaurantSlug}` : ''}`
    navigate(menuUrl)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex flex-col">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-100 px-4 py-4 safe-area-top">
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center">
            <UtensilsIcon className="w-5 h-5 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-lg font-bold text-gray-900">Welcome!</h1>
            <p className="text-xs text-gray-500">{tableNo}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        {method === 'select' ? (
          /* Selection Screen */
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserIcon className="w-10 h-10 text-orange-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">How would you like to order?</h2>
              <p className="text-gray-500 text-sm">Get personalized recommendations and order updates</p>
            </div>

            <div className="space-y-3">
              {/* Email Option */}
              <button
                onClick={() => setMethod('email')}
                className="w-full bg-white border-2 border-gray-100 hover:border-orange-200 rounded-2xl p-4 flex items-center gap-4 transition-all hover:shadow-md group"
              >
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                  <MailIcon className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-gray-900">Continue with Email</p>
                  <p className="text-xs text-gray-500">Get order updates via email</p>
                </div>
                <ChevronRightIcon className="w-5 h-5 text-gray-400 group-hover:text-orange-500 transition-colors" />
              </button>

              {/* Phone Option */}
              <button
                onClick={() => setMethod('phone')}
                className="w-full bg-white border-2 border-gray-100 hover:border-orange-200 rounded-2xl p-4 flex items-center gap-4 transition-all hover:shadow-md group"
              >
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                  <PhoneIcon className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-gray-900">Continue with Phone</p>
                  <p className="text-xs text-gray-500">Get SMS updates on your order</p>
                </div>
                <ChevronRightIcon className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
              </button>

              {/* Divider */}
              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="text-xs text-gray-400 font-medium">OR</span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              {/* Guest Option */}
              <button
                onClick={handleGuestContinue}
                className="w-full bg-gray-50 hover:bg-gray-100 border-2 border-gray-100 rounded-2xl p-4 flex items-center gap-4 transition-all group"
              >
                <div className="w-12 h-12 bg-gray-200 rounded-xl flex items-center justify-center group-hover:bg-gray-300 transition-colors">
                  <UserIcon className="w-6 h-6 text-gray-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-gray-700">Continue as Guest</p>
                  <p className="text-xs text-gray-500">Skip and browse the menu</p>
                </div>
                <ChevronRightIcon className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
              </button>
            </div>
          </div>
        ) : (
          /* Input Form Screen */
          <div className="w-full max-w-sm">
            <button
              onClick={() => {
                setMethod('select')
                setError('')
              }}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
            >
              <ChevronRightIcon className="w-4 h-4 rotate-180" />
              <span className="text-sm">Back</span>
            </button>

            <div className="text-center mb-8">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${method === 'email' ? 'bg-orange-100' : 'bg-green-100'
                }`}>
                {method === 'email' ? (
                  <MailIcon className="w-8 h-8 text-orange-600" />
                ) : (
                  <PhoneIcon className="w-8 h-8 text-green-600" />
                )}
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                {method === 'email' ? 'Enter your email' : 'Enter your phone'}
              </h2>
              <p className="text-gray-500 text-sm">
                {method === 'email'
                  ? "We'll send order updates to your inbox"
                  : "We'll send SMS updates on your order"}
              </p>
            </div>

            <div className="space-y-4">
              {/* Name Input (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Name <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400"
                />
              </div>

              {/* Email/Phone Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {method === 'email' ? 'Email Address' : 'Phone Number'}
                </label>
                {method === 'email' ? (
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="you@example.com"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${error ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-orange-400'
                      }`}
                    autoFocus
                  />
                ) : (
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value)
                      setError('')
                    }}
                    placeholder="9876543210"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-0 outline-none transition-colors text-gray-900 placeholder:text-gray-400 ${error ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-green-400'
                      }`}
                    autoFocus
                  />
                )}
                {error && (
                  <p className="mt-1.5 text-sm text-red-500">{error}</p>
                )}
              </div>

              {/* Continue Button */}
              <button
                onClick={handleContinue}
                disabled={isLoading}
                className={`w-full py-3.5 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 ${method === 'email'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600'
                    : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                  } ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isLoading ? (
                  <Loader size="sm" color="white" />
                ) : (
                  <>
                    Continue to Menu
                    <ChevronRightIcon className="w-5 h-5" />
                  </>
                )}
              </button>

              {/* Guest Link */}
              <button
                onClick={handleGuestContinue}
                className="w-full text-center text-sm text-gray-500 hover:text-gray-700 py-2 transition-colors"
              >
                Skip and continue as guest
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 text-center safe-area-bottom">
        <p className="text-xs text-gray-400">
          By continuing, you agree to our Terms of Service
        </p>
      </div>
    </div>
  )
}

export default CustomerEntry
