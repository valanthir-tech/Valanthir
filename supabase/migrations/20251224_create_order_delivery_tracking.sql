-- Migration: Create order_delivery_tracking table
-- This table tracks orders from kitchen completion through waiter pickup to customer delivery
-- Date: 2025-12-24

-- ============================================================================
-- 1. CREATE order_delivery_tracking TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS order_delivery_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  
  status TEXT NOT NULL CHECK (status IN (
    'ready_for_pickup',
    'picked_up',
    'delivered',
    'released'
  )),
  
  picked_up_by UUID REFERENCES staff(id),
  picked_up_at TIMESTAMP WITH TIME ZONE,
  
  delivered_by UUID REFERENCES staff(id),
  delivered_at TIMESTAMP WITH TIME ZONE,
  
  released_by UUID REFERENCES staff(id),
  released_at TIMESTAMP WITH TIME ZONE,
  release_reason TEXT,
  
  wait_time_seconds INTEGER, -- Time between ready and pickup
  delivery_time_seconds INTEGER, -- Time between pickup and delivery
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 2. CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_delivery_tracking_restaurant_status 
  ON order_delivery_tracking(restaurant_id, status);
  
CREATE INDEX IF NOT EXISTS idx_delivery_tracking_order 
  ON order_delivery_tracking(order_id);
  
CREATE INDEX IF NOT EXISTS idx_delivery_tracking_picked_by 
  ON order_delivery_tracking(picked_up_by) WHERE picked_up_by IS NOT NULL;

-- ============================================================================
-- 3. CREATE TRIGGER FOR updated_at
-- ============================================================================

CREATE OR REPLACE FUNCTION update_order_delivery_tracking_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_order_delivery_tracking_updated_at
  BEFORE UPDATE ON order_delivery_tracking
  FOR EACH ROW
  EXECUTE FUNCTION update_order_delivery_tracking_updated_at();

-- ============================================================================
-- 4. ENABLE ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE order_delivery_tracking ENABLE ROW LEVEL SECURITY;

-- Development policy - allow all operations (for now)
-- TODO: Replace with proper RLS policies based on staff roles
CREATE POLICY "dev_all_delivery_tracking" 
  ON order_delivery_tracking FOR ALL 
  USING (true);

-- ============================================================================
-- 5. ADD COMMENTS
-- ============================================================================

COMMENT ON TABLE order_delivery_tracking IS 'Tracks order delivery from kitchen completion through waiter pickup to customer delivery';
COMMENT ON COLUMN order_delivery_tracking.status IS 'Current delivery status: ready_for_pickup, picked_up, delivered, released';
COMMENT ON COLUMN order_delivery_tracking.wait_time_seconds IS 'Time elapsed between ready_for_pickup and picked_up';
COMMENT ON COLUMN order_delivery_tracking.delivery_time_seconds IS 'Time elapsed between picked_up and delivered';

