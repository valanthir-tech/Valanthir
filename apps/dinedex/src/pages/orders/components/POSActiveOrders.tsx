/**
 * POS Active Orders Sidebar Component
 * Displays list of active orders with filtering
 */

import { XIcon, RefreshIcon, TableIcon, ClockIcon } from './POSIcons'
import type { OrderWithItems, OrderFilterType } from './POSTypes'
import { getTimeAgo } from './POSCartUtils'

interface POSActiveOrdersProps {
  activeOrders: OrderWithItems[]
  orderFilter: OrderFilterType
  setOrderFilter: (filter: OrderFilterType) => void
  isRefreshingOrders: boolean
  onRefresh: () => void
  onOrderClick: (order: OrderWithItems) => void
  isMobileSidebarOpen: boolean
  setIsMobileSidebarOpen: (open: boolean) => void
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
  preparing: 'bg-purple-100 text-purple-700 border-purple-200',
  ready: 'bg-green-100 text-green-700 border-green-200',
  served: 'bg-indigo-100 text-indigo-700 border-indigo-200',
}

export const POSActiveOrders = ({
  activeOrders,
  orderFilter,
  setOrderFilter,
  isRefreshingOrders,
  onRefresh,
  onOrderClick,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen,
}: POSActiveOrdersProps) => {
  // Filter orders based on selected filter
  const filteredOrders = activeOrders.filter((order) => {
    if (orderFilter === 'all') return true
    if (orderFilter === 'unpaid') return order.payment_status === 'unpaid'
    if (orderFilter === 'dine_in') return order.order_type === 'dine_in'
    if (orderFilter === 'takeaway') return order.order_type === 'takeaway'
    if (orderFilter === 'delivery') return order.order_type === 'delivery'
    return true
  })

  return (
    <div className={`fixed lg:static inset-y-0 right-0 w-80 bg-white border-l border-gray-200 flex flex-col z-50 lg:z-auto transform transition-transform duration-300 ease-in-out ${
      isMobileSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
    }`}>
      {/* Sidebar Header */}
      <div className="p-3 md:p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base md:text-lg font-bold text-gray-900">Active Orders</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <XIcon className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={onRefresh}
              disabled={isRefreshingOrders}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
              title="Refresh orders"
            >
              <RefreshIcon className={`w-4 h-4 text-gray-600 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex gap-1 flex-wrap">
          {(['all', 'unpaid', 'dine_in', 'takeaway', 'delivery'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setOrderFilter(filter)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                orderFilter === filter
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter === 'all' ? 'All' : filter === 'unpaid' ? 'Unpaid' : filter === 'dine_in' ? 'Dine In' : filter === 'takeaway' ? 'Takeaway' : 'Delivery'}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-8">
            <TableIcon className="w-12 h-12 mb-3 text-gray-300" />
            <p className="font-medium text-gray-500 text-sm">No active orders</p>
            <p className="text-xs text-gray-400">Orders will appear here</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const tableNumber = order.table?.table_number
            const orderTypeLabel = order.order_type === 'dine_in' ? 'Dine In' : order.order_type === 'takeaway' ? 'Takeaway' : 'Delivery'
            const customerName = order.customer?.name || 'Walk-in Customer'
            const staffName = order.staff?.display_name || 'Staff'

            return (
              <button
                key={order.id}
                onClick={() => onOrderClick(order)}
                className="w-full bg-white rounded-xl p-3 border border-gray-200 hover:border-orange-400 hover:shadow-md transition-all text-left"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-gray-900 text-sm">
                        {tableNumber ? `Table ${tableNumber}` : orderTypeLabel}
                      </span>
                      <span className="text-xs text-gray-500">#{order.order_number}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="truncate">{customerName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="truncate">Staff: {staffName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <ClockIcon className="w-3 h-3" />
                        <span>{getTimeAgo(order.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-xs text-gray-600">Total</span>
                  <span className="text-base md:text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {Number(order.total_amount).toLocaleString()}</span>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-100">
                  <span className="text-xs font-medium text-orange-600">Click to Checkout →</span>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

export default POSActiveOrders
