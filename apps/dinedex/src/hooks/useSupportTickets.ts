import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/database.types'

type SupportTicketRow = Database['public']['Tables']['support_tickets']['Row']
type SupportTicketInsert = Database['public']['Tables']['support_tickets']['Insert']
type SupportTicketUpdate = Database['public']['Tables']['support_tickets']['Update']

export interface SupportTicket extends SupportTicketRow {}

export function useSupportTickets(restaurantId: string) {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchTickets = async () => {
    if (!restaurantId) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const { data, error: fetchError } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setTickets(data || [])
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }

  const createTicket = async (ticket: Omit<SupportTicketInsert, 'restaurant_id' | 'user_id'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const insertData: SupportTicketInsert = {
        ...ticket,
        restaurant_id: restaurantId,
        user_id: user?.id || null,
        attachments: ticket.attachments || null
      }
      
      const { data, error: createError } = await supabase
        .from('support_tickets')
        .insert(insertData)
        .select()
        .single()

      if (createError) throw createError
      setTickets(prev => [data, ...prev])
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  const updateTicket = async (id: string, updates: SupportTicketUpdate) => {
    try {
      const { data, error: updateError } = await supabase
        .from('support_tickets')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (updateError) throw updateError
      setTickets(prev => prev.map(t => t.id === id ? data : t))
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  const deleteTicket = async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('support_tickets')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError
      setTickets(prev => prev.filter(t => t.id !== id))
      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [restaurantId])

  return {
    tickets,
    isLoading,
    error,
    createTicket,
    updateTicket,
    deleteTicket,
    refetch: fetchTickets
  }
}
