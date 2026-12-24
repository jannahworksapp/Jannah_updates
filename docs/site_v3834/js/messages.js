// StakeCAD Survey - ADMIN MESSAGING CLIENT (Phase-8, additive).
// Active only when config license.mode === 'server'. In static mode: no-op,
// UI stays hidden, nothing phones home. Polls the license server for
// announcements / admin replies / version control, shows them via SC_notify.
(function () {
    let base = null, appVersion = '';
    try {
        fetch('config/settings.json').then(r => r.json()).then(cfg => {
            appVersion = cfg.version || '';
            if (cfg.license && cfg.license.mode === 'server' && cfg.license.apiBase) {
                base = cfg.license.apiBase;
                start();
            }
        }).catch(() => {});
    } catch (_) {}

    function lic() { try { return JSON.parse(localStorage.getItem('SC_ServerLicense') || 'null'); } catch (_) { return null; } }
    function devId() { try { return localStorage.getItem('SC_DeviceId') || ''; } catch (_) { return ''; } }
    const LS_POLL = 'sc_msg_last_poll';
    function lastPoll() { return parseInt(localStorage.getItem(LS_POLL) || '0', 10) || 0; }

    async function api(path, body) {
        const r = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        return r.json();
    }

    async function poll() {
        if (!base) return;
        const l = lic();
        try {
            const d = await api('/api/msg/poll', {
                token: l && l.token, key: l && l.key, deviceId: devId(),
                since: lastPoll(), appVersion
            });
            if (!d || d.status !== 'ok') return;
            (d.announcements || []).forEach(a => SC_notify && SC_notify.show('Announcement', a.text, 'info'));
            (d.replies || []).forEach(m => SC_notify && SC_notify.show('Message from support', m.text, 'ok'));
            if (d.version && d.version.latest && appVersion && d.version.latest !== appVersion) {
                SC_notify && SC_notify.show(
                    d.version.force ? 'Update required' : 'Update available',
                    'Version ' + d.version.latest + (d.version.note ? ': ' + d.version.note : '') + ' - reload the app to update.',
                    d.version.force ? 'err' : 'warn');
            }
            localStorage.setItem(LS_POLL, String(d.now || Date.now()));
        } catch (_) { /* offline: try again next poll */ }
    }

    async function send(text) {
        if (!base) return { ok: false, reason: 'static' };
        const l = lic();
        try {
            const d = await api('/api/msg/send', { token: l && l.token, key: l && l.key, deviceId: devId(), text });
            return { ok: d && d.status === 'ok' };
        } catch (_) { return { ok: false, reason: 'offline' }; }
    }
    window.SC_messages = { send, poll, active: () => !!base };

    // Settings section: contact the developer (injected like the perms section)
    const mo = new MutationObserver(() => {
        if (document.getElementById('scSetSavePrefs') && !document.getElementById('scMsgSection')) {
            const anchor = document.getElementById('scSetSavePrefs').closest('.m-row');
            if (!anchor || !base) return;
            const div = document.createElement('div');
            div.id = 'scMsgSection';
            div.innerHTML = '<div class="sc-set-section"><div class="sc-set-title">Contact Developer</div>' +
                (base ?
                    '<textarea id="scMsgText" rows="2" style="width:100%;background:#0d1117;color:#e2e8f0;border:1px solid #30363d;border-radius:7px;padding:6px;font-size:12px;" placeholder="Write a message to the developer..."></textarea>' +
                    '<div class="m-row"><button class="m-btn blue" id="scMsgSend">SEND MESSAGE</button></div>' +
                    '<div class="sc-note">Goes to the app admin with your license key; replies arrive here as notifications.</div>'
                    : '<div class="sc-note">Messaging is off in this build (static mode, no server configured).</div>') +
                '</div>';
            anchor.parentNode.insertBefore(div, anchor);
            const btn = document.getElementById('scMsgSend');
            if (btn) btn.onclick = async () => {
                const ta = document.getElementById('scMsgText');
                const text = (ta.value || '').trim();
                if (!text) return;
                btn.disabled = true; btn.innerText = 'SENDING...';
                const r = await send(text);
                btn.disabled = false; btn.innerText = 'SEND MESSAGE';
                if (r.ok) { ta.value = ''; SC_notify && SC_notify.show('Message sent', 'The developer will reply here.', 'ok'); }
                else SC_notify && SC_notify.show('Not sent', r.reason === 'offline' ? 'No connection - try later.' : 'Messaging unavailable.', 'err');
            };
        }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });

    function start() {
        poll();
        setInterval(poll, 15 * 60 * 1000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
    }
})();
