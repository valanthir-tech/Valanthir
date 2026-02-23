import {
  Edit2, Copy, ToggleLeft, ToggleRight, Trash2, Users, Clock,
  FileText, Database, Link2, BarChart3, Key, Palette, Zap, Star, Crown, Sparkles
} from 'lucide-react'
import { SubscriptionPlan } from '@/hooks/api/usePlans'

// ============================================================================
// Types
// ============================================================================

export interface PlanCardProps {
  plan: SubscriptionPlan
  onEdit: () => void
  onDelete: () => void
  onDuplicate: () => void
  onToggleStatus: () => void
  subscriberCount?: number
  isDeleting?: boolean
  isToggling?: boolean
}

// ============================================================================
// PlanCard Component
// ============================================================================

/**
 * PlanCard - Displays a subscription plan with all its details
 * 
 * Features:
 * - Visual plan identification with colors/icons
 * - Key metrics display (limits, features)
 * - Action buttons for CRUD operations
 * - Subscriber count badge
 * - Active/Inactive status indicator
 */
export const PlanCard = ({
  plan,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleStatus,
  subscriberCount = 0,
  isDeleting = false,
  isToggling = false
}: PlanCardProps) => {
  
  // Get plan icon based on name
  const getPlanIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'free': return <Sparkles className="w-6 h-6" />
      case 'starter': return <Zap className="w-6 h-6" />
      case 'pro':
      case 'basic': return <Star className="w-6 h-6" />
      case 'premium': return <Crown className="w-6 h-6" />
      case 'platinum':
      case 'enterprise': return <Crown className="w-6 h-6" />
      default: return <Star className="w-6 h-6" />
    }
  }

  // Get plan color theme based on name
  const getPlanColors = (name: string) => {
    switch (name.toLowerCase()) {
      case 'free':
        return {
          gradient: 'from-gray-400 to-gray-500',
          bg: 'bg-gradient-to-br from-gray-50 to-slate-50',
          border: 'border-gray-200',
          badge: 'bg-gray-100 text-gray-700',
          light: 'bg-gray-100'
        }
      case 'starter':
        return {
          gradient: 'from-emerald-500 to-teal-600',
          bg: 'bg-gradient-to-br from-emerald-50 to-teal-50',
          border: 'border-emerald-200',
          badge: 'bg-emerald-100 text-emerald-700',
          light: 'bg-emerald-100'
        }
      case 'pro':
      case 'basic':
        return {
          gradient: 'from-blue-500 to-indigo-600',
          bg: 'bg-gradient-to-br from-blue-50 to-indigo-50',
          border: 'border-blue-200',
          badge: 'bg-blue-100 text-blue-700',
          light: 'bg-blue-100'
        }
      case 'premium':
        return {
          gradient: 'from-purple-500 to-pink-600',
          bg: 'bg-gradient-to-br from-purple-50 to-pink-50',
          border: 'border-purple-200',
          badge: 'bg-purple-100 text-purple-700',
          light: 'bg-purple-100'
        }
      case 'platinum':
      case 'enterprise':
        return {
          gradient: 'from-amber-500 to-orange-600',
          bg: 'bg-gradient-to-br from-amber-50 to-orange-50',
          border: 'border-amber-200',
          badge: 'bg-amber-100 text-amber-700',
          light: 'bg-amber-100'
        }
      default:
        return {
          gradient: 'from-cyan-500 to-blue-600',
          bg: 'bg-gradient-to-br from-cyan-50 to-blue-50',
          border: 'border-cyan-200',
          badge: 'bg-cyan-100 text-cyan-700',
          light: 'bg-cyan-100'
        }
    }
  }

  const colors = getPlanColors(plan.name)

  // Format limit value (-1 = unlimited)
  const formatLimit = (value: number | null | undefined) => {
    if (value === null || value === undefined) return '—'
    if (value === -1) return '∞'
    return value.toLocaleString()
  }

  return (
    <div 
      className={`relative rounded-2xl border-2 ${colors.border} ${colors.bg} overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 ${
        !plan.is_active ? 'opacity-60 grayscale-[30%]' : ''
      }`}
    >
      {/* Header Section */}
      <div className={`bg-gradient-to-r ${colors.gradient} p-5 text-white`}>
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
            {getPlanIcon(plan.name)}
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            plan.is_active 
              ? 'bg-green-400/30 text-white border border-green-300/30' 
              : 'bg-red-400/30 text-white border border-red-300/30'
          }`}>
            {plan.is_active ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>
        <h3 className="text-xl font-bold mb-0.5">{plan.display_name}</h3>
        <p className="text-sm text-white/70 font-mono">{plan.name}</p>
        {plan.description && (
          <p className="text-sm text-white/80 mt-2 line-clamp-2">{plan.description}</p>
        )}
      </div>

      {/* Pricing Section */}
      <div className="p-5 border-b border-gray-200 bg-white">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-gray-900">
            {plan.currency} {plan.price_monthly.toLocaleString()}
          </span>
          <span className="text-gray-500 text-sm">/month</span>
        </div>
        <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
          <span>{plan.currency} {plan.price_yearly.toLocaleString()}/year</span>
          {plan.trial_days > 0 && (
            <>
              <span className="text-gray-300">•</span>
              <span className="flex items-center gap-1 text-cyan-600">
                <Clock className="w-3.5 h-3.5" />
                {plan.trial_days} day trial
              </span>
            </>
          )}
        </div>
      </div>

      {/* Subscriber Count */}
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">
            <strong>{subscriberCount}</strong> active subscribers
          </span>
        </div>
      </div>

      {/* Limits Grid */}
      <div className="p-5 bg-white">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Resource Limits
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <LimitItem 
            icon={<TableIcon />} 
            label="Tables" 
            value={formatLimit(plan.max_tables)} 
            color="blue"
          />
          <LimitItem 
            icon={<SpaceIcon />} 
            label="Spaces" 
            value={formatLimit(plan.max_spaces)} 
            color="purple"
          />
          <LimitItem 
            icon={<Users className="w-4 h-4" />} 
            label="Staff" 
            value={formatLimit(plan.max_staff_per_restaurant)} 
            color="green"
          />
          <LimitItem 
            icon={<FileText className="w-4 h-4" />} 
            label="Menu Items" 
            value={formatLimit(plan.max_menu_items)} 
            color="orange"
          />
          <LimitItem 
            icon={<Database className="w-4 h-4" />} 
            label="Categories" 
            value={formatLimit(plan.max_categories)} 
            color="pink"
          />
          <LimitItem 
            icon={<BarChart3 className="w-4 h-4" />} 
            label="Orders/mo" 
            value={formatLimit(plan.max_orders_per_month)} 
            color="cyan"
          />
        </div>
      </div>

      {/* Features Section */}
      <div className="px-5 pb-4 bg-white border-t border-gray-100">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 pt-3">
          Features
        </h4>
        <div className="flex flex-wrap gap-2">
          {plan.dine_link_access && (
            <FeatureBadge icon={<Link2 className="w-3 h-3" />} label="DineLink" color="blue" />
          )}
          {plan.insights_level && plan.insights_level !== 'limited' && (
            <FeatureBadge 
              icon={<BarChart3 className="w-3 h-3" />} 
              label={`${plan.insights_level} Insights`} 
              color="purple" 
            />
          )}
          {plan.custom_branding && (
            <FeatureBadge icon={<Palette className="w-3 h-3" />} label="Branding" color="pink" />
          )}
          {plan.api_access && (
            <FeatureBadge icon={<Key className="w-3 h-3" />} label="API" color="orange" />
          )}
          <FeatureBadge 
            icon={<Clock className="w-3 h-3" />} 
            label={plan.data_retention_days === -1 ? '∞ Retention' : `${plan.data_retention_days}d Retention`} 
            color="gray" 
          />
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 bg-gray-50 border-t border-gray-200 flex gap-2">
        <button
          onClick={onEdit}
          className={`flex-1 px-3 py-2.5 bg-gradient-to-r ${colors.gradient} text-white rounded-lg text-sm font-medium 
                     hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
        >
          <Edit2 className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={onDuplicate}
          className="px-3 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm 
                     hover:bg-gray-50 hover:border-gray-300 transition-colors"
          title="Duplicate plan"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={onToggleStatus}
          disabled={isToggling}
          className={`px-3 py-2.5 rounded-lg text-sm transition-colors ${
            plan.is_active
              ? 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              : 'bg-green-50 border border-green-200 text-green-700 hover:bg-green-100'
          } ${isToggling ? 'opacity-50 cursor-not-allowed' : ''}`}
          title={plan.is_active ? 'Deactivate plan' : 'Activate plan'}
        >
          {plan.is_active ? (
            <ToggleRight className="w-4 h-4" />
          ) : (
            <ToggleLeft className="w-4 h-4" />
          )}
        </button>
        <button
          onClick={onDelete}
          disabled={isDeleting || subscriberCount > 0}
          className={`px-3 py-2.5 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm 
                     hover:bg-red-100 transition-colors ${
            (isDeleting || subscriberCount > 0) ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          title={subscriberCount > 0 ? `Cannot delete: ${subscriberCount} active subscribers` : 'Delete plan'}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// Helper Components
// ============================================================================

const LimitItem = ({ 
  icon, 
  label, 
  value, 
  color 
}: { 
  icon: React.ReactNode
  label: string
  value: string
  color: 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'cyan'
}) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600',
    pink: 'bg-pink-100 text-pink-600',
    cyan: 'bg-cyan-100 text-cyan-600'
  }

  return (
    <div className="flex items-center gap-2">
      <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 truncate">{label}</p>
        <p className="font-semibold text-gray-900 text-sm">{value}</p>
      </div>
    </div>
  )
}

const FeatureBadge = ({ 
  icon, 
  label, 
  color 
}: { 
  icon: React.ReactNode
  label: string
  color: 'blue' | 'purple' | 'pink' | 'orange' | 'gray'
}) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    pink: 'bg-pink-50 text-pink-700 border-pink-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
    gray: 'bg-gray-50 text-gray-600 border-gray-200'
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${colors[color]}`}>
      {icon}
      {label}
    </span>
  )
}

// Custom SVG icons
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

export default PlanCard
