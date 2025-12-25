import { ReactNode } from 'react'

export type ConfirmDialogVariant = 'danger' | 'warning' | 'info' | 'success'

export interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title?: string
  message?: string | ReactNode
  confirmText?: string
  cancelText?: string
  variant?: ConfirmDialogVariant
  confirmButtonVariant?: 'danger' | 'primary' | 'warning'
  isLoading?: boolean
  icon?: ReactNode
  showIcon?: boolean
}
