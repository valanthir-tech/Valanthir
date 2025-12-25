import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, CustomSelect } from '@/components/ui'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useRestaurant } from '@/hooks/api'
import Checkbox from '@/components/shared/Checkbox'

interface InvoiceSettings {
  invoiceType: string
  legalName: string
  address: string
  contactNumber: string
  taxNumber: string
  fontSize: number
  qrFileName: string
  footerText: string
  footerHeader: string
  headingDetails: {
    estimateNumber: boolean
    invoiceNo: boolean
    date: boolean
    orderType: boolean
    time: boolean
  }
  lineItemDetails: {
    sn: boolean
    hsCode: boolean
    particular: boolean
    rate: boolean
    qty: boolean
    amount: boolean
  }
  footerDetails: {
    paymentMode: boolean
    billedBy: boolean
    kotNumber: boolean
    assign: boolean
    tenderAmount: boolean
    inWords: boolean
    serviceDuration: boolean
  }
}

const InvoiceSetting = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant, refreshRestaurants } = useSupabaseAuth()
  const { updateRestaurant, isLoading } = useRestaurant({ restaurantId: currentRestaurant?.id || '' })
  const [isSaving, setIsSaving] = useState(false)

  // Load settings from restaurant.settings JSON
  const settings = (currentRestaurant?.settings as Record<string, unknown>) || {}
  const invoiceSettings = settings.invoice_settings as InvoiceSettings | undefined

  // Form States
  const [invoiceType, setInvoiceType] = useState(invoiceSettings?.invoiceType || 'Estimate Invoice')
  const [legalName, setLegalName] = useState(invoiceSettings?.legalName || currentRestaurant?.name || '')
  const [address, setAddress] = useState(invoiceSettings?.address || currentRestaurant?.address || '')
  const [contactNumber, setContactNumber] = useState(invoiceSettings?.contactNumber || currentRestaurant?.phone || '')
  const [taxNumber, setTaxNumber] = useState(invoiceSettings?.taxNumber || '')
  const [fontSize, setFontSize] = useState(invoiceSettings?.fontSize || 12)
  const [qrFileName, setQrFileName] = useState(invoiceSettings?.qrFileName || '')
  const [footerText, setFooterText] = useState(invoiceSettings?.footerText || 'Thank you for your visit! Visit again')
  const [footerHeader, setFooterHeader] = useState(invoiceSettings?.footerHeader || 'Thank You')

  // Invoice Heading Details
  const [headingDetails, setHeadingDetails] = useState(invoiceSettings?.headingDetails || {
    estimateNumber: true,
    invoiceNo: true,
    date: true,
    orderType: true,
    time: true
  })

  // Line Item Details
  const [lineItemDetails, setLineItemDetails] = useState(invoiceSettings?.lineItemDetails || {
    sn: true,
    hsCode: false,
    particular: true,
    rate: true,
    qty: true,
    amount: true
  })

  // Invoice Footer Details
  const [footerDetails, setFooterDetails] = useState(invoiceSettings?.footerDetails || {
    paymentMode: true,
    billedBy: true,
    kotNumber: true,
    assign: true,
    tenderAmount: true,
    inWords: true,
    serviceDuration: true
  })

  // Update state when restaurant data loads
  useEffect(() => {
    if (currentRestaurant) {
      const settings = (currentRestaurant.settings as Record<string, unknown>) || {}
      const invoiceSettings = settings.invoice_settings as InvoiceSettings | undefined
      
      setInvoiceType(invoiceSettings?.invoiceType || 'Estimate Invoice')
      setLegalName(invoiceSettings?.legalName || currentRestaurant.name || '')
      setAddress(invoiceSettings?.address || currentRestaurant.address || '')
      setContactNumber(invoiceSettings?.contactNumber || currentRestaurant.phone || '')
      setTaxNumber(invoiceSettings?.taxNumber || '')
      setFontSize(invoiceSettings?.fontSize || 12)
      setQrFileName(invoiceSettings?.qrFileName || '')
      setFooterText(invoiceSettings?.footerText || 'Thank you for your visit! Visit again')
      setFooterHeader(invoiceSettings?.footerHeader || 'Thank You')
      
      if (invoiceSettings?.headingDetails) setHeadingDetails(invoiceSettings.headingDetails)
      if (invoiceSettings?.lineItemDetails) setLineItemDetails(invoiceSettings.lineItemDetails)
      if (invoiceSettings?.footerDetails) setFooterDetails(invoiceSettings.footerDetails)
    }
  }, [currentRestaurant])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const invoiceSettingsData: InvoiceSettings = {
        invoiceType,
        legalName,
        address,
        contactNumber,
        taxNumber,
        fontSize,
        qrFileName,
        footerText,
        footerHeader,
        headingDetails,
        lineItemDetails,
        footerDetails
      }
      
      const existingSettings = (currentRestaurant?.settings as Record<string, unknown>) || {}
      const result = await updateRestaurant({
        settings: JSON.parse(JSON.stringify({
          ...existingSettings,
          invoice_settings: invoiceSettingsData
        }))
      })
      
      if (result) {
        toast.success('Settings Saved', 'Invoice settings saved successfully!')
        await refreshRestaurants()
      } else {
        toast.error('Error', 'Failed to save invoice settings')
      }
    } catch (err) {
      toast.error('Error', 'An unexpected error occurred')
    } finally {
      setIsSaving(false)
    }
  }

  const toggleHeading = (key: keyof typeof headingDetails) => {
    setHeadingDetails({ ...headingDetails, [key]: !headingDetails[key] })
  }

  const toggleLineItem = (key: keyof typeof lineItemDetails) => {
    setLineItemDetails({ ...lineItemDetails, [key]: !lineItemDetails[key] })
  }

  const toggleFooter = (key: keyof typeof footerDetails) => {
    setFooterDetails({ ...footerDetails, [key]: !footerDetails[key] })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Invoice Setting"
          subtitle="Customize invoice templates and formats"
          backLink="/dinedex/settings"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={handleSave}
            disabled={isSaving}
            icon={isSaving ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            )}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </ActionButton>
        </PageHeader>

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1fr,400px] gap-6">
          {/* Left Column - Settings */}
          <div className="space-y-6">
            {/* Restaurant Information */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                Restaurant Information
              </h2>
              
              <div className="space-y-4">
                <div>
                  <CustomSelect
                    label="Invoice Type *"
                    value={invoiceType}
                    onChange={setInvoiceType}
                    options={[
                      { value: 'Estimate Invoice', label: 'Estimate Invoice' },
                      { value: 'Tax Invoice', label: 'Tax Invoice' },
                      { value: 'Simple Invoice', label: 'Simple Invoice' }
                    ]}
                    fullWidth
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Restaurant Logo</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-orange-400 transition-all cursor-pointer bg-gray-50 hover:bg-orange-50">
                    <input type="file" className="hidden" id="logo-upload" accept="image/*" />
                    <label htmlFor="logo-upload" className="cursor-pointer">
                      <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-gray-700">Click to upload logo</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Restaurant Legal Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={legalName}
                      onChange={(e) => setLegalName(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
                    <input
                      type="text"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax Number</label>
                  <input
                    type="text"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    placeholder="Enter Tax Number"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Font Setting */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                    </svg>
                  </div>
                  Font Setting
                </h2>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-all">
                  Reset
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Font File</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-purple-400 transition-all cursor-pointer bg-gray-50 hover:bg-purple-50">
                    <input type="file" className="hidden" id="font-upload" accept=".ttf,.otf,.woff" />
                    <label htmlFor="font-upload" className="cursor-pointer flex items-center justify-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-gray-700">Click to upload font</p>
                        <p className="text-xs text-gray-500">TTF, OTF, WOFF formats</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Font Size <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                  <div className="mt-3 p-4 bg-gray-50 rounded-xl text-center border border-gray-200">
                    <span className="text-gray-700 font-mono" style={{ fontSize: `${fontSize}px` }}>
                      0123456789 ABC abc
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Heading Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                Invoice Heading Details
              </h2>
              <p className="text-sm text-gray-500 mb-4">Configure what appears in the invoice header</p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(headingDetails).map(([key, value]) => (
                  <label
                    key={key}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      value 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <Checkbox
                      checked={value}
                      onChange={() => toggleHeading(key as keyof typeof headingDetails)}
                    />
                    <span className={`text-sm font-medium capitalize ${
                      value ? 'text-blue-700' : 'text-gray-700'
                    }`}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Line Item Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </div>
                Line Item Details
              </h2>
              
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {Object.entries(lineItemDetails).map(([key, value]) => (
                  <label
                    key={key}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      value 
                        ? 'border-green-500 bg-green-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <Checkbox
                      checked={value}
                      onChange={() => toggleLineItem(key as keyof typeof lineItemDetails)}
                    />
                    <span className={`text-sm font-medium uppercase ${
                      value ? 'text-green-700' : 'text-gray-700'
                    }`}>{key === 'hsCode' ? 'HS Code' : key}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Invoice Footer Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                Invoice Footer Details
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(footerDetails).map(([key, value]) => (
                  <label
                    key={key}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      value 
                        ? 'border-amber-500 bg-amber-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <Checkbox
                      checked={value}
                      onChange={() => toggleFooter(key as keyof typeof footerDetails)}
                    />
                    <span className={`text-sm font-medium capitalize ${
                      value ? 'text-amber-700' : 'text-gray-700'
                    }`}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* QR & Footer */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* QR Attachments */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                  </div>
                  QR Attachments
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">File Name</label>
                    <input
                      type="text"
                      value={qrFileName}
                      onChange={(e) => setQrFileName(e.target.value)}
                      placeholder="Enter File Name"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload QR Image</label>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-cyan-400 transition-all cursor-pointer bg-gray-50 hover:bg-cyan-50">
                      <input type="file" className="hidden" id="qr-upload" accept="image/*" />
                      <label htmlFor="qr-upload" className="cursor-pointer">
                        <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </div>
                        <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Text */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                  </div>
                  Footer Text
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Header</label>
                    <input
                      type="text"
                      value={footerHeader}
                      onChange={(e) => setFooterHeader(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                    <textarea
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Print Preview */}
          <div className="lg:sticky lg:top-8 h-fit">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
                Print Preview
              </h2>
              
              {/* Invoice Preview */}
              <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-inner text-gray-900" style={{ fontSize: `${fontSize}px`, fontFamily: 'monospace' }}>
                <div className="text-center mb-3">
                  <h3 className="font-bold text-lg text-gray-900">{legalName}</h3>
                  <p className="text-xs text-gray-700">{address}</p>
                  <p className="text-xs text-gray-700">{contactNumber}</p>
                  {taxNumber && <p className="text-xs text-gray-700">Tax No: {taxNumber}</p>}
                </div>

                <div className="border-t border-b border-gray-400 py-2 mb-2">
                  <h4 className="text-center font-bold text-sm text-gray-900">{invoiceType}</h4>
                  {headingDetails.invoiceNo && headingDetails.date && (
                    <div className="flex justify-between text-xs mt-1 text-gray-800">
                      {headingDetails.invoiceNo && <span>Invoice No: INV-001</span>}
                      {headingDetails.date && <span>Date: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                    </div>
                  )}
                  {headingDetails.time && (
                    <div className="text-xs text-gray-800 text-center">Time: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                  )}
                  {headingDetails.orderType && (
                    <div className="text-center text-xs text-gray-800 mt-1">Dine In | Table: 5</div>
                  )}
                </div>

                <table className="w-full text-xs mb-2 text-gray-900">
                  <thead>
                    <tr className="border-b border-gray-400">
                      {lineItemDetails.sn && <th className="text-left py-1 text-gray-900">SN</th>}
                      {lineItemDetails.particular && <th className="text-left py-1 text-gray-900">Particular</th>}
                      {lineItemDetails.rate && <th className="text-right py-1 text-gray-900">Rate</th>}
                      {lineItemDetails.qty && <th className="text-right py-1 text-gray-900">QTY</th>}
                      {lineItemDetails.amount && <th className="text-right py-1 text-gray-900">Amount</th>}
                    </tr>
                  </thead>
                  <tbody className="text-xs text-gray-800">
                    <tr>
                      {lineItemDetails.sn && <td>1</td>}
                      {lineItemDetails.particular && <td>Chicken Momo</td>}
                      {lineItemDetails.rate && <td className="text-right">300.00</td>}
                      {lineItemDetails.qty && <td className="text-right">2</td>}
                      {lineItemDetails.amount && <td className="text-right">600.00</td>}
                    </tr>
                    <tr>
                      {lineItemDetails.sn && <td>2</td>}
                      {lineItemDetails.particular && <td>Veg Chowmein</td>}
                      {lineItemDetails.rate && <td className="text-right">250.00</td>}
                      {lineItemDetails.qty && <td className="text-right">1</td>}
                      {lineItemDetails.amount && <td className="text-right">250.00</td>}
                    </tr>
                    <tr>
                      {lineItemDetails.sn && <td>3</td>}
                      {lineItemDetails.particular && <td>Cold Drink</td>}
                      {lineItemDetails.rate && <td className="text-right">50.00</td>}
                      {lineItemDetails.qty && <td className="text-right">3</td>}
                      {lineItemDetails.amount && <td className="text-right">150.00</td>}
                    </tr>
                  </tbody>
                </table>

                <div className="border-t border-gray-400 pt-2 space-y-1 text-xs mb-2 text-gray-900">
                  <div className="flex justify-between"><span>Sub Total:</span><span>1000.00</span></div>
                  <div className="flex justify-between"><span>Tax (13%):</span><span>130.00</span></div>
                  <div className="flex justify-between"><span>Discount (5%):</span><span>-50.00</span></div>
                  <div className="flex justify-between font-bold border-t border-gray-400 pt-1 text-base">
                    <span>Grand Total:</span><span>1080.00</span>
                  </div>
                  {footerDetails.inWords && (
                    <div className="text-xs italic text-gray-700 mt-1">In Words: One Thousand Eighty Only</div>
                  )}
                </div>

                {(footerDetails.paymentMode || footerDetails.billedBy || footerDetails.kotNumber) && (
                  <div className="text-xs border-t border-gray-300 pt-2 mb-2 space-y-0.5 text-gray-800">
                    {footerDetails.paymentMode && <div className="flex justify-between"><span>Payment Mode:</span><span>Cash</span></div>}
                    {footerDetails.billedBy && <div className="flex justify-between"><span>Billed By:</span><span>John Doe</span></div>}
                    {footerDetails.kotNumber && <div className="flex justify-between"><span>KOT Number:</span><span>#KOT-123</span></div>}
                    {footerDetails.serviceDuration && <div className="flex justify-between"><span>Service Duration:</span><span>25 mins</span></div>}
                  </div>
                )}

                <div className="text-center text-xs border-t border-gray-400 pt-2">
                  <p className="font-bold text-gray-900">{footerHeader}</p>
                  <p className="text-gray-700 mt-1">{footerText}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InvoiceSetting
