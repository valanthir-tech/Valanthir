import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface AdminNotification {
    id: string
    title: string
    message: string
    type: 'info' | 'success' | 'warning' | 'error' | 'payment' | 'new_tenant' | 'support'
    is_read: boolean
    read_at: string | null
    action_url: string | null
    action_label: string | null
    metadata: Record<string, any>
    created_at: string
}

export function useAdminNotifications() {
    const [notifications, setNotifications] = useState<AdminNotification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loading, setLoading] = useState(true)

    const fetchNotifications = useCallback(async () => {
        setLoading(true)

        try {
            // Cast supabase to any to bypass strict typing for new tables not yet in Database definitions
            const { data, error } = await (supabase as any)
                .from('admin_notifications')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(50)

            if (error) throw error

            const typedData = (data as unknown as AdminNotification[]) || []
            setNotifications(typedData)
            setUnreadCount(typedData.filter(n => !n.is_read).length)
        } catch (err) {
            console.error('Failed to fetch notifications:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    // Real-time subscription
    useEffect(() => {
        fetchNotifications()

        const subscription = (supabase as any)
            .channel('admin_notifications')
            .on('postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'admin_notifications' },
                (payload: any) => {
                    const newNotification = payload.new as AdminNotification
                    setNotifications(prev => [newNotification, ...prev])
                    setUnreadCount(prev => prev + 1)
                }
            )
            .subscribe()

        return () => {
            subscription.unsubscribe()
        }
    }, [fetchNotifications])

    const markAsRead = async (notificationId: string) => {
        const { error } = await (supabase as any)
            .from('admin_notifications')
            .update({ is_read: true, read_at: new Date().toISOString() })
            .eq('id', notificationId)

        if (!error) {
            setNotifications(prev =>
                prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
            )
            setUnreadCount(prev => Math.max(0, prev - 1))
        }
    }

    const markAllAsRead = async () => {
        const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id)

        if (unreadIds.length === 0) return

        const { error } = await (supabase as any)
            .from('admin_notifications')
            .update({ is_read: true, read_at: new Date().toISOString() })
            .in('id', unreadIds)

        if (!error) {
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
            setUnreadCount(0)
        }
    }

    return {
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        refetch: fetchNotifications
    }
}
