/**
 * usePublicOrdering Hook
 * 
 * This hook handles order creation for public/anonymous customers ordering via QR code.
 * It works WITHOUT authentication by using Supabase RPC functions that allow anonymous access.
 * 
 * KEY CONCEPTS:
 * 
 * 1. TABLE SESSIONS:
 *    - When a customer orders at a table, a "session" is created for that table
 *    - A session represents a dining party's visit (from sitting down to paying & leaving)
 *    - Multiple orders can be placed within the same session (e.g., drinks first, then food, then dessert)
 *    - The session ends when all orders are paid and the table is cleared
 * 
 * 2. OCCUPIED TABLE HANDLING:
 *    - If a table is already occupied (has an active session), new QR orders ADD to that session
 *    - This allows a couple to order appetizers, then order mains later, all under one session
 *    - Staff can see all orders in a session together for billing
 * 
 * 3. QR ORDER FLOW:
 *    Customer scans QR → Views menu → Adds items → Checkout → Order created with status "pending"
 *    → Staff sees order in KOT page with "pending" status → Staff confirms → KOT sent to kitchen
 *    → Kitchen prepares → Food served → Payment at end of session
 */

import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Json } from '@/lib/database.types'

// Types
interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes?: string
  category?: string
  addons?: { id: string; name: string; price: number }[]
}

interface CustomerInfo {
  name: string
  phone?: string
  email?: string
}

interface CreateOrderResult {
  success: boolean
  orderId?: string
  orderNumber?: string
  sessionId?: string
  error?: string
}

interface TableInfo {
  id: string
  restaurant_id: string
  table_number: number | string
  status: string
}

interface UsePublicOrderingOptions {
  tableId: string
}

/**
 * Hook for public (anonymous) ordering via QR code
 */
export function usePublicOrdering({ tableId }: UsePublicOrderingOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [restaurantId, setRestaurantId] = useState<string | null>(null)

  /**
   * Get table info and restaurant ID from table ID
   * This is the first step - we need to know which restaurant the table belongs to
   */
  const getTableInfo = useCallback(async (): Promise<TableInfo | null> => {
    if (!tableId) {
      setError('Table ID is required')
      return null
    }

    try {
      const { data, error: fetchError } = await supabase
        .from('tables')
        .select('id, restaurant_id, table_number, status')
        .eq('id', tableId)
        .single()

      if (fetchError) {
        console.error('Error fetching table:', fetchError)
        setError('Table not found')
        return null
      }

      setRestaurantId(data.restaurant_id)
      return data as TableInfo
    } catch (err) {
      console.error('Error getting table info:', err)
      setError('Failed to get table information')
      return null
    }
  }, [tableId])

  /**
   * Get menu items for the restaurant (public access)
   */
  const getPublicMenu = useCallback(async (restId: string) => {
    try {
      const [itemsResult, categoriesResult] = await Promise.all([
        supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', restId)
          .eq('is_available', true)
          .order('sort_order'),
        supabase
          .from('menu_categories')
          .select('*')
          .eq('restaurant_id', restId)
          .eq('is_active', true)
          .order('sort_order')
      ])

      if (itemsResult.error) throw itemsResult.error
      if (categoriesResult.error) throw categoriesResult.error

      return {
        menuItems: itemsResult.data || [],
        menuCategories: categoriesResult.data || []
      }
    } catch (err) {
      console.error('Error fetching menu:', err)
      return { menuItems: [], menuCategories: [] }
    }
  }, [])

  /**
   * Check if there's an active session for this table
   * If occupied, we'll add to the existing session instead of creating a new one
   */
  const getActiveSession = useCallback(async (): Promise<string | null> => {
    if (!tableId) return null

    try {
      const { data, error: rpcError } = await supabase.rpc('get_active_session_for_table', {
        p_table_id: tableId
      })

      if (rpcError) {
        console.error('Error getting active session:', rpcError)
        return null
      }

      return data as string | null
    } catch (err) {
      console.error('Error checking session:', err)
      return null
    }
  }, [tableId])

  /**
   * Create a QR order (anonymous customer order)
   * 
   * This creates an order with:
   * - status: 'pending' (needs staff confirmation)
   * - KOT status: 'pending' (not yet sent to kitchen)
   * - staff_id: null (indicates it's a QR order, not POS order)
   * 
   * Staff will see this in Orders page and can confirm to send to kitchen
   */
  const createQROrder = useCallback(async (
    cart: CartItem[],
    customerInfo: CustomerInfo,
    specialRequests?: string
  ): Promise<CreateOrderResult> => {
    setIsLoading(true)
    setError(null)

    try {
      // Get table info first
      const tableInfo = await getTableInfo()
      if (!tableInfo) {
        return { success: false, error: 'Table not found' }
      }

      const restId = tableInfo.restaurant_id

      // Calculate totals
      const subtotal = cart.reduce((sum, item) => {
        const addonTotal = item.addons?.reduce((a, addon) => a + addon.price, 0) || 0
        return sum + ((item.price + addonTotal) * item.quantity)
      }, 0)

      // Get restaurant tax rate (default 13%)
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('tax_rate, settings')
        .eq('id', restId)
        .single()

      const taxRate = restaurant?.tax_rate || 13
      const serviceChargeRate = 10 // 10% service charge
      const serviceCharge = Math.round(subtotal * (serviceChargeRate / 100))
      const taxAmount = Math.round((subtotal + serviceCharge) * (taxRate / 100))
      const totalAmount = subtotal + serviceCharge + taxAmount

      // Prepare order items for the RPC call
      const orderItems = cart.map(item => {
        const addonTotal = item.addons?.reduce((a, addon) => a + addon.price, 0) || 0
        return {
          menu_item_id: item.id,
          item_name: item.name,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
          addons: item.addons || null,
          addons_total: addonTotal * item.quantity,
          notes: item.notes || null,
          status: 'pending', // QR orders start as pending
          serve_status: 'NOT_SERVED',
          served_qty: 0
        }
      })

      // Prepare order data
      const orderData = {
        order_type: 'dine_in',
        table_id: tableId,
        guest_count: 1,
        subtotal,
        service_charge: serviceCharge,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        notes: specialRequests || null,
        kitchen_notes: specialRequests || null,
        // customer_name will be stored in notes for now
        // In future, we can create/lookup customer record
      }

      // Call RPC to create order
      // Note: For QR orders, we pass staff_id as undefined to indicate it's a customer order
      const { data, error: rpcError } = await supabase.rpc('create_order', {
        p_restaurant_id: restId,
        p_order_type: 'dine_in',
        p_table_id: tableId,
        p_items: orderItems as unknown as Json,
        p_notes: specialRequests || undefined,
        p_staff_id: undefined, // undefined indicates QR order (customer-created)
        p_user_id: undefined,
      })

      if (rpcError) {
        console.error('Order creation RPC error:', rpcError)
        setError(rpcError.message)
        return { success: false, error: rpcError.message }
      }

      interface CreateOrderRpcResult {
        success: boolean
        order_id?: string
        order_number?: string
        session_id?: string
        error?: string
      }

      const result = data as unknown as CreateOrderRpcResult

      if (!result.success) {
        setError(result.error || 'Failed to create order')
        return { success: false, error: result.error }
      }

      // Store customer info in session storage for reference
      sessionStorage.setItem('lastOrderInfo', JSON.stringify({
        orderId: result.order_id,
        orderNumber: result.order_number,
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        tableId,
        timestamp: new Date().toISOString()
      }))

      return {
        success: true,
        orderId: result.order_id,
        orderNumber: result.order_number,
        sessionId: result.session_id
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create order'
      console.error('Order creation error:', err)
      setError(message)
      return { success: false, error: message }
    } finally {
      setIsLoading(false)
    }
  }, [tableId, getTableInfo])

  /**
   * Add items to an existing order in the same session
   * This is used when customers want to order more items at an occupied table
   */
  const addItemsToExistingSession = useCallback(async (
    sessionId: string,
    cart: CartItem[],
    customerInfo: CustomerInfo,
    specialRequests?: string
  ): Promise<CreateOrderResult> => {
    // For simplicity, we create a new order in the same session
    // The session system automatically links orders to the same table session
    return createQROrder(cart, customerInfo, specialRequests)
  }, [createQROrder])

  return {
    isLoading,
    error,
    restaurantId,
    getTableInfo,
    getPublicMenu,
    getActiveSession,
    createQROrder,
    addItemsToExistingSession
  }
}

export default usePublicOrdering
