import { useMemo, useState } from 'react'
import { OrderCard } from './OrderCard'
import { Loader } from '@/components/ui'
import type { OrderWithDeliveryTracking } from '@/hooks/api/useDeliveryTracking'

interface ReadyOrdersGridProps {
  orders: OrderWithDeliveryTracking[]
  currentWaiterId?: string
  onPickUp?: (orderId: string) => void
  isLoading?: boolean
}

type SortOption = 'time' | 'priority' | 'table'
type FilterOption = 'all' | 'normal' | 'urgent' | 'critical'

export function ReadyOrdersGrid({
  orders,
  currentWaiterId,
  onPickUp,
  isLoading = false,
}: ReadyOrdersGridProps) {
  const [sortBy, setSortBy] = useState<SortOption>('time')
  const [filterBy, setFilterBy] = useState<FilterOption>('all')

  // Filter and sort orders
  const filteredAndSortedOrders = useMemo(() => {
    let filtered = [...orders]

    // Filter by priority
    if (filterBy !== 'all') {
      filtered = filtered.filter(order => {
        const tracking = order.delivery_tracking
        if (!tracking?.created_at) return filterBy === 'normal'
        
        const readyTime = new Date(tracking.created_at).getTime()
        const now = Date.now()
        const diffMins = Math.floor((now - readyTime) / 60000)
        
        if (filterBy === 'critical') return diffMins >= 10
        if (filterBy === 'urgent') return diffMins >= 5 && diffMins < 10
        return diffMins < 5
      })
    }

    // Sort orders
    filtered.sort((a, b) => {
      const trackingA = a.delivery_tracking
      const trackingB = b.delivery_tracking

      switch (sortBy) {
        case 'time':
          const timeA = trackingA?.created_at ? new Date(trackingA.created_at).getTime() : 0
          const timeB = trackingB?.created_at ? new Date(trackingB.created_at).getTime() : 0
          return timeA - timeB // Oldest first

        case 'priority':
          const priorityA = trackingA?.created_at 
            ? (() => {
                const diffMins = Math.floor((Date.now() - new Date(trackingA.created_at).getTime()) / 60000)
                if (diffMins >= 10) return 3 // critical
                if (diffMins >= 5) return 2 // urgent
                return 1 // normal
              })()
            : 1
          const priorityB = trackingB?.created_at
            ? (() => {
                const diffMins = Math.floor((Date.now() - new Date(trackingB.created_at).getTime()) / 60000)
                if (diffMins >= 10) return 3 // critical
                if (diffMins >= 5) return 2 // urgent
                return 1 // normal
              })()
            : 1
          return priorityB - priorityA // Higher priority first

        case 'table':
          const tableA = a.table?.table_number || 0
          const tableB = b.table?.table_number || 0
          return tableA - tableB

        default:
          return 0
      }
    })

    return filtered
  }, [orders, sortBy, filterBy])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader text="Loading ready orders..." color="gray" />
      </div>
    )
  }

  if (filteredAndSortedOrders.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-gray-100">
          <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-sm font-medium">No ready orders</p>
        <p className="text-xs mt-1">Orders will appear here when kitchen marks them as ready</p>
      </div>
    )
  }

  return (
    <div>
      {/* Filters and Sort */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Filter:
          </label>
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value as FilterOption)}
            className="px-3 py-1.5 rounded-lg border text-sm bg-white border-gray-300 text-gray-700"
          >
            <option value="all">All</option>
            <option value="normal">Normal</option>
            <option value="urgent">Urgent (5+ min)</option>
            <option value="critical">Critical (10+ min)</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Sort:
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-1.5 rounded-lg border text-sm bg-white border-gray-300 text-gray-700"
          >
            <option value="time">Time (Oldest First)</option>
            <option value="priority">Priority</option>
            <option value="table">Table Number</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredAndSortedOrders.length} order{filteredAndSortedOrders.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredAndSortedOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            currentWaiterId={currentWaiterId}
            onPickUp={onPickUp}
          />
        ))}
      </div>
    </div>
  )
}

export default ReadyOrdersGrid

