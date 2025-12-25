/**
 * ESC/POS Service
 * Generates ESC/POS command buffers for thermal printers
 */

import { formatKOTToESC_POS } from '../utils/kotFormatter.js';
import { formatBillToESC_POS } from '../utils/billFormatter.js';

/**
 * Generate ESC/POS commands for KOT
 * @param {Object} kotData - KOT data
 * @param {Object} options - Options (paperWidth, restaurantInfo)
 * @returns {Buffer} ESC/POS command buffer
 */
export function generateKOTCommands(kotData, options = {}) {
  return formatKOTToESC_POS(kotData, options);
}

/**
 * Generate ESC/POS commands for Bill
 * @param {Object} billData - Bill data
 * @param {Object} options - Options (paperWidth, restaurantInfo)
 * @returns {Buffer} ESC/POS command buffer
 */
export function generateBillCommands(billData, options = {}) {
  return formatBillToESC_POS(billData, options);
}

/**
 * Add QR code to ESC/POS buffer
 * @param {Buffer} buffer - Existing buffer
 * @param {string} qrData - QR code data
 * @returns {Buffer} Updated buffer
 */
export function addQRCode(buffer, qrData) {
  const commands = [];
  
  // ESC/POS QR code commands (simplified)
  // Note: Actual implementation depends on printer model
  commands.push('\x1B\x61\x01'); // Center
  commands.push('\x1D\x28\x6B\x04\x00\x31\x41\x32\x00'); // QR code model
  commands.push('\x1D\x28\x6B\x03\x00\x31\x43\x08'); // QR code size
  commands.push('\x1D\x28\x6B\x03\x00\x31\x45\x30'); // QR code error correction
  commands.push(`\x1D\x28\x6B${String.fromCharCode(qrData.length + 3)}${String.fromCharCode(0)}31P1${String.fromCharCode(0)}${qrData}`); // QR data
  commands.push('\x1D\x28\x6B\x03\x00\x31Q0'); // Print QR
  commands.push('\n\n');
  
  const qrBuffer = Buffer.from(commands.join(''), 'utf8');
  return Buffer.concat([buffer, qrBuffer]);
}

/**
 * Add barcode to ESC/POS buffer
 * @param {Buffer} buffer - Existing buffer
 * @param {string} barcodeData - Barcode data
 * @param {string} type - Barcode type (CODE128, EAN13, etc.)
 * @returns {Buffer} Updated buffer
 */
export function addBarcode(buffer, barcodeData, type = 'CODE128') {
  const commands = [];
  
  commands.push('\x1B\x61\x01'); // Center
  commands.push('\x1D\x68\x64'); // Barcode height
  commands.push('\x1D\x77\x02'); // Barcode width
  commands.push('\x1D\x48\x02'); // HRI position (below)
  
  // Barcode type selection
  const typeMap = {
    'CODE128': '\x1D\x6B\x49',
    'EAN13': '\x1D\x6B\x04',
    'EAN8': '\x1D\x6B\x03',
  };
  
  const typeCmd = typeMap[type] || typeMap['CODE128'];
  commands.push(typeCmd);
  commands.push(String.fromCharCode(barcodeData.length));
  commands.push(barcodeData);
  commands.push('\n\n');
  
  const barcodeBuffer = Buffer.from(commands.join(''), 'utf8');
  return Buffer.concat([buffer, barcodeBuffer]);
}

