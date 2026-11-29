const CACHE_NAME = "kotis-v3";
const FONT_CACHE = "kotis-fonts-v2";
const STATIC_ASSETS = [
  "/",
  "/connexion",
  "/inscription",
  "/offline",
  "/offline.html",
  "/manifest.json",
  "/image/logo.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(STATIC_ASSETS.map((asset) => cache.add(asset)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== FONT_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const reqUrl = new URL(event.request.url);
  // Ignore cross-origin requests (e.g. Google avatars, external CDNs) and API/Supabase calls
  if (reqUrl.origin !== self.location.origin) return;
  if (reqUrl.pathname.startsWith("/api/") || reqUrl.pathname.startsWith("/_next/")) return;

  // Network-first for same-origin pages & local assets
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          const offline = await caches.match("/offline");
          if (offline) return offline;
        }
        return Response.error();
      })
  );
});

// Push notifications handler
self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {
    title: "Kotis Épargne",
    body: "Nouvelle notification",
    url: "/tableau-de-bord",
    tag: "kotis-notif",
    actions: [],
  };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    data.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-96.png",
      tag: data.tag || "kotis-notif",
      data: { url: data.url || "/tableau-de-bord" },
      actions: data.actions || [],
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/tableau-de-bord";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(url) && "focus" in client) {
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
