import { useState } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useOrders } from '@/hooks/api/useOrders'
import { useExpenses } from '@/hooks/api/useExpenses'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { FilterBar, FilterSearch, FilterSelect } from '@/components/ui/FilterBar'

interface Invoice {
  id: string
  type: 'sale' | 'purchase'
  invoiceNo: string
  date: string
  partyName: string
  partyPhone: string
  items: InvoiceItem[]
  subtotal: number
  taxAmount: number
  taxRate: number
  discount: number
  totalAmount: number
  paidAmount: number
  dueAmount: number
  paymentMode: string
  status: 'paid' | 'partial' | 'unpaid'
  notes: string
  createdBy: string
  createdAt: string
}

interface InvoiceItem {
  id: string
  name: string
  quantity: number
  unit: string
  rate: number
  amount: number
  taxRate: number
}

export default function SalesPurchase() {
  const { currentRestaurant, user } = useSupabaseAuth()
  const { orders } = useOrders({ restaurantId: currentRestaurant?.id || '', autoFetch: true })
  const { expenses } = useExpenses({ restaurantId: currentRestaurant?.id || '', autoFetch: true })

  const [activeTab, setActiveTab] = useState<'sale' | 'purchase'>('sale')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)

  // Mock data - Replace with actual API calls
  const mockInvoices: Invoice[] = [
    {
      id: '1',
      type: 'sale',
      invoiceNo: 'INV-2024-001',
      date: new Date().toISOString().split('T')[0],
      partyName: 'Walk-in Customer',
      partyPhone: '9876543210',
      items: [
        { id: '1', name: 'Chicken Momo', quantity: 2, unit: 'plate', rate: 180, amount: 360, taxRate: 13 },
        { id: '2', name: 'Cold Coffee', quantity: 1, unit: 'glass', rate: 150, amount: 150, taxRate: 13 },
      ],
      subtotal: 510,
      taxAmount: 66.3,
      taxRate: 13,
      discount: 0,
      totalAmount: 576.3,
      paidAmount: 576.3,
      dueAmount: 0,
      paymentMode: 'cash',
      status: 'paid',
      notes: '',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      type: 'purchase',
      invoiceNo: 'PURCH-2024-001',
      date: new Date().toISOString().split('T')[0],
      partyName: 'ABC Suppliers',
      partyPhone: '9812345678',
      items: [
        { id: '1', name: 'Chicken (Fresh)', quantity: 10, unit: 'kg', rate: 380, amount: 3800, taxRate: 0 },
        { id: '2', name: 'Vegetables', quantity: 5, unit: 'kg', rate: 120, amount: 600, taxRate: 0 },
      ],
      subtotal: 4400,
      taxAmount: 0,
      taxRate: 0,
      discount: 200,
      totalAmount: 4200,
      paidAmount: 4200,
      dueAmount: 0,
      paymentMode: 'bank_transfer',
      status: 'paid',
      notes: 'Weekly purchase order',
      createdBy: user?.email || '',
      createdAt: new Date().toISOString(),
    },
  ]

  const filteredInvoices = mockInvoices.filter(invoice => {
    const matchesType = invoice.type === activeTab
    const matchesSearch = invoice.partyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         invoice.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesType && matchesSearch && matchesStatus
  })

  const stats = {
    sale: {
      total: mockInvoices.filter(i => i.type === 'sale').reduce((sum, i) => sum + i.totalAmount, 0),
      paid: mockInvoices.filter(i => i.type === 'sale' && i.status === 'paid').reduce((sum, i) => sum + i.totalAmount, 0),
      due: mockInvoices.filter(i => i.type === 'sale').reduce((sum, i) => sum + i.dueAmount, 0),
      tax: mockInvoices.filter(i => i.type === 'sale').reduce((sum, i) => sum + i.taxAmount, 0),
      count: mockInvoices.filter(i => i.type === 'sale').length,
    },
    purchase: {
      total: mockInvoices.filter(i => i.type === 'purchase').reduce((sum, i) => sum + i.totalAmount, 0),
      paid: mockInvoices.filter(i => i.type === 'purchase' && i.status === 'paid').reduce((sum, i) => sum + i.totalAmount, 0),
      due: mockInvoices.filter(i => i.type === 'purchase').reduce((sum, i) => sum + i.dueAmount, 0),
      tax: mockInvoices.filter(i => i.type === 'purchase').reduce((sum, i) => sum + i.taxAmount, 0),
      count: mockInvoices.filter(i => i.type === 'purchase').length,
    },
  }

  const currentStats = activeTab === 'sale' ? stats.sale : stats.purchase

  const typeTabs = [
    { id: 'sale', label: `Sales Invoice (${stats.sale.count})` },
    { id: 'purchase', label: `Purchase Order (${stats.purchase.count})` },
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'paid', label: 'Paid' },
    { value: 'partial', label: 'Partially Paid' },
    { value: 'unpaid', label: 'Unpaid' },
  ]

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      paid: 'bg-green-100 text-green-700 border-green-200',
      partial: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      unpaid: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Sales & Purchase" subtitle="Manage sales invoices and purchase orders">
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowInvoiceModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            New Invoice
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
            label={activeTab === 'sale' ? 'Total Sales' : 'Total Purchases'}
            value={`Rs. ${currentStats.total.toLocaleString()}`}
            iconBg={activeTab === 'sale' ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-blue-500 to-blue-600'}
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Paid Amount"
            value={`Rs. ${currentStats.paid.toLocaleString()}`}
            trend="Received"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-teal-500 to-cyan-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Due Amount"
            value={`Rs. ${currentStats.due.toLocaleString()}`}
            trend={currentStats.due > 0 ? 'Outstanding' : undefined}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" /></svg>}
            label="Tax Collected"
            value={`Rs. ${currentStats.tax.toLocaleString()}`}
            trend="VAT/GST (13%)"
            trendType="neutral"
            iconBg="bg-gradient-to-br from-orange-500 to-orange-600"
          />
        </div>

        {/* Type Tabs */}
        <TabGroup tabs={typeTabs} activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as 'sale' | 'purchase')} theme="orange" className="mb-6" />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search invoices..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Status:"
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
          />
        </FilterBar>

        {/* Invoices List */}
        {filteredInvoices.length === 0 ? (
          <EmptyState
            icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            title="No invoices found"
            description={`No ${activeTab === 'sale' ? 'sales invoices' : 'purchase orders'} match your search.`}
            actionLabel="New Invoice"
            onAction={() => setShowInvoiceModal(true)}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Invoice No.</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Date</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Party</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-gray-600">Phone</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Subtotal (Rs. )</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Tax (Rs. )</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Total (Rs. )</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Paid (Rs. )</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-gray-600">Due (Rs. )</th>
                    <th className="text-center py-4 px-6 text-xs font-semibold text-gray-600">Status</th>
                    <th className="text-center py-4 px-6 text-xs font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-gray-900">{invoice.invoiceNo}</div>
                        <div className="text-xs text-gray-500">{invoice.items.length} items</div>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">
                        {new Date(invoice.date).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-medium text-gray-900">{invoice.partyName}</div>
                        {invoice.notes && <div className="text-xs text-gray-500">{invoice.notes}</div>}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">{invoice.partyPhone}</td>
                      <td className="py-4 px-6 text-right text-sm text-gray-900">
                        {invoice.subtotal.toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-right text-sm text-gray-600">
                        {invoice.taxAmount > 0 ? (
                          <>
                            {invoice.taxAmount.toLocaleString()}
                            <div className="text-xs text-gray-400">({invoice.taxRate}%)</div>
                          </>
                        ) : '-'}
                      </td>
                      <td className="py-4 px-6 text-right font-bold text-gray-900">
                        {invoice.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-right font-semibold text-green-600">
                        {invoice.paidAmount.toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-right font-semibold text-red-600">
                        {invoice.dueAmount > 0 ? invoice.dueAmount.toLocaleString() : '-'}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(invoice.status)}`}>
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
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

        {/* Info Card */}
        <div className="mt-6 bg-orange-50 rounded-2xl p-6 border border-orange-100">
          <div className="flex items-start gap-4">
            <div className="bg-orange-500 p-3 rounded-xl flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-2">VAT/GST Information</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Standard VAT rate in Nepal is 13%</li>
                <li>• Sales invoices include VAT on food items</li>
                <li>• Purchase orders may be exempt based on supplier registration</li>
                <li>• Track tax collected for regular VAT returns</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
