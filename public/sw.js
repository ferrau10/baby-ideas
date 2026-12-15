/*
 * Baby ideas service worker. It only keeps the app shell (the screens' HTML, scripts, drawings and icons)
 * so the app opens fast. It never touches /api, the partner pages (/j/...), the restore page or any
 * request that is not a plain GET, so no baby data and no private link is ever stored by it.
 */
const CACHE = "baby-ideas-shell-v1";

// Screens that are the same for everyone (the baby's own data is fetched from /api after they open).
const SHELL_PAGES = ["/", "/start", "/skills", "/share", "/settings"];
const STATIC_FILES = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

const OFFLINE_PAGE =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Baby ideas</title></head>' +
  '<body style="margin:0;font-family:system-ui,sans-serif;background:#fffbeb;color:#1e293b"><main style="max-width:28rem;margin:0 auto;padding:3rem 1.25rem;text-align:center">' +
  '<h1 style="font-size:1.25rem">You are offline right now.</h1><p style="color:#475569">Baby ideas needs a connection to find an idea. Nothing is lost. Try again in a moment.</p>' +
  '<p><a href="/" style="display:inline-block;margin-top:1rem;padding:.75rem 1.5rem;border-radius:.75rem;background:#f59e0b;color:#fff;font-weight:600;text-decoration:none">Try again</a></p></main></body></html>';

/** Which requests the worker may answer from its cache. Everything else goes straight to the network. */
function kind(request) {
  if (request.method !== "GET") return null;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return null;
  const path = url.pathname;
  if (request.mode === "navigate") return SHELL_PAGES.includes(path) ? "page" : "other-navigation";
  if (path.startsWith("/_next/static/")) return "immutable";
  if (path.startsWith("/illustrations/") || path.startsWith("/icons/") || path === "/manifest.webmanifest") return "asset";
  return null; // /api, /j, /restore, RSC data requests, anything else
}

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(STATIC_FILES);
  for (const page of SHELL_PAGES) {
    try {
      const res = await fetch(page, { cache: "no-store" });
      if (!res.ok) continue;
      await cache.put(page, res.clone());
      // also keep the scripts and styles this screen needs, so it opens even without a connection
      const html = await res.text();
      const files = new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? []);
      await Promise.all([...files].map((file) => cache.add(file).catch(() => undefined)));
    } catch {
      // offline while installing: the worker still works, it just caches as the app is used
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function staleWhileRevalidate(request, cacheKey) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(cacheKey ?? request);
  const refresh = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(cacheKey ?? request, res.clone());
      return res;
    })
    .catch(() => undefined);
  return cached ?? (await refresh) ?? Response.error();
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const type = kind(request);
  if (!type) return;

  if (type === "page") {
    const path = new URL(request.url).pathname;
    event.respondWith(staleWhileRevalidate(request, path));
  } else if (type === "immutable") {
    event.respondWith(cacheFirst(request));
  } else if (type === "asset") {
    event.respondWith(staleWhileRevalidate(request));
  } else {
    // other screens (an idea, the partner page, restore): always the network; a calm page if there is none
    event.respondWith(
      fetch(request).catch(
        () => new Response(OFFLINE_PAGE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }),
      ),
    );
  }
});
