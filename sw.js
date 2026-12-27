// Service worker: app-schil offline beschikbaar, data altijd via het netwerk.
const CACHE = "binder-v3";
const SHELL = ["./", "./index.html", "./config.js", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./fonts/BigShouldersDisplay.woff", "./fonts/Barlow-400.woff", "./fonts/Barlow-500.woff", "./fonts/Barlow-600.woff", "./fonts/Barlow-700.woff", "./fonts/BarlowCondensed-500.woff", "./fonts/BarlowCondensed-600.woff", "./fonts/BarlowCondensed-700.woff"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.hostname.endsWith("supabase.co")) return; // data en foto's: nooit uit cache
  if (u.hostname.includes("jsdelivr") || u.pathname.includes("/fonts/")) {
    e.respondWith(caches.open(CACHE).then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }));
    return;
  }
  // app-schil: netwerk eerst, cache als het niet lukt
  e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request)));
});
