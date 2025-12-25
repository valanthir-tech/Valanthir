/**
 * DineDex Print Utilities
 * 
 * This module provides printing functionality for:
 * - KOT (Kitchen Order Ticket)
 * - Bills/Receipts
 * - Reports
 * - Purchase Orders
 */

// Types
export interface PrintItem {
  name: string
  quantity: number
  price: number
  notes?: string
  addOns?: string[]
}

export interface KOTData {
  kotNumber: string
  orderNumber: string
  tableNumber?: string
  orderType: 'dine-in' | 'takeaway' | 'delivery'
  items: PrintItem[]
  waiter?: string
  createdAt: Date
  notes?: string
}

export interface BillData {
  invoiceNumber: string
  orderNumber: string
  tableNumber?: string
  orderType: 'dine-in' | 'takeaway' | 'delivery'
  customerName?: string
  customerPhone?: string
  items: PrintItem[]
  subtotal: number
  discount: number
  discountPercent?: number
  tax: number
  taxPercent?: number
  serviceCharge?: number
  total: number
  paymentMethod: 'cash' | 'card' | 'digital' | 'bank'
  paymentStatus: 'paid' | 'unpaid'
  tenderAmount?: number
  changeAmount?: number
  waiter?: string
  createdAt: Date
  remarks?: string
}

export interface RestaurantInfo {
  name: string
  address: string
  phone: string
  email?: string
  panNumber?: string
  logo?: string
}

export interface PrintOptions {
  paperWidth?: '58mm' | '80mm' | 'A4'
  showLogo?: boolean
  copies?: number
  silent?: boolean
}

export interface InvoiceSettings {
  invoiceType?: string
  legalName?: string
  address?: string
  contactNumber?: string
  taxNumber?: string
  fontSize?: number
  qrFileName?: string
  footerText?: string
  footerHeader?: string
  headingDetails?: {
    estimateNumber?: boolean
    invoiceNo?: boolean
    date?: boolean
    orderType?: boolean
    time?: boolean
  }
  lineItemDetails?: {
    sn?: boolean
    hsCode?: boolean
    particular?: boolean
    rate?: boolean
    qty?: boolean
    amount?: boolean
  }
  footerDetails?: {
    paymentMode?: boolean
    billedBy?: boolean
    kotNumber?: boolean
    assign?: boolean
    tenderAmount?: boolean
    inWords?: boolean
    serviceDuration?: boolean
  }
}

// Default restaurant info (can be overridden)
const defaultRestaurantInfo: RestaurantInfo = {
  name: 'DineDex',
  address: 'Kalanki, Kathmandu, Nepal',
  phone: '+977 9823201712',
  email: 'info@DineDex.com',
  panNumber: '123456789'
}

/**
 * Get print-optimized CSS styles
 */
const getPrintStyles = (paperWidth: '58mm' | '80mm' | 'A4' = '80mm', fontSize?: number): string => {
  const widthMap = {
    '58mm': '58mm',
    '80mm': '80mm',
    'A4': '210mm'
  }

  // Use fontSize if provided, otherwise use paperWidth-based defaults
  const baseFontSize = fontSize || (paperWidth === 'A4' ? 12 : 10)

  return `
    @page {
      size: ${widthMap[paperWidth]} auto;
      margin: 2mm;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Courier New', Courier, monospace;
      font-size: ${baseFontSize}px;
      line-height: 1.4;
      color: #000;
      background: #fff;
      width: ${widthMap[paperWidth]};
      padding: 2mm;
    }
    
    .print-header {
      text-align: center;
      padding-bottom: 8px;
      border-bottom: 1px dashed #000;
      margin-bottom: 8px;
    }
    
    .print-header h1 {
      font-size: ${fontSize ? `${Math.max(fontSize + 6, 14)}px` : (paperWidth === 'A4' ? '18px' : '14px')};
      font-weight: bold;
      margin-bottom: 4px;
    }
    
    .print-header p {
      font-size: ${fontSize ? `${Math.max(fontSize - 2, 8)}px` : (paperWidth === 'A4' ? '10px' : '8px')};
      margin: 1px 0;
    }
    
    .print-title {
      text-align: center;
      font-size: ${fontSize ? `${Math.max(fontSize + 2, 12)}px` : (paperWidth === 'A4' ? '14px' : '12px')};
      font-weight: bold;
      padding: 6px 0;
      border-bottom: 1px dashed #000;
      margin-bottom: 8px;
    }
    
    .print-info {
      margin-bottom: 8px;
      font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
    }
    
    .print-info-row {
      display: flex;
      justify-content: space-between;
      padding: 2px 0;
    }
    
    .print-items {
      border-top: 1px dashed #000;
      border-bottom: 1px dashed #000;
      padding: 8px 0;
      margin: 8px 0;
    }
    
    .print-item {
      display: flex;
      justify-content: space-between;
      padding: 3px 0;
      font-size: ${fontSize ? `${Math.max(fontSize - 1, 9)}px` : (paperWidth === 'A4' ? '11px' : '9px')};
    }
    
    .print-item-name {
      flex: 1;
      padding-right: 8px;
    }
    
    .print-item-qty {
      width: 30px;
      text-align: center;
    }
    
    .print-item-price {
      width: 60px;
      text-align: right;
      font-weight: bold;
    }
    
    .print-item-notes {
      font-size: ${fontSize ? `${Math.max(fontSize - 3, 7)}px` : (paperWidth === 'A4' ? '9px' : '7px')};
      color: #666;
      padding-left: 10px;
      font-style: italic;
    }
    
    .print-totals {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed #000;
    }
    
    .print-total-row {
      display: flex;
      justify-content: space-between;
      padding: 2px 0;
      font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
    }
    
    .print-total-row.grand-total {
      font-size: ${fontSize ? `${Math.max(fontSize + 2, 12)}px` : (paperWidth === 'A4' ? '14px' : '12px')};
      font-weight: bold;
      padding-top: 6px;
      border-top: 1px solid #000;
      margin-top: 4px;
    }
    
    .print-payment {
      margin: 8px 0;
      padding: 6px;
      background: #f5f5f5;
      text-align: center;
      font-size: ${fontSize ? `${Math.max(fontSize - 2, 8)}px` : (paperWidth === 'A4' ? '10px' : '8px')};
    }
    
    .print-footer {
      text-align: center;
      padding-top: 8px;
      border-top: 1px dashed #000;
      margin-top: 8px;
      font-size: ${fontSize ? `${Math.max(fontSize - 2, 8)}px` : (paperWidth === 'A4' ? '10px' : '8px')};
    }
    
    .print-footer p {
      margin: 2px 0;
    }
    
    .print-kot-header {
      background: #000;
      color: #fff;
      padding: 8px;
      text-align: center;
      margin: -2mm -2mm 8px -2mm;
    }
    
    .print-kot-header h2 {
      font-size: ${paperWidth === 'A4' ? '16px' : '14px'};
      font-weight: bold;
    }
    
    .print-large-text {
      font-size: ${paperWidth === 'A4' ? '14px' : '12px'};
      font-weight: bold;
    }
    
    .print-divider {
      border-bottom: 1px dashed #000;
      margin: 6px 0;
    }
    
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-bold { font-weight: bold; }
    .mt-2 { margin-top: 8px; }
    .mb-2 { margin-bottom: 8px; }
    
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  `
}

import { generateKOTLayoutHTML, type KOTLayoutSettings, type KOTLayoutData } from './kotLayoutUtils'

/**
 * Generate KOT (Kitchen Order Ticket) HTML
 * Now uses shared layout utility for consistency
 */
export const generateKOTHTML = (
  kotData: KOTData,
  restaurantInfo: RestaurantInfo = defaultRestaurantInfo,
  options: PrintOptions = {}
): string => {
  // Extract settings from options if provided, otherwise use defaults
  const layoutSettings: KOTLayoutSettings = (options as any).layoutSettings || {
    headingDetails: {
      kotNo: true,
      orderType: true,
      table: true,
      orderBy: true,
      time: true
    },
    lineItemDetails: {
      sn: true,
      dishes: true,
      qty: true
    },
    footerDetails: {
      kotRemarks: true,
      dishRemarks: true,
      printedBy: true,
      printedAt: true
    },
    footerText: 'Thank You!',
    fontSize: 12
  }

  // Convert KOTData to KOTLayoutData format
  const tableName = kotData.tableNumber 
    ? `Table ${kotData.tableNumber}`
    : kotData.orderType === 'delivery' ? 'Delivery' : 'Takeaway'

  const layoutData: KOTLayoutData = {
    kotNumber: kotData.kotNumber,
    orderType: kotData.orderType,
    tableName: kotData.tableNumber ? tableName : undefined,
    orderBy: kotData.waiter || undefined,
    orderAt: kotData.createdAt.toISOString(),
    items: kotData.items.map(item => ({
      name: item.name,
      quantity: item.quantity,
      notes: item.notes || undefined,
      addOns: item.addOns || undefined,
    })),
    totalDishes: kotData.items.length,
    totalQty: kotData.items.reduce((sum, item) => sum + item.quantity, 0),
    kotRemarks: kotData.notes || undefined,
    printedBy: kotData.waiter || undefined,
    printedAt: new Date().toISOString(),
  }

  return generateKOTLayoutHTML(layoutData, layoutSettings)
}

/**
 * Generate Bill/Receipt HTML
 */
export const generateBillHTML = (
  billData: BillData,
  restaurantInfo: RestaurantInfo = defaultRestaurantInfo,
  options: PrintOptions & { invoiceSettings?: InvoiceSettings } = {}
): string => {
  const { paperWidth = '80mm', invoiceSettings } = options
  
  // Extract invoice settings with fallbacks
  const settings = invoiceSettings || {}
  const headingDetails = settings.headingDetails || {}
  const lineItemDetails = settings.lineItemDetails || {}
  const footerDetails = settings.footerDetails || {}
  
  // Use invoice settings for restaurant info, fallback to restaurantInfo
  const restaurantName = settings.legalName || restaurantInfo.name
  const restaurantAddress = settings.address || restaurantInfo.address
  const restaurantPhone = settings.contactNumber || restaurantInfo.phone
  const taxNumber = settings.taxNumber || restaurantInfo.panNumber
  const invoiceType = settings.invoiceType || 'TAX INVOICE'
  const footerHeader = settings.footerHeader || 'Thank You!'
  const footerText = settings.footerText || 'Please visit again'
  const fontSize = settings.fontSize
  
  // Format timestamp
  const dateOnly = new Date(billData.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
  const timeOnly = new Date(billData.createdAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
  const timestamp = new Date(billData.createdAt).toLocaleString('en-US', {
    dateStyle: 'short',
    timeStyle: 'short'
  })

  const orderTypeLabel = {
    'dine-in': 'Dine In',
    'takeaway': 'Take Away',
    'delivery': 'Delivery'
  }

  const paymentMethodLabel = {
    'cash': 'Cash',
    'card': 'Card',
    'digital': 'Digital Payment',
    'bank': 'Bank Transfer'
  }

  // Helper function to convert number to words (simplified)
  const numberToWords = (num: number): string => {
    // Simplified implementation - in production, use a proper library
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
    
    if (num === 0) return 'Zero'
    if (num < 20) return ones[num]
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '')
    if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + numberToWords(num % 100) : '')
    if (num < 100000) return numberToWords(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + numberToWords(num % 1000) : '')
    return num.toString() + ' Only'
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice - ${billData.invoiceNumber}</title>
      <style>${getPrintStyles(paperWidth, fontSize)}</style>
      <style>
        .invoice-header-section {
          text-align: center;
          margin-bottom: 8px;
        }
        .invoice-header-section h3 {
          font-weight: bold;
          font-size: ${fontSize ? `${Math.max(fontSize + 4, 16)}px` : (paperWidth === 'A4' ? '18px' : '14px')};
          margin-bottom: 2px;
        }
        .invoice-header-section p {
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 8)}px` : (paperWidth === 'A4' ? '10px' : '8px')};
          margin: 1px 0;
        }
        .invoice-title-section {
          border-top: 1px solid #000;
          border-bottom: 1px solid #000;
          padding: 6px 0;
          margin-bottom: 8px;
        }
        .invoice-title-section h4 {
          text-align: center;
          font-weight: bold;
          font-size: ${fontSize ? `${Math.max(fontSize + 2, 12)}px` : (paperWidth === 'A4' ? '14px' : '12px')};
          margin-bottom: 4px;
        }
        .invoice-details-row {
          display: flex;
          justify-content: space-between;
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
          margin-top: 2px;
        }
        .invoice-details-center {
          text-align: center;
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
          margin-top: 2px;
        }
        .invoice-items-table {
          width: 100%;
          margin-bottom: 8px;
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '11px' : '9px')};
        }
        .invoice-items-table thead {
          border-bottom: 1px solid #000;
        }
        .invoice-items-table th {
          text-align: left;
          padding: 2px 0;
          font-weight: bold;
        }
        .invoice-items-table th.text-right {
          text-align: right;
        }
        .invoice-items-table td {
          padding: 2px 0;
        }
        .invoice-items-table td.text-right {
          text-align: right;
        }
        .invoice-totals {
          border-top: 1px solid #000;
          padding-top: 8px;
          margin-bottom: 8px;
        }
        .invoice-totals-row {
          display: flex;
          justify-content: space-between;
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
          margin-bottom: 2px;
        }
        .invoice-totals-row.grand-total {
          border-top: 1px solid #000;
          padding-top: 4px;
          margin-top: 4px;
          font-weight: bold;
          font-size: ${fontSize ? `${Math.max(fontSize + 2, 12)}px` : (paperWidth === 'A4' ? '14px' : '12px')};
        }
        .invoice-footer-details {
          border-top: 1px solid #d1d5db;
          padding-top: 8px;
          margin-bottom: 8px;
        }
        .invoice-footer-details-row {
          display: flex;
          justify-content: space-between;
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
          margin-bottom: 2px;
        }
        .invoice-footer-text {
          text-align: center;
          border-top: 1px solid #000;
          padding-top: 8px;
          margin-top: 8px;
        }
        .invoice-footer-text p {
          margin: 2px 0;
          font-size: ${fontSize ? `${Math.max(fontSize - 2, 9)}px` : (paperWidth === 'A4' ? '10px' : '9px')};
        }
        .invoice-footer-text p.bold {
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="invoice-header-section">
        <h3>${restaurantName}</h3>
        ${restaurantAddress ? `<p>${restaurantAddress}</p>` : ''}
        ${restaurantPhone ? `<p>${restaurantPhone}</p>` : ''}
        ${taxNumber ? `<p>Tax No: ${taxNumber}</p>` : ''}
      </div>
      
      <div class="invoice-title-section">
        <h4>${invoiceType}</h4>
        ${(headingDetails.invoiceNo !== false || headingDetails.date !== false) ? `
        <div class="invoice-details-row">
          ${headingDetails.invoiceNo !== false ? `<span>Invoice No: ${billData.invoiceNumber}</span>` : ''}
          ${headingDetails.date !== false ? `<span>Date: ${dateOnly}</span>` : ''}
        </div>
        ` : ''}
        ${headingDetails.time !== false ? `
        <div class="invoice-details-center">Time: ${timeOnly}</div>
        ` : ''}
        ${headingDetails.orderType !== false && billData.tableNumber ? `
        <div class="invoice-details-center">${orderTypeLabel[billData.orderType]} | Table: ${billData.tableNumber}</div>
        ` : headingDetails.orderType !== false ? `
        <div class="invoice-details-center">${orderTypeLabel[billData.orderType]}</div>
        ` : ''}
      </div>
      
      <table class="invoice-items-table">
        <thead>
          <tr>
            ${lineItemDetails.sn !== false ? `<th>SN</th>` : ''}
            ${lineItemDetails.particular !== false ? `<th>Particular</th>` : ''}
            ${lineItemDetails.rate !== false ? `<th class="text-right">Rate</th>` : ''}
            ${lineItemDetails.qty !== false ? `<th class="text-right">QTY</th>` : ''}
            ${lineItemDetails.amount !== false ? `<th class="text-right">Amount</th>` : ''}
          </tr>
        </thead>
        <tbody>
          ${billData.items.map((item, index) => `
            <tr>
              ${lineItemDetails.sn !== false ? `<td>${index + 1}</td>` : ''}
              ${lineItemDetails.particular !== false ? `<td>${item.name}</td>` : ''}
              ${lineItemDetails.rate !== false ? `<td class="text-right">${item.price.toFixed(2)}</td>` : ''}
              ${lineItemDetails.qty !== false ? `<td class="text-right">${item.quantity}</td>` : ''}
              ${lineItemDetails.amount !== false ? `<td class="text-right">${(item.price * item.quantity).toFixed(2)}</td>` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="invoice-totals">
        <div class="invoice-totals-row">
          <span>Sub Total:</span>
          <span>${billData.subtotal.toFixed(2)}</span>
        </div>
        ${billData.tax > 0 ? `
        <div class="invoice-totals-row">
          <span>Tax${billData.taxPercent ? ` (${billData.taxPercent}%)` : ''}:</span>
          <span>${billData.tax.toFixed(2)}</span>
        </div>
        ` : ''}
        ${billData.discount > 0 ? `
        <div class="invoice-totals-row">
          <span>Discount${billData.discountPercent ? ` (${billData.discountPercent}%)` : ''}:</span>
          <span>-${billData.discount.toFixed(2)}</span>
        </div>
        ` : ''}
        ${billData.serviceCharge && billData.serviceCharge > 0 ? `
        <div class="invoice-totals-row">
          <span>Service Charge:</span>
          <span>${billData.serviceCharge.toFixed(2)}</span>
        </div>
        ` : ''}
        <div class="invoice-totals-row grand-total">
          <span>Grand Total:</span>
          <span>${billData.total.toFixed(2)}</span>
        </div>
        ${footerDetails.inWords !== false ? `
        <div class="invoice-totals-row" style="font-style: italic; margin-top: 4px;">
          <span>In Words:</span>
          <span>${numberToWords(Math.round(billData.total))} Only</span>
        </div>
        ` : ''}
      </div>
      
      ${(footerDetails.paymentMode !== false || footerDetails.billedBy !== false || footerDetails.kotNumber !== false || footerDetails.serviceDuration !== false) ? `
      <div class="invoice-footer-details">
        ${footerDetails.paymentMode !== false ? `
        <div class="invoice-footer-details-row">
          <span>Payment Mode:</span>
          <span>${paymentMethodLabel[billData.paymentMethod]}</span>
        </div>
        ` : ''}
        ${footerDetails.billedBy !== false && billData.waiter ? `
        <div class="invoice-footer-details-row">
          <span>Billed By:</span>
          <span>${billData.waiter}</span>
        </div>
        ` : ''}
        ${footerDetails.kotNumber !== false ? `
        <div class="invoice-footer-details-row">
          <span>KOT Number:</span>
          <span>${billData.orderNumber}</span>
        </div>
        ` : ''}
        ${footerDetails.serviceDuration !== false ? `
        <div class="invoice-footer-details-row">
          <span>Service Duration:</span>
          <span>25 mins</span>
        </div>
        ` : ''}
      </div>
      ` : ''}
      
      <div class="invoice-footer-text">
        <p class="bold">${footerHeader}</p>
        <p>${footerText}</p>
      </div>
    </body>
    </html>
  `
}

/**
 * Generate a simple report/summary HTML
 */
export interface ReportData {
  title: string
  subtitle?: string
  date: Date
  sections: {
    title: string
    rows: { label: string; value: string | number }[]
  }[]
  footerNote?: string
}

export const generateReportHTML = (
  reportData: ReportData,
  restaurantInfo: RestaurantInfo = defaultRestaurantInfo,
  options: PrintOptions = {}
): string => {
  const { paperWidth = 'A4' } = options
  const timestamp = new Date(reportData.date).toLocaleString('en-US', {
    dateStyle: 'long',
    timeStyle: 'short'
  })

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${reportData.title}</title>
      <style>${getPrintStyles(paperWidth)}</style>
      <style>
        .report-section {
          margin: 16px 0;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        .report-section-title {
          font-size: 14px;
          font-weight: bold;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1px solid #ddd;
        }
      </style>
    </head>
    <body>
      <div class="print-header">
        <h1>${restaurantInfo.name}</h1>
        <p>${restaurantInfo.address}</p>
      </div>
      
      <div class="print-title">${reportData.title}</div>
      ${reportData.subtitle ? `<p class="text-center">${reportData.subtitle}</p>` : ''}
      <p class="text-center" style="margin-bottom: 16px;">Generated: ${timestamp}</p>
      
      ${reportData.sections.map(section => `
        <div class="report-section">
          <div class="report-section-title">${section.title}</div>
          ${section.rows.map(row => `
            <div class="print-info-row">
              <span>${row.label}:</span>
              <span class="text-bold">${typeof row.value === 'number' ? row.value.toLocaleString() : row.value}</span>
            </div>
          `).join('')}
        </div>
      `).join('')}
      
      ${reportData.footerNote ? `
      <div class="print-footer">
        <p>${reportData.footerNote}</p>
      </div>
      ` : ''}
    </body>
    </html>
  `
}

/**
 * Print HTML content
 */
export const printHTML = (html: string, options: PrintOptions = {}): void => {
  const { silent = false, copies = 1 } = options
  
  // Create a hidden iframe for printing
  const printFrame = document.createElement('iframe')
  printFrame.style.position = 'fixed'
  printFrame.style.right = '0'
  printFrame.style.bottom = '0'
  printFrame.style.width = '0'
  printFrame.style.height = '0'
  printFrame.style.border = 'none'
  
  document.body.appendChild(printFrame)
  
  const frameDoc = printFrame.contentDocument || printFrame.contentWindow?.document
  
  if (frameDoc) {
    frameDoc.open()
    frameDoc.write(html)
    frameDoc.close()
    
    // Wait for content to load then print
    printFrame.onload = () => {
      setTimeout(() => {
        for (let i = 0; i < copies; i++) {
          printFrame.contentWindow?.print()
        }
        
        // Clean up after print dialog closes
        setTimeout(() => {
          document.body.removeChild(printFrame)
        }, 1000)
      }, 250)
    }
  }
}

/**
 * Print KOT
 */
export const printKOT = (
  kotData: KOTData,
  restaurantInfo?: RestaurantInfo,
  options?: PrintOptions
): void => {
  const html = generateKOTHTML(kotData, restaurantInfo, options)
  printHTML(html, options)
}

/**
 * Print Bill/Receipt
 */
export const printBill = (
  billData: BillData,
  restaurantInfo?: RestaurantInfo,
  options?: PrintOptions & { invoiceSettings?: InvoiceSettings }
): void => {
  const html = generateBillHTML(billData, restaurantInfo, options)
  printHTML(html, options)
}

/**
 * Print Report
 */
export const printReport = (
  reportData: ReportData,
  restaurantInfo?: RestaurantInfo,
  options?: PrintOptions
): void => {
  const html = generateReportHTML(reportData, restaurantInfo, options)
  printHTML(html, options)
}

/**
 * Preview print content in a new window
 */
export const previewPrint = (html: string): Window | null => {
  const previewWindow = window.open('', '_blank', 'width=400,height=600')
  
  if (previewWindow) {
    previewWindow.document.write(html)
    previewWindow.document.close()
  }
  
  return previewWindow
}

/**
 * Preview KOT
 */
export const previewKOT = (
  kotData: KOTData,
  restaurantInfo?: RestaurantInfo,
  options?: PrintOptions
): Window | null => {
  const html = generateKOTHTML(kotData, restaurantInfo, options)
  return previewPrint(html)
}

/**
 * Preview Bill
 */
export const previewBill = (
  billData: BillData,
  restaurantInfo?: RestaurantInfo,
  options?: PrintOptions & { invoiceSettings?: InvoiceSettings }
): Window | null => {
  const html = generateBillHTML(billData, restaurantInfo, options)
  return previewPrint(html)
}

// Export default restaurant info for customization
export { defaultRestaurantInfo }
