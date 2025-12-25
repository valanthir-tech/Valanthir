/**
 * KOT Layout Utilities
 * 
 * Shared utilities for generating consistent KOT layouts across:
 * - KOT Settings Preview
 * - Print Preview
 * - KOT Page Display
 */

export interface KOTLayoutSettings {
  headingDetails: {
    kotNo: boolean
    orderType: boolean
    table: boolean
    orderBy: boolean
    time: boolean
  }
  lineItemDetails: {
    sn: boolean
    dishes: boolean
    qty: boolean
  }
  footerDetails: {
    kotRemarks: boolean
    dishRemarks: boolean
    printedBy: boolean
    printedAt: boolean
  }
  footerText?: string
  fontSize?: number
}

export interface KOTLayoutData {
  kotNumber: string
  orderType: string
  tableName?: string
  orderBy?: string
  orderAt: string
  items: Array<{
    name: string
    quantity: number
    notes?: string
    addOns?: string[]
  }>
  totalDishes: number
  totalQty: number
  kotRemarks?: string
  printedBy?: string
  printedAt?: string
}

const defaultSettings: KOTLayoutSettings = {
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

/**
 * Generate KOT HTML for print preview
 */
export const generateKOTLayoutHTML = (
  data: KOTLayoutData,
  settings: Partial<KOTLayoutSettings> = {}
): string => {
  const mergedSettings = { ...defaultSettings, ...settings }
  const fontSize = mergedSettings.fontSize || 12

  const formatOrderType = (type: string) => {
    return type.replace('_', ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ')
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>KOT - ${data.kotNumber}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Courier New', Courier, monospace;
          font-size: ${fontSize}px;
          line-height: 1.5;
          color: #111827;
          background: #fff;
          padding: 16px;
        }
        .kot-container {
          max-width: 100%;
          margin: 0 auto;
        }
        .kot-header {
          text-align: center;
          margin-bottom: 12px;
        }
        .kot-header h3 {
          font-size: ${fontSize + 6}px;
          font-weight: bold;
          color: #111827;
        }
        .order-details {
          border-top: 1px solid #d1d5db;
          border-bottom: 1px solid #d1d5db;
          padding: 8px 0;
          margin-bottom: 12px;
          font-size: ${fontSize - 2}px;
        }
        .order-details div {
          color: #111827;
        }
        .items-table {
          width: 100%;
          margin-bottom: 12px;
          font-size: ${fontSize - 2}px;
        }
        .items-table thead {
          border-bottom: 1px solid #d1d5db;
        }
        .items-table th {
          text-align: left;
          padding: 4px 0;
          font-weight: 600;
          color: #111827;
        }
        .items-table th.qty {
          text-align: right;
        }
        .items-table td {
          padding: 4px 0;
          color: #111827;
          border-bottom: 1px solid #e5e7eb;
        }
        .items-table td.qty {
          text-align: right;
          font-weight: 600;
        }
        .addon-text {
          color: #374151;
          margin-left: 8px;
        }
        .total-section {
          border-top: 1px solid #d1d5db;
          padding-top: 8px;
          margin-bottom: 12px;
          font-size: ${fontSize - 2}px;
          font-weight: 600;
          color: #111827;
        }
        .footer-details {
          font-size: ${fontSize - 2}px;
          margin-bottom: 12px;
          text-align: right;
        }
        .footer-details div {
          color: #111827;
        }
        .footer-details .label {
          font-weight: 600;
        }
        .footer-text {
          text-align: center;
          border-top: 1px solid #d1d5db;
          padding-top: 8px;
          font-size: ${fontSize}px;
          font-weight: 600;
          color: #111827;
        }
        @media print {
          body {
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="kot-container">
        ${mergedSettings.headingDetails.kotNo ? `
        <div class="kot-header">
          <h3>KOT ${data.kotNumber}</h3>
        </div>
        ` : ''}

        <div class="order-details">
          ${mergedSettings.headingDetails.orderType ? `<div>Type: ${formatOrderType(data.orderType)}</div>` : ''}
          ${mergedSettings.headingDetails.table && data.tableName ? `<div>Table: ${data.tableName}</div>` : ''}
          ${mergedSettings.headingDetails.orderBy && data.orderBy ? `<div>Order By: ${data.orderBy}</div>` : ''}
          ${mergedSettings.headingDetails.time ? `<div>Order At: ${formatDate(data.orderAt)}</div>` : ''}
        </div>

        <table class="items-table">
          <thead>
            <tr>
              ${mergedSettings.lineItemDetails.sn ? '<th>S.N</th>' : ''}
              ${mergedSettings.lineItemDetails.dishes ? '<th>Dishes</th>' : ''}
              ${mergedSettings.lineItemDetails.qty ? '<th class="qty">QTY</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${data.items.map((item, idx) => `
              <tr>
                ${mergedSettings.lineItemDetails.sn ? `<td>${idx + 1}.</td>` : ''}
                ${mergedSettings.lineItemDetails.dishes ? `
                  <td>
                    <div>${item.name}</div>
                    ${item.addOns && item.addOns.length > 0 ? `<div class="addon-text">+ ${item.addOns.join(', ')}</div>` : ''}
                    ${item.notes ? `<div class="addon-text">Note: ${item.notes}</div>` : ''}
                  </td>
                ` : ''}
                ${mergedSettings.lineItemDetails.qty ? `<td class="qty">${item.quantity}</td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total-section">
          Total (Dish/QTY): ${data.totalDishes}/${data.totalQty}
        </div>

        ${(mergedSettings.footerDetails.kotRemarks || mergedSettings.footerDetails.printedBy || mergedSettings.footerDetails.printedAt) ? `
        <div class="footer-details">
          ${mergedSettings.footerDetails.kotRemarks && data.kotRemarks ? `
            <div>
              <span class="label">KOT Remarks:</span>
              <span> ${data.kotRemarks}</span>
            </div>
          ` : ''}
          ${mergedSettings.footerDetails.printedBy && data.printedBy ? `
            <div>
              <span class="label">Printed By:</span>
              <span> ${data.printedBy}</span>
            </div>
          ` : ''}
          ${mergedSettings.footerDetails.printedAt && data.printedAt ? `
            <div>
              <span class="label">Printed At:</span>
              <span> ${formatDate(data.printedAt)}</span>
            </div>
          ` : ''}
        </div>
        ` : ''}

        ${mergedSettings.footerText ? `
        <div class="footer-text">
          ${mergedSettings.footerText}
        </div>
        ` : ''}
      </div>
    </body>
    </html>
  `
}

/**
 * Generate KOT React JSX structure (for use in components)
 */
export const getKOTLayoutStructure = (
  data: KOTLayoutData,
  settings: Partial<KOTLayoutSettings> = {}
) => {
  const mergedSettings = { ...defaultSettings, ...settings }
  const fontSize = mergedSettings.fontSize || 12

  const formatOrderType = (type: string) => {
    return type.replace('_', ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ')
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  return {
    fontSize,
    formatOrderType,
    formatDate,
    settings: mergedSettings
  }
}

