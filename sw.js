// Kleine Entdecker – Offline-Speicher
// Bei jeder Änderung an der App die Versionsnummer erhöhen, damit Handys die neue Version laden.
const CACHE = 'kleine-entdecker-v16';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './malbuch.pdf',
  './weihnachten.pdf',
  './tiere.pdf',
  './fahrzeuge.pdf',
  './essen.pdf',
  './natur.pdf',
  './meer.pdf',
  './spielzeug.pdf',
  './prinzessin.pdf',
  './dinos.pdf',
  './hunde.pdf',
  './mandalas.pdf',
  './sounds/hund.mp3',
  './sounds/katze.mp3',
  './sounds/kuh.mp3',
  './sounds/schwein.mp3',
  './sounds/schaf.mp3',
  './sounds/hahn.mp3',
  './sounds/huhn.mp3',
  './sounds/frosch.mp3',
  './sounds/biene.mp3',
  './sounds/rabe.mp3',
  './sounds/spatz.mp3'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Schriftart von Google: einmal laden, dann offline aus dem Speicher
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
        c.put(req, res.clone());
        return res;
      }).catch(() => hit)))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // App-Seite: erst Netz (für Updates), sonst Speicher
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache' }).then(res => {
        const copy = res.clone();
        if (res.ok) caches.open(CACHE).then(c => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Alles andere: erst Speicher, sonst Netz
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
