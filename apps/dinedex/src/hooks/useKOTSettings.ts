import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/database.types'

type KOTSettingsRow = Database['public']['Tables']['kot_settings']['Row']
type KOTSettingsInsert = Database['public']['Tables']['kot_settings']['Insert']
type KOTSettingsUpdate = Database['public']['Tables']['kot_settings']['Update']

export interface KOTSettings extends KOTSettingsRow {}

export function useKOTSettings(restaurantId: string) {
  const [settings, setSettings] = useState<KOTSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchSettings = async () => {
    if (!restaurantId) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const { data, error: fetchError } = await supabase
        .from('kot_settings')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .maybeSingle()

      if (fetchError) throw fetchError

      if (!data) {
        // Create default settings
        // Note: auto_print and print_on_order are set to false - printing is manual via KOT button
        const defaultSettings: KOTSettingsInsert = {
          restaurant_id: restaurantId,
          kot_prefix: 'KOT',
          kot_number_start: 1,
          kot_number_current: 1,
          auto_print: false, // Manual printing only
          print_on_order: false, // Manual printing only
          print_on_update: false,
          copies_count: 1,
          show_table_info: true,
          show_customer_info: false,
          show_waiter_name: true,
          show_order_time: true,
          show_cooking_instructions: true,
          paper_size: 'Thermal',
          font_size: 'medium',
          route_by_category: true,
        }

        const { data: newSettings, error: createError } = await supabase
          .from('kot_settings')
          .insert(defaultSettings)
          .select()
          .single()

        if (createError) throw createError
        setSettings(newSettings)
      } else {
        setSettings(data)
      }
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateSettings = async (updates: KOTSettingsUpdate) => {
    if (!settings?.id) return

    try {
      const { data, error: updateError } = await supabase
        .from('kot_settings')
        .update(updates)
        .eq('id', settings.id)
        .select()
        .single()

      if (updateError) throw updateError
      setSettings(data)
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [restaurantId])

  return {
    settings,
    isLoading,
    error,
    updateSettings,
    refetch: fetchSettings
  }
}
