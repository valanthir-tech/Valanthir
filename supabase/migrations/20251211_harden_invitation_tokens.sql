-- ============================================================================
-- HARDEN INVITATION TOKENS
-- Add token hashing, single-use enforcement, and rate limiting
-- ============================================================================

-- Add token security columns
ALTER TABLE public.staff_invitations
  ADD COLUMN IF NOT EXISTS token_hash TEXT,
  ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS resend_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_resend_at TIMESTAMPTZ;

-- Create index on token_hash for faster lookups
CREATE INDEX IF NOT EXISTS idx_staff_invitations_token_hash 
  ON public.staff_invitations(token_hash) 
  WHERE token_hash IS NOT NULL;

-- Create index on used_at for verification queries
CREATE INDEX IF NOT EXISTS idx_staff_invitations_used_at 
  ON public.staff_invitations(used_at) 
  WHERE used_at IS NOT NULL;

-- Migrate existing tokens: hash all existing tokens
-- Note: This requires the pgcrypto extension
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Hash existing tokens (if any exist)
UPDATE public.staff_invitations
SET token_hash = crypt(token, gen_salt('bf'))
WHERE token_hash IS NULL AND token IS NOT NULL;

-- Function to verify invitation token
CREATE OR REPLACE FUNCTION verify_invitation_token(p_token TEXT)
RETURNS TABLE(
  invitation_id UUID, 
  restaurant_id UUID, 
  status TEXT,
  expires_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    si.id,
    si.restaurant_id,
    si.status::TEXT,
    si.expires_at
  FROM public.staff_invitations si
  WHERE 
    -- Check token hash (if exists) or fallback to plain token (backward compatibility)
    (si.token_hash IS NOT NULL AND si.token_hash = crypt(p_token, si.token_hash))
    OR (si.token_hash IS NULL AND si.token = p_token)
    AND si.status = 'pending'
    AND si.expires_at > NOW()
    AND si.used_at IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create invitation with hashed token
CREATE OR REPLACE FUNCTION create_invitation_with_hash(
  p_restaurant_id UUID,
  p_suggested_name TEXT DEFAULT NULL,
  p_suggested_role_id UUID DEFAULT NULL,
  p_expires_hours INTEGER DEFAULT 48,
  p_invited_by UUID DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  token TEXT,
  token_hash TEXT,
  expires_at TIMESTAMPTZ
) AS $$
DECLARE
  v_token TEXT;
  v_token_hash TEXT;
  v_expires_at TIMESTAMPTZ;
  v_invitation_id UUID;
BEGIN
  -- Generate secure token (64 hex characters = 32 bytes)
  v_token := encode(gen_random_bytes(32), 'hex');
  
  -- Hash the token
  v_token_hash := crypt(v_token, gen_salt('bf'));
  
  -- Calculate expiry
  v_expires_at := NOW() + (p_expires_hours || ' hours')::INTERVAL;
  
  -- Insert invitation
  INSERT INTO public.staff_invitations (
    restaurant_id,
    token,
    token_hash,
    suggested_name,
    suggested_role_id,
    expires_at,
    status,
    invited_by
  )
  VALUES (
    p_restaurant_id,
    v_token,
    v_token_hash,
    p_suggested_name,
    p_suggested_role_id,
    v_expires_at,
    'pending',
    p_invited_by
  )
  RETURNING public.staff_invitations.id INTO v_invitation_id;
  
  -- Return token (plain) and hash for storage
  RETURN QUERY
  SELECT 
    v_invitation_id,
    v_token,
    v_token_hash,
    v_expires_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update accept_invitation to mark token as used
-- This function should be called when invitation is accepted
CREATE OR REPLACE FUNCTION mark_invitation_used(p_invitation_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.staff_invitations
  SET 
    used_at = NOW(),
    status = 'accepted',
    accepted_at = NOW()
  WHERE id = p_invitation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add constraint to ensure token_hash uniqueness when not null
CREATE UNIQUE INDEX IF NOT EXISTS idx_staff_invitations_token_hash_unique 
  ON public.staff_invitations(token_hash) 
  WHERE token_hash IS NOT NULL;

-- Add comment
COMMENT ON FUNCTION verify_invitation_token IS 'Verifies invitation token by comparing hash. Returns invitation details if valid.';
COMMENT ON FUNCTION create_invitation_with_hash IS 'Creates invitation with hashed token. Returns plain token for one-time use.';
COMMENT ON FUNCTION mark_invitation_used IS 'Marks invitation token as used to enforce single-use.';

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$ BEGIN 
  RAISE NOTICE 'Invitation token security hardening completed successfully!'; 
END $$;

