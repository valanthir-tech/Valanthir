// ============================================================================
// OrderBlock Component
// ============================================================================

import React from 'react'
import type { OrderBlockContent, ThemeConfig } from '../../types'

interface OrderBlockProps {
  content: OrderBlockContent
  theme: ThemeConfig
  restaurantSlug?: string
  isEditing?: boolean
}

// Icons
const ShoppingBagIcon = ({ className = "w-6 h-6", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
)

const TruckIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
  </svg>
)

const PackageIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
)

const DineInIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

export default function OrderBlock({ content, theme, restaurantSlug, isEditing }: OrderBlockProps) {
  // Button style classes
  const buttonStyleClasses = {
    primary: `text-white`,
    secondary: `bg-transparent border-2`,
    outline: `bg-transparent border`,
  }

  const buttonStyle = buttonStyleClasses[content.buttonStyle || 'primary']

  // Get active services
  const activeServices = Object.entries(content.services || {})
    .filter(([_, enabled]) => enabled)
    .map(([service]) => service)

  // Generate order link
  const getOrderLink = () => {
    if (content.linkType === 'external' && content.externalUrl) {
      return content.externalUrl.startsWith('http') 
        ? content.externalUrl 
        : `https://${content.externalUrl}`
    }
    
    // Internal link to customer menu
    if (restaurantSlug) {
      return `/dinedex/customer/menu?restaurant=${restaurantSlug}`
    }
    
    return '#'
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      {/* Icon */}
      <div 
        className="p-4 rounded-full mb-4"
        style={{ backgroundColor: theme.primaryColor + '20' }}
      >
        <ShoppingBagIcon 
          className="w-8 h-8" 
          style={{ color: theme.primaryColor }}
        />
      </div>

      {/* Title */}
      <h3 
        className="font-bold text-xl mb-2"
        style={{ color: theme.textColor }}
      >
        {content.title || 'Order Online'}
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

      {/* Services */}
      {activeServices.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {content.services?.delivery && (
            <span 
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
              style={{ 
                backgroundColor: theme.primaryColor + '10',
                color: theme.primaryColor 
              }}
            >
              <TruckIcon className="w-3 h-3" />
              Delivery
            </span>
          )}
          {content.services?.takeaway && (
            <span 
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
              style={{ 
                backgroundColor: theme.primaryColor + '10',
                color: theme.primaryColor 
              }}
            >
              <PackageIcon className="w-3 h-3" />
              Takeaway
            </span>
          )}
          {content.services?.dineIn && (
            <span 
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
              style={{ 
                backgroundColor: theme.primaryColor + '10',
                color: theme.primaryColor 
              }}
            >
              <DineInIcon className="w-3 h-3" />
              Dine-in
            </span>
          )}
        </div>
      )}

      {/* Order Button */}
      <a
        href={getOrderLink()}
        className={`px-6 py-3 rounded-full font-semibold transition-all hover:scale-105 ${buttonStyle}`}
        style={{
          backgroundColor: content.buttonStyle === 'primary' ? theme.primaryColor : 'transparent',
          borderColor: theme.primaryColor,
          color: content.buttonStyle === 'primary' ? '#ffffff' : theme.primaryColor,
        }}
        target={content.linkType === 'external' ? '_blank' : undefined}
        rel={content.linkType === 'external' ? 'noopener noreferrer' : undefined}
      >
        {content.buttonText || 'Order Now'}
      </a>
    </div>
  )
}
