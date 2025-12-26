import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, StatsCard, TabGroup, EmptyState, Loader } from '@/components/ui'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useActivityLogs } from '@/hooks/api'

const ActivityLog = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { logs, isLoading, totalCount, fetchLogs, getEntityTypes } = useActivityLogs({ 
    restaurantId: currentRestaurant?.id || '' 
  })
  
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState('')
  const [entityTypes, setEntityTypes] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 20

  // Load entity types on mount
  useEffect(() => {
    const loadEntityTypes = async () => {
      const types = await getEntityTypes()
      setEntityTypes(types)
    }
    if (currentRestaurant?.id) {
      loadEntityTypes()
    }
  }, [currentRestaurant?.id, getEntityTypes])
  
  // Fetch logs when filters change
  useEffect(() => {
    fetchLogs({
      page: currentPage,
      limit: pageSize,
      entityType: filterType === 'all' ? undefined : filterType,
      startDate: dateFilter || undefined,
      endDate: dateFilter || undefined,
      searchQuery: searchQuery || undefined
    })
  }, [fetchLogs, currentPage, filterType, dateFilter, searchQuery])

  const activityTypes = ['all', ...entityTypes]

  const getTypeConfig = (type: string): { bg: string; color: string; gradient: string } => {
    const configs: Record<string, { bg: string; color: string; gradient: string }> = {
      'order': { bg: 'bg-blue-100', color: 'text-blue-700', gradient: 'from-blue-500 to-indigo-600' },
      'orders': { bg: 'bg-blue-100', color: 'text-blue-700', gradient: 'from-blue-500 to-indigo-600' },
      'payment': { bg: 'bg-green-100', color: 'text-green-700', gradient: 'from-green-500 to-emerald-600' },
      'payments': { bg: 'bg-green-100', color: 'text-green-700', gradient: 'from-green-500 to-emerald-600' },
      'menu': { bg: 'bg-purple-100', color: 'text-purple-700', gradient: 'from-purple-500 to-pink-600' },
      'menu_items': { bg: 'bg-purple-100', color: 'text-purple-700', gradient: 'from-purple-500 to-pink-600' },
      'inventory': { bg: 'bg-orange-100', color: 'text-orange-700', gradient: 'from-orange-500 to-red-600' },
      'user': { bg: 'bg-pink-100', color: 'text-pink-700', gradient: 'from-pink-500 to-rose-600' },
      'staff': { bg: 'bg-pink-100', color: 'text-pink-700', gradient: 'from-pink-500 to-rose-600' },
      'table': { bg: 'bg-cyan-100', color: 'text-cyan-700', gradient: 'from-cyan-500 to-teal-600' },
      'tables': { bg: 'bg-cyan-100', color: 'text-cyan-700', gradient: 'from-cyan-500 to-teal-600' },
      'system': { bg: 'bg-gray-100', color: 'text-gray-700', gradient: 'from-gray-500 to-gray-700' },
      'settings': { bg: 'bg-yellow-100', color: 'text-yellow-700', gradient: 'from-yellow-500 to-amber-600' },
      'restaurant': { bg: 'bg-yellow-100', color: 'text-yellow-700', gradient: 'from-yellow-500 to-amber-600' }
    }
    return configs[type.toLowerCase()] || { bg: 'bg-gray-100', color: 'text-gray-700', gradient: 'from-gray-500 to-gray-600' }
  }

  // Format activity for display
  const formatActivity = (log: typeof logs[0]) => {
    const date = new Date(log.created_at)
    return {
      id: log.id,
      date: date.toISOString().split('T')[0],
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      title: log.action.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      type: log.entity_type,
      description: log.metadata ? JSON.stringify(log.metadata).slice(0, 100) : `${log.action} on ${log.entity_type}`,
      performedBy: log.staff?.display_name || 'System'
    }
  }

  const formattedActivities = logs.map(formatActivity)

  const exportActivities = () => {
    toast.info('Exporting', 'Exporting activities as CSV...')
    // TODO: Implement actual CSV export
  }

  const tabs = activityTypes.map(type => ({
    id: type,
    label: type === 'all' 
      ? `All (${totalCount})` 
      : type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  }))

  // Get today's date for comparison
  const today = new Date().toISOString().split('T')[0]
  const todayActivities = formattedActivities.filter(a => a.date === today).length
  const systemActions = formattedActivities.filter(a => a.performedBy === 'System').length
  const totalPages = Math.ceil(totalCount / pageSize)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Activity Log"
          subtitle="Track all activities and changes in your restaurant"
          backLink="/dinedex/settings"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={exportActivities}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          >
            Export Log
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="Total Activities"
            value={isLoading ? '...' : totalCount}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Today"
            value={isLoading ? '...' : todayActivities}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>}
            label="Showing"
            value={isLoading ? '...' : formattedActivities.length}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
            label="System Actions"
            value={isLoading ? '...' : systemActions}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={filterType}
          onTabChange={setFilterType}
          theme="orange"
          className="mb-6"
        />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search activities..."
            className="flex-1 min-w-[200px]"
          />
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 bg-white"
            />
          </div>
          {(searchQuery || filterType !== 'all' || dateFilter) && (
            <button
              onClick={() => { setSearchQuery(''); setFilterType('all'); setDateFilter(''); }}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all"
            >
              Clear
            </button>
          )}
        </FilterBar>

        {/* Activities */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading activity logs..." />
          </div>
        ) : formattedActivities.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            title="No Activities Found"
            description="No activities match your current filters. Try adjusting your search criteria."
          />
        ) : (
          <div className="space-y-3">
            {formattedActivities.map((activity) => {
              const config = getTypeConfig(activity.type)
              return (
                <div
                  key={activity.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    {/* Type Icon */}
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center text-white flex-shrink-0`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-1">
                        <h3 className="font-bold text-gray-900">{activity.title}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.color}`}>
                          {activity.type.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {activity.date} at {activity.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {activity.performedBy}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Page <span className="font-semibold">{currentPage}</span> of{' '}
                <span className="font-semibold">{totalPages}</span> ({totalCount} total activities)
              </p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = i + 1
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                        currentPage === pageNum
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ActivityLog
