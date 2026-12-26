// JannahCAD - VERSION + RELIABLE UPDATE (additive). Version is bumped together with sw.js CACHE_NAME on every deploy.
window.SC_VERSION = 'v3925';
// APK only: tell the Android shell which version is installed AND complete in the service-worker cache, so offline start never falls back to an older bundled copy. Never runs in a browser (no SCAndroid).
try { if (window.SCAndroid && typeof window.SCAndroid.setAppVer === 'function' && window.caches) { const __v = window.SC_VERSION, __t = () => caches.has('sc-' + __v).then(ok => { if (!ok) return; /* complete only if EVERY file listed in sw.js APP_FILES is in this version's cache (install tolerates failed files) */ return fetch('sw.js', { cache: 'no-store' }).then(r => r.text()).then(src => { const m = /APP_FILES\s*=\s*\[([\s\S]*?)\]/.exec(src); if (!m) return; const list = (m[1].match(/'[^']+'/g) || []).map(s => s.slice(1, -1)); if (!list.length) return; return caches.open('sc-' + __v).then(c => Promise.all(list.map(u => c.match(u)))).then(r => { if (r.every(Boolean)) window.SCAndroid.setAppVer(__v); }); }); }).catch(() => { }); window.addEventListener('load', () => setTimeout(__t, 4000)); } } catch (_) { }
(function () {
    const V = window.SC_VERSION;
    // visible version: in the title bar and on the splash
    function tag() {
        const t = document.querySelector('.app-title');
        if (t && !document.getElementById('scVerTag')) {
            const s = document.createElement('span'); s.id = 'scVerTag'; s.textContent = ' ' + V;
            s.style.cssText = 'font-size:11px;color:#58a6ff;border:1px solid #30363d;border-radius:10px;padding:3px 8px;margin-left:6px;cursor:pointer;';
            s.onclick = openVer; t.appendChild(s);
        }
        const sp = document.getElementById('scSplash');
        if (sp && !document.getElementById('scSplVer')) { const d = document.createElement('div'); d.id = 'scSplVer'; d.style.cssText = 'margin-top:8px;font:12px system-ui,sans-serif;color:#6e7681;'; d.textContent = 'Version ' + V; sp.appendChild(d); }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tag); else tag();

    // nuclear update: unregister service workers, clear the APP caches (never sc-vendor / sc-share), reload from the network
    window.SC_updateNow = async function (opts) {
        // v259 (Main, 06:30): the 15 s reload guard must never swallow a TAP. Every user-facing update button passes
        // {force:true} and always runs the whole update (save, cache cleanup, reload). Only an unforced call keeps the
        // guard, which is there to stop automatic reload loops - never a deliberate update.
        const force = !!(opts && opts.force);
        if (!force) { try { if (Date.now() - (+sessionStorage.getItem('sc_rl') || 0) < 15000) return; } catch (_) {} }
        // v259 (Main, 06:15): the old code wrote a backup ONLY under 3000 items, so a large drawing was updated with
        // nothing saved. Now the project is saved in every case through saveProjectLocal, which is the drawings.js path:
        // for a big drawing it starts the device-storage write immediately, and SC_reloadOnce (wrapped there since v255)
        // flushes and waits for that write, and refuses to reload if it failed. A failed small-drawing save stops here.
        window.SC_saveOK = undefined;
        // v259 (adversarial pass, 07:35): a storage write can also THROW (quota, private mode) instead of returning a
        // false flag - in that case SC_saveOK is never written, so a thrown save counts as a failed save too.
        let saveThrew = false;
        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { saveThrew = true; }
        if (saveThrew || window.SC_saveOK === false) { try { if (window.SC_toast) window.SC_toast('\u2716 ' + (window.SC_t ? window.SC_t('Update cancelled: the project could not be saved. Nothing was changed.') : 'Update cancelled: the project could not be saved. Nothing was changed.'), 12000); } catch (_) {} return; }
        try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } catch (_) {}
        // v259 (Main, 06:15): app caches only. sc-vendor (18 MB of drawing libraries) and sc-share are version
        // independent - sw.js's own cleanup already skips them - and deleting them made every update re-download 18 MB.
        try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k !== 'sc-vendor' && k !== 'sc-share').map(k => caches.delete(k))); } catch (_) {}
        // v259 (Main, 06:25): a deliberate update must never be swallowed by the 15 s reload guard (sc_rl). The guard
        // exists to stop reload loops; this reload is the one the user asked for, so the window is cleared first.
        try { sessionStorage.removeItem('sc_rl'); } catch (_) {}
        SC_reloadOnce(location.pathname + '?u=' + Date.now());
    };
    function openVer() {
        if (document.getElementById('scVerDlg')) return;
        const d = document.createElement('div'); d.id = 'scVerDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(86vw,320px);color:#e6edf3;text-align:center;">' +
            '<div style="font-size:17px;font-weight:bold;">JannahCAD ' + V + '</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;">تحديث الآن يمسح الذاكرة المؤقتة ويعيد التحميل (يُحفظ عملك أولاً). / Update now clears the cache and reloads (your work is saved first).</div>' +
            '<button id="scVerUp" style="width:100%;min-height:48px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">تحديث الآن / Update now</button>' +
            '<button id="scVerX" style="width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:15px;">إغلاق / Close</button></div>';
        document.body.appendChild(d);
        document.getElementById('scVerX').onclick = () => d.remove();
        document.getElementById('scVerUp').onclick = () => { document.getElementById('scVerUp').textContent = '...'; window.SC_updateNow({force:true}); };
    }
    window.SC_openVersion = openVer;
    // after an update: say so once (the page reloads by itself, so without this the owner never sees that it updated)
    try {
        const lv = localStorage.getItem('SC_lastVer');
        if (lv && lv !== V) setTimeout(() => { try { window.SC_notify && window.SC_notify.show(window.SC_one ? window.SC_one('تم التحديث', 'Updated') : 'Updated', window.SC_one ? window.SC_one('JannahCAD من ' + lv + ' إلى ' + V, 'JannahCAD ' + lv + ' to ' + V) : ('JannahCAD ' + lv + ' to ' + V), 'ok'); } catch (_) {} }, 7500);
        localStorage.setItem('SC_lastVer', V);
    } catch (_) {}

    // a new service worker took control (skipWaiting): reload now if idle, otherwise show a banner
    let shown = false;
    window.SC_reloadForUpdate = function () {
        const idle = () => {
            try {
                if (activeTool !== 'select' && activeTool !== 'pan') return false;
                if (stepPoints.length) return false;
                const m = document.getElementById('universalModal'); if (m && getComputedStyle(m).display !== 'none') return false;
            } catch (_) {}
            return true;
        };
        const _netUrl = () => location.pathname + '?u=' + Date.now();
        // v259 (adversarial pass, 07:39): this path reloads too (the new worker took control), so it obeys the same rule
        // as SC_updateNow: a save that fails - by throwing or by setting SC_saveOK false - means no reload, and the user
        // is told. Otherwise a storage-full phone would reload straight over unsaved work.
        const saveFirst = () => {
            window.SC_saveOK = undefined;
            let threw = false;
            try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { threw = true; }
            if (!threw && window.SC_saveOK !== false) return true;
            try { if (window.SC_toast) window.SC_toast('\u2716 ' + (window.SC_t ? window.SC_t('Update postponed: the project could not be saved. Nothing was changed.') : 'Update postponed: the project could not be saved. Nothing was changed.'), 14000); } catch (_) {}
            return false;
        };
        if (idle()) { if (!saveFirst()) return; SC_reloadOnce(_netUrl()); return; }
        if (shown) return; shown = true;
        const b = document.createElement('div');
        b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#1f6feb;color:#fff;padding:12px;font-size:14px;font-weight:bold;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        b.innerHTML = '<span>إصدار جديد، اضغط للتحديث / New version, tap to update</span><button style="min-height:44px;padding:0 16px;border:0;border-radius:8px;background:#21262d;color:#e6edf3;border:1px solid #30363d;font-weight:bold;">UPDATE</button>';
        b.querySelector('button').onclick = () => { if (!saveFirst()) return; SC_reloadOnce(_netUrl()); };
        document.body.appendChild(b);
    };
})();
