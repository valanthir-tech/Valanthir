import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/database.types'

type NotificationPreferencesRow = Database['public']['Tables']['notification_preferences']['Row']
type NotificationPreferencesInsert = Database['public']['Tables']['notification_preferences']['Insert']
type NotificationPreferencesUpdate = Database['public']['Tables']['notification_preferences']['Update']

export interface NotificationPreferences extends NotificationPreferencesRow {}

export function useNotificationPreferences(restaurantId: string) {
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchPreferences = async () => {
    if (!restaurantId) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data, error: fetchError } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('user_id', user.id)
        .maybeSingle()

      if (fetchError) throw fetchError

      if (!data) {
        // Create default preferences
        const defaultPrefs: NotificationPreferencesInsert = {
          restaurant_id: restaurantId,
          user_id: user.id,
          email_new_orders: true,
          email_order_updates: true,
          email_payments: true,
          email_inventory: false,
          email_staff: true,
          email_marketing: false,
          push_new_orders: true,
          push_order_updates: true,
          push_payments: false,
          push_inventory: false,
          push_staff: true,
          sms_new_orders: false,
          sms_payments: false,
          sms_critical: true,
          notification_sound: true,
          desktop_notifications: true,
        }

        const { data: newPrefs, error: createError } = await supabase
          .from('notification_preferences')
          .insert(defaultPrefs)
          .select()
          .single()

        if (createError) throw createError
        setPreferences(newPrefs as NotificationPreferences)
      } else {
        setPreferences(data as NotificationPreferences)
      }
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }

  const updatePreferences = async (updates: NotificationPreferencesUpdate) => {
    if (!preferences?.id) return { data: null, error: new Error('No preferences found') }

    try {
      const { data, error: updateError } = await supabase
        .from('notification_preferences')
        .update(updates)
        .eq('id', preferences.id)
        .select()
        .single()

      if (updateError) throw updateError
      setPreferences(data as NotificationPreferences)
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  const enableAll = async () => {
    const updates: NotificationPreferencesUpdate = {
      email_new_orders: true,
      email_order_updates: true,
      email_payments: true,
      email_inventory: true,
      email_staff: true,
      push_new_orders: true,
      push_order_updates: true,
      push_payments: true,
      push_inventory: true,
      push_staff: true,
      sms_new_orders: true,
      sms_payments: true,
      sms_critical: true,
      desktop_notifications: true,
      notification_sound: true,
    }
    return updatePreferences(updates)
  }

  const disableAll = async () => {
    const updates: NotificationPreferencesUpdate = {
      email_new_orders: false,
      email_order_updates: false,
      email_payments: false,
      email_inventory: false,
      email_staff: false,
      email_marketing: false,
      push_new_orders: false,
      push_order_updates: false,
      push_payments: false,
      push_inventory: false,
      push_staff: false,
      sms_new_orders: false,
      sms_payments: false,
      sms_critical: false,
      desktop_notifications: false,
      notification_sound: false,
    }
    return updatePreferences(updates)
  }

  useEffect(() => {
    fetchPreferences()
  }, [restaurantId])

  return {
    preferences,
    isLoading,
    error,
    updatePreferences,
    enableAll,
    disableAll,
    refetch: fetchPreferences,
  }
}
