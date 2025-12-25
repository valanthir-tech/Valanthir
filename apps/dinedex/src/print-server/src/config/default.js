/**
 * Default configuration for print server
 */

export const config = {
  server: {
    port: process.env.PORT || 3001,
    env: process.env.NODE_ENV || 'development',
  },
  
  print: {
    mode: process.env.PRINT_MODE || 'mock', // mock | pdf | console | network
    defaultPaperWidth: '80mm', // 58mm | 80mm
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  
  queue: {
    maxRetries: parseInt(process.env.MAX_RETRY_ATTEMPTS || '3', 10),
    retryDelayMs: parseInt(process.env.RETRY_DELAY_MS || '1000', 10),
    persistence: process.env.QUEUE_PERSISTENCE === 'true',
    persistenceFile: process.env.QUEUE_PERSISTENCE_FILE || './logs/queue.json',
  },
  
  network: {
    defaultIp: process.env.DEFAULT_PRINTER_IP || '192.168.1.100',
    defaultPort: parseInt(process.env.DEFAULT_PRINTER_PORT || '9100', 10),
    timeout: 5000, // 5 seconds
  },
  
  paths: {
    testPrints: './test-prints',
    logs: './logs',
  },
};

