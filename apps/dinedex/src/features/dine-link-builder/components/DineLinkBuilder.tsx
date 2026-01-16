// ============================================================================
// DineLinkBuilder - Main Admin Page for Website Builder
// ============================================================================

import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDineLinkBuilder } from '../hooks'
import { BLOCK_TYPE_META, THEME_PRESETS } from '../constants'
import type { BlockType, DineLinkBlock, BlockContent } from '../types'
import DineLinkPreview from './DineLinkPreview'
import ThemeCustomizer from './ThemeCustomizer'
import BlockEditor from './BlockEditor'
import WebsiteCreationWizard from './WebsiteCreationWizard'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { toast } from '@/lib/toast'
import {
  Sparkles,
  Image as ImageIcon,
  Clock,
  Phone,
  MapPin,
  Menu,
  Info,
  Images,
  Share2,
  ShoppingCart,
  Calendar,
  Star,
  Tag,
  Play,
  Code,
  Palette,
} from 'lucide-react'

// Icon Mapping
const ICON_MAP: Record<string, React.ElementType> = {
  sparkles: Sparkles,
  photo: ImageIcon,
  clock: Clock,
  phone: Phone,
  'map-pin': MapPin,
  menu: Menu,
  'info-circle': Info,
  image: Images,
  share: Share2,
  'shopping-cart': ShoppingCart,
  calendar: Calendar,
  star: Star,
  tag: Tag,
  play: Play,
  code: Code,
}

// Icons
const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const SaveIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
  </svg>
)

const EyeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
)

const GlobeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
  </svg>
)

const DesktopIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const TabletIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
)

const MobileIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
)

const UndoIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
  </svg>
)

// Block Type Button
const BlockTypeButton = ({
  type,
  onClick,
  disabled,
}: {
  type: BlockType
  onClick: () => void
  disabled?: boolean
}) => {
  const meta = BLOCK_TYPE_META[type]
  if (!meta) return null

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-3 w-full p-3 rounded-lg text-left transition-all ${disabled
        ? 'opacity-50 cursor-not-allowed bg-gray-50'
        : 'hover:bg-gray-100 active:bg-gray-200'
        }`}
    >
      <span className="text-gray-600">
        {(() => {
          const Icon = ICON_MAP[meta.icon]
          return Icon ? <Icon className="w-5 h-5" /> : null
        })()}
      </span>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 text-sm">{meta.label}</div>
        <div className="text-xs text-gray-500 truncate">{meta.description}</div>
      </div>
    </button>
  )
}

// Sidebar Section
const SidebarSection = ({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-3 text-left"
      >
        <span className="font-medium text-gray-700">{title}</span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <div className="px-4 pb-4">{children}</div>}
    </div>
  )
}

// Preview Mode Selector
const PreviewModeSelector = ({
  mode,
  onChange,
}: {
  mode: 'desktop' | 'tablet' | 'mobile'
  onChange: (mode: 'desktop' | 'tablet' | 'mobile') => void
}) => {
  const modes = [
    { id: 'desktop', icon: <DesktopIcon />, label: 'Desktop' },
    { id: 'tablet', icon: <TabletIcon />, label: 'Tablet' },
    { id: 'mobile', icon: <MobileIcon />, label: 'Mobile' },
  ] as const

  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-1">
      {modes.map((m) => (
        <button
          key={m.id}
          onClick={() => onChange(m.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${mode === m.id
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
            }`}
          title={m.label}
        >
          {m.icon}
          <span className="hidden md:inline">{m.label}</span>
        </button>
      ))}
    </div>
  )
}

// Component Props
interface DineLinkBuilderProps {
  /** Restaurant ID - if not provided, will be read from URL query params */
  restaurantId?: string
}

export default function DineLinkBuilder({ restaurantId: propRestaurantId }: DineLinkBuilderProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = propRestaurantId || searchParams.get('restaurant') || ''
  const { currentRestaurant } = useSupabaseAuth()

  // Builder state from hook
  const {
    website,
    blocks,
    theme,
    selectedBlockId,
    hasUnsavedChanges,
    isLoading,
    error,
    createWebsite,
    updateWebsite,
    updateTheme,
    addBlock,
    updateBlock,
    deleteBlock,
    selectBlock,
    saveChanges,
    discardChanges,
    publishWebsite,
    unpublishWebsite,
    initializeWithStarterBlocks,
    updateBlocksLayout,
  } = useDineLinkBuilder({ restaurantId })

  // Local UI state
  const [sidebarTab, setSidebarTab] = useState<'blocks' | 'settings'>('blocks')
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [showThemeCustomizer, setShowThemeCustomizer] = useState(false)
  const [showBlockEditor, setShowBlockEditor] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [showWizard, setShowWizard] = useState(false)

  // Selected block for editing
  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  // Handle initial website creation
  const handleWebsiteCreation = useCallback(async (slug: string) => {
    try {
      const newWebsite = await createWebsite(slug)
      if (newWebsite) {
        // Initialize with starter blocks
        await initializeWithStarterBlocks()
        setShowWizard(false)
        toast.success('Website created successfully! 🎉')
      }
    } catch (error) {
      console.error('Error creating website:', error)
      toast.error('Failed to create website. Please try again.')
      throw error
    }
  }, [createWebsite, initializeWithStarterBlocks])

  // Open block editor when a block is selected
  useEffect(() => {
    if (selectedBlockId) {
      setShowBlockEditor(true)
    }
  }, [selectedBlockId])

  // Handle adding a new block
  const handleAddBlock = useCallback(
    async (type: BlockType) => {
      try {
        const block = await addBlock(type)
        if (block) {
          const blockName = BLOCK_TYPE_META[type]?.label || 'Block'
          toast.success(`${blockName} added`)
        }
      } catch (error) {
        console.error('Error adding block:', error)
        toast.error('Failed to add block')
      }
    },
    [addBlock]
  )

  // Handle saving block content
  const handleSaveBlock = useCallback(
    (blockId: string, content: BlockContent | Record<string, unknown>) => {
      updateBlock(blockId, { content: content as BlockContent })
    },
    [updateBlock]
  )

  // Handle deleting a block
  const handleDeleteBlock = useCallback(
    (blockId: string) => {
      const block = blocks.find(b => b.id === blockId)
      const blockName = block ? BLOCK_TYPE_META[block.block_type]?.label : 'block'

      if (confirm(`Are you sure you want to delete this ${blockName}? This action cannot be undone.`)) {
        deleteBlock(blockId)
        setShowBlockEditor(false)
        selectBlock(null)
        toast.success(`${blockName} deleted`)
      }
    },
    [blocks, deleteBlock, selectBlock]
  )

  // Handle save all changes
  const handleSave = useCallback(async () => {
    setIsSaving(true)
    try {
      await saveChanges()
      toast.success('Changes saved successfully! ✓')
    } catch (error) {
      console.error('Error saving:', error)
      toast.error('Failed to save changes')
    } finally {
      setIsSaving(false)
    }
  }, [saveChanges])

  // Handle publish/unpublish
  const handlePublishToggle = useCallback(async () => {
    if (!website?.is_published && hasUnsavedChanges) {
      toast.warning('Please save your changes before publishing')
      return
    }

    setIsPublishing(true)
    try {
      if (website?.is_published) {
        if (confirm('Are you sure you want to unpublish your website? It will no longer be accessible to the public.')) {
          await unpublishWebsite()
          toast.success('Website unpublished')
        }
      } else {
        await publishWebsite()
        toast.success('Website published! 🎉 Your site is now live!')
      }
    } catch (error) {
      console.error('Error toggling publish:', error)
      toast.error('Failed to update publish status')
    } finally {
      setIsPublishing(false)
    }
  }, [website?.is_published, hasUnsavedChanges, publishWebsite, unpublishWebsite])

  // Preview URL
  const previewUrl = website?.slug
    ? `${window.location.origin}/r/${website.slug}`
    : null

  // Check if block type can be added (some have max = 1)
  const canAddBlock = useCallback(
    (type: BlockType) => {
      const meta = BLOCK_TYPE_META[type]
      if (!meta) return false
      if (meta.maxInstances === 1) {
        return !blocks.some((b) => b.block_type === type)
      }
      return true
    },
    [blocks]
  )

  // Block categories
  const blockCategories = [
    {
      title: 'Essential',
      types: ['logo', 'hero', 'hours', 'contact'] as BlockType[], // 'map' disabled
    },
    {
      title: 'Content',
      types: ['menu', 'about', 'gallery', 'specials', 'testimonials'] as BlockType[],
    },
    {
      title: 'Actions',
      types: ['order', 'reservation', 'social'] as BlockType[],
    },
    {
      title: 'Media & Custom',
      types: ['video', 'custom'] as BlockType[],
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading website builder...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Builder</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // Show wizard if no website exists
  if (!isLoading && !website && !showWizard) {
    return (
      <WebsiteCreationWizard
        restaurantId={restaurantId}
        restaurantName={currentRestaurant?.name}
        restaurantSlug={currentRestaurant?.slug}
        restaurantLogo={currentRestaurant?.logo_url || undefined}
        onComplete={handleWebsiteCreation}
        onCancel={() => navigate(-1)}
      />
    )
  }

  if (showWizard) {
    return (
      <WebsiteCreationWizard
        restaurantId={restaurantId}
        restaurantName={currentRestaurant?.name}
        restaurantSlug={currentRestaurant?.slug}
        restaurantLogo={currentRestaurant?.logo_url || undefined}
        onComplete={handleWebsiteCreation}
        onCancel={() => setShowWizard(false)}
      />
    )
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ChevronLeftIcon />
            <span>Back</span>
          </button>
          <h1 className="font-semibold text-gray-900">Website Builder</h1>
        </div>

        {/* Sidebar Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setSidebarTab('blocks')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${sidebarTab === 'blocks'
              ? 'text-green-600 border-b-2 border-green-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            Blocks
          </button>
          <button
            onClick={() => setSidebarTab('settings')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${sidebarTab === 'settings'
              ? 'text-green-600 border-b-2 border-green-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            Settings
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto">
          {sidebarTab === 'blocks' && (
            <>
              {blockCategories.map((category) => (
                <SidebarSection key={category.title} title={category.title}>
                  <div className="space-y-1">
                    {category.types.map((type) => (
                      <BlockTypeButton
                        key={type}
                        type={type}
                        onClick={() => handleAddBlock(type)}
                        disabled={!canAddBlock(type)}
                      />
                    ))}
                  </div>
                </SidebarSection>
              ))}
            </>
          )}

          {sidebarTab === 'settings' && (
            <>
              {/* Website Settings */}
              <SidebarSection title="General">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Website Name
                    </label>
                    <input
                      type="text"
                      value={website?.restaurant_name || ''}
                      onChange={(e) => updateWebsite({ restaurant_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Your Restaurant Name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL Slug
                    </label>
                    <div className="flex items-center">
                      <span className="text-gray-400 text-sm mr-1">/r/</span>
                      <input
                        type="text"
                        value={website?.slug || ''}
                        onChange={(e) => updateWebsite({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="your-restaurant"
                      />
                    </div>
                  </div>
                </div>
              </SidebarSection>

              {/* SEO Settings */}
              <SidebarSection title="SEO">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={website?.seo_title || ''}
                      onChange={(e) => updateWebsite({ seo_title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Restaurant Name | Location"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meta Description
                    </label>
                    <textarea
                      value={website?.seo_description || ''}
                      onChange={(e) => updateWebsite({ seo_description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                      placeholder="Brief description for search engines..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Favicon URL
                    </label>
                    <input
                      type="url"
                      value={website?.favicon_url || ''}
                      onChange={(e) => updateWebsite({ favicon_url: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="https://example.com/favicon.ico"
                    />
                  </div>
                </div>
              </SidebarSection>

              {/* Theme Button */}
              <SidebarSection title="Appearance">
                <button
                  onClick={() => setShowThemeCustomizer(true)}
                  className="flex items-center gap-3 w-full p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
                >
                  <Palette className="w-5 h-5 text-gray-600" />
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">Customize Theme</div>
                    <div className="text-xs text-gray-500">Colors, fonts, layout</div>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.secondaryColor }} />
                  </div>
                </button>
              </SidebarSection>

              {/* Branding */}
              <SidebarSection title="Branding">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Show "Powered by DineDex"</span>
                  <button
                    role="switch"
                    aria-checked={website?.show_branding}
                    onClick={() => updateWebsite({ show_branding: !website?.show_branding })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${website?.show_branding ? 'bg-green-600' : 'bg-gray-200'
                      }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${website?.show_branding ? 'translate-x-6' : 'translate-x-1'
                        }`}
                    />
                  </button>
                </label>
              </SidebarSection>
            </>
          )}
        </div>

        {/* Sidebar Footer - Save/Discard */}
        {hasUnsavedChanges && (
          <div className="p-4 border-t bg-yellow-50">
            <p className="text-sm text-yellow-800 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              Unsaved changes
            </p>
            <div className="flex gap-2">
              <button
                onClick={discardChanges}
                className="flex-1 px-3 py-2 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 text-sm flex items-center justify-center gap-1"
              >
                <UndoIcon />
                Discard
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm flex items-center justify-center gap-1 disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <SaveIcon />
                )}
                Save
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Toolbar */}
        <header className="flex items-center justify-between px-4 py-2.5 bg-white/95 backdrop-blur-sm border-b border-gray-200/80 shadow-sm">
          {/* Preview Mode Selector */}
          <PreviewModeSelector mode={previewMode} onChange={setPreviewMode} />

          {/* Center - Website URL */}
          {previewUrl && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-full shadow-sm">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-gray-600 font-medium hidden md:inline">{previewUrl}</span>
              <span className="text-sm text-gray-600 font-medium md:hidden">Preview URL</span>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-200 rounded-full text-green-600 hover:text-green-700 hover:bg-green-50 transition-colors text-xs font-medium"
              >
                <EyeIcon />
                <span className="hidden sm:inline">View</span>
              </a>
            </div>
          )}

          {/* Right - Publish Button */}
          <div className="flex items-center gap-3">
            {website?.is_published && (
              <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live
              </span>
            )}
            <button
              onClick={handlePublishToggle}
              disabled={isPublishing || hasUnsavedChanges}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 shadow-sm ${website?.is_published
                ? 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 hover:from-gray-200 hover:to-gray-300 border border-gray-300'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-green-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isPublishing ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <GlobeIcon />
              )}
              {website?.is_published ? 'Unpublish' : 'Publish'}
            </button>
          </div>
        </header>

        {/* Preview Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #d1d5db 1px, transparent 0)', backgroundSize: '24px 24px' }}>
          {/* Preview Container */}
          <div className="flex-1 overflow-auto p-3 md:p-4 lg:p-6">
            <div
              className={`mx-auto h-full transition-all duration-500 ease-out ${previewMode === 'tablet' ? 'max-w-[768px]' : previewMode === 'mobile' ? 'max-w-[375px]' : 'w-full'
                }`}
              style={{
                minHeight: previewMode === 'mobile' ? '667px' : previewMode === 'tablet' ? '600px' : 'auto',
              }}
            >
              {/* Browser Frame */}
              <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200/80 h-full flex flex-col" style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)' }}>
                {/* Browser Top Bar */}
                <div className="bg-gradient-to-b from-gray-50 to-gray-100 border-b border-gray-200 px-3 py-2 flex items-center gap-3 shrink-0">
                  {/* Window Controls */}
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-red-400 hover:bg-red-500 transition-colors cursor-pointer" />
                    <span className="w-3 h-3 rounded-full bg-yellow-400 hover:bg-yellow-500 transition-colors cursor-pointer" />
                    <span className="w-3 h-3 rounded-full bg-green-400 hover:bg-green-500 transition-colors cursor-pointer" />
                  </div>

                  {/* URL Bar */}
                  <div className="flex-1 flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
                    <svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-xs text-gray-500 truncate flex-1 font-medium">
                      {previewUrl || 'dinedex.com/r/your-restaurant'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Refresh">
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Device Indicator */}
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 shrink-0">
                    {previewMode === 'desktop' && <DesktopIcon />}
                    {previewMode === 'tablet' && <TabletIcon />}
                    {previewMode === 'mobile' && <MobileIcon />}
                    <span className="hidden sm:inline capitalize">{previewMode}</span>
                  </div>
                </div>

                {/* Preview Content */}
                <div className="flex-1 overflow-auto bg-white" style={{ minHeight: previewMode === 'mobile' ? '600px' : '500px' }}>
                  {website && (
                    <DineLinkPreview
                      website={website}
                      blocks={blocks}
                      theme={theme}
                      selectedBlockId={selectedBlockId}
                      onBlockSelect={selectBlock}
                      onLayoutChange={updateBlocksLayout}
                      isEditing={true}
                      previewMode={previewMode}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Theme Customizer Panel */}
      <ThemeCustomizer
        theme={theme}
        onThemeChange={updateTheme}
        isOpen={showThemeCustomizer}
        onClose={() => setShowThemeCustomizer(false)}
      />

      {/* Block Editor Panel */}
      <BlockEditor
        block={selectedBlock}
        theme={theme}
        isOpen={showBlockEditor && !!selectedBlock}
        onClose={() => {
          setShowBlockEditor(false)
          selectBlock(null)
        }}
        onSave={handleSaveBlock}
        onDelete={handleDeleteBlock}
      />
    </div>
  )
}
