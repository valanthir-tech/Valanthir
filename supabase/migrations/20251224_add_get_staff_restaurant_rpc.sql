-- ============================================================================
-- ADD GET_STAFF_RESTAURANT RPC FUNCTION
-- Allows staff to get their restaurant data without Supabase user session
-- Bypasses RLS by using SECURITY DEFINER
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_staff_restaurant(p_staff_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_restaurant RECORD;
  v_staff RECORD;
BEGIN
  -- Verify staff exists and is active
  SELECT id, restaurant_id, status INTO v_staff
  FROM public.staff
  WHERE id = p_staff_id
  AND status = 'active'
  LIMIT 1;
  
  IF v_staff.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Staff not found or inactive'
    );
  END IF;
  
  -- Get restaurant data
  SELECT * INTO v_restaurant
  FROM public.restaurants
  WHERE id = v_staff.restaurant_id
  LIMIT 1;
  
  IF v_restaurant.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Restaurant not found'
    );
  END IF;
  
  -- Return restaurant data
  RETURN jsonb_build_object(
    'success', TRUE,
    'id', v_restaurant.id,
    'name', v_restaurant.name,
    'slug', v_restaurant.slug,
    'email', v_restaurant.email,
    'phone', v_restaurant.phone,
    'address', v_restaurant.address,
    'currency', v_restaurant.currency,
    'settings', v_restaurant.settings,
    'status', v_restaurant.status,
    'created_at', v_restaurant.created_at,
    'updated_at', v_restaurant.updated_at
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to anon and authenticated users
GRANT EXECUTE ON FUNCTION public.get_staff_restaurant(UUID) TO anon, authenticated;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$ BEGIN 
  RAISE NOTICE 'get_staff_restaurant RPC function created successfully!';
  RAISE NOTICE 'Staff can now fetch restaurant data without Supabase user session.';
END $$;

