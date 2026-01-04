// ============================================================================
// MenuBlock Component
// ============================================================================

import React from 'react'
import type { MenuBlockContent, ThemeConfig, MenuItem, MenuCategory } from '../../types'

interface MenuBlockProps {
  content: MenuBlockContent
  theme: ThemeConfig
  menuItems?: MenuItem[]
  menuCategories?: MenuCategory[]
  restaurantSlug?: string
  isEditing?: boolean
}

export default function MenuBlock({ 
  content, 
  theme, 
  menuItems = [], 
  menuCategories = [],
  restaurantSlug,
  isEditing 
}: MenuBlockProps) {
  // Filter items by selected categories
  const filteredItems = content.categories?.length 
    ? menuItems.filter(item => content.categories.includes(item.category_id))
    : menuItems

  // Limit items shown
  const displayItems = content.itemsToShow > 0 
    ? filteredItems.slice(0, content.itemsToShow)
    : filteredItems

  // Group items by category if showCategories is true
  const groupedItems = content.showCategories
    ? displayItems.reduce((acc, item) => {
        const categoryId = item.category_id
        if (!acc[categoryId]) {
          acc[categoryId] = []
        }
        acc[categoryId].push(item)
        return acc
      }, {} as Record<string, MenuItem[]>)
    : { all: displayItems }

  const getCategoryName = (categoryId: string) => {
    const category = menuCategories.find(c => c.id === categoryId)
    return category?.name || 'Menu Items'
  }

  // Format price
  const formatPrice = (price: number) => {
    return `Rs. ${price.toFixed(0)}`
  }

  // Layout classes
  const layoutClasses = {
    list: 'flex flex-col gap-3',
    grid: 'grid grid-cols-2 gap-3',
    compact: 'flex flex-col gap-1',
  }

  const itemLayout = layoutClasses[content.layout || 'list']

  if (displayItems.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <h3 
          className="font-semibold text-lg mb-4"
          style={{ color: theme.textColor }}
        >
          {content.title || 'Our Menu'}
        </h3>
        <div 
          className="flex-1 flex items-center justify-center text-sm"
          style={{ color: theme.mutedTextColor }}
        >
          {isEditing ? 'Menu items will appear here' : 'No menu items available'}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <h3 
        className="font-semibold text-lg mb-4"
        style={{ color: theme.textColor }}
      >
        {content.title || 'Our Menu'}
      </h3>

      {/* Menu Items */}
      <div className="flex-1 space-y-4">
        {Object.entries(groupedItems).map(([categoryId, items]) => (
          <div key={categoryId}>
            {/* Category Name */}
            {content.showCategories && categoryId !== 'all' && (
              <h4 
                className="font-medium text-sm mb-2 pb-1 border-b"
                style={{ 
                  color: theme.primaryColor,
                  borderColor: theme.primaryColor + '30'
                }}
              >
                {getCategoryName(categoryId)}
              </h4>
            )}

            {/* Items */}
            <div className={itemLayout}>
              {items.map((item) => (
                <MenuItemCard 
                  key={item.id}
                  item={item}
                  theme={theme}
                  showImage={content.showImages}
                  showPrice={content.showPrices}
                  layout={content.layout}
                  formatPrice={formatPrice}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* View Full Menu Link */}
      {content.linkToFullMenu && restaurantSlug && (
        <div className="mt-4 pt-3 border-t" style={{ borderColor: theme.primaryColor + '20' }}>
          <a
            href={`/dinedex/customer/menu?restaurant=${restaurantSlug}`}
            className="flex items-center justify-center gap-2 py-2 rounded-lg font-medium text-sm transition-colors hover:opacity-90"
            style={{ 
              backgroundColor: theme.primaryColor + '10',
              color: theme.primaryColor 
            }}
          >
            View Full Menu
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// MenuItem Card Component
// ============================================================================

interface MenuItemCardProps {
  item: MenuItem
  theme: ThemeConfig
  showImage: boolean
  showPrice: boolean
  layout: 'list' | 'grid' | 'compact'
  formatPrice: (price: number) => string
}

function MenuItemCard({ item, theme, showImage, showPrice, layout, formatPrice }: MenuItemCardProps) {
  if (layout === 'compact') {
    return (
      <div className="flex justify-between items-center py-1">
        <span 
          className="text-sm truncate flex-1"
          style={{ color: theme.textColor }}
        >
          {item.name}
        </span>
        {showPrice && (
          <span 
            className="text-sm font-medium ml-2"
            style={{ color: theme.primaryColor }}
          >
            {formatPrice(item.price)}
          </span>
        )}
      </div>
    )
  }

  return (
    <div 
      className={`flex ${layout === 'grid' ? 'flex-col' : 'flex-row'} gap-3 p-2 rounded-lg`}
      style={{ backgroundColor: theme.cardColor }}
    >
      {/* Image Placeholder - menu_items don't have images */}
      {showImage && (
        <div className={`${layout === 'grid' ? 'w-full h-24' : 'w-16 h-16'} flex-shrink-0`}>
          <div 
            className="w-full h-full rounded-lg flex items-center justify-center"
            style={{ backgroundColor: theme.primaryColor + '10' }}
          >
            <svg 
              className="w-6 h-6 opacity-30" 
              fill="none" 
              stroke={theme.mutedTextColor} 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 
            className="font-medium text-sm truncate"
            style={{ color: theme.textColor }}
          >
            {item.name}
          </h4>
          {showPrice && (
            <span 
              className="text-sm font-semibold whitespace-nowrap"
              style={{ color: theme.primaryColor }}
            >
              {formatPrice(item.price)}
            </span>
          )}
        </div>
        {item.description && (
          <p 
            className="text-xs mt-1 line-clamp-2"
            style={{ color: theme.mutedTextColor }}
          >
            {item.description}
          </p>
        )}
      </div>
    </div>
  )
}
