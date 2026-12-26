// Bump this revision when changing the offline bundle. Leave other projects
// sharing this origin, user data, video range requests and the GLB alone.
const prefix = "heustokenas-study-";
const revision = prefix + "1";
const files = new Set([
  "/", "/favicon.svg", "/site.webmanifest", "/images/icon-192.png", "/images/icon-512.png",
  "/style.css", "/night.css", "/journal.css", "/study.css", "/toast.css",
  "/home.js", "/field.js", "/cast.js", "/i18n.js", "/trail.js", "/journal.js", "/backup.js",
  "/images/breeze.svg", "/images/dial.svg",
  ...["chatgpt","deepseek","claude","gemini","grok","ivory","orbit"].map(n => "/images/cast/" + n + ".webp"),
  "/c-review/", "/c-xiezuo/",
  ...["zhanke", "manmandong-cpp"].flatMap(slug =>
    ["", "app.js", "course.json", "style.css", "favicon.svg"].map(file => "/" + slug + "/" + file)),
  "/unity-learn/", "/unity-learn/site.css", "/unity-learn/glossary.html", "/unity-learn/favicon.svg",
  ...Array.from({ length: 17 }, (_,i) => "/unity-learn/lessons/" + String(i+1).padStart(2, "0") + ".html"),
  ...["how-to","player-walk","walk-limbs"].map(n => "/unity-learn/sample/" + n + ".html")
]);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(revision).then(cache =>
    cache.addAll([...files].map(file => new Request(file, { cache: "reload" })))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== revision).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || req.method !== "GET" || req.headers.has("range")) return;
  const path = url.pathname.replace(/\/index\.html$/, "/");
  if (!files.has(path)) return;
  // Always prefer the deployed version. Only the curated bundle is served offline.
  event.respondWith((async () => {
    try {
      const response = await fetch(req);
      if (response.status < 500) return response;
    } catch { /* Network unavailable, use the last complete release. */ }
    const cache = await caches.open(revision);
    return await cache.match(path) || Response.error();
  })());
});
