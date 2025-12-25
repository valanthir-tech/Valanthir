-- Fix infinite recursion in RLS policies - Attempt 2
-- 1. Drop existing policies to clear the slate
DROP POLICY IF EXISTS "Users can view members of their organizations" ON organization_members;
DROP POLICY IF EXISTS "Organization owners can add members" ON organization_members;
DROP POLICY IF EXISTS "Organization owners can update members" ON organization_members;
DROP POLICY IF EXISTS "Organization owners can remove members" ON organization_members;

DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Super admins can insert organizations" ON organizations;
DROP POLICY IF EXISTS "Organization owners can update their organization" ON organizations;
DROP POLICY IF EXISTS "Super admins can delete organizations" ON organizations;

-- 2. Create a fresh helper function with explicit owner and security definer
CREATE OR REPLACE FUNCTION public.get_auth_user_organizations()
RETURNS SETOF UUID AS $$
  SELECT organization_id 
  FROM public.organization_members 
  WHERE user_id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

ALTER FUNCTION public.get_auth_user_organizations() OWNER TO postgres;

-- 3. Define Organizations Policies (Split to avoid recursion)

-- Policy 1: Owners can always see their organizations (Direct check, no recursion)
CREATE POLICY "Owners can view their organizations"
  ON organizations FOR SELECT
  USING (owner_id = auth.uid());

-- Policy 2: Members can see organizations (Uses the function)
CREATE POLICY "Members can view their organizations"
  ON organizations FOR SELECT
  USING (
    id IN (SELECT public.get_auth_user_organizations())
  );

-- Policy 3: Super admins
CREATE POLICY "Super admins can view all organizations"
  ON organizations FOR SELECT
  USING (public.is_super_admin());

-- Insert Policy for Organizations
CREATE POLICY "Users can create organizations"
  ON organizations FOR INSERT
  WITH CHECK (
    public.is_super_admin() OR
    owner_id = auth.uid() -- Allow users to create orgs if they set themselves as owner
  );

-- 4. Define Organization Members Policies

-- Select Policy: Users can see members if they are in the org OR if they are the owner of the org
CREATE POLICY "Users can view members of their organizations"
  ON organization_members FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.get_auth_user_organizations()) OR
    EXISTS (SELECT 1 FROM organizations WHERE id = organization_id AND owner_id = auth.uid())
  );

-- Insert Policy: Owners can add members (Relies on organizations table to break recursion)
CREATE POLICY "Organization owners can add members"
  ON organization_members FOR INSERT
  WITH CHECK (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organizations 
      WHERE id = organization_members.organization_id 
      AND owner_id = auth.uid()
    )
  );

-- Update/Delete Policies
CREATE POLICY "Organization owners can update members"
  ON organization_members FOR UPDATE
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organizations 
      WHERE id = organization_members.organization_id 
      AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Organization owners can remove members"
  ON organization_members FOR DELETE
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organizations 
      WHERE id = organization_members.organization_id 
      AND owner_id = auth.uid()
    )
  );
