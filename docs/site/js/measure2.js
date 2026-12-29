const UL = () => ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm';
// MEASURE > two separate distance commands. Each result stays on the drawing as normal entities
// (saved, exported, undo removes only the last one) until the user deletes it.
//   dist2d: plan (horizontal) distance only.   dist3d: slope distance with dZ and slope %.
// Z convention: a stored Z is a real elevation, 0.000 included (a benchmark at RL 0 is real). Only truly missing Z (undefined / null / NaN) means "no elevation": the slope command says so and shows no 3D numbers then.
(function () {
    if (typeof toolHandlers === 'undefined') return;
    const Pr = () => (typeof PRECISION === 'number' ? PRECISION : 3);
    const fz = (v, p) => { const s = v.toFixed(p); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
    function ensureLayer(name, color) { try { if (!layers.has(name)) layers.set(name, { color: color, visible: true, locked: false }); } catch (_) {} }
    function hasZ(z) { return typeof z === 'number' && isFinite(z); }
    function addDim(a, b, label, layer, color) {
        const de = b.e - a.e, dn = b.n - a.n, L = Math.hypot(de, dn);
        const ux = de / L, uy = dn / L, nx = -uy, ny = ux, px = 1 / (scale || 1), ar = 10 * px, w = ar / 3;
        ensureLayer(layer, color);
        const P = (e, n) => ({ e: e, n: n, z: 0 }), ln = (p1, p2) => entities.push({ type: 'line', p1: p1, p2: p2, layer: layer, meas: true });
        ln(P(a.e, a.n), P(b.e, b.n));
        const arrow = (tip, dir) => { const bx = tip.e + dir * ux * ar, by = tip.n + dir * uy * ar; ln(P(tip.e, tip.n), P(bx + nx * w, by + ny * w)); ln(P(tip.e, tip.n), P(bx - nx * w, by - ny * w)); };
        arrow(a, 1); arrow(b, -1);
        let ang = Math.atan2(dn, de); if (SC_tol.above(ang, Math.PI / 2 + SC_tol.M.POINT) || !SC_tol.above(ang, -Math.PI / 2 + SC_tol.M.POINT)) ang += Math.PI;
        const off = 8 * px;
        entities.push({ type: 'text', text: label, e: (a.e + b.e) / 2 + nx * off * (Math.cos(ang) * ux + Math.sin(ang) * uy >= 0 ? 1 : -1), n: (a.n + b.n) / 2 + ny * off * (Math.cos(ang) * ux + Math.sin(ang) * uy >= 0 ? 1 : -1), z: 0, angle: ang, anchor: 'mid', layer: layer, meas: true });
    }
    // DIST is a readout: temporary marks drawn at a fixed screen size (arrows, line, label), cleared on Redraw / Esc / the next DIST. Nothing is stored in the drawing.
    function putMark(a, b, label) {
        const M = window.SC_tempMarks; if (!M) return false;
        M.push({ a: { e: a.e, n: a.n }, b: { e: b.e, n: b.n }, dist: label, text: '' }); return true;
    }
    function make(kind) {
        // v271 (Main 09:05): a tap on a stored point arrives without z (the snap only carries e,n), so DIST 3D said
        // "Z is missing" on points that have one. Read z from the point entity under the tap.
        const zAt = p => {
            if (hasZ(p.z)) return p.z;
            let bz, bd = Infinity;
            for (let i = 0; i < entities.length; i++) {
                const en = entities[i]; if (en.type !== 'point' || !hasZ(en.z)) continue;
                const d = Math.hypot(en.e - p.e, en.n - p.n);
                if (d < bd) { bd = d; bz = en.z; }
            }
            const tol = 12 / (typeof scale === 'number' && scale > 0 ? scale : 1);
            return bd <= tol ? bz : undefined;
        };
        return function (pt) {
            stepPoints.push({ e: pt.e, n: pt.n, z: zAt(pt) });
            const T = kind === '2d' ? 'DIST 2D' : 'DIST 3D (SLOPE)';
            if (stepPoints.length === 1) { cmdPrompt.innerText = T + ' [2/2]: Pick 2nd point'; return; }
            const a = stepPoints[0], b = stepPoints[1]; stepPoints = new Array();
            const de = b.e - a.e, dn = b.n - a.n, hd = Math.hypot(de, dn), p = Pr();
            if (SC_tol.below(hd, SC_tol.M.POINT)) { stepPoints = [a]; cmdPrompt.innerText = T + ': ZERO DISTANCE - the two points are the same. Pick the 2nd point again'; return; } // keep the 1st point armed so the completion wrapper does not wipe the message and drop to select
            let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
            if (kind === '2d') {
                if (!putMark(a, b, hd.toFixed(p) + ' ' + UL())) { saveHistory(); addDim(a, b, hd.toFixed(p) + ' ' + UL(), 'MEASURE-2D', '#00e5ff'); }
                cmdPrompt.innerText = 'DIST 2D = ' + hd.toFixed(p) + ' ' + UL() + ' | Az ' + az + ' | dE ' + fz(de, p) + ' dN ' + fz(dn, p) + ' ' + UL() + '. Pick 1st point for the next, or FINISH';
            } else if (hasZ(a.z) && hasZ(b.z)) {
                const dz = b.z - a.z, sd = Math.hypot(hd, dz), sl = dz / hd * 100;
                if (!putMark(a, b, sd.toFixed(p) + ' ' + UL() + '  dZ ' + fz(dz, 3) + '  ' + fz(sl, 2) + '%')) { saveHistory(); addDim(a, b, sd.toFixed(p) + ' ' + UL() + '  dZ ' + fz(dz, 3) + '  ' + fz(sl, 2) + '%', 'MEASURE-3D', '#ffd54f'); }
                cmdPrompt.innerText = 'DIST 3D = ' + sd.toFixed(p) + ' ' + UL() + ' | dZ ' + fz(dz, 3) + ' | slope ' + fz(sl, 2) + '%. Pick 1st point for the next, or FINISH';
            } else {
                const which = (!hasZ(a.z) && !hasZ(b.z)) ? 'both points' : (!hasZ(a.z) ? 'the 1st point' : 'the 2nd point');
                if (!putMark(a, b, hd.toFixed(p) + ' ' + UL())) { saveHistory(); addDim(a, b, hd.toFixed(p) + ' ' + UL(), 'MEASURE-3D', '#ffd54f'); }
                /* v4096: same removal as b4.js (the live copy of this file). Nothing new is written - the notice and the
                   command line both show the plan-distance part of the same sentence. */
                const _full = 'DIST 3D: Z is missing at ' + which + '. Slope distance, dZ and slope % not computed. Plan distance ' + hd.toFixed(p) + ' ' + UL();
                const _k = _full.indexOf('Plan distance');
                cmdPrompt.innerText = _k >= 0 ? _full.slice(_k) : _full;
            }
            try { if (window.SC_toast) SC_toast(cmdPrompt.innerText.replace(/\. Pick 1st point.*$/, ''), 7000); } catch (_) {}
            try { render(); } catch (_) {}
        };
    }
    toolHandlers.set('dist2d', make('2d'));
    toolHandlers.set('dist3d', make('3d'));
})();

// Angle and Area results stay on the drawing too (layers MEASURE-ANGLE / MEASURE-AREA), saved with the drawing.
(function () {
    if (typeof toolHandlers === 'undefined') return;
    const Pr = () => (typeof PRECISION === 'number' ? PRECISION : 3);
    function ensureLayer(name, color) { try { if (!layers.has(name)) layers.set(name, { color: color, visible: true, locked: false }); } catch (_) {} }
    const oa = toolHandlers.get('angle3');
    if (oa) toolHandlers.set('angle3', function (pt) {
        const three = stepPoints.length === 2 ? [stepPoints[0], stepPoints[1], pt] : null;
        const r = oa.apply(this, arguments);
        if (three) {
            const [p1, v, p2] = three, px = 1 / (scale || 1);
            const a1 = Math.atan2(p1.n - v.n, p1.e - v.e), a2 = Math.atan2(p2.n - v.n, p2.e - v.e);
            let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
            const deg = Math.abs(d) * 180 / Math.PI, rad = 30 * px, n = Math.max(6, Math.ceil(deg / 5)), arc = [];
            for (let i = 0; i <= n; i++) { const a = a1 + d * i / n; arc.push({ e: v.e + rad * Math.cos(a), n: v.n + rad * Math.sin(a), z: 0 }); }
            ensureLayer('MEASURE-ANGLE', '#ff80ab'); saveHistory();
            entities.push({ type: 'line', p1: { e: v.e, n: v.n, z: 0 }, p2: { e: p1.e, n: p1.n, z: 0 }, layer: 'MEASURE-ANGLE', meas: true });
            entities.push({ type: 'line', p1: { e: v.e, n: v.n, z: 0 }, p2: { e: p2.e, n: p2.n, z: 0 }, layer: 'MEASURE-ANGLE', meas: true });
            entities.push({ type: 'pline', pts: arc, closed: false, layer: 'MEASURE-ANGLE', meas: true });
            const am = a1 + d / 2;
            entities.push({ type: 'text', text: formatDegToDMS(deg), e: v.e + rad * 1.9 * Math.cos(am), n: v.n + rad * 1.9 * Math.sin(am), z: 0, angle: 0, anchor: 'mid', layer: 'MEASURE-ANGLE', meas: true });
            try { render(); } catch (_) {}
        }
        return r;
    });
    let geom = null;
    function wrap(name, cap) { const o = toolHandlers.get(name); if (typeof o === 'function') toolHandlers.set(name, function () { geom = null; try { cap.apply(this, arguments); } catch (_) {} return o.apply(this, arguments); }); }
    wrap('areaPts_finish', () => { if (stepPoints.length >= 3) geom = stepPoints.map(p => ({ e: p.e, n: p.n, z: 0 })); });
    wrap('areaBound', pt => { const h = window.SC_areaPick && window.SC_areaPick(pt); if (h && h.ent) { const en = h.ent; if (en.type === 'circle') { const n = 72, c = en.center; geom = []; for (let i = 0; i < n; i++) geom.push({ e: c.e + en.radius * Math.cos(2 * Math.PI * i / n), n: c.n + en.radius * Math.sin(2 * Math.PI * i / n), z: 0 }); } else if (en.pts) geom = en.pts.map(p => ({ e: p.e, n: p.n, z: 0 })); } });
    const ro = window.reportAreaUnits;
    window.reportAreaUnits = function (a, p) {
        const g = geom; geom = null;
        if (g && g.length >= 3) {
            ensureLayer('MEASURE-AREA', '#69f0ae'); saveHistory();
            entities.push({ type: 'pline', pts: g, closed: true, layer: 'MEASURE-AREA', meas: true });
            let ce = 0, cn = 0; g.forEach(q => { ce += q.e; cn += q.n; });
            entities.push({ type: 'text', text: a.toFixed(Pr()) + ' ' + UL() + '\u00b2  P ' + p.toFixed(Pr()) + ' ' + UL(), e: ce / g.length, n: cn / g.length, z: 0, angle: 0, anchor: 'mid', layer: 'MEASURE-AREA', meas: true });
        }
        return ro.apply(this, arguments);
    };
})();
