-- ============================================================================
-- RPC Function: process_payment
-- Handles payment processing with RLS bypass for staff members
-- ============================================================================

CREATE OR REPLACE FUNCTION process_payment(
  p_restaurant_id UUID,
  p_order_id UUID,
  p_payment_method TEXT,
  p_amount DECIMAL,
  p_tender_amount DECIMAL DEFAULT NULL,
  p_change_amount DECIMAL DEFAULT NULL,
  p_reference_number TEXT DEFAULT NULL,
  p_provider_transaction_id TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_staff_id UUID DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_mark_order_completed BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_payment_id UUID;
  v_order RECORD;
  v_tax_amount DECIMAL;
  v_transaction_id UUID;
  v_result JSONB;
BEGIN
  -- Verify restaurant exists
  IF NOT EXISTS (SELECT 1 FROM restaurants WHERE id = p_restaurant_id) THEN
    RAISE EXCEPTION 'Restaurant not found';
  END IF;

  -- Verify order exists and belongs to restaurant
  SELECT * INTO v_order
  FROM orders
  WHERE id = p_order_id AND restaurant_id = p_restaurant_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  -- Verify staff if staff_id provided
  IF p_staff_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM staff 
      WHERE id = p_staff_id 
      AND restaurant_id = p_restaurant_id 
      AND status = 'active'
    ) THEN
      RAISE EXCEPTION 'Staff not authorized';
    END IF;
  END IF;

  -- Verify user if user_id provided (for owners)
  IF p_user_id IS NOT NULL AND p_staff_id IS NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM restaurants 
      WHERE id = p_restaurant_id 
      AND user_id = p_user_id
    ) THEN
      -- Check if user has staff record
      IF NOT EXISTS (
        SELECT 1 FROM staff 
        WHERE user_id = p_user_id 
        AND restaurant_id = p_restaurant_id 
        AND status = 'active'
      ) THEN
        RAISE EXCEPTION 'User not authorized';
      END IF;
    END IF;
  END IF;

  -- Get tax amount from order
  v_tax_amount := COALESCE(v_order.tax_amount, 0);

  -- Insert payment record
  INSERT INTO payments (
    restaurant_id,
    order_id,
    payment_method,
    amount,
    tender_amount,
    change_amount,
    reference_number,
    provider_transaction_id,
    received_by,
    notes,
    status,
    paid_at
  ) VALUES (
    p_restaurant_id,
    p_order_id,
    p_payment_method,
    p_amount,
    p_tender_amount,
    p_change_amount,
    p_reference_number,
    p_provider_transaction_id,
    p_staff_id,
    p_notes,
    'completed',
    NOW()
  )
  RETURNING id INTO v_payment_id;

  -- Create transaction record for revenue tracking
  INSERT INTO transactions (
    restaurant_id,
    order_id,
    payment_id,
    type,
    amount,
    tax_amount,
    transaction_date,
    category,
    description,
    recorded_by
  ) VALUES (
    p_restaurant_id,
    p_order_id,
    v_payment_id,
    'Sales',
    p_amount,
    v_tax_amount,
    CURRENT_DATE,
    COALESCE(v_order.order_type, 'dine_in'),
    'Payment received for order #' || SUBSTRING(p_order_id::TEXT, 1, 8) || ' via ' || p_payment_method,
    p_staff_id
  )
  RETURNING id INTO v_transaction_id;

  -- Update order payment status
  UPDATE orders
  SET 
    payment_status = 'paid',
    paid_amount = p_amount,
    status = CASE 
      WHEN p_mark_order_completed THEN 'completed'
      ELSE status
    END,
    completed_at = CASE 
      WHEN p_mark_order_completed THEN NOW()
      ELSE completed_at
    END
  WHERE id = p_order_id;

  -- If order is marked as completed and it's a dine-in order, update table status
  IF p_mark_order_completed AND v_order.order_type = 'dine_in' AND v_order.table_id IS NOT NULL THEN
    UPDATE tables
    SET status = 'available'
    WHERE id = v_order.table_id;
  END IF;

  -- Return success with payment ID
  v_result := jsonb_build_object(
    'success', true,
    'payment_id', v_payment_id,
    'transaction_id', v_transaction_id
  );

  RETURN v_result;

EXCEPTION
  WHEN OTHERS THEN
    -- Return error
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Grant execute permission to authenticated users and anon (for staff)
GRANT EXECUTE ON FUNCTION process_payment TO authenticated, anon;

-- Add comment
COMMENT ON FUNCTION process_payment IS 'Processes a payment for an order, creates payment and transaction records, and updates order status. Bypasses RLS for staff members.';

