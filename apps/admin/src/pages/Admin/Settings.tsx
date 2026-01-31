import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState } from 'react'
import { usePlatformSettings } from '@/hooks/api/useSettings'
import { toast } from 'react-hot-toast'

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general')
  const { settings, loading, saving, updateSettings } = usePlatformSettings()

  // Local state for form management (simplification: we write directly to handleSave, but could use local state)
  // For better UX, we'll store working copies in state when settings load, but for now we'll just read from 'settings' and on change update a local delta.
  const [localChanges, setLocalChanges] = useState<Record<string, any>>({})

  const handleChange = (key: string, value: any) => {
    setLocalChanges(prev => ({ ...prev, [key]: value }))
  }

  // Helper to get value: local change > fetched setting > default
  const getValue = (key: string, defaultValue: any) => {
    if (key in localChanges) return localChanges[key]
    if (settings && key in settings) return settings[key]
    return defaultValue
  }

  const handleSave = async () => {
    if (Object.keys(localChanges).length === 0) return

    const result = await updateSettings(localChanges)
    if (result.success) {
      toast.success('Settings saved successfully')
      setLocalChanges({})
    } else {
      toast.error('Failed to save settings')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0 min-w-0">
        <div className="p-4 md:p-6 lg:p-8 pt-6 md:pt-6 lg:pt-8 max-w-full overflow-x-hidden">
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Platform Settings</h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">Configure and manage platform-wide settings</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-4 overflow-hidden">
            <div className="border-b border-gray-200 overflow-x-auto scrollbar-hide">
              <div className="flex min-w-max">
                {['general', 'security', 'billing', 'notifications', 'api', 'advanced'].map((tab) => (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 md:px-6 py-2.5 md:py-3 text-sm md:text-base font-semibold transition-all whitespace-nowrap ${activeTab === tab ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
                ))}
              </div>
            </div>

            {activeTab === 'general' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Platform Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div>
                      <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Platform Name</label>
                      <input type="text" value={getValue('platform_name', 'Valanthir Admin')} onChange={(e) => handleChange('platform_name', e.target.value)} className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                      <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Platform URL</label>
                      <input type="text" value={getValue('platform_url', 'https://admin.valanthir.com')} onChange={(e) => handleChange('platform_url', e.target.value)} className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                      <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Support Email</label>
                      <input type="email" value={getValue('email_sender_address', 'support@valanthir.com')} onChange={(e) => handleChange('email_sender_address', e.target.value)} className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                      <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Support Phone</label>
                      <input type="tel" value={getValue('support_phone', '+977-9800000000')} onChange={(e) => handleChange('support_phone', e.target.value)} className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Default Settings</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all">
                      <input type="checkbox" checked={getValue('auto_approve_tenants', true)} onChange={(e) => handleChange('auto_approve_tenants', e.target.checked)} className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" />
                      <div><div className="text-sm md:text-base font-semibold text-gray-900">Auto-approve new tenants</div><div className="text-xs md:text-sm text-gray-600">Automatically activate new tenant registrations</div></div>
                    </label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all">
                      <input type="checkbox" checked={getValue('enable_trial', true)} onChange={(e) => handleChange('enable_trial', e.target.checked)} className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" />
                      <div><div className="text-sm md:text-base font-semibold text-gray-900">Enable trial period</div><div className="text-xs md:text-sm text-gray-600">Allow {getValue('trial_days', 14)}-day free trial for new tenants</div></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Email Notifications (System)</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all">
                      <input type="checkbox" checked={getValue('notify_new_tenant', true)} onChange={(e) => handleChange('notify_new_tenant', e.target.checked)} className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" />
                      <div><div className="text-sm md:text-base font-semibold text-gray-900">New tenant registration</div><div className="text-xs md:text-sm text-gray-600">Notify when new tenant signs up</div></div>
                    </label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all">
                      <input type="checkbox" checked={getValue('notify_payment_failure', true)} onChange={(e) => handleChange('notify_payment_failure', e.target.checked)} className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" />
                      <div><div className="text-sm md:text-base font-semibold text-gray-900">Payment failures</div><div className="text-xs md:text-sm text-gray-600">Alert on failed payment transactions</div></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* ... Other tabs can be implemented similarly using getValue/handleChange ... */}
            {activeTab === 'advanced' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">System Configuration</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" checked={getValue('debug_mode', false)} onChange={(e) => handleChange('debug_mode', e.target.checked)} className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Enable debug mode</div><div className="text-xs md:text-sm text-gray-600">Show detailed error logs (not recommended for production)</div></div></label>
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 md:p-4">
                  <h3 className="text-base md:text-lg font-bold text-red-900 mb-2">Danger Zone</h3>
                  <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                    <button onClick={() => toast.error('Cache clear simulated')} className="px-3 md:px-4 py-2 text-sm md:text-base bg-red-600 text-white rounded-lg hover:bg-red-700 active:scale-95 transition-all">Clear All Cache</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={handleSave}
              disabled={saving || Object.keys(localChanges).length === 0}
              className="w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 text-sm md:text-base bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Settings
