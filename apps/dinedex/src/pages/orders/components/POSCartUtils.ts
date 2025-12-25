/**
 * POS Cart Utilities
 * Cart management functions and calculations
 */

import type { CartItem } from './POSTypes'
import type { MenuItem } from '@/lib/database.types'

/**
 * Add item to cart - increases quantity if already exists
 */
export const addItemToCart = (cart: CartItem[], menuItem: MenuItem): CartItem[] => {
  const existingItem = cart.find(item => item.menuItem.id === menuItem.id)
  
  if (existingItem) {
    return cart.map(item =>
      item.menuItem.id === menuItem.id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    )
  }
  
  return [...cart, {
    id: `cart-${Date.now()}`,
    menuItem,
    quantity: 1,
    notes: ''
  }]
}

/**
 * Update quantity of cart item
 */
export const updateCartItemQuantity = (cart: CartItem[], cartId: string, delta: number): CartItem[] => {
  return cart
    .map(item => {
      if (item.id === cartId) {
        const newQty = item.quantity + delta
        return newQty > 0 ? { ...item, quantity: newQty } : item
      }
      return item
    })
    .filter(item => item.quantity > 0)
}

/**
 * Remove item from cart
 */
export const removeCartItem = (cart: CartItem[], cartId: string): CartItem[] => {
  return cart.filter(item => item.id !== cartId)
}

/**
 * Update item note
 */
export const updateCartItemNote = (cart: CartItem[], cartId: string, note: string): CartItem[] => {
  return cart.map(item =>
    item.id === cartId ? { ...item, notes: note } : item
  )
}

/**
 * Calculate cart subtotal
 */
export const calculateCartSubtotal = (cart: CartItem[]): number => {
  return cart.reduce((sum, item) => {
    const addonTotal = item.addons?.reduce((a, addon) => a + addon.price, 0) || 0
    return sum + ((item.menuItem.price + addonTotal) * item.quantity)
  }, 0)
}

/**
 * Calculate all cart totals
 */
export const calculateCartTotals = (
  cart: CartItem[],
  discountPercent: number = 0,
  taxRate: number = 13
) => {
  const subtotal = calculateCartSubtotal(cart)
  const discountAmount = Math.round(subtotal * (discountPercent / 100))
  const taxableAmount = subtotal - discountAmount
  const taxAmount = Math.round(taxableAmount * (taxRate / 100))
  const grandTotal = taxableAmount + taxAmount
  
  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    grandTotal
  }
}

/**
 * Get cart item count
 */
export const getCartItemCount = (cart: CartItem[]): number => {
  return cart.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Prepare order items from cart for submission
 */
export const prepareOrderItems = (cart: CartItem[]) => {
  return cart.map(item => {
    const addonsPerItem = item.addons?.reduce((a, addon) => a + addon.price, 0) || 0
    const addonsTotal = addonsPerItem * item.quantity
    const basePrice = item.menuItem.price * item.quantity
    
    return {
      menu_item_id: item.menuItem.id,
      item_name: item.menuItem.name,
      quantity: item.quantity,
      unit_price: item.menuItem.price,
      total_price: basePrice,
      notes: item.notes || null,
      addons: item.addons || null,
      addons_total: addonsTotal,
      status: 'pending',
      serve_status: 'NOT_SERVED',
      served_qty: 0,
      kot_id: null,
      ready_at: null,
      served_at: null,
      sent_to_kitchen_at: null,
    }
  })
}

/**
 * Calculate time ago from date string
 */
export const getTimeAgo = (dateString: string): string => {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}
