const CACHE = 'pointeuse-v2-5';
const ASSETS = ['./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-apple.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET') return;
  if (url.includes('microsoftonline') || url.includes('graph.microsoft.com') || url.includes('msauth.net')) return;
  // Page de l'appli : réseau d'abord (toujours la dernière version en ligne), cache en secours hors-ligne
  const isPage = e.request.mode === 'navigate' || /\.html(\?|$)/.test(url);
  if (isPage) {
    e.respondWith(
      fetch(url, { cache: 'no-cache' })
        .then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Icônes, manifest : cache d'abord
  e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => cached)));
});
