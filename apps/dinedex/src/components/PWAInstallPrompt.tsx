import { useState, useEffect } from 'react'

// Platform detection utilities
const isIOS = () => {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
}

const isAndroid = () => {
  return /Android/.test(navigator.userAgent)
}

const isSafari = () => {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
}

const isInStandaloneMode = () => {
  return window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
}

interface PWAInstallPromptProps {
  productName?: string
  productIcon?: string
  themeColor?: string
}

const PWAInstallPrompt = ({
  productName = 'DineDex',
  productIcon = 'img:/icons/favicon.svg', // custom protocol to signal image usage
  themeColor = 'from-emerald-500 to-emerald-600'
}: PWAInstallPromptProps) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [showIOSInstructions, setShowIOSInstructions] = useState(false)
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('desktop')

  useEffect(() => {
    // Detect platform
    if (isIOS()) {
      setPlatform('ios')
    } else if (isAndroid()) {
      setPlatform('android')
    } else {
      setPlatform('desktop')
    }

    // Check if already installed
    if (isInStandaloneMode()) {
      return
    }

    // For iOS Safari, show custom install prompt
    if (isIOS() && isSafari()) {
      const dismissed = localStorage.getItem('pwa-install-dismissed')
      if (!dismissed || Date.now() - parseInt(dismissed) > 7 * 24 * 60 * 60 * 1000) {
        // Delay iOS prompt for better UX
        setTimeout(() => setShowPrompt(true), 3000)
      }
      return
    }

    // For Android/Desktop, listen for beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)

      const dismissed = localStorage.getItem('pwa-install-dismissed')
      if (!dismissed || Date.now() - parseInt(dismissed) > 7 * 24 * 60 * 60 * 1000) {
        setShowPrompt(true)
      }
    }

    window.addEventListener('beforeinstallprompt', handler)

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (platform === 'ios') {
      setShowIOSInstructions(true)
      return
    }

    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === 'accepted') {
      // Track install if needed
    }

    setDeferredPrompt(null)
    setShowPrompt(false)
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    setShowIOSInstructions(false)
    localStorage.setItem('pwa-install-dismissed', Date.now().toString())
  }

  if (!showPrompt) return null

  // Helper to render icon
  const renderIcon = () => {
    if (productIcon && productIcon.startsWith('img:')) {
      return <img src={productIcon.replace('img:', '')} alt={productName} className="w-8 h-8 object-contain" />
    }
    return productIcon
  }

  // iOS Instructions Modal
  if (showIOSInstructions) {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
          <div className={`bg-gradient-to-r ${themeColor} p-6 text-white`}>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-3xl">
                {renderIcon()}
              </div>
              <div>
                <h3 className="font-bold text-xl">Install {productName}</h3>
                <p className="text-white/90 text-sm">Add to your Home Screen</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <p className="text-gray-600 mb-6 text-sm">
              Follow these steps to install {productName} on your iPhone/iPad:
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Tap the Share button</p>
                  <p className="text-gray-500 text-sm">Look for <span className="inline-flex items-center"><svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20"><path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" /></svg></span> in the browser toolbar</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Scroll and tap "Add to Home Screen"</p>
                  <p className="text-gray-500 text-sm">Look for the <span className="inline-flex items-center">➕</span> icon</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Tap "Add" to confirm</p>
                  <p className="text-gray-500 text-sm">{productName} will appear on your Home Screen</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-t">
            <button
              onClick={handleDismiss}
              className="w-full py-3 bg-gray-200 hover:bg-gray-300 rounded-xl font-semibold text-gray-700 transition-all"
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Standard install prompt
  return (
    <div className={`fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 bg-gradient-to-r ${themeColor} text-white rounded-2xl shadow-2xl z-50 animate-slide-up`}>
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-2xl">
            {renderIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg mb-1">Install {productName}</h3>
            <p className="text-sm text-white/90 mb-3">
              {platform === 'ios'
                ? 'Add to Home Screen for quick access!'
                : 'Works offline! Access faster, save to home screen.'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleInstall}
                className="flex-1 bg-white text-gray-800 px-4 py-2.5 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg active:scale-95"
              >
                {platform === 'ios' ? 'Show Me How' : 'Install App'}
              </button>
              <button
                onClick={handleDismiss}
                className="px-4 py-2.5 bg-white/20 backdrop-blur-sm rounded-lg font-medium hover:bg-white/30 transition-all"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PWAInstallPrompt
