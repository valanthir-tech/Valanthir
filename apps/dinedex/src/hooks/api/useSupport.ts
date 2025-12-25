import { useState, useCallback, useEffect } from 'react'
import { useRestaurant } from './useRestaurant'

export interface SupportTicket {
  id: string
  ticketNo: string
  issueType: string
  subject: string
  description: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed'
  reportedAt: string
  updatedAt: string
  attachmentUrl?: string
}

interface SupportConfig {
  tickets: SupportTicket[]
  lastTicketNumber: number
}

interface UseSupportProps {
  restaurantId: string
}

export function useSupport({ restaurantId }: UseSupportProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const { getSettings, updateSettings } = useRestaurant({ restaurantId })

  // Generate ticket number
  const generateTicketNo = (lastNumber: number) => {
    const nextNumber = lastNumber + 1
    return `TKT-${String(nextNumber).padStart(3, '0')}`
  }

  // Load tickets from settings
  const fetchTickets = useCallback(async () => {
    if (!restaurantId) return []
    
    setIsLoading(true)
    setError(null)
    
    try {
      const settings = await getSettings()
      const supportConfig = settings?.support_config as SupportConfig | undefined
      const loadedTickets = supportConfig?.tickets || []
      setTickets(loadedTickets)
      return loadedTickets
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch tickets'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, getSettings])

  // Save tickets to settings
  const saveTickets = useCallback(async (updatedTickets: SupportTicket[], lastTicketNumber: number) => {
    if (!restaurantId) return false
    
    try {
      const success = await updateSettings({
        support_config: {
          tickets: updatedTickets,
          lastTicketNumber
        }
      })
      
      if (success) {
        setTickets(updatedTickets)
      }
      return success
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save tickets'
      setError(message)
      return false
    }
  }, [restaurantId, updateSettings])

  // Create a new ticket
  const createTicket = useCallback(async (ticketData: {
    issueType: string
    subject: string
    description: string
    priority: 'Low' | 'Medium' | 'High' | 'Critical'
    attachmentUrl?: string
  }) => {
    const settings = await getSettings()
    const supportConfig = settings?.support_config as SupportConfig | undefined
    const lastNumber = supportConfig?.lastTicketNumber || 0
    
    const newTicket: SupportTicket = {
      id: crypto.randomUUID(),
      ticketNo: generateTicketNo(lastNumber),
      issueType: ticketData.issueType,
      subject: ticketData.subject,
      description: ticketData.description,
      priority: ticketData.priority,
      status: 'Open',
      reportedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachmentUrl: ticketData.attachmentUrl
    }
    
    const updatedTickets = [newTicket, ...tickets]
    const success = await saveTickets(updatedTickets, lastNumber + 1)
    return success ? newTicket : null
  }, [tickets, saveTickets, getSettings])

  // Update ticket status
  const updateTicketStatus = useCallback(async (id: string, status: SupportTicket['status']) => {
    const settings = await getSettings()
    const supportConfig = settings?.support_config as SupportConfig | undefined
    const lastNumber = supportConfig?.lastTicketNumber || 0
    
    const updatedTickets = tickets.map(ticket =>
      ticket.id === id
        ? { ...ticket, status, updatedAt: new Date().toISOString() }
        : ticket
    )
    
    return saveTickets(updatedTickets, lastNumber)
  }, [tickets, saveTickets, getSettings])

  // Fetch on mount
  useEffect(() => {
    if (restaurantId) {
      fetchTickets()
    }
  }, [restaurantId, fetchTickets])

  // Stats
  const openTickets = tickets.filter(t => t.status === 'Open').length
  const inProgressTickets = tickets.filter(t => t.status === 'In Progress').length
  const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length

  return {
    tickets,
    isLoading,
    error,
    fetchTickets,
    createTicket,
    updateTicketStatus,
    stats: {
      total: tickets.length,
      open: openTickets,
      inProgress: inProgressTickets,
      resolved: resolvedTickets
    }
  }
}
