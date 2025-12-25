import { useMemo } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

/**
 * Unified hook for getting current user (owner or staff)
 * Works seamlessly for both Admin Panel (owners) and Staff Portal (staff)
 */
export interface CurrentUser {
  id: string
  type: 'owner' | 'staff'
  restaurantId: string
  canPerformAction: (module: string, action: string) => boolean
  isAuthenticated: boolean
}

export function useCurrentUser(): CurrentUser {
  const { user, currentStaff, currentRestaurant, hasPermission, isAuthenticated } = useSupabaseAuth()

  return useMemo(() => {
    // Determine if owner or staff
    const isOwner = !!user
    const isStaff = !!currentStaff && !user // Staff without Supabase user session
    
    // Get restaurant ID
    const restaurantId = currentRestaurant?.id || ''
    
    // Get user ID based on type
    let userId = ''
    let userType: 'owner' | 'staff' = 'owner'
    
    if (isOwner) {
      userId = user.id
      userType = 'owner'
    } else if (isStaff) {
      userId = currentStaff.id
      userType = 'staff'
    }

    // Permission check function
    const canPerformAction = (module: string, action: string): boolean => {
      // Owners have full permissions
      if (isOwner) {
        return true
      }
      
      // Staff permissions are checked via context
      if (isStaff) {
        // Map action strings to permission types
        const actionMap: Record<string, 'view' | 'create' | 'edit' | 'delete'> = {
          'view': 'view',
          'create': 'create',
          'edit': 'edit',
          'update': 'edit',
          'update_status': 'edit',
          'delete': 'delete',
          'cancel': 'delete',
          'process': 'create',
          'refund': 'edit',
          'mark_ready': 'edit',
          'assign': 'edit',
        }
        
        const permissionAction = actionMap[action.toLowerCase()] || 'view'
        return hasPermission(module.toLowerCase(), permissionAction)
      }
      
      return false
    }

    return {
      id: userId,
      type: userType,
      restaurantId,
      canPerformAction,
      isAuthenticated: isAuthenticated && (isOwner || isStaff),
    }
  }, [user, currentStaff, currentRestaurant, hasPermission, isAuthenticated])
}

