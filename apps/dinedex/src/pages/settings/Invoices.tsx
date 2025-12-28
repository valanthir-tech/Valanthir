import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, EmptyState, Loader } from '@/components/ui'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useInvoices } from '@/hooks/api'
import type { RestaurantInvoice } from '@/hooks/api/useInvoices'
import { formatCurrency } from '@/utils/currencyFormatter'

const Invoices = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { invoices, isLoading, error, totalCount, fetchInvoices, downloadInvoice, deleteInvoice } = useInvoices({
    restaurantId: currentRestaurant?.id || ''
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  // Fetch invoices on mount and when filters change
  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchInvoices({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        invoiceNumber: searchQuery || undefined,
        paymentStatus: paymentStatusFilter !== 'all' ? paymentStatusFilter : undefined,
        limit: itemsPerPage,
        offset: (currentPage - 1) * itemsPerPage
      })
    }
  }, [currentRestaurant?.id, startDate, endDate, searchQuery, paymentStatusFilter, currentPage, fetchInvoices])

  // Filtered invoices (client-side for search)
  const filteredInvoices = useMemo(() => {
    if (!searchQuery) return invoices
    const query = searchQuery.toLowerCase()
    return invoices.filter(inv => 
      inv.invoice_number.toLowerCase().includes(query) ||
      inv.customer_name?.toLowerCase().includes(query) ||
      inv.order_id.toLowerCase().includes(query)
    )
  }, [invoices, searchQuery])

  const handleDownload = (invoice: RestaurantInvoice) => {
    try {
      downloadInvoice(invoice)
      toast.success('Invoice downloaded successfully')
    } catch (err) {
      toast.error('Failed to download invoice')
      console.error(err)
    }
  }

  const handleDelete = async (invoice: RestaurantInvoice) => {
    if (!confirm(`Are you sure you want to delete invoice ${invoice.invoice_number}?`)) {
      return
    }

    const success = await deleteInvoice(invoice.id)
    if (success) {
      toast.success('Invoice deleted successfully')
    } else {
      toast.error('Failed to delete invoice')
    }
  }

  const handlePreview = (invoice: RestaurantInvoice) => {
    if (invoice.html_content) {
      const previewWindow = window.open('', '_blank', 'width=800,height=600')
      if (previewWindow) {
        previewWindow.document.write(invoice.html_content)
        previewWindow.document.close()
      }
    } else {
      toast.error('Invoice HTML content not available')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Use centralized formatter with two decimals for invoices (precision required)
  const formatInvoiceCurrency = (amount: number) => {
    return formatCurrency(amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  const totalPages = Math.ceil(totalCount / itemsPerPage)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        <PageHeader
          title="Invoices"
          subtitle="View and download all generated invoices"
          backLink="/dinedex/settings"
        />

        {/* Filters */}
        <div className="mt-6 mb-6">
          <FilterBar>
            <FilterSearch
              placeholder="Search by invoice number, customer, or order ID..."
              value={searchQuery}
              onChange={setSearchQuery}
            />
            <div className="flex flex-wrap gap-3">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Start Date"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="End Date"
              />
              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value as 'all' | 'paid' | 'unpaid')}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
              </select>
            </div>
          </FilterBar>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Invoices List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading invoices..." />
          </div>
        ) : filteredInvoices.length === 0 ? (
          <EmptyState
            title="No invoices found"
            description="Invoices will appear here after payments are processed"
            icon={
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
          />
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice #</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Type</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredInvoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{invoice.invoice_number}</div>
                          <div className="text-xs text-gray-500">{invoice.invoice_type}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{formatDate(invoice.invoice_date)}</div>
                          <div className="text-xs text-gray-500">{invoice.invoice_time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{invoice.customer_name || 'Walk-in'}</div>
                          {invoice.customer_phone && (
                            <div className="text-xs text-gray-500">{invoice.customer_phone}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 capitalize">
                            {invoice.order_type || 'N/A'}
                          </span>
                          {invoice.table_number && (
                            <div className="text-xs text-gray-500 mt-1">Table: {invoice.table_number}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="text-sm font-medium text-gray-900">{formatInvoiceCurrency(invoice.total_amount)}</div>
                          {invoice.discount_amount > 0 && (
                            <div className="text-xs text-gray-500">Disc: {formatInvoiceCurrency(invoice.discount_amount)}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            invoice.payment_status === 'paid' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {invoice.payment_status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handlePreview(invoice)}
                              className="text-orange-600 hover:text-orange-900 p-1"
                              title="Preview"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDownload(invoice)}
                              className="text-blue-600 hover:text-blue-900 p-1"
                              title="Download"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(invoice)}
                              className="text-red-600 hover:text-red-900 p-1"
                              title="Delete"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} invoices
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Invoices

