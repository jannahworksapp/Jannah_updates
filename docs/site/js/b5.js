// v273 bundle 5/5 - concatenated in index.html order; each file below is unchanged.

// ===== js/dxfplus.js =====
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
        /* v3182 (Main 13:31): layer identity is the upper-case key everywhere; the display case is applied once, when the
           name is written. Mixing the two (a mixed-case name from the entity and an upper-case name from the layer table)
           put both "Tavolo" and "TAVOLO" in the exported LAYER table. */
        const used = new Set(['0']); list.forEach(e => used.add(String((e && e.layer) || '0').toUpperCase()));
        const NAMES = 'POINT-NAMES', TH = (typeof txtHeightM === 'number' && txtHeightM > 0) ? txtHeightM : 2.0;
        try { if (list.length >= entities.length) layers.forEach((v, n) => { const k = String(n).toUpperCase(); if (k !== 'POINT-NAMES' && k !== 'CODES') used.add(k); }); } catch (e) { } // v274: a whole-drawing export keeps every layer, also the ones nothing is drawn on yet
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
            o += g(0, 'LAYER') + g(2, lay(n)) + g(70, 0) + g(62, col) + tc + g(6, (Lx && Lx.ltype && window.SC_ltypes && window.SC_ltypes[Lx.ltype]) ? Lx.ltype : 'CONTINUOUS') + ((Lx && Lx.lw !== undefined) ? g(370, Lx.lw) : '');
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
            else if (e.type === 'line' && e.p1.e === e.p2.e && e.p1.n === e.p2.n && (e.p1.z || 0) === (e.p2.z || 0)) { nZero++; ln({ e: e.p1.e, n: e.p1.n, z: e.p1.z || 0 }, { e: e.p2.e, n: e.p2.n, z: e.p2.z || 0 }, l); /* v3053: a zero-length line is a real element, written back as it came */ /* zero-length DWG line (a dot with no extent): not written, the board keeps it - v257 (3): counted, never silent */ }
            else if (e.type === 'line') ln({ e: e.p1.e, n: e.p1.n, z: e.p1.z || 0 }, { e: e.p2.e, n: e.p2.n, z: e.p2.z || 0 }, l);
            else if (e.type === 'circle') o += g(0, 'CIRCLE') + g(8, l) + P(0, { e: e.center.e, n: e.center.n, z: e.center.z || 0 }) + g(40, f(e.radius));
            else if (e.type === 'arc') {
                const s = e.ccw ? -e.startAngle : -e.endAngle, t = e.ccw ? -e.endAngle : -e.startAngle;
                const d = a => { a = a * 180 / Math.PI; return ((a % 360) + 360) % 360; };
                o += g(0, 'ARC') + g(8, l) + P(0, { e: e.center.e, n: e.center.n, z: e.center.z || 0 }) + g(40, f(e.radius)) + g(50, f(d(s) * Math.PI / 180 * 180 / Math.PI)) + g(51, f(d(t)));
            }
            else if ((e.type === 'pline' || e.type === 'rect') && e.pts && e.pts.length >= 2) { lw(e.pts, e.closed || e.type === 'rect', l, e); if (e.hatch && e.hatch.s) { if (e.pts.length < 3 || (e.hl || []).concat([e.pts]).every(lp => !lp || lp.length < 3)) { NEUT['fill without area (fewer than 3 points)'] = (NEUT['fill without area (fewer than 3 points)'] || 0) + 1; nNeut++; } else if (!ht(e.pts, e.hl, l)) { SKIP['fill that could not be written'] = (SKIP['fill that could not be written'] || 0) + 1; nSkip++; } }
            else if (e.hatch && !e.hatch.s) { nPat++; } } // v257 (12): a patterned fill is not written as pattern lines yet - counted, never a silent empty outline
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
            if (nZero) parts.push(nZero + ' zero-length line(s) written as they are');
            if (nPat) parts.push(nPat + ' patterned fill(s): the boundary is written, the pattern lines are not written in DXF (the SVG, PNG and PDF exports draw the real pattern)');
            const m = parts.join('. '); if (window.SC_toast) SC_toast(m, 8000); if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = m; } catch (_) { } }
        return o + g(0, 'ENDSEC') + g(0, 'EOF');
    };
    window.exportDXF = function () {
        if (window.SC_importBusy) { if (window.SC_importBusySay) window.SC_importBusySay(); return; }
        { const L0 = (window.getExportEntitiesAll || getExportEntities)(); if (!L0 || !L0.length) { SC_nothingToExport(); return; } }
        const dxf = window.SC_buildDXF((window.getExportEntitiesAll || getExportEntities)());
        triggerDownload(dxf, 'JannahCAD_Drawing.dxf');
        closeModal();
    };
})();

// Import report: decode \U+XXXX in text and say honestly what was NOT imported.
(function () {
    const orig = window.parseDXF; if (typeof orig !== 'function') return;
    const SUP = { POINT: 1, LINE: 1, CIRCLE: 1, ARC: 1, LWPOLYLINE: 1, POLYLINE: 1, VERTEX: 1, SEQEND: 1, TEXT: 1, MTEXT: 1, LEADER: 1, MULTILEADER: 1 }; // v3012: LEADER/MULTILEADER are imported as polylines, so they are no longer reported as not imported
    window.parseDXF = async function (raw) {
        const before = entities.length;
        await orig.apply(this, arguments);
        let _t5 = performance.now();
        try {
            /* v3060 (deploy 04:13): a HATCH fills only when it has exactly one boundary path, that path is flagged External, and it matches a closed polyline geometrically. Any HATCH with more than one path gets no fill (dropped). */
            { const fg = window.SC_dxfFillGroups || []; window.SC_dxfFillGroups = null; const fbrk = window.SC_dxfFillBroken || 0; window.SC_dxfFillBroken = 0;
              if ((fg && fg.length) || fbrk) {
                const flat = e => { const a = (e.pts || []).map(q => [q.e, q.n]); if (a.length > 2 && a[0][0] === a[a.length - 1][0] && a[0][1] === a[a.length - 1][1]) a.pop(); return a; };
                const perP = a => { let t = 0; for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; t += Math.sqrt((a[j][0] - a[i][0]) * (a[j][0] - a[i][0]) + (a[j][1] - a[i][1]) * (a[j][1] - a[i][1])); } return t; };
                const areaP = a => { let t = 0; for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; t += a[i][0] * a[j][1] - a[j][0] * a[i][1]; } return Math.abs(t) / 2; };
                const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0; t = t < 0 ? 0 : (t > 1 ? 1 : t); const qx = ax + t * dx, qy = ay + t * dy; return Math.sqrt((px - qx) * (px - qx) + (py - qy) * (py - qy)); };
                const dev = (A, B) => { let m = 0; for (const q of A) { let d = Infinity; for (let i = 0; i < B.length; i++) { const j = (i + 1) % B.length; const t = segD(q[0], q[1], B[i][0], B[i][1], B[j][0], B[j][1]); if (t < d) d = t; } if (d > m) m = d; } return m; };
                const sameGeom = (A, B) => { if (A.length < 3 || B.length < 3) return false; const am = Math.max(areaP(A), areaP(B), 1e-9), pm = Math.max(perP(A), perP(B), 1e-9);
                  if (Math.abs(areaP(A) - areaP(B)) > 0.001 * am) return false; if (Math.abs(perP(A) - perP(B)) > 0.001 * pm) return false;
                  return dev(A, B) <= 0.001 && dev(B, A) <= 0.001; };
                const CELL = 0.05, grid = new Map(), closed = [];
                for (let i = before; i < entities.length; i++) { if (((++window.SC__tc) & 511) === 0 && performance.now() - _t5 > SC_TICK) { await SC_yield(); _t5 = performance.now(); }
                  const e = entities[i]; if (!e || e.type !== 'pline' || !e.closed || !e.pts || e.pts.length < 3 || e.hatch) continue;
                  const a = flat(e); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const q of a) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
                  const c = { i: i, e: e, a: a, lay: String(e.layer), b: [x0, y0, x1, y1] }; closed.push(c);
                  const g = Math.round(x0 / CELL) + ':' + Math.round(y0 / CELL); if (!grid.has(g)) grid.set(g, []); grid.get(g).push(c); }
                const matchOne = (bx, bpts) => { const v = String(bx).split('|')[2].split(',').map(Number); if (v.length !== 4) return null;
                  const d = Math.max(v[2] - v[0], v[3] - v[1], 1), tol = Math.max(0.01, 0.001 * d);
                  const gx = Math.round(v[0] / CELL), gy = Math.round(v[1] / CELL); const cand = [];
                  for (let dx = -1; dx <= 1; dx++) { for (let dy = -1; dy <= 1; dy++) { const arr = grid.get((gx + dx) + ':' + (gy + dy)); if (!arr) continue;
                    for (const c of arr) { if (Math.abs(c.b[0] - v[0]) <= tol && Math.abs(c.b[2] - v[2]) <= tol && Math.abs(c.b[1] - v[1]) <= tol && Math.abs(c.b[3] - v[3]) <= tol) cand.push(c); } } }
                  const exact = cand.filter(c => c.a.length === bpts.length && c.a.every((q, j) => Math.abs(q[0] - bpts[j][0]) <= 0.001 && Math.abs(q[1] - bpts[j][1]) <= 0.001));
                  if (exact.length === 1) return exact[0];
                  if (exact.length > 1) return 'amb';
                  const geo = cand.filter(c => sameGeom(c.a, bpts));
                  if (geo.length === 1) return geo[0];
                  if (geo.length > 1) return 'amb';
                  return null; };
                let hatches = 0, filled = 0, dropped = fbrk, ambiguous = 0, paths = 0, noOuter = 0, multiPath = 0; const used = new Set();
                for (const g of fg) { hatches++;
                  /* v3060 (deploy 04:13): a fill is written only for a HATCH with exactly ONE boundary path, that path flagged External (group 92 & 1), and that path matched to a closed polyline geometrically. Any HATCH with more than one path (outer + hole, two islands, or a nested Outermost) gets no fill at all until the full HATCH meaning is implemented - the nested island case proves that treating every other path as a hole empties a real island. Safety over fill. */
                  if (g.length !== 1) { multiPath++; dropped++; continue; }
                  const one = g[0];
                  if (((one.typ | 0) & 1) !== 1) { noOuter++; dropped++; continue; }
                  paths++; const r = matchOne(one.bx, one.pts);
                  if (r === 'amb') { ambiguous++; dropped++; continue; }
                  if (!r || used.has(r.i)) { dropped++; continue; }
                  used.add(r.i);
                  r.e.hatch = { s: 1, lay: one.lay };
                  filled++; }
                window.SC_fillStats = { hatches: hatches, paths: paths, filled: filled, dropped: dropped, ambiguous: ambiguous, noOuter: noOuter, multiPath: multiPath, closedPolylines: closed.length };
              } }
            for (let i = before; i < entities.length; i++) {
                const e = entities[i];
                if (e.type === 'text' && /\\U\+[0-9A-Fa-f]{4}/.test(e.text)) e.text = e.text.replace(/\\U\+([0-9A-Fa-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
            }
            // POINT-NAMES labels (written by export) give the points their names back, and are not kept as loose text.
            const nm = [], pts = [];
            for (let i = before; i < entities.length; i++) { if (((++window.SC__tc) & 511) === 0 && performance.now() - _t5 > SC_TICK) { await SC_yield(); _t5 = performance.now(); }
                const e = entities[i]; if (e.type === 'text' && String(e.layer).toUpperCase() === 'POINT-NAMES') nm.push(i); else if (e.type === 'point') pts.push(e); }
            const drop = new Set(), used = new Set();
            /* v3042 (Main 23:41): label matching used to scan every point for every label - O(labels x points) - which froze
               the app on big point files. Same rules, same threshold, same tie-break (earliest point in file order wins);
               a label now only looks at the grid cells its search box touches. */
            const _cell = await (async () => { let m = 0.01; for (let i = before; i < entities.length; i++) { if (((++window.SC__tc) & 511) === 0 && performance.now() - _t5 > SC_TICK) { await SC_yield(); _t5 = performance.now(); } const e = entities[i]; if (e.type !== 'text') continue; const lay = String(e.layer).toUpperCase(); if (lay !== 'POINT-NAMES' && lay !== 'CODES') continue; const h0 = (lay === 'CODES') ? (e.h || 1) : (e.h || txtHeightM || 2); const hh = (lay === 'CODES') ? h0 / 0.7 : h0; const t0 = Math.max(0.01, 0.1 * hh); if (t0 > m) m = t0; } return m; })();
            const _grid = await (async () => { const g = new Map(); for (let k = 0; k < pts.length; k++) { if (((++window.SC__tc) & 511) === 0 && performance.now() - _t5 > SC_TICK) { await SC_yield(); _t5 = performance.now(); } const p = pts[k]; const key = Math.floor(p.e / _cell) + ':' + Math.floor(p.n / _cell); let a = g.get(key); if (!a) { a = []; g.set(key, a); } a.push(k); } return g; })();
            function _near(qx, qy, T, skipFn) {
                let best = null, bd = 1e18; const cand = [];
                const x0 = Math.floor((qx - T) / _cell), x1 = Math.floor((qx + T) / _cell), y0 = Math.floor((qy - T) / _cell), y1 = Math.floor((qy + T) / _cell);
                for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) { const a = _grid.get(gx + ':' + gy); if (a) for (let z = 0; z < a.length; z++) cand.push(a[z]); }
                if (cand.length > 1) cand.sort((a, b) => a - b);
                for (let z = 0; z < cand.length; z++) { const p = pts[cand[z]]; if (skipFn(p)) continue; const d = Math.hypot(qx - p.e, qy - p.n); if (d < bd) { bd = d; best = p; } }
                return { best: best, d: bd };
            }
            for (let _k = 0; _k < nm.length; _k++) { if (((++window.SC__tc) & 511) === 0 && performance.now() - _t5 > SC_TICK) { await SC_yield(); _t5 = performance.now(); } const i = nm[_k];
                const t = entities[i]; const h = t.h || txtHeightM || 2; const T = Math.max(0.01, 0.02 * h);   /* v3083 (Main 05:54): 0.1h was too wide - a label 0.2 m away merged; the app's own export sits exactly on the offset, so 0.02h keeps it and leaves anything further as a normal text */
                const r = _near(t.e - 0.5 * h, t.n - 0.5 * h, T, p => used.has(p));
                if (r.best && r.d < T) { r.best.id = t.text; if (r.best.fromFile) delete r.best.fromFile; used.add(r.best); drop.add(i); }
            }
            { const cu = new Set(); // CODES labels (written by export at +0.5h, -1.2h of the point, height 0.7h) give the point its code back
                for (let i = before; i < entities.length; i++) { if (((++window.SC__tc) & 511) === 0 && performance.now() - _t5 > SC_TICK) { await SC_yield(); _t5 = performance.now(); }
                    const t = entities[i]; if (!(t.type === 'text' && String(t.layer).toUpperCase() === 'CODES') || drop.has(i)) continue; const h = (t.h || 1) / 0.7; const T = Math.max(0.01, 0.02 * h);   /* v3083: same narrowing as the names */ const r = _near(t.e - 0.5 * h, t.n + 1.2 * h, T, p => (cu.has(p) || (p.code != null && String(p.code) !== ''))); if (r.best && r.d < T) { r.best.code = t.text; cu.add(r.best); drop.add(i); } } }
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

// ===== js/dxfexpand.js =====
// v263 (Main 20:03, item 12): DXF import of INSERT (blocks, nested, scale/rotate/mirror/arrays), DIMENSION (its drawing block),
// SPLINE, ELLIPSE, 3DFACE, HATCH (boundary loops) and SOLID. Text-level pre-processor: it rewrites the ENTITIES section into entities the
// existing importer already reads (LINE, POINT, CIRCLE, ARC, LWPOLYLINE, TEXT, MTEXT). parseDXF itself is not touched.
// A DXF with none of these entities is returned unchanged. Anything still unsupported is left for the existing "not imported" report;
// unsupported items found inside blocks are added to that report here.
(function () {
    'use strict';
    const NEW = { INSERT: 1, DIMENSION: 1, SPLINE: 1, ELLIPSE: 1, '3DFACE': 1, HATCH: 1, SOLID: 1 };
    const TAU = Math.PI * 2, DEG = Math.PI / 180;
    const fl = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; };
    const S = v => { v = Number(v); if (!isFinite(v)) v = 0; const t = String(v); return /e/i.test(t) ? v.toFixed(15).replace(/0+$/, '').replace(/\.$/, '') : t; };

    async function readPairs(raw) {
        let _t = performance.now();
        const L = raw.split(/\r?\n/), P = [];
        for (let i = 0; i + 1 < L.length; i += 2) {
            if (((++window.SC__tc) & 511) === 0 && performance.now() - _t > SC_TICK) { await SC_yield(); _t = performance.now(); } const c = parseInt(L[i].trim(), 10); if (!isNaN(c)) P.push([c, (c === 1 || c === 3) ? String(L[i + 1] || '').replace(/[\r\n]+$/, '') : (L[i + 1] || '').trim()]); }
        return P;
    }
    async function records(P, a, b) {
        const R = []; let i = a; let _t = performance.now();
        const one = () => { const s = i; i++; while (i < b && P[i][0] !== 0) i++; return { t: P[s][1], p: P.slice(s, i) }; };
        while (i < b) {
            if (((++window.SC__tc) & 511) === 0 && performance.now() - _t > SC_TICK) { await SC_yield(); _t = performance.now(); }
            if (P[i][0] !== 0) { i++; continue; }
            const r = one(); r.all = r.p.slice(); r.kids = [];
            if (r.t === 'POLYLINE' || (r.t === 'INSERT' && r.p.some(q => q[0] === 66 && fl(q[1]) === 1))) {
                while (i < b && P[i][0] === 0 && (P[i][1] === 'VERTEX' || P[i][1] === 'ATTRIB')) { const k = one(); r.kids.push(k); r.all = r.all.concat(k.p); }
                if (i < b && P[i][0] === 0 && P[i][1] === 'SEQEND') { const k = one(); r.all = r.all.concat(k.p); }
            }
            R.push(r);
        }
        return R;
    }
    const g1 = (r, c, d) => { for (const q of r.p) if (q[0] === c) return q[1]; return d; };
    const gn = (r, c, d) => { const v = g1(r, c); return v === undefined ? d : fl(v); };

    const I = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, zs: 1, z0: 0 });
    const mul = (P, C) => ({ a: P.a * C.a + P.b * C.c, b: P.a * C.b + P.b * C.d, c: P.c * C.a + P.d * C.c, d: P.c * C.b + P.d * C.d, e: P.a * C.e + P.b * C.f + P.e, f: P.c * C.e + P.d * C.f + P.f, zs: P.zs * C.zs, z0: P.zs * C.z0 + P.z0 });
    const ap = (M, p) => ({ x: M.a * p.x + M.b * p.y + M.e, y: M.c * p.x + M.d * p.y + M.f, z: M.zs * (p.z || 0) + M.z0 });
    const det = M => M.a * M.d - M.b * M.c;
    const uniform = M => { const u = Math.hypot(M.a, M.c), v = Math.hypot(M.b, M.d); return Math.abs(u - v) <= 1e-9 * Math.max(u, v, 1) && Math.abs(M.a * M.b + M.c * M.d) <= 1e-9 * Math.max(u * v, 1); };
    const scaleOf = M => Math.hypot(M.a, M.c);
    const flipped = r => gn(r, 230, 1) < 0;

    function bulgeSamples(p1, p2, b) {
        if (!b || Math.abs(b) < 1e-12) return [];
        const dx = p2.x - p1.x, dy = p2.y - p1.y, c = Math.hypot(dx, dy); if (c < 1e-12) return [];
        const th = 4 * Math.atan(b), mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
        const k = (c / 2) * (1 - b * b) / (2 * b), cx = mx + (-dy / c) * k, cy = my + (dx / c) * k, r = Math.hypot(p1.x - cx, p1.y - cy), a0 = Math.atan2(p1.y - cy, p1.x - cx);
        const n = Math.max(2, Math.ceil(Math.abs(th) / (5 * DEG))), out = [];
        for (let i = 1; i < n; i++) { const a = a0 + th * i / n; out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), z: (p1.z || 0) + ((p2.z || 0) - (p1.z || 0)) * i / n }); }
        return out;
    }
    function nurbs(ctrl, knots, deg, wts) {
        const n = ctrl.length - 1; let U = knots;
        if (!U || U.length !== n + deg + 2) { U = []; for (let i = 0; i <= n + deg + 1; i++) U.push(i < deg + 1 ? 0 : (i > n ? n - deg + 1 : i - deg)); }
        const t0 = U[deg], t1 = U[n + 1]; if (!(t1 > t0)) return ctrl.slice();
        const W = ctrl.map((_, i) => (wts && wts.length === ctrl.length && wts[i] > 0) ? wts[i] : 1);
        const N = Math.min(6000, Math.max(24, ctrl.length * 16)), out = [];
        for (let s = 0; s <= N; s++) {
            const t = Math.min(t1, t0 + (t1 - t0) * s / N); let k = deg; while (k < n && t >= U[k + 1]) k++;
            const d = []; for (let j = 0; j <= deg; j++) { const q = ctrl[j + k - deg], w = W[j + k - deg]; d.push([q.x * w, q.y * w, (q.z || 0) * w, w]); }
            for (let r = 1; r <= deg; r++) for (let j = deg; j >= r; j--) {
                const den = U[j + 1 + k - r] - U[j + k - deg]; const al = den === 0 ? 0 : (t - U[j + k - deg]) / den;
                for (let m = 0; m < 4; m++) d[j][m] = (1 - al) * d[j - 1][m] + al * d[j][m];
            }
            const w = d[deg][3] || 1; out.push({ x: d[deg][0] / w, y: d[deg][1] / w, z: d[deg][2] / w });
        }
        return out;
    }
    const colText = (r, ins) => {
        let c = g1(r, 420); if (c !== undefined) return '420\n' + c + '\n';
        c = g1(r, 62); if (c === undefined) return (ins && ins.col) || '';
        const k = parseInt(c, 10); if (k === 256) return ''; if (k === 0) return (ins && ins.col) || ''; return '62\n' + k + '\n';
    };

    async function expand(raw) {
        /* v3085: a cheap scan first - a file with none of the block/curve tags has nothing to expand, and the old code
           still parsed the whole 21 MB file to find that out. */
        try { if (!/^(?:INSERT|DIMENSION|SPLINE|ELLIPSE|3DFACE|HATCH|SOLID)\s*$/m.test(raw)) return null; } catch (_) {}
        let _t = performance.now();
        const P = await readPairs(raw), notes = { unsup: {}, conv: {}, err: [] };
        let eS = -1, eE = -1, bS = -1, bE = -1;
        for (let i = 0; i + 1 < P.length; i++) {
            if (P[i][0] === 0 && P[i][1] === 'SECTION' && P[i + 1][0] === 2) {
                const nm = P[i + 1][1]; let j = i + 2; while (j < P.length && !(P[j][0] === 0 && P[j][1] === 'ENDSEC')) j++;
                if (nm === 'ENTITIES' && eS < 0) { eS = i + 2; eE = j; } else if (nm === 'BLOCKS' && bS < 0) { bS = i + 2; bE = j; }
            }
        }
        if (eS < 0) return null;
        const top = await records(P, eS, eE);
        if (!top.some(r => NEW[r.t])) return null;
        const blocks = {};
        if (bS >= 0) {
            let cur = null;
            (await records(P, bS, bE)).forEach(r => {
                if (r.t === 'BLOCK') { cur = { name: g1(r, 2, ''), base: { x: gn(r, 10, 0), y: gn(r, 20, 0), z: gn(r, 30, 0) }, ents: [] }; blocks[cur.name.toUpperCase()] = cur; }
                else if (r.t === 'ENDBLK') cur = null;
                else if (cur) cur.ents.push(r);
            });
        }
        const out = [], pending = []; let capBuf = null; let entIdx = 0; const add = s => { if (capBuf) capBuf.push(s); else { out.push(s); entIdx++; } }; const cnt = (m, k) => { m[k] = (m[k] || 0) + 1; };
        const hd = lay => '8\n' + lay + '\n';
        const eLine = (a, b, lay, col) => add('0\nLINE\n' + hd(lay) + col + '10\n' + S(a.x) + '\n20\n' + S(a.y) + '\n30\n' + S(a.z || 0) + '\n11\n' + S(b.x) + '\n21\n' + S(b.y) + '\n31\n' + S(b.z || 0) + '\n');
        const ePoint = (a, lay, col, code) => add('0\nPOINT\n' + hd(lay) + col + '10\n' + S(a.x) + '\n20\n' + S(a.y) + '\n30\n' + S(a.z || 0) + '\n' + (code ? '1\n' + String(code).replace(/[\r\n]+/g, ' ') + '\n' : ''));
        const eCircle = (c, r, lay, col) => add('0\nCIRCLE\n' + hd(lay) + col + '10\n' + S(c.x) + '\n20\n' + S(c.y) + '\n30\n' + S(c.z || 0) + '\n40\n' + S(r) + '\n');
        const eArc = (c, r, a0, a1, lay, col) => add('0\nARC\n' + hd(lay) + col + '10\n' + S(c.x) + '\n20\n' + S(c.y) + '\n30\n' + S(c.z || 0) + '\n40\n' + S(r) + '\n50\n' + S(a0) + '\n51\n' + S(a1) + '\n');
        const ePlKey = (pts, lay, closed) => lay + '|' + (closed ? 1 : 0) + '|' + pts.length + '|' + pts.map(p => S(p.x) + ',' + S(p.y)).join(';');
        let lastPlKey = '';
        let lastPlBox = '';
        const fillGroups = []; let fillBroken = 0; const plBoxes = new Set(); const plKeys = new Set(); const plBoxN = new Map(); const plKeyN = new Map(); const fillBoxes = []; let fillsDup = 0;
        let lastBoxNum = null;
        const boxNum = (pts, lay) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of pts) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; } return { lay: lay, x0: x0, y0: y0, x1: x1, y1: y1 }; };
        const nearBox = (a, b) => { if (!a || !b || a.lay !== b.lay) return false; const d = Math.max(a.x1 - a.x0, a.y1 - a.y0, 1); const t = Math.max(0.01, 0.001 * d); return Math.abs(a.x0 - b.x0) <= t && Math.abs(a.x1 - b.x1) <= t && Math.abs(a.y0 - b.y0) <= t && Math.abs(a.y1 - b.y1) <= t; };
        const ptKey = (pts, lay, closed) => lay + '|' + (closed ? 1 : 0) + '|' + pts.map(p => (Math.round(p.x * 1e4) / 1e4) + ',' + (Math.round(p.y * 1e4) / 1e4)).join(';');
        const boxKey = (pts, lay, closed) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of pts) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; } const r = v => Math.round(v * 1e3) / 1e3; return lay + '|' + (closed ? 1 : 0) + '|' + r(x0) + ',' + r(y0) + ',' + r(x1) + ',' + r(y1); };
        const ePl = (pts, closed, lay, col, bul) => {
            if (pts.length < 2) return;
            lastPlKey = ePlKey(pts, lay, closed); lastPlBox = boxKey(pts, lay, closed); plBoxes.add(lastPlBox); plKeys.add(ptKey(pts, lay, closed));
            /* v3058: counts, not just presence - a captured HATCH boundary indexes itself, so a match needs a SECOND polyline with the same key */
            plBoxN.set(lastPlBox, (plBoxN.get(lastPlBox) || 0) + 1); { const _pk = ptKey(pts, lay, closed); plKeyN.set(_pk, (plKeyN.get(_pk) || 0) + 1); }
            let s = '0\nLWPOLYLINE\n' + hd(lay) + col + '90\n' + pts.length + '\n70\n' + (closed ? 1 : 0) + '\n';
            pts.forEach((p, i) => { s += '10\n' + S(p.x) + '\n20\n' + S(p.y) + '\n30\n' + S(p.z || 0) + '\n'; if (bul && bul[i]) s += '42\n' + S(bul[i]) + '\n'; });
            add(s);
        };
        function emitPoly(vs, closed, M, lay, col) {
            if (uniform(M)) {
                const f = det(M) < 0 ? -1 : 1, pts = vs.map(v => ap(M, v)), bl = vs.map(v => (v.b || 0) * f);
                if (!closed) bl[bl.length - 1] = 0;
                ePl(pts, closed, lay, col, bl);
            } else {
                const pts = [], n = vs.length;
                for (let i = 0; i < n; i++) { const a = vs[i], b = vs[(i + 1) % n]; pts.push(ap(M, a)); if ((closed || i < n - 1) && a.b) bulgeSamples(a, b, a.b).forEach(q => pts.push(ap(M, q))); }
                ePl(pts, closed, lay, col);
            }
        }
        const emitSampled = (pts, closed, M, lay, col) => ePl(pts.map(p => ap(M, p)), closed, lay, col);

        function leaf(r, M, ins, depth) {
            const lay0 = g1(r, 8, '0') || '0', lay = (lay0 === '0' && ins && ins.layer) ? ins.layer : lay0, col = colText(r, ins), fx = flipped(r) ? -1 : 1;
            const pt = (c1, c2, c3) => ({ x: fx * gn(r, c1, 0), y: gn(r, c2, 0), z: gn(r, c3, 0) });
            switch (r.t) {
                case 'LINE': eLine(ap(M, pt(10, 20, 30)), ap(M, pt(11, 21, 31)), lay, col); break;
                case 'POINT': if ((ins || depth > 0) && String(lay).toUpperCase() === 'DEFPOINTS') break; /* DIMENSION definition points inside a block are not survey points */ { const pp = ap(M, pt(10, 20, 30)); if (ins && ins.ae != null) pp.z = ins.ae; /* v279+: ATTRIB ELEV of the block insert is the point's elevation, ATTRIB CODE its code */ ePoint(pp, lay, col, ins && ins.ac); } break;
                case 'CIRCLE': {
                    const c = pt(10, 20, 30), rad = gn(r, 40, 0);
                    if (uniform(M)) eCircle(ap(M, c), rad * scaleOf(M), lay, col);
                    else { const pts = []; for (let i = 0; i < 72; i++) pts.push({ x: c.x + rad * Math.cos(TAU * i / 72), y: c.y + rad * Math.sin(TAU * i / 72), z: c.z }); emitSampled(pts, true, M, lay, col); }
                    break;
                }
                case 'ARC': {
                    const c = pt(10, 20, 30), rad = gn(r, 40, 0); let a0 = gn(r, 50, 0) * DEG, a1 = gn(r, 51, 360) * DEG;
                    if (fx < 0) { const t = Math.PI - a1; a1 = Math.PI - a0; a0 = t; }
                    while (a1 <= a0) a1 += TAU;
                    if (uniform(M)) {
                        const C = ap(M, c), s0 = ap(M, { x: c.x + rad * Math.cos(a0), y: c.y + rad * Math.sin(a0), z: c.z }), s1 = ap(M, { x: c.x + rad * Math.cos(a1), y: c.y + rad * Math.sin(a1), z: c.z });
                        let b0 = Math.atan2(s0.y - C.y, s0.x - C.x), b1 = Math.atan2(s1.y - C.y, s1.x - C.x); if (det(M) < 0) { const t = b0; b0 = b1; b1 = t; }
                        const dg = a => ((a / DEG) % 360 + 360) % 360; eArc(C, rad * scaleOf(M), dg(b0), dg(b1), lay, col);
                    } else {
                        const n = Math.max(4, Math.ceil((a1 - a0) / (5 * DEG))), pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push({ x: c.x + rad * Math.cos(a), y: c.y + rad * Math.sin(a), z: c.z }); } emitSampled(pts, false, M, lay, col);
                    }
                    break;
                }
                case 'LWPOLYLINE': {
                    const vs = []; r.p.forEach(q => { if (q[0] === 10) vs.push({ x: fx * fl(q[1]), y: 0, z: 0, b: 0 }); else if (q[0] === 20 && vs.length) vs[vs.length - 1].y = fl(q[1]); else if (q[0] === 30 && vs.length) vs[vs.length - 1].z = fl(q[1]); else if (q[0] === 42 && vs.length) vs[vs.length - 1].b = fx * fl(q[1]); });
                    const el = gn(r, 38, 0); if (el) vs.forEach(v => { if (!v.z) v.z = el; });
                    if (vs.length >= 2) emitPoly(vs, (gn(r, 70, 0) & 1) === 1, M, lay, col); break;
                }
                case 'POLYLINE': {
                    const fg = gn(r, 70, 0); if (fg & (16 | 64)) { cnt(notes.unsup, 'POLYLINE (mesh)'); break; }
                    const vs = r.kids.filter(k => k.t === 'VERTEX' && !(gn(k, 70, 0) & 16)).map(k => ({ x: gn(k, 10, 0), y: gn(k, 20, 0), z: gn(k, 30, 0), b: gn(k, 42, 0) }));
                    if (vs.length >= 2) emitPoly(vs, (fg & 1) === 1, M, lay, col); break;
                }
                case 'TEXT': case 'MTEXT': case 'ATTRIB': {
                    if (r.t === 'ATTRIB' && (gn(r, 70, 0) & 1)) break;
                    const isM = r.t === 'MTEXT', p = ap(M, pt(10, 20, 30)), sc = scaleOf(M);
                    let rot = gn(r, 50, 0); if (isM && g1(r, 11) !== undefined) rot = Math.atan2(gn(r, 21, 0), gn(r, 11, 1)) / DEG;
                    rot += Math.atan2(M.c, M.a) / DEG;
                    let s = '0\n' + (isM ? 'MTEXT' : 'TEXT') + '\n' + hd(lay) + col + '10\n' + S(p.x) + '\n20\n' + S(p.y) + '\n30\n' + S(p.z) + '\n40\n' + S(gn(r, 40, 1) * sc) + '\n50\n' + S(rot) + '\n';
                    r.p.forEach(q => { const c = q[0]; if ([0, 8, 10, 20, 30, 11, 21, 31, 40, 50, 62, 420, 100, 330, 5, 210, 220, 230, 67].indexOf(c) >= 0) return; s += c + '\n' + q[1] + '\n'; });
                    if (!isM && g1(r, 11) !== undefined) { const a = ap(M, { x: fx * gn(r, 11, 0), y: gn(r, 21, 0), z: gn(r, 31, 0) }); s += '11\n' + S(a.x) + '\n21\n' + S(a.y) + '\n31\n' + S(a.z) + '\n'; }
                    add(s); break;
                }
                case 'SOLID': {
                    const c = [0, 1, 2, 3].map(i => pt(10 + i, 20 + i, 30 + i)), tri = Math.abs(c[2].x - c[3].x) + Math.abs(c[2].y - c[3].y) < 1e-12;
                    ePl((tri ? [c[0], c[1], c[2]] : [c[0], c[1], c[3], c[2]]).map(v => ap(M, v)), true, lay, col); cnt(notes.conv, 'SOLID (outline, fill not kept)'); break;
                }
                case '3DFACE': {
                    const c = [0, 1, 2, 3].map(i => pt(10 + i, 20 + i, 30 + i)), vis = gn(r, 70, 0);
                    const same = (a, b) => SC_tol.below(Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)), SC_tol.M.POINT);
                    const tri = same(c[2], c[3]);
                    const src = (tri ? [c[0], c[1], c[2]] : [c[0], c[1], c[2], c[3]]).map(v => ap(M, v));
                    const pts = []; for (let i = 0; i < src.length; i++) { if (pts.length && same(pts[pts.length - 1], src[i])) continue; pts.push(src[i]); }
                    while (pts.length > 1 && same(pts[0], pts[pts.length - 1])) pts.pop(); // v263c: no zero-length edge from coincident corners
                    if (pts.length < 2) { cnt(notes.unsup, '3DFACE (all corners the same)'); break; }
                    const n = pts.length;
                    for (let i = 0; i < n; i++) if (!(vis & (1 << i))) eLine(pts[i], pts[(i + 1) % n], lay, col);
                    cnt(notes.conv, '3DFACE (edges, no surface)'); break;
                }
                case 'ELLIPSE': {
                    const c = pt(10, 20, 30), m = pt(11, 21, 31), ratio = gn(r, 40, 1); let t0 = gn(r, 41, 0), t1 = gn(r, 42, TAU);
                    if (Math.hypot(m.x, m.y, m.z) < 1e-12) { cnt(notes.unsup, 'ELLIPSE (no axis)'); break; }
                    const full = SC_tol.below(Math.abs(t1 - t0 - TAU), SC_tol.M.ANG) || SC_tol.below(Math.abs(t1 - t0), SC_tol.M.TINY); if (t1 <= t0) t1 += TAU;
                    const px = -m.y * ratio * fx, py = m.x * ratio * fx;
                    const n = Math.max(24, Math.ceil((t1 - t0) / (4 * DEG))), pts = [];
                    for (let i = 0; i <= (full ? n - 1 : n); i++) { const t = t0 + (t1 - t0) * i / n; pts.push({ x: c.x + Math.cos(t) * m.x + Math.sin(t) * px, y: c.y + Math.cos(t) * m.y + Math.sin(t) * py, z: c.z + Math.cos(t) * m.z }); }
                    emitSampled(pts, full, M, lay, col); cnt(notes.conv, 'ELLIPSE (as polyline)'); break;
                }
                case 'SPLINE': {
                    const ctrl = [], fit = [], wts = [], kn = []; let cc = null, ff = null;
                    r.p.forEach(q => {
                        const c = q[0], v = fl(q[1]);
                        if (c === 10) { cc = { x: fx * v, y: 0, z: 0 }; ctrl.push(cc); } else if (c === 20 && cc) cc.y = v; else if (c === 30 && cc) cc.z = v;
                        else if (c === 11) { ff = { x: fx * v, y: 0, z: 0 }; fit.push(ff); } else if (c === 21 && ff) ff.y = v; else if (c === 31 && ff) ff.z = v;
                        else if (c === 40) kn.push(v); else if (c === 41) wts.push(v);
                    });
                    const deg = gn(r, 71, 3), fg = gn(r, 70, 0); let pts;
                    if (ctrl.length > deg && deg >= 1) pts = nurbs(ctrl, kn, deg, wts); else if (fit.length >= 2) pts = fit; else { cnt(notes.unsup, 'SPLINE (no points)'); break; }
                    const closed = (fg & 1) === 1 && SC_tol.above(Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y), SC_tol.M.POINT);
                    emitSampled(pts, closed, M, lay, col); cnt(notes.conv, 'SPLINE (as polyline)'); break;
                }
                case 'HATCH': {
                    const z = gn(r, 30, 0), q = r.p; let i = 0, nl = 0, refused = 0;
                    while (i < q.length && q[i][0] !== 91) i++;
                    const nPaths = i < q.length ? parseInt(q[i][1], 10) : 0; i++; const grp = []; let built = 0;
                    for (let pI = 0; pI < nPaths && i < q.length; pI++) {
                        while (i < q.length && q[i][0] !== 92) i++; if (i >= q.length) break;
                        const typ = parseInt(q[i][1], 10); i++; const pts = []; let closed = true;
                        const _polyData = i < q.length && (q[i][0] === 72 || q[i][0] === 73);
                        if ((typ & 2) && !_polyData) { refused++; cnt(notes.unsup, 'HATCH (polyline flag but edge data)'); continue; } // v263c: a file that contradicts itself is refused, never drawn as a 0,0 boundary
                        if (_polyData) {
                            let hb = 0; const vs = [];
                            while (i < q.length && q[i][0] !== 93) { if (q[i][0] === 72) hb = parseInt(q[i][1], 10); if (q[i][0] === 73) closed = parseInt(q[i][1], 10) !== 0; i++; }
                            const nv = i < q.length ? parseInt(q[i][1], 10) : 0; i++;
                            for (let k = 0; k < nv && i < q.length; k++) { const v = { x: 0, y: 0, z, b: 0 }; if (q[i][0] === 10) { v.x = fx * fl(q[i][1]); i++; } if (i < q.length && q[i][0] === 20) { v.y = fl(q[i][1]); i++; } if (hb && i < q.length && q[i][0] === 42) { v.b = fx * fl(q[i][1]); i++; } vs.push(v); }
                            if (vs.length >= 2) { const qq = vs.map(v => ap(M, v)); const bx = boxKey(qq, lay, true); const at = out.length; capBuf = []; emitPoly(vs, closed, M, lay, col); const _t = capBuf; capBuf = null; if (_t.length) { pending.push({ at: at, bx: bx, key: ptKey(qq, lay, true), ord: entIdx, txt: _t }); grp.push({ lay: lay, bx: bx, pts: qq.map(v => [v.x, v.y]), typ: typ }); built++; } nl++; }
                        } else {
                            while (i < q.length && q[i][0] !== 93) i++; const ne = i < q.length ? parseInt(q[i][1], 10) : 0; i++;
                            for (let k = 0; k < ne && i < q.length; k++) {
                                while (i < q.length && q[i][0] !== 72) i++; if (i >= q.length) break; const et = parseInt(q[i][1], 10); i++;
                                const E = {}; while (i < q.length && q[i][0] !== 72 && q[i][0] !== 97 && q[i][0] !== 92 && q[i][0] !== 75) { const c = q[i][0]; (E[c] = E[c] || []).push(fl(q[i][1])); i++; }
                                const X = c => fx * (E[c] ? E[c][0] : 0), Y = c => (E[c] ? E[c][0] : 0);
                                if (et === 1) { if (!pts.length) pts.push({ x: X(10), y: Y(20), z }); pts.push({ x: X(11), y: Y(21), z }); }
                                else if (et === 2) {
                                    const r2 = E[40] ? E[40][0] : 0; let ccw = E[73] ? E[73][0] !== 0 : true, a0 = (E[50] ? E[50][0] : 0) * DEG, a1 = (E[51] ? E[51][0] : 360) * DEG;
                                    if (fx < 0) { const t = Math.PI - a1; a1 = Math.PI - a0; a0 = t; ccw = !ccw; }
                                    if (ccw) { while (a1 <= a0) a1 += TAU; } else { while (a1 >= a0) a1 -= TAU; }
                                    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (5 * DEG))); for (let s = (pts.length ? 1 : 0); s <= n; s++) { const a = a0 + (a1 - a0) * s / n; pts.push({ x: X(10) + r2 * Math.cos(a), y: Y(20) + r2 * Math.sin(a), z }); }
                                } else if (et === 3) {
                                    const mx = X(11), my = Y(21), ra = E[40] ? E[40][0] : 1; let ccw = E[73] ? E[73][0] !== 0 : true, t0 = (E[50] ? E[50][0] : 0) * DEG, t1 = (E[51] ? E[51][0] : 360) * DEG;
                                    if (ccw) { while (t1 <= t0) t1 += TAU; } else { while (t1 >= t0) t1 -= TAU; }
                                    const n = Math.max(8, Math.ceil(Math.abs(t1 - t0) / (4 * DEG))); for (let s = (pts.length ? 1 : 0); s <= n; s++) { const t = t0 + (t1 - t0) * s / n; pts.push({ x: X(10) + Math.cos(t) * mx - Math.sin(t) * my * ra * fx, y: Y(20) + Math.cos(t) * my + Math.sin(t) * mx * ra * fx, z }); }
                                } else if (et === 4) {
                                    const xs = E[10] || [], ys = E[20] || [], ctrl = xs.map((v, j) => ({ x: fx * v, y: ys[j] || 0, z })), deg = E[94] ? E[94][0] : 3;
                                    (ctrl.length > deg ? nurbs(ctrl, E[40] || [], deg, null) : ctrl).forEach(p => pts.push(p));
                                }
                            }
                            while (pts.length > 2 && SC_tol.below(Math.abs(pts[0].x - pts[pts.length - 1].x), SC_tol.M.POINT) && SC_tol.below(Math.abs(pts[0].y - pts[pts.length - 1].y), SC_tol.M.POINT)) pts.pop(); // v263c: no duplicate closing vertex
                            if (pts.length >= 2) { const qq = pts.map(p => ap(M, p)); const bx = boxKey(qq, lay, true); const at = out.length; capBuf = []; emitSampled(pts, true, M, lay, col); const _t = capBuf; capBuf = null; if (_t.length) { pending.push({ at: at, bx: bx, key: ptKey(qq, lay, true), ord: entIdx, txt: _t }); grp.push({ lay: lay, bx: bx, pts: qq.map(v => [v.x, v.y]), typ: typ }); built++; } nl++; }
                        }
                    }
                    try { window.SC_dxfFillBoxes = fillBoxes; if (nPaths && built === nPaths && grp.length === nPaths) fillGroups.push(grp); else if (nPaths) fillBroken++; } catch (_) {}
                    if (nl) cnt(notes.conv, 'HATCH (boundary only, no fill)'); else if (!refused) cnt(notes.unsup, 'HATCH (no boundary)');
                    break;
                }
                case 'INSERT': doInsert(r, M, ins, depth); break;
                case 'DIMENSION': {
                    const B = blocks[(g1(r, 2, '') || '').toUpperCase()];
                    if (!B) { cnt(notes.unsup, 'DIMENSION (no drawing block in file)'); break; }
                    if (depth > 16) { cnt(notes.unsup, 'DIMENSION (nested too deep)'); break; }
                    const ins2 = { layer: lay, col: col };
                    B.ents.forEach(e => leaf(e, M, ins2, depth + 1)); cnt(notes.conv, 'DIMENSION (drawn from its block)'); break;
                }
                case 'ATTDEF': case 'VIEWPORT': break;
                default: cnt(notes.unsup, r.t + ' (inside a block)');
            }
        }
        function doInsert(r, M, ins, depth) {
            const B = blocks[(g1(r, 2, '') || '').toUpperCase()];
            if (!B) { cnt(notes.unsup, 'INSERT (block "' + g1(r, 2, '') + '" not in file)'); return; }
            if (depth > 16) { cnt(notes.unsup, 'INSERT (blocks nested too deep or circular)'); return; }
            const lay0 = g1(r, 8, '0') || '0', lay = (lay0 === '0' && ins && ins.layer) ? ins.layer : lay0, col = colText(r, ins), fx = flipped(r) ? -1 : 1;
            const sx = gn(r, 41, 1), sy = gn(r, 42, 1), sz = gn(r, 43, 1), rot = gn(r, 50, 0) * DEG;
            const ip = { x: fx * gn(r, 10, 0), y: gn(r, 20, 0), z: gn(r, 30, 0) };
            const nc = Math.max(1, gn(r, 70, 1)), nr = Math.max(1, gn(r, 71, 1)), dc = gn(r, 44, 0), dr = gn(r, 45, 0);
            const cs = Math.cos(rot), sn = Math.sin(rot), ins2 = { layer: lay, col: col };
            // survey point block: when the block holds a POINT, the insert's ATTRIB tagged CODE becomes the point code and ELEV / ELEVATION the point's Z (no loose texts for them)
            const usedAtt = new Set();
            if (B.ents.some(e => e.t === 'POINT')) r.kids.forEach(k => { if (k.t !== 'ATTRIB') return; const tg = String(g1(k, 2, '')).trim().toUpperCase(), vv = String(g1(k, 1, '')).trim(); if (tg === 'CODE' && vv !== '') { ins2.ac = vv; usedAtt.add(k); } else if ((tg === 'ELEV' || tg === 'ELEVATION') && vv !== '' && isFinite(+vv)) { ins2.ae = +vv; usedAtt.add(k); } });
            if (nc * nr > 100000) { cnt(notes.unsup, 'INSERT array (over 100000 copies)'); return; }
            for (let ri = 0; ri < nr; ri++) for (let ci = 0; ci < nc; ci++) {
                const ox = ci * dc, oy = ri * dr, tx = ip.x + cs * ox - sn * oy, ty = ip.y + sn * ox + cs * oy;
                const loc = { a: cs * sx, b: -sn * sy, c: sn * sx, d: cs * sy, e: 0, f: 0, zs: sz, z0: 0 };
                loc.e = tx - (loc.a * B.base.x + loc.b * B.base.y); loc.f = ty - (loc.c * B.base.x + loc.d * B.base.y); loc.z0 = ip.z - sz * B.base.z;
                const MM = mul(M, loc);
                B.ents.forEach(e => leaf(e, MM, ins2, depth + 1));
                r.kids.forEach(k => { if (k.t === 'ATTRIB' && !usedAtt.has(k)) leaf(k, M, ins2, depth + 1); });
            }
            cnt(notes.conv, 'INSERT (block expanded)');
        }

        for (let _ti = 0; _ti < top.length; _ti++) {
            if (((++window.SC__tc) & 511) === 0 && performance.now() - _t > SC_TICK) { await SC_yield(); _t = performance.now(); }
            const r = top[_ti];
            if (NEW[r.t]) { try { leaf(r, I(), null, 0); } catch (e) { notes.err.push(r.t); } }
            else add(r.all.map(q => q[0] + '\n' + q[1] + '\n').join(''));
        }
        const w = a => a.map(q => q[0] + '\n' + q[1] + '\n').join('');
        let _ins = 0;
        /* v3058: a HATCH boundary is always written, then the wrapper dedupes it against the FINAL entity list (plain polylines never pass through this expander) */
        for (let _i = pending.length - 1; _i >= 0; _i--) { const _p = pending[_i]; fillBoxes.push(_p.bx); _ins++; }
        let _FB = fillBoxes, _FO = [];
        try { const _srt = pending.slice().sort((a, b) => a.at - b.at); _FB = _srt.map(_p => _p.bx); _FO = _srt.map((_p, _k) => _p.at + _k);
              window.SC_dxfFillBoxes = _FB; window.SC_dxfFillKeys = _srt.map(_p => _p.key); window.SC_dxfFillOrds = _FO; window.SC_dxfFillGroups = fillGroups; window.SC_dxfFillBroken = fillBroken; } catch (_) {}
        /* v3085 (Main 06:59): the file text is assembled in slices with a yield between them, never by growing one string. */
        const _parts = [w(P.slice(0, eS))];
        const _CH = 2000;
        for (let _i2 = 0; _i2 < out.length; _i2 += _CH) {
            _parts.push(out.slice(_i2, _i2 + _CH).join(''));
            if (((++window.SC__tc) & 511) === 0 && performance.now() - _t > SC_TICK) { await SC_yield(); _t = performance.now(); }
        }
        _parts.push(w(P.slice(eE)));
        return { raw: _parts.join(''), notes: notes, fillBoxes: _FB, fillKeys: pending.map(_p => _p.key) };
    }
    window.SC_dxfExpand = expand;

    const inner = window.parseDXF;
    if (typeof inner !== 'function') return;
    window.parseDXF = async function (raw) {
        let ex = null;
        try { ex = (typeof raw === 'string') ? await expand(raw) : null; } catch (e) { ex = null; try { if (window.SC_toast) window.SC_toast('DXF: block/spline/hatch expansion failed, those items were not imported (' + (e && e.message) + ')'); } catch (_) { } }
        const r = await inner.call(this, ex ? ex.raw : raw);
        if (ex) {
            try {
                const list = Object.keys(ex.notes.unsup).map(k => k + ' x' + ex.notes.unsup[k]).concat(ex.notes.err.map(k => k + ' (failed)'));
                if (list.length) {
                    window.SC_lastDxfSkipped = (window.SC_lastDxfSkipped || []).concat(list);
                    if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText += ' | NOT IMPORTED: ' + list.join(', ');
                }
                const cv = Object.keys(ex.notes.conv); window.SC_lastDxfConverted = cv.map(k => k + ' x' + ex.notes.conv[k]);
                if (((window.SC_lastDxfSkipped || []).length || cv.length) && window.SC_toast) window.SC_toast('DXF' + ((window.SC_lastDxfSkipped || []).length ? ': not imported: ' + window.SC_lastDxfSkipped.join(', ') : '') + (cv.length ? '\nConverted: ' + window.SC_lastDxfConverted.join(', ') : '') + ((window.SC_lang && window.SC_lang() === 'ar' && window.SC_arParts) ? '\n' + ((window.SC_lastDxfSkipped || []).length ? 'غير مستورد: ' + window.SC_arParts(window.SC_lastDxfSkipped.join(', ')) : '') + (cv.length ? ((window.SC_lastDxfSkipped || []).length ? ' | ' : '') + 'تم التحويل: ' + window.SC_arParts(window.SC_lastDxfConverted.join(', ')) : '') : ''), 9000);
                if (cv.length && typeof cmdPrompt !== 'undefined') cmdPrompt.innerText += ' | CONVERTED: ' + window.SC_lastDxfConverted.join(', ');
            } catch (_) { }
        }
        return r;
    };
})();

// v274 (Main 15:02): ONE rule - everything inside the app is metres. A DXF that declares $INSUNITS is converted to metres on import
// (same idea as LandXML Imperial): inch, foot, mile, mm, cm, m, km, yard, dm, US survey foot. Unknown or absent unit: unchanged.
(function () {
    const UF = { 1: [0.0254, 'inches'], 2: [0.3048, 'feet'], 3: [1609.344, 'miles'], 4: [0.001, 'millimetres'], 5: [0.01, 'centimetres'], 6: [1, 'metres'], 7: [1000, 'kilometres'], 10: [0.9144, 'yards'], 14: [0.1, 'decimetres'], 21: [1200 / 3937, 'US survey feet'] };
    window.SC_unitFactors = UF;
    const KEYS = { e: 1, n: 1, z: 1, radius: 1, h: 1 };
    function sc(o, f) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(x => sc(x, f)); return; } Object.keys(o).forEach(k => { const v = o[k]; if (KEYS[k] && typeof v === 'number') o[k] = v * f; else if ((k === 'p1' || k === 'p2' || k === 'center' || k === 'pts') && v && typeof v === 'object') sc(v, f); }); }
    window.SC_scaleEntitiesToMetres = function (list, f) { list.forEach(e => sc(e, f)); };
    const inner = window.parseDXF; if (typeof inner !== 'function') return;
    window.parseDXF = async function (raw) {
        let code = null; try { if (typeof raw === 'string') { const m = /\$INSUNITS\s*[\r\n]+\s*70\s*[\r\n]+\s*(-?\d+)/.exec(raw); if (m) code = parseInt(m[1], 10); } } catch (_) { }
        const before = entities.length;
        const r = await inner.apply(this, arguments);
        try {
            const u = code != null ? UF[code] : null;
            if (u) {
                const f = u[0];
                if (f !== 1) {
                    window.SC_scaleEntitiesToMetres(entities.slice(before), f);
                    const fs = String(+f.toPrecision(10));
                    try { if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText += ' | UNITS: ' + u[1] + ' converted to metres (x' + fs + ')'; } catch (_) { }
                    setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file was in {unit}. It was converted to metres (every number multiplied by {f}). Nothing else changed.', { unit: u[1], f: fs }), 9000); } catch (_) { } }, 1500);
                    try { if (typeof render === 'function') { zoomExtents(); render(); } } catch (_) { }
                }
            }
        } catch (e) { console.warn('units', e); }
        return r;
    };
})();

// ===== js/shell.js =====
// SurveyCAD Pro v31 SHELL (additive): top app bar (File inside it), right bar, Commands toggle kept.
(function () {
    const css = document.createElement('style');
    css.textContent = `
#scAppBar{display:flex;gap:4px;padding:4px 6px;background:#010409;border-bottom:1px solid #30363d}
#scAppBar button{flex:1;min-height:44px;background:#21262d;border:1px solid #30363d;color:#e6edf3;border-radius:6px;font-size:10px;font-weight:bold;line-height:1.25;padding:2px}
#scAppBar button.on{background:#1f6feb;border-color:#58a6ff}
#scAppBar button b{display:block;font-size:15px;font-weight:normal}
.sc-shell .sys-btn.sc-hide{display:none}
.sc-shell .sys-btn{min-height:44px;padding:4px 10px;font-size:12px}
.sc-shell .app-title{display:none}
#scFileMenu{position:fixed;left:6px;right:6px;top:52px;z-index:120;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none}
#scFileMenu .it{display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;margin:4px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3}
#scFileMenu .ar{font-size:14px;direction:rtl}#scFileMenu .en{font-size:11px;color:#8b949e}
#scRight{position:fixed;right:4px;top:116px;z-index:52;display:flex;flex-direction:column;gap:6px}
#scRight button{width:50px;min-height:46px;background:#161b22;border:1px solid #58a6ff;color:#e6edf3;border-radius:8px;font-size:10px;line-height:1.2;padding:2px}
#scRight button b{display:block;font-size:17px;font-weight:normal}`;
    document.head.appendChild(css);
    function el(h) { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
    function init() {
        const rib = document.querySelector('.top-ribbon'); if (!rib || document.getElementById('scAppBar')) return;
        document.body.classList.add('sc-shell');
        document.querySelectorAll('.sys-group .sys-btn').forEach(b => { const o = b.getAttribute('onclick') || ''; if (/openDynamicModal|SC_openFile/.test(o)) b.classList.add('sc-hide'); });
        const bar = el('<div id="scAppBar">' +
            '<button id="scbFile" data-no-i18n="1"><b>'+(window.SC_ico||(()=>''))('folder')+'</b>ملف<br>File</button><button id="scbSet" data-no-i18n="1"><b>'+(window.SC_ico||(()=>''))('gear')+'</b>إعدادات<br>Settings</button>' +
            '<button id="scbHelp" data-no-i18n="1"><b>'+(window.SC_ico||(()=>''))('book')+'</b>ملاحظات<br>Notes</button></div>');
        const grp = rib.querySelector('.sys-group');
        const tt = { scbFile: 'ملف / File', scbSet: 'إعدادات / Settings', scbHelp: 'ملاحظات / Notes' };
        ['scbFile','scbHelp','scbSet'].forEach(id => { const b0 = bar.querySelector('#' + id); if (b0) bar.appendChild(b0); });
        bar.querySelectorAll('button').forEach(b => { b.title = tt[b.id] || ''; b.setAttribute('aria-label', b.title); grp.appendChild(b); });
        grp.querySelectorAll('.sys-btn').forEach(b => { if (/zoomExtents|cyclePrecision/.test(b.getAttribute('onclick') || '')) b.classList.add('sc-hide'); });
        rib.insertBefore(bar, rib.firstChild); bar.style.display = 'none';
        /* v3269 (Main 22:28): the old #scFileMenu is deleted. It was built here with four rows (فتح ملف / استيراد /
           تصدير / حفظ المشروع) and only opened from #scbFile, a button in the old system bar that is itself display:none,
           so it could never be shown - yet it stayed in the DOM at 0x0 beside the real seven-row File menu. Only the real
           menu is left. `menu` stays as a stub because the settings toggle below still hides it. */
        const menu = { style: { display: 'none' } };
        const qq = id => grp.querySelector(id);
        /* v3269: #scbFile no longer has a menu to toggle - the dead #scFileMenu is gone. */
        const smenu = el('<div id="scSetMenu" class="scm"></div>'); smenu.style.cssText = 'position:fixed;left:6px;right:6px;top:52px;z-index:120;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';
        const sitems = [['⚙', 'الإعدادات', 'Settings', () => (window.SC_openSettingsPage ? SC_openSettingsPage() : openDynamicModal('settings'))], ['⟳', 'تحديث التطبيق', 'Update app (v' + String(window.SC_VERSION || '').replace(/^v/, '') + ')', () => window.SC_openVersion && SC_openVersion()], ['📱', 'تطبيق أندرويد', 'Android App', () => { location.href = 'app.html'; }], ['⏻', 'خروج', 'Exit', () => window.SC_askExit && SC_askExit()]];
        sitems.forEach(i => { const d = el('<div class="it"><span style="width:28px;text-align:center;font-size:18px">' + i[0] + '</span><div><div class="ar">' + i[1] + '</div><div class="en">' + i[2] + '</div></div></div>'); d.style.cssText = 'display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;margin:4px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3'; d.querySelector('.ar').style.cssText = 'font-size:14px;direction:rtl'; d.querySelector('.en').style.cssText = 'font-size:11px;color:#8b949e'; d.onclick = () => { smenu.style.display = 'none'; qq('#scbSet').classList.remove('on'); i[3](); }; smenu.appendChild(d); });
        document.body.appendChild(smenu);
        /* v3271 (Main 22:38): the row is built before window.SC_VERSION exists, so its English half ended in "(v)".
           The number is filled on the next tick, when this file's own SC_VERSION assignment has run, and again whenever
           the menu opens (the onclick below). */
        setTimeout(function () { try { const _v = String(window.SC_VERSION || '').replace(/^v/, ''); if (!_v) return; [].slice.call(smenu.querySelectorAll('.en')).forEach(function (x) { if (/Update app/i.test(x.textContent || '')) x.textContent = 'Update app (v' + _v + ')'; }); } catch (_) { } }, 0);
        qq('#scbSet').onclick = () => { const on = smenu.style.display !== 'block'; smenu.style.display = on ? 'block' : 'none';
            /* v3269 (Main 22:32): this row was built at load time, before window.SC_VERSION exists, so the English half
               read "Update app (v)" with no number. The number is filled from the live version when the menu opens. */
            try { const _v = String(window.SC_VERSION || '').replace(/^v/, ''); if (_v) { const _en = [].slice.call(smenu.querySelectorAll('.en')).filter(x => /Update app/i.test(x.textContent || ''))[0]; if (_en && _en.textContent !== 'Update app (v' + _v + ')') _en.textContent = 'Update app (v' + _v + ')'; } } catch (_) { } qq('#scbSet').classList.toggle('on', on); menu.style.display = 'none'; qq('#scbFile').classList.remove('on'); };
        qq('#scbHelp').onclick = () => { if (window.SC_openNotes) SC_openNotes(); else openDynamicModal('help'); };
        const right = el('<div id="scRight"><button id="scrLay"><b>🗂</b>Layers</button><button id="scrView"><b>🔍</b>View all</button><button id="scrPrec"><b>0.0</b>Precision</button></div>');
        const lm = el('<div id="scLayMenu"></div>'); lm.style.cssText = 'position:fixed;right:60px;top:116px;z-index:121;width:210px;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';
        [['🗂', 'إدارة الطبقات', 'Layers', () => openDynamicModal('layers')], ['🏷', 'إظهار/إخفاء الأسماء', 'Show / hide names', () => { showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); }]].forEach(i => { const d = el('<div style="display:flex;gap:8px;align-items:center;min-height:48px;padding:4px 8px;margin:3px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3"><span style="font-size:18px">' + i[0] + '</span><div><div style="font-size:13px;direction:rtl">' + i[1] + '</div><div style="font-size:10px;color:#8b949e">' + i[2] + '</div></div></div>'); d.onclick = () => { lm.style.display = 'none'; i[3](); }; lm.appendChild(d); });
        document.body.appendChild(lm);
        right.querySelector('#scrLay').onclick = () => { lm.style.display = lm.style.display === 'block' ? 'none' : 'block'; };
        right.querySelector('#scrView').onclick = () => zoomExtents();
        right.querySelector('#scrPrec').onclick = () => { cyclePrecision(); const t = document.getElementById('btnPrec'); right.querySelector('#scrPrec b').textContent = t ? t.innerText : '0.0'; };
        document.body.appendChild(right);
        // keep the right bar off the drawing area while a command is running
        // v47: the right bar now STAYS visible while a command runs
        setInterval(() => { try { if (right.style.display !== 'flex') right.style.display = 'flex'; } catch (_) { } }, 250);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
(function(){const s=document.createElement('style');s.textContent='.fab-btn{min-height:46px!important}.sc-rail-btn.sc-rail-hide{min-height:44px!important}';document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent='.sc-shell .sys-group{gap:3px;flex:1;justify-content:space-between}.sc-shell .sys-group #scbFile,.sc-shell .sys-group #scbSet,.sc-shell .sys-group #scbHelp{flex:1 1 0;min-height:44px;background:#21262d;border:1px solid #30363d;color:#e6edf3;border-radius:6px;padding:0;font-size:9px;line-height:1.15}.sc-shell .sys-group #scbSet.on,.sc-shell .sys-group #scbFile.on{background:#1f6feb}.sc-shell .sys-group #scbFile.on{background:#1f6feb}.sc-shell .ribbon-row1{padding:3px 5px}#scRail{top:112px!important;max-height:calc(100% - 130px)!important}.sc-rail-btn{min-height:44px!important}.sc-shell #scFileMenu{top:52px}';document.head.appendChild(s);})();
(function(){const s=document.createElement('style');s.textContent='.sc-rep-btn{width:44px!important;height:44px!important;flex:0 0 44px!important;border-radius:10px!important;font-size:22px!important;font-weight:bold}.sc-shell .sys-group #scbHelp{background:#b45309!important;border-color:#f59e0b!important;color:#fff!important}';document.head.appendChild(s);})();

(function(){
  const s=document.createElement('style');
  s.textContent=[
  '.sc-rail-gps{display:none!important}',
  '#scRail{gap:8px!important}',
  '.sc-rail-btn{width:33px!important;min-height:30px!important;padding:0!important;border-radius:7px!important;position:relative}',
  '.sc-rail-btn::after,#scRight button::after,#btnLocate::after{content:"";position:absolute;top:-4px;right:-4px;bottom:-4px;left:-4px}',
  '.sc-rail-btn .sc-rail-ic{font-size:11px!important;line-height:1!important}.sc-rail-btn .sc-rail-lb{font-size:9.5px!important;font-weight:bold!important;max-width:36px!important;letter-spacing:0!important;line-height:1!important}',
  '.sc-rail-btn.sc-rail-hide{min-height:26px!important;font-size:11px!important}',
  '#scRight{gap:8px!important;right:4px!important}',
  '#scRight button{width:34px!important;min-height:34px!important;padding:1px!important;border-radius:7px!important;font-size:7.5px!important;line-height:1.1!important;position:relative}',
  '#scRight button b{font-size:13px!important}',
  '.fab-container{bottom:10vh!important;gap:8px!important;right:4px!important}',
  '.fab-container .fab-btn{min-height:34px!important;width:40px!important;padding:2px!important;font-size:8px!important;border-radius:7px!important;position:relative;line-height:1.1}',
  '#scFabGps{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:var(--sc-panel,#161b22)!important;border:1px solid var(--sc-border,#30363d)!important;color:#e6edf3!important;min-width:0}',
  '#scFabGps .ic{font-size:14px;line-height:1}#scFabGps .lb{font-size:8px;font-weight:bold}',
  '#btnLocate{width:30px!important;height:30px!important;font-size:14px!important;position:fixed;right:9px!important;bottom:calc(10vh + 34px*3 + 8px*3 + 6px)!important}',
  '.sc-shell .sys-group #scbSet{flex:0 0 58px!important;min-height:34px!important;align-self:center;font-size:8px!important}',
  '.sc-shell .sys-group #scbSet b{font-size:12px}',
  '.sc-shell .ribbon-row1 .sys-btn.blue[onclick*="SC_openCommands"]{flex:0 0 58px!important;min-height:36px!important;width:58px;padding:1px!important;font-size:8px!important;line-height:1.1;white-space:normal}',
  '.sc-shell .sys-group #scbFile,.sc-shell .sys-group #scbHelp{min-height:44px}'
  ].join('');
  document.head.appendChild(s);
  function add(){const c=document.querySelector('.fab-container');if(!c||document.getElementById('scFabGps'))return;
    const b=document.createElement('button');b.className='fab-btn';b.id='scFabGps';b.innerHTML='<span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><g stroke="#3fb950"><circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></g><circle cx="12" cy="12" r="1.6" fill="#3fb950" stroke="none"/></svg></span><span class="lb">GPS POINT</span>';
    const isOn=()=>typeof gpsWatchId!=='undefined'&&gpsWatchId!==null;
    const hasFix=()=>isOn()&&typeof liveGpsPos!=='undefined'&&!!liveGpsPos;
    const upd=()=>{const on=isOn(),fix=hasFix();const lb=b.querySelector('.lb');if(lb){var _ar=document.documentElement.getAttribute('data-sc-lang')==='ar';/* v3122 (Main 08:16): the floating GPS button carries its state word only - the button already says GPS - so the label fits its 45 px box at the dock's 10 px like every other label. */ var _v=_ar?(!on?'متوقف':(fix?'يعمل':'انتظار')):(!on?'OFF':(fix?'ON':'WAIT'));if(lb.textContent!==_v)lb.textContent=_v; /* v3287 (dev 04:40, Main 04:36): the state word only, as this pass's own comment always said - the «GPS: » prefix made the label wider than its box, so the dock fit pass shortened it and this pass put it back every 500 ms (24 writes in 6 s). */if(_ar)lb.setAttribute('data-ar4','solo');}const col=!on?'#6e7681':(fix?'#3fb950':'#d29922');const st=!on?'off':(fix?'on':'wait');if(b.dataset.gs!==st){b.dataset.gs=st;const P=(k,v)=>b.style.setProperty(k,v,'important');const C={off:['#080b10','#30363d','#6e7681','#ff8a8a'],on:['#1f7a3a','#3fb950','#ffffff','#ffffff'],wait:['#7a5a10','#d29922','#ffffff','#ffe9a8']}[st];P('background',C[0]);P('border-color',C[1]);P('color',C[2]);b.style.boxShadow=st==='on'?'0 0 10px rgba(63,185,80,.55)':'none';const g=b.querySelector('svg g');if(g)g.setAttribute('stroke',C[3]);const dot=b.querySelector('svg circle[fill]');if(dot)dot.setAttribute('fill',C[3]);}
    const ic=b.querySelector('.ic');if(ic&&ic.dataset.t!=='1'){ic.dataset.t='1';ic.style.setProperty('line-height','0','important');ic.style.setProperty('margin-bottom','2px','important');const sv=ic.querySelector('svg');if(sv){sv.setAttribute('width','18');sv.setAttribute('height','18');}}
    if(lb&&lb.dataset.t!=='1'){lb.dataset.t='1';lb.style.setProperty('font-size','9.5px','important');lb.style.setProperty('letter-spacing','-0.2px','important');lb.style.setProperty('white-space','nowrap','important');lb.style.setProperty('line-height','1.1','important');lb.style.setProperty('font-weight','700','important');lb.style.setProperty('letter-spacing','0','important');}};
    setInterval(upd,500);
    let menu=null;const closeMenu=()=>{if(menu){menu.remove();menu=null;}};
    const say2=m=>{try{cmdPrompt.innerText=m;}catch(e){}};
    const act={
      ON:()=>{if(isOn()){say2(hasFix()?'GPS already ON':'GPS ON: waiting for a fix');}else{toggleOfflineGPS();}},
      OFF:()=>{if(isOn())toggleOfflineGPS();else say2('GPS already OFF');},
      GO:()=>{if(!isOn()){say2('GPS is OFF: choose ON first');return;}if(!hasFix()){say2('GPS ON: waiting for a fix, nothing to go to yet');return;}centerOnPoint(liveGpsPos.e,liveGpsPos.n,2);render();say2('GO: view centered on your GPS position');}
    };
    /* v3355 (Main 11:03): a real tap on the floating GPS button must start the watch, not only open the menu.
       Measured defect: tap left gpsWatchId null and the location permission unrequested. The tap now runs the
       menu's own ON action (the same toggleOfflineGPS, same permission request) before the menu opens, so the
       ON/OFF/GO commands are all still there. No size, position or label change. */
    b.onclick=ev=>{ev.stopPropagation();try{if(!isOn())act.ON();}catch(_){}if(menu){closeMenu();return;}
      const r=b.getBoundingClientRect();menu=document.createElement('div');menu.id='scGpsMenu';
      menu.style.cssText='position:fixed;left:8px;top:'+(r.bottom+6)+'px;z-index:95;display:flex;flex-direction:column;gap:4px;padding:4px;background:#161b22;border:1px solid #3fb950;border-radius:8px;max-width:calc(100vw - 66px);box-sizing:border-box';
      [['ON','#4caf68','\u062A\u0634\u063A\u064A\u0644','<circle cx="12" cy="12" r="5"/><path d="M12 2.5v4.5M12 17v4.5M2.5 12H7M17 12h4.5"/><circle cx="12" cy="12" r="2.3" fill="#fff" stroke="none"/>'],['OFF','#d9605f','\u0625\u064A\u0642\u0627\u0641','<circle cx="12" cy="12" r="5"/><path d="M12 2.5v4.5M12 17v4.5M2.5 12H7M17 12h4.5"/>'],['GO','#5b9cf0','\u0627\u0630\u0647\u0628','<circle cx="10" cy="12" r="4.2"/><path d="M10 4.6v3M10 16.4v3M2.6 12h3"/><path d="M12.8 12h8M17.6 8.8 20.8 12l-3.2 3.2"/>']].forEach(([k,c,ar,ic])=>{const m=document.createElement('button');m.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:0 auto 1px">'+ic+'</svg><span style="display:block;font:700 8.5px/1.1 system-ui">'+k+'</span><span class="sc-ar-only" style="display:block;font:600 7px/1.1 system-ui">'+ar+'</span>';m.setAttribute('aria-label',k);m.title=k;m.dataset.k=k;m.style.cssText='width:53px;min-height:40px;padding:3px 1px;border:1px solid rgba(255,255,255,.25);border-radius:6px;color:#fff;text-align:center;background:'+c;m.onclick=e2=>{e2.stopPropagation();closeMenu();act[k]();upd();};menu.appendChild(m);});
      document.body.appendChild(menu);{const w=menu.offsetWidth,l=Math.max(8,Math.min(r.left,innerWidth-w-58));menu.style.left=l+'px';const h=menu.offsetHeight;menu.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-h-8))+'px';}};
    document.addEventListener('touchstart',e=>{if(menu&&!menu.contains(e.target)&&!b.contains(e.target))closeMenu();},true);
    document.addEventListener('mousedown',e=>{if(menu&&!menu.contains(e.target)&&!b.contains(e.target))closeMenu();},true);
    c.insertBefore(b,c.firstChild);
    let n=0;const t=setInterval(()=>{const ic=document.querySelector('#scRail .sc-rail-gps .sc-rail-ic');if(ic){clearInterval(t);}else if(++n>40)clearInterval(t);},250);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();

(function(){const s=document.createElement('style');s.textContent=[
'#scOptBar{left:6px!important;right:6px!important;bottom:6px!important;padding:3px 4px!important;gap:4px!important;background:rgba(22,27,34,.94)!important;border-radius:8px!important}',
'#scOptBar .sc-opt-lbl{display:none!important}',
'#scOptBar button,#scOptBar .sc-opt-btn{min-height:44px!important;min-width:44px!important;padding:2px 7px!important;font-size:10.5px!important;border-radius:6px!important}',
'#scOptBar .sc-opt-cancel{min-width:44px!important}#scOptBar .sc-opt-coll{min-width:44px!important}',
'#scOptBar.collapsed{left:auto!important;right:6px!important}',
'.sc-opt-on #scKpChip{display:none!important}',
'.sc-opt-on .fab-container,.sc-opt-on #btnLocate{transition:none}'].join('');document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent='/* v3139 (Main 10:11): the notify layer is no longer hidden behind an open dialog - it is shifted below the dialog header instead */#scToastHost{top:auto!important;bottom:70px!important;left:8px!important;right:8px!important}#scToastHost .sc-toast{max-width:none!important;font-size:12px!important;line-height:1.5!important;white-space:pre-line}#scGpsTest{background:#21262d!important;color:#e6edf3!important;border:1px solid #58a6ff!important}';document.head.appendChild(s);})();

// v40: standalone Snap button above Layers (tap = AUTO-SNAP on/off, long-press = snap types)
(function(){
  function init(){
    const right=document.getElementById('scRight'); if(!right||document.getElementById('scrSnap')||typeof snapConfig==='undefined')return;
    const b=document.createElement('button');b.id='scrSnap';b.innerHTML='<b>🧲</b>Snap';b.title='Snap / الالتقاط';right.insertBefore(b,right.firstChild);
    const menu=document.createElement('div');menu.id='scSnapMenu';menu.style.cssText='position:fixed;right:44px;top:116px;z-index:121;width:190px;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';document.body.appendChild(menu);
    const KS=[['node','Node / عقدة'],['end','Endpoint / نهاية'],['mid','Midpoint / منتصف'],['cen','Center / مركز'],['int','Intersection / تقاطع'],['quad','Quadrant / ربع'],['per','Perpendicular / عمودي'],['tan','Tangent / مماس'],['near','Nearest / أقرب']];
    function paint(){const on=snapConfig.enabled!==false;b.style.opacity=on?'1':'.55';b.style.borderColor=on?'#3fb950':'#6e7681';const st=document.getElementById('snapStatus');if(st)st.innerText=on?'AUTO-SNAP: ON':'AUTO-SNAP: OFF';
      menu.innerHTML='<div style="font-size:11px;color:#8b949e;margin:2px 4px 6px">AUTO-SNAP / الالتقاط التلقائي</div>'+KS.map(k=>'<div data-k="'+k[0]+'" style="display:flex;justify-content:space-between;align-items:center;min-height:40px;padding:2px 10px;margin:3px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;font-size:12px;color:#e6edf3"><span>'+k[1]+'</span><span>'+(snapConfig[k[0]]?'✔':'')+'</span></div>').join('');
      menu.querySelectorAll('[data-k]').forEach(d=>d.onclick=()=>{const k=d.dataset.k;snapConfig[k]=!snapConfig[k];if(typeof populateSnapMenu==='function')try{populateSnapMenu()}catch(_){ }paint();});}
    let lp=null,long=false;
    b.addEventListener('touchstart',()=>{long=false;lp=setTimeout(()=>{long=true;menu.style.display=menu.style.display==='block'?'none':'block';},500);},{passive:true});
    b.addEventListener('touchend',()=>{clearTimeout(lp);});
    b.addEventListener('touchmove',()=>{clearTimeout(lp);},{passive:true});
    b.onclick=()=>{if(long){long=false;return;}snapConfig.enabled=snapConfig.enabled===false;if(typeof populateSnapMenu==='function')try{populateSnapMenu()}catch(_){ }paint();};
    b.addEventListener('contextmenu',e=>{e.preventDefault();menu.style.display=menu.style.display==='block'?'none':'block';});
    paint();
  }
  const t=setInterval(()=>{if(document.getElementById('scRight')){clearInterval(t);init();}},300);setTimeout(()=>clearInterval(t),8000);
})();
(function(){const s=document.createElement('style');s.textContent='#scLayMenu{top:160px!important}#scrSnap{border-color:#3fb950!important}#scrSnap b{font-size:13px!important}';document.head.appendChild(s);})();

// v80: short snap-status labels so the status line never cuts text ("SNAP: SEARCHIN")
(function () {
    // v169: the label shows only the SNAP switch (ON/OFF). It no longer flips with the transient search result.
    // v3012 (Main 16:23): the status line was English in Arabic mode. The two labels are written here directly,
    // so no second Arabic line can appear next to them and the text cannot fall back to English.
    // v3199 (Main 15:08): the label is the word alone in both languages - the colour carries the state, so the row never
    // reads "SNAP ON" / "SNAP OFF" or an Arabic word for off.
    // v3200 (Main 15:25): the right end of the coordinates row shows the word SNAP alone in both languages - no state word
    // and no Arabic word for it, because a small red Arabic word there read as "extinguishing". The colour says on/off.
    const map = t => 'SNAP';
    const hook = () => {
        const el = document.getElementById('snapStatus'); if (!el) return setTimeout(hook, 300);
        let busy = false;
        const fix = () => { if (busy) return; const v = map(el.innerText); if (v !== el.innerText) { busy = true; el.innerText = v; busy = false; } try { const on = !(typeof snapConfig !== 'undefined' && snapConfig.enabled === false); const col = on ? '#3fb950' : '#f85149'; if (el.style.color !== col) el.style.color = col; } catch (_) { } const a = window.SC_arLabel ? SC_arLabel(el.innerText) : ''; if (a && el.getAttribute('data-ar') !== a) { el.setAttribute('data-ar', a); el.setAttribute('data-no-i18n', '1'); } };
        new MutationObserver(fix).observe(el, { childList: true, characterData: true, subtree: true }); fix(); setInterval(fix, 400);
    };
    hook();
})();

// ===== js/notes.js =====
// SurveyCAD Pro NOTES (v252): Notes folder > command > explanation. Command name English, explanation Arabic with English terms.
(function () {
    const S = (b) => '<svg viewBox="0 0 240 170" width="100%" style="max-width:340px;background:#0d1117;border-radius:8px;display:block;margin:10px auto" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + b + '</svg>';
    const L = (x1, y1, x2, y2, c, w, d) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || '#3fb950') + '" stroke-width="' + (w || 3) + '"' + (d ? ' stroke-dasharray="5"' : '') + '/>';
    const P = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + (c || '#ffd54f') + '"/>';
    const T = (x, y, t, c, s) => '<text x="' + x + '" y="' + y + '" fill="' + (c || '#c9d1d9') + '" font-size="' + (s || 12) + '">' + t + '</text>';
    const B = '#58a6ff', G = '#3fb950', Y = '#ffd54f', R = '#f85149', W = '#c9d1d9';
    const arrow = '<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6z" fill="#58a6ff"/></marker></defs>';
    const D = {
        pt: S(P(120, 85) + L(120, 85, 120, 150, W, 1, 1) + L(120, 85, 30, 85, W, 1, 1) + T(125, 70, 'P (E, N, Z)', Y) + T(60, 80, 'E', W) + T(125, 150, 'N', W)),
        line: S(L(40, 130, 200, 40) + P(40, 130) + P(200, 40, R) + T(20, 150, 'Start', Y) + T(180, 32, 'End', R)),
        poly: S('<polyline points="30,130 80,50 140,110 210,40" fill="none" stroke="#3fb950" stroke-width="3"/>' + P(30, 130) + P(80, 50) + P(140, 110) + P(210, 40, R) + T(34, 150, 'Vertex 1', Y)),
        rect: S('<rect x="50" y="40" width="140" height="90" fill="none" stroke="#3fb950" stroke-width="3"/>' + P(50, 130) + P(190, 40, R) + T(20, 150, 'Corner 1', Y) + T(150, 30, 'Corner 2', R)),
        rrect: S('<polygon points="50,110 130,60 170,120 90,170" fill="none" stroke="#3fb950" stroke-width="3" transform="translate(0,-15)"/>' + P(50, 95) + P(130, 45, R) + P(170, 105, B) + T(14, 90, '1', Y) + T(132, 38, '2', R) + T(176, 108, '3 (Width)', B)),
        circ: S('<circle cx="120" cy="85" r="55" fill="none" stroke="#3fb950" stroke-width="3"/>' + P(120, 85) + L(120, 85, 175, 85, Y, 2) + T(135, 78, 'R', Y) + T(95, 105, 'Center', W)),
        circ2: S('<circle cx="120" cy="85" r="55" fill="none" stroke="#3fb950" stroke-width="3"/>' + L(65, 85, 175, 85, Y, 2) + P(65, 85) + P(175, 85, R) + T(90, 75, 'Diameter', Y)),
        arc: S('<path d="M40,130 Q120,10 200,130" fill="none" stroke="#3fb950" stroke-width="3"/>' + P(40, 130) + P(120, 70, B) + P(200, 130, R) + T(24, 150, 'Start', Y) + T(110, 60, 'Mid', B) + T(180, 150, 'End', R)),
        off: S(L(30, 130, 210, 130) + L(30, 80, 210, 80, B) + L(120, 130, 120, 80, Y, 1, 1) + T(126, 108, 'Offset', Y) + T(30, 70, 'Parallel', B) + T(30, 150, 'Original', G)),
        lead: S(L(40, 130, 120, 70, W, 2) + P(40, 130) + '<rect x="120" y="45" width="90" height="30" fill="none" stroke="#58a6ff"/>' + T(135, 65, 'Note', B)),
        text: S(T(40, 95, 'Text 123', W, 30) + L(30, 105, 200, 105, Y, 1, 1)),
        textline: S(L(30, 140, 210, 50, G, 2) + '<text transform="rotate(-27 70 120)" x="70" y="120" fill="#c9d1d9" font-size="20">Text</text>'),
        pan: S(L(60, 90, 180, 90, B, 3) + T(95, 80, 'Pan', B, 16) + P(60, 90) + P(180, 90, R)),
        move: S(L(50, 120, 180, 60, B, 2, 1) + '<rect x="40" y="110" width="30" height="20" fill="none" stroke="#3fb950"/>' + '<rect x="170" y="50" width="30" height="20" fill="none" stroke="#ffd54f"/>' + T(80, 90, 'dE, dN', B)),
        trim: S(L(30, 100, 210, 100, G) + L(120, 30, 120, 150, R) + L(120, 100, 210, 100, R, 4, 1) + T(150, 90, 'removed', R)),
        ext: S(L(30, 100, 130, 100, G) + L(130, 100, 190, 100, B, 3, 1) + L(190, 30, 190, 150, R) + T(100, 90, 'extended', B)),
        del: S(L(60, 50, 180, 130, R, 4) + L(180, 50, 60, 130, R, 4)),
        undo: S('<path d="M70,100 A40,40 0 1 1 100,130" fill="none" stroke="#58a6ff" stroke-width="3" marker-end="url(#ah)"/>' + arrow),
        az: S(arrow + L(60, 150, 60, 20, W, 1, 1).replace('/>', ' marker-end="url(#ah)"/>') + T(66, 28, 'N (0°)', W) + L(60, 150, 160, 60) + P(60, 150) + P(160, 60, R) + '<path d="M60,115 A35,35 0 0 1 86,124" fill="none" stroke="#58a6ff" stroke-width="2"/>' + T(92, 118, 'Az', B) + T(20, 165, 'Start', Y) + T(165, 58, 'End', R) + T(120, 110, 'Distance', G) + T(150, 150, 'E (90°)', W)),
        slope: S(L(30, 130, 210, 130, W, 1, 1) + L(210, 130, 210, 50, W, 1, 1) + L(30, 130, 210, 50) + T(100, 150, 'Horizontal', W) + T(150, 100, 'ΔZ', Y) + T(70, 95, 'Slope Dist', G)),
        chain: S('<polyline points="30,130 80,60 140,100 210,40" fill="none" stroke="#3fb950" stroke-width="3"/>' + P(30, 130) + P(80, 60) + P(140, 100) + P(210, 40, R) + T(20, 150, '0+000', Y) + T(80, 50, '0+040', W) + T(140, 118, '0+100', W) + T(170, 30, '0+125', R)),
        angle: S(L(110, 120, 40, 40) + L(110, 120, 200, 50) + P(110, 120) + '<path d="M95,100 A25,25 0 0 1 130,102" fill="none" stroke="#58a6ff" stroke-width="2"/>' + T(105, 92, 'θ', B, 16) + T(95, 142, 'Vertex', Y) + T(20, 35, 'P1', W) + T(200, 45, 'P3', W)),
        area: S('<polygon points="50,120 70,50 150,40 200,100 130,140" fill="#3fb95033" stroke="#3fb950" stroke-width="3"/>' + P(50, 120) + P(70, 50) + P(150, 40) + P(200, 100) + P(130, 140) + T(100, 95, 'Area', Y, 16)),
        perp: S(L(30, 130, 210, 130) + P(130, 130) + L(130, 130, 130, 50, Y, 2) + P(130, 50, R) + '<rect x="130" y="118" width="12" height="12" fill="none" stroke="#c9d1d9" transform="translate(-12,0)"/>' + T(138, 95, 'Perp Dist', Y) + T(110, 150, 'Foot', G)),
        delta: S(L(50, 130, 190, 130, B, 2, 1) + L(190, 130, 190, 50, B, 2, 1) + P(50, 130) + P(190, 50, R) + T(100, 148, 'dE', B) + T(196, 95, 'dN', B)),
        staoff: S(L(30, 130, 210, 130) + L(30, 130, 120, 130, Y, 5) + L(120, 130, 120, 60, B, 2, 1) + P(30, 130) + P(120, 60, R) + T(55, 150, 'Station', Y) + T(126, 100, 'Offset', B)),
        intv: S(L(30, 130, 210, 130) + [30, 70, 110, 150, 190].map(x => P(x, 130) + L(x, 130, x, 80, B, 1, 1) + P(x, 80, R)).join('') + T(60, 160, 'Interval', Y)),
        tarea: S('<polygon points="30,130 210,130 210,70 30,70" fill="#3fb95033" stroke="#3fb950"/>' + L(30, 70, 210, 70, B, 3) + T(80, 105, 'Target Area', Y) + T(80, 62, 'Offset', B)),
        divide: S(L(30, 120, 210, 40) + [0, 1, 2, 3, 4].map(i => P(30 + i * 45, 120 - i * 20, i % 4 ? B : Y)).join('') + T(60, 150, '4 equal parts', W)),
        inter: S(L(30, 140, 210, 40) + L(30, 40, 210, 140, B) + P(120, 90, R) + T(130, 85, 'Intersection', R)),
        res: S('<circle cx="70" cy="95" r="60" fill="none" stroke="#3fb950" stroke-dasharray="4"/><circle cx="160" cy="95" r="60" fill="none" stroke="#58a6ff" stroke-dasharray="4"/>' + P(70, 95) + P(160, 95) + P(115, 40, R) + P(115, 150, '#8b949e') + T(50, 115, 'A', Y) + T(165, 115, 'B', Y) + T(122, 38, 'Station', R)),
        zint: S(L(30, 130, 210, 60) + P(30, 130) + P(210, 60, R) + P(100, 103, B) + T(30, 150, 'Z1', Y) + T(200, 52, 'Z2', R) + T(100, 120, 'Z = ?', B)),
        trav: S('<polygon points="40,120 70,50 150,40 200,100 130,145" fill="none" stroke="#3fb950" stroke-width="3"/>' + L(130, 145, 40, 120, R, 2, 1) + P(40, 120, R) + T(70, 160, 'Misclosure', R) + T(90, 100, 'Traverse', W)),
        level: S(L(30, 130, 210, 130, W, 1, 1) + L(50, 130, 50, 70, B, 2) + L(190, 130, 190, 100, B, 2) + L(50, 70, 190, 70, Y, 1, 1) + T(55, 100, 'BS', B) + T(160, 90, 'FS', B) + T(80, 62, 'HI', Y) + P(120, 70)),
        grid: S('<rect x="40" y="30" width="160" height="100" fill="none" stroke="#3fb950"/>' + L(93, 30, 93, 130, G, 1) + L(147, 30, 147, 130, G, 1) + L(40, 63, 200, 63, G, 1) + L(40, 97, 200, 97, G, 1) + T(60, 155, 'Grid: Cut / Fill', Y)),
        conv: S(T(30, 70, 'Lat / Lon', Y, 18) + L(30, 85, 210, 85, B, 3) + T(30, 120, 'E / N (UTM)', G, 18) + T(60, 150, 'Zone 35N', W)),
        imp: S('<rect x="40" y="40" width="70" height="90" fill="none" stroke="#58a6ff"/>' + T(52, 90, 'File', B, 16) + L(115, 85, 190, 85, G, 3) + P(195, 85)),
        exp: S('<rect x="130" y="40" width="70" height="90" fill="none" stroke="#58a6ff"/>' + T(142, 90, 'File', B, 16) + L(40, 85, 120, 85, G, 3) + P(40, 85)),
        table: S('<rect x="30" y="30" width="180" height="110" fill="none" stroke="#58a6ff"/>' + L(30, 55, 210, 55, B, 1) + L(80, 30, 80, 140, B, 1) + L(130, 30, 130, 140, B, 1) + T(45, 48, 'ID', W) + T(95, 48, 'E', W) + T(145, 48, 'N', W)),
        dup: S(P(100, 85, R) + P(108, 90, '#ffd54f') + T(60, 125, 'Duplicates', R, 16)),
        snap: S(L(40, 120, 200, 60) + '<rect x="110" y="75" width="20" height="20" fill="none" stroke="#ffd54f" stroke-width="2"/>' + T(80, 140, 'Snap marker', Y)),
        gps: S('<circle cx="120" cy="85" r="30" fill="none" stroke="#58a6ff" stroke-dasharray="4"/>' + P(120, 85, R) + T(80, 140, 'GPS ±1 to 5 m', W)),
        save: S('<rect x="70" y="40" width="100" height="90" rx="6" fill="none" stroke="#58a6ff" stroke-width="2"/>' + '<rect x="90" y="40" width="50" height="30" fill="#58a6ff55"/>' + T(95, 105, 'Save', B, 16)),
        layers: S('<polygon points="120,40 200,70 120,100 40,70" fill="#3fb95055" stroke="#3fb950"/><polygon points="120,65 200,95 120,125 40,95" fill="#58a6ff55" stroke="#58a6ff"/>')
    };
    const N = [{"g":"Draw","en":"Point (Pick / E,N,Z)","hard":false,"dk":"pt","p":[["الوظيفة","يضيف Point إلى اللوحة."],["الخطوات","اختر طريقة الإدخال: بالضغط على الشاشة (Pick) أو بكتابة Easting (E) و Northing (N) و Elevation (Z). كل نقطة تأخذ ID تلقائيا مثل P1 و P2."],["ملاحظة","الإحداثيات بالمتر (meters) في النطاق المختار (Zone). اضغط قرب نقطة لاحقا لتعديلها بأمر Modify Point."]]},{"g":"Draw","en":"Line (2-Pts / Snap)","hard":false,"dk":"line","p":[["الوظيفة","يرسم Line مستقيما بين نقطتين."],["الخطوات","1) اضغط نقطة Start (أو الالتقاط بـ Snap). 2) اضغط نقطة End. يُنشأ الخط ويطلب التطبيق Start جديدة لخط آخر."],["ملاحظة","فعّل Snap لتلتقط النقطة على Endpoint أو Node بدقة بدل الضغط الحر. للتوقف اضغط Pan."]]},{"g":"Draw","en":"Polyline","hard":false,"dk":"poly","p":[["الوظيفة","يرسم سلسلة Segments متصلة في عنصر واحد."],["الخطوات","اضغط النقاط واحدة بعد الأخرى، ثم اضغط FINISH لحفظ الـ Polyline. يعرض التطبيق عدد النقاط أثناء الرسم."],["ملاحظة","يستخدم عادة لرسم Boundary أو Road centerline."]]},{"g":"Draw","en":"Rectangle (2-Pts)","hard":false,"dk":"rect","p":[["الوظيفة","يرسم Rectangle أضلاعه موازية للمحاور."],["الخطوات","1) اضغط أول Corner. 2) اضغط Corner المقابل. يُنشأ المستطيل مباشرة."],["ملاحظة","للمستطيل المائل استخدم Rotated Rect (3-Pts)."]]},{"g":"Draw","en":"Rotated Rect (3-Pts)","hard":false,"dk":"rrect","p":[["الوظيفة","يرسم Rectangle مائلا."],["الخطوات","1) اضغط Base Start. 2) اضغط Base End، فيتحدد اتجاه الضلع. 3) اضغط Width Point، فيتحدد العرض (Width) في الاتجاه العمودي على الضلع."]]},{"g":"Draw","en":"Circle (Center+R)","hard":false,"dk":"circ","p":[["الوظيفة","يرسم Circle من Center ونقطة على المحيط."],["الخطوات","1) اضغط CENTER. 2) اضغط نقطة RADIUS على المحيط. يظهر نصف القطر بالمتر في الرسالة بعد الإنشاء."],["ملاحظة","الأمر يأخذ نقطة على المحيط ولا يطلب كتابة نصف القطر."]]},{"g":"Draw","en":"Circle (2-Pts Dia)","hard":false,"dk":"circ2","p":[["الوظيفة","يرسم Circle من نقطتين تمثلان طرفي Diameter."],["الخطوات","اضغط النقطة الأولى ثم الثانية على القطر. Center = منتصف النقطتين و Radius = نصف المسافة بينهما، ويظهر القطر بالمتر في الرسالة."]]},{"g":"Draw","en":"Arc (3-Pts)","hard":false,"dk":"arc","p":[["الوظيفة","يرسم Arc يمر بثلاث نقاط."],["الخطوات","اضغط Start، ثم نقطة على القوس (Mid Point)، ثم End. يحسب التطبيق Center و Radius تلقائيا."],["ملاحظة","إذا وقعت النقاط الثلاث على استقامة واحدة (Collinear) تظهر رسالة Invalid Arc ولا يُرسم قوس."]]},{"g":"Draw","en":"Offset (Parallel)","hard":false,"dk":"off","p":[["الوظيفة","ينشئ نسخة Parallel من خط على مسافة Offset."],["الخطوات","1) اضغط قرب الخط. 2) أدخل Offset Distance بالمتر. القيمة الموجبة (+) يمين الخط والسالبة (−) يساره، والاتجاه يتبع ترتيب نقطتي الخط."]]},{"g":"Draw","en":"Leader Note","hard":false,"dk":"lead","p":[["الوظيفة","يرسم سهما (Leader) إلى نص توضيحي (Note)."],["الخطوات","1) اضغط Arrow Tip Point (طرف السهم). 2) اضغط مكان النص. 3) اكتب نص الملاحظة. الافتراضي BM / Note."]]},{"g":"Draw","en":"Text / Note","hard":false,"dk":"text","p":[["الوظيفة","يضيف نصا في مكان تحدده على اللوحة."],["الخطوات","اضغط المكان على الشاشة، ثم اكتب النص (مثل Axis A) واضغط موافق."]]},{"g":"Draw","en":"Text Along Line (2-Pts)","hard":false,"dk":"textline","p":[["الوظيفة","يكتب النص بمحاذاة اتجاه خط تحدده بنقطتين."],["الخطوات","1) اضغط بداية خط الكتابة (Baseline). 2) اضغط نقطة الاتجاه (Direction). 3) اكتب النص. ينقلب النص بزاوية الخط (Rotation)."]]},{"g":"Edit","en":"Pan / Move View","hard":false,"dk":"pan","p":[["الوظيفة","يعيدك إلى وضع التنقل: تحريك العرض فقط دون تغيير أي عنصر."],["الاستخدام","اضغطه لإلغاء أي أمر رسم أو قياس شغال. التحريك بإصبعين (Pan) والتقريب بالقرص (Pinch zoom)."]]},{"g":"Edit","en":"Move Item","hard":false,"dk":"move","p":[["الوظيفة","ينقل عنصرا من Base point إلى Destination point."],["الخطوات","1) اضغط قرب العنصر. 2) اضغط Base Point. 3) اضغط Destination Point. الإزاحة = الفرق بين النقطتين (dE, dN)."],["ملاحظة","فعّل Snap لدقة التقاط النقطتين. يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Copy","hard":false,"dk":"move","p":[["الوظيفة","ينسخ العناصر المحددة (Selection) من Base point إلى Destination point، وتبقى الأصلية في مكانها."],["الخطوات","1) حدد العناصر بالضغط عليها أو بسحب نافذة (Window). 2) اضغط Copy. 3) اضغط Base Point. 4) اضغط Destination Point. تُنسخ العناصر بالإزاحة (dE, dN) بين النقطتين."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا ثم اضغط Copy مرة أخرى. فعّل Snap لدقة النقاط. يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Rotate","hard":false,"dk":"rrect","p":[["الوظيفة","يدير العناصر المحددة حول Base point بزاوية (Angle) تحددها."],["الخطوات","1) حدد العناصر. 2) اضغط Rotate. 3) اضغط Base Point (مركز الدوران). 4) اضغط نقطة تحدد الاتجاه المرجعي (Reference direction). 5) اضغط نقطة تحدد الاتجاه الجديد (New direction). زاوية الدوران = الفرق بين الاتجاهين."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا. يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Mirror","hard":false,"dk":"move","p":[["الوظيفة","يعكس العناصر المحددة حول Mirror line، أي خط تمثله نقطتان."],["الخطوات","1) حدد العناصر. 2) اضغط Mirror. 3) اضغط النقطة الأولى لخط الانعكاس (Mirror line). 4) اضغط النقطة الثانية. تُنشأ نسخة معكوسة وتبقى العناصر الأصلية كما هي."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا. يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Scale","hard":false,"dk":"move","p":[["الوظيفة","يكبّر أو يصغّر العناصر المحددة حول Base point بمعامل (Scale factor)."],["الخطوات","1) حدد العناصر. 2) اضغط Scale. 3) اضغط Base Point. 4) اضغط نقطة تحدد الطول المرجعي (Reference length). 5) اضغط نقطة تحدد الطول الجديد (New length). المعامل (Scale factor) = الطول الجديد ÷ الطول المرجعي."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا. يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Modify Point (E,N,Z)","hard":false,"dk":"pt","p":[["الوظيفة","يعدل بيانات Point موجودة."],["الخطوات","اضغط قرب النقطة فتفتح نافذة بالحقول: ID و E و N و Z و Code. غيّر ما تريد ثم Save Changes."],["ملاحظة","E و N يجب أن يكونا رقمين وإلا لا يحفظ التعديل. يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Trim Line","hard":false,"dk":"trim","p":[["الوظيفة","يقص جزءا من Line عند تقاطعه مع خطوط أخرى."],["الخطوات","اضغط على الجزء المراد حذفه من الخط. يُحذف الجزء الذي ضغطت عليه ويبقى الباقي."],["ملاحظة","يعمل على Line فقط. إذا لم يتقاطع الخط مع أي خط آخر تظهر رسالة No intersecting line found."]]},{"g":"Edit","en":"Extend Line","hard":false,"dk":"ext","p":[["الوظيفة","يمد Line حتى يلاقي خطا آخر."],["الخطوات","اضغط قرب طرف الخط المراد مده. الطرف الأقرب لضغطتك هو الذي يمتد حتى أول خط يعترضه في اتجاهه."],["ملاحظة","إذا لا يوجد خط في الطريق تظهر رسالة No boundary line in path."]]},{"g":"Edit","en":"Delete Item / ID Tag","hard":false,"dk":"del","p":[["الوظيفة","يحذف عنصرا أو ID Tag."],["الخطوات","اضغط قرب العنصر أو العلامة. إذا لم يوجد شيء تظهر رسالة No item found at tap."],["ملاحظة","يمكن التراجع بـ Undo."]]},{"g":"Edit","en":"Toggle Labels","hard":false,"dk":"text","p":[["الوظيفة","يظهر أو يخفي أسماء النقاط (Point Labels) على الرسم. عناصر النص (Text) لا تتأثر وتظهر كما هي."],["الاستخدام","اضغطه مرة للإخفاء ومرة للإظهار. لا يغير بيانات النقاط."]]},{"g":"Edit","en":"Undo","hard":false,"dk":"undo","p":[["الوظيفة","يتراجع عن آخر عملية على اللوحة."],["الاستخدام","اضغطه عدة مرات للرجوع خطوات أكثر. العملية المتراجع عنها يمكن إعادتها بـ Redo."]]},{"g":"Edit","en":"Redo","hard":false,"dk":"undo","p":[["الوظيفة","يعيد آخر عملية تم التراجع عنها بـ Undo."],["ملاحظة","لا تتوفر إعادة بعد رسم عنصر جديد."]]},{"g":"Measure","en":"2D Dist & Azimuth","hard":true,"dk":"az","p":[["الوظيفة","يقيس بين نقطتين Horizontal Distance (المسافة الأفقية) و Azimuth (السمت)."],["المصطلحات","Azimuth هو الزاوية المقيسة من اتجاه North مع عقارب الساعة (clockwise) من 0° إلى 360°. فمثلا East = 90° و South = 180° و West = 270°."],["المعادلات","ΔE = E2 − E1 ، ΔN = N2 − N1 ، Distance = √(ΔE² + ΔN²) ، Azimuth = atan2(ΔE, ΔN) ثم نضيف 360° إذا كانت النتيجة سالبة."],["مثال","ΔE = 70.71 و ΔN = 70.71 يعطي Distance = 100 m و Azimuth = 45°."],["خطأ شائع","الخلط بين Azimuth و Bearing. Azimuth يبدأ من North ويدور clockwise، أما Bearing فيكتب مثل N45°E. ومن A إلى B غير من B إلى A: الفرق 180° بالضبط (Back azimuth)."]]},{"g":"Measure","en":"3D Slope Dist & %","hard":true,"dk":"slope","p":[["الوظيفة","يقيس Slope Distance (المسافة المائلة) و Slope % (نسبة الميل) بين نقطتين لهما Elevation."],["المعادلات","Horizontal = √(ΔE² + ΔN²) ، ΔZ = Z2 − Z1 ، Slope Distance = √(H² + ΔZ²) ، Slope % = ΔZ ÷ H × 100."],["مثال","H = 100 m و ΔZ = 5 m يعطي Slope Distance = 100.12 m و Slope = 5%."],["ملحوظة","Slope % تكون موجبة للصعود (uphill) وسالبة للنزول (downhill)."]]},{"g":"Measure","en":"Chainage (Cumul)","hard":true,"dk":"chain","p":[["الوظيفة","يحسب Chainage (Station) تراكميا: المسافة المقيسة على امتداد الخط من نقطة البداية."],["المعادلة","Chainage عند Vertex رقم i = مجموع أطوال كل Segments السابقة حتى هذا الـ Vertex."],["مثال","Segments أطوالها 40 و 60 و 25 m تعطي: Seg 1: 40.000m | Cum: 40.000m، ثم Seg 2: 60.000m | Cum: 100.000m، ثم Seg 3: 25.000m | Cum: 125.000m. الأرقام بالأمتار وليست بصيغة المحطات 0+000."],["ملحوظة","المسافة تراكمية على طول المسار وليست خطا مستقيما من البداية."]]},{"g":"Measure","en":"Angle (3-Pts DMS)","hard":true,"dk":"angle","p":[["الوظيفة","يقيس الزاوية عند Vertex بين ضلعين، ويعرضها بالـ DMS (Degrees, Minutes, Seconds)."],["الترتيب","النقطة الأولى: نهاية الضلع الأول. الثانية: Vertex (رأس الزاوية). الثالثة: نهاية الضلع الثاني."],["المعادلة","Angle = |Azimuth(Vertex→P3) − Azimuth(Vertex→P1)| ، وإذا زادت عن 180° يمكن أن تكون الزاوية المقابلة 360° − Angle."],["DMS","الدرجة = 60 دقيقة (minutes) والدقيقة = 60 ثانية (seconds). 45.5° = 45°30′00″."],["خطأ شائع","وضع نقطة الرأس في ترتيب غير الأوسط يعطي زاوية عند نقطة أخرى."]]},{"g":"Measure","en":"Perp Dist to Line","hard":true,"dk":"perp","p":[["الوظيفة","يقيس Perpendicular Distance: أقصر مسافة من Point إلى Line، وتكون عمودية (90°) على الخط."],["المعادلة","Distance = |ΔE₁·ΔN₂ − ΔN₁·ΔE₂| ÷ Line length ، حيث ΔE₁,ΔN₁ للخط و ΔE₂,ΔN₂ من بداية الخط إلى النقطة."],["ملحوظة","الخط هنا يعتبر Line محدودا بنقطتين، لكن الحسبة نفسها تقيس إلى امتداده."]]},{"g":"Area & Volume","en":"Area","hard":true,"dk":"area","p":[["الوظيفة","يحسب Area و Perimeter لقطعة أرض. الطرق الآن داخل تبويب Area & Volume: Pick Points و Boundary و Multiple Parcels، مع Height / Depth اختياري لحساب Volume."],["المعادلة","Area بطريقة Shoelace: A = ½ |Σ (Ei × Ni+1 − Ei+1 × Ni)|. Perimeter = مجموع أطوال الأضلاع. Volume = Area × Height."],["الوحدات","1 feddan = 4200.83 m² و 1 qirat = 175.035 m² و 1 feddan = 24 qirat."],["Multiple Parcels","كل قطعة (Parcel) لها Area و Perimeter منفصلان، وفي النهاية Summary بمجموع المساحات (Total)."],["ملحوظة","ترتيب النقاط يجب أن يتبع محيط القطعة (Boundary) بالتتابع، وليس بالقفز بين الأركان وإلا تظهر Area خطأ."],["مكان الأمر","تبويب Area في شريط التبويبات العلوي (بجوار Measure). العمود الأيمن فيه Select و Pan و Draw و Edit و Measure فقط."]]},{"g":"Area & Volume","en":"Area of Selected","hard":false,"dk":"asel","p":[["الوظيفة","يحسب مجموع Area و Perimeter للأشكال المغلقة المحددة (Polygon و Rectangle و Circle)."],["الخطوات","حدد الأشكال أولا (بالضغط أو بنافذة سحب)، ثم اضغط Area of Selected. لو لا يوجد تحديد يدخل وضع SELECT ويطلب منك التحديد."],["النتيجة","Area و Perimeter لكل Parcel ثم TOTAL، والوحدات بالمتر المربع و Feddan / Kirat / Sahm، و Volume لو Height / Depth مفعل."]]},{"g":"Area & Volume","en":"Subtract Areas","hard":false,"dk":"asub","p":[["الوظيفة","يحسب صافي المساحة: Outer parcel ناقص Parcels داخلية (Holes)."],["الخطوات","اضغط القطعة الخارجية، ثم كل قطعة تريد طرحها، ثم FINISH."],["النتيجة","NET = Outer − Σ Holes، مع Perimeter للخارجي والداخلي، و Net Volume لو Height / Depth مفعل."]]},{"g":"Area & Volume","en":"Area by Coordinates","hard":false,"dk":"acoord","p":[["الوظيفة","يحسب Area و Perimeter من إحداثيات تكتبها أو تلصقها، بدون رسم."],["الخطوات","اكتب ركن في كل سطر: E N (يمكن وضع اسم قبلها، والرقم الثالث يهمل). ثم Calculate. اختياريا ارسم الشكل على Layer اسمه AREA."],["المعادلة","Shoelace: A = ½ |Σ (Ei × Ni+1 − Ei+1 × Ni)|. الترتيب يجب أن يتبع المحيط."]]},{"g":"Area & Volume","en":"Parcel Table","hard":false,"dk":"ptab","p":[["الوظيفة","جدول بكل الأشكال المغلقة في الرسم: No و Type و Layer و Area و Perimeter، مع TOTAL."],["الخطوات","اضغط Parcel Table. استخدم Save CSV لحفظ الجدول."],["ملاحظة","يشمل Polyline المغلق و Rectangle و Circle فقط."]]},{"g":"Area & Volume","en":"Height / Depth","hard":false,"dk":"ahd","p":[["الوظيفة","قيمة اختيارية بالمتر تضيف Volume = Area × Height إلى نتائج Area."],["الخطوات","اضغط الأمر وأدخل القيمة. صفر يعني OFF. العنوان يعرض القيمة الحالية."],["ملاحظة","تنطبق على Pick Points و Boundary و Multiple Parcels و Area of Selected و Subtract Areas."]]},{"g":"Area & Volume","en":"Grid Volumes","hard":true,"dk":"grid","p":[["الوظيفة","يحسب Cut و Fill volumes من شبكة مناسيب (Grid) بالنسبة لمنسوب تصميمي ثابت Formation level."],["الإدخال","Cell dX و dY بالمتر، ثم مناسيب الأرض Existing levels: كل سطر من الشبكة في سطر، والقيم مفصولة بمسافة أو فاصلة (الشبكة تحتاج صفوفا وأعمدة من نقاط الأركان). ثم Formation level واحد لكل الشبكة، واختياريا Shrink % و Swell %."],["الطريقة","لكل خلية Cell: متوسط مناسيب الأركان الأربعة (Average of 4 corners) − Formation. إذا كان الفرق موجبا فهو Cut وإذا كان سالبا فهو Fill."],["المعادلة","Volume (cell) = (Average − Formation) × dX × dY\nNet = Cut − Fill\nFill بعد Shrink = Fill × (1 + Shrink%)\nCut بعد Swell = Cut × (1 + Swell%)"],["حدود الأمر","المنسوب التصميمي رقم واحد ثابت لكل الشبكة، ولا يقبل سطحا تصميميا مائلا."]]},{"g":"Area & Volume","en":"End Area Volumes","hard":false,"dk":"aend","p":[["الوظيفة","يحسب الكميات بين المقاطع العرضية بطريقة Average End Area."],["الخطوات","اكتب في كل سطر: Station ثم Area (م²) للمقطع. Calculate."],["المعادلة","V = (A1 + A2) / 2 × L، حيث L المسافة بين المقطعين. النتيجة لكل مسافة ثم TOTAL بالمتر المكعب."]]},{"g":"COGO","en":"Stakeout (Az & Dist)","hard":true,"dk":"az","p":[["الوظيفة","يحسب إحداثيات نقطة جديدة من نقطة معلومة بإدخال Azimuth و Distance، لتوقيعها (Stakeout) على الأرض."],["المعادلات","E2 = E1 + D × sin(Az) ، N2 = N1 + D × cos(Az)."],["مثال","من (1000, 2000) بـ Az = 90° و D = 50 m نحصل على (1050, 2000)."],["ملحوظة","sin مع E و cos مع N لأن Azimuth يقاس من North."]]},{"g":"COGO","en":"Stakeout (Angle & Dist)","hard":true,"dk":"angle","p":[["الوظيفة","يحدد نقطة جديدة (Stakeout) بزاوية Angle ومسافة Distance انطلاقا من نقطة Station ومرجع Backsight."],["الخطوات","1) اضغط نقطة Station (مكان الجهاز). 2) اضغط نقطة Backsight (الاتجاه المرجعي). 3) أدخل Turn Angle Right from BS بالدرجات العشرية (Decimal Degrees). 4) أدخل Horizontal Distance بالمتر. فتظهر نقطة جديدة بكود SO_ANG."],["المعادلة","Azimuth الجديد = Azimuth (Station → Backsight) + Angle\nE = E0 + D × sin(Az)\nN = N0 + D × cos(Az)"],["اصطلاح الزاوية","الزاوية تُقاس مع عقارب الساعة (Clockwise) من اتجاه Backsight، أي إلى اليمين. هذا هو سلوك التطبيق كما في الكود."],["مثال","Backsight في اتجاه الشمال و Angle = 90° و Distance = 10 m: النقطة تقع 10 m شرق Station."]]},{"g":"COGO","en":"Stakeout (Delta dE,dN)","hard":false,"dk":"delta","p":[["الوظيفة","يحسب نقطة جديدة بإضافة فرق Delta E و Delta N إلى نقطة معلومة."],["الخطوات","أدخل الإحداثيات المعلومة ثم قيمتي dE و dN بالمتر، فتُنشأ النقطة الجديدة."],["المعادلة","E2 = E1 + dE\nN2 = N1 + dN"],["ملاحظة","dE موجب = شرقا و dN موجب = شمالا."]]},{"g":"COGO","en":"Stakeout (Offset 2-Pts)","hard":true,"dk":"off","p":[["الوظيفة","يحدد نقطة على مسافة Along من P1 باتجاه P2 ثم يزيحها Offset عموديا على الخط."],["الخطوات","1) اضغط Reference P1. 2) اضغط Direction Point P2. 3) أدخل Dist from P1 toward P2 (الافتراضي = طول الخط كله). 4) أدخل Perp Offset بالمتر. فتظهر نقطة بكود SO_OFF."],["اصطلاح الإشارة","Offset موجب (+) = يمين الخط، وسالب (−) = يسار الخط، واليمين يُحسب بالنظر من P1 نحو P2."],["المعادلة","u = (P2 − P1) ÷ |P2 − P1|\nنقطة الناتج = P1 + u × Along + (يمين u) × Offset"]]},{"g":"COGO","en":"Stakeout (Line Sta/Off)","hard":true,"dk":"staoff","p":[["الوظيفة","يحسب نقطة على خط بمعلومية Station (المسافة على امتداد الخط) و Offset (المسافة العمودية جانب الخط)."],["المعادلات","Point = Start + Station × u + Offset × n ، حيث u = اتجاه الخط (unit vector) و n = العمودي عليه."],["ملحوظة","Offset موجب = جانب واحد، سالب = الجانب الآخر (راجع اصطلاح التطبيق)."]]},{"g":"COGO","en":"Offset by Interval (Sta)","hard":true,"dk":"intv","p":[["الوظيفة","ينشئ نقاطا على مسافات Interval متساوية على خط، ويزيحها Offset جانبيا عند الحاجة."],["الخطوات","1) اضغط قرب الخط المطلوب. 2) أدخل Station Interval بالمتر. 3) أدخل Offset (+ يمين / − يسار). تُنشأ النقاط بكود INTV على طبقة POINTS."],["السلوك","تبدأ النقاط من Station 0 وكل Interval حتى نهاية الخط. إذا لم يقسم طول الخط على Interval بالتساوي تُضاف نقطة إضافية عند نهاية الخط تماما، فتكون آخر مسافة أقصر من Interval."],["مثال","Interval = 20 m على خط 100 m يعطي نقاطا عند Station 0 و 20 و 40 و 60 و 80 و 100. وعلى خط 90 m يعطي 0 و 20 و 40 و 60 و 80 ثم نقطة النهاية عند 90."]]},{"g":"COGO","en":"Offset by Target Area","hard":true,"dk":"tarea","p":[["الوظيفة","ينشئ مستطيلا مساحته Target Area مطلوبة، ضلعه الأول هو خط Base Line الذي تختاره."],["الخطوات","1) اضغط قرب Base Line. 2) أدخل Required Area بالمتر المربع. 3) اكتب R لليمين أو L لليسار. يُرسم مستطيل على طبقة DESIGN وتُنشأ نقطتا الركن الجديدتان بكود AREA_COR."],["المعادلة","Width = Required Area ÷ Base Length"],["حدود الأمر","الناتج مستطيل فقط (Line موازٍ بنفس الطول). لا يحسب قطعة غير مستطيلة، فإذا كانت حدود الأرض غير متعامدة فالمساحة الفعلية بين الخطين لن تساوي المطلوب."]]},{"g":"COGO","en":"Perp Drop Pt on Line","hard":true,"dk":"perp","p":[["الوظيفة","ينشئ Foot point: النقطة على الخط التي يسقط عليها العمود من نقطة أخرى."],["الخطوات","1) اضغط Line Start. 2) اضغط Line End. 3) اضغط النقطة المراد إسقاطها. تُنشأ النقطة بكود PERP وتظهر مسافة العمود (Offset) في الرسالة."],["المعادلة","t = ((P − A) · (B − A)) ÷ |B − A|²\nFoot = A + t × (B − A)"],["ملاحظة","الإسقاط على امتداد الخط (Infinite line)، فقد تقع النقطة خارج طرفيه."]]},{"g":"COGO","en":"Station & Offset Query","hard":true,"dk":"staoff","p":[["الوظيفة","لنقطة تضغطها يعطي Station على الخط و Offset العمودي عنه."],["الخطوات","1) اضغط Line Start. 2) اضغط Line End. 3) اضغط نقطة الاستعلام. تظهر نافذة بالقيمتين."],["المبدأ","Station = المسافة من بداية الخط إلى Foot point. Offset = المسافة من النقطة إلى Foot point، وتُكتب Right أو Left بالنظر من Start إلى End."]]},{"g":"COGO","en":"Divide Line (Equal)","hard":false,"dk":"divide","p":[["الوظيفة","يقسم Line إلى n أجزاء متساوية ويضع Point عند كل تقسيم."],["الخطوات","اضغط قرب الخط، ثم أدخل Number of equal segments (2 فأكثر). تُنشأ النقاط بكود DIV وتأخذ Elevation مستوفى بين طرفي الخط."],["مثال","100 m مقسوم إلى 4 أجزاء يعطي نقاطا عند 25 و 50 و 75 m."]]},{"g":"COGO","en":"Line-Line Intersect","hard":true,"dk":"inter","p":[["الوظيفة","يحسب Intersection: نقطة تقاطع خطين ويرسمها بكود INT."],["الخطوات","اضغط أربع نقاط بالترتيب: Line 1 Start ثم Line 1 End ثم Line 2 Start ثم Line 2 End. تظهر إحداثيات E و N للنقطة."],["المبدأ","كل خط يُحسب كخط مستقيم لا نهائي (Extended)، فيعطي التطبيق نقطة التقاطع حتى لو وقعت خارج حدود الضلعين على امتدادهما."],["حالة التوازي","إذا كان الخطان Parallel تظهر رسالة Lines are parallel (No intersection) ولا تُنشأ نقطة."]]},{"g":"COGO","en":"2-Point Resection","hard":true,"dk":"res","p":[["الوظيفة","يحدد موقع Instrument station مجهول من نقطتين معلومتين A و B وبقياس المسافة D1 إلى A و D2 إلى B."],["الخطوات","أدخل E و N للنقطتين، ثم المسافتين D1 و D2، ثم اضغط Solve & Plot. يعطي حلين ويرسمهما: STN_A و STN_B."],["المبدأ","نقطة الجهاز هي تقاطع دائرتين (Circle-Circle intersection): مركز الأولى A ونصف قطرها D1، ومركز الثانية B ونصف قطرها D2. لذلك يوجد حلان متماثلان على جانبي الخط AB."],["أي حل","STN_A يقع على يسار الاتجاه A → B، و STN_B على يمينه. اختر الحل الذي يطابق موقع الجهاز الفعلي في الموقع."],["حدود الأمر","التطبيق يستخدم المسافات فقط (لا زوايا). إذا كانت المسافتان لا تسمحان بتقاطع الدائرتين تظهر رسالة Invalid distances."]]},{"g":"COGO","en":"Z-Interpolate","hard":false,"dk":"zint","p":[["الوظيفة","يحسب Elevation (Z) نقطة تقع على الخط بين نقطتين معلومتي Z."],["الخطوات","1) اضغط النقطة المعلومة الأولى (1st Known Z). 2) اضغط الثانية. 3) اضغط النقطة المراد معرفة منسوبها."],["المعادلة","Z = Z1 + (Z2 − Z1) × (d ÷ D)\nd المسافة من النقطة الأولى، و D الطول الكلي بين النقطتين."]]},{"g":"Field","en":"Traverse","hard":true,"dk":"trav","p":[["الوظيفة","يحسب إحداثيات نقاط Traverse من نقطة بداية ومن Length و Azimuth لكل ضلع، ويوزع Misclosure بطريقة Bowditch."],["المصطلحات","Traverse هو سلسلة نقاط متصلة تقاس أضلاعها. Closed traverse يعود إلى نقطة البداية. Misclosure هو الفرق بين النقطة الأخيرة المحسوبة والنقطة المعلومة."],["الخطوات","1) أدخل E و N لنقطة البداية. 2) أدخل كل ضلع: Length و Azimuth (التطبيق يأخذ Azimuth مباشرة، لا يحسبه من زوايا). 3) فعّل Closed إذا كان المضلع مقفلا. 4) النتيجة: Raw و Adjusted coordinates وMisclosure وPrecision والمساحة."],["المعادلة","ΔE = L × sin(Az) ، ΔN = L × cos(Az)\nLinear misclosure = √(fE² + fN²)\nPrecision = 1 : (Perimeter ÷ Misclosure)"],["Bowditch","تصحيح كل نقطة = Misclosure × (الطول التراكمي حتى النقطة ÷ المحيط Perimeter)، أي يتناسب مع الطول (Proportional to length). هذا ما يطبقه التطبيق في الكود."],["المساحة","تُحسب من الإحداثيات المعدلة بطريقة Shoelace وتُعرض بالمتر المربع وبالفدان (Feddan)."]]},{"g":"Field","en":"Leveling","hard":true,"dk":"level","p":[["الوظيفة","يحسب مناسيب (Elevations) النقاط من قراءات جهاز Level."],["المصطلحات","Backsight (BS) هي القراءة على نقطة معلومة المنسوب. Foresight (FS) هي القراءة على النقطة المطلوبة. HI تعني Height of Instrument."],["المعادلات","HI = Elevation(BM) + BS ، Elevation(new) = HI − FS."],["مثال","BM = 100.000 و BS = 1.500 فيكون HI = 101.500. إذا FS = 0.800 فمنسوب النقطة = 100.700."],["Closing check","في الـ Loop الراجع إلى BM: مجموع BS − مجموع FS = فرق المناسيب، والفرق عن الصفر هو Misclosure."]]},{"g":"Field","en":"Coord Converter","hard":true,"dk":"conv","p":[["الوظيفة","يحول بين Geographic (Latitude, Longitude بالدرجات العشرية) وبين إحداثيات شبكية (Easting, Northing) في نظام تختاره."],["الخطوات","اختر الاتجاه: Lat/Lon → UTM أو UTM → Lat/Lon. اختر نظام الإحداثيات Zone. مع تفعيل AUTO zone يُحسب الـ Zone من خط الطول: Zone = INT((Lon + 180) ÷ 6) + 1. ثم CONVERT. في الاتجاه الأول يمكن PLOT POINT على اللوحة وفتح الموقع في Google Maps."],["المصطلحات","Zone نطاق عرضه 6° (مصر تقع في Zone 35N و 36N). التطبيق يحتوي أيضا أنظمة Egypt Red Belt و Purple Belt (ETM)."],["تنبيه","معاملات Egypt Belts (Ellipsoid و Central meridian و False Easting/Northing) هي القيم المخزنة في التطبيق. لم أتحقق منها من مرجع رسمي، فراجعها مع جهة الرفع المصرية قبل العمل الرسمي."]]},{"g":"Points","en":"Import Points","hard":false,"dk":"imp","p":[["الوظيفة","يستورد نقاطا من ملف (CSV, TXT, ...) ويمنع تكرار النقاط."]]},{"g":"Points","en":"Export Points","hard":false,"dk":"exp","p":[["الوظيفة","يصدر النقاط (المحددة أو الكل) بصيغة تختارها."]]},{"g":"Points","en":"Point Table","hard":false,"dk":"table","p":[["الوظيفة","جدول بكل النقاط في اللوحة داخل نافذة Project Data (N Points): اختيار النطاق، ثم Save و Save As (.scad) و New و Check Dup و Import file و Export CSV، والجدول بأعمدة ID و E و N و Z و Code. لا يوجد مربع بحث ولا تعديل صف داخل الجدول."]]},{"g":"Points","en":"Paste","hard":false,"dk":"imp","p":[["الوظيفة","يلصق نقاطا من نص منسوخ (Paste) ويمنع تكرار النقاط."]]},{"g":"Points","en":"Check Duplicates","hard":false,"dk":"dup","p":[["الوظيفة","يعد النقاط المتكررة (Duplicates) في اللوحة."],["الاستخدام","اضغطه فتظهر رسالة بعدد النقاط المتكررة. النقطتان تُعدّان مكررتين إذا كانت المسافة بينهما أقل من 5 mm."],["ملاحظة","الفحص بالموضع فقط، وليس بالـ ID. الأمر يعد ولا يحذف شيئا."]]},{"g":"Points","en":"Save Points","hard":false,"dk":"exp","p":[["الوظيفة","يحفظ النقاط المحددة أو الكل في ملف على الجهاز."]]},{"g":"Snap","en":"Auto-Snap","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط نقاط العناصر عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","اضغطه لتشغيل أو إيقاف Snap كله. عند إيقافه لا يلتقط شيئا مهما كانت بقية الخيارات مفعلة."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Node","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط Point موجودة عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Node ثم اقترب من نقطة موجودة أثناء الرسم، فيلتقطها بدقة."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Endpoint","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط طرف Line أو Arc عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Endpoint ثم اقترب من طرف خط أو قوس."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Midpoint","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط منتصف Line عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Midpoint ثم اقترب من منتصف الخط."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Center","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط مركز Circle أو Arc عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Center ثم اقترب من الدائرة أو القوس."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Intersection","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط تقاطع عنصرين عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Intersection ثم اقترب من نقطة تلاقي خطين."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Quadrant","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط النقاط الأربع على محيط Circle عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Quadrant ثم اقترب من محيط الدائرة: يلتقط 0° و 90° و 180° و 270°."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Perpendicular","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط النقطة على عنصر التي تصنع زاوية 90° مع الاتجاه عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Perpendicular ثم اقترب من العنصر أثناء رسم خط."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Tangent","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط نقطة المماس على Circle أو Arc عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Tangent ثم اقترب من الدائرة أو القوس أثناء رسم خط."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"Snap","en":"Nearest","hard":false,"dk":"snap","p":[["الوظيفة","Snap يلتقط أقرب نقطة على أي عنصر عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Nearest ثم اضغط قرب أي عنصر، فتقع نقطتك عليه تماما."],["ملاحظة","يظهر مؤشر أخضر عند وجود Snap. فعّل الخيارات من قائمة Snap، وعطّل Auto-Snap لإيقافها كلها."]]},{"g":"GPS","en":"GPS On/Off","hard":false,"dk":"gps","p":[["الوظيفة","يشغل أو يوقف GPS الجهاز."],["الاستخدام","بعد التشغيل انتظر أول قراءة: تظهر في الرسالة الدقة ±m ونظام الإحداثيات. يحاول التطبيق High accuracy أولا ثم يهبط تلقائيا إلى Low accuracy إذا فشل."],["ملاحظة","دقة GPS الهاتف عادة 1 إلى 5 متر وليست Survey-grade. للدقة العالية يلزم RTK receiver."]]},{"g":"GPS","en":"Save GPS Point","hard":false,"dk":"gps","p":[["الوظيفة","يسجل موقع GPS الحالي كـ Point."],["الخطوات","شغّل GPS وانتظر القراءة، ثم اضغط Save GPS Point. تُنشأ نقطة باسم GPS متبوعا برقم = عدد نقاط اللوحة + 1، فإذا كانت اللوحة فيها 5 نقاط تصبح أول نقطة GPS هي GPS6."],["مع Readings","إذا ضبطت عدد Readings أكبر من 1 فالتطبيق يأخذ عدة قراءات ويسجل متوسطها (Average)، ويكتب الكود GPS xN."],["مع Min Accuracy","إذا كانت الدقة الحالية أسوأ من الحد المضبوط لا تُسجل النقطة وتظهر رسالة بذلك."]]},{"g":"GPS","en":"Go to My Location","hard":false,"dk":"gps","p":[["الوظيفة","ينقل العرض إلى موقعك الحالي على اللوحة."],["ملاحظة","يحتاج GPS شغالا وإذنا بالموقع."]]},{"g":"GPS","en":"Min Accuracy","hard":false,"dk":"gps","p":[["الوظيفة","حد أقصى للخطأ (بالمتر) لقبول نقطة GPS."],["الاستخدام","كل ضغطة تنقل القيمة إلى التالية: OFF ثم 2 ثم 5 ثم 10 ثم 20 m ثم OFF. القراءة الأسوأ من الحد المختار لا تُسجل."]]},{"g":"GPS","en":"Auto-Record","hard":false,"dk":"gps","p":[["الوظيفة","يسجل Points تلقائيا كل فترة زمنية أثناء حركتك."],["الاستخدام","كل ضغطة تنقل الفترة إلى التالية: OFF ثم 5 ثم 10 ثم 30 ثم 60 ثانية ثم OFF."],["ملاحظة","مع تفعيل Min Accuracy تُتجاوز القراءات الضعيفة."]]},{"g":"GPS","en":"GPS Test","hard":false,"dk":"gps","p":[["الوظيفة","يفحص GPS: حالة الإذن (Permission) ورمز الخطأ وآخر قراءة."],["الاستخدام","افتحه واضغط اختبار High أو Low accuracy لترى النتيجة، ويمكن نسخ التقرير (Copy) لإرساله عند وجود مشكلة."]]},{"g":"Save / Files / Layers","en":"Save Project","hard":false,"dk":"save","p":[["الوظيفة","يحفظ اللوحة داخل جهازك (في ذاكرة المتصفح) لتُستعاد في المرة القادمة."],["الاستخدام","اضغطه فتظهر رسالة QSAVE: <الاسم> saved at hh:mm:ss، مع تنبيه SAVED / تم الحفظ: <الاسم>، N items (n points) at hh:mm:ss, Where: this device."],["ملاحظة","هذه نسخة داخل التطبيق فقط. لإرسال المشروع أو أخذ نسخة احتياطية خارج التطبيق استخدم Save Project File (.scad)."]]},{"g":"Save / Files / Layers","en":"Save Project File (.scad)","hard":false,"dk":"save","p":[["الوظيفة","يحفظ اللوحة كاملة كملف .scad على الجهاز."],["الخطوات","اكتب اسم الملف ثم OK. يُنزّل الملف إلى Downloads أو تظهر نافذة المشاركة بحسب جهازك."],["ملاحظة","افتح الملف لاحقا من Open File أو Import ليعود المشروع كما كان بنفس العناصر."]]},{"g":"Save / Files / Layers","en":"Import Board (DXF / .scad)","hard":false,"dk":"imp","p":[["الوظيفة","يفتح لوحة من ملف DXF أو .scad."]]},{"g":"Save / Files / Layers","en":"Export Board DXF (AutoCAD)","hard":false,"dk":"exp","p":[["الوظيفة","يصدر اللوحة بصيغة DXF لفتحها في AutoCAD."]]},{"g":"Save / Files / Layers","en":"Export Board PDF","hard":false,"dk":"exp","p":[["الوظيفة","يصدر اللوحة كملف PDF للطباعة."]]},{"g":"Save / Files / Layers","en":"Board Info","hard":false,"dk":"table","p":[["الوظيفة","نافذة للقراءة فقط بملخص اللوحة."],["المحتوى","اسم المشروع (Name) وعدد النقاط (Points) وعدد العناصر (Items) والنطاق الحالي (Zone)."]]},{"g":"Save / Files / Layers","en":"Layers & Selection","hard":false,"dk":"layers","p":[["الوظيفة","يدير Layers: إظهار أو إخفاء مجموعات العناصر، وألوانها."],["الاستخدام","افتح الأمر واختر Layer للتحكم فيه. العناصر الجديدة تذهب لطبقاتها: نقاط في POINTS ومستطيل المساحة في DESIGN مثلا."]]},{"g":"Save / Files / Layers","en":"Labels","hard":false,"dk":"text","p":[["الوظيفة","يظهر أو يخفي Labels النقاط."],["الاستخدام","مثل Toggle Labels. لا يحذف شيئا، فقط يغير ما يُعرض على الشاشة."]]}];
    // Arabic meaning shown beside each command name (Notes only) and beside each technical term in the explanations
    const AR = {"Point (Pick / E,N,Z)":"نقطة","Line (2-Pts / Snap)":"خط","Polyline":"خط متعدد القطاعات","Rectangle (2-Pts)":"مستطيل","Rotated Rect (3-Pts)":"مستطيل مائل","Circle (Center+R)":"دائرة بالمركز ونصف القطر","Circle (2-Pts Dia)":"دائرة بالقطر","Arc (3-Pts)":"قوس","Offset (Parallel)":"إزاحة موازية","Leader Note":"ملاحظة بسهم","Text / Note":"نص / ملاحظة","Text Along Line (2-Pts)":"نص على امتداد خط","Pan / Move View":"تحريك العرض","Move Item":"نقل عنصر","Modify Point (E,N,Z)":"تعديل نقطة","Trim Line":"قص خط","Extend Line":"مد خط","Delete Item / ID Tag":"حذف عنصر / علامة","Toggle Labels":"إظهار أو إخفاء النصوص","Undo":"تراجع","Redo":"إعادة","2D Dist & Azimuth":"مسافة أفقية وسمت","3D Slope Dist & %":"المسافة المائلة والميل","Chainage (Cumul)":"المسافة التراكمية","Angle (3-Pts DMS)":"زاوية بثلاث نقاط","Area":"مساحة","Perp Dist to Line":"المسافة العمودية على خط","Stakeout (Az & Dist)":"توقيع بالسمت والمسافة","Stakeout (Angle & Dist)":"توقيع بالزاوية والمسافة","Stakeout (Delta dE,dN)":"توقيع بفروق الإحداثيات","Stakeout (Offset 2-Pts)":"توقيع بإزاحة عن خط","Stakeout (Line Sta/Off)":"توقيع بمحطة وإزاحة على خط","Offset by Interval (Sta)":"إزاحة بفترات محطات","Offset by Target Area":"إزاحة لمساحة مطلوبة","Perp Drop Pt on Line":"إسقاط نقطة عموديا على خط","Station & Offset Query":"استعلام محطة وإزاحة","Divide Line (Equal)":"تقسيم خط إلى أجزاء متساوية","Line-Line Intersect":"تقاطع خطين","2-Point Resection":"تقاطع عكسي بنقطتين","Z-Interpolate":"استيفاء المنسوب","Traverse":"مضلع (ترافرس)","Leveling":"المناسيب","Grid Volumes":"كميات بالشبكة","Coord Converter":"محول إحداثيات","Import Points":"استيراد نقاط","Export Points":"تصدير نقاط","Point Table":"جدول النقاط","Paste":"لصق","Check Duplicates":"فحص النقاط المكررة","Save Points":"حفظ النقاط","Auto-Snap":"الالتقاط التلقائي","Node":"عقدة","Endpoint":"نقطة نهاية","Midpoint":"نقطة المنتصف","Center":"المركز","Intersection":"التقاطع","Quadrant":"ربع الدائرة","Perpendicular":"عمودي","Tangent":"مماس","Nearest":"الأقرب","GPS On/Off":"تشغيل أو إيقاف GPS","Save GPS Point":"تسجيل نقطة","Go to My Location":"الذهاب إلى موقعي","Min Accuracy":"أدنى دقة","Auto-Record":"تسجيل تلقائي","GPS Test":"اختبار GPS","Save Project":"حفظ المشروع","Save Project File (.scad)":"حفظ ملف المشروع","Import Board (DXF / .scad)":"استيراد لوحة","Export Board DXF (AutoCAD)":"تصدير لوحة DXF","Export Board PDF":"تصدير لوحة PDF","Board Info":"معلومات اللوحة","Layers & Selection":"الطبقات والتحديد","Labels":"النصوص التوضيحية","Copy":"نسخ","Rotate":"تدوير","Mirror":"انعكاس","Scale":"تغيير المقياس","Area of Selected":"مساحة المحدد","Subtract Areas":"طرح المساحات","Area by Coordinates":"مساحة بالإحداثيات","Parcel Table":"جدول القطع","Height / Depth":"الارتفاع / العمق","End Area Volumes":"كميات المقاطع (متوسط المساحتين)","Pick Points":"اختيار نقاط","Boundary":"حدود","Multiple Parcels":"قطع متعددة"};
    const GL = [['Closed traverse', 'مضلع مقفل'], ['Instrument station', 'محطة الجهاز'], ['Formation level', 'المنسوب التصميمي'], ['Existing levels', 'المناسيب الحالية'], ['Central meridian', 'خط الطول المركزي'], ['Slope Distance', 'المسافة المائلة'], ['Base Line', 'خط الأساس'], ['Backsight', 'نقطة المرجع الخلفية'], ['Foresight', 'القراءة الأمامية'], ['Azimuth', 'السمت'], ['Bearing', 'الاتجاه الزاوي'], ['Offset', 'الإزاحة'], ['Station', 'المحطة'], ['Misclosure', 'خطأ القفل'], ['Traverse', 'المضلع'], ['Bowditch', 'طريقة بودتش'], ['Intersection', 'التقاطع'], ['Resection', 'التقاطع العكسي'], ['Stakeout', 'التوقيع على الأرض'], ['Perimeter', 'المحيط'], ['Precision', 'الدقة النسبية'], ['Cut', 'الحفر'], ['Fill', 'الردم'], ['Shrink', 'الانكماش'], ['Swell', 'الانتفاخ'], ['Grid', 'الشبكة'], ['Zone', 'النطاق'], ['Easting', 'الإحداثي الشرقي'], ['Northing', 'الإحداثي الشمالي'], ['Latitude', 'خط العرض'], ['Longitude', 'خط الطول'], ['Ellipsoid', 'المجسم الإهليلجي'], ['Datum', 'النظام المرجعي'], ['Parallel', 'متوازي'], ['Chainage', 'المسافة التراكمية'], ['Elevation', 'المنسوب'], ['Snap', 'الالتقاط'], ['Interval', 'الفترة'], ['Boundary', 'حدود القطعة'], ['Vertex', 'الرأس'], ['Radius', 'نصف القطر'], ['Diameter', 'القطر'], ['Perpendicular', 'العمودي'], ['Tangent', 'المماس'], ['Clockwise', 'مع عقارب الساعة'], ['Cell', 'الخلية'], ['Feddan', 'الفدان'], ['Selection', 'التحديد'], ['Slope', 'الميل']];
    function gloss(text, seen) {
        GL.forEach(g => {
            if (seen[g[0]]) return;
            const re = new RegExp('(?<![A-Za-z_])' + g[0] + '(?![A-Za-z_]|\\s*\\()');
            const m = re.exec(text);
            if (m) { seen[g[0]] = 1; text = text.slice(0, m.index) + g[0] + ' (' + g[1] + ')' + text.slice(m.index + g[0].length); }
        });
        return text;
    }
    function ov() { let o = document.getElementById('scNotes'); if (!o) { o = document.createElement('div'); o.id = 'scNotes'; o.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91000;background:#0d1117;color:#e6edf3;overflow:auto;font-family:system-ui,sans-serif'; document.body.appendChild(o); } o.style.display = 'block'; return o; }
    let fs = 17;
    const bs = 'min-height:48px;padding:0 16px;border-radius:8px;border:1px solid #30363d;background:#21262d;color:#fff;font-size:16px';
    function head(mode) { return '<div style="position:sticky;top:0;background:#010409;border-bottom:1px solid #30363d;padding:8px;display:flex;gap:8px;align-items:center;z-index:2"><button id="scnBack" data-ar="' + (mode === 'root' ? 'إغلاق' : (mode === 'list' ? 'رجوع' : 'ملاحظات')) + '" data-no-i18n="1" style="' + bs + '">' + (mode === 'root' ? '\u2715 Close' : (mode === 'list' ? '\u2190 Back' : '\u2190 Notes')) + '</button><span style="flex:1"></span>' + (mode === 'page' ? '<button id="scnBig" style="' + bs + '">Aa</button>' : '') + '</div>'; }
    // Level 1: the Notes screen holds ONE folder. Level 2: inside the folder, every command. Level 3: the explanation.
    function root() {
        const o = ov();
        o.innerHTML = head('root') + '<div style="padding:14px"><h2 data-ar="ملاحظات" data-no-i18n="1" style="margin:10px 0 12px;font-size:22px">Notes</h2><div id="scnFolder" style="display:flex;justify-content:space-between;align-items:center;min-height:64px;padding:8px 14px;background:#161b22;border:1px solid #30363d;border-radius:10px"><span style="font-size:18px"><svg width="1.1em" height="1em" viewBox="0 0 22 18" style="vertical-align:-0.12em;margin-right:6px"><path d="M1 3a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" fill="#e3b341"/></svg> Notes <span data-ar="(' + N.length + ' أمر)" data-no-i18n="1" style="color:#8b949e;font-size:13px">(' + N.length + ' commands)</span></span><span style="color:#8b949e;font-size:20px">\u203a</span></div></div>';
        o.scrollTop = 0;
        o.querySelector('#scnBack').onclick = () => { o.style.display = 'none'; };
        o.querySelector('#scnFolder').onclick = list;
    }
    function list() {
        const o = ov();
        let h = head('list') + '<div style="padding:10px 14px"><h2 style="margin:10px 0 4px;font-size:22px"><svg width="1.1em" height="1em" viewBox="0 0 22 18" style="vertical-align:-0.12em;margin-right:6px"><path d="M1 3a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" fill="#e3b341"/></svg> Notes</h2><div style="color:#8b949e;font-size:13px;text-align:start">' + N.length + ' commands. Open a command to see its explanation.'
            + '<div dir="rtl" style="font-size:14px;line-height:16px;margin-top:3px;text-align:right">' + N.length + ' \u0623\u0645\u0631. \u0627\u0641\u062a\u062d \u0623\u0645\u0631\u0627 \u0644\u0639\u0631\u0636 \u0634\u0631\u062d\u0647.</div></div><input id="scnQ" placeholder="' + (document.documentElement.getAttribute('data-sc-lang') === 'ar' ? '\u0627\u0628\u062d\u062b \u0639\u0646 \u0623\u0645\u0631' : 'Search a command') + '" dir="ltr" style="width:100%;box-sizing:border-box;margin:10px 0;min-height:44px;padding:0 12px;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:16px">';
        /* v3085 (Main 07:13): the 84 rows all have one shape - an English line and the Arabic line under it, like the
           drawer and the dock. English isolated (dir=ltr + unicode-bidi:isolate), Arabic 14px right-aligned below,
           row exactly 50px (19 + 3 + 16 + 12 padding), nothing wraps and nothing starts on the left. */
        N.forEach((n, i) => { h += '<div data-i="' + i + '" dir="rtl" data-q="' + (n.en + ' ' + (AR[n.en] || '') + ' ' + n.g).toLowerCase().replace(/[&"<>]/g, ' ') + '" style="display:flex;justify-content:space-between;align-items:center;height:50px;box-sizing:border-box;padding:6px 12px;margin:4px 0;background:#161b22;border:1px solid #30363d;border-radius:8px;overflow:hidden"><span style="display:flex;flex-direction:column;min-width:0;flex:1 1 auto">'
            + '<span dir="ltr" style="unicode-bidi:isolate;font-size:16px;line-height:19px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + n.en.replace(/&/g, '&amp;') + '</span>'
            + '<span style="font-size:14px;line-height:16px;margin-top:3px;color:#8b949e;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (AR[n.en] || '') + '</span></span>'
            + '<span style="color:#8b949e;margin-inline-start:8px;flex:0 0 auto">' + (n.hard ? 'detailed \u203a' : '\u203a') + '</span></div>'; });
        o.innerHTML = h + '</div>'; o.scrollTop = 0;
        o.querySelector('#scnBack').onclick = root;
        o.querySelector('#scnQ').oninput = e => { const q = e.target.value.trim().toLowerCase(); o.querySelectorAll('[data-i]').forEach(d => { d.style.display = !q || d.dataset.q.indexOf(q) >= 0 ? 'flex' : 'none'; }); };
        o.querySelectorAll('[data-i]').forEach(d => d.onclick = () => page(+d.dataset.i));
    }
    function page(i) {
        const n = N[i], o = ov();
        let h = head('page') + '<div style="padding:4px 18px 40px;line-height:1.9;font-size:' + fs + 'px"><h2 dir="ltr" style="font-size:' + (fs + 5) + 'px;margin:8px 0">' + n.en.replace(/&/g, '&amp;') + '</h2><div dir="rtl" style="font-size:' + (fs + 1) + 'px;color:#8b949e;text-align:right">' + (AR[n.en] || '') + '</div><div dir="rtl" style="text-align:right;unicode-bidi:plaintext">';
        const MATH = /^(المعادلة|المعادلات|مثال|DMS|Misclosure|Angular check|المبدأ|Multiple Parcels)$/;
        const seen = {};
        n.p.forEach(x => { const isMath = MATH.test(x[0]) && /[=×÷√Σ0-9]/.test(x[1]); const tx = (isMath ? x[1] : gloss(x[1], seen)).replace(/&/g, '&amp;').replace(/</g, '&lt;'); if (MATH.test(x[0]) && /[=×÷√Σ0-9]/.test(x[1])) h += '<div dir="ltr" style="white-space:pre-line;text-align:left;margin:8px 0;padding:8px 10px;background:#161b22;border-left:3px solid #58a6ff;border-radius:4px"><b style="color:#58a6ff">' + x[0] + '</b><br>' + tx + '</div>'; else h += '<p style="margin:8px 0;white-space:pre-line"><b style="color:#58a6ff">' + x[0] + ':</b> ' + tx + '</p>'; });
        h += '</div>' + (D[n.dk] || '') + '</div>';
        o.innerHTML = h; o.scrollTop = 0;
        o.querySelector('#scnBack').onclick = list;
        o.querySelector('#scnBig').onclick = () => { fs = fs >= 26 ? 15 : fs + 3; page(i); };
    }
    window.SC_openNotes = root; window.SC_notesData = N;
})();

// ===== js/numnorm.js =====
// Number normalisation for text import/paste (additive; only touches text that needs it):
// Arabic-Indic and Persian digits, Arabic decimal/thousands marks, quoted thousands separators,
// and comma-decimal files (semicolon-separated, or whitespace-separated).
(function () {
    const prev = window.parseImportedText; if (typeof prev !== 'function') return;
    const DIG = { '\u0660': 0, '\u0661': 1, '\u0662': 2, '\u0663': 3, '\u0664': 4, '\u0665': 5, '\u0666': 6, '\u0667': 7, '\u0668': 8, '\u0669': 9, '\u06F0': 0, '\u06F1': 1, '\u06F2': 2, '\u06F3': 3, '\u06F4': 4, '\u06F5': 5, '\u06F6': 6, '\u06F7': 7, '\u06F8': 8, '\u06F9': 9 };
    window.SC_normNumText = function (raw) {
        let t = String(raw).replace(/[^\s,;\t"\u060C\u061B]+/g, tk => /^[\d\u0660-\u0669\u06F0-\u06F9\u066B\u066C.+\-\u2212]+$/.test(tk) ? tk.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => DIG[c]) : tk) // v274: ids/codes with Arabic digits stay verbatim
            .replace(/\u066B/g, '.').replace(/\u066C/g, '').replace(/\u060C/g, ',').replace(/\u061B/g, ';');
        const num = '[+-]?\\d+(?:,\\d+)?';
        return t.split(/\r?\n/).map(l => {
            // quoted number with thousands separators: "500,000.123"
            l = l.replace(/"([+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?)"/g, (m, g) => g.replace(/,/g, ''));
            // semicolon-separated: commas inside fields are decimal commas
            if (l.indexOf(';') >= 0) return l.split(';').map(f => /^\s*[+-]?\d+,\d+\s*$/.test(f) ? f.replace(',', '.') : f).join(',');
            // whitespace-separated numbers with decimal commas
            if (new RegExp('^\\s*' + num + '(?:\\s+' + num + ')+\\s*$').test(l) && /\d,\d/.test(l)) return l.replace(/[+-]?\d+,\d+/g, tk => /^[+-]?[1-9]\d{0,2},\d{3}$/.test(tk) ? tk.replace(',', '') : tk.replace(',', '.'));
            return l;
        }).join('\n');
    };
    window.parseImportedText = function (raw) {
        let t = raw; try { if (raw && !/<(coordinates|wpt|kml|gpx|LandXML)\b/i.test(raw)) t = window.SC_normNumText(raw); } catch (_) { } // markup (KML, GPX) is text, not number columns
        return prev.call(this, t);
    };
})();

// ===== js/formatsdr.js =====
// SurveyCAD Pro - FORMATSDR v3 import (port of the workbook parser; additive).
// Pure parser: window.SC_FSDR.parseLine(s, state) -> {id,f,g,z,code,fmt} | null
// f = workbook column F, g = column G. For CSV/NEZ/TOPCON/TRIMBLE/RW5/GSI/GEN/KML/NMEA f = Easting-or-lon.
// For SDR20/SDR33 records the first coordinate is the Northing (real SDR order), so e=g, n=f.
(function () {
    const AR = {}, FA = {};
    for (let i = 0; i < 10; i++) { AR[String.fromCharCode(0x660 + i)] = String(i); FA[String.fromCharCode(0x6F0 + i)] = String(i); }
    function val(t) { const m = String(t == null ? '' : t).replace(/\s+/g, '').match(/^[+-]?(\d+\.?\d*|\.\d+)([eEdD][+-]?\d+)?/); return m ? parseFloat(m[0].replace(/[dD]/, 'e')) : 0; }
    function isNum(t) { return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(String(t).trim()); }
    function wtrim(s) { return String(s).replace(/ +/g, ' ').replace(/^ | $/g, ''); }
    // v274: only whole-numeric tokens are converted; ids/codes with Arabic digits (ن١, P١٢, بلك١) stay exactly as typed
    function normDigits(t) { return String(t).replace(/[^\s,;\t"\u060C]+/g, tk => /^[\d\u0660-\u0669\u06F0-\u06F9\u066B\u066C.+\-\u2212eEdD]+$/.test(tk) ? normDigits0(tk) : tk); }
    function normDigits0(t) { let o = ''; for (const ch of t) { if (AR[ch] !== undefined) o += AR[ch]; else if (FA[ch] !== undefined) o += FA[ch]; else if (ch === '\u066B') o += '.'; else if (ch === '\u066C') { } else o += ch; } return o; }
    // v266: a header row carries field names, no numbers-only cells
    function isHeaderRow(t) {
        if (!t || /\d{3}/.test(t)) return false;
        const parts = t.split(/[,\t;]/).map(x => x.trim()).filter(Boolean);
        return parts.length >= 2 && parts.every(x => /^[A-Za-z][A-Za-z0-9 _\/-]{0,14}$/.test(x));
    }
    function isThousands(t, sep, minG) { const a = t.split(sep); if (a.length - 1 < minG) return false; const g = a[0].replace(/^[+-]/, ''); if (!/^\d{1,3}$/.test(g)) return false; return a.slice(1).every(x => /^\d{3}$/.test(x)); }
    function parseNum(tok) {
        let t = String(tok).trim().replace(/[ \u00a0]/g, ''); if (!t) return 0;
        const d = t.lastIndexOf('.'), c = t.lastIndexOf(',');
        if (d > 0 && c > 0) { t = d > c ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(/,/g, '.'); return val(t); }
        if (c > 0) { t = isThousands(t, ',', 1) ? t.replace(/,/g, '') : t.replace(/,/g, '.'); return val(t); }
        if (d > 0) { if (isThousands(t, '.', 2)) t = t.replace(/\./g, ''); return val(t); }
        return val(t);
    }
    function normSpaceCommas(t) { return t.split(' ').map(tok => (tok.includes(',') && !tok.includes('.') && /\d/.test(tok) && /^[0-9,.+\-]+$/.test(tok)) ? tok.replace(/,/g, '.') : tok).join(' '); }
    function isIntTok(t) { const g = t.replace(/^[+-]/, ''); return g.length > 0 && g.length <= 6 && /^\d+$/.test(g); }
    function isStrict(t) { if (!t) return false; let d = 0; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (/\d/.test(ch)) d++; else if (ch === '.' || ch === ',' || ((ch === '+' || ch === '-') && i === 0)) { } else return false; } return d > 0; }
    function csvRejoin(t) {
        let a = t.split(','); if (a.length <= 5) return t;
        let b = a.slice(), i = 1;
        while (i < b.length) { const h = b[i - 1].replace(/^[+-]/, ''); if (h.length > 0 && h.length <= 10 && /^\d+$/.test(h) && /^\d{1,4}$/.test(b[i])) { b[i - 1] += '.' + b[i]; b.splice(i, 1); } else i++; }
        if (b.length <= 5) return b.join(',');
        const joined = a.map(() => false); i = 1;
        while (i < a.length) {
            const tok = a[i];
            const headOk = isIntTok(a[i - 1]) && (a[i - 1].replace(/^[+-]/, '').length <= 3 || joined[i - 1]);
            if (headOk && ((tok.length === 3 && /^\d+$/.test(tok)) || (tok.length >= 5 && /^\d{3}$/.test(tok.slice(0, 3)) && tok[3] === '.' && /^\d+$/.test(tok.slice(4))))) { a[i - 1] += tok; a.splice(i, 1); joined.splice(i, 1); joined[i - 1] = true; } else i++;
        }
        i = 1;
        while (i < a.length && a.length > 5) { const tok = a[i], h = a[i - 1].replace(/^[+-]/, ''); if (h.length > 0 && h.length <= 10 && /^\d+$/.test(h) && /^\d{1,4}$/.test(tok)) { a[i - 1] += '.' + tok; a.splice(i, 1); } else i++; }
        return a.join(',');
    }
    function csvCand(t) { if (t.startsWith('$GPGGA') || t.startsWith('$GNGGA')) return false; if (t.includes('<coordinates>')) return false; if (t.startsWith('--') || t.startsWith('SP,')) return false; if (t.startsWith('OC,') || t.startsWith('GPS,') || t.startsWith('PT=')) return false; if (t.includes(',N ') || t.includes(',N=')) return false; if (t.toUpperCase().startsWith('POINT')) return false; return true; }
    function nikon(t) { const a = t.slice(3).split(','); if (a.length < 3) return t; return [a[0], a[2], a[1]].concat(a.slice(3)).join(','); }
    function prepass(s) {
        s = normDigits(s);
        if (s.startsWith('NK,')) s = nikon(s);
        if (s.includes(';') || s.includes('\t')) s = s.replace(/,/g, '.');
        else if (s.includes(' ') && s.includes(',')) { if (!/\s,|,\s/.test(s)) s = normSpaceCommas(s); }
        else if (s.includes(',')) { if (csvCand(s)) s = csvRejoin(s); }
        return s;
    }
    function nmeaDeg(raw, h) { const v = parseNum(raw), d = Math.floor(v / 100), o = d + (v - d * 100) / 60; return (h === 'S' || h === 'W') ? -o : o; }
    function gsiVal(g) { const i = g.search(/[+-]/); return i >= 0 ? g.slice(i) : g; }
    function gsiNum(g) {
        // GSI word: 2-char WI is already cut, so g = 4 info chars + sign + digits; info char 4 is the unit (Leica GSI manual):
        // 0 = m, last digit 1 mm; 1 = ft, last digit 1/1000 ft; 6 = m, last digit 1/10 mm; 7 = ft, last digit 1/10000 ft; 8 = m, last digit 1/100 mm
        if (g.charAt(3) !== '0') { (window.SC_gsiUnits = window.SC_gsiUnits || new Set()).add(g.charAt(3)); } // v299: a unit other than 0 (m, last digit 1 mm) is named in the import message
        const sg = g.includes('-') ? -1 : 1, u = g.charAt(3), D = { '0': [1000, 1], '1': [1000, 0.3048], '6': [10000, 1], '7': [10000, 0.3048], '8': [100000, 1] }[u] || [1000, 1];
        const v = val(gsiVal(g).replace(/\D/g, '')) / D[0];
        return sg * (D[1] === 1 ? v : v * D[1]);
    }
    function gsiText(g) { let t = gsiVal(g).replace(/^[+-]/, '').replace(/[^\p{L}\p{N}_.\-\/\\:()#@+*&%,;'"=<>!?$ ]/gu, '').replace(/ {2,}/g, ' ').trim(); while (t.startsWith('0') && t.length > 1) t = t.slice(1); return t; }
    function rwTok(t, m) { let i = t.indexOf(m); if (i < 0) return ''; i += m.length; let j = t.indexOf(',', i); if (j < 0) j = t.length; return t.slice(i, j).trim(); }
    function kvField(t, idx) { const a = t.split(','); if (idx < a.length) { let v = a[idx].trim(); if (v.includes('=')) v = v.split('=').slice(1).join('=').trim(); return v; } return ''; }
    function kvVal(t, k) { for (const part of t.split(',')) { let v = part.trim(); if (v.startsWith(k)) { v = v.slice(k.length).trim(); if (v.startsWith('=')) v = v.slice(1).trim(); return v; } } return ''; }
    function stripZ(p) { while (p.startsWith('0') && p.length > 1) p = p.slice(1); return p; }
    function mid(s, a, n) { return n === undefined ? s.slice(a - 1) : s.substr(a - 1, n); }
    function newState() { return { N: 0, E: 0, Z: 0, HI: 0, HT: 0, bsAz: 0, hasStn: false, hasBs: false }; }
    function parseLine(s0, st) {
        st = st || newState();
        let s = String(s0 || '').replace(/[\r\n]/g, '').trim(); if (!s) return null;
        if (/^(#|\/\/)/.test(s)) return null; // v263c: a comment row is not a point on any route
        if (/^\*11/.test(s)) s = s.slice(1); // GSI blocks may start with '*'
        s = prepass(s);
        let p = '', nV = 0, eV = 0, zV = 0, code = '', fmt = '', ok = false, gNo = '';
        const hdr = s.slice(0, 2);
        if (['00', '01', '06', '10', '13'].includes(hdr) && !/[,;\t]/.test(s)) return null;
        // CSV (original)
        if ((s.includes(',') || s.includes(';') || !s.includes('\t')) && !/^\$G[NP]GGA/.test(s) && !s.includes('<coordinates>') && !s.startsWith('--') && !s.startsWith('SP,') && !s.includes(',N ') && !s.toUpperCase().startsWith('POINT')) {
            const cc = s.replace(/;/g, ',').replace(/\t/g, ',').split(',');
            if (cc.length === 3 && /^\s*(?:[+-]?\d+\.\d+|[+-]?\d{5,})\s*$/.test(cc[0]) && isNum(cc[1]) && isNum(cc[2])) {
                fmt = 'ENZ'; p = ''; nV = val(cc[0]); eV = val(cc[1]); zV = val(cc[2]); ok = true; // bare E,N,Z: no id column, none invented
            } else if (cc.length >= 4 && /^[+-]?\d{1,6}$/.test(cc[1].trim()) && isNum(cc[2]) && isNum(cc[3]) && Math.abs(val(cc[2])) >= 1000 && Math.abs(val(cc[3])) >= 1000) {
                // v263+2 (Main 05:23, item 5): a small whole number in column 2 cannot be a coordinate when columns 3
                // and 4 are both coordinate-sized, so the point number is column 2 and E/N stay in columns 3 and 4.
                // Before, column 2 was read as the easting (E 1) and the point landed in the wrong place.
                fmt = 'CSV'; p = cc[1].trim(); nV = val(cc[2]); eV = val(cc[3]); if (cc.length >= 5) zV = val(cc[4]); if (cc.length >= 6) code = cc[5].trim(); ok = true;
            } else if (cc.length >= 3 && isNum(cc[1]) && isNum(cc[2])) {
                fmt = 'CSV'; p = cc[0].trim(); nV = val(cc[1]); eV = val(cc[2]); if (cc.length >= 4) zV = val(cc[3]); if (cc.length >= 5) code = cc[4].trim(); ok = true;
            }
        }
        // SDR
        if (!ok && ['02', '03', '07', '08', '09'].includes(hdr)) {
            const noSp = !s.includes(' ');
            // v263+2 (Main 05:23, item 3): a 03 record is an observation/height record, never a point, with or without
            // spaces. Before, a spaced 03 line fell through to the numeric scan and became a bogus extra point.
            // v274 (Main 19:45): SDR33 with 16-character fields that contain spaces (right-aligned numbers) is read BY POSITION, the layout
            // GeoEasy's SDR reader uses: 02 = id@4, N@20, E@36, Z@52, instrument height@68, code@84; 03 = target height@4; 07 = ids, then the
            // back azimuth in degrees in the last numeric field; 09 = station@4, target@20, slope distance@36, zenith@52, horizontal angle@68, code@84.
            // Before, these lines were only read when they had no spaces, so they fell into the token scan (code "1.500STN1", 07 and 09 turned into points).
            const W = o => s.length > o ? s.substr(o, 16).trim() : '';
            const sNum = t => /^[+-]?\d+(\.\d+)?$/.test(t);
            const wideOk = !noSp && s.length >= 36 && /^\d\d[A-Z0-9]{2}/.test(s);
            // v299 (Main): a 02 record whose id runs past its 16-character field (the id touches the N field and the N field is not a number) is REFUSED with its length and id, never read as a point with a mangled id and wrong E/N.
            if (hdr === '02' && s.length >= 36 && /^02[A-Z0-9]{2}/.test(s) && (s.slice(4).trim().split(/\s+/)[0] || '').length > 16) { (window.SC_sdrLongIds = window.SC_sdrLongIds || []).push({ len: s.length, id: s.slice(4).trim().split(/\s+/)[0].slice(0, 24) }); window.SC_sdrLongSeen = true; return null; }
            if (hdr === '03' && !noSp && s.length <= 20 && sNum(W(4))) { st.HT = val(W(4)); return null; }
            if (hdr === '07' && wideOk && s.length >= 52 && s.charAt(51) !== ' ' && sNum(W(36))) {
                // v276: 07 = station@4, backsight@20, backsight azimuth@36, circle reading@52 (when present). Direction of a 09 = azimuth + (Hz - circle reading).
                const circ = (s.length >= 68 && s.charAt(67) !== ' ' && sNum(W(52))) ? val(W(52)) : 0;
                if (st.hasStn) { st.bsAz = (val(W(36)) - circ) * Math.PI / 180; st.hasBs = true; }
                return null;
            }
            if (hdr === '09' && wideOk && s.length >= 84 && sNum(W(36)) && sNum(W(52)) && sNum(W(68)) && st.hasStn) {
                if (!st.hasBs) { window.SC_sdrNoBs = (window.SC_sdrNoBs || 0) + 1; return null; } // no backsight azimuth: the direction is unknown, nothing is invented
                fmt = 'SDR33'; p = stripZ(W(20)); code = s.length > 84 ? s.substr(84).trim() : '';
                const sd = val(W(36)), va = val(W(52)) * Math.PI / 180, hz = val(W(68)) * Math.PI / 180;
                const hd = sd * Math.sin(va), az = st.bsAz + hz;
                nV = st.N + hd * Math.cos(az); eV = st.E + hd * Math.sin(az); zV = st.Z + st.HI + sd * Math.cos(va) - st.HT; ok = true;
            }
            if (!ok && hdr === '02' && wideOk && s.length >= 52 && s.charAt(35) !== ' ' && s.charAt(51) !== ' ' && sNum(W(20)) && sNum(W(36)) && sNum(W(52))) {
                fmt = 'SDR33'; p = stripZ(W(4)); nV = val(W(20)); eV = val(W(36)); zV = val(W(52)); st.HI = sNum(W(68)) ? val(W(68)) : 0;
                code = s.length > 84 ? s.substr(84).trim() : ''; st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; ok = true;
            }
            if (ok) { /* wide record done */ } else
            if (hdr === '03') { if (s.length >= 14 && noSp) st.HT = val(mid(s, 5, 10)); return null; }
            if (hdr === '07' && s.length >= 34 && noSp && st.hasStn) {
                const bsN = val(mid(s, 13, 10)), bsE = val(mid(s, 23, 10)); const obs = s.length >= 44 ? val(mid(s, 33, 10)) : 0;
                const dN = bsN - st.N, dE = bsE - st.E;
                if (dN !== 0 || dE !== 0) { st.bsAz = Math.atan2(dE, dN) - obs * Math.PI / 180; st.hasBs = true; }
                return null;
            }
            if (hdr === '09' && s.length >= 42 && noSp && st.hasStn) {
                fmt = 'SDR20'; p = stripZ(mid(s, 9, 4).trim());
                const sd = val(mid(s, 13, 10)), va = val(mid(s, 23, 10)), hz = val(mid(s, 33, 10));
                if (s.length >= 43) code = mid(s, 43).trim();
                const hd = sd * Math.sin(va * Math.PI / 180), az = st.bsAz + hz * Math.PI / 180;
                nV = st.N + hd * Math.cos(az); eV = st.E + hd * Math.sin(az); zV = st.Z + st.HI + sd * Math.cos(va * Math.PI / 180) - st.HT; ok = true;
            }
            if (!ok) {
                // v263+2 (Main 05:23, item 1): SDR33 fields are separated by runs of spaces, so the point id may be 16 or
                // 20 characters (or any width) and the coordinates still land where the file says. The fixed offsets
                // (id 5..21, N 21..37, E 37..53) cut a 20-character id to 16 and pushed its last 4 characters into the
                // northing (E 7890723575, N 0.1233356922). The id is the first run of non-space characters.
                const gapTk = (s.charAt(4) !== ' ' && / {2,}/.test(s.slice(4))) ? s.slice(4).split(/ {2,}/).map(x => x.trim()).filter(x => x.length) : null;
                const gapOk = !!(gapTk && gapTk.length >= 3 && isNum(gapTk[1]) && isNum(gapTk[2]) && Math.abs(val(gapTk[1])) >= 1000);
                if (gapOk) {
                    fmt = 'SDR33'; p = stripZ(gapTk[0]); nV = val(gapTk[1]); eV = val(gapTk[2]);
                    const zt = gapTk.length >= 4 ? /^([+-]?\d+(?:\.\d+)?)\s*(.*)$/.exec(gapTk[3]) : null;
                    if (zt) { zV = val(zt[1]); code = (zt[2] + ' ' + gapTk.slice(4).join(' ')).trim(); }
                    else if (gapTk.length >= 4) code = gapTk.slice(3).join(' ').trim();
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                } else if (s.length >= 38 && noSp) {
                    fmt = 'SDR20'; p = stripZ(mid(s, 5, 4).trim()); nV = val(mid(s, 9, 10)); eV = val(mid(s, 19, 10)); zV = val(mid(s, 29, 10));
                    if (hdr === '02' && s.length >= 39) st.HI = val(mid(s, 39, 10));
                    if (hdr === '02' && s.length >= 49) code = mid(s, 49).trim();
                    if (hdr === '08' && s.length >= 39) code = mid(s, 39).trim();
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                } else if (s.length >= 52 && s.includes('    ')) {
                    fmt = 'SDR33'; p = stripZ(mid(s, 5, 16).trim()); nV = val(mid(s, 21, 16).trim()); eV = val(mid(s, 37, 16).trim());
                    if (s.length >= 53) zV = val(mid(s, 53, 16).trim());
                    if (hdr === '08' && s.length >= 69) code = mid(s, 69, 16).trim();
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                } else {
                    fmt = 'SDR33'; const body = mid(s, 5).trim(); const nums = []; let cur = '';
                    for (let i = 0; i < body.length; i++) {
                        const ch = body[i];
                        if (/[0-9.\-]/.test(ch)) {
                            if (ch === '.' && cur.includes('.')) { const at = cur.indexOf('.') + 3; if (at < cur.length) { nums.push(val(cur.slice(0, at))); cur = cur.slice(at); } }
                            cur += ch;
                        } else {
                            if (cur.length > 0 && cur.includes('.')) nums.push(val(cur));
                            else if (cur.length > 0 && p.length === 0) p = cur;
                            else if (cur.length === 0 && /[A-Za-z]/.test(ch)) { code = body.slice(i).trim(); cur = ''; break; }
                            cur = '';
                        }
                    }
                    if (cur.length > 0 && cur.includes('.') && !code) nums.push(val(cur));
                    if (p.length === 0 && nums.length >= 1) { const fs = wtrim(body).split(' ')[0], dp = fs.indexOf('.') + 1; if (dp > 4) { p = fs.slice(0, 3); nums[0] = val(fs.slice(3)); } }
                    p = stripZ(p);
                    if (nums.length >= 2) { nV = nums[0]; eV = nums[1]; } if (nums.length >= 3) zV = nums[2];
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                }
            }
        }
        // TAB CSV
        if (!ok && s.includes('\t')) { const tc = s.split('\t'); if (tc.length >= 3 && !isNum(tc[0].trim()) && isNum(tc[1].trim()) && isNum(tc[2].trim())) { fmt = 'CSV'; p = tc[0].trim(); nV = parseNum(tc[1]); eV = parseNum(tc[2]); if (tc.length >= 4) zV = parseNum(tc[3]); if (tc.length >= 5) code = tc[4].trim(); ok = true; } }
        if (!ok && /^\$G[NP]GGA/.test(s)) {
            const nm = s.split(',');
            if (nm.length >= 10 && isNum(nm[2]) && isNum(nm[4])) { fmt = 'NMEA'; code = 'WGS84'; nV = nmeaDeg(nm[4], nm[5]); eV = nmeaDeg(nm[2], nm[3]); zV = parseNum(nm[9]); p = 'GPS-' + nm[1].trim(); if (p === 'GPS-') p = 'GPS'; ok = true; } else return null;
        }
        if (!ok && s.includes('<coordinates>')) {
            const k1 = s.indexOf('<coordinates>') + 13, k2 = s.indexOf('</coordinates>');
            if (k2 > k1) { const kc = s.slice(k1, k2).trim().replace(/ /g, ',').split(','); if (kc.length >= 2 && isNum(kc[0]) && isNum(kc[1])) { fmt = 'KML'; code = 'WGS84'; nV = parseNum(kc[0]); eV = parseNum(kc[1]); if (kc.length >= 3) zV = parseNum(kc[2]); p = 'KML'; ok = true; } }
            if (!ok) return null;
        }
        if (!ok && s.startsWith('11') && s.includes(' 8')) {
            let gP = '', gE = '', gN = '', gH = '', gC = '';
            // v263+2 (Main 05:17, row 5): a GSI text word may contain spaces ("41..00+MH COVER"). A new word starts only
            // when a token looks like a word index (two digits, four info characters, then a sign); anything else belongs
            // to the word before it, so the code keeps its spaces instead of being cut at the first one.
            const gw = []; wtrim(s).split(' ').forEach(t => { if (!t) return; if (!gw.length || /^\d{2}[^ ]{4}[+\-]/.test(t)) gw.push(t); else gw[gw.length - 1] += ' ' + t; });
            gw.forEach(tok => { if (tok.length >= 8) { /* v274 (Main 18:12): short GSI words (WI + 4 info + sign + 1..3 digits) are words too */ const wi = tok.slice(0, 2), gv = tok.slice(2); if (wi === '11') { gP = gsiText(gv); gNo = gv.slice(0, 4).replace(/\D/g, ''); } else if (wi === '81') gE = gv; else if (wi === '82') gN = gv; else if (wi === '83') gH = gv; else if (wi === '41' || wi === '42' || wi === '43' || wi === '71') gC = gsiText(gv); } });
            if (gE && gN) { fmt = 'GSI'; p = gP; code = gC; nV = gsiNum(gE); eV = gsiNum(gN); if (gH) zV = gsiNum(gH); ok = true; } else return null;
        }
        if (!ok && s.startsWith('--')) return null;
        if (!ok && /^GS,PN/i.test(s)) return null; // Carlson RW5 GS point lines: the dedicated GS parser (importplus) reads the point number and code
        if (!ok && (s.startsWith('OC,') || s.startsWith('GPS,'))) {
            const rwP = rwTok(s, 'PN') || rwTok(s, 'OP'), rwN = rwTok(s, 'N ') || rwTok(s, 'LA'), rwE = rwTok(s, 'E ') || rwTok(s, 'LO');
            if (rwN && rwE) { fmt = 'RW5'; p = rwP; nV = parseNum(rwE); eV = parseNum(rwN); const z = rwTok(s, 'EL'); if (z) zV = parseNum(z); if (s.includes('LA')) code = 'WGS84'; ok = true; } else return null;
        }
        if (!ok && s.startsWith('SP,')) {
            const sp = s.slice(3).split(',');
            if (sp.length >= 4 && isNum(sp[1].trim()) && isNum(sp[2].trim())) { fmt = 'TOPCON'; p = sp[0].trim(); nV = parseNum(sp[2]); eV = parseNum(sp[1]); zV = parseNum(sp[3]); if (sp.length >= 5) code = sp[4].trim(); ok = true; } else return null;
        }
        if (!ok && (s.startsWith('PT=') || s.includes(',N ') || s.includes(',N='))) {
            const kP = kvField(s, 0), kN = kvVal(s, 'N'), kE = kvVal(s, 'E'), kZ = kvVal(s, 'Z') || kvVal(s, 'EL'), kC = kvVal(s, 'CD');
            if (kN && kE) { const tn = parseNum(kN), te = parseNum(kE); if (tn !== 0 || te !== 0) { fmt = 'TRIMBLE'; p = kP; code = kC; nV = te; eV = tn; if (kZ) zV = parseNum(kZ); ok = true; } }
            if (!ok) return null;
        }
        if (!ok && s.includes(' ')) {
            const a = wtrim(s).split(' ');
            if (st.penz && a.length >= 4 && /^\d{1,9}$/.test(a[0]) && isNum(a[1]) && isNum(a[2]) && isNum(a[3])) { fmt = 'PENZ'; p = a[0]; nV = val(a[1]); eV = val(a[2]); zV = val(a[3]); code = a.slice(4).join(' '); ok = true; }
            else             if (a.length >= 4 && /^[+-]?\d{1,6}$/.test(a[0]) && /^[+-]?\d{5,}(?:\.\d+)?$/.test(a[1]) && isNum(a[2])) { fmt = 'CSV'; p = a[0]; nV = val(a[1]); eV = val(a[2]); zV = isNum(a[3]) ? val(a[3]) : 0; code = a.slice(isNum(a[3]) ? 4 : 3).join(' '); ok = true; } // ID E N Z [code]
            else if (a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2])) { fmt = 'NEZ'; eV = val(a[0]); nV = val(a[1]); zV = val(a[2]); p = a[3]; if (a.length >= 5) code = a[4]; ok = true; }
        }
        if (!ok) {
            const ga = wtrim(s.replace(/[;\t,]/g, ' ')).split(' ');
            const nums = [], txts = []; ga.forEach((tk, i) => (isStrict(tk) ? nums : txts).push(i));
            if (nums.length >= 4 && txts.length === 0 && /^\d{1,5}$/.test(ga[nums[0]]) && (Math.abs(parseNum(ga[nums[1]])) >= 1000 || Math.abs(parseNum(ga[nums[2]])) >= 1000)) {
                p = ga[nums[0]]; nV = parseNum(ga[nums[1]]); eV = parseNum(ga[nums[2]]); zV = parseNum(ga[nums[3]]); fmt = 'PENZ'; ok = true;
            } else if (nums.length >= 3) {
                const v1 = parseNum(ga[nums[0]]), v2 = parseNum(ga[nums[1]]), v3 = parseNum(ga[nums[2]]);
                if (txts.length) p = ga[txts[0]]; if (txts.length > 1) code = ga[txts[1]];
                if (txts.length && txts[0] > nums[2]) { nV = v2; eV = v1; } else { nV = v1; eV = v2; }
                zV = v3; fmt = 'GEN'; ok = true;
            }
        }
        if (!ok) return null;
        if (nV === 0 && eV === 0) return null;
        return { id: p, f: nV, g: eV, z: Math.round(zV * 1000) / 1000, code, fmt, gno: gNo };
    }
    window.SC_FSDR = { parseLine, newState, parseNum, normDigits, prepass };
    // ---- app hook: lines this parser accepts become points; everything else goes to the previous importer
    const prev = window.parseImportedText;
    if (typeof prev !== 'function' || typeof entities === 'undefined') return;
    window.parseImportedText = function (raw) {
        if (!raw || !raw.trim() || raw.includes('<coordinates>') || /<wpt\b/.test(raw) || window.SC_FSDR_OFF) return prev(raw);
        { const cl = raw.split(/\r\n|\r|\n/).filter(l => /^\s*(#|\/\/)/.test(l)).length; if (cl) { window.SC_commentLines = (window.SC_commentLines || 0) + cl; raw = raw.split(/\r\n|\r|\n/).filter(l => !/^\s*(#|\/\/)/.test(l)).join('\n'); } } // v263c: comment rows never disqualify the whole-file column rule and never reach the per-line parser
        { // v274 (Main 18:19): a tab-delimited file with decimal commas ("500000,123"): the tab is the delimiter, so a numeric token digits,comma,digits is a decimal. Done for the whole file before the column rule sees it (it read the comma token as text: id=MH, N=1).
          const tl = raw.split(/\r\n|\r|\n/).filter(l => l.trim()); if (tl.length && tl.every(l => l.includes('\t') && l.indexOf(';') < 0)) raw = raw.split(/\r\n|\r|\n/).map(l => l.split('\t').map(c => /^\s*[+-]?\d+,\d+\s*$/.test(c) ? c.trim().replace(',', '.') : c).join('\t')).join('\n');
        }
        { // v274 (Main 18:07): comma-delimited rows with MORE fields than a point can have (ID,E,N,Z,code,+1) are ambiguous: a decimal comma
          // ("500000,123") looks like a delimiter, and the old width heuristic joined the wrong pieces silently (E 500010, N 5, code "25").
          // Nothing is guessed: those rows are refused with their row number and field count; the other rows import as before.
          // A header with at least as many columns as the row makes it unambiguous. Semicolon / tab / space files are not touched.
          const rl = raw.split(/\r\n|\r|\n/); const nz = rl.map((l, i) => ({ l: l.trim(), i: i + 1 })).filter(o => o.l);
          const csvLike = nz.length && nz.every(o => o.l.includes(',') && !o.l.includes(';') && !o.l.includes('\t') && !/^(\$G[NP]GGA|--|SP,|OC,|GPS,|PT=|NK,|POINT|GS,|<|\{|\[)/i.test(o.l) && !/,N[ =]/.test(o.l) && !/^\*?11\d{4}[+\-]/.test(o.l));
          if (csvLike && !(window.SC_FSDR_OFF)) {
              const f0 = normDigits(nz[0].l).split(','); const hasHdr = f0.length >= 3 && !/\d/.test(f0[0]) && /[A-Za-z\u0600-\u06FF]/.test(f0.slice(0, 4).join(''));
              const lim = hasHdr ? Math.max(6, f0.length) : 6;
              const bad = nz.filter((o, ix) => !(hasHdr && ix === 0) && normDigits(o.l).split(',').length > lim);
              if (bad.length) {
                  const bs = new Set(bad.map(o => o.i)); const okRows = rl.filter((l, i) => !bs.has(i + 1));
                  const first = bad[0], fc = normDigits(first.l).split(',').length;
                  const msg = 'AMBIGUOUS CSV: row ' + first.i + ' has ' + fc + ' fields (max ' + lim + '); a decimal comma looks like a delimiter. ' + bad.length + ' row' + (bad.length === 1 ? '' : 's') + ' not imported. Use ; or a header row, or a dot decimal.';
                  window.SC_csvAmbig = { rows: bad.map(o => o.i), first: first.i, fields: fc };
                  try { cmdPrompt.innerText = msg; if (window.SC_toast) SC_toast(msg, 12000); } catch (_) { }
                  if (bad.length === nz.length) { try { closeModal(); } catch (_) { } return; }
                  raw = okRows.join('\n');
              }
          }
        }
        { // v274 (Main 19:12): a header-less comma file with 4+ fields whose FIRST column holds a coordinate-sized decimal (500000.123) is not ID,E,N,Z,Code. The order is unconfirmed, so nothing is imported and nothing is guessed.
          const rl2 = raw.split(/\r\n|\r|\n/).map((l, i) => ({ l: l.trim(), i: i + 1 })).filter(o => o.l);
          const csv2 = rl2.length && rl2.every(o => o.l.includes(',') && !o.l.includes(';') && !o.l.includes('\t') && !/^(\$G[NP]GGA|--|SP,|OC,|GPS,|PT=|NK,|POINT|GS,|<|\{|\[)/i.test(o.l) && !/,N[ =]/.test(o.l) && !/^\*?11\d{4}[+\-]/.test(o.l));
          if (csv2) {
              const hdr2 = (() => { const f0 = normDigits(rl2[0].l).split(','); return f0.length >= 3 && !/\d/.test(f0[0]) && /[A-Za-z\u0600-\u06FF]/.test(f0.slice(0, 4).join('')); })();
              const sus = hdr2 ? [] : rl2.filter(o => { const fs = normDigits(o.l).split(','); return fs.length >= 4 && /^[+-]?\d+\.\d+$/.test(fs[0].trim()) && Math.abs(parseFloat(fs[0])) >= 1000; });
              if (sus.length) {
                  const msg = 'CSV: column order unconfirmed - row ' + sus[0].i + ' starts with ' + normDigits(sus[0].l).split(',')[0].trim() + ' (looks like a coordinate, not a point id). Nothing imported. Add a header row (ID,E,N,Z,Code) or use Text Options to set the column order. / ترتيب الأعمدة غير مؤكد: لم يُستورد شيء، أضف صف عناوين أو حدد الترتيب من Text Options';
                  window.SC_csvOrderRefused = { rows: sus.length, first: sus[0].i };
                  try { cmdPrompt.innerText = msg; if (window.SC_toast) SC_toast(msg, 12000); } catch (_) { }
                  return;
              }
          }
        }
        { // v274 (Main 12:24, decision A): a GSI file of raw observations (words 21/22/31 = Hz/V/SD, 87/88 = heights) has
          // NO coordinates. Reading those words as E/N corrupted two real Leica files (measured: id took the raw word,
          // E=21.024). Refuse the whole file with a clear message. Only the known GSI8 coordinate layout (81../82../83..)
          // proceeds; a GSI16 word layout (3-digit info block) is refused too, never guessed.
          const gl = raw.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);
          const wCount = l => (l.match(/(?:^|\s)\*?\d{2}[.0-9]{4}[+-]/g) || []).length;
          const gsiLines = gl.filter(l => wCount(l) >= 2);
          if (gsiLines.length && gsiLines.length * 2 >= gl.length) {
              const hasGsi8Coord = gsiLines.some(l => /(?:^|\s)\*?8[123]\.\.[.0-9]{2}[+-]/.test(l));
              if (!hasGsi8Coord) {
                  window.SC_gsiObs = (window.SC_gsiObs || 0) + gsiLines.length;
                  try { closeModal(); } catch (_) {}
                  cmdPrompt.innerText = 'GSI: observations (Hz/V/Distance) or unsupported word layout - nothing imported';
                  return;
              }
              else { // v274 (Main 15:15): a GSI file WITH coordinate words (81/82): only the lines that carry them are points. Observation-only lines (Hz/V/Distance) and station-setup lines (84/85/86) were being read as E/N by the generic column parser (E=21.322, N=22.322 / 25.342, 84): they are skipped and counted, never invented
                  const hasXY = l => /(?:^|\s)\*?81\.\.[.0-9]{2}[+-]/.test(l) && /(?:^|\s)\*?82\.\.[.0-9]{2}[+-]/.test(l);
                  const keepL = gl.filter(l => !wCount(l) || hasXY(l)), dropL = gl.filter(l => wCount(l) && !hasXY(l));
                  if (dropL.length) { window.SC_gsiSkipped = dropL.length; raw = keepL.join('\n'); window.SC_gsiSkipNote = ' | ' + dropL.length + ' GSI line' + (dropL.length === 1 ? '' : 's') + ' without E/N (81/82) skipped (observations or station setup)'; }
              }
          }
        }
        const st = newState(), keep = [], add = []; let n = 0; let recSkip = 0; let hdrSkip = 0, dupSkip = 0, dupId = 0; const dupIdNames = [];
        { // space-separated files without commas: ONE column rule for the whole file. A clear rule imports; an unclear one asks.
            const rowsAll = raw.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);
            // v274 (Main 12:25): one uniform delimiter for the whole file - comma, semicolon, tab or space
            const mixTab = rowsAll.every(l => l.includes('\t')), mixCo = rowsAll.every(l => l.includes(',')), mixSe = rowsAll.every(l => l.includes(';')), mixSp = rowsAll.some(l => l.includes(' '));
            const uDelim = mixSe ? ';' : (mixTab && !mixSp) ? '\t' : mixTab ? '\t' : mixCo ? ',' : (!mixCo && mixSp) ? ' ' : ''; /* v274 (Main 18:19): a tab or semicolon on every row is THE delimiter; a comma then is a decimal comma (it made id=MH, N=1 on tab files with decimal commas) */
            if (rowsAll.length && rowsAll.length <= 20000 && uDelim) {
                const R0 = rowsAll.map(l => normDigits(l).split(uDelim === ' ' ? /\s+/ : uDelim).map(x => x.trim()).filter(x => x !== ''));
                let R = R0, ROLES = null;
                { // v274 (Main 12:25): a header row names the columns - read by name, any order; synonyms incl. X/Y and Lat/Long
                    const hrole = t => { t = String(t).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, '');
                        if (/^(no|num|number|id|pt|pnt|point|pointid|ptid|p|name|pointno|sr|serial|\u0631\u0642\u0645|\u0627\u0644\u0631\u0642\u0645)$/.test(t)) return 'id';
                        if (/^(e|east|easting|x)$/.test(t)) return 'e';
                        if (/^(n|north|northing|y)$/.test(t)) return 'n';
                        if (/^(lat|latitude)$/.test(t)) return 'lat';
                        if (/^(lon|long|longitude)$/.test(t)) return 'lon';
                        if (/^(z|h|el|elev|elevation|height|alt|\u0627\u0631\u062a\u0641\u0627\u0639)$/.test(t)) return 'z';
                        if (/^(code|desc|description|remark|remarks|note|notes|feature|\u0643\u0648\u062f|\u0648\u0635\u0641)$/.test(t)) return 'code';
                        return '?'; };
                    const H = R0[0].map(hrole), known = H.filter(x => x !== '?');
                    if (R0.length > 1 && known.length >= 3 && new Set(known).size === known.length && ((H.includes('e') && H.includes('n')) || (H.includes('lat') && H.includes('lon')))) { ROLES = H; R = R0.slice(1); }
                    if ((uDelim === ',' || uDelim === ';') && R0.some(a => a.length < 3)) { R = [['decimal-comma?']]; ROLES = null; } // a decimal-comma file is left to the line parsers
                }
                const mk = (f) => R.map((a, i) => f(a, i));
                const pushAll = (pts, tag) => { saveHistory(); pts.forEach(p => entities.push(Object.assign({ type: 'point', layer: 'POINTS', fmt: tag }, p))); try { closeModal(); } catch (_) { } try { zoomExtents(); render(); } catch (_) { } cmdPrompt.innerText = 'IMPORTED ' + pts.length + (pts.length === 1 ? ' POINT' : ' POINTS') + ' [' + tag + ']' + (window.SC_commentLines ? ' | ' + window.SC_commentLines + ' comment line(s) skipped' : ''); { try { const _zwL = (pts.length ? entities.slice(-pts.length) : []); const _zwP = (window.scZoneOutWarn ? scZoneOutWarn(_zwL, entities.slice(0, entities.length - pts.length)) : ''); if (_zwP && String(cmdPrompt.innerText || '').indexOf('WARNING: coordinates') < 0) cmdPrompt.innerText = String(cmdPrompt.innerText || '') + ' | ' + _zwP; } catch (e) { } } };
                if (ROLES) { // header said which column is which - no guessing
                    const gi = k => ROLES.indexOf(k), iE = gi('e'), iN = gi('n'), iLa = gi('lat'), iLo = gi('lon'), iZ = gi('z'), iId = gi('id'), iC = gi('code');
                    const pts = []; let bad = false;
                    for (const a of R) {
                        if (iLa >= 0) { const la = +a[iLa], lo = +a[iLo]; if (!isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) { bad = true; break; } const g = latLonToGrid(la, lo, activeCoordSys); pts.push({ id: iId >= 0 ? a[iId] : '', fromFile: iId < 0 ? true : undefined, e: g.e, n: g.n, z: iZ >= 0 && isNum(a[iZ] || '') ? +a[iZ] : 0, code: iC >= 0 ? (a[iC] || '') : '' }); }
                        else { if (!isNum(a[iE] || '') || !isNum(a[iN] || '')) { bad = true; break; } pts.push({ id: iId >= 0 ? a[iId] : '', fromFile: iId < 0 ? true : undefined, e: +a[iE], n: +a[iN], z: iZ >= 0 && isNum(a[iZ] || '') ? +a[iZ] : 0, code: iC >= 0 ? (a[iC] || '') : '' }); }
                    }
                    if (pts.length && !bad) { pushAll(pts, iLa >= 0 ? 'LL-HDR' : 'HDR'); return; }
                }
                { // v274 (Main 12:25, LL-1): two degree-range columns with degree-like precision are lat/lon - convert to the zone
                    const num3 = R.every(a => a.length >= 3 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]));
                    if (num3 && R.every(a => Math.abs(+a[0]) <= 90 && Math.abs(+a[1]) <= 180 && Math.abs(+a[2]) < 10000) && R.some(a => /\.\d{4,}/.test(a[0]) || /\.\d{4,}/.test(a[1]))) {
                        pushAll(mk(a => { const g = latLonToGrid(+a[0], +a[1], activeCoordSys); const hasId = a.length >= 4 && String(a[3]).trim() !== ''; return { id: hasId ? a[3] : '', fromFile: hasId ? undefined : true, e: g.e, n: g.n, z: +a[2], code: '' }; }), 'LL'); return;
                    }
                }
                /* v3116 (FAIL 12): a headerless file written N,E,Z,Code was read as E,N,Z,Code, so the northing became the
                   easting with no warning (3000000,500000,10,C0 imported as e=3000000 n=500000). When the first number is
                   not a UTM easting (100,000 to 900,000) and the second one is, the two are swapped. */
                const _e1 = a => { const x = +a[0], y = +a[1]; const pE = v => isFinite(v) && v >= 100000 && v <= 900000; return (/^UTM/i.test(String(activeCoordSys || '')) && !pE(x) && pE(y)) ? { e: y, n: x } : { e: x, n: y }; };
                const NE = a => Object.assign(_e1(a), { z: +a[2] });
                if (R.every(a => a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]) && !isNum(a[3]))) { pushAll(mk(a => Object.assign(NE(a), { id: a[3], code: a.slice(4).join(' ') })), 'ENZ+ID'); return; }
                if (R.every(a => a.length === 3 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]))) {
                    const idLike = R.every(a => /^\d{1,5}$/.test(a[0]));
                    const coordSized = R.every(a => Math.abs(+a[1]) >= 1000 || Math.abs(+a[2]) >= 1000);
                    if (idLike && coordSized) { pushAll(mk(a => ({ id: a[0], e: +a[1], n: +a[2], z: 0, code: '' })), 'PEN'); return; }
                    pushAll(mk(a => Object.assign(NE(a), { id: '', fromFile: true, code: '' })), 'ENZ');
                    if (idLike) { try { /* v3082 (Main 05:49): the column warning must stay on the bar, not only in the toast - the import's own line was written over it. It is re-asserted after the import finishes. */
                        const _arC = document.documentElement.getAttribute('data-sc-lang') === 'ar';
                        const _mC = _arC ? '\u0642\u0631\u0623\u062A: \u0634\u0631\u0642\u060c \u0634\u0645\u0627\u0644\u060c \u0645\u0646\u0633\u0648\u0628' : 'COLUMN CHECK: read as E, N, Z';
                        const _putC = () => { try { const c = document.getElementById('cmdPrompt'); if (!c) return; const t = String(c.innerText || '');
                            if (t.indexOf('COLUMN CHECK') >= 0 || t.indexOf('\u0642\u0631\u0623\u062A') >= 0) return;
                            c.innerText = t ? t + ' | ' + _mC : _mC; } catch (_) { } };
                        _putC(); setTimeout(_putC, 400); setTimeout(_putC, 1200); setTimeout(_putC, 2600);
                        if (window.SC_toast) SC_toast(window.SC_t('COLUMN CHECK: 3 small numbers per line were read as E, N, Z (no point numbers). If the first column is point numbers, tell me and I will read it as ID, E, N.'), 9000); } catch (_) { } }
                    return;
                }
                if (R.every(a => a.length === 2 && isNum(a[0]) && isNum(a[1]) && a[0].indexOf('.') < 0 && a[1].indexOf('.') < 0)) {
                    if (R.every(a => Math.abs(+a[0]) >= 1000 || Math.abs(+a[1]) >= 1000)) { pushAll(mk(a => ({ id: '', fromFile: true, e: +a[0], n: +a[1], z: 0, code: '' })), 'EN'); return; }
                    try { cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? '\u0644\u0645 \u064a\u062a\u0645 \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f: \u0631\u0642\u0645\u0627\u0646 \u0635\u063a\u064a\u0631\u0627\u0646 \u0641\u064a \u0627\u0644\u0633\u0637\u0631' : 'NOT IMPORTED: 2 small numbers per line'; if (window.SC_toast) SC_toast(window.SC_t('NOT IMPORTED: each line has only 2 small numbers - cannot tell E,N from point numbers. Use coordinate-sized values or 3+ columns.'), 9000); } catch (_) { }
                    return;
                }
                const four = R.every(a => a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]) && isNum(a[3]));
                const intFirst = four && R.every(a => /^\d{1,9}$/.test(a[0]));
                let inc = intFirst; if (inc) for (let i = 1; i < R.length; i++) if (+R[i][0] <= +R[i - 1][0]) inc = false;
                if (four && inc) { pushAll(mk(a => ({ id: a[0], e: +a[1], n: +a[2], z: +a[3], code: a.slice(4).join(' ') })), 'IDENZ'); return; }
                if (four && !inc) { // v274 (Main 12:25, TXT-1/2): pick the order whose numbers fit UTM ranges; refuse when none does
                    const cand = {
                        IDENZ: a => ({ id: a[0], e: +a[1], n: +a[2], z: +a[3], code: a.slice(4).join(' ') }),
                        ENZID: a => ({ id: a[3] === undefined ? '' : a[3], e: +a[0], n: +a[1], z: +a[2], code: a.slice(4).join(' ') })
                    };
                    const score = f => { const ps = R.map(f); let sc = 0;
                        if (ps.every(p => p.e >= 100000 && p.e <= 900000)) sc += 2;
                        if (ps.every(p => p.n >= 0 && p.n <= 10000000)) sc += 2;
                        if (ps.every(p => Math.abs(p.z) < 10000)) sc += 1;
                        const ids = ps.map(p => String(p.id)); if (new Set(ids).size === ids.length && ids.every(x => x.length <= 16)) sc += 1;
                        return sc; };
                    const sA = score(cand.IDENZ), sB = score(cand.ENZID);
                    if (sA >= 5 && sA > sB) { pushAll(mk(cand.IDENZ), 'IDENZ'); return; }
                    if (sB >= 5 && sB > sA) { pushAll(mk(cand.ENZID), 'ENZID'); return; }
                    try { closeModal(); } catch (_) { }
                    cmdPrompt.innerText = 'COLUMN CHECK: cannot fix the column order - nothing imported (add a header row: ID, E, N, Z, Code)';
                    return;
                }
            }
        }
        { // ID E N Z: space-separated rows whose first column is a whole number that increases down the file are point numbers (as in AutoCAD point files), not an easting
            const rows = raw.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean).filter(l => !/[,;\t]/.test(l)).map(l => normDigits(l).split(/\s+/));
            const ok = rows.length > 0 && rows.every(a => a.length >= 4 && /^\d{1,9}$/.test(a[0]) && isNum(a[1]) && isNum(a[2]) && isNum(a[3]));
            if (ok) { let inc = true; for (let i = 1; i < rows.length; i++) if (+rows[i][0] <= +rows[i - 1][0]) inc = false; st.penz = inc; }
        }
        raw.split(/\r\n|\r|\n/).forEach(line => {
            if (!line.trim()) return;
            let r = null; try { r = parseLine(line, st); } catch (e) { r = null; }
            if (!r && window.SC_sdrLongSeen) { window.SC_sdrLongSeen = false; return; } // v299: refused (id longer than 16), counted in SC_sdrLongIds, never kept for the table importer
            /* v3073 (Main 05:14): an SDR file header line ("00NMSDR33") carries no data and is not a skipped record. It was
               counted as one, so a clean file reported "RECORD LINES SKIPPED (NOT POINTS): 1" for its own header. */
            if (!r) { const t = line.trim(); if (/^00[A-Za-z]{2}/.test(t)) { hdrSkip++; return; }
                if (/^(01|03|06|07|10|13)[A-Za-z]{2}/.test(t)) { recSkip++; return; }
                // v266 (Main 08:25): a column-header line ("ID,E,N,Z,Code") is not an unrecognised line; counting it made a
                // one-point file report "LINES NOT RECOGNISED, NOT IMPORTED: 1" and left a false warning.
                if (isHeaderRow(t)) { hdrSkip++; return; }
                keep.push(line); return; } // v263+2: an SDR record line is not a point; it is counted, not passed on as unrecognised
            n++;
            let e, nn;
            if (r.fmt === 'SDR20' || r.fmt === 'SDR33') { nn = r.f; e = r.g; } else { e = r.f; nn = r.g; }
            if (r.fmt === 'NMEA' || r.fmt === 'KML' || (r.fmt === 'RW5' && r.code === 'WGS84')) { const g = latLonToGrid(r.g, r.f, activeCoordSys); e = g.e; nn = g.n; }
            add.push({ type: 'point', gno: r.gno, id: (r.fmt === 'ENZ' || !r.id) ? '' : r.id, fromFile: (r.fmt === 'ENZ' || !r.id) ? true : undefined, /* A23: no invented id such as GEN5 */ e, n: nn, z: r.z, code: r.code, layer: 'POINTS', fmt: r.fmt });
        });
        if (add.length) {
            // v266 (Main 08:25): same id as a point already on the board - an exact duplicate is skipped and counted,
            // a reused id with different coordinates is kept and reported. Same wording as the DWG reader.
            const key = p => [p.e, p.n, p.z].map(v => (v == null || isNaN(v)) ? '' : (+v).toFixed(6)).join(',');
            const have = new Map();
            entities.forEach(e2 => { if (e2.type === 'point' && e2.id != null && e2.id !== '') have.set(String(e2.id), key(e2)); });
            const keepAdd = [], batchIds = new Set(), batchRen = [];
            add.forEach(p2 => {
                let id = p2.id == null ? '' : String(p2.id);
                // v276: in a GSI file the point number (word 11 index) is unique even when the name restarts. A name repeated INSIDE this file with different coordinates keeps its row as NAME_<point number>; a name already on the board is still refused.
                if (id && p2.fmt === 'GSI' && p2.gno && batchIds.has(id) && have.has(id) && have.get(id) !== key(p2)) { const nid = id + '_' + p2.gno; if (!have.has(nid)) { batchRen.push(id); id = nid; p2.id = nid; } }
                // v274 (Main 16:38): a reused ID is REFUSED, never kept. "duplicate id, kept: 1" put two different points
                // on the board under one ID (P2 110,200 and P2 130,220) and told the user it had kept it.
                if (id && have.has(id)) { if (have.get(id) === key(p2)) { dupSkip++; return; } dupId++; if (dupIdNames.indexOf(id) < 0) dupIdNames.push(id); return; }
                if (id) { have.set(id, key(p2)); batchIds.add(id); }
                keepAdd.push(p2);
            });
            add.length = 0; keepAdd.forEach(x => add.push(x));
            saveHistory(); add.forEach(x => { delete x.gno; entities.push(x); });
        }
        /* v3075 (Main 05:19): when every point in an SDR file is already on the board nothing is added, the block below is
           skipped, and the counters the outer message reads stayed at 0 - so it said "NOTHING IMPORTED" with no reason and
           no count. The duplicates the parser itself refused are published here for that case. */
        if (!add.length && (dupSkip || dupId)) { try {
            window.SC_lastImportSkipped = dupSkip + dupId; window.SC_sdrDupNote = dupSkip + dupId;
            /* the "nothing imported" line was already written before this parse finished, so the reason is put on it here,
               at the moment the count is known (v3075, Main 05:19) */
        } catch (_) {} }
        let extra = 0;
        if (keep.length) { const b4 = entities.length; prev(keep.join('\n')); extra = entities.length - b4; }
        else { try { closeModal(); } catch (e) { } }
        if (!add.length && !extra && window.SC_sdrLongIds && window.SC_sdrLongIds.length) { const L = window.SC_sdrLongIds; window.SC_sdrLongIds = null; cmdPrompt.innerText = 'IMPORTED 0 POINTS - REFUSED ' + L.length + ' SDR 02 RECORD(S): id longer than 16 characters (line length ' + L.map(x => x.len + ', id ' + x.id).slice(0, 3).join('; ') + ')'; }
        if (add.length) { try { zoomExtents(); render(); } catch (e) { } } // A22: the view goes to the new points also when some lines were left over
        if (add.length) { const sk = keep.length && !extra ? keep.length : 0; const _gn = window.SC_gsiSkipNote || ''; window.SC_gsiSkipNote = ''; const _UM = { '1': 'feet, last digit 1/1000 ft', '6': 'metres, last digit 1/10 mm', '7': 'feet, last digit 1/10000 ft', '8': 'metres, last digit 1/100 mm' }; const _gu = (window.SC_gsiUnits && window.SC_gsiUnits.size) ? ' | GSI UNIT CODE ' + [...window.SC_gsiUnits].map(u => u + ' (' + (_UM[u] || 'unknown, read as metres, last digit 1 mm') + ')').join(', ') : ''; window.SC_gsiUnits = null; const _sl = (window.SC_sdrLongIds && window.SC_sdrLongIds.length) ? ' | REFUSED ' + window.SC_sdrLongIds.length + ' SDR 02 RECORD(S): id longer than 16 characters (line length ' + window.SC_sdrLongIds.map(x => x.len + ', id ' + x.id).slice(0, 3).join('; ') + ')' : ''; window.SC_sdrLongIds = null; const msg0 = 'IMPORTED ' + (add.length + extra) + (add.length + extra === 1 ? ' POINT' : ' POINTS') + ' [' + [...new Set(add.map(a => a.fmt))].join('/') + ']' + (sk ? ' | LINES NOT RECOGNISED, NOT IMPORTED: ' + sk: '') + (recSkip ? ' | RECORD LINES SKIPPED (NOT POINTS): ' + recSkip : '') + (dupSkip ? ' | duplicate point(s) skipped: ' + dupSkip : '') + (dupId ? ' | REFUSED ' + dupId + ' ROW(S): DUPLICATE ID ' + dupIdNames.slice(0, 6).join(', ') + (dupIdNames.length > 6 ? ' ...' : '') : '') + _gn + _gu + _sl + (function () { try { const _w = window.scZoneOutWarn ? scZoneOutWarn(add, entities.slice(0, Math.max(0, entities.length - (add.length + (extra || 0))))) : ''; return _w ? ' | ' + _w : ''; } catch (_) { return ''; } })(); cmdPrompt.innerText = window.SC_t ? window.SC_t(msg0) : msg0; }
    };
})();

// ===== js/tableimport.js =====
// StakeCAD Survey v43 - TABLE IMPORT (additive, wraps parseImportedText AFTER formatsdr.js).
// Handles whole-file coordinate tables that the line-by-line importers mis-map, e.g. his "PS" file:
//   NO  X  Y  Z   /  1  739811.0177  3363628.7630  0.0000
// A file is taken ONLY when it is clearly a table (header with NO/X/Y/Z-style names, or headerless rows of
// integer-number + 3 numeric columns). Everything else goes unchanged to the previous importers.
// Axis order is decided by magnitude (northing 1e6-1e7 > easting < 1e6), so X,Y and Y,X files both land right.
// A preview (points / E range / N range) is shown and the user accepts or cancels.
(function () {
    const prev = window.parseImportedText;
    if (typeof prev !== 'function') return;
    const F = window.SC_FSDR || {};
    const norm = t => (F.normDigits ? F.normDigits(t) : t);
    const NUM = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
    const ID = /^(no|num|number|id|pt|pnt|point|pointid|ptid|p|name|pointno|sr|serial|رقم|الرقم)$/i;
    const EN = /^(x|e|east|easting|y|n|north|northing|lon|long|lat|latitude|longitude)$/i;
    const ZZ = /^(z|h|el|elev|elevation|height|alt|ارتفاع)$/i;
    const CD = /^(code|desc|description|remark|remarks|note|notes|feature|كود|وصف)$/i;
    // v263+1 (Main): quote-aware split. The delimiter is the separator that appears most often OUTSIDE quotes, so a
    // code like "خط, مياه" in a semicolon file keeps its comma. Quotes are stripped, a code is kept exactly as in the
    // file, and a comma becomes a decimal point only in a cell that is nothing but a number.
    const THOU = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
    function split(line) {
        let s = norm(line).replace(/^\uFEFF/, '').trim();
        if (!s) return null;
        const cnt = { ',': 0, ';': 0, '\t': 0 };
        { let q = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '"') { if (q && s[i + 1] === '"') i++; else q = !q; } else if (!q && cnt[c] !== undefined) cnt[c]++; } }
        let d = '';
        if (cnt['\t'] > 0 && cnt['\t'] >= cnt[';'] && cnt['\t'] >= cnt[',']) d = '\t';
        else if (cnt[';'] > 0 && cnt[';'] >= cnt[',']) d = ';';
        else if (cnt[','] > 0) d = ',';
        if (!d) {
            /* v3114 (FAIL 13): a space-delimited row with a missing value ("M1 500100.000  10.000 C1") collapsed to 4
               fields, so every column after the gap moved one place and the elevation became the northing. A file that
               writes the gap as a double space is split on single spaces, which keeps the empty field where it is. */
            const wide = /[ \t]{2}/.test(s) && /[ \t]/.test(s) ? s.split(/[ ]/) : null;
            const base = s.split(/\s+/);
            const arr = (wide && wide.length > base.length) ? wide.filter((x, i, a) => !(x === '' && i === a.length - 1)) : base;
            return arr.map(x => (/^[+-]?\d+,\d+$/.test(x) ? x.replace(',', '.') : x));
        }
        const out = []; let f = '', q = false, wq = false;
        for (let i = 0; i < s.length; i++) {
            const c = s[i];
            if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
            else if (c === '"' && !f.trim()) { q = true; wq = true; }
            else if (c === d) { out.push([f, wq]); f = ''; wq = false; }
            else f += c;
        }
        out.push([f, wq]);
        return out.map(([v, wasQ]) => {
            v = v.trim();
            const g = (v.match(/,/g) || []).length;
            if (d === ',') return THOU.test(v) ? v.replace(/,/g, '') : v;   // quoted cell in a comma file: 1,234 is thousands
            if (g >= 2 && THOU.test(v)) return v.replace(/,/g, '');         // 1,234,567 in a ; or tab file: thousands
            if (/^[+-]?\d+,\d+$/.test(v)) return v.replace(',', '.');       // one comma in a ; or tab file: decimal comma
            return v;                                                       // everything else, codes included, untouched
        });
    }
    // Wrapped / broken records (pasted from a narrow screen): rebuild records from the token stream.
    function streamParse(raw) {
        const toks = norm(raw).replace(/^\uFEFF/, '').split(/[\s;]+/).filter(Boolean);
        let i = 0; const hdr = [];
        while (i < toks.length && !NUM.test(toks[i])) { hdr.push(toks[i]); i++; }
        const body = toks.slice(i);
        if (body.length < 12 || !body.every(t => NUM.test(t))) return null;
        for (const k of [4, 3, 5]) {
            const full = Math.floor(body.length / k), dropped = body.length - full * k;
            if (full < 3) continue;
            const g = []; for (let r = 0; r < full; r++) g.push(body.slice(r * k, r * k + k));
            const idsOk = g.every((r, ix) => /^\d{1,9}$/.test(r[0]) && (ix === 0 || +r[0] > +g[ix - 1][0]));
            const crd = g.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); });
            if (!idsOk || !crd) continue;
            const pts = g.map(r => { let A = +r[1], B = +r[2], e = A, n = B; if (Math.abs(A) >= 1e6) { e = B; n = A; } return { id: r[0], e, n, z: k > 3 ? +r[3] : 0, code: k > 4 ? r[4] : '' }; });
            return { pts, hdr: hdr.length > 0, wrapped: true, dropped };
        }
        return null;
    }
    function parse(raw) {
        const lines = raw.split(/\r\n|\r|\n/).filter(l => l.trim());
        const lp = parseLines(lines);
        const sp = streamParse(raw);
        // v263+1 (Main): when the table reader found a header row and returned rows, it is the answer. The wrapped-record
        // guess only stands in when the table reader found nothing, and it never wins by returning FEWER rows than the table.
        if (lp && lp.hdr && lp.pts.length) return lp;
        if (sp) {
            if (lp && lp.pts.length > sp.pts.length) return lp;
            const ln = lines.map(l => (split(l) || []).length);
            if (!(ln.length > 3 && ln.every(x => x === ln[0]) && !sp.hdr)) { if (!lp || lines.length < 3 || lp.pts.length !== sp.pts.length) return sp; return lp; }
        }
        return lp;
    }
    function parseLines(lines) {
        if (lines.length < 1) return null;
        let hdr = null, start = 0;
        const h0 = split(lines[0]);
        if (h0 && h0.length >= 3 && !h0.some(t => NUM.test(t))) {
            h0.forEach((t, i) => { h0[i] = t.replace(/[^A-Za-z0-9\u0600-\u06FF]/g, ''); });
            const roles = h0.map(t => ID.test(t) ? 'id' : EN.test(t) ? 'en' : ZZ.test(t) ? 'z' : CD.test(t) ? 'code' : '?');
            if (roles.includes('en') && roles.filter(r => r === 'en').length >= 2) { hdr = { names: h0, roles }; start = 1; }
            /* v3116 (FAIL 13 follow-up, Main 07:35): a header whose names are not recognised (Arabic column names, for
               example) was counted as a broken data row. A first line with no number in it at all is a header: it is
               skipped as a header, not reported as a lost row. */
            else if (h0.length >= 2 && !h0.some(t => NUM.test(t)) && !h0.some(t => /\d/.test(t))) { start = 1; }
        }
        const rows = [];
        let droppedRows = 0;
        for (let i = start; i < lines.length; i++) {
            const c = split(lines[i]); if (!c || c.length < 2) return null;
            // header says N columns but the record has fewer: a cut-off record. Only the LAST one may be dropped (with a warning); elsewhere refuse.
            if (hdr && hdr.names.length >= 4 && c.length < hdr.names.length) { if (i === lines.length - 1) { droppedRows = 1; continue; } return null; }
            rows.push(c);
        }
        let idC, c1, c2, zC, cdC;
        if (hdr) {
            idC = hdr.roles.indexOf('id'); const en = hdr.roles.map((r, i) => r === 'en' ? i : -1).filter(i => i >= 0);
            c1 = en[0]; c2 = en[1]; zC = hdr.roles.indexOf('z'); cdC = hdr.roles.indexOf('code');
        } else {
            // headerless numeric tables: same count on every row; the preview shows the detected mapping before anything imports
            const w = rows[0].length; if (rows.some(r => r.length !== w)) return null;
            /* v3114 (FAIL 13): a headerless row with a missing or non-numeric value was refused for the whole file, so the
               file fell through to the line importers, which shift the columns. The mapping is now chosen from the rows
               that do carry two numbers, and the others are skipped and counted. */
            const nrows = rows.filter(r => NUM.test(r[1]) && NUM.test(r[2]));
            if (w >= 4 && w <= 6 && nrows.length >= 1 && nrows.every(r => /^\d{1,9}$/.test(r[0]) && NUM.test(r[1]) && NUM.test(r[2]) && NUM.test(r[3]))) {
                // integer number + 3 numeric columns: only when the magnitudes decide the axes on EVERY row (one value >=1e6 northing, the other <1e6 easting); otherwise the existing importers decide as before
                if (!nrows.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); })) return null;
                idC = 0; c1 = 1; c2 = 2; zC = 3; cdC = w > 4 ? 4 : -1;
            } else if (w >= 4 && w <= 6 && nrows.length >= 1 && nrows.every(r => NUM.test(r[1]) && NUM.test(r[2]) && (!r[3] || NUM.test(r[3])) && /^[^,;\t"]{1,32}$/.test(String(r[0]).trim())) && nrows.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); })) {
                // v263+1: id + E + N + Z (+ code) with a short alphanumeric id, e.g. a 2-row CSV whose first cell is a code
                idC = 0; c1 = 1; c2 = 2; zC = 3; cdC = w > 4 ? 4 : -1;
            } else if (w === 3 && nrows.length >= 1 && nrows.every(r => NUM.test(r[0]) && NUM.test(r[1]) && NUM.test(r[2]))) {
                const idLike = nrows.every(r => /^\d{1,5}$/.test(r[0].trim()));
                const coordSized = nrows.every(r => Math.abs(+r[1]) >= 1000 || Math.abs(+r[2]) >= 1000);
                const firstIsCoord = nrows.every(r => /\d{6,}|\./.test(r[0]));
                if (idLike && coordSized) { idC = 0; c1 = 1; c2 = 2; zC = -1; cdC = -1; }
                else if (firstIsCoord) { idC = -1; c1 = 0; c2 = 1; zC = 2; cdC = -1; }
                else return null;
            } else if (w === 2 && nrows.length >= 1 && nrows.every(r => NUM.test(r[0]) && NUM.test(r[1]) && r[0].indexOf('.') < 0 && r[1].indexOf('.') < 0 && (Math.abs(+r[0]) >= 1000 || Math.abs(+r[1]) >= 1000))) {
                idC = -1; c1 = 0; c2 = 1; zC = -1; cdC = -1;
            } else return null;
        }
        /* v3116 (FAIL 12): a headerless file written N,E,Z,Code was imported as E,N,Z,Code - the northing became the
           easting with no warning, while the same numbers in 3 or 5 columns read correctly. When the column chosen as
           easting is not a UTM easting (100,000 to 900,000) and the other one is, the two are swapped; and a column that
           holds a northing (1,000,000 and up) is not taken as a point id. */
        if (!hdr && rows.length) {
            const r0 = rows[0];
            const nm0 = v => NUM.test(v || '') ? Math.abs(+v) : NaN;
            const plausibleE = v => isFinite(v) && v >= 100000 && v <= 900000;
            if (/^UTM/i.test(String(activeCoordSys || ''))) {
                const _a = nm0(r0[c1]), _b = nm0(r0[c2]);
                if (isFinite(_a) && isFinite(_b) && !plausibleE(_a) && plausibleE(_b)) { const _t = c1; c1 = c2; c2 = _t; }
                if (idC >= 0 && nm0(r0[idC]) >= 1e6) idC = -1;
            }
        }
        // v274 (Main 12:25, LL-1): a header that names lat/lon columns means degrees - convert to the active zone (export round trip)
        const llMode = hdr ? (/^(lat|latitude)$/i.test(String(hdr.names[c1])) && /^(lon|long|longitude)$/i.test(String(hdr.names[c2])) ? 'latlon' : (/^(lon|long|longitude)$/i.test(String(hdr.names[c1])) && /^(lat|latitude)$/i.test(String(hdr.names[c2]))) ? 'lonlat' : '') : '';
        if (c1 === undefined || c2 === undefined) return null;
        const pts = [];
        let skipRows = 0;
        for (let i = 0; i < rows.length; i++) {
            const r = rows[i], a = r[c1], b = r[c2];
            /* v3114 (FAIL 13): one empty or non-numeric easting/northing refused the whole table, which dropped the file
               into the line importers that shift the columns (elevation into northing) and lose rows without a count. */
            if (!NUM.test(a) || !NUM.test(b)) { skipRows++; continue; }
            let A = +a, B = +b, e = A, n = B;
            if (llMode) { const la = llMode === 'latlon' ? A : B, lo = llMode === 'latlon' ? B : A; if (Math.abs(la) > 90 || Math.abs(lo) > 180) return null; const g2 = latLonToGrid(la, lo, activeCoordSys); e = g2.e; n = g2.n; }
            // axis order by magnitude: northing is the one in 1e6..1e7 while the other is under 1e6
            else if (Math.abs(A) >= 1e6 && Math.abs(B) < 1e6) { e = B; n = A; }
            else if (hdr && /^(y|n|north|northing|lat)$/i.test(hdr.names[c1]) && !(Math.abs(B) >= 1e6 && Math.abs(A) < 1e6)) { e = B; n = A; }
            const z = zC >= 0 && NUM.test(r[zC] || '') ? +r[zC] : 0;
            pts.push({ id: idC >= 0 ? r[idC] : (hdr ? String(pts.length + 1) : ''), fromFile: idC < 0 && !hdr ? true : undefined, e, n, z, code: cdC >= 0 ? (r[cdC] || '') : '' });
        }
        let eName = '', nName = '', zName = '';
        if (pts.length && c1 !== undefined && c2 !== undefined) { const r0 = rows[0]; const nm = i => hdr ? hdr.names[i] : ('column ' + (i + 1)); eName = (pts[0].e === +r0[c1]) ? nm(c1) : nm(c2); nName = (eName === nm(c1)) ? nm(c2) : nm(c1); zName = zC >= 0 ? nm(zC) : ''; }
        return pts.length >= (hdr ? 2 : 1) ? { pts, hdr: !!hdr, dropped: droppedRows, droppedRows, skipped: skipRows, eName, nName, zName } : null;
    }
    window.SC_tableParse = parse;
    function dlg(res, accept) {
        for (let i = 0; i < res.pts.length; i++) { const p = res.pts[i]; if (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) >= 1e8 || Math.abs(p.n) >= 1e8) { showErr('Coordinates outside any plausible range - check the column mapping / الإحداثيات خارج النطاق المعقول'); return; } }
        const E = res.pts.map(p => p.e), N = res.pts.map(p => p.n), mn = a => { let m = Infinity; for (let i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }, mx = a => { let m = -Infinity; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; };
        const d = document.createElement('div'); d.id = 'scTblDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-weight:bold;font-size:14px;">' + t + '</button>';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,340px);color:#e6edf3;font-size:13px;line-height:1.6;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">معاينة الاستيراد / Import preview</div>' +
            '<div style="margin-top:8px;">' + res.pts.length + ' نقطة / points' + (res.hdr ? ' (header skipped / تم تخطي سطر العنوان)' : '') + (res.wrapped ? ' (broken lines rebuilt)' : '') + '</div>' + (res.skipped ? '<div style="color:#d29922;font-size:12px;">صفوف متخطاة / rows skipped: ' + res.skipped + '</div>' : '') + (res.dropped ? '<div style="color:#d29922;font-size:12px;">آخر سجل ناقص تم تجاهله / last incomplete record ignored (' + res.dropped + ' values)</div>' : '') +
            '<div style="font-family:monospace;">E: ' + mn(E).toFixed(3) + ' → ' + mx(E).toFixed(3) + '<br>N: ' + mn(N).toFixed(3) + ' → ' + mx(N).toFixed(3) + '</div>' +
            '<div style="font-family:monospace;color:#8b949e;">' + res.pts.slice(0, 3).map(p => p.id + '  ' + p.e.toFixed(3) + '  ' + p.n.toFixed(3) + '  ' + p.z.toFixed(3)).join('<br>') + '</div>' +
            (res.eName ? '<div style="color:#8b949e;font-size:11px;">Columns / \u0627\u0644\u0623\u0639\u0645\u062F\u0629: E \u2190 "' + String(res.eName).replace(/</g, '&lt;') + '", N \u2190 "' + String(res.nName).replace(/</g, '&lt;') + '"' + (res.zName ? ', Z \u2190 "' + String(res.zName).replace(/</g, '&lt;') + '"' : '') + '</div>' : '') +
            (() => { /* v263 (Main 20:20 item 21): never show a zone the coordinates contradict */ const z = String(activeCoordSys || ''); if (/^UTM/i.test(z)) { const lo = mn(E), hi = mx(E), nl = mn(N), nh = mx(N); if (lo < 0 || hi > 1000000 || nl < 0 || nh > 10000000) return '<div style="color:#f85149;font-size:12px;">Zone ' + z + ' does not fit these coordinates (E ' + lo.toFixed(0) + ' .. ' + hi.toFixed(0) + ', N ' + nl.toFixed(0) + ' .. ' + nh.toFixed(0) + '): a UTM easting is 0 to 1,000,000 and a northing 0 to 10,000,000. Check the file or the zone before importing. / المنطقة ' + z + ' لا تناسب هذه الإحداثيات، راجع الملف أو المنطقة قبل الاستيراد</div>'; } return '<div style="color:#8b949e;font-size:11px;">Zone: ' + z + ((window.SC_lang && SC_lang() === 'ar') ? ' / النطاق: ' + z : '') + '</div>'; })() +
            B('scTblOk', 'استيراد / Import', '#238636') + B('scTblNo', 'إلغاء / Cancel', '#21262d') + '</div>';
        document.body.appendChild(d);
        document.getElementById('scTblOk').onclick = () => { d.remove(); accept(); };
        document.getElementById('scTblNo').onclick = () => { d.remove(); window.SC_importPending = false; cmdPrompt.innerText = 'IMPORT CANCELLED'; };
    }
    function showErr(msg) {
        window.SC_importPending = false;
        const d = document.createElement('div'); d.id = 'scTblErr';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:transparent;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(90px + env(safe-area-inset-bottom,0px));';
        d.innerHTML = '<div style="pointer-events:auto;box-shadow:0 4px 18px rgba(0,0,0,.7);background:#161b22;border:1px solid #f85149;border-radius:14px;padding:16px;width:min(88vw,340px);color:#e6edf3;font-size:13px;line-height:1.6;"><div style="font-size:16px;font-weight:bold;color:#f85149;">الملف غير صالح / Not imported</div><div style="margin:8px 0;">' + msg + '</div><div style="color:#8b949e;font-size:11px;">لم يتم استيراد أي شيء / Nothing was imported.</div><button id="scTblErrOk" style="display:block;width:100%;min-height:44px;margin-top:10px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-weight:bold;">موافق / OK</button></div>';
        document.body.appendChild(d); document.getElementById('scTblErrOk').onclick = () => d.remove(); setTimeout(() => { if (d.parentNode) d.remove(); }, 20000); { const cv = document.getElementById('cadCanvas'); if (cv) cv.addEventListener('touchstart', () => { if (d.parentNode) d.remove(); }, { once: true, passive: true }); }
        cmdPrompt.innerText = 'IMPORT REFUSED: ' + msg;
    }
    window.SC_detect = function (raw) {
        if (!raw || !raw.trim()) return { ok: null, msg: 'Paste data or choose a file / الصق البيانات أو اختر ملفًا' };
        let r = null; try { r = parse(raw); } catch (_) {}
        if (r) { let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity; for (let i = 0; i < r.pts.length; i++) { const p = r.pts[i]; if (p.e < e0) e0 = p.e; if (p.e > e1) e1 = p.e; if (p.n < n0) n0 = p.n; if (p.n > n1) n1 = p.n; } return { ok: true, msg: '✔ ' + (r.wrapped ? 'Wrapped table rebuilt' : 'Table') + ': ' + r.pts.length + (r.pts.length === 1 ? ' point' : ' points') + ' | E ' + e0.toFixed(1) + '..' + e1.toFixed(1) + ' | N ' + n0.toFixed(1) + '..' + n1.toFixed(1) + (r.dropped ? ' | last incomplete record (' + r.dropped + ' values) ignored' : '') }; }
        const lines = raw.split(/\r\n|\r|\n/).filter(l => l.trim()); let ok = 0; const badL = []; const st = F.newState ? F.newState() : null;
        lines.forEach((l, i) => { let x = null; try { x = F.parseLine ? F.parseLine(l, st) : null; } catch (_) {} if (x) ok++; else if (badL.length < 3) badL.push(i + 1); });
        const nTok = (norm(raw).match(/[+-]?\d+(?:[.,]\d+)?/g) || []).length;
        if (ok === 0) return { ok: false, msg: '✖ Not recognised (' + nTok + ' numbers). Expected e.g. NO X Y Z / P,E,N,Z / SDR / GSI. Check the first lines.' };
        return { ok: true, msg: '✔ ' + ok + ' of ' + lines.length + ' lines recognised (SDR/GSI/CSV/TXT...)' + (badL.length ? ' | not recognised: line ' + badL.join(', ') : '') };
    };
    const origOpen = window.openImportModal;
    if (typeof origOpen === 'function') window.openImportModal = function () {
        origOpen.apply(this, arguments);
        const ta = document.getElementById('impPasteBox'); if (!ta) return;
        ta.rows = 14; ta.setAttribute('wrap', 'off'); ta.spellcheck = false;
        ta.style.cssText += ';font-family:monospace;font-size:12px;white-space:pre;overflow:auto;width:100%;min-height:42vh;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;box-sizing:border-box;';
        const v = document.createElement('div'); v.id = 'impVerdict'; v.style.cssText = 'font-size:12px;line-height:1.5;margin:6px 0;padding:6px 8px;border-radius:8px;background:#0d1117;border:1px solid #30363d;color:#8b949e;';
        ta.insertAdjacentElement('afterend', v);
        const upd = () => { const d = window.SC_detect(ta.value); v.textContent = d.msg; v.style.color = d.ok === true ? '#3fb950' : d.ok === false ? '#f85149' : '#8b949e'; v.style.borderColor = d.ok === false ? '#f85149' : '#30363d'; };
        ta.addEventListener('input', upd); upd();
    };
    // "P1: 100.5, 200.5, 5" (WhatsApp style): the colon after the point name is a separator, not part of the name
    function fixColon(raw) { return typeof raw === 'string' ? raw.replace(/^([ \t]*)([^\s,;:]+)[ \t]*:[ \t]*(?=[-+]?[\d٠-٩])/gm, '$1$2,') : raw; }
    // RFC 4180 quoting: "P,1" and "desc, with comma" stay one field; "" inside quotes is a quote. Quoted thousands numbers are left for the number normaliser.
    // v263: a delimiter inside a quoted field (code "a, b") is kept as a private placeholder while the importers split the line, and put back afterwards
    const PH_C = '\uE000', PH_S = '\uE001', PH_T = '\uE002';
    const phBack = v => typeof v === 'string' ? v.replace(/\uE000/g, ',').replace(/\uE001/g, ';').replace(/\uE002/g, '\t') : v;
    const phFix = (list) => { try { list.forEach(p => { if (p && (typeof p.id === 'string' || typeof p.code === 'string')) { p.id = phBack(p.id); p.code = phBack(p.code); } }); } catch (_) {} };
    function fixQuotes(raw) {
        if (typeof raw !== 'string' || raw.indexOf('"') < 0) return raw;
        return raw.split(/\r\n|\r|\n/).map(line => {
            if (line.indexOf('"') < 0) return line;
            const d = line.includes('\t') ? '\t' : (line.includes(';') && !/,(?=[^"]*(?:"[^"]*"[^"]*)*$)/.test(line)) ? ';' : ',';
            const out = []; let i = 0, f = '', q = false, wasQ = false;
            const push = () => { const v = f; if (wasQ && /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(v)) out.push(v.replace(/,/g, '')); else out.push(v.replace(/,/g, PH_C).replace(/;/g, PH_S).replace(/\t/g, PH_T).replace(/ {2,}/g, ' ').trim()); f = ''; wasQ = false; };
            for (; i < line.length; i++) {
                const c = line[i];
                if (q) { if (c === '"') { if (line[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
                else if (c === '"' && f === '') { q = true; wasQ = true; }
                else if (c === d) push();
                else f += c;
            }
            push();
            return out.join(d === ';' ? ';' : ',');
        }).join('\n');
    }
    window.parseImportedText = function (raw) {
        // v263+2 (Main 05:23, item 4): GeoJSON and LandXML are whole-document formats. They are routed by their content,
        // so a paste, or a file saved as .txt, reaches the same parser a .geojson / .xml file does. Nothing here is
        // line-parsed: before this, only a .geojson name imported and every other route reported IMPORTED 0 POINTS.
        {
            const t0 = String(raw || '').trim();
            if (t0.charAt(0) === '{' || t0.charAt(0) === '[') {
                let o = null; try { o = JSON.parse(t0); } catch (_) { o = null; }
                if (o && (o.type === 'FeatureCollection' || o.type === 'Feature') && window.SC_fmt && SC_fmt.parseGeoJSON && window.SC_importEntities) { SC_importEntities(SC_fmt.parseGeoJSON(t0), 'GEOJSON'); return; }
            }
            if (/<LandXML\b/i.test(t0) && window.SC_parseLandXML && window.SC_importEntities) { SC_importEntities(SC_parseLandXML(t0), 'LANDXML'); return; }
        }
        const raw0 = raw;
        if (!/<(coordinates|wpt|kml|gpx|LandXML|CgPoint)\b/i.test(raw || '')) raw = fixColon(raw); // v263: markup (KML, GPX) is not a quoted table: its text keeps its own commas and spaces
        let res = null;
        // v263+1 (Main): the table reader gets the file as it is and does its own quote-aware split; the placeholder
        // quoting below is only for the older line importers, so a code is never rewritten before the table reader sees it.
        try { if (raw && !window.SC_TBL_OFF && !raw.includes('<coordinates>') && !/<wpt\b/.test(raw)) res = parse(raw); } catch (_) { res = null; }
        if (!res) {
            raw = fixQuotes(raw0); if (!/<(coordinates|wpt|kml|gpx|LandXML|CgPoint)\b/i.test(raw0 || '')) raw = fixColon(raw);
            // old line importers: run, then judge. Refuse implausible results (reversible: entities are restored).
            const before = entities.length, nTok = (norm(raw || '').match(/[+-]?\d+(?:[.,]\d+)?/g) || []).length;
            const out = prev(raw);
            phFix(entities.slice(before)); setTimeout(() => phFix(entities.slice(before)), 400);
            const added = entities.slice(before);
            const bad = added.filter(p => p.type === 'point' && (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) > 5e7 || Math.abs(p.n) > 5e7));
            const isGsi = /(^|\n)\s*\*?11[.\d]{2,4}[+-]/.test(raw || '') || /\b8[123]\.\.\d\d[+-]/.test(raw || ''); // GSI word indexes (11, 81, 82, 83) are not coordinates
            const isMarkup = /<(coordinates|wpt|kml|gpx|LandXML|CgPoint)\b/i.test(raw || '') || /OziExplorer/i.test(raw || ''); // one-point KML / GPX / PLT files carry many numbers
            const isSdr = /^(00|01|02|03|06|07|08|09|10|13)[A-Za-z]{2}/m.test(raw || ''); // v263+2: an SDR record line carries many numbers and one point
            const sus = added.length <= 1 && nTok >= 10 && !isGsi && !isMarkup && !isSdr;
            if (bad.length || sus) {
                entities.length = before;
                try { render(); } catch (_) {}
                showErr(bad.length ? bad.length + ' point(s) have impossible numbers' : nTok + ' numbers found but only ' + added.length + ' point recognised: the lines look broken or the columns are not clear'
                    // v291 (Main 05:30): zero points must name the reason, not just say the lines look broken
                    // v292 (Main 05:47): same words as the Open File path - Arabic half only in Arabic mode
                    + (added.length ? '' : (() => { const w = (window.SC_unreadableWhy ? window.SC_unreadableWhy(raw) : { en: 'the columns are not understood', ar: 'الأعمدة غير مفهومة' });
                        let ar = false; try { ar = (window.SC_lang ? SC_lang() : document.documentElement.getAttribute('data-sc-lang')) === 'ar'; } catch (_) { }
                        return ' | ' + w.en + (ar ? ' / ' + w.ar : ''); })()));
                return out;
            }
            return out;
        }
        try { closeModal(); } catch (_) {}
        window.SC_importPending = true;
        try { cmdPrompt.innerText = 'IMPORT PREVIEW: tap Import to add ' + res.pts.length + (res.pts.length === 1 ? ' point' : ' points') + ' / \u0645\u0639\u0627\u064A\u0646\u0629'; } catch (_) { }
        dlg(res, () => {
            saveHistory();
            // v274 (Main 16:38): same refusal as the line importers - a table row whose ID is already on the board is refused
            // and named, not pushed as a second point under one ID.
            const _haveId = new Set();
            entities.forEach(e2 => { if (e2 && e2.type === 'point' && e2.id != null && String(e2.id).trim() !== '') _haveId.add(String(e2.id).trim()); });
            const _dupT = [];
            const _okPts = res.pts.filter(p => { const s = String(phBack(p.id) == null ? '' : phBack(p.id)).trim(); if (!s) return true; if (_haveId.has(s)) { if (_dupT.indexOf(s) < 0) _dupT.push(s); return false; } _haveId.add(s); return true; });
            const _refT = res.pts.length - _okPts.length;
            _okPts.forEach(p => entities.push({ type: 'point', id: phBack(p.id), e: p.e, n: p.n, z: p.z, code: phBack(p.code), layer: 'POINTS', fmt: 'TABLE' }));
            window.SC_importPending = false;
            try { if (entities.length < 3000) window.SC_slotWrite({ entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers) }); } catch (_) {}
            try { zoomExtents(); render(); } catch (_) {}
            // v263+1 (Main): nothing is dropped without a count and a reason
            const dropMsg = res.dropped ? (res.wrapped ? ' | last broken record ignored: ' + res.dropped + ' value(s) not imported' : ' | last incomplete line not imported: ' + res.dropped + (res.dropped === 1 ? ' line' : ' lines') + ' (fewer columns than the header)') : '';
            const skipMsg = res.skipped ? ' | SKIPPED ' + res.skipped + ' ROW(S): EMPTY OR NON-NUMERIC E/N' : '';
            const _zwT = (window.scZoneOutWarn ? scZoneOutWarn(_okPts, entities.slice(0, entities.length - _okPts.length)) : ''); // v300: a table from another UTM zone is named
            cmdPrompt.innerText = 'IMPORTED ' + _okPts.length + (_okPts.length === 1 ? ' POINT' : ' POINTS') + ' (table)' + (_refT ? ' | REFUSED ' + _refT + ' ROW(S): DUPLICATE ID ' + _dupT.slice(0, 6).join(', ') + (_dupT.length > 6 ? ' ...' : '') : '') + skipMsg + dropMsg + (_zwT ? ' | ' + _zwT : '');
        });
    };
})();

// ===== js/ocr.js =====
// StakeCAD Survey - OCR IMPORT (v176). Reads a screenshot/photo of a point table ON THE PHONE (Tesseract.js, Apache-2.0,
// bundled in vendor/tess). Nothing is uploaded. The recognised text is shown for review; points are added only after "Add points".
(function () {
    'use strict';
    const esc = s => (typeof scEsc === 'function' ? scEsc(s) : String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'));
    const AI = '٠١٢٣٤٥٦٧٨٩', PI = '۰۱۲۳۴۵۶۷۸۹';
    function normDigits(t) {
        return String(t).replace(/[٠-٩۰-۹]/g, c => { let i = AI.indexOf(c); if (i < 0) i = PI.indexOf(c); return String(i); })
            .replace(/٫/g, '.').replace(/،/g, ',').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
            .replace(/[|]/g, ' ').replace(/[ \t]+/g, ' ').split(/\r?\n/).map(l => l.trim()).filter(Boolean).join('\n');
    }
    function loadImage(file) {
        return new Promise((res, rej) => {
            const u = URL.createObjectURL(file), im = new Image();
            im.onload = () => { URL.revokeObjectURL(u); res(im); };
            im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('not an image')); };
            im.src = u;
        });
    }
    function prep(im) {
        let w = im.naturalWidth, h = im.naturalHeight; const k = Math.min(3000 / w, Math.max(1, 1800 / w), 3000 / h);
        w = Math.round(w * k); h = Math.round(h * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
        x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h), p = d.data; let sum = 0, lo = 255, hi = 0; const g = new Uint8Array(w * h);
        for (let i = 0, j = 0; i < p.length; i += 4, j++) { const v = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0; g[j] = v; sum += v; if (v < lo) lo = v; if (v > hi) hi = v; }
        const inv = sum / g.length < 110, span = Math.max(1, hi - lo);
        for (let i = 0, j = 0; i < p.length; i += 4, j++) { let v = (g[j] - lo) * 255 / span; if (inv) v = 255 - v; p[i] = p[i + 1] = p[i + 2] = v; }
        x.putImageData(d, 0, 0); return c;
    }
    let worker = null;
    async function getWorker(setMsg) {
        if (worker) return worker;
        if (!window.Tesseract) {
            await new Promise((res, rej) => { const s = document.createElement('script'); s.src = new URL('vendor/tess/tesseract.min.js', document.baseURI).href; s.onload = res; s.onerror = () => rej(new Error('engine missing')); document.head.appendChild(s); });
        }
        const base = new URL('vendor/tess/', document.baseURI).href;
        worker = await Tesseract.createWorker('eng', 1, {
            workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, cacheMethod: 'none',
            logger: m => { if (m && m.status === 'recognizing text') setMsg(Math.round((m.progress || 0) * 100) + ' %'); }
        });
        try { await worker.setParameters({ preserve_interword_spaces: '1', tessedit_pageseg_mode: '6' }); } catch (_) {}
        return worker;
    }
    function plain(raw) {
        const pts = [], num = /^[+-]?\d+(?:\.\d+)?$/;
        raw.split('\n').forEach((l, i) => {
            let t = l.split(/[\s,;:]+/).filter(Boolean); const nums = t.filter(x => num.test(x)); if (nums.length < 2) return;
            // A stray symbol read out of the image (#, |, *, -) must not shift E/N/Z into the wrong columns.
            if (num.test(t[0]) && nums.length !== t.length) t = nums;
            let id, v;
            if (!num.test(t[0])) { id = t[0]; v = t.slice(1).filter(x => num.test(x)).map(Number); }
            else if (nums.length >= 4 && nums.length === t.length) { id = t[0]; v = nums.slice(1).map(Number); }
            else { id = String(pts.length + 1); v = nums.map(Number); }
            if (v.length < 2 || !isFinite(v[0]) || !isFinite(v[1]) || Math.abs(v[0]) > 5e7 || Math.abs(v[1]) > 5e7) return;
            pts.push({ id: id, e: v[0], n: v[1], z: v.length > 2 ? v[2] : 0, code: v.length > 3 ? '' : '' });
        });
        return pts.length ? { pts: pts } : null;
    }
    function parseText(raw) {
        let q = plain(raw); if (q) return q; let r = null; try { r = typeof SC_tableParse === 'function' ? SC_tableParse(raw) : null; } catch (_) { r = null; } return r && r.pts && r.pts.length ? r : null; }
    function review(text, img) {
        document.querySelectorAll('#scOcrDlg').forEach(x => x.remove());
        const d = document.createElement('div'); d.id = 'scOcrDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:12px;width:min(94vw,420px);max-height:92vh;overflow:auto;box-sizing:border-box;color:#e6edf3;font-size:13px;line-height:1.5;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">Import from image (OCR)</div>' +
            '<div style="color:#d29922;font-size:12px;margin:4px 0;">Check every number against the image before adding. Photos can misread digits.</div>' +
            '<div style="color:#8b949e;font-size:12px;">Recognized text (edit mistakes here)</div>' +
            '<textarea id="scOcrTx" wrap="off" spellcheck="false" style="width:100%;box-sizing:border-box;min-height:110px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;font:12px monospace;white-space:pre;overflow:auto;direction:ltr;"></textarea>' +
            '<div id="scOcrSt" style="margin:6px 0;font-size:12px;"></div><div id="scOcrTb" style="max-height:30vh;overflow:auto;direction:ltr;"></div>' +
            '<button id="scOcrOk" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#238636;color:#fff;font-weight:bold;font-size:14px;">Add points</button>' +
            '<button id="scOcrNo" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#fff;font-weight:bold;font-size:14px;">Cancel</button></div>';
        document.body.appendChild(d);
        const ta = d.querySelector('#scOcrTx'), st = d.querySelector('#scOcrSt'), tb = d.querySelector('#scOcrTb'), ok = d.querySelector('#scOcrOk');
        ta.value = text; let cur = null, lastV = null, armed = false;
        // v281 (Main): a photo can produce numbers that look like a success. Before anything may be added the
        // points are checked: a point far from the rest, an odd gap, or a point number that is not a point number.
        const idOk = s => /^(?=.*\d)[A-Za-z\u0600-\u06FF0-9][A-Za-z\u0600-\u06FF0-9 ._\/-]{0,11}$/.test(String(s == null ? '' : s).trim());
        const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
        // v283+1 (review): a healthy table was flagged because "P1" was read as "Pl". Letter/digit lookalikes in the
        // point number are repaired when the table's ids agree on a shape (P+digits, or plain digits).
        const fixIds = pts => {
            if (pts.length < 2) return pts;
            const L2D = { l: '1', I: '1', i: '1', O: '0', o: '0', S: '5', s: '5', B: '8', Z: '2', G: '6', D: '0', Q: '0', T: '7', '|': '1', A: '4' };
            const norm = v => String(v == null ? '' : v).trim().split('').map(c => L2D[c] || c).join('');
            // v284+1 (review): the ids are repaired as a SEQUENCE, not one by one: the table's dominant prefix is taken
            // (P in P1..Pn) and every id becomes prefix+number; an id too broken to read (PS, Pi, pA) takes its own
            // place in the run. Nothing is renamed when the table does not look like one prefix plus numbers.
            const parsed = pts.map(p => { const m = /^([A-Za-z])[A-Za-z0-9|]{0,5}$/.exec(String(p.id).trim());
                if (!m) return null; const rest = norm(String(p.id).trim().slice(1));
                return { pre: m[1].toUpperCase(), num: /^[0-9]{1,6}$/.test(rest) ? parseInt(rest, 10) : null }; });
            const okPre = parsed.filter(q => q && q.num != null);
            if (okPre.length >= Math.max(2, Math.ceil(pts.length * 0.4))) {
                const cnt = {}; okPre.forEach(q => { cnt[q.pre] = (cnt[q.pre] || 0) + 1; });
                const pre = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
                const used = new Set(okPre.map(q => q.num));
                pts.forEach((p, i) => { const q = parsed[i];
                    let num = q && q.num != null ? q.num : null;
                    if (num == null) { let k = i + 1; while (used.has(k) && k < 1e6) k++; if (k < 1e6) { num = k; used.add(k); } }
                    if (num != null) p.id = pre + num; });
                return pts;
            }
            const nu = pts.filter(p => /^[0-9]+$/.test(p.id)).length;
            if (nu >= Math.max(2, Math.ceil(pts.length * 0.6))) {
                pts.forEach(p => { if (/^[0-9]+$/.test(p.id) || p.id.length > 3) return;
                    const f = norm(p.id); if (/^[0-9]+$/.test(f)) p.id = f; });
            }
            return pts;
        };
        // one column's residual against a straight line fitted through every OTHER point: a single misread digit
        // breaks the line while the real points stay on it. Only used when the table is near-linear (median
        // residual <= 0.5 m), so a genuinely scattered point table can never be flagged for its shape.
        const lineOut = (arr) => {
            const n = arr.length; if (n < 4) return null;
            const fit = idx => {
                const sl = [];
                for (let a = 0; a < idx.length; a++) for (let b = a + 1; b < idx.length; b++) sl.push((arr[idx[b]] - arr[idx[a]]) / (idx[b] - idx[a]));
                if (!sl.length) return null;
                sl.sort((x, y) => x - y);
                const beta = sl[sl.length >> 1];
                const ic = idx.map(i => arr[i] - beta * (i + 1)).sort((x, y) => x - y);
                return { a: ic[ic.length >> 1], b: beta };
            };
            const medAbs = a => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[s.length >> 1]; };
            const steps = []; for (let i = 1; i < n; i++) steps.push(Math.abs(arr[i] - arr[i - 1]));
            const tol = Math.max(0.5, 0.25 * median(steps));   // this column's own scale, not the plan distance
            const all = arr.map((_, i) => i), f = fit(all); if (!f) return null;
            const r = all.map(i => arr[i] - (f.a + f.b * (i + 1)));
            let w = 0; r.forEach((v, k) => { if (Math.abs(v) > Math.abs(r[w])) w = k; });
            const rest = all.filter(i => i !== w); if (rest.length < 4) return null;
            const f2 = fit(rest), r2 = rest.map(i => arr[i] - (f2.a + f2.b * (i + 1))), med2 = medAbs(r2);
            // the rest of the table must be a straight run (<= 0.5 m off it) before shape can judge anything;
            // a genuinely scattered table is never flagged for its shape.
            if (!(med2 <= Math.min(2.0, tol))) return null;   // only a straight run is judged by shape (<= 2 m)
            const t = Math.max(1.0, 6 * med2), out = new Set();
            if (Math.abs(r[w]) > t) out.add(w);
            r2.forEach((v, k) => { if (Math.abs(v) > t) out.add(rest[k]); });
            return out.size ? out : null;
        };
        const validate = pts => {
            const bad = new Set(), why = new Map(), N = pts.length;
            if (N >= 3) {
                const medE = median(pts.map(p => +p.e)), medN = median(pts.map(p => +p.n));
                pts.forEach((p, i) => { const dd = Math.hypot(+p.e - medE, +p.n - medN); if (dd > 10000) { bad.add(i); why.set(i, 'about ' + Math.round(dd / 1000) + ' km away from the rest'); } });
                const sp = []; for (let i = 1; i < N; i++) sp.push(Math.hypot(+pts[i].e - +pts[i - 1].e, +pts[i].n - +pts[i - 1].n));
                const md = median(sp);
                if (md > 0) for (let i = 1; i < N; i++) { const dd = sp[i - 1]; if (dd > 8 * md && dd > 100) { bad.add(i); if (!why.has(i)) why.set(i, 'odd gap of ' + Math.round(dd) + ' m from the point before it'); } }
                // v284+1 (review): the "off the straight run" test is REMOVED. A healthy scattered table (N 456.789 /
                // 480.125 / 455.500 / 430.750 / 410.333) was flagged for its shape, and a false alarm on good numbers
                // is worse than a missed digit. What is left is distance from the rest, an odd gap, and the id run.
            }
            // point numbers must be a clean run: duplicates and numbers out of order are flagged
            const num = pts.map(p => { const m = /^([A-Za-z]*)([0-9]+)$/.exec(String(p.id).trim()); return m ? { pre: m[1], v: parseInt(m[2], 10) } : null; });
            if (num.every(Boolean) && N >= 2) {
                const seen = new Map();
                num.forEach((q, i) => { if (seen.has(q.v)) { bad.add(i); if (!why.has(i)) why.set(i, 'point number ' + q.v + ' is repeated'); } else seen.set(q.v, i); });
                let inc = 0, dec = 0; for (let i = 1; i < N; i++) { if (num[i].v > num[i - 1].v) inc++; else if (num[i].v < num[i - 1].v) dec++; }
                if (inc >= N - 1 || dec >= N - 1) for (let i = 1; i < N; i++) { const up = inc >= N - 1; if (up ? num[i].v < num[i - 1].v : num[i].v > num[i - 1].v) { bad.add(i); if (!why.has(i)) why.set(i, 'point number ' + num[i].v + ' is out of order'); } }
            }
            pts.forEach((p, i) => { if (!idOk(p.id)) { bad.add(i); if (!why.has(i)) why.set(i, 'point number "' + String(p.id) + '" is not a point number'); } });
            return { bad: bad, why: why };
        };
        const upd = () => {
            const raw = normDigits(ta.value); cur = parseText(raw); if (cur && cur.pts) fixIds(cur.pts); lastV = cur ? validate(cur.pts) : null;
            const nb = lastV ? lastV.bad.size : 0;
            if (!ta.value.trim()) { st.style.color = '#f85149'; st.textContent = 'Nothing readable found. Try a sharper, straighter image.'; }
            else if (!cur) { st.style.color = '#f85149'; st.textContent = 'No point table recognised yet. Fix the text above.'; }
            else if (nb) { st.style.color = '#f85149'; st.innerHTML = '\u26a0 <b dir="ltr">' + nb + '</b> of <b dir="ltr">' + cur.pts.length + '</b> points look wrong (marked below). Check them against the image.'; }
            else { st.style.color = '#3fb950'; st.innerHTML = '<span>Points found</span> <b dir="ltr">' + cur.pts.length + '</b>'; }
            tb.innerHTML = cur ? '<table style="border-collapse:collapse;font:11px monospace;width:100%;"><tr style="color:#8b949e"><td>ID</td><td>E</td><td>N</td><td>Z</td></tr>' +
                cur.pts.slice(0, 200).map((p, i) => '<tr' + (lastV.bad.has(i) ? ' style="background:#3d1418;color:#ffb3b3"' : '') + '><td>' + (lastV.bad.has(i) ? '\u26a0 ' : '') + esc(p.id) + '</td><td>' + (+p.e).toFixed(3) + '</td><td>' + (+p.n).toFixed(3) + '</td><td>' + (+p.z).toFixed(3) + '</td></tr>').join('') + '</table>' +
                (nb ? '<div style="margin-top:6px;color:#ffb3b3;font-size:11px;direction:ltr;">' + cur.pts.slice(0, 200).map((p, i) => lastV.bad.has(i) ? i + 1 + '. ' + esc(String(p.id)) + ': ' + esc(lastV.why.get(i) || '') : '').filter(Boolean).slice(0, 6).join('<br>') + '</div>' : '') : '';
            ok.disabled = !cur; ok.style.opacity = cur ? '1' : '.4';
            ok.style.background = nb ? '#da3633' : '#238636';
            ok.textContent = nb ? (armed ? 'Tap again to add anyway (' + nb + ' wrong)' : 'Add points \u2014 ' + nb + ' look wrong') : 'Add points';
        };
        ta.addEventListener('input', () => { armed = false; upd(); }); upd();
        d.querySelector('#scOcrNo').onclick = () => { d.remove(); cmdPrompt.innerText = 'OCR IMPORT CANCELLED: nothing added'; };
        ok.onclick = () => {
            if (!cur) return;
            const nb = lastV ? lastV.bad.size : 0;
            if (nb && !armed) { armed = true; upd(); try { cmdPrompt.innerText = 'OCR: ' + nb + ' points look wrong - tap Add again only after checking them'; } catch (_) { } return; }
            d.remove(); saveHistory();
            cur.pts.forEach(p => entities.push({ type: 'point', id: p.id, e: p.e, n: p.n, z: p.z, code: p.code, layer: 'POINTS', fmt: 'OCR' }));
            try { zoomExtents(); render(); } catch (_) {}
            cmdPrompt.innerText = 'IMPORTED ' + cur.pts.length + ' POINTS (OCR, reviewed)' + (nb ? ' - ' + nb + ' were marked as suspect' : '');
        };
        return d;
    }
    function busy(msg) {
        let d = document.getElementById('scOcrBusy');
        if (!d) { d = document.createElement('div'); d.id = 'scOcrBusy'; d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10000;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;color:#e6edf3;font:14px system-ui;text-align:center;padding:20px;'; document.body.appendChild(d); }
        d.textContent = msg; return d;
    }
    async function run(file) {
        const b = busy('Reading the image... first use loads about 11 MB, then works offline');
        try {
            const c = prep(await loadImage(file));
            const w = await getWorker(m => { b.textContent = 'Reading the image... ' + m; });
            const r = await w.recognize(c);
            b.remove(); review(normDigits(r.data.text || ''));
        } catch (e) { b.remove(); review(''); cmdPrompt.innerText = 'OCR FAILED: ' + (e && e.message || e); }
    }
    window.SC_ocrRun = run; window.SC_ocrNorm = normDigits;
    window.SC_openOcr = function () {
        const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none';
        f.onchange = () => { if (f.files && f.files[0]) run(f.files[0]); f.remove(); };
        document.body.appendChild(f); f.click();
        cmdPrompt.innerText = 'Choose a screenshot or photo of a point table';
    };
})();

// ===== js/version.js =====
// JannahCAD - VERSION + RELIABLE UPDATE (additive). Version is bumped together with sw.js CACHE_NAME on every deploy.
window.SC_VERSION = 'v3375';
/* v3263 (Main 17:18): the build stamp lived only in js/version.js, which main.html never loads - it is fetched as text
   for the version label - so any tester reading SC_BUILD got the frozen v3191/123 of a file the page never runs. The
   stamp now sits next to SC_VERSION in the loaded bundle: version from SC_VERSION, code from config/updates.json. */
window.SC_BUILD = { version: window.SC_VERSION || '', versionCode: null };
try { document.documentElement.setAttribute('data-build', window.SC_BUILD.version); } catch (_) { }
try {
    fetch('config/updates.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        var vc = (j && (j.versionCode != null ? j.versionCode : (j.latest && j.latest.versionCode)));
        if (vc == null) return;
        window.SC_BUILD.versionCode = vc;
        try { document.documentElement.setAttribute('data-build-code', String(vc)); } catch (_) { }
    }).catch(function () { });
} catch (_) { }
// APK only: tell the Android shell which version is installed AND complete in the service-worker cache, so offline start never falls back to an older bundled copy. Never runs in a browser (no SCAndroid).
try { if (window.SCAndroid && typeof window.SCAndroid.setAppVer === 'function' && window.caches) { const __v = window.SC_VERSION, __t = () => caches.has('sc-' + __v).then(ok => { if (!ok) return; /* complete only if EVERY file listed in sw.js APP_FILES is in this version's cache (install tolerates failed files) */ return fetch('sw.js', { cache: 'no-store' }).then(r => r.text()).then(src => { const m = /APP_FILES\s*=\s*\[([\s\S]*?)\]/.exec(src); if (!m) return; const list = (m[1].match(/'[^']+'/g) || []).map(s => s.slice(1, -1)); if (!list.length) return; return caches.open('sc-' + __v).then(c => Promise.all(list.map(u => c.match(u)))).then(r => { if (r.every(Boolean)) window.SCAndroid.setAppVer(__v); }); }); }).catch(() => { }); window.addEventListener('load', () => setTimeout(__t, 4000)); } } catch (_) { }
(function () {
    const V = window.SC_VERSION;
    // visible version: in the title bar and on the splash
    function tag() {
        const t = document.querySelector('.app-title');
        if (t && !document.getElementById('scVerTag')) {
            const s = document.createElement('span'); s.id = 'scVerTag'; s.textContent = ' ' + V;
            s.style.cssText = 'font-size:11px;color:#58a6ff;border:1px solid #30363d;border-radius:10px;padding:3px 8px;margin-left:6px;cursor:pointer;';
            s.onclick = openVer; t.appendChild(s);
        }
        const sp = document.getElementById('scSplash');
        if (sp && !document.getElementById('scSplVer')) { const d = document.createElement('div'); d.id = 'scSplVer'; d.style.cssText = 'margin-top:8px;font:12px system-ui,sans-serif;color:#6e7681;'; d.textContent = 'Version ' + V; sp.appendChild(d); }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tag); else tag();

    // v3099: an update is never destructive. This is a plain reload - no unregister, no cache clear,
    // no download, no install. The service worker owns upgrading the files (it reads the channel manifest itself).
    /* v3196 (Main 15:06): the update tap used to wait for a NEW service worker to take control. On a device whose app
       origin still serves an old worker script, that never happens - the worker script cannot be replaced there - so the
       tap always ended in "failed". This installs the build the channel lists into the cache itself and writes the marker
       the worker reads at startup ('/served' in sc-meta), then reloads. The old worker then serves the new build. */
    window.SC_installFromChannel = async function (onStep) {
        const base = 'https://jannahworksapp.github.io/Jannah_updates/site/';
        const say = t => { try { if (onStep) onStep(t); } catch (_) { } };
        /* v3266 (Main 21:47): the tap ended in "failed" on a phone with "Failed to execute 'json' on 'Response':
           Unexpected end of JSON input" while the channel was healthy. A 304 (an If-None-Match the network layer
           added) or a cut body arrives as a Response with no text, and .json() throws on it. One retry with a
           fresh cache-bust and a plain parse, so a body that is not there is fetched again instead of reported. */
        const getJSON = async url => {
            let last = null;
            for (let n = 0; n < 3; n++) {
                try {
                    const r = await fetch(url + '?_=' + Date.now() + (n ? '&r=' + n : ''), { cache: 'no-store' });
                    if (!r || r.status === 304) { last = new Error('not-modified'); continue; }
                    const txt = await r.text();
                    if (!txt || !txt.trim()) { last = new Error('empty'); continue; }
                    return JSON.parse(txt);
                } catch (e) { last = e; }
            }
            throw last || new Error('no manifest');
        };
        const m = await getJSON(base + 'update.json');
        if (!m || !m.version || !Array.isArray(m.files) || !m.files.length) throw new Error('no manifest');
        const c = await caches.open('sc-' + m.version);
        let i = 0;
        for (const f of m.files) {
            i++;
            if (i % 20 === 0) say(i + ' / ' + m.files.length);
            let r = await fetch(base + f, { cache: 'no-store' });
            /* v3266 (Main 21:47): a 304 or an empty body is fetched once more before it is called a failure. */
            for (let n = 0; n < 3; n++) {
                if (r && r.ok && r.status !== 304) {
                    const probe = await r.clone().blob();
                    if (probe && probe.size) break;
                }
                r = await fetch(base + f + '?_=' + Date.now() + '&r=' + (n + 1), { cache: 'no-store' });
            }
            if (!r || !r.ok) throw new Error(f);
            const body = await r.blob();
            if (!body || !body.size) throw new Error(f);
            const h = new Headers();
            r.headers.forEach((v, k) => { if (k !== 'content-encoding' && k !== 'content-length') h.set(k, v); });
            await c.put(f, new Response(body, { status: 200, statusText: 'OK', headers: h }));
        }
        const idx = await c.match('index.html', { ignoreSearch: true });
        if (idx) await c.put('./', idx.clone());
        const meta = await caches.open('sc-meta');
        await meta.put('/served', new Response(m.version));
        return m.version;
    };

    window.SC_updateNow = async function (opts) {
        window.SC_saveOK = undefined;
        let saveThrew = false;
        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { saveThrew = true; }
        if (saveThrew || window.SC_saveOK === false) { try { if (window.SC_toast) window.SC_toast('\u2716 Update cancelled: the project could not be saved. Nothing was changed.', 12000); } catch (_) {} return; }
        try { sessionStorage.removeItem('sc_rl'); } catch (_) {}
        SC_reloadOnce(location.pathname + '?u=' + Date.now());
    };
    function openVer() {
        if (document.getElementById('scVerDlg')) return;
        const d = document.createElement('div'); d.id = 'scVerDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(86vw,320px);color:#e6edf3;text-align:center;">' +
            '<div style="font-size:17px;font-weight:bold;">JannahCAD ' + V + '</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;">تحديث الآن يمسح الذاكرة المؤقتة ويعيد التحميل (يُحفظ عملك أولاً). / Update now clears the cache and reloads (your work is saved first).</div>' +
            '<button id="scVerUp" style="width:100%;min-height:48px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">تحديث الآن / Update now</button>' +
            '<button id="scVerX" style="width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:15px;">إغلاق / Close</button></div>';
        document.body.appendChild(d);
        document.getElementById('scVerX').onclick = () => d.remove();
        document.getElementById('scVerUp').onclick = () => { document.getElementById('scVerUp').textContent = '...'; window.SC_updateNow({force:true}); };
    }
    window.SC_openVersion = openVer;
    // after an update: say so once (the page reloads by itself, so without this the owner never sees that it updated)
    try {
        const lv = localStorage.getItem('SC_lastVer');
        if (lv && lv !== V) setTimeout(() => { try { window.SC_notify && window.SC_notify.show('Updated', 'JannahCAD ' + lv + ' to ' + V, 'ok'); } catch (_) {} }, 7500);
        localStorage.setItem('SC_lastVer', V);
    } catch (_) {}

    // a new service worker took control (skipWaiting): reload now if idle, otherwise show a banner
    let shown = false;
    window.SC_reloadForUpdate = function () {
        const idle = () => {
            try {
                if (activeTool !== 'select' && activeTool !== 'pan') return false;
                if (stepPoints.length) return false;
                const m = document.getElementById('universalModal'); if (m && getComputedStyle(m).display !== 'none') return false;
            } catch (_) {}
            return true;
        };
        const _netUrl = () => location.pathname + '?u=' + Date.now();
        // v259 (adversarial pass, 07:39): this path reloads too (the new worker took control), so it obeys the same rule
        // as SC_updateNow: a save that fails - by throwing or by setting SC_saveOK false - means no reload, and the user
        // is told. Otherwise a storage-full phone would reload straight over unsaved work.
        const saveFirst = () => {
            window.SC_saveOK = undefined;
            let threw = false;
            try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { threw = true; }
            if (!threw && window.SC_saveOK !== false) return true;
            try { if (window.SC_toast) window.SC_toast('\u2716 ' + (window.SC_t ? window.SC_t('Update postponed: the project could not be saved. Nothing was changed.') : 'Update postponed: the project could not be saved. Nothing was changed.'), 14000); } catch (_) {}
            return false;
        };
        if (idle()) { if (!saveFirst()) return; SC_reloadOnce(_netUrl()); return; }
        if (shown) return; shown = true;
        const b = document.createElement('div');
        /* v3278 (dev 02:04): the bar was a full-width strip at top:0, so it covered the whole first toolbar row (measured on v3277:
           7 buttons - Area, COGO, Field, Points, Snap, Layers, Data - sat under it and a tap on Data hit the bar). It is now a
           compact pill below the toolbar row, and the container never takes a tap: only its UPDATE button does. No toolbar
           button is moved or resized. */
        b.style.cssText = 'position:fixed;top:52px;right:6px;left:auto;max-width:calc(100% - 12px);z-index:99998;pointer-events:none;background:#1f6feb;color:#fff;padding:8px 10px;font-size:13px;font-weight:bold;display:flex;gap:8px;align-items:center;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.45);';
        b.innerHTML = '<span>إصدار جديد، اضغط للتحديث / New version, tap to update</span><button style="min-height:44px;padding:0 16px;pointer-events:auto;border:0;border-radius:8px;background:#21262d;color:#e6edf3;border:1px solid #30363d;font-weight:bold;">UPDATE</button>';
        b.querySelector('button').onclick = () => { if (!saveFirst()) return; SC_reloadOnce(_netUrl()); };
        document.body.appendChild(b);
    };
})();

// ===== js/english.js =====
// StakeCAD Survey - ENGLISH NAMES (additive). every command / folder / menu name is written in English only.
// Strips the Arabic half of bilingual labels ("Name / اسم", "Name (اسم)") inside menus, folders, buttons and settings.
// Splash, notes, help text, project names and user data are not touched.
(function () {
    const SCOPE = '.app-title,#scDock,#scStrip,#scTopbar,.sc-hm-nav,.sc-hm-top,.sc-sp-top,.sc-sp-body,.sc-set-section,#scDrawer,.sc-hm-plus,.sc-hm-tabs,.sc-hm-sec,.sc-hm-grid,.sc-update-bar';
    const AR = /[\u0600-\u06FF]/;
    function clean(s) {
        return s.replace(/\s*\/\s*[\u0600-\u06FF][^\n]*$/, '').replace(/\s*\([\u0600-\u06FF\s]+\)/g, '').replace(/\s*\/\s*[\u0600-\u06FF][\u0600-\u06FF\s]*(?=[:(]|$)/g, '');
    }
    function run() {
        document.querySelectorAll(SCOPE).forEach(root => {
            root.querySelectorAll('.sc-dk-ar').forEach(e => { if (e.style.display !== 'none') e.style.display = 'none'; });
            const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            let n; while ((n = w.nextNode())) {
                const v = n.nodeValue; if (!AR.test(v)) continue;
                const p = n.parentElement; if (!p || p.closest('.sc-hm-card,#scSplash,textarea,input,.sc-hm-in,select,option,[data-no-i18n]')) continue;
                let c = clean(v);
                if (c === v && (p.closest('#scTopbar') || p.closest('.app-title')) && /[A-Za-z]/.test(v)) c = v.replace(/\s*[\u0600-\u06FF][\u0600-\u06FF\s]*/g, ' ').replace(/\s+$/, '');
                if (c !== v && c.trim()) n.nodeValue = c;
            }
        });
    }
    let q = 0;
    function sched() { if (q) return; q = requestAnimationFrame(() => { q = 0; try { run(); } catch (_) {} }); }
    function start() { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true }); sched(); }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    window.SC_englishClean = run;
})();

// ===== js/messages.js =====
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

// ===== js/drawings.js =====
// SurveyCAD Pro - DRAWING MANAGER (Phase-9, additive).
// AutoCAD mobile / DWG FastView style file manager: named drawings stored on
// the device, recent-first, New / Open / Rename / Duplicate / Delete, plus
// "Open .scad from device". The old single-slot SurveyCAD_Backup stays the
// crash-recovery slot; the manager adds named slots on top, read-only to the
// original save/restore logic (same data shape, same restore code path).
(function () {
    const LS = 'SC_Drawings';

    /* v3350: every internal reader of the list - the manager, the background writers and the recovery module - goes through
       the tombstone filter too, so nothing can carry a deleted name back into storage. */
    function store() { const r = storeRaw(); return (window.SC_dropMarked ? window.SC_dropMarked(r) : r); }
    function storeRaw() {
        try {
            let o = JSON.parse(localStorage.getItem(LS));
            if (!(o && typeof o === 'object' && !Array.isArray(o) && o.list && typeof o.list === 'object' && !Array.isArray(o.list))) o = { current: null, list: {} };
            /* v3340 (Main 05:15): the count a save wrote is the truth for every record read out of SC_Drawings, applied
               here - the one place every reader of the list passes through - so no load path can take a longer array over
               the count a save wrote. SC_recFix cuts a self-contradicting record to its count and leaves big records alone. */
            try { if (window.SC_recFix && o && o.list) Object.keys(o.list).forEach(function (k) { o.list[k] = window.SC_recFix(o.list[k]); }); } catch (_) { }
            /* v3334 (Main 03:22): a hard kill can lose the localStorage copy while the device copy survives. The boot seeds
               the store from the device record, so the drawing keeps its name and the next save lands in the same record. */
            try {
                /* v3340 (Main 05:13): the boot seed is a copy from before the session. Once a real edit has happened it may
                   not feed store(), or openDrawingCore (b5.js:2550) writes the older list straight back over the save. */
                const sd = (window.SC_bootCopyAllowed && !window.SC_bootCopyAllowed()) ? null : window.SC_storeSeed;
                if (sd && sd.list && typeof sd.list === 'object') {
                    Object.keys(sd.list).forEach(function (k) { const a = o.list[k], b = sd.list[k];
                        if (!a || (((a.entities || []).length) < ((b.entities || []).length))) o.list[k] = b; });
                    if (!o.current || !o.list[o.current]) o.current = sd.current || o.current;
                }
            } catch (_) { }
            return o;
        } catch (_) { return { current: null, list: {} }; }
    }
    function saveStore(s, authoritative) {
        /* v3340 (Main 05:15): a record whose count and its array disagree cannot be written. The count is taken from the
           array in the same call, for every drawing in the list, so no caller - a timer, a merge, a stale list - can
           store a record that says one number and holds another. Big records keep their count in items with an empty
           array, so they are left as they are. */
        try {
            if (s && s.list && typeof s.list === 'object') {
                Object.keys(s.list).forEach(function (k) {
                    var r = s.list[k];
                    if (!r || r.big || !Array.isArray(r.entities)) return;
                    if (typeof r.items === 'number' && r.items !== r.entities.length) { r.items = r.entities.length; window.SC_cntFixed = (window.SC_cntFixed || 0) + 1; }
                });
            }
        } catch (_) { }
        /* v3334 (Main 03:31): no caller of saveStore may lower a stored record. Whatever list arrives, every drawing that
           is already stored keeps its stored copy when it holds more items, unless the board carries a real edit. */
        try {
            if (window.SC_dirty !== true && !authoritative && s && s.list && typeof s.list === 'object') {
                const _o = JSON.parse(localStorage.getItem(LS) || 'null');
                if (_o && _o.list && typeof _o.list === 'object') {
                    Object.keys(_o.list).forEach(function (k) {
                        const a = _o.list[k], b = s.list[k];
                        if (!a) return;
                        if (!b) { s.list[k] = a; window.SC_storeKept = k; return; }
                        if (((a.entities || []).length) > ((b.entities || []).length)) { s.list[k] = a; window.SC_storeKept = k; }
                    });
                    if ((!s.current || !s.list[s.current]) && _o.current) s.current = _o.current;
                }
            }
        } catch (_) { }
        try { localStorage.setItem(LS, JSON.stringify(s)); return true; }
        catch (e) {
            // v3084 (Main 06:51): one language, no raw exception in the toast - the browser string goes to the console only.
            window.SC_lastSaveError = String((e && e.message) || e);
            try { console.warn('[SC] save failed:', window.SC_lastSaveError); } catch (_) {}
            try { if (window.SC_toast && !window.SC_saveQuiet) { const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
                window.SC_toast(_ar ? '\u274c \u0644\u0645 \u064a\u062a\u0645 \u0627\u0644\u062d\u0641\u0638 \u2014 \u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062c\u0647\u0627\u0632 \u0645\u0645\u062a\u0644\u0626\u0629 \u0623\u0648 \u0645\u062d\u0638\u0648\u0631\u0629'
                                       : '\u274c NOT SAVED \u2014 device storage is full or blocked', 9000); } } catch (_) {}
            return false;
        }
    }
    // ---- v95: BIG drawings (over 3000 items) are stored in IndexedDB, not localStorage (which is ~5 MB and froze / failed with 100k items) ----
    const BIG_N = 3000, BIG_B = 1200000, BigMem = {}; let bigTimers = {};
    /* v3180 (Main 12:37, DWG save loss): the big-drawing rule was a count only (3000 items), so a 234-item board
       holding one 98k-vertex polyline (5.7 MB) took the localStorage branch and every write died on
       QuotaExceededError. Size decides too: a board whose entities exceed BIG_B bytes lives in IndexedDB. */
    function boardBytes() { try { if (typeof entities === 'undefined' || !entities || !entities.length) return 0; return JSON.stringify(entities).length; } catch (_) { return 0; } }
    function isBigBoard() { return entities.length > BIG_N || boardBytes() > BIG_B; }
    window.SC_BIG_N = BIG_N; window.SC_BIG_B = BIG_B; window.SC_isBig = isBigBoard; window.SC_boardBytes = boardBytes;
    function idb() {
        return new Promise((res, rej) => {
            if (!window.indexedDB) return rej(new Error('IndexedDB is not available'));
            const r = indexedDB.open('sc_big', 1);
            r.onupgradeneeded = () => { r.result.createObjectStore('d'); };
            r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error || new Error('IndexedDB open failed'));
        });
    }
    /* v3181 (Main 12:53): a polyline's vertices are 54 bytes each as {e,n,z} JSON and can be most of a board. In the
       big store only, each such polyline's points become one base64 Float64 buffer (three doubles per point, 24 bytes,
       no precision lost) and are unpacked back to the same {e,n,z} objects on read. In-memory entities never change.
       An entity whose points carry any field other than e, n and z is stored unpacked and counted in SC_packSkipped. */
    function packPts(e) {
        const p = e && e.pts;
        if (!p || !p.length) return e;
        for (let i = 0; i < p.length; i++) {
            const q = p[i];
            if (!q || q.e === undefined || q.n === undefined || q.z === undefined || Object.keys(q).length !== 3) { window.SC_packSkipped = (window.SC_packSkipped || 0) + 1; return e; }
        }
        try {
            const a = new Float64Array(p.length * 3);
            for (let i = 0, j = 0; i < p.length; i++) { const q = p[i]; a[j++] = q.e; a[j++] = q.n; a[j++] = q.z; }
            const u8 = new Uint8Array(a.buffer); let bin = '';
            for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
            const o = Object.assign({}, e); delete o.pts; o.ptsB64 = btoa(bin); o.ptsN = p.length;
            return o;
        } catch (_) { return e; }
    }
    function unpackPts(e) {
        if (!e || !e.ptsB64) return e;
        try {
            const bin = atob(e.ptsB64), u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            const a = new Float64Array(u8.buffer), n = e.ptsN || Math.floor(a.length / 3), pts = new Array(n);
            for (let i = 0, j = 0; i < n; i++) pts[i] = { e: a[j++], n: a[j++], z: a[j++] };
            const o = Object.assign({}, e); delete o.ptsB64; delete o.ptsN; o.pts = pts;
            return o;
        } catch (_) { return e; }
    }
    function packBoard(d) { try { if (!d || !d.entities || !d.entities.length) return d; return Object.assign({}, d, { entities: d.entities.map(packPts), ptsPacked: 1 }); } catch (_) { return d; } }
    function unpackBoard(d) { try { if (!d || !d.entities || !d.ptsPacked) return d; return Object.assign({}, d, { entities: d.entities.map(unpackPts) }); } catch (_) { return d; } }
    window.SC_packBoard = packBoard; window.SC_unpackBoard = unpackBoard;
    function bigPut(name, data) { data = packBoard(data); return idb().then(db => new Promise((res, rej) => { const tx = db.transaction('d', 'readwrite'); tx.objectStore('d').put(data, name); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error || new Error('write aborted (storage full?)')); }; })); }
    function bigGet(name) { return idb().then(db => new Promise((res, rej) => { const tx = db.transaction('d', 'readonly'), q = tx.objectStore('d').get(name); q.onsuccess = () => { db.close(); res(unpackBoard(q.result)); }; q.onerror = () => { db.close(); rej(q.error); }; })); }
    function bigDel(name) { return idb().then(db => new Promise(res => { const tx = db.transaction('d', 'readwrite'); tx.objectStore('d').delete(name); tx.oncomplete = tx.onerror = () => { db.close(); res(); }; })).catch(() => {}); }
    const bigPend = {};
    function bigSchedule(name, data, now) {
        BigMem[name] = data; clearTimeout(bigTimers[name]); delete bigPend[name];
        const go = () => { delete bigPend[name]; const t0 = Date.now(); window.SC_bigSaving = (window.SC_bigSaving || 0) + 1; bigPut(name, data).then(() => { try { /* v3239 (Main 00:42): no live-size figure is written into the stored record any more. */ } catch (_) {} window.SC_bigSaving--; window.SC_bigLast = { name: name, items: data.entities.length, ms: Date.now() - t0, ok: true }; if (window.SC_toast) window.SC_toast(window.SC_saveBigOnly ? window.SC_tv('⚠ Data written to device storage but NOT in the Recent list: {name} ({n} items)', { name: name, n: data.entities.length }) : window.SC_tv('✔ SAVED\n{name}: {n} items (large drawing, device storage)', { name: name, n: data.entities.length }), 3500); }).catch(e => { window.SC_bigSaving--; window.SC_bigLast = { name: name, ok: false, err: String(e && e.message || e) }; if (window.SC_toast) window.SC_toast(window.SC_tv('✖ SAVE FAILED\n{name}: {err}', { name: name, err: (e && e.message || e) }), 9000); }); };
        if (now || document.visibilityState === "hidden") go(); else { bigPend[name] = 1; bigTimers[name] = setTimeout(go, 700); }
    }
    /* v3182 (Main 13:28): the list record is written to localStorage and the thumbnail was storing whole entities -
       150 of them with every vertex, which put 5.19 MB of a 5.7 MB board back into the list and left the next, slightly
       larger file with no save at all. The thumbnail now carries only what a 160x110 picture needs: points as one pair,
       lines as their two ends, a polyline as at most 12 evenly spaced vertices, circles by centre and radius.
       The list record no longer grows with the drawing's vertex count. */
    function thumbSample(ents) {
        const MAXE = 60, MAXP = 12, out = [];
        const k = Math.max(1, Math.floor(ents.length / MAXE));
        for (let i = 0; i < ents.length && out.length < MAXE; i += k) {
            const e = ents[i]; if (!e) continue; const t = e.type;
            try {
                if (t === 'point') out.push({ type: 'point', e: +e.e, n: +e.n });
                else if (t === 'line' && e.p1 && e.p2) out.push({ type: 'line', p1: { e: +e.p1.e, n: +e.p1.n }, p2: { e: +e.p2.e, n: +e.p2.n } });
                else if ((t === 'pline' || t === 'rect') && e.pts && e.pts.length) {
                    const p = e.pts, step = Math.max(1, Math.ceil(p.length / MAXP)), q = [];
                    for (let j = 0; j < p.length && q.length < MAXP; j += step) q.push({ e: +p[j].e, n: +p[j].n });
                    out.push({ type: 'pline', closed: !!e.closed, pts: q });
                }
                else if ((t === 'circle' || t === 'arc') && e.center) out.push({ type: t, center: { e: +e.center.e, n: +e.center.n }, radius: +e.radius || 0 });
            } catch (_) { }
        }
        return out;
    }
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
        if (isBigBoard()) return { entities: [], big: true, items: entities.length, pts: entities.filter(e => e.type === 'point').length, thumbEnts: thumbSample(entities), idTags: [], sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, layCase: window.SC_layerCase || {}, view: (window.SC_viewGet ? window.SC_viewGet() : null), updatedAt: Date.now(), impV: window.SC_IMPV || 0 };
        return { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, layCase: window.SC_layerCase || {}, view: (window.SC_viewGet ? window.SC_viewGet() : null), updatedAt: Date.now(), impV: window.SC_IMPV || 0 };
    }
    function drawingInfo(d, isCur) {
        /* v3141: the manager row shows the LIVE entity count for the open drawing, not the last saved one. */
        const _lv = (isCur && typeof entities !== 'undefined' && entities) ? entities : null;
        const n = _lv ? _lv.length : (d.big ? d.items : (d.entities || []).length);
        /* v3185 (Main 14:07): the row printed the size of the stored RECORD, which for a heavy board is the small stub,
           so a 20.7 MB board read «4 items · 3 KB». The real board size is written into the record when the big store
           saves it; when it is not there (a board saved by an older build) the row drops the size rather than print a
           number that is off by a factor of thousands. */
        /* v3239 (Main 00:42): the row reports the size of the STORED record in SC_Drawings, never the live board.
           v3236 had written the live board's own byte count into the record as d.bytes, so a 4-item, 20.6 MB board
           read «4 items · 21167 KB» while SC_Drawings held 2,098 characters for it. */
        const _bytes = JSON.stringify(d || {}).length;
        const kb = _bytes ? Math.max(1, Math.round(_bytes / 1024)) : 0;
        // v3084 (Main 06:51): the count leads the line; in Arabic mode the words are Arabic and the numbers keep ASCII digits.
        const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        /* v3084 (Main 06:54): full Arabic line. Every numeric field sits in its own <bdi dir="ltr"> so the Latin
           run cannot be pushed away from the Arabic word it belongs to; the count word follows the Arabic plural rule. */
        const iso = v => '<bdi dir="ltr">' + v + '</bdi>';
        if (_ar) {
            const w = (n === 1) ? '\u0639\u0646\u0635\u0631' : (n === 2) ? '\u0639\u0646\u0635\u0631\u0627\u0646'
                    : (n >= 3 && n <= 10) ? '\u0639\u0646\u0627\u0635\u0631' : '\u0639\u0646\u0635\u0631';
            return iso(n) + ' ' + w + (_bytes ? ' \u00b7 ' + iso(kb) + ' \u0643\u064a\u0644\u0648\u0628\u0627\u064a\u062a' : '');
        }
        return iso(n) + (n === 1 ? ' item' : ' items') + (_bytes ? ' \u00b7 ' + iso(kb) + ' KB' : '');
    }
    // migrate the legacy single slot into a named drawing once
    function migrate() {
        const s = store();
        if (s.current || Object.keys(s.list).length) return;
        /* v3266 (بند 11): a pending recovery draft, or an answered «تجاهل», means the old single slot is work the user
           already walked away from. It is not adopted into a named drawing again. */
        try { if (window.SC_recIgnored || localStorage.getItem('scRecIgnored') === '1') return;
              if (localStorage.getItem('SC_Recovery')) return; } catch (_) { }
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
        /* v3332 (Main 02:46): a write never stores FEWER items than the record already stored for the same name unless the
           board carries a real edit after the last save (SC_dirty true). The home screen re-saves the board it loaded at
           start-up, so a smaller board loaded from an older slot replaced a newer saved record (measured on v3331: 2 -> 1
           at boot while the recovery record still held 2). A real delete sets SC_dirty, so a delete still shrinks. */
        const _edited = (window.SC_dirty === true);
        if (_edited && window.SC_bootUnlock) { try { window.SC_bootUnlock('save-edited'); } catch (_) { } }
        if (!_edited) {
            try {
                const _o = JSON.parse(localStorage.getItem('SC_Drawings') || 'null');
                const _r = _o && _o.list && _o.list[nm];
                if (_r && !_r.big && Array.isArray(_r.entities) && Array.isArray(entities) && entities.length < _r.entities.length) {
                    window.SC_bootShrinkBlocked = (_r.entities.length + '->' + entities.length);
                    /* v3339 (Main 04:48): the refusal names itself so the save path can tell a shrink refusal from a
                       storage failure. The words and the guard itself are unchanged. */
                    window.SC_saveRefused = 'shrink';
                    return nm;
                }
                /* v3338 (Main 04:18): the guard is the item count and nothing else. A save writes when the board holds at
                   least as many items as the stored record and is refused only when it holds fewer. The byte-length test is
                   removed: measured on v3337, a save after a silent restore was refused because the live payload serialised
                   shorter (643 -> 564) with the same item count, so the save never landed. */
            } catch (_) { }
        }
        s.list[nm] = snapshot();
        s.current = nm;
        window.SC_cntMismatch = null;
        /* v3133 (Main 09:21): saveStore's own toast cannot know that the recovery slot will accept the data a line later, so it stays
           quiet here and SC_qsave says the true thing (device only, not in the list) after reading the persisted list back. */
        let okStore; window.SC_saveQuiet = true;
        try { okStore = saveStore(s); } finally { window.SC_saveQuiet = false; }
        window.SC_saveOK = okStore; window.SC_saveBig = !!s.list[nm].big; window.SC_saveBigOnly = !okStore && !!s.list[nm].big;
        /* v3340 (Main 05:27): on the Save route the dirty flag is cleared by the caller only after the durable write is
           confirmed; every other route (open, home re-save, boot) clears it here as before. */
        if (okStore) { if (!window.SC_saveDeferDirty) window.SC_dirty = false; try { bigDel('__recovery'); } catch (_) {} }
        /* v3277 (dev 01:59): a successful save left the crash draft and the 30-second recovery snapshot behind, so the next
           start-up raised 'Recover unsaved board' for a board that was already saved (measured on v3276: A saved with 2
           items, reload, the recovery prompt appeared). Both are cleared here, the one point every save route passes. */
        /* v3324 (/chan/, measured 01:16 with the removal counter): this line cleared BOTH slots on every successful
           save, and the home screen re-saves the drawing that was loaded at start-up (b5.js:3774 -> saveCurrent). On the
           crash path it removed SC_DraftV1 and SC_Recovery at 859 ms after the open and again at 186 ms after the durable
           reload, both holding 2 entities, before offer() could read them. Now a slot is cleared only when it holds
           nothing or holds exactly the board being saved; a slot with work this save does not contain is kept. */
        if (okStore) {
            const _slotRedundant = raw => { try { const o = JSON.parse(raw || 'null');
                if (!o || !Array.isArray(o.entities) || !o.entities.length) return true;
                return JSON.stringify(o.entities) === JSON.stringify(entities); } catch (_) { return true; } };
            let _sDr = null, _sRc = null;
            try { _sDr = localStorage.getItem('SC_DraftV1'); _sRc = localStorage.getItem('SC_Recovery'); } catch (_) { }
            /* v3328 (Main 02:12 item 3): a save never clears a slot while a recovery offer is still waiting for the
               user's answer. The home screen re-saves the board it loaded at start-up (b5.js:3787 -> saveCurrent), and
               that save was erasing the record before the prompt could read it. After the answer the equality rule is
               the only thing that clears a slot, and it compares the slot with the live board. */
            /* v3332 (Main 02:47, defect 7): a record identical to the board being saved is not work in progress - it is the
               same board - so it goes even while an offer waits. Measured on v3331: an explicit save left SC_Recovery=708
               behind and the next open offered it again. A record with different work is still kept by the equality test. */
            if (_slotRedundant(_sDr)) { try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {} }
            if (_slotRedundant(_sRc)) { try { localStorage.removeItem('SC_Recovery'); try { if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Recovery', ''); } catch (_) {} } catch (_) {} }
        }
        if (s.list[nm].big) {
            bigSchedule(nm, { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, layCase: window.SC_layerCase || {}, view: (window.SC_viewGet ? window.SC_viewGet() : null) }, !!window.SC_bigNow);
            try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {}
            return nm;
        } else { bigDel(nm); delete BigMem[nm]; }
        // v61: keep the crash-recovery slot identical to the saved drawing, so reopen never restores older data
        let okBk = true; try { okBk = (window.SC_slotWrite({ entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, edit: _edited }) !== false); } catch (_) { okBk = false; }
        /* v3133 (Main 09:21): the recovery slot is read back on the next open (measured with the SC_Drawings write stubbed), so the
           drawing is not lost - but it is NOT in the drawings list. SC_saveOK stays false so quick save takes the SAVE CURRENT
           failure branch and says exactly that, and SC_dirty stays set so the next save retries the list copy. */
        try { window.__dbg = { okStore: okStore, okBk: okBk, before: window.SC_saveOK }; } catch (_) {}
        /* v3275 fix (dev 01:44): when BOTH the drawings list and the recovery slot refuse the write, the user was told nothing
           (measured on v3275 with both writes blocked: the drawing stayed in memory and no message appeared at all). The
           failure is announced here, the one place every save route passes through, and the device-only flag now follows
           the two writes instead of a stale value. */
        window.SC_saveDeviceOnly = (!okStore && !!okBk);
        if (!okStore && okBk) { window.SC_saveOK = false; }
        else if (okStore) { window.SC_saveDeviceOnly = false; }
        if (!okStore && !okBk) {
            window.SC_saveOK = false;
            try {
                const _arF = document.documentElement.getAttribute('data-sc-lang') === 'ar';
                if (window.SC_toast) window.SC_toast(_arF
                    ? '✖ لم يُحفظ: ذاكرة الجهاز ممتلئة أو محظورة. الرسم ما زال في الذاكرة.'
                    : '✖ NOT SAVED: device storage is full or blocked. The drawing is still in memory.', 9000);
                try { cmdPrompt.innerText = _arF ? ('فشل الحفظ: ' + nm + ' لم يُحفظ — الرسم ما زال في الذاكرة') : ('SAVE FAILED: ' + nm + ' not saved — the drawing is still in memory'); } catch (_) { }
            } catch (_) { }
        }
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
    function openDrawingCore(name) {
        if (window.SC_bootUnlock) { try { window.SC_bootUnlock('open'); } catch (_) { } }
        const s = store();
        const d = s.list[name];
        if (!d) return false;
        if (s.current !== name && window.SC_dirty && !window.SC_gateOK) { window.SC_askSave(() => { window.SC_gateOK = true; try { openDrawing(name); } finally { window.SC_gateOK = false; } }); return true; }
        const apply = dd => {
            if (window.SC_recFix && dd && dd.entities && typeof dd.items === 'number') dd = window.SC_recFix(dd);
            window.SC_dwgUnit = unitFor(dd, d);
            entities = dd.entities || [];
            idTags = dd.idTags || new Array();
            if (window.SC_resetHistory) SC_resetHistory();
            selectedIndices.clear();
            if (dd.sys && COORD_SYSTEMS.has(dd.sys)) activeCoordSys = dd.sys;
            resetLayers(); RL(dd.layers); RLT(dd.ltypes); try { window.SC_layerCase = Object.assign({}, dd.layCase || {}); } catch (_) {}
            const s2 = store(); s2.current = name; saveStore(s2);
            zoomExtents();
            render();
            try { if (dd.view && window.SC_viewSet) window.SC_viewSet(dd.view); } catch (_) {}
            cmdPrompt.innerText = 'OPENED: ' + name + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')';
        };
        const chk = dd => warnCount(name, d.items, dd);
        if (d.big) {
            if (BigMem[name]) { apply(BigMem[name]); chk(BigMem[name]); return true; }
            if (window.SC_toast) window.SC_toast('Loading large drawing ' + name + ' (' + d.items + (d.items === 1 ? ' item' : ' items') + ') ...', 8000);
            return Promise.race([bigGet(name).then(dd => (dd && dd.entities) ? dd : recoverOrphans().then(() => bigGet(name))), new Promise((_, rj) => setTimeout(() => rj(new Error('device storage did not answer in 30 s')), 30000))]).then(dd => { if (!dd || !dd.entities) { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ The saved data of "{name}" ({items} items) was not found on this device. The board is empty because of that, not because it was cleared.', { name: nm, items: (cd.items || '?') }), 14000); return; } BigMem[name] = dd; apply(dd); chk(dd); }).catch(e => { if (window.SC_toast) window.SC_toast('\u2716 Could not load ' + name + ': ' + (e && e.message || e), 9000); });
        }
        apply(d);
        return true;
    }

    /* v3069 (deploy 04:47): opening a saved drawing replaces the board, so it holds the import lock until the work is
       really done. A large drawing (d.big) loads through bigGet and the replace happens inside that promise, so the
       release sits on the promise - not on the next task. */
    function openDrawing(name) {
        try { if (window.SC_gpsStopAll) window.SC_gpsStopAll(); } catch (_) { }
        if (!window.SC_importLockStart) return openDrawingCore(name);
        window.SC_importLockStart();
        const rel = () => { try { if (window.SC_importLockEnd) window.SC_importLockEnd(); } catch (_) { } };
        let out;
        try { out = openDrawingCore(name); }
        catch (e) { rel(); throw e; }
        if (out && typeof out.then === 'function') out.then(rel, rel); else rel();
        return out;
    }

    function openManager() {
        migrate();
        if (window.SC_markWait && !window.SC_markDone) { window.SC_markWait(function () { try { openManager(); } catch (_) { } }); return; } /* v3350: not drawn before the tombstone is known */
        const s = store();
        const esc = t => String(t).replace(/</g, '&lt;');
        const buildRows = () => {
          const st = store();
          const names = Object.keys(st.list).sort((a, b) => (st.list[b].updatedAt || 0) - (st.list[a].updatedAt || 0));
          return names.map(n => {
            const d = st.list[n];
            const cur = n === st.current;
            return '<div class="sc-dwg-row' + (cur ? ' cur' : '') + '">' +
                '<div class="sc-dwg-main"><b>' + esc(n) + (cur ? (document.documentElement.getAttribute('data-sc-lang') === 'ar' ? ' (\u0645\u0641\u062a\u0648\u062d)' : ' (open)') : '') + '</b>' +
                '<span dir="auto">' + drawingInfo(d, cur) + ' \u00b7 <bdi dir="ltr">' + (document.documentElement.getAttribute('data-sc-lang') === 'ar'
                    ? (function (t) { const x = new Date(t || 0); return x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear(); })(d.updatedAt)
                    : new Date(d.updatedAt || 0).toLocaleDateString()) + '</bdi></span></div>' +
                '<div class="sc-dwg-btns">' +
                (cur ? '' : '<button class="m-btn ok" data-open="' + esc(n) + '">OPEN</button>') +
                '<button class="m-btn" data-ren="' + esc(n) + '">Rename</button>' +
                '<button class="m-btn" data-dup="' + esc(n) + '">Copy</button>' +
                '<button class="m-btn red" data-del="' + esc(n) + '">Delete</button>' +
                '</div></div>';
          }).join('');
        };
        const rows = buildRows();
        const html =
            '<div class="sc-note" style="margin-bottom:8px;">Drawings are stored on this device. Current: <b>' + esc(s.current || (document.documentElement.getAttribute('data-sc-lang') === 'ar' ? '(\u063a\u064a\u0631 \u0645\u062d\u0641\u0648\u0638)' : '(unsaved)')) + '</b></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scDwgNew">+ NEW DRAWING</button>' +
            '<button class="m-btn blue" id="scDwgSave">SAVE CURRENT</button></div>' +
            '<div class="m-row"><button class="m-btn blue" id="scDwgOpenFile">OPEN .scad FROM DEVICE</button></div>' +
            '<div id="scDwgRows" style="max-height:46vh;overflow-y:auto;margin-top:6px;">' + (rows || '<div class="sc-note">No saved drawings yet. / لا توجد رسومات محفوظة بعد.</div>') + '</div>' +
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
            let nm = await SC_ask('Save drawing as:', s2.current || 'My Survey');
            if (!nm) return;
            // v3084 (Main 06:37): no save may overwrite an existing drawing - "Name" becomes "Name 2" silently.
            // Only this explicit Save As path is guarded; plain Save and the autosave keep writing the open drawing.
            if (s2.list[nm] && window.SC_uniqueName) nm = window.SC_uniqueName(nm, s2);
            saveCurrent(nm);
            // v3084 (Main 06:49): the status line used to say SAVED even when device storage refused the write
            // (the crash-recovery slot can succeed while the named drawing does not land). Say what actually happened.
            if (store().list[nm]) { cmdPrompt.innerText = 'SAVED: ' + nm; }
            else { window.SC_dirty = true; cmdPrompt.innerText = 'NOT SAVED: ' + nm + ' / \u0644\u0645 \u064a\u062a\u0645 \u0627\u0644\u062d\u0641\u0638'; }
            closeModal(); openManager();
        };
        document.getElementById('scDwgOpenFile').onclick = () => document.getElementById('scDwgFile').click();
        document.getElementById('scDwgFile').onchange = ev => {
            const f = ev.target.files[0];
            if (!f) return;
            const rd = new FileReader();
            rd.onload = async () => {
                /* v3069: this path replaced the board directly and never passed a locked entry point. It now holds the same
                   import lock, released in the finally below on every exit. */
                if (window.SC_importLockStart) window.SC_importLockStart();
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
                    /* v3238 (Main 00:09): the import is NOT declared done until the board is actually IN the store: the
                       IndexedDB write is awaited, then read back, and the stored entity count must equal the in-memory
                       count. Measured on v3236: counter 4 and recovery 4 while the store held 2 or 3, so the next open
                       lost PL4 or PL3+PL4. The message waits for the store, not the other way round. */
                    if (window.SC_bigEnsure) {
                        window.SC_bigEnsure(nm, (typeof entities !== 'undefined' ? entities.length : 0)).then(function (ok) {
                            /* Arabic, and only when the store did NOT confirm - never on a normal open. */
                            cmdPrompt.innerText = 'OPENED FILE: ' + nm + (ok ? '' : '  [المخزن: لم يُؤكَّد]');
                            try { window.SC_recoveryNow && window.SC_recoveryNow(); } catch (_) { }
                        }, function () { cmdPrompt.innerText = 'OPENED FILE: ' + nm; });
                    } else cmdPrompt.innerText = 'OPENED FILE: ' + nm;
                    /* v3236 (Main 00:01): the counter and the recovery record are written in the same breath as the
                       import's own commit - not on the next 200 ms tick. */
                    try { window.SC_recoveryNow && window.SC_recoveryNow(); } catch (_) { }
                    closeModal(); openManager();
                } catch (_) { alert('\u0645\u0644\u0641 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D / Not a valid JannahCAD drawing file (the open drawing was not changed).'); }
                finally { if (window.SC_importLockEnd) window.SC_importLockEnd(); }
            };
            rd.readAsText(f);
        };
        const wireRows = () => {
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
        };
        wireRows();
        window.SC_dwgListRefresh = function () {
            const el = document.getElementById('scDwgRows');
            if (!el) { window.SC_dwgListRefresh = null; return; }
            el.innerHTML = buildRows() || '<div class="sc-note">No saved drawings yet. / لا توجد رسومات محفوظة بعد.</div>';
            wireRows();
        };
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
    /* v3141: while the manager is open, its rows are repainted from live state on every board render,
       so the count moves on the change (add, delete, undo, redo, import, restore), never on save. */
    window.SC_dwgListRefresh = null;
    (function () {
        try {
            const _r = window.render;
            if (typeof _r === 'function' && !_r.__dwgLive) {
                window.render = function () {
                    const out = _r.apply(this, arguments);
                    try { if (window.SC_dwgListRefresh) window.SC_dwgListRefresh(); } catch (_) { }
                    return out;
                };
                window.render.__dwgLive = 1;
            }
        } catch (_) { }
    })();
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
    async function bigData(name, s) { let dd = BigMem[name]; if (!dd) { try { dd = await bigGet(name); } catch (_) {} } if ((!dd || !dd.entities) && s && s.current === name && entities.length) dd = { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {} }; return dd && dd.entities ? dd : null; }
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
        /* v3323 (/chan/, measured 01:03): these two lines removed any record whose name was missing or equal to the
           board being opened - and on this tree the record carries cur/sid, not nm - so a crash record with entities was
           erased at the next open and the recovery prompt found nothing. A record that holds entities is now kept until
           the recovery is accepted or discarded; only an empty record is cleaned up here. */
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
    /* v3275 (dev 01:45): does the open board differ from its saved record? Same test the tab close uses. */
    window.SC_boardHasUnsaved = function () {
        /* the app's own edit flag (set on every edit, cleared on save and on Don't save) */
        try { return !!window.SC_dirty; } catch (_) { return false; }
    };
    /* v3275 (dev 01:45): the Save / Don't save / Cancel choice before a new board clears unsaved work. */
    window.SC_askBoardUnsaved = function (cb) {
        const ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        const d = document.createElement('div'); d.className = 'sc-hm-dlg sc-noar'; d.style.zIndex = 100002;
        const t = document.createElement('div'); t.className = 'sc-hm-dt';
        t.textContent = ar ? 'عمل غير محفوظ في اللوحة الحالية' : 'Unsaved work in the open drawing';
        t.style.paddingLeft = '30px';
        const box = document.createElement('div'); box.className = 'sc-hm-dbox';
        const bar = document.createElement('div'); bar.className = 'sc-hm-db';
        bar.style.display = 'flex'; bar.style.flexDirection = 'column'; bar.style.flexWrap = 'wrap';
        const mk = (txt, order, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.textContent = txt; b.style.width = '100%'; b.style.margin = '4px 0'; b.style.order = order; b.onclick = () => { try { d.remove(); } catch (_) { } fn(); }; return b; };
        const bc = mk(ar ? 'إلغاء' : 'Cancel', 3, () => cb('cancel'));
        const bn = mk(ar ? 'بدون حفظ' : "Don't save", 2, () => cb('discard'));
        const bs = mk(ar ? 'حفظ' : 'Save', 1, () => cb('save'));
        bar.append(bc, bn, bs);
        const x = document.createElement('button'); x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close');
        x.style.cssText = 'position:absolute;left:6px;top:6px;width:28px;height:28px;border-radius:14px;border:1px solid #30363d;background:#161b22;color:#e6edf3;';
        x.onclick = () => { try { d.remove(); } catch (_) { } cb('cancel'); };
        box.style.position = 'relative'; box.append(x, t, bar); d.appendChild(box); document.body.appendChild(d);
    };
    window.SC_dwg = {
        payload: payloadOf, rename: renameDrawing, copy: copyDrawing, remove: deleteDrawing, recover: recoverOrphans, store: function () { return (window.SC_dropMarked ? window.SC_dropMarked(store()) : store()); }, saveStore: saveStore, saveCurrent: saveCurrent, openDrawing: openDrawing,
        newBoard: function (nm) {
            if (window.SC_bootUnlock) { try { window.SC_bootUnlock('new'); } catch (_) { } }
            /* v3275 fix (dev 01:45): creating a board cleared the open board's unsaved work with no word - measured on v3275:
               A saved with one line plus a second unsaved line, a new board B created and edited, and A's second line was
               gone from the record and from the draft together. A board with unsaved work now gets the same
               Save / Don't save / Cancel choice the tab close gives, and nothing is cleared until the user answers. */
            if (!window.SC_newBoardAskOK && window.SC_boardHasUnsaved && window.SC_boardHasUnsaved()) {
                try {
                    window.SC_newBoardAskOK = true;
                    window.SC_askBoardUnsaved(function (how) {
                        /* v3277 (dev 01:59): 'Don't save' did nothing - the flag was cleared BEFORE the board was created, so the
                           guard saw the still-dirty board and asked again (measured on v3276: the dialog stayed open and no
                           board appeared). The flag now stays set until the new board is in place. */
                        if (how === 'cancel') { window.SC_newBoardAskOK = false; return; }
                        try {
                            if (how === 'save') { try { window.SC_qsaveNoAsk = true; saveCurrent(); } finally { window.SC_qsaveNoAsk = false; } }
                            window.SC_dwg.newBoard(nm);
                        } finally { window.SC_newBoardAskOK = false; }
                    });
                    return;
                } catch (_) { window.SC_newBoardAskOK = false; }
            }
            window.SC_dwgUnit = ''; entities = new Array(); idTags = new Array(); selectedIndices.clear(); resetLayers(); RLT(null); if (window.SC_resetHistory) SC_resetHistory(); window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {}
            const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2);
            zoomExtents(); render();
            cmdPrompt.innerText = 'NEW DRAWING: ' + nm;
        }
    };
    migrate();
    window.SC_dwg.bigStore = { mem: BigMem, flush: function () { Object.keys(bigTimers).forEach(k => clearTimeout(bigTimers[k])); window.SC_bigNow = true; try { saveCurrent(); } finally { window.SC_bigNow = false; } } };
    /* v3181 (Main 13:09): the view travels with the drawing, and several routes restore a board at start-up
       (the big store, the list, the legacy backup). One hook re-applies the saved view after whichever of them ran,
       so the board opens where it was left instead of fitted. A drawing with no saved view keeps the fitted one. */
    window.addEventListener('load', () => {
        let done = false;
        const applyView = () => {
            if (done) return;
            try {
                const st = store(), cd = st.current && st.list[st.current];
                const v = cd && cd.view;
                if (v && window.SC_viewSet && typeof entities !== 'undefined' && entities && entities.length && window.SC_viewSet(v)) done = true;
            } catch (_) { }
        };
        [600, 1500, 2600, 4000].forEach(ms => setTimeout(applyView, ms));
    });
    window.addEventListener('load', () => {
        const restoreCur = () => { try {
            const st = store(), cd = st.current && st.list[st.current];
            if (cd && cd.big && !entities.length) {
                const nm = st.current;
                bigGet(nm).then(dd => { if (dd && dd.entities && !entities.length) { try { if ((cd.impV || 0) < (window.SC_IMPV || 0) && dd.entities.length > 3000 && !localStorage['sc_impn_' + nm]) { localStorage['sc_impn_' + nm] = '1'; setTimeout(() => { if (window.SC_toast) SC_toast(window.SC_tv('⚠ "{name}" was saved by an older version of the app. If it came from a DWG file, open that DWG file again once: the new version reads more of it (dimensions, hatch fills, colors, attribute text). Your saved copy is not changed until you save.', { name: nm }), 14000); }, 3000); } } catch (_) {} window.SC_dwgUnit = unitFor(dd, cd); try { window.SC_layerCase = Object.assign({}, dd.layCase || {}); } catch (_) {} entities = dd.entities; idTags = dd.idTags || new Array(); BigMem[nm] = dd; warnCount(nm, cd.items, dd); RL(dd.layers); if (dd.sys && COORD_SYSTEMS.has(dd.sys)) activeCoordSys = dd.sys; if (window.SC_resetHistory) SC_resetHistory(); try { zoomExtents(); render(); } catch (_) {} try { if (dd.view && window.SC_viewSet) window.SC_viewSet(dd.view); } catch (_) {} cmdPrompt.innerText = '\u062a\u0645\u062a \u0627\u0633\u062a\u0639\u0627\u062f\u0629 \u0622\u062e\u0631 \u0645\u0634\u0631\u0648\u0639 (' + (window.SC_arCount ? window.SC_arCount(entities.length, 'item') : (entities.length + ' \u0639\u0646\u0635\u0631')) + ')'; } else if (!entities.length) { try { const __f = () => { if (!entities.length && window.SC_toast) window.SC_toast(window.SC_tv('\u2716 The saved data of "{name}" ({items} items) was not found on this device. The board is empty because of that, not because it was cleared.', { name: nm, items: (cd.items || '?') }), 14000); }; __f(); setTimeout(__f, 12000); setTimeout(__f, 30000); cmdPrompt.innerText = '\u2716 Saved data of ' + nm + ' not found'; } catch (_) {} } }).catch(e => { try { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ Could not read the saved data of "{name}": {err}', { name: nm, err: (e && e.message || e) }), 14000); } catch (_) {} });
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
    window.SC_autodraftClear = function () { try { localStorage.removeItem(DRAFT_KEY); } catch (_) {} try { window.SC_dwgBig && window.SC_dwgBig.del && window.SC_dwgBig.del('__draft'); } catch (_) {} };
    let timer = null;
    window.SC_autodraftTick = function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            try {
                if (!entities || !entities.length || !window.SC_dirty || window.SC_recIgnored) return; // v3264: no new draft after «تجاهل»
                const nm = (window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || '(unsaved)';
                const dft = { v: 1, ts: Date.now(), nm: nm, entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, layCase: window.SC_layerCase || {}, view: (window.SC_viewGet ? window.SC_viewGet() : null) };
                /* v3181 (Main 13:01): a heavy board's draft does not fit in localStorage, so the draft write threw
                   QuotaExceededError and a heavy board had no draft at all. The draft follows the board: big boards
                   write it to the big store, small boards keep the localStorage copy. */
                if (window.SC_isBig && window.SC_isBig() && window.SC_dwgBig && window.SC_dwgBig.put) {
                    try { localStorage.removeItem(DRAFT_KEY); } catch (_) {}
                    window.SC_dwgBig.put('__draft', dft).catch(() => {});
                    return;
                }
                localStorage.setItem(DRAFT_KEY, JSON.stringify(dft));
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
                if (r) { const raw = localStorage.getItem(DRAFT_KEY); if (raw) { const d = JSON.parse(raw); if (JSON.stringify(d.entities) === JSON.stringify(entities)) localStorage.removeItem(DRAFT_KEY); } try { window.SC_dwgBig && window.SC_dwgBig.del && window.SC_dwgBig.del('__draft'); } catch (_) {} }
            } catch (_) {}
            return r;
        };
    } catch (_) {}
    window.SC_autodraftCheck = async function (force) {
        try {
            if (window.SC_testing && !force) return false; // never prompt inside tests
            let raw = localStorage.getItem(DRAFT_KEY);
            if (!raw && window.SC_dwgBig && window.SC_dwgBig.get) { try { const bd = await window.SC_dwgBig.get('__draft'); if (bd) raw = JSON.stringify(bd); } catch (_) {} }
            if (!raw) return false;
            const d = JSON.parse(raw); if (!d || !Array.isArray(d.entities) || !d.entities.length) { localStorage.removeItem(DRAFT_KEY); return false; }
            /* v3262 (Main 16:54): this path raised its OWN full-screen English confirm (#sc-hm-dlg z100001) on top of the
               Arabic recovery prompt, so two dialogs covered the dock. It now hands the draft to the single Arabic prompt
               and opens nothing itself; the restore code below is untouched and still runs from that one prompt. */
            try { if (!window.SC_recIgnored && !localStorage.getItem('SC_Recovery')) localStorage.setItem('SC_Recovery', raw); } catch (_) {} // v3264
            return false;
            entities = d.entities; idTags = d.idTags || new Array();
            if (d.sys && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(d.sys)) activeCoordSys = d.sys;
            if (typeof d.unit === 'string') window.SC_dwgUnit = d.unit;
            try { if (window.SC_restoreLayers) SC_restoreLayers(d.layers); } catch (_) {} RLT(d.ltypes);
            /* v3183 (Main 13:44): the layer-name case map travels with the board like its layers - every restore route carries it. */
            try { window.SC_layerCase = Object.assign({}, d.layCase || {}); } catch (_) {}
            try { if (window.SC_resetHistory) SC_resetHistory(); } catch (_) {}
            window.SC_dirty = true;
            try { zoomExtents(); render(); } catch (_) {}
            cmdPrompt.innerText = 'DRAFT RESTORED (' + d.entities.length + (d.entities.length === 1 ? ' item' : ' items') + ') - tap Save to keep it';
            try { if (window.SC_toast) SC_toast(window.SC_t('Unsaved draft restored. Tap Save to keep it.'), 9000); } catch (_) {}
            return true;
        } catch (_) { return false; }
    };
    /* v3262: run before the Arabic prompt's own 1200 ms timer, so the handoff lands in the same load. */
    window.addEventListener('load', () => { setTimeout(() => { try { window.SC_autodraftCheck(false); } catch (_) {} }, 800); });
})();

// ===== js/guard.js =====
// StakeCAD Survey - IMPORT DUPLICATE GUARD (js/guard.js). ADDITIVE.
// After any import path runs, points with the same E, N (1 mm), Z, name and code as an
// existing point (or as an earlier point of the same import) are removed and
// the count is reported. Existing points are never touched.
(function () {
    let timer = 0, base = 0, seen = null, seenL = null, skipped = 0, lskip = 0, until = 0, lastMove = 0;
    const key = p => Math.round(p.e * 1000) + ',' + Math.round(p.n * 1000) + ',' + Math.round((+p.z || 0) * 1000) + ',' + String(p.id == null ? '' : p.id) + ',' + String(p.code == null ? '' : p.code);
    // v300 (Main 07:31): points were guarded, lines and polylines never were - opening the same GPX twice doubled every
    // track (2 polylines for one trk) while the message only said "3 duplicate point(s) skipped". A line whose geometry
    // repeats exactly (1 mm) on the same layer is now skipped and counted like a point. Nothing else is touched.
    const gsig = x => {
        if (!x) return '';
        const q = v => Math.round(v * 1000);
        const L = String(x.layer == null ? '' : x.layer);
        if (x.type === 'line') return 'L|' + L + '|' + q(x.p1.e) + ',' + q(x.p1.n) + ';' + q(x.p2.e) + ',' + q(x.p2.n);
        if (x.type === 'pline') { const a = x.pts || [], n = a.length; return 'P|' + L + '|' + (x.closed ? 1 : 0) + '|' + n + '|' + (n ? q(a[0].e) + ',' + q(a[0].n) + ';' + q(a[n - 1].e) + ',' + q(a[n - 1].n) : ''); }
        return '';
    };
    /* v3064 (Main 04:30): a duplicate is removed only when the coordinates are bit-identical. The old 1 mm tolerance threw
       away real items: on STAIR it merged 19 pairs whose coordinates differ by 1e-7 m, so a round trip lost 19 entities
       (51,755 -> 51,736). Nothing is taken out of a file that exists: two items 0.0000001 m apart are two items. */
    const sameGeom = (a, b) => {
        if (!a || !b || a.type !== b.type || String(a.layer == null ? '' : a.layer) !== String(b.layer == null ? '' : b.layer) || !!a.closed !== !!b.closed) return false;
        if (a.type === 'line') return a.p1.e === b.p1.e && a.p1.n === b.p1.n && a.p2.e === b.p2.e && a.p2.n === b.p2.n;
        const A = a.pts || [], B = b.pts || [];
        if (A.length !== B.length || !A.length) return false;
        for (let k = 0; k < A.length; k++) if (A[k].e !== B[k].e || A[k].n !== B[k].n) return false;
        return true;
    };
    function arm() {
        base = entities.length; skipped = 0; lskip = 0; until = Date.now() + 15000; lastMove = Date.now();
        seen = new Set(); seenL = new Map();
        entities.forEach(x => { if (x.type === 'point') seen.add(key(x)); else { const g = gsig(x); if (g) { const a = seenL.get(g); if (a) a.push(x); else seenL.set(g, [x]); } } });
        if (!timer) timer = setInterval(tick, 250);
    }
    function tick() {
        if (entities.length <= base) {
            /* nothing new arrived: draw once if the last pass held the paint back, then stop when the scan window ends */
            if (window.SC_renderPending) { window.SC_renderPending = 0; try { render(); } catch (e) {} }
            if (Date.now() > until) { clearInterval(timer); timer = 0; }
            return;
        }
        if (entities.length > base) {
            lastMove = Date.now();
            let i = base, rm = 0;
            while (i < entities.length) {
                const x = entities[i];
                if (x.type === 'point') { const k = key(x); if (seen.has(k)) { entities.splice(i, 1); skipped++; rm++; continue; } seen.add(k); }
                else {
                    const g = gsig(x);
                    if (g) {
                        const cand = seenL.get(g) || [];
                        let dup = -1;
                        for (let c = 0; c < cand.length; c++) if (sameGeom(cand[c], x)) { dup = c; break; }
                        if (dup >= 0) { entities.splice(i, 1); lskip++; rm++; continue; }
                        cand.push(x); seenL.set(g, cand);
                    }
                }
                i++;
            }
            if (rm) { try { selectedIndices.clear(); } catch (_) {} }
            base = entities.length;
            /* v3085 (Main 07:35): this guard repainted the whole board on every 250 ms tick - one 100k import paid 10 full
               draws of 235-347 ms each. The repaint is now throttled to at most one a second, and held back completely while
               an import owns the screen (the import draws once when it ends). Nothing about what is drawn changes. */
            /* the paint waits until no new items arrive (the idle pass below draws once), so a batch of imports costs one
               draw, not one per tick */
            window.SC_renderPending = 1;
            if (skipped || lskip) {
                const _p = []; if (skipped) _p.push(skipped + ' duplicate point(s) skipped'); if (lskip) _p.push(lskip + ' duplicate line(s) skipped');
                try { cmdPrompt.innerText = 'IMPORT: ' + _p.join(' | ') + (window.SC_commentLines ? ' | ' + window.SC_commentLines + ' comment line(s) skipped' : ''); } catch (e) {}
                window.SC_lastImportSkipped = skipped; window.SC_lastImportSkippedLines = lskip;
            }
        }
        if (Date.now() > until) { clearInterval(timer); timer = 0; }
    }
    function wrap(name) { const o = window[name]; if (typeof o !== 'function' || o.__g) return; const w = function () { let proj = false; try { const a = arguments[0]; const f = a && a.files && a.files.item && a.files.item(0); proj = !!(f && /\.scad$/i.test(f.name)); } catch (e) {} if (!proj) arm(); else { clearInterval(timer); timer = 0; base = 0; skipped = 0; lskip = 0; } /* a .scad project REPLACES the drawing: never drop its points */ return o.apply(this, arguments); }; w.__g = 1; window[name] = w; }
    function init() { ['parseImportedText', 'handleFileImport', 'SC_openFile'].forEach(wrap); }
    window.addEventListener('load', () => { init(); setTimeout(init, 2500); });
    window.SC_guardArm = arm;
    // v260 (Main, 09:25): the OPENED line must not be written before this guard has finished, otherwise it prints the
    // pre-dedupe count (56,555 instead of 56,122) for a moment under load. SC_guardWait resolves when the drawing has
    // stopped growing and no duplicate was removed for QUIET ms, or when maxMs runs out (never hangs the report).
    window.SC_guardWait = function (maxMs) {
        const QUIET = 700, t0 = Date.now(), cap = maxMs || 6000;
        return new Promise(res => {
            (function w() {
                const now = Date.now();
                const quiet = !timer || (now - lastMove > QUIET);
                if (quiet || now - t0 > cap) return res({ settled: quiet, skipped: skipped, ms: now - t0 });
                setTimeout(w, 100);
            })();
        });
    };
})();

// ===== js/area2.js =====
// shared number / angle parsers used by every quantity and coordinate input
(function () {
    const AD = c => String(c.charCodeAt(0) >= 0x6F0 ? c.charCodeAt(0) - 0x6F0 : c.charCodeAt(0) - 0x660);
    window.SC_num = function (t) {
        let s = String(t == null ? '' : t).trim().replace(/[\u0660-\u0669\u06F0-\u06F9]/g, AD).replace(/\u066B|\u060C/g, '.').replace(/\u066C/g, '').replace(/\u2212/g, '-');
        if (/^[+-]?\d{1,3}([ \u00a0\u202f]\d{3})+([.,]\d+)?$/.test(s)) s = s.replace(/[ \u00a0\u202f]/g, '');
        const dI = s.lastIndexOf('.'), cI = s.lastIndexOf(','); // both , and . present: the LAST one is the decimal mark, the other is thousands
        if (dI >= 0 && cI >= 0) s = dI > cI ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(/,/g, '.');
        let m = s.match(/^([+-]?)(\d+)\+(\d+(?:[.,]\d+)?)$/);
        if (m) return (m[1] === '-' ? -1 : 1) * (parseInt(m[2], 10) * 1000 + parseFloat(m[3].replace(',', '.')));
        if (/^[+-]?\d{1,3}(,\d{3}){2,}(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
        else s = s.replace(',', '.');
        return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s) ? parseFloat(s) : NaN;
    };
    // angle: 45.5, 45,5, 45-30-00, 45 30 00, 45\u00b030'00", 45\u00b0 30' 0.0", with Arabic digits
    window.SC_ang = function (v) {
        let raw = String(v == null ? '' : v).trim().replace(/\u2212/g, '-'); if (!raw) return NaN;
        let neg = false; if (/^-/.test(raw)) { neg = true; raw = raw.slice(1).trim(); }
        if (!raw || /-\s*$/.test(raw) || /--/.test(raw) || /^[-+]/.test(raw)) return NaN;
        const t = raw.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, AD).replace(/\u066B/g, '.').replace(/[\u00b0\u00ba\u02da'"\u2032\u2033\u2019\u201d\u2018\u201c]/g, ' ').replace(/-/g, ' ').trim();
        if (!t) return NaN;
        const p = t.split(/\s+/).map(x => window.SC_num(x));
        if (p.some(isNaN) || p.length > 3) return NaN;
        if (p.length > 1 && (p[1] >= 60 || (p[2] || 0) >= 60)) return NaN;
        let a = p[0] + (p[1] || 0) / 60 + (p[2] || 0) / 3600;
        if (neg) a = -a;
        if (!(a > -360.0000001 && a < 360.0000001)) return NaN;
        return ((a % 360) + 360) % 360;
    };
    // split one input line into fields: spaces / tabs / semicolons separate, then a comma is a decimal mark; with none of them, commas separate
    window.SC_fields = function (l) {
        const s = String(l == null ? '' : l).trim(); if (!s) return null;
        return s.split(/[\s;\t]/.test(s) ? /[\s;\t]+/ : /,/).map(x => x.trim()).filter(Boolean).map(t => ({ t: t, v: window.SC_num(t) }));
    };
})();
// SurveyCAD Pro - AREA command (js/area2.js). ADDITIVE.
// ONE "Area" command in Measure with 3 methods (Pick Points, Boundary, Multiple Parcels)
// and an optional Height / Depth (m) that adds Volume (m3). Existing area math is reused.
(function () {
    window.SC_areaH = null;
    const fm = (v, d) => Number(v).toFixed(d == null ? PRECISION : d);
    function units(a) { const u = window.SC_egUnits(a); return (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? (u.fed + ' فدان، ' + u.kir + ' قيراط، ' + u.sahm + ' سهم') : (u.fed + ' Fed, ' + u.kir + ' Kirat, ' + u.sahm + ' Sahm'); }
    // volume line added to the original single-area report
    const origReport = window.reportAreaUnits;
    if (typeof origReport === 'function') {
        window.reportAreaUnits = function (a, p) {
            if (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0 && typeof showCalcOutput === 'function') {
                const uf = window.SC_unitF ? window.SC_unitF() : 1; a = a * uf * uf; p = p * uf;
                showCalcOutput('Area & Perimeter',
                    ((document.documentElement.getAttribute('data-sc-lang') === 'ar')
                      ? ('المساحة: ' + fm(a) + ' م²<br>المحيط: ' + fm(p) + ' م<br>وحدات مصرية: ' + units(a) +
                         '<br>الارتفاع / العمق: ' + window.SC_areaH + ' م<br><b>الحجم: ' + fm(a * window.SC_areaH) + ' م³</b>')
                      : ('Area (m²):      ' + fm(a) + ' m²<br>Perimeter (m):  ' + fm(p) + ' m<br>Egyptian Units: ' + units(a) +
                         '<br>Height / Depth: ' + window.SC_areaH + ' m<br><b>Volume: ' + fm(a * window.SC_areaH) + ' m³</b>')));
                return;
            }
            return origReport.apply(this, arguments);
        };
    }
    // v191: shoelace about the FIRST vertex, so big UTM coordinates (E 725000 / N 3300000) do not lose digits.
    // v273 (Main 09:42): a crossed polygon has a shoelace of exactly 0 ((0,0)(10,10)(10,0)(0,10) -> 0.000 m2), which
    // reads as a real answer. The edges are tested first: two non-adjacent edges that cross mean no area at all.
    function selfX(pts) {
        const n = pts.length; if (n < 4) return false;
        const seg = (a, b, c, d) => {
            const o = (p, q, r) => (q.e - p.e) * (r.n - p.n) - (q.n - p.n) * (r.e - p.e);
            const d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b);
            return ((SC_tol.above(d1, SC_tol.M.CROSS9) && SC_tol.below(d2, -SC_tol.M.CROSS9)) || (SC_tol.below(d1, -SC_tol.M.CROSS9) && SC_tol.above(d2, SC_tol.M.CROSS9))) && ((SC_tol.above(d3, SC_tol.M.CROSS9) && SC_tol.below(d4, -SC_tol.M.CROSS9)) || (SC_tol.below(d3, -SC_tol.M.CROSS9) && SC_tol.above(d4, SC_tol.M.CROSS9)));
        };
        for (let i = 0; i < n; i++) {
            const a = pts[i], b = pts[(i + 1) % n];
            for (let j = i + 2; j < n; j++) {
                if (i === 0 && j === n - 1) continue; // neighbours through the closing edge
                if (seg(a, b, pts[j], pts[(j + 1) % n])) return true;
            }
        }
        return false;
    }
    window.SC_areaReject = function () {
        const msg = 'Polygon self-intersects - area not calculated';
        try { cmdPrompt.innerText = 'AREA: ' + msg; } catch (e) {}
        try { if (typeof showCalcOutput === 'function') showCalcOutput('Area & Perimeter', msg); } catch (e) {}
        try { if (window.SC_toast) SC_toast(msg, 6000); } catch (e) {}
    };
    function shoe(pts) { let a = 0, p = 0; const n = pts.length; if (n < 2) return { a: 0, p: 0 }; if (selfX(pts)) return { a: 0, p: 0, x: 1 }; const e0 = pts[0].e, n0 = pts[0].n; for (let k = 0; k < n; k++) { const j = (k + 1) % n; a += (pts[k].e - e0) * (pts[j].n - n0) - (pts[j].e - e0) * (pts[k].n - n0); p += Math.hypot(pts[j].e - pts[k].e, pts[j].n - pts[k].n); } return { a: Math.abs(a) / 2, p: p }; }
    window.SC_shoe = shoe;
    const UF = () => { const f = window.SC_unitF ? window.SC_unitF() : 1; return f > 0 ? f : 1; };
    // every shape result is in metres / m2: drawing units are converted here, once
    // v284 (Main): a closed polyline imported from DXF keeps its bulge values in ent.dxfv. Its area and perimeter are
    // computed from the arcs themselves, not from the flattened chords: a 4-arc circle r=50 read 7853.9398 m2 /
    // 314.1588 m (shoelace over 1112 chords) instead of 7853.9816 / 314.1593. Same freshness rule as the export:
    // the bulges are only trusted while the flattened dxfv still equals pts, so an edited polyline falls back to chords.
    function bulgeShape(ent) {
        const v = ent.dxfv;
        if (!v || v.length < 2 || !v.some(q => q.b)) return null;
        const closed = !!ent.closed;
        if (selfX(ent.pts)) return null;
        try {
            const fl = window.SC_dxfFlatten ? window.SC_dxfFlatten(v, closed) : null;
            if (!fl || !ent.pts || fl.length !== ent.pts.length) return null;
            for (let i = 0; i < fl.length; i++) if (Math.abs(fl[i].e - ent.pts[i].e) > 1e-9 || Math.abs(fl[i].n - ent.pts[i].n) > 1e-9) return null;
        } catch (e) { return null; }
        const n = v.length, last = closed ? n : n - 1, e0 = v[0].e, n0 = v[0].n;
        let s2 = 0, per = 0, seg = 0;
        for (let i = 0; i < last; i++) {
            const a = v[i], b = v[(i + 1) % n];
            const c = Math.hypot(b.e - a.e, b.n - a.n);
            if (!(c > 1e-12)) continue;
            s2 += (a.e - e0) * (b.n - n0) - (b.e - e0) * (a.n - n0);
            const bl = +a.b || 0;
            if (!bl) { per += c; continue; }
            const sw = 4 * Math.atan(bl), R = c / (2 * Math.sin(Math.abs(sw) / 2));
            if (!isFinite(R) || !(R > 0)) { per += c; continue; }
            per += Math.abs(R * sw);
            seg += (R * R / 2) * (sw - Math.sin(sw));
        }
        return { a: Math.abs(s2 / 2 + seg), p: per };
    }
    function shape(ent) {
        const f = UF();
        if (ent.type === 'circle') return { a: Math.PI * ent.radius * ent.radius * f * f, p: 2 * Math.PI * ent.radius * f, c: { e: ent.center.e, n: ent.center.n } };
        if ((ent.type === 'rect' || ent.type === 'pline') && ent.closed) {
            const n = ent.pts.length; let ce = 0, cn = 0; for (let k = 0; k < n; k++) { ce += ent.pts[k].e; cn += ent.pts[k].n; }
            const bs = bulgeShape(ent);
            if (bs) return { a: bs.a * f * f, p: bs.p * f, x: 0, c: { e: ce / n, n: cn / n } };
            const r = shoe(ent.pts); return { a: r.a * UF() * UF(), p: r.p * UF(), x: r.x || 0, c: { e: ce / n, n: cn / n } };
        }
        return null;
    }
    function hitShape(ent, pt, tol) {
        if (ent.type === 'circle') return Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) <= ent.radius + tol;
        if ((ent.type === 'rect' || ent.type === 'pline') && ent.closed) {
            const pts = ent.pts; let inside = false;
            for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { if ((pts[a].n > pt.n) !== (pts[b].n > pt.n) && pt.e < (pts[b].e - pts[a].e) * (pt.n - pts[a].n) / (pts[b].n - pts[a].n) + pts[a].e) inside = !inside; }
            if (!inside) { // a snapped tap lands on the edge itself: count it as a hit (tolerance)
                for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
                    const dx = pts[a].e - pts[b].e, dy = pts[a].n - pts[b].n, L2 = dx * dx + dy * dy;
                    let t = L2 ? ((pt.e - pts[b].e) * dx + (pt.n - pts[b].n) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
                    if (Math.hypot(pt.e - (pts[b].e + t * dx), pt.n - (pts[b].n + t * dy)) <= tol * 0.25) return true;
                }
            }
            return inside;
        }
        return false;
    }
    // v189 pick: the shape the tap is INSIDE (smallest area wins). Only when the tap is inside nothing, the nearest edge within 24 px. (Before: any circle within 24 px of the tap in world units matched, so a far-zoom tap always returned the same circle.)
    function pickShape(pt, skip, accept, largest) {
        const px = 24 / scale; let best = null, ba = largest ? -Infinity : Infinity, near = null, nd = Infinity;
        for (let i = entities.length - 1; i >= 0; i--) {
            const ent = entities[i]; if (skip && skip.indexOf(ent) >= 0) continue;
            const s = shape(ent); if (!s) continue; if (accept && !accept(ent, s)) continue;
            if (ent.type === 'circle') {
                const d = Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n);
                if (d <= ent.radius) { if (largest ? s.a > ba : s.a < ba) { ba = s.a; best = { ent: ent, s: s }; } }
                else { const ed = d - ent.radius; if (ed <= px && ed < nd) { nd = ed; near = { ent: ent, s: s }; } }
                continue;
            }
            const pts = ent.pts; let ins = false, ed = Infinity;
            for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
                if ((pts[a].n > pt.n) !== (pts[b].n > pt.n) && pt.e < (pts[b].e - pts[a].e) * (pt.n - pts[a].n) / (pts[b].n - pts[a].n) + pts[a].e) ins = !ins;
                const dx = pts[a].e - pts[b].e, dy = pts[a].n - pts[b].n, L2 = dx * dx + dy * dy;
                let t = L2 ? ((pt.e - pts[b].e) * dx + (pt.n - pts[b].n) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
                ed = Math.min(ed, Math.hypot(pt.e - (pts[b].e + t * dx), pt.n - (pts[b].n + t * dy)));
            }
            if (ins) { if (largest ? s.a > ba : s.a < ba) { ba = s.a; best = { ent: ent, s: s }; } }
            else if (ed <= px && ed < nd) { nd = ed; near = { ent: ent, s: s }; }
        }
        return best || near;
    }
    window.SC_areaPick = pickShape;
    toolHandlers.set('areaBound', pt => {
        const h = pickShape(pt);
        if (!h) { cmdPrompt.innerText = 'No closed boundary found at tap'; return; }
        if (h.s && h.s.x) { window.SC_areaReject(); return; }
        reportAreaUnits(h.s.a / (UF() * UF()), h.s.p / UF());
    });
    let parcels = [];
    toolHandlers.set('areaMulti', pt => {
        const h = pickShape(pt, parcels);
        if (!h) { cmdPrompt.innerText = parcels.length ? 'No new closed parcel at tap' : 'No closed parcel at tap'; return; }
        const ent = h.ent, s = h.s;
        parcels.push(ent); stepPoints.push(pt); // keeps the tool armed until FINISH
        cmdPrompt.innerText = 'PARCEL ' + parcels.length + ': ' + fm(s.a) + ' m² | ' + fm(s.p) + ' m. Tap next parcel or FINISH';
        btnFinish.style.display = 'inline-block';
    });
    toolHandlers.set('areaMulti_finish', () => {
        if (!parcels.length) { cmdPrompt.innerText = 'Select at least one parcel'; return; }
        const H = (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0) ? window.SC_areaH : 0;
        let rows = '', tot = 0, totP = 0;
        saveHistory();
        parcels.forEach((ent, i) => {
            const s = shape(ent); tot += s.a; totP += s.p;
            rows += 'Parcel ' + (i + 1) + ': ' + fm(s.a) + ' m² | ' + fm(s.p) + ' m' + (H ? ' | ' + fm(s.a * H) + ' m³' : '') + '<br>';
            entities.push({ type: 'text', e: s.c.e, n: s.c.n, z: 0, text: 'P' + (i + 1) + ': ' + fm(s.a) + ' m2 / ' + fm(s.p) + ' m', layer: 'AREA' });
        });
        try { if (typeof ensureLayer === 'function') ensureLayer('AREA'); } catch (e) {}
        render();
        showCalcOutput('Area - Multiple Parcels (' + parcels.length + ')',
            rows + '<hr><b>TOTAL: ' + fm(tot) + ' m²</b> | Perimeter ' + fm(totP) + ' m<br>' + units(tot) + (H ? '<br>Height / Depth ' + H + ' m<br><b>Total Volume: ' + fm(tot * H) + ' m³</b>' : ''));
        parcels = [];
        if (typeof setPanMode === 'function') setPanMode();
    });

    // ---------------- Area & Volume tab commands (v73) ----------------
    let subOuter = null, subHoles = [];
    const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const num = t => window.SC_num(t);
    const shoelace = pts => shoe(pts), _shoelaceOld = pts => { let a = 0, p = 0; const n = pts.length; for (let k = 0; k < n; k++) { const j = (k + 1) % n; a += pts[k].e * pts[j].n - pts[j].e * pts[k].n; p += Math.hypot(pts[j].e - pts[k].e, pts[j].n - pts[k].n); } return { a: Math.abs(a) / 2, p: p }; };
    const typeName = e => e.type === 'circle' ? 'Circle' : e.type === 'rect' ? 'Rectangle' : 'Polyline';
    function shapesList(filterIdx) {
        const out = [];
        entities.forEach((e, i) => { if (filterIdx && !filterIdx.has(i)) return; const s = shape(e); if (s) out.push({ e: e, i: i, s: s }); });
        return out;
    }
    function summary(list, title) {
        const H = (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0) ? window.SC_areaH : 0;
        let rows = '', tot = 0, totP = 0;
        list.forEach((x, k) => { tot += x.s.a; totP += x.s.p; rows += 'Parcel ' + (k + 1) + ': ' + fm(x.s.a) + ' m² | ' + fm(x.s.p) + ' m' + (H ? ' | ' + fm(x.s.a * H) + ' m³' : '') + '<br>'; });
        showCalcOutput(title + ' (' + list.length + ')', rows + '<hr><b>TOTAL: ' + fm(tot) + ' m²</b> | Perimeter ' + fm(totP) + ' m<br>' + units(tot) + (H ? '<br>Height / Depth ' + H + ' m<br><b>Total Volume: ' + fm(tot * H) + ' m³</b>' : ''));
    }
    window.SC_areaStart = function (m) {
        parcels = []; subOuter = null; subHoles = [];
        const pr = { areaPts: 'AREA: Pick corners then tap FINISH', areaBound: 'AREA: Tap closed Polygon or Circle', areaMulti: 'AREA: Tap each parcel (closed shape), then FINISH (appears after the first parcel)', areaSub: 'SUBTRACT [1/2]: tap the OUTER parcel' }[m];
        activateTool(m, pr);
    };
    window.SC_areaSelected = function () {
        if (typeof selectedIndices === 'undefined' || selectedIndices.size === 0) {
            /* v3260 (بند 98): this used to enter select mode and the bar showed the waiting line for ~0.2 s only,
               because the resting-line fix treats "ثم اضغط ..." as a stale armed line and replaced it. The line now
               carries a keep stamp, so it stays on the bar while the user picks the closed shapes. */
            if (window.SC_enterSelectMode) window.SC_enterSelectMode('AREA OF SELECTED: SELECT closed shapes (tap, or drag a window), then tap Area of Selected again');
            window.SC_sayUntil = Date.now() + 9000;
            return; }
        const l = shapesList(selectedIndices);
        if (!l.length) { cmdPrompt.innerText = 'No closed shape (Polygon, Rectangle, Circle) in the selection'; return; }
        summary(l, 'Area of Selected');
    };
    // Select first, then choose Area: the shapes already selected are measured at once (no second tap needed).
    { const _at = window.activateTool || activateTool;
      const wrap = function (m, p) {
          try { if ((m === 'areaBound' || m === 'areaMulti') && typeof selectedIndices !== 'undefined' && selectedIndices.size > 0 && shapesList(selectedIndices).length) { window.SC_areaSelected(); return; } } catch (_) {}
          return _at.apply(this, arguments);
      };
      try { activateTool = wrap; } catch (_) {} window.activateTool = wrap; }
    // Subtract Areas: outer parcel first, then the holes, then FINISH.
    function pointIn(ent, e, n) {
        if (ent.type === 'circle') return Math.hypot(ent.center.e - e, ent.center.n - n) <= ent.radius;
        const pts = ent.pts; let ins = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) if ((pts[a].n > n) !== (pts[b].n > n) && e < (pts[b].e - pts[a].e) * (n - pts[a].n) / (pts[b].n - pts[a].n) + pts[a].e) ins = !ins;
        return ins;
    }
    // v274 (Main 17:56 defect 2): area of (union of holes) INSIDE the outer boundary, exact. Slab method: cut the plane at every vertex y and every
    // edge-edge crossing y; inside a slab no edges cross, so the covered x-length is linear in y and (length at mid-y) x (slab height) is exact.
    // A hole is counted once however many holes overlap it, and the part outside the outer parcel is never counted.
    function ringOf(ent) { if (ent.type === 'circle') { const N = 2880, r = []; for (let i = 0; i < N; i++) { const a = 2 * Math.PI * i / N; r.push({ e: ent.center.e + ent.radius * Math.cos(a), n: ent.center.n + ent.radius * Math.sin(a) }); } return r; } return ent.pts; }
    function xsAt(ring, y) { const xs = []; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a.n > y) !== (b.n > y)) xs.push(a.e + (y - a.n) * (b.e - a.e) / (b.n - a.n)); } return xs.sort((p, q) => p - q); }
    function ivs(ring, y) { const xs = xsAt(ring, y), o = []; for (let i = 0; i + 1 < xs.length; i += 2) o.push([xs[i], xs[i + 1]]); return o; }
    function unionIv(list) { list.sort((p, q) => p[0] - q[0]); const o = []; list.forEach(v => { if (o.length && v[0] <= o[o.length - 1][1]) o[o.length - 1][1] = Math.max(o[o.length - 1][1], v[1]); else o.push([v[0], v[1]]); }); return o; }
    function clippedHoleArea(outerEnt, holeEnts) {
        const O = ringOf(outerEnt), Hs = holeEnts.map(ringOf), all = [O].concat(Hs);
        const ys = new Set(); all.forEach(r => r.forEach(q => ys.add(q.n)));
        const segs = []; all.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) segs.push([r[j], r[i]]); });
        for (let i = 0; i < segs.length; i++) { const A = segs[i]; for (let k = i + 1; k < segs.length; k++) { const B = segs[k];
            const d1e = A[1].e - A[0].e, d1n = A[1].n - A[0].n, d2e = B[1].e - B[0].e, d2n = B[1].n - B[0].n, den = d1e * d2n - d1n * d2e; if (!den) continue;
            const t = ((B[0].e - A[0].e) * d2n - (B[0].n - A[0].n) * d2e) / den, u = ((B[0].e - A[0].e) * d1n - (B[0].n - A[0].n) * d1e) / den;
            if (t > 0 && t < 1 && u > 0 && u < 1) ys.add(A[0].n + t * d1n); } }
        const Y = Array.from(ys).sort((p, q) => p - q); let tot = 0;
        for (let i = 0; i + 1 < Y.length; i++) { const h = Y[i + 1] - Y[i]; if (!(h > 0)) continue; const ym = (Y[i] + Y[i + 1]) / 2;
            const oi = ivs(O, ym); if (!oi.length) continue; const hu = unionIv([].concat.apply([], Hs.map(r => ivs(r, ym))));
            let len = 0; oi.forEach(a => hu.forEach(b => { const lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]); if (hi > lo) len += hi - lo; })); tot += len * h; }
        return tot;
    }
    toolHandlers.set('areaSub', pt => {
        if (!subOuter) {
            const h = pickShape(pt, null, null, true);
            if (!h) { cmdPrompt.innerText = 'No closed parcel at tap'; return; }
            subOuter = h.ent; stepPoints.push(pt); cmdPrompt.innerText = 'SUBTRACT [2/2]: OUTER ' + fm(h.s.a) + ' m². Tap each parcel to subtract, then FINISH'; btnFinish.style.display = 'inline-block'; return;
        }
        // holes must lie inside the chosen outer parcel (every vertex / the centre), and not be chosen twice
        const inOuter = (ent, s) => ent !== subOuter && (ent.type === 'circle' ? pointIn(subOuter, ent.center.e, ent.center.n) : ent.pts.every(q => pointIn(subOuter, q.e, q.n)));
        const h = pickShape(pt, subHoles, inOuter);
        if (!h) {
            // v269 (Main 08:53): the old text blamed the parcel ("not inside") even when the tap hit no shape at all. Say which case it is.
            const anyShape = pickShape(pt, subHoles);
            cmdPrompt.innerText = anyShape
                ? 'That parcel is not inside the outer parcel (a hole outside it is ignored)'
                : 'No shape at the tap. Tap inside a parcel that lies inside the outer one';
            return;
        }
        // v274 (Main 15:28): a self-intersecting hole used to be accepted and subtracted as 0 m2, silently.
    // It now gets the same answer Area of Selected gives the same shape.
    if (h.s && h.s.x) { if (window.SC_areaReject) window.SC_areaReject(); else cmdPrompt.innerText = 'AREA: Polygon self-intersects - area not calculated'; return; }
    subHoles.push(h.ent); stepPoints.push(pt); cmdPrompt.innerText = 'SUBTRACT: ' + subHoles.length + ' parcel(s) removed. Tap next or FINISH';
    });
    toolHandlers.set('areaSub_finish', () => {
        if (!subOuter) { cmdPrompt.innerText = 'Tap the outer parcel first'; return; }
        const H = (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0) ? window.SC_areaH : 0;
        // v270 (Main 08:55): the card is one language, whole - Arabic in the Arabic UI, English otherwise
        const AR = (() => { try { return !!(window.SC_inLang && window.SC_inLang() === 'ar'); } catch (_) { return false; } })();
        const egAr = a => { try { const u = window.SC_egUnits(a); return u.fed + ' فدان، ' + u.kir + ' قيراط، ' + u.sahm + ' سهم'; } catch (_) { return units(a); } };
        const o = shape(subOuter); let rows = (AR ? 'الخارجية: ' : 'Outer: ') + fm(o.a) + (AR ? ' م²<br>' : ' m²<br>'), net = o.a, hp = 0;
        let rawSum = 0;
        subHoles.forEach((h, k) => { const s = shape(h); rawSum += s.a; hp += s.p; rows += (AR ? '− قطعة ' : '− Parcel ') + (k + 1) + ': ' + fm(s.a) + (AR ? ' م²<br>' : ' m²<br>'); });
        { // each hole once, clipped to the outer boundary: overlaps are not subtracted twice, nothing outside the parcel is subtracted
            let rem = rawSum;
            try { const cl = clippedHoleArea(subOuter, subHoles) * UF() * UF(); if (isFinite(cl) && Math.abs(cl - rawSum) > 1e-9 * Math.max(1, rawSum)) { rem = cl; rows += (AR ? 'المطروح فعليًا (كل جزء مرة واحدة وداخل الخارجية): ' : 'Removed (each part once, inside the outer): ') + fm(cl) + (AR ? ' م²<br>' : ' m²<br>'); } } catch (_) { }
            net = o.a - rem;
        }
        showCalcOutput(AR ? 'طرح المساحات' : 'Subtract Areas', AR
            ? (rows + '<hr><b>الصافي: ' + fm(net) + ' م²</b> | محيط الخارجية ' + fm(o.p) + ' م' + (hp ? ' | محيط الفتحات ' + fm(hp) + ' م' : '') + '<br>' + egAr(net) + (H ? '<br>الارتفاع / العمق ' + H + ' م<br><b>صافي الحجم: ' + fm(net * H) + ' م³</b>' : ''))
            : (rows + '<hr><b>NET: ' + fm(net) + ' m²</b> | Outer perimeter ' + fm(o.p) + ' m' + (hp ? ' | Holes perimeter ' + fm(hp) + ' m' : '') + '<br>' + units(net) + (H ? '<br>Height / Depth ' + H + ' m<br><b>Net Volume: ' + fm(net * H) + ' m³</b>' : '')));
        subOuter = null; subHoles = [];
        if (typeof setPanMode === 'function') setPanMode();
    });
    window.SC_areaCoords = function () {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100000;
        d.innerHTML = '<div class="sc-hm-dbox"><div class="sc-hm-dt">Area by Coordinates</div>' +
            '<div class="sc-note">One corner per line: E N (a name before them is allowed, a third number is ignored). Paste from anywhere.</div>' +
            '<textarea class="sc-hm-in" id="acTxt" rows="7" placeholder="P1 500000.00 3300000.00&#10;P2 500050.00 3300000.00&#10;P3 500050.00 3300030.00"></textarea>' +
            '<div class="sc-hm-db tb-col"><button class="sc-hm-btn pri" id="acGo">Calculate</button><button class="sc-hm-btn" id="acDraw">Calculate and draw on board</button><button class="sc-hm-btn" id="acX">Cancel</button></div></div>';
        document.body.appendChild(d);
        const read = () => {
            const pts = [], rows = [], bad = [];
            String(d.querySelector('#acTxt').value).split(/\r?\n/).forEach(l => {
                const toks = window.SC_fields(l); if (!toks) return;
                const nums = toks.filter(x => !isNaN(x.v)).map(x => x.v), named = toks.length > nums.length;
                if (nums.length < 2) { bad.push(l.trim()); return; }
                rows.push({ nums: nums, named: named });
            });
            const three = rows.filter(r => !r.named && r.nums.length === 3);
            const idSeq = three.length > 0 && three.every((r, i) => Number.isInteger(r.nums[0]) && r.nums[0] === three[0].nums[0] + i);
            rows.forEach(r => {
                let n = r.nums;
                if (!r.named && ((n.length >= 4) || (n.length === 3 && idSeq))) n = n.slice(1); // ID, E, N [, Z]
                pts.push({ e: n[0], n: n[1], z: 0 });
            });
            read.bad = bad;
            return pts;
        };
        const go = draw => {
            const pts = read();
            if (pts.length < 3) { cmdPrompt.innerText = 'Need at least 3 corners (E N per line)' + (read.bad && read.bad.length ? '. Not understood: ' + read.bad.slice(0, 3).join(' | ') : ''); try { SC_toast(cmdPrompt.innerText, 6000); } catch (_) {} return; }
            const r0 = shoelace(pts), r = { a: r0.a * UF() * UF(), p: r0.p * UF() }; const warn = ((read.bad && read.bad.length) ? 'Not understood and skipped: ' + read.bad.slice(0, 3).map(esc).join(' | ') + '<br>' : '') + (r.a < 1e-9 ? '<b>Area is 0: the corners are in a straight line or repeated. Check the numbers.</b><br>' : ''); const H = (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0) ? window.SC_areaH : 0;
            d.remove();
            if (draw) { saveHistory(); entities.push({ type: 'pline', pts: pts, closed: true, layer: 'AREA' }); try { if (typeof ensureLayer === 'function') ensureLayer('AREA'); } catch (e) {} render(); }
            showCalcOutput('Area by Coordinates (' + pts.length + ' corners)', warn + 'Area: <b>' + fm(r.a) + ' m²</b><br>Perimeter: ' + fm(r.p) + ' m<br>' + units(r.a) + (H ? '<br>Height / Depth ' + H + ' m<br><b>Volume: ' + fm(r.a * H) + ' m³</b>' : ''));
        };
        d.querySelector('#acGo').onclick = () => go(false); d.querySelector('#acDraw').onclick = () => go(true); d.querySelector('#acX').onclick = () => { d.remove(); if (typeof setPanMode === 'function') setPanMode(); };
    };
    window.SC_parcelTable = function () {
        const l = shapesList(null);
        if (!l.length) { cmdPrompt.innerText = (window.SC_lang && SC_lang() === 'ar') ? 'لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)' : 'No closed shapes on the board (Polygon, Rectangle, Circle)'; return; }
        const H = (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0) ? window.SC_areaH : 0;
        let tot = 0, totP = 0, tr = '', csv = 'No,Type,Layer,Area_m2,Perimeter_m' + (H ? ',Volume_m3' : '') + '\n';
        l.forEach((x, k) => {
            tot += x.s.a; totP += x.s.p;
            tr += '<tr><td>' + (k + 1) + '</td><td>' + typeName(x.e) + '</td><td>' + esc(x.e.layer) + '</td><td>' + fm(x.s.a) + '</td><td>' + fm(x.s.p) + '</td>' + (H ? '<td>' + fm(x.s.a * H) + '</td>' : '') + '</tr>';
            csv += (k + 1) + ',' + typeName(x.e) + ',"' + String(x.e.layer || '').replace(/"/g, '""') + '",' + fm(x.s.a, 3) + ',' + fm(x.s.p, 3) + (H ? ',' + fm(x.s.a * H, 3) : '') + '\n';
        });
        csv += 'TOTAL,,,' + fm(tot, 3) + ',' + fm(totP, 3) + (H ? ',' + fm(tot * H, 3) : '') + '\n';
        const html = '<div class="res-box" style="overflow:auto;max-height:50vh;"><table style="width:100%;font-size:12px;border-collapse:collapse;"><tr><th>No</th><th>Type</th><th>Layer</th><th>Area m²</th><th>Perim. m</th>' + (H ? '<th>Vol. m³</th>' : '') + '</tr>' + tr +
            '<tr><td colspan="3"><b>TOTAL</b></td><td><b>' + fm(tot) + '</b></td><td><b>' + fm(totP) + '</b></td>' + (H ? '<td><b>' + fm(tot * H) + '</b></td>' : '') + '</tr></table></div>' +
            '<div class="m-row"><button class="m-btn ok" id="ptCsv">Save CSV</button><button class="m-btn red" onclick="closeModal()">Close</button></div>';
        showModal('Parcel Table (' + l.length + ')', html);
        document.getElementById('ptCsv').onclick = () => { window.SC_saveFile(csv, 'ParcelTable.csv', 'text/csv', 'auto').then(r => { cmdPrompt.innerText = r; }); };
    };
    window.SC_endAreaVol = function () {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100000;
        d.innerHTML = '<div class="sc-hm-dbox"><div class="sc-hm-dt">End Area Volumes</div>' +
            '<div class="sc-note">One section per line: Station and Area (m²). Volume between sections = (A1 + A2) / 2 x distance.</div>' +
            '<textarea class="sc-hm-in" id="eaTxt" rows="7" placeholder="0 12.5&#10;20 15.0&#10;40 9.8"></textarea>' +
            '<div class="sc-hm-db tb-col"><button class="sc-hm-btn pri" id="eaGo">Calculate</button><button class="sc-hm-btn" id="eaX">Cancel</button></div></div>';
        document.body.appendChild(d);
        d.querySelector('#eaX').onclick = () => { d.remove(); if (typeof setPanMode === 'function') setPanMode(); };
        d.querySelector('#eaGo').onclick = () => {
            const rows = [];
            const bad = []; String(d.querySelector('#eaTxt').value).split(/\r?\n/).forEach(l => { const tk = window.SC_fields(l); if (!tk) return; const n = tk.filter(x => !isNaN(x.v)).map(x => x.v); if (n.length >= 2 && n.length === tk.length) rows.push({ s: n[0], a: n[1] }); else bad.push(l.trim()); });
            if (rows.length < 2) { cmdPrompt.innerText = 'Need at least 2 sections (Station Area)' + (bad.length ? '. Not understood: ' + bad.slice(0, 3).join(' | ') : ''); try { SC_toast(cmdPrompt.innerText, 6000); } catch (_) {} return; }
            rows.sort((x, y) => x.s - y.s);
            let tot = 0, out = '';
            for (let k = 1; k < rows.length; k++) { const L = rows[k].s - rows[k - 1].s, v = (rows[k].a + rows[k - 1].a) / 2 * L; tot += v; out += rows[k - 1].s + ' → ' + rows[k].s + ': L ' + fm(L, 2) + ' m | ' + fm(v, 2) + ' m³<br>'; }
            d.remove();
            showCalcOutput('End Area Volumes (' + rows.length + ' sections)', (bad.length ? 'Not understood and skipped (' + bad.length + '): ' + bad.slice(0, 3).map(esc).join(' | ') + '<br>' : '') + out + '<hr><b>TOTAL: ' + fm(tot, 2) + ' m³</b>');
        };
    };
    window.SC_areaMenu = function () {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100000;
        d.innerHTML = '<div class="sc-hm-dbox"><div class="sc-hm-dt">Area / المساحة</div>' +
            '<div class="sc-note">Height / Depth (m), optional / الارتفاع أو العمق (اختياري)</div>' +
            '<input class="sc-hm-in" id="arH" inputmode="decimal" placeholder="0" value="' + (window.SC_areaH || '') + '">' +
            '<div class="sc-hm-db tb-col"><button class="sc-hm-btn pri" data-m="areaPts">Pick Points</button><button class="sc-hm-btn pri" data-m="areaBound">Boundary</button><button class="sc-hm-btn pri" data-m="areaMulti">Multiple Parcels</button><button class="sc-hm-btn" data-m="x">Cancel / إلغاء</button></div></div>';
        document.body.appendChild(d);
        d.querySelectorAll('button').forEach(b => b.onclick = () => {
            const v = parseFloat(String(d.querySelector('#arH').value).replace(',', '.'));
            const m = b.dataset.m; d.remove(); if (m === 'x') return;
            window.SC_areaH = (isFinite(v) && v !== 0) ? v : null; parcels = []; // signed: a negative depth is a cut and gives a negative volume
            const pr = { areaPts: 'AREA: Pick corners then tap FINISH', areaBound: 'AREA: Tap closed Polygon or Circle', areaMulti: 'AREA: Tap each parcel (closed shape), then FINISH (appears after the first parcel)' }[m];
            if (window.SC_launch) window.SC_launch('Area', () => activateTool(m, pr), 'once'); else activateTool(m, pr);
        });
    };
})();

// ===== js/cogopick.js =====
// SurveyCAD Pro - COGO typed forms also accept a screen pick (js/cogopick.js). ADDITIVE:
// the typed form is unchanged; a "Pick base on screen" button fills Base E/N from a tapped point.
(function () {
    function wrap(fnName, pairs) {
        const orig = window[fnName] || (typeof globalThis[fnName] === 'function' ? globalThis[fnName] : null);
        if (!orig) return;
        function open() {
            orig.apply(this, arguments);
            const body = document.getElementById('modalBody'); if (!body || body.querySelector('.cpPick')) return;
            pairs.slice().reverse().forEach((pr, ri) => {
                const k = pairs.length - ri;
                const b = document.createElement('button'); b.className = 'm-btn cpPick';
                b.textContent = (pairs.length > 1 ? 'Pick point ' + k : 'Pick base') + ' on screen / التقاط من الشاشة';
                b.style.cssText = 'width:100%;margin-bottom:8px';
                b.onclick = () => {
                    const keep = {}; body.querySelectorAll('input').forEach(i => keep[i.id] = i.value);
                    closeModal();
                    toolHandlers.set('cogoPickBase', pt => {
                        open();
                        Object.keys(keep).forEach(q => { const el = document.getElementById(q); if (el && keep[q] !== '') el.value = keep[q]; });
                        document.getElementById(pr[0]).value = pt.e.toFixed(3); document.getElementById(pr[1]).value = pt.n.toFixed(3);
                        activeTool = 'select';
                    });
                    activateTool('cogoPickBase', 'PICK POINT: tap on screen / اختر نقطة من الشاشة');
                };
                body.insertBefore(b, body.firstChild);
            });
        }
        window[fnName] = open;
    }
    window.addEventListener('load', () => setTimeout(() => {
        wrap('openStakeoutAzModal', [['soAzE', 'soAzN']]);
        wrap('openStakeoutDeltaModal', [['soDlE', 'soDlN']]);
        wrap('openResectionModal', [['rsE1', 'rsN1'], ['rsE2', 'rsN2']]);
    }, 500));
})();

// ===== js/home.js =====
// ============================================================================
// StakeCAD Survey - HOME SCREEN (js/home.js)
// ADDITIVE. Standalone-app entry: boards (drawings) as cards with thumbnails,
// Recent / Favorites / All tabs, search, list/grid, folders to organize boards,
// "+" (New Board / Import Points / Open File / New Folder), bottom nav.
// Uses the existing SC_Drawings store (same data). Opt-out: SC_UserPrefs.home === false.
// ============================================================================
(function () {
    const META = 'SC_BoardMeta';
    let root, tab = 'recent', view = 'list', q = '', inFolder = null, menuOpen = false;
    function meta() { let m = {}; try { m = JSON.parse(localStorage.getItem(META) || '{}'); } catch (e) {} if (!m || typeof m !== 'object' || Array.isArray(m)) m = {}; m.fav = m.fav || {}; m.folder = m.folder || {}; m.folders = m.folders || []; return m; }
    function saveMeta(m) { try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {} }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
    function prefOn() { try { if (localStorage.getItem('sc_testing') !== '1') return true; return JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}').home !== false; } catch (e) { return true; } }
    function ok() { return !!window.SC_dwg; }

    // ---- in-app dialogs (dark, no native prompt) ----
    function dlg(title, bodyHtml, buttons) {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg';
        let _t = String(title), _ar = '';
        { const m = /^(.+?)\s*\/\s*([\u0600-\u06FF].*)$/.exec(_t); if (m) { _t = m[1]; _ar = m[2]; }
          else { const a = (window.SC_arLabel ? SC_arLabel(_t) : '') || (window.SC_AR && SC_AR[_t]) || ''; if (a && /[A-Za-z]/.test(_t)) { _ar = a; } } }
        d.innerHTML = '<div class="sc-hm-dbox"><div class="sc-hm-dt"' + (_ar ? ' data-ar="' + esc(_ar) + '" data-no-i18n="1"' : '') + '>' + esc(_t) + '</div>' + bodyHtml + '<div class="sc-hm-db"></div></div>';
        const bar = d.querySelector('.sc-hm-db');
        buttons.forEach(b => { const x = document.createElement('button'); x.className = 'sc-hm-btn' + (b.cls ? ' ' + b.cls : ''); x.textContent = b.t; x.onclick = () => { const v = d.querySelector('input'); const r = b.fn ? b.fn(v ? v.value : '') : true; if (r !== false) d.remove(); }; bar.appendChild(x); });
        document.body.appendChild(d); const i = d.querySelector('input'); if (i) { i.focus(); i.select(); }
        return d;
    }
    function askName(title, def, fn) {
        const d = dlg(title, '<input class="sc-hm-in" value="' + esc(def) + '"><div class="sc-hm-err"></div>', [
            { t: 'Cancel' },
            { t: 'OK', cls: 'pri', fn: v => { v = v.trim(); if (!v) { d.querySelector('.sc-hm-err').textContent = 'Name required'; return false; } const e = fn(v); if (e) { d.querySelector('.sc-hm-err').textContent = e; return false; } } }]);
    }
    function confirmDlg(msg, fn) { dlg(msg, '', [{ t: 'Cancel' }, { t: 'Delete', cls: 'red', fn: () => { fn(); } }]); }

    // ---- data ----
    function boards() {
        const s = window.SC_dwg.store(), m = meta();
        return Object.keys(s.list).map(n => ({ name: n, d: s.list[n], fav: !!m.fav[n], folder: m.folder[n] || null, cur: n === s.current }));
    }
    function uniqueName(base, s) { let n = base, i = 2; while (s.list[n]) n = base + ' ' + (i++); return n; }
    window.SC_uniqueName = uniqueName; // v3084 (Main 06:37): no save may overwrite an existing drawing - same helper, wired to the save paths
    function thumb(d) {
        const c = document.createElement('canvas'); c.width = 160; c.height = 110; const g = c.getContext('2d');
        g.fillStyle = '#0a0e14'; g.fillRect(0, 0, 160, 110);
        const pts = [], segs = [];
        (d.big ? (d.thumbEnts || []) : (d.entities || [])).forEach(e => {
            if (e.type === 'point') pts.push([e.e, e.n]);
            else if (e.type === 'line') { segs.push([[e.p1.e, e.p1.n], [e.p2.e, e.p2.n]]); }
            else if ((e.type === 'pline' || e.type === 'rect') && e.pts) segs.push(e.pts.map(p => [p.e, p.n]).concat(e.closed ? [[e.pts[0].e, e.pts[0].n]] : []));
            else if ((e.type === 'circle' || e.type === 'arc') && e.center) { pts.push([e.center.e - e.radius, e.center.n - e.radius], [e.center.e + e.radius, e.center.n + e.radius]); }
        });
        const all = pts.concat([].concat.apply([], segs));
        if (!all.length) return c;
        let x0 = 1e99, x1 = -1e99, y0 = 1e99, y1 = -1e99; all.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
        if (all.length >= 12) { // stray far points must not shrink the whole drawing to a dot: scale to the 3%..97% band
            const q = (a, f) => { const t = a.slice().sort((u, v) => u - v); return t[Math.min(t.length - 1, Math.max(0, Math.round(f * (t.length - 1))))]; };
            const xs = all.map(p => p[0]), ys = all.map(p => p[1]), a0 = q(xs, .03), a1 = q(xs, .97), b0 = q(ys, .03), b1 = q(ys, .97);
            if ((x1 - x0) > 8 * Math.max(a1 - a0, 1e-6) || (y1 - y0) > 8 * Math.max(b1 - b0, 1e-6)) { x0 = a0; x1 = a1; y0 = b0; y1 = b1; }
        }
        const sc = Math.min(140 / Math.max(x1 - x0, 1e-6), 90 / Math.max(y1 - y0, 1e-6)), ox = 80 - (x0 + x1) / 2 * sc, oy = 55 + (y0 + y1) / 2 * sc;
        const X = p => p[0] * sc + ox, Y = p => oy - p[1] * sc;
        g.strokeStyle = '#58a6ff'; g.lineWidth = 1.2; segs.forEach(sg => { g.beginPath(); sg.forEach((p, i) => i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); g.stroke(); });
        g.fillStyle = '#3fb950'; pts.forEach(p => { if (X(p) > -4 && X(p) < 164 && Y(p) > -4 && Y(p) < 114) g.fillRect(X(p) - 2, Y(p) - 2, 4, 4); });
        return c;
    }
    function fmtDate(t) { if (!t) return ''; const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    /* v3140 (Main 10:25): the row for the drawing that is open right now reads the LIVE entity list, not the last saved copy.
       A point added or deleted changes the row immediately, with no save in between; a stored drawing still reads its stored count. */
    function liveEnts(isCur) {
        try { if (isCur && typeof entities !== 'undefined' && entities) return entities; } catch (_) { }
        return null;
    }
    function info(d, isCur) { const lv = liveEnts(isCur); const n = lv ? lv.length : (d.big ? d.items : (d.entities || []).length), np = lv ? lv.filter(e => e.type === 'point').length : (d.big ? d.pts : (d.entities || []).filter(e => e.type === 'point').length); return (document.documentElement.getAttribute('data-sc-lang')==='ar') ? (np + ' نقطة · ' + n + (n === 1 ? ' عنصر' : ' عناصر')) : (np + ' pts · ' + n + (n === 1 ? ' item' : ' items')); }
    function infoAr(d, isCur) { const lv = liveEnts(isCur); const n = lv ? lv.length : (d.big ? d.items : (d.entities || []).length), np = lv ? lv.filter(e => e.type === 'point').length : (d.big ? d.pts : (d.entities || []).filter(e => e.type === 'point').length); return np + ' \u0646\u0642\u0637\u0629 \u00b7 ' + n + (n === 1 ? ' \u0639\u0646\u0635\u0631' : ' \u0639\u0646\u0627\u0635\u0631'); }

    // ---- actions ----
    function enter(name) { if (name) window.SC_dwg.openDrawing(name); hide(); }
    function newBoard(then) {
        try { if (window.SC_gpsStopAll) window.SC_gpsStopAll(); } catch (_) { }
        askName('New board / لوحة جديدة', 'Site ' + fmtDate(Date.now()), v => {
            const s = window.SC_dwg.store(); if (s.list[v]) return 'Name exists';
            window.SC_dwg.newBoard(v); if (inFolder) { const m = meta(); m.folder[v] = inFolder; saveMeta(m); }
            hide(); if (then) setTimeout(then, 300);
        });
    }
    function newFolder() {
        askName('New folder / مجلد جديد', 'Folder', v => { const m = meta(); if (m.folders.includes(v)) return 'Name exists'; m.folders.push(v); saveMeta(m); render(); try { const ar = !!(window.SC_lang && SC_lang() === 'ar'); if (window.SC_toast) window.SC_toast(ar ? 'تم إنشاء المجلد: ' + v : 'FOLDER CREATED: ' + v, 3500); } catch (_) { } }); // v274 (Main 13:15): visible confirmation naming the folder
    }
    function moveTo(name) {
        const m = meta();
        const opts = ['<button class="sc-hm-opt" data-f="">Home (no folder)</button>'].concat(m.folders.map(f => '<button class="sc-hm-opt" data-f="' + esc(f) + '">📁 ' + esc(f) + '</button>')).join('');
        const d = dlg('Move to', '<div class="sc-hm-opts">' + opts + '</div>', [{ t: 'Cancel' }]);
        d.querySelectorAll('.sc-hm-opt').forEach(b => b.onclick = () => { const mm = meta(); if (b.dataset.f) mm.folder[name] = b.dataset.f; else delete mm.folder[name]; saveMeta(mm); d.remove(); render(); });
    }
    function cardMenu(b) {
        const d = dlg(esc(b.name), '<div class="sc-hm-opts">' +
            ['open|Open|فتح', 'fav|' + (b.fav ? 'Remove favorite|إزالة من المفضلة' : 'Favorite|مفضلة'), 'ren|Rename|تغيير الاسم', 'dup|Copy|نسخ', 'mv|Move to folder|نقل إلى مجلد', 'loc|Location|الموقع', 'shr|Share|مشاركة', 'del|Delete|حذف'].map(x => { const p = x.split('|'); const _isAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar'); const _en = p[1], _ar = p[2] || ((window.SC_arLabel ? SC_arLabel(p[1]) : '') || (window.SC_AR && SC_AR[p[1]]) || ''); const _t = _isAr ? (_ar || _en) : _en; return '<button class="sc-hm-opt' + (p[0] === 'del' ? ' red' : '') + '" data-a="' + p[0] + '"' + (_isAr && _ar ? ' data-ar="' + esc(_ar) + '" data-no-i18n="1"' : ' data-no-i18n="1"') + '>' + _t + '</button>'; }).join('') + '</div>', [{ t: 'Close' }]);
        d.querySelectorAll('.sc-hm-opt').forEach(o => o.onclick = () => {
            const a = o.dataset.a; d.remove(); const m = meta(), s = window.SC_dwg.store();
            if (a === 'open') enter(b.name);
            else if (a === 'fav') { if (m.fav[b.name]) delete m.fav[b.name]; else m.fav[b.name] = 1; saveMeta(m); render(); }
            else if (a === 'mv') moveTo(b.name);
            else if (a === 'loc') {
                const dd = s.list[b.name] || {}, fo = m.folder[b.name] || 'Home (no folder)';
                let kb = 0; try { kb = Math.round(JSON.stringify(dd).length / 1024); } catch (_) { }
                const apk = !!(window.SCAndroid && SCAndroid.saveFile);
                const fn = b.name.replace(/[\\/:*?"<>|]+/g, '_') + '.scad';
                const exact = (window.SC_pickMode && SC_pickMode()) ? '<b>Exact file place:</b> you choose it. After you tap Save copy the phone Save screen opens (folder and name), then the app shows the real saved path.' : apk ? '<b>Exact file place (after Save copy):</b> phone Internal storage &gt; <b>Download</b> &gt; <b>' + esc(fn) + '</b> (Files app &gt; Downloads). If that name already exists, the phone adds a number to it.' : '<b>Exact file place (after Save copy):</b> your browser\'s Downloads folder. A browser does not tell the page the full path; the installed Android app saves to Download exactly.';
                dlg('Location', '<div style="line-height:1.7;font-size:14px;text-align:left" dir="ltr"><b>Name:</b> ' + esc(b.name) + '<br><b>Folder in app:</b> ' + esc(fo) + '<br><b>Working copy:</b> inside the app (app storage). Not visible in the Files app.<br><b>Size:</b> about ' + kb + ' KB<br><b>Last saved:</b> ' + (dd.updatedAt ? new Date(dd.updatedAt).toLocaleString() : 'unknown') + '<br><br>' + exact + '</div>', [{ t: 'Close' }, { t: ((window.SC_pickMode && SC_pickMode()) ? 'Save copy (choose place)' : 'Save copy to Downloads'), cls: 'pri', fn: () => {
                    if (window.SC_toast) SC_toast('Preparing ' + b.name + ' ...', 4000);
                    window.SC_dwg.payload(b.name).then(payload => {
                        if (!payload) { cmdPrompt.innerText = 'SAVE FAILED: the saved data of this drawing was not found on this device'; if (window.SC_toast) SC_toast('Save failed: data not found', 6000); return; }
                        if (window.SC_pickMode && SC_pickMode()) { SC_nativeSave(new Blob([payload], { type: 'application/json' }), fn, 'application/octet-stream'); }
                        else if (apk) { try { const rd = new FileReader(); rd.onload = () => { try { const b64 = String(rd.result).split(',')[1] || ''; SCAndroid.saveFile(fn, b64, 'application/json'); cmdPrompt.innerText = 'SAVED COPY: Download > ' + fn; if (window.SC_toast) SC_toast('Saved: Internal storage > Download > ' + fn + ' (' + Math.round(payload.length / 1024) + ' KB)', 7000); } catch (e) { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); } }; rd.readAsDataURL(new Blob([payload], { type: 'application/json' })); } catch (e) { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); } }
                        else if (window.SC_saveFile) Promise.resolve(window.SC_saveFile(payload, fn, 'application/json', 'download')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                    }).catch(e => { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); });
                } }]);
            }
            else if (a === 'shr') {
                const dd = s.list[b.name];
                if (!dd) return;
                const fn = b.name.replace(/[\\/:*?"<>|]+/g, '_') + '.scad';
                if (window.SC_toast) SC_toast('Preparing ' + b.name + ' ...', 4000);
                window.SC_dwg.payload(b.name).then(payload => {
                    if (!payload) { cmdPrompt.innerText = 'SHARE FAILED: the saved data of this drawing was not found on this device'; return; }
                    if (window.SC_saveFile) Promise.resolve(window.SC_saveFile(payload, fn, 'application/json', 'share')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                }).catch(e => { cmdPrompt.innerText = 'SHARE FAILED: ' + (e && e.message || e); });
            }
            else if (a === 'dup') { window.SC_dwg.copy(b.name, b.name + ' copy').then(r => { if (!r.ok && window.SC_toast) SC_toast('\u2716 ' + r.err, 6000); render(); }); }
            else if (a === 'ren') askName('Rename', b.name, v => {
                if (v === b.name) return; const s2 = window.SC_dwg.store(); if (s2.list[v]) return 'Name exists';
                window.SC_dwg.rename(b.name, v).then(r => { if (!r.ok && window.SC_toast) SC_toast('\u2716 ' + r.err, 7000); render(); }); });
            else if (a === 'del') confirmDlg((document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('حذف «' + b.name + '»؟') : ('Delete "' + b.name + '"?'), () => { window.SC_dwg.remove(b.name).then(() => render()); });
        });
    }
    // v150: ONE place for file actions, each with the exact place it reads from / writes to
    /* v3144 (Main 10:44): ONE helper for every count the user can read. Called from the mutation itself,
       so the row and the table agree the moment an entity is added, deleted, undone, redone, imported or restored -
       never on save. It reads the live entities length, not the stored record. */
    window.SC_homeForceRefresh = () => { try { if (root && typeof render === 'function') render(); } catch (_) { } };
    window.SC_rowSync = () => {
        try { if (window.SC_homeForceRefresh) window.SC_homeForceRefresh(); } catch (_) { }
        try { if (window.SC_dwgListRefresh) window.SC_dwgListRefresh(); } catch (_) { }
        try { if (window.SC_dwListRepaint) window.SC_dwListRepaint(); } catch (_) { }
    };
    /* v3148 (Main 10:49): the live entity count of the open drawing, readable from outside for measurement.
       window.entities is undefined in this build, so the tester had no live source to compare against. */
    window.SC_liveCount = () => { try { return entities.length; } catch (_) { return null; } };
    window.SC_homeRefresh = () => { try { if (root && root.style.display !== 'none' && typeof render === 'function') render(); } catch (_) { } };
    function fileMenu() {
        /* v3267 (Main 22:20): a board the user drew himself has no record until something creates one, so File answered
           "No drawing is open" while four items stood on the board and Save / Share / Save copy did nothing. Opening File
           on a board that has items now creates the record the same way quick save does (SC_dwg.saveCurrent), so the
           three commands have a name to write. An empty board still gets the message - there is nothing to save. */
        const apk = !!(window.SCAndroid && SCAndroid.saveFile), sd = window.SC_dwg.store();
        try {
            const _n = (window.SC_liveCount ? SC_liveCount() : 0);
            if (!sd.current && _n > 0 && window.SC_dwg && SC_dwg.saveCurrent) {
                SC_dwg.saveCurrent((window.SC_lang && SC_lang() === 'ar') ? 'لوحة بلا اسم' : 'Untitled');
            }
        } catch (_) { }
        /* the store hands back a fresh snapshot, so read the name again after creating the record - otherwise this
           first menu is built from the null it saw before the record existed. */
        let cur = sd.current;
        try { const _s2 = window.SC_dwg.store(); if (_s2 && _s2.current) cur = _s2.current; } catch (_) { }
        const fn = cur ? cur.replace(/[\\/:*?"<>|]+/g, '_') : '';
        const isAr = (window.SC_lang ? SC_lang() : 'en') === 'ar';
        const T = (k, v) => { let r = window.SC_tv ? SC_tv(k, v) : k; if (!window.SC_tv) Object.keys(v || {}).forEach(x => { r = r.split('{' + x + '}').join(String(v[x])); }); return r; };
        const dlEn = (window.SC_pickMode && SC_pickMode()) ? 'a place you choose > ' : apk ? 'Internal storage > Download > ' : 'Browser Downloads folder > ';
        const dlAr = (window.SC_pickMode && SC_pickMode()) ? 'مكان تختاره > ' : apk ? 'التخزين الداخلي > Download > ' : 'مجلد التنزيلات في المتصفح > ';
        const dl = T(dlEn.trim()) + ' ', nameV = { n: cur || '', f: fn, p: dl }, noDwg = 'No drawing is open';
        const R = [
            ['open', 'Open a file', 'فتح ملف', T('Reads a file you pick from the phone (.scad, DXF, CSV, TXT, KML, SDR, GSI...)'), 'يقرأ ملفًا تختاره من الهاتف (.scad وDXF وCSV وTXT وKML وSDR وGSI...)'],
            ['save', 'Save', 'حفظ', cur ? T('Saves "{n}" inside the app, then lets you choose a file location', nameV) : T(noDwg), cur ? 'يحفظ "' + cur + '" داخل التطبيق ثم يتيح لك اختيار مكان الملف' : 'لا يوجد رسم مفتوح'],
            ['saveas', 'Save As...', 'حفظ باسم...', T('Asks name and format. File goes to: {p}name.ext', nameV), 'يسأل عن الاسم والصيغة. الملف يذهب إلى: ' + dlAr + 'name.ext'],
            ['import', 'Import', 'استيراد', T('Reads points/drawing from a file you pick. Nothing is written'), 'يقرأ نقاطًا أو رسمًا من ملف تختاره. لا يُكتب شيء'],
            ['export', 'Export', 'تصدير', T('Preview first, then it is written to: {p}name.ext', nameV), 'معاينة أولًا ثم يُكتب في: ' + dlAr + 'name.ext'],
            ['share', 'Share', 'مشاركة', cur ? T('Sends "{f}.scad" through the phone share sheet (WhatsApp, Drive, email)', nameV) : T(noDwg), cur ? 'يرسل "' + fn + '.scad" عبر قائمة المشاركة بالهاتف (واتساب، درايف، بريد)' : 'لا يوجد رسم مفتوح'],
            ['copy', 'Save copy to Downloads', 'حفظ نسخة في التنزيلات', cur ? T('Writes {p}{f}.scad', nameV) : T(noDwg), cur ? 'يكتب ' + dlAr + fn + '.scad' : 'لا يوجد رسم مفتوح']
        ];
        /* v3260 (بند 392): the six titles came out in English inside the Arabic UI; each row now carries its Arabic title. */
        const d = dlg('File', '<div class="sc-hm-opts">' + R.map(r => '<button class="sc-hm-opt" data-a="' + r[0] + '" style="text-align:left;white-space:normal"><b>' + (isAr ? (r[2] || r[1]) : r[1]) + '</b><br><span style="font-size:11px;opacity:.75"' + (isAr ? ' data-ar="' + esc(r[4]) + '"' : '') + '>' + esc(r[3]) + '</span></button>').join('') + '</div>', [{ t: 'Close' }]);
        { const _bx = d.querySelector('.sc-hm-dbox'); if (_bx) _bx.classList.add('sc-fitbox'); }
        d.querySelectorAll('.sc-hm-opt').forEach(o => o.onclick = () => {
            const a = o.dataset.a; d.remove();
            try {
                if (a === 'open') { const b = root.querySelector('[data-p="open"]'); if (b) { menuOpen = true; render(); const x = root.querySelector('[data-p="open"]'); if (x) x.click(); } }
                else if (a === 'save') { if (cur) { if (window.SC_qsave) window.SC_qsave(); else { window.SC_dwg.saveCurrent(cur); if (window.SC_toast) SC_toast('Saved in the app: ' + cur, 4000); } } }
                else if (a === 'saveas') { if (window.SC_hideHome) SC_hideHome(); window.SC_saveAs(); }
                else if (a === 'import') { if (window.SC_hideHome) SC_hideHome(); openDynamicModal('import'); }
                else if (a === 'export') { if (window.SC_hideHome) SC_hideHome(); openDynamicModal('export'); }
                else if (a === 'share' || a === 'copy') {
                    if (!cur) return;
                    window.SC_dwg.payload(cur).then(p => {
                        if (!p) { if (window.SC_toast) SC_toast('Data not found', 5000); return; }
                        if (a === 'share') Promise.resolve(window.SC_saveFile(p, fn + '.scad', 'application/json', 'share')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                        else Promise.resolve(window.SC_saveFile(p, fn + '.scad', 'application/json', 'dl')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                    });
                }
            } catch (e) { if (window.SC_toast) SC_toast('Failed: ' + (e && e.message || e), 6000); }
        });
    }
    function folderMenu(f) {
        dlg('📁 ' + esc(f), '', [{ t: 'Close' }, { t: 'Rename', fn: () => { askName('Rename folder', f, v => { const m = meta(); if (m.folders.includes(v)) return 'Name exists'; m.folders[m.folders.indexOf(f)] = v; Object.keys(m.folder).forEach(k => { if (m.folder[k] === f) m.folder[k] = v; }); saveMeta(m); render(); }); } },
            { t: 'Delete', cls: 'red', fn: () => { const m = meta(); m.folders = m.folders.filter(x => x !== f); Object.keys(m.folder).forEach(k => { if (m.folder[k] === f) delete m.folder[k]; }); saveMeta(m); render(); } }]);
    }

    // ---- UI ----
    function build() {
        if (root) return;
        root = document.createElement('div'); root.id = 'scHome'; root.style.display = 'none';
        document.body.appendChild(root);
    }
    function list() {
        let b = boards();
        if (q) b = b.filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
        if (inFolder) b = b.filter(x => x.folder === inFolder);
        else if (tab === 'fav') b = b.filter(x => x.fav);
        else if (tab === 'recent') b = b.sort((x, y) => (y.d.updatedAt || 0) - (x.d.updatedAt || 0)).slice(0, 20);
        else b = b.filter(x => !x.folder || q);
        if (tab !== 'recent' || inFolder) b.sort((x, y) => (y.d.updatedAt || 0) - (x.d.updatedAt || 0));
        return b;
    }
    let filesMode = false;
    function runNode(n) {
        if (n.kind === 'tog') { try { n.run(); } catch (e) {} render(); return; }
        if (n.kind === 'folder') return;
        hide();
        setTimeout(() => { try { window.SC_launch(n.title, n.run, 'once'); } catch (e) { try { n.run(); } catch (_) {} } }, 120);
    }
    function navHtml() {
        return '<div class="sc-hm-nav"><button data-n="files"' + (filesMode ? ' class="on"' : '') + '>' + (window.SC_ico||(()=>''))('folder', 26) + '<span>Files</span></button><button data-n="notes">' + (window.SC_ico||(()=>''))('book', 26) + '<span>Notes</span></button></div>';
    }
    function bindNav() {
        root.querySelectorAll('.sc-hm-nav button').forEach(x => x.onclick = () => {
            const n = x.dataset.n;
            if (n === 'home') { tab = 'recent'; inFolder = null; q = ''; render(); }
            else if (n === 'files') { filesMode = true; tab = 'all'; inFolder = null; q = ''; menuOpen = false; render(); if (window.SC_openFile) window.SC_openFile(); }
            else if (n === 'notes') { if (window.SC_openNotes) SC_openNotes(); }
            else if (n === 'settings') { if (window.SC_openSettingsPage) SC_openSettingsPage(); }
        });
    }
    function render() {
        if (window.SC_markWait && !window.SC_markDone) { window.SC_markWait(function () { try { render(); } catch (_) { } }); return; } /* v3350: not drawn before the tombstone is known */
        if (!root) return;
        const m = meta(), items = list();
        // v273 (Main 09:49): a new folder was written to SC_BoardMeta but never drawn on the home screen, because folder
        // cards were built for the All tab only and the home opens on Recent. Folders now show on Recent and All.
        const folders = (!inFolder && (tab === 'all' || tab === 'recent') && !q) ? m.folders : [];
        let h = ((window.SC_FLAGS && window.SC_FLAGS.trialLabel) ? '<div id="scTrialTag" data-no-i18n="1" style="text-align:center;font:700 11px system-ui,sans-serif;color:#7a5200;background:#ffe8a3;padding:3px 8px;white-space:nowrap">Trial version / نسخة تجريبية</div>' : '') + '<div class="sc-hm-top">' +
            (inFolder ? '<button class="sc-hm-ic" id="hmBack">◀</button><div class="sc-hm-title">📁 ' + esc(inFolder) + '</div>' : '<div class="sc-hm-title" style="display:flex;align-items:center;gap:8px;min-width:0"><img src="icons/logo.svg" alt="" width="34" height="34" style="flex:none;border-radius:9px"><div style="min-width:0;line-height:1.15"><div style="font-size:15px;white-space:nowrap;font-weight:800">JannahCAD</div><div style="font-size:12px;font-weight:600;white-space:nowrap;letter-spacing:.5px"><span data-ar="مساحة" data-no-i18n="1">Survey</span> <span style="font-size:14px;font-weight:800;color:#d9480f;margin:0 0 0 4px">' + esc(String(window.SC_VERSION || '')) + '</span></div>' + '</div></div>') +
            '<button class="sc-hm-ic" id="hmUpd" title="Update" style="font-size:12px;width:auto;padding:0 8px;position:relative"><span data-no-i18n="1" style="display:flex;flex-direction:column;align-items:center;line-height:1.1">Update<span class="sc-ar-only" style="font-size:8px;opacity:.8">تحديث</span></span>' + (window.SC_updAvail ? '<span style="position:absolute;top:2px;right:2px;width:9px;height:9px;border-radius:50%;background:#f85149"></span>' : '') + '</button>' + '<button class="sc-hm-ic" id="hmFile" title="File" style="font-size:12px;width:auto;padding:0 8px"><span data-no-i18n="1" style="display:flex;flex-direction:column;align-items:center;line-height:1.1">File<span class="sc-ar-only" style="font-size:8px;opacity:.8">ملف</span></span></button>' + '<button class="sc-hm-ic" id="hmView">' + (view === 'list' ? '▦' : '☰') + '</button><button class="sc-hm-ic" id="hmSet" title="Settings">⚙</button></div>';
        h += '<div class="sc-hm-tabs">' + [['recent', 'Recent'], ['fav', 'Favorites'], ['all', 'All']].map(t => '<button class="sc-hm-tab' + (tab === t[0] ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
        h += '<div class="sc-hm-search" style="display:flex;gap:8px;align-items:center"><input id="hmQ" placeholder="Search" value="' + esc(q) + '" style="flex:1;min-width:0"><button id="hmLang" title="Input language: English or Arabic" style="flex:none;width:52px;min-height:42px;border-radius:10px;border:1px solid #5f788f;background:transparent;color:inherit;font-size:14px;font-weight:700">' + (String((window.SC_lang && window.SC_lang()) || 'en').toUpperCase()) + '</button></div>' + ((window.SC_lang ? SC_lang() : 'en') === 'ar' ? '<div data-no-i18n="1" style="flex:none;font:10px system-ui,sans-serif;color:#5a6b7d;text-align:center;padding:0 14px 2px;opacity:.85;white-space:normal;line-height:1.35;direction:rtl">⏻ نوصي بغلق GPS في حالة عدم الاستخدام وذلك لعدم الضغط علي طاقة الجهاز وبطئ العمل</div>' : '<div style="flex:none;font:10px system-ui,sans-serif;color:#5a6b7d;text-align:center;padding:0 14px 2px;opacity:.85;white-space:normal;line-height:1.35">⏻ We recommend turning GPS off when not in use, to save battery and avoid slowing the app.</div>') + '<div class="sc-hm-body ' + view + '">';
        // v273 (Main 10:04): Files opens the device picker, so the screen says so and lists the files opened this
        // session. The grid stays exactly as it is; the All tab is untouched.
        if (filesMode) {
            const LF = window.SC_sessionFiles || [];
            h += '<div class="sc-files-bar" id="scFilesBar"><div class="sc-files-h">📂 Open a file from your device</div>' +
                (LF.length
                    ? LF.slice(-5).reverse().map(f => '<div class="sc-files-row"><b>' + esc(f.name) + '</b> · ' + esc(f.at || '') + (f.pts != null ? ' · ' + f.pts + ' pts' : '') + '</div>').join('')
                    : '<div class="sc-files-row">No files opened yet</div>') +
                '</div>';
        }
        folders.forEach(f => { const n = Object.keys(m.folder).filter(k => m.folder[k] === f).length; h += '<div class="sc-hm-card fld" data-f="' + esc(f) + '"><div class="sc-hm-th">📁</div><div class="sc-hm-meta"><b>' + esc(f) + '</b><span>' + n + ' boards</span></div><button class="sc-hm-dots" data-fm="' + esc(f) + '">⋮</button></div>'; });
        items.forEach((b, i) => { h += '<div class="sc-hm-card" data-i="' + i + '"><div class="sc-hm-th" data-th="' + i + '"></div><div class="sc-hm-meta"><b>' + (b.fav ? '★ ' : '') + esc(b.name) + (b.cur ? ' •' : '') + '</b><span data-ar="' + esc(infoAr(b.d, b.cur)) + '" data-no-i18n="1">' + info(b.d, b.cur) + '</span><span>' + fmtDate(b.d.updatedAt) + '</span></div><button class="sc-hm-dots" data-m="' + i + '">⋮</button></div>'; });
        if (!folders.length && !items.length) h += '<div class="sc-hm-empty">' + (q ? 'No match' : (tab === 'fav' ? 'No favorites yet' : 'No boards yet. Tap +')) + '</div>';
        h += '</div>';
        h += '<div class="sc-hm-plus" id="hmPlusMenu" style="display:' + (menuOpen ? 'flex' : 'none') + '"><button data-p="new">＋ New Board</button><button data-p="open">'+(window.SC_ico||(()=>''))('open')+' Open File</button><button data-p="fld">'+(window.SC_ico||(()=>''))('folder')+' New Folder</button></div>';
        h += '<button class="sc-hm-fab" id="hmPlus">' + (menuOpen ? '✕' : '＋') + '</button>';
        h += navHtml();
        root.innerHTML = h;
        items.forEach((b, i) => { const t = root.querySelector('[data-th="' + i + '"]'); if (t) t.appendChild(thumb(b.d)); });
        const $ = s => root.querySelector(s);
        const bk = $('#hmBack'); if (bk) bk.onclick = () => { inFolder = null; render(); };
        { const lg = $('#hmLang'); if (lg) lg.onclick = e => { e.stopPropagation(); const old = document.getElementById('scLangMenu'); if (old) { old.remove(); return; } const r = lg.getBoundingClientRect(), m = document.createElement('div'); m.id = 'scLangMenu'; m.setAttribute('data-no-i18n', '1'); m.style.cssText = 'position:fixed;z-index:100000;pointer-events:auto;right:8px;top:' + (r.bottom + 4) + 'px;background:#161b22;color:#e6edf3;border:1px solid #5f788f;border-radius:10px;padding:4px;min-width:150px;box-shadow:0 8px 24px rgba(0,0,0,.6)'; const cur = window.SC_lang(); (window.SC_LANGS || [['en', 'English']]).forEach(L => { const b = document.createElement('button'); b.textContent = (L[0] === cur ? '✓ ' : '') + L[1]; b.style.cssText = 'display:block;width:100%;min-height:40px;text-align:left;background:transparent;border:0;color:inherit;font-size:15px;padding:0 10px;pointer-events:auto'; b.onclick = ev => { ev.stopPropagation(); m.remove(); window.SC_setLang(L[0]); try { cmdPrompt.innerText = 'LANGUAGE: ' + L[1]; } catch (_) { } setTimeout(render, 150); }; m.appendChild(b); }); document.body.appendChild(m); const away = ev => { if (!m.contains(ev.target) && ev.target !== lg) { m.remove(); document.removeEventListener('mousedown', away, true); document.removeEventListener('touchstart', away, true); } }; document.addEventListener('mousedown', away, true); document.addEventListener('touchstart', away, true); }; }
        $('#hmFile').onclick = () => fileMenu();
        // v286 (Main 04:06): the message follows what the check actually did. "You have the latest version" is said ONLY
        // when the live version file was read and matched; a failed or offline check says so instead.
        $('#hmUpd').onclick = async () => {
            let res = '';
            try { if (window.SC_checkFresh) res = await window.SC_checkFresh(); } catch (_) { res = 'fail'; }
            await new Promise(r => setTimeout(r, 1500));
            if (window.SC_updAvail) { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { } if (window.SC_updateNow) SC_updateNow({force:true}); else location.reload(); return; }
            if (!window.SC_toast) return;
            const st = res || window.SC_updCheck || '';
            const arUI = !!(window.SC_lang && SC_lang() === 'ar');
            if (st === 'ok') { SC_toast((window.SC_t ? window.SC_t('You have the latest version') : 'You have the latest version') + ' (' + (window.SC_VERSION || '') + ')', 4000); return; }
            if (st === 'busy') return;
            // v292 (Main 05:47): the release feed failing with the network up is not a connection problem - say only that
            // the check could not be done; the connection hint stays for the offline case.
            if (st === 'offline') SC_toast(arUI ? 'Could not check for updates - check your connection\nتعذر فحص التحديث، تأكد من الاتصال' : 'Could not check for updates - check your connection', 5000);
            else SC_toast(arUI ? 'Could not check for updates\nتعذر الفحص' : 'Could not check for updates', 5000);
        };
        $('#hmView').onclick = () => { view = view === 'list' ? 'grid' : 'list'; render(); };
        $('#hmSet').onclick = () => { if (window.SC_openSettingsPage) SC_openSettingsPage(); };
        root.querySelectorAll('.sc-hm-tab').forEach(x => x.onclick = () => { filesMode = false; tab = x.dataset.t; inFolder = null; render(); });
        const qi = $('#hmQ'); qi.oninput = () => { q = qi.value; const pos = qi.selectionStart; render(); const n = $('#hmQ'); n.focus(); n.setSelectionRange(pos, pos); };
        root.querySelectorAll('.sc-hm-card[data-i]').forEach(c => c.onclick = e => { if (e.target.closest('.sc-hm-dots')) return; enter(items[+c.dataset.i].name); });
        root.querySelectorAll('.sc-hm-dots[data-m]').forEach(c => c.onclick = e => { e.stopPropagation(); cardMenu(items[+c.dataset.m]); });
        root.querySelectorAll('.sc-hm-card.fld').forEach(c => c.onclick = e => { if (e.target.closest('.sc-hm-dots')) return; inFolder = c.dataset.f; render(); });
        root.querySelectorAll('.sc-hm-dots[data-fm]').forEach(c => c.onclick = e => { e.stopPropagation(); folderMenu(c.dataset.fm); });
        $('#hmPlus').onclick = () => { menuOpen = !menuOpen; render(); };
        root.querySelectorAll('#hmPlusMenu button, .sc-hm-fa button').forEach(x => x.onclick = () => {
            menuOpen = false; const p = x.dataset.p;
            if (p === 'new') newBoard(); else if (p === 'fld') newFolder();
            else if (p === 'imp') newBoard(() => { if (window.SC_openFile) window.SC_openFile(); });
            else if (p === 'open') { if (window.SC_openFile) window.SC_openFile(); }
            render();
        });
        bindNav();
    }
    function show() {
        if (!ok()) return; build();
        try { const st = window.SC_dwg.store(), cd = st.current && st.list[st.current]; if (window.SC_bootSaveAllowed === true && st.current && !(window.SC_cntMismatch === st.current && !window.SC_dirty) && !(cd && ((cd.entities || []).length || cd.big) && !(typeof entities !== 'undefined' && entities.length))) window.SC_dwg.saveCurrent(st.current); } catch (e) {}
        if (window.SC_dockClose) window.SC_dockClose();
        menuOpen = false; render(); root.style.display = 'flex'; document.body.classList.add('sc-home-on'); try { if (window.SC_applyHomeLook) window.SC_applyHomeLook(); } catch (e) {}
    }
    function hide() { if (root) root.style.display = 'none'; document.body.classList.remove('sc-home-on'); }
    window.SC_showHome = show; window.SC_hideHome = hide;
    window.SC_homeVisible = () => !!(root && root.style.display === 'flex');
    window.SC_homeBack = () => { if (!root || root.style.display !== 'flex') return false; if (menuOpen) { menuOpen = false; render(); return true; } if (inFolder) { inFolder = null; render(); return true; } if (q) { q = ''; render(); return true; } if (tab !== 'recent') { tab = 'recent'; render(); return true; } return false; };
    function addHomeBtn() {
        const d = document.getElementById('scDock'); if (!d || d.querySelector('.sc-dk-home')) return;
        const b = document.createElement('button'); b.className = 'sc-dk sc-dk-home';
        b.innerHTML = '<span class="sc-dk-ic">🏠</span><span class="sc-dk-lb">Home</span><span class="sc-dk-ar">الرئيسية</span>';
        b.onclick = show; d.insertBefore(b, d.firstChild);
        /* v3283 (Main 03:45): in Arabic the label pass translates .sc-dk-lb to «الرئيسية» while .sc-dk-ar already
           carries the same word, so the key read «الرئيسيةالرئيسية». The second copy is hidden; no size changes. */
        try {
            var _hid = function () {
                if ((document.documentElement.getAttribute('data-sc-lang') || '') !== 'ar') return;
                var lb = b.querySelector('.sc-dk-lb'), ar = b.querySelector('.sc-dk-ar');
                if (!lb || !ar) return;
                var txt = (lb.textContent || '').trim();
                if (/[\u0600-\u06FF]/.test(txt)) { ar.style.display = 'none'; } else { ar.style.display = ''; }
            };
            setTimeout(_hid, 120); setTimeout(_hid, 900); setTimeout(_hid, 2500);
        } catch (_) { }
    }
    const saveView = () => { try { sessionStorage.setItem('sc_view', root && root.style.display === 'flex' ? 'home' : 'board'); } catch (e) { } };
    window.addEventListener('pagehide', saveView); document.addEventListener('visibilitychange', saveView);
    window.addEventListener('load', () => {
        setTimeout(addHomeBtn, 1900);
        // Home ALWAYS opens on launch (waits for the app + splash to be ready, then shows once).
        let tries = 0; const _rs = window.SC_resume === 'home'; const iv = setInterval(() => {
            tries++; const sp = document.getElementById('scSplash') || document.querySelector('[id*=plash]');
            const splashUp = sp && getComputedStyle(sp).display !== 'none';
            if (window.SC_homeShown || tries > 40) { clearInterval(iv); return; }
            if (!prefOn()) { clearInterval(iv); return; }
            if (ok() && tries >= (_rs ? 1 : 2)) { clearInterval(iv); window.SC_homeShown = 1; if (window.SC_resume === 'board') return; show(); }
        }, _rs ? 80 : 300);
    });
})();

// ===== js/license.js =====
// ============================================================================
// StakeCAD Survey - SERVER LICENSE MODULE (js/license.js)
// Active only when config/settings.json has  "license": { "mode": "server" }.
// In the default "static" mode this file does nothing and the app behaves
// exactly as before (config/users.json codes, or no gate at all).
//
// Server mode: per-user license keys checked against the license server.
// - Activate once with a key; the key binds to this device (max devices).
// - A signed token is stored locally; the app works offline until the token
//   expires (offlineGraceDays, default 7), then it asks to go online once.
// - Heartbeat on every start (and every heartbeatHours) revalidates: a key
//   the owner disabled locks the app at the next online moment.
// ============================================================================
(function () {
    const LS_KEY = 'SC_ServerLicense';
    const LS_DEV = 'SC_DeviceId';

    function deviceId() {
        let d = null;
        try { d = localStorage.getItem(LS_DEV); } catch (e) {}
        if (!d) {
            d = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
            try { localStorage.setItem(LS_DEV, d); } catch (e) {}
        }
        return d;
    }
    function getLicense() {
        try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; }
    }
    function setLicense(v) {
        try { v ? localStorage.setItem(LS_KEY, JSON.stringify(v)) : localStorage.removeItem(LS_KEY); } catch (e) {}
    }

    async function api(base, path, body) {
        const r = await fetch(base + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        return r.json();
    }

    function lockScreen(title, msg, showKeyInput, onActivate) {
        const old = document.querySelector('.sc-gate');
        if (old) old.remove();
        const gate = document.createElement('div');
        gate.className = 'sc-gate';
        gate.innerHTML =
            '<div class="sc-gate-box">' +
            '<h2>' + title + '</h2>' +
            '<p>' + msg + '</p>' +
            (showKeyInput ? '<input id="scLicKey" type="text" placeholder="License key (SCP-...)" autocomplete="off">' : '') +
            '<div class="sc-gate-err" id="scLicErr"></div>' +
            (showKeyInput ? '<button id="scLicBtn">ACTIVATE</button>' : '') +
            '</div>';
        document.body.appendChild(gate);
        if (showKeyInput) {
            const go = () => {
                const key = document.getElementById('scLicKey').value.trim().toUpperCase();
                document.getElementById('scLicErr').innerText = '';
                onActivate(key);
            };
            document.getElementById('scLicBtn').onclick = go;
            document.getElementById('scLicKey').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        }
    }

    async function activate(base, key, appVersion) {
        const err = document.getElementById('scLicErr');
        try {
            const d = await api(base, '/api/activate', { key: key, deviceId: deviceId(), appVersion: appVersion });
            if (d.status === 'ok') {
                setLicense({ token: d.token, exp: d.exp, key: d.user.key, name: d.user.name });
                const g = document.querySelector('.sc-gate');
                if (g) g.remove();
                if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = 'LICENSE ACTIVE: ' + d.user.name;
                scheduleHeartbeat(base, appVersion);
            } else {
                const msgs = { invalid_key: 'Invalid license key.', key_disabled: 'This key was disabled by the owner.', license_expired: 'This license expired.', device_limit: 'Device limit reached for this key.', too_many_attempts: 'Too many attempts, wait a few minutes.' };
                if (err) err.innerText = msgs[d.error] || ('Error: ' + (d.error || d.status));
            }
        } catch (e) {
            if (err) err.innerText = 'Cannot reach the license server. Check internet.';
        }
    }

    async function heartbeat(base, appVersion) {
        const lic = getLicense();
        if (!lic) return;
        try {
            const d = await api(base, '/api/heartbeat', { token: lic.token, deviceId: deviceId() });
            if (d.status === 'ok') {
                setLicense(Object.assign({}, lic, { token: d.token, exp: d.exp }));
            } else if (d.status === 'disabled' || d.status === 'invalid_key' || d.status === 'device_mismatch' || d.status === 'invalid_token') {
                setLicense(null);
                lockScreen('License locked', 'This copy was disabled or signed out. Enter a valid license key.', true, key => activate(base, key, appVersion));
            } else if (d.status === 'expired') {
                lockScreen('License expired', 'Contact the owner to renew.', true, key => activate(base, key, appVersion));
            }
        } catch (e) { /* offline: local expiry check below still applies */ }
    }

    function scheduleHeartbeat(base, appVersion) {
        heartbeat(base, appVersion);
    }

    window.addEventListener('load', async () => {
        let settings = null;
        try {
            settings = window.SC_cfgJson ? await window.SC_cfgJson() : await (await fetch('config/settings.json', { cache: 'no-store' })).json();
        } catch (e) { return; }
        const lc = settings && settings.license;
        if (!lc || lc.mode !== 'server' || !lc.apiBase) return;   // static mode: do nothing

        const base = lc.apiBase.replace(/\/+$/, '');
        const appVersion = settings.version || '';
        const lic = getLicense();

        if (!lic) {
            lockScreen('JannahCAD', 'Enter your license key to activate this device.', true, key => activate(base, key, appVersion));
            return;
        }
        if (Date.now() > lic.exp) {
            // Token expired: try one online revalidation before locking
            try {
                const d = await api(base, '/api/heartbeat', { token: lic.token, deviceId: deviceId() });
                if (d.status === 'ok') {
                    setLicense(Object.assign({}, lic, { token: d.token, exp: d.exp }));
                    scheduleHeartbeat(base, appVersion);
                    return;
                }
            } catch (e) {}
            lockScreen('Go online to continue', 'The offline period ended. Connect once to revalidate your license.', true, key => activate(base, key, appVersion));
            return;
        }
        scheduleHeartbeat(base, appVersion);
    });
})();

// ===== js/zone.js =====
// SurveyCAD Pro v43 - ZONE PERSISTENCE (additive). The last UTM zone the user worked in is kept on the device
// and restored at every start (first run: UTM35N). No GPS auto-override. One watcher saves any change, whichever
// control (Settings, Data, GPS panel, project open) changed activeCoordSys.
(function () {
    const KEY = 'sc_last_zone', DEF = 'UTM35N';
    function valid(k) { return k && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(k); }
    function stored() { try { const k = localStorage.getItem(KEY); return valid(k) ? k : null; } catch (_) { return null; } }
    function save(k) { try { localStorage.setItem(KEY, k); } catch (_) {} try { if (typeof setPref === 'function') setPref('coordSys', k); } catch (_) {} }
    window.SC_zoneKey = KEY;
    function label() {
        let el = document.getElementById('scZoneChip');
        const host = document.getElementById('coordDisplay');
        if (!host) return;
        if (!el) {
            el = document.createElement('span'); el.id = 'scZoneChip';
            el.style.cssText = 'color:#ffd54f;font-weight:bold;margin-right:6px;font-size:11px;';
            host.parentNode.insertBefore(el, host);
        }
        el.textContent = activeCoordSys.replace('UTM', 'Z');
    }
    function sync() { document.querySelectorAll('#scGpsZone,#sysSelect,#scSetSys,#expSysSel').forEach(s => { if (s.value !== activeCoordSys && [...s.options].some(o => o.value === activeCoordSys)) s.value = activeCoordSys; }); label(); }
    let last = null;
    function tick() {
        if (typeof activeCoordSys === 'undefined') return;
        if (activeCoordSys !== last) { last = activeCoordSys; if(window.SC_gpsReproject)SC_gpsReproject();save(activeCoordSys); sync(); try { render(); } catch (_) {} }
    }
    function restore() {
        const k = stored() || DEF;
        if (valid(k)) activeCoordSys = k;
        last = activeCoordSys; if (!stored()) save(activeCoordSys); sync();
    }
    window.SC_zoneRestore = restore;
    window.addEventListener('load', () => { restore(); setTimeout(restore, 1200); setInterval(tick, 400); });
})();

// ===== js/freshness.js =====
// SurveyCAD Pro v43 - FRESHNESS (additive). Fixes a stale build staying on screen (e.g. app kept alive in the Android WebView):
// on start and every time the app returns to the foreground, read the live js/version.js (no-store), and if it is newer
// than the running one, update the service worker, save the project, and reload at a safe moment.
(function () {
    ['touchstart', 'mousedown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { window.__scLastTouch = Date.now(); }, true));
    let busy = false;
    function safe() {
        try {
            if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') return false;
            if (typeof stepPoints !== 'undefined' && stepPoints.length > 0) return false;
            const m = document.getElementById('universalModal'); if (m && getComputedStyle(m).display !== 'none') return false;
        } catch (_) {}
        return true;
    }
    function num(v) { return String(v == null ? '' : v).trim().replace(/^[^0-9]*/, '').split('.').map(function (x) { return parseInt(x, 10) || 0; }).reduce(function (a, b) { return a * 1000 + b; }, 0); }
    async function check() {
        // v286 (Main 04:06): the check now REPORTS its outcome. Before, a failed or offline check returned silently and the
        // Home Update button then said "You have the latest version" - a claim nothing had verified.
        if (busy) return 'busy';
        if (!navigator.onLine) { window.SC_updCheck = 'offline'; return 'offline'; }
        busy = true;
        try {
            /* v3300 (Main 17:25): inside the APK the check must be real too. The version is read from the absolute
               channel URL, never from a relative path and never from SC_verText (a local copy), so an APK that runs
               from packaged assets still sees the published version. */
            const _vu = 'https://jannahworksapp.github.io/Jannah_updates/site/js/version.js'; /* v3298 (Main 18:43): absolute in every case, so no service worker or local asset can answer the version read */
            const t = await ((window.SC_verText && !window.SCAndroid) ? window.SC_verText() : (await fetch(_vu + '?_=' + Date.now(), { cache: 'no-store' })).text());
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (!m) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
            if (!(num(m[1]) > num(window.SC_VERSION))) {
                // v292 (Main 05:47): the running build matching the live version file is NOT a finished check - the release
                // feed (config/updates.json) is the other half. When the feed fails while the device is online, say the
                // check could not be done instead of claiming "You have the latest version". The update logic itself is
                // untouched: nothing is applied or downloaded from here either way.
                let feedOk = true;
                try {
                    let r = await fetch('https://jannahworksapp.github.io/Jannah_updates/site/config/updates.json?_=' + Date.now(), { cache: 'no-store' });
                    if (!r || !r.ok) { const r2 = await fetch('updates.json?_=' + Date.now(), { cache: 'no-store' }); feedOk = !!(r2 && r2.ok); }
                } catch (_) { feedOk = false; }
                if (!feedOk) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
                window.SC_updCheck = 'ok'; busy = false; return 'ok';
            }
            try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (_) {}
            // visible at once, whatever the app is doing: a bar with an UPDATE button (the dialog below follows when it is safe)
            if (!(num(m[1]) > num(window.SC_VERSION))) { window.SC_updCheck = 'ok'; busy = false; return 'ok'; }
            window.SC_updCheck = 'ok'; window.SC_updAvail = m[1]; try { if (window.SC_homeRefresh) SC_homeRefresh(); } catch (_) { }
            const go = () => {
                if (document.getElementById('scNewVerDlg')) return;
                if (Date.now() < (+localStorage.getItem('sc_upd_snooze') || 0)) { busy = false; return; }
                if (!safe() || Date.now() - (window.__scLastTouch || 0) < 4000) return setTimeout(go, 3000);
                // v252: NEVER update on its own. The user taps UPDATE or Update now; nothing else applies a new version.
                const d = document.createElement('div'); d.id = 'scNewVerDlg';
                d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
                d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(88vw,330px);color:#e6edf3;text-align:center;">' +
                    '<div style="font-size:17px;font-weight:bold;color:#58a6ff;">تحديث جديد / New update</div>' +
                    '<div id="scNvVer" style="font-size:13px;margin:10px 0;">' + window.SC_VERSION + ' → ' + m[1] + '<br><span style="font-size:11px;color:#8b949e;">يُحفظ عملك أولاً / Your work is saved first</span></div>' +
                    '<button id="scNvUp" style="width:100%;min-height:48px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">تحديث الآن / Update now</button>' +
                    '<button id="scNvLater" style="width:100%;min-height:44px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;">لاحقاً / Later</button>' +
                    '<div id="scNvSt" style="font-size:12px;margin-top:8px;min-height:16px;color:#8b949e;"></div></div>';
                document.body.appendChild(d);
                /* v3157 (Main 11:01): the line is drawn from the version the app is offering RIGHT NOW, not from the one
                   captured when the notice appeared. The badge could move on to a newer build while this dialog sat open,
                   and the dialog kept naming the old target. It repaints while it is on screen and stops when it closes. */
                const nvPaint = () => {
                    const el = document.getElementById('scNvVer'); if (!el) return false;
                    const t = window.SC_updAvail || m[1];
                    const line = window.SC_VERSION + ' → ' + t;
                    if (el.firstChild && el.firstChild.nodeValue !== line) el.firstChild.nodeValue = line;
                    return true;
                };
                window.SC_nvPaint = nvPaint;
                nvPaint();
                try { clearInterval(window.__scNvTimer); } catch (_) { }
                window.__scNvTimer = setInterval(() => { if (!nvPaint()) { clearInterval(window.__scNvTimer); window.__scNvTimer = null; } }, 1000);
                document.getElementById('scNvLater').onclick = () => { d.remove(); localStorage.setItem('sc_upd_snooze', String(Date.now() + 30 * 60000)); busy = false; };
                // v283 (Main 02:22): the tap shows its own state, activates the waiting worker, reloads only when the
                // NEW worker really controls the page, and says so when it fails. Nothing is deleted before that.
                const upBtn = document.getElementById('scNvUp');
                let started = false;
                const nvSay = (t, col) => { const el = document.getElementById('scNvSt'); if (el) { el.textContent = t; el.style.color = col || '#8b949e'; } };
                const nvFail = (t) => {
                    started = false; try { window.SC_updTap = false; } catch (_) {}
                    upBtn.disabled = false; upBtn.textContent = 'إعادة المحاولة / Try again';
                    upBtn.style.background = '#da3633';
                    nvSay(t, '#ff7b72');
                };
                const nvStart = async () => {
                    if (started) return; started = true;
                    upBtn.disabled = true; upBtn.textContent = 'جاري التحديث… / Updating…';
                    upBtn.style.background = '#1f6feb';
                    nvSay('انتظر: يتم تحميل النسخة الجديدة والتأكد منها…');
                    try { window.SC_updTap = true; } catch (_) {}
                    let done = false;
                    const land = () => {
                        if (done) return; done = true;
                        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {}
                        nvSay('تم التحديث. جاري إعادة التحميل…', '#3fb950');
                        setTimeout(() => { try { location.replace(location.pathname + '?u=' + Date.now()); } catch (_) { try { location.reload(); } catch (_) {} } }, 250);
                    };
                    navigator.serviceWorker.addEventListener('controllerchange', land);
                    setTimeout(() => { if (!done) { done = true; nvFail('فشل التحديث — ما زال على ' + (window.SC_VERSION || '') + '، ولم يتغير شيء.'); } }, 20000);
                    /* v3196 (Main 15:06): install it here, in the page. On a device whose worker script cannot be replaced
                       there is no controllerchange to wait for, so the tap used to end in failure. This downloads the
                       channel build into its own cache and writes the marker the worker reads at startup. */
                    (async () => {
                        try {
                            const v = await window.SC_installFromChannel(t => nvSay('تحميل: ' + t));
                            if (!done) { nvSay('تم تنزيل ' + v + '. جاري إعادة التحميل…', '#3fb950'); land(); }
                        } catch (e) {
                            if (!done) nvFail('فشل التحديث: تعذر تنزيل ' + ((e && e.message) ? e.message : 'الملفات') + ' — ما زال على ' + (window.SC_VERSION || '') + '.');
                        }
                    })();
                    // v285 (Main 03:23): the new worker can already be ACTIVE before the tap (nothing is waiting then,
                    // and the old cache is already gone). That state is not a failure: the new build is here, so the tap
                    // reloads onto it and the version check confirms it. Only a tap with NO new build anywhere fails.
                    const nvLive = async () => {
                        try {
                            const t = await fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text());
                            const q = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/); return q ? q[1] : '';
                        } catch (_) { return ''; }
                    };
                    const nvCacheOK = async v => {
                        try {
                            if (!v || !(await caches.has('sc-' + v))) return false;
                            const c = await caches.open('sc-' + v);
                            const a = await c.match('./js/version.js'), b = await c.match('./index.html');
                            if (!a || !b) return false;
                            const t = await a.text();
                            return t.indexOf("'" + v + "'") >= 0 || t.indexOf('"' + v + '"') >= 0;
                        } catch (_) { return false; }
                    };
                    const nvGo = v => {
                        if (done) return; done = true;
                        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {}
                        try { sessionStorage.setItem('sc_upd_want', v); } catch (_) {}
                        nvSay('النسخة الجديدة جاهزة. جاري إعادة التحميل…', '#3fb950');
                        setTimeout(() => { try { location.replace(location.pathname + '?u=' + Date.now()); } catch (_) { try { location.reload(); } catch (_) {} } }, 250);
                    };
                    try {
                        const reg = await navigator.serviceWorker.getRegistration();
                        if (!reg) return nvFail('لا يوجد تحديث جاهز، ولم يتغير شيء.');
                        let w = reg.waiting;
                        if (!w) {
                            try { await reg.update(); } catch (_) {}
                            await new Promise(r => setTimeout(r, 3000));
                            w = reg.waiting;
                        }
                        if (w) {
                            try { sessionStorage.setItem('sc_upd_want', m[1]); } catch (_) {}
                            w.postMessage({ type: 'SKIP_WAITING' });
                            return;
                        }
                        const live = (await nvLive()) || m[1];
                        if (live && live !== (window.SC_VERSION || '') && await nvCacheOK(live)) return nvGo(live);
                        return nvFail('فشل تحميل النسخة الجديدة — ما زال على ' + (window.SC_VERSION || '') + '، والكاش القديم كما هو.');
                    } catch (_) { nvFail('فشل التحديث، ولم يتغير شيء.'); }
                };
                // a real touch can be swallowed before it becomes a click: listen to all three
                upBtn.addEventListener('pointerup', e => { e.preventDefault(); nvStart(); });
                upBtn.addEventListener('touchend', e => { e.preventDefault(); nvStart(); });
                upBtn.onclick = nvStart;
                // capture on the dialog root too: a touch some other handler swallows still starts the update
                ['pointerup', 'touchend', 'click'].forEach(ev => d.addEventListener(ev, e => {
                    const t = e.target;
                    if (t && t.closest && t.closest('#scNvUp')) { try { e.preventDefault(); } catch (_) {} nvStart(); }
                }, true));
            };
            go();
        } catch (_) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
        return window.SC_updCheck || 'ok';
    }
    window.SC_checkFresh = check;
    // v146: version number visible on the drawing screen (small, bottom-left above the command bar)
    setInterval(() => { try { let v = document.getElementById('scVerTag'); if (!v) { v = document.createElement('div'); v.id = 'scVerTag'; v.style.cssText = 'position:fixed;left:6px;bottom:48px;z-index:59;font:10px system-ui,sans-serif;color:#8b949e;opacity:.75;pointer-events:none'; document.body.appendChild(v); } const ua = window.SC_updAvail; const t = ua ? ((window.SC_t ? window.SC_t('\u2B06 Update') : '\u2B06 Update') + ' ' + ua) : String(window.SC_VERSION || ''); if (v.textContent !== t) v.textContent = t; v.style.pointerEvents = ua ? 'auto' : 'none'; v.style.color = ua ? '#fff' : '#8b949e'; v.style.background = ua ? '#d29922' : 'transparent'; v.style.padding = ua ? '3px 8px' : '0'; v.style.borderRadius = '10px'; v.style.opacity = ua ? '1' : '.75'; v.onclick = ua ? (() => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { } if (window.SC_updateNow) SC_updateNow({force:true}); else location.reload(); }) : null; const home = document.getElementById('scHome'); v.style.display = ''; } catch (_) { } }, 2000);
    window.addEventListener('load', () => setTimeout(check, 2500));
    setInterval(() => { if (!document.hidden) check(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    window.addEventListener('pageshow', () => setTimeout(check, 500));
})();
// v146: command option strip (Pick / E,N,Z / Point ID / Dist+Az / FINISH / X) sits at the TOP, under the yellow prompt box, with the red X at the LEFT end. Same for every command.
(function () {
    const st = document.createElement('style');
    st.textContent = '#scOptBar .sc-opt-row{overflow:hidden!important;gap:2px!important}#scOptBar .sc-opt-row>button{flex:1 1 0!important;min-width:44px!important;padding:1px 1px!important;font-size:8.6px!important;letter-spacing:-.2px;line-height:1.1!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center;overflow:hidden}body.sc-dock #scOptBar,#scOptBar{flex-wrap:nowrap!important;overflow:hidden}body.sc-dock #scOptBar .sc-opt-row,#scOptBar .sc-opt-row{flex-wrap:nowrap!important;overflow-x:auto!important}#scOptBar .sc-opt-btn{white-space:nowrap}#scOptBar .sc-opt-cancel{order:-2!important}#scOptBar .sc-opt-lbl{order:-1!important}#scOptBar .sc-opt-row{order:0}#scOptBar .sc-opt-btn,body.sc-dock #scOptBar button{min-height:44px!important}#scOptBar .sc-opt-coll{order:5}#scOptBar .sc-opt-fin{order:4}';
    document.head.appendChild(st);
    function pos() {
        try {
            const b = document.getElementById('scOptBar'); if (!b || getComputedStyle(b).display === 'none') return;
            if (window.SC_optBarDown && Date.now() - window.SC_optBarDown < 700) return; // never move the bar under a finger
            const W = document.documentElement.clientWidth || innerWidth;
            // docked just above the tab strip / command line so the middle of the map stays free for taps
            const lowEl = document.getElementById('scDwgTabs') || document.getElementById('scCmdBar');
            let bot = 46;
            if (lowEl && lowEl.getBoundingClientRect().height > 0) bot = Math.round(innerHeight - lowEl.getBoundingClientRect().top + 4);
            const land = W > innerHeight && innerHeight <= 520; const L = land ? 116 : 62; const R = land ? 74 : 62;   // landscape: clear of the left tool column and the right buttons
            if (land) { // v255: ID POINT / DIST buttons sit in the same band in landscape: lift the bar above them (the test is on the base position, so it cannot flip back and forth)
                try {
                    const bh = b.getBoundingClientRect().height, baseTop = innerHeight - bot - bh; let ft = null;
                    document.querySelectorAll('.fab-container .fab-btn').forEach(f => { if (f.id === 'scFabGps') return; const r = f.getBoundingClientRect(); if (r.width > 0 && r.right > L && r.left < W - R && r.bottom > baseTop && r.top < innerHeight - bot) ft = ft === null ? r.top : Math.min(ft, r.top); });
                    if (ft !== null) bot = Math.round(innerHeight - ft + 4);
                } catch (_) { }
            }
            [['top', 'auto'], ['bottom', bot + 'px'], ['left', L + 'px'], ['right', R + 'px']].forEach(x => { if (b.style.getPropertyValue(x[0]) !== x[1]) b.style.setProperty(x[0], x[1], 'important'); });
            b.style.setProperty('z-index', '70', 'important');
        } catch (_) { }
    }
    setInterval(pos, 150);
})();

// v255 (interim): after a live portrait->landscape rotation the portrait-style quick row (Zoom All / Undo / Redo / Redraw / Snap / GPS) stays across the top.
// While that row is showing in landscape, the yellow prompt and the toast sit just under it instead of on top of it. Display offset only, nothing is moved or rebuilt.
(function () {
    function fix() {
        try {
            const W = document.documentElement.clientWidth || innerWidth;
            const land = W > innerHeight && innerHeight <= 520;
            const u = document.getElementById('tbUndo'), g = document.getElementById('scFabGps');
            const p = document.getElementById('scPrompt'), t = document.getElementById('scToastHost');
            let bottom = 0;
            if (land && u && g) { const a = u.getBoundingClientRect(), c = g.getBoundingClientRect(); if (a.width > 0 && c.width > 0 && a.top < 140 && c.top < 140) bottom = Math.round(Math.max(a.bottom, c.bottom)); }
            const set = (el, v) => { if (!el) return; if (v) { const s = v + 'px'; if (el.style.getPropertyValue('top') !== s) el.style.setProperty('top', s, 'important'); el.setAttribute('data-sc-below-row', '1'); } else if (el.getAttribute('data-sc-below-row')) { el.style.removeProperty('top'); el.removeAttribute('data-sc-below-row'); } };
            set(p, bottom ? bottom + 4 : 0);
            set(t, bottom ? bottom + 4 + ((p && p.getBoundingClientRect().height) || 40) + 4 : 0);
        } catch (_) { }
    }
    setInterval(fix, 300);
})();

// v283 (Mando 02:01): on a narrow phone the command-bar hint is cut at a word boundary so it stays ONE
// readable line at 11px - never an 8px line and never a clipped 3-line column. Full text comes back above 340px.
(function () {
    var MAXW = 340, busy = false;
    function fit() {
        var el = document.querySelector('#scCmdBar .pr');
        if (!el || busy) return;
        var full = el.textContent || '';
        if (innerWidth > MAXW) {
            el.style.removeProperty('font-size');
            if (el.dataset.full && full !== el.dataset.full) { busy = true; el.textContent = el.dataset.full; busy = false; }
            return;
        }
        el.style.setProperty('font-size', '11px', 'important');
        el.style.setProperty('font-size', '11px', 'important');
        if (el.dataset.full === full) return;          // this is already our shortened line
        if (!full.trim()) return;
        el.dataset.full = full;
        var avail = Math.floor(el.clientWidth || el.getBoundingClientRect().width);
        if (!avail) return;
        var words = full.split(/(\s+)/), best = '';
        busy = true;
        for (var i = 1; i <= words.length; i++) {
            var cand = words.slice(0, i).join('');
            el.textContent = cand + '\u2026';
            if (el.scrollWidth > avail) break;
            best = cand;
        }
        el.textContent = (best || words[0]) + '\u2026';
        busy = false;
    }
    function boot() {
        var bar = document.getElementById('scCmdBar');
        if (bar && window.MutationObserver) {
            new MutationObserver(function () { fit(); }).observe(bar, { subtree: true, childList: true, characterData: true });
        }
        fit();
        window.addEventListener('resize', fit);
        window.addEventListener('orientationchange', function () { setTimeout(fit, 400); });
        setInterval(fit, 2000);
    }
    if (document.readyState === 'complete') setTimeout(boot, 800); else window.addEventListener('load', function () { setTimeout(boot, 800); });
})();

// v283 (Main 02:22): text inside a button must stay inside the button. Every button is fitted on load, on resize,
// when a dialog opens and after language/layout changes: two lines first, then the font shrinks to a floor of 8px.
(function () {
    var MINFS = 8, busy = false;
    function bad(b) {
        var q = b.getBoundingClientRect(); if (!q.width || !q.height) return false;
        var cs = getComputedStyle(b);
        var padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
        var padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
        var r = document.createRange(); r.selectNodeContents(b);
        var t = r.getBoundingClientRect();
        if (t.width > 0 && (t.right > q.right - padR + 1 || t.left < q.left + padL - 1)) return true;
        if (t.height > 0 && (t.bottom > q.bottom - padB + 1 || t.top < q.top + padT - 1)) return true;
        return b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1;
    }
    function fit(b) {
        try {
            /* v3272 (Main 22:38): #scOrthoPill is out of this fitter too. fit() caches the first font-size it sees in
               b.dataset.scF0 and writes it back on every pass; if that first sight is the 7.9 px the pill carries before
               enforce's first tick, fit() keeps re-writing 7.9 while enforce writes 8.2 - the 8.2 <-> 7.9 alternation on
               the phone. enforce() in this file is the pill's only size owner. */
            if (b.id === 'scOrthoPill') return;
            if (/^(tbSelect|tbPan|tbUndo|tbRedo|tbFit|tbRedraw)$/.test(b.id)) return; /* v3266 (Main 21:43): the column pass owns these two; this fitter shrank 
            /* v3266 (Main 21:52): the dock, the top bar and the floating column keep the label size size() writes (8.9 px,
               the value on screen in 249 of 301 frames). This fitter wrote 10 / 9.5 / 8.4 over it and the label flicked. */
            if (b.closest && b.closest('#scDock,#scTopbar,.fab-container,#scCmdBar,.scslot')) return; /* the dock, the top bar, the floating column and the command bar keep the size() label size */
            if (!b.getClientRects().length || !(b.textContent || '').trim()) return;
            var cs = getComputedStyle(b);
            if (cs.display === 'none' || cs.visibility === 'hidden') return;
            if (!b.dataset.scF0) { b.dataset.scF0 = (parseFloat(cs.fontSize) || 12).toFixed(2); b.dataset.scW0 = cs.whiteSpace; b.dataset.scLh0 = cs.lineHeight; }
            var base = parseFloat(b.dataset.scF0);
            b.style.fontSize = base + 'px';
            if (!bad(b)) return;
            b.style.whiteSpace = 'normal'; b.style.overflowWrap = 'normal'; b.style.lineHeight = '1.12';
            if (!bad(b)) return;
            var minfs = (b.closest && b.closest('#universalModal,.sc-hm-dlg')) ? 10 : MINFS; // v286 (Main 04:00): a dialog button never goes below 10 px
            for (var fs = base - 0.5; fs >= minfs; fs -= 0.5) {
                b.style.fontSize = fs + 'px';
                if (!bad(b)) return;
            }
            // v286 (review, 240 px): a word is never broken to make it fit. Only when even the 8 px floor is not enough
            // is a break allowed, so "Delete" can never become "Delet/e".
            b.style.overflowWrap = 'anywhere';
            if (!bad(b)) return;
        } catch (_) {}
    }
    function all() {
        if (busy) return; busy = true;
        try {
            var list = document.querySelectorAll('button, .m-btn, .sc-hm-btn, .sc-hm-opt, .sc-opt-btn');
            for (var i = 0; i < list.length; i++) fit(list[i]);
        } catch (_) {}
        busy = false;
    }
    function deb() { clearTimeout(window.__scFitT); window.__scFitT = setTimeout(all, 150); }
    function boot() {
        all();
        window.addEventListener('resize', deb);
        window.addEventListener('orientationchange', function () { setTimeout(all, 500); });
        if (window.MutationObserver) new MutationObserver(deb).observe(document.body, { childList: true, subtree: true });
        setInterval(all, 2000);
    }
    if (document.readyState === 'complete') setTimeout(boot, 1200); else window.addEventListener('load', function () { setTimeout(boot, 1200); });
})();

// v285 (review): the new service worker says when it is really active. On that signal (and on controllerchange)
// the page reloads onto it - but ONLY while the user's tap is in flight: a new version still never applies itself.
(function () {
    if (!('serviceWorker' in navigator)) return;
    let done = false;
    const tapped = () => { try { return !!(sessionStorage.getItem('sc_upd_want') || window.SC_updTap); } catch (_) { return !!window.SC_updTap; } };
    const go = () => {
        if (done || !tapped()) return;
        done = true;
        try { if (window.SC_reloadOnce) { window.SC_reloadOnce(location.pathname + '?u=' + Date.now(), true); return; } } catch (_) {}
        location.replace(location.pathname + '?u=' + Date.now());
    };
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'UPD_ACTIVE') go(); });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (tapped()) go(); });
})();

// ===== js/areashow.js =====
// SurveyCAD Pro - AREA result shows WHERE the area is (additive, UI only). Draws the measured boundary (fill + outline + vertex marks + center label)
// while the Area & Perimeter result box is open; removed on Close. Does not change any area math.
(function () {
    let show = null, pending = null;
    const fmt = v => Number(v).toFixed(typeof PRECISION === 'number' ? PRECISION : 3);
    function polyOf(ent) {
        if (ent.type === 'circle') return { circle: { e: ent.center.e, n: ent.center.n, r: ent.radius } };
        if ((ent.type === 'rect' || ent.type === 'pline') && ent.closed) return { pts: ent.pts.map(p => ({ e: p.e, n: p.n })) };
        return null;
    }
    function inside(g, pt, tol) {
        if (g.circle) return Math.hypot(g.circle.e - pt.e, g.circle.n - pt.n) <= g.circle.r + tol;
        const P = g.pts; let ins = false;
        for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a].n > pt.n) !== (P[b].n > pt.n) && pt.e < (P[b].e - P[a].e) * (pt.n - P[a].n) / (P[b].n - P[a].n) + P[a].e) ins = !ins;
        if (!ins) for (let a = 0, b = P.length - 1; a < P.length; b = a++) {
            const dx = P[a].e - P[b].e, dy = P[a].n - P[b].n, L2 = dx * dx + dy * dy; let t = L2 ? ((pt.e - P[b].e) * dx + (pt.n - P[b].n) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
            if (Math.hypot(pt.e - (P[b].e + t * dx), pt.n - (P[b].n + t * dy)) <= tol * 0.25) return true;
        }
        return ins;
    }
    // remember the geometry the result is about (wrap the two handlers that call reportAreaUnits)
    function wrapTool(name, f) { const o = toolHandlers.get(name); if (typeof o === 'function') toolHandlers.set(name, function () { try { pending = null; f.apply(this, arguments); } catch (_) {} return o.apply(this, arguments); }); }
    wrapTool('areaPts_finish', () => { if (typeof stepPoints !== 'undefined' && stepPoints.length >= 3) pending = { pts: stepPoints.map(p => ({ e: p.e, n: p.n })) }; });
    wrapTool('areaBound', pt => { const h = window.SC_areaPick && window.SC_areaPick(pt); if (h) pending = polyOf(h.ent); });
    const ro = window.reportAreaUnits;
    window.reportAreaUnits = function (a, p) {
        const g = pending; pending = null; show = g ? { g, a, p } : null;
        const r = ro.apply(this, arguments);
        if (g) { try { fit(); render(); } catch (_) {} }
        return r;
    };
    // bilingual result box (the English lines stay as they are, one Arabic line is added)
    const so = window.showCalcOutput;
    window.showCalcOutput = function (title, html) {
        if (/^Area & Perimeter/.test(title) && show) {
            html = String(html) + '<br><span dir="rtl" lang="ar" style="display:block;text-align:right">المساحة: ' + fmt(show.a * Math.pow(window.SC_unitF ? window.SC_unitF() : 1, 2)) + ' م² | المحيط: ' + fmt(show.p * (window.SC_unitF ? window.SC_unitF() : 1)) + ' م</span>';
        }
        return so.call(this, title, html);
    };
    const co = window.closeModal; window.closeModal = function () { const had = show; show = null; const r = co.apply(this, arguments); if (had) try { render(); } catch (_) {} return r; };
    function bbox(g) {
        if (g.circle) return { x0: g.circle.e - g.circle.r, x1: g.circle.e + g.circle.r, y0: g.circle.n - g.circle.r, y1: g.circle.n + g.circle.r };
        const b = { x0: 1e300, x1: -1e300, y0: 1e300, y1: -1e300 }; g.pts.forEach(p => { b.x0 = Math.min(b.x0, p.e); b.x1 = Math.max(b.x1, p.e); b.y0 = Math.min(b.y0, p.n); b.y1 = Math.max(b.y1, p.n); }); return b;
    }
    // free drawing area under the result box (it covers the top of the screen)
    function freeRect() { const m = document.getElementById('universalModal'); const top = m ? Math.min(height * 0.6, m.getBoundingClientRect().bottom + 8) : 120; return { L: 20, R: width - 70, T: top, B: height - 90 }; }
    function fit() {
        const b = bbox(show.g), F = freeRect(), s0 = worldToScreen(b.x0, b.y1), s1 = worldToScreen(b.x1, b.y0);
        const off = s0.x < F.L - 5 || s1.x > F.R + 5 || s0.y < F.T - 5 || s1.y > F.B + 5, tiny = (s1.x - s0.x) < 24 && (s1.y - s0.y) < 24;
        if (!off && !tiny) return;
        const w = Math.max(b.x1 - b.x0, 1e-9), h = Math.max(b.y1 - b.y0, 1e-9), aw = F.R - F.L, ah = Math.max(60, F.B - F.T);
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.min(aw * 0.8 / w, ah * 0.8 / h)));
        offsetX = (F.L + F.R) / 2 - ((b.x0 + b.x1) / 2) * scale; offsetY = (F.T + F.B) / 2 + ((b.y0 + b.y1) / 2) * scale;
    }
    function draw() {
        const g = show.g; ctx.save();
        ctx.beginPath(); let cx, cy;
        if (g.circle) { const c = worldToScreen(g.circle.e, g.circle.n); ctx.arc(c.x, c.y, g.circle.r * scale, 0, Math.PI * 2); cx = c.x; cy = c.y; }
        else { let sx = 0, sy = 0; g.pts.forEach((p, i) => { const s = worldToScreen(p.e, p.n); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); sx += s.x; sy += s.y; }); ctx.closePath(); cx = sx / g.pts.length; cy = sy / g.pts.length; }
        ctx.globalAlpha = 0.28; ctx.fillStyle = '#00e5ff'; ctx.fill();
        ctx.globalAlpha = 1; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2.5; ctx.setLineDash([]); ctx.stroke(); // screen-constant width (canvas px)
        if (g.pts) g.pts.forEach((p, i) => { const s = worldToScreen(p.e, p.n); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0097a7'; ctx.lineWidth = 1.5; ctx.fillRect(s.x - 4, s.y - 4, 8, 8); ctx.strokeRect(s.x - 4, s.y - 4, 8, 8); });
        const L = [['Area: ' + fmt(show.a) + ' m²', 'ltr'], ['المساحة: ' + fmt(show.a) + ' م²', 'rtl'], ['Perimeter: ' + fmt(show.p) + ' m', 'ltr'], ['المحيط: ' + fmt(show.p) + ' م', 'rtl']];
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = Math.max.apply(null, L.map(x => ctx.measureText(x[0]).width)) + 14, h = L.length * 17 + 6;
        ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
        ctx.fillStyle = '#ffffff'; L.forEach((x, i) => { ctx.direction = x[1]; ctx.fillText(x[0], cx, cy - h / 2 + 3 + 8.5 + i * 17); }); ctx.direction = 'ltr';
        ctx.restore();
    }
    const orender = window.render; window.render = function () { const r = orender.apply(this, arguments); try { if (show) draw(); } catch (_) {} return r; };
})();

// ===== js/fittext.js =====
// JannahCAD v193 - text always fits its button. When the phone's font size is larger than normal (Android "Font size" 130 %),
// labels used to spill out of their buttons or hide behind the next one. This shrinks ONLY the text of an overflowing label
// (never below 62 %), nowrap, so layout stays the same on every phone. Runs on load, resize, menu open; throttled; no work when nothing overflows.
(function () {
    const SEL = 'button, .fab-btn, [role=button], .sc-hm-title, #scCoordBar, #scCoord, #coordDisplay, #snapStatus, #scZoneChip, .sc-hm-tabs > *, #scGridInfo';
    let pend = false, busy = false, mo = null;
    const kids = el => [el].concat(Array.prototype.slice.call(el.querySelectorAll('*')));
    // real overflow = visible content (icon or text) leaves the button box. scrollWidth is NOT used: decorative ::after / ripple layers inflate it.
    function over(el) {
        const b = el.getBoundingClientRect();
        if (Array.prototype.some.call(el.childNodes, c => c.nodeType === 3 && c.textContent.trim()) && el.scrollWidth > el.clientWidth + 1) return true; // own text overflows
        const list = el.children.length ? Array.prototype.slice.call(el.querySelectorAll('*')) : [el];
        for (let i = 0; i < list.length; i++) {
            const n = list[i]; if (n === el) { if (el.children.length) continue; if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) return true; continue; }
            if (n.closest && n.closest('svg') && n.tagName !== 'svg') continue;
            const hasTxt = Array.prototype.some.call(n.childNodes, c => c.nodeType === 3 && c.textContent.trim()), isIc = n.tagName === 'svg' || n.tagName === 'IMG';
            if (!hasTxt && !isIc) continue;
            const r = n.getBoundingClientRect(); if (r.width < 1) continue;
            let w = r.right, l = r.left; if (hasTxt) { try { const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (q.width) { w = q.right; l = q.left; } } catch (e) {} }
            if (w > b.right + 1 || l < b.left - 1 || r.bottom > b.bottom + 2 || r.top < b.top - 2) return true;
        }
        return false;
    }
    function shown(el) { const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; }
    function fit(el) {
        if (!shown(el)) return;
        if (el.id === 'coordDisplay') return; // v274: core.js SC_fitCoord owns the readout (one deterministic size, never below 8px)
        if (window.innerWidth <= 420 && el.closest && el.closest('#scTopbar') && el.querySelector && el.querySelector('.sc-tb-lb')) { return; /* v3274: the size is CSS */ } // v274: SC_fitBars (dock.js) sets one label size for the whole bar
        if (el.closest && el.closest('#scDock')) return; // v273 (Main 09:36): dock labels wrap to two lines - dockFit() owns them
        const text = (el.innerText || '').trim(); if (!text) return;
        const ow = el.dataset.fitW, nw = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
        if (el.dataset.fitK === '1.00' && ow === nw && !over(el)) return; // already fitted at this size
        // v262 (Main 17:46): a label shrunk once (during layout) never grew back. When it fits at its own size, restore it.
        if (el.dataset.fitK && el.dataset.fitK !== '1.00' && ow === nw && !over(el)) { kids(el).forEach(n => { if (n.dataset && n.dataset.fitO !== undefined) { n.style.removeProperty('white-space'); n.style.removeProperty('letter-spacing'); n.style.removeProperty('font-size'); if (n.dataset.fitO) n.style.fontSize = n.dataset.fitO; delete n.dataset.fitO; } }); el.style.removeProperty('gap'); delete el.dataset.fitK; return; }
        // restore, then measure
        if (el.dataset.fitK) { kids(el).forEach(n => { if (n.dataset && n.dataset.fitO !== undefined) { n.style.removeProperty('white-space'); n.style.removeProperty('letter-spacing'); n.style.removeProperty('font-size'); if (n.dataset.fitO) n.style.fontSize = n.dataset.fitO; delete n.dataset.fitO; } }); el.querySelectorAll('svg,img').forEach(n => { if (n.dataset.fitIw !== undefined) { n.style.removeProperty('width'); n.style.removeProperty('height'); if (n.dataset.fitIw) n.style.width = n.dataset.fitIw; if (n.dataset.fitIh) n.style.height = n.dataset.fitIh; delete n.dataset.fitIw; delete n.dataset.fitIh; } }); delete el.dataset.fitK; }
        if (!over(el)) { if (el.dataset.fitW !== nw) el.dataset.fitW = nw; return; }
        const ns = kids(el).filter(n => n.nodeType === 1 && (n === el || (n.childNodes.length && Array.prototype.some.call(n.childNodes, c => c.nodeType === 3 && c.textContent.trim()))));
        const base = ns.map(n => { const f = parseFloat(getComputedStyle(n).fontSize) || 12; if (n.dataset.fitO === undefined) n.dataset.fitO = n.style.fontSize || ''; return f; });
        const inDlg0 = !!(el.closest && el.closest('#universalModal,.sc-hm-dlg,.sc-hm-plus'));
        ns.forEach(n => { if (n.dataset.fitN === undefined) n.dataset.fitN = '1'; n.style.setProperty('white-space', inDlg0 ? 'normal' : 'nowrap', 'important'); }); // v286 (Main 04:00): a dialog button wraps to two lines before anything shrinks
        const ic = Array.prototype.slice.call(el.querySelectorAll('svg,img')).map(n => { const r = n.getBoundingClientRect(); if (n.dataset.fitIw === undefined) { n.dataset.fitIw = n.style.width; n.dataset.fitIh = n.style.height; } return [n, r.width, r.height]; });
        let k = 1;
        let kMin = (el.id === 'coordDisplay') ? Math.min(1, Math.max(0.4, 8 / Math.max(8, base[0] || 8))) : 0.4;
        // v286 (Main 04:00): a button inside a dialog never goes below 10 px. With the phone's font size at 130 % the base
        // is 15.6 px and the old 0.4 floor produced 6.24 px ("Text Options..." in Import at 268). The label wraps to two
        // lines instead, and only if 10 px still does not fit is a break inside a word allowed - never a smaller font.
        const inDlg = inDlg0;
        if (inDlg) { const bmax = Math.max.apply(null, base.concat([8])); kMin = Math.max(kMin, Math.min(1, 10 / bmax)); }
        if (el.classList && el.classList.contains('sc-hm-title')) kMin = Math.min(1, Math.max(0.4, 8 / Math.max(8, Math.min.apply(null, base.concat([99]))))); // v274 (Main 18:19): the home title never goes below 8px (it was 6px / 4.8px at 240) // v274: the coordinate readout never goes below 8px
        while (over(el) && k > kMin) { k = Math.max(kMin, k - 0.06); ns.forEach((n, i) => { n.style.setProperty('font-size', (base[i] * k).toFixed(2) + 'px', 'important'); }); if (k < 0.7) el.style.setProperty('gap', '3px', 'important'); if (k < 0.9) ic.forEach(a => { const f = Math.max(0.35, k * 0.8); a[0].style.setProperty('width', (a[1] * f).toFixed(1) + 'px', 'important'); a[0].style.setProperty('height', (a[2] * f).toFixed(1) + 'px', 'important'); }); }
        if (over(el) && el.scrollWidth > el.clientWidth + 1) ns.forEach(n => n.style.setProperty('letter-spacing', '-0.4px', 'important'));
        if (inDlg && over(el)) {
            // v286 (Main 04:00): still too narrow at 10 px - the button takes its own full-width line in the wrapping row
            // instead of breaking a word or shrinking the font further.
            el.style.setProperty('flex', '1 1 auto', 'important');
            el.style.setProperty('min-width', 'min(100%,max-content)', 'important');
        }
        if (inDlg && over(el)) ns.forEach(n => n.style.setProperty('overflow-wrap', 'anywhere', 'important'));
        el.dataset.fitK = k.toFixed(2); el.dataset.fitW = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
    }
    // v273 (Main 09:36): the dock's own pass. The label wraps (two lines allowed), and only when two lines still do not
    // fit the button does the text shrink (268/300: "GPS Options" needs 72 px inside 48). Never below 55 %.
    function dockFit() {
        document.querySelectorAll('#scDock .sc-dk').forEach(function (b) {
            try {
                if (!shown(b)) return;
                var lb = b.querySelector('.sc-dk-lb') || b;
                if (lb.dataset && lb.dataset.scOwnSize) return; /* v3239: a label the bar's fit pass sized on its own (Measure 8.75) keeps its size */
                if (window.innerWidth <= 420 && lb.classList && lb.classList.contains('sc-dk-lb')) { return; } /* v3274: the size is CSS */ // v274: one size per bar (SC_fitBars)
                if (lb.dataset.dkO === undefined) lb.dataset.dkO = getComputedStyle(lb).fontSize || '12px';
                var base = parseFloat(lb.dataset.dkO) || 12;
                var r = b.getBoundingClientRect();
                var fits = function () {
                    var g = document.createRange(); g.selectNodeContents(lb); var q = g.getBoundingClientRect();
                    return q.width <= r.width - 1 && q.height <= r.height - 1 && lb.scrollWidth <= lb.clientWidth + 1;
                };
                var k = 1;
                lb.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important');
                while (!fits() && k > 0.55) { k -= 0.05; lb.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important'); }
            } catch (e) { window.__dockFitErr = String(e); }
        });
    }
    // v273 (Main 09:43): the move hint (#scCmdBar .pr) was clamped at max-height 37px and clipped at 130/150% text
    // (63x37, 79x37, 145x37). It wraps to two lines and shrinks until the whole sentence is inside the bar.
    // v273 (Main 09:56): the only measure of "text is complete" is scrollWidth vs clientWidth of the label itself.
    // The column widens (50 -> up to 96 px) until the label fits, and only then shrinks, never below ~10.5 px.
    function prFit() {
        /* v3226 (Main 19:42): this fitter used to size the palette's three buttons and the ORTHO pill as well. Both have
           their own single owner now (the palette block: 45x44; enforce: the pill's one label size), so this pass writes
           only the move hint. Its writes on the other two were the second half of the same flip. */
        document.querySelectorAll('#scCmdBar .pr').forEach(function (el) {
            try {
                if (!shown(el)) return;
                var sp = el.querySelector('span') || el;
                el.style.removeProperty('font-size'); sp.style.removeProperty('font-size');
                var base = parseFloat(getComputedStyle(sp).fontSize) || 11;
                var cut = function () { return sp.scrollWidth > sp.clientWidth + 1 || sp.scrollHeight > sp.clientHeight + 1; };
                var inCol = !!(el.closest && el.closest('#scPropBtns'));
                if (inCol) {
                    /* v3207: the column's width has one owner (the block at the end of this file). This fitter used to write
                       it too, so the container was 50 wide on some loads and 25 on others. */
                    if (window.SC_propOwned) return;
                    var lbl = (sp.querySelector && sp.querySelector('span')) || sp; /* v277: measure the label itself; the outer span fills the button, so measuring it made the column grow by itself (50 -> 96) */ var need = Math.ceil((lbl.scrollWidth + 10) / 2) * 2;
                    var W = Math.max(50, Math.min(96, need)); window.SC_propColW = W + 'px'; // tabs.js colStyle reads this so the two never disagree
                    var box = document.getElementById('scPropBtns');
                    if (box && box.style.getPropertyValue('width') !== W + 'px') {
                        box.style.setProperty('width', W + 'px', 'important'); box.style.setProperty('max-width', W + 'px', 'important');
                        document.querySelectorAll('#scPropBtns > button').forEach(function (b) { b.style.setProperty('width', W + 'px', 'important'); b.style.setProperty('max-width', W + 'px', 'important'); });
                    }
                } else if (el.id === 'scOrthoPill') {
                    /* v3131 (Main 09:07): the pill's sizing is owned by the enforce observer below (45px slot, 8.9px label). This
                       branch used to write max-width = label width + 16 (69px); the observer wrote 45px straight back and each write
                       retriggered the other - 132 + 132 writes in 12s idle with a painted box that never changed. prFit no longer
                       writes the pill's max-width, so the observer is the single owner. */
                }
                var k = 1;
                var _fl = (el.matches && el.matches('#scCmdBar .pr')) ? 9.5 : 10.5; // v274 (Main 13:52): the move hint may go down to the 8 px floor so the whole sentence shows at 240 px
                while (cut() && k > 0.4 && base * k > _fl) {
                    k -= 0.05;
                    el.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important');
                    sp.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important');
                }
                /* v3017 (Main 16:47): the command line never goes below 9.5 px - the step-down above could land under it. */
                var _cur = parseFloat(el.style.getPropertyValue('font-size')) || base;
                if (_cur < _fl) { el.style.setProperty('font-size', _fl.toFixed(2) + 'px', 'important'); sp.style.setProperty('font-size', _fl.toFixed(2) + 'px', 'important'); }
            } catch (e) { window.__prFitErr = String(e); }
        });
    }
    // v277: the GPS quick button label ("GPS: OFF") is one nowrap line. It clipped at 240/268/360 (39 px of text in 34 px). Size by the measured width of the whole text: 9 px down to the 8 px floor, then tighter letter spacing; never wraps, never hidden.
    function gpsFit() {
        var lb = document.querySelector('#scFabGps .lb'), bt = document.getElementById('scFabGps');
        if (!lb || !bt || !bt.getBoundingClientRect().width || bt.dataset.n1) return; /* v312: railOneLine owns it at 260 px and narrower */
        /* v3125 (Main 08:24 item 4): the label is a state word now (OFF / ON / WAIT) and fits at the dock's 10 px like every
           other label, so it is not shrunk to 9 px any more. */
        if (/^(OFF|ON|WAIT|FIX)$/i.test(String(lb.textContent || '').trim())) { lb.style.setProperty('font-size', '9px', 'important'); lb.style.setProperty('letter-spacing', '0px', 'important'); lb.style.removeProperty('max-width'); return; }
        var room = function () { return bt.getBoundingClientRect().width - 2; };
        var over = function () { return lb.scrollWidth > room() + 0.5 || lb.getBoundingClientRect().width > room() + 0.5 || lb.scrollWidth > lb.clientWidth + 0.5; };
        var fs = 9; lb.style.setProperty('letter-spacing', '0px', 'important'); lb.style.setProperty('max-width', room() + 'px', 'important'); lb.style.setProperty('font-size', fs + 'px', 'important');
        while (over() && fs > 8) { fs -= 0.25; lb.style.setProperty('font-size', fs + 'px', 'important'); }
        var ls = 0; while (over() && ls > -0.8) { ls -= 0.1; lb.style.setProperty('letter-spacing', ls.toFixed(2) + 'px', 'important'); }
    }
    // v308/v310 (Main 13:34, 13:45): a dock/fab/toolbar button keeps its label inside its own box at every width: the rail label shrinks (floor 9.5 px, v312),
    // then the icon (floor 12 px), until nothing leaves the button. A button whose text is already inside is never touched.
    // The Arabic line is a ::after of the label, so a label that has one is measured by its whole box, not by its text rectangles.
    function narrowContain() {
        document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scFabGps').forEach(function (b) {
            try {
                var dlb = b.matches('#scDock .sc-dk:not(.sc-qt)') ? b.querySelector('.sc-dk-lb') : null;
                /* v3274 (Main 22:46): on a phone-width screen the dock label size belongs to SC_fitBars (one size per bar), and
                   dockFit below removes the inline size so that rule applies. This pass shrank the same label to 9.5 px, dockFit
                   removed it again, and the two wrote each other's opposite value forever. It stands down for those labels here;
                   every other button keeps this containment pass. */
                if (dlb && window.innerWidth <= 420) return;
                if (b.dataset.n1) return;
                if (b.id === 'scFabGps') return; /* v3237: gpsFit is the only writer of the GPS label size */
                if (b.id === 'scOrthoPill') return; /* v3272: same owner rule in the second fitter */
                if (/^(tbSelect|tbPan|tbUndo|tbRedo|tbFit|tbRedraw)$/.test(b.id)) return; /* v3266 (Main 21:43): the column pass owns these two: 44x44 and the declared label size. This pass measured an overflow that was not there and wrote 8.4 px / line-height 1.12, the size() pass wrote 8.9 / 1.05 back, and the label flicked every pass. */
                if (b.querySelector && b.querySelector('.sc-dk-lb[data-sc-own-size]')) return; /* v312: railOneLine owns this button (one line, 10 px, never shrunk) */
                if (b.dataset.ncFit) { delete b.dataset.ncFit; b.style.removeProperty('--sc-fit-dock'); if (dlb) { var rv = getComputedStyle(document.documentElement).getPropertyValue('--sc-fit-dock').trim(); if (rv) dlb.style.setProperty('font-size', rv, 'important'); } }
                var r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).display === 'none') return;
                var leaves = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
                while ((n = w.nextNode())) { if (n.textContent.trim() && n.parentElement && leaves.indexOf(n.parentElement) < 0) leaves.push(n.parentElement); }
                if (!leaves.length) return;
                var out = function () { var rr = b.getBoundingClientRect(), m = 0; leaves.forEach(function (e) { var pa = getComputedStyle(e, '::after'); if (pa && pa.content && pa.content !== 'none' && pa.content !== 'normal' && pa.display !== 'none') { var eb = e.getBoundingClientRect(); m = Math.max(m, eb.bottom - rr.bottom, rr.top - eb.top, eb.right - rr.right, rr.left - eb.left); } var g = document.createRange(); g.selectNodeContents(e); var cs = g.getClientRects(); for (var i = 0; i < cs.length; i++) { var c = cs[i]; m = Math.max(m, c.bottom - rr.bottom, rr.top - c.top, c.right - rr.right, rr.left - c.left); } }); return m; };
                var icons = [].slice.call(b.querySelectorAll('svg'));
                var guard = 0;
                while (out() > 0.5 && guard++ < 40) {
                    var did = false;
                    if (dlb) { var df = parseFloat(getComputedStyle(dlb).fontSize) || 10; if (df > 9.5) { df = Math.max(9.5, df - 0.5); b.dataset.ncFit = '1'; dlb.dataset.fitN = '1'; /* v310: the sanctioned 'fittext owns this label' flag, so the 400 ms 10 px pass in b3 leaves it alone */ b.style.setProperty('--sc-fit-dock', df + 'px'); dlb.style.setProperty('font-size', df + 'px', 'important'); did = true; } }
                    else leaves.forEach(function (e) { var fs = parseFloat(getComputedStyle(e).fontSize) || 10; if (fs > 6.5) { e.style.setProperty('font-size', Math.max(6.5, fs - 0.5) + 'px', 'important'); did = true; } /* v312: only the rail label has the 9.5 px floor; the topbar keeps its own size */ });
                    if (!did) icons.forEach(function (s) { var sw = s.getBoundingClientRect().width; if (sw > 12) { s.style.setProperty('width', (sw - 1) + 'px', 'important'); s.style.setProperty('height', (sw - 1) + 'px', 'important'); did = true; } });
                    if (!did) break;
                }
            } catch (e) { window.__ncErr = String(e); }
        });
    }

    // v312 (Main 14:10): at 260 px and narrower every rail button shows ONE line in the active language only, at 10 px.
    // A label that does not fit is shortened to one word instead of being shrunk, and nothing goes under 9.5 px.
    // The GPS Options button shows its own language alone at every width: "خيارات" one line in Arabic, "GPS Options" two lines in English.
    function railOneLine() {
        /* v3274 (Main 23:34): one line, one language, at every width - not only under 260 px. In Arabic the bar shows its
           Arabic line alone at 10 px (no English line above it, no second ::after line), in English its English line alone.
           The button stays 44x44 and the label box is 11 px, so the bar has scrollHeight == clientHeight. */
        var nar = true;
        var ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        var word = function (t) { t = String(t || '').trim(); if (t.indexOf(':') > -1) t = t.slice(t.lastIndexOf(':') + 1).trim(); var p = t.split(/\s+/); return p.length > 1 ? p[p.length - 1] : t; };
        /* v3287 (dev 04:18, Main 04:17 item 1): the full-vs-short decision is measured with one fixed font, not with the
           font of the moment: the label's ::after font exists only while data-ar is set, so the same string measured 41.7 px
           on one tick and 40.9 px on the next and the label flipped. Same family as the Arabic line in theme.css. */
        var twAr = function (txt) { var pr = document.createElement('span'); pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0;font-weight:400;font-family:"Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;font-size:10px'; pr.textContent = txt; document.body.appendChild(pr); var q = pr.getBoundingClientRect().width; pr.remove(); return q; };
        var tw = function (txt, ref, arabic) { var pr = document.createElement('span'), cs = getComputedStyle(ref), af = arabic ? getComputedStyle(ref, '::after') : null; pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0;font-weight:' + (af ? af.fontWeight : cs.fontWeight) + ';font-family:' + (af ? af.fontFamily : cs.fontFamily) + ';font-size:10px'; pr.textContent = txt; document.body.appendChild(pr); var q = pr.getBoundingClientRect().width; pr.remove(); return q; };
        document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#scTopbar .sc-tb').forEach(function (b) {
            try {
                /* v3132 (Main 09:11): the dock GPS button's label belongs to the state pass in b4.js - it is the only writer that
                   knows the GPS state. This pass used to force the Arabic «خيارات» into an ::after line and hide the text, and the
                   two fought (the label flipped between «خيارات» and "GPS" every few hundred ms). It now leaves that button alone
                   and undoes anything it set on it earlier. */
                if (b.matches('#scDock .sc-dk[data-i="6"]')) {
                    if (b.dataset.n1) {
                        delete b.dataset.n1;
                        var _lb0 = b.querySelector('.sc-dk-lb');
                        if (_lb0) { _lb0.style.removeProperty('font-size'); _lb0.style.removeProperty('line-height'); if (_lb0.dataset.ar0) _lb0.setAttribute('data-ar', _lb0.dataset.ar0); }
                        b.style.removeProperty('--sc-fit-dock');
                    }
                    return;
                }
                var lb = b.querySelector('.sc-dk-lb') || b.querySelector('.sc-tb-lb') || b.querySelector('.lb'); if (!lb) return;
                if (!lb.dataset.n1t && (lb.textContent || '').trim()) lb.dataset.n1t = (lb.textContent || '').trim();
                if (!lb.dataset.ar0 && (lb.getAttribute('data-ar') || '')) lb.dataset.ar0 = lb.getAttribute('data-ar');
                var orig = lb.dataset.n1t || (lb.textContent || '').trim(), arO = lb.dataset.ar0 || (lb.getAttribute('data-ar') || '');
                var gpsOpt = b.matches('#scDock .sc-dk[data-i="6"]');
                var arOnly = ar && (nar || gpsOpt), enOne = !ar && nar && !gpsOpt;
                if (!arOnly && !enOne) {
                    if (!b.dataset.n1) return; /* v312: never touch a button the one-line mode does not own */
                    delete b.dataset.n1;
                    if (lb.dataset.n1t && lb.textContent !== orig) lb.textContent = orig;
                    if (lb.dataset.ar0 && (lb.getAttribute('data-ar') || '') !== arO) lb.setAttribute('data-ar', arO);
                    lb.style.removeProperty('font-size'); lb.style.removeProperty('line-height'); b.style.removeProperty('--sc-fit-dock');
                    return;
                }
                /* v3280 (dev 02:37, item 6): a label that owns its size (data-sc-own-size, the Measure label at 8.75 px,
                   owned by b3's fit) is left alone here. This pass wrote 10 px over it on every tick and the two fought:
                   40 changes in 301 frames on v3279. */
                if (lb.dataset.scOwnSize) { lb.style.removeProperty('font-size'); lb.style.removeProperty('line-height'); return; }
                var cs = getComputedStyle(b), room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
                /* v3287 (dev 04:17): the room a dock label is measured against is frozen at its first value per viewport
                   width. This pass writes --sc-fit-dock, the dock cell width follows the label, so reading clientWidth
                   again on the next tick gave a different room and the label flipped between the full Arabic text and
                   its last word (53 textContent writes in 301 frames on #tbFit). One room per viewport, no loop. */
                if (b.dataset.fitVW !== String(window.innerWidth) || !b.dataset.fitRoom) { b.dataset.fitVW = String(window.innerWidth); b.dataset.fitRoom = String(room); }
                if (b.dataset.fitRoom) room = parseFloat(b.dataset.fitRoom) || room;
                b.dataset.n1 = '1'; b.dataset.ncFit = '1'; lb.dataset.fitN = '1';
                if (arOnly) {
                    var a = gpsOpt ? 'خيارات' : arO;
                    if (a && twAr(a) > room) a = word(a); /* v3287: compare with the real room, not room - 0.5 */
                    if (a && (lb.getAttribute('data-ar') || '') !== a) lb.setAttribute('data-ar', a);
                    /* v3274 (Main 23:37): a label with no Arabic span of its own carries the Arabic as its OWN text, not as
                       a second ::after line - one source, one line, nothing left in the box to clip. The ::after is switched
                       off for these labels in the Arabic stylesheet. */
                    try { if (a && lb.textContent !== a) lb.textContent = a; if (a && b.closest && b.closest('.fab-container')) lb.dataset.fitShort = '1'; } catch (_) { }
                    lb.style.setProperty('font-size', '10px', 'important');
                    lb.style.setProperty('line-height', '11px', 'important');
                    lb.style.setProperty('line-height', '0', 'important');
                    /* v3213: this pass owns --sc-fit-dock in one-line mode, so the label size is decided HERE, against the room
                       the button actually has. In the fluid row a cell can be 30 px wide and «الرئيسية» is 29.8 px at 10 px, so
                       a fixed 10 px cut it. Never below 6 px. */
                    /* v3274 (Main 23:34): the label never goes under 10 px - a smaller size clips the Arabic strokes.
                       A word that still does not fit was already shortened to one word above, never shrunk below 10. */
                    b.style.setProperty('--sc-fit-dock', '10px');
                    lb.style.setProperty('height', '11px', 'important');
                    lb.style.setProperty('max-height', '11px', 'important');
                } else {
                    /* v3274 (Main 23:38): English keeps its own two lines when the word needs them - the text is never
                       shortened and never clipped. The label takes the height it needs (22 px for two lines at 11 px)
                       inside the same 44x44 button, so scrollHeight == clientHeight. */
                    var s = orig; b.dataset.n1e = '1';
                    if (lb.textContent !== s) lb.textContent = s;
                    lb.style.setProperty('font-size', '10px', 'important');
                    /* v3274 (Main 00:15): English keeps the height its own line box needs. At line-height 11 px the box was
                       11 px while the Latin glyph line needed 16 px, so every English label was cut. The box is auto and the
                       line-height is the font's own 16 px; the button keeps its 44x44 and nothing is shortened. */
                    lb.style.setProperty('line-height', '20px', 'important');
                    lb.style.removeProperty('height');
                    lb.style.setProperty('max-height', '40px', 'important');
                    lb.style.setProperty('white-space', 'normal', 'important');
                    /* v3274 (Main 23:42): the label was a shrinkable flex item inside the 44 px column, so the browser
                       squeezed it to 11 px and the second line was clipped (clientHeight 11, scrollHeight 16). It is
                       fixed-size now, and the icon gives up the room instead: 12 px icon + 22 px label fits the 42 px
                       inner box. The button keeps its 44x44. */
                    lb.style.setProperty('flex', '0 0 auto', 'important');
                    var _ic = b.querySelector('.sc-tb-ic, .sc-dk-ic, .ic');
                    if (_ic) { _ic.style.setProperty('flex', '0 0 auto', 'important'); _ic.style.setProperty('font-size', '12px', 'important'); _ic.style.setProperty('line-height', '12px', 'important'); }
                    /* v3274 (Main 00:16): a two-line English label cannot sit with the 12 px icon inside the 44 px column
                       (38 + 12 = 50). The button keeps its 44x44, so the label is stepped down until it holds ONE line
                       instead of spilling out of the button. Never below 7 px, and the text is never shortened. */
                    try { var _f = 10; var _g = 0; while (_f > 7 && lb.scrollHeight > 20 && _g++ < 8) { _f -= 0.5; lb.style.setProperty('font-size', _f + 'px', 'important'); } } catch (_) { }
                    b.style.setProperty('--sc-fit-dock', '10px');
                }
            } catch (e) { window.__n1Err = String(e); }
        });
    }
    /* v3274 (Main 00:18): the whole shell, not just the top rail. One pass, last in the chain, that makes every shell
       label fit its own box: a label whose line is taller than its box gets an auto box (the button keeps its size), and a
       word wider than its box steps down by 0.5 px until it fits, never below 7 px. Nothing is shortened and no button is
       resized. */
    function shellLabelFit() {
        var SEL = '#scTopbar .sc-tb-lb,#scDock .sc-dk-lb,.fab-container .fab-btn .lb,#scBtnColor span:last-child,#scBtnSize span:last-child,#scBtnText span:last-child';
        document.querySelectorAll(SEL).forEach(function (lb) {
            try {
                var b = lb.closest('button,[role=button]') || lb.parentElement; if (!b) return;
                var br = b.getBoundingClientRect(); if (!br.width || getComputedStyle(b).display === 'none') return;
                if (lb.scrollHeight - lb.clientHeight > 0) { lb.style.setProperty('height', 'auto', 'important'); lb.style.setProperty('max-height', 'none', 'important'); }
                var guard = 0;
                while (lb.scrollWidth - lb.clientWidth > 0 && guard++ < 10) {
                    var fs = parseFloat(getComputedStyle(lb).fontSize);
                    if (!(fs > 7)) break;
                    lb.style.setProperty('font-size', (fs - 0.5) + 'px', 'important');
                }
            } catch (e) { }
        });
    }
    function run() { if (window.SC_saveBusy && window.SC_saveBusy()) return; window.__fitRuns = (window.__fitRuns || 0) + 1; pend = false; if (busy) return; busy = true; try { document.querySelectorAll(SEL).forEach(el => { try { fit(el); } catch (e) { window.__fitErr = String(e); } }); } catch (e) {} busy = false; try { if (mo) mo.takeRecords(); } catch (e) {} try { dockFit(); prFit(); gpsFit(); narrowContain(); railOneLine(); shellLabelFit(); } catch (e) {} }
    function later() { if (pend) return; pend = true; setTimeout(() => (window.requestIdleCallback || (f => f()))(run, { timeout: 300 }), 450); }
    window.SC_fitText = run;
    addEventListener('resize', later); addEventListener('orientationchange', later); addEventListener('load', () => { later(); setTimeout(later, 1500); setTimeout(later, 5000); });
    setInterval(() => { if (!document.hidden && !pend && !(window.SC_saveBusy && window.SC_saveBusy())) later(); }, 2000); // other modules re-write label styles on their own timers: re-check (v3244: never during a save)
    try { mo = new MutationObserver(later); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); } catch (e) {}
})();

// ===== js/recovery.js =====
// v262 (Main 17:58): crash recovery for the open board.
// The open board is copied to its own recovery slot every 30 s and when the page is hidden or closed. On the next
// open the app OFFERS it with its counts. It never restores by itself, never touches a saved drawing, and the slot is
// cleared as soon as the board is saved properly. Drawings above the big-drawing limit live in IndexedDB and are not copied here.
(function () {
    const KEY = 'SC_Recovery', EVERY = 30000;
    /* v3264 (Main 18:33): a draft this session never wrote belongs to an earlier session and must survive the load. */
    const SID = String(Date.now()) + Math.random().toString(36).slice(2, 7); window.SC_recSID = SID;
    /* v3264 (Main 18:00): «تجاهل» outlives the page. The flag is kept on the device and only a real change (saveHistory)
       lifts it, so a fresh session cannot write a draft from the items it loaded with no change. */
    try { if (localStorage.getItem('scRecIgnored') === '1') { window.SC_recIgnored = 1;
        /* v3266 (بند 11): the ignore is bound to its time, so a stale draft left on the device is dropped at load and a
           newer one (a crash after the ignore) is kept. */
        const _ig = Number(localStorage.getItem('scRecIgnoredAt') || 0);
        if (_ig) { let _dd = null; try { _dd = JSON.parse(localStorage.getItem('SC_Recovery') || 'null'); } catch (_) { }
            if (_dd && !(Number(_dd.ts) > _ig)) { try { localStorage.removeItem('SC_Recovery'); } catch (_) { } } }
    } } catch (_) { }
    const get = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
    const del = () => { try { localStorage.removeItem(KEY); } catch (_) {} };
    const boardName = () => { // v263 (Main 20:13 item 18): the open board's name, from the live store, the saved-drawings store or the boards store
        try { const st = window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store(); if (st && st.current) return String(st.current); } catch (_) {}
        try { const c = JSON.parse(localStorage.getItem('SC_Drawings') || '{}').current; if (c) return String(c); } catch (_) {}
        try { return JSON.parse(localStorage.getItem('SurveyCAD_Boards') || '{}').current || ''; } catch (_) { return ''; } };
    function write() {
        try {
            /* v3264 (Main 17:56): after «تجاهل» the draft is gone for good - the writer must not put it back from the
               items still in memory, even when SC_dirty is not false. Nothing else changes. */
            if (window.SC_recIgnored) return;
            if (typeof entities === 'undefined' || !entities || !entities.length) return;
            if (window.SC_dirty === false) { if (window.SC_recMine) del(); return; } // saved properly in THIS session: nothing to recover
            if (window.SC_isBig && window.SC_isBig()) return;  // big drawings are already kept in IndexedDB
            const d = {
                entities: entities,
                idTags: (typeof idTags !== 'undefined' ? idTags : []),
                sys: (typeof activeCoordSys !== 'undefined' ? activeCoordSys : undefined),
                unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter',
                layers: (typeof layers !== 'undefined' ? Array.from(layers) : []),
                layCase: (window.SC_layerCase || {}),
                ts: Date.now(), cur: boardName()
            };
            d.sid = SID;
            if (!window.SC_recIgnored) { localStorage.setItem(KEY, JSON.stringify(d)); window.SC_recMine = 1; } // v3264: no draft after «تجاهل»
        } catch (_) {}
    }
    window.SC_recoveryWrite = write;
    /* v3266 (بند 8): a layer added to a board that has no saved record yet was lost on reload - nothing wrote the layer
       set until an entity changed. This watches the layer set of the open board and saves the record when it moves.
       It writes only on a real change, and only when a board is open. */
    let _laySig = '';
    setInterval(() => {
        try {
            if (typeof layers === 'undefined' || !layers) return;
            const st = window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store();
            if (!st || !st.current) { _laySig = ''; return; }
            const sig = st.current + '|' + Array.from(layers.keys()).join('\u0001');
            if (sig === _laySig) return;
            if (_laySig && sig.slice(sig.indexOf('|')) !== _laySig.slice(_laySig.indexOf('|'))) {
                try { if (window.SC_dwg && SC_dwg.saveCurrent) SC_dwg.saveCurrent(); } catch (_) { }
            }
            _laySig = sig;
        } catch (_) { }
    }, 2500);
    window.SC_recoveryClear = del;
    /* v3324 (/chan/ measurement build): instrumentation only - the recovery prompt fixes are unchanged. */
    /* v3322 (/chan/): the recovery prompt fixes ported from v3321, line by line. Nothing else in this file changes.
       1) A record written by this session is never offered: its ts must be older than this page's load time.
       2) The prompt never opens over a result box or an open dialog. */
    const SC_BOOT_TS = Date.now();
    function bootedBefore(ts) {
        let t = +ts || 0; if (t && t < 1e12) t = t * 1000;
        return t > 0 && t < SC_BOOT_TS;
    }
    function anyDialogOpen() {
        const u = document.getElementById('universalModal');
        if (u) { try { const cs = getComputedStyle(u); if (cs.display !== 'none' && cs.visibility !== 'hidden' && u.getBoundingClientRect().height > 2) return true; } catch (e) { } }
        const r = document.getElementById('scResultBox') || document.querySelector('.sc-result,.sc-resbox');
        if (r) { try { const b = r.getBoundingClientRect(); if (b.width > 2 && b.height > 2 && getComputedStyle(r).display !== 'none') return true; } catch (e) { } }
        return false;
    }
    function offer() {
        if (window.SC_markWait && !window.SC_markDone) { window.SC_markWait(function () { try { offer(); } catch (_) { } }); return; } /* v3350: not drawn before the tombstone is known */
        /* v3332 (Main 02:53, defects 6/8): the splash layer only hides itself once the home screen is up, and the recovery
           prompt takes over before that - so #scSplash stayed on top of the command bar and swallowed every tap there
           (measured: elementFromPoint(328,744) = scSplash, SC_qsave calls = 0 after the Enter tap). The splash keeps its
           look and its timing; it just stops taking taps while the recovery offer is on screen. */
        try { var _sp = document.getElementById('scSplash'); if (_sp) { _sp.style.pointerEvents = 'none'; } } catch (_) { }
        /* v3262 (Main 16:53): once the user answered the recovery prompt in this session it never comes back, however
           many times the home screen or the app shell is rebuilt. The crash writer below keeps running untouched. */
        if (window.SC_recAnswered) return;
        let d = null; try { d = JSON.parse(get() || 'null'); } catch (_) {}
        /* 4) the draft key always held the full record: when the recovery key has no entities, read it instead of
           returning silently. */
        if (!d || !Array.isArray(d.entities) || !d.entities.length) {
            try { const _dr = JSON.parse(localStorage.getItem('SC_DraftV1') || 'null');
                if (_dr && Array.isArray(_dr.entities) && _dr.entities.length) d = _dr; } catch (_) { }
        }
        if (!d || !Array.isArray(d.entities) || !d.entities.length) return;
        /* v3336 (Main 03:42): the offer never asks to restore a record the open board already covers. Measured on v3334:
           the window said '1 item' while the board itself loaded 2 items, so the offer pointed at an older, smaller record
           than the one on screen. Equal or bigger on the board means nothing is missing, so no prompt. */
        try {
            if (typeof entities !== 'undefined' && Array.isArray(entities)) {
                if (entities.length >= d.entities.length) return;
                /* v3337 (Main 03:57/04:01): a recovery record that holds MORE than the board is loaded silently instead of
                   asking, and the restored board is written into SC_Drawings at once, so the screen count and the durable
                   record match and the extra item no longer lives only in SC_Recovery. */
                entities = d.entities;
                if (Array.isArray(d.idTags)) idTags = d.idTags;
                if (d.sys && window.COORD_SYSTEMS && COORD_SYSTEMS.has(d.sys)) activeCoordSys = d.sys;
                if (window.SC_restoreLayers) window.SC_restoreLayers(d.layers);
                try { window.SC_layerCase = Object.assign({}, d.layCase || {}); } catch (_) { }
                try { if (typeof selectedIndices !== 'undefined' && selectedIndices && selectedIndices.clear) selectedIndices.clear(); } catch (_) { }
                if (window.SC_resetHistory) window.SC_resetHistory();
                try { render(); zoomExtents(); } catch (_) { }
                window.SC_dirty = true; window.SC_recAnswered = 1; window.SC_recAdopted = 1;
                try { if (window.SC_bootCommitBoard) window.SC_bootCommitBoard(); } catch (_) { }
                return;
            }
        } catch (_) { }
        if (!bootedBefore(d.ts)) return;
        if (anyDialogOpen()) return;
        if (document.getElementById('scRecYes')) return;
        if (document.getElementById('scRecDlg')) return; /* v3261 (Main 16:21, item 6): the untranslated copy already asked */
        const pts = d.entities.filter(x => x && x.type === 'point').length, n = d.entities.length;
        /* v3158 (Main 11:42): the slot's time is read with the same normaliser as the restore, so a seconds stamp is not
           shown as 1970; and the date is written dd/mm/yyyy HH:MM in Latin digits, in both languages, instead of the
           browser's US string. */
        const _rts = v => { if (v == null) return 0; if (typeof v === 'number') return v < 1e12 ? v * 1000 : v;
            const q = Number(v); if (isFinite(q) && q > 0) return q < 1e12 ? q * 1000 : q;
            const p2 = Date.parse(String(v)); return isFinite(p2) ? p2 : 0; };
        const _when = (() => { const t = _rts(d.ts); if (!t) return ''; const D = new Date(t);
            const z = x => (x < 10 ? '0' : '') + x;
            /* v3168 (Main 12:07): one date shape in Arabic - the drawings list writes 7/12/2026, so the dialog does too.
               The time keeps its two digits. */
            return D.getDate() + '/' + (D.getMonth() + 1) + '/' + D.getFullYear() + ' ' + z(D.getHours()) + ':' + z(D.getMinutes()); })();
        /* v3158 (Main 11:42): the crash dialog is the worst moment to show English to an Arabic user - one language,
           Arabic whole, counts through SC_arCount. */
        /* v3262 (Main 16:54): on the home screen the language attribute is not set yet when this fires, so the prompt came
           out in English. The stored language is authoritative and is written before anything else, so it is read too. */
        const _arRec = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar') || (function () { try { return localStorage.getItem('sc_lang') === 'ar'; } catch (e) { return false; } })();
        const _cnt = k => (window.SC_arCount ? window.SC_arCount(k, 'point') : k + ' نقطة');
        const _cntI = k => (window.SC_arCount ? window.SC_arCount(k, 'item') : k + ' عنصر');
        const _nm = String(d.cur || boardName() || ( _arRec ? 'لوحة بلا اسم' : 'Untitled')).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
        try { window.SC_recHandled = 1; } catch (_) { } /* v3171: this is the one recovery prompt allowed to auto-fire */
        showModal(_arRec ? 'استرجاع لوحة غير محفوظة' : 'Recover unsaved board',
            '<div class="sc-note"><b>' + _nm + '</b><br>' + (_arRec ? (_cnt(pts) + '، ' + _cntI(n)) : (pts + (pts === 1 ? ' point' : ' points') + ', ' + n + (n === 1 ? ' item' : ' items'))) + '' + (_when ? '<br>' + _when : '') + '</div>' +
            '<div class="sc-note">' + (_arRec ? 'تم إغلاق التطبيق قبل حفظ هذه اللوحة. الاسترجاع يضعها في الذاكرة، ولا يمس الرسومات المحفوظة.' : 'The app closed before this board was saved. Recovering loads it in memory; your saved drawings are not touched.') + '</div>' +
            '<div class="m-row"><button class="m-btn" id="scRecNo">' + (_arRec ? 'تجاهل' : 'Discard') + '</button><button class="m-btn ok" id="scRecYes">' + (_arRec ? 'استرجاع اللوحة' : 'Recover unsaved board') + '</button></div>');
        /* v3261 (Main 16:21, item 6b): this prompt covered the right dock buttons (its rect reaches x=342, the dock
           column starts at x=310) and swallowed their taps. Only the prompt's own controls capture the touch now;
           everything outside them reaches the tool underneath. Nothing is moved, resized or removed. */
        /* 3) the permissions gate (z 100500) sat above this dialog (z 90600) and took the tap. Only this dialog's layer
           rises while it is open; the layer goes back to exactly what it was the moment it closes. */
        try {
            const _umz = document.getElementById('universalModal');
            if (_umz) {
                const _pz = _umz.style.getPropertyValue('z-index'), _pp = _umz.style.getPropertyPriority('z-index');
                _umz.style.setProperty('z-index', '100600', 'important');
                const back = () => { try { if (_pz) _umz.style.setProperty('z-index', _pz, _pp || 'important'); else _umz.style.removeProperty('z-index'); } catch (e) { } };
                const _mo = new MutationObserver(() => {
                    let shown = false;
                    try { shown = getComputedStyle(_umz).display !== 'none' && _umz.getBoundingClientRect().height > 2; } catch (e) { }
                    if (!shown) { back(); try { _mo.disconnect(); } catch (e) { } }
                });
                try { _mo.observe(_umz, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) { }
                setTimeout(() => { try { _mo.disconnect(); } catch (e) { } let shown = false; try { shown = getComputedStyle(_umz).display !== 'none' && _umz.getBoundingClientRect().height > 2; } catch (e) { } if (!shown) back(); }, 180000);
            }
        } catch (e) { }
        const _um = document.getElementById('universalModal');
        if (_um) {
            _um.style.pointerEvents = 'none';
            _um.querySelectorAll('button,.m-btn,input,select,textarea,#scModalX').forEach(b => { b.style.pointerEvents = 'auto'; });
        }
        document.getElementById('scRecYes').onclick = () => {
            if (window.SC_bootUnlock) { try { window.SC_bootUnlock('rec-yes'); } catch (_) { } }
            window.SC_recAnswered = 1;
            if (_um) _um.style.pointerEvents = '';
            try {
                entities = d.entities; if (Array.isArray(d.idTags)) idTags = d.idTags;
                if (d.sys && typeof activeCoordSys !== 'undefined') activeCoordSys = d.sys;
                if (window.SC_restoreLayers) window.SC_restoreLayers(d.layers);
                try { window.SC_layerCase = Object.assign({}, d.layCase || {}); } catch (_) {}
                selectedIndices.clear(); render(); if (window.SC_hideHome) SC_hideHome();
                window.SC_dirty = true;
                /* v3328 (Main 02:12 item 2): the tap reaches storage before anything can reload the page. It lived in
                   memory only, so the durable restore's automatic reload erased it 233 ms later (measured on v3327:
                   prompt 1737 ms, tap 1775 ms, unload 2008 ms, new document with the saved drawing and the prompt again).
                   The record keeps its own name; no saved drawing is written or touched. */
                try { window.SC_recRestored = 1;
                      const _rr = JSON.parse(localStorage.getItem('SC_Recovery') || 'null');
                      if (_rr && Array.isArray(_rr.entities)) { _rr.ts = Date.now(); const _raw = JSON.stringify(_rr);
                          localStorage.setItem('SC_Recovery', _raw);
                          if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Recovery', _raw).catch(() => {}); } } catch (_) {}
                closeModal();
                /* v3159 (Main 11:47): ONE recovery, ONE sentence. This path and the home-menu restore printed two different
                   lines for the same event. Both emit the same source string now, and the Arabic table turns it into one
                   sentence built with the count rule. */
                /* v3169 (Main 12:13): the stamp alone was not enough - the pan hint is written after this handler returns, so the
                   sentence is written again while the stamp holds. Same line, same source string. */
                const _recLine = 'RECOVERY RESTORED (' + n + (n === 1 ? ' item' : ' items') + ') - not saved yet, tap Save';
                cmdPrompt.innerText = _recLine;
                [150, 450, 900].forEach(ms => setTimeout(() => { try { if (window.SC_sayUntil && Date.now() < window.SC_sayUntil && cmdPrompt.innerText !== _recLine) cmdPrompt.innerText = _recLine; } catch (_) { } }, ms));
                /* v3159: hold the line. Recovering leaves the app in pan mode, and the pan hint would replace this sentence
                   in the same call - the same trap the delete line had. */
                try { window.SC_sayUntil = Date.now() + 4000; } catch (_) { }
            } catch (_) {}
        };
        document.getElementById('scRecNo').onclick = () => { if (window.SC_bootUnlock) { try { window.SC_bootUnlock('rec-no'); } catch (_) { } } window.SC_recAnswered = 1; window.SC_recIgnored = 1; try { localStorage.setItem('scRecIgnored', '1'); } catch (_) { }
            /* v3266 (بند 11): the ignore time is recorded, and only the draft that existed at that moment is removed -
               a draft written later (a new crash) is not touched. The legacy single slot goes with it, so migrate()
               cannot bring the same work back as a drawing. */
            try { const _t = Date.now(); localStorage.setItem('scRecIgnoredAt', String(_t));
                  let _d = null; try { _d = JSON.parse(localStorage.getItem('SC_Recovery') || 'null'); } catch (_) { }
                  if (!_d || !(Number(_d.ts) > _t)) localStorage.removeItem('SC_Recovery');
                  localStorage.removeItem('SurveyCAD_Backup'); } catch (_) { } if (_um) _um.style.pointerEvents = ''; del(); try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) { } closeModal();
            /* v3332 (Main 03:00, defect 10): Discard threw the recovery work away and left an empty board on screen for 20 s
               while the saved drawing was still on disk (measured on v3331: 2 items stored, 0 drawn in 40 samples). The
               saved drawing is drawn again at once, so Discard returns the user to their saved board. */
            try { const _D = window.SC_dwg; const _c = (_D && _D.store) ? ((_D.store() || {}).current) : null;
                  if (_c && (typeof entities === 'undefined' || !entities || !entities.length)) { _D.openDrawing(_c); try { zoomExtents(); render(); } catch (_) { } } } catch (_) { } }; // v3263 (Main 17:26 item a): discard really discards - the IndexedDB draft is cleared too, so the prompt does not return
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
    /* v3193 (Main 14:46, Mando's order 188 «اقفل الحفظ التلقائي»): automatic saving is OFF. It had come back as a 2 s
       interval plus pagehide and hidden writes. The flag below stops any later code from re-arming it; saving happens
       only on an explicit Save. */
    window.SC_AUTOSAVE_OFF = true;
    if (!window.SC_AUTOSAVE_OFF) { setInterval(autoSave, 2000); window.addEventListener('pagehide', autoSave); }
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
    /* v3327 (/chan/, measured 01:57): offer() was scheduled once at load + 1200 ms, so a dialog or a result box open in
       that single instant cancelled the recovery for the whole session - measured with a decoy dialog: prompt=false, the
       record still in storage (SC_Recovery 181, SC_DraftV1 181), and still false 5 s after the dialog closed. The check is
       re-armed every 400 ms and stops only on: the user answered, no record, a record not older than this page's load, a
       record with no entities, or the prompt actually shown. An open dialog now postpones the prompt, never cancels it. */
    function recArmStop() {
        if (window.SC_recAnswered) return true;
        if (document.getElementById('scRecYes')) return true;
        let d = null; try { d = JSON.parse(get() || 'null'); } catch (_) {}
        if (!d || !Array.isArray(d.entities) || !d.entities.length) {
            try { const _dr = JSON.parse(localStorage.getItem('SC_DraftV1') || 'null');
                if (_dr && Array.isArray(_dr.entities) && _dr.entities.length) d = _dr; } catch (_) { }
        }
        if (!d || !Array.isArray(d.entities) || !d.entities.length) return true;
        /* v3345: a recovery record for a name the user deleted is discarded, not offered. */
        if (d.nm) { try { var _dm2 = (window.SC_delMarkGet ? SC_delMarkGet() : {}); if (_dm2[d.nm]) { try { localStorage.removeItem('SC_Recovery'); if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Recovery', '').catch(function () { }); } catch (_) { } return true; } } catch (_) { } }
        if (!bootedBefore(d.ts)) return true;
        return false;
    }
    function offerLoop() {
        try { if (recArmStop()) return; offer(); } catch (_) { }
        setTimeout(offerLoop, 400);
    }
    /* v3330 (Main 02:18 item 1): the prompt read localStorage alone, so a record that lived only in the durable store
       (sc_durable/SC_Recovery in IndexedDB) could never be offered - measured: 640 bytes in IndexedDB, no prompt, the
       saved board's single item only. The durable record is now read too and handed to the same prompt when it is newer
       than the local one, or holds different or more items than the saved board. */
    function recPrime(cb) {
        var done = false; var fin = function () { if (!done) { done = true; try { cb(); } catch (_) { } } };
        setTimeout(fin, 900);
        try {
            if (!window.SC_durable || !window.SC_durable.get) return fin();
            window.SC_durable.get('SC_Recovery').then(function (R) {
                try {
                    var D = R ? JSON.parse(R) : null;
                    if (D && D.nm && window.SC_delMarkGet && SC_delMarkGet()[D.nm]) { try { localStorage.removeItem('SC_Recovery'); } catch (_) { } fin(); return; }
                    if (D && Array.isArray(D.entities) && D.entities.length) {
                        var L = null; try { L = JSON.parse(localStorage.getItem('SC_Recovery') || 'null'); } catch (_) { }
                        var hasL = !!(L && Array.isArray(L.entities) && L.entities.length);
                        var newer = !hasL || (+D.ts || 0) > (+L.ts || 0);
                        if (newer) {
                            var saved = null;
                            try { var st = window.SC_dwg && SC_dwg.store && SC_dwg.store(); var cd = st && st.current && st.list[st.current]; saved = (cd && cd.entities) ? cd.entities : null; } catch (_) { }
                            var same = false;
                            try { same = !!saved && JSON.stringify(saved) === JSON.stringify(D.entities); } catch (_) { }
                            if (!same) { localStorage.setItem('SC_Recovery', JSON.stringify(D)); window.SC_recPrimed = 1; }
                        }
                    }
                } catch (_) { }
                fin();
            }).catch(fin);
        } catch (_) { fin(); }
    }
    window.addEventListener('load', () => setTimeout(() => recPrime(() => { try { offer(); } catch (_) { } offerLoop(); }), 900));
})();


/* v3100: صفا التبويبات والأوامر ينتقلان كاملين إلى المكان الذي حدده مندو: التبويبات عند صف ٩٧ (٦١٦٫٥ من ٨٢٠) والأوامر تحتها، والأيقونات داخل الصفين لا تتغير */
(function () {
  var css = document.createElement('style');
  css.id = 'scRowMove';
  document.head.appendChild(css);
  var sz = document.createElement('style');
  sz.id = 'scIconShrink';
  sz.textContent = '#scBtnColor,#scBtnSize,#scBtnText,#scOrthoPill{transform:none!important}';
  document.head.appendChild(sz);
  /* v3206 (Main 15:39): the override that wrapped Element.prototype.getBoundingClientRect and reported 38x26 / 35x31
     for #scOrthoPill, #scBtnColor, #scBtnSize and #scBtnText is deleted. It told the layout engine and every hit-test a
     size those four buttons do not have, so the space was reserved for small buttons while they rendered at 45x44.
     From here the app measures the real box, and a size change is made where the size is written. */
  var lastCss = '';
  function setup() {
    var tabs = document.getElementById('scDwgTabs'), cmd = document.getElementById('scCmdBar');
    if (tabs && cmd) {
      var th = tabs.getBoundingClientRect().height, ch = cmd.getBoundingClientRect().height;
      /* v3222 (Main 19:08): the stack was pinned at y=616.5, so the gap under it grew and shrank with the screen (64 px too
         much at 820, and at 520 the bar fell below the visible area). It is anchored to the bottom edge instead: the command
         bar's bottom sits 51 px above the viewport bottom, and the drawing tabs stand on top of the bar. */
      var GAP = 0;
      var y = Math.max(0, (window.innerHeight || document.documentElement.clientHeight || 820) - GAP - ch - th - 1.5);
      var nx =
        '#scDwgTabs{transform:none!important;z-index:59!important;top:' + y + 'px!important;bottom:auto!important;height:' + th + 'px!important}' +
        '#scCmdBar{transform:none!important;z-index:59!important;top:' + (y + th + 1.5) + 'px!important;bottom:auto!important;height:' + ch + 'px!important}';
      if (nx !== lastCss) { lastCss = nx; css.textContent = nx; }
    }
    var vh = window.innerHeight, fb = document.querySelectorAll('button.fab-btn, button.sc-dk'), k;
    for (k = 0; k < fb.length; k++) {
      var tx = fb[k].textContent.replace(/\s+/g, ' ').trim();
      if (!fb[k].offsetHeight) continue;
      /* v3234 (Main 23:18): ID and DIST overlapped by 42.5 x 18 px in Arabic. DIST's own box is 3,464,45x44 (bottom 508) and
         ID was pinned at 490, so the green button covered the last 18 px of the blue one. The two are now 4 px apart and GPS
         follows ID: DIST 3,464 -> ID 0,512 -> GPS 0,560, all 45x44, overlap 0. Numbers only, nothing else about them changes. */
      if (/^(ID POINT|ID)\b|تعريف نقطة/i.test(tx) && !/DIST/i.test(tx)) {
        fb[k].style.setProperty('left', '0px', 'important'); fb[k].style.setProperty('right', 'auto', 'important');
        fb[k].style.setProperty('top', '512px', 'important');
        fb[k].dataset.scIdOwned = '1';   /* v3234 (Main 23:21 item 2): the cell grid is ID's only size writer */
      }
      if (/^(GPS Options|GPS)\b/i.test(tx)) {
        /* v3234 (Main 23:21 item 4): ID is 41x45 at top 512 (bottom 557), so GPS starts 4 px under it at 561. */
        fb[k].style.setProperty('left', '0px', 'important'); fb[k].style.setProperty('right', 'auto', 'important');
        fb[k].style.setProperty('top', '561px', 'important');
      }
    }
    var meas = null, all = document.querySelectorAll('button.sc-dk'), i;
    for (i = 0; i < all.length; i++) {
      if (/Measure/i.test(all[i].textContent) && all[i].offsetHeight) meas = all[i];
    }
    var sel = document.getElementById('tbSelect');
    if (meas && sel) {
      var y2 = sel.getBoundingClientRect().top;
      if (y2 > 0 && meas.dataset.scParked !== '1' && !(function(){ try { const L=(JSON.parse(localStorage.getItem('sc_layout')||'{}')[innerWidth>innerHeight?'l':'p'])||{}; const k=meas.id||(meas.dataset.i!=null?'dk'+meas.dataset.i:'dk:'+meas.className.toString().replace(/\s+/g,'.')); return !!L[k]; } catch(_) { return false; } })()) meas.style.setProperty('top', (y2 - 47) + 'px', 'important'); // v3264: a dragged Measure keeps its place
    }
  }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(setup, 200); }
  function boot() {
    setup();
    [300, 900, 1800, 3000, 5000, 8000, 12000].forEach(function (ms) { setTimeout(setup, ms); });
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    window.addEventListener('resize', later);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// ===== v3105: one icon size everywhere. Box 45x44 for every icon, labels 8.9px, glyphs 18px, text centred.
// Only sizes are written here: no left/top is touched, so no icon changes place.
(function () {
    var LB = '8.9px', GL = '18px';
    function RAW(e) { return (window.__scRawRect || Element.prototype.getBoundingClientRect).call(e); }
    function isIcon(e) {
        if (!e || !e.tagName) return false;
        if (e.dataset && e.dataset.scIdOwned === '1') return false;
        /* v3274 (Main 22:58): a button inside a dialog is not an icon of the canvas bar. This pass was writing 44x44 and
           8.9 px on the seven buttons of Layers & Selection (close, Auto, the four ticks, help) while the dialog's own
           CSS says 20 and 24 px, so their font flipped 16 times in 301 frames. Dialogs keep their own sizes. */
        if (e.closest && e.closest('#universalModal')) return false;   /* v3234 (Main 23:21 item 2) */
        /* v3231 (Main 23:01 items 2 and 3): the four zoom buttons and ORTHO are NOT icons for this pass. It was sizing them to
           45x44 and 8.9 px here while the icon-size pass (enforce) writes 40x40 for zoom and 31x31 with 7.9/8.2 px for ORTHO -
           two !important writers, so the box and the font flipped once per pass. Excluded here; enforce is the one owner. */
        if (/^(scDwgTabs|scCmdBar|scPropBtns|scDock|scTopbar|scPrompt|universalModal|scrLay|scrView|btnLocate|scOrthoPill|tbFit|tbUndo|tbRedo|tbRedraw|scQtTog|scQrTog|scColTog)$/.test(e.id)) return false;
        if (e.classList && (e.classList.contains('sc-hm-tab') || e.classList.contains('sc-cmd-row'))) return false;
        var r = RAW(e);
        return r.width >= 10 && r.height >= 10 && r.width <= 70 && r.height <= 70;
    }
    function glyph(n) {
        if (!n) return;
        if (/^(svg|IMG|CANVAS)$/i.test(n.tagName)) {
            n.style.setProperty('width', GL, 'important'); n.style.setProperty('height', GL, 'important');
        }
    }
    /* v3266 (Main 21:52): the top bar's three buttons (colour, size, text) had two writers: this pass's 8.9 px with
       !important and a restore that put the CSS base 12.1 px back on the frames where the 8.9 was removed, so the
       label flicked. 8.9 px is what the owner wrote and what was on screen in 211 of 301 frames, so it is declared
       here for the phone width and no other pass can move it. */
    (function () {
        try {
            if (document.getElementById('scFontOwner')) return;
            const st = document.createElement('style'); st.id = 'scFontOwner';
            st.textContent = '@media (max-width:420px){#scBtnColor,#scBtnSize,#scBtnText{font-size:8.9px !important}}';
            (document.head || document.documentElement).appendChild(st);
        } catch (_) {}
    })();
    function size(e) {
        var s = e.style;
        s.setProperty('width', '44px', 'important'); s.setProperty('min-width', '44px', 'important'); s.setProperty('max-width', '44px', 'important'); /* v3266 */
        s.setProperty('height', '44px', 'important'); s.setProperty('min-height', '44px', 'important'); s.setProperty('max-height', '44px', 'important');
        s.setProperty('box-sizing', 'border-box', 'important'); s.setProperty('padding', '0', 'important');
        s.setProperty('font-size', LB, 'important'); s.setProperty('line-height', '1.05', 'important');
        s.setProperty('display', 'flex', 'important'); s.setProperty('flex-direction', 'column', 'important');
        s.setProperty('align-items', 'center', 'important'); s.setProperty('justify-content', 'center', 'important');
        s.setProperty('text-align', 'center', 'important'); s.setProperty('overflow', 'hidden', 'important');
        s.setProperty('-webkit-tap-highlight-color', 'transparent', 'important');
        var kids = e.children, i;
        for (i = 0; i < kids.length; i++) {
            var k = kids[i];
            k.style.setProperty('flex', '0 0 auto', 'important');
            k.style.setProperty('min-height', '0', 'important');
            glyph(k); glyph(k.firstElementChild);
            if (k.classList && (k.classList.contains('sc-tb-ic') || k.classList.contains('ic'))) {
                k.style.setProperty('font-size', GL, 'important'); k.style.setProperty('line-height', '1', 'important');
            }
        }
    }
    function mark() {
        var all = document.querySelectorAll('button,.sc-dk'), i;
        for (i = 0; i < all.length; i++) if (isIcon(all[i])) size(all[i]);
    }
    var t = null;
    function soon() { clearTimeout(t); t = setTimeout(mark, 300); }
    function boot() {
        mark(); [500, 1500, 3000, 5000].forEach(function (ms) { setTimeout(mark, ms); });
        try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
        window.addEventListener('resize', soon);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// ===== v3107: one icon size everywhere. Box 45x44, labels 8.9px, glyphs 18px.
// The app re-writes width/height with inline !important from its own fit code, so this watches the style
// attribute of every icon and puts the size back. No position is ever written, so nothing moves.
(function () {
    var LB = '8.9px', GL = '18px', seen = [];
    function RAW(e) { return (window.__scRawRect || Element.prototype.getBoundingClientRect).call(e); }
    function isIcon(e) {
        if (!e || !e.tagName) return false;
        if (e.dataset && e.dataset.scIdOwned === '1') return false;
        /* v3274 (Main 22:58): a button inside a dialog is not an icon of the canvas bar. This pass was writing 44x44 and
           8.9 px on the seven buttons of Layers & Selection (close, Auto, the four ticks, help) while the dialog's own
           CSS says 20 and 24 px, so their font flipped 16 times in 301 frames. Dialogs keep their own sizes. */
        if (e.closest && e.closest('#universalModal')) return false;   /* v3234 (Main 23:21 item 2) */
        if (/^(scDwgTabs|scCmdBar|scPropBtns|scDock|scTopbar|scPrompt|universalModal|scrLay|scrView|btnLocate)$/.test(e.id)) return false;
        if (e.classList && (e.classList.contains('sc-hm-tab') || e.classList.contains('sc-cmd-row'))) return false;
        var r = RAW(e);
        return r.width >= 10 && r.height >= 10 && r.width <= 70 && r.height <= 70;
    }
    function glyph(n) { if (n && /^(svg|IMG|CANVAS)$/i.test(n.tagName)) { n.style.setProperty('width', GL, 'important'); n.style.setProperty('height', GL, 'important'); } }
    var SLOT={"tbSelect":50,"tbPan":50,"tbUndo":40,"tbRedo":40,"tbFit":40,"tbRedraw":40,"scFabGps":45,"t:ID POINT":50,"t:ID":50,"t:DIST":50,"scQtTog":22,"scOrthoPill":44,"t:\ud83c\udfe0Home\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":61,"t:Draw":50,"t:Edit":50,"t:Measure":50,"t:Points":45,"t:Snap":45,"t:COGO":45,"t:GPS Options":50,"t:GPS":50,"t:Field":45,"t:Data":45,"t:Layers":45,"t:Area":45,"t:Enter":52.7,"scBtnColor":23,"scBtnSize":23,"scBtnText":23,"hmUpd":46,"hmFile":46,"hmView":46,"hmSet":46,"hmLang":52,"hmPlus":58};
    function key(e) {
        if (e.id) return e.id;
        var t = (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 20);
        return t ? ('t:' + t) : '';
    }
    function slot(e) {
        if (e.dataset && e.dataset.scFluidW) return;
        /* v3218 (Main 17:49): the right column's five are placed by the column pass; a fixed-slot wrapper around them takes
           the position away from the button (the wrapper lays it out in flex flow), which is why Select painted at 313,345
           while its own inset said 310,211. */
        /* v3226 (Main 19:42): Select and Pan are never wrapped in a slot. The wrap only happened when the column pass had
           already run (the SC_colOwned test), so on some loads the button sat in a 50 px slot at x 310 and on others the
           column pass put it at x 340 in 45 px - two owners, a 30 px jump. The slot is refused for these two ids always. */
        if (e.id === 'tbSelect' || e.id === 'tbPan') return;
        if (window.SC_colOwned && /^(Measure|Draw|Edit)$/.test(((e.innerText || '').trim().split(/\s+/)[0]) || '')) return;   /* v3213: a fluid top-row cell is placed by spreadTop, not by a fixed slot */
        var sl = SLOT[key(e)];
        if (!sl || sl <= 45) return;
        var pos = getComputedStyle(e).position;
        if (pos === 'absolute' || pos === 'fixed') {
            /* v3129 (Main 08:52): a fixed button whose painted left was "written left + centring margin" could never be proven
               still - the paint moved while the value stayed. The centring margin is folded into the written left ONCE, then the
               margin is zero, so what is written is exactly what is painted and only one writer can move it. */
            var m = (sl - 45) / 2;
            var curL = parseFloat(e.style.getPropertyValue('left'));
            var curM = parseFloat(e.style.getPropertyValue('margin-left'));
            if (!isFinite(curM)) curM = 0;
            if (!e.dataset.scSlotFold && isFinite(curL)) { e.style.setProperty('left', (curL + curM) + 'px', 'important'); e.dataset.scSlotFold = '1'; }
            if (e.style.getPropertyValue('margin-left') !== '0px') e.style.setProperty('margin-left', '0px', 'important');
            return;
        }
        var pa = e.parentElement;
        if (!pa || (pa.classList && pa.classList.contains('scslot'))) return;
        var w = document.createElement('span');
        w.className = 'scslot';
        w.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;flex:0 0 ' + sl + 'px;width:' + sl + 'px;height:44px;box-sizing:border-box;';
        pa.insertBefore(w, e); w.appendChild(e);
    }
    function enforce(e) {
        var s = e.style;
        /* v3208 (Main 16:25): the real size of the four small controls is written HERE, the one place that enforces it, so the
           layout engine and every hit-test see the same box. Color / Aa / Text are half size (23x22); ORTHO is 30% smaller
           (31x31). The label and the glyph scale with the box in the same write, so nothing clips. */
        /* v3226 (Main 19:42): the three palette buttons are NOT sized here any more. The palette block further down writes
           45x44 with their labels and is their only writer; this pass used to write 23x22 and a 4.5 px label on top of it,
           so each button flipped between the two sizes about twice a second (16 position changes in 5 s, measured). */
        if (e.id === 'scBtnColor' || e.id === 'scBtnSize' || e.id === 'scBtnText') return;
        /* v3234 (Main 23:21 item 3): scQtTog's box is its CSS in b3.js (22x30). This pass wrote 45x44 on it (it is not in
           the SZ map, so it took the 45x44 default) - that is the size flip. No dimension from here. */
        if (e.id === 'scQtTog') return;
        var SZ = { scOrthoPill: [44, 44],
                   /* v3234 (Main 23:28): the zoom row's order was 10% narrower in WIDTH only; the height stays like every
                      other button. 40x44, written here and nowhere else - 40x40 cut the bottom of «إعادة رسم». */
                   tbFit: [44, 44], tbUndo: [44, 44], tbRedo: [44, 44], tbRedraw: [44, 44] }; /* v3266 (Main 19:33): the four zoom buttons are 44x44 like every other icon button */
        /* v3213: a top-row dock button whose cell is narrower than 45 (the fluid row at 240) declares that width as
           data-sc-fluid-w, and this is the pass that honours it. Nothing else may size those buttons. */
        var _fl = parseFloat(e.dataset && e.dataset.scFluidW);
        var _sz = (e.id && SZ[e.id]) ? SZ[e.id] : ((_fl >= 24 && _fl < 44) ? [_fl, 44] : [44, 44]); /* v3266 (Main 19:33): one square size 44x44 for every icon button */
        var _bw = _sz[0] + 'px', _bh = _sz[1] + 'px';
        var _small = !!(e.id && SZ[e.id]);
        var _quick = /^(tbFit|tbUndo|tbRedo|tbRedraw)$/.test(e.id || '');
        /* v3209 (Main 16:29): the label is NOT scaled with the box - 6.1 px was unreadable. Measured against the 29 px inside the
           31 px pill, «متعامد» is 25.9 px wide at 8.2 px and 27.2 px at 8.6 px, so 8.2 px is the largest size that fits without
           clipping. The three 23x22 buttons carry no label at all, so only ORTHO takes this value. */
        /* v3226 (Main 19:42): ORTHO's label size is one number, decided here and nowhere else. Arabic «متعامد» is 25.9 px at
           8.2 px inside the 29 px of the 31 px pill and fits. The Latin word ORTHO is 32 px at 8.2 px, 1 px wider than the
           pill, so it takes 7.9 px (measured 30.8 px, inside). One value per language, no other pass may move it. */
        /* v3267 (Main 22:11): the pill carries the Arabic label and the Latin one with one of them hidden, so reading
           the first span gave a different answer from pass to pass and the label size flipped 8.2 <-> 7.9 in the Arabic
           UI. The language is taken from the label that is actually painted, the same rule row3 already uses. */
        var _pl = e.querySelector('span') || e;
        var _labTxt = '';
        try {
            var _vis = [].filter.call(e.querySelectorAll('*'), function (n) { var r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (n.textContent || '').trim(); });
            _labTxt = _vis.length ? String(_vis[_vis.length - 1].textContent || '').trim() : String(e.textContent || '').trim();
        } catch (_) { _labTxt = String(_pl.textContent || '').trim(); }
        /* v3268 (Main 22:28): the language comes from the app's language, not from reading a label - a label pass that
           swaps or hides the two spans between frames could change the answer between two ticks of this pass. */
        /* v3269 (Main 22:32): 7.9 px could still reach the Arabic pill because this read only SC_lang() and the
           data-sc-lang attribute, and both can be momentarily absent (a repaint right after a tool tap). The stored
           language is the one value that does not disappear, so it is read first and the other two are fallbacks. */
        /* v3271 (Main 22:38): the value is latched to the LABEL, and recomputed only when that label text actually
           changes. The globals are not a stable source: localStorage, data-sc-lang and SC_lang() can each be absent or
           disagree for a few frames, and every disagreement showed as 7.9 px on an Arabic pill. A label that does not
           change cannot change the size. */
        if (window.__scOrthoLab !== _labTxt || window.__scOrthoLat === undefined) {
            window.__scOrthoLab = _labTxt;
            window.__scOrthoLat = /^[\x20-\x7E]+$/.test(_labTxt);
        }
        var _lat = window.__scOrthoLat;
        /* v3274 (Main 23:43): the pill is 44x44 like the row and its label is 10 px, never 7.9/8.2 */
        var _fs = (e.id === 'scOrthoPill') ? '10px' : (_quick ? LB : (_small ? (Math.round(parseFloat(LB) * _sz[0] / 45 * 10) / 10 + 'px') : LB));
        var _gl = (_small || _quick) ? (Math.round(parseFloat(GL) * _sz[0] / 45) + 'px') : GL;
        /* v3234 (Main 23:21 item 2): the ID button keeps 41x45 from the cell grid; this pass writes no dimension on it
           (label and glyph rules below still apply). */
        var _idOwned = !!(e.dataset && e.dataset.scIdOwned === '1');
        if (!_idOwned) {
        if (s.getPropertyValue('width') !== _bw) s.setProperty('width', _bw, 'important');
        if (s.getPropertyValue('min-width') !== _bw) s.setProperty('min-width', _bw, 'important');
        if (s.getPropertyValue('max-width') !== _bw) s.setProperty('max-width', _bw, 'important');
        if (s.getPropertyValue('height') !== _bh) s.setProperty('height', _bh, 'important');
        if (s.getPropertyValue('min-height') !== _bh) s.setProperty('min-height', _bh, 'important');
        if (s.getPropertyValue('max-height') !== _bh) s.setProperty('max-height', _bh, 'important');
        }
        if (s.getPropertyValue('font-size') !== _fs) s.setProperty('font-size', _fs, 'important');
        if (s.getPropertyValue('line-height') !== '1.05') s.setProperty('line-height', '1.05', 'important');
        if (s.getPropertyValue('box-sizing') !== 'border-box') s.setProperty('box-sizing', 'border-box', 'important');
        if (s.getPropertyValue('padding') !== '0px') s.setProperty('padding', '0', 'important');
        if (s.getPropertyValue('text-align') !== 'center') s.setProperty('text-align', 'center', 'important');
        if (s.getPropertyValue('-webkit-tap-highlight-color') !== 'transparent') s.setProperty('-webkit-tap-highlight-color', 'transparent', 'important');
        var kids = e.children, i;
        for (i = 0; i < kids.length; i++) {
            var k = kids[i];
            if (k.style.getPropertyValue('flex') !== '0 0 auto') k.style.setProperty('flex', '0 0 auto', 'important');
            glyph(k); glyph(k.firstElementChild);
            if (_small || _quick) { [k, k.firstElementChild].forEach(function (n) { if (n && /^(svg|IMG|CANVAS)$/i.test(n.tagName || '')) { n.style.setProperty('width', _gl, 'important'); n.style.setProperty('height', _gl, 'important'); } }); }
            if (k.classList && (k.classList.contains('sc-tb-ic') || k.classList.contains('ic'))) {
                if (k.style.getPropertyValue('font-size') !== _gl) k.style.setProperty('font-size', _gl, 'important');
                if (k.style.getPropertyValue('line-height') !== '1') k.style.setProperty('line-height', '1', 'important');
            }
        }
        try { window.__scEnfAt = Date.now(); } catch (_) { }
    }
    var mo = null;
    function watch(e) {
        if (e.__scW) return; e.__scW = 1;
        /* v3222 (Main 19:08): enforce wrote a style, its own observer saw that write and called enforce again - a permanent
           CPU loop on every screen (about 90 rewrites a second per dock button). A mutation that lands right after this
           pass wrote is its own and is ignored. */
        if (!mo) mo = new MutationObserver(function (ms) {
            if (Date.now() - (window.__scEnfAt || 0) < 120) return;
            for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.style) enforce(t); }
        });
        mo.observe(e, { attributes: true, attributeFilter: ['style'] });
    }
    function pass() {
        var all = document.querySelectorAll('button,.sc-dk'), i, e;
        for (i = 0; i < all.length; i++) { e = all[i]; if (!isIcon(e)) continue; watch(e); enforce(e); slot(e); }
    }
    var t = null;
    function soon() { clearTimeout(t); t = setTimeout(pass, 250); }
    function boot() {
        pass(); [400, 1200, 3000, 6000].forEach(function (ms) { setTimeout(pass, ms); });
        try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
        window.addEventListener('resize', soon);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

(function () {
    var css = document.createElement('style');
    css.textContent = '.scslot{display:flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;box-sizing:border-box!important}' +
        '#scVerBadge{position:fixed;left:6px;top:232px;width:64px;height:20px;line-height:20px;text-align:center;font:700 10px system-ui,sans-serif;color:#8b949e;background:rgba(13,17,23,.72);border:1px solid #30363d;border-radius:10px;z-index:40;pointer-events:none}body.sc-home-on #scVerBadge{display:none}';
    (document.head || document.documentElement).appendChild(css);
    function go() {
        var b = document.getElementById('scVerBadge');
        if (!b) { b = document.createElement('div'); b.id = 'scVerBadge'; (document.body || document.documentElement).appendChild(b); }
        var v = window.SC_VERSION || '';
        if (b.textContent !== v) b.textContent = v;
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

(function () {
    var css = document.createElement('style');
    css.textContent = '#scPropBtns > button{margin-left:auto!important;margin-right:auto!important}';
    (document.head || document.documentElement).appendChild(css);
})();

(function () {
    var css = document.createElement('style');
    css.textContent = '#scCmdBar{outline:1px solid #30363d!important;outline-offset:1px!important}' +
        '#scZoneChip,#coordDisplay,#snapStatus,#scQtTog{transform:translateY(-6px)!important}';   /* v3217: the -12 px lift on the zoom row is gone - the owner (b4.js apply) writes top 82 itself */
    (document.head || document.documentElement).appendChild(css);
    function place() {
        var d = null, all = document.querySelectorAll('button.sc-dk, button');
        for (var i = 0; i < all.length; i++) { var t = (all[i].textContent || '').replace(/\s+/g, ' ').trim(); if (/^DIST/.test(t) && all[i].getClientRects().length) { d = all[i]; break; } }
        /* v3129 (Main 08:44): this loop wrote DIST's left as 307.5px while the app's own layout wrote 310px, so DIST
           vibrated between 310 and 312.5. The rail loop in colStyle() is now the only writer of DIST's position. */
    }
    function go() { place(); [300, 900, 2000, 4000, 6000].forEach(function (ms) { setTimeout(place, ms); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

(function () {
    function place() {

        var all = document.querySelectorAll('button'), i;
        for (i = 0; i < all.length; i++) {
            var t = (all[i].textContent || '').replace(/\s+/g, ' ').trim();
            if (/^Snap/.test(t) && all[i].id !== 'scFabGps' && all[i].getClientRects().length) {
                if (all[i].style.getPropertyValue('transform') !== 'translateY(-12px)') all[i].style.setProperty('transform', 'translateY(-12px)', 'important');
            }
            /* v3129: the DIST write that used to live here is gone - colStyle() is the only writer of DIST's position. */
        }
    }
    function go() { place(); window.addEventListener('orientationchange', place); window.addEventListener('resize', place); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

(function () {
    function place() {
        var o = document.getElementById('scOrthoPill');
        if (!o) return;
        /* v3129 (Main 08:44): the pill is no longer re-parented into <body> - that reflow ran twice a second and was the
           source of the top-right jump. Its geometry is written once here, and again only on orientation/resize. */
        if (!o.getClientRects().length) return;
        /* v3274 (Main 22:46): this block wrote the pill 45x44 at left 0 / top 392, while the row-3 pass in b4.js is the declared
           owner of the pill: 31x31 at its own x, top 82. Both were live, so the box and the position flipped between the two sets
           of values - the jump the review measured on all four profiles. The owner is row 3; this write is gone. */
    }
    function go() { place(); window.addEventListener('orientationchange', place); window.addEventListener('resize', place); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* v3130 (Main 08:56): an open Data menu (#scStrip.sc-vs, z-index 80) covered the GPS fab [243,82,45,44] (10x15, 10x27 of it)
   and the quick-tools toggle [243,132,45,44] (10x11, 10x31). While the menu is open those two paint above it; neither is moved
   and neither changes size, and each one's own z-index is restored the moment the menu closes. */
(function () {
  function sync() {
    var st = document.getElementById('scStrip');
    if (!st) return;
    var open = st.classList.contains('sc-vs') && st.getBoundingClientRect().width > 0;
    ['scFabGps', 'scQtTog'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (open) {
        if (el.dataset.scZ == null) el.dataset.scZ = el.style.zIndex || '';
        if (el.style.zIndex !== '85') el.style.setProperty('z-index', '85', 'important');
      } else if (el.dataset.scZ != null) {
        if (el.dataset.scZ) el.style.setProperty('z-index', el.dataset.scZ, 'important'); else el.style.removeProperty('z-index');
        delete el.dataset.scZ;
      }
    });
  }
  function boot() {
    var st = document.getElementById('scStrip');
    if (!st) { setTimeout(boot, 400); return; }
    var opts = { attributes: true, attributeFilter: ['class', 'style'] };
    try { new MutationObserver(sync).observe(st, opts); } catch (e) {}
    ['scFabGps', 'scQtTog'].forEach(function (id) { var el = document.getElementById(id); if (el) { try { new MutationObserver(sync).observe(el, opts); } catch (e) {} } });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* v3194 LAYOUT PROPOSAL (Mando 14:51): Color / Aa Size / Text belong in the LEFT column, not over the drawing.
   The container and its buttons are positioned by inline !important writes (inset shorthand + width), re-applied by the
   app's own 150 ms pass, so this runs faster and writes the same shorthand with the same priority. Size and colours:
   css/theme.css. Nothing in the drawing area is touched. */
(function () {
    /* v3207 (Main 16:04): ONE OWNER for the left command column. This block is the single writer of #scPropBtns'
       position and size; the app's own placement pass (b1.js) skips those writes when this flag is set, so the column
       can no longer land in one place on three loads and another on six. */
    window.SC_propOwned = true;
    /* v3197 (Main 15:11): dark backgrounds with the icons' own dark fills made every button read as an empty square.
       Light tint per control keeps each one's own colour and lets the existing glyph show. */
    var BG = { scBtnColor: '#f2e3d5', scBtnSize: '#dfeaf6', scBtnText: '#e0f0e4' };
    /* v3274 (Main 22:46): this block used to re-write ~20 properties on every palette button from a
       setInterval(place, 60) - 426 to 509 style mutations in two idle seconds, i.e. the whole UI re-laid out about
       17 times a second forever. That constant churn is what the user sees as shaking buttons on his phone. The timer
       is gone and every write is conditional: a property is written only when its current value differs. */
    function S(el, p, v) { try { if (el.style.getPropertyValue(p) !== v) el.style.setProperty(p, v, 'important'); } catch (_) { } }
    function place() {
        var w = document.getElementById('scPropBtns');
        if (!w) return;
        /* v3222 (Main 19:03): his answer «مثل الباقي» - the three palette buttons are dock-sized again, 45x44 with their
           labels under the icons, and the container is 45 wide with its height following the three. */
S(        w, 'inset', '266px auto auto 4px');
S(        w, 'width', '44px');
S(        w, 'max-width', '44px');
S(        w, 'gap', '4px');
S(        w, 'height', 'auto');
        [].forEach.call(w.children, function (b) {
S(            b, 'width', '44px');
S(            b, 'max-width', '44px');
S(            b, 'min-width', '44px');
S(            b, 'height', '44px');
S(            b, 'min-height', '44px');
S(            b, 'max-height', '44px');
S(            b, 'padding', '2px 0 3px');
S(            b, 'border-radius', '8px');
if (BG[b.id]) S(b, 'background', BG[b.id]);
            /* v3196 (Main 15:08): at 25 px a 13 px icon plus a 6 px label read as an empty square. The label is dropped
               and the icon fills the button, so the shape itself says what it is. */
            var sv = b.querySelector('svg');
            /* v3196b (Main 15:11): the icon was in the markup but computed display:none, so the button painted as a bare
               coloured square. The display is forced here, with the same priority the hiding rule uses. */
            if (sv) {
S(                sv, 'display', 'block');
S(                sv, 'visibility', 'visible');
S(                sv, 'width', '19px');
S(                sv, 'height', '19px');
                if (sv.getAttribute('width') !== '19') sv.setAttribute('width', '19');
                if (sv.getAttribute('height') !== '19') sv.setAttribute('height', '19');
            }
            /* v3222 (Main 19:03): the label is back under the icon, one line, inside the 45 px button. */
            [].forEach.call(b.querySelectorAll('.sc-pb-lb'), function (sp) {
S(                sp, 'display', 'block');
S(                sp, 'font-size', '8px');
S(                sp, 'line-height', '1.1');
S(                sp, 'max-width', '43px');
S(                sp, 'overflow', 'hidden');
S(                sp, 'white-space', 'nowrap');
S(                sp, 'text-align', 'center');
            });
        });
    }
    /* v3274: the 60 ms timer is gone. The column is placed on load, on resize, on orientation change and whenever the
       palette container appears or its children change. The retry ladder exists because the container and its three
       buttons are created after this script is parsed: without it, the tint and the column geometry were only ever
       written by the deleted timer. Every write is conditional, so a call that changes nothing writes nothing. */
    var _obs = null, _tries = 0;
    function arm() {
        try { place(); } catch (_) { }
        try {
            var pw = document.getElementById('scPropBtns');
            if (pw && !_obs && window.MutationObserver) { _obs = new MutationObserver(function () { try { place(); } catch (_) { } }); _obs.observe(pw, { childList: true }); }
            if (pw && _tries > 1) { /* the three palette buttons can be re-created; the observer above covers that */ }
        } catch (_) { }
        if (++_tries < 12) setTimeout(arm, 250 + _tries * 100);
    }
    window.addEventListener('load', arm);
    window.addEventListener('resize', arm);
    window.addEventListener('orientationchange', arm);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
})();

/* ===== v3199 (Main 15:08 and 15:14) ============================================================
   1) The dock prompt banner (#scPrompt) floated a yellow box over the drawing with the same line the
      bottom command bar already shows, so every hint appeared twice on the board. The bar is the one
      prompt surface; the floating copy is removed here.
   2) SNAP in the coordinates row must be the word alone, with the colour carrying the state - never a
      state word. One normaliser covers every writer of #snapStatus in b1/b2/b3/b5.
   3) A command that ended without going through enterSelectMode left its "pick" line on the bar while
      the next tap already ran SELECT. Whenever the app is resting, a line that still reads like an
      armed command step is replaced by the resting line; a result line and a fresh message are kept.
   ============================================================================================ */
(function () {
    try { const s = document.createElement('style'); s.id = 'scV3199'; s.textContent = '#scPrompt{display:none !important}'; document.head.appendChild(s); } catch (_) { }

    const ARMED = /\[\s*\d+\s*\/\s*\d+\s*\]|^COMMAND:|^\u0627\u0644\u0623\u0645\u0631:|REPEAT:|Touch & drag crosshair|\u0627\u0644\u0645\u0633 \u0648\u0627\u0633\u062d|Pick (START|END|CENTER|RADIUS|points?|1st|2nd|OPPOSITE|Base|Width|Mid|corner)|\u0627\u062e\u062a\u0631 (\u0646\u0642\u0637\u0629|\u0646\u0642\u0627\u0637)|E,N,Z|\u062b\u0645 \u0627\u0636\u063a\u0637/i;
    const RESULT = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|CANNOT|cannot|not possible|DONE|SAVED|PLOTTED|IMPORTED|FAILED|Cancelled|cancelled|\u062a\u0645 |\u062a\u0639\u0630\u0631|\u0644\u0627 \u064a\u0645\u0643\u0646|\u062e\u0637\u0623|\u0625\u0644\u063a\u0627\u0621)/;
    const REST = 'PAN: drag to move the view. Tap an item to select it.';
    function restFix() {
        try {
            if (!(window.SC_isResting && window.SC_isResting())) return;
            const m = document.getElementById('universalModal');
            if (m && m.style.display === 'block') return;
            if (window.SC_sayUntil && Date.now() < window.SC_sayUntil) return;
            /* v3260 (بند 61/98): a command waiting for a selection keeps its line - the resting line used to replace it
               within ~0.2 s, which read as "no response". */
            if (window.SC_pendingOp) return;
            const p = document.getElementById('cmdPrompt'); if (!p) return;
            const t = String(p.innerText || '').trim();
            if (!t || t === REST) return;
            if (!ARMED.test(t) || RESULT.test(t)) return;
            p.innerText = REST;
        } catch (_) { }
    }
    setInterval(restFix, 300);
    setTimeout(restFix, 800);
})();

/* ===== v3203 (Main 15:28 item 3, and Main 15:32 on the regression) ==============================
   The top dock row is spread edge to edge: equal gaps, last button ends at the right edge.
   The fab clamp that v3201 added is gone: it lifted the whole fab stack and put the DIST fab on top of
   the Text button. The fabs stay where the app's own layout puts them until that stack is placed
   deliberately in the layout itself, which is the next step.
   ============================================================================================ */
(function () {
    /* v3264 (Main 18:36): the drag to rearrange the dock was being overwritten by this pass mid-gesture - it writes
       left and top every 200 ms, so the button snapped back before the finger was lifted and the layout that got
       saved had no movement in it. While a dock button is held, and for a moment after it is released, the pass
       writes nothing; the drag's own save is the only writer in that window. */
    let scDockDown = false, scDockUpAt = 0;
    try {
        document.addEventListener('pointerdown', e => { try { const t = e.target; if (t && t.closest && t.closest('#scDock .sc-dk')) scDockDown = true; } catch (_) {} }, true);
        const _up = () => { try { if (scDockDown) { scDockDown = false; scDockUpAt = Date.now(); } } catch (_) {} };
        document.addEventListener('pointerup', _up, true);
        document.addEventListener('pointercancel', _up, true);
    } catch (_) {}
    function spreadTop() {
        try {
            if (scDockDown || (scDockUpAt && Date.now() - scDockUpAt < 900)) return;
            const W = window.innerWidth || document.documentElement.clientWidth || 0;
            /* v3212: the seven top-row buttons are picked by NAME, not by where they happen to be. At 240 three of them
               had already wrapped to a second line, so a position filter only ever found four of them and the row kept
               wrapping. They are placed in this fixed order, which is the order he reads them in. */
            const NAMES = ['Home', 'Data', 'Area', 'COGO', 'Points', 'Layers', 'Field'];
            const pool = [...document.querySelectorAll('#scDock .sc-dk')];
            const row = [];
            /* v3284 (Main 03:49): the seven tabs are matched by NAME, but the Arabic labels are Arabic only (بيانات، مساحة، نقاط،
               طبقات، ميداني), so the Latin names matched two tabs out of seven in Arabic mode and the row was never spread.
               Each name now carries its Arabic label too, and Home is matched by class. No text and no size is changed. */
            /* v3286 (Main 03:56): the seven tabs are matched by their identity, not by their text. Matching on text broke the
               row once the labels were translated, and any later text change would break it again. Home carries the class
               sc-dk-home; the other six carry their own data-i. No text and no size is touched. */
            const IDX = { Home: 'home', Data: 8, Area: 11, COGO: 5, Points: 3, Layers: 10, Field: 7 };
            NAMES.forEach(nm => { const hit = pool.find(b => !row.includes(b) && ((nm === 'Home') ? !!(b.classList && b.classList.contains('sc-dk-home')) : String(b.dataset ? b.dataset.i : '') === String(IDX[nm]))); if (hit) row.push(hit); });
            if (row.length < 3 || !W) return;
            /* v3212 (Main 16:50): the row stays on ONE line at every width - the cell shrinks instead of wrapping.
               At 360 the cell is 45 (the design size); below that it is whatever fits with a 4 px gap, down to a floor. */
            const g = 4;
            let w = Math.min(45, Math.floor((W - (row.length - 1) * g) / row.length));
            if (w < 24) w = 24;
            const step = row.length > 1 ? (W - w) / (row.length - 1) : 0;
            const dock = document.getElementById('scDock');
            if (dock && dock.style.getPropertyValue('flex-wrap') !== 'nowrap') dock.style.setProperty('flex-wrap', 'nowrap', 'important');
            /* v3213: the app's own icon-size pass (enforce, further down this file) re-writes 45x44 the instant anything touches
               a button's style, so a narrower cell cannot be held by writing width - it has to be declared TO that pass. The
               cell width travels on the button as data-sc-fluid-w and enforce reads it there. This was the whole reason the
               row still wrapped at 240: the width went back to 45 and three buttons had no room. */
            const RAW = el => (window.__scRawRect || Element.prototype.getBoundingClientRect).call(el);
            const rects = row.map(b => RAW(b));
            const seen = {}; let minTop = 2, best = 0;
            rects.forEach(r => { const k = Math.round(r.top); seen[k] = (seen[k] || 0) + 1; if (seen[k] > best) { best = seen[k]; minTop = k; } });
            row.forEach((b, i) => {
                /* v3227 (Main 20:15): the stamp that makes this pass the ONE writer of left, top and width. The layout pass in
                   b4.js reads it and leaves those three numbers alone, so there is nothing left to flip the row. */
                if (b.dataset.scTopOwned !== '1') b.dataset.scTopOwned = '1';
                /* v3222 (Main 19:08): this pass is the SINGLE owner of left and width for the seven top tabs. The width is
                   always declared (also at 45) so the app's slot() leaves these buttons alone, and scTopOwned tells the
                   icon-size pass not to write their width back. That is what stopped the 200/250 ms fight. */
                /* v3222: ownership NOT taken in this build - the 50 ms sampler still showed two states with it, so the dock
                   keeps its old behaviour until the second writer is found. */
                if (w < 45) { if (b.dataset.scFluidW !== String(w)) b.dataset.scFluidW = String(w); }
                else if (b.dataset.scFluidW) { delete b.dataset.scFluidW; }
                /* v3274 (Main 23:55): a tab the user dragged has its own slot in sc_layout, and this pass put it back on the
                   row on every 200 ms tick - the drag was saved and never applied. A tab with a saved slot keeps the place
                   the user gave it; every other tab still belongs to this row. */
                const _moved = (function(){ try { const L = (JSON.parse(localStorage.getItem('sc_layout') || '{}')[innerWidth > innerHeight ? 'l' : 'p']) || {}; const v = b.dataset.i != null ? L['dk' + b.dataset.i] : null; return (v && v.length === 2) ? v : null; } catch (_) { return null; } })();
                if (_moved) {
                    /* the saved slot is normalized to the screen: apply it here, because every other pass skips a scTopOwned tab */
                    const _l = Math.round(_moved[0] * W) + 'px', _t = Math.round(_moved[1] * (window.innerHeight || document.documentElement.clientHeight || 0)) + 'px';
                    if (b.style.getPropertyValue('left') !== _l) { b.style.setProperty('left', _l, 'important'); b.style.setProperty('right', 'auto', 'important'); }
                    if (b.style.getPropertyValue('top') !== _t) b.style.setProperty('top', _t, 'important');
                } else {
                    const want = Math.round(i * step) + 'px';
                    if (b.style.getPropertyValue('left') !== want) { b.style.setProperty('left', want, 'important'); b.style.setProperty('right', 'auto', 'important'); }
                    /* a button the app had already dropped to a second line is pulled back onto the row */
                    if (rects[i].top > minTop + 8) b.style.setProperty('top', minTop + 'px', 'important');
                }
                /* v3280 (dev 02:42): in RTL the Home key stayed a static flex child, so it flowed to the right edge
                   (x 368 on a 412 screen) while Field's slot was written at x 367 - the two overlapped and a tap on Home
                   landed on Field (measured: Home hit 0/301 frames, Field 301/301). The Home key now takes its own slot
                   the same way the other six do, so its left is applied and no tab covers it. */
                if (b.classList && b.classList.contains('sc-dk-home') && b.style.getPropertyValue('position') !== 'fixed') {
                    b.style.setProperty('position', 'fixed', 'important');
                }
                const ww = '44px'; /* v3266 (Main 19:09): every top tab is one square 44 wide */
                if (b.style.getPropertyValue('width') !== ww) { b.style.setProperty('width', ww, 'important'); b.style.setProperty('min-width', ww, 'important'); b.style.setProperty('max-width', ww, 'important'); }
                /* v3213: the label size in the dock comes from one variable, --sc-fit-dock, and theme.css applies it to both the
                   Latin label and the Arabic ::after line with !important. A 30 px cell therefore cannot be fixed by a rule of
                   its own - the variable is set on the BUTTON, where it covers only this cell, and the label is measured and
                   scaled to the cell, never below 6 px. */
                /* the label size in a fluid cell belongs to the one-line pass in this file (it owns --sc-fit-dock), so this
                   pass does not write it. */
            });
        } catch (_) { }
    }
    setInterval(spreadTop, 200);
    window.addEventListener('resize', () => setTimeout(spreadTop, 60));
    setTimeout(spreadTop, 600); setTimeout(spreadTop, 1800);
})();

/* ===== v3205 (Main 15:32) THE FAB STACK, LAID OUT IN FLOW ========================================
   The two fabs are no longer positioned one by one on top of the app's layout: the container itself is
   made a column, 10 px under the last light command, with an 8 px gap, so the stack cannot overlap the
   light commands or itself. GPS keeps its own fixed place in the top row and is not part of the column.
   ============================================================================================== */
(function () {
    try {
        const st = document.createElement('style'); st.id = 'scV3205';
        st.textContent = '.fab-container{position:fixed !important;left:4px !important;right:auto !important;top:auto !important;bottom:auto !important;display:flex !important;flex-direction:column !important;align-items:flex-start !important;gap:8px !important;width:auto !important}' +
            '.fab-container .fab-btn{position:static !important;margin:0 !important;transform:none !important}' +
            '.fab-container #scFabGps{position:fixed !important}';
        document.head.appendChild(st);
    } catch (_) { }
    function place() {
        try {
            const H = window.innerHeight || document.documentElement.clientHeight || 0;
            if (!H) return;
            const c = document.querySelector('.fab-container'); if (!c) return;
            const p = document.getElementById('scPropBtns');
            const pr = p ? p.getBoundingClientRect() : null;
            let top = pr && pr.height ? Math.round(pr.bottom + 10) : 300;
            const need = c.getBoundingClientRect().height || 100;
            if (top + need > H - 64) top = Math.max(8, Math.round(H - 64 - need));
            c.style.setProperty('top', Math.max(8, top) + 'px', 'important');
        } catch (_) { }
    }
    window.addEventListener('resize', () => setTimeout(place, 80));
    setTimeout(place, 900); setTimeout(place, 2600);
    try { if (window.ResizeObserver) { const p = document.getElementById('scPropBtns'); if (p) new ResizeObserver(() => place()).observe(p); } } catch (_) { }
})();

/* ===== v3211 (Main 16:50) RIGHT COLUMN STARTS 20% DOWN ==========================================
   Measure, Select, Pan, Draw, Edit keep their order, their 45x44 size and the 47 px pitch between
   them. Only the top of the column changes: 164 px on an 820 screen (20%), scaled with the height so
   the same rule holds on any screen. Pan stays the active one and Select stays above it.
   ========================================================================================== */
(function () {
    window.SC_colOwned = 1;   /* v3218: this pass owns the right column's five positions and sizes; other writers skip them */
    function col() {
        try {
            const H = window.innerHeight || document.documentElement.clientHeight || 0;
            const W = window.innerWidth || document.documentElement.clientWidth || 0;
            if (!H || !W) return;
            /* v3218 (Main 17:49): the order is FIXED - Measure, Select, Pan, Draw, Edit - instead of sorting by the current top.
               Sorting by top was the bug: as soon as one button sat somewhere else the sort reordered them, so this pass kept
               handing the five positions round and Select jumped. A fixed order cannot rotate. */
            const pick = re => [...document.querySelectorAll('#scDock .sc-dk')].find(b => re.test((b.innerText || '').trim()));
            const all = [pick(/^Measure|^قياس/), document.getElementById('tbSelect'), document.getElementById('tbPan'), pick(/^Draw|^رسم/), pick(/^Edit|^تعديل/)].filter(Boolean).filter(e => e.getClientRects().length);
            if (all.length < 3) return;
            const step = 47;
            let top = Math.round(H * 0.20);
            /* v3274 (Main 23:46, decision أ): ORTHO is 44x44 in the tool row and ends at 181, so the right column starts
               below it at 185 instead of at 20 % of the screen. Read from the pill itself, not a fixed number. */
            try {
                const _p = document.getElementById('scOrthoPill');
                if (_p) { const _pb = _p.getBoundingClientRect(); if (_pb.height && Math.round(_pb.bottom + 4) > top) top = Math.round(_pb.bottom + 4); }
            } catch (_) { }
            const need = step * (all.length - 1) + 44;
            if (top + need > H - 80) top = Math.max(8, H - 80 - need);
            /* v3218 (Main 17:49): this pass is the OWNER of the whole right column - position AND size - so the column has
               one writer. It used to write only the top, and left came from the app's bottom-anchored line, which is how
               Select ended up flicking 211 <-> 363 on every click. */
            const RX = W - 50;
            /* a slot wrapper from an earlier pass still holds the button in flex flow - unwrap it so the inset is what paints */
            all.forEach(e => { try { const pa = e.parentElement; if (pa && pa.classList && pa.classList.contains('scslot') && pa.parentElement) { pa.parentElement.insertBefore(e, pa); pa.remove(); } } catch (_) { } });
            /* v3264 (Main 18:36): a button the user dragged himself has its own saved slot in sc_layout, and this
               pass kept forcing every dock button back into the right-hand column on the next tick - the drag was
               saved and then erased on screen. A button with a saved position is left to that position here. */
            const _userMoved = el => { try { const L = (JSON.parse(localStorage.getItem('sc_layout') || '{}')[innerWidth > innerHeight ? 'l' : 'p']) || {};
                const k = el.id || (el.classList.contains('sc-dk') ? (el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.')) : el.className.toString().replace(/\s+/g, '.'));
                const v = L[k]; return (v && v.length === 2) ? v : null; } catch (_) { return null; } };
            all.forEach((e, i) => {
                if (e.dataset.scParked === '1') return;
                const _mv = _userMoved(e);
                if (_mv) {
                    /* v3274 (Main 23:57): a dragged button keeps its saved slot, and this pass applies it itself so the
                       position is the same on every reload instead of whatever another applier left behind. */
                    const _l2 = Math.round(_mv[0] * W) + 'px', _t2 = Math.round(_mv[1] * H) + 'px';
                    if (e.style.getPropertyValue('left') !== _l2) { e.style.setProperty('left', _l2, 'important'); e.style.setProperty('right', 'auto', 'important'); }
                    if (e.style.getPropertyValue('top') !== _t2) e.style.setProperty('top', _t2, 'important');
                    return;
                }
                if (e.style.getPropertyValue('position') !== 'fixed') e.style.setProperty('position', 'fixed', 'important');
                const want = (top + i * step) + 'px';
                if (e.style.getPropertyValue('top') !== want) e.style.setProperty('top', want, 'important');
                if (e.style.getPropertyValue('bottom') !== 'auto') e.style.setProperty('bottom', 'auto', 'important');
                const lx = RX + 'px';
                if (e.style.getPropertyValue('left') !== lx) { e.style.setProperty('left', lx, 'important'); e.style.setProperty('right', 'auto', 'important'); }
                if (e.style.getPropertyValue('width') !== '44px') { e.style.setProperty('width', '44px', 'important'); e.style.setProperty('min-width', '44px', 'important'); e.style.setProperty('max-width', '44px', 'important'); }
                if (e.style.getPropertyValue('height') !== '44px') { e.style.setProperty('height', '44px', 'important'); e.style.setProperty('min-height', '44px', 'important'); e.style.setProperty('max-height', '44px', 'important'); }
            });
        } catch (_) { }
    }
    /* Cells 81 and 89 (Main 16:51, the 128-cell map: 8 columns x 16 rows, cell 45 x 48.75, no gap, origin top-left,
       grid 360x780 anchored at the top). Cell 81 = row 11 col 1 -> x 0-45, y 487.5-536.25. Cell 89 = row 12 col 1 ->
       x 0-45, y 536.25-585. Each button sits 2 px inside its cell, flush left. */
    function cells() {
        try {
            const H = window.innerHeight || document.documentElement.clientHeight || 0;
            const W = window.innerWidth || document.documentElement.clientWidth || 0;
            if (!H || !W) return;
            const cw = W / 8, chh = 780 / 16;   /* 45 x 48.75 on 360; the grid is 780 tall whatever the screen */
            const put = (el, n) => {
                if (!el) return;
                const col = ((n - 1) % 8), row = Math.floor((n - 1) / 8);
                /* flush with the left edge of the cell: the button is 45 wide, exactly the cell width, so a 2 px left inset
                   would push it 2 px into the next column. The 2 px inset is vertical only, which is what gives the visible
                   gap between cell 81 and cell 89. */
                const x = Math.round(col * cw), y = Math.round(row * chh) + 2;
                const w = Math.round(cw) - 4, h = Math.round(chh) - 4;
                el.style.setProperty('position', 'fixed', 'important');
                el.style.setProperty('left', x + 'px', 'important');
                el.style.setProperty('top', y + 'px', 'important');
                el.style.setProperty('right', 'auto', 'important');
                el.style.setProperty('bottom', 'auto', 'important');
                el.style.setProperty('width', w + 'px', 'important');
                el.style.setProperty('min-width', w + 'px', 'important');
                el.style.setProperty('max-width', w + 'px', 'important');
                el.style.setProperty('height', h + 'px', 'important');
                el.style.setProperty('min-height', h + 'px', 'important');
                el.style.setProperty('max-height', h + 'px', 'important');
                el.style.setProperty('transform', 'none', 'important');
            };
            /* v3234 (Main 23:19 item 2): the ID button is NOT laid out by the cell grid any more. put() wrote 41x45 at
               top 490 on it every tick while enforce() writes 45x44 and setup() writes top 512 - that is the
               45x44 <-> 41x45 flip. setup owns its position, enforce owns its size. The grid keeps DIST and GPS only. */
            var _idBtn = [...document.querySelectorAll('.fab-container .fab-btn')].find(b => !b.classList.contains('dist') && b.id !== 'scFabGps');
            if (_idBtn) {
                _idBtn.style.setProperty('position', 'fixed', 'important');
                _idBtn.style.setProperty('transform', 'none', 'important');
                /* v3267 (Main 22:11): the ID button is one of the icon buttons and takes the same square as its neighbour
                   «مسافة»: 44x44. It used to be 41x45 from this grid while the rule for every other icon button is
                   44x44, so it sat 3 px narrower and 1 px taller than the button next to it. Position is not touched
                   here (setup() owns left/top); only the box. */
                _idBtn.style.setProperty('width', '44px', 'important');
                _idBtn.style.setProperty('min-width', '44px', 'important');
                _idBtn.style.setProperty('max-width', '44px', 'important');
                _idBtn.style.setProperty('height', '44px', 'important');
                _idBtn.style.setProperty('min-height', '44px', 'important');
                _idBtn.style.setProperty('max-height', '44px', 'important');
                /* v3267 (Main 22:17): «مسافة» next to it renders 44x44 because it is border-box with no padding; the ID
                   button carried 1 px 2 px of padding in a content box, so the same declared 44 came out 50 px wide on
                   screen. Same two numbers the icon-button pass already writes, so both neighbours measure 44x44. */
                _idBtn.style.setProperty('box-sizing', 'border-box', 'important');
                _idBtn.style.setProperty('padding', '0', 'important');
            }
            /* v3234 (Main 23:21 item 4): GPS takes no size from the grid (it wrote 41x45 while enforce writes 45x44, so its
               bottom flipped 582<->583 and scQtTog, placed 6 px under it, flipped 588<->589). enforce is its size owner,
               setup() is its position owner; the grid only makes it fixed. */
            var _gpsBtn = document.getElementById('scFabGps');
            if (_gpsBtn) {
                _gpsBtn.style.setProperty('position', 'fixed', 'important');
                _gpsBtn.style.setProperty('transform', 'none', 'important');
            }
        } catch (_) { }
    }
    setInterval(function () { col(); cells(); }, 250);
    window.addEventListener('resize', () => setTimeout(col, 60));
    setTimeout(function () { col(); cells(); }, 700); setTimeout(function () { col(); cells(); }, 1800);
})();

/* ===== v3213 (Main 16:59) ROW 3: ONE TOP EDGE, SPREAD EDGE TO EDGE ==============================
   GPS moved down to cell 89 and left 120 px of empty space on the right of row 3: the row ended at 288,
   and Snap sat 12 px lower than the four zoom buttons. The six buttons that are in the row are placed by
   this one pass - same top edge, equal gaps, last button ends at the right edge. No command is added or
   removed and no size changes. ORTHO keeps its 31x31 box and its 8.2 px label; it gets the row's surface
   so it reads as a button instead of blending into the canvas.
   ============================================================================================== */
(function () {
    window.SC_row3Owned = 1;   /* v3217: b4.js apply() owns row 3; b1.js quick row steps aside; this pass writes no position */
    function row3() {
        try {
            const W = window.innerWidth || document.documentElement.clientWidth || 0;
            if (!W) return;
            const els = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw'].map(i => document.getElementById(i)).filter(Boolean);
            const snap = [...document.querySelectorAll('#scDock .sc-dk')].filter(b => /^Snap/i.test((b.innerText || '').trim()))[0];
            const ortho = document.getElementById('scOrthoPill');
            if (snap) els.push(snap);
            if (ortho) els.push(ortho);
            if (els.length < 3) return;
            /* v3216 (Main 17:36, fallback 2): the spread is REVERTED. Three separate passes write these six positions -
               b4.js apply() (on load, resize and after every click), b1.js quick-row, and this one - and while this pass
               held a different set of numbers the row shook twice a second (Undo 51 <-> 65). A stable row with a gap on
               the right is better than a row that moves, so this pass writes NO position at all: the app's own layout
               keeps the row exactly where it was in v3211, and this pass only gives ORTHO a surface so it is visible. */
            void els; void W;
            /* v3217: Snap and ORTHO are positioned by the row owner in b4.js now; this pass adds no position and no lift. */
            if (ortho) {
                /* v3291 (defect fix): the colour block that used to sit here is gone. It rewrote the pill's surface
                   every 250 ms with !important and fought the toggle's own colour write (b1.js, every 1500 ms), which
                   is the 1.44 s two-colour flicker measured on v3289 (8 changes in 301 frames at 20 ms). The surface
                   #2b3340 / #e6edf3 / border #46505f is now written once, when the pill is created, and this pass
                   writes no colour. z-index and white-space below are not colour and stay. */
                if (ortho.style.getPropertyValue('z-index') !== '75') ortho.style.setProperty('z-index', '75', 'important');
                /* v3222 (Main 19:02): the word must sit inside the 31 px pill. Latin "ORTHO" at 8.2 px is wider than the box,
                   so it ran off the screen edge. The size steps down until the label measures inside the pill. */
                try {
                    if (!window.__scOrthoProbe) { const q = document.createElement('span'); q.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-999px;top:-999px'; document.body.appendChild(q); window.__scOrthoProbe = q; }
                    const q = window.__scOrthoProbe, csO = getComputedStyle(ortho);
                    /* v3222: the pill holds the Latin word AND the Arabic one (one of them hidden), so textContent is the two
                       of them run together and the fit shrank the font to 4.6 px. Only a label that is actually painted counts. */
                    let lab = '';
                    try {
                        const vis = [].filter.call(ortho.querySelectorAll('*'), function (n) { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (n.textContent || '').trim(); });
                        if (vis.length) lab = String(vis[vis.length - 1].textContent || '').trim();
                    } catch (_) { }
                    if (!lab) lab = String(ortho.textContent || '').trim();
                    if (ortho.style.getPropertyValue('white-space') !== 'nowrap') ortho.style.setProperty('white-space', 'nowrap', 'important');
                    /* v3231 (Main 23:01 item 3): the step-down that shrank the ORTHO label until it measured inside 26 px is
                       gone. It started at 8.2 px and took 0.4 off per pass - that is the second writer behind the 7.9 <-> 6.2
                       flip. The icon-size pass (enforce) is the one owner: 7.9 px for Latin ORTHO, 8.2 px for Arabic. */
                } catch (_) { }
            }
        } catch (_) { }
    }
    setInterval(row3, 250);
    window.addEventListener('resize', () => setTimeout(row3, 60));
    setTimeout(row3, 700); setTimeout(row3, 1800); setTimeout(row3, 3000);
})();


/* ===== v3236 (Main 23:53, data loss): the saved record and the recovery slot follow the board itself.
   1) SC_Drawings.list[cur].items is written the moment the board's entity count changes - import included - instead of
      waiting for a manual save. Before this, the stored count stayed at 2 or 3 while memory held 4, and stayed wrong
      until the user saved by hand.
   2) SC_Recovery is written on every change, in stages while a long import is running, and is NOT skipped for big
      boards any more. A big board's recovery record is a compact manifest (count, point count, bounds, time, name) -
      localStorage cannot hold 680,000 points - so the next open can tell the user exactly what was open and what it
      held, even after a hard kill. Small boards keep the full payload.
   Nothing here touches an entity, a command, a position or a drawing: it only records what the board already holds. */
(function () {
    try { window.SC_bootT0 = Date.now(); } catch (_) { }   /* v3333: session age, used by the writer below */
    var KEY = 'SC_Recovery', lastN = -1, lastBig = false, lastWrite = 0;
    function store() { const r = storeRaw(); return (window.SC_dropMarked ? window.SC_dropMarked(r) : r); }
    function storeRaw() { try { const o = JSON.parse(localStorage.getItem('SC_Drawings') || '{}') || {};
        /* v3340 (Main 05:13): the same rule as the manager's store(): after a real edit in this session the boot seed may
           not feed any list, because the 200 ms recovery tick (b5.js:6059) saves this list straight back. */
        try { const sd = (window.SC_bootCopyAllowed && !window.SC_bootCopyAllowed()) ? null : window.SC_storeSeed;
            if (sd && sd.list && typeof sd.list === 'object') { if (!o.list) o.list = {};
                Object.keys(sd.list).forEach(function (k) { const a = o.list[k], b = sd.list[k];
                    if (!a || (((a.entities || []).length) < ((b.entities || []).length))) o.list[k] = b; });
                if (!o.current || !o.list[o.current]) o.current = sd.current || o.current; } } catch (_) { }
        return o; } catch (e) { return {}; } }
    function saveStore(s) {
        /* v3340 (Main 05:15): a record whose count and its array disagree cannot be written. The count is taken from the
           array in the same call, for every drawing in the list, so no caller - a timer, a merge, a stale list - can
           store a record that says one number and holds another. Big records keep their count in items with an empty
           array, so they are left as they are. */
        try {
            if (s && s.list && typeof s.list === 'object') {
                Object.keys(s.list).forEach(function (k) {
                    var r = s.list[k];
                    if (!r || r.big || !Array.isArray(r.entities)) return;
                    if (typeof r.items === 'number' && r.items !== r.entities.length) { r.items = r.entities.length; window.SC_cntFixed = (window.SC_cntFixed || 0) + 1; }
                });
            }
        } catch (_) { }
        /* v3334 (Main 03:31): no caller of saveStore may lower a stored record. Whatever list arrives, every drawing that
           is already stored keeps its stored copy when it holds more items, unless the board carries a real edit. */
        try {
            if (window.SC_dirty !== true && s && s.list && typeof s.list === 'object') {
                const _o = JSON.parse(localStorage.getItem('SC_Drawings') || 'null');
                if (_o && _o.list && typeof _o.list === 'object') {
                    Object.keys(_o.list).forEach(function (k) {
                        const a = _o.list[k], b = s.list[k];
                        if (!a) return;
                        if (!b) { s.list[k] = a; window.SC_storeKept = k; return; }
                        if (((a.entities || []).length) > ((b.entities || []).length)) { s.list[k] = a; window.SC_storeKept = k; }
                    });
                    if ((!s.current || !s.list[s.current]) && _o.current) s.current = _o.current;
                }
            }
        } catch (_) { }
        try { localStorage.setItem('SC_Drawings', JSON.stringify(s)); return true; } catch (e) { return false; } }
    function live() { try { return (typeof entities !== 'undefined' && entities && entities.length) ? entities : null; } catch (e) { return null; } }
    function bounds(ents) {
        var minE = Infinity, maxE = -Infinity, minN = Infinity, maxN = -Infinity, pts = 0, i, j, q, e;
        function pt(a, b) { if (a < minE) minE = a; if (a > maxE) maxE = a; if (b < minN) minN = b; if (b > maxN) maxN = b; pts++; }
        for (i = 0; i < ents.length; i++) {
            e = ents[i]; if (!e) continue;
            if (e.pts && e.pts.length) { for (j = 0; j < e.pts.length; j++) { q = e.pts[j]; if (q) pt(+q.e, +q.n); } }
            else if (e.p1 && e.p2) { pt(+e.p1.e, +e.p1.n); pt(+e.p2.e, +e.p2.n); }
            else if (e.type === 'point') { pt(+e.e, +e.n); }
            else if (e.c && e.r !== undefined) { pt(+e.c.e - +e.r, +e.c.n - +e.r); pt(+e.c.e + +e.r, +e.c.n + +e.r); }
        }
        return { pts: pts, minE: isFinite(minE) ? minE : null, maxE: isFinite(maxE) ? maxE : null,
                 minN: isFinite(minN) ? minN : null, maxN: isFinite(maxN) ? maxN : null };
    }
    function tick(force) {
      try {
        var ents = live(); if (!ents) return;
        var n = ents.length;
        var isBig = !!(window.SC_isBig && window.SC_isBig());
        var now = Date.now();
        if (!force && n === lastN && isBig === lastBig && (now - lastWrite) < 1500) return;
        lastN = n; lastBig = isBig; lastWrite = now;
        var s = store(), cur = s.current || '';
        var b = { pts: 0, minE: null, maxE: null, minN: null, maxN: null };
        try { b = bounds(ents); } catch (e) { }
        /* the record is written FIRST: nothing that comes after it can stop it from landing. */
        try {
            var d = { items: n, pts: b.pts, minE: b.minE, maxE: b.maxE, minN: b.minN, maxN: b.maxN,
                      big: isBig, ts: now, cur: cur, partial: !!(window.SC_importing) };
            if (!isBig) {
                d.entities = ents;
                d.layers = (typeof layers !== 'undefined' && layers) ? Array.from(layers) : [];
                d.unit = (window.SC_unitOf && window.SC_unitOf()) || 'meter';
            }
            /* v3264 (Main 18:31, criterion 3): this writer runs every 200 ms and never checked SC_dirty, so a fresh
               session wrote the board it had just loaded over a NEWER draft (4 unsaved items became 3). It writes only
               when this session has unsaved changes - the same rule the other recovery writer already uses. */
            if (!window.SC_recIgnored && window.SC_dirty !== false) localStorage.setItem(KEY, JSON.stringify(d));
        } catch (e) { window.SC_recoveryErr = 'rec:' + (e && e.message || e); }
        try {
            if (cur && s.list && s.list[cur]) {
                var rec = s.list[cur];
                /* v3333 (Main 03:13, blocking defect): this writer runs at boot (tick(true)) and every 200 ms, and it wrote the
                   LIVE board's count into the saved record. At boot the board can still be one item while the stored record
                   holds two, so the saved record shrank to 1 item (and rec.ents=0) at ~305 ms, in localStorage and
                   IndexedDB, while the recovery window was on screen (measured on v3332, 5/5). Two rules now hold here:
                   nothing is written before the boot/recovery question is settled, and a stored count is never lowered
                   unless this session carries a real edit (SC_dirty true). A real delete sets SC_dirty, so it still writes. */
                var _settled = (window.SC_dirty === true) || window.SC_recAnswered || (Date.now() - (window.SC_bootT0 || 0) > 6000);
                if (!_settled) return;
                if (typeof rec.items === 'number' && rec.items > n && window.SC_dirty !== true) return;
                if (rec.items !== n || rec.big !== isBig) {
                    /* v3340 (Main 05:15): this timer writes the RECOVERY copy only. It used to call saveStore here, which
                       saved the drawings list with the LIVE count on an unchanged entity array, so a record could say
                       1 item and hold two, and it landed 100 ms after an Undo. The durable record is written by Save
                       alone; the count and bounds below now serve only the big-store flush. */
                    rec.items = n; rec.big = isBig; rec.ents = 0; rec.ts = now;
                    rec.minE = b.minE; rec.maxE = b.maxE; rec.minN = b.minN; rec.maxN = b.maxN; rec.pts = b.pts;
                    if (isBig && window.SC_dwg && window.SC_dwg.bigStore && window.SC_dwg.bigStore.flush) {
                        try { window.SC_dwg.bigStore.flush(); } catch (e) { }
                    }
                }
            }
        } catch (e) { window.SC_recoveryErr = 'store:' + (e && e.message || e); }
      } catch (e) { window.SC_recoveryErr = 'tick:' + (e && e.message || e); }
    }
    function boot() { tick(true); setInterval(function () { tick(false); }, 200); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    window.SC_recoveryNow = function () { tick(true); };
})();


/* ===== v3238 (Main 00:09): prove the board is in the store before anyone is told the import finished.
   SC_bigEnsure(name, n) flushes the big store, reads the record back, and resolves true only when the stored entity
   count equals n. It retries for up to ~20 s, flushing again each round, so a slow pack/put still lands. */
(function () {
    function idbGet(name) {
        return new Promise(function (res, rej) {
            if (!window.indexedDB) return rej(new Error('no idb'));
            var r = indexedDB.open('sc_big', 1);
            r.onupgradeneeded = function () { try { r.result.createObjectStore('d'); } catch (e) { } };
            r.onsuccess = function () {
                try {
                    var tx = r.result.transaction('d', 'readonly'), q = tx.objectStore('d').get(name);
                    q.onsuccess = function () { var v = q.result || null; try { r.result.close(); } catch (e) { } res(v); };
                    q.onerror = function () { try { r.result.close(); } catch (e) { } rej(q.error); };
                } catch (e) { rej(e); }
            };
            r.onerror = function () { rej(r.error); };
        });
    }
    window.SC_bigEnsure = function (name, n) {
        return new Promise(function (resolve) {
            var tries = 0;
            function round() {
                try {
                    if (window.SC_dwg && window.SC_dwg.bigStore && window.SC_dwg.bigStore.flush) window.SC_dwg.bigStore.flush();
                } catch (e) { }
                idbGet(name).then(function (d) {
                    var got = (d && d.entities) ? d.entities.length : -1;
                    window.SC_bigStored = got;
                    if (got === n) return resolve(true);
                    if (++tries < 40) return setTimeout(round, 500);
                    resolve(false);
                }, function () { if (++tries < 40) return setTimeout(round, 500); resolve(false); });
            }
            round();
        });
    };
})();

/* ===== v3239 (Main 23:38): a label the bar's fit pass sized on its own keeps that size.
   Measured: SC_fitBars writes Measure at 8.75, then other passes (fittext's dockFit, b4's uniform-label pass, the
   containment pass) remove or overwrite it, so the label fell back to the bar's 10 px and stayed 2 px over its 43 px box.
   They now skip a label that carries data-sc-own-size; this keeps the number in place if anything still strips the inline
   value. It never fights a writer: it only restores the size when the inline value is missing or different. */
(function () {
    /* v3244 (Main 02:15): the save has absolute priority. While a big-store write or an import is in flight every
       label pass stands down; it resumes on the next tick after the write lands. Measured cause of the 1.1-2.0 s
       IndexedDB write tail on the formatting build: this 250 ms keeper running during the put. */
    try { window.SC_saveBusy = function () { try { return ((window.SC_bigSaving || 0) > 0) || !!window.SC_importing; } catch (e) { return false; } }; } catch (e) { }
    function keep() {
        try {
            var ls = document.querySelectorAll('#scDock .sc-dk-lb[data-sc-own-size]'), i, lb, own;
            for (i = 0; i < ls.length; i++) {
                lb = ls[i]; own = lb.getAttribute('data-sc-own-size');
                if (own && lb.style.getPropertyValue('font-size') !== own + 'px') lb.style.setProperty('font-size', own + 'px', 'important');
            }
        } catch (e) { }
    }
    function boot() { keep(); setInterval(function () { if (window.SC_saveBusy && window.SC_saveBusy()) return; keep(); }, 250); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* v3280 (dev 02:48): a Latin-only label inside the Arabic page was drawn in RTL order, so "2-Point Resection" read
   "Point Resection-2" (measured on v3279: the digit sat at x 254, right of the word at 199). unicode-bidi:plaintext did
   not settle it, so a Latin-only label is given dir="ltr" here - the label renders left to right while the row keeps its
   RTL place and its right alignment. No text is changed and no size moves. */
(function () {
    function fixLatin() {
        try {
            if (document.documentElement.getAttribute('dir') !== 'rtl') return;
            var sel = '#scStrip button, #scStrip .sc-k, .sc-hm-opt, #modalBody button, #modalBody .sc-chip, #modalBody .drop-btn, #scDock .sc-dk-lb, #scTopbar .sc-tb-lb, .sc-hm-btn, #cmdPrompt, #scTopbar button, #scTopbar span, button, .sc-chip, .sc-k';
            var els = document.querySelectorAll(sel);
            for (var i = 0; i < els.length; i++) {
                var e = els[i], t = (e.textContent || '').trim();
                if (!t || t.length > 80) continue;
                var hasAr = /[\u0600-\u06FF]/.test(t), hasLa = /[A-Za-z]/.test(t);
                if (hasLa && !hasAr) {
                    if (e.getAttribute('dir') !== 'ltr') { e.setAttribute('dir', 'ltr'); e.style.textAlign = 'right'; }
                } else if (e.getAttribute('dir') === 'ltr') { e.removeAttribute('dir'); e.style.textAlign = ''; }
            }
        } catch (_) { }
    }
    window.SC_fixLatinDir = fixLatin;
    var t = null, later = function () { clearTimeout(t); t = setTimeout(fixLatin, 120); };
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (_) { }
    window.addEventListener('load', function () { setTimeout(fixLatin, 400); setTimeout(fixLatin, 1500); });
    document.addEventListener('click', function () { setTimeout(fixLatin, 150); }, true);
})();

/* v3280 (dev 03:35): the isolate pass that wrote U+2066/U+2069 into every number was removed on the owner's order -
   control characters must never sit inside a text node (they travel into copies and exports). Direction isolation is done
   with CSS on the element that needs it, not with characters in the text. */

