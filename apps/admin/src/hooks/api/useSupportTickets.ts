import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface SupportTicket {
    id: string
    ticket_number: string
    subject: string
    description: string
    category: string
    status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed'
    priority: 'low' | 'medium' | 'high' | 'urgent'
    restaurant_id: string | null
    created_by: string | null
    assigned_to: string | null
    created_at: string
    updated_at: string
    resolved_at: string | null
    closed_at: string | null
    restaurants?: { id: string; name: string } | null
    profiles?: { id: string; full_name: string; email: string } | null
}

export interface TicketReply {
    id: string
    ticket_id: string
    message: string
    is_internal: boolean
    author_id: string | null
    author_type: 'customer' | 'support' | 'system'
    created_at: string
    profiles?: { id: string; full_name: string; email: string } | null
}

interface UseSupportTicketsOptions {
    status?: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed' | 'all'
    priority?: 'low' | 'medium' | 'high' | 'urgent' | 'all'
    limit?: number
}

export function useSupportTickets(options: UseSupportTicketsOptions = {}) {
    const { status = 'all', priority = 'all', limit = 50 } = options

    const [tickets, setTickets] = useState<SupportTicket[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchTickets = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            // Cast supabase to any
            let query = (supabase as any)
                .from('support_tickets')
                .select(`
          *,
          restaurants:restaurant_id (id, name),
          profiles:created_by (id, full_name, email)
        `)
                .order('created_at', { ascending: false })
                .limit(limit)

            if (status !== 'all') {
                query = query.eq('status', status)
            }

            if (priority !== 'all') {
                query = query.eq('priority', priority)
            }

            const { data, error: fetchError } = await query

            if (fetchError) throw fetchError

            setTickets(data as unknown as SupportTicket[] || [])
        } catch (err: any) {
            console.error('Failed to fetch tickets:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [status, priority, limit])

    useEffect(() => {
        fetchTickets()
    }, [fetchTickets])

    return { tickets, loading, error, refetch: fetchTickets }
}

export function useTicketDetails(ticketId: string | null) {
    const [ticket, setTicket] = useState<SupportTicket | null>(null)
    const [replies, setReplies] = useState<TicketReply[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchDetails = useCallback(async () => {
        if (!ticketId) return

        setLoading(true)
        setError(null)
        try {
            // Fetch Ticket
            const { data: ticketData, error: ticketError } = await (supabase as any)
                .from('support_tickets')
                .select(`
                *,
                restaurants:restaurant_id (id, name),
                profiles:created_by (id, full_name, email)
            `)
                .eq('id', ticketId)
                .single()

            if (ticketError) throw ticketError
            setTicket(ticketData as unknown as SupportTicket)

            // Fetch Replies
            const { data: repliesData, error: repliesError } = await (supabase as any)
                .from('ticket_replies')
                .select(`
                *,
                profiles:author_id (id, full_name, email)
            `)
                .eq('ticket_id', ticketId)
                .order('created_at', { ascending: true })

            if (repliesError) throw repliesError
            setReplies(repliesData as unknown as TicketReply[] || [])

        } catch (err: any) {
            console.error('Failed to fetch ticket details:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [ticketId])

    useEffect(() => {
        fetchDetails()
    }, [fetchDetails])

    return { ticket, replies, loading, error, refetch: fetchDetails }
}

export function useUpdateTicketStatus() {
    const [loading, setLoading] = useState(false)

    const updateStatus = async (
        ticketId: string,
        newStatus: SupportTicket['status']
    ) => {
        setLoading(true)

        try {
            const updates: Partial<SupportTicket> = {
                status: newStatus,
                updated_at: new Date().toISOString()
            }

            if (newStatus === 'resolved') {
                updates.resolved_at = new Date().toISOString()
            } else if (newStatus === 'closed') {
                updates.closed_at = new Date().toISOString()
            }

            const { error } = await (supabase as any)
                .from('support_tickets')
                .update(updates)
                .eq('id', ticketId)

            if (error) throw error
            return { success: true }
        } catch (err: any) {
            return { success: false, error: err.message }
        } finally {
            setLoading(false)
        }
    }

    return { updateStatus, loading }
}

export function useCreateTicketReply() {
    const [loading, setLoading] = useState(false)

    const createReply = async (
        ticketId: string,
        message: string,
        isInternal: boolean = false
    ) => {
        setLoading(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()

            const { error } = await (supabase as any)
                .from('ticket_replies')
                .insert({
                    ticket_id: ticketId,
                    message,
                    is_internal: isInternal,
                    author_id: user?.id,
                    author_type: 'support'
                })

            if (error) throw error

            await (supabase as any)
                .from('support_tickets')
                .update({ updated_at: new Date().toISOString() })
                .eq('id', ticketId)

            return { success: true }
        } catch (err: any) {
            return { success: false, error: err.message }
        } finally {
            setLoading(false)
        }
    }

    return { createReply, loading }
}
