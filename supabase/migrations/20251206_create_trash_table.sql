-- Create trash table for soft delete functionality
-- Items deleted by users are moved here and kept for 15 days before permanent deletion

CREATE TABLE IF NOT EXISTS trash (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  table_name TEXT NOT NULL,
  record_ids UUID[] NOT NULL,
  record_data JSONB NOT NULL,
  deleted_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '15 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_trash_restaurant_id ON trash(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_trash_table_name ON trash(table_name);
CREATE INDEX IF NOT EXISTS idx_trash_expires_at ON trash(expires_at);

-- Enable RLS
ALTER TABLE trash ENABLE ROW LEVEL SECURITY;

-- RLS Policies for trash table
-- Users can only see trash from their own restaurant

-- SELECT policy: Allow users to view trash from their restaurant
CREATE POLICY "Users can view trash from their restaurant"
  ON trash
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id 
      FROM staff 
      WHERE user_id = auth.uid()
      UNION
      SELECT restaurant_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- INSERT policy: Allow users to add items to trash
CREATE POLICY "Users can add items to trash"
  ON trash
  FOR INSERT
  WITH CHECK (
    restaurant_id IN (
      SELECT restaurant_id 
      FROM staff 
      WHERE user_id = auth.uid()
      UNION
      SELECT restaurant_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- DELETE policy: Allow users to permanently delete trash items
CREATE POLICY "Users can permanently delete trash items"
  ON trash
  FOR DELETE
  USING (
    restaurant_id IN (
      SELECT restaurant_id 
      FROM staff 
      WHERE user_id = auth.uid()
      UNION
      SELECT restaurant_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- UPDATE policy: Allow users to update trash items (for restore functionality)
CREATE POLICY "Users can update trash items"
  ON trash
  FOR UPDATE
  USING (
    restaurant_id IN (
      SELECT restaurant_id 
      FROM staff 
      WHERE user_id = auth.uid()
      UNION
      SELECT restaurant_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

-- Create a function to automatically delete expired trash items
CREATE OR REPLACE FUNCTION delete_expired_trash()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM trash
  WHERE expires_at < NOW();
END;
$$;

-- Note: To automatically clean up expired items, you would need to set up a cron job
-- or scheduled function in your Supabase project to call delete_expired_trash() daily
