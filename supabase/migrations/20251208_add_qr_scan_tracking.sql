-- ============================================================================
-- QR CODE SCAN TRACKING
-- ============================================================================

-- Add QR scan count and token to tables
ALTER TABLE public.tables
ADD COLUMN IF NOT EXISTS qr_code_token TEXT,
ADD COLUMN IF NOT EXISTS qr_scan_count INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS qr_code_generated_at TIMESTAMPTZ;

-- Create index for QR token lookups
CREATE INDEX IF NOT EXISTS idx_tables_qr_token ON public.tables(qr_code_token) WHERE qr_code_token IS NOT NULL;

-- Create QR scans log table for detailed tracking
CREATE TABLE IF NOT EXISTS public.qr_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id UUID NOT NULL REFERENCES public.tables(id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  user_agent TEXT,
  ip_address INET,
  referrer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for QR scans
CREATE INDEX IF NOT EXISTS idx_qr_scans_table_id ON public.qr_scans(table_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_restaurant_id ON public.qr_scans(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_scanned_at ON public.qr_scans(scanned_at DESC);

-- Function to increment QR scan count
CREATE OR REPLACE FUNCTION public.increment_qr_scan_count(
  p_table_id UUID,
  p_user_agent TEXT DEFAULT NULL,
  p_ip_address INET DEFAULT NULL,
  p_referrer TEXT DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
  -- Increment scan count on table
  UPDATE public.tables
  SET qr_scan_count = COALESCE(qr_scan_count, 0) + 1
  WHERE id = p_table_id;

  -- Log the scan
  INSERT INTO public.qr_scans (table_id, restaurant_id, user_agent, ip_address, referrer)
  SELECT 
    p_table_id,
    restaurant_id,
    p_user_agent,
    p_ip_address,
    p_referrer
  FROM public.tables
  WHERE id = p_table_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate QR token
CREATE OR REPLACE FUNCTION public.generate_qr_token() RETURNS TEXT AS $$
BEGIN
  RETURN encode(gen_random_bytes(16), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT SELECT, INSERT ON public.qr_scans TO authenticated;
GRANT EXECUTE ON FUNCTION public.increment_qr_scan_count TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_qr_token TO authenticated;

