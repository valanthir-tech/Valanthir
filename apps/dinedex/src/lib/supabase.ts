import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

// ============================================================================
// ENVIRONMENT CONFIGURATION
// ============================================================================

// Environment variables (set these in your .env file)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validate environment variables - CRITICAL for both dev and production
if (!supabaseUrl || !supabaseAnonKey) {
  const errorMessage = 'Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file'
  console.error('❌ SUPABASE CONFIGURATION ERROR:', errorMessage)
  throw new Error(errorMessage)
}

// ============================================================================
// SUPABASE CLIENT
// ============================================================================

/**
 * Supabase client instance
 * - Used across the application for database queries, auth, and realtime subscriptions
 * - Configured with autoRefreshToken and persistSession for seamless UX
 */
// ============================================================================
// CUSTOM STORAGE ADAPTER (For "Remember Me" functionality)
// ============================================================================

let shouldPersistSession = true

export const setAuthPersistence = (persist: boolean) => {
  shouldPersistSession = persist
}

const CustomStorageAdapter = {
  getItem: (key: string): string | null => {
    // Check localStorage first (persistent)
    const localValue = localStorage.getItem(key)
    if (localValue) return localValue

    // Then check sessionStorage (session only)
    return sessionStorage.getItem(key)
  },

  setItem: (key: string, value: string): void => {
    // If key exists in sessionStorage, keep it there (preserve session-only status)
    if (sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, value)
      return
    }

    // If key exists in localStorage, keep it there
    if (localStorage.getItem(key)) {
      localStorage.setItem(key, value)
      return
    }

    // For new keys (login), check our persistence flag
    if (shouldPersistSession) {
      localStorage.setItem(key, value)
    } else {
      sessionStorage.setItem(key, value)
    }
  },

  removeItem: (key: string): void => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  }
}

// ============================================================================
// SUPABASE CLIENT
// ============================================================================

/**
 * Supabase client instance
 * - Used across the application for database queries, auth, and realtime subscriptions
 * - Configured with autoRefreshToken and persistSession for seamless UX
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: CustomStorageAdapter
  },
  global: {
    headers: {
      'X-Client-Info': 'DineDex-web'
    }
  }
})

// Default export for convenience
export default supabase

