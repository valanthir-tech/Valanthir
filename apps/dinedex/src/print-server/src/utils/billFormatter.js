/**
 * Bill Formatter
 * Converts Bill data to ESC/POS commands and HTML/PDF formats
 */

/**
 * Format Bill data to ESC/POS commands
 * @param {Object} billData - Bill data object
 * @param {Object} options - Formatting options
 * @returns {Buffer} ESC/POS command buffer
 */
export function formatBillToESC_POS(billData, options = {}) {
  const { paperWidth = '80mm', restaurantInfo = {} } = options;
  const width = paperWidth === '58mm' ? 32 : 48;
  
  const commands = [];
  
  // Initialize
  commands.push('\x1B\x40');
  commands.push('\x1B\x61\x01'); // Center
  
  // Restaurant header
  if (restaurantInfo.name) {
    commands.push('\x1B\x21\x08');
    commands.push(`${restaurantInfo.name}\n`);
    commands.push('\x1B\x21\x00');
  }
  
  if (restaurantInfo.address) {
    commands.push(`${restaurantInfo.address}\n`);
  }
  
  if (restaurantInfo.phone) {
    commands.push(`Tel: ${restaurantInfo.phone}\n`);
  }
  
  if (restaurantInfo.panNumber) {
    commands.push(`PAN: ${restaurantInfo.panNumber}\n`);
  }
  
  commands.push('\x1D\x21\x01');
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00');
  
  // Invoice header
  commands.push('\x1B\x21\x10');
  commands.push('INVOICE\n');
  commands.push('\x1B\x21\x00');
  
  commands.push('\x1B\x61\x00'); // Left
  commands.push(`Invoice: ${billData.invoiceNumber}\n`);
  commands.push(`Order: ${billData.orderNumber}\n`);
  
  if (billData.tableNumber) {
    commands.push(`Table: ${billData.tableNumber}\n`);
  }
  
  commands.push(`Type: ${billData.orderType.toUpperCase()}\n`);
  
  if (billData.customerName) {
    commands.push(`Customer: ${billData.customerName}\n`);
  }
  
  if (billData.customerPhone) {
    commands.push(`Phone: ${billData.customerPhone}\n`);
  }
  
  const billTime = new Date(billData.createdAt).toLocaleString();
  commands.push(`Date: ${billTime}\n`);
  
  commands.push('\x1D\x21\x01');
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00');
  
  // Items
  commands.push('\x1B\x21\x08');
  commands.push('ITEMS\n');
  commands.push('\x1B\x21\x00');
  
  billData.items.forEach((item, index) => {
    const sn = String(index + 1).padStart(2, '0');
    const name = item.name.substring(0, width - 20);
    const qty = String(item.quantity);
    const price = `Rs. ${item.price.toFixed(2)}`;
    const total = `Rs. ${(item.quantity * item.price).toFixed(2)}`;
    
    commands.push(`${sn}. ${name}\n`);
    commands.push(`   ${qty} x ${price} = ${total}\n`);
    
    if (item.notes) {
      commands.push(`   Note: ${item.notes}\n`);
    }
    
    commands.push('\n');
  });
  
  commands.push('\x1D\x21\x01');
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00');
  
  // Totals
  commands.push('\x1B\x61\x02'); // Right align
  commands.push(`Subtotal: Rs. ${billData.subtotal.toFixed(2)}\n`);
  
  if (billData.discount > 0) {
    const discountText = billData.discountPercent
      ? `Discount (${billData.discountPercent}%):`
      : 'Discount:';
    commands.push(`${discountText} -Rs. ${billData.discount.toFixed(2)}\n`);
  }
  
  if (billData.serviceCharge) {
    commands.push(`Service Charge: Rs. ${billData.serviceCharge.toFixed(2)}\n`);
  }
  
  if (billData.tax > 0) {
    const taxText = billData.taxPercent
      ? `Tax (${billData.taxPercent}%):`
      : 'Tax:';
    commands.push(`${taxText} Rs. ${billData.tax.toFixed(2)}\n`);
  }
  
  commands.push('\x1B\x21\x10'); // Bold + Double
  commands.push(`TOTAL: Rs. ${billData.total.toFixed(2)}\n`);
  commands.push('\x1B\x21\x00');
  
  commands.push('\x1D\x21\x01');
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00');
  
  // Payment
  commands.push('\x1B\x61\x00'); // Left
  commands.push(`Payment: ${billData.paymentMethod.toUpperCase()}\n`);
  commands.push(`Status: ${billData.paymentStatus.toUpperCase()}\n`);
  
  if (billData.tenderAmount) {
    commands.push(`Tendered: Rs. ${billData.tenderAmount.toFixed(2)}\n`);
  }
  
  if (billData.changeAmount) {
    commands.push(`Change: Rs. ${billData.changeAmount.toFixed(2)}\n`);
  }
  
  if (billData.waiter) {
    commands.push(`Waiter: ${billData.waiter}\n`);
  }
  
  if (billData.remarks) {
    commands.push(`Remarks: ${billData.remarks}\n`);
  }
  
  commands.push('\n');
  commands.push('\x1B\x61\x01'); // Center
  commands.push('Thank You!\n');
  commands.push('Visit Again!\n');
  commands.push('\n\n\n');
  
  // Cut
  commands.push('\x1D\x56\x00');
  
  return Buffer.from(commands.join(''), 'utf8');
}

/**
 * Format Bill data to HTML for preview/PDF
 * @param {Object} billData - Bill data object
 * @param {Object} options - Formatting options
 * @returns {string} HTML string
 */
export function formatBillToHTML(billData, options = {}) {
  const { paperWidth = '80mm', restaurantInfo = {} } = options;
  const width = paperWidth === '58mm' ? '58mm' : '80mm';
  
  const itemsHtml = billData.items.map((item, index) => {
    const total = (item.quantity * item.price).toFixed(2);
    return `
      <div class="item">
        <div class="item-header">
          <span class="item-sn">${String(index + 1).padStart(2, '0')}.</span>
          <span class="item-name">${item.name}</span>
        </div>
        <div class="item-details">
          <span>${item.quantity} x Rs. ${item.price.toFixed(2)} = Rs. ${total}</span>
        </div>
      </div>
    `;
  }).join('');
  
  const billTime = new Date(billData.createdAt).toLocaleString();
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: ${width} auto; margin: 2mm; }
    body { 
      font-family: monospace; 
      font-size: 10px; 
      width: ${width};
      margin: 0;
      padding: 5mm;
    }
    .header { text-align: center; margin-bottom: 5mm; }
    .restaurant-name { font-size: 14px; font-weight: bold; }
    .invoice-header { text-align: center; font-size: 16px; font-weight: bold; margin: 3mm 0; }
    .order-details { margin: 3mm 0; }
    .divider { border-top: 1px dashed #000; margin: 3mm 0; }
    .item { margin: 2mm 0; }
    .item-header { display: flex; }
    .item-sn { margin-right: 3mm; }
    .item-name { font-weight: bold; }
    .item-details { margin-left: 8mm; font-size: 9px; }
    .totals { margin-top: 3mm; }
    .total-row { display: flex; justify-content: space-between; margin: 1mm 0; }
    .total-final { font-size: 14px; font-weight: bold; border-top: 1px solid #000; padding-top: 2mm; margin-top: 2mm; }
    .footer { text-align: center; margin-top: 5mm; }
  </style>
</head>
<body>
  <div class="header">
    <div class="restaurant-name">${restaurantInfo.name || 'Restaurant'}</div>
    ${restaurantInfo.address ? `<div>${restaurantInfo.address}</div>` : ''}
    ${restaurantInfo.phone ? `<div>Tel: ${restaurantInfo.phone}</div>` : ''}
    ${restaurantInfo.panNumber ? `<div>PAN: ${restaurantInfo.panNumber}</div>` : ''}
  </div>
  <div class="divider"></div>
  <div class="invoice-header">INVOICE</div>
  <div class="order-details">
    <div>Invoice: ${billData.invoiceNumber}</div>
    <div>Order: ${billData.orderNumber}</div>
    ${billData.tableNumber ? `<div>Table: ${billData.tableNumber}</div>` : ''}
    <div>Type: ${billData.orderType.toUpperCase()}</div>
    ${billData.customerName ? `<div>Customer: ${billData.customerName}</div>` : ''}
    ${billData.customerPhone ? `<div>Phone: ${billData.customerPhone}</div>` : ''}
    <div>Date: ${billTime}</div>
  </div>
  <div class="divider"></div>
  <div class="items">
    ${itemsHtml}
  </div>
  <div class="divider"></div>
  <div class="totals">
    <div class="total-row">
      <span>Subtotal:</span>
      <span>Rs. ${billData.subtotal.toFixed(2)}</span>
    </div>
    ${billData.discount > 0 ? `
    <div class="total-row">
      <span>Discount${billData.discountPercent ? ` (${billData.discountPercent}%)` : ''}:</span>
      <span>-Rs. ${billData.discount.toFixed(2)}</span>
    </div>
    ` : ''}
    ${billData.serviceCharge ? `
    <div class="total-row">
      <span>Service Charge:</span>
      <span>Rs. ${billData.serviceCharge.toFixed(2)}</span>
    </div>
    ` : ''}
    ${billData.tax > 0 ? `
    <div class="total-row">
      <span>Tax${billData.taxPercent ? ` (${billData.taxPercent}%)` : ''}:</span>
      <span>Rs. ${billData.tax.toFixed(2)}</span>
    </div>
    ` : ''}
    <div class="total-row total-final">
      <span>TOTAL:</span>
      <span>Rs. ${billData.total.toFixed(2)}</span>
    </div>
  </div>
  <div class="divider"></div>
  <div class="order-details">
    <div>Payment: ${billData.paymentMethod.toUpperCase()}</div>
    <div>Status: ${billData.paymentStatus.toUpperCase()}</div>
    ${billData.tenderAmount ? `<div>Tendered: Rs. ${billData.tenderAmount.toFixed(2)}</div>` : ''}
    ${billData.changeAmount ? `<div>Change: Rs. ${billData.changeAmount.toFixed(2)}</div>` : ''}
    ${billData.waiter ? `<div>Waiter: ${billData.waiter}</div>` : ''}
    ${billData.remarks ? `<div>Remarks: ${billData.remarks}</div>` : ''}
  </div>
  <div class="divider"></div>
  <div class="footer">
    <div>Thank You!</div>
    <div>Visit Again!</div>
  </div>
</body>
</html>
  `.trim();
}

