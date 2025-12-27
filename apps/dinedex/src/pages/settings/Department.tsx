import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, StatsCard, EmptyState, Modal, Button, Badge } from '@/components/ui'
import { FilterBar, FilterSearch } from '@/components/ui/FilterBar'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useDepartments } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'
import { Department } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'

interface DepartmentUI extends Department {
  color: string
}

const DepartmentPage = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { 
    departments: rawDepartments, 
    isLoading, 
    createDepartment, 
    updateDepartment, 
    deleteDepartment 
  } = useDepartments({ restaurantId: currentRestaurant?.id || '' })
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingDepartment, setDeletingDepartment] = useState<DepartmentUI | null>(null)
  const [deleteWarnings, setDeleteWarnings] = useState<{ staffCount: number; printerCount: number } | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<DepartmentUI | null>(null)
  const [newDepartment, setNewDepartment] = useState({ name: '', description: '' })

  // Color palette for departments
  const colorOptions = [
    'from-orange-500 to-red-600',
    'from-blue-500 to-indigo-600',
    'from-purple-500 to-pink-600',
    'from-yellow-500 to-amber-600',
    'from-green-500 to-emerald-600',
    'from-cyan-500 to-teal-600'
  ]

  // Add colors to departments for display
  const departments: DepartmentUI[] = rawDepartments.map((dept, index) => ({
    ...dept,
    color: colorOptions[index % colorOptions.length]
  }))

  const handleAddDepartment = async () => {
    if (newDepartment.name.trim()) {
      const result = await createDepartment({
        name: newDepartment.name,
        description: newDepartment.description || undefined
      })
      
      if (result) {
        toast.success('Department Added', `${newDepartment.name} has been created successfully`)
        setNewDepartment({ name: '', description: '' })
        setShowAddModal(false)
      } else {
        toast.error('Error', 'Failed to create department')
      }
    }
  }

  const handleEditDepartment = async () => {
    if (editingDepartment) {
      const result = await updateDepartment(editingDepartment.id, {
        name: editingDepartment.name,
        description: editingDepartment.description
      })
      
      if (result) {
        toast.success('Department Updated', 'Department has been updated successfully')
        setShowEditModal(false)
        setEditingDepartment(null)
      } else {
        toast.error('Error', 'Failed to update department')
      }
    }
  }

  const handleDeleteClick = async (department: DepartmentUI) => {
    setDeletingDepartment(department)
    setDeleteError(null)
    setDeleteWarnings(null)
    
    // Pre-fetch warnings about dependencies
    try {
      // Check staff assignments
      const { count: staffCount } = await supabase
        .from('staff')
        .select('id', { count: 'exact', head: true })
        .eq('department_id', department.id)
      
      // Check printer configurations
      const { count: printerCount } = await supabase
        .from('printer_configurations')
        .select('id', { count: 'exact', head: true })
        .eq('department_id', department.id)
      
      setDeleteWarnings({
        staffCount: staffCount || 0,
        printerCount: printerCount || 0
      })
    } catch (err) {
      // If we can't fetch warnings, continue anyway
      console.warn('Failed to fetch deletion warnings:', err)
    }
    
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingDepartment) return

    setIsDeleting(true)
    setDeleteError(null)

    try {
      const result = await deleteDepartment(deletingDepartment.id)
      
      if (result && typeof result === 'object') {
        if (result.success) {
          // Show warnings if any
          if (result.warnings) {
            const warnings: string[] = []
            if (result.warnings.staffCount > 0) {
              warnings.push(`${result.warnings.staffCount} staff member(s) were unassigned`)
            }
            if (result.warnings.printerCount > 0) {
              warnings.push(`${result.warnings.printerCount} printer configuration(s) were unlinked`)
            }
            
            if (warnings.length > 0) {
              toast.success('Department Deleted', `Department removed. ${warnings.join(', ')}.`)
            } else {
              toast.success('Department Deleted', 'Department has been removed')
            }
          } else {
            toast.success('Department Deleted', 'Department has been removed')
          }
          
          setShowDeleteModal(false)
          setDeletingDepartment(null)
          setDeleteWarnings(null)
        } else {
          // Show error from validation
          setDeleteError(result.error || 'Failed to delete department')
        }
      } else if (result === true) {
        // Legacy return type (shouldn't happen with new code, but handle it)
        toast.success('Department Deleted', 'Department has been removed')
        setShowDeleteModal(false)
        setDeletingDepartment(null)
      } else {
        setDeleteError('Failed to delete department')
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete department'
      setDeleteError(message)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    if (!isDeleting) {
      setShowDeleteModal(false)
      setDeletingDepartment(null)
      setDeleteError(null)
      setDeleteWarnings(null)
    }
  }

  const openEditModal = (department: DepartmentUI) => {
    setEditingDepartment({ ...department })
    setShowEditModal(true)
  }

  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (dept.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Stats - departments don't have employeeCount in DB, so we'll show active count
  const activeDepartments = departments.filter(d => d.is_active).length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Departments"
          subtitle="Manage restaurant departments and teams"
          backLink="/dinedex/settings"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowAddModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Add Department
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
            label="Total Departments"
            value={isLoading ? '...' : departments.length}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Active"
            value={isLoading ? '...' : activeDepartments}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
            label="Inactive"
            value={isLoading ? '...' : departments.length - activeDepartments}
            iconBg="bg-gradient-to-br from-gray-500 to-gray-600"
          />
        </div>

        {/* Search */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search departments..."
            className="w-full md:w-64"
          />
        </FilterBar>

        {/* Departments Grid */}
        {filteredDepartments.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
            title="No Departments Found"
            description="No departments match your search. Try a different query or add a new department."
            actionLabel="Add Department"
            onAction={() => setShowAddModal(true)}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDepartments.map((department) => (
              <div
                key={department.id}
                className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all ${!department.is_active ? 'opacity-60' : ''}`}
              >
                {/* Header with gradient */}
                <div className={`h-20 bg-gradient-to-br ${department.color} p-4 flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <span className="text-xl font-bold text-white">
                        {department.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">{department.name}</h3>
                      <p className="text-white/80 text-sm">{department.is_active ? 'Active' : 'Inactive'}</p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-4">{department.description || 'No description'}</p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Created {new Date(department.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(department)}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(department)}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Department Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Add New Department</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newDepartment.name}
                    onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                    placeholder="e.g., Kitchen, Bar, Service"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newDepartment.description}
                    onChange={(e) => setNewDepartment({ ...newDepartment, description: e.target.value })}
                    placeholder="Brief description of the department"
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none transition-all"
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="outline" size="lg" fullWidth onClick={() => setShowAddModal(false)}>
                  Cancel
                </ActionButton>
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleAddDepartment}
                >
                  Add Department
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Edit Department Modal */}
        {showEditModal && editingDepartment && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Edit Department</h2>
                <button
                  onClick={() => { setShowEditModal(false); setEditingDepartment(null); }}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editingDepartment.name}
                    onChange={(e) => setEditingDepartment({ ...editingDepartment, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={editingDepartment.description || ''}
                    onChange={(e) => setEditingDepartment({ ...editingDepartment, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none transition-all"
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="outline" size="lg" fullWidth onClick={() => { setShowEditModal(false); setEditingDepartment(null); }}>
                  Cancel
                </ActionButton>
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleEditDepartment}>
                  Save Changes
                </ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Delete Department Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={handleDeleteCancel}
          title="Delete Department"
          subtitle={deletingDepartment ? `Are you sure you want to delete "${deletingDepartment.name}"?` : ''}
          size="md"
          closeOnBackdropClick={!isDeleting}
          closeOnEscape={!isDeleting}
        >
          <div className="space-y-4">
            {/* Error Message */}
            {deleteError && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
                <p className="text-sm font-semibold text-red-800 mb-1">
                  Cannot Delete Department
                </p>
                <p className="text-sm text-red-700">
                  {deleteError}
                </p>
              </div>
            )}

            {/* Warning Messages */}
            {!deleteError && deletingDepartment && (
              <>
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-yellow-800 mb-2">
                    This action cannot be undone
                  </p>
                  <p className="text-sm text-yellow-700">
                    Deleting this department will permanently remove it from your system.
                  </p>
                </div>

                {/* Check for dependencies and show warnings */}
                {deleteWarnings && (
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
                    <p className="text-sm font-semibold text-blue-800 mb-2">
                      Note
                    </p>
                    <ul className="text-sm text-blue-700 space-y-1">
                      {deleteWarnings.staffCount > 0 && (
                        <li>• {deleteWarnings.staffCount} staff member(s) will be unassigned from this department</li>
                      )}
                      {deleteWarnings.printerCount > 0 && (
                        <li>• {deleteWarnings.printerCount} printer configuration(s) will be unlinked from this department</li>
                      )}
                    </ul>
                  </div>
                )}
              </>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                size="lg"
                fullWidth
                onClick={handleDeleteCancel}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="lg"
                fullWidth
                onClick={handleDeleteConfirm}
                disabled={isDeleting || !!deleteError}
                isLoading={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Department'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default DepartmentPage
