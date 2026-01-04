// ============================================================================
// MapBlock Component
// ============================================================================

import React from 'react'
import type { MapBlockContent, ThemeConfig } from '../../types'

interface MapBlockProps {
  content: MapBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

export default function MapBlock({ content, theme, isEditing }: MapBlockProps) {
  // Generate Google Maps embed URL
  const getMapUrl = () => {
    const { latitude, longitude, zoom } = content
    
    // Use static map for display
    const baseUrl = 'https://www.google.com/maps/embed/v1/place'
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    
    if (apiKey) {
      return `${baseUrl}?key=${apiKey}&q=${latitude},${longitude}&zoom=${zoom}`
    }
    
    // Fallback to OpenStreetMap embed
    return `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.01},${latitude - 0.01},${longitude + 0.01},${latitude + 0.01}&layer=mapnik&marker=${latitude},${longitude}`
  }

  // Get static map image URL (for preview)
  const getStaticMapUrl = () => {
    const { latitude, longitude, zoom } = content
    // Using OpenStreetMap tile as fallback
    return `https://staticmap.openstreetmap.de/staticmap.php?center=${latitude},${longitude}&zoom=${zoom}&size=400x300&markers=${latitude},${longitude}`
  }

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

  return (
    <div className="relative w-full h-full min-h-[200px] rounded-lg overflow-hidden">
      {/* Map iframe */}
      <iframe
        src={getMapUrl()}
        className="absolute inset-0 w-full h-full border-0"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Location Map"
      />

      {/* Address overlay */}
      {content.address && (
        <div 
          className="absolute bottom-0 left-0 right-0 p-3"
          style={{ 
            background: `linear-gradient(transparent, ${theme.cardColor}ee)` 
          }}
        >
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(content.address)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm hover:underline"
            style={{ color: theme.textColor }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            <span className="truncate">{content.address}</span>
          </a>
        </div>
      )}

      {/* Edit overlay */}
      {isEditing && (
        <div className="absolute top-2 right-2">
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
