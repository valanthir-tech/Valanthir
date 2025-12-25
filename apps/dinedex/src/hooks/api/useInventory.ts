import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { 
  InventoryItem, 
  Supplier,
  PurchaseOrder,
  Database
} from '@/lib/database.types'

// Derived types from Database
type InventoryItemInsert = Database['public']['Tables']['inventory_items']['Insert']
type InventoryItemUpdate = Database['public']['Tables']['inventory_items']['Update']

// ============================================================================
// TYPES
// ============================================================================

interface UseInventoryOptions {
  restaurantId: string
}

interface InventoryFilters {
  category?: string
  status?: 'in_stock' | 'low_stock' | 'out_of_stock'
  supplierId?: string
}

// ============================================================================
// HOOK
// ============================================================================

export function useInventory({ restaurantId }: UseInventoryOptions) {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { currentStaff, user } = useSupabaseAuth()

  // ============================================================================
  // FETCH INVENTORY
  // ============================================================================

  const fetchInventory = useCallback(async (filters?: InventoryFilters) => {
    setIsLoading(true)
    setError(null)

    try {
      // For staff, inventory might not be accessible via RPC yet
      // Try direct query first, if it fails due to RLS, return empty array
      // TODO: Create get_staff_inventory RPC function if inventory access is needed for staff
      
      let query = supabase
        .from('inventory_items')
        .select(`
          *,
          supplier:suppliers(name)
        `)
        .eq('restaurant_id', restaurantId)
        .order('name')

      if (filters?.category) {
        query = query.eq('category', filters.category)
      }

      if (filters?.status) {
        query = query.eq('status', filters.status)
      }

      if (filters?.supplierId) {
        query = query.eq('supplier_id', filters.supplierId)
      }

      const { data, error: fetchError } = await query

      // If RLS blocks the query for staff, return empty array gracefully
      if (fetchError) {
        if (currentStaff && !user && (fetchError.code === 'PGRST301' || fetchError.message.includes('permission'))) {
          console.warn('[useInventory] Inventory query blocked by RLS for staff, returning empty array')
          setItems([])
          return []
        }
        throw fetchError
      }
      
      setItems(data || [])
      return data || []
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch inventory'
      setError(message)
      console.error('[useInventory] Error fetching inventory:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, currentStaff?.id, user])

  // ============================================================================
  // CREATE INVENTORY ITEM
  // ============================================================================

  const createItem = useCallback(async (
    itemData: Omit<InventoryItemInsert, 'restaurant_id'>
  ): Promise<InventoryItem | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: createError } = await supabase
        .from('inventory_items')
        .insert({
          ...itemData,
          restaurant_id: restaurantId,
        } as InventoryItemInsert)
        .select()
        .single()

      if (createError) throw createError
      
      // Refresh list
      await fetchInventory()
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create item'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchInventory])

  // ============================================================================
  // UPDATE INVENTORY ITEM
  // ============================================================================

  const updateItem = useCallback(async (
    itemId: string,
    updates: InventoryItemUpdate
  ): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: updateError } = await supabase
        .from('inventory_items')
        .update(updates)
        .eq('id', itemId)

      if (updateError) throw updateError
      
      await fetchInventory()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update item'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [fetchInventory])

  // ============================================================================
  // DELETE INVENTORY ITEM
  // ============================================================================

  const deleteItem = useCallback(async (itemId: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      // First, get the item data before deletion
      const { data: itemData, error: fetchError } = await supabase
        .from('inventory_items')
        .select('*')
        .eq('id', itemId)
        .single()

      if (fetchError) throw fetchError
      if (!itemData) throw new Error('Inventory item not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'inventory_items',
          record_ids: [itemId],
          record_data: itemData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from inventory_items table
      const { error: deleteError } = await supabase
        .from('inventory_items')
        .delete()
        .eq('id', itemId)

      if (deleteError) throw deleteError
      
      await fetchInventory()
      return true
    } catch (err) {
      console.error('Error deleting inventory item:', err)
      const message = err instanceof Error ? err.message : 'Failed to delete item'
      setError(message)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId, fetchInventory])

  // ============================================================================
  // ADJUST STOCK
  // ============================================================================

  const adjustStock = useCallback(async (
    itemId: string,
    quantity: number,
    reason: string
  ): Promise<boolean> => {
    try {
      // Get current item
      const { data: item } = await supabase
        .from('inventory_items')
        .select('current_stock')
        .eq('id', itemId)
        .single()

      if (!item) return false

      const newStock = item.current_stock + quantity

      // Update stock
      await supabase
        .from('inventory_items')
        .update({ 
          current_stock: newStock,
          status: newStock <= 0 ? 'out_of_stock' : newStock <= 10 ? 'low_stock' : 'in_stock'
        })
        .eq('id', itemId)

      // Log the adjustment
      await supabase
        .from('activity_logs')
        .insert({
          restaurant_id: restaurantId,
          entity_type: 'inventory_item',
          entity_id: itemId,
          action: quantity > 0 ? 'stock_added' : 'stock_removed',
          metadata: { quantity, reason }
        })

      await fetchInventory()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to adjust stock'
      setError(message)
      return false
    }
  }, [restaurantId, fetchInventory])

  // ============================================================================
  // SUPPLIERS
  // ============================================================================

  const fetchSuppliers = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('suppliers')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('name')

      if (data) setSuppliers(data)
      return data || []
    } catch (err) {
      console.error('Error fetching suppliers:', err)
      return []
    }
  }, [restaurantId])

  const createSupplier = useCallback(async (
    supplierData: Omit<Supplier, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>
  ): Promise<Supplier | null> => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .insert({
          ...supplierData,
          restaurant_id: restaurantId,
        })
        .select()
        .single()

      if (error) throw error
      await fetchSuppliers()
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create supplier'
      setError(message)
      return null
    }
  }, [restaurantId, fetchSuppliers])

  const deleteSupplier = useCallback(async (supplierId: string): Promise<boolean> => {
    try {
      // First, get the supplier data before deletion
      const { data: supplierData, error: fetchError } = await supabase
        .from('suppliers')
        .select('*')
        .eq('id', supplierId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (fetchError) throw fetchError
      if (!supplierData) throw new Error('Supplier not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'suppliers',
          record_ids: [supplierId],
          record_data: supplierData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from suppliers table
      const { error } = await supabase
        .from('suppliers')
        .delete()
        .eq('id', supplierId)
        .eq('restaurant_id', restaurantId)

      if (error) throw error
      await fetchSuppliers()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete supplier'
      setError(message)
      return false
    }
  }, [restaurantId, fetchSuppliers])

  // ============================================================================
  // PURCHASE ORDERS
  // ============================================================================

  const fetchPurchaseOrders = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('purchase_orders')
        .select(`
          *,
          supplier:suppliers(name),
          purchase_order_items(*)
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })
        .limit(50)

      if (data) setPurchaseOrders(data)
      return data || []
    } catch (err) {
      console.error('Error fetching purchase orders:', err)
      return []
    }
  }, [restaurantId])

  const createPurchaseOrder = useCallback(async (
    poData: {
      supplier_id: string
      po_number: string
      order_date: string
      expected_date: string
      status: 'draft' | 'pending' | 'approved' | 'ordered' | 'received' | 'cancelled'
      payment_status: 'unpaid' | 'partial' | 'paid'
      subtotal?: number
      discount_amount?: number
      tax_amount?: number
      total_amount?: number
      notes?: string
      terms?: string
    }
  ): Promise<PurchaseOrder | null> => {
    try {
      const { data, error } = await supabase
        .from('purchase_orders')
        .insert({
          ...poData,
          restaurant_id: restaurantId
        })
        .select()
        .single()

      if (error) throw error
      if (data) {
        await fetchPurchaseOrders()
        return data
      }
      return null
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create purchase order'
      setError(message)
      return null
    }
  }, [restaurantId, fetchPurchaseOrders])

  const updatePurchaseOrder = useCallback(async (
    poId: string,
    updates: {
      status?: 'draft' | 'pending' | 'approved' | 'ordered' | 'received' | 'cancelled'
      payment_status?: 'unpaid' | 'partial' | 'paid'
      received_date?: string
      paid_amount?: number
      notes?: string
      terms?: string
    }
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('purchase_orders')
        .update(updates)
        .eq('id', poId)
        .eq('restaurant_id', restaurantId)

      if (error) throw error
      await fetchPurchaseOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update purchase order'
      setError(message)
      return false
    }
  }, [restaurantId, fetchPurchaseOrders])

  const deletePurchaseOrder = useCallback(async (poId: string): Promise<boolean> => {
    try {
      // First, get the purchase order data before deletion
      const { data: poData, error: fetchError } = await supabase
        .from('purchase_orders')
        .select('*')
        .eq('id', poId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (fetchError) throw fetchError
      if (!poData) throw new Error('Purchase order not found')

      // Move to trash table
      const { error: trashError } = await supabase
        .from('trash')
        .insert({
          restaurant_id: restaurantId,
          table_name: 'purchase_orders',
          record_ids: [poId],
          record_data: poData,
          deleted_by: (await supabase.auth.getUser()).data.user?.id
        })

      if (trashError) throw trashError

      // Now delete from purchase_orders table
      const { error } = await supabase
        .from('purchase_orders')
        .delete()
        .eq('id', poId)
        .eq('restaurant_id', restaurantId)

      if (error) throw error
      await fetchPurchaseOrders()
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete purchase order'
      setError(message)
      return false
    }
  }, [restaurantId, fetchPurchaseOrders])

  // ============================================================================
  // LOW STOCK ALERTS
  // ============================================================================

  const getLowStockItems = useCallback(async (): Promise<InventoryItem[]> => {
    try {
      const { data } = await supabase
        .from('inventory_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .in('status', ['low_stock', 'out_of_stock'])

      return data || []
    } catch (err) {
      console.error('Error fetching low stock items:', err)
      return []
    }
  }, [restaurantId])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    items,
    suppliers,
    purchaseOrders,
    isLoading,
    error,
    fetchInventory,
    createItem,
    updateItem,
    deleteItem,
    adjustStock,
    fetchSuppliers,
    createSupplier,
    deleteSupplier,
    fetchPurchaseOrders,
    createPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    getLowStockItems,
  }
}

export default useInventory

