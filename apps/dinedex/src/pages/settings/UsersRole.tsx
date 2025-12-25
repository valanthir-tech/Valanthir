import { useState, useEffect } from 'react'
import { PageHeader, ActionButton, EmptyState } from '@/components/ui'
import { FilterBar, FilterSearch, FilterResults } from '@/components/ui/FilterBar'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useStaff } from '@/hooks/api'
import Checkbox from '@/components/shared/Checkbox'
import type { Role } from '@/lib/database.types'

// Module-level permission structure
interface ModulePermission {
  id: string
  name: string
  description: string
  icon: JSX.Element
  view: boolean
  create: boolean
  edit: boolean
  delete: boolean
}

// Preset role template
interface PresetRole {
  name: string
  description: string
  color: string
  permissions: Record<string, string[]>
}

// Color options for roles
const colors = [
  { name: 'Orange', value: '#f97316', gradient: 'from-orange-500 to-red-600' },
  { name: 'Red', value: '#ef4444', gradient: 'from-red-500 to-rose-600' },
  { name: 'Blue', value: '#3b82f6', gradient: 'from-blue-500 to-indigo-600' },
  { name: 'Green', value: '#22c55e', gradient: 'from-green-500 to-emerald-600' },
  { name: 'Purple', value: '#a855f7', gradient: 'from-purple-500 to-pink-600' },
  { name: 'Yellow', value: '#eab308', gradient: 'from-yellow-500 to-amber-600' },
  { name: 'Cyan', value: '#06b6d4', gradient: 'from-cyan-500 to-teal-600' },
  { name: 'Pink', value: '#ec4899', gradient: 'from-pink-500 to-rose-600' },
]

// Helper to get gradient from color
const getGradient = (color: string): string => {
  const found = colors.find(c => c.value === color)
  return found?.gradient || 'from-gray-500 to-gray-600'
}

const UsersRole = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [activeTab, setActiveTab] = useState<'roles' | 'permissions'>('roles')
  const [selectedRoleForPermissions, setSelectedRoleForPermissions] = useState<Role | null>(null)
  const toast = useToast()
  
  const { currentRestaurant, currentStaff, refreshStaffPermissions } = useSupabaseAuth()
  const { 
    staff, 
    roles, 
    isLoading, 
    error,
    fetchRoles, 
    createRole, 
    updateRole, 
    deleteRole: deleteRoleApi,
    fetchStaff
  } = useStaff({ restaurantId: currentRestaurant?.id || '' })

  // Form state
  const [roleName, setRoleName] = useState('')
  const [roleDescription, setRoleDescription] = useState('')
  const [selectedColor, setSelectedColor] = useState('#f97316')

  // Module-level permissions - Each module has View/Create/Edit/Delete actions
  const [modulePermissions, setModulePermissions] = useState<ModulePermission[]>([
    {
      id: 'dashboard',
      name: 'Dashboard',
      description: 'View dashboard, analytics, and AI insights',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'orders',
      name: 'Orders & POS',
      description: 'Create orders via POS, view all orders, update status, cancel orders',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'kot',
      name: 'KOT (Kitchen)',
      description: 'View KOTs, update status, mark ready, print KOTs',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'ready_to_serve',
      name: 'Ready to Serve',
      description: 'View ready orders, pick up orders, mark as delivered, release orders',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'tables',
      name: 'Tables & Spaces',
      description: 'View tables, update status, assign tables, manage spaces',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'menu_items',
      name: 'Menu Items',
      description: 'View, create, edit, and delete menu items',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'menu_categories',
      name: 'Menu Categories',
      description: 'View, create, edit, and delete menu categories',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'menu_addons',
      name: 'Menu Add-ons',
      description: 'View, create, edit, and delete menu add-ons',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'inventory',
      name: 'Inventory',
      description: 'View inventory, manage stock levels, adjust stock',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'suppliers',
      name: 'Suppliers',
      description: 'View, create, edit, and delete suppliers',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'purchase_orders',
      name: 'Purchase Orders',
      description: 'View, create, edit, and delete purchase orders',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'analytics',
      name: 'Analytics & Reports',
      description: 'View analytics, reports, and export data',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'expenses',
      name: 'Expenses',
      description: 'View, create, edit, and delete expenses',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'payments',
      name: 'Payments',
      description: 'Process payments, view history, process refunds',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'customers',
      name: 'Customers',
      description: 'View customers, manage customer data, view order history',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'staff',
      name: 'Staff Management',
      description: 'View staff, manage staff members, manage roles and permissions',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'settings',
      name: 'Settings',
      description: 'View and manage restaurant settings, tax rates, printers, invoices',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
    {
      id: 'billing',
      name: 'Billing & Subscription',
      description: 'View billing, manage subscription, make payments',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>,
      view: false,
      create: false,
      edit: false,
      delete: false
    },
  ])

  // Preset role templates
  const presetRoles: PresetRole[] = [
    {
      name: 'Waiter',
      description: 'Can take orders, manage tables, view KOTs, serve ready orders',
      color: '#3b82f6',
      permissions: {
        orders: ['view', 'create', 'edit'],
        kot: ['view', 'edit'],
        ready_to_serve: ['view', 'edit'],
        tables: ['view', 'edit'],
        menu_items: ['view'],
        menu_categories: ['view'],
        menu_addons: ['view'],
        payments: ['view', 'create'],
        customers: ['view', 'create', 'edit'],
      }
    },
    {
      name: 'Chef',
      description: 'Can view and update KOT status, mark items ready',
      color: '#ef4444',
      permissions: {
        kot: ['view', 'edit'],
        orders: ['view'],
        menu_items: ['view'],
        menu_categories: ['view'],
        menu_addons: ['view'],
      }
    },
    {
      name: 'Cashier',
      description: 'Can process payments, view orders, manage customers',
      color: '#22c55e',
      permissions: {
        orders: ['view'],
        payments: ['view', 'create', 'edit'],
        customers: ['view', 'create', 'edit'],
        dashboard: ['view'],
      }
    },
    {
      name: 'Manager',
      description: 'Full access except billing and staff management',
      color: '#a855f7',
      permissions: {
        dashboard: ['view'],
        orders: ['view', 'create', 'edit', 'delete'],
        kot: ['view', 'edit'],
        ready_to_serve: ['view', 'edit'],
        tables: ['view', 'create', 'edit', 'delete'],
        menu_items: ['view', 'create', 'edit', 'delete'],
        menu_categories: ['view', 'create', 'edit', 'delete'],
        menu_addons: ['view', 'create', 'edit', 'delete'],
        inventory: ['view', 'create', 'edit'],
        suppliers: ['view', 'create', 'edit'],
        purchase_orders: ['view', 'create', 'edit'],
        analytics: ['view'],
        expenses: ['view', 'create', 'edit'],
        payments: ['view', 'create', 'edit'],
        customers: ['view', 'create', 'edit', 'delete'],
        settings: ['view', 'edit'],
      }
    },
    {
      name: 'Inventory Manager',
      description: 'Can manage inventory, suppliers, and purchase orders',
      color: '#06b6d4',
      permissions: {
        inventory: ['view', 'create', 'edit', 'delete'],
        suppliers: ['view', 'create', 'edit', 'delete'],
        purchase_orders: ['view', 'create', 'edit', 'delete'],
        menu_items: ['view', 'edit'],
        analytics: ['view'],
      }
    },
  ]

  const togglePermission = (moduleId: string, action: 'view' | 'create' | 'edit' | 'delete') => {
    setModulePermissions(prev => prev.map(module => {
      if (module.id === moduleId) {
        return { ...module, [action]: !module[action] }
      }
      return module
    }))
  }

  const applyPresetRole = (preset: PresetRole) => {
    setModulePermissions(prev => prev.map(module => {
      const moduleActions = preset.permissions[module.id] || []
      return {
        ...module,
        view: moduleActions.includes('view'),
        create: moduleActions.includes('create'),
        edit: moduleActions.includes('edit'),
        delete: moduleActions.includes('delete'),
        }
    }))
    toast.success('Preset Applied', `${preset.name} permissions have been applied`)
  }

  // Load roles on mount
  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchRoles()
      fetchStaff()
    }
  }, [currentRestaurant?.id, fetchRoles, fetchStaff])

  // Calculate staff count per role
  const getStaffCount = (roleId: string): number => {
    return staff.filter(s => s.role_id === roleId).length
  }

  const handleCreateRole = async () => {
    if (!roleName.trim()) {
      toast.error('Error', 'Role name is required')
      return
    }

    if (!currentRestaurant?.id) {
      toast.error('Error', 'No restaurant selected')
      return
    }

    // Convert permissions to the new database format: {modules: {module_name: [actions]}}
    // When creating a new role, default to empty permissions (user will configure later via Permission Matrix tab)
    const permissionsForDb: { modules: Record<string, string[]> } = { modules: {} }
    
    // Note: Permissions are configured later via the "Permission Matrix" tab
    // This ensures the role is created with empty permissions initially

    try {
      const result = await createRole({
        name: roleName.trim(),
        description: roleDescription.trim() || null,
        color: selectedColor,
        permissions: permissionsForDb as any,
        is_default: false,
        is_system: false
      })

      if (result) {
        toast.success('Success', `Role "${roleName}" has been created successfully`)
        setShowCreateModal(false)
        setRoleName('')
        setRoleDescription('')
        setSelectedColor('#f97316')
        // Reset permissions to defaults if needed
      } else {
        toast.error('Error', error || 'Failed to create role')
      }
    } catch (err) {
      console.error('Create role error:', err)
      toast.error('Error', 'An unexpected error occurred')
    }
  }

  const handleEditRole = (role: Role) => {
    setSelectedRole(role)
    setRoleName(role.name)
    setRoleDescription(role.description || '')
    setSelectedColor(role.color)
    setShowEditModal(true)
  }

  const handleUpdateRole = async () => {
    if (!selectedRole || !roleName) return

    const success = await updateRole(selectedRole.id, {
      name: roleName,
      description: roleDescription || null,
      color: selectedColor
    })

    if (success) {
      toast.success('Role Updated', `${roleName} has been updated successfully`)
      setShowEditModal(false)
      setSelectedRole(null)
      setRoleName('')
      setRoleDescription('')
    } else {
      toast.error('Error', error || 'Failed to update role')
    }
  }

  const handleDeleteRole = async (roleId: string) => {
    const role = roles.find(r => r.id === roleId)
    if (role?.is_system) {
      toast.error('Cannot Delete', 'System roles cannot be deleted')
      return
    }
    if (confirm('Are you sure you want to delete this role?')) {
      const success = await deleteRoleApi(roleId)
      if (success) {
        toast.success('Role Deleted', 'Role has been removed successfully')
      } else {
        toast.error('Error', error || 'Failed to delete role')
      }
    }
  }

  // NOTE: Explicit save handler is now implemented inline with the
  // "Save Permissions" button below to avoid duplicate logic. This
  // placeholder is kept for potential future reuse.
  const handleSavePermissions = async () => {
    if (!selectedRoleForPermissions) {
      toast.error('Error', 'Please select a role to save permissions')
      return
    }
  }

  const filteredRoles = roles.filter(role =>
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (role.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalStaff = staff.length

  // Loading skeleton
  if (isLoading && roles.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-4 md:p-6 lg:p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-48 mb-8"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <div key={i} className="h-40 bg-gray-200 rounded-2xl"></div>)}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="User Roles & Permissions"
          subtitle="Manage staff roles and access control"
          backLink="/dinedex/settings"
        >
          <ActionButton variant="primary" size="md" onClick={() => setShowCreateModal(true)} icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }>
            Add Role
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{roles.length}</div>
            <div className="text-sm text-gray-500">Total Roles</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{roles.filter(r => r.is_default).length}</div>
            <div className="text-sm text-gray-500">Default Roles</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{roles.filter(r => !r.is_default).length}</div>
            <div className="text-sm text-gray-500">Custom Roles</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="text-2xl font-bold text-orange-600">{totalStaff}</div>
            <div className="text-sm text-gray-500">Total Staff</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
              activeTab === 'roles' 
                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg' 
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Roles ({roles.length})
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
              activeTab === 'permissions' 
                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg' 
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Permission Matrix
          </button>
        </div>

        {/* Roles Tab */}
        {activeTab === 'roles' && (
          <>
            {/* Filters */}
            <FilterBar className="mb-6">
              <FilterSearch value={searchTerm} onChange={setSearchTerm} placeholder="Search roles..." className="max-w-xs" />
              <FilterResults shown={filteredRoles.length} total={roles.length} />
            </FilterBar>

            {/* Roles Grid */}
            {filteredRoles.length === 0 ? (
              <EmptyState 
                icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} 
                title="No Roles Found" 
                description="No roles match your search criteria." 
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRoles.map((role) => (
                  <div key={role.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group">
                    <div className={`h-2 bg-gradient-to-r ${getGradient(role.color)}`}></div>
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getGradient(role.color)} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                            {role.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900">{role.name}</h3>
                            <p className="text-xs text-gray-500 line-clamp-1">{role.description || 'No description'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {role.is_system && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">System</span>
                        )}
                        {role.is_default && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">Default</span>
                        )}
                        {!role.is_default && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Custom</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{getStaffCount(role.id)} users</span>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEditRole(role)}
                            className="px-3 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                          >
                            Edit
                          </button>
                          {!role.is_system && (
                            <button 
                              onClick={() => handleDeleteRole(role.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Permissions Tab */}
        {activeTab === 'permissions' && (
          <div className="space-y-6">
            {/* Role Selector */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Role to Edit Permissions
              </label>
              <select
                value={selectedRoleForPermissions?.id || ''}
                onChange={(e) => {
                  const role = roles.find(r => r.id === e.target.value)
                  if (role) {
                    setSelectedRoleForPermissions(role)
                    // Load role's permissions into state
                    const rolePerms = role.permissions as any
                    
                    // Handle new database format: {modules: {module_name: [actions]}}
                    if (rolePerms?.modules && typeof rolePerms.modules === 'object') {
                      setModulePermissions(prev => prev.map(module => {
                        const moduleActions = rolePerms.modules[module.id]
                          if (Array.isArray(moduleActions)) {
                            return {
                            ...module,
                              view: moduleActions.includes('view'),
                              create: moduleActions.includes('create'),
                              edit: moduleActions.includes('edit'),
                              delete: moduleActions.includes('delete'),
                            }
                          }
                        return { ...module, view: false, create: false, edit: false, delete: false }
                      }))
                    } 
                    // Fallback to old array format for backward compatibility
                    else if (Array.isArray(rolePerms)) {
                      setModulePermissions(prev => prev.map(module => {
                        const rolePerm = rolePerms.find((p: any) => p.module === module.id)
                          if (rolePerm) {
                            return {
                            ...module,
                            view: rolePerm.actions?.view || false,
                            create: rolePerm.actions?.create || false,
                            edit: rolePerm.actions?.edit || false,
                            delete: rolePerm.actions?.delete || false,
                            }
                          }
                        return { ...module, view: false, create: false, edit: false, delete: false }
                      }))
                    } else {
                      // Reset to defaults if no permissions found
                      setModulePermissions(prev => prev.map(module => ({
                        ...module,
                        view: false,
                        create: false,
                        edit: false,
                        delete: false,
                      })))
                    }
                  }
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
              >
                <option value="">-- Select a role --</option>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>
                    {role.name} {role.is_system ? '(System)' : ''} {role.is_default ? '(Default)' : ''}
                  </option>
                ))}
              </select>

              {selectedRoleForPermissions && (
                <div className="mt-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getGradient(selectedRoleForPermissions.color)} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                      {selectedRoleForPermissions.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{selectedRoleForPermissions.name}</h3>
                      <p className="text-sm text-gray-600">{selectedRoleForPermissions.description || 'No description'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedRoleForPermissions && (
              <>
                {/* Preset Role Templates */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900">Quick Templates</h3>
                      <p className="text-sm text-gray-500">Apply preset permissions for common roles</p>
                  </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {presetRoles.map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() => applyPresetRole(preset)}
                        className="p-4 border-2 border-gray-200 rounded-xl hover:border-orange-400 hover:bg-orange-50 transition-all text-left group"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md"
                            style={{ background: preset.color }}
                          >
                            {preset.name.charAt(0)}
                    </div>
                    <div>
                            <h4 className="font-semibold text-gray-900 group-hover:text-orange-600">{preset.name}</h4>
                            <p className="text-xs text-gray-500">{preset.description}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                    </div>
                  </div>
                  
                {/* Module Permission Matrix */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-bold text-gray-900">Module Permissions</h2>
                    <p className="text-sm text-gray-500">Configure module-level access for {selectedRoleForPermissions.name}</p>
                  </div>
                  
                  {/* Table Header */}
                  <div className="hidden md:grid grid-cols-6 gap-4 p-4 border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-600">
                    <div className="col-span-2">Module</div>
                    <div className="text-center">View</div>
                    <div className="text-center">Create</div>
                    <div className="text-center">Edit</div>
                    <div className="text-center">Delete</div>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {modulePermissions.map((module) => (
                      <div key={module.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="md:grid md:grid-cols-6 md:gap-4 md:items-center">
                          {/* Module Info */}
                          <div className="col-span-2 mb-3 md:mb-0">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white flex-shrink-0">
                                {module.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-gray-900">{module.name}</h3>
                                <p className="text-xs text-gray-500 line-clamp-1">{module.description}</p>
                              </div>
                            </div>
                          </div>

                          {/* Permission Checkboxes */}
                          <div className="flex md:justify-center">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <Checkbox 
                                checked={module.view} 
                                onChange={() => togglePermission(module.id, 'view')}
                              />
                              <span className="text-xs text-gray-600 md:hidden">View</span>
                            </label>
                          </div>
                          <div className="flex md:justify-center">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <Checkbox 
                                checked={module.create} 
                                onChange={() => togglePermission(module.id, 'create')}
                              />
                              <span className="text-xs text-gray-600 md:hidden">Create</span>
                            </label>
                          </div>
                          <div className="flex md:justify-center">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <Checkbox 
                                checked={module.edit} 
                                onChange={() => togglePermission(module.id, 'edit')}
                              />
                              <span className="text-xs text-gray-600 md:hidden">Edit</span>
                            </label>
                          </div>
                          <div className="flex md:justify-center">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <Checkbox 
                                checked={module.delete} 
                                onChange={() => togglePermission(module.id, 'delete')}
                              />
                              <span className="text-xs text-gray-600 md:hidden">Delete</span>
                            </label>
                          </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

                {/* Save Button */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">Save Changes</h3>
                      <p className="text-sm text-gray-500">Update permissions for {selectedRoleForPermissions?.name || 'this role'}</p>
                    </div>
                    <ActionButton 
                      variant="primary" 
                      size="lg"
                      onClick={async () => {
                        if (!selectedRoleForPermissions) return
                        
                        // Convert permissions to the new database format: {modules: {module_name: [actions]}}
                        const permissionsForDb: { modules: Record<string, string[]> } = { modules: {} }
                        
                        modulePermissions.forEach(module => {
                          const allowedActions: string[] = []
                          if (module.view) allowedActions.push('view')
                          if (module.create) allowedActions.push('create')
                          if (module.edit) allowedActions.push('edit')
                          if (module.delete) allowedActions.push('delete')
                          
                          // Only add module if it has at least one action
                          if (allowedActions.length > 0) {
                            permissionsForDb.modules[module.id] = allowedActions
                          }
                        })

                        const success = await updateRole(selectedRoleForPermissions.id, {
                          permissions: permissionsForDb as any
                        })

                        if (success) {
                          toast.success('Success', `Permissions updated for ${selectedRoleForPermissions.name}`)

                          // If the currently logged-in staff is using this role,
                          // refresh their effective permissions in the auth context
                          if (currentStaff?.role_id === selectedRoleForPermissions.id) {
                            await refreshStaffPermissions()
                          }
                        } else {
                          toast.error('Error', error || 'Failed to update permissions')
                        }
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Save Permissions</span>
                      </div>
                    </ActionButton>
                  </div>
                </div>
              </>
            )}

            {!selectedRoleForPermissions && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Role</h3>
                  <p className="text-gray-500">Choose a role from the dropdown above to configure its permissions</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create Role Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-gray-900">Create New Role</h2>
                <button onClick={() => setShowCreateModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Role Name *</label>
                  <input 
                    type="text" 
                    value={roleName} 
                    onChange={(e) => setRoleName(e.target.value)} 
                    placeholder="e.g., Supervisor" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea 
                    value={roleDescription} 
                    onChange={(e) => setRoleDescription(e.target.value)} 
                    placeholder="Brief description of this role's responsibilities..." 
                    rows={3} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all resize-none" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Role Color *</label>
                  <div className="flex flex-wrap gap-3">
                    {colors.map((color) => (
                      <button 
                        key={color.value} 
                        onClick={() => setSelectedColor(color.value)} 
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color.gradient} transition-all ${
                          selectedColor === color.value 
                            ? 'ring-4 ring-offset-2 ring-orange-300 scale-110' 
                            : 'hover:scale-105'
                        }`} 
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex gap-3">
                    <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <h4 className="font-semibold text-amber-800 text-sm">Configure Permissions</h4>
                      <p className="text-xs text-amber-700 mt-1">After creating the role, go to "Permission Matrix" tab to configure detailed access control.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleCreateRole}>
                  Create Role
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Edit Role Modal */}
        {showEditModal && selectedRole && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-gray-900">Edit Role</h2>
                <button onClick={() => setShowEditModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-5">
                {selectedRole.is_system && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <div>
                        <h4 className="font-semibold text-red-800 text-sm">System Role</h4>
                        <p className="text-xs text-red-700 mt-1">This is a system role. Some properties cannot be changed.</p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Role Name *</label>
                  <input 
                    type="text" 
                    value={roleName} 
                    onChange={(e) => setRoleName(e.target.value)} 
                    placeholder="e.g., Supervisor" 
                    disabled={selectedRole.is_system}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all disabled:bg-gray-100 disabled:cursor-not-allowed" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea 
                    value={roleDescription} 
                    onChange={(e) => setRoleDescription(e.target.value)} 
                    placeholder="Brief description of this role's responsibilities..." 
                    rows={3} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all resize-none" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Role Color</label>
                  <div className="flex flex-wrap gap-3">
                    {colors.map((color) => (
                      <button 
                        key={color.value} 
                        onClick={() => setSelectedColor(color.value)} 
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color.gradient} transition-all ${
                          selectedColor === color.value 
                            ? 'ring-4 ring-offset-2 ring-orange-300 scale-110' 
                            : 'hover:scale-105'
                        }`} 
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleUpdateRole}>
                  Update Role
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowEditModal(false)}>
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UsersRole
