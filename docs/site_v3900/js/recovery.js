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
                clayer: (window.SC_curLayer || ''), clayerSet: 1,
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
        showModal('Recover unsaved board',
            '<div class="sc-note"><b>' + String(d.cur || 'Untitled').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]) + '</b><br>' + pts + (pts === 1 ? ' point' : ' points') + ', ' + n + (n === 1 ? ' item' : ' items') + '' + (when ? '<br>' + when : '') + '</div>' +
            '<div class="sc-note">The app closed before this board was saved. Recovering loads it in memory; your saved drawings are not touched.</div>' +
            '<div class="m-row"><button class="m-btn" id="scRecNo">Discard</button><button class="m-btn ok" id="scRecYes">Recover unsaved board</button></div>');
        document.getElementById('scRecYes').onclick = () => {
            try {
                entities = d.entities; if (Array.isArray(d.idTags)) idTags = d.idTags;
                if (d.sys && typeof activeCoordSys !== 'undefined') activeCoordSys = d.sys;
                if (window.SC_restoreLayers) window.SC_restoreLayers(d.layers);
                if (window.SC_clayerRestore) window.SC_clayerRestore(d);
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
    let asSig = '', asBusy = false, asPendSig = '', asPendAt = 0, asWroteAt = 0;
    const asSigNow = () => { const u = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0; let h = 0; try { const n = entities.length, st = Math.max(1, Math.floor(n / 200)); for (let i = 0; i < n; i += st) { const e = entities[i]; h = (h * 31 + (+(e && (e.e || (e.p1 && e.p1.e) || (e.pts && e.pts[0] && e.pts[0].e)) || 0) * 1000 | 0)) | 0; } } catch (_) {} return entities.length + ':' + u + ':' + h; };
    function autoSave(force) {
        /* v3516 (owner 28/11 "no autosave - save when I ask" + Main 19 Dec): this 2 s tick NEVER writes the named drawing.
           The drawing changes only on a save the owner asks for; what this writes is the separate recovery snapshot (key
           __recovery, written by safety.js), which the next launch offers as a RESTORE, never as a save. A DWG import
           writes its own complete copy when it finishes (b4.js openExternal), and that save clears the recovery copy. */
        if (window.SC_importBusy) return;
        if (asBusy) return; asBusy = true;
        try {
            if (typeof entities === 'undefined' || !entities || !entities.length) return;
            if (window.SC_dirty === false) return;
            const D = window.SC_dwg; if (!D || !D.store) return;
            if (!D.store().current) return;
            const sg = asSigNow(); if (sg === asSig) return;
            /* v3546: the recovery snapshot is a full deep copy of every entity - on a 14,641-item board that single
               IndexedDB put held the main thread for ~163 ms, and it landed right after the edit the owner just made
               (the long task of 88-280 ms). The snapshot is never on the interaction path now: an edit only marks it
               pending, and the same 2 s tick writes it once the board has been still for AS_IDLE_MS. pagehide /
               hidden / low battery / low memory still write it immediately (force), so crash safety is unchanged. */
            if (!force) {
                if (sg !== asPendSig) { asPendSig = sg; asPendAt = Date.now(); return; }
                if (Date.now() - asPendAt < 6000) return;
                if (Date.now() - asWroteAt < 15000) return;
            }
            if (window.SC_writeRecovery) { window.SC_writeRecovery('open board changed'); asSig = sg; asPendSig = ''; asWroteAt = Date.now(); }
        } catch (_) {} finally { asBusy = false; }
    }
    window.SC_autoSaveNow = autoSave;
    setInterval(autoSave, 2000);
    window.addEventListener('pagehide', () => autoSave(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoSave(true); });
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
