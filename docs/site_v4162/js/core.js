const canvas = document.getElementById('cadCanvas');
const ctx = canvas.getContext('2d');
const coordDisplay = document.getElementById('coordDisplay');
const snapStatus = document.getElementById('snapStatus');
const cmdPrompt = document.getElementById('cmdPrompt');
const btnFinish = document.getElementById('btnFinish');
const btnCancel = document.getElementById('btnCancel');

let width = 0, height = 0;
let offsetX = 0, offsetY = 0;
let scale = 10;
let PRECISION = 3;
// Every measure in the app is in metres. A unit declared by a file header or an old save is remembered but never applied:
// the numbers are used exactly as stored (no scaling), and the user is told once.
(function () {
    let declared = '', told = '';
    try { Object.defineProperty(window, 'SC_dwgUnit', { configurable: true, get: function () { return ''; }, set: function (v) {
        declared = (typeof v === 'string') ? v : '';
        if (declared && declared !== 'meter' && declared !== told) { told = declared; setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file says its unit is {unit}. JannahCAD shows every measure in metres and uses the numbers exactly as stored (nothing was scaled).', { unit: declared }), 9000); } catch (_) {} }, 1500); }
    } }); } catch (_) {}
    window.SC_declaredUnit = function () { return declared; };
    // v256: the unit a file declares, for labelling the file and for the DXF header only.
    // SC_dwgUnit itself stays '' on purpose: measure_cogo.js scUnitF() and formats.js paper scale multiply by it,
    // so returning it here would rescale measured areas and distances (mm would divide them by 1000).
    window.SC_unitOf = function () { return declared || ''; };
})();
// v274 (Main 15:15): ONE tolerance helper for every float comparison. A caller passes the magnitude that
// produced the value, so the tolerance scales with it instead of a bare > or a magic number per site.
// REL is relative to that magnitude; ABS is only a floor for a scale that came out at or near zero.
window.SC_tol = (function () {
    const REL = 1e-10, ABS = 1e-12;
    // absolute tolerances, named once: metres for POINT/VERTEX/TINY, a squared length for LEN2,
    // a determinant for DET, and a unitless curve parameter for PARAM
    const M = { POINT: 1e-9, VERTEX: 1e-6, DET: 1e-8, TINY: 1e-12, LEN2: 1e-10, LEN2_COGO: 1e-8, LEN: 1e-8, PARAM: 1e-5, CROSS: 1e-10, MICRO: 1e-6, ANG: 1e-9, CROSS9: 1e-9 };
    function eps(scale) { const s = Math.abs(scale || 0); return Math.max(ABS, REL * s); }
    return {
        REL: REL, ABS: ABS, M: M, eps: eps,
        zero: function (v, scale) { return Math.abs(v) <= eps(scale); },                        // v is indistinguishable from 0
        eq: function (a, b, scale) { return Math.abs(a - b) <= eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        gt: function (a, b, scale) { return (a - b) > eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        lt: function (a, b, scale) { return (b - a) > eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        len2Zero: function (l2, l) { return l2 <= eps(l * l); },                                // a squared length judged against the length
        // an absolute tolerance is already the threshold, so these compare against it directly
        below: function (v, tol) { return v < tol; },
        above: function (v, tol) { return v > tol; }
    };
})();
// v257: ONE place that decides how a text is justified. Screen, SVG, PNG and PDF all read this and nothing else.
// ha/va come from the importer (DXF 72/73). anchor === 'mid' is kept only as a fallback for the labels this app
// generates itself (measure/area/id), which set anchor and no ha/va.
window.SC_textAlign = function (ent) {
    const ha = ent ? (ent.ha || (ent.anchor === 'mid' ? 'center' : '')) : '';
    const va = ent ? (ent.va || (ent.anchor === 'mid' ? 'middle' : '')) : '';
    // DXF 72: 0 left, 1 centre, 2 right.  DXF 73: 0 baseline, 1 bottom, 2 middle, 3 top.
    // vf is measured in line heights: +1 = the point is at the top of the text, -1 = at its bottom, 0.5 = middle, 0 = baseline.
    const hf = (ha === 'center' || ha === 'middle' || ha === 1) ? 0.5 : ((ha === 'right' || ha === 'end' || ha === 2) ? 1 : 0);
    const vf = (va === 'middle' || va === 'center' || va === 2) ? 0.5 : ((va === 'top' || va === 3) ? 1 : ((va === 'bottom' || va === 1) ? -1 : 0));
    return { hf: hf, vf: vf, h: hf === 0.5 ? 'center' : (hf === 1 ? 'right' : 'left'), v: vf === 0.5 ? 'middle' : (vf === 1 ? 'top' : (vf === -1 ? 'bottom' : 'baseline')) };
};
const FINGER_OFFSET_Y = 42;
// Tools that pick an existing shape act on the finger itself; point-placing tools keep the crosshair above the finger.
window.SC_FINGER_PICK = { areaBound: 1, areaMulti: 1, areaSub: 1, offset: 1, offArea: 1, offInterval: 1, divide: 1, soLineSta: 1 }; // v266: Delete / Trim / Extend / Modify now aim with the same visible crosshair as Select
function scFingerOff() { return 0; /* v3490: a tap lands exactly where the finger lands. The old 42 px lift moved the pick far from the touch on any zoomed-out board. */ }

let entities = new Array();
let idTags = new Array();
let undoStack = new Array();
let redoStack = new Array();
let showLabels = true;
// Text & annotation engine (additive). 'auto' = world-unit text height that
// scales with zoom (readability-clamped); 'fixed' = legacy constant pixels.
let txtMode = 'auto';
let txtHeightM = 2.0;      // world-unit height (m) for labels & text in auto mode
let txtDeclutter = true;   // skip colliding labels; priority: text > leader > point

let layers = new Map();
// v286 (Mando 01:53): layer "0" exists from the start as the current layer, like AutoCAD. New items go on it.
layers.set('0', { color: '#8b949e', visible: true, locked: false });
layers.set('POINTS', { color: '#ffd54f', visible: true, locked: false });
layers.set('LINES', { color: '#58a6ff', visible: true, locked: false });
layers.set('DESIGN', { color: '#3fb950', visible: true, locked: false });
let activeLayer = 'POINTS';

let snapConfig = { enabled: false, node: true, end: true, mid: true, cen: true, int: true, quad: true, per: true, tan: true, near: false };

let activeTool = 'pan';
let stepPoints = new Array();
let cursorWorld = { e: 0, n: 0, z: 0 };
let activeSnap = null;
let showCrosshair = false;
let isDragging = false;
let lastTouchX = 0, lastTouchY = 0;
let initialPinchDist = null;
let initialScale = scale;
let toolHandlers = new Map();
let modalHandlers = new Map();

function resizeCanvas() {
    // v127: crisp text on high-density phones: backing store = CSS size x dpr (max 2), drawing code keeps using CSS pixels
    window.SC_dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * window.SC_dpr); canvas.height = Math.round(window.innerHeight * window.SC_dpr);
    width = window.innerWidth; height = window.innerHeight;
    if (offsetX === 0 && offsetY === 0) {
        offsetX = width / 2;
        offsetY = height / 2;
    }
    render();
}
window.addEventListener('resize', resizeCanvas);

// Deep-zoom engine: coordinates are transformed RELATIVE TO THE VIEW CENTER.
// Identical math to offsetX + e*scale, but subtraction happens before scaling,
// so rendering and snapping keep full precision even at 1,000,000x zoom.
const MIN_SCALE = 1e-6, MAX_SCALE = 1e6;
function viewCenterE() { return (width / 2 - offsetX) / scale; }
function viewCenterN() { return (offsetY - height / 2) / scale; }
function worldToScreen(e, n) {
    return { x: width / 2 + (e - viewCenterE()) * scale, y: height / 2 - (n - viewCenterN()) * scale };
}

function screenToWorld(x, y) {
    return { e: viewCenterE() + (x - width / 2) / scale, n: viewCenterN() - (y - height / 2) / scale, z: undefined };
}

function updateLiveCoords(e, n, z) {
    // Z: CAD-honest. A snapped point shows its real Z. With no snap the readout shows "--" (AutoCAD has no elevation under a free cursor in a 2D view), never a fake 0.000.
    const zTxt = (typeof z === 'number' && isFinite(z)) ? z.toFixed(3) : '--';
    const full = `E: ${e.toFixed(PRECISION)} | N: ${n.toFixed(PRECISION)} | Z: ${zTxt}`;
    coordDisplay.dataset.full = full; // copy always gets the full text
    // v274: on phones <=340 px wide the readout drops the separators and puts Z on a second line (same numbers, same digits)
    /* v3463: this runs on every cursor move and on the idle tick; writing the same string again is a style mutation with
       nothing on screen changing. Same text, no write - and no layout read, because the string is kept on the element. */
    const _ct = (window.innerWidth <= 340) ? `E${e.toFixed(PRECISION)} N${n.toFixed(PRECISION)}\nZ${zTxt}` : full;
    if (coordDisplay.__ct !== _ct) { coordDisplay.__ct = _ct; coordDisplay.innerText = _ct; }
    { const L = _ct.length; if (coordDisplay.__fl !== L) { coordDisplay.__fl = L; window.SC_fitCoord(); } }
}

// v274: the readout size: largest size (CSS size down to 8px) at which the whole text is inside its box
window.SC_fitCoord = function (keep) {
    /* v3420: one owner. The v3386 layout engine owns the readout's font-size and padding (it is what the board shows:
       20 px high, 11 px text). This function used to fight it every pass - padding 0 4px 0 0 against 0, and a
       12.98 -> 10.75 -> 10.00 px cascade against 11 px - which made the readout grow and shrink continuously.
       It no longer writes anything. */
    return;
    const c = document.getElementById('coordDisplay'); if (!c) return;
    // v274 (Main 17:12): ONE owner, ONE starting point. The base size is read from the CSS once and stored; every fit starts
    // from it, so the same text in the same box always ends at the same size. Before, the fit started from whatever size the
    // element happened to carry (9.5 px right after a text update, 9.25 px after a reflow) and the readout flickered at 268 px.
    if (!c.dataset.scBaseF) {
        const _s = c.style.fontSize; c.style.removeProperty('font-size');
        c.dataset.scBaseF = (parseFloat(getComputedStyle(c).fontSize) || 11).toFixed(2);
        if (_s) c.style.fontSize = _s;
    }
    const _base = parseFloat(c.dataset.scBaseF) || 11;
    // v274 (Main 17:12): ONE owner for the readout's padding as well. sketchlayout wrote padding:0 on every layout apply and
    // quickrow wrote padding-right 4/36 px, so the text box flipped 146 <-> 150 px at 268 and 166 <-> 202 px at 320-390:
    // that flipped the fitted size (9 <-> 9.25) and slid the whole readout 18 px sideways. The reserve is decided here, once.
    const _pr = c.clientWidth <= 300 ? 4 : 36;
    if (parseFloat(c.style.paddingRight) !== _pr || parseFloat(c.style.paddingTop || 0) !== 0) c.style.setProperty('padding', '0 ' + _pr + 'px 0 0', 'important');
    const _pad = _pr;
    const _room = c.clientWidth - _pad;                  // the width the glyphs may use, padding excluded
    // v274 (Main 17:12): the size is COMPUTED from the width of the text itself and verified the same way.
    // Why not scrollWidth: this box is flex-centred with overflow hidden, so a centred overflow reports clientWidth (never
    // shows the clip) and a reading taken in the same task as a size change comes back stale (152 px for a 145 px text).
    // A text Range, read after a forced reflow, is exact and repeatable: measured 5/5 identical at every size on 240, 268,
    // 320 and 390. The font is monospace (ui-monospace / Menlo / Consolas), so width is proportional to size:
    // size = base x room / text, on a 0.25 px grid with 1 px of headroom. The result depends only on (box width, text),
    // so the readout settles once and then holds still while the numbers change.
    const _rg = document.createRange();
    const _tw = () => { void c.offsetWidth; try { _rg.selectNodeContents(c); return _rg.getBoundingClientRect().width; } catch (e) { return 0; } };
    c.style.setProperty('font-size', _base.toFixed(2) + 'px', 'important');
    let f = _base;
    if (_room > 8) {
        const _w0 = _tw();
        if (_w0 > _room - 0.5) {                          // the CSS size does not hold the whole number
            f = Math.max(8, Math.min(_base, Math.floor(((_base * (_room - 1)) / _w0) * 4) / 4));
            c.style.setProperty('font-size', f.toFixed(2) + 'px', 'important');
            let _w = _tw();
            while (_w > _room - 0.5 && f > 8) { f = Math.max(8, f - 0.25); c.style.setProperty('font-size', f.toFixed(2) + 'px', 'important'); _w = _tw(); }
        }
    }
    // v274 (Main 13:50): at the 8 px floor a value that still does not fit is never cut: tighten the letter spacing instead (down to -0.6 px)
    if (_room > 8 && _tw() > _room - 0.5) { let ls = parseFloat(getComputedStyle(c).letterSpacing); if (isNaN(ls)) ls = 0; while (_tw() > _room - 0.5 && ls > -0.6) { ls -= 0.1; c.style.setProperty('letter-spacing', ls.toFixed(2) + 'px', 'important'); } }
};
// v274 (Main 17:11): the size is recomputed from the CSS base on every tick, never from the size it happens to have now.
// The old keep=true call only ever shrank, so a text update that removed the inline size left 9.5 px for one reading and the
// next tick shrank it to 9.25 - the readout flickered between two sizes at 268 px.
setInterval(() => { try { window.SC_fitCoord(); } catch (e) { } }, 1000);
document.addEventListener('DOMContentLoaded', () => { // other layout code rewrites this element's style: re-fit whenever it does
    const c = document.getElementById('coordDisplay'); if (!c) return; let t = null;
    try { let busy = false; const mo = new MutationObserver(() => { if (busy) return; busy = true; try { window.SC_fitCoord(true); } catch (e) { } try { mo.takeRecords(); } catch (e) { } busy = false; }); /* v274: fit in the same task as the change (no 30 ms window where the old size shows) */ mo.observe(c, { attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true }); } catch (e) { }
}); // late layout / font load can widen the text after the first fit
window.addEventListener('resize', () => setTimeout(window.SC_fitCoord, 100));
function copyCoords() {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(coordDisplay.dataset.full || coordDisplay.innerText);
        cmdPrompt.innerText = 'COPIED: ' + (coordDisplay.dataset.full || coordDisplay.innerText);
    }
}

function saveHistory() {
    // one snapshot per command: the drawing (entities) and its ID tags together
    undoStack.push(JSON.stringify({ __h: 1, e: entities, t: idTags }));
    SC_capHist(undoStack);
    redoStack = new Array();
    try { if (window.SC_autodraftTick) window.SC_autodraftTick(); } catch (_) {}
}
// Undo memory cap: at most 50 steps AND about 30 million characters of snapshots in total; the newest step is always kept.
function SC_capHist(st) {
    while (st.length > 50) st.shift();
    let tot = 0; for (let i = 0; i < st.length; i++) tot += st[i].length;
    let cut = false; while (st.length > 1 && tot > 30000000) { tot -= st[0].length; st.shift(); cut = true; }
    if (cut && st.length <= 3 && !(window.SC_undoWarnAt && Date.now() - window.SC_undoWarnAt < 60000)) { window.SC_undoWarnAt = Date.now(); try { if (window.SC_toast) window.SC_toast(window.SC_tv('UNDO LIMITED: this board is very large, so only the last {n} step(s) can be undone.', { n: st.length }), 7000); } catch (_) {} }
}

function restoreSnap(s) {
    const o = JSON.parse(s);
    if (o && o.__h === 1) { entities = o.e; idTags = o.t || new Array(); } else { entities = o; }
}

function undo() {
    if (undoStack.length === 0) return;
    redoStack.push(JSON.stringify({ __h: 1, e: entities, t: idTags })); SC_capHist(redoStack);
    restoreSnap(undoStack.pop());
    render();
}

function redo() {
    if (redoStack.length === 0) return;
    undoStack.push(JSON.stringify({ __h: 1, e: entities, t: idTags })); SC_capHist(undoStack);
    restoreSnap(redoStack.pop());
    render();
}

// A different drawing was opened / created / imported: its history starts empty,
// so Undo can never bring back items of another drawing.
function SC_resetHistory() {
    undoStack = new Array(); redoStack = new Array();
    if (typeof refreshUndoChipGlobal === 'function') refreshUndoChipGlobal();
}
window.SC_resetHistory = SC_resetHistory;
// =========================================================================
// [END CORE PART 1]
// =========================================================================
function getAllSegments() {
    let segs = new Array();
    entities.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (ent.type === 'line' || ent.type === 'leader') {
            segs.push({ p1: ent.p1, p2: ent.p2, ent: ent });
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            for (let i = 0; i < ent.pts.length - 1; i++) {
                segs.push({ p1: ent.pts.at(i), p2: ent.pts.at(i + 1), ent: ent });
            }
            if (ent.closed && ent.pts.length > 2) {
                segs.push({ p1: ent.pts.at(ent.pts.length - 1), p2: ent.pts.at(0), ent: ent });
            }
        }
    });
    return segs;
}

function calcLineIntersection(a, b, c, d, extend) {
    const denom = (b.e - a.e) * (d.n - c.n) - (b.n - a.n) * (d.e - c.e);
    if (SC_tol.below(Math.abs(denom), SC_tol.M.CROSS)) return null;
    const t = ((c.e - a.e) * (d.n - c.n) - (c.n - a.n) * (d.e - c.e)) / denom;
    const u = ((c.e - a.e) * (b.n - a.n) - (c.n - a.n) * (b.e - a.e)) / denom;
    if (!extend && (t < 0 || t > 1 || u < 0 || u > 1)) return null;
    return {
        e: a.e + t * (b.e - a.e),
        n: a.n + t * (b.n - a.n),
        z: (a.z || 0) + t * ((b.z || 0) - (a.z || 0))
    };
}

try { document.addEventListener('touchstart', () => { window.__scTouchT = Date.now(); }, { capture: true, passive: true }); } catch (_) {}
function findAutoSnap(screenX, screenY, force) {
    if (!snapConfig.enabled) return null;
    // v95: big drawings - snap runs only while a command needs a point (AutoCAD-literal); idle pan / zoom / tap-select do no snap work. Grips pass force.
    if (!force && entities.length > 3000 && (activeTool === 'select' || activeTool === 'pan') && !window.SC_cmdWantsPoint) return null;
    window.SC_snapCalls = (window.SC_snapCalls || 0) + 1;
    let best = null;
    let minDist = window.SC_snapAperture || (activeTool === 'select' ? 45 : ((Date.now() - (window.__scTouchT || 0) < 4000) ? 28 : 12)); // A6: mouse / pen aperture 12 px (AutoCAD uses 10), a finger keeps 28 px;   // aperture px: v86 drawing tools 28 (was 45, a snap trapped small moves); select pick stays 45

    // Priority (v75): the nearest snap wins, but a precise snap (End, Node, Center, Intersection) beats a loose one
    // (Mid, Quadrant, Perpendicular, Tangent) that is less than 3px closer, and Nearest only wins when nothing else is in range.
    const LOOSE = { MID: 3, QUA: 3, PER: 3, TAN: 3 };
    const ap0 = minDist; let nea = null, neaD = ap0;
    const testPt = (e, n, z, kind, label) => {
        z = (typeof z === 'number' && isFinite(z)) ? z : undefined; // a real Z of 0.000 stays real; only truly missing Z stays missing
        const s = worldToScreen(e, n);
        if (kind === 'NEA') { const dn = Math.hypot(s.x - screenX, s.y - screenY); if (dn < neaD) { neaD = dn; nea = { e: e, n: n, z: z, type: kind, id: label || kind }; } return; }
        const d = Math.hypot(s.x - screenX, s.y - screenY) + (LOOSE[kind] || 0);
        if (d < minDist) {
            minDist = d;
            best = { e: e, n: n, z: z, type: kind, id: label || kind };
        }
    };

    if (snapConfig.node) {
        idTags.forEach(tag => testPt(tag.e, tag.n, tag.z, 'ID_NODE', tag.label));
    }

    let segs, SE = entities;
    if (entities.length > 3000) { // v95: big drawings - cached segment grid; only segments near the cursor can produce a snap (every snap point lies ON a segment)
        let sg = 0; for (let i = 0; i < entities.length; i += Math.ceil(entities.length / 64)) { const e = entities[i], q = e.p1 || (e.pts && e.pts[0]) || e.center || e; sg += (q.e || 0) + (q.n || 0); }
        for (const l of layers.values()) if (l.visible === false) sg += 1e-3;
        let c = window._scSegC;
        if (!(c && c.ents === entities && c.len === entities.length && c.sg === sg && Date.now() - c.t < 1500)) {
            const all = getAllSegments(); let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
            for (let k = 0; k < all.length; k++) { const g = all[k]; X0 = Math.min(X0, g.p1.e, g.p2.e); X1 = Math.max(X1, g.p1.e, g.p2.e); Y0 = Math.min(Y0, g.p1.n, g.p2.n); Y1 = Math.max(Y1, g.p1.n, g.p2.n); }
            const G = 200, cw = Math.max((X1 - X0) / G, 1e-9), ch = Math.max((Y1 - Y0) / G, 1e-9), cells = new Map();
            for (let k = 0; k < all.length; k++) { const g = all[k], a0 = Math.floor((Math.min(g.p1.e, g.p2.e) - X0) / cw), a1 = Math.floor((Math.max(g.p1.e, g.p2.e) - X0) / cw), b0 = Math.floor((Math.min(g.p1.n, g.p2.n) - Y0) / ch), b1 = Math.floor((Math.max(g.p1.n, g.p2.n) - Y0) / ch); if ((a1 - a0 + 1) * (b1 - b0 + 1) > 400) { (cells.get('L') || cells.set('L', []).get('L')).push(g); continue; } for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const key = a * 1000 + b; (cells.get(key) || cells.set(key, []).get(key)).push(g); } }
            c = window._scSegC = { se: entities.filter(e => e.type === 'point' || e.type === 'circle' || e.type === 'arc' || e.type === 'text'), ents: entities, len: entities.length, sg: sg, t: Date.now(), cells: cells, X0: X0, Y0: Y0, cw: cw, ch: ch };
        }
        SE = c.se;
        const c0 = screenToWorld(screenX, screenY), c1 = screenToWorld(screenX + minDist + 20, screenY), tol = Math.hypot(c1.e - c0.e, c1.n - c0.n);
        const a0 = Math.floor((c0.e - tol - c.X0) / c.cw), a1 = Math.floor((c0.e + tol - c.X0) / c.cw), b0 = Math.floor((c0.n - tol - c.Y0) / c.ch), b1 = Math.floor((c0.n + tol - c.Y0) / c.ch);
        const seen = new Set(); let cand = [];
        const add = arr => { if (arr) for (let k = 0; k < arr.length && cand.length < 60000; k++) if (!seen.has(arr[k])) { seen.add(arr[k]); cand.push(arr[k]); } };
        add(c.cells.get('L'));
        if ((a1 - a0 + 1) * (b1 - b0 + 1) <= 4000) { for (let a = Math.max(a0, -1); a <= a1; a++) for (let b = Math.max(b0, -1); b <= b1; b++) add(c.cells.get(a * 1000 + b)); }
        else c.cells.forEach((arr, key) => { if (key === 'L') return; const a = Math.round(key / 1000), b = key - a * 1000; if (a >= a0 - 1 && a <= a1 + 1 && b >= b0 - 1 && b <= b1 + 1) add(arr); });
        // keep the segments really near the cursor (point-to-segment distance), nearest first; in-session lines are never cut by insertion order
        const px = c0.e, py = c0.n, d2 = g => { const dx = g.p2.e - g.p1.e, dy = g.p2.n - g.p1.n, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - g.p1.e) * dx + (py - g.p1.n) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = g.p1.e + t * dx - px, fy = g.p1.n + t * dy - py; return fx * fx + fy * fy; };
        const tl2 = tol * tol; const sc2 = [];
        for (let k = 0; k < cand.length; k++) { const dd = d2(cand[k]); if (dd <= tl2) sc2.push([dd, cand[k]]); }
        sc2.sort((u, v) => u[0] - v[0]); segs = sc2.slice(0, 150).map(u => u[1]);
    } else segs = getAllSegments();
    SE.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (snapConfig.node && ent.type === 'point') testPt(ent.e, ent.n, ent.z, 'NODE', (typeof ent.id === 'string' && /^DWG\d+$/.test(ent.id)) ? '' : ent.id);
        if (snapConfig.cen && (ent.type === 'circle' || ent.type === 'arc')) testPt(ent.center.e, ent.center.n, ent.center.z, 'CEN', 'CENTER');
    });

    segs.forEach(s => {
        if (snapConfig.end) {
            testPt(s.p1.e, s.p1.n, s.p1.z, 'END', 'ENDPOINT');
            testPt(s.p2.e, s.p2.n, s.p2.z, 'END', 'ENDPOINT');
        }
        if (snapConfig.mid) {
            testPt((s.p1.e + s.p2.e) / 2, (s.p1.n + s.p2.n) / 2, (typeof s.p1.z === 'number' && isFinite(s.p1.z) && typeof s.p2.z === 'number' && isFinite(s.p2.z)) ? (s.p1.z + s.p2.z) / 2 : undefined, 'MID', 'MIDPOINT');
        }
    });

    if (snapConfig.int && segs.length > 1) {
        for (let i = 0; i < segs.length; i++) {
            for (let j = i + 1; j < segs.length; j++) {
                const inter = calcLineIntersection(segs.at(i).p1, segs.at(i).p2, segs.at(j).p1, segs.at(j).p2, false);
                if (inter) testPt(inter.e, inter.n, inter.z, 'INT', 'INTERSECT');
            }
        }
    }

    // --- Extended snap modes (GstarCAD/DWG FastView mobile guide 3.3.4) ---
    if (snapConfig.quad) {
        SE.forEach(ent => {
            const lay = layers.get(ent.layer);
            if (lay && !lay.visible) return;
            if ((ent.type === 'circle' || ent.type === 'arc') && ent.radius > 0) {
                const c = ent.center, r = ent.radius;
                testPt(c.e + r, c.n, c.z, 'QUA', 'QUADRANT');
                testPt(c.e - r, c.n, c.z, 'QUA', 'QUADRANT');
                testPt(c.e, c.n + r, c.z, 'QUA', 'QUADRANT');
                testPt(c.e, c.n - r, c.z, 'QUA', 'QUADRANT');
            }
        });
    }

    const refPt = (typeof stepPoints !== 'undefined' && stepPoints.length > 0) ? stepPoints.at(-1) : null;
    if (snapConfig.near || (snapConfig.per && refPt)) {
        const cur = screenToWorld(screenX, screenY);
        segs.forEach(s => {
            const dx = s.p2.e - s.p1.e, dy = s.p2.n - s.p1.n;
            const L2 = dx * dx + dy * dy;
            if (SC_tol.below(L2, SC_tol.M.TINY)) return;
            if (snapConfig.near) {
                let t = ((cur.e - s.p1.e) * dx + (cur.n - s.p1.n) * dy) / L2;
                t = Math.max(0, Math.min(1, t));
                testPt(s.p1.e + t * dx, s.p1.n + t * dy, (s.p1.z || 0) + t * ((s.p2.z || 0) - (s.p1.z || 0)), 'NEA', 'NEAREST');
            }
            if (snapConfig.per && refPt) {
                const t = ((refPt.e - s.p1.e) * dx + (refPt.n - s.p1.n) * dy) / L2;
                const fx = s.p1.e + t * dx, fy = s.p1.n + t * dy;
                if (SC_tol.above(t, 0) && SC_tol.below(t, 1) && SC_tol.above(Math.hypot(refPt.e - fx, refPt.n - fy), SC_tol.M.VERTEX)) {
                    testPt(fx, fy, refPt.z, 'PER', 'PERPENDIC');
                }
            }
        });
    }

    if (snapConfig.tan && refPt) {
        SE.forEach(ent => {
            const lay = layers.get(ent.layer);
            if (lay && !lay.visible) return;
            if ((ent.type === 'circle' || ent.type === 'arc') && ent.radius > 0) {
                const c = ent.center, r = ent.radius;
                const d = Math.hypot(refPt.e - c.e, refPt.n - c.n);
                if (!SC_tol.above(d, r + SC_tol.M.POINT)) return;
                const a = Math.atan2(refPt.n - c.n, refPt.e - c.e);
                const b = Math.acos(Math.min(1, r / d));
                testPt(c.e + r * Math.cos(a + b), c.n + r * Math.sin(a + b), c.z, 'TAN', 'TANGENT');
                testPt(c.e + r * Math.cos(a - b), c.n + r * Math.sin(a - b), c.z, 'TAN', 'TANGENT');
            }
        });
    }
    // --- v75 additions: arc end points, text insertion, circle/arc intersections and Nearest on circles ---
    SE.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (snapConfig.end && ent.type === 'arc' && ent.radius > 0) {
            [ent.startAngle, ent.endAngle].forEach(a => testPt(ent.center.e + ent.radius * Math.cos(a), ent.center.n - ent.radius * Math.sin(a), ent.center.z, 'END', 'ENDPOINT'));
        }
        if (snapConfig.node && ent.type === 'text') testPt(ent.e, ent.n, ent.z, 'NODE', 'INSERT');
        if (snapConfig.near && (ent.type === 'circle') && ent.radius > 0) {
            const cur = screenToWorld(screenX, screenY), dx = cur.e - ent.center.e, dy = cur.n - ent.center.n, L = Math.hypot(dx, dy);
            if (SC_tol.above(L, SC_tol.M.POINT)) testPt(ent.center.e + dx / L * ent.radius, ent.center.n + dy / L * ent.radius, ent.center.z, 'NEA', 'NEAREST');
        }
    });
    if (snapConfig.int) {
        let circs = SE.filter(e => e.type === 'circle' && e.radius > 0 && !(layers.get(e.layer) && !layers.get(e.layer).visible));
        if (circs.length > 60) { const w = screenToWorld(screenX, screenY), w1 = screenToWorld(screenX + 120, screenY), tl = Math.hypot(w1.e - w.e, w1.n - w.n); circs = circs.filter(c => Math.abs(c.center.e - w.e) < tl + c.radius && Math.abs(c.center.n - w.n) < tl + c.radius); }
        circs.forEach(c => {
            segs.forEach(sg => { // segment / circle
                const dx = sg.p2.e - sg.p1.e, dy = sg.p2.n - sg.p1.n, fx = sg.p1.e - c.center.e, fy = sg.p1.n - c.center.n;
                const A = dx * dx + dy * dy; if (SC_tol.below(A, SC_tol.M.TINY)) return;
                const B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - c.radius * c.radius, D = B * B - 4 * A * C;
                if (D < 0) return;
                [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].forEach(t => { if (t >= 0 && t <= 1) testPt(sg.p1.e + t * dx, sg.p1.n + t * dy, 0, 'INT', 'INTERSECT'); });
            });
        });
        for (let i = 0; i < circs.length; i++) for (let j = i + 1; j < circs.length; j++) { // circle / circle
            const a = circs[i], b = circs[j], d = Math.hypot(b.center.e - a.center.e, b.center.n - a.center.n);
            if (SC_tol.below(d, SC_tol.M.POINT) || SC_tol.above(d, a.radius + b.radius) || SC_tol.below(d, Math.abs(a.radius - b.radius))) continue;
            const x = (d * d + a.radius * a.radius - b.radius * b.radius) / (2 * d), h = Math.sqrt(Math.max(0, a.radius * a.radius - x * x));
            const ux = (b.center.e - a.center.e) / d, uy = (b.center.n - a.center.n) / d, px = a.center.e + ux * x, py = a.center.n + uy * x;
            testPt(px - uy * h, py + ux * h, 0, 'INT', 'INTERSECT'); testPt(px + uy * h, py - ux * h, 0, 'INT', 'INTERSECT');
        }
    }
    return best || nea;
}

function drawPointSymbol(sx, sy, color) {
    // v158: AutoCAD PDMODE style: base (none/dot/plus/x/tick) + optional circle + optional square; PDSIZE relative/absolute; optional point colour
    let md = window.SC_pdMode || { b: 'x', c: 1, q: 0 };
    // v196: imported DWG points follow the DWG's own PDMODE/PDSIZE until the user saves his own Point Size setting (his setting wins)
    const dp = window.SC_dwgPd; let userSet = false; { const G = window.__scGen || 0, T = Date.now(); if (window.__scUsG === G && T - window.__scUsT < 300) userSet = window.__scUs; else { try { userSet = !!localStorage.getItem('sc_ptmode') || !!localStorage.getItem('sc_pdmode'); } catch (_) { } window.__scUs = userSet; window.__scUsG = G; window.__scUsT = T; } }
    const useDwg = dp && !userSet && window.SC_ptSizeMode !== 'abs' && window.SC_ptSizeMode !== 'screen';
    if (useDwg) { const lo = dp.mode & 7; md = { b: ['dot', 'none', 'plus', 'x', 'tick'][lo] || 'dot', c: (dp.mode & 32) ? 1 : 0, q: (dp.mode & 64) ? 1 : 0 }; }
    if (window.SC_ptColor) color = window.SC_ptColor;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = SC_LW(md.b === 'dot' && !md.c && !md.q ? 1.2 : 0.9);
    // v187: drawing content is in WORLD units. 'abs' = the size he typed; 'auto' (default) = size derived from the drawing extents (cached); 'screen' only when he chose it.
    let R;
    if (useDwg) { const ps = dp.size; R = ps > 0 ? Math.max(2, ps * scale / 2) : Math.max(2, (ps < 0 ? -ps : 5) / 100 * (canvas.clientHeight || 780) / 2); }
    else if (window.SC_ptSizeMode === 'screen') R = 4;
    else if (window.SC_ptSizeMode === 'abs') R = Math.max(1, (window.SC_ptAbs || 0.5) * scale / 2);
    else {
        const ck = window._scPtAuto;
        if (!ck || ck.n !== entities.length) {
            let x0 = 1e300, y0 = 1e300, x1 = -1e300, y1 = -1e300;
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e.type === 'point') { if (e.e < x0) x0 = e.e; if (e.e > x1) x1 = e.e; if (e.n < y0) y0 = e.n; if (e.n > y1) y1 = e.n; } }
            const d = (x1 > x0 || y1 > y0) ? Math.hypot(x1 - x0, y1 - y0) : 0;
            /* v3574 (owner 21 Dec, item 11, option b): the marker takes the board's own text height in DRAWING units, held
               inside 9..16 screen px at the zoom it is drawn at, so it looks like the rest of the drawing and still scales
               with the zoom afterwards. A board with no text falls back to its extent-based size. */
            const _bu = (function () { try { const H = {}; let b = 0, h = 0; for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.type === 'text' && e.h > 0) { const k = +e.h.toFixed(4); H[k] = (H[k] || 0) + 1; if (H[k] > b) { b = H[k]; h = k; } } } return h > 0 ? h : 0; } catch (e) { return 0; } })();
            const _raw = _bu > 0 ? _bu : (d > 0 ? Math.min(2, Math.max(0.05, d * 0.002)) : 0.5);
            const _want = Math.min(16, Math.max(9, _raw * (scale || 1)));
            window._scPtAuto = { n: entities.length, w: _want / (scale || 1) };
        }
        R = Math.max(2, window._scPtAuto.w * scale / 2); /* v3536 (owner: the point must take the drawing's own size, thin, 4-5 px across at fit): world units x zoom, floor 2 = 4 px across */
    }
    const X = R * 1.1;
    ctx.beginPath();
    if (md.b === 'dot') { ctx.arc(sx, sy, Math.max(1.5, R / 2.5), 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); }
    else if (md.b === 'plus') { ctx.moveTo(sx - X, sy); ctx.lineTo(sx + X, sy); ctx.moveTo(sx, sy - X); ctx.lineTo(sx, sy + X); }
    else if (md.b === 'x') { ctx.moveTo(sx - X, sy - X); ctx.lineTo(sx + X, sy + X); ctx.moveTo(sx + X, sy - X); ctx.lineTo(sx - X, sy + X); }
    else if (md.b === 'tick') { ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - X); }
    if (md.c) { ctx.moveTo(sx + R, sy); ctx.arc(sx, sy, R, 0, Math.PI * 2); }
    if (md.q) ctx.rect(sx - R, sy - R, R * 2, R * 2);
    ctx.stroke();
}

// Display-preference hooks (additive, opt-in via the settings drawer).
// SC_LW scales line weights; window.SC_grid = {on, color, bg} customizes grid/bg.
function SC_LW(w) { return w * (window.SC_lineScale || 1); }

function drawGrid() {
    ctx.setTransform(window.SC_dpr || 1, 0, 0, window.SC_dpr || 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const gpref = window.SC_grid || {};
    if (gpref.bg) { ctx.fillStyle = gpref.bg; ctx.fillRect(0, 0, width, height); }
    const gridCol = gpref.color || '#161b22';
    if (gpref.on === false) return;
    // Adaptive grid step (1-2-5 family): ~10-25 lines on screen at ANY zoom level
    const minPx = 40;
    let step = Math.pow(10, Math.floor(Math.log10(minPx / scale)));
    if (step * scale < minPx) step *= 2;
    if (step * scale < minPx) step *= 2.5;
    if (step * scale < minPx) step *= 2;

    const tl = screenToWorld(0, 0);
    const br = screenToWorld(width, height);
    const sE = Math.floor(tl.e / step) * step;
    const eE = Math.ceil(br.e / step) * step;
    const sN = Math.floor(br.n / step) * step;
    const eN = Math.ceil(tl.n / step) * step;

    ctx.lineWidth = 1;
    const gridOk = isFinite(sE) && isFinite(eE) && isFinite(sN) && isFinite(eN) && isFinite(step) && step > 0 && (eE - sE) / step < 2000 && (eN - sN) / step < 2000 && sE + step !== sE && sN + step !== sN; // absurd coordinates: skip the grid instead of looping forever
    for (let e = sE; gridOk && e <= eE; e += step) {
        const sx = worldToScreen(e, 0).x;
        ctx.strokeStyle = (Math.abs(e) < 1e-5) ? '#238636' : gridCol;
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, height); ctx.stroke();
    }
    for (let n = sN; gridOk && n <= eN; n += step) {
        const sy = worldToScreen(0, n).y;
        ctx.strokeStyle = (Math.abs(n) < 1e-5) ? '#da3633' : gridCol;
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(width, sy); ctx.stroke();
    }
    ctx.fillStyle = '#8b949e';
    ctx.font = '10px monospace';
    const stepTxt = (window.SC_dwgUnit && entities.length) ? (+step.toPrecision(3)) + ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] : step >= 1 ? step + 'm' : (step < 0.001 ? (step * 1e6).toFixed(0) + 'µm' : (step * 1000).toFixed(step < 0.01 ? 0 : 1) + 'mm');
    // v75: the notes live at the TOP-RIGHT of the drawing area (below the top bar), right-aligned, two lines
    let T0 = 104; try { const cd = document.getElementById('coordDisplay'); if (cd) { const r = (cd.closest('#scTopInfo, .status-bar, .top-info') || cd.parentElement).getBoundingClientRect(); if (r.bottom > 40 && r.bottom < 220) T0 = r.bottom; } } catch (e) {}
    window.SC_notesTop = T0;
    /* v3537 (owner 20 Dec, final rule): the GRID/ZOOM note is drawn every frame at the bottom-left of the VISIBLE drawing
       rect - the part of the canvas above the command bar, and above the ad band when one is present. The y is computed in
       this same frame from the live rects; no position is stored, so it cannot drift between row states or environments,
       and it always stays inside the visible board. */
    /* v3539 (owner 20 Dec: 'the words must not disappear' is not 'the words must follow the edge' - any move when the
       rows are hidden is a change of place): the note keeps ONE place, 12 px above the bottom stack of the drawing area,
       in both row states. The stack is the drawing-name row + the command bar (47 px together), measured live when they are
       on screen and taken as that same 47 px when they are hidden, so the y is identical before and after hiding. Nothing
       is stored between frames and the value is still recomputed every frame from the live rects. */
    let _noteY = Math.round(height - 12);
    try {
        const _el = (id) => { try { return document.getElementById(id); } catch (e) { return null; } };
        const _h = (e) => { if (!e) return 0; const r = e.getBoundingClientRect(); return r.height > 2 ? Math.round(r.height) : 0; };
        const _cmd = _el('scCmdBar'), _tabs = _el('scDwgTabs'), _ad = _el('scAdSlot');
        let _stack = 47; /* the drawing-name row + the command bar, with their borders, as they sit above the ad band */
        if (_tabs && _ad) { const _rt = _tabs.getBoundingClientRect(), _ra = _ad.getBoundingClientRect(); const _g = Math.round(_ra.top - _rt.top); if (_rt.height > 2 && _ra.height > 2 && _g > 20 && _g < 140) _stack = _g; }
        let _base = height;
        const _ar = _ad ? _ad.getBoundingClientRect() : null;
        if (_ar && _ar.height > 2 && _ar.top > 60) _base = _ar.top;
        _noteY = Math.round(_base - _stack - 12);
    } catch (e) { }
    ctx.textAlign = 'right';
    { // never let the GPS button cover the notes: shrink the font until the longest line ends right of the button
        const nx = window.SC_notesX || width - 8, zt = 'ZOOM x' + (scale >= 10 ? scale.toFixed(0) : scale >= 1 ? scale.toFixed(1) : scale >= 0.01 ? scale.toFixed(2) : scale.toFixed(4)), gt = 'GRID: ' + stepTxt;
        let gb = null; try { gb = document.getElementById('scFabGps'); gb = gb ? gb.getBoundingClientRect() : null; if (gb && !gb.width) gb = null; } catch (_) {}
        // v127: GRID / ZOOM centred in their own cell (between the GPS box and the right edge), vertically centred on the GPS box
        const cellL = gb && gb.top < T0 + 60 && gb.bottom > T0 - 20 ? gb.right + 3 : 0; let cellR = nx + 2; if (!cellL) { try { const pg = document.getElementById('scPropBtns'); if (pg && pg.getClientRects().length) cellR = Math.min(cellR, pg.getBoundingClientRect().left - 4); } catch (_) {} } const _u = 0; let cx, cw, fb = true; /* v3537: the note always sits at the bottom-left of the visible drawing rect */ { let cR = cellR; try { const pb = document.getElementById('scOrthoPill'); if (pb && pb.getClientRects().length && gb) { const r = pb.getBoundingClientRect(); if (r.bottom > gb.top && r.top < gb.bottom && r.right > cellL && r.left < cR) cR = r.left - 3; } } catch (_) {} cx = (cellL + cR) / 2; cw = cR - cellL - 4; cw = 9999; /* v3537: one place only - bottom-left - so the width no longer decides it */ } // v263 item 24: the ORTHO pill never covers GRID/ZOOM; when no room is left beside it, both lines move to the bottom-left, above the board tabs
        let px = 11; ctx.font = 'bold ' + px + 'px monospace';
        while (px > 6 && Math.max(ctx.measureText(zt).width, ctx.measureText(gt).width) > cw) { px -= 0.5; ctx.font = 'bold ' + px + 'px monospace'; }
        const cy = gb && cellL ? (gb.top + gb.bottom) / 2 : T0 + 20;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let y0 = 0;
        // v283 (Main 01:55): in Arabic mode ONE line is drawn - the Arabic line replaces GRID/ZOOM, so two lines can
        // never sit on top of each other at the bottom-left.
        const _arM = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar');
        const _LRI = '\u2066', _PDI = '\u2069';
        // v283 (Main 02:04): each run is drawn on its own with its own direction, right to left, so the numbers
        // and the unit never jump to the wrong side of the Arabic word.
        const _arP = [
            { t: '\u0627\u0644\u0634\u0628\u0643\u0629:', d: 'rtl' },
            { t: gt.replace(/^GRID: /, ''), d: 'ltr' },
            { t: '\u0627\u0644\u062a\u0643\u0628\u064a\u0631', d: 'rtl' },
            { t: '\u00d7' + zt.replace(/^ZOOM x/, ''), d: 'ltr' }
        ];
        const _arGap = [4, 14, 4];
        const _arTxt = _arP[0].t + ' ' + _arP[1].t + '   ' + _arP[2].t + ' ' + _arP[3].t;
        const _arDraw = (x, y) => {
            const w = _arP.map(q => { ctx.direction = q.d; const v = ctx.measureText(q.t).width; return v; });
            let tot = 0; w.forEach((v, i) => { tot += v + (_arGap[i] || 0); });
            let xx = x;
            for (let i = _arP.length - 1; i >= 0; i--) { ctx.direction = _arP[i].d; ctx.textAlign = 'left'; ctx.fillText(_arP[i].t, xx, y); xx += w[i] + (_arGap[i] || 0); }
            ctx.direction = 'inherit';
            return tot;
        };
        if (_arM) { ctx.save(); ctx.font = 'bold ' + Math.max(8, px) + 'px "SC Naskh","Noto Naskh Arabic",serif'; }
        /* v3572 (owner 21 Dec, item 6): GRID/ZOOM is no longer painted on the board - the command line's message row
           carries it in place of the "Last Project Restored" text. Kept identical to b1.js. */
        y0 = _noteY;
        if (_arM) { window.__nd = { gt: gt, zt: zt, ar: _arTxt }; ctx.restore(); }

        ctx.textBaseline = 'alphabetic';
    }
    ctx.textAlign = 'left';
}

function render() {
    window.__scGen = (window.__scGen || 0) + 1;   // v255: frame counter, lets per-point helpers cache settings for one frame
    drawGrid();
    // Annotation pass state: collision boxes for this frame + deferred point labels
    const labelRects = [];
    window.SC_hitRects = [];
    const ptLabelQueue = [];
    // v112 AutoCAD text model: in Auto mode EVERY text is world-sized (height x zoom), no min/max clamp, no collision hiding, no per-frame cap.
    // Text smaller than 3 px is drawn as its box (AutoCAD draws unreadable text as a box), it is never hidden.
    const lblPx = legacy => txtMode === 'auto' ? txtHeightM * scale : legacy;
    function drawLabel(txt, x, y, px, color, angle) {
        if (!txt) return;
        if (txtMode !== 'auto' && entities.length > 3000 && labelRects.length > 350) return; // v95 cap, Fixed-Pixels mode only
        if (txtMode === 'auto') {
            if (px > 3000 || !(px > 0)) return;
            if (x > width + 4000 || x < -4000 || y < -4000 || y > height + 4000) return;
            if (px < 3) { // too small to read: draw its box like AutoCAD, never hide it
                const bw = Math.max(1, String(txt).length * px * 0.6), bh = Math.max(1, px);
                ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.8; ctx.lineWidth = 1;
                if (angle) { ctx.translate(x, y); ctx.rotate(-angle); ctx.strokeRect(0, -bh, bw, bh); } else ctx.strokeRect(x, y - bh, bw, bh);
                ctx.restore(); return;
            }
        }
        ctx.font = ((window.__scCur && window.__scCur.ital) ? 'italic ' : '') + ((window.__scCur && (window.__scCur.bold === true || window.__scCur.bold === 1)) ? 'bold ' : '') + px + 'px ' + (window.SC_fontFamily || 'Arial');
        ctx.textAlign = 'left'; ctx.direction = (t => { const m = /[\u0590-\u08FF\uFB50-\uFEFF]|[A-Za-z]/.exec(t); if (m) return /[\u0590-\u08FF\uFB50-\uFEFF]/.test(m[0]) ? 'rtl' : 'ltr'; return (window.__scCur && typeof window.__scCur.rtl === 'boolean') ? (window.__scCur.rtl ? 'rtl' : 'ltr') : (/[\u0590-\u08FF\uFB50-\uFEFF]/.test(t) ? 'rtl' : 'ltr'); })(txt); // A5: the text's own RTL flag wins; without a flag the script decides
        const _wf = ((window.__scCur && window.__scCur.wf > 0) ? window.__scCur.wf : 1) * ((window.__scCur && window.__scCur.dw && /^HAC(lable|textstyle)/i.test(String(window.__scCur.sty || ''))) ? 0.85 : 1) * ((window.__scCur && window.__scCur.dw && /dim/i.test(String(window.__scCur.sty || '')) && !(window.__scCur.wf > 0 && window.__scCur.wf < 0.99) && !(window.SC_HER && SC_HER.ok(String(txt)))) ? 0.7 : 1); const _cu = window.__scCur, _sy = _cu && _cu.sty ? String(_cu.sty) : '', _shx = !!(_cu && _cu.dw) && (_sy ? /roman|simplex|rmjm|^txt$|^standard$|dim/i.test(_sy) : _wf < 1), _her = _shx && !!(window.SC_HER && SC_HER.ok(String(txt))), _cond = !_her && !!(_cu && _cu.dw) && /^HAC(lable|textstyle)/i.test(_sy) ; const w = (_her ? SC_HER.width(String(txt), px) : ctx.measureText(txt).width) * _wf, h = px * 1.2;
        { const cu = window.__scCur, _A = window.SC_textAlign(cu); if (cu && (_A.hf || _A.vf)) { const lx = -w * _A.hf, ly = px * 0.72 * _A.vf * (cu.mir ? -1 : 1), ca = Math.cos(angle || 0), sa = Math.sin(angle || 0); x += lx * ca + ly * sa; y += -lx * sa + ly * ca; } }
        let r;
        if (angle) {
            const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
            r = { x0: x, y0: y - (w * s + h * c), x1: x + (w * c + h * s), y1: y };
        } else {
            r = { x0: x, y0: y - h, x1: x + w, y1: y };
        }
        if (txtDeclutter && txtMode !== 'auto') {
            for (let i = 0; i < labelRects.length; i++) {
                const o = labelRects[i];
                if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return;
            }
        }
        ctx.fillStyle = color;
        const _mir = !!(window.__scCur && window.__scCur.mir);
        // imported DWG text: Hershey Roman simplex stroke glyphs (AutoCAD ROMANS/ROMANT look). 1 px line, heavier only for bold (RomanT_B) texts.
        if (_her) { const _bd = _cu.bold === 1 || _cu.bold === true, _lw = (_bd && px >= 12) ? Math.max(1.8, Math.min(7, px * 0.1)) : Math.max(1.3, Math.min(5, px * 0.075));
            ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(-angle); if (_wf !== 1 || _mir) ctx.scale(_wf, _mir ? -1 : 1); SC_HER.draw(ctx, txt, 0, 0, px, _lw, color); ctx.restore(); }
        else if (angle || _wf !== 1 || _mir) { ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(-angle); if (_wf !== 1 || _mir) ctx.scale(_wf, _mir ? -1 : 1); ctx.fillText(txt, 0, 0); ctx.restore(); }
        else ctx.fillText(txt, x, y);
        labelRects.push(r); window.SC_hitRects.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, ent: window.__scCur });
    }
    // v95: big drawings - draw only what is on screen and bigger than a pixel (bbox cached per entity)
    const BIGR = entities.length > 3000; let vx0, vx1, vy0, vy1;
    if (BIGR) { const A = screenToWorld(0, 0), B = screenToWorld(width, height); vx0 = Math.min(A.e, B.e); vx1 = Math.max(A.e, B.e); vy0 = Math.min(A.n, B.n); vy1 = Math.max(A.n, B.n); if (!window._scBB) window._scBB = new WeakMap(); }
    if (BIGR) { window.SC_view = { x0: vx0, x1: vx1, y0: vy0, y1: vy1 }; } else window.SC_view = null;
    const fpOf = ent => { // cheap fingerprint of the geometry, so an in-place edit (Move, Rotate, Scale, grips) invalidates the cached bbox
        if (ent.type === 'point' || ent.type === 'text') return ent.e + ent.n * 1.7;
        if (ent.type === 'line' || ent.type === 'leader') return ent.p1.e + ent.p1.n * 1.7 + ent.p2.e * 2.3 + ent.p2.n * 3.1;
        if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) { const n = ent.pts.length, f = ent.pts[0], l = ent.pts[n - 1], m = ent.pts[n >> 1]; return n + f.e + f.n * 1.7 + l.e * 2.3 + l.n * 3.1 + m.e * 4.1 + m.n * 5.3; }
        if ((ent.type === 'circle' || ent.type === 'arc') && ent.center) return ent.center.e + ent.center.n * 1.7 + ent.radius * 2.9;
        return 0;
    };
    const bbOf = ent => {
        if (!window._scBB) window._scBB = new WeakMap();
        let b = window._scBB.get(ent); const fp = fpOf(ent);
        if (b && b.fp === fp) return b;
        b = null;
        let x0, x1, y0, y1;
        if (ent.type === 'point' || ent.type === 'text') { x0 = x1 = ent.e; y0 = y1 = ent.n; }
        else if (ent.type === 'line' || ent.type === 'leader') { x0 = Math.min(ent.p1.e, ent.p2.e); x1 = Math.max(ent.p1.e, ent.p2.e); y0 = Math.min(ent.p1.n, ent.p2.n); y1 = Math.max(ent.p1.n, ent.p2.n); }
        else if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) { x0 = y0 = Infinity; x1 = y1 = -Infinity; for (let i = 0; i < ent.pts.length; i++) { const p = ent.pts[i]; if (p.e < x0) x0 = p.e; if (p.e > x1) x1 = p.e; if (p.n < y0) y0 = p.n; if (p.n > y1) y1 = p.n; } }
        else if ((ent.type === 'circle' || ent.type === 'arc') && ent.center) { x0 = ent.center.e - ent.radius; x1 = ent.center.e + ent.radius; y0 = ent.center.n - ent.radius; y1 = ent.center.n + ent.radius; }
        else return null;
        b = { x0: x0, x1: x1, y0: y0, y1: y1, fp: fp }; window._scBB.set(ent, b); return b;
    };
    window.SC_bbOf = bbOf;
    // v100: big drawings - draw list sorted by size (largest first); at a given zoom only the first k items are bigger than a pixel, so a redraw no longer scans all 100k+ items. Points and texts are always kept.
    const lodList = () => {
        let sg = 0; for (let i = 0; i < entities.length; i += Math.ceil(entities.length / 64)) sg += fpOf(entities[i]) || 0;
        let c = window._scLOD;
        if (!(c && c.ents === entities && c.len === entities.length && c.sg === sg && Date.now() - c.t < 2000)) {
            const big = [], keep = [];
            entities.forEach(e => { const bb = bbOf(e); if (!bb) { keep.push(e); return; } if (e.type === 'point' || e.type === 'text') { keep.push(e); return; } big.push({ e: e, d: Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) }); });
            big.sort((u, v) => v.d - u.d);
            c = window._scLOD = { ents: entities, len: entities.length, sg: sg, t: Date.now(), arr: big.map(x => x.e), d: big.map(x => x.d), keep: keep };
        }
        const th = 0.7 / scale; let lo = 0, hi = c.d.length; while (lo < hi) { const m = (lo + hi) >> 1; if (c.d[m] >= th) lo = m + 1; else hi = m; }
        return c.arr.slice(0, lo).concat(c.keep);
    };
    (BIGR ? lodList() : entities).forEach(ent => {
        window.__scCur = ent;
        const lay = layers.get(ent.layer) || { color: '#58a6ff', visible: true };
        if (!lay.visible) return;
        if (BIGR) { const bb = bbOf(ent); if (bb) { if (bb.x1 < vx0 || bb.x0 > vx1 || bb.y1 < vy0 || bb.y0 > vy1) return; if (ent.type !== 'point' && ent.type !== 'text' && Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * scale < 0.7) return; } }
        const col = ent.color || lay.color;
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = SC_LW(ent.dw ? 1 : 1.8); // imported DWG objects: 1 px like AutoCAD with line weights off
        if (window.SC_lwt) ctx.lineWidth = Math.min(8, Math.max(1, (ent.lw || 0.25) * 4)); // default lineweight 0.25 mm when LWT is on
        if (ent.lt) { let per = 0; const dl = ent.lt.map(v => { per += Math.abs(v); return Math.max(Math.abs(v) * scale, v === 0 ? 1 : 0.5); }); if (per * scale >= 4) { ctx.setLineDash(dl.length % 2 ? dl.concat(dl) : dl); window.__scDash = 1; } else if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; } } else if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }

        if (ent.type === 'point') {
            const s = worldToScreen(ent.e, ent.n);
            drawPointSymbol(s.x, s.y, col);
            if (showLabels) ptLabelQueue.push({ ent: ent, lines: window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : [{ t: String(ent.id || ''), col }], x: s.x + 7, y: s.y });
        } else if (ent.type === 'line') {
            const s1 = worldToScreen(ent.p1.e, ent.p1.n);
            const s2 = worldToScreen(ent.p2.e, ent.p2.n);
            ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.stroke();
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            if (ent.pts.length > 1) {
                if (ent.hatch) { try { SC_drawHatch(ent, col); } catch (_) { } } // before the outline path: the hatch stripes must not be re-stroked unclipped
                ctx.beginPath();
                ent.pts.forEach((p, i) => {
                    const s = worldToScreen(p.e, p.n);
                    if (i === 0) ctx.moveTo(s.x, s.y);
                    else ctx.lineTo(s.x, s.y);
                });
                if (ent.closed) ctx.closePath();
                if (ent.w) { ctx.save(); ctx.lineWidth = Math.max(ctx.lineWidth, Math.min(40, ent.w * scale)); ctx.stroke(); ctx.restore(); } else ctx.stroke();
            }
        } else if (ent.type === 'circle') {
            const sc = worldToScreen(ent.center.e, ent.center.n);
            ctx.beginPath(); if (ent.radius > 0 && isFinite(ent.radius * scale)) { ctx.arc(sc.x, sc.y, ent.radius * scale, 0, Math.PI * 2); ctx.stroke(); }
        } else if (ent.type === 'arc') {
            const sc = worldToScreen(ent.center.e, ent.center.n);
            ctx.beginPath(); if (ent.radius > 0 && isFinite(ent.radius * scale)) { ctx.arc(sc.x, sc.y, ent.radius * scale, ent.startAngle, ent.endAngle, ent.ccw); ctx.stroke(); }
        } else if (ent.type === 'leader') {
            const s1 = worldToScreen(ent.p1.e, ent.p1.n);
            const s2 = worldToScreen(ent.p2.e, ent.p2.n);
            ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); const _ll = txtMode === 'auto' ? Math.max(3, txtHeightM * scale * 2.3) : 28; ctx.lineTo(s2.x + _ll, s2.y); ctx.stroke();
            drawLabel(ent.text, s2.x + _ll + 4, s2.y + 4, lblPx(11), col, 0);
        } else if (ent.type === 'text') {
            const _sf = window.SC_fontFamily; if (ent.font && window.SC_textFonts) { const _f = window.SC_textFonts.find(f => f[0] === ent.font); if (_f) window.SC_fontFamily = _f[2]; }
            const s = worldToScreen(ent.e, ent.n);
            const tpx = ent.h ? (txtMode === 'auto' ? ent.h * scale : Math.max(9, Math.min(26, ent.h * scale))) : lblPx(12); let tx = s.x, ty = s.y;
            // v257 (18): the justification offset is applied ONCE, inside drawLabel, with the width that is actually drawn (Hershey or
            // measured, times the width factor). It used to be applied here too, at Arial metrics, so a right text moved two widths and a
            // centre text moved one width too far. The export was already right and is unchanged.
            { const _tm = txtMode; if (ent.idLabel) txtMode = 'auto'; // ID labels are normal drawing text: always drawing scale
              const _tp = ent.idLabel && ent.h ? ent.h * scale : tpx, _ln = String(ent.text == null ? '' : ent.text).split('\n');
              _ln.forEach((t, i) => { const a = ent.angle || 0, d = i * _tp * 1.25; drawLabel(t, tx + Math.sin(a) * d, ty + Math.cos(a) * d, _tp, col, a); });
              txtMode = _tm; }
            window.SC_fontFamily = _sf;
        }
    });
    if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }
    // Lowest priority: point name labels (drawn last, first to declutter)
    const _tm2 = txtMode; // point name labels follow the text mode: Auto = world size (height x zoom), Fixed Pixels = the Size (px) typed in Label Fields
    ptLabelQueue.forEach(q => {
        const cfgL = window.SC_ptLabelCfg ? window.SC_ptLabelCfg() : null, px = txtMode === 'auto' ? ((cfgL && cfgL.wh) || 0.15) * scale : (cfgL ? cfgL.px : 11), lh = px * ((cfgL && cfgL.ls) || 1.2), L = q.lines.filter(l => l.t);
        if (!L.length) return;
        if (txtMode === 'auto') { if (px > 3000) return; if (px < 3) { const bw = Math.max(1, Math.max.apply(null, L.map(l => l.t.length)) * px * 0.6), bh = lh * L.length; ctx.save(); ctx.strokeStyle = L[0].col; ctx.globalAlpha = 0.8; ctx.lineWidth = 1; ctx.strokeRect(q.x, q.y + 4, bw, bh); ctx.restore(); return; } }
        ctx.font = ((cfgL && cfgL.bold === false) ? '' : 'bold ') + px + 'px ' + (window.SC_fontFamily || 'Arial');
        const qx = q.x + ((cfgL && cfgL.ox) || 0), qy = q.y + ((cfgL && cfgL.oy) || 0);
        let w = 0; L.forEach(l => { w = Math.max(w, ctx.measureText(l.t).width); });
        const top = qy + 4, r = { x0: qx - 3, y0: top - 3, x1: qx + w + 3, y1: top + lh * L.length + 3 };
        if (txtDeclutter && txtMode !== 'auto') for (let i = 0; i < labelRects.length; i++) { const o = labelRects[i]; if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return; }
        ctx.textAlign = 'left'; ctx.direction = 'ltr';
        L.forEach((l, i) => { ctx.fillStyle = l.col; ctx.fillText(l.t, qx, top + lh * (i + 1) - px * 0.2); });
        labelRects.push(r); window.SC_hitRects.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, ent: q.ent });
    });
    txtMode = _tm2;

    if (stepPoints.length > 0) {
        ctx.strokeStyle = '#ff7b72';
        ctx.lineWidth = SC_LW(1.5);
        ctx.setLineDash(new Array(5, 5));
        ctx.beginPath();
        stepPoints.forEach((p, i) => {
            const s = worldToScreen(p.e, p.n);
            if (i === 0) ctx.moveTo(s.x, s.y);
            else ctx.lineTo(s.x, s.y);
        });
        const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
        ctx.lineTo(sc.x, sc.y);
        ctx.stroke();
        ctx.setLineDash(new Array());
        // Live auxiliary parameters while drafting (FastView 3.3.5: length + angle on the temp segment)
        const lp = stepPoints.at(-1);
        const dE = cursorWorld.e - lp.e, dN = cursorWorld.n - lp.n;
        const dist = Math.hypot(dE, dN);
        if (dist > 1e-9 && showCrosshair) {
            let az = Math.atan2(dE, dN) * 180 / Math.PI;
            if (az < 0) az += 360;
            const txt = dist.toFixed(3) + 'm  \u2220' + az.toFixed(2) + '\u00B0';
            /* v3535 (owner: distance text too thin/small on screen): the label now takes the drawing's own text height at
               the current zoom (txtHeightM x scale, the same value the labels use), so it grows and shrinks with the drawing
               and travels with the point it measures. The floor is 9 px and the ceiling 44 px, so the label is the drawing's own size at any zoom, never a fixed screen label. */
            const _dfs = Math.max(9, Math.min(44, Math.round((typeof txtHeightM === 'number' && txtHeightM > 0 ? txtHeightM : 2) * scale)));
            const _dbh = Math.round(_dfs * 1.5);
            ctx.font = 'bold ' + _dfs + 'px Arial';
            const tw = ctx.measureText(txt).width;
            ctx.fillStyle = 'rgba(13,17,23,0.85)';
            ctx.fillRect(sc.x + 14, sc.y - _dbh - 12, tw + 10, _dbh);
            ctx.fillStyle = '#ff7b72';
            ctx.fillText(txt, sc.x + 19, sc.y - 12 - Math.round(_dfs * 0.3));
        }
    }

    // ID tags: collision-aware. The ID line always tries to draw; the E/N detail
    // lines draw only when all three lines fit without overlapping anything
    // (real apps show the point name, details on tap/zoom - never overlapping text).
    idTags.forEach(tag => {
        const s = worldToScreen(tag.e, tag.n);
        drawPointSymbol(s.x, s.y, '#3fb950');
        const idLine = tag.label;
        const eLine = `E: ${tag.e.toFixed(PRECISION)}`;
        const nLine = `N: ${tag.n.toFixed(PRECISION)}`;
        const x = s.x + 9, y = s.y + 10; // baseline of the bottom (N) line
        const canFit = (txt, yy) => {
            ctx.font = 'bold 11px ' + (window.SC_fontMono || 'monospace');
            const w = ctx.measureText(txt).width, h = 13;
            const r = { x0: x - 3, y0: yy - h - 2, x1: x + w + 3, y1: yy + 2 }; // 3px padding: labels never touch
            for (let i = 0; i < labelRects.length; i++) {
                const o = labelRects[i];
                if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return null;
            }
            return r;
        };
        const rId = canFit(idLine, y - 24), rE = canFit(eLine, y - 12), rN = canFit(nLine, y);
        ctx.font = 'bold 11px ' + (window.SC_fontMono || 'monospace');
        if (rId && rE && rN) {
            ctx.fillStyle = '#ffd54f'; ctx.fillText(idLine, x, y - 24); labelRects.push(rId);
            ctx.fillStyle = '#3fb950'; ctx.fillText(eLine, x, y - 12); labelRects.push(rE);
            ctx.fillText(nLine, x, y); labelRects.push(rN);
        } else if (rId) {
            ctx.fillStyle = '#ffd54f'; ctx.fillText(idLine, x, y - 24); labelRects.push(rId);
        }
    });

    if (showCrosshair && activeTool !== 'pan' && activeTool !== 'select') {
        const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
        ctx.strokeStyle = activeSnap ? '#3fb950' : '#ffd54f';
        ctx.lineWidth = SC_LW(0.8);
        ctx.beginPath();
        ctx.moveTo(sc.x - 18, sc.y); ctx.lineTo(sc.x + 18, sc.y);
        ctx.moveTo(sc.x, sc.y - 18); ctx.lineTo(sc.x, sc.y + 18);
        ctx.stroke();

        if (activeSnap) {
            ctx.strokeRect(sc.x - 7, sc.y - 7, 14, 14);
            ctx.fillStyle = '#3fb950';
            ctx.font = 'bold 13px Arial';
            const sTxt = String(activeSnap.type), sW = ctx.measureText(sTxt).width;
            ctx.fillStyle = 'rgba(13,17,23,0.85)'; ctx.fillRect(sc.x + 9, sc.y - 24, sW + 8, 17);
            ctx.fillStyle = '#3fb950'; ctx.fillText(sTxt, sc.x + 13, sc.y - 11);
        }
    }
    /* v3513: the DIST/ID readouts paint through these hooks at the end of every base frame (see js/idinfo.js). */
    try { const _h = window.SC_afterRender; if (_h && _h.length) for (let _i = 0; _i < _h.length; _i++) { try { _h[_i](); } catch (_) {} } } catch (_) {}
}
// =========================================================================
// [END CORE PART 2]
// =========================================================================
function deleteIdTagAt(worldPt) {
    const tol = 25 / scale;
    for (let i = idTags.length - 1; i >= 0; i--) {
        const tag = idTags.at(i);
        if (Math.hypot(tag.e - worldPt.e, tag.n - worldPt.n) < tol) {
            idTags.splice(i, 1);
            cmdPrompt.innerText = 'ID POINT TAG DELETED';
            render();
            return true;
        }
    }
    return false;
}

canvas.addEventListener('touchstart', e => {
    lastTouchTime = Date.now();
    closeDropdowns();
    if (e.touches.length === 1) {
        const t = e.touches.item(0);
        if (activeTool === 'pan') {
            isDragging = true;
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            const w = screenToWorld(t.clientX, t.clientY);
            updateLiveCoords(w.e, w.n, w.z);
        } else {
            showCrosshair = true;
            const targetY = t.clientY - scFingerOff();
            activeSnap = findAutoSnap(t.clientX, targetY);
            cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(t.clientX, targetY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
            updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
            snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING');
            render();
        }
    } else if (e.touches.length === 2) {
        isDragging = false;
        showCrosshair = false;
        const t0 = e.touches.item(0);
        const t1 = e.touches.item(1);
        initialPinchDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        initialScale = scale;
    }
});

canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1) {
        const t = e.touches.item(0);
        if (activeTool === 'pan' && isDragging) {
            offsetX += (t.clientX - lastTouchX);
            offsetY += (t.clientY - lastTouchY);
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            const w = screenToWorld(t.clientX, t.clientY);
            updateLiveCoords(w.e, w.n, w.z);
            render();
        } else if (activeTool !== 'pan') {
            showCrosshair = true;
            const targetY = t.clientY - scFingerOff();
            activeSnap = findAutoSnap(t.clientX, targetY);
            cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(t.clientX, targetY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
            updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
            snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING');
            render();
        }
    } else if (e.touches.length === 2 && initialPinchDist) {
        const t0 = e.touches.item(0);
        const t1 = e.touches.item(1);
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const cx = (t0.clientX + t1.clientX) / 2;
        const cy = (t0.clientY + t1.clientY) / 2;
        const wBefore = screenToWorld(cx, cy);
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, initialScale * (dist / initialPinchDist)));
        const sAfter = worldToScreen(wBefore.e, wBefore.n);
        offsetX += (cx - sAfter.x);
        offsetY += (cy - sAfter.y);
        render();
    }
});

canvas.addEventListener('touchend', () => {
    if (window.SC_skipTap) { window.SC_skipTap = false; showCrosshair = false; render(); return; } // precision drag release (js/precise.js)
    if (isDragging) { isDragging = false; return; }
    if (showCrosshair && activeTool !== 'pan') {
        if (activeTool === 'idPoint') {
            if (window.SC_idPick) window.SC_idPick(cursorWorld, activeSnap); else {
            const lbl = activeSnap ? activeSnap.id : ('ID_' + (idTags.length + 1));
            idTags.push({ label: lbl, e: cursorWorld.e, n: cursorWorld.n, z: cursorWorld.z });
            cmdPrompt.innerText = 'ID PINNED (Use EDIT -> Delete to remove)'; }
        } else if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)(cursorWorld);
        }
        showCrosshair = false;
        activeSnap = null;
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        render();
    }
    initialPinchDist = null;
});

// =========================================================================
// MOUSE SUPPORT (desktop testing / stylus) - mirrors the touch logic
// =========================================================================
let lastTouchTime = 0;
// Compatibility mouse events fire AFTER touchend (also after a long hold with the loupe): measure the 700ms guard from the
// END of the touch, not only from its start, or a held pick is registered twice (hold-release = base AND destination).
['touchmove', 'touchend', 'touchcancel'].forEach(ev => canvas.addEventListener(ev, () => { lastTouchTime = Date.now(); }, true));
let isMouseDragging = false;
let mouseDownOnTool = false;

canvas.addEventListener('mousedown', e => {
    if (Date.now() - lastTouchTime < 700) return;
    // v300 (Main 07:40): with Pan lit (window.SC_panOn) a LEFT drag on the canvas pans the view, and the middle button
    // pans from any tool. Before this the drag only panned when activeTool === 'pan', which the resting Pan button never set.
    const _panDrag = (e.button === 0 && (activeTool === 'pan' || !!window.SC_panOn)) || e.button === 1;
    if (e.button !== 0 && !_panDrag) return;
    closeDropdowns();
    if (_panDrag) {
        isMouseDragging = true;
        lastTouchX = e.clientX;
        lastTouchY = e.clientY;
        const w = screenToWorld(e.clientX, e.clientY);
        updateLiveCoords(w.e, w.n, w.z);
    } else {
        mouseDownOnTool = true;
        showCrosshair = true;
        activeSnap = findAutoSnap(e.clientX, e.clientY);
        cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(e.clientX, e.clientY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
        updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING');
        render();
    }
});

canvas.addEventListener('mousemove', e => {
    if (Date.now() - lastTouchTime < 700) return;
    if (activeTool === 'pan' || isMouseDragging) {
        const w = screenToWorld(e.clientX, e.clientY);
        updateLiveCoords(w.e, w.n, w.z);
        if (isMouseDragging) {
            offsetX += (e.clientX - lastTouchX);
            offsetY += (e.clientY - lastTouchY);
            lastTouchX = e.clientX;
            lastTouchY = e.clientY;
            render();
        }
    } else {
        showCrosshair = true;
        activeSnap = findAutoSnap(e.clientX, e.clientY);
        cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(e.clientX, e.clientY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
        updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + activeSnap.type) : 'SNAP: SEARCHING');
        render();
    }
});

canvas.addEventListener('mouseup', e => {
    if (Date.now() - lastTouchTime < 700) return;
    if (isMouseDragging) { isMouseDragging = false; return; } // also the middle button ends its pan here
    if (e.button !== 0) return;
    if (mouseDownOnTool && showCrosshair && activeTool !== 'pan') {
        if (activeTool === 'idPoint') {
            if (window.SC_idPick) window.SC_idPick(cursorWorld, activeSnap); else {
            const lbl = activeSnap ? activeSnap.id : ('ID_' + (idTags.length + 1));
            idTags.push({ label: lbl, e: cursorWorld.e, n: cursorWorld.n, z: cursorWorld.z });
            cmdPrompt.innerText = 'ID PINNED (Use EDIT -> Delete to remove)'; }
        } else if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)(cursorWorld);
        }
        mouseDownOnTool = false;
        render();
    }
});

canvas.addEventListener('mouseleave', () => {
    isMouseDragging = false;
    mouseDownOnTool = false;
    if (activeTool !== 'pan') { showCrosshair = false; activeSnap = null; render(); }
});

canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const wBefore = screenToWorld(e.clientX, e.clientY);
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
    const sAfter = worldToScreen(wBefore.e, wBefore.n);
    offsetX += (e.clientX - sAfter.x);
    offsetY += (e.clientY - sAfter.y);
    render();
}, { passive: false });

function populateSnapMenu() {
    const grid = document.getElementById('gridSnap');
    if (!grid) return;
    const items = new Array(
        { k: 'node', t: 'Node (Point)' },
        { k: 'end', t: 'Endpoint' },
        { k: 'mid', t: 'Midpoint' },
        { k: 'cen', t: 'Center' },
        { k: 'int', t: 'Intersection' },
        { k: 'quad', t: 'Quadrant (Circle)' },
        { k: 'per', t: 'Perpendicular' },
        { k: 'tan', t: 'Tangent (Circle)' },
        { k: 'near', t: 'Nearest on Line' }
    );
    grid.innerHTML = '';
    items.forEach(it => {
        const btn = document.createElement('div');
        btn.className = 'drop-btn' + (snapConfig[it.k] === false ? '' : ' on');
        btn.innerText = it.t;
        btn.onclick = () => {
            snapConfig.enabled = true;
            const cur = Reflect.get(snapConfig, it.k);
            Reflect.set(snapConfig, it.k, !cur);
            btn.classList.toggle('on', !cur);
            snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        };
        grid.appendChild(btn);
    });
}

function toggleDropdown(id) {
    const el = document.getElementById(id);
    const isOpen = (el.style.display === 'block');
    closeDropdowns();
    if (!isOpen) el.style.display = 'block';
}

function closeDropdowns() {
    document.querySelectorAll('.sub-dropdown').forEach(d => d.style.display = 'none');
}

// Leaving a command (Cancel, Esc, another tool, Pan) never throws away drawn work:
// a polyline with 2+ picked vertices is kept as a polyline.
function SC_keepPending() {
    if (window.__scKeeping) return; window.__scKeeping = true;
    try {
        if (activeTool === 'pline' && stepPoints.length >= 2 && toolHandlers.has('pline_finish')) {
            const n = stepPoints.length;
            toolHandlers.get('pline_finish')();
            stepPoints = new Array();
            cmdPrompt.innerText = 'POLYLINE KEPT (' + n + ' pts)';
        }
    } catch (e) {} finally { window.__scKeeping = false; }
}
window.SC_keepPending = SC_keepPending;

function activateTool(toolName, promptText) {
    SC_keepPending();
    closeDropdowns();
    activeTool = toolName;
    stepPoints = new Array();
    btnFinish.style.display = 'none';
    btnCancel.style.display = 'inline-block';
    cmdPrompt.innerText = promptText || ('COMMAND: ' + String(toolName).replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase() + '. Tap on the drawing (Cancel to exit)');
    render();
}

function setPanMode() {
    const _kept = (activeTool === 'pline' && stepPoints.length >= 2);
    SC_keepPending();
    closeDropdowns();
    activeTool = 'pan';
    stepPoints = new Array();
    showCrosshair = false;
    btnFinish.style.display = 'none';
    btnCancel.style.display = 'none';
    const _done = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|CANNOT)/.test(cmdPrompt.innerText || '');
    if (!_done || _kept)     cmdPrompt.innerText = _kept ? 'POLYLINE KEPT. MODE: PAN & ZOOM' : 'MODE: PAN & ZOOM';
    render();
}

function finishActiveCommand() {
    if (toolHandlers.has(activeTool + '_finish')) {
        const wasK = window.__scKeeping; window.__scKeeping = true;
        let r;
        try { r = toolHandlers.get(activeTool + '_finish')(); } finally { window.__scKeeping = wasK; }
        if (r === false) { render(); return; } // finish refused (e.g. too few points): keep the picked points and stay armed
    }
    btnFinish.style.display = 'none';
    stepPoints = new Array();
    render();
}

function openDynamicModal(key) {
    if (modalHandlers.has(key)) {
        modalHandlers.get(key)();
    } else {
        showModal('Module Loading', '<div class="res-box">Please load io_data.js module first.</div><div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>');
    }
}

function showModal(title, htmlContent) {
    const _mt = document.getElementById('modalTitle');
    _mt.innerText = title;
    { const _ar = (window.SC_arLabel ? SC_arLabel(title) : '') || (window.SC_AR && SC_AR[title]) || '';
      if (_ar && /[A-Za-z]/.test(title)) { _mt.setAttribute('data-ar', _ar); _mt.setAttribute('data-no-i18n', '1'); }
      else { _mt.removeAttribute('data-ar'); _mt.removeAttribute('data-no-i18n'); } }
    document.getElementById('modalBody').innerHTML = htmlContent;
    { const _um = document.getElementById('universalModal'); _um.style.display = 'block'; _um.classList.remove('sc-export'); } // v273: the export modal re-adds its own class
}

function closeModal() {
    document.getElementById('universalModal').style.display = 'none';
    try { const cb = document.getElementById('calcOutBox'); if (cb) cb.removeAttribute('id'); } catch (_) {}
}


// v257 (16): EXPORT fill, one helper. The screen fills a hatched entity with SC_drawHatch below; SVG, PNG and PDF read this
// so a filled area is never blank in an export. Solid fill = the same 0.9 alpha the screen uses. A patterned fill exports as the
// same 0.35 translucent fill the screen itself falls back to when its stripes are too dense to draw, so it is never blank either.
// Returns null for an entity with no fill. Loops are world coordinates: outer loop first, then ent.hl islands (even-odd).
window.SC_hatchFill = function (ent) {
    const h = ent && ent.hatch; if (!h) return null;
    const loops = [];
    if (ent.pts && ent.pts.length > 1) loops.push(ent.pts);
    (ent.hl || []).forEach(L => { if (L && L.length > 1) loops.push(L); });
    if (!loops.length) return null;
    return { solid: !!h.s, alpha: h.s ? 0.9 : 0.35, loops: loops };
};

// v184: HATCH fill (solid or pattern lines) for imported DWG hatches. ent.hatch = {s:1} or {l:[{a,ox,oy,sp}]}; ent.hl = extra loops (islands, even-odd).
// v257 (16): the pattern is GENERATED ONCE, here. A renderer hands in its own frame (px per world unit, its origin, its view box in its
// own pixels) and gets back segments, dots, circles and triangles in WORLD coordinates. The screen, SVG, PNG and PDF therefore draw the
// identical pattern; only the frame differs. The screen's own pixels are unchanged - its frame is the same screen space it always used.
/* v3549: cached hatch plan - see the same change in b1.js. The plan is a pure function of the entity's hatch data and
   the frame it is drawn in; it is kept per entity under a frame+revision key so an edit to another entity reuses it. */
window.__scHatchRev = new WeakMap();
window.SC_hatchBump = function (ent) { try { if (ent) window.__scHatchRev.set(ent, (window.__scHatchRev.get(ent) || 0) + 1); } catch (_) { } };
const _scHatchRaw = function (ent, F) {
    const h = ent && ent.hatch; if (!h) return null;
    if (h.s) return { solid: true, alpha: 0.9 };
    const scale = F.px, offsetX = F.ox, offsetY = F.oy, x0 = F.x0, y0 = F.y0, x1 = F.x1, y1 = F.y1;
    const segs = [], dots = [], circles = [], tris = [];
    const W = (sx, sy) => ({ e: (sx - offsetX) / scale, n: (offsetY - sy) / scale });
    const pushSeg = (ax, ay, bx, by) => { const a = W(ax, ay), b = W(bx, by); segs.push(a.e, a.n, b.e, b.n); };
    const pushDot = (sx, sy) => { const a = W(sx, sy); dots.push(a.e, a.n); };
    if (h.F && h.F.length) { // AR-CONC: the real pattern, every family with origin, angle, offset and dash array (zero dash = dot)
        const wx0 = (x0 - offsetX) / scale, wx1 = (x1 - offsetX) / scale, wy0 = (offsetY - y1) / scale, wy1 = (offsetY - y0) / scale;
        const cr = [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]]; const plan = []; let total = 0, ok = true;
        for (const Fm of h.F) {
            const ux = Math.cos(Fm.a), uy = Math.sin(Fm.a), nx = -uy, ny = ux; const P = Fm.d.reduce((s, v) => s + Math.abs(v), 0);
            const pd = Fm.dx * nx + Fm.dy * ny; Fm.pd = pd; if ((!(P > 0) && Fm.d.length) || !pd || (P > 0 && P * scale < 1.5) || Math.abs(pd) * scale < 1.5) { ok = false; break; }
            const pr = cr.map(q => (q[0] - Fm.ox) * nx + (q[1] - Fm.oy) * ny); const lo = Math.min(...pr), hi = Math.max(...pr);
            const k0 = Math.ceil(Math.min(lo / pd, hi / pd)), k1 = Math.floor(Math.max(lo / pd, hi / pd));
            const span = Math.hypot(wx1 - wx0, wy1 - wy0); total += (k1 - k0 + 1) * (P > 0 ? (span / P + 1) * Fm.d.length : 1); if (total > 90000) { ok = false; break; }
            plan.push({ Fm, ux, uy, P, k0, k1 });
        }
        if (!ok) return { fallback: true, alpha: 0.35 };
        for (const p of plan) for (let k = p.k0; k <= p.k1; k++) {
            const bx = p.Fm.ox + k * p.Fm.dx, by = p.Fm.oy + k * p.Fm.dy;
            const ts = cr.map(q => (q[0] - bx) * p.ux + (q[1] - by) * p.uy); const tmin = Math.min(...ts), tmax = Math.max(...ts);
            if (!(p.P > 0)) { pushSeg(offsetX + (bx + p.ux * tmin) * scale, offsetY - (by + p.uy * tmin) * scale, offsetX + (bx + p.ux * tmax) * scale, offsetY - (by + p.uy * tmax) * scale); continue; }
            for (let t = Math.floor(tmin / p.P) * p.P; t < tmax; t += p.P) { let tt = t; for (const dv of p.Fm.d) {
                if (dv > 0) pushSeg(offsetX + (bx + p.ux * tt) * scale, offsetY - (by + p.uy * tt) * scale, offsetX + (bx + p.ux * (tt + dv)) * scale, offsetY - (by + p.uy * (tt + dv)) * scale);
                else if (dv === 0) pushDot(offsetX + (bx + p.ux * tt) * scale, offsetY - (by + p.uy * tt) * scale);
                tt += Math.abs(dv); } }
        }
        return { segs: segs, dots: dots, alpha: 0.85, lw: 1 / scale, dotR: 0.6 / scale };
    }
    if (h.k === 'conc' && h.l && h.l[0]) { // AR-CONC: small scattered dots plus short triangle ticks (AutoCAD look), not crossing lines
        const cell = h.l[0].sp * 0.5, cpx = cell * scale;
        if (cpx < 3) return { fallback: true, alpha: 0.35 };
        const wx0 = (x0 - offsetX) / scale, wx1 = (x1 - offsetX) / scale, wy0 = (offsetY - y1) / scale, wy1 = (offsetY - y0) / scale;
        const i0 = Math.floor(wx0 / cell), i1 = Math.ceil(wx1 / cell), j0 = Math.floor(wy0 / cell), j1 = Math.ceil(wy1 / cell);
        if ((i1 - i0) * (j1 - j0) > 40000) return { circles: circles, tris: tris, alpha: 1, lw: 1.5 / scale };
        const hs = (i, j, k) => { let x = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; };
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
            const sx = offsetX + (i + hs(i, j, 1)) * cell * scale, sy = offsetY - (j + hs(i, j, 2)) * cell * scale;
            if (hs(i, j, 3) < 0.34) { const r = Math.max(0.8, Math.min(cpx * 0.05, 1 * scale * 0.5 + 0.8)); const a = W(sx, sy); circles.push(a.e, a.n, r / scale); }
            else if (hs(i, j, 3) < 0.5) { const t = Math.max(2.5, cpx * 0.16), a2 = hs(i, j, 4) * 6.2832; const p1 = W(sx + Math.cos(a2) * t, sy + Math.sin(a2) * t), p2 = W(sx + Math.cos(a2 + 2.094) * t, sy + Math.sin(a2 + 2.094) * t), p3 = W(sx + Math.cos(a2 + 4.189) * t, sy + Math.sin(a2 + 4.189) * t); tris.push(p1.e, p1.n, p2.e, p2.n, p3.e, p3.n); }
        }
        return { circles: circles, tris: tris, alpha: 1, lw: 1.5 / scale };
    }
    let dense = false;
    (h.l || []).forEach(L => {
        const spx = L.sp * scale; const ux = Math.cos(L.a), uy = -Math.sin(L.a), nx = -uy, ny = ux; // screen dir and normal
        if (spx < 2.5) { dense = true; return; }
        const o = { x: offsetX + L.ox * scale, y: offsetY - L.oy * scale }; const ob = o.x * nx + o.y * ny;
        const cs = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(c => c[0] * nx + c[1] * ny); const lo = Math.min(...cs), hi = Math.max(...cs);
        const k0 = Math.ceil((lo - ob) / spx), k1 = Math.floor((hi - ob) / spx); if (k1 - k0 > 600) return;
        const ext = Math.hypot(x1 - x0, y1 - y0) + 10, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        for (let k = k0; k <= k1; k++) { const d = ob + k * spx; const px = nx * d, py = ny * d; const t = (cx * ux + cy * uy); pushSeg(px + ux * t - ux * ext, py + uy * t - uy * ext, px + ux * t + ux * ext, py + uy * t + uy * ext); }
    });
    if (!segs.length && dense) return { fallback: true, alpha: 0.35 };
    return { segs: segs, dots: dots, alpha: 1, lw: 1.5 / scale, dense: dense };
};

window.SC_hatchPlan = function (ent, F) {
    try {
        if (!ent) return null;
        const sig = F.px + '|' + F.ox + '|' + F.oy + '|' + F.x0 + '|' + F.y0 + '|' + F.x1 + '|' + F.y1 + '|' + ((window.__scHatchRev && window.__scHatchRev.get(ent)) || 0);
        let cc = window.__scHatchCache; if (!cc) cc = window.__scHatchCache = new WeakMap();
        const hit = cc.get(ent);
        if (hit && hit.sig === sig) return hit.plan;
        const plan = _scHatchRaw(ent, F);
        cc.set(ent, { sig: sig, plan: plan });
        return plan;
    } catch (_) { return _scHatchRaw(ent, F); }
};
function SC_drawHatch(ent, col) {
    const h = ent.hatch; if (!h) return;
    const P = ent.pts; let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
    const path = new Path2D(); const addLoop = pts => { pts.forEach((p, i) => { const s = worldToScreen(p.e, p.n); if (s.x < x0) x0 = s.x; if (s.x > x1) x1 = s.x; if (s.y < y0) y0 = s.y; if (s.y > y1) y1 = s.y; if (i) path.lineTo(s.x, s.y); else path.moveTo(s.x, s.y); }); path.closePath(); };
    addLoop(P); (ent.hl || []).forEach(addLoop);
    if (x1 < 0 || y1 < 0 || x0 > width || y0 > height || (x1 - x0) < 1 && (y1 - y0) < 1) return;
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col;
    if (h.s) { ctx.globalAlpha = 0.9; ctx.fill(path, 'evenodd'); ctx.restore(); return; }
    ctx.clip(path, 'evenodd');
    const pl = window.SC_hatchPlan(ent, { px: scale, ox: offsetX, oy: offsetY, x0: x0, y0: y0, x1: x1, y1: y1 });
    if (!pl || pl.fallback) { ctx.globalAlpha = 0.35; ctx.fill(path, 'evenodd'); ctx.restore(); return; }
    ctx.lineWidth = pl.lw * scale;
    if (pl.dense) { ctx.globalAlpha = 0.35; ctx.fill(path, 'evenodd'); ctx.globalAlpha = 0.85; } else ctx.globalAlpha = pl.alpha;
    if (pl.segs && pl.segs.length) { const p2 = new Path2D(); for (let i = 0; i < pl.segs.length; i += 4) { const a = worldToScreen(pl.segs[i], pl.segs[i + 1]), b = worldToScreen(pl.segs[i + 2], pl.segs[i + 3]); p2.moveTo(a.x, a.y); p2.lineTo(b.x, b.y); } ctx.stroke(p2); }
    if (pl.dots && pl.dots.length) { const dr = (pl.dotR || 0.6 / scale) * scale; for (let i = 0; i < pl.dots.length; i += 2) { const a = worldToScreen(pl.dots[i], pl.dots[i + 1]); ctx.fillRect(a.x - dr, a.y - dr, dr * 2, dr * 2); } }
    if (pl.circles && pl.circles.length) { ctx.beginPath(); for (let i = 0; i < pl.circles.length; i += 3) { const a = worldToScreen(pl.circles[i], pl.circles[i + 1]); const r = pl.circles[i + 2] * scale; ctx.moveTo(a.x + r, a.y); ctx.arc(a.x, a.y, r, 0, 6.2832); } ctx.fill(); }
    if (pl.tris && pl.tris.length) { const tp = new Path2D(); for (let i = 0; i < pl.tris.length; i += 6) { const a = worldToScreen(pl.tris[i], pl.tris[i + 1]), b = worldToScreen(pl.tris[i + 2], pl.tris[i + 3]), c = worldToScreen(pl.tris[i + 4], pl.tris[i + 5]); tp.moveTo(a.x, a.y); tp.lineTo(b.x, b.y); tp.lineTo(c.x, c.y); tp.closePath(); } ctx.stroke(tp); }
    ctx.restore();
}
function zoomExtents() {
    // v77: AutoCAD ZOOM Extents: every entity (points, lines, polylines, rects, circles, arcs, text, leaders) and ID tags,
    // fitted into the free drawing area (between the left column, the right dock and the top bar) with a small margin.
    let minE = Infinity, maxE = -Infinity, minN = Infinity, maxN = -Infinity, hasData = false;
    const expand = (e, n) => {
        if (!isFinite(e) || !isFinite(n)) return;
        hasData = true;
        if (e < minE) minE = e; if (e > maxE) maxE = e;
        if (n < minN) minN = n; if (n > maxN) maxN = n;
    };
    entities.forEach(ent => {
        if (ent.type === 'point' || ent.type === 'text') expand(ent.e, ent.n);
        else if (ent.type === 'line' || ent.type === 'leader') { expand(ent.p1.e, ent.p1.n); expand(ent.p2.e, ent.p2.n); }
        else if (ent.type === 'pline' || ent.type === 'rect') ent.pts.forEach(p => expand(p.e, p.n));
        else if (ent.type === 'circle' || ent.type === 'arc') { expand(ent.center.e - ent.radius, ent.center.n - ent.radius); expand(ent.center.e + ent.radius, ent.center.n + ent.radius); }
    });
    if (typeof idTags !== 'undefined') idTags.forEach(t => expand(t.e, t.n));
    // v93: after a big DWG import the first views fit the MAIN drawing (stray far-away items would shrink it to dots); Zoom All later shows everything
    try { const z = window.SC_zoomClip; if (z && Date.now() < z.until) { minE = z.minE; maxE = z.maxE; minN = z.minN; maxN = z.maxN; hasData = true; } } catch (e) {}
    // free area of the board (px)
    const L = 66, R = width - 78, T = (window.SC_notesTop || 104) + 8, B = height - 12;
    const aw = Math.max(80, R - L), ah = Math.max(80, B - T);
    // v284 (Main): Zoom All fills the SCREEN, not the narrow strip between the side bars. Fitting to aw/ah
    // left a wide drawing at 38% (240) / 59% (390) of the canvas width, which reads as a tiny drawing.
    // 0.92 leaves a 4% margin on each side and lands inside the 85-95% target in the longer direction.
    // v283+1 (review): the height budget is the FREE BAND between the top bar and the bottom bar, not the whole
    // canvas: a height-limited drawing ran off the canvas (1280x800: 81..817, 390x844: 71..848) and started
    // under the toolbar. The width still uses the whole screen (a wide drawing must not be a thin strip).
    const fw = Math.max(80, Math.round(width * 0.92)), fh = Math.max(80, Math.round((B - T) * 0.96));
    if (!hasData) { offsetX = width / 2; offsetY = height / 2; scale = 10; render(); return; }
    const spanE = maxE - minE, spanN = maxN - minN;
    if (!isFinite(spanE) || !isFinite(spanN) || Math.abs(minE) > 1e15 || Math.abs(maxE) > 1e15 || Math.abs(minN) > 1e15 || Math.abs(maxN) > 1e15) { offsetX = width / 2; offsetY = height / 2; scale = 10; render(); return; } // absurd extents cannot be fitted
    if (Math.max(spanE, spanN) < 0.5) {
        // a single point or a tiny drawing: keep a usable scale (AutoCAD keeps the view size), center it
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.max(scale, 20)));
    } else {
        const fit = Math.min(fw / Math.max(spanE, 1e-9), fh / Math.max(spanN, 1e-9));
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, fit));
    }
    offsetX = (L + R) / 2 - ((minE + maxE) / 2) * scale;
    offsetY = (T + B) / 2 + ((minN + maxN) / 2) * scale;
    render();
}

function cyclePrecision() {
    PRECISION = (typeof PRECISION !== 'number' || PRECISION >= 6 || PRECISION < 0) ? 0 : PRECISION + 1; // v263: 0,1,2,3,4,5,6 in order, then back to 0 (display only)
    const btn = document.getElementById('btnPrec');
    if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
    try { if (window.SC_setPref) window.SC_setPref('precision', PRECISION); } catch (_) { } // the user's choice survives a reload (same key the Settings chips write)
    render();
}

populateSnapMenu();
resizeCanvas();
// =========================================================================
// [END OF core.js]
// =========================================================================

// ---------------------------------------------------------------------------
// v75: Arabic-Indic / Persian digits and Arabic separators typed on a phone keyboard are converted to ASCII
// in every text field and textarea (typing and paste), so no parser ever sees them.
// ---------------------------------------------------------------------------
(function () {
    const MAP = c => { const x = c.charCodeAt(0); return x >= 0x660 && x <= 0x669 ? String(x - 0x660) : String(x - 0x6F0); };
    window.SC_normDigits = function (s, numericLike) {
        s = String(s == null ? '' : s).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, MAP);
        if (numericLike === false) return s;
        if (/^[\s\d.,\u066B\u066C\u060C+\-eE;:]*$/.test(s)) s = s.replace(/\u066B/g, '.').replace(/[\u066C\u060C]/g, ',');
        return s;
    };
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
        if (el.tagName === 'INPUT' && !/^(text|tel|search|)$/.test(el.type || '')) return;
        const v = el.value;
        if (!/[\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C]/.test(v)) return;
        const nv = window.SC_normDigits(v);
        if (nv === v) return;
        let a = null, b = null; try { a = el.selectionStart; b = el.selectionEnd; } catch (x) {}
        el.value = nv;
        try { if (a != null) el.setSelectionRange(a, b); } catch (x) {}
    }, true);
})();
