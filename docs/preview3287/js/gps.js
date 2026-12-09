// SurveyCAD Pro - GPS ENGINE + GPS TEST SCREEN (additive; replaces toggleOfflineGPS / locateMe behavior only for robustness).
// Why: many Android browsers (Mi Browser, Via, UC, in-app WebView) fail high-accuracy fixes with code 2/3,
// or lack the Permissions API. We never depend on permissions.query: getCurrentPosition is called directly on tap.
(function () {
    const S = window.SC_gps = { lastErr: null, lastFix: null, mode: '-', tries: 0, log: [], started: 0 };
    const ua = navigator.userAgent || '';
    function browser() {
        if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
        if (/MiuiBrowser|XiaoMi/i.test(ua)) return 'Mi Browser';
        if (/UCBrowser|UCWEB/i.test(ua)) return 'UC Browser';
        if (/OPR\/|OPiOS|Opera/i.test(ua)) return 'Opera';
        if (/EdgA|Edg\//i.test(ua)) return 'Edge';
        if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
        if (/; wv\)|Version\/[\d.]+ Chrome/i.test(ua)) return 'In-app WebView / custom browser';
        if (/CriOS/.test(ua)) return 'Chrome iOS';
        if (/Chrome\//i.test(ua)) return 'Chrome-engine browser (Chrome, Via, Brave or similar)';
        if (/Safari/i.test(ua)) return 'Safari';
        return 'Unknown';
    }
    const isRealChrome = () => /Chrome\//.test(ua) && !/; wv\)|SamsungBrowser|MiuiBrowser|UCBrowser|OPR\/|EdgA|Edg\/|Version\/[\d.]+ Chrome/i.test(ua);
    S.browser = browser;
    const NAMES = { 1: 'PERMISSION_DENIED', 2: 'POSITION_UNAVAILABLE', 3: 'TIMEOUT' };
    function note(s) { S.log.push(new Date().toLocaleTimeString() + ' ' + s); if (S.log.length > 25) S.log.shift(); }
    function say(t) { try { cmdPrompt.innerText = t; } catch (_) {} }
    async function permState() { try { return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (_) { return 'n/a (browser has no Permissions API)'; } }
    S.permState = permState;

    // v41 GPS smoothing: weighted (1/acc^2) average of recent fixes, rejects much-worse fixes,
    // holds the dot when stationary and the jump is inside the accuracy radius. Raw fix stays in S.lastFix.
    S.win = []; S.smoothOn = true;
    function smooth(e, n, acc, spd) {
        acc = Math.max(1, acc || 50);
        const now = Date.now(), w = S.win;
        while (w.length && now - w[0].t > 25000) w.shift();
        if (!S.smoothOn) { S.win = [{ e, n, acc, t: now }]; S.cur = { e, n, acc }; return S.cur; }
        const best = w.length ? Math.min.apply(null, w.map(x => x.acc)) : Infinity;
        const prev = S.cur;
        let moving = (spd != null && spd > 1.0) || (prev && Math.hypot(e - prev.e, n - prev.n) > Math.max(30, 3 * acc));
        if (moving && w.length > 2) { S.win = w.slice(-1); }   // really moving: forget old fixes so the dot follows
        if (!moving && acc > 3 * best && best < Infinity && prev) { S.rejected = (S.rejected || 0) + 1; return prev; }
        S.win.push({ e, n, acc, t: now }); if (S.win.length > 10) S.win.shift();
        let sw = 0, se = 0, sn = 0;
        S.win.forEach(x => { const k = 1 / (x.acc * x.acc); sw += k; se += k * x.e; sn += k * x.n; });
        const ae = se / sw, an = sn / sw, bacc = Math.min.apply(null, S.win.map(x => x.acc));
        // v284 (Main): GPS errors are not independent from one fix to the next, so the weighted average must never
        // report a better accuracy than the fix that just arrived (sensor 8 read 3.3, 3 read 1.2, 12 read 4.5).
        let out = { e: ae, n: an, acc: Math.max(1, acc, Math.min(bacc, Math.sqrt(1 / sw))) };
        if (prev && !moving && Math.hypot(ae - prev.e, an - prev.n) < Math.max(bacc, 2)) out = { e: prev.e, n: prev.n, acc: out.acc };
        S.cur = out; return out;
    }
    S.smooth = smooth;

    function onFix(pos, mode) {
        S.lastFix = { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, altitude: pos.coords.altitude, ts: Date.now(), mode };
        S.lastErr = S.lastErr && S.lastErr.cleared ? S.lastErr : (S.lastErr ? Object.assign({}, S.lastErr, { cleared: true }) : null);
        S.mode = mode;
        const g = latLonToGrid(pos.coords.latitude, pos.coords.longitude, activeCoordSys);
        if (!isFinite(g.e) || !isFinite(g.n)) { say('GPS CONVERSION FAILED: check the active zone'); return; }
        const first = !liveGpsPos;
        if (S.started && !S.ttff) S.ttff = Date.now() - S.started;
        if(liveGpsPos&&liveGpsPos.sys&&liveGpsPos.sys!==activeCoordSys){S.win=[];S.cur=null;}
        const sm = smooth(g.e, g.n, pos.coords.accuracy, pos.coords.speed);
        liveGpsPos = { e: sm.e, n: sm.n, z: pos.coords.altitude || 0, acc: sm.acc, rawE: g.e, rawN: g.n, rawAcc: pos.coords.accuracy, sys: activeCoordSys };
        updateLiveCoords(liveGpsPos.e, liveGpsPos.n, liveGpsPos.z);
        say('GPS [' + activeCoordSys + '] \u00b1' + liveGpsPos.acc.toFixed(1) + 'm' + (mode === 'low' ? ' (low-accuracy mode: network/Wi-Fi)' : ''));
        if (first) centerOnGps(false);
        else if (locatePending) { locatePending = false; centerOnGps(true); }
        else if (followGps) centerOnPoint(liveGpsPos.e, liveGpsPos.n, 0);
        render();
    }
    window.SC_gpsReproject = function () {
        if (!liveGpsPos || !S.lastFix || liveGpsPos.sys === activeCoordSys) return;
        const f=S.lastFix,g=latLonToGrid(f.lat,f.lon,activeCoordSys);
        if(!Number.isFinite(g.e)||!Number.isFinite(g.n)){liveGpsPos=null;return;}
        S.cur=null; S.win=[];
        liveGpsPos={e:g.e,n:g.n,z:f.altitude||0,acc:f.acc,rawE:g.e,rawN:g.n,rawAcc:f.acc,sys:activeCoordSys};
        updateLiveCoords(g.e,g.n,liveGpsPos.z);render();
    };
    async function onErr(err, ctx) {
        const code = err && err.code, msg = (err && err.message) || '';
        S.lastErr = { code, name: NAMES[code] || 'UNKNOWN', msg, ts: Date.now(), ctx };
        note('ERR ' + code + ' ' + (NAMES[code] || '') + ' [' + ctx + '] ' + msg);
        const ps = await permState();
        const tail = ' [code ' + code + ' | ' + browser() + ']';
        if (code === 1) say((document.documentElement.getAttribute('data-sc-lang') === 'ar') ? 'GPS مقفول: لا يوجد إذن موقع لهذه الصفحة. اسمح بالموقع من إعدادات الموقع. (رمز ' + code + ')' : ('GPS BLOCKED: this browser has no location permission for this page. Open the browser Site settings > Location > Allow.' + tail));
        else if (!isRealChrome()) say('GPS: ' + (NAMES[code] || 'error') + ' on ' + browser() + '. Phone Location may be ON but this browser cannot get a position. Open this same link in Chrome.' + tail);
        else say('GPS: ' + (NAMES[code] || 'error') + (ps === 'granted' ? ' (permission is OK)' : '') + '. Go outdoors / open sky and retry.' + tail);
    }
    function clear() { if (gpsWatchId !== null) { try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {} } gpsWatchId = null; S.retry && clearTimeout(S.retry); }

    // watch with automatic downgrade high -> low accuracy, retry, no stale watcher
    function startWatch(high) {
        if (gpsWatchId !== null) { try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {} gpsWatchId = null; }
        const mode = high ? 'high' : 'low';
        note('watch start ' + mode);
        gpsWatchId = navigator.geolocation.watchPosition(p => onFix(p, mode), e => {
            onErr(e, 'watch/' + mode);
            if (e.code === 1) { clear(); return; }                  // denied: stop, nothing to retry
            if (high) { startWatch(false); return; }                // code 2/3 on high: fall back to low accuracy
            // low accuracy also failed: keep the watch, retry in 8s (clears stale watcher first)
            S.retry = setTimeout(() => { if (gpsWatchId !== null) startWatch(true); }, 8000);
        }, high ? { enableHighAccuracy: true, maximumAge: 2000, timeout: 12000 } : { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 });
    }
    S.startWatch = startWatch;

    // single direct fix attempt, called on the user's tap (no permissions.query dependence)
    function direct(high) {
        return new Promise(res => {
            if (!navigator.geolocation) return res({ err: { code: 0, message: 'navigator.geolocation missing' } });
            navigator.geolocation.getCurrentPosition(p => res({ pos: p }), e => res({ err: e }),
                high ? { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 } : { enableHighAccuracy: false, maximumAge: 600000, timeout: 30000 });
        });
    }
    S.direct = direct;

    window.toggleOfflineGPS = function () {
        if (gpsWatchId !== null) {
            clear(); liveGpsPos = null; S.win = []; S.cur = null; locatePending = false; followGps = false;
            const btn = document.getElementById('btnLocate'); if (btn) btn.classList.remove('tracking');
            say('OFFLINE GPS STOPPED'); render(); return;
        }
        if (!navigator.geolocation) { say('GPS: this browser has no geolocation at all [' + browser() + ']. Open the link in Chrome.'); S.lastErr = { code: 0, name: 'NO_API', msg: 'navigator.geolocation missing', ts: Date.now() }; return; }
        S.tries++; S.started = Date.now();
        say('ACQUIRING GPS... (high accuracy first, then low accuracy automatically)');
        startWatch(true);   // watchPosition itself triggers the permission question on first call
        S.ttff = 0;
        // v39: quick coarse fix in parallel (cached/network, 4s) so the first position + accuracy shows fast; a better high fix replaces it
        try { navigator.geolocation.getCurrentPosition(p => { if (!S.lastFix || S.lastFix.ts < S.started) onFix(p, 'low'); }, () => {}, { enableHighAccuracy: false, maximumAge: 600000, timeout: 4000 }); } catch (_) {}
        // belt and braces: also ask once directly, so a browser that ignores watch gets a prompt
        direct(true).then(r => { if (r.pos) onFix(r.pos, 'high'); else if (r.err && r.err.code !== 1) { onErr(r.err, 'direct/high'); direct(false).then(r2 => { if (r2.pos) onFix(r2.pos, 'low'); else onErr(r2.err, 'direct/low'); }); } else onErr(r.err, 'direct/high'); });
    };
    // locateMe in io_data.js and pan.js call toggleOfflineGPS by name -> they get the new engine.

    // ---------- GPS TEST SCREEN ----------
    function fmtAge(ts) { return ts ? Math.round((Date.now() - ts) / 1000) + 's ago' : '-'; }
    async function report() {
        const ps = await permState();
        const e = S.lastErr, f = S.lastFix;
        // v284 (Main): the diagnostic block is the last of the 15 unkeyed English texts. Each label now carries its
        // Arabic line in the Arabic interface (inline, so the value stays on the same line); values stay as they are.
        const ARU = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar');
        const L = (en, ar) => ARU ? en + ' / ' + ar : en;
        return [
            L('App version', '\u0625\u0635\u062f\u0627\u0631 \u0627\u0644\u062a\u0637\u0628\u064a\u0642') + ': ' + (window.SC_VERSION || '?'),
            L('Secure context (HTTPS)', '\u0627\u062a\u0635\u0627\u0644 \u0622\u0645\u0646 (HTTPS)') + ': ' + (window.isSecureContext ? 'YES' : 'NO  <- GPS is blocked without HTTPS'),
            L('navigator.geolocation', '\u0648\u062c\u0648\u062f \u062e\u062f\u0645\u0629 \u0627\u0644\u0645\u0648\u0642\u0639') + ': ' + ('geolocation' in navigator ? 'present' : 'MISSING'),
            L('Permission state', '\u062d\u0627\u0644\u0629 \u0627\u0644\u0625\u0630\u0646') + ': ' + ps,
            L('Browser', '\u0627\u0644\u0645\u062a\u0635\u0641\u062d') + ': ' + browser() + (isRealChrome() ? '' : '  (not plain Chrome)'),
            L('Online', '\u0645\u062a\u0635\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a') + ': ' + navigator.onLine,
            L('Watch active', '\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0634\u063a\u0627\u0644\u0629') + ': ' + (gpsWatchId !== null) + ' | ' + L('mode', '\u0627\u0644\u0646\u0645\u0637') + ': ' + S.mode,
            L('Last error', '\u0622\u062e\u0631 \u062e\u0637\u0623') + ': ' + (e ? e.code + ' ' + e.name + ' [' + e.ctx + '] ' + (e.msg || '') + ' (' + fmtAge(e.ts) + (e.cleared ? ', later cleared by a fix' : '') + ')' : 'none'),
            L('First fix in', '\u0623\u0648\u0644 \u0625\u0634\u0627\u0631\u0629 \u0628\u0639\u062f') + ': ' + (S.ttff ? (S.ttff / 1000).toFixed(1) + 's' : '-'),
            L('Last fix', '\u0622\u062e\u0631 \u0625\u0634\u0627\u0631\u0629') + ': ' + (f ? f.lat.toFixed(6) + ', ' + f.lon.toFixed(6) + ' \u00b1' + f.acc.toFixed(0) + 'm (' + f.mode + ', ' + fmtAge(f.ts) + ')' : 'none yet'),
            L('UA', '\u0628\u0631\u0646\u0627\u0645\u062c \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645') + ': ' + ua,
            L('--- log ---', '--- \u0627\u0644\u0633\u062c\u0644 ---')
        ].concat(S.log.slice(-10)).join('\n');
    }
    S.report = report;
    window.SC_openGpsTest = async function () {
        showModal('GPS Test / اختبار GPS',
            '<pre id="scGpsRep" style="white-space:pre-wrap;font-size:11px;line-height:1.5;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:8px;max-height:46vh;overflow:auto;direction:ltr;text-align:left;"></pre>' +
            '<div class="m-row"><button class="m-btn blue" id="scGtHigh" style="min-height:48px;">Test now (high)</button><button class="m-btn blue" id="scGtLow" style="min-height:48px;">Test now (low)</button></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scGtStart" style="min-height:48px;">Start GPS</button><button class="m-btn" id="scGtCopy" style="min-height:48px;">Copy report</button></div>' +
            '<div class="sc-note">Take a screenshot of this page and send it. التقط صورة للشاشة وأرسلها.</div>');
        const pre = document.getElementById('scGpsRep');
        const refresh = async () => { if (document.getElementById('scGpsRep')) pre.textContent = await report(); };
        const run = async high => { pre.textContent = 'Testing ' + (high ? 'HIGH' : 'LOW') + ' accuracy (up to ' + (high ? 15 : 30) + 's)...\n' + await report(); const r = await direct(high); if (r.pos) onFix(r.pos, high ? 'high' : 'low'); else await onErr(r.err, 'test/' + (high ? 'high' : 'low')); refresh(); };
        document.getElementById('scGtHigh').onclick = () => run(true);
        document.getElementById('scGtLow').onclick = () => run(false);
        document.getElementById('scGtStart').onclick = () => { if (gpsWatchId === null) toggleOfflineGPS(); setTimeout(refresh, 1500); };
        document.getElementById('scGtCopy').onclick = async () => { const t = await report(); try { await navigator.clipboard.writeText(t); cmdPrompt.innerText = 'REPORT COPIED'; } catch (_) { cmdPrompt.innerText = 'Copy blocked: send a screenshot instead'; } };
        refresh();
        const iv = setInterval(() => { if (!document.getElementById('scGpsRep') || getComputedStyle(document.getElementById('universalModal')).display === 'none') { clearInterval(iv); return; } refresh(); }, 2000);
    };

    // "permissions saved: Location unavailable" came from a 12 s getCurrentPosition timeout in perms.js: not a verdict. Re-label it.
    setTimeout(() => { try { if (window.SC_openGpsTest) { const b = document.getElementById('scGpsToggle'); } } catch (_) {} }, 0);
})();
