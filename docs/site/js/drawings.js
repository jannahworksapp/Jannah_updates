// SurveyCAD Pro - DRAWING MANAGER (Phase-9, additive).
// AutoCAD mobile / DWG FastView style file manager: named drawings stored on
// the device, recent-first, New / Open / Rename / Duplicate / Delete, plus
// "Open .scad from device". The old single-slot SurveyCAD_Backup stays the
// crash-recovery slot; the manager adds named slots on top, read-only to the
// original save/restore logic (same data shape, same restore code path).
(function () {
    const LS = 'SC_Drawings';

    function store() { const r = storeRaw(); return (window.SC_dropMarked ? window.SC_dropMarked(r) : r); }
    function storeRaw() {
        try { const o = JSON.parse(localStorage.getItem(LS)); return (o && typeof o === 'object' && !Array.isArray(o) && o.list && typeof o.list === 'object' && !Array.isArray(o.list)) ? o : { current: null, list: {} }; }
        catch (_) { return { current: null, list: {} }; }
    }
    function saveStore(s, authoritative) {
        try { localStorage.setItem(LS, JSON.stringify(s)); return true; }
        catch (e) { window.SC_lastSaveError = String((e && e.message) || e); try { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ SAVE FAILED\nDevice storage is full or blocked: {err}', { err: window.SC_lastSaveError }), 9000); } catch (_) {} return false; }
    }
    // ---- v95: BIG drawings (over 3000 items) are stored in IndexedDB, not localStorage (which is ~5 MB and froze / failed with 100k items) ----
    const BIG_N = 3000, BigMem = {}; let bigTimers = {};
    window.SC_BIG_N = BIG_N; window.SC_isBig = () => entities.length > BIG_N;
    function idb() {
        return new Promise((res, rej) => {
            if (!window.indexedDB) return rej(new Error('IndexedDB is not available'));
            const r = indexedDB.open('sc_big', 1);
            r.onupgradeneeded = () => { r.result.createObjectStore('d'); };
            r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error || new Error('IndexedDB open failed'));
        });
    }
    function bigPut(name, data) { return idb().then(db => new Promise((res, rej) => { const tx = db.transaction('d', 'readwrite'); tx.objectStore('d').put(data, name); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error || new Error('write aborted (storage full?)')); }; })); }
    function bigGet(name) { return idb().then(db => new Promise((res, rej) => { const tx = db.transaction('d', 'readonly'), q = tx.objectStore('d').get(name); q.onsuccess = () => { db.close(); res(q.result); }; q.onerror = () => { db.close(); rej(q.error); }; })); }
    function bigDel(name) { return idb().then(db => new Promise(res => { const tx = db.transaction('d', 'readwrite'); tx.objectStore('d').delete(name); tx.oncomplete = tx.onerror = () => { db.close(); res(); }; })).catch(() => {}); }
    const bigPend = {};
    function bigSchedule(name, data, now) {
        BigMem[name] = data; clearTimeout(bigTimers[name]); delete bigPend[name];
        const go = () => { delete bigPend[name]; const t0 = Date.now(); window.SC_bigSaving = (window.SC_bigSaving || 0) + 1; bigPut(name, data).then(() => { window.SC_bigSaving--; window.SC_bigLast = { name: name, items: data.entities.length, ms: Date.now() - t0, ok: true }; if (window.SC_toast) window.SC_toast(window.SC_saveBigOnly ? window.SC_tv('⚠ Data written to device storage but NOT in the Recent list: {name} ({n} items)', { name: name, n: data.entities.length }) : window.SC_tv('✔ SAVED\n{name}: {n} items (large drawing, device storage)', { name: name, n: data.entities.length }), 3500); }).catch(e => { window.SC_bigSaving--; window.SC_bigLast = { name: name, ok: false, err: String(e && e.message || e) }; if (window.SC_toast) window.SC_toast(window.SC_tv('✖ SAVE FAILED\n{name}: {err}', { name: name, err: (e && e.message || e) }), 9000); }); };
        if (now || document.visibilityState === "hidden") go(); else { bigPend[name] = 1; bigTimers[name] = setTimeout(go, 700); }
    }
    function thumbSample(ents) { const k = Math.max(1, Math.floor(ents.length / 150)), out = []; for (let i = 0; i < ents.length && out.length < 150; i += k) { const e = ents[i]; if (e.type === 'point' || e.type === 'line' || e.type === 'pline') out.push(e); } return out; }
    window.SC_dwgBig = { put: bigPut, get: bigGet, del: bigDel };
    // v255: a reload (update, refresh) must never cut a large-drawing write to device storage. Flush the delayed write now and wait for every write to finish before reloading; if a write failed, do not reload.
    (function () {
        const orig = window.SC_reloadOnce; if (typeof orig !== 'function') return;
        const busy = () => (window.SC_bigSaving || 0) > 0 || Object.keys(bigPend).length > 0;
        window.SC_reloadOnce = function (u, f) {
            if (!busy()) return orig(u, f);
            window.SC_bigLast = null;
            try { Object.keys(bigPend).forEach(k => { const d = BigMem[k]; clearTimeout(bigTimers[k]); delete bigPend[k]; if (d) bigSchedule(k, d, true); }); } catch (_) {}
            try { if (window.SC_toast) window.SC_toast(window.SC_t('Saving the large drawing before the update ... please wait'), 8000); } catch (_) {}
            const t0 = Date.now();
            (function wait() {
                if (busy() && Date.now() - t0 < 180000) { setTimeout(wait, 200); return; }
                if (busy() || (window.SC_bigLast && window.SC_bigLast.ok === false)) { try { if (window.SC_toast) window.SC_toast(window.SC_t('✖ Update postponed: the large drawing could not be saved. Nothing was changed.'), 12000); } catch (_) {} return; }
                orig(u, f);
            })();
            return true;
        };
    })();

    // v164: layers (color, visible, locked) are part of the saved drawing
    function RLT(o) { try { window.SC_ltypes = (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (_) {} } // v274: LTYPE definitions travel with the project
    function RL(a) { try { if (Array.isArray(a)) a.forEach(p => { if (p && p[0] && p[1]) layers.set(p[0], p[1]); }); } catch (_) {} }
    window.SC_restoreLayers = RL;
    function resetLayers() { try { if (window.SC_tempMarks) window.SC_tempMarks.length = 0; } catch (_) {} try { layers.clear(); layers.set('0', { color: '#8b949e', visible: true, locked: false }); layers.set('POINTS', { color: '#ffd54f', visible: true, locked: false }); layers.set('LINES', { color: '#58a6ff', visible: true, locked: false }); layers.set('DESIGN', { color: '#3fb950', visible: true, locked: false }); } catch (_) {} }
    window.SC_resetLayers = resetLayers;
    function snapshot() {
        if (entities.length > BIG_N) return { entities: [], big: true, items: entities.length, pts: entities.filter(e => e.type === 'point').length, thumbEnts: thumbSample(entities), idTags: [], sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, updatedAt: Date.now(), impV: window.SC_IMPV || 0 };
        return { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, updatedAt: Date.now(), impV: window.SC_IMPV || 0 };
    }
    function drawingInfo(d) {
        const n = d.big ? d.items : (d.entities || []).length;
        const kb = Math.max(1, Math.round(JSON.stringify(d).length / 1024));
        return n + (n === 1 ? ' item' : ' items') + ' - ' + kb + ' KB';
    }
    // migrate the legacy single slot into a named drawing once
    function migrate() {
        const s = store();
        if (s.current || Object.keys(s.list).length) return;
        try {
            const raw = localStorage.getItem('SurveyCAD_Backup');
            if (!raw) return;
            const obj = JSON.parse(raw);
            if (obj && Array.isArray(obj.entities)) {
                s.list['My Survey'] = Object.assign({}, obj, { updatedAt: Date.now() });
                s.current = 'My Survey';
                saveStore(s);
            }
        } catch (_) {}
    }

    function saveCurrent(name) {
        const s = store();
        const nm = name || s.current;
        if (!nm) return null;
        try { if (window.SC_delUnmark) window.SC_delUnmark(nm); } catch (_) { } /* v3349: this name is being written again, so its delete marker goes */
        s.list[nm] = snapshot();
        s.current = nm;
        window.SC_cntMismatch = null;
        const okStore = saveStore(s);
        window.SC_saveOK = okStore; window.SC_saveBig = !!s.list[nm].big; window.SC_saveBigOnly = !okStore && !!s.list[nm].big;
        if (okStore) { window.SC_dirty = false; try { bigDel('__recovery'); } catch (_) {} }
        if (s.list[nm].big) {
            bigSchedule(nm, { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {} }, !!window.SC_bigNow);
            try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {}
            return nm;
        } else { bigDel(nm); delete BigMem[nm]; }
        // v61: keep the crash-recovery slot identical to the saved drawing, so reopen never restores older data
        let okBk = true; try { localStorage.setItem('SurveyCAD_Backup', JSON.stringify({ entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {} })); } catch (_) { okBk = false; }
        if (!okStore && okBk) { window.SC_saveOK = true; window.SC_dirty = false; }
        if (!okStore && !okBk) window.SC_saveOK = false;
        return nm;
    }

    // unit of a saved board: the stored one; else (older saves) an imported DWG (entities carry .dw) wider than 2000 units is millimetre
    function unitFor(dd, rec) {
        if (dd && dd.unit) return dd.unit;
        if (rec && rec.unit) return rec.unit;
        try {
            const A = (dd && dd.entities) || []; let mn = 1e300, mx = -1e300, dwg = false;
            const P = q => { if (q && isFinite(q.e)) { if (q.e < mn) mn = q.e; if (q.e > mx) mx = q.e; } };
            const st = Math.max(1, Math.floor(A.length / 4000));
            for (let i = 0; i < A.length; i += st) { const e = A[i]; if (e.dw) dwg = true; P(e.p1); P(e.p2); P(e.center); P(e.pos); if (e.pts) P(e.pts[0]); }
            if (dwg && mx - mn > 2000) return 'millimeter';
        } catch (_) {}
        return '';
    }
    window.SC_unitFor = unitFor;
    // approved warning (S14): the entity count on disk differs from the count the list recorded. Opening never writes; a later Save does replace the stored copy with what is on screen, and the toast says so.
    function warnCount(name, rec, dd) {
        try {
            rec = +rec || 0; const got = ((dd && dd.entities) || []).length;
            if (rec > 0 && got !== rec) window.SC_cntMismatch = name; if (rec > 0 && got !== rec && window.SC_toast) window.SC_toast(window.SC_tv('⚠ Saved copy of "{name}" has {got} items, but the list recorded {rec}. Opening did not change the stored copy; saving will replace it with what is on screen.', { name: name, got: got, rec: rec }), 14000);
        } catch (_) {}
    }
    function openDrawing(name) {
        const s = store();
        const d = s.list[name];
        if (!d) return false;
        if (s.current !== name && window.SC_dirty && !window.SC_gateOK) { window.SC_askSave(() => { window.SC_gateOK = true; try { openDrawing(name); } finally { window.SC_gateOK = false; } }); return true; }
        const apply = dd => {
            window.SC_dwgUnit = unitFor(dd, d);
            entities = dd.entities || [];
            idTags = dd.idTags || new Array();
            if (window.SC_resetHistory) SC_resetHistory();
            selectedIndices.clear();
            if (dd.sys && COORD_SYSTEMS.has(dd.sys)) activeCoordSys = dd.sys;
            resetLayers(); RL(dd.layers); RLT(dd.ltypes);
            const s2 = store(); s2.current = name; saveStore(s2);
            zoomExtents();
            render();
            cmdPrompt.innerText = 'OPENED: ' + name + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')';
        };
        const chk = dd => warnCount(name, d.items, dd);
        if (d.big) {
            if (BigMem[name]) { apply(BigMem[name]); chk(BigMem[name]); return true; }
            if (window.SC_toast) window.SC_toast('Loading large drawing ' + name + ' (' + d.items + (d.items === 1 ? ' item' : ' items') + ') ...', 8000);
            Promise.race([bigGet(name).then(dd => (dd && dd.entities) ? dd : recoverOrphans().then(() => bigGet(name))), new Promise((_, rj) => setTimeout(() => rj(new Error('device storage did not answer in 30 s')), 30000))]).then(dd => { if (!dd || !dd.entities) { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ The saved data of "{name}" ({items} items) was not found on this device. The board is empty because of that, not because it was cleared.', { name: nm, items: (cd.items || '?') }), 14000); return; } BigMem[name] = dd; apply(dd); chk(dd); }).catch(e => { if (window.SC_toast) window.SC_toast('\u2716 Could not load ' + name + ': ' + (e && e.message || e), 9000); });
            return true;
        }
        apply(d);
        return true;
    }

    function openManager() {
        migrate();
        const s = store();
        const names = Object.keys(s.list).sort((a, b) => (s.list[b].updatedAt || 0) - (s.list[a].updatedAt || 0));
        const esc = t => String(t).replace(/</g, '&lt;');
        const rows = names.map(n => {
            const d = s.list[n];
            const cur = n === s.current;
            return '<div class="sc-dwg-row' + (cur ? ' cur' : '') + '">' +
                '<div class="sc-dwg-main"><b>' + esc(n) + (cur ? ' (open)' : '') + '</b>' +
                '<span>' + drawingInfo(d) + ' - ' + new Date(d.updatedAt || 0).toLocaleString() + '</span></div>' +
                '<div class="sc-dwg-btns">' +
                (cur ? '' : '<button class="m-btn ok" data-open="' + esc(n) + '">OPEN</button>') +
                '<button class="m-btn" data-ren="' + esc(n) + '">Rename</button>' +
                '<button class="m-btn" data-dup="' + esc(n) + '">Copy</button>' +
                '<button class="m-btn red" data-del="' + esc(n) + '">Delete</button>' +
                '</div></div>';
        }).join('');
        const html =
            '<div class="sc-note" style="margin-bottom:8px;">Drawings are stored on this device. Current: <b>' + esc(s.current || '(unsaved)') + '</b></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scDwgNew">+ NEW DRAWING</button>' +
            '<button class="m-btn blue" id="scDwgSave">SAVE CURRENT</button></div>' +
            '<div class="m-row"><button class="m-btn blue" id="scDwgOpenFile">OPEN .scad FROM DEVICE</button></div>' +
            '<div style="max-height:46vh;overflow-y:auto;margin-top:6px;">' + (rows || '<div class="sc-note">No saved drawings yet. / لا توجد رسومات محفوظة بعد.</div>') + '</div>' +
            '<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>' +
            '<input type="file" id="scDwgFile" accept=".scad,.json" style="display:none;">';
        showModal('My Drawings', html);

        document.getElementById('scDwgNew').onclick = async () => {
            const nm = await SC_ask('New drawing name:', 'Site ' + new Date().toISOString().slice(0, 10));
            if (!nm) return;
            window.SC_dwgUnit = ''; entities = new Array(); idTags = new Array(); selectedIndices.clear(); resetLayers(); RLT(null); if (window.SC_resetHistory) SC_resetHistory(); window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {}
            const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2);
            zoomExtents(); render();
            cmdPrompt.innerText = 'NEW DRAWING: ' + nm;
            closeModal(); openManager();
        };
        document.getElementById('scDwgSave').onclick = async () => {
            const s2 = store();
            const nm = await SC_ask('Save drawing as:', s2.current || 'My Survey');
            if (!nm) return;
            saveCurrent(nm);
            cmdPrompt.innerText = 'SAVED: ' + nm;
            closeModal(); openManager();
        };
        document.getElementById('scDwgOpenFile').onclick = () => document.getElementById('scDwgFile').click();
        document.getElementById('scDwgFile').onchange = ev => {
            const f = ev.target.files[0];
            if (!f) return;
            const rd = new FileReader();
            rd.onload = async () => {
                try {
                    const obj = JSON.parse(rd.result);
                    if (!obj || !Array.isArray(obj.entities)) throw 0;
                    const nm = f.name.replace(/\.(scad|json)$/i, '') || 'Imported';
                    if (window.SC_dirty) { const ok = await new Promise(r => window.SC_askSave(() => r(true), () => r(false))); if (!ok) return; }
                    entities = obj.entities; idTags = obj.idTags || new Array(); selectedIndices.clear(); if (window.SC_resetHistory) SC_resetHistory();
                    if (obj.sys && COORD_SYSTEMS.has(obj.sys)) activeCoordSys = obj.sys;
                    window.SC_dwgUnit = (typeof obj.unit === 'string') ? obj.unit : '';
                    RL(obj.layers); RLT(obj.ltypes);
                    const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2);
                    zoomExtents(); render();
                    cmdPrompt.innerText = 'OPENED FILE: ' + nm;
                    closeModal(); openManager();
                } catch (_) { alert('\u0645\u0644\u0641 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D / Not a valid JannahCAD drawing file (the open drawing was not changed).'); }
            };
            rd.readAsText(f);
        };
        document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { openDrawing(b.getAttribute('data-open')); closeModal(); openManager(); });
        document.querySelectorAll('[data-ren]').forEach(b => b.onclick = async () => {
            const old = b.getAttribute('data-ren');
            const nm = await SC_ask('Rename drawing:', old);
            if (!nm || nm === old) return;
            const r = await renameDrawing(old, nm);
            if (!r.ok) { if (window.SC_toast) window.SC_toast('\u2716 ' + r.err, 6000); return; }
            closeModal(); openManager();
        });
        document.querySelectorAll('[data-dup]').forEach(b => b.onclick = async () => {
            const r = await copyDrawing(b.getAttribute('data-dup'), b.getAttribute('data-dup') + ' copy');
            if (!r.ok) { if (window.SC_toast) window.SC_toast('\u2716 ' + r.err, 6000); return; }
            closeModal(); openManager();
        });
        document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
            const old = b.getAttribute('data-del');
            if (!(await SC_confirm('Delete drawing "' + old + '" from this device?'))) return;
            const _r = await deleteDrawing(old);
            if (!_r || !_r.ok) { /* v3344: a delete the device did not confirm keeps this dialog open and says so in the app's own save-failure wording */
                try { if (window.SC_toast) { const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; window.SC_toast(_ar ? '\u274c \u0644\u0645 \u064a\u062a\u0645 \u0627\u0644\u062d\u0641\u0638 \u2014 \u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062c\u0647\u0627\u0632 \u0645\u0645\u062a\u0644\u0626\u0629 \u0623\u0648 \u0645\u062d\u0638\u0648\u0631\u0629' : '\u274c NOT SAVED \u2014 device storage is full or blocked', 9000); } } catch (_) { }
                return; }
            closeModal(); openManager();
        });
    }

    // keep the legacy crash-recovery slot in sync whenever the user saves
    const origSave = window.saveProjectLocal;
    if (typeof origSave === 'function') {
        window.saveProjectLocal = function () { window.SC_bigNow = true; try { if (window.SC_durableSave) window.SC_durableSave(store().current || 'My Survey', origSave); else { saveCurrent(store().current || 'My Survey'); origSave(); } } finally { window.SC_bigNow = false; } };
    }
    // save the open drawing when the page is hidden/closed
    window.addEventListener('pagehide', () => {
        return; // v173: NO autosave. Nothing is written when the page is hidden or closed.
        if (!window.SC_restored) return;
        // never overwrite a non-empty saved drawing with an empty board on close
        try { const s = store(), c = s.current && s.list[s.current]; if (!entities.length && c && ((c.entities || []).length || c.big)) return; } catch (_) {}
        saveCurrent();
    });

    // entry point: DATA menu gets a DRAWINGS button + settings Data section
    window.SC_openDrawings = openManager;
    // v147: full .scad text of ANY drawing, also a large one kept in IndexedDB (Share / Save copy from the file menu)
    async function payloadOf(name) {
        const d0 = store().list[name]; if (!d0) return null; let dd = d0;
        if (d0.big || !d0.entities || (!d0.entities.length && d0.items)) dd = BigMem[name] || await bigGet(name);
        if (!dd || !dd.entities) return null;
        return JSON.stringify({ app: 'SurveyCAD Pro', sys: dd.sys || d0.sys, unit: dd.unit || d0.unit || '', entities: dd.entities, idTags: dd.idTags || d0.idTags || [], ltypes: dd.ltypes || d0.ltypes || {} });
    }

    // ===== v180: ONE place for rename / copy / delete / recover. Large drawings keep their data in IndexedDB under the drawing NAME,
    // so every one of these moves or copies that data too, and always writes the new copy BEFORE it touches the old one. =====
    const META_KEY = 'SC_BoardMeta', OPEN_KEY = 'sc_open_dwgs';
    const cleanName = n => String(n == null ? '' : n).trim().replace(/[\\/:*?"<>|]/g, '_');
    function metaMove(old, nn) { try { const m = JSON.parse(localStorage.getItem(META_KEY) || '{}'); ['fav', 'folder'].forEach(k => { if (m[k] && old in m[k]) { if (nn) m[k][nn] = m[k][old]; delete m[k][old]; } }); localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (_) {} }
    function openListMove(old, nn) { try { const a = JSON.parse(localStorage.getItem(OPEN_KEY) || '[]'); if (!Array.isArray(a)) return; const o = a.filter(x => x !== old || nn).map(x => x === old ? nn : x).filter((x, i, r) => r.indexOf(x) === i); localStorage.setItem(OPEN_KEY, JSON.stringify(o)); } catch (_) {} }
    async function bigData(name, s) { let dd = BigMem[name]; if (!dd) { try { dd = await bigGet(name); } catch (_) {} } if ((!dd || !dd.entities) && s && s.current === name && entities.length) dd = { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {} }; return dd && dd.entities ? dd : null; }
    async function renameDrawing(old, nn) {
        nn = cleanName(nn);
        const s = store(), d = s.list[old];
        if (!d) return { ok: false, err: 'Drawing "' + old + '" was not found' };
        if (!nn) return { ok: false, err: 'Name is empty' };
        if (nn === old) return { ok: true, name: old, same: true };
        if (s.list[nn]) return { ok: false, err: 'Name exists' };
        let dd = null;
        if (d.big) {
            dd = await bigData(old, s);
            if (!dd) return { ok: false, err: 'The saved data of "' + old + '" was not found. Nothing was changed.' };
            try { await bigPut(nn, dd); } catch (e) { return { ok: false, err: 'Could not write the data (storage full?). Nothing was changed.' }; }
        }
        const s2 = store(); if (!s2.list[old]) { if (d.big) await bigDel(nn); return { ok: false, err: 'Drawing changed meanwhile' }; }
        s2.list[nn] = s2.list[old]; delete s2.list[old]; if (s2.current === old) s2.current = nn;
        if (!saveStore(s2, true)) { if (d.big) await bigDel(nn); return { ok: false, err: 'Could not save the list (storage full?). Nothing was changed.' }; }
        /* v3344 (Main 07:03): rename writes the same list, so it carries the same gap - the list is written to the
           durable store and read back before the rename reports success. A mismatch is a real failure. */
        try {
            if (window.SC_durable && window.SC_durable.put && window.SC_durable.get) {
                const _raw2 = localStorage.getItem('SC_Drawings');
                let _want2 = '';
                try { _want2 = Object.keys((JSON.parse(_raw2 || '{}').list) || {}).sort().join('|'); } catch (_) { _want2 = ''; }
                await (window.SC_durable.putStrict || window.SC_durable.put).call(window.SC_durable, 'SC_Drawings', _raw2 || '');
                const _back2 = await window.SC_durable.get('SC_Drawings');
                let _got2 = null;
                try { _got2 = Object.keys((JSON.parse(_back2 || '{}').list) || {}).sort().join('|'); } catch (_) { _got2 = null; }
                if (_got2 !== _want2) { window.SC_commitWhy = 'rename:readback'; if (d.big) await bigDel(nn); return { ok: false, err: 'Could not save the list (storage full?). Nothing was changed.' }; }
                window.SC_durableAt = Date.now();
            }
        } catch (_e2) { window.SC_commitWhy = 'rename:' + ((_e2 && _e2.message) || _e2); if (d.big) await bigDel(nn); return { ok: false, err: 'Could not save the list (storage full?). Nothing was changed.' }; }
        try { if (window.SC_delMark) window.SC_delMark(old); } catch (_) { } /* v3345: the old name is gone, so a boot must not recreate it from an older copy */
        try { if (window.SC_delUnmark) window.SC_delUnmark(nn); } catch (_) { } /* v3349: the new name is written, so it carries no marker */
        if (d.big) { clearTimeout(bigTimers[old]); delete bigTimers[old]; BigMem[nn] = dd; delete BigMem[old]; await bigDel(old); }
        metaMove(old, nn); openListMove(old, nn);
        return { ok: true, name: nn };
    }
    async function copyDrawing(old, nm) {
        const s = store(), d = s.list[old]; if (!d) return { ok: false, err: 'Drawing not found' };
        nm = cleanName(nm) || (old + ' copy'); let n = nm, i = 2; while (s.list[n]) n = nm + ' ' + (i++);
        if (d.big) { const dd = await bigData(old, s); if (!dd) return { ok: false, err: 'The saved data of "' + old + '" was not found.' }; try { await bigPut(n, JSON.parse(JSON.stringify(dd))); } catch (e) { return { ok: false, err: 'Could not write the data (storage full?)' }; } }
        const s2 = store(); s2.list[n] = JSON.parse(JSON.stringify(s2.list[old])); s2.list[n].updatedAt = Date.now();
        if (!saveStore(s2)) { if (d.big) await bigDel(n); return { ok: false, err: 'Could not save the list' }; }
        try { const m = JSON.parse(localStorage.getItem(META_KEY) || '{}'); if (m.folder && m.folder[old]) { m.folder[n] = m.folder[old]; localStorage.setItem(META_KEY, JSON.stringify(m)); } } catch (_) {}
        return { ok: true, name: n };
    }
    async function deleteDrawing(name) {
        const s = store(); if (!s.list[name]) return { ok: false, err: 'Drawing not found' };
        const big = !!s.list[name].big; delete s.list[name];
        if (s.current === name) { s.current = null; try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {} }
        /* v3273 (Main 22:42): a deleted drawing came back because the delete only reached the list. Every other copy a
           restore path can read is cleared here, for this name only:
             SC_DraftV1       - the recovery draft, carries nm
             SC_Recovery      - the 30-second recovery snapshot, carries nm (or none: then it is this board's)
             SurveyCAD_Boards - the legacy {current} pointer
             SurveyCAD_Backup - the single autosave slot (no name inside, so it goes once nothing is open)
             sc_big/__draft   - the same draft for a heavy board, in IndexedDB */
        try { const raw = localStorage.getItem('SC_DraftV1'); if (raw) { const d = JSON.parse(raw); if (!d || !Array.isArray(d.entities) || !d.entities.length) localStorage.removeItem('SC_DraftV1'); } } catch (_) { }
        try { const raw = localStorage.getItem('SC_Recovery'); if (raw) { const d = JSON.parse(raw); if (!d || !Array.isArray(d.entities) || !d.entities.length) localStorage.removeItem('SC_Recovery'); } } catch (_) { }
        try { const raw = localStorage.getItem('SurveyCAD_Boards'); if (raw) { const d = JSON.parse(raw) || {}; if (d.current === name) { d.current = ''; localStorage.setItem('SurveyCAD_Boards', JSON.stringify(d)); } } } catch (_) { }
        try { if (!s.current) localStorage.removeItem('SurveyCAD_Backup'); } catch (_) { }
        try { if (window.SC_dwgBig && SC_dwgBig.get && SC_dwgBig.del) { SC_dwgBig.get('__draft').then(function (dd) { if (dd && (!dd.nm || dd.nm === name)) SC_dwgBig.del('__draft'); }).catch(function () { }); } } catch (_) { }
        try { if (window.SC_delMark) window.SC_delMark(name); } catch (_) { } /* v3345: the marker goes first, so an older copy of the list cannot bring the name back */
        if (!saveStore(s, true)) return { ok: false, err: 'Could not save the list' };
        /* v3344 (Main 07:03): the delete used to live in memory and in localStorage only, so a kill a second or two later
           lost it and the next boot replayed an older state. The list is now written to the durable store and read back
           before the delete reports success - the same store the save path commits to. A mismatch is a real failure, and
           the caller keeps the dialog open. */
        try {
            if (window.SC_durable && window.SC_durable.put && window.SC_durable.get) {
                const _raw = localStorage.getItem('SC_Drawings');
                let _want = '';
                try { _want = Object.keys((JSON.parse(_raw || '{}').list) || {}).sort().join('|'); } catch (_) { _want = ''; }
                await (window.SC_durable.putStrict || window.SC_durable.put).call(window.SC_durable, 'SC_Drawings', _raw || '');
                const _back = await window.SC_durable.get('SC_Drawings');
                let _got = null;
                try { _got = Object.keys((JSON.parse(_back || '{}').list) || {}).sort().join('|'); } catch (_) { _got = null; }
                if (_got !== _want) { window.SC_commitWhy = 'delete:readback'; return { ok: false, err: 'Could not save the list' }; }
                window.SC_durableAt = Date.now();
            }
        } catch (_e) { window.SC_commitWhy = 'delete:' + ((_e && _e.message) || _e); return { ok: false, err: 'Could not save the list' }; }
        clearTimeout(bigTimers[name]); delete bigTimers[name]; delete BigMem[name]; if (big) await bigDel(name);
        metaMove(name, null); openListMove(name, null);
        return { ok: true };
    }
    // recovery: a large drawing whose data is missing under its own name (e.g. renamed by an older version) is relinked to the data kept under the old name
    function idbKeys() { return idb().then(db => new Promise((res, rej) => { const tx = db.transaction('d', 'readonly'), q = tx.objectStore('d').getAllKeys(); q.onsuccess = () => { db.close(); res(q.result || []); }; q.onerror = () => { db.close(); rej(q.error); }; })); }
    async function recoverOrphans() {
        const out = []; try {
            const s = store(); const keys = await idbKeys(); const have = new Set(keys.map(String));
            const missing = Object.keys(s.list).filter(n => s.list[n].big && !have.has(n));
            if (!missing.length) return out;
            const orphans = keys.map(String).filter(k => !s.list[k] && k.indexOf('__') !== 0);
            for (const nm of missing) {
                const want = s.list[nm].items; let best = null;
                for (const k of orphans) { let dd = null; try { dd = await bigGet(k); } catch (_) {} if (dd && dd.entities && dd.entities.length === want) { best = { k: k, dd: dd }; break; } }
                if (best) { await bigPut(nm, best.dd); orphans.splice(orphans.indexOf(best.k), 1); out.push(nm + ' <- ' + best.k); }
            }
        } catch (_) {}
        if (out.length && window.SC_toast) window.SC_toast('\u2714 Recovered the saved data of: ' + out.map(x => x.split(' <- ')[0]).join(', '), 9000);
        return out;
    }
    window.SC_dwgRecover = recoverOrphans;
    window.SC_dwg = {
        payload: payloadOf, rename: renameDrawing, copy: copyDrawing, remove: deleteDrawing, recover: recoverOrphans, store: function () { return (window.SC_dropMarked ? window.SC_dropMarked(store()) : store()); }, saveStore: saveStore, saveCurrent: saveCurrent, openDrawing: openDrawing,
        newBoard: function (nm) {
            window.SC_dwgUnit = ''; entities = new Array(); idTags = new Array(); selectedIndices.clear(); resetLayers(); RLT(null); if (window.SC_resetHistory) SC_resetHistory(); window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {}
            const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2);
            zoomExtents(); render();
            cmdPrompt.innerText = 'NEW DRAWING: ' + nm;
        }
    };
    migrate();
    window.SC_dwg.bigStore = { mem: BigMem, flush: function () { Object.keys(bigTimers).forEach(k => clearTimeout(bigTimers[k])); window.SC_bigNow = true; try { saveCurrent(); } finally { window.SC_bigNow = false; } } };
    window.addEventListener('load', () => {
        const restoreCur = () => { try {
            const st = store(), cd = st.current && st.list[st.current];
            if (cd && cd.big && !entities.length) {
                const nm = st.current;
                bigGet(nm).then(dd => { if (dd && dd.entities && !entities.length) { try { if ((cd.impV || 0) < (window.SC_IMPV || 0) && dd.entities.length > 3000 && !localStorage['sc_impn_' + nm]) { localStorage['sc_impn_' + nm] = '1'; setTimeout(() => { if (window.SC_toast) SC_toast(window.SC_tv('⚠ "{name}" was saved by an older version of the app. If it came from a DWG file, open that DWG file again once: the new version reads more of it (dimensions, hatch fills, colors, attribute text). Your saved copy is not changed until you save.', { name: nm }), 14000); }, 3000); } } catch (_) {} window.SC_dwgUnit = unitFor(dd, cd); entities = dd.entities; idTags = dd.idTags || new Array(); BigMem[nm] = dd; warnCount(nm, cd.items, dd); RL(dd.layers); if (dd.sys && COORD_SYSTEMS.has(dd.sys)) activeCoordSys = dd.sys; if (window.SC_resetHistory) SC_resetHistory(); try { zoomExtents(); render(); } catch (_) {} cmdPrompt.innerText = 'LAST PROJECT RESTORED (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')'; } else if (!entities.length) { try { const __f = () => { if (!entities.length && window.SC_toast) window.SC_toast(window.SC_tv('\u2716 The saved data of "{name}" ({items} items) was not found on this device. The board is empty because of that, not because it was cleared.', { name: nm, items: (cd.items || '?') }), 14000); }; __f(); setTimeout(__f, 12000); setTimeout(__f, 30000); cmdPrompt.innerText = '\u2716 Saved data of ' + nm + ' not found'; } catch (_) {} } }).catch(e => { try { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ Could not read the saved data of "{name}": {err}', { name: nm, err: (e && e.message || e) }), 14000); } catch (_) {} });
            }
        } catch (_) {} };
        recoverOrphans().then(restoreCur, restoreCur);
    });
    const mo = new MutationObserver(() => {
        if (document.getElementById('scSetSave') && !document.getElementById('scDwgMgr')) {
            const row = document.getElementById('scSetSave').closest('.m-row');
            if (!row) return;
            const div = document.createElement('div');
            div.className = 'm-row'; div.id = 'scDwgMgr';
            div.innerHTML = '<button class="m-btn ok" style="width:100%;">MY DRAWINGS (open / rename / copy / delete)</button>';
            div.querySelector('button').onclick = () => { closeModal(); openManager(); };
            row.parentNode.insertBefore(div, row);
        }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
})();

// ============================================================================
// #370: CRASH RECOVERY DRAFT (ordered by Mando, Nov 28: if the app hangs or crashes it must recover
// to the last good state). Never touches a saved board: a draft snapshot goes to a SEPARATE key
// after an edit; a save, "Don't save" or a new board removes it. At startup, if a draft survived
// (the app was killed or hung before the work was saved), the user is asked and only his tap restores it.
// ============================================================================
(function () {
    const DRAFT_KEY = 'SC_DraftV1';
    window.SC_autodraftClear = function () { try { localStorage.removeItem(DRAFT_KEY); } catch (_) {} };
    let timer = null;
    window.SC_autodraftTick = function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            try {
                if (!entities || !entities.length || !window.SC_dirty) return;
                const nm = (window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || '(unsaved)';
                localStorage.setItem(DRAFT_KEY, JSON.stringify({ v: 1, ts: Date.now(), nm: nm, entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {} }));
            } catch (_) {}
        }, 1500);
    };
    // an explicit save makes the draft redundant
    try {
        const _save = window.SC_dwg.saveCurrent;
        window.SC_dwg.saveCurrent = function () {
            const r = _save.apply(this, arguments);
            try {
                // clear only when this save holds the draft's work: Home re-saves the board that was loaded at start-up,
                // and that must not discard a draft waiting for his tap
                if (r) { const raw = localStorage.getItem(DRAFT_KEY); if (raw) { const d = JSON.parse(raw); if (JSON.stringify(d.entities) === JSON.stringify(entities)) localStorage.removeItem(DRAFT_KEY); } }
            } catch (_) {}
            return r;
        };
    } catch (_) {}
    window.SC_autodraftCheck = async function (force) {
        try {
            if (window.SC_testing && !force) return false; // never prompt inside tests
            const raw = localStorage.getItem(DRAFT_KEY); if (!raw) return false;
            const d = JSON.parse(raw); if (!d || !Array.isArray(d.entities) || !d.entities.length) { localStorage.removeItem(DRAFT_KEY); return false; }
            const when = new Date(d.ts).toLocaleString();
            const ok = await window.SC_confirm('An unsaved draft from ' + when + ' (' + d.entities.length + ' item(s)) was found. Restore it?\nوُجدت مسودة غير محفوظة من ' + when + ' (' + d.entities.length + ' عنصر). استرجاعها؟');
            if (!ok) { localStorage.removeItem(DRAFT_KEY); return false; }
            entities = d.entities; idTags = d.idTags || new Array();
            if (d.sys && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(d.sys)) activeCoordSys = d.sys;
            if (typeof d.unit === 'string') window.SC_dwgUnit = d.unit;
            try { if (window.SC_restoreLayers) SC_restoreLayers(d.layers); } catch (_) {} RLT(d.ltypes);
            try { if (window.SC_resetHistory) SC_resetHistory(); } catch (_) {}
            window.SC_dirty = true;
            try { zoomExtents(); render(); } catch (_) {}
            cmdPrompt.innerText = 'DRAFT RESTORED (' + d.entities.length + (d.entities.length === 1 ? ' item' : ' items') + ') - tap Save to keep it';
            try { if (window.SC_toast) SC_toast(window.SC_t('Unsaved draft restored. Tap Save to keep it.'), 9000); } catch (_) {}
            return true;
        } catch (_) { return false; }
    };
    window.addEventListener('load', () => { setTimeout(() => { try { window.SC_autodraftCheck(false); } catch (_) {} }, 1500); });
})();
