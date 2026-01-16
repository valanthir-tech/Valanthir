// ============================================================================
// GoogleMap Component - Embed Google Maps with marker
// ============================================================================

import React, { useEffect, useRef, useState } from 'react'

interface LatLng {
  lat: number
  lng: number
}

interface MarkerInfo {
  position: LatLng
  title?: string
  infoWindow?: string
}

interface GoogleMapProps {
  center: LatLng
  zoom?: number
  markers?: MarkerInfo[]
  className?: string
  style?: React.CSSProperties
}

// Fallback to OpenStreetMap if Google Maps API key not available
const OpenStreetMapEmbed = ({ center, zoom = 15, markers = [] }: GoogleMapProps) => {
  const marker = markers.length > 0 
    ? `${markers[0].position.lat},${markers[0].position.lng}`
    : `${center.lat},${center.lng}`
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${center.lng - 0.01},${center.lat - 0.01},${center.lng + 0.01},${center.lat + 0.01}&layer=mapnik&marker=${marker}`

  return (
    <div className="relative w-full h-full min-h-[300px] bg-gray-100 rounded-lg overflow-hidden">
      <iframe
        src={mapUrl}
        width="100%"
        height="100%"
        style={{ border: 0, minHeight: '300px' }}
        allowFullScreen
        loading="lazy"
        title={markers[0]?.title || 'Location map'}
      />
      {markers[0]?.title && (
        <div className="absolute bottom-0 left-0 right-0 bg-white bg-opacity-90 px-3 py-2 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <span className="flex-1">{markers[0].title}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function GoogleMap({
  center,
  zoom = 15,
  markers = [],
  className = '',
  style = {},
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapError, setMapError] = useState(false)
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false)

  // Check if Google Maps API is available
  useEffect(() => {
    // Check if google.maps is already loaded
    if (typeof window !== 'undefined' && (window as any).google?.maps) {
      setGoogleMapsLoaded(true)
      return
    }

    // Try to load Google Maps API (if API key is available in env)
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
      // No API key, use OpenStreetMap fallback
      setMapError(true)
      return
    }

    // Load Google Maps script
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.defer = true
    script.onload = () => setGoogleMapsLoaded(true)
    script.onerror = () => setMapError(true)
    document.head.appendChild(script)

    return () => {
      // Cleanup script on unmount
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [])

  // Initialize Google Map
  useEffect(() => {
    if (!googleMapsLoaded || !mapRef.current || mapError) return

    try {
      const google = (window as any).google
      
      const map = new google.maps.Map(mapRef.current, {
        center: center,
        zoom: zoom,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      })

      // Add markers
      markers.forEach((markerInfo) => {
        const marker = new google.maps.Marker({
          position: markerInfo.position,
          map: map,
          title: markerInfo.title || 'Location',
        })

        // Add info window if provided
        if (markerInfo.infoWindow) {
          const infoWindow = new google.maps.InfoWindow({
            content: markerInfo.infoWindow,
          })

          marker.addListener('click', () => {
            infoWindow.open(map, marker)
          })
        }
      })
    } catch (error) {
      console.error('Error initializing Google Maps:', error)
      setMapError(true)
    }
  }, [googleMapsLoaded, center, zoom, markers, mapError])

  // Use OpenStreetMap fallback if Google Maps fails or is not available
  if (mapError || !googleMapsLoaded) {
    return (
      <OpenStreetMapEmbed
        center={center}
        zoom={zoom}
        markers={markers}
        className={className}
        style={style}
      />
    )
  }

  return (
    <div
      ref={mapRef}
      className={`w-full h-full min-h-[300px] bg-gray-100 rounded-lg overflow-hidden ${className}`}
      style={style}
    />
  )
}
