import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Database } from '../lib/database.types'

type PrinterConfigurationRow = Database['public']['Tables']['printer_configurations']['Row']
type PrinterConfigurationInsert = Database['public']['Tables']['printer_configurations']['Insert']
type PrinterConfigurationUpdate = Database['public']['Tables']['printer_configurations']['Update']

export interface PrinterConfiguration extends PrinterConfigurationRow {}

export function usePrinterSettings(restaurantId: string) {
  const [printers, setPrinters] = useState<PrinterConfiguration[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchPrinters = async () => {
    if (!restaurantId) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const { data, error: fetchError } = await supabase
        .from('printer_configurations')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setPrinters(data || [])
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }

  const createPrinter = async (printer: Omit<PrinterConfigurationInsert, 'restaurant_id'>) => {
    try {
      const insertData: PrinterConfigurationInsert = {
        ...printer,
        restaurant_id: restaurantId,
        settings: printer.settings || null
      }
      
      const { data, error: createError } = await supabase
        .from('printer_configurations')
        .insert(insertData)
        .select()
        .single()

      if (createError) throw createError
      setPrinters(prev => [data, ...prev])
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  const updatePrinter = async (id: string, updates: PrinterConfigurationUpdate) => {
    try {
      const updateData: PrinterConfigurationUpdate = {
        ...updates,
        settings: updates.settings || null
      }
      
      const { data, error: updateError } = await supabase
        .from('printer_configurations')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()

      if (updateError) throw updateError
      setPrinters(prev => prev.map(p => p.id === id ? data : p))
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  const deletePrinter = async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('printer_configurations')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError
      setPrinters(prev => prev.filter(p => p.id !== id))
      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }

  const setDefaultPrinter = async (id: string, printerType: string) => {
    try {
      // Unset all defaults for this type
      await supabase
        .from('printer_configurations')
        .update({ is_default: false })
        .eq('restaurant_id', restaurantId)
        .eq('printer_type', printerType)

      // Set new default
      const { data, error: updateError } = await supabase
        .from('printer_configurations')
        .update({ is_default: true })
        .eq('id', id)
        .select()
        .single()

      if (updateError) throw updateError
      
      setPrinters(prev => prev.map(p => ({
        ...p,
        is_default: p.printer_type === printerType ? p.id === id : p.is_default
      })))
      
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  }

  useEffect(() => {
    fetchPrinters()
  }, [restaurantId])

  return {
    printers,
    isLoading,
    error,
    createPrinter,
    updatePrinter,
    deletePrinter,
    setDefaultPrinter,
    refetch: fetchPrinters
  }
}
