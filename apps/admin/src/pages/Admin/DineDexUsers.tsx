import { useState, useMemo } from 'react'
import { useDineDexUsers } from '@/hooks/api'
import LoadingFallback from '@/components/LoadingFallback'

// Role color mapping
const getRoleColor = (roleName: string): string => {
  const colors: Record<string, string> = {
    'Admin': '#f97316',
    'Manager': '#ef4444',
    'Chef': '#22c55e',
    'Waiter': '#3b82f6',
    'Cashier': '#a855f7',
    'Owner': '#f97316',
  }
  return colors[roleName] || '#6b7280'
}

// Role interface for local state
interface Role {
  id: string
  name: string
  description: string
  color: string
  employeeCount: number
  permissions: Array<{
    category: string
    items: Array<{ name: string; view: boolean; edit: boolean }>
  }>
}

const DineDexUsers = () => {
  const { users: employees, isLoading, error } = useDineDexUsers()

  const [activeTab, setActiveTab] = useState<'employees' | 'roles'>('employees')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('All')
  const [filterTenant, setFilterTenant] = useState('All')
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false)
  const [showAddRoleModal, setShowAddRoleModal] = useState(false)
  const [showPermissionsModal, setShowPermissionsModal] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<typeof employees[0] | null>(null)

  // Roles managed locally (would need separate backend for CRUD)
  const [roles] = useState<Role[]>([
    {
      id: 'ROLE001',
      name: 'Admin',
      description: 'Full system access with all permissions',
      color: '#f97316',
      employeeCount: 3,
      permissions: [
        {
          category: 'General',
          items: [
            { name: 'Dashboard', view: true, edit: true },
            { name: 'Reports', view: true, edit: true }
          ]
        },
        {
          category: 'Users',
          items: [
            { name: 'Staff Management', view: true, edit: true },
            { name: 'Role Management', view: true, edit: true }
          ]
        }
      ]
    },
    {
      id: 'ROLE002',
      name: 'Manager',
      description: 'Operational management access',
      color: '#ef4444',
      employeeCount: 4,
      permissions: [
        {
          category: 'General',
          items: [{ name: 'Dashboard', view: true, edit: false }]
        },
        {
          category: 'Orders',
          items: [
            { name: 'View Orders', view: true, edit: true },
            { name: 'Manage Orders', view: true, edit: false }
          ]
        }
      ]
    },
    {
      id: 'ROLE003',
      name: 'Chef',
      description: 'Kitchen and menu operations',
      color: '#22c55e',
      employeeCount: 5,
      permissions: [
        {
          category: 'General',
          items: [{ name: 'Dashboard', view: true, edit: false }]
        },
        {
          category: 'Kitchen',
          items: [
            { name: 'KOT', view: true, edit: true },
            { name: 'Inventory', view: true, edit: false }
          ]
        }
      ]
    },
    {
      id: 'ROLE004',
      name: 'Waiter',
      description: 'Order and table management',
      color: '#3b82f6',
      employeeCount: 8,
      permissions: [
        {
          category: 'General',
          items: [{ name: 'Dashboard', view: true, edit: false }]
        },
        {
          category: 'Service',
          items: [
            { name: 'Orders', view: true, edit: true },
            { name: 'Tables', view: true, edit: true }
          ]
        }
      ]
    },
    {
      id: 'ROLE005',
      name: 'Cashier',
      description: 'Billing and payment operations',
      color: '#a855f7',
      employeeCount: 2,
      permissions: [
        {
          category: 'General',
          items: [{ name: 'Dashboard', view: true, edit: false }]
        },
        {
          category: 'Finance',
          items: [
            { name: 'Billing', view: true, edit: true },
            { name: 'Reports', view: true, edit: false }
          ]
        }
      ]
    }
  ])

  // Filter employees based on search and filters
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        (emp.display_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (emp.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (emp.restaurant_name?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      const matchesRole = filterRole === 'All' || emp.role_name === filterRole
      const matchesTenant = filterTenant === 'All' || emp.restaurant_name === filterTenant
      return matchesSearch && matchesRole && matchesTenant
    })
  }, [employees, searchTerm, filterRole, filterTenant])

  // Compute unique values for filter dropdowns
  const uniqueRoles = useMemo(() => [...new Set(employees.map(e => e.role_name))], [employees])
  const uniqueTenants = useMemo(() => [...new Set(employees.map(e => e.restaurant_name))], [employees])

  // Stats
  const totalEmployees = employees.length
  const activeEmployees = employees.filter(e => e.status === 'active').length
  const totalRoles = roles.length

  // Loading state
  if (isLoading) {
    return <LoadingFallback />
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load users</h3>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    )
  }

  // Get permissions for an employee based on their role
  const getEmployeePermissions = (roleName: string): string[] => {
    const role = roles.find(r => r.name === roleName)
    if (!role) return []
    return role.permissions.flatMap(p => p.items.map(i => i.name))
  }

  return (
    <>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-0">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">DineDex - Users & Roles</h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">Manage restaurant employees, roles, and permissions across all tenants</p>
          </div>
          <button
            onClick={() => activeTab === 'employees' ? setShowAddEmployeeModal(true) : setShowAddRoleModal(true)}
            className="w-full sm:w-auto bg-brand-primary text-white px-4 md:px-6 py-2.5 md:py-3 rounded-lg font-semibold hover:bg-brand-secondary active:scale-95 transition-all shadow-md"
          >
            + Add {activeTab === 'employees' ? 'Employee' : 'Role'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 md:w-6 md:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-gray-900">{totalEmployees}</div>
          <div className="text-xs md:text-sm text-gray-600">Total Employees</div>
        </div>

        <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 md:w-6 md:h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-green-700">{activeEmployees}</div>
          <div className="text-xs md:text-sm text-gray-600">Active</div>
        </div>

        <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-600">{totalRoles}</div>
          <div className="text-sm text-gray-600">Total Roles</div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-bold text-orange-600">{uniqueTenants.length}</div>
          <div className="text-sm text-gray-600">Tenants</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4 md:mb-6">
        <div className="flex border-b border-gray-200 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setActiveTab('employees')}
            className={`px-4 md:px-6 py-3 md:py-4 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
              activeTab === 'employees'
                ? 'border-b-2 border-brand-primary text-brand-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Employees ({totalEmployees})
            </div>
          </button>
          <button
            onClick={() => setActiveTab('roles')}
            className={`px-4 md:px-6 py-3 md:py-4 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
              activeTab === 'roles'
                ? 'border-b-2 border-brand-primary text-brand-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              Roles & Permissions ({totalRoles})
            </div>
          </button>
        </div>
      </div>

      {/* Employees Tab */}
      {activeTab === 'employees' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 md:p-6 mb-4 md:mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              <div>
                <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, email, tenant..."
                    className="w-full px-3 md:px-4 py-2 pr-10 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:border-brand-primary"
                  />
                  <svg className="w-4 h-4 md:w-5 md:h-5 absolute right-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Role</label>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-primary"
                >
                  <option value="All">All Roles</option>
                  {uniqueRoles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Tenant</label>
                <select
                  value={filterTenant}
                  onChange={(e) => setFilterTenant(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-primary"
                >
                  <option value="All">All Tenants</option>
                  {uniqueTenants.map(tenant => (
                    <option key={tenant} value={tenant}>{tenant}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-4 mb-4">
            {filteredEmployees.map((emp) => (
              <div key={emp.id} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                    style={{ backgroundColor: getRoleColor(emp.role_name) }}
                  >
                    {emp.display_name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{emp.display_name}</div>
                    <div className="text-sm text-gray-600">{emp.email}</div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      emp.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {emp.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span
                    className="px-2 py-1 rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: getRoleColor(emp.role_name) }}
                  >
                    {emp.role_name}
                  </span>
                  <span className="text-sm text-gray-600">{emp.restaurant_name}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Joined {new Date(emp.joined_at).toLocaleDateString()}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedEmployee(emp)
                        setShowPermissionsModal(true)
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </button>
                    <button className="text-orange-600 hover:text-orange-800">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Tenant</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Joined</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold mr-3"
                            style={{ backgroundColor: getRoleColor(emp.role_name) }}
                          >
                            {emp.display_name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{emp.display_name}</div>
                            <div className="text-sm text-gray-600">{emp.id.slice(0, 8)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{emp.email}</div>
                        <div className="text-sm text-gray-600">{emp.phone || '-'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: getRoleColor(emp.role_name) }}
                        >
                          {emp.role_name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{emp.restaurant_name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {new Date(emp.joined_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            emp.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setSelectedEmployee(emp)
                              setShowPermissionsModal(true)
                            }}
                            className="text-blue-600 hover:text-blue-800"
                            title="View Permissions"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                          </button>
                          <button className="text-orange-600 hover:text-orange-800" title="Edit">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button className="text-red-600 hover:text-red-800" title="Delete">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredEmployees.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No employees found matching your criteria
              </div>
            )}
          </div>
        </>
      )}

      {/* Roles Tab */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {roles.map((role) => (
            <div key={role.id} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 md:p-6 hover:shadow-md transition-all active:scale-95">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center text-white font-bold text-base md:text-lg"
                    style={{ backgroundColor: role.color }}
                  >
                    {role.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm md:text-base text-gray-900">{role.name}</h3>
                    <p className="text-xs text-gray-600">{role.employeeCount} employees</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600 active:scale-95 transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">{role.description}</p>

              <div className="border-t border-gray-200 pt-4">
                <div className="text-xs font-semibold text-gray-700 mb-2">PERMISSIONS</div>
                <div className="space-y-2">
                  {role.permissions.slice(0, 3).map((perm, idx) => (
                    <div key={idx} className="text-xs text-gray-600 flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {perm.category}
                    </div>
                  ))}
                  {role.permissions.length > 3 && (
                    <div className="text-xs text-gray-500">+{role.permissions.length - 3} more</div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-all">
                  Edit Role
                </button>
                <button className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-200 transition-all">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddEmployeeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg sticky top-0">
              <h2 className="text-xl font-bold text-gray-900">Add New Employee</h2>
              <button onClick={() => setShowAddEmployeeModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <p className="text-center py-8 text-gray-600">Employee form will be implemented here</p>
            </div>
          </div>
        </div>
      )}

      {/* Add Role Modal */}
      {showAddRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg sticky top-0">
              <h2 className="text-xl font-bold text-gray-900">Create New Role</h2>
              <button onClick={() => setShowAddRoleModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <p className="text-center py-8 text-gray-600">Role creation form will be implemented here</p>
            </div>
          </div>
        </div>
      )}

      {/* Permissions Modal */}
      {showPermissionsModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg">
              <h2 className="text-xl font-bold text-gray-900">Permissions</h2>
              <button onClick={() => setShowPermissionsModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold"
                  style={{ backgroundColor: getRoleColor(selectedEmployee.role_name) }}
                >
                  {selectedEmployee.display_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{selectedEmployee.display_name}</div>
                  <div className="text-sm text-gray-600">{selectedEmployee.role_name} - {selectedEmployee.restaurant_name}</div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="text-sm font-semibold text-gray-700 mb-3">ASSIGNED PERMISSIONS</div>
                <div className="space-y-2">
                  {getEmployeePermissions(selectedEmployee.role_name).map((perm, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {perm}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default DineDexUsers
