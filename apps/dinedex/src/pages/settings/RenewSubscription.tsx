import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton } from '@/components/ui'
import { useToast } from '@/contexts/ToastContext'
import { useSubscription } from '@/hooks/api/useSubscription'
import { supabase } from '@/lib/supabase'

const RenewSubscription = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { paymentQRCodes, isLoading, submitPayment, currentSubscription, availablePlans } = useSubscription()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'esewa'>('esewa')
  const [transactionId, setTransactionId] = useState('')
  const [paymentProof, setPaymentProof] = useState('')
  const [paymentProofPreview, setPaymentProofPreview] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null)

  // Get the selected plan details
  const selectedPlan = availablePlans.find(p => p.id === selectedPlanId) || availablePlans[0]

  useEffect(() => {
    // Default to current plan or first available
    if (!selectedPlanId && availablePlans.length > 0) {
      setSelectedPlanId(currentSubscription?.plan_id || availablePlans[0]?.id)
    }
  }, [availablePlans, currentSubscription, selectedPlanId])

  const subscriptionDetails = {
    plan: selectedPlan?.display_name || 'DineDex Premium',
    duration: 'Bi-Monthly Subscription (2 months)',
    subtotal: Math.round((selectedPlan?.price_bimonthly || 0) / 1.13),
    tax: Math.round((selectedPlan?.price_bimonthly || 0) - (selectedPlan?.price_bimonthly || 0) / 1.13),
    total: selectedPlan?.price_bimonthly || 0
  }

  const features = [
    `Up to ${selectedPlan?.max_staff_per_restaurant === -1 ? 'Unlimited' : selectedPlan?.max_staff_per_restaurant} Staff Members`,
    `Up to ${selectedPlan?.max_tables === -1 ? 'Unlimited' : selectedPlan?.max_tables} Tables`,
    `Up to ${selectedPlan?.max_menu_items === -1 ? 'Unlimited' : selectedPlan?.max_menu_items} Menu Items`,
    `${selectedPlan?.trial_days || 14} days free trial`,
    selectedPlan?.dine_link_access ? 'DineLink access included' : 'No DineLink access',
    `${selectedPlan?.insights_level === 'limited' ? 'Limited' : 'Full'} Analytics & Insights`,
    `Data retained for ${selectedPlan?.data_retention_days === -1 ? 'Unlimited' : selectedPlan?.data_retention_days} days`
  ]

  // Check if we have any QR codes available
  const hasEsewaQR = !!paymentQRCodes?.esewa_qr_url
  const hasBankQR = !!paymentQRCodes?.bank_qr_url

  // Handle file upload for payment proof
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Invalid File', 'Please upload an image file (JPG, PNG, etc.)')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File Too Large', 'Please upload an image smaller than 5MB')
      return
    }

    setIsUploading(true)
    try {
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPaymentProofPreview(reader.result as string)
      }
      reader.readAsDataURL(file)

      // Upload to Supabase storage
      const fileExt = file.name.split('.').pop()
      const fileName = `payment_proof_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`

      const { data, error } = await supabase.storage
        .from('public-assets')
        .upload(`payment-proofs/${fileName}`, file, {
          cacheControl: '3600',
          upsert: true
        })

      if (error) {
        console.error('Upload error:', error)
        // Fallback: Use data URL if storage upload fails
        const dataUrlReader = new FileReader()
        dataUrlReader.onloadend = () => {
          setPaymentProof(dataUrlReader.result as string)
          toast.info('Image Saved Locally', 'Image will be stored with your payment submission')
        }
        dataUrlReader.readAsDataURL(file)
        return
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('public-assets')
        .getPublicUrl(`payment-proofs/${fileName}`)

      setPaymentProof(publicUrl)
      toast.success('Image Uploaded', 'Payment screenshot uploaded successfully')
    } catch (err) {
      console.error('Upload error:', err)
      toast.error('Upload Failed', 'Failed to upload image. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const removePaymentProof = () => {
    setPaymentProof('')
    setPaymentProofPreview('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handlePayment = async () => {
    // Validate for manual payment methods
    if (paymentMethod === 'esewa' || paymentMethod === 'bank') {
      if (!transactionId.trim()) {
        toast.error('Transaction ID Required', 'Please enter the transaction/reference ID from your payment.')
        return
      }
    }

    if (!selectedPlanId) {
      toast.error('Plan Required', 'Please select a subscription plan.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await submitPayment(
        selectedPlanId,
        'bimonthly', // Use bimonthly billing (2 months) as default
        paymentMethod,
        paymentProof || '',
        transactionId.trim()
      )

      if (result.success) {
        toast.success('Payment Submitted!', 'Your payment has been submitted for verification. We will activate your subscription once verified.')
        navigate('/settings/billing-subscription')
      } else {
        toast.error('Submission Failed', 'Failed to submit payment. Please try again.')
      }
    } catch (error) {
      toast.error('Error', 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto">
        {/* Header */}
        <PageHeader
          title="Renew Subscription"
          subtitle="Complete your payment to renew your subscription"
          backLink="/settings/billing-subscription"
        />

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Payment Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-blue-900 mb-1">Secure Payment</h3>
                <p className="text-sm text-blue-800">
                  Your payment information is encrypted and secure. We do not store your card details.
                </p>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                Select Payment Method
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { id: 'esewa', icon: <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center text-white font-bold text-xs">e</div>, name: 'eSewa', subtitle: 'Digital wallet' },
                  { id: 'bank', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>, name: 'Bank Transfer', subtitle: 'Direct bank transfer' },
                ].map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id as typeof paymentMethod)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${paymentMethod === method.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-gray-700">{method.icon}</div>
                      <div>
                        <div className="font-bold text-gray-900">{method.name}</div>
                        <div className="text-xs text-gray-500">{method.subtitle}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Bank Transfer Instructions */}
              {paymentMethod === 'bank' && (
                <div className="pt-4 border-t border-gray-200 space-y-4">
                  {/* QR Code Display */}
                  {hasBankQR ? (
                    <div className="bg-gray-50 rounded-xl p-5 text-center">
                      <p className="text-sm font-bold text-gray-900 mb-3">Scan QR Code to Pay</p>
                      <div className="inline-block p-3 bg-white rounded-xl shadow-sm border border-gray-200">
                        <img
                          src={paymentQRCodes?.bank_qr_url || ''}
                          alt="Bank QR Code"
                          className="w-48 h-48 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect fill="%23f3f4f6" width="200" height="200"/><text fill="%239ca3af" font-size="14" x="50%" y="50%" text-anchor="middle">QR Not Available</text></svg>'
                          }}
                        />
                      </div>
                      {paymentQRCodes?.bank_name && (
                        <div className="mt-3 text-sm text-gray-600">
                          <p><strong>Bank:</strong> {paymentQRCodes.bank_name}</p>
                          {paymentQRCodes.bank_account_name && <p><strong>Account:</strong> {paymentQRCodes.bank_account_name}</p>}
                          {paymentQRCodes.bank_account_number && <p><strong>A/C No:</strong> {paymentQRCodes.bank_account_number}</p>}
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-3">
                        After payment, enter the transaction details below
                      </p>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-xl p-5 space-y-2">
                      <p className="text-sm font-bold text-gray-900">Bank Transfer Details:</p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>Bank: Nepal Bank Limited</p>
                        <p>Account Name: DineDex Pvt. Ltd.</p>
                        <p>Account Number: 01234567890</p>
                        <p>Branch: Kathmandu</p>
                      </div>
                    </div>
                  )}

                  {/* Transaction Details */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Transaction/Reference ID <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter your bank transaction ID"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Screenshot (Optional)
                      </label>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      {paymentProofPreview || paymentProof ? (
                        <div className="relative inline-block">
                          <img
                            src={paymentProofPreview || paymentProof}
                            alt="Payment Proof"
                            className="w-full max-w-xs h-48 object-contain rounded-xl border border-gray-200 bg-gray-50"
                          />
                          <button
                            type="button"
                            onClick={removePaymentProof}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="w-full p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-orange-400 hover:bg-orange-50 transition-all flex flex-col items-center gap-2 disabled:opacity-50"
                        >
                          {isUploading ? (
                            <>
                              <svg className="w-8 h-8 text-orange-500 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span className="text-sm text-gray-600">Uploading...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="text-sm text-gray-600">Click to upload payment screenshot</span>
                              <span className="text-xs text-gray-400">JPG, PNG up to 5MB</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <p className="text-xs text-orange-700">
                      <strong>Note:</strong> Your subscription will be activated within 24 hours after payment verification.
                    </p>
                  </div>
                </div>
              )}

              {/* Digital Wallet Instructions */}
              {paymentMethod === 'esewa' && (
                <div className="pt-4 border-t border-gray-200 space-y-4">
                  {/* QR Code Display */}
                  {hasEsewaQR ? (
                    <div className="bg-green-50 rounded-xl p-5 text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <span className="text-2xl font-bold text-green-600">e</span>
                      </div>
                      <p className="text-sm font-bold text-gray-900 mb-3">Scan with eSewa App</p>
                      <div className="inline-block p-3 bg-white rounded-xl shadow-sm border border-green-200">
                        <img
                          src={paymentQRCodes?.esewa_qr_url || ''}
                          alt="eSewa QR Code"
                          className="w-48 h-48 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect fill="%23dcfce7" width="200" height="200"/><text fill="%2316a34a" font-size="14" x="50%" y="50%" text-anchor="middle">QR Not Available</text></svg>'
                          }}
                        />
                      </div>
                      {paymentQRCodes?.esewa_name && (
                        <p className="text-sm text-gray-600 mt-2">
                          <strong>eSewa Name:</strong> {paymentQRCodes.esewa_name}
                        </p>
                      )}
                      {paymentQRCodes?.esewa_id && (
                        <p className="text-sm text-gray-600">
                          <strong>eSewa ID:</strong> {paymentQRCodes.esewa_id}
                        </p>
                      )}
                      <p className="text-sm text-gray-600 mt-3">
                        Amount: <span className="font-bold text-green-600">₨ {subscriptionDetails.total.toLocaleString()}</span>
                      </p>
                    </div>
                  ) : (
                    <div className="bg-green-50 rounded-xl p-5 text-center">
                      <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <span className="text-3xl font-bold text-green-600">e</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        eSewa QR code not available. Please contact support or use Bank Transfer.
                      </p>
                    </div>
                  )}

                  {/* Transaction Details */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        eSewa Transaction ID <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter your eSewa transaction ID"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-400 transition-all"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Find this in your eSewa app under Recent Transactions
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Screenshot (Optional)
                      </label>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      {paymentProofPreview || paymentProof ? (
                        <div className="relative inline-block">
                          <img
                            src={paymentProofPreview || paymentProof}
                            alt="Payment Proof"
                            className="w-full max-w-xs h-48 object-contain rounded-xl border border-green-200 bg-green-50"
                          />
                          <button
                            type="button"
                            onClick={removePaymentProof}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="w-full p-6 border-2 border-dashed border-green-300 rounded-xl hover:border-green-400 hover:bg-green-50 transition-all flex flex-col items-center gap-2 disabled:opacity-50"
                        >
                          {isUploading ? (
                            <>
                              <svg className="w-8 h-8 text-green-500 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span className="text-sm text-gray-600">Uploading...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="text-sm text-gray-600">Click to upload payment screenshot</span>
                              <span className="text-xs text-gray-400">JPG, PNG up to 5MB</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-xs text-green-700">
                      <strong>Note:</strong> Your subscription will be activated within 24 hours after payment verification.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Purchase Summary */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:sticky lg:top-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Purchase Summary</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                <div>
                  <div className="text-xl font-bold text-gray-900">{subscriptionDetails.plan}</div>
                  <div className="text-sm text-gray-600">{subscriptionDetails.duration}</div>
                  <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600 mt-2">
                    ₨ {subscriptionDetails.total.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">₨ {subscriptionDetails.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (13%)</span>
                  <span className="font-semibold text-gray-900">₨ {subscriptionDetails.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-lg pt-3 border-t border-gray-200">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                    ₨ {subscriptionDetails.total.toLocaleString()}
                  </span>
                </div>
              </div>

              <ActionButton
                variant="primary"
                size="lg"
                fullWidth
                onClick={handlePayment}
                disabled={isSubmitting || isUploading || !transactionId.trim()}
                icon={isSubmitting ? (
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                )}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Payment'}
              </ActionButton>

              {/* Payment method specific message */}
              {(paymentMethod === 'esewa' || paymentMethod === 'bank') && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Your payment will be verified manually within 24 hours
                </p>
              )}

              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-bold text-gray-900">What's included:</h3>
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Support */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white">
              <h3 className="font-bold mb-3">Need Help?</h3>
              <p className="text-sm text-blue-100 mb-4">
                Contact us if you have any questions about subscription.
              </p>
              <div className="space-y-2">
                <a href="tel:+9779802853939" className="flex items-center gap-2 text-sm font-medium hover:underline">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  +977-9802853939
                </a>
                <a href="mailto:hello@DineDex.com" className="flex items-center gap-2 text-sm font-medium hover:underline">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  hello@DineDex.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RenewSubscription
