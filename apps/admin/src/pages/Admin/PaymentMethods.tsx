import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import PaymentQRUpload from '@/components/PaymentQRUpload';
import { Save, AlertCircle, CheckCircle } from 'lucide-react';

interface PaymentMethod {
  id?: number;
  method: 'esewa' | 'bank';
  qr_code_url: string | null;
  account_name?: string;
  account_number?: string;
  bank_name?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export default function PaymentMethods() {
  const [esewaMethod, setEsewaMethod] = useState<PaymentMethod>({
    method: 'esewa',
    qr_code_url: null,
    is_active: true
  });
  
  const [bankMethod, setBankMethod] = useState<PaymentMethod>({
    method: 'bank',
    qr_code_url: null,
    account_name: '',
    account_number: '',
    bank_name: '',
    is_active: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .in('method', ['esewa', 'bank']);

      if (error) throw error;

      if (data) {
        const esewa = data.find(m => m.method === 'esewa');
        const bank = data.find(m => m.method === 'bank');

        if (esewa) setEsewaMethod(esewa);
        if (bank) setBankMethod(bank);
      }
    } catch (err: any) {
      console.error('Load error:', err);
      showMessage('error', 'Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBankDetails = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('payment_methods')
        .upsert({
          method: 'bank',
          account_name: bankMethod.account_name,
          account_number: bankMethod.account_number,
          bank_name: bankMethod.bank_name,
          is_active: bankMethod.is_active,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'method'
        });

      if (error) throw error;

      showMessage('success', 'Bank details saved successfully');
      await loadPaymentMethods();
    } catch (err: any) {
      console.error('Save error:', err);
      showMessage('error', err.message || 'Failed to save bank details');
    } finally {
      setSaving(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Payment Methods</h1>
          <p className="mt-2 text-gray-600">
            Configure payment QR codes and bank details for restaurant subscriptions
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="space-y-8">
        {/* eSewa QR Code Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <PaymentQRUpload
            paymentMethod="esewa"
            currentQRUrl={esewaMethod.qr_code_url || undefined}
            onUploadSuccess={(url) => {
              setEsewaMethod({ ...esewaMethod, qr_code_url: url });
              showMessage('success', 'eSewa QR code updated successfully');
            }}
          />
          
          <div className="mt-6 pt-6 border-t">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={esewaMethod.is_active}
                onChange={(e) => {
                  setEsewaMethod({ ...esewaMethod, is_active: e.target.checked });
                  supabase
                    .from('payment_methods')
                    .update({ is_active: e.target.checked })
                    .eq('method', 'esewa')
                    .then(() => showMessage('success', 'eSewa status updated'));
                }}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                Enable eSewa payments
              </span>
            </label>
          </div>
        </div>

        {/* Bank QR Code Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <PaymentQRUpload
            paymentMethod="bank"
            currentQRUrl={bankMethod.qr_code_url || undefined}
            onUploadSuccess={(url) => {
              setBankMethod({ ...bankMethod, qr_code_url: url });
              showMessage('success', 'Bank QR code updated successfully');
            }}
          />

          {/* Bank Details Form */}
          <div className="mt-8 pt-6 border-t space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Bank Account Details</h3>
            <p className="text-sm text-gray-600">
              These details will be shown to restaurants when they select bank transfer
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Name
                </label>
                <input
                  type="text"
                  value={bankMethod.account_name || ''}
                  onChange={(e) => setBankMethod({ ...bankMethod, account_name: e.target.value })}
                  placeholder="DineDex Pvt. Ltd."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={bankMethod.account_number || ''}
                  onChange={(e) => setBankMethod({ ...bankMethod, account_number: e.target.value })}
                  placeholder="01234567890123456"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={bankMethod.bank_name || ''}
                  onChange={(e) => setBankMethod({ ...bankMethod, bank_name: e.target.value })}
                  placeholder="Nepal Bank Limited"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bankMethod.is_active}
                  onChange={(e) => setBankMethod({ ...bankMethod, is_active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  Enable bank transfer payments
                </span>
              </label>

              <button
                onClick={handleSaveBankDetails}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Bank Details'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">Instructions</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start gap-2">
              <span className="font-bold mt-0.5">1.</span>
              <span>Upload QR codes for eSewa and bank transfer. These will be displayed to restaurants during payment.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold mt-0.5">2.</span>
              <span>Fill in accurate bank details. Restaurants will use these for manual transfers.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold mt-0.5">3.</span>
              <span>Toggle payment methods on/off based on availability. Disabled methods won't show to restaurants.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold mt-0.5">4.</span>
              <span>QR codes are publicly accessible, so restaurants can scan them easily during payment.</span>
            </li>
          </ul>
        </div>
        </div>
      </div>
    </>
  );
}
