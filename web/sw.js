// Keeps the app working without internet, and receives text or photos shared from other apps.
const APP_CACHE = 'dc-app-1';
const KEEP = [APP_CACHE, 'dc-ocr-1', 'dc-shared'];
const APP_FILES = [
  './', 'index.html', 'app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/strings.js', 'js/store.js', 'js/speech.js', 'js/ocr.js', 'js/icons.js',
  'js/core/text.js', 'js/core/ruler.js', 'js/core/profile.js', 'js/core/ocr-text.js', 'js/core/spell.js', 'js/core/confusions.js',
  'data/words-en.txt', 'data/hinglish.js', 'data/samples.js', 'data/common-misspellings.js',
  'fonts/lexend-latin-400-normal.woff2', 'fonts/lexend-latin-600-normal.woff2', 'fonts/opendyslexic-latin-400-normal.woff2',
  'demo/page-en.png', 'demo/page-hi.png', 'demo/page-mr.png', 'demo/page-ta.png',
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('dc-') && !KEEP.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method === 'POST' && url.pathname.endsWith('/share')) { e.respondWith(receiveShare(e.request)); return; }
  if (e.request.method !== 'GET') return;
  // Newest first when online, saved copy when offline. Large scanning files: saved copy first.
  const big = url.pathname.includes('/vendor/');
  e.respondWith((async () => {
    const saved = () => caches.match(e.request, { ignoreSearch: true });
    if (big) return (await saved()) || fetchAndKeep(e.request, 'dc-ocr-1');
    try { return await fetchAndKeep(e.request, APP_CACHE); } catch (err) {
      const hit = (await saved()) || (e.request.mode === 'navigate' && (await caches.match('index.html')));
      if (hit) return hit;
      throw err;
    }
  })());
});

async function fetchAndKeep(request, cacheName) {
  const res = await fetch(request);
  if (res.ok) { const copy = res.clone(); caches.open(cacheName).then((c) => c.put(request, copy)).catch(() => {}); }
  return res;
}

async function receiveShare(request) {
  const form = await request.formData();
  const cache = await caches.open('dc-shared');
  const file = form.get('photo');
  if (file && file.size) await cache.put('shared-photo', new Response(file));
  const text = [form.get('title'), form.get('text')].filter(Boolean).join('\n');
  if (text) await cache.put('shared-text', new Response(text));
  return Response.redirect('./#shared', 303);
}
