import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Space, SpaceInsert, SpaceUpdate } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

export type SpaceStatus = 'available' | 'occupied' | 'reserved' | 'maintenance'

interface SpaceWithStats extends Space {
  tables_count: number
  available_tables: number
  occupied_tables: number
  status: SpaceStatus
  features: string[]
}

interface UseSpacesOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useSpaces({ restaurantId, autoFetch = true }: UseSpacesOptions) {
  const [spaces, setSpaces] = useState<SpaceWithStats[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // FETCH SPACES WITH STATS
  // ============================================================================

  const fetchSpaces = useCallback(async () => {
    if (!restaurantId) return []
    
    setIsLoading(true)
    setError(null)

    try {
      // Fetch spaces
      const { data: spacesData, error: spacesError } = await supabase
        .from('spaces')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order')

      if (spacesError) throw spacesError

      // Fetch tables to compute stats per space
      const { data: tablesData, error: tablesError } = await supabase
        .from('tables')
        .select('id, space_id, status')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)

      if (tablesError) throw tablesError

      // Compute stats for each space
      const spacesWithStats: SpaceWithStats[] = (spacesData || []).map(space => {
        const spaceTables = (tablesData || []).filter(t => t.space_id === space.id)
        const availableTables = spaceTables.filter(t => t.status === 'available').length
        const occupiedTables = spaceTables.filter(t => t.status === 'occupied').length
        const reservedTables = spaceTables.filter(t => t.status === 'reserved').length

        // Determine space status based on tables
        let status: SpaceStatus = 'available'
        if (spaceTables.length === 0) {
          status = 'available'
        } else if (occupiedTables === spaceTables.length) {
          status = 'occupied'
        } else if (reservedTables > 0 && availableTables === 0) {
          status = 'reserved'
        } else if (availableTables > 0) {
          status = 'available'
        }

        // Parse features from description (comma-separated)
        const features = space.description
          ? space.description.split(',').map(f => f.trim()).filter(Boolean)
          : []

        return {
          ...space,
          tables_count: spaceTables.length,
          available_tables: availableTables,
          occupied_tables: occupiedTables,
          status,
          features
        }
      })

      setSpaces(spacesWithStats)
      return spacesWithStats
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch spaces'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchSpaces()
    }
  }, [autoFetch, restaurantId, fetchSpaces])

  // ============================================================================
  // REAL-TIME SUBSCRIPTION
  // ============================================================================

  useEffect(() => {
    if (!restaurantId) return

    const channel = supabase
      .channel(`spaces-${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'spaces',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          fetchSpaces()
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tables',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          // Refetch spaces when tables change (to update counts)
          fetchSpaces()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId, fetchSpaces])

  // ============================================================================
  // CREATE SPACE
  // ============================================================================

  const createSpace = useCallback(async (
    data: Omit<SpaceInsert, 'restaurant_id'>
  ): Promise<Space | null> => {
    try {
      const { data: space, error: createError } = await supabase
        .from('spaces')
        .insert({
          ...data,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) throw createError

      // Refresh spaces
      await fetchSpaces()
      return space
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create space'
      setError(message)
      return null
    }
  }, [restaurantId, fetchSpaces])

  // ============================================================================
  // UPDATE SPACE
  // ============================================================================

  const updateSpace = useCallback(async (
    spaceId: string,
    updates: SpaceUpdate
  ): Promise<Space | null> => {
    try {
      const { data: space, error: updateError } = await supabase
        .from('spaces')
        .update(updates)
        .eq('id', spaceId)
        .select()
        .single()

      if (updateError) throw updateError

      // Refresh spaces
      await fetchSpaces()
      return space
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update space'
      setError(message)
      return null
    }
  }, [fetchSpaces])

  // ============================================================================
  // DELETE SPACE (soft delete)
  // ============================================================================

  const deleteSpace = useCallback(async (spaceId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // First, check if space has any tables
      const { data: tablesData, error: tablesError } = await supabase
        .from('tables')
        .select('id')
        .eq('space_id', spaceId)
        .eq('is_active', true)

      if (tablesError) throw tablesError

      if (tablesData && tablesData.length > 0) {
        return {
          success: false,
          error: `Cannot delete space: ${tablesData.length} table(s) are assigned to this space. Please reassign or delete the tables first.`
        }
      }

      // Get the space data before deletion
      const { data: spaceData, error: fetchError } = await supabase
        .from('spaces')
        .select('*')
        .eq('id', spaceId)
        .single()

      if (fetchError) throw fetchError
      if (!spaceData) throw new Error('Space not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: spaceData.restaurant_id,
          table_name: 'spaces',
          record_ids: [spaceId],
          record_data: spaceData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now mark as inactive (soft delete)
      const { error: deleteError } = await supabase
        .from('spaces')
        .update({ is_active: false })
        .eq('id', spaceId)

      if (deleteError) throw deleteError

      // Update local state
      setSpaces(prev => prev.filter(s => s.id !== spaceId))
      return { success: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete space'
      setError(message)
      return { success: false, error: message }
    }
  }, [])

  // ============================================================================
  // GET SPACE STATS
  // ============================================================================

  const getSpaceStats = useCallback(() => {
    const totalCapacity = spaces.reduce((sum, s) => sum + (s.capacity || 0), 0)
    const totalTables = spaces.reduce((sum, s) => sum + s.tables_count, 0)
    const availableSpaces = spaces.filter(s => s.status === 'available').length
    const occupiedSpaces = spaces.filter(s => s.status === 'occupied').length
    const reservedSpaces = spaces.filter(s => s.status === 'reserved').length

    return {
      total: spaces.length,
      available: availableSpaces,
      occupied: occupiedSpaces,
      reserved: reservedSpaces,
      totalCapacity,
      totalTables,
    }
  }, [spaces])

  // ============================================================================
  // GET UNIQUE FLOORS
  // ============================================================================

  const getFloors = useCallback(() => {
    const floors = new Set<string>()
    spaces.forEach(space => {
      const floorName = space.floor_number === 0 
        ? 'Ground Floor' 
        : space.floor_number === 1 
          ? 'First Floor' 
          : space.floor_number === -1 
            ? 'Rooftop' 
            : `Floor ${space.floor_number}`
      floors.add(floorName)
    })
    return Array.from(floors)
  }, [spaces])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    spaces,
    isLoading,
    error,
    fetchSpaces,
    createSpace,
    updateSpace,
    deleteSpace,
    getSpaceStats,
    getFloors,
  }
}

export default useSpaces
