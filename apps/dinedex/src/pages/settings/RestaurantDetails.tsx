import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, CustomSelect } from '@/components/ui'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useRestaurant } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'

const RestaurantDetails = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant, refreshRestaurant } = useSupabaseAuth()
  const { updateRestaurant, uploadLogo, isLoading, error } = useRestaurant({ 
    restaurantId: currentRestaurant?.id || '' 
  })
  
  const [formData, setFormData] = useState({
    restaurantName: '',
    restaurantNumber: '',
    subDomain: '',
    email: '',
    country: 'Nepal',
    priceField: 'NPR',
    address: '',
    type: 'Restaurant',
    openingDate: '',
    facebook: '',
    instagram: '',
    tiktok: '',
    googleReview: ''
  })

  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Load data from currentRestaurant
  useEffect(() => {
    if (currentRestaurant) {
      const settings = currentRestaurant.settings as Record<string, unknown> || {}
      setFormData({
        restaurantName: currentRestaurant.name || '',
        restaurantNumber: currentRestaurant.phone || '',
        subDomain: currentRestaurant.slug || '',
        email: currentRestaurant.email || '',
        country: (settings.country as string) || 'Nepal',
        priceField: currentRestaurant.currency || 'NPR',
        address: currentRestaurant.address || '',
        type: (settings.type as string) || 'Restaurant',
        openingDate: (settings.openingDate as string) || '',
        facebook: (settings.facebook as string) || '',
        instagram: (settings.instagram as string) || '',
        tiktok: (settings.tiktok as string) || '',
        googleReview: (settings.googleReview as string) || ''
      })
      setProfileImage(currentRestaurant.logo_url || null)
    }
  }, [currentRestaurant])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Show preview immediately
      const reader = new FileReader()
      reader.onloadend = () => setProfileImage(reader.result as string)
      reader.readAsDataURL(file)

      // Upload to Supabase
      const url = await uploadLogo(file)
      if (url) {
        toast.success('Logo Updated', 'Restaurant logo has been uploaded successfully')
      } else {
        toast.error('Upload Failed', error || 'Failed to upload logo')
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const result = await updateRestaurant({
        name: formData.restaurantName,
        phone: formData.restaurantNumber,
        slug: formData.subDomain,
        email: formData.email || null,
        currency: formData.priceField,
        address: formData.address,
        settings: {
          ...(currentRestaurant?.settings as Record<string, unknown> || {}),
          country: formData.country,
          type: formData.type,
          openingDate: formData.openingDate,
          facebook: formData.facebook,
          instagram: formData.instagram,
          tiktok: formData.tiktok,
          googleReview: formData.googleReview
        }
      })

      if (result) {
        toast.success('Saved!', 'Restaurant details have been updated successfully')
        await refreshRestaurant()
      } else {
        toast.error('Error', error || 'Failed to save restaurant details')
      }
    } catch (err) {
      toast.error('Error', 'An unexpected error occurred')
    } finally {
      setIsSaving(false)
    }
  }

  const restaurantTypes = ['FastFood', 'Resort', 'Hotel', 'Bakery', 'Cloud Kitchen', 'Bar', 'Cafe', 'Restaurant']

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Restaurant Details"
          subtitle="Manage your restaurant's basic information and settings"
          backLink="/dinedex/settings"
        >
          <div className="flex gap-3">
            <ActionButton 
              variant="primary" 
              size="md" 
              onClick={handleSubmit} 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
            >
              Save Changes
            </ActionButton>
          </div>
        </PageHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Image */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Profile Image</h2>
            <p className="text-sm text-gray-500 mb-4">Upload your restaurant's logo or image.</p>
            
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl border-2 border-dashed border-orange-300 flex items-center justify-center overflow-hidden">
                {profileImage ? (
                  <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-10 h-10 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <div className="flex gap-3">
                <label className="cursor-pointer inline-flex items-center justify-center font-semibold rounded-xl px-3 py-1.5 text-xs min-h-[32px] gap-1.5 bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200">
                  Upload
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <ActionButton variant="outline" size="sm" onClick={() => setProfileImage(null)}>Reset</ActionButton>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Basic Information</h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Restaurant Name *</label>
                <input type="text" name="restaurantName" value={formData.restaurantName} onChange={handleInputChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                <input type="tel" name="restaurantNumber" value={formData.restaurantNumber} onChange={handleInputChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sub Domain *</label>
                <div className="flex items-center gap-2">
                  <input type="text" name="subDomain" value={formData.subDomain} onChange={handleInputChange} required className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" />
                  <span className="text-gray-500 font-medium">.restro.link</span>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="restaurant@email.com" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Address *</label>
                <textarea name="address" value={formData.address} onChange={handleInputChange} required rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all resize-none" />
              </div>
            </div>
          </div>

          {/* Restaurant Type */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Restaurant Type</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {restaurantTypes.map((type) => (
                <button key={type} type="button" onClick={() => setFormData(prev => ({ ...prev, type }))} className={`px-4 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${formData.type === type ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}>
                  {type}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Opening Date *</label>
              <input type="date" name="openingDate" value={formData.openingDate} onChange={handleInputChange} required className="w-full max-w-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" />
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Social Links</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { name: 'facebook', label: 'Facebook', icon: 'facebook' },
                { name: 'instagram', label: 'Instagram', icon: 'instagram' },
                { name: 'tiktok', label: 'TikTok', icon: 'tiktok' },
                { name: 'googleReview', label: 'Google Review', icon: 'google' }
              ].map((social) => (
                <div key={social.name}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{social.label}</label>
                  <input type="url" name={social.name} value={(formData as any)[social.name]} onChange={handleInputChange} placeholder={`Enter ${social.label} URL`} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" />
                </div>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-2xl border-2 border-red-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-red-600">Danger Zone</h2>
                <p className="text-sm text-gray-500">Irreversible actions. Proceed with caution.</p>
              </div>
            </div>
            <div className="space-y-2">
              {['Delete All Orders', 'Delete All Menu Items', 'Reset All Settings'].map((action) => (
                <button key={action} type="button" className="w-full px-4 py-3 bg-red-50 border border-red-200 text-red-600 rounded-xl font-semibold text-sm hover:bg-red-100 transition-all text-left">
                  {action}
                </button>
              ))}
              <button type="button" className="w-full px-4 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all text-left">
                Delete Restaurant Account
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <ActionButton variant="outline" size="lg" onClick={() => navigate('/dinedex/settings')}>Cancel</ActionButton>
            <ActionButton variant="primary" size="lg" onClick={handleSubmit}>Save Changes</ActionButton>
          </div>
        </form>
      </div>

    </div>
  )
}

export default RestaurantDetails
