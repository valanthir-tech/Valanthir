import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Reservation, ReservationStatus } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface ReservationWithRelations extends Reservation {
  customer?: { name: string; phone: string | null; email: string | null } | null
  table?: { table_number: number; name: string | null; capacity: number } | null
  confirmed_by_staff?: { display_name: string | null } | null
}

interface UseReservationsOptions {
  restaurantId: string
  autoFetch?: boolean
}

interface ReservationFilters {
  status?: ReservationStatus | ReservationStatus[]
  dateFrom?: string
  dateTo?: string
  tableId?: string
  customerId?: string
}

type ReservationInsert = {
  restaurant_id: string
  party_size: number
  reservation_date: string
  reservation_time: string
  guest_name?: string | null
  guest_phone?: string | null
  guest_email?: string | null
  table_id?: string | null
  customer_id?: string | null
  special_requests?: string | null
  notes?: string | null
  duration_minutes?: number | null
  status?: ReservationStatus
  confirmed_at?: string | null
  confirmed_by?: string | null
  seated_at?: string | null
  completed_at?: string | null
}

type ReservationUpdate = Partial<Omit<ReservationInsert, 'restaurant_id'>>

// ============================================================================
// HOOK
// ============================================================================

export function useReservations({ restaurantId, autoFetch = false }: UseReservationsOptions) {
  const [reservations, setReservations] = useState<ReservationWithRelations[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // FETCH RESERVATIONS
  // ============================================================================

  const fetchReservations = useCallback(async (filters?: ReservationFilters) => {
    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('reservations')
        .select(`
          *,
          customer:customers(name, phone, email),
          table:tables(table_number, name, capacity),
          confirmed_by_staff:staff!reservations_confirmed_by_fkey(display_name)
        `)
        .eq('restaurant_id', restaurantId)
        .order('reservation_date', { ascending: true })
        .order('reservation_time', { ascending: true })

      // Apply filters
      if (filters?.status) {
        if (Array.isArray(filters.status)) {
          query = query.in('status', filters.status)
        } else {
          query = query.eq('status', filters.status)
        }
      }

      if (filters?.dateFrom) {
        query = query.gte('reservation_date', filters.dateFrom)
      }

      if (filters?.dateTo) {
        query = query.lte('reservation_date', filters.dateTo)
      }

      if (filters?.tableId) {
        query = query.eq('table_id', filters.tableId)
      }

      if (filters?.customerId) {
        query = query.eq('customer_id', filters.customerId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setReservations((data as unknown as ReservationWithRelations[]) || [])
      
      return (data as unknown as ReservationWithRelations[])
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch reservations'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // GET SINGLE RESERVATION
  // ============================================================================

  const getReservation = useCallback(async (reservationId: string): Promise<ReservationWithRelations | null> => {
    try {
      const { data, error: fetchError } = await supabase
        .from('reservations')
        .select(`
          *,
          customer:customers(*),
          table:tables(*),
          confirmed_by_staff:staff!reservations_confirmed_by_fkey(*)
        `)
        .eq('id', reservationId)
        .single()

      if (fetchError) throw fetchError
      return data as unknown as ReservationWithRelations
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch reservation'
      setError(message)
      return null
    }
  }, [])

  // ============================================================================
  // CREATE RESERVATION
  // ============================================================================

  const createReservation = useCallback(async (
    reservationData: Omit<ReservationInsert, 'restaurant_id'>
  ): Promise<Reservation | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: insertError } = await supabase
        .from('reservations')
        .insert({
          ...reservationData,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (insertError) throw insertError
      
      // Refresh the list
      await fetchReservations()
      
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create reservation'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchReservations])

  // ============================================================================
  // UPDATE RESERVATION
  // ============================================================================

  const updateReservation = useCallback(async (
    reservationId: string,
    updates: ReservationUpdate
  ): Promise<Reservation | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: updateError } = await supabase
        .from('reservations')
        .update(updates)
        .eq('id', reservationId)
        .select()
        .single()

      if (updateError) throw updateError
      
      // Refresh the list
      await fetchReservations()
      
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update reservation'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [fetchReservations])

  // ============================================================================
  // UPDATE RESERVATION STATUS
  // ============================================================================

  const updateReservationStatus = useCallback(async (
    reservationId: string,
    status: ReservationStatus,
    staffId?: string
  ): Promise<boolean> => {
    const updates: ReservationUpdate = { status }

    // Add appropriate timestamp
    const now = new Date().toISOString()
    switch (status) {
      case 'confirmed':
        updates.confirmed_at = now
        if (staffId) updates.confirmed_by = staffId
        break
      case 'seated':
        updates.seated_at = now
        break
      case 'completed':
        updates.completed_at = now
        break
    }

    const result = await updateReservation(reservationId, updates as ReservationUpdate)
    return result !== null
  }, [updateReservation])

  // ============================================================================
  // DELETE RESERVATION
  // ============================================================================

  const deleteReservation = useCallback(async (reservationId: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      // First, get the reservation data before deletion
      const { data: reservationData, error: fetchError } = await supabase
        .from('reservations')
        .select('*')
        .eq('id', reservationId)
        .single()

      if (fetchError) throw fetchError
      if (!reservationData) throw new Error('Reservation not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: reservationData.restaurant_id,
          table_name: 'reservations',
          record_ids: [reservationId],
          record_data: reservationData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from reservations table
      const { error: deleteError } = await supabase
        .from('reservations')
        .delete()
        .eq('id', reservationId)

      if (deleteError) throw deleteError
      
      // Refresh the list
      await fetchReservations()
      
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete reservation'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchReservations])

  // ============================================================================
  // GET TODAY'S RESERVATIONS
  // ============================================================================

  const getTodayReservations = useCallback(async (): Promise<ReservationWithRelations[]> => {
    const today = new Date().toISOString().split('T')[0]
    return fetchReservations({ dateFrom: today, dateTo: today })
  }, [fetchReservations])

  // ============================================================================
  // GET UPCOMING RESERVATIONS
  // ============================================================================

  const getUpcomingReservations = useCallback(async (days: number = 7): Promise<ReservationWithRelations[]> => {
    const today = new Date()
    const future = new Date()
    future.setDate(today.getDate() + days)
    
    return fetchReservations({
      dateFrom: today.toISOString().split('T')[0],
      dateTo: future.toISOString().split('T')[0],
      status: ['pending', 'confirmed']
    })
  }, [fetchReservations])

  // ============================================================================
  // SETUP REALTIME SUBSCRIPTION
  // ============================================================================

  useEffect(() => {
    if (!restaurantId) return

    const channel = supabase
      .channel(`reservations:${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reservations',
          filter: `restaurant_id=eq.${restaurantId}`
        },
        () => {
          // Refetch on any change
          fetchReservations()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId, fetchReservations])

  // ============================================================================
  // AUTO FETCH ON MOUNT
  // ============================================================================

  useEffect(() => {
    if (autoFetch && restaurantId) {
      fetchReservations()
    }
  }, [autoFetch, restaurantId, fetchReservations])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    reservations,
    isLoading,
    error,
    fetchReservations,
    getReservation,
    createReservation,
    updateReservation,
    updateReservationStatus,
    deleteReservation,
    getTodayReservations,
    getUpcomingReservations,
  }
}

export default useReservations
