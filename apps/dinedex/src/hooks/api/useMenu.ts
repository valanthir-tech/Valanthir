import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { 
  MenuCategory, 
  MenuItem, 
  MenuAddon,
  MenuItemInsert,
  MenuItemUpdate,
  MenuCategoryInsert,
  MenuCategoryUpdate,
  MenuAddonInsert,
  MenuAddonUpdate
} from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface MenuItemWithCategory extends MenuItem {
  category: MenuCategory | null
}

interface CategoryWithItems extends MenuCategory {
  menu_items: MenuItem[]
}

interface UseMenuOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useMenu({ restaurantId, autoFetch = true }: UseMenuOptions) {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [addons, setAddons] = useState<MenuAddon[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH CATEGORIES
  // ============================================================================

  const fetchCategories = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        console.log('[useMenu] Fetching categories via RPC for staff:', currentStaff.id)
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_menu_categories', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[useMenu] RPC error fetching categories:', rpcError)
          throw rpcError
        }

        interface RpcResponse<T = unknown> {
          success: boolean
          data?: T
          error?: string
        }
        
        const rpcData = rawRpcData as unknown as RpcResponse<MenuCategory[]>
        
        if (rpcData?.success && rpcData.data) {
          console.log('[useMenu] Categories fetched via RPC:', rpcData.data.length)
          setCategories(rpcData.data || [])
          return rpcData.data || []
        } else {
          console.warn('[useMenu] RPC returned no categories data')
          setCategories([])
          return []
        }
      }

      // Direct query for authenticated users
      const { data, error: fetchError } = await supabase
        .from('menu_categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('sort_order')

      if (fetchError) throw fetchError
      setCategories(data || [])
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch categories'
      setError(message)
      console.error('[useMenu] Error fetching categories:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, currentStaff?.id, user])

  // ============================================================================
  // FETCH ITEMS
  // ============================================================================

  const fetchItems = useCallback(async (categoryId?: string) => {
    setIsLoading(true)
    setError(null)

    try {
      let itemsData: any[] = []

      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        if (import.meta.env.DEV) {
          console.log('[useMenu] Fetching items via RPC for staff:', currentStaff.id)
        }
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_menu_items', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[useMenu] RPC error fetching items:', rpcError)
          throw rpcError
        }

        interface RpcResponse<T = unknown> {
          success: boolean
          data?: T
          error?: string
        }
        
        const rpcData = rawRpcData as unknown as RpcResponse<MenuItem[]>

        if (rpcData?.success && rpcData.data) {
          itemsData = rpcData.data
          if (import.meta.env.DEV) {
            console.log('[useMenu] Items fetched via RPC:', itemsData.length)
          }
        } else {
          if (import.meta.env.DEV) {
            console.warn('[useMenu] RPC returned no items data')
          }
          itemsData = []
        }

        // Filter by category if needed
        if (categoryId && itemsData.length > 0) {
          itemsData = itemsData.filter((item: any) => item.category_id === categoryId)
        }

        // Join with categories - fetch categories if not already loaded
        if (itemsData.length > 0) {
          let categoriesToUse = categories
          if (categoriesToUse.length === 0) {
            // Fetch categories if not available
            const catsResult = await fetchCategories()
            categoriesToUse = catsResult || []
          }
          
          if (categoriesToUse.length > 0) {
            itemsData = itemsData.map((item: any) => {
              const category = categoriesToUse.find((c: MenuCategory) => c.id === item.category_id)
              return {
                ...item,
                category: category ? { name: category.name, icon: category.icon } : null
              }
            })
          }
        }

        setItems(itemsData)
        return itemsData
      }

      // Direct query for authenticated users
      let query = supabase
        .from('menu_items')
        .select('*, category:menu_categories(name, icon)')
        .eq('restaurant_id', restaurantId)
        .order('sort_order')

      if (categoryId) {
        query = query.eq('category_id', categoryId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setItems(data || [])
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch items'
      setError(message)
      console.error('[useMenu] Error fetching items:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, currentStaff?.id, user, fetchCategories])

  // ============================================================================
  // FETCH ADDONS
  // ============================================================================

  const fetchAddons = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('menu_addons')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('sort_order')

      if (fetchError) throw fetchError
      setAddons(data || [])
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch addons'
      setError(message)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // FETCH ALL
  // ============================================================================

  const fetchAll = useCallback(async () => {
    if (!restaurantId) return
    
    setIsLoading(true)
    try {
      // Fetch categories first, then items (which may need categories for joining)
      const categoriesData = await fetchCategories()
      await Promise.all([
        fetchItems(), // Will use categories if needed
        fetchAddons(),
      ])
    } catch (err) {
      console.error('[useMenu] Error in fetchAll:', err)
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchCategories, fetchItems, fetchAddons])

  // Auto-fetch on mount - only when restaurantId changes
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchAll()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetch, restaurantId]) // Removed fetchAll from deps to prevent infinite loops

  // ============================================================================
  // CATEGORY CRUD
  // ============================================================================

  const createCategory = useCallback(async (
    data: Omit<MenuCategoryInsert, 'restaurant_id'>
  ): Promise<MenuCategory | null> => {
    // Check if restaurantId is available
    if (!restaurantId) {
      setError('Restaurant not selected. Please try again.')
      return null
    }

    try {
      const { data: category, error: createError } = await supabase
        .from('menu_categories')
        .insert({
          ...data,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) throw createError
      
      // Update local state
      setCategories(prev => [...prev, category])
      return category
    } catch (err: any) {
      const message = err?.message || err?.details || 'Failed to create category'
      console.error('Create category error:', err)
      setError(message)
      return null
    }
  }, [restaurantId])

  const updateCategory = useCallback(async (
    categoryId: string,
    updates: Partial<MenuCategory>
  ): Promise<MenuCategory | null> => {
    try {
      const { data: category, error: updateError } = await supabase
        .from('menu_categories')
        .update(updates)
        .eq('id', categoryId)
        .select()
        .single()

      if (updateError) throw updateError
      
      // Update local state
      setCategories(prev => prev.map(c => c.id === categoryId ? category : c))
      return category
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update category'
      setError(message)
      return null
    }
  }, [])

  const deleteCategory = useCallback(async (categoryId: string): Promise<boolean> => {
    try {
      // First, get the category data before deletion
      const { data: categoryData, error: fetchError } = await supabase
        .from('menu_categories')
        .select('*')
        .eq('id', categoryId)
        .single()

      if (fetchError) throw fetchError
      if (!categoryData) throw new Error('Category not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'menu_categories',
          record_ids: [categoryId],
          record_data: categoryData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from menu_categories table
      const { error: deleteError } = await supabase
        .from('menu_categories')
        .delete()
        .eq('id', categoryId)

      if (deleteError) throw deleteError
      
      // Update local state
      setCategories(prev => prev.filter(c => c.id !== categoryId))
      return true
    } catch (err) {
      console.error('Error deleting category:', err)
      const message = err instanceof Error ? err.message : 'Failed to delete category'
      setError(message)
      return false
    }
  }, [restaurantId])

  // ============================================================================
  // MENU ITEM CRUD
  // ============================================================================

  const createItem = useCallback(async (
    data: Omit<MenuItemInsert, 'restaurant_id'>
  ): Promise<MenuItem | null> => {
    try {
      const { data: item, error: createError } = await supabase
        .from('menu_items')
        .insert({
          ...data,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) throw createError
      
      // Update local state
      setItems(prev => [...prev, item])
      return item
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create item'
      setError(message)
      return null
    }
  }, [restaurantId])

  const updateItem = useCallback(async (
    itemId: string,
    updates: MenuItemUpdate
  ): Promise<MenuItem | null> => {
    try {
      const { data: item, error: updateError } = await supabase
        .from('menu_items')
        .update(updates)
        .eq('id', itemId)
        .select()
        .single()

      if (updateError) throw updateError
      
      // Update local state
      setItems(prev => prev.map(i => i.id === itemId ? item : i))
      return item
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update item'
      setError(message)
      return null
    }
  }, [])

  const deleteItem = useCallback(async (itemId: string): Promise<boolean> => {
    try {
      // First, get the item data before deletion
      const { data: itemData, error: fetchError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('id', itemId)
        .single()

      if (fetchError) throw fetchError
      if (!itemData) throw new Error('Menu item not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'menu_items',
          record_ids: [itemId],
          record_data: itemData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from menu_items table
      const { error: deleteError } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemId)

      if (deleteError) throw deleteError
      
      // Update local state
      setItems(prev => prev.filter(i => i.id !== itemId))
      return true
    } catch (err) {
      console.error('Error deleting menu item:', err)
      const message = err instanceof Error ? err.message : 'Failed to delete item'
      setError(message)
      return false
    }
  }, [restaurantId])

  const toggleItemAvailability = useCallback(async (
    itemId: string,
    isAvailable: boolean
  ): Promise<boolean> => {
    const result = await updateItem(itemId, { is_available: isAvailable })
    return result !== null
  }, [updateItem])

  // ============================================================================
  // SEARCH
  // ============================================================================

  const searchItems = useCallback(async (query: string): Promise<MenuItem[]> => {
    try {
      const { data, error: searchError } = await supabase
        .from('menu_items')
        .select('*, category:menu_categories(name)')
        .eq('restaurant_id', restaurantId)
        .or(`name.ilike.%${query}%,short_code.ilike.%${query}%,description.ilike.%${query}%`)
        .eq('is_available', true)
        .limit(20)

      if (searchError) throw searchError
      return data || []
    } catch (err) {
      console.error('Search error:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // GET MENU BY CATEGORY
  // ============================================================================

  const getMenuByCategory = useCallback(async (): Promise<CategoryWithItems[]> => {
    try {
      const { data, error: fetchError } = await supabase
        .from('menu_categories')
        .select(`
          *,
          menu_items(*)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order')

      if (fetchError) throw fetchError
      return (data || []) as CategoryWithItems[]
    } catch (err) {
      console.error('Failed to get menu by category:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // ADDON CRUD
  // ============================================================================

  const createAddon = useCallback(async (
    data: Omit<MenuAddonInsert, 'restaurant_id'>
  ): Promise<MenuAddon | null> => {
    // Validate restaurantId
    if (!restaurantId) {
      setError('Restaurant ID is required to create an addon')
      console.error('createAddon: restaurantId is missing')
      return null
    }

    // Validate category - must be one of allowed values
    const validCategories = ['topping', 'side', 'extra', 'sauce', 'size', 'other']
    const category = data.category && validCategories.includes(data.category) 
      ? data.category 
      : 'extra' // default to 'extra' if invalid

    try {
      const { data: addon, error: createError } = await supabase
        .from('menu_addons')
        .insert({
          ...data,
          category,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) {
        console.error('createAddon error:', createError)
        throw createError
      }
      
      // Update local state
      setAddons(prev => [...prev, addon])
      return addon
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create addon'
      setError(message)
      console.error('createAddon catch:', err)
      return null
    }
  }, [restaurantId])

  const updateAddon = useCallback(async (
    addonId: string,
    updates: MenuAddonUpdate
  ): Promise<MenuAddon | null> => {
    try {
      const { data: addon, error: updateError } = await supabase
        .from('menu_addons')
        .update(updates)
        .eq('id', addonId)
        .select()
        .single()

      if (updateError) throw updateError
      
      // Update local state
      setAddons(prev => prev.map(a => a.id === addonId ? addon : a))
      return addon
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update addon'
      setError(message)
      return null
    }
  }, [])

  const deleteAddon = useCallback(async (addonId: string): Promise<boolean> => {
    try {
      // First, get the addon data before deletion
      const { data: addonData, error: fetchError } = await supabase
        .from('menu_addons')
        .select('*')
        .eq('id', addonId)
        .single()

      if (fetchError) throw fetchError
      if (!addonData) throw new Error('Addon not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: addonData.restaurant_id,
          table_name: 'menu_addons',
          record_ids: [addonId],
          record_data: addonData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from menu_addons table
      const { error: deleteError } = await supabase
        .from('menu_addons')
        .delete()
        .eq('id', addonId)

      if (deleteError) throw deleteError
      
      // Update local state
      setAddons(prev => prev.filter(a => a.id !== addonId))
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete addon'
      setError(message)
      return false
    }
  }, [])

  const toggleAddonActive = useCallback(async (
    addonId: string,
    isActive: boolean
  ): Promise<boolean> => {
    const result = await updateAddon(addonId, { is_active: isActive })
    return result !== null
  }, [updateAddon])

  // ============================================================================
  // MENU ITEM ADDONS (JUNCTION TABLE)
  // ============================================================================

  const getItemAddons = useCallback(async (menuItemId: string) => {
    try {
      const { data, error: fetchError } = await supabase
        .from('menu_item_addons')
        .select(`
          *,
          addon:menu_addons(*)
        `)
        .eq('menu_item_id', menuItemId)

      if (fetchError) throw fetchError
      return data || []
    } catch (err) {
      console.error('Failed to fetch item addons:', err)
      return []
    }
  }, [])

  const linkAddonToItem = useCallback(async (
    menuItemId: string,
    addonId: string,
    options?: {
      is_required?: boolean
      is_default?: boolean
      max_quantity?: number | null
      price_override?: number | null
    }
  ): Promise<boolean> => {
    try {
      const { error: linkError } = await supabase
        .from('menu_item_addons')
        .insert({
          menu_item_id: menuItemId,
          addon_id: addonId,
          is_required: options?.is_required || false,
          is_default: options?.is_default || false,
          max_quantity: options?.max_quantity || null,
          price_override: options?.price_override || null,
        })

      if (linkError) {
        // If it's a unique constraint violation, try updating instead
        if (linkError.code === '23505') {
          const { error: updateError } = await supabase
            .from('menu_item_addons')
            .update({
              is_required: options?.is_required || false,
              is_default: options?.is_default || false,
              max_quantity: options?.max_quantity || null,
              price_override: options?.price_override || null,
            })
            .eq('menu_item_id', menuItemId)
            .eq('addon_id', addonId)

          if (updateError) throw updateError
          return true
        }
        throw linkError
      }
      return true
    } catch (err) {
      console.error('Failed to link addon to item:', err)
      const message = err instanceof Error ? err.message : 'Failed to link addon'
      setError(message)
      return false
    }
  }, [])

  const unlinkAddonFromItem = useCallback(async (
    menuItemId: string,
    addonId: string
  ): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('menu_item_addons')
        .delete()
        .eq('menu_item_id', menuItemId)
        .eq('addon_id', addonId)

      if (deleteError) throw deleteError
      return true
    } catch (err) {
      console.error('Failed to unlink addon from item:', err)
      const message = err instanceof Error ? err.message : 'Failed to unlink addon'
      setError(message)
      return false
    }
  }, [])

  const updateItemAddon = useCallback(async (
    menuItemId: string,
    addonId: string,
    updates: {
      is_required?: boolean
      is_default?: boolean
      max_quantity?: number | null
      price_override?: number | null
    }
  ): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('menu_item_addons')
        .update(updates)
        .eq('menu_item_id', menuItemId)
        .eq('addon_id', addonId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      console.error('Failed to update item addon:', err)
      const message = err instanceof Error ? err.message : 'Failed to update addon link'
      setError(message)
      return false
    }
  }, [])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    // State
    categories,
    items,
    addons,
    isLoading,
    error,

    // Fetch
    fetchCategories,
    fetchItems,
    fetchAddons,
    fetchAll,

    // Categories
    createCategory,
    updateCategory,
    deleteCategory,

    // Items
    createItem,
    updateItem,
    deleteItem,
    toggleItemAvailability,

    // Addons
    createAddon,
    updateAddon,
    deleteAddon,
    toggleAddonActive,

    // Search & Utils
    searchItems,
    getMenuByCategory,

    // Menu Item Addons
    getItemAddons,
    linkAddonToItem,
    unlinkAddonFromItem,
    updateItemAddon,
  }
}

export default useMenu

