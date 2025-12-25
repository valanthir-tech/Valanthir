import { useState, useEffect } from 'react'
import { Copy, Check, Loader2, DollarSign } from 'lucide-react'
import { useStaffInvitations, useStaff } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'
import { CustomSelect, ActionButton } from '@/components/ui'

interface StaffInviteModalProps {
  isOpen: boolean
  onClose: () => void
  restaurantId: string
  restaurantName: string
  useRealData?: boolean
}

const departments = ['Kitchen', 'Service', 'Bar', 'Management', 'Cleaning', 'Security']
const employmentTypes = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' }
]

export default function StaffInviteModal({
  isOpen,
  onClose,
  restaurantId,
  restaurantName,
  useRealData = true
}: StaffInviteModalProps) {
  const toast = useToast()
  const { createInvitation } = useStaffInvitations(restaurantId)
  const { roles, fetchRoles } = useStaff({ restaurantId })
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    role_id: '',
    department: '',
    employment_type: 'full_time' as 'full_time' | 'part_time' | 'contract',
    hourly_rate: ''
  })
  
  // Fetch roles when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchRoles()
    }
  }, [isOpen, fetchRoles])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [generatedLink, setGeneratedLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Please enter staff name')
      return
    }

    // Enforce required role and department when using real data
    if (useRealData && !formData.role_id) {
      toast.error('Please select a role for this staff member')
      return
    }

    if (useRealData && !formData.department) {
      toast.error('Please select a department for this staff member')
      return
    }

    setIsSubmitting(true)
    
    try {
      if (useRealData) {
        const result = await createInvitation({
          restaurantId,
          suggestedName: formData.name,
          suggestedRoleId: formData.role_id || undefined,
          suggestedDepartment: formData.department || undefined,
          suggestedEmploymentType: formData.employment_type || undefined,
          suggestedHourlyRate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : undefined
        })
        
        if (result?.data?.token) {
          const origin = window.location.origin
          const selectedRole = roles.find(role => role.id === formData.role_id)
          const roleParam = selectedRole ? `&role=${encodeURIComponent(selectedRole.name)}` : ''
          const restaurantParam = `&r=${encodeURIComponent(restaurantName)}`
          const inviteUrl = `${origin}/dinedex/join?token=${result.data.token}${restaurantParam}${roleParam}`
          setGeneratedLink(inviteUrl)
          toast.success('Invitation created successfully!')
        }
      } else {
        // Demo mode
        const demoToken = Math.random().toString(36).substring(2, 15)
        const origin = window.location.origin
        const demoUrl = `${origin}/dinedex/join?token=${demoToken}&r=${encodeURIComponent(restaurantName)}`
        setGeneratedLink(demoUrl)
        toast.success('Demo invitation link generated!')
      }
    } catch (error) {
      console.error('Error creating invitation:', error)
      toast.error('Failed to create invitation')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyLink = async () => {
    if (generatedLink) {
      await navigator.clipboard.writeText(generatedLink)
      setCopied(true)
      toast.success('Link copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleClose = () => {
    setFormData({ 
      name: '', 
      phone: '', 
      email: '', 
      role_id: '',
      department: '',
      employment_type: 'full_time',
      hourly_rate: ''
    })
    setGeneratedLink(null)
    setCopied(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 safe-area-inset">
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md mx-auto my-auto max-h-[calc(100vh-1rem)] sm:max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-3 sm:p-4 md:p-5 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Invite Staff</h2>
          <button 
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-4 md:p-5 overflow-y-auto flex-1">
          {generatedLink ? (
            // Success State - Show generated link
            <div className="space-y-3 sm:space-y-4">
              <div className="p-3 sm:p-4 bg-green-50 rounded-lg sm:rounded-xl border border-green-200">
                <p className="text-sm sm:text-base text-green-800 font-semibold mb-1.5">
                  ✓ Invitation link generated!
                </p>
                <p className="text-xs sm:text-sm text-green-600">
                  Share this link with {formData.name} to join your team.
                </p>
              </div>
              
              <div className="relative">
                <input
                  type="text"
                  value={generatedLink}
                  readOnly
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 pr-20 sm:pr-24 bg-gray-50 border border-gray-200 rounded-lg sm:rounded-xl text-xs sm:text-sm text-gray-600 truncate"
                />
                <button
                  onClick={handleCopyLink}
                  disabled={isSubmitting}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all disabled:opacity-50 ${
                    copied 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                  }`}
                >
                  {copied ? (
                    <span className="flex items-center gap-1">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Copied</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Copy className="h-3 w-3 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Copy</span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          ) : (
            // Form State
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  Staff Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter staff name"
                  disabled={isSubmitting}
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 disabled:opacity-50"
                  required
                />
              </div>

              {/* Role Selection - REQUIRED for real invitations */}
              <div>
                <CustomSelect
                  label="Role *"
                  value={formData.role_id}
                  onChange={(val) => setFormData({ ...formData, role_id: val })}
                  options={[
                    ...roles.map(role => ({ value: role.id, label: role.name }))
                  ]}
                  placeholder="Select Role"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>

              {/* Department - REQUIRED for real invitations */}
              <div>
                <CustomSelect
                  label="Department *"
                  value={formData.department}
                  onChange={(val) => setFormData({ ...formData, department: val })}
                  options={[
                    { value: '', label: 'Select Department' },
                    ...departments.map(dept => ({ value: dept, label: dept }))
                  ]}
                  placeholder="Select Department"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>

              {/* Employment Type */}
              <div>
                <CustomSelect
                  label="Employment Type (Optional)"
                  value={formData.employment_type}
                  onChange={(val) => setFormData({ ...formData, employment_type: val as 'full_time' | 'part_time' | 'contract' })}
                  options={employmentTypes.map(type => ({ value: type.value, label: type.label }))}
                  placeholder="Select Employment Type"
                  fullWidth
                  className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
                />
              </div>

              {/* Salary per Month */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  Salary per Month (Optional)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm sm:text-base">Rs.</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9.]*"
                    value={formData.hourly_rate}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9.]/g, '')
                      // Allow only one decimal point
                      const parts = value.split('.')
                      const filteredValue = parts.length > 2 
                        ? parts[0] + '.' + parts.slice(1).join('')
                        : value
                      setFormData({ ...formData, hourly_rate: filteredValue })
                    }}
                    onKeyDown={(e) => {
                      // Prevent arrow keys from changing the value
                      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                        e.preventDefault()
                      }
                    }}
                    placeholder="0.00"
                    disabled={isSubmitting}
                    className="w-full pl-12 sm:pl-14 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 disabled:opacity-50 text-gray-900 placeholder:text-gray-400 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]"
                  />
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {generatedLink ? (
          <div className="p-3 sm:p-4 md:p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-2 sm:gap-3 flex-shrink-0">
            <ActionButton 
              variant="primary" 
              size="md" 
              fullWidth
              onClick={() => {
                setGeneratedLink(null)
                setFormData({ 
                  name: '', 
                  phone: '', 
                  email: '', 
                  role_id: '',
                  department: '',
                  employment_type: 'full_time',
                  hourly_rate: ''
                })
              }}
            >
              Create Another Invitation
            </ActionButton>
            <ActionButton 
              variant="outline" 
              size="md" 
              fullWidth
              className="sm:w-auto"
              onClick={handleClose}
            >
              Close
            </ActionButton>
          </div>
        ) : (
          <div className="p-3 sm:p-4 md:p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-2 sm:gap-3 flex-shrink-0">
            <ActionButton 
              variant="primary" 
              size="md" 
              fullWidth
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.name.trim()}
            >
              {isSubmitting ? 'Creating...' : 'Create Invitation'}
            </ActionButton>
            <ActionButton 
              variant="outline" 
              size="md" 
              fullWidth
              className="sm:w-auto"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  )
}
