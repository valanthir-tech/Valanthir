-- ============================================================================
-- FIX STAFF INVITATION TOKEN ACCESS FOR UNAUTHENTICATED USERS
-- ============================================================================
-- This allows staff to verify invitation tokens without being logged in
-- Critical for staff joining from new devices or incognito mode
-- ============================================================================

-- Add policy to allow anyone (including unauthenticated users) to verify tokens
-- This is safe because we only allow reading pending, non-expired invitations
CREATE POLICY "Anyone can verify invitation tokens"
  ON public.staff_invitations FOR SELECT
  USING (
    -- Only allow reading pending invitations that haven't expired
    status = 'pending' 
    AND expires_at > NOW()
    AND used_at IS NULL
  );

-- Grant execute permission on helper functions to anon role (unauthenticated users)
GRANT EXECUTE ON FUNCTION public.user_profile() TO anon;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.user_organizations() TO anon;
GRANT EXECUTE ON FUNCTION public.user_restaurants() TO anon;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$ BEGIN 
  RAISE NOTICE 'Staff invitation token access fixed! Unauthenticated users can now verify tokens.';
END $$;

