// StakeCAD Survey - AUTO UPDATE (additive). A new version lands without a manual refresh:
// checks for a new service worker on load, on returning to the app and every 5 minutes;
// when one is waiting it is activated ONLY at a safe moment (no command running, no dialog open,
// no touch in the last 4 s), the project is saved first, and the existing controllerchange reload runs.
(function () {
    /* v3910 (owner 26 Dec, two screenshots): the new-version bar sat at top:0 and covered the whole top button row
       (text, size, colour, previous, undo, redo, add, all, last). It now sits INSIDE the drawing area, above the bottom
       stack, computed from the live canvas rect - no row is moved, no button is covered, and it re-places itself on
       resize. Tapping the bar (not its UPDATE button) closes it and it does not come back for the same version. */
    try {
                if (!window.SC_placeVerBar) window.SC_placeVerBar = function (bar) {
            const place = function () {
                try {
                    const h = bar.offsetHeight || 64, vh = window.innerHeight || 800;
                    const sel = 'button,.sc-tb,.sc-dk,.sc-hm-btn,.sc-chip,[role=button],.sc-hm-tab,.sc-st,.sc-hm-fab';
                    const rects = [].slice.call(document.querySelectorAll(sel))
                        .map(function (e) { const r = e.getBoundingClientRect(); return r; })
                        .filter(function (r) { return r.width > 6 && r.height > 6 && r.bottom > 0 && r.top < vh; })
                        .map(function (r) { return { t: r.top, b: r.bottom }; })
                        .sort(function (a, b) { return a.t - b.t; });
                    let best = null, y = 0;
                    const edges = rects.concat([{ t: vh, b: vh }]);
                    for (let i = 0; i < edges.length; i++) {
                        const s = edges[i];
                        const gap = s.t - y;
                        if (gap >= h + 8 && (!best || gap > best.gap)) best = { y: Math.round(y + (gap - h) / 2), gap: gap };
                        if (s.b > y) y = s.b;
                    }
                    if (best) { bar.style.bottom = 'auto'; bar.style.top = best.y + 'px'; }
                    else { bar.style.bottom = 'auto'; bar.style.top = Math.round(vh * 0.35) + 'px'; }
                } catch (_) { }
            };
            place();
            try { window.addEventListener('resize', place); window.addEventListener('orientationchange', place); } catch (_) { }
            setTimeout(place, 250); setTimeout(place, 900);
        };
    } catch (_) { }

    if (!('serviceWorker' in navigator)) return;
    let lastTouch = Date.now(), pending = false, told = false, regRef = null;
    ['touchstart', 'mousedown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { lastTouch = Date.now(); }, true));
    const safe = () => {
        try {
            if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') return false;
            if (typeof stepPoints !== 'undefined' && stepPoints.length > 0) return false;
            const m = document.getElementById('universalModal');
            if (m && getComputedStyle(m).display !== 'none') return false;
        } catch (_) {}
        return Date.now() - lastTouch > 4000;
    };
    // v252: the download itself starts only from this tap (Mando: never download or apply on its own).
    // v260: the update is one deterministic step. The reload is sent only after the NEW worker really controls
    // this page (controllerchange), never on a fixed timer and never while an old worker still controls it, and
    // the version that comes back is checked: a page that reloads onto the old version says so instead of
    // looking like a finished update.
    const UPD_FAIL = 'The update did not finish: the app is still on {v}. Tap UPDATE again.';
    const UPD_NONE = 'No new version is ready yet. Nothing was changed.';
    // v260: the target is the version the user was SHOWN (SC_updAvail). A probe answered from the cache when
    // the network is gone can only be older, so it never replaces the shown target.
    const updNum = v => { const m = /(\d+)/.exec(String(v || '')); return m ? +m[1] : -1; };
    const updPick = (shown, probed) => {
        if (shown && probed) return updNum(probed) >= updNum(shown) ? probed : shown;
        return shown || probed || '';
    };
    // v285 (Main 03:23): a new build can already be installed AND active behind this page before the tap - then there
    // is no waiting worker. Its cache being complete (version.js inside says this version, index.html present) is what
    // says the update really landed, so the tap reloads onto it instead of reporting a failure.
    const updCacheOK = async v => {
        try {
            if (!v || !(await caches.has('sc-' + v))) return false;
            const c = await caches.open('sc-' + v);
            const a = await c.match('./js/version.js'), b = await c.match('./index.html');
            if (!a || !b) return false;
            const t = await a.text();
            return t.indexOf("'" + v + "'") >= 0 || t.indexOf('"' + v + '"') >= 0;
        } catch (_) { return false; }
    };
    function goUpdate() {
        window.SC_updTap = true;
        let fired = false;
        const say = s => { try { window.SC_toast(window.SC_tv(s, { v: window.SC_VERSION }), 12000); } catch (_) {} };
        const fail = s => {
            if (fired) return; fired = true;
            try { window.SC_reloadForUpdate = null; } catch (_) {}
            try { window.SC_updTap = false; } catch (_) {}
            try { sessionStorage.removeItem('sc_upd_want'); } catch (_) {}
            say(s);
        };
        const land = () => {
            if (fired) return; fired = true;
            try { window.SC_reloadForUpdate = null; } catch (_) {}
            try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {}
            const r = SC_reloadOnce(null, true);
            if (r === false) fail(UPD_FAIL);
        };
        // the version we are moving to, from the network probe (never the cache)
        const target = () => (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => {
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            return m && m[1] ? m[1] : (window.SC_updAvail || '');
        }).catch(() => window.SC_updAvail || '');
        const installed = w => new Promise(res => {
            if (!w) return res(null);
            if (w.state === 'installed' || w.state === 'activated') return res(w);
            const t = setTimeout(() => res(w.state === 'installed' ? w : null), 30000);
            w.addEventListener('statechange', () => { if (w.state === 'installed' || w.state === 'activated') { clearTimeout(t); res(w); } });
        });
        // resolves true only when a DIFFERENT worker took control of this page
        const controlled = before => new Promise(res => {
            const t0 = Date.now();
            const poll = () => {
                let c = null; try { c = navigator.serviceWorker.controller; } catch (_) {}
                if (c && c !== before) return res(true);
                if (Date.now() - t0 > 20000) return res(false);
                setTimeout(poll, 250);
            };
            poll();
        });
        navigator.serviceWorker.getRegistration().then(async reg => {
            if (!reg) return fail(UPD_NONE);
            const before = navigator.serviceWorker.controller;
            let w = reg.waiting || (reg.installing ? await installed(reg.installing) : null);
            if (!w) {
                try { await reg.update(); } catch (_) {}
                w = reg.waiting || (reg.installing ? await installed(reg.installing) : null);
            }
            if (!w) {
                // v285: the new build may already be the one running behind this page (its worker activated before the
                // tap). If its cache is complete and the network serves it, reload onto it - that is a finished update.
                const live = await target();
                if (live && live !== (window.SC_VERSION || '') && await updCacheOK(live)) {
                    try { sessionStorage.setItem('sc_upd_want', live); } catch (_) {}
                    return land();
                }
                return fail(UPD_NONE);
            }
            const want = updPick(window.SC_updAvail, await target());
            try { if (want) sessionStorage.setItem('sc_upd_want', want); } catch (_) {}
            const sw = controlled(before);
            // ONE owner for the reload: control.js already reloads on controllerchange when a tap is in flight,
            // so it is pointed at this same step. Without that the tap would reload twice (once from each).
            try { window.SC_reloadForUpdate = land; } catch (_) {}
            try { w.postMessage({ type: 'SKIP_WAITING' }); } catch (_) { return fail(UPD_FAIL); }
            if (!(await sw)) return fail(UPD_FAIL);
            land();
        }).catch(() => fail(UPD_FAIL));
    }
    function apply(reg) {
        pending = true;
        /* v3910 (owner 26 Dec 17:29): NO bar, ever. The update starts only from the Update icon, which already carries a
           small red dot when a new version is available (home.js: window.SC_updAvail). Nothing covers or shifts any button. */
        try { window.SC_updAvail = window.SC_updAvail || 'new'; } catch (_) { }
        try { if (window.SC_homeRender) window.SC_homeRender(); } catch (_) { }
        return;

        if (document.getElementById('scNewVerBar')) return;
        try { if (localStorage.getItem('sc_upd_bar_gone') === String(window.SC_updAvail || window.SC_VERSION || '')) return; } catch (_) { }
        const bar = document.createElement('div'); bar.id = 'scNewVerBar';
        bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#1f6feb;color:#fff;padding:10px 12px;font:bold 14px system-ui,sans-serif;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        const sp = document.createElement('span'); sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة' : 'A new version is ready';
        // Play compliance: disclose the download size BEFORE the user starts the download.
        try {
            fetch('config/updates.json?_=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(c => {
                const mb = c && c.updateBytes ? Math.round(c.updateBytes / 1048576) : 0;
                if (mb > 0) sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة: التنزيل ' + mb + ' ميجا' : 'New version ready: download ' + mb + ' MB';
            }).catch(() => {});
        } catch (_) {}
        const bt = document.createElement('button'); bt.textContent = 'UPDATE'; bt.style.cssText = 'min-height:44px;padding:0 16px;border:1px solid #30363d;border-radius:8px;background:#238636;color:#fff;font-weight:bold;';
        bt.onclick = () => {
            bt.textContent = '...';
            if (window.SC_dirty && !window.SC_updOK) { window.SC_askSave(() => { window.SC_updOK = true; bt.onclick(); }, null); bt.textContent = 'UPDATE'; return; }
            goUpdate();
        };
        bar.appendChild(sp); bar.appendChild(bt); document.body.appendChild(bar);
        try { window.SC_placeVerBar && window.SC_placeVerBar(bar); } catch (_) { }
        try { bar.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('button')) return; try { localStorage.setItem('sc_upd_bar_gone', String(window.SC_updAvail || window.SC_VERSION || '')); } catch (_) { } bar.remove(); }); } catch (_) { }
    }
    try { window.SC_showVerBar = apply; } catch (_) { }
    function watch(reg) {
        regRef = reg;
        if (reg.waiting) apply(reg);
        reg.addEventListener('updatefound', () => {
            const nw = reg.installing; if (!nw) return;
            nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) apply(reg); });
        });
    }
    // v179: the service worker activates itself (skipWaiting), so there is often NO waiting worker: tell the open page that a new version is already active and let him reload when it suits him (asks to save first).
    let hadCtl = !!navigator.serviceWorker.controller; // false on the very first visit: the first take-over is the install itself, not an update
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadCtl) { hadCtl = true; return; }
        if (window.SC_updTap || document.getElementById('scNewVerBar')) return;
        pending = true;
        try { window.SC_updAvail = window.SC_updAvail || 'new'; } catch (_) { }
        try { if (window.SC_homeRender) window.SC_homeRender(); } catch (_) { }
        return;
        const bar = document.createElement('div'); bar.id = 'scNewVerBar';
        bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#1f6feb;color:#fff;padding:10px 12px;font:bold 14px system-ui,sans-serif;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        const sp = document.createElement('span'); sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة' : 'A new version is ready';
        const bt = document.createElement('button'); bt.textContent = 'UPDATE'; bt.style.cssText = 'min-height:44px;padding:0 16px;border:1px solid #30363d;border-radius:8px;background:#238636;color:#fff;font-weight:bold;font-size:14px;';
        bt.onclick = () => {
            if (window.SC_dirty && !window.SC_updOK && window.SC_askSave) { window.SC_askSave(() => { window.SC_updOK = true; bt.onclick(); }, null); return; }
            window.SC_updTap = true; bt.textContent = '...';
            // a new worker already took control here: reload onto it, forced, and check the version that comes back
            const go = () => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} SC_reloadOnce(null, true); };
            (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => { const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/); const w = updPick(window.SC_updAvail, m && m[1] ? m[1] : ''); if (w) { try { sessionStorage.setItem('sc_upd_want', w); } catch (_) {} } }).catch(() => {}).then(go);
        };
        bar.appendChild(sp); bar.appendChild(bt); document.body.appendChild(bar);
        try { window.SC_placeVerBar && window.SC_placeVerBar(bar); } catch (_) { }
        try { bar.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('button')) return; try { localStorage.setItem('sc_upd_bar_gone', String(window.SC_updAvail || window.SC_VERSION || '')); } catch (_) { } bar.remove(); }); } catch (_) { }
    });
    navigator.serviceWorker.getRegistration().then(reg => { if (reg) watch(reg); }).catch(() => {});
    // v252: the bar must appear from a WAITING worker (a new version never activates itself any more),
    // so attach to the ready registration as well and re-check for a waiting worker on every check.
    try { navigator.serviceWorker.ready.then(reg => watch(reg)).catch(() => {}); } catch (_) {}
    const check = () => {
        // cheap probe only: read js/version.js (a few hundred bytes), never the app itself
        (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => {
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (m && m[1] && m[1] !== window.SC_VERSION) { window.SC_updAvail = m[1]; try { if (window.SC_homeRefresh) SC_homeRefresh(); } catch (_) {} apply(null); }
        }).catch(() => {});
        navigator.serviceWorker.getRegistration().then(reg => {
            if (!reg) return;
            if (!regRef) watch(reg);
            if (reg.waiting) apply(reg);           // a version is already waiting: show the bar, never activate it
        }).catch(() => {});
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    setInterval(check, 5 * 60 * 1000);
    // v263+2 (Main 05:44): the check also runs once at boot, 1.2 s after load, so a release published while the app
    // was closed shows its bar on the first screen instead of waiting for a foreground return or five minutes. It is
    // one fetch of js/version.js after the first paint, so the first seconds of the app are not held up.
    const bootCheck = () => setTimeout(() => { try { check(); } catch (_) { } }, 1200);
    if (document.readyState === 'complete') bootCheck(); else window.addEventListener('load', bootCheck);
    // v260: after an update reload, confirm the version really changed. Coming back on the old version is
    // reported and the bar comes back; it is never left looking like a finished update.
    (function verifyLanded() {
        let want = null;
        try { want = sessionStorage.getItem('sc_upd_want'); sessionStorage.removeItem('sc_upd_want'); } catch (_) {}
        if (!want) return;
        const say = () => {
            let now = ''; try { now = window.SC_VERSION; } catch (_) {}
            if (now === want) return;
            try { window.SC_toast(window.SC_tv(UPD_FAIL, { v: now }), 12000); } catch (_) {}
            try { window.SC_updTap = false; } catch (_) {}
            try { apply(null); } catch (_) {}
        };
        if (document.readyState === 'complete') setTimeout(say, 1500);
        else window.addEventListener('load', () => setTimeout(say, 1500));
    })();
    window.SC_checkUpdate = check;
})();
