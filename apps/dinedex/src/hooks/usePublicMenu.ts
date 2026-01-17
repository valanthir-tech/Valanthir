/**
 * usePublicMenu Hook
 * 
 * This hook fetches menu data for PUBLIC/ANONYMOUS access.
 * It works WITHOUT authentication - designed for customers scanning QR codes.
 * 
 * The hook resolves restaurant ID from:
 * 1. Table ID (if scanning QR code linked to a table)
 * 2. Restaurant slug (if accessing via direct link)
 * 
 * This is separate from useRestaurantData which requires authentication.
 */

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { MenuItem, MenuCategory } from '@/lib/database.types'

interface UsePublicMenuOptions {
  tableId?: string
  restaurantSlug?: string
}

interface UsePublicMenuResult {
  menuItems: MenuItem[]
  menuCategories: MenuCategory[]
  restaurantId: string | null
  restaurantName: string | null
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function usePublicMenu({ tableId, restaurantSlug }: UsePublicMenuOptions): UsePublicMenuResult {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([])
  const [restaurantId, setRestaurantId] = useState<string | null>(null)
  const [restaurantName, setRestaurantName] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /**
   * Resolve restaurant ID from table or slug
   */
  const resolveRestaurantId = useCallback(async (): Promise<string | null> => {
    // If we have a table ID, get restaurant from the table
    if (tableId) {
      const { data: tableData, error: tableError } = await supabase
        .from('tables')
        .select('restaurant_id, restaurants!inner(name)')
        .eq('id', tableId)
        .single()

      if (tableError) {
        console.error('[usePublicMenu] Error fetching table:', tableError)
        // Don't throw - try slug fallback
      } else if (tableData) {
        setRestaurantName((tableData.restaurants as any)?.name || null)
        return tableData.restaurant_id
      }
    }

    // If we have a restaurant slug, lookup by slug
    if (restaurantSlug) {
      // First try by ID (if slug is actually a UUID)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (uuidRegex.test(restaurantSlug)) {
        const { data: restaurantData, error: restaurantError } = await supabase
          .from('restaurants')
          .select('id, name')
          .eq('id', restaurantSlug)
          .single()

        if (!restaurantError && restaurantData) {
          setRestaurantName(restaurantData.name)
          return restaurantData.id
        }
      }

      // Try by slug field
      const { data: slugData, error: slugError } = await supabase
        .from('restaurants')
        .select('id, name')
        .eq('slug', restaurantSlug)
        .single()

      if (!slugError && slugData) {
        setRestaurantName(slugData.name)
        return slugData.id
      }

      // Try by dinelink_subdomain
      const { data: subdomainData, error: subdomainError } = await supabase
        .from('restaurants')
        .select('id, name')
        .eq('dinelink_subdomain', restaurantSlug)
        .single()

      if (!subdomainError && subdomainData) {
        setRestaurantName(subdomainData.name)
        return subdomainData.id
      }
    }

    return null
  }, [tableId, restaurantSlug])

  /**
   * Fetch menu items and categories for a restaurant
   * This uses direct queries which work for anonymous users
   * because menu_items and menu_categories should have public read access via RLS
   */
  const fetchMenu = useCallback(async (restId: string) => {
    try {
      const [itemsResult, categoriesResult] = await Promise.all([
        supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', restId)
          .eq('is_available', true)
          .order('sort_order'),
        supabase
          .from('menu_categories')
          .select('*')
          .eq('restaurant_id', restId)
          .eq('is_active', true)
          .order('sort_order')
      ])

      if (itemsResult.error) {
        console.error('[usePublicMenu] Error fetching menu items:', itemsResult.error)
        throw itemsResult.error
      }

      if (categoriesResult.error) {
        console.error('[usePublicMenu] Error fetching categories:', categoriesResult.error)
        throw categoriesResult.error
      }

      setMenuItems(itemsResult.data || [])
      setMenuCategories(categoriesResult.data || [])
    } catch (err) {
      console.error('[usePublicMenu] Error fetching menu:', err)
      throw err
    }
  }, [])

  /**
   * Main fetch function
   */
  const fetchData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Step 1: Resolve restaurant ID
      const resolvedRestaurantId = await resolveRestaurantId()
      
      if (!resolvedRestaurantId) {
        setError('Restaurant not found. Please check the link or QR code.')
        setMenuItems([])
        setMenuCategories([])
        setIsLoading(false)
        return
      }

      setRestaurantId(resolvedRestaurantId)

      // Step 2: Fetch menu data
      await fetchMenu(resolvedRestaurantId)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load menu'
      console.error('[usePublicMenu] Error:', message)
      setError(message)
      setMenuItems([])
      setMenuCategories([])
    } finally {
      setIsLoading(false)
    }
  }, [resolveRestaurantId, fetchMenu])

  // Initial fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])

  return {
    menuItems,
    menuCategories,
    restaurantId,
    restaurantName,
    isLoading,
    error,
    refetch: fetchData
  }
}

export default usePublicMenu
