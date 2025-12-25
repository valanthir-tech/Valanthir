import { useState, useCallback } from 'react'
import supabase from '@/lib/supabase'

interface StaffLoginResult {
  success: boolean
  error?: string
  staffId?: string
  restaurantId?: string
  userId?: string
}

/**
 * Hook for staff authentication (email + PIN)
 * Returns login, logout functions and loading/error states
 */
export function useStaffAuth() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Login staff with email + PIN
   * Simple flow: Verify with RPC → Store credentials → Return success
   */
  const login = useCallback(async (
    email: string,
    pin: string
  ): Promise<StaffLoginResult> => {
    setIsLoading(true)
    setError(null)

    try {
      const normalizedEmail = email.trim().toLowerCase()

      // Verify via staff_login RPC
      // Casting to any because RPC types might not be updated
      const { data: rpcResult, error: rpcError } = await (supabase.rpc as any)('staff_login', {
        p_email: normalizedEmail,
        p_pin: pin
      })

      if (rpcError) throw rpcError

      // RPC returns JSONB, so we need to handle the structure
      const loginPayload = (rpcResult && typeof rpcResult === 'object') ? rpcResult : null

      if (!loginPayload || !loginPayload.success) {
        return {
          success: false,
          error: loginPayload?.error || 'Invalid email or PIN'
        }
      }

      // Valid credentials from RPC
      const staffData = {
        staff_id: loginPayload.staff_id,
        restaurant_id: loginPayload.restaurant_id,
        user_id: loginPayload.user_id,
        display_name: loginPayload.display_name,
      }

      // Save to localStorage
      localStorage.setItem('staff_restaurant_id', staffData.restaurant_id)
      localStorage.setItem('staff_id', staffData.staff_id)

      return {
        success: true,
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
   * Logout staff
   */
  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      // Clear staff context
      localStorage.removeItem('staff_restaurant_id')
      localStorage.removeItem('staff_id')
      sessionStorage.removeItem('staff_data')
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    login,
    logout,
    isLoading,
    error
  }
}
