// ============================================================================
// Theme Settings Page - Manage dashboard and brand themes
// ============================================================================

import { useState } from 'react'
import { PageHeader } from '@/components/ui'
import { ThemeSettingsPage as BrandThemeSettings } from '@/features/dine-link-builder/components/theme'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

// ============================================================================
// ICONS
// ============================================================================

const SunIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
)

const MoonIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
)

const MonitorIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const PaletteIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
)

// ============================================================================
// TYPES
// ============================================================================

type ThemeMode = 'light' | 'dark' | 'system'
type TabType = 'dashboard' | 'brand'

// ============================================================================
// COMPONENT
// ============================================================================

const ThemeSettings = () => {
  const { currentRestaurant } = useSupabaseAuth()
  const [activeTab, setActiveTab] = useState<TabType>('brand')
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('theme')
    return (saved as ThemeMode) || 'system'
  })

  // Handle dashboard theme change
  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode)
    localStorage.setItem('theme', mode)
    
    // Apply theme to document
    const root = document.documentElement
    if (mode === 'dark') {
      root.classList.add('dark')
    } else if (mode === 'light') {
      root.classList.remove('dark')
    } else {
      // System preference
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    }
  }

  const themeModes = [
    { mode: 'light' as ThemeMode, label: 'Light', icon: <SunIcon />, description: 'Always use light mode' },
    { mode: 'dark' as ThemeMode, label: 'Dark', icon: <MoonIcon />, description: 'Always use dark mode' },
    { mode: 'system' as ThemeMode, label: 'System', icon: <MonitorIcon />, description: 'Follow system preference' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <PageHeader
        title="Theme & Appearance"
        subtitle="Customize your dashboard and brand appearance"
        backLink="/settings"
      />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 bg-white p-1 rounded-xl shadow-sm border border-gray-100 w-fit">
          <button
            onClick={() => setActiveTab('brand')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === 'brand'
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <PaletteIcon />
            Brand Theme
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <MonitorIcon />
            Dashboard Theme
          </button>
        </div>

        {/* Dashboard Theme Settings */}
        {activeTab === 'dashboard' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">Dashboard Appearance</h2>
              <p className="text-gray-500 text-sm mt-1">
                Choose how the admin dashboard looks for you
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {themeModes.map(({ mode, label, icon, description }) => (
                <button
                  key={mode}
                  onClick={() => handleThemeChange(mode)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    themeMode === mode
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                    themeMode === mode
                      ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {icon}
                  </div>
                  <h3 className={`font-semibold mb-1 ${
                    themeMode === mode ? 'text-orange-600' : 'text-gray-900'
                  }`}>
                    {label}
                  </h3>
                  <p className="text-sm text-gray-500">{description}</p>
                </button>
              ))}
            </div>

            {/* Preview */}
            <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Preview</h3>
              <div className={`rounded-xl overflow-hidden shadow-lg ${
                themeMode === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}>
                <div className={`p-4 border-b ${
                  themeMode === 'dark' ? 'border-gray-700' : 'border-gray-100'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl" />
                    <div>
                      <div className={`h-4 w-32 rounded ${
                        themeMode === 'dark' ? 'bg-gray-600' : 'bg-gray-200'
                      }`} />
                      <div className={`h-3 w-24 rounded mt-1 ${
                        themeMode === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                      }`} />
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div className={`h-8 w-full rounded ${
                    themeMode === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                  }`} />
                  <div className={`h-8 w-3/4 rounded ${
                    themeMode === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                  }`} />
                  <div className={`h-8 w-1/2 rounded ${
                    themeMode === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                  }`} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Brand Theme Settings (QR Menu & DineLink) */}
        {activeTab === 'brand' && currentRestaurant?.id && (
          <BrandThemeSettings 
            restaurantId={currentRestaurant.id}
            restaurantName={currentRestaurant.name}
          />
        )}

        {activeTab === 'brand' && !currentRestaurant?.id && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <PaletteIcon />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Restaurant Selected
            </h3>
            <p className="text-gray-500">
              Please select a restaurant to customize its brand theme.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ThemeSettings
