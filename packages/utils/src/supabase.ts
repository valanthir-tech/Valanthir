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
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'X-Client-Info': 'DineDex-web'
    }
  }
})

// Default export for convenience
export default supabase

