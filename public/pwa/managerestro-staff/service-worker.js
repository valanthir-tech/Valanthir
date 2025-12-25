// ManageRestro Staff Service Worker - Lightweight Offline Support
const CACHE_NAME = 'managerestro-staff-v1';
const RUNTIME_CACHE = 'staff-runtime-v1';
const DATA_CACHE = 'staff-data-v1';

// Minimal precache for staff
const PRECACHE_URLS = [
  '/manage-restro/staff-dashboard',
  '/pwa/managerestro-staff/offline.html'
];

// Install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

// Activate
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(name => name.startsWith('managerestro-staff-') || name.startsWith('staff-'))
          .filter(name => ![CACHE_NAME, RUNTIME_CACHE, DATA_CACHE].includes(name))
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch - Network first for faster updates
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.origin !== location.origin) return;
  if (request.method !== 'GET') return;

  // Always try network first for staff (real-time updates important)
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(RUNTIME_CACHE).then(cache => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(request).then(cached => {
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return caches.match('/pwa/managerestro-staff/offline.html');
          }
        });
      })
  );
});

// Background sync for offline orders
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-staff-orders') {
    event.waitUntil(syncStaffOrders());
  }
});

// Push notifications (order updates, table requests)
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const options = {
    body: data.body || 'New notification',
    icon: '/pwa/managerestro-staff/icons/icon-192x192.svg',
    vibrate: [100, 50, 100],
    tag: data.tag || 'staff-notification',
    requireInteraction: data.urgent || false,
    data: data.data || {}
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'ManageRestro Staff', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/manage-restro/staff-dashboard';

  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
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

async function syncStaffOrders() {
  // Sync offline orders when back online
}

