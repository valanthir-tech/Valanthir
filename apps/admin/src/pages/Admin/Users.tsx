import { useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useUsers } from '@/hooks/api'
import LoadingFallback from '@/components/LoadingFallback'

const Users = () => {
  const { section } = useParams()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [filterStatus, setFilterStatus] = useState(section || 'all')

  const { users, isLoading, error } = useUsers()

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const searchableFields = [
        user.full_name || '',
        user.email || '',
        user.restaurant?.name || '',
        user.staff_assignments?.map(s => s.restaurant_name).join(' ') || ''
      ].join(' ').toLowerCase()
      
      const matchesSearch = searchableFields.includes(searchTerm.toLowerCase())
      
      // Derive role from user data
      const userRole = user.is_super_admin ? 'Admin' : 
                       user.restaurant ? 'Owner' : 
                       user.staff_assignments?.length ? 'Staff' : 'User'
      
      const matchesRole = filterRole === 'all' || userRole === filterRole
      
      // Derive status (suspended = has suspension info, inactive = no recent activity)
      const userStatus = user.is_suspended ? 'suspended' : 
                         user.last_login_at ? 'active' : 'inactive'
      const matchesStatus = filterStatus === 'all' || userStatus === filterStatus
      
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, searchTerm, filterRole, filterStatus])

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => !u.is_suspended && u.last_login_at).length,
    inactive: users.filter(u => !u.is_suspended && !u.last_login_at).length,
    suspended: users.filter(u => u.is_suspended).length,
    owners: users.filter(u => u.restaurant).length,
    managers: users.filter(u => u.staff_assignments?.some(s => s.role_name === 'Manager')).length,
    staff: users.filter(u => !u.restaurant && u.staff_assignments?.length).length,
  }), [users])

  const getStatusBadge = (user: typeof users[0]) => {
    if (user.is_suspended) return 'bg-red-100 text-red-700 border-red-200'
    if (user.last_login_at) return 'bg-green-100 text-green-700 border-green-200'
    return 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getStatusLabel = (user: typeof users[0]) => {
    if (user.is_suspended) return 'Suspended'
    if (user.last_login_at) return 'Active'
    return 'Inactive'
  }

  const getRoleBadge = (user: typeof users[0]) => {
    if (user.is_super_admin) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    if (user.restaurant) return 'bg-purple-100 text-purple-700 border-purple-200'
    if (user.staff_assignments?.some(s => s.role_name === 'Manager')) return 'bg-blue-100 text-blue-700 border-blue-200'
    if (user.staff_assignments?.length) return 'bg-cyan-100 text-cyan-700 border-cyan-200'
    return 'bg-gray-100 text-gray-700'
  }

  const getRoleLabel = (user: typeof users[0]) => {
    if (user.is_super_admin) return 'Admin'
    if (user.restaurant) return 'Owner'
    const managerAssignment = user.staff_assignments?.find(s => s.role_name === 'Manager')
    if (managerAssignment) return 'Manager'
    if (user.staff_assignments?.length) return 'Staff'
    return 'User'
  }

  const getTenantName = (user: typeof users[0]) => {
    if (user.restaurant) return user.restaurant.name
    if (user.staff_assignments?.length) return user.staff_assignments[0].restaurant_name
    return 'N/A'
  }

  const formatLastLogin = (lastLogin: string | null) => {
    if (!lastLogin) return 'Never'
    const date = new Date(lastLogin)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    
    if (diffMins < 60) return `${diffMins} minutes ago`
    if (diffHours < 24) return `${diffHours} hours ago`
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString()
  }

  if (isLoading) {
    return <LoadingFallback />
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load users</h3>
        <p className="text-gray-600">{error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-4 md:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">Manage and monitor all users across the platform</p>
          </div>
          <button className="w-full sm:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New User
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 md:gap-3 mb-4">
          <div className="bg-white rounded-xl p-3 md:p-4 border border-gray-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-gray-600 mb-1">Total</div>
            <div className="text-xl md:text-2xl font-bold text-gray-900">{stats.total}</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-3 md:p-4 border border-green-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-green-700 mb-1">Active</div>
            <div className="text-xl md:text-2xl font-bold text-green-900">{stats.active}</div>
          </div>
          <div className="bg-white rounded-xl p-3 md:p-4 border border-gray-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-gray-700 mb-1">Inactive</div>
            <div className="text-xl md:text-2xl font-bold text-gray-900">{stats.inactive}</div>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-3 md:p-4 border border-red-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-red-700 mb-1">Suspended</div>
            <div className="text-xl md:text-2xl font-bold text-red-900">{stats.suspended}</div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-3 md:p-4 border border-purple-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-purple-700 mb-1">Owners</div>
            <div className="text-xl md:text-2xl font-bold text-purple-900">{stats.owners}</div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-3 md:p-4 border border-blue-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-blue-700 mb-1">Managers</div>
            <div className="text-xl md:text-2xl font-bold text-blue-900">{stats.managers}</div>
          </div>
          <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-xl p-3 md:p-4 border border-cyan-200 shadow-sm active:scale-95 transition-all">
            <div className="text-xs md:text-sm text-cyan-700 mb-1">Staff</div>
            <div className="text-xl md:text-2xl font-bold text-cyan-900">{stats.staff}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-3 md:p-4 border border-gray-200 shadow-sm mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Roles</option>
              <option value="Owner">Owners</option>
              <option value="Manager">Managers</option>
              <option value="Staff">Staff</option>
              <option value="Admin">Admins</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users List - Mobile Cards */}
      <div className="block lg:hidden space-y-3">
        {filteredUsers.map((user) => (
          <div key={user.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden active:scale-[0.99] transition-all">
            <div className="p-4">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-md">
                  {(user.full_name || user.email || '?').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 mb-0.5">{user.full_name || user.email?.split('@')[0] || 'Unknown'}</div>
                  <div className="text-xs text-gray-600 truncate mb-2">{user.email}</div>
                  
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getRoleBadge(user)}`}>
                      {getRoleLabel(user)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(user)}`}>
                      {getStatusLabel(user)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs mb-3 pt-3 border-t border-gray-100">
                <div>
                  <span className="text-gray-500">Tenant:</span>
                  <div className="font-medium text-gray-900 truncate">{getTenantName(user)}</div>
                </div>
                <div>
                  <span className="text-gray-500">Last Login:</span>
                  <div className="font-medium text-gray-900">{formatLastLogin(user.last_login_at)}</div>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 px-3 py-2 text-sm text-blue-600 bg-blue-50 rounded-lg active:scale-95 transition-all font-medium">
                  View Details
                </button>
                <button className="px-3 py-2 text-green-600 bg-green-50 rounded-lg active:scale-95 transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button className="px-3 py-2 text-red-600 bg-red-50 rounded-lg active:scale-95 transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Tenant</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Last Login</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {(user.full_name || user.email || '?').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{user.full_name || user.email?.split('@')[0] || 'Unknown'}</div>
                        <div className="text-sm text-gray-500">ID: {user.id.slice(0, 8)}...</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{user.email}</div>
                    <div className="text-xs text-gray-500">{user.phone || 'No phone'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">{getTenantName(user)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getRoleBadge(user)}`}>
                      {getRoleLabel(user)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getStatusBadge(user)}`}>
                      {getStatusLabel(user).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{formatLastLogin(user.last_login_at)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-all" title="View Details">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-all" title="Edit">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-all" title="Suspend">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty State */}
      {filteredUsers.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <p className="text-gray-600">No users found matching your filters.</p>
        </div>
      )}
    </div>
  )
}

export default Users

