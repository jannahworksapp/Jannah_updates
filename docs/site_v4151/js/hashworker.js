/* v4065 (Main 00:10, item ٢): the file's own fingerprint - two independent 32-bit hashes over every byte plus the exact
   length, the key the read cache is stored under - used to be computed on the main thread: 86 ms of the open, measured,
   on a 12.7 MB file. The function is copied here character for character from b4.js `_dhash`, so the key it produces is
   the same string, and the work now happens off the main thread. Nothing about the cache changes. */
self.onmessage = function (ev) {
    const ab = ev && ev.data && ev.data.ab;
    if (!ab) { self.postMessage({ hash: '' }); return; }
    const u = new Uint8Array(ab), n = u.length; let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (let i = 0; i < n; i++) { const v = u[i]; h1 ^= v; h1 = (h1 * 16777619) >>> 0; h2 = ((h2 + v) >>> 0); h2 ^= (h2 << 13) >>> 0; h2 = (h2 >>> 17) ^ (h2 << 5); h2 = h2 >>> 0; }
    self.postMessage({ hash: (h1 >>> 0).toString(36) + '.' + (h2 >>> 0).toString(36) + '.' + n.toString(36) });
};
