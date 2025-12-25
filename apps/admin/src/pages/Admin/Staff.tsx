import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useToast } from '@/contexts/ToastContext'

interface StaffMember {
  id: string
  name: string
  email: string
  phone: string
  role: string
  roleColor: string
  assignedPages: string[]
  assignedTasks: string[]
  status: 'Active' | 'Inactive'
  joiningDate: string
}

interface Role {
  id: string
  name: string
  description: string
  color: string
  staffCount: number
  permissions: {
    page: string
    canView: boolean
    canEdit: boolean
  }[]
}

interface Task {
  id: string
  title: string
  description: string
  assignedTo: string[]
  priority: 'High' | 'Medium' | 'Low'
  status: 'Pending' | 'In Progress' | 'Completed'
  dueDate: string
}

const Staff = () => {
  const { section } = useParams()
  const toast = useToast()
  const [activeTab, setActiveTab] = useState(section || 'staff')
  const [searchTerm, setSearchTerm] = useState('')

  // Sample Staff Data
  const [staff] = useState<StaffMember[]>([
    {
      id: 'STF001',
      name: 'Priya Sharma',
      email: 'priya@company.com',
      phone: '+977 9841234567',
      role: 'Operations Manager',
      roleColor: '#3b82f6',
      assignedPages: ['Dashboard', 'Tenants', 'Products', 'Analytics'],
      assignedTasks: ['Review pending subscriptions', 'Onboard new tenants'],
      status: 'Active',
      joiningDate: '2024-01-15'
    },
    {
      id: 'STF002',
      name: 'Anil Kumar',
      email: 'anil@company.com',
      phone: '+977 9847654321',
      role: 'Support Specialist',
      roleColor: '#22c55e',
      assignedPages: ['Tenants', 'Notifications', 'Support'],
      assignedTasks: ['Handle customer queries', 'Update documentation'],
      status: 'Active',
      joiningDate: '2024-02-20'
    },
    {
      id: 'STF003',
      name: 'Suman Rai',
      email: 'suman@company.com',
      phone: '+977 9851234567',
      role: 'Finance Analyst',
      roleColor: '#a855f7',
      assignedPages: ['Revenue & Finance', 'Subscriptions', 'Analytics'],
      assignedTasks: ['Monthly revenue report', 'Payment reconciliation'],
      status: 'Active',
      joiningDate: '2024-03-10'
    },
    {
      id: 'STF004',
      name: 'Rita Thapa',
      email: 'rita@company.com',
      phone: '+977 9861234567',
      role: 'Product Manager',
      roleColor: '#f97316',
      assignedPages: ['Products', 'Analytics', 'Settings'],
      assignedTasks: ['Product roadmap planning', 'Feature prioritization'],
      status: 'Active',
      joiningDate: '2024-04-05'
    },
  ])

  // Sample Roles Data
  const [roles] = useState<Role[]>([
    {
      id: 'ROLE001',
      name: 'Operations Manager',
      description: 'Manages daily operations and tenant onboarding',
      color: '#3b82f6',
      staffCount: 1,
      permissions: [
        { page: 'Dashboard', canView: true, canEdit: false },
        { page: 'Tenants', canView: true, canEdit: true },
        { page: 'Products', canView: true, canEdit: false },
        { page: 'Analytics', canView: true, canEdit: false },
      ]
    },
    {
      id: 'ROLE002',
      name: 'Support Specialist',
      description: 'Handles customer support and queries',
      color: '#22c55e',
      staffCount: 1,
      permissions: [
        { page: 'Tenants', canView: true, canEdit: false },
        { page: 'Notifications', canView: true, canEdit: true },
        { page: 'Support', canView: true, canEdit: true },
      ]
    },
    {
      id: 'ROLE003',
      name: 'Finance Analyst',
      description: 'Manages financial data and reporting',
      color: '#a855f7',
      staffCount: 1,
      permissions: [
        { page: 'Revenue & Finance', canView: true, canEdit: true },
        { page: 'Subscriptions', canView: true, canEdit: false },
        { page: 'Analytics', canView: true, canEdit: false },
      ]
    },
    {
      id: 'ROLE004',
      name: 'Product Manager',
      description: 'Oversees product development and strategy',
      color: '#f97316',
      staffCount: 1,
      permissions: [
        { page: 'Products', canView: true, canEdit: true },
        { page: 'Analytics', canView: true, canEdit: false },
        { page: 'Settings', canView: true, canEdit: true },
      ]
    },
  ])

  // Sample Tasks Data
  const [tasks] = useState<Task[]>([
    {
      id: 'TASK001',
      title: 'Review pending subscriptions',
      description: 'Review and approve/reject manual payment submissions',
      assignedTo: ['Priya Sharma'],
      priority: 'High',
      status: 'In Progress',
      dueDate: '2024-11-15'
    },
    {
      id: 'TASK002',
      title: 'Onboard new tenants',
      description: 'Complete onboarding process for 3 new restaurant tenants',
      assignedTo: ['Priya Sharma'],
      priority: 'Medium',
      status: 'Pending',
      dueDate: '2024-11-20'
    },
    {
      id: 'TASK003',
      title: 'Handle customer queries',
      description: 'Respond to pending support tickets',
      assignedTo: ['Anil Kumar'],
      priority: 'High',
      status: 'In Progress',
      dueDate: '2024-11-12'
    },
    {
      id: 'TASK004',
      title: 'Monthly revenue report',
      description: 'Generate and analyze monthly revenue report',
      assignedTo: ['Suman Rai'],
      priority: 'Medium',
      status: 'Pending',
      dueDate: '2024-11-30'
    },
    {
      id: 'TASK005',
      title: 'Product roadmap planning',
      description: 'Plan Q1 2025 product roadmap',
      assignedTo: ['Rita Thapa'],
      priority: 'High',
      status: 'In Progress',
      dueDate: '2024-11-25'
    },
  ])

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalStaff = staff.length
  const activeStaff = staff.filter(s => s.status === 'Active').length
  const totalTasks = tasks.length
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length

  const getPriorityColor = (priority: string) => {
    return priority === 'High' ? 'bg-red-100 text-red-700' :
           priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
           'bg-green-100 text-green-700'
  }

  const getStatusColor = (status: string) => {
    return status === 'Completed' ? 'bg-green-100 text-green-700' :
           status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
           'bg-gray-100 text-gray-700'
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0">
        <div className="p-4 md:p-6 lg:p-8 pt-6 md:pt-6 lg:pt-8">
          {/* Header */}
          <div className="mb-4 md:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Staff</h1>
                <p className="text-sm md:text-base text-gray-600 mt-1">Manage your internal team, assign roles and tasks</p>
              </div>
              <button
                onClick={() => {
                  toast.info('Coming Soon', `Add ${activeTab === 'staff' ? 'Staff' : activeTab === 'roles' ? 'Role' : 'Task'} form will be implemented`)
                }}
                className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 md:px-6 py-2.5 md:py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add {activeTab === 'staff' ? 'Staff' : activeTab === 'roles' ? 'Role' : 'Task'}
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-4">
            <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 md:w-6 md:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-xl md:text-2xl font-bold text-gray-900">{totalStaff}</div>
              <div className="text-xs md:text-sm text-gray-600">Total Staff</div>
            </div>

            <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 md:w-6 md:h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <div className="text-xl md:text-2xl font-bold text-green-700">{activeStaff}</div>
              <div className="text-xs md:text-sm text-gray-600">Active</div>
            </div>

            <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 md:w-6 md:h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
              </div>
              <div className="text-xl md:text-2xl font-bold text-purple-600">{totalTasks}</div>
              <div className="text-xs md:text-sm text-gray-600">Total Tasks</div>
            </div>

            <div className="bg-white rounded-lg p-4 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 md:w-6 md:h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-xl md:text-2xl font-bold text-orange-600">{pendingTasks}</div>
              <div className="text-xs md:text-sm text-gray-600">Pending Tasks</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-4">
            <div className="border-b border-gray-200 overflow-x-auto scrollbar-hide">
              <div className="flex min-w-max">
                <button
                  onClick={() => setActiveTab('staff')}
                  className={`px-4 md:px-6 py-2.5 md:py-3 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                    activeTab === 'staff'
                      ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    All Staff ({totalStaff})
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('roles')}
                  className={`px-4 md:px-6 py-2.5 md:py-3 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                    activeTab === 'roles'
                      ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                    Roles & Permissions ({roles.length})
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`px-4 md:px-6 py-2.5 md:py-3 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${
                    activeTab === 'tasks'
                      ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Task Management ({totalTasks})
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Staff Tab */}
          {activeTab === 'staff' && (
            <>
              {/* Search */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3 md:p-4 mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, email, or role..."
                    className="w-full px-3 md:px-4 py-2 pr-10 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:border-brand-primary"
                  />
                  <svg className="w-4 h-4 md:w-5 md:h-5 absolute right-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              {/* Staff Cards - Mobile View */}
              <div className="block lg:hidden space-y-3">
                {filteredStaff.map((member) => (
                  <div key={member.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-4">
                      {/* Header with Avatar, Name, and Status */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-base"
                               style={{ backgroundColor: member.roleColor }}>
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{member.name}</div>
                            <div className="text-xs text-gray-600">{member.id}</div>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                          member.status === 'Active' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {member.status}
                        </span>
                      </div>

                      {/* Role Badge */}
                      <div className="mb-3">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                              style={{ backgroundColor: member.roleColor }}>
                          {member.role}
                        </span>
                      </div>

                      {/* Contact Info */}
                      <div className="mb-3 pb-3 border-b border-gray-100">
                        <div className="text-sm text-gray-900 mb-1">{member.email}</div>
                        <div className="text-sm text-gray-600">{member.phone}</div>
                      </div>

                      {/* Additional Info Grid */}
                      <div className="grid grid-cols-2 gap-3 mb-3 pb-3 border-b border-gray-100">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Assigned Pages</div>
                          <div className="text-sm font-semibold text-gray-900">{member.assignedPages.length} pages</div>
                          <div className="text-xs text-gray-600">{member.assignedPages.slice(0, 2).join(', ')}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Active Tasks</div>
                          <div className="text-xl font-bold text-orange-600">{member.assignedTasks.length}</div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg active:scale-95 transition-all font-medium flex items-center justify-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View
                        </button>
                        <button className="px-3 py-2 bg-orange-50 text-orange-600 rounded-lg active:scale-95 transition-all">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button className="px-3 py-2 bg-red-50 text-red-600 rounded-lg active:scale-95 transition-all">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Staff Table - Desktop View */}
              <div className="hidden lg:block bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Staff</th>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Contact</th>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Role</th>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Assigned Pages</th>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Tasks</th>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Status</th>
                        <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredStaff.map((member) => (
                        <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <div className="flex items-center">
                              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white font-semibold text-xs md:text-base mr-2 md:mr-3"
                                   style={{ backgroundColor: member.roleColor }}>
                                {member.name.charAt(0)}
                              </div>
                              <div>
                                <div className="font-semibold text-xs md:text-sm text-gray-900">{member.name}</div>
                                <div className="text-xs text-gray-600">{member.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <div className="text-xs md:text-sm text-gray-900">{member.email}</div>
                            <div className="text-xs text-gray-600">{member.phone}</div>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <span className="px-2 md:px-3 py-1 rounded-full text-xs font-semibold text-white whitespace-nowrap"
                                  style={{ backgroundColor: member.roleColor }}>
                              {member.role}
                            </span>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <div className="text-xs md:text-sm text-gray-900">{member.assignedPages.length} pages</div>
                            <div className="text-xs text-gray-600">{member.assignedPages.slice(0, 2).join(', ')}</div>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <div className="text-xs md:text-sm font-semibold text-orange-600">{member.assignedTasks.length}</div>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                              member.status === 'Active' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {member.status}
                            </span>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <div className="flex space-x-1 md:space-x-2">
                              <button className="text-blue-600 hover:text-blue-800 active:scale-95 transition-all" title="View">
                                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                              <button className="text-orange-600 hover:text-orange-800 active:scale-95 transition-all" title="Edit">
                                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button className="text-red-600 hover:text-red-800 active:scale-95 transition-all" title="Delete">
                                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              </div>
            </>
          )}

          {/* Roles Tab */}
          {activeTab === 'roles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {roles.map((role) => (
                <div key={role.id} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 md:p-6 active:scale-95 transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center text-white font-bold text-base md:text-lg"
                           style={{ backgroundColor: role.color }}>
                        {role.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm md:text-base text-gray-900">{role.name}</h3>
                        <p className="text-xs text-gray-600">{role.staffCount} staff members</p>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-xs md:text-sm text-gray-600 mb-4">{role.description}</p>
                  
                  <div className="border-t border-gray-200 pt-4">
                    <div className="text-xs font-semibold text-gray-700 mb-3">PAGE PERMISSIONS</div>
                    <div className="space-y-2 max-h-36 md:max-h-48 overflow-y-auto scrollbar-thin">
                      {role.permissions.map((perm, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs md:text-sm">
                          <span className="text-gray-900">{perm.page}</span>
                          <div className="flex gap-1 md:gap-2">
                            {perm.canView && (
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">View</span>
                            )}
                            {perm.canEdit && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">Edit</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
                    <button className="flex-1 px-3 md:px-4 py-1.5 md:py-2 bg-gray-100 text-gray-700 rounded-lg text-xs md:text-sm font-semibold hover:bg-gray-200 active:scale-95 transition-all">
                      Edit Role
                    </button>
                    <button className="px-3 md:px-4 py-1.5 md:py-2 bg-red-100 text-red-700 rounded-lg text-xs md:text-sm font-semibold hover:bg-red-200 active:scale-95 transition-all">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tasks Tab */}
          {activeTab === 'tasks' && (
            <div className="space-y-3 md:space-y-4">
              {tasks.map((task) => (
                <div key={task.id} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 md:p-6 active:scale-95 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3 md:mb-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                        <h3 className="text-base md:text-lg font-bold text-gray-900">{task.title}</h3>
                        <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(task.status)}`}>
                          {task.status}
                        </span>
                      </div>
                      <p className="text-xs md:text-sm text-gray-600 mb-2 md:mb-3">{task.description}</p>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs md:text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {task.assignedTo.join(', ')}
                        </div>
                        <div className="flex items-center gap-1">
                          <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Due: {task.dueDate}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 md:gap-2">
                      <button className="text-blue-600 hover:text-blue-800 active:scale-95 transition-all" title="View">
                        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button className="text-orange-600 hover:text-orange-800 active:scale-95 transition-all" title="Edit">
                        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button className="text-green-600 hover:text-green-800 active:scale-95 transition-all" title="Mark Complete">
                        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Staff

