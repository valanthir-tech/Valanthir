/**
 * Production-safe logger utility
 * 
 * In production, console.log is disabled while console.error/warn are kept
 * for monitoring critical issues. In development, all logging is enabled.
 * 
 * Usage:
 *   import { logger } from '@/lib/logger'
 *   logger.log('Debug info')     // Only in development
 *   logger.error('Error:', err)  // Always logged
 *   logger.warn('Warning')       // Always logged
 */

const isDevelopment = import.meta.env.DEV
const isDebugEnabled = import.meta.env.VITE_DEBUG === 'true'

export const logger = {
  /**
   * Log debug information - ONLY in development
   */
  log: (...args: unknown[]) => {
    if (isDevelopment || isDebugEnabled) {
      
    }
  },
}

export default logger
