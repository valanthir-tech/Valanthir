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

      const tableName = trashItem.table_name as keyof Database['public']['Tables']
      const recordIds = trashItem.record_ids || []
      
      // For tables with soft-delete (is_active), we just reactivate them
      // instead of inserting, since the record still exists
      const softDeleteTables = ['tables', 'spaces', 'menu_items', 'menu_categories', 'staff', 'customers', 'departments']
      
      if (softDeleteTables.includes(tableName)) {
        // Reactivate the existing record(s)
        for (const recordId of recordIds) {
          const { error: updateError } = await supabase
            .from(tableName)
            .update({ is_active: true })
            .eq('id', recordId)

          if (updateError) {
            console.error(`Failed to reactivate ${tableName} record ${recordId}:`, updateError)
            throw updateError
          }
        }
      } else {
        // For non-soft-delete tables, insert the record back
        const { error: insertError } = await supabase
          .from(tableName)
          .insert(trashItem.record_data as any)

        if (insertError) throw insertError
      }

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

  // Fetch orphaned soft-deleted records (is_active = false but not in trash)
  const fetchOrphanedRecords = useCallback(async () => {
    if (!restaurantId) return []
    
    try {
      // Check for soft-deleted tables not in trash
      const { data: inactiveTables, error: tablesError } = await supabase
        .from('tables')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', false)

      if (tablesError) throw tablesError

      // Get all table IDs that are in trash
      const { data: trashItems, error: trashError } = await supabase
        .from('trash')
        .select('record_ids')
        .eq('restaurant_id', restaurantId)
        .eq('table_name', 'tables')

      if (trashError) throw trashError

      // Extract all table IDs from trash
      const trashTableIds = new Set(
        (trashItems || []).flatMap(item => item.record_ids || [])
      )

      // Find orphaned tables (inactive but not in trash)
      const orphanedTables = (inactiveTables || []).filter(
        table => !trashTableIds.has(table.id)
      )

      return orphanedTables
    } catch (err) {
      console.error('Failed to fetch orphaned records:', err)
      return []
    }
  }, [restaurantId])

  // Add orphaned record to trash (so it can be restored or permanently deleted)
  const addOrphanedToTrash = useCallback(async (tableName: string, recordId: string, recordData: any) => {
    if (!restaurantId) return false
    
    try {
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: tableName,
          record_ids: [recordId],
          record_data: recordData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError
      
      // Refresh items
      await fetchItems()
      return true
    } catch (err) {
      console.error('Failed to add orphaned record to trash:', err)
      return false
    }
  }, [restaurantId, fetchItems])

  // Restore orphaned record directly (reactivate it)
  const restoreOrphanedRecord = useCallback(async (tableName: string, recordId: string) => {
    if (!restaurantId) return false
    
    try {
      const { error: updateError } = await supabase
        .from(tableName as any)
        .update({ is_active: true })
        .eq('id', recordId)

      if (updateError) throw updateError
      
      return true
    } catch (err) {
      console.error('Failed to restore orphaned record:', err)
      return false
    }
  }, [restaurantId])

  // Permanently delete orphaned record
  const deleteOrphanedRecord = useCallback(async (tableName: string, recordId: string) => {
    if (!restaurantId) return false
    
    try {
      const { error: deleteError } = await supabase
        .from(tableName as any)
        .delete()
        .eq('id', recordId)

      if (deleteError) throw deleteError
      
      return true
    } catch (err) {
      console.error('Failed to delete orphaned record:', err)
      return false
    }
  }, [restaurantId])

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
    calculateDaysRemaining,
    fetchOrphanedRecords,
    addOrphanedToTrash,
    restoreOrphanedRecord,
    deleteOrphanedRecord
  }
}
