// StakeCAD Survey - PERMISSIONS + NOTIFICATIONS (Phase-6, additive only)
//  - First-run permission gate: explains each permission BEFORE the app starts,
//    asks once, remembers the choice, reviewable any time in Settings.
//  - SC_notify: in-app toasts + notification log + system notifications when
//    the browser supports them (Android Chrome yes; iOS Safari only for the
//    installed home-screen app on iOS 16.4+, never in a normal tab).
(function () {
    const LS_DONE = 'sc_perms_done';
    const LS_STATE = 'sc_perms_state';

    // ---------------- notification center ----------------
    const log = [];
    let toastHost = null;
    function host() {
        if (!toastHost) {
            toastHost = document.createElement('div');
            toastHost.id = 'scToastHost';
            document.body.appendChild(toastHost);
        }
        return toastHost;
    }
    function show(title, body, kind) {
        const item = { t: Date.now(), title, body: body || '', kind: kind || 'info' };
        log.unshift(item); if (log.length > 30) log.pop();
        // same message already on screen: do not stack a duplicate; keep max 2 toasts
        const dupe = [...host().children].find(c => c.dataset.k === title + '|' + (body || ''));
        if (dupe) { dupe.classList.remove('out'); clearTimeout(dupe._to); dupe._to = setTimeout(() => dupe.remove(), 8000); return item; }
        while (host().children.length >= 2) host().firstChild.remove();
        const el = document.createElement('div');
        el.dataset.k = title + '|' + (body || '');
        el.className = 'sc-toast sc-toast-' + item.kind;
        el.innerHTML = '<b></b><span></span>';
        el.querySelector('b').innerText = title;
        el.querySelector('span').innerText = body || '';
        el.onclick = () => el.remove();
        host().appendChild(el);
        el._to = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, kind === 'err' ? 9000 : 4200);
        // system notification only when the page is hidden and permission granted
        try {
            if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
                new Notification(title, { body: body || '', icon: 'icons/icon-192.png' });
            }
        } catch (_) {}
        return item;
    }
    window.SC_notify = { show, log };

    // ---------------- permission state ----------------
    function state() {
        try { return JSON.parse(localStorage.getItem(LS_STATE)) || {}; } catch (_) { return {}; }
    }
    function saveState(patch) {
        const s = Object.assign(state(), patch);
        localStorage.setItem(LS_STATE, JSON.stringify(s));
        return s;
    }
    const notifSupported = () => ('Notification' in window);
    const geoSupported = () => ('geolocation' in navigator);

    function askLocation() {
        return new Promise(res => {
            if (!geoSupported()) return res('unsupported');
            navigator.geolocation.getCurrentPosition(
                () => res('granted'),
                err => {
                    if (err && err.code === 1) return res('denied');
                    // not a refusal: answer now, retry once in low-accuracy mode in the background
                    res('no fix yet (not denied)');
                    try { navigator.geolocation.getCurrentPosition(() => { try { saveState({ loc: 'granted' }); } catch (_) {} }, () => {},
                        { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 }); } catch (_) {}
                },
                { timeout: 12000, maximumAge: 60000 });
        });
    }
    async function askNotifications() {
        if (!notifSupported()) return 'unsupported';
        if (Notification.permission === 'granted') return 'granted';
        if (Notification.permission === 'denied') return 'denied';
        try { return await Notification.requestPermission(); } catch (_) { return Notification.permission; }
    }

    // ---------------- first-run gate ----------------
    function gate() {
        const ov = document.createElement('div');
        ov.id = 'scPermGate';
        const row = (icon, title, desc) =>
            '<div class="sc-pg-row"><div class="sc-pg-ic">' + icon + '</div><div><b>' + title + '</b><p>' + desc + '</p></div></div>';
        ov.innerHTML =
            '<div class="sc-pg-card">' +
            '<h2>JannahCAD</h2>' +
            '<p class="sc-pg-sub">Before you start, the app asks for these permissions. It works without them, but these features need them:'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">قبل البدء يطلب التطبيق هذه الأذونات. يعمل بدونها لكن هذه الميزات تحتاجها:</span></p>' +
            row((window.SC_ico||(()=>''))('pin'), 'Location (GPS)'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">الموقع (GPS)</span>', 'Shows your position on the drawing, stakeout guidance, and GPS point capture. Your position never leaves this device.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">يعرض موقعك على الرسم وإرشاد التوقيع والتقاط نقاط GPS. موقعك لا يغادر هذا الجهاز.</span>') +
            row((window.SC_ico||(()=>''))('bell'), 'Notifications'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">الإشعارات</span>', 'Alerts: app update ready, export finished, GPS signal found or lost. On iPhone this works only if you add the app to your Home Screen.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">تنبيهات: التحديث جاهز، اكتمل التصدير، ظهور أو فقدان إشارة GPS.</span>') +
            row((window.SC_ico||(()=>''))('disk'), 'Local storage'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">التخزين المحلي</span>', 'Your drawings stay saved on this device. No account, no upload, everything works offline.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">رسوماتك تبقى محفوظة على هذا الجهاز. بدون حساب وبدون رفع، كل شيء يعمل بدون إنترنت.</span>') +
            '<div class="sc-pg-btns">' +
            '<button class="m-btn ok" id="scPgAllow">ALLOW &amp; START<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">السماح والبدء</span></button>' +
            '<button class="m-btn" id="scPgSkip">START WITHOUT<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">البدء بدون أذونات</span></button>' +
            '</div>' +
            '<p class="sc-pg-note">You can change this any time in SETTINGS &gt; Permissions.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">يمكنك التغيير في أي وقت من الإعدادات ثم الأذونات.</span></p>' +
            '</div>';
        document.body.appendChild(ov);
        document.getElementById('scPgAllow').onclick = async () => {
            const btn = document.getElementById('scPgAllow');
            btn.disabled = true; btn.innerText = 'ASKING...';
            const loc = await askLocation();
            const notif = await askNotifications();
            saveState({ loc, notif, at: Date.now() });
            localStorage.setItem(LS_DONE, '1');
            ov.remove();
            show('Permissions saved', 'Location: ' + loc + ' - Notifications: ' + notif, 'ok');
        };
        document.getElementById('scPgSkip').onclick = () => {
            saveState({ loc: 'skipped', notif: 'skipped', at: Date.now() });
            localStorage.setItem(LS_DONE, '1');
            ov.remove();
        };
    }

    // ---------------- settings section ----------------
    function permsSectionHtml() {
        const s = state();
        const chip = v => {
            const map = { granted: ['#166534', 'ALLOWED'], denied: ['#7f1d1d', 'BLOCKED'], skipped: ['#444c56', 'SKIPPED'], unsupported: ['#444c56', 'NOT SUPPORTED'], unavailable: ['#694a04', 'UNAVAILABLE'] };
            const m = map[v] || ['#694a04', 'NOT SET'];
            return '<span style="background:' + m[0] + ';color:#fff;border-radius:5px;padding:1px 7px;font-size:10px;">' + m[1] + '</span>';
        };
        return '<div class="sc-set-section"><div class="sc-set-title">Permissions &amp; Notifications</div>' +
            '<div class="m-row" style="justify-content:space-between;"><span>' + (window.SC_ico||(()=>''))('pin') + ' Location (GPS)</span>' + chip(s.loc) + '</div>' +
            '<div class="m-row" style="justify-content:space-between;"><span>' + (window.SC_ico||(()=>''))('bell') + ' Notifications</span>' + chip(s.notif) + '</div>' +
            '<label class="m-row" style="justify-content:space-between;"><span data-ar="إيقاف GPS تلقائياً عند الثبات 15 دقيقة بدون لمس">GPS auto-off when stationary 15 min with no touch</span><input type="checkbox" id="scGpsAutoOff"' + (localStorage.getItem('sc_gps_autooff') === '0' ? '' : ' checked') + '></label>' +
            '<div class="m-row"><button class="m-btn blue" id="scPermsAskLoc">Ask Location</button>' +
            '<button class="m-btn blue" id="scPermsAskNotif">Ask Notifications</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scPermsLog">Notification Log (' + log.length + ')</button></div>' +
            '<div class="sc-note">Location is requested only on this device. On iPhone, notifications work only when the app is added to the Home Screen (iOS 16.4+); in a plain Safari tab they are unsupported.</div></div>';
    }
    function bindPermsSection() {
        const ao = document.getElementById('scGpsAutoOff');
        if (ao) ao.onchange = () => { try { localStorage.setItem('sc_gps_autooff', ao.checked ? '1' : '0'); } catch (_) {} };
        const ask1 = document.getElementById('scPermsAskLoc');
        if (ask1) ask1.onclick = async () => { const v = await askLocation(); saveState({ loc: v }); show('Location', v, v === 'granted' ? 'ok' : 'warn'); closeModal(); setTimeout(() => typeof openDynamicModal==='function' && openDynamicModal('settings'), 50); };
        const ask2 = document.getElementById('scPermsAskNotif');
        if (ask2) ask2.onclick = async () => { const v = await askNotifications(); saveState({ notif: v }); show('Notifications', v, v === 'granted' ? 'ok' : 'warn'); closeModal(); setTimeout(() => typeof openDynamicModal==='function' && openDynamicModal('settings'), 50); };
        const lg = document.getElementById('scPermsLog');
        if (lg) lg.onclick = () => {
            const body = log.length ? log.map(i => '<div style="border-bottom:1px solid #30363d;padding:4px 0;"><b>' + i.title + '</b><br><span style="color:#8b949e;">' + i.body + '</span></div>').join('') : '<p>No notifications yet.</p>';
            showModal('Notification Log', '<div style="max-height:50vh;overflow:auto;">' + body + '</div><div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>');
        };
    }
    // inject the section whenever the Settings modal opens
    const mo = new MutationObserver(() => {
        if (!document.getElementById('scPermsSection') && document.getElementById('scSetSavePrefs')) {
            const anchor = document.getElementById('scSetSavePrefs').closest('.m-row');
            if (anchor) {
                const div = document.createElement('div');
                div.id = 'scPermsSection';
                div.innerHTML = permsSectionHtml();
                anchor.parentNode.insertBefore(div, anchor);
                bindPermsSection();
            }
        }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });

    // ---------------- event wiring (additive) ----------------
    // service worker update
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => show('Update installed / \u062a\u0645 \u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u062d\u062f\u064a\u062b', 'New version active on next load. / \u0627\u0644\u0625\u0635\u062f\u0627\u0631 \u0627\u0644\u062c\u062f\u064a\u062f \u0633\u064a\u0639\u0645\u0644 \u0639\u0646\u062f \u0627\u0644\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062a\u0627\u0644\u064a.', 'ok'));
        navigator.serviceWorker.ready.then(reg => {
            reg.addEventListener('updatefound', () => show('Update downloading', 'A new version of JannahCAD is on its way.', 'info'));
        }).catch(() => {});
    }
    // GPS first fix / loss per watch. ONE specific bilingual message per failure, per browser.
    function geoHelp(code) {
        const ua = navigator.userAgent || '';
        const samsung = /SamsungBrowser/i.test(ua), firefox = /Firefox|FxiOS/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua);
        const inApp = /FBAN|FBAV|Instagram|Line\/|Telegram|WhatsApp|MiuiBrowser.*Mobile|; wv\)|\bwv\b/i.test(ua);
        if (!window.isSecureContext) return ['GPS needs HTTPS', 'يعمل الموقع فقط عبر رابط https. Open the https address.'];
        if (code === 1) {
            let how;
            if (inApp) how = 'This looks like an in-app browser (blocks location). Open the link in Chrome or Samsung Internet. / افتح الرابط في Chrome أو Samsung Internet.';
            else if (ios) how = 'iPhone: Settings > Privacy > Location Services > Safari Websites > While Using. / الإعدادات > الخصوصية > خدمات الموقع.';
            else if (samsung) how = 'Samsung Internet: tap the lock icon in the address bar > Permissions > Location > Allow, then tap GPS again. / اضغط أيقونة القفل > الأذونات > الموقع > اسمح.';
            else if (firefox) how = 'Firefox: tap the lock icon > Permissions > Location > Allow. / اضغط القفل > الأذونات > الموقع.';
            else how = 'Chrome: tap the lock icon next to the address > Permissions > Location > Allow, then tap GPS again. If the phone Location switch is off, turn it on. / اضغط القفل بجانب العنوان > الأذونات > الموقع > اسمح.';
            return ['Location blocked / الموقع محظور', how];
        }
        if (code === 2) return ['Location unavailable / الموقع غير متاح', 'No position from the phone (error 2). Turn Location ON (High accuracy) and allow it for this browser.\nلم يصل موقع من الهاتف (الخطأ 2). فعّل الموقع بدقة عالية واسمح به لهذا المتصفح.'];
        return ['GPS still searching', 'No fix yet. Go to open sky and wait, it keeps trying.'];
    }
    window.SC_geoHelp = geoHelp;
    if (geoSupported()) {
        const origWatch = navigator.geolocation.watchPosition.bind(navigator.geolocation);
        navigator.geolocation.watchPosition = function (ok, err, opts) {
            let first = true, wid = null;
            wid = origWatch(pos => {
                if (first) { first = false; show('GPS found', 'Accuracy \u00b1' + Math.round(pos.coords.accuracy || 0) + 'm', 'ok'); }
                ok && ok(pos);
            }, e => {
                const h = geoHelp(e && e.code);
                show(h[0], h[1], e && e.code === 3 ? 'warn' : 'err');
                if (e && e.code === 1) { // denied: stop this watch so the next GPS tap asks the browser again, once
                    try { navigator.geolocation.clearWatch(wid); if (typeof gpsWatchId !== 'undefined' && gpsWatchId === wid) gpsWatchId = null; } catch (_) {}
                }
                err && err(e);
            }, opts);
            return wid;
        };
    }
    // export finished (any anchor download)
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
        if (this.download) { const _arT = !!(window.SC_lang && SC_lang() === 'ar');
            show(_arT ? 'التصدير جاهز' : 'Export ready', _arT ? (this.download + ' تم تنزيله') : (this.download + ' downloaded'), 'ok'); }
        return origClick.call(this);
    };

    // ---------------- boot ----------------
    window.addEventListener('DOMContentLoaded', () => {
        if (!localStorage.getItem(LS_DONE)) gate();
    });
})();
