import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState } from 'react'

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general')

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
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Platform Name</label><input type="text" defaultValue="PRoDuctTest101" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Platform URL</label><input type="text" defaultValue="https://app.producttest.com" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Support Email</label><input type="email" defaultValue="support@producttest.com" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Support Phone</label><input type="tel" defaultValue="+977-9800000000" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                  </div>
                </div>
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Default Settings</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Auto-approve new tenants</div><div className="text-xs md:text-sm text-gray-600">Automatically activate new tenant registrations</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Enable trial period</div><div className="text-xs md:text-sm text-gray-600">Allow 14-day free trial for new tenants</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Maintenance mode</div><div className="text-xs md:text-sm text-gray-600">Temporarily disable access for maintenance</div></div></label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Authentication</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Enforce strong passwords</div><div className="text-xs md:text-sm text-gray-600">Require minimum 8 characters with special characters</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Two-factor authentication</div><div className="text-xs md:text-sm text-gray-600">Require 2FA for all admin accounts</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Login attempt limits</div><div className="text-xs md:text-sm text-gray-600">Lock account after 5 failed login attempts</div></div></label>
                  </div>
                </div>
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Session Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Session Timeout (minutes)</label><input type="number" defaultValue="30" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Max Concurrent Sessions</label><input type="number" defaultValue="3" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'billing' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Payment Configuration</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded" /><span className="text-sm md:text-base font-semibold text-gray-900">Enable eSewa</span></label>
                    <label className="flex items-center gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded" /><span className="text-sm md:text-base font-semibold text-gray-900">Enable Khalti</span></label>
                    <label className="flex items-center gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded" /><span className="text-sm md:text-base font-semibold text-gray-900">Enable Bank Transfer</span></label>
                    <label className="flex items-center gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded" /><span className="text-sm md:text-base font-semibold text-gray-900">Enable Credit/Debit Cards</span></label>
                  </div>
                </div>
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Billing Cycle</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Grace Period (days)</label><input type="number" defaultValue="7" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">Invoice Due Days</label><input type="number" defaultValue="15" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">Email Notifications</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">New tenant registration</div><div className="text-xs md:text-sm text-gray-600">Notify when new tenant signs up</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Payment failures</div><div className="text-xs md:text-sm text-gray-600">Alert on failed payment transactions</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">System alerts</div><div className="text-xs md:text-sm text-gray-600">Critical system events and errors</div></div></label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">API Configuration</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">API Rate Limit (requests/min)</label><input type="number" defaultValue="100" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                    <div><label className="block text-xs md:text-sm font-semibold text-gray-700 mb-2">API Timeout (seconds)</label><input type="number" defaultValue="30" className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary" /></div>
                  </div>
                </div>
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">API Keys</h3>
                  <div className="bg-gray-50 rounded-lg p-3 md:p-4 border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs md:text-sm font-semibold text-gray-700">Production API Key</span>
                      <button className="text-xs md:text-sm text-brand-primary hover:underline active:scale-95 transition-all">Regenerate</button>
                    </div>
                    <div className="font-mono text-xs md:text-sm bg-white p-2 md:p-3 rounded border border-gray-300 break-all">pk_live_abcd1234efgh5678ijkl9012mnop3456</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="p-4 md:p-6 space-y-4 md:space-y-6">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4">System Configuration</h3>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Enable debug mode</div><div className="text-xs md:text-sm text-gray-600">Show detailed error logs (not recommended for production)</div></div></label>
                    <label className="flex items-start gap-3 p-3 md:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all"><input type="checkbox" defaultChecked className="w-4 h-4 md:w-5 md:h-5 text-brand-primary focus:ring-brand-primary rounded mt-0.5" /><div><div className="text-sm md:text-base font-semibold text-gray-900">Cache enabled</div><div className="text-xs md:text-sm text-gray-600">Enable caching for better performance</div></div></label>
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 md:p-4">
                  <h3 className="text-base md:text-lg font-bold text-red-900 mb-2">Danger Zone</h3>
                  <p className="text-xs md:text-sm text-red-700 mb-3 md:mb-4">These actions are irreversible. Please proceed with caution.</p>
                  <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                    <button className="px-3 md:px-4 py-2 text-sm md:text-base bg-red-600 text-white rounded-lg hover:bg-red-700 active:scale-95 transition-all">Clear All Cache</button>
                    <button className="px-3 md:px-4 py-2 text-sm md:text-base bg-red-600 text-white rounded-lg hover:bg-red-700 active:scale-95 transition-all">Reset to Defaults</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <button className="w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 text-sm md:text-base bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 active:scale-95 transition-all shadow-lg">Save Changes</button>
          </div>
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Settings

