// Offline shell: the app opens without network and shows the last saved queue data.
const CACHE = "mroom-__V__";
const SHELL = ["./", "index.html", "style.css?v=__V__", "app.js?v=__V__", "config.js?v=__V__", "users.js?v=__V__", "favorites.js?v=__V__", "manifest.webmanifest", "icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// Same-origin files: network first, cache as fallback. Queue data is never cached here.
// A saved file is used when the network stays silent, so a bad connection cannot keep the app from opening.
const TIMEOUT = 5000;

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(networkFirst(e.request, url));
});

async function networkFirst(request, url) {
  const page = url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  const saved = await caches.match(request, { ignoreSearch: page });
  try {
    // No limit without a saved copy: a slow answer is then better than none.
    const res = await fetch(request, saved ? { signal: AbortSignal.timeout(TIMEOUT) } : {});
    if (res.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, res.clone());
    }
    return res;
  } catch (err) {
    const fallback = saved || (await caches.match("index.html"));
    if (fallback) return fallback;
    throw err;
  }
}
