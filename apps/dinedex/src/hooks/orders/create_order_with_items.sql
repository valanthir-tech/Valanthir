-- ============================================================================
-- SUPABASE RPC FUNCTION: create_order_with_items
-- ============================================================================
-- This function creates an order, order items, and KOT atomically in a single transaction
-- All operations succeed or fail together, ensuring data consistency
-- ============================================================================

CREATE OR REPLACE FUNCTION create_order_with_items(
  p_restaurant_id UUID,
  p_order_type TEXT,
  p_items JSONB,
  p_subtotal NUMERIC,
  p_tax_amount NUMERIC,
  p_total_amount NUMERIC,
  p_table_id UUID DEFAULT NULL,
  p_customer_id UUID DEFAULT NULL,
  p_staff_id UUID DEFAULT NULL,
  p_guest_count INTEGER DEFAULT NULL,
  p_service_charge NUMERIC DEFAULT 0,
  p_discount_amount NUMERIC DEFAULT 0,
  p_discount_percent NUMERIC DEFAULT NULL,
  p_discount_reason TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_kitchen_notes TEXT DEFAULT NULL,
  p_delivery_address JSONB DEFAULT NULL,
  p_delivery_fee NUMERIC DEFAULT NULL,
  p_delivery_notes TEXT DEFAULT NULL,
  p_department_id UUID DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_order_number TEXT;
  v_kot_id UUID;
  v_kot_number TEXT;
  v_item JSONB;
  v_order_item_id UUID;
BEGIN
  -- Generate simple order number using RPC function (format: ORD-1, ORD-2, etc.)
  SELECT generate_order_number(p_restaurant_id)
  INTO v_order_number;

  -- Insert order with all fields
  INSERT INTO orders (
    id,
    restaurant_id,
    order_number,
    order_type,
    table_id,
    customer_id,
    staff_id,
    guest_count,
    subtotal,
    tax_amount,
    service_charge,
    discount_amount,
    discount_percent,
    discount_reason,
    total_amount,
    paid_amount,
    notes,
    kitchen_notes,
    delivery_address,
    delivery_fee,
    delivery_notes,
    status,
    payment_status,
    is_synced,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    p_restaurant_id,
    v_order_number,
    p_order_type,
    p_table_id,
    p_customer_id,
    p_staff_id,
    p_guest_count,
    p_subtotal,
    p_tax_amount,
    COALESCE(p_service_charge, 0),
    COALESCE(p_discount_amount, 0),
    p_discount_percent,
    p_discount_reason,
    p_total_amount,
    0, -- paid_amount starts at 0
    p_notes,
    p_kitchen_notes,
    p_delivery_address,
    p_delivery_fee,
    p_delivery_notes,
    'pending',
    'unpaid',
    true,
    now(),
    now()
  )
  RETURNING id INTO v_order_id;

  -- Generate KOT number (format: KOT-0001)
  SELECT 'KOT-' || LPAD((COALESCE(MAX(CAST(NULLIF(SPLIT_PART(kot_number, '-', 2), '') AS INTEGER)), 0) + 1)::TEXT, 4, '0')
  INTO v_kot_number
  FROM kot 
  WHERE restaurant_id = p_restaurant_id 
  AND created_at::date = CURRENT_DATE;

  -- Create KOT with all required fields
  INSERT INTO kot (
    id,
    restaurant_id,
    order_id,
    kot_number,
    department_id,
    status,
    priority,
    created_by,
    notes,
    is_synced,
    sent_to_kitchen_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    p_restaurant_id,
    v_order_id,
    v_kot_number,
    p_department_id,
    'sent_to_kitchen',
    'normal',
    p_staff_id,
    p_kitchen_notes,
    true,
    now(),
    now(),
    now()
  )
  RETURNING id INTO v_kot_id;

  -- Insert order items with all required fields
  -- Since KOT status is 'sent_to_kitchen', order items should also be 'sent'
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO order_items (
      id,
      order_id,
      menu_item_id,
      kot_id,
      item_name,
      quantity,
      unit_price,
      total_price,
      status,
      addons,
      addons_total,
      notes,
      serve_status,
      served_qty,
      sent_to_kitchen_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      v_order_id,
      (v_item->>'menu_item_id')::UUID,
      v_kot_id,
      v_item->>'item_name',
      (v_item->>'quantity')::INTEGER,
      (v_item->>'unit_price')::NUMERIC,
      (v_item->>'total_price')::NUMERIC,
      'sent', -- KOT is sent_to_kitchen, so items are sent
      (v_item->'addons')::JSONB,
      (v_item->>'addons_total')::NUMERIC,
      v_item->>'notes',
      'NOT_SERVED', -- serve_status starts as NOT_SERVED
      0,
      now(), -- sent_to_kitchen_at timestamp
      now(),
      now()
    );
  END LOOP;

  -- Update table status if dine-in
  IF p_table_id IS NOT NULL THEN
    UPDATE tables 
    SET status = 'occupied', updated_at = now() 
    WHERE id = p_table_id;
  END IF;

  RETURN json_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'kot_id', v_kot_id,
    'kot_number', v_kot_number
  );

EXCEPTION WHEN OTHERS THEN
  -- Transaction automatically rolls back on exception
  RETURN json_build_object(
    'success', false, 
    'error', SQLERRM,
    'error_detail', SQLSTATE
  );
END;
$$;

