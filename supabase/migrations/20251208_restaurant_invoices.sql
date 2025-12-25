-- ============================================================================
-- RESTAURANT INVOICES
-- ============================================================================
-- Stores generated invoices for restaurant orders
-- Supports subscription-based retention policies (free/pro/premium)

CREATE TABLE IF NOT EXISTS public.restaurant_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  
  -- Invoice Details
  invoice_number VARCHAR(100) NOT NULL,
  invoice_type VARCHAR(50) DEFAULT 'Estimate Invoice', -- 'Estimate Invoice', 'Tax Invoice', 'Simple Invoice'
  invoice_date DATE DEFAULT CURRENT_DATE,
  invoice_time TIME DEFAULT CURRENT_TIME,
  
  -- Customer Information
  customer_name VARCHAR(255),
  customer_phone VARCHAR(20),
  table_number VARCHAR(50),
  order_type VARCHAR(20) CHECK (order_type IN ('dine-in', 'takeaway', 'delivery')),
  
  -- Financial Details
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(12,2) DEFAULT 0,
  discount_percent DECIMAL(5,2),
  tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  tax_percent DECIMAL(5,2),
  service_charge DECIMAL(12,2) DEFAULT 0,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  
  -- Payment Information
  payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'card', 'digital', 'bank')),
  payment_status VARCHAR(20) DEFAULT 'paid' CHECK (payment_status IN ('paid', 'unpaid')),
  tender_amount DECIMAL(12,2),
  change_amount DECIMAL(12,2),
  
  -- Staff Information
  waiter_name VARCHAR(255),
  billed_by VARCHAR(255),
  
  -- Invoice Items (stored as JSONB for flexibility)
  items JSONB DEFAULT '[]' NOT NULL,
  
  -- Invoice Settings Used (snapshot at time of generation)
  invoice_settings_snapshot JSONB,
  
  -- Generated HTML (for quick re-download)
  html_content TEXT,
  
  -- Metadata
  remarks TEXT,
  metadata JSONB DEFAULT '{}',
  
  -- Retention Policy (based on subscription)
  retention_days INTEGER DEFAULT 90, -- Default 90 days, can be adjusted based on plan
  expires_at TIMESTAMPTZ GENERATED ALWAYS AS (
    created_at + (retention_days || ' days')::INTERVAL
  ) STORED,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraints
  UNIQUE(restaurant_id, invoice_number)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_restaurant_id ON public.restaurant_invoices(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_order_id ON public.restaurant_invoices(order_id);
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_payment_id ON public.restaurant_invoices(payment_id);
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_invoice_number ON public.restaurant_invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_invoice_date ON public.restaurant_invoices(invoice_date);
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_expires_at ON public.restaurant_invoices(expires_at);
CREATE INDEX IF NOT EXISTS idx_restaurant_invoices_created_at ON public.restaurant_invoices(created_at);

-- RLS Policies
ALTER TABLE public.restaurant_invoices ENABLE ROW LEVEL SECURITY;

-- Policy: Restaurant staff can view invoices for their restaurant
CREATE POLICY "restaurant_invoices_select_policy" ON public.restaurant_invoices
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = restaurant_invoices.restaurant_id
      AND (
        EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
          AND s.user_id = auth.uid()
        )
        OR EXISTS (
          SELECT 1 FROM public.organization_members om
          JOIN public.restaurants res ON res.organization_id = om.organization_id
          WHERE res.id = r.id
          AND om.user_id = auth.uid()
        )
      )
    )
  );

-- Policy: Restaurant staff can insert invoices for their restaurant
CREATE POLICY "restaurant_invoices_insert_policy" ON public.restaurant_invoices
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = restaurant_invoices.restaurant_id
      AND (
        EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
          AND s.user_id = auth.uid()
        )
        OR EXISTS (
          SELECT 1 FROM public.organization_members om
          JOIN public.restaurants res ON res.organization_id = om.organization_id
          WHERE res.id = r.id
          AND om.user_id = auth.uid()
        )
      )
    )
  );

-- Policy: Restaurant staff can update invoices for their restaurant
CREATE POLICY "restaurant_invoices_update_policy" ON public.restaurant_invoices
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = restaurant_invoices.restaurant_id
      AND (
        EXISTS (
          SELECT 1 FROM public.staff s
          WHERE s.restaurant_id = r.id
          AND s.user_id = auth.uid()
        )
        OR EXISTS (
          SELECT 1 FROM public.organization_members om
          JOIN public.restaurants res ON res.organization_id = om.organization_id
          WHERE res.id = r.id
          AND om.user_id = auth.uid()
        )
      )
    )
  );

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_restaurant_invoices_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at
CREATE TRIGGER restaurant_invoices_updated_at_trigger
  BEFORE UPDATE ON public.restaurant_invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_restaurant_invoices_updated_at();

-- Function to clean up expired invoices (can be run via cron job)
CREATE OR REPLACE FUNCTION cleanup_expired_invoices()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.restaurant_invoices
  WHERE expires_at < now();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comment on table
COMMENT ON TABLE public.restaurant_invoices IS 'Stores generated invoices for restaurant orders with subscription-based retention policies';
COMMENT ON COLUMN public.restaurant_invoices.retention_days IS 'Number of days to retain invoice based on subscription plan (free: 30, pro: 90, premium: 365)';
COMMENT ON COLUMN public.restaurant_invoices.invoice_settings_snapshot IS 'Snapshot of invoice settings at time of generation for accurate re-printing';
COMMENT ON COLUMN public.restaurant_invoices.html_content IS 'Generated HTML content for quick re-download without regeneration';

