-- ============================================================================
-- VALANTHIR SEED DATA FOR DEMO
-- Version: 1.0.0
-- Date: December 4, 2025
-- 
-- Demo data for ManageRestro - Restaurant Management System
-- ============================================================================

-- ============================================================================
-- DEMO ORGANIZATION
-- ============================================================================

INSERT INTO public.organizations (id, name, slug, owner_id, email, phone, address, city, country, status)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Demo Restaurant Group',
  'demo-group',
  '00000000-0000-0000-0000-000000000000', -- Will be updated with actual user
  'demo@valanthir.com',
  '+977-1-4123456',
  'Thamel, Kathmandu',
  'Kathmandu',
  'Nepal',
  'active'
) ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- DEMO RESTAURANT
-- ============================================================================

INSERT INTO public.restaurants (id, organization_id, name, slug, email, phone, address, city, logo_url, theme_color, currency, timezone, tax_rate, is_vat_registered, invoice_prefix, kot_prefix, status)
VALUES (
  'b0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'The Demo Kitchen',
  'demo-kitchen',
  'kitchen@demo.com',
  '+977-1-4123456',
  'Thamel, Kathmandu',
  'Kathmandu',
  NULL,
  '#F97316',
  'NPR',
  'Asia/Kathmandu',
  13.00,
  TRUE,
  'INV',
  'KOT',
  'active'
) ON CONFLICT (organization_id, slug) DO NOTHING;

-- ============================================================================
-- DEMO DEPARTMENTS
-- ============================================================================

INSERT INTO public.departments (id, restaurant_id, name, description, is_active, sort_order)
VALUES 
  ('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Kitchen', 'Main kitchen department', TRUE, 1),
  ('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'Bar', 'Beverages and drinks', TRUE, 2),
  ('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'Service', 'Front of house', TRUE, 3)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO STAFF
-- ============================================================================

INSERT INTO public.staff (id, restaurant_id, department_id, display_name, email, phone, role, status)
VALUES 
  ('s0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 'John Admin', 'admin@demo.com', '+977-9800000001', 'admin', 'active'),
  ('s0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 'Sarah Manager', 'manager@demo.com', '+977-9800000002', 'manager', 'active'),
  ('s0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'Mike Chef', 'chef@demo.com', '+977-9800000003', 'chef', 'active'),
  ('s0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 'Emma Waiter', 'waiter@demo.com', '+977-9800000004', 'waiter', 'active'),
  ('s0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 'David Cashier', 'cashier@demo.com', '+977-9800000005', 'cashier', 'active')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO SPACES
-- ============================================================================

INSERT INTO public.spaces (id, restaurant_id, name, description, floor_number, capacity, is_active, sort_order)
VALUES 
  ('sp000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Main Hall', 'Indoor, AC, Family Friendly', 0, 50, TRUE, 1),
  ('sp000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'Garden Area', 'Outdoor, Smoking, Pet Friendly', 0, 30, TRUE, 2),
  ('sp000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'Rooftop', 'Outdoor, Bar, Live Music', 1, 40, TRUE, 3),
  ('sp000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'Private Room', 'Indoor, AC, Private Events', 0, 20, TRUE, 4)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO TABLES
-- ============================================================================

INSERT INTO public.tables (id, restaurant_id, space_id, table_number, name, capacity, min_capacity, shape, status, is_active, sort_order)
VALUES 
  -- Main Hall Tables
  ('t0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000001', 1, 'Table 1', 4, 1, 'square', 'available', TRUE, 1),
  ('t0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000001', 2, 'Table 2', 4, 1, 'square', 'available', TRUE, 2),
  ('t0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000001', 3, 'Table 3', 6, 2, 'rectangle', 'available', TRUE, 3),
  ('t0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000001', 4, 'Table 4', 6, 2, 'rectangle', 'available', TRUE, 4),
  ('t0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000001', 5, 'Table 5', 8, 4, 'rectangle', 'available', TRUE, 5),
  -- Garden Tables
  ('t0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000002', 6, 'Garden 1', 4, 1, 'circle', 'available', TRUE, 6),
  ('t0000000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000002', 7, 'Garden 2', 4, 1, 'circle', 'available', TRUE, 7),
  ('t0000000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000002', 8, 'Garden 3', 6, 2, 'oval', 'available', TRUE, 8),
  -- Rooftop Tables
  ('t0000000-0000-0000-0000-000000000009', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000003', 9, 'Rooftop 1', 4, 1, 'square', 'available', TRUE, 9),
  ('t0000000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000003', 10, 'Rooftop 2', 4, 1, 'square', 'available', TRUE, 10),
  -- Private Room Table
  ('t0000000-0000-0000-0000-000000000011', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000004', 11, 'Private 1', 12, 6, 'rectangle', 'available', TRUE, 11),
  ('t0000000-0000-0000-0000-000000000012', 'b0000000-0000-0000-0000-000000000001', 'sp000000-0000-0000-0000-000000000004', 12, 'Private 2', 8, 4, 'rectangle', 'available', TRUE, 12)
ON CONFLICT (restaurant_id, table_number) DO NOTHING;

-- ============================================================================
-- DEMO MENU CATEGORIES
-- ============================================================================

INSERT INTO public.menu_categories (id, restaurant_id, name, description, icon, color, is_active, sort_order)
VALUES 
  ('mc00000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Appetizers', 'Start your meal right', '🥗', '#10B981', TRUE, 1),
  ('mc00000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'Main Course', 'Hearty main dishes', '🍛', '#F97316', TRUE, 2),
  ('mc00000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'Nepali Specials', 'Traditional Nepali cuisine', '🇳🇵', '#DC2626', TRUE, 3),
  ('mc00000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'Momos', 'Nepali dumplings', '🥟', '#8B5CF6', TRUE, 4),
  ('mc00000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'Pizzas', 'Stone-baked pizzas', '🍕', '#EF4444', TRUE, 5),
  ('mc00000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'Beverages', 'Hot and cold drinks', '🥤', '#3B82F6', TRUE, 6),
  ('mc00000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 'Desserts', 'Sweet endings', '🍰', '#EC4899', TRUE, 7),
  ('mc00000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 'Cocktails', 'Signature drinks', '🍸', '#6366F1', TRUE, 8)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO MENU ITEMS
-- ============================================================================

INSERT INTO public.menu_items (id, restaurant_id, category_id, name, short_code, description, price, cost_price, is_available, is_featured, is_veg, spice_level, prep_time_minutes, sort_order)
VALUES 
  -- Appetizers
  ('mi00000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000001', 'Spring Rolls', 'SPR', 'Crispy vegetable spring rolls (4 pcs)', 250.00, 80.00, TRUE, FALSE, TRUE, 'none', 10, 1),
  ('mi00000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000001', 'Chicken Wings', 'CKW', 'Spicy buffalo wings (8 pcs)', 450.00, 150.00, TRUE, TRUE, FALSE, 'hot', 15, 2),
  ('mi00000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000001', 'Garden Salad', 'GRD', 'Fresh mixed greens with dressing', 200.00, 60.00, TRUE, FALSE, TRUE, 'none', 5, 3),
  ('mi00000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000001', 'Soup of the Day', 'SOD', 'Ask your server for today''s special', 180.00, 50.00, TRUE, FALSE, TRUE, 'mild', 8, 4),
  
  -- Main Course
  ('mi00000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000002', 'Grilled Chicken', 'GRC', 'Herb-marinated grilled chicken breast', 650.00, 220.00, TRUE, TRUE, FALSE, 'mild', 20, 1),
  ('mi00000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000002', 'Fish & Chips', 'FNC', 'Beer-battered fish with fries', 750.00, 280.00, TRUE, FALSE, FALSE, 'none', 18, 2),
  ('mi00000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000002', 'Butter Chicken', 'BTC', 'Creamy tomato-based curry', 550.00, 180.00, TRUE, TRUE, FALSE, 'medium', 15, 3),
  ('mi00000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000002', 'Paneer Tikka Masala', 'PTM', 'Cottage cheese in spiced gravy', 480.00, 150.00, TRUE, FALSE, TRUE, 'medium', 15, 4),
  ('mi00000-0000-0000-0000-000000000009', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000002', 'Lamb Chops', 'LMC', 'Grilled lamb chops with mint sauce', 950.00, 400.00, TRUE, TRUE, FALSE, 'mild', 25, 5),
  
  -- Nepali Specials
  ('mi00000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000003', 'Dal Bhat Set', 'DBS', 'Traditional Nepali meal with rice, dal, curry & pickles', 350.00, 100.00, TRUE, TRUE, FALSE, 'medium', 12, 1),
  ('mi00000-0000-0000-0000-000000000011', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000003', 'Newari Khaja Set', 'NKS', 'Traditional Newari feast', 650.00, 200.00, TRUE, TRUE, FALSE, 'hot', 20, 2),
  ('mi00000-0000-0000-0000-000000000012', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000003', 'Thakali Set', 'TKS', 'Complete Thakali meal', 450.00, 140.00, TRUE, FALSE, FALSE, 'medium', 15, 3),
  ('mi00000-0000-0000-0000-000000000013', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000003', 'Sekuwa', 'SKW', 'Nepali grilled meat skewers', 550.00, 180.00, TRUE, TRUE, FALSE, 'hot', 18, 4),
  
  -- Momos
  ('mi00000-0000-0000-0000-000000000014', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000004', 'Chicken Momo (Steam)', 'CMS', 'Steamed chicken dumplings (10 pcs)', 280.00, 90.00, TRUE, TRUE, FALSE, 'medium', 12, 1),
  ('mi00000-0000-0000-0000-000000000015', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000004', 'Chicken Momo (Fried)', 'CMF', 'Fried chicken dumplings (10 pcs)', 320.00, 100.00, TRUE, TRUE, FALSE, 'medium', 15, 2),
  ('mi00000-0000-0000-0000-000000000016', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000004', 'Veg Momo (Steam)', 'VMS', 'Steamed vegetable dumplings (10 pcs)', 220.00, 70.00, TRUE, FALSE, TRUE, 'mild', 12, 3),
  ('mi00000-0000-0000-0000-000000000017', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000004', 'Jhol Momo', 'JHM', 'Steamed momos in spicy soup', 350.00, 110.00, TRUE, TRUE, FALSE, 'hot', 15, 4),
  ('mi00000-0000-0000-0000-000000000018', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000004', 'C-Momo', 'CMC', 'Crispy chili momos', 380.00, 120.00, TRUE, TRUE, FALSE, 'extra_hot', 18, 5),
  
  -- Pizzas
  ('mi00000-0000-0000-0000-000000000019', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000005', 'Margherita', 'MRG', 'Classic tomato and mozzarella', 550.00, 180.00, TRUE, FALSE, TRUE, 'none', 15, 1),
  ('mi00000-0000-0000-0000-000000000020', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000005', 'Pepperoni', 'PPR', 'Loaded with pepperoni', 750.00, 250.00, TRUE, TRUE, FALSE, 'mild', 15, 2),
  ('mi00000-0000-0000-0000-000000000021', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000005', 'BBQ Chicken', 'BBC', 'BBQ sauce with grilled chicken', 800.00, 280.00, TRUE, FALSE, FALSE, 'mild', 18, 3),
  ('mi00000-0000-0000-0000-000000000022', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000005', 'Veggie Supreme', 'VGS', 'Loaded with fresh vegetables', 650.00, 200.00, TRUE, FALSE, TRUE, 'none', 15, 4),
  
  -- Beverages
  ('mi00000-0000-0000-0000-000000000023', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000006', 'Fresh Lime Soda', 'FLS', 'Refreshing lime soda', 120.00, 30.00, TRUE, FALSE, TRUE, 'none', 3, 1),
  ('mi00000-0000-0000-0000-000000000024', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000006', 'Mango Lassi', 'MGL', 'Sweet mango yogurt drink', 180.00, 50.00, TRUE, TRUE, TRUE, 'none', 5, 2),
  ('mi00000-0000-0000-0000-000000000025', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000006', 'Masala Tea', 'MST', 'Traditional spiced tea', 80.00, 20.00, TRUE, FALSE, TRUE, 'none', 5, 3),
  ('mi00000-0000-0000-0000-000000000026', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000006', 'Espresso', 'ESP', 'Strong Italian coffee', 150.00, 40.00, TRUE, FALSE, TRUE, 'none', 3, 4),
  ('mi00000-0000-0000-0000-000000000027', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000006', 'Soft Drinks', 'SFT', 'Coke/Sprite/Fanta', 100.00, 40.00, TRUE, FALSE, TRUE, 'none', 1, 5),
  
  -- Desserts
  ('mi00000-0000-0000-0000-000000000028', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000007', 'Chocolate Brownie', 'CHB', 'Warm brownie with ice cream', 280.00, 80.00, TRUE, TRUE, TRUE, 'none', 8, 1),
  ('mi00000-0000-0000-0000-000000000029', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000007', 'Gulab Jamun', 'GLJ', 'Traditional Indian sweet (2 pcs)', 180.00, 50.00, TRUE, FALSE, TRUE, 'none', 5, 2),
  ('mi00000-0000-0000-0000-000000000030', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000007', 'Ice Cream', 'ICE', 'Vanilla/Chocolate/Strawberry', 150.00, 40.00, TRUE, FALSE, TRUE, 'none', 2, 3),
  
  -- Cocktails
  ('mi00000-0000-0000-0000-000000000031', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000008', 'Mojito', 'MJT', 'Classic rum cocktail with mint', 450.00, 120.00, TRUE, TRUE, TRUE, 'none', 5, 1),
  ('mi00000-0000-0000-0000-000000000032', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000008', 'Margarita', 'MRG', 'Tequila with lime and salt', 500.00, 150.00, TRUE, FALSE, TRUE, 'none', 5, 2),
  ('mi00000-0000-0000-0000-000000000033', 'b0000000-0000-0000-0000-000000000001', 'mc00000-0000-0000-0000-000000000008', 'Long Island', 'LIT', 'Classic long island iced tea', 550.00, 180.00, TRUE, FALSE, TRUE, 'none', 5, 3)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO MENU ADDONS
-- ============================================================================

INSERT INTO public.menu_addons (id, restaurant_id, name, price, category, is_active, sort_order)
VALUES 
  ('ma00000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Extra Cheese', 50.00, 'extra', TRUE, 1),
  ('ma00000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'Extra Sauce', 30.00, 'sauce', TRUE, 2),
  ('ma00000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'French Fries', 120.00, 'side', TRUE, 3),
  ('ma00000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'Steamed Rice', 80.00, 'side', TRUE, 4),
  ('ma00000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'Naan Bread', 60.00, 'side', TRUE, 5),
  ('ma00000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'Extra Momo (5 pcs)', 150.00, 'extra', TRUE, 6),
  ('ma00000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 'Garlic Mayo', 40.00, 'sauce', TRUE, 7),
  ('ma00000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 'Chili Flakes', 0.00, 'topping', TRUE, 8)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO CUSTOMERS
-- ============================================================================

INSERT INTO public.customers (id, restaurant_id, name, email, phone, address, total_orders, total_spent, loyalty_points)
VALUES 
  ('cu00000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Ram Sharma', 'ram@example.com', '+977-9841000001', 'Lazimpat, Kathmandu', 15, 12500.00, 125),
  ('cu00000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'Sita Thapa', 'sita@example.com', '+977-9841000002', 'Thamel, Kathmandu', 8, 6800.00, 68),
  ('cu00000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'Hari Gurung', 'hari@example.com', '+977-9841000003', 'Patan, Lalitpur', 22, 18900.00, 189),
  ('cu00000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'Gita Rai', 'gita@example.com', '+977-9841000004', 'Bhaktapur', 5, 4200.00, 42),
  ('cu00000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'Krishna Tamang', 'krishna@example.com', '+977-9841000005', 'Balaju, Kathmandu', 12, 9600.00, 96)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO SUPPLIERS
-- ============================================================================

INSERT INTO public.suppliers (id, restaurant_id, name, contact_person, email, phone, address, payment_terms, is_active)
VALUES 
  ('su00000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Nepal Foods Pvt Ltd', 'Rajesh Kumar', 'orders@nepalfoods.com', '+977-1-4567890', 'Kalimati, Kathmandu', 'Net 30', TRUE),
  ('su00000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'Fresh Produce Co', 'Sunita Shrestha', 'fresh@produce.com', '+977-1-4567891', 'Balkhu, Kathmandu', 'Net 15', TRUE),
  ('su00000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'Meat & Poultry Suppliers', 'Binod Karki', 'meat@suppliers.com', '+977-1-4567892', 'Kalanki, Kathmandu', 'COD', TRUE),
  ('su00000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'Beverage Distributors Nepal', 'Priya Malik', 'beverages@dist.com', '+977-1-4567893', 'Tripureshwor, Kathmandu', 'Net 30', TRUE)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO INVENTORY ITEMS
-- ============================================================================

INSERT INTO public.inventory_items (id, restaurant_id, supplier_id, name, sku, category, unit, current_stock, min_stock_level, cost_per_unit, status)
VALUES 
  ('in00000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000001', 'Basmati Rice', 'RICE-001', 'Grains', 'kg', 50.000, 10.000, 120.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000001', 'Wheat Flour', 'FLOUR-001', 'Grains', 'kg', 30.000, 5.000, 80.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000001', 'Cooking Oil', 'OIL-001', 'Oils', 'liter', 20.000, 5.000, 250.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000002', 'Onions', 'VEG-001', 'Vegetables', 'kg', 25.000, 10.000, 60.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000002', 'Tomatoes', 'VEG-002', 'Vegetables', 'kg', 15.000, 5.000, 80.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000002', 'Potatoes', 'VEG-003', 'Vegetables', 'kg', 40.000, 15.000, 50.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000003', 'Chicken Breast', 'MEAT-001', 'Meat', 'kg', 10.000, 5.000, 450.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000003', 'Lamb/Mutton', 'MEAT-002', 'Meat', 'kg', 8.000, 3.000, 950.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000009', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000003', 'Fish Fillet', 'MEAT-003', 'Seafood', 'kg', 5.000, 2.000, 800.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000004', 'Coca-Cola (330ml)', 'BEV-001', 'Beverages', 'bottle', 48.000, 24.000, 40.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000011', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000001', 'Mozzarella Cheese', 'DAIRY-001', 'Dairy', 'kg', 5.000, 2.000, 1200.00, 'in_stock'),
  ('in00000-0000-0000-0000-000000000012', 'b0000000-0000-0000-0000-000000000001', 'su00000-0000-0000-0000-000000000001', 'Paneer', 'DAIRY-002', 'Dairy', 'kg', 4.000, 2.000, 600.00, 'in_stock')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DEMO SUBSCRIPTION (Free tier for demo org)
-- ============================================================================

INSERT INTO public.subscriptions (id, organization_id, plan, status, billing_cycle, amount, currency, current_period_start, current_period_end)
VALUES (
  'sb00000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'premium',
  'active',
  'monthly',
  4999.00,
  'NPR',
  NOW(),
  NOW() + INTERVAL '30 days'
) ON CONFLICT DO NOTHING;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$ BEGIN 
  RAISE NOTICE 'Valanthir demo seed data inserted successfully!';
  RAISE NOTICE 'Demo Restaurant: The Demo Kitchen';
  RAISE NOTICE 'Spaces: 4 (Main Hall, Garden, Rooftop, Private Room)';
  RAISE NOTICE 'Tables: 12';
  RAISE NOTICE 'Menu Categories: 8';
  RAISE NOTICE 'Menu Items: 33';
  RAISE NOTICE 'Staff Members: 5';
  RAISE NOTICE 'Customers: 5';
  RAISE NOTICE 'Suppliers: 4';
  RAISE NOTICE 'Inventory Items: 12';
END $$;
