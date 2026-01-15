import { useState, useCallback, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { Database } from '@/types/supabase.types'

type Department = Database['public']['Tables']['departments']['Row']

interface UseDepartmentsProps {
  restaurantId: string
}

export function useDepartments({ restaurantId }: UseDepartmentsProps) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch all departments for the restaurant
  const fetchDepartments = useCallback(async () => {
    if (!restaurantId) return []

    setIsLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('departments')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('sort_order', { ascending: true })

      if (fetchError) throw fetchError

      setDepartments(data || [])
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch departments'
      setError(message)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  // Create a new department
  const createDepartment = useCallback(async (departmentData: {
    name: string
    description?: string
    is_active?: boolean
    sort_order?: number
  }) => {
    if (!restaurantId) return null

    setIsLoading(true)
    setError(null)

    try {
      const { data, error: createError } = await supabase
        .from('departments')
        .insert({
          ...departmentData,
          restaurant_id: restaurantId,
          is_active: departmentData.is_active ?? true,
          sort_order: departmentData.sort_order ?? departments.length
        })
        .select()
        .single()

      if (createError) throw createError

      // Refresh the list
      await fetchDepartments()
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create department'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, departments.length, fetchDepartments])

  // Update an existing department
  const updateDepartment = useCallback(async (
    departmentId: string,
    updates: Partial<{
      name: string
      description: string | null
      is_active: boolean
      sort_order: number
    }>
  ) => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: updateError } = await supabase
        .from('departments')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', departmentId)
        .select()
        .single()

      if (updateError) throw updateError

      // Refresh the list
      await fetchDepartments()
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update department'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [fetchDepartments])

  // Delete a department with safety checks
  const deleteDepartment = useCallback(async (departmentId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      // First, get the department data before deletion
      const { data: departmentData, error: fetchError } = await supabase
        .from('departments')
        .select('*')
        .eq('id', departmentId)
        .single()

      if (fetchError) throw fetchError
      if (!departmentData) throw new Error('Department not found')

      // SAFETY CHECK 1: Prevent deleting last active department
      const activeDepts = departments.filter(d => d.is_active && d.id !== departmentId)
      if (activeDepts.length === 0) {
        throw new Error('Cannot delete the last active department. At least one active department is required for order creation.')
      }

      // SAFETY CHECK 2: Check for active KOTs
      const { data: activeKOTs, error: kotError } = await supabase
        .from('kot')
        .select('id, kot_number, status')
        .eq('department_id', departmentId)
        .in('status', ['pending', 'acknowledged', 'preparing', 'ready'])

      if (kotError) throw kotError

      if (activeKOTs && activeKOTs.length > 0) {
        throw new Error(`Cannot delete department with ${activeKOTs.length} active KOT(s). Please complete or cancel all active KOTs first.`)
      }

      // SAFETY CHECK 3: Check staff assignments (warning only - will be returned in result)
      const { count: staffCount, error: staffError } = await supabase
        .from('staff')
        .select('id', { count: 'exact', head: true })
        .eq('department_id', departmentId)

      if (staffError) throw staffError

      // SAFETY CHECK 4: Check printer configurations (warning only - will be returned in result)
      const { count: printerCount, error: printerError } = await supabase
        .from('printer_configurations')
        .select('id', { count: 'exact', head: true })
        .eq('department_id', departmentId)

      if (printerError) throw printerError

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: departmentData.restaurant_id,
          table_name: 'departments',
          record_ids: [departmentId],
          record_data: departmentData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from departments table
      const { error: deleteError } = await supabase
        .from('departments')
        .delete()
        .eq('id', departmentId)

      if (deleteError) throw deleteError

      // Refresh the list
      await fetchDepartments()

      // Return success with warnings if any
      return {
        success: true,
        warnings: {
          staffCount: staffCount || 0,
          printerCount: printerCount || 0
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete department'
      setError(message)
      return {
        success: false,
        error: message,
        warnings: null
      }
    } finally {
      setIsLoading(false)
    }
  }, [departments, fetchDepartments])

  // Toggle department active status
  const toggleDepartmentStatus = useCallback(async (departmentId: string) => {
    const department = departments.find(d => d.id === departmentId)
    if (!department) return false

    return updateDepartment(departmentId, { is_active: !department.is_active })
  }, [departments, updateDepartment])

  // Fetch departments on mount
  useEffect(() => {
    if (restaurantId) {
      fetchDepartments()
    }
  }, [restaurantId, fetchDepartments])

  return {
    departments,
    isLoading,
    error,
    fetchDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    toggleDepartmentStatus
  }
}
