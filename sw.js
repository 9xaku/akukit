const name = "akukit-v1";
const files = [
  "./",
  "index.html",
  "styles.css",
  "logo.svg",
  "manifest.webmanifest",
  "icons/192.png",
  "icons/512.png",
  "src/app.js",
  "src/ui.js",
  "src/transition.js",
  "src/regex.worker.js",
  "src/lib/color.js",
  "src/lib/gen.js",
  "src/lib/i18n.js",
  "src/lib/regex.js",
  "src/lib/tools.js",
  "src/tools/design.js",
  "src/tools/extra.js",
  "src/tools/text.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) => cache.addAll(files.map((file) => new Request(file, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("akukit-") && key !== name).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(request.url, { cache: "no-cache" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(name).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) ?? Response.error()),
  );
});
