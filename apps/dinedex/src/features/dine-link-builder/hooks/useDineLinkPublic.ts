// ============================================================================
// DineLink Website Builder - Public Website Hook
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type {
  DineLinkWebsite,
  DineLinkBlock,
  RestaurantData,
  MenuItem,
  MenuCategory,
  ThemeConfig
} from '../types'
import { DEFAULT_THEME } from '../constants'

// ============================================================================
// HOOK
// ============================================================================

interface UseDineLinkPublicOptions {
  slug: string
}

export function useDineLinkPublic({ slug }: UseDineLinkPublicOptions) {
  // State
  const [website, setWebsite] = useState<DineLinkWebsite | null>(null)
  const [blocks, setBlocks] = useState<DineLinkBlock[]>([])
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // LOAD PUBLIC WEBSITE
  // ============================================================================

  const loadPublicWebsite = useCallback(async () => {
    if (!slug) {
      setError('Invalid website URL')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Fetch website by slug
      const { data: websiteData, error: websiteError } = await supabase
        .from('dine_link_websites')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single()

      if (websiteError || !websiteData) {
        setError('Website not found')
        setIsLoading(false)
        return
      }

      const websiteTyped = websiteData as unknown as DineLinkWebsite
      setWebsite(websiteTyped)

      // Fetch blocks
      const { data: blocksData, error: blocksError } = await supabase
        .from('dine_link_blocks')
        .select('*')
        .eq('website_id', websiteTyped.id)
        .eq('is_visible', true)
        .order('sort_order')

      if (blocksError) throw blocksError
      setBlocks((blocksData || []) as unknown as DineLinkBlock[])

      // Fetch restaurant data
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('id, name, slug, phone, email, address, logo_url, cover_image_url, settings')
        .eq('id', websiteTyped.restaurant_id)
        .single()

      if (restaurantError) throw restaurantError
      // Map cover_image_url to cover_url for compatibility
      const mappedRestaurant = {
        ...restaurantData,
        cover_url: restaurantData.cover_image_url
      }
      setRestaurant(mappedRestaurant as unknown as RestaurantData)

      // Fetch menu categories
      const { data: categoriesData } = await supabase
        .from('menu_categories')
        .select('id, name, description, sort_order')
        .eq('restaurant_id', websiteTyped.restaurant_id)
        .eq('is_active', true)
        .order('sort_order')

      setMenuCategories((categoriesData || []) as MenuCategory[])

      // Fetch menu items
      const { data: itemsData } = await supabase
        .from('menu_items')
        .select('id, name, description, price, category_id, is_available')
        .eq('restaurant_id', websiteTyped.restaurant_id)
        .eq('is_available', true)
        .order('name')

      setMenuItems((itemsData || []) as MenuItem[])

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load website'
      setError(message)
      console.error('[useDineLinkPublic] Error loading website:', err)
    } finally {
      setIsLoading(false)
    }
  }, [slug])

  // Load on mount
  useEffect(() => {
    loadPublicWebsite()
  }, [loadPublicWebsite])

  // ============================================================================
  // TRACK ANALYTICS
  // ============================================================================

  const trackPageView = useCallback(() => {
    if (!website || !restaurant) return

    // Track with Google Analytics if available
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'page_view', {
        page_title: restaurant.name,
        page_location: window.location.href,
        restaurant_id: restaurant.id,
      })
    }

    // Could also track in Supabase analytics table here
  }, [website, restaurant])

  useEffect(() => {
    if (website && restaurant) {
      trackPageView()
    }
  }, [website, restaurant, trackPageView])

  // ============================================================================
  // GET MENU ITEMS BY CATEGORY
  // ============================================================================

  const getMenuItemsByCategory = useCallback((categoryIds: string[]): MenuItem[] => {
    if (!categoryIds || categoryIds.length === 0) {
      return menuItems
    }
    return menuItems.filter(item => categoryIds.includes(item.category_id))
  }, [menuItems])

  // ============================================================================
  // RETURN
  // ============================================================================

  // Computed theme from website settings
  const theme: ThemeConfig = website?.theme || DEFAULT_THEME

  return {
    // State
    website,
    blocks,
    restaurant,
    menuItems,
    menuCategories,
    isLoading,
    error,
    theme,

    // Actions
    loadPublicWebsite,
    getMenuItemsByCategory,
    trackPageView,
  }
}
