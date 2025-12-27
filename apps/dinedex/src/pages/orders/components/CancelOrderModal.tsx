import { useState } from 'react'
import { Modal, FormField, TextArea, Switch, Button, Badge, Loader } from '@/components/ui'
import type { Order } from '@/lib/database.types'

interface CancelOrderModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (reason: string, refundRequired: boolean) => Promise<void>
  order: Order | null
  isLoading?: boolean
}

export const CancelOrderModal = ({
  isOpen,
  onClose,
  onConfirm,
  order,
  isLoading = false
}: CancelOrderModalProps) => {
  const [reason, setReason] = useState('')
  const [refundRequired, setRefundRequired] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if order is paid
  const isPaid = order?.payment_status === 'paid' || order?.payment_status === 'partial'

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError('Cancellation reason is required')
      return
    }

    setError(null)
    try {
      await onConfirm(reason.trim(), refundRequired)
      // Reset form on success
      setReason('')
      setRefundRequired(false)
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to cancel order'
      setError(message)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setReason('')
      setRefundRequired(false)
      setError(null)
      onClose()
    }
  }

  if (!order) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Cancel Order"
      subtitle={`Order #${order.order_number || order.id.slice(0, 8).toUpperCase()}`}
      size="md"
      closeOnBackdropClick={!isLoading}
      closeOnEscape={!isLoading}
    >
      <div className="space-y-4">
        {/* Warning if order is paid */}
        {isPaid && (
          <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-lg">
            <p className="text-sm font-semibold text-orange-800 mb-1">
              Order has been paid
            </p>
            <p className="text-sm text-orange-700">
              Cancelling this order will require a refund if enabled.
            </p>
          </div>
        )}

        {/* Cancellation Reason */}
        <FormField
          label="Cancellation Reason"
          required
          error={error && !reason.trim() ? error : undefined}
        >
          <TextArea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              setError(null)
            }}
            placeholder="Enter reason for cancellation..."
            rows={4}
            disabled={isLoading}
            error={error && !reason.trim() ? error : undefined}
          />
        </FormField>

        {/* Refund Option - Only show if order is paid */}
        {isPaid && (
          <FormField
            label="Refund"
            helperText="Create a refund payment record for this cancellation"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Process refund
              </span>
              <Switch
                checked={refundRequired}
                onChange={setRefundRequired}
                disabled={isLoading}
                size="md"
              />
            </div>
          </FormField>
        )}

        {/* Error Message */}
        {error && reason.trim() && (
          <div className="bg-red-50 border-l-4 border-red-400 p-3 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
            fullWidth
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            disabled={isLoading || !reason.trim()}
            fullWidth
            icon={isLoading ? <Loader size="sm" color="white" /> : undefined}
          >
            {isLoading ? 'Cancelling...' : 'Cancel Order'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default CancelOrderModal

