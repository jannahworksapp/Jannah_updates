// DXF export with AutoCAD-level structure (additive: replaces only the writer, the old one
// exported POINT/LINE/CIRCLE only and dropped polylines, rectangles, arcs, text, leaders and layers).
// R2000 (AC1015) with HEADER (meters), TABLES (LTYPE, LAYER) and ENTITIES. Non-ASCII text is
// written as \U+XXXX, which AutoCAD reads in any DXF codepage.
(function () {
    /* v274: full AutoCAD ACI table (1..255): 1-9 fixed, 10-249 = 24 hues x (S 100/50 x V 100/80/60/50/30), 250-255 greys */
    window.SC_ACITBL = window.SC_ACITBL || (function () {
        const T = { 1: [255, 0, 0], 2: [255, 255, 0], 3: [0, 255, 0], 4: [0, 255, 255], 5: [0, 0, 255], 6: [255, 0, 255], 7: [255, 255, 255], 8: [128, 128, 128], 9: [192, 192, 192] };
        const V = [1, 0.8, 0.6, 0.5, 0.3];
        for (let i = 10; i <= 249; i++) {
            const k = i - 10, hue = Math.floor(k / 10) * 15, pair = k % 10, v = V[pair >> 1] * 255, s = (pair & 1) ? 0.5 : 1;
            const h6 = hue / 60, sec = Math.floor(h6), f = h6 - sec, mn = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
            const rgb = [[v, t, mn], [q, v, mn], [mn, v, t], [mn, q, v], [t, mn, v], [v, mn, q]][sec % 6];
            T[i] = rgb.map(x => Math.floor(x + 1e-9));
        }
        [51, 91, 132, 173, 214, 255].forEach((g, j) => { T[250 + j] = [g, g, g]; });
        return T;
    })();
    window.SC_aciHex = window.SC_aciHex || function (k) { const c = window.SC_ACITBL[k]; return c ? '#' + c.map(x => x.toString(16).padStart(2, '0')).join('') : undefined; };
    function aci(hex) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 7;
        const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255; let best = 7, bd = 1e9;
        for (let k = 1; k <= 255; k++) { const c = window.SC_ACITBL[k]; const d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < bd) { bd = d; best = k; } }
        return best;
    }
    const esc = s => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').replace(/[^\x20-\x7E]/g, ch => '\\U+' + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0'));
    const lay = s => String(window.SC_layName ? SC_layName(s || '0') : (s || '0')).replace(/[<>\/\\":;?*|=`]/g, '_').replace(/[^\x20-\x7E]/g, ch => '\\U+' + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')); // v274 (Main 19:47): the file says AC1015 (ANSI), so a raw UTF-8 layer name came out as mojibake in every CAD; non-ASCII becomes \U+XXXX like the text values
    const f = v => { v = isFinite(v) ? Number(v) : 0; const t = String(v); return /e/i.test(t) ? v.toFixed(15).replace(/0+$/, '').replace(/\.$/, '') : t; };
    const g = (c, v) => c + '\n' + v + '\n';
    const U = () => (window.SC_unitOf ? window.SC_unitOf() : (window.SC_dwgUnit || '')); // v256: the unit the file declares
    window.SC_buildDXF = function (list) {
        const used = new Set(['0']); list.forEach(e => used.add(lay(e.layer)));
        const NAMES = 'POINT-NAMES', TH = (typeof txtHeightM === 'number' && txtHeightM > 0) ? txtHeightM : 2.0;
        try { if (list.length >= entities.length) layers.forEach((v, n) => { if (n !== 'POINT-NAMES' && n !== 'CODES') used.add(lay(n)); }); } catch (e) { } // v274: a whole-drawing export keeps every layer, also the ones nothing is drawn on yet
        if (list.some(e => e.type === 'point' && e.id != null && String(e.id) !== '')) used.add(NAMES);
        if (list.some(e => e.type === 'point' && e.code != null && String(e.code).trim() !== '')) used.add('CODES');
        const LTU = []; try { const want = new Set(); list.forEach(e => { if (e.ltype) want.add(e.ltype); }); used.forEach(n => { const L = layers.get(n) || layers.get(n.toUpperCase()); if (L && L.ltype) want.add(L.ltype); }); want.forEach(n => { if (window.SC_ltypes && window.SC_ltypes[n]) LTU.push(n); }); } catch (e) { } // v274: dash definitions kept from the file
        let o = g(0, 'SECTION') + g(2, 'HEADER') + g(9, '$ACADVER') + g(1, 'AC1015') + g(9, '$INSUNITS') + g(70, ({ inch: 1, foot: 2, millimeter: 4, centimeter: 5 })[U()] || 6) + g(9, '$MEASUREMENT') + g(70, (U() === 'inch' || U() === 'foot') ? 0 : 1) + g(9, '$PDMODE') + g(70, 35) + g(9, '$PDSIZE') + g(40, window.SC_ptSizeMode === 'abs' ? (window.SC_ptAbs || 0.5) : -2) + g(0, 'ENDSEC');
        o += g(0, 'SECTION') + g(2, 'TABLES') + g(0, 'TABLE') + g(2, 'LTYPE') + g(70, 1 + LTU.length) + g(0, 'LTYPE') + g(2, 'CONTINUOUS') + g(70, 0) + g(3, 'Solid line') + g(72, 65) + g(73, 0) + g(40, 0) + LTU.map(n => { const D = window.SC_ltypes[n]; const it = D.items || []; return g(0, 'LTYPE') + g(2, n) + g(70, 0) + g(3, D.desc || '') + g(72, 65) + g(73, it.length) + g(40, f(it.reduce((a, v) => a + Math.abs(v), 0))) + it.map(v => g(49, f(v)) + g(74, 0)).join(''); }).join('') + g(0, 'ENDTAB');
        o += g(0, 'TABLE') + g(2, 'LAYER') + g(70, used.size);
        used.forEach(n => {
            let col = 7; try { const L = layers.get(n) || layers.get(n.toUpperCase()); if (L) col = aci(L.color); } catch (e) { }
            let tc = ''; try { const L2 = layers.get(n) || layers.get(n.toUpperCase()); const m = L2 && /^#?([0-9a-f]{6})$/i.exec(L2.color || ''); if (m) tc = g(420, parseInt(m[1], 16)); } catch (e) { }
            let Lx = null; try { Lx = layers.get(n) || layers.get(n.toUpperCase()); } catch (e) { }
            o += g(0, 'LAYER') + g(2, n) + g(70, 0) + g(62, col) + tc + g(6, (Lx && Lx.ltype && window.SC_ltypes && window.SC_ltypes[Lx.ltype]) ? Lx.ltype : 'CONTINUOUS') + ((Lx && Lx.lw !== undefined) ? g(370, Lx.lw) : '');
        });
        o += g(0, 'ENDTAB');
        o += g(0, 'TABLE') + g(2, 'STYLE') + g(70, 1) + g(0, 'STYLE') + g(2, 'STANDARD') + g(70, 0) + g(40, 0) + g(41, 1) + g(50, 0) + g(71, 0) + g(42, 2.5) + g(3, 'txt') + g(4, '') + g(0, 'ENDTAB') + g(0, 'ENDSEC') + g(0, 'SECTION') + g(2, 'ENTITIES');
        const P = (c, p) => g(10 + c, f(p.e)) + g(20 + c, f(p.n)) + g(30 + c, f(p.z));
        // v274 (Main 17:54): a polyline imported with bulges is written back with its original vertices and code 42, so the
        // arc arrives as an arc in AutoCAD. Only when the flattened dxfv still matches pts exactly - an edited polyline falls
        // back to its on-screen chords rather than exporting geometry the screen does not show.
        const lw = (pts, closed, l, ent) => {
            let V = null;
            if (ent && ent.dxfv && ent.dxfv.length >= 2 && window.SC_dxfFlatten) {
                const fl = window.SC_dxfFlatten(ent.dxfv, closed);
                if (fl && fl.length === pts.length && fl.every((p, i) => Math.abs(p.e - pts[i].e) < 1e-9 && Math.abs(p.n - pts[i].n) < 1e-9)) V = ent.dxfv;
            }
            // v311 (Main 14:04): LWPOLYLINE has one elevation (group 38), not one per vertex. Vertices at different z go out as a 3D POLYLINE
            // (VERTEX with 10/20/30, flags 8 / 32); a level polyline stays LWPOLYLINE and carries its z as the elevation when it is not 0.
            const zs = pts.map(p => +p.z || 0), zlev = zs.every(z => Math.abs(z - zs[0]) < 1e-9);
            if (!zlev) {
                o += g(0, 'POLYLINE') + g(8, l) + g(66, 1) + g(10, '0.0') + g(20, '0.0') + g(30, '0.0') + g(70, closed ? 9 : 8);
                pts.forEach(p => { o += g(0, 'VERTEX') + g(8, l) + g(10, f(p.e)) + g(20, f(p.n)) + g(30, f(p.z || 0)) + g(70, 32); });
                o += g(0, 'SEQEND') + g(8, l);
                return;
            }
            o += g(0, 'LWPOLYLINE') + g(8, l) + g(100, 'AcDbEntity') + g(100, 'AcDbPolyline') + g(90, V ? V.length : pts.length) + g(70, closed ? 1 : 0) + (Math.abs(zs[0]) > 1e-12 ? g(38, f(zs[0])) : '');
            if (V) V.forEach(p => { o += g(10, f(p.e)) + g(20, f(p.n)); if (Math.abs(p.b) > 1e-12) o += g(42, String(+p.b.toFixed(10))); });
            else pts.forEach(p => { o += g(10, f(p.e)) + g(20, f(p.n)); });
        };
        const ln = (a, b, l) => { o += g(0, 'LINE') + g(8, l) + P(0, a) + P(1, b); };
        // v3519 (owner 20 Dec, decision (b)): a patterned fill goes out as a real DXF pattern HATCH, so it is a hatch with
        // its pattern in AutoCAD, not an empty boundary. This reader turns any HATCH into a solid filled polyline on the way
        // back - that is the reader's own behaviour and is accepted, not a fault of the file.
        const htp = (pts, hl, l, hs) => {
            const loops = [pts].concat((hl || [])).filter(lp => lp && lp.length >= 3);
            if (!loops.length) return false;
            if (!loops.every(lp => lp.every(p => p && isFinite(p.e) && isFinite(p.n)))) return false;
            const F = (hs && hs.F && hs.F.length) ? hs.F : ((hs && hs.l && hs.l.length) ? hs.l.map(q => ({ a: q.a || 0, ox: q.ox || 0, oy: q.oy || 0, dx: 0, dy: (q.sp || 1), d: [] })) : null);
            if (!F) return false;
            const dg = r => (r || 0) * 180 / Math.PI;
            o += g(0, 'HATCH') + g(8, l) + g(100, 'AcDbEntity') + g(100, 'AcDbHatch') + g(10, '0.0') + g(20, '0.0') + g(30, '0.0') + g(210, '0.0') + g(220, '0.0') + g(230, '1.0') + g(2, 'USER') + g(70, 0) + g(71, 0) + g(91, loops.length);
            loops.forEach((lp, i) => { o += g(92, i === 0 ? 1 : 0) + g(72, 0) + g(73, 1) + g(93, lp.length); lp.forEach(p => { o += g(10, f(p.e)) + g(20, f(p.n)); }); o += g(97, 0); });
            o += g(75, 0) + g(76, 1) + g(52, '0.0') + g(41, '1.0') + g(77, 0) + g(78, F.length);
            F.forEach(q => {
                const dsh = (q.d || []).filter(v => isFinite(v) && Math.abs(v) > 1e-9);
                o += g(53, f(dg(q.a))) + g(43, f(q.ox || 0)) + g(44, f(q.oy || 0)) + g(45, f(q.dx || 0)) + g(46, f(q.dy || 0)) + g(79, dsh.length) + dsh.map(v => g(49, f(v))).join('');
            });
            o += g(98, 0);
            return true;
        };
        // v256: a solid fill must arrive as a filled object in AutoCAD, not as a hollow outline.
        const ht = (pts, hl, l) => {
            const loops = [pts].concat((hl || [])).filter(lp => lp && lp.length >= 3);
            if (!loops.length) return false;
            // v257 (6): a fill whose boundary has a bad coordinate (NaN / Infinity) must not be written as a corrupt HATCH, and it must
            // never be silent: ht returns false BEFORE writing anything and the caller raises the 3-or-more-point warning.
            if (!loops.every(lp => lp.every(p => p && isFinite(p.e) && isFinite(p.n)))) return false;
            o += g(0, 'HATCH') + g(8, l) + g(100, 'AcDbEntity') + g(100, 'AcDbHatch') + g(10, '0.0') + g(20, '0.0') + g(30, '0.0') + g(210, '0.0') + g(220, '0.0') + g(230, '1.0') + g(2, 'SOLID') + g(70, 1) + g(71, 0) + g(91, loops.length);
            loops.forEach((lp, i) => { o += g(92, i === 0 ? 1 : 0) + g(72, 0) + g(73, 1) + g(93, lp.length); lp.forEach(p => { o += g(10, f(p.e)) + g(20, f(p.n)); }); o += g(97, 0); });
            o += g(75, 1) + g(76, 1) + g(98, 0);
            return true;
        };
        const tx = (t, p, h, ang, l, en) => { const h72 = en && en.ha === 'center' ? 1 : en && en.ha === 'right' ? 2 : 0, h73 = en && en.va === 'top' ? 3 : en && en.va === 'middle' ? 2 : (en && en.va === 'bottom' ? 1 : 0), jus = h72 || h73; o += g(0, 'TEXT') + g(8, l) + P(0, p) + g(40, f(h || 1)) + g(1, esc(String(t == null ? '' : t).replace(/\u00b0/g, '%%d'))) + g(50, f((ang || 0) * 180 / Math.PI)) + (en && en.wf > 0 ? g(41, f(en.wf)) : '') + g(7, 'STANDARD') + (jus ? g(72, h72) + P(1, p) + g(73, h73) : ''); };
        const SKIP = {}; let nSkip = 0; const NEUT = {}; let nNeut = 0; let nZero = 0, nPat = 0; const HANDLED = { point: 1, line: 1, circle: 1, arc: 1, pline: 1, rect: 1, text: 1, leader: 1 };
        const colOf = c => { if (c == null) return ''; let r, gg, bb; if (typeof c === 'number') { r = (c >> 16) & 255; gg = (c >> 8) & 255; bb = c & 255; } else { const m = /^#?([0-9a-f]{6})$/i.exec(c); if (!m) return ''; const v = parseInt(m[1], 16); r = v >> 16; gg = (v >> 8) & 255; bb = v & 255; } const hx = '#' + ((1 << 24) | (r << 16) | (gg << 8) | bb).toString(16).slice(1); return g(62, aci(hx)) + g(420, (r << 16) | (gg << 8) | bb); };
        const chunks = [];
        list.forEach(e => {
            const l = lay(e.layer);
            chunks.push(o); o = ''; const _o0 = 0; const _col = colOf(e.ecol != null ? e.ecol : e.color);
            if (!HANDLED[e.type]) { SKIP[e.type] = (SKIP[e.type] || 0) + 1; nSkip++; }
            if (e.type === 'point') { o += g(0, 'POINT') + g(8, l) + P(0, { e: e.e, n: e.n, z: e.z || 0 }); if (e.id != null && String(e.id) !== '') tx(e.id, { e: e.e + 0.5 * TH, n: e.n + 0.5 * TH, z: 0 }, TH, 0, NAMES); }
            else if (e.type === 'line' && e.dw && e.p1.e === e.p2.e && e.p1.n === e.p2.n && (e.p1.z || 0) === (e.p2.z || 0)) { nZero++; ln({ e: e.p1.e, n: e.p1.n, z: e.p1.z || 0 }, { e: e.p2.e, n: e.p2.n, z: e.p2.z || 0 }, l); /* v3519 (owner 20 Dec): a zero-length DWG line is now written as it is, so the DXF comes back with the same element count; it draws nothing, exactly as on the board (the count the reviewer compares is the file's). */ }
            else if (e.type === 'line') ln({ e: e.p1.e, n: e.p1.n, z: e.p1.z || 0 }, { e: e.p2.e, n: e.p2.n, z: e.p2.z || 0 }, l);
            else if (e.type === 'circle') o += g(0, 'CIRCLE') + g(8, l) + P(0, { e: e.center.e, n: e.center.n, z: e.center.z || 0 }) + g(40, f(e.radius));
            else if (e.type === 'arc') {
                const s = e.ccw ? -e.startAngle : -e.endAngle, t = e.ccw ? -e.endAngle : -e.startAngle;
                const d = a => { a = a * 180 / Math.PI; return ((a % 360) + 360) % 360; };
                o += g(0, 'ARC') + g(8, l) + P(0, { e: e.center.e, n: e.center.n, z: e.center.z || 0 }) + g(40, f(e.radius)) + g(50, f(d(s) * Math.PI / 180 * 180 / Math.PI)) + g(51, f(d(t)));
            }
            else if ((e.type === 'pline' || e.type === 'rect') && e.pts && e.pts.length >= 2) { lw(e.pts, e.closed || e.type === 'rect', l, e); if (e.hatch && e.hatch.s) { if (e.pts.length < 3 || (e.hl || []).concat([e.pts]).every(lp => !lp || lp.length < 3)) { NEUT['fill without area (fewer than 3 points)'] = (NEUT['fill without area (fewer than 3 points)'] || 0) + 1; nNeut++; } else if (!ht(e.pts, e.hl, l)) { SKIP['fill that could not be written'] = (SKIP['fill that could not be written'] || 0) + 1; nSkip++; } }
            else if (e.hatch && !e.hatch.s) { if (!htp(e.pts, e.hl, l, e.hatch)) { NEUT['patterned fill with no readable pattern'] = (NEUT['patterned fill with no readable pattern'] || 0) + 1; nNeut++; } else nPat++; } }
            else if (e.hatch && e.hatch.s) { NEUT['fill without area (fewer than 3 points)'] = (NEUT['fill without area (fewer than 3 points)'] || 0) + 1; nNeut++; }
            else if (e.type === 'text') String(e.text == null ? '' : e.text).split('\n').forEach((t, i) => { const a = e.angle || 0, d = i * (e.h || 1) * 1.25; tx(t, { e: e.e + Math.sin(a) * d, n: e.n - Math.cos(a) * d, z: e.z }, e.h, a, l, i ? null : e); });
            else if (e.type === 'leader') { ln({ e: e.p1.e, n: e.p1.n, z: 0 }, { e: e.p2.e, n: e.p2.n, z: 0 }, l); tx(e.text, e.p2, 1, 0, l); }
            const _lt = (e.ltype && window.SC_ltypes && window.SC_ltypes[e.ltype] ? g(6, e.ltype) : (e.ltype === 'CONTINUOUS' ? g(6, 'CONTINUOUS') : '')) + (e.lw !== undefined && e.lw !== null ? g(370, e.lw) : '');
            if (_col || _lt) { const k = o.indexOf(g(8, l), _o0); if (k >= 0) { const at = k + g(8, l).length; o = o.slice(0, at) + _col + _lt + o.slice(at); } }
            if (e.type === 'point' && e.code != null && String(e.code).trim() !== '') tx(String(e.code), { e: e.e + 0.5 * TH, n: e.n - 1.2 * TH, z: e.z || 0 }, TH * 0.7, 0, 'CODES', null);
        });
        chunks.push(o); o = chunks.join('');
        window.SC_dxfSkipped = SKIP;
        window.SC_dxfNeutral = nNeut ? Object.keys(NEUT).map(k => NEUT[k] + ' ' + k).join(', ') : '';
        window.SC_dxfZeroLen = nZero; window.SC_dxfPatterned = nPat;
        if (nSkip || nNeut || nZero || nPat) { try { const parts = [];
            if (nSkip) { const bad = SKIP['fill that could not be written'] || 0; const rest = Object.keys(SKIP).filter(k => k !== 'fill that could not be written'); if (rest.length) parts.push('DXF export skipped ' + (nSkip - bad) + ' item(s) of unsupported type: ' + rest.map(k => k + ' x' + SKIP[k]).join(', ')); if (bad) parts.push('WARNING: ' + bad + ' fill shape(s) with 3 or more points could not be written as HATCH (bad coordinates)'); }
            if (nNeut) parts.push(nNeut + ' fill shape(s) without area skipped (nothing to fill)');
            if (nZero) parts.push(nZero + ' zero-length line(s) written as they are (they draw nothing)');
            if (nPat) parts.push(nPat + ' patterned fill(s) written as a DXF pattern HATCH (this app reads a HATCH back as a solid fill)');
            const m = parts.join('. '); if (window.SC_toast) SC_toast(m, 8000); if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = m; } catch (_) { } }
        return o + g(0, 'ENDSEC') + g(0, 'EOF');
    };
    window.exportDXF = function () {
        { const L0 = (window.getExportEntitiesAll || getExportEntities)(); if (!L0 || !L0.length) { SC_nothingToExport(); return; } }
        const dxf = window.SC_buildDXF((window.getExportEntitiesAll || getExportEntities)());
        triggerDownload(dxf, 'JannahCAD_Drawing.dxf');
        closeModal();
    };
})();

// Import report: decode \U+XXXX in text and say honestly what was NOT imported.
(function () {
    const orig = window.parseDXF; if (typeof orig !== 'function') return;
    const SUP = { POINT: 1, LINE: 1, CIRCLE: 1, ARC: 1, LWPOLYLINE: 1, POLYLINE: 1, VERTEX: 1, SEQEND: 1, TEXT: 1, MTEXT: 1 };
    window.parseDXF = function (raw) {
        const before = entities.length;
        orig.apply(this, arguments);
        try {
            for (let i = before; i < entities.length; i++) {
                const e = entities[i];
                if (e.type === 'text' && /\\U\+[0-9A-Fa-f]{4}/.test(e.text)) e.text = e.text.replace(/\\U\+([0-9A-Fa-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
            }
            // POINT-NAMES labels (written by export) give the points their names back, and are not kept as loose text.
            const nm = [], pts = [];
            for (let i = before; i < entities.length; i++) { const e = entities[i]; if (e.type === 'text' && String(e.layer).toUpperCase() === 'POINT-NAMES') nm.push(i); else if (e.type === 'point') pts.push(e); }
            const drop = new Set(), used = new Set();
            nm.forEach(i => {
                const t = entities[i]; let best = null, bd = 1e18; const h = t.h || txtHeightM || 2;
                pts.forEach(p => { if (used.has(p)) return; const d = Math.hypot(t.e - 0.5 * h - p.e, t.n - 0.5 * h - p.n); if (d < bd) { bd = d; best = p; } });
                if (best && bd < Math.max(0.01, 0.1 * h)) { best.id = t.text; if (best.fromFile) delete best.fromFile; used.add(best); drop.add(i); }
            });
            { const cu = new Set(); // CODES labels (written by export at +0.5h, -1.2h of the point, height 0.7h) give the point its code back
                for (let i = before; i < entities.length; i++) { const t = entities[i]; if (!(t.type === 'text' && String(t.layer).toUpperCase() === 'CODES') || drop.has(i)) continue; const h = (t.h || 1) / 0.7; let best = null, bd = 1e18; pts.forEach(p => { if (cu.has(p) || (p.code != null && String(p.code) !== '')) return; const d = Math.hypot(t.e - 0.5 * h - p.e, t.n + 1.2 * h - p.n); if (d < bd) { bd = d; best = p; } }); if (best && bd < Math.max(0.01, 0.1 * h)) { best.code = t.text; cu.add(best); drop.add(i); } } }
            if (drop.size) { const keep = entities.slice(before).filter((e, k) => !drop.has(before + k)); entities.length = before; keep.forEach(e => entities.push(e)); }
            const L = String(raw).split(/\r?\n/); let inEnt = false, bulge = 0, ck = ''; const skip = {};
            for (let i = 0; i + 1 < L.length; i += 2) {
                const c = parseInt(L[i].trim(), 10), v = (L[i + 1] || '').trim();
                if (isNaN(c)) continue;
                if (!inEnt) { if (c === 2 && v === 'ENTITIES') inEnt = true; continue; }
                if (c === 0) { ck = v; if (v === 'ENDSEC') { inEnt = false; continue; } if (!SUP[v]) skip[v] = (skip[v] || 0) + 1; }
                else if (c === 42 && (ck === 'LWPOLYLINE' || ck === 'VERTEX') && Math.abs(parseFloat(v)) > 1e-9) bulge++;
            }
            if (inEnt) window.SC_lastDxfTruncated = 1; // file ended inside ENTITIES: no ENDSEC/EOF
            const parts = Object.keys(skip).map(k => k + ' x' + skip[k]);
            
            window.SC_lastDxfSkipped = parts;
            if (parts.length) {
                cmdPrompt.innerText += ' | NOT IMPORTED: ' + parts.join(', ');
                if (window.SC_toast) window.SC_toast(window.SC_tv('DXF: not imported: {list}', { list: parts.join(', ') }));
            }
        } catch (e) { console.warn('DXF report', e); }
    };
})();
