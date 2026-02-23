import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Upload, X, Check, AlertCircle } from 'lucide-react';

interface PaymentQRUploadProps {
  paymentMethod: 'esewa' | 'bank';
  currentQRUrl?: string;
  onUploadSuccess?: (url: string) => void;
}

export default function PaymentQRUpload({ 
  paymentMethod, 
  currentQRUrl,
  onUploadSuccess 
}: PaymentQRUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentQRUrl || null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('File size must be less than 2MB');
      return;
    }

    setError(null);
    setSuccess(false);
    setUploading(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${paymentMethod}_qr_${Date.now()}.${fileExt}`;
      const filePath = `qr-codes/${fileName}`;

      const { data, error: uploadError } = await supabase.storage
        .from('payment-qr-codes')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('payment-qr-codes')
        .getPublicUrl(filePath);

      // Update payment_methods table or config
      const { error: updateError } = await supabase
        .from('payment_methods')
        .upsert({
          method: paymentMethod,
          qr_code_url: publicUrl,
          is_active: true,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'method'
        });

      if (updateError) throw updateError;

      setSuccess(true);
      onUploadSuccess?.(publicUrl);
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload QR code');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!currentQRUrl) return;

    try {
      setUploading(true);
      
      // Extract file path from URL
      const urlParts = currentQRUrl.split('/');
      const filePath = urlParts.slice(-2).join('/');

      // Delete from storage
      const { error: deleteError } = await supabase.storage
        .from('payment-qr-codes')
        .remove([filePath]);

      if (deleteError) throw deleteError;

      // Update payment_methods table
      const { error: updateError } = await supabase
        .from('payment_methods')
        .update({
          qr_code_url: null,
          updated_at: new Date().toISOString()
        })
        .eq('method', paymentMethod);

      if (updateError) throw updateError;

      setPreviewUrl(null);
      onUploadSuccess?.('');
    } catch (err: any) {
      console.error('Remove error:', err);
      setError(err.message || 'Failed to remove QR code');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold capitalize">
          {paymentMethod === 'esewa' ? 'eSewa' : 'Bank'} QR Code
        </h3>
        {success && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <Check className="w-4 h-4" />
            <span>Uploaded successfully</span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
        {previewUrl ? (
          <div className="space-y-4">
            <div className="relative w-full max-w-sm mx-auto">
              <img 
                src={previewUrl} 
                alt={`${paymentMethod} QR Code`}
                className="w-full h-auto rounded-lg shadow-md"
              />
              <button
                onClick={handleRemove}
                disabled={uploading}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 disabled:opacity-50 shadow-lg"
                title="Remove QR code"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-center">
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>Replace QR Code</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <label className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
              <Upload className="w-5 h-5" />
              <span>Upload QR Code</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <p className="mt-2 text-sm text-gray-500">
              PNG, JPG up to 2MB
            </p>
          </div>
        )}

        {uploading && (
          <div className="mt-4 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-sm text-gray-600">Uploading...</p>
          </div>
        )}
      </div>
    </div>
  );
}
