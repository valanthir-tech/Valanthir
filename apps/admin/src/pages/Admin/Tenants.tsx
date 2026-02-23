
import { useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import {
  useTenants,
  useCreateTenant,
  useUpdateTenant,
  useSuspendTenant,
  useDeleteTenant
} from '@/hooks/api/useSuperAdminDashboard'
import { Loader2, AlertCircle, RefreshCw, X, Plus, Search, Filter, MoreVertical, Edit2, Trash2, Ban, CheckCircle } from 'lucide-react'
import CreateRestaurantModal from '@/components/CreateRestaurantModal'
import { useToast } from '@/contexts/ToastContext'

interface TenantFormData {
  name: string
  ownerName: string
  email: string
  phone: string
  product: 'DineDex' | 'InventorIQ' | 'ClientConnect'
  plan: 'Free' | 'Basic' | 'Premium' | 'Platinum'
  location: string
  setupType: 'soft' | 'hard'
}

const Tenants = () => {
  const { status } = useParams()
  const toast = useToast()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPlan, setFilterPlan] = useState('all')
  const [filterProduct, setFilterProduct] = useState('all')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showCreateRestaurantModal, setShowCreateRestaurantModal] = useState(false)
  const [selectedTenant, setSelectedTenant] = useState<any>(null)
  const [formData, setFormData] = useState<TenantFormData>({
    name: '',
    ownerName: '',
    email: '',
    phone: '',
    product: 'DineDex',
    plan: 'Free',
    location: '',
    setupType: 'soft'
  })

  // Fetch real data from Supabase
  const {
    data: tenants,
    isLoading,
    error,
    refetch
  } = useTenants({ status: status as any })

  // Mutations
  const updateTenant = useUpdateTenant()
  const suspendTenant = useSuspendTenant()
  const deleteTenant = useDeleteTenant()

  // Filter tenants based on search and filters
  const filteredTenants = useMemo(() => {
    if (!tenants) return []

    return tenants.filter((tenant: any) => {
      const matchesStatus = !status || status === 'all' || tenant.status === status
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tenant.settings?.owner_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tenant.settings?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tenant.settings?.location || '').toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPlan = filterPlan === 'all' ||
        (tenant.subscription?.plan?.name || '').toLowerCase() === filterPlan.toLowerCase()
      const matchesProduct = filterProduct === 'all' ||
        (tenant.settings?.product || 'DineDex') === filterProduct

      return matchesStatus && matchesSearch && matchesPlan && matchesProduct
    })
  }, [tenants, status, searchTerm, filterPlan, filterProduct])

  // Stats calculation
  const stats = useMemo(() => {
    if (!tenants) return { total: 0, active: 0, trial: 0, suspended: 0, pending: 0 }

    return {
      total: tenants.length,
      active: tenants.filter((t: any) => t.status === 'active').length,
      trial: tenants.filter((t: any) => t.subscription?.status === 'trialing').length,
      suspended: tenants.filter((t: any) => t.status === 'suspended').length,
      pending: tenants.filter((t: any) => t.status === 'pending').length,
    }
  }, [tenants])

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      active: 'bg-green-100 text-green-700 border-green-200',
      trial: 'bg-blue-100 text-blue-700 border-blue-200',
      trialing: 'bg-blue-100 text-blue-700 border-blue-200',
      suspended: 'bg-red-100 text-red-700 border-red-200',
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    }
    return badges[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const handleUpdateTenant = async () => {
    if (!selectedTenant) return

    try {
      await updateTenant.mutateAsync({
        id: selectedTenant.id,
        data: {
          name: formData.name,
          settings: {
            owner_name: formData.ownerName,
            email: formData.email,
            phone: formData.phone,
            product: formData.product,
            location: formData.location,
            setup_type: formData.setupType,
          }
        }
      })
      setShowEditModal(false)
      setSelectedTenant(null)
      refetch()
      toast.success('Tenant updated successfully')
    } catch (error) {
      toast.error('Failed to update tenant')
      console.error('Error updating tenant:', error)
    }
  }

  const handleDeleteTenant = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this tenant? This action cannot be undone.')) return

    try {
      await deleteTenant.mutateAsync(id)
      refetch()
      toast.success('Tenant deleted successfully')
    } catch (error) {
      toast.error('Failed to delete tenant')
    }
  }

  const handleSuspendTenant = async (id: string) => {
    if (!window.confirm('Are you sure you want to suspend this tenant?')) return

    try {
      await suspendTenant.mutateAsync({ id })
      refetch()
      toast.success('Tenant suspended successfully')
    } catch (error) {
      toast.error('Failed to suspend tenant')
    }
  }

  const openEditModal = (tenant: any) => {
    setSelectedTenant(tenant)
    setFormData({
      name: tenant.name,
      ownerName: tenant.settings?.owner_name || '',
      email: tenant.settings?.email || '',
      phone: tenant.settings?.phone || '',
      product: tenant.settings?.product || 'DineDex',
      plan: tenant.subscription?.plan?.name || 'Free',
      location: tenant.settings?.location || '',
      setupType: tenant.settings?.setup_type || 'soft'
    })
    setShowEditModal(true)
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center p-8">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Failed to load tenants</h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tenants Management</h1>
              <p className="text-gray-600">Manage your restaurant partners and subscriptions</p>
            </div>
            <button
              onClick={() => setShowCreateRestaurantModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Tenant
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-200">
              <div className="text-sm text-gray-500">Total Tenants</div>
              <div className="text-2xl font-bold text-gray-900">{isLoading ? '-' : stats.total}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200">
              <div className="text-sm text-gray-500">Active</div>
              <div className="text-2xl font-bold text-green-600">{isLoading ? '-' : stats.active}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200">
              <div className="text-sm text-gray-500">Trialing</div>
              <div className="text-2xl font-bold text-blue-600">{isLoading ? '-' : stats.trial}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200">
              <div className="text-sm text-gray-500">Suspended</div>
              <div className="text-2xl font-bold text-red-600">{isLoading ? '-' : stats.suspended}</div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 mb-6">
            <div className="flex flex-col gap-4">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tenants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-base"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={filterProduct}
                  onChange={(e) => setFilterProduct(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-base"
                >
                  <option value="all">All Products</option>
                  <option value="DineDex">DineDex</option>
                  <option value="InventorIQ">InventorIQ</option>
                </select>
                <select
                  value={filterPlan}
                  onChange={(e) => setFilterPlan(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-base"
                >
                  <option value="all">All Plans</option>
                  <option value="Free">Free</option>
                  <option value="Starter">Starter</option>
                  <option value="Professional">Professional</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tenants List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
            </div>
          ) : filteredTenants.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
              <p className="text-gray-500">No tenants found matching your criteria.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="block md:hidden space-y-3">
                {filteredTenants.map((tenant: any) => (
                  <div key={tenant.id} className="bg-white rounded-xl border border-gray-200 p-4 active:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                          {tenant.name?.charAt(0) || 'T'}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-gray-900 truncate">{tenant.name}</div>
                          <div className="text-xs text-gray-500 truncate">{tenant.settings?.email}</div>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(tenant.status)}`}>
                        {tenant.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Plan:</span>
                        <span className="ml-1 font-medium text-gray-700">{tenant.subscription?.plan?.name || 'Free'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Product:</span>
                        <span className="ml-1 font-medium text-gray-700">{tenant.settings?.product || 'DineDex'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Location:</span>
                        <span className="ml-1 font-medium text-gray-700">{tenant.settings?.location || '-'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Joined:</span>
                        <span className="ml-1 font-medium text-gray-700">{new Date(tenant.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => openEditModal(tenant)}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg active:bg-blue-100 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleSuspendTenant(tenant.id)}
                        className="p-2 text-orange-600 bg-orange-50 rounded-lg active:bg-orange-100 transition-colors"
                        title="Suspend"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTenant(tenant.id)}
                        className="p-2 text-red-600 bg-red-50 rounded-lg active:bg-red-100 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Tenant</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Plan</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Product</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Location</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                        <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredTenants.map((tenant: any) => (
                        <tr key={tenant.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{tenant.name}</div>
                            <div className="text-xs text-gray-500">{tenant.settings?.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(tenant.status)}`}>
                              {tenant.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {tenant.subscription?.plan?.name || 'Free'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {tenant.settings?.product || 'DineDex'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {tenant.settings?.location || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(tenant.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEditModal(tenant)}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg hover:text-brand-primary transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleSuspendTenant(tenant.id)}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg hover:text-orange-600 transition-colors"
                                title="Suspend"
                              >
                                <Ban className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteTenant(tenant.id)}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg hover:text-red-600 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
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

          {/* EDIT MODAL */}
          {showEditModal && selectedTenant && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end md:items-center justify-center z-50">
              <div className="bg-white rounded-t-2xl md:rounded-xl shadow-xl w-full md:max-w-2xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom md:zoom-in-95 duration-300">
                <div className="sticky top-0 bg-white flex items-center justify-between p-4 md:p-6 border-b border-gray-100 z-10">
                  <h2 className="text-lg md:text-xl font-bold text-gray-900">Edit Tenant</h2>
                  <button
                    onClick={() => { setShowEditModal(false); setSelectedTenant(null); }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="p-4 md:p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
                      <input
                        type="text"
                        value={formData.ownerName}
                        onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                      <select
                        value={formData.product}
                        onChange={(e) => setFormData({ ...formData, product: e.target.value as any })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      >
                        <option value="DineDex">DineDex</option>
                        <option value="InventorIQ">InventorIQ</option>
                        <option value="ClientConnect">ClientConnect</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Setup Type</label>
                      <select
                        value={formData.setupType}
                        onChange={(e) => setFormData({ ...formData, setupType: e.target.value as any })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      >
                        <option value="soft">Soft Setup</option>
                        <option value="hard">Hard Setup</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                    />
                  </div>
                </div>

                <div className="sticky bottom-0 p-4 md:p-6 border-t border-gray-100 flex flex-col-reverse sm:flex-row gap-3 bg-gray-50 rounded-b-xl">
                  <button
                    onClick={() => { setShowEditModal(false); setSelectedTenant(null); }}
                    className="w-full sm:w-auto px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-white hover:shadow-sm transition-all font-medium min-h-[48px]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateTenant}
                    disabled={updateTenant.isPending || !formData.name}
                    className="w-full sm:flex-1 px-6 py-3 bg-brand-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium shadow-sm hover:shadow min-h-[48px]"
                  >
                    {updateTenant.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Create Restaurant Modal */}
          <CreateRestaurantModal
            isOpen={showCreateRestaurantModal}
            onClose={() => setShowCreateRestaurantModal(false)}
            onSuccess={() => {
              refetch()
              toast.success('Success', 'Restaurant created successfully!')
            }}
            isSuperAdmin={true}
          />
    </>
  )
}

export default Tenants
