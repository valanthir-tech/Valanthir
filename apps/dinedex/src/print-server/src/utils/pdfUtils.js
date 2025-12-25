/**
 * PDF Utilities
 * Generate PDF from HTML or ESC/POS commands for testing
 */

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate PDF from HTML string
 * @param {string} html - HTML content
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} Path to generated PDF
 */
export async function generatePDFFromHTML(html, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      // Create output directory if it doesn't exist
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      // For now, we'll create a simple PDF with text
      // In production, you might want to use a library like puppeteer or html-pdf
      const doc = new PDFDocument({
        size: [226.77, 841.89], // 80mm width in points (80mm = 226.77pt)
        margins: { top: 10, bottom: 10, left: 10, right: 10 },
      });
      
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);
      
      // Extract text from HTML (simple approach)
      const textContent = html
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
      
      // Split into lines and add to PDF
      const lines = textContent.split('\n').filter(line => line.trim());
      lines.forEach(line => {
        doc.fontSize(10).text(line.trim(), { align: 'left' });
      });
      
      doc.end();
      
      stream.on('finish', () => {
        resolve(outputPath);
      });
      
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate PDF from ESC/POS buffer (converts to readable text)
 * @param {Buffer} escposBuffer - ESC/POS command buffer
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} Path to generated PDF
 */
export async function generatePDFFromESC_POS(escposBuffer, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      const doc = new PDFDocument({
        size: [226.77, 841.89], // 80mm width
        margins: { top: 10, bottom: 10, left: 10, right: 10 },
      });
      
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);
      
      // Convert ESC/POS to readable text
      let text = escposBuffer.toString('utf8');
      
      // Remove ESC/POS control sequences (simplified)
      text = text
        .replace(/\x1B\[[0-9;]*[A-Za-z]/g, '') // ANSI escape sequences
        .replace(/\x1B[@-Z\\-_]/g, '') // ESC commands
        .replace(/\x1D[@-Z\\-_]/g, '') // GS commands
        .replace(/\x0A/g, '\n') // LF
        .replace(/\x0D/g, '') // CR
        .replace(/[^\x20-\x7E\n]/g, ''); // Remove non-printable
      
      const lines = text.split('\n').filter(line => line.trim());
      lines.forEach(line => {
        doc.fontSize(10).text(line.trim(), { align: 'left' });
      });
      
      doc.end();
      
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

