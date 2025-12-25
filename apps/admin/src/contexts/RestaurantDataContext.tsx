import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { useSupabaseAuth } from './SupabaseAuthContext'
import type { 
  MenuItem, 
  MenuCategory, 
  Order, 
  Table, 
  Space, 
  Customer,
  Staff,
  KOT
} from '@/lib/database.types'

// ============================================================================
// TYPES
// ============================================================================

interface DashboardStats {
  todaySales: number
  todayOrders: number
  pendingOrders: number
  activeKOTs: number
  availableTables: number
  totalTables: number
  monthlyRevenue: number
  averageOrderValue: number
}

interface RestaurantDataContextType {
  // Loading States
  isLoading: boolean
  
  // Dashboard
  stats: DashboardStats | null
  refreshStats: () => Promise<void>
  
  // Menu
  menuItems: MenuItem[]
  menuCategories: MenuCategory[]
  refreshMenu: () => Promise<void>
  
  // Orders
  orders: Order[]
  activeOrders: Order[]
  refreshOrders: () => Promise<void>
  
  // Tables
  tables: Table[]
  spaces: Space[]
  refreshTables: () => Promise<void>
  
  // KOT
  kots: KOT[]
  activeKOTs: KOT[]
  refreshKOTs: () => Promise<void>
  
  // Customers
  customers: Customer[]
  refreshCustomers: () => Promise<void>
  
  // Staff
  staffMembers: Staff[]
  refreshStaff: () => Promise<void>
  
  // Real-time subscription status
  isSubscribed: boolean
}

// ============================================================================
// CONTEXT
// ============================================================================

const RestaurantDataContext = createContext<RestaurantDataContextType | undefined>(undefined)

// ============================================================================
// PROVIDER
// ============================================================================

interface Props {
  children: ReactNode
}

export function RestaurantDataProvider({ children }: Props) {
  const { currentRestaurant, isAuthenticated } = useSupabaseAuth()
  
  // Loading state
  const [isLoading, setIsLoading] = useState(true)
  const [isSubscribed, setIsSubscribed] = useState(false)
  
  // Data states
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [tables, setTables] = useState<Table[]>([])
  const [spaces, setSpaces] = useState<Space[]>([])
  const [kots, setKOTs] = useState<KOT[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [staffMembers, setStaffMembers] = useState<Staff[]>([])

  const restaurantId = currentRestaurant?.id

  // ============================================================================
  // FETCH FUNCTIONS
  // ============================================================================

  const fetchStats = useCallback(async () => {
    if (!restaurantId) return
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    try {
      // Fetch today's orders
      const { data: todayOrders } = await supabase
        .from('orders')
        .select('total_amount, status')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', today.toISOString())

      // Fetch monthly orders
      const { data: monthlyOrders } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', startOfMonth.toISOString())
        .eq('status', 'completed')

      // Fetch active KOTs
      const { count: activeKOTCount } = await supabase
        .from('kot')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restaurantId)
        .in('status', ['pending', 'preparing'])

      // Fetch tables
      const { data: tablesData } = await supabase
        .from('tables')
        .select('status')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)

      const todaySales = todayOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0
      const pendingCount = todayOrders?.filter(o => o.status === 'pending' || o.status === 'preparing').length || 0
      const monthlyRevenue = monthlyOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0
      const completedOrders = todayOrders?.filter(o => o.status === 'completed').length || 1
      const availableTables = tablesData?.filter(t => t.status === 'available').length || 0

      setStats({
        todaySales,
        todayOrders: todayOrders?.length || 0,
        pendingOrders: pendingCount,
        activeKOTs: activeKOTCount || 0,
        availableTables,
        totalTables: tablesData?.length || 0,
        monthlyRevenue,
        averageOrderValue: todaySales / completedOrders,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
  }
  }, [restaurantId])

  const fetchMenu = useCallback(async () => {
    if (!restaurantId) return

    try {
      const [itemsResult, categoriesResult] = await Promise.all([
        supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .order('sort_order'),
        supabase
          .from('menu_categories')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .order('sort_order')
      ])

      if (itemsResult.error) throw itemsResult.error
      if (categoriesResult.error) throw categoriesResult.error

      setMenuItems(itemsResult.data || [])
      setMenuCategories(categoriesResult.data || [])
    } catch (error) {
      console.error('Error fetching menu:', error)
    }
  }, [restaurantId])

  const fetchOrders = useCallback(async () => {
    if (!restaurantId) return

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }, [restaurantId])

  const fetchTables = useCallback(async () => {
    if (!restaurantId) return

    try {
      const [tablesResult, spacesResult] = await Promise.all([
        supabase
          .from('tables')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .eq('is_active', true),
        supabase
          .from('spaces')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .eq('is_active', true)
      ])

      if (tablesResult.error) throw tablesResult.error
      if (spacesResult.error) throw spacesResult.error

      setTables(tablesResult.data || [])
      setSpaces(spacesResult.data || [])
    } catch (error) {
      console.error('Error fetching tables:', error)
    }
  }, [restaurantId])

  const fetchKOTs = useCallback(async () => {
    if (!restaurantId) return

    try {
      const { data, error } = await supabase
        .from('kot')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setKOTs(data || [])
    } catch (error) {
      console.error('Error fetching KOTs:', error)
    }
  }, [restaurantId])

  const fetchCustomers = useCallback(async () => {
    if (!restaurantId) return

    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setCustomers(data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }, [restaurantId])

  const fetchStaff = useCallback(async () => {
    if (!restaurantId) return

    try {
      const { data, error } = await supabase
        .from('staff')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('display_name')

      if (error) throw error
      setStaffMembers(data || [])
    } catch (error) {
      console.error('Error fetching staff:', error)
    }
  }, [restaurantId])

  // ============================================================================
  // REFRESH FUNCTIONS
  // ============================================================================

  const refreshStats = useCallback(async () => {
    await fetchStats()
  }, [fetchStats])

  const refreshMenu = useCallback(async () => {
    await fetchMenu()
  }, [fetchMenu])

  const refreshOrders = useCallback(async () => {
    await fetchOrders()
  }, [fetchOrders])

  const refreshTables = useCallback(async () => {
    await fetchTables()
  }, [fetchTables])

  const refreshKOTs = useCallback(async () => {
    await fetchKOTs()
  }, [fetchKOTs])

  const refreshCustomers = useCallback(async () => {
    await fetchCustomers()
  }, [fetchCustomers])

  const refreshStaff = useCallback(async () => {
    await fetchStaff()
  }, [fetchStaff])

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    if (isAuthenticated && restaurantId) {
      setIsLoading(true)
      Promise.all([
        fetchStats(),
        fetchMenu(),
        fetchOrders(),
        fetchTables(),
        fetchKOTs(),
        fetchCustomers(),
        fetchStaff()
      ]).finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [isAuthenticated, restaurantId, fetchStats, fetchMenu, fetchOrders, fetchTables, fetchKOTs, fetchCustomers, fetchStaff])

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const activeOrders = orders.filter(o => 
    o.status === 'pending' || o.status === 'preparing' || o.status === 'completed'
  )

  const activeKOTs = kots.filter(k => 
    k.status === 'pending' || k.status === 'preparing' || k.status === 'sent_to_kitchen'
  )

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================

  const value: RestaurantDataContextType = {
    isLoading,
    stats,
    refreshStats,
    menuItems,
    menuCategories,
    refreshMenu,
    orders,
    activeOrders,
    refreshOrders,
    tables,
    spaces,
    refreshTables,
    kots,
    activeKOTs,
    refreshKOTs,
    customers,
    refreshCustomers,
    staffMembers,
    refreshStaff,
    isSubscribed,
  }

  return (
    <RestaurantDataContext.Provider value={value}>
      {children}
    </RestaurantDataContext.Provider>
  )
}

// ============================================================================
// HOOK
// ============================================================================

export function useRestaurantData() {
  const context = useContext(RestaurantDataContext)
  if (context === undefined) {
    throw new Error('useRestaurantData must be used within RestaurantDataProvider')
  }
  return context
}

export default RestaurantDataContext

