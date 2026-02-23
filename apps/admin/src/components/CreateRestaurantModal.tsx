import { useState } from 'react'
import { X, Store, Phone, MapPin, Calendar } from 'lucide-react'
import { useCreateRestaurant, CreateRestaurantData } from '@/hooks/api/useCreateRestaurant'
import { useToast } from '@/contexts/ToastContext'

interface CreateRestaurantModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
  isSuperAdmin?: boolean
  targetUserId?: string // For super admin to create on behalf of another user
}

const RESTAURANT_TYPES = ['Restaurant', 'FastFood', 'Cafe', 'Bar', 'Hotel', 'Resort', 'Bakery', 'Cloud Kitchen']

const CreateRestaurantModal = ({ 
  isOpen, 
  onClose, 
  onSuccess,
  isSuperAdmin = false,
  targetUserId 
}: CreateRestaurantModalProps) => {
  const toast = useToast()
  const { createRestaurant, isLoading } = useCreateRestaurant()

  const [formData, setFormData] = useState<CreateRestaurantData>({
    name: '',
    type: 'Restaurant',
    address: '',
    phone: '',
    openingDate: new Date().toISOString().split('T')[0],
    ownerId: targetUserId
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleTypeSelect = (type: string) => {
    setFormData(prev => ({ ...prev, type }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      toast.error('Missing Information', 'Please fill in all required fields')
      return
    }

    try {
      const result = await createRestaurant(formData)

      if (result) {
        toast.success('Success', `${formData.name} has been created successfully!`)
        onSuccess?.()
        onClose()
        
        // Reset form
        setFormData({
          name: '',
          type: 'Restaurant',
          address: '',
          phone: '',
          openingDate: new Date().toISOString().split('T')[0],
          ownerId: targetUserId
        })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create restaurant'
      toast.error('Error', message)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 md:p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 p-4 md:p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-14 md:h-14 bg-white/20 backdrop-blur-sm rounded-xl md:rounded-2xl flex items-center justify-center">
                <Store className="w-5 h-5 md:w-7 md:h-7" />
              </div>
              <div>
                <h2 className="text-lg md:text-2xl font-bold">Create New Restaurant</h2>
                <p className="text-white/80 text-xs md:text-sm mt-0.5 md:mt-1">
                  {isSuperAdmin ? 'Add a new restaurant to the platform' : 'Add a new location to your business'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all disabled:opacity-50"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-5 md:space-y-6">
          {/* Basic Information */}
          <div className="space-y-3 md:space-y-4">
            <h3 className="text-base md:text-lg font-bold text-gray-900">Basic Information</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Store className="w-4 h-4 inline mr-2" />
                Restaurant Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Spice Garden"
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+977 9800000000"
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Location</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Address *
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Street address, City"
                rows={2}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all resize-none disabled:opacity-50"
              />
            </div>
          </div>

          {/* Restaurant Type */}
          <div className="space-y-3 md:space-y-4">
            <h3 className="text-base md:text-lg font-bold text-gray-900">Restaurant Type</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 md:gap-3">
              {RESTAURANT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeSelect(type)}
                  disabled={isLoading}
                  className={`px-3 md:px-4 py-2.5 md:py-3 rounded-lg md:rounded-xl font-semibold text-xs md:text-sm transition-all disabled:opacity-50 min-h-[44px] ${
                    formData.type === type
                      ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Opening Date */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Opening Date</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Opening Date *
              </label>
              <input
                type="date"
                name="openingDate"
                value={formData.openingDate}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-all disabled:opacity-50 min-h-[48px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px]"
            >
              {isLoading ? 'Creating...' : 'Create Restaurant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateRestaurantModal
