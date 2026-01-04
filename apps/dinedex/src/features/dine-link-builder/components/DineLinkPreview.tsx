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
  isEditing?: boolean
  previewMode?: 'desktop' | 'tablet' | 'mobile'
  menuItems?: any[]
  categories?: any[]
}

// Preview container styles for different devices
const previewContainerStyles = {
  desktop: 'w-full',
  tablet: 'w-[768px] mx-auto',
  mobile: 'w-[375px] mx-auto',
}

export default function DineLinkPreview({
  website,
  blocks,
  theme,
  selectedBlockId,
  onBlockSelect,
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
      className={`min-h-full transition-all duration-300 ${containerClass}`}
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
      />

      {/* Empty state */}
      {blocks.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No blocks yet</h3>
          <p className="text-gray-500 max-w-sm">
            Start building your website by adding blocks from the sidebar.
          </p>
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
