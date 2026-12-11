// SurveyCAD Pro v158 - selection details strip (top, under the toolbar): real data of the selected item(s) only.
(function () {
    const f3 = v => (typeof v === 'number' && isFinite(v)) ? v.toFixed(3) : '-';
    const d = (a, b) => Math.hypot(b.e - a.e, b.n - a.n);
    const plen = (pts, closed) => { let s = 0; for (let i = 1; i < pts.length; i++) s += d(pts[i - 1], pts[i]); if (closed && pts.length > 2) s += d(pts[pts.length - 1], pts[0]); return s; };
    const area = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a.e * b.n - b.e * a.n; } return Math.abs(s) / 2; };
    const az = (a, b) => { let t = Math.atan2(b.e - a.e, b.n - a.n) * 180 / Math.PI; if (t < 0) t += 360; return t; };
    const colorOf = e => { try { if (e.color) return e.color; const L = layers.get(e.layer); return L && L.color || ''; } catch (_) { return ''; } };
    function one(e) {
        const L = ['Layer ' + (e.layer || '0')], c = colorOf(e); if (c) L.push(String(c));
        switch (e.type) {
            case 'point': return ['Point ' + (e.id || ''), 'E ' + f3(e.e) + '  N ' + f3(e.n) + '  Z ' + f3(e.z)].concat(e.code ? ['Code ' + e.code] : [], L);
            case 'line': return ['Line', 'Length ' + f3(d(e.p1, e.p2)) + ' m', 'Azimuth ' + az(e.p1, e.p2).toFixed(4) + '\u00b0', 'Start ' + f3(e.p1.e) + ', ' + f3(e.p1.n), 'End ' + f3(e.p2.e) + ', ' + f3(e.p2.n)].concat(L);
            case 'pline': { const p = e.pts || []; const a = [e.closed ? 'Closed polyline' : 'Polyline', p.length + (p.length === 1 ? ' vertex' : ' vertices') + '', 'Length ' + f3(plen(p, e.closed)) + ' m']; if (e.closed) a.push('Area ' + f3(area(p)) + ' m\u00b2'); return a.concat(L); }
            case 'rect': return ['Rectangle'].concat(L);
            case 'circle': return ['Circle', 'Radius ' + f3(e.radius) + ' m', 'Center ' + f3(e.center.e) + ', ' + f3(e.center.n), 'Area ' + f3(Math.PI * e.radius * e.radius) + ' m\u00b2'].concat(L);
            case 'arc': return ['Arc', 'Radius ' + f3(e.radius) + ' m', 'Center ' + f3(e.center.e) + ', ' + f3(e.center.n)].concat(L);
            case 'text': return ['Text "' + String(e.text).slice(0, 40) + '"', 'E ' + f3(e.e) + '  N ' + f3(e.n), 'Height ' + f3(e.h) + ' m'].concat(L);
            default: return [e.type].concat(L);
        }
    }
    function info() {
        if (typeof selectedIndices === 'undefined' || !selectedIndices || !selectedIndices.size) return null;
        const idx = [...selectedIndices].filter(i => entities[i]); if (!idx.length) return null;
        if (idx.length === 1) return one(entities[idx[0]]);
        const c = {}; let len = 0, ar = 0; idx.forEach(i => { const e = entities[i]; c[e.type] = (c[e.type] || 0) + 1; if (e.type === 'line') len += d(e.p1, e.p2); else if (e.type === 'circle') len += 2 * Math.PI * e.radius; else if (e.type === 'arc') { const TP = 2 * Math.PI, sw = e.ccw === false ? (e.endAngle - e.startAngle) : (e.startAngle - e.endAngle); len += e.radius * (((sw % TP) + TP) % TP); } else if (e.type === 'pline') { len += plen(e.pts || [], e.closed); if (e.closed) ar += area(e.pts || []); } });
        const a = [idx.length + ' selected', Object.keys(c).map(k => c[k] + ' ' + k).join(', ')]; if (len) a.push('Total length ' + f3(len) + ' m (lines, polylines, arcs, circles)'); if (ar) a.push('Total area ' + f3(ar) + ' m\u00b2'); return a;
    }
    let el = null, last = '';
    function free(t, l, r, h) { return ![...document.querySelectorAll('button,#scCmdBar,#scPrompt')].some(x => { if (!x.getClientRects().length || el.contains(x)) return false; const q = x.getBoundingClientRect(); return q.width > 0 && q.height > 0 && !(q.right <= l || q.left >= r || q.bottom <= t || q.top >= t + h); }); }
    function top() { if (innerWidth > innerHeight) { const l = 6, r = innerWidth - (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))), h = el.offsetHeight || 24; for (let t = 2; t < innerHeight - h; t += 3) if (free(t, l, r, h)) return t; return 2; } const zs = [...document.querySelectorAll('button')].filter(b => b.getClientRects().length && /^(Zoom All|Undo|Redo|Redraw|Snap|GPS:)/.test((b.innerText || '').trim())); if (zs.length) return Math.round(Math.max.apply(null, zs.map(b => b.getBoundingClientRect().bottom)) + 3); return document.documentElement.classList.contains('sc-qt-off') ? 84 : 134; }
    setInterval(() => {
        try {
            if (!el) { el = document.createElement('div'); el.id = 'scSelInfo'; el.style.cssText = 'position:fixed;left:6px;z-index:58;display:none;box-sizing:border-box;padding:3px 7px;background:rgba(22,27,34,.94);border:1px solid #30363d;border-radius:8px;color:#e6edf3;font:11px/1.35 system-ui,sans-serif;pointer-events:none;overflow:hidden;max-height:50px'; document.body.appendChild(el); }
            const home = window.SC_homeVisible && SC_homeVisible(); const a = home ? null : info();
            if (!a) { if (el.style.display !== 'none') el.style.display = 'none'; last = ''; return; }
            const t = a.join('  \u00b7  ');
            /* v3280 (dev 03:35): the coordinate pair is one LTR unit inside the Arabic line, so "-6.000" keeps its minus on the
               left. Isolation is CSS on a span; the text itself carries no control characters. */
            const _esc = q => q.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const _html = _esc(t).replace(/(-?\d+(?:\.\d+)?),\s(-?\d+(?:\.\d+)?)/g, '<span dir="ltr" style="unicode-bidi:isolate;display:inline-block">$1, $2</span>');
            if (el.textContent !== t) { el.innerHTML = _html; el.style.display = 'block'; el.style.right = (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))) + 'px'; }
            const tp = top(), key = t + '|' + tp + '|' + innerWidth;
            if (key === last) return; last = key;
            el.innerHTML = _html; el.style.display = 'block'; el.style.right = (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))) + 'px'; el.style.top = tp + 'px'; el.style.right = (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))) + 'px'; el.style.display = 'block';
        } catch (e) { }
    }, 250);
})();
