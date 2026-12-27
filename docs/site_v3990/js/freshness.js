// SurveyCAD Pro v43 - FRESHNESS (additive). Fixes a stale build staying on screen (e.g. app kept alive in the Android WebView):
// on start and every time the app returns to the foreground, read the live js/version.js (no-store), and if it is newer
// than the running one, update the service worker, save the project, and reload at a safe moment.
(function () {
    ['touchstart', 'mousedown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { window.__scLastTouch = Date.now(); }, true));
    let busy = false;
    function safe() {
        try {
            if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') return false;
            if (typeof stepPoints !== 'undefined' && stepPoints.length > 0) return false;
            const m = document.getElementById('universalModal'); if (m && getComputedStyle(m).display !== 'none') return false;
        } catch (_) {}
        return true;
    }
    async function check() {
        // v286 (Main 04:06): the check now REPORTS its outcome. Before, a failed or offline check returned silently and the
        // Home Update button then said "You have the latest version" - a claim nothing had verified.
        if (busy) return 'busy';
        if (!navigator.onLine) { window.SC_updCheck = 'offline'; return 'offline'; }
        busy = true;
        try {
            const t = await (window.SC_verText ? window.SC_verText() : (await fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' })).text());
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (!m) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
            if (m[1] === window.SC_VERSION) {
                // v292 (Main 05:47): the running build matching the live version file is NOT a finished check - the release
                // feed (config/updates.json) is the other half. When the feed fails while the device is online, say the
                // check could not be done instead of claiming "You have the latest version". The update logic itself is
                // untouched: nothing is applied or downloaded from here either way.
                let feedOk = true;
                try {
                    let r = await fetch('config/updates.json?_=' + Date.now(), { cache: 'no-store' });
                    if (!r || !r.ok) { const r2 = await fetch('updates.json?_=' + Date.now(), { cache: 'no-store' }); feedOk = !!(r2 && r2.ok); }
                } catch (_) { feedOk = false; }
                if (!feedOk) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
                window.SC_updCheck = 'ok'; busy = false; return 'ok';
            }
            try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (_) {}
            // visible at once, whatever the app is doing: a bar with an UPDATE button (the dialog below follows when it is safe)
            window.SC_updCheck = 'ok'; window.SC_updAvail = m[1]; try { if (window.SC_homeRefresh) SC_homeRefresh(); } catch (_) { }
            const go = () => {
                if (document.getElementById('scNewVerDlg')) return;
                if (Date.now() < (+localStorage.getItem('sc_upd_snooze') || 0)) { busy = false; return; }
                if (!safe() || Date.now() - (window.__scLastTouch || 0) < 4000) return setTimeout(go, 3000);
                // v252: NEVER update on its own. The user taps UPDATE or Update now; nothing else applies a new version.
                const d = document.createElement('div'); d.id = 'scNewVerDlg';
                d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
                d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(88vw,330px);color:#e6edf3;text-align:center;">' +
                    '<div style="font-size:17px;font-weight:bold;color:#58a6ff;">تحديث جديد / New update</div>' +
                    '<div style="font-size:13px;margin:10px 0;">' + window.SC_VERSION + ' → ' + m[1] + '<br><span style="font-size:11px;color:#8b949e;">يُحفظ عملك أولاً / Your work is saved first</span></div>' +
                    '<button id="scNvUp" style="width:100%;min-height:48px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">تحديث الآن / Update now</button>' +
                    '<button id="scNvLater" style="width:100%;min-height:44px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;">لاحقاً / Later</button>' +
                    '<div id="scNvSt" style="font-size:12px;margin-top:8px;min-height:16px;color:#8b949e;"></div></div>';
                document.body.appendChild(d);
                document.getElementById('scNvLater').onclick = () => { d.remove(); localStorage.setItem('sc_upd_snooze', String(Date.now() + 30 * 60000)); busy = false; };
                // v283 (Main 02:22): the tap shows its own state, activates the waiting worker, reloads only when the
                // NEW worker really controls the page, and says so when it fails. Nothing is deleted before that.
                const upBtn = document.getElementById('scNvUp');
                let started = false;
                const nvSay = (t, col) => { const el = document.getElementById('scNvSt'); if (el) { el.textContent = t; el.style.color = col || '#8b949e'; } };
                const nvFail = (t) => {
                    started = false; try { window.SC_updTap = false; } catch (_) {}
                    upBtn.disabled = false; upBtn.textContent = 'إعادة المحاولة / Try again';
                    upBtn.style.background = '#da3633';
                    nvSay(t, '#ff7b72');
                };
                const nvStart = async () => {
                    if (started) return; started = true;
                    upBtn.disabled = true; upBtn.textContent = 'جاري التحديث… / Updating…';
                    upBtn.style.background = '#1f6feb';
                    nvSay('انتظر: يتم تحميل النسخة الجديدة والتأكد منها…');
                    try { window.SC_updTap = true; } catch (_) {}
                    let done = false;
                    const land = () => {
                        if (done) return; done = true;
                        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {}
                        nvSay('تم التحديث. جاري إعادة التحميل…', '#3fb950');
                        setTimeout(() => { try { location.replace(location.pathname + '?u=' + Date.now()); } catch (_) { try { location.reload(); } catch (_) {} } }, 250);
                    };
                    navigator.serviceWorker.addEventListener('controllerchange', land);
                    setTimeout(() => { if (!done) { done = true; nvFail('فشل التحديث — لا يزال على ' + (window.SC_VERSION || '') + '، ولم يتغير شيء.'); } }, 20000);
                    // v285 (Main 03:23): the new worker can already be ACTIVE before the tap (nothing is waiting then,
                    // and the old cache is already gone). That state is not a failure: the new build is here, so the tap
                    // reloads onto it and the version check confirms it. Only a tap with NO new build anywhere fails.
                    const nvLive = async () => {
                        try {
                            const t = await fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text());
                            const q = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/); return q ? q[1] : '';
                        } catch (_) { return ''; }
                    };
                    const nvCacheOK = async v => {
                        try {
                            if (!v || !(await caches.has('sc-' + v))) return false;
                            const c = await caches.open('sc-' + v);
                            const a = await c.match('./js/version.js'), b = await c.match('./index.html');
                            if (!a || !b) return false;
                            const t = await a.text();
                            return t.indexOf("'" + v + "'") >= 0 || t.indexOf('"' + v + '"') >= 0;
                        } catch (_) { return false; }
                    };
                    const nvGo = v => {
                        if (done) return; done = true;
                        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {}
                        try { sessionStorage.setItem('sc_upd_want', v); } catch (_) {}
                        nvSay('النسخة الجديدة جاهزة. جاري إعادة التحميل…', '#3fb950');
                        setTimeout(() => { try { location.replace(location.pathname + '?u=' + Date.now()); } catch (_) { try { location.reload(); } catch (_) {} } }, 250);
                    };
                    try {
                        const reg = await navigator.serviceWorker.getRegistration();
                        if (!reg) return nvFail('لا يوجد تحديث جاهز، ولم يتغير شيء.');
                        let w = reg.waiting;
                        if (!w) {
                            try { await reg.update(); } catch (_) {}
                            await new Promise(r => setTimeout(r, 3000));
                            w = reg.waiting;
                        }
                        if (w) {
                            try { sessionStorage.setItem('sc_upd_want', m[1]); } catch (_) {}
                            w.postMessage({ type: 'SKIP_WAITING' });
                            return;
                        }
                        const live = (await nvLive()) || m[1];
                        if (live && live !== (window.SC_VERSION || '') && await nvCacheOK(live)) return nvGo(live);
                        return nvFail('فشل تحميل النسخة الجديدة — لا يزال على ' + (window.SC_VERSION || '') + '، والكاش القديم زي ما هو.');
                    } catch (_) { nvFail('فشل التحديث، ولم يتغير شيء.'); }
                };
                // a real touch can be swallowed before it becomes a click: listen to all three
                upBtn.addEventListener('pointerup', e => { e.preventDefault(); nvStart(); });
                upBtn.addEventListener('touchend', e => { e.preventDefault(); nvStart(); });
                upBtn.onclick = nvStart;
                // capture on the dialog root too: a touch some other handler swallows still starts the update
                ['pointerup', 'touchend', 'click'].forEach(ev => d.addEventListener(ev, e => {
                    const t = e.target;
                    if (t && t.closest && t.closest('#scNvUp')) { try { e.preventDefault(); } catch (_) {} nvStart(); }
                }, true));
            };
            go();
        } catch (_) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
        return window.SC_updCheck || 'ok';
    }
    window.SC_checkFresh = check;
    // v146: version number visible on the drawing screen (small, bottom-left above the command bar)
    setInterval(() => { try { let v = document.getElementById('scVerTag'); if (!v) { v = document.createElement('div'); v.id = 'scVerTag'; v.style.cssText = 'position:fixed;left:6px;bottom:48px;z-index:59;font:10px system-ui,sans-serif;color:#8b949e;opacity:.75;pointer-events:none'; document.body.appendChild(v); } const ua = window.SC_updAvail; const t = ua ? ((window.SC_t ? window.SC_t('\u2B06 Update') : '\u2B06 Update') + ' ' + ua) : String(window.SC_VERSION || ''); if (v.textContent !== t) v.textContent = t; v.style.pointerEvents = ua ? 'auto' : 'none'; v.style.color = ua ? '#fff' : '#8b949e'; v.style.background = ua ? '#d29922' : 'transparent'; v.style.padding = ua ? '3px 8px' : '0'; v.style.borderRadius = '10px'; v.style.opacity = ua ? '1' : '.75'; v.onclick = ua ? (() => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { } if (window.SC_updateNow) SC_updateNow({force:true}); else location.reload(); }) : null; const home = document.getElementById('scHome'); v.style.display = ''; } catch (_) { } }, 2000);
    window.addEventListener('load', () => setTimeout(check, 2500));
    setInterval(() => { if (!document.hidden) check(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    window.addEventListener('pageshow', () => setTimeout(check, 500));
})();
// v146: command option strip (Pick / E,N,Z / Point ID / Dist+Az / FINISH / X) sits at the TOP, under the yellow prompt box, with the red X at the LEFT end. Same for every command.
(function () {
    const st = document.createElement('style');
    st.textContent = '#scOptBar .sc-opt-row{overflow:hidden!important;gap:2px!important}#scOptBar .sc-opt-row>button{flex:1 1 0!important;min-width:44px!important;padding:1px 1px!important;font-size:8.6px!important;letter-spacing:-.2px;line-height:1.1!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center;overflow:hidden}body.sc-dock #scOptBar,#scOptBar{flex-wrap:nowrap!important;overflow:hidden}body.sc-dock #scOptBar .sc-opt-row,#scOptBar .sc-opt-row{flex-wrap:nowrap!important;overflow-x:auto!important}#scOptBar .sc-opt-btn{white-space:nowrap}#scOptBar .sc-opt-cancel{order:-2!important}#scOptBar .sc-opt-lbl{order:-1!important}#scOptBar .sc-opt-row{order:0}#scOptBar .sc-opt-btn,body.sc-dock #scOptBar button{min-height:44px!important}#scOptBar .sc-opt-coll{order:5}#scOptBar .sc-opt-fin{order:4}';
    document.head.appendChild(st);
    function pos() {
        try {
            const b = document.getElementById('scOptBar'); if (!b || getComputedStyle(b).display === 'none') return;
            if (window.SC_optBarDown && Date.now() - window.SC_optBarDown < 700) return; // never move the bar under a finger
            const W = document.documentElement.clientWidth || innerWidth;
            // docked just above the tab strip / command line so the middle of the map stays free for taps
            const lowEl = document.getElementById('scDwgTabs') || document.getElementById('scCmdBar');
            let bot = 46;
            if (lowEl && lowEl.getBoundingClientRect().height > 0) bot = Math.round(innerHeight - lowEl.getBoundingClientRect().top + 4);
            const land = W > innerHeight && innerHeight <= 520;
            /* v3515 (reviewer 19 Dec): at 320 the fourth chip (Dist+Az) ended 25 px outside the screen because the bar
               kept 62 px margins on both sides for the landscape tool column. In portrait with the dock layout the bottom
               band holds nothing on either side, so the bar takes the full width (6 px margins, the same value its own CSS
               already declares) and the four chips fit inside it - no size, no gap and no order of a chip changes. */
            const _dockP = !land && document.body.classList.contains('sc-dock');
            const L = land ? 116 : (_dockP ? 6 : 62); const R = land ? 74 : (_dockP ? 6 : 62);   // landscape: clear of the left tool column and the right buttons
            if (land) { // v255: ID POINT / DIST buttons sit in the same band in landscape: lift the bar above them (the test is on the base position, so it cannot flip back and forth)
                try {
                    const bh = b.getBoundingClientRect().height, baseTop = innerHeight - bot - bh; let ft = null;
                    document.querySelectorAll('.fab-container .fab-btn').forEach(f => { if (f.id === 'scFabGps') return; const r = f.getBoundingClientRect(); if (r.width > 0 && r.right > L && r.left < W - R && r.bottom > baseTop && r.top < innerHeight - bot) ft = ft === null ? r.top : Math.min(ft, r.top); });
                    if (ft !== null) bot = Math.round(innerHeight - ft + 4);
                } catch (_) { }
            }
            [['top', 'auto'], ['bottom', bot + 'px'], ['left', L + 'px'], ['right', R + 'px']].forEach(x => { if (b.style.getPropertyValue(x[0]) !== x[1]) b.style.setProperty(x[0], x[1], 'important'); });
            b.style.setProperty('z-index', '70', 'important');
        } catch (_) { }
    }
    setInterval(pos, 150);
})();

// v255 (interim): after a live portrait->landscape rotation the portrait-style quick row (Zoom All / Undo / Redo / Redraw / Snap / GPS) stays across the top.
// While that row is showing in landscape, the yellow prompt and the toast sit just under it instead of on top of it. Display offset only, nothing is moved or rebuilt.
(function () {
    function fix() {
        try {
            const W = document.documentElement.clientWidth || innerWidth;
            const land = W > innerHeight && innerHeight <= 520;
            const u = document.getElementById('tbUndo'), g = document.getElementById('scFabGps');
            const p = document.getElementById('scPrompt'), t = document.getElementById('scToastHost');
            let bottom = 0;
            if (land && u && g) { const a = u.getBoundingClientRect(), c = g.getBoundingClientRect(); if (a.width > 0 && c.width > 0 && a.top < 140 && c.top < 140) bottom = Math.round(Math.max(a.bottom, c.bottom)); }
            const set = (el, v) => { if (!el) return; if (v) { const s = v + 'px'; if (el.style.getPropertyValue('top') !== s) el.style.setProperty('top', s, 'important'); el.setAttribute('data-sc-below-row', '1'); } else if (el.getAttribute('data-sc-below-row')) { el.style.removeProperty('top'); el.removeAttribute('data-sc-below-row'); } };
            set(p, bottom ? bottom + 4 : 0);
            set(t, bottom ? bottom + 4 + ((p && p.getBoundingClientRect().height) || 40) + 4 : 0);
        } catch (_) { }
    }
    setInterval(fix, 300);
})();

// v283 (Mando 02:01): on a narrow phone the command-bar hint is cut at a word boundary so it stays ONE
// readable line at 11px - never an 8px line and never a clipped 3-line column. Full text comes back above 340px.
(function () {
    var MAXW = 340, busy = false;
    function fit() {
        var el = document.querySelector('#scCmdBar .pr');
        if (!el || busy) return;
        var full = el.textContent || '';
        if (innerWidth > MAXW) {
            /* v3422: the size of this label has one owner, prFit (fittext.js). Removing the property here every 2 s
               was what reopened the 8.25 / 11 px fight: the removal painted 11 px until prFit shrank it again. */
            if (el.dataset.full && full !== el.dataset.full) { busy = true; el.textContent = el.dataset.full; busy = false; }
            return;
        }
        el.style.setProperty('font-size', '11px', 'important');
        el.style.setProperty('font-size', '11px', 'important');
        if (el.dataset.full === full) return;          // this is already our shortened line
        if (!full.trim()) return;
        el.dataset.full = full;
        var avail = Math.floor(el.clientWidth || el.getBoundingClientRect().width);
        if (!avail) return;
        var words = full.split(/(\s+)/), best = '';
        busy = true;
        for (var i = 1; i <= words.length; i++) {
            var cand = words.slice(0, i).join('');
            el.textContent = cand + '\u2026';
            if (el.scrollWidth > avail) break;
            best = cand;
        }
        el.textContent = (best || words[0]) + '\u2026';
        busy = false;
    }
    function boot() {
        var bar = document.getElementById('scCmdBar');
        if (bar && window.MutationObserver) {
            new MutationObserver(function () { fit(); }).observe(bar, { subtree: true, childList: true, characterData: true });
        }
        fit();
        window.addEventListener('resize', fit);
        window.addEventListener('orientationchange', function () { setTimeout(fit, 400); });
        setInterval(fit, 2000);
    }
    if (document.readyState === 'complete') setTimeout(boot, 800); else window.addEventListener('load', function () { setTimeout(boot, 800); });
})();

// v283 (Main 02:22): text inside a button must stay inside the button. Every button is fitted on load, on resize,
// when a dialog opens and after language/layout changes: two lines first, then the font shrinks to a floor of 8px.
(function () {
    var MINFS = 8, busy = false;
    function bad(b) {
        var q = b.getBoundingClientRect(); if (!q.width || !q.height) return false;
        var cs = getComputedStyle(b);
        var padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
        var padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
        var r = document.createRange(); r.selectNodeContents(b);
        var t = r.getBoundingClientRect();
        if (t.width > 0 && (t.right > q.right - padR + 1 || t.left < q.left + padL - 1)) return true;
        if (t.height > 0 && (t.bottom > q.bottom - padB + 1 || t.top < q.top + padT - 1)) return true;
        return b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1;
    }
    function fit(b) {
        try {
            if (!b.getClientRects().length || !(b.textContent || '').trim()) return;
            var cs = getComputedStyle(b);
            if (cs.display === 'none' || cs.visibility === 'hidden') return;
            if (!b.dataset.scF0) { b.dataset.scF0 = (parseFloat(cs.fontSize) || 12).toFixed(2); b.dataset.scW0 = cs.whiteSpace; b.dataset.scLh0 = cs.lineHeight; }
            var base = parseFloat(b.dataset.scF0);
            b.style.fontSize = base + 'px';
            if (!bad(b)) return;
            b.style.whiteSpace = 'normal'; b.style.overflowWrap = 'normal'; b.style.lineHeight = '1.12';
            if (!bad(b)) return;
            var minfs = (b.closest && b.closest('#universalModal,.sc-hm-dlg')) ? 10 : MINFS; // v286 (Main 04:00): a dialog button never goes below 10 px
            for (var fs = base - 0.5; fs >= minfs; fs -= 0.5) {
                b.style.fontSize = fs + 'px';
                if (!bad(b)) return;
            }
            // v286 (review, 240 px): a word is never broken to make it fit. Only when even the 8 px floor is not enough
            // is a break allowed, so "Delete" can never become "Delet/e".
            b.style.overflowWrap = 'anywhere';
            if (!bad(b)) return;
        } catch (_) {}
    }
    function all() {
        if (busy) return; busy = true;
        try {
            var list = document.querySelectorAll('button, .m-btn, .sc-hm-btn, .sc-hm-opt, .sc-opt-btn');
            for (var i = 0; i < list.length; i++) fit(list[i]);
        } catch (_) {}
        busy = false;
    }
    function deb() { clearTimeout(window.__scFitT); window.__scFitT = setTimeout(all, 150); }
    function boot() {
        all();
        window.addEventListener('resize', deb);
        window.addEventListener('orientationchange', function () { setTimeout(all, 500); });
        if (window.MutationObserver) new MutationObserver(deb).observe(document.body, { childList: true, subtree: true });
        setInterval(all, 2000);
    }
    if (document.readyState === 'complete') setTimeout(boot, 1200); else window.addEventListener('load', function () { setTimeout(boot, 1200); });
})();

// v285 (review): the new service worker says when it is really active. On that signal (and on controllerchange)
// the page reloads onto it - but ONLY while the user's tap is in flight: a new version still never applies itself.
(function () {
    if (!('serviceWorker' in navigator)) return;
    let done = false;
    const tapped = () => { try { return !!(sessionStorage.getItem('sc_upd_want') || window.SC_updTap); } catch (_) { return !!window.SC_updTap; } };
    const go = () => {
        if (done || !tapped()) return;
        done = true;
        try { if (window.SC_reloadOnce) { window.SC_reloadOnce(location.pathname + '?u=' + Date.now(), true); return; } } catch (_) {}
        location.replace(location.pathname + '?u=' + Date.now());
    };
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'UPD_ACTIVE') go(); });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (tapped()) go(); });
})();
