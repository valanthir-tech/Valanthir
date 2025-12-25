-- ============================================================================
-- ADD STAFF_LOGIN RPC FUNCTION
-- Authenticates staff with email + PIN (server-side verification)
-- ============================================================================

-- Create extension if not exists for crypt functionality
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create auth_rate_limits table if not exists
CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL,
  failed_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMPTZ,
  last_attempt_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(email)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_email 
  ON public.auth_rate_limits(email);

-- Function to check rate limiting
CREATE OR REPLACE FUNCTION check_rate_limit(p_email VARCHAR)
RETURNS BOOLEAN AS $$
DECLARE
  v_rate_limit RECORD;
BEGIN
  SELECT * INTO v_rate_limit FROM public.auth_rate_limits WHERE email = p_email;
  
  IF v_rate_limit.id IS NULL THEN
    RETURN TRUE; -- No limit found, allow
  END IF;
  
  -- Check if locked
  IF v_rate_limit.locked_until IS NOT NULL AND v_rate_limit.locked_until > NOW() THEN
    RETURN FALSE; -- Still locked
  END IF;
  
  -- Unlock if lock period expired
  IF v_rate_limit.locked_until IS NOT NULL AND v_rate_limit.locked_until <= NOW() THEN
    UPDATE public.auth_rate_limits 
    SET failed_attempts = 0, locked_until = NULL
    WHERE email = p_email;
    RETURN TRUE;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record failed login attempt
CREATE OR REPLACE FUNCTION record_failed_login(p_email VARCHAR)
RETURNS VOID AS $$
DECLARE
  v_rate_limit RECORD;
BEGIN
  SELECT * INTO v_rate_limit FROM public.auth_rate_limits WHERE email = p_email;
  
  IF v_rate_limit.id IS NULL THEN
    -- Create new rate limit record
    INSERT INTO public.auth_rate_limits (email, failed_attempts, last_attempt_at)
    VALUES (p_email, 1, NOW());
  ELSE
    -- Update existing record
    UPDATE public.auth_rate_limits 
    SET 
      failed_attempts = failed_attempts + 1,
      locked_until = CASE 
        WHEN failed_attempts >= 4 THEN NOW() + INTERVAL '15 minutes'
        ELSE NULL
      END,
      last_attempt_at = NOW(),
      updated_at = NOW()
    WHERE email = p_email;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reset failed attempts on successful login
CREATE OR REPLACE FUNCTION reset_failed_logins(p_email VARCHAR)
RETURNS VOID AS $$
BEGIN
  UPDATE public.auth_rate_limits 
  SET 
    failed_attempts = 0,
    locked_until = NULL,
    updated_at = NOW()
  WHERE email = p_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Main staff login RPC function
CREATE OR REPLACE FUNCTION staff_login(
  p_email TEXT,
  p_pin TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_staff RECORD;
  v_pin_hash TEXT;
  v_is_valid_pin BOOLEAN;
  v_normalized_email VARCHAR;
  v_is_rate_limited BOOLEAN;
BEGIN
  -- Normalize email
  v_normalized_email := LOWER(TRIM(p_email));
  
  -- Validate inputs
  IF v_normalized_email = '' OR p_pin = '' THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Email and PIN are required'
    );
  END IF;
  
  -- Validate PIN format (must be exactly 6 digits)
  IF LENGTH(p_pin) != 6 OR NOT (p_pin ~ '^[0-9]+$') THEN
    PERFORM record_failed_login(v_normalized_email);
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'PIN must be exactly 6 digits'
    );
  END IF;
  
  -- Check rate limiting
  v_is_rate_limited := NOT check_rate_limit(v_normalized_email);
  IF v_is_rate_limited THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Too many failed attempts. Please try again later.'
    );
  END IF;
  
  -- Fetch staff record by email
  SELECT 
    s.id,
    s.restaurant_id,
    s.user_id,
    s.display_name,
    s.email,
    s.pin_hash,
    s.role_id,
    s.status,
    r.name as restaurant_name,
    ro.name as role_name
  INTO v_staff
  FROM public.staff s
  LEFT JOIN public.restaurants r ON s.restaurant_id = r.id
  LEFT JOIN public.roles ro ON s.role_id = ro.id
  WHERE LOWER(TRIM(s.email)) = v_normalized_email
  AND s.status = 'active'
  LIMIT 1;
  
  -- Check if staff found
  IF v_staff.id IS NULL THEN
    PERFORM record_failed_login(v_normalized_email);
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Invalid email or PIN'
    );
  END IF;
  
  -- Verify PIN using bcrypt
  -- The pin_hash is stored as bcrypt hash, we need to compare
  IF v_staff.pin_hash IS NULL THEN
    PERFORM record_failed_login(v_normalized_email);
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Invalid email or PIN'
    );
  END IF;
  
  -- Use crypt to verify PIN
  v_is_valid_pin := (v_staff.pin_hash = crypt(p_pin, v_staff.pin_hash));
  
  IF NOT v_is_valid_pin THEN
    PERFORM record_failed_login(v_normalized_email);
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Invalid email or PIN'
    );
  END IF;
  
  -- PIN is valid - reset rate limit
  PERFORM reset_failed_logins(v_normalized_email);
  
  -- Log staff activity (non-blocking) - Use activity_logs instead of staff_activity_log
  BEGIN
    INSERT INTO public.activity_logs (
      restaurant_id,
      staff_id,
      action,
      entity_type,
      metadata
    )
    VALUES (
      v_staff.restaurant_id,
      v_staff.id,
      'staff_login',
      'staff',
      jsonb_build_object(
        'timestamp', NOW(),
        'email', v_staff.email
      )
    );
  EXCEPTION WHEN OTHERS THEN
    -- Activity logging failed, but don't fail the login
    NULL;
  END;
  
  -- Return success with staff data
  RETURN jsonb_build_object(
    'success', TRUE,
    'staff_id', v_staff.id,
    'restaurant_id', v_staff.restaurant_id,
    'user_id', v_staff.user_id,
    'display_name', v_staff.display_name,
    'email', v_staff.email,
    'role_id', v_staff.role_id,
    'pin_hash', v_staff.pin_hash,
    'restaurant_name', v_staff.restaurant_name,
    'role_name', v_staff.role_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to anon and authenticated users
GRANT EXECUTE ON FUNCTION public.staff_login(TEXT, TEXT) TO anon, authenticated;

-- Grant usage on helper functions
GRANT EXECUTE ON FUNCTION public.check_rate_limit(VARCHAR) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_failed_login(VARCHAR) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reset_failed_logins(VARCHAR) TO anon, authenticated;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$ BEGIN 
  RAISE NOTICE 'staff_login RPC function created successfully!';
  RAISE NOTICE 'Rate limiting enabled: 5 failed attempts = 15 minute lockout';
END $$;
