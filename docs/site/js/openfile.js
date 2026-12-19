// SurveyCAD Pro - OPEN FILE (additive): explicit "Open File" entry, files received from the Android APK
// (intent VIEW/SEND) or from the PWA share sheet (share_target), all routed to the existing import parsers.
(function () {
    try { if ((window.__scQ && window.__scQ.length) || /[?&]shared=1/.test(location.search)) window.SC_homeShown = 1; } catch (_) {}
    function runImport(file) {
        if (typeof handleFileImport !== 'function') return;
        const before = entities.length;
        handleFileImport({ files: { item: () => file, length: 1 } });
        // v41: after the (async) parse, report the real count, auto-save so it is there when the app is reopened, and View-All
        setTimeout(() => {
            try {
                if (window.SC_importPending) return;
                const added = entities.length - before;
                if (added > 0) {
                    
                    try { zoomExtents(); render(); } catch (_) {}
                    cmdPrompt.innerText = added + (added === 1 ? ' item' : ' items') + ' imported from ' + file.name + ' (not saved yet - tap Save)';
                } else if (!/^(IMPORTED|PROJECT|DXF)/.test(cmdPrompt.innerText)) {
                    cmdPrompt.innerText = 'NO POINTS FOUND in ' + file.name + ' - check the format';
                }
            } catch (_) {}
        }, 700);
    }
    // .scad replaces the whole drawing: ask first, never silently
    function guardReplace(file, go) {
        if (!/\.scad$/i.test(file.name) || !entities.length) return go();
        const d = document.createElement('div'); d.id = 'scOpenDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9998;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:15px;font-weight:bold;">' + t + '</button>';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);color:#e6edf3;"><div style="font-size:16px;font-weight:bold;text-align:center;">فتح مشروع / Open project</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;text-align:center;">' + file.name + '<br>سيحل محل الرسم الحالي. / It will replace the current drawing.</div>' +
            B('scOpenSave', 'حفظ الحالي أولاً ثم فتح / Save current, then open', '#238636') + B('scOpenRep', 'استبدال / Replace', '#b62324') + B('scOpenNo', 'إلغاء / Cancel', '#21262d') + '</div>';
        document.body.appendChild(d);
        document.getElementById('scOpenNo').onclick = () => d.remove();
        document.getElementById('scOpenRep').onclick = () => { d.remove(); go(); };
        document.getElementById('scOpenSave').onclick = async () => {
            const n = ((await SC_ask('اسم الحفظ / Save name:', 'Drawing ' + new Date().toISOString().slice(0, 10))) || '').trim();
            if (!n) return;
            try { const s = JSON.parse(localStorage.getItem('SC_Drawings')) || { current: null, list: {} }; s.list[n] = { entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers), updatedAt: Date.now() }; s.current = null; localStorage.setItem('SC_Drawings', JSON.stringify(s)); } catch (_) {}
            d.remove(); go();
        };
    }
    /* v3512: the OPENING line was written AFTER guardReplace, so for a file whose import finishes in the same tick the
       prompt kept saying OPENING after the OPENED line had already been printed (reviewer, 19 Dec). The text is set
       before the import starts, so the OPENED line is always the last word. */
    function openFileObj(file) { if (!file) return; try { closeModal(); } catch (_) {} cmdPrompt.innerText = 'OPENING: ' + file.name; guardReplace(file, () => runImport(file)); }
    window.SC_openFileObj = openFileObj;

    // explicit picker (phone file picker, any file type)
    window.SC_openFile = function () {
        let inp = document.getElementById('scOpenInput');
        if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'scOpenInput'; inp.style.display = 'none'; document.body.appendChild(inp); }
        inp.value = '';
        inp.onchange = () => {
            const f = inp.files && inp.files[0];
            if (f) {
                // v273 (Main 10:04): the Files screen has to SHOW what it did. Every file opened in this session is
                // remembered here (name, time, point count once the import has run) and drawn as a bar over the grid.
                try {
                    window.SC_sessionFiles = window.SC_sessionFiles || [];
                    const rec = { name: f.name, at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), pts: null };
                    window.SC_sessionFiles.push(rec);
                    setTimeout(() => { try { rec.pts = (typeof entities !== 'undefined' && entities.filter(x => x.type === 'point').length) || 0; } catch (_) {} }, 2500);
                } catch (_) {}
                window.SC_openExternal(f); try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
            }
        };
        inp.click();
    };

    // from the Android APK (base64) or any caller
    window.SC_openSharedFile = function (name, b64) {
        // v90: a file handed over by the Android app must never open UNDER the home screen (the home appears ~2 s after launch).
        try { window.SC_homeShown = 1; if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        try {
            const bin = atob(b64), u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            window.SC_openExternal(new File([u8], name || 'shared.txt'));
        } catch (e) { cmdPrompt.innerText = 'OPEN FAILED: ' + e.message; }
    };
    function drain() { const q = window.__scQ || []; window.__scQ = []; q.forEach(a => window.SC_openSharedFile(a[0], a[1])); }
    window.SC_drainShared = drain;
    setTimeout(drain, 800);
    // v91: installed PWA file handler (Chromium launchQueue): files opened from the OS go to the same open path.
    try { if (window.launchQueue && window.launchQueue.setConsumer) window.launchQueue.setConsumer(async lp => { for (const h of (lp.files || [])) { try { const f = await h.getFile(); window.SC_homeShown = 1; if (window.SC_hideHome) window.SC_hideHome(); window.SC_openExternal(f); } catch (_) {} } }); } catch (_) {}
    // v91: manifest shortcuts (?act=new / open / file)
    try { const act = (location.search.match(/[?&]act=(\w+)/) || [])[1]; if (act) { window.SC_homeShown = 1; setTimeout(() => { try { if (window.SC_hideHome) window.SC_hideHome(); if (act === 'new' && window.SC_newDrawing) window.SC_newDrawing(); else if (act === 'open' && window.SC_openDrawingDlg) window.SC_openDrawingDlg(); else if (act === 'file' && window.SC_openFile) window.SC_openFile(); } catch (_) {} }, 1200); } } catch (_) {}

    // PWA share_target: the service worker stored the shared files in cache "sc-share"
    async function fromShareCache() {
        if (!/[?&]shared=1/.test(location.search) || !window.caches) return;
        try { const mf = /[?&]sharefail=(\d+)/.exec(location.search); if (mf) { const m = 'Shared file could not be received (' + mf[1] + ')'; if (window.SC_toast) SC_toast(window.SC_tv('Shared file could not be received ({code})', { code: mf[1] }), 8000); cmdPrompt.innerText = m; } } catch (_) { }
        try {
            const c = await caches.open('sc-share'), keys = await c.keys();
            for (const k of keys) { const r = await c.match(k); const b = await r.blob(); const name = decodeURIComponent((k.url.split('/').pop() || 'shared.txt')).replace(/^\d{10,}-\d+-/, ''); await c.delete(k); window.SC_openExternal(new File([b], name)); }
            history.replaceState(null, '', location.pathname);
        } catch (e) { try { const m = 'Shared file could not be opened'; if (window.SC_toast) SC_toast(window.SC_t(m), 8000); cmdPrompt.innerText = m; } catch (_) { } }
    }
    setTimeout(fromShareCache, 900);

    // Android APK only: blob/data downloads cannot use the WebView downloader, hand them to the native bridge
    if (window.SCAndroid && SCAndroid.saveFile) {
        const origClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
            const a = this;
            if (a.download && /^(blob:|data:)/.test(a.href)) {
                if (window.SC_pickMode && SC_pickMode()) { fetch(a.href).then(r => r.blob()).then(b => SC_nativeSave(b, a.download, b.type)).catch(e => { try { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); } catch (_) { } }); return; }
                fetch(a.href).then(r => r.blob()).then(b => { const fr = new FileReader(); fr.onload = () => { const s = String(fr.result); SCAndroid.saveFile(a.download, s.slice(s.indexOf(',') + 1), b.type || 'application/octet-stream'); try { cmdPrompt.innerText = 'SAVED TO DOWNLOADS: ' + a.download; } catch (_) {} }; fr.readAsDataURL(b); });
                return;
            }
            return origClick.apply(this, arguments);
        };
    }
})();
