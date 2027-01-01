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
    /* v3921: the Egyptian units in the UI language. Latin unit words inside an Arabic line are what pushed the number
       to the end of the line ("Fed, 18 Kirat, 22.55 Sahm 342"); number-then-Arabic-unit reads in the right order. */
    const isAr = () => { try { return (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar'); } catch (_) { return false; } };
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
        /* v3921: title and body in the UI language. Numbers, units (m², m, m³) and rounding are untouched. */
        list.forEach((x, k) => { tot += x.s.a; totP += x.s.p; rows += window.SC_one('القطعة ' + (k + 1) + ': ' + fm(x.s.a) + ' م² | ' + fm(x.s.p) + ' م' + (H ? ' | ' + fm(x.s.a * H) + ' م³' : ''), 'Parcel ' + (k + 1) + ': ' + fm(x.s.a) + ' m² | ' + fm(x.s.p) + ' m' + (H ? ' | ' + fm(x.s.a * H) + ' m³' : '')) + '<br>'; });
        const titleTxt = window.SC_one(title, title);
        const totalTxt = window.SC_one('<b>الإجمالي: ' + fm(tot) + ' م²</b> | المحيط ' + fm(totP) + ' م', '<b>TOTAL: ' + fm(tot) + ' m²</b> | Perimeter ' + fm(totP) + ' m');
        const volTxt = H ? window.SC_one('<br>الارتفاع / العمق ' + H + ' م<br><b>إجمالي الحجم: ' + fm(tot * H) + ' m³</b>', '<br>Height / Depth ' + H + ' m<br><b>Total Volume: ' + fm(tot * H) + ' m³</b>') : '';
        showCalcOutput(titleTxt + ' (' + list.length + ')', rows + '<hr>' + totalTxt + '<br>' + units(tot) + volTxt);
    }
    window.SC_areaStart = function (m) {
        parcels = []; subOuter = null; subHoles = [];
        const pr = { areaPts: 'AREA: Pick corners then tap FINISH', areaBound: 'AREA: Tap closed Polygon or Circle', areaMulti: 'AREA: Tap each parcel (closed shape), then FINISH', areaSub: 'SUBTRACT [1/2]: tap the OUTER parcel' }[m];
        activateTool(m, pr);
    };
    window.SC_areaSelected = function () {
        if (typeof selectedIndices === 'undefined' || selectedIndices.size === 0) { if (window.SC_enterSelectMode) window.SC_enterSelectMode('AREA OF SELECTED: SELECT closed shapes (tap, or drag a window), then tap Area of Selected again'); return; }
        const l = shapesList(selectedIndices);
        if (!l.length) { cmdPrompt.innerText = window.SC_one('لا يوجد شكل مغلق (مضلع، مستطيل، دائرة) في التحديد', 'No closed shape (Polygon, Rectangle, Circle) in the selection'); return; }
        summary(l, window.SC_one('مساحة المحدد', 'Area of Selected'));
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
            /* v3891 (owner 25/12, approved): the type is written in Arabic here, so the two translation passes no longer
               have to rewrite 16,462 cells after the table is built. The CSV keeps the English name it always had. */
            tr += '<tr><td>' + (k + 1) + '</td><td>' + ({ Circle: 'دائرة', Rectangle: 'مستطيل', Polyline: 'خط متعدد' }[typeName(x.e)] || typeName(x.e)) + '</td><td>' + esc(x.e.layer) + '</td><td>' + fm(x.s.a) + '</td><td>' + fm(x.s.p) + '</td>' + (H ? '<td>' + fm(x.s.a * H) + '</td>' : '') + '</tr>';
            csv += (k + 1) + ',' + typeName(x.e) + ',"' + String(x.e.layer || '').replace(/"/g, '""') + '",' + fm(x.s.a, 3) + ',' + fm(x.s.p, 3) + (H ? ',' + fm(x.s.a * H, 3) : '') + '\n';
        });
        csv += 'TOTAL,,,' + fm(tot, 3) + ',' + fm(totP, 3) + (H ? ',' + fm(tot * H, 3) : '') + '\n';
        /* v3890 (owner 25/12, approved): 16,462 rows were all laid out and painted at once - 11 s of blocked main thread
           after a 2 s build. Rows outside the visible scroll window are now skipped by the browser's own layout
           (content-visibility), so every row still exists in the table, the CSV is built from the same data as before,
           and nothing about the visible rows changes. */
        const html = ''
            + '<div class="res-box" data-no-i18n="sheet" style="overflow:auto;max-height:50vh;"><table style="width:100%;font-size:12px;border-collapse:collapse;"><tr><th>No</th><th>Type</th><th>Layer</th>' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '<th>المساحة م²</th><th>المحيط م</th>' : '<th>Area m²</th><th>Perim. m</th>') + '' + (H ? '<th>Vol. m³</th>' : '') + '</tr>' + tr +
            '<tr><td colspan="3"><b>TOTAL</b></td><td><b>' + fm(tot) + '</b></td><td><b>' + fm(totP) + '</b></td>' + (H ? '<td><b>' + fm(tot * H) + '</b></td>' : '') + '</tr></table></div>' +
            '<div class="m-row"><button class="m-btn ok" id="ptCsv">Save CSV</button><button class="m-btn red" onclick="closeModal()">Close</button></div>';
        /* v3890 (owner 25/12): a 16,462-row sheet woke every Arabic-label pass, the dialog fit and the text sweep on
           every mutation - 11 s of passes after a 2 s build. They are held while the table is built and shown, then each
           runs once on the finished table, so the result is the same and the passes run once instead of hundreds of times. */
        /* v3890: with the rows virtualized (content-visibility) the label passes are cheap again, so they are no longer
           held back - the quiet window is removed and the table behaves exactly as it did before, only faster. */
        showModal('Parcel Table (' + l.length + ')', html);
        /* one explicit pass on the finished table: the label pass normally rides on mutations, and a 16k-row sheet stops
           producing them the moment it is inserted, so the type column could stay English for a second. */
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
            const pr = { areaPts: 'AREA: Pick corners then tap FINISH', areaBound: 'AREA: Tap closed Polygon or Circle', areaMulti: 'AREA: Tap each parcel (closed shape), then FINISH' }[m];
            if (window.SC_launch) window.SC_launch('Area', () => activateTool(m, pr), 'once'); else activateTool(m, pr);
        });
    };
})();
