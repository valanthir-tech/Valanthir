/**
 * POS Table Selector Modal
 * Modal for selecting a table for dine-in orders
 */

import { XIcon } from './POSIcons'
import type { Table } from '@/lib/database.types'

interface POSTableSelectorProps {
  show: boolean
  onClose: () => void
  tables: Table[]
  selectedTable: string
  onSelectTable: (tableId: string) => void
}

export const POSTableSelector = ({
  show,
  onClose,
  tables,
  selectedTable,
  onSelectTable,
}: POSTableSelectorProps) => {
  if (!show) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Select Table</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <XIcon className="w-4 h-4 text-gray-600" />
          </button>
        </div>
        <div className="p-4 max-h-80 overflow-y-auto">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
            {tables.map((table) => {
              const isOccupied = table.status === 'occupied'
              const isCleaning = table.status === 'cleaning'
              const isReserved = table.status === 'reserved'
              const isSelected = selectedTable === table.id
              const isAvailable = table.status === 'available'
              
              // Get status text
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
                      onSelectTable(table.id)
                      onClose()
                    }
                  }}
                  disabled={!isAvailable}
                  className={`relative rounded-xl border-2 flex flex-col items-center justify-center transition-all p-3 ${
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
                  <span className="font-bold text-xl mb-1">{table.table_number}</span>
                  <span className="text-xs text-gray-500 mb-1">{table.capacity} seats</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    isSelected
                      ? 'bg-orange-200 text-orange-800'
                      : isOccupied
                        ? 'bg-red-100 text-red-700'
                        : isCleaning
                          ? 'bg-yellow-100 text-yellow-700'
                          : isReserved
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                  }`}>
                    {getStatusText()}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default POSTableSelector
