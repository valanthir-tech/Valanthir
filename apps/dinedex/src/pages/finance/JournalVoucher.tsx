// ============================================================================
// JOURNAL VOUCHER PAGE
// Manages journal entries with double-entry accounting validation
// ============================================================================

import { useState, useEffect } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { PageHeader, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { MetricCard } from '@/components/dashboard'
import { FilterBar, FilterSearch, FilterSelect } from '@/components/ui/FilterBar'
import { useJournalVouchers, type JournalVoucher as JVType, type VoucherType, type JournalEntryInput } from '@/hooks/api/useJournalVouchers'
import { useAccountHeads } from '@/hooks/api/useAccountHeads'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { toast } from 'sonner'

// ============================================================================
// JOURNAL VOUCHER FORM MODAL
// ============================================================================

interface VoucherFormProps {
  isOpen: boolean
  onClose: () => void
  restaurantId: string
  onSuccess: () => void
}

function VoucherFormModal({ isOpen, onClose, restaurantId, onSuccess }: VoucherFormProps) {
  const { createVoucher, generateVoucherNumber, validateEntries, isLoading } = useJournalVouchers({ restaurantId, autoFetch: false })
  const { accounts, fetchAccounts } = useAccountHeads({ restaurantId, autoFetch: false })

  const [voucherNumber, setVoucherNumber] = useState('')
  const [voucherType, setVoucherType] = useState<VoucherType>('journal')
  const [voucherDate, setVoucherDate] = useState(new Date().toISOString().split('T')[0])
  const [description, setDescription] = useState('')
  const [notes, setNotes] = useState('')
  const [entries, setEntries] = useState<JournalEntryInput[]>([
    { account_id: '', account_name: '', account_type: 'expense', debit_amount: 0, credit_amount: 0, narration: '' },
    { account_id: '', account_name: '', account_type: 'expense', debit_amount: 0, credit_amount: 0, narration: '' }
  ])

  useEffect(() => {
    if (isOpen) {
      generateVoucherNumber(voucherType).then(setVoucherNumber)
      fetchAccounts(true)
      setEntries([
        { account_id: '', account_name: '', account_type: 'expense', debit_amount: 0, credit_amount: 0, narration: '' },
        { account_id: '', account_name: '', account_type: 'expense', debit_amount: 0, credit_amount: 0, narration: '' }
      ])
      setDescription('')
      setNotes('')
    }
  }, [isOpen, voucherType, generateVoucherNumber, fetchAccounts])

  const addEntry = () => {
    setEntries([...entries, { account_id: '', account_name: '', account_type: 'expense', debit_amount: 0, credit_amount: 0, narration: '' }])
  }

  const removeEntry = (index: number) => {
    if (entries.length > 2) {
      setEntries(entries.filter((_, i) => i !== index))
    }
  }

  const updateEntry = (index: number, field: keyof JournalEntryInput, value: string | number) => {
    const newEntries = [...entries]
    // When updating account_id, also update account_name and account_type
    if (field === 'account_id') {
      const accountId = String(value)
      const selectedAccount = accounts.find(acc => acc.id === accountId)
      newEntries[index] = {
        ...newEntries[index],
        account_id: accountId,
        account_name: selectedAccount?.name || '',
        account_type: (selectedAccount?.account_type as 'asset' | 'liability' | 'equity' | 'revenue' | 'expense') || 'expense'
      }
    } else {
      newEntries[index] = { ...newEntries[index], [field]: value } as JournalEntryInput
    }
    setEntries(newEntries)
  }

  const getTotals = () => {
    const totalDebit = entries.reduce((sum, e) => sum + (e.debit_amount || 0), 0)
    const totalCredit = entries.reduce((sum, e) => sum + (e.credit_amount || 0), 0)
    return { totalDebit, totalCredit, isBalanced: Math.abs(totalDebit - totalCredit) < 0.01 }
  }

  const handleSubmit = async (e: React.FormEvent, saveAsDraft = true) => {
    e.preventDefault()

    // Filter out empty entries
    const validEntries = entries.filter(e => e.account_id && (e.debit_amount > 0 || e.credit_amount > 0))

    if (validEntries.length < 2) {
      toast.error('At least two entries with amounts are required')
      return
    }

    const validation = validateEntries(validEntries)
    if (!validation.valid) {
      toast.error(validation.error || 'Invalid entries')
      return
    }

    if (!description.trim()) {
      toast.error('Description is required')
      return
    }

    const result = await createVoucher({
      voucher_type: voucherType,
      voucher_date: voucherDate,
      description: description.trim(),
      notes: notes.trim() || undefined,
      entries: validEntries
    }, saveAsDraft)

    if (result.success) {
      toast.success(saveAsDraft ? 'Voucher saved as draft' : 'Voucher posted successfully')
      onSuccess()
      onClose()
    } else {
      toast.error(result.error || 'Failed to create voucher')
    }
  }

  const { totalDebit, totalCredit, isBalanced } = getTotals()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Journal Voucher</DialogTitle>
        </DialogHeader>

        <form onSubmit={(e) => handleSubmit(e, true)} className="space-y-6">
          {/* Header Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Voucher No.</label>
              <input
                type="text"
                value={voucherNumber}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={voucherType}
                onChange={e => setVoucherType(e.target.value as VoucherType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="journal">Journal Entry</option>
                <option value="contra">Contra Entry</option>
                <option value="adjustment">Adjustment</option>
                <option value="opening">Opening Balance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={voucherDate}
                onChange={e => setVoucherDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Enter voucher description"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          {/* Entries Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">Account Entries</label>
              <button
                type="button"
                onClick={addEntry}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium"
              >
                + Add Row
              </button>
            </div>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600">Account</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600">Narration</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 w-32">Debit</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 w-32">Credit</th>
                    <th className="w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {entries.map((entry, index) => (
                    <tr key={index}>
                      <td className="py-2 px-4">
                        <select
                          value={entry.account_id}
                          onChange={e => updateEntry(index, 'account_id', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Select account...</option>
                          {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>
                              {acc.code} - {acc.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="text"
                          value={entry.narration || ''}
                          onChange={e => updateEntry(index, 'narration', e.target.value)}
                          placeholder="Description..."
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={entry.debit_amount || ''}
                          onChange={e => {
                            updateEntry(index, 'debit_amount', parseFloat(e.target.value) || 0)
                            if (parseFloat(e.target.value) > 0) {
                              updateEntry(index, 'credit_amount', 0)
                            }
                          }}
                          placeholder="0.00"
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={entry.credit_amount || ''}
                          onChange={e => {
                            updateEntry(index, 'credit_amount', parseFloat(e.target.value) || 0)
                            if (parseFloat(e.target.value) > 0) {
                              updateEntry(index, 'debit_amount', 0)
                            }
                          }}
                          placeholder="0.00"
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="py-2 px-2">
                        {entries.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeEntry(index)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 border-t-2 border-gray-300">
                  <tr className="font-bold">
                    <td colSpan={2} className="py-3 px-4 text-right">Total:</td>
                    <td className={`py-3 px-4 text-right ${totalDebit > 0 ? 'text-blue-600' : 'text-gray-400'}`}>
                      Rs. {totalDebit.toLocaleString()}
                    </td>
                    <td className={`py-3 px-4 text-right ${totalCredit > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                      Rs. {totalCredit.toLocaleString()}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Balance Indicator */}
            <div className={`mt-2 p-2 rounded-lg flex items-center gap-2 text-sm ${isBalanced ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {isBalanced ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Balanced - Debit equals Credit
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Difference: Rs. {Math.abs(totalDebit - totalCredit).toLocaleString()}
                </>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              placeholder="Optional notes..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !isBalanced}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={(e) => handleSubmit(e as any, false)}
              disabled={isLoading || !isBalanced}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Post Entry'}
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

export default function JournalVoucher() {
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''

  const { vouchers, isLoading, error, fetchVouchers, postVoucher, cancelVoucher, getStats } = useJournalVouchers({
    restaurantId,
    autoFetch: true
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showVoucherModal, setShowVoucherModal] = useState(false)

  const filteredEntries = vouchers.filter(entry => {
    const matchesSearch = entry.voucher_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === 'all' || entry.voucher_type === typeFilter
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const stats = getStats()

  const statusTabs = [
    { id: 'all', label: `All (${vouchers.length})` },
    { id: 'draft', label: `Draft (${stats.draftCount})` },
    { id: 'posted', label: `Posted (${stats.postedCount})` },
    { id: 'cancelled', label: `Cancelled (${stats.cancelledCount})` },
  ]

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'journal', label: 'Journal Entry' },
    { value: 'contra', label: 'Contra Entry' },
    { value: 'adjustment', label: 'Adjustment Entry' },
    { value: 'opening', label: 'Opening Balance' },
  ]

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      posted: 'bg-green-100 text-green-700 border-green-200',
      draft: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const handlePostVoucher = async (voucher: JVType) => {
    if (!confirm(`Post voucher ${voucher.voucher_number}? This action cannot be undone.`)) return

    const result = await postVoucher(voucher.id)
    if (result.success) {
      toast.success('Voucher posted successfully')
    } else {
      toast.error(result.error || 'Failed to post voucher')
    }
  }

  const handleCancelVoucher = async (voucher: JVType) => {
    if (!confirm(`Cancel voucher ${voucher.voucher_number}?`)) return

    const result = await cancelVoucher(voucher.id, 'Cancelled by user')
    if (result.success) {
      toast.success('Voucher cancelled')
    } else {
      toast.error(result.error || 'Failed to cancel voucher')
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

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            label="Total Entries"
            value={stats.totalVouchers.toString()}
            trend="All vouchers"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Posted Entries"
            value={stats.postedCount.toString()}
            trend="Finalized"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-green-500 to-green-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            label="Total Debit"
            value={`Rs. ${stats.totalDebit.toLocaleString()}`}
            trend="Debit side"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <MetricCard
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

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading journal entries...</p>
          </div>
        ) : filteredEntries.length === 0 ? (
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
                        <h3 className="font-bold text-gray-900">{entry.voucher_number}</h3>
                        <p className="text-sm text-gray-500">{new Date(entry.voucher_date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(entry.status)}`}>
                        {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                      </span>
                      {entry.status === 'draft' && (
                        <button
                          onClick={() => handlePostVoucher(entry)}
                          className="p-2 hover:bg-green-50 rounded-lg text-green-600"
                          title="Post Entry"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      )}
                      {entry.status !== 'cancelled' && (
                        <button
                          onClick={() => handleCancelVoucher(entry)}
                          className="p-2 hover:bg-red-50 rounded-lg text-red-600"
                          title="Cancel Entry"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-700 font-medium mb-1">{entry.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="capitalize">{entry.voucher_type.replace('_', ' ')}</span>
                  </div>
                </div>

                {/* Accounting Entries Table */}
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-3 text-xs font-semibold text-gray-600">Account</th>
                          <th className="text-left py-3 px-3 text-xs font-semibold text-gray-600">Narration</th>
                          <th className="text-right py-3 px-3 text-xs font-semibold text-gray-600">Debit (Rs.)</th>
                          <th className="text-right py-3 px-3 text-xs font-semibold text-gray-600">Credit (Rs.)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {entry.entries?.map((acc) => (
                          <tr key={acc.id} className="hover:bg-gray-50">
                            <td className="py-3 px-3 font-medium text-gray-900">
                              {acc.account_name || 'Unknown Account'}
                            </td>
                            <td className="py-3 px-3 text-sm text-gray-600">{acc.narration || '-'}</td>
                            <td className="py-3 px-3 text-right font-semibold text-blue-600">
                              {acc.debit_amount > 0 ? acc.debit_amount.toLocaleString() : '-'}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-orange-600">
                              {acc.credit_amount > 0 ? acc.credit_amount.toLocaleString() : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50 font-bold border-t-2 border-gray-300">
                          <td colSpan={2} className="py-3 px-3 text-right">Total:</td>
                          <td className="py-3 px-3 text-right text-blue-600">Rs. {entry.total_debit.toLocaleString()}</td>
                          <td className="py-3 px-3 text-right text-orange-600">Rs. {entry.total_credit.toLocaleString()}</td>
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
                <li>• <strong>Opening Balance:</strong> Set up initial account balances</li>
                <li>• Total Debit must equal Total Credit for balanced entries</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Voucher Form Modal */}
        <VoucherFormModal
          isOpen={showVoucherModal}
          onClose={() => setShowVoucherModal(false)}
          restaurantId={restaurantId}
          onSuccess={() => fetchVouchers()}
        />
      </div>
    </div>
  )
}
