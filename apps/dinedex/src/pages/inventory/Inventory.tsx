import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, StatsCard, ActionButton, EmptyState, CustomSelect, TabGroup, Loader } from '@/components/ui'
import { FilterBar, FilterSelect, FilterSearch } from '@/components/ui/FilterBar'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useInventory } from '@/hooks/api'
import type { InventoryItem } from '@/lib/database.types'

const Inventory = () => {
  const { currentRestaurant } = useSupabaseAuth()
  const { 
    items, 
    suppliers,
    isLoading, 
    fetchInventory, 
    fetchSuppliers,
    createItem,
    updateItem,
    deleteItem,
    adjustStock
  } = useInventory({
    restaurantId: currentRestaurant?.id || ''
  })

  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table')
  const [activeTab, setActiveTab] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showAdjustModal, setShowAdjustModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [adjustingItem, setAdjustingItem] = useState<InventoryItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    unit: 'kg',
    current_stock: '',
    min_stock_level: '',
    cost_per_unit: '',
    supplier_id: '',
    storage_location: ''
  })

  const [adjustData, setAdjustData] = useState({
    quantity: '',
    reason: ''
  })

  // Fetch data when restaurant changes
  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchInventory()
      fetchSuppliers()
    }
  }, [currentRestaurant?.id, fetchInventory, fetchSuppliers])

  const categories = ['all', 'Vegetables', 'Fruits', 'Meat', 'Seafood', 'Dairy', 'Grains', 'Spices', 'Beverages', 'Other']
  const units = ['kg', 'g', 'L', 'ml', 'pcs', 'dozen', 'box', 'pack']

  // Stats calculations
  const totalItems = items.length
  const inStockItems = items.filter(i => i.status === 'in_stock').length
  const lowStockItems = items.filter(i => i.status === 'low_stock').length
  const outOfStockItems = items.filter(i => i.status === 'out_of_stock').length
  const totalValue = items.reduce((sum, item) => sum + (item.current_stock * item.cost_per_unit), 0)

  const statusTabs = [
    { id: 'all', label: `All (${totalItems})` },
    { id: 'in_stock', label: `In Stock (${inStockItems})` },
    { id: 'low_stock', label: `Low Stock (${lowStockItems})` },
    { id: 'out_of_stock', label: `Out of Stock (${outOfStockItems})` },
  ]

  const filteredItems = items.filter(item => {
    const statusMatch = activeTab === 'all' || item.status === activeTab
    const categoryMatch = filterCategory === 'all' || item.category === filterCategory
    const searchMatch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       (item.sku?.toLowerCase().includes(searchQuery.toLowerCase()))
    return statusMatch && categoryMatch && searchMatch
  })

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      in_stock: 'bg-green-100 text-green-700 border-green-200',
      low_stock: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      out_of_stock: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      in_stock: 'In Stock',
      low_stock: 'Low Stock',
      out_of_stock: 'Out of Stock'
    }
    return labels[status] || status
  }

  const getStockPercentage = (item: InventoryItem) => {
    if (!item.max_stock_level || item.max_stock_level === 0) {
      // Use min_stock_level * 3 as a rough max estimate
      const estimatedMax = item.min_stock_level * 3
      if (estimatedMax === 0) return item.current_stock > 0 ? 50 : 0
      return Math.min(100, Math.round((item.current_stock / estimatedMax) * 100))
    }
    return Math.min(100, Math.round((item.current_stock / item.max_stock_level) * 100))
  }

  const categoryOptions = categories.map(cat => ({
    value: cat,
    label: cat === 'all' ? 'All Categories' : cat
  }))

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'Vegetables',
      unit: 'kg',
      current_stock: '',
      min_stock_level: '',
      cost_per_unit: '',
      supplier_id: '',
      storage_location: ''
    })
    setEditingItem(null)
  }

  const handleOpenAddModal = () => {
    resetForm()
    setShowAddModal(true)
  }

  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      category: item.category,
      unit: item.unit,
      current_stock: item.current_stock.toString(),
      min_stock_level: item.min_stock_level.toString(),
      cost_per_unit: item.cost_per_unit.toString(),
      supplier_id: item.supplier_id || '',
      storage_location: item.storage_location || ''
    })
    setShowAddModal(true)
  }

  const handleOpenAdjustModal = (item: InventoryItem) => {
    setAdjustingItem(item)
    setAdjustData({ quantity: '', reason: '' })
    setShowAdjustModal(true)
  }

  const handleCloseModal = () => {
    setShowAddModal(false)
    resetForm()
  }

  const handleSubmit = async () => {
    if (!currentRestaurant?.id || !formData.name) return

    setIsSubmitting(true)

    try {
      const itemData = {
        name: formData.name,
        category: formData.category,
        unit: formData.unit,
        current_stock: parseFloat(formData.current_stock) || 0,
        min_stock_level: parseFloat(formData.min_stock_level) || 10,
        cost_per_unit: parseFloat(formData.cost_per_unit) || 0,
        supplier_id: formData.supplier_id || null,
        storage_location: formData.storage_location || null,
        status: (parseFloat(formData.current_stock) || 0) <= 0 ? 'out_of_stock' 
              : (parseFloat(formData.current_stock) || 0) <= (parseFloat(formData.min_stock_level) || 10) ? 'low_stock' 
              : 'in_stock'
      }

      if (editingItem) {
        await updateItem(editingItem.id, itemData)
      } else {
        await createItem(itemData)
      }
      handleCloseModal()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAdjustStock = async () => {
    if (!adjustingItem || !adjustData.quantity || !adjustData.reason) return

    setIsSubmitting(true)
    try {
      await adjustStock(adjustingItem.id, parseFloat(adjustData.quantity), adjustData.reason)
      setShowAdjustModal(false)
      setAdjustingItem(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleQuickAdd = async (item: InventoryItem, amount: number) => {
    await adjustStock(item.id, amount, 'Quick restock')
  }

  const handleOpenDeleteModal = (item: InventoryItem) => {
    setDeletingItem(item)
    setShowDeleteModal(true)
  }

  const handleDeleteItem = async () => {
    if (!deletingItem) return
    setIsSubmitting(true)
    try {
      await deleteItem(deletingItem.id)
      setShowDeleteModal(false)
      setDeletingItem(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Inventory Management" subtitle="Track and manage your inventory items and stock levels">
          <Link to="/dinedex/inventory/suppliers">
            <ActionButton variant="outline" size="md">
              Suppliers
            </ActionButton>
          </Link>
          <Link to="/dinedex/inventory/orders">
            <ActionButton variant="outline" size="md">
              Purchase Orders
            </ActionButton>
          </Link>
          <ActionButton
            variant="primary"
            size="md"
            onClick={handleOpenAddModal}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Add Item
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>}
            label="Total Items"
            value={totalItems.toString()}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
            label="Low Stock"
            value={lowStockItems.toString()}
            trend={lowStockItems > 0 ? 'Needs attention' : undefined}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
            label="Out of Stock"
            value={outOfStockItems.toString()}
            trend={outOfStockItems > 0 ? 'Critical' : undefined}
            trendType="down"
            iconBg="bg-gradient-to-br from-red-500 to-pink-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Total Value"
            value={`Rs. ${totalValue.toLocaleString()}`}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
        </div>

        {/* Status Tabs */}
        <TabGroup tabs={statusTabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" className="mb-6" />

        {/* Filters & View Toggle */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search items..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Category:"
            value={filterCategory}
            onChange={setFilterCategory}
            options={categoryOptions}
          />
          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Table View"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'cards' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Card View"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            </button>
          </div>
        </FilterBar>

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-12">
            <Loader text="Loading inventory..." />
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>}
            title="No Inventory Items"
            description={items.length === 0 ? "Start by adding your first inventory item" : "No items match your current filters"}
            actionLabel="Add Item"
            onAction={handleOpenAddModal}
          />
        ) : viewMode === 'table' ? (
          /* Table View */
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Item</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Cost</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center text-orange-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{item.name}</p>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <span>{item.category}</span>
                              {item.sku && (
                                <>
                                  <span>·</span>
                                  <span className="font-mono text-xs">{item.sku}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <span className="text-lg font-bold text-gray-900">{item.current_stock}</span>
                          <span className="text-gray-500 ml-1">{item.unit}</span>
                        </div>
                        <p className="text-xs text-gray-500">Min: {item.min_stock_level} {item.unit}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-semibold text-gray-900">Rs. {item.cost_per_unit}</span>
                        <span className="text-gray-500">/{item.unit}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(item.status)}`}>
                          {getStatusLabel(item.status)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1">
                          <button 
                            onClick={() => handleQuickAdd(item, 10)}
                            className="w-8 h-8 flex items-center justify-center text-green-600 hover:bg-green-50 rounded-lg transition-colors text-sm font-bold"
                            title="Quick Add +10"
                          >
                            +10
                          </button>
                          <button 
                            onClick={() => handleOpenAdjustModal(item)}
                            className="w-8 h-8 flex items-center justify-center text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Adjust Stock"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                          </button>
                          <button 
                            onClick={() => handleOpenEditModal(item)}
                            className="w-8 h-8 flex items-center justify-center text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button 
                            onClick={() => handleOpenDeleteModal(item)}
                            className="w-8 h-8 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Card View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const stockPercent = getStockPercentage(item)
              const isLow = item.status === 'low_stock'
              const isOut = item.status === 'out_of_stock'
              
              return (
                <div 
                  key={item.id} 
                  className={`bg-white rounded-2xl border shadow-sm p-5 transition-all hover:shadow-md ${
                    isOut ? 'border-red-200' : isLow ? 'border-yellow-200' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isOut ? 'bg-red-100 text-red-600' : isLow ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'
                      }`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.category}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getStatusBadge(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>

                  {/* Stock Level Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Stock Level</span>
                      <span className="font-bold text-gray-900">{item.current_stock} {item.unit}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ${
                          isOut ? 'bg-red-500' : isLow ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${stockPercent}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Min: {item.min_stock_level}</span>
                      <span>Rs. {item.cost_per_unit}/{item.unit}</span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleQuickAdd(item, 10)}
                      className="flex-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-semibold hover:bg-green-200 transition-colors"
                    >
                      +10
                    </button>
                    <button
                      onClick={() => handleQuickAdd(item, 25)}
                      className="flex-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-semibold hover:bg-green-200 transition-colors"
                    >
                      +25
                    </button>
                    <button
                      onClick={() => handleOpenAdjustModal(item)}
                      className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-200 transition-colors"
                    >
                      Adjust
                    </button>
                    <button
                      onClick={() => handleOpenEditModal(item)}
                      className="px-3 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-semibold hover:bg-orange-200 transition-colors"
                      title="Edit"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button
                      onClick={() => handleOpenDeleteModal(item)}
                      className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-200 transition-colors"
                      title="Delete"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Results Count */}
        {filteredItems.length > 0 && (
          <div className="mt-4 text-center text-sm text-gray-500">
            Showing <span className="font-bold text-gray-900">{filteredItems.length}</span> of {items.length} items
          </div>
        )}

        {/* Add/Edit Item Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingItem ? 'Edit Item' : 'Add New Item'}
                </h2>
                <button onClick={handleCloseModal} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name *</label>
                  <input 
                    type="text" 
                    placeholder="Enter item name" 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <CustomSelect
                      label="Category"
                      value={formData.category}
                      onChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                      options={categories.filter(c => c !== 'all').map(cat => ({ value: cat, label: cat }))}
                      fullWidth
                    />
                  </div>
                  <div>
                    <CustomSelect
                      label="Unit"
                      value={formData.unit}
                      onChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                      options={units.map(u => ({ value: u, label: u }))}
                      fullWidth
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Current Stock</label>
                    <input 
                      type="number" 
                      placeholder="0" 
                      value={formData.current_stock}
                      onChange={(e) => setFormData(prev => ({ ...prev, current_stock: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Min Stock Level</label>
                    <input 
                      type="number" 
                      placeholder="10" 
                      value={formData.min_stock_level}
                      onChange={(e) => setFormData(prev => ({ ...prev, min_stock_level: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cost per Unit (Rs.)</label>
                  <input 
                    type="number" 
                    placeholder="0" 
                    value={formData.cost_per_unit}
                    onChange={(e) => setFormData(prev => ({ ...prev, cost_per_unit: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                  />
                </div>
                {suppliers.length > 0 && (
                  <div>
                    <CustomSelect
                      label="Supplier (Optional)"
                      value={formData.supplier_id}
                      onChange={(value) => setFormData(prev => ({ ...prev, supplier_id: value }))}
                      options={[
                        { value: '', label: 'Select Supplier' },
                        ...suppliers.map(s => ({ value: s.id, label: s.name }))
                      ]}
                      fullWidth
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Storage Location (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="e.g., Cold Storage, Shelf A" 
                    value={formData.storage_location}
                    onChange={(e) => setFormData(prev => ({ ...prev, storage_location: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleSubmit}
                  disabled={isSubmitting || !formData.name}
                >
                  {isSubmitting ? 'Saving...' : (editingItem ? 'Update Item' : 'Add Item')}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={handleCloseModal}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Adjust Stock Modal */}
        {showAdjustModal && adjustingItem && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Adjust Stock</h2>
                <button onClick={() => setShowAdjustModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="font-semibold text-gray-900">{adjustingItem.name}</p>
                  <p className="text-sm text-gray-500">Current Stock: {adjustingItem.current_stock} {adjustingItem.unit}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity (use negative for removal)</label>
                  <input 
                    type="number" 
                    placeholder="e.g., 10 or -5" 
                    value={adjustData.quantity}
                    onChange={(e) => setAdjustData(prev => ({ ...prev, quantity: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Reason *</label>
                  <input 
                    type="text" 
                    placeholder="e.g., New shipment, Damaged, Used in cooking" 
                    value={adjustData.reason}
                    onChange={(e) => setAdjustData(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder:text-gray-400" 
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleAdjustStock}
                  disabled={isSubmitting || !adjustData.quantity || !adjustData.reason}
                >
                  {isSubmitting ? 'Adjusting...' : 'Adjust Stock'}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowAdjustModal(false)}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && deletingItem && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
              <div className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Inventory Item?</h3>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete <span className="font-semibold text-gray-900">{deletingItem.name}</span>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <ActionButton
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setShowDeleteModal(false)
                      setDeletingItem(null)
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </ActionButton>
                  <ActionButton
                    variant="danger"
                    size="lg"
                    onClick={handleDeleteItem}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    {isSubmitting ? 'Deleting...' : 'Delete'}
                  </ActionButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Inventory
