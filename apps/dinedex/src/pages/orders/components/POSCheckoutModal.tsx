/**
 * POS Checkout Modal
 * Modal for completing the order with customer details
 */

import { XIcon, CheckIcon } from './POSIcons'
import { ActionButton, Loader } from '@/components/ui'
import type { OrderType, CartItem } from './POSTypes'
import type { Table } from '@/lib/database.types'

interface POSCheckoutModalProps {
  show: boolean
  onClose: () => void
  orderType: OrderType
  selectedTable: string
  tables: Table[]
  cart: CartItem[]
  grandTotal: number
  customerName: string
  setCustomerName: (name: string) => void
  customerPhone: string
  setCustomerPhone: (phone: string) => void
  deliveryAddress: string
  setDeliveryAddress: (address: string) => void
  notes: string
  setNotes: (notes: string) => void
  orderLoading: boolean
  handlePlaceOrder: () => void
}

export const POSCheckoutModal = ({
  show,
  onClose,
  orderType,
  selectedTable,
  tables,
  cart,
  grandTotal,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  deliveryAddress,
  setDeliveryAddress,
  notes,
  setNotes,
  orderLoading,
  handlePlaceOrder,
}: POSCheckoutModalProps) => {
  if (!show) return null

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0)
  const selectedTableData = tables.find(t => t.id === selectedTable)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Complete Order</h3>
          <button
            onClick={onClose}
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
                  <span className="font-medium">{selectedTableData?.table_number}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Items</span>
                <span className="font-medium">{totalItems} qty</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200 font-bold">
                <span>Total</span>
                <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {grandTotal.toLocaleString()}</span>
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
            disabled={orderLoading}
            variant="primary"
            size="lg"
            fullWidth
            icon={orderLoading ? undefined : <CheckIcon className="w-5 h-5" />}
            iconPosition="left"
          >
            {orderLoading ? (
              <>
                <Loader size="sm" color="white" className="mr-2" />
                Placing Order...
              </>
            ) : (
              `Place Order - Rs. ${grandTotal.toLocaleString()}`
            )}
          </ActionButton>
          <ActionButton
            onClick={onClose}
            variant="outline"
            size="md"
            fullWidth
          >
            Continue Editing
          </ActionButton>
        </div>
      </div>
    </div>
  )
}

export default POSCheckoutModal
