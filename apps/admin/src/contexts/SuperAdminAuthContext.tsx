/**
 * Enhanced Super Admin Auth Context
 * 
 * Uses the provider-agnostic auth adapter for easy switching between
 * authentication providers (Supabase, Firebase, Auth0, etc.)
 * 
 * Security Features:
 * - Secure caching with device fingerprinting (4-hour TTL)
 * - Automatic session refresh
 * - Super admin verification
 * - CSRF-resistant state management
 * 
 * @module contexts/SuperAdminAuthContext
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
  useMemo,
} from 'react'
import {
  authAdapter,
  getCachedAuthState,
  setCachedAuthState,
  clearCachedAuthState,
  hasAuthCache,
  type AuthUser,
  type AuthSession,
  type SuperAdminProfile,
  type AuthStateEvent,
} from '@/lib/auth'

// ============================================================================
// TYPES
// ============================================================================

interface SuperAdminAuthContextType {
  // Auth state
  user: AuthUser | null
  session: AuthSession | null
  profile: SuperAdminProfile | null
  isLoading: boolean
  isAuthenticated: boolean
  isSuperAdmin: boolean

  // Auth methods
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>
  requestMagicLink: (email: string) => Promise<{ success: boolean; message: string; error: Error | null }>
  signOut: () => Promise<void>

  // Utilities
  refreshProfile: () => Promise<void>
  refreshSession: () => Promise<void>
}

// ============================================================================
// CONTEXT
// ============================================================================

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined)

// ============================================================================
// PROVIDER
// ============================================================================

interface SuperAdminAuthProviderProps {
  children: ReactNode
}

export function SuperAdminAuthProvider({ children }: SuperAdminAuthProviderProps) {
  // Check for cached state for optimistic rendering
  const cachedState = useMemo(() => getCachedAuthState(), [])
  const hasOptimisticState = useMemo(() => hasAuthCache(), [])

  // Auth state
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<AuthSession | null>(null)
  const [profile, setProfile] = useState<SuperAdminProfile | null>(
    cachedState?.profile ?? null
  )
  const [isLoading, setIsLoading] = useState(true)
  const [isSuperAdmin, setIsSuperAdmin] = useState(cachedState?.isSuperAdmin ?? false)

  // ============================================================================
  // PROFILE FETCHING
  // ============================================================================

  const fetchProfile = useCallback(async (userId: string): Promise<SuperAdminProfile | null> => {
    const result = await authAdapter.fetchSuperAdminProfile(userId)
    return result.success ? result.data ?? null : null
  }, [])

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Get current session
        const sessionResult = await authAdapter.getSession()

        if (!sessionResult.success || !sessionResult.data) {
          // No session - clear everything
          clearCachedAuthState()
          setUser(null)
          setSession(null)
          setProfile(null)
          setIsSuperAdmin(false)
          setIsLoading(false)
          return
        }

        const currentSession = sessionResult.data
        setSession(currentSession)
        setUser(currentSession.user)

        // Fetch profile to verify super admin status
        const userProfile = await fetchProfile(currentSession.user.id)

        if (userProfile) {
          setProfile(userProfile)
          setIsSuperAdmin(userProfile.isSuperAdmin)

          // Update cache
          setCachedAuthState({
            userId: currentSession.user.id,
            email: currentSession.user.email,
            profile: userProfile,
            isSuperAdmin: userProfile.isSuperAdmin,
          })
        } else {
          setProfile(null)
          setIsSuperAdmin(false)
          clearCachedAuthState()
        }

        setIsLoading(false)
      } catch (error) {
        console.error('Auth initialization error:', error)
        clearCachedAuthState()
        setIsLoading(false)
      }
    }

    initializeAuth()

    // Subscribe to auth state changes
    const unsubscribe = authAdapter.onAuthStateChange(
      async (event: AuthStateEvent, newSession: AuthSession | null) => {
        switch (event) {
          case 'SIGNED_IN':
          case 'INITIAL_SESSION':
            if (newSession?.user) {
              setSession(newSession)
              setUser(newSession.user)

              const userProfile = await fetchProfile(newSession.user.id)
              if (userProfile) {
                setProfile(userProfile)
                setIsSuperAdmin(userProfile.isSuperAdmin)
                setCachedAuthState({
                  userId: newSession.user.id,
                  email: newSession.user.email,
                  profile: userProfile,
                  isSuperAdmin: userProfile.isSuperAdmin,
                })
              } else {
                setIsSuperAdmin(false)
                clearCachedAuthState()
              }
              setIsLoading(false)
            }
            break

          case 'SIGNED_OUT':
            setUser(null)
            setSession(null)
            setProfile(null)
            setIsSuperAdmin(false)
            clearCachedAuthState()
            setIsLoading(false)
            break

          case 'TOKEN_REFRESHED':
            if (newSession) {
              setSession(newSession)
            }
            break

          case 'USER_UPDATED':
            if (newSession?.user) {
              setUser(newSession.user)
            }
            break
        }
      }
    )

    return () => unsubscribe()
  }, [fetchProfile])

  // Safety timeout - never stay in loading state forever
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn('[Auth] Loading timeout reached - forcing completion')
        setIsLoading(false)
      }
    }, 5000)

    return () => clearTimeout(timeout)
  }, [isLoading])

  // ============================================================================
  // AUTH METHODS
  // ============================================================================

  const handleSignInWithEmail = useCallback(async (email: string, password: string) => {
    const result = await authAdapter.signInWithPassword(email, password)
    return {
      error: result.success ? null : new Error(result.error?.message ?? 'Sign in failed'),
    }
  }, [])

  const handleRequestMagicLink = useCallback(async (email: string) => {
    const result = await authAdapter.requestMagicLink(email)
    return {
      success: result.success,
      message: result.data?.message ?? 'Request processed',
      error: result.success ? null : new Error(result.error?.message ?? 'Request failed'),
    }
  }, [])

  const handleSignOut = useCallback(async () => {
    // Clear cache first for instant UI response
    clearCachedAuthState()

    // Then sign out from provider
    await authAdapter.signOut()

    // Clear state
    setUser(null)
    setSession(null)
    setProfile(null)
    setIsSuperAdmin(false)
  }, [])

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  const refreshProfile = useCallback(async () => {
    if (!user) return

    const userProfile = await fetchProfile(user.id)
    if (userProfile) {
      setProfile(userProfile)
      setIsSuperAdmin(userProfile.isSuperAdmin)
    }
  }, [user, fetchProfile])

  const refreshSessionFn = useCallback(async () => {
    const result = await authAdapter.refreshSession()
    if (result.success && result.data) {
      setSession(result.data)
    }
  }, [])

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================

  const value: SuperAdminAuthContextType = {
    user,
    session,
    profile,
    // Show as not loading if we have optimistic state
    isLoading: hasOptimisticState ? false : isLoading,
    isAuthenticated: !!user || hasOptimisticState,
    isSuperAdmin,

    signInWithEmail: handleSignInWithEmail,
    requestMagicLink: handleRequestMagicLink,
    signOut: handleSignOut,

    refreshProfile,
    refreshSession: refreshSessionFn,
  }

  return (
    <SuperAdminAuthContext.Provider value={value}>
      {children}
    </SuperAdminAuthContext.Provider>
  )
}

// ============================================================================
// HOOK
// ============================================================================

export function useSuperAdminAuth() {
  const context = useContext(SuperAdminAuthContext)

  if (context === undefined) {
    throw new Error('useSuperAdminAuth must be used within a SuperAdminAuthProvider')
  }

  return context
}

export default SuperAdminAuthContext
