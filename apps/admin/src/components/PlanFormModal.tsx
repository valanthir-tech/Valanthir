import { useState, useEffect } from 'react'
import {
  X, Save, Loader2, Info, Package, Settings2, Sparkles,
  FileText, Users, Database, BarChart3, Link2, Palette, Key, Clock,
  AlertTriangle
} from 'lucide-react'
import { LimitInput } from './ui/LimitInput'
import { SubscriptionPlan, PlanFormData, DEFAULT_PLAN_VALUES } from '@/hooks/api/usePlans'

// ============================================================================
// Types
// ============================================================================

export interface PlanFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: PlanFormData) => Promise<void>
  plan?: SubscriptionPlan | null
  isLoading?: boolean
}

type TabId = 'basic' | 'limits' | 'features'

// ============================================================================
// Validation
// ============================================================================

const validatePlan = (data: PlanFormData): string[] => {
  const errors: string[] = []
  
  if (!data.name || data.name.length < 2) {
    errors.push('Plan name must be at least 2 characters')
  }
  
  if (!/^[a-z0-9_-]+$/.test(data.name)) {
    errors.push('Plan name must be lowercase with only letters, numbers, underscores, and hyphens')
  }
  
  if (!data.display_name || data.display_name.length < 2) {
    errors.push('Display name must be at least 2 characters')
  }
  
  if (data.price_monthly < 0) {
    errors.push('Monthly price cannot be negative')
  }
  
  if (data.price_bimonthly < 0) {
    errors.push('Bi-monthly price cannot be negative')
  }
  
  if (data.price_yearly < 0) {
    errors.push('Yearly price cannot be negative')
  }
  
  // Validate limits (must be -1 for unlimited or >= 0)
  const limitFields: (keyof PlanFormData)[] = [
    'max_tables', 'max_spaces', 'max_staff_per_restaurant',
    'max_menu_items', 'max_categories', 'max_addons',
    'max_customers', 'max_orders_per_month'
  ]
  
  for (const field of limitFields) {
    const value = data[field] as number
    if (value < -1) {
      const readableField = field.replace(/_/g, ' ').replace('max ', '')
      errors.push(`${readableField} must be -1 (unlimited) or a positive number`)
    }
  }
  
  if (data.trial_days < 0) {
    errors.push('Trial days cannot be negative')
  }
  
  if (data.data_retention_days < -1) {
    errors.push('Data retention days must be -1 (unlimited) or a positive number')
  }
  
  return errors
}

// ============================================================================
// PlanFormModal Component
// ============================================================================

export const PlanFormModal = ({
  isOpen,
  onClose,
  onSave,
  plan,
  isLoading = false
}: PlanFormModalProps) => {
  const [activeTab, setActiveTab] = useState<TabId>('basic')
  const [formData, setFormData] = useState<PlanFormData>(DEFAULT_PLAN_VALUES)
  const [errors, setErrors] = useState<string[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const isEditing = !!plan

  // Reset form when modal opens/plan changes
  useEffect(() => {
    if (isOpen) {
      if (plan) {
        setFormData({
          name: plan.name,
          display_name: plan.display_name,
          description: plan.description || '',
          price_monthly: plan.price_monthly,
          price_bimonthly: plan.price_bimonthly || 0,
          price_yearly: plan.price_yearly,
          currency: plan.currency || 'NPR',
          trial_days: plan.trial_days,
          is_active: plan.is_active,
          max_tables: plan.max_tables ?? 10,
          max_spaces: plan.max_spaces ?? 2,
          max_staff_per_restaurant: plan.max_staff_per_restaurant ?? 2,
          max_menu_items: plan.max_menu_items ?? 50,
          max_categories: plan.max_categories ?? 5,
          max_addons: plan.max_addons ?? 5,
          max_customers: plan.max_customers ?? 10,
          max_orders_per_month: plan.max_orders_per_month ?? 100,
          dine_link_access: plan.dine_link_access ?? false,
          insights_level: plan.insights_level || 'limited',
          data_retention_days: plan.data_retention_days ?? 15,
          custom_branding: plan.custom_branding ?? false,
          api_access: plan.api_access ?? false
        })
      } else {
        setFormData(DEFAULT_PLAN_VALUES)
      }
      setActiveTab('basic')
      setErrors([])
    }
  }, [isOpen, plan])

  const updateField = <K extends keyof PlanFormData>(field: K, value: PlanFormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setErrors([]) // Clear errors on change
  }

  const handleSave = async () => {
    const validationErrors = validatePlan(formData)
    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)
    try {
      await onSave(formData)
      onClose()
    } catch (error: any) {
      setErrors([error.message || 'Failed to save plan'])
    } finally {
      setIsSaving(false)
    }
  }

  if (!isOpen) return null

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'basic', label: 'Basic Info', icon: <Info className="w-4 h-4" /> },
    { id: 'limits', label: 'Resource Limits', icon: <Package className="w-4 h-4" /> },
    { id: 'features', label: 'Features', icon: <Settings2 className="w-4 h-4" /> }
  ]

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-cyan-600 to-blue-600">
          <div>
            <h2 className="text-xl font-bold text-white">
              {isEditing ? `Edit Plan: ${plan.display_name}` : 'Create New Plan'}
            </h2>
            <p className="text-cyan-100 text-sm mt-0.5">
              {isEditing ? 'Update plan configuration' : 'Configure a new subscription plan'}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 border-b border-gray-200 bg-gray-50">
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-cyan-600 border border-gray-200 border-b-white -mb-px'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Please fix the following errors:</p>
                <ul className="mt-1 list-disc list-inside text-sm text-red-700">
                  {errors.map((error, i) => (
                    <li key={i}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'basic' && (
            <BasicInfoTab formData={formData} updateField={updateField} isEditing={isEditing} />
          )}
          {activeTab === 'limits' && (
            <LimitsTab formData={formData} updateField={updateField} />
          )}
          {activeTab === 'features' && (
            <FeaturesTab formData={formData} updateField={updateField} />
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {activeTab === 'basic' && 'Step 1 of 3'}
            {activeTab === 'limits' && 'Step 2 of 3'}
            {activeTab === 'features' && 'Step 3 of 3'}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg font-medium hover:from-cyan-700 hover:to-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isEditing ? 'Save Changes' : 'Create Plan'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Tab Content Components
// ============================================================================

interface TabProps {
  formData: PlanFormData
  updateField: <K extends keyof PlanFormData>(field: K, value: PlanFormData[K]) => void
  isEditing?: boolean
}

const BasicInfoTab = ({ formData, updateField, isEditing }: TabProps) => (
  <div className="space-y-6">
    {/* Plan Identification */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-cyan-500" />
        Plan Identification
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Internal Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value.toLowerCase().replace(/\s+/g, '_'))}
            placeholder="e.g., starter, premium"
            disabled={isEditing}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-gray-500 mt-1">Lowercase, no spaces. Used in code.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Display Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.display_name}
            onChange={(e) => updateField('display_name', e.target.value)}
            placeholder="e.g., Starter Pack, Premium Plan"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <p className="text-xs text-gray-500 mt-1">Shown to customers.</p>
        </div>
      </div>
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => updateField('description', e.target.value)}
          placeholder="Brief description of what this plan offers..."
          rows={2}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
        />
      </div>
    </div>

    {/* Pricing */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <span className="text-lg">💰</span>
        Pricing
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
          <select
            value={formData.currency}
            onChange={(e) => updateField('currency', e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white"
          >
            <option value="NPR">NPR (₨)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Price
            </label>
            <input
              type="number"
              value={formData.price_monthly}
              onChange={(e) => updateField('price_monthly', parseFloat(e.target.value) || 0)}
              min={0}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-xs text-gray-500 mt-1">Per month</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bi-Monthly Price
            </label>
            <input
              type="number"
              value={formData.price_bimonthly || 0}
              onChange={(e) => updateField('price_bimonthly', parseFloat(e.target.value) || 0)}
              min={0}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.price_monthly > 0 && formData.price_bimonthly > 0 && (
                <>Save {Math.round((1 - (formData.price_bimonthly / 2) / formData.price_monthly) * 100)}%</>
              )}
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Yearly Price
            </label>
            <input
              type="number"
              value={formData.price_yearly}
              onChange={(e) => updateField('price_yearly', parseFloat(e.target.value) || 0)}
              min={0}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.price_monthly > 0 && formData.price_yearly > 0 && (
                <>Save {Math.round((1 - formData.price_yearly / (formData.price_monthly * 12)) * 100)}%</>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Trial & Status */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Clock className="w-4 h-4 text-cyan-500" />
        Trial & Status
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Trial Days</label>
          <input
            type="number"
            value={formData.trial_days}
            onChange={(e) => updateField('trial_days', parseInt(e.target.value) || 0)}
            min={0}
            max={90}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <p className="text-xs text-gray-500 mt-1">0 = No trial period</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Plan Status</label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => updateField('is_active', e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
            />
            <span className="text-sm text-gray-700">
              {formData.is_active ? 'Active - Available to customers' : 'Inactive - Hidden from customers'}
            </span>
          </label>
        </div>
      </div>
    </div>
  </div>
)

const LimitsTab = ({ formData, updateField }: TabProps) => (
  <div className="space-y-6">
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <p className="text-sm text-blue-800">
        <strong>Note:</strong> Set a value of <strong>-1</strong> or check "Unlimited" to allow unlimited usage for that resource.
      </p>
    </div>

    {/* Core Limits */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Package className="w-4 h-4 text-cyan-500" />
        Core Resource Limits
      </h3>
      <div className="grid grid-cols-2 gap-6">
        <LimitInput
          label="Max Tables"
          value={formData.max_tables}
          onChange={(v) => updateField('max_tables', v)}
          description="Number of tables/QR codes per restaurant"
          icon={<TableIcon />}
        />
        <LimitInput
          label="Max Spaces"
          value={formData.max_spaces}
          onChange={(v) => updateField('max_spaces', v)}
          description="Dining areas/zones (e.g., Indoor, Outdoor, VIP)"
          icon={<SpaceIcon />}
        />
        <LimitInput
          label="Max Staff"
          value={formData.max_staff_per_restaurant}
          onChange={(v) => updateField('max_staff_per_restaurant', v)}
          description="Staff accounts per restaurant"
          icon={<Users className="w-4 h-4" />}
        />
        <LimitInput
          label="Max Customers"
          value={formData.max_customers}
          onChange={(v) => updateField('max_customers', v)}
          description="Saved customer profiles"
          icon={<Users className="w-4 h-4" />}
        />
      </div>
    </div>

    {/* Menu Limits */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <FileText className="w-4 h-4 text-cyan-500" />
        Menu Limits
      </h3>
      <div className="grid grid-cols-2 gap-6">
        <LimitInput
          label="Max Menu Items"
          value={formData.max_menu_items}
          onChange={(v) => updateField('max_menu_items', v)}
          description="Total dishes/products in menu"
          icon={<FileText className="w-4 h-4" />}
        />
        <LimitInput
          label="Max Categories"
          value={formData.max_categories}
          onChange={(v) => updateField('max_categories', v)}
          description="Menu categories (e.g., Appetizers, Mains)"
          icon={<Database className="w-4 h-4" />}
        />
        <LimitInput
          label="Max Add-ons"
          value={formData.max_addons}
          onChange={(v) => updateField('max_addons', v)}
          description="Item customizations/modifiers"
          icon={<Sparkles className="w-4 h-4" />}
        />
      </div>
    </div>

    {/* Order Limits */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-cyan-500" />
        Order Limits
      </h3>
      <div className="grid grid-cols-2 gap-6">
        <LimitInput
          label="Max Orders per Month"
          value={formData.max_orders_per_month}
          onChange={(v) => updateField('max_orders_per_month', v)}
          description="Monthly order processing limit"
          icon={<BarChart3 className="w-4 h-4" />}
        />
      </div>
    </div>
  </div>
)

const FeaturesTab = ({ formData, updateField }: TabProps) => (
  <div className="space-y-6">
    {/* Feature Toggles */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Settings2 className="w-4 h-4 text-cyan-500" />
        Feature Access
      </h3>
      <div className="space-y-4">
        <FeatureToggle
          label="DineLink Access"
          description="Allow access to DineLink website builder"
          checked={formData.dine_link_access}
          onChange={(v) => updateField('dine_link_access', v)}
          icon={<Link2 className="w-5 h-5" />}
        />
        <FeatureToggle
          label="Custom Branding"
          description="Allow custom logos, colors, and themes"
          checked={formData.custom_branding}
          onChange={(v) => updateField('custom_branding', v)}
          icon={<Palette className="w-5 h-5" />}
        />
        <FeatureToggle
          label="API Access"
          description="Enable API integration capabilities"
          checked={formData.api_access}
          onChange={(v) => updateField('api_access', v)}
          icon={<Key className="w-5 h-5" />}
        />
      </div>
    </div>

    {/* Insights Level */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-cyan-500" />
        Analytics & Insights
      </h3>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Insights Level</label>
        <div className="grid grid-cols-3 gap-3">
          {(['limited', 'full', 'advanced'] as const).map(level => (
            <button
              key={level}
              type="button"
              onClick={() => updateField('insights_level', level)}
              className={`p-4 rounded-lg border-2 transition-all ${
                formData.insights_level === level
                  ? 'border-cyan-500 bg-cyan-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`text-sm font-semibold capitalize ${
                formData.insights_level === level ? 'text-cyan-700' : 'text-gray-700'
              }`}>
                {level}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {level === 'limited' && 'Basic stats only'}
                {level === 'full' && 'Detailed reports'}
                {level === 'advanced' && 'AI-powered insights'}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>

    {/* Data Retention */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Database className="w-4 h-4 text-cyan-500" />
        Data Policy
      </h3>
      <div className="grid grid-cols-1 gap-6">
        <LimitInput
          label="Data Retention Days"
          value={formData.data_retention_days}
          onChange={(v) => updateField('data_retention_days', v)}
          description="How long to keep historical data (-1 = forever)"
          min={7}
          icon={<Clock className="w-4 h-4" />}
        />
      </div>
    </div>
  </div>
)

// ============================================================================
// Helper Components
// ============================================================================

const FeatureToggle = ({
  label,
  description,
  checked,
  onChange,
  icon
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  icon: React.ReactNode
}) => (
  <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-colors">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${checked ? 'bg-cyan-100 text-cyan-600' : 'bg-gray-200 text-gray-500'}`}>
        {icon}
      </div>
      <div>
        <div className="font-medium text-gray-900">{label}</div>
        <div className="text-sm text-gray-500">{description}</div>
      </div>
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="w-5 h-5 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
    />
  </label>
)

// Custom icons
const TableIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
    <path d="M9 3v18M15 3v18M3 9h18M3 15h18" strokeWidth="2" />
  </svg>
)

const SpaceIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default PlanFormModal
