/**
 * Service Worker - Birthday Website PWA
 * Enables offline functionality
 */

const CACHE_NAME = 'birthday-cache-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/pages/whack-a-mole.html',
  '/pages/odm-catch.html',
  '/pages/final-message.html',
  '/css/main.css',
  '/css/base/variables.css',
  '/css/base/reset.css',
  '/css/base/typography.css',
  '/css/components/buttons.css',
  '/css/components/cards.css',
  '/css/components/gallery.css',
  '/css/components/hub.css',
  '/css/components/modals.css',
  '/css/pages/home.css',
  '/css/pages/final.css',
  '/css/games/whack-a-mole.css',
  '/css/games/odm-catch.css',
  '/js/core/app.js',
  '/js/core/utils.js',
  '/js/core/audio-manager.js',
  '/js/components/gallery.js',
  '/js/components/card-viewer.js',
  '/js/data/photos.js',
  '/js/games/whack-a-mole/config.js',
  '/js/games/whack-a-mole/game.js',
  '/js/games/odm-catch/config.js',
  '/js/games/odm-catch/game.js'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Caching app assets');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .catch((error) => {
        console.error('Error caching assets:', error);
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip external requests
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200) {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            // Cache the fetched response
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Offline fallback for HTML pages
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match('/index.html');
            }
          });
      })
  );
});
