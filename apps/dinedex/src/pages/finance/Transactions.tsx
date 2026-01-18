import { useState, useEffect, useMemo } from 'react'
import { PageHeader, TabGroup, ActionButton, EmptyState, CustomSelect, Loader } from '@/components/ui'
import { MetricCard, TableCard } from '@/components/dashboard'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useOrders, useExpenses } from '@/hooks/api'
import { usePurchaseInvoices } from '@/hooks/api/usePurchaseInvoices'

interface Transaction {
  id: string
  entryDate: string
  txnDate: string
  txnNo: string
  particular: string
  txnType: 'Sales' | 'Purchase' | 'Income' | 'Expense' | 'Payment In' | 'Payment Out'
  parties: string
  pmtMode: string
  amount: number
  status: 'completed' | 'pending' | 'cancelled'
  entryBy: string
}

const Transactions = () => {
  const { currentRestaurant, user } = useSupabaseAuth()
  const toast = useToast()
  const { orders, fetchOrders, isLoading: ordersLoading } = useOrders({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })
  const { expenses, fetchExpenses, isLoading: expensesLoading } = useExpenses({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })
  const { invoices: purchaseInvoices, fetchInvoices: fetchPurchaseInvoices, isLoading: purchasesLoading } = usePurchaseInvoices({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })

  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTxnType, setFilterTxnType] = useState('all')

  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchOrders()
      fetchExpenses()
      fetchPurchaseInvoices()
    }
  }, [currentRestaurant?.id, fetchOrders, fetchExpenses, fetchPurchaseInvoices])

  const isLoading = ordersLoading || expensesLoading || purchasesLoading

  // Transform data into transactions
  const transactions = useMemo<Transaction[]>(() => {
    const txns: Transaction[] = []

    // Sales transactions from orders
    orders.forEach(order => {
      txns.push({
        id: order.id,
        entryDate: order.created_at,
        txnDate: order.created_at,
        txnNo: order.id.slice(0, 8).toUpperCase(),
        particular: `Order - ${order.order_type}`,
        txnType: 'Sales',
        parties: 'Walk-in Customer',
        pmtMode: order.payment_status === 'paid' ? 'Cash' : 'Pending',
        amount: order.total_amount || 0,
        status: order.status === 'completed' ? 'completed' : order.status === 'cancelled' ? 'cancelled' : 'pending',
        entryBy: user?.email || 'System'
      })
    })

    // Expense transactions
    expenses.forEach(expense => {
      txns.push({
        id: expense.id,
        entryDate: expense.created_at,
        txnDate: expense.expense_date,
        txnNo: expense.id.slice(0, 8).toUpperCase(),
        particular: expense.description,
        txnType: 'Expense',
        parties: expense.vendor_name || 'General Expense',
        pmtMode: 'Cash',
        amount: expense.amount,
        status: expense.status === 'paid' ? 'completed' : 'pending',
        entryBy: user?.email || 'System'
      })
    })

    // Purchase transactions
    purchaseInvoices.forEach(invoice => {
      txns.push({
        id: invoice.id,
        entryDate: invoice.created_at,
        txnDate: invoice.invoice_date,
        txnNo: invoice.invoice_number,
        particular: `Purchase - ${invoice.supplier_invoice_number || 'No Ref'}`,
        txnType: 'Purchase',
        parties: invoice.supplier_name,
        pmtMode: 'Bank Transfer', // Default for purchase
        amount: invoice.total_amount,
        status: invoice.status === 'confirmed' ? 'completed' : invoice.status === 'cancelled' ? 'cancelled' : 'pending',
        entryBy: invoice.created_by || user?.email || 'System'
      })
    })

    return txns.sort((a, b) => new Date(b.txnDate).getTime() - new Date(a.txnDate).getTime())
  }, [orders, expenses, purchaseInvoices, user])

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(txn => {
      const typeMatch = activeTab === 'all' || txn.txnType.toLowerCase() === activeTab.toLowerCase()
      const txnTypeFilter = filterTxnType === 'all' || txn.txnType === filterTxnType
      const searchMatch =
        txn.txnNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.particular.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.parties.toLowerCase().includes(searchQuery.toLowerCase())
      return typeMatch && txnTypeFilter && searchMatch
    })
  }, [transactions, activeTab, filterTxnType, searchQuery])

  // Calculate stats
  const stats = useMemo(() => {
    const salesCount = transactions.filter(t => t.txnType === 'Sales').length
    const salesAmount = transactions.filter(t => t.txnType === 'Sales').reduce((sum, t) => sum + t.amount, 0)
    const expenseAmount = transactions.filter(t => t.txnType === 'Expense').reduce((sum, t) => sum + t.amount, 0)
    const purchaseAmount = transactions.filter(t => t.txnType === 'Purchase').reduce((sum, t) => sum + t.amount, 0)
    const incomeAmount = transactions.filter(t => t.txnType === 'Income').reduce((sum, t) => sum + t.amount, 0)
    const paymentInAmount = transactions.filter(t => t.txnType === 'Payment In').reduce((sum, t) => sum + t.amount, 0)
    const paymentOutAmount = transactions.filter(t => t.txnType === 'Payment Out').reduce((sum, t) => sum + t.amount, 0)

    return {
      salesCount,
      salesAmount,
      expenseAmount,
      purchaseAmount,
      incomeAmount,
      paymentInAmount,
      paymentOutAmount
    }
  }, [transactions])

  const tabs = [
    { id: 'all', label: 'All', count: transactions.length },
    { id: 'sales', label: 'Sales', count: stats.salesCount },
    { id: 'expense', label: 'Expenses', count: transactions.filter(t => t.txnType === 'Expense').length },
    { id: 'income', label: 'Income', count: transactions.filter(t => t.txnType === 'Income').length },
    { id: 'payment in', label: 'Payment In', count: transactions.filter(t => t.txnType === 'Payment In').length },
    { id: 'payment out', label: 'Payment Out', count: transactions.filter(t => t.txnType === 'Payment Out').length },
  ]

  const txnTypes = ['all', 'Sales', 'Purchase', 'Income', 'Expense', 'Payment In', 'Payment Out']

  const getTxnTypeIcon = (type: string) => {
    const icons: Record<string, JSX.Element> = {
      'Sales': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      'Purchase': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>,
      'Income': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      'Expense': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      'Payment In': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" /></svg>,
      'Payment Out': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" /></svg>,
    }
    return icons[type] || <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
  }

  const getTxnTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'Sales': 'from-purple-500 to-indigo-600',
      'Purchase': 'from-orange-500 to-amber-600',
      'Income': 'from-green-500 to-emerald-600',
      'Expense': 'from-red-500 to-rose-600',
      'Payment In': 'from-teal-500 to-cyan-600',
      'Payment Out': 'from-pink-500 to-purple-600',
    }
    return colors[type] || 'from-gray-500 to-gray-600'
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      completed: 'bg-green-100 text-green-700 border-green-200',
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Transactions"
          subtitle="Track all financial transactions in one place"
        >
          <div className="flex gap-2">
            <ActionButton
              variant="outline"
              size="md"
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>}
            >
              Filter
            </ActionButton>
          </div>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
          <MetricCard
            icon={getTxnTypeIcon('Sales')}
            label="Sales"
            value={`Rs. ${stats.salesAmount.toLocaleString()}`}
            iconBg={`bg-gradient-to-br ${getTxnTypeColor('Sales')}`}
          />
          <MetricCard
            icon={getTxnTypeIcon('Purchase')}
            label="Purchase"
            value={`Rs. ${stats.purchaseAmount.toLocaleString()}`}
            iconBg={`bg-gradient-to-br ${getTxnTypeColor('Purchase')}`}
          />
          <MetricCard
            icon={getTxnTypeIcon('Income')}
            label="Income"
            value={`Rs. ${stats.incomeAmount.toLocaleString()}`}
            iconBg={`bg-gradient-to-br ${getTxnTypeColor('Income')}`}
          />
          <MetricCard
            icon={getTxnTypeIcon('Expense')}
            label="Expenses"
            value={`Rs. ${stats.expenseAmount.toLocaleString()}`}
            iconBg={`bg-gradient-to-br ${getTxnTypeColor('Expense')}`}
          />
          <MetricCard
            icon={getTxnTypeIcon('Payment In')}
            label="Payment In"
            value={`Rs. ${stats.paymentInAmount.toLocaleString()}`}
            iconBg={`bg-gradient-to-br ${getTxnTypeColor('Payment In')}`}
          />
          <MetricCard
            icon={getTxnTypeIcon('Payment Out')}
            label="Payment Out"
            value={`Rs. ${stats.paymentOutAmount.toLocaleString()}`}
            iconBg={`bg-gradient-to-br ${getTxnTypeColor('Payment Out')}`}
          />
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <TabGroup
            tabs={[
              { id: 'all', label: `All (${transactions.length})` },
              { id: 'sales', label: `Sales (${stats.salesCount})` },
              { id: 'purchase', label: `Purchase (${transactions.filter(t => t.txnType === 'Purchase').length})` },
              { id: 'expense', label: `Expenses (${transactions.filter(t => t.txnType === 'Expense').length})` },
              { id: 'income', label: `Income (${transactions.filter(t => t.txnType === 'Income').length})` },
              { id: 'payment in', label: `Payment In (${transactions.filter(t => t.txnType === 'Payment In').length})` },
              { id: 'payment out', label: `Payment Out (${transactions.filter(t => t.txnType === 'Payment Out').length})` },
            ]}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by transaction number, party, or description..."
          />
          <div className="flex gap-3">
            <select
              value={filterTxnType}
              onChange={(e) => setFilterTxnType(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
            >
              {txnTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All Types' : type}
                </option>
              ))}
            </select>
          </div>
        </FilterBar>

        {/* Transactions Table */}
        <TableCard title="Recent Transactions">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader text="Loading transactions..." />
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={<svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                title="No transactions found"
                description="Create a new transaction or import data to get started"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">SN</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Entry Date</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">TXN Date</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">TXN No</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Particular</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">TXN Type</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Parties</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">PMT Mode</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-gray-900">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Entry By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTransactions.map((txn, index) => (
                    <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-600">{index + 1}</td>
                      <td className="px-6 py-4 text-gray-900">
                        {new Date(txn.entryDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-gray-900">
                        {new Date(txn.txnDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-semibold text-gray-900">{txn.txnNo}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-900">{txn.particular}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getTxnTypeColor(txn.txnType)} text-white flex items-center justify-center`}>
                            {getTxnTypeIcon(txn.txnType)}
                          </div>
                          <span className="font-semibold text-gray-900">{txn.txnType}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-900">{txn.parties}</td>
                      <td className="px-6 py-4 text-gray-600">{txn.pmtMode}</td>
                      <td className="px-6 py-4 text-right font-bold text-gray-900">
                        Rs. {txn.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(txn.status)}`}>
                          {txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">{txn.entryBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TableCard>

        <div className="mt-4 text-center text-sm text-gray-500">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      </div>
    </div>
  )
}

export default Transactions
