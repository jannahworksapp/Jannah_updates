// v126: AutoCAD current layer: when a drawing with layer '0' is loaded, new objects go on '0' (drawing's own layer/colour); otherwise the app defaults.
// v283 (Main 01:49): a new item goes on the CURRENT layer, like AutoCAD. Before, the layer was chosen by item type
// (line -> LINES, circle -> DESIGN) and the Layers window's "CURRENT LAYER ... New items go on it" was never applied.
// v283 (Main 01:53): like AutoCAD - layer "0" is the default current layer and every new item goes on the current
// layer. The per-type assignment (line -> LINES, circle -> DESIGN) is gone.
window.SC_dl = function (d) {
    try {
        if (!layers.has('0')) layers.set('0', { color: '#8b949e', visible: true, locked: false });
        if (window.SC_curLayer && layers.has(window.SC_curLayer)) return window.SC_curLayer;
        return '0';
    } catch (_) { return d; }
};
// v123: new text follows the loaded drawing (AutoCAD: same text height, current layer). Height = the drawing's most common text height; layer '0' (AutoCAD default CLAYER) when the drawing has imported text.
window.SC_drawingTextStyle = function () {
    const c = {}, o = {}; let n = 0;
    entities.forEach(e => { if (e.type === 'text' && e.h > 0) { const k = (+e.h).toPrecision(4); c[k] = (c[k] || 0) + 1; o[k] = +e.h; n++; } });
    if (!n) return null;
    const k = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return { h: o[k], layer: layers.has('0') ? '0' : 'DESIGN' };
};
function initDrawAndEditMenus() {
    const gridDraw = document.getElementById('gridDraw');
    if (gridDraw) {
        gridDraw.innerHTML = '';
        const drawTools = new Array(
            { label: 'Point (Pick / E,N,Z)', fn: openUnifiedPointChoice },
            { label: 'Line (2-Pts / Snap)', fn: () => activateTool('line', 'LINE [1/2]: Pick START point or Snap') },
            { label: 'Polyline', fn: () => activateTool('pline', 'POLYLINE: Pick points then tap FINISH') },
            { label: 'Rectangle (2-Pts)', fn: () => activateTool('rect', 'RECT [1/2]: Pick 1st corner') },
            { label: 'Rotated Rect (3-Pts)', fn: () => activateTool('rotRect', 'ROT-RECT [1/3]: Pick Base Start') },
            { label: 'Circle (Center+R)', fn: () => activateTool('circle', 'CIRCLE [1/2]: Pick CENTER point') },
            { label: 'Circle (2-Pts Dia)', fn: () => activateTool('circle2p', 'CIRCLE-DIA [1/2]: Pick 1st Diameter Pt') },
            { label: 'Arc (3-Pts)', fn: () => activateTool('arc3p', 'ARC [1/3]: Pick Start Point') },
            { label: 'Offset (Parallel)', fn: () => activateTool('offset', 'OFFSET: Tap near a Line to offset') },
            { label: 'سهم توضيح (Leader)', fn: () => activateTool('leader', 'LEADER [1/2]: Pick Arrow Tip Point') },
            { label: 'نص (Text)', fn: () => activateTool('drawTextAr', 'TEXT: Pick position on screen') }
        );
        drawTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = t.fn;
            gridDraw.appendChild(btn);
        });
    }

    const gridEdit = document.getElementById('gridEdit');
    if (gridEdit) {
        gridEdit.innerHTML = '';
        const editTools = new Array(
            { label: 'Pan / Move View', fn: setPanMode },
            { label: 'Move Item', fn: () => activateTool('moveItem', 'MOVE [1/3]: Tap near item to move') },
            { label: 'Modify Point (E,N,Z)', fn: () => activateTool('modPoint', 'MODIFY: Tap near a Point to edit') },
            { label: 'Trim Line', fn: () => activateTool('trimLine', 'TRIM: Tap line segment part to trim') },
            { label: 'Extend Line', fn: () => activateTool('extendLine', 'EXTEND: Tap near line end to extend') },
            { label: 'Toggle Labels', fn: () => { closeDropdowns(); showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); } },
            { label: 'Undo', fn: () => { closeDropdowns(); undo(); } },
            { label: 'Delete Item / ID Tag', fn: () => activateTool('delete', 'DELETE: Tap near item or ID tag') },
            { label: 'Redo', fn: () => { closeDropdowns(); redo(); } }
        );
        editTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = t.fn;
            gridEdit.appendChild(btn);
        });
    }
}

function openUnifiedPointChoice() {
    closeDropdowns();
    const html =
        `<div class="m-row" style="flex-direction:column; gap:10px;">` +
        `<button class="m-btn ok" onclick="closeModal(); activateTool('drawPoint', 'POINT: Touch & drag crosshair (Auto-Snap ON)');">Pick on Screen (Auto-Snap)</button>` +
        `<button class="m-btn blue" onclick="openManualPointModal();">Enter Coordinates (E, N, Z)</button>` +
        `<button class="m-btn red" onclick="closeModal();">Cancel</button>` +
        `</div>`;
    showModal('Draw Point - Select Method', html);
}

function openManualPointModal() {
    closeDropdowns();
    const nextNum = entities.filter(x => x.type === 'point').length + 1;
    // v266 (Main 08:15): in the Arabic UI every field hint is Arabic; the pack left Point ID, Elevation (Z)
    // and Code (Optional) in English inside an otherwise Arabic dialog.
    const _ar = !!(window.SC_lang && SC_lang() === 'ar');
    const PH = _ar ? { id: 'رقم النقطة', e: 'الإحداثي الشرقي (E)', n: 'الإحداثي الشمالي (N)', z: 'المنسوب (Z)', c: 'الكود (اختياري)' }
                   : { id: 'Point ID', e: 'Easting (E)', n: 'Northing (N)', z: 'Elevation (Z)', c: 'Code (Optional)' };
    const html =
        `<input type="text" id="mPtId" value="P${nextNum}" placeholder="${PH.id}">` +
        `<input type="text" inputmode="decimal" id="mPtE" placeholder="${PH.e}">` +
        `<input type="text" inputmode="decimal" id="mPtN" placeholder="${PH.n}">` +
        `<input type="text" inputmode="decimal" id="mPtZ" value="0.000" placeholder="${PH.z}">` +
        `<input type="text" id="mPtCode" placeholder="${PH.c}">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="submitManualPoint()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('Plot Point (Coordinates)', html);
}

// v266 (Main 07:52): a bad coordinate field now says which field is wrong and why, on the bar and as a toast,
// in the Arabic UI in Arabic. Before, an empty or non-numeric field was silently ignored: the browser's number input
// returned '' for letters, the only message was an alert() the WebView drops, and the modal just sat there.
const PT_FIELDS = {
    e: { en: 'Easting (E)', ar: 'الشرقي (E)' },
    n: { en: 'Northing (N)', ar: 'الشمالي (N)' },
    z: { en: 'Elevation (Z)', ar: 'المنسوب (Z)' }
};
function ptNum(raw) {
    let s = String(raw == null ? '' : raw).trim();
    if (!s) return { err: 'empty' };
    s = s.replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0));
    if (/^[-+.,]$/.test(s)) return { err: 'sign' };
    if (s.indexOf(',') >= 0) { if (!/^-?\d+,\d+$/.test(s)) return { err: 'comma' }; s = s.replace(',', '.'); }
    if (!/^[-+]?\d*\.?\d+([eE][-+]?\d+)?$/.test(s)) return { err: 'letters' };
    const v = parseFloat(s);
    if (!isFinite(v)) return { err: 'letters' };
    if (Math.abs(v) > 1e8) return { err: 'big' };
    return { val: v };
}
function ptSay(en, ar) {
    const arUI = (window.SC_lang && SC_lang() === 'ar');
    try { cmdPrompt.innerText = arUI ? ar : en; } catch (_) { }
    try { if (window.SC_toast) window.SC_toast(arUI ? ar : en, 7000); } catch (_) { }
}
function ptBad(field, err, raw) {
    const F = PT_FIELDS[field], v = String(raw == null ? '' : raw).trim();
    const en = { empty: F.en + ' is empty. Enter a number.', sign: F.en + ' is only a sign. Enter a number.', comma: F.en + ' has a comma in the wrong place: ' + v + '. Use 1234,56 or 1234.56.', letters: F.en + ' is not a number: ' + v + '. Enter digits only.', big: F.en + ' is too large to be a coordinate: ' + v + '.' }[err];
    const ar = { empty: F.ar + ' فاضي. اكتب رقم.', sign: F.ar + ' إشارة لوحدها. اكتب رقم.', comma: F.ar + ' فيه فاصلة في مكان غلط: ' + v + '. اكتب 1234,56 أو 1234.56.', letters: F.ar + ' ليس رقمًا: ' + v + '. اكتب أرقام بس.', big: F.ar + ' أكبر من إنه يكون إحداثي: ' + v + '.' }[err];
    ptSay('PLOT POINT: ' + en, 'رسم نقطة: ' + ar);
    try { const el = document.getElementById('mPt' + field.toUpperCase()); if (el) { el.style.borderColor = '#f85149'; el.focus(); } } catch (_) { }
}
function submitManualPoint() {
    const id = document.getElementById('mPtId').value.trim() || ('P' + (entities.length + 1));
    const rawE = document.getElementById('mPtE').value;
    const rawN = document.getElementById('mPtN').value;
    const rawZ = document.getElementById('mPtZ').value;
    const code = document.getElementById('mPtCode').value.trim();
    const pe = ptNum(rawE); if (pe.err) return ptBad('e', pe.err, rawE);
    const pn = ptNum(rawN); if (pn.err) return ptBad('n', pn.err, rawN);
    const pz = String(rawZ || '').trim() === '' ? { val: 0 } : ptNum(rawZ); if (pz.err) return ptBad('z', pz.err, rawZ);
    const e = pe.val, n = pn.val, z = pz.val;
    const dup = entities.find(x => x.type === 'point' && String(x.id) === String(id));
    if (dup) {
        const en = 'POINT ' + id + ' ALREADY EXISTS at E ' + Number(dup.e).toFixed(3) + ' N ' + Number(dup.n).toFixed(3) + '. Nothing plotted - change the ID to plot this point.';
        const ar = 'النقطة ' + id + ' موجودة بالفعل عند E ' + Number(dup.e).toFixed(3) + ' N ' + Number(dup.n).toFixed(3) + '. لم يُرسم شيء - غيّر الرقم لرسم النقطة.';
        ptSay(en, ar);
        try { const el = document.getElementById('mPtId'); if (el) { el.style.borderColor = '#f85149'; el.focus(); } } catch (_) { }
        return;
    }

    saveHistory();
    entities.push({ type: 'point', id: id, e: e, n: n, z: z, code: code, layer: SC_dl('POINTS') });
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = `POINT ${id} PLOTTED`;
}
// =========================================================================
// [END DRAW PART 1]
// =========================================================================
toolHandlers.set('drawPoint', pt => {
    saveHistory();
    const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
    entities.push({ type: 'point', id: id, e: pt.e, n: pt.n, z: pt.z || 0, code: '', layer: SC_dl('POINTS') });
    cmdPrompt.innerText = `POINT ${id} ADDED`;
});

toolHandlers.set('line', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'LINE [2/2]: Pick END point or Snap';
    } else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'LINE [2/2]: same point ignored, pick a different END point'; return; }
        saveHistory();
        entities.push({ type: 'line', p1: stepPoints.at(0), p2: stepPoints.at(1), layer: SC_dl('LINES') });
        stepPoints = new Array();
        cmdPrompt.innerText = 'LINE CREATED. Choose LINE again for the next line';
    }
});

toolHandlers.set('pline', pt => {
    const q = { e: pt.e, n: pt.n, z: pt.z || 0 };
    const prev = stepPoints.length ? stepPoints[stepPoints.length - 1] : null;
    if (prev && SC_tol.below(Math.hypot(prev.e - q.e, prev.n - q.n), SC_tol.M.VERTEX)) { cmdPrompt.innerText = `POLYLINE: ${stepPoints.length} pts - same point ignored`; return; }
    const f = stepPoints.length ? stepPoints[0] : null;
    // picking the first point again (snapped) = Close: a CLOSED polyline, no duplicate end vertex
    if (f && stepPoints.length >= 3 && SC_tol.below(Math.hypot(f.e - q.e, f.n - q.n), SC_tol.M.VERTEX)) {
        saveHistory();
        entities.push({ type: 'pline', pts: Array.from(stepPoints), closed: true, layer: SC_dl('LINES') });
        stepPoints = new Array();
        btnFinish.style.display = 'none';
        cmdPrompt.innerText = 'POLYLINE CLOSED';
        return;
    }
    stepPoints.push(q);
    cmdPrompt.innerText = `POLYLINE: ${stepPoints.length} pts (Tap FINISH, or pick the first point to Close)`;
    btnFinish.style.display = (stepPoints.length >= 2) ? 'inline-block' : 'none';
});

toolHandlers.set('pline_finish', () => {
    if (stepPoints.length >= 2) {
        saveHistory();
        entities.push({ type: 'pline', pts: Array.from(stepPoints), closed: false, layer: SC_dl('LINES') });
        cmdPrompt.innerText = 'POLYLINE SAVED';
    }
});

toolHandlers.set('rect', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'RECT [2/2]: Pick OPPOSITE corner';
    } else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'RECT [2/2]: same point ignored, pick a different OPPOSITE corner'; return; }
        saveHistory();
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const rPts = new Array(
            { e: a.e, n: a.n, z: a.z },
            { e: b.e, n: a.n, z: a.z },
            { e: b.e, n: b.n, z: b.z },
            { e: a.e, n: b.n, z: a.z }
        );
        entities.push({ type: 'rect', pts: rPts, closed: true, layer: SC_dl('DESIGN') });
        stepPoints = new Array();
        cmdPrompt.innerText = 'RECTANGLE CREATED';
    }
});

toolHandlers.set('rotRect', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'ROT-RECT [2/3]: Pick Base End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'ROT-RECT [3/3]: Pick Width Point';
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1), p3 = stepPoints.at(2);
        const dx = p2.e - p1.e, dy = p2.n - p1.n;
        const len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.VERTEX)) {
            const ux = -dy / len, uy = dx / len;
            const w = (p3.e - p2.e) * ux + (p3.n - p2.n) * uy;
            const c3 = { e: p2.e + ux * w, n: p2.n + uy * w, z: p2.z };
            const c4 = { e: p1.e + ux * w, n: p1.n + uy * w, z: p1.z };
            saveHistory();
            entities.push({ type: 'rect', pts: new Array(p1, p2, c3, c4), closed: true, layer: SC_dl('DESIGN') });
            cmdPrompt.innerText = 'ROTATED RECTANGLE CREATED';
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('circle', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'CIRCLE [2/2]: Pick RADIUS point';
    else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'CIRCLE [2/2]: same point ignored (radius 0), pick a different RADIUS point'; return; }
        saveHistory();
        const c = stepPoints.at(0), rPt = stepPoints.at(1);
        const rad = Math.hypot(rPt.e - c.e, rPt.n - c.n);
        entities.push({ type: 'circle', center: c, radius: rad, layer: SC_dl('DESIGN') });
        stepPoints = new Array();
        cmdPrompt.innerText = `CIRCLE R=${rad.toFixed(PRECISION)}m CREATED`;
    }
});

toolHandlers.set('circle2p', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'CIRCLE-DIA [2/2]: Pick 2nd Diameter Pt';
    else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = 'CIRCLE-DIA [2/2]: same point ignored, pick a different 2nd point'; return; }
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const center = { e: (a.e + b.e) / 2, n: (a.n + b.n) / 2, z: (a.z + b.z) / 2 };
        const rad = Math.hypot(b.e - a.e, b.n - a.n) / 2;
        saveHistory();
        entities.push({ type: 'circle', center: center, radius: rad, layer: SC_dl('DESIGN') });
        stepPoints = new Array();
        cmdPrompt.innerText = `CIRCLE D=${(rad * 2).toFixed(PRECISION)}m CREATED`;
    }
});

function solveCircleFrom3Pts(p1, p2, p3) {
    const d = 2 * (p1.e * (p2.n - p3.n) + p2.e * (p3.n - p1.n) + p3.e * (p1.n - p2.n));
    if (SC_tol.below(Math.abs(d), SC_tol.M.DET)) return null;
    const ux = ((p1.e * p1.e + p1.n * p1.n) * (p2.n - p3.n) + (p2.e * p2.e + p2.n * p2.n) * (p3.n - p1.n) + (p3.e * p3.e + p3.n * p3.n) * (p1.n - p2.n)) / d;
    const uy = ((p1.e * p1.e + p1.n * p1.n) * (p3.e - p2.e) + (p2.e * p2.e + p2.n * p2.n) * (p1.e - p3.e) + (p3.e * p3.e + p3.n * p3.n) * (p2.e - p1.e)) / d;
    const r = Math.hypot(p1.e - ux, p1.n - uy);
    const a1 = Math.atan2(-(p1.n - uy), p1.e - ux);
    const a3 = Math.atan2(-(p3.n - uy), p3.e - ux);
    const cross = (p2.e - p1.e) * (p3.n - p1.n) - (p2.n - p1.n) * (p3.e - p1.e);
    return { type: 'arc', center: { e: ux, n: uy, z: 0 }, radius: r, startAngle: a1, endAngle: a3, ccw: cross > 0 };
}

toolHandlers.set('arc3p', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'ARC [2/3]: Pick Mid Point on Arc';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'ARC [3/3]: Pick End Point';
    else if (stepPoints.length === 3) {
        const arc = solveCircleFrom3Pts(stepPoints.at(0), stepPoints.at(1), stepPoints.at(2));
        if (arc) {
            saveHistory();
            arc.layer = SC_dl('DESIGN');
            entities.push(arc);
            cmdPrompt.innerText = '3-PT ARC CREATED';
        } else {
            cmdPrompt.innerText = 'Invalid Arc (Collinear points)';
        }
        stepPoints = new Array();
    }
});

window.SC_offsetCalc = function (ent, d, side) {
    // d > 0 distance; side: a point {e,n} on the wanted side. Returns a new entity or null.
    const L = ent.layer;
    if (ent.type === 'circle' || ent.type === 'arc') {
        const out = Math.hypot(side.e - ent.center.e, side.n - ent.center.n) > ent.radius;
        const r = out ? ent.radius + d : ent.radius - d; if (!(r > 0)) return null;
        const o = JSON.parse(JSON.stringify(ent)); o.radius = r; o.layer = L; return o;
    }
    let pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts; if (!pts || pts.length < 2) return null;
    const closed = ent.type === 'rect' || (ent.type === 'pline' && ent.closed && pts.length > 2);
    const n = pts.length, ne = closed ? n : n - 1, E = [];
    for (let i = 0; i < ne; i++) { const a = pts[i], b = pts[(i + 1) % n]; const l = Math.hypot(b.e - a.e, b.n - a.n); if (SC_tol.below(l, SC_tol.M.TINY)) continue; E.push({ a, b, ux: (b.e - a.e) / l, uy: (b.n - a.n) / l, za: a.z || 0, zb: b.z || 0 }); }
    if (!E.length) return null;
    // side sign from the nearest edge: +1 = left of direction
    let best = null, bd = 1e99; E.forEach(e => { const dd = distToSeg(side, e.a, e.b); if (dd < bd) { bd = dd; best = e; } });
    let sg = ((side.e - best.a.e) * (-best.uy) + (side.n - best.a.n) * best.ux) >= 0 ? 1 : -1;
    if (closed) { // pick side relative to inside/outside by the pick point, keeping one consistent normal side for all edges
        let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a.e * b.n - b.e * a.n; }
        const ccw = area > 0; let inside = false; for (let i = 0, k = n - 1; i < n; k = i++) { const a = pts[i], b = pts[k]; if (((a.n > side.n) !== (b.n > side.n)) && (side.e < (b.e - a.e) * (side.n - a.n) / (b.n - a.n) + a.e)) inside = !inside; }
        sg = (inside === ccw) ? 1 : -1;
    }
    const sh = E.map(e => ({ a: { e: e.a.e - e.uy * d * sg, n: e.a.n + e.ux * d * sg }, ux: e.ux, uy: e.uy }));
    const X = (p, q) => { const den = p.ux * q.uy - p.uy * q.ux; if (SC_tol.below(Math.abs(den), SC_tol.M.TINY)) return null; const t = ((q.a.e - p.a.e) * q.uy - (q.a.n - p.a.n) * q.ux) / den; return { e: p.a.e + p.ux * t, n: p.a.n + p.uy * t }; };
    const z0 = (pts[0].z || 0), out = [];
    if (closed) { for (let i = 0; i < sh.length; i++) { const q = sh[(i + sh.length - 1) % sh.length], c = sh[i]; const x = X(q, c) || c.a; out.push({ e: x.e, n: x.n, z: E[i].za }); } }
    else { out.push({ e: sh[0].a.e, n: sh[0].a.n, z: E[0].za }); for (let i = 1; i < sh.length; i++) { const x = X(sh[i - 1], sh[i]) || sh[i].a; out.push({ e: x.e, n: x.n, z: E[i].za }); } const l = E[E.length - 1]; const q = sh[sh.length - 1]; out.push({ e: l.b.e - l.uy * d * sg, n: l.b.n + l.ux * d * sg, z: l.zb }); }
    // v274 (Main 15:04): refuse a result that is not an offset of the shape (reversed or collapsed segment, or self-crossing), like the circle branch does; each vertex keeps its own z (above)
    { const TOL = 1e-9, m = out.length, cnt = closed ? m : m - 1;
      for (let i = 0; i < cnt && i < E.length; i++) { const a = out[i], b = out[(i + 1) % m]; const dd = (b.e - a.e) * E[i].ux + (b.n - a.n) * E[i].uy; if (!(dd > TOL)) return null; }
      if (m <= 2000) { const segs = []; for (let i = 0; i < cnt; i++) segs.push([out[i], out[(i + 1) % m]]);
        const cr = (o, a, b) => (a.e - o.e) * (b.n - o.n) - (a.n - o.n) * (b.e - o.e);
        for (let i = 0; i < segs.length; i++) for (let j = i + 2; j < segs.length; j++) { if (closed && i === 0 && j === segs.length - 1) continue; const [p, q] = segs[i], [r, t] = segs[j];
            const d1 = cr(p, q, r), d2 = cr(p, q, t), d3 = cr(r, t, p), d4 = cr(r, t, q); if (((SC_tol.above(d1, SC_tol.M.TINY) && SC_tol.below(d2, -SC_tol.M.TINY)) || (SC_tol.below(d1, -SC_tol.M.TINY) && SC_tol.above(d2, SC_tol.M.TINY))) && ((SC_tol.above(d3, SC_tol.M.TINY) && SC_tol.below(d4, -SC_tol.M.TINY)) || (SC_tol.below(d3, -SC_tol.M.TINY) && SC_tol.above(d4, SC_tol.M.TINY)))) return null; } } }
    if (ent.type === 'line') return { type: 'line', p1: out[0], p2: out[out.length - 1], layer: L };
    const o = JSON.parse(JSON.stringify(ent)); o.pts = out; o.layer = L; return o;
};
let offPend = null; window.SC_offReset = () => { offPend = null; };
toolHandlers.set('offset', async pt => {
    if (offPend) { // second tap = side
        const P = offPend; offPend = null;
        const o = SC_offsetCalc(P.ent, P.d, pt);
        if (!o) { cmdPrompt.innerText = 'OFFSET: distance too large for this shape'; return; }
        saveHistory(); entities.push(o);
        cmdPrompt.innerText = `OFFSET ${P.d.toFixed(PRECISION)}m CREATED`; return;
    }
    /* v3561: the pick under the tap used to build every segment of the drawing as a fresh object first (303,818 of them
       on a 12.7 MB board, 138 ms a tap) and then test them. It walks the same entities in the same order and skips a
       segment whose own bounding box is already further from the tap than the best hit so far, so the picked entity is
       unchanged and the tap costs 3 ms. */
    let bestEnt = null, minD = 25 / scale;
    const _offChk = (p1, p2, ent) => {
        if (p1.e < pt.e - minD && p2.e < pt.e - minD) return;
        if (p1.e > pt.e + minD && p2.e > pt.e + minD) return;
        if (p1.n < pt.n - minD && p2.n < pt.n - minD) return;
        if (p1.n > pt.n + minD && p2.n > pt.n + minD) return;
        const d = distToSeg(pt, p1, p2); if (d < minD) { minD = d; bestEnt = ent; }
    };
    for (let _i = 0; _i < entities.length; _i++) {
        const ent = entities[_i];
        const lay = layers.get(ent.layer); if (lay && !lay.visible) continue;
        if (ent.type === 'line' || ent.type === 'leader') { _offChk(ent.p1, ent.p2, ent); }
        else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts;
            for (let k = 0; k < P.length - 1; k++) _offChk(P[k], P[k + 1], ent);
            if (ent.closed && P.length > 2) _offChk(P[P.length - 1], P[0], ent);
        }
    }
    entities.forEach(en => {
        if (en.type !== 'circle' && en.type !== 'arc') return;
        const lay = layers.get(en.layer); if (lay && !lay.visible) return;
        const d = Math.abs(Math.hypot(pt.e - en.center.e, pt.n - en.center.n) - en.radius); if (d < minD) { minD = d; bestEnt = en; }
    });
    if (!bestEnt) { cmdPrompt.innerText = 'OFFSET: Tap closer to an object'; return; }
    const raw = await SC_askNum('Offset Distance in meters (side = your next tap):', '2.000');
    if (activeTool !== 'offset') return;
    if (raw === null || raw === undefined || String(raw).trim() === '') return;
    const val = Math.abs(parseFloat(raw));
    // v266 (Main 08:17): a zero distance said "Tap closer to an object", which points at the wrong problem
    if (!(val > 0)) { cmdPrompt.innerText = 'OFFSET: distance must be greater than zero'; return; }
    offPend = { ent: bestEnt, d: val };
    cmdPrompt.innerText = 'OFFSET: tap the SIDE to offset to';
});

toolHandlers.set('leader', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'LEADER [2/2]: Pick Text Location';
    else if (stepPoints.length === 2) {
        const txt = await SC_ask('Enter Leader Note:', (window.SC_lang && window.SC_lang() === 'ar') ? 'وسم / ملاحظة' : 'BM / Note');
        if (txt && txt.trim()) {
            saveHistory();
            entities.push({ type: 'leader', p1: stepPoints.at(0), p2: stepPoints.at(1), text: txt.trim(), layer: SC_dl('DESIGN') });
            cmdPrompt.innerText = 'LEADER ADDED';
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('drawText', async pt => {
    const txt = await SC_ask('Enter Text / Axis Label:', 'Axis A');
    if (txt && txt.trim()) {
        saveHistory();
        entities.push({ type: 'text', e: pt.e, n: pt.n, z: pt.z || 0, text: txt.trim(), layer: 'DESIGN' }); { const st = window.SC_drawingTextStyle(); if (st) { const t = entities[entities.length - 1]; t.h = st.h; t.layer = st.layer; } }
        cmdPrompt.innerText = 'TEXT ADDED';
    }
});

// Text Along Line: two picks define the baseline; text is stored with a world
// angle (readable: flipped when the line points left) and rendered rotated.
toolHandlers.set('textLine', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'TEXT-LINE [2/2]: Pick DIRECTION point';
        return;
    }
    const p1 = stepPoints[0], p2 = stepPoints[1];
    stepPoints = new Array();
    const txt = await SC_ask('Enter text to place along the line:', 'Axis A');
    if (txt && txt.trim()) {
        saveHistory();
        let ang = Math.atan2(p2.n - p1.n, p2.e - p1.e);
        if (ang > Math.PI / 2) ang -= Math.PI; else if (ang < -Math.PI / 2) ang += Math.PI; // keep text upright
        entities.push({ type: 'text', e: p1.e, n: p1.n, z: p1.z || 0, text: txt.trim(), angle: ang, layer: 'DESIGN' }); { const st = window.SC_drawingTextStyle(); if (st) { const t = entities[entities.length - 1]; t.h = st.h; t.layer = st.layer; } }
        cmdPrompt.innerText = 'TEXT ADDED ALONG LINE';
    }
});
// =========================================================================
// [END DRAW PART 2]
// =========================================================================
function distToSeg(p, a, b) {
    const dx = b.e - a.e, dy = b.n - a.n;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(p.e - a.e, p.n - a.n);
    const t = Math.max(0, Math.min(1, ((p.e - a.e) * dx + (p.n - a.n) * dy) / l2));
    return Math.hypot(p.e - (a.e + t * dx), p.n - (a.n + t * dy));
}

// An entity on a hidden layer is invisible, so it is unpickable and uneditable everywhere
// (AutoCAD: objects on OFF layers are not selected). Every selection and mutation path must
// go through this one predicate so nothing hidden can be changed or deleted by accident.
window.SC_entVisible = ent => !!ent && !(layers.get(ent.layer) && layers.get(ent.layer).visible === false);
function findEntityAt(pt) {
    // Pickbox: the NEAREST entity within the tolerance wins (ties go to the one drawn last).
    const tol = 24 / scale;
    let best = -1, bd = tol;
    const hit = (i, d) => { if (d < bd || (d === bd && best !== -1)) { bd = d; best = i; } };
    /* v3562: a tap on a 51,846-item board spent 22 ms here, most of it on two Map lookups per item for the layer's
       visibility. The visibility answer is now asked once per layer and kept for this pick, and an item whose own
       bounding box is already further from the tap than the best hit so far is skipped before the distance maths.
       Both only skip what could not have won, so the same item is still picked. */
    const _vis = new Map();
    const _shown = ent => { const k = ent.layer; let v = _vis.get(k); if (v === undefined) { const l = layers.get(k); v = !(l && l.visible === false); _vis.set(k, v); } return v; };
    const _far = (e0, n0, e1, n1) => (e0 < pt.e - bd && e1 < pt.e - bd) || (e0 > pt.e + bd && e1 > pt.e + bd) || (n0 < pt.n - bd && n1 < pt.n - bd) || (n0 > pt.n + bd && n1 > pt.n + bd);
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (!_shown(ent)) continue; // never pick what the user cannot see
        if (ent.type === 'point' || ent.type === 'text') { if (_far(ent.e, ent.n, ent.e, ent.n)) continue; hit(i, Math.hypot(ent.e - pt.e, ent.n - pt.n)); }
        else if (ent.type === 'line' || ent.type === 'leader') { if (_far(ent.p1.e, ent.p1.n, ent.p2.e, ent.p2.n)) continue; hit(i, distToSeg(pt, ent.p1, ent.p2)); }
        else if (ent.type === 'circle') { const R = ent.radius; if (_far(ent.center.e - R, ent.center.n - R, ent.center.e + R, ent.center.n + R)) continue; hit(i, Math.abs(Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) - R)); }
        else if (ent.type === 'arc') { // v173: an arc is picked only along its own span, not along the whole circle
            const R0 = ent.radius; if (_far(ent.center.e - R0, ent.center.n - R0, ent.center.e + R0, ent.center.n + R0)) continue;
            const dx = pt.e - ent.center.e, dy = pt.n - ent.center.n, T = Math.PI * 2, r = Math.hypot(dx, dy);
            const sA = -ent.startAngle, eA = -ent.endAngle, st = ent.ccw === false ? eA : sA, en = ent.ccw === false ? sA : eA; // stored arc angles are y-flipped
            const span = (((en - st) % T) + T) % T || T, rel = (((Math.atan2(dy, dx) - st) % T) + T) % T;
            if (rel <= span) hit(i, Math.abs(r - ent.radius));
            else hit(i, Math.min(Math.hypot(ent.center.e + ent.radius * Math.cos(st) - pt.e, ent.center.n + ent.radius * Math.sin(st) - pt.n), Math.hypot(ent.center.e + ent.radius * Math.cos(en) - pt.e, ent.center.n + ent.radius * Math.sin(en) - pt.n)));
        }
        else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts;
            for (let k = 0; k < P.length - 1; k++) { const a = P.at(k), b2 = P.at(k + 1); if (_far(a.e, a.n, b2.e, b2.n)) continue; hit(i, distToSeg(pt, a, b2)); }
            if (ent.closed && P.length > 2) { const a = P.at(P.length - 1), b2 = P.at(0); if (!_far(a.e, a.n, b2.e, b2.n)) hit(i, distToSeg(pt, a, b2)); }
        }
    }
    // v128: text and point labels are picked by their drawn box (what the finger sees), not only by the insertion point
    try {
        if (!(best !== -1 && bd < 8 / scale) && window.SC_hitRects && window.SC_hitRects.length) {
            const sp = worldToScreen(pt.e, pt.n), pad = 8, R = window.SC_hitRects;
            for (let k = R.length - 1; k >= 0; k--) {
                const r = R[k];
                if (!window.SC_entVisible(r.ent)) continue;
                if (sp.x >= r.x0 - pad && sp.x <= r.x1 + pad && sp.y >= r.y0 - pad && sp.y <= r.y1 + pad) { const ix = entities.indexOf(r.ent); if (ix !== -1) return ix; }
            }
        }
    } catch (_) { }
    return best;
}

// 1. Delete Item / ID Tag
toolHandlers.set('delete', pt => {
    if (deleteIdTagAt(pt)) return;
    const idx = findEntityAt(pt);
    if (idx !== -1) {
        saveHistory();
        const g = entities[idx].grp;
        if (g) { const n0 = entities.length; let hid = 0; entities = entities.filter(x => { if (x.grp !== g) return true; if (!window.SC_entVisible(x)) { hid++; return true; } return false; }); selectedIndices.clear(); cmdPrompt.innerText = 'DELETED the whole block / dimension (' + (n0 - entities.length) + ' parts)' + (hid ? ' (' + hid + ' hidden part(s) kept)' : ''); }
        else { entities.splice(idx, 1); selectedIndices.clear(); cmdPrompt.innerText = 'ITEM DELETED'; }
    } else {
        cmdPrompt.innerText = 'No item found at tap';
    }
});

// 2. Move Item
let moveTargetIdx = -1;
window.SC_moveEntity = function (ent, de, dn) {
    const seen = new Set(); let n = 0, bad = false;
    const POS = /^(loops|segs|edges|pts|points|vertices|pathPts|verts)$/;
    (function w(o, depth, inPos) {
        if (!o || typeof o !== 'object' || seen.has(o) || depth > 7) return; seen.add(o);
        if (Array.isArray(o)) {
            if (inPos && o.length >= 2 && o.length <= 3 && o.every(v => typeof v === 'number')) { o[0] += de; o[1] += dn; n++; return; }
            o.forEach(x => w(x, depth + 1, inPos)); return;
        }
        if (typeof o.e === 'number' && typeof o.n === 'number') { o.e += de; o.n += dn; n++; }
        else if (typeof o.x === 'number' && typeof o.y === 'number') { o.x += de; o.y += dn; n++; }
        Object.keys(o).forEach(k => { if (k !== 'ent' && k !== 'majorAxisEndPoint' && k !== 'normal' && k !== 'extrusion' && o[k] && typeof o[k] === 'object') w(o[k], depth + 1, inPos || POS.test(k)); });
    })(ent, 0, false);
    return n > 0;
};
toolHandlers.set('moveItem', pt => {
    if (stepPoints.length === 0) {
        const idx = findEntityAt(pt);
        if (idx === -1) { cmdPrompt.innerText = 'MOVE: Tap closer to an item'; return; }
        moveTargetIdx = idx;
        stepPoints.push({ e: pt.e, n: pt.n });
        cmdPrompt.innerText = 'MOVE [2/3]: Pick Base Point (Snap)';
    } else if (stepPoints.length === 1) {
        stepPoints.push({ e: pt.e, n: pt.n });
        cmdPrompt.innerText = 'MOVE [3/3]: Pick Destination Point (Snap)';
    } else if (stepPoints.length === 2) {
        const de = pt.e - stepPoints.at(1).e;
        const dn = pt.n - stepPoints.at(1).n;
        const ent = entities.at(moveTargetIdx);
        if (ent) {
            saveHistory();
            const parts = ent.grp ? entities.filter(x => x.grp === ent.grp) : [ent];
            let moved = 0; parts.forEach(x => { const _i = entities.indexOf(x); if (_i >= 0 && window.SC_cow) window.SC_cow(_i); if (SC_moveEntity(x, de, dn)) moved++; });
            cmdPrompt.innerText = moved ? (parts.length > 1 ? 'ITEM MOVED (' + moved + ' parts)' : 'ITEM MOVED') : 'CANNOT MOVE this item (type: ' + ent.type + ')';
        }
        moveTargetIdx = -1;
        stepPoints = new Array();
    }
});

// 3. Modify Point (E,N,Z)
let modPtIdx = -1;
toolHandlers.set('modPoint', pt => {
    const tol = 28 / scale;
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (ent.type === 'point' && Math.hypot(ent.e - pt.e, ent.n - pt.n) < tol) {
            modPtIdx = i;
            const html =
                `<input type="text" id="edPtId" value="${String(ent.id == null ? '' : ent.id).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" placeholder="Point ID">` +
                `<input type="number" id="edPtE" value="${ent.e}" step="any">` +
                `<input type="number" id="edPtN" value="${ent.n}" step="any">` +
                `<input type="number" id="edPtZ" value="${ent.z || 0}" step="any">` +
                `<input type="text" id="edPtCode" value="${ent.code || ''}" placeholder="Code">` +
                `<div class="m-row">` +
                `<button class="m-btn ok" onclick="applyPointEdit()">Save Changes</button>` +
                `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
                `</div>`;
            showModal('Modify Point: ' + (ent.id == null ? '' : ent.id), html);
            return;
        }
    }
    cmdPrompt.innerText = 'MODIFY: Tap closer to a Point';
});

function applyPointEdit() {
    const ent = entities.at(modPtIdx);
    if (!ent) return;
    // v274 (Main 12:58): strict numbers. "3,5" or "3abc" is REFUSED with a message (it used to be cut to 3 silently); the dialog stays open.
    const strict = v => { const t = String(v == null ? '' : v).trim(); return t !== '' && /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN; };
    const e = strict(document.getElementById('edPtE').value);
    const n = strict(document.getElementById('edPtN').value);
    const zRaw = String(document.getElementById('edPtZ').value || '').trim();
    const zv = zRaw === '' ? 0 : strict(zRaw);
    if (isNaN(e) || isNaN(n) || isNaN(zv)) {
        const which = isNaN(e) ? 'E' : isNaN(n) ? 'N' : 'Z';
        const _ar = !!(window.SC_lang && SC_lang() === 'ar');
        const msg = _ar ? 'لم يُحفظ: قيمة ' + which + ' ليست رقمًا صحيحًا. استخدم أرقامًا ونقطة عشرية فقط (مثال 123.45)' : 'NOT SAVED: ' + which + ' is not a valid number. Use digits and a decimal point only (example 123.45).';
        try { cmdPrompt.innerText = msg; } catch (_) {}
        try { if (window.SC_toast) window.SC_toast(msg, 5000); } catch (_) {}
        return;
    }
    saveHistory();
    if (window.SC_cow) window.SC_cow(modPtIdx); // v3556: copy-on-write before the point is edited in place, so Undo restores it
    { const nid = document.getElementById('edPtId').value.trim(); if (nid) ent.id = nid; } // blank keeps the existing id, never the text "undefined"
    ent.e = e;
    ent.n = n;
    ent.z = zv;
    ent.code = document.getElementById('edPtCode').value.trim();
    closeModal();
    render();
    cmdPrompt.innerText = `POINT ${ent.id == null ? '' : ent.id} UPDATED`;
}

// 4. Trim Line
// Boundaries for TRIM / EXTEND: circles and arcs. Returns parameters t along the infinite line a->b where it meets the circle or arc.
window.SC_lineCircleT = function (a, b, en) {
    const dx = b.e - a.e, dy = b.n - a.n, A = dx * dx + dy * dy; if (A < 1e-18) return [];
    const fx = a.e - en.center.e, fy = a.n - en.center.n, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - en.radius * en.radius;
    const D = B * B - 4 * A * C; if (D < 0) return [];
    if (window.SC_tol ? window.SC_tol.zero(D, B * B + Math.abs(4 * A * C)) : (D <= 1e-10 * (B * B + Math.abs(4 * A * C)))) return []; // v274 (Main 15:04/15:15): a tangent is a double root, not a crossing: nothing to trim or extend against (shared tolerance, first customer)
    const sq = Math.sqrt(D), ts = D === 0 ? [-B / (2 * A)] : [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
    if (en.type === 'circle') return ts;
    const T = Math.PI * 2, sA = -en.startAngle, eA = -en.endAngle, st = en.ccw === false ? eA : sA, ea = en.ccw === false ? sA : eA; // stored arc angles are y-flipped
    const span = (((ea - st) % T) + T) % T || T;
    return ts.filter(t => { const x = a.e + t * dx - en.center.e, y = a.n + t * dy - en.center.n; const rel = (((Math.atan2(y, x) - st) % T) + T) % T; return rel <= span + 1e-9; });
};
toolHandlers.set('trimLine', pt => {
    const idx = findEntityAt(pt);
    if (idx === -1 || entities.at(idx).type !== 'line') {
        cmdPrompt.innerText = 'TRIM: Tap on a Line to trim';
        return;
    }
    const target = entities.at(idx);
    const dx = target.p2.e - target.p1.e, dy = target.p2.n - target.p1.n;
    const len2 = dx * dx + dy * dy;
    // v274 (Main 15:23): a target line of zero length used to return with no word at all
    if (SC_tol.below(len2, SC_tol.M.LEN2)) { cmdPrompt.innerText = 'TRIM: the line has zero length (start = end), so there is nothing to trim'; return; }

    const tClick = Math.max(0, Math.min(1, ((pt.e - target.p1.e) * dx + (pt.n - target.p1.n) * dy) / len2));
    const segs = getAllSegments();
    let tParams = new Array(0, 1);

    segs.forEach(s => {
        if (s.ent === target) return;
        const inter = calcLineIntersection(target.p1, target.p2, s.p1, s.p2, false);
        if (inter) {
            const t = ((inter.e - target.p1.e) * dx + (inter.n - target.p1.n) * dy) / len2;
            // v274 (Main 17:56 defect 4): a boundary that only TOUCHES the target at one of its vertices (a faceted circle tangent to the line) is not a crossing.
            // At a shared vertex the two neighbouring segments must lie on opposite sides of the target line to count.
            try {
                const eps = 1e-9 * Math.max(1, Math.sqrt(len2)), V = (Math.hypot(inter.e - s.p1.e, inter.n - s.p1.n) <= eps) ? s.p1 : (Math.hypot(inter.e - s.p2.e, inter.n - s.p2.n) <= eps) ? s.p2 : null;
                if (V) {
                    const O1 = V === s.p1 ? s.p2 : s.p1, sd = q => dx * (q.n - target.p1.n) - dy * (q.e - target.p1.e), same = (a, b) => Math.hypot(a.e - b.e, a.n - b.n) <= eps;
                    let touch = false;
                    segs.forEach(s2 => { if (touch || s2 === s || s2.ent !== s.ent) return; const O2 = same(s2.p1, V) ? s2.p2 : same(s2.p2, V) ? s2.p1 : null; if (!O2) return; const a = sd(O1), c = sd(O2); if ((a > 0 && c > 0) || (a < 0 && c < 0)) touch = true; });
                    if (touch) return;
                }
            } catch (_) { }
            if (SC_tol.above(t, SC_tol.M.PARAM) && SC_tol.below(t, 1 - SC_tol.M.PARAM)) tParams.push(t);
        }
    });

    entities.forEach(en => { if ((en.type === 'circle' || en.type === 'arc') && en !== target) { const lay = layers.get(en.layer); if (lay && !lay.visible) return; SC_lineCircleT(target.p1, target.p2, en).forEach(t => { if (SC_tol.above(t, SC_tol.M.PARAM) && SC_tol.below(t, 1 - SC_tol.M.PARAM)) tParams.push(t); }); } });
    if (tParams.length <= 2) { cmdPrompt.innerText = 'TRIM: No intersecting line found'; return; }
    tParams.sort((a, b) => a - b);

    let tLow = 0, tHigh = 1;
    for (let i = 0; i < tParams.length - 1; i++) {
        if (tClick >= tParams.at(i) && tClick <= tParams.at(i + 1)) {
            tLow = tParams.at(i);
            tHigh = tParams.at(i + 1);
            break;
        }
    }

    const ptAt = t => ({
        e: target.p1.e + t * dx,
        n: target.p1.n + t * dy,
        z: (target.p1.z || 0) + t * ((target.p2.z || 0) - (target.p1.z || 0))
    });

    saveHistory();
    const mk = (a, b) => { const o = JSON.parse(JSON.stringify(target)); o.p1 = a; o.p2 = b; return o; };
    const rem = [];
    if (SC_tol.above(tLow, SC_tol.M.PARAM)) rem.push(mk({ e: target.p1.e, n: target.p1.n, z: target.p1.z || 0 }, ptAt(tLow)));
    if (SC_tol.below(tHigh, 1 - SC_tol.M.PARAM)) rem.push(mk(ptAt(tHigh), { e: target.p2.e, n: target.p2.n, z: target.p2.z || 0 }));
    entities.splice(idx, 1, ...rem);
    selectedIndices.clear();
    /* v3940 (Main 27 Dec 00:24): the trim line is the same pattern as the other completion lines - «تم: » then the
       command's own short name. English is the same string as before. */
    cmdPrompt.innerText = 'LINE TRIMMED';
});

// 5. Extend Line
toolHandlers.set('extendLine', pt => {
    const idx = findEntityAt(pt);
    if (idx === -1 || entities.at(idx).type !== 'line') {
        cmdPrompt.innerText = 'EXTEND: Tap near end of a Line';
        return;
    }
    const target = entities.at(idx);
    const d1 = Math.hypot(pt.e - target.p1.e, pt.n - target.p1.n);
    const d2 = Math.hypot(pt.e - target.p2.e, pt.n - target.p2.n);
    const extendP2 = (d2 <= d1);

    const a = extendP2 ? target.p1 : target.p2;
    const b = extendP2 ? target.p2 : target.p1;
    const dx = b.e - a.e, dy = b.n - a.n;
    const len2 = dx * dx + dy * dy;
    // v274 (Main 15:23): a target line of zero length used to return with no word at all
    if (SC_tol.below(len2, SC_tol.M.LEN2)) { cmdPrompt.innerText = 'EXTEND: the line has zero length (start = end), so there is nothing to extend'; return; }

    const segs = getAllSegments();
    let bestT = Infinity, bestPt = null;

    segs.forEach(s => {
        if (s.ent === target) return;
        const inter = calcLineIntersection(a, b, s.p1, s.p2, true);
        if (inter) {
            const t = ((inter.e - a.e) * dx + (inter.n - a.n) * dy) / len2;
            const uDx = s.p2.e - s.p1.e, uDy = s.p2.n - s.p1.n;
            const uLen2 = uDx * uDx + uDy * uDy;
            const u = uLen2 > 0 ? ((inter.e - s.p1.e) * uDx + (inter.n - s.p1.n) * uDy) / uLen2 : 0;
            if (SC_tol.above(t, 1 + SC_tol.M.PARAM) && u >= -SC_tol.M.PARAM && u <= 1 + SC_tol.M.PARAM && t < bestT) {
                bestT = t;
                bestPt = inter;
            }
        }
    });

    entities.forEach(en => { if (en.type !== 'circle' && en.type !== 'arc') return; const lay = layers.get(en.layer); if (lay && !lay.visible) return; SC_lineCircleT(a, b, en).forEach(t => { if (SC_tol.above(t, 1 + SC_tol.M.PARAM) && t < bestT) { bestT = t; bestPt = { e: a.e + t * dx, n: a.n + t * dy, z: (a.z || 0) + t * ((b.z || 0) - (a.z || 0)) }; } }); });
    if (!bestPt) { cmdPrompt.innerText = 'EXTEND: No boundary in path'; return; }
    saveHistory();
    { const _i = entities.indexOf(target); if (_i >= 0 && window.SC_cow) window.SC_cow(_i); } // v3556: the undo snapshot shares this object, so it is copied before the edit or Undo cannot restore the line
    if (extendP2) target.p2 = bestPt;
    else target.p1 = bestPt;
    cmdPrompt.innerText = 'LINE EXTENDED';
});

initDrawAndEditMenus();
// =========================================================================
// [END OF draw.js]
// =========================================================================
