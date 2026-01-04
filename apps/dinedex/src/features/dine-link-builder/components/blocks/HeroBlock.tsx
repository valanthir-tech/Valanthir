// ============================================================================
// HeroBlock Component
// ============================================================================

import React from 'react'
import type { HeroBlockContent, ThemeConfig } from '../../types'

interface HeroBlockProps {
  content: HeroBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

export default function HeroBlock({ content, theme, isEditing }: HeroBlockProps) {
  const positionMap = {
    top: 'items-start pt-8',
    center: 'items-center',
    bottom: 'items-end pb-8',
  }

  const position = positionMap[content.textPosition || 'center']
  const overlayOpacity = (content.overlayOpacity || 40) / 100

  return (
    <div className="relative w-full h-full min-h-[200px] overflow-hidden rounded-lg">
      {/* Background Image */}
      {content.imageUrl ? (
        <img
          src={content.imageUrl}
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div 
          className="absolute inset-0 w-full h-full"
          style={{ 
            background: `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.secondaryColor} 100%)` 
          }}
        />
      )}

      {/* Overlay */}
      <div 
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
      />

      {/* Content */}
      <div className={`relative z-10 flex flex-col ${position} justify-center h-full px-6 text-center`}>
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white drop-shadow-lg">
          {content.tagline || 'Welcome to our restaurant'}
        </h2>

        {/* CTA Button */}
        {content.ctaText && (
          <a
            href={content.ctaLink || '#'}
            className="mt-4 px-6 py-3 rounded-full font-semibold text-white transition-all hover:scale-105"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {content.ctaText}
          </a>
        )}
      </div>

      {/* Edit overlay */}
      {isEditing && !content.imageUrl && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <div className="text-white text-sm">Click to add hero image</div>
        </div>
      )}
    </div>
  )
}
