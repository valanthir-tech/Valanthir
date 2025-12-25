import { useMemo } from 'react'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

/**
 * Data Bridge Hook
 * Returns real data from Supabase - NO SAMPLE DATA FALLBACK
 * All data comes from the database only
 */
export function useAppData() {
  const { currentRestaurant, isAuthenticated } = useSupabaseAuth()
  const restaurantData = useRestaurantData()

  // We're using real data when authenticated with a restaurant
  const isUsingRealData = isAuthenticated && !!currentRestaurant

  // ============================================================================
  // STATS - Real data only
  // ============================================================================

  const stats = useMemo(() => {
    // Return real stats or empty defaults
    return restaurantData.stats || {
      todaySales: 0,
      todayOrders: 0,
      pendingOrders: 0,
      activeKOTs: 0,
      availableTables: 0,
      totalTables: 0,
      monthlyRevenue: 0,
      averageOrderValue: 0,
    }
  }, [restaurantData.stats])

  // ============================================================================
  // MENU - Real data only
  // ============================================================================

  const menuItems = useMemo(() => {
    return restaurantData.menuItems || []
  }, [restaurantData.menuItems])

  const menuCategories = useMemo(() => {
    return restaurantData.menuCategories || []
  }, [restaurantData.menuCategories])

  // ============================================================================
  // ORDERS - Real data only
  // ============================================================================

  const orders = useMemo(() => {
    return restaurantData.orders || []
  }, [restaurantData.orders])

  const activeOrders = useMemo(() => {
    return restaurantData.activeOrders || []
  }, [restaurantData.activeOrders])

  // ============================================================================
  // TABLES - Real data only
  // ============================================================================

  const tables = useMemo(() => {
    return restaurantData.tables || []
  }, [restaurantData.tables])

  const spaces = useMemo(() => {
    return restaurantData.spaces || []
  }, [restaurantData.spaces])

  // ============================================================================
  // KOTS - Real data only
  // ============================================================================

  const kots = useMemo(() => {
    return restaurantData.kots || []
  }, [restaurantData.kots])

  const activeKOTs = useMemo(() => {
    return restaurantData.activeKOTs || []
  }, [restaurantData.activeKOTs])

  // ============================================================================
  // CUSTOMERS - Real data only
  // ============================================================================

  const customers = useMemo(() => {
    return restaurantData.customers || []
  }, [restaurantData.customers])

  // ============================================================================
  // STAFF - Real data only
  // ============================================================================

  const staffMembers = useMemo(() => {
    return restaurantData.staffMembers || []
  }, [restaurantData.staffMembers])

  // ============================================================================
  // INVENTORY - Empty for now (will be implemented later)
  // ============================================================================

  const inventory = useMemo(() => {
    return []
  }, [])

  // ============================================================================
  // TOP PERFORMERS - Calculated from real data
  // ============================================================================

  const topSellingItems = useMemo(() => {
    // Calculate top items from real orders
    const itemCounts: Record<string, { name: string; count: number; revenue: number }> = {}
    
    orders.forEach((order: any) => {
      if (order.items) {
        order.items.forEach((item: any) => {
          const key = item.menu_item_id || item.id
          if (!itemCounts[key]) {
            itemCounts[key] = { name: item.item_name || item.name, count: 0, revenue: 0 }
          }
          itemCounts[key].count += item.quantity || 1
          itemCounts[key].revenue += item.total_price || (item.unit_price * (item.quantity || 1))
        })
      }
    })

    return Object.entries(itemCounts)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [orders])

  const topStaff = useMemo(() => {
    // Calculate top staff from real orders
    const staffSales: Record<string, { id: string; name: string; ordersServed: number; totalSales: number }> = {}
    
    orders.forEach((order: any) => {
      if (order.staff_id) {
        const staff = staffMembers.find((s: any) => s.id === order.staff_id)
        if (!staffSales[order.staff_id]) {
          staffSales[order.staff_id] = {
            id: order.staff_id,
            name: staff?.display_name || (staff as any)?.user?.full_name || 'Unknown Staff',
            ordersServed: 0,
            totalSales: 0
          }
        }
        staffSales[order.staff_id].ordersServed += 1
        staffSales[order.staff_id].totalSales += Number(order.total_amount) || 0
      }
    })

    return Object.values(staffSales)
      .sort((a, b) => b.totalSales - a.totalSales)
      .slice(0, 5)
  }, [orders, staffMembers])

  const topCustomers = useMemo(() => {
    return [...customers]
      .sort((a: any, b: any) => 
        (Number(b.total_spent) || 0) - (Number(a.total_spent) || 0)
      )
      .slice(0, 5)
  }, [customers])

  // ============================================================================
  // RETURN
  // ============================================================================

  return {
    // Meta
    isLoading: restaurantData.isLoading,
    isUsingRealData,
    isConnected: restaurantData.isSubscribed,

    // Stats
    stats,

    // Menu
    menuItems,
    menuCategories,

    // Orders
    orders,
    activeOrders,

    // Tables
    tables,
    spaces,

    // KOT
    kots,
    activeKOTs,

    // Customers
    customers,
    topCustomers,

    // Staff
    staffMembers,
    topStaff,

    // Inventory
    inventory,

    // Top performers
    topSellingItems,

    // Refresh functions
    refreshStats: restaurantData.refreshStats,
    refreshMenu: restaurantData.refreshMenu,
    refreshOrders: restaurantData.refreshOrders,
    refreshTables: restaurantData.refreshTables,
    refreshKOTs: restaurantData.refreshKOTs,
    refreshCustomers: restaurantData.refreshCustomers,
    refreshStaff: restaurantData.refreshStaff,
  }
}

export default useAppData

