// ============================================================================
// ContactBlock Component
// ============================================================================

import React from 'react'
import type { ContactBlockContent, ThemeConfig } from '../../types'

interface ContactBlockProps {
  content: ContactBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

// Icons
const PhoneIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const MailIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const LocationIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

export default function ContactBlock({ content, theme, isEditing }: ContactBlockProps) {
  const isHorizontal = content.layout === 'horizontal'

  const ContactItem = ({ 
    icon: Icon, 
    value, 
    href, 
    label 
  }: { 
    icon: React.FC<{ className?: string; style?: React.CSSProperties }>
    value: string
    href: string
    label: string
  }) => (
    <a
      href={href}
      className={`flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-black/5 ${
        isHorizontal ? 'flex-1' : ''
      }`}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
    >
      {content.showIcons && (
        <div 
          className="p-2 rounded-full"
          style={{ backgroundColor: theme.primaryColor + '20' }}
        >
          <Icon className="w-4 h-4" style={{ color: theme.primaryColor }} />
        </div>
      )}
      <div className="flex flex-col">
        <span 
          className="text-xs"
          style={{ color: theme.mutedTextColor }}
        >
          {label}
        </span>
        <span 
          className="text-sm font-medium"
          style={{ color: theme.textColor }}
        >
          {value}
        </span>
      </div>
    </a>
  )

  const hasContent = content.phone || content.email || content.address

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <h3 
        className="font-semibold text-lg mb-4"
        style={{ color: theme.textColor }}
      >
        Contact Us
      </h3>

      {/* Contact Items */}
      <div className={`flex ${isHorizontal ? 'flex-row flex-wrap' : 'flex-col'} gap-2`}>
        {content.phone && (
          <ContactItem 
            icon={PhoneIcon} 
            value={content.phone} 
            href={`tel:${content.phone}`}
            label="Phone"
          />
        )}
        
        {content.email && (
          <ContactItem 
            icon={MailIcon} 
            value={content.email} 
            href={`mailto:${content.email}`}
            label="Email"
          />
        )}
        
        {content.address && (
          <ContactItem 
            icon={LocationIcon} 
            value={content.address} 
            href={`https://maps.google.com/?q=${encodeURIComponent(content.address)}`}
            label="Address"
          />
        )}
      </div>

      {/* Empty state for editing */}
      {isEditing && !hasContent && (
        <div 
          className="flex-1 flex items-center justify-center text-sm"
          style={{ color: theme.mutedTextColor }}
        >
          Add contact information
        </div>
      )}
    </div>
  )
}
