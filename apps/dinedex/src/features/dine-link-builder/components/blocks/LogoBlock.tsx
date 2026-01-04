// ============================================================================
// LogoBlock Component
// ============================================================================

import React from 'react'
import type { LogoBlockContent, ThemeConfig } from '../../types'

interface LogoBlockProps {
  content: LogoBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

export default function LogoBlock({ content, theme, isEditing }: LogoBlockProps) {
  const sizeMap = {
    sm: { logo: 'w-16 h-16', text: 'text-lg' },
    md: { logo: 'w-24 h-24', text: 'text-xl' },
    lg: { logo: 'w-32 h-32', text: 'text-2xl' },
  }

  const alignmentMap = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  }

  const size = sizeMap[content.logoSize || 'md']
  const alignment = alignmentMap[content.alignment || 'center']

  return (
    <div className={`flex flex-col ${alignment} justify-center h-full gap-3`}>
      {/* Logo */}
      {content.logoUrl ? (
        <img
          src={content.logoUrl}
          alt={content.restaurantName}
          className={`${size.logo} object-contain rounded-lg`}
        />
      ) : (
        <div 
          className={`${size.logo} rounded-lg flex items-center justify-center`}
          style={{ backgroundColor: theme.primaryColor + '20' }}
        >
          <span 
            className="text-3xl font-bold"
            style={{ color: theme.primaryColor }}
          >
            {content.restaurantName?.charAt(0) || 'R'}
          </span>
        </div>
      )}

      {/* Restaurant Name */}
      {content.showName && (
        <h1 
          className={`${size.text} font-bold`}
          style={{ 
            color: theme.textColor,
            fontFamily: theme.headingFont 
              ? `'${theme.headingFont}', serif` 
              : 'inherit'
          }}
        >
          {content.restaurantName || 'Restaurant Name'}
        </h1>
      )}
    </div>
  )
}
