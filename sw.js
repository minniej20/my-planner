// Use the newest files when online, and the saved copy when offline
const files = ["./", "index.html", "theme.css", "script.js", "effects.js", "dashboard.js", "envelope.js", "manifest.json", "icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("planner").then((cache) => cache.addAll(files)));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open("planner").then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
