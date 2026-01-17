import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, TabGroup, EmptyState, Loader } from '@/components/ui'
import { MetricCard } from '@/components/dashboard'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useTrash } from '@/hooks/api'
import { Loader2, AlertTriangle, RotateCcw, Trash2 } from 'lucide-react'

interface OrphanedRecord {
  id: string
  table_number?: number
  name?: string | null
  [key: string]: any
}

const Trash = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const {
    items,
    isLoading,
    restoreItem,
    permanentlyDelete,
    getCountByTable,
    getExpiringSoon,
    calculateDaysRemaining,
    fetchOrphanedRecords,
    restoreOrphanedRecord,
    deleteOrphanedRecord
  } = useTrash({ restaurantId: currentRestaurant?.id || '' })

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('All')
  const [tableNames, setTableNames] = useState<string[]>([])
  const [orphanedRecords, setOrphanedRecords] = useState<OrphanedRecord[]>([])
  const [loadingOrphaned, setLoadingOrphaned] = useState(false)
  const [processingOrphan, setProcessingOrphan] = useState<string | null>(null)

  // Get unique table names for filtering
  useEffect(() => {
    const uniqueNames = [...new Set(items.map(item => item.table_name))]
    setTableNames(uniqueNames)
  }, [items])

  // Fetch orphaned records on mount
  useEffect(() => {
    const loadOrphaned = async () => {
      setLoadingOrphaned(true)
      const records = await fetchOrphanedRecords()
      setOrphanedRecords(records)
      setLoadingOrphaned(false)
    }
    if (currentRestaurant?.id) {
      loadOrphaned()
    }
  }, [currentRestaurant?.id, fetchOrphanedRecords])

  const filters = ['All', ...tableNames]

  // Format table name for display
  const formatTableName = (tableName: string) => {
    return tableName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
  }

  const filteredItems = items.filter(item => {
    const particular = item.record_ids?.join(', ') || item.table_name
    const matchesSearch = particular.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.table_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = selectedFilter === 'All' || item.table_name === selectedFilter
    return matchesSearch && matchesFilter
  })

  const getTypeColor = (type: string) => {
    const typeMap: Record<string, string> = {
      'invoices': 'bg-red-100 text-red-700 border-red-200',
      'orders': 'bg-orange-100 text-orange-700 border-orange-200',
      'menu_items': 'bg-blue-100 text-blue-700 border-blue-200',
      'customers': 'bg-green-100 text-green-700 border-green-200',
      'staff': 'bg-purple-100 text-purple-700 border-purple-200',
      'inventory_items': 'bg-yellow-100 text-yellow-700 border-yellow-200'
    }
    return typeMap[type.toLowerCase()] || 'bg-gray-100 text-gray-700'
  }

  const getCountdownColor = (days: number) => {
    if (days <= 3) return 'text-red-600 bg-red-50 border-red-200'
    if (days <= 7) return 'text-orange-600 bg-orange-50 border-orange-200'
    return 'text-gray-600 bg-gray-50 border-gray-200'
  }

  const handleRestore = async (item: typeof items[0]) => {
    toast.info('Restoring Item', `Restoring ${item.table_name} record...`)
    const success = await restoreItem(item.id)
    if (success) {
      toast.success('Item Restored', 'Item has been restored successfully')
    } else {
      toast.error('Restore Failed', 'Failed to restore item')
    }
  }

  const handleDelete = async (item: typeof items[0]) => {
    if (confirm(`Permanently delete this ${item.table_name} record? This action cannot be undone.`)) {
      const success = await permanentlyDelete(item.id)
      if (success) {
        toast.success('Item Deleted', 'Item has been permanently deleted')
      } else {
        toast.error('Delete Failed', 'Failed to delete item')
      }
    }
  }

  // Handle restore orphaned record
  const handleRestoreOrphaned = async (record: OrphanedRecord) => {
    setProcessingOrphan(record.id)
    try {
      const success = await restoreOrphanedRecord('tables', record.id)
      if (success) {
        toast.success('Table Restored', `Table ${record.table_number || record.id.slice(0, 8)} has been restored`)
        // Remove from local state
        setOrphanedRecords(prev => prev.filter(r => r.id !== record.id))
      } else {
        toast.error('Restore Failed', 'Failed to restore table')
      }
    } catch (err) {
      toast.error('Restore Failed', 'Failed to restore table')
    } finally {
      setProcessingOrphan(null)
    }
  }

  // Handle permanently delete orphaned record
  const handleDeleteOrphaned = async (record: OrphanedRecord) => {
    if (confirm(`Permanently delete Table ${record.table_number || record.id.slice(0, 8)}? This action cannot be undone.`)) {
      setProcessingOrphan(record.id)
      try {
        const success = await deleteOrphanedRecord('tables', record.id)
        if (success) {
          toast.success('Table Deleted', `Table ${record.table_number || record.id.slice(0, 8)} has been permanently deleted`)
          // Remove from local state
          setOrphanedRecords(prev => prev.filter(r => r.id !== record.id))
        } else {
          toast.error('Delete Failed', 'Failed to delete table')
        }
      } catch (err) {
        toast.error('Delete Failed', 'Failed to delete table')
      } finally {
        setProcessingOrphan(null)
      }
    }
  }

  const tabs = filters.map(filter => ({
    id: filter,
    label: filter === 'All'
      ? `All (${items.length})`
      : `${formatTableName(filter)} (${getCountByTable(filter)})`
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Trash"
          subtitle="View and restore deleted items before they are permanently removed"
          backLink="/settings"
        />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}
            label="Items in Trash"
            value={isLoading ? '...' : items.length}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Expiring Soon"
            value={isLoading ? '...' : getExpiringSoon()}
            trend="Deleting in 3 days"
            trendType="down"
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Record Types"
            value={isLoading ? '...' : tableNames.length}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="Total Records"
            value={isLoading ? '...' : items.reduce((sum, i) => sum + i.record_ids.length, 0)}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
        </div>

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={selectedFilter}
          onTabChange={setSelectedFilter}
          theme="orange"
          className="mb-6"
        />

        {/* Search */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search deleted items..."
            className="w-full md:w-64"
          />
        </FilterBar>

        {/* Trash Items */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading trash items..." />
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}
            title="Trash is Empty"
            description="No deleted items found. Items you delete will appear here before permanent deletion."
          />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Item</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Records</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Deleted At</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Countdown</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredItems.map((item) => {
                    const daysRemaining = calculateDaysRemaining(item.expires_at)
                    return (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-bold text-gray-900">{formatTableName(item.table_name)}</span>
                          <p className="text-xs text-gray-500 mt-0.5">ID: {item.id.slice(0, 8)}...</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getTypeColor(item.table_name)}`}>
                            {formatTableName(item.table_name)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold text-gray-900">{item.record_ids.length}</span>
                          <span className="text-gray-500 text-sm"> records</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {item.created_at ? new Date(item.created_at).toLocaleString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-lg text-sm font-bold border ${getCountdownColor(daysRemaining)}`}>
                            {daysRemaining} days left
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                            pending
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleRestore(item)}
                              className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-semibold hover:bg-green-200 transition-all flex items-center gap-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              Restore
                            </button>
                            <button
                              onClick={() => handleDelete(item)}
                              className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-200 transition-all flex items-center gap-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orphaned Records Section */}
        {orphanedRecords.length > 0 && (
          <div className="mt-8">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-bold text-amber-900 mb-1">Orphaned Records Found</h3>
                  <p className="text-sm text-amber-800">
                    These records were soft-deleted but not properly moved to trash. This can happen with older deletions.
                    You can restore them to make them active again, or permanently delete them.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-amber-50">
                <h3 className="font-bold text-gray-900">Orphaned Tables ({orphanedRecords.length})</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {orphanedRecords.map((record) => (
                  <div key={record.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <span className="font-bold text-gray-900">
                        Table {record.table_number || 'Unknown'}
                      </span>
                      <p className="text-xs text-gray-500 mt-0.5">ID: {record.id.slice(0, 8)}...</p>
                      {record.capacity && (
                        <p className="text-xs text-gray-500">Capacity: {record.capacity} seats</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRestoreOrphaned(record)}
                        disabled={processingOrphan === record.id}
                        className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-semibold hover:bg-green-200 transition-all flex items-center gap-1 disabled:opacity-50"
                      >
                        {processingOrphan === record.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RotateCcw className="w-4 h-4" />
                        )}
                        Restore
                      </button>
                      <button
                        onClick={() => handleDeleteOrphaned(record)}
                        disabled={processingOrphan === record.id}
                        className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-200 transition-all flex items-center gap-1 disabled:opacity-50"
                      >
                        {processingOrphan === record.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-blue-900 mb-1">About Trash Retention</h3>
              <p className="text-sm text-blue-800">
                Deleted items are kept in trash for 15 days before being permanently deleted.
                Items with 3 days or less are highlighted in red. You can restore any item before the countdown expires.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Trash
