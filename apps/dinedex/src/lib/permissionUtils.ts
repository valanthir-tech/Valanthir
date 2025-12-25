/**
 * Permission Module Constants
 * Maps UI features to their corresponding permission modules
 */
export const PERMISSION_MODULES = {
  DASHBOARD: 'dashboard',
  ORDERS: 'orders',
  KOT: 'kot',
  TABLES: 'tables',
  MENU: 'menu',
  INVENTORY: 'inventory',
  FINANCE: 'finance',
  CUSTOMERS: 'customers',
  REPORTS: 'reports',
  STAFF: 'staff',
  BILLING: 'billing',
  PAYMENTS: 'payments',
  DELIVERY: 'delivery',
} as const

export type PermissionModule = typeof PERMISSION_MODULES[keyof typeof PERMISSION_MODULES]

/**
 * Permission Action Types
 */
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete'

/**
 * Permission Structure
 */
export interface Permission {
  module: string
  actions: {
    view: boolean
    create: boolean
    edit: boolean
    delete: boolean
  }
}

/**
 * Check if a user has a specific permission
 * @param permissions - Array of user permissions from role
 * @param module - Module to check (e.g., 'orders', 'menu')
 * @param action - Action to check ('view', 'create', 'edit', 'delete')
 * @returns boolean
 */
export function checkPermission(
  permissions: Permission[],
  module: string,
  action: PermissionAction
): boolean {
  const permission = permissions.find(p => p.module.toLowerCase() === module.toLowerCase())
  return permission?.actions[action] || false
}

/**
 * Check if user has view permission for a module
 */
export function canViewModule(permissions: Permission[], module: string): boolean {
  return checkPermission(permissions, module, 'view')
}

/**
 * Check if user has create permission for a module
 */
export function canCreateInModule(permissions: Permission[], module: string): boolean {
  return checkPermission(permissions, module, 'create')
}

/**
 * Check if user has edit permission for a module
 */
export function canEditInModule(permissions: Permission[], module: string): boolean {
  return checkPermission(permissions, module, 'edit')
}

/**
 * Check if user has delete permission for a module
 */
export function canDeleteInModule(permissions: Permission[], module: string): boolean {
  return checkPermission(permissions, module, 'delete')
}

/**
 * Check if user has any permission for a module
 */
export function hasAnyPermissionForModule(permissions: Permission[], module: string): boolean {
  const permission = permissions.find(p => p.module.toLowerCase() === module.toLowerCase())
  if (!permission) return false
  
  return Object.values(permission.actions).some(allowed => allowed)
}

/**
 * Get all modules user has access to (view permission)
 */
export function getAccessibleModules(permissions: Permission[]): string[] {
  return permissions
    .filter(p => p.actions.view)
    .map(p => p.module)
}

/**
 * Check if user has all specified permissions
 */
export function hasAllPermissions(
  permissions: Permission[],
  checks: Array<{ module: string; action: PermissionAction }>
): boolean {
  return checks.every(check => checkPermission(permissions, check.module, check.action))
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(
  permissions: Permission[],
  checks: Array<{ module: string; action: PermissionAction }>
): boolean {
  return checks.some(check => checkPermission(permissions, check.module, check.action))
}

/**
 * Filter a list of items based on required permission
 */
export function filterByPermission<T extends { module: string }>(
  items: T[],
  permissions: Permission[],
  action: PermissionAction = 'view'
): T[] {
  return items.filter(item => checkPermission(permissions, item.module, action))
}
