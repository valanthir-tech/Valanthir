/**
 * Network Printer Service
 * Sends ESC/POS commands to network printers via TCP/IP
 */

import net from 'net';
import { config } from '../config/default.js';

/**
 * Send ESC/POS buffer to network printer
 * @param {Buffer} buffer - ESC/POS command buffer
 * @param {string} ip - Printer IP address
 * @param {number} port - Printer port (default 9100)
 * @param {number} timeout - Connection timeout in ms
 * @returns {Promise<void>}
 */
export async function sendToNetworkPrinter(buffer, ip, port = 9100, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const socket = new net.Socket();
    let isResolved = false;
    
    const cleanup = () => {
      if (!isResolved) {
        isResolved = true;
        socket.destroy();
      }
    };
    
    const onError = (error) => {
      cleanup();
      reject(new Error(`Network printer error (${ip}:${port}): ${error.message}`));
    };
    
    const onTimeout = () => {
      cleanup();
      reject(new Error(`Network printer timeout (${ip}:${port})`));
    };
    
    socket.setTimeout(timeout);
    socket.once('timeout', onTimeout);
    socket.once('error', onError);
    
    socket.connect(port, ip, () => {
      socket.write(buffer, (err) => {
        if (err) {
          onError(err);
          return;
        }
        
        // Wait a bit for data to be sent, then close
        setTimeout(() => {
          cleanup();
          resolve();
        }, 500);
      });
    });
    
    socket.once('close', () => {
      if (!isResolved) {
        isResolved = true;
        resolve();
      }
    });
  });
}

/**
 * Test network printer connection
 * @param {string} ip - Printer IP address
 * @param {number} port - Printer port
 * @returns {Promise<{ok: boolean, message: string}>}
 */
export async function testNetworkPrinter(ip, port = 9100) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let isResolved = false;
    
    const cleanup = () => {
      if (!isResolved) {
        isResolved = true;
        socket.destroy();
      }
    };
    
    const timeout = setTimeout(() => {
      cleanup();
      resolve({ ok: false, message: `Connection timeout to ${ip}:${port}` });
    }, 3000);
    
    socket.once('error', (error) => {
      clearTimeout(timeout);
      cleanup();
      resolve({ ok: false, message: `Connection failed: ${error.message}` });
    });
    
    socket.connect(port, ip, () => {
      clearTimeout(timeout);
      cleanup();
      resolve({ ok: true, message: `Successfully connected to ${ip}:${port}` });
    });
  });
}

