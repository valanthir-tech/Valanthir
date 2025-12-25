-- ============================================================================
-- ADD PARTIAL SERVE FUNCTIONALITY
-- Date: December 10, 2025
-- 
-- This migration adds support for partial serving of order items:
-- - serve_status: NOT_SERVED | PARTIALLY_SERVED | SERVED
-- - served_qty: Tracks how many items have been served
-- ============================================================================

-- ============================================================================
-- ADD PARTIAL SERVE FIELDS TO ORDER_ITEMS
-- ============================================================================

-- Add serve_status column
ALTER TABLE public.order_items
ADD COLUMN IF NOT EXISTS serve_status VARCHAR(20) DEFAULT 'NOT_SERVED' 
  CHECK (serve_status IN ('NOT_SERVED', 'PARTIALLY_SERVED', 'SERVED'));

-- Add served_qty column
ALTER TABLE public.order_items
ADD COLUMN IF NOT EXISTS served_qty INT DEFAULT 0;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_order_items_serve_status 
ON public.order_items(serve_status);

-- Add index for served_qty queries
CREATE INDEX IF NOT EXISTS idx_order_items_served_qty 
ON public.order_items(served_qty);

-- ============================================================================
-- UPDATE EXISTING DATA
-- ============================================================================

-- Update existing served items
UPDATE public.order_items
SET 
  serve_status = 'SERVED',
  served_qty = quantity
WHERE status = 'served' AND served_at IS NOT NULL;

-- Update items that are ready but not served
UPDATE public.order_items
SET 
  serve_status = 'NOT_SERVED',
  served_qty = 0
WHERE status IN ('pending', 'sent', 'preparing', 'ready') 
  AND (serve_status IS NULL OR served_qty IS NULL);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON COLUMN public.order_items.serve_status IS 'Serving status: NOT_SERVED, PARTIALLY_SERVED, or SERVED';
COMMENT ON COLUMN public.order_items.served_qty IS 'Number of items that have been served (0 to quantity)';

