// ============================================================================
// DineLinkPublicPage - Public-facing website rendered from DineLink builder
// ============================================================================

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useDineLinkPublic } from '../hooks'
import { generateThemeCSSVariables, loadThemeFonts } from '../utils'
import BentoGrid from './BentoGrid'
import BlockRenderer from './blocks/BlockRenderer'
import type { DineLinkBlock, HeroBlockContent } from '../types'
// Legacy component for fallback
import DineLinkPublicLegacy from '@/pages/public/DineLinkPublic'

// Loading Skeleton
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-gray-100 animate-pulse">
    <div className="max-w-6xl mx-auto p-4">
      {/* Header skeleton */}
      <div className="h-24 bg-gray-200 rounded-xl mb-4" />

      {/* Hero skeleton */}
      <div className="h-64 bg-gray-200 rounded-xl mb-4" />

      {/* Grid skeleton - responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-48 bg-gray-200 rounded-xl sm:col-span-2" />
        <div className="h-48 bg-gray-200 rounded-xl" />
        <div className="h-48 bg-gray-200 rounded-xl" />
        <div className="h-48 bg-gray-200 rounded-xl" />
        <div className="h-48 bg-gray-200 rounded-xl sm:col-span-2" />
        <div className="h-48 bg-gray-200 rounded-xl" />
      </div>
    </div>
  </div>
)

// Error Page
const ErrorPage = ({ message }: { message: string }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div className="text-center max-w-md">
      <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h1>
      <p className="text-gray-600 mb-6">{message}</p>
      <a
        href="/"
        className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
      >
        Go Home
      </a>
    </div>
  </div>
)

// Not Found Page
const NotFoundPage = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div className="text-center max-w-md">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Not Found</h1>
      <p className="text-gray-600 mb-6">
        The restaurant you're looking for doesn't exist or hasn't published their website yet.
      </p>
      <a
        href="/"
        className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
      >
        Go Home
      </a>
    </div>
  </div>
)

export default function DineLinkPublicPage() {
  const { slug } = useParams<{ slug: string }>()

  // State to track if we should fallback to legacy
  const [useLegacy, setUseLegacy] = useState<boolean | null>(null)

  // Fetch website data
  const { website, blocks, theme, restaurant, menuItems, menuCategories, isLoading, error } = useDineLinkPublic({ slug: slug || '' })

  // Generate CSS variables for theming
  const cssVariables = useMemo(() => generateThemeCSSVariables(theme), [theme])

  // Load custom fonts
  useEffect(() => {
    if (theme) {
      loadThemeFonts(theme)
    }
  }, [theme])

  // Update document title and meta
  useEffect(() => {
    if (website) {
      document.title = website.seo_title || website.restaurant_name || 'Restaurant'

      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]')
      if (metaDescription && website.seo_description) {
        metaDescription.setAttribute('content', website.seo_description)
      } else if (website.seo_description) {
        const meta = document.createElement('meta')
        meta.name = 'description'
        meta.content = website.seo_description
        document.head.appendChild(meta)
      }

      // Update favicon
      if (website.favicon_url) {
        const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement
        if (favicon) {
          favicon.href = website.favicon_url
        } else {
          const link = document.createElement('link')
          link.rel = 'icon'
          link.href = website.favicon_url
          document.head.appendChild(link)
        }
      }

      // Add Open Graph meta tags
      const ogTags = [
        { property: 'og:title', content: website.seo_title || website.restaurant_name },
        { property: 'og:description', content: website.seo_description || '' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: window.location.href },
      ]

      // Add OG image if we have a hero block with background image
      const heroBlock = blocks.find(b => b.block_type === 'hero')
      const heroContent = heroBlock?.content as HeroBlockContent | undefined
      if (heroContent?.imageUrl) {
        ogTags.push({ property: 'og:image', content: heroContent.imageUrl })
      }

      ogTags.forEach(({ property, content }) => {
        if (!content) return
        let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement
        if (meta) {
          meta.content = content
        } else {
          meta = document.createElement('meta')
          meta.setAttribute('property', property)
          meta.content = content
          document.head.appendChild(meta)
        }
      })
    }

    // Cleanup function to restore default title
    return () => {
      document.title = 'DineDex'
    }
  }, [website, blocks])

  // Sort blocks by position
  const sortedBlocks = useMemo(() => {
    return [...blocks].sort((a, b) => {
      const rowA = parseInt(a.grid_row.split('/')[0].trim()) || 0
      const rowB = parseInt(b.grid_row.split('/')[0].trim()) || 0
      if (rowA !== rowB) return rowA - rowB

      const colA = parseInt(a.grid_column.split('/')[0].trim()) || 0
      const colB = parseInt(b.grid_column.split('/')[0].trim()) || 0
      return colA - colB
    })
  }, [blocks])

  // Determine if we should use legacy (when no new website exists or any error)
  useEffect(() => {
    if (!isLoading) {
      // If no website found in new system OR any error, fallback to legacy
      // This ensures users always see something instead of an error page
      if (!website || error) {
        setUseLegacy(true)
      } else {
        setUseLegacy(false)
      }
    }
  }, [isLoading, website, error])

  // Loading state
  if (isLoading || useLegacy === null) {
    return <LoadingSkeleton />
  }

  // Fallback to legacy component if no new website exists or any error
  if (useLegacy) {
    return <DineLinkPublicLegacy />
  }

  // Not found state (shouldn't reach here if fallback works)
  if (!website) {
    return <NotFoundPage />
  }

  // Not published
  if (!website.is_published) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h1>
          <p className="text-gray-600">
            {website.restaurant_name || 'This restaurant'} is preparing their website. Check back soon!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen"
      style={{
        ...cssVariables,
        backgroundColor: theme.backgroundColor,
        fontFamily: theme.bodyFont,
      }}
    >
      {/* Main Content - Full width */}
      <main className="w-full">
        <BentoGrid
          blocks={sortedBlocks}
          theme={theme}
          isEditing={false}
          renderBlock={(block: DineLinkBlock) => (
            <BlockRenderer
              block={block}
              theme={theme}
              isEditing={false}
              restaurantSlug={website.slug}
              menuItems={menuItems}
              categories={menuCategories}
            />
          )}
        />
      </main>

      {/* Powered by DineDex Footer */}
      {website.show_branding && (
        <footer
          className="py-6 text-center border-t"
          style={{ borderColor: theme.borderColor }}
        >
          <a
            href="https://dinedex.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm hover:underline transition-colors"
            style={{ color: theme.mutedTextColor }}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            Powered by DineDex
          </a>
        </footer>
      )}
    </div>
  )
}
