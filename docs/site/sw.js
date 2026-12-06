// JannahCAD worker shipped inside the APK.
// It serves the app from its own cache and updates only from the GitHub update channel.
// Worker fetches bypass the shell's asset interception, so the channel is the only network source used.
const UPDATE_BASE = 'https://jannahworksapp.github.io/Jannah_updates/site/';
const MANIFEST = UPDATE_BASE + 'update.json';
const BUNDLED = 'v3098';
const META = 'sc-meta';
const APP_FILES = [
  './', './index.html', './js/b1.js', './js/b2.js', './js/b3.js', './js/b4.js', './js/b5.js',
  './js/version.js', './manifest.json', './css/theme.css', './lang/ar.js', './lang/zh.js',
  './lang/ru.js', './lang/es.js', './lang/fa.js', './icons/logo.svg',
  './fonts/AmiriQuran-Regular.woff2', './fonts/AmiriQuran-Regular.ttf', './js/dwgworker.js',
  './js/cadkit_adapt.js', './js/rbcr.js', './i18n/ar.json', './i18n/en.json',
  './config/flags.json', './reset.html', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];
let served = '';
const readyP = (async () => {
  try { const c = await caches.open(META); const r = await c.match('/served'); served = r ? (await r.text()).trim() : ''; } catch (_) { }
})();
const cname = v => 'sc-' + v;
const num = v => String(v || '').trim().replace(/^[^0-9]*/, '').split('.').map(x => parseInt(x, 10) || 0).reduce((a, b) => a * 1000 + b, 0);
const baseOf = m => String(m.base || UPDATE_BASE).replace(/\/?$/, '/');
async function metaSet(v) { try { const c = await caches.open(META); await c.put('/served', new Response(v)); } catch (_) { } }
async function manifest() {
  try {
    const r = await fetch(MANIFEST + '?_=' + Date.now(), { cache: 'no-store', mode: 'cors' });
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
    const res = await Promise.allSettled(m.files.map(f =>
      fetch(base + f, { cache: 'no-store', mode: 'cors' }).then(async r => {
        if (!r || !r.ok) throw new Error(f);
        // rebuild the response so it carries no channel URL: a stored cross-origin response makes the
        // page resolve its relative URLs against the channel origin, which the app's own CSP blocks
        const body = await r.blob();
        const h = new Headers();
        r.headers.forEach((v, k) => { if (k !== 'content-encoding' && k !== 'content-length') h.set(k, v); });
        return c.put(f, new Response(body, { status: 200, statusText: 'OK', headers: h }));
      })));
    if (res.some(x => x.status === 'rejected')) { await caches.delete(cname(m.version)); return false; }
    const idx = m.files.filter(f => /(^|\/)index\.html$/.test(f))[0];
    if (idx) { const r = await c.match(idx); if (r) await c.put('./', r.clone()); }
    served = m.version; await metaSet(m.version);
    try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); cs.forEach(x => x.postMessage({ type: 'UPD_ACTIVE', cache: cname(m.version) })); } catch (_) { }
    return true;
  } catch (_) { return false; }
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
    if (!served) {
      try { await self.registration.unregister(); } catch (_) { }
      try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.indexOf('sc-') === 0).map(k => caches.delete(k))); } catch (_) { }
      try {
        const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const c of cs) { try { c.navigate(c.url); } catch (_) { } }
      } catch (_) { }
      return;
    }
    const keep = [cname(served), META, 'sc-vendor', 'sc-share'];
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => keep.indexOf(k) < 0).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
let upgrading = false;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let u; try { u = new URL(e.request.url); } catch (_) { return; }
  if (u.origin !== self.location.origin) return;
  const p = u.pathname;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      await readyP;
      const m = await manifest();
      if (m && num(m.version) > num(served || BUNDLED)) { await installVersion(m); }
      if (!served) { try { return await fetch(e.request); } catch (_) { return new Response('', { status: 503 }); } }
      const c = await caches.open(cname(served));
      const hit = (await c.match('./', { ignoreSearch: true })) || (await c.match('index.html', { ignoreSearch: true }));
      if (hit) return hit;
      try { return await fetch(e.request); } catch (_) { return new Response('', { status: 503 }); }
    })());
    return;
  }
  if (p.endsWith('/js/version.js') && u.searchParams.has('_')) {
    e.respondWith((async () => {
      await readyP;
      const c = await caches.open(cname(served));
      const hit = await c.match('js/version.js', { ignoreSearch: true });
      return hit || fetch(e.request);
    })());
    return;
  }
  if (p.includes('/vendor/')) {
    e.respondWith(readyP.then(() => caches.open('sc-vendor').then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; })))));
    return;
  }
  e.respondWith(readyP.then(() => caches.open(cname(served)).then(c => c.match(e.request, { ignoreSearch: true }).then(m => m || (served ? fetch(e.request) : new Response('', { status: 503 }))))));
});
