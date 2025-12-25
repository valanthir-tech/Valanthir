import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Staff, StaffInsert, StaffUpdate, Role } from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface UseStaffOptions {
  restaurantId: string
}

interface StaffWithRole extends Staff {
  role: Role | null
}

// ============================================================================
// HOOK
// ============================================================================

export function useStaff({ restaurantId }: UseStaffOptions) {
  const [staff, setStaff] = useState<StaffWithRole[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ============================================================================
  // FETCH STAFF
  // ============================================================================

  const fetchStaff = useCallback(async () => {
    if (!restaurantId) {
      console.warn('fetchStaff: No restaurantId provided')
      setStaff([])
      return []
    }

    setIsLoading(true)
    setError(null)

    try {
      console.log('fetchStaff: Fetching staff for restaurant:', restaurantId)
      const { data, error: fetchError } = await supabase
        .from('staff')
        .select(`
          *,
          role:roles(*)
        `)
        .eq('restaurant_id', restaurantId)
        .order('display_name')

      if (fetchError) {
        console.error('fetchStaff: Error fetching staff:', fetchError)
        throw fetchError
      }
      
      console.log('fetchStaff: Staff data received:', data?.length || 0, 'staff members')
      setStaff(data as StaffWithRole[] || [])
      return data as StaffWithRole[]
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch staff'
      console.error('fetchStaff: Exception:', err)
      setError(message)
      setStaff([])
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // ============================================================================
  // CREATE STAFF
  // ============================================================================

  const createStaff = useCallback(async (
    staffData: Omit<StaffInsert, 'restaurant_id'>
  ): Promise<Staff | null> => {
    setIsLoading(true)
    setError(null)

    try {
      console.log('Creating staff with data:', { ...staffData, restaurant_id: restaurantId })
      
      const { data, error: createError } = await supabase
        .from('staff')
        .insert({
          ...staffData,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) {
        console.error('Supabase error creating staff:', createError)
        throw createError
      }
      
      console.log('Staff created successfully:', data)
      await fetchStaff()
      return data
    } catch (err) {
      console.error('Error in createStaff:', err)
      const message = err instanceof Error ? err.message : 'Failed to create staff'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchStaff])

  // ============================================================================
  // UPDATE STAFF
  // ============================================================================

  const updateStaff = useCallback(async (
    staffId: string,
    updates: StaffUpdate
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: updateError } = await supabase
        .from('staff')
        .update(updates)
        .eq('id', staffId)

      if (updateError) throw updateError
      
      await fetchStaff()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update staff'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchStaff])

  // ============================================================================
  // DELETE STAFF
  // ============================================================================

  const deleteStaff = useCallback(async (staffId: string): Promise<boolean> => {
    try {
      // First, get the staff data before deletion
      const { data: staffData, error: fetchError } = await supabase
        .from('staff')
        .select('*')
        .eq('id', staffId)
        .single()

      if (fetchError) throw fetchError
      if (!staffData) throw new Error('Staff not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'staff',
          record_ids: [staffId],
          record_data: staffData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from staff table
      const { error: deleteError } = await supabase
        .from('staff')
        .delete()
        .eq('id', staffId)

      if (deleteError) throw deleteError
      
      await fetchStaff()
      return true
    } catch (err) {
      console.error('Error deleting staff:', err)
      const message = err instanceof Error ? err.message : 'Failed to delete staff'
      setError(message)
      return false
    }
  }, [restaurantId, fetchStaff])

  // ============================================================================
  // ROLES
  // ============================================================================

  const fetchRoles = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('roles')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('name')

      if (data) setRoles(data)
      return data || []
    } catch (err) {
      console.error('Error fetching roles:', err)
      return []
    }
  }, [restaurantId])

  const createRole = useCallback(async (
    roleData: Omit<Role, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>
  ): Promise<Role | null> => {
    try {
      const { data, error } = await supabase
        .from('roles')
        .insert({
          ...roleData,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (error) throw error
      await fetchRoles()
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create role'
      setError(message)
      return null
    }
  }, [restaurantId, fetchRoles])

  const updateRole = useCallback(async (
    roleId: string,
    updates: Partial<Role>
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('roles')
        .update(updates)
        .eq('id', roleId)

      if (error) throw error
      await fetchRoles()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update role'
      setError(message)
      return false
    }
  }, [fetchRoles])

  const deleteRole = useCallback(async (roleId: string): Promise<boolean> => {
    try {
      // Check if any staff are using this role
      const { data: staffWithRole } = await supabase
        .from('staff')
        .select('id')
        .eq('role_id', roleId)
        .limit(1)

      if (staffWithRole && staffWithRole.length > 0) {
        setError('Cannot delete role: Staff members are still assigned to this role')
        return false
      }

      // First, get the role data before deletion
      const { data: roleData, error: fetchError } = await supabase
        .from('roles')
        .select('*')
        .eq('id', roleId)
        .single()

      if (fetchError) throw fetchError
      if (!roleData) throw new Error('Role not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: roleData.restaurant_id || '',
          table_name: 'roles',
          record_ids: [roleId],
          record_data: roleData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id || null
        })

      if (trashError) throw trashError

      // Now delete from roles table
      const { error } = await supabase
        .from('roles')
        .delete()
        .eq('id', roleId)

      if (error) throw error
      await fetchRoles()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete role'
      setError(message)
      return false
    }
  }, [fetchRoles])

  // ============================================================================
  // VERIFY PIN
  // ============================================================================

  const verifyPin = useCallback(async (pinCode: string): Promise<StaffWithRole | null> => {
    try {
      const { data, error } = await supabase
        .from('staff')
        .select(`
          *,
          role:roles(*)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('pin_code', pinCode)
        .eq('status', 'active')
        .single()

      if (error) return null
      return data as StaffWithRole
    } catch {
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // GET STAFF BY USER ID
  // ============================================================================

  const getStaffByUserId = useCallback(async (userId: string): Promise<StaffWithRole | null> => {
    try {
      const { data, error } = await supabase
        .from('staff')
        .select(`
          *,
          role:roles(*)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('user_id', userId)
        .eq('status', 'active')
        .single()

      if (error) return null
      return data as StaffWithRole
    } catch {
      return null
    }
  }, [restaurantId])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    staff,
    roles,
    isLoading,
    error,
    fetchStaff,
    createStaff,
    updateStaff,
    deleteStaff,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    verifyPin,
    getStaffByUserId,
  }
}

export default useStaff

