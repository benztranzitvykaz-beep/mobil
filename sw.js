"use strict";
// Service worker: offline provoz aplikace (cache-first). Při změně souborů zvyšte číslo ve verzi cache.
// Požadavky na jiný server (adresa Google Apps Script) a všechny POST se nezachytávají ani necachují:
// obsluha fetch níže se jich netýká.
const CACHE = "vykaz-mobil-v4";
const SOUBORY = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r))
  );
});
