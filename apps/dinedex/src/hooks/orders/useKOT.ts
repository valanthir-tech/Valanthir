import { useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { KOT } from '@/lib/database.types'
import type { UseOrdersOptions } from './types'

// ============================================================================
// TYPES
// ============================================================================

export interface CreateKOTOptions {
  staffId?: string
  autoCreateKOT?: boolean
  createNewKOT?: boolean
}

export interface CreateKOTResult {
  kot: KOT | null
  kotNumber: string
  kotSequence: number
}

// ============================================================================
// HOOK
// ============================================================================

export function useKOT({ restaurantId }: UseOrdersOptions) {
  // ============================================================================
  // GET OR CREATE KOT SETTINGS
  // ============================================================================

  const getOrCreateKOTSettings = useCallback(async () => {
    let { data: kotSettings } = await supabase
      .from('kot_settings')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .maybeSingle()

    if (!kotSettings) {
      // Create default KOT settings
      // Note: auto_print and print_on_order are set to false - printing is manual via KOT button
      const defaultSettings = {
        restaurant_id: restaurantId,
        kot_prefix: 'KOT',
        kot_number_start: 1,
        kot_number_current: 1,
        auto_print: false, // Manual printing only
        print_on_order: false, // Manual printing only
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

    return kotSettings
  }, [restaurantId])

  // ============================================================================
  // GENERATE KOT NUMBER
  // ============================================================================

  const generateKOTNumber = useCallback(async (
    orderId: string,
    kotSettings: any
  ): Promise<{ kotNumber: string; kotSequence: number }> => {
    // Count existing KOTs for this order to generate sequential number
    const { count: existingKOTCount } = await supabase
      .from('kot')
      .select('*', { count: 'exact', head: true })
      .eq('order_id', orderId)

    // Generate KOT number: KOT-001, KOT-002, etc. (sequential per order)
    const kotSequence = (existingKOTCount || 0) + 1
    const kotNumber = `${kotSettings.kot_prefix}-${String(kotSequence).padStart(3, '0')}`

    return { kotNumber, kotSequence }
  }, [])

  // ============================================================================
  // CREATE KOT FOR ORDER
  // ============================================================================

  const createKOTForOrder = useCallback(async (
    orderId: string,
    insertedItemIds: string[],
    options?: CreateKOTOptions
  ): Promise<CreateKOTResult> => {
    if (insertedItemIds.length === 0) {
      return { kot: null, kotNumber: '', kotSequence: 0 }
    }

    try {
      const kotSettings = await getOrCreateKOTSettings()
      const { kotNumber, kotSequence } = await generateKOTNumber(orderId, kotSettings)

      const now = new Date().toISOString()
      const kotStatus = 'sent_to_kitchen'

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

      // Update order items with KOT ID
      const { error: updateItemsError } = await supabase
        .from('order_items')
        .update({
          kot_id: newKOT.id,
          status: 'sent',
          sent_to_kitchen_at: now,
        })
        .in('id', insertedItemIds)

      if (updateItemsError) {
        console.error('Error updating order items with KOT ID:', updateItemsError)
      }

      return { kot: newKOT, kotNumber, kotSequence }
    } catch (err) {
      console.error('Error creating KOT:', err)
      return { kot: null, kotNumber: '', kotSequence: 0 }
    }
  }, [restaurantId, getOrCreateKOTSettings, generateKOTNumber])

  // ============================================================================
  // CREATE KOT FOR NEW ITEMS
  // ============================================================================

  const createKOTForNewItems = useCallback(async (
    orderId: string,
    insertedItemIds: string[],
    options?: CreateKOTOptions
  ): Promise<CreateKOTResult> => {
    return createKOTForOrder(orderId, insertedItemIds, options)
  }, [createKOTForOrder])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    createKOTForOrder,
    createKOTForNewItems,
    getOrCreateKOTSettings,
    generateKOTNumber,
  }
}

