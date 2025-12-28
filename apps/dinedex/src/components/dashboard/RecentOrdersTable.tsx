import { Link } from 'react-router-dom'

// Badge for order status (TailAdmin style)
interface StatusBadgeProps {
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled' | string
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const styles = {
    pending: 'bg-amber-50 text-amber-600',
    preparing: 'bg-blue-50 text-blue-600',
    ready: 'bg-emerald-50 text-emerald-600',
    completed: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-50 text-red-600',
  }

  const style = styles[status as keyof typeof styles] || styles.completed

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${style}`}>
      {status}
    </span>
  )
}

// Order interface
interface Order {
  id: string
  orderNumber?: string
  order_number?: string
  orderType?: string
  order_type?: string
  items?: any[]
  total?: number
  total_amount?: number
  status: string
}

interface RecentOrdersTableProps {
  orders: Order[]
  title?: string
  viewAllLink?: string
}

export const RecentOrdersTable = ({ 
  orders, 
  title = 'Recent Orders',
  viewAllLink = '/dinedex/orders'
}: RecentOrdersTableProps) => {
  const getOrderNumber = (order: Order) => {
    return order.orderNumber || order.order_number || order.id
  }

  const getOrderType = (order: Order) => {
    return order.orderType || order.order_type || 'order'
  }

  const getTotal = (order: Order) => {
    return order.total || order.total_amount || 0
  }

  const getItemsCount = (order: Order) => {
    return order.items?.length || 0
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            to={viewAllLink}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            View All
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="py-3 text-left text-sm font-medium text-gray-500">Order</th>
              <th className="py-3 text-left text-sm font-medium text-gray-500">Type</th>
              <th className="py-3 text-left text-sm font-medium text-gray-500">Items</th>
              <th className="py-3 text-left text-sm font-medium text-gray-500">Status</th>
              <th className="py-3 text-right text-sm font-medium text-gray-500">Amount</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr 
                key={order.id} 
                className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                      #{getOrderNumber(order)?.toString().replace('ORD-', '') || '0'}
                    </div>
                    <span className="font-medium text-gray-800 text-sm">{getOrderNumber(order)}</span>
                  </div>
                </td>
                <td className="py-4">
                  <span className="text-sm text-gray-600 capitalize">{getOrderType(order)}</span>
                </td>
                <td className="py-4">
                  <span className="text-sm text-gray-600">{getItemsCount(order)} items</span>
                </td>
                <td className="py-4">
                  <StatusBadge status={order.status} />
                </td>
                <td className="py-4 text-right">
                  <span className="font-bold text-gray-800">Rs. {Math.round(getTotal(order)).toLocaleString()}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <div className="py-8 text-center text-gray-500">
          No orders yet
        </div>
      )}
    </div>
  )
}

export default RecentOrdersTable
