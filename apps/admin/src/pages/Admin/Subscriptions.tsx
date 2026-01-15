import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'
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
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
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
  onViewDetails
}: {
  subscription: Subscription
  onApprove: (sub: Subscription) => void
  onReject: (sub: Subscription) => void
  onViewProof: (sub: Subscription) => void
  onViewDetails: (sub: Subscription) => void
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
        <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Subscription Details */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Subscription Details</h4>
              <div className="space-y-1.5 text-sm">
                <p><span className="text-gray-500">ID:</span> <span className="font-mono text-xs">{subscription.id.slice(0, 8)}...</span></p>
                <p><span className="text-gray-500">Billing:</span> {subscription.billing_cycle}</p>
                <p><span className="text-gray-500">Started:</span> {formatDate(subscription.current_period_start)}</p>
                <p><span className="text-gray-500">Transaction ID:</span> {subscription.transaction_id || 'N/A'}</p>
              </div>
            </div>

            {/* Plan Limits */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Plan Limits</h4>
              <div className="space-y-1.5 text-sm">
                <p><span className="text-gray-500">Menu Items:</span> {plan?.is_unlimited ? '∞' : plan?.max_menu_items}</p>
                <p><span className="text-gray-500">Categories:</span> {plan?.is_unlimited ? '∞' : plan?.max_categories}</p>
                <p><span className="text-gray-500">Tables:</span> {plan?.is_unlimited ? '∞' : plan?.max_tables}</p>
                <p><span className="text-gray-500">Staff:</span> {plan?.is_unlimited ? '∞' : plan?.max_staff_per_restaurant}</p>
              </div>
            </div>

            {/* Data & Grace Period */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Data Access</h4>
              <div className="space-y-1.5 text-sm">
                <p><span className="text-gray-500">Retention:</span> {plan?.data_retention_days === -1 ? 'Unlimited' : `${plan?.data_retention_days} days`}</p>
                <p><span className="text-gray-500">Grace Period:</span> {plan?.data_access_grace_days} days</p>
                <p><span className="text-gray-500">Access Until:</span> {formatDate(subscription.data_access_expires_at)}</p>
                <p><span className="text-gray-500">DineLink:</span> {plan?.dine_link_access ? '✓ Included' : '✗ Not available'}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => onViewDetails(subscription)}
              className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              View Full Details
            </button>
            <button className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-1.5">
              <Mail className="w-4 h-4" />
              Send Reminder
            </button>
            <button className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-1.5">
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
  const { section } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { profile } = useSuperAdminAuth()

  // State
  const [selectedTab, setSelectedTab] = useState(section || 'all')
  const [searchTerm, setSearchTerm] = useState('')
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [isLoading, setIsLoading] = useState(true)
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
  const [showPlansModal, setShowPlansModal] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)

  // Form States
  const [rejectionReason, setRejectionReason] = useState('')
  const [approvalNotes, setApprovalNotes] = useState('')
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
    if (section) {
      setSelectedTab(section)
    }
  }, [section])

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
    <div className="min-h-screen bg-gray-50">
      <SuperAdminSidebar />
      <div className="lg:ml-64 pb-24 lg:pb-8">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Subscriptions</h1>
                <p className="text-gray-600 mt-1">Manage subscription plans and payments</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowPlansModal(true)}
                  className="px-4 py-2 text-sm font-medium bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  View Plans
                </button>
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
                  onClick={() => setSelectedTab(tab.id)}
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
                />
              ))
            )}
          </div>
        </div>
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

      {/* Payment Proof Modal */}
      {showPaymentProofModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Payment Proof</h2>
              <button onClick={() => setShowPaymentProofModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <div className="bg-gray-100 rounded-lg p-4 text-center min-h-[200px] flex items-center justify-center">
                {selectedSubscription.payment_proof_url ? (
                  <img
                    src={selectedSubscription.payment_proof_url}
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

      {/* Plans Modal */}
      {showPlansModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Subscription Plans</h2>
              <button onClick={() => setShowPlansModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl p-6 border-2 ${plan.name === 'premium'
                    ? 'border-cyan-500 bg-gradient-to-br from-cyan-50 to-blue-50'
                    : 'border-gray-200 bg-white'
                    }`}
                >
                  {plan.name === 'premium' && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-xs font-bold rounded-full">
                        BEST VALUE
                      </span>
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-gray-900 mb-1">{plan.display_name}</h3>
                  <p className="text-sm text-gray-500 mb-4">{plan.description}</p>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-gray-900">Rs. {plan.price_bimonthly?.toLocaleString()}</span>
                      <span className="text-gray-500">/2 months</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{plan.trial_days} days free trial</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Menu Items:</span>
                      <span className="font-medium">{plan.is_unlimited ? 'Unlimited' : plan.max_menu_items}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Categories:</span>
                      <span className="font-medium">{plan.is_unlimited ? 'Unlimited' : plan.max_categories}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Tables:</span>
                      <span className="font-medium">{plan.is_unlimited ? 'Unlimited' : plan.max_tables}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Staff:</span>
                      <span className="font-medium">{plan.is_unlimited ? 'Unlimited' : plan.max_staff_per_restaurant}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Data Retention:</span>
                      <span className="font-medium">{plan.data_retention_days === -1 ? 'Unlimited' : `${plan.data_retention_days} days`}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Grace Period:</span>
                      <span className="font-medium">{plan.data_access_grace_days} days</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">DineLink:</span>
                      <span className={`font-medium ${plan.dine_link_access ? 'text-green-600' : 'text-gray-400'}`}>
                        {plan.dine_link_access ? '✓ Included' : '✗ Not available'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Insights:</span>
                      <span className="font-medium capitalize">{plan.insights_level}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Monthly Reports:</span>
                      <span className={`font-medium ${plan.monthly_report_email ? 'text-green-600' : 'text-gray-400'}`}>
                        {plan.monthly_report_email ? '✓ Email + PDF' : '✗ No'}
                      </span>
                    </div>
                  </div>

                  <button className="w-full mt-6 py-2 px-4 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium">
                    Edit Plan
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowPlansModal(false)}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminBottomNav />
    </div>
  )
}

export default Subscriptions
