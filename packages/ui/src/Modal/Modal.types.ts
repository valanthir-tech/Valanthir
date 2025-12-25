import { ReactNode } from 'react'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'
export type ModalPosition = 'center' | 'top' | 'bottom'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  size?: ModalSize
  position?: ModalPosition
  showCloseButton?: boolean
  closeOnBackdropClick?: boolean
  closeOnEscape?: boolean
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
  className?: string
  maxHeight?: string
  preventScroll?: boolean
}
