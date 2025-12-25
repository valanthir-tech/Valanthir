-- ============================================================================
-- STAFF ACTIVITY TRACKING SYSTEM
-- Tracks all staff actions for analytics and performance reviews
-- Run this migration in Supabase SQL Editor
-- ============================================================================

-- First, create schemas if they don't exist
CREATE SCHEMA IF NOT EXISTS restro;
CREATE SCHEMA IF NOT EXISTS core;

-- Create core.users table if it doesn't exist (basic structure)
CREATE TABLE IF NOT EXISTS core.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  full_name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create restro.restaurants table if it doesn't exist
CREATE TABLE IF NOT EXISTS restro.restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  organization_id UUID,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create restro.roles table if it doesn't exist
CREATE TABLE IF NOT EXISTS restro.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restro.restaurants(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  permissions JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create restro.staff table if it doesn't exist
CREATE TABLE IF NOT EXISTS restro.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restro.restaurants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES core.users(id),
  role_id UUID REFERENCES restro.roles(id),
  display_name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  pin_hash VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add new columns to staff table if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'restro' AND table_name = 'staff' 
                 AND column_name = 'role_assigned_at') THEN
    ALTER TABLE restro.staff ADD COLUMN role_assigned_at TIMESTAMPTZ;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'restro' AND table_name = 'staff' 
                 AND column_name = 'joined_via') THEN
    ALTER TABLE restro.staff ADD COLUMN joined_via VARCHAR(20) DEFAULT 'manual';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'restro' AND table_name = 'staff' 
                 AND column_name = 'invitation_id') THEN
    ALTER TABLE restro.staff ADD COLUMN invitation_id UUID;
  END IF;
END $$;

-- ============================================================================
-- STAFF ACTIVITY TRACKING TABLES
-- ============================================================================

-- Staff Activity Log - Records every action
CREATE TABLE IF NOT EXISTS restro.staff_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES restro.staff(id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES restro.restaurants(id) ON DELETE CASCADE,
  action_type VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50),
  entity_id UUID,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Staff Shifts - Track clock in/out
CREATE TABLE IF NOT EXISTS restro.staff_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES restro.staff(id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES restro.restaurants(id) ON DELETE CASCADE,
  clock_in TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  clock_out TIMESTAMPTZ,
  total_orders INT DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  total_kots INT DEFAULT 0,
  total_tables INT DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Staff Daily Summary - Aggregated daily metrics
CREATE TABLE IF NOT EXISTS restro.staff_daily_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES restro.staff(id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES restro.restaurants(id) ON DELETE CASCADE,
  summary_date DATE NOT NULL,
  orders_created INT DEFAULT 0,
  orders_served INT DEFAULT 0,
  kots_completed INT DEFAULT 0,
  payments_processed INT DEFAULT 0,
  tables_served INT DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  tips_earned DECIMAL(12,2) DEFAULT 0,
  average_order_value DECIMAL(10,2) DEFAULT 0,
  hours_worked DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(staff_id, summary_date)
);

-- Staff Invitations - For QR/Link invites
CREATE TABLE IF NOT EXISTS restro.staff_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restro.restaurants(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES core.users(id),
  token VARCHAR(64) UNIQUE NOT NULL,
  suggested_name VARCHAR(255),
  suggested_email VARCHAR(255),
  suggested_phone VARCHAR(20),
  suggested_role_id UUID REFERENCES restro.roles(id),
  status VARCHAR(20) DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  accepted_by UUID REFERENCES core.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_staff_activity_staff_id ON restro.staff_activity_log(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_activity_restaurant_id ON restro.staff_activity_log(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_staff_activity_created_at ON restro.staff_activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_staff_activity_action_type ON restro.staff_activity_log(action_type);

CREATE INDEX IF NOT EXISTS idx_staff_shifts_staff_id ON restro.staff_shifts(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_shifts_clock_in ON restro.staff_shifts(clock_in DESC);

CREATE INDEX IF NOT EXISTS idx_staff_daily_summary_date ON restro.staff_daily_summary(summary_date DESC);
CREATE INDEX IF NOT EXISTS idx_staff_daily_summary_staff ON restro.staff_daily_summary(staff_id, summary_date DESC);

CREATE INDEX IF NOT EXISTS idx_staff_invitations_token ON restro.staff_invitations(token);
CREATE INDEX IF NOT EXISTS idx_staff_invitations_restaurant ON restro.staff_invitations(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_staff_invitations_status ON restro.staff_invitations(status);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE restro.staff_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE restro.staff_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE restro.staff_daily_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE restro.staff_invitations ENABLE ROW LEVEL SECURITY;

-- Permissive policies for now (will be tightened in production)
DROP POLICY IF EXISTS staff_activity_owner_access ON restro.staff_activity_log;
CREATE POLICY staff_activity_owner_access ON restro.staff_activity_log FOR ALL USING (true);

DROP POLICY IF EXISTS staff_shifts_owner_access ON restro.staff_shifts;
CREATE POLICY staff_shifts_owner_access ON restro.staff_shifts FOR ALL USING (true);

DROP POLICY IF EXISTS staff_summary_owner_access ON restro.staff_daily_summary;
CREATE POLICY staff_summary_owner_access ON restro.staff_daily_summary FOR ALL USING (true);

DROP POLICY IF EXISTS staff_invitations_owner_access ON restro.staff_invitations;
CREATE POLICY staff_invitations_owner_access ON restro.staff_invitations FOR ALL USING (true);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to log staff activity
CREATE OR REPLACE FUNCTION restro.log_staff_activity(
  p_staff_id UUID,
  p_action_type VARCHAR(50),
  p_entity_type VARCHAR(50) DEFAULT NULL,
  p_entity_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
  v_restaurant_id UUID;
  v_log_id UUID;
BEGIN
  SELECT restaurant_id INTO v_restaurant_id FROM restro.staff WHERE id = p_staff_id;
  
  INSERT INTO restro.staff_activity_log (staff_id, restaurant_id, action_type, entity_type, entity_id, details)
  VALUES (p_staff_id, v_restaurant_id, p_action_type, p_entity_type, p_entity_id, p_details)
  RETURNING id INTO v_log_id;
  
  INSERT INTO restro.staff_daily_summary (staff_id, restaurant_id, summary_date)
  VALUES (p_staff_id, v_restaurant_id, CURRENT_DATE)
  ON CONFLICT (staff_id, summary_date) DO UPDATE SET updated_at = NOW();
  
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate staff invitation
CREATE OR REPLACE FUNCTION restro.create_staff_invitation(
  p_restaurant_id UUID,
  p_suggested_role_id UUID DEFAULT NULL,
  p_suggested_name VARCHAR(255) DEFAULT NULL,
  p_expires_hours INT DEFAULT 48
) RETURNS TABLE(token VARCHAR, expires_at TIMESTAMPTZ) AS $$
DECLARE
  v_token VARCHAR(64);
  v_expires TIMESTAMPTZ;
BEGIN
  v_token := encode(gen_random_bytes(32), 'hex');
  v_expires := NOW() + (p_expires_hours || ' hours')::INTERVAL;
  
  INSERT INTO restro.staff_invitations (
    restaurant_id, invited_by, token, suggested_role_id, suggested_name, expires_at
  ) VALUES (
    p_restaurant_id, auth.uid(), v_token, p_suggested_role_id, p_suggested_name, v_expires
  );
  
  RETURN QUERY SELECT v_token, v_expires;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to accept staff invitation
CREATE OR REPLACE FUNCTION restro.accept_staff_invitation(
  p_token VARCHAR(64),
  p_display_name VARCHAR(255),
  p_phone VARCHAR(20) DEFAULT NULL,
  p_pin VARCHAR(255) DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_invitation RECORD;
  v_staff_id UUID;
BEGIN
  SELECT * INTO v_invitation 
  FROM restro.staff_invitations 
  WHERE token = p_token AND status = 'pending' AND expires_at > NOW();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired invitation';
  END IF;
  
  INSERT INTO restro.staff (
    restaurant_id, user_id, display_name, phone, pin_hash,
    status, role_id, joined_via, invitation_id
  ) VALUES (
    v_invitation.restaurant_id,
    auth.uid(),
    p_display_name,
    p_phone,
    CASE WHEN p_pin IS NOT NULL THEN crypt(p_pin, gen_salt('bf')) ELSE NULL END,
    'pending',
    NULL,
    'invite',
    v_invitation.id
  ) RETURNING id INTO v_staff_id;
  
  UPDATE restro.staff_invitations 
  SET status = 'accepted', accepted_at = NOW(), accepted_by = auth.uid()
  WHERE id = v_invitation.id;
  
  RETURN v_staff_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$ BEGIN RAISE NOTICE 'Staff activity tracking system installed successfully!'; END $$;
