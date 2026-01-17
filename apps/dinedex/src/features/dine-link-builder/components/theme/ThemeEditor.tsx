// ============================================================================
// ThemeEditor - Admin panel for customizing restaurant theme
// Shared between DineLink Website Builder and Settings page
// ============================================================================

import React, { useState } from 'react'
import type { RestaurantTheme, ThemeUpdate, ThemePresetKey } from '../../types/shared-theme'
import { 
  THEME_PRESETS, 
  FONT_OPTIONS, 
  BORDER_RADIUS_OPTIONS,
  CARD_STYLE_OPTIONS,
  BUTTON_STYLE_OPTIONS 
} from '../../constants/theme-presets'

// ============================================================================
// ICONS
// ============================================================================

const PaletteIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
)

const TypeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16" />
  </svg>
)

const LayoutIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
  </svg>
)

const SaveIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
  </svg>
)

const ResetIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
)

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface ThemeEditorProps {
  theme: RestaurantTheme
  onUpdate: (updates: ThemeUpdate) => void
  onSave: () => Promise<boolean>
  onReset: () => void
  onApplyPreset: (presetKey: ThemePresetKey) => void
  isSaving?: boolean
  showPreview?: boolean
}

// ============================================================================
// TABS
// ============================================================================

type TabKey = 'presets' | 'colors' | 'typography' | 'style'

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'presets', label: 'Presets', icon: <PaletteIcon /> },
  { key: 'colors', label: 'Colors', icon: <PaletteIcon /> },
  { key: 'typography', label: 'Typography', icon: <TypeIcon /> },
  { key: 'style', label: 'Style', icon: <LayoutIcon /> }
]

// ============================================================================
// COLOR INPUT COMPONENT
// ============================================================================

interface ColorInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  description?: string
}

const ColorInput: React.FC<ColorInputProps> = ({ label, value, onChange, description }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-200 hover:border-gray-300 transition-colors"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-24 px-2 py-1.5 text-sm font-mono border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
        placeholder="#000000"
      />
    </div>
  </div>
)

// ============================================================================
// SELECT INPUT COMPONENT
// ============================================================================

interface SelectInputProps {
  label: string
  value: string
  options: { value: string; label: string; preview?: string }[]
  onChange: (value: string) => void
  description?: string
}

const SelectInput: React.FC<SelectInputProps> = ({ label, value, options, onChange, description }) => (
  <div className="py-3 border-b border-gray-100 last:border-b-0">
    <label className="text-sm font-medium text-gray-700 block mb-1">{label}</label>
    {description && <p className="text-xs text-gray-500 mb-2">{description}</p>}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none bg-white"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label} {opt.preview && `- ${opt.preview}`}
        </option>
      ))}
    </select>
  </div>
)

// ============================================================================
// RADIO GROUP COMPONENT
// ============================================================================

interface RadioGroupProps {
  label: string
  value: string
  options: { value: string; label: string; description?: string }[]
  onChange: (value: string) => void
}

const RadioGroup: React.FC<RadioGroupProps> = ({ label, value, options, onChange }) => (
  <div className="py-3 border-b border-gray-100 last:border-b-0">
    <label className="text-sm font-medium text-gray-700 block mb-3">{label}</label>
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            value === opt.value
              ? 'bg-orange-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          title={opt.description}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
)

// ============================================================================
// TOGGLE COMPONENT
// ============================================================================

interface ToggleProps {
  label: string
  value: boolean
  onChange: (value: boolean) => void
  description?: string
}

const Toggle: React.FC<ToggleProps> = ({ label, value, onChange, description }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
    <button
      onClick={() => onChange(!value)}
      className={`relative w-12 h-6 rounded-full transition-colors ${
        value ? 'bg-orange-500' : 'bg-gray-200'
      }`}
    >
      <span
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
          value ? 'translate-x-7' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
)

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ThemeEditor({
  theme,
  onUpdate,
  onSave,
  onReset,
  onApplyPreset,
  isSaving = false,
  showPreview = false
}: ThemeEditorProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('presets')
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Handle save with feedback
  const handleSave = async () => {
    const success = await onSave()
    if (success) {
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 2000)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Theme Editor</h2>
          <p className="text-sm text-gray-500">Customize your restaurant's look and feel</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
          >
            <ResetIcon />
            Reset
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
              saveSuccess
                ? 'bg-green-500 text-white'
                : 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-lg'
            } disabled:opacity-50`}
          >
            <SaveIcon />
            {isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              activeTab === tab.key
                ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50/50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 max-h-[60vh] overflow-y-auto">
        {/* Presets Tab */}
        {activeTab === 'presets' && (
          <div>
            <p className="text-sm text-gray-500 mb-4">
              Choose a preset to quickly apply a color scheme. You can customize further in the Colors tab.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  onClick={() => onApplyPreset(preset.key as ThemePresetKey)}
                  className="p-4 rounded-xl border-2 border-gray-200 hover:border-orange-400 transition-all group text-left"
                >
                  {/* Color Preview */}
                  <div className="flex gap-1 mb-3">
                    <div
                      className="w-8 h-8 rounded-full shadow-inner"
                      style={{ backgroundColor: preset.preview.primary }}
                    />
                    <div
                      className="w-8 h-8 rounded-full shadow-inner"
                      style={{ backgroundColor: preset.preview.secondary }}
                    />
                    <div
                      className="w-8 h-8 rounded-full shadow-inner border border-gray-200"
                      style={{ backgroundColor: preset.preview.background }}
                    />
                  </div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                    {preset.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Colors Tab */}
        {activeTab === 'colors' && (
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Brand Colors</h3>
            <ColorInput
              label="Primary Color"
              value={theme.colors.primary}
              onChange={(v) => onUpdate({ colors: { primary: v } })}
              description="Buttons, active states, highlights"
            />
            <ColorInput
              label="Primary Dark"
              value={theme.colors.primaryDark}
              onChange={(v) => onUpdate({ colors: { primaryDark: v } })}
              description="Hover states, emphasis"
            />
            <ColorInput
              label="Primary Light"
              value={theme.colors.primaryLight}
              onChange={(v) => onUpdate({ colors: { primaryLight: v } })}
              description="Backgrounds, subtle highlights"
            />
            <ColorInput
              label="Secondary Color"
              value={theme.colors.secondary}
              onChange={(v) => onUpdate({ colors: { secondary: v } })}
              description="Secondary actions, accents"
            />
            <ColorInput
              label="Accent Color"
              value={theme.colors.accent}
              onChange={(v) => onUpdate({ colors: { accent: v } })}
              description="Badges, tags, special highlights"
            />
            
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mt-6 mb-3">Background Colors</h3>
            <ColorInput
              label="Background"
              value={theme.colors.background}
              onChange={(v) => onUpdate({ colors: { background: v } })}
              description="Page background color"
            />
            <ColorInput
              label="Surface"
              value={theme.colors.surface}
              onChange={(v) => onUpdate({ colors: { surface: v } })}
              description="Cards, panels, components"
            />
            
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mt-6 mb-3">Text Colors</h3>
            <ColorInput
              label="Text Color"
              value={theme.colors.text}
              onChange={(v) => onUpdate({ colors: { text: v } })}
              description="Primary text color"
            />
            <ColorInput
              label="Muted Text"
              value={theme.colors.textMuted}
              onChange={(v) => onUpdate({ colors: { textMuted: v } })}
              description="Secondary, less important text"
            />
            <ColorInput
              label="Border Color"
              value={theme.colors.border}
              onChange={(v) => onUpdate({ colors: { border: v } })}
              description="Borders, dividers"
            />
          </div>
        )}

        {/* Typography Tab */}
        {activeTab === 'typography' && (
          <div className="space-y-1">
            <SelectInput
              label="Heading Font"
              value={theme.typography.headingFont}
              options={FONT_OPTIONS}
              onChange={(v) => onUpdate({ typography: { headingFont: v as any } })}
              description="Font used for headings and titles"
            />
            <SelectInput
              label="Body Font"
              value={theme.typography.bodyFont}
              options={FONT_OPTIONS}
              onChange={(v) => onUpdate({ typography: { bodyFont: v as any } })}
              description="Font used for body text and labels"
            />
            <RadioGroup
              label="Font Size"
              value={theme.typography.fontSize}
              options={[
                { value: 'sm', label: 'Small', description: 'Compact text' },
                { value: 'md', label: 'Medium', description: 'Default size' },
                { value: 'lg', label: 'Large', description: 'Larger text' }
              ]}
              onChange={(v) => onUpdate({ typography: { fontSize: v as any } })}
            />
            
            {/* Font Preview */}
            <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Preview</h4>
              <div style={{ fontFamily: theme.typography.headingFont }}>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Name</h3>
              </div>
              <div style={{ fontFamily: theme.typography.bodyFont }}>
                <p className="text-gray-600">This is how your body text will look. Delicious food awaits you!</p>
              </div>
            </div>
          </div>
        )}

        {/* Style Tab */}
        {activeTab === 'style' && (
          <div className="space-y-1">
            <RadioGroup
              label="Border Radius"
              value={theme.style.borderRadius}
              options={BORDER_RADIUS_OPTIONS}
              onChange={(v) => onUpdate({ style: { borderRadius: v as any } })}
            />
            <RadioGroup
              label="Card Style"
              value={theme.style.cardStyle}
              options={CARD_STYLE_OPTIONS}
              onChange={(v) => onUpdate({ style: { cardStyle: v as any } })}
            />
            <RadioGroup
              label="Button Style"
              value={theme.style.buttonStyle}
              options={BUTTON_STYLE_OPTIONS}
              onChange={(v) => onUpdate({ style: { buttonStyle: v as any } })}
            />
            
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Effects</h3>
              <Toggle
                label="Enable Animations"
                value={theme.style.enableAnimations}
                onChange={(v) => onUpdate({ style: { enableAnimations: v } })}
                description="Smooth transitions and hover effects"
              />
              <Toggle
                label="Enable Shadows"
                value={theme.style.enableShadows}
                onChange={(v) => onUpdate({ style: { enableShadows: v } })}
                description="Subtle shadows for depth"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer with preview note */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-500">
          ✨ Changes apply to both your <strong>QR Menu</strong> and <strong>DineLink Website</strong>
        </p>
      </div>
    </div>
  )
}

export default ThemeEditor
