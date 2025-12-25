-- ============================================================================
-- FIX KOT AND ORDER WORKFLOW STATUSES
-- Date: December 9, 2025
-- 
-- This migration fixes the KOT and Order status constraints to match
-- the required workflow:
-- KOT: pending -> sent_to_kitchen -> acknowledged -> preparing -> completed -> served
-- Order: pending -> preparing -> ready -> completed
-- ============================================================================

-- ============================================================================
-- FIX KOT TABLE
-- ============================================================================

-- Drop existing constraint
ALTER TABLE public.kot 
DROP CONSTRAINT IF EXISTS kot_status_check;

-- Add sent_to_kitchen_at column if it doesn't exist
ALTER TABLE public.kot
ADD COLUMN IF NOT EXISTS sent_to_kitchen_at TIMESTAMPTZ;

-- Add served_at column if it doesn't exist (for waiter to mark as served)
ALTER TABLE public.kot
ADD COLUMN IF NOT EXISTS served_at TIMESTAMPTZ;

-- Add served_by column to track who served the order
ALTER TABLE public.kot
ADD COLUMN IF NOT EXISTS served_by UUID REFERENCES staff(id);

-- Recreate constraint with correct statuses
ALTER TABLE public.kot
ADD CONSTRAINT kot_status_check 
CHECK (status IN ('pending', 'sent_to_kitchen', 'acknowledged', 'preparing', 'completed', 'served', 'cancelled'));

-- ============================================================================
-- FIX ORDERS TABLE
-- ============================================================================

-- Drop existing constraint
ALTER TABLE public.orders 
DROP CONSTRAINT IF EXISTS orders_status_check;

-- Recreate constraint with correct statuses (remove 'confirmed' and 'served')
ALTER TABLE public.orders
ADD CONSTRAINT orders_status_check 
CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled'));

-- ============================================================================
-- UPDATE EXISTING DATA
-- ============================================================================

-- Update existing KOTs that are in 'ready' status to 'completed'
-- (since 'ready' is not in the new workflow)
UPDATE public.kot
SET status = 'completed'
WHERE status = 'ready';

-- Update existing orders that are in 'confirmed' status to 'pending'
UPDATE public.orders
SET status = 'pending'
WHERE status = 'confirmed';

-- Update existing orders that are in 'served' status to 'completed'
UPDATE public.orders
SET status = 'completed'
WHERE status = 'served';

-- ============================================================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_kot_status ON public.kot(status);
CREATE INDEX IF NOT EXISTS idx_kot_sent_to_kitchen_at ON public.kot(sent_to_kitchen_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON COLUMN public.kot.sent_to_kitchen_at IS 'Timestamp when KOT was sent to kitchen (auto-set when status changes to sent_to_kitchen)';
COMMENT ON COLUMN public.kot.served_at IS 'Timestamp when KOT was marked as served by waiter';
COMMENT ON COLUMN public.kot.served_by IS 'Staff member who marked the KOT as served';

