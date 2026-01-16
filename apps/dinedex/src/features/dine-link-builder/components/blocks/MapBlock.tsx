// ============================================================================
// MapBlock Component
// ============================================================================

import React from 'react'
import GoogleMap from '../../../../components/GoogleMap'
import type { MapBlockContent, ThemeConfig } from '../../types'

interface MapBlockProps {
  content: MapBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

export default function MapBlock({ content, theme, isEditing }: MapBlockProps) {
  const hasCoordinates = content.latitude && content.longitude

  if (!hasCoordinates) {
    return (
      <div 
        className="flex items-center justify-center h-full min-h-[200px] rounded-lg"
        style={{ backgroundColor: theme.primaryColor + '10' }}
      >
        <div className="text-center">
          <svg 
            className="w-12 h-12 mx-auto mb-2 opacity-50" 
            fill="none" 
            stroke={theme.mutedTextColor} 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p style={{ color: theme.mutedTextColor }} className="text-sm">
            {isEditing ? 'Click to set location' : 'No location set'}
          </p>
        </div>
      </div>
    )
  }

  const marker = content.address ? {
    position: { lat: content.latitude, lng: content.longitude },
    title: content.address,
    infoWindow: `
      <div style="padding: 8px; max-width: 200px;">
        <a
          href="https://maps.google.com/?q=${encodeURIComponent(content.address)}"
          target="_blank"
          rel="noopener noreferrer"
          style="color: ${theme.primaryColor}; text-decoration: none;"
        >
          <strong>Get Directions</strong>
        </a>
        <p style="margin: 4px 0 0 0; font-size: 14px;">${content.address}</p>
      </div>
    `
  } : undefined

  return (
    <div className="relative w-full h-full min-h-[200px] rounded-lg overflow-hidden">
      <GoogleMap
        center={{ lat: content.latitude, lng: content.longitude }}
        zoom={content.zoom}
        markers={marker ? [marker] : []}
        className="w-full h-full min-h-[200px]"
      />

      {/* Edit overlay */}
      {isEditing && (
        <div className="absolute top-2 right-2 z-10">
          <button 
            className="p-2 rounded-full bg-white shadow-md hover:bg-gray-50"
            onClick={(e) => e.stopPropagation()}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
