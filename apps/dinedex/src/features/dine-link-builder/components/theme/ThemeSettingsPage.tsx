// ============================================================================
// ThemeSettingsPage - Dedicated page for managing restaurant theme
// Accessible from Settings → Appearance
// ============================================================================

import React, { useMemo } from 'react'
import { useRestaurantTheme } from '../../hooks/useRestaurantTheme'
import { ThemeEditor } from './ThemeEditor'
import { ThemeProvider } from './ThemeProvider'
import { toast } from '@/lib/toast'

// ============================================================================
// ICONS
// ============================================================================

const MonitorIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const PhoneIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
)

// ============================================================================
// PROPS
// ============================================================================

interface ThemeSettingsPageProps {
  restaurantId: string
  restaurantName?: string
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ThemeSettingsPage({ restaurantId, restaurantName }: ThemeSettingsPageProps) {
  const { 
    theme, 
    isLoading, 
    isSaving,
    error,
    updateTheme, 
    saveTheme, 
    resetTheme, 
    applyPreset 
  } = useRestaurantTheme({ restaurantId })

  const [previewMode, setPreviewMode] = React.useState<'desktop' | 'mobile'>('desktop')

  // Handle save with toast notification
  const handleSave = async () => {
    const success = await saveTheme()
    if (success) {
      toast.success('Theme saved successfully!')
    } else {
      toast.error('Failed to save theme')
    }
    return success
  }

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Loading theme settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Appearance Settings</h1>
        <p className="text-gray-500 mt-1">
          Customize the look and feel of your QR menu and DineLink website
        </p>
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Theme Editor Panel */}
        <div>
          <ThemeEditor
            theme={theme}
            onUpdate={updateTheme}
            onSave={handleSave}
            onReset={resetTheme}
            onApplyPreset={applyPreset}
            isSaving={isSaving}
          />
        </div>

        {/* Live Preview Panel */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Preview Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Live Preview</h2>
              <p className="text-sm text-gray-500">See how your theme looks</p>
            </div>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setPreviewMode('desktop')}
                className={`p-2 rounded-lg transition-colors ${
                  previewMode === 'desktop' 
                    ? 'bg-white text-orange-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <MonitorIcon />
              </button>
              <button
                onClick={() => setPreviewMode('mobile')}
                className={`p-2 rounded-lg transition-colors ${
                  previewMode === 'mobile' 
                    ? 'bg-white text-orange-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <PhoneIcon />
              </button>
            </div>
          </div>

          {/* Preview Content */}
          <div className="p-6 bg-gray-50 min-h-[500px]">
            <div className={`mx-auto transition-all ${
              previewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'
            }`}>
              {/* Mock Device Frame for Mobile */}
              <div className={`bg-white rounded-2xl overflow-hidden shadow-xl ${
                previewMode === 'mobile' ? 'border-8 border-gray-800 rounded-[2.5rem]' : ''
              }`}>
                {/* Apply theme to preview */}
                <ThemeProvider theme={theme}>
                  {/* Preview: QR Menu */}
                  <div className="min-h-[450px]">
                    {/* Header */}
                    <div className="sticky top-0 z-10 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] backdrop-blur-lg border-b border-[var(--theme-border)] shadow-sm">
                      <div className="px-4 py-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                            </div>
                            <div>
                              <h1 className="text-lg font-bold text-white leading-tight">Menu</h1>
                              <div className="flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                <span className="text-xs text-white/80 font-semibold">Table 5</span>
                              </div>
                            </div>
                          </div>
                          <button className="relative p-3 bg-white/20 backdrop-blur text-white rounded-2xl shadow-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-[var(--theme-primary)] rounded-full text-xs font-bold flex items-center justify-center">
                              2
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Search */}
                    <div className="px-4 pt-4 bg-[var(--theme-bg)]">
                      <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--theme-text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                          type="text"
                          placeholder="Search menu items..."
                          className="w-full pl-10 pr-4 py-3 rounded-[var(--theme-radius-xl)] border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all"
                          readOnly
                        />
                      </div>
                    </div>

                    {/* Categories */}
                    <div className="px-4 pt-4 bg-[var(--theme-bg)]">
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        <button className="px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white shadow-md whitespace-nowrap">
                          All Items
                        </button>
                        <button className="px-4 py-2 rounded-full text-sm font-medium bg-[var(--theme-border)] text-[var(--theme-text-muted)] whitespace-nowrap flex items-center gap-2">
                          🍔 Burger
                        </button>
                        <button className="px-4 py-2 rounded-full text-sm font-medium bg-[var(--theme-border)] text-[var(--theme-text-muted)] whitespace-nowrap flex items-center gap-2">
                          🥟 Mo Mo
                        </button>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="p-4 bg-[var(--theme-bg)] space-y-3">
                      {/* Item 1 */}
                      <div className="bg-[var(--theme-surface)] rounded-[var(--theme-radius-xl)] p-4 shadow-[var(--theme-shadow-md)]">
                        <div className="flex items-start justify-between mb-1">
                          <h3 className="font-semibold text-[var(--theme-text)]">Veg Burger</h3>
                          <span className="w-5 h-5 rounded border-2 border-green-500 flex items-center justify-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                          </span>
                        </div>
                        <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-700 mb-2">
                          Hot
                        </span>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[var(--theme-primary)]">Rs. 200</span>
                          <span className="text-xs text-[var(--theme-text-muted)]">⏱ 20m</span>
                        </div>
                      </div>

                      {/* Item 2 */}
                      <div className="bg-[var(--theme-surface)] rounded-[var(--theme-radius-xl)] p-4 shadow-[var(--theme-shadow-md)]">
                        <div className="flex items-start justify-between mb-1">
                          <h3 className="font-semibold text-[var(--theme-text)]">Chicken Mo Mo</h3>
                          <span className="w-5 h-5 rounded border-2 border-red-500 flex items-center justify-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                          </span>
                        </div>
                        <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700 mb-2">
                          Medium
                        </span>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[var(--theme-primary)]">Rs. 180</span>
                          <span className="text-xs text-[var(--theme-text-muted)]">⏱ 15m</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </ThemeProvider>
              </div>
            </div>
          </div>

          {/* Preview Footer */}
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              This is a preview of how your QR Menu will look to customers
            </p>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
          <h3 className="font-semibold text-orange-800 mb-1">🎨 Theme Sync</h3>
          <p className="text-sm text-orange-700">
            Your theme settings apply to both the <strong>QR Menu</strong> (customer ordering page) 
            and your <strong>DineLink Website</strong>. This ensures a consistent brand experience.
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="font-semibold text-blue-800 mb-1">💡 Pro Tip</h3>
          <p className="text-sm text-blue-700">
            Start with a preset that matches your brand, then fine-tune individual colors. 
            Changes are previewed in real-time before saving.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ThemeSettingsPage
