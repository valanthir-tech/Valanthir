/**
 * usePrint Hook
 * 
 * React hook for printing functionality in DineDex
 */

import { useCallback, useState } from 'react'
import {
  KOTData,
  BillData,
  ReportData,
  RestaurantInfo,
  PrintOptions,
  InvoiceSettings,
  printKOT,
  printBill,
  printReport,
  previewKOT,
  previewBill,
  previewPrint,
  generateKOTHTML,
  generateBillHTML,
  generateReportHTML,
  defaultRestaurantInfo
} from '../utils/printUtils'

interface UsePrintOptions {
  restaurantInfo?: RestaurantInfo
  invoiceSettings?: InvoiceSettings
  defaultPaperWidth?: '58mm' | '80mm' | 'A4'
  onPrintStart?: () => void
  onPrintEnd?: () => void
  onError?: (error: Error) => void
}

interface UsePrintReturn {
  // State
  isPrinting: boolean
  lastPrintedDocument: string | null
  
  // KOT Functions
  printKOT: (data: KOTData, options?: PrintOptions) => void
  previewKOT: (data: KOTData, options?: PrintOptions) => Window | null
  
  // Bill Functions
  printBill: (data: BillData, options?: PrintOptions) => void
  previewBill: (data: BillData, options?: PrintOptions) => Window | null
  
  // Report Functions
  printReport: (data: ReportData, options?: PrintOptions) => void
  previewReport: (data: ReportData, options?: PrintOptions) => Window | null
  
  // Generic Functions
  printCustomHTML: (html: string, options?: PrintOptions) => void
  previewCustomHTML: (html: string) => Window | null
  
  // HTML Generation
  generateKOTHTML: (data: KOTData, options?: PrintOptions) => string
  generateBillHTML: (data: BillData, options?: PrintOptions) => string
  generateReportHTML: (data: ReportData, options?: PrintOptions) => string
}

export const usePrint = (options: UsePrintOptions = {}): UsePrintReturn => {
  const {
    restaurantInfo = defaultRestaurantInfo,
    invoiceSettings,
    defaultPaperWidth = '80mm',
    onPrintStart,
    onPrintEnd,
    onError
  } = options

  const [isPrinting, setIsPrinting] = useState(false)
  const [lastPrintedDocument, setLastPrintedDocument] = useState<string | null>(null)

  const handlePrintStart = useCallback(() => {
    setIsPrinting(true)
    onPrintStart?.()
  }, [onPrintStart])

  const handlePrintEnd = useCallback(() => {
    setIsPrinting(false)
    onPrintEnd?.()
  }, [onPrintEnd])

  const handleError = useCallback((error: Error) => {
    setIsPrinting(false)
    onError?.(error)
  }, [onError])

  // Print KOT
  const handlePrintKOT = useCallback((data: KOTData, printOptions?: PrintOptions) => {
    handlePrintStart()
    try {
      printKOT(data, restaurantInfo, { paperWidth: defaultPaperWidth, ...printOptions })
      setLastPrintedDocument('KOT')
      handlePrintEnd()
    } catch (error) {
      handleError(error as Error)
    }
  }, [handlePrintStart, handlePrintEnd, handleError, restaurantInfo, defaultPaperWidth])

  // Preview KOT
  const handlePreviewKOT = useCallback((data: KOTData, printOptions?: PrintOptions): Window | null => {
    return previewKOT(data, restaurantInfo, { paperWidth: defaultPaperWidth, ...printOptions })
  }, [restaurantInfo, defaultPaperWidth])

  // Print Bill
  const handlePrintBill = useCallback((data: BillData, printOptions?: PrintOptions) => {
    handlePrintStart()
    try {
      printBill(data, restaurantInfo, {
        paperWidth: defaultPaperWidth,
        invoiceSettings: invoiceSettings,
        ...printOptions
      })
      setLastPrintedDocument('BILL')
      handlePrintEnd()
    } catch (error) {
      handleError(error as Error)
    }
  }, [handlePrintStart, handlePrintEnd, handleError, restaurantInfo, invoiceSettings, defaultPaperWidth])

  // Preview Bill
  const handlePreviewBill = useCallback((data: BillData, printOptions?: PrintOptions): Window | null => {
    return previewBill(data, restaurantInfo, {
      paperWidth: defaultPaperWidth,
      ...printOptions
    })
  }, [restaurantInfo, defaultPaperWidth])

  // Print Report
  const handlePrintReport = useCallback((data: ReportData, printOptions?: PrintOptions) => {
    handlePrintStart()
    try {
      printReport(data, restaurantInfo, { paperWidth: 'A4', ...printOptions })
      setLastPrintedDocument('REPORT')
      handlePrintEnd()
    } catch (error) {
      handleError(error as Error)
    }
  }, [handlePrintStart, handlePrintEnd, handleError, restaurantInfo])

  // Preview Report
  const handlePreviewReport = useCallback((data: ReportData, printOptions?: PrintOptions): Window | null => {
    const html = generateReportHTML(data, restaurantInfo, { paperWidth: 'A4', ...printOptions })
    return previewPrint(html)
  }, [restaurantInfo])

  // Print Custom HTML
  const handlePrintCustomHTML = useCallback((html: string, printOptions?: PrintOptions) => {
    handlePrintStart()
    try {
      const printFrame = document.createElement('iframe')
      printFrame.style.position = 'absolute'
      printFrame.style.width = '0'
      printFrame.style.height = '0'
      printFrame.style.border = 'none'
      document.body.appendChild(printFrame)

      const printDoc = printFrame.contentDocument || printFrame.contentWindow?.document
      if (printDoc) {
        printDoc.open()
        printDoc.write(html)
        printDoc.close()

        setTimeout(() => {
          const copies = printOptions?.copies || 1
          for (let i = 0; i < copies; i++) {
            printFrame.contentWindow?.print()
          }
          setTimeout(() => {
            document.body.removeChild(printFrame)
            handlePrintEnd()
          }, 1000)
        }, 250)
      }
      
      setLastPrintedDocument('CUSTOM')
    } catch (error) {
      handleError(error as Error)
    }
  }, [handlePrintStart, handlePrintEnd, handleError])

  // Preview Custom HTML
  const handlePreviewCustomHTML = useCallback((html: string): Window | null => {
    return previewPrint(html)
  }, [])

  // Generate HTML functions
  const handleGenerateKOTHTML = useCallback((data: KOTData, printOptions?: PrintOptions): string => {
    const mergedOptions = { paperWidth: defaultPaperWidth, ...printOptions }
    return generateKOTHTML(data, restaurantInfo, mergedOptions)
  }, [restaurantInfo, defaultPaperWidth])

  const handleGenerateBillHTML = useCallback((data: BillData, printOptions?: PrintOptions & { invoiceSettings?: InvoiceSettings }): string => {
    const mergedOptions = { 
      paperWidth: defaultPaperWidth,
      invoiceSettings: invoiceSettings || printOptions?.invoiceSettings,
      ...printOptions 
    }
    return generateBillHTML(data, restaurantInfo, mergedOptions)
  }, [restaurantInfo, invoiceSettings, defaultPaperWidth])

  const handleGenerateReportHTML = useCallback((data: ReportData, printOptions?: PrintOptions): string => {
    const mergedOptions = { paperWidth: 'A4' as const, ...printOptions }
    return generateReportHTML(data, restaurantInfo, mergedOptions)
  }, [restaurantInfo])

  return {
    isPrinting,
    lastPrintedDocument,
    printKOT: handlePrintKOT,
    previewKOT: handlePreviewKOT,
    printBill: handlePrintBill,
    previewBill: handlePreviewBill,
    printReport: handlePrintReport,
    previewReport: handlePreviewReport,
    printCustomHTML: handlePrintCustomHTML,
    previewCustomHTML: handlePreviewCustomHTML,
    generateKOTHTML: handleGenerateKOTHTML,
    generateBillHTML: handleGenerateBillHTML,
    generateReportHTML: handleGenerateReportHTML,
  }
}

export default usePrint
