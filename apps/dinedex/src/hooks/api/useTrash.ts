import { useState, useCallback, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { Database } from '../../lib/database.types'

interface UseTrashProps {
  restaurantId: string
}

interface TrashItem {
  id: string
  restaurant_id: string
  table_name: string
  record_ids: string[]
  record_data: any
  deleted_by: string | null
  deleted_at: string
  expires_at: string
  created_at: string | null
  countdown?: number
}

export function useTrash({ restaurantId }: UseTrashProps) {
  const [items, setItems] = useState<TrashItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Calculate days remaining until expiration
  const calculateDaysRemaining = (expiresAt: string): number => {
    const now = new Date()
    const expireDate = new Date(expiresAt)
    const diffTime = expireDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  // Fetch trash items
  const fetchItems = useCallback(async (options?: {
    tableName?: string
    status?: string
  }) => {
    if (!restaurantId) return []
    
    const { tableName } = options || {}
    
    setIsLoading(true)
    setError(null)
    
    try {
      let query = supabase
        .from('trash')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (tableName && tableName !== 'All') {
        query = query.eq('table_name', tableName)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      
      // Add calculated countdown
      const itemsWithCountdown = (data || []).map(item => ({
        ...item,
        countdown: calculateDaysRemaining(item.expires_at)
      }))
      
      setItems(itemsWithCountdown)
      return itemsWithCountdown
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch trash items'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Get unique table names for filtering
  const getTableNames = useCallback(async () => {
    if (!restaurantId) return []
    
    try {
      const { data, error: fetchError } = await supabase
        .from('trash')
        .select('table_name')
        .eq('restaurant_id', restaurantId)

      if (fetchError) throw fetchError
      
      const uniqueNames = [...new Set(data?.map(d => d.table_name) || [])]
      return uniqueNames
    } catch (err) {
      return []
    }
  }, [restaurantId])

  // Restore an item from trash
  const restoreItem = useCallback(async (id: string) => {
    try {
      // Get the trash item
      const { data: trashItem, error: fetchError } = await supabase
        .from('trash')
        .select('*')
        .eq('id', id)
        .eq('restaurant_id', restaurantId)
        .single()

      if (fetchError) throw fetchError
      if (!trashItem) throw new Error('Item not found in trash')

      // Restore the record to its original table
      const tableName = trashItem.table_name as keyof Database['public']['Tables']
      const { error: insertError } = await supabase
        .from(tableName)
        .insert(trashItem.record_data as any)

      if (insertError) throw insertError

      // Remove from trash
      const { error: deleteError } = await supabase
        .from('trash')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError
      
      // Refresh the list
      await fetchItems()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to restore item'
      setError(message)
      return false
    }
  }, [restaurantId, fetchItems])

  // Permanently delete an item
  const permanentlyDelete = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('trash')
        .delete()
        .eq('id', id)
        .eq('restaurant_id', restaurantId)

      if (deleteError) throw deleteError
      
      // Refresh the list
      await fetchItems()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete item'
      setError(message)
      return false
    }
  }, [restaurantId, fetchItems])

  // Fetch items on mount
  useEffect(() => {
    if (restaurantId) {
      fetchItems()
    }
  }, [restaurantId, fetchItems])

  // Get counts by table name
  const getCountByTable = (tableName: string) => {
    return items.filter(item => item.table_name === tableName).length
  }

  // Get items expiring soon (3 days or less)
  const getExpiringSoon = () => {
    return items.filter(item => calculateDaysRemaining(item.expires_at) <= 3).length
  }

  return {
    items,
    isLoading,
    error,
    fetchItems,
    getTableNames,
    restoreItem,
    permanentlyDelete,
    getCountByTable,
    getExpiringSoon,
    calculateDaysRemaining
  }
}
