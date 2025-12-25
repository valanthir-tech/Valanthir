import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

// Note: These tables should be in the 'public' schema
// Using regular table names without schema prefix

interface StaffInvitation {
  id: string
  restaurant_id: string
  invited_by: string
  token: string
  suggested_name?: string
  suggested_email?: string
  suggested_phone?: string
  suggested_role_id?: string
  status: 'pending' | 'accepted' | 'expired' | 'cancelled'
  expires_at: string
  accepted_at?: string
  accepted_by?: string
  created_at: string
}

interface PendingStaff {
  id: string
  name: string
  email?: string
  phone?: string
  joinedAt: string
  joinedVia: 'invite' | 'qr' | 'manual'
  status: string
  role_id?: string
}

interface CreateInviteParams {
  restaurantId: string
  suggestedName?: string
  suggestedRoleId?: string
  suggestedDepartment?: string
  suggestedEmploymentType?: string
  suggestedHourlyRate?: number
  expiresInHours?: number
}

interface AcceptInviteParams {
  token: string
  displayName: string
  phone?: string
  pin?: string
}

/**
 * Hook for managing staff invitations
 */
export function useStaffInvitations(restaurantId?: string) {
  const [invitations, setInvitations] = useState<StaffInvitation[]>([])
  const [pendingStaff, setPendingStaff] = useState<PendingStaff[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Fetch all invitations for a restaurant
   */
  const fetchInvitations = useCallback(async () => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setInvitations((data || []) as StaffInvitation[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch invitations')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  /**
   * Fetch pending staff (joined but no role assigned)
   */
  const fetchPendingStaff = useCallback(async () => {
    if (!restaurantId) return

    setIsLoading(true)
    setError(null)

    try {
      // Fetch pending staff - no join needed since staff table has display_name
      const { data, error: fetchError } = await supabase
        .from('staff')
        .select(`
          id,
          display_name,
          phone,
          created_at,
          status,
          role_id,
          user_id
        `)
        .eq('restaurant_id', restaurantId)
        .eq('status', 'pending')
        .is('role_id', null)
        .order('created_at', { ascending: false })

      if (fetchError) {
        console.error('Error fetching pending staff:', fetchError)
        throw fetchError
      }

      const formattedStaff: PendingStaff[] = (data || []).map((staff: any) => ({
        id: staff.id,
        name: staff.display_name || 'Unknown',
        email: undefined, // Email not available - would need separate query to profiles table
        phone: staff.phone,
        joinedAt: staff.created_at,
        joinedVia: 'invite' as const,
        status: staff.status,
        role_id: staff.role_id
      }))

      setPendingStaff(formattedStaff)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch pending staff'
      setError(errorMessage)
      console.error('fetchPendingStaff error:', err)
      setPendingStaff([]) // Set empty array on error
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  /**
   * Create a new staff invitation
   */
  const createInvitation = useCallback(async ({
    restaurantId: restId,
    suggestedName,
    suggestedRoleId,
    suggestedDepartment,
    suggestedEmploymentType,
    suggestedHourlyRate,
    expiresInHours = 48
  }: CreateInviteParams): Promise<{ data: { token: string; expiresAt: string; invitationId?: string } | null; error: Error | null }> => {
    setIsLoading(true)
    setError(null)

    try {
      // Get current user for activity logging
      const { data: { user } } = await supabase.auth.getUser()
      
      // Use database function to create invitation with secure token generation
      // This avoids token conflicts and handles hashing automatically
      let invitationData: any, rpcError;
      try {
        const result = await (supabase.rpc as any)('create_invitation_with_hash', {
          p_restaurant_id: restId,
          p_suggested_name: suggestedName || null,
          p_suggested_role_id: suggestedRoleId || null,
          p_expires_hours: expiresInHours,
          p_invited_by: user?.id || null
        });
        invitationData = result.data;
        rpcError = result.error;
      } catch (err) {
        console.error('RPC exception:', err);
        return { data: null, error: err instanceof Error ? err : new Error('RPC call failed') };
      }

      if (rpcError) {
        console.error('RPC returned error:', rpcError);
        return { data: null, error: new Error(rpcError.message || 'Failed to create invitation') };
      }

      if (!invitationData || invitationData.length === 0) {
        const error = new Error('Failed to create invitation: no data returned');
        console.error('RPC returned error:', error);
        return { data: null, error };
      }

      const invitationResult = invitationData[0]
      const invitationId = invitationResult.id
      const token = invitationResult.token
      const expiresAt = invitationResult.expires_at

      // Update invitation with salary/employment fields if provided
      if (suggestedDepartment || suggestedEmploymentType || suggestedHourlyRate !== undefined) {
        const updateData: any = {}
        if (suggestedDepartment) updateData.suggested_department = suggestedDepartment
        if (suggestedEmploymentType) updateData.suggested_employment_type = suggestedEmploymentType
        if (suggestedHourlyRate !== undefined) updateData.suggested_hourly_rate = suggestedHourlyRate
        
        const { error: updateError } = await supabase
          .from('staff_invitations')
          .update(updateData)
          .eq('id', invitationId)
        
        if (updateError) {
          console.error('Failed to update invitation with salary fields:', updateError)
          // Don't fail the whole operation, just log the error
        }
      }

      // Log activity if we have current staff (fire-and-forget, non-blocking)
      if (user?.id && invitationId) {
        // Get current staff record for this restaurant
        const { data: currentStaff } = await supabase
          .from('staff')
          .select('id')
          .eq('restaurant_id', restId)
          .eq('user_id', user.id)
          .single()

        if (currentStaff?.id) {
          // Fire-and-forget activity logging (non-blocking)
          try {
            await (supabase.rpc as any)('log_staff_activity', {
              p_staff_id: currentStaff.id,
              p_action_type: 'invitation_created',
              p_entity_type: 'invitation',
              p_entity_id: invitationId,
              p_details: {
                suggested_name: suggestedName,
                suggested_role_id: suggestedRoleId,
                expires_at: expiresAt,
                created_by: user.id
              }
            });
          } catch (err) {
            console.error('Failed to log activity:', err);
            // Don't fail the invitation creation if logging fails
          }
        }
      }

      return { 
        data: {
          token, 
          expiresAt: new Date(expiresAt).toISOString(), 
          invitationId 
        },
        error: null
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create invitation'
      setError(errorMessage)
      console.error('createInvitation error:', err)
      return { data: null, error: err instanceof Error ? err : new Error(errorMessage) }
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Verify an invitation token
   */
  const verifyInvitation = useCallback(async (token: string): Promise<StaffInvitation | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('staff_invitations')
        .select(`
          *,
          restaurant:restaurants (name),
          role:roles (name)
        `)
        .eq('token', token)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .single()

      if (fetchError) throw fetchError
      return data as StaffInvitation | null
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired invitation')
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Accept an invitation (join as staff)
   */
  const acceptInvitation = useCallback(async ({
    token,
    displayName,
    phone,
    pin
  }: AcceptInviteParams): Promise<string | null> => {
    setIsLoading(true)
    setError(null)

    try {
      // Get invitation details
      const { data: invitation, error: inviteError } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('token', token)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .single()

      if (inviteError || !invitation) throw new Error('Invalid or expired invitation')

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Check if user already has staff record for this restaurant (edge case: duplicate acceptance)
      const { data: existingStaff } = await supabase
        .from('staff')
        .select('id, status')
        .eq('restaurant_id', invitation.restaurant_id)
        .eq('user_id', user.id)
        .maybeSingle()

      if (existingStaff) {
        if (existingStaff.status === 'active') {
          throw new Error('You are already a staff member of this restaurant')
        }
        // If pending, return existing ID instead of creating new
        return existingStaff.id
      }

      // Create staff record with pending status (no role)
      const { data: staff, error: staffError } = await supabase
        .from('staff')
        .insert({
          restaurant_id: invitation.restaurant_id,
          user_id: user.id,
          role_id: null, // NULL instead of empty string - pending staff
          display_name: displayName,
          phone,
          pin_code: pin,
          status: 'pending',
        } as any)
        .select('id')
        .single()

      if (staffError) throw staffError

      // Update invitation status and mark as used
      await supabase
        .from('staff_invitations')
        .update({
          status: 'accepted',
          accepted_at: new Date().toISOString(),
          accepted_by: user.id,
          used_at: new Date().toISOString() // Mark token as used (single-use)
        })
        .eq('id', invitation.id)

      // Log activity (non-blocking)
      if (staff?.id) {
        try {
          await supabase
            .from('activity_logs')
            .insert({
              restaurant_id: invitation.restaurant_id,
              staff_id: staff.id,
              action: 'staff_joined',
              entity_type: 'invitation',
              entity_id: invitation.id,
              metadata: {
                invitation_id: invitation.id,
                display_name: displayName,
                joined_via: 'invite'
              }
            });
        } catch (err) {
          console.log('Activity logging not available:', err);
          // Don't fail the invitation acceptance if logging fails
        }
      }

      return (staff?.id as string) || null
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept invitation')
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Revoke an invitation
   */
  const revokeInvitation = useCallback(async (invitationId: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: updateError } = await supabase
        .from('staff_invitations')
        .update({ status: 'cancelled' })
        .eq('id', invitationId)

      if (updateError) {
        console.error('Error revoking invitation:', updateError)
        setError(updateError.message || 'Failed to revoke invitation')
        return false
      }
      
      // Refresh invitations (non-blocking - don't fail if refresh fails)
      fetchInvitations().catch(err => {
        console.log('Failed to refresh invitations after revoke:', err)
        // Don't throw - the revoke was successful
      })
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to revoke invitation'
      setError(errorMessage)
      console.error('revokeInvitation error:', err)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchInvitations])

  /**
   * Assign role to pending staff
   */
  const assignRole = useCallback(async (
    staffId: string, 
    roleId: string,
    options?: {
      department?: string
      employment_type?: string
      hourly_rate?: number
    }
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const updateData: any = {
        role_id: roleId,
        status: 'active',
        role_assigned_at: new Date().toISOString()
      }

      // Add salary/employment fields if provided
      if (options?.department) updateData.department = options.department
      if (options?.employment_type) updateData.employment_type = options.employment_type
      if (options?.hourly_rate !== undefined) updateData.hourly_rate = options.hourly_rate

      const { error: updateError } = await (supabase as any)
        .from('staff')
        .update(updateData)
        .eq('id', staffId)

      if (updateError) throw updateError
      
      // Refresh pending staff
      await fetchPendingStaff()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign role')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchPendingStaff])

  /**
   * Delete an invitation permanently
   */
  const deleteInvitation = useCallback(async (invitationId: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: deleteError } = await supabase
        .from('staff_invitations')
        .delete()
        .eq('id', invitationId)

      if (deleteError) {
        console.error('Error deleting invitation:', deleteError)
        setError(deleteError.message || 'Failed to delete invitation')
        return false
      }
      
      // Refresh invitations (non-blocking)
      fetchInvitations().catch(err => {
        console.log('Failed to refresh invitations after delete:', err)
      })
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete invitation'
      setError(errorMessage)
      console.error('deleteInvitation error:', err)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchInvitations])

  /**
   * Remove pending staff
   */
  const removePendingStaff = useCallback(async (staffId: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: deleteError } = await (supabase as any)
        .from('staff')
        .delete()
        .eq('id', staffId)
        .eq('status', 'pending')

      if (deleteError) throw deleteError
      
      // Refresh pending staff
      await fetchPendingStaff()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove staff')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchPendingStaff])

  return {
    invitations,
    pendingStaff,
    isLoading,
    error,
    fetchInvitations,
    fetchPendingStaff,
    createInvitation,
    verifyInvitation,
    acceptInvitation,
    revokeInvitation,
    deleteInvitation,
    assignRole,
    removePendingStaff
  }
}

// Helper function to hash PIN (simple implementation)
async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(pin)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export type UseStaffInvitationsReturn = ReturnType<typeof useStaffInvitations>

