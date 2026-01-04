import { useState, useCallback } from 'react'
import supabase from '@/lib/supabase'

interface StaffLoginResult {
  success: boolean
  error?: string
  token?: string
  staffId?: string
  restaurantId?: string
  userId?: string
}

/**
 * Hook for staff authentication (email + PIN)
 * Uses JWT tokens for secure authentication
 * Returns login, logout functions and loading/error states
 */
export function useStaffAuth() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Login staff with email + PIN
   * Uses JWT-based authentication for security
   */
  const login = useCallback(async (
    email: string,
    pin: string
  ): Promise<StaffLoginResult> => {
    setIsLoading(true)
    setError(null)

    try {
      const normalizedEmail = email.trim().toLowerCase()

      // Use JWT-based login for secure authentication
      const { data: rpcResult, error: rpcError } = await (supabase.rpc as any)('staff_login_with_jwt', {
        p_email: normalizedEmail,
        p_pin: pin
      })

      if (rpcError) throw rpcError

      // RPC returns JSONB with token
      const loginPayload = (rpcResult && typeof rpcResult === 'object') ? rpcResult : null

      if (!loginPayload || !loginPayload.success || !loginPayload.token) {
        return {
          success: false,
          error: loginPayload?.error || 'Invalid email or PIN'
        }
      }

      // Valid credentials - store JWT token (not plain staff_id)
      const staffData = {
        token: loginPayload.token,
        staff_id: loginPayload.staff?.id || loginPayload.staff_id,
        restaurant_id: loginPayload.staff?.restaurant_id || loginPayload.restaurant_id,
        user_id: loginPayload.staff?.user_id || loginPayload.user_id,
        display_name: loginPayload.staff?.display_name || loginPayload.display_name,
      }

      // Save JWT token to localStorage (secure - cryptographically signed)
      localStorage.setItem('staff_token', staffData.token)
      localStorage.setItem('staff_restaurant_id', staffData.restaurant_id)
      
      // Token has built-in expiry, but keep client-side check for UX
      const expiresAt = Date.now() + (8 * 60 * 60 * 1000)
      localStorage.setItem('staff_session_expires', expiresAt.toString())

      return {
        success: true,
        token: staffData.token,
        staffId: staffData.staff_id,
        restaurantId: staffData.restaurant_id,
        userId: staffData.user_id
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to login'
      setError(errorMessage)
      return {
        success: false,
        error: errorMessage
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Logout staff - clears JWT token and session data
   */
  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      // Clear JWT token and all staff context
      localStorage.removeItem('staff_token')
      localStorage.removeItem('staff_restaurant_id')
      localStorage.removeItem('staff_session_expires')
      sessionStorage.removeItem('staff_data')
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Verify current JWT token is valid
   */
  const verifyToken = useCallback(async (): Promise<boolean> => {
    const token = localStorage.getItem('staff_token')
    if (!token) return false

    try {
      const { data, error } = await (supabase.rpc as any)('verify_staff_jwt', {
        p_token: token
      })
      
      if (error) return false
      return data?.valid === true
    } catch {
      return false
    }
  }, [])

  /**
   * Get staff session from JWT token
   */
  const getSession = useCallback(async () => {
    const token = localStorage.getItem('staff_token')
    if (!token) return null

    try {
      const { data, error } = await (supabase.rpc as any)('get_staff_session_from_jwt', {
        p_token: token
      })
      
      if (error) return null
      return data
    } catch {
      return null
    }
  }, [])

  return {
    login,
    logout,
    verifyToken,
    getSession,
    isLoading,
    error
  }
}
