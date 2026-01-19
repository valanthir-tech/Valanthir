/**
 * Authentication Service Factory
 * 
 * This is the main entry point for the authentication system.
 * It provides a factory for creating auth adapters and exports
 * the singleton instance used throughout the application.
 * 
 * To switch providers:
 * 1. Create a new adapter implementing IAuthAdapter
 * 2. Update the AUTH_PROVIDER constant
 * 3. Import the new adapter in the switch statement
 * 
 * @module auth
 */

import type { IAuthAdapter, AuthProvider } from './types'
import { createSupabaseAuthAdapter } from './adapters/supabase.adapter'

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * Current auth provider
 * Change this to switch providers:
 * - 'supabase' (current)
 * - 'firebase' (future)
 * - 'auth0' (future)
 * - 'custom' (future)
 */
const AUTH_PROVIDER: AuthProvider = 'supabase'

// ============================================================================
// FACTORY
// ============================================================================

/**
 * Create an auth adapter based on the configured provider
 */
function createAuthAdapter(provider: AuthProvider = AUTH_PROVIDER): IAuthAdapter {
    switch (provider) {
        case 'supabase':
            return createSupabaseAuthAdapter()

        case 'firebase':
            // Future: import and return Firebase adapter
            throw new Error('Firebase auth adapter not implemented yet')

        case 'auth0':
            // Future: import and return Auth0 adapter
            throw new Error('Auth0 auth adapter not implemented yet')

        case 'custom':
            // Future: import and return custom adapter
            throw new Error('Custom auth adapter not implemented yet')

        default:
            throw new Error(`Unknown auth provider: ${provider}`)
    }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

/**
 * The singleton auth adapter instance
 * Use this throughout the application for all auth operations
 */
export const authAdapter: IAuthAdapter = createAuthAdapter()

// ============================================================================
// RE-EXPORTS
// ============================================================================

// Export types for use in components
export type {
    IAuthAdapter,
    AuthUser,
    AuthSession,
    SuperAdminProfile,
    AuthResult,
    AuthError,
    AuthErrorCode,
    AuthStateEvent,
    CachedAuthState,
} from './types'

// Export cache utilities
export {
    getCachedAuthState,
    setCachedAuthState,
    clearCachedAuthState,
    hasAuthCache,
    getCacheAge,
} from './cache'

// Export the factory for testing purposes
export { createAuthAdapter }

// Export the Supabase client for backward compatibility
// This allows gradual migration
export { supabase } from './adapters/supabase.adapter'
