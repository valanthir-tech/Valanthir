import { useEffect, useRef } from 'react'
import { ModalProps } from './Modal.types'

/**
 * Modal Component
 * Reusable modal dialog with backdrop, animations, and size variants
 *
 * Features:
 * - Multiple sizes (sm, md, lg, xl, full)
 * - Backdrop click to close
 * - Escape key to close
 * - Custom header and footer slots
 * - Smooth animations
 * - Scroll lock when open
 * - Consistent DineDex styling
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'md',
  position = 'center',
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  children,
  header,
  footer,
  className = '',
  maxHeight = '90vh',
  preventScroll = true
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null)

  // Handle escape key
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, closeOnEscape, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (!preventScroll) return

    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen, preventScroll])

  if (!isOpen) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full mx-4'
  }

  const positions = {
    center: 'items-center',
    top: 'items-start pt-20',
    bottom: 'items-end pb-20'
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className={`
        fixed inset-0 z-[9999] flex justify-center p-4
        bg-black/60 backdrop-blur-sm
        ${positions[position]}
        animate-in fade-in duration-200
      `}
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className={`
          bg-white rounded-2xl shadow-2xl w-full
          overflow-hidden
          animate-in zoom-in-95 slide-in-from-bottom-4 duration-300
          ${sizes[size]}
          ${className}
        `}
        style={{ maxHeight }}
      >
        {/* Header */}
        {(header || title || showCloseButton) && (
          <div className="relative p-5 border-b border-gray-100 flex items-start justify-between sticky top-0 bg-white z-10">
            {header || (
              <div className="flex-1 pr-4">
                {title && (
                  <h2 className="text-xl font-bold text-gray-900">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
            )}

            {showCloseButton && (
              <button
                onClick={onClose}
                className="
                  flex-shrink-0 w-10 h-10 rounded-full
                  bg-gray-100 hover:bg-gray-200
                  flex items-center justify-center
                  transition-colors
                  group
                "
                aria-label="Close modal"
              >
                <svg
                  className="w-5 h-5 text-gray-600 group-hover:text-gray-900 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="p-5 overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="p-5 border-t border-gray-100 bg-gray-50/50 sticky bottom-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export default Modal
