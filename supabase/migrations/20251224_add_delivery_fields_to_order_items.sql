-- Migration: Add delivery tracking fields to order_items table
-- This adds fields to track which waiter is serving items
-- Date: 2025-12-24

-- ============================================================================
-- ADD DELIVERY TRACKING FIELDS TO order_items
-- ============================================================================

ALTER TABLE order_items 
  ADD COLUMN IF NOT EXISTS picked_up_by UUID REFERENCES staff(id),
  ADD COLUMN IF NOT EXISTS picked_up_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS delivered_by UUID REFERENCES staff(id),
  ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP WITH TIME ZONE;

-- ============================================================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_order_items_picked_up_by 
  ON order_items(picked_up_by) WHERE picked_up_by IS NOT NULL;
  
CREATE INDEX IF NOT EXISTS idx_order_items_delivered_by 
  ON order_items(delivered_by) WHERE delivered_by IS NOT NULL;

-- ============================================================================
-- ADD COMMENTS
-- ============================================================================

COMMENT ON COLUMN order_items.picked_up_by IS 'Staff member who picked up this item from kitchen';
COMMENT ON COLUMN order_items.picked_up_at IS 'Timestamp when item was picked up from kitchen';
COMMENT ON COLUMN order_items.delivered_by IS 'Staff member who delivered this item to customer';
COMMENT ON COLUMN order_items.delivered_at IS 'Timestamp when item was delivered to customer';

