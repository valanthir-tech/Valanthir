import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  PageHeader, 
  StatsCard, 
  TabGroup, 
  ActionButton, 
  EmptyState,
  CustomSelect,
  Loader,
  Badge,
  Button
} from '@/components/ui'
import { FilterBar, FilterSelect } from '@/components/ui/FilterBar'
import { useTables } from '@/hooks/api/useTables'
import { useTableSessions } from '@/hooks/api/useTableSessions'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useToast } from '@/contexts/ToastContext'
import { TableSessionModal } from './components/TableSessionModal'
import type { TableStatus } from '@/lib/database.types'

const Tables = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const currentUser = useCurrentUser()
  const restaurantId = currentRestaurant?.id || ''

  const { 
    tables: rawTables, 
    spaces,
    isLoading, 
    error,
    fetchTables,
    fetchSpaces,
    updateTableStatus,
    createTable,
    updateTable,
    deleteTable,
    checkTableNumberExists,
    getTableStats
  } = useTables({ 
    restaurantId,
    autoFetch: false 
  })

  const {
    getActiveSession,
    closeTableSession,
    isLoading: sessionLoading
  } = useTableSessions({
    restaurantId
  })

  const [selectedFloor, setSelectedFloor] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<string>('tables')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingTable, setEditingTable] = useState<any>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSessionModal, setShowSessionModal] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [selectedTableForSession, setSelectedTableForSession] = useState<any>(null)
  const [tableSessions, setTableSessions] = useState<Record<string, string | null>>({})
  const [formData, setFormData] = useState({
    table_number: '',
    capacity: 2,
    space_id: '',
    status: 'available' as TableStatus
  })

  // Fetch tables on mount
  useEffect(() => {
    if (restaurantId) {
      fetchTables()
      fetchSpaces()
    }
  }, [restaurantId, fetchTables, fetchSpaces])

  // Fetch active sessions for occupied tables
  useEffect(() => {
    if (!restaurantId || !getActiveSession) return

    const fetchSessions = async () => {
      const sessions: Record<string, string | null> = {}
      const occupiedTables = rawTables.filter(t => t.status === 'occupied')
      
      for (const table of occupiedTables) {
        try {
          const sessionId = await getActiveSession(table.id)
          sessions[table.id] = sessionId
        } catch (error) {
          console.error(`Error fetching session for table ${table.id}:`, error)
        }
      }
      
      setTableSessions(sessions)
    }

    if (rawTables.length > 0) {
      fetchSessions()
    }
  }, [restaurantId, rawTables, getActiveSession])

  // Transform tables for display
  const tables = useMemo(() => {
    return rawTables.map(table => ({
      ...table,
      floor: table.space?.name || 'Unassigned',
      number: table.table_number,
      qrCode: table.qr_code_token || table.id.slice(0, 8)
    }))
  }, [rawTables])

  // Get unique floors from spaces
  const floors = useMemo(() => {
    const uniqueFloors = spaces.map(s => s.name)
    if (tables.some(t => !t.space_id)) {
      uniqueFloors.push('Unassigned')
    }
    return uniqueFloors.filter(Boolean)
  }, [spaces, tables])
  
  const filteredTables = tables.filter((table) => {
    const tableFloor = table.floor || 'Unassigned'
    const floorMatch = selectedFloor === 'all' || tableFloor === selectedFloor
    const statusMatch = selectedStatus === 'all' || table.status === selectedStatus
    return floorMatch && statusMatch
  })

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'available': return 'from-green-500 to-emerald-600'
      case 'occupied': return 'from-red-500 to-rose-600'
      case 'reserved': return 'from-blue-500 to-indigo-600'
      case 'cleaning': return 'from-yellow-500 to-amber-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200'
      case 'occupied': return 'bg-red-100 text-red-700 border-red-200'
      case 'reserved': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'cleaning': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const stats = getTableStats()

  const handleStatusChange = async (tableId: string, newStatus: TableStatus) => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('tables', 'update_status')) {
        toast.error('You don\'t have permission to update table status')
        return
      }
    }

    const success = await updateTableStatus(tableId, newStatus)
    if (success) {
      toast.success(`Table status updated to ${newStatus}`)
    } else {
      toast.error('Failed to update table status')
    }
  }

  const handleCreateTable = async () => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('tables', 'create')) {
        toast.error('You don\'t have permission to create tables')
        return
      }
    }

    if (!formData.table_number) {
      toast.error('Table number is required')
      return
    }

    setIsSubmitting(true)
    try {
      const tableNumber = parseInt(formData.table_number, 10)
      if (isNaN(tableNumber)) {
        toast.error('Table number must be a valid number')
        setIsSubmitting(false)
        return
      }

      // Check if table number already exists
      const exists = await checkTableNumberExists(tableNumber)
      if (exists) {
        toast.error(`Table number ${tableNumber} already exists. Please use a different table number.`)
        setIsSubmitting(false)
        return
      }

      const result = await createTable({
        table_number: tableNumber,
        capacity: formData.capacity,
        space_id: formData.space_id || null,
        status: formData.status
      })

      if (result) {
        toast.success('Table created successfully')
        setShowAddModal(false)
        resetForm()
      }
    } catch (err: any) {
      // Show specific error message (e.g., duplicate table number)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create table'
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUpdateTable = async () => {
    if (!editingTable) return

    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('tables', 'edit')) {
        toast.error('You don\'t have permission to update tables')
        return
      }
    }

    setIsSubmitting(true)
    try {
      const tableNumber = parseInt(formData.table_number, 10)
      if (isNaN(tableNumber)) {
        toast.error('Table number must be a valid number')
        setIsSubmitting(false)
        return
      }

      // Check if table number already exists (excluding current table)
      const exists = await checkTableNumberExists(tableNumber, editingTable.id)
      if (exists) {
        toast.error(`Table number ${tableNumber} already exists. Please use a different table number.`)
        setIsSubmitting(false)
        return
      }

      const result = await updateTable(editingTable.id, {
        table_number: tableNumber,
        capacity: formData.capacity,
        space_id: formData.space_id || null,
        status: formData.status
      })

      if (result) {
        toast.success('Table updated successfully')
        setShowEditModal(false)
        setEditingTable(null)
        resetForm()
      }
    } catch (err: any) {
      // Show specific error message (e.g., duplicate table number)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update table'
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteTable = async (tableId: string) => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('tables', 'delete')) {
        toast.error('You don\'t have permission to delete tables')
        return
      }
    }

    if (!confirm('Are you sure you want to delete this table?')) return

    const success = await deleteTable(tableId)
    if (success) {
      toast.success('Table deleted successfully')
    } else {
      toast.error('Failed to delete table')
    }
  }

  const openEditModal = (table: any) => {
    setEditingTable(table)
    setFormData({
      table_number: table.table_number || '',
      capacity: table.capacity || 2,
      space_id: table.space_id || '',
      status: table.status || 'available'
    })
    setShowEditModal(true)
  }

  const resetForm = () => {
    setFormData({
      table_number: '',
      capacity: 2,
      space_id: '',
      status: 'available'
    })
  }

  const tabs = [
    { id: 'orders', label: 'Orders' },
    { id: 'tables', label: 'Tables' },
    { id: 'kot', label: 'KOT' }
  ]

  const floorOptions = [
    { value: 'all', label: 'All Floors' },
    ...floors.map(f => ({ value: f, label: f }))
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'cleaning', label: 'Cleaning' }
  ]

  const handleTabChange = (tabId: string) => {
    if (tabId === 'orders') {
      navigate('/dinedex/orders')
    } else if (tabId === 'kot') {
      navigate('/dinedex/kot')
    } else {
      setActiveTab(tabId)
    }
  }

  const handleViewSession = async (table: any) => {
    const sessionId = tableSessions[table.id]
    if (sessionId) {
      setSelectedSessionId(sessionId)
      setSelectedTableForSession(table)
      setShowSessionModal(true)
    } else {
      // Try to fetch session
      try {
        const fetchedSessionId = await getActiveSession(table.id)
        if (fetchedSessionId) {
          setTableSessions(prev => ({ ...prev, [table.id]: fetchedSessionId }))
          setSelectedSessionId(fetchedSessionId)
          setSelectedTableForSession(table)
          setShowSessionModal(true)
        } else {
          toast.warning('No active session', 'This table does not have an active session')
        }
      } catch (error) {
        toast.error('Failed to load session', error instanceof Error ? error.message : 'Unknown error')
      }
    }
  }

  const handleCloseSession = async (sessionId: string) => {
    const result = await closeTableSession(sessionId)
    if (result.success) {
      // Update table sessions state
      if (selectedTableForSession) {
        setTableSessions(prev => ({ ...prev, [selectedTableForSession.id]: null }))
      }
      // Refresh tables
      await fetchTables()
    } else {
      throw new Error(result.error || 'Failed to close session')
    }
  }

  const handleSessionClosed = () => {
    // Refresh sessions
    const fetchSessions = async () => {
      const sessions: Record<string, string | null> = {}
      const occupiedTables = rawTables.filter(t => t.status === 'occupied')
      
      for (const table of occupiedTables) {
        try {
          const sessionId = await getActiveSession(table.id)
          sessions[table.id] = sessionId
        } catch (error) {
          console.error(`Error fetching session for table ${table.id}:`, error)
        }
      }
      
      setTableSessions(sessions)
    }
    fetchSessions()
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-500 mb-4">{error}</p>
          <ActionButton variant="primary" onClick={() => fetchTables()}>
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
          title="Table Management"
          subtitle="Manage restaurant tables and seating"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowAddModal(true)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Add Table
          </ActionButton>
        </PageHeader>

        {/* Tabs with POS Button */}
        <div className="flex items-center justify-between mb-6">
          <TabGroup
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            theme="orange"
            className="flex-1"
          />
          <ActionButton
            variant="outline"
            size="md"
            onClick={() => navigate('/dinedex/pos')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            }
            className="ml-4"
          >
            POS
          </ActionButton>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            }
            label="Total Tables"
            value={isLoading ? '...' : stats.total}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Available"
            value={isLoading ? '...' : stats.available}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Occupied"
            value={isLoading ? '...' : stats.occupied}
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
            label="Reserved"
            value={isLoading ? '...' : stats.reserved}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            }
            label="Cleaning"
            value={isLoading ? '...' : stats.cleaning}
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
            className="col-span-2 md:col-span-1"
          />
        </div>

        {/* Filter Bar */}
        <FilterBar className="mb-6">
          <FilterSelect
            label="Floor:"
            value={selectedFloor}
            onChange={setSelectedFloor}
            options={floorOptions}
          />
          <FilterSelect
            label="Status:"
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={statusOptions}
          />
          <div className="ml-auto text-sm text-gray-600">
            Showing <span className="font-bold text-gray-900">{filteredTables.length}</span> of {tables.length} tables
          </div>
        </FilterBar>

        {/* Tables Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading tables..." />
          </div>
        ) : filteredTables.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="currentColor" viewBox="0 0 297 297"><path d="M181.115,236.463h-22.731V125.768h87.963c5.458,0,9.884-4.425,9.884-9.883V66.961c0-5.458-4.426-9.884-9.884-9.884H50.653 c-5.458,0-9.884,4.426-9.884,9.884v48.924c0,5.458,4.426,9.883,9.884,9.883h87.963v110.695h-22.731 c-5.459,0-9.884,4.426-9.884,9.884c0,5.458,4.425,9.884,9.884,9.884h65.23c5.458,0,9.884-4.426,9.884-9.884 C190.999,240.889,186.573,236.463,181.115,236.463z M60.536,76.845h175.928v29.156H60.536V76.845z"/><path d="M0,246.347c0,5.458,4.426,9.884,9.884,9.884s9.883-4.426,9.883-9.884v-55.348h61.772v55.348 c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.883-4.426,9.883-9.884V148.5c0-5.458-4.425-9.884-9.883-9.884H19.767V50.653 c0-5.458-4.425-9.884-9.883-9.884S0,45.195,0,50.653V246.347z M19.767,158.384h61.772v12.849H19.767V158.384z"/><path d="M195.693,246.347c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.884-4.426,9.884-9.884v-55.348h61.772v55.348 c0,5.458,4.425,9.884,9.883,9.884c5.458,0,9.884-4.426,9.884-9.884V50.653c0-5.458-4.426-9.884-9.884-9.884 c-5.458,0-9.883,4.426-9.883,9.884v87.963h-71.656c-5.458,0-9.884,4.426-9.884,9.884V246.347z M215.461,171.232v-12.849h61.772 v12.849H215.461z"/></svg>}
            title="No Tables Found"
            description="No tables match your current filters. Try adjusting the filters above."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredTables.map((table) => (
              <div 
                key={table.id} 
                className="bg-white rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden group"
              >
                {/* Table Info - Simple Design */}
                <div className="p-4">
                  {/* Header with Table Number and Status */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg mb-1">
                        Table {table.table_number || table.id?.slice(0, 4)}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>{table.capacity} seats</span>
                      </div>
                    </div>
                    
                    {/* Edit/Delete Buttons - visible on hover */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEditModal(table)}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                        title="Edit Table"
                      >
                        <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteTable(table.id)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete Table"
                      >
                        <svg className="w-3.5 h-3.5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Status Badge - Prominent */}
                  <div className="mb-3">
                    <span className={`inline-block px-3 py-1.5 rounded-lg text-xs font-bold border-2 ${getStatusBadge(table.status)}`}>
                      {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                    </span>
                  </div>

                  {/* Space Info */}
                  {spaces.find(s => s.id === table.space_id) && (
                    <div className="text-xs text-gray-500 mb-3">
                      {spaces.find(s => s.id === table.space_id)?.name}
                    </div>
                  )}

                  {/* QR Code */}
                  <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    <span className="font-mono">{table.qr_code_token || table.id?.slice(0, 8)}</span>
                  </div>

                  {/* Session Info for Occupied Tables */}
                  {table.status === 'occupied' && tableSessions[table.id] && (
                    <div className="mb-3">
                      <Badge variant="info" size="sm" className="mb-2">
                        Active Session
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        fullWidth
                        onClick={() => handleViewSession(table)}
                      >
                        View Session
                      </Button>
                    </div>
                  )}

                  {/* Action Button */}
                  {table.status === 'available' && (
                    <ActionButton 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      onClick={() => handleStatusChange(table.id, 'reserved')}
                    >
                      Reserve
                    </ActionButton>
                  )}
                  {table.status === 'occupied' && (
                    <>
                      {tableSessions[table.id] && (
                        <ActionButton 
                          variant="outline" 
                          size="sm" 
                          fullWidth
                          className="!border-green-500 !text-green-700 hover:!bg-green-50 mb-2"
                          onClick={() => handleStatusChange(table.id, 'cleaning')}
                        >
                          Clear Table
                        </ActionButton>
                      )}
                      {!tableSessions[table.id] && (
                        <ActionButton 
                          variant="outline" 
                          size="sm" 
                          fullWidth
                          className="!border-green-500 !text-green-700 hover:!bg-green-50"
                          onClick={() => handleStatusChange(table.id, 'cleaning')}
                        >
                          Clear Table
                        </ActionButton>
                      )}
                    </>
                  )}
                  {table.status === 'reserved' && (
                    <ActionButton 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      className="!border-blue-500 !text-blue-700 hover:!bg-blue-50"
                      onClick={() => handleStatusChange(table.id, 'occupied')}
                    >
                      Seat Guest
                    </ActionButton>
                  )}
                  {table.status === 'cleaning' && (
                    <ActionButton 
                      variant="primary" 
                      size="sm" 
                      fullWidth
                      className="!from-yellow-500 !to-amber-600"
                      onClick={() => handleStatusChange(table.id, 'available')}
                    >
                      Mark Ready
                    </ActionButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 safe-area-inset">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md mx-auto my-auto max-h-[calc(100vh-1rem)] sm:max-h-[90vh] flex flex-col">
            <div className="p-3 sm:p-4 md:p-5 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Add New Table</h2>
                <button 
                onClick={() => {
                  setShowAddModal(false)
                  resetForm()
                }}
                disabled={isSubmitting}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
                >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

            <form onSubmit={(e) => { e.preventDefault(); handleCreateTable(); }} className="p-3 sm:p-4 md:p-5 space-y-3 sm:space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">Table Number *</label>
                <input
                  type="text"
                  value={formData.table_number}
                  onChange={(e) => setFormData({ ...formData, table_number: e.target.value })}
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 disabled:opacity-50"
                  placeholder="e.g., T1, 01, A1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">Capacity *</label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 2 })}
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 disabled:opacity-50"
                  placeholder="Number of seats"
                  min="1"
                  max="20"
                  required
                />
              </div>

              <div>
                <CustomSelect
                  label="Space/Area"
                  value={formData.space_id}
                  onChange={(value) => setFormData({ ...formData, space_id: value })}
                  options={[
                    { value: '', label: 'Select a space' },
                    ...spaces.map((space) => ({ value: space.id, label: space.name }))
                  ]}
                  placeholder="Select a space"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>

              <div>
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(value) => setFormData({ ...formData, status: value as TableStatus })}
                  options={[
                    { value: 'available', label: 'Available' },
                    { value: 'occupied', label: 'Occupied' },
                    { value: 'reserved', label: 'Reserved' },
                    { value: 'cleaning', label: 'Cleaning' }
                  ]}
                  placeholder="Select status"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>
            </form>

            <div className="p-3 sm:p-4 md:p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-2 sm:gap-3 flex-shrink-0">
                <ActionButton 
                  variant="primary" 
                size="md" 
                  fullWidth
                onClick={handleCreateTable}
                  disabled={isSubmitting || !formData.table_number}
                >
                  {isSubmitting ? 'Creating...' : 'Create Table'}
                </ActionButton>
              <ActionButton 
                variant="outline" 
                size="md" 
                fullWidth 
                className="sm:w-auto"
                onClick={() => {
                  setShowAddModal(false)
                  resetForm()
                }}
              >
                Cancel
              </ActionButton>
              </div>
          </div>
        </div>
      )}

      {/* Edit Table Modal */}
      {showEditModal && editingTable && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 safe-area-inset">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md mx-auto my-auto max-h-[calc(100vh-1rem)] sm:max-h-[90vh] flex flex-col">
            <div className="p-3 sm:p-4 md:p-5 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Edit Table</h2>
                <button 
                onClick={() => {
                  setShowEditModal(false)
                  setEditingTable(null)
                  resetForm()
                }}
                disabled={isSubmitting}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
                >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

            <form onSubmit={(e) => { e.preventDefault(); handleUpdateTable(); }} className="p-3 sm:p-4 md:p-5 space-y-3 sm:space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">Table Number *</label>
                <input
                  type="text"
                  value={formData.table_number}
                  onChange={(e) => setFormData({ ...formData, table_number: e.target.value })}
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 disabled:opacity-50"
                  placeholder="e.g., T1, 01, A1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">Capacity *</label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 2 })}
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 disabled:opacity-50"
                  placeholder="Number of seats"
                  min="1"
                  max="20"
                  required
                />
              </div>

              <div>
                <CustomSelect
                  label="Space/Area"
                  value={formData.space_id}
                  onChange={(value) => setFormData({ ...formData, space_id: value })}
                  options={[
                    { value: '', label: 'Select a space' },
                    ...spaces.map((space) => ({ value: space.id, label: space.name }))
                  ]}
                  placeholder="Select a space"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>

              <div>
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(value) => setFormData({ ...formData, status: value as TableStatus })}
                  options={[
                    { value: 'available', label: 'Available' },
                    { value: 'occupied', label: 'Occupied' },
                    { value: 'reserved', label: 'Reserved' },
                    { value: 'cleaning', label: 'Cleaning' }
                  ]}
                  placeholder="Select status"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>
            </form>

            <div className="p-3 sm:p-4 md:p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-2 sm:gap-3 flex-shrink-0">
                <ActionButton 
                  variant="primary" 
                size="md" 
                  fullWidth
                onClick={handleUpdateTable}
                  disabled={isSubmitting || !formData.table_number}
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </ActionButton>
              <ActionButton 
                variant="outline" 
                size="md" 
                fullWidth 
                className="sm:w-auto"
                onClick={() => {
                  setShowEditModal(false)
                  setEditingTable(null)
                  resetForm()
                }}
              >
                Cancel
              </ActionButton>
              </div>
          </div>
        </div>
      )}

      {/* Table Session Modal */}
      <TableSessionModal
        isOpen={showSessionModal}
        onClose={() => {
          setShowSessionModal(false)
          setSelectedSessionId(null)
          setSelectedTableForSession(null)
        }}
        sessionId={selectedSessionId}
        tableId={selectedTableForSession?.id || null}
        tableNumber={selectedTableForSession?.table_number || null}
        onSessionClosed={handleSessionClosed}
        onCloseSession={handleCloseSession}
      />
    </div>
  )
}

export default Tables
