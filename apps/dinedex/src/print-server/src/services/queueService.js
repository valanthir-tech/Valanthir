/**
 * Print Queue Service
 * Manages print jobs with retry logic and status tracking
 */

import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from '../config/default.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory queue
const queue = new Map();

// Job statuses
export const JOB_STATUS = {
  QUEUED: 'queued',
  PRINTING: 'printing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  RETRYING: 'retrying',
};

/**
 * Load queue from persistence file (if enabled)
 */
function loadQueue() {
  if (!config.queue.persistence) return;
  
  const filepath = path.resolve(__dirname, '../../', config.queue.persistenceFile);
  if (fs.existsSync(filepath)) {
    try {
      const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      data.forEach(job => {
        queue.set(job.jobId, job);
      });
      console.log(`[Queue] Loaded ${queue.size} jobs from persistence file`);
    } catch (error) {
      console.error('[Queue] Failed to load persistence file:', error.message);
    }
  }
}

/**
 * Save queue to persistence file (if enabled)
 */
function saveQueue() {
  if (!config.queue.persistence) return;
  
  const filepath = path.resolve(__dirname, '../../', config.queue.persistenceFile);
  const dir = path.dirname(filepath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  try {
    const jobs = Array.from(queue.values());
    fs.writeFileSync(filepath, JSON.stringify(jobs, null, 2), 'utf8');
  } catch (error) {
    console.error('[Queue] Failed to save persistence file:', error.message);
  }
}

// Load on startup
loadQueue();

// Save periodically (every 30 seconds)
if (config.queue.persistence) {
  setInterval(saveQueue, 30000);
}

/**
 * Create a new print job
 * @param {Object} jobData - Job data
 * @returns {string} Job ID
 */
export function enqueueJob(jobData) {
  const jobId = randomUUID();
  const job = {
    jobId,
    printerId: jobData.printerId,
    type: jobData.type, // 'kot' | 'bill'
    data: jobData.data, // kotData or billData
    status: JOB_STATUS.QUEUED,
    attempts: 0,
    maxAttempts: config.queue.maxRetries,
    lastError: null,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };
  
  queue.set(jobId, job);
  saveQueue();
  
  return jobId;
}

/**
 * Get job by ID
 * @param {string} jobId - Job ID
 * @returns {Object|null} Job object
 */
export function getJob(jobId) {
  return queue.get(jobId) || null;
}

/**
 * Get all jobs
 * @param {Object} filters - Optional filters (status, printerId)
 * @returns {Array} Array of jobs
 */
export function getAllJobs(filters = {}) {
  let jobs = Array.from(queue.values());
  
  if (filters.status) {
    jobs = jobs.filter(job => job.status === filters.status);
  }
  
  if (filters.printerId) {
    jobs = jobs.filter(job => job.printerId === filters.printerId);
  }
  
  return jobs.sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );
}

/**
 * Update job status
 * @param {string} jobId - Job ID
 * @param {string} status - New status
 * @param {string} error - Error message (if any)
 */
export function updateJobStatus(jobId, status, error = null) {
  const job = queue.get(jobId);
  if (!job) return;
  
  job.status = status;
  job.lastError = error;
  job.attempts += 1;
  
  if (status === JOB_STATUS.COMPLETED || status === JOB_STATUS.FAILED) {
    job.completedAt = new Date().toISOString();
  }
  
  queue.set(jobId, job);
  saveQueue();
}

/**
 * Get next job to process
 * @returns {Object|null} Next job or null
 */
export function getNextJob() {
  for (const job of queue.values()) {
    if (job.status === JOB_STATUS.QUEUED || job.status === JOB_STATUS.RETRYING) {
      if (job.attempts < job.maxAttempts) {
        return job;
      } else {
        // Max attempts reached, mark as failed
        updateJobStatus(job.jobId, JOB_STATUS.FAILED, 'Max retry attempts reached');
      }
    }
  }
  return null;
}

/**
 * Calculate retry delay (exponential backoff)
 * @param {number} attempt - Attempt number (1-based)
 * @returns {number} Delay in milliseconds
 */
export function getRetryDelay(attempt) {
  const baseDelay = config.queue.retryDelayMs;
  return baseDelay * Math.pow(2, attempt - 1); // 1s, 2s, 4s, 8s...
}

/**
 * Process a job (called by worker)
 * @param {string} jobId - Job ID
 * @param {Function} printFunction - Function to execute printing
 * @returns {Promise<boolean>} Success status
 */
export async function processJob(jobId, printFunction) {
  const job = getJob(jobId);
  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }
  
  updateJobStatus(jobId, JOB_STATUS.PRINTING);
  
  try {
    await printFunction(job.data, job.printerId);
    updateJobStatus(jobId, JOB_STATUS.COMPLETED);
    return true;
  } catch (error) {
    const errorMessage = error.message || 'Unknown error';
    
    if (job.attempts < job.maxAttempts) {
      // Schedule retry
      const delay = getRetryDelay(job.attempts + 1);
      updateJobStatus(jobId, JOB_STATUS.RETRYING, errorMessage);
      
      setTimeout(() => {
        processJob(jobId, printFunction).catch(err => {
          console.error(`[Queue] Retry failed for job ${jobId}:`, err.message);
        });
      }, delay);
      
      return false;
    } else {
      // Max attempts reached
      updateJobStatus(jobId, JOB_STATUS.FAILED, errorMessage);
      return false;
    }
  }
}

/**
 * Clear completed/failed jobs older than specified hours
 * @param {number} hours - Hours threshold
 * @returns {number} Number of jobs cleared
 */
export function clearOldJobs(hours = 24) {
  const threshold = new Date(Date.now() - hours * 60 * 60 * 1000);
  let cleared = 0;
  
  for (const [jobId, job] of queue.entries()) {
    if (
      (job.status === JOB_STATUS.COMPLETED || job.status === JOB_STATUS.FAILED) &&
      job.completedAt &&
      new Date(job.completedAt) < threshold
    ) {
      queue.delete(jobId);
      cleared++;
    }
  }
  
  if (cleared > 0) {
    saveQueue();
  }
  
  return cleared;
}

// Clean up old jobs every hour
setInterval(() => {
  const cleared = clearOldJobs(24);
  if (cleared > 0) {
    console.log(`[Queue] Cleared ${cleared} old jobs`);
  }
}, 60 * 60 * 1000);

