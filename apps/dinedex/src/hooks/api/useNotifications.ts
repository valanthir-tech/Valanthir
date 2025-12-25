import { useState, useCallback, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { Notification } from '../../lib/database.types'

interface UseNotificationsOptions {
  restaurantId?: string
  userId?: string
  autoFetch?: boolean
}

interface UseNotificationsReturn {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
  error: string | null
  fetchNotifications: () => Promise<void>
  markAsRead: (notificationId: string) => Promise<boolean>
  markAllAsRead: () => Promise<boolean>
  deleteNotification: (notificationId: string) => Promise<boolean>
  createNotification: (data: NotificationCreate) => Promise<Notification | null>
}

type NotificationCreate = {
  title: string
  message: string
  type: string
  priority?: string
  action_url?: string
  action_data?: Record<string, any>
  user_id: string
  restaurant_id?: string
}

export function useNotifications({ 
  restaurantId, 
  userId,
  autoFetch = true 
}: UseNotificationsOptions = {}): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const unreadCount = notifications.filter(n => !n.is_read).length

  const fetchNotifications = useCallback(async () => {
    if (!userId && !restaurantId) {
      setNotifications([])
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

      if (userId) {
        query = query.eq('user_id', userId)
      }
      if (restaurantId) {
        query = query.eq('restaurant_id', restaurantId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setNotifications(data || [])
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications')
    } finally {
      setIsLoading(false)
    }
  }, [userId, restaurantId])

  const markAsRead = useCallback(async (notificationId: string): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('notifications')
        .update({ 
          is_read: true, 
          read_at: new Date().toISOString() 
        })
        .eq('id', notificationId)

      if (updateError) throw updateError

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, is_read: true, read_at: new Date().toISOString() } : n)
      )
      return true
    } catch (err) {
      console.error('Error marking notification as read:', err)
      setError(err instanceof Error ? err.message : 'Failed to mark as read')
      return false
    }
  }, [])

  const markAllAsRead = useCallback(async (): Promise<boolean> => {
    if (!userId && !restaurantId) return false

    try {
      let query = supabase
        .from('notifications')
        .update({ 
          is_read: true, 
          read_at: new Date().toISOString() 
        })
        .eq('is_read', false)

      if (userId) {
        query = query.eq('user_id', userId)
      }
      if (restaurantId) {
        query = query.eq('restaurant_id', restaurantId)
      }

      const { error: updateError } = await query

      if (updateError) throw updateError

      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      )
      return true
    } catch (err) {
      console.error('Error marking all as read:', err)
      setError(err instanceof Error ? err.message : 'Failed to mark all as read')
      return false
    }
  }, [userId, restaurantId])

  const deleteNotification = useCallback(async (notificationId: string): Promise<boolean> => {
    try {
      // First, get the notification data before deletion
      const { data: notificationData, error: fetchError } = await supabase
        .from('notifications')
        .select('*')
        .eq('id', notificationId)
        .single()

      if (fetchError) throw fetchError
      if (!notificationData) throw new Error('Notification not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: notificationData.restaurant_id || '',
          table_name: 'notifications',
          record_ids: [notificationId],
          record_data: notificationData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id || null
        })

      if (trashError) throw trashError

      // Now delete from notifications table
      const { error: deleteError } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId)

      if (deleteError) throw deleteError

      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      return true
    } catch (err) {
      console.error('Error deleting notification:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete notification')
      return false
    }
  }, [])

  const createNotification = useCallback(async (data: NotificationCreate): Promise<Notification | null> => {
    try {
      const { data: newNotification, error: insertError } = await supabase
        .from('notifications')
        .insert({
          title: data.title,
          message: data.message,
          type: data.type,
          priority: data.priority || 'medium',
          action_url: data.action_url || null,
          action_data: data.action_data || null,
          user_id: data.user_id,
          restaurant_id: data.restaurant_id || null,
          is_read: false
        })
        .select()
        .single()

      if (insertError) throw insertError

      if (newNotification) {
        setNotifications(prev => [newNotification, ...prev])
      }
      return newNotification
    } catch (err) {
      console.error('Error creating notification:', err)
      setError(err instanceof Error ? err.message : 'Failed to create notification')
      return null
    }
  }, [])

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && (userId || restaurantId)) {
      fetchNotifications()
    }
  }, [autoFetch, userId, restaurantId, fetchNotifications])

  // Real-time subscription for notifications
  // Using postgres_changes - simple and sufficient for restaurant-scale apps (5-50 users)
  // NOTE: Migrate to broadcast with DB triggers only if scaling to 1000+ concurrent users
  useEffect(() => {
    if (!userId && !restaurantId) return

    const channel = supabase
      .channel('notifications-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: userId ? `user_id=eq.${userId}` : `restaurant_id=eq.${restaurantId}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setNotifications(prev => [payload.new as Notification, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setNotifications(prev => 
              prev.map(n => n.id === (payload.new as Notification).id ? payload.new as Notification : n)
            )
          } else if (payload.eventType === 'DELETE') {
            setNotifications(prev => 
              prev.filter(n => n.id !== (payload.old as Notification).id)
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, restaurantId])

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification
  }
}
