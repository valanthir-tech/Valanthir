/**
 * Authentication Types & Interfaces
 * 
 * This file defines the contract for all authentication providers.
 * By implementing the IAuthAdapter interface, we can easily swap
 * between Supabase, Firebase, Auth0, or any other provider.
 * 
 * @module auth/types
 */

// ============================================================================
// USER TYPES
// ============================================================================

/**
 * Provider-agnostic user representation
 */
export interface AuthUser {
    id: string
    email: string | null
    emailVerified: boolean
    lastSignInAt: Date | null
    createdAt: Date
    metadata: Record<string, any>
}

/**
 * Provider-agnostic session representation
 */
export interface AuthSession {
    accessToken: string
    refreshToken?: string
    expiresAt: Date
    user: AuthUser
}

/**
 * Super Admin profile data
 */
export interface SuperAdminProfile {
    id: string
    email: string | null
    fullName: string | null
    avatarUrl: string | null
    phone: string | null
    isSuperAdmin: boolean
    preferences: Record<string, any>
    createdAt: Date
    updatedAt: Date
}

// ============================================================================
// AUTH RESULT TYPES
// ============================================================================

export interface AuthResult<T = void> {
    success: boolean
    data?: T
    error?: AuthError
}

export interface AuthError {
    code: AuthErrorCode
    message: string
    details?: Record<string, any>
}

/**
 * Standardized error codes across all providers
 */
export type AuthErrorCode =
    | 'INVALID_CREDENTIALS'
    | 'USER_NOT_FOUND'
    | 'EMAIL_NOT_VERIFIED'
    | 'SESSION_EXPIRED'
    | 'RATE_LIMITED'
    | 'NETWORK_ERROR'
    | 'UNAUTHORIZED'
    | 'FORBIDDEN'
    | 'INVALID_TOKEN'
    | 'PROVIDER_ERROR'
    | 'UNKNOWN'

// ============================================================================
// AUTH ADAPTER INTERFACE (The Contract)
// ============================================================================

/**
 * Authentication Adapter Interface
 * 
 * This is the contract that ALL auth providers must implement.
 * When switching providers, you only need to create a new adapter
 * that implements this interface.
 * 
 * @example
 * // To switch from Supabase to Firebase:
 * // 1. Create FirebaseAuthAdapter implementing IAuthAdapter
 * // 2. Update auth/index.ts to use the new adapter
 * // 3. Done! No changes needed in components.
 */
export interface IAuthAdapter {
    // ──────────────────────────────────────────────────────────────────
    // AUTHENTICATION METHODS
    // ──────────────────────────────────────────────────────────────────

    /**
     * Sign in with email and password
     */
    signInWithPassword(email: string, password: string): Promise<AuthResult<AuthSession>>

    /**
     * Request a magic link login (passwordless)
     * Note: The actual email sending may be handled by an Edge Function
     */
    requestMagicLink(email: string): Promise<AuthResult<{ message: string }>>

    /**
     * Verify a magic link token (callback from email)
     */
    verifyMagicLink(token: string): Promise<AuthResult<AuthSession>>

    /**
     * Sign out the current user
     */
    signOut(): Promise<AuthResult<void>>

    /**
     * Refresh the current session
     */
    refreshSession(): Promise<AuthResult<AuthSession>>

    // ──────────────────────────────────────────────────────────────────
    // SESSION METHODS
    // ──────────────────────────────────────────────────────────────────

    /**
     * Get the current session (may return cached or fetch fresh)
     */
    getSession(): Promise<AuthResult<AuthSession | null>>

    /**
     * Get the current authenticated user
     */
    getCurrentUser(): Promise<AuthResult<AuthUser | null>>

    // ──────────────────────────────────────────────────────────────────
    // PROFILE METHODS (Admin-specific)
    // ──────────────────────────────────────────────────────────────────

    /**
     * Fetch the super admin profile for a user
     */
    fetchSuperAdminProfile(userId: string): Promise<AuthResult<SuperAdminProfile | null>>

    /**
     * Check if a user has super admin privileges
     */
    verifySuperAdminStatus(userId: string): Promise<AuthResult<boolean>>

    // ──────────────────────────────────────────────────────────────────
    // EVENT SUBSCRIPTIONS
    // ──────────────────────────────────────────────────────────────────

    /**
     * Subscribe to auth state changes
     * Returns an unsubscribe function
     */
    onAuthStateChange(
        callback: (event: AuthStateEvent, session: AuthSession | null) => void
    ): () => void
}

/**
 * Auth state change events (standardized across providers)
 */
export type AuthStateEvent =
    | 'SIGNED_IN'
    | 'SIGNED_OUT'
    | 'TOKEN_REFRESHED'
    | 'USER_UPDATED'
    | 'INITIAL_SESSION'

// ============================================================================
// CONFIGURATION TYPES
// ============================================================================

/**
 * Auth provider configuration
 */
export interface AuthConfig {
    provider: AuthProvider
    options?: AuthProviderOptions
}

export type AuthProvider = 'supabase' | 'firebase' | 'auth0' | 'custom'

export interface AuthProviderOptions {
    // Common options
    redirectUrl?: string
    persistSession?: boolean

    // Provider-specific options
    supabase?: {
        url: string
        anonKey: string
        serviceKey?: string
    }
    firebase?: {
        projectId: string
        apiKey: string
    }
    auth0?: {
        domain: string
        clientId: string
    }
}

// ============================================================================
// CACHE TYPES
// ============================================================================

/**
 * Cached auth state for fast initial load
 * Security: Short TTL (4 hours) to limit exposure if compromised
 */
export interface CachedAuthState {
    userId: string
    email: string | null
    profile: SuperAdminProfile | null
    isSuperAdmin: boolean
    timestamp: number
    /**
     * Fingerprint for cache invalidation
     * Hash of: user-agent + screen size
     */
    fingerprint: string
}

/**
 * Cache configuration
 */
export const AUTH_CACHE_CONFIG = {
    /** Cache key in localStorage */
    KEY: 'admin_auth_cache_v2',

    /** Time-to-live in milliseconds (4 hours - reduced for security) */
    TTL_MS: 4 * 60 * 60 * 1000,

    /** Maximum cache entries (for multi-user support) */
    MAX_ENTRIES: 1,
} as const
