const CACHE = 'sammlung-9e560b9e'
const FILES = ["./", "cosmodoku.jpg", "cosmodoku/index.html", "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2", "fonts/figtree-latin-800-normal.woff2", "fonts/grandstander-latin-600-normal.woff2", "fonts/grandstander-latin-800-normal.woff2", "fonts/ibm-plex-mono-latin-500-normal.woff2", "fonts/jost-latin-500-normal.woff2", "fonts/jost-latin-700-normal.woff2", "fonts/oxanium-latin-500-normal.woff2", "fonts/oxanium-latin-700-normal.woff2", "fonts/pixelify-sans-latin-500-normal.woff2", "fonts/pixelify-sans-latin-700-normal.woff2", "fonts/saira-extra-condensed-latin-600-normal.woff2", "fonts/saira-extra-condensed-latin-800-normal.woff2", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "manifest.webmanifest", "ninja.jpg", "ninja/index.html", "pixaku.jpg", "pixaku/index.html", "quest.jpg", "quest/index.html", "three.min.js"]
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())))
/* Nur eigene alte Fassungen löschen, die bisherige Sammlung liegt auf derselben Adresse */
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('sammlung-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())))
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request, { ignoreSearch: true, })).then(hit => hit || fetch(event.request)))
})
