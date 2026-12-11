// Offline-Speicher der iPhone-Web-App (nur dort aktiv, auf dem Mac nicht registriert, siehe app.js „Mac oder iPhone“).
// App-Dateien: erst aus dem Netz (damit Änderungen ankommen), ohne Netz aus dem Speicher.
// vendor/ (Brett, Stockfish, 7 MB): aus dem Speicher, nur beim ersten Mal aus dem Netz.
const CACHE = "schach-20261211211630"
const VORAB = ["./", "index.html", "app.js", "app.css", "data/repertoire.js", "data/openings.js", "data/tree.js", "data/quiz.js", "quiz/quiz.js",
  "vendor/chess.js", "vendor/stockfish/stockfish-18-lite-single.js", "vendor/stockfish/stockfish-18-lite-single.wasm"]

self.addEventListener("install", e => {
  // cache: "reload" umgeht den Browser-Zwischenspeicher (GitHub Pages erlaubt 10 min), damit die neue Version
  // wirklich vollständig neu geladen wird und nie alte und neue Dateien gemischt werden
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(VORAB.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()))
})
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})

async function ausNetz(req) {
  const c = await caches.open(CACHE)
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000) // aus China über VPN oft langsam
    // Seitenaufrufe (mode "navigate") lassen sich nicht mit Optionen neu anfragen, das warf bisher immer einen Fehler
    // und lieferte so stets die alte Startseite aus dem Speicher (gefunden 11.12.2026). Darum hier über die Adresse.
    const r = await fetch(req.mode === "navigate" ? req.url : req, {signal: ctl.signal, cache: "no-cache"})
    clearTimeout(t)
    if (r.ok) c.put(req, r.clone())
    return r
  } catch {
    return (await c.match(req, {ignoreSearch: true})) || Response.error()
  }
}
async function ausSpeicher(req) {
  const c = await caches.open(CACHE)
  const hit = await c.match(req)
  if (hit) return hit
  const r = await fetch(req)
  if (r.ok) c.put(req, r.clone())
  return r
}

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url)
  if (e.request.method !== "GET" || url.origin !== location.origin) return  // n8n-Aufrufe gehen direkt
  e.respondWith(url.pathname.includes("/vendor/") ? ausSpeicher(e.request) : ausNetz(e.request))
})
