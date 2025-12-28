import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useOrders, usePayments, useInvoices, type PaymentResult } from '@/hooks/api'
import { useToast } from '@/contexts/ToastContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { ActionButton, Loader } from '@/components/ui'
import { usePrint } from '../../hooks/usePrint'
import { soundEffects } from '@/utils/soundEffects'
import type { MenuItem, Order, OrderItem, PaymentMethod } from '@/lib/database.types'
import type { BillData, KOTData, InvoiceSettings } from '../../utils/printUtils'

interface CartItem {
  id: string
  menuItem: MenuItem
  quantity: number
  notes: string
  addons?: { id: string; name: string; price: number }[]
}

interface OrderWithItems extends Order {
  order_items: OrderItem[]
  table?: { table_number: number; name: string | null } | null
  customer?: { name: string; phone: string | null } | null
  staff?: { display_name: string | null } | null
}

type OrderType = 'dine-in' | 'takeaway' | 'delivery'

// Icon Components
const ArrowLeftIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
)

const SearchIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
)

const PlusIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const MinusIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
  </svg>
)

const XIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
)

const PrinterIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
  </svg>
)

const CheckIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

const EditIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
)

const CartIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

const TableIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
)

const FoodIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
)

const RefreshIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
)

const ClockIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const POS = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const toast = useToast()
  const { currentRestaurant, currentStaff } = useSupabaseAuth()
  const currentUser = useCurrentUser()
  const { menuItems, menuCategories, tables, isLoading, refreshOrders } = useRestaurantData()
  
  const { createOrder, fetchOrders, updateOrder, addItemsToOrder, isLoading: orderLoading } = useOrders({ 
    restaurantId: currentRestaurant?.id || '' 
  })

  const { processPayment, isLoading: paymentLoading, error: paymentError } = usePayments({
    restaurantId: currentRestaurant?.id || ''
  })

  const { saveInvoice, getRetentionDays } = useInvoices({
    restaurantId: currentRestaurant?.id || ''
  })

  // Extract invoice settings from restaurant
  const invoiceSettings = useMemo((): InvoiceSettings | undefined => {
    if (!currentRestaurant?.settings) return undefined
    const settings = currentRestaurant.settings as Record<string, unknown>
    return settings.invoice_settings as InvoiceSettings | undefined
  }, [currentRestaurant?.settings])

  // Build restaurant info from invoice settings or fallback to restaurant data
  const restaurantInfo = useMemo(() => {
    if (!currentRestaurant) return undefined
    const settings = currentRestaurant.settings as Record<string, unknown> | undefined
    const invoice = settings?.invoice_settings as {
      legalName?: string
      address?: string
      contactNumber?: string
      taxNumber?: string
    } | undefined
    
    return {
      name: invoice?.legalName || currentRestaurant.name || 'Restaurant',
      address: invoice?.address || currentRestaurant.address || '',
      phone: invoice?.contactNumber || currentRestaurant.phone || '',
      panNumber: invoice?.taxNumber || undefined
    }
  }, [currentRestaurant])

  const { previewBill, printBill, printKOT, isPrinting } = usePrint({
    restaurantInfo,
    invoiceSettings
  })

  // Track last placed order for KOT printing
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null)
  
  // Track current active order (for adding more items)
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null)

  // Get order type from URL query param
  const getInitialOrderType = (): OrderType => {
    const typeParam = searchParams.get('type')
    if (typeParam === 'dine_in') return 'dine-in'
    if (typeParam === 'takeaway') return 'takeaway'
    if (typeParam === 'delivery') return 'delivery'
    return 'dine-in'
  }

  // POS State
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [orderType, setOrderType] = useState<OrderType>(getInitialOrderType())
  const [selectedTable, setSelectedTable] = useState<string>('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [showCheckout, setShowCheckout] = useState(false)
  const [discountPercent, setDiscountPercent] = useState(0)
  const [notes, setNotes] = useState('')
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [itemNote, setItemNote] = useState('')

  // Payment Checkout State
  const [activeOrders, setActiveOrders] = useState<OrderWithItems[]>([])
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<OrderWithItems | null>(null)
  const [showPaymentCheckout, setShowPaymentCheckout] = useState(false)
  const [orderFilter, setOrderFilter] = useState<'all' | 'unpaid' | 'dine_in' | 'takeaway' | 'delivery'>('all')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [tenderAmount, setTenderAmount] = useState<string>('')
  const [paymentNotes, setPaymentNotes] = useState('')
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false)
  const [checkoutDiscountPercent, setCheckoutDiscountPercent] = useState(0)
  const [checkoutDiscountAmount, setCheckoutDiscountAmount] = useState(0)
  const [invoiceRemarks, setInvoiceRemarks] = useState('')
  const [markOrderCompleted, setMarkOrderCompleted] = useState(true)
  const [completionError, setCompletionError] = useState<string | null>(null)
  
  // Mobile Sidebar State
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false)

  // Local flag only for the "Place Order" button UI
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)

  // Available tables (not occupied)
  const availableTables = useMemo(() => {
    return tables.filter(t => t.status === 'available' || t.status === 'reserved')
  }, [tables])

  // Cart calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const addonTotal = item.addons?.reduce((a, addon) => a + addon.price, 0) || 0
      return sum + ((item.menuItem.price + addonTotal) * item.quantity)
    }, 0)
  }, [cart])

  const discountAmount = Math.round(cartSubtotal * (discountPercent / 100))
  const taxRate = 13 // 13% VAT
  const taxableAmount = cartSubtotal - discountAmount
  const taxAmount = Math.round(taxableAmount * (taxRate / 100))
  const grandTotal = taxableAmount + taxAmount

  // Filter menu items
  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = selectedCategory === 'all' || item.category_id === selectedCategory
      const matchesSearch = searchQuery === '' || 
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch && item.is_available
    })
  }, [menuItems, selectedCategory, searchQuery])

  // Fetch all active orders
  useEffect(() => {
    const loadActiveOrders = async () => {
      if (!currentRestaurant?.id) {
        console.log('POS: No restaurant ID, skipping order fetch')
        return
      }

      try {
        console.log('POS: Fetching orders for restaurant:', currentRestaurant.id)
        // Fetch ALL orders (no status filter) to see everything
        const orders = await fetchOrders({})
        console.log('POS: Fetched orders:', orders?.length || 0, orders)
        setActiveOrders(orders || [])
      } catch (error) {
        console.error('Failed to fetch active orders:', error)
        // Set empty array on error to prevent stale data
        setActiveOrders([])
      }
    }

    loadActiveOrders()
    // Refresh every 10 seconds
    const interval = setInterval(loadActiveOrders, 10000)
    return () => clearInterval(interval)
  }, [currentRestaurant?.id, fetchOrders])

  // Filter active orders by selected filter
  const filteredActiveOrders = useMemo(() => {
    // First, filter out cancelled orders (we don't want to show those)
    let filtered = activeOrders.filter(o => o.status !== 'cancelled')

    // Then apply the selected filter
    if (orderFilter === 'unpaid') {
      // Show only unpaid orders
      filtered = filtered.filter(o => o.payment_status === 'unpaid')
    } else if (orderFilter === 'dine_in') {
      // Show only dine-in orders
      filtered = filtered.filter(o => o.order_type === 'dine_in')
    } else if (orderFilter === 'takeaway') {
      // Show only takeaway orders
      filtered = filtered.filter(o => o.order_type === 'takeaway')
    } else if (orderFilter === 'delivery') {
      // Show only delivery orders
      filtered = filtered.filter(o => o.order_type === 'delivery')
    }
    // If filter is 'all', show all active orders (excluding cancelled) without additional filtering

    console.log('POS: Filtered orders count:', filtered.length, 'Filter:', orderFilter, 'Total active:', activeOrders.length)

    return filtered.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  }, [activeOrders, orderFilter])

  // Calculate time ago
  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays}d ago`
  }

  // Refresh orders manually
  const handleRefreshOrders = async () => {
    if (!currentRestaurant?.id) return
    setIsRefreshingOrders(true)
    try {
      console.log('POS: Manual refresh - fetching all orders')
      const orders = await fetchOrders({})
      console.log('POS: Manual refresh - fetched orders:', orders?.length || 0)
      setActiveOrders(orders || [])
      toast.success(`Orders refreshed - ${orders?.length || 0} orders found`)
    } catch (error) {
      console.error('POS: Failed to refresh orders:', error)
      toast.error('Failed to refresh orders')
    } finally {
      setIsRefreshingOrders(false)
    }
  }

  // Handle order click for payment
  const handleOrderClick = (order: OrderWithItems) => {
    setSelectedOrderForPayment(order)
    setPaymentMethod('cash')
    setTenderAmount('')
    setPaymentNotes('')
    setCheckoutDiscountPercent(order.discount_percent || 0)
    setCheckoutDiscountAmount(order.discount_amount || 0)
    setInvoiceRemarks('')
    setShowPaymentCheckout(true)
  }

  // Calculate checkout totals
  const checkoutTotals = useMemo(() => {
    if (!selectedOrderForPayment) return { subtotal: 0, discount: 0, tax: 0, total: 0 }
    
    const subtotal = Number(selectedOrderForPayment.subtotal) - checkoutDiscountAmount
    const taxRate = 13 // 13% VAT
    const tax = Math.round((subtotal * taxRate) / 100)
    const total = subtotal + tax
    
    return {
      subtotal,
      discount: checkoutDiscountAmount,
      tax,
      total
    }
  }, [selectedOrderForPayment, checkoutDiscountAmount])

  // Preview Bill Handler
  const handlePreviewBill = () => {
    if (!selectedOrderForPayment) return
    
    const billPaymentMethod: 'cash' | 'card' | 'digital' | 'bank' = 
      paymentMethod === 'qr' || paymentMethod === 'wallet' ? 'digital' : 
      paymentMethod === 'card' ? 'card' : 
      'cash'
    
    const billData: BillData = {
      invoiceNumber: selectedOrderForPayment.order_number || `INV-${selectedOrderForPayment.id.slice(0, 8).toUpperCase()}`,
      orderNumber: selectedOrderForPayment.order_number || '',
      tableNumber: selectedOrderForPayment.table?.table_number?.toString() || '',
      orderType: (selectedOrderForPayment.order_type === 'dine_in' ? 'dine-in' : selectedOrderForPayment.order_type) as 'dine-in' | 'takeaway' | 'delivery',
      customerName: selectedOrderForPayment.customer?.name,
      customerPhone: selectedOrderForPayment.customer?.phone || undefined,
      items: selectedOrderForPayment.order_items?.map((item: OrderItem) => ({
        name: item.item_name,
        quantity: item.quantity,
        price: Number(item.unit_price)
      })) || [],
      subtotal: checkoutTotals.subtotal,
      discount: checkoutTotals.discount,
      discountPercent: checkoutDiscountPercent,
      tax: checkoutTotals.tax,
      taxPercent: 13,
      total: checkoutTotals.total,
      paymentMethod: billPaymentMethod,
      paymentStatus: 'paid',
      tenderAmount: paymentMethod === 'cash' ? parseFloat(tenderAmount) : undefined,
      changeAmount: paymentMethod === 'cash' && tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total ? parseFloat(tenderAmount) - checkoutTotals.total : undefined,
      waiter: selectedOrderForPayment.staff?.display_name || 'Staff',
      createdAt: new Date(selectedOrderForPayment.created_at),
      remarks: invoiceRemarks
    }
    previewBill(billData)
  }

  // Process payment
  const handleProcessPayment = async () => {
    if (!selectedOrderForPayment) return

    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      soundEffects.playError()
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('payments', 'process')) {
        toast.error('You don\'t have permission to process payments')
        soundEffects.playError()
        return
      }
    }

    const amount = checkoutTotals.total
    let tender: number | undefined
    let change: number | undefined

    if (paymentMethod === 'cash') {
      const tenderNum = parseFloat(tenderAmount)
      if (isNaN(tenderNum) || tenderNum < amount) {
        toast.error('Tender amount must be greater than or equal to total amount')
        soundEffects.playError()
        return
      }
      tender = tenderNum
      change = tenderNum - amount
    }

    try {
      // Update order discount if changed
      if (checkoutDiscountPercent !== (selectedOrderForPayment.discount_percent || 0) || 
          checkoutDiscountAmount !== (selectedOrderForPayment.discount_amount || 0)) {
        // Update order with new discount
        await updateOrder(selectedOrderForPayment.id, {
          discount_percent: checkoutDiscountPercent,
          discount_amount: checkoutDiscountAmount,
          subtotal: checkoutTotals.subtotal,
          tax_amount: checkoutTotals.tax,
          total_amount: checkoutTotals.total
        })
      }

      // Clear previous completion error
      setCompletionError(null)

      const paymentResult = await processPayment({
        orderId: selectedOrderForPayment.id,
        paymentMethod,
        amount,
        tenderAmount: tender,
        changeAmount: change,
        notes: paymentNotes || invoiceRemarks || undefined,
        markOrderCompleted: markOrderCompleted
      })

      // Null check to prevent crashes
      if (!paymentResult) {
        const errorMessage = 'Payment processing failed: No response from server'
        setCompletionError(errorMessage)
        toast.error(errorMessage)
        soundEffects.playError()
        console.error('Payment processing error: paymentResult is null or undefined')
        return
      }

      // Handle payment result - structure is guaranteed by usePayments
      if (paymentResult.paymentProcessed && paymentResult.payment) {
        // Payment was processed successfully
        if (!paymentResult.orderCompleted && paymentResult.error) {
          // Payment succeeded but order completion failed
          setCompletionError(paymentResult.error)
          toast.warning('Payment processed, but order could not be completed', paymentResult.error)
          soundEffects.playError()
          // Don't close modal, let user see the error
        } else {
          // Full success
          setCompletionError(null)
        }

        const payment = paymentResult.payment

        if (payment) {
        // Generate invoice HTML and save to database
        try {
          const billPaymentMethod: 'cash' | 'card' | 'digital' | 'bank' = 
            paymentMethod === 'qr' || paymentMethod === 'wallet' ? 'digital' : 
            paymentMethod === 'card' ? 'card' : 
            'cash'
          
          const billData: BillData = {
            invoiceNumber: selectedOrderForPayment.order_number || `INV-${selectedOrderForPayment.id.slice(0, 8).toUpperCase()}`,
            orderNumber: selectedOrderForPayment.order_number || '',
            tableNumber: selectedOrderForPayment.table?.table_number?.toString() || '',
            orderType: (selectedOrderForPayment.order_type === 'dine_in' ? 'dine-in' : selectedOrderForPayment.order_type) as 'dine-in' | 'takeaway' | 'delivery',
            customerName: selectedOrderForPayment.customer?.name,
            customerPhone: selectedOrderForPayment.customer?.phone || undefined,
            items: selectedOrderForPayment.order_items?.map((item: OrderItem) => ({
              name: item.item_name,
              quantity: item.quantity,
              price: Number(item.unit_price)
            })) || [],
            subtotal: checkoutTotals.subtotal,
            discount: checkoutTotals.discount,
            discountPercent: checkoutDiscountPercent,
            tax: checkoutTotals.tax,
            taxPercent: 13,
            total: checkoutTotals.total,
            paymentMethod: billPaymentMethod,
            paymentStatus: 'paid',
            tenderAmount: paymentMethod === 'cash' ? tender : undefined,
            changeAmount: paymentMethod === 'cash' && change ? change : undefined,
            waiter: selectedOrderForPayment.staff?.display_name || 'Staff',
            createdAt: new Date(selectedOrderForPayment.created_at),
            remarks: invoiceRemarks
          }

          // Generate HTML using the same function as preview
          const { generateBillHTML } = await import('../../utils/printUtils')
          const htmlContent = generateBillHTML(billData, restaurantInfo, {
            invoiceSettings
          })

          // Get retention days based on subscription
          const retentionDays = await getRetentionDays()

          // Save invoice to database
          await saveInvoice({
            orderId: selectedOrderForPayment.id,
            paymentId: payment.id,
            billData,
            invoiceSettings: invoiceSettings || undefined,
            htmlContent,
            retentionDays
          })
        } catch (invoiceError) {
          console.error('Error saving invoice:', invoiceError)
          // Don't fail payment if invoice save fails
        }

          toast.success('Payment processed successfully!')
          soundEffects.playSuccess()
          
          // Only close modal if order was completed successfully
          if (paymentResult.orderCompleted) {
            setShowPaymentCheckout(false)
            setSelectedOrderForPayment(null)
            setCompletionError(null)
          }
          
          // Refresh orders
          await handleRefreshOrders()
          await refreshOrders()
        }
      } else if (paymentResult.paymentProcessed && !paymentResult.payment) {
        // Payment was processed but payment object is missing (shouldn't happen, but handle gracefully)
        const errorMessage = paymentResult.error || 'Payment processed but payment details unavailable'
        setCompletionError(errorMessage)
        toast.warning('Payment processed, but unable to retrieve payment details', errorMessage)
        soundEffects.playError()
        // Refresh orders to get updated state
        await handleRefreshOrders()
        await refreshOrders()
      } else {
        // Payment failed completely
        const errorMessage = paymentResult.error || paymentError || 'Failed to process payment'
        setCompletionError(errorMessage)
        toast.error(errorMessage)
        soundEffects.playError()
        console.error('Payment processing failed:', paymentResult.error || paymentError)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process payment'
      toast.error(errorMessage)
      soundEffects.playError()
      console.error('Payment processing error:', error)
    }
  }

  // Add item to cart
  const addToCart = (menuItem: MenuItem) => {
    const existingItem = cart.find(item => item.menuItem.id === menuItem.id)
    if (existingItem) {
      setCart(cart.map(item => 
        item.menuItem.id === menuItem.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { 
        id: `cart-${Date.now()}`, 
        menuItem, 
        quantity: 1, 
        notes: '' 
      }])
    }
    // Play add item sound
    soundEffects.playAddItem()
  }

  // Update cart item quantity
  const updateQuantity = (cartId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === cartId) {
        const newQty = item.quantity + delta
        return newQty > 0 ? { ...item, quantity: newQty } : item
      }
      return item
    }).filter(item => item.quantity > 0))
    
    // Play sound based on action
    if (delta > 0) {
      soundEffects.playAddItem()
    } else if (delta < 0) {
      soundEffects.playRemoveItem()
    }
  }

  // Remove item from cart
  const removeFromCart = (cartId: string) => {
    setCart(cart.filter(item => item.id !== cartId))
    soundEffects.playRemoveItem()
  }

  // Update item note
  const updateItemNote = (cartId: string, note: string) => {
    setCart(cart.map(item => 
      item.id === cartId ? { ...item, notes: note } : item
    ))
    setEditingItemId(null)
    setItemNote('')
  }

  // Clear cart
  const clearCart = () => {
    setCart([])
    setSelectedTable('')
    setCustomerName('')
    setCustomerPhone('')
    setDeliveryAddress('')
    setDiscountPercent(0)
    setNotes('')
  }

  // Place order
  const handlePlaceOrder = async () => {
    // Check authentication
    if (!currentUser.isAuthenticated) {
      toast.error('Please log in')
      soundEffects.playError()
      return
    }

    // Check permissions (staff only)
    if (currentUser.type === 'staff') {
      if (!currentUser.canPerformAction('orders', 'create')) {
        toast.error('You don\'t have permission to create orders')
        soundEffects.playError()
        return
      }
    }

    if (cart.length === 0) {
      toast.error('Cart is empty')
      soundEffects.playError()
      return
    }

    if (orderType === 'dine-in' && !selectedTable) {
      toast.error('Please select a table')
      soundEffects.playError()
      return
    }

    try {
      setIsPlacingOrder(true)
      // Prepare order data matching OrderInsert type
      const orderData = {
        table_id: orderType === 'dine-in' ? selectedTable : null,
        order_type: orderType === 'dine-in' ? 'dine_in' : orderType,
        status: 'pending' as const,
        subtotal: cartSubtotal,
        discount_amount: discountAmount,
        discount_percent: discountPercent,
        tax_amount: taxAmount,
        total_amount: grandTotal,
        customer_id: null as string | null,
        delivery_address: orderType === 'delivery' ? { address: deliveryAddress } : null,
        notes: notes || null,
        kitchen_notes: null as string | null,
        // order_number will be generated by useOrders hook via RPC function
      }

      // Prepare order items
      const orderItems = cart.map(item => {
        const addonsPerItem = item.addons?.reduce((a, addon) => a + addon.price, 0) || 0
        const addonsTotal = addonsPerItem * item.quantity // Total addons for all quantities
        const basePrice = item.menuItem.price * item.quantity
        const itemTotalPrice = basePrice + addonsTotal // Base price + addons
        
        return {
          menu_item_id: item.menuItem.id,
          item_name: item.menuItem.name,
          quantity: item.quantity,
          unit_price: item.menuItem.price,
          total_price: basePrice, // Base price only (addons_total is separate)
          notes: item.notes || null,
          addons: item.addons || null,
          addons_total: addonsTotal, // Addons total for all quantities
          status: 'pending',
          serve_status: 'NOT_SERVED',
          served_qty: 0,
          kot_id: null,
          ready_at: null,
          served_at: null,
          sent_to_kitchen_at: null,
        }
      })

      // Get current user's ID for order creation
      // For staff: use currentUser.id as staff_id
      // For owners: use currentUser.id as created_by (user_id)
      let staffRecordId: string | null = null
      let userId: string | null = null
      
      if (currentUser.type === 'staff') {
        // Staff: use currentUser.id as staff_id
        staffRecordId = currentUser.id
        userId = null
      } else if (currentUser.type === 'owner') {
        // Owner: use currentUser.id as created_by (user_id)
        staffRecordId = null
        userId = currentUser.id
      }

      // Check if we're adding to an existing order
      if (currentOrderId) {
        // Add items to existing order (creates new KOT)
        const result = await addItemsToOrder(
          currentOrderId,
          orderItems as any,
          {
            staffId: staffRecordId || undefined,
            createNewKOT: true, // Always create new KOT for new items
          }
        )
        
        if (result.order) {
          setLastPlacedOrder(result.order)
          toast.success(`Items added to order! New KOT ${result.kot?.kot_number || ''} created. Please print KOT to send to kitchen.`)
        } else {
          toast.error('Failed to add items to order')
          return
        }
      } else {
        // Create new order
        const newOrder = await createOrder(
          orderData, 
          orderItems as any,
          {
            staffId: staffRecordId || undefined,
            userId: userId || undefined,
            autoCreateKOT: true, // Automatically create KOT when order is created (but don't auto-print)
          }
        )
        
        if (newOrder) {
          // Store order for KOT printing and future item additions
          setLastPlacedOrder(newOrder)
          setCurrentOrderId(newOrder.id)
        } else {
          toast.error('Failed to create order')
          return
        }
        
        toast.success('Order created! Please print KOT to send to kitchen.')
      }
      
      // DON'T refresh orders - order should stay in current view until KOT is printed
      // DON'T clear cart - keep items visible until KOT is printed
      
      setShowCheckout(false)
      
      // Order will remain visible in current order section until KOT is printed
      // After KOT is printed, it will move to Active Orders automatically
    } catch (error) {
      toast.error('Failed to place order')
      console.error(error)
    } finally {
      setIsPlacingOrder(false)
    }
  }

  // Print KOT - Manual printing with staff tracking
  const handlePrintKOT = async () => {
    if (!lastPlacedOrder) {
      toast.error('Please place an order first')
      return
    }

    if (!currentRestaurant?.id) {
      toast.error('Restaurant not found')
      return
    }

    try {
      // Get current staff for tracking who printed
      let staffRecordId: string | null = null
      let staffName: string | null = null
      
      if (currentUser.type === 'staff') {
        // Staff: use currentUser.id directly
        staffRecordId = currentUser.id
        // Get staff display name from context
        staffName = currentStaff?.display_name || null
      } else if (currentUser.type === 'owner' && currentRestaurant) {
        // Owner: look up staff record by user_id
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
        const { data: staffRecord } = await supabase
          .from('staff')
          .select('id, display_name')
          .eq('user_id', user.id)
          .eq('restaurant_id', currentRestaurant.id)
          .single()
        
        staffRecordId = staffRecord?.id || null
        staffName = staffRecord?.display_name || null
        }
      }

      // Fetch the KOT for this order
      const { data: kotData, error: kotError } = await supabase
        .from('kot')
        .select(`
          *,
          order:orders(id, order_number, order_type, table:tables(table_number, name))
        `)
        .eq('order_id', lastPlacedOrder.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (kotError || !kotData) {
        toast.error('KOT not found for this order. Please try again.')
        console.error('KOT fetch error:', kotError)
        return
      }

      // Fetch order items for this KOT
      const { data: orderItems, error: itemsError } = await supabase
        .from('order_items')
        .select('*')
        .eq('kot_id', kotData.id)
        .order('created_at', { ascending: true })

      if (itemsError) {
        console.error('Error fetching order items:', itemsError)
      }

      // Prepare KOT data for printing
      const order = kotData.order as any
      const tableName = order?.table 
        ? order.table.name || `Table ${order.table.table_number}`
        : order?.order_type === 'delivery' ? 'Delivery' : 'Takeaway'

      const kotPrintData: KOTData = {
        kotNumber: kotData.kot_number,
        orderNumber: order?.order_number || lastPlacedOrder.order_number || 'N/A',
        tableNumber: order?.table ? tableName : undefined,
        orderType: (order?.order_type || 'dine-in').replace('_', '-') as 'dine-in' | 'takeaway' | 'delivery',
        waiter: staffName || undefined,
        createdAt: new Date(kotData.created_at),
        items: (orderItems || []).map((item: any) => ({
          name: item.item_name,
          quantity: item.quantity || 1,
          price: item.unit_price || 0,
          notes: item.notes || undefined,
          addOns: item.addons ? (Array.isArray(item.addons) ? item.addons.map((a: any) => a.name || a) : []) : undefined,
        })),
        notes: kotData.notes || undefined,
      }

      // Print the KOT
      printKOT(kotPrintData)
      
      // Mark KOT as printed (tracked via printed_at timestamp)
      const { error: updateError } = await supabase
        .from('kot')
        .update({ 
          printed_at: new Date().toISOString(),
        })
        .eq('id', kotData.id)

      if (updateError) {
        console.warn('Failed to update KOT printed_at:', updateError)
        // Don't fail the print operation if update fails
      }

      // NOW refresh orders to move it to Active Orders
      await refreshOrders()
      await handleRefreshOrders() // Refresh Active Orders list
      
      // Clear cart and reset state after KOT is printed
      clearCart()
      setLastPlacedOrder(null)
      setCurrentOrderId(null) // Reset current order - new items will create new order
      setCurrentOrderId(null) // Reset current order - new items will create new order
      
      // Show success message
      toast.success(`KOT sent to kitchen${staffName ? ` by ${staffName}` : ''}`)
    } catch (error) {
      console.error('Print KOT error:', error)
      toast.error('Failed to print KOT. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <Loader fullScreen text="Loading POS..." size="sm" />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 pt-2 md:pt-3">
        {/* Top Row */}
        <div className="px-3 md:px-4 pb-2.5 md:pb-3 flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button 
              onClick={() => navigate('/dinedex/orders')}
              className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors flex-shrink-0"
            >
              <ArrowLeftIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
            </button>
            
            <div className="min-w-0 flex-1">
              <h1 className="text-base md:text-lg font-bold text-gray-900 truncate">Point of Sale</h1>
              <p className="text-xs text-gray-500 truncate">{currentRestaurant?.name || 'Restaurant'}</p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Active Orders Button - Mobile Only */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 transition-all flex-shrink-0 shadow-sm"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Row - Order Type & Actions */}
        <div className="px-3 md:px-4 py-2.5 md:py-3 flex items-center justify-between gap-3 border-t border-gray-100">
          {/* Order Type Selector */}
          <div className="flex items-center gap-1.5 flex-1">
            {(['dine-in', 'takeaway', 'delivery'] as OrderType[]).map((type) => (
              <button
                key={type}
                onClick={() => {
                  setOrderType(type)
                  if (type !== 'dine-in') setSelectedTable('')
                }}
                className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
                  orderType === type 
                    ? 'bg-gray-200 text-gray-900' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                {type === 'dine-in' && 'Dine In'}
                {type === 'takeaway' && 'Takeaway'}
                {type === 'delivery' && 'Delivery'}
              </button>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={clearCart}
              disabled={cart.length === 0}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clear All
            </button>
          </div>
        </div>
      </header>
      

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Sidebar Overlay */}
        {isMobileSidebarOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-50"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}
        
        {/* Right Sidebar - Active Orders */}
        <div className={`fixed lg:static inset-y-0 right-0 w-80 bg-white border-l border-gray-200 flex flex-col z-50 lg:z-auto transform transition-transform duration-300 ease-in-out ${
          isMobileSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}>
          {/* Sidebar Header */}
          <div className="p-3 md:p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base md:text-lg font-bold text-gray-900">Active Orders</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <XIcon className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={handleRefreshOrders}
                  disabled={isRefreshingOrders}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
                  title="Refresh orders"
                >
                  <RefreshIcon className={`w-4 h-4 text-gray-600 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
            
            {/* Filter Tabs */}
            <div className="flex gap-1 flex-wrap">
              {(['all', 'unpaid', 'dine_in', 'takeaway', 'delivery'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setOrderFilter(filter)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                    orderFilter === filter
                      ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {filter === 'all' ? 'All' : filter === 'unpaid' ? 'Unpaid' : filter === 'dine_in' ? 'Dine In' : filter === 'takeaway' ? 'Takeaway' : 'Delivery'}
                </button>
              ))}
            </div>
          </div>

          {/* Orders List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredActiveOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 py-8">
                <TableIcon className="w-12 h-12 mb-3 text-gray-300" />
                <p className="font-medium text-gray-500 text-sm">No active orders</p>
                <p className="text-xs text-gray-400">Orders will appear here</p>
              </div>
            ) : (
              filteredActiveOrders.map((order) => {
                const tableNumber = order.table?.table_number
                const orderTypeLabel = order.order_type === 'dine_in' ? 'Dine In' : order.order_type === 'takeaway' ? 'Takeaway' : 'Delivery'
                const customerName = order.customer?.name || 'Walk-in Customer'
                const staffName = order.staff?.display_name || 'Staff'
                const statusColors: Record<string, string> = {
                  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
                  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
                  preparing: 'bg-purple-100 text-purple-700 border-purple-200',
                  ready: 'bg-green-100 text-green-700 border-green-200',
                  served: 'bg-indigo-100 text-indigo-700 border-indigo-200',
                }

                return (
                  <button
                    key={order.id}
                    onClick={() => handleOrderClick(order)}
                    className="w-full bg-white rounded-xl p-3 border border-gray-200 hover:border-orange-400 hover:shadow-md transition-all text-left"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-900 text-sm">
                            {tableNumber ? `Table ${tableNumber}` : orderTypeLabel}
                          </span>
                          <span className="text-xs text-gray-500">#{order.order_number}</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="truncate">{customerName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="truncate">Staff: {staffName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <ClockIcon className="w-3 h-3" />
                          <span>{getTimeAgo(order.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <span className="text-xs text-gray-600">Total</span>
                       <span className="text-base md:text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                         Rs. {Number(order.total_amount).toLocaleString()}
                       </span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <span className="text-xs font-medium text-orange-600">Click to Checkout →</span>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Center - Menu Items */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Search + Categories */}
          <div className="bg-white border-b border-gray-200 p-4">
            <div className="relative mb-4">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
            </div>
            
            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Items
              </button>
              {menuCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Grid */}
          <div className="flex-1 overflow-y-auto p-2 md:p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
              {filteredItems.map((item) => {
                const cartItem = cart.find(c => c.menuItem.id === item.id)
                return (
                  <button
                    key={item.id}
                    onClick={() => addToCart(item)}
                    className="bg-white rounded-xl p-4 text-left hover:shadow-md hover:border-orange-200 transition-all border border-gray-100 group relative"
                  >
                    {/* Quantity Badge */}
                    {cartItem && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md">
                        {cartItem.quantity}
                      </div>
                    )}
                    
                    {/* Item Info */}
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 text-xs md:text-sm group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:to-red-600 group-hover:bg-clip-text group-hover:text-transparent transition-all line-clamp-2">
                        {item.name}
                      </h3>
                      {item.is_veg !== undefined && (
                        <span className={`w-4 h-4 border-2 rounded flex-shrink-0 ml-2 flex items-center justify-center ${
                          item.is_veg ? 'border-green-600' : 'border-red-600'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${
                            item.is_veg ? 'bg-green-600' : 'bg-red-600'
                          }`}></span>
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                       <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible font-bold text-xs md:text-sm">
                         Rs. {item.price}
                       </span>
                      {item.short_code && (
                        <span className="text-xs text-gray-400">{item.short_code}</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {filteredItems.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <FoodIcon className="w-16 h-16 text-gray-300 mb-4" />
                <p className="font-medium text-gray-500">No items found</p>
                <p className="text-sm">Try adjusting your search or category</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Cart */}
        <div className="hidden md:flex w-80 lg:w-96 bg-white border-l border-gray-200 flex flex-col">
          {/* Cart Header */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Current Order</h2>
              <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-medium">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {lastPlacedOrder && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="font-semibold text-yellow-800 text-sm">Order Placed - Waiting for KOT Print</p>
                </div>
                <p className="text-xs text-yellow-700">Order #{lastPlacedOrder.order_number} created. Click KOT button to print and send to kitchen.</p>
              </div>
            )}
            {cart.length === 0 && !lastPlacedOrder ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <CartIcon className="w-12 h-12 mb-3 text-gray-300" />
                <p className="font-medium text-gray-500">Cart is empty</p>
                <p className="text-sm text-gray-400">Add items from the menu</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="bg-gray-50 rounded-xl p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm">{item.menuItem.name}</h4>
                        <p className="text-orange-600 font-semibold text-sm">Rs. {item.menuItem.price}</p>
                        {item.notes && (
                          <p className="text-xs text-gray-500 mt-1 italic">"{item.notes}"</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white border-2 border-gray-300 flex items-center justify-center hover:bg-gray-100 hover:border-gray-400 transition-colors"
                        >
                          <MinusIcon className="w-3 h-3 text-gray-700" />
                        </button>
                        <span className="w-8 text-center font-semibold text-sm text-gray-900">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-7 h-7 rounded-lg bg-gradient-to-r from-orange-500 to-red-600 text-white flex items-center justify-center hover:from-orange-600 hover:to-red-700 transition-all shadow-sm"
                        >
                          <PlusIcon className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingItemId(item.id)
                            setItemNote(item.notes)
                          }}
                          className="p-1.5 text-gray-400 hover:text-orange-500 transition-colors"
                        >
                          <EditIcon />
                        </button>
                        <span className="font-bold text-gray-900 text-sm">
                          Rs. {(item.menuItem.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Note Input */}
                    {editingItemId === item.id && (
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          placeholder="Add note..."
                          value={itemNote}
                          onChange={(e) => setItemNote(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-orange-500 outline-none"
                          autoFocus
                        />
                        <ActionButton
                          onClick={() => updateItemNote(item.id, itemNote)}
                          variant="primary"
                          size="sm"
                        >
                          Save
                        </ActionButton>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Footer */}
          {(cart.length > 0 || lastPlacedOrder) && (
            <div className="border-t border-gray-100 p-4 space-y-4">
              {/* Discount */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Discount:</span>
                <div className="flex-1 flex items-center gap-1">
                  {[0, 5, 10, 15, 20].map((percent) => (
                    <button
                      key={percent}
                      onClick={() => setDiscountPercent(percent)}
                      className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                        discountPercent === percent
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {percent}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1.5 py-3 border-t border-gray-100 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-Rs. {discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">VAT ({taxRate}%)</span>
                  <span>Rs. {taxAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200">
                  <span>Total</span>
                   <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                     Rs. {grandTotal.toLocaleString()}
                   </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <ActionButton
                  onClick={handlePrintKOT}
                  variant="primary"
                  size="md"
                  icon={<PrinterIcon className="w-4 h-4" />}
                  iconPosition="left"
                  fullWidth
                  disabled={!lastPlacedOrder || isPrinting}
                  title={!lastPlacedOrder ? 'Place an order first to print KOT' : 'Print KOT'}
                >
                  {isPrinting ? 'Printing...' : 'KOT'}
                </ActionButton>
                <ActionButton
                  onClick={() => setShowCheckout(true)}
                  variant="primary"
                  size="md"
                  fullWidth
                  disabled={!!lastPlacedOrder}
                  title={lastPlacedOrder ? 'Order already placed. Print KOT to continue.' : 'Place Order'}
                >
                  {lastPlacedOrder ? 'Order Placed' : 'Place Order'}
                </ActionButton>
              </div>

              <ActionButton
                variant="outline"
                size="md"
                fullWidth
                className="mt-2"
              >
                Hold Order
              </ActionButton>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Table Selector Grid (same logic as Table Management) */}
      {orderType === 'dine-in' && tables.length > 0 && (
        <div className="border-t border-gray-200 bg-white px-3 md:px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Select Table</h3>
              <p className="text-xs text-gray-500">
                Tap a table to attach this order. Only <span className="font-semibold">Available</span> tables can be selected.
              </p>
            </div>
            {selectedTable && (
              <button
                onClick={() => setSelectedTable('')}
                className="text-xs text-gray-500 hover:text-gray-800 underline underline-offset-2"
              >
                Clear selection
              </button>
            )}
            </div>

          <div className="max-h-44 overflow-y-auto">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2">
                {tables.map((table) => {
                  const isOccupied = table.status === 'occupied'
                  const isCleaning = table.status === 'cleaning'
                  const isReserved = table.status === 'reserved'
                  const isSelected = selectedTable === table.id
                  const isAvailable = table.status === 'available'
                  
                  const getStatusText = () => {
                    if (isOccupied) return 'Occupied'
                    if (isCleaning) return 'Cleaning'
                    if (isReserved) return 'Reserved'
                    return 'Available'
                  }
                  
                  return (
                    <button
                      key={table.id}
                      onClick={() => {
                        if (isAvailable) {
                          setSelectedTable(table.id)
                        }
                      }}
                      disabled={!isAvailable}
                    className={`relative rounded-xl border-2 flex flex-col items-center justify-center transition-all p-2.5 text-xs ${
                        isSelected
                          ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-md'
                          : isOccupied
                            ? 'bg-red-50 border-red-200 text-red-600 cursor-not-allowed'
                            : isCleaning
                              ? 'bg-yellow-50 border-yellow-200 text-yellow-700 cursor-not-allowed'
                              : isReserved
                                ? 'bg-blue-50 border-blue-200 text-blue-600 cursor-not-allowed'
                                : 'bg-white border-gray-200 text-gray-900 hover:border-orange-400 hover:shadow-sm'
                      }`}
                    >
                    <span className="font-bold text-sm md:text-base mb-0.5">
                      T{table.table_number || table.id?.slice(0, 3)}
                    </span>
                    <span className="text-[11px] text-gray-500 mb-0.5">
                      {table.capacity} seats
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-orange-200 text-orange-800'
                          : isOccupied
                            ? 'bg-red-100 text-red-700'
                            : isCleaning
                              ? 'bg-yellow-100 text-yellow-700'
                              : isReserved
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-green-100 text-green-700'
                      }`}
                    >
                        {getStatusText()}
                      </span>
                    </button>
                  )
                })}
            </div>
          </div>
        </div>
      )}


      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Complete Order</h3>
              <button
                onClick={() => setShowCheckout(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <XIcon className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            
            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-4">
              {/* Order Summary */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3 text-sm">Order Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Type</span>
                    <span className="font-medium capitalize">{orderType.replace('-', ' ')}</span>
                  </div>
                  {orderType === 'dine-in' && selectedTable && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Table</span>
                      <span className="font-medium">{tables.find(t => t.id === selectedTable)?.table_number}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Items</span>
                    <span className="font-medium">{cart.reduce((s, i) => s + i.quantity, 0)} qty</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200 font-bold">
                    <span>Total</span>
                     <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                       Rs. {grandTotal.toLocaleString()}
                     </span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 text-sm">Customer Details (Optional)</h4>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Customer Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 outline-none transition-all text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 outline-none transition-all text-sm"
                  />
                  {orderType === 'delivery' && (
                    <textarea
                      placeholder="Delivery Address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 outline-none transition-all resize-none text-sm"
                    />
                  )}
                </div>
              </div>

              {/* Order Notes */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 text-sm">Order Notes</h4>
                <textarea
                  placeholder="Any special instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 outline-none transition-all resize-none text-sm"
                />
              </div>
            </div>

            {/* Checkout Actions */}
            <div className="p-4 border-t border-gray-100 space-y-2">
              <ActionButton
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder}
                variant="primary"
                size="lg"
                fullWidth
                icon={isPlacingOrder ? undefined : <CheckIcon className="w-5 h-5" />}
                iconPosition="left"
              >
                {isPlacingOrder ? (
                  <>
                    <Loader size="sm" color="white" className="mr-2" />
                    Placing Order...
                  </>
                ) : (
                  `Place Order - Rs. ${grandTotal.toLocaleString()}`
                )}
              </ActionButton>
              <ActionButton
                onClick={() => setShowCheckout(false)}
                variant="outline"
                size="md"
                fullWidth
              >
                Continue Editing
              </ActionButton>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Cart Summary Bar */}
      {(cart.length > 0 || lastPlacedOrder) && !isMobileCartOpen && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40 p-3">
          <button
            onClick={() => setIsMobileCartOpen(true)}
            className="w-full p-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <CartIcon className="w-5 h-5" />
              <div className="text-left">
                <p className="text-sm font-medium">{cart.reduce((sum, item) => sum + item.quantity, 0)} items in cart</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold">Rs. {grandTotal.toLocaleString()}</p>
            </div>
          </button>
        </div>
      )}

      {/* Mobile Cart Modal */}
      {isMobileCartOpen && (
        <>
          <div 
            className="md:hidden fixed inset-0 bg-black/50 z-50"
            onClick={() => setIsMobileCartOpen(false)}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Current Order</h3>
              <button
                onClick={() => setIsMobileCartOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <XIcon className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {lastPlacedOrder && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="font-semibold text-yellow-800 text-sm">Order Placed - Waiting for KOT Print</p>
                  </div>
                  <p className="text-xs text-yellow-700">Order #{lastPlacedOrder.order_number} created. Click KOT button to print and send to kitchen.</p>
                </div>
              )}
              {cart.map((item) => (
                <div key={item.id} className="bg-gray-50 rounded-xl p-3 mb-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 text-sm">{item.menuItem.name}</h4>
                       <p className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible font-semibold text-sm">
                         Rs. {item.menuItem.price}
                       </p>
                      {item.notes && (
                        <p className="text-xs text-gray-500 mt-1 italic">"{item.notes}"</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <XIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-white border-2 border-gray-300 flex items-center justify-center hover:bg-gray-100 hover:border-gray-400 transition-colors"
                      >
                        <MinusIcon className="w-3 h-3 text-gray-700" />
                      </button>
                      <span className="w-8 text-center font-semibold text-sm text-gray-900">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-gradient-to-r from-orange-500 to-red-600 text-white flex items-center justify-center hover:from-orange-600 hover:to-red-700 transition-colors"
                      >
                        <PlusIcon className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-bold text-gray-900 text-sm">
                      Rs. {(item.menuItem.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 p-4 space-y-4">
              {/* Discount */}
              <div className="flex items-center gap-2">
                <span className="text-xs md:text-sm text-gray-600">Discount:</span>
                <div className="flex-1 flex items-center gap-1">
                  {[0, 5, 10, 15, 20].map((percent) => (
                    <button
                      key={percent}
                      onClick={() => setDiscountPercent(percent)}
                      className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                        discountPercent === percent
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {percent}%
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-Rs. {discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">VAT ({taxRate}%)</span>
                  <span>Rs. {taxAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200">
                  <span>Total</span>
                   <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                     Rs. {grandTotal.toLocaleString()}
                   </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <ActionButton
                  onClick={handlePrintKOT}
                  variant="outline"
                  size="md"
                  icon={<PrinterIcon className="w-4 h-4" />}
                  iconPosition="left"
                  fullWidth
                  disabled={!lastPlacedOrder || isPrinting}
                  title={!lastPlacedOrder ? 'Place an order first to print KOT' : 'Print KOT'}
                >
                  {isPrinting ? 'Printing...' : 'KOT'}
                </ActionButton>
                <ActionButton
                  onClick={() => {
                    setIsMobileCartOpen(false)
                    setShowCheckout(true)
                  }}
                  variant="primary"
                  size="md"
                  fullWidth
                  disabled={!!lastPlacedOrder}
                  title={lastPlacedOrder ? 'Order already placed. Print KOT to continue.' : 'Place Order'}
                >
                  {lastPlacedOrder ? 'Order Placed' : 'Place Order'}
                </ActionButton>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Payment Checkout Modal - Full Featured with Invoice Preview */}
      {showPaymentCheckout && selectedOrderForPayment && (
        <>
          {/* Mobile: Backdrop */}
          <div 
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={() => {
              setShowPaymentCheckout(false)
              setSelectedOrderForPayment(null)
            }}
          />
          
          {/* Desktop: Centered Modal */}
          <div className="hidden md:flex fixed inset-0 bg-black/60 backdrop-blur-sm items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
              {/* Modal Header - Clean Design */}
              <div className="p-4 md:p-5 bg-white border-b border-gray-200 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg md:text-xl font-bold text-gray-900">Checkout</h2>
                  <p className="text-gray-600 text-xs md:text-sm mt-1 truncate">
                    {selectedOrderForPayment.table?.table_number 
                      ? `${selectedOrderForPayment.table.table_number}` 
                      : selectedOrderForPayment.order_type === 'takeaway' ? 'Takeaway' : 'Delivery'} • {selectedOrderForPayment.order_number}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handlePreviewBill}
                    className="hidden lg:flex px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-gray-700 items-center gap-2 transition-all"
                    title="Preview Bill"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Preview
                  </button>
                  <button 
                    onClick={() => {
                      setShowPaymentCheckout(false)
                      setSelectedOrderForPayment(null)
                    }} 
                    className="w-9 h-9 md:w-10 md:h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all"
                  >
                    <XIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-700" />
                  </button>
                </div>
              </div>
            
            <div className="grid lg:grid-cols-2 gap-6 p-6 overflow-y-auto max-h-[calc(95vh-180px)]">
              {/* Left Section - Payment */}
              <div className="space-y-4 md:space-y-5">
                {/* Price Breakdown */}
                <div className="bg-gray-50 rounded-xl p-3 md:p-4 space-y-2 md:space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700 font-medium">Item Total</span>
                    <span className="font-semibold text-gray-900">Rs. {Number(selectedOrderForPayment.subtotal).toLocaleString()}</span>
                    </div>
                  
                  {/* Discount */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700 font-medium">Discount</span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-white border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-orange-500 transition-colors">
                        <input
                          type="number"
                          value={checkoutDiscountPercent}
                          onChange={(e) => {
                            const percent = parseFloat(e.target.value) || 0
                            setCheckoutDiscountPercent(percent)
                            const originalSubtotal = Number(selectedOrderForPayment.subtotal)
                            setCheckoutDiscountAmount(Math.round((originalSubtotal * percent) / 100))
                          }}
                          className="w-12 px-2 py-1.5 text-center text-sm outline-none text-gray-900 bg-white font-medium"
                          placeholder="0"
                        />
                        <span className="px-2 bg-gray-50 text-gray-600 text-sm font-medium border-l border-gray-200">%</span>
                    </div>
                      <span className="text-gray-500 font-medium">=</span>
                      <input
                        type="number"
                        value={checkoutDiscountAmount}
                        onChange={(e) => {
                          const amount = parseFloat(e.target.value) || 0
                          setCheckoutDiscountAmount(amount)
                          const originalSubtotal = Number(selectedOrderForPayment.subtotal)
                          setCheckoutDiscountPercent(originalSubtotal > 0 ? Math.round((amount / originalSubtotal) * 100) : 0)
                        }}
                        className="w-20 px-3 py-1.5 border-2 border-gray-200 rounded-xl text-center text-sm outline-none text-gray-900 bg-white font-medium focus:border-orange-500 focus:ring-0 transition-colors"
                        placeholder="0"
                      />
                      </div>
                      </div>

                  <div className="flex justify-between text-sm pt-2 border-t border-gray-300">
                    <span className="text-gray-700 font-medium">Subtotal</span>
                    <span className="font-semibold text-gray-900">Rs. {checkoutTotals.subtotal.toLocaleString()}</span>
                    </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700 font-medium">Tax (13% VAT)</span>
                    <span className="font-semibold text-gray-900">Rs. {checkoutTotals.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
                    <span className="text-gray-900">Total</span>
                    <span className="text-gray-900">Rs. {checkoutTotals.total.toLocaleString()}</span>
                </div>
              </div>

              {/* Payment Method */}
                <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                  <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2 md:mb-3">Payment Method</h3>
                  <div className="grid grid-cols-2 gap-2">
                  {(['cash', 'card', 'qr', 'wallet'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      onClick={() => {
                        setPaymentMethod(method)
                        if (method !== 'cash') setTenderAmount('')
                      }}
                        className={`py-3 rounded-full font-semibold transition-all duration-200 ${
                        paymentMethod === method
                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30'
                            : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50'
                      }`}
                    >
                      {method === 'cash' ? 'Cash' : method === 'card' ? 'Card' : method === 'qr' ? 'QR' : 'Wallet'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cash Payment Fields */}
              {paymentMethod === 'cash' && (
                  <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Tender Amount
                  </label>
                  <input
                    type="number"
                    value={tenderAmount}
                    onChange={(e) => setTenderAmount(e.target.value)}
                    placeholder="Enter amount received"
                      min={checkoutTotals.total}
                    step="0.01"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors text-gray-900 bg-white font-medium placeholder:text-gray-400"
                  />
                    {tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total && (
                    <div className="mt-2 text-sm text-green-700 font-semibold">
                        Change: Rs. {(parseFloat(tenderAmount) - checkoutTotals.total).toLocaleString()}
                    </div>
                  )}
                </div>
              )}

                {/* Invoice Remarks */}
                <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Invoice Remarks (Optional)
                </label>
                <textarea
                    value={invoiceRemarks}
                    onChange={(e) => setInvoiceRemarks(e.target.value)}
                    placeholder="Add remarks for invoice..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors resize-none text-gray-900 bg-white placeholder:text-gray-400"
                />
              </div>
            </div>

              {/* Right Section - Invoice Preview */}
              <div className="bg-gray-50 rounded-xl p-3 md:p-6">
                <div className="bg-white rounded-xl p-3 md:p-6 shadow-sm border border-gray-100">
                  {/* Restaurant Header */}
                  <div className="text-center mb-6 pb-6 border-b-2 border-dashed border-gray-300">
                    <h3 className="text-2xl font-bold text-gray-900">{currentRestaurant?.name || 'Restaurant'}</h3>
                    <p className="text-sm text-gray-700 mt-1 font-medium">{currentRestaurant?.address || 'Address'}</p>
                    <p className="text-sm text-gray-700 font-medium">{currentRestaurant?.phone || 'Phone'}</p>
                  </div>

                  {/* Invoice Title */}
                  <div className="text-center mb-6">
                    <h4 className="text-lg font-bold text-gray-900 px-4 py-2 bg-gray-200 rounded-lg inline-block">
                      TAX INVOICE
                    </h4>
                  </div>

                  {/* Invoice Details */}
                  <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                    <div>
                      <span className="text-gray-700 font-medium">Invoice No:</span>
                      <span className="ml-2 font-bold text-gray-900">{selectedOrderForPayment.order_number || `INV-${selectedOrderForPayment.id.slice(0, 8).toUpperCase()}`}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-700 font-medium">Date:</span>
                      <span className="ml-2 font-bold text-gray-900">{new Date(selectedOrderForPayment.created_at).toLocaleDateString()}</span>
                    </div>
                    {selectedOrderForPayment.table && (
                      <div>
                        <span className="text-gray-700 font-medium">Table:</span>
                        <span className="ml-2 font-bold text-gray-900">{selectedOrderForPayment.table.table_number}</span>
                      </div>
                    )}
                    <div className="text-right">
                      <span className="text-gray-700 font-medium">Type:</span>
                      <span className="ml-2 font-bold text-gray-900 capitalize">{selectedOrderForPayment.order_type?.replace('_', ' ') || 'Dine In'}</span>
                    </div>
                  </div>

                  {/* Items Table */}
                  <table className="w-full mb-6 text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-300">
                        <th className="text-left py-2 font-bold text-gray-900">Item</th>
                        <th className="text-center py-2 font-bold text-gray-900">Qty</th>
                        <th className="text-right py-2 font-bold text-gray-900">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrderForPayment.order_items?.map((item: OrderItem, idx: number) => (
                        <tr key={idx} className="border-b border-gray-200">
                          <td className="py-2 text-gray-900 font-medium">{item.item_name}</td>
                          <td className="py-2 text-center text-gray-900 font-semibold">{item.quantity}</td>
                          <td className="py-2 text-right font-bold text-gray-900">Rs. {Number(item.total_price).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Totals */}
                  <div className="space-y-2 mb-6 text-sm border-t-2 border-dashed border-gray-300 pt-4">
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">Subtotal</span>
                      <span className="font-bold text-gray-900">Rs. {checkoutTotals.subtotal.toLocaleString()}</span>
                    </div>
                    {checkoutTotals.discount > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span className="font-medium">Discount{checkoutDiscountPercent ? ` (${checkoutDiscountPercent}%)` : ''}</span>
                        <span className="font-bold">-Rs. {checkoutTotals.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">VAT (13%)</span>
                      <span className="font-bold text-gray-900">Rs. {checkoutTotals.tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
                      <span className="text-gray-900">Total</span>
                       <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                         Rs. {checkoutTotals.total.toLocaleString()}
                       </span>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className="bg-gray-50 rounded-lg p-3 mb-6 text-sm">
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-700 font-medium">Payment:</span>
                      <span className="font-bold text-gray-900 capitalize">{paymentMethod} (Paid)</span>
                    </div>
                    {paymentMethod === 'cash' && tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total && (
                      <>
                        <div className="flex justify-between mb-1">
                          <span className="text-gray-700 font-medium">Tender:</span>
                          <span className="font-bold text-gray-900">Rs. {parseFloat(tenderAmount).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-700 font-medium">Change:</span>
                          <span className="font-bold text-green-700">Rs. {(parseFloat(tenderAmount) - checkoutTotals.total).toLocaleString()}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between mt-2 pt-2 border-t border-gray-300">
                      <span className="text-gray-700 font-medium">Served by:</span>
                      <span className="font-bold text-gray-900">{selectedOrderForPayment.staff?.display_name || 'Staff'}</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="text-center text-sm">
                    <p className="font-bold text-gray-900 mb-1">Thank You!</p>
                    <p className="text-gray-700">Please visit again</p>
                  </div>
                </div>
              </div>
            </div>

              {/* Modal Footer */}
              <div className="p-4 md:p-5 border-t border-gray-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 md:gap-0 bg-white">
                <div className="text-base md:text-lg font-bold text-gray-900">
                   Total:{' '}
                   <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                     Rs. {checkoutTotals.total.toLocaleString()}
                   </span>
                </div>
                <div className="flex flex-col md:flex-row gap-2 md:gap-3">
                  <button
                  onClick={() => {
                    setShowPaymentCheckout(false)
                    setSelectedOrderForPayment(null)
                  }}
                    className="w-full md:w-auto px-6 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                  </button>
                  <button
                    onClick={handleProcessPayment}
                    disabled={paymentLoading || (paymentMethod === 'cash' && (!tenderAmount || parseFloat(tenderAmount) < checkoutTotals.total))}
                    className="w-full md:w-auto px-6 md:px-8 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl md:rounded-full font-bold hover:from-orange-600 hover:to-red-600 hover:shadow-lg hover:shadow-orange-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-95"
                  >
                    {paymentLoading ? (
                      <>
                        <Loader size="sm" color="white" className="mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="w-4 h-4 md:w-5 md:h-5" />
                        Confirm Payment
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Mobile: Bottom Sheet Style */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 max-h-[90vh] flex flex-col shadow-2xl">
            {/* Mobile Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-gray-900">Checkout</h2>
                <p className="text-gray-600 text-xs mt-1 truncate">
                  {selectedOrderForPayment.table?.table_number 
                    ? `${selectedOrderForPayment.table.table_number}` 
                    : selectedOrderForPayment.order_type === 'takeaway' ? 'Takeaway' : 'Delivery'} • {selectedOrderForPayment.order_number}
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowPaymentCheckout(false)
                  setSelectedOrderForPayment(null)
                }} 
                className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all flex-shrink-0"
              >
                <XIcon className="w-4 h-4 text-gray-700" />
              </button>
            </div>
            
            {/* Mobile Content - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              {/* Payment Section */}
              <div className="p-4 space-y-4">
                {/* Price Breakdown */}
                <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700 font-medium">Item Total</span>
                    <span className="font-semibold text-gray-900">Rs. {Number(selectedOrderForPayment.subtotal).toLocaleString()}</span>
                  </div>
                  
                  {/* Discount */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700 font-medium">Discount</span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-white border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-orange-500 transition-colors">
                        <input
                          type="number"
                          value={checkoutDiscountPercent}
                          onChange={(e) => {
                            const percent = parseFloat(e.target.value) || 0
                            setCheckoutDiscountPercent(percent)
                            const originalSubtotal = Number(selectedOrderForPayment.subtotal)
                            setCheckoutDiscountAmount(Math.round((originalSubtotal * percent) / 100))
                          }}
                          className="w-12 px-2 py-1.5 text-center text-sm outline-none text-gray-900 bg-white font-medium"
                          placeholder="0"
                        />
                        <span className="px-2 bg-gray-50 text-gray-600 text-sm font-medium border-l border-gray-200">%</span>
                      </div>
                      <span className="text-gray-500 font-medium">=</span>
                      <input
                        type="number"
                        value={checkoutDiscountAmount}
                        onChange={(e) => {
                          const amount = parseFloat(e.target.value) || 0
                          setCheckoutDiscountAmount(amount)
                          const originalSubtotal = Number(selectedOrderForPayment.subtotal)
                          setCheckoutDiscountPercent(originalSubtotal > 0 ? Math.round((amount / originalSubtotal) * 100) : 0)
                        }}
                        className="w-20 px-3 py-1.5 border-2 border-gray-200 rounded-xl text-center text-sm outline-none text-gray-900 bg-white font-medium focus:border-orange-500 focus:ring-0 transition-colors"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-sm pt-2 border-t border-gray-300">
                    <span className="text-gray-700 font-medium">Subtotal</span>
                    <span className="font-semibold text-gray-900">Rs. {checkoutTotals.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700 font-medium">Tax (13% VAT)</span>
                    <span className="font-semibold text-gray-900">Rs. {checkoutTotals.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t-2 border-gray-300">
                    <span className="text-gray-900">Total</span>
                    <span className="text-gray-900">Rs. {checkoutTotals.total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-gray-50 rounded-xl p-3">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Payment Method</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {(['cash', 'card', 'qr', 'wallet'] as PaymentMethod[]).map((method) => (
                      <button
                        key={method}
                        onClick={() => {
                          setPaymentMethod(method)
                          if (method !== 'cash') setTenderAmount('')
                        }}
                        className={`py-2.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                          paymentMethod === method
                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30'
                            : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50'
                        }`}
                      >
                        {method === 'cash' ? 'Cash' : method === 'card' ? 'Card' : method === 'qr' ? 'QR' : 'Wallet'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cash Payment Fields */}
                {paymentMethod === 'cash' && (
                  <div className="bg-gray-50 rounded-xl p-3">
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Tender Amount
                    </label>
                    <input
                      type="number"
                      value={tenderAmount}
                      onChange={(e) => setTenderAmount(e.target.value)}
                      placeholder="Enter amount received"
                      min={checkoutTotals.total}
                      step="0.01"
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors text-gray-900 bg-white font-medium placeholder:text-gray-400"
                    />
                    {tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total && (
                      <div className="mt-2 text-sm text-green-700 font-semibold">
                        Change: Rs. {(parseFloat(tenderAmount) - checkoutTotals.total).toLocaleString()}
                      </div>
                    )}
                  </div>
                )}

                {/* Invoice Remarks */}
                <div className="bg-gray-50 rounded-xl p-3">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Invoice Remarks (Optional)
                  </label>
                  <textarea
                    value={invoiceRemarks}
                    onChange={(e) => setInvoiceRemarks(e.target.value)}
                    placeholder="Add remarks for invoice..."
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors resize-none text-gray-900 bg-white placeholder:text-gray-400"
                  />
                </div>
              </div>
            </div>
            
            {/* Mobile Footer */}
            <div className="p-4 border-t border-gray-200 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-gray-900">Total:</span>
                 <span className="text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent selection-visible">
                   Rs. {checkoutTotals.total.toLocaleString()}
                 </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowPaymentCheckout(false)
                    setSelectedOrderForPayment(null)
                  }}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleProcessPayment}
                  disabled={paymentLoading || (paymentMethod === 'cash' && (!tenderAmount || parseFloat(tenderAmount) < checkoutTotals.total))}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 hover:shadow-lg hover:shadow-orange-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-95"
                >
                  {paymentLoading ? (
                    <>
                      <Loader size="sm" color="white" className="mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="w-4 h-4" />
                      Confirm
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default POS
