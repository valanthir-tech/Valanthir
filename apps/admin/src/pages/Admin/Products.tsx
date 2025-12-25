import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'

interface Tenant {
  id: string
  name: string
  users: {
    id: string
    name: string
    email: string
    role: string
    status: 'Active' | 'Inactive'
  }[]
}

const Products = () => {
  const navigate = useNavigate()
  const { product } = useParams()
  const [expandedTenant, setExpandedTenant] = useState<string | null>(null)

  const products = [
    {
      id: 'DineDex',
      name: 'DineDex',
      description: 'Complete restaurant management system',
      icon: '🍽️',
      color: 'from-orange-500 to-orange-600',
      stats: { tenants: 6, revenue: 'NPR 59,500' }
    },
    {
      id: 'inventoriq',
      name: 'InventorIQ',
      description: 'Smart inventory management solution',
      icon: '📦',
      color: 'from-blue-500 to-blue-600',
      stats: { tenants: 3, revenue: 'NPR 18,000' }
    },
    {
      id: 'clientconnect',
      name: 'ClientConnect',
      description: 'Customer relationship management',
      icon: '🤝',
      color: 'from-purple-500 to-purple-600',
      stats: { tenants: 2, revenue: 'NPR 10,000' }
    },
  ]

  // Sample tenant data for DineDex
  const DineDexTenants: Tenant[] = [
    {
      id: 'T001',
      name: 'Himalayan Bistro',
      users: [
        { id: 'U001', name: 'Rajesh Kumar', email: 'rajesh@himalayan.com', role: 'Manager', status: 'Active' },
        { id: 'U002', name: 'Sita Sharma', email: 'sita@himalayan.com', role: 'Chef', status: 'Active' },
        { id: 'U003', name: 'Ram Bahadur', email: 'ram@himalayan.com', role: 'Waiter', status: 'Active' },
      ]
    },
    {
      id: 'T002',
      name: 'Kathmandu Kitchen',
      users: [
        { id: 'U004', name: 'Maya Thapa', email: 'maya@kathmandu.com', role: 'Manager', status: 'Active' },
        { id: 'U005', name: 'Hari Lama', email: 'hari@kathmandu.com', role: 'Waiter', status: 'Inactive' },
      ]
    },
    {
      id: 'T003',
      name: 'Pokhara Paradise',
      users: [
        { id: 'U006', name: 'Gita Devi', email: 'gita@pokhara.com', role: 'Chef', status: 'Active' },
        { id: 'U007', name: 'Krishna Prasad', email: 'krishna@pokhara.com', role: 'Cashier', status: 'Active' },
      ]
    },
  ]

  const inventorIQTenants: Tenant[] = [
    {
      id: 'T004',
      name: 'Warehouse Solutions Ltd',
      users: [
        { id: 'U008', name: 'Bijay Shrestha', email: 'bijay@warehouse.com', role: 'Warehouse Manager', status: 'Active' },
        { id: 'U009', name: 'Sunita Rai', email: 'sunita@warehouse.com', role: 'Stock Keeper', status: 'Active' },
      ]
    },
    {
      id: 'T005',
      name: 'Global Traders Pvt Ltd',
      users: [
        { id: 'U010', name: 'Ramesh Gurung', email: 'ramesh@global.com', role: 'Inventory Manager', status: 'Active' },
      ]
    },
  ]

  const clientConnectTenants: Tenant[] = [
    {
      id: 'T006',
      name: 'TechSupport Nepal',
      users: [
        { id: 'U011', name: 'Pratik Adhikari', email: 'pratik@techsupport.com', role: 'Call Agent', status: 'Active' },
        { id: 'U012', name: 'Anjali Karki', email: 'anjali@techsupport.com', role: 'Supervisor', status: 'Active' },
      ]
    },
  ]

  const getTenantsForProduct = (productId: string): Tenant[] => {
    switch (productId) {
      case 'DineDex':
        return DineDexTenants
      case 'inventoriq':
        return inventorIQTenants
      case 'clientconnect':
        return clientConnectTenants
      default:
        return []
    }
  }

  const currentProduct = products.find(p => p.id === product)
  const tenants = product ? getTenantsForProduct(product) : []

  const getRoleBadgeColor = (role: string) => {
    const colors: { [key: string]: string } = {
      Manager: 'bg-purple-100 text-purple-700',
      Chef: 'bg-orange-100 text-orange-700',
      Waiter: 'bg-blue-100 text-blue-700',
      Cashier: 'bg-green-100 text-green-700',
      'Warehouse Manager': 'bg-indigo-100 text-indigo-700',
      'Stock Keeper': 'bg-teal-100 text-teal-700',
      'Inventory Manager': 'bg-cyan-100 text-cyan-700',
      'Call Agent': 'bg-pink-100 text-pink-700',
      Supervisor: 'bg-red-100 text-red-700',
    }
    return colors[role] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0">
        <div className="p-4 md:p-6 lg:p-8">
          {!product ? (
            // Products Grid View - MOBILE OPTIMIZED
            <>
              <div className="mb-4 md:mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Products</h1>
                <p className="text-sm md:text-base text-gray-600 mt-1">Manage and monitor all SaaS products</p>
              </div>
              
              {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {products.map((prod, i) => (
                  <div 
                    key={i} 
                    onClick={() => navigate(`/admin/products/${prod.id}`)}
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden active:scale-95 transition-all cursor-pointer shadow-sm hover:shadow-lg"
                  >
                    {/* Gradient Header with Icon */}
                    <div className={`h-28 md:h-32 bg-gradient-to-br ${prod.color} flex items-center justify-center text-5xl md:text-6xl relative`}>
                      {prod.icon}
                      <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Card Content */}
                    <div className="p-4 md:p-6">
                      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1">{prod.name}</h3>
                      <p className="text-gray-600 text-xs md:text-sm mb-4 line-clamp-2">{prod.description}</p>
                      
                      {/* Stats Row */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Tenants</div>
                            <div className="text-base md:text-lg font-bold text-gray-900">{prod.stats.tenants}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">Revenue</div>
                          <div className="text-sm md:text-base font-bold text-green-600">{prod.stats.revenue}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            // Product Detail View with Tenants & Users - MOBILE OPTIMIZED
            <>
              {/* Header with Back Button */}
              <div className="mb-4 md:mb-6">
                <button
                  onClick={() => navigate('/products')}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3 active:scale-95 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span className="text-sm md:text-base font-medium">Back to Products</span>
                </button>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{currentProduct?.name}</h1>
                <p className="text-sm md:text-base text-gray-600 mt-1">{currentProduct?.description}</p>
              </div>

              {/* Stats Cards - Mobile 3 columns */}
              <div className="grid grid-cols-3 gap-3 md:gap-6 mb-6 md:mb-8">
                <div className="bg-white rounded-xl p-3 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div className="text-xs md:text-sm text-gray-600 text-center mb-1">Tenants</div>
                  <div className="text-xl md:text-3xl font-bold text-gray-900 text-center">{tenants.length}</div>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div className="text-xs md:text-sm text-gray-600 text-center mb-1">Users</div>
                  <div className="text-xl md:text-3xl font-bold text-gray-900 text-center">{tenants.reduce((sum, t) => sum + t.users.length, 0)}</div>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-6 border border-green-200 bg-green-50 shadow-sm active:scale-95 transition-all">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-xs md:text-sm text-green-700 text-center mb-1">Active</div>
                  <div className="text-xl md:text-3xl font-bold text-green-900 text-center">
                    {tenants.reduce((sum, t) => sum + t.users.filter(u => u.status === 'Active').length, 0)}
                  </div>
                </div>
              </div>

              {/* Tenants List - Mobile Optimized Cards */}
              <div className="space-y-3 md:space-y-4">
                {tenants.map((tenant) => (
                  <div key={tenant.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    {/* Tenant Header - Always Visible */}
                    <button
                      onClick={() => setExpandedTenant(expandedTenant === tenant.id ? null : tenant.id)}
                      className="w-full px-4 md:px-6 py-4 flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        {/* Tenant Avatar */}
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-md">
                          {tenant.name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <h3 className="text-base md:text-lg font-bold text-gray-900">{tenant.name}</h3>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs md:text-sm text-gray-600">{tenant.users.length} users</span>
                            <span className="text-xs text-green-600 font-semibold">
                              • {tenant.users.filter(u => u.status === 'Active').length} active
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Expand Icon */}
                      <div className={`transition-transform duration-200 ${expandedTenant === tenant.id ? 'rotate-180' : ''}`}>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {/* User List - Expandable */}
                    {expandedTenant === tenant.id && (
                      <div className="border-t border-gray-200 bg-gray-50">
                        {/* Mobile: Card View, Desktop: Table View */}
                        <div className="block md:hidden divide-y divide-gray-200">
                          {tenant.users.map((user) => (
                            <div key={user.id} className="p-4 bg-white hover:bg-gray-50 active:bg-gray-100">
                              <div className="flex items-start gap-3">
                                {/* User Avatar */}
                                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                  {user.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-gray-900">{user.name}</div>
                                  <div className="text-xs text-gray-600 truncate">{user.email}</div>
                                  <div className="flex items-center gap-2 mt-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(user.role)}`}>
                                      {user.role}
                                    </span>
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                      user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                      {user.status}
                                    </span>
                                  </div>
                                </div>
                                
                                {/* Actions */}
                                <div className="flex gap-1">
                                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg active:scale-95 transition-all">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Desktop: Table View */}
                        <div className="hidden md:block p-4 md:p-6">
                          <table className="w-full">
                            <thead className="border-b border-gray-200">
                              <tr>
                                <th className="text-left text-xs font-semibold text-gray-700 uppercase pb-3">User</th>
                                <th className="text-left text-xs font-semibold text-gray-700 uppercase pb-3">Email</th>
                                <th className="text-left text-xs font-semibold text-gray-700 uppercase pb-3">Role</th>
                                <th className="text-left text-xs font-semibold text-gray-700 uppercase pb-3">Status</th>
                                <th className="text-left text-xs font-semibold text-gray-700 uppercase pb-3">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {tenant.users.map((user) => (
                                <tr key={user.id} className="hover:bg-white transition-colors">
                                  <td className="py-3">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                        {user.name.charAt(0)}
                                      </div>
                                      <div className="font-medium text-gray-900">{user.name}</div>
                                    </div>
                                  </td>
                                  <td className="py-3 text-sm text-gray-600">{user.email}</td>
                                  <td className="py-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(user.role)}`}>
                                      {user.role}
                                    </span>
                                  </td>
                                  <td className="py-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                      user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                      {user.status}
                                    </span>
                                  </td>
                                  <td className="py-3">
                                    <div className="flex gap-2">
                                      <button className="text-blue-600 hover:text-blue-800" title="View">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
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
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Products



