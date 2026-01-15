import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import supabase from '@/lib/supabase'
import {
  signInWithEmail,
  signUpWithEmail,
  signOut as authSignOut,
  ensureUserProfile,
  onAuthStateChange
} from '@/lib/auth'
import type { Database } from '@/types/supabase.types'

type UserProfile = Database['public']['Tables']['user_profiles']['Row']
type Restaurant = Database['public']['Tables']['restaurants']['Row']
type Staff = Database['public']['Tables']['staff']['Row']
type Role = Database['public']['Tables']['roles']['Row']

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

  // Current context (selected restaurant)
  currentRestaurant: Restaurant | null
  currentStaff: (Staff & { role: Role }) | null

  // Restaurants user has access to
  restaurants: Restaurant[]
  restaurantsLoaded: boolean

  // Auth methods
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>
  signUpWithEmail: (email: string, password: string, metadata?: { full_name?: string }) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>

  // Context switching
  setCurrentRestaurant: (restaurant: Restaurant | null) => void

  // Refresh
  refreshUser: () => Promise<void>
  refreshRestaurants: () => Promise<void>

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
  // Auth state
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Context state
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [currentRestaurant, setCurrentRestaurant] = useState<Restaurant | null>(null)
  const [currentStaff, setCurrentStaff] = useState<(Staff & { role: Role }) | null>(null)
  const [restaurantsLoaded, setRestaurantsLoaded] = useState(false)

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

  const fetchRestaurants = useCallback(async (userId: string) => {
    try {
      // Fetch restaurants owned by user
      const { data: ownedRestaurants, error: ownedError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', userId)
        .eq('status', 'active')

      if (ownedError) throw ownedError

      // Fetch restaurants where user is staff
      const { data: staffRestaurants, error: staffError } = await supabase
        .from('staff')
        .select('restaurant:restaurants(*)')
        .eq('user_id', userId)
        .eq('status', 'active')

      if (staffError) throw staffError

      // Combine and deduplicate restaurants
      const allRestaurants = [
        ...(ownedRestaurants || []),
        ...(staffRestaurants?.map((s: any) => s.restaurant).filter(Boolean) || [])
      ]

      // Remove duplicates
      const uniqueRestaurants = Array.from(
        new Map(allRestaurants.map(r => [r.id, r])).values()
      )

      setRestaurants(uniqueRestaurants)

      // Auto-select first restaurant if none selected
      if (uniqueRestaurants.length > 0 && !currentRestaurant) {
        setCurrentRestaurant(uniqueRestaurants[0])
      }

      setRestaurantsLoaded(true)
    } catch (err) {
      console.error('Error in fetchRestaurants:', err)
      setRestaurants([])
      setRestaurantsLoaded(true)
    }
  }, [currentRestaurant])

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
      setCurrentStaff(data as Staff & { role: Role })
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
      try {
        // Try multiple times to get session (in case it's still propagating)
        let initialSession = null
        let attempts = 0
        const maxAttempts = 3

        while (attempts < maxAttempts && !initialSession) {
          const { data: { session }, error: sessionError } = await supabase.auth.getSession()

          if (sessionError) {
            console.error('Error getting session:', sessionError)
            if (attempts === maxAttempts - 1) {
              setIsLoading(false)
              setRestaurantsLoaded(true)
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
          setSession(initialSession)
          setUser(initialSession.user)

          try {
            // Ensure profile exists (non-blocking)
            ensureUserProfile(initialSession.user)
              .then((userProfile) => {
                if (userProfile) {
                  setProfile(userProfile)
                }
              })
              .catch((profileError) => {
                console.warn('Profile creation failed (non-blocking):', profileError)
              })

            // Fetch restaurants and wait for completion
            await fetchRestaurants(initialSession.user.id)
          } catch (profileError) {
            console.error('Error loading profile/restaurants:', profileError)
            // Don't block - allow user to proceed even if profile/org fetch fails
            setIsLoading(false)
            setRestaurantsLoaded(true)
          }
        } else {
          // No session found after retries
          setIsLoading(false)
          setRestaurantsLoaded(true)
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        setIsLoading(false)
        setRestaurantsLoaded(true) // Always mark as loaded on error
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
              console.warn('Profile creation failed (non-blocking):', profileError)
              // Profile creation failed, but don't block login
              // Profile can be created later or retried
            })

          await fetchRestaurants(newSession.user.id)
        } catch (error) {
          console.error('Error during sign in flow:', error)
          // Don't block sign in on profile/restaurant fetch errors
          setIsLoading(false)
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setSession(null)
        setProfile(null)
        setRestaurants([])
        setCurrentRestaurant(null)
        setCurrentStaff(null)
        setRestaurantsLoaded(true) // Reset loaded state
        setIsLoading(false)
      } else if (event === 'TOKEN_REFRESHED' && newSession) {
        setSession(newSession)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchRestaurants])

  // Restaurants are loaded via fetchRestaurants in initialization
  // No separate useEffect needed since we fetch them directly with user

  // Load staff data from localStorage if staff JWT token exists but currentStaff is not loaded
  // This allows staff to access portal with secure JWT-based authentication
  useEffect(() => {
    const loadStaffFromLocalStorage = async () => {
      // Load if we have localStorage credentials but no currentStaff yet
      if (!currentStaff) {
        const staffRestaurantId = localStorage.getItem('staff_restaurant_id')
        const staffToken = localStorage.getItem('staff_token')

        if (staffRestaurantId && staffToken) {
          try {
            // Load staff record - try by user_id first if user exists, otherwise by id
            let staffData = null
            let staffError = null

            if (user?.id) {
              // Try to load by user_id first
              const result = await supabase
                .from('staff')
                .select(`
                  *,
                  role:roles(*)
                `)
                .eq('user_id', user.id)
                .eq('restaurant_id', staffRestaurantId)
                .eq('status', 'active')
                .maybeSingle()

              staffData = result.data
              staffError = result.error
            }

            // If not found by user_id, try using JWT session
            if (!staffData) {
              // Use JWT to get verified staff session
              const { data: rawSessionData, error: sessionError } = await supabase
                .rpc('get_staff_session_from_jwt', { p_token: staffToken })

              // Type assertion for RPC response
              const sessionData = rawSessionData as unknown as {
                success?: boolean
                staff?: {
                  id: string
                  email: string
                  display_name: string
                  restaurant_id: string
                  role_id: string
                  role: any
                }
              } | null

              if (!sessionError && sessionData?.success && sessionData?.staff) {
                // Build staff data from JWT session
                staffData = {
                  id: sessionData.staff.id,
                  email: sessionData.staff.email,
                  display_name: sessionData.staff.display_name,
                  restaurant_id: sessionData.staff.restaurant_id,
                  role_id: sessionData.staff.role_id,
                  status: 'active',
                  role: sessionData.staff.role
                }
              } else {
                staffError = sessionError
              }
            }

            if (staffData && staffData.role) {
              setCurrentStaff(staffData as Staff & { role: Role })

              // Also set current restaurant if not set
              const currentRestaurantId = currentRestaurant?.id
              if (!currentRestaurantId || currentRestaurantId !== staffRestaurantId) {
                const { data: restaurantData } = await supabase
                  .from('restaurants')
                  .select('*')
                  .eq('id', staffRestaurantId)
                  .maybeSingle()

                if (restaurantData) {
                  setCurrentRestaurant(restaurantData as Restaurant)
                }
              }
            } else if (staffError) {
              console.error('Error loading staff from JWT token:', staffError)
              // Clear invalid credentials
              localStorage.removeItem('staff_token')
              localStorage.removeItem('staff_restaurant_id')
              localStorage.removeItem('staff_session_expires')
            }
          } catch (error) {
            console.error('Error loading staff from JWT token:', error)
          }
        }
      }
    }

    loadStaffFromLocalStorage()
  }, [user, currentStaff, currentRestaurant]) // Include currentRestaurant to set it if needed

  // Set loading complete only after restaurants are loaded
  useEffect(() => {
    if (restaurantsLoaded) {
      setIsLoading(false)
    }
  }, [restaurantsLoaded])

  // Safety timeout: Never stay in loading state forever
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn('Auth loading timeout - forcing loading state to false')
        setIsLoading(false)
        setRestaurantsLoaded(true) // Also mark restaurants as loaded to prevent re-trigger
      }
    }, 10000) // 10 second timeout

    return () => clearTimeout(timeout)
  }, [isLoading])

  // Fetch staff when restaurant changes or user changes
  useEffect(() => {
    if (user && currentRestaurant) {
      fetchStaff(user.id, currentRestaurant.id, user.email)
    } else {
      // If no currentRestaurant but we have user, check localStorage for staff
      if (user && !currentRestaurant) {
        const staffRestaurantId = localStorage.getItem('staff_restaurant_id')
        const staffToken = localStorage.getItem('staff_token')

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
  useEffect(() => {
    const staffRestaurantId = localStorage.getItem('staff_restaurant_id')
    const staffToken = localStorage.getItem('staff_token')

    // If we have staff JWT token but no currentStaff, load it
    if (staffRestaurantId && staffToken && !currentStaff) {
      if (user?.id) {
        // User exists, fetch staff by user_id
        fetchStaff(user.id, staffRestaurantId, user.email)
      } else {
        // No user yet, but we have staff JWT token - verify and load
        supabase
          .rpc('get_staff_session_from_jwt', { p_token: staffToken })
          .then(({ data: sessionData, error: sessionError }: { data: any, error: any }) => {
            if (!sessionError && sessionData?.success && sessionData?.staff) {
              const staffWithRole = {
                id: sessionData.staff.id,
                email: sessionData.staff.email,
                display_name: sessionData.staff.display_name,
                restaurant_id: sessionData.staff.restaurant_id,
                role_id: sessionData.staff.role_id,
                status: 'active',
                role: sessionData.staff.role
              } as unknown as Staff & { role: Role }
              setCurrentStaff(staffWithRole)
              // Also set restaurant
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
    }
  }, [user, currentStaff, fetchStaff])

  // ============================================================================
  // AUTH METHODS
  // ============================================================================

  const handleSignInWithEmail = async (email: string, password: string) => {
    const { error } = await signInWithEmail(email, password)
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
    await authSignOut()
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

  const refreshRestaurants = useCallback(async () => {
    if (user) {
      await fetchRestaurants(user.id)
    }
  }, [user, fetchRestaurants])

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================

  // Permission helper functions
  const hasPermission = useCallback((module: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean => {
    if (!currentStaff?.role?.permissions) return false

    const permissions = currentStaff.role.permissions as unknown as Permission[]
    const permission = permissions.find(p => p.module.toLowerCase() === module.toLowerCase())
    return permission?.actions[action] || false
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

    const permissions = currentStaff.role.permissions as unknown as Permission[]
    const permission = permissions.find(p => p.module.toLowerCase() === module.toLowerCase())
    if (!permission) return false

    return Object.values(permission.actions).some(allowed => allowed)
  }, [currentStaff])

  const getAccessibleModules = useCallback((): string[] => {
    if (!currentStaff?.role?.permissions) return []

    const permissions = currentStaff.role.permissions as unknown as Permission[]
    return permissions
      .filter(p => p.actions.view)
      .map(p => p.module)
  }, [currentStaff])

  const value: AuthContextType = {
    user,
    session,
    profile,
    isLoading,
    isAuthenticated: !!user,

    currentRestaurant,
    currentStaff,

    restaurants,
    restaurantsLoaded,

    signInWithEmail: handleSignInWithEmail,
    signUpWithEmail: handleSignUpWithEmail,
    signOut: handleSignOut,

    setCurrentRestaurant,

    refreshUser,
    refreshRestaurants,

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

