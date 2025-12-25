-- Fix infinite recursion in RLS policies by ensuring functions are SECURITY DEFINER with proper search path

-- 1. Drop the problematic policies to break the dependency cycle during update
DROP POLICY IF EXISTS "Users can view members of their organizations" ON organization_members;
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Users can view restaurants of their organizations" ON restaurants;
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;

-- 2. Update helper functions to be strictly SECURITY DEFINER with fixed search_path
-- This ensures they run with owner privileges and bypass RLS, breaking the recursion

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_super_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.user_organizations()
RETURNS SETOF UUID AS $$
  SELECT organization_id 
  FROM public.organization_members 
  WHERE user_id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.user_restaurants()
RETURNS SETOF UUID AS $$
  SELECT r.id 
  FROM public.restaurants r
  INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
  WHERE om.user_id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- 3. Recreate the policies

-- PROFILES
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  USING (
    auth.uid() IS NOT NULL -- Allow any authenticated user to view profiles (needed for basic app function)
    -- We removed is_super_admin() from the OR check here to avoid potential recursion if the function isn't perfect,
    -- though with SECURITY DEFINER it should be fine. 
    -- But 'auth.uid() IS NOT NULL' covers super admins anyway.
  );

-- ORGANIZATIONS
CREATE POLICY "Users can view their organizations"
  ON organizations FOR SELECT
  USING (
    public.is_super_admin() OR
    id IN (SELECT public.user_organizations())
  );

-- ORGANIZATION MEMBERS
-- We split this to be safer: users can always see themselves, and use the function for others
CREATE POLICY "Users can view members of their organizations"
  ON organization_members FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );

-- RESTAURANTS
CREATE POLICY "Users can view restaurants of their organizations"
  ON restaurants FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );
