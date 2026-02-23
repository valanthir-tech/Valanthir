/**
 * usePaymentProof Hook
 * 
 * Handles payment proof uploads to Supabase Storage
 * Organizes files by restaurant ID/name
 */

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface UploadPaymentProofParams {
  file: File
  restaurantId: string
  restaurantName: string
  subscriptionId: string
}

interface UploadResult {
  success: boolean
  url?: string
  error?: string
}

export function usePaymentProof() {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  /**
   * Upload payment proof screenshot
   * File path structure: {restaurantId}/{subscriptionId}_{timestamp}.{ext}
   */
  const uploadPaymentProof = async ({
    file,
    restaurantId,
    restaurantName,
    subscriptionId
  }: UploadPaymentProofParams): Promise<UploadResult> => {
    setIsUploading(true)
    setUploadProgress(0)

    try {
      // Validate file
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size > maxSize) {
        return { success: false, error: 'File size must be less than 5MB' }
      }

      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        return { success: false, error: 'Only JPEG, PNG, and WebP images are allowed' }
      }

      // Create file path: restaurantId/subscriptionId_timestamp.ext
      const timestamp = Date.now()
      const fileExt = file.name.split('.').pop()
      const fileName = `${subscriptionId}_${timestamp}.${fileExt}`
      const filePath = `${restaurantId}/${fileName}`

      setUploadProgress(30)

      // Upload to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false // Don't overwrite existing files
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        return { success: false, error: uploadError.message }
      }

      setUploadProgress(60)

      // Get the file URL (note: bucket is private, so we'll store the path)
      // Admin can view it through authenticated requests
      const fileUrl = data.path

      setUploadProgress(80)

      // Update subscription with payment proof URL
      const { error: updateError } = await supabase
        .from('subscriptions')
        .update({ 
          payment_proof_url: fileUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', subscriptionId)

      if (updateError) {
        console.error('Update error:', updateError)
        // Try to clean up uploaded file
        await supabase.storage.from('payment-proofs').remove([filePath])
        return { success: false, error: updateError.message }
      }

      setUploadProgress(100)

      return { success: true, url: fileUrl }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'An unexpected error occurred' 
      }
    } finally {
      setIsUploading(false)
      setTimeout(() => setUploadProgress(0), 1000)
    }
  }

  /**
   * Get signed URL for viewing a payment proof
   */
  const getPaymentProofUrl = async (filePath: string): Promise<string | null> => {
    try {
      if (!filePath) return null

      // If it's already a full URL, return it
      if (filePath.startsWith('http')) {
        return filePath
      }

      // Get a signed URL that expires in 1 hour
      const { data, error } = await supabase.storage
        .from('payment-proofs')
        .createSignedUrl(filePath, 3600)

      if (error) {
        console.error('Error getting signed URL:', error)
        return null
      }

      return data.signedUrl
    } catch (error) {
      console.error('Unexpected error getting signed URL:', error)
      return null
    }
  }

  /**
   * Delete a payment proof
   */
  const deletePaymentProof = async (filePath: string): Promise<boolean> => {
    try {
      const { error } = await supabase.storage
        .from('payment-proofs')
        .remove([filePath])

      if (error) {
        console.error('Delete error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error deleting file:', error)
      return false
    }
  }

  /**
   * List all payment proofs for a restaurant
   */
  const listRestaurantPaymentProofs = async (restaurantId: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('payment-proofs')
        .list(restaurantId, {
          limit: 100,
          offset: 0,
          sortBy: { column: 'created_at', order: 'desc' }
        })

      if (error) {
        console.error('List error:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Unexpected error listing files:', error)
      return []
    }
  }

  return {
    uploadPaymentProof,
    getPaymentProofUrl,
    deletePaymentProof,
    listRestaurantPaymentProofs,
    isUploading,
    uploadProgress
  }
}
