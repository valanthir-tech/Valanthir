-- Migration: Add permissions system for roles and staff
-- This creates the permission matrix structure and staff permission overrides
-- Date: 2025-12-23

-- ============================================================================
-- 1. UPDATE ROLES TABLE - Ensure permissions column has proper structure
-- ============================================================================

-- The permissions JSONB structure will be:
-- {
--   "modules": {
--     "dashboard": ["view"],
--     "orders": ["view", "create", "edit"],
--     "menu": ["view"],
--     "staff": []
--   }
-- }

-- Add comment to explain structure
COMMENT ON COLUMN public.roles.permissions IS 'JSONB object with module-based permissions. Format: {"modules": {"module_name": ["view", "create", "edit", "delete"]}}';

-- ============================================================================
-- 2. ADD STAFF PERMISSION OVERRIDES
-- ============================================================================

-- Add permission_overrides column to staff table for staff-specific permissions
ALTER TABLE public.staff 
ADD COLUMN IF NOT EXISTS permission_overrides JSONB DEFAULT '{}';

COMMENT ON COLUMN public.staff.permission_overrides IS 'Staff-specific permission overrides that take precedence over role permissions. Format: {"modules": {"module_name": ["view", "create", "edit", "delete"]}}';

-- ============================================================================
-- 3. CREATE FUNCTION TO GET EFFECTIVE PERMISSIONS
-- ============================================================================

-- Function to get effective permissions for a staff member
-- Merges role permissions with staff-specific overrides
CREATE OR REPLACE FUNCTION public.get_staff_permissions(p_staff_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_role_permissions JSONB;
  v_staff_overrides JSONB;
  v_effective_permissions JSONB;
  v_role_modules JSONB;
  v_staff_modules JSONB;
  v_module_name TEXT;
  v_role_actions JSONB;
  v_staff_actions JSONB;
BEGIN
  -- Get role permissions
  SELECT COALESCE(r.permissions, '{"modules": {}}'::JSONB)
  INTO v_role_permissions
  FROM public.staff s
  LEFT JOIN public.roles r ON s.role_id = r.id
  WHERE s.id = p_staff_id
  LIMIT 1;

  -- Get staff-specific overrides
  SELECT COALESCE(s.permission_overrides, '{"modules": {}}'::JSONB)
  INTO v_staff_overrides
  FROM public.staff s
  WHERE s.id = p_staff_id
  LIMIT 1;

  -- Start with role permissions
  v_effective_permissions := v_role_permissions;

  -- Merge staff overrides (staff overrides take precedence)
  IF v_staff_overrides->'modules' IS NOT NULL THEN
    v_staff_modules := v_staff_overrides->'modules';
    v_role_modules := COALESCE(v_effective_permissions->'modules', '{}'::JSONB);

    -- Iterate through staff override modules and merge them
    FOR v_module_name IN SELECT jsonb_object_keys(v_staff_modules)
    LOOP
      v_staff_actions := v_staff_modules->v_module_name;
      -- Replace entire module permissions with staff override
      v_role_modules := jsonb_set(
        COALESCE(v_role_modules, '{}'::JSONB),
        ARRAY[v_module_name],
        v_staff_actions
      );
    END LOOP;

    -- Update effective permissions with merged modules
    v_effective_permissions := jsonb_set(
      v_effective_permissions,
      ARRAY['modules'],
      v_role_modules
    );
  END IF;

  RETURN v_effective_permissions;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.get_staff_permissions IS 'Returns effective permissions for a staff member, merging role permissions with staff-specific overrides. Staff overrides take precedence.';

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_staff_permissions(UUID) TO authenticated, anon;

-- ============================================================================
-- 4. CREATE FUNCTION TO CHECK PERMISSION
-- ============================================================================

-- Function to check if staff has specific permission
CREATE OR REPLACE FUNCTION public.staff_has_permission(
  p_staff_id UUID,
  p_module TEXT,
  p_action TEXT DEFAULT 'view'
)
RETURNS BOOLEAN AS $$
DECLARE
  v_permissions JSONB;
  v_module_permissions JSONB;
  v_actions JSONB;
BEGIN
  -- Get effective permissions
  v_permissions := public.get_staff_permissions(p_staff_id);

  -- Extract module permissions
  v_module_permissions := v_permissions->'modules'->p_module;

  -- If module doesn't exist, return false
  IF v_module_permissions IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Check if action is in the permissions array
  -- v_module_permissions should be a JSONB array like ["view", "create", "edit"]
  IF jsonb_typeof(v_module_permissions) = 'array' THEN
    RETURN v_module_permissions ? p_action;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.staff_has_permission IS 'Checks if a staff member has a specific permission for a module and action.';

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.staff_has_permission(UUID, TEXT, TEXT) TO authenticated, anon;

-- ============================================================================
-- 5. UPDATE EXISTING ROLES WITH DEFAULT PERMISSIONS
-- ============================================================================

-- Update roles to have default permission structure based on role name
-- This is a fallback - ideally permissions should be set via UI

DO $$
DECLARE
  v_role RECORD;
  v_permissions JSONB;
BEGIN
  FOR v_role IN SELECT id, name FROM public.roles
  LOOP
    -- Set default permissions based on role name (case-insensitive)
    v_permissions := CASE LOWER(v_role.name)
      WHEN 'owner' THEN '{"modules": {"dashboard": ["view"], "orders": ["view", "create", "edit", "delete"], "kot": ["view", "create", "edit"], "tables": ["view", "create", "edit", "delete"], "menu": ["view", "create", "edit", "delete"], "inventory": ["view", "create", "edit", "delete"], "staff": ["view", "create", "edit", "delete"], "finance": ["view", "create", "edit", "delete"], "customers": ["view", "create", "edit", "delete"], "delivery": ["view", "create", "edit", "delete"], "payments": ["view", "create", "edit", "delete"], "settings": ["view", "create", "edit", "delete"], "reports": ["view"], "billing": ["view", "create", "edit"], "suppliers": ["view", "create", "edit", "delete"], "purchase_orders": ["view", "create", "edit", "delete"], "approve_expenses": ["view", "create", "edit"], "staff_schedule": ["view", "create", "edit", "delete"], "floor_management": ["view", "create", "edit", "delete"]}}'::JSONB
      WHEN 'admin' THEN '{"modules": {"dashboard": ["view"], "orders": ["view", "create", "edit", "delete"], "kot": ["view", "create", "edit"], "tables": ["view", "create", "edit", "delete"], "menu": ["view", "create", "edit", "delete"], "inventory": ["view", "create", "edit", "delete"], "staff": ["view", "create", "edit", "delete"], "finance": ["view", "create", "edit", "delete"], "customers": ["view", "create", "edit", "delete"], "delivery": ["view", "create", "edit", "delete"], "payments": ["view", "create", "edit", "delete"], "reports": ["view"], "billing": ["view", "create", "edit"], "suppliers": ["view", "create", "edit", "delete"], "purchase_orders": ["view", "create", "edit", "delete"], "staff_schedule": ["view", "create", "edit", "delete"], "floor_management": ["view", "create", "edit", "delete"]}}'::JSONB
      WHEN 'manager' THEN '{"modules": {"dashboard": ["view"], "orders": ["view", "create", "edit"], "tables": ["view", "create", "edit"], "staff": ["view", "edit"], "reports": ["view"], "approve_expenses": ["view", "create", "edit"], "staff_schedule": ["view", "create", "edit", "delete"], "floor_management": ["view", "create", "edit", "delete"], "customers": ["view", "create", "edit"], "kot": ["view", "create", "edit"]}}'::JSONB
      WHEN 'captain' THEN '{"modules": {"dashboard": ["view"], "tables": ["view", "create", "edit"], "orders": ["view", "create", "edit"], "staff_schedule": ["view"], "floor_management": ["view"], "customers": ["view", "create", "edit"], "kot": ["view", "create", "edit"]}}'::JSONB
      WHEN 'waiter' THEN '{"modules": {"tables": ["view", "edit"], "orders": ["view", "create", "edit"], "menu": ["view"], "kot": ["view", "create"]}}'::JSONB
      WHEN 'chef' THEN '{"modules": {"kot": ["view", "edit"]}}'::JSONB
      WHEN 'cashier' THEN '{"modules": {"billing": ["view", "create", "edit"], "payments": ["view", "create", "edit"], "customers": ["view", "create", "edit"], "orders": ["view"]}}'::JSONB
      WHEN 'delivery rider' THEN '{"modules": {"delivery": ["view", "edit"]}}'::JSONB
      WHEN 'inventory manager' THEN '{"modules": {"inventory": ["view", "create", "edit", "delete"], "suppliers": ["view", "create", "edit", "delete"], "purchase_orders": ["view", "create", "edit", "delete"], "reports": ["view"]}}'::JSONB
      ELSE '{"modules": {}}'::JSONB -- Default empty permissions
    END;

    -- Only update if permissions are currently NULL or empty
    UPDATE public.roles
    SET permissions = v_permissions
    WHERE id = v_role.id
      AND (permissions IS NULL OR permissions = '{}'::JSONB OR permissions->'modules' IS NULL);
  END LOOP;
END $$;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
DO $$ 
BEGIN 
  RAISE NOTICE 'Permissions system installed successfully!';
  RAISE NOTICE 'Default permissions assigned to existing roles.';
  RAISE NOTICE 'Staff permission overrides column added to staff table.';
END $$;

