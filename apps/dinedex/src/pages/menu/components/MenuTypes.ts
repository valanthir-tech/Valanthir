/**
 * Menu Management Types
 * Type definitions for menu management components
 */

import type { MenuItem, MenuCategory, MenuItemInsert, MenuItemUpdate } from '@/lib/database.types'

export type { MenuItem, MenuCategory, MenuItemInsert, MenuItemUpdate }

// Form data type for the modal (using DB field names)
export interface MenuFormData {
  name: string
  category_id: string
  price: number
  description: string
  is_available: boolean
  spice_level: string
  image_url: string | null
  allergens: string[]
  is_veg: boolean
  is_vegan: boolean
  is_gluten_free: boolean
  prep_time_minutes: number | null
  short_code: string | null
}

export interface MenuStats {
  total: number
  available: number
  outOfStock: number
  avgPrice: number
}

export type FormTab = 'basic' | 'details' | 'pricing'

export const DEFAULT_FORM_DATA: MenuFormData = {
  name: '',
  category_id: '',
  price: 0,
  description: '',
  is_available: true,
  spice_level: 'medium',
  image_url: null,
  allergens: [],
  is_veg: false,
  is_vegan: false,
  is_gluten_free: false,
  prep_time_minutes: null,
  short_code: null
}
