// ============================================================================
// DineLink Website Builder - Main Builder Hook
// ============================================================================

import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type {
  DineLinkWebsite,
  DineLinkBlock,
  BlockType,
  GridPosition,
  ThemeConfig,
  BlockContent,
  BlockSettings,
  BuilderState
} from '../types'
import {
  DEFAULT_THEME,
  DEFAULT_BLOCK_SETTINGS,
  SCROLLABLE_BLOCKS,
  getDefaultBlockContent,
  STARTER_BLOCKS
} from '../constants'
import { getPositionForBlockType } from '../utils/gridHelpers'

// ============================================================================
// HOOK
// ============================================================================

interface UseDineLinkBuilderOptions {
  restaurantId: string
}

export function useDineLinkBuilder({ restaurantId }: UseDineLinkBuilderOptions) {
  // State
  const [website, setWebsite] = useState<DineLinkWebsite | null>(null)
  const [blocks, setBlocks] = useState<DineLinkBlock[]>([])
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [restaurantData, setRestaurantData] = useState<any>(null)

  // ============================================================================
  // LOAD WEBSITE
  // ============================================================================

  const loadWebsite = useCallback(async () => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      // Fetch restaurant data first
      const { data: restaurant, error: restaurantError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', restaurantId)
        .single()

      if (restaurantError) throw restaurantError
      setRestaurantData(restaurant)

      // Fetch website
      const { data: websiteData, error: websiteError } = await (supabase as any)
        .from('dine_link_websites')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .single()

      if (websiteError && websiteError.code !== 'PGRST116') {
        throw websiteError
      }

      if (websiteData) {
        setWebsite(websiteData as unknown as DineLinkWebsite)

        // Fetch blocks
        const { data: blocksData, error: blocksError } = await (supabase as any)
          .from('dine_link_blocks')
          .select('*')
          .eq('website_id', websiteData.id)
          .order('sort_order')

        if (blocksError) throw blocksError
        setBlocks((blocksData || []) as unknown as DineLinkBlock[])
      } else {
        // No website exists yet - will be created on first save
        setWebsite(null)
        setBlocks([])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load website'
      setError(message)
      console.error('[useDineLinkBuilder] Error loading website:', err)
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Load on mount
  useEffect(() => {
    loadWebsite()
  }, [loadWebsite])

  // ============================================================================
  // CREATE WEBSITE
  // ============================================================================

  const createWebsite = useCallback(async (slug: string): Promise<DineLinkWebsite | null> => {
    if (!restaurantId) return null

    try {
      // Get restaurant data for initial values
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('name, logo_url, slug')
        .eq('id', restaurantId)
        .single()

      const websiteSlug = slug || restaurant?.slug || restaurantId.slice(0, 8)

      const { data, error: insertError } = await (supabase as any)
        .from('dine_link_websites')
        .insert({
          restaurant_id: restaurantId,
          slug: websiteSlug,
          site_title: restaurant?.name || 'My Restaurant',
          logo_url: restaurant?.logo_url,
          theme: DEFAULT_THEME,
          is_published: false,
        })
        .select()
        .single()

      if (insertError) throw insertError

      const newWebsite = data as unknown as DineLinkWebsite
      setWebsite(newWebsite)
      setIsDirty(false)

      return newWebsite
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create website'
      setError(message)
      console.error('[useDineLinkBuilder] Error creating website:', err)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE WEBSITE
  // ============================================================================

  const updateWebsite = useCallback(async (updates: Partial<DineLinkWebsite>) => {
    if (!website) return

    // Optimistic update
    setWebsite(prev => prev ? { ...prev, ...updates } : null)
    setIsDirty(true)
  }, [website])

  // ============================================================================
  // UPDATE THEME
  // ============================================================================

  const updateTheme = useCallback((themeUpdates: Partial<ThemeConfig>) => {
    if (!website) return

    const newTheme = { ...website.theme, ...themeUpdates }
    setWebsite(prev => prev ? { ...prev, theme: newTheme } : null)
    setIsDirty(true)
  }, [website])

  // ============================================================================
  // SAVE CHANGES
  // ============================================================================

  const saveChanges = useCallback(async () => {
    if (!isDirty) return

    setIsSaving(true)
    setError(null)

    try {
      if (website) {
        // Update website
        const { error: updateError } = await (supabase as any)
          .from('dine_link_websites')
          .update({
            site_title: website.site_title,
            tagline: website.tagline,
            logo_url: website.logo_url,
            favicon_url: website.favicon_url,
            theme: website.theme,
            meta_title: website.meta_title,
            meta_description: website.meta_description,
            og_image_url: website.og_image_url,
          })
          .eq('id', website.id)

        if (updateError) throw updateError
      }

      setIsDirty(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save changes'
      setError(message)
      console.error('[useDineLinkBuilder] Error saving changes:', err)
    } finally {
      setIsSaving(false)
    }
  }, [website, isDirty])

  // ============================================================================
  // PUBLISH / UNPUBLISH
  // ============================================================================

  const publishWebsite = useCallback(async () => {
    if (!website) return

    setIsSaving(true)
    try {
      const { error: updateError } = await (supabase as any)
        .from('dine_link_websites')
        .update({ is_published: true })
        .eq('id', website.id)

      if (updateError) throw updateError
      setWebsite(prev => prev ? { ...prev, is_published: true } : null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to publish website'
      setError(message)
    } finally {
      setIsSaving(false)
    }
  }, [website])

  const unpublishWebsite = useCallback(async () => {
    if (!website) return

    setIsSaving(true)
    try {
      const { error: updateError } = await (supabase as any)
        .from('dine_link_websites')
        .update({ is_published: false })
        .eq('id', website.id)

      if (updateError) throw updateError
      setWebsite(prev => prev ? { ...prev, is_published: false } : null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to unpublish website'
      setError(message)
    } finally {
      setIsSaving(false)
    }
  }, [website])

  // ============================================================================
  // BLOCK OPERATIONS
  // ============================================================================

  const addBlock = useCallback(async (
    blockType: BlockType,
    position?: GridPosition
  ): Promise<DineLinkBlock | null> => {
    if (!website) return null

    try {
      const gridPosition = position || getPositionForBlockType(blockType, blocks)
      const isScrollable = SCROLLABLE_BLOCKS.includes(blockType)

      // Get default content with restaurant data
      let defaultContent = getDefaultBlockContent(blockType)

      // Pre-populate with restaurant data
      if (restaurantData) {
        switch (blockType) {
          case 'logo':
            defaultContent = {
              ...defaultContent,
              logoUrl: restaurantData.logo_url || '',
              restaurantName: restaurantData.name || '',
            }
            break
          case 'contact':
            defaultContent = {
              ...defaultContent,
              phone: restaurantData.phone || '',
              email: restaurantData.email || '',
              address: restaurantData.address || '',
            }
            break
          case 'hours':
            if (restaurantData.settings?.openingHours) {
              defaultContent = {
                ...defaultContent,
                hours: restaurantData.settings.openingHours,
              }
            }
            break
          case 'social':
            if (restaurantData.settings) {
              defaultContent = {
                ...defaultContent,
                facebook: restaurantData.settings.facebook || '',
                instagram: restaurantData.settings.instagram || '',
                tiktok: restaurantData.settings.tiktok || '',
                googleReview: restaurantData.settings.googleReview || '',
              }
            }
            break
          case 'hero':
            defaultContent = {
              ...defaultContent,
              imageUrl: restaurantData.cover_url || '',
              tagline: restaurantData.tagline || `Welcome to ${restaurantData.name}`,
            }
            break
        }
      }

      const newBlock = {
        website_id: website.id,
        block_type: blockType,
        grid_column: gridPosition.column,
        grid_row: gridPosition.row,
        mobile_grid_column: 'auto',
        mobile_grid_row: 'auto',
        mobile_order: blocks.length,
        content: defaultContent,
        settings: {
          ...DEFAULT_BLOCK_SETTINGS,
          scrollable: isScrollable,
        },
        is_visible: true,
        sort_order: blocks.length,
      }

      const { data, error: insertError } = await (supabase as any)
        .from('dine_link_blocks')
        .insert(newBlock)
        .select()
        .single()

      if (insertError) throw insertError

      const createdBlock = data as unknown as DineLinkBlock
      setBlocks(prev => [...prev, createdBlock])
      return createdBlock
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add block'
      setError(message)
      console.error('[useDineLinkBuilder] Error adding block:', err)
      return null
    }
  }, [website, blocks])

  const updateBlock = useCallback(async (
    blockId: string,
    updates: Partial<DineLinkBlock>
  ) => {
    try {
      // Optimistic update
      setBlocks(prev => prev.map(block =>
        block.id === blockId ? { ...block, ...updates } : block
      ))

      const { error: updateError } = await (supabase as any)
        .from('dine_link_blocks')
        .update(updates)
        .eq('id', blockId)

      if (updateError) throw updateError
    } catch (err) {
      // Revert on error
      await loadWebsite()
      const message = err instanceof Error ? err.message : 'Failed to update block'
      setError(message)
    }
  }, [loadWebsite])

  const updateBlockContent = useCallback(async (
    blockId: string,
    content: BlockContent,
    settings?: Partial<BlockSettings>
  ) => {
    const updates: Partial<DineLinkBlock> = { content }
    if (settings) {
      const block = blocks.find(b => b.id === blockId)
      updates.settings = { ...block?.settings, ...settings } as BlockSettings
    }
    await updateBlock(blockId, updates)
  }, [blocks, updateBlock])

  const deleteBlock = useCallback(async (blockId: string) => {
    try {
      // Optimistic update
      setBlocks(prev => prev.filter(block => block.id !== blockId))
      if (selectedBlockId === blockId) {
        setSelectedBlockId(null)
      }

      const { error: deleteError } = await (supabase as any)
        .from('dine_link_blocks')
        .delete()
        .eq('id', blockId)

      if (deleteError) throw deleteError
    } catch (err) {
      // Revert on error
      await loadWebsite()
      const message = err instanceof Error ? err.message : 'Failed to delete block'
      setError(message)
    }
  }, [selectedBlockId, loadWebsite])

  const duplicateBlock = useCallback(async (blockId: string): Promise<DineLinkBlock | null> => {
    const block = blocks.find(b => b.id === blockId)
    if (!block || !website) return null

    try {
      const position = getPositionForBlockType(block.block_type, blocks)

      const newBlock = {
        website_id: website.id,
        block_type: block.block_type,
        grid_column: position.column,
        grid_row: position.row,
        mobile_grid_column: 'auto',
        mobile_grid_row: 'auto',
        mobile_order: blocks.length,
        content: { ...block.content },
        settings: { ...block.settings },
        is_visible: true,
        sort_order: blocks.length,
      }

      const { data, error: insertError } = await (supabase as any)
        .from('dine_link_blocks')
        .insert(newBlock)
        .select()
        .single()

      if (insertError) throw insertError

      const createdBlock = data as unknown as DineLinkBlock
      setBlocks(prev => [...prev, createdBlock])
      return createdBlock
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to duplicate block'
      setError(message)
      return null
    }
  }, [blocks, website])

  const reorderBlocks = useCallback(async (orderedBlockIds: string[]) => {
    try {
      // Optimistic update
      const reorderedBlocks = orderedBlockIds
        .map((id, index) => {
          const block = blocks.find(b => b.id === id)
          return block ? { ...block, sort_order: index, mobile_order: index } : null
        })
        .filter((b): b is DineLinkBlock => b !== null)

      setBlocks(reorderedBlocks)

      // Update in database
      const updates = orderedBlockIds.map((id, index) =>
        (supabase as any)
          .from('dine_link_blocks')
          .update({ sort_order: index, mobile_order: index })
          .eq('id', id)
      )

      await Promise.all(updates)
    } catch (err) {
      // Revert on error
      await loadWebsite()
      const message = err instanceof Error ? err.message : 'Failed to reorder blocks'
      setError(message)
    }
  }, [blocks, loadWebsite])

  const updateBlocksLayout = useCallback(async (updates: { id: string; x: number; y: number; w: number; h: number }[]) => {
    if (!updates.length) return

    try {
      // Helper to create grid position string
      const createPos = (start: number, span: number) => `${start} / ${start + span}`

      // Optimistic update
      setBlocks(prev => {
        const newBlocks = [...prev]
        updates.forEach(update => {
          const blockIndex = newBlocks.findIndex(b => b.id === update.id)
          if (blockIndex !== -1) {
            const colStart = update.x + 1
            const rowStart = update.y + 1
            newBlocks[blockIndex] = {
              ...newBlocks[blockIndex],
              grid_column: createPos(colStart, update.w),
              grid_row: createPos(rowStart, update.h)
            }
          }
        })
        return newBlocks
      })

      // Update in database
      const dbUpdates = updates.map(update => {
        const colStart = update.x + 1
        const rowStart = update.y + 1
        return (supabase as any)
          .from('dine_link_blocks')
          .update({
            grid_column: createPos(colStart, update.w),
            grid_row: createPos(rowStart, update.h)
          })
          .eq('id', update.id)
      })

      await Promise.all(dbUpdates)
      setIsDirty(true)
    } catch (err) {
      // Revert on error
      await loadWebsite()
      const message = err instanceof Error ? err.message : 'Failed to update layout'
      setError(message)
    }
  }, [loadWebsite])

  // ============================================================================
  // INITIALIZE WITH STARTER BLOCKS
  // ============================================================================

  const initializeWithStarterBlocks = useCallback(async () => {
    if (!website || blocks.length > 0) return

    try {
      for (const blockType of STARTER_BLOCKS) {
        await addBlock(blockType)
      }
    } catch (err) {
      console.error('[useDineLinkBuilder] Error initializing starter blocks:', err)
    }
  }, [website, blocks, addBlock])

  // ============================================================================
  // UI ACTIONS
  // ============================================================================

  const selectBlock = useCallback((blockId: string | null) => {
    setSelectedBlockId(blockId)
  }, [])

  const discardChanges = useCallback(() => {
    loadWebsite()
    setIsDirty(false)
  }, [loadWebsite])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // ============================================================================
  // SELECTED BLOCK HELPER
  // ============================================================================

  const selectedBlock = blocks.find(b => b.id === selectedBlockId) || null

  // Theme (derived from website or default)
  const theme = website?.theme || DEFAULT_THEME

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    // State
    website,
    blocks,
    selectedBlockId,
    selectedBlock,
    theme,
    isLoading,
    isSaving,
    isDirty,
    hasUnsavedChanges: isDirty,
    error,

    // Website actions
    createWebsite,
    updateWebsite,
    updateTheme,
    saveChanges,
    publishWebsite,
    unpublishWebsite,
    loadWebsite,

    // Block actions
    addBlock,
    updateBlock,
    updateBlockContent,
    deleteBlock,
    duplicateBlock,
    reorderBlocks,
    updateBlocksLayout,
    initializeWithStarterBlocks,

    // UI actions
    selectBlock,
    discardChanges,
    clearError,
  }
}
