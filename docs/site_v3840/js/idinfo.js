// SurveyCAD Pro - ID POINT and DIST are REVIEW tools (AutoCAD ID / DIST): they SHOW a readout on the board and never
// create or save an entity. Readouts stay until cleared (Redraw or Esc).
(function () {
    const marks = []; window.SC_tempMarks = marks;
    const UL = () => ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm';
    const f = v => { const s = (+v).toFixed(typeof PRECISION === 'number' ? PRECISION : 3); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
    function pill() { const p = document.getElementById('scTmpClear'); if (p) p.remove(); } // v118: the CLEAR pill is removed. Readouts clear with Redraw (AutoCAD REDRAW removes blips), Esc, or when the next ID/DIST starts.
    function clear() { marks.length = 0; pill(); try { render(); } catch (_) {} try { cmdPrompt.innerText = 'READOUT CLEARED'; } catch (_) {} }
    window.SC_clearReadouts = clear;
    
    
    function box(txt, x, y, col) {
        ctx.save(); ctx.font = 'bold 12px ' + (window.SC_fontFamily || 'Arial'); ctx.direction = 'ltr'; ctx.textAlign = 'left';
        const lines = String(txt).split('\n'), w = Math.max.apply(null, lines.map(l => ctx.measureText(l).width)) + 10, h = lines.length * 15 + 6;
        let bx = Math.min(Math.max(4, x + 10), width - w - 4), by = Math.min(Math.max(4, y - h - 6), height - h - 4);
        ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(Math.min(Math.max(x, bx), bx + w), Math.min(Math.max(y, by), by + h)); ctx.stroke();
        ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(13,17,23,.95)'; lines.forEach((l, i) => ctx.strokeText(l, bx + 5, by + 15 + i * 15));
        ctx.fillStyle = '#e6edf3'; lines.forEach((l, i) => ctx.fillText(l, bx + 5, by + 15 + i * 15)); ctx.restore();
    }
    function draw() {
        /* v3513b: the board renderer of the dock layout leaves the context at the device-pixel scale when it finishes, so
           the readout was drawn at 2x its screen coordinates and landed outside the line it measures (measured with the
           reviewer's 80-point method: 0 of 80 points changed on board-1/board-3, 80 of 80 on an empty board). The readout
           sets the same transform the board uses, so its screen coordinates are the pixels it paints. */
        try { const _d = window.SC_dpr || 1; ctx.setTransform(_d, 0, 0, _d, 0, 0); } catch (_) {}
        marks.forEach(m => {
            const a = worldToScreen(m.a.e, m.a.n);
            // hide threshold: overlays keep a fixed screen size and simply disappear when zoomed out too far (DIST: line shorter than 30 px; ID: zoomed out 8x from the pick)
            const off = q => q.x < -20 || q.y < -20 || q.x > width + 20 || q.y > height + 20;
            if (m.b) { const bb = worldToScreen(m.b.e, m.b.n); if (Math.hypot(bb.x - a.x, bb.y - a.y) < 30 || (off(a) && off(bb))) return; } else if (off(a)) return;
            ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5;
            const cross = (s) => { ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, 7); ctx.moveTo(s.x - 10, s.y); ctx.lineTo(s.x + 10, s.y); ctx.moveTo(s.x, s.y - 10); ctx.lineTo(s.x, s.y + 10); ctx.stroke(); };
            cross(a);
            if (m.b) { const b = worldToScreen(m.b.e, m.b.n); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); cross(b);
                { const th = Math.atan2(b.y - a.y, b.x - a.x), L = Math.hypot(b.x - a.x, b.y - a.y), k = Math.min(12, L / 3); ctx.fillStyle = '#00e5ff'; [[a, th], [b, th + Math.PI]].forEach(q => { ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); ctx.lineTo(q[0].x + k * Math.cos(q[1] + 0.35), q[0].y + k * Math.sin(q[1] + 0.35)); ctx.lineTo(q[0].x + k * Math.cos(q[1] - 0.35), q[0].y + k * Math.sin(q[1] - 0.35)); ctx.closePath(); ctx.fill(); }); }
                let ang = Math.atan2(b.y - a.y, b.x - a.x); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
                ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2); ctx.rotate(ang); ctx.font = 'bold 13px ' + (window.SC_fontFamily || 'Arial'); ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.fillStyle = '#00e5ff'; ctx.fillText(m.dist, 0, -5); }
            else box(m.text, a.x, a.y, '#00e5ff');
            ctx.restore();
        });
    }
    function drawIdMarkers() {
        let any = false; const E = entities;
        for (let i = 0; i < E.length; i++) { const e = E[i]; if (!e.idLabel) continue; const q = worldToScreen(e.e, e.n); if (q.x < -20 || q.y < -20 || q.x > width + 20 || q.y > height + 20) continue;
            if (!any) { ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2; any = true; }
            ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 7); ctx.moveTo(q.x - 12, q.y); ctx.lineTo(q.x + 12, q.y); ctx.moveTo(q.x, q.y - 12); ctx.lineTo(q.x, q.y + 12); ctx.stroke(); }
        if (any) ctx.restore();
    }
    /* v3513: paint through the core frame's after-render hooks (see b1.js), not by wrapping window.render: in dock mode
       window.render is taken by another module after this file loads and the wrapper never ran, so a finished DIST drew
       nothing on the board. The hooks run at the end of every base frame, whoever owns render. */
    const _after = function () { try { if (marks.length) draw(); drawIdMarkers(); } catch (_) {} };
    (window.SC_afterRender = window.SC_afterRender || []).push(_after);
    /* v3513b (owner order 4, measured with the reviewer's 80-point method): in dock mode the board is drawn by a render
       that other modules keep REPLACING (b2.js assigns render, b3.js assigns render, bigperf assigns window.render), so a
       hook placed inside one implementation never ran - 0 hook calls after a render, and the DIST line measured 0 of 80
       sample points changed on board-1 and board-3 while an empty board measured 80 of 80. This wrapper installs itself on
       whatever render is current and re-installs every second if another module took it, so the readouts always paint
       after the last frame that was drawn. */
    (function () {
        function paint() { const h = window.SC_afterRender; if (!h) return; for (let i = 0; i < h.length; i++) { try { h[i](); } catch (_) {} } }
        function install() {
            const cur = window.render;
            if (typeof cur !== 'function' || cur.__scReadoutHook) return;
            const w = function () { const r = cur.apply(this, arguments); paint(); return r; };
            w.__scReadoutHook = 1;
            try { window.render = w; } catch (_) {}
            try { render = w; } catch (_) {}
        }
        install();
        try { setInterval(install, 1000); } catch (_) {}
    })();
    window.SC_idPick = function (pt, snap) {
        let z = snap && typeof snap.z === 'number' && isFinite(snap.z) ? snap.z : (typeof pt.z === 'number' && isFinite(pt.z) ? pt.z : undefined);
        // v262 (Main 17:56): a picked point that carries a Z must show it, not "Z --".
        if (z === undefined) { try { const m = entities.find(e => e && typeof e.z === 'number' && isFinite(e.z) && Math.abs(e.e - pt.e) < 0.005 && Math.abs(e.n - pt.n) < 0.005); if (m) z = m.z; } catch (_) {} }
        const zt = (typeof z === 'number') ? z.toFixed(3) : '--';
        const nm = snap && snap.id ? snap.id + ' ' : '';
        const txt = (snap && snap.id ? snap.id + '\n' : '') + 'E ' + f(pt.e) + '\nN ' + f(pt.n) + '\nZ ' + zt, one = txt.replace(/\n/g, '  ');
        if (entities.some(e => e.idLabel && e.e === pt.e && e.n === pt.n)) { cmdPrompt.innerText = 'ID: label already exists here (' + one + ')'; try { setPanMode(); cmdPrompt.innerText = 'ID: label already exists here (' + one + ')'; } catch (_) {} return; }
        const st = window.SC_drawingTextStyle ? SC_drawingTextStyle() : null;
        saveHistory();
        entities.push({ type: 'text', idLabel: true, e: pt.e, n: pt.n, z: +z || 0, text: txt, h: st ? st.h : 12 / scale, layer: st ? st.layer : 'DESIGN' });
        try { render(); } catch (_) {}
        try { setPanMode(); } catch (_) {} // ID POINT runs once per use, then ends (AutoCAD-style single pick; only COPY repeats)
        cmdPrompt.innerText = 'ID: ' + one + '  (text object added: Erase removes it; Clear ID labels removes all)';
    };
    window.SC_clearIdLabels = function () {
        const n = entities.filter(e => e.idLabel).length; if (!n) { cmdPrompt.innerText = 'No ID labels'; return; }
        saveHistory(); entities = entities.filter(e => !e.idLabel); selectedIndices.clear(); try { render(); } catch (_) {}
        cmdPrompt.innerText = 'CLEARED ' + n + ' ID label(s)';
    };
    // DIST: keep the measurement on the board after the result dialog
    if (typeof toolHandlers !== 'undefined' && toolHandlers.has('dist2d')) {
        const h = toolHandlers.get('dist2d');
        toolHandlers.set('dist2d', function (pt) {
            const first = (typeof stepPoints !== 'undefined' && stepPoints.length === 1) ? { e: stepPoints[0].e, n: stepPoints[0].n } : null;
            const r = h.apply(this, arguments);
            if (first) {
                const de = pt.e - first.e, dn = pt.n - first.n, d = Math.hypot(de, dn);
                let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
                { const lm = marks[marks.length - 1]; if (!(lm && lm.b && lm.b.e === pt.e && lm.b.n === pt.n)) marks.push({ a: first, b: { e: pt.e, n: pt.n }, dist: f(d) + ' ' + UL(), text: '' }); }
                try { const dz = (pt.z || 0) - (stepPoints.z0 || 0); cmdPrompt.innerText = 'DIST: Distance = ' + f(d) + ', Azimuth = ' + az + ', Delta X = ' + f(de) + ', Delta Y = ' + f(dn) + '  (display only, nothing saved)'; } catch (_) {}
                pill(); try { render(); } catch (_) {}
            }
            return r;
        });
    }
})();

// MEASURE > Distance = AutoCAD DIMALIGNED look: 1st point, 2nd point, dimension line location. Draws extension lines,
// the dimension line with arrowheads and the length centered above it, on layer DIMENSIONS. Normal entities (saved,
// exported as lines + text, erasable); one Undo removes the whole dimension.
(function () {
    if (typeof toolHandlers === 'undefined') return;
    toolHandlers.set('measDist', function (pt) {
        stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'DIMALIGNED [2/3]: Pick 2nd extension line origin'; return; }
        if (stepPoints.length === 2) {
            const a = stepPoints[0], b = stepPoints[1];
            if (SC_tol.below(Math.hypot(b.e - a.e, b.n - a.n), SC_tol.M.POINT)) { stepPoints = [a]; cmdPrompt.innerText = 'DIMALIGNED: the two points are the same, pick the 2nd point again'; return; }
            cmdPrompt.innerText = 'DIMALIGNED [3/3]: Pick the dimension line location (tap on the side you want)'; return;
        }
        const a = stepPoints[0], b = stepPoints[1], c = stepPoints[2]; stepPoints = new Array();
        const de = b.e - a.e, dn = b.n - a.n, L = Math.hypot(de, dn), ux = de / L, uy = dn / L, nx = -uy, ny = ux;
        let off = (c.e - a.e) * nx + (c.n - a.n) * ny; const sg = off >= 0 ? 1 : -1;
        /* v3574 (owner 21 Dec, item 11, option b): the label, the arrows and the gaps are sized from the dimension's own
           length (L/60) in DRAWING units, clamped to 9..16 screen px at the zoom it is drawn at, so the whole dimension
           looks proportional to the drawing and still reads, and it grows and shrinks with the zoom afterwards. */
        const px = 1 / (scale || 1);
        const _dimU = (function () {
            const raw = L / 60;
            const shown = raw * (scale || 1);
            const want = Math.min(16, Math.max(9, shown));
            return want / (scale || 1);
        })();
        const gap = _dimU * 0.35, over = _dimU * 0.6, ar = _dimU * 1.2;
        if (Math.abs(off) < _dimU * 0.5) off = sg * _dimU * 0.5;
        saveHistory();
        if (!layers.has('DIMENSIONS')) layers.set('DIMENSIONS', { color: '#00e5ff', visible: true, locked: false });
        const P = (e, n) => ({ e: e, n: n, z: 0 }), ln = (p1, p2) => entities.push({ type: 'line', p1: p1, p2: p2, layer: 'DIMENSIONS', h: _dimU, dim: 1 });
        const A2 = P(a.e + nx * off, a.n + ny * off), B2 = P(b.e + nx * off, b.n + ny * off);
        ln(P(a.e + nx * sg * gap, a.n + ny * sg * gap), P(A2.e + nx * sg * over, A2.n + ny * sg * over));   // extension lines
        ln(P(b.e + nx * sg * gap, b.n + ny * sg * gap), P(B2.e + nx * sg * over, B2.n + ny * sg * over));
        ln(A2, B2);                                                                                         // dimension line
        const arrow = (tip, dir) => { const bx = tip.e + dir * ux * ar, by = tip.n + dir * uy * ar, w = ar / 3; ln(tip, P(bx + nx * w, by + ny * w)); ln(tip, P(bx - nx * w, by - ny * w)); };
        arrow(A2, 1); arrow(B2, -1);                                                                         // arrowheads
        let ang = Math.atan2(dn, de); if (SC_tol.above(ang, Math.PI / 2 + SC_tol.M.POINT) || !SC_tol.above(ang, -Math.PI / 2 + SC_tol.M.POINT)) ang += Math.PI;
        const Pr = typeof PRECISION === 'number' ? PRECISION : 3;
        /* v3574 (owner 21 Dec, item 5): the distance label is written in the board's own text format - the layer the
           board's texts actually live on, so it takes their colour and style instead of the cyan DIMENSIONS colour.
           The dimension lines keep the DIMENSIONS layer, and the label's size is unchanged (still measured separately). */
        let _layDom = null;
        try {
            const _lc = {};
            for (let _i = 0; _i < entities.length; _i++) { const _e = entities[_i]; if (!_e || _e.type !== 'text' || !_e.layer) continue; _lc[_e.layer] = (_lc[_e.layer] || 0) + 1; }
            let _lb = 0; for (const _k in _lc) { if (_lc[_k] > _lb) { _lb = _lc[_k]; _layDom = _k; } }
        } catch (_e2) { }
        entities.push({ type: 'text', text: (function(){ const s3 = L.toFixed(Pr); return /^-0(\.0*)?$/.test(s3) ? s3.slice(1) : s3; })() + ' ' + UL(), e: (A2.e + B2.e) / 2, n: (A2.n + B2.n) / 2, z: 0, angle: ang, anchor: sg > 0 || true ? 'mid' : 'mid', layer: _layDom || 'DIMENSIONS' });
        let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
        const nz = x => { const s2 = x.toFixed(Pr); return /^-0(\.0*)?$/.test(s2) ? s2.slice(1) : s2; }; // v266: never print -0
        cmdPrompt.innerText = 'DIMALIGNED ' + nz(L) + ' ' + UL() + ' | Az ' + az + ' | dE ' + nz(de) + ' dN ' + nz(dn) + ' (layer DIMENSIONS)';
        try { render(); } catch (_) {}
    });
})();

// v274 (Main 13:01): every entity has a unique id. Ids already on an entity are never changed. A missing id is filled in right after
// the entity is created (render runs after every change) and again before every save and every undo snapshot.
(function () {
    const PFX = { point: 'P', line: 'L', pline: 'PL', rect: 'R', circle: 'C', arc: 'A', text: 'T', leader: 'LD', insert: 'B', block: 'B' };
    window.SC_ensureIds = function () {
        try {
            if (typeof entities === 'undefined' || !entities) return 0;
            let miss = null; const seen = new Set();
            // a COPY / MIRROR / TRIM piece is a clone of its source and carries the same id: for non-point entities the later one gets a new id.
            // Points keep their ids verbatim (duplicate point numbers in survey files are the user's data and are reported elsewhere).
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (!e) continue; if (e.id == null || e.id === '') { (miss || (miss = [])).push(e); } else if (e.type !== 'point') { const _m = /^([A-Za-z]+)\d+$/.exec(String(e.id)); if (_m && PFX[e.type] && _m[1] !== PFX[e.type] && Object.keys(PFX).some(t => PFX[t] === _m[1])) { e.id = ''; (miss || (miss = [])).push(e); continue; } const k = e.type + '|' + e.id; if (seen.has(k)) { e.id = ''; (miss || (miss = [])).push(e); } else seen.add(k); } }
            if (!miss) return 0;
            const used = new Set(); const mx = {};
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.id != null && e.id !== '') { used.add(String(e.id)); const m = /^([A-Za-z]+)(\d+)$/.exec(String(e.id)); if (m) mx[m[1]] = Math.max(mx[m[1]] || 0, +m[2]); } }
            miss.forEach(e => {
                const p = PFX[e.type] || String(e.type || 'E').toUpperCase().slice(0, 3);
                let k = (mx[p] || 0) + 1; while (used.has(p + k)) k++;
                mx[p] = k; e.id = p + k; used.add(e.id);
            });
            return miss.length;
        } catch (_) { return 0; }
    };
    /* v3409: render runs on every pan frame, and the id pass walked every entity each time (12% of pan CPU on a 25k drawing).
       It is skipped when the drawing is unchanged since the last pass that found nothing missing; SAVE and the undo snapshot
       always run the full pass, so no id is ever missed where it matters. Nothing about the ids themselves changed. */
    const _idCache = { arr: null, len: -1, clean: false };
    const wrap = name => { const o = window[name]; if (typeof o !== 'function' || o.__ids) return; const w = function () {
        try {
            const arr = (typeof entities !== 'undefined') ? entities : null;
            if (!(_idCache.clean && arr === _idCache.arr && arr && arr.length === _idCache.len)) {
                const miss = window.SC_ensureIds();
                _idCache.arr = arr; _idCache.len = arr ? arr.length : -1; _idCache.clean = (miss === 0);
            }
        } catch (_) { try { window.SC_ensureIds(); } catch (_) {} }
        return o.apply(this, arguments); }; w.__ids = 1; window[name] = w; };
    setTimeout(() => { wrap('render'); wrap('saveHistory'); }, 0);
    window.addEventListener('load', () => setTimeout(() => { wrap('render'); wrap('saveHistory'); }, 500));
    try { const D = window.SC_dwg; if (D && typeof D.saveCurrent === 'function' && !D.saveCurrent.__ids) { const o = D.saveCurrent; D.saveCurrent = function () { window.SC_ensureIds(); return o.apply(this, arguments); }; D.saveCurrent.__ids = 1; } } catch (_) { }
})();

// v274 (Main 13:03): Undo / Redo replace the old success message with the current state ("1 item (1 point)" after the undo, not "POINT P1 ADDED").
(function () {
    function wrapUR() {
        ['undo', 'redo'].forEach(name => {
            const o = window[name]; if (typeof o !== 'function' || o.__st) return;
            const w = function () {
                const picking = (typeof stepPoints !== 'undefined' && stepPoints.length > 0); // undo of a picked point keeps its own message
                const r = o.apply(this, arguments);
                try {
                    if (!picking) {
                        const n = entities.length, pts = entities.filter(e => e.type === 'point').length, ar = !!(window.SC_lang && SC_lang() === 'ar');
                        cmdPrompt.innerText = ar ? ((name === 'undo' ? 'تم التراجع' : 'تمت الإعادة') + ': ' + n + ' عنصر (' + pts + ' نقطة)')
                            : ((name === 'undo' ? 'UNDO' : 'REDO') + ': ' + n + (n === 1 ? ' item' : ' items') + ' (' + pts + (pts === 1 ? ' point' : ' points') + ')');
                    }
                } catch (_) { }
                return r;
            };
            w.__st = 1; window[name] = w;
        });
    }
    window.addEventListener('load', () => setTimeout(wrapUR, 800));
})();
