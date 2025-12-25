-- Add RLS policies for menu_items and menu_categories after organizations removal
-- This ensures owners (and active staff) can manage their own menu data.

-- Enable RLS explicitly (safe if already enabled)
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies to avoid duplicates during re-runs
DROP POLICY IF EXISTS "Owner and staff can manage menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Owner and staff can view menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Owner and staff can manage menu categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Owner and staff can view menu categories" ON public.menu_categories;

-- Helper condition: current user is owner or active staff for the restaurant
-- (duplicated in USING / WITH CHECK because Postgres doesn't support policy-level variables)

-- Menu Items: full CRUD for owner and active staff
CREATE POLICY "Owner and staff can manage menu items"
ON public.menu_items
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = menu_items.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = menu_items.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = menu_items.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = menu_items.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
);

-- Menu Categories: full CRUD for owner and active staff
CREATE POLICY "Owner and staff can manage menu categories"
ON public.menu_categories
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = menu_categories.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = menu_categories.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = menu_categories.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = menu_categories.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
);


