// ============================================================================
// ReservationBlock Component
// ============================================================================

import React from 'react'
import type { ReservationBlockContent, ThemeConfig } from '../../types'

interface ReservationBlockProps {
  content: ReservationBlockContent
  theme: ThemeConfig
  restaurantSlug?: string
  isEditing?: boolean
}

// Calendar Icon
const CalendarIcon = ({ className = "w-6 h-6", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const PhoneIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

export default function ReservationBlock({ 
  content, 
  theme, 
  restaurantSlug,
  isEditing 
}: ReservationBlockProps) {
  // Button style classes
  const buttonStyleClasses = {
    primary: `text-white`,
    secondary: `bg-transparent border-2`,
    outline: `bg-transparent border`,
  }

  const buttonStyle = buttonStyleClasses[content.buttonStyle || 'primary']

  // Generate reservation link
  const getReservationLink = () => {
    if (content.linkType === 'phone' && content.phoneNumber) {
      return `tel:${content.phoneNumber}`
    }
    
    if (content.linkType === 'external' && content.externalUrl) {
      return content.externalUrl.startsWith('http') 
        ? content.externalUrl 
        : `https://${content.externalUrl}`
    }
    
    // Internal link to reservation page
    if (restaurantSlug) {
      return `/dinedex/customer/book?restaurant=${restaurantSlug}`
    }
    
    return '#'
  }

  const isPhone = content.linkType === 'phone'

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      {/* Icon */}
      <div 
        className="p-4 rounded-full mb-4"
        style={{ backgroundColor: theme.secondaryColor + '20' }}
      >
        {isPhone ? (
          <PhoneIcon 
            className="w-8 h-8" 
            style={{ color: theme.secondaryColor }}
          />
        ) : (
          <CalendarIcon 
            className="w-8 h-8" 
            style={{ color: theme.secondaryColor }}
          />
        )}
      </div>

      {/* Title */}
      <h3 
        className="font-bold text-xl mb-2"
        style={{ color: theme.textColor }}
      >
        {content.title || 'Book a Table'}
      </h3>

      {/* Subtitle */}
      {content.subtitle && (
        <p 
          className="text-sm mb-4"
          style={{ color: theme.mutedTextColor }}
        >
          {content.subtitle}
        </p>
      )}

      {/* Show phone number if phone type */}
      {isPhone && content.phoneNumber && (
        <p 
          className="text-lg font-medium mb-4"
          style={{ color: theme.primaryColor }}
        >
          {content.phoneNumber}
        </p>
      )}

      {/* Reservation Button */}
      <a
        href={getReservationLink()}
        className={`px-6 py-3 rounded-full font-semibold transition-all hover:scale-105 flex items-center gap-2 ${buttonStyle}`}
        style={{
          backgroundColor: content.buttonStyle === 'primary' ? theme.secondaryColor : 'transparent',
          borderColor: theme.secondaryColor,
          color: content.buttonStyle === 'primary' ? '#ffffff' : theme.secondaryColor,
        }}
        target={content.linkType === 'external' ? '_blank' : undefined}
        rel={content.linkType === 'external' ? 'noopener noreferrer' : undefined}
      >
        {isPhone && <PhoneIcon className="w-4 h-4" />}
        {content.buttonText || 'Make Reservation'}
      </a>
    </div>
  )
}
