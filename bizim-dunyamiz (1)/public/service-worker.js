/* Bizim Dünyamız — Service Worker
   Strateji:
   - App shell + statik varlıklar: cache-first (offline çalışır)
   - Google Fonts: cache-first (stale-while-revalidate benzeri)
   - AI çağrıları (api.anthropic.com) ve diğer API'ler: NETWORK-ONLY (asla cache'lenmez)
*/
const CACHE = "bizimdunyamiz-v1";
const SHELL = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  // Dayanıklı precache: bir varlık eksik/404 olsa bile install başarısız olmaz (addAll tek hatada reddeder)
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);

  // 1) API / AI istekleri → ASLA cache'leme (gizlilik + tazelik)
  if (url.hostname === "api.anthropic.com" || url.pathname.startsWith("/api/")) {
    return; // tarayıcı doğrudan ağdan alır
  }

  // 2) Yalnızca GET cache'lenir
  if (e.request.method !== "GET") return;

  // 3) Google Fonts → cache-first
  if (url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com")) {
    e.respondWith(
      caches.open(CACHE).then(async (c) => {
        const hit = await c.match(e.request);
        if (hit) return hit;
        const res = await fetch(e.request);
        c.put(e.request, res.clone());
        return res;
      })
    );
    return;
  }

  // 4) Uygulama varlıkları → cache-first, ağ yedek; offline'da shell'e düş
  e.respondWith(
    caches.match(e.request).then((hit) =>
      hit ||
      fetch(e.request)
        .then((res) => {
          if (res.ok && url.origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => caches.match("/index.html"))
    )
  );
});
