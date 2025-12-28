import { useState, useMemo } from 'react'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, Switch, Loader } from '@/components/ui'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useMenu } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'
import type { MenuAddon, MenuAddonInsert, MenuAddonUpdate } from '@/lib/database.types'

// Form data type
interface AddonFormData {
  name: string
  price: number
  category: string
  is_active: boolean
}

// Icon Components
const StarIcon = ({ className = "w-4 h-4", filled = false }: { className?: string; filled?: boolean }) => (
  <svg className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
)

const PlusIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const MenuAddons = () => {
  // Get restaurant context
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  const toast = useToast()
  
  const { 
    menuCategories: contextCategories,
    isLoading: contextLoading,
    refreshMenu
  } = useRestaurantData()
  
  // Use menu hook for addons CRUD
  const { 
    addons: contextAddons,
    categories: hookCategories,
    createAddon,
    updateAddon,
    deleteAddon,
    toggleAddonActive,
    fetchAddons,
    isLoading: menuLoading,
    error: menuError
  } = useMenu({ 
    restaurantId,
    autoFetch: true
  })

  const isLoading = contextLoading || menuLoading
  const addons = contextAddons || []
  const categories = contextCategories || hookCategories || []
  
  // Valid addon categories (from database schema)
  const addonCategories = ['topping', 'side', 'extra', 'sauce', 'size', 'other']
  
  // Get unique addon categories for tabs (from existing addons)
  const categoryNames = useMemo(() => {
    const usedCategories = [...new Set(addons.map(a => a.category).filter((cat): cat is string => Boolean(cat)))]
    return usedCategories.length > 0 ? usedCategories : addonCategories
  }, [addons])

  const [showModal, setShowModal] = useState(false)
  const [editingAddon, setEditingAddon] = useState<MenuAddon | null>(null)
  const [formData, setFormData] = useState<AddonFormData>({ 
    name: '', 
    price: 0, 
    category: 'extra', // Default to 'extra' as valid category
    is_active: true 
  })
  const [activeTab, setActiveTab] = useState<string>('All')
  const [isSaving, setIsSaving] = useState(false)

  const resetForm = () => { 
    setFormData({ name: '', price: 0, category: 'extra', is_active: true })
    setEditingAddon(null) 
  }
  
  const openAddModal = () => { 
    resetForm()
    setShowModal(true) 
  }
  
  const openEditModal = (addon: MenuAddon) => {
    setEditingAddon(addon)
    setFormData({ 
      name: addon.name, 
      price: addon.price, 
      category: addon.category || '', 
      is_active: addon.is_active 
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!formData.name) {
      toast.warning('Validation Error', 'Please enter addon name')
      return
    }
    
    setIsSaving(true)
    try {
      if (editingAddon) {
        const updates: MenuAddonUpdate = {
          name: formData.name,
          price: formData.price,
          category: formData.category || null,
          is_active: formData.is_active
        }
        const result = await updateAddon(editingAddon.id, updates)
        if (result) {
          await fetchAddons()
          setShowModal(false)
          resetForm()
          toast.success('Addon Updated', `${formData.name} has been updated successfully`)
        } else {
          toast.error('Update Failed', menuError || 'Failed to update addon')
        }
      } else {
        const newAddonData: Omit<MenuAddonInsert, 'restaurant_id'> = {
          name: formData.name,
          price: formData.price,
          category: formData.category || null,
          is_active: formData.is_active
        }
        const result = await createAddon(newAddonData)
        if (result) {
          await fetchAddons()
          setShowModal(false)
          resetForm()
          toast.success('Addon Created', `${formData.name} has been added successfully`)
        } else {
          toast.error('Create Failed', menuError || 'Failed to create addon')
        }
      }
    } catch (error) {
      console.error('Save error:', error)
      toast.error('Error', 'An error occurred while saving')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this addon?')) {
      const success = await deleteAddon(id)
      if (success) {
        await fetchAddons()
        toast.success('Addon Deleted', 'Addon has been removed successfully')
      } else {
        toast.error('Delete Failed', menuError || 'Failed to delete addon')
      }
    }
  }
  
  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    const success = await toggleAddonActive(id, !currentStatus)
    if (success) {
      await fetchAddons()
      toast.success('Status Updated', `Addon ${!currentStatus ? 'activated' : 'deactivated'} successfully`)
    } else {
      toast.error('Update Failed', menuError || 'Failed to update addon')
    }
  }

  // Filter addons by category tab
  const filteredAddons = useMemo(() => {
    if (activeTab === 'All') return addons
    return addons.filter(addon => addon.category === activeTab)
  }, [addons, activeTab])

  // Stats
  const stats = useMemo(() => ({
    total: addons.length,
    active: addons.filter(a => a.is_active).length,
    avgPrice: addons.length > 0 
      ? Math.round(addons.reduce((sum, a) => sum + a.price, 0) / addons.length)
      : 0,
    free: addons.filter(a => a.price === 0).length
  }), [addons])

  // Build tabs from categories
  const tabs = useMemo(() => [
    { id: 'All', label: `All (${addons.length})` },
    ...categoryNames.map(cat => ({ 
      id: cat, 
      label: `${cat} (${addons.filter(a => a.category === cat).length})` 
    }))
  ], [categoryNames, addons])

  // Loading state
  if (isLoading && addons.length === 0) {
    return (
      <Loader fullScreen text="Loading addons..." size="lg" />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Menu Add-ons" subtitle="Manage additional options for your menu items">
          <ActionButton variant="primary" size="md" onClick={openAddModal} icon={<PlusIcon className="w-5 h-5" />}>
            Add Add-on
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard icon={<PlusIcon className="w-5 h-5" />} label="Total" value={stats.total} iconBg="bg-gradient-to-br from-orange-500 to-red-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Active" value={stats.active} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Avg Price" value={`Rs. ${stats.avgPrice}`} iconBg="bg-gradient-to-br from-blue-500 to-indigo-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>} label="Free" value={stats.free} iconBg="bg-gradient-to-br from-purple-500 to-pink-600" />
        </div>

        {/* Tabs */}
        <div className="mb-6 overflow-x-auto scrollbar-hide">
          <TabGroup tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" />
        </div>

        {/* Addons Grid */}
        {filteredAddons.length === 0 ? (
          <EmptyState 
            icon={<PlusIcon className="w-full h-full" />} 
            title="No Add-ons Found" 
            description={addons.length === 0 
              ? "Create add-ons to enhance your menu items."
              : "No addons in this category."
            }
            actionLabel="Add Add-on" 
            onAction={openAddModal} 
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAddons.map((addon) => (
              <div key={addon.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group">
                <div className="p-4 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold text-gray-900 truncate">{addon.name}</h3>
                      </div>
                      <p className="text-2xl font-black text-orange-600">
                        {addon.price === 0 ? 'FREE' : `Rs. ${addon.price}`}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${addon.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {addon.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  {addon.category && (
                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-lg font-medium">
                        {addon.category}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={addon.is_active}
                        onChange={() => handleToggleActive(addon.id, addon.is_active)}
                        size="sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <ActionButton variant="primary" size="sm" onClick={() => openEditModal(addon)}>Edit</ActionButton>
                      <ActionButton variant="outline" size="sm" onClick={() => handleDelete(addon.id)}>Delete</ActionButton>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">{editingAddon ? 'Edit Add-on' : 'Add Add-on'}</h2>
                <button onClick={() => { setShowModal(false); resetForm() }} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                      placeholder="e.g., Extra Cheese" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price (Rs. )</label>
                    <input 
                      type="number" 
                      value={formData.price} 
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} 
                      min="0" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 capitalize"
                  >
                    <option value="extra">Select Category</option>
                    {addonCategories.map((cat) => (
                      <option key={cat} value={cat} className="capitalize">{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Active</p>
                    <p className="text-xs text-gray-500">Available for selection</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, is_active: !formData.is_active })} 
                    className="relative"
                  >
                    <div className={`w-12 h-7 rounded-full transition-colors ${formData.is_active ? 'bg-green-500' : 'bg-gray-300'}`}>
                      <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${formData.is_active ? 'translate-x-5' : ''}`} />
                    </div>
                  </button>
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleSave}
                  disabled={isSaving}
                  icon={isSaving ? (
                    <Loader size="sm" color="white" />
                  ) : undefined}
                >
                  {isSaving ? 'Saving...' : (editingAddon ? 'Update' : 'Save')} Add-on
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => { setShowModal(false); resetForm() }} disabled={isSaving}>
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

export default MenuAddons
