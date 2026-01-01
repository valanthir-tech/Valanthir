import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Order, OrderInsert, OrderItem } from '@/lib/database.types'
import type { OrderWithItems, UseOrdersOptions } from './types'

// ============================================================================
// HOOK
// ============================================================================

export function useCreateOrder({ restaurantId }: UseOrdersOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Helper function to get a single order (used by addItemsToOrder)
  const getOrder = useCallback(async (orderId: string): Promise<OrderWithItems | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }
    
    try {
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*, menu_item:menu_items(name)),
          table:tables(table_number, name, space:spaces(name)),
          customer:customers(*),
          staff:staff!orders_staff_id_fkey(display_name, phone)
        `)
        .eq('id', orderId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (fetchError) throw fetchError
      return data as unknown as OrderWithItems
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch order'
      setError(message)
      return null
    }
  }, [restaurantId])

  // Helper function to recalculate order totals (used by addItemsToOrder)
  const recalculateOrderTotals = useCallback(async (orderId: string): Promise<boolean> => {
    try {
      // Get all order items
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select('total_price, addons_total')
        .eq('order_id', orderId)
        .neq('status', 'cancelled')

      if (itemsError) throw itemsError

      // Calculate subtotal
      // total_price should include base price + addons, but for backward compatibility
      // we add both total_price and addons_total (in case old items don't include addons in total_price)
      const subtotal = items?.reduce((sum, item) => {
        // total_price = (base_price + addons_per_item) * quantity (from new items)
        // OR total_price = base_price * quantity (from old items)
        // So we add both to be safe, but ideally total_price should include everything
        return sum + (item.total_price || 0) + (item.addons_total || 0)
      }, 0) || 0

      // Get restaurant tax rate
      const { data: order } = await supabase
        .from('orders')
        .select('restaurant:restaurants(tax_rate), discount_amount, service_charge')
        .eq('id', orderId)
        .single()

      const taxRate = (order?.restaurant as { tax_rate: number } | null)?.tax_rate || 13
      const discountAmount = order?.discount_amount || 0
      const serviceCharge = order?.service_charge || 0

      const taxableAmount = subtotal - discountAmount
      const taxAmount = (taxableAmount * taxRate) / 100
      const totalAmount = taxableAmount + taxAmount + serviceCharge

      // Update order
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          subtotal,
          tax_amount: taxAmount,
          total_amount: totalAmount,
        })
        .eq('id', orderId)

      if (updateError) throw updateError
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to recalculate totals'
      setError(message)
      return false
    }
  }, [restaurantId])

  // ============================================================================
  // ADD ITEMS TO ORDER
  // ============================================================================

  const addItemsToOrder = useCallback(async (
    orderId: string,
    items: Omit<OrderItem, 'id' | 'order_id' | 'created_at' | 'updated_at'>[],
    options?: { createNewKOT?: boolean; staffId?: string }
  ): Promise<{ order: Order | null; kot: any | null }> => {
    setIsLoading(true)
    setError(null)

    try {
      // Insert new order items
      const orderItems = items.map(item => ({
        ...item,
        order_id: orderId,
        kot_id: null, // Will be set after KOT creation
        status: 'pending',
        serve_status: 'NOT_SERVED',
        served_qty: 0,
      }))

      const { data: insertedItems, error: insertError } = await supabase
        .from('order_items')
        .insert(orderItems)
        .select('id')

      if (insertError) throw insertError
      const insertedItemIds = insertedItems?.map(item => item.id) || []

      if (insertedItemIds.length === 0) {
        throw new Error('No items were inserted')
      }

      // Create new KOT for these items (multiple KOTs per order support)
      let kot = null
      const shouldCreateKOT = options?.createNewKOT !== false

      if (shouldCreateKOT) {
        // Get or create KOT settings
        let { data: kotSettings } = await supabase
          .from('kot_settings')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .maybeSingle()

        if (!kotSettings) {
          const defaultSettings = {
            restaurant_id: restaurantId,
            kot_prefix: 'KOT',
            kot_number_start: 1,
            kot_number_current: 1,
            auto_print: false,
            print_on_order: false,
            print_on_update: false,
            copies_count: 1,
            show_table_info: true,
            show_customer_info: false,
            show_waiter_name: true,
            show_order_time: true,
            show_cooking_instructions: true,
            paper_size: 'Thermal',
            font_size: 'medium',
            route_by_category: true,
          }

          const { data: newSettings, error: createSettingsError } = await supabase
            .from('kot_settings')
            .insert(defaultSettings)
            .select()
            .single()

          if (createSettingsError) throw createSettingsError
          kotSettings = newSettings
        }

        // Count existing KOTs for this order to generate sequential number
        const { count: existingKOTCount } = await supabase
          .from('kot')
          .select('*', { count: 'exact', head: true })
          .eq('order_id', orderId)

        // Generate sequential KOT number per order
        const kotSequence = (existingKOTCount || 0) + 1
        const kotNumber = `${kotSettings.kot_prefix}-${String(kotSequence).padStart(3, '0')}`

        const kotStatus = 'sent_to_kitchen' // New items from POS go directly to kitchen
        const now = new Date().toISOString()

        // Create new KOT
        const { data: newKOT, error: kotError } = await supabase
          .from('kot')
          .insert({
            restaurant_id: restaurantId,
            order_id: orderId,
            kot_number: kotNumber,
            created_by: options?.staffId || null,
            status: kotStatus,
            priority: 'normal',
            sent_to_kitchen_at: now,
          })
          .select()
          .single()

        if (kotError) throw kotError
        kot = newKOT

        // Update order items with new KOT ID
        const { error: updateItemsError } = await supabase
          .from('order_items')
          .update({
            kot_id: kot.id,
            status: 'sent',
            sent_to_kitchen_at: now,
          })
          .in('id', insertedItemIds)

        if (updateItemsError) {
          console.error('Error updating order items with KOT ID:', updateItemsError)
        }
      }

      // Recalculate order totals
      await recalculateOrderTotals(orderId)

      // Get updated order
      const order = await getOrder(orderId)

      return { order, kot }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add items to order'
      setError(message)
      return { order: null, kot: null }
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, getOrder, recalculateOrderTotals])

  // ============================================================================
  // GENERATE ORDER NUMBER
  // ============================================================================

  const generateOrderNumber = useCallback(async (): Promise<string> => {
    try {
      // Use database RPC function to generate simple sequential order number
      // Format: ORD-1, ORD-2, ORD-3, etc.
      const { data: rawGeneratedNumber, error: rpcError } = await supabase
        .rpc('generate_order_number', { p_restaurant_id: restaurantId })
        .single()

      if (rpcError) {
        console.error('[useCreateOrder] Error generating order number via RPC:', rpcError)
        // Fallback: count existing orders and add 1
        const { count } = await supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('restaurant_id', restaurantId)
        
        const sequence = (count || 0) + 1
        return `ORD-${sequence}`
      }

      const generatedNumber = rawGeneratedNumber as unknown as string
      return generatedNumber || `ORD-1`
    } catch (err) {
      console.error('[useCreateOrder] Error generating order number:', err)
      // Fallback: simple sequential number
      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restaurantId)
      
      const sequence = (count || 0) + 1
      return `ORD-${sequence}`
    }
  }, [restaurantId])

  // ============================================================================
  // CREATE ORDER
  // ============================================================================

  const createOrder = useCallback(async (
    orderData: Omit<OrderInsert, 'restaurant_id'>
  ): Promise<Order | null> => {
    if (!restaurantId) {
      setError('Restaurant ID is required')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      // Validate required fields
      if (!orderData.order_number || orderData.order_number === '0' || orderData.order_number.trim() === '') {
        // Generate order number if missing or invalid
        orderData.order_number = await generateOrderNumber()
      }

      if (!orderData.order_type) {
        throw new Error('Order type is required')
      }

      // Normalize order_type format (dine-in -> dine_in)
      const normalizedOrderType = orderData.order_type === 'dine-in' 
        ? 'dine_in' 
        : orderData.order_type

      // Ensure numeric fields are valid numbers (not null/undefined)
      const validatedOrderData: Omit<OrderInsert, 'restaurant_id'> = {
        ...orderData,
        order_type: normalizedOrderType,
        order_number: orderData.order_number,
        subtotal: orderData.subtotal ?? 0,
        tax_amount: orderData.tax_amount ?? 0,
        total_amount: orderData.total_amount ?? 0,
        discount_amount: orderData.discount_amount ?? 0,
        paid_amount: orderData.paid_amount ?? 0,
        payment_status: orderData.payment_status || 'unpaid',
        status: orderData.status || 'pending',
      }

      // Remove any fields that don't exist in the orders table schema
      // (like items, customer_name, customer_phone - these should be handled separately)
      const {
        // @ts-ignore - removing invalid fields
        items,
        // @ts-ignore
        customer_name,
        // @ts-ignore
        customer_phone,
        ...cleanOrderData
      } = validatedOrderData

      const { data, error: createError } = await supabase
        .from('orders')
        .insert({
          ...cleanOrderData,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (createError) {
        console.error('Order creation error details:', {
          error: createError,
          code: createError.code,
          message: createError.message,
          details: createError.details,
          hint: createError.hint,
          data: cleanOrderData
        })
        throw createError
      }

      return data
    } catch (err) {
      let message = 'Failed to create order'
      if (err instanceof Error) {
        message = err.message
        // Provide more helpful error messages
        if (err.message.includes('violates check constraint')) {
          message = `Invalid order data: ${err.message}. Please check order_type, status, or payment_status values.`
        } else if (err.message.includes('violates foreign key constraint')) {
          message = `Invalid reference: ${err.message}. Please ensure table_id, customer_id, or staff_id exist.`
        } else if (err.message.includes('null value')) {
          message = `Missing required field: ${err.message}. Please provide all required fields.`
        }
      }
      setError(message)
      console.error('Order creation failed:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, generateOrderNumber])

  // Placeholder for createOrderAtomic - to be implemented if needed
  const createOrderAtomic = useCallback(async () => {
    // TODO: Implement atomic order creation if needed
    return null
  }, [])

  return {
    isLoading,
    error,
    createOrder,
    addItemsToOrder,
    createOrderAtomic,
  }
}

