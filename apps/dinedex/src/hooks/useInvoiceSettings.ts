import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/database.types'

type InvoiceSettingsRow = Database['public']['Tables']['invoice_settings']['Row']
type InvoiceSettingsInsert = Database['public']['Tables']['invoice_settings']['Insert']
type InvoiceSettingsUpdate = Database['public']['Tables']['invoice_settings']['Update']

export interface InvoiceSettings extends InvoiceSettingsRow {}

export function useInvoiceSettings(restaurantId: string) {
  const [settings, setSettings] = useState<InvoiceSettings | null>(null)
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
        .from('invoice_settings')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .maybeSingle()

      if (fetchError) throw fetchError

      if (!data) {
        // Create default settings
        const defaultSettings: InvoiceSettingsInsert = {
          restaurant_id: restaurantId,
          invoice_prefix: 'INV',
          invoice_number_start: 1000,
          invoice_number_current: 1000,
          template_type: 'standard',
          show_logo: true,
          show_tax_breakdown: true,
          show_payment_info: true,
          show_qr_code: false,
          paper_size: 'A4',
          primary_color: '#EA580C',
          secondary_color: '#DC2626',
        }

        const { data: newSettings, error: createError } = await supabase
          .from('invoice_settings')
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

  const updateSettings = async (updates: InvoiceSettingsUpdate) => {
    if (!settings?.id) return

    try {
      const { data, error: updateError } = await supabase
        .from('invoice_settings')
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

  const uploadLogo = async (file: File) => {
    if (!restaurantId) return { data: null, error: new Error('Restaurant ID required') }

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${restaurantId}/invoice-logo-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('restaurant-assets')
        .upload(fileName, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('restaurant-assets')
        .getPublicUrl(fileName)

      await updateSettings({ logo_url: publicUrl })
      
      return { data: publicUrl, error: null }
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
    uploadLogo,
    refetch: fetchSettings
  }
}
