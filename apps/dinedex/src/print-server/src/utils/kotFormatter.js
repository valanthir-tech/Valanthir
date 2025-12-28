/**
 * KOT Formatter
 * Converts KOT data to ESC/POS commands and HTML/PDF formats
 */

/**
 * Format KOT data to ESC/POS commands
 * @param {Object} kotData - KOT data object
 * @param {Object} options - Formatting options
 * @returns {Buffer} ESC/POS command buffer
 */
export function formatKOTToESC_POS(kotData, options = {}) {
  const { paperWidth = '80mm', restaurantInfo = {} } = options;
  const width = paperWidth === '58mm' ? 32 : 48; // Characters per line
  
  const commands = [];
  
  // Initialize printer
  commands.push('\x1B\x40'); // ESC @ (Initialize)
  commands.push('\x1B\x61\x01'); // ESC a 1 (Center align)
  
  // Restaurant header
  if (restaurantInfo.name) {
    commands.push('\x1B\x21\x08'); // ESC ! 8 (Double height)
    commands.push(`${restaurantInfo.name}\n`);
    commands.push('\x1B\x21\x00'); // ESC ! 0 (Normal)
  }
  
  if (restaurantInfo.address) {
    commands.push('\x1B\x61\x01'); // Center
    commands.push(`${restaurantInfo.address}\n`);
  }
  
  if (restaurantInfo.phone) {
    commands.push(`Tel: ${restaurantInfo.phone}\n`);
  }
  
  commands.push('\x1D\x21\x01'); // GS ! 1 (Double width)
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00'); // GS ! 0 (Normal)
  
  // KOT Header
  commands.push('\x1B\x61\x01'); // Center
  commands.push('\x1B\x21\x10'); // ESC ! 16 (Bold + Double height)
  commands.push(`KOT: ${kotData.kotNumber}\n`);
  commands.push('\x1B\x21\x00'); // Normal
  
  // Order details
  commands.push('\x1B\x61\x00'); // Left align
  commands.push(`Order: ${kotData.orderNumber}\n`);
  
  if (kotData.tableNumber) {
    commands.push(`Table: ${kotData.tableNumber}\n`);
  }
  
  commands.push(`Type: ${kotData.orderType.toUpperCase()}\n`);
  
  if (kotData.waiter) {
    commands.push(`Waiter: ${kotData.waiter}\n`);
  }
  
  const orderTime = new Date(kotData.createdAt).toLocaleString();
  commands.push(`Time: ${orderTime}\n`);
  
  commands.push('\x1D\x21\x01'); // Double width line
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00');
  
  // Items
  commands.push('\x1B\x21\x08'); // Bold
  commands.push('ITEMS:\n');
  commands.push('\x1B\x21\x00');
  
  kotData.items.forEach((item, index) => {
    const sn = String(index + 1).padStart(2, '0');
    const qty = String(item.quantity).padStart(2, ' ');
    const name = item.name.substring(0, width - 15);
    
    commands.push(`${sn}. ${name}\n`);
    commands.push(`   Qty: ${qty} x Rs. ${item.price.toFixed(2)}\n`);
    
    if (item.notes) {
      commands.push(`   Note: ${item.notes}\n`);
    }
    
    if (item.addOns && item.addOns.length > 0) {
      commands.push(`   Add-ons: ${item.addOns.join(', ')}\n`);
    }
    
    commands.push('\n');
  });
  
  // Footer
  commands.push('\x1D\x21\x01');
  commands.push('─'.repeat(width) + '\n');
  commands.push('\x1D\x21\x00');
  
  if (kotData.notes) {
    commands.push('\x1B\x21\x08'); // Bold
    commands.push('REMARKS:\n');
    commands.push('\x1B\x21\x00');
    commands.push(`${kotData.notes}\n`);
    commands.push('\n');
  }
  
  commands.push('\x1B\x61\x01'); // Center
  commands.push('Thank You!\n');
  commands.push('\n\n\n');
  
  // Cut paper
  commands.push('\x1D\x56\x00'); // GS V 0 (Full cut)
  
  // Convert to buffer
  return Buffer.from(commands.join(''), 'utf8');
}

/**
 * Format KOT data to HTML for preview/PDF
 * @param {Object} kotData - KOT data object
 * @param {Object} options - Formatting options
 * @returns {string} HTML string
 */
export function formatKOTToHTML(kotData, options = {}) {
  const { paperWidth = '80mm', restaurantInfo = {} } = options;
  const width = paperWidth === '58mm' ? '58mm' : '80mm';
  
  const itemsHtml = kotData.items.map((item, index) => {
    const addOnsHtml = item.addOns && item.addOns.length > 0
      ? `<div class="addons">Add-ons: ${item.addOns.join(', ')}</div>`
      : '';
    const notesHtml = item.notes ? `<div class="notes">Note: ${item.notes}</div>` : '';
    
    return `
      <div class="item">
        <div class="item-header">
          <span class="item-sn">${String(index + 1).padStart(2, '0')}.</span>
          <span class="item-name">${item.name}</span>
        </div>
        <div class="item-details">
          <span>Qty: ${item.quantity} x Rs. ${item.price.toFixed(2)}</span>
        </div>
        ${notesHtml}
        ${addOnsHtml}
      </div>
    `;
  }).join('');
  
  const orderTime = new Date(kotData.createdAt).toLocaleString();
  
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
    .kot-number { font-size: 16px; font-weight: bold; text-align: center; margin: 3mm 0; }
    .order-details { margin: 3mm 0; }
    .divider { border-top: 1px dashed #000; margin: 3mm 0; }
    .item { margin: 2mm 0; }
    .item-header { display: flex; }
    .item-sn { margin-right: 3mm; }
    .item-name { font-weight: bold; }
    .item-details { margin-left: 8mm; font-size: 9px; }
    .notes, .addons { margin-left: 8mm; font-size: 8px; font-style: italic; }
    .footer { text-align: center; margin-top: 5mm; }
  </style>
</head>
<body>
  <div class="header">
    <div class="restaurant-name">${restaurantInfo.name || 'Restaurant'}</div>
    ${restaurantInfo.address ? `<div>${restaurantInfo.address}</div>` : ''}
    ${restaurantInfo.phone ? `<div>Tel: ${restaurantInfo.phone}</div>` : ''}
  </div>
  <div class="divider"></div>
  <div class="kot-number">KOT: ${kotData.kotNumber}</div>
  <div class="order-details">
    <div>Order: ${kotData.orderNumber}</div>
    ${kotData.tableNumber ? `<div>Table: ${kotData.tableNumber}</div>` : ''}
    <div>Type: ${kotData.orderType.toUpperCase()}</div>
    ${kotData.waiter ? `<div>Waiter: ${kotData.waiter}</div>` : ''}
    <div>Time: ${orderTime}</div>
  </div>
  <div class="divider"></div>
  <div class="items">
    ${itemsHtml}
  </div>
  <div class="divider"></div>
  ${kotData.notes ? `<div><strong>REMARKS:</strong><br>${kotData.notes}</div><div class="divider"></div>` : ''}
  <div class="footer">Thank You!</div>
</body>
</html>
  `.trim();
}

