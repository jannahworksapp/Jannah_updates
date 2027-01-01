/* v3415: a per-declaration JS cache in front of style.setProperty, so a value that is already written
   is not written again. Invalidated whenever cssText is assigned. Same values, same final state. */
(function () { try {
  var D = CSSStyleDeclaration.prototype, sp = D.setProperty;
  D.setProperty = function (k, v, p) {
    /* v4041 (Main 12:28, measured): the cache below keys on the last value this declaration wrote, so it misses a write
       that repeats a value some other writer put back, and it is dropped whenever cssText is assigned. A still screen was
       still paying 26 redundant writes in 10 s (z-index, measured with the selection tool and the quick row open) and the
       reviewer saw the same with transform. The declaration's OWN current value is compared first now: an identical value
       with an identical priority is a no-op, whoever wrote it last. The value on screen cannot change from this - the write
       that would have happened would have set exactly what is already there. */
    var cur = '';
    try { cur = this.getPropertyValue(k); } catch (e) { cur = ''; }
    if (cur === v && (this.getPropertyPriority(k) || '') === (p || '')) return;
    var c = this.__scC || (this.__scC = {}), key = k + '|' + (p || ''); if (c[key] === v) return; c[key] = v; return sp.call(this, k, v, p);
  };
  var d = Object.getOwnPropertyDescriptor(D, 'cssText');
  if (d && d.set) Object.defineProperty(D, 'cssText', { get: d.get, set: function (t) { this.__scC = null; d.set.call(this, t); }, configurable: true });
 } catch (e) { } })();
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
        const htp = (pts, hl, l, hs, col) => {
            const loops = [pts].concat((hl || [])).filter(lp => lp && lp.length >= 3);
            if (!loops.length) return false;
            if (!loops.every(lp => lp.every(p => p && isFinite(p.e) && isFinite(p.n)))) return false;
            const F = (hs && hs.F && hs.F.length) ? hs.F : ((hs && hs.l && hs.l.length) ? hs.l.map(q => ({ a: q.a || 0, ox: q.ox || 0, oy: q.oy || 0, dx: 0, dy: (q.sp || 1), d: [] })) : null);
            if (!F) return false;
            const dg = r => (r || 0) * 180 / Math.PI;
            o += g(0, 'HATCH') + g(8, l) + (col || '') + g(100, 'AcDbEntity') + g(100, 'AcDbHatch') + g(10, '0.0') + g(20, '0.0') + g(30, '0.0') + g(210, '0.0') + g(220, '0.0') + g(230, '1.0') + g(2, 'USER') + g(70, 0) + g(71, 0) + g(91, loops.length);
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
        const ht = (pts, hl, l, col) => {
            const loops = [pts].concat((hl || [])).filter(lp => lp && lp.length >= 3);
            if (!loops.length) return false;
            // v257 (6): a fill whose boundary has a bad coordinate (NaN / Infinity) must not be written as a corrupt HATCH, and it must
            // never be silent: ht returns false BEFORE writing anything and the caller raises the 3-or-more-point warning.
            if (!loops.every(lp => lp.every(p => p && isFinite(p.e) && isFinite(p.n)))) return false;
            o += g(0, 'HATCH') + g(8, l) + (col || '') + g(100, 'AcDbEntity') + g(100, 'AcDbHatch') + g(10, '0.0') + g(20, '0.0') + g(30, '0.0') + g(210, '0.0') + g(220, '0.0') + g(230, '1.0') + g(2, 'SOLID') + g(70, 1) + g(71, 0) + g(91, loops.length);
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
            else if ((e.type === 'pline' || e.type === 'rect') && e.pts && e.pts.length >= 2) { lw(e.pts, e.closed || e.type === 'rect', l, e); if (e.hatch && e.hatch.s) { if (e.pts.length < 3 || (e.hl || []).concat([e.pts]).every(lp => !lp || lp.length < 3)) { NEUT['fill without area (fewer than 3 points)'] = (NEUT['fill without area (fewer than 3 points)'] || 0) + 1; nNeut++; } else if (!ht(e.pts, e.hl, l, _col)) { SKIP['fill that could not be written'] = (SKIP['fill that could not be written'] || 0) + 1; nSkip++; } }
            else if (e.hatch && !e.hatch.s) { if (!htp(e.pts, e.hl, l, e.hatch, _col)) { NEUT['patterned fill with no readable pattern'] = (NEUT['patterned fill with no readable pattern'] || 0) + 1; nNeut++; } else nPat++; } }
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
    /* v3432: HATCH is a record this reader now keeps (the expander writes one for a boundary it can fill and parseDXF turns
       it into a closed filled polyline), so it is not reported as NOT IMPORTED. */
    const SUP = { POINT: 1, LINE: 1, CIRCLE: 1, ARC: 1, LWPOLYLINE: 1, POLYLINE: 1, VERTEX: 1, SEQEND: 1, TEXT: 1, MTEXT: 1, HATCH: 1 };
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
            /* v3780: reads the shared pair scan (already trimmed the same way) instead of splitting the file a third time. */
            const _sc2 = window.SC_dxfScan(String(raw)); let inEnt = false, bulge = 0, ck = ''; const skip = {};
            for (let i = 0; i < _sc2.n; i++) {
                const c = _sc2.codes[i], v = _sc2.vals[i].trim();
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

    function readPairs(raw) {
        /* v3780: the fourth split of the same file is gone - the shared scan supplies the pairs. Codes 1 and 3 keep their
           spaces exactly as before; every other value is trimmed exactly as before. */
        const _sc = window.SC_dxfScan(raw), P = [];
        for (let i = 0; i < _sc.n; i++) { const c = _sc.codes[i], rv = _sc.vals[i]; P.push([c, (c === 1 || c === 3) ? rv : rv.trim()]); }
        return P;
    }
    function records(P, a, b) {
        const R = []; let i = a;
        const one = () => { const s = i; i++; while (i < b && P[i][0] !== 0) i++; return { t: P[s][1], p: P.slice(s, i) }; };
        while (i < b) {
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

    function expand(raw) {
        const P = readPairs(raw), notes = { unsup: {}, conv: {}, err: [] };
        let eS = -1, eE = -1, bS = -1, bE = -1;
        for (let i = 0; i + 1 < P.length; i++) {
            if (P[i][0] === 0 && P[i][1] === 'SECTION' && P[i + 1][0] === 2) {
                const nm = P[i + 1][1]; let j = i + 2; while (j < P.length && !(P[j][0] === 0 && P[j][1] === 'ENDSEC')) j++;
                if (nm === 'ENTITIES' && eS < 0) { eS = i + 2; eE = j; } else if (nm === 'BLOCKS' && bS < 0) { bS = i + 2; bE = j; }
            }
        }
        if (eS < 0) return null;
        const top = records(P, eS, eE);
        if (!top.some(r => NEW[r.t])) return null;
        const blocks = {};
        if (bS >= 0) {
            let cur = null;
            records(P, bS, bE).forEach(r => {
                if (r.t === 'BLOCK') { cur = { name: g1(r, 2, ''), base: { x: gn(r, 10, 0), y: gn(r, 20, 0), z: gn(r, 30, 0) }, ents: [] }; blocks[cur.name.toUpperCase()] = cur; }
                else if (r.t === 'ENDBLK') cur = null;
                else if (cur) cur.ents.push(r);
            });
        }
        const out = [], add = s => out.push(s), cnt = (m, k) => { m[k] = (m[k] || 0) + 1; };
        const hd = lay => '8\n' + lay + '\n';
        const eLine = (a, b, lay, col) => add('0\nLINE\n' + hd(lay) + col + '10\n' + S(a.x) + '\n20\n' + S(a.y) + '\n30\n' + S(a.z || 0) + '\n11\n' + S(b.x) + '\n21\n' + S(b.y) + '\n31\n' + S(b.z || 0) + '\n');
        const ePoint = (a, lay, col, code) => add('0\nPOINT\n' + hd(lay) + col + '10\n' + S(a.x) + '\n20\n' + S(a.y) + '\n30\n' + S(a.z || 0) + '\n' + (code ? '1\n' + String(code).replace(/[\r\n]+/g, ' ') + '\n' : ''));
        const eCircle = (c, r, lay, col) => add('0\nCIRCLE\n' + hd(lay) + col + '10\n' + S(c.x) + '\n20\n' + S(c.y) + '\n30\n' + S(c.z || 0) + '\n40\n' + S(r) + '\n');
        const eArc = (c, r, a0, a1, lay, col) => add('0\nARC\n' + hd(lay) + col + '10\n' + S(c.x) + '\n20\n' + S(c.y) + '\n30\n' + S(c.z || 0) + '\n40\n' + S(r) + '\n50\n' + S(a0) + '\n51\n' + S(a1) + '\n');
        const ePl = (pts, closed, lay, col, bul) => {
            if (pts.length < 2) return;
            let s = '0\nLWPOLYLINE\n' + hd(lay) + col + '90\n' + pts.length + '\n70\n' + (closed ? 1 : 0) + '\n';
            pts.forEach((p, i) => { s += '10\n' + S(p.x) + '\n20\n' + S(p.y) + '\n30\n' + S(p.z || 0) + '\n'; if (bul && bul[i]) s += '42\n' + S(bul[i]) + '\n'; });
            add(s);
        };
        /* TEMP SWITCH (Main 23 Dec 13:50, until Mando decides whether a hatch PATTERN is drawn):
           false = every hatch on the board is a SOLID fill, exactly as before v3785 - the pattern still travels on the
           shape (hatch.p) and is never drawn. Flip it to true to let the renderer draw the pattern; nothing else changes. */
        window.SC_HATCH_DRAW_PATTERN_TEMP = window.SC_HATCH_DRAW_PATTERN_TEMP || true;
        const eHatch = (pts, lay, col, pat, holes) => {
            if (!pts || pts.length < 3) return;
            /* v3805 (reviewer on v3804, Main 07:12): one HATCH may carry several boundary paths - the first is the boundary
               and the rest are islands (holes). They are written back as 91:n with one 92 path each, never as separate
               hatches, so the reader can keep them together and the renderer's evenodd fill cuts the islands out. */
            const _loops = [pts].concat((holes || []).filter(h => h && h.length >= 3));
            let s = '0\nHATCH\n' + hd(lay) + col;
            const _patOk = !!(pat && (pat.l && pat.l.length || pat.n));
            if (_patOk) s += '2\n' + String(pat.n || 'USER').replace(/[\r\n]+/g, ' ') + '\n70\n' + (pat.solid ? 1 : 0) + '\n71\n0\n91\n' + _loops.length + '\n';
            _loops.forEach(lp => { s += '92\n1\n72\n0\n73\n1\n93\n' + lp.length + '\n'; lp.forEach(p => { s += '10\n' + S(p.x) + '\n20\n' + S(p.y) + '\n'; }); s += '97\n0\n'; });
            /* v3756 (Main 23 Dec 03:08): the pattern was thrown away here - only the boundary points were written back, so a
               patterned HATCH reached the reader with no pattern at all and could only ever be drawn as an outline. The
               name and every pattern definition line now travel with the boundary. Drawing them is NOT enabled: the reader
               keeps them on the shape (hatch.p) and the renderer ignores them until the owner decides. */
            if (_patOk) {
                if (pat.l && pat.l.length) {
                    s += '75\n0\n76\n1\n52\n0.0\n41\n0.0\n77\n0\n78\n' + pat.l.length + '\n';
                    pat.l.forEach(r => { s += '53\n' + S(r.a) + '\n43\n' + S(r.bx) + '\n44\n' + S(r.by) + '\n45\n' + S(r.ox) + '\n46\n' + S(r.oy) + '\n79\n' + (r.d ? r.d.length : 0) + '\n'; (r.d || []).forEach(v => { s += '49\n' + S(v) + '\n'; }); });
                }
                s += '97\n0\n';
            }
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
                    /* v3756 (Main 23 Dec 03:08): read the pattern definition before the boundary paths (2 = pattern name,
                       70 = solid flag, 53/43/44/45/46/79/49 = one line of the pattern) so it can travel with the shape
                       instead of being dropped. Nothing is drawn from it yet. */
                    /* v3785 (Main 23 Dec 13:50, data loss): the pattern was never read because every code here was compared to a
                       STRING while the pair list holds NUMBERS (b5.js:224 P.push([c, ...]), c = _sc.codes[i]). p.n stayed ''
                       and p.l stayed empty, so eHatch wrote the boundary back with no pattern at all. Codes are numbers now. */
                    const _pat = (() => {
                        /* v3791 (measured 23 Dec 17:31 on the live board): a real AutoCAD HATCH writes its pattern definition
                           AFTER the boundary paths (75/76/52/41/77, then 78 = line count, then 53/43/44/45/46/79/49, then 98),
                           not before 91 as v3756 assumed. The old scan stopped at the first 91, so p.l stayed empty on every
                           patterned hatch and the pattern was lost again. The whole record is scanned now; collection starts
                           at 78 and stops at 98, so a boundary's own 43/44/45/46 is never mistaken for a pattern line. */
                        const p = { n: '', solid: false, l: [] }; let cur = null, inPat = false, saw78 = false;
                        for (let j = 0; j < q.length; j++) { const c = q[j][0], v = q[j][1];
                            if (c === 2 && !p.n) { p.n = String(v || '').trim(); continue; }
                            if (c === 70 && !saw78) { p.solid = parseInt(v, 10) === 1; continue; }
                            if (c === 78) { saw78 = true; inPat = true; continue; }
                            if (c === 98) { inPat = false; cur = null; continue; }
                            if (!inPat) continue;
                            if (c === 53) { cur = { a: fl(v), bx: 0, by: 0, ox: 0, oy: 0, d: [] }; p.l.push(cur); }
                            else if (cur) { if (c === 43) cur.bx = fl(v); else if (c === 44) cur.by = fl(v); else if (c === 45) cur.ox = fl(v); else if (c === 46) cur.oy = fl(v); else if (c === 49) cur.d.push(fl(v)); }
                        } return p; })();
                    while (i < q.length && q[i][0] !== 91) i++;
                    const nPaths = i < q.length ? parseInt(q[i][1], 10) : 0; i++;
                    const _paths = []; /* v3805: every boundary path of THIS hatch, kept together */
                    for (let pI = 0; pI < nPaths && i < q.length; pI++) {
                        while (i < q.length && q[i][0] !== 92) i++; if (i >= q.length) break;
                        const _pStart = i + 1;
                        const typ = parseInt(q[i][1], 10); i++; const pts = []; let closed = true;
                        const _polyData = i < q.length && (q[i][0] === 72 || q[i][0] === 73);
                        if ((typ & 2) && !_polyData) { refused++; cnt(notes.unsup, 'HATCH (polyline flag but edge data)'); continue; } // v263c: a file that contradicts itself is refused, never drawn as a 0,0 boundary
                        if (_polyData) {
                            let hb = 0; const vs = [];
                            while (i < q.length && q[i][0] !== 93) { if (q[i][0] === 72) hb = parseInt(q[i][1], 10); if (q[i][0] === 73) closed = parseInt(q[i][1], 10) !== 0; i++; }
                            const nv = i < q.length ? parseInt(q[i][1], 10) : 0; i++;
                            for (let k = 0; k < nv && i < q.length; k++) { const v = { x: 0, y: 0, z, b: 0 }; if (q[i][0] === 10) { v.x = fx * fl(q[i][1]); i++; } if (i < q.length && q[i][0] === 20) { v.y = fl(q[i][1]); i++; } if (hb && i < q.length && q[i][0] === 42) { v.b = fx * fl(q[i][1]); i++; } vs.push(v); }
                            if (vs.length >= 3) { _paths.push(vs.map(v => ap(M, v))); } else if (vs.length >= 2) { emitPoly(vs, closed, M, lay, col); nl++; }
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
                            /* v3786: a HATCH path that carries an EDGE count and then a VERTEX LIST (93 <n> + n x 10/20),
                               which the edge reader turns into two points, left the fill as a bare 2-point polyline. Only when
                               the normal parse gives fewer than 3 points: read the last 93 <n> list in this path as the boundary. */
                            if (pts.length < 3) {
                                let _fb = null;
                                for (let j = _pStart; j < q.length && q[j][0] !== 92; j++) {
                                    if (q[j][0] !== 93) continue;
                                    const nv2 = parseInt(q[j][1], 10), vs2 = []; let k2 = j + 1;
                                    for (let t = 0; t < nv2 && k2 < q.length; t++) {
                                        if (q[k2][0] !== 10) break;
                                        const v2 = { x: fx * fl(q[k2][1]), y: 0, z }; k2++;
                                        if (k2 < q.length && q[k2][0] === 20) { v2.y = fl(q[k2][1]); k2++; }
                                        vs2.push(v2);
                                    }
                                    if (vs2.length >= 3) _fb = vs2;
                                }
                                if (_fb) { pts.length = 0; _fb.forEach(v => pts.push(v)); }
                            }
                            if (pts.length >= 3) { _paths.push(pts.map(p => ap(M, p))); } else if (pts.length >= 2) { emitSampled(pts, true, M, lay, col); nl++; }
                        }
                    }
                    if (_paths.length) { eHatch(_paths[0], lay, col, _pat, _paths.slice(1)); nl++; }
                    if (nl) cnt(notes.conv, 'HATCH (filled)'); else if (!refused) cnt(notes.unsup, 'HATCH (no boundary)');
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

        top.forEach(r => {
            if (NEW[r.t]) { try { leaf(r, I(), null, 0); } catch (e) { notes.err.push(r.t); } }
            else add(r.all.map(q => q[0] + '\n' + q[1] + '\n').join(''));
        });
        const w = a => a.map(q => q[0] + '\n' + q[1] + '\n').join('');
        return { raw: w(P.slice(0, eS)) + out.join('') + w(P.slice(eE)), notes: notes };
    }
    window.SC_dxfExpand = expand;

    const inner = window.parseDXF;
    if (typeof inner !== 'function') return;
    window.parseDXF = function (raw) {
        let ex = null;
        try { ex = (typeof raw === 'string') ? expand(raw) : null; } catch (e) { ex = null; try { if (window.SC_toast) window.SC_toast('DXF: block/spline/hatch expansion failed, those items were not imported (' + (e && e.message) + ')'); } catch (_) { } }
        const r = inner.call(this, ex ? ex.raw : raw);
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
    /* v3756 (Main 23 Dec 03:18): the conversion toast read "... converted to metres (every number multiplied by 0.001)" with the
       English unit name inside the Arabic sentence ("millimetres"). The unit name is now Arabic in the Arabic interface; the
       English interface keeps the English name. Wording and numbers are unchanged. */
    window.SC_unitAr = window.SC_unitAr || function (n) { return ({ inches: 'بوصة', feet: 'قدم', miles: 'ميل', millimetres: 'ملليمتر', millimeters: 'ملليمتر', centimetres: 'سنتيمتر', centimeters: 'سنتيمتر', metres: 'متر', meters: 'متر', kilometres: 'كيلومتر', kilometers: 'كيلومتر', yards: 'يارد', decimetres: 'دسيمتر', decimeters: 'دسيمتر', 'US survey feet': 'قدم مساحي أمريكي' })[String(n || '').toLowerCase()] || n; };
    const UF = { 1: [0.0254, 'inches'], 2: [0.3048, 'feet'], 3: [1609.344, 'miles'], 4: [0.001, 'millimetres'], 5: [0.01, 'centimetres'], 6: [1, 'metres'], 7: [1000, 'kilometres'], 10: [0.9144, 'yards'], 14: [0.1, 'decimetres'], 21: [1200 / 3937, 'US survey feet'] };
    window.SC_unitFactors = UF;
    const KEYS = { e: 1, n: 1, z: 1, radius: 1, h: 1 };
    /* v4062 (Main 22:09, item أ): the unit walk built an Object.keys() array for every object it visited - 51,854 of
       them on the 12.7 MB board (measured 6,309 KB of garbage, and it is the 3rd biggest allocation site in the open).
       for..in walks the same keys in the same order with no array. The multiplication and the values are untouched. */
    function sc(o, f) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(x => sc(x, f)); return; } for (const k in o) { const v = o[k]; if (KEYS[k] && typeof v === 'number') o[k] = v * f; else if ((k === 'p1' || k === 'p2' || k === 'center' || k === 'pts') && v && typeof v === 'object') sc(v, f); } }
    window.SC_scaleEntitiesToMetres = function (list, f) { list.forEach(e => sc(e, f)); };
    const inner = window.parseDXF; if (typeof inner !== 'function') return;
    window.parseDXF = function (raw) {
        let code = null; try { if (typeof raw === 'string') { const m = /\$INSUNITS\s*[\r\n]+\s*70\s*[\r\n]+\s*(-?\d+)/.exec(raw); if (m) code = parseInt(m[1], 10); } } catch (_) { }
        const before = entities.length;
        const r = inner.apply(this, arguments);
        try {
            const u = code != null ? UF[code] : null;
            if (u) {
                const f = u[0];
                if (f !== 1) {
                    window.SC_scaleEntitiesToMetres(entities.slice(before), f);
                    const fs = String(+f.toPrecision(10));
                    try { if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText += ' | UNITS: ' + u[1] + ' converted to metres (x' + fs + ')'; } catch (_) { }
                    setTimeout(function () { try { const _isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar'; if (window.SC_toast) window.SC_toast(window.SC_tv('This file was in {unit}. It was converted to metres (every number multiplied by {f}). Nothing else changed.', { unit: _isAr && window.SC_unitAr ? window.SC_unitAr(u[1]) : u[1], f: fs }), 9000); } catch (_) { } }, 1500);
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
/* v3512: the legacy system buttons (OPEN/IMPORT/EXPORT/DATA/SETTINGS/HELP/LAYERS/ALL/0.000m) are hidden by a rule
   scoped to .sc-shell, so on a device whose shell wrapper does not match they came back on top of the new toolbar
   (owner, 19 Dec: 'the top row overlaps old icons'). The rule is unscoped now: a button that carries sc-hide is
   hidden wherever it is, which is what the class already meant. Nothing that is visible today changes. */
.sys-btn.sc-hide{display:none!important}
/* v3513 (owner order 4: 'the drawing goes far away'): the ribbon container and the prompt text are display-only, but
   they carried pointer-events:auto, so a tap on them never reached the canvas: the point was dropped in silence and the
   NEXT tap became point 1, which is why a line could land hundreds of pixels from the finger. Measured at 412x891 on the
   50,430-item board: 3 of 10 taps were swallowed and the four finished lines landed 294.70 / 191.50 / 427.55 / 147.65 px
   from the finger, while the pair whose taps both landed measured 0.00 / 0.00 px. The container and the prompt text are
   transparent to touch now; every real control in them (buttons, inputs, the coordinate readout, the zone chip, the snap
   chip) keeps pointer-events:auto, so nothing that can be tapped today stops working. Nothing visible changes. */
.top-ribbon{pointer-events:none!important}
.top-ribbon button,.top-ribbon input,.top-ribbon select,.top-ribbon textarea,.top-ribbon .sys-btn,.top-ribbon #coordDisplay,.top-ribbon #scZoneChip,.top-ribbon #snapStatus,.top-ribbon #scAppBar{pointer-events:auto!important}
#scCmdBar{pointer-events:none!important}
#scCmdBar input,#scCmdBar button{pointer-events:auto!important}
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
            '<button id="scbFile"><b>'+(window.SC_ico||(()=>''))('folder')+'</b>ملف<br>File</button><button id="scbSet"><b>'+(window.SC_ico||(()=>''))('gear')+'</b>إعدادات<br>Settings</button>' +
            '<button id="scbHelp"><b>'+(window.SC_ico||(()=>''))('book')+'</b>ملاحظات<br>Notes</button></div>');
        const grp = rib.querySelector('.sys-group');
        const tt = { scbFile: 'ملف / File', scbSet: 'إعدادات / Settings', scbHelp: 'ملاحظات / Notes' };
        ['scbFile','scbHelp','scbSet'].forEach(id => { const b0 = bar.querySelector('#' + id); if (b0) bar.appendChild(b0); });
        bar.querySelectorAll('button').forEach(b => { b.title = tt[b.id] || ''; b.setAttribute('aria-label', b.title); grp.appendChild(b); });
        grp.querySelectorAll('.sys-btn').forEach(b => { if (/zoomExtents|cyclePrecision/.test(b.getAttribute('onclick') || '')) b.classList.add('sc-hide'); });
        rib.insertBefore(bar, rib.firstChild); bar.style.display = 'none';
        const items = [['📂', 'فتح ملف', 'Open File', () => SC_openFile()], ['⬇', 'استيراد', 'Import', () => openDynamicModal('import')], ['⬆', 'تصدير', 'Export', () => openDynamicModal('export')],
        ['💾', 'حفظ المشروع / البيانات', 'Save / Data', () => openDynamicModal('data')]];
        const menu = el('<div id="scFileMenu"></div>');
        items.forEach(i => { const d = el('<div class="it"><span style="width:28px;text-align:center;font-size:18px">' + i[0] + '</span><div><div class="ar">' + i[1] + '</div><div class="en">' + i[2] + '</div></div></div>'); d.onclick = () => { menu.style.display = 'none'; { const fb = document.getElementById('scbFile'); if (fb) fb.classList.remove('on'); }; i[3](); }; menu.appendChild(d); });
        document.body.appendChild(menu);
        const qq = id => grp.querySelector(id);
        qq('#scbFile').onclick = () => { const on = menu.style.display !== 'block'; menu.style.display = on ? 'block' : 'none'; qq('#scbFile').classList.toggle('on', on); const sm = document.getElementById('scSetMenu'); if (sm) { sm.style.display = 'none'; qq('#scbSet').classList.remove('on'); } };
        const smenu = el('<div id="scSetMenu" class="scm"></div>'); smenu.style.cssText = 'position:fixed;left:6px;right:6px;top:52px;z-index:120;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';
        const sitems = [['⚙', 'إعدادات', 'Settings', () => (window.SC_openSettingsPage ? SC_openSettingsPage() : openDynamicModal('settings'))], ['⟳', 'تحديث التطبيق', 'Update app (v' + String(window.SC_VERSION || '').replace(/^v/, '') + ')', () => window.SC_openVersion && SC_openVersion()], ['📱', 'تطبيق أندرويد', 'Android App', () => { location.href = 'app.html'; }], ['⏻', 'خروج', 'Exit', () => window.SC_askExit && SC_askExit()]];
        sitems.forEach(i => { const d = el('<div class="it"><span style="width:28px;text-align:center;font-size:18px">' + i[0] + '</span><div><div class="ar">' + i[1] + '</div><div class="en">' + i[2] + '</div></div></div>'); d.style.cssText = 'display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;margin:4px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3'; d.querySelector('.ar').style.cssText = 'font-size:14px;direction:rtl'; d.querySelector('.en').style.cssText = 'font-size:11px;color:#8b949e'; d.onclick = () => { smenu.style.display = 'none'; qq('#scbSet').classList.remove('on'); i[3](); }; smenu.appendChild(d); });
        document.body.appendChild(smenu);
        /* v3893 (Main 26/12, dead-button item "closing Settings"): the gear menu could only be closed by choosing one of
           its rows - a tap anywhere outside it and the Escape key both left it open. A tap outside the menu, or Escape,
           now closes it. Behaviour only: the menu, its rows, its place and its look are untouched. */
        try {
            const _closeSet = () => { try { if (smenu.style.display === 'block') { smenu.style.display = 'none'; qq('#scbSet').classList.remove('on'); } } catch (_) { } };
            const _outside = t => { try { if (!t) return true; if (smenu.contains(t)) return false; if (t.closest && t.closest('#scbSet')) return false; return true; } catch (_) { return false; } };
            /* the tap that closes the menu must not also reach the board: it used to close the menu and select on the
               board in the same gesture, which showed a "nothing at this point" toast behind the closing menu. */
            const _swallow = e => { try { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } catch (_) { } };
            document.addEventListener('pointerdown', e => { if (smenu.style.display === 'block' && _outside(e.target)) { _closeSet(); _swallow(e); } }, true);
            document.addEventListener('touchstart', e => { if (smenu.style.display === 'block' && _outside(e.target)) { _closeSet(); _swallow(e); } }, true);
            document.addEventListener('keydown', e => { if (e.key === 'Escape' || e.keyCode === 27) _closeSet(); }, true);
        } catch (_) { }
        qq('#scbSet').onclick = () => { const on = smenu.style.display !== 'block'; smenu.style.display = on ? 'block' : 'none'; qq('#scbSet').classList.toggle('on', on); menu.style.display = 'none'; qq('#scbFile').classList.remove('on'); };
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
  '.fab-container .fab-btn{min-height:34px!important;width:40px!important;padding:2px!important;font-size:9px!important;border-radius:7px!important;position:relative;line-height:1.1}',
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
    const b=document.createElement('button');b.className='fab-btn';b.id='scFabGps';b.innerHTML='<span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><g stroke="#3fb950"><circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></g><circle cx="12" cy="12" r="1.6" fill="#3fb950" stroke="none"/></svg></span><span class="lb" data-no-i18n="1">GPS</span>';
    const isOn=()=>typeof gpsWatchId!=='undefined'&&gpsWatchId!==null;
    const hasFix=()=>isOn()&&typeof liveGpsPos!=='undefined'&&!!liveGpsPos;
    const upd=()=>{const on=isOn(),fix=hasFix();
      /* v3755 (owner order 14 Dec, 'stop every icon from shaking'; measured 23 Dec 02:21): this timer ran the whole DOM
         writer every 500 ms even when nothing had changed - it removed data-ar-shown (the flag that keeps the ::after
         Arabic line off) and re-wrote the label, so the tile blinked once every two ticks: two shots 250 ms apart differed
         by 2,156 px inside x 257-278 / y 63-83, the label box, with no touch and no toggle. The state is now the guard:
         nothing is written while on/fix/language are the same, so the label is still and still shows the real state.
         Same text, same colours, same size, same place. */
      /* v3796: the icon's colour is re-asserted on every tick (it writes only when the value differs) because another pass
         repaints this icon with the lit colour, which would otherwise undo the dim state the moment the state guard closes. */
      const _icEl=b.querySelector('.ic');const _sv=_icEl&&_icEl.querySelector('svg');
      if(_sv){const _col=on?'#ff8a8a':'#6e7681'; /* lit = the colour the icon already carries, dim = the app's muted grey */const _g=_sv.querySelector('g');if(_g&&_g.getAttribute('stroke')!==_col)_g.setAttribute('stroke',_col);
        const _dot=_sv.querySelector('circle[fill]');if(_dot&&_dot.getAttribute('fill')!==_col)_dot.setAttribute('fill',_col);}
      {const _arUIx=(function(){try{return document.documentElement.getAttribute('data-sc-lang')==='ar'||localStorage.getItem('sc_lang')==='ar';}catch(e){return false;}})();
      /* v3796: the word is re-asserted every tick too (a write only when it differs): the i18n pass translates the tile's
         initial text after the first tick and the state guard would otherwise leave that translation on the tile. */
      try{const _lb0=b.querySelector('.lb');if(_lb0){const _arNow=_arUIx;
        const _t0=_arNow?'\u0627\u0644\u0645\u0648\u0642\u0639':'GPS';if((_lb0.textContent||'').trim()!==_t0)_lb0.textContent=_t0;}}catch(e){}
      const _st=on+'|'+fix+'|'+(document.documentElement.getAttribute('data-sc-lang')||'');if(upd.__st===_st)return;upd.__st=_st;
      /* v3796 (owner 24 Dec 05:29: 'delete the word OFF completely and let the icon be a lit colour and a dim colour'): the tile
         no longer carries a state word in either language - it reads GPS / \u0627\u0644\u0645\u0648\u0642\u0639 in every state - and the state shows on
         the icon: the lit colour while GPS is running, the muted colour while it is off. Tile size, place and the label size are
         untouched. */
      const lb=b.querySelector('.lb');const _enTxt='GPS';const _arTxt='\u0627\u0644\u0645\u0648\u0642\u0639';
      /* v3623 (Main 20:06): this timer used to write the English back into the label every 500 ms. In Arabic the label is
         marked data-ar-shown (which switches its ::after off) while the English child is hidden by [data-sc-ar-only] .sc-en,
         so the tile showed no text at all. In Arabic the timer now writes the Arabic into the label itself and leaves no
         second-language line on a 28 px label. The wording is unchanged. */
      if(_arUIx){const _se=lb.querySelector('.sc-en');if(_se)_se.remove();
        if(lb.hasAttribute('data-sc-ar-only'))lb.removeAttribute('data-sc-ar-only');
        if(_arTxt&&lb.getAttribute('data-ar')!==_arTxt&&!_arUIx)lb.setAttribute('data-ar',_arTxt); /* v3755: in Arabic the pass owns data-ar (it strips it); writing it here made the tile blink */
        if(lb.hasAttribute('data-ar-shown'))lb.removeAttribute('data-ar-shown');
        if(_arTxt&&lb.textContent!==_arTxt){lb.textContent=_arTxt;
        /* v3623: the Arabic label painted outside the 42 px tile and crossed into the status row. It now wraps on two tight
             lines inside its own box (9 px, line-height 1, overflow hidden). Tile size, place, colour and wording unchanged. */
          if(lb.style.getPropertyValue('overflow')!=='hidden')lb.style.setProperty('overflow','hidden','important');
          if(lb.style.getPropertyValue('line-height')!=='1')lb.style.setProperty('line-height','1','important');
          if(parseFloat(getComputedStyle(lb).fontSize)>9)lb.style.setProperty('font-size','9px','important');
        }}
      else{const _en=lb.querySelector('.sc-en');if(_en){if(_en.textContent!==_enTxt)_en.textContent=_enTxt;}else if(lb.textContent!==_enTxt){lb.textContent=_enTxt;}}if(!_arUIx&&_arTxt&&lb.getAttribute('data-ar')!==_arTxt){lb.setAttribute('data-ar',_arTxt);lb.dataset.ar0=_arTxt;}}const col=!on?'#6e7681':(fix?'#3fb950':'#d29922');const st=!on?'off':(fix?'on':'wait');if(b.dataset.gs!==st){b.dataset.gs=st;const P=(k,v)=>b.style.setProperty(k,v,'important');const C={off:['#080b10','#30363d','#6e7681','#ff8a8a'],on:['#1f7a3a','#3fb950','#ffffff','#ffffff'],wait:['#7a5a10','#d29922','#ffffff','#ffe9a8']}[st];P('background',C[0]);P('border-color',C[1]);P('color',C[2]);b.style.boxShadow=st==='on'?'0 0 10px rgba(63,185,80,.55)':'none';const g=b.querySelector('svg g');if(g)g.setAttribute('stroke',C[3]);const dot=b.querySelector('svg circle[fill]');if(dot)dot.setAttribute('fill',C[3]);}
    const ic=b.querySelector('.ic');if(ic&&ic.dataset.t!=='1'){ic.dataset.t='1';ic.style.setProperty('line-height','0','important');ic.style.setProperty('margin-bottom','2px','important');const sv=ic.querySelector('svg');if(sv){sv.setAttribute('width','18');sv.setAttribute('height','18');}}
    /* v3799: this block sat outside the scope of 'lb' (declared inside the v3796 block above, which closes before this line), so every tick threw "lb is not defined" (measured on live v3798: b5.js:770, twice a second) and the block never ran. Its only effect was to resize the tile label to 9.5 px, and the label has carried the 9 px rule from v3623 since v3796 - so the dead block is removed instead of revived: the tile looks exactly as it does today and the console error is gone. */};
    setInterval(upd,500);
    let menu=null;const closeMenu=()=>{if(menu){menu.remove();menu=null;}};
    const say2=m=>{try{cmdPrompt.innerText=m;}catch(e){}};
    const act={
      ON:()=>{if(isOn()){say2(hasFix()?'GPS already ON':'GPS ON: waiting for a fix');}else{toggleOfflineGPS();}},
      OFF:()=>{if(isOn())toggleOfflineGPS();else say2('GPS already OFF');},
      GO:()=>{if(!isOn()){say2('GPS is OFF: choose ON first');return;}if(!hasFix()){say2('GPS ON: waiting for a fix, nothing to go to yet');return;}centerOnPoint(liveGpsPos.e,liveGpsPos.n,2);render();say2('GO: view centered on your GPS position');}
    };
    b.onclick=ev=>{ev.stopPropagation();if(menu){closeMenu();return;}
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
/* v3554b: the name block (command name + description + finish hint) is 2 lines in some commands and empty in others, so the bar's
   own height changed by 8.5 px between them; with its bottom pinned to the tab strip the whole bar moved up 8.5 px the moment a
   command with a description was armed. The name block now keeps the height it has when it is full (4.7727em = the measured 2-line
   block at 11 px), so the bar's box never changes height and never moves. The full (options-open) state is pixel-identical: same bar
   box, same name block, same button sizes, positions and texts. */ 
'#scOptBar{min-height:60.5px!important}',
'#scOptBar button,#scOptBar .sc-opt-btn{min-height:44px!important;min-width:44px!important;padding:2px 7px!important;font-size:10.5px!important;border-radius:6px!important}',
'#scOptBar .sc-opt-cancel{min-width:44px!important}#scOptBar .sc-opt-coll{min-width:44px!important}',
/* v3513 (reviewer matrix, 19 Dec): in the running-command state the option row's buttons were laid out past the row's
   box and painted over the collapse button - 'Point ID' x the arrow = 1,848 px2 at 320, 'Dist+Az' x the arrow = 1,760 px2
   at 360. The row is a scroller (4 x 44 px cannot fit in 90 px) but it was not clipping its own content, so the buttons
   showed outside it. The row clips now and the two fixed controls (cancel, collapse) sit above it in z-order; no size,
   no position and no gap of any button changes. */ 
'#scOptBar{overflow:hidden!important}',
'#scOptBar .sc-opt-row{overflow:auto!important;overflow-y:hidden!important;min-width:0!important;flex:1 1 0!important;position:relative;z-index:1}',
'#scOptBar .sc-opt-coll,#scOptBar .sc-opt-cancel,#scOptBar .sc-opt-fin{position:relative;z-index:3}',
/* v3513: the collapse arrow sat AFTER the scroller, so at 320/360 the scrolled-out 'Point ID' / 'Dist+Az' were laid out
   on top of it (1,848 / 1,760 px2). The arrow moves to the LEFT end, next to the cancel X (order only - same size, same
   style, same behaviour): the scroller then ends the bar and nothing can be laid out over it. */
'#scOptBar .sc-opt-coll{order:-3!important}',
'#scOptBar.collapsed{left:auto!important;right:6px!important}',
'.sc-opt-on #scKpChip{display:none!important}',
'.sc-opt-on .fab-container,.sc-opt-on #btnLocate{transition:none}'].join('');document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent='body:has(#universalModal[style*="display: block"]) #scToastHost{display:none!important}#scToastHost{top:auto!important;bottom:70px!important;left:8px!important;right:8px!important}#scToastHost .sc-toast{max-width:none!important;font-size:12px!important;line-height:1.5!important;white-space:pre-line}#scGpsTest{background:#21262d!important;color:#e6edf3!important;border:1px solid #58a6ff!important}';document.head.appendChild(s);})();

// v40: standalone Snap button above Layers (tap = AUTO-SNAP on/off, long-press = snap types)
(function(){
  function init(){
    const right=document.getElementById('scRight'); if(!right||document.getElementById('scrSnap')||typeof snapConfig==='undefined')return;
    const b=document.createElement('button');b.id='scrSnap';b.innerHTML='<b>🧲</b>Snap';b.title='Snap / الالتقاط';right.insertBefore(b,right.firstChild);
    /* v3589 (Mando's order 21 Dec 16:34, via Main): the SNAP ON/OFF text is gone from the board - the snap icon alone shows the
       state (lit when snap is on, dim when off). The status element is removed from the DOM, not hidden. The floating magnet
       (#scrSnap) stays hidden as designed (theme.css: «Snap is a folder»), so the icon that shows the state is the Snap tile
       in the dock: its border colour and opacity follow the state, its size, place and shape are untouched. */
    { const _st=document.getElementById('snapStatus'); if(_st) _st.remove(); }
    const menu=document.createElement('div');menu.id='scSnapMenu';menu.style.cssText='position:fixed;right:44px;top:116px;z-index:121;width:190px;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';document.body.appendChild(menu);
    const KS=[['node','Node / عقدة'],['end','Endpoint / نهاية'],['mid','Midpoint / منتصف'],['cen','Center / مركز'],['int','Intersection / تقاطع'],['quad','Quadrant / ربع'],['per','Perpendicular / عمودي'],['tan','Tangent / مماس'],['near','Nearest / أقرب']];
    /* v3591 (Main 17:35, owner's order 21 Dec 16:34): the tile shows the REAL snapping state - lit when at least one snap
       mode is on and the master switch is not off, dim when every mode is off. The old test read the master switch alone,
       so the tile went dark while the panel showed every mode ticked. The panel being open is a different signal: the dock's
       own «on» class paints the tile background, the state here is the border colour and the opacity only. Size, place and
       shape are untouched. */
    function snapAnyMode(){ try { if (snapConfig.enabled === false) return false;
        return ['node','end','mid','cen','int','quad','per','tan','near'].some(function(k){ return snapConfig[k] !== false; }); }
      catch (e) { return false; } }
    function syncIcon(){const on=snapAnyMode();b.style.opacity=on?'1':'.4';b.style.borderColor=on?'#3fb950':'#6e7681';
      const _dk=document.querySelector('#scDock .sc-dk[data-i="4"]'); if(_dk){ _dk.style.opacity=on?'1':'.5'; _dk.style.borderColor=on?'#3fb950':'#6e7681'; }}
    /* v3589 (Mando's order 21 Dec 16:34): the dock Snap tile is the state indicator. The panel has its own Auto-Snap switch, so
       the tile is re-synced on a timer - the old status hook did the same for the text that is now gone. */
    setInterval(syncIcon,400);
    function paint(){syncIcon();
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

// v3589 (Mando's order 21 Dec 16:34, via Main): the hook that wrote «SNAP ON/OFF» (and before it «AUTO-SNAP: ON/OFF») into
// #snapStatus is removed with the element. Nothing writes a snap status word anywhere on the board now; the magnet button
// (#scrSnap) is the only indicator: lit green when snap is on, dim grey when it is off.

// ===== js/notes.js =====
// SurveyCAD Pro NOTES (v252): Notes folder > command > explanation. Command name English, explanation Arabic with English terms.
(function () {
    const S = (b) => '<svg viewBox="0 0 240 170" width="100%" style="max-width:340px;background:#0d1117;border-radius:8px;display:block;margin:10px auto" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + b + '</svg>';
    const L = (x1, y1, x2, y2, c, w, d) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || '#3fb950') + '" stroke-width="' + (w || 3) + '"' + (d ? ' stroke-dasharray="5"' : '') + '/>';
    const P = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + (c || '#ffd54f') + '"/>';
    const TW = (en, ar) => (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? ar : en;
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
        exp: S('<rect x="130" y="40" width="70" height="90" fill="none" stroke="#58a6ff"/>' + T(142, 90, TW('File', '\u0645\u0644\u0641'), B, 16) + L(40, 85, 120, 85, G, 3) + P(40, 85)),
        table: S('<rect x="30" y="30" width="180" height="110" fill="none" stroke="#58a6ff"/>' + L(30, 55, 210, 55, B, 1) + L(80, 30, 80, 140, B, 1) + L(130, 30, 130, 140, B, 1) + T(45, 48, 'ID', W) + T(95, 48, 'E', W) + T(145, 48, 'N', W)),
        dup: S(P(100, 85, R) + P(108, 90, '#ffd54f') + T(60, 125, TW('Duplicates', '\u0645\u0643\u0631\u0631'), R, 16)),
        snap: S(L(40, 120, 200, 60) + '<rect x="110" y="75" width="20" height="20" fill="none" stroke="#ffd54f" stroke-width="2"/>' + T(80, 140, TW('Snap marker', '\u0639\u0644\u0627\u0645\u0629 \u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637'), Y)),
        gps: S('<circle cx="120" cy="85" r="30" fill="none" stroke="#58a6ff" stroke-dasharray="4"/>' + P(120, 85, R) + T(80, 140, TW('GPS ±1 to 5 m', 'GPS ±\u0661 \u0625\u0644\u0649 \u0665 \u0645'), W)),
        save: S('<rect x="70" y="40" width="100" height="90" rx="6" fill="none" stroke="#58a6ff" stroke-width="2"/>' + '<rect x="90" y="40" width="50" height="30" fill="#58a6ff55"/>' + T(95, 105, 'Save', B, 16)),
        layers: S('<polygon points="120,40 200,70 120,100 40,70" fill="#3fb95055" stroke="#3fb950"/><polygon points="120,65 200,95 120,125 40,95" fill="#58a6ff55" stroke="#58a6ff"/>')
    };
    const N = [{"g":"Draw","en":"Point (Pick / E,N,Z)","hard":false,"dk":"pt","p":[["الوظيفة","يضيف Point إلى اللوحة."],["الخطوات","اختر طريقة الإدخال: بالضغط على الشاشة (Pick) أو بكتابة Easting (E) و Northing (N) و Elevation (Z). كل نقطة تأخذ ID تلقائيا مثل P1 و P2."],["ملاحظة","الإحداثيات بالمتر (meters) في النطاق المختار (Zone). اضغط قرب نقطة لاحقا لتعديلها بأمر Modify Point."]]},{"g":"Draw","en":"Line (2-Pts / Snap)","hard":false,"dk":"line","p":[["الوظيفة","يرسم Line مستقيما بين نقطتين."],["الخطوات","1) اضغط نقطة Start (أو الالتقاط بـ الالتقاط). 2) اضغط نقطة End. يُنشأ الخط ويطلب التطبيق Start جديدة لخط آخر."],["ملاحظة","فعّل الالتقاط لتلتقط النقطة على نهاية أو عقدة بدقة بدل الضغط الحر. للتوقف اضغط تحريك."]]},{"g":"Draw","en":"Polyline","hard":false,"dk":"poly","p":[["الوظيفة","يرسم سلسلة أضلاع متصلة في عنصر واحد."],["الخطوات","اضغط النقاط واحدة بعد الأخرى، ثم اضغط إنهاء لحفظ الـ Polyline. يعرض التطبيق عدد النقاط أثناء الرسم."],["ملاحظة","يستخدم عادة لرسم حدود القطعة أو محور الطريق."]]},{"g":"Draw","en":"Rectangle (2-Pts)","hard":false,"dk":"rect","p":[["الوظيفة","يرسم Rectangle أضلاعه موازية للمحاور."],["الخطوات","1) اضغط أول ركن. 2) اضغط ركن المقابل. يُنشأ المستطيل مباشرة."],["ملاحظة","للمستطيل المائل استخدم Rotated Rect (3-Pts)."]]},{"g":"Draw","en":"Rotated Rect (3-Pts)","hard":false,"dk":"rrect","p":[["الوظيفة","يرسم Rectangle مائلا."],["الخطوات","1) اضغط Base Start. 2) اضغط Base End، فيتحدد اتجاه الضلع. 3) اضغط Width Point، فيتحدد العرض (Width) في الاتجاه العمودي على الضلع."]]},{"g":"Draw","en":"Circle (Center+R)","hard":false,"dk":"circ","p":[["الوظيفة","يرسم Circle من مركز ونقطة على المحيط."],["الخطوات","1) اضغط CENTER. 2) اضغط نقطة RADIUS على المحيط. يظهر نصف القطر بالمتر في الرسالة بعد الإنشاء."],["ملاحظة","الأمر يأخذ نقطة على المحيط ولا يطلب كتابة نصف القطر."]]},{"g":"Draw","en":"Circle (2-Pts Dia)","hard":false,"dk":"circ2","p":[["الوظيفة","يرسم Circle من نقطتين تمثلان طرفي Diameter."],["الخطوات","اضغط النقطة الأولى ثم الثانية على القطر. Center = منتصف النقطتين و Radius = نصف المسافة بينهما، ويظهر القطر بالمتر في الرسالة."]]},{"g":"Draw","en":"Arc (3-Pts)","hard":false,"dk":"arc","p":[["الوظيفة","يرسم Arc يمر بثلاث نقاط."],["الخطوات","اضغط بداية، ثم نقطة على القوس (Mid Point)، ثم نهاية. يحسب التطبيق مركز و Radius تلقائيا."],["ملاحظة","إذا وقعت النقاط الثلاث على استقامة واحدة (Collinear) تظهر رسالة Invalid Arc ولا يُرسم قوس."]]},{"g":"Draw","en":"Offset (Parallel)","hard":false,"dk":"off","p":[["الوظيفة","ينشئ نسخة Parallel من خط على مسافة Offset."],["الخطوات","1) اضغط قرب الخط. 2) أدخل Offset Distance بالمتر. القيمة الموجبة (+) يمين الخط والسالبة (−) يساره، والاتجاه يتبع ترتيب نقطتي الخط."]]},{"g":"Draw","en":"Leader Note","hard":false,"dk":"lead","p":[["الوظيفة","يرسم سهما (Leader) إلى نص توضيحي (Note)."],["الخطوات","1) اضغط Arrow Tip Point (طرف السهم). 2) اضغط مكان النص. 3) اكتب نص الملاحظة. الافتراضي BM / Note."]]},{"g":"Draw","en":"Text / Note","hard":false,"dk":"text","p":[["الوظيفة","يضيف نصا في مكان تحدده على اللوحة."],["الخطوات","اضغط المكان على الشاشة، ثم اكتب النص (مثل Axis A) واضغط موافق."]]},{"g":"Draw","en":"Text Along Line (2-Pts)","hard":false,"dk":"textline","p":[["الوظيفة","يكتب النص بمحاذاة اتجاه خط تحدده بنقطتين."],["الخطوات","1) اضغط بداية خط الكتابة (Baseline). 2) اضغط نقطة الاتجاه (Direction). 3) اكتب النص. ينقلب النص بزاوية الخط (Rotation)."]]},{"g":"Edit","en":"Pan / Move View","hard":false,"dk":"pan","p":[["الوظيفة","يعيدك إلى وضع التنقل: تحريك العرض فقط دون تغيير أي عنصر."],["الاستخدام","اضغطه لإلغاء أي أمر رسم أو قياس شغال. التحريك بإصبعين (تحريك) والتقريب بالقرص (Pinch zoom)."]]},{"g":"Edit","en":"Move Item","hard":false,"dk":"move","p":[["الوظيفة","ينقل عنصرا من نقطة الأساس إلى النقطة الهدف."],["الخطوات","1) اضغط قرب العنصر. 2) اضغط نقطة الأساس. 3) اضغط Destination Point. الإزاحة = الفرق بين النقطتين (dE, dN)."],["ملاحظة","فعّل الالتقاط لدقة التقاط النقطتين. يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Copy","hard":false,"dk":"move","p":[["الوظيفة","ينسخ العناصر المحددة (Selection) من نقطة الأساس إلى النقطة الهدف، وتظل العناصر الأصلية في مكانها."],["الخطوات","1) حدد العناصر بالضغط عليها أو بسحب نافذة (Window). 2) اضغط Copy. 3) اضغط نقطة الأساس. 4) اضغط Destination Point. تُنسخ العناصر بالإزاحة (dE, dN) بين النقطتين."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا ثم اضغط Copy مرة أخرى. فعّل الالتقاط لدقة النقاط. يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Rotate","hard":false,"dk":"rrect","p":[["الوظيفة","يدير العناصر المحددة حول نقطة الأساس بزاوية تحددها."],["الخطوات","1) حدد العناصر. 2) اضغط Rotate. 3) اضغط نقطة الأساس (مركز الدوران). 4) اضغط نقطة تحدد الاتجاه المرجعي (الاتجاه المرجعي). 5) اضغط نقطة تحدد الاتجاه الجديد (New direction). زاوية الدوران = الفرق بين الاتجاهين."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا. يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Mirror","hard":false,"dk":"move","p":[["الوظيفة","يعكس العناصر المحددة حول Mirror line، أي خط تمثله نقطتان."],["الخطوات","1) حدد العناصر. 2) اضغط Mirror. 3) اضغط النقطة الأولى لخط الانعكاس (Mirror line). 4) اضغط النقطة الثانية. تُنشأ نسخة معكوسة وتظل العناصر الأصلية كما هي."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا. يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Scale","hard":false,"dk":"move","p":[["الوظيفة","يكبّر أو يصغّر العناصر المحددة حول نقطة الأساس بمعامل (معامل المقياس)."],["الخطوات","1) حدد العناصر. 2) اضغط Scale. 3) اضغط نقطة الأساس. 4) اضغط نقطة تحدد الطول المرجعي (Reference length). 5) اضغط نقطة تحدد الطول الجديد (New length). المعامل (معامل المقياس) = الطول الجديد ÷ الطول المرجعي."],["ملاحظة","إذا لم يكن هناك تحديد، يطلب الأمر تحديد العناصر أولا. يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Modify Point (E,N,Z)","hard":false,"dk":"pt","p":[["الوظيفة","يعدل بيانات Point موجودة."],["الخطوات","اضغط قرب النقطة فتفتح نافذة بالحقول: ID و E و N و Z و Code. غيّر ما تريد ثم Save Changes."],["ملاحظة","E و N يجب أن يكونا رقمين وإلا لا يحفظ التعديل. يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Trim Line","hard":false,"dk":"trim","p":[["الوظيفة","يقص جزءا من Line عند تقاطعه مع خطوط أخرى."],["الخطوات","اضغط على الجزء المراد حذفه من الخط. يُحذف الجزء الذي ضغطت عليه ويظل ما عداه كما هو."],["ملاحظة","يعمل على Line فقط. إذا لم يتقاطع الخط مع أي خط آخر تظهر رسالة لا يوجد خط متقاطع."]]},{"g":"Edit","en":"Extend Line","hard":false,"dk":"ext","p":[["الوظيفة","يمد Line حتى يلاقي خطا آخر."],["الخطوات","اضغط قرب طرف الخط المراد مده. الطرف الأقرب لضغطتك هو الذي يمتد حتى أول خط يعترضه في اتجاهه."],["ملاحظة","إذا لا يوجد خط في الطريق تظهر رسالة No boundary line in path."]]},{"g":"Edit","en":"Delete Item / ID Tag","hard":false,"dk":"del","p":[["الوظيفة","يحذف عنصرا أو ID Tag."],["الخطوات","اضغط قرب العنصر أو العلامة. إذا لم يوجد شيء تظهر رسالة لا يوجد عنصر عند نقطة اللمس."],["ملاحظة","يمكن التراجع عن آخر خطوة."]]},{"g":"Edit","en":"Toggle Labels","hard":false,"dk":"text","p":[["الوظيفة","يظهر أو يخفي أسماء النقاط (Point التسميات) على الرسم. عناصر النص (Text) لا تتأثر وتظهر كما هي."],["الاستخدام","اضغطه مرة للإخفاء ومرة للإظهار. لا يغير بيانات النقاط."]]},{"g":"Edit","en":"Undo","hard":false,"dk":"undo","p":[["الوظيفة","يتراجع عن آخر عملية على اللوحة."],["الاستخدام","اضغطه عدة مرات للرجوع خطوات أكثر. العملية المتراجع عنها يمكن إعادتها بـ إعادة."]]},{"g":"Edit","en":"Redo","hard":false,"dk":"undo","p":[["الوظيفة","يعيد آخر عملية تم التراجع عنها."],["ملاحظة","لا تتوفر إعادة بعد رسم عنصر جديد."]]},{"g":"Measure","en":"2D Dist & Azimuth","hard":true,"dk":"az","p":[["الوظيفة","يقيس بين نقطتين Horizontal Distance (المسافة الأفقية) و Azimuth (زاوية الاتجاه)."],["المصطلحات","Azimuth هو الزاوية المقيسة من اتجاه North مع عقارب الساعة (باتجاه عقارب الساعة) من 0° إلى 360°. فمثلا East = 90° و South = 180° و West = 270°."],["المعادلات","ΔE = E2 − E1 ، ΔN = N2 − N1 ، Distance = √(ΔE² + ΔN²) ، Azimuth = atan2(ΔE, ΔN) ثم نضيف 360° إذا كانت النتيجة سالبة."],["مثال","ΔE = 70.71 و ΔN = 70.71 يعطي Distance = 100 م و Azimuth = 45°."],["خطأ شائع","الخلط بين Azimuth و Bearing. Azimuth يبدأ من North ويدور باتجاه عقارب الساعة، أما Bearing فيكتب مثل N45°E. ومن A إلى B غير من B إلى A: الفرق 180° بالضبط (Back azimuth)."]]},{"g":"Measure","en":"3D Slope Dist & %","hard":true,"dk":"slope","p":[["الوظيفة","يقيس Slope Distance (المسافة المائلة) و Slope % (نسبة الميل) بين نقطتين لهما Elevation."],["المعادلات","Horizontal = √(ΔE² + ΔN²) ، ΔZ = Z2 − Z1 ، Slope Distance = √(H² + ΔZ²) ، Slope % = ΔZ ÷ H × 100."],["مثال","H = 100 م و ΔZ = 5 م يعطي Slope Distance = 100.12 م و Slope = 5%."],["ملحوظة","Slope % تكون موجبة للصعود (uphill) وسالبة للنزول (downhill)."]]},{"g":"Measure","en":"Chainage (Cumul)","hard":true,"dk":"chain","p":[["الوظيفة","يحسب Chainage (Station) تراكميا: المسافة المقيسة على امتداد الخط من نقطة البداية."],["المعادلة","Chainage عند الرأس رقم i = مجموع أطوال كل أضلاع السابقة حتى هذا الرأس."],["مثال","أضلاع أطوالها 40 و 60 و 25 م تعطي: Seg 1: 40.000m | Cum: 40.000m، ثم Seg 2: 60.000m | Cum: 100.000m، ثم Seg 3: 25.000m | Cum: 125.000m. الأرقام بالأمتار وليست بصيغة المحطات 0+000."],["ملحوظة","المسافة تراكمية على طول المسار وليست خطا مستقيما من البداية."]]},{"g":"Measure","en":"Angle (3-Pts DMS)","hard":true,"dk":"angle","p":[["الوظيفة","يقيس الزاوية عند الرأس بين ضلعين، ويعرضها بالـ DMS (Degrees, Minutes, Seconds)."],["الترتيب","النقطة الأولى: نهاية الضلع الأول. الثانية: Vertex (رأس الزاوية). الثالثة: نهاية الضلع الثاني."],["المعادلة","Angle = |Azimuth(Vertex→P3) − Azimuth(Vertex→P1)| ، وإذا زادت عن 180° يمكن أن تكون الزاوية المقابلة 360° − Angle."],["DMS","الدرجة = 60 دقيقة (minutes) والدقيقة = 60 ثانية (seconds). 45.5° = 45°30′00″."],["خطأ شائع","وضع نقطة الرأس في ترتيب غير الأوسط يعطي زاوية عند نقطة أخرى."]]},{"g":"Measure","en":"Perp Dist to Line","hard":true,"dk":"perp","p":[["الوظيفة","يقيس Perpendicular Distance: أقصر مسافة من Point إلى Line، وتكون عمودية (90°) على الخط."],["المعادلة","Distance = |ΔE₁·ΔN₂ − ΔN₁·ΔE₂| ÷ Line length ، حيث ΔE₁,ΔN₁ للخط و ΔE₂,ΔN₂ من بداية الخط إلى النقطة."],["ملحوظة","الخط هنا يعتبر Line محدودا بنقطتين، لكن الحسبة نفسها تقيس إلى امتداده."]]},{"g":"Area & Volume","en":"Area","hard":true,"dk":"area","p":[["الوظيفة","يحسب Area و Perimeter لقطعة أرض. الطرق الآن داخل تبويب Area & Volume: Pick Points و Boundary و Multiple Parcels، مع الارتفاع / العمق اختياري لحساب Volume."],["المعادلة","Area بطريقة Shoelace: A = ½ |Σ (Ei × Ni+1 − Ei+1 × Ni)|. Perimeter = مجموع أطوال الأضلاع. Volume = Area × Height."],["الوحدات","1 فدان = 4200.83 م² و 1 قيراط = 175.035 م² و 1 فدان = 24 قيراط."],["Multiple Parcels","كل قطعة (Parcel) لها Area و Perimeter منفصلان، وفي النهاية Summary بمجموع المساحات (Total)."],["ملحوظة","ترتيب النقاط يجب أن يتبع محيط القطعة (حدود القطعة) بالتتابع، وليس بالقفز بين الأركان وإلا تظهر Area خطأ."],["مكان الأمر","تبويب Area في شريط التبويبات العلوي (بجوار قياس). العمود الأيمن فيه Select و تحريك و رسم و تعديل و قياس فقط."]]},{"g":"Area & Volume","en":"Area of Selected","hard":false,"dk":"asel","p":[["الوظيفة","يحسب مجموع Area و Perimeter للأشكال المقفولة المحددة (Polygon و Rectangle و Circle)."],["الخطوات","حدد الأشكال أولا (بالضغط أو بنافذة سحب)، ثم اضغط Area of Selected. لو لا يوجد تحديد يدخل وضع SELECT ويطلب منك التحديد."],["النتيجة","Area و Perimeter لكل Parcel ثم TOTAL، والوحدات بالمتر المربع و Feddan / Kirat / Sahm، و Volume لو الارتفاع / العمق مفعل."]]},{"g":"Area & Volume","en":"Subtract Areas","hard":false,"dk":"asub","p":[["الوظيفة","يحسب صافي المساحة: Outer parcel ناقص Parcels داخلية (Holes)."],["الخطوات","اضغط القطعة الخارجية، ثم كل قطعة تريد طرحها، ثم إنهاء."],["النتيجة","NET = Outer − Σ Holes، مع Perimeter للخارجي والداخلي، و Net Volume لو الارتفاع / العمق مفعل."]]},{"g":"Area & Volume","en":"Area by Coordinates","hard":false,"dk":"acoord","p":[["الوظيفة","يحسب Area و Perimeter من إحداثيات تكتبها أو تلصقها، بدون رسم."],["الخطوات","اكتب ركن في كل سطر: E N (يمكن وضع اسم قبلها، والرقم الثالث يهمل). ثم Calculate. اختياريا ارسم الشكل على Layer اسمه AREA."],["المعادلة","Shoelace: A = ½ |Σ (Ei × Ni+1 − Ei+1 × Ni)|. الترتيب يجب أن يتبع المحيط."]]},{"g":"Area & Volume","en":"Parcel Table","hard":false,"dk":"ptab","p":[["الوظيفة","جدول بكل الأشكال المقفولة في الرسم: No و Type و Layer و Area و Perimeter، مع TOTAL."],["الخطوات","اضغط Parcel Table. استخدم Save CSV لحفظ الجدول."],["ملاحظة","يشمل Polyline المقفول و Rectangle و Circle فقط."]]},{"g":"Area & Volume","en":"Height / Depth","hard":false,"dk":"ahd","p":[["الوظيفة","قيمة اختيارية بالمتر تضيف Volume = Area × Height إلى نتائج Area."],["الخطوات","اضغط الأمر وأدخل القيمة. صفر يعني OFF. العنوان يعرض القيمة الحالية."],["ملاحظة","تنطبق على Pick نقاط و حدود القطعة و Multiple Parcels و Area of Selected و Subtract Areas."]]},{"g":"Area & Volume","en":"Grid Volumes","hard":true,"dk":"grid","p":[["الوظيفة","يحسب Cut و Fill volumes من شبكة مناسيب (Grid) بالنسبة لمنسوب تصميمي ثابت منسوب التأسيس."],["الإدخال","Cell dX و dY بالمتر، ثم مناسيب الأرض Existing levels: كل سطر من الشبكة في سطر، والقيم مفصولة بمسافة أو فاصلة (الشبكة تحتاج صفوفا وأعمدة من نقاط الأركان). ثم منسوب التأسيس واحد لكل الشبكة، واختياريا انكماش % و انتفاخ %."],["الطريقة","لكل خلية Cell: متوسط مناسيب الأركان الأربعة (Average of 4 corners) − Formation. إذا كان الفرق موجبا فهو Cut وإذا كان سالبا فهو Fill."],["المعادلة","Volume (cell) = (Average − Formation) × dX × dY\nNet = Cut − Fill\nFill بعد انكماش = Fill × (1 + انكماش%)\nCut بعد انتفاخ = Cut × (1 + انتفاخ%)"],["حدود الأمر","المنسوب التصميمي رقم واحد ثابت لكل الشبكة، ولا يقبل سطحا تصميميا مائلا."]]},{"g":"Area & Volume","en":"End Area Volumes","hard":false,"dk":"aend","p":[["الوظيفة","يحسب الكميات بين المقاطع العرضية بطريقة Average End Area."],["الخطوات","اكتب في كل سطر: Station ثم Area (م²) للمقطع. Calculate."],["المعادلة","V = (A1 + A2) / 2 × L، حيث L المسافة بين المقطعين. النتيجة لكل مسافة ثم TOTAL بالمتر المكعب."]]},{"g":"COGO","en":"Stakeout (Az & Dist)","hard":true,"dk":"az","p":[["الوظيفة","يحسب إحداثيات نقطة جديدة من نقطة معلومة بإدخال Azimuth ومسافة، لتوقيعها (Stakeout) على الأرض."],["المعادلات","E2 = E1 + D × sin(Az) ، N2 = N1 + D × cos(Az)."],["مثال","من (1000, 2000) بـ Az = 90° و D = 50 م نحصل على (1050, 2000)."],["ملحوظة","sin مع E و cos مع N لأن Azimuth يقاس من North."]]},{"g":"COGO","en":"Stakeout (Angle & Dist)","hard":true,"dk":"angle","p":[["الوظيفة","يحدد نقطة جديدة (Stakeout) بزاوية ومسافة انطلاقا من نقطة المحطة ومرجع Backsight."],["الخطوات","1) اضغط نقطة Station (مكان الجهاز). 2) اضغط نقطة Backsight (الاتجاه المرجعي). 3) أدخل زاوية الدوران يمينًا من نقطة الخلف بالدرجات العشرية (Decimal Degrees). 4) أدخل Horizontal Distance بالمتر. فتظهر نقطة جديدة بكود SO_ANG."],["المعادلة","Azimuth الجديد = Azimuth (Station → Backsight) + Angle\nE = E0 + D × sin(Az)\nN = N0 + D × cos(Az)"],["اصطلاح الزاوية","الزاوية تُقاس مع عقارب الساعة (Clockwise) من اتجاه Backsight، أي إلى اليمين. هذا هو سلوك التطبيق كما في الكود."],["مثال","Backsight في اتجاه الشمال و Angle = 90° و Distance = 10 م: النقطة تقع 10 م شرق Station."]]},{"g":"COGO","en":"Stakeout (Delta dE,dN)","hard":false,"dk":"delta","p":[["الوظيفة","يحسب نقطة جديدة بإضافة فرق Delta E و Delta N إلى نقطة معلومة."],["الخطوات","أدخل الإحداثيات المعلومة ثم قيمتي dE و dN بالمتر، فتُنشأ النقطة الجديدة."],["المعادلة","E2 = E1 + dE\nN2 = N1 + dN"],["ملاحظة","dE موجب = شرقا و dN موجب = شمالا."]]},{"g":"COGO","en":"Stakeout (Offset 2-Pts)","hard":true,"dk":"off","p":[["الوظيفة","يحدد نقطة على مسافة Along من P1 باتجاه P2 ثم يزيحها عموديًا بمقدار الإزاحة على الخط."],["الخطوات","1) اضغط النقطة المرجعية P1. 2) اضغط نقطة الاتجاه P2. 3) أدخل Dist from P1 toward P2 (الافتراضي = طول الخط كله). 4) أدخل Perp Offset بالمتر. فتظهر نقطة بكود SO_OFF."],["اصطلاح الإشارة","الإزاحة الموجبة (+) = يمين الخط، وسالب (−) = يسار الخط، واليمين يُحسب بالنظر من P1 نحو P2."],["المعادلة","u = (P2 − P1) ÷ |P2 − P1|\nنقطة الناتج = P1 + u × Along + (يمين u) × Offset"]]},{"g":"COGO","en":"Stakeout (Line Sta/Off)","hard":true,"dk":"staoff","p":[["الوظيفة","يحسب نقطة على خط بمعلومية Station (المسافة على امتداد الخط) و Offset (المسافة العمودية جانب الخط)."],["المعادلات","Point = Start + Station × u + Offset × n ، حيث u = اتجاه الخط (unit vector) و n = العمودي عليه."],["ملحوظة","الإزاحة الموجبة = جانب واحد، سالب = الجانب الآخر (راجع اصطلاح التطبيق)."]]},{"g":"COGO","en":"Offset by Interval (Sta)","hard":true,"dk":"intv","p":[["الوظيفة","ينشئ نقاطا على مسافات متساوية على خط، ويزيحها Offset جانبيا عند الحاجة."],["الخطوات","1) اضغط قرب الخط المطلوب. 2) أدخل Station Interval بالمتر. 3) أدخل Offset (+ يمين / − يسار). تُنشأ النقاط بكود INTV على طبقة POINTS."],["السلوك","تبدأ النقاط من المحطة 0 وكل فترة حتى نهاية الخط. إذا لم يقسم طول الخط على Interval بالتساوي تُضاف نقطة إضافية عند نهاية الخط تماما، فتكون آخر مسافة أقصر من Interval."],["مثال","Interval = 20 م على خط 100 م يعطي نقاطا عند Station 0 و 20 و 40 و 60 و 80 و 100. وعلى خط 90 م يعطي 0 و 20 و 40 و 60 و 80 ثم نقطة النهاية عند 90."]]},{"g":"COGO","en":"Offset by Target Area","hard":true,"dk":"tarea","p":[["الوظيفة","ينشئ مستطيلا مساحته المساحة الهدف مطلوبة، ضلعه الأول هو خط خط الأساس الذي تختاره."],["الخطوات","1) اضغط قرب خط الأساس. 2) أدخل المساحة المطلوبة بالمتر المربع. 3) اكتب R لليمين أو L لليسار. يُرسم مستطيل على طبقة DESIGN وتُنشأ نقطتا الركن الجديدتان بكود AREA_COR."],["المعادلة","Width = Required Area ÷ Base Length"],["حدود الأمر","الناتج مستطيل فقط (Line موازٍ بنفس الطول). لا يحسب قطعة غير مستطيلة، فإذا كانت حدود الأرض غير متعامدة فالمساحة الفعلية بين الخطين لن تساوي المطلوب."]]},{"g":"COGO","en":"Perp Drop Pt on Line","hard":true,"dk":"perp","p":[["الوظيفة","ينشئ نقطة القدم: النقطة على الخط التي يسقط عليها العمود من نقطة أخرى."],["الخطوات","1) اضغط Line Start. 2) اضغط Line End. 3) اضغط النقطة المراد إسقاطها. تُنشأ النقطة بكود PERP وتظهر مسافة العمود (Offset) في الرسالة."],["المعادلة","t = ((P − A) · (B − A)) ÷ |B − A|²\nFoot = A + t × (B − A)"],["ملاحظة","الإسقاط على امتداد الخط (Infinite line)، فقد تقع النقطة خارج طرفيه."]]},{"g":"COGO","en":"Station & Offset Query","hard":true,"dk":"staoff","p":[["الوظيفة","لنقطة تضغطها يعطي المحطة على الخط والإزاحة العمودية عنه."],["الخطوات","1) اضغط Line Start. 2) اضغط Line End. 3) اضغط نقطة الاستعلام. تظهر نافذة بالقيمتين."],["المبدأ","المحطة = المسافة من بداية الخط إلى نقطة القدم. الإزاحة = المسافة من النقطة إلى نقطة القدم، وتُكتب Right أو Left بالنظر من Start إلى End."]]},{"g":"COGO","en":"Divide Line (Equal)","hard":false,"dk":"divide","p":[["الوظيفة","يقسم Line إلى n أجزاء متساوية ويضع Point عند كل تقسيم."],["الخطوات","اضغط قرب الخط، ثم أدخل عدد الأجزاء المتساوية (2 فأكثر). تُنشأ النقاط بكود DIV وتأخذ Elevation مستوفى بين طرفي الخط."],["مثال","100 م مقسوم إلى 4 أجزاء يعطي نقاطا عند 25 و 50 و 75 م."]]},{"g":"COGO","en":"Line-Line Intersect","hard":true,"dk":"inter","p":[["الوظيفة","يحسب Intersection: نقطة تقاطع خطين ويرسمها بكود INT."],["الخطوات","اضغط أربع نقاط بالترتيب: Line 1 Start ثم Line 1 End ثم Line 2 Start ثم Line 2 End. تظهر إحداثيات E و N للنقطة."],["المبدأ","كل خط يُحسب كخط مستقيم لا نهائي (Extended)، فيعطي التطبيق نقطة التقاطع حتى لو وقعت خارج حدود الضلعين على امتدادهما."],["حالة التوازي","إذا كان الخطان Parallel تظهر رسالة الخطان متوازيان (لا يوجد تقاطع) ولا تُنشأ نقطة."]]},{"g":"COGO","en":"2-Point Resection","hard":true,"dk":"res","p":[["الوظيفة","يحدد موقع Instrument station مجهول من نقطتين معلومتين A و B وبقياس المسافة D1 إلى A و D2 إلى B."],["الخطوات","أدخل E و N للنقطتين، ثم المسافتين D1 و D2، ثم اضغط Solve & Plot. يعطي حلين ويرسمهما: STN_A و STN_B."],["المبدأ","نقطة الجهاز هي تقاطع دائرتين (Circle-Circle intersection): مركز الأولى A ونصف قطرها D1، ومركز الثانية B ونصف قطرها D2. لذلك يوجد حلان متماثلان على جانبي الخط AB."],["أي حل","STN_A يقع على يسار الاتجاه A → B، و STN_B على يمينه. اختر الحل الذي يطابق موقع الجهاز الفعلي في الموقع."],["حدود الأمر","التطبيق يستخدم المسافات فقط (لا زوايا). إذا كانت المسافتان لا تسمحان بتقاطع الدائرتين تظهر رسالة Invalid distances."]]},{"g":"COGO","en":"Z-Interpolate","hard":false,"dk":"zint","p":[["الوظيفة","يحسب Elevation (Z) نقطة تقع على الخط بين نقطتين معلومتي Z."],["الخطوات","1) اضغط النقطة المعلومة الأولى (1st Known Z). 2) اضغط الثانية. 3) اضغط النقطة المراد معرفة منسوبها."],["المعادلة","Z = Z1 + (Z2 − Z1) × (d ÷ D)\nd المسافة من النقطة الأولى، و D الطول الكلي بين النقطتين."]]},{"g":"Field","en":"Traverse","hard":true,"dk":"trav","p":[["الوظيفة","يحسب إحداثيات نقاط Traverse من نقطة بداية ومن Length و Azimuth لكل ضلع، ويوزع Misclosure بطريقة Bowditch."],["المصطلحات","Traverse هو سلسلة نقاط متصلة تقاس أضلاعها. Closed traverse يعود إلى نقطة البداية. Misclosure هو الفرق بين النقطة الأخيرة المحسوبة والنقطة المعلومة."],["الخطوات","1) أدخل E و N لنقطة البداية. 2) أدخل كل ضلع: Length و Azimuth (التطبيق يأخذ Azimuth مباشرة، لا يحسبه من زوايا). 3) فعّل Closed إذا كان المضلع مقفلا. 4) النتيجة: Raw و Adjusted coordinates وMisclosure وPrecision والمساحة."],["المعادلة","ΔE = L × sin(Az) ، ΔN = L × cos(Az)\nLinear misclosure = √(fE² + fN²)\nPrecision = 1 : (Perimeter ÷ Misclosure)"],["Bowditch","تصحيح كل نقطة = Misclosure × (الطول التراكمي حتى النقطة ÷ المحيط)، أي يتناسب مع الطول (Proportional to length). هذا ما يطبقه التطبيق في الكود."],["المساحة","تُحسب من الإحداثيات المعدلة بطريقة Shoelace وتُعرض بالمتر المربع وبالفدان (Feddan)."]]},{"g":"Field","en":"Leveling","hard":true,"dk":"level","p":[["الوظيفة","يحسب مناسيب (Elevations) النقاط من قراءات جهاز Level."],["المصطلحات","Backsight (BS) هي القراءة على نقطة معلومة المنسوب. Foresight (FS) هي القراءة على النقطة المطلوبة. HI تعني Height of Instrument."],["المعادلات","HI = Elevation(BM) + BS ، Elevation(new) = HI − FS."],["مثال","BM = 100.000 و BS = 1.500 فيكون HI = 101.500. إذا FS = 0.800 فمنسوب النقطة = 100.700."],["Closing check","في الـ Loop الراجع إلى BM: مجموع BS − مجموع FS = فرق المناسيب، والفرق عن الصفر هو Misclosure."]]},{"g":"Field","en":"Coord Converter","hard":true,"dk":"conv","p":[["الوظيفة","يحول بين Geographic (Latitude, Longitude بالدرجات العشرية) وبين إحداثيات شبكية (Easting, Northing) في نظام تختاره."],["الخطوات","اختر الاتجاه: Lat/Lon → UTM أو UTM → Lat/Lon. اختر نظام الإحداثيات Zone. مع تفعيل AUTO zone يُحسب الـ Zone من خط الطول: Zone = INT((Lon + 180) ÷ 6) + 1. ثم CONVERT. في الاتجاه الأول يمكن PLOT POINT على اللوحة وفتح الموقع في Google Maps."],["المصطلحات","Zone نطاق عرضه 6° (مصر تقع في Zone 35N و 36N). التطبيق يحتوي أيضا أنظمة Egypt Red Belt و Purple Belt (ETM)."],["تنبيه","معاملات Egypt Belts (Ellipsoid و Central meridian و False Easting/Northing) هي القيم المخزنة في التطبيق. لم أتحقق منها من مرجع رسمي، فراجعها مع جهة الرفع المصرية قبل العمل الرسمي."]]},{"g":"Points","en":"Import Points","hard":false,"dk":"imp","p":[["الوظيفة","يستورد نقاطا من ملف (CSV, TXT, ...) ويمنع تكرار النقاط."]]},{"g":"Points","en":"Export Points","hard":false,"dk":"exp","p":[["الوظيفة","يصدر النقاط (المحددة أو الكل) بصيغة تختارها."]]},{"g":"Points","en":"Point Table","hard":false,"dk":"table","p":[["الوظيفة","جدول بكل النقاط في اللوحة داخل نافذة Project Data (N نقاط): اختيار النطاق، ثم Save و Save As (.scad) و New و Check Dup و استيراد file و Export CSV، والجدول بأعمدة ID و E و N و Z و Code. لا يوجد مربع بحث ولا تعديل صف داخل الجدول."]]},{"g":"Points","en":"Paste","hard":false,"dk":"imp","p":[["الوظيفة","يلصق نقاطا من نص منسوخ ويمنع تكرار النقاط."]]},{"g":"Points","en":"Check Duplicates","hard":false,"dk":"dup","p":[["الوظيفة","يعد النقاط المتكررة (Duplicates) في اللوحة."],["الاستخدام","اضغطه فتظهر رسالة بعدد النقاط المتكررة. النقطتان تُعدّان مكررتين إذا كانت المسافة بينهما أقل من 5 مم."],["ملاحظة","الفحص بالموضع فقط، وليس بالـ ID. الأمر يعد ولا يحذف شيئا."]]},{"g":"Points","en":"Save Points","hard":false,"dk":"exp","p":[["الوظيفة","يحفظ النقاط المحددة أو الكل في ملف على الجهاز."]]},{"g":"Snap","en":"Auto-Snap","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط نقاط العناصر عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","اضغطه لتشغيل أو إيقاف الالتقاط كله. عند إيقافه لا يلتقط شيئا مهما كانت بقية الخيارات مفعلة."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Node","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط Point موجودة عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل عقدة ثم اقترب من نقطة موجودة أثناء الرسم، فيلتقطها بدقة."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Endpoint","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط طرف Line أو Arc عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل نهاية ثم اقترب من طرف خط أو قوس."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Midpoint","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط منتصف Line عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Midpoint ثم اقترب من منتصف الخط."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Center","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط مركز Circle أو Arc عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل مركز ثم اقترب من الدائرة أو القوس."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Intersection","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط تقاطع عنصرين عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Intersection ثم اقترب من نقطة تلاقي خطين."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Quadrant","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط النقاط الأربع على محيط Circle عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Quadrant ثم اقترب من محيط الدائرة: يلتقط 0° و 90° و 180° و 270°."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Perpendicular","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط النقطة على عنصر التي تصنع زاوية 90° مع الاتجاه عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Perpendicular ثم اقترب من العنصر أثناء رسم خط."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Tangent","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط نقطة المماس على Circle أو Arc عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Tangent ثم اقترب من الدائرة أو القوس أثناء رسم خط."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"Snap","en":"Nearest","hard":false,"dk":"snap","p":[["الوظيفة","الالتقاط يلتقط أقرب نقطة على أي عنصر عند الاقتراب منها أثناء رسم أو قياس."],["الاستخدام","فعّل Nearest ثم اضغط قرب أي عنصر، فتقع نقطتك عليه تماما."],["ملاحظة","يظهر مؤشر أخضر عند وجود الالتقاط. فعّل الخيارات من قائمة الالتقاط، وعطّل الالتقاط التلقائي لإيقافها كلها."]]},{"g":"GPS","en":"GPS On/Off","hard":false,"dk":"gps","p":[["الوظيفة","يشغل أو يوقف الموقع الجهاز."],["الاستخدام","بعد التشغيل انتظر أول قراءة: تظهر في الرسالة الدقة ±m ونظام الإحداثيات. يحاول التطبيق High accuracy أولا ثم يهبط تلقائيا إلى Low accuracy إذا فشل."],["ملاحظة","دقة الموقع الهاتف عادة 1 إلى 5 متر وليست Survey-grade. للدقة العالية يلزم RTK receiver."]]},{"g":"GPS","en":"Save GPS Point","hard":false,"dk":"gps","p":[["الوظيفة","يسجل موقع الموقع الحالي كـ Point."],["الخطوات","شغّل الموقع وانتظر القراءة، ثم اضغط Save الموقع Point. تُنشأ نقطة باسم الموقع متبوعا برقم = عدد نقاط اللوحة + 1، فإذا كانت اللوحة فيها 5 نقاط تصبح أول نقطة الموقع هي الموقع6."],["مع Readings","إذا ضبطت عدد Readings أكبر من 1 فالتطبيق يأخذ عدة قراءات ويسجل متوسطها (Average)، ويكتب الكود الموقع xN."],["مع Min Accuracy","إذا كانت الدقة الحالية أسوأ من الحد المضبوط لا تُسجل النقطة وتظهر رسالة بذلك."]]},{"g":"GPS","en":"Go to My Location","hard":false,"dk":"gps","p":[["الوظيفة","ينقل العرض إلى موقعك الحالي على اللوحة."],["ملاحظة","يحتاج الموقع شغالا وإذنا بالموقع."]]},{"g":"GPS","en":"Min Accuracy","hard":false,"dk":"gps","p":[["الوظيفة","حد أقصى للخطأ (بالمتر) لقبول نقطة الموقع."],["الاستخدام","كل ضغطة تنقل القيمة إلى التالية: OFF ثم 2 ثم 5 ثم 10 ثم 20 م ثم OFF. القراءة الأسوأ من الحد المختار لا تُسجل."]]},{"g":"GPS","en":"Auto-Record","hard":false,"dk":"gps","p":[["الوظيفة","يسجل نقاط تلقائيا كل فترة زمنية أثناء حركتك."],["الاستخدام","كل ضغطة تنقل الفترة إلى التالية: OFF ثم 5 ثم 10 ثم 30 ثم 60 ثانية ثم OFF."],["ملاحظة","مع تفعيل Min Accuracy تُتجاوز القراءات الضعيفة."]]},{"g":"GPS","en":"GPS Test","hard":false,"dk":"gps","p":[["الوظيفة","يفحص الموقع: حالة الإذن (Permission) ورمز الخطأ وآخر قراءة."],["الاستخدام","افتحه واضغط اختبار High أو Low accuracy لترى النتيجة، ويمكن نسخ التقرير (Copy) لإرساله عند وجود مشكلة."]]},{"g":"Save / Files / Layers","en":"Save Project","hard":false,"dk":"save","p":[["الوظيفة","يحفظ اللوحة داخل جهازك (في ذاكرة المتصفح) لتُستعاد في المرة القادمة."],["الاستخدام","اضغطه فتظهر رسالة QSAVE: <الاسم> saved at hh:mm:ss، مع تنبيه SAVED / تم الحفظ: <الاسم>، N items (n points) at hh:mm:ss, Where: this device."],["ملاحظة","هذه نسخة داخل التطبيق فقط. لإرسال المشروع أو أخذ نسخة احتياطية خارج التطبيق استخدم Save Project File (.scad)."]]},{"g":"Save / Files / Layers","en":"Save Project File (.scad)","hard":false,"dk":"save","p":[["الوظيفة","يحفظ اللوحة كاملة كملف .scad على الجهاز."],["الخطوات","اكتب اسم الملف ثم OK. يُنزّل الملف إلى Downloads أو تظهر نافذة المشاركة بحسب جهازك."],["ملاحظة","افتح الملف لاحقا من Open File أو استيراد ليعود المشروع كما كان بنفس العناصر."]]},{"g":"Save / Files / Layers","en":"Import Board (DXF / .scad)","hard":false,"dk":"imp","p":[["الوظيفة","يفتح لوحة من ملف DXF أو .scad."]]},{"g":"Save / Files / Layers","en":"Export Board DXF (AutoCAD)","hard":false,"dk":"exp","p":[["الوظيفة","يصدر اللوحة بصيغة DXF لفتحها في أوتوكاد."]]},{"g":"Save / Files / Layers","en":"Export Board PDF","hard":false,"dk":"exp","p":[["الوظيفة","يصدر اللوحة كملف PDF للطباعة."]]},{"g":"Save / Files / Layers","en":"Board Info","hard":false,"dk":"table","p":[["الوظيفة","نافذة للقراءة فقط بملخص اللوحة."],["المحتوى","اسم المشروع وعدد النقاط (نقاط) وعدد العناصر (Items) والنطاق الحالي (Zone)."]]},{"g":"Save / Files / Layers","en":"Layers & Selection","hard":false,"dk":"layers","p":[["الوظيفة","يدير الطبقات: إظهار أو إخفاء مجموعات العناصر، وألوانها."],["الاستخدام","افتح الأمر واختر Layer للتحكم فيه. العناصر الجديدة تذهب لطبقاتها: نقاط في POINTS ومستطيل المساحة في DESIGN مثلا."]]},{"g":"Save / Files / Layers","en":"Labels","hard":false,"dk":"text","p":[["الوظيفة","يظهر أو يخفي التسميات النقاط."],["الاستخدام","مثل Toggle التسميات. لا يحذف شيئا، فقط يغير ما يُعرض على الشاشة."]]}];
    // Arabic meaning shown beside each command name (Notes only) and beside each technical term in the explanations
    const AR = {"Point (Pick / E,N,Z)":"نقطة","Line (2-Pts / Snap)":"خط","Polyline":"خط متعدد القطاعات","Rectangle (2-Pts)":"مستطيل","Rotated Rect (3-Pts)":"مستطيل مائل","Circle (Center+R)":"دائرة بالمركز ونصف القطر","Circle (2-Pts Dia)":"دائرة بالقطر","Arc (3-Pts)":"قوس","Offset (Parallel)":"إزاحة موازية","Leader Note":"سهم توضيح (Leader)","Text / Note":"نص (Text)","Text Along Line (2-Pts)":"نص على خط (Text Along Line)","Pan / Move View":"تحريك العرض","Move Item":"نقل عنصر","Modify Point (E,N,Z)":"تعديل نقطة","Trim Line":"قص خط","Extend Line":"مد خط","Delete Item / ID Tag":"حذف عنصر / علامة","Toggle Labels":"إظهار أو إخفاء النصوص","Undo":"تراجع","Redo":"إعادة","2D Dist & Azimuth":"مسافة أفقية وسمت","3D Slope Dist & %":"المسافة المائلة والميل","Chainage (Cumul)":"المسافة التراكمية","Angle (3-Pts DMS)":"زاوية بثلاث نقاط","Area":"مساحة","Perp Dist to Line":"المسافة العمودية على خط","Stakeout (Az & Dist)":"توقيع بزاوية الاتجاه والمسافة","Stakeout (Angle & Dist)":"توقيع بالزاوية والمسافة","Stakeout (Delta dE,dN)":"توقيع بفروق X و Y","Stakeout (Offset 2-Pts)":"توقيع بإزاحة عن خط","Stakeout (Line Sta/Off)":"توقيع بمحطة وإزاحة على خط","Offset by Interval (Sta)":"إزاحة بفترات محطات","Offset by Target Area":"إزاحة لمساحة مطلوبة","Perp Drop Pt on Line":"إسقاط نقطة عموديا على خط","Station & Offset Query":"استعلام محطة وإزاحة","Divide Line (Equal)":"تقسيم خط إلى أجزاء متساوية","Line-Line Intersect":"تقاطع خطين","2-Point Resection":"تقاطع عكسي بنقطتين","Z-Interpolate":"استيفاء المنسوب","Traverse":"مضلع (ترافرس)","Leveling":"ميزانية","Grid Volumes":"كميات بالشبكة", "Point Table (DATA)":"جدول النقاط", "Text Style (font / height)":"نمط النص (Text Style)","Coord Converter":"محول إحداثيات","Import Points":"استيراد نقاط","Export Points":"تصدير نقاط","Point Table":"جدول النقاط","Paste":"لصق","Check Duplicates":"فحص التكرار","Save Points":"حفظ النقاط","Auto-Snap":"الالتقاط التلقائي","Node":"عقدة","Endpoint":"نقطة نهاية","Midpoint":"نقطة المنتصف","Center":"المركز","Intersection":"التقاطع","Quadrant":"ربع الدائرة","Perpendicular":"عمودي","Tangent":"مماس","Nearest":"الأقرب","GPS On/Off":"تشغيل أو إيقاف الموقع","Save GPS Point":"تسجيل نقطة","Go to My Location":"الذهاب إلى موقعي","Min Accuracy":"أدنى دقة","Auto-Record":"تسجيل تلقائي","GPS Test":"اختبار الموقع","Save Project":"حفظ المشروع","Save Project File (.scad)":"حفظ ملف المشروع","Import Board (DXF / .scad)":"استيراد لوحة","Export Board DXF (AutoCAD)":"تصدير لوحة DXF","Export Board PDF":"تصدير لوحة PDF","Board Info":"معلومات اللوحة","Layers & Selection":"الطبقات والتحديد","Labels":"النصوص التوضيحية","Copy":"نسخ","Rotate":"تدوير","Mirror":"انعكاس","Scale":"تغيير المقياس","Area of Selected":"مساحة المحدد","Subtract Areas":"طرح المساحات","Area by Coordinates":"مساحة بالإحداثيات","Parcel Table":"جدول القطع","Height / Depth":"الارتفاع / العمق","End Area Volumes":"كميات المقاطع (متوسط المساحتين)","Pick Points":"اختيار نقاط","Boundary":"حدود","Multiple Parcels":"قطع متعددة"};
    /* v3674 (reviewer: 49 of 84 Arabic command words answered "No match"): this map IS the Arabic the command sheet
       shows, and it is the only complete source of those words - it was local to this closure, so the command bar could
       not see it. It is published here so the bar can translate an Arabic word back to its English command. */
    try { window.SC_AR_SHEET = AR; } catch (e) { }
    /* v3721 (owner wording, via Main): the owner calls this command by another name; the alias only resolves what he types. */
    try { window.SC_AR_ALIAS = { "\u0634\u0643\u0644 \u0645\u0627\u0626\u0644 \u0628 \u0663 \u0646\u0642\u0627\u0637": "Rotated Rect (3-Pts)", "\u062d\u0642\u0648\u0644 \u0627\u0644\u062a\u0633\u0645\u064a\u0629": function () { if (window.SC_openLabelFields) window.SC_openLabelFields(); },
      "\u0646\u0635 (\u0639\u0631\u0628\u064a / \u0625\u0646\u062c\u0644\u064a\u0632\u064a)": "Text (Arabic / English)",
      "\u062f\u0645\u062c": "Join", "\u0636\u0645\u0651": "Join",
      "\u0627\u0644\u0627\u0631\u062a\u0641\u0627\u0639 / \u0627\u0644\u0639\u0645\u0642: \u0645\u064f\u0639\u0637\u0651\u0644": function () { try { if (window.SC_askNum) window.SC_askNum('\u0627\u0644\u0627\u0631\u062a\u0641\u0627\u0639 / \u0627\u0644\u0639\u0645\u0642 (\u0645)\u060c \u0633\u0627\u0644\u0628 = \u0642\u0637\u0639\u060c \u0660 = \u0625\u064a\u0642\u0627\u0641', String(window.SC_areaH || 0), { min: -100000, max: 100000 }).then(function (v) { if (v != null) { window.SC_areaH = (isFinite(+v) && +v !== 0) ? +v : null; if (window.SC_dockRefresh) window.SC_dockRefresh(); } }); } catch (e) { } },
      "\u0645\u0633\u062d \u062a\u0633\u0645\u064a\u0627\u062a ID": "Clear ID labels / \u0645\u0633\u062d \u062a\u0633\u0645\u064a\u0627\u062a ID",
      "\u0627\u0633\u062a\u0639\u0627\u062f\u0629 \u0622\u062e\u0631 \u062d\u0627\u0644\u0629 \u0633\u0644\u064a\u0645\u0629": "Restore last good state / \u0627\u0633\u062a\u0639\u0627\u062f\u0629 \u0622\u062e\u0631 \u062d\u0627\u0644\u0629 \u0633\u0644\u064a\u0645\u0629"}; } catch (e) { }
    try { if (window.SC_AR_ALIAS) {       window.SC_AR_ALIAS["\u0625\u0638\u0647\u0627\u0631/\u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u0646\u0635\u0648\u0635"] = function () { try { if (window.SC_toggleLabels) window.SC_toggleLabels(); } catch (e) { } };
      window.SC_AR_ALIAS["\u0625\u0638\u0647\u0627\u0631/\u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u0643\u062a\u0627\u0628\u0629"] = function () { try { if (window.SC_toggleLabels) window.SC_toggleLabels(); } catch (e) { } };
window.SC_AR_ALIAS["\u0627\u0644\u0627\u0631\u062a\u0641\u0627\u0639 / \u0627\u0644\u0639\u0645\u0642: \u0625\u064a\u0642\u0627\u0641"] = window.SC_AR_ALIAS["\u0627\u0644\u0627\u0631\u062a\u0641\u0627\u0639 / \u0627\u0644\u0639\u0645\u0642: \u0645\u064f\u0639\u0637\u0651\u0644"]; } } catch (e) { }

    const GL = [['Closed traverse', 'مضلع مقفل'], ['Instrument station', 'محطة الجهاز'], ['Formation level', 'المنسوب التصميمي'], ['Existing levels', 'المناسيب الحالية'], ['Central meridian', 'خط الطول المركزي'], ['Slope Distance', 'المسافة المائلة'], ['Base Line', 'خط الأساس'], ['Backsight', 'نقطة المرجع الخلفية'], ['Foresight', 'القراءة الأمامية'], ['Azimuth', 'زاوية الاتجاه'], ['Bearing', 'الاتجاه الزاوي'], ['Offset', 'الإزاحة'], ['Station', 'المحطة'], ['Misclosure', 'خطأ القفل'], ['Traverse', 'المضلع'], ['Bowditch', 'طريقة بودتش'], ['Intersection', 'التقاطع'], ['Resection', 'التقاطع العكسي'], ['Stakeout', 'التوقيع على الأرض'], ['Perimeter', 'المحيط'], ['Precision', 'الدقة النسبية'], ['Cut', 'الحفر'], ['Fill', 'الردم'], ['Shrink', 'الانكماش'], ['Swell', 'الانتفاخ'], ['Grid', 'الشبكة'], ['Zone', 'النطاق'], ['Easting', 'X'], ['Northing', 'الإحداثي الشمالي'], ['Latitude', 'خط العرض'], ['Longitude', 'خط الطول'], ['Ellipsoid', 'المجسم الإهليلجي'], ['Datum', 'النظام المرجعي'], ['Parallel', 'متوازي'], ['Chainage', 'المسافة التراكمية'], ['Elevation', 'المنسوب'], ['Snap', 'الالتقاط'], ['Interval', 'الفترة'], ['Boundary', 'حدود القطعة'], ['Vertex', 'الرأس'], ['Radius', 'نصف القطر'], ['Diameter', 'القطر'], ['Perpendicular', 'العمودي'], ['Tangent', 'المماس'], ['Clockwise', 'مع عقارب الساعة'], ['Cell', 'الخلية'], ['Feddan', 'الفدان'], ['Selection', 'التحديد'], ['Slope', 'الميل']];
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
    /* v3623 (Main 19:20): the notes panel was built with the English word only and the Arabic sat in data-ar, which nothing
       applied here - the panel read «✕ Close Notes» in Arabic mode. The visible word is chosen from the interface language
       at build time; the data-ar value stays for the other paths. */
    function _arUI(){ try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { return false; } }
    function head(mode) { return '<div style="position:sticky;top:0;background:#010409;border-bottom:1px solid #30363d;padding:8px;display:flex;gap:8px;align-items:center;z-index:2"><button id="scnBack" data-ar="' + (_arUI() ? (mode === 'root' ? 'Close' : (mode === 'list' ? 'Back' : 'Notes')) : (mode === 'root' ? 'إغلاق' : (mode === 'list' ? 'رجوع' : 'ملاحظات'))) + '" data-no-i18n="1" style="' + bs + '">' + (_arUI() ? (mode === 'root' ? '\u2715 إغلاق' : (mode === 'list' ? '\u2190 رجوع' : '\u2190 ملاحظات')) : (mode === 'root' ? '\u2715 Close' : (mode === 'list' ? '\u2190 Back' : '\u2190 Notes'))) + '</button><span style="flex:1"></span>' + (mode === 'page' ? '<button id="scnBig" style="' + bs + '">Aa</button>' : '') + '</div>'; }
    // Level 1: the Notes screen holds ONE folder. Level 2: inside the folder, every command. Level 3: the explanation.
    function root() {
        const o = ov();
        o.innerHTML = head('root') + '<div style="padding:14px"><h2 data-ar="' + (_arUI() ? 'Notes' : 'ملاحظات') + '" data-no-i18n="1" style="margin:10px 0 12px;font-size:22px">' + (_arUI() ? 'ملاحظات' : 'Notes') + '</h2><div id="scnFolder" style="display:flex;justify-content:space-between;align-items:center;min-height:64px;padding:8px 14px;background:#161b22;border:1px solid #30363d;border-radius:10px"><span style="font-size:18px"><svg width="1.1em" height="1em" viewBox="0 0 22 18" style="vertical-align:-0.12em;margin-right:6px"><path d="M1 3a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" fill="#e3b341"/></svg>' + (_arUI() ? ' ملاحظات ' : ' Notes ') + '<span data-ar="' + (_arUI() ? '' : '(' + N.length + ' أمر)') + '" data-no-i18n="1" style="color:#8b949e;font-size:13px">(' + N.length + (_arUI() ? ' أمر)' : ' commands)') + '</span></span><span style="color:#8b949e;font-size:20px">\u203a</span></div></div>';
        o.scrollTop = 0;
        o.querySelector('#scnBack').onclick = () => { o.style.display = 'none'; };
        o.querySelector('#scnFolder').onclick = list;
    }
    function list() {
        const o = ov();
        let h = head('list') + '<div style="padding:10px 14px"><h2 style="margin:10px 0 4px;font-size:22px"><svg width="1.1em" height="1em" viewBox="0 0 22 18" style="vertical-align:-0.12em;margin-right:6px"><path d="M1 3a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" fill="#e3b341"/></svg> Notes</h2><div style="color:#8b949e;font-size:13px">' + N.length + ' commands. Open a command to see its explanation.</div><input id="scnQ" placeholder="Search a command" dir="ltr" style="width:100%;box-sizing:border-box;margin:10px 0;min-height:44px;padding:0 12px;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:16px">';
        N.forEach((n, i) => { h += '<div data-i="' + i + '" data-q="' + (n.en + ' ' + (AR[n.en] || '') + ' ' + n.g).toLowerCase().replace(/[&"<>]/g, ' ') + '" style="display:flex;justify-content:space-between;align-items:center;min-height:50px;padding:6px 12px;margin:4px 0;background:#161b22;border:1px solid #30363d;border-radius:8px"><span style="font-size:16px"><span dir="ltr">' + n.en.replace(/&/g, '&amp;') + '</span> <span dir="rtl" style="color:#8b949e;font-size:14px">' + (AR[n.en] || '') + '</span></span><span style="color:#8b949e">' + (n.hard ? 'detailed \u203a' : '\u203a') + '</span></div>'; });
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
                  const msg = 'CSV: column order unconfirmed - row ' + sus[0].i + ' starts with ' + normDigits(sus[0].l).split(',')[0].trim() + ' (looks like a coordinate, not a point id). Nothing imported. Add a header row (ID,E,N,Z,Code) or use Text Options to set the column order. / ترتيب الأعمدة غير مؤكد: لم يُستورد شيء، أضف صف عناوين أو حدّد الترتيب من Text Options';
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
                const pushAll = (pts, tag) => { saveHistory(); pts.forEach(p => entities.push(Object.assign({ type: 'point', layer: 'POINTS', fmt: tag }, p))); try { closeModal(); } catch (_) { } try { zoomExtents(); render(); } catch (_) { } cmdPrompt.innerText = 'IMPORTED ' + pts.length + (pts.length === 1 ? ' POINT' : ' POINTS') + ' [' + tag + ']' + (window.SC_commentLines ? ' | ' + window.SC_commentLines + ' comment line(s) skipped' : ''); };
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
                const NE = a => ({ e: +a[0], n: +a[1], z: +a[2] });
                if (R.every(a => a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]) && !isNum(a[3]))) { pushAll(mk(a => Object.assign(NE(a), { id: a[3], code: a.slice(4).join(' ') })), 'ENZ+ID'); return; }
                if (R.every(a => a.length === 3 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]))) {
                    const idLike = R.every(a => /^\d{1,5}$/.test(a[0]));
                    const coordSized = R.every(a => Math.abs(+a[1]) >= 1000 || Math.abs(+a[2]) >= 1000);
                    if (idLike && coordSized) { pushAll(mk(a => ({ id: a[0], e: +a[1], n: +a[2], z: 0, code: '' })), 'PEN'); return; }
                    pushAll(mk(a => Object.assign(NE(a), { id: '', fromFile: true, code: '' })), 'ENZ');
                    if (idLike) { try { cmdPrompt.innerText = 'COLUMN CHECK: read as E, N, Z / \u0642\u0631\u0623\u062A: \u0634\u0631\u0642\u060C \u0634\u0645\u0627\u0644\u060C \u0645\u0646\u0633\u0648\u0628'; if (window.SC_toast) SC_toast(window.SC_t('COLUMN CHECK: 3 small numbers per line were read as E, N, Z (no point numbers). If the first column is point numbers, tell me and I will read it as ID, E, N.'), 9000); } catch (_) { } }
                    return;
                }
                if (R.every(a => a.length === 2 && isNum(a[0]) && isNum(a[1]) && a[0].indexOf('.') < 0 && a[1].indexOf('.') < 0)) {
                    if (R.every(a => Math.abs(+a[0]) >= 1000 || Math.abs(+a[1]) >= 1000)) { pushAll(mk(a => ({ id: '', fromFile: true, e: +a[0], n: +a[1], z: 0, code: '' })), 'EN'); return; }
                    try { cmdPrompt.innerText = 'NOT IMPORTED: 2 small numbers per line / \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0627\u0633\u062A\u064A\u0631\u0627\u062F'; if (window.SC_toast) SC_toast(window.SC_t('NOT IMPORTED: each line has only 2 small numbers - cannot tell E,N from point numbers. Use coordinate-sized values or 3+ columns.'), 9000); } catch (_) { }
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
            if (!r) { const t = line.trim(); if (/^(00|01|03|06|07|10|13)[A-Za-z]{2}/.test(t)) { recSkip++; return; }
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
        let extra = 0;
        if (keep.length) { const b4 = entities.length; prev(keep.join('\n')); extra = entities.length - b4; }
        else { try { closeModal(); } catch (e) { } }
        if (!add.length && !extra && window.SC_sdrLongIds && window.SC_sdrLongIds.length) { const L = window.SC_sdrLongIds; window.SC_sdrLongIds = null; cmdPrompt.innerText = window.SC_one('لم تُستورد أي نقطة - مرفوض', 'IMPORTED 0 POINTS - REFUSED ') + L.length + ' SDR 02 RECORD(S): id longer than 16 characters (line length ' + L.map(x => x.len + ', id ' + x.id).slice(0, 3).join('; ') + ')'; }
        if (add.length) { try { zoomExtents(); render(); } catch (e) { } } // A22: the view goes to the new points also when some lines were left over
        if (add.length) { const sk = keep.length && !extra ? keep.length : 0; const _gn = window.SC_gsiSkipNote || ''; window.SC_gsiSkipNote = ''; const _UM = { '1': 'feet, last digit 1/1000 ft', '6': 'metres, last digit 1/10 mm', '7': 'feet, last digit 1/10000 ft', '8': 'metres, last digit 1/100 mm' }; const _gu = (window.SC_gsiUnits && window.SC_gsiUnits.size) ? ' | GSI UNIT CODE ' + [...window.SC_gsiUnits].map(u => u + ' (' + (_UM[u] || 'unknown, read as metres, last digit 1 mm') + ')').join(', ') : ''; window.SC_gsiUnits = null; const _sl = (window.SC_sdrLongIds && window.SC_sdrLongIds.length) ? ' | REFUSED ' + window.SC_sdrLongIds.length + ' SDR 02 RECORD(S): id longer than 16 characters (line length ' + window.SC_sdrLongIds.map(x => x.len + ', id ' + x.id).slice(0, 3).join('; ') + ')' : ''; window.SC_sdrLongIds = null; const msg0 = 'IMPORTED ' + (add.length + extra) + (add.length + extra === 1 ? ' POINT' : ' POINTS') + ' [' + [...new Set(add.map(a => a.fmt))].join('/') + ']' + (sk ? ' | LINES NOT RECOGNISED, NOT IMPORTED: ' + sk: '') + (recSkip ? ' | RECORD LINES SKIPPED (NOT POINTS): ' + recSkip : '') + (dupSkip ? ' | duplicate point(s) skipped: ' + dupSkip : '') + (dupId ? ' | REFUSED ' + dupId + ' ROW(S): DUPLICATE ID ' + dupIdNames.slice(0, 6).join(', ') + (dupIdNames.length > 6 ? ' ...' : '') : '') + _gn + _gu + _sl + (function () { try { const _w = window.scZoneOutWarn ? scZoneOutWarn(add) : ''; return _w ? ' | ' + _w : ''; } catch (_) { return ''; } })(); cmdPrompt.innerText = window.SC_t ? window.SC_t(msg0) : msg0; }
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
    /* v3935 (Main 26 Dec 23:31, owner order «طبعا اه»: the file's own header decides the order): the reader used to
       know only "an east/north pair" and took the first such column as east, so a header of P,N,E,Z (north before
       east) came out with E and N swapped. East and north are now named on their own. lon/lat keep the pair path. */
    const EE = /^(x|e|east|easting)$/i;
    const NN = /^(y|n|north|northing)$/i;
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
        if (!d) return s.split(/\s+/).map(x => (/^[+-]?\d+,\d+$/.test(x) ? x.replace(',', '.') : x));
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
            const roles = h0.map(t => ID.test(t) ? 'id' : EE.test(t) ? 'e' : NN.test(t) ? 'n' : EN.test(t) ? 'en' : ZZ.test(t) ? 'z' : CD.test(t) ? 'code' : '?');
            const _hasEN = roles.includes('e') && roles.includes('n');
            if (_hasEN || roles.filter(r => r === 'en').length >= 2) { hdr = { names: h0, roles }; start = 1; }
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
            idC = hdr.roles.indexOf('id');
            const _iE = hdr.roles.indexOf('e'), _iN = hdr.roles.indexOf('n');
            if (_iE >= 0 && _iN >= 0) { c1 = _iE; c2 = _iN; }   /* v3935: the header names east and north, whatever their order */
            else { const en = hdr.roles.map((r, i) => r === 'en' ? i : -1).filter(i => i >= 0); c1 = en[0]; c2 = en[1]; }
            zC = hdr.roles.indexOf('z'); cdC = hdr.roles.indexOf('code');
        } else {
            // headerless numeric tables: same count on every row; the preview shows the detected mapping before anything imports
            const w = rows[0].length; if (rows.some(r => r.length !== w)) return null;
            if (w >= 4 && w <= 6 && rows.every(r => /^\d{1,9}$/.test(r[0]) && NUM.test(r[1]) && NUM.test(r[2]) && NUM.test(r[3]))) {
                // integer number + 3 numeric columns: only when the magnitudes decide the axes on EVERY row (one value >=1e6 northing, the other <1e6 easting); otherwise the existing importers decide as before
                if (!rows.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); })) return null;
                idC = 0; c1 = 1; c2 = 2; zC = 3; cdC = w > 4 ? 4 : -1;
            } else if (w >= 4 && w <= 6 && rows.every(r => NUM.test(r[1]) && NUM.test(r[2]) && (!r[3] || NUM.test(r[3])) && /^[^,;\t"]{1,32}$/.test(String(r[0]).trim())) && rows.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); })) {
                // v263+1: id + E + N + Z (+ code) with a short alphanumeric id, e.g. a 2-row CSV whose first cell is a code
                idC = 0; c1 = 1; c2 = 2; zC = 3; cdC = w > 4 ? 4 : -1;
            } else if (w === 3 && rows.every(r => NUM.test(r[0]) && NUM.test(r[1]) && NUM.test(r[2]))) {
                const idLike = rows.every(r => /^\d{1,5}$/.test(r[0].trim()));
                const coordSized = rows.every(r => Math.abs(+r[1]) >= 1000 || Math.abs(+r[2]) >= 1000);
                const firstIsCoord = rows.every(r => /\d{6,}|\./.test(r[0]));
                if (idLike && coordSized) { idC = 0; c1 = 1; c2 = 2; zC = -1; cdC = -1; }
                else if (firstIsCoord) { idC = -1; c1 = 0; c2 = 1; zC = 2; cdC = -1; }
                else return null;
            } else if (w === 2 && rows.every(r => NUM.test(r[0]) && NUM.test(r[1]) && r[0].indexOf('.') < 0 && r[1].indexOf('.') < 0 && (Math.abs(+r[0]) >= 1000 || Math.abs(+r[1]) >= 1000))) {
                idC = -1; c1 = 0; c2 = 1; zC = -1; cdC = -1;
            } else return null;
        }
        // v274 (Main 12:25, LL-1): a header that names lat/lon columns means degrees - convert to the active zone (export round trip)
        const llMode = hdr ? (/^(lat|latitude)$/i.test(String(hdr.names[c1])) && /^(lon|long|longitude)$/i.test(String(hdr.names[c2])) ? 'latlon' : (/^(lon|long|longitude)$/i.test(String(hdr.names[c1])) && /^(lat|latitude)$/i.test(String(hdr.names[c2]))) ? 'lonlat' : '') : '';
        if (c1 === undefined || c2 === undefined) return null;
        const pts = [];
        for (let i = 0; i < rows.length; i++) {
            const r = rows[i], a = r[c1], b = r[c2];
            if (!NUM.test(a) || !NUM.test(b)) return null;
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
        return pts.length >= (hdr ? 2 : 1) ? { pts, hdr: !!hdr, dropped: droppedRows, droppedRows, eName, nName, zName } : null;
    }
    window.SC_tableParse = parse;
    function dlg(res, accept) {
        for (let i = 0; i < res.pts.length; i++) { const p = res.pts[i]; if (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) >= 1e8 || Math.abs(p.n) >= 1e8) { showErr('Coordinates outside any plausible range - check the column mapping / الإحداثيات خارج النطاق المعقول'); return; } }
        const E = res.pts.map(p => p.e), N = res.pts.map(p => p.n), mn = a => { let m = Infinity; for (let i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }, mx = a => { let m = -Infinity; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; };
        const d = document.createElement('div'); d.id = 'scTblDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91020;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-weight:bold;font-size:14px;">' + t + '</button>';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,340px);color:#e6edf3;font-size:13px;line-height:1.6;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + (window.SC_T2?SC_T2('معاينة الاستيراد','Import preview'):'Import preview') + '</div>' +
            '<div style="margin-top:8px;">' + res.pts.length + ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? ' نقطة' : ' points') + (res.hdr ? ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? ' (تم تخطي سطر العنوان)' : ' (header skipped)') : '') + (res.wrapped ? ' (broken lines rebuilt)' : '') + '</div>' + (res.dropped ? '<div style="color:#d29922;font-size:12px;">آخر سجل ناقص تم تجاهله / last incomplete record ignored (' + res.dropped + ' values)</div>' : '') +
            '<div style="font-family:monospace;">E: ' + mn(E).toFixed(3) + ' → ' + mx(E).toFixed(3) + '<br>N: ' + mn(N).toFixed(3) + ' → ' + mx(N).toFixed(3) + '</div>' +
            '<div style="font-family:monospace;color:#8b949e;">' + res.pts.slice(0, 3).map(p => p.id + '  ' + p.e.toFixed(3) + '  ' + p.n.toFixed(3) + '  ' + p.z.toFixed(3)).join('<br>') + '</div>' +
            (res.eName ? '<div style="color:#8b949e;font-size:11px;">' + ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? '\u0627\u0644\u0623\u0639\u0645\u062F\u0629' : 'Columns') + ': E \u2190 "' + String(res.eName).replace(/</g, '&lt;') + '", N \u2190 "' + String(res.nName).replace(/</g, '&lt;') + '"' + (res.zName ? ', Z \u2190 "' + String(res.zName).replace(/</g, '&lt;') + '"' : '') + '</div>' : '') +
            (() => { /* v263 (Main 20:20 item 21): never show a zone the coordinates contradict */ const z = String(activeCoordSys || ''); if (/^UTM/i.test(z)) { const lo = mn(E), hi = mx(E), nl = mn(N), nh = mx(N); if (lo < 0 || hi > 1000000 || nl < 0 || nh > 10000000) return '<div style="color:#f85149;font-size:12px;">Zone ' + z + ' does not fit these coordinates (E ' + lo.toFixed(0) + ' .. ' + hi.toFixed(0) + ', N ' + nl.toFixed(0) + ' .. ' + nh.toFixed(0) + '): a UTM easting is 0 to 1,000,000 and a northing 0 to 10,000,000. Check the file or the zone before importing. / المنطقة ' + z + ' لا تناسب هذه الإحداثيات، راجع الملف أو المنطقة قبل الاستيراد</div>'; } return '<div style="color:#8b949e;font-size:11px;">' + ((window.SC_lang && SC_lang() === 'ar') ? 'النطاق: ' : 'Zone: ') + z + '</div>'; })() +
            B('scTblOk', (window.SC_T2?SC_T2('استيراد','Import'):'Import'), '#238636') + B('scTblNo', ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? 'إلغاء' : 'Cancel'), '#21262d') + '</div>';
        document.body.appendChild(d);
        document.getElementById('scTblOk').onclick = () => { d.remove(); accept(); };
        document.getElementById('scTblNo').onclick = () => { d.remove(); window.SC_importPending = false; cmdPrompt.innerText = 'IMPORT CANCELLED'; };
    }
    function showErr(msg) {
        window.SC_importPending = false;
        const d = document.createElement('div'); d.id = 'scTblErr';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91020;background:transparent;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(90px + env(safe-area-inset-bottom,0px));';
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
        try { cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('معاينة الاستيراد: اضغط استيراد لإضافة ' + res.pts.length + ' نقطة') : ('IMPORT PREVIEW: tap Import to add ' + res.pts.length + (res.pts.length === 1 ? ' point' : ' points') + ' / \u0645\u0639\u0627\u064a\u0646\u0629'); } catch (_) { }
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
            try { if (entities.length < 3000) localStorage.setItem('SurveyCAD_Backup', JSON.stringify({ entities: entities, idTags: idTags, sys: activeCoordSys, layers: LC() })); } catch (_) {}
            try { zoomExtents(); render(); } catch (_) {}
            // v263+1 (Main): nothing is dropped without a count and a reason
            const dropMsg = res.dropped ? (res.wrapped ? ' | last broken record ignored: ' + res.dropped + ' value(s) not imported' : ' | last incomplete line not imported: ' + res.dropped + (res.dropped === 1 ? ' line' : ' lines') + ' (fewer columns than the header)') : '';
            const _zwT = (window.scZoneOutWarn ? scZoneOutWarn(_okPts) : ''); // v300: a table from another UTM zone is named
            cmdPrompt.innerText = 'IMPORTED ' + _okPts.length + (_okPts.length === 1 ? ' POINT' : ' POINTS') + ' (table)' + (_refT ? ' | REFUSED ' + _refT + ' ROW(S): DUPLICATE ID ' + _dupT.slice(0, 6).join(', ') + (_dupT.length > 6 ? ' ...' : '') : '') + dropMsg + (_zwT ? ' | ' + _zwT : '');
        });
    };
})();

// ===== js/version.js =====
// JannahCAD - VERSION + RELIABLE UPDATE (additive). Version is bumped together with sw.js CACHE_NAME on every deploy.
window.SC_VERSION = 'v4192';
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

    // nuclear update: unregister service workers, clear the APP caches (never sc-vendor / sc-share), reload from the network
    window.SC_updateNow = async function (opts) {
        // v259 (Main, 06:30): the 15 s reload guard must never swallow a TAP. Every user-facing update button passes
        // {force:true} and always runs the whole update (save, cache cleanup, reload). Only an unforced call keeps the
        // guard, which is there to stop automatic reload loops - never a deliberate update.
        const force = !!(opts && opts.force);
        if (!force) { try { if (Date.now() - (+sessionStorage.getItem('sc_rl') || 0) < 15000) return; } catch (_) {} }
        // v259 (Main, 06:15): the old code wrote a backup ONLY under 3000 items, so a large drawing was updated with
        // nothing saved. Now the project is saved in every case through saveProjectLocal, which is the drawings.js path:
        // for a big drawing it starts the device-storage write immediately, and SC_reloadOnce (wrapped there since v255)
        // flushes and waits for that write, and refuses to reload if it failed. A failed small-drawing save stops here.
        window.SC_saveOK = undefined;
        // v259 (adversarial pass, 07:35): a storage write can also THROW (quota, private mode) instead of returning a
        // false flag - in that case SC_saveOK is never written, so a thrown save counts as a failed save too.
        let saveThrew = false;
        try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { saveThrew = true; }
        if (saveThrew || window.SC_saveOK === false) { try { if (window.SC_toast) window.SC_toast('\u2716 ' + (window.SC_t ? window.SC_t('Update cancelled: the project could not be saved. Nothing was changed.') : 'Update cancelled: the project could not be saved. Nothing was changed.'), 12000); } catch (_) {} return; }
        try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } catch (_) {}
        // v259 (Main, 06:15): app caches only. sc-vendor (18 MB of drawing libraries) and sc-share are version
        // independent - sw.js's own cleanup already skips them - and deleting them made every update re-download 18 MB.
        try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k !== 'sc-vendor' && k !== 'sc-share').map(k => caches.delete(k))); } catch (_) {}
        // v259 (Main, 06:25): a deliberate update must never be swallowed by the 15 s reload guard (sc_rl). The guard
        // exists to stop reload loops; this reload is the one the user asked for, so the window is cleared first.
        try { sessionStorage.removeItem('sc_rl'); } catch (_) {}
        /* v3567 (Main 06:39): the update dialog's own container is taken out of the page here, so nothing of it is
           left behind when the update closes (measured: the box stayed in the DOM under the home screen). */
        try { const _vd = document.getElementById('scVerDlg'); if (_vd) _vd.remove(); } catch (_) { }
        SC_reloadOnce(location.pathname + '?u=' + Date.now());
    };
    function openVer() {
        if (document.getElementById('scVerDlg')) return;
        const d = document.createElement('div'); d.id = 'scVerDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91020;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(86vw,320px);color:#e6edf3;text-align:center;">' +
            '<div style="font-size:17px;font-weight:bold;">JanH CAD &amp; GPS ' + V + '</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;"' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '>\u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0622\u0646 \u064a\u0645\u0633\u062d \u0627\u0644\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u0645\u0624\u0642\u062a\u0629 \u0648\u064a\u0639\u064a\u062f \u0627\u0644\u062a\u062d\u0645\u064a\u0644 (\u064a\u064f\u062d\u0641\u0638 \u0639\u0645\u0644\u0643 \u0623\u0648\u0644\u0627\u064b).</div>' : '>Update now clears the cache and reloads (your work is saved first).</div>') + '' +
            '<button id="scVerUp" style="width:100%;min-height:48px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;"' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '>\u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0622\u0646</button>' : '>Update now</button>') + '' +
            '<button id="scVerX" style="width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:15px;"' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '>\u0625\u063a\u0644\u0627\u0642</button></div>' : '>Close</button></div>') + '';
        document.body.appendChild(d);
        document.getElementById('scVerX').onclick = () => d.remove();
        document.getElementById('scVerUp').onclick = () => { document.getElementById('scVerUp').textContent = '...'; window.SC_updateNow({force:true}); };
    }
    window.SC_openVersion = openVer;
    // after an update: say so once (the page reloads by itself, so without this the owner never sees that it updated)
    try {
        const lv = localStorage.getItem('SC_lastVer');
        if (lv && lv !== V) setTimeout(() => { try { window.SC_notify && window.SC_notify.show(window.SC_one('تم التحديث', 'Updated'), window.SC_one('JannahCAD من ' + lv + ' إلى ' + V, 'JannahCAD ' + lv + ' to ' + V), 'ok'); } catch (_) {} }, 7500);
        localStorage.setItem('SC_lastVer', V);
    } catch (_) {}

    // a new service worker took control (skipWaiting): reload now if idle, otherwise show a banner
    let shown = false;
    window.SC_reloadForUpdate = function () {
        /* v3659 (owner 08:26, via Main): a new service worker taking control must never reload the page and never put a
           bar over the screen. The update happens only from the update icon, which reloads the page itself. */
        return false;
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
        b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#1f6feb;color:#fff;padding:12px;font-size:14px;font-weight:bold;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        b.innerHTML = '<span>إصدار جديد، اضغط للتحديث / New version, tap to update</span><button style="min-height:44px;padding:0 16px;border:0;border-radius:8px;background:#21262d;color:#e6edf3;border:1px solid #30363d;font-weight:bold;">UPDATE</button>';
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
        /* v3738 (Main 23:41): this stripped every parenthesis that held Arabic only, so an Arabic sentence that explains
           itself - "شريط جانبي (أزرار رأسية)" - lost its explanation on screen. The strip exists to remove a bilingual
           gloss from an ENGLISH label; on an Arabic-only sentence the parentheses are content, so they stay. */
        var _arOnly = !/[A-Za-z]/.test(s) && /[\u0600-\u06FF]/.test(s);
        var out = s.replace(/\s*\/\s*[\u0600-\u06FF][^\n]*$/, '');
        if (!_arOnly) out = out.replace(/\s*\([\u0600-\u06FF\s]+\)/g, '');
        return out.replace(/\s*\/\s*[\u0600-\u06FF][\u0600-\u06FF\s]*(?=[:(]|$)/g, '');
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
    /* v3921 (Main 26 Dec 20:16): the pass used to be queued in requestAnimationFrame, so a panel could be painted once
       with its English labels and translate a frame later - that flash is what showed up in screenshots. It now runs
       synchronously inside the mutation callback (still before the paint), guarded so its own text edits cannot re-enter. */
    let q = 0, inRun = false;
    function sched() { if (inRun) return; inRun = true; try { run(); } catch (_) { } finally { inRun = false; } }
    function start() {
        new MutationObserver(function () { if (inRun) return; sched(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
        sched();
    }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    window.SC_englishClean = run;
})();

// ===== js/messages.js =====
// StakeCAD Survey - ADMIN MESSAGING CLIENT (Phase-8, additive).
// Active only when config license.mode === 'server'. In static mode: no-op,
// UI stays hidden, nothing phones home. Polls the license server for
// announcements / admin replies / version control, shows them via SC_notify.
/* v3787 (Main 23 Dec 16:14): ONE request for config/settings.json per page load. Two modules asked for it - the license
   block below with the normal cache and the license gate with cache:'no-store' - so every start paid two round trips
   (measured on the live site: the second request started ~110 ms after the first and finished inside the boot window).
   The single request keeps cache:'no-store', which is the freshness the license path relies on, and every caller reads
   the same parsed object. Nothing else changes: same URL, same fields, same failure handling (null). */
window.SC_cfgJson = window.SC_cfgJson || (function () {
    let _p = null;
    return function () {
        if (!_p) _p = fetch('config/settings.json', { cache: 'no-store' }).then(r => (r && r.ok) ? r.json() : null).catch(() => null);
        return _p;
    };
})();
(function () {
    let base = null, appVersion = '';
    try {
        window.SC_cfgJson().then(cfg => {
            if (!cfg) return;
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

    function store() {
        try { const o = JSON.parse(localStorage.getItem(LS)); return (o && typeof o === 'object' && !Array.isArray(o) && o.list && typeof o.list === 'object' && !Array.isArray(o.list)) ? o : { current: null, list: {} }; }
        catch (_) { return { current: null, list: {} }; }
    }
    function saveStore(s) {
        try { localStorage.setItem(LS, JSON.stringify(s)); return true; }
        catch (e) { window.SC_lastSaveError = String((e && e.message) || e); try { if (window.SC_toast && !(window.SC_saveOwned && window.SC_saveOwned())) window.SC_toast(window.SC_tv('✖ SAVE FAILED\nDevice storage is full or blocked: {err}', { err: window.SC_lastSaveError }), 9000); } catch (_) {} return false; }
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

    /* ---- v3547: incremental recovery JOURNAL (owner order: no data may ever be lost) ----
       A full recovery snapshot is a deep copy of every entity (14,641 items = 163 ms, 51,847 = 174 ms), so it can never
       sit on the edit path. Instead every edit that reaches render() appends a tiny record - the entities that actually
       changed - to one small IndexedDB value. The full snapshot still runs on the 2 s tick once the board has been still
       (b5 autoSave), and clears the journal when it lands. Restore = full snapshot + replay of the journal, applied by
       entity id, so a replay is idempotent (an op already inside the snapshot cannot duplicate anything).
       The DB handle is opened once and kept, so a write is issued synchronously in the edit's own frame: a page killed
       right after an edit still has its journal transaction committed. */
    const JK = '__recj';
    let jDb = null, jOps = [], jSeq = 0, jPrev = null, jWrites = 0, jLastMs = 0;
    idb().then(db => { jDb = db; }).catch(() => {});
    function jPutNow() {
        /* v3921 (data safety, Main 26 Dec): the journal lives in IndexedDB, whose put is asynchronous and can be dropped
           when the page closes. This tiny marker is written SYNCHRONOUSLY to localStorage, so the next launch always
           knows a journal exists and offers it - even when no full snapshot was written yet (big boards). */
        /* NOTE (measured limit, not a defect): if the whole BROWSER PROCESS is killed with SIGKILL, Chrome discards the
           writes it has not flushed to disk yet - localStorage and IndexedDB both - so this marker and the journal are
           lost and the board comes back empty. Every normal close, tab kill and renderer crash keeps them (measured:
           page.close, chrome://crash, reload at 1.5/2/5/10/30 s). Nothing in the page can fix a process kill; do not
           read it as a recovery bug. */
        try { localStorage.setItem('SC_RecJ', JSON.stringify({ ops: jOps.length, seq: jSeq, ts: Date.now(), base: (window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || '' })); } catch (_) { }
        if (!jDb) return;
        const d = { seq: jSeq, ts: Date.now(), ops: jOps };
        try { const tx = jDb.transaction('d', 'readwrite'); tx.objectStore('d').put(d, JK); jWrites++; } catch (_) { }
    }
    window.SC_journalClear = function () { jOps = []; try { localStorage.removeItem('SC_RecJ'); } catch (_) { } jPutNow(); };
    /* v3548: a command that changes an entity IN PLACE (move, rotate, mirror, scale, grip drag, point edit) keeps the same
       object, so the reference diff above cannot see it. Those commands call SC_journalTouch(ent) with the entity they
       touched; the write is coalesced to at most one per 250 ms and forced immediately when the finger lifts, so a page
       killed at the end of a gesture still has the final position in the journal. */
    let jLastPut = 0, jPendMap = null, jPendT = 0;
    function jFlushTouch() {
        if (!jPendMap || !jPendMap.size) return;
        try { jPendMap.forEach(e => { jOps.push((e && e.id) ? { o: 'a', e: e } : { o: 't', e: e, idx: (typeof entities !== 'undefined' && entities) ? entities.indexOf(e) : -1 }); jSeq++; }); } catch (_) { }
        jPendMap.clear();
        if (jOps.length > 400) jOps = jOps.slice(-400);
        jPutNow(); jLastPut = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
    }
    window.SC_journalTouch = function (ent) {
        try {
            try { if (ent && window.SC_hatchBump) window.SC_hatchBump(ent); } catch (_) { }   // v3549: this entity's hatch plan is stale now
            if (!ent || !ent.id) return;
            if (!jPendMap) jPendMap = new Map();
            jPendMap.set(ent.id || ('#' + ((typeof entities !== 'undefined' && entities) ? entities.indexOf(ent) : -1)), ent);
            const now = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
            if (now - jLastPut >= 250) { clearTimeout(jPendT); jPendT = 0; jFlushTouch(); }
            else if (!jPendT) jPendT = setTimeout(() => { jPendT = 0; jFlushTouch(); }, 260);
        } catch (_) { }
    };
    window.SC_journalFlush = function () { try { clearTimeout(jPendT); jPendT = 0; jFlushTouch(); } catch (_) { } };
    ['pointerup', 'touchend', 'touchcancel', 'mouseup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { try { window.SC_journalFlush(); } catch (_) { } }, true));
    window.SC_journalStats = () => ({ ops: jOps.length, seq: jSeq, writes: jWrites, lastMs: jLastMs, db: !!jDb });
    window.SC_journalSync = function () {
        const t0 = (window.performance && performance.now) ? performance.now() : 0;
        try {
            /* v3921 (root cause, measured 26 Dec 20:43): the base copy jPrev used to be seeded on the first call that
               got PAST the dirty check - i.e. on the first call AFTER the first edit - so that edit was always compared
               against itself and produced zero ops. On a board that is opened, edited once and closed (exactly the
               51,807 case) the journal stayed empty and nothing could be offered. Seed first, then decide. */
            const cur0 = (typeof entities !== 'undefined') ? entities : null; if (!cur0) return;
            if (!jPrev) { jPrev = cur0.slice(); return; }
            if (!window.SC_dirty) {
                /* keep the base honest while idle (an import changes the array with the flag off), without journaling */
                if (jPrev.length !== cur0.length || jPrev[0] !== cur0[0]) jPrev = cur0.slice();
                return;
            }
            /* v3550: an import (or any bulk change) is not journaled. It used to be: every entity the import added
               became an op, and the put that cloned 400 of them held the main thread for 436 ms and 722 ms during one
               open of board-3 (measured) - 1.16 s of an 8.1 s open, all of it my own journal. The import writes its own
               complete copy when it finishes, and the idle full snapshot is the base, so nothing is lost by skipping it. */
            if (window.SC_importBusy) return;
            const cur = (typeof entities !== 'undefined') ? entities : null; if (!cur) return;
            if (!jPrev) { jPrev = cur.slice(); return; }
            const a = jPrev, b = cur, na = a.length, nb = b.length;
            /* v3921 (measured 26 Dec 20:41): on a big board (51,807) this runs on every frame, and the slice below
               allocates a 51,807-element copy. Nothing changed if the length and both ends are the same object - an
               in-place edit (move/rotate/grip) arrives through SC_journalTouch instead, so this cannot miss one.
               Small boards keep the full reference diff. */
            if (window.SC_isBig && window.SC_isBig() && na === nb && a[0] === b[0] && a[nb - 1] === b[nb - 1]) return;
            let k = 0; const m = na < nb ? na : nb;
            while (k < m && a[k] === b[k]) k++;
            if (k === m && na === nb) return;                    // nothing changed since the last sync
            const ops = [];
            if (nb > na && b[k + (nb - na)] === a[k]) {          // pure insert at k
                for (let i = k; i < k + (nb - na); i++) ops.push({ o: 'a', e: b[i] });
            } else if (na > nb && a[k + (na - nb)] === b[k]) {    // pure delete at k
                for (let i = k; i < k + (na - nb); i++) ops.push({ o: 'd', i: (a[i] && a[i].id) || null });
            } else {                                             // replaced / mixed: compare by reference
                const seen = new Set(); for (let i = 0; i < na; i++) seen.add(a[i]);
                for (let i = 0; i < nb; i++) if (!seen.has(b[i])) { ops.push({ o: 'a', e: b[i] }); if (ops.length > 2000) break; }
                if (ops.length <= 2000) { const c2 = new Set(); for (let i = 0; i < nb; i++) c2.add(b[i]); for (let i = 0; i < na; i++) if (!c2.has(a[i])) ops.push({ o: 'd', i: (a[i] && a[i].id) || null }); }
            }
            jPrev = b.slice();
            if (!ops.length) return;
            if (ops.length > 50) { window.SC_journalBulkSkip = (window.SC_journalBulkSkip || 0) + 1; return; }   // v3550: bulk change, the snapshot covers it
            /* an entity with no id cannot be replayed by id, so it is not journaled; the idle snapshot covers it and the
               flag keeps the caller honest about it (the journal never claims coverage it does not have). */
            /* v3921 (root cause 2, measured 26 Dec 20:44): a drawn line carries no `id` - only points get a P-number -
               so every drawing command was refused here and the journal stayed empty (that is why the 51,807 board lost
               its line). An entity without an id is journaled as an append ('n') and replayed by VALUE: appended when the
               base does not already hold the same entity near its end, otherwise treated as an in-place edit of it. */
            let noId = 0;
            for (let i = 0; i < ops.length; i++) { const op0 = ops[i]; if (op0.o === 'a' && !(op0.e && op0.e.id)) { op0.o = 'n'; noId++; } }
            if (noId) window.SC_journalNoId = (window.SC_journalNoId || 0) + noId;
            jOps = jOps.concat(ops); jSeq++;
            if (jOps.length > 400) jOps = jOps.slice(-400);       // bounded: the idle snapshot is the base
            jPutNow();
            jLastMs = Math.round(((window.performance && performance.now) ? performance.now() : 0) - t0);
        } catch (_) { }
    };
    /* v3921 (data safety, Main 26 Dec 20:41 - measured): this used to wrap window.render once, while the file was being
       evaluated. Four modules (b4.js, areashow.js, b2.js, b3.js) assign window.render AFTER this point, so the wrapper
       was replaced and SC_journalSync never ran on a real edit: journal ops stayed 0 on 51,807 after a tool-drawn line.
       Now the wrapper is re-applied after load and after later swaps, and a 500 ms tick is the safety net that does not
       depend on window.render at all. Both paths are free when nothing changed (length + both ends check above). */
    (function () {
        const wrap = () => {
            try {
                const r0 = window.render;
                if (typeof r0 !== 'function' || r0.__j) return !!r0;
                const w = function () { try { window.SC_journalSync(); } catch (_) { } return r0.apply(this, arguments); };
                w.__j = 1; window.render = w; return true;
            } catch (_) { return false; }
        };
        wrap();
        window.addEventListener('load', wrap);
        [600, 1500, 3000, 6000].forEach(t => setTimeout(wrap, t));
        setInterval(() => { try { if (window.SC_dirty) window.SC_journalSync(); } catch (_) { } }, 500);
    })();
    const bigPend = {};
    /* v3819 (Main 24 Dec 14:02, measured): BigMem is the in-memory copy of every big drawing saved in this session, and
       nothing removed an entry when another board became current. Measured after two opens: bigStore.mem held
       {b3: 51807, "b3 2": 51807} and the JS heap went 53 -> 116 MB, +50 MB per open. A board that is not current and
       whose write to device storage has COMPLETED needs nothing in memory - bigGet(name) reads it back unchanged.
       bigWritten is set only after a put resolved, so an entry is never dropped while its data exists only in memory.
       The current board is never touched, and a pending write is never dropped. */
    const bigWritten = {};
    /* v3819 (Main 24 Dec 14:18): keep at most two boards in memory - the one on screen and the one before it - so the
       ordinary back-and-forth never has to read from device storage. Two earlier variants were rejected by the switch
       test: dropping the previous board broke switching back, and forcing a write at switch time tripped the app's own
       SC_bigSaving guard so the switch did not happen at all. This one never writes and never touches the switch path:
       a timer drops an entry only after its own save has ALREADY completed (bigWritten) and it is not one of the two
       most recent. Nothing is ever dropped while its data is only in memory. */
    const bigOrder = [];
    function bigTrim(cur) {
        try {
            const names = Object.keys(BigMem);
            if (names.length <= 2) return;
            const keep = {};
            if (cur) keep[cur] = 1;
            for (let i = bigOrder.length - 1; i >= 0 && Object.keys(keep).length < 2; i--) { const k = bigOrder[i]; if (BigMem[k]) keep[k] = 1; }
            names.forEach(k => {
                if (keep[k]) return;
                if (!bigWritten[k] || bigPend[k]) return;   // bigWritten is set only after the put resolved, so a fired timer is not 'pending'
                delete BigMem[k];
                const i2 = bigOrder.indexOf(k); if (i2 >= 0) bigOrder.splice(i2, 1);
            });
        } catch (_) { }
    }
    try { setInterval(function () { try { bigTrim(null); } catch (_) { } }, 5000); } catch (_) { }
    function bigSchedule(name, data, now) {
        BigMem[name] = data; if (bigOrder.indexOf(name) < 0) bigOrder.push(name); clearTimeout(bigTimers[name]); delete bigPend[name];
        const go = () => { delete bigPend[name]; delete bigTimers[name]; const t0 = Date.now(); window.SC_bigSaving = (window.SC_bigSaving || 0) + 1; bigPut(name, data).then(() => { bigWritten[name] = 1; window.SC_bigSaving--; window.SC_bigLast = { name: name, items: data.entities.length, ms: Date.now() - t0, ok: true }; if (window.SC_toast && !(window.SC_saveOwned && window.SC_saveOwned())) window.SC_toast((window.SC_saveBigOnly && !(Date.now() - (window.__scDwgSaveOwned || 0) < 4000)) ? window.SC_tv('⚠ Data written to device storage but NOT in the Recent list: {name} ({n} items)', { name: name, n: data.entities.length }) : window.SC_tv('✔ SAVED\n{name}: {n} items (large drawing, device storage)', { name: name, n: data.entities.length }), 3500); }).catch(e => { window.SC_bigSaving--; window.SC_bigLast = { name: name, ok: false, err: String(e && e.message || e) }; if (window.SC_toast && !(window.SC_saveOwned && window.SC_saveOwned())) window.SC_toast(window.SC_tv('✖ SAVE FAILED\n{name}: {err}', { name: name, err: (e && e.message || e) }), 9000); }); };
        if (now || document.visibilityState === "hidden") go(); else { bigPend[name] = 1; bigTimers[name] = setTimeout(go, 700); }
    }
    window.SC_bigPendCount = function () { try { return Object.keys(bigPend).length; } catch (_) { return 0; } };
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
    /* v3552: the ORIGINAL case of every layer name travels with the drawing. It was already kept in SC_layerCase while
       the file was open, but the saved drawing only carried the layer table, so after a save and a re-open every layer
       name came back UPPERCASE - measured on board-2: 1,165 lines of the DXF export differed, every one of them a layer
       name and nothing else (0 differences in any coordinate, length or value). The map rides along as one extra entry
       in the layer array, so no save format changes and an older save (which has no such entry) loads exactly as before. */
    const LC = function () { const a = Array.from(layers); try { const c = window.SC_layerCase; if (c && typeof c === 'object' && Object.keys(c).length) a.push(['__lcase', c]); } catch (_) { } return a; };
    function RL(a) { try { if (Array.isArray(a)) a.forEach(p => { if (p && p[0] === '__lcase' && p[1] && typeof p[1] === 'object') { window.SC_layerCase = p[1]; return; } if (p && p[0] && p[1]) layers.set(p[0], p[1]); }); } catch (_) {} }
    window.SC_clayerRestore = function (d) { try { if (!d || !d.clayerSet) return; const v = String(d.clayer == null ? '' : d.clayer); window.SC_curLayer = (v && layers.has(v)) ? v : ''; } catch (_) {} }; // v3554: a saved drawing keeps its current layer (CLAYER), never a silent reset to 0

    window.SC_restoreLayers = RL;
    function resetLayers() { try { if (window.SC_tempMarks) window.SC_tempMarks.length = 0; } catch (_) {} try { layers.clear(); layers.set('0', { color: '#8b949e', visible: true, locked: false }); layers.set('POINTS', { color: '#ffd54f', visible: true, locked: false }); layers.set('LINES', { color: '#58a6ff', visible: true, locked: false }); layers.set('DESIGN', { color: '#3fb950', visible: true, locked: false }); } catch (_) {} }
    window.SC_resetLayers = resetLayers;
    function snapshot() {
        if (entities.length > BIG_N) return { view: (function () { try { return { s: scale, x: offsetX, y: offsetY }; } catch (e) { return null; } })(), entities: [], big: true, items: entities.length, pts: entities.filter(e => e.type === 'point').length, thumbEnts: thumbSample(entities), idTags: [], sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1, clayer: (window.SC_curLayer || ''), clayerSet: 1, layers: LC(), ltypes: window.SC_ltypes || {}, updatedAt: Date.now(), impV: window.SC_IMPV || 0 };
        return { view: (function () { try { return { s: scale, x: offsetX, y: offsetY }; } catch (e) { return null; } })(), entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1, clayer: (window.SC_curLayer || ''), clayerSet: 1, layers: LC(), ltypes: window.SC_ltypes || {}, updatedAt: Date.now(), impV: window.SC_IMPV || 0 };
    }
    /* v3914 (Main 26 Dec 18:05, from the owner's screenshot of My Drawings): the row read "(open) ... 51807 items - 50 KB"
       inside the Arabic interface - an English word, an English unit and a count that ended up at the far end of the line
       under RTL. The line is now built in the interface's own language: "51807 عنصر - 50 ك.ب" in Arabic (count first, then
       the unit, the number wrapped so bidi cannot move it) and the same as before in English. */
    function _scIsAr() {
        try { return (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar'); } catch (_) { return false; }
    }
    function _scNum(n) { return '<bdi dir="ltr">' + n + '</bdi>'; }
    function drawingInfo(d) {
        const n = d.big ? d.items : (d.entities || []).length;
        const kb = Math.max(1, Math.round(JSON.stringify(d).length / 1024));
        if (_scIsAr()) return _scNum(n) + ' ' + String(window.SC_nItems(n)).replace(/^\d+\s*/, '') + ' - ' + _scNum(kb) + ' ك.ب';
        return n + (n === 1 ? ' item' : ' items') + ' - ' + kb + ' KB';
    }
    function drawingWhen(ts) {
        try {
            if (_scIsAr()) {
                const dt = new Date(ts || 0);
                const p2 = v => (v < 10 ? '0' : '') + v;
                let h = dt.getHours(); const pm = h >= 12;
                h = h % 12; if (h === 0) h = 12;
                return '<bdi dir="rtl">' + p2(dt.getDate()) + '/' + p2(dt.getMonth() + 1) + '/' + dt.getFullYear() + '\u060c ' + h + ':' + p2(dt.getMinutes()) + ':' + p2(dt.getSeconds()) + ' ' + (pm ? '\u0645' : '\u0635') + '</bdi>';
            }
            return new Date(ts || 0).toLocaleString();
        } catch (_) { return ''; }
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

    /* v3916 (Main 26 Dec 18:39): ONE save tap speaks ONCE. The tester measured three toasts in one tap: the store
       write's own failure notice, the large write's own notice, and the panel's notice - two of them contradicting the
       third. Every other save layer now records its state silently (SC_saveOwned), and this function is the only
       speaker: it waits for the large write to settle, reads the state from the write results, and prints one toast
       and one command line that agree. Same three states, same words as v3915 - only one voice now. */
    window.SC_saveOwned = function () { return (Date.now() - (window.__scSaveOwn || 0)) < 12000; };
    window.SC_saveSpeak = async function (nm) {
        var _tok = window.__scSaveOp || 0;
        if (_tok && window.__scSpokeTok === _tok) return null;
        if (_tok) window.__scSpokeTok = _tok;
var _pts = 0; try { _pts = entities.filter(function (e) { return e.type === 'point'; }).length; } catch (_) { }
var _items = 0; try { _items = entities.length; } catch (_) { }
var _ar = false; try { _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar'); } catch (_) { }
var _hh = new Date().toTimeString().slice(0, 8);
/* v3914: for a big drawing the board is written to IndexedDB even when the recent list refuses it, so that state is
   'saved to the device only' and never 'not saved'. */
/* v3915 (Main 26 Dec 18:24): the state was read from SC_saveBigOnly, which is set BEFORE the big write finishes, so a
   write that then failed still reported "saved to the device only". The state is now read from the write's own
   result: the big write is allowed to settle first, and only then is one of three states chosen - and the toast and
   the command line are built from that single choice, never from a flag. */
/* v3916: a big write is scheduled with a 700 ms delay, so SC_bigSaving is still 0 at the moment of the tap. The v3915 wait
   therefore fell through immediately and read a stale result - measured: the fail state reported "saved to the device
   only" while the write had in fact failed. Wait for the scheduled write to run and settle as well. */
var _pend = function () { try { return (window.SC_bigSaving || 0) > 0 || (window.SC_bigPendCount ? window.SC_bigPendCount() : 0) > 0; } catch (_) { return false; } };
if (window.SC_saveBigOnly || _pend()) {
    for (var _w = 0; _w < 200 && _pend(); _w++) { await new Promise(function (r) { setTimeout(r, 25); }); }
}
var _bigOk = !!(window.SC_bigLast && window.SC_bigLast.name === nm && window.SC_bigLast.ok) && !(window.SC_bigSaving || 0);
var _failed = (window.SC_saveOK === false) && !_bigOk;
var _partial = !_failed && ((window.SC_saveOK === false) || !!window.SC_saveBigOnly);
var _msg, _line;
if (_failed) {
    _msg = _ar ? ('\u2716 \u0644\u0645 \u064a\u064f\u062d\u0641\u0638: ' + nm + '\n\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062c\u0647\u0627\u0632 \u0645\u0645\u062a\u0644\u0626\u0629. \u0627\u0644\u0644\u0648\u062d\u0629 \u0644\u0627 \u062a\u0632\u0627\u0644 \u063a\u064a\u0631 \u0645\u062d\u0641\u0648\u0638\u0629. \u0627\u0633\u062a\u062e\u062f\u0645 \u00ab\u062d\u0641\u0638 \u0628\u0627\u0633\u0645\u00bb \u0644\u0645\u0644\u0641.')
                 : ('\u2716 Not saved: ' + nm + '\nDevice storage is full. The board is still unsaved. Use Save As to a file.');
    _line = _ar ? ('\u0644\u0645 \u064a\u064f\u062d\u0641\u0638: ' + nm) : ('Not saved: ' + nm);
} else if (_partial) {
    _msg = _ar ? ('\u26a0 \u062a\u0645 \u0627\u0644\u062d\u0641\u0638 \u0641\u064a \u0627\u0644\u062c\u0647\u0627\u0632 \u0641\u0642\u0637: ' + nm + '\n\u0644\u0645 \u062a\u064f\u0636\u0641 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u2014 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u062a\u062e\u0632\u064a\u0646 \u0645\u0645\u062a\u0644\u0626\u0629. \u0627\u0633\u062a\u062e\u062f\u0645 \u00ab\u062d\u0641\u0638 \u0628\u0627\u0633\u0645\u00bb \u0644\u0645\u0644\u0641.')
                 : ('\u26a0 Saved to the device only: ' + nm + '\nNot added to the recent drawings list - the storage list is full. Use Save As to a file.');
    _line = _ar ? ('\u062a\u0645 \u0627\u0644\u062d\u0641\u0638 \u0641\u064a \u0627\u0644\u062c\u0647\u0627\u0632 \u0641\u0642\u0637: ' + nm) : ('Saved to device only: ' + nm);
} else {
    _msg = _ar ? ('\u062a\u0645 \u0627\u0644\u062d\u0641\u0638: ' + nm + '\n' + _items + ' \u0639\u0646\u0635\u0631 (' + _pts + ' \u0646\u0642\u0637\u0629) \u0627\u0644\u0633\u0627\u0639\u0629 ' + _hh + '\n\u0627\u0644\u0645\u0643\u0627\u0646: \u0647\u0630\u0627 \u0627\u0644\u062c\u0647\u0627\u0632 (\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062a\u0637\u0628\u064a\u0642).')
                 : ('Saved: ' + nm + '\n' + _items + (_items === 1 ? ' item' : ' items') + ' (' + _pts + (_pts === 1 ? ' point' : ' points') + ') at ' + _hh + '\nPlace: this device (app storage).');
    _line = _ar ? ('\u062a\u0645 \u0627\u0644\u062d\u0641\u0638: ' + nm) : ('Saved: ' + nm);
    try { window.SC_lastSaved = { name: nm, at: Date.now(), items: _items }; } catch (_) { }
}
/* v3914: another save path (QSAVE) can fire during the same tap and print its own notice; this one speaks last,
   so the toast and the command line always describe the same state. */
try { setTimeout(function () { try { if (window.SC_toast) window.SC_toast(_msg, _failed || _partial ? 9000 : 5000); } catch (_) { } try { cmdPrompt.innerText = _line; } catch (_) { } }, 220); } catch (_) { }
        return { state: _failed ? 'failed' : (_partial ? 'partial' : 'ok'), msg: _msg, line: _line };
    };

    function saveCurrent(name) {
        const s = store();
        const nm = name || s.current;
        if (!nm) return null;
        s.list[nm] = snapshot();
        s.current = nm;
        window.SC_cntMismatch = null;
        const okStore = saveStore(s);
        window.SC_saveOK = okStore; window.SC_saveBig = !!s.list[nm].big; window.SC_saveBigOnly = !okStore && !!s.list[nm].big;
        if (okStore) { window.SC_dirty = false; try { bigDel('__recovery'); } catch (_) {} }
        if (s.list[nm].big) {
            bigSchedule(nm, { view: (function () { try { return { s: scale, x: offsetX, y: offsetY }; } catch (e) { return null; } })(), entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1, clayer: (window.SC_curLayer || ''), clayerSet: 1, layers: LC(), ltypes: window.SC_ltypes || {} }, !!window.SC_bigNow);
            try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {}
        /* v3567 (Main 06:39): the home tile shows the real count after a save. A tile is built from the store when the
           home screen is drawn; a save that lands while the home screen is already up left the old numbers on it
           (measured: 2 points on the board, the tile still read "0 pts / 0 items" after Update now). Only the counts are
           redrawn from the store - the card, its fixed text and its layout are untouched. */
        try { if (window.SC_homeRefresh && window.SC_homeVisible && window.SC_homeVisible()) window.SC_homeRefresh(); } catch (_) { }
            return nm;
        } else { bigDel(nm); delete BigMem[nm]; }
        // v61: keep the crash-recovery slot identical to the saved drawing, so reopen never restores older data
        let okBk = true; try { localStorage.setItem('SurveyCAD_Backup', JSON.stringify({ entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1, clayer: (window.SC_curLayer || ''), clayerSet: 1, layers: LC(), ltypes: window.SC_ltypes || {} })); } catch (_) { okBk = false; }
        if (!okStore && okBk) { window.SC_saveOK = true; window.SC_dirty = false; }
        if (!okStore && !okBk) window.SC_saveOK = false;
        /* v3567 (Main 06:39): the home tile shows the real count after a save. A tile is built from the store when the
           home screen is drawn; a save that lands while the home screen is already up left the old numbers on it
           (measured: 2 points on the board, the tile still read "0 pts / 0 items" after Update now). Only the counts are
           redrawn from the store - the card, its fixed text and its layout are untouched. */
        try { if (window.SC_homeRefresh && window.SC_homeVisible && window.SC_homeVisible()) window.SC_homeRefresh(); } catch (_) { }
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
            window.SC_dwgUnit = (dd && dd.unitSet) ? (dd.unit || '') : unitFor(dd, d);   // v3553: a saved drawing keeps the unit it was saved with, never a re-guess
            entities = dd.entities || [];
            idTags = dd.idTags || new Array();
            if (window.SC_resetHistory) SC_resetHistory();
            selectedIndices.clear();
            if (dd.sys && COORD_SYSTEMS.has(dd.sys)) activeCoordSys = dd.sys;
            resetLayers(); RL(dd.layers); RLT(dd.ltypes); window.SC_clayerRestore(dd);
            const s2 = store(); s2.current = name; saveStore(s2);
            /* v3839 (owner item 6, Main 00:35): opening a saved drawing (and the restart after an update) put the board back
               at the whole-drawing fit, so the owner lost the zoom and place he was working at. The view he left is saved
               with the drawing (snapshot / bigSchedule) and restored here; a drawing saved without a view still falls back
               to the fit, so nothing changes for old files. */
            try {
                if (dd.view && isFinite(dd.view.s) && dd.view.s > 0 && isFinite(dd.view.x) && isFinite(dd.view.y)) {
                    scale = dd.view.s; offsetX = dd.view.x; offsetY = dd.view.y; render();
                } else { zoomExtents(); render(); }
            } catch (e) { zoomExtents(); render(); }
            cmdPrompt.innerText = window.SC_one('\u062a\u0645 \u0627\u0644\u0641\u062a\u062d: ' + name + ' (' + window.SC_nItems(entities.length) + ')', 'OPENED:' + name + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')');
        };
        const chk = dd => warnCount(name, d.items, dd);
        if (d.big) {
            if (BigMem[name]) { apply(BigMem[name]); chk(BigMem[name]); bigTrim(name); return true; }
            if (window.SC_toast) window.SC_toast('Loading large drawing ' + name + ' (' + d.items + (d.items === 1 ? ' item' : ' items') + ') ...', 8000);
            Promise.race([bigGet(name).then(dd => (dd && dd.entities) ? dd : recoverOrphans().then(() => bigGet(name))), new Promise((_, rj) => setTimeout(() => rj(new Error('device storage did not answer in 30 s')), 30000))]).then(dd => { if (!dd || !dd.entities) { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ The saved data of "{name}" ({items} items) was not found on this device. The board is empty because of that, not because it was cleared.', { name: nm, items: (cd.items || '?') }), 14000); return; } BigMem[name] = dd; apply(dd); chk(dd); bigTrim(name); }).catch(e => { if (window.SC_toast) window.SC_toast('\u2716 Could not load ' + name + ': ' + (e && e.message || e), 9000); });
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
                '<div class="sc-dwg-main"><b>' + esc(n) + (cur ? (_scIsAr() ? ' (\u0645\u0641\u062a\u0648\u062d\u0629)' : ' (open)') : '') + '</b>' +
                '<span>' + drawingInfo(d) + ' - ' + drawingWhen(d.updatedAt || 0) + '</span></div>' +
                '<div class="sc-dwg-btns">' +
                (cur ? '' : '<button class="m-btn ok" data-open="' + esc(n) + '">OPEN</button>') +
                '<button class="m-btn" data-ren="' + esc(n) + '">Rename</button>' +
                '<button class="m-btn" data-dup="' + esc(n) + '">Copy</button>' +
                '<button class="m-btn red" data-del="' + esc(n) + '">Delete</button>' +
                '</div></div>';
        }).join('');
        const html =
            '<div class="sc-note" style="margin-bottom:8px;">' + (_scIsAr() ? ('\u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a \u0645\u062e\u0632\u0651\u0646\u0629 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062c\u0647\u0627\u0632. \u0627\u0644\u062d\u0627\u0644\u064a: ') : 'Drawings are stored on this device. Current: ') + '<b>' + esc(s.current || (_scIsAr() ? '(\u063a\u064a\u0631 \u0645\u062d\u0641\u0648\u0638\u0629)' : '(unsaved)')) + '</b></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scDwgNew">+ NEW DRAWING</button>' +
            '<button class="m-btn blue" id="scDwgSave">SAVE CURRENT</button></div>' +
            '<div class="m-row"><button class="m-btn blue" id="scDwgOpenFile">OPEN .scad FROM DEVICE</button></div>' +
            '<div style="max-height:46vh;overflow-y:auto;margin-top:6px;">' + (rows || '<div class="sc-note">' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '\u0644\u0627 \u062a\u0648\u062c\u062f \u0631\u0633\u0648\u0645\u0627\u062a \u0645\u062d\u0641\u0648\u0638\u0629 \u0628\u0639\u062f' : 'No saved drawings yet.') + '.</div>') + '</div>' +
            '<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>' +
            '<input type="file" id="scDwgFile" accept=".scad,.json" style="display:none;">';
        showModal('My Drawings', html);

        document.getElementById('scDwgNew').onclick = async () => {
            const nm = await SC_ask('New drawing name:', 'Site ' + new Date().toISOString().slice(0, 10));
            if (!nm) return;
            window.SC_dwgUnit = ''; entities = new Array(); idTags = new Array(); selectedIndices.clear(); resetLayers(); RLT(null); if (window.SC_resetHistory) SC_resetHistory(); window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {}
            const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2); bigTrim(nm);
            zoomExtents(); render();
            cmdPrompt.innerText = window.SC_one('\u0631\u0633\u0645 \u062c\u062f\u064a\u062f: ' + nm, 'NEW DRAWING: ' + nm);
            closeModal(); openManager();
        };
        document.getElementById('scDwgSave').onclick = async () => {
            const s2 = store();
            const nm = await SC_ask('Save drawing as:', s2.current || 'My Survey');
            if (!nm) return;
            /* v3914 (Main 26 Dec 18:04): two defects the tester found in the v3913 message.
               (1) In the Arabic interface it printed a full English sentence ("SAVED / ... Where: this device"). Every line
               is now built in ONE language: Arabic in Arabic, English in English, never both inside the same sentence.
               (2) A partial save (the board was written but the recent-drawings list refused it) said "saved" in the toast
               and "not saved" in the command line at the same moment. There are now three states and each one speaks with
               one voice in both places: saved / saved to the device only (list full) / not saved. */
            window.SC_saveOK = true;
            try { window.__scDwgSaveOwned = Date.now(); window.__scSaveOwn = Date.now(); } catch (_) { }   // v3914/v3916: QSAVE must not speak over this one
            saveCurrent(nm);
            try { window.__scSaveOp = (window.__scSaveOp || 0) + 1; } catch (_) { }
            try { window.SC_saveSpeak(nm); } catch (_) { }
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
                    RL(obj.layers); RLT(obj.ltypes); window.SC_clayerRestore(obj);
                    const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2); bigTrim(nm);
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
            await deleteDrawing(old); closeModal(); openManager();
        });
    }

    // keep the legacy crash-recovery slot in sync whenever the user saves
    const origSave = window.saveProjectLocal;
    if (typeof origSave === 'function') {
        /* v3566 (measured 06:08): a canvas whose board was deleted is never written into another board. The old fallback
           picked 'My Survey' whenever the open board was gone: deleting the open board and pressing Save replaced
           'My Survey' (2 points) with the deleted board's drawing plus the new point (4 items) and still said PROJECT
           SAVED. Only a board that is open AND still in the list is written; otherwise the canvas stays in the crash
           recovery slot, which origSave() writes. No text, button, size or position changes. */
        window.saveProjectLocal = function () {
            window.SC_bigNow = true;
            try {
                let nm = null; try { const st = store(); nm = (st && st.current && st.list && st.list[st.current]) ? st.current : null; } catch (_) { }
                if (nm) saveCurrent(nm);
            } finally { window.SC_bigNow = false; }
            origSave();
        };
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
        return JSON.stringify({ app: 'JannahCAD', sys: dd.sys || d0.sys, unit: dd.unit || d0.unit || '', entities: dd.entities, idTags: dd.idTags || d0.idTags || [], ltypes: dd.ltypes || d0.ltypes || {} });
    }

    // ===== v180: ONE place for rename / copy / delete / recover. Large drawings keep their data in IndexedDB under the drawing NAME,
    // so every one of these moves or copies that data too, and always writes the new copy BEFORE it touches the old one. =====
    const META_KEY = 'SC_BoardMeta', OPEN_KEY = 'sc_open_dwgs';
    const cleanName = n => String(n == null ? '' : n).trim().replace(/[\\/:*?"<>|]/g, '_');
    function metaMove(old, nn) { try { const m = JSON.parse(localStorage.getItem(META_KEY) || '{}'); ['fav', 'folder'].forEach(k => { if (m[k] && old in m[k]) { if (nn) m[k][nn] = m[k][old]; delete m[k][old]; } }); localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (_) {} }
    function openListMove(old, nn) { try { const a = JSON.parse(localStorage.getItem(OPEN_KEY) || '[]'); if (!Array.isArray(a)) return; const o = a.filter(x => x !== old || nn).map(x => x === old ? nn : x).filter((x, i, r) => r.indexOf(x) === i); localStorage.setItem(OPEN_KEY, JSON.stringify(o)); } catch (_) {} }
    async function bigData(name, s) { let dd = BigMem[name]; if (!dd) { try { dd = await bigGet(name); } catch (_) {} } if ((!dd || !dd.entities) && s && s.current === name && entities.length) dd = { entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1, clayer: (window.SC_curLayer || ''), clayerSet: 1, layers: LC(), ltypes: window.SC_ltypes || {} }; return dd && dd.entities ? dd : null; }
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
        if (!saveStore(s2)) { if (d.big) await bigDel(nn); return { ok: false, err: 'Could not save the list (storage full?). Nothing was changed.' }; }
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
        if (!saveStore(s)) return { ok: false, err: 'Could not save the list' };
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
        payload: payloadOf, rename: renameDrawing, copy: copyDrawing, remove: deleteDrawing, recover: recoverOrphans, store: store, saveStore: saveStore, saveCurrent: saveCurrent, openDrawing: openDrawing,
        newBoard: function (nm) {
            // v3488 (data loss): a name that already holds a saved drawing is never replaced by an empty board.
            // The boot / home tile for an existing name opens the stored drawing; nothing is written until a real edit.
            try {
                const s0 = store(), ex = s0 && s0.list ? s0.list[nm] : null;
                if (ex && Array.isArray(ex.entities) && ex.entities.length) { openDrawing(nm); return; }
            } catch (_) {}
            window.SC_dwgUnit = ''; entities = new Array(); idTags = new Array(); selectedIndices.clear(); resetLayers(); RLT(null); if (window.SC_resetHistory) SC_resetHistory(); window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {}
            const s2 = store(); s2.current = nm; s2.list[nm] = snapshot(); saveStore(s2); bigTrim(nm);
            zoomExtents(); render();
            /* v3971 (Main 09:32): a board created without a name printed the raw "NEW DRAWING: undefined" in the command
               line and the yellow banner. The name is only shown when there is one; with no name the message uses the
               Arabic label the code already has for a new board ("New board" -> "لوحة جديدة"). No new wording. */
            cmdPrompt.innerText = (nm == null || String(nm).trim() === '' || String(nm) === 'undefined')
                ? window.SC_one('لوحة جديدة', 'NEW DRAWING')
                : window.SC_one('\u0631\u0633\u0645 \u062c\u062f\u064a\u062f: ' + nm, 'NEW DRAWING: ' + nm);
        }
    };
    migrate();
    window.SC_dwg.bigStore = { mem: BigMem, flush: function () { Object.keys(bigTimers).forEach(k => clearTimeout(bigTimers[k])); window.SC_bigNow = true; try { saveCurrent(); } finally { window.SC_bigNow = false; } } };
    window.addEventListener('load', () => {
        const restoreCur = () => { try {
            const st = store(), cd = st.current && st.list[st.current];
            if (cd && cd.big && !entities.length) {
                const nm = st.current;
                bigGet(nm).then(dd => { if (dd && dd.entities && !entities.length) { try { if ((cd.impV || 0) < (window.SC_IMPV || 0) && dd.entities.length > 3000 && !localStorage['sc_impn_' + nm]) { localStorage['sc_impn_' + nm] = '1'; setTimeout(() => { if (window.SC_toast) SC_toast(window.SC_tv('⚠ "{name}" was saved by an older version of the app. If it came from a DWG file, open that DWG file again once: the new version reads more of it (dimensions, hatch fills, colors, attribute text). Your saved copy is not changed until you save.', { name: nm }), 14000); }, 3000); } } catch (_) {} window.SC_dwgUnit = (dd && dd.unitSet) ? (dd.unit || '') : unitFor(dd, cd); entities = dd.entities; idTags = dd.idTags || new Array(); BigMem[nm] = dd; warnCount(nm, cd.items, dd); RL(dd.layers); window.SC_clayerRestore(dd); if (dd.sys && COORD_SYSTEMS.has(dd.sys)) activeCoordSys = dd.sys; if (window.SC_resetHistory) SC_resetHistory(); try { /* v3839 (owner item 6): after an update or a reload the board came back zoomed to the whole drawing - the view the owner left is restored instead, and only a project saved without a view falls back to the fit. */ if (dd.view && isFinite(dd.view.s) && dd.view.s > 0 && isFinite(dd.view.x) && isFinite(dd.view.y)) { scale = dd.view.s; offsetX = dd.view.x; offsetY = dd.view.y; render(); } else { zoomExtents(); render(); } } catch (_) {} cmdPrompt.innerText = 'LAST PROJECT RESTORED (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')'; } else if (!entities.length) { try { const __f = () => { if (!entities.length && window.SC_toast) window.SC_toast(window.SC_tv('\u2716 The saved data of "{name}" ({items} items) was not found on this device. The board is empty because of that, not because it was cleared.', { name: nm, items: (cd.items || '?') }), 14000); }; __f(); setTimeout(__f, 12000); setTimeout(__f, 30000); cmdPrompt.innerText = '\u2716 Saved data of ' + nm + ' not found'; } catch (_) {} } }).catch(e => { try { if (window.SC_toast) window.SC_toast(window.SC_tv('✖ Could not read the saved data of "{name}": {err}', { name: nm, err: (e && e.message || e) }), 14000); } catch (_) {} });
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
                /* v3525 (owner 20 Dec, speed): on a big drawing this built a 21 MB JSON string (measured 21,227,353 bytes on
                   board-3) and localStorage refused it, so ~380 ms of string building plus ~550 ms of GC went into a write
                   that could never succeed. The size is estimated from a 200-entity sample first (about 1 ms); a drawing
                   that cannot fit the ~5 MB quota is skipped and the recovery file keeps protecting it, exactly as before. */
                try {
                    const _k = Math.min(200, entities.length);
                    const _per = JSON.stringify(entities.slice(0, _k)).length / _k;
                    if (_per * entities.length > 4.0e6) return;
                } catch (_) { }
                const nm = (window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || '(unsaved)';
                localStorage.setItem(DRAFT_KEY, JSON.stringify({ v: 1, ts: Date.now(), nm: nm, entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1, clayer: (window.SC_curLayer || ''), clayerSet: 1, layers: LC(), ltypes: window.SC_ltypes || {} }));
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
            if (d.unitSet) { window.SC_dwgUnit = d.unit || ''; } else if (typeof d.unit === 'string') window.SC_dwgUnit = d.unit;
            try { if (window.SC_restoreLayers) SC_restoreLayers(d.layers); } catch (_) {} RLT(d.ltypes); window.SC_clayerRestore(d);
            try { if (window.SC_resetHistory) SC_resetHistory(); } catch (_) {}
            window.SC_dirty = true;
            try { zoomExtents(); render(); } catch (_) {}
            cmdPrompt.innerText = window.SC_one('تمت استعادة المسودة (' + d.entities.length + ' عنصر) - اضغط حفظ للإبقاء عليها', 'DRAFT RESTORED (' + d.entities.length + (d.entities.length === 1 ? ' item' : ' items') + ') - tap Save to keep it');
            try { if (window.SC_toast) SC_toast(window.SC_t('Unsaved draft restored. Tap Save to keep it.'), 9000); } catch (_) {}
            return true;
        } catch (_) { return false; }
    };
    window.addEventListener('load', () => { setTimeout(() => { try { window.SC_autodraftCheck(false); } catch (_) {} }, 1500); });
})();

// ===== js/guard.js =====
// StakeCAD Survey - IMPORT DUPLICATE GUARD (js/guard.js). ADDITIVE.
// After any import path runs, points with the same E, N (1 mm), Z, name and code as an
// existing point (or as an earlier point of the same import) are removed and
// the count is reported. Existing points are never touched.
(function () {
    let timer = 0, base = 0, seen = null, seenL = null, skipped = 0, lskip = 0, until = 0, lastMove = 0, tickN = 0;
    /* v3485: the layer is part of a point's identity. Without it two coincident points on two different layers
       collapsed into one and one of them was silently lost. Same layer + same coordinates + same id/code is still
       a duplicate and is still removed. */
    /* v3500: a DWG that declares another unit is converted to metres AFTER the import builds it (SC_scaleEntitiesToMetres).
       While that conversion is pending the guard must compare the coordinates as they will be (value * factor): the 1 mm
       tolerance is defined in metres, so reading an unscaled millimetre drawing would tighten it to 1 micron and let real
       duplicates through (6 lines on the 12.7 MB board, 18 items on the 2.1 MB one). F is 1 whenever no conversion is pending. */
    const U = () => (window.SC_dwgPre || 1);
    /* v4063 (Main 23:02, item ج): the guard built a TEXT key for every item - 51,807 strings plus the Set/Map that held
       them, and the index stayed alive 15 s after the open (measured 6,599 KB, the 3rd biggest allocation site). This is
       the same identity test with no strings: a 32-bit hash over exactly the fields the text key carried, and those
       fields compared on the entity that is already in the bucket. Same duplicates removed, to the item. */
    const h32 = (h, v) => { h ^= (v | 0); h = Math.imul(h, 0x01000193) >>> 0; h ^= (v >>> 0); return Math.imul(h, 0x01000193) >>> 0; };
    const hstr = (h, s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
    const eqn = (a, b) => (a === b) || (a !== a && b !== b); // the text key said 'NaN' === 'NaN' too
    const key = (p, F) => { // kept for anything that still asks for the text form
        return Math.round(p.e * (F || 1) * 1000) + ',' + Math.round(p.n * (F || 1) * 1000) + ',' + Math.round((+p.z || 0) * (F || 1) * 1000) + ',' + String(p.id == null ? '' : p.id) + ',' + String(p.code == null ? '' : p.code) + ',' + String(p.layer == null ? '' : p.layer);
    };
    const phash = (p, F) => { const f = F || 1; let h = 0x811c9dc5;
        h = h32(h, Math.round(p.e * f * 1000)); h = h32(h, Math.round(p.n * f * 1000)); h = h32(h, Math.round((+p.z || 0) * f * 1000));
        h = hstr(h, String(p.id == null ? '' : p.id)); h = hstr(h, '\u0001');
        h = hstr(h, String(p.code == null ? '' : p.code)); h = hstr(h, '\u0001');
        h = hstr(h, String(p.layer == null ? '' : p.layer)); return h; };
    const psame = (a, b, F) => { const f = F || 1;
        return eqn(Math.round(a.e * f * 1000), Math.round(b.e * f * 1000)) &&
               eqn(Math.round(a.n * f * 1000), Math.round(b.n * f * 1000)) &&
               eqn(Math.round((+a.z || 0) * f * 1000), Math.round((+b.z || 0) * f * 1000)) &&
               String(a.id == null ? '' : a.id) === String(b.id == null ? '' : b.id) &&
               String(a.code == null ? '' : a.code) === String(b.code == null ? '' : b.code) &&
               String(a.layer == null ? '' : a.layer) === String(b.layer == null ? '' : b.layer); };
    /* true = this point is a duplicate of one already indexed */
    const seenPoint = (x, F) => {
        const h = phash(x, F), cur = seen.get(h);
        if (cur === undefined) { seen.set(h, x); return false; }
        if (Array.isArray(cur)) { for (let i = 0; i < cur.length; i++) if (psame(cur[i], x, F)) return true; cur.push(x); return false; }
        if (psame(cur, x, F)) return true;
        seen.set(h, [cur, x]); return false;
    };
    /* v4156 (Main 30 Dec, measured): the layer name was re-hashed character by character for every entity on every guard
       pass - 112 ms of the 280 ms the guard spent on the 12.7 MB board. A layer name hashes to the same number every time,
       so the hash of the FNV offset basis over that name is kept per name; the rest of the chain is unchanged, which makes
       the final hash of every entity identical by construction (proved over all 54,175 entities: zero differences). */
    const _layH = new Map();
    const layHash = (L) => { let h = _layH.get(L); if (h === undefined) { h = hstr(0x811c9dc5, L); _layH.set(L, h); } return h; };
    const ghash = (x, F) => { // the same fields gsig carried, as a number
        if (!x) return -1;
        const f = F || 1, q = v => Math.round(v * f * 1000);
        let h = layHash(String(x.layer == null ? '' : x.layer)); h = h32(h, x.closed ? 1 : 0);
        if (x.type === 'line') { h = hstr(h, 'L'); h = h32(h, q(x.p1.e)); h = h32(h, q(x.p1.n)); h = h32(h, q(x.p2.e)); h = h32(h, q(x.p2.n)); return h; }
        if (x.type === 'pline') { const a = x.pts || [], n = a.length; h = hstr(h, 'P'); h = h32(h, n);
            if (n) { h = h32(h, q(a[0].e)); h = h32(h, q(a[0].n)); h = h32(h, q(a[n - 1].e)); h = h32(h, q(a[n - 1].n)); }
            return h; }
        return -1;
    };
    // v300 (Main 07:31): points were guarded, lines and polylines never were - opening the same GPX twice doubled every
    // track (2 polylines for one trk) while the message only said "3 duplicate point(s) skipped". A line whose geometry
    // repeats exactly (1 mm) on the same layer is now skipped and counted like a point. Nothing else is touched.
    const gsig = (x, F) => {
        if (!x) return '';
        const f = F || 1, q = v => Math.round(v * f * 1000);
        const L = String(x.layer == null ? '' : x.layer);
        if (x.type === 'line') return 'L|' + L + '|' + q(x.p1.e) + ',' + q(x.p1.n) + ';' + q(x.p2.e) + ',' + q(x.p2.n);
        if (x.type === 'pline') { const a = x.pts || [], n = a.length; return 'P|' + L + '|' + (x.closed ? 1 : 0) + '|' + n + '|' + (n ? q(a[0].e) + ',' + q(a[0].n) + ';' + q(a[n - 1].e) + ',' + q(a[n - 1].n) : ''); }
        return '';
    };
    const sameGeom = (a, b, F) => {
        if (!a || !b || a.type !== b.type || String(a.layer == null ? '' : a.layer) !== String(b.layer == null ? '' : b.layer) || !!a.closed !== !!b.closed) return false;
        const f = F || 1;
        if (a.type === 'line') return Math.abs(a.p1.e * f - b.p1.e * f) < 0.001 && Math.abs(a.p1.n * f - b.p1.n * f) < 0.001 && Math.abs(a.p2.e * f - b.p2.e * f) < 0.001 && Math.abs(a.p2.n * f - b.p2.n * f) < 0.001;
        const A = a.pts || [], B = b.pts || [];
        if (A.length !== B.length || !A.length) return false;
        for (let k = 0; k < A.length; k++) if (Math.abs(A[k].e * f - B[k].e * f) > 0.001 || Math.abs(A[k].n * f - B[k].n * f) > 0.001) return false;
        return true;
    };
    /* v3419: the seed index is built on the first new entity, not when the guard is armed. A board that is only
       looked at (nothing added) never pays the full scan; a board that grows pays it at the same point and the
       result is identical. */
    function seedIndex() {
        seen = new Map(); seenL = new Map();
        for (let i = 0; i < base; i++) {
            const x = entities[i];
            if (x.type === 'point') seenPoint(x, 1); // entities already in the drawing are metres: never scaled again
            else { const g = gsig(x, 1); if (g) { const a = seenL.get(g); if (a) a.push(x); else seenL.set(g, [x]); } }
        }
    }
    function arm() {
        base = entities.length; skipped = 0; lskip = 0; until = Date.now() + 15000; lastMove = Date.now();
        // v3499: seed here, from exactly the entities that existed before this import (no lazy seed on the first tick).
        seen = new Set(); seenL = new Map(); seedIndex();
        if (!timer) timer = setInterval(tick, 250);
    }
    function tick() {
        tickN++;
        if (entities.length > base) {
            if (!seen) seedIndex();
            lastMove = Date.now();
            let i = base, rm = 0; const F = U(); // v3500: the unit factor pending for the items this pass reads
            /* v4156 (Main 30 Dec, measured): every duplicate was removed with its own entities.splice(i, 1) - 2,368 removals
               from a 51,807-item array on the 12.7 MB board, each one shifting the tail: 158 ms of the guard's 280 ms. The
               indices are collected here and the array is rebuilt once at the end of the pass. The order of the survivors
               and the set of removed entities are identical: the same test, in the same order, with the same index state
               (a removed entity was never added to the index, and the old loop's continue-then-recheck of the shifted slot
               examined every remaining entity exactly once, which is what a pass over a static array does too). */
            const _dead = [];
            while (i < entities.length) {
                const x = entities[i];
                if (x.type === 'point') { if (seenPoint(x, F)) { _dead.push(i); skipped++; rm++; } }
                else {
                    const g = ghash(x, F);
                    if (g >= 0) {
                        const cand = seenL.get(g) || [];
                        let dup = -1;
                        for (let c = 0; c < cand.length; c++) if (sameGeom(cand[c], x, F)) { dup = c; break; }
                        if (dup >= 0) { _dead.push(i); lskip++; rm++; }
                        else { cand.push(x); seenL.set(g, cand); }
                    }
                }
                i++;
            }
            if (_dead.length) {
                let w = 0, d = 0;
                for (let r = 0; r < entities.length; r++) {
                    if (d < _dead.length && _dead[d] === r) { d++; continue; }
                    if (w !== r) entities[w] = entities[r];
                    w++;
                }
                entities.length = w;
            }
            if (rm) { try { selectedIndices.clear(); } catch (_) {} }
            base = entities.length;
            /* v3503: while the import is building in chunks it renders right after this pass, so the guard's own full
               redraw here was a second paint of the same picture (one per chunk). Outside an import nothing changes. */
            try { if (!window.SC_dwgChunk) render(); } catch (e) {}
            if (skipped || lskip) {
                const _p = []; if (skipped) _p.push(skipped + ' duplicate point(s) skipped'); if (lskip) _p.push(lskip + ' duplicate line(s) skipped');
                /* v3953 (Main 27 Dec 02:58): this counter is written on every pass that found new items, and the guard's timer
                   runs for 15 s after arm(), so the last chunk of a drawing lands ~5.3 s after the file has already reported
                   "opened" (measured: +5440 / +5276 / +5287 ms in three runs) and wrote over the instruction of a command the
                   user had started meanwhile - the copy command's "tap the next destination" line was replaced by
                   "الاستيراد: تم تخطي 2368 خط مكرر" and stayed replaced. The line is only shown when no command is armed: while
                   a command runs, its own instruction wins. Nothing else changes - the same text, the same moment, the same
                   way, whenever the interface is idle (the count is also in the open report card, so no information is lost). */
                let _cmdArmed = false;
                try { _cmdArmed = (typeof activeTool !== 'undefined') && !!activeTool && activeTool !== 'pan' && activeTool !== 'select'; } catch (_) { }
                if (!_cmdArmed) { try { cmdPrompt.innerText = 'IMPORT: ' + _p.join(' | ') + (window.SC_commentLines ? ' | ' + window.SC_commentLines + ' comment line(s) skipped' : ''); } catch (e) { } }
                window.SC_lastImportSkipped = skipped; window.SC_lastImportSkippedLines = lskip;
            }
        }
        /* v3502: the timer used to stop 15 s after arm() no matter what. A phone that takes longer than that to build the
           drawing (19 s on the 12.7 MB board) lost the guard before the last chunk arrived, so the last 8 duplicates stayed
           and the count differed from device to device. Now the timer only stops once it has caught up with the drawing;
           the 10-minute backstop is there so a stalled import cannot keep it alive for ever. */
        if (base >= entities.length && Date.now() > until) { clearInterval(timer); timer = 0; seen = null; seenL = null; } // v4063: freed the moment the pass is over
    }
    function wrap(name) { const o = window[name]; if (typeof o !== 'function' || o.__g) return; const w = function () { let proj = false; try { const a = arguments[0]; const f = a && a.files && a.files.item && a.files.item(0); proj = !!(f && /\.scad$/i.test(f.name)); } catch (e) {} if (!proj) arm(); else { clearInterval(timer); timer = 0; base = 0; skipped = 0; lskip = 0; } /* a .scad project REPLACES the drawing: never drop its points */ return o.apply(this, arguments); }; w.__g = 1; window[name] = w; }
    function init() { ['parseImportedText', 'handleFileImport', 'SC_openFile'].forEach(wrap); }
    window.addEventListener('load', () => { init(); setTimeout(init, 2500); });
    window.SC_guardArm = arm;
    /* v3502: the chunked import used to poll SC_guardDone for up to 400 ms after every chunk, waiting for the guard's own
       250 ms timer to come round: on the 12.7 MB board that wait alone was seconds. The import now runs the guard's pass
       itself, synchronously, at the moment the chunk is complete - same function, same order, same result (the guard's
       dedupe does not depend on how many passes it takes), and no waiting. */
    window.SC_guardNudge = function () { try { tick(); return true; } catch (_) { return false; } };
    window.SC_guardDone = function () { try { return base >= entities.length; } catch (_) { return true; } };
    // v260 (Main, 09:25): the OPENED line must not be written before this guard has finished, otherwise it prints the
    // pre-dedupe count (56,555 instead of 56,122) for a moment under load. SC_guardWait resolves when the drawing has
    // stopped growing and no duplicate was removed for QUIET ms, or when maxMs runs out (never hangs the report).
    window.SC_guardState = function () {
        /* an explicit picture of the guard: how many ticks it has run, how many removals it has made in total, the
           watermark it has processed up to, the live length, and whether it is still armed. Completion is decided from
           these values, never from the entity count alone: an addition and a removal in the same tick leave the count
           unchanged but still move `removals` or `base`. */
        return { tick: tickN, removals: skipped + lskip, base: base, len: entities.length, armed: !!timer };
    };
    window.SC_guardTickWait = function (maxMs) {
        const t0 = Date.now(), cap = maxMs || 12000, n0 = tickN;
        return new Promise(res => {
            (function w() {
                if (tickN > n0 || !timer) return res({ settled: true, tick: tickN, ms: Date.now() - t0 });
                if (Date.now() - t0 > cap) return res({ settled: false, tick: tickN, ms: Date.now() - t0 });
                setTimeout(w, 50);
            })();
        });
    };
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
        let a = p[0] + (p[1] || 0) / 60 + (p[2] || 0) / 3600; /* fixed 25/12: seconds are /3600, was /3621 (owner-measured 45-30-30 error) */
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
    /* v3921: Egyptian units in the UI language. Latin unit words inside an Arabic line pushed the number to the end
       of the line; number-then-Arabic-unit reads in the right order. */
    function units(a) { const u = window.SC_egUnits(a); return window.SC_one(u.fed + ' فدان، ' + u.kir + ' قيراط، ' + u.sahm + ' سهم', u.fed + ' Fed, ' + u.kir + ' Kirat, ' + u.sahm + ' Sahm'); }
    // volume line added to the original single-area report
    const origReport = window.reportAreaUnits;
    if (typeof origReport === 'function') {
        window.reportAreaUnits = function (a, p) {
            if (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0 && typeof showCalcOutput === 'function') {
                const uf = window.SC_unitF ? window.SC_unitF() : 1; a = a * uf * uf; p = p * uf;
                showCalcOutput('Area & Perimeter',
                    'Area (m²):      ' + fm(a) + ' m²<br>Perimeter (m):  ' + fm(p) + ' m<br>Egyptian Units: ' + units(a) +
                    '<br>Height / Depth: ' + window.SC_areaH + ' m<br><b>Volume: ' + fm(a * window.SC_areaH) + ' m³</b>');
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
        const o = (p, q, r) => (q.e - p.e) * (r.n - p.n) - (q.n - p.n) * (r.e - p.e);
        const seg = (a, b, c, d) => {
            const d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b);
            return ((SC_tol.above(d1, SC_tol.M.CROSS9) && SC_tol.below(d2, -SC_tol.M.CROSS9)) || (SC_tol.below(d1, -SC_tol.M.CROSS9) && SC_tol.above(d2, SC_tol.M.CROSS9))) && ((SC_tol.above(d3, SC_tol.M.CROSS9) && SC_tol.below(d4, -SC_tol.M.CROSS9)) || (SC_tol.below(d3, -SC_tol.M.CROSS9) && SC_tol.above(d4, SC_tol.M.CROSS9)));
        };
        // v3487: same test, same answer, without comparing every edge against every other edge.
        // The edges are swept in order of their smallest e; an edge is only tested against edges still open at
        // that e whose n ranges also overlap. Two edges that properly cross always overlap in both ranges, so no
        // crossing pair is skipped: the boolean is identical, the cost is O(n log n + candidates) not O(n^2).
        // The adjacency exclusions are exactly the old ones.
        const S = new Array(n);
        let eMin = Infinity, eMax = -Infinity, nMin = Infinity, nMax = -Infinity;
        for (let i = 0; i < n; i++) {
            const a = pts[i], b = pts[(i + 1) % n];
            const x0 = a.e < b.e ? a.e : b.e, x1 = a.e < b.e ? b.e : a.e;
            const y0 = a.n < b.n ? a.n : b.n, y1 = a.n < b.n ? b.n : a.n;
            S[i] = { i: i, x0: x0, x1: x1, y0: y0, y1: y1 };
            if (x0 < eMin) eMin = x0; if (x1 > eMax) eMax = x1;
            if (y0 < nMin) nMin = y0; if (y1 > nMax) nMax = y1;
        }
        const span = Math.max(eMax - eMin, nMax - nMin) || 1, eps = span * 1e-9;
        S.sort((p, q) => (p.x0 - q.x0) || (p.i - q.i));
        const active = [];
        for (let k = 0; k < n; k++) {
            const s = S[k];
            for (let t = active.length - 1; t >= 0; t--) if (active[t].x1 < s.x0 - eps) active.splice(t, 1);
            for (let t = 0; t < active.length; t++) {
                const u = active[t], i = s.i, j = u.i;
                if (j === i + 1 || i === j + 1) continue;
                if ((i === 0 && j === n - 1) || (j === 0 && i === n - 1)) continue; // neighbours through the closing edge
                if (u.y1 < s.y0 - eps || s.y1 < u.y0 - eps) continue;
                if (seg(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return true;
            }
            active.push(s);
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
            rows += window.SC_one('القطعة ' + (i + 1) + ': ' + fm(s.a) + ' م² | ' + fm(s.p) + ' م' + (H ? ' | ' + fm(s.a * H) + ' م³' : ''), 'Parcel ' + (i + 1) + ': ' + fm(s.a) + ' m² | ' + fm(s.p) + ' m' + (H ? ' | ' + fm(s.a * H) + ' m³' : '')) + '<br>';
            entities.push({ type: 'text', e: s.c.e, n: s.c.n, z: 0, text: 'P' + (i + 1) + ': ' + fm(s.a) + ' m2 / ' + fm(s.p) + ' m', layer: 'AREA' });
        });
        try { if (typeof ensureLayer === 'function') ensureLayer('AREA'); } catch (e) {}
        render();
        showCalcOutput(window.SC_one('المساحة - قطع متعددة', 'Area - Multiple Parcels') + ' (' + parcels.length + ')',
            rows + '<hr>' + window.SC_one('<b>الإجمالي: ' + fm(tot) + ' م²</b> | المحيط ' + fm(totP) + ' م', '<b>TOTAL: ' + fm(tot) + ' m²</b> | Perimeter ' + fm(totP) + ' m') + '<br>' + units(tot) + (H ? window.SC_one('<br>الارتفاع / العمق ' + H + ' م<br><b>إجمالي الحجم: ' + fm(tot * H) + ' m³</b>', '<br>Height / Depth ' + H + ' m<br><b>Total Volume: ' + fm(tot * H) + ' m³</b>') : ''));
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
        list.forEach((x, k) => { tot += x.s.a; totP += x.s.p; rows += window.SC_one('القطعة ' + (k + 1) + ': ' + fm(x.s.a) + ' م² | ' + fm(x.s.p) + ' م' + (H ? ' | ' + fm(x.s.a * H) + ' م³' : ''), 'Parcel ' + (k + 1) + ': ' + fm(x.s.a) + ' m² | ' + fm(x.s.p) + ' m' + (H ? ' | ' + fm(x.s.a * H) + ' m³' : '')) + '<br>'; });
        showCalcOutput(window.SC_one(title, title) + ' (' + list.length + ')', rows + '<hr>' + window.SC_one('<b>الإجمالي: ' + fm(tot) + ' م²</b> | المحيط ' + fm(totP) + ' م', '<b>TOTAL: ' + fm(tot) + ' m²</b> | Perimeter ' + fm(totP) + ' m') + '<br>' + units(tot) + (H ? window.SC_one('<br>الارتفاع / العمق ' + H + ' م<br><b>إجمالي الحجم: ' + fm(tot * H) + ' m³</b>', '<br>Height / Depth ' + H + ' m<br><b>Total Volume: ' + fm(tot * H) + ' m³</b>') : ''));
    }
    window.SC_areaStart = function (m) {
        parcels = []; subOuter = null; subHoles = [];
        const pr = { areaPts: 'AREA: Pick corners then tap FINISH', areaBound: 'AREA: Tap closed Polygon or Circle', areaMulti: 'AREA: Tap each parcel (closed shape), then FINISH', areaSub: 'SUBTRACT [1/2]: tap the OUTER parcel' }[m];
        activateTool(m, pr);
    };
    window.SC_areaSelected = function () {
        if (typeof selectedIndices === 'undefined' || selectedIndices.size === 0) { if (window.SC_enterSelectMode) window.SC_enterSelectMode('AREA OF SELECTED: SELECT closed shapes (tap, or drag a window), then tap Area of Selected again'); return; }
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
            subOuter = h.ent; stepPoints.push(pt); cmdPrompt.innerText = window.SC_one('طرح [٢/٢]: القطعة الخارجية ' + fm(h.s.a) + ' م². اضغط كل قطعة لطرحها ثم إنهاء', 'SUBTRACT [2/2]: OUTER ' + fm(h.s.a) + ' m². Tap each parcel to subtract, then FINISH'); btnFinish.style.display = 'inline-block'; return;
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
    if (h.s && h.s.x) { if (window.SC_areaReject) window.SC_areaReject(); else cmdPrompt.innerText = window.SC_one('مساحة: المضلع يتقاطع مع نفسه - لم تُحسب المساحة', 'AREA: Polygon self-intersects - area not calculated'); return; }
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
            /* v4099 (Main 09:45, reviewer: the title and the two result lines were fixed English inside an Arabic dialog).
               The Arabic is the app's own wording - the title is the same phrase the app dictionary uses for this dialog
               ('Area by Coordinates' -> 'المساحة بالإحداثيات'), and the two result words are the ones this file already
               prints for a total (line ~244: 'الإجمالي: ... م² | المحيط ... م'). English is kept for English mode through
               the same SC_one() this file already uses, so nothing regresses there. Numbers, units and layout unchanged. */
            showCalcOutput(window.SC_one('المساحة بالإحداثيات (' + pts.length + ')', 'Area by Coordinates (' + pts.length + ')'),
                warn + window.SC_one('المساحة: <b>' + fm(r.a) + ' م²</b><br>المحيط ' + fm(r.p) + ' م', 'Area: <b>' + fm(r.a) + ' m²</b><br>Perimeter: ' + fm(r.p) + ' m')
                + '<br>' + units(r.a) + (H ? '<br>Height / Depth ' + H + ' m<br><b>Volume: ' + fm(r.a * H) + ' m³</b>' : ''));
        };
        d.querySelector('#acGo').onclick = () => go(false); d.querySelector('#acDraw').onclick = () => go(true); d.querySelector('#acX').onclick = () => { d.remove(); if (typeof setPanMode === 'function') setPanMode(); };
    };
    window.SC_parcelTable = function () {
        const l = shapesList(null);
        if (!l.length) { cmdPrompt.innerText = 'No closed shapes on the board (Polygon, Rectangle, Circle)'; return; }
        const H = (isFinite(window.SC_areaH) && window.SC_areaH != null && window.SC_areaH !== 0) ? window.SC_areaH : 0;
        let tot = 0, totP = 0, tr = '', csv = 'No,Type,Layer,Area_m2,Perimeter_m' + (H ? ',Volume_m3' : '') + '\n';
        l.forEach((x, k) => {
            tot += x.s.a; totP += x.s.p;
            tr += '<tr><td>' + (k + 1) + '</td><td>' + typeName(x.e) + '</td><td>' + esc(x.e.layer) + '</td><td>' + fm(x.s.a) + '</td><td>' + fm(x.s.p) + '</td>' + (H ? '<td>' + fm(x.s.a * H) + '</td>' : '') + '</tr>';
            csv += (k + 1) + ',' + typeName(x.e) + ',"' + String(x.e.layer || '').replace(/"/g, '""') + '",' + fm(x.s.a, 3) + ',' + fm(x.s.p, 3) + (H ? ',' + fm(x.s.a * H, 3) : '') + '\n';
        });
        csv += 'TOTAL,,,' + fm(tot, 3) + ',' + fm(totP, 3) + (H ? ',' + fm(tot * H, 3) : '') + '\n';
        const html = '<div class="res-box" style="overflow:auto;max-height:50vh;"><table style="width:100%;font-size:12px;border-collapse:collapse;"><tr><th>No</th><th>Type</th><th>Layer</th>' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '<th>المساحة م²</th><th>المحيط م</th>' : '<th>Area m²</th><th>Perim. m</th>') + '' + (H ? '<th>Vol. m³</th>' : '') + '</tr>' + tr +
            '<tr><td colspan="3"><b>TOTAL</b></td><td><b>' + fm(tot) + '</b></td><td><b>' + fm(totP) + '</b></td>' + (H ? '<td><b>' + fm(tot * H) + '</b></td>' : '') + '</tr></table></div>' +
            '<div class="m-row"><button class="m-btn ok" id="ptCsv">Save CSV</button><button class="m-btn red" onclick="closeModal()">Close</button></div>';
        showModal(window.SC_one('\u062c\u062f\u0648\u0644 \u0627\u0644\u0642\u0637\u0639 (' + l.length + ')', 'Parcel Table (' + l.length + ')'), html);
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
            '<div class="sc-note">الارتفاع / العمق (m), optional / الارتفاع أو العمق (اختياري)</div>' +
            '<input class="sc-hm-in" id="arH" inputmode="decimal" placeholder="0" value="' + (window.SC_areaH || '') + '">' +
            '<div class="sc-hm-db tb-col"><button class="sc-hm-btn pri" data-m="areaPts">Pick Points</button><button class="sc-hm-btn pri" data-m="areaBound">Boundary</button><button class="sc-hm-btn pri" data-m="areaMulti">Multiple Parcels</button><button class="sc-hm-btn" data-m="x">Cancel / إلغاء</button></div></div>';
        document.body.appendChild(d);
        d.querySelectorAll('button').forEach(b => b.onclick = () => {
            const v = parseFloat(String(d.querySelector('#arH').value).replace(',', '.'));
            const m = b.dataset.m; d.remove(); if (m === 'x') return;
            window.SC_areaH = (isFinite(v) && v !== 0) ? v : null; parcels = []; // signed: a negative depth is a cut and gives a negative volume
            const pr = { areaPts: 'AREA: Pick corners then tap FINISH', areaBound: 'AREA: Tap closed Polygon or Circle', areaMulti: 'AREA: Tap each parcel (closed shape), then FINISH' }[m];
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
    function info(d) { const n = d.big ? d.items : (d.entities || []).length, np = d.big ? d.pts : (d.entities || []).filter(e => e.type === 'point').length; return np + ' pts · ' + n + (n === 1 ? ' item' : ' items') + ''; }
    function infoAr(d) { const n = d.big ? d.items : (d.entities || []).length, np = d.big ? d.pts : (d.entities || []).filter(e => e.type === 'point').length; return np + ' نقطة · ' + n + (n === 1 ? ' عنصر' : ' عناصر'); }

    // ---- actions ----
    function enter(name) { if (name) window.SC_dwg.openDrawing(name); hide(); }
    function newBoard(then) {
        askName('New board / لوحة جديدة', 'Site ' + fmtDate(Date.now()), v => {
            const s = window.SC_dwg.store(); if (s.list[v]) return 'Name exists';
            window.SC_dwg.newBoard(v); if (inFolder) { const m = meta(); m.folder[v] = inFolder; saveMeta(m); }
            hide(); if (then) setTimeout(then, 300);
        });
    }
    function newFolder() {
        askName('New folder / مجلد جديد', 'Folder', v => { const m = meta(); if (m.folders.includes(v)) return 'Name exists'; m.folders.push(v); saveMeta(m); render(); try { const ar = !!(window.SC_lang && SC_lang() === 'ar'); if (window.SC_toast) window.SC_toast(ar ? 'تم: مجلد ' + v : 'FOLDER CREATED: ' + v, 3500); } catch (_) { } }); // v274 (Main 13:15): visible confirmation naming the folder
    }
    function moveTo(name) {
        const m = meta();
        const opts = ['<button class="sc-hm-opt" data-f="">Home (no folder)</button>'].concat(m.folders.map(f => '<button class="sc-hm-opt" data-f="' + esc(f) + '">📁 ' + esc(f) + '</button>')).join('');
        const d = dlg('Move to', '<div class="sc-hm-opts">' + opts + '</div>', [{ t: 'Cancel' }]);
        d.querySelectorAll('.sc-hm-opt').forEach(b => b.onclick = () => { const mm = meta(); if (b.dataset.f) mm.folder[name] = b.dataset.f; else delete mm.folder[name]; saveMeta(mm); d.remove(); render(); });
    }
    function cardMenu(b) {
        const d = dlg(esc(b.name), '<div class="sc-hm-opts">' +
            ['open|Open', 'fav|' + (b.fav ? 'Remove favorite' : 'Favorite'), 'ren|Rename', 'dup|Copy', 'mv|Move to folder', 'loc|Location', 'shr|Share', 'del|Delete'].map(x => { const p = x.split('|'); const _a = (window.SC_arLabel ? SC_arLabel(p[1]) : '') || (window.SC_AR && SC_AR[p[1]]) || ''; return '<button class="sc-hm-opt' + (p[0] === 'del' ? ' red' : '') + '" data-a="' + p[0] + '"' + (_a ? ' data-ar="' + esc(_a) + '" data-no-i18n="1"' : '') + '>' + p[1] + '</button>'; }).join('') + '</div>', [{ t: 'Close' }]);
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
            else if (a === 'del') confirmDlg('Delete "' + b.name + '"?', () => { window.SC_dwg.remove(b.name).then(() => render()); });
        });
    }
    // v150: ONE place for file actions, each with the exact place it reads from / writes to
    window.SC_homeRefresh = () => { try { if (root && root.style.display !== 'none' && typeof render === 'function') render(); } catch (_) { } };
    function fileMenu() {
        const apk = !!(window.SCAndroid && SCAndroid.saveFile), sd = window.SC_dwg.store(), cur = sd.current;
        const fn = cur ? cur.replace(/[\\/:*?"<>|]+/g, '_') : '';
        const isAr = (window.SC_lang ? SC_lang() : 'en') === 'ar';
        const T = (k, v) => { let r = window.SC_tv ? SC_tv(k, v) : k; if (!window.SC_tv) Object.keys(v || {}).forEach(x => { r = r.split('{' + x + '}').join(String(v[x])); }); return r; };
        const dlEn = (window.SC_pickMode && SC_pickMode()) ? 'a place you choose > ' : apk ? 'Internal storage > Download > ' : 'Browser Downloads folder > ';
        const dlAr = (window.SC_pickMode && SC_pickMode()) ? 'مكان تختاره > ' : apk ? 'التخزين الداخلي > Download > ' : 'مجلد التنزيلات في المتصفح > ';
        const dl = T(dlEn.trim()) + ' ', nameV = { n: cur || '', f: fn, p: dl }, noDwg = 'No drawing is open';
        const R = [
            ['open', 'Open', T('Reads a file you pick from the phone (.scad, DXF, CSV, TXT, KML, SDR, GSI...)'), 'يقرأ ملفًا تختاره من الهاتف (.scad وDXF وCSV وTXT وKML وSDR وGSI...)'],
            ['save', 'Save', cur ? T('Saves "{n}" inside the app, then lets you choose a file location', nameV) : T(noDwg), cur ? 'يحفظ "' + cur + '" داخل التطبيق ثم يتيح لك اختيار مكان الملف' : 'لا يوجد رسم مفتوح'],
            ['saveas', 'Save As', T('Asks name and format. File goes to: {p}name.ext', nameV), 'يسأل عن الاسم والصيغة. الملف يذهب إلى: ' + dlAr + 'name.ext'],
            ['import', 'Import', T('Reads points/drawing from a file you pick. Nothing is written'), 'يقرأ نقاطًا أو رسمًا من ملف تختاره. لا يُكتب شيء'],
            ['export', 'Export', T('Preview first, then it is written to: {p}name.ext', nameV), 'معاينة أولًا ثم يُكتب في: ' + dlAr + 'name.ext'],
            ['share', 'Share', cur ? T('Sends "{f}.scad" through the phone share sheet (WhatsApp, Drive, email)', nameV) : T(noDwg), cur ? 'يرسل "' + fn + '.scad" عبر قائمة المشاركة بالهاتف (واتساب، درايف، بريد)' : 'لا يوجد رسم مفتوح'],
            ['copy', 'Save copy to Downloads', cur ? T('Writes {p}{f}.scad', nameV) : T(noDwg), cur ? 'يكتب ' + dlAr + fn + '.scad' : 'لا يوجد رسم مفتوح']
        ];
        const d = dlg('File', '<div class="sc-hm-opts">' + R.map(r => '<button class="sc-hm-opt" data-a="' + r[0] + '" style="text-align:left;white-space:normal"><b>' + r[1] + '</b><br><span style="font-size:11px;opacity:.75"' + (isAr ? ' data-ar="' + esc(r[3]) + '"' : '') + '>' + esc(r[2]) + '</span></button>').join('') + '</div>', [{ t: 'Close' }]);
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
        if (!root) return;
        const m = meta(), items = list();
        // v273 (Main 09:49): a new folder was written to SC_BoardMeta but never drawn on the home screen, because folder
        // cards were built for the All tab only and the home opens on Recent. Folders now show on Recent and All.
        const folders = (!inFolder && (tab === 'all' || tab === 'recent') && !q) ? m.folders : [];
        let h = ((window.SC_FLAGS && window.SC_FLAGS.trialLabel) ? '<div id="scTrialTag" data-no-i18n="1" style="text-align:center;font:700 11px system-ui,sans-serif;color:#7a5200;background:#ffe8a3;padding:3px 8px;white-space:nowrap">Trial version / نسخة تجريبية</div>' : '') + '<div class="sc-hm-top">' +
            (inFolder ? '<button class="sc-hm-ic" id="hmBack">◀</button><div class="sc-hm-title">📁 ' + esc(inFolder) + '</div>' : '<div class="sc-hm-title" style="display:flex;align-items:center;gap:8px;min-width:0"><img src="icons/logo.svg" alt="" width="34" height="34" style="flex:none;border-radius:9px"><div style="min-width:0;line-height:1.15"><div style="font-size:15px;white-space:nowrap;font-weight:800">JanH CAD &amp; GPS</div><div style="font-size:12px;font-weight:600;white-space:nowrap;letter-spacing:.5px"><span data-no-i18n="1">Survey</span> <span style="font-size:14px;font-weight:800;color:#d9480f;margin:0 0 0 4px">' + esc(String(window.SC_VERSION || '')) + '</span></div>' + '</div></div>') +
            /* v3783 (owner 09:14, Main): the update option is the icon itself - when a newer version is available the button turns
   green and carries the word «تحديث» inside it at 9 px, and the red corner badge is gone (the colour is the signal now).
   With no update waiting the button is exactly what it was. Its place, its size, its order and every other button are
   untouched, and nothing is applied without the owner's tap (window.SC_noAutoUpdate). */
            (window.SC_updAvail
              ? '<button class="sc-hm-ic" id="hmUpd" title="Update" style="font-size:9px;width:auto;padding:0 8px;position:relative;background:#238636;border-color:#2ea043;color:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden"><span style="font-size:9px;line-height:1.1;color:#fff;white-space:nowrap">تحديث</span></button>'
              : '<button class="sc-hm-ic" id="hmUpd" title="Update" style="font-size:12px;width:auto;padding:0 8px;position:relative"><span style="display:flex;flex-direction:column;align-items:center;line-height:1.1">Update<span class="sc-ar-only" style="font-size:8px;opacity:.8">تحديث</span></span></button>') + '<button class="sc-hm-ic" id="hmFile" title="File" style="font-size:12px;width:auto;padding:0 8px"><span style="display:flex;flex-direction:column;align-items:center;line-height:1.1">File<span class="sc-ar-only" style="font-size:8px;opacity:.8">ملف</span></span></button>' + '<button class="sc-hm-ic" id="hmView">' + (view === 'list' ? '▦' : '☰') + '</button><button class="sc-hm-ic" id="hmSet" title="Settings">⚙</button></div>';
        h += '<div class="sc-hm-tabs">' + [['recent', 'Recent'], ['fav', 'Favorites'], ['all', 'All']].map(t => '<button class="sc-hm-tab' + (tab === t[0] ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
        h += '<div class="sc-hm-search" style="display:flex;gap:8px;align-items:center"><input id="hmQ" placeholder="Search" value="' + esc(q) + '" style="flex:1;min-width:0"><button id="hmLang" title="Input language: English or Arabic" style="flex:none;width:52px;min-height:42px;border-radius:10px;border:1px solid #5f788f;background:transparent;color:inherit;font-size:14px;font-weight:700">' + (String((window.SC_lang && window.SC_lang()) || 'en').toUpperCase()) + '</button></div>' + ((window.SC_lang ? SC_lang() : 'en') === 'ar' ? '<div data-no-i18n="1" style="flex:none;font:10px system-ui,sans-serif;color:#5a6b7d;text-align:center;padding:0 14px 2px;opacity:.85;white-space:normal;line-height:1.35;direction:rtl">⏻ يُفضّل إغلاق الموقع عند عدم الحاجة، لتوفير طاقة الجهاز وتجنّب البطء.</div>' : '<div style="flex:none;font:10px system-ui,sans-serif;color:#5a6b7d;text-align:center;padding:0 14px 2px;opacity:.85;white-space:normal;line-height:1.35">⏻ We recommend turning GPS off when not in use, to save battery and avoid slowing the app.</div>') + '<div class="sc-hm-body ' + view + '">';
        // v273 (Main 10:04): Files opens the device picker, so the screen says so and lists the files opened this
        // session. The grid stays exactly as it is; the All tab is untouched.
        if (filesMode) {
            const LF = window.SC_sessionFiles || [];
            h += '<div class="sc-files-bar" id="scFilesBar"><div class="sc-files-h">📂 افتح من جهازك</div>' +
                (LF.length
                    ? LF.slice(-5).reverse().map(f => '<div class="sc-files-row"><b>' + esc(f.name) + '</b> · ' + esc(f.at || '') + (f.pts != null ? ' · ' + f.pts + ' pts' : '') + '</div>').join('')
                    : '<div class="sc-files-row">No files opened yet</div>') +
                '</div>';
        }
        folders.forEach(f => { const n = Object.keys(m.folder).filter(k => m.folder[k] === f).length; h += '<div class="sc-hm-card fld" data-f="' + esc(f) + '"><div class="sc-hm-th">📁</div><div class="sc-hm-meta"><b>' + esc(f) + '</b><span>' + n + ' boards</span></div><button class="sc-hm-dots" data-fm="' + esc(f) + '">⋮</button></div>'; });
        /* v3589 (Mando's language decision 21 Dec 16:36, via Main): a card line is one language, not two. The card is a compact
           three-row block, so it takes the short form of the rule: Arabic in Arabic mode, English in English mode - never both. */
        const _arUI = (function () { try { const l = (localStorage.getItem('sc_lang') || document.documentElement.getAttribute('data-sc-lang') || document.documentElement.lang || 'en'); return /^(ar|fa)/.test(String(l)); } catch (_) { return false; } })();
        items.forEach((b, i) => { h += '<div class="sc-hm-card" data-i="' + i + '"><div class="sc-hm-th" data-th="' + i + '"></div><div class="sc-hm-meta"><b>' + (b.fav ? '★ ' : '') + esc(b.name) + (b.cur ? ' •' : '') + '</b><span' + (_arUI ? ' dir="rtl" data-no-i18n="1">' + esc(infoAr(b.d)) : '>' + info(b.d)) + '</span><span' + (_arUI ? ' dir="rtl"' : '') + '>' + fmtDate(b.d.updatedAt) + '</span></div><button class="sc-hm-dots" data-m="' + i + '">⋮</button></div>'; });
        if (!folders.length && !items.length) h += '<div class="sc-hm-empty">' + (q ? 'No match' : (tab === 'fav' ? 'No favorites yet' : 'No boards yet. Tap +')) + '</div>';
        h += '</div>';
        h += '<div class="sc-hm-plus" id="hmPlusMenu" style="display:' + (menuOpen ? 'flex' : 'none') + '"><button data-p="new">' + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? '\uff0b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629' : '\uff0b New Board') + '</button><button data-p="open">' + (window.SC_ico || (() => ''))('open') + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? ' \u0641\u062a\u062d \u0645\u0644\u0641' : ' Open File') + '</button><button data-p="fld">' + (window.SC_ico || (() => ''))('folder') + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? ' \u0645\u062c\u0644\u062f \u062c\u062f\u064a\u062f' : ' New Folder') + '</button></div>';
        h += '<button class="sc-hm-fab" id="hmPlus">' + (menuOpen ? '✕' : '＋') + '</button>';
        h += navHtml();
        root.innerHTML = h;
        items.forEach((b, i) => { const t = root.querySelector('[data-th="' + i + '"]'); if (t) t.appendChild(thumb(b.d)); });
        const $ = s => root.querySelector(s);
        const bk = $('#hmBack'); if (bk) bk.onclick = () => { inFolder = null; render(); };
        { const lg = $('#hmLang'); if (lg) lg.onclick = e => { e.stopPropagation(); const old = document.getElementById('scLangMenu'); if (old) { old.remove(); return; } const r = lg.getBoundingClientRect(), m = document.createElement('div'); m.id = 'scLangMenu'; m.setAttribute('data-no-i18n', '1'); m.style.cssText = 'position:fixed;z-index:99999;right:8px;top:' + (r.bottom + 4) + 'px;background:#161b22;color:#e6edf3;border:1px solid #5f788f;border-radius:10px;padding:4px;min-width:150px;box-shadow:0 8px 24px rgba(0,0,0,.6)'; const cur = window.SC_lang(); (window.SC_LANGS || [['en', 'English']]).forEach(L => { const b = document.createElement('button'); b.textContent = (L[0] === cur ? '✓ ' : '') + L[1]; b.style.cssText = 'display:block;width:100%;min-height:40px;text-align:left;background:transparent;border:0;color:inherit;font-size:15px;padding:0 10px'; b.onclick = ev => { ev.stopPropagation(); m.remove(); window.SC_setLang(L[0]); try { cmdPrompt.innerText = 'LANGUAGE: ' + L[1]; } catch (_) { } setTimeout(render, 150); }; m.appendChild(b); }); document.body.appendChild(m); const away = ev => { if (!m.contains(ev.target) && ev.target !== lg) { m.remove(); document.removeEventListener('mousedown', away, true); document.removeEventListener('touchstart', away, true); } }; document.addEventListener('mousedown', away, true); document.addEventListener('touchstart', away, true); }; }
        $('#hmFile').onclick = () => fileMenu();
        // v286 (Main 04:06): the message follows what the check actually did. "You have the latest version" is said ONLY
        // when the live version file was read and matched; a failed or offline check says so instead.
        $('#hmUpd').onclick = async () => {
            let res = '';
            try { window.__scUpdFromIcon = true; if (window.SC_checkFresh) res = await window.SC_checkFresh(); } catch (_) { res = 'fail'; }
            finally { window.__scUpdFromIcon = false; }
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
        try { const st = window.SC_dwg.store(), cd = st.current && st.list[st.current]; if (st.current && !(window.SC_cntMismatch === st.current && !window.SC_dirty) && !(cd && ((cd.entities || []).length || cd.big) && !(typeof entities !== 'undefined' && entities.length))) window.SC_dwg.saveCurrent(st.current); } catch (e) {}
        if (window.SC_dockClose) window.SC_dockClose();
        menuOpen = false; render(); root.style.display = 'flex'; document.body.classList.add('sc-home-on'); try { if (window.SC_applyHomeLook) window.SC_applyHomeLook(); } catch (e) {}
    }
    function hide() { if (root) root.style.display = 'none'; document.body.classList.remove('sc-home-on'); }
    window.SC_showHome = show; window.SC_hideHome = hide;
    /* v3668: Escape closes the home screen (it used to be one-way). */
    try { document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && window.SC_homeVisible && window.SC_homeVisible()) { hide(); } }, true); } catch (e) { }
    window.SC_homeVisible = () => !!(root && root.style.display === 'flex');
    function homeRefresh() {
        try {
            if (!root || root.style.display !== 'flex') return;
            if (menuOpen) return;
            const ae = document.activeElement;
            if (ae && root.contains(ae) && /^(INPUT|TEXTAREA)$/.test(ae.tagName)) return; /* never re-render under the caret */
            render();
        } catch (_) { }
    }
    window.SC_homeRefresh = homeRefresh;
    window.SC_homeBack = () => { if (!root || root.style.display !== 'flex') return false; if (menuOpen) { menuOpen = false; render(); return true; } if (inFolder) { inFolder = null; render(); return true; } if (q) { q = ''; render(); return true; } if (tab !== 'recent') { tab = 'recent'; render(); return true; } return false; };
    function addHomeBtn() {
        const d = document.getElementById('scDock'); if (!d || d.querySelector('.sc-dk-home')) return;
        const b = document.createElement('button'); b.className = 'sc-dk sc-dk-home';
        b.innerHTML = '<span class="sc-dk-ic">🏠</span><span class="sc-dk-lb">الرئيسية</span><span class="sc-dk-ar">الرئيسية</span>';
        /* v3668 (reviewer, v3666): the Home tab only ever OPENED the home screen - a second tap, Escape and the board tab
           did not bring the board back, so the only way out was a page reload. It is a toggle now, and Escape closes the
           home screen too. Nothing is re-rendered on the way back: the drawing, the selection and the zoom stay as they are. */
        b.onclick = function () { try { (window.SC_homeVisible && window.SC_homeVisible()) ? hide() : show(); } catch (e) { } };
        d.insertBefore(b, d.firstChild);
    }
    const saveView = () => { try { sessionStorage.setItem('sc_view', root && root.style.display === 'flex' ? 'home' : 'board'); } catch (e) { } };
    window.addEventListener('pagehide', saveView); document.addEventListener('visibilitychange', saveView);
    window.addEventListener('load', () => {
        /* v3484: the Home button used to be created 1.9 s after load - 400 ms AFTER the layout pass had already pinned the
           dock. It entered with no geometry, took flex:1 (320 px wide at a 320 px screen) and pushed every neighbour 1-2 px
           until the next pass pinned it. It is now inserted the moment the dock exists, so the very first pass that sees the
           dock pins it in its final place and nothing moves. */
        (function () { var n = 0; (function t() { if (document.getElementById('scDock')) { try { addHomeBtn(); } catch (e) {} return; } if (++n < 80) setTimeout(t, 50); })(); })();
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

    /* v3928 (Main 26 Dec 21:45): the license gate was English-only in Arabic mode. Text only - same markup, size and place;
   the lock itself, the key check and every condition are untouched. Technical forms such as SCP-... stay as they are. */
function SC_licAr(en, ar) { try { return (window.SC_lang && window.SC_lang() === 'ar') ? ar : en; } catch (e) { return en; } }
    function lockScreen(title, msg, showKeyInput, onActivate) {
        const old = document.querySelector('.sc-gate');
        if (old) old.remove();
        const gate = document.createElement('div');
        gate.className = 'sc-gate';
        gate.innerHTML =
            '<div class="sc-gate-box">' +
            '<h2>' + title + '</h2>' +
            '<p>' + msg + '</p>' +
            (showKeyInput ? '<input id="scLicKey" type="text" placeholder="' + SC_licAr('License key (SCP-...)', 'مفتاح الترخيص (SCP-...)') + '" autocomplete="off">' : '') +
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
                lockScreen(SC_licAr('License locked', 'الترخيص موقوف'), SC_licAr('This copy was disabled or signed out. Enter a valid license key.', 'تم تعطيل هذه النسخة أو تسجيل الخروج منها. أدخل مفتاح ترخيص صالحًا.'), true, key => activate(base, key, appVersion));
            } else if (d.status === 'expired') {
                lockScreen(SC_licAr('License expired', 'انتهى الترخيص'), SC_licAr('Contact the owner to renew.', 'تواصل مع المالك للتجديد.'), true, key => activate(base, key, appVersion));
            }
        } catch (e) { /* offline: local expiry check below still applies */ }
    }

    function scheduleHeartbeat(base, appVersion) {
        heartbeat(base, appVersion);
    }

    window.addEventListener('load', async () => {
        let settings = null;
        try {
            settings = window.SC_cfgJson ? await window.SC_cfgJson() : await (await fetch('config/settings.json', { cache: 'no-store' })).json(); /* v3787: the shared loader is now always defined above, so this is one request */
        } catch (e) { return; }
        const lc = settings && settings.license;
        if (!lc || lc.mode !== 'server' || !lc.apiBase) return;   // static mode: do nothing

        const base = lc.apiBase.replace(/\/+$/, '');
        const appVersion = settings.version || '';
        const lic = getLicense();

        if (!lic) {
            lockScreen('JannahCAD', SC_licAr('Enter your license key to activate this device.', 'أدخل مفتاح الترخيص لتنشيط هذا الجهاز.'), true, key => activate(base, key, appVersion));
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
            lockScreen(SC_licAr('Go online to continue', 'اتصل بالإنترنت للمتابعة'), SC_licAr('The offline period ended. Connect once to revalidate your license.', 'انتهت فترة العمل دون اتصال. اتصل مرة واحدة لإعادة التحقق من الترخيص.'), true, key => activate(base, key, appVersion));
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
    async function check() {
        // v286 (Main 04:06): the check now REPORTS its outcome. Before, a failed or offline check returned silently and the
        // Home Update button then said "You have the latest version" - a claim nothing had verified.
        if (busy) return 'busy';
        if (!navigator.onLine) { window.SC_updCheck = 'offline'; return 'offline'; }
        busy = true;
        try {
            const t = await (window.SC_verText ? window.SC_verText() : (await fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' })).text());
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (!m) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
            if (m[1] === window.SC_VERSION) {
                // v292 (Main 05:47): the running build matching the live version file is NOT a finished check - the release
                // feed (config/updates.json) is the other half. When the feed fails while the device is online, say the
                // check could not be done instead of claiming "You have the latest version". The update logic itself is
                // untouched: nothing is applied or downloaded from here either way.
                let feedOk = true;
                try {
                    let r = await fetch('config/updates.json?_=' + Date.now(), { cache: 'no-store' });
                    if (!r || !r.ok) { const r2 = await fetch('updates.json?_=' + Date.now(), { cache: 'no-store' }); feedOk = !!(r2 && r2.ok); }
                } catch (_) { feedOk = false; }
                if (!feedOk) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
                window.SC_updCheck = 'ok'; busy = false; return 'ok';
            }
            try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (_) {}
            // visible at once, whatever the app is doing: a bar with an UPDATE button (the dialog below follows when it is safe)
            window.SC_updCheck = 'ok'; window.SC_updAvail = m[1]; try { if (window.SC_homeRefresh) SC_homeRefresh(); } catch (_) { }
            const go = () => {
                if (document.getElementById('scNewVerDlg')) return;
                if (Date.now() < (+localStorage.getItem('sc_upd_snooze') || 0)) { busy = false; return; }
                if (!safe() || Date.now() - (window.__scLastTouch || 0) < 4000) return setTimeout(go, 3000);
                // v252: NEVER update on its own. The user taps UPDATE or Update now; nothing else applies a new version.
                const d = document.createElement('div'); d.id = 'scNewVerDlg';
                d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
                d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(88vw,330px);color:#e6edf3;text-align:center;">' +
                    '<div style="font-size:17px;font-weight:bold;color:#58a6ff;">' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '\u062a\u062d\u062f\u064a\u062b \u062c\u062f\u064a\u062f</div>' : 'New update</div>') + '' +
                    '<div style="font-size:13px;margin:10px 0;">' + window.SC_VERSION + ' → ' + m[1] + '<br><span style="font-size:11px;color:#8b949e;">' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '\u064a\u064f\u062d\u0641\u0638 \u0639\u0645\u0644\u0643 \u0623\u0648\u0644\u0627\u064b' : 'Your work is ') + 'saved first</span></div>' +
                    '<button id="scNvUp" style="width:100%;min-height:48px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;"' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '>\u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0622\u0646</button>' : '>Update now</button>') + '' +
                    '<button id="scNvLater" style="width:100%;min-height:44px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;">' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '>\u0644\u0627\u062d\u0642\u0627\u064b</button>' : '>Later</button>') + '' +
                    '<div id="scNvSt" style="font-size:12px;margin-top:8px;min-height:16px;color:#8b949e;"></div></div>';
                document.body.appendChild(d);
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
                    setTimeout(() => { if (!done) { done = true; nvFail('فشل التحديث — لا يزال على ' + (window.SC_VERSION || '') + '، ولم يتغير شيء.'); } }, 20000);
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
                        return nvFail('فشل تحميل النسخة الجديدة — لا يزال على ' + (window.SC_VERSION || '') + '، والكاش القديم كما هو.');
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
            /* v3659: the full-screen "new update" dialog is never opened on its own. A check that finds a new version only
               records it (window.SC_updAvail); the update is applied from the update icon. */
            if (!window.__scUpdFromIcon) { window.__scUpdTap = false; }
        } catch (_) { window.SC_updCheck = 'fail'; busy = false; return 'fail'; }
        return window.SC_updCheck || 'ok';
    }
    window.SC_checkFresh = check;
    // v146: version number visible on the drawing screen (small, bottom-left above the command bar)
    setInterval(() => { try { let v = document.getElementById('scVerTag'); if (!v) { v = document.createElement('div'); v.id = 'scVerTag'; v.style.cssText = 'position:fixed;left:6px;bottom:48px;z-index:59;font:10px system-ui,sans-serif;color:#8b949e;opacity:.75;pointer-events:none'; document.body.appendChild(v); } const ua = window.SC_updAvail; const t = ua ? ((window.SC_t ? window.SC_t('\u2B06 Update') : '\u2B06 Update') + ' ' + ua) : String(window.SC_VERSION || ''); if (v.textContent !== t) v.textContent = t; v.style.pointerEvents = ua ? 'auto' : 'none'; v.style.color = ua ? '#fff' : '#8b949e'; v.style.background = ua ? '#d29922' : 'transparent'; v.style.padding = ua ? '3px 8px' : '0'; v.style.borderRadius = '10px'; v.style.opacity = ua ? '1' : '.75'; v.onclick = ua ? (() => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { } if (window.SC_updateNow) SC_updateNow({force:true}); else location.reload(); }) : null; const home = document.getElementById('scHome'); v.style.display = ''; } catch (_) { } }, 2000);
    /* v3659 (owner 08:26, via Main): NOTHING checks, downloads or installs an update by itself - not at start, not on a
       timer, not when the app comes back to the foreground, not on pageshow. The only way to update is the owner's tap on
       the update icon (#hmUpd), which runs this same check and then applies it. */
    window.SC_noAutoUpdate = 1;
})();
// v146: command option strip (Pick / E,N,Z / Point ID / Dist+Az / FINISH / X) sits at the TOP, under the yellow prompt box, with the red X at the LEFT end. Same for every command.
(function () {
    const st = document.createElement('style');
    st.textContent = '#scOptBar .sc-opt-row{overflow:hidden!important;gap:2px!important}#scOptBar .sc-opt-row>button{flex:1 1 0!important;min-width:44px!important;padding:1px 1px!important;font-size:9px!important;letter-spacing:-.2px;line-height:1.1!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center;overflow:hidden}body.sc-dock #scOptBar,#scOptBar{flex-wrap:nowrap!important;overflow:hidden}body.sc-dock #scOptBar .sc-opt-row,#scOptBar .sc-opt-row{flex-wrap:nowrap!important;overflow-x:auto!important}#scOptBar .sc-opt-btn{white-space:nowrap}#scOptBar .sc-opt-cancel{order:-2!important}#scOptBar .sc-opt-lbl{order:-1!important}#scOptBar .sc-opt-row{order:0}#scOptBar .sc-opt-btn,body.sc-dock #scOptBar button{min-height:44px!important}#scOptBar .sc-opt-coll{order:5}#scOptBar .sc-opt-fin{order:4}#scDock{pointer-events:none!important}#scDock>*{pointer-events:auto!important}';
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
            const land = W > innerHeight && innerHeight <= 520;
            /* v3515 (reviewer 19 Dec): at 320 the fourth chip (Dist+Az) ended 25 px outside the screen because the bar
               kept 62 px margins on both sides for the landscape tool column. In portrait with the dock layout the bottom
               band holds nothing on either side, so the bar takes the full width (6 px margins, the same value its own CSS
               already declares) and the four chips fit inside it - no size, no gap and no order of a chip changes. */
            const _dockP = !land && document.body.classList.contains('sc-dock');
            const L = land ? 116 : (_dockP ? 6 : 62); const R = land ? 74 : (_dockP ? 6 : 62);   // landscape: clear of the left tool column and the right buttons
            if (land) { // v255: ID POINT / DIST buttons sit in the same band in landscape: lift the bar above them (the test is on the base position, so it cannot flip back and forth)
                try {
                    const bh = b.getBoundingClientRect().height, baseTop = innerHeight - bot - bh; let ft = null;
                    document.querySelectorAll('.fab-container .fab-btn').forEach(f => { if (f.id === 'scFabGps') return; const r = f.getBoundingClientRect(); if (r.width > 0 && r.right > L && r.left < W - R && r.bottom > baseTop && r.top < innerHeight - bot) ft = ft === null ? r.top : Math.min(ft, r.top); });
                    if (ft !== null) bot = Math.round(innerHeight - ft + 4);
                } catch (_) { }
            }
            [['top', 'auto'], ['bottom', bot + 'px'], ['left', L + 'px'], ['right', R + 'px']].forEach(x => { if (b.style.getPropertyValue(x[0]) !== x[1]) b.style.setProperty(x[0], x[1], 'important'); });
            /* v4041 (Main 12:28, measured): this ran every 150 ms and wrote z-index 70 whether or not it was already there
               (26 writes in 10 s on a still screen with the selection tool and the quick row open). The four box properties
               above were already guarded; this one now is too, with the same test. The value is unchanged. */
            if (b.style.getPropertyValue('z-index') !== '70' || b.style.getPropertyPriority('z-index') !== 'important') b.style.setProperty('z-index', '70', 'important');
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
        if (window.__scDrag) { window.__scFitPend = 1; return; }
        var el = document.querySelector('#scCmdBar .pr');
        if (!el || busy) return;
        var full = el.textContent || '';
        if (innerWidth > MAXW) {
            /* v3422: the size of this label has one owner, prFit (fittext.js). Removing the property here every 2 s
               was what reopened the 8.25 / 11 px fight: the removal painted 11 px until prFit shrank it again. */
            if (el.dataset.full && full !== el.dataset.full) { busy = true; el.textContent = el.dataset.full; busy = false; }
            return;
        }
        /* v3663 (Main 09:02, owner's rule: no shortened text at any width): while the GRID/ZOOM readout is the resting text
           this pass must not shorten it and must not force 11 px - it keeps the full line and only picks a size that fits
           the row (9 px at 300 and narrower). The hint line keeps the old behaviour. */
        if (el.parentElement && el.parentElement.classList.contains('sc-zg')) {
            el.style.setProperty('font-size', (window.__prFitSize ? window.__prFitSize() : (innerWidth <= 300 ? 8 : 11)) + 'px', 'important');
            if (el.dataset.full && full !== el.dataset.full) { busy = true; el.textContent = el.dataset.full; busy = false; }
            return;
        }
        el.style.setProperty('font-size', '11px', 'important');
        el.style.setProperty('font-size', '11px', 'important');
        if (el.dataset.full === full) return;          // this is already our shortened line
        /* v3631: the row this pass shortened last time ends with its own ellipsis. That is not a new full line, so the copy of
           the full text stays as it was - it used to be overwritten with the shortened row, which added a second ellipsis on
           every 2 s pass and kept the English copy alive at 270 px. */
        if (el.dataset.full && /\u2026\s*$/.test(full) && el.dataset.full.indexOf(full.replace(/\u2026\s*$/, '')) === 0) return;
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
    var FITSTATE = new WeakMap(); /* v3461: per-button result of the last fit, keyed by button+text+viewport (no DOM writes) */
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
        if (window.__scDrag) { window.__scFitPend = 1; return; } 
        try {
            if (!b.getClientRects().length || !(b.textContent || '').trim()) return;
            /* v3446: this pass reset the button's font to its CSS base (13 px) and then shrank it again on every run of the
               2 s interval, while fitLabels owned the label's size - the two writers flipped the label between 13 and 10.5 px.
               A label that fitLabels owns is left alone here. */
            var _own = b.querySelector('.sc-tb-lb, .sc-dk-lb');
            if (_own && _own.dataset && _own.dataset.fitLb === '1') return;
            /* v3446: the dock and the ribbon are owned by fitLabels; this pass reset their labels to the 13 px base on every
               2 s run and the two writers flipped the size (measured: 13 -> 12.5 -> 10 -> 12.5 -> 9.25 -> 12.5). */
            if (b.closest && b.closest('#scDock, #scTopbar, .top-ribbon')) return;
            var cs = getComputedStyle(b);
            if (cs.display === 'none' || cs.visibility === 'hidden') return;
            /* v3461 (idle writes): a button that has already been fitted at this size, text and viewport is not fitted again.
               Three buttons on the Home screen (the command-bar button, the GPS fab and its label) cannot fit even at the 8 px
               floor, so every run walked them down from the base again - 20 font-size writes a second with nothing moving.
               A real change (width, height, text length, viewport) clears the signature and the fit runs again. */
            var _r0 = b.getBoundingClientRect();
            var _sg = Math.round(_r0.width) + 'x' + Math.round(_r0.height) + '@' + (b.textContent || '').trim().length + '@' + innerWidth;
            var _st = FITSTATE.get(b);
            if (_st && _st.sg === _sg) {
                /* same button, same text, same viewport: put back exactly the size this pass produced last time (only if another
                   writer moved it) instead of re-measuring and re-walking it down from the base. */
                if (_st.fs && b.style.fontSize !== _st.fs) b.style.fontSize = _st.fs;
                if (_st.ws && b.style.whiteSpace !== _st.ws) b.style.whiteSpace = _st.ws;
                if (_st.ow && b.style.overflowWrap !== _st.ow) b.style.overflowWrap = _st.ow;
                return;
            }
            if (!b.dataset.scF0) { b.dataset.scF0 = (parseFloat(cs.fontSize) || 12).toFixed(2); b.dataset.scW0 = cs.whiteSpace; b.dataset.scLh0 = cs.lineHeight; }
            var base = parseFloat(b.dataset.scF0);
            /* v3461 (idle writes): these three lines wrote the value the button already had. `all()` runs on a 2 s interval and
               again on every child-list change, so a button that never moved still rewrote its font-size ~29 times a second and
               its wrap/line-height ~3 times - the whole Home screen sat at 23-33 style writes/s with nothing on screen changing.
               Each write now happens only when the value really differs; the decision below is untouched. */
            /* v3461: a button already sitting below its base size and fitting there is finished. Without this the pass put it
               back to the base and shrank it down again on every run - measured 29 writes/s on a Home screen where nothing moved. */
            var _cur0 = parseFloat(b.style.fontSize) || 0;
            if (_cur0 && _cur0 < base && !bad(b)) return;
            if (parseFloat(b.style.fontSize) !== base) b.style.fontSize = base + 'px';
            if (!bad(b)) return;
            if (b.style.whiteSpace !== 'normal') b.style.whiteSpace = 'normal';
            if (b.style.overflowWrap !== 'normal') b.style.overflowWrap = 'normal';
            if (b.style.lineHeight !== '1.12') b.style.lineHeight = '1.12';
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
        finally { try { FITSTATE.set(b, { sg: _sg, fs: b.style.fontSize || '', ws: b.style.whiteSpace || '', ow: b.style.overflowWrap || '' }); } catch (e) {} }
    }
    function all() {
        if (window.__scDrag) { window.__scFitPend = 1; return; } 
        if (busy) return;
        /* v3445: this pass reads a rect and a range for every button on the page (97 ms measured, 30 ms of it blocking) and
           the interval could land on the first frame of a gesture. A finger that is down defers it; the next tick runs it. */
        if (window.__scTouchDown) { window.__allHeld = (window.__allHeld || 0) + 1; return; }
        if (performance.now() - (window.__scMotionAt || 0) < 250) { window.__allHeld = (window.__allHeld || 0) + 1; return; }
        /* v3431: this pass reads a rect and a range for every button on the page - 2.5 s of layout if it runs while a
           12.7 MB file is being imported under the progress card. It waits for the card to go and runs on the next tick. */
        if (document.getElementById('scDwgProg')) { window.__allDeferred = (window.__allDeferred || 0) + 1; return; }
        busy = true;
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
        if (window.__scDrag) { window.__scFitPend = 1; return; }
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

/* v3589 (Main 17:00, measured at 320 Arabic): the floating hint band («تحريك: اسحب لتحريك العرض…» / «PAN: drag…») sat on top of
   the open COGO panel and covered its second and third rows. While a panel is open the idle hint is hidden; the moment the panel
   closes it comes back. A real command prompt (a tool's own instructions) is never hidden - only the idle pan hint. Nothing
   about the band's shape, size or place changes. */
(function () {
  const isIdle = t => /تحريك: اسحب|PAN: drag/i.test(String(t || ''));
  function tick() {
    const st = document.getElementById('scStrip'), pr = document.getElementById('cmdPrompt');
    if (!st || !pr) return;
    const r = st.getBoundingClientRect();
    const open = getComputedStyle(st).display !== 'none' && r.width > 8 && r.height > 8;
    const hide = open && isIdle(pr.textContent || '');
    const want = hide ? 'hidden' : '';
    if ((pr.style.visibility || '') !== want) pr.style.visibility = want;
  }
  setInterval(tick, 400);
  document.addEventListener('DOMContentLoaded', tick);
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
        if (window.innerWidth <= 420 && el.closest && el.closest('#scTopbar') && el.querySelector && el.querySelector('.sc-tb-lb')) { el.querySelectorAll('.sc-tb-lb').forEach(l => { if (l.dataset.fitLb !== '1') l.style.removeProperty('font-size'); }); return; } // v274: SC_fitBars (dock.js) sets one label size for the whole bar
        if (el.closest && el.closest('#scDock')) return;
 // v273 (Main 09:36): dock labels wrap to two lines - dockFit() owns them
        const text = (el.innerText || '').trim(); if (!text) return;
        /* v3427: the shrink ladder is deterministic for a given outer box, label and viewport, but it re-walked the same ladder on
           every pass. The signature comes from the PARENT box, which the ladder cannot change, so an unchanged button writes
           nothing. Any real change breaks the match and the ladder runs again. */
        const _pw = (el.parentElement && el.parentElement.clientWidth) || 0;
        const _sg = _pw + 'x' + innerWidth + '@' + text.length;
        if (el.dataset.fitSig === _sg) return;
        /* v3432: the pass restored the label to its CSS size and shrank it again on every run, nine writes and nine layout
           reads each time, even when nothing about the button had changed. The finished state is remembered with the exact
           box it was finished for, and an unchanged box ends the pass before the first write. */
        const _done = _pw + '|' + innerWidth + '|' + text.length + '|' + Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight);
        if (el.dataset.fitDone === _done) return;
        const ow = el.dataset.fitW, nw = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
        if (el.dataset.fitK === '1.00' && ow === nw && !over(el)) return; // already fitted at this size
        // v262 (Main 17:46): a label shrunk once (during layout) never grew back. When it fits at its own size, restore it.
        if (el.dataset.fitK && el.dataset.fitK !== '1.00' && ow === nw && !over(el)) { kids(el).forEach(n => { if (n.dataset && n.dataset.fitO !== undefined) { n.style.removeProperty('white-space'); n.style.removeProperty('letter-spacing'); n.style.removeProperty('font-size'); if (n.dataset.fitO) n.style.fontSize = n.dataset.fitO; delete n.dataset.fitO; } }); el.style.removeProperty('gap'); delete el.dataset.fitK; return; }
        // restore, then measure
        if (el.dataset.fitK) { kids(el).forEach(n => { if (n.dataset && n.dataset.fitO !== undefined) { n.style.removeProperty('white-space'); n.style.removeProperty('letter-spacing'); n.style.removeProperty('font-size'); if (n.dataset.fitO) n.style.fontSize = n.dataset.fitO; delete n.dataset.fitO; } }); el.querySelectorAll('svg,img').forEach(n => { if (n.dataset.fitIw !== undefined) { n.style.removeProperty('width'); n.style.removeProperty('height'); if (n.dataset.fitIw) n.style.width = n.dataset.fitIw; if (n.dataset.fitIh) n.style.height = n.dataset.fitIh; delete n.dataset.fitIw; delete n.dataset.fitIh; } }); delete el.dataset.fitK; }
        /* v4019 (Main 04:47): the three property buttons are sized by CSS only (the media query in index.html). This pass must
           not write any font-size on them at all - the shrink loop below writes an INLINE !important value, which beats a
           stylesheet rule and produced a mixed row at 390/393 (12.1 / 8.1 / 12.1 measured). No write here means the CSS
           value always wins, on every screen and on every load. */
        if (el.id === 'scBtnColor' || el.id === 'scBtnSize' || el.id === 'scBtnText') {
          el.dataset.fitW = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
          el.dataset.fitDone = _done;
          return;
        }
        if (!over(el)) { if (el.dataset.fitW !== nw) el.dataset.fitW = nw; return; }
        const ns = kids(el).filter(n => n.nodeType === 1 && (n === el || (n.childNodes.length && Array.prototype.some.call(n.childNodes, c => c.nodeType === 3 && c.textContent.trim()))));
        /* v3420: on the four right-column buttons the button's own font-size belongs to CSS (7.5 px, b5.js:605). The shrink loop
           wrote 3 px on it while the format pass wrote 7.5 px, so the button's line box flipped every 250 ms and the b inside it
           jumped 2.47 px. The b keeps its shrink (5.2 px, what the screen shows today); only the button itself is left to CSS. */
        const nsBtn = (el.closest && el.closest('#scRight')) ? ns.filter(n => n !== el) : ns;
        /* v4014 (Main 04:25): the three property buttons take their size from ONE deterministic rule keyed on the button's
           own box width - a layout constant (39 px on a 411 screen, 34 px on a 360 one) - never from a live text measurement.
           The old path ran the shrink loop whenever over() happened to be true at the instant it measured, so the same
           screen produced 12.1 px on some loads and 8.1 / 9 / 10.65 px on others (measured: 12.1 x3 + 10.65 x1 at 360).
           Fixed mapping: box >= 38 px -> 12.1 px (the 411 design), box < 38 px -> 8.1 px (the 360 design). No loop, no
           re-measure, no per-load variation. Box, place, order, colour and content are untouched. */
        if (el.id === 'scBtnColor' || el.id === 'scBtnSize' || el.id === 'scBtnText') {
          var _bw = Math.round(el.getBoundingClientRect().width);
          var _narrow = (innerWidth <= 375) || (_bw < 38);
          var _fx = _narrow ? 8.1 : 12.1;
          nsBtn.forEach(function (n) { n.style.setProperty('font-size', _fx + 'px', 'important'); });
          el.dataset.fitK = (_fx / 12.1).toFixed(2);
          el.dataset.fitW = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
          el.dataset.fitSig = ((el.parentElement && el.parentElement.clientWidth) || 0) + 'x' + innerWidth + '@' + text.length;
          el.dataset.fitDone = _done;
          return;
        }
        const base = nsBtn.map(n => { const f = parseFloat(getComputedStyle(n).fontSize) || 12; if (n.dataset.fitO === undefined) n.dataset.fitO = n.style.fontSize || ''; return f; });
        const inDlg0 = !!(el.closest && el.closest('#universalModal,.sc-hm-dlg,.sc-hm-plus'));
        nsBtn.forEach(n => { if (n.dataset.fitN === undefined) n.dataset.fitN = '1'; n.style.setProperty('white-space', inDlg0 ? 'normal' : 'nowrap', 'important'); }); // v286 (Main 04:00): a dialog button wraps to two lines before anything shrinks
        const ic = Array.prototype.slice.call(el.querySelectorAll('svg,img')).map(n => { const r = n.getBoundingClientRect(); if (n.dataset.fitIw === undefined) { n.dataset.fitIw = n.style.width; n.dataset.fitIh = n.style.height; } return [n, r.width, r.height]; });
        /* v4042 (Main 12:42, measured): this fitter re-measured and re-wrote the label on every pass, and two passes that
           start from slightly different boxes settle on two different sizes (measured 9 px <-> 11.5 px on the property
           buttons, which moves the word 2 px and re-rasterises it - the shake the owner sees on an empty board). A fit is
           now remembered on the element with the three things it depends on - the box, the parent width + viewport, and the
           text length - and the pass returns without touching anything while all three are unchanged AND the label still
           carries the size this fitter gave it. Any change to any of them, or a size another writer put back, re-fits
           exactly as before. The value that ends up on screen is the first fit's, which is what the screen showed anyway. */
        {
          /* v4044 (Main 13:01, measured): the cache key left the children out, so a label that gained its icon after the
             first fit kept the one-line size for ever (measured 1 load in 5 settled at h 12.2 with the icon hidden - the
             "icons disappeared" the owner reports). The key now carries the child count and every child's box, so a label
             that gains, loses or resizes a child is fitted again. */
          var _kidSig = el.children.length + ':';
          for (var _kc = 0; _kc < el.children.length; _kc++) {
            var _kr = el.children[_kc].getBoundingClientRect();
            _kidSig += Math.round(_kr.width) + 'x' + Math.round(_kr.height) + ',';
          }
          var _boxSig = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + String(text || '').length + '@' + _kidSig;
          var _parSig = ((el.parentElement && el.parentElement.clientWidth) || 0) + 'x' + innerWidth + '@' + String(text || '').length;
          if (el.dataset.fitW === _boxSig && el.dataset.fitSig === _parSig && el.dataset.fitFs) {
            var _nowFs = parseFloat(getComputedStyle(nsBtn[0]).fontSize);
            if (Math.abs(_nowFs - parseFloat(el.dataset.fitFs)) < 0.05) return;
          }
        }
        let k = 1;
        let kMin = (el.id === 'coordDisplay') ? Math.min(1, Math.max(0.4, 8 / Math.max(8, base[0] || 8))) : 0.4;
        // v286 (Main 04:00): a button inside a dialog never goes below 10 px. With the phone's font size at 130 % the base
        // is 15.6 px and the old 0.4 floor produced 6.24 px ("Text Options..." in Import at 268). The label wraps to two
        // lines instead, and only if 10 px still does not fit is a break inside a word allowed - never a smaller font.
        const inDlg = inDlg0;
        if (inDlg) { const bmax = Math.max.apply(null, base.concat([8])); kMin = Math.max(kMin, Math.min(1, 10 / bmax)); }
        /* v3589 (Mando's order 21 Dec 16:34, via Main): no label is ever drawn below 9 px. The ladder used to stop at 40 % of the
           base size, which produced 5.72 px on Color/Size/Text at 320 and 412. A label that still does not fit at 9 px gets a
           shorter word instead of a smaller font. */
        { const _bm = Math.max.apply(null, base.concat([9])); kMin = Math.max(kMin, Math.min(1, 9 / _bm)); }
        if (el.classList && el.classList.contains('sc-hm-title')) kMin = Math.min(1, Math.max(0.4, 8 / Math.max(8, Math.min.apply(null, base.concat([99]))))); // v274 (Main 18:19): the home title never goes below 8px (it was 6px / 4.8px at 240) // v274: the coordinate readout never goes below 8px
        while (over(el) && k > kMin) { k = Math.max(kMin, k - 0.06); nsBtn.forEach((n, i) => { n.style.setProperty('font-size', Math.max(9, base[i] * k).toFixed(2) + 'px', 'important'); }); /* v3594 (Main 18:02): kMin only protected the LARGEST label, so a label whose base was 9 px still scaled to 8.1 px at 320 («لون», «نص»). Every label in this row now stops at 9 px. */ if (k < 0.7) el.style.setProperty('gap', '3px', 'important'); if (k < 0.9) ic.forEach(a => { const f = Math.max(0.35, k * 0.8); a[0].style.setProperty('width', (a[1] * f).toFixed(1) + 'px', 'important'); a[0].style.setProperty('height', (a[2] * f).toFixed(1) + 'px', 'important'); }); }
        if (over(el) && el.scrollWidth > el.clientWidth + 1) nsBtn.forEach(n => n.style.setProperty('letter-spacing', '-0.4px', 'important'));
        if (inDlg && over(el)) {
            // v286 (Main 04:00): still too narrow at 10 px - the button takes its own full-width line in the wrapping row
            // instead of breaking a word or shrinking the font further.
            el.style.setProperty('flex', '1 1 auto', 'important');
            el.style.setProperty('min-width', 'min(100%,max-content)', 'important');
        }
        if (inDlg && over(el)) ns.forEach(n => n.style.setProperty('overflow-wrap', 'anywhere', 'important'));
        try { el.dataset.fitFs = String(parseFloat(getComputedStyle(nsBtn[0]).fontSize)); } catch (e) { }
        el.dataset.fitK = k.toFixed(2); el.dataset.fitW = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length + '@' + _kidSig;
        el.dataset.fitSig = ((el.parentElement && el.parentElement.clientWidth) || 0) + 'x' + innerWidth + '@' + text.length;
        el.dataset.fitDone = _done;
    }
    // v273 (Main 09:36): the dock's own pass. The label wraps (two lines allowed), and only when two lines still do not
    // fit the button does the text shrink (268/300: "GPS Options" needs 72 px inside 48). Never below 55 %.
    function dockFit() {
        document.querySelectorAll('#scDock .sc-dk').forEach(function (b) {
            try {
                if (!shown(b)) return;
                var lb = b.querySelector('.sc-dk-lb') || b;
                if (window.innerWidth <= 420 && lb.classList && lb.classList.contains('sc-dk-lb')) { if (lb.dataset.fitLb !== '1' && lb.dataset.fitN !== '1') lb.style.removeProperty('font-size'); return; } // v3430: a label fitLabels owns keeps its one size; removing it made the two passes swap 2x/s. v3678 (owner: the icons shake on every touch): this removal ran on every dock pass - every tap on the board put the dock labels back to the CSS 10 px, so the row changed size under the finger. A label the one-size pass owns (data-fitN) is left alone now.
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
        document.querySelectorAll('#scCmdBar .pr, #scPropBtns > button, #scOrthoPill').forEach(function (el) {
            try {
                if (!shown(el)) return;
                var sp = el.querySelector('span') || el;
                var isPr = !!(el.matches && el.matches('#scCmdBar .pr'));
                var inCol0 = !!(el.closest && el.closest('#scPropBtns'));
                var base;
                if (isPr) { base = (window.__prFitSize ? window.__prFitSize() : (innerWidth <= 300 ? 8 : 11)); } /* v3697 (Main 22/12): this pass wrote 11 px at 270 too, and an 11 px line is 15 px wider than the cell - the readout was cut. The base is the same 9 px the readout itself uses at 300 and below, so the two writers cannot disagree. */ /* v3422: a saved base, never read back from the DOM: this pass must give the same result on every run, whatever the other writer left behind */
                else if (!inCol0) { el.style.removeProperty('font-size'); sp.style.removeProperty('font-size'); base = parseFloat(getComputedStyle(sp).fontSize) || 11; }
                /* v3424: a column button is not touched at all - not even the removal. Removing the inline size let the CSS 13.33 px
                   through for part of every cycle, so the button flipped 8.1 <-> 13.33 after the first fix. The v283 fit owns it. */
                var cut = function () { return sp.scrollWidth > sp.clientWidth + 1 || sp.scrollHeight > sp.clientHeight + 1; };
                var inCol = !!(el.closest && el.closest('#scPropBtns'));
                if (inCol) {
                    var lbl = (sp.querySelector && sp.querySelector('span')) || sp; /* v277: measure the label itself; the outer span fills the button, so measuring it made the column grow by itself (50 -> 96) */ var need = Math.ceil((lbl.scrollWidth + 10) / 2) * 2;
                    var W = Math.max(50, Math.min(96, need)); window.SC_propColW = W + 'px'; // tabs.js colStyle reads this so the two never disagree
                    var box = document.getElementById('scPropBtns');
                    if (box && box.style.getPropertyValue('width') !== W + 'px') {
                        box.style.setProperty('width', W + 'px', 'important'); box.style.setProperty('max-width', W + 'px', 'important');
                        /* v4020 (Main 28/12 04:56): the three property buttons are no longer given an inline width/height. Measured 0 px difference: CSS/tabs.js already give 37 px at 390 and 39 px at 411, and this write's 50 px floor was the only source of the 50x37 box anomaly. The column box itself (#scPropBtns) keeps its width. */
                    }
                    /* v3424 (owner's rule: the majority value wins): the label size of a column button belongs to the v283 fit
                       (b5.js:3712/3718), which is what is on screen 65% of the time (8.1 px against this pass's 10 px). Writing
                       12.67 -> 10.00 here, and removing the property first, made the three buttons flip between 8.1 and 10 px on
                       every cycle. This pass keeps the column width above and leaves the size alone. */
                    return;
                } else if (el.id === 'scOrthoPill') {
                    el.style.setProperty('max-width', Math.min(window.innerWidth - 10, Math.ceil(sp.scrollWidth + 16)) + 'px', 'important');
                }
                var k = 1;
                var _fl = isPr ? 8 : 10.5; // v274 (Main 13:52): the move hint may go down to the 8 px floor so the whole sentence shows at 240 px
                /* v3422: write only what changes. A write that repeats the value on screen costs a style invalidation and buys nothing. */
                var wr = function (n, v) { if (n.style.getPropertyValue('font-size') !== v || n.style.getPropertyPriority('font-size') !== 'important') n.style.setProperty('font-size', v, 'important'); };
                if (isPr) {
                    /* v3422: the move hint has one owner, this pass. Its size is a function of the saved base (11 px), the
                       label's own box and its text - nothing else - so the same inputs always give the same size. When none
                       of the three changed since the last pass the cached size is written back, which is a no-op. */
                    var _key = (el.clientWidth | 0) + '|' + (sp.clientWidth | 0) + '|' + (sp.textContent || '') + '|' + innerWidth + '|' + base; /* v3697 (Main): the base is part of the key - a size cached when the base was 9 px was being written back at 270 and cut the line */
                    /* v3461: with the same inputs there is nothing to do. The old code wrote the cached size back, and that
                       write fought fitLabels (which owns label sizes now) on every pass - the last 2 writes/s at rest. */
                    if (el.dataset.prKey === _key && el.dataset.prSz) return;
                    wr(el, base + 'px'); if (sp !== el) wr(sp, base + 'px');
                    /* v3623 (Mando 20:47/20:53 through Main): the move hint never goes below 9 px, and its size is decided
                       from the sentence itself, not from the box: the sentence is measured on ONE line at 9 px. If it fits,
                       the saved size stays. If not, the hint is 9 px and wraps - the row takes the height it needs (3 lines
                       at 320 = 43 px), and that height comes out of the drawing area. No other button or row moves.
                       Deciding it this way keeps the size stable: shrinking against an already-wrapped box made the next
                       pass find "no cut" and put the bigger size back (measured 9 -> 11 -> 9 on 412 English). */
                    wr(el, '9px'); if (sp !== el) wr(sp, '9px');
                    var _nows = el.style.getPropertyValue('white-space');
                    el.style.setProperty('white-space', 'nowrap', 'important');
                    var _fits9 = (el.scrollWidth <= el.clientWidth + 1);
                    if (_fits9) {
                        wr(el, base + 'px'); if (sp !== el) wr(sp, base + 'px');
                        if (_nows) el.style.setProperty('white-space', _nows, 'important'); else el.style.removeProperty('white-space');
                        k = 1;
                    } else if (el.parentElement && el.parentElement.classList.contains('sc-zg')) {
                        /* v3696 (Main 22/12): the cell is showing the GRID/ZOOM readout now, not the move hint. Mando's v3623
                           order (9 px, wrap, the row takes the height) is about the hint, so it stays exactly as it is below.
                           The numbers never wrap: one line at 25 px, cut with an ellipsis, the row keeps its height, both
                           languages. Decided by which text is in the cell, never by the width. */
                        wr(el, base + 'px'); if (sp !== el) wr(sp, base + 'px'); /* the 9 px probe above must not be left on the cell */
                        [el].concat(sp !== el ? [sp] : []).forEach(function (n) {
                            n.style.setProperty('white-space', 'nowrap', 'important');
                            n.style.setProperty('overflow', 'hidden', 'important');
                            n.style.setProperty('text-overflow', 'ellipsis', 'important');
                            n.style.setProperty('height', '25px', 'important');
                            n.style.setProperty('max-height', '25px', 'important');
                            n.style.setProperty('line-height', '25px', 'important');
                        });
                        k = 1;
                    } else {
                        [el].concat(sp !== el ? [sp] : []).forEach(function (n) {
                            n.style.setProperty('white-space', 'normal', 'important');
                            n.style.setProperty('overflow', 'visible', 'important');
                            n.style.setProperty('text-overflow', 'clip', 'important');
                            n.style.setProperty('height', 'auto', 'important');
                            n.style.setProperty('max-height', 'none', 'important');
                            n.style.setProperty('line-height', '1.3', 'important');
                        });
                        try { var _bar = document.getElementById('scCmdBar'); if (_bar && _bar.style.getPropertyValue('height') !== 'auto') _bar.style.setProperty('height', 'auto', 'important'); } catch (_e) { }
                        k = 9 / base;
                    }
                    el.dataset.prKey = _key; el.dataset.prSz = (base * k).toFixed(2) + 'px';
                    return;
                }
                while (cut() && k > 0.4 && base * k > _fl) {
                    k -= 0.05;
                    wr(el, (base * k).toFixed(2) + 'px');
                    wr(sp, (base * k).toFixed(2) + 'px');
                }
            } catch (e) { window.__prFitErr = String(e); }
        });
    }
    // v277: the GPS quick button label ("GPS: OFF") is one nowrap line. It clipped at 240/268/360 (39 px of text in 34 px). Size by the measured width of the whole text: 9 px down to the 8 px floor, then tighter letter spacing; never wraps, never hidden.
    function gpsFit() {
        /* v3420: font-size has one owner, the v3386 format engine (b5.js label pass, 7 px). This pass wrote 9, 8.75, 8.5, 8.25 and 8 px
           on the same label every 450 ms and the two alternated: 7 px in 80% of frames, 8 px in 20%, the label and its icon jumping 0.53 px.
           The majority value is the one kept, so the font-size writes are gone. The max-width and letter-spacing below are kept:
           they are what the majority frame shows today (label 32.27 px wide), so removing them would change the look. */
        var lb = document.querySelector('#scFabGps .lb'), bt = document.getElementById('scFabGps');
        if (!lb || !bt || !bt.getBoundingClientRect().width || bt.dataset.n1) return; /* v312: railOneLine owns it at 260 px and narrower */
        /* the one property this pass still owns, at the value the majority frame shows today: letter-spacing -0.1 px.
           max-width is owned by the v3386 label pass (35 px) and font-size by the same pass (7 px); writing them here too made them alternate. */
        if (lb.style.getPropertyValue('letter-spacing') !== '-0.1px') lb.style.setProperty('letter-spacing', '-0.1px', 'important');
    }
    // v308/v310 (Main 13:34, 13:45): a dock/fab/toolbar button keeps its label inside its own box at every width: the rail label shrinks (floor 9.5 px, v312),
    // then the icon (floor 12 px), until nothing leaves the button. A button whose text is already inside is never touched.
    // The Arabic line is a ::after of the label, so a label that has one is measured by its whole box, not by its text rectangles.
    function narrowContain() {
        document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scFabGps').forEach(function (b) {
            try {
                var dlb = b.matches('#scDock .sc-dk:not(.sc-qt)') ? b.querySelector('.sc-dk-lb') : null;
                if (b.dataset.n1) return; /* v312: railOneLine owns this button (one line, 10 px, never shrunk) */
                var r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).display === 'none') return;
                /* v3427: same rule as fit() - an unchanged button is not walked again. */
                var _ncSig = Math.round(r.width) + 'x' + Math.round(r.height) + '@' + (b.innerText || '').trim().length + '@' + innerWidth;
                if (b.dataset.ncSig === _ncSig) return;
                /* v3461 (idle writes): this "give the label its CSS size back" step sat BEFORE the unchanged-button guard, so on
                   every pass it restored the label to --sc-fit-dock and the shrink loop below took it back to the floor - a
                   label that never moved wrote its font-size eight times per pass, for ever. It now runs only when the button's
                   own width/height/text/viewport really changed, which is the only time the size needs deciding again. */
                if (b.dataset.ncFit) { delete b.dataset.ncFit; b.style.removeProperty('--sc-fit-dock'); if (dlb) { var rv = getComputedStyle(document.documentElement).getPropertyValue('--sc-fit-dock').trim(); if (rv) dlb.style.setProperty('font-size', rv, 'important'); } }
                var leaves = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
                while ((n = w.nextNode())) { if (n.textContent.trim() && n.parentElement && leaves.indexOf(n.parentElement) < 0) leaves.push(n.parentElement); }
                if (!leaves.length) return;
                var out = function () { var rr = b.getBoundingClientRect(), m = 0; leaves.forEach(function (e) { var pa = getComputedStyle(e, '::after'); if (pa && pa.content && pa.content !== 'none' && pa.content !== 'normal' && pa.display !== 'none') { var eb = e.getBoundingClientRect(); m = Math.max(m, eb.bottom - rr.bottom, rr.top - eb.top, eb.right - rr.right, rr.left - eb.left); } var g = document.createRange(); g.selectNodeContents(e); var cs = g.getClientRects(); for (var i = 0; i < cs.length; i++) { var c = cs[i]; m = Math.max(m, c.bottom - rr.bottom, rr.top - c.top, c.right - rr.right, rr.left - c.left); } }); return m; };
                var icons = [].slice.call(b.querySelectorAll('svg'));
                var guard = 0;
                while (out() > 0.5 && guard++ < 40) {
                    var did = false;
                    /* v3524 (owner order 13/12): the label floor was 9.5 px, so a two-line label (English word + Arabic
                       ::after line) could not fit a 32-36 px dock button and the word stayed cut. The floor is 7 px, the
                       icon is still only touched when the label can go no lower. */
                    if (dlb) { var df = parseFloat(getComputedStyle(dlb).fontSize) || 10; if (df > 9) { df = Math.max(9, df - 0.5); if (b.dataset.ncFit !== '1') b.dataset.ncFit = '1'; if (dlb.dataset.fitN !== '1') dlb.dataset.fitN = '1'; /* v310: the sanctioned 'fittext owns this label' flag, so the 400 ms 10 px pass in b3 leaves it alone */ b.style.setProperty('--sc-fit-dock', df + 'px'); dlb.style.setProperty('font-size', df + 'px', 'important'); did = true; } }
                    else leaves.forEach(function (e) { var fs = parseFloat(getComputedStyle(e).fontSize) || 10; if (fs > 9) { e.style.setProperty('font-size', Math.max(9, fs - 0.5) + 'px', 'important'); did = true; } /* v312: only the rail label has the 9.5 px floor; the topbar keeps its own size */ });
                    if (!did) icons.forEach(function (s) { var sw = s.getBoundingClientRect().width; if (sw > 12) { s.style.setProperty('width', (sw - 1) + 'px', 'important'); s.style.setProperty('height', (sw - 1) + 'px', 'important'); did = true; } });
                    if (!did) break;
                }
                b.dataset.ncSig = _ncSig;
            } catch (e) { window.__ncErr = String(e); }
        });
    }

    // v312 (Main 14:10): at 260 px and narrower every rail button shows ONE line in the active language only, at 10 px.
    // A label that does not fit is shortened to one word instead of being shrunk, and nothing goes under 9.5 px.
    // The GPS Options button shows its own language alone at every width: "خيارات" one line in Arabic, "GPS Options" two lines in English.
    function railOneLine() {
        var nar = window.innerWidth <= 260;
        var ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        var word = function (t) { t = String(t || '').trim(); if (t.indexOf(':') > -1) t = t.slice(t.lastIndexOf(':') + 1).trim(); var p = t.split(/\s+/); return p.length > 1 ? p[p.length - 1] : t; };
        /* v3448 (owner 16 Dec: "عالجها"): this measured text by adding a span to <body> and removing it again, on every
           label of every pass. The page watches <body> for added/removed nodes and re-ran the whole format pass for each
           one - so the board re-laid itself out for ever with nothing moving on screen. One hidden probe is now created
           once and reused; the numbers it returns are the same, and nothing is added to or removed from the page. */
        /* v3792: the probe cache was a variable inside this function, so it was reset on every pass and the hidden span was
           re-created (and re-styled) several times a second for ever. It lives on window now, so it is built once. */
        if (!('__scTwPr' in window)) window.__scTwPr = null;
        var tw = function (txt, ref, arabic) {
            var cs = getComputedStyle(ref), af = arabic ? getComputedStyle(ref, '::after') : null;
            var pr = window.__scTwPr;
            if (!pr) { pr = document.createElement('span'); pr.id = 'scTwProbe'; pr.setAttribute('aria-hidden', 'true'); pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0;pointer-events:none'; (document.documentElement || document.body).appendChild(pr); window.__scTwPr = pr; }
            /* v3792: these three writes ran on every label of every pass and re-styled the probe even when nothing had
               changed. They are compared first now; the numbers the probe returns are identical. */
            var _fw = (af ? af.fontWeight : cs.fontWeight), _ff = (af ? af.fontFamily : cs.fontFamily);
            if (pr.style.fontWeight !== _fw) pr.style.fontWeight = _fw;
            if (pr.style.fontFamily !== _ff) pr.style.fontFamily = _ff;
            if (pr.style.fontSize !== '10px') pr.style.fontSize = '10px';
            if (pr.textContent !== txt) pr.textContent = txt;
            return pr.getBoundingClientRect().width;
        };
        document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn').forEach(function (b) {
            try {
                var lb = b.querySelector('.sc-dk-lb') || b.querySelector('.lb'); if (!lb) return;
                if (!lb.dataset.n1t && (lb.textContent || '').trim()) lb.dataset.n1t = (lb.textContent || '').trim();
                if (!lb.dataset.ar0 && (lb.getAttribute('data-ar') || '')) lb.dataset.ar0 = lb.getAttribute('data-ar');
                var orig = lb.dataset.n1t || (lb.textContent || '').trim(), arO = lb.dataset.ar0 || (lb.getAttribute('data-ar') || '');
                var gpsOpt = b.matches('#scDock .sc-dk[data-i="6"]');
                var arOnly = ar && (nar || gpsOpt), enOne = !ar && nar && !gpsOpt;
                /* v3458 (owner 16 Dec 09:53, option 3 with a real element): on a narrow button the English text is wrapped in
                   its own span so it can take NO space in Arabic - a raw text node can only be hidden, and hiding its ink kept
                   its space. Applies to the GPS Options dock button and to GPS: OFF, whatever the one-line mode decides. */
                try {
                  /* v3576 (Main 12:36): the dock's GPS tile now carries its own single Arabic word, so the old English-span
                     trick emptied it (label height 0). The fab keeps the old behaviour. */
                  /* v3644 (owner order 14/12: stop every icon's shake; measured): this pass wrapped the GPS fab label's
                     Arabic text into a hidden .sc-en span and marked the label data-sc-ar-only, while the fab's own
                     500 ms timer (b5.js:676) unwrapped it and wrote the Arabic back into the label. The two ran against
                     each other about once a second: the label measured 36x18 (text) then 0x0 (empty) - 7 of 12 samples
                     visible. The fab owns its label, so this pass leaves #scFabGps alone; the label keeps exactly the
                     text, size and place the timer gives it. The dock's GPS Options tile is unaffected (it has its own
                     Arabic word, v3576). */
                  if (ar && b.id === 'scFabGps') {
                    /* v3645 (Main 07:04, on the owner's behalf): the label is pinned to the shape it already shows most of
                       the time - two lines in a 36 px box, 9 px, line-height 1, no scaling - so the size and the wrap stop
                       changing. Nothing here invents a new look: these are the exact values the dominant state already had.
                       The size-fitting pass no longer touches this label (see the skip above), so nothing writes it twice. */
                    var _want = [['white-space', 'normal'], ['word-break', 'break-word'], ['overflow-wrap', 'anywhere'],
                                 ['line-height', '1'], ['font-size', '9px'], ['max-width', '36px'], ['overflow', 'hidden'],
                                 ['transform', 'none'], ['transform-origin', 'center center']];
                    for (var _wi = 0; _wi < _want.length; _wi++) {
                      if (lb.style.getPropertyValue(_want[_wi][0]) !== _want[_wi][1]) lb.style.setProperty(_want[_wi][0], _want[_wi][1], 'important');
                    }
                    return;
                  }
                } catch (e) {}

                if (!arOnly && !enOne) {
                    if (!b.dataset.n1) return; /* v312: never touch a button the one-line mode does not own */
                    delete b.dataset.n1;
                    if (lb.dataset.n1t && lb.textContent !== orig) lb.textContent = orig;
                    if (lb.dataset.ar0 && (lb.getAttribute('data-ar') || '') !== arO) lb.setAttribute('data-ar', arO);
                    lb.style.removeProperty('font-size'); lb.style.removeProperty('line-height'); b.style.removeProperty('--sc-fit-dock');
                    return;
                }
                var cs = getComputedStyle(b), room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
                if (b.dataset.n1 !== '1') b.dataset.n1 = '1'; if (b.dataset.ncFit !== '1') b.dataset.ncFit = '1'; if (lb.dataset.fitN !== '1') lb.dataset.fitN = '1';
                if (arOnly) {
                    var a = gpsOpt ? 'خيارات' : arO;
                    if (a && tw(a, lb, true) > room - 0.5) a = word(a);
                    if (a && (lb.getAttribute('data-ar') || '') !== a) lb.setAttribute('data-ar', a);
                    /* v3429: no 0px on text - the size of every label has one writer (fitLabels) */
                    /* v3461: write only when it changes - the global guard already skips identical values, but this property is
                       read by fitLabels' cache key, so a repeat write invalidated the label size on every pass. */
                    if (b.style.getPropertyValue('--sc-fit-dock') !== '10px') b.style.setProperty('--sc-fit-dock', '10px');
                } else {
                    var s = orig; if (tw(s, lb, false) > room + 0.5) s = word(s);
                    if (lb.textContent !== s) lb.textContent = s;
                    /* v3429: no size write here - fitLabels owns the label size */
                    /* v3461: write only when it changes - the global guard already skips identical values, but this property is
                       read by fitLabels' cache key, so a repeat write invalidated the label size on every pass. */
                    if (b.style.getPropertyValue('--sc-fit-dock') !== '10px') b.style.setProperty('--sc-fit-dock', '10px');
                }
            } catch (e) { window.__n1Err = String(e); }
        });
    }
    /* v3435: while a finger is moving the board, the fit passes have nothing useful to measure - the board is redrawn
       every frame and the labels are not read. They wait for 250 ms of stillness. */
    if (!window.__scMotionAt) { window.__scMotionAt = 0; ['touchmove','pointermove','wheel'].forEach(function (t) { try { addEventListener(t, function () { window.__scMotionAt = performance.now(); }, { passive: true, capture: true }); } catch (_) {} }); }
    function run() { window.__fitRuns = (window.__fitRuns || 0) + 1; pend = false; if (busy) return;
      if (performance.now() - (window.__scMotionAt || 0) < 250) { window.__fitHeld = (window.__fitHeld || 0) + 1; return; }
      /* v3431: while a file is being opened the progress card is on screen and the board is being rebuilt under it.
         Measuring labels then costs 2.5 s of layout inside the open and the answer is thrown away by the next pass.
         The passes wait for the card to go; the observer below runs them as soon as it does. */
      if (document.getElementById('scDwgProg')) { window.__fitDeferred = (window.__fitDeferred || 0) + 1; return; } busy = true; try { document.querySelectorAll(SEL).forEach(el => { try { fit(el); } catch (e) { window.__fitErr = String(e); } }); } catch (e) {} busy = false; try { if (mo) mo.takeRecords(); } catch (e) {} try { dockFit(); prFit(); gpsFit(); narrowContain(); railOneLine(); } catch (e) {} }
    function later() { if (pend) return; pend = true; setTimeout(() => (window.requestIdleCallback || (f => f()))(run, { timeout: 300 }), 450); }
    window.SC_fitText = run;
    addEventListener('resize', later); addEventListener('orientationchange', later); addEventListener('load', () => { later(); setTimeout(later, 1500); setTimeout(later, 5000); });
    setInterval(() => { if (!document.hidden && !pend) later(); }, 2000); // other modules re-write label styles on their own timers: re-check
    try { mo = new MutationObserver(later); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); } catch (e) {}
})();

// ===== js/recovery.js =====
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
            // v3488 (data loss): the recovery slot is only cleared after a CONFIRMED save of this same board.
            // Before, any moment with SC_dirty===false (including a boot that had not loaded the saved board yet) wiped it.
            if (window.SC_dirty === false && window.SC_saveOK === true && !window.SC_cntMismatch) { del(); return; } // saved properly: nothing to recover
            if (window.SC_isBig && window.SC_isBig()) return;  // big drawings are already kept in IndexedDB
            const d = {
                entities: entities,
                idTags: (typeof idTags !== 'undefined' ? idTags : []),
                sys: (typeof activeCoordSys !== 'undefined' ? activeCoordSys : undefined),
                unit: (window.SC_unitOf && window.SC_unitOf()) || '', unitSet: 1,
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
        /* v3921 (Main 26 Dec 20:35): the splash screen sits above #universalModal for the first seconds after launch, so
           this offer was created underneath it and could not be seen or tapped. Wait for the splash to go first - the
           splash's own duration is not touched. */
        try {
            const sp = document.getElementById('scSplash');
            if (sp && getComputedStyle(sp).display !== 'none') {
                offer._t = (offer._t || 0) + 1;
                if (offer._t < 40) { setTimeout(offer, 300); return; }
            }
        } catch (_) { }
        let d = null; try { d = JSON.parse(get() || 'null'); } catch (_) {}
        if (!d || !Array.isArray(d.entities) || !d.entities.length) return;
        // v3488: a slot that matches a saved drawing of the same name holds nothing unsaved - drop it instead of offering it
        try { const s0 = (window.SC_dwg && window.SC_dwg.store) ? window.SC_dwg.store() : null; const ex = s0 && s0.list ? s0.list[d.cur] : null;
          if (ex && Array.isArray(ex.entities) && ex.entities.length === d.entities.length) { del(); return; } } catch (_) {}
        if (document.getElementById('scRecYes')) return;
        const pts = d.entities.filter(x => x && x.type === 'point').length, n = d.entities.length;
        const when = d.ts ? (function (x) { const q = v => String(v).padStart(2, '0'); return x.getFullYear() + '-' + q(x.getMonth() + 1) + '-' + q(x.getDate()) + ' ' + q(x.getHours()) + ':' + q(x.getMinutes()); })(new Date(d.ts)) : '';
        /* v3921: the whole dialog follows the UI language (Main 26 Dec 20:10), counters in Arabic and the date as
           2026-12-26 instead of 12/26/2026. Characters only - the box, its size and its order are untouched. */
        showModal(window.SC_one('استرجاع لوحة غير محفوظة', 'Recover unsaved board'),
            '<div class="sc-note"><b>' + String(d.cur || window.SC_one('بدون عنوان', 'Untitled')).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]) + '</b><br>' + window.SC_one(pts + ' نقطة · ' + n + ' عنصر', pts + (pts === 1 ? ' point' : ' points') + ', ' + n + (n === 1 ? ' item' : ' items')) + '' + (when ? '<br>' + when : '') + '</div>' +
            '<div class="sc-note">' + window.SC_one('البرنامج أُغلق قبل حفظ هذه اللوحة. الاسترجاع يحمّلها في الذاكرة؛ رسوماتك المحفوظة لا تُلمس.', 'The app closed before this board was saved. Recovering loads it in memory; your saved drawings are not touched.') + '</div>' +
            '<div class="m-row"><button class="m-btn" id="scRecNo">' + window.SC_one('تجاهل', 'Discard') + '</button><button class="m-btn ok" id="scRecYes">' + window.SC_one('استرجاع لوحة غير محفوظة', 'Recover unsaved board') + '</button></div>');
        document.getElementById('scRecYes').onclick = () => {
            try {
                entities = d.entities; if (Array.isArray(d.idTags)) idTags = d.idTags;
                if (d.sys && typeof activeCoordSys !== 'undefined') activeCoordSys = d.sys;
                if (window.SC_restoreLayers) window.SC_restoreLayers(d.layers);
                if (window.SC_clayerRestore) window.SC_clayerRestore(d);
                selectedIndices.clear(); render(); if (window.SC_hideHome) SC_hideHome();
                window.SC_dirty = true; closeModal();
                cmdPrompt.innerText = window.SC_one('تمت الاستعادة: ' + n + ' عنصر من نسخة الطوارئ - احفظ اللوحة عندما تجهز', 'RECOVERED ' + n + ' item(s) from the recovery slot - save the board when ready');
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
            /* v3921 (measured, Main 26 Dec 20:30): on a 51,807-item board this full snapshot is a 26 MB structured clone and
               held the main thread for 151 ms - once, 6 s after the last edit. The journal (183 bytes per edit, replayed on
               top of the last saved copy) already protects every edit, and pagehide / hidden still write the full snapshot,
               so the periodic copy on an IDLE big board is pure cost. Small boards keep it: their snapshot is cheap. */
            if (window.SC_isBig && window.SC_isBig()) { asSig = sg; asPendSig = ''; asWroteAt = Date.now(); return; }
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

/* ===== local build, NOT published: uniform grid =====
   One size (40x40) and one gap (1 px). The layout module places the rows; the app's own passes then rewrite width and
   height, so the size is re-asserted here every frame (writes only, no layout reads). Nothing is added or removed. */
(function () {
  var SEL = '#scDock .sc-dk,.fab-btn,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scBtnColor,#scBtnSize,#scBtnText'; /* v3420: scZoneChip/snapStatus are sized by the v3386 engine (11px) */
  var QROW = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw'];
  var LIGHT = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw', 'scFabGps', 'scOrthoPill'];
  function isLight(e) {
    if (e.id && LIGHT.indexOf(e.id) >= 0) return true;
    return e.getAttribute && e.getAttribute('data-i') === '4';
  }
  function fix() {
    var list = document.querySelectorAll(SEL), i, e;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (isLight(e)) continue; /* the light row has its own size, set below */
      if (geo.top && geo.top.indexOf(e) >= 0) continue; /* the top tabs are 39 x 41 */
      var st = e.style;
      if (st.getPropertyValue('width') !== '40px') { st.setProperty('width', '40px', 'important'); st.setProperty('min-width', '40px', 'important'); st.setProperty('max-width', '40px', 'important'); }
      if (st.getPropertyValue('height') !== '40px') { st.setProperty('height', '40px', 'important'); st.setProperty('min-height', '40px', 'important'); st.setProperty('max-height', '40px', 'important'); }
    }
    /* the dock labels were sized for a 44 px box; in the 40 px box the icon and the label are fitted to it */
    var ics = document.querySelectorAll('#scDock .sc-dk-ic');
    for (i = 0; i < ics.length; i++) if (ics[i].style.getPropertyValue('font-size') !== '15px') ics[i].style.setProperty('font-size', '15px', 'important');
    /* v3420: the label font-size / line-height are owned by fitLabels in the v3386 engine (one writer only) */
    /* the light icons row, in this order, 40x40 and 1 px apart: Zoom All, Undo, Redo, Redraw, Snap, GPS, ORTHO */
    /* ORTHO is not a button on the board: the same control lives inside the Snap panel ("Ortho (F8)"), so the pill is
       hidden and the row closes up with the six remaining buttons. */
    var orph = document.getElementById('scOrthoPill');
    if (orph && orph.style.getPropertyValue('display') !== 'none') orph.style.setProperty('display', 'none', 'important');
    var row = [document.getElementById('tbFit'), document.getElementById('tbUndo'), document.getElementById('tbRedo'),
               document.getElementById('tbRedraw'),
               document.querySelector('#scDock .sc-dk[data-i="4"]'),
               document.getElementById('scFabGps')];
    for (i = 0; i < row.length; i++) {
      e = row[i]; if (!e) continue;
      var L = (i * 36) + 'px'; /* 35 px button + 1 px gap */
      if (e.style.getPropertyValue('left') !== L) e.style.setProperty('left', L, 'important');
      if (e.style.getPropertyValue('top') !== '67px') e.style.setProperty('top', '67px', 'important');
      if (e.style.getPropertyValue('width') !== '35px') { e.style.setProperty('width', '35px', 'important'); e.style.setProperty('min-width', '35px', 'important'); e.style.setProperty('max-width', '35px', 'important'); }
      if (e.style.getPropertyValue('height') !== '35px') { e.style.setProperty('height', '35px', 'important'); e.style.setProperty('min-height', '35px', 'important'); e.style.setProperty('max-height', '35px', 'important'); }
      if (e.style.getPropertyValue('visibility') === 'hidden') e.style.removeProperty('visibility');
      if (e.style.getPropertyValue('display') === 'none') e.style.removeProperty('display');
    }
    /* the dock container clips its own content (overflow: auto hidden) and its box is only as tall as the first row,
       so every button in the column below that line painted nothing and took no taps. Only the clip is removed here;
       the box itself is left exactly as the app sizes it, because a taller dock would cover the board and swallow taps. */
    try {
      var dk = document.getElementById('scDock');
      if (dk) {
        if (dk.style.getPropertyValue('overflow') !== 'visible') dk.style.setProperty('overflow', 'visible', 'important');
      }
    } catch (e) { }
    try { placeAll(); } catch (e) { }
    /* the coordinates row sits 7 px lower than its own buttons: the row box moves up to meet them, and the row is
       exactly 40 tall so zone / readout / snap are centred in it (0 above, 0 below). */
    try {
      var r3 = document.querySelector('.ribbon-row3');
      if (r3) {
        /* the row is a flow element, so it is offset with a relative shift, not with top on a static box */
        if (r3.style.getPropertyValue('position') !== 'relative') r3.style.setProperty('position', 'relative', 'important');
        if (r3.style.getPropertyValue('top') !== '-7px') r3.style.setProperty('top', '-7px', 'important');
        if (r3.style.getPropertyValue('height') !== '25px') r3.style.setProperty('height', '25px', 'important');
        if (r3.style.getPropertyValue('min-height') !== '25px') r3.style.setProperty('min-height', '25px', 'important');
        if (r3.style.getPropertyValue('max-height') !== '25px') r3.style.setProperty('max-height', '25px', 'important');
      }
    } catch (e) { }
    /* coordinates row: zone, then the readout tight against it, then Snap tight after the readout */
    var z = document.getElementById('scZoneChip'), cd = document.getElementById('coordDisplay'), sn = document.getElementById('snapStatus');
    if (z && cd && sn) {
      [z, cd, sn].forEach(function (e) {
        if (e.style.getPropertyValue('height') !== '25px') { e.style.setProperty('height', '25px', 'important'); e.style.setProperty('min-height', '25px', 'important'); e.style.setProperty('max-height', '25px', 'important'); }
      });
      if (cd.style.getPropertyValue('left') !== '41px') cd.style.setProperty('left', '41px', 'important');
      var cw = Math.round(cd.getBoundingClientRect().width);
      var sxp = (41 + cw + 1) + 'px';
      if (sn.style.getPropertyValue('left') !== sxp) sn.style.setProperty('left', sxp, 'important');
    }
  }
  /* every dock label must sit on one line inside its own 40 px button: the font is fitted by measuring, and the box is
     clipped so nothing can paint over the next button even if a name is still too long. Runs on the timer only (it
     reads), never in the animation frame. */
  var _duSize = 0, _duKey = '', _duCv = null;
  function dockUniform() {
    if (window.__scDrag) { window.__scFitPend = 1; return; } 
    var lbs = [].slice.call(document.querySelectorAll('#scDock .sc-dk-lb'));
    if (!lbs.length) return;
    var ar = false; try { ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) {}
    var words = lbs.map(function (l) { return (l.textContent || '').trim(); });
    var key = innerWidth + '|' + ar + '|' + words.join(',');
    if (key !== _duKey) {
      _duKey = key; _duSize = 0; _duFinal = 0; _duQuiet = false;
      if (!_duCv) { try { _duCv = document.createElement('canvas').getContext('2d'); } catch (e) { _duCv = null; } }
      var fam = 'Arial'; try { fam = getComputedStyle(lbs[0]).fontFamily || 'Arial'; } catch (e) {}
      /* the narrowest tile decides: 41 px wide minus 2 px interior on each side */
      var avail = 999;
      lbs.forEach(function (l) { var t = l.closest('.sc-dk'); var w = t ? t.clientWidth : 41; avail = Math.min(avail, w - 4); });
      if (avail <= 0 || avail > 900) avail = 37;
      var cands = [13, 12.5, 12, 11.5, 11, 10.5, 10, 9.5, 9];
      for (var i = 0; i < cands.length; i++) {
        var sz = cands[i], ok = true;
        if (_duCv) {
          _duCv.font = 'bold ' + sz + 'px ' + fam;
          for (var j = 0; j < words.length; j++) { if (_duCv.measureText(words[j]).width > avail) { ok = false; break; } }
        }
        if (ok) { _duSize = sz; break; }
      }
      if (!_duSize) _duSize = 9;
    }
    if (!_duSize) return;
    /* v3577 (Main 14:32): the row settled on one size, then the next pass started again from the canvas candidate and walked
       the same ladder down, writing every rung on the way - 16 style writes a second at rest, the whole of gate 4's number.
       When every tile already renders at the size this pass last settled on, there is nothing to do. */
    if (_duQuiet) return;
    var _duStart = parseFloat(getComputedStyle(lbs[0]).fontSize) || 0;
    /* the canvas measurement decides the starting size; the real boxes decide the last word. If any tile still reports an
       overflow at that size, step down one candidate and measure again - the size the row keeps is the largest one that
       leaves every tile unclipped, which is what the owner asked for. */
    var cands2 = [13, 12.5, 12, 11.5, 11, 10.5, 10, 9.5, 9];
    var start = cands2.indexOf(_duSize); if (start < 0) start = 0;
    for (var ci = start; ci < cands2.length; ci++) {
      var px = cands2[ci] + 'px';
      /* only a label that does not already RENDER at this size is written - writing the same value again on every pass kept an
         idle board busy (gate 8 counts writes per second). */
      /* v3577 (Main 14:31): the comparison was by string, and the browser reports a computed size with more decimals than the
         candidate ('12.15px' against '12.1px'), so this wrote the same size on every pass - about 16 writes a second at rest,
         the whole of gate 4's idle number. It compares the numbers now. */
      lbs.forEach(function (l) { var _gpsT = !!(l.closest && l.closest('.sc-dk') && /الموقع/.test(l.closest('.sc-dk').textContent || '')); if (!_gpsT && l.closest && l.closest('.sc-dk') && l.dataset && l.dataset.scUnif === '1') return;   /* dock labels only - the drawing tabs and everything else keep this ladder exactly as before */   /* v3991: the GPS tile keeps this ladder exactly as before - its label is the one that moves if it is skipped */   /* v3991: the unification pass owns this label's size - this ladder wrote 11 px over its 9 px on every tick */ var _cur = parseFloat(getComputedStyle(l).fontSize) || 0, _want = parseFloat(px) || 0;
        if (Math.abs(_cur - _want) > 0.05) { l.style.setProperty('font-size', px, 'important'); l.style.setProperty('line-height', '1.05', 'important'); } });
      var bad = 0;
      for (var k = 0; k < lbs.length; k++) { var l2 = lbs[k]; if (l2.scrollWidth > l2.clientWidth + 0.5 || l2.scrollHeight > l2.clientHeight + 0.5) { bad++; break; } }
      if (!bad) { _duSize = cands2[ci]; _duFinal = cands2[ci]; break; }
      _duFinal = cands2[ci];
    }
    /* if the ladder came back to the size the row was already rendering, the row is settled: stop walking it every pass */
    if (_duFinal && Math.abs(_duFinal - _duStart) <= 0.05) _duQuiet = true;
  }
  window.SC_dockUniform = dockUniform;
  /* v3576 (Main 13:21): a top bar label may take two lines, but they must stay inside the button. The label's box was fixed
     at 18 px, so the second line painted over the border. The box now grows to the room the button has (icon 18 + padding 2
     of 42), and the size steps down only if the two lines still do not fit. */
  function topbarLabelsFit() {
    if (window.__scDrag) { window.__scFitPend = 1; return; } 
    var lbs = [].slice.call(document.querySelectorAll('#scTopbar .sc-tb .sc-tb-lb'));
    for (var i = 0; i < lbs.length; i++) {
      var l = lbs[i], b = l.closest('.sc-tb'); if (!b) continue;
      var room = Math.max(14, b.clientHeight - 18 - 2);
      if (l.style.getPropertyValue('height') !== 'auto' || l.style.getPropertyPriority('height') !== 'important') { l.style.setProperty('height', 'auto', 'important'); l.style.setProperty('max-height', room + 'px', 'important'); }
      /* a line box taller than the glyphs is what leaves the 1 px: the label's own box holds the text, the line box does not */
      if (l.style.getPropertyValue('line-height') !== '1') { l.style.setProperty('line-height', '1', 'important'); }
      var g = 0, fs = parseFloat(getComputedStyle(l).fontSize) || 9;
      while (g < 4 && (l.scrollHeight > l.clientHeight + 0.5 || l.scrollWidth > l.clientWidth + 0.5)) {
        fs = Math.max(9, Math.round((fs - 0.5) * 10) / 10); l.style.setProperty('font-size', fs + 'px', 'important'); g++;
      }
    }
  }
  window.SC_topbarLabelsFit = topbarLabelsFit;
  /* v3576 (Main 13:25, owner: a defect is fixed directly): an inline writer sets this label's box to 18 px on every pass, so a
     second line of a two-line word painted outside the button. The box is held at 20 px inside the same 42 px button - the
     button, its place and its size never change - and the one label that is still 1 px too tall steps down half a point. A
     watcher keeps the box at 20 px after the writer's next pass; it re-applies a limited number of times, so the two can
     never fight for ever. */
  function topbarBoxFix() {
    if (window.__scDrag) { window.__scFitPend = 1; return; } 
    var lbs = [].slice.call(document.querySelectorAll('#scTopbar .sc-tb .sc-tb-lb'));
    lbs.forEach(function (l) {
      var want = function () {
        if (l.style.getPropertyValue('height') !== '20px') l.style.setProperty('height', '20px', 'important');
        if (l.style.getPropertyValue('max-height') !== '20px') l.style.setProperty('max-height', '20px', 'important');
        /* the size only ever steps DOWN and the stepped value is remembered, so a writer that puts its own size back cannot
           push the label into a loop - the next pass simply writes the smaller size again. Floor: 9 px. */
        var fs = parseFloat(getComputedStyle(l).fontSize) || 9;
        if (l.__tbFs === undefined || l.__tbFs > fs) l.__tbFs = fs;
        if (l.scrollHeight > l.clientHeight + 0.5 || l.scrollWidth > l.clientWidth + 0.5) l.__tbFs = Math.max(9, Math.round((l.__tbFs - 0.5) * 10) / 10);
        if (Math.abs(fs - l.__tbFs) > 0.01) l.style.setProperty('font-size', l.__tbFs + 'px', 'important');
      };
      want();
      /* the watcher is gone: it re-wrote the box every time the layout pass put its own value back, and an idle board then
         wrote 8.3 times a second (gate 8). The box is applied on the bounded passes only, and each pass writes only when the
         value really differs. */
    });
  }
  window.SC_topbarBoxFix = topbarBoxFix;
  /* the format pass does not always reach the dock on a wide screen, so the row's one size is also taken on its own after the
     page settles and on every resize. Same function, same result - it only writes when the size changes. */
  try {
    [300, 900, 1800, 3000, 5000, 7000, 10000, 14000].forEach(function (d) { setTimeout(function () { try { dockUniform(); } catch (e) {} }, d); });
    window.addEventListener('resize', function () { try { dockUniform(); } catch (e) {} });
    window.addEventListener('orientationchange', function () { try { dockUniform(); } catch (e) {} });
  } catch (e) {}
  /* v3887 (owner order Q43, Main 14:04): the label fitter runs again after this pass and rewrote the squeeze, so at
     270 px the five wide dock words were left outside the tile's inner box. This keeps the 0.90 squeeze as the LAST
     writer while the screen is narrow: it re-applies only when the value differs, and above 280 px it writes nothing.
     Font stays 9 px; icon, tile, order, place, shape and text are untouched. */
  (function () {
    var IDS = { '5': 1, '6': 1, '7': 1, '10': 1, '11': 1 };
    function q43fix(e) {
      try {
        if (window.innerWidth > 280) return;
        var bn = e.closest ? e.closest('[data-i]') : null;
        var v = (bn && IDS[bn.dataset.i]) ? 'scaleX(0.90)' : 'none';
        if (e.style.getPropertyValue('transform') !== v) {
          e.style.setProperty('transform', v, 'important');
          e.style.setProperty('transform-origin', 'center center', 'important');
        }
      } catch (err) { }
    }
    function q43all() {
      try { if (window.innerWidth > 280) return; document.querySelectorAll('#scDock .sc-dk-lb, #scDock .sc-dk-ar').forEach(q43fix); } catch (err) { }
    }
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var t = ms[i].target;
          if (t && t.matches && t.matches('#scDock .sc-dk-lb, #scDock .sc-dk-ar')) q43fix(t);
        }
      }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] });
    } catch (err) { }
    [400, 900, 1600, 2600, 4000, 6000, 9000, 12000].forEach(function (x) { setTimeout(q43all, x); });
    window.addEventListener('resize', function () { setTimeout(q43all, 250); });
  })();
  /* v3888 PREVIEW ONLY (owner 25/12): every word's size follows its button box. Above 280 px the label font is
     set from the button's own height (0.28 x height, floor 9 px, cap 11.5 px) so a big tile no longer holds a
     9 px word; line-height is tightened so the taller word does not push the icon. Buttons, their size, place,
     row and every icon glyph are untouched - only Arabic label text is touched. At <=280 px this writes nothing:
     the 0.90 pass above stays the only writer there. */
  (function () {
    function prop() {
      try {
        if (window.innerWidth <= 280) return;
        var boxes = document.querySelectorAll('#scDock .sc-dk, #scDock .fab-btn, .fab-btn, #tbSelect, #tbPan, .sc-tb');
        for (var i = 0; i < boxes.length; i++) {
          var b = boxes[i], r = b.getBoundingClientRect();
          if (!r.height) continue;
          var fs = Math.max(9, Math.min(11.5, Math.round(r.height * 0.28 * 10) / 10));
          var leaves = b.querySelectorAll('*');
          for (var k = 0; k < leaves.length; k++) {
            var l = leaves[k];
            if (l.children.length) continue;
            var t = (l.textContent || '').trim();
            if (!/[\u0621-\u064A]/.test(t)) continue;   /* Arabic label only - never an icon glyph */
            /* v4108 (Main 10:42, measured: the Color/Text labels alternated 11px <-> 9px on every touch - the fit pass wrote
               11 and the label-unification pass wrote 9, each with its own "I own it" flag). A label the unification pass owns
               (data-sc-unif, the same marker that already stops the line-height fight below) keeps its one size. Same final size
               the row settles on, one writer, no alternating write. */
            var _scUnifOwned = !!(l.dataset && l.dataset.scUnif === '1');
            if (!_scUnifOwned && Math.abs(parseFloat(getComputedStyle(l).fontSize) - fs) > 0.05) l.style.setProperty('font-size', fs + 'px', 'important');
            /* v4041 (Main 11:57, measured): this line wrote line-height 1.05 (9.45 px at 9 px) with no condition at all, while
               the proportion pass wrote 16 px on the same label and the dock fitter wrote 12.15 px - three values alternating
               on one element, 53 + 48 + 6 writes on a still screen. A label the proportion pass owns (data-fit-n) keeps its
               line box; every other label keeps the value this line always gave it, written once. Same units for the label:
               px, so 1.05 becomes the px it always resolved to. */
            if (!(l.dataset && l.dataset.fitN === '1')) {
              var _lhNow = parseFloat(l.style.getPropertyValue('line-height'));
              if (!isFinite(_lhNow) || Math.abs(_lhNow - parseFloat(getComputedStyle(l).fontSize) * 1.05) > 0.05) l.style.setProperty('line-height', '1.05', 'important');
            }
            if (l.style.getPropertyValue('text-align') !== 'center' || l.style.getPropertyPriority('text-align') !== 'important') l.style.setProperty('text-align', 'center', 'important');
          }
        }
      } catch (err) { }
    }
    [300, 900, 1600, 2600, 4000, 6000].forEach(function (x) { setTimeout(prop, x); });
    window.addEventListener('resize', function () { setTimeout(prop, 300); });
  })();
  function fitDock() {
    var lbs = document.querySelectorAll('#scDock .sc-dk-lb, #scDock .sc-dk-ar');
    for (var i = 0; i < lbs.length; i++) {
      var n = lbs[i];
      if (getComputedStyle(n).display === 'none') continue;
      /* v3420: font-size, line-height and max-width are owned by fitLabels (one writer only); this pass keeps the box clipped */
      n.style.setProperty('white-space', 'normal', 'important');
      n.style.setProperty('overflow', 'hidden', 'important');
    }
    var ics = document.querySelectorAll('#scDock .sc-dk-ic');
    for (var j = 0; j < ics.length; j++) ics[j].style.setProperty('font-size', '14px', 'important');
  }

  /* the WHOLE right column is one continuous run, 1 px apart, top to bottom:
     Color, Size, Text, Select, Pan, Draw, Edit, Measure, DIST, ID POINT, GPS Options */
  var COLX = 320, COLY = 167, colCache = [];
  /* ---- placement, one order at a time -------------------------------------------------
     top row : Home, Data, Area, COGO, Points, Layers, Edit, GPS Options, Field  (39 x 41, 1 px gaps)
     column  : DIST, ID POINT, Color, Size, Text, Select, Pan, Draw, Measure       (40 x 40, 1 px gaps) */
  var TOP = ['Home', 'Data', 'Area', 'COGO', 'Points', 'Layers', 'Edit', 'GPS Opt.', 'Field']; /* v3589 (Main 15:12, owner's 16 Dec order for the narrow buttons): «GPS Options» overflowed its label on every width (27.0 / 27.7 / 22.7 / 9.5 px at 320/360/412/480); it reads «GPS Opt.» now. */
  var COL = ['DIST', 'ID POINT', 'Color', 'Size', 'Text', 'Select', 'Pan', 'Draw', 'Measure'];
  var geo = { top: [], col: [], off: {} };
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function pool() {
    return [].slice.call(document.querySelectorAll('#scDock .sc-dk, #scDock .fab-btn, .fab-btn, #tbSelect, #tbPan'))
      .filter(function (e) { var r = e.getBoundingClientRect(), st = getComputedStyle(e); return st.display !== 'none' && st.visibility !== 'hidden' && r.height > 5; });
  }
  function find(list, name) {
    var ids = { Color: 'scBtnColor', Size: 'scBtnSize', Text: 'scBtnText', Select: 'tbSelect', Pan: 'tbPan' };
    if (ids[name]) { var byId = document.getElementById(ids[name]); if (byId) return byId; }
    var i;
    for (i = 0; i < list.length; i++) if (txt(list[i]) === name) return list[i];
    for (i = 0; i < list.length; i++) if (txt(list[i]).indexOf(name) === 0) return list[i];
    for (i = 0; i < list.length; i++) if (txt(list[i]).indexOf(name) >= 0) return list[i];
    return null;
  }
  function key(e) { return e.id || txt(e); }
  function measureGeo() {
    var p = pool();
    geo.top = TOP.map(function (n) { return find(p, n); }).filter(Boolean);
    geo.col = COL.map(function (n) { return find(p, n); }).filter(Boolean);
    geo.off = {};
    geo.top.concat(geo.col).forEach(function (e) {
      var op = e.offsetParent, o = op ? op.getBoundingClientRect() : { left: 0, top: 0 };
      geo.off[key(e)] = { dx: o.left, dy: o.top };
    });
  }
  function place(e, x, y, w, h) {
    var o = geo.off[key(e)]; if (!o) return;
    var st = e.style;
    var L = Math.round(x - o.dx) + 'px', T = Math.round(y - o.dy) + 'px';
    var W = w + 'px', H = h + 'px';
    if (st.getPropertyValue('position') !== 'absolute') st.setProperty('position', 'absolute', 'important');
    if (st.getPropertyValue('left') !== L) st.setProperty('left', L, 'important');
    if (st.getPropertyValue('top') !== T) st.setProperty('top', T, 'important');
    if (st.getPropertyValue('width') !== W) { st.setProperty('width', W, 'important'); st.setProperty('min-width', W, 'important'); st.setProperty('max-width', W, 'important'); }
    if (st.getPropertyValue('height') !== H) { st.setProperty('height', H, 'important'); st.setProperty('min-height', H, 'important'); st.setProperty('max-height', H, 'important'); }
  }
  function placeAll() {
    geo.top.forEach(function (e, i) { place(e, i * 40, 0, 39, 41); });
    geo.col.forEach(function (e, i) { place(e, 320, 167 + i * 41, 40, 40); });
  }
  /* the command line at the bottom keeps its text on one line */
  function cmdOneLine() {
    var cp = document.getElementById('cmdPrompt'); if (!cp) return;
    if (cp.style.getPropertyValue('white-space') !== 'nowrap') {
      cp.style.setProperty('white-space', 'nowrap', 'important');
      cp.style.setProperty('overflow', 'hidden', 'important');
      cp.style.setProperty('text-overflow', 'ellipsis', 'important');
    }
  }
  /* the dock draws Select/Pan twice (data-i 0 and 1 sit on top of Draw/Edit). The duplicate rendering is hidden;
     the command itself stays reachable through #tbSelect / #tbPan, which are the first rendering. */
  function hideDupes() {
    var d = document.querySelectorAll('#scDock .sc-dk[data-i="0"], #scDock .sc-dk[data-i="1"]');
    for (var i = 0; i < d.length; i++) {
      if (d[i].id === 'tbSelect' || d[i].id === 'tbPan') continue;
      if (getComputedStyle(d[i]).display !== 'none') d[i].style.setProperty('display', 'none', 'important');
    }
  }
  /* the two bottom rows float as one unit: whatever moves one moves the other by the same delta, and every child
     travels with its row because the rows are fixed containers and the children stay in their flow. */
  var BOTROWS = [{ id: 'scDwgTabs', bottom: 52 }, { id: 'scCmdBar', bottom: 0 }];
  window.SC_bottomRowsShift = function (dy) {
    dy = Number(dy) || 0;
    window.SC_bottomShift = dy;
    for (var i = 0; i < BOTROWS.length; i++) {
      var r = document.getElementById(BOTROWS[i].id); if (!r) continue;
      var st = r.style;
      if (st.getPropertyValue('position') !== 'fixed') st.setProperty('position', 'fixed', 'important');
      if (st.getPropertyValue('left') !== '0px') st.setProperty('left', '0px', 'important');
      if (st.getPropertyValue('right') !== '0px') st.setProperty('right', '0px', 'important');
      /* dy is a screen delta: negative moves the rows up, so the distance from the bottom edge grows */
      var bv = (BOTROWS[i].bottom - dy) + 'px';
      if (st.getPropertyValue('bottom') !== bv) st.setProperty('bottom', bv, 'important');
    }
  };
  window._scNotesBL = 1; /* ORTHO now lives where the GRID/ZOOM note used to be: the note moves to its own cell */
  /* the drawing label is drawn by #scCmdBar .pr (not by cmdPrompt): one line, shrunk only as far as it must to stay
     inside the row, never below 8 px. */
  function dwgOneLine() {
    var pr = null, all = document.querySelectorAll('#scCmdBar .pr');
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || '');
      if (t.indexOf('NEW DRAWING') >= 0 || t.indexOf('\u0631\u0633\u0645 \u062c\u062f\u064a\u062f') >= 0) { pr = all[i]; }
    }
    if (!pr) return;
    var st = pr.style;
    if (st.getPropertyValue('white-space') !== 'nowrap') st.setProperty('white-space', 'nowrap', 'important');
    if (st.getPropertyValue('line-height') !== '25px') st.setProperty('line-height', '25px', 'important'); /* v3696 (Main): 1.1 (11x1.1 = 12.1 px) was the height the reviewer caught; the row's own fitter now writes the same 25 px the readout is pinned to, so no path can put the line back to 12.1 */
    if (st.getPropertyValue('overflow') !== 'hidden') st.setProperty('overflow', 'hidden', 'important');
    var sib = pr.nextElementSibling;
    var limit = sib ? (sib.getBoundingClientRect().left - pr.getBoundingClientRect().left - 4) : 0;
    if (limit > 20) {
      var f = parseFloat(getComputedStyle(pr).fontSize) || 11;
      while (f > 8 && pr.scrollWidth > limit) { f -= 0.5; st.setProperty('font-size', f + 'px', 'important'); }
    }
  }
  setInterval(function () { try { if (!window.__scFmt3386) { fitDock(); fix(); measureGeo(); } cmdOneLine(); orthoFit(); dwgOneLine(); } catch (e) { } }, 200);
  /* its own timer, so a throw in any other pass can never stop the label from being fitted */
  setInterval(function () { try { dwgOneLine(); } catch (e) { } }, 300);
  /* v3414: the v3386 engine owns button positions; the old per-frame pass only runs where it does not */
  /* v3520 (owner 20 Dec, speed/jitter): this loop asked for a frame every 16 ms for ever, only to keep hiding the ORTHO
     pill - measured 67 of the 68 requestAnimationFrame calls a second on an idle board. The pill is created with
     display:flex by b1.js and nothing ever shows it again (measured: 0 display writes in 10 s), so it is hidden once
     here and the loop stops. If it cannot be hidden yet, the loop keeps looking. */
  (function loop() { var _done = false; try { if (!window.__scFmt3386) fix(); var _op = document.getElementById('scOrthoPill');
      /* ORTHO is not a board button: the same control lives in the Snap panel, so the pill stays hidden */
      if (_op) { if (_op.style.getPropertyValue('display') !== 'none') _op.style.setProperty('display', 'none', 'important'); _done = _op.style.getPropertyValue('display') === 'none'; } } catch (e) { }
    if (!_done) requestAnimationFrame(loop); })();
})();

/* v3381/v3383: adaptive ad space at the very bottom (auto height, min 50, initial reservation from screen width); the search row above it and the drawing-name row above that, 1 px apart. */
(function () {
    var RATIO = 50 / 320; /* standard mobile banner: 320 x 50 */
    function reserve() {
        var ad = document.getElementById('scAdSlot');
        var h = ad ? ad.getBoundingClientRect().height : 0;
        if (!h || !isFinite(h)) h = Math.max(50, Math.round(innerWidth * RATIO));
        return Math.round(h);
    }
    function apply() {
        try {
            var ad = document.getElementById('scAdSlot');
            if (!ad) {
                ad = document.createElement('div');
                ad.id = 'scAdSlot';
                ad.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:auto;min-height:50px;z-index:59;background:#010409;border-top:1px solid #30363d;box-sizing:border-box;';
                var inner = document.createElement('div');
                inner.id = 'scAdSlotAd';
                inner.style.cssText = 'width:100%;min-height:' + Math.max(50, Math.round(innerWidth * RATIO)) + 'px;';
                ad.appendChild(inner);
                document.body.appendChild(ad);
                try { new ResizeObserver(apply).observe(ad); } catch (e) {}
            }
            try { var inn = document.getElementById('scAdSlotAd'); if (inn) inn.style.minHeight = Math.max(50, Math.round(innerWidth * RATIO)) + 'px'; } catch (e) {}
            /* v3408: an EMPTY ad slot must not swallow taps meant for the buttons it covers (the GPS quick button sat under it in
               landscape: 0 of 1225 tap points reached it). Nothing moves and nothing changes size; the slot keeps its taps the
               moment it holds any content, so a real ad stays clickable. */
            try {
                var _adSync = function () {
                    var box = document.getElementById('scAdSlot'), kid = document.getElementById('scAdSlotAd');
                    if (!box || !kid) return;
                    var has = kid.children.length > 0 || String(kid.innerHTML || '').trim() !== '';
                    var pe = has ? 'auto' : 'none';
                    if (box.style.pointerEvents !== pe) box.style.pointerEvents = pe;
                    if (kid.style.pointerEvents !== pe) kid.style.pointerEvents = pe;
                };
                if (!window.__scAdPe) {
                    window.__scAdPe = 1;
                    try { var _box = document.getElementById('scAdSlot'), _kid = document.getElementById('scAdSlotAd');
                        if (_kid) new MutationObserver(_adSync).observe(_kid, { childList: true, subtree: true, characterData: true });
                        if (_box) new MutationObserver(_adSync).observe(_box, { childList: true, subtree: true });
                    } catch (e) {}
                    setInterval(_adSync, 1500);
                }
                _adSync();
            } catch (e) {}
            var h = reserve();
            var cb = document.getElementById('scCmdBar'); if (cb) cb.style.setProperty('bottom', (h + 1) + 'px', 'important');
            var tw = document.getElementById('scDwgTabs');
            /* v3636 (Main 22/12 02:13): 27 px was the tabs row's stand for a 25 px command row. When the row grows to hold a
               wrapped move hint the tabs row rises by the same amount, so the two never overlap. In the fitting state the
               value is 27 exactly as before. */
            var _twH2 = function () { try { var c2 = document.getElementById('scCmdBar'); if (!c2) return 25; var p2 = c2.querySelector('.pr'); if (p2 && p2.style.getPropertyValue('height') === 'auto') return Math.max(25, c2.offsetHeight); } catch (_e) { } return 25; };
            if (tw) {
                tw.style.setProperty('bottom', (h + 2 + _twH2()) + 'px', 'important');
                if (!tw.__adWatch) {
                    tw.__adWatch = new MutationObserver(function () {
                        var want = (reserve() + 2 + _twH2()) + 'px';
                        if (tw.style.getPropertyValue('bottom') !== want) tw.style.setProperty('bottom', want, 'important');
                    });
                    tw.__adWatch.observe(tw, { attributes: true, attributeFilter: ['style'] });
                }
            }
        } catch (e) {}
    }
    window.SC_adLayout = apply;
    (window.__scBootPass || function (f) { f(); })(apply); setTimeout(apply, 600); setTimeout(apply, 1500); setTimeout(apply, 3000); setTimeout(apply, 6000);
    window.addEventListener('resize', function () { setTimeout(apply, 50); });
})();

/* v3382: a light frame on every control so it reads in direct sun. Outline only (inset): no size, position, order or fill colour changes. */
(function () {
    var SEL = '#scTopbar button,#scTopbar .sc-tb,#scDock button,#scDock .sc-dk,#scRight button,#scRight .sc-tb,.fab-container .fab-btn,#top-ribbon button,#scRail button,#scRail .sc-rail-btn,#scCmdBar input,#scCmdBar button,#scDwgTabs > *';
    function paint() {
        try {
            var a = document.querySelectorAll(SEL);
            for (var i = 0; i < a.length; i++) {
                var e = a[i];
                /* v3473: the two inline values are read first and the element is skipped when both already hold, so a
                   control that needs no write is never measured. getBoundingClientRect here was 1867 calls / 26.1 ms
                   at 320: read for every control on every pass and thrown away. Same writes, same ring, fewer layout reads. */
                var o = e.style.getPropertyValue('outline');
                if (o.indexOf('230, 237, 243') >= 0) continue;
                if (e.__scFmtTarget) continue;
                var needO = o !== '2px solid #E6EDF3';
                var needF = e.style.getPropertyValue('outline-offset') !== '-2px';
                if (!needO && !needF) continue;
                /* v3473: no size read. The old guard only skipped the write on a hidden control; writing the same ring to a
                   hidden control changes nothing on screen and it keeps its ring when it is shown, and it removes the
                   forced reflow that each read caused right after the previous write. */
                if (needO) e.style.setProperty('outline', '2px solid #E6EDF3', 'important');
                if (needF) e.style.setProperty('outline-offset', '-2px', 'important');
            }
        } catch (e) {}
    }
    (window.__scBootPass || function (f) { f(); })(paint);
    [300, 900, 1800, 3200, 6000].forEach(function (t) { setTimeout(paint, t); });
    try { new MutationObserver(paint).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();

/* v3383: the search row (scCmdBar) is 27 px tall instead of 52; the text field and Enter are sized to fit inside it. Nothing else moves. */
(function () {
    try {
        var st = document.createElement('style'); st.id = 'scCmd27';
        st.textContent = [
            '#scCmdBar{height:27px!important;min-height:27px!important;padding:0 3px!important;display:flex!important;align-items:center!important;overflow:hidden!important;box-sizing:border-box!important}',
            '#scCmdBar input{height:23px!important;min-height:23px!important;max-height:23px!important;padding:0 6px!important;font-size:12px!important;line-height:23px!important;box-sizing:border-box!important}',
            '#scCmdBar button{height:23px!important;min-height:23px!important;max-height:23px!important;padding:0 8px!important;font-size:11px!important;line-height:21px!important;box-sizing:border-box!important}',
            '#scCmdBar span,#scCmdBar div{font-size:11px!important;line-height:23px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}'
        ].join('');
        (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
})();

/* v3384: the right column starts under Field and reads Draw, Measure, Pan, DIST, ID POINT, Color, Size, Text, Select. Position only: same size, frame and colours. */
(function () {
    var SEL = '#scTopbar button,#scTopbar .sc-tb,#scDock button,#scDock .sc-dk,#scRight button,#scRight .sc-tb,.fab-container .fab-btn,#top-ribbon button,#scRail button,#scRail .sc-rail-btn,#scPropBtns button';
    var ORDER = ['DRAW', 'MEASURE', 'PAN', 'DIST', 'ID POINT', 'COLOR', 'SIZE', 'TEXT', 'SELECT'];
    function label(e) {
        var t = (e.innerText || e.textContent || '').toUpperCase().replace(/[^A-Z ]+/g, ' ');
        return t.replace(/\s+/g, ' ').trim();
    }
    function find(name, list) {
        var i, t;
        for (i = 0; i < list.length; i++) { if (label(list[i]) === name) return list[i]; }
        for (i = 0; i < list.length; i++) { t = label(list[i]); if (t.indexOf(name + ' ') === 0) return list[i]; }
        for (i = 0; i < list.length; i++) { if (label(list[i]).indexOf(name) >= 0) return list[i]; }
        return null;
    }
    function pin(el, x, y, w) {
        var want = { position: 'fixed', left: x + 'px', top: y + 'px', width: w + 'px' };
        function set() {
            try {
                if (el.style.getPropertyValue('top') !== want.top || el.style.getPropertyValue('left') !== want.left || el.style.getPropertyPriority('top') !== 'important') {
                    el.style.setProperty('position', want.position, 'important');
                    el.style.setProperty('left', want.left, 'important');
                    el.style.setProperty('top', want.top, 'important');
                    el.style.setProperty('width', want.width, 'important');
                }
            } catch (e) {}
        }
        el.__pinSet = set; el.__pinWant = want;
        if (!el.__pinWatch) {
            el.__pinWatch = new MutationObserver(function () { try { el.__pinSet(); } catch (e) {} });
            el.__pinWatch.observe(el, { attributes: true, attributeFilter: ['style'] });
        }
        set();
    }
    function place() {
        if (window.__scFmt3386) return; /* v3389: the top area and the column are laid out by the v3389 engine */
        try {
            var all = [].slice.call(document.querySelectorAll(SEL)).filter(function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
            var field = find('FIELD', all);
            if (!field) return;
            var fr = field.getBoundingClientRect();
            if (!fr.width) return;
            var x = Math.round(fr.left), y = Math.round(fr.bottom) + 1;
            ORDER.forEach(function (name) {
                var el = find(name, all);
                if (!el) return;
                var h = Math.round(el.getBoundingClientRect().height) || 40;
                pin(el, x, y, 40);
                y += h + 1;
            });
        } catch (e) {}
    }
    window.SC_columnPlace = place;
    var n = 0, iv = setInterval(function () { place(); if (++n > 85) clearInterval(iv); }, 700);
    [200, 800, 2000, 4000, 7000, 10000].forEach(function (t) { setTimeout(place, t); });
})();


/* v3389 (owner's 14-item order, 11-12 and 12-12): the top area reads Home row, then the Select/Zoom/Undo row completed with Color, Size and Text, then the coordinates row; the right column is flush on the right edge 3 px in, under the coordinates row. Position and size only: no colour, label, command or drawing is touched. */
(function () {
  if (window.__scFmt3386) return; window.__scFmt3386 = 1;
  try { localStorage.setItem('sc_sketch', '0'); } catch (e) {}
  var M = 3, R1H = 41, R2H = 39, R3H = 20, GAP = 1, CW = 40, TOGW = 30;
  var HK = 'sc_fmt_strip', CK = 'sc_fmt_col';
  function txt(e) { return (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function dk(re) { var a = [].slice.call(document.querySelectorAll('#scDock .sc-dk')); for (var i = 0; i < a.length; i++) if (re.test(txt(a[i]))) return a[i]; return null; }
  function fab(re) { var a = [].slice.call(document.querySelectorAll('.fab-container .fab-btn,.fab-btn')); for (var i = 0; i < a.length; i++) if (re.test(txt(a[i]))) return a[i]; return null; }
  function id(i) { var a = document.querySelectorAll('[id="' + i + '"]'); return a.length ? a[a.length - 1] : null; }
  /* hide-fix: a row-2 member is identified by its dock index, never by its label text, so every language hides the same set */
  function q1(sel) { try { return document.querySelector(sel); } catch (e) { return null; } }
  /* v3423: comparing a value with what the browser stored is not a string comparison: '0' reads back as '0px',
     '#E6EDF3' as 'rgb(230, 237, 243)', and a shadow changes its term order. Comparing raw strings made every guard
     below fail on those values, so the same value was written again on every pass - a style mutation with no visible
     effect, which re-ran the format pass through its MutationObserver and kept an idle board busy forever. */
  var __normC = {};
  function _norm(prop, v) {
    var k = prop + '\u0001' + v, n = __normC[k];
    if (n === undefined) { try { var st = document.createElement('div').style; st.setProperty(prop, v, 'important'); n = st.getPropertyValue(prop); } catch (e) { n = v; } __normC[k] = n; }
    return n;
  }
  /* v4130 (Main 22:36, measured on v4127: 3,702 getPropertyValue calls inside one full frame, all from here): the value
     this pass wrote last is remembered per element+property and the DOM is only read when it is not known. The memory is
     FRAME-SCOPED - it is dropped after 100 ms or as soon as anything outside this engine touches the element's style,
     class list or the page layout - so a value written by any other path can never be answered from here. */
  var __sameM = null, __sameT = 0;
  /* v4132: the style pass used to invalidate its own memory on every write it made (setProperty is patched below), so the
     cache never survived a pass and every property re-read the DOM. While the engine's own set() is running, its writes are
     known - the memory is kept. Any write from another module, a resize, a theme change, an added/removed element still
     clears it exactly as before. */
  /* v4150 (measured: this cache never worked. The eight callers below - setProperty, removeProperty, classList.add/remove/
     toggle, resize, the mutation observer and _same itself - all spelled the name __sameClear, while the function is
     _sameClear. So inside _same the TTL branch threw ReferenceError on EVERY call (__sameT was never updated), and the
     function's own catch fell through to a live el.style.getPropertyValue(k) - 2,945 calls in one render window, 5,169 in
     two, over 57 distinct elements, 0 hits. The cache stored nothing; every call paid a thrown+caught exception.
     This removes the dead cache instead of reviving it: the body is now exactly what every call already executed through
     the catch path, so every value written is identical to the live build - only the exception is gone. Reviving the cache
     was measured too and rejected: it needs setAttribute('style') / className / direct property writes to invalidate it,
     and a same-task write through those paths returned a stale value in this harness. */
  function _sameClear() { if (window.__scSameSelf) return; __sameT = (window.performance && performance.now) ? performance.now() : Date.now(); }
  function _sameTouch(el) { }
  try {
    var _now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
    var _sp = CSSStyleDeclaration.prototype.setProperty, _rp = CSSStyleDeclaration.prototype.removeProperty;
    CSSStyleDeclaration.prototype.setProperty = function () { try { _sameClear(); } catch (e) { } return _sp.apply(this, arguments); };
    CSSStyleDeclaration.prototype.removeProperty = function () { try { _sameClear(); } catch (e) { } return _rp.apply(this, arguments); };
    var _cl = DOMTokenList.prototype.add, _cr = DOMTokenList.prototype.remove, _ct = DOMTokenList.prototype.toggle;
    DOMTokenList.prototype.add = function () { try { _sameClear(); } catch (e) { } return _cl.apply(this, arguments); };
    DOMTokenList.prototype.remove = function () { try { _sameClear(); } catch (e) { } return _cr.apply(this, arguments); };
    DOMTokenList.prototype.toggle = function () { try { _sameClear(); } catch (e) { } return _ct.apply(this, arguments); };
    window.addEventListener('resize', function () { try { _sameClear(); } catch (e) { } }, true);
    try { new MutationObserver(function () { try { _sameClear(); } catch (e) { } }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) { }
  } catch (e) { }
  function _same(el, k, v) {
    try {
      var cur = el.style.getPropertyValue(k);
      if (cur === '') return false;
      return (cur === v || cur === _norm(k, v));
    } catch (e) { var _c = el.style.getPropertyValue(k); return _c === '' ? false : (_c === v || _c === _norm(k, v)); }
  }
  function set(el, o) {
    if (!el) return;
    /* v4143 (measured: the style pass allocated 18-19 MB during the import and is part of its GC; a first attempt that
       skipped the whole pass during an import moved one label in the floating button bar by 1.1 px, because that bar is
       laid out from the state the pass leaves behind). Only the floating button bar keeps being styled while an import
       runs - every element inside .fab-container - and everything else waits for the one full pass that runs when the
       board is built, before it is announced ready. */
    /* v4147 (measured: the style pass costs 226-291 ms of the pan gesture and 160-188 ms of the pinch - and nothing in the
       interface changes while a finger is dragging the board). During a gesture the pass is skipped and one FULL pass runs
       when the gesture settles, before the settled frame is drawn. */
    if (window.__scGesture && !window.__scPassForce) return;
    if (window.SC_importBusy && !window.__scPassForce) {
      var _fc = false;
      try { _fc = !!(el.closest && el.closest('.fab-container')); } catch (_e) { _fc = false; }
      if (!_fc) return;
    }
    var _prevSelf = window.__scSameSelf; window.__scSameSelf = 1;
    try {
    for (var k in o) {
      var v = o[k];
      /* v4041 (Main 11:36, measured): v3975Fit claims a label it owns with data-fit-n and writes its own margin-top
         (2 px) after this pass writes 8 px, so the two alternated on every tick - 40 writes each in 10 s on a still
         screen and a 6 px jump (the 3.8 / 3.2 px shake). The label the fitter owns keeps the fitter's gap; every other
         label, and every other property here, is written exactly as before. The value on screen is the one that was
         there before this change: the fitter's. */
      if (k === 'margin-top' && el.dataset && el.dataset.fitN === '1') continue;
      /* v4041: while the quick row is collapsed the ribbon's box belongs to the collapse routine (0 px, with the stylesheet's
         own !important rule behind it). This pass wrote the bar's full height back on the same tick, so the two alternated
         105 px <-> 0 and the bar repainted twice a frame. The collapsed bar keeps the collapse's value. */
      if ((k === 'height' || k === 'min-height' || k === 'max-height') && el.classList && el.classList.contains('top-ribbon')
          && document.documentElement.classList.contains('sc-qt-off')) continue;
      if (!_same(el, k, v) || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, v, 'important');
    }
    } finally { window.__scSameSelf = _prevSelf; }
  }
  function pin(el, x, y, w, h) {
    if (!el) return;
    /* the bar is re-rendered: an older copy of the same button can still be in the page. Pin every copy to the same place. */
    if (el.id) { var dups = document.querySelectorAll('[id="' + el.id + '"]'); if (dups.length > 1) { for (var di = 0; di < dups.length; di++) { if (dups[di] !== el) pin(dups[di], x, y, w, h); } } }
    try { if (el.__pinWatch) { el.__pinWatch.disconnect(); el.__pinWatch = { disconnect: function () {} }; } } catch (e) {}
    /* the shorthand too, and min/max: another engine writes inset and max-width on the same button */
    var L = Math.round(x) + 'px', T = Math.round(y) + 'px', WW = Math.round(w) + 'px', HH = Math.round(h) + 'px';
    /* the ring is added once: every copy of it is dropped from the existing list, so the shadow never grows */
    /* owner's order (14 Dec, 08:44): the ring on the nine ribbon buttons is too white on the dark board - #E6EDF3 becomes
       #C9D1D9 on those buttons only. Every other pinned control keeps #E6EDF3. No size, position, text or global variable. */
    /* v4167 (owner's order: "لون الاطار ... خلفية الأيقونة غامقة", all icons except Home): the ring was a light grey
       (#C9D1D9 / #E6EDF3) on a dark board. Every pinned control except the Home tile now takes a dark ring (#3D444D) and a
       dark inner fill (#0B0F14), so the icon sits on its own dark plate instead of a bright frame. Home keeps exactly the
       colours it had. No size, position, label or order changes. */
    /* v4167 (owner's order: frame colour + dark icon background, icons only): scoped to the ICON buttons - the row-2 tiles,
       the floating column and the right column. The dock tabs (Home, البيانات, طبقات, الموقع, ميداني ...) are tabs, not icons:
       they keep exactly the ring and the fill they had. Home is a dock tab and is unchanged with them. */
    var _isDockTab = !!(el.classList && el.classList.contains('sc-dk'));
    var _ringC = _isDockTab ? '#C9D1D9' : '#3D444D';
    if (!_isDockTab) {
        try {
            /* some icon buttons carried dark ink on a light plate (the colour / size / text buttons). On the dark plate that ink
               would disappear, so any ink that is darker than mid-grey is lifted to the app's light ink. Light ink is left as it
               is, and a colour that carries a state (the selected button) is not touched because it is already light. */
            const _cs = getComputedStyle(el);
            const _m = String(_cs.color || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            const _lum = _m ? (0.2126 * (+_m[1]) + 0.7152 * (+_m[2]) + 0.0722 * (+_m[3])) / 255 : 1;
            if (_lum < 0.5 && el.style.getPropertyValue('color') !== '#E6EDF3') el.style.setProperty('color', '#E6EDF3', 'important');
            if (el.style.getPropertyValue('background') !== '#0B0F14') el.style.setProperty('background', '#0B0F14', 'important');
        } catch (e) { }
    }
    var _layers = (el.style.getPropertyValue('box-shadow') || '').split(/,(?![^(]*\))/).map(function (x) { return x.trim(); }).filter(function (x) { return x && x !== 'none' && !(/inset/.test(x) && /(230,\s*237,\s*243|201,\s*209,\s*217)/.test(x)); });
    var _shadow = 'inset 0 0 0 2px ' + _ringC + (_layers.length ? ', ' + _layers.join(', ') : '');
    if (!_same(el, 'box-shadow', _shadow) || el.style.getPropertyPriority('box-shadow') !== 'important') el.style.setProperty('box-shadow', _shadow, 'important');
    if (el.style.getPropertyValue('outline') !== 'none') el.style.setProperty('outline', 'none', 'important');
    if (el.style.getPropertyValue('border-radius') !== '8px') el.style.setProperty('border-radius', '8px', 'important');
    /* the plate is darker than the old one, so the ink is raised one step on those buttons only: the label and the icon glyph
       are lifted, the frame colour is not touched, and no colour that carries a state (selected / hot) is overwritten. */
    if (!_isDockTab) {
        try {
            if (!window.__scInkCss) {
                const st = document.createElement('style'); st.id = 'scInkCss';
                st.textContent = '#scTopbar .sc-tb .sc-tb-ic,#scTopbar .sc-tb .sc-tb-lb,#scRight .sc-tb .sc-tb-ic,#scRight .sc-tb .sc-tb-lb,' +
                    '.fab-container .fab-btn .ic,.fab-container .fab-btn svg,.fab-container .fab-btn .lb{filter:brightness(1.45) contrast(1.08) !important}';
                document.head.appendChild(st); window.__scInkCss = st;
            }
        } catch (e) { }
    }
    set(el, { inset: T + ' auto auto ' + L, position: 'fixed', left: L, top: T, right: 'auto', bottom: 'auto',
      width: WW, 'min-width': WW, 'max-width': WW, height: HH, 'min-height': HH, 'max-height': HH, margin: '0' });
    /* v3423: z-index is a default here, not an owner. Writing 90 on every pass made the row-2 and column buttons
       (91, set by the layout) flip 90/91 twice per pass. Only an element that has none gets the default. */
    if (!el.style.getPropertyValue('z-index')) el.style.setProperty('z-index', '90', 'important');
    el.__scFmtTarget = { w: Math.round(w), h: Math.round(h) };
  }
  function spread(list, y, h, ic, cw) {
    var n = list.length; if (!n) return;
    /* 3 px edges, equal buttons, and the width left over shared equally between the gaps */
    var w = Math.min(cw || 40, Math.floor((innerWidth - 2 * M - (n - 1) * GAP) / n));
    if (h === undefined) h = w;
    var g = n > 1 ? (innerWidth - 2 * M - n * w) / (n - 1) : 0;
    if (g < GAP) g = GAP;
    for (var i = 0; i < n; i++) { pin(list[i], M + i * (w + g), y, w, h); scale(list[i], h, 40, ic); }
  }
  /* every label and icon inside a button scales with the button, so nothing is ever clipped or spills out */
  /* the width the label really renders at: the canvas font carries the label's own weight, style, family and letter spacing */
  /* v3430: the width of a label is a lookup, never a measurement at run time. SC_FITT holds the exact width of every
     label the app shows, measured once at build time at 100 px in the label font (per weight). SC_FITW holds a per-
     character advance table for any text that is not in SC_FITT. Same label and same box give the same size on every
     engine (Chrome, Android WebView, anything): no canvas, no text metrics read at run time, no fitting loop that can
     oscillate between two sizes. */
  var SC_FITT = {"400":{"v3429":[19.072,27.246,35.42],"\u0641\u062a\u062d":[9.977,14.253,18.529],"\u0627\u0633\u062a\u064a\u0631\u0627\u062f":[20.959,29.941,38.924],"\u062a\u0635\u062f\u064a\u0631":[17.503,25.005,32.506],"\u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a":[21.106,30.151,39.197],"\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[27.385,39.121,50.857],"\u0645\u0633\u0627\u0639\u062f\u0629":[23.646,33.779,43.913],"\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[24.196,34.565,44.935],"\u0627\u0644\u0643\u0644":[13.245,18.921,24.597],"0.000m":[23.348,33.354,43.361],"\u0645\u0644\u0641\u0645\u0644\u0641":[23.218,33.169,43.12],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[49.092,70.132,91.171],"\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[46.324,66.177,86.03],"Z35N":[17.117,24.453,31.789],"\u2b1a\nSelect":[28.014,40.02,52.025],"\u2b1a":[6.614,9.448,12.283],"Select":[19.455,27.793,36.131],"Pan":[12.455,17.793,23.131],"Undo":[16.734,23.906,31.078],"Redo":[16.734,23.906,31.078],"Zoom All":[27.617,39.453,51.289],"Redraw":[24.121,34.458,44.795],"\u2316":[5.25,7.5,9.75],"GPS: OFF":[32.669,46.67,60.671],"ID POINT":[30.334,43.335,56.335],"DIST":[15.945,22.778,29.612],"\u062a\u062d\u0631\u064a\u0643: \u0627\u0633\u062d\u0628 \u0644\u062a\u062d\u0631\u064a\u0643 \u0627\u0644\u0639\u0631\u0636. \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0639\u0646\u0635\u0631 \u0644\u062a\u062d\u062f\u064a\u062f\u0647.":[165.269,236.099,306.928],"\u0625\u0646\u0647\u0627\u0621":[12.544,17.92,23.296],"\u0625\u0644\u063a\u0627\u0621":[12.879,18.398,23.918],"\u2715":[5.865,8.379,10.893],"\u0645\u0633\u0627\u0641\u0629+Az":[31.483,44.976,58.468],"\u0394 E/N":[18.29,26.128,33.966],"E , N":[15.559,22.227,28.895],"\u2713":[5.865,8.379,10.893],"Dist+Az / E,N":[41.815,59.736,77.657],"\ud83d\udcc2":[5.25,7.5,9.75],"\u2b07":[5.865,8.379,10.893],"\u2b06":[5.865,8.379,10.893],"\ud83d\udcbe":[5.25,7.5,9.75],"\u2699":[6.275,8.965,11.654],"\u27f3":[5.865,8.379,10.893],"\ud83d\udcf1":[5.25,7.5,9.75],"\u23fb":[6.258,8.94,11.622],"\ud83d\uddc2":[7.714,11.02,14.326],"\ud83c\udff7":[7.798,11.14,14.482],"\ud83e\uddf2Snap":[21.598,30.854,40.111],"\ud83e\uddf2":[5.25,7.5,9.75],"\ud83d\uddc2\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[31.91,45.585,59.261],"\ud83d\udd0d\u0639\u0631\u0636 \u0627\u0644\u0643\u0644":[38.439,54.913,71.387],"\ud83d\udd0d":[6.748,9.64,12.532],"0.0\u0627\u0644\u062f\u0642\u0629":[24.582,35.117,45.652],"0.0":[9.731,13.901,18.072],"\u25c0":[5.383,7.69,9.998],"\u25bc":[6.928,9.897,12.867],"ORTHO\u0639\u0645\u0648\u062f\u064a":[45.585,65.122,84.659],"ORTHO":[25.149,35.928,46.706],"Draw":[16.334,23.335,30.335],"Edit":[12.062,17.231,22.401],"Measure":[27.234,38.906,50.578],"\u0627\u0644\u0645\u0633\u0627\u062d\u0629":[24.582,35.117,45.652],"COGO":[21.39,30.557,39.724],"Field":[15.172,21.675,28.177],"GPS":[14.783,21.118,27.454],"\u00ab":[3.893,5.562,7.23],"\u00bb":[3.893,5.562,7.23],"\ud83c\udfe0\nHome":[28.597,40.853,53.109],"\ud83c\udfe0":[7.98,11.4,14.82],"Home":[18.672,26.675,34.677],"\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[24.11,34.443,44.776],"Points":[19.455,27.793,36.131],"Snap":[16.348,23.354,30.361],"GPS Options":[40.852,58.359,75.867],"Data":[14.786,21.123,27.46],"Layers":[21.01,30.015,39.019],"Area":[14.786,21.123,27.46],"\u21ba UNDO":[28.42,40.601,52.781],"REDO \u21bb":[28.034,40.049,52.063],"Node / \u0639\u0642\u062f\u0629":[37.628,53.755,69.881],"\u2714":[5.865,8.379,10.893],"Endpoint / \u0646\u0647\u0627\u064a\u0629":[46.478,66.396,86.315],"Midpoint / \u0645\u0646\u062a\u0635\u0641":[53.583,76.548,99.512],"Center / \u0645\u0631\u0643\u0632":[41.651,59.502,77.353],"Intersection / \u062a\u0642\u0627\u0637\u0639":[58.939,84.199,109.459],"Quadrant / \u0631\u0628\u0639":[44.075,62.964,81.853],"Perpendicular / \u0639\u0645\u0648\u062f\u064a":[69.463,99.233,129.003],"Tangent / \u0645\u0645\u0627\u0633":[49.219,70.313,91.406],"Nearest / \u0623\u0642\u0631\u0628":[46.088,65.84,85.592],"\u0645\u0646 \u063a\u064a\u0631 \u0627\u0633\u0645":[35.072,50.103,65.133],"Enter":[16.731,23.901,31.072],"Color":[16.728,23.896,31.065],"A\na\nSize":[26.069,37.241,48.414],"Size":[13.617,19.453,25.289],"Text":[12.838,18.34,23.842],"\ud83c\udfe0Home\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[50.763,72.518,94.274],"Survey":[21.786,31.123,40.46],"\u062a\u062d\u062f\u064a\u062b\n\u062a\u062d\u062f\u064a\u062b":[39.871,56.958,74.045],"\u062a\u062d\u062f\u064a\u062b":[18.963,27.09,35.217],"\u0645\u0644\u0641\n\u0645\u0644\u0641":[28.571,40.815,53.06],"\u0645\u0644\u0641":[13.313,19.019,24.724],"\u25a6":[6.614,9.448,12.283],"Recent":[22.179,31.685,41.19],"Favorites":[28.786,41.123,53.46],"All":[7.779,11.113,14.447],"AR":[9.724,13.892,18.059],"\uff0b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629":[42.01,60.015,78.019],"Open File":[30.348,43.354,56.361],"New Folder":[35.79,51.128,66.466],"\uff0b":[7,10,13],"\u0627\u0644\u0645\u0644\u0641\u0627\u062a":[22.706,32.437,42.167],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[26.718,38.169,49.62],"Point (Pick / E,N,Z)":[59.51,85.015,110.519],"Line (2-Pts / Snap)":[58.362,83.374,108.386],"Polyline":[24.514,35.02,45.525],"Rectangle (2-Pts)":[54.465,77.808,101.15],"Rotated Rect (3-Pts)":[63.8,91.143,118.485],"Circle (Center+R)":[54.65,78.071,101.493],"Circle (2-Pts Dia)":[53.283,76.118,98.954],"Arc (3-Pts)":[33.445,47.778,62.112],"Offset (Parallel)":[48.498,69.282,90.067],"Leader Note":[38.527,55.039,71.551],"Text\u203a":[15.169,21.67,28.171],"\u203a":[2.331,3.33,4.329],"\u2715Close":[23.762,33.945,44.129],"Close":[17.896,25.566,33.236],"\ud83d\udd22Precision (decimals)":[68.267,97.524,126.782],"\ud83d\udd22":[5.25,7.5,9.75],"Precision (decimals)":[63.017,90.024,117.032],"Move Item":[32.676,46.68,60.684],"Copy":[16.341,23.345,30.348],"Rotate":[20.624,29.463,38.302],"Mirror":[18.272,26.104,33.935],"Scale":[17.51,25.015,32.519],"Modify Point (E,N,Z)":[63.014,90.02,117.025],"Delete Item / ID Tag":[61.858,88.369,114.88],"\u26d3Join":[17.818,25.455,33.091],"\u26d3":[4.977,7.11,9.243],"Join":[12.841,18.345,23.848],"Trim Line":[28.913,41.304,53.695],"Extend Line":[36.972,52.817,68.663],"2D Dist & Azimuth":[56.793,81.133,105.473],"3D Slope Dist & %":[57.579,82.256,106.933],"Chainage (Cumul)":[56.803,81.147,105.492],"Angle (3-Pts DMS)":[58.348,83.354,108.361],"Perp Dist to Line":[51.748,73.926,96.104],"Import Points":[41.238,58.911,76.584],"Export Points":[41.631,59.473,77.314],"Point Table":[34.634,49.478,64.321],"Paste":[17.9,25.571,33.243],"Check Duplicates":[54.469,77.813,101.156],"\u25cfPoint Size (PDSIZE)":[67.635,96.621,125.607],"\u25cf":[4.228,6.04,7.852],"Point Size (PDSIZE)":[63.407,90.581,117.755],"Save Points":[37.355,53.364,69.374],"Ortho (F8)\u2716":[38.148,54.497,70.846],"Ortho (F8)":[32.283,46.118,59.954],"\u2716":[5.865,8.379,10.893],"LWT line weights\u2716":[58.642,83.774,108.907],"LWT line weights":[52.777,75.396,98.014],"Auto-Snap\u2716":[38.944,55.635,72.325],"Auto-Snap":[33.079,47.256,61.433],"Node\u2714":[22.6,32.285,41.971],"Node":[16.734,23.906,31.078],"Endpoint\u2714":[33.5,47.856,62.213],"Endpoint":[27.634,39.478,51.321],"Midpoint\u2714":[32.324,46.177,60.03],"Midpoint":[26.458,37.798,49.137],"Center\u2714":[26.875,38.394,49.912],"Center":[21.01,30.015,39.019],"Intersection\u2714":[42.051,60.073,78.095],"Intersection":[36.186,51.694,67.203],"Quadrant\u2714":[35.051,50.073,65.095],"Quadrant":[29.186,41.694,54.203],"Perpendicular\u2714":[49.058,70.083,91.108],"Perpendicular":[43.193,61.704,80.215],"Tangent\u2714":[30.775,43.965,57.154],"Tangent":[24.91,35.586,46.262],"Nearest\u2716":[30.375,43.394,56.412],"Nearest":[24.51,35.015,45.519],"Stakeout (Az & Dist)":[63.021,90.029,117.038],"Stakeout (Angle & Dist)":[72.755,103.936,135.116],"Stakeout (Delta dE,dN)":[71.979,102.827,133.675],"Stakeout (Offset 2-Pts)":[71.066,101.523,131.98],"Stakeout (Line Sta/Off)":[71.077,101.538,132],"Offset by Interval (Sta)":[69.897,99.854,129.81],"Offset by Target Area":[66.015,94.307,122.599],"Perp Drop Pt on Line":[65.372,93.389,121.405],"Station & Offset Query":[69.904,99.863,129.822],"Divide Line (Equal)":[59.141,84.487,109.833],"Line-Line Intersect":[57.589,82.271,106.952],"2-Point Resection":[55.251,78.931,102.61],"Z-Interpolate":[39.686,56.694,73.703],"\ud83d\uddfa\ufe0fZone: UTM 35N":[59.39,84.843,110.296],"\ud83d\uddfa\ufe0f":[9.597,13.71,17.823],"Zone: UTM 35N":[49.793,71.133,92.473],"GPS On-Off\u2716":[43.47,62.1,80.729],"GPS On-Off":[37.604,53.721,69.837],"Save GPS Point":[50.583,72.261,93.939],"\ud83d\udd22Readings: 1":[42.608,60.869,79.13],"Readings: 1":[37.358,53.369,69.38],"Go to my location":[54.469,77.813,101.156],"GPS Test":[29.565,42.236,54.907],"\ud83c\udf9a\ufe0fMin accuracy: OFF":[63.188,90.268,117.348],"\ud83c\udf9a\ufe0f":[4.067,5.81,7.553],"Min accuracy: OFF":[59.121,84.458,109.795],"\u23f1\ufe0fAuto-record: OFF":[61.563,87.948,114.332],"\u23f1\ufe0f":[7.105,10.15,13.195],"Auto-record: OFF":[54.458,77.798,101.137],"Traverse":[27.357,39.082,50.807],"Leveling":[26.076,37.251,48.426],"Coord Converter":[51.745,73.921,96.097],"New":[14.003,20.005,26.006],"Open":[17.124,24.463,31.802],"Drawings":[29.176,41.68,54.184],"Save":[15.955,22.793,29.631],"Save As":[26.069,37.241,48.414],"Rename Project":[50.189,71.699,93.209],"Export Board PDF":[56.8,81.143,105.485],"Board Info":[32.3,46.143,59.985],"Layers & Selection":[58.365,83.379,108.393],"Labels\u2714":[26.493,37.847,49.201],"Labels":[20.627,29.468,38.308],"Label Fields":[37.745,53.921,70.097],"Pick Points":[34.624,49.463,64.302],"Boundary":[29.965,42.808,55.65],"Multiple Parcels":[49.407,70.581,91.755],"Area of Selected":[51.755,73.936,96.116],"Subtract Areas":[46.3,66.143,85.985],"Area by Coordinates":[63.813,91.162,118.511],"Parcel Table":[38.521,55.029,71.538],"Height / Depth: OFF":[62.634,89.478,116.321],"Grid Volumes":[42.017,60.024,78.032],"End Area Volumes":[57.979,82.827,107.675]},"600":{"v3429":[36.15,34.76,33.369,31.979,30.588,29.198,27.808,26.417,25.027,23.636,22.246,20.856,19.465],"\u0641\u062a\u062d":[18.529,17.816,17.104,16.391,15.678,14.966,14.253,13.54,12.828,12.115,11.402,10.69,9.977],"\u0627\u0633\u062a\u064a\u0631\u0627\u062f":[38.924,37.427,35.93,34.433,32.936,31.438,29.941,28.444,26.947,25.45,23.953,22.456,20.959],"\u062a\u0635\u062f\u064a\u0631":[32.506,31.256,30.006,28.756,27.505,26.255,25.005,23.755,22.504,21.254,20.004,18.754,17.503],"\u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a":[39.197,37.689,36.182,34.674,33.167,31.659,30.151,28.644,27.136,25.629,24.121,22.614,21.106],"\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[50.857,48.901,46.945,44.989,43.033,41.077,39.121,37.165,35.209,33.253,31.297,29.341,27.385],"\u0645\u0633\u0627\u0639\u062f\u0629":[43.913,42.224,40.535,38.846,37.157,35.468,33.779,32.09,30.401,28.712,27.023,25.334,23.646],"\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[44.935,43.207,41.479,39.75,38.022,36.294,34.565,32.837,31.109,29.381,27.652,25.924,24.196],"\u0627\u0644\u0643\u0644":[24.597,23.651,22.705,21.759,20.813,19.867,18.921,17.975,17.029,16.083,15.137,14.191,13.245],"0.000m":[44.091,42.395,40.699,39.003,37.308,35.612,33.916,32.22,30.524,28.829,27.133,25.437,23.741],"\u0645\u0644\u0641\u0645\u0644\u0641":[43.12,41.461,39.803,38.144,36.486,34.827,33.169,31.51,29.852,28.194,26.535,24.877,23.218],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[91.171,87.665,84.158,80.652,77.145,73.638,70.132,66.625,63.119,59.612,56.105,52.599,49.092],"\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[86.03,82.721,79.412,76.103,72.794,69.486,66.177,62.868,59.559,56.25,52.941,49.633,46.324],"Z35N":[31.789,30.566,29.344,28.121,26.898,25.676,24.453,23.23,22.008,20.785,19.563,18.34,17.117],"\u2b1a\nSelect":[54.196,52.112,50.027,47.943,45.858,43.774,41.689,39.605,37.521,35.436,33.352,31.267,29.183],"\u2b1a":[12.283,11.81,11.338,10.865,10.393,9.921,9.448,8.976,8.503,8.031,7.559,7.086,6.614],"Select":[38.302,36.829,35.355,33.882,32.409,30.936,29.463,27.99,26.517,25.043,23.57,22.097,20.624],"Pan":[23.842,22.925,22.008,21.091,20.174,19.257,18.34,17.423,16.506,15.589,14.672,13.755,12.838],"Undo":[33.211,31.934,30.656,29.379,28.102,26.824,25.547,24.27,22.992,21.715,20.438,19.16,17.883],"Redo":[32.5,31.25,30,28.75,27.5,26.25,25,23.75,22.5,21.25,20,18.75,17.5],"Zoom All":[55.605,53.467,51.328,49.189,47.051,44.912,42.773,40.635,38.496,36.357,34.219,32.08,29.941],"Redraw":[46.96,45.154,43.348,41.542,39.735,37.929,36.123,34.317,32.511,30.705,28.898,27.092,25.286],"\u2316":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"GPS: OFF":[61.388,59.027,56.666,54.305,51.944,49.583,47.222,44.861,42.5,40.138,37.777,35.416,33.055],"ID POINT":[56.335,54.169,52.002,49.835,47.668,45.502,43.335,41.168,39.001,36.835,34.668,32.501,30.334],"DIST":[29.612,28.473,27.334,26.195,25.056,23.917,22.778,21.639,20.5,19.362,18.223,17.084,15.945],"\u062a\u062d\u0631\u064a\u0643: \u0627\u0633\u062d\u0628 \u0644\u062a\u062d\u0631\u064a\u0643 \u0627\u0644\u0639\u0631\u0636. \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0639\u0646\u0635\u0631 \u0644\u062a\u062d\u062f\u064a\u062f\u0647.":[307.646,295.813,283.98,272.148,260.315,248.483,236.65,224.818,212.985,201.153,189.32,177.488,165.655],"\u0625\u0646\u0647\u0627\u0621":[23.296,22.4,21.504,20.608,19.712,18.816,17.92,17.024,16.128,15.232,14.336,13.44,12.544],"\u0625\u0644\u063a\u0627\u0621":[23.918,22.998,22.078,21.158,20.238,19.318,18.398,17.479,16.559,15.639,14.719,13.799,12.879],"\u2715":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\u0645\u0633\u0627\u0641\u0629+Az":[59.186,56.909,54.633,52.356,50.08,47.804,45.527,43.251,40.975,38.698,36.422,34.146,31.869],"\u0394 E/N":[34.626,33.295,31.963,30.631,29.299,27.968,26.636,25.304,23.972,22.64,21.309,19.977,18.645],"E , N":[28.895,27.783,26.672,25.561,24.449,23.338,22.227,21.115,20.004,18.893,17.781,16.67,15.559],"\u2713":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"Dist+Az / E,N":[80.545,77.448,74.35,71.252,68.154,65.056,61.958,58.86,55.762,52.664,49.566,46.469,43.371],"\ud83d\udcc2":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\u2b07":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\u2b06":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\ud83d\udcbe":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\u2699":[11.654,11.206,10.758,10.31,9.861,9.413,8.965,8.517,8.068,7.62,7.172,6.724,6.275],"\u27f3":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\ud83d\udcf1":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\u23fb":[11.622,11.175,10.728,10.281,9.834,9.387,8.94,8.493,8.046,7.599,7.152,6.705,6.258],"\ud83d\uddc2":[14.326,13.775,13.224,12.673,12.122,11.571,11.02,10.469,9.918,9.367,8.816,8.265,7.714],"\ud83c\udff7":[14.482,13.925,13.368,12.811,12.254,11.697,11.14,10.583,10.026,9.469,8.912,8.355,7.798],"\ud83e\uddf2Snap":[41.533,39.935,38.338,36.74,35.143,33.546,31.948,30.351,28.753,27.156,25.559,23.961,22.364],"\ud83e\uddf2":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\ud83d\uddc2\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[59.261,56.982,54.703,52.423,50.144,47.865,45.585,43.306,41.027,38.748,36.468,34.189,31.91],"\ud83d\udd0d\u0639\u0631\u0636 \u0627\u0644\u0643\u0644":[71.387,68.642,65.896,63.15,60.405,57.659,54.913,52.168,49.422,46.677,43.931,41.185,38.439],"\ud83d\udd0d":[12.532,12.05,11.568,11.086,10.604,10.122,9.64,9.158,8.676,8.194,7.712,7.23,6.748],"0.0\u0627\u0644\u062f\u0642\u0629":[45.652,43.896,42.141,40.385,38.629,36.873,35.117,33.361,31.605,29.85,28.094,26.338,24.582],"0.0":[18.072,17.377,16.682,15.987,15.292,14.596,13.901,13.206,12.511,11.816,11.121,10.426,9.731],"\u25c0":[9.998,9.613,9.229,8.844,8.459,8.075,7.69,7.306,6.921,6.537,6.152,5.768,5.383],"\u25bc":[12.867,12.372,11.877,11.382,10.887,10.392,9.897,9.403,8.908,8.413,7.918,7.423,6.928],"ORTHO\u0639\u0645\u0648\u062f\u064a":[84.894,81.628,78.363,75.098,71.833,68.568,65.303,62.038,58.772,55.507,52.242,48.977,45.712],"ORTHO":[46.941,45.135,43.33,41.525,39.719,37.914,36.108,34.303,32.498,30.692,28.887,27.081,25.276],"Draw":[31.789,30.566,29.344,28.121,26.898,25.676,24.453,23.23,22.008,20.785,19.563,18.34,17.117],"Edit":[24.553,23.608,22.664,21.72,20.775,19.831,18.887,17.942,16.998,16.054,15.109,14.165,13.221],"Measure":[52.749,50.72,48.691,46.663,44.634,42.605,40.576,38.547,36.519,34.49,32.461,30.432,28.403],"\u0627\u0644\u0645\u0633\u0627\u062d\u0629":[45.652,43.896,42.141,40.385,38.629,36.873,35.117,33.361,31.605,29.85,28.094,26.338,24.582],"COGO":[39.724,38.196,36.668,35.14,33.612,32.084,30.557,29.029,27.501,25.973,24.445,22.917,21.39],"Field":[30.335,29.169,28.002,26.835,25.668,24.502,23.335,22.168,21.001,19.835,18.668,17.501,16.334],"GPS":[27.454,26.398,25.342,24.286,23.23,22.174,21.118,20.062,19.006,17.95,16.895,15.839,14.783],"\u00ab":[7.23,6.952,6.674,6.396,6.118,5.84,5.562,5.283,5.005,4.727,4.449,4.171,3.893],"\u00bb":[7.23,6.952,6.674,6.396,6.118,5.84,5.562,5.283,5.005,4.727,4.449,4.171,3.893],"\ud83c\udfe0\nHome":[54.55,52.452,50.354,48.256,46.158,44.06,41.962,39.863,37.765,35.667,33.569,31.471,29.373],"\ud83c\udfe0":[14.82,14.25,13.68,13.11,12.54,11.97,11.4,10.83,10.26,9.69,9.12,8.55,7.98],"Home":[36.118,34.729,33.34,31.951,30.562,29.172,27.783,26.394,25.005,23.616,22.227,20.837,19.448],"\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[44.776,43.054,41.332,39.61,37.888,36.166,34.443,32.721,30.999,29.277,27.555,25.833,24.11],"Points":[39.724,38.196,36.668,35.14,33.612,32.084,30.557,29.029,27.501,25.973,24.445,22.917,21.39],"Snap":[31.783,30.56,29.338,28.115,26.893,25.671,24.448,23.226,22.003,20.781,19.559,18.336,17.114],"GPS Options":[80.171,77.087,74.004,70.92,67.837,64.753,61.67,58.586,55.503,52.419,49.336,46.252,43.169],"Data":[28.177,27.094,26.01,24.926,23.842,22.759,21.675,20.591,19.507,18.424,17.34,16.256,15.172],"Layers":[41.92,40.308,38.695,37.083,35.471,33.858,32.246,30.634,29.021,27.409,25.797,24.185,22.572],"Area":[28.907,27.795,26.684,25.572,24.46,23.348,22.236,21.125,20.013,18.901,17.789,16.677,15.565],"\u21ba UNDO":[52.781,50.751,48.721,46.691,44.661,42.631,40.601,38.571,36.541,34.51,32.48,30.45,28.42],"REDO \u21bb":[52.063,50.061,48.059,46.056,44.054,42.051,40.049,38.046,36.044,34.042,32.039,30.037,28.034],"Node / \u0639\u0642\u062f\u0629":[71.303,68.561,65.818,63.076,60.333,57.591,54.849,52.106,49.364,46.621,43.879,41.136,38.394],"\u2714":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"Endpoint / \u0646\u0647\u0627\u064a\u0629":[91.311,87.799,84.287,80.775,77.263,73.751,70.239,66.727,63.215,59.703,56.191,52.679,49.167],"Midpoint / \u0645\u0646\u062a\u0635\u0641":[104.521,100.5,96.48,92.46,88.44,84.42,80.4,76.38,72.36,68.34,64.32,60.3,56.28],"Center / \u0645\u0631\u0643\u0632":[79.511,76.453,73.395,70.336,67.278,64.22,61.162,58.104,55.046,51.988,48.93,45.872,42.813],"Intersection / \u062a\u0642\u0627\u0637\u0639":[115.94,111.481,107.021,102.562,98.103,93.644,89.185,84.725,80.266,75.807,71.348,66.888,62.429],"Quadrant / \u0631\u0628\u0639":[85.433,82.147,78.861,75.575,72.29,69.004,65.718,62.432,59.146,55.86,52.574,49.288,46.002],"Perpendicular / \u0639\u0645\u0648\u062f\u064a":[135.484,130.273,125.063,119.852,114.641,109.43,104.219,99.008,93.797,88.586,83.375,78.164,72.953],"Tangent / \u0645\u0645\u0627\u0633":[94.732,91.089,87.445,83.802,80.158,76.515,72.871,69.228,65.584,61.94,58.297,54.653,51.01],"Nearest / \u0623\u0642\u0631\u0628":[87.769,84.393,81.018,77.642,74.266,70.89,67.515,64.139,60.763,57.387,54.012,50.636,47.26],"\u0645\u0646 \u063a\u064a\u0631 \u0627\u0633\u0645":[65.133,62.628,60.123,57.618,55.113,52.608,50.103,47.597,45.092,42.587,40.082,37.577,35.072],"Enter":[33.23,31.952,30.674,29.396,28.118,26.84,25.562,24.283,23.005,21.727,20.449,19.171,17.893],"Color":[33.941,32.635,31.33,30.025,28.719,27.414,26.108,24.803,23.498,22.192,20.887,19.581,18.276],"A\na\nSize":[49.854,47.937,46.02,44.102,42.185,40.267,38.35,36.432,34.515,32.597,30.68,28.762,26.845],"Size":[26.013,25.012,24.012,23.011,22.011,21.01,20.01,19.009,18.009,17.008,16.008,15.007,14.007],"Text":[25.765,24.774,23.783,22.792,21.801,20.81,19.819,18.828,17.837,16.846,15.855,14.865,13.874],"\ud83c\udfe0Home\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[95.715,92.033,88.352,84.67,80.989,77.308,73.627,69.945,66.264,62.583,58.901,55.22,51.539],"Survey":[43.361,41.693,40.025,38.358,36.69,35.022,33.354,31.687,30.019,28.351,26.684,25.016,23.348],"\u062a\u062d\u062f\u064a\u062b\n\u062a\u062d\u062f\u064a\u062b":[74.045,71.198,68.35,65.502,62.654,59.806,56.958,54.11,51.262,48.414,45.566,42.719,39.871],"\u062a\u062d\u062f\u064a\u062b":[35.217,33.862,32.508,31.153,29.799,28.444,27.09,25.735,24.381,23.026,21.672,20.317,18.963],"\u0645\u0644\u0641\n\u0645\u0644\u0641":[53.06,51.019,48.979,46.938,44.897,42.856,40.815,38.775,36.734,34.693,32.652,30.612,28.571],"\u0645\u0644\u0641":[24.724,23.773,22.822,21.871,20.92,19.969,19.019,18.068,17.117,16.166,15.215,14.264,13.313],"\u25a6":[12.283,11.81,11.338,10.865,10.393,9.921,9.448,8.976,8.503,8.031,7.559,7.086,6.614],"Recent":[43.348,41.681,40.014,38.346,36.679,35.012,33.345,31.677,30.01,28.343,26.676,25.009,23.341],"Favorites":[57.802,55.579,53.355,51.132,48.909,46.686,44.463,42.24,40.017,37.793,35.57,33.347,31.124],"All":[16.612,15.973,15.334,14.695,14.056,13.417,12.778,12.139,11.5,10.862,10.223,9.584,8.945],"AR":[18.776,18.054,17.332,16.61,15.888,15.166,14.443,13.721,12.999,12.277,11.555,10.833,10.11],"\uff0b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629":[78.019,75.018,72.018,69.017,66.016,63.015,60.015,57.014,54.013,51.012,48.012,45.011,42.01],"Open File":[59.23,56.952,54.674,52.396,50.118,47.84,45.562,43.283,41.005,38.727,36.449,34.171,31.893],"New Folder":[70.065,67.371,64.676,61.981,59.286,56.591,53.896,51.202,48.507,45.812,43.117,40.422,37.728],"\uff0b":[13,12.5,12,11.5,11,10.5,10,9.5,9,8.5,8,7.5,7],"\u0627\u0644\u0645\u0644\u0641\u0627\u062a":[42.167,40.546,38.924,37.302,35.68,34.058,32.437,30.815,29.193,27.571,25.949,24.327,22.706],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[49.62,47.711,45.803,43.894,41.986,40.077,38.169,36.26,34.352,32.444,30.535,28.627,26.718],"Point (Pick / E,N,Z)":[115.565,111.121,106.676,102.231,97.786,93.341,88.896,84.452,80.007,75.562,71.117,66.672,62.228],"Line (2-Pts / Snap)":[113.401,109.039,104.678,100.316,95.955,91.593,87.231,82.87,78.508,74.147,69.785,65.424,61.062],"Polyline":[49.848,47.931,46.014,44.096,42.179,40.262,38.345,36.427,34.51,32.593,30.676,28.759,26.841],"Rectangle (2-Pts)":[106.19,102.106,98.021,93.937,89.853,85.769,81.685,77.6,73.516,69.432,65.348,61.263,57.179],"Rotated Rect (3-Pts)":[124.236,119.458,114.68,109.901,105.123,100.345,95.566,90.788,86.01,81.231,76.453,71.675,66.896],"Circle (Center+R)":[106.558,102.46,98.361,94.263,90.165,86.066,81.968,77.869,73.771,69.673,65.574,61.476,57.377],"Circle (2-Pts Dia)":[104.032,100.031,96.029,92.028,88.027,84.026,80.024,76.023,72.022,68.021,64.02,60.018,56.017],"Arc (3-Pts)":[65.736,63.208,60.68,58.151,55.623,53.095,50.566,48.038,45.51,42.981,40.453,37.925,35.396],"Offset (Parallel)":[96.084,92.389,88.693,84.998,81.302,77.607,73.911,70.216,66.52,62.824,59.129,55.433,51.738],"Leader Note":[75.131,72.241,69.352,66.462,63.572,60.683,57.793,54.903,52.014,49.124,46.234,43.345,40.455],"Text\u203a":[30.094,28.937,27.779,26.622,25.464,24.307,23.149,21.992,20.834,19.677,18.52,17.362,16.205],"\u203a":[4.329,4.163,3.996,3.83,3.663,3.497,3.33,3.164,2.997,2.831,2.664,2.498,2.331],"\u2715Close":[46.293,44.513,42.732,40.952,39.171,37.391,35.61,33.83,32.049,30.269,28.488,26.708,24.927],"Close":[35.401,34.039,32.678,31.316,29.955,28.593,27.231,25.87,24.508,23.147,21.785,20.424,19.062],"\ud83d\udd22Precision (decimals)":[136.189,130.951,125.713,120.475,115.237,109.999,104.761,99.523,94.285,89.047,83.809,78.571,73.333],"\ud83d\udd22":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"Precision (decimals)":[126.439,121.576,116.713,111.85,106.987,102.124,97.261,92.398,87.535,82.672,77.809,72.946,68.083],"Move Item":[63.572,61.127,58.682,56.237,53.792,51.346,48.901,46.456,44.011,41.566,39.121,36.676,34.231],"Copy":[32.5,31.25,30,28.75,27.5,26.25,25,23.75,22.5,21.25,20,18.75,17.5],"Rotate":[40.447,38.892,37.336,35.78,34.225,32.669,31.113,29.558,28.002,26.446,24.891,23.335,21.779],"Mirror":[37.559,36.115,34.67,33.225,31.781,30.336,28.892,27.447,26.002,24.558,23.113,21.669,20.224],"Scale":[33.973,32.666,31.359,30.053,28.746,27.439,26.133,24.826,23.52,22.213,20.906,19.6,18.293],"Modify Point (E,N,Z)":[123.481,118.732,113.982,109.233,104.484,99.735,94.985,90.236,85.487,80.738,75.988,71.239,66.49],"Delete Item / ID Tag":[118.955,114.38,109.805,105.229,100.654,96.079,91.504,86.929,82.354,77.778,73.203,68.628,64.053],"\u26d3Join":[35.967,34.583,33.2,31.817,30.433,29.05,27.667,26.283,24.9,23.517,22.133,20.75,19.367],"\u26d3":[9.243,8.888,8.532,8.176,7.821,7.465,7.11,6.755,6.399,6.044,5.688,5.332,4.977],"Join":[26.724,25.696,24.668,23.64,22.612,21.584,20.557,19.529,18.501,17.473,16.445,15.417,14.39],"Trim Line":[57.789,55.566,53.344,51.121,48.898,46.676,44.453,42.23,40.008,37.785,35.563,33.34,31.117],"Extend Line":[73.677,70.844,68.01,65.176,62.342,59.509,56.675,53.841,51.007,48.174,45.34,42.506,39.672],"2D Dist & Azimuth":[112.671,108.337,104.004,99.67,95.337,91.003,86.67,82.336,78.003,73.669,69.336,65.002,60.669],"3D Slope Dist & %":[111.966,107.66,103.354,99.047,94.741,90.434,86.128,81.822,77.515,73.209,68.902,64.596,60.29],"Chainage (Cumul)":[111.224,106.946,102.668,98.39,94.112,89.834,85.557,81.279,77.001,72.723,68.445,64.167,59.89],"Angle (3-Pts DMS)":[112.671,108.337,104.004,99.67,95.337,91.003,86.67,82.336,78.003,73.669,69.336,65.002,60.669],"Perp Dist to Line":[103.289,99.316,95.344,91.371,87.398,83.426,79.453,75.48,71.508,67.535,63.563,59.59,55.617],"Import Points":[83.776,80.554,77.332,74.11,70.888,67.666,64.443,61.221,57.999,54.777,51.555,48.333,45.11],"Export Points":[84.506,81.256,78.006,74.756,71.505,68.255,65.005,61.755,58.504,55.254,52.004,48.754,45.503],"Point Table":[69.094,66.437,63.779,61.122,58.464,55.807,53.149,50.492,47.834,45.177,42.52,39.862,37.205],"Paste":[34.69,33.356,32.021,30.687,29.353,28.019,26.685,25.35,24.016,22.682,21.348,20.013,18.679],"Check Duplicates":[108.374,104.205,100.037,95.869,91.701,87.532,83.364,79.196,75.028,70.86,66.691,62.523,58.355],"\u25cfPoint Size (PDSIZE)":[129.194,124.225,119.256,114.287,109.318,104.349,99.38,94.411,89.442,84.473,79.504,74.535,69.566],"\u25cf":[7.852,7.55,7.248,6.946,6.644,6.342,6.04,5.738,5.436,5.134,4.832,4.53,4.228],"Point Size (PDSIZE)":[121.342,116.675,112.008,107.341,102.674,98.007,93.34,88.673,84.006,79.339,74.672,70.005,65.338],"Save Points":[73.696,70.862,68.027,65.193,62.358,59.524,56.689,53.855,51.021,48.186,45.352,42.517,39.683],"Ortho (F8)\u2716":[73.715,70.88,68.045,65.21,62.375,59.539,56.704,53.869,51.034,48.198,45.363,42.528,39.693],"Ortho (F8)":[62.823,60.406,57.99,55.574,53.158,50.741,48.325,45.909,43.493,41.076,38.66,36.244,33.828],"\u2716":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"LWT line weights\u2716":[116.34,111.865,107.391,102.916,98.441,93.967,89.492,85.018,80.543,76.068,71.594,67.119,62.645],"LWT line weights":[105.447,101.392,97.336,93.28,89.225,85.169,81.113,77.058,73.002,68.946,64.891,60.835,56.779],"Auto-Snap\u2716":[76.604,73.657,70.711,67.765,64.818,61.872,58.926,55.979,53.033,50.087,47.141,44.194,41.248],"Auto-Snap":[65.711,63.184,60.656,58.129,55.602,53.074,50.547,48.02,45.492,42.965,40.438,37.91,35.383],"Node\u2714":[43.393,41.724,40.055,38.386,36.717,35.048,33.379,31.71,30.041,28.372,26.703,25.034,23.365],"Node":[32.5,31.25,30,28.75,27.5,26.25,25,23.75,22.5,21.25,20,18.75,17.5],"Endpoint\u2714":[67.209,64.624,62.039,59.454,56.869,54.284,51.699,49.114,46.529,43.944,41.359,38.774,36.189],"Endpoint":[56.316,54.15,51.984,49.818,47.652,45.486,43.32,41.154,38.988,36.822,34.656,32.49,30.324],"Midpoint\u2714":[65.038,62.537,60.035,57.534,55.032,52.531,50.029,47.528,45.026,42.525,40.023,37.522,35.021],"Midpoint":[54.146,52.063,49.98,47.898,45.815,43.733,41.65,39.568,37.485,35.403,33.32,31.238,29.155],"Center\u2714":[52.07,50.067,48.064,46.062,44.059,42.056,40.054,38.051,36.048,34.046,32.043,30.04,28.038],"Center":[41.177,39.594,38.01,36.426,34.842,33.259,31.675,30.091,28.507,26.924,25.34,23.756,22.172],"Intersection\u2714":[84.576,81.323,78.07,74.817,71.564,68.312,65.059,61.806,58.553,55.3,52.047,48.794,45.541],"Intersection":[73.684,70.85,68.016,65.182,62.348,59.514,56.68,53.846,51.012,48.178,45.344,42.51,39.676],"Quadrant\u2714":[68.675,66.034,63.393,60.751,58.11,55.469,52.827,50.186,47.544,44.903,42.262,39.62,36.979],"Quadrant":[57.783,55.56,53.338,51.115,48.893,46.671,44.448,42.226,40.003,37.781,35.559,33.336,31.114],"Perpendicular\u2714":[97.589,93.835,90.082,86.329,82.575,78.822,75.068,71.315,67.562,63.808,60.055,56.301,52.548],"Perpendicular":[86.696,83.362,80.027,76.693,73.358,70.024,66.689,63.355,60.021,56.686,53.352,50.017,46.683],"Tangent\u2714":[60.48,58.154,55.828,53.502,51.176,48.85,46.523,44.197,41.871,39.545,37.219,34.893,32.566],"Tangent":[49.588,47.681,45.773,43.866,41.959,40.052,38.145,36.237,34.33,32.423,30.516,28.608,26.701],"Nearest\u2716":[58.589,56.335,54.082,51.829,49.575,47.322,45.068,42.815,40.562,38.308,36.055,33.801,31.548],"Nearest":[47.696,45.862,44.027,42.193,40.358,38.524,36.689,34.855,33.021,31.186,29.352,27.517,25.683],"Stakeout (Az & Dist)":[124.23,119.452,114.674,109.896,105.118,100.34,95.562,90.783,86.005,81.227,76.449,71.671,66.893],"Stakeout (Angle & Dist)":[144.454,138.898,133.342,127.786,122.23,116.674,111.118,105.562,100.006,94.45,88.895,83.339,77.783],"Stakeout (Delta dE,dN)":[140.125,134.735,129.346,123.956,118.567,113.177,107.788,102.399,97.009,91.62,86.23,80.841,75.452],"Stakeout (Offset 2-Pts)":[140.131,134.741,129.352,123.962,118.572,113.183,107.793,102.403,97.014,91.624,86.234,80.845,75.455],"Stakeout (Line Sta/Off)":[140.118,134.729,129.34,123.951,118.562,113.172,107.783,102.394,97.005,91.616,86.227,80.837,75.448],"Offset by Interval (Sta)":[138.696,133.362,128.027,122.693,117.358,112.024,106.689,101.355,96.021,90.686,85.352,80.017,74.683],"Offset by Target Area":[131.238,126.19,121.143,116.095,111.047,106,100.952,95.905,90.857,85.809,80.762,75.714,70.667],"Perp Drop Pt on Line":[129.283,124.31,119.338,114.365,109.393,104.421,99.448,94.476,89.503,84.531,79.559,74.586,69.614],"Station & Offset Query":[139.407,134.045,128.684,123.322,117.96,112.598,107.236,101.875,96.513,91.151,85.789,80.427,75.065],"Divide Line (Equal)":[117.013,112.512,108.012,103.511,99.011,94.51,90.01,85.509,81.009,76.508,72.008,67.507,63.007],"Line-Line Intersect":[115.578,111.133,106.688,102.242,97.797,93.352,88.906,84.461,80.016,75.57,71.125,66.68,62.234],"2-Point Resection":[109.795,105.573,101.35,97.127,92.904,88.681,84.458,80.235,76.012,71.789,67.566,63.344,59.121],"Z-Interpolate":[78.724,75.696,72.668,69.64,66.612,63.584,60.557,57.529,54.501,51.473,48.445,45.417,42.39],"\ud83d\uddfa\ufe0fZone: UTM 35N":[112.435,108.11,103.786,99.461,95.137,90.813,86.488,82.164,77.84,73.515,69.191,64.866,60.542],"\ud83d\uddfa\ufe0f":[17.823,17.138,16.452,15.766,15.081,14.395,13.71,13.025,12.339,11.654,10.968,10.282,9.597],"Zone: UTM 35N":[94.612,90.973,87.334,83.695,80.056,76.417,72.778,69.139,65.5,61.862,58.223,54.584,50.945],"GPS On-Off\u2716":[83.11,79.913,76.717,73.52,70.324,67.127,63.931,60.734,57.538,54.341,51.145,47.948,44.751],"GPS On-Off":[72.217,69.44,66.662,63.885,61.107,58.329,55.552,52.774,49.997,47.219,44.441,41.664,38.886],"Save GPS Point":[97.532,93.781,90.029,86.278,82.527,78.776,75.024,71.273,67.522,63.771,60.02,56.268,52.517],"\ud83d\udd22Readings: 1":[83.434,80.225,77.016,73.807,70.598,67.389,64.18,60.971,57.762,54.553,51.344,48.135,44.926],"Readings: 1":[73.684,70.85,68.016,65.182,62.348,59.514,56.68,53.846,51.012,48.178,45.344,42.51,39.676],"Go to my location":[109.783,105.56,101.338,97.115,92.893,88.671,84.448,80.226,76.003,71.781,67.559,63.336,59.114],"GPS Test":[56.831,54.645,52.459,50.273,48.087,45.902,43.716,41.53,39.344,37.158,34.973,32.787,30.601],"\ud83c\udf9a\ufe0fMin accuracy: OFF":[123.861,119.097,114.333,109.569,104.805,100.042,95.278,90.514,85.75,80.986,76.222,71.458,66.694],"\ud83c\udf9a\ufe0f":[7.553,7.263,6.972,6.681,6.391,6.1,5.81,5.52,5.229,4.939,4.648,4.357,4.067],"Min accuracy: OFF":[116.308,111.835,107.361,102.888,98.415,93.941,89.468,84.994,80.521,76.048,71.574,67.101,62.627],"\u23f1\ufe0fAuto-record: OFF":[121.518,116.844,112.17,107.496,102.823,98.149,93.475,88.801,84.128,79.454,74.78,70.106,65.433],"\u23f1\ufe0f":[13.195,12.688,12.18,11.672,11.165,10.657,10.15,9.643,9.135,8.628,8.12,7.612,7.105],"Auto-record: OFF":[108.323,104.156,99.99,95.824,91.658,87.491,83.325,79.159,74.993,70.826,66.66,62.494,58.328],"Traverse":[53.492,51.434,49.377,47.32,45.262,43.205,41.147,39.09,37.033,34.975,32.918,30.861,28.803],"Leveling":[52.736,50.708,48.68,46.651,44.623,42.595,40.566,38.538,36.51,34.481,32.453,30.425,28.396],"Coord Converter":[103.289,99.316,95.344,91.371,87.398,83.426,79.453,75.48,71.508,67.535,63.563,59.59,55.617],"New":[26.73,25.702,24.674,23.646,22.618,21.59,20.562,19.533,18.505,17.477,16.449,15.421,14.393],"Open":[33.224,31.946,30.668,29.39,28.112,26.834,25.557,24.279,23.001,21.723,20.445,19.167,17.89],"Drawings":[58.513,56.262,54.012,51.761,49.511,47.26,45.01,42.759,40.509,38.258,36.008,33.757,31.507],"Save":[30.361,29.193,28.025,26.858,25.69,24.522,23.354,22.187,21.019,19.851,18.684,17.516,16.348],"Save As":[50.591,48.645,46.699,44.753,42.808,40.862,38.916,36.97,35.024,33.079,31.133,29.187,27.241],"Rename Project":[98.262,94.482,90.703,86.924,83.145,79.365,75.586,71.807,68.027,64.248,60.469,56.689,52.91],"Export Board PDF":[111.954,107.648,103.342,99.036,94.73,90.424,86.118,81.812,77.506,73.2,68.895,64.589,60.283],"Board Info":[64.994,62.494,59.994,57.494,54.995,52.495,49.995,47.495,44.996,42.496,39.996,37.496,34.997],"Layers & Selection":[116.327,111.853,107.379,102.905,98.431,93.957,89.482,85.008,80.534,76.06,71.586,67.112,62.638],"Labels\u2714":[52.076,50.073,48.07,46.067,44.064,42.062,40.059,38.056,36.053,34.05,32.047,30.044,28.041],"Labels":[41.184,39.6,38.016,36.432,34.848,33.264,31.68,30.096,28.512,26.928,25.344,23.76,22.176],"Label Fields":[75.131,72.241,69.352,66.462,63.572,60.683,57.793,54.903,52.014,49.124,46.234,43.345,40.455],"Pick Points":[70.078,67.383,64.688,61.992,59.297,56.602,53.906,51.211,48.516,45.82,43.125,40.43,37.734],"Boundary":[60.671,58.337,56.004,53.67,51.337,49.003,46.67,44.336,42.003,39.669,37.336,35.002,32.669],"Multiple Parcels":[98.979,95.172,91.365,87.558,83.751,79.945,76.138,72.331,68.524,64.717,60.91,57.103,53.296],"Area of Selected":[101.874,97.955,94.037,90.119,86.201,82.282,78.364,74.446,70.528,66.61,62.691,58.773,54.855],"Subtract Areas":[92.479,88.922,85.365,81.808,78.251,74.695,71.138,67.581,64.024,60.467,56.91,53.353,49.796],"Area by Coordinates":[127.144,122.253,117.363,112.473,107.583,102.693,97.803,92.913,88.022,83.132,78.242,73.352,68.462],"Parcel Table":[75.632,72.723,69.814,66.906,63.997,61.088,58.179,55.27,52.361,49.452,46.543,43.634,40.725],"Height / Depth: OFF":[122.04,117.346,112.652,107.958,103.265,98.571,93.877,89.183,84.489,79.795,75.102,70.408,65.714],"Grid Volumes":[83.554,80.341,77.127,73.913,70.7,67.486,64.272,61.059,57.845,54.632,51.418,48.204,44.991],"End Area Volumes":[113.902,109.521,105.141,100.76,96.379,91.998,87.617,83.236,78.855,74.475,70.094,65.713,61.332]},"700":{"v3429":[36.15,34.76,33.369,31.979,30.588,29.198,27.808,26.417,25.027,23.636,22.246,20.856,19.465],"\u0641\u062a\u062d":[18.529,17.816,17.104,16.391,15.678,14.966,14.253,13.54,12.828,12.115,11.402,10.69,9.977],"\u0627\u0633\u062a\u064a\u0631\u0627\u062f":[38.924,37.427,35.93,34.433,32.936,31.438,29.941,28.444,26.947,25.45,23.953,22.456,20.959],"\u062a\u0635\u062f\u064a\u0631":[32.506,31.256,30.006,28.756,27.505,26.255,25.005,23.755,22.504,21.254,20.004,18.754,17.503],"\u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a":[39.197,37.689,36.182,34.674,33.167,31.659,30.151,28.644,27.136,25.629,24.121,22.614,21.106],"\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[50.857,48.901,46.945,44.989,43.033,41.077,39.121,37.165,35.209,33.253,31.297,29.341,27.385],"\u0645\u0633\u0627\u0639\u062f\u0629":[43.913,42.224,40.535,38.846,37.157,35.468,33.779,32.09,30.401,28.712,27.023,25.334,23.646],"\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[44.935,43.207,41.479,39.75,38.022,36.294,34.565,32.837,31.109,29.381,27.652,25.924,24.196],"\u0627\u0644\u0643\u0644":[24.597,23.651,22.705,21.759,20.813,19.867,18.921,17.975,17.029,16.083,15.137,14.191,13.245],"0.000m":[44.091,42.395,40.699,39.003,37.308,35.612,33.916,32.22,30.524,28.829,27.133,25.437,23.741],"\u0645\u0644\u0641\u0645\u0644\u0641":[43.12,41.461,39.803,38.144,36.486,34.827,33.169,31.51,29.852,28.194,26.535,24.877,23.218],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[91.171,87.665,84.158,80.652,77.145,73.638,70.132,66.625,63.119,59.612,56.105,52.599,49.092],"\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[86.03,82.721,79.412,76.103,72.794,69.486,66.177,62.868,59.559,56.25,52.941,49.633,46.324],"Z35N":[31.789,30.566,29.344,28.121,26.898,25.676,24.453,23.23,22.008,20.785,19.563,18.34,17.117],"\u2b1a\nSelect":[54.196,52.112,50.027,47.943,45.858,43.774,41.689,39.605,37.521,35.436,33.352,31.267,29.183],"\u2b1a":[12.283,11.81,11.338,10.865,10.393,9.921,9.448,8.976,8.503,8.031,7.559,7.086,6.614],"Select":[38.302,36.829,35.355,33.882,32.409,30.936,29.463,27.99,26.517,25.043,23.57,22.097,20.624],"Pan":[23.842,22.925,22.008,21.091,20.174,19.257,18.34,17.423,16.506,15.589,14.672,13.755,12.838],"Undo":[33.211,31.934,30.656,29.379,28.102,26.824,25.547,24.27,22.992,21.715,20.438,19.16,17.883],"Redo":[32.5,31.25,30,28.75,27.5,26.25,25,23.75,22.5,21.25,20,18.75,17.5],"Zoom All":[55.605,53.467,51.328,49.189,47.051,44.912,42.773,40.635,38.496,36.357,34.219,32.08,29.941],"Redraw":[46.96,45.154,43.348,41.542,39.735,37.929,36.123,34.317,32.511,30.705,28.898,27.092,25.286],"\u2316":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"GPS: OFF":[61.388,59.027,56.666,54.305,51.944,49.583,47.222,44.861,42.5,40.138,37.777,35.416,33.055],"ID POINT":[56.335,54.169,52.002,49.835,47.668,45.502,43.335,41.168,39.001,36.835,34.668,32.501,30.334],"DIST":[29.612,28.473,27.334,26.195,25.056,23.917,22.778,21.639,20.5,19.362,18.223,17.084,15.945],"\u062a\u062d\u0631\u064a\u0643: \u0627\u0633\u062d\u0628 \u0644\u062a\u062d\u0631\u064a\u0643 \u0627\u0644\u0639\u0631\u0636. \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0639\u0646\u0635\u0631 \u0644\u062a\u062d\u062f\u064a\u062f\u0647.":[307.646,295.813,283.98,272.148,260.315,248.483,236.65,224.818,212.985,201.153,189.32,177.488,165.655],"\u0625\u0646\u0647\u0627\u0621":[23.296,22.4,21.504,20.608,19.712,18.816,17.92,17.024,16.128,15.232,14.336,13.44,12.544],"\u0625\u0644\u063a\u0627\u0621":[23.918,22.998,22.078,21.158,20.238,19.318,18.398,17.479,16.559,15.639,14.719,13.799,12.879],"\u2715":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\u0645\u0633\u0627\u0641\u0629+Az":[59.186,56.909,54.633,52.356,50.08,47.804,45.527,43.251,40.975,38.698,36.422,34.146,31.869],"\u0394 E/N":[34.626,33.295,31.963,30.631,29.299,27.968,26.636,25.304,23.972,22.64,21.309,19.977,18.645],"E , N":[28.895,27.783,26.672,25.561,24.449,23.338,22.227,21.115,20.004,18.893,17.781,16.67,15.559],"\u2713":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"Dist+Az / E,N":[80.545,77.448,74.35,71.252,68.154,65.056,61.958,58.86,55.762,52.664,49.566,46.469,43.371],"\ud83d\udcc2":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\u2b07":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\u2b06":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\ud83d\udcbe":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\u2699":[11.654,11.206,10.758,10.31,9.861,9.413,8.965,8.517,8.068,7.62,7.172,6.724,6.275],"\u27f3":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"\ud83d\udcf1":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\u23fb":[11.622,11.175,10.728,10.281,9.834,9.387,8.94,8.493,8.046,7.599,7.152,6.705,6.258],"\ud83d\uddc2":[14.326,13.775,13.224,12.673,12.122,11.571,11.02,10.469,9.918,9.367,8.816,8.265,7.714],"\ud83c\udff7":[14.482,13.925,13.368,12.811,12.254,11.697,11.14,10.583,10.026,9.469,8.912,8.355,7.798],"\ud83e\uddf2Snap":[41.533,39.935,38.338,36.74,35.143,33.546,31.948,30.351,28.753,27.156,25.559,23.961,22.364],"\ud83e\uddf2":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"\ud83d\uddc2\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[59.261,56.982,54.703,52.423,50.144,47.865,45.585,43.306,41.027,38.748,36.468,34.189,31.91],"\ud83d\udd0d\u0639\u0631\u0636 \u0627\u0644\u0643\u0644":[71.387,68.642,65.896,63.15,60.405,57.659,54.913,52.168,49.422,46.677,43.931,41.185,38.439],"\ud83d\udd0d":[12.532,12.05,11.568,11.086,10.604,10.122,9.64,9.158,8.676,8.194,7.712,7.23,6.748],"0.0\u0627\u0644\u062f\u0642\u0629":[45.652,43.896,42.141,40.385,38.629,36.873,35.117,33.361,31.605,29.85,28.094,26.338,24.582],"0.0":[18.072,17.377,16.682,15.987,15.292,14.596,13.901,13.206,12.511,11.816,11.121,10.426,9.731],"\u25c0":[9.998,9.613,9.229,8.844,8.459,8.075,7.69,7.306,6.921,6.537,6.152,5.768,5.383],"\u25bc":[12.867,12.372,11.877,11.382,10.887,10.392,9.897,9.403,8.908,8.413,7.918,7.423,6.928],"ORTHO\u0639\u0645\u0648\u062f\u064a":[84.894,81.628,78.363,75.098,71.833,68.568,65.303,62.038,58.772,55.507,52.242,48.977,45.712],"ORTHO":[46.941,45.135,43.33,41.525,39.719,37.914,36.108,34.303,32.498,30.692,28.887,27.081,25.276],"Draw":[31.789,30.566,29.344,28.121,26.898,25.676,24.453,23.23,22.008,20.785,19.563,18.34,17.117],"Edit":[24.553,23.608,22.664,21.72,20.775,19.831,18.887,17.942,16.998,16.054,15.109,14.165,13.221],"Measure":[52.749,50.72,48.691,46.663,44.634,42.605,40.576,38.547,36.519,34.49,32.461,30.432,28.403],"\u0627\u0644\u0645\u0633\u0627\u062d\u0629":[45.652,43.896,42.141,40.385,38.629,36.873,35.117,33.361,31.605,29.85,28.094,26.338,24.582],"COGO":[39.724,38.196,36.668,35.14,33.612,32.084,30.557,29.029,27.501,25.973,24.445,22.917,21.39],"Field":[30.335,29.169,28.002,26.835,25.668,24.502,23.335,22.168,21.001,19.835,18.668,17.501,16.334],"GPS":[27.454,26.398,25.342,24.286,23.23,22.174,21.118,20.062,19.006,17.95,16.895,15.839,14.783],"\u00ab":[7.23,6.952,6.674,6.396,6.118,5.84,5.562,5.283,5.005,4.727,4.449,4.171,3.893],"\u00bb":[7.23,6.952,6.674,6.396,6.118,5.84,5.562,5.283,5.005,4.727,4.449,4.171,3.893],"\ud83c\udfe0\nHome":[54.55,52.452,50.354,48.256,46.158,44.06,41.962,39.863,37.765,35.667,33.569,31.471,29.373],"\ud83c\udfe0":[14.82,14.25,13.68,13.11,12.54,11.97,11.4,10.83,10.26,9.69,9.12,8.55,7.98],"Home":[36.118,34.729,33.34,31.951,30.562,29.172,27.783,26.394,25.005,23.616,22.227,20.837,19.448],"\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[44.776,43.054,41.332,39.61,37.888,36.166,34.443,32.721,30.999,29.277,27.555,25.833,24.11],"Points":[39.724,38.196,36.668,35.14,33.612,32.084,30.557,29.029,27.501,25.973,24.445,22.917,21.39],"Snap":[31.783,30.56,29.338,28.115,26.893,25.671,24.448,23.226,22.003,20.781,19.559,18.336,17.114],"GPS Options":[80.171,77.087,74.004,70.92,67.837,64.753,61.67,58.586,55.503,52.419,49.336,46.252,43.169],"Data":[28.177,27.094,26.01,24.926,23.842,22.759,21.675,20.591,19.507,18.424,17.34,16.256,15.172],"Layers":[41.92,40.308,38.695,37.083,35.471,33.858,32.246,30.634,29.021,27.409,25.797,24.185,22.572],"Area":[28.907,27.795,26.684,25.572,24.46,23.348,22.236,21.125,20.013,18.901,17.789,16.677,15.565],"\u21ba UNDO":[52.781,50.751,48.721,46.691,44.661,42.631,40.601,38.571,36.541,34.51,32.48,30.45,28.42],"REDO \u21bb":[52.063,50.061,48.059,46.056,44.054,42.051,40.049,38.046,36.044,34.042,32.039,30.037,28.034],"Node / \u0639\u0642\u062f\u0629":[71.303,68.561,65.818,63.076,60.333,57.591,54.849,52.106,49.364,46.621,43.879,41.136,38.394],"\u2714":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"Endpoint / \u0646\u0647\u0627\u064a\u0629":[91.311,87.799,84.287,80.775,77.263,73.751,70.239,66.727,63.215,59.703,56.191,52.679,49.167],"Midpoint / \u0645\u0646\u062a\u0635\u0641":[104.521,100.5,96.48,92.46,88.44,84.42,80.4,76.38,72.36,68.34,64.32,60.3,56.28],"Center / \u0645\u0631\u0643\u0632":[79.511,76.453,73.395,70.336,67.278,64.22,61.162,58.104,55.046,51.988,48.93,45.872,42.813],"Intersection / \u062a\u0642\u0627\u0637\u0639":[115.94,111.481,107.021,102.562,98.103,93.644,89.185,84.725,80.266,75.807,71.348,66.888,62.429],"Quadrant / \u0631\u0628\u0639":[85.433,82.147,78.861,75.575,72.29,69.004,65.718,62.432,59.146,55.86,52.574,49.288,46.002],"Perpendicular / \u0639\u0645\u0648\u062f\u064a":[135.484,130.273,125.063,119.852,114.641,109.43,104.219,99.008,93.797,88.586,83.375,78.164,72.953],"Tangent / \u0645\u0645\u0627\u0633":[94.732,91.089,87.445,83.802,80.158,76.515,72.871,69.228,65.584,61.94,58.297,54.653,51.01],"Nearest / \u0623\u0642\u0631\u0628":[87.769,84.393,81.018,77.642,74.266,70.89,67.515,64.139,60.763,57.387,54.012,50.636,47.26],"\u0645\u0646 \u063a\u064a\u0631 \u0627\u0633\u0645":[65.133,62.628,60.123,57.618,55.113,52.608,50.103,47.597,45.092,42.587,40.082,37.577,35.072],"Enter":[33.23,31.952,30.674,29.396,28.118,26.84,25.562,24.283,23.005,21.727,20.449,19.171,17.893],"Color":[33.941,32.635,31.33,30.025,28.719,27.414,26.108,24.803,23.498,22.192,20.887,19.581,18.276],"A\na\nSize":[49.854,47.937,46.02,44.102,42.185,40.267,38.35,36.432,34.515,32.597,30.68,28.762,26.845],"Size":[26.013,25.012,24.012,23.011,22.011,21.01,20.01,19.009,18.009,17.008,16.008,15.007,14.007],"Text":[25.765,24.774,23.783,22.792,21.801,20.81,19.819,18.828,17.837,16.846,15.855,14.865,13.874],"\ud83c\udfe0Home\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[95.715,92.033,88.352,84.67,80.989,77.308,73.627,69.945,66.264,62.583,58.901,55.22,51.539],"Survey":[43.361,41.693,40.025,38.358,36.69,35.022,33.354,31.687,30.019,28.351,26.684,25.016,23.348],"\u062a\u062d\u062f\u064a\u062b\n\u062a\u062d\u062f\u064a\u062b":[74.045,71.198,68.35,65.502,62.654,59.806,56.958,54.11,51.262,48.414,45.566,42.719,39.871],"\u062a\u062d\u062f\u064a\u062b":[35.217,33.862,32.508,31.153,29.799,28.444,27.09,25.735,24.381,23.026,21.672,20.317,18.963],"\u0645\u0644\u0641\n\u0645\u0644\u0641":[53.06,51.019,48.979,46.938,44.897,42.856,40.815,38.775,36.734,34.693,32.652,30.612,28.571],"\u0645\u0644\u0641":[24.724,23.773,22.822,21.871,20.92,19.969,19.019,18.068,17.117,16.166,15.215,14.264,13.313],"\u25a6":[12.283,11.81,11.338,10.865,10.393,9.921,9.448,8.976,8.503,8.031,7.559,7.086,6.614],"Recent":[43.348,41.681,40.014,38.346,36.679,35.012,33.345,31.677,30.01,28.343,26.676,25.009,23.341],"Favorites":[57.802,55.579,53.355,51.132,48.909,46.686,44.463,42.24,40.017,37.793,35.57,33.347,31.124],"All":[16.612,15.973,15.334,14.695,14.056,13.417,12.778,12.139,11.5,10.862,10.223,9.584,8.945],"AR":[18.776,18.054,17.332,16.61,15.888,15.166,14.443,13.721,12.999,12.277,11.555,10.833,10.11],"\uff0b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629":[78.019,75.018,72.018,69.017,66.016,63.015,60.015,57.014,54.013,51.012,48.012,45.011,42.01],"Open File":[59.23,56.952,54.674,52.396,50.118,47.84,45.562,43.283,41.005,38.727,36.449,34.171,31.893],"New Folder":[70.065,67.371,64.676,61.981,59.286,56.591,53.896,51.202,48.507,45.812,43.117,40.422,37.728],"\uff0b":[13,12.5,12,11.5,11,10.5,10,9.5,9,8.5,8,7.5,7],"\u0627\u0644\u0645\u0644\u0641\u0627\u062a":[42.167,40.546,38.924,37.302,35.68,34.058,32.437,30.815,29.193,27.571,25.949,24.327,22.706],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[49.62,47.711,45.803,43.894,41.986,40.077,38.169,36.26,34.352,32.444,30.535,28.627,26.718],"Point (Pick / E,N,Z)":[115.565,111.121,106.676,102.231,97.786,93.341,88.896,84.452,80.007,75.562,71.117,66.672,62.228],"Line (2-Pts / Snap)":[113.401,109.039,104.678,100.316,95.955,91.593,87.231,82.87,78.508,74.147,69.785,65.424,61.062],"Polyline":[49.848,47.931,46.014,44.096,42.179,40.262,38.345,36.427,34.51,32.593,30.676,28.759,26.841],"Rectangle (2-Pts)":[106.19,102.106,98.021,93.937,89.853,85.769,81.685,77.6,73.516,69.432,65.348,61.263,57.179],"Rotated Rect (3-Pts)":[124.236,119.458,114.68,109.901,105.123,100.345,95.566,90.788,86.01,81.231,76.453,71.675,66.896],"Circle (Center+R)":[106.558,102.46,98.361,94.263,90.165,86.066,81.968,77.869,73.771,69.673,65.574,61.476,57.377],"Circle (2-Pts Dia)":[104.032,100.031,96.029,92.028,88.027,84.026,80.024,76.023,72.022,68.021,64.02,60.018,56.017],"Arc (3-Pts)":[65.736,63.208,60.68,58.151,55.623,53.095,50.566,48.038,45.51,42.981,40.453,37.925,35.396],"Offset (Parallel)":[96.084,92.389,88.693,84.998,81.302,77.607,73.911,70.216,66.52,62.824,59.129,55.433,51.738],"Leader Note":[75.131,72.241,69.352,66.462,63.572,60.683,57.793,54.903,52.014,49.124,46.234,43.345,40.455],"Text\u203a":[30.094,28.937,27.779,26.622,25.464,24.307,23.149,21.992,20.834,19.677,18.52,17.362,16.205],"\u203a":[4.329,4.163,3.996,3.83,3.663,3.497,3.33,3.164,2.997,2.831,2.664,2.498,2.331],"\u2715Close":[46.293,44.513,42.732,40.952,39.171,37.391,35.61,33.83,32.049,30.269,28.488,26.708,24.927],"Close":[35.401,34.039,32.678,31.316,29.955,28.593,27.231,25.87,24.508,23.147,21.785,20.424,19.062],"\ud83d\udd22Precision (decimals)":[136.189,130.951,125.713,120.475,115.237,109.999,104.761,99.523,94.285,89.047,83.809,78.571,73.333],"\ud83d\udd22":[9.75,9.375,9,8.625,8.25,7.875,7.5,7.125,6.75,6.375,6,5.625,5.25],"Precision (decimals)":[126.439,121.576,116.713,111.85,106.987,102.124,97.261,92.398,87.535,82.672,77.809,72.946,68.083],"Move Item":[63.572,61.127,58.682,56.237,53.792,51.346,48.901,46.456,44.011,41.566,39.121,36.676,34.231],"Copy":[32.5,31.25,30,28.75,27.5,26.25,25,23.75,22.5,21.25,20,18.75,17.5],"Rotate":[40.447,38.892,37.336,35.78,34.225,32.669,31.113,29.558,28.002,26.446,24.891,23.335,21.779],"Mirror":[37.559,36.115,34.67,33.225,31.781,30.336,28.892,27.447,26.002,24.558,23.113,21.669,20.224],"Scale":[33.973,32.666,31.359,30.053,28.746,27.439,26.133,24.826,23.52,22.213,20.906,19.6,18.293],"Modify Point (E,N,Z)":[123.481,118.732,113.982,109.233,104.484,99.735,94.985,90.236,85.487,80.738,75.988,71.239,66.49],"Delete Item / ID Tag":[118.955,114.38,109.805,105.229,100.654,96.079,91.504,86.929,82.354,77.778,73.203,68.628,64.053],"\u26d3Join":[35.967,34.583,33.2,31.817,30.433,29.05,27.667,26.283,24.9,23.517,22.133,20.75,19.367],"\u26d3":[9.243,8.888,8.532,8.176,7.821,7.465,7.11,6.755,6.399,6.044,5.688,5.332,4.977],"Join":[26.724,25.696,24.668,23.64,22.612,21.584,20.557,19.529,18.501,17.473,16.445,15.417,14.39],"Trim Line":[57.789,55.566,53.344,51.121,48.898,46.676,44.453,42.23,40.008,37.785,35.563,33.34,31.117],"Extend Line":[73.677,70.844,68.01,65.176,62.342,59.509,56.675,53.841,51.007,48.174,45.34,42.506,39.672],"2D Dist & Azimuth":[112.671,108.337,104.004,99.67,95.337,91.003,86.67,82.336,78.003,73.669,69.336,65.002,60.669],"3D Slope Dist & %":[111.966,107.66,103.354,99.047,94.741,90.434,86.128,81.822,77.515,73.209,68.902,64.596,60.29],"Chainage (Cumul)":[111.224,106.946,102.668,98.39,94.112,89.834,85.557,81.279,77.001,72.723,68.445,64.167,59.89],"Angle (3-Pts DMS)":[112.671,108.337,104.004,99.67,95.337,91.003,86.67,82.336,78.003,73.669,69.336,65.002,60.669],"Perp Dist to Line":[103.289,99.316,95.344,91.371,87.398,83.426,79.453,75.48,71.508,67.535,63.563,59.59,55.617],"Import Points":[83.776,80.554,77.332,74.11,70.888,67.666,64.443,61.221,57.999,54.777,51.555,48.333,45.11],"Export Points":[84.506,81.256,78.006,74.756,71.505,68.255,65.005,61.755,58.504,55.254,52.004,48.754,45.503],"Point Table":[69.094,66.437,63.779,61.122,58.464,55.807,53.149,50.492,47.834,45.177,42.52,39.862,37.205],"Paste":[34.69,33.356,32.021,30.687,29.353,28.019,26.685,25.35,24.016,22.682,21.348,20.013,18.679],"Check Duplicates":[108.374,104.205,100.037,95.869,91.701,87.532,83.364,79.196,75.028,70.86,66.691,62.523,58.355],"\u25cfPoint Size (PDSIZE)":[129.194,124.225,119.256,114.287,109.318,104.349,99.38,94.411,89.442,84.473,79.504,74.535,69.566],"\u25cf":[7.852,7.55,7.248,6.946,6.644,6.342,6.04,5.738,5.436,5.134,4.832,4.53,4.228],"Point Size (PDSIZE)":[121.342,116.675,112.008,107.341,102.674,98.007,93.34,88.673,84.006,79.339,74.672,70.005,65.338],"Save Points":[73.696,70.862,68.027,65.193,62.358,59.524,56.689,53.855,51.021,48.186,45.352,42.517,39.683],"Ortho (F8)\u2716":[73.715,70.88,68.045,65.21,62.375,59.539,56.704,53.869,51.034,48.198,45.363,42.528,39.693],"Ortho (F8)":[62.823,60.406,57.99,55.574,53.158,50.741,48.325,45.909,43.493,41.076,38.66,36.244,33.828],"\u2716":[10.893,10.474,10.055,9.636,9.217,8.798,8.379,7.96,7.541,7.122,6.703,6.284,5.865],"LWT line weights\u2716":[116.34,111.865,107.391,102.916,98.441,93.967,89.492,85.018,80.543,76.068,71.594,67.119,62.645],"LWT line weights":[105.447,101.392,97.336,93.28,89.225,85.169,81.113,77.058,73.002,68.946,64.891,60.835,56.779],"Auto-Snap\u2716":[76.604,73.657,70.711,67.765,64.818,61.872,58.926,55.979,53.033,50.087,47.141,44.194,41.248],"Auto-Snap":[65.711,63.184,60.656,58.129,55.602,53.074,50.547,48.02,45.492,42.965,40.438,37.91,35.383],"Node\u2714":[43.393,41.724,40.055,38.386,36.717,35.048,33.379,31.71,30.041,28.372,26.703,25.034,23.365],"Node":[32.5,31.25,30,28.75,27.5,26.25,25,23.75,22.5,21.25,20,18.75,17.5],"Endpoint\u2714":[67.209,64.624,62.039,59.454,56.869,54.284,51.699,49.114,46.529,43.944,41.359,38.774,36.189],"Endpoint":[56.316,54.15,51.984,49.818,47.652,45.486,43.32,41.154,38.988,36.822,34.656,32.49,30.324],"Midpoint\u2714":[65.038,62.537,60.035,57.534,55.032,52.531,50.029,47.528,45.026,42.525,40.023,37.522,35.021],"Midpoint":[54.146,52.063,49.98,47.898,45.815,43.733,41.65,39.568,37.485,35.403,33.32,31.238,29.155],"Center\u2714":[52.07,50.067,48.064,46.062,44.059,42.056,40.054,38.051,36.048,34.046,32.043,30.04,28.038],"Center":[41.177,39.594,38.01,36.426,34.842,33.259,31.675,30.091,28.507,26.924,25.34,23.756,22.172],"Intersection\u2714":[84.576,81.323,78.07,74.817,71.564,68.312,65.059,61.806,58.553,55.3,52.047,48.794,45.541],"Intersection":[73.684,70.85,68.016,65.182,62.348,59.514,56.68,53.846,51.012,48.178,45.344,42.51,39.676],"Quadrant\u2714":[68.675,66.034,63.393,60.751,58.11,55.469,52.827,50.186,47.544,44.903,42.262,39.62,36.979],"Quadrant":[57.783,55.56,53.338,51.115,48.893,46.671,44.448,42.226,40.003,37.781,35.559,33.336,31.114],"Perpendicular\u2714":[97.589,93.835,90.082,86.329,82.575,78.822,75.068,71.315,67.562,63.808,60.055,56.301,52.548],"Perpendicular":[86.696,83.362,80.027,76.693,73.358,70.024,66.689,63.355,60.021,56.686,53.352,50.017,46.683],"Tangent\u2714":[60.48,58.154,55.828,53.502,51.176,48.85,46.523,44.197,41.871,39.545,37.219,34.893,32.566],"Tangent":[49.588,47.681,45.773,43.866,41.959,40.052,38.145,36.237,34.33,32.423,30.516,28.608,26.701],"Nearest\u2716":[58.589,56.335,54.082,51.829,49.575,47.322,45.068,42.815,40.562,38.308,36.055,33.801,31.548],"Nearest":[47.696,45.862,44.027,42.193,40.358,38.524,36.689,34.855,33.021,31.186,29.352,27.517,25.683],"Stakeout (Az & Dist)":[124.23,119.452,114.674,109.896,105.118,100.34,95.562,90.783,86.005,81.227,76.449,71.671,66.893],"Stakeout (Angle & Dist)":[144.454,138.898,133.342,127.786,122.23,116.674,111.118,105.562,100.006,94.45,88.895,83.339,77.783],"Stakeout (Delta dE,dN)":[140.125,134.735,129.346,123.956,118.567,113.177,107.788,102.399,97.009,91.62,86.23,80.841,75.452],"Stakeout (Offset 2-Pts)":[140.131,134.741,129.352,123.962,118.572,113.183,107.793,102.403,97.014,91.624,86.234,80.845,75.455],"Stakeout (Line Sta/Off)":[140.118,134.729,129.34,123.951,118.562,113.172,107.783,102.394,97.005,91.616,86.227,80.837,75.448],"Offset by Interval (Sta)":[138.696,133.362,128.027,122.693,117.358,112.024,106.689,101.355,96.021,90.686,85.352,80.017,74.683],"Offset by Target Area":[131.238,126.19,121.143,116.095,111.047,106,100.952,95.905,90.857,85.809,80.762,75.714,70.667],"Perp Drop Pt on Line":[129.283,124.31,119.338,114.365,109.393,104.421,99.448,94.476,89.503,84.531,79.559,74.586,69.614],"Station & Offset Query":[139.407,134.045,128.684,123.322,117.96,112.598,107.236,101.875,96.513,91.151,85.789,80.427,75.065],"Divide Line (Equal)":[117.013,112.512,108.012,103.511,99.011,94.51,90.01,85.509,81.009,76.508,72.008,67.507,63.007],"Line-Line Intersect":[115.578,111.133,106.688,102.242,97.797,93.352,88.906,84.461,80.016,75.57,71.125,66.68,62.234],"2-Point Resection":[109.795,105.573,101.35,97.127,92.904,88.681,84.458,80.235,76.012,71.789,67.566,63.344,59.121],"Z-Interpolate":[78.724,75.696,72.668,69.64,66.612,63.584,60.557,57.529,54.501,51.473,48.445,45.417,42.39],"\ud83d\uddfa\ufe0fZone: UTM 35N":[112.435,108.11,103.786,99.461,95.137,90.813,86.488,82.164,77.84,73.515,69.191,64.866,60.542],"\ud83d\uddfa\ufe0f":[17.823,17.138,16.452,15.766,15.081,14.395,13.71,13.025,12.339,11.654,10.968,10.282,9.597],"Zone: UTM 35N":[94.612,90.973,87.334,83.695,80.056,76.417,72.778,69.139,65.5,61.862,58.223,54.584,50.945],"GPS On-Off\u2716":[83.11,79.913,76.717,73.52,70.324,67.127,63.931,60.734,57.538,54.341,51.145,47.948,44.751],"GPS On-Off":[72.217,69.44,66.662,63.885,61.107,58.329,55.552,52.774,49.997,47.219,44.441,41.664,38.886],"Save GPS Point":[97.532,93.781,90.029,86.278,82.527,78.776,75.024,71.273,67.522,63.771,60.02,56.268,52.517],"\ud83d\udd22Readings: 1":[83.434,80.225,77.016,73.807,70.598,67.389,64.18,60.971,57.762,54.553,51.344,48.135,44.926],"Readings: 1":[73.684,70.85,68.016,65.182,62.348,59.514,56.68,53.846,51.012,48.178,45.344,42.51,39.676],"Go to my location":[109.783,105.56,101.338,97.115,92.893,88.671,84.448,80.226,76.003,71.781,67.559,63.336,59.114],"GPS Test":[56.831,54.645,52.459,50.273,48.087,45.902,43.716,41.53,39.344,37.158,34.973,32.787,30.601],"\ud83c\udf9a\ufe0fMin accuracy: OFF":[123.861,119.097,114.333,109.569,104.805,100.042,95.278,90.514,85.75,80.986,76.222,71.458,66.694],"\ud83c\udf9a\ufe0f":[7.553,7.263,6.972,6.681,6.391,6.1,5.81,5.52,5.229,4.939,4.648,4.357,4.067],"Min accuracy: OFF":[116.308,111.835,107.361,102.888,98.415,93.941,89.468,84.994,80.521,76.048,71.574,67.101,62.627],"\u23f1\ufe0fAuto-record: OFF":[121.518,116.844,112.17,107.496,102.823,98.149,93.475,88.801,84.128,79.454,74.78,70.106,65.433],"\u23f1\ufe0f":[13.195,12.688,12.18,11.672,11.165,10.657,10.15,9.643,9.135,8.628,8.12,7.612,7.105],"Auto-record: OFF":[108.323,104.156,99.99,95.824,91.658,87.491,83.325,79.159,74.993,70.826,66.66,62.494,58.328],"Traverse":[53.492,51.434,49.377,47.32,45.262,43.205,41.147,39.09,37.033,34.975,32.918,30.861,28.803],"Leveling":[52.736,50.708,48.68,46.651,44.623,42.595,40.566,38.538,36.51,34.481,32.453,30.425,28.396],"Coord Converter":[103.289,99.316,95.344,91.371,87.398,83.426,79.453,75.48,71.508,67.535,63.563,59.59,55.617],"New":[26.73,25.702,24.674,23.646,22.618,21.59,20.562,19.533,18.505,17.477,16.449,15.421,14.393],"Open":[33.224,31.946,30.668,29.39,28.112,26.834,25.557,24.279,23.001,21.723,20.445,19.167,17.89],"Drawings":[58.513,56.262,54.012,51.761,49.511,47.26,45.01,42.759,40.509,38.258,36.008,33.757,31.507],"Save":[30.361,29.193,28.025,26.858,25.69,24.522,23.354,22.187,21.019,19.851,18.684,17.516,16.348],"Save As":[50.591,48.645,46.699,44.753,42.808,40.862,38.916,36.97,35.024,33.079,31.133,29.187,27.241],"Rename Project":[98.262,94.482,90.703,86.924,83.145,79.365,75.586,71.807,68.027,64.248,60.469,56.689,52.91],"Export Board PDF":[111.954,107.648,103.342,99.036,94.73,90.424,86.118,81.812,77.506,73.2,68.895,64.589,60.283],"Board Info":[64.994,62.494,59.994,57.494,54.995,52.495,49.995,47.495,44.996,42.496,39.996,37.496,34.997],"Layers & Selection":[116.327,111.853,107.379,102.905,98.431,93.957,89.482,85.008,80.534,76.06,71.586,67.112,62.638],"Labels\u2714":[52.076,50.073,48.07,46.067,44.064,42.062,40.059,38.056,36.053,34.05,32.047,30.044,28.041],"Labels":[41.184,39.6,38.016,36.432,34.848,33.264,31.68,30.096,28.512,26.928,25.344,23.76,22.176],"Label Fields":[75.131,72.241,69.352,66.462,63.572,60.683,57.793,54.903,52.014,49.124,46.234,43.345,40.455],"Pick Points":[70.078,67.383,64.688,61.992,59.297,56.602,53.906,51.211,48.516,45.82,43.125,40.43,37.734],"Boundary":[60.671,58.337,56.004,53.67,51.337,49.003,46.67,44.336,42.003,39.669,37.336,35.002,32.669],"Multiple Parcels":[98.979,95.172,91.365,87.558,83.751,79.945,76.138,72.331,68.524,64.717,60.91,57.103,53.296],"Area of Selected":[101.874,97.955,94.037,90.119,86.201,82.282,78.364,74.446,70.528,66.61,62.691,58.773,54.855],"Subtract Areas":[92.479,88.922,85.365,81.808,78.251,74.695,71.138,67.581,64.024,60.467,56.91,53.353,49.796],"Area by Coordinates":[127.144,122.253,117.363,112.473,107.583,102.693,97.803,92.913,88.022,83.132,78.242,73.352,68.462],"Parcel Table":[75.632,72.723,69.814,66.906,63.997,61.088,58.179,55.27,52.361,49.452,46.543,43.634,40.725],"Height / Depth: OFF":[122.04,117.346,112.652,107.958,103.265,98.571,93.877,89.183,84.489,79.795,75.102,70.408,65.714],"Grid Volumes":[83.554,80.341,77.127,73.913,70.7,67.486,64.272,61.059,57.845,54.632,51.418,48.204,44.991],"End Area Volumes":[113.902,109.521,105.141,100.76,96.379,91.998,87.617,83.236,78.855,74.475,70.094,65.713,61.332]},"800":{"v3429":[19.465,27.808,36.15],"\u0641\u062a\u062d":[9.977,14.253,18.529],"\u0627\u0633\u062a\u064a\u0631\u0627\u062f":[20.959,29.941,38.924],"\u062a\u0635\u062f\u064a\u0631":[17.503,25.005,32.506],"\u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a":[21.106,30.151,39.197],"\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[27.385,39.121,50.857],"\u0645\u0633\u0627\u0639\u062f\u0629":[23.646,33.779,43.913],"\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[24.196,34.565,44.935],"\u0627\u0644\u0643\u0644":[13.245,18.921,24.597],"0.000m":[23.741,33.916,44.091],"\u0645\u0644\u0641\u0645\u0644\u0641":[23.218,33.169,43.12],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[49.092,70.132,91.171],"\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a":[46.324,66.177,86.03],"Z35N":[17.117,24.453,31.789],"\u2b1a\nSelect":[29.183,41.689,54.196],"\u2b1a":[6.614,9.448,12.283],"Select":[20.624,29.463,38.302],"Pan":[12.838,18.34,23.842],"Undo":[17.883,25.547,33.211],"Redo":[17.5,25,32.5],"Zoom All":[29.941,42.773,55.605],"Redraw":[25.286,36.123,46.96],"\u2316":[5.25,7.5,9.75],"GPS: OFF":[33.055,47.222,61.388],"ID POINT":[30.334,43.335,56.335],"DIST":[15.945,22.778,29.612],"\u062a\u062d\u0631\u064a\u0643: \u0627\u0633\u062d\u0628 \u0644\u062a\u062d\u0631\u064a\u0643 \u0627\u0644\u0639\u0631\u0636. \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0639\u0646\u0635\u0631 \u0644\u062a\u062d\u062f\u064a\u062f\u0647.":[165.655,236.65,307.646],"\u0625\u0646\u0647\u0627\u0621":[12.544,17.92,23.296],"\u0625\u0644\u063a\u0627\u0621":[12.879,18.398,23.918],"\u2715":[5.865,8.379,10.893],"\u0645\u0633\u0627\u0641\u0629+Az":[31.869,45.527,59.186],"\u0394 E/N":[18.645,26.636,34.626],"E , N":[15.559,22.227,28.895],"\u2713":[5.865,8.379,10.893],"Dist+Az / E,N":[43.371,61.958,80.545],"\ud83d\udcc2":[5.25,7.5,9.75],"\u2b07":[5.865,8.379,10.893],"\u2b06":[5.865,8.379,10.893],"\ud83d\udcbe":[5.25,7.5,9.75],"\u2699":[6.275,8.965,11.654],"\u27f3":[5.865,8.379,10.893],"\ud83d\udcf1":[5.25,7.5,9.75],"\u23fb":[6.258,8.94,11.622],"\ud83d\uddc2":[7.714,11.02,14.326],"\ud83c\udff7":[7.798,11.14,14.482],"\ud83e\uddf2Snap":[22.364,31.948,41.533],"\ud83e\uddf2":[5.25,7.5,9.75],"\ud83d\uddc2\u0627\u0644\u0637\u0628\u0642\u0627\u062a":[31.91,45.585,59.261],"\ud83d\udd0d\u0639\u0631\u0636 \u0627\u0644\u0643\u0644":[38.439,54.913,71.387],"\ud83d\udd0d":[6.748,9.64,12.532],"0.0\u0627\u0644\u062f\u0642\u0629":[24.582,35.117,45.652],"0.0":[9.731,13.901,18.072],"\u25c0":[5.383,7.69,9.998],"\u25bc":[6.928,9.897,12.867],"ORTHO\u0639\u0645\u0648\u062f\u064a":[45.712,65.303,84.894],"ORTHO":[25.276,36.108,46.941],"Draw":[17.117,24.453,31.789],"Edit":[13.221,18.887,24.553],"Measure":[28.403,40.576,52.749],"\u0627\u0644\u0645\u0633\u0627\u062d\u0629":[24.582,35.117,45.652],"COGO":[21.39,30.557,39.724],"Field":[16.334,23.335,30.335],"GPS":[14.783,21.118,27.454],"\u00ab":[3.893,5.562,7.23],"\u00bb":[3.893,5.562,7.23],"\ud83c\udfe0\nHome":[29.373,41.962,54.55],"\ud83c\udfe0":[7.98,11.4,14.82],"Home":[19.448,27.783,36.118],"\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[24.11,34.443,44.776],"Points":[21.39,30.557,39.724],"Snap":[17.114,24.448,31.783],"GPS Options":[43.169,61.67,80.171],"Data":[15.172,21.675,28.177],"Layers":[22.572,32.246,41.92],"Area":[15.565,22.236,28.907],"\u21ba UNDO":[28.42,40.601,52.781],"REDO \u21bb":[28.034,40.049,52.063],"Node / \u0639\u0642\u062f\u0629":[38.394,54.849,71.303],"\u2714":[5.865,8.379,10.893],"Endpoint / \u0646\u0647\u0627\u064a\u0629":[49.167,70.239,91.311],"Midpoint / \u0645\u0646\u062a\u0635\u0641":[56.28,80.4,104.521],"Center / \u0645\u0631\u0643\u0632":[42.813,61.162,79.511],"Intersection / \u062a\u0642\u0627\u0637\u0639":[62.429,89.185,115.94],"Quadrant / \u0631\u0628\u0639":[46.002,65.718,85.433],"Perpendicular / \u0639\u0645\u0648\u062f\u064a":[72.953,104.219,135.484],"Tangent / \u0645\u0645\u0627\u0633":[51.01,72.871,94.732],"Nearest / \u0623\u0642\u0631\u0628":[47.26,67.515,87.769],"\u0645\u0646 \u063a\u064a\u0631 \u0627\u0633\u0645":[35.072,50.103,65.133],"Enter":[17.893,25.562,33.23],"Color":[18.276,26.108,33.941],"A\na\nSize":[26.845,38.35,49.854],"Size":[14.007,20.01,26.013],"Text":[13.874,19.819,25.765],"\ud83c\udfe0Home\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629":[51.539,73.627,95.715],"Survey":[23.348,33.354,43.361],"\u062a\u062d\u062f\u064a\u062b\n\u062a\u062d\u062f\u064a\u062b":[39.871,56.958,74.045],"\u062a\u062d\u062f\u064a\u062b":[18.963,27.09,35.217],"\u0645\u0644\u0641\n\u0645\u0644\u0641":[28.571,40.815,53.06],"\u0645\u0644\u0641":[13.313,19.019,24.724],"\u25a6":[6.614,9.448,12.283],"Recent":[23.341,33.345,43.348],"Favorites":[31.124,44.463,57.802],"All":[8.945,12.778,16.612],"AR":[10.11,14.443,18.776],"\uff0b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629":[42.01,60.015,78.019],"Open File":[31.893,45.562,59.23],"New Folder":[37.728,53.896,70.065],"\uff0b":[7,10,13],"\u0627\u0644\u0645\u0644\u0641\u0627\u062a":[22.706,32.437,42.167],"\u0645\u0644\u0627\u062d\u0638\u0627\u062a":[26.718,38.169,49.62],"Point (Pick / E,N,Z)":[62.228,88.896,115.565],"Line (2-Pts / Snap)":[61.062,87.231,113.401],"Polyline":[26.841,38.345,49.848],"Rectangle (2-Pts)":[57.179,81.685,106.19],"Rotated Rect (3-Pts)":[66.896,95.566,124.236],"Circle (Center+R)":[57.377,81.968,106.558],"Circle (2-Pts Dia)":[56.017,80.024,104.032],"Arc (3-Pts)":[35.396,50.566,65.736],"Offset (Parallel)":[51.738,73.911,96.084],"Leader Note":[40.455,57.793,75.131],"Text\u203a":[16.205,23.149,30.094],"\u203a":[2.331,3.33,4.329],"\u2715Close":[24.927,35.61,46.293],"Close":[19.062,27.231,35.401],"\ud83d\udd22Precision (decimals)":[73.333,104.761,136.189],"\ud83d\udd22":[5.25,7.5,9.75],"Precision (decimals)":[68.083,97.261,126.439],"Move Item":[34.231,48.901,63.572],"Copy":[17.5,25,32.5],"Rotate":[21.779,31.113,40.447],"Mirror":[20.224,28.892,37.559],"Scale":[18.293,26.133,33.973],"Modify Point (E,N,Z)":[66.49,94.985,123.481],"Delete Item / ID Tag":[64.053,91.504,118.955],"\u26d3Join":[19.367,27.667,35.967],"\u26d3":[4.977,7.11,9.243],"Join":[14.39,20.557,26.724],"Trim Line":[31.117,44.453,57.789],"Extend Line":[39.672,56.675,73.677],"2D Dist & Azimuth":[60.669,86.67,112.671],"3D Slope Dist & %":[60.29,86.128,111.966],"Chainage (Cumul)":[59.89,85.557,111.224],"Angle (3-Pts DMS)":[60.669,86.67,112.671],"Perp Dist to Line":[55.617,79.453,103.289],"Import Points":[45.11,64.443,83.776],"Export Points":[45.503,65.005,84.506],"Point Table":[37.205,53.149,69.094],"Paste":[18.679,26.685,34.69],"Check Duplicates":[58.355,83.364,108.374],"\u25cfPoint Size (PDSIZE)":[69.566,99.38,129.194],"\u25cf":[4.228,6.04,7.852],"Point Size (PDSIZE)":[65.338,93.34,121.342],"Save Points":[39.683,56.689,73.696],"Ortho (F8)\u2716":[39.693,56.704,73.715],"Ortho (F8)":[33.828,48.325,62.823],"\u2716":[5.865,8.379,10.893],"LWT line weights\u2716":[62.645,89.492,116.34],"LWT line weights":[56.779,81.113,105.447],"Auto-Snap\u2716":[41.248,58.926,76.604],"Auto-Snap":[35.383,50.547,65.711],"Node\u2714":[23.365,33.379,43.393],"Node":[17.5,25,32.5],"Endpoint\u2714":[36.189,51.699,67.209],"Endpoint":[30.324,43.32,56.316],"Midpoint\u2714":[35.021,50.029,65.038],"Midpoint":[29.155,41.65,54.146],"Center\u2714":[28.038,40.054,52.07],"Center":[22.172,31.675,41.177],"Intersection\u2714":[45.541,65.059,84.576],"Intersection":[39.676,56.68,73.684],"Quadrant\u2714":[36.979,52.827,68.675],"Quadrant":[31.114,44.448,57.783],"Perpendicular\u2714":[52.548,75.068,97.589],"Perpendicular":[46.683,66.689,86.696],"Tangent\u2714":[32.566,46.523,60.48],"Tangent":[26.701,38.145,49.588],"Nearest\u2716":[31.548,45.068,58.589],"Nearest":[25.683,36.689,47.696],"Stakeout (Az & Dist)":[66.893,95.562,124.23],"Stakeout (Angle & Dist)":[77.783,111.118,144.454],"Stakeout (Delta dE,dN)":[75.452,107.788,140.125],"Stakeout (Offset 2-Pts)":[75.455,107.793,140.131],"Stakeout (Line Sta/Off)":[75.448,107.783,140.118],"Offset by Interval (Sta)":[74.683,106.689,138.696],"Offset by Target Area":[70.667,100.952,131.238],"Perp Drop Pt on Line":[69.614,99.448,129.283],"Station & Offset Query":[75.065,107.236,139.407],"Divide Line (Equal)":[63.007,90.01,117.013],"Line-Line Intersect":[62.234,88.906,115.578],"2-Point Resection":[59.121,84.458,109.795],"Z-Interpolate":[42.39,60.557,78.724],"\ud83d\uddfa\ufe0fZone: UTM 35N":[60.542,86.488,112.435],"\ud83d\uddfa\ufe0f":[9.597,13.71,17.823],"Zone: UTM 35N":[50.945,72.778,94.612],"GPS On-Off\u2716":[44.751,63.931,83.11],"GPS On-Off":[38.886,55.552,72.217],"Save GPS Point":[52.517,75.024,97.532],"\ud83d\udd22Readings: 1":[44.926,64.18,83.434],"Readings: 1":[39.676,56.68,73.684],"Go to my location":[59.114,84.448,109.783],"GPS Test":[30.601,43.716,56.831],"\ud83c\udf9a\ufe0fMin accuracy: OFF":[66.694,95.278,123.861],"\ud83c\udf9a\ufe0f":[4.067,5.81,7.553],"Min accuracy: OFF":[62.627,89.468,116.308],"\u23f1\ufe0fAuto-record: OFF":[65.433,93.475,121.518],"\u23f1\ufe0f":[7.105,10.15,13.195],"Auto-record: OFF":[58.328,83.325,108.323],"Traverse":[28.803,41.147,53.492],"Leveling":[28.396,40.566,52.736],"Coord Converter":[55.617,79.453,103.289],"New":[14.393,20.562,26.73],"Open":[17.89,25.557,33.224],"Drawings":[31.507,45.01,58.513],"Save":[16.348,23.354,30.361],"Save As":[27.241,38.916,50.591],"Rename Project":[52.91,75.586,98.262],"Export Board PDF":[60.283,86.118,111.954],"Board Info":[34.997,49.995,64.994],"Layers & Selection":[62.638,89.482,116.327],"Labels\u2714":[28.041,40.059,52.076],"Labels":[22.176,31.68,41.184],"Label Fields":[40.455,57.793,75.131],"Pick Points":[37.734,53.906,70.078],"Boundary":[32.669,46.67,60.671],"Multiple Parcels":[53.296,76.138,98.979],"Area of Selected":[54.855,78.364,101.874],"Subtract Areas":[49.796,71.138,92.479],"Area by Coordinates":[68.462,97.803,127.144],"Parcel Table":[40.725,58.179,75.632],"Height / Depth: OFF":[65.714,93.877,122.04],"Grid Volumes":[44.991,64.272,83.554],"End Area Volumes":[61.332,87.617,113.902]}};
  var SC_FITW = {"400":{"F":61.08,"M":83.3,"{":33.4,"\u06ed":0,"\u0645":61.91,"8":55.62,"D":72.22,"\u0628":94.14,"\u0629":52.39,"\u0650":0,"\u0661":53.71,"\u0662":53.71,"h":55.62,"\u0653":0,"m":83.3,"P":66.7,"\u064b":0,"U":72.22,"}":33.4,"J":50,"\u0634":122.07,"\u0665":53.71,"A":66.7,"\u06da":0,"k":50,"a":55.62,"0":55.62,"g":55.62,";":27.78,"&":66.7,"\u0643":82.42,"\u0649":78.27,"\u064a":78.27,"W":94.38,"w":72.22,"\u0660":53.71,"\u0639":59.67,"R":72.22,"\u06e5":20.5,"\u0637":92.48,"\u06d9":0,"\u0624":48.29,"!":27.78,"]":27.78,"\u0663":53.71,"\u06e6":28.7,"\u0654":0,"\u06d7":0,"@":101.51,"\u0631":48.29,"=":58.4,"-":33.3,"\ufdfa":121.7,"p":55.62,"\"":35.5,"(":33.3,"d":55.62,"\u0623":27.78,"\u06e2":0,"X":66.7,"\u06df":0,"\u0671":28.9,")":33.3,"\u0626":78.27,"+":58.4,"\u0641":103.66,"O":77.78,"3":55.62,".":27.78,"\u06db":0,"|":25.98,"\u062c":64.55,"\u0667":53.71,"\u064e":0,"6":55.62,"\u0627":27.78,"\u0651":0,"[":27.78,"7":55.62,"\u066b":32.47,"%":88.92,"<":58.4,"\u0622":27.78,"q":55.62,"b":55.62,"\u0670":0,"\u064f":0,"j":22.22,"t":27.78,"\u062a":94.14,"9":55.62,"\u06f0":53.71,"\u064d":0,"'":19.09,"x":50,"\u0642":77.59,"Y":66.7,"i":22.22,"r":33.3,"\u06cc":78.27,"\u0648":48.29,"\u06f3":53.71,"$":55.62,"K":66.7,"c":50,"\u062e":64.55,",":27.78,"E":66.7,"y":50,"\u06f5":53.71,"S":66.7,"?":55.62,"H":72.22,"B":66.7,"\u0664":53.71,"\u0638":92.48,"\u06de":108.4,"z":50,"V":66.7,"\u060c":32.28,"\u064c":0,"5":55.62,"L":55.62,"\u0668":53.71,"\u0646":73.44,"Z":61.08,"_":55.62,"\u06f4":53.71,"\u062f":44.53," ":27.78,"f":27.78,"u":55.62,"\u0644":72.66,"\u0625":27.78,"n":55.62,"\u0666":53.71,"\u0630":44.53,"~":58.4,"\u0633":122.07,"\u0632":48.29,"4":55.62,"\u06f8":53.71,"\u0640":29.3,"\u062b":94.14,"\u061b":31.79,"/":27.78,"2":55.62,"#":55.62,"`":33.3,"Q":77.78,"l":22.22,"\u0647":52.39,"\u06e9":60,"\u06d6":0,"\u06f6":53.71,"\u06f2":53.71,"\u061f":53.08,"\u0621":47.02,"\u06f1":53.71,"I":27.78,"o":55.62,"\u063a":59.67,"\u062d":64.55,"1":55.62,"^":46.92,"\u0635":120.9,"T":61.08,"\u0652":0,"G":77.78,"e":55.62,">":58.4,":":27.78,"\\":27.78,"\u0669":53.71,"\u0636":120.9,"*":38.92,"N":72.22,"s":50,"\u06f7":53.71,"v":50,"C":72.22,"\u06f9":53.71},"600":{"F":61.08,"M":83.3,"{":38.92,"\u06ed":0,"\u0645":61.91,"8":55.62,"D":72.22,"\u0628":94.14,"\u0629":52.39,"\u0650":0,"\u0661":53.71,"\u0662":53.71,"h":61.08,"\u0653":0,"m":88.92,"P":66.7,"\u064b":0,"U":72.22,"}":38.92,"J":55.62,"\u0634":122.07,"\u0665":53.71,"A":72.22,"\u06da":0,"k":55.62,"a":55.62,"0":55.62,"g":61.08,";":33.3,"&":72.22,"\u0643":82.42,"\u0649":78.27,"\u064a":78.27,"W":94.38,"w":77.78,"\u0660":53.71,"\u0639":59.67,"R":72.22,"\u06e5":20.5,"\u0637":92.48,"\u06d9":0,"\u0624":48.29,"!":33.3,"]":33.3,"\u0663":53.71,"\u06e6":28.7,"\u0654":0,"\u06d7":0,"@":97.51,"\u0631":48.29,"=":58.4,"-":33.3,"\ufdfa":121.7,"p":61.08,"\"":47.41,"(":33.3,"d":61.08,"\u0623":27.78,"\u06e2":0,"X":66.7,"\u06df":0,"\u0671":28.9,")":33.3,"\u0626":78.27,"+":58.4,"\u0641":103.66,"O":77.78,"3":55.62,".":27.78,"\u06db":0,"|":27.98,"\u062c":64.55,"\u0667":53.71,"\u064e":0,"6":55.62,"\u0627":27.78,"\u0651":0,"[":33.3,"7":55.62,"\u066b":32.47,"%":88.92,"<":58.4,"\u0622":27.78,"q":61.08,"b":61.08,"\u0670":0,"\u064f":0,"j":27.78,"t":33.3,"\u062a":94.14,"9":55.62,"\u06f0":53.71,"\u064d":0,"'":23.78,"x":55.62,"\u0642":77.59,"Y":66.7,"i":27.78,"r":38.92,"\u06cc":78.27,"\u0648":48.29,"\u06f3":53.71,"$":55.62,"K":72.22,"c":55.62,"\u062e":64.55,",":27.78,"E":66.7,"y":55.62,"\u06f5":53.71,"S":66.7,"?":61.08,"H":72.22,"B":72.22,"\u0664":53.71,"\u0638":92.48,"\u06de":108.4,"z":50,"V":66.7,"\u060c":32.28,"\u064c":0,"5":55.62,"L":61.08,"\u0668":53.71,"\u0646":73.44,"Z":61.08,"_":55.62,"\u06f4":53.71,"\u062f":44.53," ":27.78,"f":33.3,"u":61.08,"\u0644":72.66,"\u0625":27.78,"n":61.08,"\u0666":53.71,"\u0630":44.53,"~":58.4,"\u0633":122.07,"\u0632":48.29,"4":55.62,"\u06f8":53.71,"\u0640":29.3,"\u062b":94.14,"\u061b":31.79,"/":27.78,"2":55.62,"#":55.62,"`":33.3,"Q":77.78,"l":27.78,"\u0647":52.39,"\u06e9":60,"\u06d6":0,"\u06f6":53.71,"\u06f2":53.71,"\u061f":53.08,"\u0621":47.02,"\u06f1":53.71,"I":27.78,"o":61.08,"\u063a":59.67,"\u062d":64.55,"1":55.62,"^":58.4,"\u0635":120.9,"T":61.08,"\u0652":0,"G":77.78,"e":55.62,">":58.4,":":33.3,"\\":27.78,"\u0669":53.71,"\u0636":120.9,"*":38.92,"N":72.22,"s":55.62,"\u06f7":53.71,"v":55.62,"C":72.22,"\u06f9":53.71},"700":{"F":61.08,"M":83.3,"{":38.92,"\u06ed":0,"\u0645":61.91,"8":55.62,"D":72.22,"\u0628":94.14,"\u0629":52.39,"\u0650":0,"\u0661":53.71,"\u0662":53.71,"h":61.08,"\u0653":0,"m":88.92,"P":66.7,"\u064b":0,"U":72.22,"}":38.92,"J":55.62,"\u0634":122.07,"\u0665":53.71,"A":72.22,"\u06da":0,"k":55.62,"a":55.62,"0":55.62,"g":61.08,";":33.3,"&":72.22,"\u0643":82.42,"\u0649":78.27,"\u064a":78.27,"W":94.38,"w":77.78,"\u0660":53.71,"\u0639":59.67,"R":72.22,"\u06e5":20.5,"\u0637":92.48,"\u06d9":0,"\u0624":48.29,"!":33.3,"]":33.3,"\u0663":53.71,"\u06e6":28.7,"\u0654":0,"\u06d7":0,"@":97.51,"\u0631":48.29,"=":58.4,"-":33.3,"\ufdfa":121.7,"p":61.08,"\"":47.41,"(":33.3,"d":61.08,"\u0623":27.78,"\u06e2":0,"X":66.7,"\u06df":0,"\u0671":28.9,")":33.3,"\u0626":78.27,"+":58.4,"\u0641":103.66,"O":77.78,"3":55.62,".":27.78,"\u06db":0,"|":27.98,"\u062c":64.55,"\u0667":53.71,"\u064e":0,"6":55.62,"\u0627":27.78,"\u0651":0,"[":33.3,"7":55.62,"\u066b":32.47,"%":88.92,"<":58.4,"\u0622":27.78,"q":61.08,"b":61.08,"\u0670":0,"\u064f":0,"j":27.78,"t":33.3,"\u062a":94.14,"9":55.62,"\u06f0":53.71,"\u064d":0,"'":23.78,"x":55.62,"\u0642":77.59,"Y":66.7,"i":27.78,"r":38.92,"\u06cc":78.27,"\u0648":48.29,"\u06f3":53.71,"$":55.62,"K":72.22,"c":55.62,"\u062e":64.55,",":27.78,"E":66.7,"y":55.62,"\u06f5":53.71,"S":66.7,"?":61.08,"H":72.22,"B":72.22,"\u0664":53.71,"\u0638":92.48,"\u06de":108.4,"z":50,"V":66.7,"\u060c":32.28,"\u064c":0,"5":55.62,"L":61.08,"\u0668":53.71,"\u0646":73.44,"Z":61.08,"_":55.62,"\u06f4":53.71,"\u062f":44.53," ":27.78,"f":33.3,"u":61.08,"\u0644":72.66,"\u0625":27.78,"n":61.08,"\u0666":53.71,"\u0630":44.53,"~":58.4,"\u0633":122.07,"\u0632":48.29,"4":55.62,"\u06f8":53.71,"\u0640":29.3,"\u062b":94.14,"\u061b":31.79,"/":27.78,"2":55.62,"#":55.62,"`":33.3,"Q":77.78,"l":27.78,"\u0647":52.39,"\u06e9":60,"\u06d6":0,"\u06f6":53.71,"\u06f2":53.71,"\u061f":53.08,"\u0621":47.02,"\u06f1":53.71,"I":27.78,"o":61.08,"\u063a":59.67,"\u062d":64.55,"1":55.62,"^":58.4,"\u0635":120.9,"T":61.08,"\u0652":0,"G":77.78,"e":55.62,">":58.4,":":33.3,"\\":27.78,"\u0669":53.71,"\u0636":120.9,"*":38.92,"N":72.22,"s":55.62,"\u06f7":53.71,"v":55.62,"C":72.22,"\u06f9":53.71},"800":{"F":61.08,"M":83.3,"{":38.92,"\u06ed":0,"\u0645":61.91,"8":55.62,"D":72.22,"\u0628":94.14,"\u0629":52.39,"\u0650":0,"\u0661":53.71,"\u0662":53.71,"h":61.08,"\u0653":0,"m":88.92,"P":66.7,"\u064b":0,"U":72.22,"}":38.92,"J":55.62,"\u0634":122.07,"\u0665":53.71,"A":72.22,"\u06da":0,"k":55.62,"a":55.62,"0":55.62,"g":61.08,";":33.3,"&":72.22,"\u0643":82.42,"\u0649":78.27,"\u064a":78.27,"W":94.38,"w":77.78,"\u0660":53.71,"\u0639":59.67,"R":72.22,"\u06e5":20.5,"\u0637":92.48,"\u06d9":0,"\u0624":48.29,"!":33.3,"]":33.3,"\u0663":53.71,"\u06e6":28.7,"\u0654":0,"\u06d7":0,"@":97.51,"\u0631":48.29,"=":58.4,"-":33.3,"\ufdfa":121.7,"p":61.08,"\"":47.41,"(":33.3,"d":61.08,"\u0623":27.78,"\u06e2":0,"X":66.7,"\u06df":0,"\u0671":28.9,")":33.3,"\u0626":78.27,"+":58.4,"\u0641":103.66,"O":77.78,"3":55.62,".":27.78,"\u06db":0,"|":27.98,"\u062c":64.55,"\u0667":53.71,"\u064e":0,"6":55.62,"\u0627":27.78,"\u0651":0,"[":33.3,"7":55.62,"\u066b":32.47,"%":88.92,"<":58.4,"\u0622":27.78,"q":61.08,"b":61.08,"\u0670":0,"\u064f":0,"j":27.78,"t":33.3,"\u062a":94.14,"9":55.62,"\u06f0":53.71,"\u064d":0,"'":23.78,"x":55.62,"\u0642":77.59,"Y":66.7,"i":27.78,"r":38.92,"\u06cc":78.27,"\u0648":48.29,"\u06f3":53.71,"$":55.62,"K":72.22,"c":55.62,"\u062e":64.55,",":27.78,"E":66.7,"y":55.62,"\u06f5":53.71,"S":66.7,"?":61.08,"H":72.22,"B":72.22,"\u0664":53.71,"\u0638":92.48,"\u06de":108.4,"z":50,"V":66.7,"\u060c":32.28,"\u064c":0,"5":55.62,"L":61.08,"\u0668":53.71,"\u0646":73.44,"Z":61.08,"_":55.62,"\u06f4":53.71,"\u062f":44.53," ":27.78,"f":33.3,"u":61.08,"\u0644":72.66,"\u0625":27.78,"n":61.08,"\u0666":53.71,"\u0630":44.53,"~":58.4,"\u0633":122.07,"\u0632":48.29,"4":55.62,"\u06f8":53.71,"\u0640":29.3,"\u062b":94.14,"\u061b":31.79,"/":27.78,"2":55.62,"#":55.62,"`":33.3,"Q":77.78,"l":27.78,"\u0647":52.39,"\u06e9":60,"\u06d6":0,"\u06f6":53.71,"\u06f2":53.71,"\u061f":53.08,"\u0621":47.02,"\u06f1":53.71,"I":27.78,"o":61.08,"\u063a":59.67,"\u062d":64.55,"1":55.62,"^":58.4,"\u0635":120.9,"T":61.08,"\u0652":0,"G":77.78,"e":55.62,">":58.4,":":33.3,"\\":27.78,"\u0669":53.71,"\u0636":120.9,"*":38.92,"N":72.22,"s":55.62,"\u06f7":53.71,"v":55.62,"C":72.22,"\u06f9":53.71}};
  var SC_FITW_D = 0.62;
  var __fitMem = {};
  function _fitWt(cs) { var w = String((cs && cs.fontWeight) || '400'); if (w === 'bold') w = '700'; return w; }
  /* v3447: Chrome's mobile text autosizing (font boosting) inflated the dock/ribbon labels ~20% above the size the code
     wrote - getComputedStyle said 12.5 px while the drawn ink of "Undo" measured 33 px in a 34 px button at 360, which is
     why every fitting pass said the label fits and the 3x image showed the glyphs on the border. Autosizing off for the
     bars; the sizes the fitting code writes are then the sizes that are drawn. */
  try {
    var _tsa = document.createElement('style');
    _tsa.textContent = 'html, body, button, .sc-tb, .sc-dk, .sc-tb-lb, .sc-dk-lb, .top-ribbon, #scDock, #scTopbar, .fab-container { -webkit-text-size-adjust: 100% !important; text-size-adjust: 100% !important; }' +
      /* v3447: the ribbon button is 37 px tall and the icon takes 17; the English line and the Arabic line have to share the
         remaining ~18 px. The Arabic line is drawn at 60% of the English size and both then fit, instead of the Arabic line
         being cut by the bottom border. */
      '.sc-tb::after, .sc-tb-lb::after, .sc-dk::after, .sc-dk-lb::after, .sc-tb-lb[data-ar]::after, .sc-dk-lb[data-ar]::after, html body .sc-tb-lb[data-ar]::after, html body .sc-dk-lb[data-ar]::after { font-size: 9px !important; line-height: 1.05 !important; }' +
      /* v3447 (the last 4 px): the label rendered 18.5 px tall at a 7 px font - 9.25 px per line, i.e. an inherited
         line-height of 1.32 was winning over the 1.05 the pass writes, and that pushed the Arabic ink onto the clip line. */
      '.sc-tb-lb, .sc-dk-lb { line-height: 1 !important; }';
    document.head.appendChild(_tsa);
  } catch (e) {}
  function textW(t, f, cs) {
    var wt = _fitWt(cs), ex = SC_FITT[wt] ? SC_FITT[wt][t] : undefined;
    if (ex === undefined) { var e7 = SC_FITT['700'] || {}; ex = e7[t]; }
    var ls = parseFloat(cs && cs.letterSpacing);
    /* the width at 7 px and at 13 px is stored; canvas width grows linearly with the size, so the width at any size
       between them is one interpolation - the same number the canvas would have returned, without measuring it */
    if (ex !== undefined) {
      var w0;
      if (ex.length > 3) { var i13 = Math.round((13 - f) * 2); if (i13 < 0) i13 = 0; if (i13 > 12) i13 = 12; w0 = ex[i13]; }
      else if (f <= 10) w0 = ex[0] + (ex[1] - ex[0]) * (f - 7) / 3;
      else w0 = ex[1] + (ex[2] - ex[1]) * (f - 10) / 3;
      if (ls > 0) w0 += (t.length - 1) * ls;
      return w0;
    }
    var tab = SC_FITW[wt] || SC_FITW['700'] || SC_FITW['400'], w = 0;
    for (var i = 0; i < t.length; i++) { var ch = t.charAt(i), a = tab[ch]; if (a === undefined) a = (ch.charCodeAt(0) < 33) ? 0 : SC_FITW_D * 100; w += a; }
    w = w * f / 100; if (ls > 0) w += (t.length - 1) * ls;
    return w;
  }
  /* v3422: a write that does not change the value is a DOM mutation with no visible effect: it wakes every observer on the page,
     re-runs style invalidation and costs time. This writes only when the value or the priority really differs (pin() already did this). */
  function sv(el, k, v, pr) {
    if (!el || !el.style) return;
    /* v4109 (Main 10:42, measured: Color/Text alternated 9px <-> 11px every touch): a label the label-unification pass owns
       keeps its one size. Same final size the row settles on, one writer. */
    try { if (k === 'font-size' && el.dataset && el.dataset.scUnif === '1') return; } catch (_) { }
    /* v4110 (Main 10:46, measured: this pass wrote transform:none on Color/Size/Text every tick while the nudge below wrote
       translateY(-2px) - 11 writes each way in one session, and the label moved 2 px up and down). A label the nudge owns
       keeps its offset. */
    try { if (k === 'transform' && el.dataset && el.dataset.scNudge === '1') return; } catch (_) { }
    pr = pr || '';
    if (_same(el, k, v) && el.style.getPropertyPriority(k) === pr) return;
    el.style.setProperty(k, v, pr);
  }
  /* every label takes the largest size that fits its own button (1 px spare), never below 7 px;
     a name that still does not fit on one line at 7 px wraps to two lines instead of shrinking */
  /* v3445: the ribbon icon box sat 4.2 px above the button's top edge (#tbRedraw: icon y=40.8, button y=45). It is moved
     down inside the button by 4 px; the button itself, its size, text, colour and place are untouched. */
  function fitIconDown() {
    try {
      var ics = document.querySelectorAll('.sc-tb .sc-tb-ic');
      for (var i = 0; i < ics.length; i++) { var e = ics[i];
        if (e.closest && e.closest('[data-fit-n="1"]')) continue;   /* v3975: the button is claimed by the proportion pass - this pass does not write its icon box */
        /* v3760 (Main 23 Dec 04:16, item 2): one glyph size for every ribbon icon. #tbSelect computed 12.5 px while the
           other 20 buttons computed 14 px - the value is written here on every pass, so no other writer can put a smaller
           one back. The word stays 9 px and the icon-word gap is untouched (that one waits for the owner). */
        if (e.style.getPropertyValue('font-size') !== '14px') e.style.setProperty('font-size', '14px', 'important');
        /* v3779 (Main 23 Dec 07:20): at 270 the ribbon button is 26x26 and the 4 px downward shift pushed the word past
           its box (#tbSelect scrollHeight 27 > clientHeight 24, «تحديد» clipped by overflow:hidden). The 4 px shift is
           kept everywhere it already was; it is dropped only on the 26 px buttons (viewport 270). 320 (30 px), 360 (34 px)
           and 412 (39 px) keep the exact 4 px they had - the owner's decision on 320 is still open. */
        var _hb = e.parentNode ? e.parentNode.getBoundingClientRect().height : 0;
        var _dy = (_hb > 0 && _hb < 28) ? 0 : 4;
        if (e.dataset.scIcDy !== String(_dy)) { e.style.setProperty('transform', 'translateY(' + _dy + 'px)', 'important'); e.dataset.scIcDy = String(_dy); }
        if (e.dataset.scIcDown) continue; e.dataset.scIcDown = '1';
        /* v3729: one icon box in the ribbon had no size of its own and measured 13x14 while the rest measured 17x17.
           The box is now the same 17x17 on every ribbon button, so the glyph and the word line up the same way. */
        e.style.setProperty('width', '17px', 'important'); e.style.setProperty('height', '17px', 'important'); e.style.setProperty('line-height', '0', 'important');
        /* v3760 (Main 23 Dec 04:16, item 2): the icon box is 17x17 on every ribbon button but the GLYPH size was not the
           same - #tbSelect computed 12.5 px while the other buttons computed 14 px, so one icon was drawn smaller than the
           rest. One size for all 21 buttons. The word stays 9 px and the gap between icon and word is untouched (that one
           waits for the owner's answer). */
        }
    } catch (err) {}
  }
  try { setInterval(fitIconDown, 400); } catch (e) {}
  /* v3782 (owner 08:53, Main 09:05): ONE icon-to-word gap of 2 px on the second ribbon row. Measured on v3781 at 412 the row
     carried three different values: the six ribbon buttons overlapped their word by 4 px (the icon's translateY(4px) sat on
     a word whose line box was 0), and the GPS word sat 3 px inside its icon (`.lb` carried position:relative; top:-5px).
     Here the six get: no downward shift, a real line box, gap 0 and a 2 px margin above the word - so the measured distance
     from the icon's bottom edge to the word's first line is exactly 2 px. The GPS button is the same, with its -5 px lift
     removed and its icon box shortened only as far as the free space requires, so the two-line word never leaves the button.
     At 270 the GPS button is left exactly as v3781 has it (owner's decision: its content does not fit a 2 px gap there).
     No button's size, place, order, colour or 9 px word is touched. */
  var _r2sig = '';
  function row2Format(force) {
    try {
      var narrow = window.innerWidth <= 300;
      /* v3792: one writer, and it writes only when the element does not already carry the value. A style write that does
         not change anything still costs a style invalidation, and on a 600 ms timer that is the shake the owner sees. */
      var _setIf = function (el, prop, val, prio) { try { if (el && el.style.getPropertyValue(prop) !== val) el.style.setProperty(prop, val, prio); } catch (e) { } };
      /* the row's own geometry as a signature: when nothing about it changed there is nothing to write, so the page is not
         re-laid-out on a timer. A width change, a font load or a rotation changes it and the pass runs again. */
      /* v3792 (owner 6:11, 'why do the icons still shake'): the old signature was built from MEASURED geometry
         (each button's width/height and the icon-to-word gap). The writes this pass makes change exactly those numbers, so
         the next 600 ms tick saw a different signature and wrote again - a measure -> write -> measure loop that never
         settled, and the word moved 1-2 px for ever. The signature is now only what a real layout change changes: the
         viewport, the language, the number of fab buttons and the font state. Nothing measured is in it. */
      var _sig = window.innerWidth + 'x' + window.innerHeight + '|' + (document.documentElement.getAttribute('data-sc-lang') || '') + '|' + document.querySelectorAll('.fab-container .fab-btn').length + '|' + (function () { try { return (document.fonts && document.fonts.status) || '?'; } catch (e) { return '?'; } })();
      var _skipSix = (!force && _sig === _r2sig);
      _r2sig = _sig;
      var six = ['tbSelect', 'tbFit', 'tbUndo', 'tbRedo', 'tbRedraw', 'tbPan'];
      for (var i = 0; !_skipSix && i < six.length; i++) {
        var bt = document.getElementById(six[i]); if (!bt) continue;
        var ic = bt.querySelector('.sc-tb-ic'), lb = bt.querySelector('.sc-tb-lb');
        if (!ic || !lb) continue;
        var h = bt.getBoundingClientRect().height;
        /* v3784 (Main 09:22, item 2): every icon box in this row is the same size at the same width. Measured on v3783 at
           360: #tbSelect's box was 17x17 while its six neighbours were 14.8x14.8, and at 270 it was 17x13 against 11.1x11.1 -
           one button out of step with the rest of its own row. The size now follows the row's own height, the same value the
           neighbours already had, so nothing grows or shrinks except that one box. */
        var lh = h >= 34 ? 11 : 9;
        /* v3784 (Main 09:22, item 2): the icon box of every button in this row is the same size as its neighbours'. Measured
           on v3783 at 360: #tbSelect's box was 17x17 while the other five were 14.8x14.8, and at 270 it was 17x13 against
           11.1x11.1 - one box out of step with its own row. Only a box that differs is written. */
        var _sizes = {}, _best = 0, _bestN = 0;
        for (var j = 0; j < six.length; j++) { var _o = document.getElementById(six[j]); if (!_o) continue; var _oi = _o.querySelector('.sc-tb-ic'); if (!_oi) continue; var _k = Math.round(_oi.getBoundingClientRect().width * 10) / 10; _sizes[_k] = (_sizes[_k] || 0) + 1; if (_sizes[_k] > _bestN) { _bestN = _sizes[_k]; _best = _k; } }
        var ih = _best || 17;
        if (!(bt.closest && bt.closest('[data-fit-n="1"]')) && Math.abs(Math.round(ic.getBoundingClientRect().width * 10) / 10 - ih) > 0.15) { ic.style.setProperty('width', ih + 'px', 'important'); ic.style.setProperty('height', ih + 'px', 'important'); }
        /* the row's own writers (fitIconDown, the dock fitter) also touch these boxes on their own timers, so the 2 px is not
           assumed - it is measured after every write and corrected by exactly the distance that is still missing. */
        _setIf(lb, 'margin-bottom', '0px', 'important');
        _setIf(bt, 'gap', '0px', 'important');
        _setIf(bt, 'justify-content', 'flex-start', 'important');
        /* v3792: the 2 px gap is still measured and corrected, but only inside this pass - and this pass now runs only when
           the signature above changed (a real width / language / font change), so the correction settles and stays. It used
           to re-run on every 600 ms tick and each write changed the next measurement, which is the movement. */
        for (var _ci = 0; _ci < 3; _ci++) {
          var _gap0 = lb.getBoundingClientRect().top - ic.getBoundingClientRect().bottom;
          if (Math.abs(_gap0 - 2) <= 0.05) break;
          var _mt = (parseFloat(getComputedStyle(lb).marginTop) || 0) + (2 - _gap0);
          _setIf(lb, 'margin-top', _mt.toFixed(2) + 'px', 'important');
        }
      }
      var g = document.getElementById('scFabGps');
      /* v3984 (Main 15:18): the proportion pass now claims the GPS tile, so this block must stop writing its icon box -
         otherwise the two write the same span and the word flips between one and two lines (the v3794/4646 measurements).
         Same guard the other branches already carry. */
      if (g && !narrow && g.dataset.fitN !== '1') {
        var gic = g.querySelector('.ic'), glb = g.querySelector('.lb');
        if (gic && glb) {
          var gcs = getComputedStyle(g);
          var gInner = g.clientHeight - (parseFloat(gcs.paddingTop) || 0) - (parseFloat(gcs.paddingBottom) || 0);
          _setIf(glb, 'top', '0px', 'important');
          _setIf(glb, 'margin-top', '0px', 'important');
          _setIf(gic, 'margin-bottom', '2px', 'important');
          var wH = glb.getBoundingClientRect().height;
          var room = gInner - 2 - wH;
          /* v3807 (Main 24 Dec 08:05): the tile icon is 17 px in EVERY session. The old rule only wrote a height when
             room < 17 and never reset it, so one early pass - taken while the label was still tall - pinned the span at
             11 px for the whole session while the 17 px SVG stayed, and overflow:hidden clipped 3 px top and bottom
             (measured by the lab: 11,17,11,17,17,11 across six sessions). The floor is 17 now, so the span can never be
             shorter than its own glyph. The button's size and place are untouched. */
          _setIf(gic, 'height', '17px', 'important'); /* v3807: always 17, never a shrunk value */
        }
      }
    } catch (e) {}
  }
  window.SC_row2Format = row2Format;
  try { setInterval(function () { row2Format(false); }, 600); row2Format(true); } catch (e) {}
  try { window.addEventListener('resize', function () { row2Format(true); }); } catch (e) {}
  /* v3577 (owner 21 Dec, order 9; Main 14:06): an Arabic label's line box must hold its own ink. With line-height 1 the box
     is exactly the font size, so the tail of ي / ر / ج painted below the box and read as cut (measured 320: font 9 px, box
     8.5 px on تحديد and تحريك). Arabic gets 1.35, Latin keeps 1 - no size, order or wording changes. */
  /* v4043 (Main 12:47, measured): the GPS fab label is pinned by its own writer to line-height 1 (9 px) and this pass wrote
     1.35 (12.15 px) over it, so the label's box flipped between 9 and 12.15 px - 3.16 px of movement on a still screen, the
     shake the owner sees. The fab owns that label (its own comment says so); when the element is inside #scFabGps this returns
     the line-height already on the element, so the write below becomes a no-op instead of a fight. Every other label keeps
     exactly the value it had. */
  function __lbLh(t, el) {
    try {
      if (el && el.closest && el.closest('#scFabGps')) { var _cur = el.style.getPropertyValue('line-height'); return _cur || '1'; }
    } catch (e) { }
    return /[\u0600-\u06FF]/.test(String(t == null ? '' : t)) ? '1.35' : '1';
  }
  function fitLabels(els) {
    /* v3891 (Main 25/12): this pass reads layout for every label (getComputedStyle, getBoundingClientRect) and ran on
       every mutation, so a command that only adds a line to the board changed none of its inputs and still paid the
       whole pass - 201 ms in one callback that issued no canvas calls. Everything the pass depends on is folded into a
       signature: which labels exist, their text and class, the viewport, the page size, the language, the formatting
       counter and whether a modal is open. An unchanged signature means an identical result, so the pass returns.
       Any change to any of those inputs still runs it exactly as before. */
    try {
      /* v3891: the signature must not read layout. body.clientWidth and getComputedStyle(modal) both force a reflow on
         every mutation - measured as 31-41 ms of getBoundingClientRect in one command window. Only cheap values are read:
         the viewport, the language, the format counter, the modal's own inline display flag and each label's text. */
      var _sig = els.length + '|' + innerWidth + 'x' + innerHeight
        + '|' + (document.documentElement.getAttribute('data-sc-lang') || '') + '|' + (window.__scFmtN || 0);
      var _um = document.getElementById('universalModal');
      _sig += '|' + (_um && _um.style.display && _um.style.display !== 'none' ? 'm' : '-');
      for (var _si = 0; _si < els.length; _si++) { var _se = els[_si]; if (_se) _sig += '|' + String(_se.textContent || '').length + ',' + String(_se.className || ''); }
      if (window.__scFitSig === _sig) return;
      window.__scFitSig = _sig;
    } catch (_) { }
    /* v3445: a label's size comes from a canvas text measurement, and the measurement is different before the fonts are
       loaded. The first pass used to cache whatever it measured, so the resting size of a label depended on whether that
       pass beat the font load - the fab label settled on 11 px in one run and 11.2 px in the next. Nothing is measured or
       cached until the fonts are ready; the fonts.ready kick runs the pass again. */
    try { if (document.fonts && document.fonts.status && document.fonts.status !== 'loaded') return; } catch (e) {}
    /* v3446: the very first pass runs before the buttons carry their pinned box, and its result lands in a different cache
       slot than the settled one - that is the single remaining flip (tbFit 9.5 -> 6.5 -> 9.5 in 62 ms). Nothing is measured
       until one full layout pass has run. */
    try { if (!(window.__scFmtN > 0)) return; } catch (e) {}
    var minUsed = 99;
    els.forEach(function (el) {
      if (!el) return;
      /* v3576 (Main 13:12): the dock tiles get ONE size for the whole row from dockUniform - this per-label fit must not
         write its own size on them, or the row goes back to nine different sizes on the next pass. */
      try { if (el.closest && el.closest('#scDock .sc-dk')) return; } catch (e) {}
      /* a top bar label that topbarBoxFix has taken over keeps the size it stepped down to - otherwise this pass puts the
         larger size back and the label overflows again on the next frame. */
      try { if (el.__tbFs !== undefined && el.closest && el.closest('#scTopbar')) return; } catch (e) {}
      /* v3446: the box comes from the size the layout pinned on the button (its inline width/height), never from clientWidth/
         clientHeight. Reading the rendered box fed the label's own size back into the next measurement, so the same button
         could land on two different sizes - the oscillation the owner sees on Android, where the fonts measure differently. */
      var _pinW = parseFloat(el.style.width) || (el.__scFmtTarget && el.__scFmtTarget.w) || el.clientWidth;
      var _pinH = parseFloat(el.style.height) || (el.__scFmtTarget && el.__scFmtTarget.h) || el.clientHeight || 40;
      /* v3447: a pinned width that is wider than the box the button actually renders in let a label keep 13 px while its
         glyphs crossed the border (measured at 360: Select, Undo). The smaller of the two is the only width a glyph may use. */
      /* v3450 (owner 16 Dec: "عالجها"): this read the button's RENDERED width inside the cache key, and the rendered width
         is a function of the size this pass writes - so the key changed on every frame and every label was re-measured and
         re-written for ever. The limit is the pinned box minus the interior, exactly as v3447 intended; nothing is read
         from the live box any more, so the same inputs always give the same key and the pass settles. */
      /* v3446: nothing is measured before the layout has pinned the button's box. The first pass used to run against the
         unpinned box and cache a size under one key, then a second pass cached another under a different key - the button
         then flipped between the two values (tbFit: 9.5 -> 6.5 -> 9.5). The pinned box is the only input. */

      /* v3447 (the missing 4 px): glyphs may only use the button's INTERIOR. The label was fitted against the full button
         box (34 px at 360) while the interior is ~28 px once the border and the padding are taken out - which is why every
         label that "fitted by the numbers" still crossed the border in the 3x image. */
      var _padX = 2, _padY = 0;
      try {
        var _cbs = getComputedStyle(el);
        _padX = (parseFloat(_cbs.paddingLeft) || 0) + (parseFloat(_cbs.paddingRight) || 0) + (parseFloat(_cbs.borderLeftWidth) || 0) + (parseFloat(_cbs.borderRightWidth) || 0);
        _padY = (parseFloat(_cbs.paddingTop) || 0) + (parseFloat(_cbs.paddingBottom) || 0) + (parseFloat(_cbs.borderTopWidth) || 0) + (parseFloat(_cbs.borderBottomWidth) || 0);
      } catch (e) {}
      var lim = _pinW - _padX - 1;
      var bh = _pinH;
      var rr = Math.min(1, bh / 40), ih = Math.max(5, Math.round(16 * rr) - 1);
      /* the icon sits on top: the label has to end inside the button, so the height is the second limit */
      var availH = bh - ih - 4 - _padY;
      /* v3445: the label also carries an Arabic line (data-ar drawn by ::after); it is one line taller than the English text
         this pass measures, so the height budget has to hold it too or the label ends outside the button. */
      /* v3446: the Arabic line's height is measured ONCE per button and remembered. Reading it live fed the size this pass
         had just written back into the next measurement, which is what made tbFit flip between 9.5 and 6.5 px. */
      var _arLine = el.__scArLine;
      if (_arLine === undefined) {
        _arLine = 0;
        try {
          var _ars = [].slice.call(el.querySelectorAll('[data-ar]'));
          for (var _ai = 0; _ai < _ars.length; _ai++) { var _ac = getComputedStyle(_ars[_ai], '::after'); if (_ac && _ac.content && _ac.content !== 'none') { _arLine = (parseFloat(_ac.fontSize) || 8) * 1.15 + 1; break; } }
        } catch (e) {}
        el.__scArLine = _arLine;
      }
      /* v3576: in Arabic mode the label's own text is the Arabic word and the stacked line is not drawn, so it must not
         eat the height budget (that subtraction was what kept every Arabic label at 6.5 px). */
      if (_arLine > 0 && document.documentElement.getAttribute('data-sc-lang') !== 'ar') availH -= _arLine;
      /* v3447: the Arabic line can come from the LABEL's own ::after (data-ar on the label), which the button-level scan
         above does not see - that is why the Arabic line was cut at the bottom of every button at 360. */
      try {
        var _cAr = el.__scArLine2;
        if (_cAr === undefined) {
          _cAr = 0;
          [].slice.call(el.querySelectorAll('span,div,b,i,em')).forEach(function (c0) {
            if (_cAr) return;
            try { var a0 = getComputedStyle(c0, '::after'); if (a0 && a0.content && a0.content !== 'none' && a0.content !== 'normal') _cAr = (parseFloat(a0.fontSize) || 8) * 1.15 + 1; } catch (e) {}
          });
          el.__scArLine2 = _cAr;
        }
        if (_cAr > 0 && document.documentElement.getAttribute('data-sc-lang') !== 'ar') availH -= _cAr;
      } catch (e) {}
      if (lim < 4 || availH < 6) return;
      [].slice.call(el.querySelectorAll('span,div,b,i,em')).forEach(function (c) {
        if (c.classList && c.classList.contains('sc-dk-ic')) return; /* the icon box is sized by scale() */
        /* v3729 (owner 22/12 order 2: every icon the same size): the ribbon ICON box was being sized as if it were a
           label on #tbSelect, so that one icon measured 12x13 with a 0 gap while the other five measured 17x17 with a
           4 px gap. The icon box has its own sizing rule; it is not a label. */
        if (c.classList && c.classList.contains('sc-tb-ic')) return;
        /* v3718: two writers fought over every ribbon/dock label - this fitting pass wrote line-height 1.35 while the
           dock fitter (put/apply below) wrote 0px, so each pass undid the other: measured 347 style writes in 10 s on
           6 labels (150x line-height=1.35 ping-ponging with 150x line-height=0px) and the picture moved under the
           finger. The dock fitter already stamps data-fit-n='1' to claim a label (same flag this pass checks at the
           top-level skip); honour it here too, so exactly one writer owns each label. */
        /* v3718: the dock fitter (put/apply) owns line-height on a label it stamped data-fit-n on; this pass writing a
           different line-height was the ping-pong (measured 150x line-height=1.35 against 150x line-height=0px in 10 s). */
        var _lbOwned = !!(c.dataset && c.dataset.fitN === '1');
        /* v3645: the GPS fab label is pinned to one line by its own writer below (the fab's Arabic branch). Letting this
           fitting pass size it too made the label flip between a one-line and a two-line layout (measured 33x9, 36x26,
           36x18 across 12 samples, the word broken as "GPS:" / "إيقاف"). */
        if (el.id === 'scFabGps' && c.classList && c.classList.contains('lb')) return;
        /* v3576 (owner 21 Dec, final): a label shows ONE language - the interface's. In Arabic mode the Arabic string
           replaces the English text in the same box (and its ::after line is hidden), so the fit measures the Arabic
           alone and can give it 13-14 px instead of shrinking two stacked lines to 6.5 px. */
        try {
          var _arMode = (document.documentElement.getAttribute('data-sc-lang') === 'ar');
          if (_arMode && c.getAttribute && !c.hasAttribute('data-ar-shown')) {
            var _ar = c.getAttribute('data-ar');
            if (_ar) { c.textContent = _ar; c.setAttribute('data-ar-shown', '1'); }
          }
        } catch (e) { }
        var t = (c.innerText || '').trim();
        if (!t) return;
        /* v3423: the size of a label is a function of three inputs only - the button's pinned box, the viewport width and the
           label's own text. When none of them changed and the label still carries the size this pass gave it, there is nothing
           to measure and nothing to write, so the pass costs one string compare instead of a getComputedStyle and up to twenty
           canvas text measurements. An outside writer that changes the size invalidates the cache by itself. */
        /* v3446: the key is the pinned box and the text only. availH moved whenever the pass rewrote a line-height, which
           put the same label in two different cache slots and made it flip between the two results. */
        /* v3446: a result computed from the fallback box (before the layout pins the button) is never cached - that first
           value (the 13 px CSS base) used to sit in the cache and the next passes flipped between it and the fitted size. */
        var _pinned = !!(parseFloat(el.style.width) > 0 && parseFloat(el.style.height) > 0);
        var _ck = innerWidth + '|' + _pinW + '|' + _pinH + '|' + t;
        var _cc = c.__scFit;
        if (_cc && _cc.k === _ck && c.style.getPropertyValue('font-size') === _cc.fs && c.style.getPropertyValue('line-height') === _cc.lh) { /* v3576 (Main 13:21): the cached size was returned without ever checking that the label's own box holds it, so a size
            that overflows by a pixel stayed for ever. The check runs on the cached path too now, and steps the size down. */
            /* v3590 (Main 17:30, idle regression): this shrink ran on EVERY pass and wrote a smaller size, while the paths
               below wrote the larger one back - 163 font-size writes a second at rest on the 51846-item board, and the label
               jittered between the two. The shrink runs once per cache entry and its result becomes the cached size, so the
               next pass matches the cache and writes nothing. The first shrink is the same one as before: no size changes. */
            try { if (!_cc.ovf && (c.scrollHeight > c.clientHeight + 0.5 || c.scrollWidth > c.clientWidth + 0.5)) {
              var _f0 = parseFloat(_cc.fs) || 9, _g0 = 0;
              while (_g0 < 4 && (c.scrollHeight > c.clientHeight + 0.5 || c.scrollWidth > c.clientWidth + 0.5)) {
                _f0 = Math.max(9, Math.round((_f0 - 0.5) * 10) / 10); sv(c, 'font-size', _f0 + 'px', 'important'); _g0++; }
              _cc.fs = _f0 + 'px'; _cc.ovf = 1;
            } } catch (e) {} return; }
        var _mm = __fitMem[_ck];
        if (_mm) {
          sv(c, 'max-width', lim + 'px', 'important');
          sv(c, 'overflow', 'visible', 'important');
          sv(c, 'transform', 'none', 'important');
          if (_mm.lines === 1) {
            sv(c, 'white-space', 'nowrap', 'important'); sv(c, 'word-break', 'normal', 'important');
            sv(c, 'overflow-wrap', 'normal', 'important'); if (!_lbOwned) sv(c, 'line-height', __lbLh(t, c), 'important');
          } else {
            sv(c, 'white-space', 'normal', 'important'); sv(c, 'word-break', 'break-word', 'important');
            sv(c, 'overflow-wrap', 'anywhere', 'important'); if (!_lbOwned) sv(c, 'line-height', __lbLh(t, c), 'important');
          }
          sv(c, 'font-size', _mm.fs, 'important');
          /* v3576 (Main 13:18): a size whose line box is one pixel taller than the label's own box reads as clipped on the
             board (Undo at 13 px, Redraw at 9.5 px). If the rendered box overflows, the size steps down until it does not -
             the label stays inside its button instead of painting over the border. */
          /* v3590 (Main 17:30): the same shrink, made idempotent. It ran on every pass and wrote a smaller size while the
             memory branch wrote the larger one back, which is where the idle font-size writes came from. It now runs once
             and the size it reached is what the cache stores, so the next pass matches and writes nothing. */
          try { if (!_mm.ovf) { var _fs2 = parseFloat(_mm.fs) || 9, _gd = 0;
            while (_gd < 4 && (c.scrollHeight > c.clientHeight + 0.5 || c.scrollWidth > c.clientWidth + 0.5)) {
              _fs2 = Math.max(9, Math.round((_fs2 - 0.5) * 10) / 10); sv(c, 'font-size', _fs2 + 'px', 'important'); _gd++; }
            if (_fs2 + 'px' !== _mm.fs) { _mm.fs = _fs2 + 'px'; _mm.ovf = 1; }
          } } catch (e) {}
          c.__scFit = { k: _ck, fs: _mm.fs, lh: __lbLh(t, c), ovf: _mm.ovf ? 1 : 0 }; /* v3577: the stored fit carries the Arabic line box, not a stale 1 */
          c.dataset.fitLb = '1';
          if (_mm.best < minUsed) minUsed = _mm.best;
          return;
        }
        var cs = getComputedStyle(c), availW = lim - 2.5; /* v3447: rendered glyph ink is wider than the measured text; 2.5 px of slack */
        var best = 0, lines = 1;
        /* one line first: the largest size whose width fits the button and whose height fits under the icon */
        for (var f = 13; f >= 9; f -= 0.5) {   /* v3576: the owner's legibility floor - no label under 9 px */
          if (f * 1.05 > availH) continue;
          if (textW(t, f, cs) <= availW) { best = f; lines = 1; break; }
        }
        /* two lines only when the name cannot sit on one line at 7 px, and then no word is cut */
        if (!best) {
          var words = t.split(/\s+/);
          for (var f2 = 13; f2 >= 9; f2 -= 0.5) {
            if (2 * f2 > availH) continue;
            var mw = 0;
            for (var wj = 0; wj < words.length; wj++) mw = Math.max(mw, textW(words[wj], f2, cs));
            if (mw <= availW && textW(t, f2, cs) <= 2 * availW) { best = f2; lines = 2; break; }
          }
        }
        if (!best) { best = 9; lines = 2; }
        /* the box comes first: the rendered width is only meaningful once the label knows its own limit */
        sv(c, 'max-width', lim + 'px', 'important');
        sv(c, 'overflow', 'visible', 'important');
        sv(c, 'transform', 'none', 'important');
        if (lines === 1) {
          sv(c, 'white-space', 'nowrap', 'important');
          sv(c, 'word-break', 'normal', 'important');
          sv(c, 'overflow-wrap', 'normal', 'important');
          sv(c, 'line-height', __lbLh(t, c), 'important');
          /* v3420: the size is decided from the canvas measurement only, never from the DOM this pass just wrote,
             so the same inputs always give the same value and the label cannot oscillate between two sizes */
          for (var g2 = 0; g2 < 10 && best > 7 && textW(t, best, cs) > lim - 2; g2++) { best -= 0.5; }
          /* v3577 (Main 14:23): two passes alternate by half a pixel on a label whose box the board changes between ticks, and
             every alternation is a real style write (gate 8 measured 2 font-size writes a second with the board open). When the
             rendered size is already the size this pass chose, the label is left alone. */
          try { var _curFs = parseFloat(getComputedStyle(c).fontSize) || 0; if (Math.abs(_curFs - best) <= 0.05 && c.dataset.fitLb === '1' && c.__scFit && c.__scFit.fs === best + 'px') { } else sv(c, 'font-size', best + 'px', 'important'); } catch (e) { sv(c, 'font-size', best + 'px', 'important'); }
          /* v3447: the canvas estimate is up to 20% narrower than the ink the browser draws (measured at 360: Select,
             Undo, Redo, Redraw crossed the border at 12.5 px). The size is now settled on the label's OWN rendered text
             range - width against the button width, height against the room under the icon - so it comes from pixels.
             The loop always starts from the canvas value, so the same text and box always land on the same size. */
          try {
            /* a Range inside the button is clipped by the button's own overflow:hidden, so it reported the box, never the
               ink. The width is measured by a probe span in the same computed font, outside any clipped ancestor. */
            /* scrollWidth is the label's own laid-out text width and is NOT clipped by the button's overflow, so it is the
               ink the browser actually draws. The canvas estimate was up to 20% short and the labels crossed the border. */
            /* scrollWidth is capped by the label's own max-width, so it cannot see the ink. The width is measured by a probe
               span in the label's computed font, outside the button, with a 10% safety factor: the measured ink of a bold
               label runs ~3-6% wider than the probe, which is what left Select/Undo/Redo on the border in the 3x images. */
            var _probe = document.createElement('span');
            _probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;' +
              'font-family:' + cs.fontFamily + ';font-weight:' + cs.fontWeight + ';font-style:' + cs.fontStyle +
              ';letter-spacing:' + (cs.letterSpacing || 'normal') + ';';
            /* v3471 (speed): this probe loop is the second largest getBoundingClientRect source in the page (718 calls,
               30.9 ms on load): for every label it appends a span and reads its width up to 18 times. The answer depends
               only on the text, the computed font, the letter spacing, the room and the starting size, so it is remembered
               under exactly those and a repeated pass reuses it - the same number the loop would have found, without the
               layout reads. A resize, a language change or a different label produces a different key, so nothing stale
               is ever applied; the table is capped and reset when it grows. */
            var _pk = t + '\u0001' + cs.fontFamily + '\u0001' + cs.fontWeight + '\u0001' + cs.fontStyle + '\u0001' + (cs.letterSpacing || 'normal') + '\u0001' + lim + '\u0001' + best;
            var _pc = window.__scProbeC || (window.__scProbeC = {});
            if (_pc[_pk] !== undefined) { best = _pc[_pk]; sv(c, 'font-size', best + 'px', 'important'); }
            else {
            _probe.textContent = t;
            document.body.appendChild(_probe);
            var _g4 = 0;
            while (best > 9 && _g4 < 18) { _probe.style.fontSize = best + 'px'; if (_probe.getBoundingClientRect().width <= lim * 0.9) break; best -= 0.5; _g4++; }
            _probe.remove();
            if (Object.keys(_pc).length > 600) { window.__scProbeC = {}; _pc = window.__scProbeC; }
            _pc[_pk] = best;
            sv(c, 'font-size', best + 'px', 'important');
            }
            /* vertical: the label (English line + Arabic ::after line) has to end inside the room under the icon */
            var _g5 = 0;
            while (best > 7 && _g5 < 16 && (best * 1.05) > availH) { best -= 0.5; _g5++; }
            sv(c, 'font-size', best + 'px', 'important');
            /* v3447 (vertical): the label's own rect is NOT clipped by the button, so it is the truth for the stack. Measured
               on tbUndo at 360: the label box ran to y 81 while the button ends at 77 - the Arabic line was cut by 4 px. */
            try {
              var _g6 = 0;
              while (best > 9 && _g6 < 16) {
                var _lr = c.getBoundingClientRect(), _br = el.getBoundingClientRect();
                var _room = _br.bottom - (parseFloat(_cbs ? _cbs.paddingBottom : 0) || 0) - 8 - _lr.top; /* the Arabic line is 0.6em, so two lines need ~1.7x the English size; 5 px of slack keeps the ink off the border */ /* 8 px: Arabic descenders draw below the line box */ /* 3 px: the Arabic descenders draw below the label box */
                if (_lr.height <= _room) break;
                best -= 0.5; _g6++; sv(c, 'font-size', best + 'px', 'important');
              }
            } catch (e) {}
          } catch (e) {}
          if (best <= 7 && textW(t, best, cs) > lim + 1) { sv(c, 'white-space', 'normal', 'important'); }
        } else {
          sv(c, 'white-space', 'normal', 'important');
          sv(c, 'word-break', 'break-word', 'important');
          sv(c, 'overflow-wrap', 'anywhere', 'important');
          sv(c, 'line-height', __lbLh(t, c), 'important');
          sv(c, 'font-size', best + 'px', 'important');
        }
        /* v3577 (Main 13:59): a row label was fitted down to 6.5 px in English while the same row read 11 px in Arabic. The
           owner's order is a legible row: this label never goes under 9 px in any language - a word that does not fit at
           9 px is shortened, not shrunk. */
        try { if (c.closest && c.closest('.sc-st-lb') && best < 9) { best = 9; sv(c, 'font-size', '9px', 'important'); } } catch (e) {}
        if (best < minUsed) minUsed = best;
        c.__scFit = { k: _ck, fs: best + 'px', lh: (lines === 1 ? '1' : __lbLh(t, c)) };
        c.dataset.fitLb = '1'; /* v3429: fitLabels owns this label's size; the bar pass skips it */
        if (_pinned) __fitMem[_ck] = { fs: best + 'px', lh: (lines === 1 ? '1' : __lbLh(t, c)), lines: lines, best: best };
      });
    });
    if (minUsed < 99) window.__scFmtFont = minUsed;
  }
  /* v3447 (vertical truth): the Arabic line is a child of the label, not a pseudo element on the button, so the height
     budget above could not see it and the second line was cut by the bottom border at 360. The button's own scrollHeight
     is the measured height of the whole stack (icon + English + Arabic), and it is not clipped by the button. While the
     stack is taller than the button, every label child loses 0.5 px. */
  /* v3448 (owner: "the edges shake / old borders"): measured on v3446 at 360, .sc-hm-top ends at y=77.52 and draws its
     1 px border-bottom on a half pixel; on a DPR-3 screen that line is repainted between two device rows and reads as a
     second, moving border under the ribbon buttons. The containers that hold no fixed-position child are nudged by the
     sub-pixel difference so their edges land on whole pixels. Nothing moves by a whole pixel and nothing is resized. */
  /* v3448 (owner's order): a label is one BLOCK. The GPS Options button splits its text over two children, so fitting each
     child on its own left three lines (GPS / Options / خيارات) in a 36 px button and cut the last one. The block pass
     measures the icon plus every label child plus the Arabic line against the room inside the button, and shrinks them
     together, never below 6.5 px. It reports the numbers it found so the deficit can be quoted instead of guessed. */
  function __scBlockFit(els) {
    try {
      (els || []).forEach(function (el) {
        /* v3475: one rect read per element instead of two (the width test read the same box the next line reads again). */
        if (!el) return;
        var br = el.getBoundingClientRect();
        if (!br.width) return;
        var cs = getComputedStyle(el);
        var padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
        var ic = el.querySelector('.sc-dk-ic, .sc-tb-ic, svg');
        var icH = ic ? ic.getBoundingClientRect().height : 0;
        var kids = [].slice.call(el.querySelectorAll('span,div,b,i,em')).filter(function (c) {
          return (c.innerText || '').trim() && !(c.classList && (c.classList.contains('sc-dk-ic') || c.classList.contains('sc-tb-ic'))) && !(c.querySelector && c.querySelector('.sc-dk-ic,.sc-tb-ic'));
        });
        if (!kids.length) return;
        var avail = br.height - padY - icH - 2;
        function needed() {
          var h = 0;
          kids.forEach(function (c) {
            var r = c.getBoundingClientRect();
            var fs = parseFloat(getComputedStyle(c).fontSize) || 10;
            var ar = 0;
            try { var a = getComputedStyle(c, '::after'); if (a && a.content && a.content !== 'none' && a.content !== 'normal') ar = (parseFloat(a.fontSize) || 6) * 1.05; } catch (e) {}
            h += r.height + ar;
          });
          return h;
        }
        var n = 0, need = needed();
        while (need > avail && n < 12) {
          var shrunk = false;
          kids.forEach(function (c) {
            /* v3451 (owner 16 Dec: "عالجها"): a label fitLabels has already sized is not this pass's to shrink. This loop
               shrank it to the floor, fitLabels put its own size back, and the two ran against each other every frame -
               32 of the 58 writes per second at rest came from here. */
            if (c.dataset && c.dataset.fitLb === '1') return;
            /* v3577 (owner 21 Dec, order 9): a row label is legible or it is shortened, never shrunk below 9 px. This pass was
               the writer that took an English row label to 6.5 px while the same row read 11 px in Arabic (measured 412: 6.5
               vs 11). The floor is 9 px for a label inside a row, 6.5 px everywhere else. */
            /* v3595 (Main 18:17, measured): the 6.5 px branch took the fab labels «Color» / «Size» / «Text» to 6.5 px at 320 and 412
               English. The owner's rule is 9 px for every label, so the floor is 9 here as well; a word that still does not fit is
               shortened, never shrunk below 9. */
            var _fl = 9;
            var fs = parseFloat(getComputedStyle(c).fontSize) || 10;
            if (fs > _fl) { sv(c, 'font-size', Math.max(_fl, fs - 0.5) + 'px', 'important'); shrunk = true; }
          });
          if (!shrunk) break;
          n++; need = needed();
        }
        el.__scBlock = { avail: +avail.toFixed(1), need: +need.toFixed(1), deficit: +(need - avail).toFixed(1), steps: n };
      });
    } catch (e) {}
  }
  window.__scBlockFit = __scBlockFit;

  function __scSnap() {
    try {
      var sel = '#scHome .sc-hm-top, #scHome .sc-hm-tabs, #scHome .sc-hm-nav, .ribbon-row3, .ribbon-row1, .ribbon-row2';
      document.querySelectorAll(sel).forEach(function (el) {
        if (el.querySelector('[style*="position: fixed"], [style*="position:fixed"]')) return;
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var dx = Math.round(r.x) - r.x, dy = Math.round(r.y) - r.y;
        var want = (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) ? 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px)' : '';
        var cur = el.style.getPropertyValue('transform') || '';
        if (cur !== want) {
          if (want) el.style.setProperty('transform', want, 'important');
          else el.style.removeProperty('transform');
        }


      });
    } catch (e) {}
  }
  window.__scSnap = __scSnap;

  function __scFitStack(els) {
    try {
      if (performance.now() - (window.__scStackAt || 0) < 400) return; /* v3447: the observer calls this on every style change; one run per 400 ms is enough */
      window.__scStackAt = performance.now();
      (els || []).forEach(function (el) {
        if (!el || !el.getBoundingClientRect().width) return;
        var kids = [].slice.call(el.querySelectorAll('span,div,b,i,em')).filter(function (c) {
          return (c.innerText || '').trim() && !(c.classList && c.classList.contains('sc-dk-ic'));
        });
        if (!kids.length) return;
        var n = 0;
        el.__scStackN = el.__scStackN || 0;
        while (n < 14 && el.__scStackN < 40 && el.scrollHeight > el.clientHeight + 0.5) {
          el.__scStackN++;
          n++;
          kids.forEach(function (c) {
            var f = parseFloat(getComputedStyle(c).fontSize) || 10;
            if (f > 6) sv(c, 'font-size', (f - 0.5) + 'px', 'important');
          });
        }
      });
    } catch (e) {}
  }

  /* v3447 (owner rule: one size per label): fitLabels is the only writer of a dock/ribbon label size. Measured on v3445 a
     second pass rewrote or removed the size ~120 ms after load and nothing re-fitted, so the bar rested at the CSS base with
     clipped glyphs. This guard restores the value fitLabels computed the moment anything else changes it, and re-runs the
     layout pass once when the dock/topbar/ribbon is rebuilt. */
  (function () {
    try {
      var SEL = '#scDock, #scTopbar, .top-ribbon';
      var key = function (e) { return (e.innerText || '').replace(/\s+/g, ' ').trim(); };
      function keep() {
        try {
          var list = document.querySelectorAll('#scDock [data-fit-lb], #scTopbar [data-fit-lb], .top-ribbon [data-fit-lb]');
          if (!list.length) return;
          var mem = {}, i;
          for (i = 0; i < list.length; i++) { if (list[i].__scFit) mem[key(list[i])] = list[i].__scFit; }
          for (i = 0; i < list.length; i++) {
            var e = list[i], f = e.__scFit || mem[key(e)];
            if (!f) continue;
            /* v3699 (Main 23:30, the 301 style writes at rest): v3666 set ONE size for every icon - 9 px, the owner's order -
               and marks each label it owns with data-fitN. This pass kept restoring the older fitted size (11.5 / 11 / 9.5)
               on top of it, and the v3666 observer put 9 px back: font-size alternated every 200 ms, 300 writes in 3 s, and
               the screen showed 9 px all along. A label v3666 owns is left to v3666 - the rendered size does not change. */
            if (e.dataset && e.dataset.fitN === '1') continue;
            if (e.style.getPropertyValue('font-size') !== f.fs) sv(e, 'font-size', f.fs, 'important');
            /* v3577 (Main 14:10): a stored fit from an older pass carried line-height 1, and re-applying it put an Arabic
               label back on a 9 px box at 412 (measured: تحريك font 9 px, box 9.0 px while 320 gave 12.15 px). The line
               box is now decided by the label's own text every time, never by the stored value. */
            var _lh = __lbLh(e.innerText || e.textContent);
            /* v3577 (Main 14:23): this ran on every observer tick and compared the inline line-height by string, so a value the
               browser had normalised ('1.35' vs '12.15px') never matched and was rewritten about 4 times a second at rest
               (gate 4: 4.8 writes/s against a cap of 3). The comparison is numeric now, so an unchanged label is left alone. */
            var _cur = parseFloat(e.style.getPropertyValue('line-height')) || 0, _want = parseFloat(_lh) || 0;
            var _cfs = parseFloat(e.style.getPropertyValue('font-size')) || 0, _wfs = parseFloat(_lh) || 0;
            var _lhPx = (e.style.getPropertyValue('line-height') || '').indexOf('px') > 0;
            if (_lhPx) { if (Math.abs(_cur - _want) > 0.05) sv(e, 'line-height', _lh, 'important'); }
            else if (e.style.getPropertyValue('line-height') !== _lh) sv(e, 'line-height', _lh, 'important');
          }
          try { __scSnap(); } catch (_) {}
        } catch (_) {}
      }
      window.__scFitKeep = keep;
      /* v3528 (owner 20 Dec: 'every touch shakes the whole board'): this observer fired on every style write, and keep()
         writes styles - so one touch cost a burst of layout passes. It now runs at most once per 200 ms, never while a
         finger is down, and never from inside its own writes. The values it restores are the same ones. */
      var _kq = 0, _klast = 0, _kin = false;
      var keepRaw = keep;
      keep = function () { if (_kin) return; _kin = true; try { keepRaw(); } finally { _kin = false; } };
      function keepSoon() {
        if (window.__scTouchDown) return;
        var now = Date.now();
        if (now - _klast < 200) { if (!_kq) _kq = setTimeout(function () { _kq = 0; keepSoon(); }, 200 - (now - _klast)); return; }
        _klast = now; keep();
      }
      var rt = null;
      function watch() {
        document.querySelectorAll(SEL).forEach(function (c) {
          if (c.__scGuard) return; c.__scGuard = 1;
          try {
            new MutationObserver(function (ms) {
              var rebuild = false;
              for (var i = 0; i < ms.length; i++) if (ms[i].type === 'childList' && ms[i].addedNodes && ms[i].addedNodes.length) rebuild = true;
              if (!_kin) keepSoon();
              if (rebuild) { clearTimeout(rt); rt = setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (_) {} }, 90); }
            }).observe(c, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
          } catch (_) {}
        });
      }
      watch();
      setInterval(watch, 1500);
    } catch (_) {}
  })();
  /* icons: sized to their own button, never outside it */
  function scale(el, h, base, ic) {
    if (!el) return;
    var r = h / (base || 40); if (r > 1) r = 1;
    /* v3446: stack from the top so the label always sits below the icon; with centring, a label taller than the room rode up
       over the icon (4.3 px overlap measured on v3445). */
    /* v3685: with the +1 px icon, its own edge sat 0.1 px past a 31 px tile at 320 (ratio 0.775). One pixel off the top
       gap (2 px -> 1 px only below a 0.9 ratio, which is 320 alone) puts it back inside. */
    var _pt = (r < 0.9) ? 1 : 2;
    set(el, { display: 'flex', 'flex-direction': 'column', 'align-items': 'center', 'justify-content': 'flex-start',
      gap: '0px', padding: _pt + 'px 0 0 0', 'box-sizing': 'border-box', overflow: 'hidden' });
    /* v3681 (owner's voice order, 22/12: "الكتابة داخل كل الأيقونات واضح إن الأيقونات حجمها أصغر من حجم الكتابة ... كل
       الأيقونات ممكن تكبر واحد بكسل"): the icon was 16*r-1 px inside a tile of h px, so the word was wider than the symbol
       (measured on v3680: icon 15-16 px against a text ink 18.2-32.6 px wide). One pixel more, from this one line - the
       single writer of the icon size - so it scales with the tile by the same ratio at 412, 360 and 320 and no other pass
       has to be touched. Measured room per tile: 2-3 px above, 4.2-9.8 px under the label, 9.2-12.5 px either side. */
    var iw = ic ? ic : Math.max(5, Math.round(17 * r) - 1);
    var _par = [];
    [].slice.call(el.querySelectorAll('svg,img')).forEach(function (g) {
      if (g.closest && g.closest('[data-fit-n="1"]')) return;   /* v3975: claimed button - the proportion pass owns this icon */
      if (g.parentElement) _par.push(g.parentElement);
      sv(g, 'width', iw + 'px', 'important'); sv(g, 'height', iw + 'px', 'important');
      sv(g, 'max-width', iw + 'px', 'important'); sv(g, 'max-height', iw + 'px', 'important');
      sv(g, 'display', 'block', 'important'); sv(g, 'flex', '0 0 auto', 'important');
      sv(g, 'overflow', 'hidden', 'important');
      if (g.parentElement) { sv(g.parentElement, 'width', iw + 'px', 'important'); if (!(el.id === 'scFabGps')) sv(g.parentElement, 'height', iw + 'px', 'important'); /* v3794 (measured 23 Dec 19:59, Arabic): the GPS tile's icon height is row2Format's (js/b5.js:5519) - it shrinks the icon so the two-line word fits inside the tile. This pass wrote the full square size over it every 600 ms and the word jumped 7.84 px (360) / 9 px (412). Height only; width, max-*, display, flex and overflow are untouched. */
        /* v3423: an icon box owns its own line-height ('1', below). Writing '0' here too made the two branches fight on the
           same element twice per pass - a style mutation each time, and the format pass never settled. */
        var _pTx = (g.parentElement.textContent || '').trim();
        if (!_pTx && !(g.parentElement.classList && g.parentElement.classList.contains('sc-dk-ic'))) sv(g.parentElement, 'line-height', '0', 'important');
        sv(g.parentElement, 'display', 'flex', 'important');
        sv(g.parentElement, 'align-items', 'center', 'important'); sv(g.parentElement, 'justify-content', 'center', 'important');
        if (!_pTx) sv(g.parentElement, 'overflow', 'hidden', 'important'); sv(g.parentElement, 'flex', '0 0 auto', 'important'); }
    });
    [].slice.call(el.querySelectorAll('.sc-dk-ic')).forEach(function (g) {
      /* v3978 (Main 13:30): the Home tile's icon is a <span class="sc-dk-ic"> and this branch had no claim check, so every
         dock layout pass wrote 14.8/16.2/17 px back over the proportion pass's 12 px and the tile flipped. Same guard as the
         svg branch above: a claimed button's icon box belongs to the proportion pass. */
      if (g.closest && g.closest('[data-fit-n="1"]')) return;
      sv(g, 'width', iw + 'px', 'important'); sv(g, 'height', iw + 'px', 'important');
      sv(g, 'display', 'flex', 'important'); sv(g, 'align-items', 'center', 'important');
      sv(g, 'justify-content', 'center', 'important'); sv(g, 'overflow', 'hidden', 'important');
      sv(g, 'font-size', Math.max(7, Math.round(iw * 0.85)) + 'px', 'important');
      sv(g, 'line-height', '1', 'important');
    });
    [].slice.call(el.children).forEach(function (c) {
      if ((c.innerText || '').trim()) return;
      if (c.classList && c.classList.contains('sc-dk-ic')) return; /* v3423: the icon box is sized by the branch above, not twice */
      /* v3989 (Main 22:04): a ribbon icon box inside a button the proportion pass has claimed (data-fit-n="1") belongs to
         v3975Fit (12 px). This loop wrote round(iw*0.95) - 16 px - over it on every pass, and the two values alternated
         every ~130 ms: the glyph painted 12 px then 16 px, and the 16 px was clipped by the 12 px box with overflow:hidden.
         Same guard the .sc-dk-ic branch above already uses. The button and its icon box are untouched; only the repeated
         size write stops, so the box stays 12x12 and the glyph stays whole. */
      /* v3991 (Main 23:58): the fab icon box (.ic) had the same fight: this loop wrote 16 px / line-height 1 over the
         proportion pass's 12 px / line-height 0 on every tick. Same guard, same reason - a claimed button's icon box
         belongs to v3975Fit. No box, place, colour or word changes; only the repeated write stops. */
      if (c.classList && (c.classList.contains('sc-tb-ic') || c.classList.contains('ic')) && c.closest && c.closest('[data-fit-n="1"]')) return;
      if (_par.indexOf(c) >= 0) return; /* v3425: an svg's own box owns its line-height ('0'); this loop wrote '1' over it on every pass */
      sv(c, 'font-size', Math.max(7, Math.round(iw * 0.95)) + 'px', 'important');
      sv(c, 'line-height', '1', 'important');
      sv(c, 'overflow', 'hidden', 'important');
    });
  }
  function hidden(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function toggle(k, list, on) {
    try { localStorage.setItem(k, on ? '1' : '0'); } catch (e) {}
    list.forEach(function (el) { if (el) set(el, { display: on ? 'none' : 'flex' }); });
  }
  function apply() {
    if (innerWidth > innerHeight) return;
    if (document.getElementById('scSetPage')) return;
    var W = innerWidth;
    /* v3576 (Main 12:18, the dock jitter): this row was assembled by the buttons' LABEL TEXT. The GPS tile's label changes
       from "GPS Options" to "GPS" when a command starts, so that member dropped out of the row, the row's count fell from 9
       to 8, the shared gap grew from 1.75 px to 8 px and every tile after Home moved (Points -24, COGO -30, Area -37 ...).
       In Arabic the same lookups matched nothing at all. The row is now built from the tiles' own data-i, so no label, in
       any language, can change which tiles are in the row or where they sit. */
    var r1 = [q1('#scDock .sc-dk-home'), q1('#scDock .sc-dk[data-i="8"]'), q1('#scDock .sc-dk[data-i="11"]'), q1('#scDock .sc-dk[data-i="5"]'), q1('#scDock .sc-dk[data-i="3"]'), q1('#scDock .sc-dk[data-i="10"]'), q1('#scDock .sc-dk[data-i="4"]'), q1('#scDock .sc-dk[data-i="6"]'), q1('#scDock .sc-dk[data-i="7"]')].filter(Boolean);
    var r2 = [id('tbSelect'), id('tbFit'), id('tbUndo'), id('tbRedo'), id('tbRedraw'), id('tbPan'), id('scFabGps'), id('scBtnColor'), id('scBtnSize'), id('scBtnText')].filter(Boolean);
    /* v3445: the Color/Size/Text labels sat 2 px below the button's bottom edge (the Enter label 0.6 px above its top).
       Their label line is raised 2 px inside the button; no other property of these three buttons changes. */
    try {
      /* v3454 (owner 16 Dec 12:10): the GPS Options label's English ink crossed the button's inner bottom by 2.1 px and the
         GPS: OFF label sat 0.7 px from it. Their text block is raised inside the button (the owner allows anything inside the
         icon); the button, its size, its place and the icon do not move. */
      try {
        var _gpsBtn = document.querySelector('#scDock .sc-dk[data-i="6"]');
        /* v3520 (owner 20 Dec, speed): this ran on every format pass and wrote the same two values every time (80 of the
           226 style writes in a 10 s idle, measured). Same final values, written only when they are not already there. */
        /* v4041 (Main 11:36, measured): this guard could never hold for `zoom`. Chrome stores zoom:1.0000 as "1", so
           getPropertyValue('zoom') never equals '1.0000' and the pass wrote zoom:1.0000!important on every tick - 40
           writes in 10 s on a still screen, each one invalidating style and layout (the 3.8 px / 3.2 px shake). The
           comparison is now numeric for that value, and any value that is already there with !important is left alone. */
        var _pinLb = function (el, k, v) {
          try {
            var _cur = el.style.getPropertyValue(k);
            if (_cur !== '' && el.style.getPropertyPriority(k) === 'important') {
              if (_cur === v) return;
              if (k === 'zoom' && parseFloat(_cur) === parseFloat(v)) return;
            }
            el.style.setProperty(k, v, 'important');
          } catch (_) { }
        };
        var _unpinLb = function (el, k) { try { if (el.style.getPropertyValue(k) !== '') el.style.removeProperty(k); } catch (_) { } };
        /* top, not transform: fitLabels writes transform:none on every label child, so a transform here is undone. */
        if (_gpsBtn) { var _gl = _gpsBtn.querySelector('.sc-dk-lb') || _gpsBtn.querySelector('.lb'); if (_gl) { if (_gl.getAttribute('data-sc-ar-only') === '1') { _unpinLb(_gl, 'top'); _unpinLb(_gl, 'position'); } else { _pinLb(_gl, 'position', 'relative'); _pinLb(_gl, 'top', '-8px'); }
        } }
        var _gpsFab = document.getElementById('scFabGps');
        if (_gpsFab) { var _fl2 = _gpsFab.querySelector('.sc-dk-lb') || _gpsFab.querySelector('.lb'); if (_fl2) { if (_fl2.getAttribute('data-sc-ar-only') === '1') { _unpinLb(_fl2, 'top'); _unpinLb(_fl2, 'position'); } else { /* v3648 (Main 08:03, on the owner's behalf): squaring the tile took 3 px off its height and the two-line label was left with its last line against the bottom border. The label is lifted 3 px inside the tile and, on a narrower screen, it is scaled with the tile by exactly the tile's own ratio (34/39, 30/39) - the owner's rule is that the same design scales up and down together - so the shape is the same at 320, 360 and 412. Nothing else moves. */ var _bw2 = Math.round(_gpsFab.getBoundingClientRect().width) || 39; var _kf = _bw2 / 39; _pinLb(_fl2, 'position', 'relative'); /* v3793 (measured 23 Dec 19:39): this pinned the label 5 px up for ever and row2Format (js/b5.js:5514, the v3782 owner of this label) writes top:0 on its 600 ms pass, so the two alternated and the word jumped 5 px twice a second - the shake the owner sees on the GPS tile. The label's own gap says which value is right: at top:-5 the word sits 3 px INSIDE the icon (gap -3), at top:0 it sits 2 px below it (gap +2, the v3782 target). top is row2Format's alone now; position and zoom stay pinned here. */ /* the label's own size follows the tile: zoom is the one property no other pass writes, so the ratio holds (font-size and line-height are re-written by the 500 ms label timer and the fitting pass) */ _pinLb(_fl2, 'zoom', _kf.toFixed(4)); } } }
      } catch (e) {}
      /* v3456 (owner 16 Dec 12:27): the vertical command strip was pinned at the very top of the screen (inset 4px), so it
         covered the dock row and the coordinate readout - 2450 px2 over the readout and up to 1612 px2 over a dock button.
         It is pushed below the coordinate row here, after the layout has pinned it. */
      try {
        var _st = document.getElementById('scStrip');
        if (_st && _st.classList && _st.classList.contains('sc-vs')) {
          var _cd2 = document.getElementById('coordDisplay');
          var _need = _cd2 ? Math.round(_cd2.getBoundingClientRect().bottom) + 6 : 0;
          var _curTop = Math.round(_st.getBoundingClientRect().top);
          if (_need > 0 && _curTop < _need) _st.style.setProperty('top', _need + 'px', 'important');
        }
      } catch (e) {}
      ['scBtnColor', 'scBtnSize', 'scBtnText'].forEach(function (bid) {
        var be = document.getElementById(bid); if (!be) return;
        var bl = be.querySelector('span, div, b, i, em'); if (!bl || !(bl.innerText || '').trim()) return;
        try { bl.dataset.scNudge = '1'; } catch (_) { }
        if (bl.style.getPropertyValue('transform') !== 'translateY(-2px)' || bl.style.getPropertyPriority('transform') !== 'important') bl.style.setProperty('transform', 'translateY(-2px)', 'important');
      });
    } catch (e) {}
    var r3e = [id('scZoneChip'), id('coordDisplay'), id('snapStatus')].filter(Boolean);
    /* 40 px icons: nine fit from 374 px up; below that GPS Options drops to the top of the right column, never a new row */
    /* 40 px icons: nine fit from 374 px up; below that Edit drops to the BOTTOM of the right column, never a new row */
    /* one proportional layout for every width: everything is measured from the 412 px reference and scaled by k,
       the button counts never change (row 1 = 9, row 2 = 10, column = 5), and the ad space (150) and the
       coordinates row (20) stay fixed */
    var k = W / 412;
    var EDGE = 3;
    var H1 = 41 * k, B2 = 39 * k, CV = 40 * k;
    var GV = Math.max(1, 1 * k);
    /* v3682 (owner's voice order 22/12: every icon one pixel bigger, same ratio at 412/360/320): the three icon sizes are
       scaled by the tile ratio k, so +1 px here is +1 px at every width and nothing else has to be touched. Measured on
       v3681 before this: dock 15/16 px, top ribbon 18 px, column 15 px, against a text ink 18.2-32.6 px wide - the symbol
       was smaller than its own word. The tile keeps its size; the room above (2-3 px) and below the label (4.2-9.8 px)
       takes the extra pixel. */
    /* v3698 (owner 22/12, via Main): one symbol size inside every icon. The three tiers were 17, 18 and 16, so the same
       drawing showed two symbol sizes on one screen (measured 16 and 17 at 412). One tier now, 17 - the larger of the two
       the owner measured and the value already proven to sit inside its tile at 412 / 360 / 320. Tile size, place, colour
       and order untouched; the +1 that row 2 added is gone with it. */
    var I1 = 17 * k, I2 = 17 * k, IC = 17 * k;
    /* v3576 (Main 13:07): the same label-text lookup as the row above. In Arabic "Draw" and "Measure" are not found, so the
       right column lost two members and Edit landed on Draw's slot (two buttons on the same spot). Found by data-i now. */
    var col = [q1('#scDock .sc-dk[data-i="0"]'), q1('#scDock .sc-dk[data-i="2"]'), q1('#scDock .sc-dk[data-i="1"]'), fab(/^(DIST|مسافة)/), fab(/^(ID POINT|إحداثي)/)].filter(Boolean);
    var tog = id('scQtTog');
    /* v3576 (Main 13:07): this was the last lookup in the dock row still made by the button's TEXT. In Arabic the word is
       "الرئيسية", so home came back null, the 64 px Home slot was never laid out and every other tile started 64 px late -
       Home ended up 41 px wide, overlapping the first tile, with the last tile off screen. Home is found by its own class. */
    var home = q1('#scDock .sc-dk-home');
    /* row 1: Home 64 k, the other eight 41 k, the leftover width shared equally between the eight gaps */
    if (r1.length >= 8) {
      var others = r1.filter(function (e) { return e !== home; });
      var n1 = r1.length, hw = 64 * k;
      var g1 = n1 > 1 ? (W - 2 * EDGE - hw - others.length * H1) / (n1 - 1) : 0;
      if (g1 < GV) g1 = GV;
      pin(home, EDGE, M, hw, H1); scale(home, H1, 40, I1);
      var x1 = EDGE + hw + g1;
      for (var i1 = 0; i1 < others.length; i1++) { pin(others[i1], x1, M, H1, H1); scale(others[i1], H1, 40, I1); x1 += H1 + g1; }
    }
    /* v3577 (Main 13:56, measured on the live build): in the GPS tile the word started 8 px inside the icon's own box
       (icon 6->22, label 14->25) so the two overlapped; the other tiles were clean. The word is moved below the icon. The
       tile is 41 px tall and 16 + 11 + 2 still fits, so nothing about the tile changes but the label's own margin. */
    { var _gl = q1('#scDock .sc-dk[data-i="6"] .sc-dk-lb'); if (_gl) set(_gl, { 'margin-top': '8px' }); }
    /* v3647 (owner order 8/12: every icon square, one size): row 2 used to be 3 px taller than it is wide (39x42 at
       412). The buttons are now B2 square and the row follows them, so nothing is taller than it is wide. */
    var y2 = M + H1 + GV, y3 = y2 + B2 + GV;
    var stripOff = hidden(HK), colOff = hidden(CK);
    /* row 2: ten equal buttons, the leftover width shared equally between the nine gaps */
    /* v3516: row 2 is placed here, so it is hidden here too. Off = the strip state or the class; every control in the row
       gets the same inline rule the placement uses (a stylesheet rule cannot beat the inline !important the engine writes),
       and restoring REMOVES that inline rule instead of writing another value, so the control returns exactly as placed. */
    var r2Off2 = hidden(HK) || document.documentElement.classList.contains('sc-qt-off');
    if (r2.length >= 8) {
      if (r2Off2) { r2.forEach(function (e) { set(e, { display: 'none' }); }); }
      else { r2.forEach(function (e) { try { if (e.style.getPropertyValue('display') === 'none') e.style.removeProperty('display'); } catch (_) { } }); }
    }
    if (r2.length >= 8) {
      /* v3448 (owner 16 Dec 10:20: "ممنوع أي زر يختفي"): this branch hid all ten row-2 buttons when the strip state was
         off - the row came back with four buttons on a device whose saved state differed. The ten buttons are always
         placed now; no size, no colour, no position changes when the strip state is on. */
      /* v3545 (owner 20 Dec 15:02: 'every icon shakes with the hide button'): the engine placed the ten row-2 buttons and wrote
         display:flex on each of them, while the hide button's own 300 ms tick wrote display:none - the two undid each other
         every pass and the whole row drifted (up to 266 px on the GPS button). The engine is the ONE owner: when the owner's
         hide state (html.sc-qt-off) is on, it writes the row hidden itself and places nothing; the tick now only reads. The
         v3448 rule still holds - the saved strip state alone never hides a button. */
      var _hideRow = false; try { _hideRow = document.documentElement.classList.contains('sc-qt-off'); } catch (e) { }
      if (_hideRow) r2.forEach(function (e) { set(e, { display: 'none' }); });
      else {
        var g2 = (W - 2 * EDGE - r2.length * B2) / (r2.length - 1);
        if (g2 < GV) g2 = GV;
        for (var i2 = 0; i2 < r2.length; i2++) { pin(r2[i2], EDGE + i2 * (B2 + g2), y2, B2, B2); scale(r2[i2], B2, 40, I2); }
        r2.forEach(function (e) { set(e, { 'z-index': '91' }); });
      }
    }
    /* the dock panel's own background sits at z 70 over the ribbon (z 20) and covered the top of row 2:
       it goes transparent, so the 2 px white frame of every row-2 button shows on all four sides */
    var dk0 = document.getElementById('scDock');
    if (dk0) set(dk0, { background: 'transparent', 'background-color': 'transparent', 'box-shadow': 'none', border: '0' });
    if (dk0) dk0.classList.toggle('sc-dock-pass-gap', stripOff);
    var rb = document.querySelector('.top-ribbon'), r3 = document.querySelector('.ribbon-row3');
    /* v3569 (owner 21 Dec): the coordinates row hides and returns with the quick-tools hide button (#scQtTog). */
    var _hideR3 = false; try { _hideR3 = document.documentElement.classList.contains('sc-qt-off'); } catch (e) { }

    /* v3569: the row stops before the right button column, but only when it still fits at the resting 11 px. */
    var _padR = colOff ? 6 : (EDGE + CV + 4);
    if (rb) set(rb, { position: 'fixed', left: '0px', right: '0px', top: '0px', height: Math.round(y3 + R3H) + 'px', 'min-height': Math.round(y3 + R3H) + 'px', 'clip-path': stripOff ? 'inset(0 0 ' + (y3 + R3H - (M + Math.round(H1))) + 'px 0)' : 'none', 'z-index': '20' });
    if (r3) set(r3, { position: 'fixed', left: '0px', right: '0px', top: Math.round(stripOff ? y2 : y3) + 'px', height: Math.round(R3H) + 'px', 'min-height': Math.round(R3H) + 'px', background: 'transparent', 'border-top': '0', 'box-shadow': 'none',
      padding: '0 ' + _padR + 'px 0 ' + (M + TOGW + 1) + 'px', display: (stripOff || _hideR3) ? 'none' : 'flex', 'align-items': 'center', 'justify-content': 'flex-start',
      gap: '6px', 'flex-wrap': 'nowrap', overflow: 'hidden', 'box-sizing': 'border-box' });
    var rf = 11;
    /* v3445: the readout's overflow was written by more than one engine, so which value landed last depended on how many
       passes ran - it flipped between runs of the same build (measured on v3445: hidden, visible, visible). The board rests
       on 'visible', and the end of every pass now writes it, so the resting value no longer depends on the pass count. */
    r3e.forEach(function (e) { if (e) set(e, { 'align-self': 'center', 'line-height': R3H + 'px', 'font-size': rf + 'px', margin: '0', 'white-space': 'nowrap',
      'flex': '0 0 auto', overflow: 'visible', width: 'auto', 'min-width': '0', 'max-width': 'none', height: R3H + 'px', 'min-height': R3H + 'px', 'max-height': R3H + 'px', padding: '0' }); });
    r3e.forEach(function (e) { if (!e) return; try { if (_hideR3) set(e, { display: 'none' }); else if (e.style.getPropertyValue('display') === 'none') e.style.removeProperty('display'); } catch (_) { } });
    if (r3 && !stripOff) {
      for (var k2 = 0; k2 < 16 && r3.scrollWidth > r3.clientWidth && rf > 7; k2++) {
        rf = Math.round((rf - 0.4) * 10) / 10;
        r3e.forEach(function (e) { if (e) e.style.setProperty('font-size', rf + 'px', 'important'); });
      }
      if (_padR !== 6 && rf < 9) { /* v3570: only a screen that would fall under 9 px gives the reserved space back; 412 with 6-digit coordinates keeps it (font 10.2) and the row never runs under the column */ _padR = 6; set(r3, { padding: '0 6px 0 ' + (M + TOGW + 1) + 'px' }); rf = 11; r3e.forEach(function (e) { if (e) e.style.setProperty('font-size', rf + 'px', 'important'); }); }
    }
    /* both hide buttons are 30 x 30 with a 20 px arrow: the left one keeps the coordinates row's y, the right one too */
    /* the strip-hide arrow never hides itself: it stays in place so it can always open the rows again */
    if (tog) { set(tog, { display: 'flex' }); pin(tog, M, y3, TOGW, TOGW); }
    /* v3420: hiding row 2 must not move anything that stays visible - the column keeps the same y */
    var cy = y3 + TOGW + GV, cx = W - EDGE - CV;
    for (var i = 0; i < col.length; i++) { if (colOff) set(col[i], { display: 'none' }); else { pin(col[i], cx, cy + i * (CV + GV), CV, CV); set(col[i], { 'z-index': '91' }); scale(col[i], CV, 40, IC); } }
    var cb = id('scFmtColBtn');
    if (!cb) {
      cb = document.createElement('button'); cb.id = 'scFmtColBtn'; cb.type = 'button';
      cb.setAttribute('aria-label', 'Hide column'); cb.textContent = '\u25C0';
      cb.style.cssText = 'position:fixed;z-index:76;border:1px solid #46505f;background:#161b22;color:#c9d1d9;border-radius:6px;font-size:11px;padding:0;line-height:1;';
      cb.onclick = function () { var on = !hidden(CK); try { localStorage.setItem(CK, on ? '1' : '0'); } catch (e) {} applyNow(); };
      document.body.appendChild(cb);
    }
    /* the hide button sits at the top of the column, on the coordinates row's own y: 40 x 20, glyph 16 */
    pin(cb, W - EDGE - TOGW, y3, TOGW, TOGW);
    /* v3427: the icon block below writes 20 px on this same button, so 16 here was overwritten inside the same pass and the
       glyph flipped 16/20 about eleven times a second. v3426 shows 20 px, so both writers say 20. */
    set(cb, { 'font-size': '20px', 'line-height': '1', display: 'flex', 'align-items': 'center', 'justify-content': 'center' });
    var allP = r1.concat(r2, col).concat([tog]);
    /* the bar is re-rendered: every other copy of the same button is pinned where the live one sits */
    try {
      var want = {};
      r1.concat(r2, col).forEach(function (e) { if (e && e.id) { var q = e.getBoundingClientRect(); want['#' + e.id] = q; } });
      [].slice.call(document.querySelectorAll('.sc-dk,.fab-btn,.sc-tb')).forEach(function (e) {
        if (r1.indexOf(e) >= 0 || r2.indexOf(e) >= 0 || col.indexOf(e) >= 0) return;
        var tx = (e.innerText || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!tx) return; /* an icon-only button must never be matched to another icon-only button */
        var hit = null;
        r1.concat(r2, col).forEach(function (m) { if (!hit && m && (m.innerText || '').replace(/\s+/g, ' ').trim().toLowerCase() === tx) hit = m; });
        if (!hit) return;
        var q = hit.getBoundingClientRect();
        /* v3423: a copy takes the size its live button was PINNED to, not the raw measured height. The measured height jitters
           by a fraction of a pixel between passes, and scale() turns that into a 1 px font-size step (14 px / 15 px), so the
           copy and the live button wrote a different size on every pass and the pass never settled. z-index comes from the
           inline value the layout wrote, not from the computed one, which alternates with whatever ran last. */
        var _t = hit.__scFmtTarget, _h = (_t && _t.h) ? _t.h : Math.round(q.height), _w = (_t && _t.w) ? _t.w : Math.round(q.width);
        pin(e, Math.round(q.left), Math.round(q.top), _w, _h); set(e, { 'z-index': hit.style.getPropertyValue('z-index') || '90' }); scale(e, _h, 40); allP.push(e);
      });
    } catch (e) {}
    /* v3447 (owner rule: one writer, no exception): fitLabels owns EVERY label of the dock, the ribbon and the topbar.
       The labels that were not in allP kept the CSS base size (13 px at 360), which is the clipping in the 3x images. */
    try {
      var _allLb = allP.slice();
      document.querySelectorAll('button, .sc-dk, .sc-tb, .sc-rail-btn, .fab-btn').forEach(function (b) {
        if (_allLb.indexOf(b) < 0) _allLb.push(b);
      });
      fitLabels(_allLb); /* v3447: fitLabels is the ONLY writer of a bar label size - the stack pass below was a second writer and flipped 6.5 <-> 6.0 */
      /* v3576 (Main 13:12): the twelve dock tiles each got their own size from that fit (9.5 to 13 px side by side, and four of
         them overflowed by 1 px). The owner's order: ONE size per screen, the largest that leaves every tile unclipped. The
         size is measured with the canvas, not by writing it into the page and reading back, so no tile is re-laid out while
         the size is being chosen. */
      /* the dock row's size is set by its own bounded passes (see the timers below); calling it from every format pass
         wrote the label twice a second on an idle board (gate 8). */
      __scSnap();
      try { __scBlockFit(_allLb); } catch (e) {}
    } catch (e) {}
    /* the owner's order: both hide buttons keep their box, their glyphs grow to 16 px */
    /* both hide buttons keep their box: the column arrow 16 px, the strip arrow 20 px (the most that fits a 20 px row) */
    [{ el: cb, ic: 20 }, { el: tog, ic: 20 }].forEach(function (o) {
      var h = o.el; if (!h) return;
      set(h, { 'font-size': o.ic + 'px', 'line-height': '1' });
      [].slice.call(h.querySelectorAll('span,div,b,i,em')).forEach(function (c) {
        sv(c, 'font-size', o.ic + 'px', 'important');
        sv(c, 'line-height', '1', 'important');
        sv(c, 'white-space', 'nowrap', 'important');
      });
      [].slice.call(h.querySelectorAll('svg,img')).forEach(function (g) {
        sv(g, 'width', o.ic + 'px', 'important'); sv(g, 'height', o.ic + 'px', 'important');
        sv(g, 'max-width', o.ic + 'px', 'important'); sv(g, 'max-height', o.ic + 'px', 'important');
        sv(g, 'display', 'block', 'important');
      });
    });
    /* item 8: the drawing-tabs row -15 px and the search row 25 px high; their bottom edge is the ad engine's */
    var tw = id('scDwgTabs'), cb2 = id('scCmdBar'), adS = id('scAdSlot');
    if (tw) set(tw, { height: '20px', 'min-height': '20px' });
    /* the two bottom rows sit directly on top of the ad space: a 1 px gap, never a hole */
    if (adS) {
      /* the owner's order: the ad space is 150 px, glued to the bottom of the screen, its top pinned so nothing drifts */
      var ADH = 150, adTop = innerHeight - ADH;
      set(adS, { height: ADH + 'px', 'min-height': ADH + 'px', 'max-height': ADH + 'px', top: adTop + 'px', bottom: 'auto', position: 'fixed' });
      /* the command row 1 px above the ad, the drawing-tabs row 1 px above that */
      if (cb2) set(cb2, { bottom: (ADH + 1) + 'px' });
      /* v3636 (Main 22/12 02:13): when the command row grows to hold a wrapped move hint, the tabs row must rise with it -
         no overlap in any state. The height is read from the same wrap test the row itself uses. */
      var _twH = 25;
      try { var _p0 = cb2 && cb2.querySelector('.pr'); if (_p0 && _p0.style.getPropertyValue('height') === 'auto') _twH = Math.max(25, _p0.offsetHeight); } catch (_e0) { }
      if (tw) set(tw, { bottom: (ADH + 1 + _twH + 1) + 'px' });
    }
    /* the command suggestions must never sit over the Enter button: the list ends above the command bar */
    var sgs = id('scCmdSug');
    if (sgs && cb2) {
      var bq2 = cb2.getBoundingClientRect();
      set(sgs, { bottom: Math.round(innerHeight - bq2.top + 6) + 'px' });
    }
    if (cb2) {
      /* v3636 (Main 22/12 02:01): the move hint in #scCmdBar .pr wraps to 3 lines (3 x 14.3 = 42.9 px) at 411 and its last
         line was cut at the bar's 25 px edge (rect 755..793 inside a bar ending at 786). The bar now takes the height its own
         label needs and grows upward: its bottom edge, its width, the label's font, its colour and its horizontal place never
         move. When the label already fits one 25 px line - every state measured on 320/360/411/480/600 - the value written is
         25 and nothing moves. The tabs row stands on the bar, so it takes the same height into account (v296). */
      var _prL = cb2.querySelector('.pr');
      var _wrap = !!(_prL && _prL.style.getPropertyValue('height') === 'auto');
      var _cbH = _wrap ? Math.max(25, Math.ceil(_prL.scrollHeight)) : 25;
      if (_wrap) {
        /* the label's own fitter (prFit, v3623) owns the height in wrap mode: the row follows it instead of clamping it back
           to 25 px. Height is the only value this changes; min 25 px keeps every fitting state exactly as it was. */
        if (cb2.style.getPropertyValue('height') !== 'auto') cb2.style.setProperty('height', 'auto', 'important');
        if (cb2.style.getPropertyValue('min-height') !== '25px') cb2.style.setProperty('min-height', '25px', 'important');
        if (cb2.style.getPropertyValue('max-height') !== 'none') cb2.style.setProperty('max-height', 'none', 'important');
      } else {
        set(cb2, { height: '25px', 'min-height': '25px', 'max-height': '25px' });
      }
      if (tw && adS) set(tw, { bottom: (ADH + 1 + _cbH + 1) + 'px' });
      /* v3636: the label's own fitter (prFit, v3623) can put the move hint in wrap mode after this pass has run, and the
         row stayed at 25 px - the hint's last line was cut at the row's edge. This keeps the row's height equal to what the
         label needs, and writes nothing at all while the two already agree (every fitting state stays byte-identical). */
      var _syncBar = function () {
        try {
          var pr3 = cb2.querySelector('.pr'); if (!pr3) return;
          var wrap = pr3.style.getPropertyValue('height') === 'auto';
          var wantH = wrap ? 'auto' : '25px', wantMH = wrap ? 'none' : '25px';
          if (cb2.style.getPropertyValue('height') !== wantH || cb2.style.getPropertyValue('max-height') !== wantMH) {
            cb2.style.setProperty('height', wantH, 'important');
            cb2.style.setProperty('min-height', '25px', 'important');
            cb2.style.setProperty('max-height', wantMH, 'important');
          }
          var tw3 = document.getElementById('scDwgTabs'), ad3 = document.getElementById('scAdSlot');
          if (tw3 && ad3) {
            var hh = wrap ? Math.max(25, pr3.offsetHeight) : 25, want2 = (150 + 1 + hh + 1) + 'px';
            if (tw3.style.getPropertyValue('bottom') !== want2) tw3.style.setProperty('bottom', want2, 'important');
          }
        } catch (_e) { }
      };
      /* v3889 (owner 25/12, measured at 6x throttle on the 12.7 MB board): this pass runs on every apply() - resize,
         mutation, tab return - and each run armed ANOTHER 120 ms interval that was never cleared. Measured in a 3.9 s
         idle window with no touch: the sync pass fired 1,223 times, with querySelectorAll + getBoundingClientRect +
         setProperty on every fire. One interval is armed once now; the pass itself is unchanged. */
      /* v3891 (Main 25/12, measured on the fixed-window metric): the one interval this pass armed fired every 120 ms for
         the whole session - about twelve times in a 1.5 s command window, and each fire queries and reads layout. It cost
         24-32 ms of main-thread work on every command while the thing it watches (the hint's wrap state) only changes when
         that element's style changes. A MutationObserver on the same box does the same job and costs nothing at rest. */
      _syncBar();
      try {
        if (!cb2.__scSyncBarMo) {
          cb2.__scSyncBarMo = new MutationObserver(function () { try { _syncBar(); } catch (_) { } });
          cb2.__scSyncBarMo.observe(cb2, { attributes: true, subtree: true, attributeFilter: ['style'] });
        }
      } catch (_) { }
      /* v3576 (Main 12:39/12:50): a 21 px box left the Enter button's own word 2 px taller than the box (scrollHeight 21,
         clientHeight 19), so it read as clipped at every width. The button takes 24 px inside the 25 px bar - its height,
         the bar and every other control stay exactly where they were. This is the only place that writes these heights. */
      [].slice.call(cb2.querySelectorAll('input,button')).forEach(function (e) { var _h = (e.tagName === 'BUTTON') ? 24 : 21; set(e, { height: _h + 'px', 'min-height': _h + 'px', 'max-height': _h + 'px' }); });
    }
    /* the owner's order: Home on a light yellow ground, its label and icon in a colour that reads on it (contrast > 4.5:1) */
    if (home) {
      set(home, { 'background-color': '#FFF4B8', background: '#FFF4B8', color: '#1B1B1B' });
      [].slice.call(home.querySelectorAll('span')).forEach(function (c) {
        if ((c.innerText || '').trim()) {
          /* v3428: the same two values went on the Home label on every pass - 330 writes in ten idle seconds. A marker attribute
             says this pass already owns that colour, so the values are written once and never again while they stay ours. */
          if (c.getAttribute('data-sc-own') !== 'home') { c.style.setProperty('color', '#1B1B1B', 'important'); c.style.setProperty('-webkit-text-fill-color', '#1B1B1B', 'important'); c.setAttribute('data-sc-own', 'home'); }
        }
      });
    }
    /* the owner's order: one button folds the two bottom rows (drawing tabs + command strip) together and opens them again */
    var bb = id('scFmtBotBtn');
    if (!bb) {
      bb = document.createElement('button'); bb.id = 'scFmtBotBtn'; bb.type = 'button';
      bb.setAttribute('aria-label', 'Hide bottom rows');
      bb.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation();
        var on = !hidden('sc_fmt_bottom');
        try { localStorage.setItem('sc_fmt_bottom', on ? '1' : '0'); } catch (e) {}
        applyNow(); };
      document.body.appendChild(bb);
    }
    var botOff = hidden('sc_fmt_bottom');
    if (tw) set(tw, { display: botOff ? 'none' : 'flex' });
    if (cb2) set(cb2, { display: botOff ? 'none' : 'flex' });
    var adT = adS ? Math.round(adS.getBoundingClientRect().top) : innerHeight - 60;
    /* v3515 (reviewer 19 Dec): the button sat on the drawing-tabs row (800 px2 at 320/360/412) and under the option
       chips while a command ran. It now sits just above whichever row is on top - the option bar when a command runs,
       the tabs row otherwise. Same size, same glyph, same behaviour; only its vertical place moves. */
    /* v3545 (owner 20 Dec 16:02: 'the button under the board moves 56 px when TEXT starts'): the place was taken from the
       option bar while a command ran and from the tabs row otherwise, so every command start lifted the button 56 px and
       put it back at the end. It now takes its place from the bottom rows only - the same place with a command running and
       without one. */
    var _above = adT;
    try { if (tw && tw.getBoundingClientRect().height > 0) _above = Math.round(tw.getBoundingClientRect().top); } catch (e) { }
    /* v3530 (owner 20 Dec: 'the hide-rows button does not stay in one place'): with the bottom rows hidden the tabs row
       has no box, so its top read 0 and the button jumped to y=4 - over the top bar. It keeps the y it had the last time
       the rows were visible, and it is never allowed above y=76, which is below the top bar on every width. */
    var _btnY = Math.max(76, _above - 40 - 4);
    if (botOff && window.__scBotBtnY) _btnY = window.__scBotBtnY; else window.__scBotBtnY = _btnY;
    pin(bb, innerWidth - EDGE - 40, _btnY, 40, 40);
    set(bb, { 'background-color': '#161b22', background: '#161b22', color: '#c9d1d9', 'font-size': '15px', 'line-height': '1',
      display: 'flex', 'align-items': 'center', 'justify-content': 'center', 'z-index': '92', border: '1px solid #46505f' });
    /* v3934 (Main 26 Dec 23:26, reproduced at 360x800 with 4x throttle): this button is fixed at z-index 92 and the
       command's option bar sits at z-index 70, so with a polyline of 3+ points the bar grows up under the button and
       the button swallowed the tap meant for «إنهاء ✔» - elementFromPoint at the chip's centre returned scFmtBotBtn
       and the polyline could never be finished by touch (a scripted .click() still worked, which is why it looked fine).
       Nothing moves, nothing changes size, colour or place: while the option bar's box overlaps this button, the
       button stops taking the tap and the command chip underneath takes it. */
    try {
      var _ob = document.getElementById('scOptBar');
      var _rb = bb.getBoundingClientRect(), _ro = _ob ? _ob.getBoundingClientRect() : null;
      var _ov = !!(_ro && _ro.width > 0 && _ro.height > 0 && _rb.left < _ro.right && _rb.right > _ro.left && _rb.top < _ro.bottom && _rb.bottom > _ro.top);
      bb.style.pointerEvents = _ov ? 'none' : '';
    } catch (_e) { }
    var bg2 = botOff ? '\u25B2' : '\u25BC'; if (bb.textContent !== bg2) bb.textContent = bg2;
    var gl = colOff ? '\u25B6' : '\u25C0'; if (cb.textContent !== gl) cb.textContent = gl;
  }
  window.__scFmtN = 0; window.__scFmtErr = '';
    /* v3445: one last writer for the readout's overflow, so the resting value cannot depend on which engine passed last */
    try { var _cdO = document.getElementById('coordDisplay'); if (_cdO && _cdO.style.getPropertyValue('overflow') !== 'visible') _cdO.style.setProperty('overflow', 'visible', 'important'); } catch (e) {}

  /* v3520 (owner 20 Dec, speed/jitter): this loop re-armed itself every frame for ever, so an idle board kept the
     compositor awake - measured 203 requestAnimationFrame calls per second in 10 s of complete stillness, with the
     pass body doing nothing because __dirty was already false. It now arms only when there is work, and stops. */
  var __loopArmed = 0;
  function armLoop() { if (__loopArmed) return; __loopArmed = 1; try { requestAnimationFrame(loop); } catch (e) { __loopArmed = 0; } }
  function loop() { __loopArmed = 0; try { if (__dirty && !__load) { __dirty = false; __pass(); window.__scFmtN++; window.__lastPassEnd = performance.now(); } } catch (e) { window.__scFmtErr = String(e && e.message || e); } if (__dirty && !__load) armLoop(); }
  var tog = document.getElementById('scQtTog');
  function wireTog() {
    var t = document.getElementById('scQtTog');
    if (!t || t.__scFmtWired) return; t.__scFmtWired = 1;
    var old = t.onclick;
    t.onclick = function (ev) {
      /* v3406: this engine lays nothing out in landscape (apply() returns at once), so the button must fall back to the
         handler it replaced, or a tap does nothing at all and the quick row can never be opened again in landscape */
      if (innerWidth > innerHeight && old) return old.call(t, ev);
      ev.preventDefault(); ev.stopPropagation();
      /* v3545 (owner 20 Dec: 'the hide button hides some things and not others'): this button is the quick-tools-row button and
         it wrote the STRIP key (sc_fmt_strip), which hides the whole third ribbon row - the coordinate readout and the SNAP
         line with it. It now writes the same key its own row uses (sc_qt_off), so one tap hides row 2 only and the readout
         stays where it is. */
      var QK = 'sc_qt_off';
      var on = !hidden(QK); try { localStorage.setItem(QK, on ? '1' : '0'); } catch (e) {}

      /* v3516 (owner 19 Dec 18:35): this button is the ONE owner of the row-2 state. It sets the class the stylesheet
         keys on as well as the key, so both paths agree and the restore clears both at the same moment. */
      try { document.documentElement.classList.toggle('sc-qt-off', on); } catch (e) { }
      try { window.__scQtChangedAt = Date.now(); } catch (e) { }
      applyNow();
    };
  }
  /* v3418: two attempts only - immediately and after the first paint. A late re-created toggle is caught by the
     childList observer below, which calls wireTog() itself. */
  try { wireTog(); applyNow(); } catch (e) {}
  requestAnimationFrame(function () { requestAnimationFrame(function () { try { wireTog(); applyNow(); } catch (e) {} }); });
  window.addEventListener('resize', function () { setTimeout(function () { try { kick(); } catch (e) {} }, 60); });
  armLoop();
  try {
    var mo = new MutationObserver(function (recs) { if (window.__scBusy) return; for (var i = 0; i < recs.length; i++) { var t = recs[i].target; if (t && t.closest && (t.closest('#scDwgProg') || t.closest('#scTwProbe'))) continue;
      /* v3755 (owner order 14 Dec, 'stop every icon from shaking'; traced 23 Dec 02:27): the coordinate readout is inside
         .top-ribbon, so every time its text changed this observer set __dirty and the whole format pass ran - measured
         __scFmtN climbing 3 times a second on a board at rest, and each pass rewrote the GPS tile's label style with a
         six-character difference (inline style 462 <-> 456 chars), which is the flicker the owner saw. The pass already
         skips #coordDisplay's own sizing (v274), so a readout write can never make the layout stale. */
      { const _tel = (t && t.nodeType === 3) ? t.parentElement : t; if (_tel && _tel.closest && _tel.closest('#coordDisplay')) continue; } /* v3755: a text node has no closest(), so the readout's own text writes slipped past the check above */
      /* v3453 (owner 16 Dec): a label's text is written by the text pass, not by the layout. Swapping that text node re-armed
         the whole format pass ~6 times a second for ever (the pass rewrote it, the observer saw it, the pass ran again). The
         label's own size is measured in the same pass that writes the text, so nothing goes stale by ignoring it here. */
      if (t && t.closest && t.closest('.lb,.sc-dk-lb')) continue;
      try { wireTog(); } catch (e) {} __dirty = true; armLoop(); return; } });
    /* v3448: watch only what the pass formats */ ['#scDock', '.top-ribbon', '.fab-container', '.sc-rail'].forEach(function (sel) { try { var el = document.querySelector(sel); if (el) mo.observe(el, { childList: true, subtree: true }); } catch (e) {} });
  } catch (e) {}
  /* v3415: every case the per-frame pass used to fix silently now gets its own trigger */
  function rst() { try { var a = document.querySelectorAll('[style]'); for (var i = 0; i < a.length; i++) { if (a[i].style) a[i].style.__scC = null; } } catch (e) {} }
  var __dirty = true, __last = 0, __load = false, __lastN = -1, __still = 0;
  /* v3417: while a drawing is loading the rows are static, so the engine stands down and resumes once with a full pass */
  setInterval(function () { try {
    var n = (typeof entities !== 'undefined' && entities) ? entities.length : -1;
    var prog = !!document.getElementById('scDwgProg');
    if (prog || (n > 0 && n !== __lastN)) { __load = true; __still = 0; __settled = false; }
    else if (__load) { __still++; if (__still >= 5) { __load = false; applyNow(); } }
    __lastN = n;
  } catch (e) {} }, 250);
  /* v3418: the board is not ready until the import tail has settled - hold the report card's OK until then */
  var __lastW = 0, __lastN2 = -1, __stillN = 0, __settled = true, __settledN = -1;
  try { var __W0 = window.Worker; if (__W0 && !__W0.__scTail) { var __W1 = function (u, o) { var w = new __W0(u, o); try { w.addEventListener('message', function () { __lastW = performance.now(); }); } catch (e) {} return w; }; __W1.__scTail = 1; __W1.prototype = __W0.prototype; window.Worker = __W1; } } catch (e) {}
  setInterval(function () { try {
    var n2 = (typeof entities !== 'undefined' && entities) ? entities.length : -1;
    if (n2 !== __lastN2) { __lastN2 = n2; __stillN = 0; } else { __stillN++; }
    var ok = (performance.now() - __lastW > 700) && __stillN >= 2;
    if (!ok) { __settled = false; return; }
    /* v4170 (QA, measured on the 51,807-item board): this ran the settled pass AND SC_ensureIds every 250 ms for ever -
       measured 16 passes in 4 s of a still board, 28 ms each, four of them landing inside one pinch. The settle is now
       latched to the drawing it settled: same count means the work is already done, and only a new count (a real change)
       lets it run again. Same pass, same moment after a load, one per drawing instead of four a second. */
    var _settleKey = n2 + '|' + __lastW;
    if (__settledN === _settleKey) return;
    /* never lay the board out under a moving finger: the next tick does it, 250 ms at most after the finger lifts. */
    if (window.__scDrag || window.__scGesture) return;
    if (!__settled) {
      __settled = true; __load = false;
      try { if (typeof window.SC_ensureIds === 'function') window.SC_ensureIds(); } catch (e) {}
      applyNow();
      __settledN = _settleKey;
    }
  } catch (e) {} }, 250);
  var __burst = 0;
  /* v3448: MutationObserver delivers its records in a microtask AFTER the pass has returned, so a flag set during the
     pass is already back to 0 when the observer runs and the pass re-armed itself for ever. takeRecords() throws the
     pass's own records away before they are ever delivered: the loop can no longer feed itself. */
  function __pass() { window.__scBusy = 1; try { rst(); apply(); } finally { try { if (mo && mo.takeRecords) mo.takeRecords(); } catch (e) {} window.__scBusy = 0; } }
  window.SC_stylePassNow = function () { try { window.__scPassPending = 0; var _p = window.__scPassForce; window.__scPassForce = 1; try { if (typeof __pass === 'function') __pass(); } finally { window.__scPassForce = _p; } } catch (e) { } };
  function kick() { __dirty = true; armLoop(); if (__burst) return; __burst = 1;
    /* v3477: one kick scheduled six full format passes (0/100/250/500/900/1500 ms) and every one of them ran even when
       nothing had changed since the previous one - measured at ~40 ms per pass. The burst now runs a pass only when the
       dirty flag is still set, exactly like __scFlush; any real change re-kicks and re-arms the burst. */
    [0, 100, 250, 500, 900, 1500].forEach(function (t) { setTimeout(function () { try { if (!__load && __dirty) { __dirty = false; __pass(); window.__lastPassEnd = performance.now(); } } catch (e) {} }, t); });
    setTimeout(function () { __burst = 0; }, 1600); }
  window.__scFlush = function () { if (__dirty) { __dirty = false; try { __pass(); } finally { window.__lastPassEnd = performance.now(); } } };
  function applyNow() { __dirty = false; try { __pass(); } finally { window.__lastPassEnd = performance.now(); } }
  /* v3545: the single entry point for 'lay the board out once, now' - the row-hide button uses it so the engine stays the
     only writer of every button's place and size. */
  window.__scFmtApplyNow = applyNow;
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(kick); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', kick); } catch (e) {}
  /* v3448: only a real change of these attributes kicks - a rewrite of the same value is not a change */
  /* v3545 (owner 20 Dec 15:02: 'every icon shakes with the hide button'): the quick-row hide is a class on <html>, and this
     observer watched <html>'s class - so one tap on #scQtTog kicked the whole burst again and the layout settled over seven
     frames (43 boxes moving, up to 264 px). The toggle already lays the board out once, synchronously, in applyNow(); its own
     class is therefore left out of the signature and cannot re-arm the burst. */
  try { var __aSig = ''; new MutationObserver(function () { var s = (document.documentElement.getAttribute('data-sc-lang') || '') + '|' + (document.documentElement.getAttribute('data-sc-dir') || '') + '|' + String(document.documentElement.className || '').replace(/(^|\s)sc-qt-off(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); if (s === __aSig) return; __aSig = s; kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang', 'data-sc-dir', 'class'] }); } catch (e) {}
  try { if (window.visualViewport) { var __vvW = window.visualViewport.width; window.visualViewport.addEventListener('resize', function () {
    /* v3718: the address bar sliding up and down during a touch drag fires resize with the same width. Only a real width change
       is a layout change; a finger on the board defers even that until it lifts. */
    if (window.__scDrag) { window.__scFitPend = 1; return; }
    var w = window.visualViewport.width; if (Math.abs(w - __vvW) < 1) return; __vvW = w;
    clearTimeout(window.__scVvT); window.__scVvT = setTimeout(kick, 250);
  }); } } catch (e) {}
  /* v3448: the pass writes the modal's own style, so watching that attribute kicked the pass again for ever.
     Now only a change of the modal's shown/hidden state kicks. */
  try { var __md = document.getElementById('universalModal'); if (__md) { var __mSig = ''; var __mShown = function () { var s = (__md.getAttribute('style') || ''); var disp = /display\s*:\s*none/.test(s) ? 'none' : 'shown'; return disp + '|' + (__md.className || ''); }; __mSig = __mShown();
    new MutationObserver(function () { var s = __mShown(); if (s === __mSig) return; __mSig = s; kick(); }).observe(__md, { attributes: true, attributeFilter: ['style', 'class'] }); } } catch (e) {}
  /* v3448 (owner 16 Dec: "عالجها"): the observer watched the dock and the ribbon, and the format pass itself changes their
     size by a fraction of a pixel - so the pass kicked itself every frame and the board never rested. It now compares the
     rounded size and only kicks when the size really changed. No visual value changes: same pass, same triggers. */
  try { if (window.ResizeObserver) {
    var __roLast = '';
    var __ro = new ResizeObserver(function (es) {
      var s = '';
      try { for (var i = 0; i < es.length; i++) { var t = es[i].target, r = es[i].contentRect || {}; s += (t.id || t.className || '?') + ':' + Math.round(r.width) + 'x' + Math.round(r.height) + ';'; } } catch (e) { s = 'x'; }
      if (s === __roLast) return;
      __roLast = s; kick();
    });
    var __dk = document.getElementById('scDock'); if (__dk) __ro.observe(__dk); var __rb = document.querySelector('.top-ribbon'); if (__rb) __ro.observe(__rb); } } catch (e) {}
  /* v3423: this used to kick the whole format pass every 400 ms whatever happened, so an idle board re-measured every button
     forever (21 passes and 4,180 rect reads in three seconds). The pass depends on a handful of inputs only - the viewport, the
     number of layout buttons, the language and the drawing - so the timer now kicks only when one of them changed. Every real
     event (resize, language, fonts, a re-render, the modal) still kicks on its own, and a child-list mutation still sets __dirty. */
  var __sig = '';
  function extSig() {
    try {
      return innerWidth + 'x' + innerHeight + '|' + document.querySelectorAll('button,.fab-btn,.sc-dk,.sc-tb').length +
        '|' + (document.documentElement.getAttribute('data-sc-lang') || '') + '|' + (document.documentElement.getAttribute('data-sc-dir') || '') +
        '|' + ((typeof entities !== 'undefined' && entities) ? entities.length : -1);
    } catch (e) { return 'x'; }
  }
  setInterval(function () { try { var s = extSig(); if (s !== __sig) { __sig = s; applyNow(); } } catch (e) {} }, 400);
})();

/* ============================================================================
   v3623 (Main 20:43/20:46, Mando item 2 «أصغر نص ≥ 9px»): the fab labels and the three column buttons were the
   last text on screen below 9 px (measured on v3623 at 412: «ID POINT» and «DIST» 8.4 px, #scBtnSize 8.1 px).
   This pass puts them back on the 9 px floor after every render, on load and on resize. It writes ONLY when the
   size on screen is below 9, so a board at rest still writes nothing (idle stayed 0 writes/s on v3623 and must
   stay 0). Nothing about a button's box, place, colour or wording changes: measured, «ID POINT» wraps to two
   lines inside the same 40x40 tile and «DIST» stays one line, both inside the same button.
   ============================================================================ */
(function () {
  /* v4015 (Main 04:29): the three property buttons are NOT clamped here any more. Their size is decided once by the
     deterministic rule in fit() (12.1 px on a wide screen, 8.1 px on a narrow one); this pass raised anything under 9 px
     back to 9 px and that second write is what made the same screen show 12.1 / 10.65 / 9 px on different loads
     (traced: b5.js:6699 wrote 9px after fit() had written 8.1px). The LABELS inside them keep their 9 px floor. */
  var SEL = '.fab-container .fab-btn .lb';
  function lab9() {
    try {
      var els = document.querySelectorAll(SEL);
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (!e || !e.offsetHeight) continue;
        var fs = parseFloat(getComputedStyle(e).fontSize) || 0;
        if (fs && fs < 9) e.style.setProperty('font-size', '9px', 'important');
      }
    } catch (_) { }
  }
  window.SC_lab9 = lab9;
  try {
    var o = window.render;
    if (typeof o === 'function' && !o.__lab9) {
      var w = function () { var r = o.apply(this, arguments); lab9(); return r; };
      w.__lab9 = 1; window.render = w;
    }
  } catch (_) { }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(lab9, 1500); });
  else setTimeout(lab9, 1500);
  var t = null;
  window.addEventListener('resize', function () { if (t) clearTimeout(t); t = setTimeout(lab9, 250); });
  setTimeout(lab9, 4000);
})();

/* ============================================================================
   v3623 (Mando 20:48 through Main: «ولو ضغطت عليه يختفي»): tapping the idle guidance line hides it, and the space it
   gives up goes back to the drawing. Only the idle hint is touched - a tool's own command prompt is never hidden - and
   no button, row or wording changes. No invented way back: the line stays hidden until the app itself writes a new
   hint (a tool change) or the page reloads.
   The hit is taken by the point, not by the element: measured on 412, elementFromPoint over the hint row returns the
   board canvas, so a listener on the hint itself would never fire.
   ============================================================================ */
(function () {
  function isHint(t) { return /تحريك: اسحب|PAN: drag/i.test(String(t || '')); }
  function hintEl() {
    try {
      var a = document.querySelectorAll('#scCmdBar .pr');
      for (var i = 0; i < a.length; i++) { if (a[i].offsetHeight && getComputedStyle(a[i]).display !== 'none' && isHint(a[i].textContent)) return a[i]; }
    } catch (_) { }
    return null;
  }
  function hide(e) {
    try {
      var pr = hintEl(); if (!pr) return;
      var r = pr.getBoundingClientRect();
      var x = (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX;
      var y = (e.touches && e.touches[0]) ? e.touches[0].clientY : e.clientY;
      if (x == null || y == null) return;
      if (x < r.left || x > r.right || y < r.top - 4 || y > r.bottom + 4) return;
      pr.style.setProperty('display', 'none', 'important');
      var bar = document.getElementById('scCmdBar');
      if (bar) bar.style.setProperty('height', 'auto', 'important');
      try { e.preventDefault(); e.stopPropagation(); } catch (_) { }
    } catch (_) { }
  }
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('touchstart', hide, { capture: true, passive: false });
  document.addEventListener('mousedown', hide, true);
})();

/* ============================================================================
   v3625 (Main 21:19, decision (ب), after Mando: «بقول بيظهروا فوق بعض»): DIST and ID POINT were laid out on the same slots
   as the rail buttons. Measured in a CLEAN profile (no saved layout): DIST 369,119 and ID POINT 369,160 on 412x915, and
   241,90 / 241,118 on 270x585 - elementFromPoint at the centre of each returned «رسم» / «قياس», not the fab button. The
   cause is the fab container sharing the rail column's top, so its two children flow into the first two rail slots. A
   z-index cannot fix it: .fab-container is its own stacking context (z 40) and the rail buttons carry z 91.
   This pass does nothing at all unless a fab button is really covered by the rail (elementFromPoint). When it is, the
   covered button is put in the first free slot BELOW the lowest rail button, in the same column and the same size, one tile
   gap apart, DIST above ID POINT. A button that is not covered is never touched, so an arrangement the owner saved in
   sc_layout stays exactly where he put it. If there is not enough room for the button, nothing is written.
   ============================================================================ */
(function () {
  var GAP = 4;
  function visible(e) { if (!e || !e.offsetHeight) return false; var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05; }
  function place() {
    try {
      var fabs = [].slice.call(document.querySelectorAll('.fab-container .fab-btn')).filter(function (e) {
        return visible(e) && !e.id; /* #scFabGps keeps its own place - it is not one of the two column buttons */
      });
      if (!fabs.length) return;
      var vw = innerWidth, vh = (window.visualViewport && window.visualViewport.height) || innerHeight;
      var rail = [].slice.call(document.querySelectorAll('#scDock .sc-dk,#scTopbar button,.sc-tb,.sc-rail-btn')).filter(function (e) {
        if (!visible(e) || fabs.indexOf(e) >= 0) return false;
        var r = e.getBoundingClientRect();
        return r.left > vw * 0.55 && r.top > vh * 0.12;
      });
      if (!rail.length) return;
      var covered = fabs.filter(function (f) {
        var r = f.getBoundingClientRect();
        var at = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
        if (!at || at === f || f.contains(at)) return false;
        return rail.some(function (e) { return e === at || e.contains(at); }) || !!(at.closest && at.closest('#scDock'));
      });
      if (!covered.length) return; /* the owner's own arrangement, or a column that already works: nothing to do */
      var lowest = 0, colLeft = null;
      rail.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.bottom > lowest) lowest = r.bottom; if (colLeft === null) colLeft = Math.round(r.left); });
      var keep = fabs.filter(function (f) { return covered.indexOf(f) < 0; }).map(function (f) { return f.getBoundingClientRect(); });
      var order = covered.slice().sort(function (a, b) { return (/DIST|مسافة/.test(a.innerText || '') ? 0 : 1) - (/DIST|مسافة/.test(b.innerText || '') ? 0 : 1); });
      var plan = [], slot = Math.round(lowest + GAP);
      for (var i = 0; i < order.length; i++) {
        var th = Math.round(order[i].getBoundingClientRect().height) || 40;
        for (var g = 0; g < 40; g++) {
          var clash = keep.some(function (r) { return slot < r.bottom + GAP && slot + th + GAP > r.top; });
          if (!clash) break;
          slot += th + GAP;
        }
        if (slot + th > vh - 4) return; /* no room below the column: write nothing rather than invent a place */
        plan.push([order[i], slot]);
        slot += th + GAP;
      }
      plan.forEach(function (p) {
        var f = p[0], top = p[1] + 'px';
        if (f.style.getPropertyValue('top') !== top) f.style.setProperty('top', top, 'important');
        if (f.style.getPropertyValue('bottom') !== 'auto') f.style.setProperty('bottom', 'auto', 'important');
        if (colLeft !== null && f.style.getPropertyValue('left') !== colLeft + 'px') f.style.setProperty('left', colLeft + 'px', 'important');
        if (f.style.getPropertyValue('right') !== 'auto') f.style.setProperty('right', 'auto', 'important');
      });
    } catch (_) { }
  }
  window.SC_fabPlace = place;
  try {
    var o = window.render;
    if (typeof o === 'function' && !o.__fabplace) { var w = function () { var r = o.apply(this, arguments); try { place(); } catch (_) { } setTimeout(place, 80); return r; }; w.__fabplace = 1; window.render = w; }
  } catch (_) { }
  function boot() { setTimeout(place, 2200); setTimeout(place, 5000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  var t = null;
  window.addEventListener('resize', function () { if (t) clearTimeout(t); t = setTimeout(place, 300); });
  window.addEventListener('orientationchange', function () { setTimeout(place, 600); });
})();

/* ============================================================================
   v3627 (Mando 21:51 «إيقاف التدوير نهائي»): the manifest already says portrait, but a normal browser tab ignores it and the
   phone re-laid the whole board out sideways - twelve buttons in a row, the right column scattered over eleven rows, two
   buttons off the screen. This adds a real guard in the page itself:
     - it asks the platform for a portrait lock (screen.orientation.lock) on the first touch, and again on every rotate;
     - while the window is wider than it is tall the layout is FROZEN (SC_portraitFreeze keeps the sketch layout from
       restoring its landscape copy and keeps the drawing viewport at its portrait size) and a plain "portrait only" layer
       covers the screen in the current language;
     - back in portrait the layer disappears and everything runs exactly as before.
   No button, bar, icon, size or position is touched.
   ============================================================================ */
(function () {
  window.SC_portraitFreeze = 1;
  var layer = null, tries = 0;
  function lang() {
    /* v3927 (Main 26 Dec 21:43): this layer used to read only data-sc-lang/localStorage, so it could come up English while
       the rest of the UI was Arabic. It now asks the same source the rest of the app uses first (SC_lang). */
    try {
      var w = '';
      try { w = (window.SC_lang && window.SC_lang()) || ''; } catch (_) { }
      var l = w || document.documentElement.getAttribute('data-sc-lang') || localStorage.getItem('sc_lang') || '';
      return /^en/i.test(l) ? 'en' : 'ar';
    } catch (e) { return 'ar'; }
  }
  function build() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.id = 'scPortraitOnly';
    layer.setAttribute('role', 'dialog');
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;' +
      'flex-direction:column;gap:14px;background:#0a0e14;color:#e6edf3;text-align:center;padding:24px;' +
      'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;';
    layer.innerHTML = '<div style="font-size:44px;line-height:1">📱</div>' +
      '<div id="scPortraitOnlyT" style="font-size:20px;font-weight:700"></div>' +
      '<div id="scPortraitOnlyS" style="font-size:14px;color:#8b949e"></div>';
    (document.body || document.documentElement).appendChild(layer);
    return layer;
  }
  function text() {
    var ar = lang() === 'ar', t = document.getElementById('scPortraitOnlyT'), s = document.getElementById('scPortraitOnlyS');
    if (t) t.textContent = ar ? 'الوضع الطولي فقط' : 'Portrait only';
    if (s) s.textContent = ar ? 'أدر الهاتف رأسيًا للمتابعة' : 'Rotate your phone back to continue';
  }
  function lock() {
    try { if (screen.orientation && screen.orientation.lock) { var r = screen.orientation.lock('portrait'); if (r && r.catch) r.catch(function () { }); } } catch (e) { }
    try { if (screen.lockOrientation) screen.lockOrientation('portrait'); else if (screen.mozLockOrientation) screen.mozLockOrientation('portrait'); } catch (e) { }
  }
  function update() {
    try {
      var land = innerWidth > innerHeight + 1;
      var el = build();
      text();
      el.style.display = land ? 'flex' : 'none';
      if (land && tries < 8) { tries++; setTimeout(lock, 120); }
    } catch (e) { }
  }
  ['pointerdown', 'touchstart', 'click'].forEach(function (e) {
    try { addEventListener(e, function () { lock(); }, { passive: true, capture: true }); } catch (_) { }
  });
  try { addEventListener('resize', update); addEventListener('orientationchange', function () { setTimeout(update, 250); }); } catch (e) { }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(update, 60); });
  else setTimeout(update, 60);
  setTimeout(update, 1200);
  setTimeout(update, 3000);
  window.SC_portraitUpdate = update;
})();

/* ============================================================================
   v3627 (Main 21:58, tester: «إعادة رسم» label breaks into two lines and leaves its box on 320/360/480/600, fine on 411):
   the label is 9 px (the owner's floor, never lowered) and the words need more width than the small buttons give. Nothing
   about the button changes - not its size, not its place, not its design. The label is simply kept on ONE line and, when
   the one-line text is wider than the label box, squeezed horizontally by exactly the ratio it overflows, so it stays inside
   the box. Measured with a Range (scrollWidth does not report this in an overflow:hidden tile).
   ============================================================================ */
(function () {
  function fix() {
    try {
      var labels = document.querySelectorAll('.sc-tb-lb, #scDock .sc-dk-lb, .fab-container .fab-btn .lb');
      for (var i = 0; i < labels.length; i++) {
        var el = labels[i];
        if (!el || !el.offsetWidth) continue;
        /* the label is capped by an older fit pass (max-width + overflow-wrap:anywhere), which breaks it even with nowrap;
           the cap is lifted here so the ONE-LINE width can be measured, then the label is squeezed back into the button */
        /* v3718: these five writes were unconditional, so every re-key of this pass rewrote 5 properties on every label
           (measured 30 attribute writes in one drag) and each write invalidated style for the whole label layer. Write
           only when the value really differs - the measured width below is identical either way. */
        var _sp = function (k, v) { try { if (el.style.getPropertyValue(k) !== v || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, v, 'important'); } catch (e) { } };
        _sp('white-space', 'nowrap');
        _sp('overflow-wrap', 'normal');
        _sp('word-break', 'normal');
        _sp('max-width', 'none');
        _sp('display', 'inline-block');
        var r = document.createRange(); r.selectNodeContents(el);
        var tw = r.getBoundingClientRect().width;
        var host = el.closest('button') || el.parentElement;
        var bw = host ? Math.max(8, host.clientWidth - 4) : el.getBoundingClientRect().width;
        if (!tw || !bw) { el.style.removeProperty('transform'); continue; }
        if (tw > bw + 0.5) {
          var k = Math.max(0.55, bw / tw);
          el.style.setProperty('transform', 'scaleX(' + (Math.round(k * 1000) / 1000) + ')', 'important');
          el.style.setProperty('transform-origin', 'center center', 'important');
        } else if (el.style.getPropertyValue('transform')) {
          el.style.removeProperty('transform');
        }
      }
    } catch (e) { }
  }
  /* v3628 (Main 22:16, speed regression on board 3): this pass measured a Range per label after EVERY render, and the import
     of a 51,846-item board renders many times - that cost ~1.6 s of opening time. It no longer sits on render at all: it runs
     on resize/orientation, on the layout timers, and when the dock actually re-builds (a childList observer, throttled), and
     it returns at once when the width, the language and the label count are unchanged since the last run. */
  var lastKey = '', pending = 0;
  function key() {
    try {
      return innerWidth + 'x' + innerHeight + '|' + (document.documentElement.getAttribute('data-sc-lang') || '') + '|' +
        document.querySelectorAll('.sc-tb-lb, #scDock .sc-dk-lb, .fab-container .fab-btn .lb').length;
    } catch (e) { return ''; }
  }
  function run(force) {
    /* v3718: never re-measure label widths while a finger is on the board - the pass writes max-width/transform on every
       label to measure, which showed up as 26 attribute writes inside one drag. It is deferred, not skipped. */
    if (window.__scDrag || window.__scTouchDown) { later(400); return; }
    var k = key();
    if (!force && k === lastKey) return;
    lastKey = k;
    fix();
  }
  function later(ms) { clearTimeout(pending); pending = setTimeout(function () { run(false); }, ms || 500); }
  window.SC_fitTbLabels = function () { run(true); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { run(true); }, 1800); });
  else setTimeout(function () { run(true); }, 1800);
  setTimeout(function () { run(true); }, 3600);
  addEventListener('resize', function () { later(450); });
  addEventListener('orientationchange', function () { later(800); });
  try {
    var dock = document.getElementById('scDock');
    if (dock) new MutationObserver(function () { later(700); }).observe(dock, { childList: true, subtree: true });
  } catch (e) { }
})();

/* ============================================================================
   v3628 (Mando 21:01 «اللوحه تكمل تحت الأيقونات لحد كل الشاشه من فوق» + rule 13/12): the top icon band painted its own
   opaque background (rgb(22,27,34) from index.html/theme.css) over the board, so the grid stopped at its edge even though the
   canvas is drawn from y=0. Now:
     - the band's own background and its bottom border are transparent, so the board shows through the empty space between
       the icon rows. The icon buttons keep their own backgrounds, borders, sizes and places - nothing about them changes.
     - with the icon rows hidden (html.sc-qt-off) the band takes no height at all, so the board starts at the first pixel.
   The toggle button (#scQtTog) is not inside the band (measured: it sits at its own fixed place), so it stays reachable.
   ============================================================================ */
(function () {
  try {
    var st = document.createElement('style');
    st.id = 'scRibbonClear';
    st.textContent = 'html .top-ribbon{background:transparent !important;background-color:transparent !important;border-bottom-color:transparent !important}'
      + 'html.sc-qt-off .top-ribbon{height:0 !important;min-height:0 !important;max-height:0 !important;overflow:hidden !important;border-bottom-width:0 !important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { }
  function apply() {
    try {
      var rb = document.querySelector('.top-ribbon');
      if (!rb) return;
      if (document.documentElement.classList.contains('sc-qt-off')) {
        /* v3645: remember the height the bar had before it collapsed, so it can go straight back to it */
        if (!rb.dataset.scH0) { var _h0 = Math.round(rb.getBoundingClientRect().height); if (_h0 > 1) rb.dataset.scH0 = _h0 + 'px'; }
        /* v4041 (Main 11:54, measured): this branch wrote the same four values on every tick - 34 writes in 8 s on a still
           screen, and the box pass wrote the bar's own height back on the same tick, so the two alternated 105 px <-> 0
           and the bar repainted under a sub-pixel offset. Each value is written only when it is not already there; the
           values themselves are the ones this branch always wrote. */
        var _w = function (k, v) { try { if (rb.style.getPropertyValue(k) !== v || rb.style.getPropertyPriority(k) !== 'important') rb.style.setProperty(k, v, 'important'); } catch (_) { } };
        _w('height', '0'); _w('min-height', '0'); _w('max-height', '0'); _w('overflow', 'hidden');
      } else {
        /* v3645 (measured: pressing #scFmtBotBtn painted the bar at 108 -> 1 -> 108 in one frame): removing the
           height left the bar with no height of its own, and a paint landed before the format pass wrote 108 px back.
           The height is now put straight back to the value it already had (or the one remembered before the collapse),
           so no frame is ever painted at the collapsed height. */
        var keep = rb.dataset.scH0 || '';
        if (!keep) { var _h1 = Math.round(rb.getBoundingClientRect().height); if (_h1 > 1) keep = _h1 + 'px'; }
        delete rb.dataset.scH0;
        rb.style.removeProperty('max-height');
        rb.style.removeProperty('overflow');
        /* v3645 (measured: one frame still painted at 1 px): the height was removed and written back, and a paint could
           land between the two. It is never removed now - the bar keeps its height through the pass. */
        if (keep) { rb.style.setProperty('height', keep, 'important'); rb.style.setProperty('min-height', keep, 'important'); }
      }
    } catch (e) { }
  }
  window.SC_ribbonClear = apply;
  try {
    var o = window.render;
    if (typeof o === 'function' && !o.__ribclear) { var w = function () { var r = o.apply(this, arguments); setTimeout(apply, 120); return r; }; w.__ribclear = 1; window.render = w; }
  } catch (e) { }
  /* the sketch layout re-writes the band's inline height 120 ms after every tap, so the hidden state is re-asserted after
     it (and while it is hidden the band's own style is watched, so any later rewrite is corrected at once) */
  function burst() { apply(); setTimeout(apply, 150); setTimeout(apply, 400); setTimeout(apply, 900); setTimeout(apply, 1600); }
  try {
    new MutationObserver(function () { burst(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } catch (e) { }
  try {
    var rb0 = document.querySelector('.top-ribbon');
    if (rb0) new MutationObserver(function () {
      try { if (document.documentElement.classList.contains('sc-qt-off') && rb0.getBoundingClientRect().height > 0.5) apply(); } catch (e) { }
    }).observe(rb0, { attributes: true, attributeFilter: ['style'] });
  } catch (e) { }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(apply, 900); });
  else setTimeout(apply, 900);
  setTimeout(apply, 2400); setTimeout(apply, 5000);
  addEventListener('resize', function () { setTimeout(apply, 350); });
  addEventListener('orientationchange', function () { setTimeout(apply, 800); });
})();

/* ============================================================================
   v3629 (Main 22:31): language defect in the command bar - the hint inside #scCmdBar (.pr) was written in English in the
   Arabic UI by a path that did not pass through the translation map. Every Latin-only write into the bar is now passed
   through the SAME map the rest of the app uses (window.SC_arPrompt, b4.js:58), and the Arabic sentence replaces it with
   dir=rtl. Nothing else about the bar changes: no size, no height, no place, no text of its own, and a sentence that has no
   entry in the map is left exactly as it was (no new wording is invented).
   v3631 (Main 23:21): the tester measured the bar at 270 px in the Arabic UI and read the English hint again, so the v3629
   guard was not reaching every write. Two gaps are closed here, both by measurement:
   1. the bar can hold more than one .pr (b5.js dwgOneLine already loops them) and the guard only ever looked at the first;
      every .pr is translated now, and #scPrompt - the banner that shows the same sentence while a command runs - with it.
   2. the 270 px fitter below (b5.js:3941) keeps its own copy of the full line in el.dataset.full and rebuilds the row from
      that copy. When the copy was the English line, the shortened row went back to English on the next 2 s pass and no
      observer could see it happen. The translated line now becomes the copy, so the fitter shortens the Arabic line.
   The guard also re-checks on a slow timer (the row is rebuilt by many paths, and a write can land before the map exists).
   ============================================================================ */
(function () {
  function isAr() {
    try { return /^ar/i.test(document.documentElement.getAttribute('data-sc-lang') || localStorage.getItem('sc_lang') || ''); } catch (e) { return false; }
  }
  function mapped(t) {
    try {
      if (!t || !/[A-Za-z]/.test(t)) return '';
      if (typeof window.SC_arPrompt !== 'function') return '';
      var a = window.SC_arPrompt(t);
      return (a && a !== t && /[\u0600-\u06FF]/.test(a)) ? a : '';
    } catch (e) { return ''; }
  }
  function one(el) {
    try {
      var cur = el.textContent || '';
      var a = mapped(cur);
      /* v3631: at 270 px the fitter below shortens the row to a prefix plus an ellipsis, and keeps the line it shortened in
         el.dataset.full. A shortened prefix matches no sentence in the map, so the row stayed English on the narrow screen
         while the same sentence was Arabic at 411. When the visible row is that shortened line, the line it was cut from is
         what gets translated. */
      if (!a && el.dataset && el.dataset.full && /\u2026\s*$/.test(cur) && /[A-Za-z]/.test(el.dataset.full)) a = mapped(el.dataset.full);
      if (!a) return;
      if (el.dataset && el.dataset.full) el.dataset.full = '';  /* the fitter re-measures the Arabic line and keeps it as its copy */
      el.textContent = a;
      el.dir = 'rtl'; el.style.textAlign = 'right';
      return true;
    } catch (e) { return false; }
  }
  function tr() {
    if (!isAr()) return;
    var did = false;
    try { document.querySelectorAll('#scCmdBar .pr').forEach(function (e) { if (one(e)) did = true; }); } catch (e) { }
    try { var sp = document.getElementById('scPrompt'); if (sp && sp.style.display !== 'none' && one(sp)) did = true; } catch (e) { }
    /* below 340 px the row is shortened by the fitter, and it only re-measures on a resize: the Arabic line is handed to it
       the same way, so the row is shortened Arabic, never a clipped full line. */
    if (did && innerWidth <= 340) setTimeout(function () { try { dispatchEvent(new Event('resize')); } catch (e) { } }, 30);
  }
  window.SC_prArabic = tr;
  function watch(id) {
    try {
      var n = document.getElementById(id);
      if (n) new MutationObserver(function () { tr(); }).observe(n, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
  }
  watch('scCmdBar'); watch('scPrompt');
  setTimeout(watch, 1200); setTimeout(watch, 4000);
  setInterval(tr, 600);
  setTimeout(tr, 2000); setTimeout(tr, 3600); setTimeout(tr, 6000);
  addEventListener('resize', function () { setTimeout(tr, 500); });
})();

/* ===== v3704 (Main 01:10, owner's order: the panel is Arabic - no English line in Arabic mode) =====
   Every command writes its own message into #cmdPrompt, in English, in both languages. Instead of editing dozens of
   writers (and risking their text, sizes and places), the bar is translated where it is shown: an observer on the bar
   rewrites an English message to its Arabic wording ONLY while the interface is Arabic. English mode is untouched.
   Nothing but the characters changes: the bar's size, place, colour, font and the command field stay as they were.
   Each entry is a prefix, so the numbers and names that follow it survive. */
(function () {
  if (window.__scArPrompt) return; window.__scArPrompt = 1;
  var MAP = [
    ['SELECT: drag RIGHT = WINDOW','تحديد: اسحب لليمين = إطار (أزرق، ما بداخله بالكامل) · اسحب لليسار = تقاطع (أخضر متقطع، يلمس) · الضغط = اختيار'],
    ['No in-memory snapshot (the page was reloaded)','لا توجد نسخة محفوظة في الذاكرة (أُعيد تحميل الصفحة). افتح آخر رسم محفوظ من الشاشة الرئيسية.'],
    ['AREA OF SELECTED: SELECT closed shapes (tap, or drag a window), then tap Area of Selected again','مساحة المحدد: حدّد أشكالًا مغلقة (اضغط أو اسحب نافذة)، ثم اضغط «مساحة المحدد» مرة أخرى'],
    ['LINE [1/2]: Pick START point or Snap','الخط [١/٢]: حدّد نقطة البداية'],
    ['POLYLINE: Pick points then tap FINISH','خط متعدد: حدّد النقاط ثم اضغط «إنهاء»'],
    ['RECT [1/2]: Pick 1st corner','مستطيل [١/٢]: حدّد الركن الأول'],
    ['ROT-RECT [1/3]: Pick Base Start','مستطيل مائل [١/٣]: حدّد بداية القاعدة'],
    ['CIRCLE [1/2]: Pick CENTER point','دائرة [١/٢]: حدّد المركز'],
    ['CIRCLE-DIA [1/2]: Pick 1st Diameter Pt','دائرة بالقطر [١/٢]: حدّد أول نقطة للقطر'],
    ['ARC [1/3]: Pick Start Point','قوس [١/٣]: حدّد نقطة البداية'],
    ['OFFSET: Tap near a Line to offset','إزاحة: اضغط قرب خط لإزاحته'],
    ['LEADER [1/2]: Pick Arrow Tip Point','سهم ملاحظة [١/٢]: حدّد طرف السهم'],
    ['TEXT: Pick position on screen','نص: حدّد الموضع على الشاشة'],
    ['TEXT-LINE [1/2]: Pick start of text baseline','نص على خط [١/٢]: حدّد بداية سطر النص'],
    ['MOVE [1/3]: Tap near item to move','تحريك [١/٣]: اضغط قرب العنصر المراد تحريكه'],
    ['COPY: SELECT items (tap, or drag a window); COPY continues by itself','نسخ: حدّد العناصر'],
    ['ROTATE: SELECT items (tap, or drag a window); ROTATE continues by itself','تدوير: حدّد العناصر'],
    ['MIRROR: SELECT items (tap, or drag a window); MIRROR continues by itself','انعكاس: حدّد العناصر'],
    ['SCALE: SELECT items (tap, or drag a window); SCALE continues by itself','تكبير وتصغير: حدّد العناصر'],
    ['MODIFY: Tap near a Point to edit','تعديل: اضغط قرب نقطة لتعديلها'],
    ['JOIN: tap the lines / polylines to join (2 or more), then tap FINISH - continues by itself','دمج: اضغط الخطوط المراد دمجها'],
    ['TRIM: Tap line segment part to trim','قصّ: اضغط الجزء المراد قصّه'],
    ['EXTEND: Tap near line end to extend','تمديد: اضغط قرب نهاية الخط لتمديده'],
    ['Precision: 4 decimals (display only)','الدقة: ٤ منازل عشرية (للعرض فقط)'],
    ['DELETE: Tap near item or ID tag','حذف: اضغط قرب العنصر أو تسمية المعرّف'],
    ['2D DIST [1/2]: حدّد النقطة الأولى','مسافة أفقية وزاوية [١/٢]: حدّد النقطة الأولى'],
    ['3D DIST [1/2]: حدّد النقطة الأولى','مسافة مائلة ونسبة [١/٢]: حدّد النقطة الأولى'],
    ['CHAINAGE: Pick points then tap FINISH','مسافات متتابعة: حدّد النقاط ثم اضغط «إنهاء»'],
    ['ANGLE [1/3]: Pick 1st Leg Point','زاوية [١/٣]: حدّد أول نقطة للضلع'],
    ['PERP DIST [1/3]: Pick Line Start','مسافة عمودية [١/٣]: حدّد بداية الخط'],
    ['AREA: Pick corners then tap FINISH','مساحة: حدّد الأركان ثم اضغط «إنهاء»'],
    ['AREA: Tap closed Polygon or Circle','مساحة: اضغط مضلعًا مغلقًا أو دائرة'],
    ['AREA: Tap each parcel (closed shape), then FINISH','مساحة: اضغط كل قطعة'],
    ['AREA OF SELECTED: SELECT closed shapes (tap, or drag a window), then tap Area of Selected','مساحة المحدد: حدّد أشكالًا مغلقة'],
    ['SUBTRACT [1/2]: tap the OUTER parcel','طرح [١/٢]: اضغط القطعة الخارجية'],
    ['لا توجد أشكال مغلقة على اللوحة (Polygon, Rectangle, Circle)','لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)'],
    ['SO-ANG [1/2]: Pick Station Point','توقيع زاوية [١/٢]: حدّد نقطة المحطة'],
    ['SO-OFF [1/2]: Pick Reference P1','توقيع إزاحة [١/٢]: حدّد النقطة المرجعية الأولى'],
    ['SO-LINE: Tap near Reference Line','توقيع على خط: اضغط قرب الخط المرجعي'],
    ['INTERVAL: Tap near Line to stake','مسافات متساوية: اضغط قرب الخط'],
    ['AREA-OFF: Tap Base Line','إزاحة بمساحة: اضغط الخط الأساسي'],
    ['DROP-PT [1/3]: Pick Line Start','إسقاط نقطة [١/٣]: حدّد بداية الخط'],
    ['STA/OFF [1/3]: Pick Line Start','محطة وإزاحة [١/٣]: حدّد بداية الخط'],
    ['DIVIDE: Tap Line to divide','تقسيم: اضغط الخط المراد تقسيمه'],
    ['INTERSECT [1/4]: Pick Line 1 Start','تقاطع [١/٤]: حدّد بداية الخط الأول'],
    ['Z-INTERP [1/3]: Pick 1st Known Z Pt','استكمال المنسوب [١/٣]: حدّد أول نقطة منسوب معلوم'],
    ['No in-memory snapshot (the page was reloaded). Open your last saved drawing from Home / لا','لا توجد نسخة محفوظة في الذاكرة (أُعيد تحميل الصفحة). افتح آخر رسم محفوظ من الشاشة الرئيسية'],
    ['CHECK DUPLICATES: 0 found','فحص التكرار: لم يُعثر على شيء'],
    ["UNDO LIMITED: this board is very large, so only the last {n} step(s) can be undone.", "التراجع محدود: هذه اللوحة كبيرة جدًا، فلا يمكن التراجع إلا عن آخر {n} خطوة."],
    ["SNAP: SEARCHING", "التقاط: جارٍ البحث"],
    ["POLYLINE KEPT. MODE: PAN & ZOOM", "تم حفظ الخط المتعدد. الوضع: تحريك وتكبير"],
    ["MODE: PAN & ZOOM", "الوضع: تحريك وتكبير"],
    ["POINT: Touch & drag crosshair (Auto-Snap ON)", "نقطة: المس واسحب المؤشر (الالتقاط التلقائي مفعّل)"],
    ["OFFSET: distance too large for this shape", "إزاحة: المسافة أكبر من هذا الشكل"],
    ["OFFSET: Tap closer to an object", "إزاحة: اضغط أقرب إلى عنصر"],
    ["OFFSET: distance must be greater than zero", "إزاحة: المسافة يجب أن تكون أكبر من صفر"],
    ["OFFSET: tap the SIDE to offset to", "إزاحة: اضغط الجهة المطلوب الإزاحة إليها"],
    ["MOVE: Tap closer to an item", "تحريك: اضغط أقرب إلى عنصر"],
    ["MODIFY: Tap closer to a Point", "تعديل: اضغط أقرب إلى نقطة"],
    ["TRIM: Tap on a Line to trim", "قصّ: اضغط على خط لقصّه"],
    ["TRIM: the line has zero length (start = end), so there is nothing to trim", "قصّ: طول الخط صفر (البداية = النهاية)، فلا يوجد ما يُقصّ"],
    ["TRIM: No intersecting line found", "قصّ: لا يوجد خط متقاطع"],
    ["EXTEND: Tap near end of a Line", "تمديد: اضغط قرب نهاية خط"],
    ["EXTEND: the line has zero length (start = end), so there is nothing to extend", "تمديد: طول الخط صفر (البداية = النهاية)، فلا يوجد ما يُمدَّد"],
    ["EXTEND: No boundary in path", "تمديد: لا يوجد حد في المسار"],
    ["LIST: SELECT objects (tap, or drag a window), then type LIST again", "قائمة: حدّد العناصر (اضغط أو اسحب نافذة)، ثم اكتب LIST مرة أخرى"],
    ["LIST: select objects first", "قائمة: حدّد العناصر أولًا"],
    ["OSNAP: choose snap modes", "التقاط: اختر أوضاع الالتقاط"],
    ["COMMAND: ID POINT", "أمر: ID POINT"],
    ["CANNOT FINISH CHAINAGE: need at least 2 points to measure. Nothing shown. Pick the next point, then tap FINISH again.", "لا يمكن إنهاء المسافات المتتابعة: نحتاج نقطتين على الأقل للقياس. لم يُعرض شيء. حدّد النقطة التالية."],
    ["AREA: at least 3 points are needed", "مساحة: نحتاج ٣ نقاط على الأقل"],
    ["SO-LINE: Tap closer to a Line", "توقيع على خط: اضغط أقرب إلى خط"],
    ["INTERVAL: Tap closer to a Line", "مسافات متساوية: اضغط أقرب إلى خط"],
    ["AREA-OFF: Tap closer to Base Line", "إزاحة بمساحة: اضغط أقرب إلى الخط الأساسي"],
    ["DIVIDE: Tap closer to a Line", "تقسيم: اضغط أقرب إلى خط"],
    ["DIVIDE: number of parts must be 2 or more", "تقسيم: عدد الأجزاء يجب أن يكون ٢ أو أكثر"],
    ["EXTRAPOLATION: target lies outside the known segment.<span class=\"sc-ar-only\"> / استقراء: الهدف خارج الضلع المعلوم.</span>", "استقراء: الهدف يقع خارج القطعة المعروفة."],
    ["WARNING: coordinates look like UTM ", "تحذير: الإحداثيات تبدو UTM"],
    ["GPS CONVERSION FAILED: check the active zone", "فشل تحويل الموقع: راجع النطاق النشط"],
    ["GPS PERMISSION DENIED: allow Location for this app in phone settings", "رُفض إذن الموقع: اسمح بالموقع لهذا التطبيق من إعدادات الهاتف"],
    ["GPS UNAVAILABLE: turn on Location on the phone", "الموقع غير متاح: شغّل الموقع في الهاتف"],
    ["GPS: still trying... go to open sky", "الموقع: جارٍ المحاولة… اذهب إلى مكان مكشوف"],
    ["GPS: NO RECENT FIX - last reading is ", "الموقع: لا توجد إشارة حديثة - آخر قراءة هي"],
    ["GPS: accuracy \\u00b1", "الموقع: الدقة ±"],
    ["SELECT: Tap closer to an item", "تحديد: اضغط أقرب إلى عنصر"],
    ["CURRENT LAYER: Auto (each command uses its own layer)", "الطبقة الحالية: تلقائي (كل أمر يستخدم طبقته)"],
    ["SELECT: Tap items on screen", "تحديد: اضغط العناصر على الشاشة"],
    ["SAVED: device storage confirmed ", "تم الحفظ: أكّد تخزين الجهاز "],
    ["NOT SAVED: device storage refused the write (", "لم يُحفظ: رفض تخزين الجهاز الكتابة ("],
    ["NOT SAVED: the drawing is ", "لم يُحفظ: الرسم"],
    ["NOT SAVED: device storage is full (", "لم يُحفظ: تخزين الجهاز ممتلئ ("],
    ["JSON: NO RECOGNIZED CONTENT", "JSON: لا يوجد محتوى معروف"],
    ["WARNING: file is geographic (lat/lon degrees, positions fall in UTM ", "تحذير: الملف جغرافي (خطوط العرض/الطول بالدرجات، والمواضع تقع في UTM"],
    ["KML: not exported (KML has no such geometry) - ", "KML: لم يُصدَّر (KML لا يدعم هذا النوع) -"],
    ["ZIP: NO SHAPEFILE (.shp) INSIDE", "ZIP: لا يوجد ملف SHAPEFILE (.shp) بالداخل"],
    ["IMPORT: 0 points read. Row 1 has ", "استيراد: قُرئت ٠ نقطة. الصف ١ به"],
    ["FIT: 1:{req} is too large for this sheet, so it is fitted - the paper is at 1:{eff} and {vis} m of {tot} m.", "ملاءمة: 1:{req} أكبر من هذه الورقة، فتمت الملاءمة - الورقة على 1:{eff} و{vis} م"],
    ["FIT: the paper is at 1:{eff} and {vis} m of {tot} m.", "ملاءمة: الورقة على 1:{eff} و{vis} م من {tot} م."],
    ["PLOT STOPPED: the drawing zone is not set, nothing plotted", "توقف الرسم: نطاق الرسم غير محدد، لم يُرسم شيء"],
    ["PLOT STOPPED: could not reproject row ", "توقف الرسم: تعذّر إعادة إسقاط الصف"],
    ["PLOT STOPPED: non-finite coordinate", "توقف الرسم: إحداثي غير صالح"],
    ["COGO: every command", "إحداثيات: كل الأوامر"],
    ["POLYLINE: last vertex removed, ", "خط متعدد: حُذف آخر رأس، "],
    ["PAN: drag to move the view. Tap an item to select it.", "تحريك: اسحب لنقل العرض. اضغط عنصرًا لتحديده."],
    ["JOIN DONE: 2 item(s) into 1 polyline(s)", "تم الضمّ: عنصران في خط واحد"],
    ["COPY: tap BASE point", "نسخ: اضغط نقطة الأساس"],
    ["GPS: start GPS and wait for a fix first / شغّل GPS وانتظر الإشارة", "الموقع: شغّل الموقع وانتظر الإشارة أولًا"],
    ["GPS: accuracy ±", "الموقع: الدقة ±"],
    ["GPS: reading ", "الموقع: القراءة "],
    ["PAN ON: one finger moves the view, the command stays armed", "التحريك مفعّل: إصبع واحد ينقل العرض، والأمر يبقى جاهزًا"],
    ["SELECT: drag RIGHT = WINDOW (blue, fully inside), drag LEFT = CROSSING (green dashed, touching). Tap = pick.", "تحديد: اسحب لليمين = نافذة (أزرق، بالكامل بالداخل)، اسحب لليسار = عبور (أخضر متقطع، ملامس)"],
    ["MOVE: tap BASE point", "تحريك: اضغط نقطة الأساس"],
    ["NOTHING DELETED: selection is on hidden layers", "لم يُحذف شيء: التحديد على طبقات مخفية"],
    ["JOIN: these arcs cannot join (they need the same centre and radius, and must touch or overlap)", "ضمّ: هذه الأقواس لا تُضمّ (تحتاج نفس المركز ونصف القطر، ويجب أن تتلامس أو تتداخل)"],
    ["JOIN: circles cannot be joined", "ضمّ: الدوائر لا تُضمّ"],
    ["JOIN: an arc cannot join a line or polyline here", "ضمّ: لا يمكن ضمّ قوس إلى خط أو خط متعدد هنا"],
    ["JOIN: select 2 or more arcs on the same circle", "ضمّ: اختر قوسين أو أكثر على نفس الدائرة"],
    ["JOIN: select 2 or more lines / open polylines", "ضمّ: اختر خطين أو أكثر / خطوطًا متعددة مفتوحة"],
    ["JOIN: nothing joined. Nearest endpoint gap ", "ضمّ: لم يُضمّ شيء. أقرب فجوة بين طرفين"],
    ["JOIN: 1 selected - tap at least one more, then tap FINISH - continues by itself", "ضمّ: تم اختيار ١ - اضغط واحدًا آخر على الأقل، ثم اضغط إنهاء - يكمل من تلقاء نفسه"],
    ["JOIN: 1 selected - tap at least one more line / polyline", "ضمّ: تم اختيار ١ - اضغط خطًا أو خطًا متعددًا آخر على الأقل"],
    ["MOVE: tap DESTINATION point", "تحريك: اضغط نقطة الوجهة"],
    ["COPY: tap DESTINATION (Esc / Finish to end)", "نسخ: اضغط الوجهة (Esc / إنهاء للانتهاء)"]   /* v3953 (Main 27 Dec 02:58): the word was "للإنهاء"; it is now the same sentence b4.js:82 and bilabel.js:41 already carry, character for character. This entry is shadowed on the screen (b5's run() asks the b4 table first and gets its wording, and the banner is written from the already-Arabic bar line), so nothing visible changes - measured. */,
    ["MIRROR: the two axis points are the same, so there is no mirror line. Nothing mirrored", "انعكاس: نقطتا المحور متطابقتان، فلا يوجد خط انعكاس. لم يُنعكس شيء"],
    ["SCALE: reference length is zero, cancelled", "قياس: الطول المرجعي صفر، أُلغي"],
    ["SCALE: new length is zero, cancelled", "قياس: الطول الجديد صفر، أُلغي"],
    ["SELECT: nothing at tap (drag a window for many)", "تحديد: لا شيء عند موضع الضغط (اسحب نافذة لعدة عناصر)"],
    ["KEYPAD: enter both numbers", "لوحة الأرقام: أدخل الرقمين"],
    ["KEYPAD: pick a first point before Dist+Az", "لوحة الأرقام: حدّد نقطة أولى قبل Dist+Az"],
    ["KEYPAD: pick a first point before dE/dN", "لوحة الأرقام: حدّد نقطة أولى قبل dE/dN"],
    ["COMMAND: X. Tap on the drawing", "أمر: X. اضغط على الرسم"],
    ["GRIP DRAG: move, release to place (Undo restores)", "سحب المقبض: حرّك وأفلت للتثبيت (التراجع يعيد)"],
    ["ADJUST POINT: drag, release to keep", "تعديل نقطة: اسحب وأفلت للإبقاء"],
    ["UNDO: last point removed (", "تراجع: حُذفت آخر نقطة ("],
    ["GPS: permission DENIED. ", "الموقع: الإذن مرفوض."],
    ["GPS: tap ALLOW on the browser location question.", "الموقع: اضغط سماح على سؤال الموقع في المتصفح."],
    ["GPS: permission OK, searching for satellites (stay in open sky)...", "الموقع: الإذن سليم، جارٍ البحث عن أقمار (ابقَ في مكان مكشوف)…"],
    ["GPS: permission OK but NO FIX after 20 s. Turn on phone Location (High accuracy) and go to open sky.", "الموقع: الإذن سليم لكن لا إشارة بعد ٢٠ ثانية. شغّل الموقع في الهاتف (دقة عالية) واذهب إلى مكان مكشوف."],
    ["GPS: no answer after 20 s. You did not allow location, or the browser blocks it here.", "الموقع: لا رد بعد ٢٠ ثانية. لم تسمح بالموقع، أو المتصفح يمنعه هنا."],
    ["GPS BLOCKED: this browser has no location permission for this page. Open the browser Site settings > Location > Allow.", "الموقع محجوب: هذا المتصفح ليس له إذن موقع لهذه الصفحة. افتح إعدادات الموقع في المتصفح"],
    ["GPS: this browser has no geolocation at all [", "الموقع: هذا المتصفح لا يدعم تحديد الموقع إطلاقًا ["],
    ["IMPORT STOPPED: coordinates are outside any plausible range for this column order - nothing imported / توقف الاستيراد: الإحداثيات خارج النطاق المعقول - لم يتم استيراد شيء", "توقف الاستيراد: الإحداثيات خارج أي نطاق معقول لترتيب الأعمدة هذا - لم يُستورد شيء"],
    ["IMPORT STOPPED: {n} item(s) have absurd or invalid coordinates - nothing imported", "توقف الاستيراد: {n} عنصرًا إحداثياته غير منطقية أو غير صالحة - لم يُستورد شيء"],
    ["DWF: export DXF or DWG.", "DWF: صدّر DXF أو DWG."],
    ["HOT GRIP: drag it, or tap the new position", "مقبض نشط: اسحبه، أو اضغط الموضع الجديد"],
    ["OPEN FAILED: the file picker is not available", "فشل الفتح: منتقي الملفات غير متاح"],
    ["DIST: Distance = ", "مسافة: المسافة ="],
    ["DIMALIGNED: the two points are the same, pick the 2nd point again", "قياس متوازٍ: النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى"],
    ["DIST 3D: Z is missing at ", "مسافة 3D: المنسوب Z غير موجود عند"],
    ["DXF: not imported: {list}", "DXF: لم يُستورد: {list}"],
    ["DXF: block/spline/hatch expansion failed, those items were not imported (", "DXF: فشل توسيع block/spline/hatch، ولم تُستورد تلك العناصر ("],
    /* v3800 (Main 05:59, owner’s rule "احذف كلمة ايقاف خالص"): two dictionary pairs whose key was a literal escape string ("GPS: \\u0625\\u064a...") and never matched any text, so neither could ever be used - measured on 270/360/412 in Arabic: no element prints "إيقاف". Both removed; no wording, command or shape changes. */
    ["GPS ON: waiting for a fix", "الموقع مفعّل: في انتظار إشارة"],
    ["GPS ON: waiting for a fix, nothing to go to yet", "الموقع مفعّل: في انتظار إشارة، لا يوجد ما يُنتقل إليه بعد"],
    ["CSV: column order unconfirmed - row ", "CSV: ترتيب الأعمدة غير مؤكد - الصف"],
    ["GSI: observations (Hz/V/Distance) or unsupported word layout - nothing imported", "GSI: مشاهدات (Hz/V/Distance) أو تخطيط كلمات غير مدعوم - لم يُستورد شيء"],
    ["COLUMN CHECK: read as E, N, Z / \\u0642\\u0631\\u0623\\u062A: \\u0634\\u0631\\u0642\\u060C \\u0634\\u0645\\u0627\\u0644\\u060C \\u0645\\u0646\\u0633\\u0648\\u0628", "فحص الأعمدة: قُرئت كـ E, N, Z / قرأت: شرق، شمال، منسوب"],
    ["COLUMN CHECK: 3 small numbers per line were read as E, N, Z (no point numbers). If the first column is point numbers, tell me and I will read it as ID, E, N.", "فحص الأعمدة: ٣ أرقام صغيرة في كل سطر قُرئت كـ E, N, Z (بدون أرقام نقاط). إن كان أول"],
    ["NOT IMPORTED: 2 small numbers per line / \\u0644\\u0645 \\u064A\\u062A\\u0645 \\u0627\\u0644\\u0627\\u0633\\u062A\\u064A\\u0631\\u0627\\u062F", "لم يُستورد: رقمان صغيران في كل سطر"],
    ["NOT IMPORTED: each line has only 2 small numbers - cannot tell E,N from point numbers. Use coordinate-sized values or 3+ columns.", "لم يُستورد: كل سطر به رقمان صغيران فقط - لا يمكن التمييز بين E,N وأرقام النقاط. استخدم"],
    ["COLUMN CHECK: cannot fix the column order - nothing imported (add a header row: ID, E, N, Z, Code)", "فحص الأعمدة: تعذّر تثبيت ترتيب الأعمدة - لم يُستورد شيء (أضف صف رؤوس: ID, E, N, Z,"],
    ["IMPORT PREVIEW: tap Import to add ", "معاينة الاستيراد: اضغط استيراد لإضافة"],
    ["OCR IMPORT CANCELLED: nothing added", "أُلغي استيراد OCR: لم يُضف شيء"],
    ["AREA: Polygon self-intersects - area not calculated", "مساحة: المضلع يتقاطع مع نفسه - لم تُحسب المساحة"],
    ["PICK POINT: tap on screen / اختر نقطة من الشاشة", "اختر نقطة: اضغط على الشاشة"],
    ["SAVE FAILED: the saved data of this drawing was not found on this device", "فشل الحفظ: بيانات هذا الرسم المحفوظة غير موجودة على هذا الجهاز"],
    ["SAVED COPY: Download > ", "نسخة محفوظة: تنزيل >"],
    ["SHARE FAILED: the saved data of this drawing was not found on this device", "فشل المشاركة: بيانات هذا الرسم المحفوظة غير موجودة على هذا الجهاز"],
    ["SELECTED: ", "\u062a\u0645 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631: "],
    ["IMPORT: ", "\u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f: "],
    ["IMPORTED ", "\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f "],
    ["NOT IMPORTED: ", "\u0644\u0645 \u064a\u064f\u0633\u062a\u0648\u0631\u062f: "]
  ];
  function isAr() {
    try { return (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar'); } catch (e) { return false; }
  }
  var RXMAP = [
    [/^([A-Z][A-Z0-9\- ]*): (\d+) pts? \(Tap FINISH, or pick the first point to Close\)$/, '$1: $2 \u0646\u0642\u0637\u0629 (\u0627\u0636\u063a\u0637 \u0625\u0646\u0647\u0627\u0621\u060c \u0623\u0648 \u0627\u0636\u063a\u0637 \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 \u0644\u0644\u0625\u063a\u0644\u0627\u0642)'],
    [/^([A-Z][A-Z0-9\- ]*): (\d+) pts?$/, '$1: $2 \u0646\u0642\u0637\u0629'],
    [/^SNAP NODE: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0639\u0642\u062f\u0629: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP NODE: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0639\u0642\u062f\u0629: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: NODE$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0639\u0642\u062f\u0629'],
    [/^SNAP ENDPOINT: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0646\u0647\u0627\u064a\u0629: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP ENDPOINT: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0646\u0647\u0627\u064a\u0629: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: ENDPOINT$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0646\u0642\u0637\u0629 \u0627\u0644\u0646\u0647\u0627\u064a\u0629'],
    [/^SNAP MIDPOINT: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0645\u0646\u062a\u0635\u0641: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP MIDPOINT: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0645\u0646\u062a\u0635\u0641: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: MIDPOINT$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0646\u0642\u0637\u0629 \u0627\u0644\u0645\u0646\u062a\u0635\u0641'],
    [/^SNAP CENTER: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u0645\u0631\u0643\u0632: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP CENTER: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u0645\u0631\u0643\u0632: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: CENTER$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0627\u0644\u0645\u0631\u0643\u0632'],
    [/^SNAP INTERSECTION: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u062a\u0642\u0627\u0637\u0639: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP INTERSECTION: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u062a\u0642\u0627\u0637\u0639: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: INTERSECTION$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0627\u0644\u062a\u0642\u0627\u0637\u0639'],
    [/^SNAP QUADRANT: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0631\u0628\u0639 \u0627\u0644\u062f\u0627\u0626\u0631\u0629: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP QUADRANT: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0631\u0628\u0639 \u0627\u0644\u062f\u0627\u0626\u0631\u0629: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: QUADRANT$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0631\u0628\u0639 \u0627\u0644\u062f\u0627\u0626\u0631\u0629'],
    [/^SNAP PERPENDICULAR: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0639\u0645\u0648\u062f\u064a: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP PERPENDICULAR: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0639\u0645\u0648\u062f\u064a: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: PERPENDICULAR$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0639\u0645\u0648\u062f\u064a'],
    [/^SNAP TANGENT: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0645\u0645\u0627\u0633: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP TANGENT: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0645\u0645\u0627\u0633: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: TANGENT$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0645\u0645\u0627\u0633'],
    [/^SNAP NEAREST: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u0623\u0642\u0631\u0628: \u062a\u0634\u063a\u064a\u0644'],
    [/^SNAP NEAREST: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u0623\u0642\u0631\u0628: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: NEAREST$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u0627\u0644\u0623\u0642\u0631\u0628'],
    [/^AUTO-SNAP: ON$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u062a\u0644\u0642\u0627\u0626\u064a: \u062a\u0634\u063a\u064a\u0644'],
    [/^AUTO-SNAP: OFF$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u062a\u0644\u0642\u0627\u0626\u064a: \u0625\u064a\u0642\u0627\u0641'],
    [/^SNAP: SEARCHING$/, '\u0627\u0644\u0627\u0644\u062a\u0642\u0627\u0637: \u062c\u0627\u0631\u064d \u0627\u0644\u0628\u062d\u062b'],
    [/^(ID: .*?)\(text object added: Erase removes it; Clear ID labels removes all\)$/, '$1(\u0623\u064f\u0636\u064a\u0641 \u0643\u0646\u0635 \u0646\u0635\u064a: \u0627\u0644\u0645\u0633\u062d \u064a\u0632\u064a\u0644\u0647\u060c \u0648\u00ab\u0645\u0633\u062d \u062a\u0633\u0645\u064a\u0627\u062a ID\u00bb \u064a\u0632\u064a\u0644\u0647\u0627 \u0643\u0644\u0647\u0627)'],
    [/^WAITING: (.+) - tap Import in the dialog to continue, or Cancel$/, '\u0628\u0627\u0646\u062a\u0638\u0627\u0631\u0643: $1 - \u0627\u0636\u063a\u0637 \u0627\u0633\u062a\u064a\u0631\u0627\u062f \u0641\u064a \u0627\u0644\u0646\u0627\u0641\u0630\u0629 \u0644\u0644\u0645\u062a\u0627\u0628\u0639\u0629\u060c \u0623\u0648 \u0625\u0644\u063a\u0627\u0621'],
    [/^READING: (.+)$/, '\u062c\u0627\u0631\u064d \u0642\u0631\u0627\u0621\u0629: $1'],
    [/^OPENING:? (.+)$/, '\u062c\u0627\u0631\u064d \u0641\u062a\u062d $1'],
    [/^DXF IMPORTED: (\d+) ENTIT(?:Y|IES) \(units: not declared\)( \| .+)?$/, '\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f DXF: $1 \u0639\u0646\u0635\u0631 (\u0627\u0644\u0648\u062d\u062f\u0629: \u063a\u064a\u0631 \u0645\u0639\u0644\u0646\u0629)$2'],
    [/^DXF IMPORTED: (\d+) ENTIT(?:Y|IES) \(units: (.+?)\)( \| .+)?$/, '\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f DXF: $1 \u0639\u0646\u0635\u0631 (\u0627\u0644\u0648\u062d\u062f\u0629: $2)$3'],
    [/^NOTHING IMPORTED from (.+)$/, '\u0644\u0645 \u064a\u064f\u0633\u062a\u0648\u0631\u062f \u0634\u064a\u0621 \u0645\u0646 $1'],
    [/^IMPORTED (\d+) POINTS?$/, '\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f $1 \u0646\u0642\u0637\u0629'],
    [/^(.*?:) OFF$/, '$1 \u0625\u064a\u0642\u0627\u0641'],
    [/^(.*?:) ON$/, '$1 \u062a\u0634\u063a\u064a\u0644'],
    [/^IMPORT: (\d+) duplicate line\(s\) skipped$/, '\u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f: \u062a\u0645 \u062a\u062e\u0637\u064a $1 \u062e\u0637 \u0645\u0643\u0631\u0631'],
    [/^SELECTED: (\S+) \((\d+) selected\)$/, '\u062a\u0645 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631: $1 ($2 \u0639\u0646\u0635\u0631)'],
    [/^SELECTED: (\d+) items?$/, '\u062a\u0645 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631: $1 \u0639\u0646\u0635\u0631'],
    [/^GPS: accuracy \u00b1 ?(.+)$/, 'GPS: \u0627\u0644\u062f\u0642\u0629 \u00b1 $1'],
    [/^IMPORTED (\d+) POINTS?$/, '\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f $1 \u0646\u0642\u0637\u0629'],
    [/^IMPORT: 0 points read\. Row 1 has (\d+) columns?$/, '\u0627\u0633\u062a\u064a\u0631\u0627\u062f: \u0642\u064f\u0631\u0626\u062a \u0660 \u0646\u0642\u0637\u0629. \u0627\u0644\u0635\u0641 \u0661 \u0628\u0647 $1 \u0639\u0645\u0648\u062f']
  ];
  function tr(t) {
    var i, k, v, best = -1, bv = null, m, o, q;
    if (t.indexOf('COMMAND: ') === 0) { var _r = t.slice(9); var _m = /^(.*?)\.\s*Tap on the drawing( \(Cancel to exit\))?$/.exec(_r); if (_m) return '\u0623\u0645\u0631: ' + (function(nm){ try { var a=(window.SC_arLabel&&window.SC_arLabel(nm))||''; return a||nm; } catch(e){ return nm; } })(_m[1]) + '. \u0627\u0636\u063A\u0637 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 (\u0625\u0644\u063A\u0627\u0621 \u0644\u0644\u062E\u0631\u0648\u062C)'; return '\u0623\u0645\u0631: ' + _r; }
    if (t.indexOf('COMMAND: ') === 0) { var _nm = t.slice(9).trim(); if (_nm && !/\.\s*Tap on the drawing/.test(_nm)) { try { var _la = (window.SC_arLabel && window.SC_arLabel(_nm)) || ''; if (_la) return '\u0623\u0645\u0631: ' + _la; } catch (e) { } } }
    if (t.indexOf('Command failed: ') === 0) return '\u0641\u0634\u0644 \u0627\u0644\u0623\u0645\u0631: ' + t.slice(16);
    for (i = 0; i < RXMAP.length; i++) { m = RXMAP[i][0].exec(t); if (m) { o = RXMAP[i][1]; for (q = 1; q < m.length; q++) o = o.split('$' + q).join(m[q]); /* v3715: a translated line can still carry the English zone warning in its tail; translate it here, once, for every rule. */ o = o.replace(/WARNING: coordinates look like UTM (\d+[NS]), drawing is UTM (\d+[NS]) - check before saving/g, function (mm, a, b) { return '\u062a\u062d\u0630\u064a\u0631: \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u062a\u0628\u062f\u0648 UTM ' + a + ' \u0648\u0627\u0644\u0631\u0633\u0645 UTM ' + b + ' - \u0631\u0627\u062c\u0639 \u0642\u0628\u0644 \u0627\u0644\u062d\u0641\u0638'; }); return o; } }
    for (i = 0; i < MAP.length; i++) { if (t === MAP[i][0]) return MAP[i][1]; }
    for (i = 0; i < MAP.length; i++) {
      k = MAP[i][0];
      if ((k.charAt(k.length - 1) === ':' || k.charAt(k.length - 1) === ' ' || k.length > 24) && t.indexOf(k) === 0 && k.length > best) { best = k.length; bv = MAP[i][1]; }
    }
    if (best < 0) return null;
    var tail = t.slice(best).replace(/^\s+/, '');
    /* v3741: "COMMAND: <English name>" must show the ARABIC command name (the Arabic label map knows it); the English
       name is kept only when no Arabic label exists. */
    if (tail) { try { if (/^\u0623\u0645\u0631:?\s*$/.test(String(bv))) { var _a = (window.SC_arLabel && window.SC_arLabel(tail)) || ''; if (_a && _a !== tail) tail = _a; } } catch (e) { } }
    return bv + (tail ? ' ' + tail : '');
  }
  var busy = false;
  function run() {
    if (busy || !isAr()) return;
    var el = document.getElementById('cmdPrompt'); if (!el) return;
    var t = el.innerText || ''; if (!t) return;
    var n = tr(t); if (n === null) n = t;
    /* v3903 (Main 26 Dec, live defect): the rule tables in js/b4.js were never consulted here - this module assigns
       window.SC_arPrompt last - so lines only b4 knows stayed English in the Arabic interface. b5's own result wins
       when it has one; otherwise the b4 table is asked. Nothing but the characters changes. */
    /* v3904: the b4 table is the vetted full-sentence one, so it is asked first - this dictionary used to win with a
       half-translated line (measured on v3903: "تم استيراد 51807 POINTS (DWG)"). b4 returns '' when it has no rule, and
       its result never carries a Latin word except a file name or an acronym, so its answer replaces this one when it has
       one. English mode never reaches here. */
    /* v3971 (Main 09:34): the code-1 GPS line ends with a [code | browser] tail. b4's rule translated only the head and
       left the sentence English, and it won over this module's full pair. This one line keeps this module's answer (the
       Arabic sentence is in the dictionary below, word for word); the tail stays as it is. */
    if (window.SC_arPromptB4 && !/^GPS BLOCKED: /.test(t)) { try { var _b4 = window.SC_arPromptB4(t); if (_b4) n = _b4; } catch (e) { } }
    /* v3742: lines the rule tables miss (GPS error codes and browser names, a duplicate-check head with a tail). */
    try {
      n = String(n)
        .replace(/^GPS: (PERMISSION_DENIED|POSITION_UNAVAILABLE|TIMEOUT) on (.+?)\. Phone Location may be ON but this browser cannot get a position\. Open this same link in Chrome\./, function (m, c, bn) { var A = { PERMISSION_DENIED: '\u0627\u0644\u0625\u0630\u0646 \u0645\u0631\u0641\u0648\u0636', POSITION_UNAVAILABLE: '\u0627\u0644\u0645\u0648\u0642\u0639 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d', TIMEOUT: '\u0627\u0646\u062a\u0647\u062a \u0627\u0644\u0645\u0647\u0644\u0629' }; return 'GPS: ' + (A[c] || c) + ' \u0639\u0644\u0649 ' + bn + '. \u0642\u062f \u064a\u0643\u0648\u0646 \u0645\u0648\u0642\u0639 \u0627\u0644\u0647\u0627\u062a\u0641 \u0645\u0641\u0639\u0651\u0644\u064b\u0627\u060c \u0644\u0643\u0646 \u0647\u0630\u0627 \u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0644\u0627 \u064a\u0633\u062a\u0637\u064a\u0639 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639. \u0627\u0641\u062a\u062d \u0646\u0641\u0633 \u0627\u0644\u0631\u0627\u0628\u0637 \u0641\u064a Chrome.'; })
        .replace(/^GPS: (PERMISSION_DENIED|POSITION_UNAVAILABLE|TIMEOUT)( \(permission is OK\))?\. Go outdoors \/ open sky and retry\./, function (m, c, ok) { var A = { PERMISSION_DENIED: '\u0627\u0644\u0625\u0630\u0646 \u0645\u0631\u0641\u0648\u0636', POSITION_UNAVAILABLE: '\u0627\u0644\u0645\u0648\u0642\u0639 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d', TIMEOUT: '\u0627\u0646\u062a\u0647\u062a \u0627\u0644\u0645\u0647\u0644\u0629' }; return 'GPS: ' + (A[c] || c) + (ok ? ' (\u0627\u0644\u0625\u0630\u0646 \u0633\u0644\u064a\u0645)' : '') + '. \u0627\u062e\u0631\u062c \u0625\u0644\u0649 \u0627\u0644\u062e\u0644\u0627\u0621 \u0648\u0623\u0639\u062f \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629.'; })
        .replace(/^CHECK DUPLICATES: (\d+) found/, '\u0641\u062d\u0635 \u0627\u0644\u062a\u0643\u0631\u0627\u0631: \u0648\u064f\u062c\u062f $1')
        .replace(/PERMISSION_DENIED/g, '\u0627\u0644\u0625\u0630\u0646 \u0645\u0631\u0641\u0648\u0636')
        .replace(/POSITION_UNAVAILABLE/g, '\u0627\u0644\u0645\u0648\u0642\u0639 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d')
        .replace(/\bTIMEOUT\b/g, '\u0627\u0646\u062a\u0647\u062a \u0627\u0644\u0645\u0647\u0644\u0629')
        .replace(/In-app WebView \/ custom browser/g, '\u0645\u062a\u0635\u0641\u062d \u062f\u0627\u062e\u0644 \u062a\u0637\u0628\u064a\u0642 / \u0645\u062a\u0635\u0641\u062d \u0645\u062e\u0635\u0635')
        .replace(/Chrome-engine browser \(Chrome, Via, Brave or similar\)/g, '\u0645\u062a\u0635\u0641\u062d \u0628\u0646\u0648\u0627\u0629 Chrome');
    } catch (e) { }
    if (n === t) return;
    /* v3911 (Main 26 Dec 17:08, measurement hook): the last open message is kept as state so a tester can assert on
       a value instead of on a string. Nothing is shown, nothing changes on screen. */
    try { if (/OPENED|تم الفتح/.test(String(n))) window.__scLastOpen = String(n); } catch (_) { }
    /* v3741: the command line "أمر: <English command name>" must carry the Arabic name; map the name through SC_arLabel. */
    try { var _mm = /^(\u0623\u0645\u0631|\u0627\u0644\u0623\u0645\u0631):\s*(.+)$/.exec(String(n).trim()); if (_mm) { var _lb = (window.SC_arLabel && window.SC_arLabel(_mm[2].trim())) || ''; if (_lb) n = _mm[1] + ': ' + _lb; } } catch (e) { }
    busy = true;
    try { el.innerText = n; } catch (e) { }
    busy = false;
  }
  function runPr() {
    if (busy || !isAr()) return;
    var el = document.querySelector('#scCmdBar .pr'); if (!el) return;
    var t = el.innerText || ''; if (!t) return;
    var n = tr(t); if (n === null) n = t;
    if (window.SC_arPromptB4 && !/^GPS BLOCKED: /.test(t)) { try { var _b4b = window.SC_arPromptB4(t); if (_b4b) n = _b4b; } catch (e) { } }
    if (n === null || n === t) return;
    busy = true;
    try { el.innerText = n; } catch (e) { }
    busy = false;
  }
  function runToast() {
    if (busy || !isAr()) return;
    var el = document.getElementById('scToast'); if (!el) return;
    var t = (el.innerText || '').trim(); if (!t) return;
    var n = tr(t); if (n === null) n = t;
    if (window.SC_arPromptB4) { try { var _b = window.SC_arPromptB4(t); if (_b) n = _b; } catch (e) { } }
    if (n === null || n === t) return;
    busy = true;
    try { el.innerText = n; } catch (e) { }
    busy = false;
  }
  function runSp() {
    if (busy || !isAr()) return;
    var el = document.getElementById('scPrompt'); if (!el) return;
    var t = el.innerText || ''; if (!t) return;
    var n = tr(t); if (n === null || n === t) return;
    busy = true;
    try { el.innerText = n; } catch (e) { }
    busy = false;
  }
  /* (Main 27 Dec 02:09) no file may leave the app saying "opening" for ever. The opening line is watched here, once,
     for every route (DWG, DXF, text): 20 s without the import ending is a refusal, and the user is told once, in Arabic,
     with the app's own words (SC_failedImport), and the interface returns to normal. Nothing else changes. */
  (function () {
    var t0 = 0, name = '';
    setInterval(function () {
      var el = document.getElementById('cmdPrompt'); if (!el) return;
      var t = (el.innerText || '').trim();
      var m = /^(?:\u062c\u0627\u0631\u064d \u0641\u062a\u062d|OPENING:?|\u062c\u0627\u0631\u064a \u0627\u0644\u0641\u062a\u062d)\s*:?\s*(.+?)(?:\s*\(\d+s\))?$/.exec(t);
      if (m) {
        if (!t0) { t0 = Date.now(); name = m[1] || ''; }
        else if (Date.now() - t0 > 15000) {
          t0 = 0;
          /* order matters: the interface returns to normal first, then the one line is written, then it is marked as a
             result so the pan hint cannot wipe it (the same 6 s rule the finished-command stamps use). */
          try { if (window.SC_msgStripBusy) window.SC_msgStripBusy(false); } catch (e) { }
          try { if (window.SC_goPan) window.SC_goPan(); } catch (e) { }
          try { console.log('[sc-dwg] open stopped after 15 s; last stage = ' + (window.__scDwgLast || '(none)')); } catch (e) { }
          try { if (window.SC_failedImport) window.SC_failedImport(name, false, true); } catch (e) { }
          try { window.__scStampT = Date.now(); } catch (e) { }
        }
      } else t0 = 0;
    }, 1000);
  })();

  /* v3975 (Main 12:23): ONE writer for the icon/word proportions inside a button. Measured on v3974: the word is 9 px
     with line-height 0 while the icon box is 14.85 px (1.6x the word) and the icon-to-word gap is 0 on the rail buttons
     and 6 px on the ribbon - the owner's order (25/12) is that no row is taller than its word and no icon sits on it.
     This pass writes only the CHILDREN of a button (icon box, glyph, word size/line/gap); the button's own size, place,
     colour, text and order are never touched. It is idempotent: a value already equal is not written, so it cannot fight
     the older writers (fitIconDown 400 ms, row2Format 600 ms, the dock/rail fitter, the label fitter) into a loop. */
  function v3975Fit() {
    try {
      var IC = 12, GAP = 2, LH = 16, FS = 12;
      /* v4041 (Main 11:54, measured): this ran 4 times a second for the life of the page and wrote line-height on labels
         whose computed value was ALREADY the value it was writing - 80 writes in 10 s on a still screen, each one
         invalidating style and layout and re-rasterising the text at a different sub-pixel offset (the 1 px shimmer).
         The comparison is now numeric against the computed value for the properties that carry a length, so a write only
         happens when the value on screen is really different. Values written are unchanged. */
      var _numProps = { 'line-height': 1, 'font-size': 1, 'margin-top': 1, 'margin-bottom': 1, 'width': 1, 'height': 1, 'max-width': 1, 'max-height': 1 };
      var setIf = function (el, k, v) {
        try {
          if (!el) return;
          var cur = el.style.getPropertyValue(k);
          if (cur === v && el.style.getPropertyPriority(k) === 'important') return;
          if (_numProps[k]) {
            var want = parseFloat(v); if (isFinite(want)) {
              var now = parseFloat(cur !== '' ? cur : (window.getComputedStyle ? getComputedStyle(el)[k] : ''));
              if (isFinite(now) && Math.abs(now - want) < 0.05) return;
            }
          }
          el.style.setProperty(k, v, 'important');
        } catch (e) { }
      };
      var targets = [].slice.call(document.querySelectorAll('.fab-btn, .sc-dk, #scTopbar .sc-tb, #scBtnSize, #scBtnColor, #scBtnText, #scHome button[data-n], #scHome .sc-home-tile'));
      for (var i = 0; i < targets.length; i++) {
        var b = targets[i];
      /* the GPS tile (rail and dock) has its icon box owned by row2Format, which shrinks it so its two-line word fits; measured
         flipping 14.84 <-> 12 the moment this pass wrote it, so it is left exactly as v3974 had it. */
      var _gpsWord = (b.textContent || '').replace(/\s+/g, ' ').trim() === 'الموقع';
      var _isGps = (b.id === 'scFabGps') || _gpsWord;
      /* v3984 (Main 15:18): the GPS tile used to be skipped by its word. It is claimed now, but ONLY its icon: its label is
         pinned by the fab's own pass (9 px, line-height 1, max-width 36 px - b5.js:4646), and a second writer on that label
         is what split the word into "GPS:" / "إيقاف". So for this tile this pass writes the icon box and the gap, nothing else. */
      if (!_isGps && (b.textContent || '').replace(/\s+/g, ' ').trim() === 'الموقع') continue;
      try { b.dataset.fitN = '1'; } catch (e) { }   /* v3975: the claim is on the BUTTON, so the three older fitters skip it (they already honour data-fit-n on labels) */
      /* v3977 (Main 13:24): the three property buttons are back in this pass (their icon 17 -> 12 at every width, as on the
         rest of the bar), The dock's «🏠 الرئيسية» tile is claimed here too (v3978); scale() in this file now honours
         the claim for its .sc-dk-ic icon box, which is what used to flip it back to 14.8/16.2/17 px. Its WORD SIZE is
         never written by this pass. */
        var ic = b.querySelector('.sc-tb-ic, .sc-dk-ic, .fab-ic, span.ic') || b.querySelector('svg') || b.querySelector('span');
        if (!ic) continue;
        var lb = b.querySelector('.sc-tb-lb, .sc-dk-lb, .lb') || [].slice.call(b.querySelectorAll('span')).filter(function (x) { return x !== ic; })[0];
        var isTile = !!(b.hasAttribute && b.hasAttribute('data-n') && lb && !b.querySelector('.sc-tb-ic')); /* home tile: the word is a plain span next to a direct <svg> and has no width fitter of its own, so this pass owns its size too */
        /* v3991: the Home tile's own branch below writes line-height 12 px on the same box; writing '0' first made the two
           values alternate on every tick. The '0' is written only where it is the final value. */
        var _isHome = !!(b.classList && b.classList.contains('sc-dk-home'));
        setIf(ic, 'width', IC + 'px'); setIf(ic, 'height', IC + 'px'); if (!_isHome) setIf(ic, 'line-height', '0');
        /* v3979 (Main 13:34): the Home tile's icon is an emoji GLYPH, not a 12 px svg - with line-height 0 and the box's
           overflow:hidden the glyph was taller than its box and the roof was cut off (measured on v3978 at 360/393/412).
           The box stays 12 px; the glyph is centred inside it and is allowed to paint past the box, so nothing is clipped. */
        if (b.classList && b.classList.contains('sc-dk-home')) {
          setIf(ic, 'line-height', IC + 'px');
          setIf(ic, 'overflow', 'visible');
          setIf(ic, 'display', 'flex');
          setIf(ic, 'align-items', 'center');
          setIf(ic, 'justify-content', 'center');
        }
        var g = ic.querySelector('svg'); if (g) { setIf(g, 'width', IC + 'px'); setIf(g, 'height', IC + 'px'); setIf(g, 'max-width', IC + 'px'); setIf(g, 'max-height', IC + 'px'); }
        setIf(ic, 'font-size', IC + 'px');
        if (_isGps) { setIf(ic, 'margin-bottom', GAP + 'px'); continue; }   /* v3984: icon + gap only; the label belongs to the fab */
        if (lb) {
          /* the word's own size is width-bound (measured: «إحداثي» is 20.7 px at 9 px and the button's inner width is 23),
             so its size is left to the fitter that already measures it - this pass owns the LINE BOX and the gap only, and
             claims the label with the flag the other two fitters already honour (data-fit-n), so nobody rewrites it. */
          try { lb.dataset.fitN = '1'; } catch (e) { }
          /* v3991 (Main 23:58): a label the unification pass owns (data-sc-unif) keeps ITS line box - this pass wrote
             16 px over its 12.15 px on every tick and the two alternated. The label's own size, place and wording are
             untouched; only this second writer on the line box stops. */
          /* v4041 (Main 12:09, measured): for «إعادة رسم» this wrote 16 px and the branch below wrote 11 px on the SAME
             label in the same pass, twice per tick - 30 writes in 15 s on a still screen and the label's line box flipping
             16 <-> 11 (a 5 px jump). The label that gets the 11 px line keeps it; every other label is written as before. */
          var _isRedraw = (b.textContent || '').replace(/\s+/g, ' ').trim() === 'إعادة رسم';
          if (!_isRedraw) setIf(lb, 'line-height', LH + 'px');
          setIf(lb, 'margin-top', GAP + 'px');
          /* the word goes to 12 wherever the button's inner box takes it; where it does not (measured, not guessed)
             the word keeps its own size and the case is recorded in data-v75nf for the report. */
          try {
            /* the word's own size is width-bound on the rail/topbar buttons (measured: «إحداثي» is 25.3 px at 9 px and the
               button's inner box is 33), so those keep the size their own fitter gives them. The home tiles have no such
               fitter, so the word there takes 12 px. A size write on a label another fitter owns makes the two trade
               1 px every tick - that is what jittered in this run, and why the write stays with the tiles only. */
            if (isTile) setIf(lb, 'font-size', FS + 'px');
            /* the line box and the gap are re-asserted after the size write so the other fitters cannot leave them short */
            if (!_isRedraw) setIf(lb, 'line-height', LH + 'px');
            setIf(lb, 'margin-top', GAP + 'px');
            /* v3975 (Main 12:47): «إعادة رسم» is the one label that does not fit on the 16 px line inside a 34 px button -
               measured on v3974 it wrapped/overlapped and read as «إعادة» alone. The word is 31 px at 9 px inside a 32 px
               inner box, so it does fit on ONE line; only the line box was too tall. This button gets a single nowrap line
               that fits the box. The text, the box, the size, the colour and the order are untouched. */
            if ((b.textContent || '').replace(/\s+/g, ' ').trim() === 'إعادة رسم') {
              setIf(lb, 'white-space', 'nowrap');
              setIf(lb, 'line-height', '11px');
              setIf(lb, 'max-width', '100%');
              setIf(lb, 'overflow', 'visible');
              /* measured: the word is exactly 32 px wide in a 32 px inner box - zero slack, so the last glyph sat flush
                 against the edge and looked cut. One pixel of slack on each side is taken from the label's own box, not
                 from the button: its size, place, colour and the word itself do not move. */
              setIf(lb, 'margin-left', '-1px'); setIf(lb, 'margin-right', '-1px');
            }
          } catch (e) { }
        }
      }
    } catch (e) { }
  }
  /* v4041 (Main 11:54): the pass ran every 250 ms whether or not anything it depends on had changed. It now runs only when
     one of its inputs changed - the viewport, the layout mode classes, the entity count, the active tool, the language, or
     the set of buttons/labels it can touch. An unchanged signature means an identical result, so the pass returns. */
  var _v3975Sig = null;
  var _v3975Guard = function () {
    try {
      var n = 0; try { n = document.querySelectorAll('.fab-btn, .sc-dk, #scTopbar .sc-tb, #scBtnSize, #scBtnColor, #scBtnText, #scHome button[data-n], #scHome .sc-home-tile').length; } catch (e) { }
      var sig = innerWidth + 'x' + innerHeight + '|' + (document.body ? document.body.className : '') + '|' + (document.documentElement ? document.documentElement.className : '')
        + '|' + ((typeof entities !== 'undefined' && entities) ? entities.length : -1) + '|' + (typeof activeTool !== 'undefined' ? activeTool : '')
        + '|' + ((document.documentElement && document.documentElement.getAttribute('data-sc-lang')) || '') + '|' + n;
      if (sig === _v3975Sig) return;
      _v3975Sig = sig;
    } catch (e) { }
    v3975Fit();
  };
  try { window.SC_v3975Fit = _v3975Guard; setInterval(_v3975Guard, 250);
    /* v4041: the older fitters finish on their own schedule (prop at 300/900/1600/2600/4000/6000 ms). The proportion pass
       used to run every 250 ms and therefore re-asserted itself after them; with the signature guard it would stop before
       they do and the settled look would differ. These two one-shot runs put it back where it always was - after the last
       older fitter - so the settled screen is the one v4035 settled on. */
    setTimeout(v3975Fit, 6500); setTimeout(v3975Fit, 9500);
    /* v3975 (measured 27 Dec 12:38): the 400 ms and 600 ms fitters (fitIconDown, row2Format, the dock fitter) write the old
       14.84 px icon back between this pass's timer ticks, so a 250 ms tick alone loses the race on the board and the icon
       flips 14.84 <-> 12. A frame callback runs after those timer callbacks and before the frame is painted, so the painted
       box is this pass's value on every frame; the 250 ms timer stays as the fallback when the tab is in the background. */
    /* (removed 27 Dec 12:44 on Main's order: a frame callback is not a fix - it won once and lost 20 times. The claim flag
       above is the fix: the older fitters skip a claimed button instead of overwriting it.) */ window.addEventListener('load', function () { setTimeout(v3975Fit, 60); setTimeout(v3975Fit, 600); setTimeout(v3975Fit, 1500); }); } catch (e) { }
  window.SC_arPrompt = run;
  /* v3704c (Main 01:14): the message the user reads is the command row's own cell (span.pr), not #cmdPrompt - the bar shows
     the readout there and the running command's message in the same place. Both are watched; the wording rule is the same
     one, Arabic mode only, and nothing but the characters changes. */
  function attach() {
    var el = document.getElementById('cmdPrompt'), pr = document.querySelector('#scCmdBar .pr'), sp = document.getElementById('scPrompt');
    if (!el && !pr && !sp) return false;
    try { if (el) new MutationObserver(run).observe(el, { childList: true, characterData: true, subtree: true }); } catch (e) { }
    try { if (pr) new MutationObserver(runPr).observe(pr, { childList: true, characterData: true, subtree: true }); } catch (e) { }
    /* v3707 (Main 02:35): the hint bubble #scPrompt carries its own copy of the message and has its own writers, so it is
       watched on its own. Same rule, same map: Arabic in Arabic mode, English untouched. */
    try { if (sp) new MutationObserver(runSp).observe(sp, { childList: true, characterData: true, subtree: true }); } catch (e) { }
    /* (Main 27 Dec 02:35) the result toast (#scToast) shows the same measurement as a short English sentence; it is watched
       with the same rule, so the Arabic interface no longer shows an English box under an Arabic prompt. */
    /* the toast is appended to <body> (measured: its parent is BODY, not the toast host), so body is watched and only a
       node carrying #scToast is acted on. */
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var a = muts[i].addedNodes || [];
          for (var j = 0; j < a.length; j++) {
            var nd = a[j];
            if (!nd || nd.nodeType !== 1) continue;
            if (nd.id === 'scToast' || (nd.querySelector && nd.querySelector('#scToast'))) { runToast(); return; }
          }
        }
      }).observe(document.body, { childList: true, subtree: false });   /* the toast is a DIRECT child of body; watching the subtree made every prompt update fire this observer during a drag */
    } catch (e) { }
    run(); runPr(); runToast(); return true;
  }
  if (!attach()) { var n = 0; var iv = setInterval(function () { if (attach() || ++n > 60) clearInterval(iv); }, 250); }
})();

/* ===== v3704b (Main 01:13): the same rule inside the windows =====
   The command bar is done; what is left in Arabic mode is a handful of English fragments written into a window's HTML.
   They are rewritten in place, text node by text node, ONLY in Arabic mode: the window's markup, sizes, places, colours
   and order are untouched. Coordinate-system names ("Egypt Red Belt (ETM) - Egypt 1907 datum", "UTM 1N - Russia ...") are
   NOT translated: they are the datum/projection names the surveyor reads on the drawing, not interface text. */
(function () {
  if (window.__scArModal) return; window.__scArModal = 1;
  function isAr() { try { return (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar'); } catch (e) { return false; } }
  var FRAG = [
    [/^\s*Check Duplicates\s*$/, 'فحص التكرار'],
    [/\((\d+)\s*Points?\)/, '(النقاط: $1)'],
    [/No in-memory snapshot \(the page was reloaded\)\. Open your last saved drawing from Home[^.]*\./,
     'لا توجد نسخة محفوظة في الذاكرة (أُعيد تحميل الصفحة). افتح آخر رسم محفوظ من الشاشة الرئيسية.']
  ];
  function fixText(t) {
    var out = t;
    for (var i = 0; i < FRAG.length; i++) out = out.replace(FRAG[i][0], FRAG[i][1]);
    return out;
  }
  var busy = false;
  function sweep() {
    if (window.__scModalQuiet) return;
    if (busy || !isAr()) return;
    var root = document.getElementById('universalModal'); if (!root || getComputedStyle(root).display === 'none') return;
    /* v3891: a sheet that carries its own Arabic (the Parcel Table's 16,462 rows) needs no sweep - walking 82,313 cells
       to find nothing cost 1.6 s on his file. */
    try { if (root.querySelector('[data-no-i18n="sheet"]')) return; } catch (_) { }
    busy = true;
    try {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var n, hits = [];
      while ((n = w.nextNode())) { var t = n.nodeValue; if (!t || !/[A-Za-z]{3,}/.test(t)) continue; var f = fixText(t); if (f !== t) hits.push([n, f]); }
      for (var i = 0; i < hits.length; i++) hits[i][0].nodeValue = hits[i][1];
    } catch (e) { }
    busy = false;
  }
  window.SC_arModal = sweep;
  function attach() {
    var root = document.getElementById('universalModal'); if (!root) return false;
    try { new MutationObserver(sweep).observe(root, { childList: true, subtree: true, characterData: true }); } catch (e) { }
    return true;
  }
  if (!attach()) { var k = 0; var iv = setInterval(function () { if (attach() || ++k > 80) clearInterval(iv); }, 250); }
})();

/* ===== v3666 (owner's order via Main 09:24): one label size for every icon =====
   Every icon's word is drawn at ONE size - 9 px - at 412, 360 and 320, with one line-height: 1.35 x the size (12.15 px)
   everywhere except the top ribbon, whose word sits inside the icon's own box (line-height 0 there, which is what keeps it
   from being clipped). Measured before: the dock row and the two column buttons were 10 px, the top ribbon 14 px,
   color/text 11 px and size 9 px - five sizes in one row of icons. Nothing but the size changes: no tile, no icon, no
   place, no wording. Written only when a value is not already right, so the row does not repaint every tick. */
(function () {
  if (window.__scLabelUnif) return; window.__scLabelUnif = 1;
  var SEL = '#scDock .sc-dk .sc-dk-lb, #scDock .sc-dk .lb, .fab-container .fab-btn .lb, .fab-container .fab-btn .sc-dk-lb, .top-ribbon .sc-tb-lb, #scBtnColor span, #scBtnSize span, #scBtnText span, #scFabGps .lb';
  function put(el, k, v) {
    try {
      var cur = el.style.getPropertyValue(k);
      if ((cur === v || (parseFloat(cur) === parseFloat(v) && /px$|^0/.test(cur))) && el.style.getPropertyPriority(k) === 'important') return;
      el.style.setProperty(k, v, 'important');
    } catch (e) { }
  }
  function apply() {
    try {
      var list = document.querySelectorAll(SEL);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        var inRibbon = !!(el.closest && el.closest('.top-ribbon'));
        /* the sanctioned "this label is owned" flag (same one the fitting pass uses): without it that pass re-sized every
           dock label to 10 px a moment after this one wrote 9, so the row never settled on one size. */
        try { if (el.dataset.fitN !== '1') el.dataset.fitN = '1'; var btn = el.closest('button'); if (btn) btn.style.setProperty('--sc-fit-dock', '9px'); } catch (e) { }
        /* v3991: this pass is the final owner of the label's size AND line box; the marker tells the proportion pass so,
           so the two stop overwriting each other on an idle board. */
        try { el.dataset.scUnif = '1'; } catch (e) { }
        put(el, 'font-size', '9px');
        /* v3991 (Main 23:58): on a dock/ribbon/fab button the LINE BOX belongs to the proportion pass (v3975Fit, 16 px);
           this pass wrote 12.15 px over it on every tick and the two alternated for ever. The line box is left to that
           pass here, so the picture on screen is exactly what it was - only the repeated write stops. The label's own
           size (9 px) is still written here, and the ladder that resizes it now leaves a label this pass owns alone. */
        /* v4044 (Main 13:01, measured on v4035 vs v4043): the line box of the Color/Size/Text labels belongs to v3975Fit
           (16 px, which is what v4035 settles on in 5/5 loads); this pass wrote 12.15 px over it and v4043 settled at
           12.15 px instead of v4035's 16 px. Those three join the dock/ribbon labels: this pass leaves their line box alone. */
        var _inFit = !!(el.closest && (el.closest('.sc-dk') || el.closest('.sc-tb') || el.closest('#scBtnColor') || el.closest('#scBtnSize') || el.closest('#scBtnText')));
        /* v4043 (Main 12:47, measured): the GPS fab label is not a dock/ribbon label - its own pass (railOneLine) pins it to
           line-height 1 (9 px). This line wrote 12.15 px over it, so the label's box flipped 9 -> 12.15 px, 3.16 px of
           movement on a still board: the shake the owner sees. The fab's label keeps its own line box; nothing else changes. */
        var _inFab = !!(el.closest && el.closest('#scFabGps'));
        if (!_inFit && !_inFab) put(el, 'line-height', inRibbon ? '0px' : '12.15px');
      }
    } catch (e) { }
  }
  /* v3677 (owner: "a shake in every icon from the text size"): this pass ran every 400 ms and wrote line-height again on
     every tick - measured 35 style writes a second on an idle board, all of them from here. It now runs on the moments the
     row can actually change (load, a resize, a rotation) and once more after the layout settles, never on a timer. */
  apply();
  /* v3685 (measured twice on the live site: v3679 and v3683): any change of shape re-runs the format pass, and that pass
     puts the dock label back to the root --sc-fit-dock (10 px) - 12 labels dropped to 10 px at 412 while the other widths
     stayed at 9. The size is now re-asserted the moment another writer changes a label's style, which costs nothing while
     the board is at rest (no change, no write, no timer). */
  function watch() {
    try {
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var el = muts[i].target;
          if (!el || !el.style || el.nodeType !== 1) continue;
          if (el.style.getPropertyValue('font-size') === '9px' && el.style.getPropertyPriority('font-size') === 'important') continue;
          if (!el.matches || !el.matches(SEL)) continue;
          put(el, 'font-size', '9px');
          /* v4043: same rule here - the fab's own label pass owns that label's line box (line-height 1, 9 px). */
          if (!(el.closest && el.closest('#scFabGps')) && !(el.closest && (el.closest('#scBtnColor') || el.closest('#scBtnSize') || el.closest('#scBtnText')))) put(el, 'line-height', el.closest && el.closest('.top-ribbon') ? '0px' : '12.15px');
        }
      });
      ['scDock', 'scTopbar'].forEach(function (id) { var n = document.getElementById(id); if (n) mo.observe(n, { attributes: true, attributeFilter: ['style'], subtree: true }); });
      var fab = document.querySelector('.fab-container'); if (fab) mo.observe(fab, { attributes: true, attributeFilter: ['style'], subtree: true });
      var rb = document.querySelector('.top-ribbon'); if (rb) mo.observe(rb, { attributes: true, attributeFilter: ['style'], subtree: true });
    } catch (e) { }
  }
  setTimeout(watch, 800); setTimeout(watch, 2500);
  window.addEventListener('load', function () { setTimeout(apply, 600); setTimeout(apply, 2000); });
  window.addEventListener('resize', function () { setTimeout(apply, 300); });
  window.addEventListener('orientationchange', function () { setTimeout(apply, 500); });
})();

/* ===== v3676 (reviewer, v3674 at 320 after a pinch): the GRID/ZOOM line must never change =====
   Every transient message of the app ("OPENING: <file>", "COMMAND: ...", a hint) was written into the same cell that holds
   the GRID/ZOOM readout, so the readout disappeared and a long file name wrapped the row to two lines. Messages now go to
   their own thin strip above the command bar: one line, 3 s, then it hides itself. The readout cell is left alone. */
(function () {
  if (window.__scMsgStrip) return; window.__scMsgStrip = 1;
  var strip = null, timer = 0;
  function el() {
    if (strip && strip.parentNode) return strip;
    strip = document.createElement('div'); strip.id = 'scMsg';
    strip.style.cssText = 'position:fixed;left:6px;right:6px;height:18px;line-height:16px;box-sizing:border-box;' +
      'font:700 11px system-ui,sans-serif;color:#e6edf3;background:#0d1117;border:1px solid #f0c040;border-radius:6px;' +
      'padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:61;display:none;text-align:center';
    document.body.appendChild(strip);
    return strip;
  }
  function place() {
    try {
      var bar = document.getElementById('scCmdBar');
      var h = bar && bar.getBoundingClientRect().height > 2 ? Math.round(bar.getBoundingClientRect().height) : 26;
      el().style.bottom = (h + 4) + 'px';
    } catch (e) { }
  }
  function show(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t) return;
    var s = el(); place(); s.textContent = t; s.style.display = 'block';
    clearTimeout(timer);
    if (busy > 0) return; /* a marked operation owns the strip until it ends */
    timer = setTimeout(function () { try { if (busy > 0) return; s.style.display = 'none'; s.textContent = ''; } catch (e) { } }, 3000);
  }
  /* v3699 (Main 22/12): a long operation can outlive the 3 s timer, and the strip used to vanish while the work was still
     running - the owner saw an empty board and could tap again. While an operation marks itself busy the strip keeps its
     text; the moment it finishes or fails, the mark is dropped and the strip goes at once. Shape, size and place unchanged. */
  var busy = 0;
  window.SC_msgStripBusy = function (on) {
    try {
      busy = on ? (busy + 1) : Math.max(0, busy - 1);
      clearTimeout(timer);
      if (busy > 0) { var s3 = el(); place(); if (!s3.textContent) s3.textContent = '\u2026'; s3.style.display = 'block'; }
      else { var s4 = el(); s4.style.display = 'none'; s4.textContent = ''; }
    } catch (e) { }
    return busy;
  };
  /* v3699 (Main 22/12): every long path keeps the strip, not just the DWG import. One wrapper here marks the operation busy
     for its whole run - sync or promise - and drops the mark on finish or on failure. The functions themselves are untouched. */
  (function () {
    function wrap(n) {
      var f = window[n]; if (typeof f !== 'function' || f.__busy) return;
      var w = function () {
        try { window.SC_msgStripBusy(true); } catch (e) { }
        var r;
        try { r = f.apply(this, arguments); }
        catch (e) { try { window.SC_msgStripBusy(false); } catch (_) { } throw e; }
        if (r && typeof r.then === 'function') {
          return r.then(function (v) { try { window.SC_msgStripBusy(false); } catch (e) { } return v; },
                        function (e) { try { window.SC_msgStripBusy(false); } catch (_) { } throw e; });
        }
        try { window.SC_msgStripBusy(false); } catch (e) { }
        return r;
      };
      w.__busy = 1; window[n] = w;
    }
    var NAMES = ['exportDXF', 'saveProjectAsFile', 'handleFileImport', 'SC_routeFile', 'exportPDF', 'SC_exportPDF'];
    NAMES.forEach(wrap);
    setTimeout(function () { NAMES.forEach(wrap); }, 2500);
    setTimeout(function () { NAMES.forEach(wrap); }, 6000);
  })();
  window.SC_msgStrip = show;
  /* v3691 (owner's report on board-1, 412): the strip kept "LOADING: 25445 of 19952" over the drawing after the import
     had finished. The strip now has an explicit hide, and the import calls it when it ends or fails. */
  window.SC_msgStripHide = function () {
    try { busy = 0; clearTimeout(timer); var s2 = el(); s2.style.display = 'none'; s2.textContent = ''; } catch (e) { }
  };
  function watch() {
    var pr = document.querySelector('#scCmdBar .pr');
    if (!pr) { setTimeout(watch, 400); return; }
    try {
      new MutationObserver(function () {
        var t = (pr.textContent || '').replace(/[\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
        if (!t) return;
        if (/^(شبكية|GRID|ZOOM)/i.test(t) || /^[0-9.]+m? ×/.test(t)) return;
        show(t);
      }).observe(pr, { childList: true, characterData: true, subtree: true });
    } catch (e) { }
    window.addEventListener('resize', place);
    setTimeout(place, 1500); setTimeout(place, 4000);
  }
  watch();
})();

/* v3709: the options-bar Finish/Cancel caption is written by more than one path, so it is
   normalised here as well: in Arabic mode any "Finish"/"Cancel" left in .sc-opt-name <u>
   becomes the Arabic pair. English mode is untouched. */
(function () {
  function _arNow() {
    try {
      if ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (document.documentElement.lang === 'ar') || (window.SC_lang && window.SC_lang() === 'ar')) return true;
      var s = document.querySelector('.sc-ar-only');
      if (s) { var cs = getComputedStyle(s); if (cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity !== 0) return true; }
      return localStorage.getItem('sc_lang') === 'ar';
    } catch (e) { return false; }
  }
  function fixFin() {
    try {
      if (!_arNow()) return;
      var u = document.querySelectorAll('.sc-opt-name u');
      for (var i = 0; i < u.length; i++) {
        var t = u[i].textContent || '';
        if (t.indexOf('Finish') >= 0 || t.indexOf('Cancel') >= 0) u[i].textContent = '\u2714 \u0625\u0646\u0647\u0627\u0621 \u00B7 \u2715 \u0625\u0644\u063A\u0627\u0621';
      }
    } catch (e) { }
  }
  setInterval(fixFin, 500);
})();

/* ===== v3921: one Arabic label table for every command line and toast (Main 26 Dec 20:05) =====
   The app writes hundreds of lines shaped "LABEL: text" (187 call sites, 101 distinct labels). The label was Latin
   even when the text after it was Arabic. This is the single choke point: a text written to #cmdPrompt or through
   SC_toast has its label replaced from ONE table, and ONLY when what follows the colon contains Arabic - a purely
   technical line (e.g. "DIST 2D = 12.3 m | Az ...") is left exactly as it is, and the English UI is untouched.
   Format names (DXF, KML, GSI, ZIP, JSON, GeoJSON, PDF, SDR, CSV, DWG) are never translated: they are names, not
   labels. Nothing here changes length, order, layout or behaviour - it changes characters only. */
(function () {
    var L = {"ADJUST POINT": "تعديل النقطة", "AREA": "مساحة", "AREA-OFF": "إزاحة مساحة", "AUTO-SNAP": "الالتقاط التلقائي", "CANNOT FINISH CHAINAGE": "لا يمكن إنهاء التراكمي", "CHAINAGE": "التراكمي", "CHECK DUPLICATES": "فحص التكرار", "COLUMN CHECK": "فحص الأعمدة", "COMMAND": "أمر", "COPIED": "تم النسخ", "COPY": "نسخ", "COGO": "حسابات", "CUSTOM ZONE ADDED": "تمت إضافة نطاق مخصص", "Command failed": "فشل الأمر", "Copy blocked": "النسخ محجوب", "Could not restore": "تعذّرت الاستعادة", "DESELECTED": "أُلغي التحديد", "DIMALIGNED": "بُعد مائل", "DIST": "مسافة", "DIST 3D": "مسافة مائلة", "DIVIDE": "تقسيم", "DONE": "تم", "DXF IMPORTED": "تم استيراد DXF", "EXPORTED": "تم التصدير", "EXTEND": "مد", "Failed": "فشل", "GPS": "الموقع", "GPS BLOCKED": "الموقع محجوب", "GPS CONVERSION FAILED": "فشل تحويل الموقع", "GPS PERMISSION DENIED": "تم رفض إذن الموقع", "GPS UNAVAILABLE": "الموقع غير متاح", "GPS averaging stopped": "توقف متوسط الموقع", "GRIP DRAG": "سحب المقبض", "GRIP EDIT DONE": "تم تعديل المقبض", "HOT GRIP": "مقبض نشط", "ID": "رقم", "IMPORT": "استيراد", "IMPORT PREVIEW": "معاينة الاستيراد", "IMPORT REFUSED": "تم رفض الاستيراد", "INTERSECT": "تقاطع", "INTERVAL": "إزاحات", "JOIN": "دمج", "KEYPAD": "لوحة الأرقام", "LANGUAGE": "اللغة", "LAYERS IMPORTED": "تم استيراد الطبقات", "LAYOUT": "التخطيط", "LICENSE ACTIVE": "الترخيص مفعّل", "LIST": "قائمة", "MIRROR": "مرآة", "MODIFY": "تعديل", "MOVE": "نقل", "MOVED TO LAYER": "نُقل إلى الطبقة", "NEW DRAWING": "رسم جديد", "NOT IMPORTED": "لم يتم الاستيراد", "NOT SAVED": "لم يُحفظ", "NOTHING DELETED": "لم يُحذف شيء", "OFFSET": "إزاحة", "OPEN FAILED": "فشل الفتح", "OPENED": "تم الفتح", "OPENED FILE": "تم فتح ملف", "OPENING": "جارٍ الفتح", "OSNAP": "الالتقاط", "Open failed": "فشل الفتح", "PAN": "تحريك", "PLOT STOPPED": "توقف الرسم", "POLYLINE": "خط متعدد", "QSAVE": "حفظ سريع", "QSAVE FAILED": "فشل الحفظ السريع", "READING": "جارٍ القراءة", "RENAMED": "تمت إعادة التسمية", "REPEAT": "تكرار", "REVIEW": "مراجعة", "SAVE AS": "حفظ باسم", "SAVE FAILED": "فشل الحفظ", "SAVED": "تم الحفظ", "SAVED COPY": "نسخة محفوظة", "SAVED TO DOWNLOADS": "تم الحفظ في التنزيلات", "SAVING": "جارٍ الحفظ", "SCALE": "تحجيم", "SELECT": "تحديد", "SELECT SIMILAR": "اختيار المماثل", "SELECTED": "محدد", "SHAPEFILE IMPORT ERROR": "خطأ استيراد ملف SHP", "SHARE FAILED": "فشل المشاركة", "SO-LINE": "توقيع (محطة وإزاحة)", "SUBTRACT": "طرح", "Save failed": "فشل الحفظ", "Saved": "تم الحفظ", "Saved in the app": "محفوظ في التطبيق", "TRIM": "قص", "UNDO": "تراجع", "Unknown command": "أمر غير معروف", "WAITING": "في الانتظار", "ZONE": "النطاق"};
    var AR = /[\u0600-\u06FF]/;
    function fix(t) {
        try {
            if (!t) return t;
            var s = String(t);
            var m = /^([A-Za-z][A-Za-z0-9 _\-\.]{0,26}?):\s+([\s\S]*)$/.exec(s);
            if (m) {
                var lab = m[1], rest = m[2];
                if (AR.test(rest) && L[lab]) return L[lab] + ': ' + rest;
                return s;
            }
            // an English command name inside Arabic prose, e.g. "اضغط على الجهة التي تريد عمل Offset لها"
            return s.replace(/([\u0600-\u06FF]\s)(Offset|Copy|Polyline|Mirror|Scale|Undo|Zoom|Layer|Snap)(?=[\s\u060C\u061B.،؛]|$)/g,
                function (all, pre, w) { var a = L[String(w).toUpperCase()]; return a ? pre + a : all; });
        } catch (_) { return t; }
    }
    window.SC_fixLine = fix;
    var wrappedEl = null, wrappedToast = false;
    function wrap() {
        try {
            var el = document.getElementById('cmdPrompt');
            if (el && el !== wrappedEl) {
                var d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerText');
                if (d && d.set) {
                    Object.defineProperty(el, 'innerText', {
                        configurable: true,
                        get: function () { return d.get.call(el); },
                        /* v3970 (Main 09:03): every write to the command line takes a serial, so a command that writes
                           after an await can tell that a newer message (undo, redo, anything) landed while it was waiting
                           and leave that newer message alone. This is the outermost wrapper of cmdPrompt.innerText. */
                        set: function (v) { try { window.__scSeq = (window.__scSeq || 0) + 1; } catch (_) { } d.set.call(el, fix(v)); }
                    });
                    wrappedEl = el;
                }
            }
            if (!wrappedToast && typeof window.SC_toast === 'function' && !window.SC_toast.__arFix) {
                var t0 = window.SC_toast;
                var w = function (msg, ms) { return t0.call(this, fix(msg), ms); };
                w.__arFix = 1; window.SC_toast = w; wrappedToast = true;
            }
        } catch (_) { }
    }
    wrap();

    /* v3921: the result-window titles are built in English in 16 places (Area & Perimeter, Distance & Azimuth,
       Chainage Result, LIST, ...). One wrapper on showCalcOutput turns the title into the UI language; the body is
       left exactly as it is. Numbers, units and layout do not change. */
    var TITLES = {
        'Area & Perimeter': 'المساحة والمحيط',
        'Area - Multiple Parcels': 'المساحة - قطع متعددة',
        'Area by Coordinates': 'المساحة بالإحداثيات',
        'Area of Selected': 'مساحة المحدد',
        'End Area Volumes': 'حجوم المقاطع',
        'LIST': 'قائمة',
        'Distance & Azimuth': 'المسافة والسمت',
        'Chainage Result': 'نتيجة التراكمي',
        '3-Point Angle': 'زاوية بثلاث نقاط',
        'Perpendicular Distance': 'المسافة العمودية',
        'Offset by Target Area': 'إزاحة بمساحة مطلوبة',
        'Perpendicular Drop': 'الإسقاط العمودي',
        'Station & Offset': 'المحطة والإزاحة',
        'Line-Line Intersection': 'تقاطع خطين',
        '2-Point Resection Solution': 'حل التقاطع العكسي بنقطتين',
        '2-Point Resection Solutions': 'حلول التقاطع العكسي بنقطتين',
        'Z-Interpolation': 'استيفاء المنسق'
    };
    function wrapCalc() {
        try {
            var f = window.showCalcOutput;
            if (typeof f !== 'function' || f.__arTitle) return;
            var w = function (title, body) {
                try {
                    var full = String(title == null ? '' : title);
                    var t = full, num = '', m = /^(.*?)\s*\((\d+)\)\s*$/.exec(t);
                    if (m) { t = m[1]; num = ' (' + m[2] + ')'; }
                    var ar = TITLES[t];
                    /* v4100 (Main 09:51, measured: in English mode this pass turned the title Arabic while the rest of the
                       dialog was English). The Arabic title now goes through the same SC_one() the app uses everywhere, so
                       the title follows the interface language like the rest of the dialog; English mode keeps the title it
                       was given. Same words, same size, same place. */
                    if (ar) {
                        var out = (typeof window.SC_one === 'function') ? window.SC_one(ar + num, full) : (ar + num);
                        return f.call(this, out, body);
                    }
                } catch (_) { }
                return f.apply(this, arguments);
            };
            w.__arTitle = 1; window.showCalcOutput = w;
        } catch (_) { }
    }
    wrapCalc();
    var n2 = 0, iv2 = setInterval(function () { wrapCalc(); if (++n2 > 40) clearInterval(iv2); }, 500);
    var n = 0, iv = setInterval(function () { wrap(); if (++n > 40 || (wrappedEl && wrappedToast)) clearInterval(iv); }, 500);
    document.addEventListener('DOMContentLoaded', wrap);
})();

/* ===== v3921 (Main 26 Dec 20:45, tester): English command word left inside an Arabic prompt =====
   The prompts are composed at run time (e.g. "Offset: " + an Arabic sentence), so the prompt table cannot translate
   them: its guard rejects a prompt that already contains Arabic. Characters only - nothing is moved, resized or
   reordered. A leading English command word becomes its Arabic name, and a stray English "Polyline" inside Arabic
   prose becomes "الخط المتعدد". Technical tokens (AcDbPolyline, PDF, E/N/Z) are untouched. */
(function () {
    const MAP = {
        Copy: 'نسخ', Offset: 'إزاحة', Move: 'تحريك', Rotate: 'تدوير', Scale: 'تكبير', Mirror: 'انعكاس',
        UNDO: 'تراجع', REDO: 'إعادة',
        Trim: 'قص', Extend: 'تمديد', Erase: 'حذف', Join: 'دمج', Explode: 'تفكيك', Stretch: 'تمديد',
        Break: 'قطع', Align: 'محاذاة', Array: 'مصفوفة', Fillet: 'تدوير الزوايا', Chamfer: 'شطف',
        Pedit: 'تعديل الخط المتعدد', Divide: 'تقسيم', Measure: 'قياس', Hatch: 'تهشير', Block: 'بلوك'
    };
    const AR = /[\u0600-\u06FF]/;
    const fix = t => {
        if (!t || !AR.test(t)) return t;
        let s = t;
        const m = s.match(/^([A-Za-z][A-Za-z ]{0,14}?)\s*:\s*([\s\S]*)$/);
        if (m) { const w = m[1].trim(); if (MAP[w]) s = MAP[w] + ': ' + m[2]; }
        s = s.replace(/(^|[^A-Za-z0-9_])Offset\b/g, '$1إزاحة');
        s = s.replace(/الـ\s*Polyline/g, 'الخط المتعدد');
        s = s.replace(/(^|[^A-Za-z0-9_])Polyline\b/g, '$1الخط المتعدد');
        return s;
    };
    const apply = () => {
        try {
            const el = document.getElementById('cmdPrompt'); if (!el || el.__fx) return;
            el.__fx = 1;
            let busy = false;
            const run = () => {
                if (busy) return; const cur = el.textContent || ''; const nx = fix(cur);
                if (nx !== cur) { busy = true; el.textContent = nx; busy = false; }
            };
            try { new MutationObserver(run).observe(el, { childList: true, characterData: true, subtree: true }); } catch (_) { }
            run();
        } catch (_) { }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
    setTimeout(apply, 1500); setTimeout(apply, 4000);
})();


/* ===== v3924 (Main 26 Dec 21:23): the snap names are SNAP MODES, not commands - they were drawn in Latin on a canvas
   label and in the status readout even in Arabic. Characters only: the number and unit next to the label are untouched,
   and the bracket style ([1/2] vs [٢/٢]) is left exactly as it is (that is a shape question for the owner). ===== */
window.SC_snapName = function (t) {
    try {
        const ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar');
        if (!ar) return t;
        const M = { NODE: 'نقطة', END: 'نهاية', MID: 'منتصف', INT: 'تقاطع', CEN: 'مركز', PER: 'عمودي', NEA: 'أقرب', QUA: 'ربع', TAN: 'مماس', ID_NODE: 'عقدة معرّفة' };
        return M[String(t)] || t;
    } catch (_) { return t; }
};


/* v4003: the 57 listed strings are Arabic-only in the Arabic interface (carried from v3988, scoped to the same 57). */
(function () {
  if (window.__scArOnly57) return; window.__scArOnly57 = 1;
  var T = [
    ["Units: meters. If the drawing now open has unsaved work, you are asked first: Save, Do not save, or Cancel.", "الوحدات: متر. إذا كان الرسم المفتوح الآن فيه عمل غير محفوظ، يُسأل أولًا: حفظ، عدم الحفظ، أو إلغاء."],
    ["Field (Bright Sun)", "ميداني (شمس ساطعة)"],
    ["Office (Dark)", "مكتب (داكن)"],
    ["لمسة واحدة تحمّل إعدادًا كاملًا. احفظ إعدادك الخاص بزر SAVE CURRENT.", "لمسة واحدة تحمّل إعدادًا كاملًا. احفظ إعدادك الخاص بزر حفظ الحالي."],
    ["Grid ON", "الشبكة مفعّلة"],
    ["Grid OFF", "الشبكة متوقفة"],
    ["Line Weight", "سُمك الخط"],
    ["Thin", "رفيع"],
    ["Bold", "سميك"],
    ["Heavy", "ثقيل"],
    ["X-Heavy", "ثقيل جدًا"],
    ["Text Size Mode", "نمط حجم النص"],
    ["Auto-Scale (m)", "تحجيم تلقائي (m)"],
    ["Fixed Pixels", "بكسلات ثابتة"],
    ["Declutter Labels", "تقليل تكدّس التسميات"],
    ["الافتراضي: تُغلق القائمة بعد اختيار أمر. ثبّت أي قائمة بزر 📌 الخاص بها، أو فعّل keep-open من هنا.", "الافتراضي: تُغلق القائمة بعد اختيار أمر. ثبّت أي قائمة بزر 📌 الخاص بها، أو فعّل إبقاء القائمة مفتوحة من هنا."],
    ["2 min", "دقيقتان"],
    ["5 min", "5 دقائق"],
    ["10 min", "10 دقائق"],
    ["يسأل عن الاسم والصيغة. الملف يذهب إلى: مجلد التنزيلات في المتصفح > name.ext", "يسأل عن الاسم والصيغة. الملف يذهب إلى: مجلد التنزيلات في المتصفح > الاسم.الامتداد"],
    ["معاينة أولًا ثم يُكتب في: مجلد التنزيلات في المتصفح > name.ext", "معاينة أولًا ثم يُكتب في: مجلد التنزيلات في المتصفح > الاسم.الامتداد"],
    ["📂 افتح من جهازك", "📂 افتح من جهازك"],
    ["Readings before recording (1-100)", "قراءات قبل التسجيل (1-100)"],
    ["الارتفاع / العمق (m), negative = cut, 0 = off / الارتفاع أو العمق", "الارتفاع / العمق (m)، سالب = قطع، 0 = إيقاف"],
    ["Arabic (RTL)", "عربي (من اليمين إلى اليسار)"],
    ["English (LTR)", "إنجليزي (من اليسار إلى اليمين)"],
    ["Type text. Enter = new line / اكتب النص", "اكتب النص. Enter = سطر جديد"],
    ["Font / الخط", "الخط"],
    ["Text height (m) / ارتفاع النص", "ارتفاع النص (m)"],
    ["ADD TEXT", "إضافة النص"],
  ];;;
  var NOTES = { close: '\u2715 \u0625\u063a\u0644\u0627\u0642', title: '\u0645\u0644\u0627\u062d\u0638\u0627\u062a' };
  window.__scArTable = T; window.__scArIdx = window.__scArIdx || {};
  function ar() { return (document.documentElement.getAttribute('data-sc-lang') || '') === 'ar'; }
  /* v4004 (Main 03:42): the Notes TITLE keeps its English line and its Arabic line under it - it is a screen name, not a
     row label, and removing the line moved the whole notes screen up 10 px (measured). Only the close button is Arabic-only.
     The 56th of the 57 is that close button. */
  function fixNotes() {
    /* v4013 (Main 04:16, design freeze): no CSS rule at all - the notes close button is made Arabic-only the same way
       as every other entry: its text is written in Arabic and data-ar is dropped, so the English line has nothing to
       draw. theme.css is byte-identical to v3995. */
    var o = document.getElementById('scNotes'); if (!o) return;
    var b = o.querySelector('#scnBack');
    if (b && b.hasAttribute && b.hasAttribute('data-ar')) {
      b.textContent = '\u2715 \u0625\u063a\u0644\u0627\u0642';
      b.removeAttribute('data-ar');
      b.setAttribute('data-no-i18n', '1');
      window.__scArNotes = (window.__scArNotes || 0) + 1;
    }
  }
  function swap() {
    if (!ar()) return;
    var n = 0;
    for (var i = 0; i < T.length; i++) {
      var want = T[i][0], ar2 = T[i][1];
      var els = document.querySelectorAll('[data-ar]');
      for (var k = 0; k < els.length; k++) {
        var e = els[k];
        if (e.children.length) continue;
        if ((e.textContent || '').trim() !== want) continue;
        e.textContent = ar2;
        e.removeAttribute('data-ar');
        e.setAttribute('data-no-i18n', '1');
        window.__scArIdx[i] = 1;
        n++;
      }
      /* v4005 (Main 03:44): a bare "on" may only be swapped inside the settings drawer / settings page, never across the
         whole app (it would match unrelated toggles). Any other entry keeps the global scan. */
      var _scope = (want === 'on') ? document.querySelectorAll('#scDrawer button, #scDrawer span, #scDrawer label, .sc-sp-body button, .sc-sp-body span, .sc-sp-body label, #scSetPage button, #scSetPage span') : document.querySelectorAll('button, .sc-hm-btn, .sc-hm-opt, .m-btn, label, span, div, td, small, b');
      var all = _scope;
      for (var k2 = 0; k2 < all.length; k2++) {
        var e2 = all[k2];
        if (e2.children.length) continue;
        if ((e2.textContent || '').trim() !== want) continue;
        if (!e2.getClientRects().length) continue;
        e2.textContent = ar2;
        e2.setAttribute('data-no-i18n', '1');
        window.__scArIdx[i] = 1;
        n++;
      }
    }
    /* v4006 (Main 03:45): two labels are built with the download path substituted into them ({p} -> the real folder), so
       their literal text can never equal the table entry. They are matched by PREFIX instead - the prefix is >12 chars and
       must match EXACTLY ONE element; if it matches none or more than one, nothing is touched and the miss is recorded.
       Only the text node is changed (plus the data-ar line the CSS hides): no parent, no container, no box. */
    try {
      var PFX = [
        [-1, '\u064a\u0633\u0623\u0644 \u0639\u0646 \u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0644\u0635\u064a\u063a\u0629. \u0627\u0644\u0645\u0644\u0641 \u064a\u0630\u0647\u0628 \u0625\u0644\u0649:'],
        [-1, '\u0645\u0639\u0627\u064a\u0646\u0629 \u0623\u0648\u0644\u064b\u0627 \u062b\u0645 \u064a\u064f\u0643\u062a\u0628 \u0641\u064a:']
      ];
      for (var pj = 0; pj < PFX.length; pj++) { if (PFX[pj][0] < 0) { for (var pk0 = 0; pk0 < T.length; pk0++) { if (T[pk0][0].indexOf(PFX[pj][1]) === 0) { PFX[pj][0] = pk0; break; } } } }
      window.__scArPfx = window.__scArPfx || {};
      for (var pi = 0; pi < PFX.length; pi++) {
        var ti = PFX[pi][0], pre = PFX[pi][1], cands = [];
        /* v4009 (Main 03:52): these two labels sit in a container that also holds an icon, so the element is not a leaf.
           The TEXT NODE itself is matched now: only nodeValue changes, no child is touched, no style is written on the
           parent. Exactly one candidate is required; zero or several means nothing is touched. */
        var pool2 = document.querySelectorAll('div,span,label,p,small,b,td');
        for (var pk = 0; pk < pool2.length; pk++) {
          var pe = pool2[pk];
          if (!pe.getClientRects().length) continue;
          var tn = null, tnCount = 0;
          for (var cn = 0; cn < pe.childNodes.length; cn++) {
            var nd = pe.childNodes[cn];
            if (nd.nodeType === 3 && (nd.nodeValue || '').trim()) { tn = nd; tnCount++; }
          }
          if (tnCount !== 1 || !tn) continue;
          if ((tn.nodeValue || '').trim().indexOf(pre) !== 0) continue;
          cands.push({ el: pe, node: tn });
        }
        window.__scArPfx[ti] = cands.length;
        if (cands.length !== 1) continue;
        var ce = cands[0].el, cnode = cands[0].node;
        cnode.nodeValue = (cnode.nodeValue || '').replace(/name\.ext/g, '\u0627\u0644\u0627\u0633\u0645.\u0627\u0644\u0627\u0645\u062a\u062f\u0627\u062f');
        ce.removeAttribute('data-ar'); ce.setAttribute('data-no-i18n', '1');
        window.__scArIdx[ti] = 1; n++;
      }
    } catch (e) { }
    /* v4007 (Main 03:45 rule): three entries of the text dialog are built with shorter text than the v3986 table key
       (the placeholder has no " / اكتب النص" suffix, and the two field labels carry the Arabic in data-ar only). They are
       matched inside the dialog container ONLY, by their current text, and only when exactly one element matches.
       The Arabic target is unchanged; only the key is corrected. */
    try {
      var TXD = [
        [-1, 'Type text. Enter = new line', 'textarea', 'placeholder'],
        [-1, 'Font', 'label', 'text'],
        [-1, 'Text height (m)', 'label', 'text']
      ];
      for (var xj = 0; xj < TXD.length; xj++) { if (TXD[xj][0] < 0) { for (var xk = 0; xk < T.length; xk++) { if (T[xk][0].indexOf(TXD[xj][1]) === 0) { TXD[xj][0] = xk; break; } } } }
      window.__scArTx = {};
      var scopeTx = document.querySelectorAll('#universalModal label, #universalModal textarea, .m-wrap label, .m-wrap textarea, .m-box label, .m-box textarea');
      for (var xi = 0; xi < TXD.length; xi++) {
        var ti2 = TXD[xi][0], key = TXD[xi][1], tag = TXD[xi][2], mode = TXD[xi][3], hits = [];
        for (var sk = 0; sk < scopeTx.length; sk++) {
          var se = scopeTx[sk];
          if (se.tagName.toLowerCase() !== tag) continue;
          var sv = mode === 'placeholder' ? (se.getAttribute('placeholder') || '') : (se.textContent || '');
          if (sv.trim() === key) hits.push(se);
        }
        window.__scArTx[ti2] = hits.length;
        if (hits.length !== 1) continue;
        var te = hits[0], ar2 = T[ti2] && T[ti2][1] ? T[ti2][1] : null;
        if (!ar2) continue;
        if (mode === 'placeholder') te.setAttribute('placeholder', ar2);
        else { te.textContent = ar2; te.removeAttribute('data-ar'); te.setAttribute('data-no-i18n', '1'); }
        window.__scArIdx[ti2] = 1; n++;
      }
    } catch (e) { }
    /* placeholders and titles carry text too (the text dialog's textarea) */
    try {
      var fi = document.querySelectorAll('input[placeholder], textarea[placeholder]');
      for (var q = 0; q < fi.length; q++) {
        var el2 = fi[q], ph = (el2.getAttribute('placeholder') || '').trim();
        for (var w = 0; w < T.length; w++) {
          if (ph === T[w][0]) { el2.setAttribute('placeholder', T[w][1]); n++; break; }
        }
      }
      var ti = document.querySelectorAll('[title]');
      for (var q2 = 0; q2 < ti.length; q2++) {
        var el3 = ti[q2], tt = (el3.getAttribute('title') || '').trim();
        for (var w2 = 0; w2 < T.length; w2++) {
          if (tt === T[w2][0]) { el3.setAttribute('title', T[w2][1]); n++; break; }
        }
      }
    } catch (e) { }
    fixNotes();
    window.__scArSwaps = (window.__scArSwaps || 0) + n;
  }
  [900, 1800, 3200, 6000, 12000].forEach(function (t) { setTimeout(swap, t); });
  /* the drawer, the dialogs and the notes screen are built when they open - swap right after each one opens */
  ['SC_openDrawer', 'SC_openNotes', 'SC_newDrawing', 'SC_saveAs', 'SC_drawingsList', 'SC_openVersion', 'SC_textStyleDialog', 'openDynamicModal', 'showModal'].forEach(function (n) {
    var f = window[n]; if (typeof f !== 'function' || f.__sc57) return;
    var w = function () { var r = f.apply(this, arguments); setTimeout(swap, 260); setTimeout(swap, 900); return r; };
    w.__sc57 = 1; try { window[n] = w; } catch (e) { }
  });
  document.addEventListener('click', function () { clearTimeout(window.__scArT); window.__scArT = setTimeout(swap, 350); }, true);
  document.addEventListener('change', function () { clearTimeout(window.__scArT); window.__scArT = setTimeout(swap, 350); }, true);
  window.SC_arOnly57 = swap;
})();

/* ===== v4044 (Main 13:35, measured): #hmSet (the Settings icon in the home header) sat outside the screen on 412 and 393 -
   the row's content is 429.8 px (title 205.8 + four 46 px buttons + three 4 px gaps + 24 px padding) against a 412 or 393 px
   row, so the last icon (RTL: the leftmost) hung off the edge (left -5.8 at 412, -24.8 at 393). The four buttons keep their
   exact size and place and the gaps are untouched: the TITLE takes the space that is left, which is the same rule the app
   already applies at 360 (title 136, everything inside). No fixed number: the width is computed from the live box, and only
   when the last icon really is outside; nothing is written while it fits. Runs on load, resize and a language change. */
(function () {
  if (window.__scHmSetFit) return; window.__scHmSetFit = 1;
  function fitHm() {
    try {
      var set = document.getElementById('hmSet'); if (!set) return;
      var row = set.parentElement; if (!row) return;
      var t = row.querySelector('.sc-hm-title');
      if (!t) { var ks = [].slice.call(row.children).filter(function (c) { return c !== set && !/^hm/.test(c.id || ''); }); t = ks[0]; }
      if (!t) return;
      if (t.dataset.hmClamp) { t.style.removeProperty('max-width'); t.style.removeProperty('height'); delete t.dataset.hmClamp; }
      var left = set.getBoundingClientRect().left;
      if (left >= 0) return;
      var tr = t.getBoundingClientRect(), tw = tr.width, th = tr.height;
      /* the header row keeps the height it had: narrowing the title re-flows it into a shorter block and the row went
         88 -> 68, which moves the whole home screen under it. The row's own height is held, so only the title's width
         changes and the four icons stay exactly where they are (measured y 22 at 412). */
      var rr = row.getBoundingClientRect();
      row.style.setProperty('min-height', Math.round(rr.height) + 'px', 'important');
      /* the title's own height is kept: narrowing it re-flowed its lines and the whole header row got shorter
         (measured 88 -> 66 at 412), which moves everything under it. Only the width is given up, and the rest is clipped. */
      t.style.setProperty('height', Math.round(th) + 'px', 'important');
      t.style.setProperty('min-width', '0', 'important');
      t.style.setProperty('flex', '0 1 auto', 'important');
      t.style.setProperty('overflow', 'hidden', 'important');
      t.style.setProperty('max-width', Math.max(0, Math.floor(tw - Math.ceil(-left) - 1)) + 'px', 'important');
      t.dataset.hmClamp = '1';
      var l2 = set.getBoundingClientRect().left;
      if (l2 < 0) t.style.setProperty('max-width', Math.max(0, Math.floor(tw - Math.ceil(-left) - Math.ceil(-l2) - 2)) + 'px', 'important');
    } catch (e) { }
  }
  window.SC_hmSetFit = fitHm;
  setTimeout(fitHm, 300);
  window.addEventListener('load', function () { setTimeout(fitHm, 200); setTimeout(fitHm, 1200); setTimeout(fitHm, 3500); });
  window.addEventListener('resize', function () { setTimeout(fitHm, 60); });
  try { new MutationObserver(function () { setTimeout(fitHm, 60); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang', 'class'] }); } catch (e) { }
})();

/* v4182 (owner 1 Jan): the step numbers in the yellow strip were mixed - some Arabic-Indic [١/٢] (newer work) and some
   Latin [1/3] (older). One observer rewrites only the bracketed pair, only on an Arabic screen, and only when the digits
   are Latin. Nothing else in the strip changes and the English screen is untouched. */
(function () {
  try {
    var D = '٠١٢٣٤٥٦٧٨٩';
    var fix = function (t) { return t.replace(/\[(\d{1,2})\s*\/\s*(\d{1,2})\]/g, function (m, a, b) { return '[' + a.replace(/\d/g, function (d) { return D[+d]; }) + '/' + b.replace(/\d/g, function (d) { return D[+d]; }) + ']'; }); };
    var isAr = function () { try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { return false; } };
    var boot = function () {
      var el = document.getElementById('cmdPrompt'); if (!el) return setTimeout(boot, 500);
      new MutationObserver(function () {
        if (el.__scX) return; if (!isAr()) return;
        var t = el.textContent || '', f = fix(t); if (f === t) return;
        el.__scX = 1; el.textContent = f; el.__scX = 0;
      }).observe(el, { childList: true, characterData: true, subtree: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  } catch (e) { }
})();
