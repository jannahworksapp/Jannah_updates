// SurveyCAD Pro - GRIPS (AutoCAD semantics, v86). Select an entity: cold grips (blue). Touch a grip: it turns hot (red).
// Drag it, or tap it and then tap the new place. Snap applies to the grip (and Snap can be toggled). Esc or the Cancel pill cancels.
// One undo step per grip edit. Live numeric readout while editing.
//   point/text: move. line: ends (stretch) + midpoint (move). pline/rect: every vertex (stretch) + segment midpoints (move the segment).
//   circle: centre (move) + 4 quadrants (radius). arc: centre (move) + start/end (angle, radius kept). leader: both ends.
(function () {
    window.SC_gripsV2 = true;
    const canvas = document.getElementById('cadCanvas');
    let hot = null, drag = null, hover = null, readout = '', fp = null; // fp: finger screen pos
    const HIT = 24;
    const f3 = v => (+v).toFixed(typeof PRECISION === 'number' ? PRECISION : 3);
    const arcPt = (c, r, a) => ({ e: c.e + r * Math.cos(a), n: c.n - r * Math.sin(a) });
    function glist(ent) {
        const L = [];
        if (!ent) return L;
        if (ent.type === 'point' || ent.type === 'text') L.push({ e: ent.e, n: ent.n, k: 'c', i: 0 });
        else if (ent.type === 'line' || ent.type === 'leader') {
            L.push({ e: ent.p1.e, n: ent.p1.n, k: 'v', i: 0 }, { e: ent.p2.e, n: ent.p2.n, k: 'v', i: 1 }, { e: (ent.p1.e + ent.p2.e) / 2, n: (ent.p1.n + ent.p2.n) / 2, k: 'm', i: 0 });
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts, n = P.length, closed = ent.closed || ent.type === 'rect';
            P.forEach((p, i) => L.push({ e: p.e, n: p.n, k: 'v', i }));
            for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n]; L.push({ e: (a.e + b.e) / 2, n: (a.n + b.n) / 2, k: 'm', i }); }
        } else if (ent.type === 'circle') {
            const c = ent.center, r = ent.radius;
            L.push({ e: c.e, n: c.n, k: 'c', i: 0 }, { e: c.e + r, n: c.n, k: 'q', i: 0 }, { e: c.e, n: c.n + r, k: 'q', i: 1 }, { e: c.e - r, n: c.n, k: 'q', i: 2 }, { e: c.e, n: c.n - r, k: 'q', i: 3 });
        } else if (ent.type === 'arc') {
            const c = ent.center, s = arcPt(c, ent.radius, ent.startAngle), t = arcPt(c, ent.radius, ent.endAngle);
            L.push({ e: c.e, n: c.n, k: 'c', i: 0 }, { e: s.e, n: s.n, k: 'sa', i: 0 }, { e: t.e, n: t.n, k: 'ea', i: 0 });
        }
        return L;
    }
    function all() {
        const out = [];
        if (selectedIndices.size > 100) return out; // AutoCAD GRIPOBJLIMIT (default 100): no grips above 100 selected objects
        selectedIndices.forEach(idx => { const ent = entities.at(idx); if (ent && ent.type !== 'point' && ent.type !== 'text') glist(ent).forEach(g => out.push({ idx, g })); });
        return out;
    }
    function hit(x, y) {
        let best = null, bd = HIT;
        all().forEach(o => { const s = worldToScreen(o.g.e, o.g.n), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = o; } });
        return best;
    }
    window.SC_hitGripAt = (x, y) => !!hit(x, y);
    const clone = o => JSON.parse(JSON.stringify(o));
    // apply grip g (taken from the ORIGINAL entity 'orig') moved to world (e,n); returns readout text
    function apply(ent, orig, g, e, n) {
        const de = e - g.e, dn = n - g.n, d = Math.hypot(de, dn);
        const mv = (p, q) => { p.e = q.e + de; p.n = q.n + dn; };
        let txt = 'dE ' + f3(de) + '  dN ' + f3(dn) + '  D ' + f3(d);
        if (ent.type === 'point' || ent.type === 'text') { ent.e = orig.e + de; ent.n = orig.n + dn; }
        else if (ent.type === 'line' || ent.type === 'leader') {
            if (g.k === 'v') { const p = g.i === 0 ? ent.p1 : ent.p2, o = g.i === 0 ? ent.p2 : ent.p1; p.e = e; p.n = n; const L = Math.hypot(ent.p2.e - ent.p1.e, ent.p2.n - ent.p1.n); txt = 'Length ' + f3(L) + '  Az ' + (typeof formatAzimuthDMS === 'function' ? formatAzimuthDMS(ent.p2.e - ent.p1.e, ent.p2.n - ent.p1.n) : ''); }
            else { mv(ent.p1, orig.p1); mv(ent.p2, orig.p2); }
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            const n2 = ent.pts.length;
            if (g.k === 'v') { ent.pts[g.i].e = e; ent.pts[g.i].n = n; const a = ent.pts[(g.i + n2 - 1) % n2], b = ent.pts[(g.i + 1) % n2]; txt = 'Seg ' + f3(Math.hypot(e - a.e, n - a.n)) + ' / ' + f3(Math.hypot(e - b.e, n - b.n)); }
            else { mv(ent.pts[g.i], orig.pts[g.i]); mv(ent.pts[(g.i + 1) % n2], orig.pts[(g.i + 1) % n2]); }
        } else if (ent.type === 'circle') {
            if (g.k === 'c') { mv(ent.center, orig.center); }
            else { ent.radius = Math.max(1e-6, Math.hypot(e - ent.center.e, n - ent.center.n)); txt = 'Radius ' + f3(ent.radius) + '  Dia ' + f3(ent.radius * 2); }
        } else if (ent.type === 'arc') {
            if (g.k === 'c') mv(ent.center, orig.center);
            else { const a = Math.atan2(-(n - ent.center.n), e - ent.center.e); if (g.k === 'sa') ent.startAngle = a; else ent.endAngle = a; txt = 'Radius ' + f3(ent.radius) + '  Angle ' + (a * 180 / Math.PI).toFixed(3) + '\u00B0'; }
        }
        return txt;
    }
    function worldAt(x, y, selfG, selfIdx) {
        let w = screenToWorld(x, y);
        const keep = entities;
        try {
            // snap to everything EXCEPT the entity being edited (AutoCAD does the same), so the grip can never snap to itself
            entities = keep.filter((_, i) => i !== selfIdx);
            window.SC_snapAperture = 24;
            const sn = findAutoSnap(x, y, true);
            window.SC_snapAperture = 0; entities = keep;
            if (sn) {
                const ss = worldToScreen(sn.e, sn.n), self = worldToScreen(selfG.e, selfG.n);
                if (Math.hypot(ss.x - self.x, ss.y - self.y) > 2) { w = { e: sn.e, n: sn.n }; readoutSnap = sn.type; return w; }
            }
        } catch (_) { entities = keep; window.SC_snapAperture = 0; }
        entities = keep; readoutSnap = ''; return w;
    }
    let readoutSnap = '';
    function pill() {
        let p = document.getElementById('scGripCancel');
        if (!hot) { if (p) p.remove(); return; }
        if (p) return;
        p = document.createElement('button'); p.id = 'scGripCancel'; p.textContent = '\u2715 Cancel grip / \u0625\u0644\u063A\u0627\u0621';
        p.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:' + (window.SC_panelTop ? window.SC_panelTop + 80 : (window.SC_notesTop || 100) + 6) + 'px;z-index:9001;min-height:34px;padding:0 14px;border-radius:17px;border:1px solid #f85149;background:#0d1117;color:#f85149;font-weight:bold;font-size:13px;';
        p.onclick = cancel; document.body.appendChild(p);
    }
    function cancel() {
        if (drag && drag.moved) { const ent = entities.at(drag.idx); if (ent) Object.keys(ent).forEach(k => delete ent[k]), Object.assign(ent, clone(drag.orig)); }
        hot = null; drag = null; readout = ''; pill(); try { cmdPrompt.innerText = 'GRIP CANCELLED'; render(); } catch (_) {}
    }
    window.SC_cancelGrip = cancel;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && (hot || drag)) cancel(); }, true);

    canvas.addEventListener('touchstart', e => {
        if (activeTool !== 'select' || !selectedIndices.size) return;
        if (e.touches.length !== 1) { if (drag) cancel(); return; }
        const t = e.touches.item(0);
        const h = hit(t.clientX, t.clientY);
        if (h) {
            e.stopImmediatePropagation();
            const ent = entities.at(h.idx);
            drag = { idx: h.idx, g: h.g, orig: clone(ent), moved: false, sx: t.clientX, sy: t.clientY, wasHot: !!hot && hot.idx === h.idx && hot.g.k === h.g.k && hot.g.i === h.g.i };
            hot = { idx: h.idx, g: h.g }; fp = { x: t.clientX, y: t.clientY }; pill();
            window.SC_hideQuickMenu && window.SC_hideQuickMenu();
            try { cmdPrompt.innerText = 'HOT GRIP: drag it, or tap the new position'; } catch (_) {}
            render();
        } else if (hot) { // tap-to-place mode
            e.stopImmediatePropagation();
            drag = { idx: hot.idx, g: hot.g, orig: clone(entities.at(hot.idx)), moved: false, sx: t.clientX, sy: t.clientY, place: true };
            fp = { x: t.clientX, y: t.clientY };
        }
    }, { capture: true, passive: false });
    canvas.addEventListener('touchmove', e => {
        if (!drag) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const t = e.touches.item(0), ent = entities.at(drag.idx); if (!ent) return;
        if (!drag.moved && Math.hypot(t.clientX - drag.sx, t.clientY - drag.sy) < 6) return;
        if (!drag.moved) { saveHistory(); if (window.SC_cow) window.SC_cow(drag.idx); drag.moved = true; } // v3556: copy-on-write, so Undo restores a grip edit
        fp = { x: t.clientX, y: t.clientY };
        const w = worldAt(t.clientX, t.clientY, drag.g, drag.idx);
        readout = apply(ent, drag.orig, drag.g, w.e, w.n) + (readoutSnap ? '  [' + readoutSnap + ']' : '');
        try { cmdPrompt.innerText = (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'مقبض: ' : 'GRIP: ') + readout; } catch (_) {}
        render();
    }, { capture: true, passive: false });
    canvas.addEventListener('touchend', e => {
        if (!drag) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const ent = entities.at(drag.idx), d = drag; drag = null;
        if (!ent) { hot = null; pill(); return; }
        if (d.moved) { hot = null; pill(); try { cmdPrompt.innerText = 'GRIP EDIT DONE: ' + readout + '  (Undo restores)'; } catch (_) {} readout = ''; }
        else if (d.place) {
            const ct = e.changedTouches.item(0), w = worldAt(ct.clientX, ct.clientY, d.g, d.idx);
            saveHistory(); if (window.SC_cow) window.SC_cow(d.idx); readout = apply(ent, d.orig, d.g, w.e, w.n); // v3556: copy-on-write
            hot = null; pill(); try { cmdPrompt.innerText = (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تم تحريك المقبض: ' + readout + ' (التراجع يستعيد)' : 'GRIP PLACED: ' + readout + '  (Undo restores)'); } catch (_) {} readout = '';
        } else if (d.wasHot) { hot = null; pill(); try { cmdPrompt.innerText = 'GRIP CANCELLED'; } catch (_) {} }
        window.SC_skipTap = true;
        render();
    }, { capture: true, passive: false });
    canvas.addEventListener('mousemove', e => { if (activeTool !== 'select' || !selectedIndices.size) { if (hover) { hover = null; render(); } return; } const h = hit(e.clientX, e.clientY), k = h ? h.idx + ':' + h.g.k + h.g.i : null; if (k !== (hover && hover.k)) { hover = h ? { k, idx: h.idx, g: h.g } : null; render(); } });

    const base = render;
    render = function () {
        base();
        try {
            if (!selectedIndices.size || selectedIndices.size > 100) return;
            ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = '#0a0e14';
            all().forEach(o => {
                const g = o.g, isHot = hot && hot.idx === o.idx && hot.g.k === g.k && hot.g.i === g.i, isHov = hover && hover.k === o.idx + ':' + g.k + g.i;
                const ent = entities.at(o.idx); const pe = (isHot && drag && drag.moved) ? glist(ent).find(x => x.k === g.k && x.i === g.i) || g : g;
                const s = worldToScreen(pe.e, pe.n), sz = 6;
                ctx.fillStyle = isHot ? '#f85149' : isHov ? '#3fb950' : '#1f6feb';
                if (g.k === 'm') { ctx.beginPath(); ctx.moveTo(s.x, s.y - sz); ctx.lineTo(s.x + sz, s.y); ctx.lineTo(s.x, s.y + sz); ctx.lineTo(s.x - sz, s.y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
                else { ctx.fillRect(s.x - sz + 1, s.y - sz + 1, 2 * sz - 2, 2 * sz - 2); ctx.strokeRect(s.x - sz + 1, s.y - sz + 1, 2 * sz - 2, 2 * sz - 2); }
            });
            if (drag && drag.moved && readout && fp) {
                ctx.font = 'bold 13px ' + (window.SC_fontFamily || 'Arial'); ctx.direction = 'ltr'; ctx.textAlign = 'left';
                const w = ctx.measureText(readout).width + 12, x = Math.min(Math.max(4, fp.x - w / 2), width - w - 4), y = Math.max(8, fp.y - 70);
                ctx.fillStyle = 'rgba(13,17,23,.9)'; ctx.fillRect(x, y, w, 22); ctx.strokeStyle = '#f85149'; ctx.strokeRect(x, y, w, 22);
                ctx.fillStyle = '#e6edf3'; ctx.fillText(readout, x + 6, y + 16);
            }
            ctx.restore();
        } catch (_) {}
    };
})();
