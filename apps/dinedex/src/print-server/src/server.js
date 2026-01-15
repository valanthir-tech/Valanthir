/**
 * Print Server
 * Express microservice for thermal printer communication
 */

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { config } from './config/default.js';
import printRoutes from './routes/print.js';
import printerRoutes from './routes/printers.js';
import queueRoutes from './routes/queue.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware
const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    mode: config.print.mode,
    timestamp: new Date().toISOString() 
  });
});

// API Routes
app.use('/api/print', printRoutes);
app.use('/api/printers', printerRoutes);
app.use('/api/queue', queueRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server] Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(config.server.env === 'development' && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Ensure directories exist
const dirs = [
  path.resolve(__dirname, '../test-prints'),
  path.resolve(__dirname, '../logs'),
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Start server
const PORT = config.server.port;

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('DineDex Print Server');
  console.log('='.repeat(60));
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${config.server.env}`);
  console.log(`Print Mode: ${config.print.mode}`);
  console.log(`Log Level: ${config.logging.level}`);
  console.log('='.repeat(60));
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API Base: http://localhost:${PORT}/api`);
  console.log('='.repeat(60));
  
  if (config.print.mode !== 'network') {
    console.log(`\n[MOCK MODE] Outputs will be saved to: ${path.resolve(__dirname, '../test-prints')}`);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n[SIGTERM] Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n[SIGINT] Shutting down gracefully...');
  process.exit(0);
});

export default app;

