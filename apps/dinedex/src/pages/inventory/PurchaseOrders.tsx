import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, TabGroup, ActionButton, EmptyState, Loader } from '@/components/ui'
import { MetricCard, TableCard } from '@/components/dashboard'
import { FilterBar, FilterSelect, FilterSearch } from '@/components/ui/FilterBar'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useInventory } from '@/hooks/api'
import type { PurchaseOrder, Supplier } from '@/lib/database.types'
import { formatCurrency } from '@/utils/currencyFormatter'

const PurchaseOrders = () => {
  const { currentRestaurant } = useSupabaseAuth()
  const {
    purchaseOrders,
    suppliers,
    isLoading,
    fetchPurchaseOrders,
    fetchSuppliers,
    createPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder
  } = useInventory({
    restaurantId: currentRestaurant?.id || ''
  })

  const [activeTab, setActiveTab] = useState('all')
  const [filterSupplier, setFilterSupplier] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    supplier_id: '',
    po_number: '',
    order_date: new Date().toISOString().split('T')[0],
    expected_date: '',
    status: 'draft' as const,
    payment_status: 'unpaid' as const,
    subtotal: 0,
    discount_amount: 0,
    tax_amount: 0,
    total_amount: 0,
    notes: '',
    terms: ''
  })

  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchPurchaseOrders()
      fetchSuppliers()
    }
  }, [currentRestaurant?.id, fetchPurchaseOrders, fetchSuppliers])

  // Stats
  const draftCount = purchaseOrders.filter(po => po.status === 'draft').length
  const pendingCount = purchaseOrders.filter(po => po.status === 'pending' || po.status === 'approved' || po.status === 'ordered').length
  const receivedCount = purchaseOrders.filter(po => po.status === 'received').length
  const totalValue = purchaseOrders.filter(po => po.status !== 'cancelled').reduce((sum, po) => sum + (po.total_amount || 0), 0)

  const statusTabs = [
    { id: 'all', label: `All (${purchaseOrders.length})` },
    { id: 'draft', label: `Draft (${draftCount})` },
    { id: 'pending', label: `In Progress (${pendingCount})` },
    { id: 'received', label: `Received (${receivedCount})` },
  ]

  const getSupplierName = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId)
    return supplier?.name || 'Unknown Supplier'
  }

  const supplierOptions = [
    { value: 'all', label: 'All Suppliers' },
    ...suppliers.map(s => ({ value: s.id, label: s.name }))
  ]

  const filteredOrders = purchaseOrders.filter(order => {
    let statusMatch = activeTab === 'all'
    if (activeTab === 'draft') statusMatch = order.status === 'draft'
    if (activeTab === 'pending') statusMatch = ['pending', 'approved', 'ordered'].includes(order.status)
    if (activeTab === 'received') statusMatch = order.status === 'received'

    const supplierMatch = filterSupplier === 'all' || order.supplier_id === filterSupplier
    const searchMatch = order.po_number.toLowerCase().includes(searchQuery.toLowerCase())

    return statusMatch && supplierMatch && searchMatch
  })

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-700 border-gray-200',
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      approved: 'bg-blue-100 text-blue-700 border-blue-200',
      ordered: 'bg-purple-100 text-purple-700 border-purple-200',
      received: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getPaymentBadge = (status: string) => {
    const styles: Record<string, string> = {
      unpaid: 'bg-red-100 text-red-700 border-red-200',
      partial: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      paid: 'bg-green-100 text-green-700 border-green-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  // Use centralized formatter (no decimals for purchase order displays)

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const handleViewDetails = (order: PurchaseOrder) => {
    setSelectedOrder(order)
    setShowDetailModal(true)
  }

  const handleCreate = async () => {
    if (!formData.supplier_id || !formData.expected_date) {
      alert('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    const result = await createPurchaseOrder(formData)
    setIsSubmitting(false)

    if (result) {
      setShowCreateModal(false)
      setFormData({
        supplier_id: '',
        po_number: `PO-${Date.now()}`,
        order_date: new Date().toISOString().split('T')[0],
        expected_date: '',
        status: 'draft',
        payment_status: 'unpaid',
        subtotal: 0,
        discount_amount: 0,
        tax_amount: 0,
        total_amount: 0,
        notes: '',
        terms: ''
      })
    }
  }

  const handleUpdateStatus = async (status: 'received' | 'approved' | 'ordered') => {
    if (!selectedOrder) return

    const updates: any = { status }
    if (status === 'received') {
      updates.received_date = new Date().toISOString()
    }

    const success = await updatePurchaseOrder(selectedOrder.id, updates)
    if (success) {
      setShowDetailModal(false)
      setSelectedOrder(null)
    }
  }

  const handleDelete = async () => {
    if (!selectedOrder) return

    setIsSubmitting(true)
    const success = await deletePurchaseOrder(selectedOrder.id)
    setIsSubmitting(false)

    if (success) {
      setShowDeleteModal(false)
      setShowDetailModal(false)
      setSelectedOrder(null)
    }
  }

  const generatePONumber = () => {
    const timestamp = Date.now().toString().slice(-6)
    return `PO-${timestamp}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Purchase Orders" subtitle="Manage purchase orders and track deliveries">
          <div className="flex gap-2">
            <Link to="/inventory/overall">
              <ActionButton variant="outline" size="md">
                ← Back to Inventory
              </ActionButton>
            </Link>
            <ActionButton variant="primary" size="md" onClick={() => {
              setFormData({
                ...formData,
                po_number: generatePONumber()
              })
              setShowCreateModal(true)
            }}>
              + Create PO
            </ActionButton>
          </div>
        </PageHeader>

        {/* Stats Cards - Updated to MetricCard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            label="Total Orders"
            value={purchaseOrders.length.toString()}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600 font-bold"
            trend={`${purchaseOrders.length} total`}
            showBadge={false}
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Pending Orders"
            value={pendingCount.toString()}
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600 text-white"
            trend="Needs attention"
            trendType="neutral"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Received"
            value={receivedCount.toString()}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600 text-white"
            trend="Completed"
            trendType="up"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Total Value"
            value={formatCurrency(totalValue)}
            iconBg="bg-gradient-to-br from-blue-500 to-cyan-600 text-white"
            trend="Lifetime"
            trendType="neutral"
          />
        </div>

        {/* Status Tabs */}
        <TabGroup tabs={statusTabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" className="mb-6" />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by PO number..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Supplier:"
            value={filterSupplier}
            onChange={setFilterSupplier}
            options={supplierOptions}
          />
        </FilterBar>

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-12">
            <Loader text="Loading purchase orders..." />
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            title="No Purchase Orders Found"
            description={searchQuery || filterSupplier !== 'all' ? 'No orders match your filters' : 'Get started by creating your first purchase order'}
          />
        ) : (
          <TableCard title="Orders List">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">PO Number</th>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">Supplier</th>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">Order Date</th>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">Expected</th>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">Amount</th>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">Status</th>
                  <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">Payment</th>
                  <th className="text-center px-6 py-4 text-sm font-bold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 rounded-lg flex items-center justify-center font-bold text-xs">
                          PO
                        </div>
                        <span className="font-bold text-gray-900">{order.po_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600">{getSupplierName(order.supplier_id)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600">{formatDate(order.order_date)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600">{formatDate(order.expected_date)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-gray-900">{formatCurrency(order.total_amount || 0)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ${getPaymentBadge(order.payment_status)}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleViewDetails(order)}
                        className="px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-lg text-sm font-medium transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}

        {/* Order Detail Modal */}
        {showDetailModal && selectedOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Purchase Order Details</h2>
                  <p className="text-gray-500">{selectedOrder.po_number}</p>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-6">
                {/* Status Row */}
                <div className="flex items-center gap-4">
                  <span className={`px-4 py-2 rounded-full text-sm font-bold border capitalize ${getStatusBadge(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                  <span className={`px-4 py-2 rounded-full text-sm font-bold border capitalize ${getPaymentBadge(selectedOrder.payment_status)}`}>
                    {selectedOrder.payment_status}
                  </span>
                </div>

                {/* Supplier & Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-gray-500 mb-1">Supplier</p>
                    <p className="font-bold text-gray-900">{getSupplierName(selectedOrder.supplier_id)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-gray-500 mb-1">Order Date</p>
                    <p className="font-bold text-gray-900">{formatDate(selectedOrder.order_date)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-gray-500 mb-1">Expected Delivery</p>
                    <p className="font-bold text-gray-900">{formatDate(selectedOrder.expected_date)}</p>
                  </div>
                  {selectedOrder.received_date && (
                    <div className="bg-green-50 rounded-xl p-4">
                      <p className="text-sm text-green-600 mb-1">Received Date</p>
                      <p className="font-bold text-green-700">{formatDate(selectedOrder.received_date)}</p>
                    </div>
                  )}
                </div>

                {/* Financial Summary */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <h4 className="font-bold text-gray-900">Financial Summary</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium text-gray-900">{formatCurrency(selectedOrder.subtotal || 0)}</span>
                    </div>
                    {selectedOrder.discount_amount && selectedOrder.discount_amount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Discount</span>
                        <span className="font-medium text-green-600">-{formatCurrency(selectedOrder.discount_amount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax</span>
                      <span className="font-medium text-gray-900">{formatCurrency(selectedOrder.tax_amount || 0)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="font-bold text-gray-900">{formatCurrency(selectedOrder.total_amount || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Paid Amount</span>
                      <span className="font-medium text-green-600">{formatCurrency(selectedOrder.paid_amount || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Balance Due</span>
                      <span className="font-bold text-red-600">
                        {formatCurrency((selectedOrder.total_amount || 0) - (selectedOrder.paid_amount || 0))}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Notes & Terms */}
                {(selectedOrder.notes || selectedOrder.terms) && (
                  <div className="space-y-4">
                    {selectedOrder.notes && (
                      <div>
                        <h4 className="font-bold text-gray-900 mb-2">Notes</h4>
                        <p className="text-gray-600 bg-gray-50 rounded-xl p-3">{selectedOrder.notes}</p>
                      </div>
                    )}
                    {selectedOrder.terms && (
                      <div>
                        <h4 className="font-bold text-gray-900 mb-2">Terms & Conditions</h4>
                        <p className="text-gray-600 bg-gray-50 rounded-xl p-3">{selectedOrder.terms}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Timeline */}
                <div>
                  <h4 className="font-bold text-gray-900 mb-3">Order Timeline</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Order Created</p>
                        <p className="text-sm text-gray-500">{formatDate(selectedOrder.created_at)}</p>
                      </div>
                    </div>
                    {selectedOrder.status !== 'draft' && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Processing</p>
                          <p className="text-sm text-gray-500">Order is being processed</p>
                        </div>
                      </div>
                    )}
                    {selectedOrder.status === 'received' && selectedOrder.received_date && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Received</p>
                          <p className="text-sm text-gray-500">{formatDate(selectedOrder.received_date)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3 sticky bottom-0 bg-white">
                {selectedOrder.status === 'draft' && (
                  <>
                    <ActionButton variant="primary" size="lg" onClick={() => handleUpdateStatus('approved')}>
                      Submit Order
                    </ActionButton>
                    <ActionButton variant="danger" size="lg" onClick={() => setShowDeleteModal(true)}>
                      Delete
                    </ActionButton>
                  </>
                )}
                {selectedOrder.status === 'ordered' && (
                  <ActionButton variant="primary" size="lg" onClick={() => handleUpdateStatus('received')}>
                    Mark Received
                  </ActionButton>
                )}
                <ActionButton variant="outline" size="lg" fullWidth onClick={() => setShowDetailModal(false)}>Close</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Create Purchase Order Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
                <h2 className="text-xl font-bold text-gray-900">Create Purchase Order</h2>
                <button onClick={() => setShowCreateModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-180px)]">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Supplier <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.supplier_id}
                      onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      <option value="">Select Supplier</option>
                      {suppliers.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">PO Number</label>
                    <input
                      type="text"
                      value={formData.po_number}
                      onChange={(e) => setFormData({ ...formData, po_number: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      readOnly
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Order Date</label>
                    <input
                      type="date"
                      value={formData.order_date}
                      onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expected Delivery <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.expected_date}
                      onChange={(e) => setFormData({ ...formData, expected_date: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subtotal</label>
                    <input
                      type="number"
                      value={formData.subtotal}
                      onChange={(e) => {
                        const subtotal = parseFloat(e.target.value) || 0
                        const total = subtotal - formData.discount_amount + formData.tax_amount
                        setFormData({ ...formData, subtotal, total_amount: total })
                      }}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Discount</label>
                    <input
                      type="number"
                      value={formData.discount_amount}
                      onChange={(e) => {
                        const discount = parseFloat(e.target.value) || 0
                        const total = formData.subtotal - discount + formData.tax_amount
                        setFormData({ ...formData, discount_amount: discount, total_amount: total })
                      }}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tax Amount</label>
                    <input
                      type="number"
                      value={formData.tax_amount}
                      onChange={(e) => {
                        const tax = parseFloat(e.target.value) || 0
                        const total = formData.subtotal - formData.discount_amount + tax
                        setFormData({ ...formData, tax_amount: tax, total_amount: total })
                      }}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                    <input
                      type="number"
                      value={formData.total_amount}
                      readOnly
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 font-bold text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Terms & Conditions</label>
                  <textarea
                    value={formData.terms}
                    onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="outline" size="lg" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleCreate}
                  disabled={isSubmitting || !formData.supplier_id || !formData.expected_date}
                >
                  {isSubmitting ? 'Creating...' : 'Create Purchase Order'}
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Delete Purchase Order?</h3>
                <p className="text-gray-600 text-center mb-6">
                  Are you sure you want to delete <span className="font-bold">{selectedOrder.po_number}</span>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <ActionButton variant="outline" size="lg" fullWidth onClick={() => setShowDeleteModal(false)}>
                    Cancel
                  </ActionButton>
                  <ActionButton variant="danger" size="lg" fullWidth onClick={handleDelete} disabled={isSubmitting}>
                    {isSubmitting ? 'Deleting...' : 'Delete'}
                  </ActionButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PurchaseOrders
