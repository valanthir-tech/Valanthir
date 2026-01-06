import { useState, useEffect, useMemo } from 'react'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, Loader } from '@/components/ui'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useOrders, useExpenses, useTransactions } from '@/hooks/api'
import { usePurchaseInvoices } from '@/hooks/api/usePurchaseInvoices'

const Reports = () => {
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
  const { invoices: purchaseInvoices, fetchInvoices, isLoading: purchasesLoading } = usePurchaseInvoices({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })

  const [selectedReport, setSelectedReport] = useState('sales')
  const [dateRange, setDateRange] = useState('7days')

  // Calculate date range filters
  const getDateRange = () => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    let startDate: Date
    let endDate = now

    switch (dateRange) {
      case 'today':
        startDate = today
        break
      case '7days':
        startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '30days':
        startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case 'thismonth':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'lastmonth':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        endDate = new Date(now.getFullYear(), now.getMonth(), 0)
        break
      default:
        startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    }

    return { startDate, endDate }
  }

  // Get date range for transactions
  const { startDate: txStartDate, endDate: txEndDate } = getDateRange()
  
  // Fetch ALL transactions (Sales, Expenses, Income) for complete financial tracking
  const { 
    transactions, 
    stats: transactionStats,
    paymentMethodBreakdown: txPaymentMethodBreakdown,
    fetchTransactions,
    isLoading: transactionsLoading 
  } = useTransactions({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: true,
    startDate: txStartDate,
    endDate: txEndDate
    // No type filter - get all transactions for complete financial view
  })

  // Fetch data when restaurant or date range changes
  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchOrders()
      fetchExpenses()
      fetchTransactions()
      fetchInvoices()
    }
  }, [currentRestaurant?.id, dateRange, fetchOrders, fetchExpenses, fetchTransactions, fetchInvoices])

  const isLoading = ordersLoading || expensesLoading || transactionsLoading || purchasesLoading

  // Filter and calculate sales data using TRANSACTIONS (accurate revenue tracking)
  const salesData = useMemo(() => {
    const { startDate, endDate } = getDateRange()
    
    // Use transactions for accurate revenue (only completed payments create transactions)
    const filteredTransactions = transactions.filter(tx => {
      const txDate = new Date(tx.transaction_date)
      return txDate >= startDate && txDate <= endDate && tx.type === 'sale'
    })

    // Calculate revenue from transactions (this is the accurate source)
    const totalRevenue = filteredTransactions.reduce((sum, tx) => sum + tx.amount, 0)
    
    // Get unique orders from transactions to count total orders
    const uniqueOrderIds = new Set(filteredTransactions.map(tx => tx.order_id).filter(Boolean))
    const totalOrders = uniqueOrderIds.size
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

    // Calculate top items from order items (still need orders for this)
    const filteredOrders = orders.filter(order => {
      const orderDate = new Date(order.created_at)
      return orderDate >= startDate && orderDate <= endDate && order.status === 'completed'
    })

    const itemStats: Record<string, { name: string; orders: number; revenue: number }> = {}
    filteredOrders.forEach(order => {
      const orderItems = (order as any).order_items || []
      if (orderItems.length > 0) {
        orderItems.forEach((item: any) => {
          const itemName = item.item_name || item.menu_item?.name || 'Unknown Item'
          const itemPrice = item.unit_price || item.price || 0
          if (!itemStats[item.menu_item_id]) {
            itemStats[item.menu_item_id] = { name: itemName, orders: 0, revenue: 0 }
          }
          itemStats[item.menu_item_id].orders += item.quantity
          itemStats[item.menu_item_id].revenue += itemPrice * item.quantity
        })
      }
    })

    const topItems = Object.values(itemStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4)

    // Calculate payment method breakdown from transactions (accurate source)
    const paymentMethods: Record<string, number> = {}
    filteredTransactions.forEach(tx => {
      const paymentMethod = (tx as any).payment?.payment_method || 'Cash'
      paymentMethods[paymentMethod] = (paymentMethods[paymentMethod] || 0) + tx.amount
    })

    const paymentBreakdown = Object.entries(paymentMethods).map(([method, amount]) => ({
      method,
      amount,
      percentage: totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0
    }))

    // Calculate order type breakdown from transactions
    const orderTypes: Record<string, number> = {}
    filteredTransactions.forEach(tx => {
      const orderType = (tx as any).order?.order_type || tx.category || 'dine_in'
      orderTypes[orderType] = (orderTypes[orderType] || 0) + tx.amount
    })

    const categoryBreakdown = Object.entries(orderTypes).map(([type, amount]) => ({
      category: type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      amount,
      percentage: totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0,
      color: type === 'dine_in' ? 'from-orange-500 to-red-500' 
           : type === 'takeaway' ? 'from-blue-500 to-indigo-500'
           : type === 'delivery' ? 'from-green-500 to-emerald-500'
           : 'from-purple-500 to-pink-500'
    }))

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      topItems,
      categoryBreakdown,
      paymentMethods: paymentBreakdown
    }
  }, [transactions, orders, dateRange])

  // Filter and calculate expense data using TRANSACTIONS (accurate expense tracking)
  const expenseData = useMemo(() => {
    const { startDate, endDate } = getDateRange()
    
    // Use transactions for accurate expense tracking (only paid expenses create transactions)
    const filteredExpenseTransactions = transactions.filter(tx => {
      const txDate = new Date(tx.transaction_date)
      return txDate >= startDate && txDate <= endDate && tx.type === 'expense'
    })

    const totalExpenses = filteredExpenseTransactions.reduce((sum, tx) => sum + tx.amount, 0)
    
    // Category breakdown from transactions
    const categoryStats: Record<string, number> = {}
    filteredExpenseTransactions.forEach(tx => {
      const category = tx.category || 'Uncategorized'
      categoryStats[category] = (categoryStats[category] || 0) + tx.amount
    })
    
    // Also get expense details for display (from expenses table)
    const filteredExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.expense_date)
      return expenseDate >= startDate && expenseDate <= endDate
    })

    const filteredPurchaseInvoices = purchaseInvoices.filter(inv => {
      const invDate = new Date(inv.invoice_date)
      return invDate >= startDate && invDate <= endDate
    })

    const purchaseTotals = filteredPurchaseInvoices.reduce(
      (acc, inv) => {
        acc.tax += inv.tax_amount || 0
        acc.total += inv.total_amount || 0
        acc.count += 1
        return acc
      },
      { tax: 0, total: 0, count: 0 }
    )

    const categoryBreakdown = Object.entries(categoryStats)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount)

    return {
      totalExpenses,
      categoryBreakdown,
      expenseCount: filteredExpenseTransactions.length, // Count from transactions (paid expenses)
      purchaseTax: purchaseTotals.tax,
      purchaseTotal: purchaseTotals.total,
      purchaseCount: purchaseTotals.count
    }
  }, [transactions, expenses, purchaseInvoices, dateRange])

  // Calculate profit/loss
  const profitLoss = useMemo(() => {
    return {
      revenue: salesData.totalRevenue,
      expenses: expenseData.totalExpenses,
      profit: salesData.totalRevenue - expenseData.totalExpenses,
      margin: salesData.totalRevenue > 0 
        ? Math.round(((salesData.totalRevenue - expenseData.totalExpenses) / salesData.totalRevenue) * 100)
        : 0
    }
  }, [salesData, expenseData])

  const reportTypes = [
    { id: 'sales', name: 'Sales Report', description: 'Revenue and sales analytics', icon: 'chart' },
    { id: 'expenses', name: 'Expense Report', description: 'Expense breakdown and trends', icon: 'wallet' },
    { id: 'profit', name: 'Profit & Loss', description: 'P&L statement and margins', icon: 'trending' },
  ]

  const dateRangeTabs = [
    { id: 'today', label: 'Today' },
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: 'thismonth', label: 'This Month' },
    { id: 'lastmonth', label: 'Last Month' },
  ]

  // Export to CSV helper
  const exportToCSV = (data: Record<string, unknown>[], filename: string) => {
    if (data.length === 0) {
      toast.warning('No Data', 'No data available to export')
      return
    }
    
    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header]
          // Handle strings with commas or quotes
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value ?? ''
        }).join(',')
      )
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    
    toast.success('Export Successful', `${filename} has been downloaded`)
  }

  // Export handlers
  const handleExportPDF = () => {
    // For now, show a toast - PDF export would need a library like jsPDF
    toast.info('Coming Soon', 'PDF export will be available soon')
  }

  const handleExportExcel = () => {
    let exportData: Record<string, unknown>[] = []
    let filename = ''
    
    switch (selectedReport) {
      case 'sales':
        exportData = [
          { metric: 'Total Revenue', value: salesData.totalRevenue },
          { metric: 'Total Orders', value: salesData.totalOrders },
          { metric: 'Average Order Value', value: salesData.avgOrderValue },
          ...salesData.topItems.map((item, i) => ({
            metric: `Top Item ${i + 1}`,
            value: item.name,
            orders: item.orders,
            revenue: item.revenue
          }))
        ]
        filename = 'sales_report'
        break
      case 'expenses':
        exportData = [
          { metric: 'Total Expenses', value: expenseData.totalExpenses },
          { metric: 'Total Transactions', value: expenseData.expenseCount },
          ...expenseData.categoryBreakdown.map(cat => ({
            category: cat.category,
            amount: cat.amount,
            percentage: `${cat.percentage}%`
          }))
        ]
        filename = 'expense_report'
        break
      case 'profit':
        exportData = [
          { metric: 'Total Revenue', value: profitLoss.revenue },
          { metric: 'Total Expenses', value: profitLoss.expenses },
          { metric: 'Net Profit', value: profitLoss.profit },
          { metric: 'Profit Margin', value: `${profitLoss.margin}%` }
        ]
        filename = 'profit_loss_report'
        break
    }
    
    exportToCSV(exportData, filename)
  }

  const getReportIcon = (iconType: string) => {
    const icons: Record<string, JSX.Element> = {
      chart: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
      wallet: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      trending: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
    }
    return icons[iconType] || icons.chart
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Reports & Analytics" subtitle="Generate detailed business reports and insights">
          <ActionButton
            variant="outline"
            size="md"
            onClick={handleExportPDF}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
          >
            Export PDF
          </ActionButton>
          <ActionButton
            variant="primary"
            size="md"
            onClick={handleExportExcel}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          >
            Export Excel
          </ActionButton>
        </PageHeader>

        {/* Date Range Tabs */}
        <div className="mb-6 overflow-x-auto scrollbar-hide">
          <TabGroup tabs={dateRangeTabs} activeTab={dateRange} onTabChange={setDateRange} theme="orange" />
        </div>

        {/* Report Type Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {reportTypes.map(report => (
            <button
              key={report.id}
              onClick={() => setSelectedReport(report.id)}
              className={`p-5 rounded-2xl border-2 transition-all text-left group ${
                selectedReport === report.id
                  ? 'border-orange-500 bg-gradient-to-br from-orange-50 to-red-50 shadow-lg'
                  : 'border-gray-100 bg-white hover:border-orange-200 hover:shadow-md'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                  selectedReport === report.id 
                    ? 'bg-gradient-to-br from-orange-500 to-red-600 text-white' 
                    : 'bg-gray-100 text-gray-500 group-hover:bg-orange-100 group-hover:text-orange-600'
                }`}>
                  {getReportIcon(report.icon)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-base font-bold mb-1 transition-colors ${
                    selectedReport === report.id ? 'text-orange-600' : 'text-gray-900'
                  }`}>
                    {report.name}
                  </h3>
                  <p className="text-sm text-gray-500">{report.description}</p>
                </div>
                {selectedReport === report.id && (
                  <svg className="w-6 h-6 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-12">
            <Loader text="Loading report data..." />
          </div>
        ) : (
          <>
            {/* Sales Report Content */}
            {selectedReport === 'sales' && (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    label="Total Revenue"
                    value={`Rs. ${salesData.totalRevenue.toLocaleString()}`}
                    iconBg="bg-gradient-to-br from-orange-500 to-red-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                    label="Total Orders"
                    value={salesData.totalOrders.toString()}
                    iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                    label="Avg Order Value"
                    value={`Rs. ${salesData.avgOrderValue.toLocaleString()}`}
                    iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
                  />
                </div>

                {/* Top Selling Items */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">Top Selling Items</h3>
                  </div>
                  {salesData.topItems.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      No order data available for this period
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {salesData.topItems.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${
                              index === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500' :
                              index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                              index === 2 ? 'bg-gradient-to-br from-amber-600 to-orange-700' :
                              'bg-gradient-to-br from-gray-500 to-gray-600'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{item.name}</p>
                              <p className="text-sm text-gray-500">{item.orders} orders</p>
                            </div>
                          </div>
                          <p className="text-lg font-bold text-orange-600">Rs. {item.revenue.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Order Type Breakdown & Payment Methods */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="text-lg font-bold text-gray-900 mb-5">Order Type Breakdown</h3>
                    {salesData.categoryBreakdown.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">No data available</div>
                    ) : (
                      <div className="space-y-5">
                        {salesData.categoryBreakdown.map((cat, index) => (
                          <div key={index}>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                              <span className="text-sm font-bold text-gray-900">{cat.percentage}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                              <div
                                className={`bg-gradient-to-r ${cat.color} h-3 rounded-full transition-all duration-500`}
                                style={{ width: `${cat.percentage}%` }}
                              ></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Rs. {cat.amount.toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="text-lg font-bold text-gray-900 mb-5">Payment Methods</h3>
                    {salesData.paymentMethods.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">No data available</div>
                    ) : (
                      <div className="space-y-5">
                        {salesData.paymentMethods.map((payment, index) => (
                          <div key={index} className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                              payment.method === 'Cash' || payment.method === 'cash' ? 'bg-green-100 text-green-600' :
                              payment.method === 'Card' || payment.method === 'card' ? 'bg-blue-100 text-blue-600' :
                              'bg-purple-100 text-purple-600'
                            }`}>
                              {payment.method.toLowerCase() === 'cash' ? (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                              ) : payment.method.toLowerCase() === 'card' ? (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                              ) : (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between mb-1">
                                <span className="font-medium text-gray-900 capitalize">{payment.method}</span>
                                <span className="font-bold text-gray-900">{payment.percentage}%</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                                  style={{ width: `${payment.percentage}%` }}
                                ></div>
                              </div>
                              <p className="text-xs text-gray-500 mt-1">Rs. {payment.amount.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Expense Report Content */}
            {selectedReport === 'expenses' && (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                    label="Total Expenses"
                    value={`Rs. ${expenseData.totalExpenses.toLocaleString()}`}
                    iconBg="bg-gradient-to-br from-red-500 to-pink-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                    label="Total Transactions"
                    value={expenseData.expenseCount.toString()}
                    iconBg="bg-gradient-to-br from-orange-500 to-amber-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>}
                    label="Categories"
                    value={expenseData.categoryBreakdown.length.toString()}
                    iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m0 0h-3m3 0v3" /></svg>}
                    label="Input VAT (Purchases)"
                    value={`Rs. ${expenseData.purchaseTax.toLocaleString()}`}
                    trend="VAT Credit"
                    trendType="neutral"
                    iconBg="bg-gradient-to-br from-teal-500 to-cyan-600"
                  />
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-5">Expense by Category</h3>
                  {expenseData.categoryBreakdown.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No expense data available for this period</div>
                  ) : (
                    <div className="space-y-4">
                      {expenseData.categoryBreakdown.map((cat, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center text-orange-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <span className="font-medium text-gray-900">{cat.category}</span>
                              <span className="font-bold text-gray-900">{cat.percentage}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${cat.percentage}%` }}
                              ></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Rs. {cat.amount.toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Profit & Loss Report */}
            {selectedReport === 'profit' && (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    label="Total Revenue"
                    value={`Rs. ${profitLoss.revenue.toLocaleString()}`}
                    iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                    label="Total Expenses"
                    value={`Rs. ${profitLoss.expenses.toLocaleString()}`}
                    iconBg="bg-gradient-to-br from-red-500 to-pink-600"
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                    label="Net Profit"
                    value={`Rs. ${profitLoss.profit.toLocaleString()}`}
                    trend={profitLoss.profit >= 0 ? 'Profit' : 'Loss'}
                    trendType={profitLoss.profit >= 0 ? 'up' : 'down'}
                    iconBg={profitLoss.profit >= 0 ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-gradient-to-br from-red-500 to-pink-600"}
                  />
                  <StatsCard
                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>}
                    label="Profit Margin"
                    value={`${profitLoss.margin}%`}
                    iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
                  />
                </div>

                {/* P&L Summary Card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Profit & Loss Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl">
                      <span className="font-medium text-green-700">Revenue</span>
                      <span className="text-xl font-bold text-green-600">+Rs. {profitLoss.revenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-red-50 rounded-xl">
                      <span className="font-medium text-red-700">Expenses</span>
                      <span className="text-xl font-bold text-red-600">-Rs. {profitLoss.expenses.toLocaleString()}</span>
                    </div>
                    <div className="border-t-2 border-dashed border-gray-200 pt-4">
                      <div className={`flex justify-between items-center p-4 rounded-xl ${profitLoss.profit >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
                        <span className={`font-medium ${profitLoss.profit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                          Net {profitLoss.profit >= 0 ? 'Profit' : 'Loss'}
                        </span>
                        <span className={`text-2xl font-bold ${profitLoss.profit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                          Rs. {Math.abs(profitLoss.profit).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Reports
