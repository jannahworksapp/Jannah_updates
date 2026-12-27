// SurveyCAD Pro - DWG import (v83). Reader: libredwg-web (libredwg compiled to WebAssembly, GPL-3.0), loaded only when a
// DWG is opened and cached for offline use. Reads AutoCAD R13 to 2018+ DWG into model-space entities with a per-file report.
(function () {
    let lib = null, loading = null;
    async function load() {
        if (lib) return lib; if (loading) return loading;
        loading = (async () => {
            const base = new URL('vendor/libredwg/', document.baseURI).href;
            const m = await import(base + 'dist/libredwg-web.js');
            const L = await m.LibreDwg.create(base + 'wasm');
            lib = { L: L, T: m.Dwg_File_Type }; return lib;
        })();
        try { return await loading; } catch (e) { loading = null; throw e; }
    }
    const hex = n => '#' + ('000000' + (n >>> 0).toString(16)).slice(-6);
    const num = v => (typeof v === 'number' && isFinite(v)) ? v : 0;
    function tess(cx, cy, r, a0, a1, ccw) { // arc to points
        let d = ccw ? a1 - a0 : a0 - a1; while (d <= 0) d += 2 * Math.PI; const n = Math.max(8, Math.ceil(d / (Math.PI / 24))), out = [];
        for (let i = 0; i <= n; i++) { const a = ccw ? a0 + d * i / n : a0 - d * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        return out;
    }
    function bulgePts(vs, closed) {
        const out = [], n = vs.length;
        for (let i = 0; i < n; i++) {
            const v = vs[i], w = vs[(i + 1) % n]; out.push([num(v.x), num(v.y), num(v.z)]);
            if (!(i < n - 1 || closed)) continue; const b = num(v.bulge); if (!b) continue;
            const x0 = num(v.x), y0 = num(v.y), x1 = num(w.x), y1 = num(w.y), th = 4 * Math.atan(b), c = Math.hypot(x1 - x0, y1 - y0); if (SC_tol.below(c, SC_tol.M.TINY)) continue;
            const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = (c / 2) * (1 - b * b) / (2 * b), ccx = mx + (-(y1 - y0) / c) * d, ccy = my + ((x1 - x0) / c) * d, rr = Math.hypot(x0 - ccx, y0 - ccy);
            const a0 = Math.atan2(y0 - ccy, x0 - ccx), steps = Math.min(2000, Math.max(2, Math.ceil(Math.abs(th) / (2 * Math.acos(Math.max(0, 1 - 0.0002 / Math.max(rr, 0.0003))) || 0.0001)))); // B13: sagitta <= 0.2 mm, at most 2000 segments
            for (let k = 1; k < steps; k++) { const a = a0 + th * k / steps; out.push([ccx + rr * Math.cos(a), ccy + rr * Math.sin(a), 0]); }
        }
        return out;
    }
    // import a converted database into the current board; returns a report object
    // v283 (Main 02:28): every text that reaches the board is decoded once here - %%C diameter, %%D degree,
    // %%P plus/minus, %%% percent, %%u / %%o toggles - whichever reader produced it (cadkit, MTEXT, multileader, table).
    const ACADT = t => (window.SC_acadText ? window.SC_acadText(t) : t);
    function importDb(db, fileName) {
        const _before = entities.length, _UC = { inch: 1, foot: 2, millimeter: 4, centimeter: 5 }; let _conv = null, _rawUnk = '';
        if (db.meta) { const _u = db.meta.unit || ''; if (_UC[_u] && window.SC_unitFactors && window.SC_unitFactors[_UC[_u]]) { _conv = window.SC_unitFactors[_UC[_u]]; window.SC_dwgUnit = 'meter'; } else { window.SC_dwgUnit = ''; const _r = db.meta.units && typeof db.meta.units.unit === 'string' ? db.meta.units.unit : ''; if (_r && !/^(meter|metre|m|unitless|undefined|none|unknown)$/i.test(_r)) _rawUnk = _r; } } // v274 (Main 15:10): the same factor table as DXF (SC_unitFactors); the four units the reader passes are converted to metres, any other declared unit is left as stored and said so. UNVERIFIED end to end: no real DWG in a non-metre unit was available if (db.meta && db.meta.pdmode != null && !isNaN(+db.meta.pdmode)) { const pm = +db.meta.pdmode, ps = +db.meta.pdsize || 0; window.SC_dwgPd = { mode: pm, size: ps }; }
        const rep = { read: {}, got: {}, skipped: {}, notes: {}, layers: 0 };
        // v257 (21): paper-space layouts are dropped on purpose (model space only), but never silently: the count goes in the report.
        if (db.layouts && db.layouts.n) rep.notes.layouts = db.layouts;
        const lcol = {}, lhid = {};
        (db.tables.LAYER.entries || []).forEach(l => { const k = String(l.name).toUpperCase(); (window.SC_layerCase = window.SC_layerCase || {})[k] = String(l.name); lcol[k] = (l.color && l.color > 0) ? hex(l.color) : '#8b949e'; lhid[k] = !!(l.off || l.frozen || k === 'PNTDESC' || k === 'PNTATTRS'); if ((k === 'PNTDESC' || k === 'PNTATTRS') && !(l.off || l.frozen)) rep.pntdescOff = true; }); // point-description layer (pntdesc) starts hidden, Layers turns it back on
        const blocks = {}; (db.tables.BLOCK_RECORD.entries || []).forEach(b => { blocks[b.name] = b; });
        let curE = null, curBC = null, curIL = null; let seq = 0, curG = '', gseq = 0; const gbase = 'g' + Date.now().toString(36) + '.'; const add = (o, lay) => { if (o && o.type === 'text') { o.thin = o.bold ? 0 : 1; if (curE && curE.sty && !o.sty) o.sty = String(curE.sty); } if (o && o.type === 'text' && /^0[1-4]$/.test(String(o.text)) && String(lay || '').toUpperCase() === '-STR-TEXT TITLE') { o.angle = 0; o.ha = 'center'; o.va = 'middle'; o.sty = 'ROMANS'; o.h = o.h * 1.4; o.wf = 0.75; } const L = String(lay || '0').toUpperCase(); { const LC = (window.SC_layerCase = window.SC_layerCase || {}); if (lay && !LC[L]) LC[L] = String(lay); } if (o) o.dw = 1; if (!layers.has(L)) { layers.set(L, { color: lcol[L] || '#8b949e', visible: !lhid[L] && L !== 'DEFPOINTS', locked: false }); rep.layers++; } o.layer = L; if (o.type === 'pline' && o.color === '#208000' && /DESCRIPTION OF BAR SHAPE/.test(L)) o.color = '#00ff00'; if (curG) o.grp = curG; { const ce = curE; if (ce) { if (ce.ecol != null) o.color = hex(ce.ecol); else if (ce.eblk && curBC) o.color = curBC; else if (curIL && L === '0' && !ce.eblk) o.color = curIL; }  if (ce.lt && (o.type === 'line' || o.type === 'pline' || o.type === 'circle' || o.type === 'arc')) o.lt = ce.lt; if (ce.lw && (o.type === 'line' || o.type === 'pline' || o.type === 'circle' || o.type === 'arc')) o.lw = ce.lw; } if (o.type === 'text' && L === 'S-BEAM-IDEN') { o.bold = 1; o.thin = 0; } entities.push(o); rep.got[o.type] = (rep.got[o.type] || 0) + 1; rep.gl = rep.gl || {}; rep.gl[L] = (rep.gl[L] || 0) + 1; };
        // v284 (Main): a skipped item must be identifiable in the report, not just counted: the layer each one sits on
        // goes with the count (3 multileaders in this file are unreadable, and their layer is the only name they have).
        const skip = (t, why, lay) => { const s = rep.skipped[t] = rep.skipped[t] || { n: 0, why: why, lay: {} }; s.n++; if (lay) s.lay[lay] = (s.lay[lay] || 0) + 1; };
        function ent(e, M, depth) {
            if (e.inv) { rep.notes.invis = (rep.notes.invis || 0) + 1; return; }
            curE = e; curBC = M.bc || null; curIL = M.il || null;
            rep.read[e.type] = (rep.read[e.type] || 0) + 1;
            { const LK = String(e.layer || '0').toUpperCase(); rep.rl = rep.rl || {}; rep.rl[LK] = (rep.rl[LK] || 0) + 1; }
            const id = !M.ident; const T = (x, y) => M.f(num(x), num(y));
            /* v3402: a circle stays a circle and an arc stays an arc under a uniform scale (and, for a circle, a mirror too).
               Only a rotation-free uniform scale keeps the arc's own angles untouched; every other transform is tessellated
               exactly as before, so nothing that used to be drawn correctly can change. */
            const _LF = M.L || [1, 0, 0, 1]; // (x,y) -> (LF[0]*x + LF[2]*y, LF[1]*x + LF[3]*y)
            const _ux = Math.hypot(_LF[0], _LF[1]), _uy = Math.hypot(_LF[2], _LF[3]), _dot = _LF[0] * _LF[2] + _LF[1] * _LF[3];
            const _det = _LF[0] * _LF[3] - _LF[1] * _LF[2];
            const _uni = Math.abs(_ux - _uy) <= 1e-9 * Math.max(1, _ux) && Math.abs(_dot) <= 1e-9 * Math.max(1, _ux * _uy); // no shear, equal scale on both axes
            const _sc = M.L ? _ux : (M.s || 1); // the scale a radius is multiplied by
            const _rot = Math.atan2(_LF[1], _LF[0]); // the transform's own rotation of the +x axis
            const LL = M.L || [Math.cos(M.r || 0), Math.sin(M.r || 0), -Math.sin(M.r || 0), Math.cos(M.r || 0)];
            const TA = th => M.L ? Math.atan2(LL[1] * Math.cos(th) + LL[3] * Math.sin(th), LL[0] * Math.cos(th) + LL[2] * Math.sin(th)) : th + (M.r || 0);
            const MIR = M.L ? (LL[0] * LL[3] - LL[1] * LL[2] < 0) : false;
            const pl = (pts, closed, pw) => { if (pts.length < 2) return; add({ type: 'pline', w: pw > 0 ? pw * M.s : undefined, pts: pts.map(p => { const q = M.f(p[0], p[1]); return { e: q.e, n: q.n, z: p[2] || 0 }; }), closed: !!closed }, e.layer); };
            switch (e.type) {
                case 'LINE': { const a = T(e.startPoint.x, e.startPoint.y), b = T(e.endPoint.x, e.endPoint.y); add({ type: 'line', p1: { e: a.e, n: a.n, z: num(e.startPoint.z) }, p2: { e: b.e, n: b.n, z: num(e.endPoint.z) } }, e.layer); break; }
                case 'LWPOLYLINE': pl(bulgePts(e.vertices || [], e.flag & 1), e.flag & 1, e.pw);
                    if (e.arrow && (e.vertices || []).length > 1) { const v0 = e.vertices[0], v1 = e.vertices[1], dx = num(v1.x) - num(v0.x), dy = num(v1.y) - num(v0.y), d = Math.hypot(dx, dy); if (d > 0) { const sz = Math.min(d * 0.5, 37.5 * (M.s || 1)), ux = dx / d, uy = dy / d, bx = num(v0.x) + ux * sz, by = num(v0.y) + uy * sz, w = sz / 6, pa = T(v0.x, v0.y), pb = T(bx - uy * w, by + ux * w), pc = T(bx + uy * w, by - ux * w); add({ type: 'pline', pts: [{ e: pa.e, n: pa.n, z: 0 }, { e: pb.e, n: pb.n, z: 0 }, { e: pc.e, n: pc.n, z: 0 }], closed: true }, e.layer); } } break;
                case 'POLYLINE2D': case 'POLYLINE3D': pl((e.vertices || []).map(v => [num(v.x), num(v.y), num(v.z)]), e.flag & 1); break;
                case 'CIRCLE': { const c = T(e.center.x, e.center.y); if (id || _uni) add({ type: 'circle', center: { e: c.e, n: c.n, z: num(e.center.z) }, radius: e.radius * _sc }, e.layer); else pl(tess(num(e.center.x), num(e.center.y), e.radius, 0, 2 * Math.PI, true).map(p => [p[0], p[1], 0]), true); break; }
                case 'ARC': { const c = T(e.center.x, e.center.y); if ((id || (_uni && _det > 0)) && !MIR) add({ type: 'arc', center: { e: c.e, n: c.n, z: num(e.center.z) }, radius: e.radius * _sc, startAngle: -(num(e.startAngle) + _rot), endAngle: -(num(e.endAngle) + _rot), ccw: true }, e.layer); else pl(tess(num(e.center.x), num(e.center.y), e.radius, e.startAngle, e.endAngle, true).map(p => [p[0], p[1], 0]), false); break; }
                case 'POINT': { if (depth > 0 && String(e.layer || '').toUpperCase() === 'DEFPOINTS') { rep.notes.defpts = (rep.notes.defpts || 0) + 1; break; /* DIMENSION definition points are not survey points (the dimension stays drawn from its block) */ } const c = T(e.position.x, e.position.y); add({ type: 'point', id: '', e: c.e, n: c.n, z: num(e.position.z), code: '', fromFile: true }, e.layer); break; }
                case 'TEXT': { const c = T(e.startPoint.x, e.startPoint.y); add({ type: 'text', text: ACADT(String(e.text)), e: c.e, n: c.n, z: 0, h: num(e.textHeight) * M.s || 1, angle: TA(num(e.rotation)), mir: MIR || undefined, wf: e.wf > 0 && Math.abs(e.wf - 1) > 0.001 ? e.wf : undefined, ha: e.ha, va: e.va }, e.layer); break; }
                case 'RBFILL': add({ type: 'pline', pts: e.pts.map(p => { const q = M.f(p[0], p[1]); return { e: q.e, n: q.n, z: p[2] || 0 }; }), closed: true, hatch: { s: 1 } }, e.layer); rep.notes.rbcr = (rep.notes.rbcr || 0) + 1; break;
                case 'MTEXT': {
                    const att = e.att || '', hh = num(e.textHeight) || 1, ha = /center/.test(att) ? 'center' : /right/.test(att) ? 'right' : undefined;
                    const lines = ACADT(String(e.text || '')).split(/\\P/).map(l => l.replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').trim());
                    const rw = num(e.rw); if (rw > 0) { const cw = hh * 0.62, out = []; lines.forEach(l => { if (l.length * cw <= rw) { out.push(l); return; } let cur = ''; l.split(/\s+/).forEach(w => { const t = cur ? cur + ' ' + w : w; if (cur && t.length * cw > rw) { out.push(cur); cur = w; } else cur = t; }); out.push(cur); }); lines.length = 0; out.forEach(x => lines.push(x)); }
                    const n = lines.length, LS = 5 / 3, H = hh * (1 + (n - 1) * LS), top = /^top/.test(att) ? 0 : /^middle/.test(att) ? H / 2 : H, ang = num(e.rotation), ca = Math.cos(ang), sa = Math.sin(ang);
                    lines.forEach((t, k) => { if (!t) return; const dy = top - k * hh * LS, c = T(e.insertionPoint.x - sa * dy, e.insertionPoint.y + ca * dy); add({ type: 'text', bold: /\\f[^;|]*\|b1/.test(String(e.text || '')) || undefined, ital: /\\f[^;|]*\|i1/.test(String(e.text || '')) || undefined, text: t, e: c.e, n: c.n, z: 0, h: hh * M.s || 1, angle: TA(ang), mir: MIR || undefined, wf: /roman|simplex|isocp|txt/i.test(e.sty || '') ? 0.75 : undefined, ha: ha, va: (n > 1 || /^(top|middle)/.test(att)) ? 'top' : undefined }, e.layer); });
                    break; }
                case 'ATTRIB': { if (e.hidden) { skip('ATTRIB', 'hidden attribute (invisible in the original)'); break; } const x = e.text || {}; const c = T((x.startPoint || {}).x, (x.startPoint || {}).y); if (x.text && String(x.text).trim()) add({ type: 'text', text: ACADT(String(x.text)), e: c.e, n: c.n, z: 0, h: num(x.textHeight) * M.s || 1, angle: TA(num(x.rotation)), mir: MIR || undefined, wf: x.wf > 0 && Math.abs(x.wf - 1) > 0.001 ? x.wf : undefined, ha: x.ha, va: x.va }, e.layer); break; }
                case 'SPLINE': { const p = (e.fitPoints && e.fitPoints.length ? e.fitPoints : e.controlPoints) || []; pl(p.map(v => [num(v.x), num(v.y), num(v.z)]), e.flag & 1); break; }
                case 'ELLIPSE': { const mx = e.majorAxisEndPoint, a = Math.hypot(mx.x, mx.y), b = a * e.axisRatio, rot = Math.atan2(mx.y, mx.x), a0 = num(e.startAngle), a1 = (e.endAngle > a0) ? e.endAngle : a0 + 2 * Math.PI, pts = []; for (let i = 0; i <= 64; i++) { const t = a0 + (a1 - a0) * i / 64, x = a * Math.cos(t), y = b * Math.sin(t); pts.push([e.center.x + x * Math.cos(rot) - y * Math.sin(rot), e.center.y + x * Math.sin(rot) + y * Math.cos(rot), 0]); } pl(pts, Math.abs(a1 - a0 - 2 * Math.PI) < 1e-6); break; }
                case 'SOLID': pl([e.corner1, e.corner2, e.corner4, e.corner3].map(v => [num(v.x), num(v.y), 0]), true); break;
                case '3DFACE': pl([e.corner1, e.corner2, e.corner3, e.corner4].map(v => [num(v.x), num(v.y), num(v.z)]), true); break;
                case 'INSERT': {
                    const b = blocks[e.name]; if (!b || depth > 4) { skip(e.isDim ? 'DIMENSION' : e.isTable ? 'ACAD_TABLE' : 'INSERT', 'block "' + e.name + '" not found or nested too deep'); break; }
                    if (e.nz < 0 && window.__insLog) { const w = M.f(num(e.insertionPoint.x), num(e.insertionPoint.y)); window.__insLog.push([e.name, w.e, w.n, e.rotation]); } const bp = b.basePoint || { x: 0, y: 0 }, sx = num(e.xScale) || 1, sy = num(e.yScale) || 1, rot = num(e.rotation), cs = Math.cos(rot), sn = Math.sin(rot);
                    const cols = Math.max(1, e.columnCount | 0), rows = Math.max(1, e.rowCount | 0);
                    const G0 = curG; if (depth === 0) curG = gbase + (++gseq).toString(36);
                    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
                        const ox = num(e.insertionPoint.x) + c * num(e.columnSpacing), oy = num(e.insertionPoint.y) + r * num(e.rowSpacing);
                        const M2 = { il: (String(e.layer || '0') !== '0' ? (lcol[String(e.layer).toUpperCase()] || null) : (M.il || null)), bc: (e.ecol != null ? hex(e.ecol) : e.eblk ? (M.bc || null) : (lcol[String(e.layer || '0').toUpperCase()] || null)), ident: false, s: M.s * Math.abs(sx), r: M.r + (e.nz < 0 ? Math.PI - rot : rot), L: (() => { const A = M.L || [Math.cos(M.r || 0), Math.sin(M.r || 0), -Math.sin(M.r || 0), Math.cos(M.r || 0)], bx = [e.nz < 0 ? -sx * cs : sx * cs, sx * sn], by = [e.nz < 0 ? sy * sn : -sy * sn, sy * cs]; return [A[0] * bx[0] + A[2] * bx[1], A[1] * bx[0] + A[3] * bx[1], A[0] * by[0] + A[2] * by[1], A[1] * by[0] + A[3] * by[1]]; })(), f: (x, y) => { const lx = (x - num(bp.x)) * sx, ly = (y - num(bp.y)) * sy; return M.f(e.nz < 0 ? ox - (lx * cs - ly * sn) : ox + lx * cs - ly * sn, oy + lx * sn + ly * cs); } };
                        (b.entities || []).forEach(be => ent(be, M2, depth + 1));
                    }
                    { const ibc = (e.ecol != null ? hex(e.ecol) : (lcol[String(e.layer || '0').toUpperCase()] || null)); (e.attribs || []).forEach(a => { if (a && a.ecol == null && a.eblk == null) a.eblk = true; ent(a, Object.assign({}, M, { bc: ibc }), depth); }); } if (depth === 0) curG = ''; rep.read.INSERT--; if (e.isDim) { rep.read.DIMENSION = (rep.read.DIMENSION || 0) + 1; rep.notes.dim = (rep.notes.dim || 0) + 1; } if (e.isTable) { rep.read.ACAD_TABLE = (rep.read.ACAD_TABLE || 0) + 1; rep.notes.table = (rep.notes.table || 0) + 1; } break;
                }
                case 'ATTDEF': case 'UNK_ATTDEF': skip('ATTDEF', 'attribute templates (AutoCAD shows only the inserted values)'); break;
                case 'HATCHOUT': { const ls = (e.loops || []).filter(lp => lp.length >= 2); if (!ls.length) { skip('HATCH', 'hatch has no readable boundary'); break; } const mp = lp => lp.map(p => { const q = M.f(p[0], p[1]); return { e: q.e, n: q.n, z: 0 }; }); let hs = null; if (e.solid) hs = { s: 1 }; else if (e.hpl && e.hpl.length) { hs = { l: e.hpl.slice(0, 4).map(r => { const a = num(r[0]) + M.r, o = M.f(num(r[1]), num(r[2])); const dx = num(r[3]), dy = num(r[4]); return { a: a, ox: o.e, oy: o.n, sp: Math.abs(-dx * Math.sin(num(r[0])) + dy * Math.cos(num(r[0]))) * M.s }; }) };  const _g = e.hpl.slice(0, 4).map(r => ((num(r[0]) * 180 / Math.PI) % 360 + 360) % 360); hs.F = e.hpl.map(r => { const o2 = M.f(num(r[1]), num(r[2])); return { a: num(r[0]) + M.r, ox: o2.e, oy: o2.n, dx: num(r[3]) * M.s, dy: num(r[4]) * M.s, d: r.slice(5).map(v => num(v) * M.s) }; }); if (e.hpl.length >= 5 && [50, 355, 100.45, 46.18].every((v, i) => Math.abs(_g[i] - v) < 0.6)) hs.k = 'conc';  } const first = ls.length; add({ type: 'pline', pts: mp(ls[0]), closed: true, hatch: hs || undefined, hl: (hs && ls.length > 1) ? ls.slice(1).map(mp) : undefined }, e.layer); for (let i = 1; i < ls.length; i++) if (!hs) add({ type: 'pline', pts: mp(ls[i]), closed: true }, e.layer); rep.notes.hatch = (rep.notes.hatch || 0) + 1; if (!hs) rep.notes.hatchNoFill = (rep.notes.hatchNoFill || 0) + 1; break; }
                case 'MESHOUT': { let n = 0; (e.faces || []).forEach(f => { const pts = f.map(i => e.vertices[i]).filter(Boolean).map(v => [num(v.x), num(v.y), num(v.z)]); if (pts.length >= 3) { pl(pts, true); n++; } }); if (!n) skip('MESH', 'mesh has no faces'); break; }
                case 'MLEADOUT': { const c = T(e.p.x, e.p.y); const t = ACADT(String(e.text || '')).replace(/\\P/g, '\n').replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').trim(); if (t) add({ type: 'text', text: t, e: c.e, n: c.n, z: 0, h: (num(e.h) || 2.5) * M.s, angle: num(e.rot) + M.r }, e.layer); (e.lines || []).forEach(ln => pl(ln.map(v => [num(v.x), num(v.y), num(v.z)]), false)); rep.notes.mleader = (rep.notes.mleader || 0) + 1; break; }
                case 'MLINEOUT': pl((e.pts || []).map(v => [num(v[0]), num(v[1]), num(v[2])]), e.closed); rep.notes.mline = (rep.notes.mline || 0) + 1; break;
                case 'TOLOUT': { const c = T(e.p[0], e.p[1]); const t = ACADT(String(e.text || '')).replace(/\{\\F[^;]*;/g, '').replace(/%%v/g, '|').replace(/[{}]/g, '').replace(/\\P|\n/g, ' '); add({ type: 'text', text: t, e: c.e, n: c.n, z: 0, h: (num(e.h) || 2.5) * M.s, angle: M.r }, e.layer); rep.notes.tol = (rep.notes.tol || 0) + 1; break; }
                default: skip(e.type, /^UNK_RBCR/.test(e.type) ? 'Autodesk Structural Detailing (rebar) custom object: its stored drawing could not be decoded in this file. It is not deleted from your original file.' : /^UNK_(XLINE|RAY)$/.test(e.type) ? 'infinite construction line, has no drawable length' : /^UNK_(REGION|3DSOLID|WIPEOUT|LIGHT|SURFACE)$/.test(e.type) ? 'solid / mask object, no 2D linework in this reader' : e.type === 'UNK_ACAD_TABLE' ? 'table could not be placed (position not available)' : e.type === 'UNK_MULTILEADER' ? 'multileader not read by this reader' : e.type === 'UNK_ARC_DIMENSION' ? 'arc dimension not read by this reader' : e.type === 'HATCH' ? 'hatch fill not supported' : e.type === 'DIMENSION' ? 'dimension objects not supported' : e.type === 'VIEWPORT' || e.type === 'WIPEOUT' ? 'not a drawing object' : 'entity type not supported', e.layer);
            }
        }
        const ID = { ident: true, s: 1, r: 0, f: (x, y) => ({ e: x, n: y }) };
        (db.entities || []).forEach(e => { try { ent(e, ID, 0); } catch (err) { skip(e.type, 'error: ' + err.message); } });
        try {
            if (_conv && _conv[0] !== 1 && window.SC_scaleEntitiesToMetres) { window.SC_scaleEntitiesToMetres(entities.slice(_before), _conv[0]); const fs_ = String(+_conv[0].toPrecision(10)); setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file was in {unit}. It was converted to metres (every number multiplied by {f}). Nothing else changed.', { unit: _conv[1], f: fs_ }), 9000); } catch (_) { } }, 1500); }
            else if (_rawUnk) setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file declares the unit {unit}, which JannahCAD cannot convert. The numbers were used exactly as stored (nothing was scaled).', { unit: _rawUnk }), 9000); } catch (_) { } }, 1500);
        } catch (_) { }
        return rep;
    }
    function fmtReport(rep, name) {
        const g = Object.keys(rep.got).map(k => rep.got[k] + ' ' + k).join(', ') || 'nothing';
        let t = 'DWG ' + name + '\nImported: ' + g + (rep.layers ? '\nLayers: ' + rep.layers : '') + (rep.pntdescOff ? '\nLayers PNTDESC and PNTATTRS (point descriptions and attributes) are hidden by default. Turn them on in Layers.' : '');
        if (rep.rl) { const ks = Object.keys(rep.rl).sort((a, b) => rep.rl[b] - rep.rl[a]), gl = rep.gl || {}; t += '\nPer layer (objects read from the file -> items drawn; one object can draw as many items, a hidden layer draws as 0 shown):'; const rbL = k => !!(rep.notes && rep.notes.rbcrObjs && /^AUTOCAD_STRUCTURAL_DETAILING/i.test(k) && !(gl[k] > 0)); ks.slice(0, 14).forEach(k => { t += '\n  ' + k.slice(0, 44) + ': ' + rep.rl[k] + ' -> ' + (gl[k] || 0) + (rbL(k) ? ' (rebar objects: drawn from their stored graphics, see below)' : ''); }); if (ks.length > 14) t += '\n  (+' + (ks.length - 14) + ' more layers)'; const lost = ks.filter(k => !(gl[k] > 0) && !rbL(k)); if (lost.length) t += '\nLayers with objects read but nothing drawn: ' + lost.slice(0, 8).map(k => k.slice(0, 30) + ' (' + rep.rl[k] + ')').join(', ') + (lost.length > 8 ? ', ...' : '') + '. Reasons are listed under Skipped or Hidden.'; }
        const nt = rep.notes || {}, nn = []; if (window.SC_dwgUnit) nn.push('Drawing units: ' + window.SC_dwgUnit + '. Distances, areas and the grid read in drawing units (no conversion), as in AutoCAD'); if (nt.dim) nn.push(nt.dim + ' dimensions drawn from their own lines and text'); if (nt.table) nn.push(nt.table + ' tables drawn (lines and text)'); if (nt.rbcrObjs) nn.push(nt.rbcrObjs + ' rebar objects (Autodesk Structural Detailing) drawn from their stored graphics: ' + nt.rbcrDrawn + ' lines, arcs, circles, fills and texts'); if (nt.rbcrBad) nn.push((nt.rbcrBad === 1 ? '1 rebar graphics record was' : nt.rbcrBad + ' rebar graphics records were') + ' damaged or unreadable and skipped'); if (nt.rbcrSkip) nn.push('rebar graphics not decoded (not drawn): ' + Object.keys(nt.rbcrSkip).map(k => nt.rbcrSkip[k] + ' ' + k).join(', ')); if (nt.invis) nn.push(nt.invis + (nt.invis === 1 ? ' item' : ' items') + ' flagged invisible in the original kept hidden (not drawn, as in AutoCAD)'); if (nt.hatchNoFill) nn.push(nt.hatchNoFill + ' hatches without readable pattern drawn as outline only'); if (nt.mleader) nn.push(nt.mleader + ' multileaders drawn as text and lines'); if (nt.mline) nn.push(nt.mline + ' multilines drawn as one line'); if (nt.tol) nn.push(nt.tol + ' tolerance frames drawn as text'); if (nt.layouts && nt.layouts.n) nn.push(nt.layouts.n + ' paper-space layouts (' + nt.layouts.items + (nt.layouts.items === 1 ? ' item' : ' items') + '' + (nt.layouts.names && nt.layouts.names.length ? ' in ' + nt.layouts.names.join(', ') : '') + ') are not imported: this app draws model space only. They are left in the file unchanged, nothing is lost.');
        if (nn.length) t += '\nDrawn with changes: ' + nn.join('; ');
        if (nt.rbcrFail) t += '\nRebar objects (Autodesk Structural Detailing) were NOT drawn: ' + nt.rbcrFail + '. They are not deleted from your original file.';
        const sk = Object.keys(rep.skipped); if (sk.length) t += '\nSkipped (NOT drawn): ' + sk.map(k => { const s = rep.skipped[k], lk = Object.keys(s.lay || {});
            return s.n + ' ' + k.replace(/^UNK_/, '') + ' (' + s.why + (lk.length ? '; on layer' + (lk.length > 1 ? 's' : '') + ' ' + lk.map(x => x + ' \u00d7' + s.lay[x]).join(', ') : '') + ')'; }).join('; ');
        return t;
    }
    // v263+1 (Main 05:05): the import report card speaks Arabic in the Arabic interface. Same lines, same order, same
    // numbers; layer names, type codes, units and the importer's own reason text stay exactly as the file gives them.
    function isAr() { return document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar'); }
    const NAR = n => String(n); // numbers are never rewritten
    function fmtReportAr(rep, name) {
        const g = Object.keys(rep.got).map(k => rep.got[k] + ' ' + k).join(', ') || 'لا شيء';
        let t = 'DWG ' + name + '\nتم استيراد: ' + g + (rep.layers ? '\nالطبقات: ' + NAR(rep.layers) : '') + (rep.pntdescOff ? '\nطبقا PNTDESC و PNTATTRS (أوصاف النقاط وخصائصها) مخفيتان افتراضيًا. أظهرهما من الطبقات.' : '');
        if (rep.rl) {
            const ks = Object.keys(rep.rl).sort((a, b) => rep.rl[b] - rep.rl[a]), gl = rep.gl || {};
            t += '\nلكل طبقة (كائنات مقروءة من الملف -> عناصر مرسومة):';
            const rbL = k => !!(rep.notes && rep.notes.rbcrObjs && /^AUTOCAD_STRUCTURAL_DETAILING/i.test(k) && !(gl[k] > 0));
            ks.slice(0, 14).forEach(k => { t += '\n  ' + k.slice(0, 44) + ': ' + NAR(rep.rl[k]) + ' -> ' + NAR(gl[k] || 0) + (rbL(k) ? ' (كائنات حديد: مرسومة من رسوماتها المخزنة)' : ''); });
            if (ks.length > 14) t += '\n  (+' + NAR(ks.length - 14) + ' طبقة أخرى)';
            const lost = ks.filter(k => !(gl[k] > 0) && !rbL(k));
            if (lost.length) t += '\nطبقات فيها كائنات مقروءة ولم يُرسم منها شيء: ' + lost.slice(0, 8).map(k => k.slice(0, 30) + ' (' + NAR(rep.rl[k]) + ')').join(', ') + (lost.length > 8 ? ', ...' : '') + '. الأسباب مذكورة تحت المتخطى أو المخفي.';
        }
        const nt = rep.notes || {}, nn = [];
        if (window.SC_dwgUnit) nn.push('وحدات الرسم: ' + window.SC_dwgUnit + '. المسافات والمساحات والشبكة تُقرأ بوحدات الرسم (بلا تحويل)، كما في أوتوكاد');
        if (nt.dim) nn.push(NAR(nt.dim) + ' بُعد مرسوم من خطوطه ونصه');
        if (nt.table) nn.push(NAR(nt.table) + ' جدول مرسوم (خطوط ونصوص)');
        if (nt.rbcrObjs) nn.push(NAR(nt.rbcrObjs) + ' كائن حديد (Autodesk Structural Detailing) مرسوم من رسوماته المخزنة: ' + NAR(nt.rbcrDrawn) + ' خط وقوس ودائرة وتعبئة ونص');
        if (nt.rbcrBad) nn.push((nt.rbcrBad === 1 ? 'سجل رسم حديد واحد كان' : NAR(nt.rbcrBad) + ' سجل رسم حديد كانت') + ' تالفًا أو غير مقروء وتم تخطيه');
        if (nt.rbcrSkip) nn.push('رسومات حديد لم تُفك (لم تُرسم): ' + Object.keys(nt.rbcrSkip).map(k => NAR(nt.rbcrSkip[k]) + ' ' + k).join(', '));
        if (nt.invis) nn.push(NAR(nt.invis) + ' عنصر معلَّم كغير مرئي في الأصل بقي مخفيًا (لم يُرسم، كما في أوتوكاد)');
        if (nt.hatchNoFill) nn.push(NAR(nt.hatchNoFill) + ' تعبئة HATCH بلا نمط مقروء رُسمت كحدود فقط');
        if (nt.mleader) nn.push(NAR(nt.mleader) + ' خط إشارة متعدد رُسم كنص وخطوط');
        if (nt.mline) nn.push(NAR(nt.mline) + ' خط متعدد MLINE رُسم كخط واحد');
        if (nt.tol) nn.push(NAR(nt.tol) + ' إطار سماحية رُسم كنص');
        if (nt.layouts && nt.layouts.n) nn.push(NAR(nt.layouts.n) + ' تخطيط ورق (paper space) فيه ' + NAR(nt.layouts.items) + ' عنصر' + (nt.layouts.names && nt.layouts.names.length ? ' في ' + nt.layouts.names.join(', ') : '') + ' غير مستورد: التطبيق يرسم النموذج (model space) فقط. وهي باقية في الملف كما هي، لم يُفقد شيء.');
        if (nn.length) t += '\nمرسوم مع تغييرات: ' + nn.join('؛ ');
        if (nt.rbcrFail) t += '\nكائنات الحديد (Autodesk Structural Detailing) لم تُرسم: ' + nt.rbcrFail + '. وهي غير محذوفة من ملفك الأصلي.';
        const sk = Object.keys(rep.skipped);
        if (sk.length) t += '\nمتخطى (لم يُرسم): ' + sk.map(k => { const s = rep.skipped[k], lk = Object.keys(s.lay || {});
            return NAR(s.n) + ' ' + k.replace(/^UNK_/, '') + ' (' + s.why + (lk.length ? '، على ' + (lk.length > 1 ? 'الطبقات ' : 'الطبقة ') + lk.map(x => x + ' ×' + s.lay[x]).join(', ') : '') + ')'; }).join('؛ ');
        return t;
    }
    // ---- v93: progress panel with stages, elapsed time, Cancel, hard timeout ----
    function progressUI(name) {
        let el = document.getElementById('scDwgProg'); if (el) el.remove();
        el = document.createElement('div'); el.id = 'scDwgProg';
        el.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        el.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(90vw,340px);color:#e6edf3;font:14px sans-serif;"><div style="font-weight:bold;margin-bottom:6px;">Opening DWG / فتح DWG</div><div style="font-size:12px;color:#8b949e;word-break:break-all;">' + name.replace(/</g, '&lt;') + '</div><div id="scDwgSt" style="margin:10px 0;">Starting</div><div style="height:6px;background:#21262d;border-radius:3px;overflow:hidden;"><div id="scDwgBar" style="height:100%;width:8%;background:#2ea043;transition:width .4s;"></div></div><pre id="scDwgRep" style="display:none;white-space:pre-wrap;font:12px sans-serif;margin:10px 0 0;max-height:40vh;overflow-y:auto;overflow-x:hidden;overflow-wrap:anywhere;word-break:break-word;"></pre><div id="scDwgDk" data-no-i18n="1" style="height:30px;line-height:30px;margin-top:8px;text-align:center;direction:rtl;font-family:Amiri,serif;font-size:17px;color:#e6c36a;white-space:nowrap;overflow:hidden;opacity:1;transition:opacity .35s;"></div><div id="scDwgEl" style="font-size:12px;color:#8b949e;margin-top:6px;"></div><button id="scDwgBtn" style="display:block;width:100%;min-height:44px;margin-top:10px;border-radius:10px;border:1px solid #30363d;background:#7ee787;color:#0b2a12;font-size:15px;font-weight:bold;">Cancel / إلغاء</button></div>';
        document.body.appendChild(el);
        // adhkar ticker: fixed height, fades, one every 4 s (wording: well-known adhkar; not the Basmala shown on Home)
        const DK = ['سبحان الله وبحمده', 'سبحان الله العظيم', 'لا إله إلا الله', 'الحمد لله', 'أستغفر الله', 'اللهم صل على محمد', 'لا حول ولا قوة إلا بالله', 'الله أكبر']; let dki = Math.floor(Math.random() * DK.length);
        const dk0 = document.getElementById('scDwgDk'); if (!(window.SC_FLAGS && window.SC_FLAGS.religiousText)) { if (dk0) dk0.style.display = 'none'; } else if (dk0) dk0.textContent = DK[dki];
        const dkT = setInterval(() => { const q = document.getElementById('scDwgDk'); if (!q) { clearInterval(dkT); return; } q.style.opacity = '0'; setTimeout(() => { dki = (dki + 1) % DK.length; q.textContent = DK[dki]; q.style.opacity = '1'; }, 360); }, 4000);
        const t0 = Date.now(); const tick = setInterval(() => { const q = document.getElementById('scDwgEl'); if (q) q.innerText = Math.round((Date.now() - t0) / 1000) + ' s'; }, 500);
        const W = { stage: 8, load: 25, parse: 55, convert: 80, import: 92 };
        let maxIx = -1; // v257 (item 15): the bar and the step number only ever move forward
        const ui = { cancelled: false, onCancel: null, tick, dkT,
            // The rebar (RBCR) pass reports an earlier stage key after the import stage, which used to drag the bar back
            // from 92% to 80% and the text from Step 5/5 to Step 4/5. An older key is now ignored: one advancing stage only.
            stage(msg, key) { const K = ['stage', 'load', 'parse', 'convert', 'import'], ix = K.indexOf(key); if (ix >= 0) { if (ix < maxIx) return; maxIx = ix; } const a = document.getElementById('scDwgSt'), b = document.getElementById('scDwgBar'); if (a) a.innerText = (ix >= 0 ? 'Step ' + (ix + 1) + '/5: ' : '') + msg; if (b) b.style.width = (W[key] || 10) + '%'; },
            done(kind, text, arText) { clearInterval(tick); clearInterval(dkT); { const q = document.getElementById('scDwgDk'); if (q) q.style.display = 'none'; } const a = document.getElementById('scDwgSt'), b = document.getElementById('scDwgBar'), r = document.getElementById('scDwgRep'), n = document.getElementById('scDwgBtn'), q = document.getElementById('scDwgEl');
                if (!a) return; if (q) q.innerText = Math.round((Date.now() - t0) / 1000) + ' s total'; a.innerText = kind === 'OK' ? 'Done / تم' : kind === 'CANCEL' ? 'Cancelled / تم الإلغاء' : kind === 'ZERO' ? '0 items read / لم تُقرأ عناصر' : 'FAILED / فشل';
                if (b) { b.style.width = '100%'; b.style.background = kind === 'OK' ? '#2ea043' : '#b62324'; } if (r) { r.style.display = 'block'; r.innerText = text; }
                // v263+1 (Main 05:05): in the Arabic interface the card carries the Arabic report under the English one
                if (r && arText && isAr()) { let ad = document.getElementById('scDwgRepAr'); if (ad) ad.remove(); ad = document.createElement('div'); ad.id = 'scDwgRepAr'; ad.setAttribute('dir', 'rtl'); ad.setAttribute('data-no-i18n', '1'); ad.style.cssText = 'white-space:pre-wrap;font:12px/1.65 "SC Naskh","Noto Naskh Arabic",Amiri,serif;text-align:right;margin-top:10px;padding-top:8px;border-top:1px solid #30363d;max-height:38vh;overflow-y:auto;overflow-wrap:anywhere;'; ad.textContent = arText; r.insertAdjacentElement('afterend', ad); }
                if (n) { n.innerText = 'OK'; n.style.background = '#7ee787'; n.style.color = '#0b2a12'; n.onclick = () => el.remove(); } } };
        document.getElementById('scDwgBtn').onclick = () => { ui.cancelled = true; if (ui.onCancel) ui.onCancel(); };
        return ui;
    }
    function readInWorker(ab, ui, xtra) {
        return new Promise((resolve, reject) => {
            let w = null, finished = false, timer = null;
            const end = fn => v => { if (finished) return; finished = true; clearTimeout(timer); try { w && w.terminate(); } catch (_) {} fn(v); };
            const ok = end(resolve), bad = end(reject);
            ui.onCancel = () => { ui.done('CANCEL', 'You cancelled. Nothing was added.'); bad(new Error('__cancelled__')); };
            const base = new URL('vendor/libredwg/', document.baseURI).href;
            const LIMIT = 240000; // 4 minutes hard limit for the whole read
            timer = setTimeout(() => bad(new Error('timed out after ' + (LIMIT / 1000) + ' s. This phone could not finish reading this file (size ' + Math.round(ab.byteLength / 1024) + ' KB). Use AutoCAD SAVEAS DXF, or send the DXF')), LIMIT);
            try { w = new Worker(new URL('js/dwgworker.js', document.baseURI).href, { type: 'module' }); } catch (e) { return bad(new Error('this phone browser cannot run the reader in the background (' + e.message + ')')); }
            w.onmessage = ev => { const d = ev.data || {}; if (d.stage === 'done') ok(d.db); else if (d.stage === 'error') bad(new Error(d.msg)); else ui.stage(d.msg, d.stage); };
            w.onerror = ev => bad(new Error('the reader stopped: ' + (ev && ev.message || 'worker error')));
            ui.stage('Starting the reader', 'load');
            w.postMessage(Object.assign({ base: base, ab: ab }, xtra || {}), [ab]);
        });
    }
    // router used by openall.js
    window.SC_IMPV = 184;
    window.SC_routeFile = async function (file, phase) {
        const nm = file.name || '';
        let head = ''; try { head = new TextDecoder('latin1').decode(new Uint8Array(await file.slice(0, 20).arrayBuffer())); } catch (_) {} // v3497: 20 bytes so a binary DXF header ('AutoCAD Binary DXF') can be told apart from an ASCII DXF
        const isDwg = /\.dwg$/i.test(nm) || /^AC10\d\d/.test(head);
        if (phase === 'pre') {
            if (/\.(dwf|dwfx|dgn|rvt|skp|ifc|pdf|jpe?g|png|gif|webp|heic|docx?|pptx?|mp4|mov|apk)$/i.test(nm)) { window.SC_toast(window.SC_tv('Format not supported: {name}\nSupported: TXT CSV XYZ PTS PNT DAT NEZ SDR GSI DXF DWG SCAD KML GPX GeoJSON SHP(zip).', { name: nm }) + (/\.dwf/i.test(nm) ? '\n' + window.SC_t('DWF: export DXF or DWG.') : ''), 9000); return true; }
            if (/\.xlsx?$/i.test(nm)) { window.SC_toast(window.SC_tv('Excel files ({name}) are not read.\nSave the sheet as CSV (Save As > CSV UTF-8) and open that.', { name: nm }), 10000); return true; }
            // v3497: a BINARY DXF is not text; the ASCII parser reads nothing from it, so say that instead of importing 0 items in silence.
            if (/\.dxf$/i.test(nm) && /^AutoCAD Binary DXF/.test(head)) { const m = 'DXF not read: ' + nm + ' is a BINARY DXF - save it as ASCII DXF and open it again'; try { if (window.cmdPrompt) cmdPrompt.innerText = m; } catch (_) {} if (window.SC_toast) window.SC_toast(window.SC_t('DXF not read: this is a binary DXF - save it as ASCII DXF and open it again'), 9000); return true; }
            return false;
        }
        if (phase === 'import' && isDwg) {
            // v259: the DWG path pushes entities straight onto the board (importDb below) and never passes through the
            // three entry points js/guard.js wraps, so the duplicate guard never armed here: a file with duplicate points
            // opened silently with them all kept and no count. Arm it before the import so the same file gives the same
            // result from every path (STAIR: 56,555 -> 56,122, 433 skipped).
            try { if (window.SC_guardArm) window.SC_guardArm(); } catch (_) {}
            const ui = progressUI(nm);
            try {
                const ab = await file.arrayBuffer();
                /* v3404: the worker takes ownership of the buffer (it is transferred), so the version is read here, before the post */
                const _dwgVer0 = (() => { try { const h = new TextDecoder('latin1').decode(new Uint8Array(ab.slice(0, 6))); return /^AC\d{4}$/.test(h) ? h : ''; } catch (_) { return ''; } })();
                const db = await readInWorker(ab, ui);
                ui.stage('Adding items to the board', 'import');
                await new Promise(r => setTimeout(r, 30));
                saveHistory(); const before = entities.length; const rep = importDb(db, nm);
                /* v3403: a file the reader cannot open must say so and name its DWG version, never "Imported: nothing" */
                const _dwgVer = _dwgVer0;
                const _noObjs = !((db && db.entities) || []).length;
                // v191: rebar objects (RBCR_*) draw from graphics stored inside them. Second, separate pass: if it fails the rest of the drawing is already here and the report says so.
                const rbKeys = Object.keys(rep.skipped).filter(k => /^UNK_RBCR/.test(k));
                if (rbKeys.length) {
                    try {
                        ui.stage('Reading the rebar drawing stored in the file', 'convert');
                        const rdb = await readInWorker(await file.arrayBuffer(), ui, { rbcrOnly: true });
                        if (rdb.entities && rdb.entities.length) {
                            const unitKeep = (window.SC_unitOf ? window.SC_unitOf() : window.SC_dwgUnit); // v256: the second stage has no unit of its own; keep the one the first stage read
                            const rep2 = importDb({ tables: { LAYER: db.tables.LAYER, BLOCK_RECORD: { entries: [] } }, entities: rdb.entities }, nm);
                            window.SC_dwgUnit = unitKeep;
                            rbKeys.forEach(k => { delete rep.skipped[k]; });
                            rep.notes.rbcrDrawn = Object.keys(rep2.got).reduce((n, k) => n + rep2.got[k], 0);
                            Object.keys(rep2.got).forEach(k => { rep.got[k] = (rep.got[k] || 0) + rep2.got[k]; });
                            rep.layers += rep2.layers;
                            rep.notes.rbcrObjs = rdb.meta && rdb.meta.rbcr ? rdb.meta.rbcr.proxyEntities : rbKeys.length;
                            { const rm = rdb.meta && rdb.meta.rbcr; if (rm) { if (rm.bad) rep.notes.rbcrBad = rm.bad; if (rm.skip && Object.keys(rm.skip).length) rep.notes.rbcrSkip = rm.skip; if ((rm.bad || (rm.skip && Object.keys(rm.skip).length)) && window.SC_toast) { try { SC_toast('Some rebar graphics could not be drawn (' + (rm.bad || 0) + ' damaged, ' + Object.keys(rm.skip || {}).map(k => rm.skip[k] + ' ' + k).join(', ') + '). See the import report.', 9000); } catch (_) { } } } }
                        }
                    } catch (e) { rep.notes.rbcrFail = String((e && e.message) || e); }
                }
                let added = entities.length - before;
                /* v3405: the duplicate guard removes repeated items after the import, so the number the report prints must be
                   the count after the guard has settled, with what it removed said out loud - never a pre-dedupe figure. */
                let _dups = 0;
                try { const _t0 = Date.now();
                    /* speed: settle on the duplicate guard's own completion instead of a fixed 1000 ms timer. The count
                       that goes into the report is the one after a full guard tick passed with no removal, which is the
                       same settled count the fixed window produced. Falls back to the old timer if the signal is absent. */
                    if (typeof window.SC_guardState === 'function' && typeof window.SC_guardTickWait === 'function') {
                        /* completion needs a full guard tick that removed nothing AND the guard's processed watermark
                           equal to the live length. The count alone is not proof: one addition plus one removal in the
                           same tick leaves it unchanged. If the guard is no longer armed it can do nothing more, so the
                           barrier ends there too instead of waiting out the cap. */
                        while (Date.now() - _t0 < 12000) {
                            const _s0 = window.SC_guardState();
                            let _r = null;
                            try { _r = await window.SC_guardTickWait(12000 - (Date.now() - _t0)); } catch (_) { _r = null; }
                            const _s1 = window.SC_guardState();
                            if (!_s1.armed) {
                                /* the guard is not running. That is proof of completion only if it actually ran and
                                   processed everything on the board (tick > 0 and base === len). Never armed, or expired
                                   with work it never processed, is not proof: fall back to the original fixed wait for
                                   the remaining time instead of returning early. */
                                if (_s1.tick > 0 && _s1.base === _s1.len) break;
                                let _last = entities.length, _stable = Date.now();
                                while (Date.now() - _t0 < 12000) { await new Promise(r => setTimeout(r, 250)); if (entities.length !== _last) { _last = entities.length; _stable = Date.now(); } else if (Date.now() - _stable > 1000) break; }
                                break;
                            }
                            if (_s1.tick > _s0.tick && _s1.removals === _s0.removals && _s1.base === _s1.len) break;
                            if (_r && _r.settled === false) break;
                        }
                    } else if (typeof window.SC_guardTickWait === 'function') {
                        let _n0 = -1;
                        while (Date.now() - _t0 < 12000) { _n0 = entities.length; let _r = null;
                            try { _r = await window.SC_guardTickWait(12000 - (Date.now() - _t0)); } catch (_) { _r = null; }
                            if (entities.length === _n0) break; if (_r && _r.settled === false) break; }
                    } else {
                        let _last = entities.length, _stable = Date.now();
                        while (Date.now() - _t0 < 12000) { await new Promise(r => setTimeout(r, 250)); if (entities.length !== _last) { _last = entities.length; _stable = Date.now(); } else if (Date.now() - _stable > 1000) break; }
                    }
                    added = entities.length - before; _dups = (window.SC_lastImportSkipped || 0) + (window.SC_lastImportSkippedLines || 0); } catch (_) {}
                let note = '';
                if (added > 0) {
                    // layers that are OFF / frozen in the file would make a fully hidden drawing: show them and say so
                    const vis = entities.slice(before).filter(e => { const l = layers.get(String(e.layer || '0').toUpperCase()); return !l || l.visible !== false; }).length;
                    if (vis === 0) { entities.slice(before).forEach(e => { const l = layers.get(String(e.layer || '0').toUpperCase()); if (l) l.visible = true; }); note = '\nAll layers were OFF/frozen in the file; they were turned ON so you can see the drawing.'; }
                    try {
                        const xs = [], ys = [], P = p => { if (p && isFinite(p.e) && isFinite(p.n)) { xs.push(p.e); ys.push(p.n); } };
                        const step = Math.max(1, Math.floor((entities.length - before) / 20000));
                        for (let i = before; i < entities.length; i += step) { const e = entities[i]; P(e); P(e.p1); P(e.p2); P(e.center); if (e.pts) { P(e.pts[0]); P(e.pts[e.pts.length - 1]); } }
                        xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
                        const q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
                        if (xs.length > 50) {
                            const r = { minE: q(xs, .01), maxE: q(xs, .99), minN: q(ys, .01), maxN: q(ys, .99) };
                            const fullS = Math.max(xs[xs.length - 1] - xs[0], ys[ys.length - 1] - ys[0]), robS = Math.max(r.maxE - r.minE, r.maxN - r.minN, 1);
                            if (fullS > 3 * robS) { const m = robS * 0.08; r.minE -= m; r.maxE += m; r.minN -= m; r.maxN += m; r.until = Date.now() + 15000; window.SC_zoomClip = r; note += '\nSome items lie far from the main drawing, so the first view shows the main part. Tap Zoom All to see everything.'; }
                        }
                    } catch (_) {}
                    try { zoomExtents(); } catch (_) {} try { render(); } catch (_) {}
                }
                window.SC_dwgReport = fmtReport(rep, nm) + note;
                const seen = Object.keys(rep.read).map(k => rep.read[k] + ' ' + k).join(', ') || 'none';
                // a DWG read has no comment lines and drops no text lines; objects it cannot draw are listed under the skipped line above,
                // so these two counts are 0 here and are never taken from a previous text import
                const cmtN = 0, incN = 0;
                const arNote = note ? '\n' + String(note).split('\n').filter(Boolean).map(x => /^All layers were OFF/.test(x) ? 'كل الطبقات كانت مغلقة أو مجمدة في الملف؛ تم فتحها حتى ترى الرسم.' : /^Some items lie far/.test(x) ? 'بعض العناصر بعيدة عن الرسم الأساسي، لذلك يعرض العرض الأول الجزء الأساسي. اضغط Zoom All لرؤية كل شيء.' : x).join('\n') : '';
                const arCard = fmtReportAr(rep, nm) + arNote + '\nالعناصر المقروءة من الملف: ' + seen + '\nالعناصر المضافة إلى اللوحة: ' + NAR(added) + (_dups ? ' (تم تخطي ' + NAR(_dups) + ' عنصراً مكرراً في الملف: نفس الهندسة على نفس الطبقة)' : '') + '\nأسطر التعليق المتخطاة: ' + NAR(cmtN) + '\nالأسطر الناقصة التي لم تُستورد: ' + NAR(incN) + (added ? '' : (_noObjs ? '\n0 عناصر: القارئ لم يُرجع أي كائن من هذا الملف' + (_dwgVer ? ' (إصدار ' + _dwgVer + ')' : '') + '. لم يُرسم شيء وملفك لم يتغيّر. إن كان الملف يفتح في أوتوكاد فاحفظه DXF وافتح ذلك الملف هنا؛ وإن لم يفتح هناك أيضاً فالملف تالف.' : '\n0 عناصر: لا شيء قابل للرسم في model space (ورق فقط، أو كائنات غير مدعومة). البديل: AutoCAD SAVEAS DXF.'));
                window.SC_dwgReportAr = arCard;
                ui.done(added > 0 ? 'OK' : 'ZERO', window.SC_dwgReport + '\nEntities read from file: ' + seen + '\nItems added to the board: ' + added + (_dups ? ' (' + _dups + ' repeated item(s) in the file were skipped: same geometry on the same layer)' : '') + (added ? '' : (_noObjs ? '\n0 ITEMS: the reader returned no objects at all for this file' + (_dwgVer ? ' (DWG version ' + _dwgVer + ')' : '') + '. Nothing was drawn and your file was not changed. If the file opens in AutoCAD, SAVEAS DXF and open that file here; if it does not open there either, the file is damaged.' : '\n0 ITEMS: nothing drawable in model space (paper space only, or only unsupported objects). Fallback: AutoCAD SAVEAS DXF.')), arCard);
            } catch (e) { if (e && e.message === '__cancelled__') return true; ui.done('ERR', 'DWG could not be read: ' + (e && e.message || e) + '\nThe file itself was not changed.\nاحفظه كـ DXF من AutoCAD ثم افتحه هنا.'); }
            return true;
        }
        return false;
    };
})();
