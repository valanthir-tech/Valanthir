-- Cleanup Data Migration
-- Deletes all app data while preserving the superadmin account

-- 1. Delete all organizations
-- This will cascade to:
-- - restaurants
-- - organization_members
-- - departments
-- - staff
-- - menu_categories (and items, addons)
-- - spaces (and tables)
-- - customers (if linked to org/restaurant)
-- - orders (and items)
-- - etc.
DELETE FROM public.organizations;

-- 2. Delete all profiles EXCEPT the superadmin
-- We identify the superadmin by the is_super_admin flag
DELETE FROM public.profiles 
WHERE is_super_admin = FALSE;
