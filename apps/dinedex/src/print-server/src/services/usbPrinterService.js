/**
 * USB Printer Service
 * Sends ESC/POS commands to USB-connected thermal printers
 * 
 * NOTE: USB printer support requires platform-specific drivers and libraries.
 * This is a stub implementation. For production use, consider:
 * - escpos-usb package (requires libusb)
 * - node-usb package
 * - Platform-specific implementations (Windows: win32-usb, Linux: libusb)
 * 
 * See README.md for setup instructions.
 */

/**
 * Send ESC/POS buffer to USB printer
 * @param {Buffer} buffer - ESC/POS command buffer
 * @param {string} devicePath - USB device path or vendor/product ID
 * @returns {Promise<void>}
 */
export async function sendToUSBPrinter(buffer, devicePath) {
  // Stub implementation
  throw new Error(
    'USB printer support is not implemented. ' +
    'Please use network printers or install USB printer drivers. ' +
    'See README.md for USB printer setup instructions.'
  );
}

/**
 * List available USB printers
 * @returns {Promise<Array<{id: string, name: string, path: string}>>}
 */
export async function listUSBPrinters() {
  // Stub implementation
  return Promise.resolve([]);
}

/**
 * Test USB printer connection
 * @param {string} devicePath - USB device path
 * @returns {Promise<{ok: boolean, message: string}>}
 */
export async function testUSBPrinter(devicePath) {
  return Promise.resolve({
    ok: false,
    message: 'USB printer support is not implemented. Use network printers instead.'
  });
}

