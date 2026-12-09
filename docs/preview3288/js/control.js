// ============================================================================
// StakeCAD Survey - CONTROL MODULE (js/control.js)
// Loads owner-managed control files from config/ and applies them:
//   config/settings.json  -> defaults + feature flags
//   config/users.json     -> activation / user control
//   config/updates.json   -> update notices (owner publishes a new version)
// Everything here is static-hosting friendly: plain JSON files over HTTP.
// Limits: control applies when the app has connectivity (or from the last
// cached copy offline). Client-side checks can be bypassed by a determined
// user; real license enforcement needs a server.
// ============================================================================
(function () {
    const FALLBACK_SETTINGS = {
        defaultCoordSystem: 'UTM35N',
        defaultPrecision: 3,
        defaultSnap: null,
        features: { gps: true, importExport: true, layers: true, cogo: true, stakeout: true }
    };

    async function fetchConfig(name) {
        if (name === 'settings.json' && window.SC_cfgJson) { const j = await window.SC_cfgJson(); if (!j) throw new Error('settings.json'); return j; }
        const resp = await fetch('config/' + name, { cache: 'no-store' });
        if (!resp.ok) throw new Error(name + ' http ' + resp.status);
        return resp.json();
    }

    function cmpVersions(a, b) {
        // v257 (items 4 and 13): "v256" used to parse as 0, and a build tag compared against a release name ("1.14")
        // invented an order. Two different schemes are not comparable: a v-tag on one side only returns 0, so no false update bar.
        const sa = String(a == null ? '' : a).trim(), sb = String(b == null ? '' : b).trim();
        if (/^v/i.test(sa) !== /^v/i.test(sb)) return 0;
        const pv = (v) => String(v).trim().replace(/^[^0-9]*/, '').split('.').map(x => parseInt(x, 10) || 0);
        const pa = pv(sa);
        const pb = pv(sb);
        for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
            const x = pa[i] || 0, y = pb[i] || 0;
            if (x > y) return 1;
            if (x < y) return -1;
        }
        return 0;
    }

    // ---------------- settings + feature flags ----------------
    function applySettings(s) {
        if (!localStorage.getItem('sc_last_zone') && s.defaultCoordSystem && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(s.defaultCoordSystem)) {
            activeCoordSys = s.defaultCoordSystem;
        }
        if (Number.isInteger(s.defaultPrecision) && s.defaultPrecision >= 1 && s.defaultPrecision <= 6) {
            PRECISION = s.defaultPrecision;
            const btn = document.getElementById('btnPrec');
            if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
        }
        if (s.defaultSnap && typeof snapConfig !== 'undefined') {
            Object.assign(snapConfig, s.defaultSnap);
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
        }
        const f = s.features || {};
        if (f.importExport === false) {
            document.querySelectorAll('.sys-btn').forEach(b => {
                const oc = b.getAttribute('onclick') || '';
                if (oc.includes("'import'") || oc.includes("'export'")) b.style.display = 'none';
            });
        }
        if (f.layers === false) {
            document.querySelectorAll('.sys-btn').forEach(b => {
                if (b.innerText.trim() === 'LAYERS') b.style.display = 'none';
            });
        }
        if (f.cogo === false || f.stakeout === false) {
            document.querySelectorAll('#gridCogo .drop-btn').forEach(b => {
                if (f.cogo === false || b.innerText.trim().startsWith('Stakeout')) b.style.display = 'none';
            });
        }
        if (f.gps === false && typeof toggleOfflineGPS === 'function') {
            const orig = toggleOfflineGPS;
            toggleOfflineGPS = function () {
                alert('GPS is disabled by the owner in config/settings.json');
            };
        }
    }

    // ---------------- update banner ----------------
    function showUpdateBar(info, force) {
        const bar = document.createElement('div');
        bar.className = 'sc-update-bar';
        /* v3268 (Main 22:25): the bar used to append config/updates.json's releaseNotes after the version, and that field
           carries development prose ("blocks taps on the controls unless it; ..."), which showed as a wall of English
           inside the Arabic UI. The bar now shows the version and its two buttons only. The field stays in the config as
           a record; it is never painted. */
        const note = '';
        // v259 (Main, 06:45): every word on this bar goes through the language pack (SC_t), like the rest of the UI.
        const T = x => (window.SC_t ? window.SC_t(x) : x);
        bar.innerHTML = '<span>' + T('UPDATE') + ' ' + (/^v/i.test(String(info.latestVersion)) ? info.latestVersion : ('v' + info.latestVersion)) + note + '</span>'; // v259: latestVersion already carries the v
        const btnUpdate = document.createElement('button');
        btnUpdate.innerText = T('UPDATE');
        btnUpdate.onclick = async () => {
            btnUpdate.innerText = '...'; window.SC_updTap = true;
            // v259 (Main, 06:10): the UPDATE tap reloads the page, so the open project is saved first - exactly as
            // version.js and autoupdate.js already do. Without this, tapping UPDATE could throw away unsaved work.
            const saveNow = () => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} };
            saveNow();
            // v259 (Main, 05:43): if the first tap cannot finish (the old page keeps running until the new worker takes
            // over), say it plainly instead of looking dead: the update is downloaded, one more tap or a reopen finishes it.
            setTimeout(() => { try { const sp = bar.querySelector('span'); if (sp && document.body.contains(bar)) sp.textContent = T('UPDATE DOWNLOADED - tap UPDATE once more, or reopen the app, to finish'); } catch (_) {} }, 20000);
            // v259 (reviewer 2): the old code reloaded plainly when there was no waiting worker yet, and a plain
            // reload takes the document and the js straight out of the browser cache, so the phone stayed on the old
            // version. Now: wait for the new worker to finish installing, tell it to take over, and reload on a URL
            // that goes over the network (?u=timestamp).
            const goNet = () => {
                saveNow();
                // v259 (Main, 06:25): a deliberate update clears the 15 s reload guard first, so the guard can never
                // swallow the reload the user asked for.
                try { sessionStorage.removeItem('sc_rl'); } catch (_) {}
                try { if (window.SC_reloadOnce) return window.SC_reloadOnce(location.pathname + '?u=' + Date.now()); } catch (_) {}
                location.replace(location.pathname + '?u=' + Date.now());
            };
            // v285 (Main 03:23): the new build may already be installed AND active behind this page, so nothing is
            // waiting and the tap would sit 15 s for a worker that will never come. Check that first: a complete
            // cache for the version the network serves means the update is here - reload onto it at once.
            const alreadyLive = async () => {
                try {
                    const t = await fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text());
                    const mm = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
                    const lv = mm && mm[1];
                    if (!lv || lv === (window.SC_VERSION || '') || !(await caches.has('sc-' + lv))) return false;
                    const c = await caches.open('sc-' + lv);
                    const a = await c.match('./js/version.js'), b = await c.match('./index.html');
                    const tt = a ? await a.text() : '';
                    if (!a || !b) return false;
                    if (tt.indexOf("'" + lv + "'") < 0 && tt.indexOf('"' + lv + '"') < 0) return false;
                    try { sessionStorage.setItem('sc_upd_want', lv); } catch (_) {}
                    return true;
                } catch (_) { return false; }
            };
            try {
                const reg = await navigator.serviceWorker.getRegistration();
                if (reg) {
                    if (!reg.waiting && !reg.installing && await alreadyLive()) { goNet(); return; }
                    const w = await new Promise(res => {
                        if (reg.waiting) return res(reg.waiting);
                        let settled = false;
                        const done = x => { if (!settled) { settled = true; res(x || null); } };
                        const watch = nw => { if (!nw) return; if (nw.state === 'installed') return done(nw); nw.addEventListener('statechange', () => { if (nw.state === 'installed') done(nw); }); };
                        if (reg.installing) watch(reg.installing);
                        reg.addEventListener('updatefound', () => watch(reg.installing));
                        try { reg.update(); } catch (_) {}
                        setTimeout(() => done(reg.waiting), 15000);
                    });
                    if (w) {
                        w.postMessage({ type: 'SKIP_WAITING' });
                        // controllerchange reloads (see the boot listener); this is the ONE backstop if it never fires
                        setTimeout(() => { if (window.SC_updTap) goNet(); }, 8000);
                        return;
                    }
                }
            } catch (e) { /* fall through */ }
            // v285: never wipe the only complete cache while the new build is already here.
            if (await alreadyLive()) { goNet(); return; }
            // no new worker at all: clear the old caches so the next load is really the new build, and never depend on
            // SC_updateNow alone (it has a 15 s sessionStorage guard that can make it do nothing).
            // v259 (Main, 06:25): ONE owner for this path. SC_updateNow saves, clears the app caches and reloads itself,
            // so the old setTimeout(goNet, 1500) here was a second, racing reload. It is gone.
            try { if (window.SC_updateNow) { window.SC_updateNow({ force: true }); return; } } catch (_) {}
            goNet();
        };
        bar.appendChild(btnUpdate);
        if (!force) {
            const btnLater = document.createElement('button');
            btnLater.className = 'sc-later';
            btnLater.innerText = T('LATER');
            btnLater.onclick = () => bar.remove();
            bar.appendChild(btnLater);
        }
        document.body.appendChild(bar);
    }

    async function checkUpdates(currentVersion) {
        try {
            const u = await fetchConfig('updates.json');
            if (u && u.latestVersion && cmpVersions(u.latestVersion, currentVersion) > 0) {
                showUpdateBar(u, !!u.force);
            }
        } catch (e) { /* offline or missing file: no update info, app keeps working */ }
    }

    // ---------------- user activation gate ----------------
    function showGate(usersCfg, onDone) {
        const gate = document.createElement('div');
        gate.className = 'sc-gate';
        gate.innerHTML =
            '<div class="sc-gate-box">' +
            '<h2>' + (FALLBACK_SETTINGS.appName || 'JannahCAD') + '</h2>' +
            '<p>' + (usersCfg.blockedMessage || 'Activation required.') + '</p>' +
            '<input id="scGateCode" type="text" placeholder="Activation code" autocomplete="off">' +
            '<div class="sc-gate-err" id="scGateErr"></div>' +
            '<button id="scGateBtn">ACTIVATE</button>' +
            (usersCfg.ownerContact ? '<p>Owner: ' + usersCfg.ownerContact + '</p>' : '') +
            '</div>';
        document.body.appendChild(gate);
        const tryCode = () => {
            const code = document.getElementById('scGateCode').value.trim();
            const hit = (usersCfg.users || []).find(u => u.active && u.code === code);
            if (hit) {
                try { localStorage.setItem('SC_ActiveUser', JSON.stringify({ code: hit.code, name: hit.name || '' })); } catch (e) {}
                gate.remove();
                onDone(hit);
            } else {
                document.getElementById('scGateErr').innerText = 'Invalid or inactive code.';
            }
        };
        document.getElementById('scGateBtn').onclick = tryCode;
        document.getElementById('scGateCode').addEventListener('keydown', e => { if (e.key === 'Enter') tryCode(); });
    }

    async function checkUsers() {
        let usersCfg = null;
        try { usersCfg = await fetchConfig('users.json'); } catch (e) { return; } // offline: allow
        if (!usersCfg || !usersCfg.requireActivation) return;
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem('SC_ActiveUser') || 'null'); } catch (e) {}
        const ok = saved && (usersCfg.users || []).some(u => u.active && u.code === saved.code);
        if (!ok) {
            await new Promise(resolve => showGate(usersCfg, resolve));
        }
    }

    // ---------------- boot ----------------
    window.addEventListener('load', async () => {
        let settings = FALLBACK_SETTINGS;
        try { settings = Object.assign({}, FALLBACK_SETTINGS, await fetchConfig('settings.json')); } catch (e) {}
        try { applySettings(settings); } catch (e) { console.warn('settings apply failed', e); }

        if ('serviceWorker' in navigator) {
            // v259 (Main, 06:10): every reload on the update path saves the project first. SC_reloadForUpdate saves in its own
            // idle path (and on its banner tap), so only the plain fallback below needed the save added.
            navigator.serviceWorker.addEventListener('controllerchange', () => { if (!window.SC_updTap) return; if (window.SC_reloadForUpdate) window.SC_reloadForUpdate(); else { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} SC_reloadOnce(); } });
        }
        // v257 (item 13): the app version has ONE source, version.js, read at boot. settings.json no longer carries one.
        checkUpdates(window.SC_VERSION || '');
        checkUsers();
    });
})();
