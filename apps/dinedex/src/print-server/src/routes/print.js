/**
 * Print Routes
 * Handles print job requests for KOT and Bills
 */

import express from 'express';
import { enqueueJob, processJob } from '../services/queueService.js';
import { generateKOTCommands, generateBillCommands } from '../services/escposService.js';
import { sendToNetworkPrinter } from '../services/networkPrinterService.js';
import { processMockPrint } from '../services/mockPrinterService.js';
import { formatKOTToHTML } from '../utils/kotFormatter.js';
import { formatBillToHTML } from '../utils/billFormatter.js';
import { config } from '../config/default.js';

const router = express.Router();

// Store printer configurations (in production, load from database)
const printerConfigs = new Map();

/**
 * Register a printer configuration
 * This would typically come from your database
 */
export function registerPrinter(printerId, config) {
  printerConfigs.set(printerId, config);
}

/**
 * Get printer configuration
 */
function getPrinterConfig(printerId) {
  return printerConfigs.get(printerId) || {
    type: 'network',
    ip: config.network.defaultIp,
    port: config.network.defaultPort,
    paper: '80mm',
  };
}

/**
 * POST /api/print/kot
 * Queue a KOT print job
 */
router.post('/kot', async (req, res) => {
  try {
    const { printerId, copies = 1, kotData } = req.body;
    
    if (!printerId) {
      return res.status(400).json({ error: 'printerId is required' });
    }
    
    if (!kotData) {
      return res.status(400).json({ error: 'kotData is required' });
    }
    
    // Validate kotData structure
    if (!kotData.kotNumber || !kotData.orderNumber || !kotData.items) {
      return res.status(400).json({ 
        error: 'Invalid kotData: missing required fields (kotNumber, orderNumber, items)' 
      });
    }
    
    // Ensure createdAt is a Date object
    if (kotData.createdAt && typeof kotData.createdAt === 'string') {
      kotData.createdAt = new Date(kotData.createdAt);
    } else if (!kotData.createdAt) {
      kotData.createdAt = new Date();
    }
    
    // Enqueue job for each copy
    const jobIds = [];
    for (let i = 0; i < copies; i++) {
      const jobId = enqueueJob({
        printerId,
        type: 'kot',
        data: kotData,
      });
      jobIds.push(jobId);
      
      // Process immediately (async)
      processPrintJob(jobId, 'kot', kotData, printerId).catch(err => {
        console.error(`[Print] Failed to process job ${jobId}:`, err.message);
      });
    }
    
    res.json({
      jobId: jobIds[0], // Return first job ID for backward compatibility
      jobIds, // Return all job IDs
      status: 'queued',
      copies,
    });
  } catch (error) {
    console.error('[Print] Error in /kot:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/print/bill
 * Queue a Bill print job
 */
router.post('/bill', async (req, res) => {
  try {
    const { printerId, copies = 1, billData } = req.body;
    
    if (!printerId) {
      return res.status(400).json({ error: 'printerId is required' });
    }
    
    if (!billData) {
      return res.status(400).json({ error: 'billData is required' });
    }
    
    // Validate billData structure
    if (!billData.invoiceNumber || !billData.orderNumber || !billData.items) {
      return res.status(400).json({ 
        error: 'Invalid billData: missing required fields (invoiceNumber, orderNumber, items)' 
      });
    }
    
    // Ensure createdAt is a Date object
    if (billData.createdAt && typeof billData.createdAt === 'string') {
      billData.createdAt = new Date(billData.createdAt);
    } else if (!billData.createdAt) {
      billData.createdAt = new Date();
    }
    
    // Enqueue job for each copy
    const jobIds = [];
    for (let i = 0; i < copies; i++) {
      const jobId = enqueueJob({
        printerId,
        type: 'bill',
        data: billData,
      });
      jobIds.push(jobId);
      
      // Process immediately (async)
      processPrintJob(jobId, 'bill', billData, printerId).catch(err => {
        console.error(`[Print] Failed to process job ${jobId}:`, err.message);
      });
    }
    
    res.json({
      jobId: jobIds[0],
      jobIds,
      status: 'queued',
      copies,
    });
  } catch (error) {
    console.error('[Print] Error in /bill:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Process a print job
 */
async function processPrintJob(jobId, type, data, printerId) {
  const printerConfig = getPrinterConfig(printerId);
  const paperWidth = printerConfig.paper || '80mm';
  const restaurantInfo = printerConfig.restaurantInfo || {};
  
  // Generate ESC/POS commands
  let buffer;
  let html;
  
  if (type === 'kot') {
    buffer = generateKOTCommands(data, { paperWidth, restaurantInfo });
    html = formatKOTToHTML(data, { paperWidth, restaurantInfo });
  } else {
    buffer = generateBillCommands(data, { paperWidth, restaurantInfo });
    html = formatBillToHTML(data, { paperWidth, restaurantInfo });
  }
  
  // Route to appropriate printer service based on mode
  if (config.print.mode === 'network') {
    // Send to network printer
    await sendToNetworkPrinter(
      buffer,
      printerConfig.ip,
      printerConfig.port || 9100,
      config.network.timeout
    );
  } else {
    // Mock mode (file, pdf, console)
    await processMockPrint(buffer, config.print.mode, jobId, type, html);
  }
}

export default router;

