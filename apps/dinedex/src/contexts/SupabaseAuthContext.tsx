import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useMemo } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import supabase from '@/lib/supabase'
import {
  signInWithEmail,
  signUpWithEmail,
  signOut as authSignOut,
  ensureUserProfile,
  onAuthStateChange
} from '@/lib/auth'
import type { UserProfile, Restaurant, Staff, Role } from '@/lib/database.types'
import { clearSession, getSession as getStaffSession } from '@/lib/staffSession'

// ============================================================================
// CACHE KEYS & HELPERS (Performance Optimization)
// ============================================================================

const AUTH_CACHE_KEY = 'dinedex_auth_cache'
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000 // 24 hours

interface CachedAuthState {
  userId: string
  email: string | null
  restaurantId: string | null
  restaurantName: string | null
  isStaff: boolean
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

/**
 * Check if staff token is expired
 * Returns true if token is expired, false if still valid or no expiry set
 */
function isStaffTokenExpired(): boolean {
  try {
    const expiresStr = localStorage.getItem('staff_session_expires') || sessionStorage.getItem('staff_session_expires')
    if (!expiresStr) return false // No expiry set, assume valid
    
    const expiresAt = new Date(expiresStr)
    return Date.now() >= expiresAt.getTime()
  } catch {
    return false // On error, assume valid to avoid unnecessary logout
  }
}

/**
 * Clear staff session tokens from storage
 */
function clearStaffTokens(): void {
  try {
    localStorage.removeItem('staff_token')
    localStorage.removeItem('staff_restaurant_id')
    localStorage.removeItem('staff_session_expires')
    sessionStorage.removeItem('staff_token')
    sessionStorage.removeItem('staff_restaurant_id')
    sessionStorage.removeItem('staff_session_expires')
    sessionStorage.removeItem('staff_data')
  } catch {
    // Silently fail
  }
}

// ============================================================================
// TYPES
// ============================================================================

interface Permission {
  module: string
  actions: {
    view: boolean
    create: boolean
    edit: boolean
    delete: boolean
  }
}

interface AuthContextType {
  // Auth state
  user: User | null
  session: Session | null
  profile: UserProfile | null
  isLoading: boolean
  isAuthenticated: boolean

  // Current context (restaurant)
  currentRestaurant: Restaurant | null
  currentStaff: (Staff & { role: Role }) | null
  restaurantLoaded: boolean

  // Auth methods
  signInWithEmail: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: Error | null }>
  signUpWithEmail: (email: string, password: string, metadata?: { full_name?: string }) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>

  // Refresh
  refreshUser: () => Promise<void>
  refreshRestaurant: () => Promise<void>
  refreshStaffPermissions: () => Promise<void>

  // Permission helpers
  hasPermission: (module: string, action: 'view' | 'create' | 'edit' | 'delete') => boolean
  canView: (module: string) => boolean
  canCreate: (module: string) => boolean
  canEdit: (module: string) => boolean
  canDelete: (module: string) => boolean
  hasAnyPermission: (module: string) => boolean
  getAccessibleModules: () => string[]
}

// ============================================================================
// CONTEXT
// ============================================================================

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ============================================================================
// PROVIDER
// ============================================================================

interface AuthProviderProps {
  children: ReactNode
}

export function SupabaseAuthProvider({ children }: AuthProviderProps) {
  // Get cached state for optimistic render (instant UI)
  const cachedState = useMemo(() => getCachedAuthState(), [])

  // Auth state
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Track if we have cached state for optimistic UI - CAN BE CLEARED when auth fails
  const [hasOptimisticState, setHasOptimisticState] = useState(() => !!cachedState)

  // Track if we might have a Supabase session (check storage for session key)
  // This helps prevent premature "not authenticated" while session is loading
  const [hasPendingSupabaseSession, setHasPendingSupabaseSession] = useState(() => {
    // Supabase stores session with key pattern: sb-<project-ref>-auth-token
    const keys = Object.keys(localStorage).concat(Object.keys(sessionStorage))
    const hasSupabaseKey = keys.some(key => key.includes('-auth-token'))
    console.log('[AuthContext] Initial hasPendingSupabaseSession:', hasSupabaseKey)
    return hasSupabaseKey
  })

  // Track if we have staff credentials that need to be loaded
  // This prevents showing "not authenticated" while staff data is still loading
  const [hasUnprocessedStaffCredentials, setHasUnprocessedStaffCredentials] = useState(() => {
    const token = localStorage.getItem('staff_token') || sessionStorage.getItem('staff_token')
    const restaurantId = localStorage.getItem('staff_restaurant_id') || sessionStorage.getItem('staff_restaurant_id')
    const hasCredentials = !!(token && restaurantId)
    console.log('[AuthContext] Initial hasUnprocessedStaffCredentials:', hasCredentials, { token: !!token, restaurantId: !!restaurantId })
    return hasCredentials
  })

  // Context state
  const [currentRestaurant, setCurrentRestaurant] = useState<Restaurant | null>(null)
  const [currentStaff, setCurrentStaff] = useState<(Staff & { role: Role }) | null>(null)
  const [restaurantLoaded, setRestaurantLoaded] = useState(false)

  // ============================================================================
  // FETCH FUNCTIONS
  // ============================================================================

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    return data
  }, [])

  // Auto-create restaurant helper - directly links to user (no organization needed)
  const createDefaultRestaurant = useCallback(async (userId: string, userEmail: string, userName?: string): Promise<Restaurant | null> => {
    try {
      const restaurantSlug = `restaurant-${Date.now()}`
      const { data: restaurant, error: restError } = await supabase
        .from('restaurants')
        .insert({
          owner_id: userId,
          name: userName || 'My Restaurant',
          slug: restaurantSlug,
          email: userEmail,
          currency: 'NPR',
          settings: {
            setupCompleted: false
          },
          status: 'active'
        } as any) // Type assertion since owner_id is new
        .select()
        .single()

      if (restError) {
        console.error('Error creating default restaurant:', restError)
        return null
      }

      // Create Owner role for the restaurant
      const { data: ownerRole, error: roleError } = await supabase
        .from('roles')
        .insert({
          restaurant_id: restaurant.id,
          name: 'Owner',
          description: 'Full access to all features',
          color: '#10B981',
          permissions: [
            { module: 'dashboard', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'menu', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'orders', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'pos', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'tables', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'kot', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'staff', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'customers', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'inventory', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'analytics', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'finance', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'settings', actions: { view: true, create: true, edit: true, delete: true } },
          ],
          is_system: true
        })
        .select()
        .single()

      if (roleError) {
        console.error('Error creating owner role:', roleError)
        return restaurant
      }

      // Create staff record for owner
      if (ownerRole) {
        await supabase
          .from('staff')
          .insert({
            restaurant_id: restaurant.id,
            user_id: userId,
            role_id: ownerRole.id,
            display_name: userName || 'Owner',
            email: userEmail,
            status: 'active'
          })
      }

      return restaurant
    } catch (err) {
      console.error('Error in createDefaultRestaurant:', err)
      return null
    }
  }, [])

  // Fetch restaurant by owner_id directly (simplified - no organization layer)
  const fetchRestaurant = useCallback(async (userId: string, userEmail?: string, userName?: string) => {
    try {
      // Find restaurant directly by owner_id
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', userId)
        .eq('status', 'active')
        .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching restaurant:', error)
        setCurrentRestaurant(null)
        setRestaurantLoaded(true)
        clearCachedAuthState()
        return
      }

      if (data) {
        setCurrentRestaurant(data)
        setRestaurantLoaded(true)
        // Cache for instant load next time
        setCachedAuthState({
          userId,
          email: userEmail ?? null,
          restaurantId: data.id,
          restaurantName: data.name,
          isStaff: false
        })
        return
      }

      // No restaurant found - auto-create it
      if (userEmail) {
        const newRestaurant = await createDefaultRestaurant(userId, userEmail, userName)
        if (newRestaurant) {
          setCurrentRestaurant(newRestaurant)
          // Cache the new restaurant
          setCachedAuthState({
            userId,
            email: userEmail,
            restaurantId: newRestaurant.id,
            restaurantName: newRestaurant.name,
            isStaff: false
          })
        } else {
          setCurrentRestaurant(null)
          clearCachedAuthState()
        }
      } else {
        setCurrentRestaurant(null)
        clearCachedAuthState()
      }
      setRestaurantLoaded(true)
    } catch (err) {
      console.error('Error in fetchRestaurant:', err)
      setCurrentRestaurant(null)
      setRestaurantLoaded(true)
      clearCachedAuthState()
    }
  }, [createDefaultRestaurant])

  const fetchStaff = useCallback(async (userId: string, restaurantId: string, userEmail?: string) => {
    // First try to find staff by user_id
    let { data, error } = await supabase
      .from('staff')
      .select(`
        *,
        role:roles(*)
      `)
      .eq('user_id', userId)
      .eq('restaurant_id', restaurantId)
      .eq('status', 'active')
      .maybeSingle()

    // If not found by user_id, try to find by email (for staff without user_id yet)
    if (!data && userEmail) {
      const { data: staffByEmail, error: emailError } = await supabase
        .from('staff')
        .select(`
          *,
          role:roles(*)
        `)
        .eq('email', userEmail.toLowerCase())
        .eq('restaurant_id', restaurantId)
        .eq('status', 'active')
        .maybeSingle()

      if (staffByEmail) {
        data = staffByEmail
        // Update staff record with user_id if missing
        if (!staffByEmail.user_id) {
          await supabase
            .from('staff')
            .update({ user_id: userId })
            .eq('id', staffByEmail.id)
        }
      }
    }

    if (data && data.role) {
      // Fetch effective permissions from database (merges role + staff overrides)
      let effectivePermissions = null
      try {
        const { data: permData, error: permError } = await supabase
          .rpc('get_staff_permissions', { p_staff_id: data.id })

        if (!permError && permData) {
          effectivePermissions = permData
        } else {
          // Fallback to role permissions if RPC fails
          effectivePermissions = data.role.permissions || {}
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.warn('Error fetching effective permissions, using role permissions:', err)
        }
        effectivePermissions = data.role.permissions || {}
      }

      // Merge effective permissions into role object
      const staffWithPermissions = {
        ...data,
        role: {
          ...data.role,
          permissions: effectivePermissions
        }
      } as Staff & { role: Role }

      setCurrentStaff(staffWithPermissions)
    } else {
      setCurrentStaff(null)
    }
  }, [])

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      console.log('[AuthContext] initializeAuth starting...')
      try {
        // Try multiple times to get session (in case it's still propagating)
        let initialSession = null
        let attempts = 0
        const maxAttempts = 3

        while (attempts < maxAttempts && !initialSession) {
          console.log('[AuthContext] Getting Supabase session, attempt:', attempts + 1)
          const { data: { session }, error: sessionError } = await supabase.auth.getSession()
          console.log('[AuthContext] getSession result:', { hasSession: !!session, hasUser: !!session?.user, error: sessionError?.message })

          if (sessionError) {
            console.error('Error getting session:', sessionError)
            if (attempts === maxAttempts - 1) {
              setIsLoading(false)
              setRestaurantLoaded(true)
              return
            }
          }

          if (session?.user) {
            initialSession = session
            break
          }

          if (attempts < maxAttempts - 1) {
            // Wait a bit before retrying
            await new Promise(resolve => setTimeout(resolve, 300))
          }
          attempts++
        }

        if (initialSession?.user) {
          console.log('[AuthContext] Supabase user session found:', initialSession.user.email)
          setSession(initialSession)
          setUser(initialSession.user)
          // Session verified - clear pending flags
          setHasPendingSupabaseSession(false)

          try {
            // Ensure profile exists (non-blocking)
            ensureUserProfile(initialSession.user)
              .then((userProfile) => {
                if (userProfile) {
                  setProfile(userProfile)
                }
              })
              .catch((profileError) => {
                if (import.meta.env.DEV) {
                  console.warn('Profile creation failed (non-blocking):', profileError)
                }
              })

            // Fetch restaurant (auto-creates if doesn't exist)
            await fetchRestaurant(
              initialSession.user.id,
              initialSession.user.email,
              initialSession.user.user_metadata?.full_name
            )
          } catch (profileError) {
            console.error('Error loading profile/restaurant:', profileError)
            // Don't block - allow user to proceed even if profile/restaurant fetch fails
            setRestaurantLoaded(true)
          }
        } else {
          // No session found after retries
          console.log('[AuthContext] No Supabase session found, clearing optimistic state')
          setHasPendingSupabaseSession(false)
          setHasOptimisticState(false) // Clear optimistic state - no real session exists
          clearCachedAuthState() // Clear the stale cache

          // Check for JWT token in localStorage or sessionStorage (for staff-portal logins)
          // JWT tokens are cryptographically signed for security

          let staffToken = localStorage.getItem('staff_token')
          let restaurantId = localStorage.getItem('staff_restaurant_id')

          // Check sessionStorage if not in localStorage
          if (!staffToken || !restaurantId) {
            staffToken = sessionStorage.getItem('staff_token')
            restaurantId = sessionStorage.getItem('staff_restaurant_id')
          }

          if (staffToken && restaurantId) {
            // Check if token is expired first
            if (isStaffTokenExpired()) {
              if (import.meta.env.DEV) {
                console.warn('Staff token expired, clearing session')
              }
              clearStaffTokens()
            } else {
              try {
                // Use JWT-based RPC to load staff session (verifies token signature)
                interface StaffSessionResponse {
                  success: boolean
                  error?: string
                  staff?: {
                    id: string
                    email: string
                    display_name: string
                    phone: string | null
                    department: string | null
                    role_id: string
                    restaurant_id: string
                    user_id: string | null
                    role: {
                      id: string
                      name: string
                      color: string
                      permissions: any
                    }
                  }
                  restaurant?: Restaurant
                }

                console.log('[AuthContext] Calling get_staff_session_from_jwt RPC with token:', staffToken?.substring(0, 20) + '...')
                
                const { data: sessionData, error: sessionError } = await supabase
                  .rpc('get_staff_session_from_jwt', { p_token: staffToken })

                console.log('[AuthContext] RPC response:', { sessionData, sessionError })

                if (sessionError) {
                  // Don't immediately clear tokens on network/temporary errors
                  // This prevents logout on refresh when there's a temporary issue
                  if (import.meta.env.DEV) {
                    console.warn('Error loading staff session via JWT RPC (keeping session):', sessionError)
                  }
                  // Only clear if it's an authentication error (invalid JWT)
                  if (sessionError.message?.includes('JWT') || sessionError.message?.includes('expired') || sessionError.message?.includes('invalid')) {
                    clearStaffTokens()
                  }
                } else {
                  const response = sessionData as unknown as StaffSessionResponse

                  if (response?.success && response.staff) {
                    // Build staff object with role and permissions
                    const staffWithPermissions = {
                      id: response.staff.id,
                      email: response.staff.email,
                      display_name: response.staff.display_name,
                      phone: response.staff.phone,
                      department: response.staff.department,
                      role_id: response.staff.role_id,
                      restaurant_id: response.staff.restaurant_id,
                      user_id: response.staff.user_id,
                      role: response.staff.role
                    } as Staff & { role: Role }

                    console.log('[AuthContext] Staff loaded successfully:', staffWithPermissions.display_name)
                    setCurrentStaff(staffWithPermissions)
                    setHasUnprocessedStaffCredentials(false) // Staff loaded successfully
                    console.log('[AuthContext] setHasUnprocessedStaffCredentials(false) called after staff load')

                    if (response.restaurant) {
                      setCurrentRestaurant(response.restaurant as Restaurant)
                    }
                  } else {
                    console.log('[AuthContext] RPC response not success:', response)
                    // Only clear tokens if explicitly marked as invalid
                    if (response?.error?.includes('invalid') || response?.error?.includes('expired')) {
                      if (import.meta.env.DEV) {
                        console.warn('Staff JWT session invalid, clearing tokens:', response?.error)
                      }
                      clearStaffTokens()
                    } else {
                      // Log error but keep session for transient failures
                      if (import.meta.env.DEV) {
                        console.warn('Staff JWT session RPC returned error (keeping session):', response?.error)
                      }
                    }
                  }
                }
              } catch (err) {
                // Network or other transient error - don't clear tokens
                if (import.meta.env.DEV) {
                  console.warn('Error loading staff data from JWT token (keeping session):', err)
                }
              }
            }
          }

          setIsLoading(false)
          setRestaurantLoaded(true)
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        setIsLoading(false)
        setRestaurantLoaded(true) // Always mark as loaded on error
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange(async (event, newSession) => {
      // Handle auth state change
      if (event === 'SIGNED_IN' && newSession?.user) {
        setSession(newSession)
        setUser(newSession.user)

        try {
          // Ensure profile exists (non-blocking - don't fail login if profile creation fails)
          ensureUserProfile(newSession.user)
            .then((userProfile) => {
              if (userProfile) {
                setProfile(userProfile)
              }
            })
            .catch((profileError) => {
              if (import.meta.env.DEV) {
                console.warn('Profile creation failed (non-blocking):', profileError)
              }
              // Profile creation failed, but don't block login
              // Profile can be created later or retried
            })

          // Fetch restaurant (auto-creates if doesn't exist)
          await fetchRestaurant(
            newSession.user.id,
            newSession.user.email,
            newSession.user.user_metadata?.full_name
          )
        } catch (error) {
          console.error('Error during sign in flow:', error)
          // Don't block sign in on profile/restaurant fetch errors
          setIsLoading(false)
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setSession(null)
        setProfile(null)
        setCurrentRestaurant(null)
        setCurrentStaff(null)
        setRestaurantLoaded(true) // Reset loaded state
        setIsLoading(false)
        clearCachedAuthState() // Clear cache on logout
      } else if (event === 'TOKEN_REFRESHED' && newSession) {
        setSession(newSession)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchRestaurant])

  // ============================================================================
  // STAFF LOGIN SUPPORT (localStorage-based)
  // ============================================================================

  // Load staff from localStorage when JWT token is available (for staff-portal logins)
  // Uses JWT token for secure, cryptographically verified session
  useEffect(() => {
    const loadStaffFromStorage = async () => {
      // Skip if we already have a user session (owner login takes precedence)
      if (user) return

      // Skip if we already have currentStaff loaded
      if (currentStaff) return

      // Use JWT token instead of plain staff_id
      let staffToken = localStorage.getItem('staff_token')
      let restaurantId = localStorage.getItem('staff_restaurant_id')

      if (!staffToken || !restaurantId) {
        staffToken = sessionStorage.getItem('staff_token')
        restaurantId = sessionStorage.getItem('staff_restaurant_id')
      }

      if (!staffToken || !restaurantId) {
        // If no user session either, mark as loaded to prevent infinite loading
        if (!user) {
          setRestaurantLoaded(true)
        }
        return
      }

      try {
        // Base data from sessionStorage (set in StaffLogin.tsx)
        const raw = window.sessionStorage.getItem('staff_data')
        let baseStaff: Partial<Staff> & { role_id?: string; role_name?: string } = {}

        if (raw) {
          try {
            const parsed = JSON.parse(raw) as {
              staff_id: string
              restaurant_id: string
              display_name?: string
              email?: string
              role_id?: string
              role_name?: string
            }

            if (parsed.restaurant_id === restaurantId) {
              baseStaff = {
                id: parsed.staff_id,
                restaurant_id: parsed.restaurant_id,
                display_name: parsed.display_name || null,
                email: parsed.email || null,
                role_id: parsed.role_id,
                role_name: parsed.role_name,
              } as any
            }
          } catch (err) {
            if (import.meta.env.DEV) {
              console.warn('[Staff Load] Failed to parse staff_data from sessionStorage:', err)
            }
          }
        }

        // Check if token is expired first
        if (isStaffTokenExpired()) {
          if (import.meta.env.DEV) {
            console.warn('[Staff Load] Token expired, clearing session')
          }
          clearStaffTokens()
          setRestaurantLoaded(true)
          return
        }

        // Get staff session from JWT token (verifies signature and returns staff data)
        let effectivePermissions: any = {}
        let staffId: string | null = null
        let validationFailed = false
        
        try {
          // Use JWT to get verified staff session
          const { data: rawSessionData, error: sessionError } = await supabase
            .rpc('get_staff_session_from_jwt', { p_token: staffToken })

          // Type assertion for RPC response
          const sessionData = rawSessionData as unknown as {
            success?: boolean
            error?: string
            staff?: {
              id: string
              email: string
              display_name: string
              role_id: string
              role?: { permissions: any }
              permissions?: any
            }
          } | null

          if (!sessionError && sessionData?.success && sessionData?.staff) {
            staffId = sessionData.staff.id
            // Use permissions from JWT-verified session
            if (sessionData.staff.role?.permissions) {
              effectivePermissions = sessionData.staff.role.permissions
            } else if (sessionData.staff.permissions) {
              effectivePermissions = sessionData.staff.permissions
            }
            // Update baseStaff with verified data
            baseStaff = {
              ...baseStaff,
              id: sessionData.staff.id,
              email: sessionData.staff.email,
              display_name: sessionData.staff.display_name,
              role_id: sessionData.staff.role_id,
            }
          } else {
            // Check if it's a real authentication failure vs transient error
            const isAuthError = sessionError?.message?.includes('JWT') || 
                               sessionError?.message?.includes('expired') || 
                               sessionError?.message?.includes('invalid') ||
                               sessionData?.error?.includes('invalid') ||
                               sessionData?.error?.includes('expired')
            
            if (isAuthError) {
              if (import.meta.env.DEV) {
                console.warn('[Staff Load] JWT authentication failed, clearing session:', sessionError || sessionData?.error)
              }
              validationFailed = true
            } else {
              // Transient error - keep session and continue
              if (import.meta.env.DEV) {
                console.warn('[Staff Load] Temporary JWT validation error, keeping session:', sessionError)
              }
              // Try to use cached staff data if available
              if (baseStaff.id) {
                staffId = baseStaff.id
                // Use minimal permissions or keep existing
              } else {
                // No cached data and validation failed - but don't logout on transient errors
                setRestaurantLoaded(true)
                return
              }
            }
          }
        } catch (err) {
          // Network or other error - don't immediately logout
          if (import.meta.env.DEV) {
            console.warn('[Staff Load] Error verifying JWT token (keeping session):', err)
          }
          // Try to use cached data if available
          if (baseStaff.id) {
            staffId = baseStaff.id
          } else {
            setRestaurantLoaded(true)
            return
          }
        }

        // If validation explicitly failed, clear tokens
        if (validationFailed) {
          clearStaffTokens()
          setRestaurantLoaded(true)
          return
        }

        // Construct minimal staff object for context
        const staffWithPermissions = {
          ...(baseStaff as Staff),
          id: staffId || baseStaff.id || '',
          restaurant_id: restaurantId,
          status: (baseStaff as any).status || 'active',
          role_id: baseStaff.role_id || (baseStaff as any).role_id || null,
          role: {
            // We primarily care about name + permissions on the frontend
            id: baseStaff.role_id || (baseStaff as any).role_id || null,
            name: (baseStaff as any).role_name || 'Staff',
            permissions: effectivePermissions,
          } as any,
        } as Staff & { role: Role }

        setCurrentStaff(staffWithPermissions)
        setHasUnprocessedStaffCredentials(false) // Staff loaded successfully

        // Also fetch restaurant for staff if not already loaded
        // Use RPC function to bypass RLS since staff doesn't have Supabase user session
        if (!currentRestaurant && staffId) {
          try {
            const { data: rawRestaurantData, error: restaurantError } = await supabase
              .rpc('get_staff_restaurant', { p_staff_id: staffId })
              .single()

            if (restaurantError) {
              console.error('[Staff Load] Error fetching restaurant via RPC:', restaurantError)
              setRestaurantLoaded(true) // Mark as loaded even on error to prevent hanging
            } else {
              interface RestaurantRpcResponse {
                success: boolean
                id?: string
                name?: string
                slug?: string
                email?: string
                phone?: string
                address?: string
                currency?: string
                settings?: any
                status?: string
                created_at?: string
                updated_at?: string
                error?: string
              }

              const restaurantData = rawRestaurantData as unknown as RestaurantRpcResponse

              if (restaurantData?.success) {
                // RPC returns { success: true, id, name, ... }
                const restaurant = {
                  id: restaurantData.id,
                  name: restaurantData.name,
                  slug: restaurantData.slug,
                  email: restaurantData.email,
                  phone: restaurantData.phone,
                  address: restaurantData.address,
                  currency: restaurantData.currency,
                  settings: restaurantData.settings,
                  status: restaurantData.status,
                  created_at: restaurantData.created_at,
                  updated_at: restaurantData.updated_at,
                } as Restaurant
                setCurrentRestaurant(restaurant)
                setRestaurantLoaded(true)
              } else {
                setRestaurantLoaded(true)
              }
            }
          } catch (err) {
            console.error('[Staff Load] Exception fetching restaurant:', err)
            setRestaurantLoaded(true)
          }
        } else if (currentRestaurant) {
          setRestaurantLoaded(true)
        } else {
          // No restaurant to load, mark as loaded
          setRestaurantLoaded(true)
        }
      } catch (err) {
        console.error('[Staff Load] Error in JWT-based staff load:', err)
        setRestaurantLoaded(true)
      }
    }

    // Load immediately
    loadStaffFromStorage()

    // Also listen for storage events (when staff logs in from another tab/window)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'staff_token' || e.key === 'staff_restaurant_id') {
        loadStaffFromStorage()
      }
    }

    window.addEventListener('storage', handleStorageChange)

    // Also check periodically (in case storage event doesn't fire)
    // Reduced frequency to prevent excessive validation attempts
    const interval = setInterval(() => {
      if (!user && !currentStaff) {
        // Only reload if token exists and isn't expired
        const hasToken = !!(localStorage.getItem('staff_token') || sessionStorage.getItem('staff_token'))
        if (hasToken && !isStaffTokenExpired()) {
          loadStaffFromStorage()
        }
      }
    }, 5000) // Increased from 2s to 5s

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [user, currentStaff, currentRestaurant])



  // Set loading complete only after restaurant is loaded
  useEffect(() => {
    if (restaurantLoaded) {
      setIsLoading(false)
    }
  }, [restaurantLoaded])

  // Clear hasUnprocessedStaffCredentials when staff is loaded or tokens are gone
  useEffect(() => {
    console.log('[AuthContext] Credentials cleanup effect running:', { currentStaff: !!currentStaff, user: !!user, restaurantLoaded })
    
    // If currentStaff is loaded, we're done processing
    if (currentStaff) {
      console.log('[AuthContext] Clearing hasUnprocessedStaffCredentials - currentStaff loaded')
      setHasUnprocessedStaffCredentials(false)
      return
    }
    
    // If user is logged in (owner), no need for staff credentials
    if (user) {
      console.log('[AuthContext] Clearing hasUnprocessedStaffCredentials - user logged in')
      setHasUnprocessedStaffCredentials(false)
      return
    }
    
    // Check if tokens still exist
    const hasTokens = !!(
      localStorage.getItem('staff_token') || 
      sessionStorage.getItem('staff_token')
    )
    
    // If no tokens exist anymore, clear the flag
    if (!hasTokens) {
      console.log('[AuthContext] Clearing hasUnprocessedStaffCredentials - no tokens found')
      setHasUnprocessedStaffCredentials(false)
    } else {
      console.log('[AuthContext] Keeping hasUnprocessedStaffCredentials - tokens still exist')
    }
  }, [currentStaff, user, restaurantLoaded])

  // Safety timeout: Never stay in loading state forever
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading || hasUnprocessedStaffCredentials) {
        if (import.meta.env.DEV) {
          console.warn('Auth loading timeout - forcing loading state to false')
        }
        setIsLoading(false)
        setRestaurantLoaded(true)
        setHasUnprocessedStaffCredentials(false) // Force clear on timeout
      }
    }, 10000) // 10 second timeout

    return () => clearTimeout(timeout)
  }, [isLoading, hasUnprocessedStaffCredentials])

  // Fetch staff when restaurant changes or user changes
  useEffect(() => {
    if (user && currentRestaurant) {
      fetchStaff(user.id, currentRestaurant.id, user.email)
    } else {
      // If no currentRestaurant but we have user, check localStorage for staff session
      if (user && !currentRestaurant) {
        let staffRestaurantId = localStorage.getItem('staff_restaurant_id')
        let staffToken = localStorage.getItem('staff_token')

        if (!staffRestaurantId || !staffToken) {
          staffRestaurantId = sessionStorage.getItem('staff_restaurant_id')
          staffToken = sessionStorage.getItem('staff_token')
        }

        if (staffRestaurantId && staffToken) {
          // Load staff directly and set restaurant
          fetchStaff(user.id, staffRestaurantId, user.email).then(() => {
            // Also set current restaurant if not set
            if (!currentRestaurant) {
              supabase
                .from('restaurants')
                .select('*')
                .eq('id', staffRestaurantId)
                .maybeSingle()
                .then(({ data: restaurantData }: { data: any }) => {
                  if (restaurantData) {
                    setCurrentRestaurant(restaurantData as Restaurant)
                  }
                })
            }
          })
        }
      } else {
        setCurrentStaff(null)
      }
    }
  }, [user, currentRestaurant, fetchStaff])

  // Also check for staff session from localStorage (for staff login) - independent of currentRestaurant
  // NOTE: This logic is now handled centrally in the dedicated
  // localStorage-based loader above (loadStaffFromStorage). Keeping
  // multiple independent loaders for staff data made it hard to reason
  // about which source of truth was active, so this effect has been
  // removed to avoid conflicts.

  // ============================================================================
  // AUTH METHODS
  // ============================================================================

  const handleSignInWithEmail = async (email: string, password: string, rememberMe?: boolean) => {
    const { error } = await signInWithEmail(email, password, rememberMe)
    return { error }
  }

  const handleSignUpWithEmail = async (
    email: string,
    password: string,
    metadata?: { full_name?: string }
  ) => {
    const { error } = await signUpWithEmail(email, password, metadata)
    return { error }
  }

  const handleSignOut = async () => {
    // 1. Staff Logout (Securely invalidate token)
    const staffSession = getStaffSession()
    if (staffSession?.refreshToken) {
      try {
        await supabase.functions.invoke('staff-auth', {
          body: {
            action: 'logout',
            refresh_token: staffSession.refreshToken
          }
        })
      } catch (err) {
        console.warn('Staff logout API call failed', err)
      }
    }

    // 2. Clear Staff Local State
    clearSession()

    // 3. Clear UI Cache & Owner Session
    clearCachedAuthState()
    await authSignOut()

    // 4. Reset Context State
    setSession(null)
    setUser(null)
    setProfile(null)
    setCurrentStaff(null)
    setCurrentRestaurant(null)
    setRestaurantLoaded(true)
  }

  // ============================================================================
  // REFRESH METHODS
  // ============================================================================

  const refreshUser = useCallback(async () => {
    if (user) {
      const userProfile = await fetchProfile(user.id)
      setProfile(userProfile)
    }
  }, [user, fetchProfile])

  const refreshRestaurant = useCallback(async () => {
    if (user) {
      await fetchRestaurant(user.id, user.email, user.user_metadata?.full_name)
    }
  }, [user, fetchRestaurant])

  const refreshStaffPermissions = useCallback(async () => {
    try {
      // For owner / user-based sessions, re-fetch staff via helper
      if (user && currentRestaurant) {
        await fetchStaff(user.id, currentRestaurant.id, user.email || undefined)
        return
      }

      // For pure staff-portal sessions (no Supabase user), use JWT token
      const staffToken = localStorage.getItem('staff_token')
      if (!staffToken || !currentStaff) return

      let effectivePermissions: any = {}
      try {
        const { data: rawSessionData, error: sessionError } = await supabase
          .rpc('get_staff_session_from_jwt', { p_token: staffToken })

        // Type assertion for RPC response
        const sessionData = rawSessionData as unknown as {
          success?: boolean
          staff?: {
            role?: { permissions: any }
            permissions?: any
          }
        } | null

        if (!sessionError && sessionData?.success && sessionData?.staff) {
          effectivePermissions = sessionData.staff.role?.permissions || sessionData.staff.permissions || {}
        } else {
          if (import.meta.env.DEV) {
            console.warn('[Auth] refreshStaffPermissions: JWT RPC failed, keeping existing permissions')
          }
          effectivePermissions = currentStaff.role.permissions || { modules: {} }
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.warn('[Auth] refreshStaffPermissions: error calling get_staff_session_from_jwt, keeping existing permissions', err)
        }
        effectivePermissions = currentStaff.role.permissions || { modules: {} }
      }

      setCurrentStaff(prev => {
        if (!prev) return prev as any
        return {
          ...prev,
          role: {
            ...(prev as any).role,
            permissions: effectivePermissions,
          },
        } as Staff & { role: Role }
      })
    } catch (err) {
      console.error('[Auth] refreshStaffPermissions failed:', err)
    }
  }, [user, currentRestaurant, currentStaff, fetchStaff])

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================

  // Permission helper functions
  // Database permissions are stored as: { modules: { "module_name": ["view", "create", "edit", "delete"] } }
  const hasPermission = useCallback((module: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean => {
    if (!currentStaff?.role?.permissions) return false

    try {
      const permissions = currentStaff.role.permissions as any

      // Check if it's the new database format: { modules: { "module_name": ["action1", "action2"] } }
      if (permissions?.modules && typeof permissions.modules === 'object') {
        const moduleActions = permissions.modules[module.toLowerCase()]
        if (Array.isArray(moduleActions)) {
          return moduleActions.includes(action)
        }
        return false
      }

      // Fallback to old format: Permission[] array
      if (Array.isArray(permissions)) {
        const permission = permissions.find((p: Permission) => p.module.toLowerCase() === module.toLowerCase())
        return permission?.actions[action] || false
      }

      return false
    } catch (err) {
      console.error('Error checking permission:', err)
      return false
    }
  }, [currentStaff])

  const canView = useCallback((module: string): boolean => {
    return hasPermission(module, 'view')
  }, [hasPermission])

  const canCreate = useCallback((module: string): boolean => {
    return hasPermission(module, 'create')
  }, [hasPermission])

  const canEdit = useCallback((module: string): boolean => {
    return hasPermission(module, 'edit')
  }, [hasPermission])

  const canDelete = useCallback((module: string): boolean => {
    return hasPermission(module, 'delete')
  }, [hasPermission])

  const hasAnyPermission = useCallback((module: string): boolean => {
    if (!currentStaff?.role?.permissions) return false

    try {
      const permissions = currentStaff.role.permissions as any

      // Check if it's the new database format
      if (permissions?.modules && typeof permissions.modules === 'object') {
        const moduleActions = permissions.modules[module.toLowerCase()]
        if (Array.isArray(moduleActions)) {
          return moduleActions.length > 0
        }
        return false
      }

      // Fallback to old format
      if (Array.isArray(permissions)) {
        const permission = permissions.find((p: Permission) => p.module.toLowerCase() === module.toLowerCase())
        if (!permission) return false
        return Object.values(permission.actions).some(allowed => allowed)
      }

      return false
    } catch (err) {
      console.error('Error checking any permission:', err)
      return false
    }
  }, [currentStaff])

  const getAccessibleModules = useCallback((): string[] => {
    if (!currentStaff?.role?.permissions) return []

    try {
      const permissions = currentStaff.role.permissions as any

      // Check if it's the new database format
      if (permissions?.modules && typeof permissions.modules === 'object') {
        return Object.keys(permissions.modules).filter(module => {
          const actions = permissions.modules[module]
          return Array.isArray(actions) && actions.includes('view')
        })
      }

      // Fallback to old format
      if (Array.isArray(permissions)) {
        return permissions
          .filter((p: Permission) => p.actions.view)
          .map((p: Permission) => p.module)
      }

      return []
    } catch (err) {
      console.error('Error getting accessible modules:', err)
      return []
    }
  }, [currentStaff])

  // Debug: Log state changes
  useEffect(() => {
    console.log('[AuthContext] State changed:', {
      user: !!user,
      currentStaff: !!currentStaff,
      isLoading,
      hasOptimisticState,
      hasPendingSupabaseSession,
      hasUnprocessedStaffCredentials,
      restaurantLoaded,
      computedIsLoading: isLoading || (hasPendingSupabaseSession && !user) || (hasUnprocessedStaffCredentials && !currentStaff && !user),
      computedIsAuthenticated: !!user || !!currentStaff || hasPendingSupabaseSession || hasUnprocessedStaffCredentials
    })
  }, [user, currentStaff, isLoading, hasOptimisticState, hasPendingSupabaseSession, hasUnprocessedStaffCredentials, restaurantLoaded])

  const value: AuthContextType = {
    user,
    session,
    profile,
    // Show as loading if:
    // 1. We're explicitly in loading state, OR
    // 2. We have a pending Supabase session but user not loaded yet, OR
    // 3. We have staff credentials but haven't loaded staff data yet
    isLoading: isLoading || (hasPendingSupabaseSession && !user) || (hasUnprocessedStaffCredentials && !currentStaff && !user),
    // User is authenticated if:
    // 1. Actual user session exists, OR
    // 2. Staff session exists, OR  
    // 3. We're still loading a pending session (don't show as unauthenticated yet)
    isAuthenticated: !!user || !!currentStaff || hasPendingSupabaseSession || hasUnprocessedStaffCredentials,

    currentRestaurant,
    currentStaff,
    restaurantLoaded: (!!user || !!currentStaff) ? restaurantLoaded : false,

    signInWithEmail: handleSignInWithEmail,
    signUpWithEmail: handleSignUpWithEmail,
    signOut: handleSignOut,

    refreshUser,
    refreshRestaurant,
    refreshStaffPermissions,

    hasPermission,
    canView,
    canCreate,
    canEdit,
    canDelete,
    hasAnyPermission,
    getAccessibleModules,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ============================================================================
// HOOK
// ============================================================================

export function useSupabaseAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useSupabaseAuth must be used within a SupabaseAuthProvider')
  }

  return context
}

export default AuthContext

