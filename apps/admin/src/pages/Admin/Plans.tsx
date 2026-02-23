import { useState, useCallback } from 'react'
import { PlanCard } from '@/components/PlanCard'
import { PlanFormModal } from '@/components/PlanFormModal'
import { PlanComparisonTable } from '@/components/PlanComparisonTable'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/contexts/ToastContext'
import {
    usePlans,
    useCreatePlan,
    useUpdatePlan,
    useDeletePlan,
    useDuplicatePlan,
    useTogglePlanStatus,
    usePlanSubscriberCounts,
    seedDefaultPlans,
    SubscriptionPlan,
    PlanFormData
} from '@/hooks/api/usePlans'
import {
    Loader2, RefreshCw, Plus, FileText, CheckCircle, Users, DollarSign,
    LayoutGrid, Table as TableIcon, Sparkles, Download
} from 'lucide-react'

// ============================================================================
// Types
// ============================================================================

type ViewMode = 'cards' | 'comparison'

// ============================================================================
// Plans Page Component
// ============================================================================

const Plans = () => {
    // State
    const [viewMode, setViewMode] = useState<ViewMode>('cards')
    const [showFormModal, setShowFormModal] = useState(false)
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [planToDelete, setPlanToDelete] = useState<SubscriptionPlan | null>(null)
    const [isSeeding, setIsSeeding] = useState(false)

    // Hooks
    const { plans, loading: plansLoading, error: plansError, refetch: refetchPlans } = usePlans()
    const { counts: subscriberCounts, refetch: refetchCounts } = usePlanSubscriberCounts()
    const { createPlan, loading: createLoading } = useCreatePlan()
    const { updatePlan, loading: updateLoading } = useUpdatePlan()
    const { deletePlan, loading: deleteLoading } = useDeletePlan()
    const { duplicatePlan, loading: duplicateLoading } = useDuplicatePlan()
    const { toggleStatus, loading: toggleLoading } = useTogglePlanStatus()
    const toast = useToast()

    // Refresh all data
    const refreshAll = useCallback(async () => {
        await Promise.all([refetchPlans(), refetchCounts()])
    }, [refetchPlans, refetchCounts])

    // Handle create new plan
    const handleCreateNew = () => {
        setSelectedPlan(null)
        setShowFormModal(true)
    }

    // Handle edit plan
    const handleEdit = (plan: SubscriptionPlan) => {
        setSelectedPlan(plan)
        setShowFormModal(true)
    }

    // Handle save plan (create or update)
    const handleSavePlan = async (data: PlanFormData) => {
        if (selectedPlan) {
            // Update existing plan
            const result = await updatePlan(selectedPlan.id, data)
            if (result.success) {
                toast.success('Plan updated', `${data.display_name} has been updated successfully.`)
                await refreshAll()
            } else {
                throw new Error(result.error)
            }
        } else {
            // Create new plan
            const result = await createPlan(data)
            if (result.success) {
                toast.success('Plan created', `${data.display_name} has been created successfully.`)
                await refreshAll()
            } else {
                throw new Error(result.error)
            }
        }
    }

    // Handle duplicate plan
    const handleDuplicate = async (plan: SubscriptionPlan) => {
        const result = await duplicatePlan(plan)
        if (result.success) {
            toast.success('Plan duplicated', `${plan.display_name} has been duplicated. Edit the copy to customize it.`)
            await refreshAll()
        } else {
            toast.error('Duplication failed', result.error || 'Could not duplicate the plan.')
        }
    }

    // Handle toggle status
    const handleToggleStatus = async (plan: SubscriptionPlan) => {
        const result = await toggleStatus(plan)
        if (result.success) {
            toast.success(
                plan.is_active ? 'Plan deactivated' : 'Plan activated',
                `${plan.display_name} is now ${plan.is_active ? 'inactive' : 'active'}.`
            )
            await refreshAll()
        } else {
            toast.error('Status change failed', result.error || 'Could not change plan status.')
        }
    }

    // Handle delete plan
    const handleDeleteClick = (plan: SubscriptionPlan) => {
        setPlanToDelete(plan)
        setShowDeleteConfirm(true)
    }

    const handleConfirmDelete = async () => {
        if (!planToDelete) return

        const result = await deletePlan(planToDelete.id)
        if (result.success) {
            toast.success('Plan deleted', `${planToDelete.display_name} has been deleted.`)
            await refreshAll()
        } else {
            toast.error('Delete failed', result.error || 'Could not delete the plan.')
        }
        setShowDeleteConfirm(false)
        setPlanToDelete(null)
    }

    // Handle seed default plans
    const handleSeedDefaults = async () => {
        setIsSeeding(true)
        try {
            const result = await seedDefaultPlans()
            if (result.success) {
                if (result.created > 0) {
                    toast.success('Default plans created', `${result.created} default plan(s) have been added.`)
                    await refreshAll()
                } else {
                    toast.info('No plans created', 'All default plans already exist.')
                }
            } else {
                toast.error('Seeding failed', result.error || 'Could not create default plans.')
            }
        } finally {
            setIsSeeding(false)
        }
    }

    // Calculate stats
    const totalSubscribers = Object.values(subscriberCounts).reduce((a, b) => a + b, 0)
    const activePlans = plans.filter(p => p.is_active).length
    const avgMonthlyPrice = plans.length > 0 
        ? Math.round(plans.reduce((sum, p) => sum + p.price_monthly, 0) / plans.length)
        : 0

    return (
        <>
            {/* Header */}
            <div className="mb-6 md:mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                    Subscription Plans
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Configure pricing, limits, and features for all subscription tiers
                                </p>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                                {/* Seed Default Plans Button */}
                                {plans.length === 0 && (
                                    <button
                                        onClick={handleSeedDefaults}
                                        disabled={isSeeding}
                                        className="px-4 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {isSeeding ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Download className="w-4 h-4" />
                                        )}
                                        Load Default Plans
                                    </button>
                                )}
                                
                                {/* View Mode Toggle */}
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    <button
                                        onClick={() => setViewMode('cards')}
                                        className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-1.5 transition-colors ${
                                            viewMode === 'cards' 
                                                ? 'bg-white text-gray-900 shadow-sm' 
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        <LayoutGrid className="w-4 h-4" />
                                        Cards
                                    </button>
                                    <button
                                        onClick={() => setViewMode('comparison')}
                                        className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-1.5 transition-colors ${
                                            viewMode === 'comparison' 
                                                ? 'bg-white text-gray-900 shadow-sm' 
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        <TableIcon className="w-4 h-4" />
                                        Compare
                                    </button>
                                </div>

                                {/* Refresh Button */}
                                <button
                                    onClick={refreshAll}
                                    disabled={plansLoading}
                                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                                    title="Refresh plans"
                                >
                                    <RefreshCw className={`w-5 h-5 ${plansLoading ? 'animate-spin' : ''}`} />
                                </button>

                                {/* Create New Button */}
                                <button
                                    onClick={handleCreateNew}
                                    className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 flex items-center gap-2 shadow-md"
                                >
                                    <Plus className="w-4 h-4" />
                                    New Plan
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
                        <StatCard
                            icon={<FileText className="w-5 h-5" />}
                            label="Total Plans"
                            value={plans.length}
                            gradient="from-cyan-500 to-blue-600"
                        />
                        <StatCard
                            icon={<CheckCircle className="w-5 h-5" />}
                            label="Active Plans"
                            value={activePlans}
                            gradient="from-green-500 to-emerald-600"
                        />
                        <StatCard
                            icon={<Users className="w-5 h-5" />}
                            label="Total Subscribers"
                            value={totalSubscribers}
                            gradient="from-purple-500 to-pink-600"
                        />
                        <StatCard
                            icon={<DollarSign className="w-5 h-5" />}
                            label="Avg. Monthly Price"
                            value={`Rs. ${avgMonthlyPrice.toLocaleString()}`}
                            gradient="from-orange-500 to-red-600"
                        />
                    </div>

                    {/* Error State */}
                    {plansError && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-800 font-medium">Failed to load plans</p>
                            <p className="text-red-600 text-sm mt-1">{plansError}</p>
                            <button
                                onClick={refreshAll}
                                className="mt-2 text-sm text-red-700 underline hover:no-underline"
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {/* Loading State */}
                    {plansLoading && plans.length === 0 ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="text-center">
                                <Loader2 className="w-10 h-10 animate-spin text-cyan-600 mx-auto" />
                                <p className="text-gray-500 mt-3">Loading plans...</p>
                            </div>
                        </div>
                    ) : plans.length === 0 ? (
                        /* Empty State */
                        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                            <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Sparkles className="w-8 h-8 text-cyan-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Plans Yet</h3>
                            <p className="text-gray-500 mb-6 max-w-md mx-auto">
                                Get started by creating your first subscription plan or load the default plans to begin.
                            </p>
                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={handleSeedDefaults}
                                    disabled={isSeeding}
                                    className="px-5 py-2.5 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 disabled:opacity-50"
                                >
                                    {isSeeding ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Download className="w-4 h-4" />
                                    )}
                                    Load Default Plans
                                </button>
                                <button
                                    onClick={handleCreateNew}
                                    className="px-5 py-2.5 text-sm font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Create Custom Plan
                                </button>
                            </div>
                        </div>
                    ) : viewMode === 'cards' ? (
                        /* Cards View */
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6">
                            {plans.map(plan => (
                                <PlanCard
                                    key={plan.id}
                                    plan={plan}
                                    onEdit={() => handleEdit(plan)}
                                    onDelete={() => handleDeleteClick(plan)}
                                    onDuplicate={() => handleDuplicate(plan)}
                                    onToggleStatus={() => handleToggleStatus(plan)}
                                    subscriberCount={subscriberCounts[plan.id] || 0}
                                    isDeleting={deleteLoading && planToDelete?.id === plan.id}
                                    isToggling={toggleLoading}
                                />
                            ))}
                        </div>
                    ) : (
                        /* Comparison View */
                        <PlanComparisonTable plans={plans} />
                    )}

                    {/* Quick Actions Help */}
                    {plans.length > 0 && (
                        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                            <h4 className="font-semibold text-blue-900 mb-2">Quick Tips</h4>
                            <ul className="text-sm text-blue-800 space-y-1">
                                <li>• <strong>Unlimited:</strong> Set a value of -1 to allow unlimited usage for any limit</li>
                                <li>• <strong>Trial Period:</strong> Set trial days to 0 for no trial, or any positive number for trial length</li>
                                <li>• <strong>Inactive Plans:</strong> Deactivating a plan hides it from new customers but keeps existing subscriptions</li>
                                <li>• <strong>Cannot Delete:</strong> Plans with active subscribers cannot be deleted - deactivate them instead</li>
                            </ul>
                        </div>
                    )}

            {/* Modals */}
            <PlanFormModal
                isOpen={showFormModal}
                onClose={() => {
                    setShowFormModal(false)
                    setSelectedPlan(null)
                }}
                onSave={handleSavePlan}
                plan={selectedPlan}
                isLoading={createLoading || updateLoading}
            />

            <ConfirmDialog
                isOpen={showDeleteConfirm}
                onClose={() => {
                    setShowDeleteConfirm(false)
                    setPlanToDelete(null)
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Plan"
                message={`Are you sure you want to delete "${planToDelete?.display_name}"? This action cannot be undone.`}
                confirmText="Delete Plan"
                variant="danger"
                isLoading={deleteLoading}
            />
        </>
    )
}

// ============================================================================
// Helper Components
// ============================================================================

interface StatCardProps {
    icon: React.ReactNode
    label: string
    value: string | number
    gradient: string
}

const StatCard = ({ icon, label, value, gradient }: StatCardProps) => (
    <div className="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 md:gap-3">
            <div className={`p-2 md:p-3 rounded-lg md:rounded-xl bg-gradient-to-br ${gradient} text-white`}>
                {icon}
            </div>
            <div>
                <p className="text-xs md:text-sm text-gray-500">{label}</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{value}</p>
            </div>
        </div>
    </div>
)

export default Plans
