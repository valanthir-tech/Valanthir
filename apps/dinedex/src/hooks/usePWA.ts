import { useEffect, useState, useCallback } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Platform detection utilities
const isIOS = () => {
  if (typeof window === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
}

const isAndroid = () => {
  if (typeof window === 'undefined') return false
  return /Android/.test(navigator.userAgent)
}

const isSafari = () => {
  if (typeof window === 'undefined') return false
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
}

const isInStandaloneMode = () => {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
}

export type Platform = 'ios' | 'android' | 'desktop'

function usePWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)
  const [platform, setPlatform] = useState<Platform>('desktop')
  const [showIOSInstructions, setShowIOSInstructions] = useState(false)

  useEffect(() => {
    // Detect platform
    if (isIOS()) {
      setPlatform('ios')
    } else if (isAndroid()) {
      setPlatform('android')
    } else {
      setPlatform('desktop')
    }

    // Check if user dismissed before (within last 7 days)
    const dismissed = localStorage.getItem('pwa-install-dismissed')
    if (dismissed && Date.now() - parseInt(dismissed) < 7 * 24 * 60 * 60 * 1000) {
      setIsDismissed(true)
    }

    // Check if already installed
    if (isInStandaloneMode()) {
      setIsInstalled(true)
      return
    }

    // For iOS Safari, mark as installable (manual process)
    // IMPORTANT: Verify strictly that it is iOS
    if (isIOS() && !window.matchMedia('(display-mode: standalone)').matches) {
      // Only if it's strictly iOS do we default to manual instructions
      // On Desktop, we wait for 'beforeinstallprompt'
      setIsInstallable(true)
    }

    // Listen for install prompt (Android/Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)

      const dismissed = localStorage.getItem('pwa-install-dismissed')
      if (!dismissed || Date.now() - parseInt(dismissed) > 7 * 24 * 60 * 60 * 1000) {
        setIsInstallable(true)
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Listen for successful installation
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setDeferredPrompt(null)
    }

    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const installApp = useCallback(async () => {
    // For iOS, show instructions modal
    // DOUBLE CHECK platform state to prevent showing this on Desktop
    if (platform === 'ios') {
      setShowIOSInstructions(true)
      return
    }

    // For Android/Desktop, trigger native install prompt
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === 'accepted') {
      setIsInstalled(true)
    }

    setDeferredPrompt(null)
    setIsInstallable(false)
  }, [deferredPrompt, platform])

  const dismissPrompt = useCallback(() => {
    setIsInstallable(false)
    setIsDismissed(true)
    setShowIOSInstructions(false)
    localStorage.setItem('pwa-install-dismissed', Date.now().toString())
  }, [])

  const closeIOSInstructions = useCallback(() => {
    setShowIOSInstructions(false)
  }, [])

  return {
    isInstallable: isInstallable && !isDismissed,
    isInstalled,
    installApp,
    dismissPrompt,
    platform,
    isIOS: platform === 'ios',
    isAndroid: platform === 'android',
    showIOSInstructions,
    closeIOSInstructions
  }
}

export default usePWA
