/**
 * Orders Types
 * Type definitions for orders management
 */

import type { OrderStatus } from '@/lib/database.types'

export type { OrderStatus }

export interface OrderStats {
  total: number
  pending: number
  preparing: number
  ready: number
  completed: number
}

export interface OrderFilterOptions {
  statusOptions: Array<{ value: string; label: string }>
  typeOptions: Array<{ value: string; label: string }>
}

export const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
]

export const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'dine-in', label: 'Dine-in' },
  { value: 'takeaway', label: 'Takeaway' },
  { value: 'delivery', label: 'Delivery' }
]

export const ITEM_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'sent_to_kitchen', label: 'Sent to Kitchen' },
  { value: 'ready', label: 'Ready' },
  { value: 'served', label: 'Served' },
]

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    case 'preparing': return 'bg-blue-100 text-blue-700 border-blue-200'
    case 'ready': return 'bg-green-100 text-green-700 border-green-200'
    case 'completed': return 'bg-gray-100 text-gray-700 border-gray-200'
    case 'cancelled': return 'bg-red-100 text-red-700 border-red-200'
    case 'sent_to_kitchen': return 'bg-purple-100 text-purple-700 border-purple-200'
    case 'served': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

export const getItemStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    case 'sent_to_kitchen': return 'bg-purple-100 text-purple-700 border-purple-200'
    case 'ready': return 'bg-green-100 text-green-700 border-green-200'
    case 'served': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

export const getTypeBadge = (type: string) => {
  switch (type) {
    case 'dine-in': return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'takeaway': return 'bg-purple-50 text-purple-700 border-purple-200'
    case 'delivery': return 'bg-green-50 text-green-700 border-green-200'
    default: return 'bg-gray-50 text-gray-700 border-gray-200'
  }
}
