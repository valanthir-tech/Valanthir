import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Restaurant, RestaurantUpdate } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface UseRestaurantOptions {
  restaurantId: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useRestaurant({ restaurantId }: UseRestaurantOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // UPDATE RESTAURANT
  // ============================================================================

  const updateRestaurant = useCallback(async (
    updates: RestaurantUpdate
  ): Promise<Restaurant | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const { data, error: updateError } = await supabase
        .from('restaurants')
        .update(updates)
        .eq('id', restaurantId)
        .select()
        .single()

      if (updateError) throw updateError
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update restaurant'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE SETTINGS (JSON field)
  // ============================================================================

  const updateSettings = useCallback(async (
    newSettings: Record<string, unknown>
  ): Promise<boolean> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      // First get current settings
      const { data: current, error: fetchError } = await supabase
        .from('restaurants')
        .select('settings')
        .eq('id', restaurantId)
        .single()

      if (fetchError) throw fetchError

      // Merge settings
      const mergedSettings = {
        ...(current?.settings as Record<string, unknown> || {}),
        ...newSettings
      }

      // Update - cast to Json type for Supabase
      const { error: updateError } = await supabase
        .from('restaurants')
        .update({ settings: mergedSettings as unknown as RestaurantUpdate['settings'] })
        .eq('id', restaurantId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update settings'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET SETTINGS
  // ============================================================================

  const getSettings = useCallback(async (): Promise<Record<string, unknown> | null> => {
    if (!restaurantId) {
      return null
    }

    try {
      const { data, error: fetchError } = await supabase
        .from('restaurants')
        .select('settings')
        .eq('id', restaurantId)
        .single()

      if (fetchError) throw fetchError
      return data?.settings as Record<string, unknown> || {}
    } catch (err) {
      console.error('Error fetching settings:', err)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // UPLOAD LOGO
  // ============================================================================

  const uploadLogo = useCallback(async (file: File): Promise<string | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${restaurantId}/logo.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('restaurant-assets')
        .upload(fileName, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('restaurant-assets')
        .getPublicUrl(fileName)

      // Update restaurant with new logo URL
      await updateRestaurant({ logo_url: data.publicUrl })

      return data.publicUrl
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload logo'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, updateRestaurant])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    isLoading,
    error,
    updateRestaurant,
    updateSettings,
    getSettings,
    uploadLogo,
  }
}

export default useRestaurant
