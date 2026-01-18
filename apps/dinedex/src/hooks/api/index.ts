// ============================================================================
// API HOOKS INDEX
// Export all API hooks for easy importing
// ============================================================================

export { useOrders } from './useOrders'
export { useTableSessions } from './useTableSessions'
export { useOrderCancellation } from './useOrderCancellation'
export { useMenu } from './useMenu'
export { useTables } from './useTables'
export { useKOT } from './useKOT'
export { useCustomers } from './useCustomers'
export { useInventory } from './useInventory'
export { useStaff } from './useStaff'
export { useStaffInvitations } from './useStaffInvitations'
export { useNotifications } from './useNotifications'
export { useReservations } from './useReservations'
export { useSpaces } from './useSpaces'
export { useExpenses } from './useExpenses'
export { useRestaurant } from './useRestaurant'
export { useDepartments } from './useDepartments'
export { useActivityLogs } from './useActivityLogs'
export { useTrash } from './useTrash'
export { usePrinters } from './usePrinters'
export { useSupport } from './useSupport'
export { useSubscription } from './useSubscription'
export { useDashboardData } from './useDashboardData'
export { usePayments } from './usePayments'
export type { PaymentResult } from './usePayments'
export { useTransactions } from './useTransactions'
export { useInvoices } from './useInvoices'
export { useDeliveryTracking } from './useDeliveryTracking'
export { useDaybookSummary } from './useDaybookSummary'
export { useInsights } from './useInsights'
export type {
  PeakHourData,
  LowStockItem,
  MenuItemPerformance,
  RevenueForecast,
  CustomerRetentionData,
  PricingInsight,
  InsightSummary
} from './useInsights'

// Re-export types
export type { default as UseOrdersReturn } from './useOrders'
export type { default as UseMenuReturn } from './useMenu'
export type { default as UseTablesReturn } from './useTables'
export type { default as UseKOTReturn } from './useKOT'
export type { default as UseCustomersReturn } from './useCustomers'
export type { default as UseInventoryReturn } from './useInventory'
export type { default as UseStaffReturn } from './useStaff'
export type { UseStaffInvitationsReturn } from './useStaffInvitations'

