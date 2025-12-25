import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { useOrders } from '@/hooks/api/useOrders'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { OrderStatus, PaymentMethod, Json } from '@/lib/database.types'

// Map database status to UI status
type DeliveryStatus = 'pending' | 'confirmed' | 'preparing' | 'dispatched' | 'delivered'

const mapOrderStatusToDelivery = (status: OrderStatus): DeliveryStatus => {
  const statusMap: Record<string, DeliveryStatus> = {
    pending: 'pending',
    confirmed: 'confirmed',
    preparing: 'preparing',
    ready: 'dispatched',
    served: 'dispatched',
    completed: 'delivered',
  }
  return statusMap[status] || 'pending'
}

// Inline Icon Components
const BikeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
)

const ClockIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const CreditCardIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
)

const CashIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

const TruckIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
  </svg>
)

// Helper to parse delivery address JSON
const getAddressString = (address: Json | null): string => {
  if (!address) return 'N/A'
  if (typeof address === 'string') return address
  if (typeof address === 'object' && address !== null && !Array.isArray(address)) {
    const addr = address as Record<string, string>
    return addr.full_address || addr.street || addr.address || 'N/A'
  }
  return 'N/A'
}

const ServiceDelivery = () => {
  const navigate = useNavigate()
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  
  const { orders: rawOrders, isLoading, error, fetchOrders, updateOrderStatus } = useOrders({ 
    restaurantId,
    autoFetch: false 
  })

  const [activeTab, setActiveTab] = useState<string>('all')

  // Fetch delivery orders on mount
  useEffect(() => {
    if (restaurantId) {
      fetchOrders({ orderType: 'delivery' })
    }
  }, [restaurantId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Transform orders for display
  const orders = useMemo(() => {
    return rawOrders.map(order => {
      // Calculate estimated time based on status
      let timeDisplay = 'Pending'
      if (order.status === 'completed') {
        timeDisplay = 'Completed'
      } else if (order.ready_at) {
        const readyTime = new Date(order.ready_at)
        const now = new Date()
        const diffMins = Math.round((now.getTime() - readyTime.getTime()) / 60000)
        timeDisplay = diffMins > 0 ? `${diffMins} mins ago` : 'Just now'
      } else {
        timeDisplay = '30-45 mins'
      }

      // Determine payment mode from payments or status
      const paymentMode: 'online' | 'cod' = order.payment_status === 'paid' ? 'online' : 'cod'

      return {
        id: order.id,
        orderNo: order.order_number,
        customerName: order.customer?.name || 'Walk-in',
        phone: order.customer?.phone || 'N/A',
        address: getAddressString(order.delivery_address),
        items: order.order_items?.length || 0,
        amount: order.total_amount,
        status: mapOrderStatusToDelivery(order.status as OrderStatus),
        deliveryBoy: order.staff?.display_name || 'Not Assigned',
        time: timeDisplay,
        paymentMode,
        rawOrder: order
      }
    })
  }, [rawOrders])

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrderStatus(orderId, newStatus)
    await fetchOrders({ orderType: 'delivery' })
  }

  const getStatusGradient = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'from-yellow-500 to-amber-600',
      confirmed: 'from-blue-500 to-indigo-600',
      preparing: 'from-orange-500 to-red-600',
      dispatched: 'from-purple-500 to-pink-600',
      delivered: 'from-green-500 to-emerald-600',
    }
    return colors[status] || 'from-gray-500 to-gray-600'
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      preparing: 'bg-orange-100 text-orange-700',
      dispatched: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const filteredOrders = activeTab === 'all' ? orders : orders.filter(order => order.status === activeTab)

  const totalOrders = orders.length
  const activeDeliveries = orders.filter(o => o.status === 'dispatched').length
  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0)

  const tabs = [
    { id: 'all', label: `All (${orders.length})` },
    { id: 'pending', label: `Pending (${orders.filter(o => o.status === 'pending').length})` },
    { id: 'confirmed', label: `Confirmed (${orders.filter(o => o.status === 'confirmed').length})` },
    { id: 'preparing', label: `Preparing (${orders.filter(o => o.status === 'preparing').length})` },
    { id: 'dispatched', label: `Dispatched (${orders.filter(o => o.status === 'dispatched').length})` },
    { id: 'delivered', label: `Delivered (${orders.filter(o => o.status === 'delivered').length})` },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Delivery Service" subtitle="Manage home delivery orders and riders">
          <ActionButton variant="primary" size="md" onClick={() => navigate('/dinedex/pos?type=delivery')} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
            New Delivery
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="Total Orders"
            value={isLoading ? '...' : totalOrders}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<BikeIcon className="w-5 h-5 md:w-6 md:h-6" />}
            label="Active"
            value={isLoading ? '...' : activeDeliveries}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Revenue"
            value={isLoading ? '...' : `Rs.${totalRevenue.toLocaleString()}`}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<ClockIcon className="w-5 h-5 md:w-6 md:h-6" />}
            label="Avg Time"
            value="35 min"
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
        </div>

        {/* Tabs */}
        <div className="mb-6 overflow-x-auto scrollbar-hide">
          <TabGroup tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        )}

        {/* Orders Grid */}
        {!isLoading && filteredOrders.length === 0 ? (
          <EmptyState 
            icon={<TruckIcon className="w-full h-full" />} 
            title="No Delivery Orders" 
            description="No orders match the selected filter." 
            actionLabel="New Delivery"
            onAction={() => navigate('/dinedex/pos?type=delivery')}
          />
        ) : !isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group">
                {/* Header */}
                <div className={`p-4 bg-gradient-to-br ${getStatusGradient(order.status)}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-black text-white">{order.orderNo}</h3>
                      <p className="text-white/80 text-sm">{order.customerName}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusBadge(order.status)}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-3">
                  {/* Amount */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-orange-600">Rs.{order.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{order.items} items</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${order.paymentMode === 'online' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.paymentMode === 'online' ? <><CreditCardIcon className="w-3.5 h-3.5" /> ONLINE</> : <><CashIcon className="w-3.5 h-3.5" /> COD</>}
                    </span>
                  </div>

                  {/* Address */}
                  <div className="bg-gray-50 rounded-xl p-3">
                    <div className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-sm text-gray-700">{order.address}</p>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1.5">
                        <BikeIcon className="w-4 h-4" />
                        Rider:
                      </span>
                      <span className={`font-medium ${order.deliveryBoy === 'Not Assigned' ? 'text-red-600' : 'text-gray-900'}`}>
                        {order.deliveryBoy}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1.5">
                        <ClockIcon className="w-4 h-4" />
                        ETA:
                      </span>
                      <span className="font-medium text-gray-900">{order.time}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <ActionButton variant="primary" size="sm" fullWidth>Track Order</ActionButton>
                    <ActionButton 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      onClick={() => order.phone !== 'N/A' && window.open(`tel:${order.phone}`)}
                    >
                      Call Customer
                    </ActionButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ServiceDelivery
