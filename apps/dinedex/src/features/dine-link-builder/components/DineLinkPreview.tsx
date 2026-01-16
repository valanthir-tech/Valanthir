// ============================================================================
// DineLinkPreview Component - Live preview of the website
// ============================================================================

import React, { useMemo, useCallback } from 'react'
import type { DineLinkWebsite, DineLinkBlock, ThemeConfig } from '../types'
import { generateThemeCSSVariables } from '../utils'
import BentoGrid from './BentoGrid'
import BlockRenderer from './blocks/BlockRenderer'

interface DineLinkPreviewProps {
  website: DineLinkWebsite
  blocks: DineLinkBlock[]
  theme: ThemeConfig
  selectedBlockId?: string | null
  onBlockSelect?: (blockId: string) => void
  onLayoutChange?: (updates: { id: string; x: number; y: number; w: number; h: number }[]) => void
  isEditing?: boolean
  previewMode?: 'desktop' | 'tablet' | 'mobile'
  menuItems?: any[]
  categories?: any[]
}

// Preview container styles for different devices
const previewContainerStyles = {
  desktop: 'w-full',
  tablet: 'w-full max-w-[768px] mx-auto',
  mobile: 'w-full max-w-[375px] mx-auto',
}

export default function DineLinkPreview({
  website,
  blocks,
  theme,
  selectedBlockId,
  onBlockSelect,
  onLayoutChange,
  isEditing = false,
  previewMode = 'desktop',
  menuItems = [],
  categories = [],
}: DineLinkPreviewProps) {
  // Generate CSS variables for theming
  const cssVariables = useMemo(() => generateThemeCSSVariables(theme), [theme])

  // Container class based on preview mode
  const containerClass = previewContainerStyles[previewMode]

  // Render block function for BentoGrid
  const renderBlock = useCallback(
    (block: DineLinkBlock) => (
      <BlockRenderer
        block={block}
        theme={theme}
        isEditing={isEditing}
        restaurantSlug={website.slug}
        menuItems={menuItems}
      />
    ),
    [theme, isEditing, website.slug, menuItems]
  )

  return (
    <div
      className={`h-full min-h-full transition-all duration-300 scroll-smooth ${containerClass}`}
      style={{
        ...cssVariables as unknown as React.CSSProperties,
        backgroundColor: theme.backgroundColor,
      }}
    >
      {/* SEO Title for preview */}
      {isEditing && website.meta_title && (
        <div className="bg-gray-800 text-white px-4 py-2 text-sm">
          <span className="text-gray-400">Preview: </span>
          {website.meta_title}
        </div>
      )}

      {/* Bento Grid */}
      <BentoGrid
        blocks={blocks}
        theme={theme}
        isEditing={isEditing}
        selectedBlockId={selectedBlockId}
        onBlockClick={onBlockSelect}
        renderBlock={renderBlock}
        previewMode={previewMode}
      />

      {/* Empty state */}
      {blocks.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[500px] text-center p-8">
          {/* Animated Icon Container */}
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-100 to-orange-100 flex items-center justify-center shadow-lg">
              <svg className="w-10 h-10 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                />
              </svg>
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-400 rounded-full animate-pulse" />
            <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-emerald-300 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-3">
            Start Building Your Website
          </h3>
          <p className="text-gray-500 max-w-md mb-6 leading-relaxed">
            Add blocks from the sidebar to create your restaurant's website.
            Drag, resize, and customize each block to make it uniquely yours.
          </p>

          {/* Quick Tip */}
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-lg text-sm">
            <svg className="w-5 h-5 text-amber-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <span className="text-amber-700">
              <strong>Pro tip:</strong> Start with a Hero block for the best first impression!
            </span>
          </div>
        </div>
      )}

      {/* Branding footer (if enabled) */}
      {website.show_branding && (
        <div className="py-4 text-center border-t" style={{ borderColor: theme.borderColor }}>
          <a
            href="https://dinedex.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm hover:underline"
            style={{ color: theme.mutedTextColor }}
          >
            Powered by DineDex
          </a>
        </div>
      )}
    </div>
  )
}
