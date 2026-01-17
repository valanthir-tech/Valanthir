// ============================================================================
// AboutBlock Component
// ============================================================================

import React from 'react'
import DOMPurify from 'dompurify'
import type { AboutBlockContent, ThemeConfig } from '../../types'

interface AboutBlockProps {
  content: AboutBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

export default function AboutBlock({ content, theme, isEditing }: AboutBlockProps) {
  const imagePositionClasses = {
    top: 'flex-col',
    left: 'flex-row',
    right: 'flex-row-reverse',
    background: 'relative',
  }

  const position = content.imagePosition || 'top'
  const layoutClass = imagePositionClasses[position]

  // Render background image layout
  if (position === 'background' && content.imageUrl) {
    return (
      <div className="relative w-full h-full min-h-[200px] rounded-lg overflow-hidden">
        {/* Background Image */}
        <img
          src={content.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50" />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-center p-6 text-white">
          <h3 className="font-bold text-xl mb-3">
            {content.title || 'About Us'}
          </h3>
          <div
            className="text-sm opacity-90"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content.content || '') }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className={`flex ${layoutClass} gap-4 h-full`}>
      {/* Image */}
      {content.imageUrl && (
        <div className={`${position === 'top' ? 'w-full h-32' : 'w-1/3 min-h-full'
          } flex-shrink-0`}>
          <img
            src={content.imageUrl}
            alt=""
            className="w-full h-full object-cover rounded-lg"
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 flex flex-col">
        {/* Title */}
        <h3
          className="font-semibold text-lg mb-3"
          style={{
            color: theme.textColor,
            fontFamily: theme.headingFont
              ? `'${theme.headingFont}', serif`
              : 'inherit'
          }}
        >
          {content.title || 'About Us'}
        </h3>

        {/* Text Content */}
        {content.content ? (
          <div
            className="text-sm leading-relaxed prose prose-sm max-w-none"
            style={{ color: theme.textColor }}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content.content) }}
          />
        ) : (
          <p
            className="text-sm"
            style={{ color: theme.mutedTextColor }}
          >
            {isEditing
              ? 'Click to add your story...'
              : 'No description available.'
            }
          </p>
        )}
      </div>
    </div>
  )
}
