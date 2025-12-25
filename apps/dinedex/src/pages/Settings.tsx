import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, TabGroup, ActionButton } from '@/components/ui'

type SettingCategory = 'general' | 'order' | 'support'

const Settings = () => {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState<SettingCategory>('general')

  const generalSettings = [
    {
      title: 'Restaurant Details',
      description: 'Manage your restaurant basic information and profile',
      link: '/dinedex/settings/restaurant-details',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      gradient: 'from-orange-500 to-red-600'
    },
    {
      title: 'Theme & Appearance',
      description: 'Switch between light, dark and system themes for the dashboard',
      link: '/dinedex/settings/theme',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364 6.364l-1.414-1.414M8.05 8.05L6.636 6.636m0 10.728l1.414-1.414M17.95 8.05l1.414-1.414M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      gradient: 'from-sky-500 to-indigo-600'
    },
    {
      title: 'Tax & Rates',
      description: 'Configure tax rates and service charges',
      link: '/dinedex/settings/tax-rates',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
      gradient: 'from-green-500 to-emerald-600'
    },
    {
      title: 'Notifications',
      description: 'Manage notification preferences and alerts',
      link: '/dinedex/settings/notifications',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
      gradient: 'from-blue-500 to-indigo-600'
    },
    {
      title: 'Activity Log',
      description: 'View all activities and system logs',
      link: '/dinedex/settings/activity-log',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      gradient: 'from-purple-500 to-pink-600'
    },
    {
      title: 'Department',
      description: 'Manage restaurant departments and teams',
      link: '/dinedex/settings/department',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      gradient: 'from-cyan-500 to-teal-600'
    },
    {
      title: 'Billing & Subscription',
      description: 'Manage your subscription plans and billing',
      link: '/dinedex/settings/billing-subscription',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      gradient: 'from-yellow-500 to-amber-600'
    },
    {
      title: 'Users Role',
      description: 'Configure user roles and permissions',
      link: '/dinedex/settings/users-role',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      gradient: 'from-rose-500 to-red-600'
    },
    {
      title: 'Trash',
      description: 'View and restore deleted items',
      link: '/dinedex/settings/trash',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      ),
      gradient: 'from-gray-500 to-gray-600'
    },
  ]

  const orderSettings = [
    {
      title: 'Invoice Setting',
      description: 'Customize invoice templates and formats',
      link: '/dinedex/settings/invoice-setting',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      gradient: 'from-orange-500 to-red-600'
    },
    {
      title: 'Invoices',
      description: 'View and download all generated invoices',
      link: '/dinedex/settings/invoices',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      gradient: 'from-indigo-500 to-purple-600'
    },
    {
      title: 'KOT Setting',
      description: 'Configure Kitchen Order Ticket preferences',
      link: '/dinedex/settings/kot-setting',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      gradient: 'from-blue-500 to-indigo-600'
    },
    {
      title: 'Printer',
      description: 'Manage printer settings and configurations',
      link: '/dinedex/settings/printer',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
        </svg>
      ),
      gradient: 'from-green-500 to-emerald-600'
    },
  ]

  const supportSettings = [
    {
      title: 'Support & Feedback',
      description: 'Get help and share your feedback',
      link: '/dinedex/settings/support-feedback',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      gradient: 'from-purple-500 to-pink-600'
    },
  ]

  const tabs = [
    { 
      id: 'general', 
      label: 'General',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
    { 
      id: 'order', 
      label: 'Order',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      )
    },
    { 
      id: 'support', 
      label: 'Support',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    }
  ]

  const renderSettingCard = (setting: any, index: number) => (
    <button
      key={index}
      onClick={() => setting.link && navigate(setting.link)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left hover:shadow-xl hover:border-orange-200 transition-all group active:scale-[0.98]"
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 bg-gradient-to-br ${setting.gradient} rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform`}>
          {setting.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors">
            {setting.title}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-2">{setting.description}</p>
        </div>
        <svg className="w-5 h-5 text-gray-400 group-hover:text-orange-600 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Settings"
          subtitle="Manage your restaurant settings and preferences"
        >
          <ActionButton
            variant="outline"
            size="md"
            href="/dinedex/dashboard"
          >
            Back to Dashboard
          </ActionButton>
        </PageHeader>

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={activeCategory}
          onTabChange={(id) => setActiveCategory(id as SettingCategory)}
          theme="orange"
          className="mb-6"
        />

        {/* Settings Content */}
        {activeCategory === 'general' && (
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-900">General Settings</h2>
              <p className="text-sm text-gray-500">Configure your restaurant's general settings</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {generalSettings.map((setting, index) => renderSettingCard(setting, index))}
            </div>
          </div>
        )}

        {activeCategory === 'order' && (
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-900">Order Settings</h2>
              <p className="text-sm text-gray-500">Manage order-related configurations</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {orderSettings.map((setting, index) => renderSettingCard(setting, index))}
            </div>
          </div>
        )}

        {activeCategory === 'support' && (
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-900">Support & Help</h2>
              <p className="text-sm text-gray-500">Get help and system information</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {supportSettings.map((setting, index) => renderSettingCard(setting, index))}
            </div>
            
            {/* App Info Card */}
            <div className="mt-6 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white shadow-xl shadow-orange-500/20">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <span className="text-2xl font-black">M</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold">DineDex</h3>
                  <p className="text-orange-100 text-sm">Restaurant Management System</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <div className="text-orange-200 text-xs">Version</div>
                  <div className="font-bold">1.0.0</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <div className="text-orange-200 text-xs">Plan</div>
                  <div className="font-bold">Premium (Trial)</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Settings
