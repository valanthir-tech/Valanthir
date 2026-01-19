/**
 * Secure Auth Cache Manager
 * 
 * Provides secure caching of auth state for fast initial load.
 * Security features:
 * - Short TTL (4 hours instead of 24)
 * - Device fingerprinting for cache invalidation
 * - Automatic cleanup on logout
 * 
 * @module auth/cache
 */

import type { CachedAuthState, SuperAdminProfile } from './types'
import { AUTH_CACHE_CONFIG } from './types'

// ============================================================================
// FINGERPRINTING
// ============================================================================

/**
 * Generate a simple device fingerprint for cache validation
 * This helps prevent session theft across devices
 * Note: This is NOT a security measure, just an additional validation layer
 */
function generateFingerprint(): string {
    try {
        const components = [
            navigator.userAgent,
            screen.width.toString(),
            screen.height.toString(),
            new Date().getTimezoneOffset().toString(),
        ]

        // Simple hash function
        const str = components.join('|')
        let hash = 0
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i)
            hash = ((hash << 5) - hash) + char
            hash = hash & hash // Convert to 32-bit integer
        }

        return Math.abs(hash).toString(36)
    } catch {
        return 'unknown'
    }
}

// ============================================================================
// CACHE OPERATIONS
// ============================================================================

/**
 * Get cached auth state if valid
 * Returns null if:
 * - No cache exists
 * - Cache has expired
 * - Device fingerprint doesn't match
 */
export function getCachedAuthState(): CachedAuthState | null {
    try {
        const cached = localStorage.getItem(AUTH_CACHE_CONFIG.KEY)
        if (!cached) return null

        const parsed: CachedAuthState = JSON.parse(cached)

        // Check TTL expiry
        const age = Date.now() - parsed.timestamp
        if (age > AUTH_CACHE_CONFIG.TTL_MS) {
            clearCachedAuthState()
            return null
        }

        // Validate fingerprint (optional security layer)
        const currentFingerprint = generateFingerprint()
        if (parsed.fingerprint !== currentFingerprint) {
            // Log for monitoring (not critical, just informational)
            console.info('[Auth Cache] Fingerprint mismatch - cache invalidated')
            clearCachedAuthState()
            return null
        }

        return parsed
    } catch (err) {
        // Silently fail and clear corrupted cache
        clearCachedAuthState()
        return null
    }
}

/**
 * Save auth state to cache
 */
export function setCachedAuthState(state: {
    userId: string
    email: string | null
    profile: SuperAdminProfile | null
    isSuperAdmin: boolean
}): void {
    try {
        const cacheData: CachedAuthState = {
            ...state,
            timestamp: Date.now(),
            fingerprint: generateFingerprint(),
        }

        localStorage.setItem(AUTH_CACHE_CONFIG.KEY, JSON.stringify(cacheData))
    } catch {
        // Silently fail if localStorage is not available
        // This is acceptable - cache is performance optimization, not critical
    }
}

/**
 * Clear the auth cache
 * Should be called on:
 * - Logout
 * - Session expiry
 * - Auth errors
 */
export function clearCachedAuthState(): void {
    try {
        localStorage.removeItem(AUTH_CACHE_CONFIG.KEY)

        // Also clear any legacy cache keys for migration
        localStorage.removeItem('admin_auth_cache')
    } catch {
        // Silently fail
    }
}

/**
 * Check if cache exists and is potentially valid (without full validation)
 * Used for optimistic rendering decisions
 */
export function hasAuthCache(): boolean {
    try {
        const cached = localStorage.getItem(AUTH_CACHE_CONFIG.KEY)
        if (!cached) return false

        const parsed = JSON.parse(cached)
        const age = Date.now() - parsed.timestamp

        return age <= AUTH_CACHE_CONFIG.TTL_MS
    } catch {
        return false
    }
}

/**
 * Get cache age in milliseconds
 * Returns null if no cache exists
 */
export function getCacheAge(): number | null {
    try {
        const cached = localStorage.getItem(AUTH_CACHE_CONFIG.KEY)
        if (!cached) return null

        const parsed = JSON.parse(cached)
        return Date.now() - parsed.timestamp
    } catch {
        return null
    }
}
