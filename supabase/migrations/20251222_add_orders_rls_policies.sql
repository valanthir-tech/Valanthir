-- RLS policies for orders, order_items and kot
-- Allow restaurant owner and active staff to manage their own orders and KOTs.

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kot ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid duplicates
DROP POLICY IF EXISTS "Owner and staff can manage orders" ON public.orders;
DROP POLICY IF EXISTS "Owner and staff can manage order_items" ON public.order_items;
DROP POLICY IF EXISTS "Owner and staff can manage kot" ON public.kot;

-- Helper condition is duplicated in USING/WITH CHECK

-- Orders
CREATE POLICY "Owner and staff can manage orders"
ON public.orders
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = orders.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = orders.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = orders.restaurant_id
      AND r.owner_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.staff s
    WHERE s.restaurant_id = orders.restaurant_id
      AND s.user_id = auth.uid()
      AND s.status = 'active'
  )
);

-- Order Items
CREATE POLICY "Owner and staff can manage order_items"
ON public.order_items
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.restaurants r ON r.id = o.restaurant_id
    WHERE o.id = order_items.order_id
      AND (
        r.owner_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
            AND s.user_id = auth.uid()
            AND s.status = 'active'
        )
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.restaurants r ON r.id = o.restaurant_id
    WHERE o.id = order_items.order_id
      AND (
        r.owner_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
            AND s.user_id = auth.uid()
            AND s.status = 'active'
        )
      )
  )
);

-- KOT
CREATE POLICY "Owner and staff can manage kot"
ON public.kot
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.restaurants r ON r.id = o.restaurant_id
    WHERE o.id = kot.order_id
      AND (
        r.owner_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
            AND s.user_id = auth.uid()
            AND s.status = 'active'
        )
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.restaurants r ON r.id = o.restaurant_id
    WHERE o.id = kot.order_id
      AND (
        r.owner_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
            AND s.user_id = auth.uid()
            AND s.status = 'active'
        )
      )
  )
);


