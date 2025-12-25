-- ============================================================================
-- FIX STAFF TABLE SCHEMA
-- Update staff table to match the expected schema with role_id foreign key
-- ============================================================================

-- Add missing columns to staff table
ALTER TABLE public.staff 
  ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES public.roles(id),
  ADD COLUMN IF NOT EXISTS pin_code VARCHAR(4),
  ADD COLUMN IF NOT EXISTS department VARCHAR(100),
  ADD COLUMN IF NOT EXISTS employment_type VARCHAR(20),
  ADD COLUMN IF NOT EXISTS joined_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS terminated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255);

-- Drop the old role column check constraint if it exists
ALTER TABLE public.staff DROP CONSTRAINT IF EXISTS staff_role_check;

-- Make role_id required (after data migration)
-- First, ensure we have a default role for existing records
DO $$
DECLARE
  default_role_id UUID;
BEGIN
  -- Get or create a default staff role for each restaurant
  FOR default_role_id IN 
    SELECT DISTINCT restaurant_id FROM public.staff WHERE role_id IS NULL
  LOOP
    -- Create a default role if it doesn't exist
    INSERT INTO public.roles (restaurant_id, name, description, color, is_default)
    VALUES (default_role_id, 'Staff', 'Default staff role', '#3B82F6', true)
    ON CONFLICT DO NOTHING;
  END LOOP;
  
  -- Update existing staff records to use default role
  UPDATE public.staff s
  SET role_id = (
    SELECT id FROM public.roles r 
    WHERE r.restaurant_id = s.restaurant_id 
    AND r.is_default = true 
    LIMIT 1
  )
  WHERE role_id IS NULL;
END $$;

-- Now make role_id NOT NULL
ALTER TABLE public.staff ALTER COLUMN role_id SET NOT NULL;

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_staff_role_id ON public.staff(role_id);
CREATE INDEX IF NOT EXISTS idx_staff_restaurant_id ON public.staff(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_staff_user_id ON public.staff(user_id);
CREATE INDEX IF NOT EXISTS idx_staff_status ON public.staff(status);

-- Add comment
COMMENT ON COLUMN public.staff.role_id IS 'Foreign key to roles table';
COMMENT ON COLUMN public.staff.pin_code IS 'Plain text 4-digit PIN for staff login';
COMMENT ON COLUMN public.staff.pin_hash IS 'Hashed PIN for secure storage (legacy)';
COMMENT ON COLUMN public.staff.employment_type IS 'Employment type: full_time, part_time, contract';
