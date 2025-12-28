/**
 * POS Mobile Cart Component
 * Mobile-specific cart bar and modal
 */

import { CartIcon, XIcon, MinusIcon, PlusIcon, PrinterIcon } from './POSIcons'
import { ActionButton } from '@/components/ui'
import type { CartItem, OrderWithItems } from './POSTypes'

interface POSMobileCartProps {
  cart: CartItem[]
  updateQuantity: (cartId: string, delta: number) => void
  removeFromCart: (cartId: string) => void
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
  isMobileCartOpen: boolean
  setIsMobileCartOpen: (open: boolean) => void
}

export const POSMobileCart = ({
  cart,
  updateQuantity,
  removeFromCart,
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
  isMobileCartOpen,
  setIsMobileCartOpen,
}: POSMobileCartProps) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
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
                <p className="text-sm font-medium">{totalItems} items in cart</p>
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
                      <p className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent font-semibold text-sm">Rs. {item.menuItem.price}</p>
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
                  <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {grandTotal.toLocaleString()}</span>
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
    </>
  )
}

export default POSMobileCart
