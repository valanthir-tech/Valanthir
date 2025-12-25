/**
 * Mock Printer Test Script
 * Demonstrates mock printing functionality
 */

import { formatKOTToESC_POS, formatKOTToHTML } from '../src/utils/kotFormatter.js';
import { formatBillToESC_POS, formatBillToHTML } from '../src/utils/billFormatter.js';
import { processMockPrint } from '../src/services/mockPrinterService.js';
import { randomUUID } from 'crypto';

// Sample KOT data
const sampleKOT = {
  kotNumber: 'KOT-001',
  orderNumber: 'ORD-12345',
  tableNumber: '5',
  orderType: 'dine-in',
  items: [
    { name: 'Butter Chicken', quantity: 2, price: 450 },
    { name: 'Garlic Naan', quantity: 4, price: 60, notes: 'Extra butter' },
    { name: 'Mango Lassi', quantity: 2, price: 120 },
  ],
  waiter: 'Ram Sharma',
  createdAt: new Date(),
  notes: 'Please make it spicy',
};

// Sample Bill data
const sampleBill = {
  invoiceNumber: 'INV-001',
  orderNumber: 'ORD-12345',
  tableNumber: '5',
  orderType: 'dine-in',
  customerName: 'John Doe',
  customerPhone: '+977 9841234567',
  items: [
    { name: 'Butter Chicken', quantity: 2, price: 450 },
    { name: 'Garlic Naan', quantity: 4, price: 60 },
    { name: 'Mango Lassi', quantity: 2, price: 120 },
  ],
  subtotal: 1140,
  discount: 50,
  discountPercent: 4.39,
  tax: 148.2,
  taxPercent: 13,
  total: 1238.2,
  paymentMethod: 'cash',
  paymentStatus: 'paid',
  tenderAmount: 1500,
  changeAmount: 261.8,
  waiter: 'Ram Sharma',
  createdAt: new Date(),
  remarks: 'Thank you for visiting!',
};

const restaurantInfo = {
  name: 'Test Restaurant',
  address: '123 Main Street, Kathmandu, Nepal',
  phone: '+977 1 1234567',
  panNumber: '123456789',
};

async function runTests() {
  console.log('='.repeat(60));
  console.log('Mock Printer Test');
  console.log('='.repeat(60));
  
  // Test 1: KOT - File mode
  console.log('\n[Test 1] Generating KOT in file mode...');
  const kotBuffer = formatKOTToESC_POS(sampleKOT, { 
    paperWidth: '80mm', 
    restaurantInfo 
  });
  const kotHtml = formatKOTToHTML(sampleKOT, { 
    paperWidth: '80mm', 
    restaurantInfo 
  });
  
  const kotJobId = randomUUID();
  const kotFileResult = await processMockPrint(
    kotBuffer, 
    'file', 
    kotJobId, 
    'kot',
    kotHtml
  );
  console.log('Result:', kotFileResult);
  
  // Test 2: KOT - PDF mode
  console.log('\n[Test 2] Generating KOT in PDF mode...');
  const kotPdfResult = await processMockPrint(
    kotBuffer, 
    'pdf', 
    randomUUID(), 
    'kot',
    kotHtml
  );
  console.log('Result:', kotPdfResult);
  
  // Test 3: Bill - File mode
  console.log('\n[Test 3] Generating Bill in file mode...');
  const billBuffer = formatBillToESC_POS(sampleBill, { 
    paperWidth: '80mm', 
    restaurantInfo 
  });
  const billHtml = formatBillToHTML(sampleBill, { 
    paperWidth: '80mm', 
    restaurantInfo 
  });
  
  const billJobId = randomUUID();
  const billFileResult = await processMockPrint(
    billBuffer, 
    'file', 
    billJobId, 
    'bill',
    billHtml
  );
  console.log('Result:', billFileResult);
  
  // Test 4: Bill - PDF mode
  console.log('\n[Test 4] Generating Bill in PDF mode...');
  const billPdfResult = await processMockPrint(
    billBuffer, 
    'pdf', 
    randomUUID(), 
    'bill',
    billHtml
  );
  console.log('Result:', billPdfResult);
  
  // Test 5: Console mode
  console.log('\n[Test 5] Console mode output:');
  await processMockPrint(
    kotBuffer, 
    'console', 
    randomUUID(), 
    'kot'
  );
  
  console.log('\n' + '='.repeat(60));
  console.log('Tests completed!');
  console.log('Check the test-prints/ directory for generated files.');
  console.log('='.repeat(60));
}

// Run tests
runTests().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});

