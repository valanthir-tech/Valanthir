-- ============================================================================
-- OTP VERIFICATION SYSTEM
-- 4-digit OTP for email verification during signup
-- ============================================================================

-- Create OTP verification table
CREATE TABLE IF NOT EXISTS public.email_otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  otp_code TEXT NOT NULL, -- 4-digit code
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL DEFAULT 'email_verification', -- 'email_verification', 'password_reset', etc.
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '10 minutes'),
  verified_at TIMESTAMPTZ,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_email_otp_email ON public.email_otp_verifications(email);
CREATE INDEX IF NOT EXISTS idx_email_otp_code ON public.email_otp_verifications(otp_code);
CREATE INDEX IF NOT EXISTS idx_email_otp_user_id ON public.email_otp_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_email_otp_expires_at ON public.email_otp_verifications(expires_at);

-- Create function to generate 4-digit OTP
CREATE OR REPLACE FUNCTION generate_otp_code()
RETURNS TEXT AS $$
BEGIN
  -- Generate a random 4-digit code (0000-9999)
  RETURN LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create function to create OTP verification
CREATE OR REPLACE FUNCTION create_otp_verification(
  p_email TEXT,
  p_user_id UUID DEFAULT NULL,
  p_purpose TEXT DEFAULT 'email_verification'
)
RETURNS TABLE(
  id UUID,
  email TEXT,
  otp_code TEXT,
  expires_at TIMESTAMPTZ
) AS $$
DECLARE
  v_otp_code TEXT;
  v_expires_at TIMESTAMPTZ;
BEGIN
  -- Generate 4-digit OTP
  v_otp_code := generate_otp_code();
  v_expires_at := NOW() + INTERVAL '10 minutes';
  
  -- Invalidate any existing unverified OTPs for this email and purpose
  UPDATE public.email_otp_verifications
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE email = p_email
    AND purpose = p_purpose
    AND verified_at IS NULL
    AND expires_at > NOW();
  
  -- Insert new OTP
  INSERT INTO public.email_otp_verifications (
    email,
    otp_code,
    user_id,
    purpose,
    expires_at
  )
  VALUES (
    p_email,
    v_otp_code,
    p_user_id,
    p_purpose,
    v_expires_at
  )
  RETURNING 
    email_otp_verifications.id,
    email_otp_verifications.email,
    email_otp_verifications.otp_code,
    email_otp_verifications.expires_at
  INTO 
    id,
    email,
    otp_code,
    expires_at;
  
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to verify OTP
CREATE OR REPLACE FUNCTION verify_otp_code(
  p_email TEXT,
  p_otp_code TEXT,
  p_purpose TEXT DEFAULT 'email_verification'
)
RETURNS TABLE(
  success BOOLEAN,
  user_id UUID,
  message TEXT
) AS $$
DECLARE
  v_otp_record RECORD;
  v_user_id UUID;
BEGIN
  -- Find the most recent unverified OTP for this email
  SELECT 
    id,
    otp_code,
    user_id,
    expires_at,
    verified_at,
    attempts,
    max_attempts
  INTO v_otp_record
  FROM public.email_otp_verifications
  WHERE email = p_email
    AND purpose = p_purpose
    AND verified_at IS NULL
    AND expires_at > NOW()
  ORDER BY created_at DESC
  LIMIT 1;
  
  -- Check if OTP exists
  IF v_otp_record IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, 'OTP not found or expired'::TEXT;
    RETURN;
  END IF;
  
  -- Check if max attempts exceeded
  IF v_otp_record.attempts >= v_otp_record.max_attempts THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, 'Maximum verification attempts exceeded'::TEXT;
    RETURN;
  END IF;
  
  -- Increment attempts
  UPDATE public.email_otp_verifications
  SET attempts = attempts + 1,
      updated_at = NOW()
  WHERE id = v_otp_record.id;
  
  -- Verify OTP code
  IF v_otp_record.otp_code = p_otp_code THEN
    -- Mark as verified
    UPDATE public.email_otp_verifications
    SET verified_at = NOW(),
        updated_at = NOW()
    WHERE id = v_otp_record.id;
    
    -- Return success
    RETURN QUERY SELECT TRUE, v_otp_record.user_id, 'OTP verified successfully'::TEXT;
  ELSE
    -- Return failure
    RETURN QUERY SELECT FALSE, NULL::UUID, 'Invalid OTP code'::TEXT;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS
ALTER TABLE public.email_otp_verifications ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see their own OTP records
CREATE POLICY "Users can view own OTP verifications"
  ON public.email_otp_verifications
  FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() IN (
    SELECT id FROM auth.users WHERE email = email_otp_verifications.email
  ));

-- RLS Policy: Service role can do everything (for Edge Functions)
-- Note: Edge Functions use service role, so they can bypass RLS

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_email_otp_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_email_otp_updated_at
  BEFORE UPDATE ON public.email_otp_verifications
  FOR EACH ROW
  EXECUTE FUNCTION update_email_otp_updated_at();

-- Cleanup function to remove expired OTPs (can be run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS INTEGER AS $$
DECLARE
  v_deleted_count INTEGER;
BEGIN
  DELETE FROM public.email_otp_verifications
  WHERE expires_at < NOW() - INTERVAL '1 day';
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql;
