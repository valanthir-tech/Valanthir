import { useState, useEffect } from 'react'
import { Modal, StatsCard, Table, Button, Badge, Loader, EmptyState } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/contexts/ToastContext'
import type { Order } from '@/lib/database.types'
import type { TableColumn } from '@/components/ui/Table/Table.types'

// Define TableSession locally since it might not exist in generated types
interface TableSession {
  id: string
  table_id: string
  restaurant_id: string
  party_size?: number
  waiter_id?: string
  started_at: string
  ended_at?: string
  status: string
  notes?: string
  created_at: string
  updated_at: string
}

interface TableSessionModalProps {
  isOpen: boolean
  onClose: () => void
  sessionId: string | null
  tableId: string | null
  tableNumber: string | number | null
  onSessionClosed?: () => void
  onCloseSession: (sessionId: string) => Promise<void>
}

interface OrderWithItems extends Order {
  order_items?: Array<{
    id: string
    item_name: string
    quantity: number
    total_price: number
  }>
}

export const TableSessionModal = ({
  isOpen,
  onClose,
  sessionId,
  tableId,
  tableNumber,
  onSessionClosed,
  onCloseSession
}: TableSessionModalProps) => {
  const [session, setSession] = useState<TableSession | null>(null)
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const toast = useToast()

  // Fetch session data and orders
  useEffect(() => {
    if (!isOpen || !sessionId) {
      setSession(null)
      setOrders([])
      return
    }

    const fetchSessionData = async () => {
      setIsLoading(true)
      try {
        // Fetch session - use maybeSingle() to handle missing sessions gracefully
        // Note: table_sessions may not be in generated types yet
        const { data: sessionData, error: sessionError } = await (supabase
          .from('table_sessions' as any)
          .select('*')
          .eq('id', sessionId)
          .maybeSingle() as any)

        // Handle session error (only throw if it's not a "no rows" error)
        if (sessionError) {
          // PGRST116 means no session found - this is okay, just set to null
          if (sessionError.code !== 'PGRST116') {
            throw sessionError
          }
          // No session found - try to fetch orders by table_id as fallback
          setSession(null)
          if (tableId) {
            const { data: ordersData, error: ordersError } = await supabase
              .from('orders')
              .select(`
                *,
                order_items (
                  id,
                  item_name,
                  quantity,
                  total_price
                )
              `)
              .eq('table_id', tableId)
              .order('created_at', { ascending: false })

            if (ordersError) {
              if (import.meta.env.DEV) {
                console.warn('Error fetching orders by table_id:', ordersError)
              }
            } else {
              setOrders((ordersData as OrderWithItems[]) || [])
            }
          } else {
            setOrders([])
          }
          return
        }

        // If no session data, handle gracefully
        if (!sessionData) {
          setSession(null)
          // Try to fetch orders by table_id as fallback
          if (tableId) {
            const { data: ordersData, error: ordersError } = await supabase
              .from('orders')
              .select(`
                *,
                order_items (
                  id,
                  item_name,
                  quantity,
                  total_price
                )
              `)
              .eq('table_id', tableId)
              .order('created_at', { ascending: false })

            if (ordersError) {
              if (import.meta.env.DEV) {
                console.warn('Error fetching orders by table_id:', ordersError)
              }
            } else {
              setOrders((ordersData as OrderWithItems[]) || [])
            }
          } else {
            setOrders([])
          }
          return
        }

        // Session exists - set it and fetch orders
        setSession(sessionData as TableSession)

        // Fetch orders for this session
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              id,
              item_name,
              quantity,
              total_price
            )
          `)
          .eq('session_id', sessionId)
          .order('created_at', { ascending: false })

        if (ordersError) throw ordersError
        setOrders((ordersData as OrderWithItems[]) || [])
      } catch (error) {
        console.error('Error fetching session data:', error)
        toast.error('Failed to load session data', error instanceof Error ? error.message : 'Unknown error')
        // Set empty state on error
        setSession(null)
        setOrders([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchSessionData()
  }, [isOpen, sessionId, toast])

  const handleCloseSession = async () => {
    if (!sessionId) return

    // Check if all orders are paid
    const unpaidOrders = orders.filter(o => o.payment_status !== 'paid' && o.status !== 'cancelled')
    if (unpaidOrders.length > 0) {
      toast.warning(
        'Cannot close session',
        `${unpaidOrders.length} order(s) are not yet paid. Please process payments first.`
      )
      return
    }

    setIsClosing(true)
    try {
      await onCloseSession(sessionId)
      toast.success('Session closed successfully')
      if (onSessionClosed) {
        onSessionClosed()
      }
      onClose()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to close session'
      toast.error('Failed to close session', message)
    } finally {
      setIsClosing(false)
    }
  }

  // Calculate session totals
  const sessionTotal = orders.reduce((sum, order) => {
    if (order.status !== 'cancelled') {
      return sum + Number(order.total_amount || 0)
    }
    return sum
  }, 0)

  const paidTotal = orders
    .filter(o => o.payment_status === 'paid' && o.status !== 'cancelled')
    .reduce((sum, order) => sum + Number(order.total_amount || 0), 0)

  const unpaidTotal = sessionTotal - paidTotal

  // Table columns for orders
  const orderColumns: TableColumn<OrderWithItems>[] = [
    {
      key: 'order_number',
      header: 'Order #',
      accessor: (order: OrderWithItems) => (
        <span className="font-semibold text-gray-900">
          {order.order_number || order.id.slice(0, 8).toUpperCase()}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (order: OrderWithItems) => (
        <Badge
          variant={
            order.status === 'completed' ? 'success' :
            order.status === 'cancelled' ? 'danger' :
            order.status === 'preparing' ? 'warning' :
            'info'
          }
          size="sm"
        >
          {order.status}
        </Badge>
      )
    },
    {
      key: 'payment_status',
      header: 'Payment',
      accessor: (order: OrderWithItems) => (
        <Badge
          variant={
            order.payment_status === 'paid' ? 'success' :
            order.payment_status === 'partial' ? 'warning' :
            'info'
          }
          size="sm"
        >
          {order.payment_status}
        </Badge>
      )
    },
    {
      key: 'total_amount',
      header: 'Amount',
      align: 'right',
      accessor: (order: OrderWithItems) => (
        <span className="font-semibold text-gray-900">
          Rs. {Number(order.total_amount || 0).toLocaleString()}
        </span>
      )
    },
    {
      key: 'created_at',
      header: 'Time',
      accessor: (order: OrderWithItems) => (
        <span className="text-sm text-gray-600">
          {new Date(order.created_at).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
      )
    }
  ]

  if (!isOpen) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Table Session"
      subtitle={`Table ${tableNumber || 'N/A'}`}
      size="lg"
      closeOnBackdropClick={!isClosing}
      closeOnEscape={!isClosing}
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader size="lg" />
        </div>
      ) : !session ? (
        <EmptyState
          title="Session not found"
          description="Unable to load session data"
        />
      ) : (
        <div className="space-y-6">
          {/* Session Stats */}
          <div className="grid grid-cols-3 gap-4">
            <StatsCard
              title="Orders"
              value={orders.length.toString()}
              description={`${orders.filter(o => o.status !== 'cancelled').length} active`}
            />
            <StatsCard
              title="Total"
              value={`Rs. ${sessionTotal.toLocaleString()}`}
              description={unpaidTotal > 0 ? `Rs. ${unpaidTotal.toLocaleString()} unpaid` : 'All paid'}
            />
            {session.party_size && (
              <StatsCard
                title="Guests"
                value={session.party_size.toString()}
                description="Seated"
              />
            )}
          </div>

          {/* Session Info */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Session Status:</span>
              <Badge variant={session.status === 'active' ? 'success' : 'neutral'}>
                {session.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Started:</span>
              <span className="text-sm text-gray-900">
                {new Date(session.started_at).toLocaleString()}
              </span>
            </div>
            {session.ended_at && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Ended:</span>
                <span className="text-sm text-gray-900">
                  {new Date(session.ended_at).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Orders List */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Orders in Session</h3>
            {orders.length === 0 ? (
              <EmptyState
                title="No orders"
                description="No orders found in this session"
              />
            ) : (
              <Table
                data={orders}
                columns={orderColumns}
                keyField="id"
                emptyMessage="No orders found"
              />
            )}
          </div>

          {/* Warning if unpaid orders exist */}
          {unpaidTotal > 0 && (
            <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <Badge variant="warning" className="flex-shrink-0">
                  Warning
                </Badge>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-orange-800 mb-1">
                    Unpaid Orders Detected
                  </p>
                  <p className="text-sm text-orange-700">
                    {orders.filter(o => o.payment_status !== 'paid' && o.status !== 'cancelled').length} order(s) 
                    with total Rs. {unpaidTotal.toLocaleString()} must be paid before closing the session.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          {session.status === 'active' && (
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isClosing}
                fullWidth
              >
                Close
              </Button>
              <Button
                variant="primary"
                onClick={handleCloseSession}
                disabled={isClosing || unpaidTotal > 0}
                fullWidth
                icon={isClosing ? <Loader size="sm" color="white" /> : undefined}
              >
                {isClosing ? 'Closing...' : 'Close Session'}
              </Button>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

export default TableSessionModal

