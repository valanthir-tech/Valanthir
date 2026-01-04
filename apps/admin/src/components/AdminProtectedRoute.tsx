import { Navigate, useLocation } from 'react-router-dom'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'

interface AdminProtectedRouteProps {
  children: React.ReactNode
}

/**
 * Admin Protected Route Component
 * Only allows access to users with super admin role
 * 
 * Checks Supabase profiles table for is_super_admin flag
 * Works with RLS policies to ensure proper authorization
 */
const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
  const location = useLocation()
  const { user, isSuperAdmin, isLoading } = useSuperAdminAuth()

  if (isLoading) {
    // Skeleton loading UI - matches actual layout for better perceived performance
    return (
      <div className="min-h-screen flex bg-gray-900">
        {/* Sidebar skeleton */}
        <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-gray-800/50 border-r border-gray-700/50">
          <div className="flex items-center h-16 px-4 border-b border-gray-700/50">
            <div className="h-8 w-32 bg-gray-700/50 rounded animate-pulse" />
          </div>
          <div className="flex-1 px-3 py-4 space-y-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-700/30 rounded-lg animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
            ))}
          </div>
        </div>
        
        {/* Main content skeleton */}
        <div className="flex-1 lg:pl-64">
          {/* Header skeleton */}
          <header className="h-16 bg-gray-800/50 border-b border-gray-700/50 flex items-center justify-between px-6">
            <div className="h-6 w-48 bg-gray-700/50 rounded animate-pulse" />
            <div className="h-10 w-10 bg-gray-700/50 rounded-full animate-pulse" />
          </header>
          
          {/* Content skeleton */}
          <main className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-800/50 rounded-xl animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
            <div className="h-64 bg-gray-800/50 rounded-xl animate-pulse" style={{ animationDelay: '600ms' }} />
          </main>
        </div>
      </div>
    )
  }

  // Not authenticated at all - redirect to admin login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Authenticated but not a super admin - show access denied
  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-red-900 to-gray-900 p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg shadow-red-500/25">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Access Denied</h1>
          <p className="text-gray-400 mb-8">
            You don't have permission to access the Super Admin portal. This area is restricted to authorized administrators only.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a 
              href="/"
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Go Home
            </a>
            <a 
              href="/dinedex/dashboard"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default AdminProtectedRoute
