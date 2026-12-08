// Papatya's service worker (docs/PLAN.md 6, step 5).
//
// - Pages always come from the network, so the learner's data is never kept
//   here. When there is no connection, a friendly offline page shows instead.
// - The app's static files (/_next/static, icons) are cached as they load, so
//   the app opens fast. Their names change on every deploy, so a cached file
//   never goes stale; old ones are trimmed.
// - Push notifications (reminders) show here; tapping one opens or focuses
//   Papatya at the page it points to.
//
// Bump VERSION when this file changes how caching works: it clears old caches.

const VERSION = "v1";
const CACHE = `lumio-static-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAX_ENTRIES = 300;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Cache the offline page and the static files it needs to look right.
      const response = await fetch(OFFLINE_URL, { cache: "reload" });
      if (!response.ok) throw new Error(`Offline page: ${response.status}`);
      const html = await response.clone().text();
      await cache.put(OFFLINE_URL, response);
      const assets = new Set(
        Array.from(
          html.matchAll(/"(\/_next\/static\/[^"?#\\]+)"/g),
          (m) => m[1],
        ),
      );
      await cache.addAll([...assets, "/icons/icon-192.png"]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("lumio-") && name !== CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const offline = await caches.match(OFFLINE_URL);
        return offline ?? Response.error();
      }),
    );
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(cacheFirst(request, event));
  }
});

async function cacheFirst(request, event) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    event.waitUntil(
      caches.open(CACHE).then(async (cache) => {
        await cache.put(request, copy);
        await trim(cache);
      }),
    );
  }
  return response;
}

/** Drops the oldest entries once the cache holds more than MAX_ENTRIES. */
async function trim(cache) {
  const keys = await cache.keys();
  const extra = keys.length - MAX_ENTRIES;
  for (const key of keys.slice(0, Math.max(0, extra))) {
    if (new URL(key.url).pathname !== OFFLINE_URL) await cache.delete(key);
  }
}

// Push (docs/PLAN.md 3.5): the server sends { title, body, url, tag }.
self.addEventListener("push", (event) => {
  let message = { title: "Papatya", body: "", url: "/" };
  try {
    message = { ...message, ...event.data.json() };
  } catch {
    // Not JSON: show the default.
  }
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      tag: message.tag,
      icon: "/icons/icon-192.png",
      // A white silhouette: Android draws the badge from its alpha only.
      badge: "/icons/badge-96.png",
      data: { url: message.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(
    event.notification.data?.url ?? "/",
    self.location.origin,
  );
  // Only ever open Papatya's own pages.
  const url = target.origin === self.location.origin ? target.href : "/";
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const open = windows.find((w) => w.url.startsWith(self.location.origin));
      if (open) {
        await open.focus();
        return open.navigate(url);
      }
      return self.clients.openWindow(url);
    })(),
  );
});
