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

  // Mobile-first responsive sizes
  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full mx-2 sm:mx-4'
  }

  // Mobile-optimized positions with bottom sheet behavior on mobile
  const positions = {
    center: 'items-end sm:items-center',
    top: 'items-start pt-16 sm:pt-20',
    bottom: 'items-end'
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className={`
        fixed inset-0 z-[9999] flex justify-center p-0 sm:p-4
        bg-black/60 backdrop-blur-sm
        ${positions[position]}
        animate-in fade-in duration-200
        touch-none
      `}
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className={`
          bg-white w-full
          overflow-hidden
          ${sizes[size]}
          ${className}
          
          /* Mobile: bottom sheet with rounded top corners */
          rounded-t-3xl sm:rounded-2xl
          shadow-2xl
          
          /* Mobile: slide up from bottom, Desktop: zoom in */
          animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-4 sm:zoom-in-95 duration-300
          
          /* Safe area for bottom sheet on mobile */
          pb-safe sm:pb-0
        `}
        style={{ 
          maxHeight: typeof window !== 'undefined' && window.innerWidth < 640 ? '95dvh' : maxHeight 
        }}
      >
        {/* Mobile drag handle indicator */}
        <div className="sm:hidden w-10 h-1 bg-gray-300 rounded-full mx-auto mt-3 mb-1" />
        
        {/* Header */}
        {(header || title || showCloseButton) && (
          <div className="relative px-4 py-4 sm:p-5 border-b border-gray-100 flex items-start justify-between sticky top-0 bg-white z-10">
            {header || (
              <div className="flex-1 pr-4 min-w-0">
                {title && (
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            )}

            {showCloseButton && (
              <button
                onClick={onClose}
                className="
                  flex-shrink-0 w-10 h-10 sm:w-10 sm:h-10 rounded-full
                  bg-gray-100 hover:bg-gray-200 active:bg-gray-300
                  flex items-center justify-center
                  transition-colors
                  group
                  touch-manipulation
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

        {/* Body - with mobile-optimized padding */}
        <div className="px-4 py-4 sm:p-5 overflow-y-auto overscroll-contain">
          {children}
        </div>

        {/* Footer - sticky on mobile with safe area */}
        {footer && (
          <div className="px-4 py-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 sticky bottom-0 pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export default Modal
