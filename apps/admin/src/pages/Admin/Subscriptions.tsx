import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'
import { usePaymentProof } from '@/hooks/api/usePaymentProof'
import {
  Loader2, RefreshCw, AlertCircle, X, Check, Eye, QrCode, Upload, Save,
  Search, Filter, Download, Calendar, CreditCard, Clock, TrendingUp,
  CheckCircle, XCircle, AlertTriangle, FileText, Mail, Building2, Users,
  ChevronDown, ChevronUp, ExternalLink, Edit2, Trash2, MoreVertical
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
}

interface Subscription {
  id: string
  plan_id: number
  restaurant_id: string | null
  status: string
  billing_cycle: string
  current_period_start: string
  current_period_end: string
  trial_ends_at: string | null
  data_access_expires_at: string | null
  payment_proof_url: string | null
  transaction_id: string | null
  approved_by: string | null
  approved_at: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
  // Joined data
  subscription_plans?: SubscriptionPlan
  restaurants?: {
    id: string
    name: string
    email: string
    phone: string
    city: string
  }
}

interface PaymentSettings {
  esewa: {
    qr_url: string
    esewa_id: string
    name: string
  }
  bank: {
    qr_url: string
    bank_name: string
    account_number: string
    account_name: string
    branch: string
  }
}

// ============================================================================
// Stats Card Component
// ============================================================================
const StatsCard = ({
  title,
  value,
  icon: Icon,
  trend,
  color = 'blue'
}: {
  title: string
  value: string | number
  icon: React.ElementType
  trend?: { value: number; label: string }
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple'
}) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-emerald-500 to-emerald-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600',
    purple: 'from-purple-500 to-purple-600'
  }

  return (
    <div className="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs md:text-sm font-medium text-gray-500">{title}</p>
          <p className="text-lg md:text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 flex items-center gap-1 ${trend.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend.value >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 rotate-180" />}
              {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Subscription Row Component
// ============================================================================
const SubscriptionRow = ({
  subscription,
  onApprove,
  onReject,
  onViewProof,
  onViewDetails,
  onEditDays,
  onSendReminder,
  onExportInvoice
}: {
  subscription: Subscription
  onApprove: (sub: Subscription) => void
  onReject: (sub: Subscription) => void
  onViewProof: (sub: Subscription) => void
  onViewDetails: (sub: Subscription) => void
  onEditDays?: (sub: Subscription) => void
  onSendReminder?: (sub: Subscription) => void
  onExportInvoice?: (sub: Subscription) => void
}) => {
  const [expanded, setExpanded] = useState(false)

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; icon: React.ElementType }> = {
      active: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle },
      trial: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Clock },
      expired: { bg: 'bg-gray-100', text: 'text-gray-700', icon: AlertCircle },
      pending_approval: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: Clock },
      pending_payment: { bg: 'bg-orange-100', text: 'text-orange-700', icon: CreditCard },
      payment_rejected: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-600', icon: X },
      data_access_expired: { bg: 'bg-red-100', text: 'text-red-700', icon: AlertTriangle }
    }

    const config = statusConfig[status] || statusConfig.pending_payment
    const StatusIcon = config.icon

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <StatusIcon className="w-3.5 h-3.5" />
        {status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
      </span>
    )
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysRemaining = (endDate: string | null) => {
    if (!endDate) return null
    const end = new Date(endDate)
    const now = new Date()
    const days = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return days
  }

  const daysRemaining = getDaysRemaining(subscription.current_period_end)
  const plan = subscription.subscription_plans
  const restaurant = subscription.restaurants

  return (
    <div className="bg-white border border-gray-200 rounded-lg mb-3 overflow-hidden hover:shadow-md transition-shadow">
      {/* Main Row */}
      <div className="p-4 flex items-center gap-4">
        {/* Restaurant Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
              {restaurant?.name?.charAt(0) || 'R'}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{restaurant?.name || 'Unknown Restaurant'}</h3>
              <p className="text-sm text-gray-500 truncate">{restaurant?.email || 'No email'}</p>
            </div>
          </div>
        </div>

        {/* Plan */}
        <div className="hidden md:block w-32">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-700 border border-cyan-200">
            {plan?.display_name || 'No Plan'}
          </span>
        </div>

        {/* Status */}
        <div className="hidden sm:block w-40">
          {getStatusBadge(subscription.status)}
        </div>

        {/* Period End */}
        <div className="hidden lg:block w-36 text-right">
          <p className="text-sm font-medium text-gray-900">{formatDate(subscription.current_period_end)}</p>
          {daysRemaining !== null && (
            <p className={`text-xs ${daysRemaining > 7 ? 'text-green-600' : daysRemaining > 0 ? 'text-orange-600' : 'text-red-600'}`}>
              {daysRemaining > 0 ? `${daysRemaining} days left` : daysRemaining === 0 ? 'Expires today' : `Expired ${Math.abs(daysRemaining)} days ago`}
            </p>
          )}
        </div>

        {/* Amount */}
        <div className="hidden lg:block w-28 text-right">
          <p className="font-semibold text-gray-900">Rs. {plan?.price_bimonthly?.toLocaleString() || '0'}</p>
          <p className="text-xs text-gray-500">per 2 months</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {subscription.status === 'pending_approval' && (
            <>
              <button
                onClick={() => onApprove(subscription)}
                className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                title="Approve Payment"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => onReject(subscription)}
                className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                title="Reject Payment"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
          {subscription.payment_proof_url && (
            <button
              onClick={() => onViewProof(subscription)}
              className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
              title="View Payment Proof"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-3 md:px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {/* Subscription Details */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Subscription Details</h4>
              <div className="space-y-1.5 text-xs md:text-sm">
                <p><span className="text-gray-500">ID:</span> <span className="font-mono text-xs">{subscription.id.slice(0, 8)}...</span></p>
                <p><span className="text-gray-500">Billing:</span> {subscription.billing_cycle}</p>
                <p><span className="text-gray-500">Started:</span> {formatDate(subscription.current_period_start)}</p>
                <p><span className="text-gray-500">Transaction ID:</span> {subscription.transaction_id || 'N/A'}</p>
              </div>
            </div>

            {/* Plan Limits */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Plan Limits</h4>
              <div className="space-y-1.5 text-xs md:text-sm">
                <p><span className="text-gray-500">Menu Items:</span> {plan?.is_unlimited ? '∞' : plan?.max_menu_items}</p>
                <p><span className="text-gray-500">Categories:</span> {plan?.is_unlimited ? '∞' : plan?.max_categories}</p>
                <p><span className="text-gray-500">Tables:</span> {plan?.is_unlimited ? '∞' : plan?.max_tables}</p>
                <p><span className="text-gray-500">Staff:</span> {plan?.is_unlimited ? '∞' : plan?.max_staff_per_restaurant}</p>
              </div>
            </div>

            {/* Data & Grace Period */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Data Access</h4>
              <div className="space-y-1.5 text-xs md:text-sm">
                <p><span className="text-gray-500">Retention:</span> {plan?.data_retention_days === -1 ? 'Unlimited' : `${plan?.data_retention_days} days`}</p>
                <p><span className="text-gray-500">Grace Period:</span> {plan?.data_access_grace_days} days</p>
                <p><span className="text-gray-500">Access Until:</span> {formatDate(subscription.data_access_expires_at)}</p>
                <p><span className="text-gray-500">DineLink:</span> {plan?.dine_link_access ? '✓ Included' : '✗ Not available'}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => onViewDetails(subscription)}
              className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              View Full Details
            </button>
            <button 
              onClick={() => onEditDays?.(subscription)}
              className="px-3 py-1.5 text-sm bg-white border border-cyan-300 text-cyan-700 rounded-lg hover:bg-cyan-50 flex items-center gap-1.5"
            >
              <Clock className="w-4 h-4" />
              Edit Days
            </button>
            <button 
              onClick={() => onSendReminder?.(subscription)}
              className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-1.5"
            >
              <Mail className="w-4 h-4" />
              Send Reminder
            </button>
            <button 
              onClick={() => onExportInvoice?.(subscription)}
              className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Export Invoice
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Main Component
// ============================================================================
const Subscriptions = () => {
  const { status } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { profile } = useSuperAdminAuth()
  const { getPaymentProofUrl } = usePaymentProof()

  // State
  const [selectedTab, setSelectedTab] = useState(status || 'all')
  const [searchTerm, setSearchTerm] = useState('')
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(null)
  const [loadingProof, setLoadingProof] = useState(false)
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    trial: 0,
    pending: 0,
    expired: 0,
    revenue: 0
  })

  // Modal States
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showPaymentProofModal, setShowPaymentProofModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showQRModal, setShowQRModal] = useState(false)
  const [showEditDaysModal, setShowEditDaysModal] = useState(false)
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)

  // Form States
  const [rejectionReason, setRejectionReason] = useState('')
  const [approvalNotes, setApprovalNotes] = useState('')
  const [daysToSet, setDaysToSet] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [qrType, setQrType] = useState<'esewa' | 'bank'>('esewa')
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    esewa: { qr_url: '', esewa_id: '', name: '' },
    bank: { qr_url: '', bank_name: '', account_number: '', account_name: '', branch: '' }
  })

  const esewaFileRef = useRef<HTMLInputElement>(null)
  const bankFileRef = useRef<HTMLInputElement>(null)

  // ============================================================================
  // Data Fetching
  // ============================================================================
  const fetchSubscriptions = useCallback(async () => {
    setIsLoading(true)
    try {
      let query = supabase
        .from('subscriptions')
        .select(`
          *,
          subscription_plans (*),
          restaurants (id, name, email, phone, city)
        `)
        .order('created_at', { ascending: false })

      // Apply status filter
      if (selectedTab !== 'all') {
        if (selectedTab === 'pending_approval') {
          query = query.eq('status', 'pending_approval')
        } else if (selectedTab === 'pending_payment') {
          query = query.eq('status', 'pending_payment')
        } else if (selectedTab === 'active') {
          query = query.eq('status', 'active')
        } else if (selectedTab === 'expired') {
          query = query.in('status', ['expired', 'data_access_expired'])
        } else if (selectedTab === 'trial') {
          query = query.eq('status', 'trial')
        }
      }

      const { data, error } = await query

      if (error) throw error
      // Cast to our interface because DB types may be outdated
      setSubscriptions((data || []) as unknown as Subscription[])

      // Calculate stats
      const allSubs = (data || []) as unknown as Subscription[]
      setStats({
        total: allSubs.length,
        active: allSubs.filter(s => s.status === 'active').length,
        trial: allSubs.filter(s => s.status === 'trial').length,
        pending: allSubs.filter(s => s.status === 'pending_approval').length,
        expired: allSubs.filter(s => ['expired', 'data_access_expired'].includes(s.status)).length,
        revenue: allSubs
          .filter(s => s.status === 'active')
          .reduce((sum, s) => sum + ((s as any).subscription_plans?.price_bimonthly || 0), 0)
      })
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
    } finally {
      setIsLoading(false)
    }
  }, [selectedTab])

  const fetchPlans = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('sort_order')

      if (error) throw error
      // Cast to our interface because DB types may be outdated
      setPlans((data || []) as unknown as SubscriptionPlan[])
    } catch (error) {
      console.error('Error fetching plans:', error)
    }
  }, [])

  const fetchPaymentSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('key, value')
        .in('key', ['payment_esewa', 'payment_bank'])

      if (error) {
        console.error('Error fetching payment settings:', error)
        return
      }

      const settings: PaymentSettings = {
        esewa: { qr_url: '', esewa_id: '', name: '' },
        bank: { qr_url: '', bank_name: '', account_number: '', account_name: '', branch: '' }
      }

      data?.forEach(item => {
        if (item.key === 'payment_esewa' && item.value) {
          const esewaData = item.value as Record<string, unknown>
          settings.esewa = {
            qr_url: esewaData.qr_url as string || '',
            esewa_id: esewaData.id as string || '',
            name: esewaData.name as string || ''
          }
        } else if (item.key === 'payment_bank' && item.value) {
          const bankData = item.value as Record<string, unknown>
          settings.bank = {
            qr_url: bankData.qr_url as string || '',
            bank_name: bankData.name as string || '',
            account_number: bankData.account_number as string || '',
            account_name: bankData.account_name as string || '',
            branch: bankData.branch as string || ''
          }
        }
      })

      setPaymentSettings(settings)
    } catch (error) {
      console.error('Error fetching payment settings:', error)
    }
  }, [])

  useEffect(() => {
    fetchSubscriptions()
    fetchPlans()
    fetchPaymentSettings()
  }, [fetchSubscriptions, fetchPlans, fetchPaymentSettings])

  useEffect(() => {
    if (status) {
      setSelectedTab(status)
    } else {
      setSelectedTab('all')
    }
  }, [status])

  // Load payment proof when modal opens
  useEffect(() => {
    if (showPaymentProofModal && selectedSubscription?.payment_proof_url) {
      setLoadingProof(true)
      getPaymentProofUrl(selectedSubscription.payment_proof_url)
        .then(url => {
          setPaymentProofUrl(url)
          setLoadingProof(false)
        })
        .catch(err => {
          console.error('Error loading payment proof:', err)
          setLoadingProof(false)
        })
    }
  }, [showPaymentProofModal, selectedSubscription, getPaymentProofUrl])

  // ============================================================================
  // Actions
  // ============================================================================
  const handleApprove = async () => {
    if (!selectedSubscription || !profile?.id) return

    setIsProcessing(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('approve_subscription_payment', {
        p_subscription_id: selectedSubscription.id,
        p_admin_id: profile.id,
        p_notes: approvalNotes || null
      })

      if (error) throw error

      setShowApprovalModal(false)
      setApprovalNotes('')
      setSelectedSubscription(null)
      fetchSubscriptions()
    } catch (error) {
      console.error('Error approving payment:', error)
      alert('Failed to approve payment. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!selectedSubscription || !rejectionReason.trim() || !profile?.id) return

    setIsProcessing(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('reject_subscription_payment', {
        p_subscription_id: selectedSubscription.id,
        p_admin_id: profile.id,
        p_reason: rejectionReason
      })

      if (error) throw error

      setShowRejectModal(false)
      setRejectionReason('')
      setSelectedSubscription(null)
      fetchSubscriptions()
    } catch (error) {
      console.error('Error rejecting payment:', error)
      alert('Failed to reject payment. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleEditDays = async () => {
    if (!selectedSubscription || !daysToSet.trim()) return

    const days = parseInt(daysToSet, 10)
    if (isNaN(days) || days < 1) {
      alert('Please enter a valid number of days (minimum 1)')
      return
    }

    setIsProcessing(true)
    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
          trial_ends_at: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedSubscription.id)

      if (error) throw error

      setShowEditDaysModal(false)
      setDaysToSet('')
      setSelectedSubscription(null)
      fetchSubscriptions()
      alert(`Subscription updated! Now expires in ${days} days.`)
    } catch (error) {
      console.error('Error updating subscription days:', error)
      alert('Failed to update subscription. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSendReminder = async () => {
    if (!selectedSubscription) return
    const restaurant = selectedSubscription.restaurants
    const plan = selectedSubscription.subscription_plans
    const daysLeft = getDaysRemaining(selectedSubscription.current_period_end)

    setIsProcessing(true)
    try {
      // Find the restaurant owner's user_id
      const { data: restaurantData, error: restError } = await supabase
        .from('restaurants')
        .select('owner_id')
        .eq('id', selectedSubscription.restaurant_id!)
        .single()

      if (restError || !restaurantData?.owner_id) {
        throw new Error('Could not find restaurant owner')
      }

      // Insert a notification for the restaurant owner
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: restaurantData.owner_id,
          restaurant_id: selectedSubscription.restaurant_id,
          type: 'subscription_reminder',
          title: 'Subscription Reminder',
          message: daysLeft !== null && daysLeft > 0
            ? `Your ${plan?.display_name || 'subscription'} plan expires in ${daysLeft} days. Please renew to continue uninterrupted service.`
            : `Your ${plan?.display_name || 'subscription'} plan has expired. Please renew to restore access.`,
          priority: daysLeft !== null && daysLeft <= 3 ? 'high' : 'medium',
          metadata: {
            subscription_id: selectedSubscription.id,
            plan_name: plan?.display_name,
            expires_at: selectedSubscription.current_period_end,
            sent_by: 'admin'
          }
        } as any)

      if (error) throw error

      alert(`Reminder sent to ${restaurant?.name || 'restaurant'}!`)
      setShowReminderModal(false)
      setSelectedSubscription(null)
    } catch (error: any) {
      console.error('Error sending reminder:', error)
      // Fallback: open email client
      const emailBody = encodeURIComponent(
        `Dear ${restaurant?.name},\n\nThis is a reminder about your DineDex subscription.\n\nPlan: ${plan?.display_name}\nStatus: ${selectedSubscription.status.replace(/_/g, ' ')}\n${daysLeft !== null && daysLeft > 0 ? `Days Remaining: ${daysLeft}` : 'Your subscription has expired.'}\n\nPlease renew your subscription to continue enjoying our services.\n\nBest regards,\nDineDex Team`
      )
      const subject = encodeURIComponent(`DineDex Subscription Reminder - ${plan?.display_name}`)
      window.open(`mailto:${restaurant?.email || ''}?subject=${subject}&body=${emailBody}`, '_blank')
      alert(`Opened email client as fallback.`)
      setShowReminderModal(false)
      setSelectedSubscription(null)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleExportInvoice = (sub: Subscription) => {
    const restaurant = sub.restaurants
    const plan = sub.subscription_plans
    const daysLeft = getDaysRemaining(sub.current_period_end)

    // Build invoice data
    const invoiceDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    const periodStart = new Date(sub.current_period_start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    const periodEnd = new Date(sub.current_period_end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

    // Determine price based on billing cycle
    let amount = 0
    let billingLabel = ''
    if (sub.billing_cycle === 'monthly') {
      amount = plan?.price_monthly || 0
      billingLabel = 'Monthly'
    } else if (sub.billing_cycle === 'yearly') {
      amount = plan?.price_yearly || 0
      billingLabel = 'Yearly'
    } else {
      amount = plan?.price_bimonthly || 0
      billingLabel = 'Bi-Monthly'
    }

    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice - ${restaurant?.name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 40px; }
    .invoice { max-width: 800px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #0891b2, #2563eb); color: white; padding: 40px; }
    .header h1 { font-size: 28px; font-weight: 700; }
    .header p { opacity: 0.85; margin-top: 4px; }
    .badge { display: inline-block; background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-size: 12px; margin-top: 8px; }
    .content { padding: 40px; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 32px; }
    .meta-block h3 { font-size: 12px; text-transform: uppercase; color: #9ca3af; letter-spacing: 0.5px; margin-bottom: 6px; }
    .meta-block p { font-size: 14px; color: #374151; line-height: 1.6; }
    table { width: 100%; border-collapse: collapse; margin: 24px 0; }
    th { background: #f9fafb; text-align: left; padding: 12px 16px; font-size: 12px; text-transform: uppercase; color: #6b7280; border-bottom: 2px solid #e5e7eb; }
    td { padding: 16px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #374151; }
    .total-row td { font-weight: 700; font-size: 16px; border-top: 2px solid #e5e7eb; background: #f0fdfa; }
    .footer { text-align: center; padding: 24px 40px; background: #f9fafb; border-top: 1px solid #e5e7eb; }
    .footer p { font-size: 12px; color: #9ca3af; }
    .status { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .status-active { background: #d1fae5; color: #065f46; }
    .status-trial { background: #dbeafe; color: #1e40af; }
    .status-expired { background: #fee2e2; color: #991b1b; }
    .status-pending { background: #fef3c7; color: #92400e; }
    @media print { body { padding: 0; background: white; } .invoice { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <h1>DineDex</h1>
      <p>Subscription Invoice</p>
      <span class="badge">${sub.status === 'trial' ? 'FREE TRIAL' : billingLabel}</span>
    </div>
    <div class="content">
      <div class="meta">
        <div class="meta-block">
          <h3>Bill To</h3>
          <p><strong>${restaurant?.name || 'N/A'}</strong></p>
          <p>${restaurant?.email || ''}</p>
          <p>${restaurant?.phone || ''}</p>
          <p>${restaurant?.city || ''}</p>
        </div>
        <div class="meta-block" style="text-align: right;">
          <h3>Invoice Details</h3>
          <p><strong>Date:</strong> ${invoiceDate}</p>
          <p><strong>Invoice #:</strong> INV-${sub.id.slice(0, 8).toUpperCase()}</p>
          <p><strong>Transaction ID:</strong> ${sub.transaction_id || 'N/A'}</p>
          <p><strong>Status:</strong> <span class="status ${sub.status === 'active' ? 'status-active' : sub.status === 'trial' ? 'status-trial' : sub.status === 'expired' ? 'status-expired' : 'status-pending'}">${sub.status.replace(/_/g, ' ').toUpperCase()}</span></p>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Period</th>
            <th>Billing</th>
            <th style="text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>${plan?.display_name || 'Subscription'} Plan</strong><br>
              <span style="font-size:12px; color:#6b7280;">
                Menu: ${plan?.is_unlimited ? '∞' : plan?.max_menu_items} | 
                Tables: ${plan?.is_unlimited ? '∞' : plan?.max_tables} | 
                Staff: ${plan?.is_unlimited ? '∞' : plan?.max_staff_per_restaurant}
              </span>
            </td>
            <td>${periodStart} - ${periodEnd}</td>
            <td>${billingLabel}</td>
            <td style="text-align: right;">Rs. ${amount.toLocaleString()}</td>
          </tr>
          <tr class="total-row">
            <td colspan="3" style="text-align: right;">Total</td>
            <td style="text-align: right;">Rs. ${amount.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
      <div style="margin-top: 24px; padding: 16px; background: #f0fdfa; border-radius: 8px; border-left: 4px solid #0891b2;">
        <p style="font-size: 13px; color: #374151;">
          <strong>Plan Limits:</strong> 
          Menu Items: ${plan?.is_unlimited ? 'Unlimited' : plan?.max_menu_items} |
          Categories: ${plan?.is_unlimited ? 'Unlimited' : plan?.max_categories} |
          Tables: ${plan?.is_unlimited ? 'Unlimited' : plan?.max_tables} |
          Staff: ${plan?.is_unlimited ? 'Unlimited' : plan?.max_staff_per_restaurant} |
          DineLink: ${plan?.dine_link_access ? 'Included' : 'Not included'}
        </p>
      </div>
    </div>
    <div class="footer">
      <p>Thank you for choosing DineDex! | Powered by Valanthir</p>
      <p style="margin-top: 4px;">This is a computer-generated invoice.</p>
    </div>
  </div>
  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`

    // Open in new window for printing/saving as PDF
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(invoiceHTML)
      printWindow.document.close()
    }
  }

  const getDaysRemaining = (endDate: string | null) => {
    if (!endDate) return null
    const end = new Date(endDate)
    const now = new Date()
    const days = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return days
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'esewa' | 'bank') => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const fileName = `payment-qr/${type}-${Date.now()}.${file.name.split('.').pop()}`
      const { error } = await supabase.storage
        .from('public-assets')
        .upload(fileName, file, { cacheControl: '3600', upsert: true })

      if (error) throw error

      const { data: urlData } = supabase.storage
        .from('public-assets')
        .getPublicUrl(fileName)

      if (type === 'esewa') {
        setPaymentSettings(prev => ({
          ...prev,
          esewa: { ...prev.esewa, qr_url: urlData.publicUrl }
        }))
      } else {
        setPaymentSettings(prev => ({
          ...prev,
          bank: { ...prev.bank, qr_url: urlData.publicUrl }
        }))
      }
    } catch (error) {
      console.error('Error uploading file:', error)
    }
  }

  const savePaymentSettings = async () => {
    setIsSavingSettings(true)
    try {
      const settingsToSave = [
        { key: 'payment_esewa', value: paymentSettings.esewa },
        { key: 'payment_bank', value: paymentSettings.bank }
      ]

      for (const setting of settingsToSave) {
        const { error } = await supabase
          .from('platform_settings')
          .upsert({ key: setting.key, value: setting.value }, { onConflict: 'key' })

        if (error) throw error
      }

      setShowQRModal(false)
    } catch (error) {
      console.error('Error saving payment settings:', error)
    } finally {
      setIsSavingSettings(false)
    }
  }

  // ============================================================================
  // Filtered Data
  // ============================================================================
  const filteredSubscriptions = subscriptions.filter(sub => {
    if (!searchTerm) return true
    const searchLower = searchTerm.toLowerCase()
    return (
      sub.restaurants?.name?.toLowerCase().includes(searchLower) ||
      sub.restaurants?.email?.toLowerCase().includes(searchLower) ||
      sub.subscription_plans?.display_name?.toLowerCase().includes(searchLower) ||
      sub.transaction_id?.toLowerCase().includes(searchLower)
    )
  })

  // ============================================================================
  // Tabs Config
  // ============================================================================
  const tabs = [
    { id: 'all', label: 'All Subscriptions', count: stats.total },
    { id: 'pending_approval', label: 'Pending Approval', count: stats.pending },
    { id: 'active', label: 'Active', count: stats.active },
    { id: 'trial', label: 'Trial', count: stats.trial },
    { id: 'expired', label: 'Expired', count: stats.expired }
  ]

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Subscriptions</h1>
            <p className="text-gray-600 mt-1">Manage subscription plans and payments</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowQRModal(true)}
              className="px-4 py-2 text-sm font-medium bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              Payment QR
            </button>
            <button
              onClick={fetchSubscriptions}
              className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 flex items-center gap-2 shadow-md"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <StatsCard
              title="Total Subscriptions"
              value={stats.total}
              icon={FileText}
              color="blue"
            />
            <StatsCard
              title="Active"
              value={stats.active}
              icon={CheckCircle}
              color="green"
            />
            <StatsCard
              title="On Trial"
              value={stats.trial}
              icon={Clock}
              color="purple"
            />
            <StatsCard
              title="Pending Approval"
              value={stats.pending}
              icon={AlertTriangle}
              color="orange"
            />
            <StatsCard
              title="Expired"
              value={stats.expired}
              icon={XCircle}
              color="red"
            />
            <StatsCard
              title="Monthly Revenue"
              value={`Rs. ${(stats.revenue / 2).toLocaleString()}`}
              icon={TrendingUp}
              color="green"
            />
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 mb-6 overflow-hidden">
            <div className="flex overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === 'all') {
                      navigate('/subscriptions')
                    } else {
                      navigate(`/subscriptions/${tab.id}`)
                    }
                  }}
                  className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${selectedTab === tab.id
                    ? 'border-cyan-600 text-cyan-600 bg-cyan-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                >
                  {tab.label}
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${selectedTab === tab.id ? 'bg-cyan-100 text-cyan-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Search & Filters */}
          <div className="bg-white rounded-xl p-4 border border-gray-200 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by restaurant, email, plan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
              <button className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </button>
              <button className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {/* Subscriptions List */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              </div>
            ) : filteredSubscriptions.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-1">No subscriptions found</h3>
                <p className="text-gray-500">
                  {searchTerm ? 'Try adjusting your search terms' : 'No subscriptions match the selected filter'}
                </p>
              </div>
            ) : (
              filteredSubscriptions.map(subscription => (
                <SubscriptionRow
                  key={subscription.id}
                  subscription={subscription}
                  onApprove={(sub) => {
                    setSelectedSubscription(sub)
                    setShowApprovalModal(true)
                  }}
                  onReject={(sub) => {
                    setSelectedSubscription(sub)
                    setShowRejectModal(true)
                  }}
                  onViewProof={(sub) => {
                    setSelectedSubscription(sub)
                    setShowPaymentProofModal(true)
                  }}
                  onViewDetails={(sub) => {
                    setSelectedSubscription(sub)
                    setShowDetailModal(true)
                  }}
                  onEditDays={(sub) => {
                    setSelectedSubscription(sub)
                    setShowEditDaysModal(true)
                  }}
                  onSendReminder={(sub) => {
                    setSelectedSubscription(sub)
                    setShowReminderModal(true)
                  }}
                  onExportInvoice={(sub) => {
                    handleExportInvoice(sub)
                  }}
                />
              ))
            )}
          </div>

      {/* ====================================================================== */}
      {/* MODALS */}
      {/* ====================================================================== */}

      {/* Approval Modal */}
      {showApprovalModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Approve Payment</h2>
              <button
                onClick={() => { setShowApprovalModal(false); setApprovalNotes('') }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">
                      {selectedSubscription.restaurants?.name}
                    </p>
                    <p className="text-sm text-green-700">
                      {selectedSubscription.subscription_plans?.display_name} - Rs. {selectedSubscription.subscription_plans?.price_bimonthly?.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="Add any notes about this approval..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowApprovalModal(false); setApprovalNotes('') }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                <Check className="w-4 h-4" />
                Approve Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Reject Payment</h2>
              <button
                onClick={() => { setShowRejectModal(false); setRejectionReason('') }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800">
                  Please provide a reason for rejecting the payment from <strong>{selectedSubscription.restaurants?.name}</strong>.
                </p>
              </div>

              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowRejectModal(false); setRejectionReason('') }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isProcessing || !rejectionReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                Reject Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Days Modal */}
      {showEditDaysModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Set Subscription Days</h2>
              <button
                onClick={() => { setShowEditDaysModal(false); setDaysToSet('') }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-cyan-600" />
                  <div>
                    <p className="font-semibold text-cyan-900">
                      {selectedSubscription.restaurants?.name}
                    </p>
                    <p className="text-sm text-cyan-700">
                      {selectedSubscription.subscription_plans?.display_name} - Current: {getDaysRemaining(selectedSubscription.current_period_end) || 0} days left
                    </p>
                  </div>
                </div>
              </div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Set Days Remaining <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={daysToSet}
                onChange={(e) => setDaysToSet(e.target.value)}
                placeholder="Enter number of days (e.g., 10, 14, 30)"
                min="1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                The subscription will expire {daysToSet ? `in ${daysToSet} days` : 'X days'} from now
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowEditDaysModal(false); setDaysToSet('') }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleEditDays}
                disabled={isProcessing || !daysToSet.trim()}
                className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                <Clock className="w-4 h-4" />
                Set Days
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Proof Modal */}

      {/* View Full Details Modal */}
      {showDetailModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Subscription Details</h2>
              <button
                onClick={() => { setShowDetailModal(false); setSelectedSubscription(null) }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Restaurant Info */}
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4 mb-4 border border-cyan-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                  {selectedSubscription.restaurants?.name?.charAt(0) || 'R'}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{selectedSubscription.restaurants?.name || 'Unknown'}</h3>
                  <p className="text-sm text-gray-600">{selectedSubscription.restaurants?.email}</p>
                </div>
                <div className="ml-auto">
                  {(() => {
                    const statusColors: Record<string, string> = {
                      active: 'bg-green-100 text-green-700',
                      trial: 'bg-blue-100 text-blue-700',
                      expired: 'bg-red-100 text-red-700',
                      pending_approval: 'bg-yellow-100 text-yellow-700',
                      pending_payment: 'bg-orange-100 text-orange-700',
                      payment_rejected: 'bg-red-100 text-red-700'
                    }
                    return (
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[selectedSubscription.status] || 'bg-gray-100 text-gray-700'}`}>
                        {selectedSubscription.status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    )
                  })()}
                </div>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Subscription Info</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">ID</span><span className="font-mono text-xs">{selectedSubscription.id}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Plan</span><span className="font-semibold">{selectedSubscription.subscription_plans?.display_name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Billing Cycle</span><span>{selectedSubscription.billing_cycle}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Transaction ID</span><span>{selectedSubscription.transaction_id || 'N/A'}</span></div>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Dates</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Period Start</span><span>{new Date(selectedSubscription.current_period_start).toLocaleDateString()}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Period End</span><span>{new Date(selectedSubscription.current_period_end).toLocaleDateString()}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Trial Ends</span><span>{selectedSubscription.trial_ends_at ? new Date(selectedSubscription.trial_ends_at).toLocaleDateString() : 'N/A'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Days Left</span><span className="font-semibold">{getDaysRemaining(selectedSubscription.current_period_end) || 0}</span></div>
                </div>
              </div>
            </div>

            {/* Plan Details */}
            {selectedSubscription.subscription_plans && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Plan Limits ({selectedSubscription.subscription_plans.display_name})</h4>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="bg-white rounded-lg p-3 text-center border">
                    <p className="text-lg font-bold text-cyan-600">{selectedSubscription.subscription_plans.is_unlimited ? '∞' : selectedSubscription.subscription_plans.max_menu_items}</p>
                    <p className="text-xs text-gray-500">Menu Items</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center border">
                    <p className="text-lg font-bold text-cyan-600">{selectedSubscription.subscription_plans.is_unlimited ? '∞' : selectedSubscription.subscription_plans.max_categories}</p>
                    <p className="text-xs text-gray-500">Categories</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center border">
                    <p className="text-lg font-bold text-cyan-600">{selectedSubscription.subscription_plans.is_unlimited ? '∞' : selectedSubscription.subscription_plans.max_tables}</p>
                    <p className="text-xs text-gray-500">Tables</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center border">
                    <p className="text-lg font-bold text-cyan-600">{selectedSubscription.subscription_plans.is_unlimited ? '∞' : selectedSubscription.subscription_plans.max_staff_per_restaurant}</p>
                    <p className="text-xs text-gray-500">Staff</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center border">
                    <p className="text-lg font-bold text-cyan-600">{selectedSubscription.subscription_plans.is_unlimited ? '∞' : selectedSubscription.subscription_plans.max_orders_per_month}</p>
                    <p className="text-xs text-gray-500">Orders/Month</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center border">
                    <p className="text-lg font-bold text-cyan-600">{selectedSubscription.subscription_plans.dine_link_access ? '✓' : '✗'}</p>
                    <p className="text-xs text-gray-500">DineLink</p>
                  </div>
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Pricing</h4>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="bg-white rounded-lg p-3 text-center border">
                  <p className="text-lg font-bold text-gray-900">Rs. {selectedSubscription.subscription_plans?.price_monthly?.toLocaleString() || '0'}</p>
                  <p className="text-xs text-gray-500">Monthly</p>
                </div>
                <div className="bg-white rounded-lg p-3 text-center border border-cyan-200 bg-cyan-50">
                  <p className="text-lg font-bold text-cyan-700">Rs. {selectedSubscription.subscription_plans?.price_bimonthly?.toLocaleString() || '0'}</p>
                  <p className="text-xs text-cyan-600">Bi-Monthly</p>
                </div>
                <div className="bg-white rounded-lg p-3 text-center border">
                  <p className="text-lg font-bold text-gray-900">Rs. {selectedSubscription.subscription_plans?.price_yearly?.toLocaleString() || '0'}</p>
                  <p className="text-xs text-gray-500">Yearly</p>
                </div>
              </div>
            </div>

            {/* Restaurant Contact */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Contact</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{selectedSubscription.restaurants?.email || 'N/A'}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Phone</span><span>{selectedSubscription.restaurants?.phone || 'N/A'}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">City</span><span>{selectedSubscription.restaurants?.city || 'N/A'}</span></div>
              </div>
            </div>

            {/* Approval Info */}
            {selectedSubscription.approved_at && (
              <div className="bg-green-50 rounded-lg p-4 mb-4 border border-green-200">
                <h4 className="text-xs font-semibold text-green-700 uppercase mb-2">Approval Info</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-green-600">Approved At:</span> {new Date(selectedSubscription.approved_at).toLocaleString()}</p>
                  <p><span className="text-green-600">Approved By:</span> {selectedSubscription.approved_by || 'N/A'}</p>
                </div>
              </div>
            )}

            {selectedSubscription.rejection_reason && (
              <div className="bg-red-50 rounded-lg p-4 mb-4 border border-red-200">
                <h4 className="text-xs font-semibold text-red-700 uppercase mb-2">Rejection Info</h4>
                <p className="text-sm text-red-800">{selectedSubscription.rejection_reason}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => handleExportInvoice(selectedSubscription)}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export Invoice
              </button>
              <button
                onClick={() => { setShowDetailModal(false); setSelectedSubscription(null) }}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Reminder Modal */}
      {showReminderModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Send Reminder</h2>
              <button
                onClick={() => { setShowReminderModal(false); setSelectedSubscription(null) }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-8 h-8 text-orange-600" />
                  <div>
                    <p className="font-semibold text-orange-900">
                      {selectedSubscription.restaurants?.name}
                    </p>
                    <p className="text-sm text-orange-700">
                      {selectedSubscription.subscription_plans?.display_name} — {(() => {
                        const days = getDaysRemaining(selectedSubscription.current_period_end)
                        if (days === null) return 'No end date'
                        if (days > 0) return `${days} days remaining`
                        if (days === 0) return 'Expires today'
                        return `Expired ${Math.abs(days)} days ago`
                      })()}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3">
                This will send a subscription reminder notification to <strong>{selectedSubscription.restaurants?.name}</strong>. 
                If the notification system is unavailable, it will open your email client as a fallback.
              </p>

              <div className="bg-gray-50 rounded-lg p-3 text-sm">
                <p className="text-gray-500 mb-1">Preview:</p>
                <p className="text-gray-800 italic">
                  {(() => {
                    const days = getDaysRemaining(selectedSubscription.current_period_end)
                    const planName = selectedSubscription.subscription_plans?.display_name || 'subscription'
                    if (days !== null && days > 0) return `"Your ${planName} plan expires in ${days} days. Please renew to continue uninterrupted service."`
                    return `"Your ${planName} plan has expired. Please renew to restore access."`
                  })()}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowReminderModal(false); setSelectedSubscription(null) }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSendReminder}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                <Mail className="w-4 h-4" />
                Send Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Proof Modal */}
      {showPaymentProofModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Payment Proof</h2>
              <button 
                onClick={() => {
                  setShowPaymentProofModal(false)
                  setPaymentProofUrl(null)
                }} 
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <div className="bg-gray-100 rounded-lg p-4 text-center min-h-[200px] flex items-center justify-center">
                {loadingProof ? (
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                ) : paymentProofUrl ? (
                  <img
                    src={paymentProofUrl}
                    alt="Payment Proof"
                    className="max-w-full max-h-[400px] object-contain rounded"
                  />
                ) : (
                  <p className="text-gray-500">No payment proof available</p>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Transaction ID:</span>
                  <div className="font-medium">{selectedSubscription.transaction_id || 'N/A'}</div>
                </div>
                <div>
                  <span className="text-gray-500">Restaurant:</span>
                  <div className="font-medium">{selectedSubscription.restaurants?.name}</div>
                </div>
                <div>
                  <span className="text-gray-500">Plan:</span>
                  <div className="font-medium">{selectedSubscription.subscription_plans?.display_name}</div>
                </div>
                <div>
                  <span className="text-gray-500">Amount:</span>
                  <div className="font-medium">Rs. {selectedSubscription.subscription_plans?.price_bimonthly?.toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              {selectedSubscription.status === 'pending_approval' && (
                <>
                  <button
                    onClick={() => {
                      setShowPaymentProofModal(false)
                      setShowApprovalModal(true)
                    }}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setShowPaymentProofModal(false)
                      setShowRejectModal(true)
                    }}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                </>
              )}
              <button
                onClick={() => setShowPaymentProofModal(false)}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Management Modal */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Manage Payment QR Codes</h2>
              <button onClick={() => setShowQRModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Selector */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setQrType('esewa')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${qrType === 'esewa'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                eSewa
              </button>
              <button
                onClick={() => setQrType('bank')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${qrType === 'bank'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Bank Transfer
              </button>
            </div>

            {/* eSewa Settings */}
            {qrType === 'esewa' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-xl p-6 text-center">
                  <input
                    type="file"
                    ref={esewaFileRef}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'esewa')}
                    className="hidden"
                  />
                  <div className="w-48 h-48 mx-auto bg-white rounded-lg shadow-inner flex items-center justify-center mb-4 border-2 border-dashed border-gray-300 overflow-hidden">
                    {paymentSettings.esewa.qr_url ? (
                      <img src={paymentSettings.esewa.qr_url} alt="eSewa QR" className="w-full h-full object-contain" />
                    ) : (
                      <QrCode className="w-24 h-24 text-gray-300" />
                    )}
                  </div>
                  <button
                    onClick={() => esewaFileRef.current?.click()}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 mx-auto"
                  >
                    <Upload className="w-4 h-4" />
                    {paymentSettings.esewa.qr_url ? 'Change QR Code' : 'Upload QR Code'}
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">eSewa ID</label>
                    <input
                      type="text"
                      value={paymentSettings.esewa.esewa_id}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        esewa: { ...prev.esewa, esewa_id: e.target.value }
                      }))}
                      placeholder="9800000000"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
                    <input
                      type="text"
                      value={paymentSettings.esewa.name}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        esewa: { ...prev.esewa, name: e.target.value }
                      }))}
                      placeholder="Valanthir Pvt. Ltd."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bank Settings */}
            {qrType === 'bank' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-xl p-6 text-center">
                  <input
                    type="file"
                    ref={bankFileRef}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'bank')}
                    className="hidden"
                  />
                  <div className="w-48 h-48 mx-auto bg-white rounded-lg shadow-inner flex items-center justify-center mb-4 border-2 border-dashed border-gray-300 overflow-hidden">
                    {paymentSettings.bank.qr_url ? (
                      <img src={paymentSettings.bank.qr_url} alt="Bank QR" className="w-full h-full object-contain" />
                    ) : (
                      <QrCode className="w-24 h-24 text-gray-300" />
                    )}
                  </div>
                  <button
                    onClick={() => bankFileRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
                  >
                    <Upload className="w-4 h-4" />
                    {paymentSettings.bank.qr_url ? 'Change QR Code' : 'Upload QR Code'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.bank_name}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, bank_name: e.target.value }
                      }))}
                      placeholder="Nepal Bank Limited"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.account_number}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, account_number: e.target.value }
                      }))}
                      placeholder="1234567890123456"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.account_name}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, account_name: e.target.value }
                      }))}
                      placeholder="Valanthir Pvt. Ltd."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.branch}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, branch: e.target.value }
                      }))}
                      placeholder="Kathmandu"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowQRModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={savePaymentSettings}
                disabled={isSavingSettings}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSavingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Subscriptions
