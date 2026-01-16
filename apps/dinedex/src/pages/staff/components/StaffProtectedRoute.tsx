import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { Loader } from '@/components/ui'
import StaffLayout from './StaffLayout'

import { useStaffSession } from '@/hooks/useStaffSession'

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
  redirectTo = '/staff-portal/unauthorized',
  skipLayout = false
}: StaffProtectedRouteProps) {
  // Keep staff session alive
  useStaffSession()

  const { user, isLoading: contextLoading, currentStaff, hasPermission } = useSupabaseAuth()

  // For staff login, we use JWT tokens for secure authentication
  // Check if we have JWT token in localStorage or sessionStorage
  let staffToken = localStorage.getItem('staff_token')
  let restaurantId = localStorage.getItem('staff_restaurant_id')
  let sessionExpires = localStorage.getItem('staff_session_expires')

  if (!staffToken || !restaurantId) {
    staffToken = sessionStorage.getItem('staff_token')
    restaurantId = sessionStorage.getItem('staff_restaurant_id')
    sessionExpires = sessionStorage.getItem('staff_session_expires')
  }

  const hasStaffCredentials = !!(staffToken && restaurantId)

  // Debug logging
  console.log('[StaffProtectedRoute] Check:', {
    contextLoading,
    hasStaffCredentials,
    hasCurrentStaff: !!currentStaff,
    hasUser: !!user,
    willShowLoading: contextLoading || (hasStaffCredentials && !currentStaff && !user)
  })

  // Loading state - wait for auth context AND staff data to load if we have credentials
  // This is critical to prevent premature redirects
  if (contextLoading || (hasStaffCredentials && !currentStaff && !user)) {
    console.log('[StaffProtectedRoute] Showing loading state')
    return (
      <Loader fullScreen text="Loading..." />
    )
  }

  // Check session expiry for staff login (client-side check for UX)
  // Note: JWT token has its own expiry verified server-side
  if (staffToken && sessionExpires) {
    try {
      const expiresAt = new Date(sessionExpires)
      if (Date.now() >= expiresAt.getTime()) {
        console.log('[StaffProtectedRoute] Session expired, redirecting to login')
        // Session expired - clear credentials and redirect
        localStorage.removeItem('staff_token')
        localStorage.removeItem('staff_restaurant_id')
        localStorage.removeItem('staff_session_expires')
        sessionStorage.removeItem('staff_token')
        sessionStorage.removeItem('staff_restaurant_id')
        sessionStorage.removeItem('staff_session_expires')
        sessionStorage.removeItem('staff_data')
        return <Navigate to="/staff-login" replace />
      }
    } catch (err) {
      // Invalid expiry format - don't logout, let server-side validation handle it
      console.warn('Invalid session expiry format:', err)
    }
  }

  // Not authenticated (no user session AND no JWT token AND no currentStaff)
  if (!user && !staffToken && !currentStaff) {
    console.log('[StaffProtectedRoute] REDIRECTING TO LOGIN - no auth!')
    return <Navigate to="/staff-login" replace />
  }

  // If we have staff credentials but no currentStaff loaded yet, keep showing loader
  // This should have been caught above, but double-check
  if (hasStaffCredentials && !currentStaff && !user) {
    return <Loader fullScreen text="Loading staff data..." />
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
