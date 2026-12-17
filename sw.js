/* 17/12: deixa a previsão instalável e abrindo mesmo sem sinal na praia.
   Sempre tenta a rede primeiro; só usa a cópia guardada quando a internet falha. Vídeos e fotos de onda não são guardados. */
const CACHE = "dronesaqua-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  const pagina = r.mode === "navigate" && /\/previsao\//.test(u.pathname);
  const base = /\.(css|js|woff|png)$/.test(u.pathname) && !u.pathname.startsWith("/midia/");
  if (!pagina && !base) return;
  const chave = u.pathname;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(chave, c)); }
    return res;
  }).catch(() => caches.open(CACHE).then(k => k.match(chave)).then(m => m || Response.error())));
});
