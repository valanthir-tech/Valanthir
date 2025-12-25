-- RLS policies for tables after organizations removal
-- Allow restaurant owner and active staff to manage their tables.

-- Enable RLS (safe if already enabled)
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid duplicates
DROP POLICY IF EXISTS "Owner and staff can manage tables" ON public.tables;

-- Full CRUD for owner + active staff
CREATE POLICY "Owner and staff can manage tables"
ON public.tables
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = tables.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = tables.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = tables.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = tables.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
);


