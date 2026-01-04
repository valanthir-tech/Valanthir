import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useMemo } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import supabase from '@/lib/supabase'
import { 
  signInWithEmail, 
  signOut as authSignOut,
} from '@/lib/auth'

// ============================================================================
// CACHE KEYS & HELPERS (Performance Optimization)
// ============================================================================

const AUTH_CACHE_KEY = 'admin_auth_cache'
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000 // 24 hours

interface CachedAuthState {
  userId: string
  email: string | null
  profile: SuperAdminProfile | null
  isSuperAdmin: boolean
  timestamp: number
}

function getCachedAuthState(): CachedAuthState | null {
  try {
    const cached = localStorage.getItem(AUTH_CACHE_KEY)
    if (!cached) return null
    
    const parsed: CachedAuthState = JSON.parse(cached)
    
    // Check if cache is expired
    if (Date.now() - parsed.timestamp > CACHE_EXPIRY_MS) {
      localStorage.removeItem(AUTH_CACHE_KEY)
      return null
    }
    
    return parsed
  } catch {
    return null
  }
}

function setCachedAuthState(state: Omit<CachedAuthState, 'timestamp'>): void {
  try {
    const cacheData: CachedAuthState = {
      ...state,
      timestamp: Date.now()
    }
    localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(cacheData))
  } catch {
    // Silently fail if localStorage is not available
  }
}

function clearCachedAuthState(): void {
  try {
    localStorage.removeItem(AUTH_CACHE_KEY)
  } catch {
    // Silently fail
  }
}

// ============================================================================
// TYPES
// ============================================================================

interface SuperAdminProfile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  phone: string | null
  is_super_admin: boolean
  preferences: Record<string, any>
  created_at: string
  updated_at: string
}

interface SuperAdminAuthContextType {
  // Auth state
  user: User | null
  session: Session | null
  profile: SuperAdminProfile | null
  isLoading: boolean
  isAuthenticated: boolean
  isSuperAdmin: boolean
  
  // Auth methods
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  
  // Refresh
  refreshProfile: () => Promise<void>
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
  // Get cached state for optimistic render (instant UI)
  const cachedState = useMemo(() => getCachedAuthState(), [])
  
  // Auth state - initialized with cached values for instant render
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<SuperAdminProfile | null>(cachedState?.profile ?? null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSuperAdmin, setIsSuperAdmin] = useState(cachedState?.isSuperAdmin ?? false)
  
  // Track if we have a cached state for optimistic UI
  const [hasOptimisticState] = useState(() => !!cachedState)

  // ============================================================================
  // FETCH FUNCTIONS
  // ============================================================================

  const fetchProfile = useCallback(async (userId: string): Promise<SuperAdminProfile | null> => {
    try {
      // Fetch from profiles table (contains is_super_admin flag)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (error) {
        console.error('Error fetching profile:', error)
        return null
      }
      
      return data as SuperAdminProfile
    } catch (err) {
      console.error('Error in fetchProfile:', err)
      return null
    }
  }, [])

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Start session fetch immediately
        const sessionPromise = supabase.auth.getSession()
        
        // If we have cached state, also start profile fetch in parallel
        const profilePromise = cachedState?.userId 
          ? fetchProfile(cachedState.userId)
          : null
        
        const { data: { session: initialSession }, error: sessionError } = await sessionPromise
        
        if (sessionError) {
          console.error('Error getting session:', sessionError)
          clearCachedAuthState()
          setProfile(null)
          setIsSuperAdmin(false)
          setIsLoading(false)
          return
        }
        
        if (initialSession?.user) {
          setSession(initialSession)
          setUser(initialSession.user)
          
          // Use parallel profile result if available, otherwise fetch now
          let userProfile: SuperAdminProfile | null = null
          
          if (profilePromise && cachedState?.userId === initialSession.user.id) {
            // Use the parallel fetch result
            userProfile = await profilePromise
          } else {
            // Cache was stale or different user, fetch fresh
            userProfile = await fetchProfile(initialSession.user.id)
          }
          
          if (userProfile) {
            setProfile(userProfile)
            setIsSuperAdmin(userProfile.is_super_admin === true)
            
            // Update cache for next visit
            setCachedAuthState({
              userId: initialSession.user.id,
              email: initialSession.user.email ?? null,
              profile: userProfile,
              isSuperAdmin: userProfile.is_super_admin === true
            })
          } else {
            setProfile(null)
            setIsSuperAdmin(false)
            clearCachedAuthState()
          }
        } else {
          // No session - clear everything
          clearCachedAuthState()
          setProfile(null)
          setIsSuperAdmin(false)
        }
        
        setIsLoading(false)
      } catch (error) {
        console.error('Error initializing auth:', error)
        clearCachedAuthState()
        setIsLoading(false)
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (event === 'SIGNED_IN' && newSession?.user) {
        setSession(newSession)
        setUser(newSession.user)
        
        // Fetch profile to check super admin status
        const userProfile = await fetchProfile(newSession.user.id)
        
        if (userProfile) {
          setProfile(userProfile)
          setIsSuperAdmin(userProfile.is_super_admin === true)
          
          // Cache for instant load next time
          setCachedAuthState({
            userId: newSession.user.id,
            email: newSession.user.email ?? null,
            profile: userProfile,
            isSuperAdmin: userProfile.is_super_admin === true
          })
        } else {
          setIsSuperAdmin(false)
          clearCachedAuthState()
        }
        
        setIsLoading(false)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setSession(null)
        setProfile(null)
        setIsSuperAdmin(false)
        clearCachedAuthState() // Clear cache on logout
        setIsLoading(false)
      } else if (event === 'TOKEN_REFRESHED' && newSession) {
        setSession(newSession)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchProfile])

  // Safety timeout: Never stay in loading state forever (reduced from 10s due to optimistic rendering)
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn('Auth loading timeout - forcing loading state to false')
        setIsLoading(false)
      }
    }, 5000) // 5 second timeout (faster with caching)

    return () => clearTimeout(timeout)
  }, [isLoading])

  // ============================================================================
  // AUTH METHODS
  // ============================================================================

  const handleSignInWithEmail = async (email: string, password: string) => {
    try {
      const { error } = await signInWithEmail(email, password)
      
      if (error) {
        return { error: error as Error }
      }
      
      // Profile fetching is handled by onAuthStateChange
      return { error: null }
    } catch (err) {
      return { error: err as Error }
    }
  }

  const handleSignOut = async () => {
    clearCachedAuthState() // Clear cache first for instant UI response
    await authSignOut()
    setUser(null)
    setSession(null)
    setProfile(null)
    setIsSuperAdmin(false)
  }

  // ============================================================================
  // REFRESH METHODS
  // ============================================================================

  const refreshProfile = useCallback(async () => {
    if (user) {
      const userProfile = await fetchProfile(user.id)
      if (userProfile) {
        setProfile(userProfile)
        setIsSuperAdmin(userProfile.is_super_admin === true)
      }
    }
  }, [user, fetchProfile])

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================

  const value: SuperAdminAuthContextType = {
    user,
    session,
    profile,
    // Show as not loading if we have optimistic state (instant render)
    isLoading: hasOptimisticState ? false : isLoading,
    isAuthenticated: !!user || hasOptimisticState,
    isSuperAdmin,
    
    signInWithEmail: handleSignInWithEmail,
    signOut: handleSignOut,
    
    refreshProfile,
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
