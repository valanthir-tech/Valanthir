import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { useOrders } from '@/hooks/api/useOrders'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { OrderStatus, PaymentStatus } from '@/lib/database.types'

// Map database status to UI status
type TakeawayStatus = 'pending' | 'preparing' | 'ready' | 'picked'

const mapOrderStatusToTakeaway = (status: OrderStatus): TakeawayStatus => {
  const statusMap: Record<string, TakeawayStatus> = {
    pending: 'pending',
    confirmed: 'preparing',
    preparing: 'preparing',
    ready: 'ready',
    served: 'picked',
    completed: 'picked',
  }
  return statusMap[status] || 'pending'
}

// Inline Icon Components
const PhoneIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const ClockIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const CheckIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

const AlertIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
)

const ShoppingBagIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
)

const ServiceTakeaway = () => {
  const navigate = useNavigate()
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  
  const { orders: rawOrders, isLoading, error, fetchOrders, updateOrderStatus } = useOrders({ 
    restaurantId,
    autoFetch: false 
  })

  const [activeTab, setActiveTab] = useState<string>('all')

  // Fetch takeaway orders on mount
  useEffect(() => {
    if (restaurantId) {
      fetchOrders({ orderType: 'takeaway' })
    }
  }, [restaurantId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Transform orders for display
  const orders = useMemo(() => {
    return rawOrders.map(order => ({
      id: order.id,
      orderNo: order.order_number,
      customerName: order.customer?.name || 'Walk-in',
      phone: order.customer?.phone || 'N/A',
      items: order.order_items?.length || 0,
      amount: order.total_amount,
      status: mapOrderStatusToTakeaway(order.status as OrderStatus),
      time: new Date(order.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      paymentStatus: order.payment_status as PaymentStatus,
      rawOrder: order
    }))
  }, [rawOrders])

  const handleMarkPicked = async (orderId: string) => {
    await updateOrderStatus(orderId, 'completed')
    await fetchOrders({ orderType: 'takeaway' })
  }

  const getStatusGradient = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'from-yellow-500 to-amber-600',
      preparing: 'from-blue-500 to-indigo-600',
      ready: 'from-green-500 to-emerald-600',
      picked: 'from-gray-400 to-gray-500',
    }
    return colors[status] || 'from-gray-500 to-gray-600'
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      preparing: 'bg-blue-100 text-blue-700',
      ready: 'bg-green-100 text-green-700',
      picked: 'bg-gray-100 text-gray-600',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const filteredOrders = activeTab === 'all' ? orders : orders.filter(order => order.status === activeTab)

  const totalOrders = orders.length
  const readyOrders = orders.filter(o => o.status === 'ready').length
  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0)
  const unpaidOrders = orders.filter(o => o.paymentStatus === 'pending').length

  const tabs = [
    { id: 'all', label: `All (${orders.length})` },
    { id: 'pending', label: `Pending (${orders.filter(o => o.status === 'pending').length})` },
    { id: 'preparing', label: `Preparing (${orders.filter(o => o.status === 'preparing').length})` },
    { id: 'ready', label: `Ready (${orders.filter(o => o.status === 'ready').length})` },
    { id: 'picked', label: `Picked (${orders.filter(o => o.status === 'picked').length})` },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Takeaway Service" subtitle="Manage takeaway orders and pickups">
          <ActionButton variant="primary" size="md" onClick={() => navigate('/dinedex/pos?type=takeaway')} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
            New Takeaway
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<ShoppingBagIcon className="w-5 h-5 md:w-6 md:h-6" />}
            label="Total Orders"
            value={isLoading ? '...' : totalOrders}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Ready"
            value={isLoading ? '...' : readyOrders}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Revenue"
            value={isLoading ? '...' : `Rs.${totalRevenue.toLocaleString()}`}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Unpaid"
            value={isLoading ? '...' : unpaidOrders}
            trend={unpaidOrders > 0 ? 'Needs attention' : undefined}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
        </div>

        {/* Tabs */}
        <TabGroup tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" className="mb-6" />

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        )}

        {/* Orders Grid */}
        {!isLoading && filteredOrders.length === 0 ? (
          <EmptyState 
            icon={<ShoppingBagIcon className="w-full h-full" />} 
            title="No Takeaway Orders" 
            description="No orders match the selected filter." 
            actionLabel="New Takeaway"
            onAction={() => navigate('/dinedex/pos?type=takeaway')}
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
                  {/* Amount & Payment */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-orange-600">Rs.{order.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{order.items} items</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {order.paymentStatus === 'paid' ? <><CheckIcon className="w-3.5 h-3.5" /> PAID</> : <><AlertIcon className="w-3.5 h-3.5" /> UNPAID</>}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 py-2 bg-gray-50 rounded-xl px-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1.5">
                        <PhoneIcon className="w-4 h-4" />
                        Phone:
                      </span>
                      <span className="font-medium text-gray-900">{order.phone}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1.5">
                        <ClockIcon className="w-4 h-4" />
                        Pickup:
                      </span>
                      <span className="font-medium text-gray-900">{order.time}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <ActionButton variant="primary" size="sm" fullWidth>View Details</ActionButton>
                    {order.status === 'ready' ? (
                      <ActionButton 
                        variant="outline" 
                        size="sm" 
                        fullWidth 
                        className="!border-green-500 !text-green-600 hover:!bg-green-50"
                        onClick={() => handleMarkPicked(order.id)}
                      >
                        Mark Picked
                      </ActionButton>
                    ) : order.status !== 'picked' ? (
                      <ActionButton variant="outline" size="sm" fullWidth>Update</ActionButton>
                    ) : null}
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

export default ServiceTakeaway
