import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, Loader } from '@/components/ui'
import { useSpaces } from '@/hooks/api/useSpaces'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import type { Space } from '@/lib/database.types'

// Extended space type with display properties
type DisplaySpace = Space & {
  floor: string
  tables: number
}

const TablesSpace = () => {
  const navigate = useNavigate()
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''

  const {
    spaces: rawSpaces,
    isLoading,
    error,
    fetchSpaces,
    createSpace,
    updateSpace,
    deleteSpace,
    getSpaceStats,
    getFloors
  } = useSpaces({
    restaurantId,
    autoFetch: false
  })

  const [showModal, setShowModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showQRModal, setShowQRModal] = useState(false)
  const [selectedSpaceForQR, setSelectedSpaceForQR] = useState<DisplaySpace | null>(null)
  const [editingSpace, setEditingSpace] = useState<Space | null>(null)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [activeFloor, setActiveFloor] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'capacity' | 'tables' | 'created'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [capacityFilter, setCapacityFilter] = useState<'all' | 'small' | 'medium' | 'large'>('all')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { success, error: toastError } = useToast()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    capacity: 0,
    floor_number: 0,
    features: ''
  })

  // Fetch spaces on mount
  useEffect(() => {
    if (restaurantId) {
      fetchSpaces()
    }
  }, [restaurantId, fetchSpaces])

  // Transform spaces for display
  const spaces = rawSpaces.map(space => ({
    ...space,
    floor: space.floor_number === 0 
      ? 'Ground Floor' 
      : space.floor_number === 1 
        ? 'First Floor' 
        : space.floor_number === -1 
          ? 'Rooftop' 
          : `Floor ${space.floor_number}`,
    tables: space.tables_count
  }))

  const statusTabs = [
    { id: 'all', label: `All (${spaces.length})` },
    { id: 'available', label: `Available (${spaces.filter(s => s.status === 'available').length})` },
    { id: 'occupied', label: `Occupied (${spaces.filter(s => s.status === 'occupied').length})` },
    { id: 'reserved', label: `Reserved (${spaces.filter(s => s.status === 'reserved').length})` },
    { id: 'maintenance', label: `Maintenance (${spaces.filter(s => s.status === 'maintenance').length})` },
  ]

  const floors = getFloors()
  const floorTabs = [
    { id: 'all', label: 'All Floors' },
    ...floors.map(f => ({ id: f, label: f }))
  ]

  const getStatusGradient = (status: string) => {
    const colors: Record<string, string> = {
      available: 'from-green-500 to-emerald-600',
      occupied: 'from-red-500 to-rose-600',
      reserved: 'from-blue-500 to-indigo-600',
      maintenance: 'from-gray-500 to-gray-600',
    }
    return colors[status] || 'from-gray-500 to-gray-600'
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      available: 'bg-green-100 text-green-700',
      occupied: 'bg-red-100 text-red-700',
      reserved: 'bg-blue-100 text-blue-700',
      maintenance: 'bg-gray-100 text-gray-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const filteredSpaces = spaces
    .filter(space => {
      const matchStatus = activeTab === 'all' || space.status === activeTab
      const matchFloor = activeFloor === 'all' || space.floor === activeFloor
      const matchSearch = !searchQuery || 
        space.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (space.description && space.description.toLowerCase().includes(searchQuery.toLowerCase()))
      
      // Capacity filter
      let matchCapacity = true
      if (capacityFilter === 'small') {
        matchCapacity = (space.capacity || 0) <= 20
      } else if (capacityFilter === 'medium') {
        matchCapacity = (space.capacity || 0) > 20 && (space.capacity || 0) <= 50
      } else if (capacityFilter === 'large') {
        matchCapacity = (space.capacity || 0) > 50
      }
      
      return matchStatus && matchFloor && matchSearch && matchCapacity
    })
    .sort((a, b) => {
      let comparison = 0
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'capacity':
          comparison = (a.capacity || 0) - (b.capacity || 0)
          break
        case 'tables':
          comparison = a.tables_count - b.tables_count
          break
        case 'created':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          break
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })

  const stats = getSpaceStats()

  const handleCreateSpace = async () => {
    if (!formData.name) return

    setIsSubmitting(true)
    try {
      await createSpace({
        name: formData.name,
        description: formData.features || formData.description || null,
        capacity: formData.capacity || null,
        floor_number: formData.floor_number,
        sort_order: spaces.length + 1
      })
      setShowModal(false)
      setFormData({
        name: '',
        description: '',
        capacity: 0,
        floor_number: 0,
        features: ''
      })
      success('Space created successfully')
    } catch (err) {
      console.error('Failed to create space:', err)
      toastError('Failed to create space')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUpdateSpace = async () => {
    if (!editingSpace || !formData.name) return

    setIsSubmitting(true)
    try {
      await updateSpace(editingSpace.id, {
        name: formData.name,
        description: formData.features || formData.description || null,
        capacity: formData.capacity || null,
        floor_number: formData.floor_number
      })
      setShowEditModal(false)
      setEditingSpace(null)
      resetForm()
      success('Space updated successfully')
    } catch (err) {
      console.error('Failed to update space:', err)
      toastError('Failed to update space')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteSpace = async (spaceId: string) => {
    if (!confirm('Are you sure you want to delete this space? This will also delete all tables in this space.')) return

    try {
      await deleteSpace(spaceId)
      success('Space deleted successfully')
    } catch (err) {
      console.error('Failed to delete space:', err)
      toastError('Failed to delete space')
    }
  }

  const openEditModal = (space: typeof spaces[0]) => {
    setEditingSpace(space as unknown as Space)
    setFormData({
      name: space.name,
      description: space.description || '',
      capacity: space.capacity || 0,
      floor_number: space.floor_number || 0,
      features: space.features?.join(', ') || ''
    })
    setShowEditModal(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      capacity: 0,
      floor_number: 0,
      features: ''
    })
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-500 mb-4">{error}</p>
          <ActionButton variant="primary" onClick={() => fetchSpaces()}>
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
        <PageHeader title="Space Management" subtitle="Manage dining areas and seating spaces">
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Add Space
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
            label="Total Spaces"
            value={isLoading ? '...' : stats.total}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Available"
            value={isLoading ? '...' : stats.available}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            label="Total Capacity"
            value={isLoading ? '...' : stats.totalCapacity}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 297 297"><path d="M181.115,236.463h-22.731V125.768h87.963c5.458,0,9.884-4.425,9.884-9.883V66.961c0-5.458-4.426-9.884-9.884-9.884H50.653 c-5.458,0-9.884,4.426-9.884,9.884v48.924c0,5.458,4.426,9.883,9.884,9.883h87.963v110.695h-22.731 c-5.459,0-9.884,4.426-9.884,9.884c0,5.458,4.425,9.884,9.884,9.884h65.23c5.458,0,9.884-4.426,9.884-9.884 C190.999,240.889,186.573,236.463,181.115,236.463z M60.536,76.845h175.928v29.156H60.536V76.845z"/><path d="M0,246.347c0,5.458,4.426,9.884,9.884,9.884s9.883-4.426,9.883-9.884v-55.348h61.772v55.348 c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.883-4.426,9.883-9.884V148.5c0-5.458-4.425-9.884-9.883-9.884H19.767V50.653 c0-5.458-4.425-9.884-9.883-9.884S0,45.195,0,50.653V246.347z M19.767,158.384h61.772v12.849H19.767V158.384z"/><path d="M195.693,246.347c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.884-4.426,9.884-9.884v-55.348h61.772v55.348 c0,5.458,4.425,9.884,9.883,9.884c5.458,0,9.884-4.426,9.884-9.884V50.653c0-5.458-4.426-9.884-9.884-9.884 c-5.458,0-9.883,4.426-9.883,9.884v87.963h-71.656c-5.458,0-9.884,4.426-9.884,9.884V246.347z M215.461,171.232v-12.849h61.772 v12.849H215.461z"/></svg>}
            label="Total Tables"
            value={isLoading ? '...' : stats.totalTables}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Status Tabs */}
        <div className="mb-4 overflow-x-auto scrollbar-hide">
          <TabGroup tabs={statusTabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" />
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search spaces by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 text-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 hover:text-gray-600"
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Capacity Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600 whitespace-nowrap">Capacity:</span>
              <div className="flex gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'small', label: '≤20' },
                  { id: 'medium', label: '21-50' },
                  { id: 'large', label: '50+' },
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setCapacityFilter(option.id as typeof capacityFilter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      capacityFilter === option.id
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600 whitespace-nowrap">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 bg-white"
              >
                <option value="name">Name</option>
                <option value="capacity">Capacity</option>
                <option value="tables">Tables</option>
                <option value="created">Created</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className={`p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors ${
                  sortOrder === 'desc' ? 'bg-orange-50 border-orange-200' : ''
                }`}
                title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              >
                <svg className={`w-4 h-4 text-gray-600 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                </svg>
              </button>
            </div>

            {/* Clear Filters */}
            {(searchQuery || capacityFilter !== 'all' || sortBy !== 'name' || sortOrder !== 'asc') && (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setCapacityFilter('all')
                  setSortBy('name')
                  setSortOrder('asc')
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset
              </button>
            )}
          </div>

          {/* Active Filters Summary */}
          {(searchQuery || activeTab !== 'all' || activeFloor !== 'all' || capacityFilter !== 'all') && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500">Active filters:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-lg">
                  Search: "{searchQuery}"
                  <button onClick={() => setSearchQuery('')} className="hover:text-orange-900">×</button>
                </span>
              )}
              {activeTab !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-lg">
                  Status: {activeTab}
                  <button onClick={() => setActiveTab('all')} className="hover:text-blue-900">×</button>
                </span>
              )}
              {activeFloor !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-lg">
                  Floor: {activeFloor}
                  <button onClick={() => setActiveFloor('all')} className="hover:text-purple-900">×</button>
                </span>
              )}
              {capacityFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-lg">
                  Capacity: {capacityFilter}
                  <button onClick={() => setCapacityFilter('all')} className="hover:text-green-900">×</button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Floor Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {floorTabs.map((floor) => (
            <button
              key={floor.id}
              onClick={() => setActiveFloor(floor.id)}
              className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                activeFloor === floor.id
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300 hover:text-orange-600'
              }`}
            >
              {floor.label}
            </button>
          ))}
        </div>

        {/* Spaces Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading spaces..." />
          </div>
        ) : filteredSpaces.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
            title="No Spaces Found"
            description="No spaces match your selected filters."
            actionLabel="Add Space"
            onAction={() => setShowModal(true)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSpaces.map((space) => (
              <div
                key={space.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all duration-300 overflow-hidden group"
              >
                {/* Header with gradient */}
                <div className={`p-5 bg-gradient-to-br ${getStatusGradient(space.status)}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{space.name}</h3>
                      <p className="text-white/80 text-sm">{space.floor}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white backdrop-blur-sm`}>
                      {space.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 space-y-4">
                  <p className="text-sm text-gray-600">{space.description || space.features.join(', ') || 'No description'}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-3 text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        <span className="text-xs font-medium text-gray-600">Capacity</span>
                      </div>
                      <p className="text-2xl font-bold text-orange-600">{space.capacity || 0}</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 297 297"><path d="M181.115,236.463h-22.731V125.768h87.963c5.458,0,9.884-4.425,9.884-9.883V66.961c0-5.458-4.426-9.884-9.884-9.884H50.653 c-5.458,0-9.884,4.426-9.884,9.884v48.924c0,5.458,4.426,9.883,9.884,9.883h87.963v110.695h-22.731 c-5.459,0-9.884,4.426-9.884,9.884c0,5.458,4.425,9.884,9.884,9.884h65.23c5.458,0,9.884-4.426,9.884-9.884 C190.999,240.889,186.573,236.463,181.115,236.463z M60.536,76.845h175.928v29.156H60.536V76.845z"/><path d="M0,246.347c0,5.458,4.426,9.884,9.884,9.884s9.883-4.426,9.883-9.884v-55.348h61.772v55.348 c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.883-4.426,9.883-9.884V148.5c0-5.458-4.425-9.884-9.883-9.884H19.767V50.653 c0-5.458-4.425-9.884-9.883-9.884S0,45.195,0,50.653V246.347z M19.767,158.384h61.772v12.849H19.767V158.384z"/><path d="M195.693,246.347c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.884-4.426,9.884-9.884v-55.348h61.772v55.348 c0,5.458,4.425,9.884,9.883,9.884c5.458,0,9.884-4.426,9.884-9.884V50.653c0-5.458-4.426-9.884-9.884-9.884 c-5.458,0-9.883,4.426-9.883,9.884v87.963h-71.656c-5.458,0-9.884,4.426-9.884,9.884V246.347z M215.461,171.232v-12.849h61.772 v12.849H215.461z"/></svg>
                        <span className="text-xs font-medium text-gray-600">Tables</span>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">{space.tables_count}</p>
                    </div>
                  </div>

                  {/* Features */}
                  <div>
                    <p className="text-xs font-bold text-gray-500 mb-2">FEATURES</p>
                    <div className="flex flex-wrap gap-1.5">
                      {space.features.map((feature, index) => (
                        <span key={index} className="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg font-medium">
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-4 gap-2 pt-3 border-t border-gray-100">
                    <ActionButton variant="primary" size="sm" fullWidth onClick={() => openEditModal(space)}>Edit</ActionButton>
                    <ActionButton 
                      variant="outline" 
                      size="sm" 
                      fullWidth 
                      onClick={() => navigate(`/dinedex/tables?space=${space.id}`)}
                    >
                      Tables
                    </ActionButton>
                    <ActionButton 
                      variant="outline" 
                      size="sm" 
                      fullWidth 
                      onClick={() => {
                        setSelectedSpaceForQR(space)
                        setShowQRModal(true)
                      }}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                      </svg>
                    </ActionButton>
                    <ActionButton 
                      variant="danger" 
                      size="sm" 
                      fullWidth 
                      onClick={() => handleDeleteSpace(space.id)}
                    >
                      Delete
                    </ActionButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Count */}
        {filteredSpaces.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Showing <span className="font-bold text-gray-900">{filteredSpaces.length}</span> of {spaces.length} spaces
          </div>
        )}

        {/* Add Space Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">Add New Space</h2>
                <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Space Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g., VIP Lounge" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea 
                    placeholder="Brief description of the space..." 
                    rows={2} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Capacity</label>
                    <input 
                      type="number" 
                      placeholder="0" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.capacity || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Floor</label>
                    <select
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.floor_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, floor_number: parseInt(e.target.value) }))}
                    >
                      <option value={0}>Ground Floor</option>
                      <option value={1}>First Floor</option>
                      <option value={2}>Second Floor</option>
                      <option value={-1}>Rooftop</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Features</label>
                  <input 
                    type="text" 
                    placeholder="AC, WiFi, TV (comma separated)" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    value={formData.features}
                    onChange={(e) => setFormData(prev => ({ ...prev, features: e.target.value }))}
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleCreateSpace}
                  disabled={isSubmitting || !formData.name}
                >
                  {isSubmitting ? 'Saving...' : 'Save Space'}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowModal(false)}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Edit Space Modal */}
        {showEditModal && editingSpace && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">Edit Space</h2>
                <button onClick={() => { setShowEditModal(false); setEditingSpace(null); resetForm(); }} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Space Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g., VIP Lounge" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea 
                    placeholder="Brief description of the space..." 
                    rows={2} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Capacity</label>
                    <input 
                      type="number" 
                      placeholder="0" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.capacity || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Floor</label>
                    <select
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.floor_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, floor_number: parseInt(e.target.value) }))}
                    >
                      <option value={0}>Ground Floor</option>
                      <option value={1}>First Floor</option>
                      <option value={2}>Second Floor</option>
                      <option value={-1}>Rooftop</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Features</label>
                  <input 
                    type="text" 
                    placeholder="AC, WiFi, TV (comma separated)" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    value={formData.features}
                    onChange={(e) => setFormData(prev => ({ ...prev, features: e.target.value }))}
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleUpdateSpace}
                  disabled={isSubmitting || !formData.name}
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => { setShowEditModal(false); setEditingSpace(null); resetForm(); }}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* QR Code Modal */}
        {showQRModal && selectedSpaceForQR && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">QR Menu Access</h2>
                <button 
                  onClick={() => { setShowQRModal(false); setSelectedSpaceForQR(null); }} 
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl mb-3">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 text-lg">{selectedSpaceForQR.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">Scan QR to access the menu</p>
                </div>

                {/* QR Code Placeholder */}
                <div className="flex items-center justify-center p-4 bg-gray-50 rounded-xl">
                  <div className="w-48 h-48 bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <svg className="w-16 h-16 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                      </svg>
                      <p className="text-xs text-gray-400 mt-2">QR Code</p>
                    </div>
                  </div>
                </div>

                {/* Menu Link */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <label className="block text-sm font-medium text-gray-600 mb-2">Customer Menu Link</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      readOnly 
                      value={`${window.location.origin}/dinedex/customer/entry?space=${selectedSpaceForQR.id}&spaceName=${encodeURIComponent(selectedSpaceForQR.name)}`}
                      className="flex-1 px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 truncate"
                    />
                    <button 
                      onClick={() => {
                        const link = `${window.location.origin}/dinedex/customer/entry?space=${selectedSpaceForQR.id}&spaceName=${encodeURIComponent(selectedSpaceForQR.name)}`
                        navigator.clipboard.writeText(link)
                        success('Link copied to clipboard!')
                      }}
                      className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all font-medium text-sm flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                      Copy
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-400 text-center">
                  Customers can scan this QR code or visit the link to access the menu directly for this space.
                </p>
              </div>

              <div className="p-5 border-t border-gray-100">
                <ActionButton 
                  variant="outline" 
                  size="lg" 
                  fullWidth 
                  onClick={() => { setShowQRModal(false); setSelectedSpaceForQR(null); }}
                >
                  Close
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TablesSpace
