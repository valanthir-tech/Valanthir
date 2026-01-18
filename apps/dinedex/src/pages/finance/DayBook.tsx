import { useState, useEffect } from 'react'
import { PageHeader, ActionButton, EmptyState, Loader } from '@/components/ui'
import { MetricCard, TableCard } from '@/components/dashboard'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useDaybookSummary } from '@/hooks/api'

// ============================================================================
// DAY BOOK COMPONENT
// Now uses database-side aggregation via daily_daybook_summary view
// This is a major performance improvement over the previous client-side loops
// ============================================================================

interface DisplayEntry {
  id: string
  type: 'receipt' | 'payment'
  category: string
  account: string
  amount: number
  date: string
  description: string
}

const DayBook = () => {
  const { currentRestaurant } = useSupabaseAuth()
  const toast = useToast()

  // Use the new optimized hook that queries the database view
  const {
    formattedEntries,
    accountTotals,
    totalReceipts,
    totalPayments,
    netBalance,
    isLoading,
    fetchDaybookForDate
  } = useDaybookSummary({
    restaurantId: currentRestaurant?.id || ''
  })

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedAccount, setSelectedAccount] = useState('all')

  // Fetch data when date or restaurant changes
  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchDaybookForDate(selectedDate, selectedAccount)
    }
  }, [currentRestaurant?.id, selectedDate, selectedAccount, fetchDaybookForDate])

  // Filter entries by account (already filtered at DB level, but keep for UI consistency)
  const filteredEntries = selectedAccount === 'all'
    ? formattedEntries
    : formattedEntries.filter(entry => entry.account.toLowerCase() === selectedAccount.toLowerCase())

  // Add Total row to account totals for display
  const displayAccountTotals = {
    ...accountTotals,
    'Total': { receipts: totalReceipts, payments: totalPayments, balance: netBalance }
  }

  const accounts = ['all', 'Cash', 'Bank Account', 'Counter', 'Payment Gateway']

  const handleCloseDay = () => {
    toast.success('Day closed successfully!')
  }

  const handleExportPDF = () => {
    toast.info('Exporting day book to PDF...')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Day Book"
          subtitle="Daily cash flow and transaction summary"
        >
          <div className="flex flex-wrap gap-2">
            <ActionButton
              variant="outline"
              size="md"
              onClick={handleExportPDF}
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            >
              Export
            </ActionButton>
            <ActionButton
              variant="primary"
              size="md"
              onClick={handleCloseDay}
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            >
              Close Day
            </ActionButton>
          </div>
        </PageHeader>

        {/* Date & Account Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Account</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              >
                {accounts.map(account => (
                  <option key={account} value={account}>
                    {account === 'all' ? 'All Accounts' : account}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" /></svg>}
            label="Total Receipts"
            value={`Rs. ${totalReceipts.toLocaleString()}`}
            trend="+12% from yesterday"
            trendType="up"
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <MetricCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" /></svg>}
            label="Total Payments"
            value={`Rs. ${totalPayments.toLocaleString()}`}
            trend="+5% from yesterday"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <MetricCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
            label="Net Balance"
            value={`Rs. ${netBalance.toLocaleString()}`}
            trend={netBalance >= 0 ? "Positive" : "Negative"}
            trendType={netBalance >= 0 ? "up" : "down"}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <MetricCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="Total Transactions"
            value={filteredEntries.length.toString()}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Account Summary Table */}
        <div className="mb-6">
          <TableCard title="Account Summary">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Account</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-gray-900">Receipts</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-gray-900">Payments</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-gray-900">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(displayAccountTotals)
                  .filter(([account]) => account !== 'Total')
                  .map(([account, totals]) => (
                    <tr key={account} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-900">{account}</span>
                      </td>
                      <td className="px-6 py-4 text-right text-green-600 font-semibold">
                        Rs. {totals.receipts.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right text-red-600 font-semibold">
                        Rs. {totals.payments.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-bold ${totals.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          Rs. {totals.balance.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))}
                <tr className="bg-orange-50 font-bold border-t-2 border-orange-200">
                  <td className="px-6 py-4 text-gray-900">Total</td>
                  <td className="px-6 py-4 text-right text-green-700">
                    Rs. {displayAccountTotals['Total'].receipts.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-red-700">
                    Rs. {displayAccountTotals['Total'].payments.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={displayAccountTotals['Total'].balance >= 0 ? 'text-green-700' : 'text-red-700'}>
                      Rs. {displayAccountTotals['Total'].balance.toLocaleString()}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </TableCard>
        </div>

        {/* Transactions List */}
        <TableCard title="Today's Transactions">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader text="Loading transactions..." />
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={<svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                title="No transactions today"
                description="Transactions will appear here once they are recorded"
              />
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredEntries.map((entry: DisplayEntry) => (
                <div key={entry.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${entry.type === 'receipt'
                        ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                        : 'bg-gradient-to-br from-red-500 to-rose-600'
                        } text-white`}>
                        {entry.type === 'receipt' ? (
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" /></svg>
                        ) : (
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" /></svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{entry.category}</h3>
                        <p className="text-sm text-gray-600">{entry.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500">{entry.account}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500">
                            {new Date(entry.date).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xl font-bold ${entry.type === 'receipt' ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {entry.type === 'receipt' ? '+' : '-'}Rs. {entry.amount.toLocaleString()}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        {entry.type === 'receipt' ? 'Receipt' : 'Payment'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TableCard>
      </div>
    </div>
  )
}

export default DayBook
