import { useState } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { FilterBar, FilterSearch, FilterSelect } from '@/components/ui/FilterBar'

interface JournalEntry {
  id: string
  voucherNo: string
  date: string
  type: 'journal' | 'contra' | 'adjustment'
  description: string
  entries: AccountEntry[]
  totalDebit: number
  totalCredit: number
  status: 'draft' | 'posted' | 'cancelled'
  createdBy: string
  createdAt: string
  notes: string
}

interface AccountEntry {
  id: string
  accountName: string
  accountType: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
  debit: number
  credit: number
  narration: string
}

export default function JournalVoucher() {
  const { currentRestaurant, user } = useSupabaseAuth()

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showVoucherModal, setShowVoucherModal] = useState(false)
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null)

  // Mock data - Replace with actual API calls
  const mockJournalEntries: JournalEntry[] = [
    {
      id: '1',
      voucherNo: 'JV-2024-001',
      date: new Date().toISOString().split('T')[0],
      type: 'journal',
      description: 'Opening balance adjustment',
      entries: [
        {
          id: '1',
          accountName: 'Cash',
          accountType: 'asset',
          debit: 50000,
          credit: 0,
          narration: 'Opening cash balance',
        },
        {
          id: '2',
          accountName: 'Owner Capital',
          accountType: 'equity',
          debit: 0,
          credit: 50000,
          narration: 'Initial capital investment',
        },
      ],
      totalDebit: 50000,
      totalCredit: 50000,
      status: 'posted',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
      notes: 'Restaurant opening balance',
    },
    {
      id: '2',
      voucherNo: 'JV-2024-002',
      date: new Date().toISOString().split('T')[0],
      type: 'adjustment',
      description: 'Depreciation for kitchen equipment',
      entries: [
        {
          id: '1',
          accountName: 'Depreciation Expense',
          accountType: 'expense',
          debit: 5000,
          credit: 0,
          narration: 'Monthly depreciation - Kitchen equipment',
        },
        {
          id: '2',
          accountName: 'Accumulated Depreciation',
          accountType: 'asset',
          debit: 0,
          credit: 5000,
          narration: 'Accumulated depreciation contra account',
        },
      ],
      totalDebit: 5000,
      totalCredit: 5000,
      status: 'posted',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
      notes: 'Monthly depreciation entry',
    },
  ]

  const filteredEntries = mockJournalEntries.filter(entry => {
    const matchesSearch = entry.voucherNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === 'all' || entry.type === typeFilter
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const stats = {
    total: mockJournalEntries.length,
    posted: mockJournalEntries.filter(e => e.status === 'posted').length,
    draft: mockJournalEntries.filter(e => e.status === 'draft').length,
    totalDebit: mockJournalEntries.filter(e => e.status === 'posted').reduce((sum, e) => sum + e.totalDebit, 0),
    totalCredit: mockJournalEntries.filter(e => e.status === 'posted').reduce((sum, e) => sum + e.totalCredit, 0),
  }

  const statusTabs = [
    { id: 'all', label: `All (${mockJournalEntries.length})` },
    { id: 'draft', label: `Draft (${stats.draft})` },
    { id: 'posted', label: `Posted (${stats.posted})` },
    { id: 'cancelled', label: `Cancelled (${mockJournalEntries.filter(e => e.status === 'cancelled').length})` },
  ]

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'journal', label: 'Journal Entry' },
    { value: 'contra', label: 'Contra Entry' },
    { value: 'adjustment', label: 'Adjustment Entry' },
  ]

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      posted: 'bg-green-100 text-green-700 border-green-200',
      draft: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'asset': return 'bg-blue-100 text-blue-700'
      case 'liability': return 'bg-red-100 text-red-700'
      case 'equity': return 'bg-purple-100 text-purple-700'
      case 'revenue': return 'bg-green-100 text-green-700'
      case 'expense': return 'bg-orange-100 text-orange-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Journal Voucher" subtitle="Record manual accounting entries and adjustments">
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowVoucherModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            New Entry
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            label="Total Entries"
            value={stats.total.toString()}
            trend="All vouchers"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Posted Entries"
            value={stats.posted.toString()}
            trend="Finalized"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-green-500 to-green-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            label="Total Debit"
            value={`Rs. ${stats.totalDebit.toLocaleString()}`}
            trend="Debit side"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>}
            label="Total Credit"
            value={`Rs. ${stats.totalCredit.toLocaleString()}`}
            trend="Credit side"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-orange-500 to-orange-600"
          />
        </div>

        {/* Status Tabs */}
        <TabGroup tabs={statusTabs} activeTab={statusFilter} onTabChange={setStatusFilter} theme="orange" className="mb-6" />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search vouchers..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Type:"
            value={typeFilter}
            onChange={setTypeFilter}
            options={typeOptions}
          />
        </FilterBar>

        {/* Journal Entries List */}
        {filteredEntries.length === 0 ? (
          <EmptyState
            icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            title="No journal entries found"
            description="Create your first journal voucher to start recording manual transactions."
            actionLabel="New Entry"
            onAction={() => setShowVoucherModal(true)}
          />
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                {/* Entry Header */}
                <div className="border-b border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-orange-100 p-2 rounded-lg">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{entry.voucherNo}</h3>
                        <p className="text-sm text-gray-500">{new Date(entry.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(entry.status)}`}>
                      {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-gray-700 font-medium mb-1">{entry.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="capitalize">{entry.type.replace('_', ' ')}</span>
                    <span>•</span>
                    <span>By {entry.createdBy}</span>
                  </div>
                </div>

                {/* Accounting Entries Table */}
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-3 text-xs font-semibold text-gray-600">Account Name</th>
                          <th className="text-left py-3 px-3 text-xs font-semibold text-gray-600">Type</th>
                          <th className="text-left py-3 px-3 text-xs font-semibold text-gray-600">Narration</th>
                          <th className="text-right py-3 px-3 text-xs font-semibold text-gray-600">Debit (Rs. )</th>
                          <th className="text-right py-3 px-3 text-xs font-semibold text-gray-600">Credit (Rs. )</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {entry.entries.map((acc) => (
                          <tr key={acc.id} className="hover:bg-gray-50">
                            <td className="py-3 px-3 font-medium text-gray-900">{acc.accountName}</td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getAccountTypeColor(acc.accountType)}`}>
                                {acc.accountType.charAt(0).toUpperCase() + acc.accountType.slice(1)}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-sm text-gray-600">{acc.narration}</td>
                            <td className="py-3 px-3 text-right font-semibold text-blue-600">
                              {acc.debit > 0 ? acc.debit.toLocaleString() : '-'}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-orange-600">
                              {acc.credit > 0 ? acc.credit.toLocaleString() : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50 font-bold border-t-2 border-gray-300">
                          <td colSpan={3} className="py-3 px-3 text-right">Total:</td>
                          <td className="py-3 px-3 text-right text-blue-600">Rs. {entry.totalDebit.toLocaleString()}</td>
                          <td className="py-3 px-3 text-right text-orange-600">Rs. {entry.totalCredit.toLocaleString()}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  {entry.notes && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                      <p className="text-sm text-gray-700"><span className="font-semibold">Notes:</span> {entry.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Card */}
        <div className="mt-6 bg-blue-50 rounded-2xl p-6 border border-blue-100">
          <div className="flex items-start gap-4">
            <div className="bg-blue-500 p-3 rounded-xl flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-2">Journal Entry Guidelines</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• <strong>Journal Entry:</strong> Record general accounting transactions</li>
                <li>• <strong>Contra Entry:</strong> Transfer funds between cash/bank accounts</li>
                <li>• <strong>Adjustment Entry:</strong> Record depreciation, accruals, provisions</li>
                <li>• Total Debit must equal Total Credit for balanced entries</li>
                <li>• Post entries to finalize and update account balances</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
