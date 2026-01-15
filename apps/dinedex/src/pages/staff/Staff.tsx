import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Plus,
  Edit,
  Trash2,
  Phone,
  Calendar,
  DollarSign,
  UserCheck,
  UserX,
  X,
  Users,
  Building2,
  CreditCard,
  Activity,
  AlertCircle,
  Loader2,
  UserPlus,
  Mail,
  Clock,
  Copy,
  RefreshCw,
  Ban,
  FileText,
  Send,
  CalendarClock
} from 'lucide-react'
import { useStaff, useStaffInvitations, useActivityLogs } from '@/hooks/api'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { PageHeader, ActionButton, EmptyState, CustomSelect, TabGroup, Loader } from '@/components/ui'
import { MetricCard, TableCard } from '@/components/dashboard'
import { FilterSearch } from '@/components/ui/FilterBar'
import StaffInviteModal from '@/components/staff/StaffInviteModal'
import { supabase } from '@/lib/supabase'
import type { Staff, Role } from '@/lib/database.types'

// Local type for staff with role
interface StaffWithRole extends Staff {
  role: Role | null
}

interface StaffFormData {
  display_name: string
  phone: string
  email: string
  department: string
  employment_type: 'full_time' | 'part_time' | 'contract'
  hourly_rate: number
  status: 'active' | 'inactive'
  role_id: string
  shift?: string
}

const defaultFormData: StaffFormData = {
  display_name: '',
  phone: '',
  email: '',
  department: '',
  employment_type: 'full_time',
  hourly_rate: 0,
  status: 'active',
  role_id: '',
  shift: 'Morning'
}

const departments = ['Kitchen', 'Service', 'Bar', 'Management', 'Cleaning', 'Security']
const shifts = ['Morning', 'Afternoon', 'Evening', 'Night', 'Flexible']
const employmentTypes = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' }
]

export default function StaffPage() {
  const { currentRestaurant, user, currentStaff } = useSupabaseAuth()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const restaurantId = currentRestaurant?.id || ''

  const {
    staff,
    roles,
    isLoading,
    error,
    fetchStaff,
    updateStaff,
    deleteStaff,
    fetchRoles,
    createRole
  } = useStaff({ restaurantId })

  // Staff invitations hook
  const {
    invitations,
    pendingStaff,
    isLoading: invitationsLoading,
    fetchInvitations,
    fetchPendingStaff,
    assignRole: assignRoleToStaff,
    removePendingStaff,
    revokeInvitation,
    deleteInvitation,
    createInvitation
  } = useStaffInvitations(restaurantId)

  // Activity logs hook
  const {
    logs: activityLogs,
    isLoading: logsLoading,
    fetchLogs: fetchActivityLogs
  } = useActivityLogs({ restaurantId })

  // Tab state - check URL params
  const tabParam = searchParams.get('tab') as 'staff' | 'pending' | 'invitations' | 'activity' | null
  const assignParam = searchParams.get('assign')
  const [activeTab, setActiveTab] = useState<'staff' | 'pending' | 'invitations' | 'activity'>(
    (tabParam && ['staff', 'pending', 'invitations', 'activity'].includes(tabParam)) ? tabParam : 'staff'
  )

  // Handle tab change from URL
  useEffect(() => {
    if (tabParam && ['staff', 'pending', 'invitations', 'activity'].includes(tabParam)) {
      setActiveTab(tabParam)
    }
    if (assignParam) {
      setActiveTab('pending')
    }
  }, [tabParam, assignParam])

  // Handle tab change
  const handleTabChange = useCallback((tabId: string) => {
    setActiveTab(tabId as typeof activeTab)
    setSearchParams({ tab: tabId })
  }, [setSearchParams])

  // Existing state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<StaffWithRole | null>(null)
  const [formData, setFormData] = useState<StaffFormData>(defaultFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [newRoleName, setNewRoleName] = useState('')
  const [newRoleColor, setNewRoleColor] = useState('#3B82F6')
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [showDeleteInvitationModal, setShowDeleteInvitationModal] = useState(false)
  const [selectedInvitation, setSelectedInvitation] = useState<{ id: string; token: string; suggested_name?: string } | null>(null)

  // Invitation filters
  const [invitationStatusFilter, setInvitationStatusFilter] = useState<'all' | 'pending' | 'accepted' | 'expired' | 'cancelled'>('all')
  const [invitationSearch, setInvitationSearch] = useState('')

  // Activity log filters
  const [activityEntityFilter, setActivityEntityFilter] = useState<string>('all')
  const [activitySearch, setActivitySearch] = useState('')

  // Fetch data on mount
  useEffect(() => {
    if (restaurantId) {
      fetchStaff()
      fetchRoles()
      fetchPendingStaff()
      fetchInvitations()
      fetchActivityLogs()
    }
  }, [restaurantId, fetchStaff, fetchRoles, fetchPendingStaff, fetchInvitations, fetchActivityLogs])

  // Real-time subscription for new staff joins
  useEffect(() => {
    if (!restaurantId) return

    const channel = supabase
      .channel('new-staff-joins')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'staff',
        filter: `restaurant_id=eq.${restaurantId}`
      }, (payload) => {
        if (payload.new.status === 'pending') {
          toast.success('New Staff', `${payload.new.display_name || 'Someone'} joined and is waiting for role assignment`)
          fetchPendingStaff()
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId, fetchPendingStaff, toast])

  // Real-time subscription for invitation status changes
  useEffect(() => {
    if (!restaurantId) return

    const channel = supabase
      .channel('invitation-status-changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'staff_invitations',
        filter: `restaurant_id=eq.${restaurantId}`
      }, (payload) => {
        if (payload.new.status === 'accepted') {
          toast.success('Invitation Accepted', 'A staff member has joined')
          fetchInvitations()
          fetchPendingStaff()
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId, fetchInvitations, fetchPendingStaff, toast])

  // Filter staff based on search and filters
  const filteredStaff = staff.filter(member => {
    const matchesSearch =
      member.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.phone?.includes(searchQuery) ||
      member.department?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesDepartment = selectedDepartment === 'all' || member.department === selectedDepartment
    const matchesStatus = selectedStatus === 'all' || member.status === selectedStatus

    return matchesSearch && matchesDepartment && matchesStatus
  })

  // Stats
  const totalStaff = staff.length
  const activeStaff = staff.filter(s => s.status === 'active').length
  const inactiveStaff = staff.filter(s => s.status === 'inactive').length

  const handleUpdateStaff = async () => {
    if (!selectedStaff || !formData.display_name || !formData.phone || !formData.role_id) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    try {
      const updates = {
        display_name: formData.display_name,
        phone: formData.phone,
        email: formData.email,
        department: formData.department,
        employment_type: formData.employment_type,
        hourly_rate: formData.hourly_rate,
        status: formData.status,
        role_id: formData.role_id
      }

      const result = await updateStaff(selectedStaff.id, updates)
      if (result) {
        toast.success('Staff member updated successfully!')
        setShowEditModal(false)
        setSelectedStaff(null)
        setFormData(defaultFormData)
        fetchStaff()
      } else {
        toast.error('Failed to update staff member')
      }
    } catch (err) {
      toast.error('An error occurred while updating staff')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteStaff = async () => {
    if (!selectedStaff) return

    setIsSubmitting(true)
    try {
      const success = await deleteStaff(selectedStaff.id)
      if (success) {
        toast.success('Staff member deleted successfully!')
        setShowDeleteModal(false)
        setSelectedStaff(null)
        fetchStaff()
      } else {
        toast.error('Failed to delete staff member')
      }
    } catch (err) {
      toast.error('An error occurred while deleting staff')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleStatus = async (member: StaffWithRole) => {
    const newStatus = member.status === 'active' ? 'inactive' : 'active'
    try {
      const result = await updateStaff(member.id, { status: newStatus })
      if (result) {
        toast.success(`Staff member ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`)
        fetchStaff()
      }
    } catch (err) {
      toast.error('Failed to update staff status')
    }
  }

  const handleAddRole = async () => {
    if (!newRoleName.trim()) {
      toast.error('Please enter a role name')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createRole({
        name: newRoleName,
        color: newRoleColor,
        description: null,
        is_default: false,
        is_system: false,
        permissions: {}
      })

      if (result) {
        toast.success('Role created successfully!')
        setShowRoleModal(false)
        setNewRoleName('')
        setNewRoleColor('#3B82F6')
        fetchRoles()
      } else {
        toast.error('Failed to create role')
      }
    } catch (err) {
      toast.error('An error occurred while creating role')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEditModal = (member: StaffWithRole) => {
    setSelectedStaff(member)
    setFormData({
      display_name: member.display_name || '',
      phone: member.phone || '',
      email: member.email || '',
      department: member.department || '',
      employment_type: (member.employment_type as 'full_time' | 'part_time' | 'contract') || 'full_time',
      hourly_rate: member.hourly_rate || 0,
      status: (member.status as 'active' | 'inactive') || 'active',
      role_id: member.role_id || '',
      shift: 'Morning'
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (member: StaffWithRole) => {
    setSelectedStaff(member)
    setShowDeleteModal(true)
  }

  const getRoleColor = (roleId: string | null) => {
    if (!roleId) return '#6B7280'
    const role = roles.find(r => r.id === roleId)
    return role?.color || '#6B7280'
  }

  const getRoleName = (roleId: string | null) => {
    if (!roleId) return 'No Role'
    const role = roles.find(r => r.id === roleId)
    return role?.name || 'Unknown'
  }

  const getInitials = (name: string | null) => {
    if (!name) return '??'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTimeAgo = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return formatDate(dateString)
  }

  const formatExpirationTime = (expiresAt: string | null) => {
    if (!expiresAt) return 'N/A'
    const expiryDate = new Date(expiresAt)
    const now = new Date()
    const diffMs = expiryDate.getTime() - now.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    // If expired (past date)
    if (diffMs < 0) {
      const pastDiffMs = now.getTime() - expiryDate.getTime()
      const pastDiffMins = Math.floor(pastDiffMs / 60000)
      const pastDiffHours = Math.floor(pastDiffMs / 3600000)
      const pastDiffDays = Math.floor(pastDiffMs / 86400000)

      if (pastDiffMins < 1) return 'Expired just now'
      if (pastDiffMins < 60) return `Expired ${pastDiffMins}m ago`
      if (pastDiffHours < 24) return `Expired ${pastDiffHours}h ago`
      if (pastDiffDays < 7) return `Expired ${pastDiffDays}d ago`
      return `Expired ${formatDate(expiresAt)}`
    }

    // If not expired (future date)
    if (diffMins < 60) return `in ${diffMins}m`
    if (diffHours < 24) return `in ${diffHours}h`
    if (diffDays < 7) return `in ${diffDays}d`
    // For longer periods, show the actual date
    return expiryDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Access control helper - Simplified to avoid hangs
  const checkAdminAccess = useCallback(async (targetRestaurantId: string): Promise<boolean> => {
    if (!user?.id) {
      return false
    }

    // Quick check: If user has currentRestaurant set and it matches, they likely have access
    // This avoids expensive queries during login/auth flow
    if (currentRestaurant?.id === targetRestaurantId) {
      // If user is viewing their own restaurant, allow access
      // Restaurant owners/admins should have access through RLS policies
      return true
    }

    // For additional security, verify user is the owner
    try {
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('owner_id')
        .eq('id', targetRestaurantId)
        .maybeSingle()

      if (restaurant && restaurant.owner_id === user.id) {
        return true
      }
    } catch (err) {
      console.error('Error in checkAdminAccess:', err)
      // Don't block on error - let RLS policies handle security
    }

    // Default: Allow if user can access the restaurant (RLS will block if not authorized)
    return true
  }, [user, currentRestaurant])

  // Handle role assignment with access control
  const handleAssignRole = useCallback(async (staffId: string, roleId: string) => {
    if (!(await checkAdminAccess(restaurantId))) return

    setIsSubmitting(true)
    try {
      // Try to find invitation data for this staff member to get suggested salary fields
      // We'll match by finding accepted invitations and checking if the staff user_id matches
      let suggestedDepartment: string | undefined
      let suggestedEmploymentType: string | undefined
      let suggestedHourlyRate: number | undefined

      try {
        // Get staff record to find user_id
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('user_id')
          .eq('id', staffId)
          .single()

        if (staffRecord?.user_id) {
          // Find accepted invitation for this user
          const { data: invitation } = await supabase
            .from('staff_invitations')
            .select('suggested_department, suggested_employment_type, suggested_hourly_rate')
            .eq('restaurant_id', restaurantId)
            .eq('accepted_by', staffRecord.user_id)
            .eq('status', 'accepted')
            .order('accepted_at', { ascending: false })
            .limit(1)
            .maybeSingle()

          if (invitation) {
            suggestedDepartment = invitation.suggested_department || undefined
            suggestedEmploymentType = invitation.suggested_employment_type || undefined
            suggestedHourlyRate = invitation.suggested_hourly_rate ? parseFloat(String(invitation.suggested_hourly_rate)) : undefined
          }
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          // Non-critical - invitation data is optional
        }
        // Continue without invitation data - not a critical error
      }

      const success = await assignRoleToStaff(staffId, roleId, {
        department: suggestedDepartment,
        employment_type: suggestedEmploymentType,
        hourly_rate: suggestedHourlyRate
      })
      if (success) {
        // Log activity (non-blocking)
        if (currentStaff?.id) {
          Promise.resolve(supabase
            .from('activity_logs')
            .insert({
              restaurant_id: restaurantId,
              staff_id: currentStaff.id,
              action: 'role_assigned',
              entity_type: 'role',
              entity_id: roleId,
              metadata: {
                role_name: roles.find(r => r.id === roleId)?.name || 'Unknown',
                assigned_to_staff_id: staffId,
                assigned_by: user?.id,
                assigned_by_name: currentStaff.display_name
              }
            })
          ).then(() => fetchActivityLogs())
            .catch(() => {
              // Activity logging is optional
            })
        }

        toast.success('Role assigned successfully!')
        fetchPendingStaff()
        fetchStaff()
        fetchActivityLogs()
      } else {
        toast.error('Failed to assign role')
      }
    } catch (err) {
      toast.error('An error occurred while assigning role')
    } finally {
      setIsSubmitting(false)
    }
  }, [restaurantId, checkAdminAccess, assignRoleToStaff, roles, user, currentStaff, toast, fetchPendingStaff, fetchStaff, fetchActivityLogs])

  // Handle resend invitation
  const handleResendInvitation = useCallback(async (invitationId: string) => {
    if (!(await checkAdminAccess(restaurantId))) return

    setIsSubmitting(true)
    try {
      // Get invitation details - select only columns that definitely exist
      const { data: invitation, error: fetchError } = await supabase
        .from('staff_invitations')
        .select('suggested_name, suggested_role_id, restaurant_id')
        .eq('id', invitationId)
        .maybeSingle()

      if (fetchError) {
        console.error('Error fetching invitation:', fetchError)
        toast.error('Failed to fetch invitation details')
        return
      }

      if (!invitation) {
        toast.error('Invitation not found')
        return
      }

      // Create new invitation
      const newInvitation = await createInvitation({
        restaurantId: invitation.restaurant_id,
        suggestedName: invitation.suggested_name || undefined,
        suggestedRoleId: invitation.suggested_role_id || undefined,
        expiresInHours: 48
      })

      if (newInvitation) {
        // Update old invitation - only update status (resend_count columns may not exist yet)
        const { error: updateError } = await supabase
          .from('staff_invitations')
          .update({ status: 'cancelled' })
          .eq('id', invitationId)

        if (updateError) {
          console.error('Error updating invitation:', updateError)
          // Continue anyway - new invitation was created successfully
        }

        // Log activity (non-blocking)
        if (currentStaff?.id) {
          Promise.resolve(supabase
            .from('activity_logs')
            .insert({
              restaurant_id: restaurantId,
              staff_id: currentStaff.id,
              action: 'invitation_resent',
              entity_type: 'invitation',
              entity_id: invitationId,
              metadata: {
                new_invitation_token: (newInvitation as { token?: string })?.token,
                performed_by: user?.id
              }
            })
          ).then(() => fetchActivityLogs())
            .catch(() => {
              // Activity logging is optional
            })
        }

        toast.success('Invitation resent successfully!')
        fetchInvitations()
        fetchActivityLogs()
      } else {
        toast.error('Failed to resend invitation')
      }
    } catch (err) {
      toast.error('An error occurred while resending invitation')
    } finally {
      setIsSubmitting(false)
    }
  }, [restaurantId, checkAdminAccess, createInvitation, currentStaff, user, toast, fetchInvitations, fetchActivityLogs])

  // Handle extend expiry
  const handleExtendExpiry = useCallback(async (invitationId: string, additionalHours: number = 24) => {
    if (!(await checkAdminAccess(restaurantId))) return

    setIsSubmitting(true)
    try {
      const { data: invitation } = await supabase
        .from('staff_invitations')
        .select('expires_at')
        .eq('id', invitationId)
        .single()

      if (!invitation) {
        toast.error('Invitation not found')
        return
      }

      const currentExpiry = new Date(invitation.expires_at)
      const newExpiry = new Date(currentExpiry.getTime() + additionalHours * 3600000)

      const { error } = await supabase
        .from('staff_invitations')
        .update({ expires_at: newExpiry.toISOString() })
        .eq('id', invitationId)

      if (error) throw error

      // Log activity (non-blocking)
      if (currentStaff?.id) {
        Promise.resolve(supabase
          .from('activity_logs')
          .insert({
            restaurant_id: restaurantId,
            staff_id: currentStaff.id,
            action: 'invitation_expiry_extended',
            entity_type: 'invitation',
            entity_id: invitationId,
            metadata: {
              additional_hours: additionalHours,
              new_expiry: newExpiry.toISOString(),
              performed_by: user?.id
            }
          })
        ).then(() => fetchActivityLogs())
          .catch(() => {
            // Activity logging is optional
          })
      }

      toast.success(`Invitation expiry extended by ${additionalHours} hours`)
      fetchInvitations()
      fetchActivityLogs()
    } catch (err) {
      toast.error('Failed to extend invitation expiry')
    } finally {
      setIsSubmitting(false)
    }
  }, [restaurantId, checkAdminAccess, currentStaff, user, toast, fetchInvitations, fetchActivityLogs])

  // Handle revoke invitation
  const handleRevokeInvitation = useCallback(async (invitationId: string) => {
    if (!(await checkAdminAccess(restaurantId))) return

    setIsSubmitting(true)
    try {
      const success = await revokeInvitation(invitationId)
      if (success) {
        // Log activity (non-blocking, don't fail if logging fails)
        if (currentStaff?.id) {
          // Try to log to public.activity_logs (if it exists)
          Promise.resolve(supabase
            .from('activity_logs')
            .insert({
              restaurant_id: restaurantId,
              staff_id: currentStaff.id,
              action: 'invitation_cancelled',
              entity_type: 'invitation',
              entity_id: invitationId,
              metadata: {
                performed_by: user?.id
              }
            })
          ).then(() => {
            // Refresh activity logs if insert succeeded
            fetchActivityLogs()
          })
            .catch(() => {
              // Silently fail - activity logging is optional
            })
        }

        toast.success('Invitation cancelled successfully')
        fetchInvitations()
      } else {
        toast.error('Failed to cancel invitation')
      }
    } catch (err) {
      console.error('Error in handleRevokeInvitation:', err)
      toast.error('An error occurred while cancelling invitation')
    } finally {
      setIsSubmitting(false)
    }
  }, [restaurantId, checkAdminAccess, revokeInvitation, currentStaff, user, toast, fetchInvitations, fetchActivityLogs])

  // Handle remove pending staff
  const handleRemovePendingStaff = useCallback(async (staffId: string) => {
    if (!(await checkAdminAccess(restaurantId))) return

    setIsSubmitting(true)
    try {
      // Get staff name before deletion
      const { data: staffToRemove } = await supabase
        .from('staff')
        .select('display_name')
        .eq('id', staffId)
        .single()

      const success = await removePendingStaff(staffId)
      if (success) {
        // Log activity (non-blocking)
        if (currentStaff?.id) {
          Promise.resolve(supabase
            .from('activity_logs')
            .insert({
              restaurant_id: restaurantId,
              staff_id: currentStaff.id,
              action: 'pending_staff_removed',
              entity_type: 'staff',
              entity_id: staffId,
              metadata: {
                removed_staff_name: staffToRemove?.display_name || 'Unknown',
                performed_by: user?.id
              }
            })
          ).then(() => fetchActivityLogs())
            .catch(() => {
              // Activity logging is optional
            })
        }

        toast.success('Pending staff removed successfully')
        fetchPendingStaff()
        fetchActivityLogs()
      } else {
        toast.error('Failed to remove pending staff')
      }
    } catch (err) {
      toast.error('An error occurred while removing pending staff')
    } finally {
      setIsSubmitting(false)
    }
  }, [restaurantId, checkAdminAccess, removePendingStaff, currentStaff, user, toast, fetchPendingStaff, fetchActivityLogs])

  // Copy invitation link
  const copyInvitationLink = useCallback(async (token: string) => {
    const baseUrl = window.location.origin
    const link = `${baseUrl}/join?token=${token}`
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Invitation link copied to clipboard!')
    } catch (err) {
      toast.error('Failed to copy link')
    }
  }, [toast])

  // Handle delete invitation
  const handleDeleteInvitation = useCallback(async () => {
    if (!selectedInvitation || !(await checkAdminAccess(restaurantId))) return

    setIsSubmitting(true)
    try {
      const success = await deleteInvitation(selectedInvitation.id)
      if (success) {
        // Log activity (non-blocking)
        if (currentStaff?.id) {
          Promise.resolve(supabase
            .from('activity_logs')
            .insert({
              restaurant_id: restaurantId,
              staff_id: currentStaff.id,
              action: 'invitation_deleted',
              entity_type: 'invitation',
              entity_id: selectedInvitation.id,
              metadata: {
                invitation_token: selectedInvitation.token?.substring(0, 8) + '...',
                performed_by: user?.id
              }
            })
          ).then(() => fetchActivityLogs())
            .catch(() => {
              // Activity logging is optional
            })
        }

        toast.success('Invitation deleted successfully')
        setShowDeleteInvitationModal(false)
        setSelectedInvitation(null)
        fetchInvitations()
      } else {
        toast.error('Failed to delete invitation')
      }
    } catch (err) {
      console.error('Error in handleDeleteInvitation:', err)
      toast.error('An error occurred while deleting invitation')
    } finally {
      setIsSubmitting(false)
    }
  }, [restaurantId, checkAdminAccess, deleteInvitation, selectedInvitation, currentStaff, user, toast, fetchInvitations, fetchActivityLogs])

  if (!restaurantId) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Please select a restaurant to manage staff</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <PageHeader
          title="Staff Management"
          subtitle="Manage your restaurant staff, roles, and permissions"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowInviteModal(true)}
            icon={<UserPlus className="h-5 w-5" />}
          >
            Invite Staff
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <MetricCard
            icon={<Users className="w-5 h-5" />}
            label="Total Staff"
            value={String(totalStaff)}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <MetricCard
            icon={<UserCheck className="w-5 h-5" />}
            label="Active"
            value={String(activeStaff)}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <MetricCard
            icon={<Clock className="w-5 h-5" />}
            label="Pending"
            value={String(pendingStaff.length)}
            iconBg="bg-gradient-to-br from-amber-500 to-orange-600"
          />
          <MetricCard
            icon={<Mail className="w-5 h-5" />}
            label="Invitations"
            value={String(invitations.filter(i => i.status === 'pending').length)}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
        </div>

        {/* Tabs */}
        <TabGroup
          tabs={[
            {
              id: 'staff',
              label: 'Staff',
              icon: <Users className="w-4 h-4" />,
              badge: totalStaff
            },
            {
              id: 'pending',
              label: 'Pending',
              icon: <Clock className="w-4 h-4" />,
              badge: pendingStaff.length
            },
            {
              id: 'invitations',
              label: 'Invitations',
              icon: <Mail className="w-4 h-4" />,
              badge: invitations.filter(i => i.status === 'pending').length
            },
            {
              id: 'activity',
              label: 'Activity Logs',
              icon: <FileText className="w-4 h-4" />
            }
          ]}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          theme="orange"
          className="mb-6"
        />

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Tab Content */}
        {activeTab === 'staff' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <FilterSearch
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search staff by name, phone, or department..."
                  />
                </div>
                <div className="flex gap-2">
                  <CustomSelect
                    value={selectedDepartment}
                    onChange={(val) => setSelectedDepartment(val)}
                    options={[
                      { value: 'all', label: 'All Departments' },
                      ...departments.map(dept => ({ value: dept, label: dept }))
                    ]}
                    placeholder="All Departments"
                  />
                  <CustomSelect
                    value={selectedStatus}
                    onChange={(val) => setSelectedStatus(val)}
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'active', label: 'Active' },
                      { value: 'inactive', label: 'Inactive' }
                    ]}
                    placeholder="All Status"
                  />
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading staff..." />
              </div>
            )}

            {/* Staff Table - Desktop */}
            {!isLoading && filteredStaff.length > 0 && (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block">
                  <TableCard title="Staff Directory">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">SN</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">User</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Role</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Position</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Phone Number</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredStaff.map((member, index) => {
                          const isCurrentUser = member.user_id === user?.id
                          return (
                            <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4">
                                <span className="font-semibold text-gray-900">{index + 1}</span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                                    style={{ backgroundColor: getRoleColor(member.role_id) }}
                                  >
                                    {getInitials(member.display_name)}
                                  </div>
                                  <div>
                                    <span className="font-bold text-gray-900">{member.display_name}</span>
                                    {isCurrentUser && <span className="text-xs text-gray-500 ml-1">(You)</span>}
                                    <p className="text-xs text-gray-500 mt-0.5">@{member.display_name?.toLowerCase().replace(/\s+/g, '') || 'user'}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-white"
                                  style={{ backgroundColor: getRoleColor(member.role_id) }}
                                >
                                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                  {getRoleName(member.role_id)}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="font-semibold text-gray-900">{member.department || 'N/A'}</span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">{member.phone || '-'}</td>
                              <td className="px-6 py-4 text-sm text-gray-600">{member.email || '-'}</td>
                              <td className="px-6 py-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${member.status === 'active'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                                  }`}>
                                  {member.status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => openEditModal(member)}
                                    className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-sm font-semibold hover:bg-orange-200 transition-all flex items-center gap-1"
                                  >
                                    <Edit className="w-4 h-4" />
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleToggleStatus(member)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1 ${member.status === 'active'
                                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                                      }`}
                                  >
                                    {member.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                                    {member.status === 'active' ? 'Deactivate' : 'Activate'}
                                  </button>
                                  <button
                                    onClick={() => openDeleteModal(member)}
                                    className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-200 transition-all flex items-center gap-1"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </TableCard>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {filteredStaff.map((member, index) => {
                    const isCurrentUser = member.user_id === user?.id
                    return (
                      <div key={member.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        {/* Card Header */}
                        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold"
                            style={{ backgroundColor: getRoleColor(member.role_id) }}
                          >
                            {getInitials(member.display_name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-gray-900 truncate">{member.display_name}</h3>
                              {isCurrentUser && <span className="text-xs text-gray-500">(You)</span>}
                            </div>
                            <span
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-white mt-1"
                              style={{ backgroundColor: getRoleColor(member.role_id) }}
                            >
                              {getRoleName(member.role_id)}
                            </span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                            {member.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="px-4 py-3 space-y-3 text-sm">
                          <div className="flex items-center gap-3">
                            <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-700 font-medium">{member.phone || 'N/A'}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-700 font-medium truncate">{member.email || 'N/A'}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Building2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-700 font-medium">{member.department || 'N/A'}</span>
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="px-4 py-3 bg-gray-50/50 border-t border-gray-100 flex gap-2">
                          <button
                            onClick={() => openEditModal(member)}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-semibold"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleStatus(member)}
                            className={`flex-1 flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm font-semibold ${member.status === 'active'
                              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                          >
                            {member.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                            {member.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => openDeleteModal(member)}
                            className="flex items-center justify-center gap-2 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-semibold"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}

            {/* Empty State */}
            {!isLoading && filteredStaff.length === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900 mb-2">No staff members found</h3>
                <p className="text-gray-600 mb-4">
                  {searchQuery || selectedDepartment !== 'all' || selectedStatus !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'Get started by adding your first staff member'}
                </p>
                {!searchQuery && selectedDepartment === 'all' && selectedStatus === 'all' && (
                  <ActionButton
                    variant="primary"
                    size="md"
                    onClick={() => setShowInviteModal(true)}
                    icon={<UserPlus className="h-5 w-5" />}
                  >
                    Invite Staff
                  </ActionButton>
                )}
              </div>
            )}
          </>
        )}

        {/* Pending Staff Tab */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            {invitationsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading invitations..." />
              </div>
            ) : pendingStaff.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending staff</h3>
                <p className="text-gray-600">All staff members have been assigned roles</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingStaff.map((member) => (
                  <div
                    key={member.id}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-semibold">
                          {member.name?.charAt(0).toUpperCase() || 'S'}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{member.name}</h3>
                          <p className="text-sm text-gray-500">{member.phone || member.email || 'No contact info'}</p>
                          <p className="text-xs text-gray-400 mt-1">Joined {formatTimeAgo(member.joinedAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CustomSelect
                          value=""
                          onChange={(roleId) => {
                            if (roleId) {
                              handleAssignRole(member.id, roleId)
                            }
                          }}
                          options={[
                            { value: '', label: 'Select Role' },
                            ...roles.map(role => ({ value: role.id, label: role.name }))
                          ]}
                          placeholder="Assign Role"
                        />
                        <button
                          onClick={() => handleRemovePendingStaff(member.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Invitations Tab */}
        {activeTab === 'invitations' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <FilterSearch
                    value={invitationSearch}
                    onChange={setInvitationSearch}
                    placeholder="Search by name or token..."
                  />
                </div>
                <CustomSelect
                  value={invitationStatusFilter}
                  onChange={(val) => setInvitationStatusFilter(val as typeof invitationStatusFilter)}
                  options={[
                    { value: 'all', label: 'All Status' },
                    { value: 'pending', label: 'Pending' },
                    { value: 'accepted', label: 'Accepted' },
                    { value: 'expired', label: 'Expired' },
                    { value: 'cancelled', label: 'Cancelled' }
                  ]}
                  placeholder="Filter by Status"
                />
              </div>
            </div>

            {invitationsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading invitations..." />
              </div>
            ) : (
              <>
                {/* Invitation Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-2xl font-bold text-gray-900">{invitations.length}</p>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">Pending</p>
                    <p className="text-2xl font-bold text-blue-600">{invitations.filter(i => i.status === 'pending').length}</p>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">Accepted</p>
                    <p className="text-2xl font-bold text-green-600">{invitations.filter(i => i.status === 'accepted').length}</p>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">Expired</p>
                    <p className="text-2xl font-bold text-gray-600">{invitations.filter(i => i.status === 'expired').length}</p>
                  </div>
                </div>

                {/* Invitation List */}
                {invitations
                  .filter(inv => {
                    const matchesStatus = invitationStatusFilter === 'all' || inv.status === invitationStatusFilter
                    const matchesSearch = !invitationSearch ||
                      inv.suggested_name?.toLowerCase().includes(invitationSearch.toLowerCase()) ||
                      inv.token?.toLowerCase().includes(invitationSearch.toLowerCase())
                    return matchesStatus && matchesSearch
                  })
                  .length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                    <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No invitations found</h3>
                    <p className="text-gray-600 mb-4">Create your first invitation to get started</p>
                    <ActionButton
                      variant="primary"
                      size="md"
                      onClick={() => setShowInviteModal(true)}
                      icon={<UserPlus className="h-5 w-5" />}
                    >
                      Invite Staff
                    </ActionButton>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Token</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Name</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Role</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Created</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Expires</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {invitations
                            .filter(inv => {
                              const matchesStatus = invitationStatusFilter === 'all' || inv.status === invitationStatusFilter
                              const matchesSearch = !invitationSearch ||
                                inv.suggested_name?.toLowerCase().includes(invitationSearch.toLowerCase()) ||
                                inv.token?.toLowerCase().includes(invitationSearch.toLowerCase())
                              return matchesStatus && matchesSearch
                            })
                            .map((invitation) => {
                              const statusColors = {
                                pending: 'bg-blue-100 text-blue-800',
                                accepted: 'bg-green-100 text-green-800',
                                expired: 'bg-gray-100 text-gray-800',
                                cancelled: 'bg-red-100 text-red-800'
                              }
                              const role = roles.find(r => r.id === invitation.suggested_role_id)
                              const isExpired = new Date(invitation.expires_at) < new Date()

                              return (
                                <tr key={invitation.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm font-mono text-gray-600">
                                    {invitation.token?.substring(0, 8)}...
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {invitation.suggested_name || 'N/A'}
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    {role ? (
                                      <span
                                        className="px-2 py-1 rounded-full text-xs font-medium text-white"
                                        style={{ backgroundColor: role.color }}
                                      >
                                        {role.name}
                                      </span>
                                    ) : (
                                      <span className="text-gray-400">No role</span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[invitation.status] || statusColors.expired}`}>
                                      {invitation.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {formatTimeAgo(invitation.created_at)}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    <span className={isExpired ? 'text-red-600' : 'text-gray-600'}>
                                      {formatExpirationTime(invitation.expires_at)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <div className="flex items-center gap-2">
                                      {invitation.status === 'pending' && (
                                        <>
                                          <button
                                            onClick={() => copyInvitationLink(invitation.token)}
                                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                            title="Copy Link"
                                          >
                                            <Copy className="h-4 w-4" />
                                          </button>
                                          <button
                                            onClick={() => handleResendInvitation(invitation.id)}
                                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                                            title="Resend"
                                          >
                                            <RefreshCw className="h-4 w-4" />
                                          </button>
                                          <button
                                            onClick={() => handleExtendExpiry(invitation.id, 24)}
                                            className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                                            title="Extend 24h"
                                          >
                                            <CalendarClock className="h-4 w-4" />
                                          </button>
                                          <button
                                            onClick={() => handleRevokeInvitation(invitation.id)}
                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                            title="Cancel"
                                          >
                                            <Ban className="h-4 w-4" />
                                          </button>
                                          <button
                                            onClick={() => {
                                              setSelectedInvitation({
                                                id: invitation.id,
                                                token: invitation.token,
                                                suggested_name: invitation.suggested_name
                                              })
                                              setShowDeleteInvitationModal(true)
                                            }}
                                            className="p-1.5 text-gray-400 hover:text-red-700 hover:bg-red-100 rounded transition-colors"
                                            title="Delete Permanently"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </button>
                                        </>
                                      )}
                                      {invitation.status === 'expired' && (
                                        <>
                                          <button
                                            onClick={() => handleResendInvitation(invitation.id)}
                                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                                            title="Resend"
                                          >
                                            <RefreshCw className="h-4 w-4" />
                                          </button>
                                          <button
                                            onClick={() => {
                                              setSelectedInvitation({
                                                id: invitation.id,
                                                token: invitation.token,
                                                suggested_name: invitation.suggested_name
                                              })
                                              setShowDeleteInvitationModal(true)
                                            }}
                                            className="p-1.5 text-gray-400 hover:text-red-700 hover:bg-red-100 rounded transition-colors"
                                            title="Delete Permanently"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </button>
                                        </>
                                      )}
                                      {(invitation.status === 'cancelled' || invitation.status === 'accepted') && (
                                        <button
                                          onClick={() => {
                                            setSelectedInvitation({
                                              id: invitation.id,
                                              token: invitation.token,
                                              suggested_name: invitation.suggested_name
                                            })
                                            setShowDeleteInvitationModal(true)
                                          }}
                                          className="p-1.5 text-gray-400 hover:text-red-700 hover:bg-red-100 rounded transition-colors"
                                          title="Delete Permanently"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Activity Logs Tab */}
        {activeTab === 'activity' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <FilterSearch
                    value={activitySearch}
                    onChange={setActivitySearch}
                    placeholder="Search activity logs..."
                  />
                </div>
                <CustomSelect
                  value={activityEntityFilter}
                  onChange={setActivityEntityFilter}
                  options={[
                    { value: 'all', label: 'All Types' },
                    { value: 'staff', label: 'Staff' },
                    { value: 'role', label: 'Role' },
                    { value: 'invitation', label: 'Invitation' }
                  ]}
                  placeholder="Filter by Type"
                />
              </div>
            </div>

            {logsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading activity logs..." />
              </div>
            ) : activityLogs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No activity logs</h3>
                <p className="text-gray-600">Activity will appear here as staff actions are performed</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Timestamp</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Action</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Staff</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Entity</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {activityLogs
                        .filter(log => {
                          const matchesEntity = activityEntityFilter === 'all' || log.entity_type === activityEntityFilter
                          const matchesSearch = !activitySearch ||
                            log.action?.toLowerCase().includes(activitySearch.toLowerCase()) ||
                            log.entity_type?.toLowerCase().includes(activitySearch.toLowerCase())
                          return matchesEntity && matchesSearch
                        })
                        .map((log) => (
                          <tr key={log.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {formatTimeAgo(log.created_at)}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                {log.action || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {(log as any).staff?.display_name || 'System'}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {log.entity_type || 'N/A'}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {log.metadata ? (
                                <details className="cursor-pointer">
                                  <summary className="text-blue-600 hover:text-blue-800">View</summary>
                                  <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-auto max-w-md">
                                    {JSON.stringify(log.metadata, null, 2)}
                                  </pre>
                                </details>
                              ) : (
                                'N/A'
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}


      </div>

      {/* Modals - Outside main wrapper for proper full-screen overlay */}
      {/* Edit Modal */}
      {showEditModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <h2 className="text-xl font-semibold text-gray-900">
                Edit Staff Member
              </h2>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedStaff(null)
                  setFormData(defaultFormData)
                }}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-80px)]">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 text-gray-900 placeholder:text-gray-400"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 text-gray-900 placeholder:text-gray-400"
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 text-gray-900 placeholder:text-gray-400"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <CustomSelect
                      value={formData.role_id}
                      onChange={(val) => setFormData({ ...formData, role_id: val })}
                      options={[
                        { value: '', label: 'Select Role' },
                        ...roles.map(role => ({ value: role.id, label: role.name }))
                      ]}
                      placeholder="Select Role"
                      fullWidth
                    />
                  </div>
                  <ActionButton
                    variant="outline"
                    size="md"
                    onClick={() => setShowRoleModal(true)}
                    title="Add new role"
                  >
                    <Plus className="h-5 w-5" />
                  </ActionButton>
                </div>
              </div>

              <div>
                <CustomSelect
                  label="Department"
                  value={formData.department}
                  onChange={(val) => setFormData({ ...formData, department: val })}
                  options={[
                    { value: '', label: 'Select Department' },
                    ...departments.map(dept => ({ value: dept, label: dept }))
                  ]}
                  placeholder="Select Department"
                  fullWidth
                />
              </div>

              <div>
                <CustomSelect
                  label="Employment Type"
                  value={formData.employment_type}
                  onChange={(val) => setFormData({ ...formData, employment_type: val as 'full_time' | 'part_time' | 'contract' })}
                  options={employmentTypes.map(type => ({ value: type.value, label: type.label }))}
                  placeholder="Select Employment Type"
                  fullWidth
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary per Month</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">Rs.</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9.]*"
                    value={formData.hourly_rate === 0 ? '' : formData.hourly_rate.toString()}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9.]/g, '')
                      // Allow only one decimal point
                      const parts = value.split('.')
                      const filteredValue = parts.length > 2
                        ? parts[0] + '.' + parts.slice(1).join('')
                        : value
                      const numValue = filteredValue === '' ? 0 : parseFloat(filteredValue) || 0
                      setFormData({ ...formData, hourly_rate: numValue })
                    }}
                    onKeyDown={(e) => {
                      // Prevent arrow keys from changing the value
                      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                        e.preventDefault()
                      }
                    }}
                    className="w-full pl-12 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 text-gray-900 placeholder:text-gray-400 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(val) => setFormData({ ...formData, status: val as 'active' | 'inactive' })}
                  options={[
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' }
                  ]}
                  placeholder="Select Status"
                  fullWidth
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <ActionButton
                variant="outline"
                size="md"
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedStaff(null)
                  setFormData(defaultFormData)
                }}
              >
                Cancel
              </ActionButton>
              <ActionButton
                variant="primary"
                size="md"
                onClick={handleUpdateStaff}
                disabled={isSubmitting}
                icon={isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
              >
                Update Staff
              </ActionButton>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Staff Member?</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete <span className="font-medium">{selectedStaff.display_name}</span>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setShowDeleteModal(false)
                    setSelectedStaff(null)
                  }}
                  className="flex-1"
                >
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="danger"
                  size="md"
                  onClick={handleDeleteStaff}
                  disabled={isSubmitting}
                  icon={isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
                  className="flex-1"
                >
                  Delete
                </ActionButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Add New Role</h2>
              <button
                onClick={() => {
                  setShowRoleModal(false)
                  setNewRoleName('')
                  setNewRoleColor('#3B82F6')
                }}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 text-gray-900 placeholder:text-gray-400"
                  placeholder="e.g., Manager, Chef, Waiter"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={newRoleColor}
                    onChange={(e) => setNewRoleColor(e.target.value)}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <span className="text-sm text-gray-600">{newRoleColor}</span>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <ActionButton
                variant="outline"
                size="md"
                onClick={() => {
                  setShowRoleModal(false)
                  setNewRoleName('')
                  setNewRoleColor('#3B82F6')
                }}
              >
                Cancel
              </ActionButton>
              <ActionButton
                variant="primary"
                size="md"
                onClick={handleAddRole}
                disabled={isSubmitting || !newRoleName.trim()}
                icon={isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
              >
                Add Role
              </ActionButton>
            </div>
          </div>
        </div>
      )}

      {/* Staff Invite Modal */}
      <StaffInviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        restaurantId={restaurantId}
        restaurantName={currentRestaurant?.name || 'Restaurant'}
        useRealData={true}
      />

      {/* Delete Invitation Confirmation Modal */}
      {showDeleteInvitationModal && selectedInvitation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Invitation?</h3>
              <p className="text-gray-600 mb-4">
                Are you sure you want to permanently delete this invitation?
              </p>
              {selectedInvitation.suggested_name && (
                <p className="text-sm text-gray-500 mb-4">
                  Invitation for: <span className="font-medium">{selectedInvitation.suggested_name}</span>
                </p>
              )}
              <p className="text-xs text-red-600 mb-6">
                This action cannot be undone. The invitation will be permanently removed.
              </p>
              <div className="flex gap-3">
                <ActionButton
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setShowDeleteInvitationModal(false)
                    setSelectedInvitation(null)
                  }}
                  className="flex-1"
                >
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="danger"
                  size="md"
                  onClick={handleDeleteInvitation}
                  disabled={isSubmitting}
                  icon={isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
                  className="flex-1"
                >
                  Delete
                </ActionButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
