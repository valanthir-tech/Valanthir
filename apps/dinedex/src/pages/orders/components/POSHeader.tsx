/**
 * POS Header Component
 * Top navigation with order type selector and table selection
 */

import { ArrowLeftIcon, TableIcon, XIcon } from './POSIcons'
import type { OrderType } from './POSTypes'
import type { Table } from '@/lib/database.types'

interface POSHeaderProps {
  restaurantName: string
  orderType: OrderType
  setOrderType: (type: OrderType) => void
  selectedTable: string
  setSelectedTable: (tableId: string) => void
  tables: Table[]
  showTableSelector: boolean
  setShowTableSelector: (show: boolean) => void
  setIsMobileSidebarOpen: (open: boolean) => void
  clearCart: () => void
  cartLength: number
  onNavigateBack: () => void
}

export const POSHeader = ({
  restaurantName,
  orderType,
  setOrderType,
  selectedTable,
  tables,
  setShowTableSelector,
  setIsMobileSidebarOpen,
  clearCart,
  cartLength,
  onNavigateBack,
}: POSHeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 pt-2 md:pt-3">
      {/* Top Row */}
      <div className="px-3 md:px-4 pb-2.5 md:pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button 
            onClick={onNavigateBack}
            className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors flex-shrink-0"
          >
            <ArrowLeftIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
          </button>
          
          <div className="min-w-0 flex-1">
            <h1 className="text-base md:text-lg font-bold text-gray-900 truncate">Point of Sale</h1>
            <p className="text-xs text-gray-500 truncate">{restaurantName || 'Restaurant'}</p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile: Table Selector - Only show when dine-in */}
          {orderType === 'dine-in' && (
            <button
              onClick={() => setShowTableSelector(true)}
              className="md:hidden relative w-9 h-9 flex items-center justify-center rounded-xl border-2 transition-all flex-shrink-0"
              title={selectedTable ? `Table ${tables.find(t => t.id === selectedTable)?.table_number || ''}` : 'Select Table'}
            >
              <TableIcon className={`w-4 h-4 ${selectedTable ? 'text-green-600' : 'text-gray-600'}`} />
              {selectedTable && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
              )}
            </button>
          )}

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
          {orderType === 'dine-in' && (
            <button
              onClick={() => setShowTableSelector(true)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                selectedTable 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span>
                {selectedTable 
                  ? `Table ${tables.find(t => t.id === selectedTable)?.table_number || ''}`
                  : 'Select Table'
                }
              </span>
            </button>
          )}
          
          <button
            onClick={clearCart}
            disabled={cartLength === 0}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear All
          </button>
        </div>
      </div>
    </header>
  )
}

export default POSHeader
