// Damit Schwimmbutz auch ohne Internet startet. Neue Versionen aus dem Netz haben immer Vorrang.
const SPEICHER = "schwimmbutz-web-v12";
const DATEIEN = ["./", "style.css", "app.js", "rezepte.js", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "favicon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith("schwimmbutz-web") && x !== SPEICHER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;      // Wetter usw. nie speichern
  e.respondWith((async () => {
    const alt = () => caches.match(e.request, {ignoreSearch: true});
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), 4000);
    try {
      const r = await fetch(e.request.url, {signal: ab.signal, cache: "no-cache"});
      if (r.ok){ const k = r.clone(); e.waitUntil(caches.open(SPEICHER).then(c => c.put(u.pathname.endsWith("/index.html") ? "./" : e.request.url.split("?")[0], k))); return r; }
      return (await alt()) || r;
    } catch(x){ return (await alt()) || (await caches.match("./")) || Response.error(); }
    finally { clearTimeout(t); }
  })());
});
