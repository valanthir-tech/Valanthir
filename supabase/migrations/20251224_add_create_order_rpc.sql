-- ============================================================================
-- RPC Function: create_order
-- Handles order creation with RLS bypass for staff members
-- ============================================================================

CREATE OR REPLACE FUNCTION create_order(
  p_restaurant_id UUID,
  p_order_data JSONB,
  p_order_items JSONB,
  p_staff_id UUID DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_auto_create_kot BOOLEAN DEFAULT TRUE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order_id UUID;
  v_order_number TEXT;
  v_order_row orders;
  v_table_id UUID;
  v_order_type TEXT;
  v_kot_id UUID;
  v_result JSONB;
BEGIN
  -- Verify restaurant exists
  IF NOT EXISTS (SELECT 1 FROM restaurants WHERE id = p_restaurant_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Restaurant not found'
    );
  END IF;

  -- Verify staff if staff_id provided
  IF p_staff_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM staff 
      WHERE id = p_staff_id 
      AND restaurant_id = p_restaurant_id 
      AND status = 'active'
    ) THEN
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Staff not authorized or inactive'
      );
    END IF;
  END IF;

  -- Verify owner if user_id provided (without staff_id)
  IF p_user_id IS NOT NULL AND p_staff_id IS NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM restaurants 
      WHERE id = p_restaurant_id 
      AND owner_id = p_user_id
    ) THEN
      RETURN jsonb_build_object(
        'success', false,
        'error', 'User not authorized'
      );
    END IF;
  END IF;

  -- Generate order number if not provided
  v_order_number := COALESCE(p_order_data->>'order_number', NULL);
  IF v_order_number IS NULL THEN
    SELECT generate_order_number(p_restaurant_id) INTO v_order_number;
  END IF;

  -- Extract order type and table_id
  v_order_type := COALESCE(p_order_data->>'order_type', 'dine_in');
  v_table_id := (p_order_data->>'table_id')::UUID;

  -- Insert order
  INSERT INTO orders (
    restaurant_id,
    order_number,
    order_type,
    table_id,
    customer_id,
    staff_id,
    guest_count,
    status,
    payment_status,
    subtotal,
    discount_amount,
    discount_percent,
    discount_reason,
    service_charge,
    tax_amount,
    total_amount,
    paid_amount,
    delivery_address,
    delivery_fee,
    delivery_notes,
    notes,
    kitchen_notes,
    created_at,
    updated_at
  ) VALUES (
    p_restaurant_id,
    v_order_number,
    v_order_type,
    v_table_id,
    (p_order_data->>'customer_id')::UUID,
    p_staff_id,
    COALESCE((p_order_data->>'guest_count')::INT, 1),
    COALESCE(p_order_data->>'status', 'pending'),
    COALESCE(p_order_data->>'payment_status', 'unpaid'),
    COALESCE((p_order_data->>'subtotal')::DECIMAL, 0),
    COALESCE((p_order_data->>'discount_amount')::DECIMAL, 0),
    (p_order_data->>'discount_percent')::DECIMAL,
    p_order_data->>'discount_reason',
    COALESCE((p_order_data->>'service_charge')::DECIMAL, 0),
    COALESCE((p_order_data->>'tax_amount')::DECIMAL, 0),
    COALESCE((p_order_data->>'total_amount')::DECIMAL, 0),
    COALESCE((p_order_data->>'paid_amount')::DECIMAL, 0),
    CASE WHEN p_order_data->>'delivery_address' IS NOT NULL 
         THEN (p_order_data->>'delivery_address')::JSONB 
         ELSE NULL END,
    (p_order_data->>'delivery_fee')::DECIMAL,
    p_order_data->>'delivery_notes',
    p_order_data->>'notes',
    p_order_data->>'kitchen_notes',
    NOW(),
    NOW()
  )
  RETURNING * INTO v_order_row;
  
  v_order_id := v_order_row.id;

  -- Update table status to 'occupied' if table_id is provided and order_type is dine_in
  IF v_table_id IS NOT NULL AND v_order_type = 'dine_in' THEN
    UPDATE tables
    SET status = 'occupied',
        updated_at = NOW()
    WHERE id = v_table_id
      AND restaurant_id = p_restaurant_id;
  END IF;

  -- Insert order items
  IF p_order_items IS NOT NULL AND jsonb_array_length(p_order_items) > 0 THEN
    INSERT INTO order_items (
      order_id,
      menu_item_id,
      item_name,
      quantity,
      unit_price,
      total_price,
      addons,
      addons_total,
      notes,
      status,
      serve_status,
      served_qty,
      created_at,
      updated_at
    )
    SELECT
      v_order_id,
      (item->>'menu_item_id')::UUID,
      item->>'item_name',
      COALESCE((item->>'quantity')::INT, 1),
      COALESCE((item->>'unit_price')::DECIMAL, 0),
      COALESCE((item->>'total_price')::DECIMAL, 0),
      CASE WHEN item->>'addons' IS NOT NULL 
           THEN (item->>'addons')::JSONB 
           ELSE NULL END,
      COALESCE((item->>'addons_total')::DECIMAL, 0),
      item->>'notes',
      COALESCE(item->>'status', 'pending'),
      COALESCE(item->>'serve_status', 'NOT_SERVED'),
      COALESCE((item->>'served_qty')::INT, 0),
      NOW(),
      NOW()
    FROM jsonb_array_elements(p_order_items) AS item;
  END IF;

  -- Auto-create KOT if enabled
  IF p_auto_create_kot AND p_order_items IS NOT NULL AND jsonb_array_length(p_order_items) > 0 THEN
    -- Get the first menu item's department (or default department)
    DECLARE
      v_department_id UUID;
      v_kot_number TEXT;
    BEGIN
      -- Try to get department from first menu item
      SELECT department_id INTO v_department_id
      FROM menu_items
      WHERE id = ((p_order_items->0->>'menu_item_id')::UUID)
        AND restaurant_id = p_restaurant_id
      LIMIT 1;

      -- If no department found, get default department for restaurant
      IF v_department_id IS NULL THEN
        SELECT id INTO v_department_id
        FROM departments
        WHERE restaurant_id = p_restaurant_id
          AND is_default = true
        LIMIT 1;
      END IF;

      -- Generate KOT number (simple sequential: KOT-001, KOT-002, etc.)
      SELECT COALESCE(
        'KOT-' || LPAD(
          (COALESCE(MAX(CAST(REGEXP_REPLACE(kot_number, '^KOT-', '', 'g') AS INTEGER)), 0) + 1)::TEXT,
          3,
          '0'
        ),
        'KOT-001'
      ) INTO v_kot_number
      FROM kot
      WHERE restaurant_id = p_restaurant_id
        AND kot_number ~ '^KOT-[0-9]+$';

      -- Create KOT
      INSERT INTO kot (
        restaurant_id,
        order_id,
        department_id,
        kot_number,
        status,
        priority,
        created_by,
        created_at,
        updated_at
      ) VALUES (
        p_restaurant_id,
        v_order_id,
        v_department_id,
        v_kot_number,
        'pending',
        'normal',
        p_staff_id,
        NOW(),
        NOW()
      )
      RETURNING id INTO v_kot_id;

      -- Update order items with kot_id
      UPDATE order_items
      SET kot_id = v_kot_id,
          sent_to_kitchen_at = NOW(),
          updated_at = NOW()
      WHERE order_id = v_order_id
        AND kot_id IS NULL;
    END;
  END IF;

  -- Fetch the complete order with items
  SELECT to_jsonb(o.*) INTO v_result
  FROM (
    SELECT 
      o.*,
      COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'id', oi.id,
            'order_id', oi.order_id,
            'menu_item_id', oi.menu_item_id,
            'kot_id', oi.kot_id,
            'item_name', oi.item_name,
            'quantity', oi.quantity,
            'unit_price', oi.unit_price,
            'total_price', oi.total_price,
            'addons', oi.addons,
            'addons_total', oi.addons_total,
            'notes', oi.notes,
            'status', oi.status,
            'serve_status', oi.serve_status,
            'served_qty', oi.served_qty,
            'sent_to_kitchen_at', oi.sent_to_kitchen_at,
            'ready_at', oi.ready_at,
            'served_at', oi.served_at,
            'created_at', oi.created_at,
            'updated_at', oi.updated_at
          )
        ) FILTER (WHERE oi.id IS NOT NULL),
        '[]'::jsonb
      ) AS order_items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.id = v_order_id
    GROUP BY o.id
  ) o;

  -- Return success with order data
  RETURN jsonb_build_object(
    'success', true,
    'order', v_result,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'kot_id', v_kot_id
  );

EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Grant execute permission to anon and authenticated roles
GRANT EXECUTE ON FUNCTION create_order TO anon, authenticated;

