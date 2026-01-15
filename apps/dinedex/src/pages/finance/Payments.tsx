// ============================================================================
// PAYMENTS PAGE
// Manages payment receipts (in/out/advance/refund) with real database integration
// ============================================================================

import { useState, useEffect } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { PageHeader, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { MetricCard, TableCard } from '@/components/dashboard'
import { FilterBar, FilterSearch, FilterSelect } from '@/components/ui/FilterBar'
import { useReceipts, type Receipt, type ReceiptType, type PaymentMethod } from '@/hooks/api/useReceipts'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { toast } from 'sonner'

// ============================================================================
// PAYMENT FORM MODAL
// ============================================================================

interface PaymentFormProps {
  isOpen: boolean
  onClose: () => void
  restaurantId: string
  receiptType: ReceiptType
  onSuccess: () => void
}

function PaymentFormModal({ isOpen, onClose, restaurantId, receiptType, onSuccess }: PaymentFormProps) {
  const { createReceipt, generateReceiptNumber, isLoading } = useReceipts({ restaurantId, autoFetch: false })

  const [formData, setFormData] = useState({
    partyName: '',
    partyPhone: '',
    partyAddress: '',
    amount: '',
    paymentMethod: 'cash' as PaymentMethod,
    referenceNumber: '',
    notes: ''
  })
  const [receiptNumber, setReceiptNumber] = useState('')

  useEffect(() => {
    if (isOpen) {
      generateReceiptNumber(receiptType).then(setReceiptNumber)
      setFormData({
        partyName: '',
        partyPhone: '',
        partyAddress: '',
        amount: '',
        paymentMethod: 'cash',
        referenceNumber: '',
        notes: ''
      })
    }
  }, [isOpen, receiptType, generateReceiptNumber])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.partyName.trim()) {
      toast.error('Party name is required')
      return
    }

    const amount = parseFloat(formData.amount)
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    const result = await createReceipt({
      receipt_type: receiptType,
      party_name: formData.partyName.trim(),
      party_phone: formData.partyPhone.trim() || undefined,
      party_address: formData.partyAddress.trim() || undefined,
      amount,
      payment_method: formData.paymentMethod,
      reference_number: formData.referenceNumber.trim() || undefined,
      notes: formData.notes.trim() || undefined
    })

    if (result.success) {
      toast.success(`Payment ${receiptType === 'payment_in' ? 'received' : 'made'} successfully`)
      onSuccess()
      onClose()
    } else {
      toast.error(result.error || 'Failed to create receipt')
    }
  }

  const paymentMethods: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'esewa', label: 'eSewa' },
    { value: 'khalti', label: 'Khalti' },
    { value: 'fonepay', label: 'FonePay' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'cheque', label: 'Cheque' }
  ]

  const getTitle = () => {
    switch (receiptType) {
      case 'payment_in': return 'Receive Payment'
      case 'payment_out': return 'Make Payment'
      case 'advance': return 'Receive Advance'
      case 'refund': return 'Issue Refund'
      default: return 'New Payment'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{getTitle()}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6">
          {/* Receipt Number (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Receipt No.</label>
            <input
              type="text"
              value={receiptNumber}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
            />
          </div>

          {/* Party Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Party Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.partyName}
              onChange={e => setFormData({ ...formData, partyName: e.target.value })}
              placeholder={receiptType === 'payment_out' ? 'Supplier name' : 'Customer name'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              required
            />
          </div>

          {/* Party Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="tel"
              value={formData.partyPhone}
              onChange={e => setFormData({ ...formData, partyPhone: e.target.value })}
              placeholder="98XXXXXXXX"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (Rs.) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={e => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              required
            />
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select
              value={formData.paymentMethod}
              onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {paymentMethods.map(method => (
                <option key={method.value} value={method.value}>{method.label}</option>
              ))}
            </select>
          </div>

          {/* Reference Number */}
          {formData.paymentMethod !== 'cash' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reference/Transaction No.</label>
              <input
                type="text"
                value={formData.referenceNumber}
                onChange={e => setFormData({ ...formData, referenceNumber: e.target.value })}
                placeholder="Transaction reference"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="Optional notes..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Receipt'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function Payments() {
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''

  const { receipts, isLoading, error, fetchReceipts, cancelReceipt, getStats } = useReceipts({
    restaurantId,
    autoFetch: true
  })

  const [activeTab, setActiveTab] = useState<'in' | 'out'>('in')
  const [searchQuery, setSearchQuery] = useState('')
  const [methodFilter, setMethodFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedReceiptType, setSelectedReceiptType] = useState<ReceiptType>('payment_in')

  // Filter receipts based on active tab
  const getFilteredReceipts = () => {
    return receipts.filter(receipt => {
      // Type filter based on tab
      const isIncoming = ['payment_in', 'advance'].includes(receipt.receipt_type)
      const matchesType = activeTab === 'in' ? isIncoming : !isIncoming

      // Search filter
      const matchesSearch =
        (receipt.party_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        receipt.receipt_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.party_phone?.toLowerCase().includes(searchQuery.toLowerCase())

      // Method filter
      const matchesMethod = methodFilter === 'all' || receipt.payment_method === methodFilter

      // Status filter
      const matchesStatus = statusFilter === 'all' || receipt.status === statusFilter

      return matchesType && matchesSearch && matchesMethod && matchesStatus
    })
  }

  const filteredReceipts = getFilteredReceipts()

  // Calculate tab-specific stats
  const inReceipts = receipts.filter(r => ['payment_in', 'advance'].includes(r.receipt_type) && r.status === 'completed')
  const outReceipts = receipts.filter(r => ['payment_out', 'refund'].includes(r.receipt_type) && r.status === 'completed')

  const totalIn = inReceipts.reduce((sum, r) => sum + r.amount, 0)
  const totalOut = outReceipts.reduce((sum, r) => sum + r.amount, 0)
  const netFlow = totalIn - totalOut

  const typeTabs = [
    { id: 'in', label: `Payment In (${inReceipts.length})` },
    { id: 'out', label: `Payment Out (${outReceipts.length})` },
  ]

  const methodOptions = [
    { value: 'all', label: 'All Methods' },
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'esewa', label: 'eSewa' },
    { value: 'khalti', label: 'Khalti' },
    { value: 'fonepay', label: 'FonePay' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'cheque', label: 'Cheque' }
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'cancelled', label: 'Cancelled' }
  ]

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      completed: 'bg-green-100 text-green-700 border-green-200',
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getReceiptTypeBadge = (type: ReceiptType) => {
    const config: Record<ReceiptType, { label: string; style: string }> = {
      payment_in: { label: 'Payment', style: 'bg-green-100 text-green-700' },
      payment_out: { label: 'Payment', style: 'bg-red-100 text-red-700' },
      advance: { label: 'Advance', style: 'bg-blue-100 text-blue-700' },
      refund: { label: 'Refund', style: 'bg-purple-100 text-purple-700' }
    }
    return config[type]
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
      case 'bank_transfer':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>
      case 'card':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
      case 'esewa':
      case 'khalti':
      case 'fonepay':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
      default:
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    }
  }

  const handleNewPayment = (type: ReceiptType) => {
    setSelectedReceiptType(type)
    setShowPaymentModal(true)
  }

  const handleCancelReceipt = async (receipt: Receipt) => {
    if (!confirm(`Cancel receipt ${receipt.receipt_number}? This action cannot be undone.`)) return

    const result = await cancelReceipt(receipt.id, 'Cancelled by user')
    if (result.success) {
      toast.success('Receipt cancelled')
    } else {
      toast.error(result.error || 'Failed to cancel receipt')
    }
  }

  if (!currentRestaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Please select a restaurant first.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Payments" subtitle="Track payment in and payment out transactions">
          <div className="flex gap-2">
            <ActionButton
              variant="secondary"
              size="md"
              onClick={() => handleNewPayment('payment_out')}
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
            >
              Pay Out
            </ActionButton>
            <ActionButton
              variant="primary"
              size="md"
              onClick={() => handleNewPayment('payment_in')}
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
            >
              Receive Payment
            </ActionButton>
          </div>
        </PageHeader>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Total Received"
            value={`Rs. ${totalIn.toLocaleString()}`}
            trend={`${inReceipts.length} receipts`}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
            label="Total Paid"
            value={`Rs. ${totalOut.toLocaleString()}`}
            trend={`${outReceipts.length} receipts`}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            label="Net Flow"
            value={`Rs. ${Math.abs(netFlow).toLocaleString()}`}
            trend={netFlow >= 0 ? 'Positive' : 'Negative'}
            trendType={netFlow >= 0 ? 'up' : 'down'}
            iconBg="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="Total Receipts"
            value={`${receipts.length}`}
            trend="All time"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
          />
        </div>

        {/* Type Tabs */}
        <TabGroup
          tabs={typeTabs}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab as 'in' | 'out')}
          theme="orange"
          className="mb-6"
        />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by party name, receipt number..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Method:"
            value={methodFilter}
            onChange={setMethodFilter}
            options={methodOptions}
          />
          <FilterSelect
            label="Status:"
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
          />
        </FilterBar>

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading receipts...</p>
          </div>
        ) : filteredReceipts.length === 0 ? (
          <EmptyState
            icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            title="No payments found"
            description={`No ${activeTab === 'in' ? 'payment in' : 'payment out'} transactions match your search.`}
            actionLabel={activeTab === 'in' ? 'Receive Payment' : 'Make Payment'}
            onAction={() => handleNewPayment(activeTab === 'in' ? 'payment_in' : 'payment_out')}
          />
        ) : (
          /* Payment Records Table */
          <TableCard title="Payment Records">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Receipt No.</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Date</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Party</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Type</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Method</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Amount (Rs.)</th>
                    <th className="text-center py-4 px-6 text-xs font-semibold text-gray-600">Status</th>
                    <th className="text-center py-4 px-6 text-xs font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredReceipts.map((receipt) => {
                    const typeBadge = getReceiptTypeBadge(receipt.receipt_type)
                    const isIncoming = ['payment_in', 'advance'].includes(receipt.receipt_type)

                    return (
                      <tr key={receipt.id} className="hover:bg-gray-50">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-gray-900">{receipt.receipt_number}</div>
                          {receipt.reference_number && (
                            <div className="text-xs text-gray-500">Ref: {receipt.reference_number}</div>
                          )}
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {new Date(receipt.receipt_date).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-medium text-gray-900">{receipt.party_name}</div>
                          {receipt.party_phone && (
                            <div className="text-xs text-gray-500">{receipt.party_phone}</div>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${typeBadge.style}`}>
                            {typeBadge.label}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <div className="text-gray-500">
                              {getPaymentMethodIcon(receipt.payment_method)}
                            </div>
                            <span className="text-sm text-gray-900 capitalize">
                              {receipt.payment_method.replace('_', ' ')}
                            </span>
                          </div>
                        </td>
                        <td className={`py-4 px-6 text-right font-bold ${isIncoming ? 'text-green-600' : 'text-red-600'}`}>
                          {isIncoming ? '+' : '-'}{receipt.amount.toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(receipt.status)}`}>
                            {receipt.status.charAt(0).toUpperCase() + receipt.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                              title="View Details"
                            >
                              <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <button
                              className="p-2 hover:bg-green-50 rounded-lg transition-colors group"
                              title="Print Receipt"
                            >
                              <svg className="w-5 h-5 text-gray-400 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                              </svg>
                            </button>
                            {receipt.status === 'completed' && (
                              <button
                                onClick={() => handleCancelReceipt(receipt)}
                                className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                                title="Cancel Receipt"
                              >
                                <svg className="w-5 h-5 text-gray-400 group-hover:text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </TableCard>
        )}

        {/* Payment Form Modal */}
        <PaymentFormModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          restaurantId={restaurantId}
          receiptType={selectedReceiptType}
          onSuccess={() => fetchReceipts()}
        />
      </div>
    </div>
  )
}
