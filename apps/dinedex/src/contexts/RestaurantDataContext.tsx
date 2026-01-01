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
        
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_orders', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[RestaurantData] RPC error fetching orders:', rpcError)
          throw rpcError
        }

        const rpcData = rawRpcData as unknown as RpcResponse<Order[]>
        
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] RPC response:', { 
            success: rpcData?.success, 
            hasData: !!rpcData?.data,
            dataLength: Array.isArray(rpcData?.data) ? rpcData?.data.length : 'not array',
            dataType: typeof rpcData?.data
          })
        }

        if (rpcData?.success && rpcData.data) {
          const ordersData = Array.isArray(rpcData.data) ? rpcData.data : []
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] Orders fetched via RPC:', ordersData.length || 0)
          }
          
          // RPC doesn't include order_items, so fetch them separately for all orders
          if (ordersData.length > 0) {
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Fetching order_items for', ordersData.length, 'orders')
            }
            
            const ordersWithItems = await Promise.all(
              ordersData.map(async (order: any) => {
                const orderId = String(order.id)
                const { data: items, error: itemsError } = await supabase
                  .from('order_items')
                  .select('*')
                  .eq('order_id', orderId)
                
                if (itemsError) {
                  console.error(`[RestaurantData] Error fetching items for order ${orderId}:`, itemsError)
                } else if (import.meta.env.DEV) {
                  console.log(`[RestaurantData] Fetched ${items?.length || 0} items for order ${orderId}`)
                  if (items && items.length > 0) {
                    console.log(`[RestaurantData] Order ${orderId} items:`, items.map((i: any) => ({ id: i.id, item_name: i.item_name, quantity: i.quantity })))
                  }
                }
                
                return {
                  ...order,
                  order_items: items || []
                }
              })
            )
            
            // Validate and set orders
            const validatedOrders = ordersWithItems.map((order: any) => {
              if (!Array.isArray(order.order_items)) {
                if (import.meta.env.DEV) {
                  console.warn(`[RestaurantData] Order ${order.id} has invalid order_items, setting to empty array`)
                }
                return { ...order, order_items: [] }
              }
              return order
            })
            
            if (import.meta.env.DEV) {
              const ordersWithItemsCount = validatedOrders.filter((o: any) => o.order_items && o.order_items.length > 0).length
              console.log(`[RestaurantData] Setting ${validatedOrders.length} orders from RPC, ${ordersWithItemsCount} have items`)
            }
            
            setOrders(validatedOrders)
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
            console.warn('[RestaurantData] RPC returned invalid response:', rpcData)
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
        // If direct query fails (e.g., RLS policy blocks it), fall back to RPC for staff
        if (currentStaff?.id && !user) {
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] Direct query failed, falling back to RPC for staff:', error.message)
          }
          
          const { data: rawRpcData, error: rpcError } = await supabase
            .rpc('get_staff_orders', { p_staff_id: currentStaff.id })
            .single()

          if (rpcError) {
            console.error('[RestaurantData] RPC error fetching orders:', rpcError)
            throw rpcError
          }

          const rpcData = rawRpcData as unknown as RpcResponse<Order[]>
          
          if (rpcData?.success && rpcData.data) {
            const ordersData = rpcData.data || []
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Orders fetched via RPC:', ordersData.length || 0)
            }
            
            // RPC doesn't include order_items, so fetch them separately for all orders
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Fetching order_items for', ordersData.length, 'orders')
            }
            
            const ordersWithItems = await Promise.all(
              ordersData.map(async (order: any) => {
                // Log order details
                if (import.meta.env.DEV) {
                  console.log(`[RestaurantData] Processing order ${order.id} (${order.order_number || 'N/A'}), type: ${typeof order.id}`)
                }
                
                // Always fetch items separately since RPC doesn't include them
                // Ensure order.id is treated as UUID string
                const orderId = String(order.id)
                const { data: items, error: itemsError } = await supabase
                  .from('order_items')
                  .select('*')
                  .eq('order_id', orderId)
                
                if (itemsError) {
                  console.error(`[RestaurantData] Error fetching items for order ${orderId}:`, itemsError)
                } else {
                  if (import.meta.env.DEV) {
                    console.log(`[RestaurantData] Fetched ${items?.length || 0} items for order ${orderId}`)
                    if (items && items.length > 0) {
                      console.log(`[RestaurantData] Order ${orderId} items:`, items.map((i: any) => ({ id: i.id, item_name: i.item_name, quantity: i.quantity })))
                    }
                  }
                }
                
                const orderWithItems = {
                  ...order,
                  order_items: items || []
                }
                
                // Validate items are attached
                if (import.meta.env.DEV) {
                  const itemsCount = Array.isArray(orderWithItems.order_items) ? orderWithItems.order_items.length : 0
                  console.log(`[RestaurantData] Order ${orderId} final items count: ${itemsCount}`)
                }
                
                return orderWithItems
              })
            )
            
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Final orders with items:', ordersWithItems.map((o: any) => ({
                id: o.id,
                order_number: o.order_number,
                items_count: Array.isArray(o.order_items) ? o.order_items.length : 0,
                total_amount: o.total_amount
              })))
            }
            
            // Validate all orders have items attached before setting
            const validatedOrders = ordersWithItems.map((order: any) => {
              if (!Array.isArray(order.order_items)) {
                if (import.meta.env.DEV) {
                  console.warn(`[RestaurantData] Order ${order.id} has invalid order_items, setting to empty array`)
                }
                return {
                  ...order,
                  order_items: []
                }
              }
              return order
            })
            
            if (import.meta.env.DEV) {
              const ordersWithItemsCount = validatedOrders.filter((o: any) => o.order_items && o.order_items.length > 0).length
              console.log(`[RestaurantData] Setting ${validatedOrders.length} orders, ${ordersWithItemsCount} have items`)
            }
            
            setOrders(validatedOrders)
            return
          }
        } else {
          // Not staff fallback, so throw the original error
          console.error('[RestaurantData] Error fetching orders:', error)
          throw error
        }
      }
      
      // Direct query succeeded - check if we got results
      if (import.meta.env.DEV) {
        console.log('[RestaurantData] Orders fetched via direct query:', data?.length || 0)
      }
      
      // If direct query returned 0 orders and we're staff, try RPC as fallback
      // (RLS might be blocking direct query for staff)
      if ((!data || data.length === 0) && currentStaff?.id && !user) {
        if (import.meta.env.DEV) {
          console.log('[RestaurantData] Direct query returned 0 orders for staff, trying RPC fallback...')
        }
        
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_orders', { p_staff_id: currentStaff.id })
          .single()

        if (import.meta.env.DEV) {
          console.log('[RestaurantData] RPC fallback response:', { 
            hasError: !!rpcError, 
            error: rpcError,
            hasData: !!rawRpcData
          })
        }
        
        const rpcData = rawRpcData as unknown as RpcResponse<Order[]>

        if (import.meta.env.DEV) {
          console.log('[RestaurantData] RPC fallback parsed:', { 
            success: rpcData?.success,
            dataLength: rpcData?.data?.length || 0,
            dataType: Array.isArray(rpcData?.data) ? 'array' : typeof rpcData?.data
          })
        }

        if (rpcError) {
          console.error('[RestaurantData] RPC fallback error:', rpcError)
        } else if (rpcData?.success && rpcData.data) {
          const ordersData = Array.isArray(rpcData.data) ? rpcData.data : []
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] RPC fallback successful, fetched:', ordersData.length, 'orders')
            if (ordersData.length > 0) {
              console.log('[RestaurantData] Sample RPC order:', {
                id: ordersData[0].id,
                order_number: ordersData[0].order_number,
                status: ordersData[0].status
              })
            }
          }
          
          // Process orders even if empty array (to ensure items are fetched if orders exist)
          if (ordersData.length > 0) {
            // Fetch order_items separately for RPC data
            const ordersWithItems = await Promise.all(
              ordersData.map(async (order: any) => {
                const orderId = String(order.id)
                const { data: items, error: itemsError } = await supabase
                  .from('order_items')
                  .select('*')
                  .eq('order_id', orderId)
                
                if (itemsError) {
                  console.error(`[RestaurantData] Error fetching items for order ${orderId}:`, itemsError)
                } else if (import.meta.env.DEV) {
                  console.log(`[RestaurantData] Fetched ${items?.length || 0} items for order ${orderId}`)
                }
                
                return {
                  ...order,
                  order_items: items || []
                }
              })
            )
            
            // Validate and set orders
            const validatedOrders = ordersWithItems.map((order: any) => {
              if (!Array.isArray(order.order_items)) {
                return { ...order, order_items: [] }
              }
              return order
            })
            
            if (import.meta.env.DEV) {
              const ordersWithItemsCount = validatedOrders.filter((o: any) => o.order_items && o.order_items.length > 0).length
              console.log(`[RestaurantData] Setting ${validatedOrders.length} orders from RPC, ${ordersWithItemsCount} have items`)
            }
            
            setOrders(validatedOrders)
            return
          } else {
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] RPC fallback returned empty array')
            }
            setOrders([])
            return
          }
        } else if (rpcError) {
          if (import.meta.env.DEV) {
            console.warn('[RestaurantData] RPC fallback also failed:', rpcError)
          }
        }
      }
      
      // Use direct query results (even if empty)
      if (import.meta.env.DEV && data && data.length > 0) {
        const sampleOrder = data[0] as any
        console.log('[RestaurantData] Sample order structure:', {
          id: sampleOrder.id,
          order_number: sampleOrder.order_number,
          has_order_items: !!sampleOrder.order_items,
          order_items_count: Array.isArray(sampleOrder.order_items) ? sampleOrder.order_items.length : 'not array',
          order_items_type: typeof sampleOrder.order_items
        })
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
        const [tablesRpcResult, spacesResult] = await Promise.all([
          supabase
            .rpc('get_staff_tables', { p_staff_id: currentStaff.id })
            .single(),
          supabase
            .from('spaces')
            .select('*')
            .eq('restaurant_id', restaurantId)
            .eq('is_active', true)
        ])

        if (tablesRpcResult.error) {
          console.error('[RestaurantData] RPC error fetching tables:', tablesRpcResult.error)
        } else {
          const tablesData = tablesRpcResult.data as unknown as RpcResponse<Table[]>
          if (tablesData?.success && tablesData.data) {
            if (import.meta.env.DEV) {
              console.log('[RestaurantData] Tables fetched via RPC:', tablesData.data.length || 0)
            }
            setTables(tablesData.data || [])
          }
        }

        if (spacesResult.error) {
          console.error('[RestaurantData] Error fetching spaces:', spacesResult.error)
        } else {
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] Spaces fetched:', spacesResult.data?.length || 0)
          }
          setSpaces(spacesResult.data || [])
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
        const { data: rawRpcData, error: rpcError } = await supabase
          .rpc('get_staff_kots', { p_staff_id: currentStaff.id })
          .single()

        if (rpcError) {
          console.error('[RestaurantData] RPC error fetching KOTs:', rpcError)
          throw rpcError
        }

        const rpcData = rawRpcData as unknown as RpcResponse<KOT[]>
        
        if (rpcData?.success && rpcData.data) {
          if (import.meta.env.DEV) {
            console.log('[RestaurantData] KOTs fetched via RPC:', rpcData.data.length || 0)
          }
          setKOTs(rpcData.data || [])
          return
        }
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

