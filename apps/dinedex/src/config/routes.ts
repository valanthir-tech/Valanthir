/**
 * Centralized Route Configuration
 * All route paths are defined here to avoid hardcoding throughout the app
 */

// Base path configuration - Use root path when deployed on dinedex.valanthir.com subdomain
export const BASE_PATH = import.meta.env.VITE_APP_BASE_PATH || ''

// Helper function to create full paths
const route = (path: string) => `${BASE_PATH}${path}`

// All application routes
export const ROUTES = {
  // Home & Auth
  home: route('/'),
  login: route('/login'),
  signup: route('/signup'),
  verifyOtp: route('/verify-otp'),
  forgotPassword: route('/forgot-password'),
  
  // Dashboard
  dashboard: route('/dashboard'),
  aiInsights: route('/ai-insights'),
  
  // Orders
  orders: route('/orders'),
  pos: route('/pos'),
  kot: route('/kot'),
  
  // Menu
  menu: route('/menu'),
  menuCategories: route('/menu/categories'),
  menuAddons: route('/menu/addons'),
  
  // Services
  servicesDineIn: route('/services/dine-in'),
  servicesTakeaway: route('/services/takeaway'),
  servicesDelivery: route('/services/delivery'),
  servicesReservation: route('/services/reservation'),
  servicesLink: route('/services/dinelink'),
  servicesTablesSpaces: route('/services/tables-spaces'),
  
  // Tables
  tables: route('/tables'),
  tablesSpace: route('/tables/space'),
  tablesQR: route('/tables/qr-codes'),
  
  // Finance
  analytics: route('/analytics'),
  financeDaybook: route('/finance/daybook'),
  financeTransactions: route('/finance/transactions'),
  financeSalesPurchase: route('/finance/sales-purchase'),
  financePayments: route('/finance/payments'),
  financeJournalVoucher: route('/finance/journal-voucher'),
  financeExpenses: route('/finance/expenses'),
  financeReports: route('/finance/reports'),
  
  // Inventory
  inventoryOverall: route('/inventory/overall'),
  inventorySuppliers: route('/inventory/suppliers'),
  inventoryOrders: route('/inventory/orders'),
  inventoryStock: route('/inventory/stock'),
  
  // Customer & Staff
  customer: route('/customer'),
  customerEntry: route('/customer/entry'),
  customerMenu: route('/customer/menu'),
  customerCheckout: route('/customer/checkout'),
  staff: route('/staff'),
  staffLogin: route('/staff-login'),
  staffJoin: route('/join'),
  
  // Staff Portal
  staffPortal: route('/staff-portal'),
  staffPortalTables: route('/staff-portal/tables'),
  staffPortalOrders: route('/staff-portal/orders'),
  staffPortalKitchen: route('/staff-portal/kitchen'),
  staffPortalBilling: route('/staff-portal/billing'),
  staffPortalPayments: route('/staff-portal/payments'),
  staffPortalDelivery: route('/staff-portal/delivery'),
  staffPortalInventory: route('/staff-portal/inventory'),
  staffPortalManageStaff: route('/staff-portal/manage-staff'),
  staffPortalCustomers: route('/staff-portal/customers'),
  staffPortalReports: route('/staff-portal/reports'),
  staffPortalMenu: route('/staff-portal/menu'),
  staffPortalFinance: route('/staff-portal/finance'),
  staffPortalProfile: route('/staff-portal/profile'),
  staffPortalUnauthorized: route('/staff-portal/unauthorized'),
  
  // Settings
  settings: route('/settings'),
  settingsRestaurantDetails: route('/settings/restaurant-details'),
  settingsTaxRates: route('/settings/tax-rates'),
  settingsNotifications: route('/settings/notifications'),
  settingsActivityLog: route('/settings/activity-log'),
  settingsDepartment: route('/settings/department'),
  settingsBillingSubscription: route('/settings/billing-subscription'),
  settingsRenewSubscription: route('/settings/renew-subscription'),
  settingsChangePlan: route('/settings/change-plan'),
  settingsUsersRole: route('/settings/users-role'),
  settingsTrash: route('/settings/trash'),
  settingsInvoiceSetting: route('/settings/invoice-setting'),
  settingsInvoices: route('/settings/invoices'),
  settingsKotSetting: route('/settings/kot-setting'),
  settingsPrinter: route('/settings/printer'),
  settingsSupportFeedback: route('/settings/support-feedback'),
  
  // Notifications
  notification: route('/notification'),
} as const

// Helper functions for dynamic routes
export const buildRoute = {
  tables: (spaceId: string) => `${ROUTES.tables}?space=${spaceId}`,
  joinWithToken: (token: string) => `${ROUTES.staffJoin}?token=${token}`,
  posWithType: (type: 'dine_in' | 'takeaway' | 'delivery') => `${ROUTES.pos}?type=${type}`,
  customerEntryWithTable: (tableId: string, tableNo: string) => 
    `${ROUTES.customerEntry}?table=${tableId}&tableNo=${tableNo}`,
  customerEntryWithSpace: (spaceId: string, spaceName: string) => 
    `${ROUTES.customerEntry}?space=${spaceId}&spaceName=${encodeURIComponent(spaceName)}`,
}

// Get the app base URL - uses VITE_APP_URL in production, fallback to window.location.origin
export const getAppBaseUrl = () => {
  // Use environment variable if set (for production)
  const envUrl = import.meta.env.VITE_APP_URL
  if (envUrl) {
    return envUrl.replace(/\/$/, '') // Remove trailing slash
  }
  // Fallback to current origin (works in development)
  return window.location.origin
}

// For external URLs (QR codes, invite links) - uses production URL
export const externalUrl = (path: string) => `${getAppBaseUrl()}${path}`

// Helper to check if current path matches a route (for active state)
export const isActiveRoute = (currentPath: string, routePath: string) => {
  return currentPath === routePath || currentPath.startsWith(`${routePath}/`)
}
