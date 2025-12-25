import type { 
  Order, 
  OrderInsert, 
  OrderUpdate, 
  OrderItem,
  OrderStatus,
  PaymentStatus 
} from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

export interface OrderWithItems extends Order {
  order_items: OrderItem[]
  table?: { table_number: number; name: string | null } | null
  customer?: { name: string; phone: string | null } | null
  staff?: { display_name: string | null } | null
}

export interface UseOrdersOptions {
  restaurantId: string
  autoFetch?: boolean
}

export interface OrderFilters {
  status?: OrderStatus | OrderStatus[]
  paymentStatus?: PaymentStatus
  orderType?: 'dine_in' | 'takeaway' | 'delivery'
  tableId?: string
  customerId?: string
  staffId?: string
  dateFrom?: string
  dateTo?: string
}

