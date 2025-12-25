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
  '/dinedex/menu': 'menu',
  '/dinedex/menu/categories': 'menu',
  '/dinedex/menu/addons': 'menu',
  '/dinedex/orders': 'orders',
  '/dinedex/pos': 'orders',
  '/dinedex/kot': 'kot',
  '/dinedex/tables': 'tables',
  '/dinedex/tables/space': 'tables',
  '/dinedex/tables/qr-codes': 'tables',
  '/dinedex/inventory/overall': 'inventory',
  '/dinedex/inventory/stock': 'inventory',
  '/dinedex/inventory/suppliers': 'inventory',
  '/dinedex/inventory/orders': 'inventory',
  '/dinedex/customer': 'customers',
  '/dinedex/finance/reports': 'reports',
  '/dinedex/finance/expenses': 'reports',
  '/dinedex/finance/daybook': 'reports',
  '/dinedex/finance/transactions': 'reports',
  '/dinedex/finance/sales-purchase': 'reports',
  '/dinedex/finance/payments': 'payments',
  '/dinedex/finance/journal-voucher': 'reports',
  '/dinedex/analytics': 'reports',
  '/dinedex/services/dine-in': 'orders',
  '/dinedex/services/takeaway': 'orders',
  '/dinedex/services/delivery': 'delivery',
  '/dinedex/services/reservation': 'tables',
  '/dinedex/services/restro-link': 'menu',
  '/dinedex/services/tables-spaces': 'tables',
  '/dinedex/staff': 'staff',
  '/dinedex/dashboard': 'dashboard',
  '/dinedex/ai-insights': 'dashboard',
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
  redirectTo = '/dinedex/login',
  requireRestaurant = false,
  requiredModule,
  requiredAction = 'view',
}: ProtectedRouteProps) => {
  const location = useLocation()
  const { isAuthenticated, isLoading, currentRestaurant, currentStaff, user, hasPermission } = useSupabaseAuth()
  
  // Check if staff credentials exist in localStorage
  const staffId = localStorage.getItem('staff_id')
  const staffRestaurantId = localStorage.getItem('staff_restaurant_id')
  const hasStaffCredentials = !!(staffId && staffRestaurantId)
  
  // If we have staff credentials but currentStaff is not loaded yet, keep loading
  // This prevents permission checks before staff data is available
  if (isLoading || (hasStaffCredentials && !currentStaff && !user)) {
    return (
      <Loader fullScreen text="Loading..." />
    )
  }

  // Check if staff is logged in (via currentStaff - must be loaded at this point)
  const isStaffLoggedIn = !!currentStaff

  // If user is authenticated (owner/admin with Supabase session), allow full access
  if (user) {
    // Check restaurant requirement
    if (requireRestaurant && !currentRestaurant) {
      return <Navigate to="/dinedex/select-restaurant" replace />
    }
    return <>{children}</>
  }

  // If staff is logged in, redirect them to staff portal routes instead of admin routes
  if (isStaffLoggedIn) {
    // Get module from route if not explicitly provided
    const module = requiredModule || getModuleFromPath(location.pathname)
    
    // If this is NOT a staff portal route, redirect to staff portal equivalent
    if (!location.pathname.startsWith('/dinedex/staff-portal')) {
      // Map admin routes to staff portal routes
      const routeMap: Record<string, string> = {
        '/dinedex/menu': '/dinedex/staff-portal/menu',
        '/dinedex/menu/categories': '/dinedex/staff-portal/menu/categories',
        '/dinedex/menu/addons': '/dinedex/staff-portal/menu/addons',
        '/dinedex/orders': '/dinedex/staff-portal/orders',
        '/dinedex/pos': '/dinedex/staff-portal/orders',
        '/dinedex/kot': '/dinedex/staff-portal/kitchen',
        '/dinedex/tables': '/dinedex/staff-portal/tables',
        '/dinedex/tables/space': '/dinedex/staff-portal/tables',
        '/dinedex/tables/qr-codes': '/dinedex/staff-portal/tables',
        '/dinedex/inventory/overall': '/dinedex/staff-portal/inventory',
        '/dinedex/inventory/stock': '/dinedex/staff-portal/inventory',
        '/dinedex/inventory/suppliers': '/dinedex/staff-portal/inventory',
        '/dinedex/inventory/orders': '/dinedex/staff-portal/inventory',
        '/dinedex/customer': '/dinedex/staff-portal/customers',
        '/dinedex/finance/reports': '/dinedex/staff-portal/reports',
        '/dinedex/finance/expenses': '/dinedex/staff-portal/reports',
        '/dinedex/finance/daybook': '/dinedex/staff-portal/reports',
        '/dinedex/finance/transactions': '/dinedex/staff-portal/reports',
        '/dinedex/finance/sales-purchase': '/dinedex/staff-portal/reports',
        '/dinedex/finance/payments': '/dinedex/staff-portal/billing',
        '/dinedex/finance/journal-voucher': '/dinedex/staff-portal/reports',
        '/dinedex/analytics': '/dinedex/staff-portal/reports',
        '/dinedex/staff': '/dinedex/staff-portal',
        '/dinedex/dashboard': '/dinedex/staff-portal',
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
      return <Navigate to="/dinedex/staff-portal" replace />
    }
    
    // This is a staff portal route, check permissions
    if (module) {
      const hasPerm = hasPermission(module, requiredAction)
      if (!hasPerm) {
        // Staff doesn't have permission - redirect to staff portal unauthorized
        return <Navigate to="/dinedex/staff-portal/unauthorized" replace />
      }
    }
    
    // Staff has permission (or no module required) - allow access
    // Check restaurant requirement
    if (requireRestaurant && !currentRestaurant) {
      return <Navigate to="/dinedex/select-restaurant" replace />
    }
    return <>{children}</>
  }

  // Not authenticated (no user session and no staff login) - redirect to login
  return <Navigate to={redirectTo} replace state={{ from: location }} />
}

export default ProtectedRoute
