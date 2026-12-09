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
        if (/^Area & Perimeter/.test(title) && show && !(window.SC_inLang && window.SC_inLang() === 'ar')) { // v3297 (Mando 10:49): in the Arabic UI the area body is already Arabic, so the extra bilingual line would repeat it
            html = String(html) + '<br><span dir="rtl" lang="ar" style="display:block;text-align:right">المساحة: <bdi dir="ltr">' + fmt(show.a * Math.pow(window.SC_unitF ? window.SC_unitF() : 1, 2)) + ' م²</bdi> | المحيط: <bdi dir="ltr">' + fmt(show.p * (window.SC_unitF ? window.SC_unitF() : 1)) + ' م</bdi></span>';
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
        const L = (window.SC_inLang && window.SC_inLang() === 'ar') ? [['المساحة: ' + fmt(show.a) + ' م²', 'rtl'], ['المحيط: ' + fmt(show.p) + ' م', 'rtl']] : [['Area: ' + fmt(show.a) + ' m²', 'ltr'], ['Perimeter: ' + fmt(show.p) + ' m', 'ltr']];
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = Math.max.apply(null, L.map(x => ctx.measureText(x[0]).width)) + 14, h = L.length * 17 + 6;
        ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
        ctx.fillStyle = '#ffffff'; L.forEach((x, i) => { ctx.direction = x[1]; ctx.fillText(x[0], cx, cy - h / 2 + 3 + 8.5 + i * 17); }); ctx.direction = 'ltr';
        ctx.restore();
    }
    const orender = window.render; window.render = function () { const r = orender.apply(this, arguments); try { if (show) draw(); } catch (_) {} return r; };
})();
