// ============================================================================
// ThemeCustomizer Component - Color and Typography Customization
// ============================================================================

import React, { useState, useCallback } from 'react'
import type { ThemeConfig } from '../types'
import { THEME_PRESETS, DEFAULT_THEME } from '../constants'

interface ThemeCustomizerProps {
  theme: ThemeConfig
  onThemeChange: (theme: ThemeConfig) => void
  isOpen: boolean
  onClose: () => void
}

// Color Input Component
const ColorInput = ({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) => (
  <div className="flex items-center justify-between">
    <label className="text-sm text-gray-600">{label}</label>
    <div className="flex items-center gap-2">
      <div
        className="w-8 h-8 rounded-lg border border-gray-200 cursor-pointer"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="opacity-0 w-full h-full cursor-pointer"
        />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-24 px-2 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
        placeholder="#000000"
      />
    </div>
  </div>
)

// Font Select Component
const FontSelect = ({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) => {
  const fonts = [
    { value: 'Inter', label: 'Inter' },
    { value: 'Roboto', label: 'Roboto' },
    { value: 'Open Sans', label: 'Open Sans' },
    { value: 'Lato', label: 'Lato' },
    { value: 'Poppins', label: 'Poppins' },
    { value: 'Montserrat', label: 'Montserrat' },
    { value: 'Playfair Display', label: 'Playfair Display' },
    { value: 'Merriweather', label: 'Merriweather' },
    { value: 'Raleway', label: 'Raleway' },
    { value: 'Oswald', label: 'Oswald' },
    { value: 'Source Sans Pro', label: 'Source Sans Pro' },
    { value: 'Nunito', label: 'Nunito' },
  ]

  return (
    <div className="flex items-center justify-between">
      <label className="text-sm text-gray-600">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-40 px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
        style={{ fontFamily: value }}
      >
        {fonts.map((font) => (
          <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
            {font.label}
          </option>
        ))}
      </select>
    </div>
  )
}

// Slider Component
const Slider = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <label className="text-sm text-gray-600">{label}</label>
      <span className="text-sm font-medium text-gray-900">
        {value}{unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
    />
  </div>
)

// Select Component
const Select = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) => (
  <div className="flex items-center justify-between">
    <label className="text-sm text-gray-600">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-32 px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
)

export default function ThemeCustomizer({
  theme,
  onThemeChange,
  isOpen,
  onClose,
}: ThemeCustomizerProps) {
  const [activeTab, setActiveTab] = useState<'presets' | 'colors' | 'typography' | 'layout'>('presets')

  // Update a single theme property
  const updateTheme = useCallback(
    <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) => {
      onThemeChange({ ...theme, [key]: value })
    },
    [theme, onThemeChange]
  )

  // Apply a preset theme
  const applyPreset = useCallback(
    (presetId: string) => {
      const preset = THEME_PRESETS[presetId]
      if (preset) {
        onThemeChange(preset)
      }
    },
    [onThemeChange]
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="font-semibold text-gray-900">Theme Customizer</h2>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-gray-600 rounded"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        {(['presets', 'colors', 'typography', 'layout'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-2 py-2 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Presets Tab */}
        {activeTab === 'presets' && (
          <div className="space-y-3">
            <p className="text-sm text-gray-500 mb-4">
              Choose a preset theme to get started quickly
            </p>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(THEME_PRESETS).map(([presetId, presetTheme]) => (
                <button
                  key={presetId}
                  onClick={() => applyPreset(presetId)}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    theme.primaryColor === presetTheme.primaryColor &&
                    theme.backgroundColor === presetTheme.backgroundColor
                      ? 'border-green-600 ring-2 ring-green-100'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {/* Color Preview */}
                  <div className="flex gap-1 mb-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: presetTheme.primaryColor }}
                    />
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: presetTheme.secondaryColor }}
                    />
                    <div
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: presetTheme.backgroundColor }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {presetId}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Colors Tab */}
        {activeTab === 'colors' && (
          <div className="space-y-4">
            <div className="space-y-3 pb-4 border-b">
              <h3 className="text-sm font-medium text-gray-900">Brand Colors</h3>
              <ColorInput
                label="Primary"
                value={theme.primaryColor}
                onChange={(v) => updateTheme('primaryColor', v)}
              />
              <ColorInput
                label="Secondary"
                value={theme.secondaryColor}
                onChange={(v) => updateTheme('secondaryColor', v)}
              />
              <ColorInput
                label="Accent"
                value={theme.accentColor}
                onChange={(v) => updateTheme('accentColor', v)}
              />
            </div>

            <div className="space-y-3 pb-4 border-b">
              <h3 className="text-sm font-medium text-gray-900">Background</h3>
              <ColorInput
                label="Background"
                value={theme.backgroundColor}
                onChange={(v) => updateTheme('backgroundColor', v)}
              />
              <ColorInput
                label="Card"
                value={theme.cardColor}
                onChange={(v) => updateTheme('cardColor', v)}
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-900">Text Colors</h3>
              <ColorInput
                label="Text"
                value={theme.textColor}
                onChange={(v) => updateTheme('textColor', v)}
              />
              <ColorInput
                label="Muted Text"
                value={theme.mutedTextColor}
                onChange={(v) => updateTheme('mutedTextColor', v)}
              />
              <ColorInput
                label="Border"
                value={theme.borderColor}
                onChange={(v) => updateTheme('borderColor', v)}
              />
            </div>
          </div>
        )}

        {/* Typography Tab */}
        {activeTab === 'typography' && (
          <div className="space-y-4">
            <div className="space-y-3 pb-4 border-b">
              <h3 className="text-sm font-medium text-gray-900">Fonts</h3>
              <FontSelect
                label="Heading"
                value={theme.headingFont}
                onChange={(v) => updateTheme('headingFont', v as ThemeConfig['headingFont'])}
              />
              <FontSelect
                label="Body"
                value={theme.bodyFont}
                onChange={(v) => updateTheme('bodyFont', v as ThemeConfig['bodyFont'])}
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-900">Font Sizes</h3>
              <Slider
                label="Base Size"
                value={parseInt(theme.baseFontSize)}
                min={12}
                max={20}
                unit="px"
                onChange={(v) => updateTheme('baseFontSize', `${v}px`)}
              />
              <Slider
                label="Heading Scale"
                value={parseFloat(theme.headingScale)}
                min={1}
                max={2}
                step={0.1}
                onChange={(v) => updateTheme('headingScale', v.toFixed(1))}
              />
            </div>
          </div>
        )}

        {/* Layout Tab */}
        {activeTab === 'layout' && (
          <div className="space-y-4">
            <div className="space-y-3 pb-4 border-b">
              <h3 className="text-sm font-medium text-gray-900">Grid Settings</h3>
              <Slider
                label="Gap"
                value={theme.gridGap}
                min={8}
                max={32}
                unit="px"
                onChange={(v) => updateTheme('gridGap', v)}
              />
            </div>

            <div className="space-y-3 pb-4 border-b">
              <h3 className="text-sm font-medium text-gray-900">Card Style</h3>
              <Select
                label="Border Radius"
                value={theme.borderRadius}
                options={[
                  { value: 'none', label: 'None' },
                  { value: 'small', label: 'Small' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'large', label: 'Large' },
                  { value: 'full', label: 'Full' },
                ]}
                onChange={(v) => updateTheme('borderRadius', v as ThemeConfig['borderRadius'])}
              />
              <Select
                label="Shadow"
                value={theme.shadowStyle}
                options={[
                  { value: 'none', label: 'None' },
                  { value: 'subtle', label: 'Subtle' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'strong', label: 'Strong' },
                ]}
                onChange={(v) => updateTheme('shadowStyle', v as ThemeConfig['shadowStyle'])}
              />
              <Select
                label="Card Style"
                value={theme.cardStyle}
                options={[
                  { value: 'flat', label: 'Flat' },
                  { value: 'elevated', label: 'Elevated' },
                  { value: 'outlined', label: 'Outlined' },
                  { value: 'glass', label: 'Glass' },
                ]}
                onChange={(v) => updateTheme('cardStyle', v as ThemeConfig['cardStyle'])}
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-900">Content Padding</h3>
              <Select
                label="Padding"
                value={theme.contentPadding}
                options={[
                  { value: 'compact', label: 'Compact' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'spacious', label: 'Spacious' },
                ]}
                onChange={(v) => updateTheme('contentPadding', v as ThemeConfig['contentPadding'])}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t bg-gray-50">
        <button
          onClick={onClose}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  )
}
