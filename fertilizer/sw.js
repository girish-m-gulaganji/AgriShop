// AgriSupply Offline Service Worker (Cache First for Rural Farmers)

const CACHE_NAME = 'agrisupply-v2';
const ASSETS_TO_CACHE = [
    '/shop.html',
    '/cart.html',
    '/placeorder.html',
    '/smart-advisor.html',
    '/crop-calendar.html',
    '/seller-dashboard.html',
    '/delivery-portal.html',
    '/admin-dashboard.html',
    '/js/shop.js',
    '/js/cart.js',
    '/js/smart-advisor.js',
    '/js/i18n.js',
    '/js/invoice.js',
    '/js/chat.js',
    '/manifest.json'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[ServiceWorker] Pre-caching AgriSupply assets for offline rural use');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(
                keyList.map((key) => {
                    if (key !== CACHE_NAME) {
                        console.log('[ServiceWorker] Removing old cache', key);
                        return caches.delete(key);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request).catch(() => {
                if (event.request.headers.get('accept').includes('text/html')) {
                    return caches.match('/shop.html');
                }
            });
        })
    );
});
