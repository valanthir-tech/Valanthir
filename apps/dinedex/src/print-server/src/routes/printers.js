/**
 * Printer Routes
 * Handles printer management and testing
 */

import express from 'express';
import { testNetworkPrinter } from '../services/networkPrinterService.js';
import { testUSBPrinter } from '../services/usbPrinterService.js';
import { registerPrinter } from './print.js';

const router = express.Router();

// In-memory printer registry (in production, load from database)
const printers = new Map();

/**
 * GET /api/printers
 * List all registered printers
 */
router.get('/', (req, res) => {
  const printerList = Array.from(printers.values()).map(printer => ({
    printerId: printer.printerId,
    name: printer.name,
    type: printer.type, // 'network' | 'usb'
    ip: printer.ip,
    port: printer.port,
    paper: printer.paper, // '58mm' | '80mm'
    status: printer.status || 'offline',
    createdAt: printer.createdAt,
  }));
  
  res.json(printerList);
});

/**
 * POST /api/printers
 * Register a new printer
 */
router.post('/', (req, res) => {
  try {
    const { printerId, name, type, ip, port, paper } = req.body;
    
    if (!printerId || !name || !type) {
      return res.status(400).json({ 
        error: 'Missing required fields: printerId, name, type' 
      });
    }
    
    if (type === 'network' && (!ip || !port)) {
      return res.status(400).json({ 
        error: 'Network printers require ip and port' 
      });
    }
    
    const printer = {
      printerId,
      name,
      type,
      ip: ip || null,
      port: port || 9100,
      paper: paper || '80mm',
      status: 'offline',
      createdAt: new Date().toISOString(),
    };
    
    printers.set(printerId, printer);
    registerPrinter(printerId, {
      type: printer.type,
      ip: printer.ip,
      port: printer.port,
      paper: printer.paper,
    });
    
    res.json({ ok: true, printer });
  } catch (error) {
    console.error('[Printers] Error registering printer:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/printers/test
 * Test printer connection
 */
router.post('/test', async (req, res) => {
  try {
    const { ip, port, type = 'network', devicePath } = req.body;
    
    if (type === 'network') {
      if (!ip || !port) {
        return res.status(400).json({ 
          error: 'Network printer test requires ip and port' 
        });
      }
      
      const result = await testNetworkPrinter(ip, port);
      res.json(result);
    } else if (type === 'usb') {
      if (!devicePath) {
        return res.status(400).json({ 
          error: 'USB printer test requires devicePath' 
        });
      }
      
      const result = await testUSBPrinter(devicePath);
      res.json(result);
    } else {
      res.status(400).json({ error: 'Invalid printer type' });
    }
  } catch (error) {
    console.error('[Printers] Error testing printer:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/printers/:printerId
 * Get printer details
 */
router.get('/:printerId', (req, res) => {
  const { printerId } = req.params;
  const printer = printers.get(printerId);
  
  if (!printer) {
    return res.status(404).json({ error: 'Printer not found' });
  }
  
  res.json(printer);
});

/**
 * DELETE /api/printers/:printerId
 * Remove printer
 */
router.delete('/:printerId', (req, res) => {
  const { printerId } = req.params;
  
  if (!printers.has(printerId)) {
    return res.status(404).json({ error: 'Printer not found' });
  }
  
  printers.delete(printerId);
  res.json({ ok: true, message: 'Printer removed' });
});

export default router;

