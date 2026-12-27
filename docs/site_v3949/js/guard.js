// StakeCAD Survey - IMPORT DUPLICATE GUARD (js/guard.js). ADDITIVE.
// After any import path runs, points with the same E, N (1 mm), Z, name and code as an
// existing point (or as an earlier point of the same import) are removed and
// the count is reported. Existing points are never touched.
(function () {
    let timer = 0, base = 0, seen = null, seenL = null, skipped = 0, lskip = 0, until = 0, lastMove = 0, tickN = 0;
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
    const sameGeom = (a, b) => {
        if (!a || !b || a.type !== b.type || String(a.layer == null ? '' : a.layer) !== String(b.layer == null ? '' : b.layer) || !!a.closed !== !!b.closed) return false;
        if (a.type === 'line') return Math.abs(a.p1.e - b.p1.e) < 0.001 && Math.abs(a.p1.n - b.p1.n) < 0.001 && Math.abs(a.p2.e - b.p2.e) < 0.001 && Math.abs(a.p2.n - b.p2.n) < 0.001;
        const A = a.pts || [], B = b.pts || [];
        if (A.length !== B.length || !A.length) return false;
        for (let k = 0; k < A.length; k++) if (Math.abs(A[k].e - B[k].e) > 0.001 || Math.abs(A[k].n - B[k].n) > 0.001) return false;
        return true;
    };
    function arm() {
        base = entities.length; skipped = 0; lskip = 0; until = Date.now() + 15000; lastMove = Date.now();
        seen = new Set(); seenL = new Map();
        entities.forEach(x => { if (x.type === 'point') seen.add(key(x)); else { const g = gsig(x); if (g) { const a = seenL.get(g); if (a) a.push(x); else seenL.set(g, [x]); } } });
        if (!timer) timer = setInterval(tick, 250);
    }
    function tick() {
        tickN++;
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
            try { render(); } catch (e) {}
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
    // speed: an exact completion signal for the DWG path. Resolves after at least one full guard tick has run since the
    // call, so the caller can repeat until a tick passes with no removal: that tick is proof the import has settled,
    // instead of a fixed 1000 ms timer. No removal logic is changed and nothing is skipped.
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
