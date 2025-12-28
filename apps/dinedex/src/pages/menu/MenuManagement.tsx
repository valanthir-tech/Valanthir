import { useState, useMemo, useEffect } from 'react'
import { PageHeader, StatsCard, ActionButton, EmptyState, CustomSelect, Switch, Loader } from '@/components/ui'
import { FilterBar, FilterSelect, FilterSearch } from '@/components/ui/FilterBar'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useMenu } from '@/hooks/api'
import type { MenuItem, MenuCategory, MenuItemInsert, MenuItemUpdate } from '@/lib/database.types'

// Form data type for the modal (using DB field names)
interface MenuFormData {
  name: string
  category_id: string
  price: number
  description: string
  is_available: boolean
  spice_level: string
  image_url: string | null
  allergens: string[]
  is_veg: boolean
  is_vegan: boolean
  is_gluten_free: boolean
  prep_time_minutes: number | null
  short_code: string | null
}

const MenuManagement = () => {
  // Get restaurant context and data
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  const toast = useToast()
  
  // Use RestaurantDataContext as primary data source (avoids duplicate fetches)
  const { 
    menuItems: contextMenuItems, 
    menuCategories: contextCategories, 
    isLoading: contextLoading, 
    refreshMenu 
  } = useRestaurantData()
  
  // Use the menu hook ONLY for CRUD operations (not for fetching)
  const { 
    createItem, 
    updateItem, 
    deleteItem,
    toggleItemAvailability,
    createCategory,
    addons: menuAddons,
    getItemAddons,
    linkAddonToItem,
    unlinkAddonFromItem,
    updateItemAddon,
    error: menuError 
  } = useMenu({ 
    restaurantId,
    autoFetch: false // Disable auto-fetch to prevent duplicate calls
  })

  // Use context data only (single source of truth)
  const isLoading = contextLoading
  const menuItems = contextMenuItems || []
  const categories = contextCategories || []

  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'basic' | 'details' | 'pricing'>('basic')
  const [isSaving, setIsSaving] = useState(false)
  
  // Bulk operations state
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [isBulkMode, setIsBulkMode] = useState(false)
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false)
  
  // Addons linking state
  const [showAddonsModal, setShowAddonsModal] = useState(false)
  const [itemAddons, setItemAddons] = useState<any[]>([])
  const [selectedItemForAddons, setSelectedItemForAddons] = useState<MenuItem | null>(null)
  
  // Initialize formData with empty category_id - will be set when categories load
  const [formData, setFormData] = useState<MenuFormData>({
    name: '',
    category_id: '',
    price: 0,
    description: '',
    is_available: true,
    spice_level: 'medium',
    image_url: null,
    allergens: [],
    is_veg: false,
    is_vegan: false,
    is_gluten_free: false,
    prep_time_minutes: null,
    short_code: null
  })

  // Update formData category_id when categories load (only if not editing and category_id is empty)
  useEffect(() => {
    if (categories.length > 0 && !editingItem && !formData.category_id) {
      setFormData(prev => ({ ...prev, category_id: categories[0].id }))
    }
  }, [categories, editingItem, formData.category_id])

  const resetForm = () => {
    setFormData({
      name: '',
      category_id: categories[0]?.id || '',
      price: 0,
      description: '',
      is_available: true,
      spice_level: 'medium',
      image_url: null,
      allergens: [],
      is_veg: false,
      is_vegan: false,
      is_gluten_free: false,
      prep_time_minutes: null,
      short_code: null
    })
    setEditingItem(null)
    setActiveTab('basic')
  }

  const openAddModal = () => {
    resetForm()
    setShowAddModal(true)
  }

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      category_id: item.category_id,
      price: item.price,
      description: item.description || '',
      is_available: item.is_available,
      spice_level: item.spice_level || 'medium',
      image_url: item.image_url,
      allergens: item.allergens || [],
      is_veg: item.is_veg,
      is_vegan: item.is_vegan,
      is_gluten_free: item.is_gluten_free,
      prep_time_minutes: item.prep_time_minutes,
      short_code: item.short_code
    })
    setActiveTab('basic')
    setShowAddModal(true)
  }


  // CRUD handlers connected to Supabase
  const handleSave = async () => {
    if (!formData.name || !formData.price || !formData.category_id) {
      toast.warning('Validation Error', 'Please fill in required fields (Name, Price, Category)')
      return
    }

    setIsSaving(true)
    try {
      if (editingItem) {
        // Update existing item
        const updates: MenuItemUpdate = {
          name: formData.name,
          category_id: formData.category_id,
          price: formData.price,
          description: formData.description || null,
          is_available: formData.is_available,
          spice_level: formData.spice_level,
          image_url: formData.image_url,
          allergens: formData.allergens.length > 0 ? formData.allergens : null,
          is_veg: formData.is_veg,
          is_vegan: formData.is_vegan,
          is_gluten_free: formData.is_gluten_free,
          prep_time_minutes: formData.prep_time_minutes,
          short_code: formData.short_code
        }
        const result = await updateItem(editingItem.id, updates)
        if (result) {
          await refreshMenu?.()
          setShowAddModal(false)
          resetForm()
          toast.success('Item Updated', `${formData.name} has been updated`)
        } else {
          toast.error('Update Failed', menuError || 'Failed to update item')
        }
      } else {
        // Create new item
        const newItemData: Omit<MenuItemInsert, 'restaurant_id'> = {
          name: formData.name,
          category_id: formData.category_id,
          price: formData.price,
          description: formData.description || null,
          is_available: formData.is_available,
          spice_level: formData.spice_level,
          image_url: formData.image_url,
          allergens: formData.allergens.length > 0 ? formData.allergens : null,
          is_veg: formData.is_veg,
          is_vegan: formData.is_vegan,
          is_gluten_free: formData.is_gluten_free,
          prep_time_minutes: formData.prep_time_minutes,
          short_code: formData.short_code
        }
        const result = await createItem(newItemData)
        if (result) {
          await refreshMenu?.()
          setShowAddModal(false)
          resetForm()
          toast.success('Item Created', `${formData.name} has been added to menu`)
        } else {
          toast.error('Create Failed', menuError || 'Failed to create item')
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
    if (confirm('Are you sure you want to delete this item?')) {
      const success = await deleteItem(id)
      if (success) {
        await refreshMenu?.()
        toast.success('Item Deleted', 'Menu item has been removed')
      } else {
        toast.error('Delete Failed', menuError || 'Failed to delete item')
      }
    }
  }

  const handleToggleAvailability = async (id: string, currentStatus: boolean) => {
    const success = await toggleItemAvailability(id, !currentStatus)
    if (success) {
      await refreshMenu?.()
      toast.success('Availability Updated', `Item is now ${!currentStatus ? 'available' : 'unavailable'}`)
    } else {
      toast.error('Update Failed', menuError || 'Failed to update availability')
    }
  }

  // Bulk operations handlers
  const toggleItemSelection = (itemId: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  const selectAllItems = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(filteredItems.map(item => item.id)))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) return

    setIsSaving(true)
    try {
      let successCount = 0
      let failCount = 0

      for (const itemId of selectedItems) {
        const success = await deleteItem(itemId)
        if (success) {
          successCount++
        } else {
          failCount++
        }
      }

      await refreshMenu?.()
      setSelectedItems(new Set())
      setIsBulkMode(false)
      setShowBulkDeleteModal(false)

      if (failCount === 0) {
        toast.success('Bulk Delete', `${successCount} item(s) deleted successfully`)
      } else {
        toast.warning('Partial Success', `${successCount} deleted, ${failCount} failed`)
      }
    } catch (error) {
      console.error('Bulk delete error:', error)
      toast.error('Bulk Delete Failed', 'An error occurred while deleting items')
    } finally {
      setIsSaving(false)
    }
  }

  const handleBulkToggleAvailability = async (makeAvailable: boolean) => {
    if (selectedItems.size === 0) return

    setIsSaving(true)
    try {
      let successCount = 0
      let failCount = 0

      for (const itemId of selectedItems) {
        const success = await toggleItemAvailability(itemId, makeAvailable)
        if (success) {
          successCount++
        } else {
          failCount++
        }
      }

      await refreshMenu?.()
      setSelectedItems(new Set())
      setIsBulkMode(false)

      if (failCount === 0) {
        toast.success('Bulk Update', `${successCount} item(s) ${makeAvailable ? 'activated' : 'deactivated'} successfully`)
      } else {
        toast.warning('Partial Success', `${successCount} updated, ${failCount} failed`)
      }
    } catch (error) {
      console.error('Bulk update error:', error)
      toast.error('Bulk Update Failed', 'An error occurred while updating items')
    } finally {
      setIsSaving(false)
    }
  }

  // Get category name by ID
  const getCategoryName = (categoryId: string): string => {
    const category = categories.find(c => c.id === categoryId)
    return category?.name || 'Unknown'
  }

  // Filter items based on search and category
  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = selectedCategory === 'all' || item.category_id === selectedCategory
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (item.description || '').toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [menuItems, selectedCategory, searchQuery])

  // Calculate stats
  const menuStats = useMemo(() => ({
    total: menuItems.length,
    available: menuItems.filter(i => i.is_available).length,
    outOfStock: menuItems.filter(i => !i.is_available).length,
    avgPrice: menuItems.length > 0 
      ? Math.round(menuItems.reduce((sum, i) => sum + i.price, 0) / menuItems.length)
      : 0
  }), [menuItems])

  // Build category options for filter
  const categoryOptions = useMemo(() => [
    { value: 'all', label: `All Items (${menuItems.length})` },
    ...categories.map(cat => ({
      value: cat.id,
      label: `${cat.name} (${menuItems.filter(i => i.category_id === cat.id).length})`
    }))
  ], [categories, menuItems])

  // Loading state
  if (isLoading && menuItems.length === 0) {
    return (
      <Loader fullScreen text="Loading menu items..." size="lg" />
    )
  }

  // Error state
  if (menuError && menuItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="text-red-600 mb-4">{menuError}</p>
          <ActionButton variant="primary" onClick={() => refreshMenu?.()}>
            Retry
          </ActionButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Menu Management"
          subtitle="Manage your restaurant menu, pricing, and availability"
        >
          <div className="flex gap-2">
            {isBulkMode && selectedItems.size > 0 && (
              <>
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => handleBulkToggleAvailability(true)}
                  disabled={isSaving}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                >
                  Activate ({selectedItems.size})
                </ActionButton>
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => handleBulkToggleAvailability(false)}
                  disabled={isSaving}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                >
                  Deactivate ({selectedItems.size})
                </ActionButton>
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => setShowBulkDeleteModal(true)}
                  disabled={isSaving}
                  className="hover:!border-red-500 hover:!text-red-600"
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  }
                >
                  Delete ({selectedItems.size})
                </ActionButton>
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setIsBulkMode(false)
                    setSelectedItems(new Set())
                  }}
                >
                  Cancel
                </ActionButton>
              </>
            )}
            {!isBulkMode && (
              <>
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => setIsBulkMode(true)}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  }
                >
                  Bulk Select
                </ActionButton>
                <ActionButton
                  variant="primary"
                  size="md"
                  onClick={openAddModal}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  }
                >
                  Add Item
                </ActionButton>
              </>
            )}
          </div>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            }
            label="Total Items"
            value={menuStats.total}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Available"
            value={menuStats.available}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            }
            label="Out of Stock"
            value={menuStats.outOfStock}
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Avg Price"
            value={`Rs. ${menuStats.avgPrice}`}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
        </div>

        {/* Filter Bar */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search menu items..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Category:"
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={categoryOptions}
          />
        </FilterBar>

        {/* Category Pills (Mobile friendly) */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categoryOptions.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1.5 rounded-full font-medium text-xs md:text-sm transition-all ${
                selectedCategory === cat.value
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Bulk Mode Info Bar */}
        {isBulkMode && (
          <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
                onChange={selectAllItems}
                className="w-5 h-5 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
              />
              <span className="text-sm font-medium text-gray-700">
                {selectedItems.size > 0 
                  ? `${selectedItems.size} item(s) selected`
                  : 'Select items to perform bulk actions'}
              </span>
            </div>
            <button
              onClick={() => {
                setIsBulkMode(false)
                setSelectedItems(new Set())
              }}
              className="text-sm text-gray-600 hover:text-gray-900 font-medium"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>}
            title="No Menu Items Found"
            description={menuItems.length === 0 
              ? "Your menu is empty. Start by adding your first item."
              : "No items match your search. Try adjusting filters."}
            actionLabel="Add New Item"
            onAction={openAddModal}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <div 
                key={item.id} 
                className={`bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group ${
                  isBulkMode && selectedItems.has(item.id)
                    ? 'border-orange-500 ring-2 ring-orange-200'
                    : 'border-gray-100 hover:border-orange-200'
                }`}
              >
                {/* Bulk Selection Checkbox */}
                {isBulkMode && (
                  <div className="absolute top-2 left-2 z-10">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleItemSelection(item.id)}
                      className="w-5 h-5 text-orange-600 rounded border-gray-300 focus:ring-orange-500 bg-white shadow-md"
                    />
                  </div>
                )}
                {/* Image Header */}
                {item.image_url && (
                  <div className="w-full h-48 bg-gray-100 overflow-hidden">
                    <img 
                      src={item.image_url} 
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                
                {/* Header with badges */}
                <div className="relative px-4 pt-4 pb-2">
                  {/* Top row: Category + Status */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-1 bg-orange-100 rounded-full text-xs font-semibold text-orange-600">
                      {getCategoryName(item.category_id)}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        item.is_available
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {item.is_available ? 'Available' : 'Out of Stock'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  {/* Name + short code + Veg/Non-veg logo (same style as POS) */}
                  <div className="flex items-center justify-between mb-1 gap-2">
                    <h3 className="flex-1 text-base font-bold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
                      {item.name}
                      {item.short_code && (
                        <span className="ml-2 text-xs text-gray-400">#{item.short_code}</span>
                      )}
                    </h3>
                    {item.is_veg !== undefined && (
                      <span
                        className={`w-4 h-4 border-2 rounded flex-shrink-0 ml-2 flex items-center justify-center ${
                          item.is_veg ? 'border-green-600' : 'border-red-600'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            item.is_veg ? 'bg-green-600' : 'bg-red-600'
                          }`}
                        />
                      </span>
                    )}
                  </div>

                  {/* Dietary badges for Vegan / Gluten Free */}
                  {(item.is_vegan || item.is_gluten_free) && (
                    <div className="flex gap-1 mb-1">
                      {item.is_vegan && (
                        <span className="px-2 py-0.5 bg-green-600 rounded-full text-[10px] font-semibold text-white">
                          Vegan
                        </span>
                      )}
                      {item.is_gluten_free && (
                        <span className="px-2 py-0.5 bg-amber-500 rounded-full text-[10px] font-semibold text-white">
                          Gluten Free
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-sm text-gray-500 mb-3 line-clamp-2 min-h-[40px]">
                    {item.description || 'No description'}
                  </p>
                  
                  {/* Spice Level */}
                  {item.spice_level && (
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-xs text-gray-500">Spice:</span>
                      <div className="flex gap-0.5">
                        {['mild', 'medium', 'hot', 'extra-hot'].map((level, idx) => {
                          const spiceLevels = ['mild', 'medium', 'hot', 'extra-hot']
                          const itemLevel = spiceLevels.indexOf(item.spice_level || 'mild')
                          return (
                            <svg 
                              key={level} 
                              className={`w-3 h-3 ${idx <= itemLevel ? 'text-red-500' : 'text-gray-200'}`} 
                              fill="currentColor" 
                              viewBox="0 0 20 20"
                            >
                              <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                            </svg>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  
                  {/* Price & Toggle */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                        Rs. {item.price}
                      </div>
                      {item.prep_time_minutes && (
                        <div className="text-xs text-gray-400">
                          {item.prep_time_minutes} min prep
                        </div>
                      )}
                    </div>
                    <Switch
                      checked={item.is_available}
                      onChange={() => handleToggleAvailability(item.id, item.is_available)}
                      size="md"
                    />
                  </div>

                  {/* Actions */}
                  {!isBulkMode && (
                    <div className="grid grid-cols-3 gap-2">
                      <ActionButton
                        variant="primary"
                        size="sm"
                        onClick={() => openEditModal(item)}
                        fullWidth
                      >
                        Edit
                      </ActionButton>
                      <ActionButton
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          setSelectedItemForAddons(item)
                          const addons = await getItemAddons(item.id)
                          setItemAddons(addons)
                          setShowAddonsModal(true)
                        }}
                        fullWidth
                        icon={
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                        }
                      >
                        Addons
                      </ActionButton>
                      <ActionButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        fullWidth
                        className="hover:!border-red-500 hover:!text-red-600 hover:!bg-red-50"
                      >
                        Delete
                      </ActionButton>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-100 p-4 md:p-6 z-10">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    {editingItem ? 'Edit Menu Item' : 'Add New Item'}
                  </h2>
                  <button 
                    onClick={() => {
                      setShowAddModal(false)
                      resetForm()
                    }}
                    className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                  >
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                  {[
                    { id: 'basic', label: 'Basic Info' },
                    { id: 'details', label: 'Details' },
                    { id: 'pricing', label: 'Dietary' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as 'basic' | 'details' | 'pricing')}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        activeTab === tab.id
                          ? 'bg-white text-orange-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6">
                {activeTab === 'basic' && (
                  <div className="space-y-5">
                    {/* Image URL */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Item Image URL
                      </label>
                      <div className="space-y-3">
                        {/* Image Preview */}
                        {formData.image_url && (
                          <div className="relative w-full h-48 bg-gray-100 rounded-xl overflow-hidden border-2 border-gray-200">
                            <img 
                              src={formData.image_url} 
                              alt="Menu item preview" 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, image_url: null })}
                              className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        )}
                        
                        {/* URL Input */}
                        <input
                          type="url"
                          value={formData.image_url || ''}
                          onChange={(e) => setFormData({ ...formData, image_url: e.target.value || null })}
                          placeholder="Paste image URL (e.g., https://example.com/image.jpg)"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                        />
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1">
                          <p className="text-xs font-semibold text-amber-800">⚠️ Important Note:</p>
                          <p className="text-xs text-amber-700">
                            <strong>Only recommended</strong> for special items that don't belong to any category yet. 
                            <strong className="block mt-1">⚠️ Warning:</strong> If both the category and individual item have images, 
                            this may cause display conflicts in the menu. <strong>Best practice:</strong> Upload images at the 
                            category level instead of individual items to avoid conflicts and save storage space.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Item Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g., Chicken Momo (Steam)"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                      />
                    </div>

                    {/* Short Code */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Short Code (for KOT)
                      </label>
                      <input
                        type="text"
                        value={formData.short_code || ''}
                        onChange={(e) => setFormData({ ...formData, short_code: e.target.value || null })}
                        placeholder="e.g., CM-STM"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                      />
                    </div>

                    {/* Category & Price */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <CustomSelect
                          label="Category"
                          value={formData.category_id}
                          onChange={(value) => setFormData({ ...formData, category_id: value })}
                          options={[
                            { value: '', label: 'Select category' },
                            ...categories.map(cat => ({ value: cat.id, label: cat.name }))
                          ]}
                          fullWidth
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Price (Rs. ) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                          placeholder="0"
                          min="0"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Brief description of the item..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all resize-none text-gray-900 placeholder:text-gray-400"
                      />
                    </div>

                    {/* Available Toggle */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Available</p>
                        <p className="text-xs text-gray-500">Show in menu</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, is_available: !formData.is_available })}
                        className="relative"
                      >
                        <div className={`w-12 h-7 rounded-full transition-colors ${
                          formData.is_available ? 'bg-green-500' : 'bg-gray-300'
                        }`}>
                          <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                            formData.is_available ? 'translate-x-5' : ''
                          }`} />
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'details' && (
                  <div className="space-y-5">
                    {/* Prep Time */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Preparation Time (minutes)
                      </label>
                      <input
                        type="number"
                        value={formData.prep_time_minutes || ''}
                        onChange={(e) => setFormData({ ...formData, prep_time_minutes: e.target.value ? Number(e.target.value) : null })}
                        placeholder="e.g., 15"
                        min="0"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                      />
                    </div>

                    {/* Spice Level */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Spice Level
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { id: 'mild', label: 'Mild', level: 1 },
                          { id: 'medium', label: 'Medium', level: 2 },
                          { id: 'hot', label: 'Hot', level: 3 },
                          { id: 'extra-hot', label: 'Extra Hot', level: 4 }
                        ].map((level) => (
                          <button
                            key={level.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, spice_level: level.id })}
                            className={`px-3 py-2.5 rounded-xl font-medium text-xs transition-all ${
                              formData.spice_level === level.id
                                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            <span className="flex justify-center gap-0.5 mb-0.5">
                              {Array.from({ length: level.level }).map((_, i) => (
                                <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                                </svg>
                              ))}
                            </span>
                            {level.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Allergens */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Allergens
                      </label>
                      <input
                        type="text"
                        placeholder="Comma-separated (e.g., Gluten, Dairy, Nuts)"
                        value={formData.allergens.join(', ')}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          allergens: e.target.value.split(',').map(i => i.trim()).filter(Boolean)
                        })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                      />
                      {formData.allergens.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {formData.allergens.map((allergen, idx) => (
                            <span key={idx} className="px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                              {allergen}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'pricing' && (
                  <div className="space-y-5">
                    {/* Dietary Options */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Dietary Information
                      </label>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-200">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold">V</span>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">Vegetarian</p>
                              <p className="text-xs text-gray-500">No meat products</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, is_veg: !formData.is_veg })}
                            className="relative"
                          >
                            <div className={`w-12 h-7 rounded-full transition-colors ${
                              formData.is_veg ? 'bg-green-500' : 'bg-gray-300'
                            }`}>
                              <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                formData.is_veg ? 'translate-x-5' : ''
                              }`} />
                            </div>
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-200">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">VG</span>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">Vegan</p>
                              <p className="text-xs text-gray-500">No animal products</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, is_vegan: !formData.is_vegan })}
                            className="relative"
                          >
                            <div className={`w-12 h-7 rounded-full transition-colors ${
                              formData.is_vegan ? 'bg-green-600' : 'bg-gray-300'
                            }`}>
                              <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                formData.is_vegan ? 'translate-x-5' : ''
                              }`} />
                            </div>
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-200">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">GF</span>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">Gluten Free</p>
                              <p className="text-xs text-gray-500">No gluten ingredients</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, is_gluten_free: !formData.is_gluten_free })}
                            className="relative"
                          >
                            <div className={`w-12 h-7 rounded-full transition-colors ${
                              formData.is_gluten_free ? 'bg-amber-500' : 'bg-gray-300'
                            }`}>
                              <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                formData.is_gluten_free ? 'translate-x-5' : ''
                              }`} />
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                      <div className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-semibold text-blue-900 mb-1">Dietary Labels</p>
                          <ul className="text-xs text-blue-800 space-y-1">
                            <li>• These labels help customers with dietary restrictions</li>
                            <li>• They appear as badges on menu items</li>
                            <li>• Vegan items should also be marked as Vegetarian</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 p-4 md:p-6 flex gap-3">
                <ActionButton
                  variant="primary"
                  size="lg"
                  onClick={handleSave}
                  fullWidth
                  disabled={isSaving}
                  icon={
                    isSaving ? (
                      <Loader size="sm" color="white" />
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )
                  }
                >
                  {isSaving ? 'Saving...' : (editingItem ? 'Update Item' : 'Save Item')}
                </ActionButton>
                <ActionButton
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setShowAddModal(false)
                    resetForm()
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Delete Confirmation Modal */}
        {showBulkDeleteModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete {selectedItems.size} Item(s)?</h3>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete {selectedItems.size} selected item(s)? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <ActionButton
                    variant="outline"
                    size="lg"
                    onClick={() => setShowBulkDeleteModal(false)}
                    className="flex-1"
                    disabled={isSaving}
                  >
                    Cancel
                  </ActionButton>
                  <ActionButton
                    variant="danger"
                    size="lg"
                    onClick={handleBulkDelete}
                    disabled={isSaving}
                    className="flex-1"
                  >
                    {isSaving ? 'Deleting...' : 'Delete'}
                  </ActionButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Addons Linking Modal */}
        {showAddonsModal && selectedItemForAddons && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-100 p-4 md:p-6 z-10">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                      Manage Addons for {selectedItemForAddons.name}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Link addons that customers can select with this item</p>
                  </div>
                  <button 
                    onClick={() => {
                      setShowAddonsModal(false)
                      setSelectedItemForAddons(null)
                      setItemAddons([])
                    }}
                    className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                  >
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6">
                {/* Available Addons */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Available Addons</h3>
                  {menuAddons && menuAddons.length > 0 ? (
                    <div className="space-y-2">
                      {menuAddons.map((addon) => {
                        const isLinked = itemAddons.some(ia => ia.addon_id === addon.id)
                        const linkedData = itemAddons.find(ia => ia.addon_id === addon.id)
                        
                        return (
                          <div
                            key={addon.id}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              isLinked
                                ? 'border-orange-500 bg-orange-50'
                                : 'border-gray-200 bg-white hover:border-orange-200'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <input
                                    type="checkbox"
                                    checked={isLinked}
                                    onChange={async (e) => {
                                      if (e.target.checked) {
                                        const success = await linkAddonToItem(selectedItemForAddons.id, addon.id)
                                        if (success) {
                                          const updatedAddons = await getItemAddons(selectedItemForAddons.id)
                                          setItemAddons(updatedAddons)
                                          toast.success('Addon Linked', `${addon.name} linked to ${selectedItemForAddons.name}`)
                                        }
                                      } else {
                                        const success = await unlinkAddonFromItem(selectedItemForAddons.id, addon.id)
                                        if (success) {
                                          setItemAddons(prev => prev.filter(ia => ia.addon_id !== addon.id))
                                          toast.success('Addon Unlinked', `${addon.name} removed from ${selectedItemForAddons.name}`)
                                        }
                                      }
                                    }}
                                    className="w-5 h-5 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
                                  />
                                  <div className="flex-1">
                                    <h4 className="font-semibold text-gray-900">{addon.name}</h4>
                                    <p className="text-sm text-gray-500">
                                      {addon.category && <span className="capitalize">{addon.category}</span>}
                                      {addon.price > 0 && <span className="ml-2">• Rs. {addon.price}</span>}
                                      {addon.price === 0 && <span className="ml-2 text-green-600">• FREE</span>}
                                    </p>
                                  </div>
                                </div>
                                
                                {/* Linked Addon Options */}
                                {isLinked && linkedData && (
                                  <div className="ml-8 mt-3 p-3 bg-white rounded-lg border border-orange-200 space-y-2">
                                    <div className="grid grid-cols-2 gap-3">
                                      <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={linkedData.is_required || false}
                                          onChange={async (e) => {
                                            const success = await updateItemAddon(
                                              selectedItemForAddons.id,
                                              addon.id,
                                              { is_required: e.target.checked }
                                            )
                                            if (success) {
                                              const updatedAddons = await getItemAddons(selectedItemForAddons.id)
                                              setItemAddons(updatedAddons)
                                            }
                                          }}
                                          className="w-4 h-4 text-orange-600 rounded border-gray-300"
                                        />
                                        <span className="text-xs font-medium text-gray-700">Required</span>
                                      </label>
                                      <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={linkedData.is_default || false}
                                          onChange={async (e) => {
                                            const success = await updateItemAddon(
                                              selectedItemForAddons.id,
                                              addon.id,
                                              { is_default: e.target.checked }
                                            )
                                            if (success) {
                                              const updatedAddons = await getItemAddons(selectedItemForAddons.id)
                                              setItemAddons(updatedAddons)
                                            }
                                          }}
                                          className="w-4 h-4 text-orange-600 rounded border-gray-300"
                                        />
                                        <span className="text-xs font-medium text-gray-700">Default</span>
                                      </label>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                          Max Quantity
                                        </label>
                                        <input
                                          type="number"
                                          min="1"
                                          value={linkedData.max_quantity || ''}
                                          onChange={async (e) => {
                                            const value = e.target.value ? parseInt(e.target.value) : null
                                            const success = await updateItemAddon(
                                              selectedItemForAddons.id,
                                              addon.id,
                                              { max_quantity: value }
                                            )
                                            if (success) {
                                              const updatedAddons = await getItemAddons(selectedItemForAddons.id)
                                              setItemAddons(updatedAddons)
                                            }
                                          }}
                                          className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg"
                                          placeholder="Unlimited"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                          Price Override (Rs. )
                                        </label>
                                        <input
                                          type="number"
                                          min="0"
                                          step="0.01"
                                          value={linkedData.price_override || ''}
                                          onChange={async (e) => {
                                            const value = e.target.value ? parseFloat(e.target.value) : null
                                            const success = await updateItemAddon(
                                              selectedItemForAddons.id,
                                              addon.id,
                                              { price_override: value }
                                            )
                                            if (success) {
                                              const updatedAddons = await getItemAddons(selectedItemForAddons.id)
                                              setItemAddons(updatedAddons)
                                            }
                                          }}
                                          className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg"
                                          placeholder="Use addon price"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No addons available. Create addons first in the Addons section.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 p-4 md:p-6">
                <ActionButton
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    setShowAddonsModal(false)
                    setSelectedItemForAddons(null)
                    setItemAddons([])
                    refreshMenu?.()
                  }}
                  fullWidth
                >
                  Done
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MenuManagement
