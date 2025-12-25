// Sample data shared across all DineDex pages for realistic interconnected functionality

export interface MenuItem {
  id: string
  name: string
  category: string
  price: number
  description: string
  available: boolean
  image: string
  taxInclusive: boolean
  costPrice: number
  prepTime: number // in minutes
  ingredients: string[]
  spiceLevels?: string[]
  sizes?: { name: string; price: number }[]
  addOns?: { name: string; price: number }[]
}

export interface Customer {
  id: string
  name: string
  phone: string
  email: string
  totalOrders: number
  totalSpent: number
  loyaltyPoints: number
  lastVisit: string
}

export interface Staff {
  id: string
  name: string
  role: string
  department: string
  phone: string
  email: string
  totalSales: number
  ordersServed: number
  joinDate: string
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string | null
  tableId: string | null
  orderType: 'dine-in' | 'takeaway' | 'delivery'
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'
  items: {
    menuItemId: string
    quantity: number
    addOns?: string[]
    notes?: string
    price: number
  }[]
  subtotal: number
  tax: number
  discount: number
  serviceCharge: number
  total: number
  paymentMethod: 'cash' | 'card' | 'online'
  staffId: string
  createdAt: string
  completedAt?: string
}

export interface Table {
  id: string
  number: string
  floor: string
  capacity: number
  status: 'available' | 'occupied' | 'reserved' | 'cleaning'
  qrCode: string
  currentOrderId?: string
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  quantity: number
  unit: string
  minimumThreshold: number
  reorderQuantity: number
  supplier: string
  costPerUnit: number
  lastRestocked: string
  status: 'good' | 'low' | 'critical'
}

// Sample Menu Items
export const sampleMenuItems: MenuItem[] = [
  {
    id: 'm1',
    name: 'Chicken Momo (Steam)',
    category: 'Momo',
    price: 250,
    description: 'Steamed chicken dumplings served with spicy sauce',
    available: true,
    image: 'momo',
    taxInclusive: true,
    costPrice: 120,
    prepTime: 15,
    ingredients: ['Chicken', 'Flour', 'Onions', 'Spices'],
    spiceLevels: ['Mild', 'Medium', 'Hot'],
    addOns: [
      { name: 'Extra Sauce', price: 30 },
      { name: 'Cheese', price: 50 },
    ],
  },
  {
    id: 'm2',
    name: 'Buff Momo (Fried)',
    category: 'Momo',
    price: 280,
    description: 'Crispy fried buffalo dumplings with tangy chutney',
    available: true,
    image: 'momo',
    taxInclusive: true,
    costPrice: 140,
    prepTime: 20,
    ingredients: ['Buffalo Meat', 'Flour', 'Onions', 'Spices'],
    spiceLevels: ['Mild', 'Medium', 'Hot'],
  },
  {
    id: 'm3',
    name: 'Veg Chowmein',
    category: 'Noodles',
    price: 180,
    description: 'Stir-fried noodles with fresh vegetables',
    available: true,
    image: 'noodles',
    taxInclusive: true,
    costPrice: 80,
    prepTime: 12,
    ingredients: ['Noodles', 'Cabbage', 'Carrots', 'Beans', 'Soy Sauce'],
    sizes: [
      { name: 'Regular', price: 180 },
      { name: 'Large', price: 250 },
    ],
  },
  {
    id: 'm4',
    name: 'Chicken Chowmein',
    category: 'Noodles',
    price: 220,
    description: 'Stir-fried noodles with chicken and vegetables',
    available: true,
    image: 'noodles',
    taxInclusive: true,
    costPrice: 110,
    prepTime: 15,
    ingredients: ['Noodles', 'Chicken', 'Vegetables', 'Soy Sauce'],
    sizes: [
      { name: 'Regular', price: 220 },
      { name: 'Large', price: 300 },
    ],
    addOns: [
      { name: 'Extra Egg', price: 40 },
      { name: 'Extra Chicken', price: 80 },
    ],
  },
  {
    id: 'm5',
    name: 'Dal Bhat Set',
    category: 'Main Course',
    price: 350,
    description: 'Traditional Nepali meal with rice, lentils, curry, and vegetables',
    available: true,
    image: 'dal-bhat',
    taxInclusive: false,
    costPrice: 150,
    prepTime: 10,
    ingredients: ['Rice', 'Lentils', 'Curry', 'Vegetables', 'Pickle'],
  },
  {
    id: 'm6',
    name: 'Chicken Curry',
    category: 'Main Course',
    price: 450,
    description: 'Spicy chicken curry with traditional spices',
    available: true,
    image: 'curry',
    taxInclusive: false,
    costPrice: 200,
    prepTime: 25,
    ingredients: ['Chicken', 'Tomatoes', 'Onions', 'Spices', 'Oil'],
    spiceLevels: ['Mild', 'Medium', 'Hot', 'Extra Hot'],
  },
  {
    id: 'm7',
    name: 'Mutton Curry',
    category: 'Main Course',
    price: 550,
    description: 'Tender mutton in aromatic curry sauce',
    available: true,
    image: 'curry',
    taxInclusive: false,
    costPrice: 280,
    prepTime: 35,
    ingredients: ['Mutton', 'Tomatoes', 'Onions', 'Spices', 'Oil'],
    spiceLevels: ['Mild', 'Medium', 'Hot'],
  },
  {
    id: 'm8',
    name: 'Mixed Fried Rice',
    category: 'Rice',
    price: 280,
    description: 'Fried rice with chicken, egg, and vegetables',
    available: true,
    image: 'rice',
    taxInclusive: true,
    costPrice: 130,
    prepTime: 15,
    ingredients: ['Rice', 'Chicken', 'Egg', 'Vegetables', 'Soy Sauce'],
  },
  {
    id: 'm9',
    name: 'Mango Lassi',
    category: 'Beverages',
    price: 120,
    description: 'Refreshing yogurt drink with mango',
    available: true,
    image: 'drink',
    taxInclusive: true,
    costPrice: 50,
    prepTime: 5,
    ingredients: ['Mango', 'Yogurt', 'Sugar', 'Ice'],
    sizes: [
      { name: 'Regular', price: 120 },
      { name: 'Large', price: 180 },
    ],
  },
  {
    id: 'm10',
    name: 'Soft Drinks',
    category: 'Beverages',
    price: 80,
    description: 'Coca Cola, Sprite, Fanta',
    available: true,
    image: 'drink',
    taxInclusive: true,
    costPrice: 40,
    prepTime: 2,
    ingredients: ['Soft Drink'],
  },
  {
    id: 'm11',
    name: 'Gulab Jamun',
    category: 'Desserts',
    price: 150,
    description: 'Sweet milk balls soaked in sugar syrup (2 pieces)',
    available: false,
    image: 'dessert',
    taxInclusive: true,
    costPrice: 60,
    prepTime: 5,
    ingredients: ['Milk Powder', 'Flour', 'Sugar Syrup'],
  },
  {
    id: 'm12',
    name: 'Jeri',
    category: 'Desserts',
    price: 180,
    description: 'Crispy sweet spirals served hot',
    available: true,
    image: 'dessert',
    taxInclusive: true,
    costPrice: 70,
    prepTime: 8,
    ingredients: ['Flour', 'Sugar', 'Ghee'],
  },
]

// Sample Customers
export const sampleCustomers: Customer[] = [
  {
    id: 'c1',
    name: 'Swadesh Nepali',
    phone: '+977-9851234567',
    email: 'swadesh@example.com',
    totalOrders: 45,
    totalSpent: 35600,
    loyaltyPoints: 356,
    lastVisit: '2 hours ago',
  },
  {
    id: 'c2',
    name: 'Priya Sharma',
    phone: '+977-9841234568',
    email: 'priya.sharma@example.com',
    totalOrders: 32,
    totalSpent: 28400,
    loyaltyPoints: 284,
    lastVisit: '1 day ago',
  },
  {
    id: 'c3',
    name: 'Rajesh Thapa',
    phone: '+977-9861234569',
    email: 'rajesh.t@example.com',
    totalOrders: 28,
    totalSpent: 22100,
    loyaltyPoints: 221,
    lastVisit: '3 days ago',
  },
  {
    id: 'c4',
    name: 'Anita Gurung',
    phone: '+977-9851234560',
    email: 'anita.g@example.com',
    totalOrders: 15,
    totalSpent: 12800,
    loyaltyPoints: 128,
    lastVisit: '1 week ago',
  },
]

// Sample Staff
export const sampleStaff: Staff[] = [
  {
    id: 's1',
    name: 'John Doe',
    role: 'Waiter',
    department: 'Front of House',
    phone: '+977-9841111111',
    email: 'john.doe@restaurant.com',
    totalSales: 256000,
    ordersServed: 324,
    joinDate: '2024-01-15',
  },
  {
    id: 's2',
    name: 'Sarah Johnson',
    role: 'Manager',
    department: 'Management',
    phone: '+977-9841111112',
    email: 'sarah.j@restaurant.com',
    totalSales: 180000,
    ordersServed: 145,
    joinDate: '2023-06-10',
  },
  {
    id: 's3',
    name: 'Ram Bahadur',
    role: 'Chef',
    department: 'Kitchen',
    phone: '+977-9841111113',
    email: 'ram.b@restaurant.com',
    totalSales: 0,
    ordersServed: 567,
    joinDate: '2023-03-20',
  },
  {
    id: 's4',
    name: 'Maya Rai',
    role: 'Cashier',
    department: 'Front of House',
    phone: '+977-9841111114',
    email: 'maya.r@restaurant.com',
    totalSales: 420000,
    ordersServed: 489,
    joinDate: '2024-02-01',
  },
]

// Sample Orders
export const sampleOrders: Order[] = [
  {
    id: 'o1',
    orderNumber: 'ORD-001',
    customerId: 'c1',
    tableId: 't1',
    orderType: 'dine-in',
    status: 'preparing',
    items: [
      { menuItemId: 'm1', quantity: 2, price: 250, notes: 'Extra spicy' },
      { menuItemId: 'm4', quantity: 1, price: 220, addOns: ['Extra Egg'] },
      { menuItemId: 'm9', quantity: 2, price: 120 },
    ],
    subtotal: 960,
    tax: 134.4,
    discount: 0,
    serviceCharge: 96,
    total: 1190.4,
    paymentMethod: 'card',
    staffId: 's1',
    createdAt: '2025-11-08T10:30:00',
  },
  {
    id: 'o2',
    orderNumber: 'ORD-002',
    customerId: 'c2',
    tableId: 't5',
    orderType: 'dine-in',
    status: 'completed',
    items: [
      { menuItemId: 'm5', quantity: 2, price: 350 },
      { menuItemId: 'm6', quantity: 1, price: 450 },
      { menuItemId: 'm10', quantity: 3, price: 80 },
    ],
    subtotal: 1390,
    tax: 195.2,
    discount: 100,
    serviceCharge: 139,
    total: 1624.2,
    paymentMethod: 'cash',
    staffId: 's1',
    createdAt: '2025-11-08T09:15:00',
    completedAt: '2025-11-08T10:05:00',
  },
  {
    id: 'o3',
    orderNumber: 'ORD-003',
    customerId: null,
    tableId: null,
    orderType: 'takeaway',
    status: 'ready',
    items: [
      { menuItemId: 'm2', quantity: 3, price: 280 },
      { menuItemId: 'm8', quantity: 1, price: 280 },
    ],
    subtotal: 1120,
    tax: 156.8,
    discount: 0,
    serviceCharge: 0,
    total: 1276.8,
    paymentMethod: 'online',
    staffId: 's4',
    createdAt: '2025-11-08T11:00:00',
  },
  {
    id: 'o4',
    orderNumber: 'ORD-004',
    customerId: 'c3',
    tableId: 't8',
    orderType: 'dine-in',
    status: 'pending',
    items: [
      { menuItemId: 'm7', quantity: 1, price: 550 },
      { menuItemId: 'm3', quantity: 2, price: 180 },
      { menuItemId: 'm12', quantity: 2, price: 180 },
    ],
    subtotal: 1270,
    tax: 177.8,
    discount: 50,
    serviceCharge: 127,
    total: 1524.8,
    paymentMethod: 'cash',
    staffId: 's2',
    createdAt: '2025-11-08T11:45:00',
  },
  {
    id: 'o5',
    orderNumber: 'ORD-005',
    customerId: null,
    tableId: null,
    orderType: 'delivery',
    status: 'preparing',
    items: [
      { menuItemId: 'm1', quantity: 4, price: 250 },
      { menuItemId: 'm4', quantity: 2, price: 220 },
      { menuItemId: 'm10', quantity: 4, price: 80 },
    ],
    subtotal: 1760,
    tax: 246.4,
    discount: 0,
    serviceCharge: 176,
    total: 2182.4,
    paymentMethod: 'online',
    staffId: 's1',
    createdAt: '2025-11-08T11:20:00',
  },
]

// Sample Tables
export const sampleTables: Table[] = [
  { id: 't1', number: '1', floor: 'Ground Floor', capacity: 4, status: 'occupied', qrCode: 'QR001', currentOrderId: 'o1' },
  { id: 't2', number: '2', floor: 'Ground Floor', capacity: 2, status: 'available', qrCode: 'QR002' },
  { id: 't3', number: '3', floor: 'Ground Floor', capacity: 6, status: 'reserved', qrCode: 'QR003' },
  { id: 't4', number: '4', floor: 'Ground Floor', capacity: 4, status: 'cleaning', qrCode: 'QR004' },
  { id: 't5', number: '5', floor: 'First Floor', capacity: 8, status: 'available', qrCode: 'QR005' },
  { id: 't6', number: '6', floor: 'First Floor', capacity: 4, status: 'available', qrCode: 'QR006' },
  { id: 't7', number: '7', floor: 'First Floor', capacity: 2, status: 'available', qrCode: 'QR007' },
  { id: 't8', number: '8', floor: 'First Floor', capacity: 4, status: 'occupied', qrCode: 'QR008', currentOrderId: 'o4' },
]

// Sample Inventory
export const sampleInventory: InventoryItem[] = [
  {
    id: 'i1',
    name: 'Chicken (Fresh)',
    category: 'Meat',
    quantity: 25,
    unit: 'kg',
    minimumThreshold: 10,
    reorderQuantity: 30,
    supplier: 'Nepal Meat Suppliers',
    costPerUnit: 450,
    lastRestocked: '2 days ago',
    status: 'good',
  },
  {
    id: 'i2',
    name: 'Rice (Basmati)',
    category: 'Grains',
    quantity: 8,
    unit: 'kg',
    minimumThreshold: 15,
    reorderQuantity: 50,
    supplier: 'Grain Traders Ltd',
    costPerUnit: 120,
    lastRestocked: '1 week ago',
    status: 'low',
  },
  {
    id: 'i3',
    name: 'Tomatoes',
    category: 'Vegetables',
    quantity: 3,
    unit: 'kg',
    minimumThreshold: 5,
    reorderQuantity: 20,
    supplier: 'Fresh Vegetables Co',
    costPerUnit: 80,
    lastRestocked: '3 days ago',
    status: 'critical',
  },
  {
    id: 'i4',
    name: 'Cooking Oil',
    category: 'Pantry',
    quantity: 15,
    unit: 'liters',
    minimumThreshold: 10,
    reorderQuantity: 25,
    supplier: 'Kathmandu Suppliers',
    costPerUnit: 280,
    lastRestocked: '1 day ago',
    status: 'good',
  },
  {
    id: 'i5',
    name: 'Onions',
    category: 'Vegetables',
    quantity: 6,
    unit: 'kg',
    minimumThreshold: 8,
    reorderQuantity: 25,
    supplier: 'Fresh Vegetables Co',
    costPerUnit: 60,
    lastRestocked: '4 days ago',
    status: 'low',
  },
  {
    id: 'i6',
    name: 'Flour (All Purpose)',
    category: 'Grains',
    quantity: 35,
    unit: 'kg',
    minimumThreshold: 20,
    reorderQuantity: 50,
    supplier: 'Grain Traders Ltd',
    costPerUnit: 85,
    lastRestocked: '5 days ago',
    status: 'good',
  },
  {
    id: 'i7',
    name: 'Buffalo Meat',
    category: 'Meat',
    quantity: 12,
    unit: 'kg',
    minimumThreshold: 8,
    reorderQuantity: 20,
    supplier: 'Nepal Meat Suppliers',
    costPerUnit: 520,
    lastRestocked: '1 day ago',
    status: 'good',
  },
  {
    id: 'i8',
    name: 'Noodles (Wai Wai)',
    category: 'Pantry',
    quantity: 4,
    unit: 'kg',
    minimumThreshold: 10,
    reorderQuantity: 30,
    supplier: 'Kathmandu Suppliers',
    costPerUnit: 180,
    lastRestocked: '1 week ago',
    status: 'critical',
  },
]

// Helper functions
export const getMenuItemById = (id: string): MenuItem | undefined => {
  return sampleMenuItems.find(item => item.id === id)
}

export const getCustomerById = (id: string): Customer | undefined => {
  return sampleCustomers.find(customer => customer.id === id)
}

export const getStaffById = (id: string): Staff | undefined => {
  return sampleStaff.find(staff => staff.id === id)
}

export const getTableById = (id: string): Table | undefined => {
  return sampleTables.find(table => table.id === id)
}

export const getOrderById = (id: string): Order | undefined => {
  return sampleOrders.find(order => order.id === id)
}

// Calculate order statistics
export const getOrderStats = () => {
  const today = new Date().toDateString()
  const todayOrders = sampleOrders.filter(order => 
    new Date(order.createdAt).toDateString() === today
  )
  
  return {
    totalOrders: todayOrders.length,
    totalRevenue: todayOrders.reduce((sum, order) => sum + order.total, 0),
    averageOrderValue: todayOrders.length > 0 
      ? todayOrders.reduce((sum, order) => sum + order.total, 0) / todayOrders.length 
      : 0,
    pendingOrders: sampleOrders.filter(o => o.status === 'pending').length,
    preparingOrders: sampleOrders.filter(o => o.status === 'preparing').length,
    completedOrders: sampleOrders.filter(o => o.status === 'completed').length,
  }
}

// Get top selling items
export const getTopSellingItems = () => {
  const itemSales: { [key: string]: { quantity: number; revenue: number } } = {}
  
  sampleOrders.forEach(order => {
    order.items.forEach(item => {
      if (!itemSales[item.menuItemId]) {
        itemSales[item.menuItemId] = { quantity: 0, revenue: 0 }
      }
      itemSales[item.menuItemId].quantity += item.quantity
      itemSales[item.menuItemId].revenue += item.price * item.quantity
    })
  })
  
  return Object.entries(itemSales)
    .map(([menuItemId, data]) => ({
      menuItem: getMenuItemById(menuItemId),
      ...data,
    }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)
}
