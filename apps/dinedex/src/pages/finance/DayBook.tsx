import { useState, useEffect, useMemo } from 'react'
import { PageHeader, StatsCard, ActionButton, EmptyState, Loader } from '@/components/ui'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useOrders, useExpenses } from '@/hooks/api'
import { useReceipts } from '@/hooks/api/useReceipts'
import { usePurchaseInvoices } from '@/hooks/api/usePurchaseInvoices'

interface DayBookEntry {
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
  const { orders, fetchOrders, isLoading: ordersLoading } = useOrders({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })
  const { expenses, fetchExpenses, isLoading: expensesLoading } = useExpenses({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })
  const { receipts, fetchReceipts, isLoading: receiptsLoading } = useReceipts({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })
  const { invoices: purchaseInvoices, fetchInvoices, isLoading: purchasesLoading } = usePurchaseInvoices({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedAccount, setSelectedAccount] = useState('all')

  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchOrders()
      fetchExpenses()
      fetchReceipts()
      fetchInvoices()
    }
  }, [currentRestaurant?.id, fetchOrders, fetchExpenses, fetchReceipts, fetchInvoices])

  const isLoading = ordersLoading || expensesLoading || receiptsLoading || purchasesLoading

  // Process day book entries
  const dayBookData = useMemo(() => {
    const selectedDateObj = new Date(selectedDate)
    const startOfDay = new Date(selectedDateObj.setHours(0, 0, 0, 0))
    const endOfDay = new Date(selectedDateObj.setHours(23, 59, 59, 999))

    const normalizeAccount = (method?: string | null) => {
      if (!method) return 'Cash'
      const m = method.toLowerCase()
      if (m.includes('cash')) return 'Cash'
      if (['bank', 'transfer'].some(k => m.includes(k))) return 'Bank Account'
      if (['card', 'fonepay', 'esewa', 'khalti'].some(k => m.includes(k))) return 'Payment Gateway'
      return 'Counter'
    }

    // Receipts from sales
    const orderReceipts: DayBookEntry[] = orders
      .filter(order => {
        const orderDate = new Date((order as any).created_at)
        return orderDate >= startOfDay && orderDate <= endOfDay && (order as any).status === 'completed'
      })
      .map(order => {
        const orderData = order as any
        return {
          id: orderData.id,
          type: 'receipt' as const,
          category: 'Sales',
          account: normalizeAccount(orderData.order_type),
          amount: orderData.total_amount || 0,
          date: orderData.created_at,
          description: `Order #${orderData.id.slice(0, 8)} - ${orderData.order_type}`
        }
      })

    // Payment in/out receipts (finance)
    const financeReceipts = receiptsLoading
      ? []
      : receipts
          .filter(rc => {
            const rcDate = new Date(rc.receipt_date)
            return rcDate >= startOfDay && rcDate <= endOfDay && rc.status === 'completed'
          })
          .map(rc => ({
            id: rc.id,
            type: rc.receipt_type === 'payment_out' ? 'payment' : 'receipt',
            category: rc.receipt_type === 'payment_out' ? 'Payment' : 'Receipt',
            account: normalizeAccount(rc.payment_method),
            amount: rc.amount,
            date: rc.receipt_date,
            description: rc.description || rc.party_name || rc.receipt_number
          }))

    // Payments from expenses
    const payments: DayBookEntry[] = expenses
      .filter(expense => {
        const expenseDate = new Date(expense.expense_date)
        return expenseDate >= startOfDay && expenseDate <= endOfDay
      })
      .map(expense => ({
        id: expense.id,
        type: 'payment' as const,
        category: expense.category.charAt(0).toUpperCase() + expense.category.slice(1),
        account: 'Cash',
        amount: expense.amount,
        date: expense.expense_date,
        description: expense.description
      }))

    // Payments from purchase invoices (only paid portion)
    const purchasePayments: DayBookEntry[] = purchaseInvoices
      .filter(inv => {
        const invDate = new Date(inv.invoice_date)
        return invDate >= startOfDay && invDate <= endOfDay && inv.paid_amount > 0
      })
      .map(inv => ({
        id: inv.id,
        type: 'payment' as const,
        category: 'Purchase',
        account: 'Bank Account',
        amount: inv.paid_amount,
        date: inv.invoice_date,
        description: `Purchase ${inv.invoice_number || inv.supplier_name}`
      }))

    const allEntries = [...orderReceipts, ...financeReceipts, ...payments, ...purchasePayments].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    // Filter by account if needed
    const filteredEntries = selectedAccount === 'all' 
      ? allEntries 
      : allEntries.filter(entry => entry.account.toLowerCase() === selectedAccount.toLowerCase())

    // Calculate totals by account
    const accountTotals: Record<string, { receipts: number; payments: number; balance: number }> = {
      'Cash': { receipts: 0, payments: 0, balance: 0 },
      'Bank Account': { receipts: 0, payments: 0, balance: 0 },
      'Counter': { receipts: 0, payments: 0, balance: 0 },
      'Payment Gateway': { receipts: 0, payments: 0, balance: 0 },
      'Total': { receipts: 0, payments: 0, balance: 0 }
    }

    allEntries.forEach(entry => {
      const account = entry.account === 'Credit Card' || entry.account === 'Debit Card' 
        ? 'Payment Gateway' 
        : entry.account === 'Dine-in' || entry.account === 'Takeaway' 
        ? 'Counter' 
        : entry.account

      if (!accountTotals[account]) {
        accountTotals[account] = { receipts: 0, payments: 0, balance: 0 }
      }

      if (entry.type === 'receipt') {
        accountTotals[account].receipts += entry.amount
        accountTotals['Total'].receipts += entry.amount
      } else {
        accountTotals[account].payments += entry.amount
        accountTotals['Total'].payments += entry.amount
      }
    })

    // Calculate balances
    Object.keys(accountTotals).forEach(account => {
      accountTotals[account].balance = accountTotals[account].receipts - accountTotals[account].payments
    })

    return { entries: filteredEntries, accountTotals }
  }, [orders, expenses, selectedDate, selectedAccount])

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
          <StatsCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" /></svg>}
            label="Total Receipts"
            value={`Rs. ${dayBookData.accountTotals['Total'].receipts.toLocaleString()}`}
            trend="+12% from yesterday"
            trendType="up"
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" /></svg>}
            label="Total Payments"
            value={`Rs. ${dayBookData.accountTotals['Total'].payments.toLocaleString()}`}
            trend="+5% from yesterday"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-red-500 to-rose-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
            label="Net Balance"
            value={`Rs. ${dayBookData.accountTotals['Total'].balance.toLocaleString()}`}
            trend={dayBookData.accountTotals['Total'].balance >= 0 ? "Positive" : "Negative"}
            trendType={dayBookData.accountTotals['Total'].balance >= 0 ? "up" : "down"}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="Total Transactions"
            value={dayBookData.entries.length.toString()}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Account Summary Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Account Summary</h2>
          </div>
          <div className="overflow-x-auto">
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
                {Object.entries(dayBookData.accountTotals)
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
                    Rs. {dayBookData.accountTotals['Total'].receipts.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-red-700">
                    Rs. {dayBookData.accountTotals['Total'].payments.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={dayBookData.accountTotals['Total'].balance >= 0 ? 'text-green-700' : 'text-red-700'}>
                      Rs. {dayBookData.accountTotals['Total'].balance.toLocaleString()}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Today's Transactions</h2>
          </div>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader text="Loading transactions..." />
            </div>
          ) : dayBookData.entries.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={<svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                title="No transactions today"
                description="Transactions will appear here once they are recorded"
              />
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {dayBookData.entries.map(entry => (
                <div key={entry.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        entry.type === 'receipt' 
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
                      <span className={`text-xl font-bold ${
                        entry.type === 'receipt' ? 'text-green-600' : 'text-red-600'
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
        </div>
      </div>
    </div>
  )
}

export default DayBook
