// PWA Auto-Integration Script
// Automatically loads correct PWA based on URL path

(function() {
  'use strict';

  // Detect which PWA to load based on URL
  const detectPWA = () => {
    const path = window.location.pathname.toLowerCase();
    
    // ManageRestro STAFF PWA - For staff members
    if (path.startsWith('/manage-restro/staff-dashboard') ||
        path.startsWith('/staff/')) {
      return {
        name: 'ManageRestro Staff',
        manifest: '/pwa/managerestro-staff/manifest.json',
        sw: '/pwa/managerestro-staff/service-worker.js',
        theme: '#3b82f6',  // Blue for staff
        installable: true
      };
    }
    
    // ManageRestro OWNER PWA - Full admin features
    if (path.startsWith('/manage-restro/dashboard') || 
        path.startsWith('/manage-restro/orders') ||
        path.startsWith('/manage-restro/menu') ||
        path.startsWith('/manage-restro/tables') ||
        path.startsWith('/manage-restro/kot') ||
        path.startsWith('/manage-restro/inventory') ||
        path.startsWith('/manage-restro/analytics') ||
        path.startsWith('/manage-restro/settings') ||
        path.startsWith('/manage-restro/customer') ||
        path.startsWith('/manage-restro/staff') ||
        path.startsWith('/manage-restro/notification') ||
        path.startsWith('/manage-restro/ai-insights') ||
        path.startsWith('/manage-restro/services') ||
        path.startsWith('/manage-restro/suppliers') ||
        path.startsWith('/manage-restro/purchase-orders')) {
      return {
        name: 'ManageRestro',
        manifest: '/pwa/managerestro/manifest.json',
        sw: '/pwa/managerestro/service-worker.js',
        theme: '#f97316',  // Orange for owner
        installable: true
      };
    }
    
    // SuperAdmin PWA
    if (path.startsWith('/admin/')) {
      return {
        name: 'SuperAdmin',
        manifest: '/pwa/admin/manifest.json',
        sw: '/pwa/admin/service-worker.js',
        theme: '#0046FF',
        installable: true
      };
    }
    
    // Default - Main site (not installable)
    return {
      name: 'Main',
      manifest: '/manifest.json',
      sw: '/service-worker.js',
      theme: '#0046FF',
      installable: false
    };
  };

  // Initialize PWA
  const initPWA = () => {
    const pwa = detectPWA();

    // Set manifest
    let manifestLink = document.querySelector('link[rel="manifest"]');
    if (manifestLink) {
      manifestLink.href = pwa.manifest;
    } else {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = pwa.manifest;
      document.head.appendChild(manifestLink);
    }

    // Set theme color
    let themeMetaTag = document.querySelector('meta[name="theme-color"]');
    if (themeMetaTag) {
      themeMetaTag.content = pwa.theme;
    } else {
      themeMetaTag = document.createElement('meta');
      themeMetaTag.name = 'theme-color';
      themeMetaTag.content = pwa.theme;
      document.head.appendChild(themeMetaTag);
    }

    // Register service worker
    // Note: Service workers can only control pages within their scope.
    // For SWs in subdirectories, we use the root SW or skip registration.
    if ('serviceWorker' in navigator) {
      // Use root service worker for all routes (it's in /public/ which serves as /)
      const swPath = pwa.sw === '/service-worker.js' ? '/service-worker.js' : '/service-worker.js';
      
      navigator.serviceWorker.register(swPath, { scope: '/' })
        .then(registration => {
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;

            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                window.dispatchEvent(new CustomEvent('pwa-update-available', {
                  detail: { appName: pwa.name, registration }
                }));
              }
            });
          });
        })
        .catch(() => {
          // Service worker registration failed - non-critical
        });

      // Handle controller change
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }

    // Store PWA info globally
    window.PWA_INFO = pwa;
  };

  // Online/Offline handlers
  const setupOnlineOffline = () => {
    const handleOnline = () => {
      document.body.classList.remove('offline');
      document.body.classList.add('online');
      window.dispatchEvent(new CustomEvent('pwa-online'));
    };

    const handleOffline = () => {
      document.body.classList.remove('online');
      document.body.classList.add('offline');
      window.dispatchEvent(new CustomEvent('pwa-offline'));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) {
      document.body.classList.add('online');
    } else {
      document.body.classList.add('offline');
    }
  };

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initPWA();
      setupOnlineOffline();
    });
  } else {
    initPWA();
    setupOnlineOffline();
  }

  // Expose helper functions
  window.PWA = {
    getInfo: () => window.PWA_INFO,
    isInstalled: () => {
      return window.matchMedia('(display-mode: standalone)').matches ||
             window.navigator.standalone === true;
    },
    isOnline: () => navigator.onLine,
    requestNotifications: async () => {
      if (!('Notification' in window)) return 'unsupported';
      if (Notification.permission === 'granted') return 'granted';
      if (Notification.permission !== 'denied') {
        return await Notification.requestPermission();
      }
      return Notification.permission;
    },
    clearCache: async () => {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
    }
  };
})();

