import { useState, useEffect } from 'react'
import { PageHeader, StatsCard, ActionButton, EmptyState } from '@/components/ui'
import { FilterBar, FilterSelect, FilterSearch, FilterResults } from '@/components/ui/FilterBar'
import { useCustomers } from '@/hooks/api'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { Customer as CustomerType } from '@/lib/database.types'

interface CustomerFormData {
  name: string
  email: string
  phone: string
  address: string
  date_of_birth: string
  anniversary: string
  notes: string
  tags: string[]
}

const initialFormData: CustomerFormData = {
  name: '',
  email: '',
  phone: '',
  address: '',
  date_of_birth: '',
  anniversary: '',
  notes: '',
  tags: [],
}

const Customer = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerType | null>(null)
  const [formData, setFormData] = useState<CustomerFormData>(initialFormData)
  const [tagInput, setTagInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  
  const {
    customers: rawCustomers,
    isLoading,
    error,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    addLoyaltyPoints,
  } = useCustomers({ restaurantId })
  
  // Fetch customers on mount
  useEffect(() => {
    if (restaurantId) {
      fetchCustomers()
    }
  }, [restaurantId, fetchCustomers])
  
  // Transform to UI format with status based on last order
  const customers = rawCustomers.map((c) => {
    const lastOrderDate = c.last_order_at ? new Date(c.last_order_at) : null
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const status = lastOrderDate && lastOrderDate > thirtyDaysAgo ? 'Active' : 'Inactive'
    
    return {
      ...c,
      status,
      lastVisit: c.last_order_at ? new Date(c.last_order_at).toLocaleDateString() : 'Never',
    }
  })

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (customer.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (customer.phone || '').includes(searchTerm)
    const matchesStatus = filterStatus === 'All' || customer.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const totalCustomers = customers.length
  const activeCustomers = customers.filter(c => c.status === 'Active').length
  const totalRevenue = customers.reduce((sum, c) => sum + (c.total_spent || 0), 0)
  const totalOrdersCount = customers.reduce((sum, c) => sum + (c.total_orders || 0), 0)

  const statusOptions = [
    { value: 'All', label: 'All Status' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' }
  ]

  const getLoyaltyTier = (points: number) => {
    if (points >= 1000) return { tier: 'Gold', color: 'from-yellow-400 to-amber-500' }
    if (points >= 500) return { tier: 'Silver', color: 'from-gray-400 to-gray-500' }
    return { tier: 'Bronze', color: 'from-orange-400 to-orange-500' }
  }
  
  // Form handlers
  const handleOpenAdd = () => {
    setFormData(initialFormData)
    setTagInput('')
    setShowAddModal(true)
  }
  
  const handleOpenEdit = (customer: CustomerType) => {
    setSelectedCustomer(customer)
    setFormData({
      name: customer.name,
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      date_of_birth: customer.date_of_birth || '',
      anniversary: customer.anniversary || '',
      notes: customer.notes || '',
      tags: customer.tags || [],
    })
    setTagInput('')
    setShowEditModal(true)
  }
  
  const handleOpenView = (customer: typeof customers[0]) => {
    setSelectedCustomer(customer)
    setShowViewModal(true)
  }
  
  const handleOpenDelete = (customer: CustomerType) => {
    setSelectedCustomer(customer)
    setShowDeleteConfirm(true)
  }
  
  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }
  
  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }
  
  const handleSubmitAdd = async () => {
    if (!formData.name.trim()) return
    
    setIsSubmitting(true)
    try {
      await createCustomer({
        name: formData.name,
        email: formData.email || null,
        phone: formData.phone || null,
        address: formData.address || null,
        date_of_birth: formData.date_of_birth || null,
        anniversary: formData.anniversary || null,
        notes: formData.notes || null,
        tags: formData.tags.length > 0 ? formData.tags : null,
        last_order_at: null,
        preferences: null,
      })
      setShowAddModal(false)
      setFormData(initialFormData)
      fetchCustomers()
    } catch (err) {
      console.error('Failed to create customer:', err)
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const handleSubmitEdit = async () => {
    if (!selectedCustomer || !formData.name.trim()) return
    
    setIsSubmitting(true)
    try {
      await updateCustomer(selectedCustomer.id, {
        name: formData.name,
        email: formData.email || null,
        phone: formData.phone || null,
        address: formData.address || null,
        date_of_birth: formData.date_of_birth || null,
        anniversary: formData.anniversary || null,
        notes: formData.notes || null,
        tags: formData.tags.length > 0 ? formData.tags : null,
      })
      setShowEditModal(false)
      setSelectedCustomer(null)
      fetchCustomers()
    } catch (err) {
      console.error('Failed to update customer:', err)
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const handleConfirmDelete = async () => {
    if (!selectedCustomer) return
    
    setIsSubmitting(true)
    try {
      await deleteCustomer(selectedCustomer.id)
      setShowDeleteConfirm(false)
      setSelectedCustomer(null)
      fetchCustomers()
    } catch (err) {
      console.error('Failed to delete customer:', err)
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const handleAddPoints = async (customerId: string, points: number) => {
    await addLoyaltyPoints(customerId, points)
    fetchCustomers()
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Customer Management"
          subtitle="Manage customer information and loyalty programs"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={handleOpenAdd}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Add Customer
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            }
            label="Total Customers"
            value={totalCustomers}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            }
            label="Active"
            value={activeCustomers}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Revenue"
            value={`??${(totalRevenue / 1000).toFixed(0)}K`}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
            label="Total Orders"
            value={totalOrdersCount}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search customers..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Status:"
            value={filterStatus}
            onChange={setFilterStatus}
            options={statusOptions}
          />
          <FilterResults shown={filteredCustomers.length} total={customers.length} />
        </FilterBar>

        {/* Customer Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center animate-pulse">
                <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
              <p className="text-gray-600">Loading customers...</p>
            </div>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            title="No Customers Found"
            description="No customers match your search. Try adjusting your filters or add new customers."
            actionLabel="Add Customer"
            onAction={handleOpenAdd}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredCustomers.map((customer) => {
              const loyalty = getLoyaltyTier(customer.loyalty_points || 0)
              return (
                <div 
                  key={customer.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group"
                >
                  {/* Header */}
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                        {customer.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 truncate group-hover:text-orange-600 transition-colors">
                          {customer.name}
                        </h3>
                        <p className="text-xs text-gray-500 truncate">{customer.phone || 'No phone'}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        customer.status === 'Active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {customer.status}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 space-y-3">
                    {/* Loyalty Badge */}
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-br ${loyalty.color}`}>
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-white font-bold text-sm">{loyalty.tier} Member</span>
                      <span className="ml-auto text-white/80 text-xs">{customer.loyalty_points || 0} pts</span>
                    </div>

                    {/* Contact */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="truncate">{customer.email || 'No email'}</span>
                      </div>
                      {customer.address && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="truncate">{customer.address}</span>
                        </div>
                      )}
                    </div>

                    {/* Tags */}
                    {customer.tags && customer.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {customer.tags.slice(0, 3).map((tag, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                            {tag}
                          </span>
                        ))}
                        {customer.tags.length > 3 && (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">
                            +{customer.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <div className="bg-blue-50 rounded-xl p-3">
                        <div className="text-xs text-blue-600 mb-0.5">Orders</div>
                        <div className="font-bold text-blue-700 text-sm">{customer.total_orders || 0}</div>
                      </div>
                      <div className="bg-orange-50 rounded-xl p-3">
                        <div className="text-xs text-orange-600 mb-0.5">Total Spent</div>
                        <div className="font-bold text-orange-700 text-sm">??{((customer.total_spent || 0) / 1000).toFixed(0)}K</div>
                      </div>
                    </div>

                    {/* Last Visit */}
                    <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                      <span>Last Visit</span>
                      <span className="font-semibold text-gray-700">{customer.lastVisit}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <ActionButton variant="primary" size="sm" fullWidth onClick={() => handleOpenView(customer)}>
                        View
                      </ActionButton>
                      <ActionButton variant="outline" size="sm" fullWidth onClick={() => handleOpenEdit(customer)}>
                        Edit
                      </ActionButton>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Add Customer Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Add New Customer</h2>
                <button 
                  onClick={() => setShowAddModal(false)} 
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="Customer name"
                    />
                  </div>
                  
                  {/* Email & Phone */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Email address"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Phone number"
                      />
                    </div>
                  </div>
                  
                  {/* Address */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="Customer address"
                    />
                  </div>
                  
                  {/* DOB & Anniversary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date of Birth</label>
                      <input
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Anniversary</label>
                      <input
                        type="date"
                        value={formData.anniversary}
                        onChange={(e) => setFormData(prev => ({ ...prev, anniversary: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      />
                    </div>
                  </div>
                  
                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tags</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Add tag"
                      />
                      <ActionButton variant="outline" size="sm" onClick={handleAddTag}>Add</ActionButton>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                            {tag}
                            <button onClick={() => handleRemoveTag(tag)} className="hover:text-orange-900">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
                      placeholder="Additional notes about the customer"
                    />
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleSubmitAdd}
                  disabled={isSubmitting || !formData.name.trim()}
                >
                  {isSubmitting ? 'Adding...' : 'Add Customer'}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowAddModal(false)}>
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}
        
        {/* Edit Customer Modal */}
        {showEditModal && selectedCustomer && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Edit Customer</h2>
                <button 
                  onClick={() => { setShowEditModal(false); setSelectedCustomer(null); }} 
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="Customer name"
                    />
                  </div>
                  
                  {/* Email & Phone */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Email address"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Phone number"
                      />
                    </div>
                  </div>
                  
                  {/* Address */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="Customer address"
                    />
                  </div>
                  
                  {/* DOB & Anniversary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date of Birth</label>
                      <input
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Anniversary</label>
                      <input
                        type="date"
                        value={formData.anniversary}
                        onChange={(e) => setFormData(prev => ({ ...prev, anniversary: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      />
                    </div>
                  </div>
                  
                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tags</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Add tag"
                      />
                      <ActionButton variant="outline" size="sm" onClick={handleAddTag}>Add</ActionButton>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                            {tag}
                            <button onClick={() => handleRemoveTag(tag)} className="hover:text-orange-900">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
                      placeholder="Additional notes about the customer"
                    />
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleSubmitEdit}
                  disabled={isSubmitting || !formData.name.trim()}
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </ActionButton>
                <ActionButton 
                  variant="danger" 
                  size="lg" 
                  onClick={() => { setShowEditModal(false); handleOpenDelete(selectedCustomer); }}
                >
                  Delete
                </ActionButton>
              </div>
            </div>
          </div>
        )}
        
        {/* View Customer Modal */}
        {showViewModal && selectedCustomer && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Customer Details</h2>
                <button 
                  onClick={() => { setShowViewModal(false); setSelectedCustomer(null); }} 
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                {/* Customer Header */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    {selectedCustomer.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedCustomer.name}</h3>
                    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold mt-1 ${
                      (selectedCustomer as any).status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {(selectedCustomer as any).status || 'Unknown'}
                    </div>
                  </div>
                </div>
                
                {/* Loyalty */}
                <div className={`flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-br ${getLoyaltyTier(selectedCustomer.loyalty_points || 0).color} mb-6`}>
                  <div className="flex items-center gap-2">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-white font-bold">{getLoyaltyTier(selectedCustomer.loyalty_points || 0).tier} Member</span>
                  </div>
                  <span className="text-white font-bold">{selectedCustomer.loyalty_points || 0} points</span>
                </div>
                
                {/* Quick Add Points */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Add Loyalty Points</p>
                  <div className="flex gap-2">
                    <ActionButton variant="outline" size="sm" onClick={() => handleAddPoints(selectedCustomer.id, 10)}>+10</ActionButton>
                    <ActionButton variant="outline" size="sm" onClick={() => handleAddPoints(selectedCustomer.id, 25)}>+25</ActionButton>
                    <ActionButton variant="outline" size="sm" onClick={() => handleAddPoints(selectedCustomer.id, 50)}>+50</ActionButton>
                    <ActionButton variant="outline" size="sm" onClick={() => handleAddPoints(selectedCustomer.id, 100)}>+100</ActionButton>
                  </div>
                </div>
                
                {/* Contact Info */}
                <div className="space-y-3 mb-6">
                  <h4 className="font-semibold text-gray-900">Contact Information</h4>
                  <div className="grid gap-2">
                    {selectedCustomer.email && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="text-gray-700">{selectedCustomer.email}</span>
                      </div>
                    )}
                    {selectedCustomer.phone && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="text-gray-700">{selectedCustomer.phone}</span>
                      </div>
                    )}
                    {selectedCustomer.address && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-gray-700">{selectedCustomer.address}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-blue-700">{selectedCustomer.total_orders || 0}</div>
                    <div className="text-xs text-blue-600">Total Orders</div>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-orange-700">??{((selectedCustomer.total_spent || 0) / 1000).toFixed(1)}K</div>
                    <div className="text-xs text-orange-600">Total Spent</div>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-purple-700">{selectedCustomer.loyalty_points || 0}</div>
                    <div className="text-xs text-purple-600">Points</div>
                  </div>
                </div>
                
                {/* Special Dates */}
                {(selectedCustomer.date_of_birth || selectedCustomer.anniversary) && (
                  <div className="space-y-3 mb-6">
                    <h4 className="font-semibold text-gray-900">Special Dates</h4>
                    <div className="grid gap-2">
                      {selectedCustomer.date_of_birth && (
                        <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-xl">
                          <svg className="w-5 h-5 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z" />
                          </svg>
                          <div>
                            <div className="text-xs text-pink-600">Birthday</div>
                            <div className="text-sm font-semibold text-pink-700">{new Date(selectedCustomer.date_of_birth).toLocaleDateString()}</div>
                          </div>
                        </div>
                      )}
                      {selectedCustomer.anniversary && (
                        <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl">
                          <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          <div>
                            <div className="text-xs text-red-600">Anniversary</div>
                            <div className="text-sm font-semibold text-red-700">{new Date(selectedCustomer.anniversary).toLocaleDateString()}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Tags */}
                {selectedCustomer.tags && selectedCustomer.tags.length > 0 && (
                  <div className="space-y-3 mb-6">
                    <h4 className="font-semibold text-gray-900">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedCustomer.tags.map((tag, idx) => (
                        <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Notes */}
                {selectedCustomer.notes && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Notes</h4>
                    <p className="text-gray-600 text-sm bg-gray-50 rounded-xl p-4">{selectedCustomer.notes}</p>
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={() => { setShowViewModal(false); handleOpenEdit(selectedCustomer); }}
                >
                  Edit Customer
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => { setShowViewModal(false); setSelectedCustomer(null); }}>
                  Close
                </ActionButton>
              </div>
            </div>
          </div>
        )}
        
        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && selectedCustomer && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Customer</h3>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete <span className="font-semibold">{selectedCustomer.name}</span>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <ActionButton 
                    variant="danger" 
                    size="lg" 
                    fullWidth 
                    onClick={handleConfirmDelete}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Deleting...' : 'Delete'}
                  </ActionButton>
                  <ActionButton 
                    variant="outline" 
                    size="lg" 
                    fullWidth 
                    onClick={() => { setShowDeleteConfirm(false); setSelectedCustomer(null); }}
                  >
                    Cancel
                  </ActionButton>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Error Toast */}
        {error && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 z-50">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default Customer
