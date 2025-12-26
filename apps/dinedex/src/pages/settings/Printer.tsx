import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, StatsCard, EmptyState, CustomSelect, Loader } from '@/components/ui'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { usePrint } from '../../hooks/usePrint'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { usePrinters } from '@/hooks/api'
import type { KOTData, BillData, InvoiceSettings } from '../../utils/printUtils'

interface PrinterDevice {
  id: string
  name: string
  ip: string
  size: '58mm' | '80mm' | 'A4'
  print: 'KOT & BOT' | 'Bills & Receipts'
  autoPrintBill: boolean
  autoPrintFullKot: boolean
  kotType?: string
  status: 'online' | 'offline'
  createdAt: string
  updatedAt: string
}

const Printer = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { printers, isLoading, stats, createPrinter, updatePrinter, deletePrinter } = usePrinters({ 
    restaurantId: currentRestaurant?.id || '' 
  })
  
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingPrinter, setEditingPrinter] = useState<PrinterDevice | null>(null)
  const [activeTab, setActiveTab] = useState<'KOT & BOT' | 'Bills & Receipts'>('KOT & BOT')

  // Form States
  const [printerName, setPrinterName] = useState('')
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm' | 'A4' | ''>('')
  const [ipAddress, setIpAddress] = useState('')
  const [printFullKotAuto, setPrintFullKotAuto] = useState(false)
  const [kotType, setKotType] = useState('')
  const [autoPrintBills, setAutoPrintBills] = useState(false)

  // Extract invoice settings from restaurant
  const invoiceSettings = useMemo((): InvoiceSettings | undefined => {
    if (!currentRestaurant?.settings) return undefined
    const settings = currentRestaurant.settings as Record<string, unknown>
    return settings.invoice_settings as InvoiceSettings | undefined
  }, [currentRestaurant?.settings])

  // Build restaurant info from invoice settings or fallback to restaurant data
  const restaurantInfo = useMemo(() => {
    if (!currentRestaurant) return undefined
    const settings = currentRestaurant.settings as Record<string, unknown> | undefined
    const invoice = settings?.invoice_settings as {
      legalName?: string
      address?: string
      contactNumber?: string
      taxNumber?: string
    } | undefined
    
    return {
      name: invoice?.legalName || currentRestaurant.name || 'Restaurant',
      address: invoice?.address || currentRestaurant.address || '',
      phone: invoice?.contactNumber || currentRestaurant.phone || '',
      panNumber: invoice?.taxNumber || undefined
    }
  }, [currentRestaurant])

  // Initialize print hook
  const { printKOT, printBill, isPrinting } = usePrint({
    restaurantInfo,
    invoiceSettings
  })

  // Test print functions
  const handleTestPrintKOT = (printer: PrinterDevice) => {
    const testKOT: KOTData = {
      kotNumber: 'TEST-KOT',
      orderNumber: 'TEST-001',
      tableNumber: 'T-01',
      orderType: 'dine-in',
      items: [
        { name: 'Test Item 1', quantity: 2, price: 100 },
        { name: 'Test Item 2', quantity: 1, price: 150, notes: 'Extra spicy' },
      ],
      waiter: 'Test Waiter',
      createdAt: new Date(),
      notes: `Test print from ${printer.name}`
    }
    printKOT(testKOT, { paperWidth: printer.size as '58mm' | '80mm' | 'A4' })
  }

  const handleTestPrintBill = (printer: PrinterDevice) => {
    const testBill: BillData = {
      invoiceNumber: 'TEST-INV-001',
      orderNumber: 'TEST-001',
      tableNumber: 'T-01',
      orderType: 'dine-in',
      items: [
        { name: 'Test Item 1', quantity: 2, price: 100 },
        { name: 'Test Item 2', quantity: 1, price: 150 },
      ],
      subtotal: 350,
      discount: 0,
      tax: 46,
      taxPercent: 13,
      total: 396,
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      waiter: 'Test Waiter',
      createdAt: new Date(),
      remarks: `Test print from ${printer.name}`
    }
    printBill(testBill, { paperWidth: printer.size as '58mm' | '80mm' | 'A4' })
  }

  const handleTestPrint = (printer: PrinterDevice) => {
    if (printer.print === 'KOT & BOT') {
      handleTestPrintKOT(printer)
    } else {
      handleTestPrintBill(printer)
    }
  }

  // Load printer data into form for editing
  const loadPrinterForEdit = (printer: PrinterDevice) => {
    setEditingPrinter(printer)
    setPrinterName(printer.name)
    setPaperWidth(printer.size)
    setIpAddress(printer.ip)
    setPrintFullKotAuto(printer.autoPrintFullKot)
    setKotType(printer.kotType || '')
    setAutoPrintBills(printer.autoPrintBill)
    setActiveTab(printer.print)
    setShowCreateModal(true)
  }

  const handleSave = async () => {
    if (!printerName.trim() || !paperWidth || !ipAddress.trim()) {
      toast.error('Missing Fields', 'Please fill in all required fields')
      return
    }

    const printerData = {
      name: printerName.trim(),
      ip: ipAddress.trim(),
      size: paperWidth as '58mm' | '80mm' | 'A4',
      print: activeTab,
      autoPrintBill: autoPrintBills,
      autoPrintFullKot: printFullKotAuto,
      kotType: activeTab === 'KOT & BOT' ? kotType : undefined,
      status: 'online' as const
    }

    if (editingPrinter) {
      // Update existing printer
      const success = await updatePrinter(editingPrinter.id, printerData)
      if (success) {
        toast.success('Printer Updated', 'Printer configuration updated successfully!')
        setShowCreateModal(false)
        resetForm()
      } else {
        toast.error('Update Failed', 'Failed to update printer configuration')
      }
    } else {
      // Create new printer
      const newPrinter = await createPrinter(printerData)
      if (newPrinter) {
        toast.success('Printer Saved', 'Printer configuration saved successfully!')
        setShowCreateModal(false)
        resetForm()
      } else {
        toast.error('Save Failed', 'Failed to save printer configuration')
      }
    }
  }

  const handleDeletePrinter = async (printer: PrinterDevice) => {
    if (confirm(`Delete printer "${printer.name}"? This action cannot be undone.`)) {
      const success = await deletePrinter(printer.id)
      if (success) {
        toast.success('Printer Deleted', 'Printer has been removed')
      } else {
        toast.error('Delete Failed', 'Failed to delete printer')
      }
    }
  }

  const resetForm = () => {
    setEditingPrinter(null)
    setPrinterName('')
    setPaperWidth('')
    setIpAddress('')
    setPrintFullKotAuto(false)
    setKotType('')
    setAutoPrintBills(false)
    setActiveTab('KOT & BOT')
  }

  const filteredPrinters = printers.filter(printer =>
    printer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    printer.ip.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Printers"
          subtitle="Manage printer settings and configurations"
          backLink="/dinedex/settings"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowCreateModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Add Printer
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>}
            label="Total Printers"
            value={isLoading ? '...' : stats.total}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Online"
            value={isLoading ? '...' : stats.online}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            label="KOT Printers"
            value={isLoading ? '...' : stats.kotPrinters}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            label="Bill Printers"
            value={isLoading ? '...' : stats.billPrinters}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Search */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search printers..."
            className="w-full md:w-64"
          />
        </FilterBar>

        {/* Printers Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading printers..." />
          </div>
        ) : filteredPrinters.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>}
            title="No Printers Found"
            description="No printers match your search. Try a different query or add a new printer."
            actionLabel="Add Printer"
            onAction={() => setShowCreateModal(true)}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPrinters.map((printer) => (
              <div
                key={printer.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-lg transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{printer.name}</h3>
                      <p className="text-sm text-gray-500 font-mono">{printer.ip}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    printer.status === 'online' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {printer.status === 'online' ? 'Online' : 'Offline'}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Paper Size</span>
                    <span className="text-sm font-semibold text-gray-900">{printer.size}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Print Type</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-semibold">{printer.print}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Auto Print Bill</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${printer.autoPrintBill ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {printer.autoPrintBill ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-600">Auto Print KOT</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${printer.autoPrintFullKot ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {printer.autoPrintFullKot ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => loadPrinterForEdit(printer)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button 
                    onClick={() => handleTestPrint(printer)}
                    disabled={isPrinting || printer.status === 'offline'}
                    className="flex-1 px-4 py-2 bg-orange-100 text-orange-700 rounded-xl text-sm font-semibold hover:bg-orange-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2" />
                    </svg>
                    {isPrinting ? 'Printing...' : 'Test'}
                  </button>
                  <button 
                    onClick={() => handleDeletePrinter(printer)}
                    className="px-3 py-2 bg-red-100 text-red-700 rounded-xl text-sm font-semibold hover:bg-red-200 transition-all flex items-center justify-center"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Printer Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{editingPrinter ? 'Edit Printer' : 'Add New Printer'}</h2>
                  <p className="text-sm text-gray-600">{editingPrinter ? 'Update printer configuration' : 'Configure a new printer device'}</p>
                </div>
                <button
                  onClick={() => { setShowCreateModal(false); resetForm() }}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Printer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={printerName}
                    onChange={(e) => setPrinterName(e.target.value)}
                    placeholder="Ex: Kitchen, Bar, Billing Counter"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <CustomSelect
                      label="Paper Width *"
                      value={paperWidth}
                      onChange={(value) => setPaperWidth(value as '' | '58mm' | '80mm' | 'A4')}
                      placeholder="Select"
                      options={[
                        { value: '58mm', label: '58mm' },
                        { value: '80mm', label: '80mm' },
                        { value: 'A4', label: 'A4' }
                      ]}
                      fullWidth
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      IP Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={ipAddress}
                      onChange={(e) => setIpAddress(e.target.value)}
                      placeholder="192.168.0.1"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                    />
                  </div>
                </div>

                {/* Print Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Print Type</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTab('KOT & BOT')}
                      className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all ${
                        activeTab === 'KOT & BOT'
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      KOT & BOT
                    </button>
                    <button
                      onClick={() => setActiveTab('Bills & Receipts')}
                      className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all ${
                        activeTab === 'Bills & Receipts'
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Bills & Receipts
                    </button>
                  </div>
                </div>

                {/* KOT & BOT Section */}
                {activeTab === 'KOT & BOT' && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Print Full KOT (AUTO)</p>
                        <p className="text-xs text-gray-500">Print all orders in a single KOT</p>
                      </div>
                      <button
                        onClick={() => setPrintFullKotAuto(!printFullKotAuto)}
                        className={`relative w-12 h-6 rounded-full transition-colors ${printFullKotAuto ? 'bg-orange-500' : 'bg-gray-300'}`}
                      >
                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${printFullKotAuto ? 'translate-x-6' : ''}`} />
                      </button>
                    </div>

                    <div>
                      <CustomSelect
                        label="KOT Type"
                        value={kotType}
                        onChange={setKotType}
                        placeholder="Select"
                        options={[
                          { value: 'Kitchen', label: 'Kitchen' },
                          { value: 'Bar', label: 'Bar' },
                          { value: 'BBQ', label: 'BBQ' },
                          { value: 'Bakery', label: 'Bakery' }
                        ]}
                        fullWidth
                      />
                    </div>
                  </div>
                )}

                {/* Bills Section */}
                {activeTab === 'Bills & Receipts' && (
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Auto Print Bills</p>
                        <p className="text-xs text-gray-500">Automatically print bills at checkout</p>
                      </div>
                      <button
                        onClick={() => setAutoPrintBills(!autoPrintBills)}
                        className={`relative w-12 h-6 rounded-full transition-colors ${autoPrintBills ? 'bg-orange-500' : 'bg-gray-300'}`}
                      >
                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${autoPrintBills ? 'translate-x-6' : ''}`} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Info */}
                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-800">
                    The printer will be available for manual printing even without auto-print enabled.
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="outline" size="lg" fullWidth onClick={() => { setShowCreateModal(false); resetForm() }}>
                  Cancel
                </ActionButton>
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleSave}>
                  {editingPrinter ? 'Update Printer' : 'Save Printer'}
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Printer
