import { Check, X, Infinity } from 'lucide-react'
import { SubscriptionPlan } from '@/hooks/api/usePlans'

// ============================================================================
// Types
// ============================================================================

export interface PlanComparisonTableProps {
  plans: SubscriptionPlan[]
  className?: string
}

// ============================================================================
// PlanComparisonTable Component
// ============================================================================

/**
 * PlanComparisonTable - Side-by-side comparison of all plans
 * 
 * Features:
 * - Shows all limits and features in a table format
 * - Visual indicators for boolean features
 * - Unlimited values displayed as infinity symbol
 * - Responsive with horizontal scroll
 */
export const PlanComparisonTable = ({ plans, className = '' }: PlanComparisonTableProps) => {
  if (plans.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No plans available for comparison
      </div>
    )
  }

  // Sort plans by price
  const sortedPlans = [...plans].sort((a, b) => a.price_monthly - b.price_monthly)

  // Format limit value
  const formatLimit = (value: number | null | undefined) => {
    if (value === null || value === undefined) return '—'
    if (value === -1) return <Infinity className="w-5 h-5 text-green-600 mx-auto" />
    return value.toLocaleString()
  }

  // Format boolean value
  const formatBoolean = (value: boolean | null | undefined) => {
    if (value === null || value === undefined) return '—'
    return value ? (
      <Check className="w-5 h-5 text-green-600 mx-auto" />
    ) : (
      <X className="w-5 h-5 text-gray-300 mx-auto" />
    )
  }

  // Feature rows configuration
  const rows: {
    label: string
    category: 'pricing' | 'limits' | 'features'
    getValue: (plan: SubscriptionPlan) => React.ReactNode
  }[] = [
    // Pricing
    {
      label: 'Monthly Price',
      category: 'pricing',
      getValue: (p) => `${p.currency} ${p.price_monthly.toLocaleString()}`
    },
    {
      label: 'Yearly Price',
      category: 'pricing',
      getValue: (p) => `${p.currency} ${p.price_yearly.toLocaleString()}`
    },
    {
      label: 'Trial Period',
      category: 'pricing',
      getValue: (p) => p.trial_days > 0 ? `${p.trial_days} days` : 'None'
    },
    // Limits
    {
      label: 'Max Tables',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_tables)
    },
    {
      label: 'Max Spaces',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_spaces)
    },
    {
      label: 'Max Staff',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_staff_per_restaurant)
    },
    {
      label: 'Max Menu Items',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_menu_items)
    },
    {
      label: 'Max Categories',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_categories)
    },
    {
      label: 'Max Add-ons',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_addons)
    },
    {
      label: 'Max Customers',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_customers)
    },
    {
      label: 'Max Orders/Month',
      category: 'limits',
      getValue: (p) => formatLimit(p.max_orders_per_month)
    },
    // Features
    {
      label: 'DineLink Access',
      category: 'features',
      getValue: (p) => formatBoolean(p.dine_link_access)
    },
    {
      label: 'Custom Branding',
      category: 'features',
      getValue: (p) => formatBoolean(p.custom_branding)
    },
    {
      label: 'API Access',
      category: 'features',
      getValue: (p) => formatBoolean(p.api_access)
    },
    {
      label: 'Insights Level',
      category: 'features',
      getValue: (p) => (
        <span className={`capitalize ${
          p.insights_level === 'advanced' ? 'text-purple-600 font-medium' :
          p.insights_level === 'full' ? 'text-blue-600' :
          'text-gray-500'
        }`}>
          {p.insights_level || 'limited'}
        </span>
      )
    },
    {
      label: 'Data Retention',
      category: 'features',
      getValue: (p) => {
        if (p.data_retention_days === -1) {
          return <span className="text-green-600 font-medium">Unlimited</span>
        }
        return `${p.data_retention_days} days`
      }
    }
  ]

  const categoryLabels = {
    pricing: 'Pricing',
    limits: 'Resource Limits',
    features: 'Features'
  }

  // Group rows by category
  const groupedRows = rows.reduce((acc, row) => {
    if (!acc[row.category]) acc[row.category] = []
    acc[row.category].push(row)
    return acc
  }, {} as Record<string, typeof rows>)

  return (
    <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${className}`}>
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-bold text-gray-900">Plan Comparison</h3>
        <p className="text-sm text-gray-500 mt-1">Side-by-side comparison of all subscription plans</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left py-4 px-6 font-semibold text-gray-700 sticky left-0 bg-gray-50 z-10">
                Feature
              </th>
              {sortedPlans.map(plan => (
                <th key={plan.id} className="text-center py-4 px-4 min-w-[140px]">
                  <div className="font-bold text-gray-900">{plan.display_name}</div>
                  <div className={`text-xs mt-1 inline-flex px-2 py-0.5 rounded-full ${
                    plan.is_active 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {plan.is_active ? 'Active' : 'Inactive'}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(groupedRows).map(([category, categoryRows], catIdx) => (
              <>
                {/* Category Header */}
                <tr key={`cat-${category}`} className="bg-gray-100">
                  <td 
                    colSpan={sortedPlans.length + 1} 
                    className="py-2 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider"
                  >
                    {categoryLabels[category as keyof typeof categoryLabels]}
                  </td>
                </tr>
                {/* Category Rows */}
                {categoryRows.map((row, rowIdx) => (
                  <tr 
                    key={`${category}-${rowIdx}`}
                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                      rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    <td className="py-3 px-6 text-sm text-gray-600 font-medium sticky left-0 bg-inherit">
                      {row.label}
                    </td>
                    {sortedPlans.map(plan => (
                      <td key={plan.id} className="py-3 px-4 text-center text-sm">
                        {row.getValue(plan)}
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Legend */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center gap-6 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Infinity className="w-4 h-4 text-green-600" />
            <span>= Unlimited</span>
          </div>
          <div className="flex items-center gap-1">
            <Check className="w-4 h-4 text-green-600" />
            <span>= Included</span>
          </div>
          <div className="flex items-center gap-1">
            <X className="w-4 h-4 text-gray-300" />
            <span>= Not included</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PlanComparisonTable
