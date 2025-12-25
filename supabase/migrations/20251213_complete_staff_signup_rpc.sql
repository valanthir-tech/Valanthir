-- Migration: Create RPC function to complete staff signup from invitation
-- This function bypasses RLS to allow unauthenticated staff creation
-- Date: 2025-12-13

-- Function to complete staff signup from invitation
CREATE OR REPLACE FUNCTION public.complete_staff_signup(
  p_token TEXT,
  p_email TEXT,
  p_display_name TEXT,
  p_phone TEXT DEFAULT NULL,
  p_pin TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_invitation RECORD;
  v_staff RECORD;
  v_role RECORD;
  v_role_id UUID;
  v_pin_hash TEXT;
  v_staff_id UUID;
  v_normalized_email VARCHAR;
  v_restaurant_name TEXT;
  v_role_name TEXT;
BEGIN
  -- Normalize email
  v_normalized_email := LOWER(TRIM(p_email));
  
  -- Validate inputs
  IF v_normalized_email = '' OR p_display_name = '' THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Email and display name are required'
    );
  END IF;
  
  -- Validate PIN if provided (must be exactly 6 digits)
  IF p_pin IS NOT NULL AND p_pin != '' THEN
    IF LENGTH(p_pin) != 6 OR NOT (p_pin ~ '^[0-9]+$') THEN
      RETURN jsonb_build_object(
        'success', FALSE,
        'error', 'PIN must be exactly 6 digits'
      );
    END IF;
    
    -- Hash PIN using bcrypt
    v_pin_hash := crypt(p_pin, gen_salt('bf'));
  END IF;
  
  -- Step 1: Verify invitation token
  SELECT 
    si.id,
    si.restaurant_id,
    si.suggested_role_id,
    si.status,
    si.expires_at,
    si.used_at,
    r.name as restaurant_name
  INTO v_invitation
  FROM public.staff_invitations si
  LEFT JOIN public.restaurants r ON si.restaurant_id = r.id
  WHERE 
    -- Check token hash (if exists) or fallback to plain token (backward compatibility)
    ((si.token_hash IS NOT NULL AND si.token_hash = crypt(p_token, si.token_hash))
     OR (si.token_hash IS NULL AND si.token = p_token))
    AND si.status = 'pending'
    AND si.expires_at > NOW()
    AND si.used_at IS NULL
  LIMIT 1;
  
  IF v_invitation.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Invalid or expired invitation'
    );
  END IF;
  
  v_restaurant_name := v_invitation.restaurant_name;
  
  -- Step 2: Check if staff already exists for this restaurant
  SELECT id, status, user_id
  INTO v_staff
  FROM public.staff
  WHERE restaurant_id = v_invitation.restaurant_id
    AND LOWER(TRIM(email)) = v_normalized_email
  LIMIT 1;
  
  IF v_staff.id IS NOT NULL THEN
    IF v_staff.status = 'active' THEN
      RETURN jsonb_build_object(
        'success', FALSE,
        'error', 'You are already a staff member of this restaurant'
      );
    END IF;
    
    -- Update existing pending record
    UPDATE public.staff
    SET 
      display_name = p_display_name,
      phone = p_phone,
      pin_hash = COALESCE(v_pin_hash, pin_hash),
      status = 'active'
    WHERE id = v_staff.id
    RETURNING id INTO v_staff_id;
    
    -- Get role name
    SELECT name INTO v_role_name
    FROM public.roles
    WHERE id = (SELECT role_id FROM public.staff WHERE id = v_staff_id);
    
    -- Mark invitation as used
    UPDATE public.staff_invitations
    SET 
      status = 'accepted',
      used_at = NOW(),
      accepted_by = NULL
    WHERE id = v_invitation.id;
    
    -- Log activity (non-blocking)
    BEGIN
      INSERT INTO public.activity_logs (
        restaurant_id,
        staff_id,
        action,
        entity_type,
        metadata
      )
      VALUES (
        v_invitation.restaurant_id,
        v_staff_id,
        'staff_invitation_accepted',
        'staff',
        jsonb_build_object(
          'timestamp', NOW(),
          'email', v_normalized_email,
          'invitation_id', v_invitation.id
        )
      );
    EXCEPTION WHEN OTHERS THEN
      -- Activity logging failed, but don't fail the signup
      NULL;
    END;
    
    RETURN jsonb_build_object(
      'success', TRUE,
      'staff_id', v_staff_id,
      'restaurant_name', COALESCE(v_restaurant_name, 'Restaurant'),
      'role_name', COALESCE(v_role_name, 'Staff')
    );
  END IF;
  
  -- Step 3: Get role_id
  v_role_id := v_invitation.suggested_role_id;
  
  IF v_role_id IS NULL THEN
    -- Try to get default role
    SELECT id INTO v_role_id
    FROM public.roles
    WHERE restaurant_id = v_invitation.restaurant_id
      AND is_default = true
    LIMIT 1;
    
    -- If no default role, get any role
    IF v_role_id IS NULL THEN
      SELECT id INTO v_role_id
      FROM public.roles
      WHERE restaurant_id = v_invitation.restaurant_id
      LIMIT 1;
    END IF;
  END IF;
  
  IF v_role_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'No role available for this restaurant. Please contact the restaurant owner.'
    );
  END IF;
  
  -- Get role name
  SELECT name INTO v_role_name
  FROM public.roles
  WHERE id = v_role_id;
  
  -- Step 4: Create staff record (bypasses RLS with SECURITY DEFINER)
  INSERT INTO public.staff (
    restaurant_id,
    user_id,
    role_id,
    display_name,
    email,
    phone,
    pin_hash,
    status
  )
  VALUES (
    v_invitation.restaurant_id,
    NULL, -- NULL initially - will be linked when staff logs in
    v_role_id,
    p_display_name,
    v_normalized_email,
    p_phone,
    v_pin_hash,
    'active'
  )
  RETURNING id INTO v_staff_id;
  
  -- Step 5: Mark invitation as used
  UPDATE public.staff_invitations
  SET 
    status = 'accepted',
    used_at = NOW(),
    accepted_by = NULL
  WHERE id = v_invitation.id;
  
  -- Step 6: Log activity (non-blocking)
  BEGIN
    INSERT INTO public.activity_logs (
      restaurant_id,
      staff_id,
      action,
      entity_type,
      metadata
    )
    VALUES (
      v_invitation.restaurant_id,
      v_staff_id,
      'staff_invitation_accepted',
      'staff',
      jsonb_build_object(
        'timestamp', NOW(),
        'email', v_normalized_email,
        'invitation_id', v_invitation.id
      )
    );
  EXCEPTION WHEN OTHERS THEN
    -- Activity logging failed, but don't fail the signup
    NULL;
  END;
  
  -- Return success
  RETURN jsonb_build_object(
    'success', TRUE,
    'staff_id', v_staff_id,
    'restaurant_name', COALESCE(v_restaurant_name, 'Restaurant'),
    'role_name', COALESCE(v_role_name, 'Staff')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.complete_staff_signup(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- Add comment
COMMENT ON FUNCTION public.complete_staff_signup IS 'Completes staff signup from invitation. Bypasses RLS to allow unauthenticated staff creation. Requires exactly 6 digit PIN.';
