import { useState, useCallback, useEffect } from 'react'
import { useRestaurant } from './useRestaurant'

interface PrinterDevice {
  id: string
  name: string
  ip: string
  size: '58mm' | '80mm' | 'A4'
  print: 'KOT & BOT' | 'Bills & Receipts'
  autoPrintBill: boolean
  autoPrintFullKot: boolean
  kotType?: string
  status: 'online' | 'offline'
  createdAt: string
  updatedAt: string
}

interface PrintersConfig {
  printers: PrinterDevice[]
}

interface UsePrintersProps {
  restaurantId: string
}

export function usePrinters({ restaurantId }: UsePrintersProps) {
  const [printers, setPrinters] = useState<PrinterDevice[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const { getSettings, updateSettings } = useRestaurant({ restaurantId })

  // Load printers from settings
  const fetchPrinters = useCallback(async () => {
    if (!restaurantId) return []
    
    setIsLoading(true)
    setError(null)
    
    try {
      const settings = await getSettings()
      const printersConfig = settings?.printers_config as PrintersConfig | undefined
      const loadedPrinters = printersConfig?.printers || []
      setPrinters(loadedPrinters)
      return loadedPrinters
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch printers'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, getSettings])

  // Save printers to settings
  const savePrinters = useCallback(async (updatedPrinters: PrinterDevice[]) => {
    if (!restaurantId) return false
    
    try {
      const success = await updateSettings({
        printers_config: {
          printers: updatedPrinters
        }
      })
      
      if (success) {
        setPrinters(updatedPrinters)
      }
      return success
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save printers'
      setError(message)
      return false
    }
  }, [restaurantId, updateSettings])

  // Create a new printer
  const createPrinter = useCallback(async (printerData: Omit<PrinterDevice, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPrinter: PrinterDevice = {
      ...printerData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const updatedPrinters = [...printers, newPrinter]
    const success = await savePrinters(updatedPrinters)
    return success ? newPrinter : null
  }, [printers, savePrinters])

  // Update an existing printer
  const updatePrinter = useCallback(async (id: string, updates: Partial<PrinterDevice>) => {
    const updatedPrinters = printers.map(printer =>
      printer.id === id
        ? { ...printer, ...updates, updatedAt: new Date().toISOString() }
        : printer
    )
    
    return savePrinters(updatedPrinters)
  }, [printers, savePrinters])

  // Delete a printer
  const deletePrinter = useCallback(async (id: string) => {
    const updatedPrinters = printers.filter(printer => printer.id !== id)
    return savePrinters(updatedPrinters)
  }, [printers, savePrinters])

  // Update printer status
  const updatePrinterStatus = useCallback(async (id: string, status: 'online' | 'offline') => {
    return updatePrinter(id, { status })
  }, [updatePrinter])

  // Fetch on mount
  useEffect(() => {
    if (restaurantId) {
      fetchPrinters()
    }
  }, [restaurantId, fetchPrinters])

  // Stats
  const onlinePrinters = printers.filter(p => p.status === 'online').length
  const kotPrinters = printers.filter(p => p.print === 'KOT & BOT').length
  const billPrinters = printers.filter(p => p.print === 'Bills & Receipts').length

  return {
    printers,
    isLoading,
    error,
    fetchPrinters,
    createPrinter,
    updatePrinter,
    deletePrinter,
    updatePrinterStatus,
    stats: {
      total: printers.length,
      online: onlinePrinters,
      kotPrinters,
      billPrinters
    }
  }
}
