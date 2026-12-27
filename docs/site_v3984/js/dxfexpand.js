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
        const L = raw.split(/\r?\n/), P = [];
        for (let i = 0; i + 1 < L.length; i += 2) { const c = parseInt(L[i].trim(), 10); if (!isNaN(c)) P.push([c, (L[i + 1] || '').trim()]); }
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
                    const nPaths = i < q.length ? parseInt(q[i][1], 10) : 0; i++;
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
                            if (vs.length >= 2) { emitPoly(vs, closed, M, lay, col); nl++; }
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
                            if (pts.length >= 2) { emitSampled(pts, true, M, lay, col); nl++; }
                        }
                    }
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
    const UF = { 1: [0.0254, 'inches'], 2: [0.3048, 'feet'], 3: [1609.344, 'miles'], 4: [0.001, 'millimetres'], 5: [0.01, 'centimetres'], 6: [1, 'metres'], 7: [1000, 'kilometres'], 10: [0.9144, 'yards'], 14: [0.1, 'decimetres'], 21: [1200 / 3937, 'US survey feet'] };
    window.SC_unitFactors = UF;
    const KEYS = { e: 1, n: 1, z: 1, radius: 1, h: 1 };
    function sc(o, f) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(x => sc(x, f)); return; } Object.keys(o).forEach(k => { const v = o[k]; if (KEYS[k] && typeof v === 'number') o[k] = v * f; else if ((k === 'p1' || k === 'p2' || k === 'center' || k === 'pts') && v && typeof v === 'object') sc(v, f); }); }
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
                    setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file was in {unit}. It was converted to metres (every number multiplied by {f}). Nothing else changed.', { unit: u[1], f: fs }), 9000); } catch (_) { } }, 1500);
                    try { if (typeof render === 'function') { zoomExtents(); render(); } } catch (_) { }
                }
            }
        } catch (e) { console.warn('units', e); }
        return r;
    };
})();
