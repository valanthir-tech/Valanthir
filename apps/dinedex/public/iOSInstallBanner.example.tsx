/**
 * React Component: iOS Install Banner
 * 
 * Add this to your ManageRestro pages to show iOS users how to install
 */

import React, { useState, useEffect } from 'react';

export const iOSInstallBanner = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInSafari, setIsInSafari] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    // Detect Safari
    const safari = /Safari/.test(navigator.userAgent) && !/Chrome|CriOS|FxiOS/.test(navigator.userAgent);
    setIsInSafari(safari);

    // Check if already installed
    const installed = window.matchMedia('(display-mode: standalone)').matches || 
                     (window.navigator as any).standalone;
    setIsInstalled(installed);

    // Show banner only if iOS, Safari, and not installed
    const dismissed = localStorage.getItem('ios-install-banner-dismissed');
    if (iOS && safari && !installed && !dismissed) {
      // Show after 3 seconds
      setTimeout(() => setShowBanner(true), 3000);
    }
  }, []);

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('ios-install-banner-dismissed', Date.now().toString());
  };

  const handleShowGuide = () => {
    // Open install guide in new tab
    window.open('/pwa/managerestro/ios-install-guide.html', '_blank');
  };

  if (!showBanner) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      left: '16px',
      right: '16px',
      background: 'linear-gradient(135deg, #10b981, #059669)',
      color: 'white',
      borderRadius: '16px',
      padding: '16px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
      zIndex: 10000,
      animation: 'slideUp 0.4s ease-out'
    }}>
      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ fontSize: '40px' }}>📱</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ 
            fontSize: '16px', 
            fontWeight: '700', 
            marginBottom: '6px',
            margin: 0
          }}>
            Install ManageRestro
          </h3>
          <p style={{ 
            fontSize: '13px', 
            opacity: 0.95,
            margin: '6px 0 12px 0',
            lineHeight: '1.4'
          }}>
            Add to your home screen for quick access. Works offline!
          </p>
          
          {/* Instructions */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '8px',
            padding: '10px',
            fontSize: '12px',
            marginBottom: '12px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ marginBottom: '6px' }}>
              1. Tap the Share button{' '}
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px',
                background: 'rgba(255,255,255,0.3)',
                borderRadius: '4px',
                verticalAlign: 'middle'
              }}>
                ↗️
              </span>
            </div>
            <div>2. Select "Add to Home Screen"</div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleShowGuide}
              style={{
                flex: 1,
                padding: '10px 16px',
                background: 'white',
                color: '#059669',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              📖 Full Guide
            </button>
            <button
              onClick={handleDismiss}
              style={{
                padding: '10px 16px',
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Alternative: Simple text-only banner
export const iOSInstallBannerSimple = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const safari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    const installed = window.matchMedia('(display-mode: standalone)').matches;
    
    if (iOS && safari && !installed && !localStorage.getItem('ios-banner-dismissed')) {
      setTimeout(() => setShow(true), 2000);
    }
  }, []);

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '60px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#10b981',
      color: 'white',
      padding: '12px 20px',
      borderRadius: '100px',
      fontSize: '14px',
      fontWeight: '600',
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
      zIndex: 10000,
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    }}>
      <span>📱</span>
      <span>Tap Share → Add to Home Screen to install</span>
      <button
        onClick={() => {
          setShow(false);
          localStorage.setItem('ios-banner-dismissed', '1');
        }}
        style={{
          background: 'rgba(255,255,255,0.3)',
          border: 'none',
          color: 'white',
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          cursor: 'pointer',
          fontSize: '16px',
          lineHeight: '1'
        }}
      >
        ✕
      </button>
    </div>
  );
};

/**
 * USAGE:
 * 
 * 1. Copy this file to: src/components/shared/iOSInstallBanner.tsx
 * 
 * 2. Add to your ManageRestro layout:
 * 
 * import { iOSInstallBanner } from '@/components/shared/iOSInstallBanner';
 * 
 * export default function ManageRestroLayout() {
 *   return (
 *     <>
 *       <iOSInstallBanner />
 *       <YourContent />
 *     </>
 *   );
 * }
 * 
 * 3. Or use the simple version:
 * 
 * import { iOSInstallBannerSimple } from '@/components/shared/iOSInstallBanner';
 * 
 * <iOSInstallBannerSimple />
 */
