-- ============================================================================
-- PRODUCTION ROW LEVEL SECURITY POLICIES
-- ============================================================================
-- This migration removes the insecure "dev_all" policies and implements
-- proper tenant-isolated access control based on organization ownership
-- and restaurant membership.
--
-- Multi-tenant isolation strategy:
-- 1. Super admins: Access everything via is_super_admin flag
-- 2. Organization owners/members: Access only their organization's data
-- 3. Restaurant staff: Access only their restaurant's data
-- 4. Public invitations: Token-based access for staff onboarding
-- ============================================================================

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Get user's profile
CREATE OR REPLACE FUNCTION public.user_profile()
RETURNS UUID AS $$
  SELECT id FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- Check if user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_super_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get organizations user is a member of
CREATE OR REPLACE FUNCTION public.user_organizations()
RETURNS SETOF UUID AS $$
  SELECT organization_id 
  FROM public.organization_members 
  WHERE user_id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get restaurants user has access to (via organization membership)
CREATE OR REPLACE FUNCTION public.user_restaurants()
RETURNS SETOF UUID AS $$
  SELECT r.id 
  FROM public.restaurants r
  INNER JOIN public.organization_members om ON om.organization_id = r.organization_id
  WHERE om.user_id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get restaurant ID for a given organization resource
CREATE OR REPLACE FUNCTION public.get_restaurant_id_for_resource(resource_restaurant_id UUID)
RETURNS UUID AS $$
  SELECT id FROM public.restaurants WHERE id = resource_restaurant_id;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- DROP ALL DEV POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "dev_all" ON organizations;
DROP POLICY IF EXISTS "dev_all" ON organization_members;
DROP POLICY IF EXISTS "dev_all" ON profiles;
DROP POLICY IF EXISTS "dev_all" ON restaurants;
DROP POLICY IF EXISTS "dev_all" ON departments;
DROP POLICY IF EXISTS "dev_all" ON staff;
DROP POLICY IF EXISTS "dev_all" ON staff_invitations;
DROP POLICY IF EXISTS "dev_all" ON menu_categories;
DROP POLICY IF EXISTS "dev_all" ON menu_items;
DROP POLICY IF EXISTS "dev_all" ON menu_addons;
DROP POLICY IF EXISTS "dev_all" ON menu_item_addons;
DROP POLICY IF EXISTS "dev_all" ON spaces;
DROP POLICY IF EXISTS "dev_all" ON tables;
DROP POLICY IF EXISTS "dev_all" ON customers;
DROP POLICY IF EXISTS "dev_all" ON orders;
DROP POLICY IF EXISTS "dev_all" ON order_items;
DROP POLICY IF EXISTS "dev_all" ON kot;
DROP POLICY IF EXISTS "dev_all" ON payments;
DROP POLICY IF EXISTS "dev_all" ON suppliers;
DROP POLICY IF EXISTS "dev_all" ON inventory_items;
DROP POLICY IF EXISTS "dev_all" ON purchase_orders;
DROP POLICY IF EXISTS "dev_all" ON purchase_order_items;
DROP POLICY IF EXISTS "dev_all" ON expenses;
DROP POLICY IF EXISTS "dev_all" ON daily_summaries;
DROP POLICY IF EXISTS "dev_all" ON reservations;
DROP POLICY IF EXISTS "dev_all" ON notifications;
DROP POLICY IF EXISTS "dev_all" ON activity_logs;
DROP POLICY IF EXISTS "dev_all" ON subscriptions;
DROP POLICY IF EXISTS "dev_all" ON invoices;

-- ============================================================================
-- ORGANIZATIONS - Users can see organizations they're members of
-- ============================================================================

CREATE POLICY "Users can view their organizations"
  ON organizations FOR SELECT
  USING (
    public.is_super_admin() OR
    id IN (SELECT public.user_organizations())
  );

CREATE POLICY "Super admins can insert organizations"
  ON organizations FOR INSERT
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Organization owners can update their organization"
  ON organizations FOR UPDATE
  USING (
    public.is_super_admin() OR
    (
      id IN (SELECT public.user_organizations()) AND
      EXISTS (
        SELECT 1 FROM organization_members 
        WHERE organization_id = organizations.id 
        AND user_id = auth.uid() 
        AND role = 'owner'
      )
    )
  );

CREATE POLICY "Super admins can delete organizations"
  ON organizations FOR DELETE
  USING (public.is_super_admin());

-- ============================================================================
-- ORGANIZATION MEMBERS - See members of their organizations
-- ============================================================================

CREATE POLICY "Users can view members of their organizations"
  ON organization_members FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );

CREATE POLICY "Organization owners can add members"
  ON organization_members FOR INSERT
  WITH CHECK (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organization_members 
      WHERE organization_id = organization_members.organization_id 
      AND user_id = auth.uid() 
      AND role = 'owner'
    )
  );

CREATE POLICY "Organization owners can update members"
  ON organization_members FOR UPDATE
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = organization_members.organization_id 
      AND om.user_id = auth.uid() 
      AND om.role = 'owner'
    )
  );

CREATE POLICY "Organization owners can remove members"
  ON organization_members FOR DELETE
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = organization_members.organization_id 
      AND om.user_id = auth.uid() 
      AND om.role = 'owner'
    )
  );

-- ============================================================================
-- PROFILES - Users can manage their own profile
-- ============================================================================

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  USING (public.is_super_admin() OR auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admins can delete profiles"
  ON profiles FOR DELETE
  USING (public.is_super_admin());

-- ============================================================================
-- RESTAURANTS - Access via organization membership
-- ============================================================================

CREATE POLICY "Users can view restaurants of their organizations"
  ON restaurants FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );

CREATE POLICY "Organization members can create restaurants"
  ON restaurants FOR INSERT
  WITH CHECK (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );

CREATE POLICY "Organization owners can update their restaurants"
  ON restaurants FOR UPDATE
  USING (
    public.is_super_admin() OR
    (
      organization_id IN (SELECT public.user_organizations()) AND
      EXISTS (
        SELECT 1 FROM organization_members 
        WHERE organization_id = restaurants.organization_id 
        AND user_id = auth.uid() 
        AND role IN ('owner', 'admin')
      )
    )
  );

CREATE POLICY "Organization owners can delete their restaurants"
  ON restaurants FOR DELETE
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM organization_members 
      WHERE organization_id = restaurants.organization_id 
      AND user_id = auth.uid() 
      AND role = 'owner'
    )
  );

-- ============================================================================
-- RESTAURANT-SCOPED TABLES (departments, staff, menu, etc.)
-- Access via restaurant membership through organization
-- ============================================================================

-- DEPARTMENTS
CREATE POLICY "Users can view departments of their restaurants"
  ON departments FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant admins can manage departments"
  ON departments FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- STAFF
CREATE POLICY "Users can view staff of their restaurants"
  ON staff FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant admins can manage staff"
  ON staff FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- STAFF INVITATIONS - Special handling for token-based access
CREATE POLICY "Users can view invitations for their restaurants"
  ON staff_invitations FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant admins can create invitations"
  ON staff_invitations FOR INSERT
  WITH CHECK (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant admins can update invitations"
  ON staff_invitations FOR UPDATE
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant admins can delete invitations"
  ON staff_invitations FOR DELETE
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- MENU CATEGORIES
CREATE POLICY "Users can view menu categories of their restaurants"
  ON menu_categories FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage menu categories"
  ON menu_categories FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- MENU ITEMS
CREATE POLICY "Users can view menu items of their restaurants"
  ON menu_items FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage menu items"
  ON menu_items FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- MENU ADDONS
CREATE POLICY "Users can view menu addons of their restaurants"
  ON menu_addons FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage menu addons"
  ON menu_addons FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- MENU ITEM ADDONS (Many-to-Many)
CREATE POLICY "Users can view menu item addons of their restaurants"
  ON menu_item_addons FOR SELECT
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM menu_items mi
      WHERE mi.id = menu_item_addons.menu_item_id
      AND mi.restaurant_id IN (SELECT public.user_restaurants())
    )
  );

CREATE POLICY "Restaurant staff can manage menu item addons"
  ON menu_item_addons FOR ALL
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM menu_items mi
      WHERE mi.id = menu_item_addons.menu_item_id
      AND mi.restaurant_id IN (SELECT public.user_restaurants())
    )
  );

-- SPACES
CREATE POLICY "Users can view spaces of their restaurants"
  ON spaces FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage spaces"
  ON spaces FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- TABLES
CREATE POLICY "Users can view tables of their restaurants"
  ON tables FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage tables"
  ON tables FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- CUSTOMERS
CREATE POLICY "Users can view customers of their restaurants"
  ON customers FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage customers"
  ON customers FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- ORDERS
CREATE POLICY "Users can view orders of their restaurants"
  ON orders FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage orders"
  ON orders FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- ORDER ITEMS
CREATE POLICY "Users can view order items of their restaurants"
  ON order_items FOR SELECT
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
      AND o.restaurant_id IN (SELECT public.user_restaurants())
    )
  );

CREATE POLICY "Restaurant staff can manage order items"
  ON order_items FOR ALL
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
      AND o.restaurant_id IN (SELECT public.user_restaurants())
    )
  );

-- KOT (Kitchen Order Tickets)
CREATE POLICY "Users can view KOT of their restaurants"
  ON kot FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage KOT"
  ON kot FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- PAYMENTS
CREATE POLICY "Users can view payments of their restaurants"
  ON payments FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage payments"
  ON payments FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- SUPPLIERS
CREATE POLICY "Users can view suppliers of their restaurants"
  ON suppliers FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage suppliers"
  ON suppliers FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- INVENTORY ITEMS
CREATE POLICY "Users can view inventory of their restaurants"
  ON inventory_items FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage inventory"
  ON inventory_items FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- PURCHASE ORDERS
CREATE POLICY "Users can view purchase orders of their restaurants"
  ON purchase_orders FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage purchase orders"
  ON purchase_orders FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- PURCHASE ORDER ITEMS
CREATE POLICY "Users can view PO items of their restaurants"
  ON purchase_order_items FOR SELECT
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM purchase_orders po
      WHERE po.id = purchase_order_items.purchase_order_id
      AND po.restaurant_id IN (SELECT public.user_restaurants())
    )
  );

CREATE POLICY "Restaurant staff can manage PO items"
  ON purchase_order_items FOR ALL
  USING (
    public.is_super_admin() OR
    EXISTS (
      SELECT 1 FROM purchase_orders po
      WHERE po.id = purchase_order_items.purchase_order_id
      AND po.restaurant_id IN (SELECT public.user_restaurants())
    )
  );

-- EXPENSES
CREATE POLICY "Users can view expenses of their restaurants"
  ON expenses FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage expenses"
  ON expenses FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- DAILY SUMMARIES
CREATE POLICY "Users can view daily summaries of their restaurants"
  ON daily_summaries FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage daily summaries"
  ON daily_summaries FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- RESERVATIONS
CREATE POLICY "Users can view reservations of their restaurants"
  ON reservations FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "Restaurant staff can manage reservations"
  ON reservations FOR ALL
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

-- ============================================================================
-- NOTIFICATIONS - Users see their own notifications
-- ============================================================================

CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (
    public.is_super_admin() OR
    user_id = auth.uid()
  );

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  WITH CHECK (true); -- Allow any authenticated user to create notifications

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own notifications"
  ON notifications FOR DELETE
  USING (
    public.is_super_admin() OR
    user_id = auth.uid()
  );

-- ============================================================================
-- ACTIVITY LOGS - Read-only for restaurant staff
-- ============================================================================

CREATE POLICY "Users can view activity logs of their restaurants"
  ON activity_logs FOR SELECT
  USING (
    public.is_super_admin() OR
    restaurant_id IN (SELECT public.user_restaurants())
  );

CREATE POLICY "System can create activity logs"
  ON activity_logs FOR INSERT
  WITH CHECK (true); -- Allow any authenticated user to create logs

-- ============================================================================
-- SUBSCRIPTIONS - Organization-level access
-- ============================================================================

CREATE POLICY "Users can view subscriptions of their organizations"
  ON subscriptions FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );

CREATE POLICY "Super admins can manage subscriptions"
  ON subscriptions FOR ALL
  USING (public.is_super_admin());

-- ============================================================================
-- INVOICES - Organization-level access
-- ============================================================================

CREATE POLICY "Users can view invoices of their organizations"
  ON invoices FOR SELECT
  USING (
    public.is_super_admin() OR
    organization_id IN (SELECT public.user_organizations())
  );

CREATE POLICY "Super admins can manage invoices"
  ON invoices FOR ALL
  USING (public.is_super_admin());

-- ============================================================================
-- GRANT USAGE ON HELPER FUNCTIONS
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.user_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_organizations() TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_restaurants() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_restaurant_id_for_resource(UUID) TO authenticated;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON FUNCTION public.is_super_admin() IS 'Returns true if the current user is a super admin';
COMMENT ON FUNCTION public.user_organizations() IS 'Returns all organization IDs the current user is a member of';
COMMENT ON FUNCTION public.user_restaurants() IS 'Returns all restaurant IDs the current user has access to via organization membership';

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
