import { useMemo } from 'react'
import { OrderCard } from './OrderCard'
import { Loader } from '@/components/ui'
import type { OrderWithDeliveryTracking } from '@/hooks/api/useDeliveryTracking'

interface PickedOrdersGridProps {
  orders: OrderWithDeliveryTracking[]
  currentWaiterId?: string
  onDeliver?: (orderId: string) => void
  onRelease?: (orderId: string, reason?: string) => void
  isLoading?: boolean
}

export function PickedOrdersGrid({
  orders,
  currentWaiterId,
  onDeliver,
  onRelease,
  isLoading = false,
}: PickedOrdersGridProps) {
  // Separate my orders from others
  const { myOrders, otherOrders } = useMemo(() => {
    const my: OrderWithDeliveryTracking[] = []
    const other: OrderWithDeliveryTracking[] = []

    orders.forEach(order => {
      if (order.delivery_tracking?.picked_up_by === currentWaiterId) {
        my.push(order)
      } else {
        other.push(order)
      }
    })

    // Sort by pickup time (most recent first)
    my.sort((a, b) => {
      const timeA = a.delivery_tracking?.picked_up_at 
        ? new Date(a.delivery_tracking.picked_up_at).getTime() 
        : 0
      const timeB = b.delivery_tracking?.picked_up_at 
        ? new Date(b.delivery_tracking.picked_up_at).getTime() 
        : 0
      return timeB - timeA
    })

    other.sort((a, b) => {
      const timeA = a.delivery_tracking?.picked_up_at 
        ? new Date(a.delivery_tracking.picked_up_at).getTime() 
        : 0
      const timeB = b.delivery_tracking?.picked_up_at 
        ? new Date(b.delivery_tracking.picked_up_at).getTime() 
        : 0
      return timeB - timeA
    })

    return { myOrders: my, otherOrders: other }
  }, [orders, currentWaiterId])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader text="Loading picked orders..." color="gray" />
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-gray-100">
          <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-sm font-medium">No picked orders</p>
        <p className="text-xs mt-1">Orders will appear here when waiters pick them up</p>
      </div>
    )
  }

  return (
    <div>
      {/* My Orders Section */}
      {myOrders.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">
            My Orders ({myOrders.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {myOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                currentWaiterId={currentWaiterId}
                onDeliver={onDeliver}
                onRelease={onRelease}
              />
            ))}
          </div>
        </div>
      )}

      {/* Other Waiters' Orders Section */}
      {otherOrders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900">
            Other Waiters' Orders ({otherOrders.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {otherOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                currentWaiterId={currentWaiterId}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PickedOrdersGrid

