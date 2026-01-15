import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import {
    Loader2, RefreshCw, X, Save, Edit2, Check, Crown, Zap, Star,
    DollarSign, Users, Clock, Database, Link2, BarChart3, FileText,
    AlertCircle, CheckCircle, Sparkles, Shield
} from 'lucide-react'

// ============================================================================
// Types
// ============================================================================
interface SubscriptionPlan {
    id: number
    name: string
    display_name: string
    description: string
    price_monthly: number
    price_bimonthly: number
    price_yearly: number
    currency: string
    trial_days: number
    max_menu_items: number
    max_categories: number
    max_tables: number
    max_staff_per_restaurant: number
    max_orders_per_month: number
    insights_level: string
    dine_link_access: boolean
    domain_routing_available: boolean
    domain_routing_fee: number
    data_retention_days: number
    data_access_grace_days: number
    billing_period_days: number
    monthly_report_email: boolean
    is_unlimited: boolean
    features: string[]
    is_active: boolean
    sort_order: number
    created_at: string
    updated_at: string
}

// ============================================================================
// Plan Card Component
// ============================================================================
const PlanCard = ({
    plan,
    onEdit,
    subscriberCount = 0
}: {
    plan: SubscriptionPlan
    onEdit: (plan: SubscriptionPlan) => void
    subscriberCount?: number
}) => {
    const getPlanIcon = (name: string) => {
        switch (name) {
            case 'starter': return <Zap className="w-6 h-6" />
            case 'pro': return <Star className="w-6 h-6" />
            case 'premium': return <Crown className="w-6 h-6" />
            default: return <Sparkles className="w-6 h-6" />
        }
    }

    const getPlanColors = (name: string) => {
        switch (name) {
            case 'starter': return {
                gradient: 'from-emerald-500 to-teal-600',
                bg: 'bg-gradient-to-br from-emerald-50 to-teal-50',
                border: 'border-emerald-200',
                badge: 'bg-emerald-100 text-emerald-700'
            }
            case 'pro': return {
                gradient: 'from-blue-500 to-indigo-600',
                bg: 'bg-gradient-to-br from-blue-50 to-indigo-50',
                border: 'border-blue-200',
                badge: 'bg-blue-100 text-blue-700'
            }
            case 'premium': return {
                gradient: 'from-purple-500 to-pink-600',
                bg: 'bg-gradient-to-br from-purple-50 to-pink-50',
                border: 'border-purple-200',
                badge: 'bg-purple-100 text-purple-700'
            }
            default: return {
                gradient: 'from-gray-500 to-gray-600',
                bg: 'bg-gray-50',
                border: 'border-gray-200',
                badge: 'bg-gray-100 text-gray-700'
            }
        }
    }

    const colors = getPlanColors(plan.name)

    const formatLimit = (value: number) => {
        if (value === -1) return '∞'
        return value.toLocaleString()
    }

    return (
        <div className={`relative rounded-2xl border-2 ${colors.border} ${colors.bg} overflow-hidden shadow-sm hover:shadow-lg transition-all`}>
            {/* Header */}
            <div className={`bg-gradient-to-r ${colors.gradient} p-6 text-white`}>
                <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        {getPlanIcon(plan.name)}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${plan.is_active ? 'bg-green-400/30 text-white' : 'bg-red-400/30 text-white'}`}>
                        {plan.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                </div>
                <h3 className="text-2xl font-bold mb-1">{plan.display_name}</h3>
                <p className="text-white/80 text-sm">{plan.description}</p>
            </div>

            {/* Pricing */}
            <div className="p-6 border-b border-gray-200 bg-white">
                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-gray-900">Rs. {plan.price_bimonthly.toLocaleString()}</span>
                    <span className="text-gray-500">/2 months</span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>Rs. {plan.price_monthly.toLocaleString()}/month</span>
                    <span className="text-gray-300">|</span>
                    <span>Rs. {plan.price_yearly.toLocaleString()}/year</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-cyan-600" />
                    <span className="text-sm text-gray-600">{plan.trial_days} days free trial</span>
                </div>
            </div>

            {/* Stats */}
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600">{subscriberCount} subscribers</span>
                </div>
                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${colors.badge}`}>
                    Billing: {plan.billing_period_days} days
                </span>
            </div>

            {/* Features Grid */}
            <div className="p-6 bg-white">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Plan Limits</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                            <FileText className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Menu Items</p>
                            <p className="font-semibold text-gray-900">{formatLimit(plan.max_menu_items)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                            <Database className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Categories</p>
                            <p className="font-semibold text-gray-900">{formatLimit(plan.max_categories)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                            <Users className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Staff</p>
                            <p className="font-semibold text-gray-900">{formatLimit(plan.max_staff_per_restaurant)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
                                <path d="M9 3v18M15 3v18M3 9h18M3 15h18" strokeWidth="2" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Tables</p>
                            <p className="font-semibold text-gray-900">{formatLimit(plan.max_tables)}</p>
                        </div>
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center gap-2">
                            <Database className="w-4 h-4" /> Data Retention
                        </span>
                        <span className="font-medium text-gray-900">
                            {plan.data_retention_days === -1 ? 'Unlimited' : `${plan.data_retention_days} days`}
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center gap-2">
                            <Clock className="w-4 h-4" /> Grace Period
                        </span>
                        <span className="font-medium text-gray-900">{plan.data_access_grace_days} days</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center gap-2">
                            <BarChart3 className="w-4 h-4" /> Insights
                        </span>
                        <span className="font-medium text-gray-900 capitalize">{plan.insights_level}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center gap-2">
                            <Link2 className="w-4 h-4" /> DineLink
                        </span>
                        <span className={`font-medium ${plan.dine_link_access ? 'text-green-600' : 'text-gray-400'}`}>
                            {plan.dine_link_access ? '✓ Included' : '✗ Not available'}
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center gap-2">
                            <Shield className="w-4 h-4" /> Domain Routing
                        </span>
                        <span className={`font-medium ${plan.domain_routing_available ? 'text-green-600' : 'text-gray-400'}`}>
                            {plan.domain_routing_available
                                ? plan.domain_routing_fee > 0
                                    ? `Rs. ${plan.domain_routing_fee} extra`
                                    : '✓ Free'
                                : '✗ No'
                            }
                        </span>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-gray-50 border-t border-gray-200">
                <button
                    onClick={() => onEdit(plan)}
                    className={`w-full py-2.5 px-4 rounded-lg font-medium bg-gradient-to-r ${colors.gradient} text-white hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
                >
                    <Edit2 className="w-4 h-4" />
                    Edit Plan
                </button>
            </div>
        </div>
    )
}

// ============================================================================
// Main Component
// ============================================================================
const Plans = () => {
    const [plans, setPlans] = useState<SubscriptionPlan[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showEditModal, setShowEditModal] = useState(false)
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null)
    const [editForm, setEditForm] = useState<Partial<SubscriptionPlan>>({})
    const [isSaving, setIsSaving] = useState(false)
    const [subscriberCounts, setSubscriberCounts] = useState<Record<number, number>>({})

    // Fetch Plans
    const fetchPlans = useCallback(async () => {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('subscription_plans')
                .select('*')
                .order('sort_order')

            if (error) throw error
            // Cast to our interface because DB types may be outdated
            setPlans((data || []) as unknown as SubscriptionPlan[])

            // Get subscriber counts
            const { data: subs } = await supabase
                .from('subscriptions')
                .select('plan_id')
                .in('status', ['active', 'trial'])

            if (subs) {
                const counts: Record<number, number> = {}
                subs.forEach(sub => {
                    counts[sub.plan_id] = (counts[sub.plan_id] || 0) + 1
                })
                setSubscriberCounts(counts)
            }
        } catch (error) {
            console.error('Error fetching plans:', error)
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchPlans()
    }, [fetchPlans])

    // Handle Edit
    const handleEdit = (plan: SubscriptionPlan) => {
        setSelectedPlan(plan)
        setEditForm(plan)
        setShowEditModal(true)
    }

    const handleSave = async () => {
        if (!selectedPlan) return

        setIsSaving(true)
        try {
            const { error } = await supabase
                .from('subscription_plans')
                .update({
                    display_name: editForm.display_name,
                    description: editForm.description,
                    price_monthly: editForm.price_monthly,
                    price_bimonthly: editForm.price_bimonthly,
                    price_yearly: editForm.price_yearly,
                    trial_days: editForm.trial_days,
                    max_menu_items: editForm.max_menu_items,
                    max_categories: editForm.max_categories,
                    max_tables: editForm.max_tables,
                    max_staff_per_restaurant: editForm.max_staff_per_restaurant,
                    data_retention_days: editForm.data_retention_days,
                    data_access_grace_days: editForm.data_access_grace_days,
                    billing_period_days: editForm.billing_period_days,
                    insights_level: editForm.insights_level,
                    dine_link_access: editForm.dine_link_access,
                    domain_routing_available: editForm.domain_routing_available,
                    domain_routing_fee: editForm.domain_routing_fee,
                    is_active: editForm.is_active,
                    updated_at: new Date().toISOString()
                })
                .eq('id', selectedPlan.id)

            if (error) throw error

            setShowEditModal(false)
            setSelectedPlan(null)
            fetchPlans()
        } catch (error) {
            console.error('Error saving plan:', error)
            alert('Failed to save changes')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <SuperAdminSidebar />
            <div className="lg:ml-64 pb-24 lg:pb-8">
                <div className="p-4 md:p-6 lg:p-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Subscription Plans</h1>
                                <p className="text-gray-600 mt-1">Manage pricing and features for all subscription tiers</p>
                            </div>
                            <button
                                onClick={fetchPlans}
                                className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 flex items-center gap-2 shadow-md"
                            >
                                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                        </div>
                    </div>

                    {/* Plans Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600">
                                    <FileText className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Plans</p>
                                    <p className="text-2xl font-bold text-gray-900">{plans.length}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600">
                                    <CheckCircle className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Active Plans</p>
                                    <p className="text-2xl font-bold text-gray-900">{plans.filter(p => p.is_active).length}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600">
                                    <Users className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Subscribers</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {Object.values(subscriberCounts).reduce((a, b) => a + b, 0)}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-600">
                                    <DollarSign className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Avg. Price (2mo)</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        Rs. {Math.round(plans.reduce((sum, p) => sum + p.price_bimonthly, 0) / (plans.length || 1)).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Plans Grid */}
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {plans.map(plan => (
                                <PlanCard
                                    key={plan.id}
                                    plan={plan}
                                    onEdit={handleEdit}
                                    subscriberCount={subscriberCounts[plan.id] || 0}
                                />
                            ))}
                        </div>
                    )}

                    {/* Plan Comparison Info */}
                    <div className="mt-12 bg-white rounded-xl border border-gray-200 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Plan Comparison Reference</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Feature</th>
                                        {plans.map(plan => (
                                            <th key={plan.id} className="text-center py-3 px-4 font-semibold text-gray-700">
                                                {plan.display_name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">Price (2 months)</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center font-medium">
                                                Rs. {plan.price_bimonthly.toLocaleString()}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">Trial Period</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center">
                                                {plan.trial_days} days
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">Menu Items</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center">
                                                {plan.max_menu_items === -1 ? 'Unlimited' : plan.max_menu_items}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">Data Retention</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center">
                                                {plan.data_retention_days === -1 ? 'Unlimited' : `${plan.data_retention_days} days`}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">Grace Period</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center">
                                                {plan.data_access_grace_days} days
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">Insights</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center capitalize">
                                                {plan.insights_level}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="py-3 px-4 text-gray-600">DineLink Access</td>
                                        {plans.map(plan => (
                                            <td key={plan.id} className="py-3 px-4 text-center">
                                                {plan.dine_link_access ? (
                                                    <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                                                ) : (
                                                    <X className="w-5 h-5 text-gray-300 mx-auto" />
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {showEditModal && selectedPlan && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Edit {selectedPlan.display_name}</h2>
                            <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Basic Info */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Basic Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Display Name</label>
                                        <input
                                            type="text"
                                            value={editForm.display_name || ''}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, display_name: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Trial Days</label>
                                        <input
                                            type="number"
                                            value={editForm.trial_days || 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, trial_days: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm text-gray-600 mb-1">Description</label>
                                        <textarea
                                            value={editForm.description || ''}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                            rows={2}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Pricing */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Pricing (Rs.)</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Monthly</label>
                                        <input
                                            type="number"
                                            value={editForm.price_monthly || 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, price_monthly: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Bi-monthly (2 months)</label>
                                        <input
                                            type="number"
                                            value={editForm.price_bimonthly || 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, price_bimonthly: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Yearly</label>
                                        <input
                                            type="number"
                                            value={editForm.price_yearly || 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, price_yearly: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Limits */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Limits (-1 for unlimited)</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Menu Items</label>
                                        <input
                                            type="number"
                                            value={editForm.max_menu_items ?? 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, max_menu_items: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Categories</label>
                                        <input
                                            type="number"
                                            value={editForm.max_categories ?? 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, max_categories: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Tables</label>
                                        <input
                                            type="number"
                                            value={editForm.max_tables ?? 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, max_tables: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Staff</label>
                                        <input
                                            type="number"
                                            value={editForm.max_staff_per_restaurant ?? 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, max_staff_per_restaurant: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Data Policy */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Data Policy</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Data Retention (days)</label>
                                        <input
                                            type="number"
                                            value={editForm.data_retention_days ?? 30}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, data_retention_days: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Grace Period (days)</label>
                                        <input
                                            type="number"
                                            value={editForm.data_access_grace_days ?? 7}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, data_access_grace_days: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Billing Period (days)</label>
                                        <input
                                            type="number"
                                            value={editForm.billing_period_days ?? 60}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, billing_period_days: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Features */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Features</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Insights Level</label>
                                        <select
                                            value={editForm.insights_level || 'limited'}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, insights_level: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        >
                                            <option value="limited">Limited</option>
                                            <option value="full">Full</option>
                                            <option value="unlimited">Unlimited</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Domain Routing Fee (Rs.)</label>
                                        <input
                                            type="number"
                                            value={editForm.domain_routing_fee ?? 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, domain_routing_fee: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 mt-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={editForm.dine_link_access || false}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, dine_link_access: e.target.checked }))}
                                            className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
                                        />
                                        <span className="text-sm text-gray-700">DineLink Access</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={editForm.domain_routing_available || false}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, domain_routing_available: e.target.checked }))}
                                            className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
                                        />
                                        <span className="text-sm text-gray-700">Domain Routing Available</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={editForm.is_active ?? true}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, is_active: e.target.checked }))}
                                            className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
                                        />
                                        <span className="text-sm text-gray-700">Plan Active</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8 pt-4 border-t border-gray-200">
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AdminBottomNav />
        </div>
    )
}

export default Plans
