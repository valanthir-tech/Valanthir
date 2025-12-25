-- Settings Tables Migration
-- Creates all necessary tables for settings functionality

-- ============================================================================
-- NOTIFICATION PREFERENCES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Email Notifications
  email_new_orders BOOLEAN DEFAULT true,
  email_order_updates BOOLEAN DEFAULT true,
  email_payments BOOLEAN DEFAULT true,
  email_inventory BOOLEAN DEFAULT false,
  email_staff BOOLEAN DEFAULT true,
  email_marketing BOOLEAN DEFAULT false,
  
  -- Push Notifications
  push_new_orders BOOLEAN DEFAULT true,
  push_order_updates BOOLEAN DEFAULT true,
  push_payments BOOLEAN DEFAULT false,
  push_inventory BOOLEAN DEFAULT false,
  push_staff BOOLEAN DEFAULT true,
  
  -- SMS Notifications
  sms_new_orders BOOLEAN DEFAULT false,
  sms_payments BOOLEAN DEFAULT false,
  sms_critical BOOLEAN DEFAULT true,
  
  -- General Settings
  notification_sound BOOLEAN DEFAULT true,
  desktop_notifications BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- INVOICE SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.invoice_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  
  -- Invoice Configuration
  invoice_prefix TEXT DEFAULT 'INV',
  invoice_number_start INTEGER DEFAULT 1000,
  invoice_number_current INTEGER DEFAULT 1000,
  
  -- Template Settings
  template_type TEXT DEFAULT 'standard', -- 'standard', 'minimal', 'detailed'
  logo_url TEXT,
  header_text TEXT,
  footer_text TEXT,
  terms_and_conditions TEXT,
  
  -- Display Options
  show_logo BOOLEAN DEFAULT true,
  show_tax_breakdown BOOLEAN DEFAULT true,
  show_payment_info BOOLEAN DEFAULT true,
  show_qr_code BOOLEAN DEFAULT false,
  
  -- Paper Size
  paper_size TEXT DEFAULT 'A4', -- 'A4', 'Letter', 'Thermal'
  
  -- Colors
  primary_color TEXT DEFAULT '#EA580C',
  secondary_color TEXT DEFAULT '#DC2626',
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(restaurant_id)
);

-- ============================================================================
-- KOT SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.kot_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  
  -- KOT Configuration
  kot_prefix TEXT DEFAULT 'KOT',
  kot_number_start INTEGER DEFAULT 1,
  kot_number_current INTEGER DEFAULT 1,
  
  -- Print Settings
  auto_print BOOLEAN DEFAULT true,
  print_on_order BOOLEAN DEFAULT true,
  print_on_update BOOLEAN DEFAULT false,
  copies_count INTEGER DEFAULT 1,
  
  -- Display Options
  show_table_info BOOLEAN DEFAULT true,
  show_customer_info BOOLEAN DEFAULT false,
  show_waiter_name BOOLEAN DEFAULT true,
  show_order_time BOOLEAN DEFAULT true,
  show_cooking_instructions BOOLEAN DEFAULT true,
  
  -- Paper Settings
  paper_size TEXT DEFAULT 'Thermal', -- 'Thermal', 'A4', 'A5'
  font_size TEXT DEFAULT 'medium', -- 'small', 'medium', 'large'
  
  -- Department Routing
  route_by_category BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(restaurant_id)
);

-- ============================================================================
-- PRINTER CONFIGURATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.printer_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  printer_type TEXT NOT NULL, -- 'invoice', 'kot', 'label', 'receipt'
  connection_type TEXT DEFAULT 'network', -- 'network', 'usb', 'bluetooth'
  
  -- Connection Details
  ip_address TEXT,
  port INTEGER,
  usb_path TEXT,
  bluetooth_mac TEXT,
  
  -- Printer Capabilities
  supports_color BOOLEAN DEFAULT false,
  paper_width INTEGER DEFAULT 80, -- in mm
  max_characters_per_line INTEGER DEFAULT 48,
  
  -- Assignment
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  -- Settings
  settings JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- SUPPORT TICKETS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  subject TEXT NOT NULL,
  category TEXT NOT NULL, -- 'bug', 'feature', 'question', 'billing', 'other'
  priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
  status TEXT DEFAULT 'open', -- 'open', 'in_progress', 'resolved', 'closed'
  
  description TEXT NOT NULL,
  attachments JSONB DEFAULT '[]'::jsonb,
  
  -- Response
  admin_response TEXT,
  responded_at TIMESTAMPTZ,
  responded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- ACTIVITY LOGS (Enhanced version - using existing structure)
-- ============================================================================
-- Note: We already have audit_logs table, we'll enhance it if needed
-- For now, we'll use the existing activity tracking system

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_notification_prefs_restaurant ON public.notification_preferences(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_notification_prefs_user ON public.notification_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_invoice_settings_restaurant ON public.invoice_settings(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_kot_settings_restaurant ON public.kot_settings(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_printer_configs_restaurant ON public.printer_configurations(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_printer_configs_type ON public.printer_configurations(printer_type);
CREATE INDEX IF NOT EXISTS idx_support_tickets_restaurant ON public.support_tickets(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON public.support_tickets(user_id);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

-- Notification Preferences
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view notification preferences for their restaurants"
  ON public.notification_preferences FOR SELECT
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage notification preferences for their restaurants"
  ON public.notification_preferences FOR ALL
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

-- Invoice Settings
ALTER TABLE public.invoice_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view invoice settings for their restaurants"
  ON public.invoice_settings FOR SELECT
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage invoice settings for their restaurants"
  ON public.invoice_settings FOR ALL
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

-- KOT Settings
ALTER TABLE public.kot_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view kot settings for their restaurants"
  ON public.kot_settings FOR SELECT
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage kot settings for their restaurants"
  ON public.kot_settings FOR ALL
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

-- Printer Configurations
ALTER TABLE public.printer_configurations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view printer configs for their restaurants"
  ON public.printer_configurations FOR SELECT
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage printer configs for their restaurants"
  ON public.printer_configurations FOR ALL
  USING (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

-- Support Tickets
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own support tickets"
  ON public.support_tickets FOR SELECT
  USING (
    user_id = auth.uid() OR
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create support tickets"
  ON public.support_tickets FOR INSERT
  WITH CHECK (
    restaurant_id IN (
      SELECT r.id FROM public.restaurants r
      INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
      WHERE om.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own support tickets"
  ON public.support_tickets FOR UPDATE
  USING (user_id = auth.uid());

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_notification_preferences
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_invoice_settings
  BEFORE UPDATE ON public.invoice_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_kot_settings
  BEFORE UPDATE ON public.kot_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_printer_configurations
  BEFORE UPDATE ON public.printer_configurations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_support_tickets
  BEFORE UPDATE ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
