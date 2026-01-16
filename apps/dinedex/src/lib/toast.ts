// ============================================================================
// Toast Notifications Utility
// ============================================================================

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastOptions {
  duration?: number
  position?: 'top-right' | 'top-center' | 'top-left' | 'bottom-right' | 'bottom-center' | 'bottom-left'
}

class ToastManager {
  private container: HTMLDivElement | null = null
  private toasts: Map<string, HTMLDivElement> = new Map()

  private ensureContainer() {
    if (!this.container) {
      this.container = document.createElement('div')
      this.container.className = 'toast-container'
      this.container.style.cssText = `
        position: fixed;
        top: 1rem;
        right: 1rem;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        pointer-events: none;
      `
      document.body.appendChild(this.container)
    }
  }

  private show(message: string, type: ToastType, options: ToastOptions = {}) {
    this.ensureContainer()
    const { duration = 3000 } = options

    const id = Math.random().toString(36).substring(7)
    const toast = document.createElement('div')
    
    const colors = {
      success: { bg: '#10b981', icon: '✓' },
      error: { bg: '#ef4444', icon: '✕' },
      info: { bg: '#3b82f6', icon: 'ℹ' },
      warning: { bg: '#f59e0b', icon: '⚠' },
    }

    const config = colors[type]

    toast.style.cssText = `
      background: ${config.bg};
      color: white;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 300px;
      max-width: 500px;
      pointer-events: auto;
      animation: slideIn 0.3s ease-out;
      font-size: 0.875rem;
      font-weight: 500;
    `

    toast.innerHTML = `
      <span style="font-size: 1.25rem;">${config.icon}</span>
      <span style="flex: 1;">${message}</span>
      <button style="background: none; border: none; color: white; cursor: pointer; padding: 0.25rem; opacity: 0.7; font-size: 1.25rem;" onclick="this.parentElement.remove()">×</button>
    `

    this.container?.appendChild(toast)
    this.toasts.set(id, toast)

    // Auto remove
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease-in'
      setTimeout(() => {
        toast.remove()
        this.toasts.delete(id)
      }, 300)
    }, duration)

    return id
  }

  success(message: string, options?: ToastOptions) {
    return this.show(message, 'success', options)
  }

  error(message: string, options?: ToastOptions) {
    return this.show(message, 'error', { ...options, duration: options?.duration || 5000 })
  }

  info(message: string, options?: ToastOptions) {
    return this.show(message, 'info', options)
  }

  warning(message: string, options?: ToastOptions) {
    return this.show(message, 'warning', options)
  }

  promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string
      success: string | ((data: T) => string)
      error: string | ((error: any) => string)
    }
  ): Promise<T> {
    const loadingId = this.info(messages.loading, { duration: 0 })

    return promise
      .then((data) => {
        this.remove(loadingId)
        const successMsg = typeof messages.success === 'function' 
          ? messages.success(data) 
          : messages.success
        this.success(successMsg)
        return data
      })
      .catch((error) => {
        this.remove(loadingId)
        const errorMsg = typeof messages.error === 'function'
          ? messages.error(error)
          : messages.error
        this.error(errorMsg)
        throw error
      })
  }

  remove(id: string) {
    const toast = this.toasts.get(id)
    if (toast) {
      toast.remove()
      this.toasts.delete(id)
    }
  }
}

// Add animations to document
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `
  document.head.appendChild(style)
}

export const toast = new ToastManager()
