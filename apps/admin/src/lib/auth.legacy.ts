/**
 * Legacy Auth Functions
 * 
 * This file provides backward-compatible auth functions for the SupabaseAuthContext.
 * It wraps the new auth adapter pattern for legacy code compatibility.
 * 
 * @deprecated Use the authAdapter from '@/lib/auth' directly for new code
 */

import supabase from '@/lib/supabase'
import type { User, Session, AuthChangeEvent } from '@supabase/supabase-js'

// ============================================================================
// SIGN IN
// ============================================================================

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ data: { user: User | null; session: Session | null }; error: Error | null }> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { data: { user: null, session: null }, error }
    }

    return { data: { user: data.user, session: data.session }, error: null }
  } catch (err) {
    return {
      data: { user: null, session: null },
      error: err instanceof Error ? err : new Error('Unknown error during sign in'),
    }
  }
}

// ============================================================================
// SIGN UP
// ============================================================================

export async function signUpWithEmail(
  email: string,
  password: string,
  metadata?: { full_name?: string }
): Promise<{ data: { user: User | null; session: Session | null }; error: Error | null }> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    })

    if (error) {
      return { data: { user: null, session: null }, error }
    }

    return { data: { user: data.user, session: data.session }, error: null }
  } catch (err) {
    return {
      data: { user: null, session: null },
      error: err instanceof Error ? err : new Error('Unknown error during sign up'),
    }
  }
}

// ============================================================================
// SIGN OUT
// ============================================================================

export async function signOut(): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.auth.signOut()
    return { error }
  } catch (err) {
    return {
      error: err instanceof Error ? err : new Error('Unknown error during sign out'),
    }
  }
}

// ============================================================================
// ENSURE USER PROFILE
// ============================================================================

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user) return

  try {
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', user.id)
      .single()

    // If no profile exists, create one
    if (!existingProfile) {
      await supabase.from('user_profiles').insert({
        id: user.id,
        email: user.email ?? '',
        full_name: user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? 'User',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
    }
  } catch (error) {
    console.error('Error ensuring user profile:', error)
    // Don't throw - profile creation failure shouldn't block auth
  }
}

// ============================================================================
// AUTH STATE CHANGE LISTENER
// ============================================================================

export function onAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): { data: { subscription: { unsubscribe: () => void } } } {
  const { data } = supabase.auth.onAuthStateChange(callback)
  return { data }
}

// ============================================================================
// GET CURRENT SESSION
// ============================================================================

export async function getCurrentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession()
  return data.session
}

// ============================================================================
// GET CURRENT USER
// ============================================================================

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getUser()
  return data.user
}

// ============================================================================
// REFRESH SESSION
// ============================================================================

export async function refreshSession(): Promise<{
  data: { session: Session | null }
  error: Error | null
}> {
  try {
    const { data, error } = await supabase.auth.refreshSession()
    return { data: { session: data.session }, error }
  } catch (err) {
    return {
      data: { session: null },
      error: err instanceof Error ? err : new Error('Unknown error refreshing session'),
    }
  }
}
