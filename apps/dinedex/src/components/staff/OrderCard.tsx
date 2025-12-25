import { useMemo } from 'react'
import type { OrderWithDeliveryTracking } from '@/hooks/api/useDeliveryTracking'

interface OrderCardProps {
  order: OrderWithDeliveryTracking
  currentWaiterId?: string
  onPickUp?: (orderId: string) => void
  onDeliver?: (orderId: string) => void
  onRelease?: (orderId: string, reason?: string) => void
}

export function OrderCard({
  order,
  currentWaiterId,
  onPickUp,
  onDeliver,
  onRelease,
}: OrderCardProps) {
  const tracking = order.delivery_tracking
  const status = tracking?.status || 'ready_for_pickup'

  // Calculate time elapsed
  const timeElapsed = useMemo(() => {
    if (!tracking?.created_at) return 'Just now'
    
    const readyTime = new Date(tracking.created_at).getTime()
    const now = Date.now()
    const diffMs = now - readyTime
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    const diffHours = Math.floor(diffMins / 60)
    return `${diffHours} hr ago`
  }, [tracking?.created_at])

  // Determine priority
  const priority = useMemo(() => {
    if (!tracking?.created_at) return 'normal'
    
    const readyTime = new Date(tracking.created_at).getTime()
    const now = Date.now()
    const diffMins = Math.floor((now - readyTime) / 60000)
    
    if (diffMins >= 10) return 'critical'
    if (diffMins >= 5) return 'urgent'
    return 'normal'
  }, [tracking?.created_at])

  // Get priority badge color
  const priorityColor = useMemo(() => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-300'
      case 'urgent':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      default:
        return 'bg-green-100 text-green-700 border-green-300'
    }
  }, [priority])

  // Get status badge color
  const statusColor = useMemo(() => {
    switch (status) {
      case 'ready_for_pickup':
        return 'bg-green-100 text-green-700 border-green-300'
      case 'picked_up':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      case 'delivered':
        return 'bg-blue-100 text-blue-700 border-blue-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }, [status])

  // Check if order is assigned to current waiter
  const isMyOrder = tracking?.picked_up_by === currentWaiterId
  const canPickUp = status === 'ready_for_pickup' && onPickUp
  const canDeliver = status === 'picked_up' && isMyOrder && onDeliver
  const canRelease = status === 'picked_up' && isMyOrder && onRelease

  // Get table name
  const tableName = order.table 
    ? order.table.name || `Table ${order.table.table_number}`
    : order.order_type === 'delivery' ? 'Delivery' : 'Takeaway'

  // Get item count
  const itemCount = order.order_items?.length || 0

  return (
    <div
      className={`
        rounded-xl border-2 p-4 transition-all hover:shadow-lg
        bg-white border-gray-200
        ${priority === 'critical' 
          ? 'border-red-300 bg-red-50/50'
          : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg text-gray-900">
            {order.order_number}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${statusColor}`}>
            {status === 'ready_for_pickup' ? 'Ready' : status === 'picked_up' ? 'Picked' : 'Delivered'}
          </span>
        </div>
        {priority !== 'normal' && (
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${priorityColor}`}>
            {priority === 'critical' ? 'Critical' : 'Urgent'}
          </span>
        )}
      </div>

      {/* Table/Order Type */}
      <div className="flex items-center gap-2 text-sm mb-3 text-gray-600">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
        </svg>
        {tableName}
      </div>

      {/* Item Count */}
      <div className="flex items-center gap-2 text-sm mb-3 text-gray-600">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        {itemCount} {itemCount === 1 ? 'item' : 'items'}
      </div>

      {/* Time Elapsed */}
      <div className="flex items-center gap-2 text-xs mb-4 text-gray-500">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {timeElapsed}
      </div>

      {/* Assigned Waiter (if picked up) */}
      {status === 'picked_up' && tracking?.picked_up_by && !isMyOrder && (
        <div className="text-xs mb-4 text-gray-500">
          Assigned to waiter
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4">
        {canPickUp && (
          <button
            onClick={() => onPickUp(order.id)}
            className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Pick Up
          </button>
        )}
        {canDeliver && (
          <button
            onClick={() => onDeliver(order.id)}
            className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Delivered
          </button>
        )}
        {canRelease && (
          <button
            onClick={() => {
              const reason = prompt('Release reason (optional):')
              onRelease(order.id, reason || undefined)
            }}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Release
          </button>
        )}
      </div>
    </div>
  )
}

export default OrderCard

