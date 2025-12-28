/**
 * Menu Item Card Component
 * Displays a single menu item with actions
 */

import { ActionButton, Switch } from '@/components/ui'
import type { MenuItem, MenuCategory } from './MenuTypes'

interface MenuItemCardProps {
  item: MenuItem
  categories: MenuCategory[]
  isBulkMode: boolean
  isSelected: boolean
  onToggleSelection: (itemId: string) => void
  onEdit: (item: MenuItem) => void
  onDelete: (itemId: string) => void
  onToggleAvailability: (itemId: string, currentStatus: boolean) => void
  onManageAddons: (item: MenuItem) => void
}

export const MenuItemCard = ({
  item,
  categories,
  isBulkMode,
  isSelected,
  onToggleSelection,
  onEdit,
  onDelete,
  onToggleAvailability,
  onManageAddons,
}: MenuItemCardProps) => {
  const getCategoryName = (categoryId: string): string => {
    const category = categories.find(c => c.id === categoryId)
    return category?.name || 'Unknown'
  }

  return (
    <div 
      className={`bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group ${
        isBulkMode && isSelected
          ? 'border-orange-500 ring-2 ring-orange-200'
          : 'border-gray-100 hover:border-orange-200'
      }`}
    >
      {/* Bulk Selection Checkbox */}
      {isBulkMode && (
        <div className="absolute top-2 left-2 z-10">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelection(item.id)}
            className="w-5 h-5 text-orange-600 rounded border-gray-300 focus:ring-orange-500 bg-white shadow-md"
          />
        </div>
      )}
      
      {/* Image Header */}
      {item.image_url && (
        <div className="w-full h-48 bg-gray-100 overflow-hidden">
          <img 
            src={item.image_url} 
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      
      {/* Header with badges */}
      <div className="relative px-4 pt-4 pb-2">
        {/* Top row: Category + Status */}
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-1 bg-orange-100 rounded-full text-xs font-semibold text-orange-600">
            {getCategoryName(item.category_id)}
          </span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            item.is_available 
              ? 'bg-green-100 text-green-700' 
              : 'bg-red-100 text-red-700'
          }`}>
            {item.is_available ? 'Available' : 'Out of Stock'}
          </span>
        </div>

        {/* Dietary badges */}
        {(item.is_veg || item.is_vegan || item.is_gluten_free) && (
          <div className="flex gap-1">
            {item.is_veg && (
              <span className="w-5 h-5 bg-green-500 rounded-sm flex items-center justify-center text-white text-xs font-bold">V</span>
            )}
            {item.is_vegan && (
              <span className="w-5 h-5 bg-green-600 rounded-sm flex items-center justify-center text-white text-xs font-bold">VG</span>
            )}
            {item.is_gluten_free && (
              <span className="w-5 h-5 bg-amber-500 rounded-sm flex items-center justify-center text-white text-xs font-bold">GF</span>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-orange-600 transition-colors">
          {item.name}
          {item.short_code && <span className="ml-2 text-xs text-gray-400">#{item.short_code}</span>}
        </h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-2 min-h-[40px]">
          {item.description || 'No description'}
        </p>
        
        {/* Spice Level */}
        {item.spice_level && (
          <div className="flex items-center gap-1 mb-2">
            <span className="text-xs text-gray-500">Spice:</span>
            <div className="flex gap-0.5">
              {['mild', 'medium', 'hot', 'extra-hot'].map((level, idx) => {
                const spiceLevels = ['mild', 'medium', 'hot', 'extra-hot']
                const itemLevel = spiceLevels.indexOf(item.spice_level || 'mild')
                return (
                  <svg 
                    key={level} 
                    className={`w-3 h-3 ${idx <= itemLevel ? 'text-red-500' : 'text-gray-200'}`} 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                  </svg>
                )
              })}
            </div>
          </div>
        )}
        
        {/* Price & Toggle */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Rs. {item.price}
            </div>
            {item.prep_time_minutes && (
              <div className="text-xs text-gray-400">
                {item.prep_time_minutes} min prep
              </div>
            )}
          </div>
          <Switch
            checked={item.is_available}
            onChange={() => onToggleAvailability(item.id, item.is_available)}
            size="md"
          />
        </div>

        {/* Actions */}
        {!isBulkMode && (
          <div className="grid grid-cols-3 gap-2">
            <ActionButton
              variant="primary"
              size="sm"
              onClick={() => onEdit(item)}
              fullWidth
            >
              Edit
            </ActionButton>
            <ActionButton
              variant="outline"
              size="sm"
              onClick={() => onManageAddons(item)}
              fullWidth
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              }
            >
              Addons
            </ActionButton>
            <ActionButton
              variant="outline"
              size="sm"
              onClick={() => onDelete(item.id)}
              fullWidth
              className="hover:!border-red-500 hover:!text-red-600 hover:!bg-red-50"
            >
              Delete
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  )
}

export default MenuItemCard
