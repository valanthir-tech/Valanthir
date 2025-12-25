/**
 * Queue Routes
 * Handles print queue status and management
 */

import express from 'express';
import { getAllJobs, getJob } from '../services/queueService.js';

const router = express.Router();

/**
 * GET /api/queue
 * Get all print jobs (with optional filters)
 */
router.get('/', (req, res) => {
  try {
    const { status, printerId } = req.query;
    
    const filters = {};
    if (status) filters.status = status;
    if (printerId) filters.printerId = printerId;
    
    const jobs = getAllJobs(filters);
    
    // Format for response
    const formattedJobs = jobs.map(job => ({
      jobId: job.jobId,
      printerId: job.printerId,
      type: job.type,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      lastError: job.lastError,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    }));
    
    res.json(formattedJobs);
  } catch (error) {
    console.error('[Queue] Error getting jobs:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/queue/:jobId
 * Get specific job status
 */
router.get('/:jobId', (req, res) => {
  try {
    const { jobId } = req.params;
    const job = getJob(jobId);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json({
      jobId: job.jobId,
      printerId: job.printerId,
      type: job.type,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      lastError: job.lastError,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    });
  } catch (error) {
    console.error('[Queue] Error getting job:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;

