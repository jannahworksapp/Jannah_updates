// v262 (Main 17:58): crash recovery for the open board.
// The open board is copied to its own recovery slot every 30 s and when the page is hidden or closed. On the next
// open the app OFFERS it with its counts. It never restores by itself, never touches a saved drawing, and the slot is
// cleared as soon as the board is saved properly. Drawings above the big-drawing limit live in IndexedDB and are not copied here.
(function () {
    const KEY = 'SC_Recovery', EVERY = 30000;
    const get = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
    const del = () => { try { localStorage.removeItem(KEY); } catch (_) {} };
    const boardName = () => { // v263 (Main 20:13 item 18): the open board's name, from the live store, the saved-drawings store or the boards store
        try { const st = window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store(); if (st && st.current) return String(st.current); } catch (_) {}
        try { const c = JSON.parse(localStorage.getItem('SC_Drawings') || '{}').current; if (c) return String(c); } catch (_) {}
        try { return JSON.parse(localStorage.getItem('SurveyCAD_Boards') || '{}').current || ''; } catch (_) { return ''; } };
    function write() {
        try {
            if (typeof entities === 'undefined' || !entities || !entities.length) return;
            if (window.SC_dirty === false) { del(); return; } // saved properly: nothing to recover
            if (window.SC_isBig && window.SC_isBig()) return;  // big drawings are already kept in IndexedDB
            const d = {
                entities: entities,
                idTags: (typeof idTags !== 'undefined' ? idTags : []),
                sys: (typeof activeCoordSys !== 'undefined' ? activeCoordSys : undefined),
                unit: (window.SC_unitOf && window.SC_unitOf()) || '',
                layers: (typeof layers !== 'undefined' ? Array.from(layers) : []),
                ts: Date.now(), cur: boardName()
            };
            localStorage.setItem(KEY, JSON.stringify(d));
        } catch (_) {}
    }
    window.SC_recoveryWrite = write;
    window.SC_recoveryClear = del;
    function offer() {
        let d = null; try { d = JSON.parse(get() || 'null'); } catch (_) {}
        if (!d || !Array.isArray(d.entities) || !d.entities.length) return;
        if (document.getElementById('scRecYes')) return;
        const pts = d.entities.filter(x => x && x.type === 'point').length, n = d.entities.length;
        const when = d.ts ? new Date(d.ts).toLocaleString() : '';
        /* v3320 (measured 00:05 on v3319): while the recovery prompt is open the permissions gate sat above it -
           gate z-index 100500 against the dialog's 90600, and elementFromPoint at the centre of #scRecYes returned a
           paragraph of the gate, so the tap never reached the button. The gate is not delayed, skipped or changed: only
           this dialog's layer rises while it is open, and the layer goes back to exactly what it was the moment it closes. */
        try {
            const _umz = document.getElementById('universalModal');
            if (_umz) {
                const _prevZ = _umz.style.getPropertyValue('z-index'), _prevP = _umz.style.getPropertyPriority('z-index');
                _umz.style.setProperty('z-index', '100600', 'important');
                const back = () => { try { if (_prevZ) _umz.style.setProperty('z-index', _prevZ, _prevP || 'important'); else _umz.style.removeProperty('z-index'); } catch (e) { } };
                const _mo = new MutationObserver(() => {
                    let shown = false;
                    try { shown = getComputedStyle(_umz).display !== 'none' && _umz.getBoundingClientRect().height > 2; } catch (e) { }
                    if (!shown) { back(); try { _mo.disconnect(); } catch (e) { } }
                });
                try { _mo.observe(_umz, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) { }
                setTimeout(() => { try { _mo.disconnect(); } catch (e) { } let shown = false; try { shown = getComputedStyle(_umz).display !== 'none' && _umz.getBoundingClientRect().height > 2; } catch (e) { } if (!shown) back(); }, 180000);
            }
        } catch (e) { }
        showModal('Recover unsaved board',
            '<div class="sc-note"><b>' + String(d.cur || 'Untitled').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]) + '</b><br>' + pts + (pts === 1 ? ' point' : ' points') + ', ' + n + (n === 1 ? ' item' : ' items') + '' + (when ? '<br>' + when : '') + '</div>' +
            '<div class="sc-note">The app closed before this board was saved. Recovering loads it in memory; your saved drawings are not touched.</div>' +
            '<div class="m-row"><button class="m-btn" id="scRecNo">Discard</button><button class="m-btn ok" id="scRecYes">Recover unsaved board</button></div>');
        document.getElementById('scRecYes').onclick = () => {
            try {
                entities = d.entities; if (Array.isArray(d.idTags)) idTags = d.idTags;
                if (d.sys && typeof activeCoordSys !== 'undefined') activeCoordSys = d.sys;
                if (window.SC_restoreLayers) window.SC_restoreLayers(d.layers);
                selectedIndices.clear(); render(); if (window.SC_hideHome) SC_hideHome();
                window.SC_dirty = true; closeModal();
                cmdPrompt.innerText = 'RECOVERED ' + n + ' item(s) from the recovery slot - save the board when ready';
            } catch (_) {}
        };
        document.getElementById('scRecNo').onclick = () => { del(); closeModal(); };
    }
    // Main 20:00: a page killed without pagehide lost up to 30 s of work. Now checked every 4 s, written only when the board changed.
    let sig = '';
    setInterval(() => { try { if (typeof entities === 'undefined' || !entities || !entities.length) { sig = ''; return; } const u = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0; const s2 = entities.length + ':' + u + ':' + (window.SC_dirty === false ? 0 : 1); if (s2 !== sig) { sig = s2; write(); } } catch (_) {} }, 4000);
    setInterval(write, EVERY);
    window.addEventListener('pagehide', write);
    document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });

    // v274 (Main 18:04): the open board is written to its named drawing in SC_Drawings on every edit (short debounce) and on
    // pagehide / hidden. Before, it reached SC_Drawings only on return to Home, so a killed tab left "entities":[] there and 0 items on the chip.
    // Only a board that already has a name is written (an unnamed one stays in the recovery slot); an empty board never replaces a stored one that has items.
    let asSig = '', asBusy = false;
    const asSigNow = () => { const u = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0; let h = 0; try { const n = entities.length, st = Math.max(1, Math.floor(n / 200)); for (let i = 0; i < n; i += st) { const e = entities[i]; h = (h * 31 + (+(e && (e.e || (e.p1 && e.p1.e) || (e.pts && e.pts[0] && e.pts[0].e)) || 0) * 1000 | 0)) | 0; } } catch (_) {} return entities.length + ':' + u + ':' + h; };
    function autoSave() {
        if (asBusy) return; asBusy = true;
        try {
            if (typeof entities === 'undefined' || !entities || !entities.length) return;
            if (window.SC_dirty === false) return;
            const D = window.SC_dwg; if (!D || !D.store || !D.saveCurrent) return;
            const cur = D.store().current; if (!cur) return;
            const sg = asSigNow(); if (sg === asSig) return;
            if (D.saveCurrent(cur)) asSig = sg;
        } catch (_) {} finally { asBusy = false; }
    }
    window.SC_autoSaveNow = autoSave;
    /* v3193: same order as b5.js - no automatic saving. */
    if (!window.SC_AUTOSAVE_OFF) setInterval(autoSave, 2000);
    window.addEventListener('pagehide', autoSave);
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoSave(); });
    // v274 (Main 18:12): #universalModal sits at z-index 80, the Home screen at 90000, so a modal opened while Home is showing (the recovery offer on reload)
    // was drawn and hit-tested UNDER Home: elementFromPoint at the button returned the Home layer and real taps did nothing. A modal opened over a visible Home now rides above it.
    try {
        const _sm = window.showModal;
        if (typeof _sm === 'function' && !_sm.__overHome) {
            const w = function () {
                const r = _sm.apply(this, arguments);
                try { const m = document.getElementById('universalModal'), h = document.getElementById('scHome'); if (m) { const up = !!(h && getComputedStyle(h).display !== 'none'); m.classList.toggle('sc-over-home', up); } } catch (_) { }
                return r;
            };
            w.__overHome = true; window.showModal = w; try { showModal = w; } catch (_) { }
        }
    } catch (_) { }
    window.addEventListener('load', () => setTimeout(offer, 1200));
})();
