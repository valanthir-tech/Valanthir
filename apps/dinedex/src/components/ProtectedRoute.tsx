import { Navigate, useLocation } from 'react-router-dom'
import { useSupabaseAuth } from '../contexts/SupabaseAuthContext'
import { Loader } from './ui'

interface ProtectedRouteProps {
  children: React.ReactNode
  redirectTo?: string
  requireRestaurant?: boolean
  requiredModule?: string // Module name for permission checking
  requiredAction?: 'view' | 'create' | 'edit' | 'delete' // Action required
}

/**
 * Route to Module Mapping
 * Maps route paths to permission modules for staff permission checking
 */
const ROUTE_TO_MODULE_MAP: Record<string, string> = {
  '/menu': 'menu',
  '/menu/categories': 'menu',
  '/menu/addons': 'menu',
  '/orders': 'orders',
  '/pos': 'orders',
  '/kot': 'kot',
  '/tables': 'tables',
  '/tables/space': 'tables',
  '/tables/qr-codes': 'tables',
  '/inventory/overall': 'inventory',
  '/inventory/stock': 'inventory',
  '/inventory/suppliers': 'inventory',
  '/inventory/orders': 'inventory',
  '/customer': 'customers',
  '/finance/reports': 'reports',
  '/finance/expenses': 'reports',
  '/finance/daybook': 'reports',
  '/finance/transactions': 'reports',
  '/finance/sales-purchase': 'reports',
  '/finance/payments': 'payments',
  '/finance/journal-voucher': 'reports',
  '/analytics': 'reports',
  '/services/dine-in': 'orders',
  '/services/takeaway': 'orders',
  '/services/delivery': 'delivery',
  '/services/reservation': 'tables',
  '/services/restro-link': 'menu',
  '/services/tables-spaces': 'tables',
  '/staff': 'staff',
  '/dashboard': 'dashboard',
  '/ai-insights': 'dashboard',
}

/**
 * Helper function to get module from route path
 */
const getModuleFromPath = (pathname: string): string | null => {
  // Check exact matches first
  if (ROUTE_TO_MODULE_MAP[pathname]) {
    return ROUTE_TO_MODULE_MAP[pathname]
  }

  // Check prefix matches (for nested routes)
  for (const [route, module] of Object.entries(ROUTE_TO_MODULE_MAP)) {
    if (pathname.startsWith(route)) {
      return module
    }
  }

  return null
}

/**
 * Protected Route Component
 * Uses Supabase authentication with RLS support
 * For staff members, checks permissions based on permission matrix
 * For owners/admins (with user session), allows full access
 */
const ProtectedRoute = ({
  children,
  redirectTo = '/login',
  requireRestaurant = false,
  requiredModule,
  requiredAction = 'view',
}: ProtectedRouteProps) => {
  const location = useLocation()
  const { isAuthenticated, isLoading, currentRestaurant, currentStaff, user, hasPermission } = useSupabaseAuth()

  // Check if staff JWT token exists in localStorage (secure authentication)
  const staffToken = localStorage.getItem('staff_token') || sessionStorage.getItem('staff_token')
  const staffRestaurantId = localStorage.getItem('staff_restaurant_id') || sessionStorage.getItem('staff_restaurant_id')
  const hasStaffCredentials = !!(staffToken && staffRestaurantId)

  // Check if Supabase session might exist (for main login)
  const hasSupabaseSessionKey = Object.keys(localStorage).concat(Object.keys(sessionStorage)).some(key => key.includes('-auth-token'))

  // Debug logging
  console.log('[ProtectedRoute] Check:', {
    path: location.pathname,
    isAuthenticated,
    isLoading,
    hasStaffCredentials,
    hasSupabaseSessionKey,
    hasCurrentStaff: !!currentStaff,
    hasUser: !!user,
    willShowLoading: isLoading || (hasStaffCredentials && !currentStaff && !user) || (hasSupabaseSessionKey && !user)
  })

  // Keep showing loading if:
  // 1. Context is still loading, OR
  // 2. We have staff credentials but staff not loaded yet, OR
  // 3. We have a Supabase session key but user not loaded yet
  if (isLoading || (hasStaffCredentials && !currentStaff && !user) || (hasSupabaseSessionKey && !user)) {
    console.log('[ProtectedRoute] Showing loading state')
    // Skeleton loading UI - matches DineDex light theme
    return (
      <div className="min-h-screen min-h-dvh flex bg-gray-50">
        {/* Sidebar skeleton - hidden on mobile */}
        <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-gray-200">
          <div className="flex items-center h-16 px-4 border-b border-gray-100">
            <div className="h-10 w-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl animate-pulse" />
            <div className="h-5 w-20 bg-gray-200 rounded ml-3 animate-pulse" />
          </div>
          <div className="flex-1 px-3 py-4 space-y-1.5">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-11 bg-gray-100 rounded-xl animate-pulse"
                style={{ animationDelay: `${i * 75}ms` }}
              />
            ))}
          </div>
        </div>

        {/* Main content skeleton */}
        <div className="flex-1 lg:pl-64 pb-20 lg:pb-0">
          {/* Header skeleton */}
          <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10">
            <div className="h-6 w-32 bg-gray-200 rounded-lg animate-pulse" />
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-gray-100 rounded-xl animate-pulse" />
              <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse" />
            </div>
          </header>

          {/* Content skeleton */}
          <main className="p-4 lg:p-6">
            {/* Stats cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-28 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse flex flex-col justify-between p-4"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="h-4 w-20 bg-gray-100 rounded" />
                  <div className="h-8 w-16 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
            {/* Main content area */}
            <div
              className="h-80 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse"
              style={{ animationDelay: '400ms' }}
            />
          </main>
        </div>

        {/* Bottom nav skeleton - mobile only */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 flex items-center justify-around px-2 safe-area-bottom">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-10 w-12 bg-gray-100 rounded-xl animate-pulse"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
      </div>
    )
  }

  // Check if staff is logged in (via currentStaff - must be loaded at this point)
  const isStaffLoggedIn = !!currentStaff

  // If user is authenticated (owner/admin with Supabase session), allow full access
  if (user) {
    // Check restaurant requirement
    if (requireRestaurant && !currentRestaurant) {
      return <Navigate to="/select-restaurant" replace />
    }
    return <>{children}</>
  }

  // If staff is logged in, redirect them to staff portal routes instead of admin routes
  if (isStaffLoggedIn) {
    // Get module from route if not explicitly provided
    const module = requiredModule || getModuleFromPath(location.pathname)

    // If this is NOT a staff portal route, redirect to staff portal equivalent
    if (!location.pathname.startsWith('/staff-portal')) {
      // Map admin routes to staff portal routes
      const routeMap: Record<string, string> = {
        '/menu': '/staff-portal/menu',
        '/menu/categories': '/staff-portal/menu/categories',
        '/menu/addons': '/staff-portal/menu/addons',
        '/orders': '/staff-portal/orders',
        '/pos': '/staff-portal/orders',
        '/kot': '/staff-portal/kitchen',
        '/tables': '/staff-portal/tables',
        '/tables/space': '/staff-portal/tables',
        '/tables/qr-codes': '/staff-portal/tables',
        '/inventory/overall': '/staff-portal/inventory',
        '/inventory/stock': '/staff-portal/inventory',
        '/inventory/suppliers': '/staff-portal/inventory',
        '/inventory/orders': '/staff-portal/inventory',
        '/customer': '/staff-portal/customers',
        '/finance/reports': '/staff-portal/reports',
        '/finance/expenses': '/staff-portal/reports',
        '/finance/daybook': '/staff-portal/reports',
        '/finance/transactions': '/staff-portal/reports',
        '/finance/sales-purchase': '/staff-portal/reports',
        '/finance/payments': '/staff-portal/billing',
        '/finance/journal-voucher': '/staff-portal/reports',
        '/analytics': '/staff-portal/reports',
        '/staff': '/staff-portal',
        '/dashboard': '/staff-portal',
      }

      // Check for exact match first
      if (routeMap[location.pathname]) {
        return <Navigate to={routeMap[location.pathname]} replace />
      }

      // Check for prefix matches
      for (const [adminRoute, staffRoute] of Object.entries(routeMap)) {
        if (location.pathname.startsWith(adminRoute)) {
          return <Navigate to={staffRoute} replace />
        }
      }

      // If no mapping found, redirect to staff portal dashboard
      return <Navigate to="/staff-portal" replace />
    }

    // This is a staff portal route, check permissions
    if (module) {
      const hasPerm = hasPermission(module, requiredAction)
      if (!hasPerm) {
        // Staff doesn't have permission - redirect to staff portal unauthorized
        return <Navigate to="/staff-portal/unauthorized" replace />
      }
    }

    // Staff has permission (or no module required) - allow access
    // Check restaurant requirement
    if (requireRestaurant && !currentRestaurant) {
      return <Navigate to="/select-restaurant" replace />
    }
    return <>{children}</>
  }

  // Not authenticated (no user session and no staff login) - redirect to login
  console.log('[ProtectedRoute] REDIRECTING TO LOGIN - not authenticated!', {
    path: location.pathname,
    isAuthenticated,
    isLoading,
    hasUser: !!user,
    hasCurrentStaff: !!currentStaff,
    hasStaffCredentials,
    redirectTo
  })
  return <Navigate to={redirectTo} replace state={{ from: location }} />
}

export default ProtectedRoute
