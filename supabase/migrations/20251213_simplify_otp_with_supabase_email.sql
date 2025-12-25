-- ============================================================================
-- SIMPLIFIED OTP SYSTEM - Works with Supabase Email Verification
-- ============================================================================

-- Function to create OTP when user signs up (called from trigger)
CREATE OR REPLACE FUNCTION create_otp_on_signup()
RETURNS TRIGGER AS $$
DECLARE
  v_otp_code TEXT;
BEGIN
  -- Generate 4-digit OTP
  v_otp_code := LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
  
  -- Store OTP in user metadata so it can be included in email template
  -- Supabase email templates can access user metadata
  UPDATE auth.users
  SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || 
      jsonb_build_object('otp_code', v_otp_code, 'otp_created_at', NOW()::text)
  WHERE id = NEW.id;
  
  -- Also store in our OTP table for verification
  INSERT INTO public.email_otp_verifications (
    email,
    otp_code,
    user_id,
    purpose,
    expires_at
  )
  VALUES (
    NEW.email,
    v_otp_code,
    NEW.id,
    'email_verification',
    NOW() + INTERVAL '10 minutes'
  )
  ON CONFLICT DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to generate OTP when user signs up
DROP TRIGGER IF EXISTS on_user_signup_create_otp ON auth.users;
CREATE TRIGGER on_user_signup_create_otp
  AFTER INSERT ON auth.users
  FOR EACH ROW
  WHEN (NEW.email IS NOT NULL)
  EXECUTE FUNCTION create_otp_on_signup();

-- Function to get OTP for email (for use in email templates)
CREATE OR REPLACE FUNCTION get_user_otp(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_otp TEXT;
BEGIN
  SELECT otp_code INTO v_otp
  FROM public.email_otp_verifications
  WHERE user_id = p_user_id
    AND purpose = 'email_verification'
    AND verified_at IS NULL
    AND expires_at > NOW()
  ORDER BY created_at DESC
  LIMIT 1;
  
  RETURN COALESCE(v_otp, '');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
