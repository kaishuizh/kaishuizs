const CACHE_NAME = "kaishui-pwa-v1";
const APP_SHELL = new URL("./", self.location).toString();

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try { await cache.add(new Request(APP_SHELL, {cache:"reload"})); } catch (e) {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("kaishui-pwa-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(APP_SHELL, response.clone());
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request) || await caches.match(APP_SHELL);
        return cached || new Response("KAISHUI 暂时无法连接网络，请检查网络后重试。", {
          status: 503, headers: {"Content-Type":"text/plain; charset=utf-8"}
        });
      }
    })());
  }
});
