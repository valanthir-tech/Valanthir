/**
 * POS Types
 * Type definitions used throughout the POS system
 */

import type { MenuItem, Order, OrderItem, PaymentMethod } from '@/lib/database.types'

export interface CartItem {
  id: string
  menuItem: MenuItem
  quantity: number
  notes: string
  addons?: { id: string; name: string; price: number }[]
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[]
  table?: { table_number: number; name: string | null } | null
  customer?: { name: string; phone: string | null } | null
  staff?: { display_name: string | null } | null
}

export type OrderType = 'dine-in' | 'takeaway' | 'delivery'

export type OrderFilterType = 'all' | 'unpaid' | 'dine_in' | 'takeaway' | 'delivery'

export interface CartTotals {
  subtotal: number
  discountAmount: number
  taxAmount: number
  grandTotal: number
}

export interface CheckoutTotals {
  subtotal: number
  discount: number
  tax: number
  total: number
}

export { type PaymentMethod }
