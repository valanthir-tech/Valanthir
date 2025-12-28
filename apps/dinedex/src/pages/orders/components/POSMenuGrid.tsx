/**
 * POS Menu Grid Component
 * Displays menu items with search and category filtering
 */

import { SearchIcon, FoodIcon } from './POSIcons'
import type { CartItem } from './POSTypes'
import type { MenuItem, MenuCategory } from '@/lib/database.types'

interface POSMenuGridProps {
  menuItems: MenuItem[]
  menuCategories: MenuCategory[]
  selectedCategory: string
  setSelectedCategory: (categoryId: string) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  cart: CartItem[]
  addToCart: (item: MenuItem) => void
}

export const POSMenuGrid = ({
  menuItems,
  menuCategories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  cart,
  addToCart,
}: POSMenuGridProps) => {
  // Filter items by category and search
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category_id === selectedCategory
    const matchesSearch = !searchQuery || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.short_code?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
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
                  <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent font-bold text-xs md:text-sm">Rs. {item.price}</span>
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
  )
}

export default POSMenuGrid
