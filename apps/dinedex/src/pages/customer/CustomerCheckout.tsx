import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useToast } from '@/contexts/ToastContext'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes?: string
  category: string
}

const CustomerCheckout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  
  const tableNumber = searchParams.get('tableNo') || 'N/A'
  const tableId = searchParams.get('table') || ''
  
  const { cart = [], total = 0 } = location.state as { cart: CartItem[], total: number } || {}
  
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderId, setOrderId] = useState('')

  const handlePlaceOrder = async () => {
    if (!customerName.trim()) {
      toast.warning('Validation Error', 'Please enter your name')
      return
    }
    
    setIsSubmitting(true)
    
    // Simulate order placement - in real app, this would call an API
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Generate order ID
    const newOrderId = `ORD-${Date.now().toString(36).toUpperCase()}`
    setOrderId(newOrderId)
    setOrderPlaced(true)
    setIsSubmitting(false)
  }

  if (cart.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen min-h-[100dvh] bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No items in cart</h2>
          <p className="text-gray-500 mb-6">Add some delicious items to your order</p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium active:scale-95 transition-transform touch-manipulation"
          >
            Back to Menu
          </button>
        </div>
      </div>
    )
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen min-h-[100dvh] bg-gray-50 flex items-center justify-center p-4 safe-area-top safe-area-bottom">
        <div className="text-center max-w-md w-full">
          {/* Success Animation */}
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center animate-bounce-once shadow-xl shadow-green-500/30">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-black text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-600 mb-6">Your order has been sent to the kitchen</p>
          
          {/* Order Details Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6 text-left">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Order ID</p>
                <p className="font-bold text-gray-900 text-lg">{orderId}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Table</p>
                <p className="font-bold text-orange-600 text-lg">{tableNumber}</p>
              </div>
            </div>
            
            {/* Items */}
            <div className="space-y-2 mb-4">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.quantity}x {item.name}</span>
                  <span className="text-gray-900 font-medium">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between font-bold text-lg pt-4 border-t border-gray-100">
              <span>Total</span>
              <span className="text-orange-600">Rs. {total.toLocaleString()}</span>
            </div>
          </div>
          
          {/* Status */}
          <div className="bg-orange-50 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-orange-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-bold text-orange-700">Preparing your order</p>
                <p className="text-sm text-orange-600">Estimated time: 15-20 minutes</p>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => navigate(`/dinedex/customer/menu?table=${tableId}&tableNo=${tableNumber}`)}
            className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold shadow-xl shadow-orange-500/30 active:scale-[0.98] transition-transform touch-manipulation"
          >
            Order More Items
          </button>
        </div>
        
        <style>{`
          @keyframes bounce-once {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
          .animate-bounce-once {
            animation: bounce-once 0.5s ease;
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-gray-50 pb-6 overflow-x-hidden">
      {/* Header - Compact sticky */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-100 shadow-sm safe-area-top">
        <div className="px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-11 h-11 bg-gray-100 rounded-full flex items-center justify-center active:bg-gray-200 transition-colors touch-manipulation"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
            {tableNumber !== 'N/A' && (
              <p className="text-xs text-orange-600 font-semibold">Table {tableNumber}</p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-5 space-y-5">
        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Order Summary</h2>
          </div>
          <div className="p-4 space-y-3">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 bg-orange-100 text-orange-600 rounded-lg text-sm font-bold flex items-center justify-center">
                      {item.quantity}
                    </span>
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </div>
                  {item.notes && (
                    <p className="text-xs text-gray-500 ml-9 mt-0.5">Note: {item.notes}</p>
                  )}
                </div>
                <span className="font-semibold text-gray-900">Rs. {(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          
          {/* Totals */}
          <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">Rs. {Math.round(total / 1.23).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Service Charge (10%)</span>
              <span className="text-gray-900">Rs. {Math.round(total / 1.23 * 0.1).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">VAT (13%)</span>
              <span className="text-gray-900">Rs. {Math.round(total / 1.23 * 0.13).toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
              <span className="text-gray-900">Total</span>
              <span className="text-orange-600">Rs. {total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Customer Details */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Your Details</h2>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3.5 bg-gray-50 text-gray-900 placeholder:text-gray-400 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 focus:bg-white transition-all text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone (Optional)</label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full px-4 py-3.5 bg-gray-50 text-gray-900 placeholder:text-gray-400 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 focus:bg-white transition-all text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Special Requests (Optional)</label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Any allergies or special requests?"
                rows={3}
                className="w-full px-4 py-3.5 bg-gray-50 text-gray-900 placeholder:text-gray-400 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 focus:bg-white transition-all resize-none text-base"
              />
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl border border-orange-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
              <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Pay at Counter</p>
              <p className="text-sm text-gray-600">You'll pay when you receive your order</p>
            </div>
          </div>
        </div>

        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl py-4 font-bold shadow-xl shadow-orange-500/30 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 touch-manipulation safe-area-bottom"
        >
          {isSubmitting ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Placing Order...
            </>
          ) : (
            <>Confirm Order - Rs. {total.toLocaleString()}</>
          )}
        </button>
      </div>
    </div>
  )
}

export default CustomerCheckout
