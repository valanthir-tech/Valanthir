import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState, useMemo, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useSubscriptions } from '@/hooks/api/useSuperAdminDashboard'
import { Loader2, RefreshCw, AlertCircle, X, Check, Eye, QrCode, Upload, Save } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface PaymentSettings {
  esewa: {
    qr_url: string
    esewa_id: string
    name: string
  }
  bank: {
    qr_url: string
    bank_name: string
    account_number: string
    account_name: string
    branch: string
  }
}

const Subscriptions = () => {
  const { section } = useParams()
  const [selectedTab, setSelectedTab] = useState(section || 'all')
  const [searchTerm, setSearchTerm] = useState('')
  
  // MANUAL PAYMENT APPROVAL STATES - Remove when switching to auto-payment
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showPaymentProofModal, setShowPaymentProofModal] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null)
  const [showQRModal, setShowQRModal] = useState(false)
  const [qrType, setQrType] = useState<'esewa' | 'bank'>('esewa')
  const [rejectionReason, setRejectionReason] = useState('')
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    esewa: { qr_url: '', esewa_id: '', name: '' },
    bank: { qr_url: '', bank_name: '', account_number: '', account_name: '', branch: '' }
  })
  const esewaFileRef = useRef<HTMLInputElement>(null)
  const bankFileRef = useRef<HTMLInputElement>(null)
  // END MANUAL PAYMENT STATES

  // Fetch payment settings on mount
  useEffect(() => {
    fetchPaymentSettings()
  }, [])

  const fetchPaymentSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('key, value')
        .in('key', ['payment_esewa', 'payment_bank'])
      
      if (error) {
        console.error('Error fetching payment settings:', error)
        return
      }

      const settings: PaymentSettings = {
        esewa: { qr_url: '', esewa_id: '', name: '' },
        bank: { qr_url: '', bank_name: '', account_number: '', account_name: '', branch: '' }
      }

      data?.forEach(item => {
        if (item.key === 'payment_esewa' && item.value) {
          const esewaData = item.value as Record<string, unknown>
          settings.esewa = {
            qr_url: esewaData.qr_url as string || '',
            esewa_id: esewaData.id as string || '',
            name: esewaData.name as string || ''
          }
        } else if (item.key === 'payment_bank' && item.value) {
          const bankData = item.value as Record<string, unknown>
          settings.bank = {
            qr_url: bankData.qr_url as string || '',
            bank_name: bankData.name as string || '',
            account_number: bankData.account_number as string || '',
            account_name: bankData.account_name as string || '',
            branch: bankData.branch as string || ''
          }
        }
      })

      setPaymentSettings(settings)
    } catch (error) {
      console.error('Error fetching payment settings:', error)
    }
  }

  const handleReject = async () => {
    if (!selectedSubscription || !rejectionReason.trim()) return

    setIsRejecting(true)
    try {
      // Update subscription status to rejected
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: 'rejected',
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedSubscription.id)

      if (error) throw error

      setShowRejectModal(false)
      setRejectionReason('')
      setSelectedSubscription(null)
      // Refresh subscriptions list
    } catch (error) {
      console.error('Error rejecting payment:', error)
    } finally {
      setIsRejecting(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'esewa' | 'bank') => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      // Upload to Supabase storage
      const fileName = `payment-qr/${type}-${Date.now()}.${file.name.split('.').pop()}`
      const { data, error } = await supabase.storage
        .from('public-assets')
        .upload(fileName, file, { cacheControl: '3600', upsert: true })

      if (error) throw error

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('public-assets')
        .getPublicUrl(fileName)

      // Update local state
      if (type === 'esewa') {
        setPaymentSettings(prev => ({
          ...prev,
          esewa: { ...prev.esewa, qr_url: urlData.publicUrl }
        }))
      } else {
        setPaymentSettings(prev => ({
          ...prev,
          bank: { ...prev.bank, qr_url: urlData.publicUrl }
        }))
      }
    } catch (error) {
      console.error('Error uploading file:', error)
    }
  }

  const savePaymentSettings = async () => {
    setIsSavingSettings(true)
    try {
      // Save to platform_settings table
      const settingsToSave = [
        {
          key: 'payment_esewa',
          value: paymentSettings.esewa
        },
        {
          key: 'payment_bank',
          value: paymentSettings.bank
        }
      ]

      for (const setting of settingsToSave) {
        const { error } = await supabase
          .from('platform_settings')
          .upsert({
            key: setting.key,
            value: setting.value
          }, { onConflict: 'key' })

        if (error) throw error
      }

      setShowQRModal(false)
    } catch (error) {
      console.error('Error saving payment settings:', error)
    } finally {
      setIsSavingSettings(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SuperAdminSidebar />
      <div className="lg:ml-64">
        <div className="p-4 md:p-6 lg:p-8">
          {/* REJECT MODAL */}
          {showRejectModal && selectedSubscription && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl p-6 max-w-lg w-full">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Reject Payment</h2>
                  <button
                    onClick={() => { setShowRejectModal(false); setRejectionReason(''); }} 
                    className="p-2 hover:bg-gray-100 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="mb-6">
                  <p className="text-gray-600 mb-4">
                    Please provide a reason for rejecting the payment from <strong>{selectedSubscription.organization?.name}</strong>.
                  </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowRejectModal(false); setRejectionReason(''); }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isRejecting || !rejectionReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isRejecting && <Loader2 className="w-4 h-4 animate-spin" />}
                Reject Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT PROOF MODAL */}
      {showPaymentProofModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Payment Proof</h2>
              <button onClick={() => setShowPaymentProofModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mb-4">
              <div className="bg-gray-100 rounded-lg p-4 text-center min-h-[200px] flex items-center justify-center">
                {selectedSubscription.metadata?.payment_proof ? (
                  <img 
                    src={selectedSubscription.metadata.payment_proof} 
                    alt="Payment Proof" 
                    className="max-w-full max-h-[400px] object-contain rounded"
                  />
                ) : (
                  <p className="text-gray-500">No payment proof available</p>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Transaction ID:</span>
                  <div className="font-medium">{selectedSubscription.metadata?.transaction_id || 'N/A'}</div>
                </div>
                <div>
                  <span className="text-gray-500">Payment Date:</span>
                  <div className="font-medium">{selectedSubscription.metadata?.payment_date || 'N/A'}</div>
                </div>
                <div>
                  <span className="text-gray-500">Payment Method:</span>
                  <div className="font-medium">{selectedSubscription.metadata?.payment_method || 'N/A'}</div>
                </div>
                <div>
                  <span className="text-gray-500">Amount:</span>
                  <div className="font-medium">NPR {((selectedSubscription.plan?.price || 0) / 100).toLocaleString()}</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowPaymentProofModal(false)}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* QR CODE MANAGEMENT MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Manage Payment QR Codes</h2>
              <button onClick={() => setShowQRModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Tab Selector */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setQrType('esewa')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  qrType === 'esewa'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                eSewa
              </button>
              <button
                onClick={() => setQrType('bank')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  qrType === 'bank'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Bank Transfer
              </button>
            </div>

            {/* eSewa Settings */}
            {qrType === 'esewa' && (
              <div className="space-y-4">
                {/* QR Code Upload */}
                <div className="bg-gray-50 rounded-xl p-6 text-center">
                  <input
                    type="file"
                    ref={esewaFileRef}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'esewa')}
                    className="hidden"
                  />
                  <div className="w-48 h-48 mx-auto bg-white rounded-lg shadow-inner flex items-center justify-center mb-4 border-2 border-dashed border-gray-300 overflow-hidden">
                    {paymentSettings.esewa.qr_url ? (
                      <img src={paymentSettings.esewa.qr_url} alt="eSewa QR" className="w-full h-full object-contain" />
                    ) : (
                      <QrCode className="w-24 h-24 text-gray-300" />
                    )}
                  </div>
                  <button
                    onClick={() => esewaFileRef.current?.click()}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 mx-auto"
                  >
                    <Upload className="w-4 h-4" />
                    {paymentSettings.esewa.qr_url ? 'Change QR Code' : 'Upload QR Code'}
                  </button>
                </div>

                {/* eSewa Details */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">eSewa ID</label>
                    <input
                      type="text"
                      value={paymentSettings.esewa.esewa_id}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        esewa: { ...prev.esewa, esewa_id: e.target.value }
                      }))}
                      placeholder="9800000000"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
                    <input
                      type="text"
                      value={paymentSettings.esewa.name}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        esewa: { ...prev.esewa, name: e.target.value }
                      }))}
                      placeholder="Valanthir Pvt. Ltd."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bank Settings */}
            {qrType === 'bank' && (
              <div className="space-y-4">
                {/* QR Code Upload */}
                <div className="bg-gray-50 rounded-xl p-6 text-center">
                  <input
                    type="file"
                    ref={bankFileRef}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'bank')}
                    className="hidden"
                  />
                  <div className="w-48 h-48 mx-auto bg-white rounded-lg shadow-inner flex items-center justify-center mb-4 border-2 border-dashed border-gray-300 overflow-hidden">
                    {paymentSettings.bank.qr_url ? (
                      <img src={paymentSettings.bank.qr_url} alt="Bank QR" className="w-full h-full object-contain" />
                    ) : (
                      <QrCode className="w-24 h-24 text-gray-300" />
                    )}
                  </div>
                  <button
                    onClick={() => bankFileRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
                  >
                    <Upload className="w-4 h-4" />
                    {paymentSettings.bank.qr_url ? 'Change QR Code' : 'Upload QR Code'}
                  </button>
                </div>

                {/* Bank Details */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.bank_name}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, bank_name: e.target.value }
                      }))}
                      placeholder="Nepal Bank Limited"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.account_number}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, account_number: e.target.value }
                      }))}
                      placeholder="1234567890123456"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.account_name}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, account_name: e.target.value }
                      }))}
                      placeholder="Valanthir Pvt. Ltd."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                    <input
                      type="text"
                      value={paymentSettings.bank.branch}
                      onChange={(e) => setPaymentSettings(prev => ({
                        ...prev,
                        bank: { ...prev.bank, branch: e.target.value }
                      }))}
                      placeholder="Kathmandu"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowQRModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={savePaymentSettings}
                disabled={isSavingSettings}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSavingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Subscriptions

