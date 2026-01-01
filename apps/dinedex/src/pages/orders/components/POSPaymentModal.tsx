/**
 * POS Payment Modal Component
 * Full-featured payment checkout with invoice preview
 */

import { XIcon, CheckIcon } from './POSIcons'
import { Loader, Switch, Badge, Button, FormField } from '@/components/ui'
import type { OrderWithItems, CheckoutTotals, PaymentMethod } from './POSTypes'
import type { Restaurant, OrderItem } from '@/lib/database.types'

interface POSPaymentModalProps {
  show: boolean
  onClose: () => void
  selectedOrder: OrderWithItems
  currentRestaurant: Restaurant | null
  paymentMethod: PaymentMethod
  setPaymentMethod: (method: PaymentMethod) => void
  tenderAmount: string
  setTenderAmount: (amount: string) => void
  checkoutDiscountPercent: number
  setCheckoutDiscountPercent: (percent: number) => void
  checkoutDiscountAmount: number
  setCheckoutDiscountAmount: (amount: number) => void
  checkoutTotals: CheckoutTotals
  invoiceRemarks: string
  setInvoiceRemarks: (remarks: string) => void
  paymentLoading: boolean
  handleProcessPayment: () => void
  handlePreviewBill: () => void
  markOrderCompleted: boolean
  setMarkOrderCompleted: (value: boolean) => void
  completionError?: string | null
  paymentStatus?: 'unpaid' | 'partial' | 'paid' | null
}

export const POSPaymentModal = ({
  show,
  onClose,
  selectedOrder,
  currentRestaurant,
  paymentMethod,
  setPaymentMethod,
  tenderAmount,
  setTenderAmount,
  checkoutDiscountPercent,
  setCheckoutDiscountPercent,
  checkoutDiscountAmount,
  setCheckoutDiscountAmount,
  checkoutTotals,
  invoiceRemarks,
  setInvoiceRemarks,
  paymentLoading,
  handleProcessPayment,
  handlePreviewBill,
  markOrderCompleted,
  setMarkOrderCompleted,
  completionError,
  paymentStatus,
}: POSPaymentModalProps) => {
  if (!show || !selectedOrder) return null

  // Check if order can be marked as completed (for dine-in, items must be served)
  const isDineIn = selectedOrder.order_type === 'dine_in'
  const hasUnservedItems = selectedOrder.order_items?.some(
    (item: any) => item.serve_status !== 'SERVED' && item.status !== 'cancelled'
  ) || false
  const canMarkComplete = !isDineIn || !hasUnservedItems

  return (
    <>
      {/* Mobile: Backdrop */}
      <div 
        className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      
      {/* Desktop: Centered Modal */}
      <div className="hidden md:flex fixed inset-0 bg-black/60 backdrop-blur-sm items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
          {/* Modal Header - Clean Design */}
          <div className="p-4 md:p-5 bg-white border-b border-gray-200 flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg md:text-xl font-bold text-gray-900">Checkout</h2>
              <p className="text-gray-600 text-xs md:text-sm mt-1 truncate">
                {selectedOrder.table?.table_number 
                  ? `${selectedOrder.table.table_number}` 
                  : selectedOrder.order_type === 'takeaway' ? 'Takeaway' : 'Delivery'} • {selectedOrder.order_number}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handlePreviewBill}
                className="hidden lg:flex px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-gray-700 items-center gap-2 transition-all"
                title="Preview Bill"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Preview
              </button>
              <button 
                onClick={onClose} 
                className="w-9 h-9 md:w-10 md:h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all"
              >
                <XIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-700" />
              </button>
            </div>
          </div>
        
          <div className="grid lg:grid-cols-2 gap-6 p-6 overflow-y-auto max-h-[calc(95vh-180px)]">
            {/* Left Section - Payment */}
            <div className="space-y-4 md:space-y-5">
              {/* Error Banner - Payment succeeded but completion failed */}
              {completionError && (
                <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Badge variant="warning" className="flex-shrink-0">
                      Warning
                    </Badge>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-orange-800 mb-1">
                        Payment Processed Successfully
                      </p>
                      <p className="text-sm text-orange-700">
                        {completionError}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Status Badge */}
              {paymentStatus && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Payment Status:</span>
                  <Badge 
                    variant={paymentStatus === 'paid' ? 'success' : paymentStatus === 'partial' ? 'warning' : 'info'}
                  >
                    {paymentStatus === 'paid' ? 'Paid' : paymentStatus === 'partial' ? 'Partial' : 'Unpaid'}
                  </Badge>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="bg-gray-50 rounded-xl p-3 md:p-4 space-y-2 md:space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 font-medium">Item Total</span>
                  <span className="font-semibold text-gray-900">Rs. {Number(selectedOrder.subtotal).toLocaleString()}</span>
                </div>
                
                {/* Discount */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 font-medium">Discount</span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-orange-500 transition-colors">
                      <input
                        type="number"
                        value={checkoutDiscountPercent}
                        onChange={(e) => {
                          const percent = parseFloat(e.target.value) || 0
                          setCheckoutDiscountPercent(percent)
                          const originalSubtotal = Number(selectedOrder.subtotal)
                          setCheckoutDiscountAmount(Math.round((originalSubtotal * percent) / 100))
                        }}
                        className="w-12 px-2 py-1.5 text-center text-sm outline-none text-gray-900 bg-white font-medium"
                        placeholder="0"
                      />
                      <span className="px-2 bg-gray-50 text-gray-600 text-sm font-medium border-l border-gray-200">%</span>
                    </div>
                    <span className="text-gray-500 font-medium">=</span>
                    <input
                      type="number"
                      value={checkoutDiscountAmount}
                      onChange={(e) => {
                        const amount = parseFloat(e.target.value) || 0
                        setCheckoutDiscountAmount(amount)
                        const originalSubtotal = Number(selectedOrder.subtotal)
                        setCheckoutDiscountPercent(originalSubtotal > 0 ? Math.round((amount / originalSubtotal) * 100) : 0)
                      }}
                      className="w-20 px-3 py-1.5 border-2 border-gray-200 rounded-xl text-center text-sm outline-none text-gray-900 bg-white font-medium focus:border-orange-500 focus:ring-0 transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="flex justify-between text-sm pt-2 border-t border-gray-300">
                  <span className="text-gray-700 font-medium">Subtotal</span>
                  <span className="font-semibold text-gray-900">Rs. {checkoutTotals.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 font-medium">Tax (13% VAT)</span>
                  <span className="font-semibold text-gray-900">Rs. {checkoutTotals.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
                  <span className="text-gray-900">Total</span>
                  <span className="text-gray-900">Rs. {checkoutTotals.total.toLocaleString()}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2 md:mb-3">Payment Method</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(['cash', 'card', 'qr', 'wallet'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      onClick={() => {
                        setPaymentMethod(method)
                        if (method !== 'cash') setTenderAmount('')
                      }}
                      className={`py-3 rounded-full font-semibold transition-all duration-200 ${
                        paymentMethod === method
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30'
                          : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50'
                      }`}
                    >
                      {method === 'cash' ? 'Cash' : method === 'card' ? 'Card' : method === 'qr' ? 'QR' : 'Wallet'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cash Payment Fields */}
              {paymentMethod === 'cash' && (
                <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Tender Amount
                  </label>
                  <input
                    type="number"
                    value={tenderAmount}
                    onChange={(e) => setTenderAmount(e.target.value)}
                    placeholder="Enter amount received"
                    min={checkoutTotals.total}
                    step="0.01"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors text-gray-900 bg-white font-medium placeholder:text-gray-400"
                  />
                  {tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total && (
                    <div className="mt-2 text-sm text-green-700 font-semibold">
                      Change: Rs. {(parseFloat(tenderAmount) - checkoutTotals.total).toLocaleString()}
                    </div>
                  )}
                </div>
              )}

              {/* Mark Order Complete Switch */}
              <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                <FormField
                  label="Order Completion"
                  helperText={!canMarkComplete && isDineIn 
                    ? "Cannot mark as complete: Some items are not yet served" 
                    : markOrderCompleted 
                      ? "Order will be marked as completed after payment" 
                      : "Order will remain active after payment"}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Mark order as completed
                    </span>
                    <Switch
                      checked={markOrderCompleted}
                      onChange={setMarkOrderCompleted}
                      disabled={!canMarkComplete || paymentLoading}
                      size="md"
                    />
                  </div>
                </FormField>
                {!canMarkComplete && isDineIn && (
                  <div className="mt-2">
                    <Badge variant="warning" size="sm">
                      Items must be served before completion
                    </Badge>
                  </div>
                )}
              </div>

              {/* Invoice Remarks */}
              <div className="bg-gray-50 rounded-xl p-3 md:p-4">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Invoice Remarks (Optional)
                </label>
                <textarea
                  value={invoiceRemarks}
                  onChange={(e) => setInvoiceRemarks(e.target.value)}
                  placeholder="Add remarks for invoice..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors resize-none text-gray-900 bg-white placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Right Section - Invoice Preview */}
            <div className="bg-gray-50 rounded-xl p-3 md:p-6">
              <div className="bg-white rounded-xl p-3 md:p-6 shadow-sm border border-gray-100">
                {/* Restaurant Header */}
                <div className="text-center mb-6 pb-6 border-b-2 border-dashed border-gray-300">
                  <h3 className="text-2xl font-bold text-gray-900">{currentRestaurant?.name || 'Restaurant'}</h3>
                  <p className="text-sm text-gray-700 mt-1 font-medium">{currentRestaurant?.address || 'Address'}</p>
                  <p className="text-sm text-gray-700 font-medium">{currentRestaurant?.phone || 'Phone'}</p>
                </div>

                {/* Invoice Title */}
                <div className="text-center mb-6">
                  <h4 className="text-lg font-bold text-gray-900 px-4 py-2 bg-gray-200 rounded-lg inline-block">
                    TAX INVOICE
                  </h4>
                </div>

                {/* Invoice Details */}
                <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                  <div>
                    <span className="text-gray-700 font-medium">Invoice No:</span>
                    <span className="ml-2 font-bold text-gray-900">{selectedOrder.order_number || `INV-${selectedOrder.id.slice(0, 8).toUpperCase()}`}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-700 font-medium">Date:</span>
                    <span className="ml-2 font-bold text-gray-900">{new Date(selectedOrder.created_at).toLocaleDateString()}</span>
                  </div>
                  {selectedOrder.table && (
                    <div>
                      <span className="text-gray-700 font-medium">Table:</span>
                      <span className="ml-2 font-bold text-gray-900">{selectedOrder.table.table_number}</span>
                    </div>
                  )}
                  <div className="text-right">
                    <span className="text-gray-700 font-medium">Type:</span>
                    <span className="ml-2 font-bold text-gray-900 capitalize">{selectedOrder.order_type?.replace('_', ' ') || 'Dine In'}</span>
                  </div>
                </div>

                {/* Items Table */}
                <table className="w-full mb-6 text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-2 font-bold text-gray-900">Item</th>
                      <th className="text-center py-2 font-bold text-gray-900">Qty</th>
                      <th className="text-right py-2 font-bold text-gray-900">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.order_items?.map((item: OrderItem, idx: number) => (
                      <tr key={idx} className="border-b border-gray-200">
                        <td className="py-2 text-gray-900 font-medium">{item.item_name}</td>
                        <td className="py-2 text-center text-gray-900 font-semibold">{item.quantity}</td>
                        <td className="py-2 text-right font-bold text-gray-900">Rs. {Number(item.total_price).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals */}
                <div className="space-y-2 mb-6 text-sm border-t-2 border-dashed border-gray-300 pt-4">
                  <div className="flex justify-between">
                    <span className="text-gray-700 font-medium">Subtotal</span>
                    <span className="font-bold text-gray-900">Rs. {checkoutTotals.subtotal.toLocaleString()}</span>
                  </div>
                  {checkoutTotals.discount > 0 && (
                    <div className="flex justify-between text-green-700">
                      <span className="font-medium">Discount{checkoutDiscountPercent ? ` (${checkoutDiscountPercent}%)` : ''}</span>
                      <span className="font-bold">-Rs. {checkoutTotals.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-700 font-medium">VAT (13%)</span>
                    <span className="font-bold text-gray-900">Rs. {checkoutTotals.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
                    <span className="text-gray-900">Total</span>
                    <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {checkoutTotals.total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="bg-gray-50 rounded-lg p-3 mb-6 text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-700 font-medium">Payment:</span>
                    <span className="font-bold text-gray-900 capitalize">{paymentMethod} (Paid)</span>
                  </div>
                  {paymentMethod === 'cash' && tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total && (
                    <>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-700 font-medium">Tender:</span>
                        <span className="font-bold text-gray-900">Rs. {parseFloat(tenderAmount).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-700 font-medium">Change:</span>
                        <span className="font-bold text-green-700">Rs. {(parseFloat(tenderAmount) - checkoutTotals.total).toLocaleString()}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between mt-2 pt-2 border-t border-gray-300">
                    <span className="text-gray-700 font-medium">Served by:</span>
                    <span className="font-bold text-gray-900">{selectedOrder.staff?.display_name || 'Staff'}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center text-sm">
                  <p className="font-bold text-gray-900 mb-1">Thank You!</p>
                  <p className="text-gray-700">Please visit again</p>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-4 md:p-5 border-t border-gray-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 md:gap-0 bg-white">
            <div className="text-base md:text-lg font-bold text-gray-900">
              Total: <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {checkoutTotals.total.toLocaleString()}</span>
            </div>
            <div className="flex flex-col md:flex-row gap-2 md:gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                fullWidth
                className="md:w-auto"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleProcessPayment}
                disabled={paymentLoading || (paymentMethod === 'cash' && (!tenderAmount || parseFloat(tenderAmount) < checkoutTotals.total))}
                fullWidth
                className="md:w-auto"
                icon={paymentLoading ? undefined : <CheckIcon className="w-4 h-4 md:w-5 md:h-5" />}
              >
                {paymentLoading ? (
                  <>
                    <Loader size="sm" color="white" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  'Confirm Payment'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile: Bottom Sheet Style */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 max-h-[90vh] flex flex-col shadow-2xl">
        {/* Mobile Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-gray-900">Checkout</h2>
            <p className="text-gray-600 text-xs mt-1 truncate">
              {selectedOrder.table?.table_number 
                ? `${selectedOrder.table.table_number}` 
                : selectedOrder.order_type === 'takeaway' ? 'Takeaway' : 'Delivery'} • {selectedOrder.order_number}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all flex-shrink-0"
          >
            <XIcon className="w-4 h-4 text-gray-700" />
          </button>
        </div>
        
        {/* Mobile Content - Scrollable */}
        <div className="flex-1 overflow-y-auto">
          {/* Payment Section */}
          <div className="p-4 space-y-4">
            {/* Error Banner - Payment succeeded but completion failed */}
            {completionError && (
              <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <Badge variant="warning" className="flex-shrink-0">
                    Warning
                  </Badge>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-orange-800 mb-1">
                      Payment Processed Successfully
                    </p>
                    <p className="text-sm text-orange-700">
                      {completionError}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Status Badge */}
            {paymentStatus && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Payment Status:</span>
                <Badge 
                  variant={paymentStatus === 'paid' ? 'success' : paymentStatus === 'partial' ? 'warning' : 'info'}
                >
                  {paymentStatus === 'paid' ? 'Paid' : paymentStatus === 'partial' ? 'Partial' : 'Unpaid'}
                </Badge>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="bg-gray-50 rounded-xl p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700 font-medium">Item Total</span>
                <span className="font-semibold text-gray-900">Rs. {Number(selectedOrder.subtotal).toLocaleString()}</span>
              </div>
              
              {/* Discount */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 font-medium">Discount</span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-white border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-orange-500 transition-colors">
                    <input
                      type="number"
                      value={checkoutDiscountPercent}
                      onChange={(e) => {
                        const percent = parseFloat(e.target.value) || 0
                        setCheckoutDiscountPercent(percent)
                        const originalSubtotal = Number(selectedOrder.subtotal)
                        setCheckoutDiscountAmount(Math.round((originalSubtotal * percent) / 100))
                      }}
                      className="w-12 px-2 py-1.5 text-center text-sm outline-none text-gray-900 bg-white font-medium"
                      placeholder="0"
                    />
                    <span className="px-2 bg-gray-50 text-gray-600 text-sm font-medium border-l border-gray-200">%</span>
                  </div>
                  <span className="text-gray-500 font-medium">=</span>
                  <input
                    type="number"
                    value={checkoutDiscountAmount}
                    onChange={(e) => {
                      const amount = parseFloat(e.target.value) || 0
                      setCheckoutDiscountAmount(amount)
                      const originalSubtotal = Number(selectedOrder.subtotal)
                      setCheckoutDiscountPercent(originalSubtotal > 0 ? Math.round((amount / originalSubtotal) * 100) : 0)
                    }}
                    className="w-20 px-3 py-1.5 border-2 border-gray-200 rounded-xl text-center text-sm outline-none text-gray-900 bg-white font-medium focus:border-orange-500 focus:ring-0 transition-colors"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex justify-between text-sm pt-2 border-t border-gray-300">
                <span className="text-gray-700 font-medium">Subtotal</span>
                <span className="font-semibold text-gray-900">Rs. {checkoutTotals.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700 font-medium">Tax (13% VAT)</span>
                <span className="font-semibold text-gray-900">Rs. {checkoutTotals.tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t-2 border-gray-300">
                <span className="text-gray-900">Total</span>
                <span className="text-gray-900">Rs. {checkoutTotals.total.toLocaleString()}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-gray-50 rounded-xl p-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Payment Method</h3>
              <div className="grid grid-cols-2 gap-2">
                {(['cash', 'card', 'qr', 'wallet'] as PaymentMethod[]).map((method) => (
                  <button
                    key={method}
                    onClick={() => {
                      setPaymentMethod(method)
                      if (method !== 'cash') setTenderAmount('')
                    }}
                    className={`py-2.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                      paymentMethod === method
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30'
                        : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50'
                    }`}
                  >
                    {method === 'cash' ? 'Cash' : method === 'card' ? 'Card' : method === 'qr' ? 'QR' : 'Wallet'}
                  </button>
                ))}
              </div>
            </div>

            {/* Cash Payment Fields */}
            {paymentMethod === 'cash' && (
              <div className="bg-gray-50 rounded-xl p-3">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Tender Amount
                </label>
                <input
                  type="number"
                  value={tenderAmount}
                  onChange={(e) => setTenderAmount(e.target.value)}
                  placeholder="Enter amount received"
                  min={checkoutTotals.total}
                  step="0.01"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors text-gray-900 bg-white font-medium placeholder:text-gray-400"
                />
                {tenderAmount && parseFloat(tenderAmount) >= checkoutTotals.total && (
                  <div className="mt-2 text-sm text-green-700 font-semibold">
                    Change: Rs. {(parseFloat(tenderAmount) - checkoutTotals.total).toLocaleString()}
                  </div>
                )}
              </div>
            )}

            {/* Mark Order Complete Switch */}
            <div className="bg-gray-50 rounded-xl p-3">
              <FormField
                label="Order Completion"
                helperText={!canMarkComplete && isDineIn 
                  ? "Cannot mark as complete: Some items are not yet served" 
                  : markOrderCompleted 
                    ? "Order will be marked as completed after payment" 
                    : "Order will remain active after payment"}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Mark order as completed
                  </span>
                  <Switch
                    checked={markOrderCompleted}
                    onChange={setMarkOrderCompleted}
                    disabled={!canMarkComplete || paymentLoading}
                    size="md"
                  />
                </div>
              </FormField>
              {!canMarkComplete && isDineIn && (
                <div className="mt-2">
                  <Badge variant="warning" size="sm">
                    Items must be served before completion
                  </Badge>
                </div>
              )}
            </div>

            {/* Invoice Remarks */}
            <div className="bg-gray-50 rounded-xl p-3">
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Invoice Remarks (Optional)
              </label>
              <textarea
                value={invoiceRemarks}
                onChange={(e) => setInvoiceRemarks(e.target.value)}
                placeholder="Add remarks for invoice..."
                rows={2}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-0 outline-none transition-colors resize-none text-gray-900 bg-white placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>
        
        {/* Mobile Footer */}
        <div className="p-4 border-t border-gray-200 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-gray-900">Total:</span>
            <span className="text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Rs. {checkoutTotals.total.toLocaleString()}</span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleProcessPayment}
              disabled={paymentLoading || (paymentMethod === 'cash' && (!tenderAmount || parseFloat(tenderAmount) < checkoutTotals.total))}
              fullWidth
              icon={paymentLoading ? undefined : <CheckIcon className="w-4 h-4" />}
            >
              {paymentLoading ? (
                <>
                  <Loader size="sm" color="white" className="mr-2" />
                  Processing...
                </>
              ) : (
                'Confirm'
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

export default POSPaymentModal
