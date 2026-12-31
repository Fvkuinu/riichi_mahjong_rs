// Offline support. The build script fills in the version and the file list.
const CACHE = 'mahjong-__VERSION__';
const FILES = [__FILES__];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE)
            .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys
                .filter((key) => key.startsWith('mahjong-') && key !== CACHE)
                .map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

    if (request.mode === 'navigate') {
        // Newest page when online, the saved one otherwise.
        event.respondWith(fetch(request).catch(() => caches.match('/', { cacheName: CACHE })));
        return;
    }
    event.respondWith(
        caches.match(request).then((saved) => saved || fetch(request))
    );
});
