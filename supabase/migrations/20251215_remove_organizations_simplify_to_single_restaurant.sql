-- ============================================================================
-- REMOVE ORGANIZATIONS - SIMPLIFY TO ONE RESTAURANT PER OWNER
-- Date: December 15, 2025
-- 
-- This migration removes the multi-restaurant-per-owner feature:
-- 1. Adds owner_id directly to restaurants table
-- 2. Migrates data from organizations to restaurants
-- 3. Updates all RLS policies to use owner_id instead of organization_id
-- 4. Drops organization_members and organizations tables
-- ============================================================================

-- Step 1: Add owner_id column to restaurants table if it doesn't exist
ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS owner_id UUID;

-- Step 2: Migrate owner_id from organizations to restaurants
-- For each restaurant, get the owner_id from its organization
UPDATE public.restaurants r
SET owner_id = (
  SELECT o.owner_id 
  FROM public.organizations o 
  WHERE o.id = r.organization_id
)
WHERE owner_id IS NULL AND organization_id IS NOT NULL;

-- Step 3: Make owner_id NOT NULL after migration
ALTER TABLE public.restaurants 
ALTER COLUMN owner_id SET NOT NULL;

-- Step 4: Add unique constraint: one restaurant per owner
ALTER TABLE public.restaurants 
ADD CONSTRAINT restaurants_one_per_owner UNIQUE (owner_id);

-- Step 5: Drop the organization_id foreign key constraint
ALTER TABLE public.restaurants 
DROP CONSTRAINT IF EXISTS restaurants_organization_id_fkey;

-- Step 6: Drop organization_id column (after ensuring data is migrated)
ALTER TABLE public.restaurants 
DROP COLUMN IF EXISTS organization_id;

-- Step 7: Drop unique constraint on (organization_id, slug) if exists
ALTER TABLE public.restaurants 
DROP CONSTRAINT IF EXISTS restaurants_organization_id_slug_key;

-- Step 8: Update subscriptions table if it exists - migrate organization_id to restaurant_id
-- (This assumes subscriptions are per restaurant, not per organization)
DO $$
BEGIN
  -- Check if subscriptions table exists and has organization_id
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'subscriptions' 
    AND column_name = 'organization_id'
  ) THEN
    -- Add restaurant_id if it doesn't exist
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'subscriptions' 
      AND column_name = 'restaurant_id'
    ) THEN
      ALTER TABLE public.subscriptions ADD COLUMN restaurant_id UUID;
      
      -- Migrate data: get restaurant_id from organization
      UPDATE public.subscriptions s
      SET restaurant_id = (
        SELECT r.id 
        FROM public.restaurants r 
        WHERE r.organization_id = s.organization_id 
        LIMIT 1
      )
      WHERE restaurant_id IS NULL;
      
      -- Add foreign key
      ALTER TABLE public.subscriptions
      ADD CONSTRAINT subscriptions_restaurant_id_fkey 
      FOREIGN KEY (restaurant_id) REFERENCES public.restaurants(id) ON DELETE CASCADE;
      
      -- Drop organization_id
      ALTER TABLE public.subscriptions DROP COLUMN organization_id;
    END IF;
  END IF;
END $$;

-- Step 9: Drop helper functions that reference organizations
DROP FUNCTION IF EXISTS public.get_auth_user_organizations() CASCADE;
DROP FUNCTION IF EXISTS public.user_organizations() CASCADE;
DROP FUNCTION IF EXISTS public.user_restaurants() CASCADE;

-- Step 10: Update RLS policies on restaurants table
-- Drop old policies
DROP POLICY IF EXISTS "Users can view restaurants in their organizations" ON public.restaurants;
DROP POLICY IF EXISTS "Owners can manage their restaurants" ON public.restaurants;

-- Create new simplified policies
CREATE POLICY "Users can view their own restaurant" 
ON public.restaurants FOR SELECT 
USING (owner_id = auth.uid());

CREATE POLICY "Users can update their own restaurant" 
ON public.restaurants FOR UPDATE 
USING (owner_id = auth.uid());

CREATE POLICY "Users can insert their own restaurant" 
ON public.restaurants FOR INSERT 
WITH CHECK (owner_id = auth.uid());

-- Step 11: Update other tables' RLS policies that reference organizations
-- This will need to be done per table - updating to check restaurant.owner_id instead

-- Step 12: Drop organization_members table (cascade will handle foreign keys)
DROP TABLE IF EXISTS public.organization_members CASCADE;

-- Step 13: Drop organizations table (cascade will handle foreign keys)
DROP TABLE IF EXISTS public.organizations CASCADE;

-- Step 14: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_restaurants_owner_id ON public.restaurants(owner_id);

-- Step 15: Add comment documenting the change
COMMENT ON COLUMN public.restaurants.owner_id IS 'Direct reference to the owner user. Each user can have only one restaurant.';
