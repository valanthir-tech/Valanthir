import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { Table, TableInsert, TableUpdate, TableStatus, Space } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface TableWithSpace extends Table {
  space: Space | null
  current_order?: {
    id: string
    order_number: string
    status: string
    total_amount: number
    guest_count: number | null
    created_at: string
  } | null
}

interface UseTablesOptions {
  restaurantId: string
  autoFetch?: boolean
}

// ============================================================================
// HOOK
// ============================================================================

export function useTables({ restaurantId, autoFetch = true }: UseTablesOptions) {
  const [tables, setTables] = useState<TableWithSpace[]>([])
  const [spaces, setSpaces] = useState<Space[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH TABLES
  // ============================================================================

  const fetchTables = useCallback(async (spaceId?: string) => {
    setIsLoading(true)
    setError(null)

    try {
      let tablesData: any[] = []

      interface RpcResponse<T = unknown> {
        success: boolean
        data?: T
        error?: string
      }

      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        const { data: rpcData, error: rpcError } = await supabase
          .rpc('get_staff_tables', { p_staff_id: currentStaff.id })

        if (rpcError) {
          console.error('[useTables] RPC error fetching tables:', rpcError)
          throw rpcError
        }

        // RPC returns array directly
        tablesData = Array.isArray(rpcData) ? rpcData : []
      } else {
        // Direct query for authenticated users
        let query = supabase
          .from('tables')
          .select(`
            *,
            space:spaces(*)
          `)
          .eq('restaurant_id', restaurantId)
          .eq('is_active', true)
          .order('table_number')

        if (spaceId) {
          query = query.eq('space_id', spaceId)
        }

        const { data, error: fetchError } = await query

        if (fetchError) throw fetchError
        tablesData = data || []
      }

      // For RPC data, we need to fetch spaces separately and join
      if (currentStaff?.id && !user && tablesData.length > 0) {
        // Fetch spaces via RPC for staff
        try {
          const { data: spacesRpcData, error: spacesRpcError } = await supabase
            .rpc('get_staff_spaces', { p_staff_id: currentStaff.id })

          // RPC returns array directly - cast to proper type
          let spacesData: Space[] = []
          
          if (!spacesRpcError && Array.isArray(spacesRpcData)) {
            spacesData = spacesRpcData as Space[]
          } else {
            // Fallback to direct query (may fail due to RLS, but try anyway)
            const { data: fallbackSpaces } = await supabase
              .from('spaces')
              .select('*')
              .eq('restaurant_id', restaurantId)
              .eq('is_active', true)
            spacesData = fallbackSpaces || []
          }

          // Join spaces with tables
          tablesData = tablesData.map((table: any) => {
            const space = spacesData.find((s: Space) => s.id === table.space_id) || null
            return { ...table, space }
          })
        } catch {
          // Continue without spaces - tables will still work
        }
      }

      // Filter by spaceId if provided (for RPC data)
      if (spaceId && tablesData.length > 0) {
        tablesData = tablesData.filter((table: any) => table.space_id === spaceId)
      }

      // For each occupied table, get the current order
      const tablesWithOrders = await Promise.all(
        tablesData.map(async (table) => {
          if (table.status === 'occupied') {
            // For staff, we might need to use RPC for orders too, but let's try direct query first
            const { data: orderData } = await supabase
              .from('orders')
              .select('id, order_number, status, total_amount, guest_count, created_at')
              .eq('table_id', table.id)
              .in('status', ['pending', 'confirmed', 'preparing', 'ready', 'served'])
              .order('created_at', { ascending: false })
              .limit(1)
              .single()

            return { ...table, current_order: orderData }
          }
          return { ...table, current_order: null }
        })
      )

      setTables(tablesWithOrders as TableWithSpace[])
      return tablesWithOrders as TableWithSpace[]
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch tables'
      setError(message)
      console.error('[useTables] Error fetching tables:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, currentStaff?.id, user])

  // ============================================================================
  // FETCH SPACES
  // ============================================================================

  const fetchSpaces = useCallback(async () => {
    try {
      // For staff, spaces query might also be blocked by RLS
      // But spaces are usually readable, so let's try direct query first
      // If it fails, we can create an RPC function later
      const { data, error: fetchError } = await supabase
        .from('spaces')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order')

      if (fetchError) {
        console.error('[useTables] Error fetching spaces:', fetchError)
        // If RLS blocks, return empty array (spaces are optional)
        if (fetchError.code === 'PGRST301' || fetchError.message.includes('permission')) {
          setSpaces([])
          return []
        }
        throw fetchError
      }
      setSpaces(data || [])
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch spaces'
      setError(message)
      console.error('[useTables] Error in fetchSpaces:', err)
      setSpaces([])
      return []
    }
  }, [restaurantId])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchTables()
      fetchSpaces()
    }
  }, [autoFetch, restaurantId, fetchTables, fetchSpaces])

  // ============================================================================
  // UPDATE TABLE STATUS
  // ============================================================================

  const updateTableStatus = useCallback(async (
    tableId: string,
    status: TableStatus
  ): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('tables')
        .update({ status })
        .eq('id', tableId)

      if (updateError) throw updateError

      // Update local state
      setTables(prev => prev.map(t => 
        t.id === tableId ? { ...t, status } : t
      ))

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update table status'
      setError(message)
      return false
    }
  }, [])

  // ============================================================================
  // CREATE TABLE
  // ============================================================================

  const createTable = useCallback(async (
    data: Omit<TableInsert, 'restaurant_id'>
  ): Promise<Table | null> => {
    try {
      const { data: table, error: createError } = await supabase
        .from('tables')
        .insert({
          ...data,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) {
        // Check for unique constraint violation (409 Conflict)
        if (createError.code === '23505' || createError.message?.includes('duplicate') || createError.message?.includes('unique')) {
          throw new Error(`Table number ${data.table_number} already exists. Please use a different table number.`)
        }
        throw createError
      }

      // Refresh tables
      await fetchTables()
      return table
    } catch (err: any) {
      // Handle 409 Conflict HTTP status
      if (err?.status === 409 || err?.code === '23505') {
        const message = `Table number ${data.table_number} already exists. Please use a different table number.`
        setError(message)
        throw new Error(message)
      }
      const message = err instanceof Error ? err.message : 'Failed to create table'
      setError(message)
      throw new Error(message)
    }
  }, [restaurantId, fetchTables])

  // ============================================================================
  // CHECK TABLE NUMBER EXISTS
  // ============================================================================

  const checkTableNumberExists = useCallback(async (
    tableNumber: number,
    excludeTableId?: string
  ): Promise<boolean> => {
    try {
      let query = supabase
        .from('tables')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .eq('table_number', tableNumber)
        .eq('is_active', true)
        .limit(1)

      if (excludeTableId) {
        query = query.neq('id', excludeTableId)
      }

      const { data, error } = await query

      if (error) throw error
      return (data?.length ?? 0) > 0
    } catch (err) {
      console.error('[useTables] Error checking table number:', err)
      return false
    }
  }, [restaurantId])

  // ============================================================================
  // UPDATE TABLE
  // ============================================================================

  const updateTable = useCallback(async (
    tableId: string,
    updates: TableUpdate
  ): Promise<Table | null> => {
    try {
      const { data: table, error: updateError } = await supabase
        .from('tables')
        .update(updates)
        .eq('id', tableId)
        .select()
        .single()

      if (updateError) {
        // Check for unique constraint violation (409 Conflict)
        if (updateError.code === '23505' || updateError.message?.includes('duplicate') || updateError.message?.includes('unique')) {
          throw new Error(`Table number ${updates.table_number} already exists. Please use a different table number.`)
        }
        throw updateError
      }

      // Update local state
      setTables(prev => prev.map(t => 
        t.id === tableId ? { ...t, ...table } : t
      ))

      return table
    } catch (err: any) {
      // Handle 409 Conflict HTTP status
      if (err?.status === 409 || err?.code === '23505') {
        const message = `Table number ${updates.table_number} already exists. Please use a different table number.`
        setError(message)
        throw new Error(message)
      }
      const message = err instanceof Error ? err.message : 'Failed to update table'
      setError(message)
      throw new Error(message)
    }
  }, [])

  // ============================================================================
  // DELETE TABLE
  // ============================================================================

  const deleteTable = useCallback(async (tableId: string): Promise<boolean> => {
    try {
      // First, get the table data before deletion
      const { data: tableData, error: fetchError } = await supabase
        .from('tables')
        .select('*')
        .eq('id', tableId)
        .single()

      if (fetchError) throw fetchError
      if (!tableData) throw new Error('Table not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: tableData.restaurant_id,
          table_name: 'tables',
          record_ids: [tableId],
          record_data: tableData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now mark as inactive (soft delete)
      const { error: deleteError } = await supabase
        .from('tables')
        .update({ is_active: false })
        .eq('id', tableId)

      if (deleteError) throw deleteError

      // Update local state
      setTables(prev => prev.filter(t => t.id !== tableId))
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete table'
      setError(message)
      return false
    }
  }, [])

  // ============================================================================
  // GET AVAILABLE TABLES
  // ============================================================================

  const getAvailableTables = useCallback(async (capacity?: number): Promise<Table[]> => {
    try {
      let query = supabase
        .from('tables')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('status', 'available')
        .eq('is_active', true)
        .order('table_number')

      if (capacity) {
        query = query.gte('capacity', capacity)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      return data || []
    } catch (err) {
      console.error('Failed to get available tables:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // GET TABLE STATS
  // ============================================================================

  const getTableStats = useCallback(() => {
    const available = tables.filter(t => t.status === 'available').length
    const occupied = tables.filter(t => t.status === 'occupied').length
    const reserved = tables.filter(t => t.status === 'reserved').length
    const cleaning = tables.filter(t => t.status === 'cleaning').length

    return {
      total: tables.length,
      available,
      occupied,
      reserved,
      cleaning,
      occupancyRate: tables.length > 0 ? Math.round((occupied / tables.length) * 100) : 0,
    }
  }, [tables])

  // ============================================================================
  // GENERATE QR TOKEN
  // ============================================================================

  const generateQRToken = useCallback(async (tableId: string): Promise<string | null> => {
    try {
      // Call the database function to generate a token
      const { data, error: funcError } = await (supabase.rpc as any)('generate_qr_token')
      
      if (funcError) throw funcError
      
      // Ensure token is a string - handle various return types from RPC
      const token: string = typeof data === 'string' 
        ? data 
        : crypto.randomUUID().replace(/-/g, '').slice(0, 32)
      
      // Update table with token and timestamp
      const { error: updateError } = await supabase
        .from('tables')
        .update({
          qr_code_token: token,
          qr_code_generated_at: new Date().toISOString()
        })
        .eq('id', tableId)

      if (updateError) throw updateError

      // Update local state
      setTables(prev => prev.map(t => 
        t.id === tableId ? { ...t, qr_code_token: token, qr_code_generated_at: new Date().toISOString() } : t
      ))

      return token
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate QR token'
      setError(message)
      return null
    }
  }, [])

  // ============================================================================
  // REGENERATE QR TOKEN
  // ============================================================================

  const regenerateQRToken = useCallback(async (tableId: string): Promise<string | null> => {
    return generateQRToken(tableId)
  }, [generateQRToken])

  // ============================================================================
  // UPLOAD QR CODE IMAGE TO STORAGE
  // ============================================================================

  const uploadQRCodeImage = useCallback(async (
    tableId: string,
    qrCodeDataUrl: string
  ): Promise<string | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    try {
      // Convert data URL to blob
      const response = await fetch(qrCodeDataUrl)
      const blob = await response.blob()

      // Create file path: qr-codes/{restaurantId}/{tableId}.png
      const filePath = `${restaurantId}/${tableId}.png`

      // IMPORTANT: Delete old file first to ensure clean replacement
      // This prevents caching issues where old file persists
      await supabase.storage
        .from('qr-codes')
        .remove([filePath])
      
      // Small delay to ensure deletion is processed
      await new Promise(resolve => setTimeout(resolve, 100))

      // Upload new file to storage
      const { error: uploadError } = await supabase.storage
        .from('qr-codes')
        .upload(filePath, blob, {
          contentType: 'image/png',
          cacheControl: '0', // Disable caching
          upsert: true // Replace if exists
        })

      if (uploadError) {
        console.error('[QR Upload] Upload error:', uploadError)
        throw uploadError
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('qr-codes')
        .getPublicUrl(filePath)

      // Add cache-busting timestamp to force browsers to load new image
      const timestamp = Date.now()
      const publicUrl = `${urlData.publicUrl}?t=${timestamp}`
      
      console.log('[QR Upload] New QR code URL:', publicUrl)

      // Update table with QR code URL and generated timestamp
      const { error: updateError } = await supabase
        .from('tables')
        .update({
          qr_code_url: publicUrl,
          qr_code_generated_at: new Date().toISOString()
        })
        .eq('id', tableId)

      if (updateError) throw updateError

      // Update local state
      setTables(prev => prev.map(t =>
        t.id === tableId 
          ? { ...t, qr_code_url: publicUrl, qr_code_generated_at: new Date().toISOString() } 
          : t
      ))

      return publicUrl
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload QR code'
      setError(message)
      console.error('Error uploading QR code:', err)
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // GET QR CODE URL FOR A TABLE
  // ============================================================================

  const getQRCodeUrl = useCallback((tableId: string): string | null => {
    const table = tables.find(t => t.id === tableId)
    return table?.qr_code_url || null
  }, [tables])

  // ============================================================================
  // INCREMENT QR SCAN COUNT
  // ============================================================================

  const incrementQRScanCount = useCallback(async (tableId: string): Promise<boolean> => {
    try {
      // Direct update instead of RPC - more reliable and properly typed
      const { data: currentTable } = await supabase
        .from('tables')
        .select('qr_scan_count')
        .eq('id', tableId)
        .single()
      
      const currentCount = (currentTable as any)?.qr_scan_count || 0
      
      const { error } = await supabase
        .from('tables')
        .update({ qr_scan_count: currentCount + 1 } as any)
        .eq('id', tableId)
        
      if (error) throw error
      return true
    } catch (err) {
      console.error('Error incrementing QR scan count:', err)
      return false
    }
  }, [])

  // ============================================================================
  // BULK UPDATE TABLE STATUS
  // ============================================================================

  const bulkUpdateTableStatus = useCallback(async (
    tableIds: string[],
    status: TableStatus
  ): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('tables')
        .update({ status })
        .in('id', tableIds)

      if (updateError) throw updateError

      // Update local state
      setTables(prev => prev.map(t => 
        tableIds.includes(t.id) ? { ...t, status } : t
      ))

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to bulk update table status'
      setError(message)
      return false
    }
  }, [])

  // ============================================================================
  // BULK DELETE TABLES
  // ============================================================================

  const bulkDeleteTables = useCallback(async (tableIds: string[]): Promise<boolean> => {
    try {
      // Fetch all tables to be deleted
      const { data: tablesData, error: fetchError } = await supabase
        .from('tables')
        .select('*')
        .in('id', tableIds)

      if (fetchError) throw fetchError
      if (!tablesData || tablesData.length === 0) throw new Error('No tables found for deletion')

      // Get current user ID
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData?.user?.id

      // Move to trash table
      const trashRecords = tablesData.map(table => ({
        restaurant_id: table.restaurant_id,
        table_name: 'tables',
        record_ids: [table.id],
        record_data: table,
        deleted_by: userId
      }))

      const { error: trashError } = await supabase
        .from('trash')
        .insert(trashRecords)

      if (trashError) throw trashError

      // Now mark as inactive (soft delete)
      const { error: deleteError } = await supabase
        .from('tables')
        .update({ is_active: false })
        .in('id', tableIds)

      if (deleteError) throw deleteError

      // Update local state
      setTables(prev => prev.filter(t => !tableIds.includes(t.id)))
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to bulk delete tables'
      setError(message)
      return false
    }
  }, [])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    tables,
    spaces,
    isLoading,
    error,
    fetchTables,
    fetchSpaces,
    createTable,
    updateTable,
    updateTableStatus,
    deleteTable,
    checkTableNumberExists,
    getAvailableTables,
    getTableStats,
    generateQRToken,
    regenerateQRToken,
    bulkUpdateTableStatus,
    bulkDeleteTables,
    uploadQRCodeImage,
    getQRCodeUrl,
    incrementQRScanCount,
  }
}

export default useTables

