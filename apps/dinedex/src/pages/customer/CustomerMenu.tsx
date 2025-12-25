import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes?: string
  category: string
}

const CustomerMenu = () => {
  const [searchParams] = useSearchParams()
  const tableId = searchParams.get('table') || ''
  const tableNumber = searchParams.get('tableNo') || 'N/A'
  
  const { menuItems, menuCategories, isLoading } = useRestaurantData()
  
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showItemModal, setShowItemModal] = useState<string | null>(null)
  const [itemNotes, setItemNotes] = useState('')

  // Filter available items only
  const availableItems = useMemo(() => {
    return menuItems.filter(item => item.is_available)
  }, [menuItems])

  // Filter by category and search
  const filteredItems = useMemo(() => {
    return availableItems.filter(item => {
      const matchesCategory = selectedCategory === 'all' || item.category_id === selectedCategory
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
      return matchesCategory && matchesSearch
    })
  }, [availableItems, selectedCategory, searchQuery])

  // Group items by category for display
  const itemsByCategory = useMemo(() => {
    const grouped: Record<string, typeof filteredItems> = {}
    filteredItems.forEach(item => {
      const catId = item.category_id || 'uncategorized'
      if (!grouped[catId]) grouped[catId] = []
      grouped[catId].push(item)
    })
    return grouped
  }, [filteredItems])

  // Get category name
  const getCategoryName = (categoryId: string) => {
    const cat = menuCategories.find(c => c.id === categoryId)
    return cat?.name || 'Other'
  }

  // Cart functions
  const addToCart = (item: typeof menuItems[0], notes?: string) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id)
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)
      }
      return [...prev, {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        notes: notes || '',
        category: getCategoryName(item.category_id || '')
      }]
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(c => c.id !== itemId))
  }

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      const updated = prev.map(c => {
        if (c.id === itemId) {
          const newQty = c.quantity + delta
          return { ...c, quantity: newQty }
        }
        return c
      })
      return updated.filter(c => c.quantity > 0)
    })
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const getItemInCart = (itemId: string) => cart.find(c => c.id === itemId)

  // Get spice level badge
  const getSpiceBadge = (level: string | null) => {
    switch (level) {
      case 'mild': return { label: 'Mild', color: 'bg-green-100 text-green-700' }
      case 'medium': return { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' }
      case 'hot': return { label: 'Hot', color: 'bg-red-100 text-red-700' }
      default: return null
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen min-h-[100dvh] bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center animate-pulse">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-gray-600 font-medium">Loading menu...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-gray-50 pb-28 overflow-x-hidden">
      {/* Header - Compact and sticky */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-100 shadow-sm safe-area-top">
        <div className="px-4 pt-3 pb-2">
          {/* Restaurant Info & Cart */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {/* Restaurant Logo */}
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">Menu</h1>
                {tableNumber !== 'N/A' && (
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-xs text-orange-600 font-semibold">Table {tableNumber}</span>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => setShowCart(true)}
              className="relative p-3 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-2xl shadow-lg shadow-orange-500/30 active:scale-95 transition-transform touch-manipulation"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] bg-white text-orange-600 rounded-full text-xs font-bold flex items-center justify-center shadow-md px-1">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Search - Clean POS style */}
          <div className="relative mb-4">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu items..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
            />
          </div>
          
          {/* Category Pills - POS style horizontal scroll */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Items
            </button>
            {menuCategories.filter(c => c.is_active).map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.image_url && (
                  <img 
                    src={category.image_url} 
                    alt={category.name}
                    className="w-5 h-5 md:w-6 md:h-6 rounded-full object-cover"
                  />
                )}
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items - POS Grid Style */}
      <div className="px-2 md:px-4 py-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
          {filteredItems.map(item => {
            const cartItem = getItemInCart(item.id)
            const spice = getSpiceBadge(item.spice_level)
            
            return (
              <button
                key={item.id}
                onClick={() => !cartItem && addToCart(item)}
                className="bg-white rounded-xl p-3 md:p-4 text-left hover:shadow-md hover:border-orange-200 transition-all border border-gray-100 group relative active:scale-[0.98] touch-manipulation"
              >
                {/* Quantity Badge */}
                {cartItem && (
                  <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md z-10">
                    {cartItem.quantity}
                  </div>
                )}

                {/* Item Image */}
                {item.image_url && (
                  <div className="w-full aspect-square bg-gradient-to-br from-orange-50 to-red-50 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                )}
                
                {/* Item Info */}
                <div className="space-y-2">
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
                  
                  {/* Badges Row */}
                  <div className="flex flex-wrap gap-1">
                    {spice && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${spice.color}`}>
                        {spice.label}
                      </span>
                    )}
                    {item.is_vegan && (
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[9px] font-semibold">VGN</span>
                    )}
                    {item.is_gluten_free && (
                      <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-[9px] font-semibold">GF</span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between pt-1">
                    <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent font-bold text-sm md:text-base">
                      रू{item.price}
                    </span>
                    {item.prep_time_minutes && (
                      <span className="text-[9px] text-gray-400 flex items-center gap-0.5">
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {item.prep_time_minutes}m
                      </span>
                    )}
                  </div>

                  {/* Quantity Controls or Add Button */}
                  {cartItem ? (
                    <div className="flex items-center justify-center gap-2 pt-2 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateQuantity(item.id, -1)
                        }}
                        className="w-7 h-7 rounded-lg bg-white border-2 border-gray-300 flex items-center justify-center hover:bg-gray-100 hover:border-gray-400 transition-colors"
                      >
                        <svg className="w-3 h-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                        </svg>
                      </button>
                      <span className="w-8 text-center font-semibold text-sm text-gray-900">{cartItem.quantity}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateQuantity(item.id, 1)
                        }}
                        className="w-7 h-7 rounded-lg bg-gradient-to-r from-orange-500 to-red-600 text-white flex items-center justify-center hover:from-orange-600 hover:to-red-700 transition-all shadow-sm"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>
                  ) : null}

                  {/* Add Note Button for items in cart */}
                  {cartItem && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setShowItemModal(item.id)
                        setItemNotes(cartItem.notes || '')
                      }}
                      className="w-full pt-2 text-[10px] text-gray-400 hover:text-orange-600 flex items-center justify-center gap-1 border-t border-gray-100"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      {cartItem.notes ? 'Note' : '+Note'}
                    </button>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400 py-16">
            <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <p className="font-medium text-gray-500 text-lg mb-1">No items found</p>
            <p className="text-sm text-gray-400 mb-4">Try adjusting your search or category</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all') }}
              className="px-6 py-2.5 bg-orange-100 text-orange-600 rounded-xl font-medium text-sm hover:bg-orange-200 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Floating Cart Button - Fixed at bottom */}
      {cartCount > 0 && !showCart && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-6 safe-area-bottom bg-gradient-to-t from-gray-50 via-gray-50 to-transparent pt-8">
          <button
            onClick={() => setShowCart(true)}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl p-4 shadow-2xl shadow-orange-500/40 flex items-center justify-between active:scale-[0.98] transition-all touch-manipulation"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-xl font-black">{cartCount}</span>
              </div>
              <div className="text-left">
                <div className="font-bold text-base">View Cart</div>
                <div className="text-sm text-orange-100">{cartCount} item{cartCount > 1 ? 's' : ''} added</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-black">रू{cartTotal.toLocaleString()}</div>
            </div>
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCart(false)}
          />
          
          {/* Cart Panel */}
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[85vh] flex flex-col animate-slide-up">
            {/* Header */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Your Order</h2>
                {tableNumber !== 'N/A' && (
                  <p className="text-sm text-gray-500">Table {tableNumber}</p>
                )}
              </div>
              <button
                onClick={() => setShowCart(false)}
                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Cart is empty</h3>
                  <p className="text-gray-500">Add items from the menu</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-start gap-4 bg-gray-50 rounded-xl p-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.category}</p>
                        {item.notes && (
                          <p className="text-xs text-orange-600 mt-1">Note: {item.notes}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center bg-white rounded-lg border border-gray-200">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="px-3 py-1.5 text-gray-600 hover:text-orange-600 transition-colors"
                            >
                              -
                            </button>
                            <span className="px-2 font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="px-3 py-1.5 text-gray-600 hover:text-orange-600 transition-colors"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-sm text-red-500 hover:text-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">
                          रू{(item.price * item.quantity).toLocaleString()}
                        </span>
                        <p className="text-xs text-gray-500">रू{item.price} each</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-gray-100 bg-gray-50 space-y-4">
                {/* Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">रू{cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Service Charge (10%)</span>
                    <span className="text-gray-900">रू{Math.round(cartTotal * 0.1).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">VAT (13%)</span>
                    <span className="text-gray-900">रू{Math.round(cartTotal * 0.13).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
                    <span className="text-gray-900">Total</span>
                    <span className="text-orange-600">रू{Math.round(cartTotal * 1.23).toLocaleString()}</span>
                  </div>
                </div>

                {/* Place Order Button */}
                <Link
                  to={`/dinedex/customer/checkout?table=${tableId}&tableNo=${tableNumber}`}
                  state={{ cart, total: Math.round(cartTotal * 1.23) }}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl py-4 font-bold text-center block hover:shadow-lg hover:shadow-orange-500/30 transition-all active:scale-[0.98]"
                >
                  Place Order - रू{Math.round(cartTotal * 1.23).toLocaleString()}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Item Notes Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowItemModal(null)} />
          <div className="relative bg-white rounded-2xl w-full max-w-md p-5">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Special Instructions</h3>
            <textarea
              value={itemNotes}
              onChange={(e) => setItemNotes(e.target.value)}
              placeholder="e.g., No onions, extra spicy..."
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 text-gray-900 placeholder:text-gray-400 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setCart(prev => prev.map(c => c.id === showItemModal ? { ...c, notes: itemNotes } : c))
                  setShowItemModal(null)
                  setItemNotes('')
                }}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl py-3 font-medium"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowItemModal(null)
                  setItemNotes('')
                }}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}

export default CustomerMenu
