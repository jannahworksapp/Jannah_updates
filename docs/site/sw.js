// JannahCAD worker shipped inside the APK (v3100).
// It serves the app from its own cache and upgrades itself from the GitHub update channel.
// Worker fetches bypass the shell's asset interception, so the channel is the only network source used.
// v3099: every navigation is answered from the cache this worker owns. The page, config/updates.json and
// /get/ are NEVER proxied to the old origin. A navigation that has nothing cached is not intercepted at all,
// so the shell serves the bundled assets instead.
/* v3262 (Main 17:12): the base is the channel this service worker was served from, so /next/ reads /next/update.json
   instead of the live /site/ manifest. On /site/ it resolves to exactly the same URL as before. */
const UPDATE_BASE = new URL('./', self.location).href;
const MANIFEST = UPDATE_BASE + 'update.json';
const BUNDLED = 'v3279';
const CACHE_NAME = 'sc-v3368';
const META = 'sc-meta';
const CHECK_BUDGET_MS = 4000;
const CHECK_GAP_MS = 15000;
const APP_FILES = [
  './', './index.html', './main.html', './js/b1.js', './js/b2.js', './js/b3.js', './js/b4.js', './js/b5.js',
  './js/version.js', './manifest.json', './css/theme.css', './lang/ar.js', './lang/zh.js',
  './lang/ru.js', './lang/es.js', './lang/fa.js', './icons/logo.svg',
  './fonts/AmiriQuran-Regular.woff2', './fonts/AmiriQuran-Regular.ttf', './js/dwgworker.js',
  './js/cadkit_adapt.js', './js/rbcr.js', './js/v19layout.js', './i18n/ar.json', './i18n/en.json',
  './config/flags.json', './reset.html', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];
let served = '';
let lastCheck = 0;
const readyP = (async () => {
  try { const c = await caches.open(META); const r = await c.match('/served'); served = r ? (await r.text()).trim() : ''; } catch (_) { }
})();
const cname = v => 'sc-' + v;
const num = v => String(v || '').trim().replace(/^[^0-9]*/, '').split('.').map(x => parseInt(x, 10) || 0).reduce((a, b) => a * 1000 + b, 0);
const baseOf = m => String(m.base || UPDATE_BASE).replace(/\/?$/, '/');
/* v3354 (owner defect: the app came back on an older build after ~10 reloads while the new cache was complete):
   the served marker can be missing (a cache wipe, an interrupted activate) and the old code then fell through to any
   cache that happened to hold a shell - including an older build. These two helpers make the newest COMPLETE cache the
   one that answers, and nothing older than it is ever served. */
const vnum = k => /^sc-v(\d+)$/.test(k) ? parseInt(k.slice(4), 10) : -1;
async function newestCached() {
  try {
    const ks = await caches.keys();
    let best = '', bn = -1;
    for (const k of ks) {
      const n = vnum(k); if (n < 0 || n <= bn) continue;
      const c = await caches.open(k);
      const m = await c.match('main.html', { ignoreSearch: true });
      if (!m) continue;
      best = k.slice(3); bn = n;
    }
    return best;
  } catch (_) { return ''; }
}
async function curVer() {
  await readyP;
  if (served) return served;
  const nb = await newestCached();
  if (nb) { served = nb; await metaSet(nb); }
  return served;
}
async function metaSet(v) { try { const c = await caches.open(META); await c.put('/served', new Response(v)); } catch (_) { } }
async function timedFetch(url) {
  const ctl = (typeof AbortController === 'function') ? new AbortController() : null;
  const t = ctl ? setTimeout(() => { try { ctl.abort(); } catch (_) { } }, CHECK_BUDGET_MS) : null;
  try {
    const r = await fetch(url, { cache: 'no-store', mode: 'cors', signal: ctl ? ctl.signal : undefined });
    return r;
  } finally { if (t) clearTimeout(t); }
}
async function manifest() {
  try {
    const r = await timedFetch(MANIFEST + '?_=' + Date.now());
    if (!r || !r.ok) return null;
    const j = await r.json();
    if (!j || !j.version || !Array.isArray(j.files) || !j.files.length) return null;
    return j;
  } catch (_) { return null; }
}
async function installVersion(m) {
  try {
    const c = await caches.open(cname(m.version));
    const base = baseOf(m);
    /* v3368-fix: every file gets a 20 s deadline, and the download runs in chunks of 8 instead of firing all
       148 at once. A stalled download can no longer hold the install event open (which left the worker
       'installing' and made the next navigation never commit), and a phone network can finish the install. */
    const oneFile = f => fetch(base + f, { cache: 'no-store', mode: 'cors', signal: (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(20000) : undefined }).then(async r => {
      if (!r || !r.ok) throw new Error(f);
      // rebuild the response so it carries no channel URL: a stored cross-origin response makes the
      // page resolve its relative URLs against the channel origin, which the app's own CSP blocks
      const body = await r.blob();
      const h = new Headers();
      r.headers.forEach((v, k) => { if (k !== 'content-encoding' && k !== 'content-length') h.set(k, v); });
      return c.put(f, new Response(body, { status: 200, statusText: 'OK', headers: h }));
    });
    const res = [];
    for (let fi = 0; fi < m.files.length; fi += 8) {
      const batch = await Promise.allSettled(m.files.slice(fi, fi + 8).map(oneFile));
      for (let bi = 0; bi < batch.length; bi++) res.push(batch[bi]);
    }
    if (res.some(x => x.status === 'rejected')) { await caches.delete(cname(m.version)); return false; }
    const idx = m.files.filter(f => /(^|\/)index\.html$/.test(f))[0];
    if (idx) { const r = await c.match(idx); if (r) await c.put('./', r.clone()); }
    served = m.version; await metaSet(m.version);
    // drop older versions now that a newer one is complete
    try {
      const ks = await caches.keys();
      const keep = [cname(served), META, 'sc-vendor', 'sc-share'];
      await Promise.all(ks.filter(k => k.indexOf('sc-') === 0 && k.indexOf('sc-live-') !== 0 && keep.indexOf(k) < 0).map(k => caches.delete(k)));
    } catch (_) { }
    try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); cs.forEach(x => x.postMessage({ type: 'UPD_ACTIVE', cache: cname(m.version) })); } catch (_) { }
    return true;
  } catch (_) { return false; }
}
// called on every navigation, never blocking the response: if the channel has a strictly greater version,
// download it and it is served from the next load on
async function checkChannel() {
  await readyP;
  if (Date.now() - lastCheck < CHECK_GAP_MS) return;
  lastCheck = Date.now();
  const m = await manifest();
  if (!m) return;
  if (!(num(m.version) > num(served || BUNDLED))) return;
  await installVersion(m);
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await readyP;
    const m = await manifest();
    if (m && num(m.version) >= num(BUNDLED) && await installVersion(m)) { await self.skipWaiting(); return; }
    // channel missing or older than this build: take over, then step aside in activate
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    await readyP;
    if (!served) { const nb0 = await newestCached(); if (nb0) { served = nb0; await metaSet(nb0); } }
    if (!served) {
      /* v3189 (Main 14:35, the v3099 dead end): this branch used to unregister the worker and delete its caches whenever
         nothing was cached yet - one failed download on one launch left the device with no worker at all, so no later
         launch could ever check the channel again and the app stayed on the bundled build forever. The worker now stays
         registered: it tries the channel immediately, and if that fails it stays passive and retries on every launch. */
      const m0 = await manifest();
      if (m0 && num(m0.version) >= num(BUNDLED) && await installVersion(m0)) {
        try { await self.clients.claim(); } catch (_) { }
      }
      return;
    }
    const keep = [cname(served), META, 'sc-vendor', 'sc-share'];
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.indexOf('sc-') === 0 && k.indexOf('sc-live-') !== 0 && keep.indexOf(k) < 0).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let u; try { u = new URL(e.request.url); } catch (_) { return; }
  if (u.origin !== self.location.origin) return;
  const p = u.pathname;
  if (e.request.mode === 'navigate') {
    // no cached version yet: do not intercept, so the shell serves the bundled assets - but still check the channel,
    // otherwise a device with nothing cached never learns that a newer build exists (v3189)
    if (!served) { e.waitUntil(checkChannel()); }
    e.waitUntil(checkChannel());
    e.respondWith((async () => {
      const v = await curVer();
      if (!v) return fetch(e.request);
      const c = await caches.open(cname(v));
      const isMain = /\/main\.html$/.test(p);
      const hit = isMain ? (await c.match('main.html', { ignoreSearch: true })) : ((await c.match('./', { ignoreSearch: true })) || (await c.match('index.html', { ignoreSearch: true })));
      if (hit) return hit;
      /* v3337 (Main 04:01): a served version whose cache has no main.html yet used to unregister the worker and answer a
         page that reloaded itself immediately. Measured on v3336: a second reload at 4.5-4.7 s after every update. Now the
         request goes to the network first, then to any cache that holds the shell; nothing is unregistered and no page
         reloads itself. */
      try {
        const net = await fetch(e.request, { cache: 'no-store' });
        if (net && net.ok) return net;
      } catch (_) { }
      try {
        const keys = await caches.keys();
        const vn = num(v);
        for (const k of keys) {
          if (vnum(k) >= 0 && vnum(k) < vn) continue; /* v3354: never answer with an older build than the one we are on */
          const cc = await caches.open(k);
          const m = (await cc.match('main.html', { ignoreSearch: true })) || (await cc.match('./', { ignoreSearch: true })) || (await cc.match('index.html', { ignoreSearch: true }));
          if (m) return m;
        }
      } catch (_) { }
      try { return await fetch(e.request); } catch (_) { }
      return new Response('<!doctype html><meta charset="utf-8"><title>JannahCAD</title><p>JannahCAD is offline. Reopen the app when the connection returns.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    })());
    return;
  }
  if (p.endsWith('/js/version.js')) {
    /* v3135 (Main 09:48): the update check compares the version it reads here with the running one. Answering it from this
       worker's cache made that comparison always equal, so an open session never saw a new publish. Network first (no-store,
       cache-busted); the cached copy is only the offline fallback. */
    e.respondWith((async () => {
      await readyP;
      try {
        const r = await fetch(u.origin + p + '?_sw=' + Date.now(), { cache: 'no-store' });
        if (r && r.ok) return r;
      } catch (_) { }
      try { const c = await caches.open(cname(served)); const hit = await c.match('js/version.js', { ignoreSearch: true }); if (hit) return hit; } catch (_) { }
      return new Response('', { status: 503, statusText: 'not cached' });
    })());
    return;
  }
  e.respondWith((async () => {
    const av = await curVer();
    if (!av) return new Response('', { status: 503, statusText: 'not cached' });
    const c = await caches.open(cname(av));
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    if (p.indexOf('/vendor/') >= 0) {
      const vc = await caches.open('sc-vendor');
      const v = await vc.match(e.request);
      if (v) return v;
    }
    // never proxy an app file, config/updates.json or /get/ to the old origin
    return new Response('', { status: 503, statusText: 'not cached' });
  })());
});
