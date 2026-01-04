// ============================================================================
// SpecialsBlock Component
// ============================================================================

import React, { useState, useEffect } from 'react'
import type { SpecialsBlockContent, ThemeConfig } from '../../types'

interface SpecialsBlockProps {
  content: SpecialsBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

// Fire/Hot Icon for specials
const FireIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 23c-3.866 0-7-3.134-7-7 0-2.551 1.324-4.773 3.322-6.077.32-.209.708-.077.84.282.113.306.003.65-.27.84C7.186 12.357 6 14.05 6 16c0 3.314 2.686 6 6 6s6-2.686 6-6c0-1.95-1.186-3.643-2.892-4.955-.273-.19-.383-.534-.27-.84.132-.359.52-.491.84-.282C17.676 11.227 19 13.449 19 16c0 3.866-3.134 7-7 7zm-1-12c0 2.762 2.238 5 5 5-.553-1.106-1-2.5-1-4 0-3-1.5-5-4-7 0 2.761-1.791 5.047-3 6-.447.353-.5 1-.5 1.5 0 .828.672 1.5 1.5 1.5s1.5-.672 1.5-1.5c0-.276.224-.5.5-.5z"/>
  </svg>
)

// Tag Icon for special offers
const TagIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
  </svg>
)

// Clock Icon
const ClockIcon = ({ className = "w-4 h-4", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

// Featured Layout - Single big special
const FeaturedLayout = ({ 
  specials, 
  theme,
  showBadge 
}: { 
  specials: SpecialsBlockContent['specials']
  theme: ThemeConfig
  showBadge: boolean
}) => {
  const featured = specials[0]
  if (!featured) return null

  return (
    <div 
      className="relative rounded-xl overflow-hidden h-full"
      style={{ minHeight: '200px' }}
    >
      {/* Background Image */}
      {featured.image ? (
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${featured.image})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        </div>
      ) : (
        <div 
          className="absolute inset-0"
          style={{ backgroundColor: theme.primaryColor + '20' }}
        />
      )}

      {/* Content */}
      <div className="relative h-full flex flex-col justify-end p-6">
        {/* Badge */}
        {showBadge && featured.badge && (
          <span 
            className="absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold text-white flex items-center gap-1"
            style={{ backgroundColor: theme.secondaryColor }}
          >
            <FireIcon className="w-4 h-4" />
            {featured.badge}
          </span>
        )}

        <h3 
          className="font-bold text-2xl mb-2"
          style={{ color: featured.image ? '#ffffff' : theme.textColor }}
        >
          {featured.name}
        </h3>
        
        {featured.description && (
          <p 
            className="text-sm mb-3"
            style={{ color: featured.image ? 'rgba(255,255,255,0.8)' : theme.mutedTextColor }}
          >
            {featured.description}
          </p>
        )}

        <div className="flex items-center gap-4">
          {featured.originalPrice && (
            <span 
              className="text-lg line-through"
              style={{ color: featured.image ? 'rgba(255,255,255,0.5)' : theme.mutedTextColor }}
            >
              ${featured.originalPrice.toFixed(2)}
            </span>
          )}
          {featured.price && (
            <span 
              className="text-2xl font-bold"
              style={{ color: featured.image ? '#ffffff' : theme.primaryColor }}
            >
              ${featured.price.toFixed(2)}
            </span>
          )}
          {featured.validUntil && (
            <span 
              className="flex items-center gap-1 text-sm ml-auto"
              style={{ color: featured.image ? 'rgba(255,255,255,0.7)' : theme.mutedTextColor }}
            >
              <ClockIcon className="w-4 h-4" />
              Until {featured.validUntil}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// Grid Layout - Multiple specials in cards
const GridLayout = ({ 
  specials, 
  theme,
  showBadge 
}: { 
  specials: SpecialsBlockContent['specials']
  theme: ThemeConfig
  showBadge: boolean
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {specials.map((special, index) => (
      <div 
        key={index}
        className="rounded-xl overflow-hidden"
        style={{ 
          backgroundColor: theme.cardColor,
          boxShadow: `0 2px 8px ${theme.shadowColor}15`
        }}
      >
        {/* Image */}
        {special.image && (
          <div className="relative h-32">
            <img 
              src={special.image} 
              alt={special.name}
              className="w-full h-full object-cover"
            />
            {showBadge && special.badge && (
              <span 
                className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: theme.secondaryColor }}
              >
                {special.badge}
              </span>
            )}
          </div>
        )}

        {/* Content */}
        <div className="p-4">
          {!special.image && showBadge && special.badge && (
            <span 
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white mb-2"
              style={{ backgroundColor: theme.secondaryColor }}
            >
              <TagIcon className="w-3 h-3" />
              {special.badge}
            </span>
          )}
          
          <h4 
            className="font-semibold text-lg"
            style={{ color: theme.textColor }}
          >
            {special.name}
          </h4>
          
          {special.description && (
            <p 
              className="text-sm mt-1 line-clamp-2"
              style={{ color: theme.mutedTextColor }}
            >
              {special.description}
            </p>
          )}

          <div className="flex items-center gap-2 mt-3">
            {special.originalPrice && (
              <span 
                className="text-sm line-through"
                style={{ color: theme.mutedTextColor }}
              >
                ${special.originalPrice.toFixed(2)}
              </span>
            )}
            {special.price && (
              <span 
                className="text-lg font-bold"
                style={{ color: theme.primaryColor }}
              >
                ${special.price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    ))}
  </div>
)

// List Layout - Compact list view
const ListLayout = ({ 
  specials, 
  theme,
  showBadge 
}: { 
  specials: SpecialsBlockContent['specials']
  theme: ThemeConfig
  showBadge: boolean
}) => (
  <div className="space-y-3">
    {specials.map((special, index) => (
      <div 
        key={index}
        className="flex items-center gap-4 p-3 rounded-lg"
        style={{ backgroundColor: theme.backgroundColor + '80' }}
      >
        {/* Thumbnail */}
        {special.image && (
          <img 
            src={special.image} 
            alt={special.name}
            className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
          />
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 
              className="font-semibold truncate"
              style={{ color: theme.textColor }}
            >
              {special.name}
            </h4>
            {showBadge && special.badge && (
              <span 
                className="px-2 py-0.5 rounded text-xs font-medium text-white flex-shrink-0"
                style={{ backgroundColor: theme.secondaryColor }}
              >
                {special.badge}
              </span>
            )}
          </div>
          {special.description && (
            <p 
              className="text-sm truncate"
              style={{ color: theme.mutedTextColor }}
            >
              {special.description}
            </p>
          )}
        </div>

        {/* Price */}
        <div className="text-right flex-shrink-0">
          {special.originalPrice && (
            <div 
              className="text-xs line-through"
              style={{ color: theme.mutedTextColor }}
            >
              ${special.originalPrice.toFixed(2)}
            </div>
          )}
          {special.price && (
            <div 
              className="font-bold"
              style={{ color: theme.primaryColor }}
            >
              ${special.price.toFixed(2)}
            </div>
          )}
        </div>
      </div>
    ))}
  </div>
)

// Carousel Layout with auto-rotate
const CarouselLayout = ({ 
  specials, 
  theme,
  showBadge 
}: { 
  specials: SpecialsBlockContent['specials']
  theme: ThemeConfig
  showBadge: boolean
}) => {
  const [activeIndex, setActiveIndex] = useState(0)

  // Auto-rotate
  useEffect(() => {
    if (specials.length <= 1) return
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % specials.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [specials.length])

  const special = specials[activeIndex]
  if (!special) return null

  return (
    <div className="h-full flex flex-col">
      {/* Main Content */}
      <div 
        className="flex-1 rounded-xl overflow-hidden relative"
        style={{ minHeight: '180px' }}
      >
        {special.image ? (
          <>
            <img 
              src={special.image} 
              alt={special.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          </>
        ) : (
          <div 
            className="w-full h-full"
            style={{ backgroundColor: theme.primaryColor + '20' }}
          />
        )}

        {/* Badge */}
        {showBadge && special.badge && (
          <span 
            className="absolute top-3 right-3 px-3 py-1 rounded-full text-sm font-semibold text-white"
            style={{ backgroundColor: theme.secondaryColor }}
          >
            {special.badge}
          </span>
        )}

        {/* Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h4 
            className="font-bold text-xl"
            style={{ color: special.image ? '#ffffff' : theme.textColor }}
          >
            {special.name}
          </h4>
          <div className="flex items-center gap-3 mt-1">
            {special.originalPrice && (
              <span 
                className="line-through"
                style={{ color: special.image ? 'rgba(255,255,255,0.6)' : theme.mutedTextColor }}
              >
                ${special.originalPrice.toFixed(2)}
              </span>
            )}
            {special.price && (
              <span 
                className="text-xl font-bold"
                style={{ color: special.image ? '#ffffff' : theme.primaryColor }}
              >
                ${special.price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Dots */}
      {specials.length > 1 && (
        <div className="flex justify-center gap-2 mt-3">
          {specials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className="w-2 h-2 rounded-full transition-all"
              style={{ 
                backgroundColor: index === activeIndex ? theme.primaryColor : theme.mutedTextColor + '40'
              }}
              aria-label={`View special ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function SpecialsBlock({ 
  content, 
  theme, 
  isEditing 
}: SpecialsBlockProps) {
  const layout = content.layout || 'grid'
  const showBadge = content.showBadge !== false

  // Filter valid specials
  const validSpecials = content.specials.filter(s => s.name)

  if (validSpecials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <TagIcon 
          className="w-12 h-12 mb-4"
          style={{ color: theme.mutedTextColor }}
        />
        <p style={{ color: theme.mutedTextColor }}>
          No specials added yet
        </p>
      </div>
    )
  }

  return (
    <div className="h-full p-4 overflow-auto">
      {/* Section Title */}
      {content.sectionTitle && (
        <h3 
          className="font-bold text-xl mb-4 flex items-center gap-2"
          style={{ color: theme.textColor }}
        >
          <FireIcon className="w-6 h-6" style={{ color: theme.secondaryColor }} />
          {content.sectionTitle}
        </h3>
      )}

      {/* Render based on layout */}
      {layout === 'featured' && (
        <FeaturedLayout specials={validSpecials} theme={theme} showBadge={showBadge} />
      )}
      {layout === 'grid' && (
        <GridLayout specials={validSpecials} theme={theme} showBadge={showBadge} />
      )}
      {layout === 'list' && (
        <ListLayout specials={validSpecials} theme={theme} showBadge={showBadge} />
      )}
      {layout === 'carousel' && (
        <CarouselLayout specials={validSpecials} theme={theme} showBadge={showBadge} />
      )}
    </div>
  )
}
