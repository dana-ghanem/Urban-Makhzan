/*
 * Urban Makhzan admin — offline support.
 *
 * Keeps the admin pages and their code on this computer so the admin opens
 * without an internet connection. Content itself is kept in IndexedDB by the
 * app (lib/admin/localStore.ts) and uploaded when the connection returns.
 * Registered with scope /adchanges/ only; the public website is not affected.
 */
const CACHE = "um-admin-v2";
const PAGES = [
  "/adchanges/dashboard",
  "/adchanges/login",
  "/adchanges/sites",
  "/adchanges/sites/edit",
  "/adchanges/articles",
  "/adchanges/articles/edit",
  "/adchanges/publications",
  "/adchanges/publications/edit",
  "/adchanges/projects",
  "/adchanges/projects/edit",
];
const ASSETS = /\/_next\/static\/[^"'\\\s)]+/g;

async function cachePage(cache, path) {
  const res = await fetch(path, { credentials: "same-origin" });
  if (!res.ok) return;
  await cache.put(path, res.clone());
  const html = await res.text();
  const assets = [...new Set(html.match(ASSETS) || [])];
  await Promise.all(assets.map((a) => cache.match(a).then((hit) => hit || cache.add(a)).catch(() => {})));
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(PAGES.map((p) => cachePage(cache, p).catch(() => {})))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("um-admin-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Admin pages: network first (always fresh when online), cached copy when offline.
  if (req.mode === "navigate" && url.pathname.startsWith("/adchanges")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(url.pathname, res.clone()));
          return res;
        })
        .catch(async () => (await caches.match(url.pathname)) || (await caches.match("/adchanges/dashboard")) || Response.error()),
    );
    return;
  }

  // Build files never change once published: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Logo, map outlines and other small public files: cached copy, refreshed in the background.
  if (/^\/(brand|geo|vendor)\//.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (c) => {
        const hit = await c.match(req);
        const fresh = fetch(req)
          .then((res) => {
            if (res.ok) c.put(req, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || fresh;
      }),
    );
  }
});
