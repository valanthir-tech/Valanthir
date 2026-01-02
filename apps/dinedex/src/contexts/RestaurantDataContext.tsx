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

// RPC response type helper
interface RpcResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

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
  const { currentRestaurant, isAuthenticated, currentStaff, user } = useSupabaseAuth()
  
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

  // Use currentRestaurant?.id if available, otherwise fallback to currentStaff?.restaurant_id
  // This ensures staff portal can fetch data even if currentRestaurant hasn't loaded yet
  const restaurantId = currentRestaurant?.id || currentStaff?.restaurant_id

  // ============================================================================
  // FETCH FUNCTIONS
  // ============================================================================

  const fetchStats = useCallback(async () => {
    if (!restaurantId) {
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] fetchStats: No restaurant ID')
      }
      return
    }
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    try {
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Fetching stats for restaurant:', restaurantId)
      }
      
      // Fetch today's orders
      const { data: todayOrders, error: todayOrdersError } = await supabase
        .from('orders')
        .select('total_amount, status')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', today.toISOString())

      if (todayOrdersError) {
        console.error('[RestaurantData] Error fetching today orders:', todayOrdersError)
      }

      // Fetch monthly orders
      const { data: monthlyOrders, error: monthlyOrdersError } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', startOfMonth.toISOString())
        .eq('status', 'completed')

      if (monthlyOrdersError) {
        console.error('[RestaurantData] Error fetching monthly orders:', monthlyOrdersError)
      }

      // Fetch active KOTs
      const { count: activeKOTCount, error: kotError } = await supabase
        .from('kot')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restaurantId)
        .in('status', ['pending', 'preparing'])

      if (kotError) {
        console.error('[RestaurantData] Error fetching KOTs:', kotError)
      }

      // Fetch tables
      const { data: tablesData, error: tablesError } = await supabase
        .from('tables')
        .select('status')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)

      if (tablesError) {
        console.error('[RestaurantData] Error fetching tables:', tablesError)
      }

      const todaySales = todayOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0
      const pendingCount = todayOrders?.filter(o => o.status === 'pending' || o.status === 'preparing').length || 0
      const monthlyRevenue = monthlyOrders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0
      const completedOrders = todayOrders?.filter(o => o.status === 'completed').length || 1
      const availableTables = tablesData?.filter(t => t.status === 'available').length || 0

      const statsData = {
        todaySales,
        todayOrders: todayOrders?.length || 0,
        pendingOrders: pendingCount,
        activeKOTs: activeKOTCount || 0,
        availableTables,
        totalTables: tablesData?.length || 0,
        monthlyRevenue,
        averageOrderValue: todaySales / completedOrders,
      }

      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Stats calculated:', statsData)
      }
      setStats(statsData)
    } catch (error) {
      console.error('[RestaurantData] Error fetching stats:', error)
      // Set default stats on error
      setStats({
        todaySales: 0,
        todayOrders: 0,
        pendingOrders: 0,
        activeKOTs: 0,
        availableTables: 0,
        totalTables: 0,
        monthlyRevenue: 0,
        averageOrderValue: 0,
      })
    }
  }, [restaurantId])

  const fetchMenu = useCallback(async () => {
    if (!restaurantId) return

    try {
      // If staff is logged in without user session, use RPC functions
      if (currentStaff?.id && !user) {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Fetching menu via RPC for staff:', currentStaff.id)
        }
        
        const [itemsRpcResult, categoriesRpcResult] = await Promise.all([
          supabase
            .rpc('get_staff_menu_items', { p_staff_id: currentStaff.id })
            .single(),
          supabase
            .rpc('get_staff_menu_categories', { p_staff_id: currentStaff.id })
            .single()
        ])

        if (itemsRpcResult.error) {
          console.error('[RestaurantData] RPC error fetching menu items:', itemsRpcResult.error)
        } else {
          const itemsData = itemsRpcResult.data as unknown as RpcResponse<MenuItem[]>
          if (itemsData?.success && itemsData.data) {
            setMenuItems(itemsData.data || [])
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Menu items fetched via RPC:', itemsData.data.length || 0)
            }
          }
        }

        if (categoriesRpcResult.error) {
          console.error('[RestaurantData] RPC error fetching menu categories:', categoriesRpcResult.error)
        } else {
          const categoriesData = categoriesRpcResult.data as unknown as RpcResponse<MenuCategory[]>
          if (categoriesData?.success && categoriesData.data) {
            setMenuCategories(categoriesData.data || [])
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Menu categories fetched via RPC:', categoriesData.data.length || 0)
            }
          }
        }
        return
      }

      // Direct query for authenticated users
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
      console.error('[RestaurantData] Error fetching menu:', error)
      // Set empty arrays on error to prevent undefined issues
      setMenuItems([])
      setMenuCategories([])
    }
  }, [restaurantId, currentStaff?.id, user])

  const fetchOrders = useCallback(async () => {
    if (!restaurantId) {
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] fetchOrders: No restaurant ID')
      }
      return
    }

    try {
      // For staff without user session, use RPC directly (more reliable)
      // For authenticated users, use direct query (includes order_items automatically)
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Fetching orders - conditions:', {
          hasStaff: !!currentStaff?.id,
          staffId: currentStaff?.id,
          hasUser: !!user,
          userId: user?.id,
          restaurantId: restaurantId
        })
      }
      
      if (currentStaff?.id && !user) {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Staff session detected, using RPC for orders:', currentStaff.id)
        }
        
        // RPC returns an array of rows directly, not a single wrapped object
        const { data: ordersData, error: rpcError } = await supabase
          .rpc('get_staff_orders', { p_staff_id: currentStaff.id })

        if (rpcError) {
          console.error('[RestaurantData] RPC error fetching orders:', rpcError)
          throw rpcError
        }

        if (import.meta.env.DEV) {
          console.log('[RestaurantData] RPC response:', { 
            hasData: !!ordersData,
            dataLength: Array.isArray(ordersData) ? ordersData.length : 'not array',
            dataType: typeof ordersData
          })
        }

        if (Array.isArray(ordersData)) {
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] Orders fetched via RPC:', ordersData.length || 0)
          }
          
          // Use get_staff_order_items RPC to bypass RLS (direct query fails for staff)
          if (ordersData.length > 0) {
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Fetching order_items via RPC for staff:', currentStaff.id)
            }
            
            // Fetch all order items at once using RPC
            // Using type cast because TypeScript types may not be regenerated yet
            const { data: allItems, error: itemsError } = await supabase
              .rpc('get_staff_order_items' as any, { p_staff_id: currentStaff.id })
            
            if (itemsError) {
              console.error('[RestaurantData] RPC error fetching order_items:', itemsError)
            } else if (import.meta.env.DEV) {
              console.log('[RestaurantData] Fetched order_items via RPC:', Array.isArray(allItems) ? allItems.length : 0)
            }
            
            // Map items to orders
            const itemsArray = Array.isArray(allItems) ? allItems : []
            const itemsByOrderId = itemsArray.reduce((acc: Record<string, any[]>, item: any) => {
              const orderId = item.order_id
              if (!acc[orderId]) {
                acc[orderId] = []
              }
              acc[orderId].push(item)
              return acc
            }, {})
            
            // Merge items with orders
            const ordersWithItems = ordersData.map((order: any) => ({
              ...order,
              order_items: itemsByOrderId[order.id] || []
            }))
            
            if (import.meta.env.DEV) {
              const ordersWithItemsCount = ordersWithItems.filter((o: any) => o.order_items && o.order_items.length > 0).length
              console.log(`[RestaurantData] Setting ${ordersWithItems.length} orders from RPC, ${ordersWithItemsCount} have items`)
            }
            
            setOrders(ordersWithItems)
            return
          } else {
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] RPC returned empty array - no orders found')
            }
            setOrders([])
            return
          }
        } else {
          if (import.meta.env.DEV) {
            console.warn('[RestaurantData] RPC returned non-array response:', ordersData)
          }
          setOrders([])
          return
        }
      }

      // For authenticated users, use direct query (includes order_items automatically)
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Using direct query for orders (authenticated user)')
      }
      
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('[RestaurantData] Error fetching orders:', error)
        setOrders([])
        return
      }
      
      // Direct query succeeded
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Orders fetched via direct query:', data?.length || 0)
      }
      
      setOrders(data || [])
    } catch (error) {
      console.error('[RestaurantData] Error fetching orders:', error)
      setOrders([]) // Set empty array on error to prevent undefined issues
    }
  }, [restaurantId, currentStaff?.id, user])

  const fetchTables = useCallback(async () => {
    if (!restaurantId) {
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] fetchTables: No restaurant ID')
      }
      return
    }

    try {
      // If staff is logged in without user session, use RPC function for tables
      if (currentStaff?.id && !user) {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Fetching tables via RPC for staff:', currentStaff.id)
        }
        const [tablesRpcResult, spacesRpcResult] = await Promise.all([
          supabase.rpc('get_staff_tables', { p_staff_id: currentStaff.id }),
          supabase.rpc('get_staff_spaces', { p_staff_id: currentStaff.id })
        ])

        if (tablesRpcResult.error) {
          console.error('[RestaurantData] RPC error fetching tables:', tablesRpcResult.error)
          setTables([])
        } else {
          // RPC returns array directly - cast to Table type
          const tablesData = Array.isArray(tablesRpcResult.data) ? tablesRpcResult.data as Table[] : []
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] Tables fetched via RPC:', tablesData.length)
          }
          setTables(tablesData)
        }

        if (spacesRpcResult.error) {
          console.error('[RestaurantData] RPC error fetching spaces:', spacesRpcResult.error)
          setSpaces([])
        } else {
          // Cast to Space type
          const spacesData = Array.isArray(spacesRpcResult.data) ? spacesRpcResult.data as Space[] : []
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] Spaces fetched via RPC:', spacesData.length)
          }
          setSpaces(spacesData)
        }
        return
      }

      // Fallback to direct query (for authenticated users)
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Fetching tables for restaurant:', restaurantId)
      }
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

      if (tablesResult.error) {
        console.error('[RestaurantData] Error fetching tables:', tablesResult.error)
        throw tablesResult.error
      }
      if (spacesResult.error) {
        console.error('[RestaurantData] Error fetching spaces:', spacesResult.error)
        throw spacesResult.error
      }

      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Tables fetched:', tablesResult.data?.length || 0)
        console.log('[RestaurantData] Spaces fetched:', spacesResult.data?.length || 0)
      }
      setTables(tablesResult.data || [])
      setSpaces(spacesResult.data || [])
    } catch (error) {
      console.error('[RestaurantData] Error fetching tables:', error)
      setTables([])
      setSpaces([])
    }
  }, [restaurantId, currentStaff?.id, user])

  const fetchKOTs = useCallback(async () => {
    if (!restaurantId) {
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] fetchKOTs: No restaurant ID')
      }
      return
    }

    try {
      // If staff is logged in without user session, use RPC function
      if (currentStaff?.id && !user) {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Fetching KOTs via RPC for staff:', currentStaff.id)
        }
        const { data: kotsData, error: rpcError } = await supabase
          .rpc('get_staff_kots', { p_staff_id: currentStaff.id })

        if (rpcError) {
          console.error('[RestaurantData] RPC error fetching KOTs:', rpcError)
          setKOTs([])
          return
        }

        // RPC returns array directly
        const kotsArray = Array.isArray(kotsData) ? kotsData : []
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] KOTs fetched via RPC:', kotsArray.length)
        }
        
        // Fetch order items to get KOT items (items are linked via kot_id in order_items)
        if (kotsArray.length > 0) {
          // Using type cast because TypeScript types may not be regenerated yet
          const { data: allItems, error: itemsError } = await supabase
            .rpc('get_staff_order_items' as any, { p_staff_id: currentStaff.id })
          
          if (itemsError) {
            console.error('[RestaurantData] RPC error fetching KOT items:', itemsError)
          }
          
          // Group items by kot_id
          const itemsArray = Array.isArray(allItems) ? allItems : []
          const itemsByKotId = itemsArray.reduce((acc: Record<string, any[]>, item: any) => {
            if (item.kot_id) {
              if (!acc[item.kot_id]) {
                acc[item.kot_id] = []
              }
              acc[item.kot_id].push(item)
            }
            return acc
          }, {})
          
          // Also fetch orders to get order info (order_type, table_id, etc.)
          const { data: ordersData } = await supabase
            .rpc('get_staff_orders', { p_staff_id: currentStaff.id })
          
          const ordersById = (Array.isArray(ordersData) ? ordersData : []).reduce((acc: Record<string, any>, order: any) => {
            acc[order.id] = order
            return acc
          }, {})
          
          // Merge items and order info with KOTs
          const kotsWithItems = kotsArray.map((kot: any) => ({
            ...kot,
            items: itemsByKotId[kot.id] || [],
            order: ordersById[kot.order_id] || null
          }))
          
          if (import.meta.env.DEV) {
            const kotsWithItemsCount = kotsWithItems.filter((k: any) => k.items && k.items.length > 0).length
            console.log(`[RestaurantData] Setting ${kotsWithItems.length} KOTs, ${kotsWithItemsCount} have items`)
          }
          
          setKOTs(kotsWithItems as KOT[])
          return
        }
        
        setKOTs(kotsArray as KOT[])
        return
      }

      // Fallback to direct query (for authenticated users)
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Fetching KOTs for restaurant:', restaurantId)
      }
      const { data, error } = await supabase
        .from('kot')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('[RestaurantData] Error fetching KOTs:', error)
        throw error
      }
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] KOTs fetched:', data?.length || 0)
      }
      setKOTs(data || [])
    } catch (error) {
      console.error('[RestaurantData] Error fetching KOTs:', error)
      setKOTs([])
    }
  }, [restaurantId, currentStaff?.id, user])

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
    // Load data if we have a restaurant ID (either from authenticated user OR staff login)
    // Also wait for currentStaff to be loaded if we're using staff login
    if (restaurantId) {
      // If we have staff but no user, wait for staff to be fully loaded
      if (currentStaff && !user && !currentStaff.id) {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Waiting for staff to be fully loaded...')
        }
        return
      }

      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Loading data for restaurant:', restaurantId, { 
          hasStaff: !!currentStaff, 
          hasUser: !!user,
          staffId: currentStaff?.id 
        })
      }
      setIsLoading(true)
      Promise.all([
        fetchStats(),
        fetchMenu(),
        fetchOrders(),
        fetchTables(),
        fetchKOTs(),
        fetchCustomers(),
        fetchStaff()
      ]).then(() => {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Data loaded successfully')
        }
      }).catch((error) => {
        console.error('[RestaurantData] Error loading data:', error)
      }).finally(() => {
        setIsLoading(false)
      })
    } else {
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] No restaurant ID, skipping data load')
      }
      setIsLoading(false)
    }
  }, [restaurantId, currentStaff?.id, user, fetchStats, fetchMenu, fetchOrders, fetchTables, fetchKOTs, fetchCustomers, fetchStaff])

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const activeOrders = orders.filter(o => 
    o.status === 'pending' || o.status === 'preparing' || o.status === 'completed'
  )

  const activeKOTs = kots.filter(k => 
    k.status === 'pending' || 
    k.status === 'preparing' || 
    k.status === 'sent_to_kitchen' ||
    k.status === 'acknowledged' ||
    k.status === 'completed'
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

