import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { usePrint } from '../../hooks/usePrint'
import { useOrders } from '@/hooks/api/useOrders'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { KOTData } from '../../utils/printUtils'
import type { OrderStatus } from '@/lib/database.types'

// Map database status to UI status
type DineInStatus = 'seated' | 'ordering' | 'served' | 'billing'

const mapOrderStatusToDineIn = (status: OrderStatus): DineInStatus => {
  const statusMap: Record<string, DineInStatus> = {
    pending: 'seated',
    confirmed: 'ordering',
    preparing: 'ordering',
    ready: 'served',
    served: 'served',
    completed: 'billing',
  }
  return statusMap[status] || 'seated'
}

const ServiceDineIn = () => {
  const navigate = useNavigate()
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  
  const { orders: rawOrders, isLoading, error, fetchOrders, updateOrderStatus } = useOrders({ 
    restaurantId,
    autoFetch: false 
  })

  const [activeTab, setActiveTab] = useState<string>('all')
  
  // Initialize print hook
  const { printKOT, isPrinting } = usePrint()

  // Fetch dine-in orders on mount
  useEffect(() => {
    if (restaurantId) {
      fetchOrders({ orderType: 'dine_in' })
    }
  }, [restaurantId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Transform orders for display
  const orders = useMemo(() => {
    return rawOrders.map(order => ({
      id: order.id,
      tableNo: order.table?.name || `T-${order.table?.table_number || '?'}`,
      customerName: order.customer?.name || 'Walk-in',
      items: order.order_items?.length || 0,
      amount: order.total_amount,
      status: mapOrderStatusToDineIn(order.status as OrderStatus),
      time: new Date(order.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      waiter: order.staff?.display_name || 'Unassigned',
      rawOrder: order
    }))
  }, [rawOrders])

  // Handle print KOT for a specific order
  const handlePrintKOT = (order: typeof orders[0]) => {
    const kotData: KOTData = {
      kotNumber: `KOT-${order.id.slice(0, 6)}`,
      orderNumber: order.rawOrder.order_number,
      tableNumber: order.tableNo,
      orderType: 'dine-in',
      items: order.rawOrder.order_items?.map(item => ({
        name: item.item_name,
        quantity: item.quantity,
        price: item.unit_price
      })) || [],
      waiter: order.waiter,
      createdAt: new Date(order.rawOrder.created_at)
    }
    printKOT(kotData)
  }

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrderStatus(orderId, newStatus)
    await fetchOrders({ orderType: 'dine_in' })
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      seated: 'from-blue-500 to-indigo-600',
      ordering: 'from-yellow-500 to-amber-600',
      served: 'from-green-500 to-emerald-600',
      billing: 'from-orange-500 to-red-600',
    }
    return colors[status] || 'from-gray-500 to-gray-600'
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      seated: 'bg-blue-100 text-blue-700',
      ordering: 'bg-yellow-100 text-yellow-700',
      served: 'bg-green-100 text-green-700',
      billing: 'bg-orange-100 text-orange-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const filteredOrders = activeTab === 'all'
    ? orders
    : orders.filter(order => order.status === activeTab)

  const totalTables = orders.length
  const totalAmount = orders.reduce((sum, order) => sum + order.amount, 0)
  const avgOrderValue = totalTables > 0 ? Math.round(totalAmount / totalTables) : 0

  const tabs = [
    { id: 'all', label: `All (${orders.length})` },
    { id: 'seated', label: `Seated (${orders.filter(o => o.status === 'seated').length})` },
    { id: 'ordering', label: `Ordering (${orders.filter(o => o.status === 'ordering').length})` },
    { id: 'served', label: `Served (${orders.filter(o => o.status === 'served').length})` },
    { id: 'billing', label: `Billing (${orders.filter(o => o.status === 'billing').length})` },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Dine-In Service"
          subtitle="Manage in-house dining tables and orders"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => navigate('/dinedex/pos?type=dine_in')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            New Dine-In
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            }
            label="Active Tables"
            value={isLoading ? '...' : totalTables}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Served"
            value={isLoading ? '...' : orders.filter(o => o.status === 'served').length}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            label="Revenue"
            value={isLoading ? '...' : `रू${totalAmount.toLocaleString()}`}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
            label="Avg Order"
            value={isLoading ? '...' : `रू${avgOrderValue}`}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          theme="orange"
          className="mb-6"
        />

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        )}

        {/* Orders Grid */}
        {!isLoading && filteredOrders.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
            title="No Dine-In Orders"
            description="No orders match the selected filter. Try another status or create a new order."
            actionLabel="New Dine-In"
            onAction={() => navigate('/dinedex/pos?type=dine_in')}
          />
        ) : !isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group"
              >
                {/* Header */}
                <div className={`p-4 bg-gradient-to-br ${getStatusColor(order.status)}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-2xl font-black text-white">{order.tableNo}</h3>
                      <p className="text-white/80 text-sm">{order.customerName}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusBadge(order.status)}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-3">
                  {/* Amount & Items */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-orange-600">रू{order.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{order.items} items</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {order.time}
                      </div>
                    </div>
                  </div>

                  {/* Waiter */}
                  <div className="flex items-center gap-2 text-sm text-gray-600 py-2 bg-gray-50 rounded-xl px-3">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>Waiter: <strong className="text-gray-900">{order.waiter}</strong></span>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <ActionButton variant="primary" size="sm" fullWidth>
                      View Order
                    </ActionButton>
                    <ActionButton 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      onClick={() => handlePrintKOT(order)}
                      disabled={isPrinting}
                    >
                      {isPrinting ? 'Printing...' : 'Print KOT'}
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

export default ServiceDineIn
