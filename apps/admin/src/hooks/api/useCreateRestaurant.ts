import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export interface CreateRestaurantData {
  name: string
  type: string
  address: string
  phone: string
  openingDate?: string
  ownerId?: string // Optional: for super admin to create on behalf of another user
}

export function useCreateRestaurant() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createRestaurant = async (data: CreateRestaurantData) => {
    setIsLoading(true)
    setError(null)

    try {
      // Use provided ownerId or current user
      const userId = data.ownerId || (await supabase.auth.getUser()).data.user?.id
      
      if (!userId) {
        throw new Error('User not authenticated')
      }

      // Create Restaurant with unique slug and direct ownership
      const restaurantSlug = `${data.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`
      const { data: restaurant, error: restError } = await supabase
        .from('restaurants')
        .insert({
          owner_id: userId,
          name: data.name,
          slug: restaurantSlug,
          address: data.address,
          phone: data.phone,
          currency: 'NPR',
          settings: {
            country: 'Nepal',
            type: data.type,
            openingDate: data.openingDate || new Date().toISOString().split('T')[0],
            setupCompleted: false
          },
          status: 'active'
        })
        .select()
        .single()

      if (restError) throw restError

      if (!restaurant) {
        throw new Error('Restaurant creation failed')
      }

      // Create Owner role for the restaurant
      const { data: ownerRole, error: roleError } = await supabase
        .from('roles')
        .insert({
          restaurant_id: restaurant.id,
          name: 'Owner',
          description: 'Full access to all features',
          color: '#10B981',
          permissions: [
            // All modules with full permissions
            { module: 'dashboard', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'menu', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'orders', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'pos', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'tables', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'kot', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'staff', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'customers', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'inventory', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'analytics', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'finance', actions: { view: true, create: true, edit: true, delete: true } },
            { module: 'settings', actions: { view: true, create: true, edit: true, delete: true } },
          ],
          is_system: true
        })
        .select()
        .single()

      if (roleError) throw roleError

      // 5. Create staff record for owner
      const { error: staffError } = await supabase
        .from('staff')
        .insert({
          restaurant_id: restaurant.id,
          user_id: userId,
          role_id: ownerRole.id,
          display_name: (await supabase.auth.getUser()).data.user?.user_metadata?.full_name || 'Owner',
          email: (await supabase.auth.getUser()).data.user?.email || '',
          phone: data.phone,
          status: 'active'
        })

      if (staffError) throw staffError

      return { success: true, restaurant }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create restaurant'
      setError(message)
      console.error('Create restaurant error:', err)
      return { success: false, error: message }
    } finally {
      setIsLoading(false)
    }
  }

  return {
    createRestaurant,
    isLoading,
    error
  }
}

export default useCreateRestaurant
