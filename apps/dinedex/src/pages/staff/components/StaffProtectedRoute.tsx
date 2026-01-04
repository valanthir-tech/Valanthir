import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { Loader } from '@/components/ui'
import StaffLayout from './StaffLayout'

interface StaffProtectedRouteProps {
  children: ReactNode
  requiredModule?: string
  requiredAction?: 'view' | 'create' | 'edit' | 'delete'
  redirectTo?: string
  skipLayout?: boolean // Allow pages to opt-out of StaffLayout if needed
}

/**
 * Staff Protected Route Component
 * Ensures only staff with proper database permissions can access routes
 * Handles both Supabase user sessions and localStorage-based staff login
 * Automatically wraps pages with StaffLayout (sidebar + theme)
 */
export default function StaffProtectedRoute({ 
  children, 
  requiredModule,
  requiredAction = 'view',
  redirectTo = '/dinedex/staff-portal/unauthorized',
  skipLayout = false
}: StaffProtectedRouteProps) {
  const { user, isLoading: contextLoading, currentStaff, hasPermission } = useSupabaseAuth()

  // Loading state
  if (contextLoading) {
    return (
      <Loader fullScreen text="Loading..." />
    )
  }

  // For staff login, we use JWT tokens for secure authentication
  // Check if we have JWT token in localStorage (replaces plain staff_id)
  const staffToken = localStorage.getItem('staff_token')
  const restaurantId = localStorage.getItem('staff_restaurant_id')
  const sessionExpires = localStorage.getItem('staff_session_expires')
  
  // Check session expiry for staff login (client-side check for UX)
  // Note: JWT token has its own expiry verified server-side
  if (staffToken && sessionExpires) {
    const expiresAt = parseInt(sessionExpires, 10)
    if (Date.now() > expiresAt) {
      // Session expired - clear credentials and redirect
      localStorage.removeItem('staff_token')
      localStorage.removeItem('staff_restaurant_id')
      localStorage.removeItem('staff_session_expires')
      sessionStorage.removeItem('staff_data')
      return <Navigate to="/dinedex/staff-login" replace />
    }
  }

  // Not authenticated (no user session AND no JWT token AND no currentStaff)
  if (!user && !staffToken && !currentStaff && !contextLoading) {
    return <Navigate to="/dinedex/staff-login" replace />
  }

  // Not a staff member (no staff record and no JWT token)
  // Allow access if we have token even if staff is still loading
  if (!currentStaff && !staffToken && !contextLoading) {
    return <Navigate to="/dinedex/staff-login" replace />
  }

  // Check permission if required
  if (requiredModule) {
    let hasPerm = false
    
    // Special handling for menu - check if user has any menu module permission
    if (requiredModule === 'menu') {
      hasPerm = hasPermission('menu_items', requiredAction) || 
                hasPermission('menu_categories', requiredAction) || 
                hasPermission('menu_addons', requiredAction)
    } else {
      // For all other modules, check the specific module
      hasPerm = hasPermission(requiredModule, requiredAction)
    }
    
    if (!hasPerm) {
      return <Navigate to={redirectTo} replace />
    }
  }

  // Wrap with StaffLayout to provide sidebar and theme
  // Pages can opt-out by setting skipLayout={true}
  if (skipLayout) {
    return <>{children}</>
  }

  return <StaffLayout>{children}</StaffLayout>
}
