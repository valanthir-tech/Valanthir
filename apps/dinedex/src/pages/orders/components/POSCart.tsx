/**
 * POS Cart Component
 * Desktop cart sidebar showing current order items
 */

import { CartIcon, XIcon, MinusIcon, PlusIcon, EditIcon, PrinterIcon } from './POSIcons'
import { ActionButton } from '@/components/ui'
import type { CartItem, OrderWithItems } from './POSTypes'

interface POSCartProps {
  cart: CartItem[]
  updateQuantity: (cartId: string, delta: number) => void
  removeFromCart: (cartId: string) => void
  editingItemId: string | null
  setEditingItemId: (id: string | null) => void
  itemNote: string
  setItemNote: (note: string) => void
  updateItemNote: (cartId: string, note: string) => void
  discountPercent: number
  setDiscountPercent: (percent: number) => void
  cartSubtotal: number
  discountAmount: number
  taxRate: number
  taxAmount: number
  grandTotal: number
  lastPlacedOrder: OrderWithItems | null
  isPrinting: boolean
  handlePrintKOT: () => void
  setShowCheckout: (show: boolean) => void
}

export const POSCart = ({
  cart,
  updateQuantity,
  removeFromCart,
  editingItemId,
  setEditingItemId,
  itemNote,
  setItemNote,
  updateItemNote,
  discountPercent,
  setDiscountPercent,
  cartSubtotal,
  discountAmount,
  taxRate,
  taxAmount,
  grandTotal,
  lastPlacedOrder,
  isPrinting,
  handlePrintKOT,
  setShowCheckout,
}: POSCartProps) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="hidden md:flex w-80 lg:w-96 bg-white border-l border-gray-200 flex flex-col">
      {/* Cart Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Current Order</h2>
          <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-medium">
            {totalItems} items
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
              <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {grandTotal.toLocaleString()}</span>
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
  )
}

export default POSCart
