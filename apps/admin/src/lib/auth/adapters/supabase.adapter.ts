/**
 * Supabase Authentication Adapter
 * 
 * Implements the IAuthAdapter interface for Supabase.
 * This adapter wraps all Supabase-specific auth logic, making it
 * easy to swap out for another provider in the future.
 * 
 * @module auth/adapters/supabase
 */

import { createClient, SupabaseClient, AuthChangeEvent, Session } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'
import type {
    IAuthAdapter,
    AuthResult,
    AuthSession,
    AuthUser,
    SuperAdminProfile,
    AuthStateEvent,
    AuthErrorCode,
} from '../types'

// ============================================================================
// SUPABASE CLIENT INITIALIZATION
// ============================================================================

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
}

const supabaseClient: SupabaseClient<Database> = createClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
        },
        global: {
            headers: {
                'X-Client-Info': 'valanthir-admin',
            },
        },
    }
)

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Map Supabase error codes to our standardized codes
 */
function mapSupabaseError(error: any): AuthErrorCode {
    const message = error?.message?.toLowerCase() || ''
    const code = error?.code || ''

    if (message.includes('invalid credentials') || message.includes('invalid login')) {
        return 'INVALID_CREDENTIALS'
    }
    if (message.includes('not found') || message.includes('no user')) {
        return 'USER_NOT_FOUND'
    }
    if (message.includes('email not confirmed')) {
        return 'EMAIL_NOT_VERIFIED'
    }
    if (message.includes('expired') || message.includes('session')) {
        return 'SESSION_EXPIRED'
    }
    if (message.includes('rate limit') || code === 'rate_limit_exceeded') {
        return 'RATE_LIMITED'
    }
    if (message.includes('network') || message.includes('fetch')) {
        return 'NETWORK_ERROR'
    }
    if (message.includes('unauthorized')) {
        return 'UNAUTHORIZED'
    }
    if (message.includes('forbidden')) {
        return 'FORBIDDEN'
    }

    return 'PROVIDER_ERROR'
}

/**
 * Convert Supabase session to our AuthSession type
 */
function toAuthSession(session: Session | null): AuthSession | null {
    if (!session) return null

    return {
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresAt: new Date(session.expires_at ? session.expires_at * 1000 : Date.now()),
        user: {
            id: session.user.id,
            email: session.user.email ?? null,
            emailVerified: !!session.user.email_confirmed_at,
            lastSignInAt: session.user.last_sign_in_at
                ? new Date(session.user.last_sign_in_at)
                : null,
            createdAt: new Date(session.user.created_at),
            metadata: session.user.user_metadata ?? {},
        },
    }
}

/**
 * Map Supabase auth events to our standardized events
 */
function mapAuthEvent(event: AuthChangeEvent): AuthStateEvent {
    switch (event) {
        case 'SIGNED_IN':
            return 'SIGNED_IN'
        case 'SIGNED_OUT':
            return 'SIGNED_OUT'
        case 'TOKEN_REFRESHED':
            return 'TOKEN_REFRESHED'
        case 'USER_UPDATED':
            return 'USER_UPDATED'
        case 'INITIAL_SESSION':
            return 'INITIAL_SESSION'
        default:
            return 'SIGNED_OUT'
    }
}

// ============================================================================
// SUPABASE AUTH ADAPTER IMPLEMENTATION
// ============================================================================

export class SupabaseAuthAdapter implements IAuthAdapter {
    private client: SupabaseClient<Database>

    constructor() {
        this.client = supabaseClient
    }

    // ──────────────────────────────────────────────────────────────────
    // AUTHENTICATION METHODS
    // ──────────────────────────────────────────────────────────────────

    async signInWithPassword(
        email: string,
        password: string
    ): Promise<AuthResult<AuthSession>> {
        try {
            const { data, error } = await this.client.auth.signInWithPassword({
                email,
                password,
            })

            if (error) {
                return {
                    success: false,
                    error: {
                        code: mapSupabaseError(error),
                        message: error.message,
                        details: { originalError: error },
                    },
                }
            }

            const session = toAuthSession(data.session)
            if (!session) {
                return {
                    success: false,
                    error: {
                        code: 'UNKNOWN',
                        message: 'Failed to create session',
                    },
                }
            }

            return { success: true, data: session }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message || 'Network error during sign in',
                },
            }
        }
    }

    async requestMagicLink(email: string): Promise<AuthResult<{ message: string }>> {
        try {
            // Call the admin-login Edge Function for secure magic link generation
            const { data, error } = await this.client.functions.invoke('admin-login', {
                body: { email },
            })

            if (error) {
                return {
                    success: false,
                    error: {
                        code: mapSupabaseError(error),
                        message: error.message || 'Failed to send magic link',
                    },
                }
            }

            // The edge function returns a generic success to prevent enumeration
            return {
                success: true,
                data: {
                    message: data?.message || 'If verified, a login link will be sent to your email.',
                },
            }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message || 'Network error while requesting magic link',
                },
            }
        }
    }

    async verifyMagicLink(_token: string): Promise<AuthResult<AuthSession>> {
        // Supabase handles magic link verification automatically via URL detection
        // This is called if manual verification is needed
        try {
            const { data, error } = await this.client.auth.getSession()

            if (error || !data.session) {
                return {
                    success: false,
                    error: {
                        code: 'INVALID_TOKEN',
                        message: 'Invalid or expired magic link',
                    },
                }
            }

            const session = toAuthSession(data.session)
            return session
                ? { success: true, data: session }
                : { success: false, error: { code: 'UNKNOWN', message: 'Session creation failed' } }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    async signOut(): Promise<AuthResult<void>> {
        try {
            const { error } = await this.client.auth.signOut()

            if (error) {
                return {
                    success: false,
                    error: {
                        code: mapSupabaseError(error),
                        message: error.message,
                    },
                }
            }

            return { success: true }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    async refreshSession(): Promise<AuthResult<AuthSession>> {
        try {
            const { data, error } = await this.client.auth.refreshSession()

            if (error || !data.session) {
                return {
                    success: false,
                    error: {
                        code: error ? mapSupabaseError(error) : 'SESSION_EXPIRED',
                        message: error?.message || 'Failed to refresh session',
                    },
                }
            }

            const session = toAuthSession(data.session)
            return session
                ? { success: true, data: session }
                : { success: false, error: { code: 'UNKNOWN', message: 'Session refresh failed' } }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    // ──────────────────────────────────────────────────────────────────
    // SESSION METHODS
    // ──────────────────────────────────────────────────────────────────

    async getSession(): Promise<AuthResult<AuthSession | null>> {
        try {
            const { data, error } = await this.client.auth.getSession()

            if (error) {
                return {
                    success: false,
                    error: {
                        code: mapSupabaseError(error),
                        message: error.message,
                    },
                }
            }

            return { success: true, data: toAuthSession(data.session) }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    async getCurrentUser(): Promise<AuthResult<AuthUser | null>> {
        try {
            const { data, error } = await this.client.auth.getUser()

            if (error) {
                return {
                    success: false,
                    error: {
                        code: mapSupabaseError(error),
                        message: error.message,
                    },
                }
            }

            if (!data.user) {
                return { success: true, data: null }
            }

            return {
                success: true,
                data: {
                    id: data.user.id,
                    email: data.user.email ?? null,
                    emailVerified: !!data.user.email_confirmed_at,
                    lastSignInAt: data.user.last_sign_in_at
                        ? new Date(data.user.last_sign_in_at)
                        : null,
                    createdAt: new Date(data.user.created_at),
                    metadata: data.user.user_metadata ?? {},
                },
            }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    // ──────────────────────────────────────────────────────────────────
    // PROFILE METHODS
    // ──────────────────────────────────────────────────────────────────

    async fetchSuperAdminProfile(
        userId: string
    ): Promise<AuthResult<SuperAdminProfile | null>> {
        try {
            const { data, error } = await this.client
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    // No rows returned
                    return { success: true, data: null }
                }
                return {
                    success: false,
                    error: {
                        code: 'PROVIDER_ERROR',
                        message: error.message,
                    },
                }
            }

            // Type assertion: is_super_admin exists in DB but may be missing from generated types
            const profileData = data as typeof data & { is_super_admin?: boolean }

            // Map database response to our profile type
            const profile: SuperAdminProfile = {
                id: profileData.id,
                email: profileData.email ?? null,
                fullName: profileData.full_name ?? null,
                avatarUrl: profileData.avatar_url ?? null,
                phone: profileData.phone ?? null,
                isSuperAdmin: profileData.is_super_admin === true,
                preferences: (profileData.preferences as Record<string, any>) ?? {},
                createdAt: new Date(profileData.created_at ?? Date.now()),
                updatedAt: new Date(profileData.updated_at ?? Date.now()),
            }

            return { success: true, data: profile }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    async verifySuperAdminStatus(userId: string): Promise<AuthResult<boolean>> {
        try {
            // Select all fields since is_super_admin may be missing from generated types
            const { data, error } = await this.client
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) {
                return {
                    success: false,
                    error: {
                        code: 'PROVIDER_ERROR',
                        message: error.message,
                    },
                }
            }

            // Type assertion: is_super_admin exists in DB but may be missing from generated types
            const profileData = data as typeof data & { is_super_admin?: boolean }
            return { success: true, data: profileData?.is_super_admin === true }
        } catch (err: any) {
            return {
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: err.message,
                },
            }
        }
    }

    // ──────────────────────────────────────────────────────────────────
    // EVENT SUBSCRIPTIONS
    // ──────────────────────────────────────────────────────────────────

    onAuthStateChange(
        callback: (event: AuthStateEvent, session: AuthSession | null) => void
    ): () => void {
        const { data } = this.client.auth.onAuthStateChange((event, session) => {
            callback(mapAuthEvent(event), toAuthSession(session))
        })

        return () => data.subscription.unsubscribe()
    }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

/**
 * Get the Supabase auth adapter instance
 */
export function createSupabaseAuthAdapter(): IAuthAdapter {
    return new SupabaseAuthAdapter()
}

// Also export the raw client for backward compatibility
export { supabaseClient as supabase }
