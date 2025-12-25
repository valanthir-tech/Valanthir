import supabase from './supabase'
import type { User, Session, AuthError } from '@supabase/supabase-js'
import type { UserProfile } from './database.types'

// ============================================================================
// AUTH TYPES
// ============================================================================

export interface AuthState {
  user: User | null
  session: Session | null
  profile: UserProfile | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface SignInResult {
  user: User | null
  session: Session | null
  error: AuthError | null
}

// ============================================================================
// EMAIL AUTH
// ============================================================================

/**
 * Sign in with email and password
 */
export const signInWithEmail = async (
  email: string,
  password: string
): Promise<SignInResult> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  
  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    error,
  }
}

/**
 * Sign up with email and password
 */
export const signUpWithEmail = async (
  email: string,
  password: string,
  metadata?: { 
    full_name?: string
    phone?: string
    restaurant_name?: string
    address?: string
  }
): Promise<SignInResult> => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
      emailRedirectTo: `${window.location.origin}/dinedex/verify-otp?verified=true`,
      // This will trigger the database trigger that creates OTP
      // The OTP will be included in Supabase's verification email
    },
  })
  
  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    error,
  }
}

/**
 * Send password reset email
 */
export const resetPassword = async (email: string): Promise<{ error: AuthError | null }> => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  })
  
  return { error }
}

/**
 * Update password (after reset)
 */
export const updatePassword = async (newPassword: string): Promise<{ error: AuthError | null }> => {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  })
  
  return { error }
}

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

/**
 * Get current session
 */
export const getSession = async (): Promise<Session | null> => {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

/**
 * Get current user
 */
export const getUser = async (): Promise<User | null> => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/**
 * Sign out
 */
export const signOut = async (): Promise<{ error: AuthError | null }> => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

/**
 * Refresh session
 */
export const refreshSession = async (): Promise<Session | null> => {
  const { data: { session } } = await supabase.auth.refreshSession()
  return session
}

// ============================================================================
// USER PROFILE MANAGEMENT
// ============================================================================

/**
 * Get or create user profile after authentication
 */
export const ensureUserProfile = async (user: User): Promise<UserProfile | null> => {
  // First, try to get existing profile
  const { data: existingProfile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (existingProfile) {
    return existingProfile
  }
  
  // Try to create profile using RPC function (bypasses RLS)
  try {
    // Use type assertion for RPC call since the function may not be in generated types
    const { data: rpcResult, error: rpcError } = await (supabase.rpc as any)('create_user_profile', {
      p_user_id: user.id,
      p_full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
      p_display_name: user.user_metadata?.name?.split(' ')[0] || null,
      p_avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
      p_phone: user.user_metadata?.phone || null
    })
    
    if (rpcError) {
      console.error('RPC profile creation failed:', rpcError)
      throw rpcError
    }
    
    if (rpcResult && typeof rpcResult === 'object') {
      return rpcResult as UserProfile
    }
  } catch (rpcError) {
    console.warn('RPC profile creation failed, trying direct insert:', rpcError)
  }
  
  // Fallback: Direct insert (if RLS allows)
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .insert({
        id: user.id,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        display_name: user.user_metadata?.name?.split(' ')[0] || null,
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
        phone: user.user_metadata?.phone || null,
        date_format: 'BS',
        language: 'en',
        timezone: 'Asia/Kathmandu',
      })
      .select()
      .single()
    
    if (error) {
      console.error('Profile creation error:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Failed to create user profile:', error)
    return null
  }
}

/**
 * Update user profile
 */
export const updateUserProfile = async (
  userId: string,
  updates: Partial<UserProfile>
): Promise<{ data: UserProfile | null; error: Error | null }> => {
  const { data, error } = await supabase
    .from('user_profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single()
  
  return { data, error: error as Error | null }
}

// ============================================================================
// AUTH STATE LISTENER
// ============================================================================

/**
 * Subscribe to auth state changes
 */
export const onAuthStateChange = (
  callback: (event: string, session: Session | null) => void
) => {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })
}

// ============================================================================
// OTP VERIFICATION
// ============================================================================

/**
 * Send OTP verification code to email
 */
export const sendOTP = async (
  email: string,
  userId?: string,
  purpose: string = 'email_verification'
): Promise<{ success: boolean; error: string | null; otpCode?: string }> => {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const response = await fetch(`${supabaseUrl}/functions/v1/send-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({
        email,
        user_id: userId,
        purpose,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to send OTP' }
    }

    // Log OTP to browser console in development
    if (data.otp_code && (import.meta.env.DEV || import.meta.env.VITE_DEBUG === 'true')) {
      console.log('🔐 Development OTP:', data.otp_code)
      console.log('📧 Email:', email)
      console.log('⚠️  This OTP is only visible in development mode')
    }

    return { 
      success: true, 
      error: null,
      // In development, OTP might be returned for testing
      otpCode: data.otp_code 
    }
  } catch (error) {
    console.error('Failed to send OTP:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to send OTP' 
    }
  }
}

/**
 * Verify OTP code
 */
export const verifyOTP = async (
  email: string,
  otpCode: string,
  purpose: string = 'email_verification'
): Promise<{ success: boolean; userId: string | null; error: string | null }> => {
  try {
    // Use type assertion for RPC call since the function may not be in generated types
    const { data, error } = await (supabase.rpc as any)('verify_otp_code', {
      p_email: email,
      p_otp_code: otpCode,
      p_purpose: purpose,
    })

    if (error) {
      return { success: false, userId: null, error: error.message }
    }

    // Handle different response formats
    if (!data) {
      return { success: false, userId: null, error: 'Invalid OTP code' }
    }

    // If data is an array, get first element
    const result = Array.isArray(data) ? data[0] : data

    if (!result || !result.success) {
      return { success: false, userId: null, error: result?.message || 'Invalid OTP code' }
    }

    return { 
      success: true, 
      userId: result.user_id, 
      error: null 
    }
  } catch (error) {
    console.error('Failed to verify OTP:', error)
    return { 
      success: false, 
      userId: null, 
      error: error instanceof Error ? error.message : 'Failed to verify OTP' 
    }
  }
}

/**
 * Verify staff PIN code
 */
export const verifyStaffPin = async (
  restaurantId: string,
  pinCode: string
): Promise<{ staffId: string | null; error: string | null }> => {
  const { data, error } = await supabase
    .from('staff')
    .select('id, user_id, display_name, role:roles(*)')
    .eq('restaurant_id', restaurantId)
    .eq('pin_code', pinCode)
    .eq('status', 'active')
    .single()
  
  if (error || !data) {
    return { staffId: null, error: 'Invalid PIN code' }
  }
  
  return { staffId: data.id, error: null }
}

export default {
  signInWithEmail,
  signUpWithEmail,
  resetPassword,
  updatePassword,
  getSession,
  getUser,
  signOut,
  refreshSession,
  ensureUserProfile,
  updateUserProfile,
  onAuthStateChange,
  sendOTP,
  verifyOTP,
  verifyStaffPin,
}

