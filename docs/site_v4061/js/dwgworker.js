// SurveyCAD Pro - DWG reader worker (v93). Runs libredwg (WebAssembly) OFF the main thread so the screen never freezes,
// reports stages, and can be cancelled / timed out (the page terminates this worker).
let lib = null, ck = null;
/* v4059 (Main 20:13): the reader's result used to travel as ONE message - 51,807 entities, 10.5 MB of objects, and the
   main thread paid ~680 ms to deserialize it inside a single 724 ms task (measured: the handler itself is 41.8 ms). It now
   travels in 8 messages. Same objects, same fields, same order: the main thread concatenates the parts and only then calls
   the import. A part that does not arrive is asked for again, and an incomplete set never opens a board. */
let _lastDb = null;
function postDb(db) {
    _lastDb = db;
    const list = (db && db.entities) || [];
    const total = list.length;
    const N = Math.max(1, Math.min(8, Math.ceil(total / 2000)));
    self.postMessage({ stage: 'db0', n: N, total: total, tables: (db && db.tables) || {}, meta: (db && db.meta) || null });
    let i = 0;
    const step = function () {
        if (i >= N) { self.postMessage({ stage: 'dbEnd', n: N, total: total }); return; }
        const a = Math.floor(total * i / N), b = Math.floor(total * (i + 1) / N);
        self.postMessage({ stage: 'dbChunk', i: i, n: N, a: a, b: b, ents: list.slice(a, b) });
        i++;
        setTimeout(step, 0);
    };
    step();
}
self.onmessage = async ev => {
    const d = ev.data || {};
    if (d && d.resend) { try { if (_lastDb) postDb(_lastDb); } catch (_) { } return; }
    try {
        // v191: rebar (RBCR_*) drawing pass. Runs alone, AFTER the main drawing is already on the board, so a phone that runs out of memory here loses nothing.
        if (d.rbcrOnly) {
            self.postMessage({ stage: 'convert', msg: 'Reading the rebar drawing stored in the file' });
            if (!lib) { const m2 = await import(d.base + 'dist/libredwg-web.js'); lib = { L: await m2.LibreDwg.create(d.base + 'wasm'), T: m2.Dwg_File_Type }; }
            /* v3810: SC_tol must exist BEFORE either rebar path decodes anything - rbcr.arcFrom3 tests SC_tol.below(.., SC_tol.M.TINY)
               and it is a main-thread global. The guard used to sit after the DXF write, i.e. after the first decode opportunity. */
            try { if (typeof self.SC_tol === 'undefined') self.SC_tol = { below: function (a, b) { return a < b; }, above: function (a, b) { return a > b; }, M: { TINY: 1e-12 } }; } catch (_) { }
            /* v3810 (owner 24 Dec: "the board loads all at once, at maximum speed and accuracy"): the proxy graphics of the
               rebar objects are read straight out of the DWG. dwg_write_dxf serialised the WHOLE file to DXF text (measured
               1,590-1,659 ms on the 12.7 MB stair drawing) only for the 986 proxy entities to be found again inside that
               text; the same bytes come out of dwg_entity_get_preview per object in 19-27 ms, and the decoded result is
               identical (same 16,152 entities, same prims, same hash of the byte stream). The DXF path below stays as the
               fallback: if this returns nothing, nothing changes. */
            try {
                /* v3813 (owner 24 Dec: maximum lightness, no behaviour change): dwg_read_data copies the bytes into the wasm heap
                   itself, so the extra 12.7 MB slice(0) here was a second full copy of the file held for the whole rebar pass -
                   and this pass runs WHILE the main read is still going, which is exactly when memory is tightest. The bytes
                   are passed as they arrived (transferred into this worker); nothing downstream reads d.ab again except the
                   DXF fallback, which takes its own slice. Measured: same 16,152 rebar entities, same prims, same hash. */
                const dw = lib.L.dwg_read_data(d.ab, lib.T.DWG);
                const W = lib.L.wasmInstance;
                if (dw && W) {
                    const nObj = W.dwg_get_num_objects(dw);
                    const recs = [];
                    for (let i = 0; i < nObj; i++) {
                        const obj = W.dwg_get_object(dw, i); if (!obj) continue;
                        if (W.dwg_object_get_fixedtype(obj) !== 65534) continue; // app-class (proxy) objects only
                        let g = null; try { g = lib.L.dwg_entity_get_preview(obj); } catch (_) { g = null; }
                        if (!g || !g.length) continue;
                        let ent = null; try { ent = W.dwg_object_to_entity(obj); } catch (_) { }
                        let layer = '0', aci = 256, handle = '';
                        try { const ref = lib.L.dwg_object_entity_get_layer_object_ref(ent); if (ref && ref.handleref) layer = String(ref.handleref.value); } catch (_) { }
                        try { const c = lib.L.dwg_object_entity_get_color_object(ent); if (c && c.index !== undefined) aci = c.index; } catch (_) { }
                        try { const hv = lib.L.dwg_obj_get_handle_value(obj); handle = (typeof hv === 'number') ? hv.toString(16) : String(hv || ''); } catch (_) { }
                        recs.push({ bytes: g, layer: layer, aci: aci, handle: handle });
                    }
                    if (recs.length) {
                        const ad = await import(new URL('cadkit_adapt.js', self.location.href).href);
                        const rb = await import(new URL('rbcr.js', self.location.href).href);
                        const rr = rb.rbcrFromRecords(recs, ad.aciHex);
                        try { lib.L.dwg_free(dw); } catch (_) { }
                        postDb({ tables: { LAYER: { entries: [] }, BLOCK_RECORD: { entries: [] } }, entities: rr.entities, meta: { rbcr: { proxyEntities: rr.proxyEntities, prims: rr.prims, drawn: rr.entities.length, bad: rr.stats && rr.stats.bad, skip: rr.stats && rr.stats.skip, layerByHandle: 1 } } });
                        return;
                    }
                    try { lib.L.dwg_free(dw); } catch (_) { }
                }
            } catch (_) { }
            const dxf = lib.L.dwg_write_dxf(d.ab);
            if (!dxf || !dxf.length) throw new Error('the second reader could not convert this file');
            const ad = await import(new URL('cadkit_adapt.js', self.location.href).href);
            /* v3517 (owner 19 Dec: "the drawing opens complete"): rbcr.js decodes the rebar proxy graphics with arcFrom3,
               which tests SC_tol.below(.., SC_tol.M.TINY). SC_tol is a MAIN-THREAD global (b1.js:844) and does not exist in
               this worker, so every ARC3 record threw ReferenceError, was counted as "damaged" (1,416 of them on board-3)
               and all 1,416 rebar arcs were lost. Same value as SC_tol.M.TINY, so nothing else changes. */
            try { if (typeof self.SC_tol === 'undefined') self.SC_tol = { below: function (a, b) { return a < b; }, above: function (a, b) { return a > b; }, M: { TINY: 1e-12 } }; } catch (_) { }
            const rb = await import(new URL('rbcr.js', self.location.href).href);
            const r = rb.rbcrFromDxfBytes(dxf, ad.aciHex);
            postDb({ tables: { LAYER: { entries: [] }, BLOCK_RECORD: { entries: [] } }, entities: r.entities, meta: { rbcr: { proxyEntities: r.proxyEntities, prims: r.prims, drawn: r.entities.length, bad: r.stats && r.stats.bad, skip: r.stats && r.stats.skip } } });
            return;
        }
        // v155: primary reader = cadkit (MIT OR Apache-2.0). libredwg stays only as a fallback until removed.
        if (!d.noCadkit && ck !== false) {
            try {
                if (!ck) {
                    self.postMessage({ stage: 'load', msg: 'Loading the DWG reader (about 4 MB, first time only)' });
                    const root = d.base.replace(/libredwg\/$/, 'cadkit/');
                    const m = await import(root + 'cadkit_wasm.js'); await m.default({ module_or_path: root + 'cadkit_wasm_bg.wasm' });
                    const ad = await import(new URL('cadkit_adapt.js', self.location.href).href);
                    ck = { read: m.read, toDb: ad.toDb };
                }
                self.postMessage({ stage: 'parse', msg: 'Reading the drawing (' + Math.round(d.ab.byteLength / 1024) + ' KB)' });
                const doc = ck.read(new Uint8Array(d.ab.slice(0)));
                self.postMessage({ stage: 'convert', msg: 'Converting drawing data' });
                const j = JSON.parse(doc.toJsonString(false)); try { doc.free(); } catch (_) {}
                let extra = null;
                try {
                    const mo = ((j.models || []).find(x => x.kind === 'model') || (j.models || [])[0] || { entities: [] }).entities || [];
                    if (mo.some(e => e.kind && e.kind.type === 'unknown' && (e.kind.type_name === 'dwg.ACAD_TABLE' || e.kind.type_name === 'dwg.MULTILEADER'))) {
                        // cadkit has the table's lines and text (block *T) but not where the table sits: read the position with the backup reader.
                        self.postMessage({ stage: 'convert', msg: 'Placing tables (second reader)' });
                        if (!lib) { const base = d.base; const m2 = await import(base + 'dist/libredwg-web.js'); lib = { L: await m2.LibreDwg.create(base + 'wasm'), T: m2.Dwg_File_Type }; }
                        const dw0 = lib.L.dwg_read_data(d.ab.slice(0), lib.T.DWG);
                        if (dw0) { const db0 = lib.L.convert(dw0); try { lib.L.dwg_free(dw0); } catch (_) {} extra = { tablePos: {}, tableBlock: {}, mleaders: {} };
                            (db0.entities || []).forEach(e => { if (e.type === 'MULTILEADER' && e.textContent && e.textAnchor) { const ls = []; (e.leaderSections || []).forEach(sc => (sc.leaderLines || []).forEach(L => { const pts = (L.vertices || []).slice(); if (sc.lastLeaderLinePoint) pts.push(sc.lastLeaderLinePoint); if (pts.length > 1) ls.push(pts); })); extra.mleaders[parseInt(e.handle, 16)] = { text: e.textContent, p: e.textAnchor, h: e.textHeight || 0, rot: e.textRotation || 0, lines: ls }; } if (e.type === 'ACAD_TABLE' && e.startPoint) { const id = parseInt(e.handle, 16); extra.tablePos[id] = e.startPoint; if (e.blockRecordHandle) extra.tableBlock[id] = parseInt(e.blockRecordHandle, 16); } }); }
                    }
                } catch (_) { extra = null; }
                try { // true per-attribute visibility comes from the second reader (cadkit does not expose it)
                    const mo2 = ((j.models || []).find(x => x.kind === 'model') || (j.models || [])[0] || { entities: [] }).entities || [];
                    /* v3521 (owner 20 Dec, speed): this second, full libredwg read of the same file exists only to learn
                       which ATTRIBs are invisible. cadkit already gives that flag on every attribute (measured on board-2:
                       4,080 attributes, 0 without the flag), so the read is only done when cadkit really cannot say - it
                       cost 3.6 s of the open on board-2 and changed nothing that is drawn. */
                    const needVis = mo2.some(e => e.kind && e.kind.type === 'insert' && e.attributes && e.attributes.length && e.attributes.some(a => a.invisible === undefined));
                    if (needVis) {
                        self.postMessage({ stage: 'convert', msg: 'Reading attribute visibility (second reader)' });
                        if (!lib) { const base = d.base; const m2 = await import(base + 'dist/libredwg-web.js'); lib = { L: await m2.LibreDwg.create(base + 'wasm'), T: m2.Dwg_File_Type }; }
                        const dw1 = lib.L.dwg_read_data(d.ab.slice(0), lib.T.DWG);
                        if (dw1) { const db1 = lib.L.convert(dw1); try { lib.L.dwg_free(dw1); } catch (_) {}
                            const av = {}; (db1.entities || []).forEach(e => { if (e.type === 'INSERT' && e.attribs && e.attribs.length) av[parseInt(e.handle, 16)] = e.attribs.map(x => x.isVisible !== false && !!String((x.text && x.text.text) || x.value || '').trim()); });
                            extra = extra || {}; extra.attvis = av; }
                    }
                } catch (_) { }
                const db = ck.toDb(j, extra);
                if (db.entities.length || db.tables.BLOCK_RECORD.entries.length) { postDb(db); return; }
            } catch (e) { if (!ck) ck = false; self.postMessage({ stage: 'load', msg: 'Using the backup DWG reader' }); }
        }
        if (!lib) {
            self.postMessage({ stage: 'load', msg: 'Loading the DWG reader (about 8 MB, first time only)' });
            const base = d.base;
            const m = await import(base + 'dist/libredwg-web.js');
            const L = await m.LibreDwg.create(base + 'wasm');
            lib = { L: L, T: m.Dwg_File_Type };
        }
        self.postMessage({ stage: 'parse', msg: 'Reading the drawing (' + Math.round(d.ab.byteLength / 1024) + ' KB)' });
        const dw = lib.L.dwg_read_data(d.ab, lib.T.DWG);
        if (!dw) throw new Error('the reader could not parse this DWG');
        self.postMessage({ stage: 'convert', msg: 'Converting drawing data' });
        const db = lib.L.convert(dw); try { lib.L.dwg_free(dw); } catch (_) {}
        postDb(db);
    } catch (e) { self.postMessage({ stage: 'error', msg: String((e && e.message) || e) }); }
};
