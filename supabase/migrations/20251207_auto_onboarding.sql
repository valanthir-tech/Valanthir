-- Automate User Onboarding via Triggers
-- This removes the need for a separate Onboarding page by creating necessary resources automatically.

-- 1. Create a function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_org_id UUID;
  v_full_name TEXT;
BEGIN
  -- 1. Create Profile
  -- Extract metadata or use defaults
  v_full_name := COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'New User');
  
  INSERT INTO public.profiles (id, email, full_name, avatar_url, is_super_admin)
  VALUES (
    new.id,
    new.email,
    v_full_name,
    new.raw_user_meta_data->>'avatar_url',
    FALSE
  );

  -- 2. Create Organization with a temporary name
  -- User will set up restaurant name during setup, so we use a placeholder
  INSERT INTO public.organizations (name, slug, owner_id, email)
  VALUES (
    'My Organization',
    'org-' || substr(md5(random()::text), 1, 12), -- Ensure unique slug
    new.id,
    new.email
  )
  RETURNING id INTO v_org_id;

  -- 3. Create Organization Member (Owner)
  INSERT INTO public.organization_members (organization_id, user_id, role)
  VALUES (v_org_id, new.id, 'owner');

  -- NOTE: Restaurant is NOT created automatically
  -- User must complete restaurant setup to create restaurant
  -- This ensures dashboard remains locked until setup is completed

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Helper function for slugify (if not exists)
CREATE OR REPLACE FUNCTION public.slugify(value TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(regexp_replace(regexp_replace(value, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 3. Create the Trigger on auth.users
-- Note: We need to drop it first if it exists to avoid conflicts
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
