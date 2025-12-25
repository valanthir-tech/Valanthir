import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, ActionButton, TabGroup, Switch } from '@/components/ui'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useRestaurant } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'
import QRCode from 'qrcode'

// SVG Icons
const LinkIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
)

const CopyIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
)

const QRCodeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
  </svg>
)

const ShareIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
)

const CheckIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

const PlusIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const TrashIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

const DownloadIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)

const EyeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
)

const SparklesIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
)

const SettingsIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

const MenuIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

const CalendarIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const ShoppingCartIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

const TruckIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
  </svg>
)

const BagIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
)

const UsersIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
)

const ClockIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const ExternalLinkIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
)

const ChartIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)

// Quick link icon options
const linkIcons: Record<string, React.FC<{ className?: string }>> = {
  menu: MenuIcon,
  calendar: CalendarIcon,
  cart: ShoppingCartIcon,
  truck: TruckIcon,
  bag: BagIcon,
  users: UsersIcon,
  clock: ClockIcon,
  link: LinkIcon,
  eye: EyeIcon,
  settings: SettingsIcon,
}

type UsefulLink = { id: string; title: string; url: string; icon: string; enabled: boolean }
type ServiceToggle = { service: string; enabled: boolean; label: string; description: string; icon: React.FC<{ className?: string }> }

const DineLink = () => {
  const toast = useToast()
  const { currentRestaurant, refreshRestaurant } = useSupabaseAuth()
  const { updateRestaurant } = useRestaurant({
    restaurantId: currentRestaurant?.id || ''
  })

  const [activeTab, setActiveTab] = useState('dine-link')
  const [copied, setCopied] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [isSaving, setIsSaving] = useState(false)
  const [showAddLinkModal, setShowAddLinkModal] = useState(false)
  const [newLink, setNewLink] = useState({ title: '', url: '', icon: 'link' })

  // DineLink settings
  const [dineLinkEnabled, setDineLinkEnabled] = useState(true)
  const [customSlug, setCustomSlug] = useState('')
  const [tagline, setTagline] = useState('')
  const [welcomeMessage, setWelcomeMessage] = useState('')
  
  // Service toggles
  const [serviceToggles, setServiceToggles] = useState<ServiceToggle[]>([
    { service: 'delivery', enabled: true, label: 'Delivery', description: 'Allow customers to order for delivery', icon: TruckIcon },
    { service: 'takeaway', enabled: true, label: 'Takeaway', description: 'Allow customers to order for pickup', icon: BagIcon },
    { service: 'dineIn', enabled: true, label: 'Dine-In', description: 'Allow customers to book tables', icon: UsersIcon },
    { service: 'reservation', enabled: true, label: 'Reservations', description: 'Accept online reservations', icon: CalendarIcon },
    { service: 'shareMenu', enabled: true, label: 'Share Menu', description: 'Display menu publicly', icon: MenuIcon },
    { service: 'liveQueue', enabled: false, label: 'Live Queue', description: 'Show real-time wait times', icon: ClockIcon },
  ])

  // Useful links
  const [usefulLinks, setUsefulLinks] = useState<UsefulLink[]>([
    { id: '1', title: 'View Menu', url: '', icon: 'menu', enabled: true },
    { id: '2', title: 'Make Reservation', url: '', icon: 'calendar', enabled: true },
    { id: '3', title: 'Order Online', url: '', icon: 'cart', enabled: true },
  ])

  // Appearance settings
  const [appearance, setAppearance] = useState({
    theme: 'light' as 'light' | 'dark' | 'auto',
    primaryColor: '#f97316',
    showLogo: true,
    showCoverImage: true,
    showOpeningHours: true,
    showRatings: true,
    buttonStyle: 'rounded' as 'rounded' | 'square' | 'pill',
    animationsEnabled: true,
  })

  // Analytics
  const [analytics] = useState({
    totalViews: 0,
    uniqueVisitors: 0,
    linkClicks: 0,
    qrScans: 0,
  })

  // Construct the public URL
  const baseUrl = window.location.origin
  const publicUrl = `${baseUrl}/r/${customSlug || currentRestaurant?.slug || 'your-restaurant'}`

  // Load settings from restaurant
  useEffect(() => {
    if (currentRestaurant) {
      const settings = currentRestaurant.settings as Record<string, unknown> || {}
      setCustomSlug(currentRestaurant.slug || '')
      
      const dineLink = settings.dineLink as Record<string, unknown> || {}
      setDineLinkEnabled(dineLink.enabled !== false)
      setTagline((dineLink.tagline as string) || '')
      setWelcomeMessage((dineLink.welcomeMessage as string) || '')
      
      if (dineLink.services) {
        const savedServices = dineLink.services as Record<string, boolean>
        setServiceToggles(prev => prev.map(s => ({
          ...s,
          enabled: savedServices[s.service] !== undefined ? savedServices[s.service] : s.enabled
        })))
      }

      if (dineLink.usefulLinks) {
        setUsefulLinks(dineLink.usefulLinks as UsefulLink[])
      }

      if (dineLink.appearance) {
        setAppearance(prev => ({ ...prev, ...(dineLink.appearance as typeof appearance) }))
      }
    }
  }, [currentRestaurant])

  // Generate QR Code
  useEffect(() => {
    if (publicUrl && dineLinkEnabled) {
      QRCode.toDataURL(publicUrl, {
        width: 300,
        margin: 2,
        color: { dark: '#1f2937', light: '#ffffff' }
      }).then(url => setQrDataUrl(url))
        .catch(err => console.error('QR generation error:', err))
    }
  }, [publicUrl, dineLinkEnabled])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      toast.success('Copied!', 'Link copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed', 'Could not copy to clipboard')
    }
  }

  const downloadQR = () => {
    if (qrDataUrl) {
      const link = document.createElement('a')
      link.download = `${currentRestaurant?.name || 'restaurant'}-qr.png`
      link.href = qrDataUrl
      link.click()
      toast.success('Downloaded!', 'QR code saved to your device')
    }
  }

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentRestaurant?.name || 'Restaurant',
          text: `Check out ${currentRestaurant?.name}!`,
          url: publicUrl,
        })
      } catch {
        // User cancelled
      }
    } else {
      copyToClipboard()
    }
  }

  const handleServiceToggle = (service: string) => {
    setServiceToggles(prev => prev.map(s => 
      s.service === service ? { ...s, enabled: !s.enabled } : s
    ))
  }

  const handleAddUsefulLink = () => {
    if (newLink.title && newLink.url) {
      setUsefulLinks(prev => [...prev, {
        id: Date.now().toString(),
        title: newLink.title,
        url: newLink.url,
        icon: newLink.icon,
        enabled: true
      }])
      setNewLink({ title: '', url: '', icon: 'link' })
      setShowAddLinkModal(false)
      toast.success('Added!', 'New link added successfully')
    }
  }

  const handleRemoveUsefulLink = (id: string) => {
    setUsefulLinks(prev => prev.filter(link => link.id !== id))
  }

  const handleSave = async () => {
    if (!currentRestaurant) return
    setIsSaving(true)

    try {
      const currentSettings = currentRestaurant.settings as Record<string, unknown> || {}
      
      const result = await updateRestaurant({
        slug: customSlug,
        settings: {
          ...currentSettings,
          dineLink: {
            enabled: dineLinkEnabled,
            tagline,
            welcomeMessage,
            services: serviceToggles.reduce((acc, s) => ({ ...acc, [s.service]: s.enabled }), {}),
            usefulLinks,
            appearance,
          }
        }
      })

      if (result) {
        toast.success('Saved!', 'Link settings updated successfully')
        await refreshRestaurant()
      } else {
        toast.error('Error', 'Failed to save settings')
      }
    } catch {
      toast.error('Error', 'An unexpected error occurred')
    } finally {
      setIsSaving(false)
    }
  }

  const tabs = [
    { id: 'dine-link', label: 'DineLink' },
    { id: 'share-menu', label: 'Share My Menu' },
    { id: 'appearance', label: 'Appearance' },
    { id: 'analytics', label: 'Analytics' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Link"
          subtitle="Share your restaurant's digital presence with a single link"
        >
          <ActionButton 
            variant="primary" 
            size="md" 
            onClick={handleSave}
            disabled={isSaving}
            icon={<CheckIcon className="w-5 h-5" />}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </ActionButton>
        </PageHeader>

        {/* Tabs */}
        <div className="mb-6">
          <TabGroup
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Tab: DineLink */}
          {activeTab === 'dine-link' && (
            <>
              {/* Share Your Link Section */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                    <LinkIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Share Your Restaurant Link</h2>
                    <p className="text-sm text-gray-500">One link for everything about your restaurant</p>
                  </div>
                </div>

                {/* Link Display */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-mono text-sm text-gray-700 truncate">
                    {publicUrl}
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className={`p-3 rounded-xl transition-all ${
                      copied ? 'bg-green-100 text-green-600' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                    }`}
                  >
                    {copied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={shareLink}
                    className="p-3 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-100 transition-all"
                  >
                    <ShareIcon className="w-5 h-5" />
                  </button>
                </div>

                {/* Custom Slug */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-sm text-gray-500">Customize URL:</span>
                  <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
                    <span className="px-3 text-sm text-gray-400">{baseUrl}/r/</span>
                    <input
                      type="text"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="your-restaurant"
                      className="flex-1 px-2 py-2 bg-transparent border-0 focus:ring-0 text-sm font-medium"
                    />
                  </div>
                </div>

                {/* QR Code & Actions */}
                <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                  {qrDataUrl && (
                    <img src={qrDataUrl} alt="QR Code" className="w-24 h-24 rounded-xl border border-gray-100" />
                  )}
                  <div className="flex-1 space-y-2">
                    <button
                      onClick={downloadQR}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all"
                    >
                      <DownloadIcon className="w-4 h-4" />
                      Download QR Code
                    </button>
                    <button
                      onClick={() => window.open(publicUrl, '_blank')}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-all"
                    >
                      <EyeIcon className="w-4 h-4" />
                      Preview Page
                    </button>
                  </div>
                </div>
              </div>

              {/* Enable/Disable Toggle */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">Link Status</h3>
                    <p className="text-sm text-gray-500">Make your restaurant discoverable online</p>
                  </div>
                  <button
                    onClick={() => setDineLinkEnabled(!dineLinkEnabled)}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      dineLinkEnabled ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                      dineLinkEnabled ? 'translate-x-7' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>

              {/* Tagline & Welcome */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <SparklesIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Brand Identity</h2>
                    <p className="text-sm text-gray-500">Personalize your public page</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="e.g., Best pizzas in town since 1990"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      maxLength={100}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Welcome Message</label>
                    <textarea
                      value={welcomeMessage}
                      onChange={(e) => setWelcomeMessage(e.target.value)}
                      placeholder="Welcome your visitors with a personal message..."
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                      rows={3}
                      maxLength={300}
                    />
                  </div>
                </div>
              </div>

              {/* Service Toggles */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-1">Services</h2>
                <p className="text-sm text-gray-500 mb-4">Control what customers can access</p>

                <div className="space-y-3">
                  {serviceToggles.map((service) => {
                    const IconComponent = service.icon
                    return (
                      <div 
                        key={service.service}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                          service.enabled ? 'border-orange-200 bg-orange-50/50' : 'border-gray-100 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            service.enabled ? 'bg-orange-100 text-orange-600' : 'bg-gray-200 text-gray-500'
                          }`}>
                            <IconComponent className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{service.label}</h4>
                            <p className="text-xs text-gray-500">{service.description}</p>
                          </div>
                        </div>
                        <Switch
                          checked={service.enabled}
                          onChange={() => handleServiceToggle(service.service)}
                          size="md"
                        />
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Restaurant Details Notice */}
              <div className="bg-blue-50 rounded-2xl border border-blue-100 p-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <SettingsIcon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Restaurant Details & Social Links</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Phone number, address, email, and social media links are managed in Restaurant Details settings.
                    </p>
                    <Link 
                      to="/dinedex/settings/restaurant-details"
                      className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Go to Restaurant Details
                      <ExternalLinkIcon className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Quick Action Links */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Quick Action Links</h2>
                    <p className="text-sm text-gray-500">Add custom buttons to your page</p>
                  </div>
                  <button
                    onClick={() => setShowAddLinkModal(true)}
                    className="p-2 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-100 transition-all"
                  >
                    <PlusIcon className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  {usefulLinks.map((link) => {
                    const IconComponent = linkIcons[link.icon] || LinkIcon
                    return (
                      <div 
                        key={link.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                            <IconComponent className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{link.title}</p>
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">{link.url || 'No URL set'}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveUsefulLink(link.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          )}

          {/* Tab: Share My Menu */}
          {activeTab === 'share-menu' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                  <MenuIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Share My Menu</h2>
                  <p className="text-sm text-gray-500">Let customers browse your menu online</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Menu Link */}
                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                  <p className="text-sm text-gray-600 mb-2">Your Menu Link</p>
                  <div className="flex items-center gap-2">
                    <span className="flex-1 font-mono text-sm text-gray-800">{publicUrl}/menu</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`${publicUrl}/menu`)
                        toast.success('Copied!', 'Menu link copied')
                      }}
                      className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                    >
                      <CopyIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Menu Display Options */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Display Options</h3>
                  
                  {[
                    { id: 'showPrices', label: 'Show Prices', desc: 'Display item prices on public menu' },
                    { id: 'showImages', label: 'Show Images', desc: 'Display item photos' },
                    { id: 'showCalories', label: 'Show Calories', desc: 'Display nutritional info' },
                    { id: 'allowOrdering', label: 'Enable Ordering', desc: 'Let customers order directly from menu' },
                  ].map((option) => (
                    <div 
                      key={option.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{option.label}</p>
                        <p className="text-xs text-gray-500">{option.desc}</p>
                      </div>
                      <button className="relative w-10 h-5 bg-green-500 rounded-full">
                        <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-white rounded-full shadow-sm" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* QR for Menu */}
                <div className="mt-6 p-4 bg-gray-50 rounded-xl text-center">
                  <p className="text-sm text-gray-600 mb-3">Menu QR Code</p>
                  {qrDataUrl && (
                    <img src={qrDataUrl} alt="Menu QR" className="w-32 h-32 mx-auto rounded-xl shadow-sm" />
                  )}
                  <button
                    onClick={downloadQR}
                    className="mt-3 text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Download Menu QR
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Appearance */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-1">Theme & Colors</h2>
                <p className="text-sm text-gray-500 mb-4">Customize your page appearance</p>

                <div className="space-y-4">
                  {/* Theme Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Theme Mode</label>
                    <div className="flex gap-2">
                      {(['light', 'dark', 'auto'] as const).map((theme) => (
                        <button
                          key={theme}
                          onClick={() => setAppearance(prev => ({ ...prev, theme }))}
                          className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                            appearance.theme === theme
                              ? 'bg-orange-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {theme.charAt(0).toUpperCase() + theme.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Primary Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                    <div className="flex gap-2">
                      {['#f97316', '#ef4444', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'].map((color) => (
                        <button
                          key={color}
                          onClick={() => setAppearance(prev => ({ ...prev, primaryColor: color }))}
                          className={`w-10 h-10 rounded-xl transition-all ${
                            appearance.primaryColor === color ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <input
                        type="color"
                        value={appearance.primaryColor}
                        onChange={(e) => setAppearance(prev => ({ ...prev, primaryColor: e.target.value }))}
                        className="w-10 h-10 rounded-xl cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Button Style */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Button Style</label>
                    <div className="flex gap-2">
                      {(['rounded', 'square', 'pill'] as const).map((style) => (
                        <button
                          key={style}
                          onClick={() => setAppearance(prev => ({ ...prev, buttonStyle: style }))}
                          className={`flex-1 py-2 px-4 text-sm font-medium transition-all ${
                            style === 'rounded' ? 'rounded-xl' : style === 'pill' ? 'rounded-full' : 'rounded-md'
                          } ${
                            appearance.buttonStyle === style
                              ? 'bg-orange-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {style.charAt(0).toUpperCase() + style.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Display Options */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-1">Display Options</h2>
                <p className="text-sm text-gray-500 mb-4">Control what's visible on your page</p>

                <div className="space-y-3">
                  {[
                    { key: 'showLogo', label: 'Show Logo' },
                    { key: 'showCoverImage', label: 'Show Cover Image' },
                    { key: 'showOpeningHours', label: 'Show Opening Hours' },
                    { key: 'showRatings', label: 'Show Ratings & Reviews' },
                    { key: 'animationsEnabled', label: 'Enable Animations' },
                  ].map((option) => (
                    <div 
                      key={option.key}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <p className="font-medium text-gray-900">{option.label}</p>
                      <button
                        onClick={() => setAppearance(prev => ({ 
                          ...prev, 
                          [option.key]: !prev[option.key as keyof typeof appearance] 
                        }))}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          appearance[option.key as keyof typeof appearance] ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                          appearance[option.key as keyof typeof appearance] ? 'translate-x-6' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Analytics */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Views', value: analytics.totalViews, icon: EyeIcon, color: 'from-blue-500 to-indigo-600' },
                  { label: 'Unique Visitors', value: analytics.uniqueVisitors, icon: UsersIcon, color: 'from-green-500 to-emerald-600' },
                  { label: 'Link Clicks', value: analytics.linkClicks, icon: LinkIcon, color: 'from-orange-500 to-red-600' },
                  { label: 'QR Scans', value: analytics.qrScans, icon: QRCodeIcon, color: 'from-purple-500 to-pink-600' },
                ].map((stat) => {
                  const IconComponent = stat.icon
                  return (
                    <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                      <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                  )
                })}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Link Performance</h2>
                <div className="text-center py-12 text-gray-400">
                  <ChartIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">Analytics Coming Soon</p>
                  <p className="text-sm">Track clicks, views, and engagement on your DineLink</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Link Modal */}
      {showAddLinkModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add Quick Action Link</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newLink.title}
                  onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Book a Table"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                <input
                  type="url"
                  value={newLink.url}
                  onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(linkIcons).map(([key, IconComponent]) => (
                    <button
                      key={key}
                      onClick={() => setNewLink(prev => ({ ...prev, icon: key }))}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        newLink.icon === key ? 'bg-orange-100 ring-2 ring-orange-500 text-orange-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddLinkModal(false)}
                className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAddUsefulLink}
                disabled={!newLink.title || !newLink.url}
                className="flex-1 py-3 px-4 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DineLink
