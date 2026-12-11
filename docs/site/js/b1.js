/* v3151 (Main 10:54): no destructive action may be silent. Every delete prints what went and the count after,
   in the UI language, with ASCII digits in Arabic. */
/* v3155 (Main 11:25): ONE Arabic count rule for every save and delete line. Arabic agrees with the number, not with
   a plural suffix: 1 and 2 carry no numeral, 3-10 take the plural, 11 and up go back to the singular accusative. */
/* v3334 (Main 03:18): nothing may write SC_Drawings or SurveyCAD_Backup before the user opens a board or before the
   recovery question is answered. Measured on v3332: the home screen re-saved the board it loaded at start-up and the
   stored record fell 775 -> 539 -> 433 bytes while the recovery prompt was still on screen. The gate below drops every
   such write until one of the settle events happens (recovery answered, drawing opened or created, real edit, Save). */
(function () {
    try {
        if (window.SC_bootGate) return;
        window.SC_bootGate = 1;
        window.SC_bootLocked = true;
        window.SC_bootSaveAllowed = false;
        window.SC_blockedWrites = 0;
        var K = { SC_Drawings: 1, SurveyCAD_Backup: 1 };
        var si = Storage.prototype.setItem;
        /* v3338 (Main 03:47): while the boot is locked, a write is still allowed when it does not lower the record it
           replaces. That lets the app's own durable copy be mirrored back into localStorage (the case where the kill lost
           the localStorage write) and keeps blocking every write that would shrink the saved board. */
        Storage.prototype.setItem = function (k, v) {
            try {
                if (window.SC_bootLocked && K[k]) {
                    var allow = false;
                    try {
                        var nv = JSON.parse(String(v));
                        var ov = null; try { ov = JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { }
                        var nn = (nv && nv.list && nv.current && nv.list[nv.current]) ? ((nv.list[nv.current].entities) || []).length
                               : ((nv && nv.entities) ? nv.entities.length : 0);
                        var oo = (ov && ov.list && ov.current && ov.list[ov.current]) ? ((ov.list[ov.current].entities) || []).length
                               : ((ov && ov.entities) ? ov.entities.length : -1);
                        var nmv = (nv && nv.current) ? String(nv.current) : null;
                        if (nn > 0 && nn > oo && window.SC_bootName && nmv === window.SC_bootName) allow = true;
                    } catch (_) { }
                    if (!allow) {
                        window.SC_blockedWrites++;
                        window.SC_lastBlocked = { k: k, len: String(v).length, t: Date.now() };
                        return;
                    }
                    window.SC_mirrorWrote = (window.SC_mirrorWrote || 'allowed@boot:' + String(v).length);
                }
            } catch (_) { }
            return si.apply(this, arguments);
        };
        /* v3336 (Main 03:41): after a hard kill the localStorage copy can be gone while the device copy survived, and the
           board was shown from IndexedDB alone. Once the recovery state is settled the mirror is written back from the
           accepted record, so the saved drawing never lives in one store only. */
        /* v3337 (Main 03:47): the mirror reads the device copy itself and writes it into localStorage, so it does not
           depend on the async boot adoption. Measured on v3336: in the no-prompt path localStorage stayed null because the
           adoption promise had not set the accepted record when the mirror ran. */
        /* v3340 (Main 05:13): ONE rule for every copy captured at boot. Once the session has made a real edit (the same
           signal a delete produces - saveHistory or an Undo/Redo), neither the record accepted at boot (SC_bootAccepted)
           nor the boot seed (SC_storeSeed) may be used to write over the current record again. The rule lives here, in one
           predicate, and every reader of a boot copy calls it: SC_bootMirror below and store() in b5.js. It is read at the
           point the DATA is chosen, so a saved setItem reference or a merged store() cannot walk past it. */
        window.SC_editSession = function () { try { window.SC_editedSession = 1; } catch (_) { } };
        /* v3340 (Main 05:15): the COUNT a save wrote is authoritative, not the length of the array beside it. A record that
           says 1 item and carries 2 is self-contradicting (the 200 ms tick used to write exactly that); on the way in, the
           array is cut to the count, so neither the boot, nor the adoption that picks the largest record, nor an open can
           take the longer array as the truth. Big records keep their count in items with an empty array and are untouched. */
        window.SC_recFix = function (rec) {
            try {
                if (!rec || rec.big || !Array.isArray(rec.entities)) return rec;
                if (typeof rec.items === 'number' && rec.entities.length > rec.items) {
                    rec.entities = rec.entities.slice(0, rec.items);
                    if (Array.isArray(rec.idTags) && rec.idTags.length > rec.items) rec.idTags = rec.idTags.slice(0, rec.items);
                    window.SC_cntTrimmed = (window.SC_cntTrimmed || 0) + 1;
                }
            } catch (_) { }
            return rec;
        };
        /* v3348 (Main 07:16): the delete marker survives a hard kill but the list write can be lost, so the profile can come
           back holding a drawing the user deleted. The marker is the authority: at boot any record whose name carries the
           marker and whose own updatedAt is not newer than it is dropped from the list, in both stores. A record saved
           after the delete is newer than the marker and stays. */
        /* v3350 (Main 07:40): nothing is built or shown before the durable tombstone has been read. The read starts as soon
           as the durable module exists, every list-building entry waits for it with a 400 ms ceiling, then the purge runs
           synchronously in both stores and the build proceeds. No spinner, no placeholder, no layout change: until it is
           ready the list is simply not drawn. The measured wait is kept in SC_markWaitMs and the ceiling count in SC_markCapHit. */
        window.SC_markDone = false; window.SC_markWaitMs = null; window.SC_markCapHit = 0; window.SC_markPromise = null; window.SC_markT0 = Date.now();
        window.SC_markStart = function () {
            if (window.SC_markPromise) return window.SC_markPromise;
            try { if (window.SC_durable && SC_durable.get) { window.SC_markT0 = Date.now(); window.SC_markPromise = SC_durable.get('SC_Deleted'); } } catch (_) { }
            return window.SC_markPromise;
        };
        try { window.SC_markStart(); } catch (_) { }
        try { var _mkPoll = setInterval(function () { if (window.SC_markPromise || Date.now() - window.SC_markT0 > 400) clearInterval(_mkPoll); else window.SC_markStart(); }, 10); } catch (_) { }
        window.SC_markWait = function (cb) {
            var done = false;
            function fin(hit) {
                if (done) return; done = true;
                if (hit) window.SC_markCapHit = (window.SC_markCapHit || 0) + 1;
                try { window.SC_markWaitMs = Date.now() - window.SC_markT0; } catch (_) { }
                try { if (window.SC_purgeDeleted) window.SC_purgeDeleted(); } catch (_) { }
                window.SC_markDone = true;
                try { cb(); } catch (_) { }
            }
            setTimeout(function () { fin(true); }, 3000); /* v3350: the ceiling is 3000 ms per Main; the read measured 675 ms */
            var pr = null; try { pr = window.SC_markStart(); } catch (_) { pr = null; }
            if (pr && pr.then) {
                pr.then(function (r) {
                    try {
                        var o = JSON.parse(r || 'null') || {}, l = JSON.parse(localStorage.getItem('SC_Deleted') || '{}') || {}, ch = false;
                        Object.keys(o).forEach(function (k) { if (!(+l[k] >= +o[k])) { l[k] = o[k]; ch = true; } });
                        if (ch) localStorage.setItem('SC_Deleted', JSON.stringify(l));
                    } catch (_) { }
                    fin(false);
                }).catch(function () { fin(true); });
            } else fin(true);
        };
        window.SC_purgeDeleted = function () {
            try {
                var dm = (window.SC_delMarkGet ? SC_delMarkGet() : {});
                if (!dm || !Object.keys(dm).length) return false;
                var o = null; try { o = JSON.parse(localStorage.getItem('SC_Drawings') || 'null'); } catch (_) { o = null; }
                if (!o || !o.list) return false;
                var ch = false;
                Object.keys(o.list).forEach(function (k) {
                    var r = o.list[k] || {}, t = +(r.updatedAt || r.at || r.ts || 0);
                    if (dm[k] && (!t || t <= +dm[k])) { try { delete o.list[k]; } catch (_) { } ch = true; }
                });
                if (!ch) return false;
                if (o.current && !o.list[o.current]) { var ks = Object.keys(o.list); o.current = ks.length ? ks[0] : null; }
                var js = JSON.stringify(o);
                var was = window.SC_bootLocked; window.SC_bootLocked = false;
                try {
                    si.call(localStorage, 'SC_Drawings', js);
                    try { if (window.SC_durable && SC_durable.putStrict) SC_durable.putStrict('SC_Drawings', js).catch(function () { }); else if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Drawings', js).catch(function () { }); } catch (_) { }
                    window.SC_purgedDeleted = true;
                } finally { window.SC_bootLocked = was; }
                return true;
            } catch (_) { return false; }
        };
        /* v3350 (Main 07:37): the timer landed at about 2.6 s, so the list held a deleted name for the first frames of every
           open. The filter now runs synchronously here, while b1 is parsed and before b2..b5 and before the app renders, and
           again on the timer and after the durable marker merge. */
        try { window.SC_purgeDeleted(); } catch (_) { }
        try { setTimeout(function () { try { window.SC_purgeDeleted(); } catch (_) { } }, 0); } catch (_) { }
        window.SC_bootCopyAllowed = function () { return window.SC_editedSession !== 1; };
        window.SC_bootMirror = function () {
            try {
                if (!window.SC_bootCopyAllowed()) return false;
                var nm = null, want = 0, raw = null;
                /* v3345 (Main 07:12): names the user deleted or renamed away are never restored from an older copy. */
                var _dm = (window.SC_delMarkGet ? SC_delMarkGet() : {});
                try { if (window.SC_durable && SC_durable.get) SC_durable.get('SC_Deleted').then(function (d2) { try { var o2 = JSON.parse(d2 || 'null') || {}, l = JSON.parse(localStorage.getItem('SC_Deleted') || '{}') || {}, ch = false; Object.keys(o2).forEach(function (k) { if (!(+l[k] >= +o2[k])) { l[k] = o2[k]; ch = true; } }); if (ch) localStorage.setItem('SC_Deleted', JSON.stringify(l)); try { if (window.SC_purgeDeleted) window.SC_purgeDeleted(); } catch (_) { } } catch (_) { } }).catch(function () { }); } catch (_) { }
                if (window.SC_durable && SC_durable.get) {
                    Promise.race([Promise.resolve().then(function () { return SC_durable.get('SC_Drawings'); }),
                        new Promise(function (res) { setTimeout(function () { res(null); }, 2200); })]).then(function (r) {
                        try {
                            if (!r) return;
                            var o = JSON.parse(r); var n = (o && o.current) ? o.current : null;
                            var e2 = (o && n && o.list && o.list[n]) ? (o.list[n].entities || []) : [];
                            if (!n || !e2.length) return;
                            if (_dm[n]) return;
                            var ls = null; try { ls = JSON.parse(localStorage.getItem('SC_Drawings') || 'null'); } catch (_) { }
                            var have = (ls && ls.list && ls.list[n] && ls.list[n].entities) ? ls.list[n].entities.length : -1;
                            if (e2.length <= have) return;
                            var was = window.SC_bootLocked; window.SC_bootLocked = false;
                            try {
                                si.call(localStorage, 'SC_Drawings', r);
                                window.SC_mirrorWrote = n + ':' + e2.length;
                            } finally { window.SC_bootLocked = was; }
                        } catch (_) { }
                    }).catch(function () { });
                }
                var ac = window.SC_bootAccepted;
                if (ac && ac.rec && ac.n && ac.name && !_dm[ac.name]) {
                    var cur0 = null; try { cur0 = JSON.parse(localStorage.getItem('SC_Drawings') || 'null'); } catch (_) { }
                    if (!cur0 || typeof cur0 !== 'object' || !cur0.list || typeof cur0.list !== 'object') cur0 = { current: ac.name, list: {} };
                    var have0 = (cur0.list[ac.name] && cur0.list[ac.name].entities) ? cur0.list[ac.name].entities.length : -1;
                    if (ac.n > have0) {
                        cur0.list[ac.name] = ac.rec; cur0.current = ac.name;
                        var was2 = window.SC_bootLocked; window.SC_bootLocked = false;
                        try { si.call(localStorage, 'SC_Drawings', JSON.stringify(cur0)); window.SC_mirrorWrote = ac.name + ':' + ac.n; }
                        finally { window.SC_bootLocked = was2; }
                    }
                }
                return true;
            } catch (_) { return false; }
        };
        /* v3337 (Main 03:57): after a silent restore the board on screen must equal the durable record, without waiting
           for the user to save. Measured on v3336: the screen held 2 items while SC_Drawings held 1 and the second item
           lived only in SC_Recovery. This writes the live board into SC_Drawings in both stores when it holds more. */
        window.SC_bootCommitBoard = function () {
            try {
                if (typeof entities === 'undefined' || !entities || !entities.length) return false;
                if (!(window.SC_dwg && window.SC_dwg.store)) return false;
                var st = window.SC_dwg.store(); var nm = st && st.current;
                if (!nm) return false;
                var rec = (st.list && st.list[nm]) ? st.list[nm] : null;
                var have = (rec && rec.entities) ? rec.entities.length : -1;
                if (entities.length <= have) return false;
                var snap = {
                    entities: entities.slice(),
                    idTags: (typeof idTags !== 'undefined' ? idTags : []),
                    sys: (typeof activeCoordSys !== 'undefined' ? activeCoordSys : null),
                    unit: (window.SC_unitOf ? window.SC_unitOf() : 'meter'),
                    layers: (typeof layers !== 'undefined' && layers ? Array.from(layers) : []),
                    ltypes: window.SC_ltypes || {},
                    layCase: window.SC_layerCase || {},
                    view: (window.SC_viewGet ? window.SC_viewGet() : null),
                    ts: Date.now(), updatedAt: Date.now()
                };
                if (!st.list) st.list = {};
                st.list[nm] = snap; st.current = nm;
                var js = JSON.stringify(st);
                var was = window.SC_bootLocked; window.SC_bootLocked = false;
                try {
                    si.call(localStorage, 'SC_Drawings', js);
                    try { if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Drawings', js); } catch (_) { }
                    window.SC_committedBoard = nm + ':' + entities.length;
                } finally { window.SC_bootLocked = was; }
                return true;
            } catch (_) { return false; }
        };
        window.SC_bootUnlock = function (why) {
            try {
                if (window.SC_bootLocked) { window.SC_bootLocked = false; window.SC_unlockWhy = why || ''; }
                window.SC_bootSaveAllowed = true;
                setTimeout(function () { try { window.SC_bootMirror(); } catch (_) { } }, 600);
                setTimeout(function () { try { window.SC_bootMirror(); } catch (_) { } }, 1600);
            } catch (_) { }
        };
        var _mirTries = 0;
        var _mirTimer = setInterval(function () {
            try {
                _mirTries++;
                if (_mirTries > 24) { clearInterval(_mirTimer); return; }
                var y = document.getElementById('scRecYes'), um = document.getElementById('universalModal');
                var open = !!(y && um && getComputedStyle(um).display !== 'none' && um.getBoundingClientRect().height > 2);
                var have = -1;
                try { var c2 = JSON.parse(localStorage.getItem('SC_Drawings') || 'null');
                    if (c2 && c2.list && c2.current && c2.list[c2.current] && c2.list[c2.current].entities) have = c2.list[c2.current].entities.length; } catch (_) { }
                var want2 = (window.SC_bootAccepted && window.SC_bootAccepted.n) || 0;
                if (want2 && have >= want2) { clearInterval(_mirTimer); return; }
                if (!open && (window.SC_recAnswered || want2 || _mirTries > 3)) {
                    try { window.SC_bootMirror(); } catch (_) { }
                    try { if (window.SC_bootCommitBoard && window.SC_bootCommitBoard()) { clearInterval(_mirTimer); } } catch (_) { }
                }
            } catch (_) { }
        }, 500);
        var iv = setInterval(function () {
            try {
                var d = window.SC_durable;
                if (d && typeof d.put === 'function' && !d.__gate) {
                    var p = d.put.bind(d);
                    d.put = function (k, v) {
                        try {
                            if (window.SC_bootLocked && K[k]) { window.SC_blockedWrites++; return Promise.resolve(); }
                        } catch (_) { }
                        return p(k, v);
                    };
                    d.__gate = 1; clearInterval(iv);
                }
            } catch (_) { }
        }, 10);
        var acted = false;
        ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
            window.addEventListener(ev, function () { acted = true; window.SC_userActed = 1; }, true);
        });
        setInterval(function () {
            try { if (acted && window.SC_dirty === true) window.SC_bootUnlock('edit'); } catch (_) { }
        }, 250);
    } catch (_) { }
})();
window.SC_arCount = function (n, kind) {
    n = Number(n) || 0;
    const item = (kind !== 'point');
    if (n === 1) return item ? '\u0639\u0646\u0635\u0631 \u0648\u0627\u062d\u062f' : '\u0646\u0642\u0637\u0629 \u0648\u0627\u062d\u062f\u0629';
    if (n === 2) return item ? '\u0639\u0646\u0635\u0631\u0627\u0646' : '\u0646\u0642\u0637\u062a\u0627\u0646';
    if (n === 0) return item ? '\u0644\u0627 \u0639\u0646\u0627\u0635\u0631' : '0 \u0646\u0642\u0637\u0629';
    if (n >= 3 && n <= 10) return n + (item ? ' \u0639\u0646\u0627\u0635\u0631' : ' \u0646\u0642\u0627\u0637');
    return n + (item ? ' \u0639\u0646\u0635\u0631\u0627' : ' \u0646\u0642\u0637\u0629');
};
window.SC_sayDel = function (what, n, extra) {
    try {
        const ar = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
        const w = window.SC_arCount ? null : '\u0639\u0646\u0635\u0631';
        const tail = extra ? ' ' + extra : '';
        cmdPrompt.innerText = ar ? ('\u062a\u0645 \u0645\u0633\u062d ' + what + tail + ' \u00b7 ' + (window.SC_arCount ? window.SC_arCount(n, 'item') : n + ' ' + w))
                                 : ('DELETED ' + what + tail + ' \u00b7 ' + n + (n === 1 ? ' item' : ' items'));
        /* v3154 (Main 11:21): hold this line for a moment. The tool hands control back to pan mode right after a delete,
           and setPanMode's "a command finished" test only knew English words, so in Arabic it replaced this line with
           the idle line within a frame. The stamp is what keeps it on screen, in both languages. */
        try { window.SC_sayUntil = Date.now() + 3000; } catch (_) { }
    } catch (_) { }
};
window.SC_rowGuard = window.SC_rowGuard || ((label, fn) => () => {
    const p0 = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
    fn();
    try {
        const p1 = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
        if (cmdPrompt && p1 === p0) cmdPrompt.innerText = label;
    } catch (_) { }
});
// v273 bundle 1/5 - concatenated in index.html order; each file below is unchanged.

// ===== js/flags.js =====
// StakeCAD Survey - BUILD FLAGS + FEATURE FLAGS (v179). FREE build: every feature is ON, no server needed.
// Defaults are below. The owner can change them WITHOUT a new app release by editing config/flags.json on his site:
// the app reads it on every start (network first), keeps the last good copy for offline use, and ignores a file that is
// missing, broken or has wrong types (then the last good copy, then these defaults apply). Changes show on the next start.
// religiousText: true brings back the Basmala, the verse box and the DWG adhkar ticker (on in this build; a commercial build sets it false in config/flags.json).
// trialLabel: true shows "Trial version / نسخة تجريبية" on Home. features: { "commandName": false } switches a command off; unknown names stay ON.
window.SC_FLAGS = { religiousText: true, trialLabel: false, features: {} };
window.SC_feature = function (name) { var f = window.SC_FLAGS.features; return !(f && f[name] === false); };
(function () {
    function ok(o) {
        if (!o || typeof o !== 'object' || Array.isArray(o)) return null; var r = {}, k;
        if ('religiousText' in o) { if (typeof o.religiousText !== 'boolean') return null; r.religiousText = o.religiousText; }
        if ('trialLabel' in o) { if (typeof o.trialLabel !== 'boolean') return null; r.trialLabel = o.trialLabel; }
        if ('features' in o) { if (!o.features || typeof o.features !== 'object' || Array.isArray(o.features)) return null; r.features = {}; for (k in o.features) { if (typeof o.features[k] !== 'boolean') return null; r.features[k] = o.features[k]; } }
        return r;
    }
    function use(r) { if (!r) return false; if ('religiousText' in r) SC_FLAGS.religiousText = r.religiousText; if ('trialLabel' in r) SC_FLAGS.trialLabel = r.trialLabel; if (r.features) SC_FLAGS.features = r.features; return true; }
    try { use(ok(JSON.parse(localStorage.getItem('sc_flags_last') || 'null'))); } catch (e) {}
    try {
        fetch('config/flags.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            var r = ok(j); if (r && use(r)) { try { localStorage.setItem('sc_flags_last', JSON.stringify(r)); } catch (e) {} }
        }).catch(function () {});
    } catch (e) {}
})();

// ===== js/compat.js =====
// SurveyCAD Pro compat (v114): small polyfills so older phones (Android WebView < 92, iOS Safari < 15.4) run the same code.
(function () {
  function at(n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return (n < 0 || n >= this.length) ? undefined : this[n]; }
  [Array, String, Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array].forEach(function (C) {
    if (typeof C === 'function' && C.prototype && !C.prototype.at) Object.defineProperty(C.prototype, 'at', { value: at, writable: true, configurable: true });
  });
  if (!Math.trunc) Math.trunc = function (x) { return x < 0 ? Math.ceil(x) : Math.floor(x); };
  if (!String.prototype.replaceAll) Object.defineProperty(String.prototype, 'replaceAll', { value: function (a, b) { return typeof a === 'string' ? this.split(a).join(b) : this.replace(a, b); }, writable: true, configurable: true });
  if (!Object.fromEntries) Object.fromEntries = function (it) { var o = {}; for (var e of it) o[e[0]] = e[1]; return o; };
  if (!Array.prototype.flat) Object.defineProperty(Array.prototype, 'flat', { value: function (d) { d = d === undefined ? 1 : d; return this.reduce(function (a, v) { return a.concat(Array.isArray(v) && d > 0 ? v.flat(d - 1) : v); }, []); }, writable: true, configurable: true });
  if (typeof window.structuredClone !== 'function') window.structuredClone = function (v) { return JSON.parse(JSON.stringify(v)); };
})();

// ===== js/idle.js =====
// Idle suspension: when the page is hidden (app in the background or screen off), all interval
// timers stop and the GPS watch is released, so the open app consumes nothing. Everything
// resumes on return. (requestAnimationFrame loops stop on their own when hidden.)
(function () {
    const realSet = window.setInterval.bind(window);
    const realClear = window.clearInterval.bind(window);
    const reg = new Map(); let seq = 1;
    const arm = e => { e.native = realSet(() => { if (!document.hidden) { try { e.fn(); } catch (_) { } } }, e.ms); };
    window.setInterval = function (fn, ms) {
        if (typeof fn !== 'function') return realSet(fn, ms);
        const e = { fn, ms: ms || 0, native: null }; const id = seq++;
        // always arm: a page that LOADS hidden (background tab) must not stall; the hide transition below does the real stopping
        reg.set(id, e); arm(e); return id;
    };
    window.clearInterval = function (id) {
        const e = reg.get(id);
        if (e) { reg.delete(id); if (e.native !== null) realClear(e.native); }
        else realClear(id);
    };
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            reg.forEach(e => { if (e.native !== null) { realClear(e.native); e.native = null; } });
            // GPS: release the watch while hidden; remember to restart it on return
            try {
                window.__idleGps = (typeof gpsWatchId !== 'undefined' && gpsWatchId !== null);
                if (window.__idleGps) { navigator.geolocation.clearWatch(gpsWatchId); gpsWatchId = null; }
            } catch (_) { window.__idleGps = false; }
        } else {
            reg.forEach(e => { if (e.native === null) arm(e); });
            try {
                if (window.__idleGps) {
                    window.__idleGps = false;
                    if (typeof gpsWatchId !== 'undefined' && gpsWatchId === null && typeof toggleOfflineGPS === 'function') toggleOfflineGPS();
                }
            } catch (_) { }
        }
    });
})();

// GPS auto-off: switches the GPS watch off ONLY when ALL are true for 15 minutes: page visible, no touch/key,
// the position has not moved (stationary), no command/stakeout/collection active, and Follow is not on.
// A moving surveyor, an active command, follow mode, or track-mode auto-record never gets switched off. Distances are metres (UTM grid). Off-switch: Settings > Permissions & Notifications.
(function () {
    const LIMIT = 15 * 60 * 1000;
    let last = Date.now(), moved = Date.now(), ax = null, an = null;
    const touch = () => { last = Date.now(); };
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(t => document.addEventListener(t, touch, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = Date.now(); moved = Date.now(); } });
    setInterval(() => {
        try {
            const now = Date.now();
            const on = typeof gpsWatchId !== 'undefined' && gpsWatchId !== null;
            if (!on) { ax = null; moved = now; return; }
            const p = (typeof liveGpsPos !== 'undefined') ? liveGpsPos : null;
            if (p && Number.isFinite(p.e) && Number.isFinite(p.n)) {
                const tol = Math.max(10, 2 * (p.acc || 0));
                if (ax === null || Math.hypot(p.e - ax, p.n - an) > tol) { ax = p.e; an = p.n; moved = now; }
            } else { moved = now; }                       // no fix yet: still acquiring, never switch off
            if (document.hidden || now - last < LIMIT || now - moved < LIMIT) return;
            if (localStorage.getItem('sc_gps_autooff') === '0') return;
            if (typeof activeTool !== 'undefined' && activeTool !== 'pan' && activeTool !== 'select') { last = now; return; }
            if (typeof followGps !== 'undefined' && followGps) return;
            if (typeof window.SC_gpsGetOpts === 'function' && (window.SC_gpsGetOpts() || {}).autoSec > 0) return;   // track-mode auto-record is on: never switch off
            toggleOfflineGPS();
            if (window.SC_notify) SC_notify.show('GPS turned off / \u062a\u0645 \u0625\u064a\u0642\u0627\u0641 GPS', 'Stationary and no touch for 15 min, stopped to save battery. Tap Locate to start again. / \u062b\u0627\u0628\u062a \u0628\u062f\u0648\u0646 \u0644\u0645\u0633 15 \u062f\u0642\u064a\u0642\u0629\u060c \u062a\u0645 \u0627\u0644\u0625\u064a\u0642\u0627\u0641 \u0644\u062a\u0648\u0641\u064a\u0631 \u0627\u0644\u0628\u0637\u0627\u0631\u064a\u0629.', 'info');
            last = now;
        } catch (_) { }
    }, 30000);
})();

// ===== js/verses.js =====
// SurveyCAD Pro - SPLASH MESSAGES: 100 Quran verses and hadith (approved list, /downloads/splash-messages-100.txt).
// Arabic (Uthmani, api.alquran.cloud) + English (Saheeh Intl / hadith-api). Entry: [type, arabic, english, source]. A different one each open.
window.SC_VERSES = [
[
"Q",
"وَقُلِ ٱعْمَلُوا۟ فَسَيَرَى ٱللَّهُ عَمَلَكُمْ وَرَسُولُهُۥ وَٱلْمُؤْمِنُونَ",
"And say, \"Do [as you will], for Allah will see your deeds, and [so, will] His Messenger and the believers.\"",
"Quran - At-Tawba 105"
],
[
"Q",
"إِنَّ ٱلدِّينَ عِندَ ٱللَّهِ ٱلْإِسْلَٰمُ",
"Indeed, the religion in the sight of Allah is Islam.",
"Quran - Aal-i-Imraan 19"
],
[
"H",
"إِنَّ اللَّهَ كَتَبَ الإِحْسَانَ عَلَى كُلِّ شَىْءٍ فَإِذَا قَتَلْتُمْ فَأَحْسِنُوا الْقِتْلَةَ وَإِذَا ذَبَحْتُمْ فَأَحْسِنُوا الذَّبْحَ وَلْيُحِدَّ أَحَدُكُمْ شَفْرَتَهُ فَلْيُرِحْ ذَبِيحَتَهُ",
"Verily Allah has enjoined goodness to everything; so when you kill, kill in a good way and when you slaughter, slaughter in a good way. So every one of you should sharpen his knife, and let the slaughtered animal die comfortably.",
"Sahih Muslim 5055"
],
[
"Q",
"وَأَن لَّيْسَ لِلْإِنسَٰنِ إِلَّا مَا سَعَىٰ",
"And that there is not for man except that [good] for which he strives",
"Quran - An-Najm 39"
],
[
"Q",
"وَأَنَّ سَعْيَهُۥ سَوْفَ يُرَىٰ",
"And that his effort is going to be seen -",
"Quran - An-Najm 40"
],
[
"Q",
"إِنَّ ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ إِنَّا لَا نُضِيعُ أَجْرَ مَنْ أَحْسَنَ عَمَلًا",
"Indeed, those who have believed and done righteous deeds - indeed, We will not allow to be lost the reward of any who did well in deeds.",
"Quran - Al-Kahf 30"
],
[
"Q",
"مَنْ عَمِلَ صَٰلِحًۭا مِّن ذَكَرٍ أَوْ أُنثَىٰ وَهُوَ مُؤْمِنٌۭ فَلَنُحْيِيَنَّهُۥ حَيَوٰةًۭ طَيِّبَةًۭ ۖ وَلَنَجْزِيَنَّهُمْ أَجْرَهُم بِأَحْسَنِ مَا كَانُوا۟ يَعْمَلُونَ",
"Whoever does righteousness, whether male or female, while he is a believer - We will surely cause him to live a good life, and We will surely give them their reward [in the Hereafter] according to the best of what they used to do.",
"Quran - An-Nahl 97"
],
[
"H",
"مَا أَكَلَ أَحَدٌ طَعَامًا قَطُّ خَيْرًا مِنْ أَنْ يَأْكُلَ مِنْ عَمَلِ يَدِهِ، وَإِنَّ نَبِيَّ اللَّهِ دَاوُدَ ـ عَلَيْهِ السَّلاَمُ ـ كَانَ يَأْكُلُ مِنْ عَمَلِ يَدِهِ",
"Nobody has ever eaten a better meal than that which one has earned by working with one's own hands. The Prophet of Allah, David (ﷺ) used to eat from the earnings of his manual labor.",
"Sahih al-Bukhari 2072"
],
[
"Q",
"ٱلَّذِى خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًۭا ۚ وَهُوَ ٱلْعَزِيزُ ٱلْغَفُورُ",
"[He] who created death and life to test you [as to] which of you is best in deed - and He is the Exalted in Might, the Forgiving -",
"Quran - Al-Mulk 2"
],
[
"Q",
"فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًۭا يَرَهُۥ",
"So whoever does an atom's weight of good will see it,",
"Quran - Az-Zalzala 7"
],
[
"Q",
"فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
"For indeed, with hardship [will be] ease.",
"Quran - Ash-Sharh 5"
],
[
"Q",
"فَإِذَا قُضِيَتِ ٱلصَّلَوٰةُ فَٱنتَشِرُوا۟ فِى ٱلْأَرْضِ وَٱبْتَغُوا۟ مِن فَضْلِ ٱللَّهِ وَٱذْكُرُوا۟ ٱللَّهَ كَثِيرًۭا لَّعَلَّكُمْ تُفْلِحُونَ",
"And when the prayer has been concluded, disperse within the land and seek from the bounty of Allah, and remember Allah often that you may succeed.",
"Quran - Al-Jumu'a 10"
],
[
"H",
"لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ",
"The strong is not the one who overcomes the people by his strength, but the strong is the one who controls himself while in anger.",
"Sahih al-Bukhari 6114"
],
[
"Q",
"وَٱلَّذِينَ جَٰهَدُوا۟ فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ ٱللَّهَ لَمَعَ ٱلْمُحْسِنِينَ",
"And those who strive for Us - We will surely guide them to Our ways. And indeed, Allah is with the doers of good.",
"Quran - Al-Ankaboot 69"
],
[
"Q",
"وَلِكُلٍّۢ وِجْهَةٌ هُوَ مُوَلِّيهَا ۖ فَٱسْتَبِقُوا۟ ٱلْخَيْرَٰتِ ۚ أَيْنَ مَا تَكُونُوا۟ يَأْتِ بِكُمُ ٱللَّهُ جَمِيعًا ۚ إِنَّ ٱللَّهَ عَلَىٰ كُلِّ شَىْءٍۢ قَدِيرٌۭ",
"For each [religious following] is a direction toward which it faces. So race to [all that is] good. Wherever you may be, Allah will bring you forth [for judgement] all together. Indeed, Allah is over all things competent.",
"Quran - Al-Baqara 148"
],
[
"Q",
"۞ إِنَّ ٱللَّهَ يَأْمُرُ بِٱلْعَدْلِ وَٱلْإِحْسَٰنِ وَإِيتَآئِ ذِى ٱلْقُرْبَىٰ وَيَنْهَىٰ عَنِ ٱلْفَحْشَآءِ وَٱلْمُنكَرِ وَٱلْبَغْىِ ۚ يَعِظُكُمْ لَعَلَّكُمْ تَذَكَّرُونَ",
"Indeed, Allah orders justice and good conduct and giving to relatives and forbids immorality and bad conduct and oppression. He admonishes you that perhaps you will be reminded.",
"Quran - An-Nahl 90"
],
[
"Q",
"هَلْ جَزَآءُ ٱلْإِحْسَٰنِ إِلَّا ٱلْإِحْسَٰنُ",
"Is the reward for good [anything] but good?",
"Quran - Ar-Rahmaan 60"
],
[
"H",
"الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ، وَالْمُهَاجِرُ مَنْ هَجَرَ مَا نَهَى اللَّهُ عَنْهُ",
"A Muslim is the one who avoids harming Muslims with his tongue and hands. And a Muhajir (emigrant) is the one who gives up (abandons) all what Allah has forbidden.",
"Sahih al-Bukhari 10"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ ٱللَّهَ وَكُونُوا۟ مَعَ ٱلصَّٰدِقِينَ",
"O you who have believed, fear Allah and be with those who are true.",
"Quran - At-Tawba 119"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ ٱللَّهَ وَقُولُوا۟ قَوْلًۭا سَدِيدًۭا",
"O you who have believed, fear Allah and speak words of appropriate justice.",
"Quran - Al-Ahzaab 70"
],
[
"Q",
"وَٱلَّذِينَ هُمْ لِأَمَٰنَٰتِهِمْ وَعَهْدِهِمْ رَٰعُونَ",
"And they who are to their trusts and their promises attentive",
"Quran - Al-Muminoon 8"
],
[
"Q",
"وَأَوْفُوا۟ ٱلْكَيْلَ إِذَا كِلْتُمْ وَزِنُوا۟ بِٱلْقِسْطَاسِ ٱلْمُسْتَقِيمِ ۚ ذَٰلِكَ خَيْرٌۭ وَأَحْسَنُ تَأْوِيلًۭا",
"And give full measure when you measure, and weigh with an even balance. That is the best [way] and best in result.",
"Quran - Al-Israa 35"
],
[
"H",
"خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
"The best among you (Muslims) are those who learn the Qur'an and teach it.",
"Sahih al-Bukhari 5027"
],
[
"Q",
"وَلَا تَلْبِسُوا۟ ٱلْحَقَّ بِٱلْبَٰطِلِ وَتَكْتُمُوا۟ ٱلْحَقَّ وَأَنتُمْ تَعْلَمُونَ",
"And do not mix the truth with falsehood or conceal the truth while you know [it].",
"Quran - Al-Baqara 42"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ",
"O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.",
"Quran - Al-Baqara 153"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱصْبِرُوا۟ وَصَابِرُوا۟ وَرَابِطُوا۟ وَٱتَّقُوا۟ ٱللَّهَ لَعَلَّكُمْ تُفْلِحُونَ",
"O you who have believed, persevere and endure and remain stationed and fear Allah that you may be successful.",
"Quran - Aal-i-Imraan 200"
],
[
"Q",
"وَأَطِيعُوا۟ ٱللَّهَ وَرَسُولَهُۥ وَلَا تَنَٰزَعُوا۟ فَتَفْشَلُوا۟ وَتَذْهَبَ رِيحُكُمْ ۖ وَٱصْبِرُوٓا۟ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ",
"And obey Allah and His Messenger, and do not dispute and [thus] lose courage and [then] your strength would depart; and be patient. Indeed, Allah is with the patient.",
"Quran - Al-Anfaal 46"
],
[
"H",
"إِنَّ اللَّهَ لاَ يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ وَلَكِنْ يَنْظُرُ إِلَى قُلُوبِكُمْ وَأَعْمَالِكُمْ",
"Verily Allah does not look to your faces and your wealth but He looks to your heart and to your deeds.",
"Sahih Muslim 6543"
],
[
"Q",
"وَٱصْبِرْ فَإِنَّ ٱللَّهَ لَا يُضِيعُ أَجْرَ ٱلْمُحْسِنِينَ",
"And be patient, for indeed, Allah does not allow to be lost the reward of those who do good.",
"Quran - Hud 115"
],
[
"Q",
"وَٱصْبِرْ وَمَا صَبْرُكَ إِلَّا بِٱللَّهِ ۚ وَلَا تَحْزَنْ عَلَيْهِمْ وَلَا تَكُ فِى ضَيْقٍۢ مِّمَّا يَمْكُرُونَ",
"And be patient, [O Muhammad], and your patience is not but through Allah. And do not grieve over them and do not be in distress over what they conspire.",
"Quran - An-Nahl 127"
],
[
"Q",
"قُلْ يَٰعِبَادِ ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ رَبَّكُمْ ۚ لِلَّذِينَ أَحْسَنُوا۟ فِى هَٰذِهِ ٱلدُّنْيَا حَسَنَةٌۭ ۗ وَأَرْضُ ٱللَّهِ وَٰسِعَةٌ ۗ إِنَّمَا يُوَفَّى ٱلصَّٰبِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍۢ",
"Say, \"O My servants who have believed, fear your Lord. For those who do good in this world is good, and the earth of Allah is spacious. Indeed, the patient will be given their reward without account.\"",
"Quran - Az-Zumar 10"
],
[
"Q",
"يَٰبُنَىَّ أَقِمِ ٱلصَّلَوٰةَ وَأْمُرْ بِٱلْمَعْرُوفِ وَٱنْهَ عَنِ ٱلْمُنكَرِ وَٱصْبِرْ عَلَىٰ مَآ أَصَابَكَ ۖ إِنَّ ذَٰلِكَ مِنْ عَزْمِ ٱلْأُمُورِ",
"O my son, establish prayer, enjoin what is right, forbid what is wrong, and be patient over what befalls you. Indeed, [all] that is of the matters [requiring] determination.",
"Quran - Luqman 17"
],
[
"H",
"مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلاَّ عِزًّا وَمَا تَوَاضَعَ أَحَدٌ لِلَّهِ إِلاَّ رَفَعَهُ اللَّهُ",
"Charity does not decrease wealth, no one forgives another except that Allah increases his honor, and no one humbles himself for the sake of Allah except that Allah raises his status.",
"Sahih Muslim 6592"
],
[
"Q",
"إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ",
"Except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.",
"Quran - Al-Asr 3"
],
[
"Q",
"وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۚ وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ ۚ إِنَّ ٱللَّهَ بَٰلِغُ أَمْرِهِۦ ۚ قَدْ جَعَلَ ٱللَّهُ لِكُلِّ شَىْءٍۢ قَدْرًۭا",
"And will provide for him from where he does not expect. And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His purpose. Allah has already set for everything a [decreed] extent.",
"Quran - At-Talaaq 3"
],
[
"Q",
"ٱلَّذِينَ قَالَ لَهُمُ ٱلنَّاسُ إِنَّ ٱلنَّاسَ قَدْ جَمَعُوا۟ لَكُمْ فَٱخْشَوْهُمْ فَزَادَهُمْ إِيمَٰنًۭا وَقَالُوا۟ حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ",
"Those to whom hypocrites said, \"Indeed, the people have gathered against you, so fear them.\" But it [merely] increased them in faith, and they said, \"Sufficient for us is Allah, and [He is] the best Disposer of affairs.\"",
"Quran - Aal-i-Imraan 173"
],
[
"Q",
"وَمَا لَنَآ أَلَّا نَتَوَكَّلَ عَلَى ٱللَّهِ وَقَدْ هَدَىٰنَا سُبُلَنَا ۚ وَلَنَصْبِرَنَّ عَلَىٰ مَآ ءَاذَيْتُمُونَا ۚ وَعَلَى ٱللَّهِ فَلْيَتَوَكَّلِ ٱلْمُتَوَكِّلُونَ",
"And why should we not rely upon Allah while He has guided us to our [good] ways. And we will surely be patient against whatever harm you should cause us. And upon Allah let those who would rely [indeed] rely.\"",
"Quran - Ibrahim 12"
],
[
"H",
"لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
"None of you will have faith till he wishes for his (Muslim) brother what he likes for himself.",
"Sahih al-Bukhari 13"
],
[
"Q",
"وَتَوَكَّلْ عَلَى ٱلْحَىِّ ٱلَّذِى لَا يَمُوتُ وَسَبِّحْ بِحَمْدِهِۦ ۚ وَكَفَىٰ بِهِۦ بِذُنُوبِ عِبَادِهِۦ خَبِيرًا",
"And rely upon the Ever-Living who does not die, and exalt [Allah] with His praise. And sufficient is He to be, with the sins of His servants, Acquainted -",
"Quran - Al-Furqaan 58"
],
[
"Q",
"قُلْ هُوَ ٱلرَّحْمَٰنُ ءَامَنَّا بِهِۦ وَعَلَيْهِ تَوَكَّلْنَا ۖ فَسَتَعْلَمُونَ مَنْ هُوَ فِى ضَلَٰلٍۢ مُّبِينٍۢ",
"Say, \"He is the Most Merciful; we have believed in Him, and upon Him we have relied. And you will [come to] know who it is that is in clear error.\"",
"Quran - Al-Mulk 29"
],
[
"Q",
"وَلِلَّهِ غَيْبُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضِ وَإِلَيْهِ يُرْجَعُ ٱلْأَمْرُ كُلُّهُۥ فَٱعْبُدْهُ وَتَوَكَّلْ عَلَيْهِ ۚ وَمَا رَبُّكَ بِغَٰفِلٍ عَمَّا تَعْمَلُونَ",
"And to Allah belong the unseen [aspects] of the heavens and the earth and to Him will be returned the matter, all of it, so worship Him and rely upon Him. And your Lord is not unaware of that which you do.",
"Quran - Hud 123"
],
[
"Q",
"قُل لَّن يُصِيبَنَآ إِلَّا مَا كَتَبَ ٱللَّهُ لَنَا هُوَ مَوْلَىٰنَا ۚ وَعَلَى ٱللَّهِ فَلْيَتَوَكَّلِ ٱلْمُؤْمِنُونَ",
"Say, \"Never will we be struck except by what Allah has decreed for us; He is our protector.\" And upon Allah let the believers rely.",
"Quran - At-Tawba 51"
],
[
"H",
"نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ، الصِّحَّةُ وَالْفَرَاغُ",
"There are two blessings that many people are deceived into losing: health and free time.",
"Sahih al-Bukhari 6412"
],
[
"Q",
"وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِى لَشَدِيدٌۭ",
"And [remember] when your Lord proclaimed, 'If you are grateful, I will surely increase you [in favor]; but if you deny, indeed, My punishment is severe.' \"",
"Quran - Ibrahim 7"
],
[
"Q",
"فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ",
"So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
"Quran - Al-Baqara 152"
],
[
"Q",
"وَلَقَدْ ءَاتَيْنَا لُقْمَٰنَ ٱلْحِكْمَةَ أَنِ ٱشْكُرْ لِلَّهِ ۚ وَمَن يَشْكُرْ فَإِنَّمَا يَشْكُرُ لِنَفْسِهِۦ ۖ وَمَن كَفَرَ فَإِنَّ ٱللَّهَ غَنِىٌّ حَمِيدٌۭ",
"And We had certainly given Luqman wisdom [and said], \"Be grateful to Allah.\" And whoever is grateful is grateful for [the benefit of] himself. And whoever denies [His favor] - then indeed, Allah is Free of need and Praiseworthy.",
"Quran - Luqman 12"
],
[
"Q",
"وَٱللَّهُ أَخْرَجَكُم مِّنۢ بُطُونِ أُمَّهَٰتِكُمْ لَا تَعْلَمُونَ شَيْـًۭٔا وَجَعَلَ لَكُمُ ٱلسَّمْعَ وَٱلْأَبْصَٰرَ وَٱلْأَفْـِٔدَةَ ۙ لَعَلَّكُمْ تَشْكُرُونَ",
"And Allah has extracted you from the wombs of your mothers not knowing a thing, and He made for you hearing and vision and intellect that perhaps you would be grateful.",
"Quran - An-Nahl 78"
],
[
"H",
"يَا عَائِشَةُ إِنَّ اللَّهَ رَفِيقٌ يُحِبُّ الرِّفْقَ وَيُعْطِي عَلَى الرِّفْقِ مَا لاَ يُعْطِي عَلَى الْعُنْفِ وَمَا لاَ يُعْطِي عَلَى مَا سِوَاهُ",
"'A'isha, verily Allah is kind and He loves kindness and confers upon kindness which he does not confer upon severity and does not confer upon anything else besides it (kindness).",
"Sahih Muslim 6601"
],
[
"Q",
"فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ",
"So which of the favors of your Lord would you deny?",
"Quran - Ar-Rahmaan 13"
],
[
"Q",
"وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ",
"But as for the favor of your Lord, report [it].",
"Quran - Ad-Dhuhaa 11"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ كُلُوا۟ مِن طَيِّبَٰتِ مَا رَزَقْنَٰكُمْ وَٱشْكُرُوا۟ لِلَّهِ إِن كُنتُمْ إِيَّاهُ تَعْبُدُونَ",
"O you who have believed, eat from the good things which We have provided for you and be grateful to Allah if it is [indeed] Him that you worship.",
"Quran - Al-Baqara 172"
],
[
"Q",
"وَأَنفِقُوا۟ فِى سَبِيلِ ٱللَّهِ وَلَا تُلْقُوا۟ بِأَيْدِيكُمْ إِلَى ٱلتَّهْلُكَةِ ۛ وَأَحْسِنُوٓا۟ ۛ إِنَّ ٱللَّهَ يُحِبُّ ٱلْمُحْسِنِينَ",
"And spend in the way of Allah and do not throw [yourselves] with your [own] hands into destruction [by refraining]. And do good; indeed, Allah loves the doers of good.",
"Quran - Al-Baqara 195"
],
[
"H",
"إِنَّ الرِّفْقَ لاَ يَكُونُ فِي شَىْءٍ إِلاَّ زَانَهُ وَلاَ يُنْزَعُ مِنْ شَىْءٍ إِلاَّ شَانَهُ",
"Kindness is not to be found in anything but that it adds to its beauty and it is not withdrawn from anything but it makes it defective.",
"Sahih Muslim 6602"
],
[
"Q",
"وَمَنْ أَحْسَنُ دِينًۭا مِّمَّنْ أَسْلَمَ وَجْهَهُۥ لِلَّهِ وَهُوَ مُحْسِنٌۭ وَٱتَّبَعَ مِلَّةَ إِبْرَٰهِيمَ حَنِيفًۭا ۗ وَٱتَّخَذَ ٱللَّهُ إِبْرَٰهِيمَ خَلِيلًۭا",
"And who is better in religion than one who submits himself to Allah while being a doer of good and follows the religion of Abraham, inclining toward truth? And Allah took Abraham as an intimate friend.",
"Quran - An-Nisaa 125"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلنَّاسُ إِنَّا خَلَقْنَٰكُم مِّن ذَكَرٍۢ وَأُنثَىٰ وَجَعَلْنَٰكُمْ شُعُوبًۭا وَقَبَآئِلَ لِتَعَارَفُوٓا۟ ۚ إِنَّ أَكْرَمَكُمْ عِندَ ٱللَّهِ أَتْقَىٰكُمْ ۚ إِنَّ ٱللَّهَ عَلِيمٌ خَبِيرٌۭ",
"O mankind, indeed We have created you from male and female and made you peoples and tribes that you may know one another. Indeed, the most noble of you in the sight of Allah is the most righteous of you. Indeed, Allah is Knowing and Acquainted.",
"Quran - Al-Hujuraat 13"
],
[
"Q",
"وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِۦ عِلْمٌ ۚ إِنَّ ٱلسَّمْعَ وَٱلْبَصَرَ وَٱلْفُؤَادَ كُلُّ أُو۟لَٰٓئِكَ كَانَ عَنْهُ مَسْـُٔولًۭا",
"And do not pursue that of which you have no knowledge. Indeed, the hearing, the sight and the heart - about all those [one] will be questioned.",
"Quran - Al-Israa 36"
],
[
"Q",
"إِنَّ ٱلَّذِينَ قَالُوا۟ رَبُّنَا ٱللَّهُ ثُمَّ ٱسْتَقَٰمُوا۟ تَتَنَزَّلُ عَلَيْهِمُ ٱلْمَلَٰٓئِكَةُ أَلَّا تَخَافُوا۟ وَلَا تَحْزَنُوا۟ وَأَبْشِرُوا۟ بِٱلْجَنَّةِ ٱلَّتِى كُنتُمْ تُوعَدُونَ",
"Indeed, those who have said, \"Our Lord is Allah \" and then remained on a right course - the angels will descend upon them, [saying], \"Do not fear and do not grieve but receive good tidings of Paradise, which you were promised.",
"Quran - Fussilat 30"
],
[
"H",
"مَا مِنْ مُسْلِمٍ يَغْرِسُ غَرْسًا، أَوْ يَزْرَعُ زَرْعًا، فَيَأْكُلُ مِنْهُ طَيْرٌ أَوْ إِنْسَانٌ أَوْ بَهِيمَةٌ، إِلاَّ كَانَ لَهُ بِهِ صَدَقَةٌ",
"There is none amongst the Muslims who plants a tree or sows seeds, and then a bird, or a person or an animal eats from it, but is regarded as a charitable gift for him.",
"Sahih al-Bukhari 2320"
],
[
"Q",
"وَلَمَن صَبَرَ وَغَفَرَ إِنَّ ذَٰلِكَ لَمِنْ عَزْمِ ٱلْأُمُورِ",
"And whoever is patient and forgives - indeed, that is of the matters [requiring] determination.",
"Quran - Ash-Shura 43"
],
[
"Q",
"۞ وَسَارِعُوٓا۟ إِلَىٰ مَغْفِرَةٍۢ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا ٱلسَّمَٰوَٰتُ وَٱلْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ",
"And hasten to forgiveness from your Lord and a garden as wide as the heavens and earth, prepared for the righteous",
"Quran - Aal-i-Imraan 133"
],
[
"Q",
"فَإِذَا فَرَغْتَ فَٱنصَبْ",
"So when you have finished [your duties], then stand up [for worship].",
"Quran - Ash-Sharh 7"
],
[
"Q",
"لِيُنفِقْ ذُو سَعَةٍۢ مِّن سَعَتِهِۦ ۖ وَمَن قُدِرَ عَلَيْهِ رِزْقُهُۥ فَلْيُنفِقْ مِمَّآ ءَاتَىٰهُ ٱللَّهُ ۚ لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا مَآ ءَاتَىٰهَا ۚ سَيَجْعَلُ ٱللَّهُ بَعْدَ عُسْرٍۢ يُسْرًۭا",
"Let a man of wealth spend from his wealth, and he whose provision is restricted - let him spend from what Allah has given him. Allah does not charge a soul except [according to] what He has given it. Allah will bring about, after hardship, ease.",
"Quran - At-Talaaq 7"
],
[
"H",
"الدِّينُ النَّصِيحَةُ",
"The Religion is sincerity.",
"Sahih Muslim 196"
],
[
"Q",
"ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
"Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured.\"",
"Quran - Ar-Ra'd 28"
],
[
"Q",
"إِنَّمَا ٱلْمُؤْمِنُونَ ٱلَّذِينَ إِذَا ذُكِرَ ٱللَّهُ وَجِلَتْ قُلُوبُهُمْ وَإِذَا تُلِيَتْ عَلَيْهِمْ ءَايَٰتُهُۥ زَادَتْهُمْ إِيمَٰنًۭا وَعَلَىٰ رَبِّهِمْ يَتَوَكَّلُونَ",
"The believers are only those who, when Allah is mentioned, their hearts become fearful, and when His verses are recited to them, it increases them in faith; and upon their Lord they rely -",
"Quran - Al-Anfaal 2"
],
[
"Q",
"قَالَتْ إِحْدَىٰهُمَا يَٰٓأَبَتِ ٱسْتَـْٔجِرْهُ ۖ إِنَّ خَيْرَ مَنِ ٱسْتَـْٔجَرْتَ ٱلْقَوِىُّ ٱلْأَمِينُ",
"One of the women said, \"O my father, hire him. Indeed, the best one you can hire is the strong and the trustworthy.\"",
"Quran - Al-Qasas 26"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱرْكَعُوا۟ وَٱسْجُدُوا۟ وَٱعْبُدُوا۟ رَبَّكُمْ وَٱفْعَلُوا۟ ٱلْخَيْرَ لَعَلَّكُمْ تُفْلِحُونَ ۩",
"O you who have believed, bow and prostrate and worship your Lord and do good - that you may succeed.",
"Quran - Al-Hajj 77"
],
[
"H",
"إِنَّ خِيَارَكُمْ أَحَاسِنُكُمْ أَخْلاَقًا",
"The best among you are the best in character.",
"Sahih al-Bukhari 6035"
],
[
"Q",
"وَٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى ٱلْخَٰشِعِينَ",
"And seek help through patience and prayer, and indeed, it is difficult except for the humbly submissive [to Allah]",
"Quran - Al-Baqara 45"
],
[
"Q",
"وَلَا تَهِنُوا۟ وَلَا تَحْزَنُوا۟ وَأَنتُمُ ٱلْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
"So do not weaken and do not grieve, and you will be superior if you are [true] believers.",
"Quran - Aal-i-Imraan 139"
],
[
"Q",
"إِن يَنصُرْكُمُ ٱللَّهُ فَلَا غَالِبَ لَكُمْ ۖ وَإِن يَخْذُلْكُمْ فَمَن ذَا ٱلَّذِى يَنصُرُكُم مِّنۢ بَعْدِهِۦ ۗ وَعَلَى ٱللَّهِ فَلْيَتَوَكَّلِ ٱلْمُؤْمِنُونَ",
"If Allah should aid you, no one can overcome you; but if He should forsake you, who is there that can aid you after Him? And upon Allah let the believers rely.",
"Quran - Aal-i-Imraan 160"
],
[
"Q",
"قُلْ إِنَّ صَلَاتِى وَنُسُكِى وَمَحْيَاىَ وَمَمَاتِى لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ",
"Say, \"Indeed, my prayer, my rites of sacrifice, my living and my dying are for Allah, Lord of the worlds.",
"Quran - Al-An'aam 162"
],
[
"H",
"إِنَّ الْمُؤْمِنَ لِلْمُؤْمِنِ كَالْبُنْيَانِ، يَشُدُّ بَعْضُهُ بَعْضًا",
"A faithful believer to a faithful believer is like the bricks of a wall, enforcing each other.",
"Sahih al-Bukhari 481"
],
[
"Q",
"فَإِن تَوَلَّوْا۟ فَقُلْ حَسْبِىَ ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ",
"But if they turn away, [O Muhammad], say, \"Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.\"",
"Quran - At-Tawba 129"
],
[
"Q",
"إِنِّى تَوَكَّلْتُ عَلَى ٱللَّهِ رَبِّى وَرَبِّكُم ۚ مَّا مِن دَآبَّةٍ إِلَّا هُوَ ءَاخِذٌۢ بِنَاصِيَتِهَآ ۚ إِنَّ رَبِّى عَلَىٰ صِرَٰطٍۢ مُّسْتَقِيمٍۢ",
"Indeed, I have relied upon Allah, my Lord and your Lord. There is no creature but that He holds its forelock. Indeed, my Lord is on a path [that is] straight.\"",
"Quran - Hud 56"
],
[
"Q",
"ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ طُوبَىٰ لَهُمْ وَحُسْنُ مَـَٔابٍۢ",
"Those who have believed and done righteous deeds - a good state is theirs and a good return.",
"Quran - Ar-Ra'd 29"
],
[
"Q",
"وَٱعْبُدْ رَبَّكَ حَتَّىٰ يَأْتِيَكَ ٱلْيَقِينُ",
"And worship your Lord until there comes to you the certainty (death).",
"Quran - Al-Hijr 99"
],
[
"Q",
"إِنَّ مَعَ ٱلْعُسْرِ يُسْرًۭا",
"Indeed, with hardship [will be] ease.",
"Quran - Ash-Sharh 6"
],
[
"Q",
"إِنَّ ٱللَّهَ مَعَ ٱلَّذِينَ ٱتَّقَوا۟ وَّٱلَّذِينَ هُم مُّحْسِنُونَ",
"Indeed, Allah is with those who fear Him and those who are doers of good.",
"Quran - An-Nahl 128"
],
[
"Q",
"قَالَ رَبِّ ٱشْرَحْ لِى صَدْرِى",
"[Moses] said, \"My Lord, expand for me my breast [with assurance]",
"Quran - Taa-Haa 25"
],
[
"Q",
"وَإِنِّى لَغَفَّارٌۭ لِّمَن تَابَ وَءَامَنَ وَعَمِلَ صَٰلِحًۭا ثُمَّ ٱهْتَدَىٰ",
"But indeed, I am the Perpetual Forgiver of whoever repents and believes and does righteousness and then continues in guidance.",
"Quran - Taa-Haa 82"
],
[
"Q",
"وَعِبَادُ ٱلرَّحْمَٰنِ ٱلَّذِينَ يَمْشُونَ عَلَى ٱلْأَرْضِ هَوْنًۭا وَإِذَا خَاطَبَهُمُ ٱلْجَٰهِلُونَ قَالُوا۟ سَلَٰمًۭا",
"And the servants of the Most Merciful are those who walk upon the earth easily, and when the ignorant address them [harshly], they say [words of] peace,",
"Quran - Al-Furqaan 63"
],
[
"H",
"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
"The reward of deeds depends upon the intentions and every person will get the reward according to what he has intended.",
"Sahih al-Bukhari 1"
],
[
"Q",
"فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍۢ فَقِيرٌۭ",
"So he watered [their flocks] for them; then he went back to the shade and said, \"My Lord, indeed I am, for whatever good You would send down to me, in need.\"",
"Quran - Al-Qasas 24"
],
[
"Q",
"وَتَوَكَّلْ عَلَى ٱللَّهِ ۚ وَكَفَىٰ بِٱللَّهِ وَكِيلًۭا",
"And rely upon Allah; and sufficient is Allah as Disposer of affairs.",
"Quran - Al-Ahzaab 3"
],
[
"Q",
"بَلِ ٱللَّهَ فَٱعْبُدْ وَكُن مِّنَ ٱلشَّٰكِرِينَ",
"Rather, worship [only] Allah and be among the grateful.",
"Quran - Az-Zumar 66"
],
[
"Q",
"إِنَّمَا ٱلْمُؤْمِنُونَ إِخْوَةٌۭ فَأَصْلِحُوا۟ بَيْنَ أَخَوَيْكُمْ ۚ وَٱتَّقُوا۟ ٱللَّهَ لَعَلَّكُمْ تُرْحَمُونَ",
"The believers are but brothers, so make settlement between your brothers. And fear Allah that you may receive mercy.",
"Quran - Al-Hujuraat 10"
],
[
"Q",
"فَٱتَّقُوا۟ ٱللَّهَ مَا ٱسْتَطَعْتُمْ وَٱسْمَعُوا۟ وَأَطِيعُوا۟ وَأَنفِقُوا۟ خَيْرًۭا لِّأَنفُسِكُمْ ۗ وَمَن يُوقَ شُحَّ نَفْسِهِۦ فَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ",
"So fear Allah as much as you are able and listen and obey and spend [in the way of Allah]; it is better for your selves. And whoever is protected from the stinginess of his soul - it is those who will be the successful.",
"Quran - At-Taghaabun 16"
],
[
"Q",
"خُذِ ٱلْعَفْوَ وَأْمُرْ بِٱلْعُرْفِ وَأَعْرِضْ عَنِ ٱلْجَٰهِلِينَ",
"Take what is given freely, enjoin what is good, and turn away from the ignorant.",
"Quran - Al-A'raaf 199"
],
[
"Q",
"يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ ٱللَّهَ وَٱبْتَغُوٓا۟ إِلَيْهِ ٱلْوَسِيلَةَ وَجَٰهِدُوا۟ فِى سَبِيلِهِۦ لَعَلَّكُمْ تُفْلِحُونَ",
"O you who have believed, fear Allah and seek the means [of nearness] to Him and strive in His cause that you may succeed.",
"Quran - Al-Maaida 35"
],
[
"Q",
"وَمِنْهُم مَّن يَقُولُ رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةًۭ وَفِى ٱلْءَاخِرَةِ حَسَنَةًۭ وَقِنَا عَذَابَ ٱلنَّارِ",
"But among them is he who says, \"Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.\"",
"Quran - Al-Baqara 201"
],
[
"Q",
"وَلَمَّا بَرَزُوا۟ لِجَالُوتَ وَجُنُودِهِۦ قَالُوا۟ رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ",
"And when they went forth to [face] Goliath and his soldiers, they said, \"Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people.\"",
"Quran - Al-Baqara 250"
],
[
"Q",
"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ",
"[Who say], \"Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.",
"Quran - Aal-i-Imraan 8"
],
[
"Q",
"وَٱلَّذِينَ يَقُولُونَ رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّٰتِنَا قُرَّةَ أَعْيُنٍۢ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
"And those who say, \"Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.\"",
"Quran - Al-Furqaan 74"
],
[
"Q",
"إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ فَقَالُوا۟ رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا",
"[Mention] when the youths retreated to the cave and said, \"Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.\"",
"Quran - Al-Kahf 10"
],
[
"Q",
"قَدْ أَفْلَحَ مَن تَزَكَّىٰ",
"He has certainly succeeded who purifies himself",
"Quran - Al-A'laa 14"
],
[
"Q",
"وَذَكِّرْ فَإِنَّ ٱلذِّكْرَىٰ تَنفَعُ ٱلْمُؤْمِنِينَ",
"And remind, for indeed, the reminder benefits the believers.",
"Quran - Adh-Dhaariyat 55"
],
[
"Q",
"وَأْمُرْ أَهْلَكَ بِٱلصَّلَوٰةِ وَٱصْطَبِرْ عَلَيْهَا ۖ لَا نَسْـَٔلُكَ رِزْقًۭا ۖ نَّحْنُ نَرْزُقُكَ ۗ وَٱلْعَٰقِبَةُ لِلتَّقْوَىٰ",
"And enjoin prayer upon your family [and people] and be steadfast therein. We ask you not for provision; We provide for you, and the [best] outcome is for [those of] righteousness.",
"Quran - Taa-Haa 132"
],
[
"Q",
"بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ",
"Did We not expand for you, [O Muhammad], your breast?",
"Quran - Ash-Sharh 1"
],
[
"Q",
"وَلَنَبْلُوَنَّكُم بِشَىْءٍۢ مِّنَ ٱلْخَوْفِ وَٱلْجُوعِ وَنَقْصٍۢ مِّنَ ٱلْأَمْوَٰلِ وَٱلْأَنفُسِ وَٱلثَّمَرَٰتِ ۗ وَبَشِّرِ ٱلصَّٰبِرِينَ",
"And We will surely test you with something of fear and hunger and a loss of wealth and lives and fruits, but give good tidings to the patient,",
"Quran - Al-Baqara 155"
]
];
(function () {
    var L = window.SC_VERSES, sp = document.getElementById('scSplash'); if (!sp || !L.length || !(window.SC_FLAGS && window.SC_FLAGS.religiousText)) return;
    var i = 0; try { var ss = sessionStorage.getItem('SC_verseNow'); if (ss !== null) { i = parseInt(ss, 10) % L.length; } else { var last = parseInt(localStorage.getItem('SC_verseIdx'), 10); i = isNaN(last) ? 0 : (last + 1) % L.length; localStorage.setItem('SC_verseIdx', String(i)); sessionStorage.setItem('SC_verseNow', String(i)); } } catch (e) {}
    var hint = document.getElementById('scSplHint') || sp.lastElementChild;
    var v = L[i], d = document.createElement('div'); d.id = 'scVerse';
    d.style.cssText = 'margin:0 18px 8px;width:calc(100% - 36px);max-width:560px;text-align:center;overflow:hidden;min-height:0;flex:0 1 auto;box-sizing:border-box;';
    var isQ = v[0] === 'Q'; // Quran text, like the basmala, is shown in the Quran-style naskh; a hadith is shown in a plain font (owner's rule)
    var AF = isQ ? "'SC Ruqaa','SC Naskh','Noto Naskh Arabic','Amiri','Traditional Arabic',serif" : "'SC SansAr','Noto Sans Arabic',system-ui,sans-serif";
    var a = document.createElement('div'); a.dir = 'rtl';
    if (!isQ) { var pre = document.createElement('span'); pre.textContent = '\u062D\u062F\u064A\u062B \u0639\u0646 \u0627\u0644\u0631\u0633\u0648\u0644 \u0645\u062D\u0645\u062F \uFDFA'; pre.style.cssText = 'display:block;font-size:.72em;opacity:.85;margin-bottom:.35em;'; a.appendChild(pre); }
    a.appendChild(document.createTextNode(v[1]));
    a.style.cssText = "font-family:" + AF + ";line-height:1.9;color:#e6c36a;";
    var sep = document.createElement('div'); sep.style.cssText = 'height:1px;width:46px;background:#3a4650;margin:10px auto;';
    var e = document.createElement('div'); e.textContent = v[2]; e.dir = 'ltr';
    e.style.cssText = isQ
        ? "font-family:Georgia,'Times New Roman','Noto Serif',serif;font-style:italic;line-height:1.5;color:#bfe3dc;"
        : "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.45;color:#bfe3dc;";
    var r = document.createElement('div'); r.textContent = v[3]; r.dir = 'ltr';
    r.style.cssText = "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:11px;color:#8fa8a3;margin-top:6px;letter-spacing:.3px;";
    d.appendChild(a); d.appendChild(sep); d.appendChild(e); d.appendChild(r); // Arabic + English (owner's order); a slightly smaller font than before, auto-fit still shrinks long entries
    function fit() {
        d.style.maxHeight = 'none';
        var abs = getComputedStyle(d).position === 'absolute'; // landscape: the verse is a side panel next to the centered icon group
        if (!abs) {
            d.style.marginTop = '0px';
            var midEl = document.getElementById('scSplMid'); // the centered icon group is out of flow: keep the verse below it
            var topEl = document.getElementById('scSplTop');
            var place = function (gap) { // icon group sits one gap under the basmala box, the verse one gap under the icon group
                if (!midEl || !topEl) return;
                var mh = midEl.offsetHeight; midEl.style.top = Math.round(topEl.getBoundingClientRect().bottom + gap + mh / 2) + 'px';
                d.style.marginTop = '0px';
                var nd = midEl.getBoundingClientRect().bottom + gap - d.getBoundingClientRect().top;
                if (nd > 0) d.style.marginTop = Math.round(nd) + 'px';
            };
            place(18); d.__place = place;
        }
        var avail = abs ? Math.round(window.innerHeight * 0.86) : Math.max(80, (hint ? hint.getBoundingClientRect().top : window.innerHeight) - d.getBoundingClientRect().top - 10);
        var fs = 15;
        for (; fs >= 11; fs--) { a.style.fontSize = fs + 'px'; e.style.fontSize = Math.max(10, Math.round(fs * 0.6)) + 'px'; d.style.maxHeight = avail + 'px'; if (d.scrollHeight <= avail + 1) break; }
        if (!abs && d.__place && document.getElementById('scSplTop') && document.getElementById('scSplMid')) { // (splash already removed: skip) spread the leftover height evenly so no gap is big (14 to 48 px)
            var hr = hint ? hint.getBoundingClientRect().top : window.innerHeight, tb = document.getElementById('scSplTop').getBoundingClientRect().bottom, mh2 = document.getElementById('scSplMid').offsetHeight;
            var gap = Math.max(14, Math.min(48, Math.floor((hr - 10 - tb - mh2 - d.scrollHeight) / 3)));
            d.__place(gap);
        }
    }
    sp.insertBefore(d, hint); fit(); window.addEventListener('orientationchange', function(){setTimeout(fit,200)}); setTimeout(fit, 300); setTimeout(fit, 900); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); window.addEventListener('resize', fit);
    if (hint) { hint.style.visibility = 'hidden'; setTimeout(function () { hint.style.visibility = 'visible'; }, 5000); }
})();

// ===== js/hershey.js =====
// Hershey Roman Simplex (public domain, EMS/Hershey Text tables). Glyph box: x 0..2*adv, cap top y=1, baseline y=22 (21 units = text height).
window.SC_HER = (function () {
    const D = {"0":["M9,1 L6,2 4,5 3,10 3,13 4,18 6,21 9,22 11,22 14,21 16,18 17,13 17,10 16,5 14,2 11,1 9,1",10],"1":["M6,5 L8,4 11,1 11,22",10],"2":["M4,6 L4,5 5,3 6,2 8,1 12,1 14,2 15,3 16,5 16,7 15,9 13,12 3,22 17,22",10],"3":["M5,1 L16,1 10,9 13,9 15,10 16,11 17,14 17,16 16,19 14,21 11,22 8,22 5,21 4,20 3,18",10],"4":["M13,1 L3,15 18,15 M13,1 L13,22",10],"5":["M15,1 L5,1 4,10 5,9 8,8 11,8 14,9 16,11 17,14 17,16 16,19 14,21 11,22 8,22 5,21 4,20 3,18",10],"6":["M16,4 L15,2 12,1 10,1 7,2 5,5 4,10 4,15 5,19 7,21 10,22 11,22 14,21 16,19 17,16 17,15 16,12 14,10 11,9 10,9 7,10 5,12 4,15",10],"7":["M17,1 L7,22 M3,1 L17,1",10],"8":["M8,1 L5,2 4,4 4,6 5,8 7,9 11,10 14,11 16,13 17,15 17,18 16,20 15,21 12,22 8,22 5,21 4,20 3,18 3,15 4,13 6,11 9,10 13,9 15,8 16,6 16,4 15,2 12,1 8,1",10],"9":["M16,8 L15,11 13,13 10,14 9,14 6,13 4,11 3,8 3,7 4,4 6,2 9,1 10,1 13,2 15,4 16,8 16,13 15,18 13,21 10,22 8,22 5,21 4,19",10],"!":["M5,1 L5,15 M5,20 L4,21 5,22 6,21 5,20",5],"\"":["M4,1 L4,8 M12,1 L12,8",8],"#":["M11,-3 L4,29 M17,-3 L10,29 M4,10 L18,10 M3,16 L17,16",11],"$":["M8,-3 L8,26 M12,-3 L12,26 M17,4 L15,2 12,1 8,1 5,2 3,4 3,6 4,8 5,9 7,10 13,12 15,13 16,14 17,16 17,19 15,21 12,22 8,22 5,21 3,19",10],"%":["M21,1 L3,22 M8,1 L10,3 10,5 9,7 7,8 5,8 3,6 3,4 4,2 6,1 8,1 10,2 13,3 16,3 19,2 21,1 M17,15 L15,16 14,18 14,20 16,22 18,22 20,21 21,19 21,17 19,15 17,15",12],"&":["M23,10 L23,9 22,8 21,8 20,9 19,11 17,16 15,19 13,21 11,22 7,22 5,21 4,20 3,18 3,16 4,14 5,13 12,9 13,8 14,6 14,4 13,2 11,1 9,2 8,4 8,6 9,9 11,12 16,19 18,21 20,22 22,22 23,21 23,20",13],"'":["M5,3 L4,2 5,1 6,2 6,4 5,6 4,7",5],"(":["M11,-3 L9,-1 7,2 5,6 4,11 4,15 5,20 7,24 9,27 11,29",7],")":["M3,-3 L5,-1 7,2 9,6 10,11 10,15 9,20 7,24 5,27 3,29",7],"*":["M8,7 L8,19 M3,10 L13,16 M13,10 L3,16",8],"+":["M13,4 L13,22 M4,13 L22,13",13],",":["M5,18 L4,19 3,18 4,17 5,18 5,20 3,22",4],"-":["M4,13 L22,13",13],".":["M4,17 L3,18 4,19 5,18 4,17",4],"/":["M20,-3 L2,29",11],":":["M4,10 L3,11 4,12 5,11 4,10 M4,17 L3,18 4,19 5,18 4,17",4],";":["M4,10 L3,11 4,12 5,11 4,10 M5,18 L4,19 3,18 4,17 5,18 5,20 3,22",4],"<":["M20,4 L4,13 20,22",12],"=":["M4,10 L22,10 M4,16 L22,16",13],">":["M4,4 L20,13 4,22",12],"?":["M3,6 L3,5 4,3 5,2 7,1 11,1 13,2 14,3 15,5 15,7 14,9 13,10 9,12 9,15 M9,20 L8,21 9,22 10,21 9,20",9],"@":["M18,9 L17,7 15,6 12,6 10,7 9,8 8,11 8,14 9,16 11,17 14,17 16,16 17,14 M12,6 L10,8 9,11 9,14 10,16 11,17 M18,6 L17,14 17,16 19,17 21,17 23,15 24,12 24,10 23,7 22,5 20,3 18,2 15,1 12,1 9,2 7,3 5,5 4,7 3,10 3,13 4,16 5,18 7,20 9,21 12,22 15,22 18,21 20,20 21,19 M19,6 L18,14 18,16 19,17",14],"A":["M9,1 L1,22 M9,1 L17,22 M4,15 L14,15",9],"B":["M4,1 L4,22 M4,1 L13,1 16,2 17,3 18,5 18,7 17,9 16,10 13,11 M4,11 L13,11 16,12 17,13 18,15 18,18 17,20 16,21 13,22 4,22",10],"C":["M18,6 L17,4 15,2 13,1 9,1 7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17",11],"D":["M4,1 L4,22 M4,1 L11,1 14,2 16,4 17,6 18,9 18,14 17,17 16,19 14,21 11,22 4,22",10],"E":["M4,1 L4,22 M4,1 L17,1 M4,11 L12,11 M4,22 L17,22",9],"F":["M4,1 L4,22 M4,1 L17,1 M4,11 L12,11",8],"G":["M18,6 L17,4 15,2 13,1 9,1 7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 18,14 M13,14 L18,14",11],"H":["M4,1 L4,22 M18,1 L18,22 M4,11 L18,11",11],"I":["M4,1 L4,22",4],"J":["M12,1 L12,17 11,20 10,21 8,22 6,22 4,21 3,20 2,17 2,15",8],"K":["M4,1 L4,22 M18,1 L4,15 M9,10 L18,22",10],"L":["M4,1 L4,22 M4,22 L16,22",7],"M":["M4,1 L4,22 M4,1 L12,22 M20,1 L12,22 M20,1 L20,22",12],"N":["M4,1 L4,22 M4,1 L18,22 M18,1 L18,22",11],"O":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1",11],"P":["M4,1 L4,22 M4,1 L13,1 16,2 17,3 18,5 18,8 17,10 16,11 13,12 4,12",10],"Q":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1 M12,18 L18,24",11],"R":["M4,1 L4,22 M4,1 L13,1 16,2 17,3 18,5 18,7 17,9 16,10 13,11 4,11 M11,11 L18,22",10],"S":["M17,4 L15,2 12,1 8,1 5,2 3,4 3,6 4,8 5,9 7,10 13,12 15,13 16,14 17,16 17,19 15,21 12,22 8,22 5,21 3,19",10],"T":["M8,1 L8,22 M1,1 L15,1",8],"U":["M4,1 L4,16 5,19 7,21 10,22 12,22 15,21 17,19 18,16 18,1",11],"V":["M1,1 L9,22 M17,1 L9,22",9],"W":["M2,1 L7,22 M12,1 L7,22 M12,1 L17,22 M22,1 L17,22",12],"X":["M3,1 L17,22 M17,1 L3,22",10],"Y":["M1,1 L9,11 9,22 M17,1 L9,11",9],"Z":["M17,1 L3,22 M3,1 L17,1 M3,22 L17,22",10],"[":["M4,-3 L4,29 M5,-3 L5,29 M4,-3 L11,-3 M4,29 L11,29",7],"\\":["M0,1 L14,25",7],"]":["M9,-3 L9,29 M10,-3 L10,29 M3,-3 L10,-3 M3,29 L10,29",7],"^":["M8,-1 L0,13 M8,-1 L16,13",8],"_":["M0,29 L18,29",9],"`":["M5,6 L3,8 3,10 4,11 5,10 4,9 3,10",4],"a":["M15,8 L15,22 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"b":["M4,1 L4,22 M4,11 L6,9 8,8 11,8 13,9 15,11 16,14 16,16 15,19 13,21 11,22 8,22 6,21 4,19",9],"c":["M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",9],"d":["M15,1 L15,22 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"e":["M3,14 L15,14 15,12 14,10 13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",9],"f":["M10,1 L8,1 6,2 5,5 5,22 M2,8 L9,8",7],"g":["M15,8 L15,24 14,27 13,28 11,29 8,29 6,28 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"h":["M4,1 L4,22 M4,12 L7,9 9,8 12,8 14,9 15,12 15,22",10],"i":["M3,1 L4,2 5,1 4,0 3,1 M4,8 L4,22",4],"j":["M5,1 L6,2 7,1 6,0 5,1 M6,8 L6,25 5,28 3,29 1,29",5],"k":["M4,1 L4,22 M14,8 L4,18 M8,14 L15,22",8],"l":["M4,1 L4,22",4],"m":["M4,8 L4,22 M4,12 L7,9 9,8 12,8 14,9 15,12 15,22 M15,12 L18,9 20,8 23,8 25,9 26,12 26,22",15],"n":["M4,8 L4,22 M4,12 L7,9 9,8 12,8 14,9 15,12 15,22",10],"o":["M8,8 L6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19 16,16 16,14 15,11 13,9 11,8 8,8",10],"p":["M4,8 L4,29 M4,11 L6,9 8,8 11,8 13,9 15,11 16,14 16,16 15,19 13,21 11,22 8,22 6,21 4,19",9],"q":["M15,8 L15,29 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"r":["M4,8 L4,22 M4,14 L5,11 7,9 9,8 12,8",6],"s":["M14,11 L13,9 10,8 7,8 4,9 3,11 4,13 6,14 11,15 13,16 14,18 14,19 13,21 10,22 7,22 4,21 3,19",9],"t":["M5,1 L5,18 6,21 8,22 10,22 M2,8 L9,8",7],"u":["M4,8 L4,18 5,21 7,22 10,22 12,21 15,18 M15,8 L15,22",10],"v":["M2,8 L8,22 M14,8 L8,22",8],"w":["M3,8 L7,22 M11,8 L7,22 M11,8 L15,22 M19,8 L15,22",11],"x":["M3,8 L14,22 M14,8 L3,22",9],"y":["M2,8 L8,22 M14,8 L8,22 6,26 4,28 2,29 1,29",8],"z":["M14,8 L3,22 M3,8 L14,8 M3,22 L14,22",9],"{":["M9,-3 L7,-2 6,-1 5,1 5,3 6,5 7,6 8,8 8,10 6,12 M7,-2 L6,0 6,2 7,4 8,5 9,7 9,9 8,11 4,13 8,15 9,17 9,19 8,21 7,22 6,24 6,26 7,28 M6,14 L8,16 8,18 7,20 6,21 5,23 5,25 6,27 7,28 9,29",7],"|":["M4,-3 L4,29",4],"}":["M5,-3 L7,-2 8,-1 9,1 9,3 8,5 7,6 6,8 6,10 8,12 M7,-2 L8,0 8,2 7,4 6,5 5,7 5,9 6,11 10,13 6,15 5,17 5,19 6,21 7,22 8,24 8,26 7,28 M8,14 L6,16 6,18 7,20 8,21 9,23 9,25 8,27 7,28 5,29",7],"~":["M3,16 L3,14 4,11 6,10 8,10 10,11 14,14 16,15 18,15 20,14 21,12 M3,14 L4,12 6,11 8,11 10,12 14,15 16,16 18,16 20,15 21,12 21,10",12],"°":["M9,1 L12,2 13,5 12,8 9,9 6,8 5,5 6,2 9,1",7],"±":["M10,5 L10,15 M5,10 L15,10 M5,19 L15,19",10],"Ø":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1 M2,22 L18,1",11],"⌀":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1 M2,22 L18,1",11],"ø":["M8,8 L6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19 16,16 16,14 15,11 13,9 11,8 8,8 M3,22 L15,8",10]," ":["",6]};
    const cache = {};
    function parse(ch) { if (cache[ch]) return cache[ch]; const g = D[ch]; if (!g) return null; const segs = []; let cur = null; (g[0].match(/[ML]|-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) || []).forEach(t => { if (t === "M") { cur = []; segs.push(cur); } else if (t !== "L") { const p = t.split(","); if (cur) cur.push(+p[0], +p[1]); } }); return cache[ch] = { s: segs, a: g[1] * 2 }; }
    return {
        ok: txt => { for (const c of txt) if (!D[c]) return false; return true; },
        width: (txt, px) => { let w = 0; for (const c of txt) w += parse(c).a; return w * px / 21; },
        draw: (ctx, txt, x, y, px, lw, col) => {
            const k = px / 21; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); let ox = x;
            for (const c of txt) { const g = parse(c); g.s.forEach(s => { for (let i = 0; i < s.length; i += 2) { const px_ = ox + s[i] * k, py_ = y - (22 - s[i + 1]) * k; if (i) ctx.lineTo(px_, py_); else ctx.moveTo(px_, py_); } if (s.length === 2) ctx.lineTo(ox + s[0] * k + 0.01, y - (22 - s[1]) * k); }); ox += g.a * k; }
            ctx.stroke(); ctx.restore();
        }
    };
})();

// ===== js/core.js =====
const canvas = document.getElementById('cadCanvas');
const ctx = canvas.getContext('2d');
const coordDisplay = document.getElementById('coordDisplay');
const snapStatus = document.getElementById('snapStatus');
const cmdPrompt = document.getElementById('cmdPrompt');
const btnFinish = document.getElementById('btnFinish');
const btnCancel = document.getElementById('btnCancel');

let width = 0, height = 0;
let offsetX = 0, offsetY = 0;
let scale = 10;
/* v3181 (Main 13:09): the view was never saved, so a board came back fitted instead of where it was left.
   These two read and restore the three globals that define the view; a record with no view keeps the fitted one. */
window.SC_viewGet = function () { try { return { s: +scale, x: +offsetX, y: +offsetY }; } catch (_) { return null; } };
window.SC_viewSet = function (v) { try {
    if (!v || !isFinite(v.s) || v.s <= 0 || !isFinite(v.x) || !isFinite(v.y)) return false;
    scale = v.s; offsetX = v.x; offsetY = v.y;
    try { if (window.SC_forceRender) window.SC_forceRender(); else if (typeof render === 'function') render(); } catch (_) { }
    return true; } catch (_) { return false; } };
let PRECISION = 3;
// Every measure in the app is in metres. A unit declared by a file header or an old save is remembered but never applied:
// the numbers are used exactly as stored (no scaling), and the user is told once.
(function () {
    let declared = '', told = '';
    try { Object.defineProperty(window, 'SC_dwgUnit', { configurable: true, get: function () { return ''; }, set: function (v) {
        declared = (typeof v === 'string') ? v : '';
        if (declared && declared !== 'meter' && declared !== told) { told = declared; setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file says its unit is {unit}. JannahCAD shows every measure in metres and uses the numbers exactly as stored (nothing was scaled).', { unit: declared }), 9000); } catch (_) {} }, 1500); }
    } }); } catch (_) {}
    window.SC_declaredUnit = function () { return declared; };
    // v256: the unit a file declares, for labelling the file and for the DXF header only.
    // SC_dwgUnit itself stays '' on purpose: measure_cogo.js scUnitF() and formats.js paper scale multiply by it,
    // so returning it here would rescale measured areas and distances (mm would divide them by 1000).
    window.SC_unitOf = function () { return declared || ''; };
})();
// v274 (Main 15:15): ONE tolerance helper for every float comparison. A caller passes the magnitude that
// produced the value, so the tolerance scales with it instead of a bare > or a magic number per site.
// REL is relative to that magnitude; ABS is only a floor for a scale that came out at or near zero.
window.SC_tol = (function () {
    const REL = 1e-10, ABS = 1e-12;
    // absolute tolerances, named once: metres for POINT/VERTEX/TINY, a squared length for LEN2,
    // a determinant for DET, and a unitless curve parameter for PARAM
    const M = { POINT: 1e-9, VERTEX: 1e-6, DET: 1e-8, TINY: 1e-12, LEN2: 1e-10, LEN2_COGO: 1e-8, LEN: 1e-8, PARAM: 1e-5, CROSS: 1e-10, MICRO: 1e-6, ANG: 1e-9, CROSS9: 1e-9 };
    function eps(scale) { const s = Math.abs(scale || 0); return Math.max(ABS, REL * s); }
    return {
        REL: REL, ABS: ABS, M: M, eps: eps,
        zero: function (v, scale) { return Math.abs(v) <= eps(scale); },                        // v is indistinguishable from 0
        eq: function (a, b, scale) { return Math.abs(a - b) <= eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        gt: function (a, b, scale) { return (a - b) > eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        lt: function (a, b, scale) { return (b - a) > eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        len2Zero: function (l2, l) { return l2 <= eps(l * l); },                                // a squared length judged against the length
        // an absolute tolerance is already the threshold, so these compare against it directly
        below: function (v, tol) { return v < tol; },
        above: function (v, tol) { return v > tol; }
    };
})();
// v257: ONE place that decides how a text is justified. Screen, SVG, PNG and PDF all read this and nothing else.
// ha/va come from the importer (DXF 72/73). anchor === 'mid' is kept only as a fallback for the labels this app
// generates itself (measure/area/id), which set anchor and no ha/va.
window.SC_textAlign = function (ent) {
    const ha = ent ? (ent.ha || (ent.anchor === 'mid' ? 'center' : '')) : '';
    const va = ent ? (ent.va || (ent.anchor === 'mid' ? 'middle' : '')) : '';
    // DXF 72: 0 left, 1 centre, 2 right.  DXF 73: 0 baseline, 1 bottom, 2 middle, 3 top.
    // vf is measured in line heights: +1 = the point is at the top of the text, -1 = at its bottom, 0.5 = middle, 0 = baseline.
    const hf = (ha === 'center' || ha === 'middle' || ha === 1) ? 0.5 : ((ha === 'right' || ha === 'end' || ha === 2) ? 1 : 0);
    const vf = (va === 'middle' || va === 'center' || va === 2) ? 0.5 : ((va === 'top' || va === 3) ? 1 : ((va === 'bottom' || va === 1) ? -1 : 0));
    return { hf: hf, vf: vf, h: hf === 0.5 ? 'center' : (hf === 1 ? 'right' : 'left'), v: vf === 0.5 ? 'middle' : (vf === 1 ? 'top' : (vf === -1 ? 'bottom' : 'baseline')) };
};
const FINGER_OFFSET_Y = 42;
// Tools that pick an existing shape act on the finger itself; point-placing tools keep the crosshair above the finger.
window.SC_FINGER_PICK = { areaBound: 1, areaMulti: 1, areaSub: 1, offset: 1, offArea: 1, offInterval: 1, divide: 1, soLineSta: 1 }; // v266: Delete / Trim / Extend / Modify now aim with the same visible crosshair as Select
function scFingerOff() { return (window.SC_FINGER_PICK && window.SC_FINGER_PICK[activeTool]) ? 0 : FINGER_OFFSET_Y; }

let entities = new Array();
let idTags = new Array();
let undoStack = new Array();
let redoStack = new Array();
let showLabels = true;
// Text & annotation engine (additive). 'auto' = world-unit text height that
// scales with zoom (readability-clamped); 'fixed' = legacy constant pixels.
let txtMode = 'auto';
let txtHeightM = 2.0;      // world-unit height (m) for labels & text in auto mode
let txtDeclutter = true;   // skip colliding labels; priority: text > leader > point

let layers = new Map();
// v286 (Mando 01:53): layer "0" exists from the start as the current layer, like AutoCAD. New items go on it.
layers.set('0', { color: '#8b949e', visible: true, locked: false });
layers.set('POINTS', { color: '#ffd54f', visible: true, locked: false });
layers.set('LINES', { color: '#58a6ff', visible: true, locked: false });
layers.set('DESIGN', { color: '#3fb950', visible: true, locked: false });
let activeLayer = 'POINTS';

/* v3274 (Main 00:22): the master started OFF and no control in the shell could turn it on, so every snap key was inert
   for anyone who never opened the snap menu. The master starts ON now. A key tap still changes only that key (v3184). */
/* v3278 (Main 02:09): the master was hardcoded ON here, so config/settings.json defaultSnap.enabled=false never took
   effect (measured on v3277: a fresh profile read snapConfig.enabled = true twice). It starts OFF again, as in v3272. */
let snapConfig = { enabled: false, node: true, end: true, mid: true, cen: true, int: true, quad: true, per: true, tan: true, near: false };
/* v3184 (Main 14:03): the snap switches were one-way. Tapping any type forced the master on, and nothing turned it back off,
   so a sweep left two settings on that were off before. The rule is now symmetric in the only way that holds both ways:
   a type tap changes that type and nothing else, and the master (Auto-Snap) is its own switch. Turning a type off can no
   longer leave the master on behind it, because turning a type on never turned it on. */
window.SC_snapToggle = function (k) {
    try {
        if (k === 'enabled') { snapConfig.enabled = (snapConfig.enabled === false); return; }
        snapConfig[k] = (snapConfig[k] === false);
    } catch (_) { }
};

let activeTool = 'pan';
let stepPoints = new Array();
let cursorWorld = { e: 0, n: 0, z: 0 };
let activeSnap = null;
let showCrosshair = false;
let isDragging = false;
let lastTouchX = 0, lastTouchY = 0;
let initialPinchDist = null;
let initialScale = scale;
let toolHandlers = new Map();
let modalHandlers = new Map();

function resizeCanvas() {
    // v127: crisp text on high-density phones: backing store = CSS size x dpr (max 2), drawing code keeps using CSS pixels
    window.SC_dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * window.SC_dpr); canvas.height = Math.round(window.innerHeight * window.SC_dpr);
    width = window.innerWidth; height = window.innerHeight;
    if (offsetX === 0 && offsetY === 0) {
        offsetX = width / 2;
        offsetY = height / 2;
    }
    render();
}
window.addEventListener('resize', resizeCanvas);

// Deep-zoom engine: coordinates are transformed RELATIVE TO THE VIEW CENTER.
// Identical math to offsetX + e*scale, but subtraction happens before scaling,
// so rendering and snapping keep full precision even at 1,000,000x zoom.
const MIN_SCALE = 1e-6, MAX_SCALE = 1e6;
function viewCenterE() { return (width / 2 - offsetX) / scale; }
function viewCenterN() { return (offsetY - height / 2) / scale; }
function worldToScreen(e, n) {
    return { x: width / 2 + (e - viewCenterE()) * scale, y: height / 2 - (n - viewCenterN()) * scale };
}

function screenToWorld(x, y) {
    return { e: viewCenterE() + (x - width / 2) / scale, n: viewCenterN() - (y - height / 2) / scale, z: undefined };
}

function updateLiveCoords(e, n, z) {
    // Z: CAD-honest. A snapped point shows its real Z. With no snap the readout shows "--" (AutoCAD has no elevation under a free cursor in a 2D view), never a fake 0.000.
    const zTxt = (typeof z === 'number' && isFinite(z)) ? z.toFixed(3) : '--';
    const full = `E: ${e.toFixed(PRECISION)} | N: ${n.toFixed(PRECISION)} | Z: ${zTxt}`;
    coordDisplay.dataset.full = full; // copy always gets the full text
    // v274: on phones <=340 px wide the readout drops the separators and puts Z on a second line (same numbers, same digits)
    coordDisplay.innerText = (window.innerWidth <= 340) ? `E${e.toFixed(PRECISION)} N${n.toFixed(PRECISION)}\nZ${zTxt}` : full;
    { const L = coordDisplay.innerText.length; if (coordDisplay.__fl !== L) { coordDisplay.__fl = L; window.SC_fitCoord(); } }
}

// v274: the readout size: largest size (CSS size down to 8px) at which the whole text is inside its box
window.SC_fitCoord = function (keep) {
    const c = document.getElementById('coordDisplay'); if (!c) return;
    // v274 (Main 17:12): ONE owner, ONE starting point. The base size is read from the CSS once and stored; every fit starts
    // from it, so the same text in the same box always ends at the same size. Before, the fit started from whatever size the
    // element happened to carry (9.5 px right after a text update, 9.25 px after a reflow) and the readout flickered at 268 px.
    if (!c.dataset.scBaseF) {
        const _s = c.style.fontSize; c.style.removeProperty('font-size');
        c.dataset.scBaseF = (parseFloat(getComputedStyle(c).fontSize) || 11).toFixed(2);
        if (_s) c.style.fontSize = _s;
    }
    const _base = parseFloat(c.dataset.scBaseF) || 11;
    // v274 (Main 17:12): ONE owner for the readout's padding as well. sketchlayout wrote padding:0 on every layout apply and
    // quickrow wrote padding-right 4/36 px, so the text box flipped 146 <-> 150 px at 268 and 166 <-> 202 px at 320-390:
    // that flipped the fitted size (9 <-> 9.25) and slid the whole readout 18 px sideways. The reserve is decided here, once.
    const _pr = c.clientWidth <= 300 ? 4 : 36;
    if (parseFloat(c.style.paddingRight) !== _pr || parseFloat(c.style.paddingTop || 0) !== 0) c.style.setProperty('padding', '0 ' + _pr + 'px 0 0', 'important');
    const _pad = _pr;
    const _room = c.clientWidth - _pad;                  // the width the glyphs may use, padding excluded
    // v274 (Main 17:12): the size is COMPUTED from the width of the text itself and verified the same way.
    // Why not scrollWidth: this box is flex-centred with overflow hidden, so a centred overflow reports clientWidth (never
    // shows the clip) and a reading taken in the same task as a size change comes back stale (152 px for a 145 px text).
    // A text Range, read after a forced reflow, is exact and repeatable: measured 5/5 identical at every size on 240, 268,
    // 320 and 390. The font is monospace (ui-monospace / Menlo / Consolas), so width is proportional to size:
    // size = base x room / text, on a 0.25 px grid with 1 px of headroom. The result depends only on (box width, text),
    // so the readout settles once and then holds still while the numbers change.
    const _rg = document.createRange();
    const _tw = () => { void c.offsetWidth; try { _rg.selectNodeContents(c); return _rg.getBoundingClientRect().width; } catch (e) { return 0; } };
    c.style.setProperty('font-size', _base.toFixed(2) + 'px', 'important');
    let f = _base;
    if (_room > 8) {
        const _w0 = _tw();
        if (_w0 > _room - 0.5) {                          // the CSS size does not hold the whole number
            f = Math.max(8, Math.min(_base, Math.floor(((_base * (_room - 1)) / _w0) * 4) / 4));
            c.style.setProperty('font-size', f.toFixed(2) + 'px', 'important');
            let _w = _tw();
            while (_w > _room - 0.5 && f > 8) { f = Math.max(8, f - 0.25); c.style.setProperty('font-size', f.toFixed(2) + 'px', 'important'); _w = _tw(); }
        }
    }
    // v274 (Main 13:50): at the 8 px floor a value that still does not fit is never cut: tighten the letter spacing instead (down to -0.6 px)
    if (_room > 8 && _tw() > _room - 0.5) { let ls = parseFloat(getComputedStyle(c).letterSpacing); if (isNaN(ls)) ls = 0; while (_tw() > _room - 0.5 && ls > -0.6) { ls -= 0.1; c.style.setProperty('letter-spacing', ls.toFixed(2) + 'px', 'important'); } }
};
// v274 (Main 17:11): the size is recomputed from the CSS base on every tick, never from the size it happens to have now.
// The old keep=true call only ever shrank, so a text update that removed the inline size left 9.5 px for one reading and the
// next tick shrank it to 9.25 - the readout flickered between two sizes at 268 px.
setInterval(() => { try { window.SC_fitCoord(); } catch (e) { } }, 1000);
document.addEventListener('DOMContentLoaded', () => { // other layout code rewrites this element's style: re-fit whenever it does
    const c = document.getElementById('coordDisplay'); if (!c) return; let t = null;
    try { let busy = false; const mo = new MutationObserver(() => { if (busy) return; busy = true; try { window.SC_fitCoord(true); } catch (e) { } try { mo.takeRecords(); } catch (e) { } busy = false; }); /* v274: fit in the same task as the change (no 30 ms window where the old size shows) */ mo.observe(c, { attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true }); } catch (e) { }
}); // late layout / font load can widen the text after the first fit
window.addEventListener('resize', () => setTimeout(window.SC_fitCoord, 100));
function copyCoords() {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(coordDisplay.dataset.full || coordDisplay.innerText);
        cmdPrompt.innerText = 'COPIED: ' + (coordDisplay.dataset.full || coordDisplay.innerText);
    }
}

function saveHistory() {
    // one snapshot per command: the drawing (entities) and its ID tags together
    undoStack.push(JSON.stringify({ __h: 1, e: entities, t: idTags }));
    SC_capHist(undoStack);
    redoStack = new Array();
    try { if (window.SC_autodraftTick) window.SC_autodraftTick(); } catch (_) {}
}
// Undo memory cap: at most 50 steps AND about 30 million characters of snapshots in total; the newest step is always kept.
function SC_capHist(st) {
    while (st.length > 50) st.shift();
    let tot = 0; for (let i = 0; i < st.length; i++) tot += st[i].length;
    let cut = false; while (st.length > 1 && tot > 30000000) { tot -= st[0].length; st.shift(); cut = true; }
    if (cut && st.length <= 3 && !(window.SC_undoWarnAt && Date.now() - window.SC_undoWarnAt < 60000)) { window.SC_undoWarnAt = Date.now(); try { if (window.SC_toast) window.SC_toast(window.SC_tv('UNDO LIMITED: this board is very large, so only the last {n} step(s) can be undone.', { n: st.length }), 7000); } catch (_) {} }
}

function restoreSnap(s) {
    const o = JSON.parse(s);
    if (o && o.__h === 1) { entities = o.e; idTags = o.t || new Array(); } else { entities = o; }
}

function undo() {
    if (undoStack.length === 0) return;
    redoStack.push(JSON.stringify({ __h: 1, e: entities, t: idTags })); SC_capHist(redoStack);
    restoreSnap(undoStack.pop());
    /* v3339 (Main 04:47): an Undo is a real edit and registers like one. It used to leave SC_dirty alone, so the save
       guard read the smaller board as a boot-time shrink, refused the save and the undone element came back on the next
       open. Setting the flag a delete already sets lets the smaller board be written; nothing else in the guard moves. */
    try { window.SC_dirty = true; } catch (_) { }
    try { window.SC_editSession && window.SC_editSession(); } catch (_) { }
    try { window.SC_clearMarks && window.SC_clearMarks(); } catch (_) { } // v3263: Undo also clears a DIST readout
    render();
    try { window.SC_rowSync && window.SC_rowSync(); } catch (_) { }
}

function redo() {
    if (redoStack.length === 0) return;
    undoStack.push(JSON.stringify({ __h: 1, e: entities, t: idTags })); SC_capHist(undoStack);
    restoreSnap(redoStack.pop());
    /* v3339 (Main 04:47): a Redo is a real edit for the same reason an Undo is - see undo(). */
    try { window.SC_dirty = true; } catch (_) { }
    try { window.SC_editSession && window.SC_editSession(); } catch (_) { }
    try { window.SC_clearMarks && window.SC_clearMarks(); } catch (_) { } // v3263: Redo clears a DIST readout
    render();
    try { window.SC_rowSync && window.SC_rowSync(); } catch (_) { }
}

// A different drawing was opened / created / imported: its history starts empty,
// so Undo can never bring back items of another drawing.
function SC_resetHistory() {
    undoStack = new Array(); redoStack = new Array();
    if (typeof refreshUndoChipGlobal === 'function') refreshUndoChipGlobal();
}
window.SC_resetHistory = SC_resetHistory;
// =========================================================================
// [END CORE PART 1]
// =========================================================================
function getAllSegments() {
    let segs = new Array();
    entities.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (ent.type === 'line' || ent.type === 'leader') {
            segs.push({ p1: ent.p1, p2: ent.p2, ent: ent });
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            for (let i = 0; i < ent.pts.length - 1; i++) {
                segs.push({ p1: ent.pts.at(i), p2: ent.pts.at(i + 1), ent: ent });
            }
            if (ent.closed && ent.pts.length > 2) {
                segs.push({ p1: ent.pts.at(ent.pts.length - 1), p2: ent.pts.at(0), ent: ent });
            }
        }
    });
    return segs;
}

function calcLineIntersection(a, b, c, d, extend) {
    const denom = (b.e - a.e) * (d.n - c.n) - (b.n - a.n) * (d.e - c.e);
    if (SC_tol.below(Math.abs(denom), SC_tol.M.CROSS)) return null;
    const t = ((c.e - a.e) * (d.n - c.n) - (c.n - a.n) * (d.e - c.e)) / denom;
    const u = ((c.e - a.e) * (b.n - a.n) - (c.n - a.n) * (b.e - a.e)) / denom;
    if (!extend && (t < 0 || t > 1 || u < 0 || u > 1)) return null;
    return {
        e: a.e + t * (b.e - a.e),
        n: a.n + t * (b.n - a.n),
        z: (a.z || 0) + t * ((b.z || 0) - (a.z || 0))
    };
}

try { document.addEventListener('touchstart', () => { window.__scTouchT = Date.now(); }, { capture: true, passive: true }); } catch (_) {}
function findAutoSnap(screenX, screenY, force) {
    if (!snapConfig.enabled) return null;
    // v95: big drawings - snap runs only while a command needs a point (AutoCAD-literal); idle pan / zoom / tap-select do no snap work. Grips pass force.
    if (!force && entities.length > 3000 && (activeTool === 'select' || activeTool === 'pan') && !window.SC_cmdWantsPoint) return null;
    window.SC_snapCalls = (window.SC_snapCalls || 0) + 1;
    let best = null;
    let minDist = window.SC_snapAperture || (activeTool === 'select' ? 45 : ((Date.now() - (window.__scTouchT || 0) < 4000) ? 28 : 12)); // A6: mouse / pen aperture 12 px (AutoCAD uses 10), a finger keeps 28 px;   // aperture px: v86 drawing tools 28 (was 45, a snap trapped small moves); select pick stays 45

    // Priority (v75): the nearest snap wins, but a precise snap (End, Node, Center, Intersection) beats a loose one
    // (Mid, Quadrant, Perpendicular, Tangent) that is less than 3px closer, and Nearest only wins when nothing else is in range.
    const LOOSE = { MID: 3, QUA: 3, PER: 3, TAN: 3 };
    const ap0 = minDist; let nea = null, neaD = ap0;
    const testPt = (e, n, z, kind, label) => {
        z = (typeof z === 'number' && isFinite(z)) ? z : undefined; // a real Z of 0.000 stays real; only truly missing Z stays missing
        const s = worldToScreen(e, n);
        if (kind === 'NEA') { const dn = Math.hypot(s.x - screenX, s.y - screenY); if (dn < neaD) { neaD = dn; nea = { e: e, n: n, z: z, type: kind, id: label || kind }; } return; }
        const d = Math.hypot(s.x - screenX, s.y - screenY) + (LOOSE[kind] || 0);
        if (d < minDist) {
            minDist = d;
            best = { e: e, n: n, z: z, type: kind, id: label || kind };
        }
    };

    if (snapConfig.node) {
        idTags.forEach(tag => testPt(tag.e, tag.n, tag.z, 'ID_NODE', tag.label));
    }

    let segs, SE = entities;
    if (entities.length > 3000) { // v95: big drawings - cached segment grid; only segments near the cursor can produce a snap (every snap point lies ON a segment)
        let sg = 0; for (let i = 0; i < entities.length; i += Math.ceil(entities.length / 64)) { const e = entities[i], q = e.p1 || (e.pts && e.pts[0]) || e.center || e; sg += (q.e || 0) + (q.n || 0); }
        for (const l of layers.values()) if (l.visible === false) sg += 1e-3;
        let c = window._scSegC;
        if (!(c && c.ents === entities && c.len === entities.length && c.sg === sg && Date.now() - c.t < 1500)) {
            const all = getAllSegments(); let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
            for (let k = 0; k < all.length; k++) { const g = all[k]; X0 = Math.min(X0, g.p1.e, g.p2.e); X1 = Math.max(X1, g.p1.e, g.p2.e); Y0 = Math.min(Y0, g.p1.n, g.p2.n); Y1 = Math.max(Y1, g.p1.n, g.p2.n); }
            const G = 200, cw = Math.max((X1 - X0) / G, 1e-9), ch = Math.max((Y1 - Y0) / G, 1e-9), cells = new Map();
            for (let k = 0; k < all.length; k++) { const g = all[k], a0 = Math.floor((Math.min(g.p1.e, g.p2.e) - X0) / cw), a1 = Math.floor((Math.max(g.p1.e, g.p2.e) - X0) / cw), b0 = Math.floor((Math.min(g.p1.n, g.p2.n) - Y0) / ch), b1 = Math.floor((Math.max(g.p1.n, g.p2.n) - Y0) / ch); if ((a1 - a0 + 1) * (b1 - b0 + 1) > 400) { (cells.get('L') || cells.set('L', []).get('L')).push(g); continue; } for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const key = a * 1000 + b; (cells.get(key) || cells.set(key, []).get(key)).push(g); } }
            c = window._scSegC = { se: entities.filter(e => e.type === 'point' || e.type === 'circle' || e.type === 'arc' || e.type === 'text'), ents: entities, len: entities.length, sg: sg, t: Date.now(), cells: cells, X0: X0, Y0: Y0, cw: cw, ch: ch };
        }
        SE = c.se;
        const c0 = screenToWorld(screenX, screenY), c1 = screenToWorld(screenX + minDist + 20, screenY), tol = Math.hypot(c1.e - c0.e, c1.n - c0.n);
        const a0 = Math.floor((c0.e - tol - c.X0) / c.cw), a1 = Math.floor((c0.e + tol - c.X0) / c.cw), b0 = Math.floor((c0.n - tol - c.Y0) / c.ch), b1 = Math.floor((c0.n + tol - c.Y0) / c.ch);
        const seen = new Set(); let cand = [];
        const add = arr => { if (arr) for (let k = 0; k < arr.length && cand.length < 60000; k++) if (!seen.has(arr[k])) { seen.add(arr[k]); cand.push(arr[k]); } };
        add(c.cells.get('L'));
        if ((a1 - a0 + 1) * (b1 - b0 + 1) <= 4000) { for (let a = Math.max(a0, -1); a <= a1; a++) for (let b = Math.max(b0, -1); b <= b1; b++) add(c.cells.get(a * 1000 + b)); }
        else c.cells.forEach((arr, key) => { if (key === 'L') return; const a = Math.round(key / 1000), b = key - a * 1000; if (a >= a0 - 1 && a <= a1 + 1 && b >= b0 - 1 && b <= b1 + 1) add(arr); });
        // keep the segments really near the cursor (point-to-segment distance), nearest first; in-session lines are never cut by insertion order
        const px = c0.e, py = c0.n, d2 = g => { const dx = g.p2.e - g.p1.e, dy = g.p2.n - g.p1.n, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - g.p1.e) * dx + (py - g.p1.n) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = g.p1.e + t * dx - px, fy = g.p1.n + t * dy - py; return fx * fx + fy * fy; };
        const tl2 = tol * tol; const sc2 = [];
        for (let k = 0; k < cand.length; k++) { const dd = d2(cand[k]); if (dd <= tl2) sc2.push([dd, cand[k]]); }
        sc2.sort((u, v) => u[0] - v[0]); segs = sc2.slice(0, 150).map(u => u[1]);
    } else segs = getAllSegments();
    SE.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (snapConfig.node && ent.type === 'point') testPt(ent.e, ent.n, ent.z, 'NODE', (typeof ent.id === 'string' && /^DWG\d+$/.test(ent.id)) ? '' : ent.id);
        if (snapConfig.cen && (ent.type === 'circle' || ent.type === 'arc')) testPt(ent.center.e, ent.center.n, ent.center.z, 'CEN', 'CENTER');
    });

    segs.forEach(s => {
        if (snapConfig.end) {
            testPt(s.p1.e, s.p1.n, s.p1.z, 'END', 'ENDPOINT');
            testPt(s.p2.e, s.p2.n, s.p2.z, 'END', 'ENDPOINT');
        }
        if (snapConfig.mid) {
            testPt((s.p1.e + s.p2.e) / 2, (s.p1.n + s.p2.n) / 2, (typeof s.p1.z === 'number' && isFinite(s.p1.z) && typeof s.p2.z === 'number' && isFinite(s.p2.z)) ? (s.p1.z + s.p2.z) / 2 : undefined, 'MID', 'MIDPOINT');
        }
    });

    if (snapConfig.int && segs.length > 1) {
        for (let i = 0; i < segs.length; i++) {
            for (let j = i + 1; j < segs.length; j++) {
                const inter = calcLineIntersection(segs.at(i).p1, segs.at(i).p2, segs.at(j).p1, segs.at(j).p2, false);
                if (inter) testPt(inter.e, inter.n, inter.z, 'INT', 'INTERSECT');
            }
        }
    }

    // --- Extended snap modes (GstarCAD/DWG FastView mobile guide 3.3.4) ---
    if (snapConfig.quad) {
        SE.forEach(ent => {
            const lay = layers.get(ent.layer);
            if (lay && !lay.visible) return;
            if ((ent.type === 'circle' || ent.type === 'arc') && ent.radius > 0) {
                const c = ent.center, r = ent.radius;
                testPt(c.e + r, c.n, c.z, 'QUA', 'QUADRANT');
                testPt(c.e - r, c.n, c.z, 'QUA', 'QUADRANT');
                testPt(c.e, c.n + r, c.z, 'QUA', 'QUADRANT');
                testPt(c.e, c.n - r, c.z, 'QUA', 'QUADRANT');
            }
        });
    }

    const refPt = (typeof stepPoints !== 'undefined' && stepPoints.length > 0) ? stepPoints.at(-1) : null;
    if (snapConfig.near || (snapConfig.per && refPt)) {
        const cur = screenToWorld(screenX, screenY);
        segs.forEach(s => {
            const dx = s.p2.e - s.p1.e, dy = s.p2.n - s.p1.n;
            const L2 = dx * dx + dy * dy;
            if (SC_tol.below(L2, SC_tol.M.TINY)) return;
            if (snapConfig.near) {
                let t = ((cur.e - s.p1.e) * dx + (cur.n - s.p1.n) * dy) / L2;
                t = Math.max(0, Math.min(1, t));
                testPt(s.p1.e + t * dx, s.p1.n + t * dy, (s.p1.z || 0) + t * ((s.p2.z || 0) - (s.p1.z || 0)), 'NEA', 'NEAREST');
            }
            if (snapConfig.per && refPt) {
                const t = ((refPt.e - s.p1.e) * dx + (refPt.n - s.p1.n) * dy) / L2;
                const fx = s.p1.e + t * dx, fy = s.p1.n + t * dy;
                if (SC_tol.above(t, 0) && SC_tol.below(t, 1) && SC_tol.above(Math.hypot(refPt.e - fx, refPt.n - fy), SC_tol.M.VERTEX)) {
                    testPt(fx, fy, refPt.z, 'PER', 'PERPENDIC');
                }
            }
        });
    }

    if (snapConfig.tan && refPt) {
        SE.forEach(ent => {
            const lay = layers.get(ent.layer);
            if (lay && !lay.visible) return;
            if ((ent.type === 'circle' || ent.type === 'arc') && ent.radius > 0) {
                const c = ent.center, r = ent.radius;
                const d = Math.hypot(refPt.e - c.e, refPt.n - c.n);
                if (!SC_tol.above(d, r + SC_tol.M.POINT)) return;
                const a = Math.atan2(refPt.n - c.n, refPt.e - c.e);
                const b = Math.acos(Math.min(1, r / d));
                testPt(c.e + r * Math.cos(a + b), c.n + r * Math.sin(a + b), c.z, 'TAN', 'TANGENT');
                testPt(c.e + r * Math.cos(a - b), c.n + r * Math.sin(a - b), c.z, 'TAN', 'TANGENT');
            }
        });
    }
    // --- v75 additions: arc end points, text insertion, circle/arc intersections and Nearest on circles ---
    SE.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (snapConfig.end && ent.type === 'arc' && ent.radius > 0) {
            [ent.startAngle, ent.endAngle].forEach(a => testPt(ent.center.e + ent.radius * Math.cos(a), ent.center.n - ent.radius * Math.sin(a), ent.center.z, 'END', 'ENDPOINT'));
        }
        if (snapConfig.node && ent.type === 'text') testPt(ent.e, ent.n, ent.z, 'NODE', 'INSERT');
        if (snapConfig.near && (ent.type === 'circle') && ent.radius > 0) {
            const cur = screenToWorld(screenX, screenY), dx = cur.e - ent.center.e, dy = cur.n - ent.center.n, L = Math.hypot(dx, dy);
            if (SC_tol.above(L, SC_tol.M.POINT)) testPt(ent.center.e + dx / L * ent.radius, ent.center.n + dy / L * ent.radius, ent.center.z, 'NEA', 'NEAREST');
        }
    });
    if (snapConfig.int) {
        let circs = SE.filter(e => e.type === 'circle' && e.radius > 0 && !(layers.get(e.layer) && !layers.get(e.layer).visible));
        if (circs.length > 60) { const w = screenToWorld(screenX, screenY), w1 = screenToWorld(screenX + 120, screenY), tl = Math.hypot(w1.e - w.e, w1.n - w.n); circs = circs.filter(c => Math.abs(c.center.e - w.e) < tl + c.radius && Math.abs(c.center.n - w.n) < tl + c.radius); }
        circs.forEach(c => {
            segs.forEach(sg => { // segment / circle
                const dx = sg.p2.e - sg.p1.e, dy = sg.p2.n - sg.p1.n, fx = sg.p1.e - c.center.e, fy = sg.p1.n - c.center.n;
                const A = dx * dx + dy * dy; if (SC_tol.below(A, SC_tol.M.TINY)) return;
                const B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - c.radius * c.radius, D = B * B - 4 * A * C;
                if (D < 0) return;
                [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].forEach(t => { if (t >= 0 && t <= 1) testPt(sg.p1.e + t * dx, sg.p1.n + t * dy, 0, 'INT', 'INTERSECT'); });
            });
        });
        for (let i = 0; i < circs.length; i++) for (let j = i + 1; j < circs.length; j++) { // circle / circle
            const a = circs[i], b = circs[j], d = Math.hypot(b.center.e - a.center.e, b.center.n - a.center.n);
            if (SC_tol.below(d, SC_tol.M.POINT) || SC_tol.above(d, a.radius + b.radius) || SC_tol.below(d, Math.abs(a.radius - b.radius))) continue;
            const x = (d * d + a.radius * a.radius - b.radius * b.radius) / (2 * d), h = Math.sqrt(Math.max(0, a.radius * a.radius - x * x));
            const ux = (b.center.e - a.center.e) / d, uy = (b.center.n - a.center.n) / d, px = a.center.e + ux * x, py = a.center.n + uy * x;
            testPt(px - uy * h, py + ux * h, 0, 'INT', 'INTERSECT'); testPt(px + uy * h, py - ux * h, 0, 'INT', 'INTERSECT');
        }
    }
    return best || nea;
}

function drawPointSymbol(sx, sy, color) {
    // v158: AutoCAD PDMODE style: base (none/dot/plus/x/tick) + optional circle + optional square; PDSIZE relative/absolute; optional point colour
    let md = window.SC_pdMode || { b: 'x', c: 1, q: 0 };
    // v196: imported DWG points follow the DWG's own PDMODE/PDSIZE until the user saves his own Point Size setting (his setting wins)
    const dp = window.SC_dwgPd; let userSet = false; { const G = window.__scGen || 0, T = Date.now(); if (window.__scUsG === G && T - window.__scUsT < 300) userSet = window.__scUs; else { try { userSet = !!localStorage.getItem('sc_ptmode') || !!localStorage.getItem('sc_pdmode'); } catch (_) { } window.__scUs = userSet; window.__scUsG = G; window.__scUsT = T; } }
    const useDwg = dp && !userSet && window.SC_ptSizeMode !== 'abs' && window.SC_ptSizeMode !== 'screen';
    if (useDwg) { const lo = dp.mode & 7; md = { b: ['dot', 'none', 'plus', 'x', 'tick'][lo] || 'dot', c: (dp.mode & 32) ? 1 : 0, q: (dp.mode & 64) ? 1 : 0 }; }
    if (window.SC_ptColor) color = window.SC_ptColor;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = SC_LW(md.b === 'dot' && !md.c && !md.q ? 1.2 : 0.9);
    // v187: drawing content is in WORLD units. 'abs' = the size he typed; 'auto' (default) = size derived from the drawing extents (cached); 'screen' only when he chose it.
    let R;
    if (useDwg) { const ps = dp.size; R = ps > 0 ? Math.max(1, ps * scale / 2) : Math.max(1.5, (ps < 0 ? -ps : 5) / 100 * (canvas.clientHeight || 780) / 2); }
    else if (window.SC_ptSizeMode === 'screen') R = 4;
    else if (window.SC_ptSizeMode === 'abs') R = Math.max(1, (window.SC_ptAbs || 0.5) * scale / 2);
    else {
        const ck = window._scPtAuto;
        if (!ck || ck.n !== entities.length) {
            let x0 = 1e300, y0 = 1e300, x1 = -1e300, y1 = -1e300;
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e.type === 'point') { if (e.e < x0) x0 = e.e; if (e.e > x1) x1 = e.e; if (e.n < y0) y0 = e.n; if (e.n > y1) y1 = e.n; } }
            const d = (x1 > x0 || y1 > y0) ? Math.hypot(x1 - x0, y1 - y0) : 0;
            window._scPtAuto = { n: entities.length, w: d > 0 ? Math.min(2, Math.max(0.05, d * 0.002)) : 0.5 };
        }
        R = Math.max(1.5, window._scPtAuto.w * scale / 2);
    }
    const X = R * 1.1;
    ctx.beginPath();
    if (md.b === 'dot') { ctx.arc(sx, sy, Math.max(1.5, R / 2.5), 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); }
    else if (md.b === 'plus') { ctx.moveTo(sx - X, sy); ctx.lineTo(sx + X, sy); ctx.moveTo(sx, sy - X); ctx.lineTo(sx, sy + X); }
    else if (md.b === 'x') { ctx.moveTo(sx - X, sy - X); ctx.lineTo(sx + X, sy + X); ctx.moveTo(sx + X, sy - X); ctx.lineTo(sx - X, sy + X); }
    else if (md.b === 'tick') { ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - X); }
    if (md.c) { ctx.moveTo(sx + R, sy); ctx.arc(sx, sy, R, 0, Math.PI * 2); }
    if (md.q) ctx.rect(sx - R, sy - R, R * 2, R * 2);
    ctx.stroke();
}

// Display-preference hooks (additive, opt-in via the settings drawer).
// SC_LW scales line weights; window.SC_grid = {on, color, bg} customizes grid/bg.
function SC_LW(w) { return w * (window.SC_lineScale || 1); }

function drawGrid() {
    ctx.setTransform(window.SC_dpr || 1, 0, 0, window.SC_dpr || 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const gpref = window.SC_grid || {};
    if (gpref.bg) { ctx.fillStyle = gpref.bg; ctx.fillRect(0, 0, width, height); }
    const gridCol = gpref.color || '#161b22';
    if (gpref.on === false) return;
    // Adaptive grid step (1-2-5 family): ~10-25 lines on screen at ANY zoom level
    const minPx = 40;
    let step = Math.pow(10, Math.floor(Math.log10(minPx / scale)));
    if (step * scale < minPx) step *= 2;
    if (step * scale < minPx) step *= 2.5;
    if (step * scale < minPx) step *= 2;

    const tl = screenToWorld(0, 0);
    const br = screenToWorld(width, height);
    const sE = Math.floor(tl.e / step) * step;
    const eE = Math.ceil(br.e / step) * step;
    const sN = Math.floor(br.n / step) * step;
    const eN = Math.ceil(tl.n / step) * step;

    ctx.lineWidth = 1;
    const gridOk = isFinite(sE) && isFinite(eE) && isFinite(sN) && isFinite(eN) && isFinite(step) && step > 0 && (eE - sE) / step < 2000 && (eN - sN) / step < 2000 && sE + step !== sE && sN + step !== sN; // absurd coordinates: skip the grid instead of looping forever
    for (let e = sE; gridOk && e <= eE; e += step) {
        const sx = worldToScreen(e, 0).x;
        ctx.strokeStyle = (Math.abs(e) < 1e-5) ? '#238636' : gridCol;
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, height); ctx.stroke();
    }
    for (let n = sN; gridOk && n <= eN; n += step) {
        const sy = worldToScreen(0, n).y;
        ctx.strokeStyle = (Math.abs(n) < 1e-5) ? '#da3633' : gridCol;
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(width, sy); ctx.stroke();
    }
    ctx.fillStyle = '#8b949e';
    ctx.font = '10px monospace';
    const stepTxt = (window.SC_dwgUnit && entities.length) ? (+step.toPrecision(3)) + ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] : step >= 1 ? step + 'm' : (step < 0.001 ? (step * 1e6).toFixed(0) + 'µm' : (step * 1000).toFixed(step < 0.01 ? 0 : 1) + 'mm');
    // v75: the notes live at the TOP-RIGHT of the drawing area (below the top bar), right-aligned, two lines
    let T0 = 104; try { const cd = document.getElementById('coordDisplay'); if (cd) { const r = (cd.closest('#scTopInfo, .status-bar, .top-info') || cd.parentElement).getBoundingClientRect(); if (r.bottom > 40 && r.bottom < 220) T0 = r.bottom; } } catch (e) {}
    window.SC_notesTop = T0;
    ctx.textAlign = 'right';
    { // never let the GPS button cover the notes: shrink the font until the longest line ends right of the button
        const nx = window.SC_notesX || width - 8, zt = 'ZOOM x' + (scale >= 10 ? scale.toFixed(0) : scale >= 1 ? scale.toFixed(1) : scale >= 0.01 ? scale.toFixed(2) : scale.toFixed(4)), gt = 'GRID: ' + stepTxt;
        let gb = null; try { gb = document.getElementById('scFabGps'); gb = gb ? gb.getBoundingClientRect() : null; if (gb && !gb.width) gb = null; } catch (_) {}
        let _hudBase = T0 + 20; try {
            /* measured at 320: coordDisplay ends at 140, so its bottom + 4 = 144 lands on the icon row (142-188).
               The lines go below every top row instead, so they cover nothing. */
            let _b0 = 0; const _row = [];
            ['coordDisplay', 'scFabGps'].forEach(function (id) { const el = document.getElementById(id); if (el) _row.push(el); });
            { const u = document.getElementById('tbUndo') || document.getElementById('tbSelect'); if (u && u.parentElement) _row.push(u.parentElement); }
            _row.forEach(function (el) { if (!el.getClientRects().length) return;
                const r = el.getBoundingClientRect(); if (r.bottom > _b0 && r.bottom < innerHeight * 0.45) _b0 = r.bottom; });
            if (_b0) _hudBase = _b0 + 4;
        } catch (_e0) {}
        // v127: GRID / ZOOM centred in their own cell (between the GPS box and the right edge), vertically centred on the GPS box
        const cellL = gb && gb.top < T0 + 60 && gb.bottom > T0 - 20 ? gb.right + 3 : 0; let cellR = nx + 2; if (!cellL) { try { const pg = document.getElementById('scPropBtns'); if (pg && pg.getClientRects().length) { const _pr = pg.getBoundingClientRect(); if (_pr.top < _hudBase + 40) cellR = Math.min(cellR, _pr.left - 4); } } catch (_) {} } const _u = 0; let cx, cw, fb = false; { let cR = cellR; try { const pb = document.getElementById('scOrthoPill'); if (pb && pb.getClientRects().length && gb) { const r = pb.getBoundingClientRect(); if (r.bottom > gb.top && r.top < gb.bottom && r.right > cellL && r.left < cR) cR = r.left - 3; } } catch (_) {} cx = (cellL + cR) / 2; cw = cR - cellL - 4; if (cw < 46) { fb = true; cw = 9999; } } // v263 item 24: the ORTHO pill never covers GRID/ZOOM; when no room is left beside it, both lines move to the bottom-left, above the board tabs
        let px = 11; ctx.font = 'bold ' + px + 'px monospace';
        while (px > 6 && Math.max(ctx.measureText(zt).width, ctx.measureText(gt).width) > cw) { px -= 0.5; ctx.font = 'bold ' + px + 'px monospace'; }
        /* v3084 (Main 06:21): GRID/ZOOM were drawn at notesTop+20 = 99, inside the coordinate row (#coordDisplay 96-140 at
           320), so they covered it and were cut off. They are now drawn below that row, same font, size and colour. */
        window.SC_hudTop = _hudBase;
        const cy = gb && cellL ? (gb.top + gb.bottom) / 2 : _hudBase + px * 1.3;
        /* v3361 (owner 06:56): the GRID/ZOOM line sits directly under the quick-tools row, small gap. */
        const _qtB = (function () {
            let b = 0;
            try { const e = document.querySelector('.ribbon-row3'); if (e && e.getClientRects().length) { const r = e.getBoundingClientRect().bottom; if (r > b && r < 260) b = r; } } catch (_e1) { }
            ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw'].forEach(function (id) { try { const e = document.getElementById(id); if (e && e.getClientRects().length) { const r = e.getBoundingClientRect().bottom; if (r > b && r < 260) b = r; } } catch (_e2) { } });
            return b || 97;
        })();
        const _arY = _qtB + 3 + Math.max(8, px);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let y0 = 0;
        // v283 (Main 01:55): in Arabic mode ONE line is drawn - the Arabic line replaces GRID/ZOOM, so two lines can
        // never sit on top of each other at the bottom-left.
        const _arM = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar');
        const _LRI = '\u2066', _PDI = '\u2069';
        // v283 (Main 02:04): each run is drawn on its own with its own direction, right to left, so the numbers
        // and the unit never jump to the wrong side of the Arabic word.
        const _arP = [
            { t: 'GRID:', d: 'ltr' },
            { t: gt.replace(/^GRID: /, ''), d: 'ltr' },
            { t: 'ZOOM', d: 'ltr' },
            { t: '\u00d7' + zt.replace(/^ZOOM x/, ''), d: 'ltr' }
        ];
        const _arGap = [4, 14, 4];
        const _arTxt = _arP[0].t + ' ' + _arP[1].t + '   ' + _arP[2].t + ' ' + _arP[3].t;
        const _arDraw = (x, y) => {
            const w = _arP.map(q => { ctx.direction = q.d; const v = ctx.measureText(q.t).width; return v; });
            let tot = 0; w.forEach((v, i) => { tot += v + (_arGap[i] || 0); });
            let xx = x;
            for (let i = 0; i < _arP.length; i++) { ctx.direction = _arP[i].d; ctx.textAlign = 'left'; ctx.fillText(_arP[i].t, xx, y); xx += w[i] + (_arGap[i] || 0); }
            ctx.direction = 'inherit';
            return tot;
        };
        if (_arM) { ctx.save(); ctx.font = 'bold ' + Math.max(8, px) + 'px "SC Naskh","Noto Naskh Arabic",serif'; }
        if (fb) { ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; y0 = height - 70; try { const tb = document.querySelector('.t.on'); if (tb && tb.getClientRects().length) y0 = tb.getBoundingClientRect().top - 6; } catch (_) {} if (_arM) { ctx.textBaseline = 'alphabetic'; _arDraw(6, _arY); } else { ctx.fillText(gt + '   ' + zt, 6, y0); } } else if (_arM) { const _tw = (function () { let t = 0; _arP.forEach((q, i) => { ctx.direction = q.d; t += ctx.measureText(q.t).width + (_arGap[i] || 0); }); ctx.direction = 'inherit'; return t; })(); ctx.textBaseline = 'alphabetic'; _arDraw(cx - _tw / 2, _arY); } else { ctx.fillText(gt, cx, cy - px * 0.65); ctx.fillText(zt, cx, cy + px * 0.65); }
        if (_arM) { window.__nd = { gt: gt, zt: zt, ar: _arTxt }; ctx.restore(); }

        ctx.textBaseline = 'alphabetic';
    }
    ctx.textAlign = 'left';
}

function render() {
    /* v3085 (Main 07:05): while a big import is running, a repaint of 100k entities per frame costs more than the parse
       (profile: stroke/save/restore/getBoundingClientRect 2.4 s of an 11 s import). Skip the frames, draw once at the end. */
    if (window.SC_importBusy && !window.SC_forceRender) { window.SC_renderPending = 1; return; }
    window.__scGen = (window.__scGen || 0) + 1;   // v255: frame counter, lets per-point helpers cache settings for one frame
    drawGrid();
    // Annotation pass state: collision boxes for this frame + deferred point labels
    const labelRects = [];
    window.SC_hitRects = [];
    const ptLabelQueue = [];
    // v112 AutoCAD text model: in Auto mode EVERY text is world-sized (height x zoom), no min/max clamp, no collision hiding, no per-frame cap.
    // Text smaller than 3 px is drawn as its box (AutoCAD draws unreadable text as a box), it is never hidden.
    const lblPx = legacy => txtMode === 'auto' ? txtHeightM * scale : legacy;
    function drawLabel(txt, x, y, px, color, angle) {
        if (!txt) return;
        if (txtMode !== 'auto' && entities.length > 3000 && labelRects.length > 350) return; // v95 cap, Fixed-Pixels mode only
        if (txtMode === 'auto') {
            if (px > 3000 || !(px > 0)) return;
            if (x > width + 4000 || x < -4000 || y < -4000 || y > height + 4000) return;
            if (px < 3) { // too small to read: draw its box like AutoCAD, never hide it
                const bw = Math.max(1, String(txt).length * px * 0.6), bh = Math.max(1, px);
                ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.8; ctx.lineWidth = 1;
                if (angle) { ctx.translate(x, y); ctx.rotate(-angle); ctx.strokeRect(0, -bh, bw, bh); } else ctx.strokeRect(x, y - bh, bw, bh);
                ctx.restore(); return;
            }
        }
        ctx.font = ((window.__scCur && window.__scCur.ital) ? 'italic ' : '') + ((window.__scCur && window.__scCur.thin) ? '' : 'bold ') + px + 'px ' + (window.SC_fontFamily || 'Arial');
        ctx.textAlign = 'left'; ctx.direction = (t => { const m = /[\u0590-\u08FF\uFB50-\uFEFF]|[A-Za-z]/.exec(t); if (m) return /[\u0590-\u08FF\uFB50-\uFEFF]/.test(m[0]) ? 'rtl' : 'ltr'; return (window.__scCur && typeof window.__scCur.rtl === 'boolean') ? (window.__scCur.rtl ? 'rtl' : 'ltr') : (/[\u0590-\u08FF\uFB50-\uFEFF]/.test(t) ? 'rtl' : 'ltr'); })(txt); // A5: the text's own RTL flag wins; without a flag the script decides
        const _wf = ((window.__scCur && window.__scCur.wf > 0) ? window.__scCur.wf : 1) * ((window.__scCur && window.__scCur.dw && /^HAC(lable|textstyle)/i.test(String(window.__scCur.sty || ''))) ? 0.85 : 1) * ((window.__scCur && window.__scCur.dw && /dim/i.test(String(window.__scCur.sty || '')) && !(window.__scCur.wf > 0 && window.__scCur.wf < 0.99) && !(window.SC_HER && SC_HER.ok(String(txt)))) ? 0.7 : 1); const _cu = window.__scCur, _sy = _cu && _cu.sty ? String(_cu.sty) : '', _shx = !!(_cu && _cu.dw) && (_sy ? /roman|simplex|rmjm|^txt$|^standard$|dim/i.test(_sy) : _wf < 1), _her = _shx && !!(window.SC_HER && SC_HER.ok(String(txt))), _cond = !_her && !!(_cu && _cu.dw) && /^HAC(lable|textstyle)/i.test(_sy) ; const w = (_her ? SC_HER.width(String(txt), px) : ctx.measureText(txt).width) * _wf, h = px * 1.2;
        { const cu = window.__scCur, _A = window.SC_textAlign(cu); if (cu && (_A.hf || _A.vf)) { const lx = -w * _A.hf, ly = px * 0.72 * _A.vf * (cu.mir ? -1 : 1), ca = Math.cos(angle || 0), sa = Math.sin(angle || 0); x += lx * ca + ly * sa; y += -lx * sa + ly * ca; } }
        let r;
        if (angle) {
            const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
            r = { x0: x, y0: y - (w * s + h * c), x1: x + (w * c + h * s), y1: y };
        } else {
            r = { x0: x, y0: y - h, x1: x + w, y1: y };
        }
        if (txtDeclutter && txtMode !== 'auto') {
            for (let i = 0; i < labelRects.length; i++) {
                const o = labelRects[i];
                if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return;
            }
        }
        ctx.fillStyle = color;
        const _mir = !!(window.__scCur && window.__scCur.mir);
        // imported DWG text: Hershey Roman simplex stroke glyphs (AutoCAD ROMANS/ROMANT look). 1 px line, heavier only for bold (RomanT_B) texts.
        if (_her) { const _bd = _cu.bold === 1 || _cu.bold === true, _lw = (_bd && px >= 12) ? Math.max(1.8, Math.min(7, px * 0.1)) : Math.max(1.3, Math.min(5, px * 0.075));
            ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(-angle); if (_wf !== 1 || _mir) ctx.scale(_wf, _mir ? -1 : 1); SC_HER.draw(ctx, txt, 0, 0, px, _lw, color); ctx.restore(); }
        else if (angle || _wf !== 1 || _mir) { ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(-angle); if (_wf !== 1 || _mir) ctx.scale(_wf, _mir ? -1 : 1); ctx.fillText(txt, 0, 0); ctx.restore(); }
        else ctx.fillText(txt, x, y);
        labelRects.push(r); window.SC_hitRects.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, ent: window.__scCur });
    }
    // v95: big drawings - draw only what is on screen and bigger than a pixel (bbox cached per entity)
    const BIGR = entities.length > 3000; let vx0, vx1, vy0, vy1;
    if (BIGR) { const A = screenToWorld(0, 0), B = screenToWorld(width, height); vx0 = Math.min(A.e, B.e); vx1 = Math.max(A.e, B.e); vy0 = Math.min(A.n, B.n); vy1 = Math.max(A.n, B.n); if (!window._scBB) window._scBB = new WeakMap(); }
    if (BIGR) { window.SC_view = { x0: vx0, x1: vx1, y0: vy0, y1: vy1 }; } else window.SC_view = null;
    const fpOf = ent => { // cheap fingerprint of the geometry, so an in-place edit (Move, Rotate, Scale, grips) invalidates the cached bbox
        if (ent.type === 'point' || ent.type === 'text') return ent.e + ent.n * 1.7;
        if (ent.type === 'line' || ent.type === 'leader') return ent.p1.e + ent.p1.n * 1.7 + ent.p2.e * 2.3 + ent.p2.n * 3.1;
        if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) { const n = ent.pts.length, f = ent.pts[0], l = ent.pts[n - 1], m = ent.pts[n >> 1]; return n + f.e + f.n * 1.7 + l.e * 2.3 + l.n * 3.1 + m.e * 4.1 + m.n * 5.3; }
        if ((ent.type === 'circle' || ent.type === 'arc') && ent.center) return ent.center.e + ent.center.n * 1.7 + ent.radius * 2.9;
        return 0;
    };
    const bbOf = ent => {
        if (!window._scBB) window._scBB = new WeakMap();
        let b = window._scBB.get(ent); const fp = fpOf(ent);
        if (b && b.fp === fp) return b;
        b = null;
        let x0, x1, y0, y1;
        if (ent.type === 'point' || ent.type === 'text') { x0 = x1 = ent.e; y0 = y1 = ent.n; }
        else if (ent.type === 'line' || ent.type === 'leader') { x0 = Math.min(ent.p1.e, ent.p2.e); x1 = Math.max(ent.p1.e, ent.p2.e); y0 = Math.min(ent.p1.n, ent.p2.n); y1 = Math.max(ent.p1.n, ent.p2.n); }
        else if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) { x0 = y0 = Infinity; x1 = y1 = -Infinity; for (let i = 0; i < ent.pts.length; i++) { const p = ent.pts[i]; if (p.e < x0) x0 = p.e; if (p.e > x1) x1 = p.e; if (p.n < y0) y0 = p.n; if (p.n > y1) y1 = p.n; } }
        else if ((ent.type === 'circle' || ent.type === 'arc') && ent.center) { x0 = ent.center.e - ent.radius; x1 = ent.center.e + ent.radius; y0 = ent.center.n - ent.radius; y1 = ent.center.n + ent.radius; }
        else return null;
        b = { x0: x0, x1: x1, y0: y0, y1: y1, fp: fp }; window._scBB.set(ent, b); return b;
    };
    window.SC_bbOf = bbOf;
    // v100: big drawings - draw list sorted by size (largest first); at a given zoom only the first k items are bigger than a pixel, so a redraw no longer scans all 100k+ items. Points and texts are always kept.
    const lodList = () => {
        let sg = 0; for (let i = 0; i < entities.length; i += Math.ceil(entities.length / 64)) sg += fpOf(entities[i]) || 0;
        let c = window._scLOD;
        if (!(c && c.ents === entities && c.len === entities.length && c.sg === sg && Date.now() - c.t < 2000)) {
            const big = [], keep = [];
            entities.forEach(e => { const bb = bbOf(e); if (!bb) { keep.push(e); return; } if (e.type === 'point' || e.type === 'text') { keep.push(e); return; } big.push({ e: e, d: Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) }); });
            big.sort((u, v) => v.d - u.d);
            c = window._scLOD = { ents: entities, len: entities.length, sg: sg, t: Date.now(), arr: big.map(x => x.e), d: big.map(x => x.d), keep: keep };
        }
        const th = 0.7 / scale; let lo = 0, hi = c.d.length; while (lo < hi) { const m = (lo + hi) >> 1; if (c.d[m] >= th) lo = m + 1; else hi = m; }
        return c.arr.slice(0, lo).concat(c.keep);
    };
    (BIGR ? lodList() : entities).forEach(ent => {
        window.__scCur = ent;
        const lay = layers.get(ent.layer) || { color: '#58a6ff', visible: true };
        if (!lay.visible) return;
        if (BIGR) { const bb = bbOf(ent); if (bb) { if (bb.x1 < vx0 || bb.x0 > vx1 || bb.y1 < vy0 || bb.y0 > vy1) return; if (ent.type !== 'point' && ent.type !== 'text' && Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * scale < 0.7) return; } }
        const col = ent.color || lay.color;
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = SC_LW(ent.dw ? 1 : 1.8); // imported DWG objects: 1 px like AutoCAD with line weights off
        if (window.SC_lwt) ctx.lineWidth = Math.min(8, Math.max(1, (ent.lw || 0.25) * 4)); // default lineweight 0.25 mm when LWT is on
        if (ent.lt) { let per = 0; const dl = ent.lt.map(v => { per += Math.abs(v); return Math.max(Math.abs(v) * scale, v === 0 ? 1 : 0.5); }); if (per * scale >= 4) { ctx.setLineDash(dl.length % 2 ? dl.concat(dl) : dl); window.__scDash = 1; } else if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; } } else if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }

        if (ent.type === 'point') {
            const s = worldToScreen(ent.e, ent.n);
            drawPointSymbol(s.x, s.y, col);
            if (showLabels) ptLabelQueue.push({ ent: ent, lines: window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : [{ t: String(ent.id || ''), col }], x: s.x + 7, y: s.y });
        } else if (ent.type === 'line') {
            const s1 = worldToScreen(ent.p1.e, ent.p1.n);
            const s2 = worldToScreen(ent.p2.e, ent.p2.n);
            ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.stroke();
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            if (ent.pts.length > 1) {
                if (ent.hatch) { try { SC_drawHatch(ent, col); } catch (_) { } } // before the outline path: the hatch stripes must not be re-stroked unclipped
                ctx.beginPath();
                ent.pts.forEach((p, i) => {
                    const s = worldToScreen(p.e, p.n);
                    if (i === 0) ctx.moveTo(s.x, s.y);
                    else ctx.lineTo(s.x, s.y);
                });
                if (ent.closed) ctx.closePath();
                if (ent.w) { ctx.save(); ctx.lineWidth = Math.max(ctx.lineWidth, Math.min(40, ent.w * scale)); ctx.stroke(); ctx.restore(); } else ctx.stroke();
            }
        } else if (ent.type === 'circle') {
            const sc = worldToScreen(ent.center.e, ent.center.n);
            ctx.beginPath(); if (ent.radius > 0 && isFinite(ent.radius * scale)) { ctx.arc(sc.x, sc.y, ent.radius * scale, 0, Math.PI * 2); ctx.stroke(); }
        } else if (ent.type === 'arc') {
            const sc = worldToScreen(ent.center.e, ent.center.n);
            ctx.beginPath(); if (ent.radius > 0 && isFinite(ent.radius * scale)) { ctx.arc(sc.x, sc.y, ent.radius * scale, ent.startAngle, ent.endAngle, ent.ccw); ctx.stroke(); }
        } else if (ent.type === 'leader') {
            const s1 = worldToScreen(ent.p1.e, ent.p1.n);
            const s2 = worldToScreen(ent.p2.e, ent.p2.n);
            ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); const _ll = txtMode === 'auto' ? Math.max(3, txtHeightM * scale * 2.3) : 28; ctx.lineTo(s2.x + _ll, s2.y); ctx.stroke();
            drawLabel(ent.text, s2.x + _ll + 4, s2.y + 4, lblPx(11), col, 0);
        } else if (ent.type === 'text') {
            const _sf = window.SC_fontFamily; if (ent.font && window.SC_textFonts) { const _f = window.SC_textFonts.find(f => f[0] === ent.font); if (_f) window.SC_fontFamily = _f[2]; }
            const s = worldToScreen(ent.e, ent.n);
            const _tb = ent.h * scale; const _tAct = (typeof activeTool !== 'undefined' && (activeTool === 'text' || activeTool === 'textLine' || activeTool === 'drawText' || activeTool === 'drawTextAr')); const tpx = ent.h ? (_tAct ? Math.max(12, Math.min(26, _tb)) : (txtMode === 'auto' ? _tb : Math.max(9, Math.min(26, _tb)))) : lblPx(12); /* v3266 (17): readable while the text command is active, true scale after leaving it; ent.h is never changed */ let tx = s.x, ty = s.y;
            // v257 (18): the justification offset is applied ONCE, inside drawLabel, with the width that is actually drawn (Hershey or
            // measured, times the width factor). It used to be applied here too, at Arial metrics, so a right text moved two widths and a
            // centre text moved one width too far. The export was already right and is unchanged.
            { const _tm = txtMode; if (ent.idLabel) txtMode = 'auto'; // ID labels are normal drawing text: always drawing scale
              const _tp = ent.idLabel && ent.h ? ent.h * scale : tpx, _ln = String(ent.text == null ? '' : ent.text).split('\n');
              _ln.forEach((t, i) => { const a = ent.angle || 0, d = i * _tp * 1.25; drawLabel(t, tx + Math.sin(a) * d, ty + Math.cos(a) * d, _tp, col, a); });
              txtMode = _tm; }
            window.SC_fontFamily = _sf;
        }
    });
    if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }
    // Lowest priority: point name labels (drawn last, first to declutter)
    const _tm2 = txtMode; // point name labels follow the text mode: Auto = world size (height x zoom), Fixed Pixels = the Size (px) typed in Label Fields
    ptLabelQueue.forEach(q => {
        const cfgL = window.SC_ptLabelCfg ? window.SC_ptLabelCfg() : null, px = txtMode === 'auto' ? ((cfgL && cfgL.wh) || 0.15) * scale : (cfgL ? cfgL.px : 11), lh = px * ((cfgL && cfgL.ls) || 1.2), L = q.lines.filter(l => l.t);
        if (!L.length) return;
        if (txtMode === 'auto') { if (px > 3000) return; if (px < 3) { const bw = Math.max(1, Math.max.apply(null, L.map(l => l.t.length)) * px * 0.6), bh = lh * L.length; ctx.save(); ctx.strokeStyle = L[0].col; ctx.globalAlpha = 0.8; ctx.lineWidth = 1; ctx.strokeRect(q.x, q.y + 4, bw, bh); ctx.restore(); return; } }
        ctx.font = ((cfgL && cfgL.bold === false) ? '' : 'bold ') + px + 'px ' + (window.SC_fontFamily || 'Arial');
        const qx = q.x + ((cfgL && cfgL.ox) || 0), qy = q.y + ((cfgL && cfgL.oy) || 0);
        let w = 0; L.forEach(l => { w = Math.max(w, ctx.measureText(l.t).width); });
        const top = qy + 4, r = { x0: qx - 3, y0: top - 3, x1: qx + w + 3, y1: top + lh * L.length + 3 };
        if (txtDeclutter && txtMode !== 'auto') for (let i = 0; i < labelRects.length; i++) { const o = labelRects[i]; if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return; }
        ctx.textAlign = 'left'; ctx.direction = 'ltr';
        L.forEach((l, i) => { ctx.fillStyle = l.col; ctx.fillText(l.t, qx, top + lh * (i + 1) - px * 0.2); });
        labelRects.push(r); window.SC_hitRects.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, ent: q.ent });
    });
    txtMode = _tm2;

    if (stepPoints.length > 0) {
        ctx.strokeStyle = '#ff7b72';
        ctx.lineWidth = SC_LW(1.5);
        ctx.setLineDash(new Array(5, 5));
        ctx.beginPath();
        stepPoints.forEach((p, i) => {
            const s = worldToScreen(p.e, p.n);
            if (i === 0) ctx.moveTo(s.x, s.y);
            else ctx.lineTo(s.x, s.y);
        });
        const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
        ctx.lineTo(sc.x, sc.y);
        ctx.stroke();
        ctx.setLineDash(new Array());
        // Live auxiliary parameters while drafting (FastView 3.3.5: length + angle on the temp segment)
        const lp = stepPoints.at(-1);
        const dE = cursorWorld.e - lp.e, dN = cursorWorld.n - lp.n;
        const dist = Math.hypot(dE, dN);
        if (dist > 1e-9 && showCrosshair) {
            let az = Math.atan2(dE, dN) * 180 / Math.PI;
            if (az < 0) az += 360;
            const txt = dist.toFixed(3) + 'm  \u2220' + az.toFixed(2) + '\u00B0';
            ctx.font = 'bold 12px Arial';
            const tw = ctx.measureText(txt).width;
            ctx.fillStyle = 'rgba(13,17,23,0.85)';
            ctx.fillRect(sc.x + 14, sc.y - 30, tw + 10, 18);
            ctx.fillStyle = '#ff7b72';
            ctx.fillText(txt, sc.x + 19, sc.y - 17);
        }
    }

    // ID tags: collision-aware. The ID line always tries to draw; the E/N detail
    // lines draw only when all three lines fit without overlapping anything
    // (real apps show the point name, details on tap/zoom - never overlapping text).
    idTags.forEach(tag => {
        const s = worldToScreen(tag.e, tag.n);
        drawPointSymbol(s.x, s.y, '#3fb950');
        const idLine = tag.label;
        const eLine = `E: ${tag.e.toFixed(PRECISION)}`;
        const nLine = `N: ${tag.n.toFixed(PRECISION)}`;
        const x = s.x + 9, y = s.y + 10; // baseline of the bottom (N) line
        const canFit = (txt, yy) => {
            ctx.font = 'bold 11px ' + (window.SC_fontMono || 'monospace');
            const w = ctx.measureText(txt).width, h = 13;
            const r = { x0: x - 3, y0: yy - h - 2, x1: x + w + 3, y1: yy + 2 }; // 3px padding: labels never touch
            for (let i = 0; i < labelRects.length; i++) {
                const o = labelRects[i];
                if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return null;
            }
            return r;
        };
        const rId = canFit(idLine, y - 24), rE = canFit(eLine, y - 12), rN = canFit(nLine, y);
        ctx.font = 'bold 11px ' + (window.SC_fontMono || 'monospace');
        if (rId && rE && rN) {
            ctx.fillStyle = '#ffd54f'; ctx.fillText(idLine, x, y - 24); labelRects.push(rId);
            ctx.fillStyle = '#3fb950'; ctx.fillText(eLine, x, y - 12); labelRects.push(rE);
            ctx.fillText(nLine, x, y); labelRects.push(rN);
        } else if (rId) {
            ctx.fillStyle = '#ffd54f'; ctx.fillText(idLine, x, y - 24); labelRects.push(rId);
        }
    });

    if (showCrosshair && activeTool !== 'pan' && activeTool !== 'select') {
        const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
        ctx.strokeStyle = activeSnap ? '#3fb950' : '#ffd54f';
        ctx.lineWidth = SC_LW(0.8);
        ctx.beginPath();
        ctx.moveTo(sc.x - 18, sc.y); ctx.lineTo(sc.x + 18, sc.y);
        ctx.moveTo(sc.x, sc.y - 18); ctx.lineTo(sc.x, sc.y + 18);
        ctx.stroke();

        if (activeSnap) {
            ctx.strokeRect(sc.x - 7, sc.y - 7, 14, 14);
            ctx.fillStyle = '#3fb950';
            ctx.font = 'bold 13px Arial';
            const sTxt = String(activeSnap.type), sW = ctx.measureText(sTxt).width;
            ctx.fillStyle = 'rgba(13,17,23,0.85)'; ctx.fillRect(sc.x + 9, sc.y - 24, sW + 8, 17);
            ctx.fillStyle = '#3fb950'; ctx.fillText(sTxt, sc.x + 13, sc.y - 11);
        }
    }
}
// =========================================================================
// [END CORE PART 2]
// =========================================================================
function deleteIdTagAt(worldPt) {
    const tol = 25 / scale;
    for (let i = idTags.length - 1; i >= 0; i--) {
        const tag = idTags.at(i);
        if (Math.hypot(tag.e - worldPt.e, tag.n - worldPt.n) < tol) {
            idTags.splice(i, 1);
            try { window.SC_rowSync && window.SC_rowSync(); } catch (_) { }
            try { window.SC_sayDel('ID POINT TAG', idTags.length); } catch (_) { }
            render();
            return true;
        }
    }
    return false;
}

canvas.addEventListener('touchstart', e => {
    lastTouchTime = Date.now();
    closeDropdowns();
    if (e.touches.length === 1) {
        const t = e.touches.item(0);
        if (activeTool === 'pan') {
            isDragging = true;
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            const w = screenToWorld(t.clientX, t.clientY);
            updateLiveCoords(w.e, w.n, w.z);
        } else {
            showCrosshair = true;
            const targetY = t.clientY - scFingerOff();
            activeSnap = findAutoSnap(t.clientX, targetY);
            cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(t.clientX, targetY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
            updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
            snapStatus.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar')
            ? (snapConfig.enabled === false ? 'الالتقاط التلقائي: مغلق' : (activeSnap ? ('الالتقاط: ' + activeSnap.type) : 'الالتقاط: جاري البحث'))
            : (snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING'));
            render();
        }
    } else if (e.touches.length === 2) {
        isDragging = false;
        showCrosshair = false;
        const t0 = e.touches.item(0);
        const t1 = e.touches.item(1);
        initialPinchDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        initialScale = scale;
    }
});

canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1) {
        const t = e.touches.item(0);
        if (activeTool === 'pan' && isDragging) {
            offsetX += (t.clientX - lastTouchX);
            offsetY += (t.clientY - lastTouchY);
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            const w = screenToWorld(t.clientX, t.clientY);
            updateLiveCoords(w.e, w.n, w.z);
            render();
        } else if (activeTool !== 'pan') {
            showCrosshair = true;
            const targetY = t.clientY - scFingerOff();
            activeSnap = findAutoSnap(t.clientX, targetY);
            cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(t.clientX, targetY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
            updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
            snapStatus.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar')
            ? (snapConfig.enabled === false ? 'الالتقاط التلقائي: مغلق' : (activeSnap ? ('الالتقاط: ' + activeSnap.type) : 'الالتقاط: جاري البحث'))
            : (snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING'));
            render();
        }
    } else if (e.touches.length === 2 && initialPinchDist) {
        const t0 = e.touches.item(0);
        const t1 = e.touches.item(1);
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const cx = (t0.clientX + t1.clientX) / 2;
        const cy = (t0.clientY + t1.clientY) / 2;
        const wBefore = screenToWorld(cx, cy);
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, initialScale * (dist / initialPinchDist)));
        const sAfter = worldToScreen(wBefore.e, wBefore.n);
        offsetX += (cx - sAfter.x);
        offsetY += (cy - sAfter.y);
        render();
    }
});

canvas.addEventListener('touchend', (ev) => {
    if (window.SC_skipTap) { window.SC_skipTap = false; showCrosshair = false; render(); return; } // precision drag release (js/precise.js)
    if (isDragging) { isDragging = false; return; }
    /* v3274 (Main 00:33): a tap used to hand the tool cursorWorld, which only carries a snap when a touchmove ran first.
       On a straight tap it was the raw tap point, so the snap search result was never used and every capture landed on
       the finger. The snap is now taken at the tap point itself, and only when it finds one. */
    try {
        const tp = ev && ev.changedTouches && ev.changedTouches[0];
        /* v3275 fix (dev 01:40): keep the raw finger point beside the snapped one. TRIM picks the line the finger touched,
           and the snapped point can sit on a different line (the crossing), which split the wrong line. */
        if (tp) { try { window.SC_lastRawTap = screenToWorld(tp.clientX, tp.clientY - scFingerOff()); } catch (_) { } }
        /* v3280 (dev 03:12): the raw tap point used the bare clientY while every other finger conversion subtracts the
           42 px finger offset, so TRIM's pick sat 42 px (4.2 m at the default scale) below the finger and landed on the
           crossing line instead of the line touched. Measured on v3279: a tap 3 px under the crossing trimmed the
           vertical, and a tap on the horizontal far from the crossing answered "tap on a line". */
        if (tp && activeTool !== 'pan') {
            const sn = findAutoSnap(tp.clientX, tp.clientY, true);
            if (sn) { activeSnap = sn; cursorWorld = { e: sn.e, n: sn.n, z: sn.z }; }
        }
    } catch (_) { }
    if (showCrosshair && activeTool !== 'pan') {
        if (activeTool === 'idPoint') {
            if (window.SC_idPick) window.SC_idPick(cursorWorld, activeSnap); else {
            const lbl = activeSnap ? activeSnap.id : ('ID_' + (idTags.length + 1));
            idTags.push({ label: lbl, e: cursorWorld.e, n: cursorWorld.n, z: cursorWorld.z });
            cmdPrompt.innerText = 'ID PINNED (Use EDIT -> Delete to remove)'; }
        } else if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)(cursorWorld);
        }
        showCrosshair = false;
        activeSnap = null;
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        render();
    }
    initialPinchDist = null;
});

// =========================================================================
// MOUSE SUPPORT (desktop testing / stylus) - mirrors the touch logic
// =========================================================================
let lastTouchTime = 0;
// Compatibility mouse events fire AFTER touchend (also after a long hold with the loupe): measure the 700ms guard from the
// END of the touch, not only from its start, or a held pick is registered twice (hold-release = base AND destination).
['touchmove', 'touchend', 'touchcancel'].forEach(ev => canvas.addEventListener(ev, () => { lastTouchTime = Date.now(); }, true));
let isMouseDragging = false;
let mouseDownOnTool = false;

canvas.addEventListener('mousedown', e => {
    if (Date.now() - lastTouchTime < 700) return;
    // v300 (Main 07:40): with Pan lit (window.SC_panOn) a LEFT drag on the canvas pans the view, and the middle button
    // pans from any tool. Before this the drag only panned when activeTool === 'pan', which the resting Pan button never set.
    const _panDrag = (e.button === 0 && (activeTool === 'pan' || !!window.SC_panOn)) || e.button === 1;
    if (e.button !== 0 && !_panDrag) return;
    closeDropdowns();
    if (_panDrag) {
        isMouseDragging = true;
        lastTouchX = e.clientX;
        lastTouchY = e.clientY;
        const w = screenToWorld(e.clientX, e.clientY);
        updateLiveCoords(w.e, w.n, w.z);
    } else {
        mouseDownOnTool = true;
        showCrosshair = true;
        activeSnap = findAutoSnap(e.clientX, e.clientY);
        cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(e.clientX, e.clientY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
        updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
        snapStatus.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar')
            ? (snapConfig.enabled === false ? 'الالتقاط التلقائي: مغلق' : (activeSnap ? ('الالتقاط: ' + activeSnap.type) : 'الالتقاط: جاري البحث'))
            : (snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING'));
        render();
    }
});

canvas.addEventListener('mousemove', e => {
    if (Date.now() - lastTouchTime < 700) return;
    if (activeTool === 'pan' || isMouseDragging) {
        const w = screenToWorld(e.clientX, e.clientY);
        updateLiveCoords(w.e, w.n, w.z);
        if (isMouseDragging) {
            offsetX += (e.clientX - lastTouchX);
            offsetY += (e.clientY - lastTouchY);
            lastTouchX = e.clientX;
            lastTouchY = e.clientY;
            render();
        }
    } else {
        showCrosshair = true;
        activeSnap = findAutoSnap(e.clientX, e.clientY);
        cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(e.clientX, e.clientY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
        updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
        snapStatus.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar')
            ? (snapConfig.enabled === false ? 'الالتقاط التلقائي: مغلق' : (activeSnap ? ('الالتقاط: ' + activeSnap.type) : 'الالتقاط: جاري البحث'))
            : (snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING'));
        render();
    }
});

canvas.addEventListener('mouseup', e => {
    if (Date.now() - lastTouchTime < 700) return;
    if (isMouseDragging) { isMouseDragging = false; return; } // also the middle button ends its pan here
    if (e.button !== 0) return;
    if (mouseDownOnTool && showCrosshair && activeTool !== 'pan') {
        if (activeTool === 'idPoint') {
            if (window.SC_idPick) window.SC_idPick(cursorWorld, activeSnap); else {
            const lbl = activeSnap ? activeSnap.id : ('ID_' + (idTags.length + 1));
            idTags.push({ label: lbl, e: cursorWorld.e, n: cursorWorld.n, z: cursorWorld.z });
            cmdPrompt.innerText = 'ID PINNED (Use EDIT -> Delete to remove)'; }
        } else if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)(cursorWorld);
        }
        mouseDownOnTool = false;
        render();
    }
});

canvas.addEventListener('mouseleave', () => {
    isMouseDragging = false;
    mouseDownOnTool = false;
    if (activeTool !== 'pan') { showCrosshair = false; activeSnap = null; render(); }
});

canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const wBefore = screenToWorld(e.clientX, e.clientY);
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
    const sAfter = worldToScreen(wBefore.e, wBefore.n);
    offsetX += (e.clientX - sAfter.x);
    offsetY += (e.clientY - sAfter.y);
    render();
}, { passive: false });

function populateSnapMenu() {
    const grid = document.getElementById('gridSnap');
    if (!grid) return;
    const items = new Array(
        { k: 'node', t: 'Node (Point)' },
        { k: 'end', t: 'Endpoint' },
        { k: 'mid', t: 'Midpoint' },
        { k: 'cen', t: 'Center' },
        { k: 'int', t: 'Intersection' },
        { k: 'quad', t: 'Quadrant (Circle)' },
        { k: 'per', t: 'Perpendicular' },
        { k: 'tan', t: 'Tangent (Circle)' },
        { k: 'near', t: 'Nearest on Line' }
    );
    grid.innerHTML = '';
    items.forEach(it => {
        const btn = document.createElement('div');
        btn.className = 'drop-btn' + (snapConfig[it.k] === false ? '' : ' on');
        /* v3262: the snap list drew the raw English label while the AR table already had both strings. Keep the English
           label whenever the table has no entry, so no row can ever come out empty. */
        btn.innerText = (window.SC_arLabel && window.SC_arLabel(it.t)) || it.t;
        btn.onclick = () => {
            if (window.SC_snapToggle) window.SC_snapToggle(it.k);
            else { snapConfig.enabled = true; snapConfig[it.k] = (snapConfig[it.k] === false); }
            btn.classList.toggle('on', snapConfig[it.k] !== false);
            snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        };
        grid.appendChild(btn);
    });
}

function toggleDropdown(id) {
    const el = document.getElementById(id);
    const isOpen = (el.style.display === 'block');
    closeDropdowns();
    if (!isOpen) el.style.display = 'block';
    SC_syncPanelOpen();
}

function closeDropdowns() {
    document.querySelectorAll('.sub-dropdown').forEach(d => d.style.display = 'none');
    SC_syncPanelOpen();
}

/* v3274 (Main 23:17): while a panel is open the floating columns step aside. The right column is found by where it
   actually sits (its centre is within 60 px of the right edge), so no id list can go stale. */
/* v3274 (Main 23:22): in Classic mode the tabs row sits above the tool row and the tool row was drawn at y=82, on top
   of the tabs (they end at y=93). This offset is the height of the tabs row and it is the one number every pass below
   reads: the tool row and the panels both move down by it, and rail/folder modes get 0. */
function SC_classicOff() {
    /* the body class is not a reliable signal: this build carries sc-rail while the tabs row is painted anyway, so the
       offset is taken from the row that is actually on screen. No visible tabs row -> 0. */
    try {
        var r2 = document.querySelector('.ribbon-row2');
        if (!r2) return 0;
        var cs = getComputedStyle(r2);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return 0;
        var r = r2.getBoundingClientRect();
        if (r.height) return Math.round(r.height);
        /* before the row is measured its height is 0 while it is still displayed; the row is a fixed 45-55 px band, so the
           declared 45 is used for the very first layout pass and corrected on the next one. */
        return 45;
    } catch (_) { return 0; }
}
window.SC_classicOff = SC_classicOff;
function SC_applyClassicOff() { try { document.documentElement.style.setProperty('--sc-classic-off', SC_classicOff() + 'px'); } catch (_) { } }
/* v3274 (Main 23:22): the layout pass places the tool row at y=82 before the tabs row has a height, so the shift is applied
   here once the row is measurable: only buttons that still sit exactly on 82 move, by the tabs row height, and only down. */
function SC_shiftToolRow() {
    try {
        var off = SC_classicOff(); if (!off) return;
        var ids = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw', 'scOrthoPill'];
        var snap = [].slice.call(document.querySelectorAll('#scDock .sc-dk')).filter(function (b) { return /^Snap/i.test((b.innerText || '').trim()); })[0];
        var list = ids.map(function (i) { return document.getElementById(i); }).filter(Boolean);
        if (snap) list.push(snap);
        list.forEach(function (b) {
            /* the row is positioned with the inset shorthand, so the top is shifted inside that shorthand as well as on
               the longhand - writing only top loses to the shorthand in the style attribute. */
            var ins = b.style.getPropertyValue('inset');
            if (ins) {
                var parts = ins.split(/\s+/);
                if (parts.length === 4 && parseFloat(parts[0]) === 82) {
                    parts[0] = (82 + off) + 'px';
                    b.style.setProperty('inset', parts.join(' '), 'important');
                }
            }
            var t = parseFloat(b.style.getPropertyValue('top'));
            if (t === 82) b.style.setProperty('top', (82 + off) + 'px', 'important');
        });
    } catch (_) { }
}
window.SC_shiftToolRow = SC_shiftToolRow;
window.SC_applyClassicOff = SC_applyClassicOff;
try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', SC_applyClassicOff); else SC_applyClassicOff();
    [600, 1500, 3000, 5000].forEach(function (ms) { setTimeout(function () { try { SC_applyClassicOff(); SC_shiftToolRow(); } catch (_) { } }, ms); });
    window.addEventListener('resize', function () { setTimeout(SC_shiftToolRow, 400); });
    window.addEventListener('orientationchange', function () { setTimeout(SC_shiftToolRow, 500); });
} catch (_) { }
try { var _o1 = window.SC_applyUiMode; if (typeof _o1 === 'function' && !_o1.__off) { var _w1 = function () { var r = _o1.apply(this, arguments); try { SC_applyClassicOff(); } catch (_) { } return r; }; _w1.__off = 1; window.SC_applyUiMode = _w1; } } catch (_) { }
try { new MutationObserver(SC_applyClassicOff).observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (_) { }

function SC_syncPanelOpen() {
    try {
        var open = [].slice.call(document.querySelectorAll('.sub-dropdown')).some(function (d) { return d.style.display === 'block'; });
        document.body.classList.toggle('sc-panel-open', open);
        var W = window.innerWidth || document.documentElement.clientWidth || 0;
        if (open) {
            /* The layout passes write display:flex !important inline on these buttons, and an inline !important beats any
               stylesheet rule, so the column is stood down with an inline display:none !important of our own. The previous
               value is kept on the element and put back when the panel closes. */
            [].slice.call(document.querySelectorAll('#scDock .sc-dk, #scTopbar .sc-tb, #scQtTog, #scVerBadge')).forEach(function (b) {
                var r = b.getBoundingClientRect();
                var byEdge = b.id === 'scQtTog' || b.id === 'scVerBadge';
                if (r.width && (byEdge || (r.x + r.width / 2) > W - 60) && !b.dataset.scPanelHid) {
                    b.dataset.scPanelHid = b.style.getPropertyValue('display') || '1';
                    b.style.setProperty('display', 'none', 'important');
                    /* the quick-tools chevron is re-shown by its own pass, so it is also made invisible and untouchable -
                       the same two lines b3.js already uses when the quick-tools strip opens (v3146). */
                    if (b.id === 'scQtTog') { b.dataset.scPanelVis = b.style.getPropertyValue('visibility') || '1'; b.style.setProperty('visibility', 'hidden', 'important'); b.style.setProperty('pointer-events', 'none', 'important'); }
                }
            });
        } else {
            [].slice.call(document.querySelectorAll('[data-sc-panel-hid]')).forEach(function (b) {
                var v = b.dataset.scPanelHid; delete b.dataset.scPanelHid;
                if (v === '1' || !v) b.style.removeProperty('display'); else b.style.setProperty('display', v, 'important');
                if (b.dataset.scPanelVis !== undefined) { var vv = b.dataset.scPanelVis; delete b.dataset.scPanelVis; if (vv === '1' || !vv) { b.style.removeProperty('visibility'); b.style.removeProperty('pointer-events'); } else b.style.setProperty('visibility', vv, 'important'); }
            });
        }
    } catch (_) { }
}
window.SC_syncPanelOpen = SC_syncPanelOpen;

/* v3274 (Main 23:30): the boot path sets data-sc-dir before b3.apply() runs, so <html dir> stayed ltr after a reload.
   This mirrors data-sc-dir onto dir for both <html> and <body>, at boot, on every language switch and after a reload. */
function SC_applyDir(){
  try{
    var h = document.documentElement;
    var lang = h.getAttribute('data-sc-lang');
    var d = h.getAttribute('data-sc-dir') || ((lang === 'ar' || lang === 'fa') ? 'rtl' : 'ltr');
    if(h.getAttribute('dir') !== d) h.setAttribute('dir', d);
    if(document.body && document.body.getAttribute('dir') !== d) document.body.setAttribute('dir', d);
  }catch(e){}
}
window.SC_applyDir = SC_applyDir;

/* v3274 (Main 23:39): while a command is waiting for a point, a tap near the left edge landed on a dock button
   (Point Define at 0..44 x 512..556) and switched the running command. The dock and the floating buttons stop taking
   touches for the length of the command, and take them back the moment it ends. The predicate is the one the app
   already uses to mean "a command is active". */
function SC_syncPickLayer(){
  try{
    var busy = false;
    if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') busy = true;
    if (window.SC_cmdWantsPoint) busy = true;
    if (typeof stepPoints !== 'undefined' && stepPoints && stepPoints.length > 0) busy = true;
    var b = document.body; if (!b) return;
    var want = busy ? '1' : '0';
    if (b.getAttribute('data-sc-pick') !== want) b.setAttribute('data-sc-pick', want);
  }catch(e){}
}
window.SC_syncPickLayer = SC_syncPickLayer;

/* v3274 (Main 23:44): nothing may sit past the screen edge. #snapStatus is fixed-positioned by more than one pass and
   landed at 300..364 on a 360 screen (its label cut). This pulls the two readouts back inside an 8 px margin, writing
   only when the element is actually outside. */
function SC_clampEdges(){
  try{
    var W = window.innerWidth || document.documentElement.clientWidth;
    ['snapStatus','scOrthoPill'].forEach(function(id){
      var e = document.getElementById(id); if (!e) return;
      var r = e.getBoundingClientRect(); if (!r.width) return;
      var over = Math.round(r.right - (W - 8));
      if (over > 0) {
        var cur = parseFloat(e.style.getPropertyValue('left')) || r.left;
        var want = Math.round(cur - over);
        if (want < 4) want = 4;
        if (Math.round(cur) !== want) e.style.setProperty('left', want + 'px', 'important');
      }
    });
  }catch(e){}
}
window.SC_clampEdges = SC_clampEdges;
try{
  document.addEventListener('DOMContentLoaded', SC_clampEdges);
  window.addEventListener('resize', SC_clampEdges);
  window.addEventListener('load', function(){ setTimeout(SC_clampEdges, 120); setTimeout(SC_clampEdges, 900); });
  setInterval(function(){ if (!document.hidden) SC_clampEdges(); }, 700);
}catch(e){}

try{
  document.addEventListener('DOMContentLoaded', SC_syncPickLayer);
  document.addEventListener('touchstart', SC_syncPickLayer, true);
  document.addEventListener('mousedown', SC_syncPickLayer, true);
  document.addEventListener('keyup', SC_syncPickLayer, true);
  (function(){
    var pr = document.getElementById('cmdPrompt');
    if (pr) new MutationObserver(SC_syncPickLayer).observe(pr, {childList:true, characterData:true, subtree:true});
    else document.addEventListener('DOMContentLoaded', function(){ var q=document.getElementById('cmdPrompt'); if(q) new MutationObserver(SC_syncPickLayer).observe(q, {childList:true, characterData:true, subtree:true}); });
  })();
  setInterval(function(){ if (!document.hidden) SC_syncPickLayer(); }, 400);
}catch(e){}

try{
  new MutationObserver(SC_applyDir).observe(document.documentElement, {attributes:true, attributeFilter:['data-sc-dir','data-sc-lang','dir']});
  SC_applyDir();
  document.addEventListener('DOMContentLoaded', SC_applyDir);
  window.addEventListener('load', function(){ setTimeout(SC_applyDir, 50); });
}catch(e){}

try {
    var _pobs = new MutationObserver(function () { SC_syncPanelOpen(); });
    [].slice.call(document.querySelectorAll('.sub-dropdown')).forEach(function (d) { _pobs.observe(d, { attributes: true, attributeFilter: ['style'] }); });
} catch (_) { }

// Leaving a command (Cancel, Esc, another tool, Pan) never throws away drawn work:
// a polyline with 2+ picked vertices is kept as a polyline.
function SC_keepPending() {
    if (window.__scKeeping) return; window.__scKeeping = true;
    try {
        if (activeTool === 'pline' && stepPoints.length >= 2 && toolHandlers.has('pline_finish')) {
            const n = stepPoints.length;
            toolHandlers.get('pline_finish')();
            stepPoints = new Array();
            cmdPrompt.innerText = 'POLYLINE KEPT (' + n + ' pts)';
        }
    } catch (e) {} finally { window.__scKeeping = false; }
}
window.SC_keepPending = SC_keepPending;

function activateTool(toolName, promptText) {
    try { window.SC_clearMarks && window.SC_clearMarks(); } catch (_) { } // v3263: a new command clears the previous DIST readout
    SC_keepPending();
    closeDropdowns();
    activeTool = toolName;
    stepPoints = new Array();
    btnFinish.style.display = 'none';
    btnCancel.style.display = 'inline-block';
    { const _t = promptText || ('COMMAND: ' + String(toolName).replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase() + '. Tap on the drawing (Cancel to exit)');
      /* v3293: in Arabic the line is written in Arabic at creation, so no frame of the English prompt is ever shown. */
      let _ar = false; try { _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar'); } catch (e) { }
      const _tr = (_ar && window.SC_arPrompt) ? (window.SC_arPrompt(_t) || '') : '';
      cmdPrompt.innerText = _tr || _t; }
    render();
}

function setPanMode() {
    const _kept = (activeTool === 'pline' && stepPoints.length >= 2);
    SC_keepPending();
    closeDropdowns();
    activeTool = 'pan';
    stepPoints = new Array();
    showCrosshair = false;
    btnFinish.style.display = 'none';
    btnCancel.style.display = 'none';
    const _done = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|CANNOT)/.test(cmdPrompt.innerText || '')
        || (window.SC_sayUntil && Date.now() < window.SC_sayUntil)   /* v3154: a delete just printed its result - keep it */;
    if (!_done || _kept)     cmdPrompt.innerText = _kept ? 'POLYLINE KEPT. MODE: PAN & ZOOM' : 'MODE: PAN & ZOOM';
    render();
}

function finishActiveCommand() {
    if (toolHandlers.has(activeTool + '_finish')) {
        const wasK = window.__scKeeping; window.__scKeeping = true;
        let r;
        try { r = toolHandlers.get(activeTool + '_finish')(); } finally { window.__scKeeping = wasK; }
        if (r === false) { render(); return; } // finish refused (e.g. too few points): keep the picked points and stay armed
    }
    btnFinish.style.display = 'none';
    stepPoints = new Array();
    render();
}

function openDynamicModal(key) {
    if (window.SC_importBusy && key !== 'import') { if (window.SC_importBusySay) window.SC_importBusySay(); return; }
    if (modalHandlers.has(key)) {
        modalHandlers.get(key)();
    } else {
        showModal('Module Loading', '<div class="res-box">Please load io_data.js module first.</div><div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>');
    }
}

function showModal(title, htmlContent) {
    const _mt = document.getElementById('modalTitle');
    // v3188 (Main 14:27): the title was left to a translation pass that had already run when the page loaded, so a dialog
    // opened later showed its English title over an Arabic body - the same build read Arabic or English depending on when
    // the dialog was opened. The Arabic is written here, at creation, in the same step as the English.
    { const _ar = (window.SC_arLabel ? SC_arLabel(title) : '') || (window.SC_AR && SC_AR[title]) || '';
      let _isAr = false;
      try { _isAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar'); } catch (_) {}
      _mt.innerText = (_ar && _isAr && /[A-Za-z]/.test(title)) ? _ar : title;
      if (_ar && /[A-Za-z]/.test(title)) { _mt.setAttribute('data-ar', _ar); _mt.setAttribute('data-no-i18n', '1'); }
      else { _mt.removeAttribute('data-ar'); _mt.removeAttribute('data-no-i18n'); } }
    document.getElementById('modalBody').innerHTML = htmlContent;
    { const _um = document.getElementById('universalModal'); _um.style.display = 'block'; _um.classList.remove('sc-export'); } // v273: the export modal re-adds its own class
}

// v306 (Main 13:13, defect 5b): Escape closes the Save As / Export sheet. Scoped to that sheet only - it does nothing
// unless #universalModal is showing with the sc-export class - and it never calls preventDefault or stopPropagation, so the
// drawing and selection tools' own Escape handlers still run exactly as before. No other dialog changes behaviour.
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    const um = document.getElementById('universalModal');
    if (!um || !um.classList.contains('sc-export')) return;
    if (getComputedStyle(um).display === 'none' || um.style.display === 'none') return;
    closeModal();
}, false);

function closeModal() {
    { const _um = document.getElementById('universalModal'); _um.classList.remove('sc-export'); _um.classList.remove('cv2fix'); _um.style.display = 'none'; } // v306 (Main 13:04, defect 5): the export sheet's own class forces display:flex !important, so the class has to go before the sheet can come off the screen
    try { const cb = document.getElementById('calcOutBox'); if (cb) cb.removeAttribute('id'); } catch (_) {}
}


// v257 (16): EXPORT fill, one helper. The screen fills a hatched entity with SC_drawHatch below; SVG, PNG and PDF read this
// so a filled area is never blank in an export. Solid fill = the same 0.9 alpha the screen uses. A patterned fill exports as the
// same 0.35 translucent fill the screen itself falls back to when its stripes are too dense to draw, so it is never blank either.
// Returns null for an entity with no fill. Loops are world coordinates: outer loop first, then ent.hl islands (even-odd).
window.SC_hatchFill = function (ent) {
    const h = ent && ent.hatch; if (!h) return null;
    const loops = [];
    if (ent.pts && ent.pts.length > 1) loops.push(ent.pts);
    (ent.hl || []).forEach(L => { if (L && L.length > 1) loops.push(L); });
    if (!loops.length) return null;
    return { solid: !!h.s, alpha: h.s ? 0.9 : 0.35, loops: loops };
};

// v184: HATCH fill (solid or pattern lines) for imported DWG hatches. ent.hatch = {s:1} or {l:[{a,ox,oy,sp}]}; ent.hl = extra loops (islands, even-odd).
// v257 (16): the pattern is GENERATED ONCE, here. A renderer hands in its own frame (px per world unit, its origin, its view box in its
// own pixels) and gets back segments, dots, circles and triangles in WORLD coordinates. The screen, SVG, PNG and PDF therefore draw the
// identical pattern; only the frame differs. The screen's own pixels are unchanged - its frame is the same screen space it always used.
window.SC_hatchPlan = function (ent, F) {
    const h = ent && ent.hatch; if (!h) return null;
    if (h.s) return { solid: true, alpha: 0.9 };
    const scale = F.px, offsetX = F.ox, offsetY = F.oy, x0 = F.x0, y0 = F.y0, x1 = F.x1, y1 = F.y1;
    const segs = [], dots = [], circles = [], tris = [];
    const W = (sx, sy) => ({ e: (sx - offsetX) / scale, n: (offsetY - sy) / scale });
    const pushSeg = (ax, ay, bx, by) => { const a = W(ax, ay), b = W(bx, by); segs.push(a.e, a.n, b.e, b.n); };
    const pushDot = (sx, sy) => { const a = W(sx, sy); dots.push(a.e, a.n); };
    if (h.F && h.F.length) { // AR-CONC: the real pattern, every family with origin, angle, offset and dash array (zero dash = dot)
        const wx0 = (x0 - offsetX) / scale, wx1 = (x1 - offsetX) / scale, wy0 = (offsetY - y1) / scale, wy1 = (offsetY - y0) / scale;
        const cr = [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]]; const plan = []; let total = 0, ok = true;
        for (const Fm of h.F) {
            const ux = Math.cos(Fm.a), uy = Math.sin(Fm.a), nx = -uy, ny = ux; const P = Fm.d.reduce((s, v) => s + Math.abs(v), 0);
            const pd = Fm.dx * nx + Fm.dy * ny; Fm.pd = pd; if ((!(P > 0) && Fm.d.length) || !pd || (P > 0 && P * scale < 1.5) || Math.abs(pd) * scale < 1.5) { ok = false; break; }
            const pr = cr.map(q => (q[0] - Fm.ox) * nx + (q[1] - Fm.oy) * ny); const lo = Math.min(...pr), hi = Math.max(...pr);
            const k0 = Math.ceil(Math.min(lo / pd, hi / pd)), k1 = Math.floor(Math.max(lo / pd, hi / pd));
            const span = Math.hypot(wx1 - wx0, wy1 - wy0); total += (k1 - k0 + 1) * (P > 0 ? (span / P + 1) * Fm.d.length : 1); if (total > 90000) { ok = false; break; }
            plan.push({ Fm, ux, uy, P, k0, k1 });
        }
        if (!ok) return { fallback: true, alpha: 0.35 };
        for (const p of plan) for (let k = p.k0; k <= p.k1; k++) {
            const bx = p.Fm.ox + k * p.Fm.dx, by = p.Fm.oy + k * p.Fm.dy;
            const ts = cr.map(q => (q[0] - bx) * p.ux + (q[1] - by) * p.uy); const tmin = Math.min(...ts), tmax = Math.max(...ts);
            if (!(p.P > 0)) { pushSeg(offsetX + (bx + p.ux * tmin) * scale, offsetY - (by + p.uy * tmin) * scale, offsetX + (bx + p.ux * tmax) * scale, offsetY - (by + p.uy * tmax) * scale); continue; }
            for (let t = Math.floor(tmin / p.P) * p.P; t < tmax; t += p.P) { let tt = t; for (const dv of p.Fm.d) {
                if (dv > 0) pushSeg(offsetX + (bx + p.ux * tt) * scale, offsetY - (by + p.uy * tt) * scale, offsetX + (bx + p.ux * (tt + dv)) * scale, offsetY - (by + p.uy * (tt + dv)) * scale);
                else if (dv === 0) pushDot(offsetX + (bx + p.ux * tt) * scale, offsetY - (by + p.uy * tt) * scale);
                tt += Math.abs(dv); } }
        }
        return { segs: segs, dots: dots, alpha: 0.85, lw: 1 / scale, dotR: 0.6 / scale };
    }
    if (h.k === 'conc' && h.l && h.l[0]) { // AR-CONC: small scattered dots plus short triangle ticks (AutoCAD look), not crossing lines
        const cell = h.l[0].sp * 0.5, cpx = cell * scale;
        if (cpx < 3) return { fallback: true, alpha: 0.35 };
        const wx0 = (x0 - offsetX) / scale, wx1 = (x1 - offsetX) / scale, wy0 = (offsetY - y1) / scale, wy1 = (offsetY - y0) / scale;
        const i0 = Math.floor(wx0 / cell), i1 = Math.ceil(wx1 / cell), j0 = Math.floor(wy0 / cell), j1 = Math.ceil(wy1 / cell);
        if ((i1 - i0) * (j1 - j0) > 40000) return { circles: circles, tris: tris, alpha: 1, lw: 1.5 / scale };
        const hs = (i, j, k) => { let x = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; };
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
            const sx = offsetX + (i + hs(i, j, 1)) * cell * scale, sy = offsetY - (j + hs(i, j, 2)) * cell * scale;
            if (hs(i, j, 3) < 0.34) { const r = Math.max(0.8, Math.min(cpx * 0.05, 1 * scale * 0.5 + 0.8)); const a = W(sx, sy); circles.push(a.e, a.n, r / scale); }
            else if (hs(i, j, 3) < 0.5) { const t = Math.max(2.5, cpx * 0.16), a2 = hs(i, j, 4) * 6.2832; const p1 = W(sx + Math.cos(a2) * t, sy + Math.sin(a2) * t), p2 = W(sx + Math.cos(a2 + 2.094) * t, sy + Math.sin(a2 + 2.094) * t), p3 = W(sx + Math.cos(a2 + 4.189) * t, sy + Math.sin(a2 + 4.189) * t); tris.push(p1.e, p1.n, p2.e, p2.n, p3.e, p3.n); }
        }
        return { circles: circles, tris: tris, alpha: 1, lw: 1.5 / scale };
    }
    let dense = false;
    (h.l || []).forEach(L => {
        const spx = L.sp * scale; const ux = Math.cos(L.a), uy = -Math.sin(L.a), nx = -uy, ny = ux; // screen dir and normal
        if (spx < 2.5) { dense = true; return; }
        const o = { x: offsetX + L.ox * scale, y: offsetY - L.oy * scale }; const ob = o.x * nx + o.y * ny;
        const cs = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(c => c[0] * nx + c[1] * ny); const lo = Math.min(...cs), hi = Math.max(...cs);
        const k0 = Math.ceil((lo - ob) / spx), k1 = Math.floor((hi - ob) / spx); if (k1 - k0 > 600) return;
        const ext = Math.hypot(x1 - x0, y1 - y0) + 10, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        for (let k = k0; k <= k1; k++) { const d = ob + k * spx; const px = nx * d, py = ny * d; const t = (cx * ux + cy * uy); pushSeg(px + ux * t - ux * ext, py + uy * t - uy * ext, px + ux * t + ux * ext, py + uy * t + uy * ext); }
    });
    if (!segs.length && dense) return { fallback: true, alpha: 0.35 };
    return { segs: segs, dots: dots, alpha: 1, lw: 1.5 / scale, dense: dense };
};
function SC_drawHatch(ent, col) {
    const h = ent.hatch; if (!h) return;
    const P = ent.pts; let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
    const path = new Path2D(); const addLoop = pts => { pts.forEach((p, i) => { const s = worldToScreen(p.e, p.n); if (s.x < x0) x0 = s.x; if (s.x > x1) x1 = s.x; if (s.y < y0) y0 = s.y; if (s.y > y1) y1 = s.y; if (i) path.lineTo(s.x, s.y); else path.moveTo(s.x, s.y); }); path.closePath(); };
    addLoop(P); (ent.hl || []).forEach(addLoop);
    if (x1 < 0 || y1 < 0 || x0 > width || y0 > height || (x1 - x0) < 1 && (y1 - y0) < 1) return;
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col;
    if (h.s) { ctx.globalAlpha = 0.9; ctx.fill(path, 'evenodd'); ctx.restore(); return; }
    ctx.clip(path, 'evenodd');
    const pl = window.SC_hatchPlan(ent, { px: scale, ox: offsetX, oy: offsetY, x0: x0, y0: y0, x1: x1, y1: y1 });
    if (!pl || pl.fallback) { ctx.globalAlpha = 0.35; ctx.fill(path, 'evenodd'); ctx.restore(); return; }
    ctx.lineWidth = pl.lw * scale;
    if (pl.dense) { ctx.globalAlpha = 0.35; ctx.fill(path, 'evenodd'); ctx.globalAlpha = 0.85; } else ctx.globalAlpha = pl.alpha;
    if (pl.segs && pl.segs.length) { const p2 = new Path2D(); for (let i = 0; i < pl.segs.length; i += 4) { const a = worldToScreen(pl.segs[i], pl.segs[i + 1]), b = worldToScreen(pl.segs[i + 2], pl.segs[i + 3]); p2.moveTo(a.x, a.y); p2.lineTo(b.x, b.y); } ctx.stroke(p2); }
    if (pl.dots && pl.dots.length) { const dr = (pl.dotR || 0.6 / scale) * scale; for (let i = 0; i < pl.dots.length; i += 2) { const a = worldToScreen(pl.dots[i], pl.dots[i + 1]); ctx.fillRect(a.x - dr, a.y - dr, dr * 2, dr * 2); } }
    if (pl.circles && pl.circles.length) { ctx.beginPath(); for (let i = 0; i < pl.circles.length; i += 3) { const a = worldToScreen(pl.circles[i], pl.circles[i + 1]); const r = pl.circles[i + 2] * scale; ctx.moveTo(a.x + r, a.y); ctx.arc(a.x, a.y, r, 0, 6.2832); } ctx.fill(); }
    if (pl.tris && pl.tris.length) { const tp = new Path2D(); for (let i = 0; i < pl.tris.length; i += 6) { const a = worldToScreen(pl.tris[i], pl.tris[i + 1]), b = worldToScreen(pl.tris[i + 2], pl.tris[i + 3]), c = worldToScreen(pl.tris[i + 4], pl.tris[i + 5]); tp.moveTo(a.x, a.y); tp.lineTo(b.x, b.y); tp.lineTo(c.x, c.y); tp.closePath(); } ctx.stroke(tp); }
    ctx.restore();
}
function zoomExtents() {
    // v77: AutoCAD ZOOM Extents: every entity (points, lines, polylines, rects, circles, arcs, text, leaders) and ID tags,
    // fitted into the free drawing area (between the left column, the right dock and the top bar) with a small margin.
    let minE = Infinity, maxE = -Infinity, minN = Infinity, maxN = -Infinity, hasData = false;
    const expand = (e, n) => {
        if (!isFinite(e) || !isFinite(n)) return;
        hasData = true;
        if (e < minE) minE = e; if (e > maxE) maxE = e;
        if (n < minN) minN = n; if (n > maxN) maxN = n;
    };
    entities.forEach(ent => {
        if (ent.type === 'point' || ent.type === 'text') expand(ent.e, ent.n);
        else if (ent.type === 'line' || ent.type === 'leader') { expand(ent.p1.e, ent.p1.n); expand(ent.p2.e, ent.p2.n); }
        else if (ent.type === 'pline' || ent.type === 'rect') ent.pts.forEach(p => expand(p.e, p.n));
        else if (ent.type === 'circle' || ent.type === 'arc') { expand(ent.center.e - ent.radius, ent.center.n - ent.radius); expand(ent.center.e + ent.radius, ent.center.n + ent.radius); }
    });
    if (typeof idTags !== 'undefined') idTags.forEach(t => expand(t.e, t.n));
    // v93: after a big DWG import the first views fit the MAIN drawing (stray far-away items would shrink it to dots); Zoom All later shows everything
    try { const z = window.SC_zoomClip; if (z && Date.now() < z.until) { minE = z.minE; maxE = z.maxE; minN = z.minN; maxN = z.maxN; hasData = true; } } catch (e) {}
    // free area of the board (px)
    const L = 66, R = width - 78;
    let T = (window.SC_notesTop || 104) + 8;
    /* v3286 (Main 03:58): the band ended 12 px above the window edge, so a drawing whose height/width ratio was over
       about 2 was fitted into the strip behind the bottom bars and its lowest points landed under them (measured on
       412x820: one point of fifteen at y=774 while the bars start at 667). B is now the top of whatever bar actually
       sits at the bottom of the screen, measured from the DOM, not assumed. */
    let _bb = 12;
    try {
        const _H = window.innerHeight || document.documentElement.clientHeight || height;
        /* only the two bars that own the bottom of the screen, by id - a generic search could catch a toast or a popup */
        ['scDwgTabs', 'scCmdBar'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const r = el.getBoundingClientRect();
            if (r.height < 4) return;
            const cut = _H - r.top;
            if (cut > _bb) _bb = cut;
        });
    } catch (_) { }
    /* v3287 (dev 04:26, Main 04:24 item 3): the top of the free band is the bottom of the top bar, measured by id, not a
       guessed 104 + 8. On 412x915 the tall case put the highest point at y=100 while the top bar reaches 170, so the drawing
       started under the bar. The band never starts above the bar. */
    /* v3287 (dev 04:33, Main 04:31): the top of the free band is the lowest bottom of the top-pinned rows, measured by id:
       the top bar, the coordinate readout and the quick-tools row (undo/redo/fit/redraw/ortho). On 412x915 that row ends at
       126, so the band starts at 132. The earlier fixed 170 was a guess and left 44 px of canvas unused. */
    try {
        ['scTopbar', 'coordDisplay', 'tbUndo', 'tbRedo', 'tbFit', 'tbRedraw', 'scOrthoPill'].forEach(function (id) {
            const el = document.getElementById(id);
            if (!el) return;
            const r = el.getBoundingClientRect();
            if (r.height > 4 && r.bottom + 6 > T) T = r.bottom + 6;
        });
    } catch (_) { }
    const B = height - _bb - 6;
    const aw = Math.max(80, R - L), ah = Math.max(80, B - T);
    // v284 (Main): Zoom All fills the SCREEN, not the narrow strip between the side bars. Fitting to aw/ah
    // left a wide drawing at 38% (240) / 59% (390) of the canvas width, which reads as a tiny drawing.
    // 0.92 leaves a 4% margin on each side and lands inside the 85-95% target in the longer direction.
    // v283+1 (review): the height budget is the FREE BAND between the top bar and the bottom bar, not the whole
    // canvas: a height-limited drawing ran off the canvas (1280x800: 81..817, 390x844: 71..848) and started
    // under the toolbar. The width still uses the whole screen (a wide drawing must not be a thin strip).
    const fw = Math.max(80, Math.round(width * 0.92)), fh = Math.max(80, Math.round((B - T) * 0.96));
    if (!hasData) { offsetX = width / 2; offsetY = height / 2; scale = 10; render(); return; }
    const spanE = maxE - minE, spanN = maxN - minN;
    if (!isFinite(spanE) || !isFinite(spanN) || Math.abs(minE) > 1e15 || Math.abs(maxE) > 1e15 || Math.abs(minN) > 1e15 || Math.abs(maxN) > 1e15) { offsetX = width / 2; offsetY = height / 2; scale = 10; render(); return; } // absurd extents cannot be fitted
    if (Math.max(spanE, spanN) < 0.5) {
        // a single point or a tiny drawing: keep a usable scale (AutoCAD keeps the view size), center it
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.max(scale, 20)));
    } else {
        const fit = Math.min(fw / Math.max(spanE, 1e-9), fh / Math.max(spanN, 1e-9));
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, fit));
    }
    offsetX = (L + R) / 2 - ((minE + maxE) / 2) * scale;
    offsetY = (T + B) / 2 + ((minN + maxN) / 2) * scale;
    render();
}

function cyclePrecision() {
    PRECISION = (typeof PRECISION !== 'number' || PRECISION >= 6 || PRECISION < 0) ? 0 : PRECISION + 1; // v263: 0,1,2,3,4,5,6 in order, then back to 0 (display only)
    const btn = document.getElementById('btnPrec');
    if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
    try { if (window.SC_setPref) window.SC_setPref('precision', PRECISION); } catch (_) { } // the user's choice survives a reload (same key the Settings chips write)
    render();
}

populateSnapMenu();
resizeCanvas();
// =========================================================================
// [END OF core.js]
// =========================================================================

// ---------------------------------------------------------------------------
// v75: Arabic-Indic / Persian digits and Arabic separators typed on a phone keyboard are converted to ASCII
// in every text field and textarea (typing and paste), so no parser ever sees them.
// ---------------------------------------------------------------------------
(function () {
    const MAP = c => { const x = c.charCodeAt(0); return x >= 0x660 && x <= 0x669 ? String(x - 0x660) : String(x - 0x6F0); };
    window.SC_normDigits = function (s, numericLike) {
        s = String(s == null ? '' : s).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, MAP);
        if (numericLike === false) return s;
        if (/^[\s\d.,\u066B\u066C\u060C+\-eE;:]*$/.test(s)) s = s.replace(/\u066B/g, '.').replace(/[\u066C\u060C]/g, ',');
        return s;
    };
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
        if (el.tagName === 'INPUT' && !/^(text|tel|search|)$/.test(el.type || '')) return;
        const v = el.value;
        if (!/[\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C]/.test(v)) return;
        const nv = window.SC_normDigits(v);
        if (nv === v) return;
        let a = null, b = null; try { a = el.selectionStart; b = el.selectionEnd; } catch (x) {}
        el.value = nv;
        try { if (a != null) el.setSelectionRange(a, b); } catch (x) {}
    }, true);
})();

// ===== js/draw.js =====
// v126: AutoCAD current layer: when a drawing with layer '0' is loaded, new objects go on '0' (drawing's own layer/colour); otherwise the app defaults.
// v283 (Main 01:49): a new item goes on the CURRENT layer, like AutoCAD. Before, the layer was chosen by item type
// (line -> LINES, circle -> DESIGN) and the Layers window's "CURRENT LAYER ... New items go on it" was never applied.
// v283 (Main 01:53): like AutoCAD - layer "0" is the default current layer and every new item goes on the current
// layer. The per-type assignment (line -> LINES, circle -> DESIGN) is gone.
window.SC_dl = function (d) {
    try {
        if (!layers.has('0')) layers.set('0', { color: '#8b949e', visible: true, locked: false });
        if (window.SC_curLayer && layers.has(window.SC_curLayer)) return window.SC_curLayer;
        return '0';
    } catch (_) { return d; }
};
// v123: new text follows the loaded drawing (AutoCAD: same text height, current layer). Height = the drawing's most common text height; layer '0' (AutoCAD default CLAYER) when the drawing has imported text.
window.SC_drawingTextStyle = function () {
    const c = {}, o = {}; let n = 0;
    entities.forEach(e => { if (e.type === 'text' && e.h > 0) { const k = (+e.h).toPrecision(4); c[k] = (c[k] || 0) + 1; o[k] = +e.h; n++; } });
    if (!n) return null;
    const k = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return { h: o[k], layer: layers.has('0') ? '0' : 'DESIGN' };
};
function initDrawAndEditMenus() {
    const gridDraw = document.getElementById('gridDraw');
    if (gridDraw) {
        gridDraw.innerHTML = '';
        const drawTools = new Array(
            { label: 'Point (Pick / E,N,Z)', fn: openUnifiedPointChoice },
            { label: 'Line (2-Pts / Snap)', fn: () => activateTool('line', 'LINE [1/2]: Pick START point or Snap') },
            { label: 'Polyline', fn: () => activateTool('pline', 'POLYLINE: Pick points then tap FINISH') },
            { label: 'Rectangle (2-Pts)', fn: () => activateTool('rect', 'RECT [1/2]: Pick 1st corner') },
            { label: 'Rotated Rect (3-Pts)', fn: () => activateTool('rotRect', 'ROT-RECT [1/3]: Pick Base Start') },
            { label: 'Circle (Center+R)', fn: () => activateTool('circle', 'CIRCLE [1/2]: Pick CENTER point') },
            { label: 'Circle (2-Pts Dia)', fn: () => activateTool('circle2p', 'CIRCLE-DIA [1/2]: Pick 1st Diameter Pt') },
            { label: 'Arc (3-Pts)', fn: () => activateTool('arc3p', 'ARC [1/3]: Pick Start Point') },
            { label: 'Offset (Parallel)', fn: () => activateTool('offset', 'OFFSET: Tap near a Line to offset') },
            { label: 'Leader Note', fn: () => activateTool('leader', 'LEADER [1/2]: Pick Arrow Tip Point') },
            { label: 'Text / Note', fn: () => activateTool('drawTextAr', 'TEXT: Pick position on screen') }
        );
        drawTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = window.SC_rowGuard(t.label, t.fn);
            gridDraw.appendChild(btn);
        });
    }

    const gridEdit = document.getElementById('gridEdit');
    if (gridEdit) {
        gridEdit.innerHTML = '';
        const editTools = new Array(
            { label: 'Pan / Move View', fn: setPanMode },
            { label: 'Move Item', fn: () => activateTool('moveItem', 'MOVE [1/3]: Tap near item to move') },
            { label: 'Modify Point (E,N,Z)', fn: () => activateTool('modPoint', 'MODIFY: Tap near a Point to edit') },
            { label: 'Trim Line', fn: () => activateTool('trimLine', 'TRIM: Tap line segment part to trim') },
            { label: 'Extend Line', fn: () => activateTool('extendLine', 'EXTEND: Tap near line end to extend') },
            { label: 'Toggle Labels', fn: () => { closeDropdowns(); showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); } },
            { label: 'Undo', fn: () => { closeDropdowns(); undo(); } },
            { label: 'Delete Item / ID Tag', fn: () => activateTool('delete', 'DELETE: Tap near item or ID tag') },
            { label: 'Redo', fn: () => { closeDropdowns(); redo(); } }
        );
        editTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = window.SC_rowGuard(t.label, t.fn);
            gridEdit.appendChild(btn);
        });
    }
}

function openUnifiedPointChoice() {
    closeDropdowns();
    const html =
        `<div class="m-row" style="flex-direction:column; gap:10px;">` +
        `<button class="m-btn ok" onclick="closeModal(); activateTool('drawPoint', 'POINT: Touch & drag crosshair (Auto-Snap ON)');">Pick on Screen (Auto-Snap)</button>` +
        `<button class="m-btn blue" onclick="openManualPointModal();">Enter Coordinates (E, N, Z)</button>` +
        `<button class="m-btn red" onclick="closeModal();">Cancel</button>` +
        `</div>`;
    showModal('Draw Point - Select Method', html);
    /* v3294: this panel does not cover the screen, so a tap on the board left it standing with no command armed
       (measured 324x269 at (18,276) after a board tap at (280,260)). A tap outside the panel now closes it; taps
       inside it still go to its own buttons, which close it themselves. Nothing here changes a size or a position. */
    setTimeout(() => {
        const _out = (ev) => {
            const m = document.getElementById('universalModal');
            if (!(m && m.style.display === 'block')) { document.removeEventListener('pointerdown', _out, true); return; }
            if (ev.target && m.contains(ev.target)) return;
            document.removeEventListener('pointerdown', _out, true);
            try { if (/Select Method|اختر الطريقة/.test(m.innerText || '')) closeModal(); } catch (e) { }
        };
        document.addEventListener('pointerdown', _out, true);
    }, 400);
}

function openManualPointModal() {
    closeDropdowns();
    const nextNum = entities.filter(x => x.type === 'point').length + 1;
    // v266 (Main 08:15): in the Arabic UI every field hint is Arabic; the pack left Point ID, Elevation (Z)
    // and Code (Optional) in English inside an otherwise Arabic dialog.
    const _ar = !!(window.SC_lang && SC_lang() === 'ar');
    const PH = _ar ? { id: 'رقم النقطة', e: 'الإحداثي الشرقي (E)', n: 'الإحداثي الشمالي (N)', z: 'المنسوب (Z)', c: 'الكود (اختياري)' }
                   : { id: 'Point ID', e: 'Easting (E)', n: 'Northing (N)', z: 'Elevation (Z)', c: 'Code (Optional)' };
    const html =
        `<input type="text" id="mPtId" value="P${nextNum}" placeholder="${PH.id}">` +
        `<input type="text" inputmode="decimal" id="mPtE" placeholder="${PH.e}">` +
        `<input type="text" inputmode="decimal" id="mPtN" placeholder="${PH.n}">` +
        `<input type="text" inputmode="decimal" id="mPtZ" value="0.000" placeholder="${PH.z}">` +
        `<input type="text" id="mPtCode" placeholder="${PH.c}">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="submitManualPoint()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('Plot Point (Coordinates)', html);
}

// v266 (Main 07:52): a bad coordinate field now says which field is wrong and why, on the bar and as a toast,
// in the Arabic UI in Arabic. Before, an empty or non-numeric field was silently ignored: the browser's number input
// returned '' for letters, the only message was an alert() the WebView drops, and the modal just sat there.
const PT_FIELDS = {
    e: { en: 'Easting (E)', ar: 'الشرقي (E)' },
    n: { en: 'Northing (N)', ar: 'الشمالي (N)' },
    z: { en: 'Elevation (Z)', ar: 'المنسوب (Z)' }
};
function ptNum(raw) {
    let s = String(raw == null ? '' : raw).trim();
    if (!s) return { err: 'empty' };
    s = s.replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0));
    if (/^[-+.,]$/.test(s)) return { err: 'sign' };
    if (s.indexOf(',') >= 0) { if (!/^-?\d+,\d+$/.test(s)) return { err: 'comma' }; s = s.replace(',', '.'); }
    if (!/^[-+]?\d*\.?\d+([eE][-+]?\d+)?$/.test(s)) return { err: 'letters' };
    const v = parseFloat(s);
    if (!isFinite(v)) return { err: 'letters' };
    if (Math.abs(v) > 1e8) return { err: 'big' };
    return { val: v };
}
function ptSay(en, ar) {
    const arUI = (window.SC_lang && SC_lang() === 'ar');
    try { cmdPrompt.innerText = arUI ? ar : en; } catch (_) { }
    try { if (window.SC_toast) window.SC_toast(arUI ? ar : en, 7000); } catch (_) { }
}
function ptBad(field, err, raw) {
    const F = PT_FIELDS[field], v = String(raw == null ? '' : raw).trim();
    const en = { empty: F.en + ' is empty. Enter a number.', sign: F.en + ' is only a sign. Enter a number.', comma: F.en + ' has a comma in the wrong place: ' + v + '. Use 1234,56 or 1234.56.', letters: F.en + ' is not a number: ' + v + '. Enter digits only.', big: F.en + ' is too large to be a coordinate: ' + v + '.' }[err];
    const ar = { empty: F.ar + ' فارغ. اكتب رقما.', sign: F.ar + ' إشارة وحدها. اكتب رقما.', comma: F.ar + ' به فاصلة في موضع خاطئ: ' + v + '. اكتب 1234,56 أو 1234.56.', letters: F.ar + ' ليس رقما: ' + v + '. اكتب أرقاماً فقط.', big: F.ar + ' أكبر من أن يكون إحداثياً: ' + v + '.' }[err];
    ptSay('PLOT POINT: ' + en, 'رسم نقطة: ' + ar);
    try { const el = document.getElementById('mPt' + field.toUpperCase()); if (el) { el.style.borderColor = '#f85149'; el.focus(); } } catch (_) { }
}
function submitManualPoint() {
    const id = document.getElementById('mPtId').value.trim() || ('P' + (entities.length + 1));
    const rawE = document.getElementById('mPtE').value;
    const rawN = document.getElementById('mPtN').value;
    const rawZ = document.getElementById('mPtZ').value;
    const code = document.getElementById('mPtCode').value.trim();
    const pe = ptNum(rawE); if (pe.err) return ptBad('e', pe.err, rawE);
    const pn = ptNum(rawN); if (pn.err) return ptBad('n', pn.err, rawN);
    const pz = String(rawZ || '').trim() === '' ? { val: 0 } : ptNum(rawZ); if (pz.err) return ptBad('z', pz.err, rawZ);
    const e = pe.val, n = pn.val, z = pz.val;
    const dup = entities.find(x => x.type === 'point' && String(x.id) === String(id));
    if (dup) {
        const en = 'POINT ' + id + ' ALREADY EXISTS at E ' + Number(dup.e).toFixed(3) + ' N ' + Number(dup.n).toFixed(3) + '. Nothing plotted - change the ID to plot this point.';
        const ar = 'النقطة ' + id + ' موجودة بالفعل عند E ' + Number(dup.e).toFixed(3) + ' N ' + Number(dup.n).toFixed(3) + '. لم يُرسم شيء - غيّر الرقم لرسم النقطة.';
        ptSay(en, ar);
        try { const el = document.getElementById('mPtId'); if (el) { el.style.borderColor = '#f85149'; el.focus(); } } catch (_) { }
        return;
    }

    saveHistory();
    entities.push({ type: 'point', id: id, e: e, n: n, z: z, code: code, layer: SC_dl('POINTS') });
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = `POINT ${id} PLOTTED`;
}
// =========================================================================
// [END DRAW PART 1]
// =========================================================================
toolHandlers.set('drawPoint', pt => {
    saveHistory();
    const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
    entities.push({ type: 'point', id: id, e: pt.e, n: pt.n, z: pt.z || 0, code: '', layer: SC_dl('POINTS') });
    cmdPrompt.innerText = `POINT ${id} ADDED`;
});

toolHandlers.set('line', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'LINE [2/2]: Pick END point or Snap';
    } else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'LINE [2/2]: same point ignored, pick a different END point'; return; }
        saveHistory();
        entities.push({ type: 'line', p1: stepPoints.at(0), p2: stepPoints.at(1), layer: SC_dl('LINES') });
        stepPoints = new Array();
        cmdPrompt.innerText = 'LINE CREATED. Choose LINE again for the next line';
    }
});

toolHandlers.set('pline', pt => {
    const q = { e: pt.e, n: pt.n, z: pt.z || 0 };
    const prev = stepPoints.length ? stepPoints[stepPoints.length - 1] : null;
    if (prev && SC_tol.below(Math.hypot(prev.e - q.e, prev.n - q.n), SC_tol.M.VERTEX)) { cmdPrompt.innerText = `POLYLINE: ${stepPoints.length} pts - same point ignored`; return; }
    const f = stepPoints.length ? stepPoints[0] : null;
    // picking the first point again (snapped) = Close: a CLOSED polyline, no duplicate end vertex
    if (f && stepPoints.length >= 3 && SC_tol.below(Math.hypot(f.e - q.e, f.n - q.n), SC_tol.M.VERTEX)) {
        saveHistory();
        entities.push({ type: 'pline', pts: Array.from(stepPoints), closed: true, layer: SC_dl('LINES') });
        stepPoints = new Array();
        btnFinish.style.display = 'none';
        cmdPrompt.innerText = 'POLYLINE CLOSED';
        return;
    }
    stepPoints.push(q);
    cmdPrompt.innerText = `POLYLINE: ${stepPoints.length} pts (Tap FINISH, or pick the first point to Close)`;
    btnFinish.style.display = (stepPoints.length >= 2) ? 'inline-block' : 'none';
});

toolHandlers.set('pline_finish', () => {
    if (stepPoints.length >= 2) {
        saveHistory();
        entities.push({ type: 'pline', pts: Array.from(stepPoints), closed: false, layer: SC_dl('LINES') });
        cmdPrompt.innerText = 'POLYLINE SAVED';
    }
});

toolHandlers.set('rect', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'RECT [2/2]: Pick OPPOSITE corner';
    } else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'RECT [2/2]: same point ignored, pick a different OPPOSITE corner'; return; }
        saveHistory();
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const rPts = new Array(
            { e: a.e, n: a.n, z: a.z },
            { e: b.e, n: a.n, z: a.z },
            { e: b.e, n: b.n, z: b.z },
            { e: a.e, n: b.n, z: a.z }
        );
        entities.push({ type: 'rect', pts: rPts, closed: true, layer: SC_dl('DESIGN') });
        stepPoints = new Array();
        cmdPrompt.innerText = 'RECTANGLE CREATED';
    }
});

toolHandlers.set('rotRect', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'ROT-RECT [2/3]: Pick Base End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'ROT-RECT [3/3]: Pick Width Point';
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1), p3 = stepPoints.at(2);
        const dx = p2.e - p1.e, dy = p2.n - p1.n;
        const len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.VERTEX)) {
            const ux = -dy / len, uy = dx / len;
            const w = (p3.e - p2.e) * ux + (p3.n - p2.n) * uy;
            const c3 = { e: p2.e + ux * w, n: p2.n + uy * w, z: p2.z };
            const c4 = { e: p1.e + ux * w, n: p1.n + uy * w, z: p1.z };
            saveHistory();
            entities.push({ type: 'rect', pts: new Array(p1, p2, c3, c4), closed: true, layer: SC_dl('DESIGN') });
            cmdPrompt.innerText = 'ROTATED RECTANGLE CREATED';
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('circle', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'CIRCLE [2/2]: Pick RADIUS point';
    else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'CIRCLE [2/2]: same point ignored (radius 0), pick a different RADIUS point'; return; }
        saveHistory();
        const c = stepPoints.at(0), rPt = stepPoints.at(1);
        const rad = Math.hypot(rPt.e - c.e, rPt.n - c.n);
        entities.push({ type: 'circle', center: c, radius: rad, layer: SC_dl('DESIGN') });
        stepPoints = new Array();
        cmdPrompt.innerText = `CIRCLE R=${rad.toFixed(PRECISION)}m CREATED`;
    }
});

toolHandlers.set('circle2p', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'CIRCLE-DIA [2/2]: Pick 2nd Diameter Pt';
    else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'CIRCLE-DIA [2/2]: same point ignored, pick a different 2nd point'; return; }
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const center = { e: (a.e + b.e) / 2, n: (a.n + b.n) / 2, z: (a.z + b.z) / 2 };
        const rad = Math.hypot(b.e - a.e, b.n - a.n) / 2;
        saveHistory();
        entities.push({ type: 'circle', center: center, radius: rad, layer: SC_dl('DESIGN') });
        stepPoints = new Array();
        cmdPrompt.innerText = `CIRCLE D=${(rad * 2).toFixed(PRECISION)}m CREATED`;
    }
});

function solveCircleFrom3Pts(p1, p2, p3) {
    const d = 2 * (p1.e * (p2.n - p3.n) + p2.e * (p3.n - p1.n) + p3.e * (p1.n - p2.n));
    if (SC_tol.below(Math.abs(d), SC_tol.M.DET)) return null;
    const ux = ((p1.e * p1.e + p1.n * p1.n) * (p2.n - p3.n) + (p2.e * p2.e + p2.n * p2.n) * (p3.n - p1.n) + (p3.e * p3.e + p3.n * p3.n) * (p1.n - p2.n)) / d;
    const uy = ((p1.e * p1.e + p1.n * p1.n) * (p3.e - p2.e) + (p2.e * p2.e + p2.n * p2.n) * (p1.e - p3.e) + (p3.e * p3.e + p3.n * p3.n) * (p2.e - p1.e)) / d;
    const r = Math.hypot(p1.e - ux, p1.n - uy);
    const a1 = Math.atan2(-(p1.n - uy), p1.e - ux);
    const a3 = Math.atan2(-(p3.n - uy), p3.e - ux);
    const cross = (p2.e - p1.e) * (p3.n - p1.n) - (p2.n - p1.n) * (p3.e - p1.e);
    return { type: 'arc', center: { e: ux, n: uy, z: 0 }, radius: r, startAngle: a1, endAngle: a3, ccw: cross > 0 };
}

toolHandlers.set('arc3p', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'ARC [2/3]: Pick Mid Point on Arc';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'ARC [3/3]: Pick End Point';
    else if (stepPoints.length === 3) {
        const arc = solveCircleFrom3Pts(stepPoints.at(0), stepPoints.at(1), stepPoints.at(2));
        if (arc) {
            saveHistory();
            arc.layer = SC_dl('DESIGN');
            entities.push(arc);
            cmdPrompt.innerText = '3-PT ARC CREATED';
        } else {
            cmdPrompt.innerText = 'Invalid Arc (Collinear points)';
        }
        stepPoints = new Array();
    }
});

window.SC_offsetCalc = function (ent, d, side) {
    // d > 0 distance; side: a point {e,n} on the wanted side. Returns a new entity or null.
    const L = ent.layer;
    if (ent.type === 'circle' || ent.type === 'arc') {
        const out = Math.hypot(side.e - ent.center.e, side.n - ent.center.n) > ent.radius;
        const r = out ? ent.radius + d : ent.radius - d; if (!(r > 0)) return null;
        const o = JSON.parse(JSON.stringify(ent)); o.radius = r; o.layer = L; return o;
    }
    let pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts; if (!pts || pts.length < 2) return null;
    const closed = ent.type === 'rect' || (ent.type === 'pline' && ent.closed && pts.length > 2);
    const n = pts.length, ne = closed ? n : n - 1, E = [];
    for (let i = 0; i < ne; i++) { const a = pts[i], b = pts[(i + 1) % n]; const l = Math.hypot(b.e - a.e, b.n - a.n); if (SC_tol.below(l, SC_tol.M.TINY)) continue; E.push({ a, b, ux: (b.e - a.e) / l, uy: (b.n - a.n) / l, za: a.z || 0, zb: b.z || 0 }); }
    if (!E.length) return null;
    // side sign from the nearest edge: +1 = left of direction
    let best = null, bd = 1e99; E.forEach(e => { const dd = distToSeg(side, e.a, e.b); if (dd < bd) { bd = dd; best = e; } });
    let sg = ((side.e - best.a.e) * (-best.uy) + (side.n - best.a.n) * best.ux) >= 0 ? 1 : -1;
    if (closed) { // pick side relative to inside/outside by the pick point, keeping one consistent normal side for all edges
        let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a.e * b.n - b.e * a.n; }
        const ccw = area > 0; let inside = false; for (let i = 0, k = n - 1; i < n; k = i++) { const a = pts[i], b = pts[k]; if (((a.n > side.n) !== (b.n > side.n)) && (side.e < (b.e - a.e) * (side.n - a.n) / (b.n - a.n) + a.e)) inside = !inside; }
        sg = (inside === ccw) ? 1 : -1;
    }
    const sh = E.map(e => ({ a: { e: e.a.e - e.uy * d * sg, n: e.a.n + e.ux * d * sg }, ux: e.ux, uy: e.uy }));
    const X = (p, q) => { const den = p.ux * q.uy - p.uy * q.ux; if (SC_tol.below(Math.abs(den), SC_tol.M.TINY)) return null; const t = ((q.a.e - p.a.e) * q.uy - (q.a.n - p.a.n) * q.ux) / den; return { e: p.a.e + p.ux * t, n: p.a.n + p.uy * t }; };
    const z0 = (pts[0].z || 0), out = [];
    if (closed) { for (let i = 0; i < sh.length; i++) { const q = sh[(i + sh.length - 1) % sh.length], c = sh[i]; const x = X(q, c) || c.a; out.push({ e: x.e, n: x.n, z: E[i].za }); } }
    else { out.push({ e: sh[0].a.e, n: sh[0].a.n, z: E[0].za }); for (let i = 1; i < sh.length; i++) { const x = X(sh[i - 1], sh[i]) || sh[i].a; out.push({ e: x.e, n: x.n, z: E[i].za }); } const l = E[E.length - 1]; const q = sh[sh.length - 1]; out.push({ e: l.b.e - l.uy * d * sg, n: l.b.n + l.ux * d * sg, z: l.zb }); }
    // v274 (Main 15:04): refuse a result that is not an offset of the shape (reversed or collapsed segment, or self-crossing), like the circle branch does; each vertex keeps its own z (above)
    { const TOL = 1e-9, m = out.length, cnt = closed ? m : m - 1;
      for (let i = 0; i < cnt && i < E.length; i++) { const a = out[i], b = out[(i + 1) % m]; const dd = (b.e - a.e) * E[i].ux + (b.n - a.n) * E[i].uy; if (!(dd > TOL)) return null; }
      if (m <= 2000) { const segs = []; for (let i = 0; i < cnt; i++) segs.push([out[i], out[(i + 1) % m]]);
        const cr = (o, a, b) => (a.e - o.e) * (b.n - o.n) - (a.n - o.n) * (b.e - o.e);
        for (let i = 0; i < segs.length; i++) for (let j = i + 2; j < segs.length; j++) { if (closed && i === 0 && j === segs.length - 1) continue; const [p, q] = segs[i], [r, t] = segs[j];
            const d1 = cr(p, q, r), d2 = cr(p, q, t), d3 = cr(r, t, p), d4 = cr(r, t, q); if (((SC_tol.above(d1, SC_tol.M.TINY) && SC_tol.below(d2, -SC_tol.M.TINY)) || (SC_tol.below(d1, -SC_tol.M.TINY) && SC_tol.above(d2, SC_tol.M.TINY))) && ((SC_tol.above(d3, SC_tol.M.TINY) && SC_tol.below(d4, -SC_tol.M.TINY)) || (SC_tol.below(d3, -SC_tol.M.TINY) && SC_tol.above(d4, SC_tol.M.TINY)))) return null; } } }
    if (ent.type === 'line') return { type: 'line', p1: out[0], p2: out[out.length - 1], layer: L };
    const o = JSON.parse(JSON.stringify(ent)); o.pts = out; o.layer = L; return o;
};
let offPend = null; window.SC_offReset = () => { offPend = null; };
toolHandlers.set('offset', async pt => {
    if (offPend) { // second tap = side
        const P = offPend; offPend = null;
        const o = SC_offsetCalc(P.ent, P.d, pt);
        if (!o) { cmdPrompt.innerText = 'OFFSET: distance too large for this shape'; return; }
        saveHistory(); entities.push(o);
        cmdPrompt.innerText = `OFFSET ${P.d.toFixed(PRECISION)}m CREATED`; return;
    }
    let bestEnt = null, minD = 25 / scale;
    getAllSegments().forEach(s => { const d = distToSeg(pt, s.p1, s.p2); if (d < minD) { minD = d; bestEnt = s.ent; } });
    entities.forEach(en => {
        if (en.type !== 'circle' && en.type !== 'arc') return;
        const lay = layers.get(en.layer); if (lay && !lay.visible) return;
        const d = Math.abs(Math.hypot(pt.e - en.center.e, pt.n - en.center.n) - en.radius); if (d < minD) { minD = d; bestEnt = en; }
    });
    if (!bestEnt) { cmdPrompt.innerText = 'OFFSET: Tap closer to an object'; return; }
    const raw = await SC_askNum('Offset Distance in meters (side = your next tap):', '2.000');
    if (activeTool !== 'offset') return;
    if (raw === null || raw === undefined || String(raw).trim() === '') return;
    const val = Math.abs(parseFloat(raw));
    // v266 (Main 08:17): a zero distance said "Tap closer to an object", which points at the wrong problem
    if (!(val > 0)) { cmdPrompt.innerText = 'OFFSET: distance must be greater than zero'; return; }
    offPend = { ent: bestEnt, d: val };
    cmdPrompt.innerText = 'OFFSET: tap the SIDE to offset to';
});

toolHandlers.set('leader', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'LEADER [2/2]: Pick Text Location';
    else if (stepPoints.length === 2) {
        const txt = await SC_ask('Enter Leader Note:', (window.SC_lang && window.SC_lang() === 'ar') ? 'وسم / ملاحظة' : 'BM / Note');
        if (txt && txt.trim()) {
            saveHistory();
            entities.push({ type: 'leader', p1: stepPoints.at(0), p2: stepPoints.at(1), text: txt.trim(), layer: SC_dl('DESIGN') });
            cmdPrompt.innerText = 'LEADER ADDED';
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('drawText', async pt => {
    const txt = await SC_ask('Enter Text / Axis Label:', 'Axis A');
    if (txt && txt.trim()) {
        saveHistory();
        entities.push({ type: 'text', e: pt.e, n: pt.n, z: pt.z || 0, text: txt.trim(), layer: 'DESIGN' }); { const st = window.SC_drawingTextStyle(); if (st) { const t = entities[entities.length - 1]; t.h = st.h; t.layer = st.layer; } }
        cmdPrompt.innerText = 'TEXT ADDED';
    }
});

// Text Along Line: two picks define the baseline; text is stored with a world
// angle (readable: flipped when the line points left) and rendered rotated.
toolHandlers.set('textLine', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'TEXT-LINE [2/2]: Pick DIRECTION point';
        return;
    }
    const p1 = stepPoints[0], p2 = stepPoints[1];
    stepPoints = new Array();
    const txt = await SC_ask('Enter text to place along the line:', 'Axis A');
    if (txt && txt.trim()) {
        saveHistory();
        let ang = Math.atan2(p2.n - p1.n, p2.e - p1.e);
        if (ang > Math.PI / 2) ang -= Math.PI; else if (ang < -Math.PI / 2) ang += Math.PI; // keep text upright
        entities.push({ type: 'text', e: p1.e, n: p1.n, z: p1.z || 0, text: txt.trim(), angle: ang, layer: 'DESIGN' }); { const st = window.SC_drawingTextStyle(); if (st) { const t = entities[entities.length - 1]; t.h = st.h; t.layer = st.layer; } }
        cmdPrompt.innerText = 'TEXT ADDED ALONG LINE';
    }
});
// =========================================================================
// [END DRAW PART 2]
// =========================================================================
function distToSeg(p, a, b) {
    const dx = b.e - a.e, dy = b.n - a.n;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(p.e - a.e, p.n - a.n);
    const t = Math.max(0, Math.min(1, ((p.e - a.e) * dx + (p.n - a.n) * dy) / l2));
    return Math.hypot(p.e - (a.e + t * dx), p.n - (a.n + t * dy));
}

// An entity on a hidden layer is invisible, so it is unpickable and uneditable everywhere
// (AutoCAD: objects on OFF layers are not selected). Every selection and mutation path must
// go through this one predicate so nothing hidden can be changed or deleted by accident.
window.SC_entVisible = ent => !!ent && !(layers.get(ent.layer) && layers.get(ent.layer).visible === false);
function findEntityAt(pt) {
    // Pickbox: the NEAREST entity within the tolerance wins (ties go to the one drawn last).
    const tol = 24 / scale;
    let best = -1, bd = tol;
    const hit = (i, d) => { if (d < bd || (d === bd && best !== -1)) { bd = d; best = i; } };
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (!window.SC_entVisible(ent)) continue; // never pick what the user cannot see
        if (ent.type === 'point' || ent.type === 'text') hit(i, Math.hypot(ent.e - pt.e, ent.n - pt.n));
        else if (ent.type === 'line' || ent.type === 'leader') hit(i, distToSeg(pt, ent.p1, ent.p2));
        else if (ent.type === 'circle') hit(i, Math.abs(Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) - ent.radius));
        else if (ent.type === 'arc') { // v173: an arc is picked only along its own span, not along the whole circle
            const dx = pt.e - ent.center.e, dy = pt.n - ent.center.n, T = Math.PI * 2, r = Math.hypot(dx, dy);
            const sA = -ent.startAngle, eA = -ent.endAngle, st = ent.ccw === false ? eA : sA, en = ent.ccw === false ? sA : eA; // stored arc angles are y-flipped
            const span = (((en - st) % T) + T) % T || T, rel = (((Math.atan2(dy, dx) - st) % T) + T) % T;
            if (rel <= span) hit(i, Math.abs(r - ent.radius));
            else hit(i, Math.min(Math.hypot(ent.center.e + ent.radius * Math.cos(st) - pt.e, ent.center.n + ent.radius * Math.sin(st) - pt.n), Math.hypot(ent.center.e + ent.radius * Math.cos(en) - pt.e, ent.center.n + ent.radius * Math.sin(en) - pt.n)));
        }
        else if (ent.type === 'pline' || ent.type === 'rect') {
            for (let k = 0; k < ent.pts.length - 1; k++) hit(i, distToSeg(pt, ent.pts.at(k), ent.pts.at(k + 1)));
            if (ent.closed && ent.pts.length > 2) hit(i, distToSeg(pt, ent.pts.at(ent.pts.length - 1), ent.pts.at(0)));
        }
    }
    // v128: text and point labels are picked by their drawn box (what the finger sees), not only by the insertion point
    try {
        if (!(best !== -1 && bd < 8 / scale) && window.SC_hitRects && window.SC_hitRects.length) {
            const sp = worldToScreen(pt.e, pt.n), pad = 8, R = window.SC_hitRects;
            for (let k = R.length - 1; k >= 0; k--) {
                const r = R[k];
                if (!window.SC_entVisible(r.ent)) continue;
                if (sp.x >= r.x0 - pad && sp.x <= r.x1 + pad && sp.y >= r.y0 - pad && sp.y <= r.y1 + pad) { const ix = entities.indexOf(r.ent); if (ix !== -1) return ix; }
            }
        }
    } catch (_) { }
    return best;
}

// 1. Delete Item / ID Tag
toolHandlers.set('delete', pt => {
    try { window.SC_clearMarks && window.SC_clearMarks(); } catch (_) { } // v3263: a delete tap clears a DIST readout
    if (deleteIdTagAt(pt)) return;
    const idx = findEntityAt(pt);
    if (idx !== -1) {
        saveHistory();
        const g = entities[idx].grp;
        if (g) { const n0 = entities.length; let hid = 0; entities = entities.filter(x => { if (x.grp !== g) return true; if (!window.SC_entVisible(x)) { hid++; return true; } return false; }); selectedIndices.clear(); { const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar'); const _rm = n0 - entities.length; const _w2 = (entities.length === 1) ? '\u0639\u0646\u0635\u0631' : (entities.length === 2) ? '\u0639\u0646\u0635\u0631\u0627\u0646' : (entities.length >= 3 && entities.length <= 10) ? '\u0639\u0646\u0627\u0635\u0631' : '\u0639\u0646\u0635\u0631'; cmdPrompt.innerText = _ar ? ('\u062a\u0645 \u0645\u0633\u062d ' + _rm + ' \u062c\u0632\u0621 \u0645\u0646 \u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629 \u00b7 ' + entities.length + ' ' + _w2 + (hid ? ' (' + hid + ' \u062c\u0632\u0621 \u0645\u062e\u0641\u064a \u0645\u062d\u0641\u0648\u0638)' : '')) : ('DELETED the whole block / dimension (' + _rm + ' parts)' + (hid ? ' (' + hid + ' hidden part(s) kept)' : '') + ' \u00b7 ' + entities.length + (entities.length === 1 ? ' item' : ' items')); } }
        else { const _w = entities[idx]; entities.splice(idx, 1); selectedIndices.clear(); try { window.SC_rowSync && window.SC_rowSync(); } catch (_) { } try { window.SC_sayDel((_w && (_w.id || _w.text || String(_w.type || 'item').toUpperCase())) || 'item', entities.length); } catch (_) { } }
    } else {
        cmdPrompt.innerText = 'No item found at tap';
    }
});

// 2. Move Item
let moveTargetIdx = -1;
window.SC_moveEntity = function (ent, de, dn) {
    const seen = new Set(); let n = 0, bad = false;
    const POS = /^(loops|segs|edges|pts|points|vertices|pathPts|verts)$/;
    (function w(o, depth, inPos) {
        if (!o || typeof o !== 'object' || seen.has(o) || depth > 7) return; seen.add(o);
        if (Array.isArray(o)) {
            if (inPos && o.length >= 2 && o.length <= 3 && o.every(v => typeof v === 'number')) { o[0] += de; o[1] += dn; n++; return; }
            o.forEach(x => w(x, depth + 1, inPos)); return;
        }
        if (typeof o.e === 'number' && typeof o.n === 'number') { o.e += de; o.n += dn; n++; }
        else if (typeof o.x === 'number' && typeof o.y === 'number') { o.x += de; o.y += dn; n++; }
        Object.keys(o).forEach(k => { if (k !== 'ent' && k !== 'majorAxisEndPoint' && k !== 'normal' && k !== 'extrusion' && o[k] && typeof o[k] === 'object') w(o[k], depth + 1, inPos || POS.test(k)); });
    })(ent, 0, false);
    return n > 0;
};
toolHandlers.set('moveItem', pt => {
    if (stepPoints.length === 0) {
        const idx = findEntityAt(pt);
        if (idx === -1) { cmdPrompt.innerText = 'MOVE: Tap closer to an item'; return; }
        moveTargetIdx = idx;
        stepPoints.push({ e: pt.e, n: pt.n });
        cmdPrompt.innerText = 'MOVE [2/3]: Pick Base Point (Snap)';
    } else if (stepPoints.length === 1) {
        stepPoints.push({ e: pt.e, n: pt.n });
        cmdPrompt.innerText = 'MOVE [3/3]: Pick Destination Point (Snap)';
    } else if (stepPoints.length === 2) {
        const de = pt.e - stepPoints.at(1).e;
        const dn = pt.n - stepPoints.at(1).n;
        const ent = entities.at(moveTargetIdx);
        if (ent) {
            saveHistory();
            const parts = ent.grp ? entities.filter(x => x.grp === ent.grp) : [ent];
            let moved = 0; parts.forEach(x => { if (SC_moveEntity(x, de, dn)) moved++; });
            cmdPrompt.innerText = moved ? (parts.length > 1 ? 'ITEM MOVED (' + moved + ' parts)' : 'ITEM MOVED') : 'CANNOT MOVE this item (type: ' + ent.type + ')';
        }
        moveTargetIdx = -1;
        stepPoints = new Array();
    }
});

// 3. Modify Point (E,N,Z)
let modPtIdx = -1;
toolHandlers.set('modPoint', pt => {
    const tol = 28 / scale;
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (ent.type === 'point' && Math.hypot(ent.e - pt.e, ent.n - pt.n) < tol) {
            modPtIdx = i;
            const html =
                `<input type="text" id="edPtId" value="${String(ent.id == null ? '' : ent.id).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" placeholder="Point ID">` +
                `<input type="number" id="edPtE" value="${ent.e}" step="any">` +
                `<input type="number" id="edPtN" value="${ent.n}" step="any">` +
                `<input type="number" id="edPtZ" value="${ent.z || 0}" step="any">` +
                `<input type="text" id="edPtCode" value="${ent.code || ''}" placeholder="Code">` +
                `<div class="m-row">` +
                `<button class="m-btn ok" onclick="applyPointEdit()">Save Changes</button>` +
                `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
                `</div>`;
            const _arPt = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
            showModal((_arPt ? 'تعديل نقطة: ' : 'Modify Point: ') + (ent.id == null ? '' : ent.id), html);
            return;
        }
    }
    cmdPrompt.innerText = 'MODIFY: Tap closer to a Point';
});

function applyPointEdit() {
    const ent = entities.at(modPtIdx);
    if (!ent) return;
    // v274 (Main 12:58): strict numbers. "3,5" or "3abc" is REFUSED with a message (it used to be cut to 3 silently); the dialog stays open.
    const strict = v => { const t = String(v == null ? '' : v).trim(); return t !== '' && /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN; };
    const e = strict(document.getElementById('edPtE').value);
    const n = strict(document.getElementById('edPtN').value);
    const zRaw = String(document.getElementById('edPtZ').value || '').trim();
    const zv = zRaw === '' ? 0 : strict(zRaw);
    if (isNaN(e) || isNaN(n) || isNaN(zv)) {
        const which = isNaN(e) ? 'E' : isNaN(n) ? 'N' : 'Z';
        const _ar = !!(window.SC_lang && SC_lang() === 'ar');
        const msg = _ar ? 'لم يُحفظ: قيمة ' + which + ' ليست رقمًا صحيحًا. استخدم أرقامًا ونقطة عشرية فقط (مثال 123.45)' : 'NOT SAVED: ' + which + ' is not a valid number. Use digits and a decimal point only (example 123.45).';
        try { cmdPrompt.innerText = msg; } catch (_) {}
        try { if (window.SC_toast) window.SC_toast(msg, 5000); } catch (_) {}
        return;
    }
    saveHistory();
    { const nid = document.getElementById('edPtId').value.trim(); if (nid) ent.id = nid; } // blank keeps the existing id, never the text "undefined"
    ent.e = e;
    ent.n = n;
    ent.z = zv;
    ent.code = document.getElementById('edPtCode').value.trim();
    closeModal();
    render();
    cmdPrompt.innerText = `POINT ${ent.id == null ? '' : ent.id} UPDATED`;
}

// 4. Trim Line
// Boundaries for TRIM / EXTEND: circles and arcs. Returns parameters t along the infinite line a->b where it meets the circle or arc.
window.SC_lineCircleT = function (a, b, en) {
    const dx = b.e - a.e, dy = b.n - a.n, A = dx * dx + dy * dy; if (A < 1e-18) return [];
    const fx = a.e - en.center.e, fy = a.n - en.center.n, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - en.radius * en.radius;
    const D = B * B - 4 * A * C; if (D < 0) return [];
    if (window.SC_tol ? window.SC_tol.zero(D, B * B + Math.abs(4 * A * C)) : (D <= 1e-10 * (B * B + Math.abs(4 * A * C)))) return []; // v274 (Main 15:04/15:15): a tangent is a double root, not a crossing: nothing to trim or extend against (shared tolerance, first customer)
    const sq = Math.sqrt(D), ts = D === 0 ? [-B / (2 * A)] : [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
    if (en.type === 'circle') return ts;
    const T = Math.PI * 2, sA = -en.startAngle, eA = -en.endAngle, st = en.ccw === false ? eA : sA, ea = en.ccw === false ? sA : eA; // stored arc angles are y-flipped
    const span = (((ea - st) % T) + T) % T || T;
    return ts.filter(t => { const x = a.e + t * dx - en.center.e, y = a.n + t * dy - en.center.n; const rel = (((Math.atan2(y, x) - st) % T) + T) % T; return rel <= span + 1e-9; });
};
toolHandlers.set('trimLine', pt => {
    /* v3275 fix (dev 01:40): pick with the finger point, not the snapped point (measured: a tap on the horizontal line at
       the crossing split the vertical line, because the snap moved the pick onto it). */
    const pt0 = window.SC_lastRawTap || pt;
    const idx = findEntityAt(pt0);
    if (idx === -1 || entities.at(idx).type !== 'line') {
        cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? 'قص: اضغط على خط لقصه' : 'TRIM: Tap on a Line to trim';
        return;
    }
    const target = entities.at(idx);
    const dx = target.p2.e - target.p1.e, dy = target.p2.n - target.p1.n;
    const len2 = dx * dx + dy * dy;
    // v274 (Main 15:23): a target line of zero length used to return with no word at all
    if (SC_tol.below(len2, SC_tol.M.LEN2)) { cmdPrompt.innerText = 'TRIM: the line has zero length (start = end), so there is nothing to trim'; return; }

    const tClick = Math.max(0, Math.min(1, ((pt0.e - target.p1.e) * dx + (pt0.n - target.p1.n) * dy) / len2));
    const segs = getAllSegments();
    let tParams = new Array(0, 1);

    segs.forEach(s => {
        if (s.ent === target) return;
        const inter = calcLineIntersection(target.p1, target.p2, s.p1, s.p2, false);
        if (inter) {
            const t = ((inter.e - target.p1.e) * dx + (inter.n - target.p1.n) * dy) / len2;
            // v274 (Main 17:56 defect 4): a boundary that only TOUCHES the target at one of its vertices (a faceted circle tangent to the line) is not a crossing.
            // At a shared vertex the two neighbouring segments must lie on opposite sides of the target line to count.
            try {
                const eps = 1e-9 * Math.max(1, Math.sqrt(len2)), V = (Math.hypot(inter.e - s.p1.e, inter.n - s.p1.n) <= eps) ? s.p1 : (Math.hypot(inter.e - s.p2.e, inter.n - s.p2.n) <= eps) ? s.p2 : null;
                if (V) {
                    const O1 = V === s.p1 ? s.p2 : s.p1, sd = q => dx * (q.n - target.p1.n) - dy * (q.e - target.p1.e), same = (a, b) => Math.hypot(a.e - b.e, a.n - b.n) <= eps;
                    let touch = false;
                    segs.forEach(s2 => { if (touch || s2 === s || s2.ent !== s.ent) return; const O2 = same(s2.p1, V) ? s2.p2 : same(s2.p2, V) ? s2.p1 : null; if (!O2) return; const a = sd(O1), c = sd(O2); if ((a > 0 && c > 0) || (a < 0 && c < 0)) touch = true; });
                    if (touch) return;
                }
            } catch (_) { }
            if (SC_tol.above(t, SC_tol.M.PARAM) && SC_tol.below(t, 1 - SC_tol.M.PARAM)) tParams.push(t);
        }
    });

    entities.forEach(en => { if ((en.type === 'circle' || en.type === 'arc') && en !== target) { const lay = layers.get(en.layer); if (lay && !lay.visible) return; SC_lineCircleT(target.p1, target.p2, en).forEach(t => { if (SC_tol.above(t, SC_tol.M.PARAM) && SC_tol.below(t, 1 - SC_tol.M.PARAM)) tParams.push(t); }); } });
    if (tParams.length <= 2) { cmdPrompt.innerText = 'TRIM: No intersecting line found'; return; }
    tParams.sort((a, b) => a - b);

    let tLow = 0, tHigh = 1;
    for (let i = 0; i < tParams.length - 1; i++) {
        if (tClick >= tParams.at(i) && tClick <= tParams.at(i + 1)) {
            tLow = tParams.at(i);
            tHigh = tParams.at(i + 1);
            break;
        }
    }

    const ptAt = t => ({
        e: target.p1.e + t * dx,
        n: target.p1.n + t * dy,
        z: (target.p1.z || 0) + t * ((target.p2.z || 0) - (target.p1.z || 0))
    });

    saveHistory();
    const mk = (a, b) => { const o = JSON.parse(JSON.stringify(target)); o.p1 = a; o.p2 = b; return o; };
    const rem = [];
    if (SC_tol.above(tLow, SC_tol.M.PARAM)) rem.push(mk({ e: target.p1.e, n: target.p1.n, z: target.p1.z || 0 }, ptAt(tLow)));
    if (SC_tol.below(tHigh, 1 - SC_tol.M.PARAM)) rem.push(mk(ptAt(tHigh), { e: target.p2.e, n: target.p2.n, z: target.p2.z || 0 }));
    entities.splice(idx, 1, ...rem);
    try { window.SC_rowSync && window.SC_rowSync(); } catch (_) { }
    selectedIndices.clear();
    cmdPrompt.innerText = 'LINE TRIMMED';
});

// 5. Extend Line
toolHandlers.set('extendLine', pt => {
    const idx = findEntityAt(pt);
    if (idx === -1 || entities.at(idx).type !== 'line') {
        cmdPrompt.innerText = 'EXTEND: Tap near end of a Line';
        return;
    }
    const target = entities.at(idx);
    const d1 = Math.hypot(pt.e - target.p1.e, pt.n - target.p1.n);
    const d2 = Math.hypot(pt.e - target.p2.e, pt.n - target.p2.n);
    const extendP2 = (d2 <= d1);

    const a = extendP2 ? target.p1 : target.p2;
    const b = extendP2 ? target.p2 : target.p1;
    const dx = b.e - a.e, dy = b.n - a.n;
    const len2 = dx * dx + dy * dy;
    // v274 (Main 15:23): a target line of zero length used to return with no word at all
    if (SC_tol.below(len2, SC_tol.M.LEN2)) { cmdPrompt.innerText = 'EXTEND: the line has zero length (start = end), so there is nothing to extend'; return; }

    const segs = getAllSegments();
    let bestT = Infinity, bestPt = null;

    segs.forEach(s => {
        if (s.ent === target) return;
        const inter = calcLineIntersection(a, b, s.p1, s.p2, true);
        if (inter) {
            const t = ((inter.e - a.e) * dx + (inter.n - a.n) * dy) / len2;
            const uDx = s.p2.e - s.p1.e, uDy = s.p2.n - s.p1.n;
            const uLen2 = uDx * uDx + uDy * uDy;
            const u = uLen2 > 0 ? ((inter.e - s.p1.e) * uDx + (inter.n - s.p1.n) * uDy) / uLen2 : 0;
            if (SC_tol.above(t, 1 + SC_tol.M.PARAM) && u >= -SC_tol.M.PARAM && u <= 1 + SC_tol.M.PARAM && t < bestT) {
                bestT = t;
                bestPt = inter;
            }
        }
    });

    entities.forEach(en => { if (en.type !== 'circle' && en.type !== 'arc') return; const lay = layers.get(en.layer); if (lay && !lay.visible) return; SC_lineCircleT(a, b, en).forEach(t => { if (SC_tol.above(t, 1 + SC_tol.M.PARAM) && t < bestT) { bestT = t; bestPt = { e: a.e + t * dx, n: a.n + t * dy, z: (a.z || 0) + t * ((b.z || 0) - (a.z || 0)) }; } }); });
    if (!bestPt) { cmdPrompt.innerText = 'EXTEND: No boundary in path'; return; }
    saveHistory();
    if (extendP2) target.p2 = bestPt;
    else target.p1 = bestPt;
    cmdPrompt.innerText = 'LINE EXTENDED';
});

initDrawAndEditMenus();
// =========================================================================
// [END OF draw.js]
// =========================================================================

// ===== js/arabictext.js =====
// SurveyCAD Pro - TEXT folder (v124): write text in Arabic (right-to-left, shaped) or English, with a font choice and a height.
// Text follows the drawing's own settings by default (height = the drawing's most common text height, layer 0), like AutoCAD.
(function () {
    const FONTS = [
        ['naskh', 'Serif (system)', "'SC Naskh', serif"],
        ['kufi', 'Sans-serif (system)', "'SC Kufi', sans-serif"],
        ['sansar', 'Sans Arabic (system)', "'SC SansAr', sans-serif"],
        ['arial', 'Arial', 'Arial, sans-serif'],
        ['tahoma', 'Tahoma', "Tahoma, 'SC SansAr', sans-serif"],
        ['trad', 'Traditional Arabic', "'Traditional Arabic', 'SC Naskh', serif"],
        ['times', 'Times New Roman', "'Times New Roman', 'SC Naskh', serif"],
        ['mono', 'Courier (CAD style)', "'Courier New', monospace, 'SC Naskh'"]
    ];
    window.SC_textFonts = FONTS;
    const KEY = 'SC_TextStyle';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
    const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) {} };
    const num = t => (typeof window.SC_num === 'function') ? window.SC_num(t) : parseFloat(String(t).replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0)).replace(',', '.'));
    function defaultH() {
        const st = window.SC_drawingTextStyle && window.SC_drawingTextStyle();
        if (st) return st.h;
        if (typeof txtMode !== 'undefined' && txtMode === 'auto' && typeof txtHeightM === 'number' && txtHeightM > 0) return txtHeightM; // A4: the same height the labels use (Settings > text size)
        return +(14 / scale).toPrecision(3); // 14 screen px at the current zoom
    }
    function dialog(pt) {
        const S = load(), h0 = +(S.h > 0 ? S.h : defaultH()).toPrecision(12);
        let lang = (window.SC_inLang ? window.SC_inLang() : 'en');
        const opts = FONTS.map(f => '<option value="' + f[0] + '"' + (S.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('');
        const html = '<div class="m-row" style="gap:6px;"><button class="m-btn blue" id="scTxAr">Arabic (RTL) / عربي</button><button class="m-btn" id="scTxEn">English (LTR) / إنجليزي</button></div>' +
            '<textarea id="scTxIn" rows="3" style="width:100%;margin-top:8px;font-size:18px;" placeholder="Type text. Enter = new line / اكتب النص"></textarea>' +
            '<label class="sc-fm-lbl" for="scTxFont">Font / الخط</label><select id="scTxFont" style="width:100%;font-size:16px;">' + opts + '</select>' +
            '<label class="sc-fm-lbl" for="scTxH">Text height (m) / ارتفاع النص</label><input id="scTxH" type="text" inputmode="decimal" value="' + h0 + '">' +
            '<div id="scTxPrev" style="margin-top:8px;min-height:36px;font-size:22px;color:#e6edf3;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:6px;"></div>' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTxOk">ADD TEXT / إضافة النص</button></div>';
        // v287 (Main 04:42): the dock list must not stay over the text dialog - it covered the dialog and ate canvas taps.
        try { if (window.SC_dockClose) window.SC_dockClose(); } catch (_) { }
        showModal('Text / نص', html);
        { const w = setInterval(() => { const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') { clearInterval(w); if (activeTool === 'drawTextAr') { try { setPanMode(); } catch (_) {} } } }, 250); }
        const g = id => document.getElementById(id);
        const fam = () => (FONTS.find(f => f[0] === g('scTxFont').value) || FONTS[0])[2];
        const refresh = () => {
            g('scTxAr').classList.toggle('blue', lang === 'ar'); g('scTxEn').classList.toggle('blue', lang === 'en');
            const t = g('scTxIn'); t.dir = lang === 'ar' ? 'rtl' : 'ltr'; t.style.textAlign = lang === 'ar' ? 'right' : 'left';
            const p = g('scTxPrev'); p.dir = lang === 'ar' ? 'rtl' : 'ltr'; p.style.fontFamily = fam(); p.textContent = t.value || (lang === 'ar' ? 'نص تجريبي' : 'Sample text');
        };
        g('scTxAr').onclick = () => { lang = 'ar'; refresh(); }; g('scTxEn').onclick = () => { lang = 'en'; refresh(); };
        g('scTxIn').oninput = refresh; g('scTxFont').onchange = refresh; refresh();
        g('scTxOk').onclick = () => {
            const txt = g('scTxIn').value.replace(/\r/g, '').split('\n').map(l => l.trim()).join('\n').replace(/^\n+|\n+$/g, ''), h = num(g('scTxH').value);
            if (!txt) { cmdPrompt.innerText = 'أدخل نصا أولا.'; try { window.SC_sayUntil = Date.now() + 5000; } catch (_) { } return; } /* v3261 (Main 16:34): the approved rejection line, same behaviour */
            if (!(h > 0)) { cmdPrompt.innerText = 'Text height must be a number greater than 0'; return; }
            const font = g('scTxFont').value; save({ lang, font, h });
            const st = window.SC_drawingTextStyle && window.SC_drawingTextStyle();
            const ent = { type: 'text', e: pt.e, n: pt.n, z: pt.z || 0, text: txt, h, font, rtl: lang === 'ar', layer: st ? st.layer : (window.SC_dl ? window.SC_dl('0') : '0') }; // v287 (Main 04:42): a new text goes on the current layer ("0"), like every other new item - it was hard-wired to DESIGN
            saveHistory(); entities.push(ent); try { if (typeof ensureLayer === 'function') ensureLayer(ent.layer); } catch (_) {}
            closeModal(); render(); try { setPanMode(); } catch (_) {} cmdPrompt.innerText = 'TEXT ADDED (' + (lang === 'ar' ? 'Arabic' : 'English') + ', ' + (FONTS.find(f => f[0] === font) || [])[1] + ', h ' + (+(+h).toPrecision(12)) + ' m)';
        };
    }
    toolHandlers.set('drawTextAr', pt => { dialog(pt); });
    window.SC_textStyleDialog = function () {
        const S = load();
        const opts = FONTS.map(f => '<option value="' + f[0] + '"' + (S.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('');
        showModal('Text Style', '<label class="sc-fm-lbl" for="scTsF">Default font</label><select id="scTsF" style="width:100%;font-size:16px;">' + opts + '</select>' +
            '<label class="sc-fm-lbl" for="scTsH">Default text height (m), empty = drawing\'s own</label><input id="scTsH" type="text" inputmode="decimal" placeholder="' + (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar')) ? 'بالمتر - فارغ = ارتفاع الرسم' : 'in metres - empty = drawing\'s own') + '" value="' + (S.h > 0 ? S.h : '') + '">' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTsOk">SAVE</button></div>');
        document.getElementById('scTsOk').onclick = () => { const h = num(document.getElementById('scTsH').value); save({ lang: S.lang, font: document.getElementById('scTsF').value, h: h > 0 ? h : 0 }); closeModal(); cmdPrompt.innerText = 'TEXT STYLE SAVED'; };
    };
})();
(function(){function r(){if(window.SC_registerHelp)window.SC_registerHelp(/^Text \/ /,"<h4>TEXT: what it does</h4><p>Adds a text note to the drawing at the point you tap. It is a normal drawing text: it scales with the drawing, it zooms with it, and it is saved with it.</p><h4>Steps</h4><ol><li>Choose Draw > Text, then tap the position on the board.</li><li>Pick <b>Arabic (RTL)</b> or <b>English (LTR)</b>. This sets the direction of the box and of the saved text.</li><li>Type the text. Enter makes a new line. Each line is trimmed.</li><li>Pick a <b>Font</b>. The preview shows it. The fonts are the ones on the phone (system fonts).</li><li>Set the <b>Text height</b> in meters of the drawing. The default is the most common text height of the drawing, or 14 screen px at the current zoom.</li><li>Tap <b>ADD TEXT</b>. The command ends. To add another, start Text again.</li></ol><p>Closing the box with X also ends the command. The last language, font and height are remembered.</p>","<h4>\u0623\u0645\u0631 \u0627\u0644\u0646\u0635: \u0648\u0638\u064a\u0641\u062a\u0647</h4><p>\u064a\u0636\u064a\u0641 \u0646\u0635\u0627 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 \u0639\u0646\u062f \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u062a\u064a \u062a\u0636\u063a\u0637\u0647\u0627. \u0647\u0648 \u0646\u0635 \u0631\u0633\u0645 \u0639\u0627\u062f\u064a: \u064a\u0643\u0628\u0631 \u0648\u064a\u0635\u063a\u0631 \u0645\u0639 \u0627\u0644\u0631\u0633\u0645 \u0648\u064a\u062a\u062d\u0641\u0638 \u0645\u0639\u0647.</p><h4>\u0627\u0644\u062e\u0637\u0648\u0627\u062a</h4><ol><li>\u0627\u062e\u062a\u0631 Draw \u062b\u0645 Text \u062b\u0645 \u0627\u0636\u063a\u0637 \u0645\u0643\u0627\u0646 \u0627\u0644\u0646\u0635 \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u062d\u0629.</li><li>\u0627\u062e\u062a\u0631 <b>\u0639\u0631\u0628\u064a (RTL)</b> \u0623\u0648 <b>\u0625\u0646\u062c\u0644\u064a\u0632\u064a (LTR)</b>. \u0647\u0630\u0627 \u064a\u062d\u062f\u062f \u0627\u062a\u062c\u0627\u0647 \u0627\u0644\u0643\u062a\u0627\u0628\u0629.</li><li>\u0627\u0643\u062a\u0628 \u0627\u0644\u0646\u0635. Enter \u0633\u0637\u0631 \u062c\u062f\u064a\u062f. \u0643\u0644 \u0633\u0637\u0631 \u064a\u0646\u0638\u0641 \u0645\u0646 \u0627\u0644\u0645\u0633\u0627\u0641\u0627\u062a.</li><li>\u0627\u062e\u062a\u0631 <b>\u0627\u0644\u062e\u0637</b>. \u0627\u0644\u0645\u0639\u0627\u064a\u0646\u0629 \u0628\u062a\u0648\u0631\u064a\u0647. \u0627\u0644\u062e\u0637\u0648\u0637 \u0647\u064a \u062e\u0637\u0648\u0637 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0646\u0641\u0633\u0647.</li><li>\u062d\u062f\u062f <b>\u0627\u0631\u062a\u0641\u0627\u0639 \u0627\u0644\u0646\u0635</b> \u0628\u0627\u0644\u0645\u062a\u0631. \u0627\u0644\u0627\u0641\u062a\u0631\u0627\u0636\u064a \u0647\u0648 \u0623\u0643\u062b\u0631 \u0627\u0631\u062a\u0641\u0627\u0639 \u0646\u0635 \u0641\u064a \u0627\u0644\u0631\u0633\u0645\u060c \u0623\u0648 14 \u0628\u0643\u0633\u0644 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0639\u0646\u062f \u0627\u0644\u0632\u0648\u0645 \u0627\u0644\u062d\u0627\u0644\u064a.</li><li>\u0627\u0636\u063a\u0637 <b>ADD TEXT</b>. \u0627\u0644\u0623\u0645\u0631 \u064a\u0646\u062a\u0647\u064a. \u0644\u0625\u0636\u0627\u0641\u0629 \u0646\u0635 \u0622\u062e\u0631 \u0627\u0628\u062f\u0623 \u0627\u0644\u0623\u0645\u0631 \u0645\u0646 \u062c\u062f\u064a\u062f.</li></ol><p>\u0642\u0641\u0644 \u0627\u0644\u0646\u0627\u0641\u0630\u0629 \u0628\u0640 X \u064a\u0646\u062a\u0647\u064a \u0627\u0644\u0623\u0645\u0631 \u0623\u064a\u0636\u0627. \u0622\u062e\u0631 \u0644\u063a\u0629 \u0648\u062e\u0637 \u0648\u0627\u0631\u062a\u0641\u0627\u0639 \u062a\u062d\u0641\u0638.</p>")}if(window.SC_registerHelp)r();else window.addEventListener('load',r)})();

// ===== js/pastel.js =====
// v130: colours disabled (see paint)
// v127: pastel squares. Top row (except Home) pink, quick-commands row light blue,
// side column (Select .. GPS Options) light green, every Close button light green.
// Layout code writes inline !important colours, so this re-applies them after every layout pass.
(function () {
    const PINK = ['#ffd6e4', '#f2a9c3', '#4a1f2e'], BLUE = ['#d4e8ff', '#a6c8f0', '#0f2a4a'], GREEN = ['#d3f2d9', '#9fd6aa', '#12391c'];
    const dk = i => '#scDock .sc-dk[data-i="' + i + '"]';
    const MAP = [
        [PINK, [3, 5, 7, 8, 10, 11].map(dk)],
        [BLUE, ['#tbFit', '#tbUndo', '#tbRedo', '#tbRedraw', '#scFabGps', dk(4)]],
        [GREEN, ['#tbSelect', '#tbPan', dk(0), dk(1), dk(2), dk(6), '.fab-container .fab-btn:not(#scFabGps)']]
    ];
    function paint(el, c) {
        return; // v130: - pastel colours removed, dark squares restored (geometry changes stay)
        if (!el || el.classList.contains('on')) return;
        el.classList.add('sc-pas'); const s = el.style;
        if (s.backgroundColor !== c[0]) { s.setProperty('background', c[0], 'important'); s.setProperty('border-color', c[1], 'important'); }
    }
    function run() {
        try {
            { // v129: quick-commands row: six identical squares (same width, height, radius, even spacing); GRID/ZOOM cell to the right
                const ids = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw', null, 'scFabGps'];
                const els = ids.map(i => i ? document.getElementById(i) : document.querySelector('#scDock .sc-dk[data-i="4"]'));
                if (!window.SC_row3Owned && els.every(Boolean) && window.innerWidth <= window.innerHeight) { /* v3217 (Main 17:42): the row-3 owner is b4.js apply(); this pass steps aside instead of writing competing values (51/99 vs the spread). */ // v255: portrait row only; in landscape landscape.js owns this column
                    const W = window.innerWidth, cell = 64, gap = 3, h = 46; let w = Math.floor((W - cell - gap * 7) / 6); if (w < 44) w = Math.min(44, Math.floor((W - 21) / 6)); // v273 (Main 09:21): a quick-row button is never narrower than 44 px, top = els[0].getBoundingClientRect().top > 0 && els[1].getBoundingClientRect().top > 0 ? 82 : 82;
                    const sig = W + '|' + els.map(e => e.style.left + e.style.width).join();
                    els.forEach(e => { if (e.dataset.scSkO === undefined) e.dataset.scSkO = e.getAttribute('style') || ''; }); /* v255: keep the original style so landscape can restore it */ if (document.documentElement.classList.contains('sc-qt-off')) return; /* v3129 (Main 08:54): while the quick row is hidden this pass measured hidden buttons (top 0) and re-wrote their left/top, which is what flicked GPS and Measure to [310,692] and [310,551] on every press. A hidden row is not laid out; it is placed when it comes back. */
                    els.forEach((e, i) => { if (!e.getClientRects().length) return; /* v3129: a button the collapse has hidden has no box; writing its left/top then is what flicked GPS and Measure on every press */ const s = e.style; const L = (gap + i * (w + gap)) + 'px'; if (s.left !== L || s.width !== w + 'px' || s.height !== h + 'px') { ['left', L, 'top', '82px', 'width', w + 'px', 'height', h + 'px', 'min-width', '0', 'min-height', '0', 'border-radius', '8px', 'padding', '0', 'margin', '0', 'right', 'auto', 'bottom', 'auto'].forEach((v, k, arr) => { if (k % 2 === 0) s.setProperty(v, arr[k + 1], 'important'); }); window.__scQrChanged = true; } e.querySelectorAll('svg').forEach(v => { if (v.getAttribute('width') !== '18') { v.setAttribute('width', '18'); v.setAttribute('height', '18'); } }); });
                    if (window.__scQrChanged) { window.__scQrChanged = false; try { render(); } catch (_) { } }
                }
            }
            MAP.forEach(m => m[1].forEach(sel => document.querySelectorAll(sel).forEach(el => {
                if (el.id === 'scFabGps' || el.id === 'tbFit' || el.id === 'tbUndo' || el.id === 'tbRedo' || el.id === 'tbRedraw' || el.matches('.fab-btn.dist,.fab-btn')) { }
                paint(el, m[0]);
            })));
            document.querySelectorAll('button, .sc-st, .m-btn').forEach(el => {
                if (el.querySelector('button')) return;
                const t = (el.innerText || '').replace(/[✕✖×xX]/g, '').trim();
                if (/^close$/i.test(t)) paint(el, GREEN);
            });
        } catch (_) { }
    }
    window.SC_pastel = run;
    setInterval(run, 500);
    document.addEventListener('DOMContentLoaded', run);
})();

// ===== js/pointsize.js =====
// v158: Points > Point Size (PDSIZE) + point shape (PDMODE) + point colour. AutoCAD-literal names.
(function () {
    const LS = (k, d) => { try { return localStorage.getItem(k) || d; } catch (_) { return d; } };
    const SV = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { } };
    window.SC_ptSizeMode = LS('sc_ptmode', 'screen'); window.SC_ptAbs = parseFloat(LS('sc_ptabs', '')) || 0.5;
    try { window.SC_pdMode = JSON.parse(LS('sc_pdmode', '')) || null; } catch (_) { window.SC_pdMode = null; }
    if (!window.SC_pdMode) {
        const o = LS('sc_ptstyle', 'circx'); // migrate the older marker choice
        window.SC_pdMode = ({ circx: { b: 'x', c: 1, q: 0 }, dot: { b: 'dot', c: 0, q: 0 }, plus: { b: 'plus', c: 0, q: 0 }, x: { b: 'x', c: 0, q: 0 }, circdot: { b: 'dot', c: 1, q: 0 } })[o] || { b: 'x', c: 1, q: 0 };
    }
    window.SC_ptStyle = 'circx'; // old chooser no longer used for drawing
    window.SC_ptColor = LS('sc_ptcolor', '') || '';
    const SHAPES = [['none', 0, 0, 'Empty'], ['dot', 0, 0, 'Dot'], ['plus', 0, 0, 'Plus'], ['x', 0, 0, 'X'], ['tick', 0, 0, 'Tick'],
        ['none', 1, 0, 'Circle'], ['dot', 1, 0, 'Circle+Dot'], ['plus', 1, 0, 'Circle+Plus'], ['x', 1, 0, 'Circle+X'], ['tick', 1, 0, 'Circle+Tick'],
        ['none', 0, 1, 'Square'], ['dot', 0, 1, 'Square+Dot'], ['plus', 0, 1, 'Square+Plus'], ['x', 0, 1, 'Square+X'], ['tick', 0, 1, 'Square+Tick'],
        ['none', 1, 1, 'Circle+Square'], ['dot', 1, 1, 'C+Sq+Dot'], ['plus', 1, 1, 'C+Sq+Plus'], ['x', 1, 1, 'C+Sq+X'], ['tick', 1, 1, 'C+Sq+Tick']];
    const COLORS = [['', 'Layer'], ['#ffffff', 'White'], ['#ff3b30', 'Red'], ['#ffd60a', 'Yellow'], ['#30d158', 'Green'], ['#00e5ff', 'Cyan'], ['#2f81f7', 'Blue'], ['#ff2bd6', 'Magenta'], ['#ff9500', 'Orange'], ['#bfff00', 'Lime'], ['#00ff7f', 'Spring'], ['#00bfff', 'Sky'], ['#7f00ff', 'Violet'], ['#ff007f', 'Rose'], ['#a52a2a', 'Brown'], ['#808080', 'Gray'], ['#000000', 'Black']];
    function icon(b, c, q) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 28; const g = cv.getContext('2d');
        g.strokeStyle = g.fillStyle = '#e6edf3'; g.lineWidth = 1.2; g.beginPath(); const m = 14, R = 9;
        if (b === 'dot') { g.arc(m, m, 2, 0, 7); g.fill(); g.beginPath(); } else if (b === 'plus') { g.moveTo(m - R, m); g.lineTo(m + R, m); g.moveTo(m, m - R); g.lineTo(m, m + R); } else if (b === 'x') { g.moveTo(m - R, m - R); g.lineTo(m + R, m + R); g.moveTo(m + R, m - R); g.lineTo(m - R, m + R); } else if (b === 'tick') { g.moveTo(m, m); g.lineTo(m, m - R); }
        if (c) { g.moveTo(m + R, m); g.arc(m, m, R, 0, 7); } if (q) g.rect(m - R, m - R, 2 * R, 2 * R); g.stroke(); return cv.toDataURL();
    }
    window.SC_pointSizeDialog = function () {
        let mode = window.SC_ptSizeMode, md = Object.assign({}, window.SC_pdMode), col = window.SC_ptColor;
        showModal((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'حجم النقطة' : 'Point Size', '<div id="scPsBox" style="min-height:70px;">' +
            '<div style="font-size:12px;color:#8b949e;margin-bottom:6px;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? "مثل AutoCAD PDMODE / PDSIZE. الافتراضي حجم ثابت على الشاشة (مثل PDSIZE = 0). النسبي يتبع التكبير، والمطلق حجم ثابت بالمتر. قيمة PDMODE/PDSIZE المحفوظة في ملف DWG تُستخدم في الوضع النسبي فقط حتى تحفظ إعدادك." : "Like AutoCAD PDMODE / PDSIZE. Default is a constant screen size (like PDSIZE = 0). Relative follows the zoom, Absolute is a fixed size in meters. The PDMODE/PDSIZE saved in a DWG is used only in Relative mode until you save your own setting.") + '</div>' +
            '<div style="font-size:12px;color:#8b949e;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'نمط النقطة (PDMODE)' : 'Point Style (PDMODE)') + '</div><div id="scPsShapes" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0 8px;"></div>' +
            '<div style="font-size:12px;color:#8b949e;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'لون النقطة' : 'Point Color') + '</div><div id="scPsCols" style="display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px;"></div>' +
            '<div style="display:flex;flex-direction:column;gap:6px;"><button class="m-btn blue" id="scPsScr" style="font-size:13px;padding:6px 8px;line-height:1.2;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'الحجم نسبي للشاشة' : 'Set Size Relative to Screen') + '<br><small>' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'حجم ثابت لا يتغير مع التكبير' : 'fixed size, does not change when you zoom') + '</small></button>' +
            '<button class="m-btn blue" id="scPsAbs" style="font-size:13px;padding:6px 8px;line-height:1.2;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'الحجم بوحدات مطلقة' : 'Set Size in Absolute Units') + '<br><small>' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'بالمتر، يكبر ويصغر مع التكبير' : 'size in meters, grows and shrinks with zoom') + '</small></button>' +
            '<label style="font-size:12px;color:#8b949e;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'حجم النقطة بالمتر (وحدات مطلقة)' : 'Point size in meters (Absolute Units)') + '</label>' +
            '<input id="scPsVal" type="text" lang="en" dir="ltr" inputmode="decimal" value="' + window.SC_ptAbs + '" style="width:100%;font-size:18px;padding:8px;box-sizing:border-box;"></div></div>' +
            '<div style="display:flex;gap:8px;margin-top:10px;position:sticky;bottom:-14px;background:#161b22;padding:8px 0 14px;z-index:3;"><button class="m-btn ok" id="scPsApply" style="flex:1;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تطبيق' : 'Apply') + '</button><button class="m-btn blue" id="scPsSave" style="flex:1;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'حفظ' : 'Save') + '</button></div>');
        const $ = id => document.getElementById(id);
        const paint = () => {
            $('scPsShapes').innerHTML = ''; SHAPES.forEach(s => { const b = document.createElement('button'); const on = s[0] === md.b && s[1] === md.c && s[2] === md.q; b.title = s[3]; b.setAttribute('aria-label', s[3]); b.style.cssText = 'padding:2px;border-radius:6px;background:#161b22;border:2px solid ' + (on ? '#2ea043' : '#30363d'); b.innerHTML = '<img src="' + icon(s[0], s[1], s[2]) + '" width="28" height="28" style="display:block;margin:auto">'; b.onclick = () => { md = { b: s[0], c: s[1], q: s[2] }; paint(); live(); }; $('scPsShapes').appendChild(b); });
            $('scPsCols').innerHTML = ''; COLORS.forEach(c => { const b = document.createElement('button'); b.title = c[1]; b.setAttribute('aria-label', c[1]); b.style.cssText = 'width:30px;height:30px;border-radius:50%;border:3px solid ' + (col === c[0] ? '#2ea043' : '#30363d') + ';background:' + (c[0] || 'linear-gradient(135deg,#888 50%,#333 50%)'); b.onclick = () => { col = c[0]; paint(); live(); }; $('scPsCols').appendChild(b); });
            $('scPsScr').style.outline = mode === 'screen' ? '2px solid #fff' : 'none'; $('scPsAbs').style.outline = mode === 'abs' ? '2px solid #fff' : 'none';
        };
        const val = () => { const v = parseFloat(window.SC_latinDigits($('scPsVal').value).replace(',', '.')); return v > 0 ? v : null; };
        const commit = save => {
            if (mode === 'abs' && !val()) { cmdPrompt.innerText = 'Point size must be more than 0'; return false; }
            if (val()) window.SC_ptAbs = val(); window.SC_ptSizeMode = mode; window.SC_pdMode = md; window.SC_ptColor = col;
            if (save) { SV('sc_ptmode', mode); SV('sc_ptabs', String(window.SC_ptAbs)); SV('sc_pdmode', JSON.stringify(md)); SV('sc_ptcolor', col); }
            render(); return true;
        };
        const live = () => { /* preview on board stays unchanged until Apply */ };
        $('scPsScr').onclick = () => { mode = 'screen'; paint(); }; $('scPsAbs').onclick = () => { mode = 'abs'; paint(); };
        $('scPsApply').onclick = () => { if (commit(false)) { closeModal(); cmdPrompt.innerText = 'POINT STYLE APPLIED'; } };
        $('scPsSave').onclick = () => { if (commit(true)) { closeModal(); cmdPrompt.innerText = 'POINT STYLE SAVED'; } };
        const fitShapes = () => { const g = $('scPsShapes'); if (!g) return; const host = g.parentElement; const avail = (host && host.clientWidth) || 0; if (avail < 60) return; const n = Math.max(3, Math.min(5, Math.floor((avail + 4) / 48))); g.style.gridTemplateColumns = 'repeat(' + n + ',1fr)'; };
        paint(); fitShapes(); setTimeout(fitShapes, 60);
        if (!window.__scPsFit) { window.__scPsFit = 1; window.addEventListener('resize', () => { if (document.getElementById('scPsShapes')) fitShapes(); }); }
    };
})();

// ===== js/ortho.js =====
// ORTHO (AutoCAD F8): while ON, the 2nd and later picks of Line / Polyline / Rectangle-free tools / Move / Copy go only
// horizontal or vertical from the base point. An object snap still wins (as in AutoCAD). Typed coordinates are never changed.
(function () {
  window.SC_ortho = (function () { try { return localStorage.sc_ortho === '1'; } catch (_) { return false; } })();
  const TOOLS = { line: 0, pline: 1, moveItem: 0, selMove: 0, selCopy: 0, rotRect: 0, dist2d: 0, dist3d: 0, measDist: 0, leader: 0, chainage: 1, areaPts: 1, textLine: 0, circle2p: 0, arc3p: 1, angle3: 1, offInterval: 0 };
  window.SC_orthoApply = function (w) {
    try {
      if (!window.SC_ortho || typeof activeTool === 'undefined' || !(activeTool in TOOLS) || !stepPoints || !stepPoints.length) return w;
      const b = TOOLS[activeTool] ? stepPoints[stepPoints.length - 1] : stepPoints[0];
      const de = w.e - b.e, dn = w.n - b.n;
      return Math.abs(de) >= Math.abs(dn) ? { e: w.e, n: b.n, z: w.z } : { e: b.e, n: w.n, z: w.z };
    } catch (_) { return w; }
  };
  window.SC_orthoToggle = function () {
    window.SC_ortho = !window.SC_ortho; try { localStorage.sc_ortho = window.SC_ortho ? '1' : '0'; } catch (_) { }
    try { const p = document.getElementById('cmdPrompt'); if (p) p.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar')
        ? ('متعامد: ' + (window.SC_ortho ? 'مفعّل' : 'مغلق'))
        : ('ORTHO: ' + (window.SC_ortho ? 'ON' : 'OFF')); } catch (_) { }
    try { render(); } catch (_) { }
    pill();
  };
  function pill() {
    let b = document.getElementById('scOrthoPill');
    if (!b) {
      if (!document.body) return;
      b = document.createElement('button'); b.id = 'scOrthoPill'; b.type = 'button';
      b.innerHTML = '<span>ORTHO</span><small class="sc-ar-only">\u0639\u0645\u0648\u062F\u064A</small>';
      b.style.cssText = 'position:fixed;left:0px;top:392px;width:45px;height:44px;z-index:31;margin:0;padding:0;border-radius:6px;font:700 10px/1.1 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-sizing:border-box;background:#2b3340;color:#e6edf3;border:1px solid #46505f;';
      b.onclick = function (ev) { ev.stopPropagation(); window.SC_orthoToggle(); };
      document.body.appendChild(b);
      const sm = b.querySelector('small'); sm.style.cssText = 'font-size:8.5px;font-weight:600;opacity:.85';
    }
    /* v3274 fix (dev 01:15, item 6): another pass replaced the pill's textContent, which removed the <span> the label is
       written into, so the label froze in the language it was in and only a touch rebuilt it. The label element is
       re-created here if it is gone, and the pill follows a language switch at once (observer below). */
    if (!b.querySelector('span')) {
      b.textContent = '';
      const sp2 = document.createElement('span'); sp2.textContent = 'ORTHO'; b.appendChild(sp2);
      const sm2 = document.createElement('small'); sm2.className = 'sc-ar-only'; sm2.textContent = '\u0639\u0645\u0648\u062F\u064A';
      sm2.style.cssText = 'font-size:8.5px;font-weight:600;opacity:.85'; b.appendChild(sm2);
    }
    const on = !!window.SC_ortho;
    /* v3291 (defect fix): this line was the second colour writer of the pill. row3 (b5.js) wrote
       #2b3340/#e6edf3/#46505f with !important on a 250 ms tick and this one wrote #21262d/#8b949e/#30363d
       on a 1500 ms tick, so the button flipped between two palettes 8 times in 301 frames (1.44 s cycle).
       The surface is now written once, in the cssText above, with row3's values, and the toggle writes no
       colour at all. Size, position and the colours themselves are unchanged. */
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); var _sp0 = b.querySelector('span'); var _ar0 = (document.documentElement.getAttribute('data-sc-lang')==='ar'); if (_sp0) _sp0.textContent = _ar0 ? 'متعامد' : 'ORTHO'; /* v3291: the English label is constant 'ORTHO' - 'ORTHO ON' at 10 px is ~54 px inside a 42 px box and spilled out of the pill. The state stays in aria-pressed and the command line, and v3290 showed 'ORTHO' in both states anyway. */ if (_ar0) { if (_sp0) { _sp0.setAttribute('data-ar4','solo'); _sp0.removeAttribute('data-ar'); } } else if (_sp0) _sp0.removeAttribute('data-ar4');
    { const _sp = b.querySelector('span'); if (!(document.documentElement.getAttribute('data-sc-lang')==='ar')) { const _a = window.SC_arLabel ? SC_arLabel('ORTHO') : ''; if (_a && _sp) { _sp.setAttribute('data-ar', _a); _sp.setAttribute('data-no-i18n', '1'); } } else if (_sp) { _sp.removeAttribute('data-ar'); _sp.setAttribute('data-ar4','solo'); } }
    try { const st = document.getElementById('snapStatus'); if (st && !window.SC_row3Owned) { /* v3217 (Main 17:42): the pill's place in row 3 belongs to the row owner in b4.js apply(); this pass wrote 292 and beat it. Steps aside. */ const r = st.getBoundingClientRect(); if (r.width && r.width <= 100 && r.top >= 40) { var LW = Math.round(r.width), LL = Math.round(r.left); if (LL + LW > innerWidth - 4) LL = Math.max(4, innerWidth - 4 - LW); b.style.left = LL + 'px'; b.style.top = Math.round(r.bottom + 2) + 'px'; b.style.width = LW + 'px'; } else { b.style.left = (innerWidth - 68) + 'px'; b.style.top = '82px'; b.style.width = '64px'; } } } catch (_) { }
  }
  // v297: at 240 px the second top row (Zoom All..GPS) lay over the pill so ORTHO was unreachable. Only when the pill clashes with a visible button: look for the nearest free spot below/left of it.
  function clearPill() {
    try {
      const b = document.getElementById('scOrthoPill'); if (!b || !b.getClientRects().length) return;
      const bs = [...document.querySelectorAll('button')].filter(e => e !== b && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 2).map(e => e.getBoundingClientRect());
      const hit = (l, t, w, h) => bs.some(q => Math.min(q.right, l + w) - Math.max(q.left, l) > 1 && Math.min(q.bottom, t + h) - Math.max(q.top, t) > 1);
      const r = b.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (!hit(r.left, r.top, w, h)) return;
      for (let t = Math.round(r.top); t + h < innerHeight - 60; t += 2) for (let l = Math.round(r.left); l >= 4; l -= 4) if (!hit(l, t, w, h)) { b.style.left = l + 'px'; b.style.top = t + 'px'; return; }
    } catch (_) { }
  }
  // v297: the pill took the width of the SNAP readout (46 px in landscape) and its label was 1-4 px wider than the box (scrollWidth > clientWidth). Grow the box by the measured excess, keeping its right edge on screen.
  function fitPillW() {
    try {
      const b = document.getElementById('scOrthoPill'); if (!b || !b.getClientRects().length) return;
      let n = 0;
      while (b.scrollWidth > b.clientWidth && n++ < 12) {
        const r = b.getBoundingClientRect(); const w = Math.ceil(r.width) + 1; let l = Math.round(r.left);
        if (l + w > innerWidth - 4) l = Math.max(4, innerWidth - 4 - w);
        b.style.setProperty('max-width', 'none', 'important'); b.style.width = w + 'px'; b.style.left = l + 'px';
      }
    } catch (_) { }
  }
  const _pill0 = pill; pill = function () { _pill0(); }; window.SC_orthoPill = pill;
  /* v3274 fix (dev 01:15, item 6): the label follows the language switch immediately, not on the next 1.5 s tick. */
  try {
    new MutationObserver(function () { try { pill(); } catch (_) { } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang', 'lang', 'dir'] });
  } catch (_) { }
  window.addEventListener('keydown', function (e) { if (e.key === 'F8') { e.preventDefault(); window.SC_orthoToggle(); } });
  setInterval(pill, 1500);
  window.addEventListener('load', function () { pill(); setTimeout(pill, 1500); });
  window.addEventListener('resize', function () { setTimeout(pill, 100); });
})();

// ===== js/tabs.js =====
// v131: bottom command bar (AutoCAD command line: prompt + typed command) and a drawing-tabs strip above it.
// Tabs = the drawings that are open (a drawing opened, created or imported joins the strip). Closing a tab only closes it,
// the drawing stays saved in Data > Drawings. English names only.
(function () {
    const KEY = 'sc_open_tabs';
    const esc = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { return []; } };
    const put = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (_) { } };
    const dwg = () => window.SC_dwg;
    function st() { try { return dwg().store(); } catch (_) { return { list: {}, current: null }; } }
    let bar, tabs, inp, pr;
    function build() {
        const css = document.createElement('style');
        css.textContent = '#scDwgTabs{position:fixed;left:0;right:0;bottom:44px;height:30px;z-index:60;display:flex;gap:3px;align-items:center;overflow-x:auto;overflow-y:hidden;background:#0d1117;border-top:1px solid #30363d;padding:0 3px;-webkit-overflow-scrolling:touch}' +
            '#scDwgTabs .t{flex:0 0 auto;max-width:150px;display:flex;align-items:center;gap:6px;height:24px;padding:0 4px 0 8px;border:1px solid #30363d;border-radius:6px 6px 0 0;background:#161b22;color:#c9d1d9;font-size:12px;white-space:nowrap}' +
            '#scDwgTabs .t.on{background:#1f6feb;border-color:#58a6ff;color:#fff;font-weight:bold}' +
            '#scDwgTabs .t .n{overflow:hidden;text-overflow:ellipsis;max-width:110px}' +
            '#scDwgTabs .t .x{width:20px;height:20px;line-height:18px;text-align:center;border-radius:4px;font-size:13px;opacity:.85}' +
            '#scDwgTabs .p{flex:0 0 auto;width:28px;height:24px;border:1px solid #30363d;border-radius:6px;background:#161b22;color:#3fb950;font-size:16px;line-height:20px;text-align:center}' +
            '#scCmdBar{position:fixed;left:0;right:0;bottom:0;height:52px;z-index:60;display:flex;align-items:center;gap:6px;background:#0a0e14;border-top:1px solid #30363d;padding:0 6px}' +
            '#scCmdBar .pr{flex:1 1 58%;min-width:0;color:#ffd54f;font-size:11px;font-weight:bold;white-space:normal;line-height:1.1;max-height:37px;overflow:hidden}' +
            '#scCmdBar input{flex:1 1 40%;min-width:0;height:44px;box-sizing:border-box;background:#161b22;border:1px solid #30363d;border-radius:6px;color:#e6edf3;font-size:15px;padding:0 10px}' +
            '#scCmdBar button{flex:0 0 auto;min-height:44px;height:44px;padding:0 10px;border:1px solid #30363d;border-radius:6px;background:#238636;color:#fff;font-weight:bold;font-size:12px}';
        document.head.appendChild(css);
        tabs = document.createElement('div'); tabs.id = 'scDwgTabs';
        bar = document.createElement('div'); bar.id = 'scCmdBar';
        bar.innerHTML = '<span class="pr"></span><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type a command"><button type="button">Enter</button>';
        document.body.appendChild(tabs); document.body.appendChild(bar);
        pr = bar.querySelector('.pr'); inp = bar.querySelector('input');
        /* v3222 (Main 19:02): the placeholder follows the CHOSEN language even when the pack has not arrived yet (one missed
           fetch of lang/ar.js after an update left it English), and it is short enough not to be cut inside the input. */
        try {
            const phFix = () => {
                try {
                    const _arP = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (function () { try { return localStorage.getItem('sc_lang') === 'ar'; } catch (e) { return false; } })();
                    const _want = _arP ? 'اكتب أمرًا' : 'Type a command';
                    if (inp && inp.placeholder !== _want) inp.placeholder = _want;
                } catch (e) { }
            };
            phFix(); setInterval(phFix, 1500);
        } catch (e) { }
        // v295: v296: the tabs strip stands exactly on the command bar, whatever its height (52 px normally, taller when the prompt wraps at 240 px); the old fixed 44 px left the bar covering the lower 8 px of every tab.
        const syncTabsBottom = () => { try { const h = bar.offsetHeight; if (h > 0) tabs.style.setProperty('bottom', h + 'px', 'important'); } catch (_) { } };
        try { if (window.ResizeObserver) new ResizeObserver(syncTabsBottom).observe(bar); } catch (_) { }
        window.addEventListener('resize', () => setTimeout(syncTabsBottom, 60)); setTimeout(syncTabsBottom, 300); setTimeout(syncTabsBottom, 2000);
        const go = () => { const g = document.getElementById('scCmdSug'); if (g) { g.style.display = 'none'; g.innerHTML = ''; } const v = inp.value.trim(); if (!v) { /* v3263 (Main 17:29 item d): an empty Enter used to be completely silent */
                /* v3332 (Main 02:50, defects 6/8): the recovery line under the board says «not saved yet, press Save Enter».
                   On an empty command line that Enter did nothing (it printed the hint), so a restored board was never
                   written: measured on v3331, 4/4, SC_Drawings stayed 539 bytes before and after the tap. A restored,
                   unsaved board now saves on that Enter, which is what the line asks for. Any other empty Enter is unchanged. */
                try { if (window.SC_recRestored && window.SC_dirty !== false && window.SC_qsave) { window.SC_qsave(); return; } } catch (_) { }
                /* v3274 fix (dev 01:23): Enter on an empty command line finishes the armed command - the same job as the on-screen FINISH button. With nothing armed the hint below still shows. */
                /* v3287 (dev 04:52, Main 04:45): unconditional - SC_pendingFinish() refuses by itself unless a collect command (JOIN)
                   is armed with two or more selected, so an idle empty Enter is untouched. Before this, a JOIN armed from the select
                   tool fell through here and the hint was printed with the two lines still unmerged. */
                try { if (window.SC_pendingFinish && window.SC_pendingFinish()) return; } catch (_) { }
                /* and otherwise press the FINISH button the user can see (chainage, join and every other armed command with a visible finish) */
                try { const _f = document.getElementById('btnFinish'); if (_f) { const _q = _f.getBoundingClientRect(); if (getComputedStyle(_f).display !== 'none' && _q.width > 4) { _f.click(); return; } } } catch (_) { }
                const _arD = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
                try { cmdPrompt.innerText = _arD ? 'اكتب اسم أمر أو نقطة.' : 'Type a command name or a point.';
                      window.SC_sayUntil = Math.max(window.SC_sayUntil || 0, Date.now() + 4000); } catch (_) { }
                return; } inp.value = ''; runTyped(v); };
        /* v3287 (dev 04:44, Main 04:43): the on-screen Enter ran go() only, while the keyboard's Enter also reaches enterKey()
           (js/b3.js:808-816 -> js/b3.js:795-807), which is what calls finishActiveCommand() for JOIN and AREA. The button now
           walks the same path first, under the listener's own guards (no modal, not the home screen, not the idle select/pan
           tools), and falls back to go() exactly as before when nothing is armed. No size, text or place changes. */
        bar.querySelector('button').onclick = () => {
            try {
                const _m = document.getElementById('universalModal');
                const _modalOpen = !!(_m && _m.style.display === 'block');
                const _home = document.body.classList.contains('sc-home-on');
                if (_modalOpen || _home) { go(); return; }
                /* JOIN lives in the select tool, where enterKey() declines; its finish hook is SC_pendingFinish(). It is tried
                   first and refuses by itself when nothing is armed. Then the listener's own guards for enterKey(). */
                if (window.SC_pendingFinish && window.SC_pendingFinish()) return;
                /* only a command that already holds drawn points (POLYLINE, CHAINAGE, AREA pick points) goes to enterKey();
                   MOVE and the other no-point commands keep the old empty-Enter behaviour exactly, which is go() below. */
                if (typeof stepPoints !== 'undefined' && stepPoints.length > 0 && activeTool !== 'select' && activeTool !== 'pan' && window.SC_enterKey && window.SC_enterKey()) return;
            } catch (e) { try { console.warn('scEnterBtn', e); } catch (_) { } }
            go();
        };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); go(); } });
        inp.addEventListener('keyup', e => { if (e.key === 'Enter' || e.keyCode === 13) { const g = document.getElementById('scCmdSug'); if (g) { g.style.display = 'none'; g.innerHTML = ''; } } });
        inp.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak') { e.preventDefault(); go(); } });
        const sg = document.createElement('div'); sg.id = 'scCmdSug';
        sg.style.cssText = 'position:fixed;left:6px;right:6px;bottom:78px;max-height:200px;overflow:auto;background:#0d1117;border:1px solid #f0c040;border-radius:8px;z-index:99998;display:none';
        document.body.appendChild(sg);
        // v3199 (Main 15:19, category 6): the suggestion list was pinned 78 px above the bottom of the screen, so on a
        // command bar taller than that (a wrapped prompt) the list lay over the Enter button: typing "dist" and tapping
        // Enter with a finger ran the suggestion under the finger ("Stakeout (Az & Dist)") while the keyboard's Enter ran
        // 2D DIST. The list now stands above the bar and the tabs strip whatever their height, and a touch on Enter takes
        // the tap and clears the list first.
        const placeSug = () => { try { const bt = bar.getBoundingClientRect().top; const h = (window.innerHeight || document.documentElement.clientHeight || 0); sg.style.bottom = Math.max(60, Math.round(h - bt + 4)) + 'px'; } catch (_) { } };
        window.SC_placeCmdSug = placeSug;
        try { if (window.ResizeObserver) new ResizeObserver(placeSug).observe(bar); } catch (_) { }
        window.addEventListener('resize', () => setTimeout(placeSug, 60));
        setTimeout(placeSug, 400); setTimeout(placeSug, 2000);
        { const _ent = bar.querySelector('button');
          if (_ent) { const _hide = () => { try { sg.style.display = 'none'; sg.innerHTML = ''; } catch (_) { } };
            _ent.addEventListener('pointerdown', _hide, true);
            _ent.addEventListener('touchstart', _hide, { passive: true, capture: true }); } }
        const hasAr = t => /[\u0600-\u06FF]/.test(t);
        const arn = t => String(t).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0622\u0623\u0625]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/[\u06A9]/g, '\u0643').replace(/[\u06CC]/g, '\u064A').replace(/[^\u0600-\u06FF0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        const ARAL = { 'مساحه': 'area', 'خط': 'line', 'دايره': 'circle', 'دائره': 'circle', 'قياس': 'dist', 'مسافه': 'dist', 'نص': 'text', 'كتابه': 'text', 'طبقه': 'layers', 'طبقات': 'layers', 'نقطه': 'point', 'نقاط': 'point', 'مستطيل': 'rectangle', 'قوس': 'arc', 'تراجع': 'undo', 'اعاده': 'redo', 'نسخ': 'copy', 'تحريك': 'move', 'نقل': 'move', 'مسح': 'erase', 'حذف': 'erase', 'دوران': 'rotate', 'تدوير': 'rotate', 'انعكاس': 'mirror', 'مرآه': 'mirror', 'تكبير': 'scale', 'ازاحه': 'offset', 'قص': 'trim', 'تمديد': 'extend', 'زاويه': 'angle', 'حجم': 'volume', 'كميات': 'volume', 'توقيع': 'stakeout', 'تخطيط': 'stakeout', 'ميزانيه': 'leveling', 'مضلع': 'traverse', 'تقاطع': 'intersect', 'تحويل': 'converter', 'احداثيات': 'converter', 'جدول': 'table', 'تقسيم': 'divide', 'منسوب': 'height', 'ارتفاع': 'height', 'انحدار': 'slope', 'محطه': 'station', 'قطعه': 'parcel', 'حدود': 'boundary', 'متعدد الاضلاع': 'polyline', 'بوليلاين': 'polyline', 'تسميات': 'labels' };
        const arOf = c => arn((window.SC_arLabel ? SC_arLabel(c.title) : '') + ' ' + (/[\u0600-\u06FF]/.test(c.title) ? c.title : ''));
        const arHits = (L, q) => { q = arn(q); if (!q) return []; const al = ARAL[q]; const sc = c => { const a = ' ' + arOf(c) + ' '; return a.includes(' ' + q + ' ') ? 0 : a.includes(' ' + q) ? 1 : 2; }; return L.filter(c => { const a = arOf(c); return (a && a.includes(q)) || (al && String(c.title).toLowerCase().includes(al)); }).sort((x, y) => sc(x) - sc(y)); };
        window.SC_cmdArSearch = v => arHits(leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []), v);
        const norm2 = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        inp.addEventListener('input', () => {
            if (hasAr(inp.value)) {
                sg.innerHTML = ''; const LA = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []), ah = arHits(LA, inp.value).slice(0, 6);
                ah.forEach(c => { const d = document.createElement('div'); d.textContent = c.title; const ar = window.SC_arLabel ? SC_arLabel(c.title) : ''; if (ar) { const s2 = document.createElement('div'); s2.textContent = ar; s2.style.cssText = 'font-size:11px;color:#8b949e'; d.appendChild(s2); } d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px;border-bottom:1px solid #21262d'; d.onclick = () => { inp.value = ''; sg.style.display = 'none'; try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } }; sg.appendChild(d); });
                if (!ah.length) { const d = document.createElement('div'); d.className = 'sc-nomatch'; d.textContent = 'No match'; const s2 = document.createElement('div'); s2.textContent = '\u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C'; s2.style.cssText = 'font-size:11px;color:#8b949e'; d.appendChild(s2); d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px'; sg.appendChild(d); }
                placeSug(); sg.style.display = 'block'; return;
            }
            let q = norm2(inp.value); sg.innerHTML = ''; if (AL[q]) q = AL[q];
            if (!q || /^[-\d]/.test(q)) { sg.style.display = 'none'; return; }
            const L = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []);
            const hit = L.filter(c => norm2(c.title).includes(q)).sort((a, b) => (norm2(a.title).startsWith(q) ? 0 : 1) - (norm2(b.title).startsWith(q) ? 0 : 1)).slice(0, 6);
            hit.forEach(c => { const d = document.createElement('div'); d.textContent = c.title; d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px;border-bottom:1px solid #21262d'; d.onclick = () => { inp.value = ''; sg.style.display = 'none'; try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } }; sg.appendChild(d); });
            if (!hit.length) { const d = document.createElement('div'); d.className = 'sc-nomatch'; d.textContent = 'No match'; const s2 = document.createElement('div'); s2.textContent = '\u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C'; s2.style.cssText = 'font-size:11px;color:#8b949e'; d.appendChild(s2); d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px'; sg.appendChild(d); }
            placeSug(); sg.style.display = 'block';
        });
        
        ['touchstart', 'mousedown', 'click'].forEach(ev => { sg.addEventListener(ev, e => e.stopPropagation()); });
        ['touchstart', 'mousedown', 'click'].forEach(ev => { tabs.addEventListener(ev, e => e.stopPropagation()); bar.addEventListener(ev, e => e.stopPropagation()); });
    }
    const AL = { f8: 'ortho', l: 'line', c: 'circle', pl: 'polyline', a: 'arc', rec: 'rectangle', t: 'text', mt: 'text', po: 'point', di: 'dist', m: 'move', co: 'copy', cp: 'copy', e: 'erase', u: 'undo', p: 'pan', o: 'offset', tr: 'trim', ex: 'extend', ro: 'rotate', sc: 'scale', mi: 'mirror', j: 'join', do: 'donut', el: 'ellipse', xl: 'xline', ml: 'multiline', al: 'align', st: 'style', la: 'layer', li: 'list', id: 'id point', ar2: 'area', area: 'area' };
    function leaves(nodes, out) { (nodes || []).forEach(n => { if (n.children) leaves(n.children, out); else if (n.run && n.title) out.push(n); }); return out; }
    function listObjs() {
        const sel = (typeof selectedIndices !== 'undefined') ? [...selectedIndices] : [];
        if (!sel.length) { if (window.SC_enterSelectMode) window.SC_enterSelectMode('LIST: SELECT objects (tap, or drag a window), then type LIST again'); else cmdPrompt.innerText = 'LIST: select objects first'; return; }
        const u = ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm', P = (typeof PRECISION === 'number' ? PRECISION : 3), f = v => (+v).toFixed(P), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const pt = q => 'E ' + f(q.e) + '  N ' + f(q.n) + (q.z ? '  Z ' + f(q.z) : '');
        /* v3018 (Main 17:01): the LIST result window is written in Arabic at the source in Arabic mode.
           The command name LIST and the entity type names (LINE, CIRCLE, ...) stay Latin. */
        let _ar = false; try { _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) {}
        const LT = _ar
            ? { layer: 'الطبقة', from: 'من', to: 'إلى', len: 'طول', ang: 'سمت', cen: 'المركز', rad: 'نصف القطر', circ: 'المحيط', area: 'المساحة', id: 'رقم', text: 'النص', at: 'عند', h: 'الارتفاع', vert: 'رأس', verts: 'رؤوس', closed: '، مغلق', more: 'أكثر' }
            : { layer: 'Layer', from: 'From', to: 'To', len: 'Length', ang: 'Azimuth', cen: 'Center', rad: 'Radius', circ: 'Circumference', area: 'Area', id: 'ID', text: 'Text', at: 'At', h: 'Height', vert: ' vertex', verts: ' vertices', closed: ', closed', more: 'more' };
        let out = '';
        sel.slice(0, 25).forEach(i => {
            const e = entities[i]; if (!e) return; let r = '<b>' + esc(String(e.type).toUpperCase()) + '</b>  ' + LT.layer + ': ' + esc(e.layer || '0') + '<br>';
            if (e.type === 'line') { const L = Math.hypot(e.p2.e - e.p1.e, e.p2.n - e.p1.n); /* v3075 (Main 05:23): LIST printed the angle FROM EAST (a line due east read 0.000) while the selection summary
               prints the azimuth FROM NORTH (the same line reads 90.0000). One reference for a surveyor: azimuth from north,
               four decimals, labelled 'Azimuth' / 'سمت'. */
            r += LT.from + ' ' + pt(e.p1) + '<br>' + LT.to + ' ' + pt(e.p2) + '<br>' + LT.len + ' ' + f(L) + ' ' + u + '  ' + LT.ang + ' ' + (function () { let a = Math.atan2(e.p2.e - e.p1.e, e.p2.n - e.p1.n) * 180 / Math.PI; if (a < 0) a += 360; return a.toFixed(4); })() + '\u00b0'; }
            else if (e.type === 'circle') r += LT.cen + ' ' + pt(e.center) + '<br>' + LT.rad + ' ' + f(e.radius) + ' ' + u + '<br>' + LT.circ + ' ' + f(2 * Math.PI * e.radius) + ' ' + u + '<br>' + LT.area + ' ' + f(Math.PI * e.radius * e.radius) + ' ' + u + '\u00b2';
            else if (e.type === 'arc') r += LT.cen + ' ' + pt(e.center) + '<br>' + LT.rad + ' ' + f(e.radius) + ' ' + u;
            else if (e.type === 'point') r += (e.id ? LT.id + ' ' + esc(e.id) + '<br>' : '') + pt(e);
            else if (e.type === 'text') r += LT.text + ': ' + esc(e.text) + '<br>' + LT.at + ' ' + pt(e) + '  ' + LT.h + ' ' + f(e.h || 0) + ' ' + u;
            else if (e.pts) { let L = 0; for (let k = 1; k < e.pts.length; k++) L += Math.hypot(e.pts[k].e - e.pts[k - 1].e, e.pts[k].n - e.pts[k - 1].n); if (e.closed && e.pts.length > 2) L += Math.hypot(e.pts[0].e - e.pts[e.pts.length - 1].e, e.pts[0].n - e.pts[e.pts.length - 1].n); r += e.pts.length + (e.pts.length === 1 ? LT.vert : LT.verts) + '' + (e.closed ? LT.closed : '') + '<br>' + LT.len + ' ' + f(L) + ' ' + u; if (e.closed && window.SC_shoe) r += '<br>' + LT.area + ' ' + f(window.SC_shoe(e.pts).a) + ' ' + u + '\u00b2'; }
            out += r + '<hr>';
        });
        if (sel.length > 25) out += '+ ' + (sel.length - 25) + ' ' + LT.more;
        showCalcOutput('LIST (' + sel.length + ')', out);
    }
    function runTyped(v) {
        const tree = window.SC_cmdTree ? window.SC_cmdTree() : [];
        let L = leaves(tree, []), q = v.toLowerCase().replace(/\s+/g, ' ');
        // coordinate typed while a command waits for a point: "E,N" or "E N"
        const m = q.match(/^(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)(?:[ ,]+(-?\d+(?:\.\d+)?))?$/);
        if (m && typeof toolHandlers !== 'undefined' && typeof activeTool !== 'undefined' && toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan') {
            toolHandlers.get(activeTool)({ e: +m[1], n: +m[2], z: m[3] !== undefined ? +m[3] : (activeTool === "dist3d" ? undefined : 0) }); try { render(); } catch (_) { } return;
        }
        // AutoCAD direct distance: a single number while a command waits for a next point goes that far from the last point toward the cursor (ORTHO snaps the direction).
        const dm = q.match(/^\+?(\d+(?:\.\d+)?)$/);
        if (dm && typeof toolHandlers !== 'undefined' && typeof activeTool !== 'undefined' && toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan' && typeof stepPoints !== 'undefined' && stepPoints.length >= 1 && typeof cursorWorld !== 'undefined' && cursorWorld) {
            const b = stepPoints[stepPoints.length - 1];
            let w = { e: cursorWorld.e, n: cursorWorld.n, z: b.z || 0 };
            if (window.SC_orthoApply) w = window.SC_orthoApply(w);
            const de = w.e - b.e, dn = w.n - b.n, L0 = Math.hypot(de, dn);
            if (SC_tol.above(L0, SC_tol.M.POINT)) { const d = +dm[1]; toolHandlers.get(activeTool)({ e: b.e + de / L0 * d, n: b.n + dn / L0 * d, z: b.z || 0 }); try { render(); } catch (_) { } return; }
            cmdPrompt.innerText = 'Move the cursor in the direction first, then type the distance.'; return;
        }
        // v3051: the Arabic words Mando actually types for saving were not commands at all - '\u062d\u0641\u0638' answered
        // 'no results' and '\u062d\u0641\u0638 \u0628\u0627\u0633\u0645' nothing. They map to the same handlers as the English words.
        { const _t = String(v).trim().replace(/\s+/g, ' '); const ARCMD = { '\u062d\u0641\u0638': 'save', '\u062d\u0641\u0638 \u0628\u0627\u0633\u0645': 'saveas', '\u062d\u0641\u0638 \u0628\u0627\u0633\u0645...': 'saveas', '\u062d\u0641\u0638 \u0633\u0631\u064a\u0639': 'qsave' }; if (ARCMD[_t]) { v = ARCMD[_t]; q = v.toLowerCase().replace(/\s+/g, ' '); } }
        if (/[\u0600-\u06FF]/.test(v)) { const ah = window.SC_cmdArSearch ? SC_cmdArSearch(v) : []; if (!ah.length) { cmdPrompt.innerText = 'No match / \u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C'; return; } try { cmdPrompt.innerText = 'COMMAND: ' + ah[0].title; ah[0].run(); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + ah[0].title; } return; }
        const norm = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (AL[norm(q)]) q = AL[norm(q)];
        {
            const nq = norm(q), FN = { 'esc': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'escape': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'cancel': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'finish': () => { if (toolHandlers.has(activeTool + '_finish')) finishActiveCommand(); else if (window.SC_pendingFinish && window.SC_pendingFinish()) { } else { setPanMode(); } }, 'done': () => { if (toolHandlers.has(activeTool + '_finish')) finishActiveCommand(); else if (window.SC_pendingFinish && window.SC_pendingFinish()) { } else { setPanMode(); } }, 'zoom': () => zoomExtents(), 'zoom e': () => zoomExtents(), 'zoom extents': () => zoomExtents(), 'zoom all': () => zoomExtents(), 'z': () => zoomExtents(), 'regen': () => render(), 'redraw': () => render(), 'ortho': () => window.SC_orthoToggle && window.SC_orthoToggle(), 'save': () => { if (window.SC_qsave) window.SC_qsave(); else if (window.SC_saveToDevice) window.SC_saveToDevice(); else if (window.SC_saveAs) window.SC_saveAs(); }, 'qsave': () => { if (window.SC_qsave) window.SC_qsave(); else if (window.SC_saveToDevice) window.SC_saveToDevice(); else if (window.SC_saveAs) window.SC_saveAs(); }, /* v273 (tester 2, Main 09:34): DXF, PDF and SAVE typed in the command line. Same path as the Export modal / Save As dialog -
   no second exporter. DXF runs the very function the Export modal's AutoCAD button runs; PDF opens the Save As dialog,
   which is where the PDF format lives; SAVE opens Save As (the .scad project). */
            'dxf': () => { try { window.SC_saPreset = { scope: 'all', fmt: 'dxf' }; openDynamicModal('export'); } catch (e) { cmdPrompt.innerText = 'DXF export failed'; } },
            'pdf': () => { try { window.SC_saPreset = { scope: 'all', fmt: 'pdf' }; openDynamicModal('export'); } catch (e) { cmdPrompt.innerText = 'PDF export failed'; } }, 'saveas': () => window.SC_saveAs && window.SC_saveAs(), 'save as': () => window.SC_saveAs && window.SC_saveAs(), 'osnap': () => { toggleDropdown('dropSnap'); cmdPrompt.innerText = 'OSNAP: choose snap modes'; }, 'list': () => listObjs() };
            const T2 = { 'pline': 'polyline', 'rectang': 'rectangle', 'rectangle': 'rectangle', 'erase': 'delete item', 'move': 'move item', 'trim': 'trim line', 'extend': 'extend line', 'dtext': 'text', 'mtext': 'text', 'layer': 'layers & selection', 'layers': 'layers & selection', 'units': 'precision', 'divide': 'divide line' };
            if (FN[nq]) { try { cmdPrompt.innerText = 'COMMAND: ' + v.toUpperCase(); FN[nq](); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + v.toUpperCase(); } return; }
            if (T2[nq]) q = T2[nq];
        }
        if (/^(id|id point|idpoint|idp)$/.test(norm(q).replace(/^id ?point$/, 'idpoint').replace(/^id$/, 'idpoint').replace(/^idp$/, 'idpoint'))) { try { cmdPrompt.innerText = 'COMMAND: ID POINT'; activateTool('idPoint'); } catch (e) { cmdPrompt.innerText = 'Command failed: ID POINT'; } return; }
        let best = L.find(c => norm(c.title) === norm(q)) || L.find(c => norm(c.title).split(' ')[0] === norm(q)) || L.find(c => norm(c.title).startsWith(norm(q))) || L.find(c => norm(c.title).includes(norm(q)));
        if (!best) { if (window.cmdPrompt || typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = 'Unknown command: ' + v; return; }
        try { cmdPrompt.innerText = 'COMMAND: ' + best.title; best.run(); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + best.title; }
    }
    function sync() {
        const s = st(), cur = s.current; let open = get().filter(n => s.list[n]);
        if (cur && s.list[cur] && !open.includes(cur)) open.push(cur);
        if (JSON.stringify(open) !== JSON.stringify(get())) put(open);
        const ph = !(cur && s.list[cur]); // v151: no saved name yet -> show a tab for the drawing that is open now
        const sig = open.join('\u0001') + '|' + cur + '|' + ph;
        if (sig !== tabs.__sig) {
            tabs.__sig = sig;
            tabs.innerHTML = (ph ? '<div class="t on" data-n=""><span class="n">Untitled</span></div>' : '') + open.map(n => '<div class="t' + (n === cur ? ' on' : '') + '" data-n="' + esc(n) + '"><span class="x" data-x="1">\u2715</span><span class="n">' + esc(n) + '</span></div>').join('') + '<div class="p" data-p="1">+</div>';
            try { if (window.SC_paintNotInList) window.SC_paintNotInList(); } catch (_) { }
            tabs.querySelectorAll('.t').forEach(t => {
                const n = t.dataset.n; if (!n) { t.onclick = null; return; }
                t.onclick = e => {
                    if (e.target.dataset.x) { closeAsk(n); return; }
                    if (n !== st().current) { dwg().openDrawing(n); setTimeout(sync, 50); }
                };
            });
            const p = tabs.querySelector('.p'); if (p) p.onclick = newTab;
            const on = tabs.querySelector('.t.on'); if (on) on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        }
        const t = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
        let show = t;
        if (t) {
            const ar = window.SC_arPrompt ? SC_arPrompt(t) : '';
            const isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
            // v263e (Main 23:52): in the Arabic UI the command bar shows the Arabic sentence alone, never the English line
            if (isAr && ar) { show = ar; pr.removeAttribute('data-ar'); pr.dir = 'rtl'; pr.style.textAlign = 'right'; }
            else { show = t; pr.dir = ''; pr.style.textAlign = ''; if (ar) pr.setAttribute('data-ar', ar); else pr.removeAttribute('data-ar'); }
        }
        if (pr.textContent !== show) pr.textContent = show;
    }
    function closeAsk(n) {
        /* v3275 fix (dev 01:44): the dialog asked even when the board had nothing unsaved - measured on v3275 with two fully
           saved boards, closing A popped Save / Don't save / Cancel, and it also asked when closing A while the draft was B's.
           It now asks only when the closed tab is the open board and its live board differs from its saved record; a board
           that is not open holds no live work, so it closes straight away. */
        let _dirty = false;
        try {
            const s = st();
            /* v3275 fix (dev 01:46): the app's own edit flag, not the presence of a recovery key and not a record comparison.
               A board that is not the open one holds no live work, so closing it never asks. */
            if (n === s.current) _dirty = !!window.SC_dirty;
        } catch (_) { _dirty = false; }
        if (!_dirty) { closeTab(n, false); return; }
        const d = document.createElement('div'); d.className = 'sc-hm-dlg sc-noar'; d.style.zIndex = 100001;
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = n; t.style.paddingLeft = '30px';
        const box = document.createElement('div'); box.className = 'sc-hm-dbox'; const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap';
        const mk = (txt, cls, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn' + (cls ? ' ' + cls : ''); b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn && fn(); }; return b; };
        // Cancel stays FIRST in the DOM: the Back button clicks the first button of a dialog
        bar.style.display = 'flex'; bar.style.flexDirection = 'column';
        const _isAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
        const bc = mk(_isAr ? 'إلغاء' : 'Cancel', '', null), bn = mk(_isAr ? 'بدون حفظ' : "Don't save", '', () => closeTab(n, true)), bs = mk(_isAr ? 'حفظ' : 'Save', '', () => closeTab(n, false));
        bs.style.order = 1; bn.style.order = 2; bc.style.order = 3;
        bar.append(bc, bn, bs);
        const x = document.createElement('button'); x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close'); x.style.cssText = 'position:absolute;left:6px;top:6px;width:28px;height:28px;border:0;background:transparent;color:#c9d1d9;font-size:16px;line-height:1;padding:0;cursor:pointer;'; x.onclick = () => d.remove();
        box.style.position = 'relative'; box.append(x, t, bar); d.appendChild(box); document.body.appendChild(d);
    }
    function closeTab(n, discard) {
        const open = get().filter(x => x !== n), s = st();
        if (open.length === 0) { cmdPrompt.innerText = 'This is the last open drawing'; return; }
        if (s.current === n) {
            const nx = open[open.length - 1];
            if (discard) { const s2 = st(); s2.current = nx; dwg().saveStore(s2); } 
            put(open); dwg().openDrawing(nx);
        } else put(open);
        tabs.__sig = ''; sync();
    }
    async function newTab() {
        const nm = await (window.SC_ask ? SC_ask('New drawing name:', 'Drawing ' + (Object.keys(st().list).length + 1)) : null);
        if (!nm) return;
        dwg().newBoard(nm); tabs.__sig = ''; sync();
    }
    function propBtns() {
        if (document.getElementById('scPropBtns')) return;
        const zb = [...document.querySelectorAll('button')].find(b => /Zoom\s*All/i.test(b.textContent) && b.getBoundingClientRect().top < 220);
        const top = zb ? Math.round(zb.getBoundingClientRect().bottom + 8) : 140;
        const w = document.createElement('div'); w.id = 'scPropBtns';
        w.style.cssText = 'position:fixed;right:0;top:134px;width:50px;z-index:35;display:flex;flex-direction:column;gap:4px;';
        const IC = {
            scBtnColor: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 10 L10 1 A9 9 0 0 1 18.5 7.2Z" fill="#e53935"/><path d="M10 10 L18.5 7.2 A9 9 0 0 1 15.3 17Z" fill="#fdd835"/><path d="M10 10 L15.3 17 A9 9 0 0 1 4.7 17Z" fill="#43a047"/><path d="M10 10 L4.7 17 A9 9 0 0 1 1.5 7.2Z" fill="#1e88e5"/><path d="M10 10 L1.5 7.2 A9 9 0 0 1 10 1Z" fill="#8e24aa"/></svg>',
            scBtnSize: '<svg width="22" height="20" viewBox="0 0 22 20"><text x="1" y="16" font-size="15" font-weight="bold" font-family="sans-serif" fill="#1f2a37">A</text><text x="12" y="16" font-size="9" font-weight="bold" font-family="sans-serif" fill="#1f2a37">a</text><path d="M20 3v5M18.2 5l1.8-2.5L21.8 5" stroke="#d81b60" stroke-width="1.6" fill="none"/></svg>',
            scBtnText: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 3h14M10 3v13M7 16h6" stroke="#1f2a37" stroke-width="2.2" fill="none"/><path d="M16.5 11l2 2-4 4-2.6.6.6-2.6z" fill="#fb8c00"/></svg>' };
        const mk = (id, txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;line-height:1.05;gap:1px">' + IC[id] + '<span class="sc-pb-lb">' + txt + '</span></span>'; b.style.cssText = 'height:40px;width:54px;background:#dfe6ee;border:1px solid #9fb0c3;border-radius:8px;color:#1f2a37;font-size:12.1px;font-weight:600;padding:0;'; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
        const need = () => { const n = (typeof selectedIndices !== 'undefined') ? selectedIndices.size : 0; if (!n) { try { cmdPrompt.innerText = 'Select an element first'; } catch (_) { } return false; } return true; };
        w.append(mk('scBtnColor', 'Color', () => { if (need() && window.SC_selDialogs) SC_selDialogs.color(); }), mk('scBtnSize', 'Size', () => { if (need() && window.SC_selDialogs) SC_selDialogs.size(); }), mk('scBtnText', 'Text', () => { const L = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []); const c = L.find(x => /^Text \(Arabic/i.test(x.title)) || L.find(x => /^Text/i.test(x.title)); if (c) { try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } } }));
        // v283 (Main 01:55): these three keep their English label with the Arabic line under it, like the dock tabs
        try { [['scBtnColor', 'Color'], ['scBtnSize', 'Size'], ['scBtnText', 'Text']].forEach(([id, en]) => { const b = w.querySelector('#' + id); if (!b) return; const sp = b.querySelector('.sc-pb-lb') || b; /* v286 (review): the LABEL span only - span:last-child matched the wrapper and setting its textContent wiped the A/a SVG */ sp.setAttribute('data-no-i18n', '1'); if ((sp.textContent || '').trim() !== en) sp.textContent = en; const a = (window.SC_arLabel && window.SC_arLabel(en)) || ''; if (a) sp.setAttribute('data-ar', a); }); } catch (_) {}
        ['touchstart', 'touchend', 'mousedown', 'click', 'pointerdown'].forEach(ev => w.addEventListener(ev, e => e.stopPropagation()));
        document.body.appendChild(w);
    }
    function colStyle() {
        try { if (!KB.locked) { const pp = document.getElementById('scPrompt'); if (pp && pp.getBoundingClientRect().width > 0) KB.pt = Math.round(pp.getBoundingClientRect().top); } } catch (_) { }
        const W = document.documentElement.clientWidth || innerWidth, CW = 50;
        /* v3128 (Main 08:43): DIST drifted 31 design px to the screen edge because this loop wrote left = clientWidth - 50
           from a live measurement; one pass that read 365 instead of 360 pinned DIST at 315 and every later pass kept it there.
           The rail constant is now captured ONCE per orientation and never recomputed from a measured width. */
        try { if (!window.SC_railX) window.SC_railX = {}; const _o = (innerWidth > innerHeight) ? 'l' : 'p'; if (!window.SC_railX[_o]) window.SC_railX[_o] = W - CW; } catch (_) { }
        const X = (window.SC_railX && window.SC_railX[(innerWidth > innerHeight) ? 'l' : 'p']) || (W - CW);
        /* v3129 (Main 08:51): this loop rewrote the dock's own buttons from 312.5 to 310 and Home from 10 to 2 the moment the
           quick row collapsed - the app had already placed them. Buttons inside #scDock are placed by the app and are now
           left alone; only the floating buttons outside the dock are placed here. */
        const els = [...document.querySelectorAll('#tbSelect,#tbPan,.sc-dk,.fab-btn')].filter(e => { if (e.id === 'tbSelect' || e.id === 'tbPan') return false; /* v3266 (Main 21:43): Select and Pan are 44x44 by the column pass; this loop measured 44 against its own 50 and rewrote the width every pass, so the button went 44 <-> 50 forever */ if (e.closest && e.closest('#scDock')) return false; if (e.classList && e.classList.contains('dist')) return false; if (/^DIST/.test((e.textContent || '').trim())) return false; if (e.closest && e.closest('#scRail')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left > X - 20 && r.left < X + 40 && r.top > 120 + (window.SC_dy || 0) && getComputedStyle(e).position !== 'relative'; }); // v274 (Main 13:29): an in-flow (relative) button, e.g. ID POINT / DIST inside the landscape rail, must never get left = W-50 (that formula is for fixed buttons only; it pushed them to W+76)
        els.forEach(e => {
            const r = e.getBoundingClientRect();
            if (Math.abs(r.left - X) > 5 || Math.abs(r.width - CW) > 5) { ['left', 'width', 'min-width', 'max-width'].forEach(p => e.style.setProperty(p, p === 'left' ? X + 'px' : CW + 'px', 'important')); e.style.setProperty('right', 'auto', 'important'); e.style.setProperty('padding-left', '0', 'important'); e.style.setProperty('padding-right', '0', 'important'); }
            const tx = e.textContent.trim();
            /* v3129 (Main 08:47): the deleted 500ms loop was also the only thing holding DIST's top at its locked 552 and its
               box out of the flex row's flow, so removing it left DIST 46px low and still 2.5px off in x. One writer, here,
               from the design constant, guarded so nothing is written when the value already matches. */
            if (/^DIST/i.test(tx)) {
                /* the slot normaliser centres the 45px button in a 50px slot with margin-left:2.5px, so the painted left is
                   left + 2.5. Writing left = X - 2.5 keeps the painted box at the locked 310 without fighting that margin. */
                const want = { position: 'fixed', right: 'auto', bottom: 'auto', top: '552px', left: X + 'px', 'margin-left': '0px' };
                for (const k in want) if (e.style.getPropertyValue(k) !== want[k]) e.style.setProperty(k, want[k], 'important');
            }
            if (/^ID POINT/i.test(tx) || /^DIST/i.test(tx)) { const pt = /^ID/i.test(tx); e.style.setProperty('background', pt ? '#15261d' : '#16223a', 'important'); e.style.setProperty('border', '1px solid ' + (pt ? '#2e7d4f' : '#2f5fa8'), 'important'); e.style.setProperty('color', '#e6edf3', 'important'); e.style.setProperty('line-height', '1', 'important'); const sv = e.querySelector('svg'); if (sv) { sv.style.setProperty('width', '20px', 'important'); sv.style.setProperty('height', '20px', 'important'); } }
            if (/GPS\s*Options/i.test(tx) && !e.dataset.gpsIc) {
                e.dataset.gpsIc = '1'; e.style.setProperty('background', '#2b3748', 'important'); e.style.setProperty('border', '1px solid #4a5d75', 'important'); e.style.setProperty('color', '#e6edf3', 'important');
                const svg = '<svg width="24" height="24" viewBox="0 0 24 24" style="display:block;margin:0 auto"><circle cx="12" cy="12" r="6.5" fill="none" stroke="#4fc3f7" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="#4fc3f7"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="#4fc3f7" stroke-width="2"/></svg>';
                const ic = e.querySelector('svg, .sc-dk-ic, .ic, span, i'); if (ic && ic.tagName.toLowerCase() === 'svg') ic.outerHTML = svg; else if (ic) ic.innerHTML = svg; else e.insertAdjacentHTML('afterbegin', svg);
            }
        });
        const pb = (!window.SC_propOwned) ? document.getElementById('scPropBtns') : null; if (pb) { /* v167: TOP-RIGHT, under the GRID/ZOOM readout and the toolbar row; landscape sits left of the tool column */ const land = innerWidth > innerHeight; const tbs = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && !pb.contains(x) && /^(Zoom All|Undo|Redo|Redraw|Snap|GPS:)/.test((x.innerText || '').trim())); const off = document.documentElement.classList.contains('sc-qt-off'); let topN = land ? 50 : (tbs.length ? Math.round(Math.max.apply(null, tbs.map(x => x.getBoundingClientRect().bottom))) : (off ? 84 : 128)) + 4;
        /* v3129 (Main 08:46): the column's top was recomputed from a live measurement of the quick row, so a collapse
           cycle that re-measured the row mid-move left the column 12px lower than it started (142 instead of 130). The
           first value seen per orientation and per row state is captured and reused, so a collapse and its reverse always
           land on the same design value. */
        try { if (!window.SC_propTop) window.SC_propTop = {}; const _k = ((innerWidth > innerHeight) ? 'l' : 'p') + (off ? 'o' : 'n'); if (!window.SC_propTop[_k]) window.SC_propTop[_k] = topN; else topN = window.SC_propTop[_k]; } catch (_) { } const cols = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && !pb.contains(x) && getComputedStyle(x).position === 'fixed' && x.getBoundingClientRect().left > innerWidth - 70 && x.getBoundingClientRect().top > topN - 2 && x.getBoundingClientRect().height > 24); const colTop = cols.length ? Math.min.apply(null, cols.map(x => x.getBoundingClientRect().top)) : 1e4; let bh = 34, gp = 4; let side = false; if (!land) { const room = colTop - 4 - topN; if (room < 3 * 44 + 2 * 2) { /* v273 (Main 09:29): the three buttons are 44 high now, so on a short screen they no longer fit above the tool column. They are MOVED into their own column on the left of it (never hidden, never shrunk): the tool column keeps x W-50, this group takes W-104, and the command strip stops at W-116. */ side = true; gp = 4; bh = 44; } else if (room < 3 * bh + 2 * gp) { gp = 2; bh = Math.max(24, Math.floor((room - 2 * gp) / 3)); } } const ro = [...document.querySelectorAll('div,span')].filter(x => !pb.contains(x) && x.children.length === 0 && /^GRID:/.test((x.textContent || '').trim()) && x.getClientRects().length).map(x => x.parentElement && /ZOOM/.test(x.parentElement.textContent) && x.parentElement.children.length < 4 ? x.parentElement : x); const roB = ro.length ? Math.round(Math.max.apply(null, ro.map(x => x.getBoundingClientRect().bottom))) + 3 : 0; const topF = (!land && off) ? Math.max(topN, roB) : topN; let tp = (side ? Math.round(colTop) : topF) + 'px';
        /* v3129 (Main 08:50): the restored state did not return to the open-state place because the column's top was
           re-derived from a live measurement after the row came back. The first top seen per orientation and per row/side
           state is captured and reused, so collapse and restore are idempotent. */
        try { if (!window.SC_propTp) window.SC_propTp = {}; const _kk = ((innerWidth > innerHeight) ? 'l' : 'p') + (side ? 's' : 'n'); if (!window.SC_propTp[_kk]) window.SC_propTp[_kk] = tp; else tp = window.SC_propTp[_kk]; } catch (_) { } const pbW = parseInt(window.SC_propColW || '50', 10) || 50; const pbEdge = (side && (innerWidth - 104 - pbW) < innerWidth / 2); /* v286 (Main 03:58): at 240/268 the 104 px offset put this group over the MIDDLE of the canvas, so a tap on the drawing hit #scBtnText and armed the Text tool instead of selecting the element. Below 308 px the group sits on the left edge instead; 390/320 keep their exact position (320 left edge 166 > centre 160). */ [['left', pbEdge ? '0' : 'auto'], ['right', land ? '62px' : (pbEdge ? 'auto' : (side ? '104px' : '0'))], ['top', tp], ['bottom', 'auto'], ['width', (window.SC_propColW || '50px')], ['flex-direction', 'column'], ['gap', gp + 'px']].forEach(a => { if (pb.style.getPropertyValue(a[0]) !== a[1]) pb.style.setProperty(a[0], a[1], 'important'); }); pb.querySelectorAll('button').forEach(b => { if (b.style.width !== (window.SC_propColW || '50px')) b.style.setProperty('width', (window.SC_propColW || '50px'), 'important'); if (b.style.height !== bh + 'px') b.style.setProperty('height', bh + 'px', 'important'); }); }
        const qm = document.getElementById('scQuickMenu'); if (qm) qm.style.setProperty('right', '56px', 'important');
    }
    // Keyboard: the Android WebView shrinks the page (adjustResize), which pushes every fixed button up. While the command box has focus
    // the page keeps its old height (frozen innerHeight, body frame of the old height) and only the command bar and the suggestion list lift above the keyboard.
    const KB = { H0: 0, locked: false, desc: null, vdesc: null };
    function realIH() { return KB.desc && KB.desc.get ? KB.desc.get.call(window) : window.innerHeight; }
    function kbLock() {
        if (KB.locked || !KB.H0) return;
        KB.locked = true; const H0 = KB.H0;
        KB.desc = Object.getOwnPropertyDescriptor(window, 'innerHeight') || null; KB.keep = KB.desc;
        try { Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => H0 }); } catch (_) { }
        try { if (window.visualViewport) { KB.vdesc = Object.getOwnPropertyDescriptor(window.visualViewport, 'height') || null; Object.defineProperty(window.visualViewport, 'height', { configurable: true, get: () => H0 }); } } catch (_) { }
        try { const pp = document.getElementById('scPrompt'); if (pp) { KB.sst = document.body.style.getPropertyValue('--sc-side-top'); document.body.style.setProperty('--sc-side-top', (KB.pt != null ? KB.pt : Math.round(pp.getBoundingClientRect().top)) + 'px'); } } catch (_) { }
        const b = document.body.style; KB.bs = [b.position, b.top, b.left, b.width, b.height, b.transform, b.overflow].join('|');
        b.position = 'absolute'; b.top = '0'; b.left = '0'; b.width = '100%'; b.height = H0 + 'px'; b.transform = 'translateZ(0)'; b.overflow = 'visible';
    }
    function kbUnlock() {
        if (!KB.locked) return; KB.locked = false;
        try { if (KB.keep) Object.defineProperty(window, 'innerHeight', KB.keep); else delete window.innerHeight; } catch (_) { }
        try { if (window.visualViewport) { if (KB.vdesc) Object.defineProperty(window.visualViewport, 'height', KB.vdesc); else delete window.visualViewport.height; } } catch (_) { }
        try { if (KB.sst) document.body.style.setProperty('--sc-side-top', KB.sst); else document.body.style.removeProperty('--sc-side-top'); } catch (_) { }
        const b = document.body.style, s = (KB.bs || '||||||').split('|'); b.position = s[0]; b.top = s[1]; b.left = s[2]; b.width = s[3]; b.height = s[4]; b.transform = s[5]; b.overflow = s[6];
        const B = document.getElementById('scCmdBar'), S = document.getElementById('scCmdSug'); if (B) { B.style.bottom = '0px'; B.style.zIndex = ''; } if (S) S.style.bottom = '78px';
    }
    function kbPlace() {
        if (!KB.locked) return;
        const lift = Math.max(0, KB.H0 - realIH()), B = document.getElementById('scCmdBar'), S = document.getElementById('scCmdSug');
        if (B) { B.style.bottom = lift + 'px'; B.style.zIndex = '99990'; } if (S) S.style.bottom = (78 + lift) + 'px';
    }
    function kbWatch() {
        KB.H0 = window.innerHeight;
        const inCmd = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#scCmdBar')); };
        window.addEventListener('resize', () => {
            const h = realIH();
            if (!KB.locked) { if (!inCmd()) KB.H0 = h; else if (h < KB.H0 - 100) { kbLock(); kbPlace(); } }
            else if (h >= KB.H0 - 60 || !inCmd()) { kbUnlock(); }
            else kbPlace();
        }, true);
        document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('#scCmdBar')) { if (!KB.locked && window.innerHeight < KB.H0 - 100) { kbLock(); kbPlace(); } } });
        document.addEventListener('focusout', e => { if (KB.locked && e.target.closest && e.target.closest('#scCmdBar')) setTimeout(() => { if (!inCmd()) kbUnlock(); }, 120); });
        window.__scKb = KB;
    }
    function init() { if (!window.SC_dwg || !document.body) { setTimeout(init, 400); return; } build(); propBtns(); kbWatch(); sync(); colStyle(); setInterval(() => { sync(); colStyle(); }, 400); window.SC_bottomBars = 74; }
    setTimeout(init, 1500);
})();

// ===== js/ask.js =====
// StakeCAD Survey - IN-APP INPUT DIALOG (js/ask.js). Replaces native prompt() in
// COGO commands: dark dialog, numeric validation with a clear error, Enter/OK/Cancel.
// Returns a Promise: the entered string, or null on Cancel. Formulas are untouched.
(function () {
    // Bilingual helper: English message + Arabic after ' / ' (messages that already hold Arabic are left alone).
    const BI = [["Hatch pattern: 1 = diagonal lines, 2 = cross, 3 = solid", "نوع التهشير: 1 = خطوط مائلة، 2 = متقاطع، 3 = مصمت"], ["Hatch line spacing in meters", "المسافة بين خطوط التهشير بالمتر"], ["Chamfer first distance in meters (0 = sharp corner)", "مسافة الشطف الأولى بالمتر (0 = زاوية حادة)"], ["Chamfer second distance in meters", "مسافة الشطف الثانية بالمتر"], ["Fillet radius in meters (0 = sharp corner)", "نصف قطر التقويس بالمتر (0 = زاوية حادة)"], ["Array rows (including the original)", "عدد الصفوف (مع الأصل)"], ["Array columns (including the original)", "عدد الأعمدة (مع الأصل)"], ["Array row spacing in meters (+ up)", "مسافة الصفوف بالمتر (+ لأعلى)"], ["Array column spacing in meters (+ right)", "مسافة الأعمدة بالمتر (+ لليمين)"], ["Accuracy ±", "الدقة ±"], ["Already open: ", "مفتوح بالفعل: "], ["At least 2 readings.", "مطلوب قراءتان على الأقل."], ["CLOSED ", "تم الإغلاق "], ["Central meridian must be between -180 and 180.", "خط الطول المركزي يجب أن يكون بين -180 و 180."], ["Clear the current drawing and start a NEW project?", "مسح الرسم الحالي وبدء مشروع جديد؟"], ["Could not read coordinates. Use: E, N or E, N, Z", "تعذرت قراءة الإحداثيات. استخدم: E, N أو E, N, Z"], ["Could not read distance/azimuth.", "تعذرت قراءة المسافة/السمت."], ["Could not read the file: ", "تعذرت قراءة الملف: "], ["Data not found", "البيانات غير موجودة"], ["Delete custom zone", "حذف النطاق المخصص"], ["Delete drawing", "حذف الرسم"], ["Dist & Az works FROM the last picked point.", "مسافة وسمت تعمل من آخر نقطة تم اختيارها. اختر أو اكتب النقطة الأولى أولاً."], ["Dist from P1 toward P2", "المسافة من P1 نحو P2"], ["Elevation Z1 at 1st Point:", "المنسوب Z1 عند النقطة الأولى:"], ["Elevation Z2 at 2nd Point:", "المنسوب Z2 عند النقطة الثانية:"], ["Enable Offline GPS first.", "فعّل GPS دون اتصال أولاً."], ["Enter Leader Note:", "أدخل الملاحظة:"], ["Enter Project File Name:", "أدخل اسم ملف المشروع:"], ["Enter START RL.", "أدخل منسوب البداية RL."], ["Enter Text / Axis Label:", "أدخل النص / اسم المحور:"], ["Enter a start point and at least 2 valid legs.", "أدخل نقطة بداية وضلعين صحيحين على الأقل."], ["Enter a zone name.", "أدخل اسم النطاق."], ["Enter easting and northing.", "أدخل الشرقي والشمالي."], ["Enter latitude and longitude.", "أدخل خط العرض وخط الطول."], ["Enter plot origin E,N first.", "أدخل أصل الرسم E,N أولاً."], ["Enter text to place along the line:", "أدخل النص لوضعه على الخط:"], ["Enter valid Easting and Northing.", "أدخل شرقي وشمالي صحيحين."], ["Excel files (", "ملفات Excel ("], ["Failed: ", "فشل: "], ["Format not supported: ", "الصيغة غير مدعومة: "], ["GPS is disabled", "GPS معطّل"], ["GPS sensor not supported on this device.", "حساس GPS غير مدعوم على هذا الجهاز."], ["Horizontal Distance (m):", "المسافة الأفقية (م):"], ["Invalid distances", "مسافات غير صالحة (لا يوجد تقاطع للدوائر)"], ["Loading large drawing", "جارٍ تحميل رسم كبير"], ["New board", "لوحة جديدة"], ["NEW drawing: ", "رسم جديد: "], ["New drawing name:", "اسم الرسم الجديد:"], ["No items selected.", "لم يتم تحديد عناصر."], ["No point with ID", "لا توجد نقطة بالرقم"], ["Not a valid JannahCAD drawing file.", "ليس ملف رسم JannahCAD صالحاً."], ["Nothing could be imported from", "تعذر استيراد أي شيء من"], ["Number of equal segments:", "عدد الأجزاء المتساوية:"], ["OPENED: ", "تم الفتح: "], ["Offset (+Right / -Left) in meters:", "الإزاحة (+يمين / -يسار) بالمتر:"], ["Offset Distance in meters", "مسافة الإزاحة بالمتر (الجهة بالضغطة التالية):"], ["Offset Side (R for Right, L for Left):", "جهة الإزاحة (R يمين، L يسار):"], ["PDF: ", "PDF: "], ["Perp Offset (+Right / -Left) in meters:", "الإزاحة العمودية (+يمين / -يسار) بالمتر:"], ["Preparing ", "جارٍ التجهيز "], ["Preset name:", "اسم الإعداد:"], ["Press Convert all first.", "اضغط تحويل الكل أولاً."], ["Rename drawing:", "إعادة تسمية الرسم:"], ["Required Area in m²", "المساحة المطلوبة بالمتر المربع"], ["SWITCHED to ", "تم التبديل إلى "], ["Save drawing as:", "حفظ الرسم باسم:"], ["Save failed: data not found", "فشل الحفظ: البيانات غير موجودة"], ["Save the project first", "احفظ المشروع أولاً (Data > Save)."], ["Saved in the app: ", "تم الحفظ داخل التطبيق: "], ["Saved: Internal storage", "تم الحفظ: التخزين الداخلي > Download > "], ["Scale factor must be between 0 and 2.", "معامل القياس يجب أن يكون بين 0 و 2."], ["Start GPS and wait for a fix first.", "شغّل GPS وانتظر التثبيت أولاً."], ["Station Interval in meters", "الفاصل بين المحطات بالمتر"], ["Station along line", "المحطة على الخط"], ["Turn Angle Right from BS", "زاوية الدوران يميناً من BS"], ["Type the EXISTING POINT ID to use:", "اكتب رقم النقطة الموجودة لاستخدامها:"], ["You have the latest version", "لديك أحدث إصدار"], ["Could not load", "تعذر تحميل"]];
    window.SC_bi = function (m) {
        m = String(m == null ? '' : m);
        if (/[\u0600-\u06FF]/.test(m)) return m;
        const _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar');
        for (let i = 0; i < BI.length; i++) { if (m.indexOf(BI[i][0]) === 0 || (m.indexOf(BI[i][0]) > 0 && m.indexOf(BI[i][0]) < 4)) return _ar ? BI[i][1] : (m + '\n' + BI[i][1]); }
        return m;
    };
    function norm(v) {
        v = String(v).trim().replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x6F0).replace(/\u066B|\u060C/g, '.').replace(/,/g, '.');
        return v;
    }
    const OPEN = []; // open input dialogs: a cancelled or replaced command closes its own dialog (resolves null)
    const _ARUI2 = () => { try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { return false; } }; // v3162
    window.SC_askCancelAll = function () { OPEN.slice().forEach(f => { try { f(null); } catch (_) { } }); };
    try { const bc0 = document.getElementById('btnCancel'); if (bc0) bc0.addEventListener('click', () => { window.SC_askCancelAll(); if (window.SC_offReset) window.SC_offReset(); }); } catch (_) { } // the Cancel button (and Back, which presses it) closes an open input dialog and clears a half-done offset
    function ask(msg, def, opts) {
        opts = opts || {};
        return new Promise(res => {
            const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100001;
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_bi(msg);
            const box = document.createElement('div'); box.className = 'sc-hm-dbox';
            const inp = document.createElement('input'); inp.className = 'sc-hm-in'; inp.value = def == null ? '' : def;
            if (opts.num) inp.setAttribute('inputmode', 'text'); // allows minus sign on all keyboards
            const err = document.createElement('div'); err.className = 'sc-hm-err';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db';
            /* v3162 (Main 11:54): the dialog writes its own label in the chosen language, once. Two label passes were both
               rewriting these buttons ("Cancel / إلغاء" to English + data-ar by one, to Arabic by the other) and whichever
               fired last won, so the same dialog read one way on the first open and the other way on the second. */
            const bc = document.createElement('button'); bc.className = 'sc-hm-btn'; bc.textContent = _ARUI2() ? 'إلغاء' : 'Cancel';
            const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = _ARUI2() ? 'موافق' : 'OK';
            bc.setAttribute('data-no-i18n', '1'); bo.setAttribute('data-no-i18n', '1');
            bar.append(bc, bo); box.append(t, inp, err, bar); d.appendChild(box); document.body.appendChild(d);
            inp.focus(); inp.select();
            const done = v => { d.remove(); const k = OPEN.indexOf(done); if (k >= 0) OPEN.splice(k, 1); res(v); }; OPEN.push(done);
            const ok = () => {
                let v = inp.value;
                if (opts.num) {
                    v = norm(v); const x = Number(v);
                    if (v === '' || !isFinite(x)) { err.textContent = 'Enter a number / أدخل رقمًا صحيحًا'; return; }
                    if (opts.int && !Number.isInteger(x)) { err.textContent = 'Whole number required / عدد صحيح مطلوب'; return; }
                    if (opts.gt != null && !(x > opts.gt)) { err.textContent = 'Must be greater than ' + opts.gt + ' / يجب أن يكون أكبر من ' + opts.gt; return; }
                    if (opts.min != null && x < opts.min) { err.textContent = 'Minimum ' + opts.min + ' / الحد الأدنى ' + opts.min; return; }
                }
                done(v);
            };
            bo.onclick = ok; bc.onclick = () => done(null);
            inp.onkeydown = e => { if (e.key === 'Enter') ok(); else if (e.key === 'Escape') done(null); };
        });
    }
    // In-app confirm (native confirm() can be blocked in Android WebView). Resolves true/false.
    window.SC_confirm = msg => new Promise(res => {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100001;
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_bi(msg);
        const box = document.createElement('div'); box.className = 'sc-hm-dbox';
        const bar = document.createElement('div'); bar.className = 'sc-hm-db';
        const bc = document.createElement('button'); bc.className = 'sc-hm-btn'; bc.textContent = _ARUI2() ? 'إلغاء' : 'Cancel';
        const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = _ARUI2() ? 'موافق' : 'OK';
        bc.setAttribute('data-no-i18n', '1'); bo.setAttribute('data-no-i18n', '1');
        bar.append(bc, bo); box.append(t, bar); d.appendChild(box); document.body.appendChild(d);
        bc.onclick = () => { d.remove(); res(false); }; bo.onclick = () => { d.remove(); res(true); };
    });
    // In-app alert: native alert() is silent in some WebViews, so messages were invisible.
    window.alert = msg => {
        try {
            const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100002;
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_bi(String(msg));
            const box = document.createElement('div'); box.className = 'sc-hm-dbox';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db';
            const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = _ARUI2() ? 'موافق' : 'OK';
            bo.setAttribute('data-no-i18n', '1');
            bar.append(bo); box.append(t, bar); d.appendChild(box); document.body.appendChild(d);
            bo.onclick = () => d.remove();
        } catch (e) { try { console.log(msg); } catch (_) {} }
    };
    window.SC_ask = (m, d) => ask(m, d, {});
    window.SC_askNum = (m, d, o) => ask(m, d, Object.assign({ num: true }, o || {}));
})();

// v79: ghost-tap guard. On a real phone a pick that OPENS a dialog (Text, Leader, Offset, Modify...) is followed by the
// browser's compatibility mouse/click events at the SAME screen point, which then land on the new dialog (often on Cancel or OK)
// and dismiss or answer it at once. Pointer input inside a dialog is ignored when it lands within 55 px of the last canvas touch
// and within 700 ms after that touch ended. Taps elsewhere in the dialog, or later, are not affected.
(function () {
    let last = null;
    const rec = e => { const t = (e.changedTouches && e.changedTouches[0]); if (t) last = { x: t.clientX, y: t.clientY, t: Date.now() }; };
    const cv = () => document.getElementById('cadCanvas');
    const hook = () => { const c = cv(); if (!c) return setTimeout(hook, 300); c.addEventListener('touchend', rec, true); };
    hook();
    const guard = e => {
        if (!last || Date.now() - last.t > 700) return;
        const t = e.target && e.target.closest ? e.target.closest('.sc-hm-dlg,#universalModal') : null;
        if (!t) return;
        const x = e.clientX != null ? e.clientX : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : null);
        const y = e.clientY != null ? e.clientY : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : null);
        if (x == null || y == null) return;
        if (Math.hypot(x - last.x, y - last.y) < 55) { e.stopPropagation(); e.preventDefault(); }
    };
    ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(ev => document.addEventListener(ev, guard, true));
})();

// ===== js/measure_cogo.js =====
function initMeasureAndCogoMenus() {
    const gridMeas = document.getElementById('gridMeasure');
    if (gridMeas) {
        gridMeas.innerHTML = '';
        const measTools = new Array(
            { label: '2D Dist & Azimuth', fn: () => activateTool('dist2d', '2D DIST [1/2]: Pick 1st Point') },
            { label: '3D Slope Dist & %', fn: () => activateTool('dist3d', '3D DIST [1/2]: Pick 1st Point') },
            { label: 'Chainage (Cumul)', fn: () => activateTool('chainage', 'CHAINAGE: Pick points then tap FINISH') },
            { label: 'Angle (3-Pts DMS)', fn: () => activateTool('angle3', 'ANGLE [1/3]: Pick 1st Leg Point') },
            { label: 'Area (Pick Points)', fn: () => activateTool('areaPts', 'AREA: Pick corners then tap FINISH') },
            { label: 'Area (Boundary)', fn: () => activateTool('areaBound', 'AREA: Tap closed Polygon or Circle') },
            { label: 'Perp Dist to Line', fn: () => activateTool('perpDist', 'PERP DIST [1/3]: Pick Line Start') }
        );
        /* v3143 (Main 10:43): a row that opens a dialog must not leave ANOTHER row's command on the readout.
           General rule for every menu row: after the row runs, if it did not set a prompt of its own, the readout
           shows that row's own label. */
        window.SC_rowGuard = window.SC_rowGuard || ((label, fn) => () => {
            const p0 = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
            fn();
            try {
                const p1 = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
                if (cmdPrompt && p1 === p0) cmdPrompt.innerText = label;
            } catch (_) { }
        });
        measTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = window.SC_rowGuard(t.label, t.fn);
            gridMeas.appendChild(btn);
        });
    }

    const gridCogo = document.getElementById('gridCogo');
    if (gridCogo) {
        gridCogo.innerHTML = '';
        const cogoTools = new Array(
            { label: 'Stakeout (Az & Dist)', fn: openStakeoutAzModal },
            { label: 'Stakeout (Angle & Dist)', fn: () => activateTool('soAngDist', 'SO-ANG [1/2]: Pick Station Point') },
            { label: 'Stakeout (Delta dE,dN)', fn: openStakeoutDeltaModal },
            { label: 'Stakeout (Offset 2-Pts)', fn: () => activateTool('soOff2Pt', 'SO-OFF [1/2]: Pick Reference P1') },
            { label: 'Stakeout (Line Sta/Off)', fn: () => activateTool('soLineSta', 'SO-LINE: Tap near Reference Line') },
            { label: 'Offset by Interval (Sta)', fn: () => activateTool('offInterval', 'INTERVAL: Tap near Line to stake') },
            { label: 'Offset by Target Area', fn: () => activateTool('offArea', 'AREA-OFF: Tap Base Line') },
            { label: 'Perp Drop Pt on Line', fn: () => activateTool('perpDrop', 'DROP-PT [1/3]: Pick Line Start') },
            { label: 'Station & Offset Query', fn: () => activateTool('staOff', 'STA/OFF [1/3]: Pick Line Start') },
            { label: 'Divide Line (Equal)', fn: () => activateTool('divide', 'DIVIDE: Tap Line to divide') },
            { label: 'Line-Line Intersect', fn: () => activateTool('extInt', 'INTERSECT [1/4]: Pick Line 1 Start') },
            { label: '2-Point Resection', fn: openResectionModal },
            { label: 'Z-Interpolate', fn: () => activateTool('zInterp', 'Z-INTERP [1/3]: Pick 1st Known Z Pt') }
        );
        cogoTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = window.SC_rowGuard(t.label, t.fn);
            gridCogo.appendChild(btn);
        });
    }
}

// v274 (Main 17:30): the app's rounding rule - half-up, and anything within 1e-6 of a .5 tie is a tie and goes up.
function scRTenths(v) { const f = Math.floor(v), fr = v - f; return (Math.abs(fr - 0.5) < 1e-6) ? f + 1 : Math.round(v); }
function formatAzimuthDMS(de, dn) {
    let deg = Math.atan2(de, dn) * (180 / Math.PI);
    if (deg < 0) deg += 360;
    return formatDegToDMS(deg);
}

function formatDegToDMS(deg, keepFullTurn) {
    // round to 0.1" first, then split, so 59.96" carries into minutes and degrees
    // v274 (Main 17:23): no +360 round trip for a value already in [0, 360) - it moved the value off the tie
    // (0.05" -> 0.4999999994 tenths, reflex 359.9994861 -> 12959981.499999998) and the rounding fell the wrong way.
    const _g = (deg >= 0 && deg < 360) ? deg : (((deg % 360) + 360) % 360);
    let t = scRTenths(_g * 36000); // tenths of a second, tie-tolerant half-up (v274 Main 17:30)
    // v274 (Main 13:05): a REFLEX of a 0 degree angle is a full turn and prints 360, it does not wrap to 0 (display only, stored values unchanged).
    // Only callers that ask for it (keepFullTurn) get this; azimuths and ordinary angles still wrap 360 -> 0.
    if (keepFullTurn && deg > 0 && Math.round(deg * 36000) >= 360 * 36000) return `360° 0' 0.0"`;
    if (t >= 360 * 36000) t = 0;
    const d = Math.floor(t / 36000); t -= d * 36000;
    const m = Math.floor(t / 600); t -= m * 600;
    return `${d}° ${m}' ${(t / 10).toFixed(1)}"`;
}
// v274: the reflex value the command holds (360 - deg, a double) is rounded ONCE to 0.1" on its exact binary value (BigInt, half up), with no wrap arithmetic before the rounding. formatDegToDMS (shared with DIST) is NOT changed.
function formatReflexDMS(deg) {
    // v274 (Main 17:30): same rule as everywhere else - half-up on the value this formatter receives, with a 1e-6 tenth
    // tie tolerance, so the reflex of a tiny angle rounds like the angle itself (359.9994861111111 -> 359 deg 59' 58.2").
    const r = 360 - deg;
    if (!(r >= 0 && r <= 360) || !isFinite(r)) return formatDegToDMS(360 - deg, true);
    const T = scRTenths(r * 36000);
    if (T >= 360 * 36000) return `360\u00b0 0' 0.0"`;
    let t = T; const d = Math.floor(t / 36000); t -= d * 36000; const m = Math.floor(t / 600); t -= m * 600;
    return `${d}\u00b0 ${m}' ${(t / 10).toFixed(1)}"`;
}
window.SC_feddanM2 = 4200.833;
function scEgUnits(areaM2) { // round to 0.01 sahm first, then split (rolls Sahm -> Kirat -> Fed)
    let h = Math.round(areaM2 / 4200.833 * 576 * 100); // hundredths of a sahm
    const fed = Math.floor(h / 57600); h -= fed * 57600;
    const kir = Math.floor(h / 2400); h -= kir * 2400;
    return { fed, kir, sahm: (h / 100).toFixed(2) };
}
window.SC_egUnits = scEgUnits;

function showCalcOutput(title, htmlLines) {
    const plain = htmlLines.replace(/<br>/g, '\n');
    const body =
        `<div class="res-box" id="calcOutBox">${htmlLines}</div>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="copyCalcBox()">نسخ</button>` +
        `<button class="m-btn red" onclick="closeModal()">إغلاق</button>` +
        `</div>`;
    showModal(title, body);
}

function copyCalcBox() {
    const el = document.getElementById('calcOutBox');
    if (el && navigator.clipboard) {
        navigator.clipboard.writeText(el.innerText);
        cmdPrompt.innerText = 'RESULT COPIED';
    }
}

function scUnitF() { return ({ millimeter: 0.001, centimeter: 0.01, inch: 0.0254, foot: 0.3048 })[window.SC_dwgUnit] || 1; }
function scF2() { const f = window.SC_unitF ? window.SC_unitF() : 1; return f > 0 ? f : 1; } // drawing units -> metres
function scUnitL() { return ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm'; }
window.SC_unitF = scUnitF;
function reportAreaUnits(areaD, perimD) {
    const f = scUnitF(), areaM2 = areaD * f * f, perimM = perimD * f;
    const { fed, kir, sahm } = scEgUnits(areaM2);
    const UN = ({ millimeter: 'millimetre', centimeter: 'centimetre', inch: 'inch', foot: 'foot' })[window.SC_dwgUnit] || window.SC_dwgUnit;
    const du = true ? '' : `<br>This board's unit is ${UN} (read from the file), so the lines above are converted to metres.<br>In drawing units: ${areaD.toFixed(PRECISION)} ${scUnitL()}\u00b2, perimeter ${perimD.toFixed(PRECISION)} ${scUnitL()}`;
    { const _ar = (function(){try{return document.documentElement.getAttribute('data-sc-lang')==='ar';}catch(e){return false;}})();
      showCalcOutput(_ar ? 'المساحة والمحيط' : 'Area & Perimeter',
        (_ar
          ? `المساحة: <bdi dir="ltr">${areaM2.toFixed(PRECISION)} م²</bdi><br>` +
            `المحيط: <bdi dir="ltr">${perimM.toFixed(PRECISION)} م</bdi><br>` +
            `وحدات مصرية: <bdi dir="ltr">${fed} فدان، ${kir} قيراط، ${sahm} سهم</bdi>`
          : `Area (m²):      ${areaM2.toFixed(PRECISION)} m²<br>` +
            `Perimeter (m):  ${perimM.toFixed(PRECISION)} m<br>` +
            `Egyptian Units: ${fed} Fed, ${kir} Kirat, ${sahm} Sahm`) + du
      ); }
}

function plotCogoPoint(e, n, z, codeText) {
    saveHistory();
    const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
    entities.push({ type: 'point', id: id, e: e, n: n, z: z || 0, code: codeText || 'COGO', layer: SC_dl('POINTS') });
    render();
    return id;
}
// =========================================================================
// [END MEASURE_COGO PART 1]
// =========================================================================
const handleDist = pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'DIST [2/2]: Pick 2nd Point';
    } else if (stepPoints.length === 2) {
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const de = b.e - a.e, dn = b.n - a.n, dz = (b.z || 0) - (a.z || 0);
        const fu = scF2(), hd = Math.hypot(de, dn) * fu;
        const sd = Math.hypot(hd, dz);
        const slope = hd > 0 ? (dz / hd) * 100 : 0;
        const az = formatAzimuthDMS(de, dn);
        showCalcOutput('Distance & Azimuth',
            `Horizontal (2D): ${hd.toFixed(PRECISION)} m<br>` +
            `Slope Dist (3D): ${sd.toFixed(PRECISION)} m<br>` +
            `Azimuth (DMS):   ${az}<br>` +
            `dE: ${(de * fu).toFixed(PRECISION)} m | dN: ${(dn * fu).toFixed(PRECISION)} m<br>` +
            `dZ: ${dz.toFixed(3)} m | Slope: ${slope.toFixed(2)}%`
        );
        stepPoints = new Array();
        cmdPrompt.innerText = 'DIST [1/2]: Pick 1st Point';
    }
};
toolHandlers.set('dist2d', handleDist);
toolHandlers.set('dist3d', handleDist);

toolHandlers.set('chainage', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    cmdPrompt.innerText = `CHAINAGE: ${stepPoints.length} pts. Pick next point in order; FINISH shows segment and total distances in metres.`;
    btnFinish.style.display = (stepPoints.length >= 2) ? 'inline-block' : 'none';
});

toolHandlers.set('chainage_finish', () => {
    if (stepPoints.length < 2) { cmdPrompt.innerText = 'CANNOT FINISH CHAINAGE: need at least 2 points to measure. Nothing shown. Pick the next point, then tap FINISH again.'; return false; }
    let cum = 0, out = '';
    for (let i = 1; i < stepPoints.length; i++) {
        const d = Math.hypot(stepPoints.at(i).e - stepPoints.at(i - 1).e, stepPoints.at(i).n - stepPoints.at(i - 1).n) * scF2();
        cum += d;
        const stF = v => { let k = Math.floor(v / 1000), r = (v - k * 1000).toFixed(PRECISION); if (+r >= 1000) { k++; r = (0).toFixed(PRECISION); } const ip = r.split('.'); ip[0] = ip[0].padStart(3, '0'); return k + '+' + ip.join('.'); };
        out += `Seg ${i}: ${d.toFixed(PRECISION)}m | Cum: ${stF(cum)} (${cum.toFixed(PRECISION)}m)<br>`;
    }
    showCalcOutput('Chainage Result', out);
});

toolHandlers.set('angle3', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'ANGLE [2/3]: Pick Vertex (Corner)';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'ANGLE [3/3]: Pick End Leg Point';
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), v = stepPoints.at(1), p2 = stepPoints.at(2);
        const a1 = Math.atan2(p1.n - v.n, p1.e - v.e);
        const a2 = Math.atan2(p2.n - v.n, p2.e - v.e);
        let deg = Math.abs((a2 - a1) * 180 / Math.PI);
        if (deg > 180) deg = 360 - deg;
        showCalcOutput('3-Point Angle', `Angle between legs: ${formatDegToDMS(deg)}<br>Reflex (360° minus): ${formatReflexDMS(deg)}`);
        stepPoints = new Array();
    }
});

toolHandlers.set('areaPts', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    cmdPrompt.innerText = `AREA: ${stepPoints.length} pts (Tap FINISH)`;
    btnFinish.style.display = (stepPoints.length >= 3) ? 'inline-block' : 'none';
});

toolHandlers.set('areaPts_finish', () => {
    if (stepPoints.length < 3) { cmdPrompt.innerText = 'AREA: at least 3 points are needed'; return false; } // v311 (Main 13:59): refusal message; false = stay armed with the picked points, as finishActiveCommand already treats a refused finish
    const r = window.SC_shoe ? window.SC_shoe(stepPoints) : null;
    if (r && r.x) { if (window.SC_areaReject) window.SC_areaReject(); return; }
    if (r) { reportAreaUnits(r.a, r.p); return; }
    let area = 0, perim = 0, n = stepPoints.length;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += (stepPoints.at(i).e * stepPoints.at(j).n - stepPoints.at(j).e * stepPoints.at(i).n);
        perim += Math.hypot(stepPoints.at(j).e - stepPoints.at(i).e, stepPoints.at(j).n - stepPoints.at(i).n);
    }
    reportAreaUnits(Math.abs(area) / 2, perim);
});

toolHandlers.set('areaBound', pt => {
    const tol = 24 / scale;
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (ent.type === 'circle' && Math.abs(Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) - ent.radius) < tol) {
            reportAreaUnits(Math.PI * ent.radius * ent.radius, 2 * Math.PI * ent.radius);
            return;
        } else if ((ent.type === 'rect' || ent.type === 'pline') && ent.closed) {
            let area = 0, perim = 0, n = ent.pts.length;
            for (let k = 0; k < n; k++) {
                const j = (k + 1) % n;
                area += (ent.pts.at(k).e * ent.pts.at(j).n - ent.pts.at(j).e * ent.pts.at(k).n);
                perim += Math.hypot(ent.pts.at(j).e - ent.pts.at(k).e, ent.pts.at(j).n - ent.pts.at(k).n);
            }
            reportAreaUnits(Math.abs(area) / 2, perim);
            return;
        }
    }
    cmdPrompt.innerText = 'No closed boundary found at tap';
});

toolHandlers.set('perpDist', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'PERP DIST [2/3]: Pick Line End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'PERP DIST [3/3]: Pick Target Point';
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const sta = ((p.e - a.e) * dx + (p.n - a.n) * dy) / len * scF2();
            const off = ((p.e - a.e) * dy - (p.n - a.n) * dx) / len * scF2();
            const side = off >= 0 ? 'Right' : 'Left';
            const zf = v => { const s = v.toFixed(PRECISION); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
            showCalcOutput('Perpendicular Distance', `Perp Offset: ${Math.abs(off).toFixed(PRECISION)} m${/^[0.]*$/.test(Math.abs(off).toFixed(PRECISION)) ? '' : ' (' + side + ')'}<br>Station:     ${zf(sta)} m`);
        } else {
            // v274 (Main 15:21): a zero-length line said nothing at all; it now says so, like Station & Offset does
            showCalcOutput('Perpendicular Distance', 'The line has zero length (start = end), so there is no perpendicular distance.<span class="sc-ar-only"><br>الخط طوله صفر (البداية = النهاية) فلا توجد مسافة عمودية.</span><br>Pick the line start again.<span class="sc-ar-only"><br>اختر بداية الخط من جديد.</span>');
        }
        stepPoints = new Array();
    }
});
// =========================================================================
// [END MEASURE_COGO PART 2]
// =========================================================================
function soNum(v) { return window.SC_num(v); }
function soAz(v) { return window.SC_ang(v); }
function soUF() { const f = window.SC_unitF ? window.SC_unitF() : 1; return f > 0 ? f : 1; }
function soMsg(m) { try { cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 5000); } catch (_) { } }
/* v3260 (بند 65 و67): the Stakeout windows were English only inside the Arabic UI. The title, the field hints and
   the refusal messages now follow the UI language. The buttons keep their own translation. */
function soAr() { return (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar'); }
function openStakeoutAzModal() {
    closeDropdowns();
    const A = soAr();
    const html =
        `<input type="text" inputmode="decimal" id="soAzE" placeholder="` + (A ? '\u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a E \u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633' : 'Base Easting (E)') + `">` +
        `<input type="text" inputmode="decimal" id="soAzN" placeholder="` + (A ? '\u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a N \u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633' : 'Base Northing (N)') + `">` +
        `<input type="text" inputmode="decimal" id="soAzDeg" placeholder="` + (A ? '\u0627\u0644\u0633\u0645\u062a (45.5 \u0623\u0648 45-30-00)' : 'Azimuth (45.5 or 45-30-00)') + `">` +
        `<input type="text" inputmode="decimal" id="soAzDist" placeholder="` + (A ? '\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0627\u0644\u0623\u0641\u0642\u064a\u0629 (\u0645)' : 'Horizontal Distance (m)') + `">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runStakeoutAz()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal(A ? '\u0627\u0644\u062a\u0648\u0642\u064a\u0639 (\u0633\u0645\u062a \u0648\u0645\u0633\u0627\u0641\u0629)' : 'Stakeout (Azimuth & Dist)', html);
}

function runStakeoutAz() {
    const e0 = soNum(document.getElementById('soAzE').value);
    const n0 = soNum(document.getElementById('soAzN').value);
    const az = soAz(document.getElementById('soAzDeg').value);
    const d = soNum(document.getElementById('soAzDist').value);
    if (isNaN(e0) || isNaN(n0)) { soMsg(soAr() ? '\u0625\u062d\u062f\u0627\u062b\u064a E \u0648 N \u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633 \u0645\u0637\u0644\u0648\u0628\u0627\u0646 (\u0623\u0631\u0642\u0627\u0645)' : 'Base Easting and Northing are needed (numbers)'); return; }
    if (isNaN(az)) { soMsg(soAr() ? '\u0627\u0644\u0632\u0627\u0648\u064a\u0629 \u063a\u064a\u0631 \u0645\u0641\u0647\u0648\u0645\u0629. \u0627\u0633\u062a\u062e\u062f\u0645 45.5 \u0623\u0648 45-30-00' : "Azimuth not understood. Use 45.5, 45-30-00 or 45\u00b030'00\""); return; }
    if (isNaN(d)) { soMsg(soAr() ? '\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0645\u0637\u0644\u0648\u0628\u0629 (\u0631\u0642\u0645 \u0628\u0627\u0644\u0645\u062a\u0631)' : 'Distance is needed (a number, metres)'); return; }
    const rad = az * Math.PI / 180;
    const dd = d / soUF(); // the distance is typed in metres; the board is in drawing units
    const id = plotCogoPoint(e0 + dd * Math.sin(rad), n0 + dd * Math.cos(rad), 0, 'SO_AZ');
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = `STAKED ${id}`;
}

function openStakeoutDeltaModal() {
    closeDropdowns();
    const A = soAr();
    const html =
        `<input type="text" inputmode="decimal" id="soDlE" placeholder="` + (A ? '\u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a E \u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633' : 'Base Easting (E)') + `">` +
        `<input type="text" inputmode="decimal" id="soDlN" placeholder="` + (A ? '\u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a N \u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633' : 'Base Northing (N)') + `">` +
        `<input type="text" inputmode="decimal" id="soDlDe" placeholder="` + (A ? '\u0641\u0631\u0642 E (+\u0634\u0631\u0642 / -\u063a\u0631\u0628)' : 'Delta E (+East / -West)') + `">` +
        `<input type="text" inputmode="decimal" id="soDlDn" placeholder="` + (A ? '\u0641\u0631\u0642 N (+\u0634\u0645\u0627\u0644 / -\u062c\u0646\u0648\u0628)' : 'Delta N (+North / -South)') + `">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runStakeoutDelta()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal(A ? '\u0627\u0644\u062a\u0648\u0642\u064a\u0639 (\u0641\u0631\u0642 \u0634\u0631\u0642\u064a \u0648\u0634\u0645\u0627\u0644\u064a)' : 'Stakeout (Delta dE, dN)', html);
}

function runStakeoutDelta() {
    const e0 = soNum(document.getElementById('soDlE').value);
    const n0 = soNum(document.getElementById('soDlN').value);
    const de = soNum(document.getElementById('soDlDe').value);
    const dn = soNum(document.getElementById('soDlDn').value);
    if (isNaN(e0) || isNaN(n0)) { soMsg(soAr() ? '\u0625\u062d\u062f\u0627\u062b\u064a E \u0648 N \u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633 \u0645\u0637\u0644\u0648\u0628\u0627\u0646 (\u0623\u0631\u0642\u0627\u0645)' : 'Base Easting and Northing are needed (numbers)'); return; }
    if (isNaN(de) || isNaN(dn)) { soMsg(soAr() ? '\u0641\u0631\u0642 E \u0648\u0641\u0631\u0642 N \u0645\u0637\u0644\u0648\u0628\u0627\u0646 (\u0623\u0631\u0642\u0627\u0645 \u0628\u0625\u0634\u0627\u0631\u0629 + \u0623\u0648 -)' : 'Delta E and Delta N are needed (numbers, + or -)'); return; }
    const id = plotCogoPoint(e0 + de / soUF(), n0 + dn / soUF(), 0, 'SO_DL');
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = `STAKED ${id}`;
}

toolHandlers.set('soAngDist', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'SO-ANG [2/2]: Pick Backsight Point';
    } else if (stepPoints.length === 2) {
        const stn = stepPoints.at(0), bs = stepPoints.at(1);
        const angDeg = parseFloat(await SC_askNum('Turn Angle Right from BS (Decimal Deg):', '90'));
        const dist = parseFloat(await SC_askNum('Horizontal Distance (m):', '10')) / soUF();
        if (!isNaN(angDeg) && !isNaN(dist)) {
            const bsAz = Math.atan2(bs.e - stn.e, bs.n - stn.n);
            const targetAz = bsAz + (angDeg * Math.PI / 180);
            const id = plotCogoPoint(stn.e + dist * Math.sin(targetAz), stn.n + dist * Math.cos(targetAz), stn.z, 'SO_ANG');
            cmdPrompt.innerText = `STAKED ${id}`;
        }
        stepPoints = new Array();
    }
});

// v266 (Main 07:54): a staked point takes the Z of the line at that station, interpolated the same way Divide Line
// does. Before, every staked point took p1's Z, so a line rising 10 -> 20 staked 10 all the way along.
function zAt(p1, p2, r) { const z1 = (typeof p1.z === 'number' ? p1.z : 0), z2 = (typeof p2.z === 'number' ? p2.z : 0); return z1 + (z2 - z1) * r; }
toolHandlers.set('soOff2Pt', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'SO-OFF [2/2]: Pick Direction Point P2';
    } else if (stepPoints.length === 2) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1);
        const dx = p2.e - p1.e, dy = p2.n - p1.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const ux = dx / len, uy = dy / len;
            const rx = uy, ry = -ux;
            const along = parseFloat(await SC_askNum(`Dist from P1 toward P2 (P1-P2 = ${(len * scF2()).toFixed(PRECISION)}m):`, (len * scF2()).toFixed(PRECISION))) / scF2();
            const off = parseFloat(await SC_askNum('Perp Offset (+Right / -Left) in meters:', '2.000')) / scF2();
            if (!isNaN(along) && !isNaN(off)) {
                const id = plotCogoPoint(p1.e + ux * along + rx * off, p1.n + uy * along + ry * off, zAt(p1, p2, len ? along / len : 0), 'SO_OFF');
                cmdPrompt.innerText = `STAKED ${id} (Along=${(along * scF2()).toFixed(PRECISION)}m, Off=${(off * scF2()).toFixed(PRECISION)}m)`;
            }
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('soLineSta', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'SO-LINE: Tap closer to a Line'; return; }
    const dx = best.p2.e - best.p1.e, dy = best.p2.n - best.p1.n, len = Math.hypot(dx, dy);
    if (SC_tol.below(len, SC_tol.M.LEN)) return;
    const sta = parseFloat(await SC_askNum(`Station along line (0 to ${(len * scF2()).toFixed(PRECISION)}m):`, '5.000')) / scF2();
    const off = parseFloat(await SC_askNum('Offset (+Right / -Left) in meters:', '0.000')) / scF2();
    if (!isNaN(sta) && !isNaN(off)) {
        const ux = dx / len, uy = dy / len;
        const id = plotCogoPoint(best.p1.e + ux * sta + uy * off, best.p1.n + uy * sta - ux * off, zAt(best.p1, best.p2, sta / len), 'STA_OFF');
        cmdPrompt.innerText = `STAKED ${id}`;
    }
});
// =========================================================================
// [END MEASURE_COGO PART 3]
// =========================================================================
toolHandlers.set('offInterval', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'INTERVAL: Tap closer to a Line'; return; }
    const step = parseFloat(await SC_askNum('Station Interval in meters (e.g. 5):', '5.000', { gt: 0 })) / scF2();
    const off = parseFloat(await SC_askNum('Offset (+Right / -Left) in meters:', '0.000')) / scF2();
    if (!isNaN(step) && step > 0 && !isNaN(off)) {
        const dx = best.p2.e - best.p1.e, dy = best.p2.n - best.p1.n, len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len;
        saveHistory();
        let count = 0;
        for (let s = 0; s <= len + SC_tol.M.MICRO; s += step) {
            const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
            entities.push({
                type: 'point', id: id,
                e: best.p1.e + ux * s + uy * off,
                n: best.p1.n + uy * s - ux * off,
                z: zAt(best.p1, best.p2, len ? s / len : 0), code: 'INTV', layer: 'POINTS'
            });
            count++;
        }
        // end station is always included when the length is not a multiple of the step
        if (count > 0 && SC_tol.above(len - (count - 1) * step, SC_tol.M.MICRO)) {
            const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
            entities.push({
                type: 'point', id: id,
                e: best.p1.e + ux * len + uy * off,
                n: best.p1.n + uy * len - ux * off,
                z: zAt(best.p1, best.p2, 1), code: 'INTV', layer: 'POINTS'
            });
            count++;
        }
        try { render(); } catch (_) { }
        cmdPrompt.innerText = `GENERATED ${count} INTERVAL POINTS`;
    }
});

toolHandlers.set('offArea', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'AREA-OFF: Tap closer to Base Line'; return; }
    const len = Math.hypot(best.p2.e - best.p1.e, best.p2.n - best.p1.n);
    if (SC_tol.below(len, SC_tol.M.MICRO)) {
        // v274 (Main 15:22): a base line under 1e-6 said nothing at all; it now says so, like Station & Offset does
        showCalcOutput('Offset by Target Area', 'The base line has zero length (start = end), so there is no width.<span class="sc-ar-only"><br>خط القاعدة طوله صفر (البداية = النهاية) فلا يوجد عرض.</span><br>Pick the base line again.<span class="sc-ar-only"><br>اختر خط القاعدة من جديد.</span>');
        return;
    }
    const areaReq = parseFloat(await SC_askNum(`Required Area in m² (Base Length = ${(len * soUF()).toFixed(PRECISION)}m):`, '500', { gt: 0 }));
    const sideStr = await SC_ask('Offset Side (R for Right, L for Left):', 'R');
    if (!isNaN(areaReq) && areaReq > 0 && sideStr) {
        const sign = (sideStr.trim().toUpperCase() === 'L') ? -1 : 1;
        const widthOff = (areaReq / (soUF() * soUF()) / len) * sign;
        const ang = Math.atan2(best.p2.n - best.p1.n, best.p2.e - best.p1.e) - Math.PI / 2;
        const dx = Math.cos(ang) * widthOff, dy = Math.sin(ang) * widthOff;
        const p3 = { e: best.p2.e + dx, n: best.p2.n + dy, z: best.p2.z || 0 };
        const p4 = { e: best.p1.e + dx, n: best.p1.n + dy, z: best.p1.z || 0 };
        saveHistory();
        entities.push({ type: 'rect', pts: new Array(best.p1, best.p2, p3, p4), closed: true, layer: SC_dl('DESIGN') });
        plotCogoPoint(p3.e, p3.n, p3.z, 'AREA_COR');
        plotCogoPoint(p4.e, p4.n, p4.z, 'AREA_COR');
        cmdPrompt.innerText = `AREA ${areaReq}m² CREATED (Width=${(Math.abs(widthOff) * soUF()).toFixed(PRECISION)}m)`;
    }
});

toolHandlers.set('perpDrop', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'DROP-PT [2/3]: Pick Line End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'DROP-PT [3/3]: Pick Point to Project';
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, l2 = dx * dx + dy * dy;
        if (SC_tol.above(l2, SC_tol.M.LEN2_COGO)) {
            const t = ((p.e - a.e) * dx + (p.n - a.n) * dy) / l2;
            const pe = a.e + t * dx, pn = a.n + t * dy;
            const id = plotCogoPoint(pe, pn, zAt(a, b, t), 'PERP'); // v274 (z pass): the projected point takes the line's z at that station, not the start's z
            // v266 (Main 08:09): the offset was written to the command line and replaced by the PAN line in the same
            // call, so the user never saw it. It now goes to the result box that stays on screen, like Station & Offset.
            const _off = (Math.hypot(p.e - pe, p.n - pn) * scF2()).toFixed(PRECISION);
            cmdPrompt.innerText = `PROJECTED ${id} (Offset=${_off}m)`;
            try { showCalcOutput('Perpendicular Drop', `Point: ${id}<br>E: ${pe.toFixed(PRECISION)}<br>N: ${pn.toFixed(PRECISION)}<br>Offset= ${_off} m`); } catch (_) { }
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('staOff', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'STA/OFF [2/3]: Pick Line End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'STA/OFF [3/3]: Pick Query Point';
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const sta = ((p.e - a.e) * dx + (p.n - a.n) * dy) / len * scF2();
            const off = ((p.e - a.e) * dy - (p.n - a.n) * dx) / len * scF2();
            // v273 (reviewer): a point before the start or past the end of the line still gets a station on the extended line; say so.
            const _lineLen = len * scF2(), _out = (SC_tol.below(sta, -SC_tol.M.POINT) || SC_tol.above(sta, _lineLen + SC_tol.M.POINT));
            showCalcOutput('Station & Offset', `Station: ${sta.toFixed(PRECISION)} m` + (_out ? ' <b style="color:#f0883e">(outside the line)<span class="sc-ar-only"> / (خارج الخط)</span></b>' : '') + `<br>Offset:  ${Math.abs(off).toFixed(PRECISION)} m ${/^[0.]*$/.test(Math.abs(off).toFixed(PRECISION)) ? '(On line<span class="sc-ar-only"> / على الخط</span>)' : '(' + (off >= 0 ? 'Right' : 'Left') + ')'}`); // v274 (Main 13:08): an offset that prints as 0 is on the line, not a side
        } else {
            // v273 (reviewer): a zero-length line gives no station. Say so on screen and start again at step 1 (not 3/3).
            showCalcOutput('Station & Offset', 'The line has zero length (start = end), so there is no station.<span class="sc-ar-only"><br>الخط طوله صفر (البداية = النهاية) فلا توجد محطة.</span><br>Pick the line start again.<span class="sc-ar-only"><br>اختر بداية الخط من جديد.</span>');
            stepPoints = new Array();
            setTimeout(() => { try { activateTool('staOff', 'STA/OFF [1/3]: Pick Line Start'); stepPoints = new Array(); } catch (_) { } }, 0);
            return;
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('divide', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'DIVIDE: Tap closer to a Line'; return; }
    const parts = parseInt(await SC_askNum('Number of equal segments:', '4', { int: true, min: 2 }), 10);
    if (!isNaN(parts) && parts < 2) { cmdPrompt.innerText = 'DIVIDE: number of parts must be 2 or more'; return; } // v311 (Main 13:59): refusal message, the line stays as it is
    if (!isNaN(parts) && parts >= 2) {
        saveHistory();
        for (let i = 1; i < parts; i++) {
            const r = i / parts;
            const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
            entities.push({
                type: 'point', id: id,
                e: best.p1.e + r * (best.p2.e - best.p1.e),
                n: best.p1.n + r * (best.p2.n - best.p1.n),
                z: (best.p1.z || 0) + r * ((best.p2.z || 0) - (best.p1.z || 0)),
                code: 'DIV', layer: 'POINTS'
            });
        }
        try { render(); } catch (_) { }
        cmdPrompt.innerText = `DIVIDED INTO ${parts} PARTS`;
    }
});

toolHandlers.set('extInt', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 }); // v274 (z pass): z was dropped at collection, so the intersection could never carry it
    if (stepPoints.length === 1) cmdPrompt.innerText = 'INTERSECT [2/4]: Pick Line 1 End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'INTERSECT [3/4]: Pick Line 2 Start';
    else if (stepPoints.length === 3) cmdPrompt.innerText = 'INTERSECT [4/4]: Pick Line 2 End';
    else if (stepPoints.length === 4) {
        const inter = calcLineIntersection(stepPoints.at(0), stepPoints.at(1), stepPoints.at(2), stepPoints.at(3), true);
        if (inter) {
            const id = plotCogoPoint(inter.e, inter.n, inter.z, 'INT'); // v274 (z pass): calcLineIntersection already interpolates z; the tool was writing 0
            cmdPrompt.innerText = `INTERSECT: ${id} at E ${inter.e.toFixed(PRECISION)} N ${inter.n.toFixed(PRECISION)} Z ${(inter.z || 0).toFixed(PRECISION)}`; // v274 (Main 15:29): the command bar said nothing on completion
            try { window.SC_sayUntil = Math.max(window.SC_sayUntil || 0, Date.now() + 8000); } catch (_) { } // v3263 (Main 17:26 item c): the intersection announcement stays on the bar
            showCalcOutput('Line-Line Intersection', `Point: ${id}<br>E: ${inter.e.toFixed(PRECISION)}<br>N: ${inter.n.toFixed(PRECISION)}`);
        } else {
            cmdPrompt.innerText = 'Lines are parallel (No intersection)';
        }
        stepPoints = new Array();
    }
});

function openResectionModal() {
    closeDropdowns();
    const html =
        `<input type="number" id="rsE1" placeholder="Point 1 Easting (E1)" step="any">` +
        `<input type="number" id="rsN1" placeholder="Point 1 Northing (N1)" step="any">` +
        `<input type="number" id="rsD1" placeholder="Dist to Point 1 (D1)" step="any">` +
        `<input type="number" id="rsE2" placeholder="Point 2 Easting (E2)" step="any">` +
        `<input type="number" id="rsN2" placeholder="Point 2 Northing (N2)" step="any">` +
        `<input type="number" id="rsD2" placeholder="Dist to Point 2 (D2)" step="any">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runResection()">Solve & Plot</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('2-Point Distance Resection', html);
}

function runResection() {
    let e1 = parseFloat(document.getElementById('rsE1').value), n1 = parseFloat(document.getElementById('rsN1').value), d1 = parseFloat(document.getElementById('rsD1').value);
    let e2 = parseFloat(document.getElementById('rsE2').value), n2 = parseFloat(document.getElementById('rsN2').value), d2 = parseFloat(document.getElementById('rsD2').value);
    if (isNaN(e1) || isNaN(n1) || isNaN(d1) || isNaN(e2) || isNaN(n2) || isNaN(d2)) { soMsg('Resection: fill all six numbers'); return; }
    d1 = d1 / scF2(); d2 = d2 / scF2(); // distances are typed in metres
    const dist = Math.hypot(e2 - e1, n2 - n1);
    if (dist > d1 + d2 || dist < Math.abs(d1 - d2) || dist === 0) { alert('Invalid distances (No circle intersection).'); return; }
    const a = (d1 * d1 - d2 * d2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, d1 * d1 - a * a));
    const xm = e1 + a * (e2 - e1) / dist, ym = n1 + a * (n2 - n1) / dist;
    const rx = -(n2 - n1) * (h / dist), ry = (e2 - e1) * (h / dist);
    const s1 = { e: xm + rx, n: ym + ry }, s2 = { e: xm - rx, n: ym - ry };
    if (2 * h < 0.0005) { /* v274: tangent circles: both solutions are the same point (closer than 0.5 mm): one station */
        const idT = plotCogoPoint(xm, ym, 0, 'STN');
        showCalcOutput('2-Point Resection Solution',
            `Single solution, the two circles touch (${idT}): E=${xm.toFixed(PRECISION)}, N=${ym.toFixed(PRECISION)}`);
        return;
    }
    const id1 = plotCogoPoint(s1.e, s1.n, 0, 'STN_A');
    const id2 = plotCogoPoint(s2.e, s2.n, 0, 'STN_B');
    showCalcOutput('2-Point Resection Solutions',
        `Option A (${id1}): E=${s1.e.toFixed(PRECISION)}, N=${s1.n.toFixed(PRECISION)}<br>` +
        `Option B (${id2}): E=${s2.e.toFixed(PRECISION)}, N=${s2.n.toFixed(PRECISION)}`
    );
}

toolHandlers.set('zInterp', async pt => {
    /* v3266 (بند 7): the two known points were pushed with z = 0, so the Z1/Z2 prompts opened on 0 even when the point
       had an elevation. The elevation is read from the point on the board nearest the pick (the pick snaps to it). */
    const _zAt = (p) => {
        let best = null, bd = 1e9;
        try { (entities || []).forEach(en => { if (en && en.type === 'point' && isFinite(en.e) && isFinite(en.n)) { const d = Math.hypot(en.e - p.e, en.n - p.n); if (d < bd) { bd = d; best = en; } } }); } catch (_) { }
        if (best && bd <= 0.05) { const zz = Number(best.z); if (isFinite(zz)) return zz; }
        const pz = Number(p.z); return isFinite(pz) ? pz : 0;
    };
    stepPoints.push({ e: pt.e, n: pt.n, z: _zAt(pt) });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'Z-INTERP [2/3]: Pick 2nd Known Z Point';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'Z-INTERP [3/3]: Pick Target Point';
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1), t = stepPoints.at(2);
        const dBase=Math.hypot(p2.e-p1.e,p2.n-p1.n);if(!(dBase>0)){showCalcOutput('Z-Interpolation','Cannot interpolate: the two known points coincide. No point added. / لا يمكن الاستيفاء: النقطتان المعلومتان متطابقتان. لم تضف نقطة.');stepPoints=[];return;}
        const z1 = parseFloat(await SC_askNum('Elevation Z1 at 1st Point:', (p1.z || 0).toFixed(PRECISION)));
        const z2 = parseFloat(await SC_askNum('Elevation Z2 at 2nd Point:', (p2.z || 0).toFixed(PRECISION)));
        if (!isNaN(z1) && !isNaN(z2)) {
            const dTotal = Math.hypot(p2.e - p1.e, p2.n - p1.n);
            const dPart = dTotal > 0 ? ((t.e - p1.e) * (p2.e - p1.e) + (t.n - p1.n) * (p2.n - p1.n)) / dTotal : 0; // distance along p1-p2 (target projected on the line)
            const zOut = dTotal > 0 ? z1 + (dPart / dTotal) * (z2 - z1) : z1;
            const id = plotCogoPoint(t.e, t.n, zOut, 'Z_INT');
            showCalcOutput('Z-Interpolation', `Point ${id} Elevation (Z): ${zOut.toFixed(PRECISION)} m<br>Along-baseline distance: ${(dPart*scF2()).toFixed(PRECISION)} m / ${(dTotal*scF2()).toFixed(PRECISION)} m<br>Z = ${z1} + (${dPart/dTotal}) × (${z2} − ${z1})<br>Target is projected onto the baseline.<span class="sc-ar-only"> / الهدف مسقط على الخط الأساس.</span> ${(SC_tol.below(dPart, -SC_tol.M.ANG * Math.max(1, dTotal)) || SC_tol.above(dPart, dTotal + SC_tol.M.ANG * Math.max(1, dTotal)))? 'EXTRAPOLATION: target lies outside the known segment.<span class="sc-ar-only"> / استقراء: الهدف خارج الضلع المعلوم.</span>':'Interpolation along the known segment.<span class="sc-ar-only"> / استيفاء على الضلع المعلوم.</span>'}`);
        }
        stepPoints = new Array();
    }
});

initMeasureAndCogoMenus();
// =========================================================================
// [END OF measure_cogo.js]
// =========================================================================

/* v3263 (Main 17:20, item 7): a tap that lands on a non-acting piece of chrome while a command is waiting for a point
   used to be completely silent - the canvas never saw it, so nothing was written anywhere. One capture-phase listener
   names the reason in the command bar that already exists. It never stops or blocks the event, and it stays quiet on
   anything that really acts (button, tab, input, dialog), so a working control is never contradicted. */
document.addEventListener('pointerdown', function (ev) {
    try {
        /* v3263: SC_cmdWantsPoint is read in the app but never set anywhere, so the real "a command is waiting for a
           point" state is the same one b3's busy() uses: a tool that is neither select nor pan. */
        const _waiting = (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') || (typeof stepPoints !== 'undefined' && stepPoints.length > 0) || !!window.SC_pendingOp;
        if (!_waiting) return;
        const t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('button,[role=button],input,select,textarea,a,label,#scStrip,#scDock,.sc-dk,.fab-btn,#universalModal,.sc-hm-dlg,.sc-hm-dbox,#scPrompt,#scToast,.sc-cmd-row,.sc-snap-row,.sc-pg-card,.sc-hm-tab')) return;
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const _MSG = 'لم تُقبل النقطة هنا. المس وسط اللوحة.';
        if (under && (under.tagName === 'CANVAS' || under.id === 'cadCanvas')) {
            if (cmdPrompt.innerText === _MSG) cmdPrompt.innerText = '';
            return;
        }
        cmdPrompt.innerText = _MSG;
        try { window.SC_sayUntil = Date.now() + 4000; } catch (_) { }
    } catch (_) { }
}, true);
