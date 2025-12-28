import { useState } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { FilterBar, FilterSearch, FilterSelect } from '@/components/ui/FilterBar'

interface Payment {
  id: string
  type: 'in' | 'out'
  receiptNo: string
  date: string
  partyName: string
  partyPhone: string
  amount: number
  paymentMode: string
  account: string
  reference: string
  relatedInvoice?: string
  notes: string
  status: 'completed' | 'pending' | 'failed'
  createdBy: string
  createdAt: string
}

export default function Payments() {
  const { currentRestaurant, user } = useSupabaseAuth()

  const [activeTab, setActiveTab] = useState<'in' | 'out'>('in')
  const [searchQuery, setSearchQuery] = useState('')
  const [modeFilter, setModeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  // Mock data - Replace with actual API calls
  const mockPayments: Payment[] = [
    {
      id: '1',
      type: 'in',
      receiptNo: 'RCPT-2024-001',
      date: new Date().toISOString().split('T')[0],
      partyName: 'Walk-in Customer',
      partyPhone: '9876543210',
      amount: 1250,
      paymentMode: 'cash',
      account: 'Cash Counter',
      reference: '',
      relatedInvoice: 'INV-2024-001',
      notes: 'Lunch order payment',
      status: 'completed',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      type: 'in',
      receiptNo: 'RCPT-2024-002',
      date: new Date().toISOString().split('T')[0],
      partyName: 'ABC Company',
      partyPhone: '9812345678',
      amount: 5800,
      paymentMode: 'bank_transfer',
      account: 'Bank Account',
      reference: 'TXN123456',
      relatedInvoice: 'INV-2024-002',
      notes: 'Catering service payment',
      status: 'completed',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
    },
    {
      id: '3',
      type: 'out',
      receiptNo: 'PAY-2024-001',
      date: new Date().toISOString().split('T')[0],
      partyName: 'XYZ Suppliers',
      partyPhone: '9823456789',
      amount: 12000,
      paymentMode: 'bank_transfer',
      account: 'Bank Account',
      reference: 'TXN789012',
      relatedInvoice: 'PURCH-2024-001',
      notes: 'Monthly supplies payment',
      status: 'completed',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
    },
  ]

  const filteredPayments = mockPayments.filter(payment => {
    const matchesType = payment.type === activeTab
    const matchesSearch = payment.partyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.receiptNo.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesMode = modeFilter === 'all' || payment.paymentMode === modeFilter
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter
    return matchesType && matchesSearch && matchesMode && matchesStatus
  })

  const stats = {
    in: {
      total: mockPayments.filter(p => p.type === 'in').reduce((sum, p) => sum + p.amount, 0),
      completed: mockPayments.filter(p => p.type === 'in' && p.status === 'completed').reduce((sum, p) => sum + p.amount, 0),
      pending: mockPayments.filter(p => p.type === 'in' && p.status === 'pending').reduce((sum, p) => sum + p.amount, 0),
      count: mockPayments.filter(p => p.type === 'in').length,
    },
    out: {
      total: mockPayments.filter(p => p.type === 'out').reduce((sum, p) => sum + p.amount, 0),
      completed: mockPayments.filter(p => p.type === 'out' && p.status === 'completed').reduce((sum, p) => sum + p.amount, 0),
      pending: mockPayments.filter(p => p.type === 'out' && p.status === 'pending').reduce((sum, p) => sum + p.amount, 0),
      count: mockPayments.filter(p => p.type === 'out').length,
    },
  }

  const currentStats = activeTab === 'in' ? stats.in : stats.out
  const netFlow = stats.in.completed - stats.out.completed

  const typeTabs = [
    { id: 'in', label: `Payment In (${stats.in.count})` },
    { id: 'out', label: `Payment Out (${stats.out.count})` },
  ]

  const modeOptions = [
    { value: 'all', label: 'All Modes' },
    { value: 'cash', label: 'Cash' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'card', label: 'Card' },
    { value: 'digital_wallet', label: 'Digital Wallet' },
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' },
  ]

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      completed: 'bg-green-100 text-green-700 border-green-200',
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      failed: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getPaymentModeIcon = (mode: string) => {
    switch (mode) {
      case 'cash':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
      case 'bank_transfer':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>
      case 'card':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
      case 'digital_wallet':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
      default:
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Payments" subtitle="Track payment in and payment out transactions">
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowPaymentModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            New Payment
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label={activeTab === 'in' ? 'Total Received' : 'Total Paid'}
            value={`Rs. ${currentStats.total.toLocaleString()}`}
            iconBg={activeTab === 'in' ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-red-500 to-rose-600'}
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Completed"
            value={`Rs. ${currentStats.completed.toLocaleString()}`}
            trend="Processed"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Pending"
            value={`Rs. ${currentStats.pending.toLocaleString()}`}
            trend={currentStats.pending > 0 ? 'Requires attention' : undefined}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            label="Net Flow"
            value={`Rs. ${netFlow.toLocaleString()}`}
            trend={netFlow >= 0 ? 'Positive' : 'Negative'}
            trendType={netFlow >= 0 ? 'up' : 'down'}
            iconBg="bg-gradient-to-br from-purple-500 to-purple-600"
          />
        </div>

        {/* Type Tabs */}
        <TabGroup tabs={typeTabs} activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as 'in' | 'out')} theme="orange" className="mb-6" />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search payments..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Mode:"
            value={modeFilter}
            onChange={setModeFilter}
            options={modeOptions}
          />
          <FilterSelect
            label="Status:"
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
          />
        </FilterBar>

        {/* Payments List */}
        {filteredPayments.length === 0 ? (
          <EmptyState
            icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            title="No payments found"
            description={`No ${activeTab === 'in' ? 'payment in' : 'payment out'} transactions match your search.`}
            actionLabel="New Payment"
            onAction={() => setShowPaymentModal(true)}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Receipt No.</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Date</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Party</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Phone</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Mode</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Account</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Amount (Rs. )</th>
                    <th className="text-center py-4 px-6 text-xs font-semibold text-gray-600">Status</th>
                    <th className="text-center py-4 px-6 text-xs font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-gray-900">{payment.receiptNo}</div>
                        {payment.relatedInvoice && (
                          <div className="text-xs text-gray-500">Ref: {payment.relatedInvoice}</div>
                        )}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">
                        {new Date(payment.date).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-medium text-gray-900">{payment.partyName}</div>
                        {payment.notes && <div className="text-xs text-gray-500">{payment.notes}</div>}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">{payment.partyPhone}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="text-gray-500">
                            {getPaymentModeIcon(payment.paymentMode)}
                          </div>
                          <span className="text-sm text-gray-900 capitalize">
                            {payment.paymentMode.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">{payment.account}</td>
                      <td className={`py-4 px-6 text-right font-bold ${activeTab === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                        {payment.amount.toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(payment.status)}`}>
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button className="p-2 hover:bg-blue-50 rounded-lg transition-colors group" title="View">
                            <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button className="p-2 hover:bg-green-50 rounded-lg transition-colors group" title="Print">
                            <svg className="w-5 h-5 text-gray-400 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
