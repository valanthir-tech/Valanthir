// ManageRestro Owner Service Worker - Full Offline Support
const CACHE_NAME = 'managerestro-owner-v1';
const RUNTIME_CACHE = 'managerestro-runtime-v1';
const DATA_CACHE = 'managerestro-data-v1';

const PRECACHE_URLS = [
  '/manage-restro/dashboard',
  '/manage-restro/orders',
  '/manage-restro/kot',
  '/manage-restro/tables',
  '/manage-restro/menu',
  '/manage-restro/staff',
  '/manage-restro/analytics',
  '/manage-restro/settings',
  '/pwa/managerestro/offline.html'
];

// Install - cache app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(PRECACHE_URLS).catch(() => {
          // Some URLs may fail to cache - non-critical
        });
      })
      .then(() => self.skipWaiting())
  );
});

// Activate - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(name => name.startsWith('managerestro-'))
          .filter(name => ![CACHE_NAME, RUNTIME_CACHE, DATA_CACHE].includes(name))
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch handler
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin
  if (url.origin !== location.origin) return;

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // API requests - Network first
  if (url.pathname.includes('/api/') || url.hostname.includes('supabase')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(DATA_CACHE).then(cache => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Static assets - Cache first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request).then((response) => {
        if (!response || response.status !== 200) {
          return response;
        }

        const responseClone = response.clone();
        caches.open(RUNTIME_CACHE).then(cache => {
          cache.put(request, responseClone);
        });

        return response;
      }).catch(() => {
        if (request.mode === 'navigate') {
          return caches.match('/pwa/managerestro/offline.html');
        }
      });
    })
  );
});

// Background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncPendingData('orders'));
  }
  if (event.tag === 'sync-all') {
    event.waitUntil(syncAllData());
  }
});

// Push notifications
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const options = {
    body: data.body || 'New notification',
    icon: '/pwa/managerestro/icons/icon-192x192.svg',
    vibrate: [200, 100, 200],
    tag: data.tag || 'notification',
    data: data.data || {}
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'ManageRestro', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/manage-restro/dashboard';

  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/manage-restro') && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});

// Message handler
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Sync helpers
async function syncPendingData(type) {
  // Sync pending data from IndexedDB
}

async function syncAllData() {
  // Sync all offline data when back online
}

