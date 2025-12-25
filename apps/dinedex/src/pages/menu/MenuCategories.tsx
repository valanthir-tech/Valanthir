import { useState, useMemo, useRef } from 'react'
import { PageHeader, StatsCard, ActionButton, EmptyState, Switch, Loader } from '@/components/ui'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useMenu } from '@/hooks/api'
import { supabase } from '@/lib/supabase'
import type { MenuCategory, MenuCategoryInsert, MenuCategoryUpdate } from '@/lib/database.types'

// Form data type
interface CategoryFormData {
  name: string
  description: string
  color: string
  is_active: boolean
  image_url: string
}

// Placeholder image SVG component
const ImagePlaceholder = () => (
  <svg className="w-full h-full text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const FolderIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
)

const MenuCategories = () => {
  // Get restaurant context
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  const toast = useToast()
  
  const { 
    menuCategories: contextCategories,
    menuItems: contextMenuItems,
    isLoading: contextLoading,
    refreshMenu
  } = useRestaurantData()
  
  // Use menu hook for category CRUD
  const { 
    categories: hookCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchCategories,
    isLoading: menuLoading,
    error: menuError
  } = useMenu({ 
    restaurantId,
    autoFetch: true
  })

  const isLoading = contextLoading || menuLoading
  const categories = contextCategories || hookCategories || []
  const menuItems = contextMenuItems || []

  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null)
  const [formData, setFormData] = useState<CategoryFormData>({ 
    name: '', 
    description: '', 
    color: 'orange', 
    is_active: true,
    image_url: '' 
  })
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const colorOptions = [
    { value: 'orange', gradient: 'from-orange-500 to-red-600' },
    { value: 'red', gradient: 'from-red-500 to-rose-600' },
    { value: 'blue', gradient: 'from-blue-500 to-indigo-600' },
    { value: 'green', gradient: 'from-green-500 to-emerald-600' },
    { value: 'yellow', gradient: 'from-yellow-500 to-amber-600' },
    { value: 'purple', gradient: 'from-purple-500 to-pink-600' },
    { value: 'pink', gradient: 'from-pink-500 to-rose-600' },
    { value: 'gray', gradient: 'from-gray-500 to-gray-600' },
  ]

  const getColorGradient = (color: string | null) => {
    const option = colorOptions.find(c => c.value === color)
    return option?.gradient || 'from-gray-500 to-gray-600'
  }

  // Count items per category
  const getItemCount = (categoryId: string): number => {
    return menuItems.filter(item => item.category_id === categoryId).length
  }

  const resetForm = () => {
    setFormData({ name: '', description: '', color: 'orange', is_active: true, image_url: '' })
    setEditingCategory(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const openAddModal = () => { 
    resetForm()
    setShowModal(true) 
  }
  
  const openEditModal = (category: MenuCategory) => {
    setEditingCategory(category)
    setFormData({ 
      name: category.name, 
      description: category.description || '', 
      color: category.color || 'orange', 
      is_active: category.is_active,
      image_url: category.image_url || '' 
    })
    setImagePreview(category.image_url || null)
    setShowModal(true)
  }

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.warning('Invalid File', 'Please upload an image file (JPG, PNG, etc.)')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.warning('File Too Large', 'Please upload an image smaller than 5MB')
      return
    }

    setIsUploadingImage(true)
    try {
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)

      // Upload to Supabase storage
      const fileExt = file.name.split('.').pop()
      const fileName = editingCategory 
        ? `${restaurantId}/menu-categories/${editingCategory.id}.${fileExt}`
        : `${restaurantId}/menu-categories/temp_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('restaurant-assets')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        toast.error('Upload Failed', 'Failed to upload image. Please try again.')
        return
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('restaurant-assets')
        .getPublicUrl(fileName)

      setFormData({ ...formData, image_url: publicUrl })
      toast.success('Image Uploaded', 'Image uploaded successfully')
    } catch (err) {
      console.error('Upload error:', err)
      toast.error('Upload Failed', 'An error occurred while uploading the image')
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleRemoveImage = () => {
    setFormData({ ...formData, image_url: '' })
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    if (!formData.name) {
      toast.warning('Validation Error', 'Please enter category name')
      return
    }
    
    setIsSaving(true)
    try {
      if (editingCategory) {
        const updates: MenuCategoryUpdate = {
          name: formData.name,
          description: formData.description || null,
          color: formData.color,
          is_active: formData.is_active,
          image_url: formData.image_url || null
        }
        const result = await updateCategory(editingCategory.id, updates)
        if (result) {
          await refreshMenu?.()
          setShowModal(false)
          resetForm()
          toast.success('Category Updated', `${formData.name} has been updated`)
        } else {
          toast.error('Update Failed', menuError || 'Failed to update category')
        }
      } else {
        const newCategoryData: Omit<MenuCategoryInsert, 'restaurant_id'> = {
          name: formData.name,
          description: formData.description || null,
          color: formData.color,
          is_active: formData.is_active,
          image_url: formData.image_url || null
        }
        console.log('Creating category with restaurant:', restaurantId, newCategoryData)
        const result = await createCategory(newCategoryData)
        if (result) {
          await refreshMenu?.()
          setShowModal(false)
          resetForm()
          toast.success('Category Created', `${formData.name} has been added`)
        } else {
          console.error('Category creation failed. Error:', menuError)
          toast.error('Create Failed', menuError || 'Failed to create category')
        }
      }
    } catch (error) {
      console.error('Save error:', error)
      toast.error('Error', 'An error occurred while saving')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const itemCount = getItemCount(id)
    if (itemCount > 0) {
      toast.warning('Cannot Delete', `Category has ${itemCount} items. Move or delete items first.`)
      return
    }
    
    if (confirm('Are you sure you want to delete this category?')) {
      const success = await deleteCategory(id)
      if (success) {
        await refreshMenu?.()
        toast.success('Category Deleted', 'Category has been removed')
      } else {
        toast.error('Delete Failed', menuError || 'Failed to delete category')
      }
    }
  }

  const handleToggleActive = async (category: MenuCategory) => {
    const updates: MenuCategoryUpdate = { is_active: !category.is_active }
    const result = await updateCategory(category.id, updates)
    if (result) {
      await refreshMenu?.()
      toast.success('Status Updated', `${category.name} is now ${!category.is_active ? 'active' : 'inactive'}`)
    } else {
      toast.error('Update Failed', menuError || 'Failed to update category')
    }
  }

  // Stats
  const stats = useMemo(() => ({
    total: categories.length,
    active: categories.filter(c => c.is_active).length,
    totalItems: menuItems.length
  }), [categories, menuItems])

  // Loading state
  if (isLoading && categories.length === 0) {
    return (
      <Loader fullScreen text="Loading categories..." size="lg" />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Menu Categories" subtitle="Organize your menu items into categories">
          <ActionButton variant="primary" size="md" onClick={openAddModal} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
            Add Category
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>} label="Categories" value={stats.total} iconBg="bg-gradient-to-br from-orange-500 to-red-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Active" value={stats.active} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>} label="Items" value={stats.totalItems} iconBg="bg-gradient-to-br from-blue-500 to-indigo-600" />
        </div>

        {/* Categories Grid */}
        {categories.length === 0 ? (
          <EmptyState 
            icon={<FolderIcon className="w-full h-full" />} 
            title="No Categories" 
            description="Create categories to organize your menu items." 
            actionLabel="Add Category" 
            onAction={openAddModal} 
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => {
              const itemCount = getItemCount(category.id)
              return (
                <div key={category.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all overflow-hidden">
                  {/* Category Image */}
                  <div className="relative h-32 bg-gradient-to-br from-gray-100 to-gray-50 overflow-hidden">
                    {category.image_url ? (
                      <img 
                        src={category.image_url} 
                        alt={category.name} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                          e.currentTarget.nextElementSibling?.classList.remove('hidden')
                        }}
                      />
                    ) : null}
                    <div className={`absolute inset-0 flex items-center justify-center ${category.image_url ? 'hidden' : ''}`}>
                      <div className="w-16 h-16 p-3 rounded-xl bg-white/80 shadow-sm">
                        <ImagePlaceholder />
                      </div>
                    </div>
                    {/* Gradient overlay with status badge */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                    <span className={`absolute top-2 right-2 px-2.5 py-1 rounded-full text-xs font-medium ${category.is_active ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                      {category.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {/* Header */}
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{category.name}</h3>
                        <p className="text-sm text-gray-500">{itemCount} items</p>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-3">
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {category.description || 'No description'}
                    </p>

                    {/* Toggle */}
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-gray-600">Show in menu</span>
                      <Switch
                        checked={category.is_active}
                        onChange={() => handleToggleActive(category)}
                        size="md"
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <ActionButton variant="primary" size="sm" fullWidth onClick={() => openEditModal(category)}>Edit</ActionButton>
                      <ActionButton 
                        variant="outline" 
                        size="sm" 
                        fullWidth 
                        onClick={() => handleDelete(category.id)} 
                        className={itemCount > 0 ? 'opacity-50 cursor-not-allowed' : ''}
                      >
                        Delete
                      </ActionButton>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
                <button onClick={() => { setShowModal(false); resetForm() }} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                    placeholder="e.g., Appetizers" 
                    className="w-full px-4 py-3 bg-white text-gray-900 placeholder:text-gray-400 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea 
                    value={formData.description} 
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                    placeholder="Brief description..." 
                    rows={2} 
                    className="w-full px-4 py-3 bg-white text-gray-900 placeholder:text-gray-400 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all resize-none" 
                  />
                </div>

                {/* Category Image Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category Image</label>
                  <div className="space-y-3">
                    {/* Image Preview */}
                    {(imagePreview || formData.image_url) && (
                      <div className="relative w-full h-48 bg-gray-100 rounded-xl overflow-hidden border-2 border-gray-200">
                        <img 
                          src={imagePreview || formData.image_url || ''} 
                          alt="Category preview" 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    
                    {/* Upload Button */}
                    <label className="cursor-pointer w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-orange-400 hover:bg-orange-50 transition-all bg-white">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={isUploadingImage}
                      />
                      {isUploadingImage ? (
                        <>
                          <Loader size="sm" className="mr-2" />
                          <span className="text-sm font-medium text-gray-700">Uploading...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span className="text-sm font-semibold text-gray-900">
                            {imagePreview || formData.image_url ? 'Change Image' : 'Upload Image'}
                          </span>
                        </>
                      )}
                    </label>

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 border-t border-gray-200"></div>
                      <span className="text-xs text-gray-400 font-medium">OR</span>
                      <div className="flex-1 border-t border-gray-200"></div>
                    </div>

                    {/* URL Input */}
                    <div>
                      <input
                        type="url"
                        value={formData.image_url || ''}
                        onChange={(e) => {
                          setFormData({ ...formData, image_url: e.target.value })
                          // Update preview if URL is valid
                          if (e.target.value) {
                            setImagePreview(e.target.value)
                          } else {
                            setImagePreview(null)
                          }
                        }}
                        placeholder="Paste image URL (e.g., https://example.com/image.jpg)"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-gray-900 placeholder:text-gray-400"
                      />
                    </div>

                    <p className="text-xs text-gray-500">Upload an image file or paste an image URL. Recommended: Square image, max 5MB (JPG, PNG).</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Color</label>
                  <div className="grid grid-cols-4 gap-2">
                    {colorOptions.map((color) => (
                      <button 
                        key={color.value} 
                        type="button"
                        onClick={() => setFormData({ ...formData, color: color.value })} 
                        className={`h-12 rounded-xl bg-gradient-to-br ${color.gradient} transition-all ${formData.color === color.value ? 'ring-4 ring-offset-2 ring-orange-300 scale-105' : ''}`} 
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-gray-900">Active Status</p>
                    <p className="text-xs text-gray-500">Show in menu</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, is_active: !formData.is_active })} 
                    className="relative"
                  >
                    <div className={`w-14 h-8 rounded-full transition-colors ${formData.is_active ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform shadow ${formData.is_active ? 'translate-x-6' : ''}`}></div>
                  </button>
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleSave}
                  disabled={isSaving}
                  icon={isSaving ? (
                    <Loader size="sm" color="white" />
                  ) : undefined}
                >
                  {isSaving ? 'Saving...' : (editingCategory ? 'Update' : 'Save')} Category
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => { setShowModal(false); resetForm() }} disabled={isSaving}>
                  Cancel
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MenuCategories
