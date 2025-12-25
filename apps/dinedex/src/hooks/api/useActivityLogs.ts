import { useState, useCallback, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { Database } from '../../lib/database.types'

type ActivityLog = Database['public']['Tables']['activity_logs']['Row']

interface UseActivityLogsProps {
  restaurantId: string
}

interface ActivityLogWithDetails extends ActivityLog {
  staff?: { display_name: string | null } | null
}

export function useActivityLogs({ restaurantId }: UseActivityLogsProps) {
  const [logs, setLogs] = useState<ActivityLogWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)

  // Fetch activity logs with pagination
  const fetchLogs = useCallback(async (options?: {
    page?: number
    limit?: number
    entityType?: string
    startDate?: string
    endDate?: string
    searchQuery?: string
  }) => {
    if (!restaurantId) return []
    
    const { 
      page = 1, 
      limit = 20, 
      entityType, 
      startDate, 
      endDate,
      searchQuery 
    } = options || {}
    
    setIsLoading(true)
    setError(null)
    
    try {
      let query = supabase
        .from('activity_logs')
        .select(`
          *,
          staff:staff_id ( display_name )
        `, { count: 'exact' })
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      // Apply filters
      if (entityType && entityType !== 'all') {
        query = query.eq('entity_type', entityType)
      }
      
      if (startDate) {
        query = query.gte('created_at', startDate)
      }
      
      if (endDate) {
        query = query.lte('created_at', endDate + 'T23:59:59')
      }
      
      if (searchQuery) {
        query = query.or(`action.ilike.%${searchQuery}%,entity_type.ilike.%${searchQuery}%`)
      }

      const { data, error: fetchError, count } = await query

      if (fetchError) throw fetchError
      
      // Map the data to match the expected type
      const mappedLogs: ActivityLogWithDetails[] = (data || []).map(item => ({
        ...item,
        metadata: item.metadata,
        old_data: item.old_data,
        new_data: item.new_data,
        staff: item.staff as { display_name: string | null } | null
      }))
      
      setLogs(mappedLogs)
      setTotalCount(count || 0)
      return mappedLogs
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch activity logs'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Create a new activity log
  const createLog = useCallback(async (logData: {
    action: string
    entity_type: string
    entity_id?: string
    old_data?: Record<string, unknown>
    new_data?: Record<string, unknown>
    metadata?: Record<string, unknown>
    staff_id?: string
    user_id?: string
  }) => {
    if (!restaurantId) return null
    
    try {
      const { data, error: createError } = await supabase
        .from('activity_logs')
        .insert({
          ...logData,
          restaurant_id: restaurantId,
          old_data: logData.old_data as unknown as null,
          new_data: logData.new_data as unknown as null,
          metadata: logData.metadata as unknown as null
        })
        .select()
        .single()

      if (createError) throw createError
      
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create activity log'
      setError(message)
      return null
    }
  }, [restaurantId])

  // Get unique entity types for filtering
  const getEntityTypes = useCallback(async () => {
    if (!restaurantId) return []
    
    try {
      const { data, error: fetchError } = await supabase
        .from('activity_logs')
        .select('entity_type')
        .eq('restaurant_id', restaurantId)

      if (fetchError) throw fetchError
      
      const uniqueTypes = [...new Set(data?.map(d => d.entity_type) || [])]
      return uniqueTypes
    } catch (err) {
      return []
    }
  }, [restaurantId])

  // Fetch logs on mount
  useEffect(() => {
    if (restaurantId) {
      fetchLogs()
    }
  }, [restaurantId, fetchLogs])

  return {
    logs,
    isLoading,
    error,
    totalCount,
    fetchLogs,
    createLog,
    getEntityTypes
  }
}
