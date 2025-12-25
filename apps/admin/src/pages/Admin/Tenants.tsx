import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { 
  useTenants, 
  useCreateTenant, 
  useUpdateTenant, 
  useSuspendTenant, 
  useDeleteTenant 
} from '@/hooks/api/useSuperAdminDashboard'
import { Loader2, AlertCircle, RefreshCw, X, Plus } from 'lucide-react'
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
  const [showAddModal, setShowAddModal] = useState(false)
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
  const createTenant = useCreateTenant()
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

  const getDaysLeft = (endDate: string | undefined | null) => {
    if (!endDate) return null
    const today = new Date()
    const end = new Date(endDate)
    const diff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const handleCreateTenant = async () => {
    try {
      await createTenant.mutateAsync({
        name: formData.name,
        settings: {
          owner_name: formData.ownerName,
          email: formData.email,
          phone: formData.phone,
          product: formData.product,
          location: formData.location,
          setup_type: formData.setupType,
        }
      })
      setShowAddModal(false)
      setFormData({
        name: '',
        ownerName: '',
        email: '',
        phone: '',
        product: 'DineDex',
        plan: 'Free',
        location: '',
        setupType: 'soft'
      })
      refetch()
      toast.success('Tenant created successfully')
    } catch (error) {
      toast.error('Failed to create tenant')
      console.error('Error creating tenant:', error)
    }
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

  return (
    <div className="min-h-screen bg-gray-50">
      <SuperAdminSidebar />
      <div className="lg:ml-64">
        <div className="p-4 md:p-6 lg:p-8">
          {/* EDIT MODAL */}
          {showEditModal && selectedTenant && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Edit Tenant</h2>
                  <button
                    onClick={() => { setShowEditModal(false); setSelectedTenant(null); }} 
                    className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">Update tenant information.</p>
            
            <div className="space-y-3 md:space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Restaurant Name</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg" 
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Owner Name</label>
                  <input 
                    type="text" 
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg" 
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Email</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg" 
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Phone</label>
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Product</label>
                  <select 
                    value={formData.product}
                    onChange={(e) => setFormData({ ...formData, product: e.target.value as any })}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg"
                  >
                    <option value="DineDex">DineDex</option>
                    <option value="InventorIQ">InventorIQ</option>
                    <option value="ClientConnect">ClientConnect</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Setup Type</label>
                  <select 
                    value={formData.setupType}
                    onChange={(e) => setFormData({ ...formData, setupType: e.target.value as any })}
                    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg"
                  >
                    <option value="soft">Soft Setup</option>
                    <option value="hard">Hard Setup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1.5 md:mb-2">Location</label>
                <input 
                  type="text" 
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg" 
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 md:gap-3 mt-4 md:mt-6">
              <button
                onClick={() => { setShowEditModal(false); setSelectedTenant(null); }}
                className="w-full sm:w-auto px-4 md:px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateTenant}
                disabled={updateTenant.isPending || !formData.name}
                className="w-full sm:w-auto px-4 md:px-6 py-2 bg-brand-primary text-white rounded-lg hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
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
      </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Tenants

