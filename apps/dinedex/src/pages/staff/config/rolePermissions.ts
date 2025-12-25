/**
 * Role-Based Permission Configuration
 * Defines what modules each staff role can access
 * 
 * NOTE: This is now a FALLBACK configuration. The primary source of truth is the database
 * (roles.permissions JSONB field). This file is used when database permissions are not available
 * or during development/initial setup.
 */

export type StaffRole = 
  | 'Owner'
  | 'Admin'
  | 'Manager'
  | 'Captain'
  | 'Waiter'
  | 'Chef'
  | 'Cashier'
  | 'Delivery Rider'
  | 'Inventory Manager'

export type Permission = 
  | 'dashboard'
  | 'orders'
  | 'kot'
  | 'tables'
  | 'menu'
  | 'inventory'
  | 'staff'
  | 'finance'
  | 'customers'
  | 'delivery'
  | 'payments'
  | 'settings'
  | 'reports'
  | 'billing'
  | 'suppliers'
  | 'purchase_orders'
  | 'approve_expenses'
  | 'staff_schedule'

/**
 * Fallback permissions configuration
 * Used when database permissions are not available
 */
export const rolePermissions: Record<StaffRole, Permission[]> = {
  'Owner': [
    'dashboard',
    'orders',
    'kot',
    'tables',
    'menu',
    'inventory',
    'staff',
    'finance',
    'customers',
    'delivery',
    'payments',
    'settings',
    'reports',
    'billing',
    'suppliers',
    'purchase_orders',
    'approve_expenses',
    'staff_schedule'
  ],
  
  'Admin': [
    'dashboard',
    'orders',
    'kot',
    'tables',
    'menu',
    'inventory',
    'staff',
    'finance',
    'customers',
    'delivery',
    'payments',
    'reports',
    'billing',
    'suppliers',
    'purchase_orders',
    'staff_schedule'
  ],
  
  'Manager': [
    'dashboard',
    'orders',
    'tables',
    'staff',
    'reports',
    'approve_expenses',
    'staff_schedule',
    'customers',
    'kot'
  ],
  
  'Captain': [
    'dashboard',
    'tables',
    'orders',
    'staff_schedule',
    'customers',
    'kot'
  ],
  
  'Waiter': [
    'tables',
    'orders',
    'menu',
    'kot'
  ],
  
  'Chef': [
    'kot'
  ],
  
  'Cashier': [
    'billing',
    'payments',
    'customers',
    'orders'
  ],
  
  'Delivery Rider': [
    'delivery'
  ],
  
  'Inventory Manager': [
    'inventory',
    'suppliers',
    'purchase_orders',
    'reports'
  ]
}

export const roleLayoutPreference: Record<StaffRole, 'mobile' | 'desktop' | 'responsive'> = {
  'Owner': 'desktop',
  'Admin': 'desktop',
  'Manager': 'desktop',
  'Captain': 'responsive',
  'Waiter': 'mobile',
  'Chef': 'mobile',
  'Cashier': 'desktop',
  'Delivery Rider': 'mobile',
  'Inventory Manager': 'desktop'
}

/**
 * Check if a role has a permission (FALLBACK ONLY)
 * In production, use database permissions via SupabaseAuthContext
 */
export const hasPermission = (role: StaffRole, permission: Permission): boolean => {
  return rolePermissions[role]?.includes(permission) || false
}

/**
 * Get all permissions for a role (FALLBACK ONLY)
 * In production, use database permissions via SupabaseAuthContext
 */
export const getPermissions = (role: StaffRole): Permission[] => {
  return rolePermissions[role] || []
}

/**
 * Convert database permissions format to Permission array
 * Database format: { modules: { "module_name": ["view", "create", "edit"] } }
 * Returns: Permission[] array
 */
export const dbPermissionsToArray = (dbPermissions: any): Permission[] => {
  if (!dbPermissions?.modules) return []
  
  const permissions: Permission[] = []
  const validPermissions: Permission[] = [
    'dashboard', 'orders', 'kot', 'tables', 'menu', 'inventory', 'staff',
    'finance', 'customers', 'delivery', 'payments', 'settings', 'reports',
    'billing', 'suppliers', 'purchase_orders', 'approve_expenses',
    'staff_schedule'
  ]

  Object.keys(dbPermissions.modules).forEach(module => {
    const moduleLower = module.toLowerCase()
    if (validPermissions.includes(moduleLower as Permission)) {
      const actions = dbPermissions.modules[module]
      // If has any actions (view, create, etc), include the permission
      if (Array.isArray(actions) && actions.length > 0) {
        permissions.push(moduleLower as Permission)
      }
    }
  })

  return permissions
}

export const getLayoutPreference = (role: StaffRole): 'mobile' | 'desktop' | 'responsive' => {
  return roleLayoutPreference[role] || 'responsive'
}
