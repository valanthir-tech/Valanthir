import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton } from '@/components/ui'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useRestaurant } from '@/hooks/api'

interface KOTSettings {
  printCount: number
  fontSize: number
  compactView: boolean
  footerText: string
  autoResetDaybook: boolean
  lastResetDate?: string // ISO date string - KOTs created before this date are hidden
  headingDetails: {
    kotNo: boolean
    orderType: boolean
    table: boolean
    orderBy: boolean
    time: boolean
  }
  lineItemDetails: {
    sn: boolean
    dishes: boolean
    qty: boolean
  }
  footerDetails: {
    kotRemarks: boolean
    dishRemarks: boolean
    printedBy: boolean
    printedAt: boolean
  }
}

const KOTSetting = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant, refreshRestaurants } = useSupabaseAuth()
  const { updateRestaurant, isLoading } = useRestaurant({ restaurantId: currentRestaurant?.id || '' })
  const [isSaving, setIsSaving] = useState(false)

  // Load settings from restaurant.settings JSON
  const settings = (currentRestaurant?.settings as Record<string, unknown>) || {}
  const kotSettings = settings.kot_settings as KOTSettings | undefined

  // Form States
  const [printCount, setPrintCount] = useState(kotSettings?.printCount || 1)
  const [fontSize, setFontSize] = useState(kotSettings?.fontSize || 12)
  const [compactView, setCompactView] = useState(kotSettings?.compactView || false)
  const [footerText, setFooterText] = useState(kotSettings?.footerText || 'Thank You!')
  const [autoResetDaybook, setAutoResetDaybook] = useState(kotSettings?.autoResetDaybook ?? true)

  // KOT Heading Details
  const [headingDetails, setHeadingDetails] = useState(kotSettings?.headingDetails || {
    kotNo: true,
    orderType: true,
    table: true,
    orderBy: true,
    time: true
  })

  // Line Items Details
  const [lineItemDetails, setLineItemDetails] = useState(kotSettings?.lineItemDetails || {
    sn: true,
    dishes: true,
    qty: true
  })

  // KOT Footer Details
  const [footerDetails, setFooterDetails] = useState(kotSettings?.footerDetails || {
    kotRemarks: true,
    dishRemarks: true,
    printedBy: true,
    printedAt: true
  })

  // Update state when restaurant data loads
  useEffect(() => {
    if (currentRestaurant) {
      const settings = (currentRestaurant.settings as Record<string, unknown>) || {}
      const kotSettings = settings.kot_settings as KOTSettings | undefined
      
      setPrintCount(kotSettings?.printCount || 1)
      setFontSize(kotSettings?.fontSize || 12)
      setCompactView(kotSettings?.compactView || false)
      setFooterText(kotSettings?.footerText || 'Thank You!')
      setAutoResetDaybook(kotSettings?.autoResetDaybook ?? true)
      
      if (kotSettings?.headingDetails) setHeadingDetails(kotSettings.headingDetails)
      if (kotSettings?.lineItemDetails) setLineItemDetails(kotSettings.lineItemDetails)
      if (kotSettings?.footerDetails) setFooterDetails(kotSettings.footerDetails)
    }
  }, [currentRestaurant])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const kotSettingsData: KOTSettings = {
        printCount,
        fontSize,
        compactView,
        footerText,
        autoResetDaybook,
        headingDetails,
        lineItemDetails,
        footerDetails
      }
      
      const existingSettings = (currentRestaurant?.settings as Record<string, unknown>) || {}
      const result = await updateRestaurant({
        settings: JSON.parse(JSON.stringify({
          ...existingSettings,
          kot_settings: kotSettingsData
        }))
      })
      
      if (result) {
        toast.success('Settings Saved', 'KOT settings saved successfully!')
        await refreshRestaurants()
      } else {
        toast.error('Error', 'Failed to save KOT settings')
      }
    } catch (err) {
      toast.error('Error', 'An unexpected error occurred')
    } finally {
      setIsSaving(false)
    }
  }

  const handleResetManually = async () => {
    if (!confirm('Are you sure you want to reset KOT display? This will hide all KOTs created before now. They will remain in the database but won\'t be shown in the KOT page.')) {
      return
    }

    setIsSaving(true)
    try {
      // Set last reset date to now - this will filter out old KOTs
      const resetDate = new Date().toISOString()
      
      const kotSettingsData: KOTSettings = {
        printCount,
        fontSize,
        compactView,
        footerText,
        autoResetDaybook,
        lastResetDate: resetDate, // Store reset date
        headingDetails,
        lineItemDetails,
        footerDetails
      }
      
      const existingSettings = (currentRestaurant?.settings as Record<string, unknown>) || {}
      const result = await updateRestaurant({
        settings: JSON.parse(JSON.stringify({
          ...existingSettings,
          kot_settings: kotSettingsData
        }))
      })
      
      if (result) {
        toast.success('KOT Reset', 'KOT display has been reset! All KOTs created before now are now hidden.')
        await refreshRestaurants()
        // Reload the page to refresh KOT list
        window.location.reload()
      } else {
        toast.error('Error', 'Failed to reset KOT display')
      }
    } catch (err) {
      console.error('Reset KOT error:', err)
      toast.error('Error', 'An unexpected error occurred while resetting')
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
          title="KOT Settings"
          subtitle="Configure Kitchen Order Ticket printing and display settings"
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
        <div className="grid lg:grid-cols-[1fr,380px] gap-6">
          {/* Left Column - Settings */}
          <div className="space-y-6">
            {/* Print Settings */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                </div>
                Print Settings
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Print Count <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={printCount}
                    onChange={(e) => setPrintCount(Number(e.target.value))}
                    min="1"
                    max="5"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                  <p className="text-xs text-gray-500 mt-1">Number of copies to print</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Font Size <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    min="8"
                    max="24"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                  <p className="text-xs text-gray-500 mt-1">Font size in pixels</p>
                </div>
              </div>

              {/* Compact View Toggle */}
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Compact View</p>
                    <p className="text-sm text-gray-500">Print KOT in condensed format</p>
                  </div>
                  <button
                    onClick={() => setCompactView(!compactView)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${compactView ? 'bg-orange-500' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${compactView ? 'translate-x-6' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* KOT Heading Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                KOT Heading Details
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {Object.entries(headingDetails).map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => toggleHeading(key as keyof typeof headingDetails)}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      value 
                        ? 'border-blue-500 bg-blue-50 text-blue-700' 
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded flex items-center justify-center ${value ? 'bg-blue-500' : 'bg-gray-200'}`}>
                      {value && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                    </div>
                    <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </button>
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
              
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(lineItemDetails).map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => toggleLineItem(key as keyof typeof lineItemDetails)}
                    className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      value 
                        ? 'border-green-500 bg-green-50 text-green-700' 
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded flex items-center justify-center ${value ? 'bg-green-500' : 'bg-gray-200'}`}>
                      {value && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                    </div>
                    <span className="font-semibold uppercase">{key === 'sn' ? 'S.N' : key}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* KOT Footer Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                KOT Footer Details
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(footerDetails).map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => toggleFooter(key as keyof typeof footerDetails)}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      value 
                        ? 'border-purple-500 bg-purple-50 text-purple-700' 
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded flex items-center justify-center ${value ? 'bg-purple-500' : 'bg-gray-200'}`}>
                      {value && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                    </div>
                    <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Text */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                Footer Text
              </h2>
              
              <input
                type="text"
                value={footerText}
                onChange={(e) => setFooterText(e.target.value)}
                placeholder="Enter footer text..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
              />
            </div>

            {/* Reset KOT Number */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-rose-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                Reset KOT Number
              </h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Auto Reset with Daybook</p>
                      <p className="text-sm text-gray-500">Reset KOT numbers when daybook closes</p>
                    </div>
                    <button
                      onClick={() => setAutoResetDaybook(!autoResetDaybook)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${autoResetDaybook ? 'bg-orange-500' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${autoResetDaybook ? 'translate-x-6' : ''}`} />
                    </button>
                  </div>
                </div>

                {kotSettings?.lastResetDate && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <p className="text-sm font-semibold text-green-800">Last Reset</p>
                    </div>
                    <p className="text-xs text-green-700">
                      {new Date(kotSettings.lastResetDate).toLocaleString()}
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      KOTs created before this date are hidden from the KOT page.
                    </p>
                  </div>
                )}

                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-800">
                    KOT display can be reset manually or automatically based on the Daybook close date. Resetting will hide all KOTs created before the reset time (they remain in the database).
                  </p>
                </div>

                <button
                  onClick={handleResetManually}
                  className="w-full px-6 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset KOT Numbers Manually
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Print Preview */}
          <div className="lg:sticky lg:top-8 h-fit space-y-6">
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
              
              {/* KOT Preview */}
              <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-inner" style={{ fontSize: `${fontSize}px`, fontFamily: 'monospace' }}>
                <div className="text-center mb-3">
                  <h3 className="font-bold text-lg text-gray-900">KOT 23</h3>
                </div>

                <div className="border-t border-b border-gray-300 py-2 mb-3 text-xs space-y-1 text-gray-900">
                  {headingDetails.orderType && <div className="text-gray-900">Type: Dine In</div>}
                  {headingDetails.table && <div className="text-gray-900">Table: Cabin 005</div>}
                  {headingDetails.orderBy && <div className="text-gray-900">Order By: Swadesh Nepali</div>}
                  {headingDetails.time && <div className="text-gray-900">Order At: 18 Sep 2025 12:41 PM</div>}
                </div>

                <table className="w-full text-xs mb-3">
                  <thead>
                    <tr className="border-b border-gray-300">
                      {lineItemDetails.sn && <th className="text-left py-1 text-gray-900 font-semibold">S.N</th>}
                      {lineItemDetails.dishes && <th className="text-left py-1 text-gray-900 font-semibold">Dishes</th>}
                      {lineItemDetails.qty && <th className="text-right py-1 text-gray-900 font-semibold">QTY</th>}
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    <tr className="border-b border-gray-200">
                      {lineItemDetails.sn && <td className="py-1 text-gray-900">1.</td>}
                      {lineItemDetails.dishes && <td className="py-1 text-gray-900"><div>Chicken Chowmin</div><div className="text-gray-700 ml-2">+ Extra Egg</div></td>}
                      {lineItemDetails.qty && <td className="text-right py-1 text-gray-900"><div>4</div></td>}
                    </tr>
                    <tr className="border-b border-gray-200">
                      {lineItemDetails.sn && <td className="py-1 text-gray-900">2.</td>}
                      {lineItemDetails.dishes && <td className="py-1 text-gray-900">Burger - Crunchy</td>}
                      {lineItemDetails.qty && <td className="text-right py-1 text-gray-900">4</td>}
                    </tr>
                    <tr className="border-b border-gray-200">
                      {lineItemDetails.sn && <td className="py-1 text-gray-900">3.</td>}
                      {lineItemDetails.dishes && <td className="py-1 text-gray-900">Yak Cheese Ball</td>}
                      {lineItemDetails.qty && <td className="text-right py-1 text-gray-900">3</td>}
                    </tr>
                  </tbody>
                </table>

                <div className="border-t border-gray-300 pt-2 mb-3 text-xs">
                  <div className="font-semibold text-gray-900">Total (Dish/QTY): 3/11</div>
                </div>

                {(footerDetails.kotRemarks || footerDetails.dishRemarks || footerDetails.printedBy || footerDetails.printedAt) && (
                  <div className="text-xs space-y-1 mb-3 text-right">
                    {footerDetails.kotRemarks && (
                      <div className="text-gray-900">
                        <span className="font-semibold">KOT Remarks:</span>
                        <span className="text-gray-900"> Please make it quick.</span>
                      </div>
                    )}
                    {footerDetails.printedBy && (
                      <div className="text-gray-900">
                        <span className="font-semibold">Printed By:</span>
                        <span className="text-gray-900"> John Doe</span>
                      </div>
                    )}
                    {footerDetails.printedAt && (
                      <div className="text-gray-900">
                        <span className="font-semibold">Printed At:</span>
                        <span className="text-gray-900"> 08 Nov 2025 08:59 PM</span>
                      </div>
                    )}
                  </div>
                )}

                {footerText && (
                  <div className="text-center border-t border-gray-300 pt-2 text-sm font-semibold text-gray-900">
                    {footerText}
                  </div>
                )}
              </div>
            </div>

            {/* Print Count Info */}
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-orange-900">{printCount} {printCount === 1 ? 'Copy' : 'Copies'}</p>
                  <p className="text-sm text-orange-700">Will be printed per KOT</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default KOTSetting
