// ============================================================================
// useRestaurantTheme - Hook for fetching and managing restaurant themes
// Provides theme data for both DineLink Website and QR Menu
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { RestaurantUpdate } from '@/lib/database.types'
import type { RestaurantTheme, ThemeUpdate, ThemePresetKey } from '../types/shared-theme'
import { DEFAULT_RESTAURANT_THEME, THEME_COLOR_PRESETS } from '../constants/theme-presets'

// ============================================================================
// TYPES
// ============================================================================

interface UseRestaurantThemeOptions {
  restaurantId?: string | null
  restaurantSlug?: string | null
}

interface UseRestaurantThemeReturn {
  theme: RestaurantTheme
  isLoading: boolean
  isSaving: boolean
  error: string | null
  updateTheme: (updates: ThemeUpdate) => void
  saveTheme: () => Promise<boolean>
  resetTheme: () => void
  applyPreset: (presetKey: ThemePresetKey) => void
}

// ============================================================================
// HOOK IMPLEMENTATION
// ============================================================================

export function useRestaurantTheme({ 
  restaurantId, 
  restaurantSlug 
}: UseRestaurantThemeOptions): UseRestaurantThemeReturn {
  // State
  const [theme, setTheme] = useState<RestaurantTheme>(DEFAULT_RESTAURANT_THEME)
  const [originalTheme, setOriginalTheme] = useState<RestaurantTheme>(DEFAULT_RESTAURANT_THEME)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // LOAD THEME FROM DATABASE
  // ============================================================================

  const loadTheme = useCallback(async () => {
    if (!restaurantId && !restaurantSlug) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Build query based on available identifier
      // Note: 'theme' column may not exist yet - handle gracefully
      let query = supabase
        .from('restaurants')
        .select('id, name, logo_url, settings')

      if (restaurantId) {
        query = query.eq('id', restaurantId)
      } else if (restaurantSlug) {
        query = query.eq('slug', restaurantSlug)
      }

      const { data, error: fetchError } = await query.single()

      if (fetchError) {
        // If restaurant not found, use default theme
        if (fetchError.code === 'PGRST116') {
          console.warn('Restaurant not found, using default theme')
          setTheme(DEFAULT_RESTAURANT_THEME)
          setOriginalTheme(DEFAULT_RESTAURANT_THEME)
        } else {
          throw fetchError
        }
      } else if (data) {
        // Type assertion for data
        const restaurantData = data as { 
          id: string
          name: string 
          logo_url: string | null
          settings: Record<string, unknown> | null
        }
        
        // Check if theme is stored in settings (fallback for when theme column doesn't exist)
        const settingsTheme = restaurantData.settings?.theme as Partial<RestaurantTheme> | undefined
        
        const mergedTheme: RestaurantTheme = {
          ...DEFAULT_RESTAURANT_THEME,
          brandName: restaurantData.name || DEFAULT_RESTAURANT_THEME.brandName,
          logoUrl: restaurantData.logo_url || DEFAULT_RESTAURANT_THEME.logoUrl,
          ...(settingsTheme ? {
            colors: { ...DEFAULT_RESTAURANT_THEME.colors, ...settingsTheme.colors },
            typography: { ...DEFAULT_RESTAURANT_THEME.typography, ...settingsTheme.typography },
            style: { ...DEFAULT_RESTAURANT_THEME.style, ...settingsTheme.style }
          } : {})
        }
        
        setTheme(mergedTheme)
        setOriginalTheme(mergedTheme)
      }
    } catch (err) {
      console.error('Error loading theme:', err)
      setError('Failed to load theme')
      setTheme(DEFAULT_RESTAURANT_THEME)
      setOriginalTheme(DEFAULT_RESTAURANT_THEME)
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, restaurantSlug])

  // Load theme on mount
  useEffect(() => {
    loadTheme()
  }, [loadTheme])

  // ============================================================================
  // UPDATE THEME (Local state only)
  // ============================================================================

  const updateTheme = useCallback((updates: ThemeUpdate) => {
    setTheme(current => {
      const newTheme = { ...current }
      
      // Deep merge updates
      if (updates.colors) {
        newTheme.colors = { ...current.colors, ...updates.colors }
      }
      if (updates.typography) {
        newTheme.typography = { ...current.typography, ...updates.typography }
      }
      if (updates.style) {
        newTheme.style = { ...current.style, ...updates.style }
      }
      if (updates.brandName !== undefined) {
        newTheme.brandName = updates.brandName
      }
      if (updates.logoUrl !== undefined) {
        newTheme.logoUrl = updates.logoUrl
      }
      if (updates.faviconUrl !== undefined) {
        newTheme.faviconUrl = updates.faviconUrl
      }
      
      return newTheme
    })
  }, [])

  // ============================================================================
  // SAVE THEME TO DATABASE
  // ============================================================================

  const saveTheme = useCallback(async (): Promise<boolean> => {
    if (!restaurantId) {
      setError('No restaurant ID provided')
      return false
    }

    setIsSaving(true)
    setError(null)

    try {
      // First, get current settings to merge with theme
      const { data: currentData, error: fetchError } = await supabase
        .from('restaurants')
        .select('settings')
        .eq('id', restaurantId)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError
      }

      const currentSettings = (currentData?.settings || {}) as Record<string, unknown>

      // Prepare theme data for database (store in settings.theme)
      const themeData = {
        colors: theme.colors,
        typography: theme.typography,
        style: theme.style,
        faviconUrl: theme.faviconUrl
      }

      // Merge theme into settings
      const updatedSettings = {
        ...currentSettings,
        theme: themeData
      }

      const { error: updateError } = await supabase
        .from('restaurants')
        .update({
          settings: updatedSettings as unknown as RestaurantUpdate['settings'],
          logo_url: theme.logoUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', restaurantId)

      if (updateError) throw updateError

      // Update original theme after successful save
      setOriginalTheme(theme)
      
      return true
    } catch (err) {
      console.error('Error saving theme:', err)
      setError('Failed to save theme')
      return false
    } finally {
      setIsSaving(false)
    }
  }, [restaurantId, theme])

  // ============================================================================
  // RESET THEME TO ORIGINAL
  // ============================================================================

  const resetTheme = useCallback(() => {
    setTheme(originalTheme)
  }, [originalTheme])

  // ============================================================================
  // APPLY PRESET
  // ============================================================================

  const applyPreset = useCallback((presetKey: ThemePresetKey) => {
    const presetColors = THEME_COLOR_PRESETS[presetKey]
    
    if (presetColors) {
      setTheme(current => ({
        ...current,
        colors: presetColors
      }))
    }
  }, [])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    theme,
    isLoading,
    isSaving,
    error,
    updateTheme,
    saveTheme,
    resetTheme,
    applyPreset
  }
}

// ============================================================================
// PUBLIC THEME HOOK - For customer-facing pages (read-only)
// Supports both restaurantSlug and tableId for fetching theme
// ============================================================================

interface PublicThemeOptions {
  restaurantSlug?: string
  tableId?: string
}

interface RestaurantThemeData {
  name: string 
  logo_url: string | null
  settings: Record<string, unknown> | null
}

export function usePublicRestaurantTheme(slugOrOptions: string | PublicThemeOptions) {
  const [theme, setTheme] = useState<RestaurantTheme>(DEFAULT_RESTAURANT_THEME)
  const [isLoading, setIsLoading] = useState(true)

  // Normalize input to options object
  const options: PublicThemeOptions = typeof slugOrOptions === 'string' 
    ? { restaurantSlug: slugOrOptions }
    : slugOrOptions

  const { restaurantSlug, tableId } = options

  useEffect(() => {
    const fetchTheme = async () => {
      // Need at least one identifier
      if (!restaurantSlug && !tableId) {
        setIsLoading(false)
        return
      }

      try {
        let restaurantData: RestaurantThemeData | null = null

        // First try by slug if available
        if (restaurantSlug) {
          const { data, error } = await supabase
            .from('restaurants')
            .select('name, logo_url, settings')
            .eq('slug', restaurantSlug)
            .single()

          if (!error && data) {
            restaurantData = {
              name: data.name,
              logo_url: data.logo_url,
              settings: data.settings as Record<string, unknown> | null
            }
          }
        }

        // If no slug or slug lookup failed, try via table ID
        if (!restaurantData && tableId) {
          // First get the restaurant_id from the table
          const { data: tableData, error: tableError } = await supabase
            .from('tables')
            .select('restaurant_id')
            .eq('id', tableId)
            .single()

          if (!tableError && tableData?.restaurant_id) {
            const { data, error } = await supabase
              .from('restaurants')
              .select('name, logo_url, settings')
              .eq('id', tableData.restaurant_id)
              .single()

            if (!error && data) {
              restaurantData = {
                name: data.name,
                logo_url: data.logo_url,
                settings: data.settings as Record<string, unknown> | null
              }
            }
          }
        }

        if (restaurantData) {
          // Check if theme is stored in settings (fallback)
          const settingsTheme = restaurantData.settings?.theme as Partial<RestaurantTheme> | undefined
          
          setTheme({
            ...DEFAULT_RESTAURANT_THEME,
            brandName: restaurantData.name || DEFAULT_RESTAURANT_THEME.brandName,
            logoUrl: restaurantData.logo_url || DEFAULT_RESTAURANT_THEME.logoUrl,
            ...(settingsTheme ? {
              colors: { ...DEFAULT_RESTAURANT_THEME.colors, ...settingsTheme.colors },
              typography: { ...DEFAULT_RESTAURANT_THEME.typography, ...settingsTheme.typography },
              style: { ...DEFAULT_RESTAURANT_THEME.style, ...settingsTheme.style }
            } : {})
          })
        }
      } catch (err) {
        console.error('Error fetching public theme:', err)
        // Use default theme on error
      } finally {
        setIsLoading(false)
      }
    }

    fetchTheme()
  }, [restaurantSlug, tableId])

  return { theme, isLoading }
}

export default useRestaurantTheme
