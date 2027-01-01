// v3414 re-deploy: the script bytes change so every client installs this worker again and re-caches the v3412 files.
// SurveyCAD Pro - SERVICE WORKER (sw.js)
// App code (html/js/css/icons) is cache-first: fast + fully offline.
// Control files (config/*.json) are network-first: the owner's edits to
// settings, users and updates reach online users immediately, and the last
// fetched copy is used offline.
// Updates: the first install activates at once; later versions wait and the
// app asks before reloading (see js/control.js UPDATE banner).
const CACHE_NAME = 'sc-v4178';
// v257 (item 2): the DWG reader files are NOT precached at install - 12.5 MB would stall the in-app update.
// They are cached at runtime by the vendor branch on the first successful DWG import, into the persistent
// 'sc-vendor' cache, so every import after that works offline. flags.json and cadkit_adapt.js (small) stay in APP_FILES.
const APP_FILES = [
  './',
  './index.html',
  './js/b1.js',
  './js/b2.js',
  './js/b3.js',
  './js/b4.js',
  './js/b5.js',
  './js/version.js',
  './manifest.json?v=v4163',
  './privacy.html',
  './css/theme.css?v=v4163',
  './lang/ar.js',
  './lang/zh.js',
  './lang/ru.js',
  './lang/es.js',
  './lang/fa.js',
  './icons/logo.svg',
  './fonts/AmiriQuran-Regular.woff2',
  './fonts/AmiriQuran-Regular.ttf',
  './fonts/NotoNaskhArabic-400-arabic.woff2',
  './fonts/NotoNaskhArabic-400-latin.woff2',
  './fonts/NotoNaskhArabic-700-arabic.woff2',
  './fonts/NotoNaskhArabic-700-latin.woff2',
  './js/dwgworker.js',
  './js/hashworker.js',
  './js/cadkit_adapt.js',
  './js/rbcr.js',
  './i18n/ar.json',
  './i18n/en.json',
  './config/flags.json',
  './reset.html',
  './icons/icon-192.png?v=v4163',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

self.addEventListener('install', e => {
  // v283 (Main 02:22): the install is ATOMIC. One file that still fails after its retries fails the whole
  // install, the half-written cache is deleted, and the running version keeps its cache untouched.
  const put = (cache, u, tries) => fetch(u, { cache: 'no-store' })
    .then(r => { if (!r || !r.ok) throw new Error('fetch failed: ' + u); return cache.put(u, r); })
    .catch(err => tries > 0 ? put(cache, u, tries - 1) : Promise.reject(err));
  // v283+1 (review): Promise.all rejects on the FIRST failure while the other puts are still in flight; deleting
  // the cache then left those puts writing into a cache that no longer existed, which re-created a PARTIAL
  // sc-vNNN. Every put is awaited (allSettled) before anything is deleted, so a failed install leaves no cache.
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const res = await Promise.allSettled(APP_FILES.map(u => put(cache, u, 2)));
    const bad = res.filter(r => r.status === 'rejected');
    if (bad.length) { await caches.delete(CACHE_NAME); throw new Error('install failed: ' + bad.length + ' file(s)'); }
    // v252: a new version NEVER takes over on its own. It waits for the user's tap (SKIP_WAITING).
  })());
});

self.addEventListener('activate', e => {
  // v283: never delete the working version's cache unless the new cache is complete.
  e.waitUntil((async () => {
    let complete = true;
    try {
      const c = await caches.open(CACHE_NAME);
      for (const u of APP_FILES) { const m = await c.match(u); if (!m) { complete = false; break; } }
    } catch (_) { complete = false; }
    if (complete) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== CACHE_NAME && k !== 'sc-vendor' && k !== 'sc-share').map(k => caches.delete(k)));
    } else {
      try { const cs = await self.clients.matchAll({ includeUncontrolled: true }); cs.forEach(c => c.postMessage({ type: 'UPD_INCOMPLETE' })); } catch (_) {}
    }
    await self.clients.claim();
    // v285 (review): activation is the moment the new version really runs. Tell every open page, so the update
    // dialog closes and reloads on this signal instead of waiting for a controllerchange that may never fire.
    if (complete) { try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); cs.forEach(c => c.postMessage({ type: 'UPD_ACTIVE', cache: CACHE_NAME })); } catch (_) {} }
  })());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// Android share sheet (share_target): store shared files, then open the app which imports them
self.addEventListener('fetch', e => {
  if (e.request.method === 'POST' && new URL(e.request.url).pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      let failed = 0;
      try {
        const fd = await e.request.formData();
        const c = await caches.open('sc-share');
        const stamp = Date.now() + '-';
        const tx = [fd.get('title'), fd.get('text'), fd.get('url')].filter(x => typeof x === 'string' && x.trim()).join('\n');
        if (tx) await c.put(new Request('./shared/' + stamp + '0-' + encodeURIComponent('shared-text.txt')), new Response(new Blob([tx], { type: 'text/plain' })));
        let i = 1;
        for (const f of fd.getAll('files')) { if (f && f.name) { try { await c.put(new Request('./shared/' + stamp + (i++) + '-' + encodeURIComponent(f.name)), new Response(f)); } catch (_) { failed++; } } }
      } catch (_) { failed++; }
      return Response.redirect(failed ? './index.html?shared=1&sharefail=' + failed : './index.html?shared=1', 303);
    })());
    return;
  }
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // v252: private download folder is never cached or served by the app
  if (url.pathname.indexOf('/dl-') === 0) return;

  // Control files: network first, cache fallback (owner edits apply online).
  if (url.origin === self.location.origin && url.pathname.includes('/config/')) {
    e.respondWith(
      fetch(e.request).then(resp => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy));
        }
        return resp;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  // Version probe (js/version.js?_=...): always the network, so a stale build can notice a newer one.
  if (url.origin === self.location.origin && url.pathname.endsWith('/js/version.js') && url.searchParams.has('_')) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }

  // Vendor (DWG reader, 8 MB): own persistent cache so app updates never re-download it; works offline after first use.
  if (url.origin === self.location.origin && url.pathname.includes('/vendor/')) {
    e.respondWith(caches.open('sc-vendor').then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }

  // v252: page loads (index.html) are network first with a 4 s limit, then the cached copy. A stale or broken cached page can never stick.
  if (e.request.mode === 'navigate' && url.origin === self.location.origin) {
    e.respondWith(new Promise(res => {
      let done = false;
      const fb = () => caches.match('./index.html', { ignoreSearch: true }).then(c => { if (!done && c) { done = true; res(c); } });
      const t = setTimeout(fb, 4000);
      fetch(e.request.url.split('?')[0], { cache: 'no-store' }).then(r => {
        clearTimeout(t);
        if (r && r.ok) { done = true; const cp = r.clone(); caches.open(CACHE_NAME).then(c => c.put('./index.html', cp)); res(r); } else fb();
      }).catch(() => { clearTimeout(t); fb(); });
    }));
    return;
  }

  // App code: cache first, network fallback.
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(resp => {
        if (resp && resp.ok && url.origin === self.location.origin) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy));
        }
        return resp;
      }).catch(() => {
        /* v3819 (Mando 24 Dec 14:07, via Main): a failed request for a SCRIPT or a STYLESHEET used to be answered with
           index.html. The page then ran HTML as JavaScript, died, and the boot guard fell back to the copy bundled in
           the app (v3099 on the owner's phone). A sub-resource now fails as a sub-resource; only a real navigation
           gets index.html. */
        try {
          const _d = (e.request.destination || '');
          if (_d === 'script' || _d === 'style' || _d === 'worker' || /\.(js|mjs|css)(\?|$)/i.test(url.pathname)) return Response.error();
        } catch (_) { }
        return caches.match('./index.html');
      });
    })
  );
});
