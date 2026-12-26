// ============================================================================
// StakeCAD Survey - SERVER LICENSE MODULE (js/license.js)
// Active only when config/settings.json has  "license": { "mode": "server" }.
// In the default "static" mode this file does nothing and the app behaves
// exactly as before (config/users.json codes, or no gate at all).
//
// Server mode: per-user license keys checked against the license server.
// - Activate once with a key; the key binds to this device (max devices).
// - A signed token is stored locally; the app works offline until the token
//   expires (offlineGraceDays, default 7), then it asks to go online once.
// - Heartbeat on every start (and every heartbeatHours) revalidates: a key
//   the owner disabled locks the app at the next online moment.
// ============================================================================
(function () {
    const LS_KEY = 'SC_ServerLicense';
    const LS_DEV = 'SC_DeviceId';

    function deviceId() {
        let d = null;
        try { d = localStorage.getItem(LS_DEV); } catch (e) {}
        if (!d) {
            d = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
            try { localStorage.setItem(LS_DEV, d); } catch (e) {}
        }
        return d;
    }
    function getLicense() {
        try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; }
    }
    function setLicense(v) {
        try { v ? localStorage.setItem(LS_KEY, JSON.stringify(v)) : localStorage.removeItem(LS_KEY); } catch (e) {}
    }

    async function api(base, path, body) {
        const r = await fetch(base + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        return r.json();
    }

    /* v3928 (Main 26 Dec 21:45): the license gate was English-only in Arabic mode. Text only - same markup, size and place;
   the lock itself, the key check and every condition are untouched. Technical forms such as SCP-... stay as they are. */
function SC_licAr(en, ar) { try { return (window.SC_lang && window.SC_lang() === 'ar') ? ar : en; } catch (e) { return en; } }
    function lockScreen(title, msg, showKeyInput, onActivate) {
        const old = document.querySelector('.sc-gate');
        if (old) old.remove();
        const gate = document.createElement('div');
        gate.className = 'sc-gate';
        gate.innerHTML =
            '<div class="sc-gate-box">' +
            '<h2>' + title + '</h2>' +
            '<p>' + msg + '</p>' +
                        (showKeyInput ? '<input id="scLicKey" type="text" placeholder="' + SC_licAr('License key (SCP-...)', 'مفتاح الترخيص (SCP-...)') + '" autocomplete="off">' : '') + +
            '<div class="sc-gate-err" id="scLicErr"></div>' +
            (showKeyInput ? '<button id="scLicBtn">ACTIVATE</button>' : '') +
            '</div>';
        document.body.appendChild(gate);
        if (showKeyInput) {
            const go = () => {
                const key = document.getElementById('scLicKey').value.trim().toUpperCase();
                document.getElementById('scLicErr').innerText = '';
                onActivate(key);
            };
            document.getElementById('scLicBtn').onclick = go;
            document.getElementById('scLicKey').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        }
    }

    async function activate(base, key, appVersion) {
        const err = document.getElementById('scLicErr');
        try {
            const d = await api(base, '/api/activate', { key: key, deviceId: deviceId(), appVersion: appVersion });
            if (d.status === 'ok') {
                setLicense({ token: d.token, exp: d.exp, key: d.user.key, name: d.user.name });
                const g = document.querySelector('.sc-gate');
                if (g) g.remove();
                if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = 'LICENSE ACTIVE: ' + d.user.name;
                scheduleHeartbeat(base, appVersion);
            } else {
                const msgs = { invalid_key: 'Invalid license key.', key_disabled: 'This key was disabled by the owner.', license_expired: 'This license expired.', device_limit: 'Device limit reached for this key.', too_many_attempts: 'Too many attempts, wait a few minutes.' };
                if (err) err.innerText = msgs[d.error] || ('Error: ' + (d.error || d.status));
            }
        } catch (e) {
            if (err) err.innerText = 'Cannot reach the license server. Check internet.';
        }
    }

    async function heartbeat(base, appVersion) {
        const lic = getLicense();
        if (!lic) return;
        try {
            const d = await api(base, '/api/heartbeat', { token: lic.token, deviceId: deviceId() });
            if (d.status === 'ok') {
                setLicense(Object.assign({}, lic, { token: d.token, exp: d.exp }));
            } else if (d.status === 'disabled' || d.status === 'invalid_key' || d.status === 'device_mismatch' || d.status === 'invalid_token') {
                setLicense(null);
                lockScreen(SC_licAr('License locked', 'الترخيص موقوف'), SC_licAr('This copy was disabled or signed out. Enter a valid license key.', 'تم تعطيل هذه النسخة أو تسجيل الخروج منها. أدخل مفتاح ترخيص صالحًا.'), true, key => activate(base, key, appVersion));
            } else if (d.status === 'expired') {
                lockScreen(SC_licAr('License expired', 'انتهى الترخيص'), SC_licAr('Contact the owner to renew.', 'تواصل مع المالك للتجديد.'), true, key => activate(base, key, appVersion));
            }
        } catch (e) { /* offline: local expiry check below still applies */ }
    }

    function scheduleHeartbeat(base, appVersion) {
        heartbeat(base, appVersion);
    }

    window.addEventListener('load', async () => {
        let settings = null;
        try {
            settings = window.SC_cfgJson ? await window.SC_cfgJson() : await (await fetch('config/settings.json', { cache: 'no-store' })).json();
        } catch (e) { return; }
        const lc = settings && settings.license;
        if (!lc || lc.mode !== 'server' || !lc.apiBase) return;   // static mode: do nothing

        const base = lc.apiBase.replace(/\/+$/, '');
        const appVersion = settings.version || '';
        const lic = getLicense();

        if (!lic) {
            lockScreen('JannahCAD', SC_licAr('Enter your license key to activate this device.', 'أدخل مفتاح الترخيص لتنشيط هذا الجهاز.'), true, key => activate(base, key, appVersion));
            return;
        }
        if (Date.now() > lic.exp) {
            // Token expired: try one online revalidation before locking
            try {
                const d = await api(base, '/api/heartbeat', { token: lic.token, deviceId: deviceId() });
                if (d.status === 'ok') {
                    setLicense(Object.assign({}, lic, { token: d.token, exp: d.exp }));
                    scheduleHeartbeat(base, appVersion);
                    return;
                }
            } catch (e) {}
            lockScreen(SC_licAr('Go online to continue', 'اتصل بالإنترنت للمتابعة'), SC_licAr('The offline period ended. Connect once to revalidate your license.', 'انتهت فترة العمل دون اتصال. اتصل مرة واحدة لإعادة التحقق من الترخيص.'), true, key => activate(base, key, appVersion));
            return;
        }
        scheduleHeartbeat(base, appVersion);
    });
})();
