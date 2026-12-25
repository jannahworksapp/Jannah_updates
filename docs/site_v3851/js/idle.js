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
