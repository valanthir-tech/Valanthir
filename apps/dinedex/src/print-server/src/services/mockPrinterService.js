/**
 * Mock Printer Service
 * Simulates printer output for testing without physical hardware
 * Supports: file mode, PDF mode, console mode
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generatePDFFromESC_POS } from '../utils/pdfUtils.js';
import { formatKOTToHTML } from '../utils/kotFormatter.js';
import { formatBillToHTML } from '../utils/billFormatter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEST_PRINTS_DIR = path.resolve(__dirname, '../../test-prints');
const LOGS_DIR = path.resolve(__dirname, '../../logs');

// Ensure directories exist
[TEST_PRINTS_DIR, LOGS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

/**
 * Save ESC/POS buffer to text file (mock file mode)
 * @param {Buffer} buffer - ESC/POS command buffer
 * @param {string} jobId - Job ID for filename
 * @param {string} type - Document type (kot, bill)
 * @returns {Promise<string>} Path to saved file
 */
export async function saveToFile(buffer, jobId, type = 'print') {
  const filename = `${type}-${jobId}.txt`;
  const filepath = path.join(TEST_PRINTS_DIR, filename);
  
  // Convert buffer to readable text (remove control sequences)
  let text = buffer.toString('utf8');
  
  // Remove most ESC/POS control sequences for readability
  text = text
    .replace(/\x1B\[[0-9;]*[A-Za-z]/g, '') // ANSI sequences
    .replace(/\x1B[@-Z\\-_]/g, '') // ESC commands
    .replace(/\x1D[@-Z\\-_]/g, '') // GS commands
    .replace(/\x0D/g, '') // CR
    .replace(/[^\x20-\x7E\n\r]/g, ''); // Keep printable + newlines
  
  fs.writeFileSync(filepath, text, 'utf8');
  
  return filepath;
}

/**
 * Generate PDF from ESC/POS buffer (PDF mode)
 * @param {Buffer} buffer - ESC/POS command buffer
 * @param {string} jobId - Job ID for filename
 * @param {string} type - Document type (kot, bill)
 * @returns {Promise<string>} Path to generated PDF
 */
export async function generatePDF(buffer, jobId, type = 'print') {
  const filename = `${type}-${jobId}.pdf`;
  const filepath = path.join(TEST_PRINTS_DIR, filename);
  
  await generatePDFFromESC_POS(buffer, filepath);
  
  return filepath;
}

/**
 * Generate PDF from HTML (for better formatting)
 * @param {string} html - HTML content
 * @param {string} jobId - Job ID for filename
 * @param {string} type - Document type (kot, bill)
 * @returns {Promise<string>} Path to generated PDF
 */
export async function generatePDFFromHTML(html, jobId, type = 'print') {
  const { generatePDFFromHTML: genPDF } = await import('../utils/pdfUtils.js');
  const filename = `${type}-${jobId}.pdf`;
  const filepath = path.join(TEST_PRINTS_DIR, filename);
  
  await genPDF(html, filepath);
  
  return filepath;
}

/**
 * Log to console (console mode)
 * @param {Buffer} buffer - ESC/POS command buffer
 * @param {string} jobId - Job ID
 * @param {string} type - Document type
 */
export function logToConsole(buffer, jobId, type = 'print') {
  let text = buffer.toString('utf8');
  
  // Clean up for console display
  text = text
    .replace(/\x1B\[[0-9;]*[A-Za-z]/g, '')
    .replace(/\x1B[@-Z\\-_]/g, '')
    .replace(/\x1D[@-Z\\-_]/g, '')
    .replace(/\x0D/g, '')
    .replace(/[^\x20-\x7E\n\r]/g, '');
  
  console.log('\n' + '='.repeat(60));
  console.log(`[MOCK PRINT] ${type.toUpperCase()} - Job ID: ${jobId}`);
  console.log('='.repeat(60));
  console.log(text);
  console.log('='.repeat(60) + '\n');
}

/**
 * Process print job in mock mode
 * @param {Buffer} buffer - ESC/POS command buffer
 * @param {string} mode - mock | pdf | console
 * @param {string} jobId - Job ID
 * @param {string} type - Document type
 * @param {string} html - Optional HTML for PDF generation
 * @returns {Promise<{success: boolean, filepath?: string, message: string}>}
 */
export async function processMockPrint(buffer, mode, jobId, type, html = null) {
  try {
    switch (mode) {
      case 'file':
      case 'mock':
        const filepath = await saveToFile(buffer, jobId, type);
        return {
          success: true,
          filepath,
          message: `Saved to ${filepath}`
        };
        
      case 'pdf':
        let pdfPath;
        if (html) {
          pdfPath = await generatePDFFromHTML(html, jobId, type);
        } else {
          pdfPath = await generatePDF(buffer, jobId, type);
        }
        return {
          success: true,
          filepath: pdfPath,
          message: `Generated PDF at ${pdfPath}`
        };
        
      case 'console':
        logToConsole(buffer, jobId, type);
        return {
          success: true,
          message: `Printed to console`
        };
        
      default:
        throw new Error(`Unknown mock mode: ${mode}`);
    }
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}

