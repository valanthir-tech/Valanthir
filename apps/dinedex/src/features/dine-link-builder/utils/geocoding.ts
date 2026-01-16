// ============================================================================
// Geocoding Utility
// ============================================================================

/**
 * Geocode an address to latitude/longitude coordinates
 * Uses Google Maps Geocoding API if available, falls back to Nominatim (OpenStreetMap)
 */

export interface GeocodingResult {
  latitude: number
  longitude: number
  formattedAddress: string
  placeId?: string
}

/**
 * Geocode using Google Maps Geocoding API
 */
async function geocodeWithGoogle(address: string, apiKey: string): Promise<GeocodingResult | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    const response = await fetch(url)
    const data = await response.json()

    if (data.status === 'OK' && data.results?.[0]) {
      const result = data.results[0]
      return {
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        formattedAddress: result.formatted_address,
        placeId: result.place_id,
      }
    }

    throw new Error(data.error_message || 'Geocoding failed')
  } catch (error) {
    console.error('Google geocoding error:', error)
    return null
  }
}

/**
 * Geocode using Nominatim (OpenStreetMap)
 * Free alternative with no API key required
 */
async function geocodeWithNominatim(address: string): Promise<GeocodingResult | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DineDex-Website-Builder/1.0', // Required by Nominatim
      },
    })
    const data = await response.json()

    if (data?.[0]) {
      const result = data[0]
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        formattedAddress: result.display_name,
      }
    }

    throw new Error('No results found')
  } catch (error) {
    console.error('Nominatim geocoding error:', error)
    return null
  }
}

/**
 * Main geocoding function
 * Tries Google Maps first if API key is available, then falls back to Nominatim
 */
export async function geocodeAddress(address: string): Promise<GeocodingResult | null> {
  if (!address || address.trim().length === 0) {
    throw new Error('Address is required')
  }

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  // Try Google Maps first if API key is available
  if (apiKey) {
    const result = await geocodeWithGoogle(address, apiKey)
    if (result) return result
  }

  // Fallback to Nominatim
  const result = await geocodeWithNominatim(address)
  if (result) return result

  throw new Error('Failed to geocode address')
}

/**
 * Reverse geocode coordinates to address
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<string | null> {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  try {
    if (apiKey) {
      // Use Google Maps
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.status === 'OK' && data.results?.[0]) {
        return data.results[0].formatted_address
      }
    } else {
      // Use Nominatim
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'DineDex-Website-Builder/1.0',
        },
      })
      const data = await response.json()

      if (data?.display_name) {
        return data.display_name
      }
    }

    throw new Error('Reverse geocoding failed')
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    return null
  }
}

/**
 * Validate coordinates
 */
export function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    !isNaN(latitude) &&
    !isNaN(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

/**
 * Calculate distance between two coordinates (in kilometers)
 * Uses Haversine formula
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
