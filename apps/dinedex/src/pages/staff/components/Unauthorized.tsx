import { Link } from 'react-router-dom'
import { Lock, ArrowLeft } from 'lucide-react'
import { ROUTES } from '@/config/routes'

/**
 * Unauthorized Page
 * Shown when staff member tries to access a page they don't have permission for
 */
export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
        {/* Icon */}
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-red-600" />
        </div>

        {/* Heading */}
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Access Denied</h1>
        <p className="text-gray-600 mb-2">
          You don't have permission to access this page.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          If you believe this is an error, please contact your restaurant manager.
        </p>

        {/* Actions */}
        <div className="space-y-3">
          <Link
            to={ROUTES.staffPortal || '/dinedex/staff-portal'}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
          
          <Link
            to="/dinedex/staff-login"
            className="block text-sm text-gray-600 hover:text-orange-600 transition-colors"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  )
}

