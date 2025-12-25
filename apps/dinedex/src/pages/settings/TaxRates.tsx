import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, StatsCard, EmptyState, CustomSelect } from '@/components/ui'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useRestaurant } from '@/hooks/api'

interface Tax {
  id: string
  name: string
  rate: number
  status: 'active' | 'inactive'
}

interface TaxSettings {
  taxes: Tax[]
  priceRelation: 'inclusive' | 'exclusive'
  legalName: string
  contact: string
  taxNumber: string
  address: string
  invoiceType: string
}

const TaxRates = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant, refreshRestaurants } = useSupabaseAuth()
  const { updateRestaurant, isLoading } = useRestaurant({ restaurantId: currentRestaurant?.id || '' })
  
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddTax, setShowAddTax] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Load settings from restaurant.settings JSON
  const settings = (currentRestaurant?.settings as Record<string, unknown>) || {}
  const taxSettings = settings.tax_settings as TaxSettings | undefined
  
  const [priceRelation, setPriceRelation] = useState<'inclusive' | 'exclusive'>(taxSettings?.priceRelation || 'inclusive')
  const [restaurantDetails, setRestaurantDetails] = useState({
    legalName: taxSettings?.legalName || currentRestaurant?.name || '',
    contact: taxSettings?.contact || currentRestaurant?.phone || '',
    taxNumber: taxSettings?.taxNumber || '',
    address: taxSettings?.address || currentRestaurant?.address || '',
    invoiceType: taxSettings?.invoiceType || 'Estimate Invoice'
  })

  const [taxes, setTaxes] = useState<Tax[]>(taxSettings?.taxes || [])
  const [newTax, setNewTax] = useState({ name: '', rate: 0 })
  
  // Update state when restaurant data loads
  useEffect(() => {
    if (currentRestaurant) {
      const settings = (currentRestaurant.settings as Record<string, unknown>) || {}
      const taxSettings = settings.tax_settings as TaxSettings | undefined
      
      setPriceRelation(taxSettings?.priceRelation || 'inclusive')
      setRestaurantDetails({
        legalName: taxSettings?.legalName || currentRestaurant.name || '',
        contact: taxSettings?.contact || currentRestaurant.phone || '',
        taxNumber: taxSettings?.taxNumber || '',
        address: taxSettings?.address || currentRestaurant.address || '',
        invoiceType: taxSettings?.invoiceType || 'Estimate Invoice'
      })
      setTaxes(taxSettings?.taxes || [])
    }
  }, [currentRestaurant])

  const handleAddTax = () => {
    if (newTax.name && newTax.rate > 0) {
      const tax: Tax = {
        id: crypto.randomUUID(),
        name: newTax.name,
        rate: newTax.rate,
        status: 'active'
      }
      setTaxes([...taxes, tax])
      setNewTax({ name: '', rate: 0 })
      setShowAddTax(false)
    }
  }

  const toggleTaxStatus = (id: string) => {
    setTaxes(taxes.map(tax => 
      tax.id === id 
        ? { ...tax, status: tax.status === 'active' ? 'inactive' : 'active' as 'active' | 'inactive' }
        : tax
    ))
  }

  const deleteTax = (id: string) => {
    if (confirm('Are you sure you want to delete this tax?')) {
      setTaxes(taxes.filter(tax => tax.id !== id))
    }
  }

  // Save all tax settings to Supabase
  const handleSaveSettings = async () => {
    setIsSaving(true)
    try {
      const taxSettingsData: TaxSettings = {
        taxes,
        priceRelation,
        legalName: restaurantDetails.legalName,
        contact: restaurantDetails.contact,
        taxNumber: restaurantDetails.taxNumber,
        address: restaurantDetails.address,
        invoiceType: restaurantDetails.invoiceType
      }
      
      const existingSettings = (currentRestaurant?.settings as Record<string, unknown>) || {}
      const result = await updateRestaurant({
        settings: JSON.parse(JSON.stringify({
          ...existingSettings,
          tax_settings: taxSettingsData
        }))
      })
      
      if (result) {
        toast.success('Settings Saved', 'Tax settings have been updated successfully')
        await refreshRestaurants()
      } else {
        toast.error('Error', 'Failed to save tax settings')
      }
    } catch (err) {
      toast.error('Error', 'An unexpected error occurred')
    } finally {
      setIsSaving(false)
    }
  }

  const filteredTaxes = taxes.filter(tax =>
    tax.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const activeTaxes = taxes.filter(t => t.status === 'active')
  const totalTaxRate = activeTaxes.reduce((sum, t) => sum + t.rate, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Tax & Rates"
          subtitle="Configure tax settings and rates for your restaurant"
          backLink="/dinedex/settings"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowAddTax(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Add Tax
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
            label="Total Taxes"
            value={taxes.length}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Active Taxes"
            value={activeTaxes.length}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            label="Total Rate"
            value={`${totalTaxRate}%`}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Price Type"
            value={priceRelation === 'inclusive' ? 'Inclusive' : 'Exclusive'}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Tax Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Restaurant Tax Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                Restaurant Tax Details
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Legal Name</label>
                  <input
                    type="text"
                    value={restaurantDetails.legalName}
                    onChange={(e) => setRestaurantDetails({ ...restaurantDetails, legalName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact</label>
                  <input
                    type="text"
                    value={restaurantDetails.contact}
                    onChange={(e) => setRestaurantDetails({ ...restaurantDetails, contact: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax Number</label>
                  <input
                    type="text"
                    value={restaurantDetails.taxNumber}
                    onChange={(e) => setRestaurantDetails({ ...restaurantDetails, taxNumber: e.target.value })}
                    placeholder="Enter tax registration number"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>
                <div>
                  <CustomSelect
                    label="Invoice Type"
                    value={restaurantDetails.invoiceType}
                    onChange={(value) => setRestaurantDetails({ ...restaurantDetails, invoiceType: value })}
                    options={[
                      { value: 'Estimate Invoice', label: 'Estimate Invoice' },
                      { value: 'Tax Invoice', label: 'Tax Invoice' },
                      { value: 'Proforma Invoice', label: 'Proforma Invoice' }
                    ]}
                    fullWidth
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={restaurantDetails.address}
                    onChange={(e) => setRestaurantDetails({ ...restaurantDetails, address: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Price and Tax Relation */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                Price and Tax Relation
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  onClick={() => setPriceRelation('inclusive')}
                  className={`p-5 rounded-xl border-2 text-left transition-all ${
                    priceRelation === 'inclusive'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                      priceRelation === 'inclusive' ? 'border-orange-500' : 'border-gray-300'
                    }`}>
                      {priceRelation === 'inclusive' && <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Inclusive</h3>
                      <p className="text-sm text-gray-600">Menu prices include all taxes. Customers pay what they see.</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setPriceRelation('exclusive')}
                  className={`p-5 rounded-xl border-2 text-left transition-all ${
                    priceRelation === 'exclusive'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                      priceRelation === 'exclusive' ? 'border-orange-500' : 'border-gray-300'
                    }`}>
                      {priceRelation === 'exclusive' && <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Exclusive</h3>
                      <p className="text-sm text-gray-600">Taxes are added on top of menu prices at checkout.</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Search */}
            <FilterBar>
              <FilterSearch
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search taxes..."
                className="w-full md:w-64"
              />
            </FilterBar>

            {/* Tax List */}
            {filteredTaxes.length === 0 ? (
              <EmptyState
                icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
                title="No Taxes Found"
                description="No taxes match your search. Add a new tax to get started."
                actionLabel="Add Tax"
                onAction={() => setShowAddTax(true)}
              />
            ) : (
              <div className="space-y-3">
                {filteredTaxes.map((tax) => (
                  <div
                    key={tax.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                          tax.status === 'active' 
                            ? 'bg-gradient-to-br from-orange-500 to-red-600' 
                            : 'bg-gray-200'
                        }`}>
                          <span className={`text-xl font-bold ${tax.status === 'active' ? 'text-white' : 'text-gray-500'}`}>
                            {tax.rate}%
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">{tax.name}</h3>
                          <p className="text-sm text-gray-500">Rate: {tax.rate}%</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleTaxStatus(tax.id)}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                            tax.status === 'active'
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {tax.status === 'active' ? 'Active' : 'Inactive'}
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-all text-gray-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => deleteTax(tax.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-all text-red-600"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Tax Summary */}
            <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-bold mb-4">Tax Summary</h3>
              <div className="space-y-3">
                {activeTaxes.map(tax => (
                  <div key={tax.id} className="flex items-center justify-between">
                    <span className="text-orange-100">{tax.name}</span>
                    <span className="font-bold">{tax.rate}%</span>
                  </div>
                ))}
                <div className="border-t border-white/30 pt-3 mt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total Tax Rate</span>
                    <span className="text-2xl font-bold">{totalTaxRate}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-blue-900 mb-1">About Tax Configuration</h3>
                  <p className="text-sm text-blue-800">
                    Configure your restaurant's tax settings carefully. Changes will affect all future invoices and billing calculations.
                  </p>
                </div>
              </div>
            </div>

            <ActionButton 
              variant="primary" 
              size="lg" 
              fullWidth 
              onClick={handleSaveSettings}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Save Changes
                </>
              )}
            </ActionButton>
          </div>
        </div>

        {/* Add Tax Modal */}
        {showAddTax && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Add New Tax</h2>
                <button
                  onClick={() => setShowAddTax(false)}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newTax.name}
                    onChange={(e) => setNewTax({ ...newTax, name: e.target.value })}
                    placeholder="e.g., VAT, Service Charge"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate (%) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={newTax.rate || ''}
                    onChange={(e) => setNewTax({ ...newTax, rate: parseFloat(e.target.value) || 0 })}
                    placeholder="e.g., 13"
                    min="0"
                    max="100"
                    step="0.01"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="outline" size="lg" fullWidth onClick={() => setShowAddTax(false)}>
                  Cancel
                </ActionButton>
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleAddTax}>
                  Add Tax
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TaxRates
