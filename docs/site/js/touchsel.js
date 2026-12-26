// ============================================================================
// SurveyCAD Pro - TOUCH SELECTION SYSTEM (js/touchsel.js) - Phase 4
// A plain touch is now SELECTION, never a point:
//   - tap an item   -> select it (highlight + grips) + quick-actions menu
//   - drag on empty -> window (rectangle) selection
//   - two-finger move -> pan (pinch zoom unchanged)
// Points are created ONLY by the point drawing command. Drawing commands
// return to select mode when they complete (polyline on FINISH/CANCEL).
// A floating UNDO button appears whenever there is something to undo.
// ADDITIVE: original tools/handlers untouched; this wraps entry/exit points.
// ============================================================================
(function () {
    // ---------- mode ----------
    // PAN is the resting tool. Select (window/crossing drag) is a separate, explicit tool.
    function enterSelectMode(msg, opt) {
        if (!/continues by itself/.test(msg || '')) window.SC_pendingOp = null;
        if (window.SC_keepPending) window.SC_keepPending();
        window.SC_dragMode = (opt && opt.window) ? 'window' : 'pan';
        closeDropdowns();
        activeTool = 'select';
        stepPoints = new Array();
        showCrosshair = false;
        btnFinish.style.display = 'none';
        btnCancel.style.display = 'none';
        if (window.SC_hideOptBar) window.SC_hideOptBar();
        // v266 (Main 08:12): a finished command's message must stay readable. The old rule was a whitelist of result
        // words, so any message it did not list (PROJECTED ... Offset=, No parcel inside the outer parcel at tap, and
        // every future one) was wiped by the PAN hint in the same call and the user never saw why nothing happened.
        // Now a line that is not a hint and not an in-progress step is kept as it is.
        {
            const _cur = (cmdPrompt.innerText || '').trim();
            const HINT = /^(PAN:|SELECT:|SNAP:|MODE:|Options hidden|Type a command|READY)/i;
            const STEP = /\[\s*\d+\s*\/\s*\d+\s*\]|then tap|continues by itself/i;
            const RESULT = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|CANNOT|Cannot|cannot|not possible|JOIN|Nothing|NOTHING|No |nothing|Invalid|STOPPED|FAILED|parallel|Tap closer|too large|is zero|Offset=|PROJECTED|STAKED|RESULT|FOUND|DIST 2D|DIST 3D)/;
            const _keep = _cur && !HINT.test(_cur) && !STEP.test(_cur) && RESULT.test(_cur);
            if (msg || !_keep) cmdPrompt.innerText = msg || 'PAN: drag to move the view. Tap an item to select it.';
        }
        if (/then tap|continues by itself/i.test(msg || '') && window.SC_cancelBar) window.SC_cancelBar();
        render();
    }
    window.SC_enterSelectMode = function (msg) { enterSelectMode(msg, { window: /window/i.test(msg || '') }); };
    window.SC_goPan = function () { window.SC_panOn = false; enterSelectMode(); };
    window.SC_goSelect = function () { window.SC_panOn = false; enterSelectMode('SELECT: drag RIGHT = WINDOW (blue, fully inside), drag LEFT = CROSSING (green dashed, touching). Tap = pick.', { window: true }); };
    // Edit-strip entry for Copy / Rotate / Mirror / Scale: AutoCAD asks for the objects first when nothing is selected.
    window.SC_selOp = function (tool, msg, name) {
        if (selectedIndices.size === 0) { window.SC_pendingOp = { tool: tool, msg: msg, name: name }; enterSelectMode(name + ': SELECT items (tap, or drag a window); ' + name + ' continues by itself', { window: true }); return; }
        window.SC_pendingOp = null;
        armTwoTap(tool, msg);
    };
    // Resting state for the command watcher: select is the new pan.
    window.SC_isResting = function () { return activeTool === 'select' || activeTool === 'pan'; };

    // PAN as a mode is retired: one-finger touch = selection, two-finger = pan.
    // The old setPanMode entry points (CANCEL button, menus) now land in select.
    const origSetPan = window.setPanMode;
    window.setPanMode = function () { enterSelectMode(); };

    // After a drawing command completes its geometry, go back to select mode.
    // Heuristic: handlers keep picks in stepPoints; a completed cycle empties it
    // (drawPoint never fills it -> one-shot). Polyline stays armed until FINISH.
    const KEEP_ARMED = new Set(['pline', 'select', 'selMove', 'selCopy']); // POINT is one-shot again (Main 12:55, Mando rule Nov 28: every command runs once; Copy is the only continuous one)
    const RETRY = new Set(['areaSub', 'areaMulti', 'areaBound', 'trimLine', 'extendLine', 'delete', 'moveItem', 'modPoint', 'offset']);
    function modalShown() { const m = document.getElementById('universalModal'); return !!(m && m.style.display === 'block'); }
    // Current layer (Layers panel): new drawn items land on it. Measure / area results keep their own layers.
    const DRAWSET = new Set(['point', 'line', 'pline', 'rect', 'rotRect', 'circle', 'circle2p', 'arc3p', 'arc', 'leader', 'text', 'textLine']);
    function applyCurLayer(n0, key) {
        const L = window.SC_curLayer || '0';
        if (!L || !DRAWSET.has(String(key).replace(/_finish$/, '')) || typeof layers === 'undefined' || !layers.has(L)) return;
        for (let i = n0; i < entities.length; i++) {
            const e = entities[i];
            if (!e || e.meas || /^(MEASURE|AREA)/.test(e.layer || '')) continue;
            e.layer = L;
        }
    }
    function wrapCompletion() {
        toolHandlers.forEach((fn, key) => {
            if (KEEP_ARMED.has(key)) return;
            if (key.endsWith('_finish')) {
                const base = key.slice(0, -7);
                toolHandlers.set(key, function (...a) {
                    const n0 = entities.length;
                    const r = fn(...a);
                    applyCurLayer(n0, key);
                    if (activeTool === base && r !== false) enterSelectMode(); // FINISH = Esc: end to resting (AutoCAD mobile); a handler returning false refused to finish and stays armed
                    return r;
                });
                return;
            }
            toolHandlers.set(key, function (pt) {
                const h0 = window.__scHist || 0, m0 = modalShown(), n0 = entities.length;
                fn(pt);
                applyCurLayer(n0, key);
                if (activeTool === key && stepPoints.length === 0) {
                    // Edit tools: a tap that missed / did nothing keeps the tool armed (retry), like AutoCAD.
                    if (RETRY.has(key) && (window.__scHist || 0) === h0 && !modalShown() && !m0) return;
                    const done = window.__scHist !== h0 && /DONE|TRIMMED|EXTENDED|CREATED|DELETED|MOVED|ADDED/.test(cmdPrompt.innerText) ? cmdPrompt.innerText : '';
                    enterSelectMode();
                    if (done) cmdPrompt.innerText = done; // keep the result message visible
                }
            });
        });
    }

    // ---------- grip points of an entity ----------
    function gripPoints(ent) {
        if (!ent) return [];
        if (ent.type === 'point' || ent.type === 'text') return [{ e: ent.e, n: ent.n }];
        if (ent.type === 'line' || ent.type === 'leader') return [ent.p1, ent.p2];
        if (ent.type === 'pline' || ent.type === 'rect') return ent.pts;
        if (ent.type === 'circle' || ent.type === 'arc') return [ent.center];
        return [];
    }

    function translateEntity(ent, de, dn) {
        if (ent.type === 'point' || ent.type === 'text') { ent.e += de; ent.n += dn; }
        else if (window.SC_moveEntity) { SC_moveEntity(ent, de, dn); }
        else { gripPoints(ent).forEach(p => { p.e += de; p.n += dn; }); }
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548: journal the moved entity
    }

    // ---------- quick actions menu ----------
    let qm = null;
    function hideQuickMenu() { if (qm) qm.style.display = 'none'; }
    window.SC_hideQuickMenu = hideQuickMenu;

    function showQuickMenu(clientX, clientY) {
        if (!qm) {
            qm = document.createElement('div');
            qm.id = 'scQuickMenu';
            qm.style.cssText = 'position:fixed;z-index:60;display:none;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 4px 14px rgba(0,0,0,.6);max-width:92vw;';
            document.body.appendChild(qm);
        }
        qm.innerHTML =
            '<div style="font-size:10px;color:#8b949e;padding:0 4px 4px;" id="scQmCount"></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            '<button class="sc-chip" data-a="del">🗑 Delete</button>' +
            '<button class="sc-chip" data-a="move">✥ Move</button>' +
            '<button class="sc-chip" data-a="copy">⧉ Copy</button>' +
            '<button class="sc-chip" data-a="rot">↻ Rotate</button>' +
            '<button class="sc-chip" data-a="mir">⇆ Mirror</button>' +
            '<button class="sc-chip" data-a="scl">⤢ Scale</button>' +
            '<button class="sc-chip" data-a="sim">≣ Select Similar</button>' +
            '<button class="sc-chip" data-a="all">☑ Select All</button>' +
            '<button class="sc-chip" data-a="tsz">Aa Text Size</button>' +
            '<button class="sc-chip" data-a="lay">▤ Layer</button>' +
            '<button class="sc-chip" data-a="col">◐ Color</button>' +
            '<button class="sc-chip" data-a="clear">✕ Clear</button>' +
            '</div>';
        qm.querySelector('[data-a="lay"]').onclick = () => selPropDialog('layer');
        qm.querySelector('[data-a="col"]').onclick = () => selPropDialog('color');
        qm.querySelector('[data-a="tsz"]').onclick = textSizeDialog;
        qm.querySelector('[data-a="del"]').onclick = doDelete;
        qm.querySelector('[data-a="move"]').onclick = () => armTwoTap('selMove', 'MOVE: tap BASE point');
        qm.querySelector('[data-a="copy"]').onclick = () => armTwoTap('selCopy', 'COPY: tap BASE point');
        qm.querySelector('[data-a="rot"]').onclick = () => armTwoTap('selRotate', 'ROTATE [1/3]: tap BASE (center) point');
        qm.querySelector('[data-a="mir"]').onclick = () => armTwoTap('selMirror', 'MIRROR [1/2]: tap 1ST mirror-line point');
        qm.querySelector('[data-a="scl"]').onclick = () => armTwoTap('selScale', 'SCALE [1/3]: tap BASE point');
        qm.querySelector('[data-a="sim"]').onclick = () => { selectSimilarItems(); refreshCount(); cmdPrompt.innerText = selectedIndices.size + ' selected'; };
        qm.querySelector('[data-a="all"]').onclick = () => { entities.forEach((e, i) => { if (window.SC_entVisible(e)) selectedIndices.add(i); }); refreshCount(); cmdPrompt.innerText = selectedIndices.size + ' selected'; render(); };
        qm.querySelector('[data-a="clear"]').onclick = () => { selectedIndices.clear(); hideQuickMenu(); render(); cmdPrompt.innerText = 'SELECTION CLEARED'; };
        // v86: the selection panel lives at the very top (one scrollable row under the status area). It never sits over the
        // drawing, and its empty parts pass touches through to the board so grip editing is never blocked.
        const top = window.SC_panelTop ? window.SC_panelTop : (window.SC_notesTop || 100) + 4;
        qm.style.cssText = 'position:fixed;z-index:60;display:block;left:4px;right:68px;top:'+Math.round(top+40)+'px;bottom:auto;background:transparent;border:0;padding:0;box-shadow:none;max-width:none;pointer-events:none;';
        const row = qm.lastElementChild; row.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;pointer-events:none;';
        qm.querySelectorAll('button').forEach(bn => { bn.style.pointerEvents = 'auto'; bn.style.minHeight = '34px'; bn.style.fontSize = '11px'; bn.style.padding = '0 1px'; bn.style.minWidth = '0'; bn.style.overflow = 'hidden'; bn.style.whiteSpace = 'normal'; bn.style.lineHeight = '1.1'; });
        { const CL = { del: '#ff5c5c', move: '#4da3ff', copy: '#2ee6d6', rot: '#ffa43a', mir: '#c58bff', scl: '#4be36b', sim: '#ffe34d', all: '#e6edf3', tsz: '#ff7ad9', lay: '#3fd0b0', col: '#ffc233', clear: '#9aa4b2' };
          qm.querySelectorAll('button[data-a]').forEach(bn => { const c = CL[bn.dataset.a] || '#e6edf3'; const t = bn.textContent; const i = t.indexOf(' '); bn.innerHTML = '<span style="color:' + c + ';font-size:12px;">' + t.slice(0, i) + '</span> ' + t.slice(i + 1); bn.style.setProperty('background', '#0f141b', 'important'); bn.style.setProperty('color', '#ffffff', 'important'); bn.style.setProperty('font-weight', 'bold', 'important'); bn.style.setProperty('border', '1.5px solid ' + c, 'important'); }); }
        /* v274: a tap that SELECTS can finish (ghost click / mouse event) right where the menu has just appeared: for 400 ms after it opens, the menu ignores clicks and presses */
        qm._shownAt = Date.now();
        if (!qm._guard) { qm._guard = true; ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach(ev => qm.addEventListener(ev, e => { if (Date.now() - (qm._shownAt || 0) < 400) { e.stopImmediatePropagation(); e.preventDefault(); } }, true)); }
        const cnt = qm.querySelector('#scQmCount'); cnt.style.cssText = 'font-size:10px;color:#8b949e;padding:0 4px 2px;pointer-events:none;text-shadow:0 0 3px #000;';
        refreshCount();
    }
    window.SC_selDialogs = { color: () => selPropDialog('color'), size: () => textSizeDialog() };
    // v128: Text Size of the selected text (AutoCAD Properties: Text height). Points: label size is a global Labels setting.
    function textSizeDialog() {
        const ids = Array.from(selectedIndices).filter(i => entities[i] && entities[i].type === 'text' && window.SC_entVisible(entities[i]));
        if (!ids.length) { cmdPrompt.innerText = 'Select a text first (Text Size applies to text objects)'; return; }
        const cur = entities[ids[0]].h || (window.SC_drawingTextStyle && window.SC_drawingTextStyle() ? window.SC_drawingTextStyle().h : 0.15);
        let h = '<div style="font-size:12px;color:#8b949e;margin-bottom:8px;">' + ids.length + ' text(s). Height in meters (as in AutoCAD).</div>' +
            '<input id="scTsH" type="number" step="any" inputmode="decimal" value="' + (+cur).toPrecision(4) + '" style="width:100%;font-size:18px;padding:8px;margin-bottom:8px;box-sizing:border-box;">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + [0.1, 0.25, 0.5, 1, 2, 5].map(v => '<button class="m-btn scTsP" data-v="' + v + '" style="flex:1 1 28%;">' + v + ' m</button>').join('') + '</div>' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTsOk">APPLY</button></div>';
        showModal('Text Size', h);
        document.querySelectorAll('.scTsP').forEach(b => b.onclick = () => { document.getElementById('scTsH').value = b.dataset.v; });
        document.getElementById('scTsOk').onclick = () => {
            const v = parseFloat(document.getElementById('scTsH').value);
            if (!(v > 0)) { cmdPrompt.innerText = 'Text height must be more than 0'; return; }
            saveHistory(); ids.forEach(i => { if (window.SC_cow) window.SC_cow(i); entities[i].h = v; }); closeModal(); render(); cmdPrompt.innerText = ids.length + ' text(s): height = ' + v + ' m';
        };
    }
    // v121: Layer / Color of the selection (AutoCAD Properties: same entities, new layer or color)
    function selPropDialog(kind) {
        if (!selectedIndices.size) { cmdPrompt.innerText = 'Select something first'; return; }
        let h = '<div style="font-size:12px;color:#8b949e;margin-bottom:8px;">' + selectedIndices.size + ' selected</div><div style="display:flex;flex-wrap:wrap;gap:6px;">';
        if (kind === 'layer') {
            Array.from(layers.keys()).forEach(n => { h += '<button class="m-btn blue scSelProp" data-v="' + String(n).replace(/"/g, '&quot;') + '" style="flex:1 1 40%;">' + String(n).replace(/[<>&]/g, '') + '</button>'; });
        } else {
            h = '<div style="font-size:12px;color:#8b949e;margin-bottom:8px;">' + selectedIndices.size + ' selected</div>' + (window.SC_paletteHtml ? window.SC_paletteHtml({}) : '');
        }
        h += '</div>';
        showModal(kind === 'layer' ? 'Layer of selection' : 'Color of selection', h);
        { // A19: a tap on the drawing closes this dialog (it cleared the selection, so a later pick would colour nothing)
            const cl = () => { try { canvas.removeEventListener('mousedown', cl, true); canvas.removeEventListener('touchstart', cl, true); } catch (_) {} try { const m = document.getElementById('universalModal'); if (m && m.style.display === 'block') closeModal(); } catch (_) {} };
            canvas.addEventListener('mousedown', cl, true); canvas.addEventListener('touchstart', cl, true);
            const w = setInterval(() => { const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') { clearInterval(w); try { canvas.removeEventListener('mousedown', cl, true); canvas.removeEventListener('touchstart', cl, true); } catch (_) {} } }, 400);
        }
        const apply = v => {
            let hid = 0;
            saveHistory();
            selectedIndices.forEach(i => { const e = entities[i]; if (!e) return; if (!window.SC_entVisible(e)) { hid++; return; } if (window.SC_cow) window.SC_cow(i); if (kind === 'layer') e.layer = v; else if (v) e.color = v; else delete e.color; }); // v3556: copy-on-write, so Undo restores the old layer / colour
            closeModal(); render(); cmdPrompt.innerText = (selectedIndices.size - hid) + ' item(s): ' + (kind === 'layer' ? 'layer = ' + v : 'color = ' + (v || 'ByLayer')) + (hid ? ' (' + hid + ' hidden skipped)' : '');
        };
        document.querySelectorAll('.scSelProp').forEach(b => b.onclick = () => apply(b.dataset.v));
        if (kind !== 'layer' && window.SC_paletteBind) window.SC_paletteBind(document.getElementById('modalBody'), apply);
    }
    function refreshCount() {
        const el = document.getElementById('scQmCount');
        if (el) el.innerText = selectedIndices.size + ' selected';
    }

    function doDelete() {
        if (selectedIndices.size === 0) return;
        // Guard at the mutation layer itself: a hidden entity is NEVER deleted, even if a stale
        // or forced selection carries its index (reviewer #356: Select All used to catch hidden).
        let hid = 0; const ds = new Set();
        selectedIndices.forEach(i => { const e = entities[i]; if (!e) return; if (window.SC_entVisible(e)) ds.add(i); else hid++; });
        if (!ds.size) { cmdPrompt.innerText = 'NOTHING DELETED: selection is on hidden layers'; hideQuickMenu(); render(); return; }
        saveHistory();
        { const keep = new Array(); for (let i = 0; i < entities.length; i++) if (!ds.has(i)) keep.push(entities[i]); entities = keep; } // v173: one pass (was one splice per item, quadratic: froze at 39k)
        cmdPrompt.innerText = 'DELETED ' + ds.size + ' ITEM(S)' + (hid ? ' (' + hid + ' hidden kept)' : '');
        selectedIndices.clear();
        hideQuickMenu();
        render();
    }

    // JOIN: lines and open polylines whose end points touch become one polyline (closed when the ends meet).
    // Arcs on the same circle (same centre and radius) that touch or overlap become one arc (a full circle if they close it).
    function joinArcs(arcEnts, tol) {
        const T = Math.PI * 2, md = x => ((x % T) + T) % T;
        const ivl = en => { const lo = en.ccw ? en.endAngle : en.startAngle, hi = en.ccw ? en.startAngle : en.endAngle; let sw = md(hi - lo); if (sw === 0) sw = T; return { lo: md(lo), sw: sw }; };
        let g = arcEnts.map(en => ({ c: en.center, r: en.radius, lo: ivl(en).lo, sw: ivl(en).sw, srcs: [en] }));
        let merged = true;
        while (merged) {
            merged = false;
            for (let a = 0; a < g.length && !merged; a++) for (let b = a + 1; b < g.length && !merged; b++) {
                const A = g[a], B = g[b];
                if (Math.hypot(A.c.e - B.c.e, A.c.n - B.c.n) > tol || Math.abs(A.r - B.r) > tol) continue;
                const ga = tol / Math.max(A.r, 1e-12);
                const d = md(B.lo - A.lo), e = md(A.lo - B.lo);
                let m = null;
                if (d <= A.sw + ga) m = { lo: A.lo, sw: Math.max(A.sw, d + B.sw) };
                else if (e <= B.sw + ga) m = { lo: B.lo, sw: Math.max(B.sw, e + A.sw) };
                if (m) { g[a] = { c: A.c, r: A.r, lo: m.lo, sw: m.sw, srcs: A.srcs.concat(B.srcs) }; g.splice(b, 1); merged = true; }
            }
        }
        return g.filter(x => x.srcs.length > 1).map(x => {
            const o = JSON.parse(JSON.stringify(x.srcs[0]));
            if (x.sw >= T - tol / Math.max(x.r, SC_tol.M.TINY)) { delete o.startAngle; delete o.endAngle; delete o.ccw; o.type = 'circle'; }
            else if (o.ccw) { o.startAngle = x.lo + x.sw; o.endAngle = x.lo; }
            else { o.startAngle = x.lo; o.endAngle = x.lo + x.sw; }
            return { o: o, srcs: x.srcs };
        });
    }
    function joinMsg(en, ar) { try { cmdPrompt.innerText = en; if (window.SC_toast) SC_toast(en + '\n' + ar, 6000); } catch (_) {} }
    function runJoin() {
        joinFinishWire(false);
        const uf = (typeof scF2 === 'function') ? scF2() : 1, tol = 1e-6 / uf;
        // arcs first (objects, so index shifts do not matter), then the line / polyline stage below
        let arcDone = 0, arcOut = 0, arcNote = '';
        {
            const sel = [...selectedIndices].sort((x, y) => x - y).map(i => entities.at(i)).filter(Boolean);
            const arcEnts = sel.filter(en => en.type === 'arc' && en.center && en.radius > 0), circs = sel.filter(en => en.type === 'circle');
            const lineObjs = sel.filter(en => en.type === 'line' || (en.type === 'pline' && !en.closed && en.pts && en.pts.length >= 2));
            if (arcEnts.length >= 2) {
                const res = joinArcs(arcEnts, tol);
                if (res.length) {
                    saveHistory();
                    const rm = new Set(); res.forEach(r => r.srcs.forEach(x => rm.add(x)));
                    entities = entities.filter(x => !rm.has(x));
                    res.forEach(r => entities.push(r.o)); arcDone = rm.size; arcOut = res.length;
                    arcNote = res.some(r => r.o.type === 'circle') ? ' (closed into a circle)' : '';
                    selectedIndices.clear(); lineObjs.forEach(x => { const k = entities.indexOf(x); if (k >= 0) selectedIndices.add(k); });
                }
            }
            if (!arcDone && lineObjs.length < 2) {
                if (arcEnts.length >= 2) { joinMsg('JOIN: these arcs cannot join (they need the same centre and radius, and must touch or overlap)', 'لا يمكن دمج هذه الأقواس: يجب أن يكون لها نفس المركز ونصف القطر وأن تتلامس'); enterSelectMode(); return; }
                if (circs.length) { joinMsg('JOIN: circles cannot be joined', 'لا يمكن دمج الدوائر'); enterSelectMode(); return; }
                if (arcEnts.length === 1 && lineObjs.length >= 1) { joinMsg('JOIN: an arc cannot join a line or polyline here', 'لا يمكن دمج قوس مع خط'); enterSelectMode(); return; }
                if (arcEnts.length === 1) { joinMsg('JOIN: select 2 or more arcs on the same circle', 'اختر قوسين أو أكثر على نفس الدائرة'); enterSelectMode(); return; }
            }
        }
        if (arcDone && selectedIndices.size < 2) { selectedIndices.clear(); enterSelectMode(); joinMsg('JOIN DONE: ' + arcDone + ' arc(s) into ' + arcOut + ' arc(s)' + arcNote, 'تم دمج الأقواس'); render(); return; }
        const same = (a, b) => Math.hypot(a.e - b.e, a.n - b.n) <= tol;
        const P = q => ({ e: q.e, n: q.n, z: q.z || 0 });
        let ch = [];
        [...selectedIndices].sort((a, b) => a - b).forEach(i => {
            const en = entities.at(i); if (!en) return;
            if (en.type === 'line') ch.push({ pts: [P(en.p1), P(en.p2)], idx: [i], src: en });
            else if (en.type === 'pline' && !en.closed && en.pts && en.pts.length >= 2) ch.push({ pts: en.pts.map(P), idx: [i], src: en });
        });
        if (ch.length < 2) { enterSelectMode(); cmdPrompt.innerText = 'JOIN: select 2 or more lines / open polylines'; return; }
        /* v3540 (owner 20 Dec: Join after Select All never came back): the merge was a full pairwise scan repeated after
           every single join - quadratic per pass, and up to one pass per chain - so a 25,000 item selection froze the app.
           The same joins are now found through a map from an endpoint (rounded to the join tolerance) to the chains that
           touch it, so each chain is walked once. Two and three item joins give exactly the same result and messages. */
        {
            const _ek = q => Math.round(q.e / tol) + '|' + Math.round(q.n / tol);
            const _by = new Map();
            for (let i = 0; i < ch.length; i++) {
                const c = ch[i];
                const k1 = _ek(c.pts[0]), k2 = _ek(c.pts[c.pts.length - 1]);
                if (!_by.has(k1)) _by.set(k1, []);
                _by.get(k1).push(i);
                if (k2 !== k1) { if (!_by.has(k2)) _by.set(k2, []); _by.get(k2).push(i); }
                else _by.get(k1).push(i);
            }
            const _used = new Uint8Array(ch.length), _out = [];
            for (let i = 0; i < ch.length; i++) {
                if (_used[i]) continue;
                _used[i] = 1;
                let pts = ch[i].pts.slice(), idx = ch[i].idx.slice(), src = ch[i].src, grew = true;
                while (grew) {
                    grew = false;
                    for (let end = 0; end < 2 && !grew; end++) {
                        const p = end === 0 ? pts[pts.length - 1] : pts[0];
                        const cands = _by.get(_ek(p)) || [];
                        for (let t = 0; t < cands.length; t++) {
                            const j = cands[t];
                            if (_used[j]) continue;
                            const B = ch[j], bs = B.pts[0], be = B.pts[B.pts.length - 1];
                            let np = null;
                            if (end === 0 && same(p, bs)) np = pts.concat(B.pts.slice(1));
                            else if (end === 0 && same(p, be)) np = pts.concat(B.pts.slice(0, -1).reverse());
                            else if (end === 1 && same(p, be)) np = B.pts.concat(pts.slice(1));
                            else if (end === 1 && same(p, bs)) np = B.pts.slice().reverse().concat(pts.slice(1));
                            if (np) { pts = np; idx = idx.concat(B.idx); _used[j] = 1; grew = true; break; }
                        }
                    }
                }
                _out.push({ pts, idx, src });
            }
            ch = _out;
        }
        const joined = ch.filter(c => c.idx.length > 1);
        if (!joined.length) { let gap=Infinity;for(let a=0;a<ch.length;a++)for(let b=a+1;b<ch.length;b++)for(const p of [ch[a].pts[0],ch[a].pts[ch[a].pts.length-1]])for(const q of [ch[b].pts[0],ch[b].pts[ch[b].pts.length-1]])gap=Math.min(gap,Math.hypot(p.e-q.e,p.n-q.n)*uf);enterSelectMode();joinMsg('JOIN: nothing joined. Nearest endpoint gap '+(Number.isFinite(gap)?gap.toPrecision(8):'?')+' m; tolerance '+(tol*uf)+' m. Close the gap first, then join. No geometry changed.','لم يتم الدمج. أقرب فرق '+(Number.isFinite(gap)?gap.toPrecision(8):'?')+' م، السماحية '+(tol*uf)+' م. اقفل الفجوة الأول قبل الدمج. لم يتغير شيء.');return; }
        saveHistory();
        const rm = new Set(); let used = 0;
        const out = joined.map(c => {
            c.idx.forEach(i => rm.add(i)); used += c.idx.length;
            const o = JSON.parse(JSON.stringify(c.src)); delete o.p1; delete o.p2; o.type = 'pline';
            let pts = c.pts, closed = false;
            if (pts.length >= 4 && same(pts[0], pts[pts.length - 1])) { pts = pts.slice(0, -1); closed = true; }
            o.pts = pts; o.closed = closed; return o;
        });
        [...rm].sort((a, b) => b - a).forEach(i => entities.splice(i, 1));
        out.forEach(o => entities.push(o));
        selectedIndices.clear();
        enterSelectMode(); if (arcDone) joinMsg('JOIN DONE: ' + arcDone + ' arc(s) into ' + arcOut + ' arc(s)' + arcNote + ' and ' + used + ' line item(s) into ' + out.length + ' polyline(s)', 'تم الدمج'); else joinMsg('JOIN DONE: ' + used + ' item(s) into ' + out.length + ' polyline(s)', 'تم دمج ' + used + ' عنصر في ' + out.length + ' خط متعدد');
        render();
    }
    window.SC_joinCmd = function () {
        if (selectedIndices.size === 0) { window.SC_pendingOp = { run: runJoin, collect: true }; enterSelectMode('JOIN: tap the lines / polylines to join (2 or more), then tap FINISH - continues by itself', { window: true }); return; }
        if (selectedIndices.size === 1) { window.SC_pendingOp = { run: runJoin, collect: true }; enterSelectMode('JOIN: 1 selected - tap at least one more, then tap FINISH - continues by itself', { window: true }); contPending(); return; }
        window.SC_pendingOp = null; runJoin();
    };
    // The command chosen before any selection continues by itself once something is selected.
    function joinFinishWire(on) {
        if (typeof btnFinish === 'undefined' || !btnFinish) return;
        if (on) {
            if (!btnFinish.__joinPrev) { btnFinish.__joinPrev = btnFinish.onclick || null; btnFinish.onclick = () => { const f = btnFinish.__joinPrev; btnFinish.__joinPrev = null; btnFinish.onclick = f; btnFinish.style.display = 'none'; window.SC_pendingOp = null; runJoin(); }; }
            btnFinish.style.display = 'inline-block';
        } else if (btnFinish.__joinPrev) { const f = btnFinish.__joinPrev; btnFinish.__joinPrev = null; btnFinish.onclick = f; btnFinish.style.display = 'none'; }
    }
    function contPending() {
        const po = window.SC_pendingOp; if (!po || selectedIndices.size === 0) return false;
        if (po.collect) {
            const joinable = [...selectedIndices].filter(i => { const en = entities.at(i); return en && (en.type === 'line' || en.type === 'arc' || (en.type === 'pline' && !en.closed)); }).length, skipped = selectedIndices.size - joinable;
            if (selectedIndices.size >= 2) { joinFinishWire(true); cmdPrompt.innerText = window.SC_one('دمج: تم اختيار ' + selectedIndices.size + (skipped ? ' (' + skipped + ' لا يمكن دمجها: دوائر / أشكال مغلقة)' : '') + ' - اضغط المزيد أو اضغط إنهاء', 'JOIN: ' + selectedIndices.size + ' selected' + (skipped ? ' (' + skipped + ' cannot be joined: circles / closed shapes)' : '') + ' - tap more or tap FINISH'); }
            else { joinFinishWire(false); cmdPrompt.innerText = 'JOIN: 1 selected - tap at least one more line / polyline'; }
            return true;
        }
        window.SC_pendingOp = null; if (po.run) setTimeout(po.run, 0); else armTwoTap(po.tool, po.msg); return true;
    }
    function armTwoTap(tool, msg) {
        hideQuickMenu();
        activateTool(tool, msg);
    }
    toolHandlers.set('selMove', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'MOVE: tap DESTINATION point'; return; }
        const de = stepPoints.at(1).e - stepPoints.at(0).e, dn = stepPoints.at(1).n - stepPoints.at(0).n;
        saveHistory();
        let hidM = 0;
        selectedIndices.forEach(i => { const ent = entities.at(i); if (!ent) return; if (!window.SC_entVisible(ent)) { hidM++; return; } if (window.SC_cow) window.SC_cow(i); translateEntity(ent, de, dn); }); // v3556: copy-on-write before the move
        stepPoints = new Array();
        cmdPrompt.innerText = 'MOVED ' + (selectedIndices.size - hidM) + ' ITEM(S)' + (hidM ? ' (' + hidM + ' hidden kept)' : '');
        enterSelectMode();
    });
    // v89: COPY is multiple like AutoCAD: base point once, then every tap places another copy until Esc/Enter/Cancel.
    let copyN = 0;
    // v274: a copy or mirror of a point must never carry the original's ID (reports and exports would hold two points with one number).
    // Numeric IDs: highest numeric ID + 1. Other IDs: the original ID + "-2", "-3", ... (first one not used).
    window.SC_uniqPointId = function (c) {
        if (!c || c.type !== 'point' || c.id == null) return c;
        const used = new Set(), pts = entities.filter(x => x && x.type === 'point');
        pts.forEach(x => used.add(String(x.id)));
        const id0 = String(c.id);
        if (!used.has(id0)) return c;
        if (/^\d+$/.test(id0)) { let mx = 0; pts.forEach(x => { const t = String(x.id); if (/^\d+$/.test(t)) mx = Math.max(mx, parseInt(t, 10)); }); c.id = String(mx + 1); return c; }
        let k = 2; while (used.has(id0 + '-' + k)) k++; c.id = id0 + '-' + k; return c;
    };
    toolHandlers.set('selCopy', pt => {
        if (!needSelection()) return;
        if (stepPoints.length === 0) { copyN = 0; window.SC_copyPlaced = 0; stepPoints.push({ e: pt.e, n: pt.n }); btnFinish.style.display = 'inline-block'; cmdPrompt.innerText = 'COPY: tap DESTINATION (Esc / Finish to end)'; return; }
        const b0 = stepPoints.at(0);
        const de = pt.e - b0.e, dn = pt.n - b0.n;
        saveHistory();
        const gmap = {};
        [...selectedIndices].forEach(i => {
            const ent = entities.at(i);
            if (!ent || !window.SC_entVisible(ent)) return;
            const c = JSON.parse(JSON.stringify(ent));
            if (c.grp) { if (!gmap[c.grp]) gmap[c.grp] = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); c.grp = gmap[c.grp]; }
            translateEntity(c, de, dn);
            window.SC_uniqPointId(c);
            entities.push(c);
        });
        copyN++;
        window.SC_copyPlaced = (window.SC_copyPlaced || 0) + 1; // v3563: one Undo after a copy must undo the copy itself
        cmdPrompt.innerText = 'COPY #' + copyN + ' placed. Tap next DESTINATION (Esc / Finish to end)';
        render();
    });
    toolHandlers.set('selCopy_finish', () => { stepPoints = new Array(); window.SC_copyPlaced = 0; const _end = 'COPY ended: ' + copyN + ' copy(ies)'; enterSelectMode(); cmdPrompt.innerText = _end; }); // v3557: the result line is written AFTER the return to select mode, so the PAN hint no longer replaces it (the text itself is unchanged)

    // ---------- rotate / mirror / scale on selection ----------
    // Same model as FastView 6.2.5/6.2.6 and AutoCAD mobile MODIFY: select first,
    // then the command, then base/reference points. All undoable, all end in SELECT.
    function eachSelEnt(fn) {
        let n = 0;
        [...selectedIndices].forEach(i => { const e = entities.at(i); if (e && window.SC_entVisible(e)) { if (window.SC_cow) window.SC_cow(i); fn(e); n++; } }); // v3556: copy-on-write, so Undo restores a rotate / scale
        return n;
    }
    function hidSelCount() {
        let h = 0;
        selectedIndices.forEach(i => { const e = entities.at(i); if (e && !window.SC_entVisible(e)) h++; });
        return h;
    }
    const hidSuffix = h => h ? ' (' + h + ' hidden kept)' : '';
    function rotPt(p, b, cosA, sinA) {
        const de = p.e - b.e, dn = p.n - b.n;
        p.e = b.e + de * cosA - dn * sinA;
        p.n = b.n + de * sinA + dn * cosA;
    }
    function rotateEntity(ent, base, angRad) {
        const c = Math.cos(angRad), s = Math.sin(angRad);
        const doP = p => { if (p && typeof p.e === 'number') rotPt(p, base, c, s); };
        if (ent.type === 'point' || ent.type === 'text') doP(ent);
        if (ent.p1) doP(ent.p1);
        if (ent.p2) doP(ent.p2);
        if (ent.center) doP(ent.center);
        if (ent.pts) ent.pts.forEach(doP);
        if (ent.type === 'arc') { ent.startAngle -= angRad; ent.endAngle -= angRad; } // stored arc angles are y-flipped
        if (ent.type === 'text') ent.angle = (ent.angle || 0) + angRad;
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548
    }
    function mirrorEntity(ent, a, b) {
        // reflect across the line a-b
        const dx = b.e - a.e, dy = b.n - a.n, L2 = dx * dx + dy * dy;
        if (SC_tol.below(L2, SC_tol.M.TINY)) { cmdPrompt.innerText = 'MIRROR: the two axis points are the same, so there is no mirror line. Nothing mirrored'; return; }
        const lineAng = Math.atan2(dy, dx);
        const doP = p => {
            if (!p || typeof p.e !== 'number') return;
            const t = ((p.e - a.e) * dx + (p.n - a.n) * dy) / L2;
            const fx = a.e + t * dx, fy = a.n + t * dy;
            p.e = 2 * fx - p.e;
            p.n = 2 * fy - p.n;
        };
        if (ent.type === 'point' || ent.type === 'text') doP(ent);
        if (ent.p1) doP(ent.p1);
        if (ent.p2) doP(ent.p2);
        if (ent.center) doP(ent.center);
        if (ent.pts) ent.pts.forEach(doP);
        if (ent.type === 'arc') {
            // stored angles are y-flipped: s' = -2*lineAng - s; the sweep reverses, so start and end swap and the ccw flag stays
            const s1 = -2 * lineAng - ent.startAngle, e1 = -2 * lineAng - ent.endAngle;
            ent.startAngle = e1; ent.endAngle = s1;
        }
        // v273 (Main 09:47): a mirrored label kept its old rotation (0.5 stayed 0.5). The angle reflects across the
        // mirror line: ang' = 2*lineAng - ang, so a mirror about the E axis turns 0.5 into -0.5.
        if (ent.type === 'text' && typeof ent.angle === 'number') ent.angle = 2 * lineAng - ent.angle;
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548
        // vertex order is preserved on purpose (AutoCAD MIRROR keeps the sequence: station/azimuth direction must survive)

    }
    function scaleEntity(ent, base, f) {
        const doP = p => {
            if (!p || typeof p.e !== 'number') return;
            p.e = base.e + (p.e - base.e) * f;
            p.n = base.n + (p.n - base.n) * f;
        };
        if (ent.type === 'point' || ent.type === 'text') { doP(ent); if (ent.type === 'text' && typeof ent.h === 'number') ent.h *= f; } // v266: a 2D scale never touches Z - a point keeps its RL like every other entity (before, a point's Z was multiplied by the scale factor while lines kept theirs)
        if (ent.p1) doP(ent.p1);
        if (ent.p2) doP(ent.p2);
        if (ent.center) doP(ent.center);
        if (ent.pts) ent.pts.forEach(doP);
        if ((ent.type === 'circle' || ent.type === 'arc') && typeof ent.radius === 'number') ent.radius *= f;
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548
    }
    function needSelection() {
        if (selectedIndices.size > 0) return true;
        cmdPrompt.innerText = 'Select items first (tap or drag a window), then the command';
        enterSelectMode();
        return false;
    }
    const azOf = (a, b) => Math.atan2(b.n - a.n, b.e - a.e); // math angle from East, CCW

    toolHandlers.set('selRotate', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'ROTATE [2/3]: tap REFERENCE direction point'; return; }
        if (stepPoints.length === 2) { cmdPrompt.innerText = 'ROTATE [3/3]: tap NEW direction point'; return; }
        const b = stepPoints.at(0), r1 = stepPoints.at(1), r2 = stepPoints.at(2);
        const ang = azOf(b, r2) - azOf(b, r1);
        saveHistory();
        const nRot = eachSelEnt(e => rotateEntity(e, b, ang));
        const deg = (ang * 180 / Math.PI).toFixed(2);
        stepPoints = new Array();
        cmdPrompt.innerText = 'ROTATED ' + nRot + ' ITEM(S) by ' + deg + '\u00B0' + hidSuffix(hidSelCount());
        render();
        enterSelectMode();
    });

    toolHandlers.set('selMirror', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'MIRROR [2/2]: tap 2ND mirror-line point'; return; }
        const a = stepPoints.at(0), b = stepPoints.at(1);
        // v274 (Main 15:23): the same point twice used to push an exact duplicate of every selected item, silently
        { const ax = b.e - a.e, an = b.n - a.n; if (SC_tol.below(ax * ax + an * an, SC_tol.M.TINY)) { stepPoints = new Array(); cmdPrompt.innerText = 'MIRROR: the two axis points are the same, so there is no mirror line. Nothing mirrored'; return; } }
        saveHistory();
        const fresh = new Set();
        [...selectedIndices].forEach(i => {
            const ent = entities.at(i);
            if (!ent || !window.SC_entVisible(ent)) return;
            const c = JSON.parse(JSON.stringify(ent));
            mirrorEntity(c, a, b);
            window.SC_uniqPointId(c);
            fresh.add(entities.length);
            entities.push(c);
        });
        const hidMir = hidSelCount();
        selectedIndices.clear();
        fresh.forEach(i => selectedIndices.add(i));
        stepPoints = new Array();
        cmdPrompt.innerText = 'MIRRORED ' + fresh.size + ' ITEM(S) (originals kept)' + hidSuffix(hidMir);
        render();
        enterSelectMode();
    });

    toolHandlers.set('selScale', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'SCALE [2/3]: tap REFERENCE length point'; return; }
        if (stepPoints.length === 2) { cmdPrompt.innerText = 'SCALE [3/3]: tap NEW length point'; return; }
        const b = stepPoints.at(0), r1 = stepPoints.at(1), r2 = stepPoints.at(2);
        const d1 = Math.hypot(r1.e - b.e, r1.n - b.n), d2 = Math.hypot(r2.e - b.e, r2.n - b.n);
        if (SC_tol.below(d1, SC_tol.M.POINT)) { cmdPrompt.innerText = 'SCALE: reference length is zero, cancelled'; stepPoints = new Array(); enterSelectMode(); return; }
        if (SC_tol.below(d2, SC_tol.M.TINY)) { cmdPrompt.innerText = 'SCALE: new length is zero, cancelled'; stepPoints = new Array(); enterSelectMode(); return; }
        const f = d2 / d1;
        saveHistory();
        const nScl = eachSelEnt(e => scaleEntity(e, b, f));
        stepPoints = new Array();
        const sm = 'SCALED ' + nScl + ' ITEM(S) x' + f.toFixed(4) + hidSuffix(hidSelCount());
        render();
        enterSelectMode(sm);
    });

    // ---------- tap = pick, drag = window ----------
    // NOTE: on the canvas element itself, listeners fire in registration order
    // (capture flag ignored at target), so these run AFTER core's handlers.
    // pendingRect is therefore maintained during MOVE (ready before touchend),
    // and the 'select' tool handler consumes it when core's touchend fires.
    let downClient = null, dragRect = null, pendingRect = null, lastTapClient = null;
    let slopPx = 10; // v262 (Main 17:53): touch slop. A drag beyond it is a window/crossing, not a tap (5 px with a mouse).
    let twoFingerMid = null;
    let lpTimer = null, lpFired = false, lastUp = null;
    // Long-press (AutoCAD right-click equivalent) = context menu
    let ctx2 = null;
    function showCtxMenu(x, y) {
        hideQuickMenu();
        if (!ctx2) {
            ctx2 = document.createElement('div');
            ctx2.id = 'scCtxMenu';
            ctx2.style.cssText = 'position:fixed;z-index:40;display:none;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 4px 14px rgba(0,0,0,.6);max-width:92vw;';
            document.body.appendChild(ctx2);
            document.addEventListener('touchstart', ev => { if (ctx2.style.display !== 'none' && !ctx2.contains(ev.target)) ctx2.style.display = 'none'; }, true);
        }
        const last = window.SC_lastCmd ? window.SC_lastCmd.title : null;
        ctx2.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            (last ? '<button class="sc-chip" data-a="rep">↵ Repeat ' + String(last).replace(/[<>&]/g, '') + '</button>' : '') +
            '<button class="sc-chip" data-a="fit">⤢ Zoom Extents</button>' +
            '<button class="sc-chip" data-a="all">☑ Select All</button>' +
            '<button class="sc-chip" data-a="clr">✕ Clear Selection</button></div>';
        ctx2.style.display = 'block';
        const w = ctx2.offsetWidth, h = ctx2.offsetHeight;
        ctx2.style.left = Math.max(4, Math.min(innerWidth - w - 4, x - w / 2)) + 'px';
        ctx2.style.top = Math.max(4, Math.min(innerHeight - h - 4, y - h - 10)) + 'px';
        const q = a => ctx2.querySelector('[data-a="' + a + '"]');
        const close = () => { ctx2.style.display = 'none'; };
        if (q('rep')) q('rep').onclick = () => { close(); repeatLast(); };
        q('fit').onclick = () => { close(); zoomExtents(); render(); };
        q('all').onclick = () => { close(); entities.forEach((e, i) => { if (window.SC_entVisible(e)) selectedIndices.add(i); }); cmdPrompt.innerText = selectedIndices.size + ' selected'; render(); };
        q('clr').onclick = () => { close(); selectedIndices.clear(); hideQuickMenu(); render(); };
    }
    function repeatLast() {
        if (window.SC_lastCmd && typeof window.SC_lastCmd.run === 'function') { cmdPrompt.innerText = 'REPEAT: ' + window.SC_lastCmd.title; window.SC_lastCmd.run(); }
        else cmdPrompt.innerText = 'NO PREVIOUS COMMAND';
    }
    // Hardware keyboard (when present): Enter/Space = repeat last command, Esc = cancel
    window.addEventListener('keydown', ev => {
        const tg = ev.target && ev.target.tagName;
        if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
        const m = document.getElementById('universalModal');
        if (m && m.style.display === 'block') return;
        if (document.body.classList.contains('sc-home-on')) return;
        if (ev.key === 'Escape') { selectedIndices.clear(); hideQuickMenu(); if (ctx2) ctx2.style.display = 'none'; if (typeof setPanMode === 'function') setPanMode(); render(); }
        else if (ev.key === 'Enter' || ev.key === ' ') { if (ev.__scE) return; if (activeTool === 'select' || activeTool === 'pan') { ev.preventDefault(); repeatLast(); } }
    });

    function onDown(x, y) {
        if (activeTool !== 'select') return;
        downClient = { x, y };
        lastTapClient = { x, y };
        dragRect = null;
        clearTimeout(lpTimer);
        { // v128: holding a finger ~3 s on an element selects it (any type); holding on empty space still opens the context menu after 0.6 s
            let hitIdx = -1; try { hitIdx = findEntityAt(screenToWorld(x, y)); } catch (_) { }
            if (hitIdx !== -1) lpTimer = setTimeout(() => { if (downClient && !dragRect) { window.SC_skipTap = true; lpFired = true; selectedIndices.add(hitIdx); const en = entities[hitIdx]; cmdPrompt.innerText = 'SELECTED (hold): ' + ((en && (en.text || en.id)) || (en && en.type.toUpperCase())) + ' (' + selectedIndices.size + ' selected)'; showQuickMenu(downClient.x, downClient.y); render(); } }, 3000);
            else lpTimer = setTimeout(() => { if (downClient && !dragRect) { window.SC_skipTap = true; lpFired = true; showCtxMenu(downClient.x, downClient.y); } }, 600);
        }
    }
    function onMove(x, y) {
        if (window.SC_gripDragActive) return; // precision grip drag owns this gesture (js/precise.js)
        if (activeTool !== 'select' || !downClient) return;
        if (Math.hypot(x - downClient.x, y - downClient.y) > slopPx) clearTimeout(lpTimer);
        if (window.SC_dragMode === 'pan' || window.SC_panOn) return; // one-finger drag pans (js/pan.js)
        lastTapClient = { x, y };
        if (!dragRect && Math.hypot(x - downClient.x, y - downClient.y) > slopPx) clearTimeout(lpTimer);
        if (!dragRect && Math.hypot(x - downClient.x, y - downClient.y) > slopPx) {
            dragRect = { x0: downClient.x, y0: downClient.y, x1: x, y1: y };
            followGps = false; // user is interacting with the map directly
        }
        if (dragRect) {
            dragRect.x1 = x; dragRect.y1 = y;
            pendingRect = { x0: dragRect.x0, y0: dragRect.y0, x1: x, y1: y };
            render();
        }
    }
    function onUp() {
        clearTimeout(lpTimer);
        if (lpFired) { lpFired = false; downClient = null; dragRect = null; pendingRect = null; return; }
        // double-tap on empty space = Zoom Extents
        if (activeTool === 'select' && downClient && !dragRect) {
            const now = Date.now();
            if (lastUp && now - lastUp.t < 320 && Math.hypot(downClient.x - lastUp.x, downClient.y - lastUp.y) < 30) {
                const w = screenToWorld(downClient.x, downClient.y);
                if (findEntityAt(w) === -1) { zoomExtents(); selectedIndices.clear(); hideQuickMenu(); render(); }
                lastUp = null;
            } else lastUp = { t: now, x: downClient.x, y: downClient.y };
        }
        const hadRect = !!dragRect;
        downClient = null;
        dragRect = null;
        pendingRect = null; // already consumed by the select handler if it applied
        // the selection rectangle disappears the moment the finger lifts, even when it selected nothing
        if (hadRect) { try { render(); } catch (e) {} setTimeout(() => { try { render(); } catch (e) {} }, 0); }
    }

    canvas.addEventListener('touchstart', e => {
        hideQuickMenu();
        if (e.touches.length === 2) {
            const t0 = e.touches.item(0), t1 = e.touches.item(1);
            twoFingerMid = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
            downClient = null; dragRect = null; pendingRect = null;
        } else if (e.touches.length === 1) {
            const t = e.touches.item(0);
            slopPx = 10; onDown(t.clientX, t.clientY);
        }
    });
    canvas.addEventListener('touchmove', e => {
        if (e.touches.length === 2 && twoFingerMid) {
            const t0 = e.touches.item(0), t1 = e.touches.item(1);
            const mid = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
            offsetX += (mid.x - twoFingerMid.x);
            offsetY += (mid.y - twoFingerMid.y);
            twoFingerMid = mid;
            followGps = false; // manual pan breaks follow mode
            render();
        } else if (e.touches.length === 1) {
            const t = e.touches.item(0);
            onMove(t.clientX, t.clientY);
        }
    });
    canvas.addEventListener('touchend', e => {
        if (e.touches.length < 2) twoFingerMid = null;
        onUp();
    });
    // v300 (Main 07:40): a left drag with Pan lit belongs to the pan handler in js/core.js, not to window-select
    const _panning = () => !!window.SC_panOn || (typeof activeTool !== 'undefined' && activeTool === 'pan');
    canvas.addEventListener('mousedown', e => { if (Date.now() - lastTouchTime < 700) return; if (e.button === 0 && !_panning()) { hideQuickMenu(); slopPx = 5; onDown(e.clientX, e.clientY); } });
    canvas.addEventListener('mousemove', e => { if (Date.now() - lastTouchTime < 700) return; onMove(e.clientX, e.clientY); });
    canvas.addEventListener('mouseup', e => { if (Date.now() - lastTouchTime < 700) return; if (e.button === 0 && !_panning()) onUp(); });

    function entInsideRect(ent, w0, w1, crossing) {
        const pts = gripPoints(ent);
        if (!pts.length) return false;
        const e0 = Math.min(w0.e, w1.e), e1 = Math.max(w0.e, w1.e);
        const n0 = Math.min(w0.n, w1.n), n1 = Math.max(w0.n, w1.n);
        const inside = p => p.e >= e0 && p.e <= e1 && p.n >= n0 && p.n <= n1;
        if (crossing) {
            // Crossing (right-to-left drag, AutoCAD/FastView): anything TOUCHING the rect counts.
            if (pts.some(inside)) return true;
            // segment-vs-rect intersection for linear entities
            const segs = [];
            if (ent.type === 'line' || ent.type === 'leader') segs.push([ent.p1, ent.p2]);
            else if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) {
                for (let i = 0; i < ent.pts.length - 1; i++) segs.push([ent.pts.at(i), ent.pts.at(i + 1)]);
                if (ent.closed && ent.pts.length > 2) segs.push([ent.pts.at(-1), ent.pts.at(0)]);
            }
            const corners = [{ e: e0, n: n0 }, { e: e1, n: n0 }, { e: e1, n: n1 }, { e: e0, n: n1 }];
            const edges = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => [corners[a], corners[b]]);
            return segs.some(([a, b]) => edges.some(([c, d]) => segsCross(a, b, c, d)));
        }
        return pts.every(inside); // Window (left-to-right): fully contained only
    }
    function segsCross(a, b, c, d) {
        const o = (p, q, r) => (q.e - p.e) * (r.n - p.n) - (q.n - p.n) * (r.e - p.e);
        const o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b);
        return (o1 * o2 < 0) && (o3 * o4 < 0);
    }

    toolHandlers.set('select', pt => {
        // window selection (finger dragged a rectangle)
        if (pendingRect) {
            const w0 = screenToWorld(pendingRect.x0, pendingRect.y0);
            const w1 = screenToWorld(pendingRect.x1, pendingRect.y1);
            const crossing = pendingRect.x1 < pendingRect.x0; // right-to-left = crossing (AutoCAD/FastView)
            pendingRect = null;
            entities.forEach((ent, i) => { if (window.SC_entVisible(ent) && entInsideRect(ent, w0, w1, crossing)) selectedIndices.add(i); });
            cmdPrompt.innerText = (crossing ? 'CROSSING SELECT: ' : 'WINDOW SELECT: ') + selectedIndices.size + ' item(s)';
            if (selectedIndices.size > 0 && contPending()) { render(); return; }
            if (selectedIndices.size > 0 && lastTapClient) showQuickMenu(lastTapClient.x, lastTapClient.y);
            render();
            return;
        }
        // single tap pick (v128: at the FINGER, not at the 42 px crosshair offset used by drawing commands)
        let idx = lastTapClient ? findEntityAt(screenToWorld(lastTapClient.x, lastTapClient.y)) : -1;
        if (idx === -1) idx = findEntityAt(pt); // older behaviour as fallback: the crosshair point above the finger
        if (idx === -1 && lastTapClient) { // tap inside a closed shape (polygon / rectangle / circle) selects the smallest one that contains the finger
            const w = screenToWorld(lastTapClient.x, lastTapClient.y); let ba = Infinity;
            entities.forEach((en, i) => {
                if (!window.SC_entVisible(en)) return;
                let a2 = -1;
                if (en.type === 'circle' && en.center && en.radius > 0) { if (Math.hypot(en.center.e - w.e, en.center.n - w.n) <= en.radius) a2 = Math.PI * en.radius * en.radius; }
                else if (en.type === 'pline' && en.closed && en.pts && en.pts.length >= 3) {
                    const P = en.pts; let ins = false, ar = 0;
                    for (let k = 0, j = P.length - 1; k < P.length; j = k++) { if ((P[k].n > w.n) !== (P[j].n > w.n) && w.e < (P[j].e - P[k].e) * (w.n - P[k].n) / (P[j].n - P[k].n) + P[k].e) ins = !ins; ar += P[j].e * P[k].n - P[k].e * P[j].n; }
                    if (ins) a2 = Math.abs(ar) / 2;
                }
                if (a2 >= 0 && a2 < ba) { ba = a2; idx = i; }
            });
        }
        if (idx === -1) {
            selectedIndices.clear();
            joinFinishWire(false);
            hideQuickMenu();
            cmdPrompt.innerText = 'SELECT: nothing at tap (drag a window for many)';
            render();
            return;
        }
        // AutoCAD pick: each tap ADDS to the selection; tapping a selected item removes it (Shift-pick)
        const ent = entities.at(idx);
        if (selectedIndices.has(idx)) { selectedIndices.delete(idx); cmdPrompt.innerText = 'DESELECTED: ' + (ent.id || ent.type.toUpperCase()) + ' (' + selectedIndices.size + ' selected)'; }
        else { selectedIndices.add(idx); cmdPrompt.innerText = 'SELECTED: ' + (ent.id || ent.type.toUpperCase()) + ' (' + selectedIndices.size + ' selected)'; }
        if (selectedIndices.size === 0) { joinFinishWire(false); hideQuickMenu(); render(); return; }
        if (contPending()) { render(); return; }
        if (lastTapClient) showQuickMenu(lastTapClient.x, lastTapClient.y);
        render();
    });

    // ---------- render additions: window rect + grips ----------
    const baseRenderTS = render;
    render = function () {
        baseRenderTS();
        // grips on selected entities
        ctx.fillStyle = '#ffd54f';
        ctx.strokeStyle = '#0a0e14';
        ctx.lineWidth = 1;
        if (selectedIndices.size <= 100) selectedIndices.forEach(idx => {
            const ent = entities.at(idx);
            (window.SC_gripsV2 && ent && ent.type !== 'point' && ent.type !== 'text' ? [] : gripPoints(ent)).forEach(p => {
                const s = worldToScreen(p.e, p.n);
                ctx.fillRect(s.x - 4, s.y - 4, 8, 8);
                ctx.strokeRect(s.x - 4, s.y - 4, 8, 8);
            });
        });
        // window-selection rectangle: blue solid = window (left-to-right), green dashed = crossing (right-to-left), AutoCAD convention
        if (dragRect) {
            const crossing = dragRect.x1 < dragRect.x0;
            ctx.strokeStyle = crossing ? '#3fb950' : '#58a6ff';
            ctx.fillStyle = crossing ? 'rgba(63,185,80,0.10)' : 'rgba(88,166,255,0.12)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash(crossing ? [6, 4] : []);
            const x = Math.min(dragRect.x0, dragRect.x1), y = Math.min(dragRect.y0, dragRect.y1);
            const w = Math.abs(dragRect.x1 - dragRect.x0), h = Math.abs(dragRect.y1 - dragRect.y0);
            ctx.fillRect(x, y, w, h);
            ctx.strokeRect(x, y, w, h);
            ctx.setLineDash([]);
        }
    };

    // ---------- floating UNDO chip ----------
    let undoChip = null;
    function refreshUndoChip() {
        if (!undoChip) {
            undoChip = document.createElement('button');
            undoChip.id = 'scUndoChip';
            undoChip.innerText = '↺ UNDO';
            undoChip.style.cssText = 'position:fixed;right:84px;top:134px;z-index:19;display:none;padding:6px 11px;border-radius:20px;background:#161b22;border:1px solid #ffd54f;color:#ffd54f;font-size:12px;font-weight:bold;opacity:.9;box-shadow:0 3px 10px rgba(0,0,0,.5);';
            undoChip.onclick = () => { selectedIndices.clear(); hideQuickMenu(); undo(); refreshUndoChip(); };
            document.body.appendChild(undoChip);
            const rc = document.createElement('button'); rc.id = 'scRedoChip'; rc.innerText = 'REDO ↻';
            rc.style.cssText = undoChip.style.cssText; rc.style.left = 'auto'; rc.style.right = '8px';
            rc.onclick = () => { selectedIndices.clear(); hideQuickMenu(); redo(); refreshUndoChip(); cmdPrompt.innerText = 'REDO DONE'; };
            document.body.appendChild(rc);
        }
        { const tp = (window.SC_panelTop ? window.SC_panelTop + 80 : (window.SC_notesTop || 104) + 34) + 'px'; undoChip.style.top = tp; const r0 = document.getElementById('scRedoChip'); if (r0) r0.style.top = tp; }
        const rcb = document.getElementById('scRedoChip');
        if (rcb) rcb.style.display = (typeof redoStack !== 'undefined' && redoStack.length > 0) ? 'block' : 'none';
        undoChip.style.display = 'none'; // v75: the floating UNDO pill is removed (Undo lives in the left column)
    }
    window.refreshUndoChipGlobal = refreshUndoChip;
    const origSaveH = window.saveHistory;
    window.saveHistory = function () { window.__scHist = (window.__scHist || 0) + 1; origSaveH(); refreshUndoChip(); };
    const origUndo = window.undo;
    window.__origRedo = redo;
    window.redo = function () { window.__origRedo(); selectedIndices.clear(); hideQuickMenu(); refreshUndoChip(); };
    window.undo = function () { origUndo(); selectedIndices.clear(); hideQuickMenu(); refreshUndoChip(); };

    // Arming ANY command hides the quick menu (it must never cover the canvas
    // while a command is picking points).
    const origActivateTS = window.activateTool;
    window.activateTool = function (tool, msg) {
        hideQuickMenu();
        origActivateTS(tool, msg);
    };

    // ---------- boot ----------
    window.addEventListener('load', () => {
        wrapCompletion();
        enterSelectMode();
        refreshUndoChip();
    });
    // board open (home hidden) -> Pan is the active tool
    { let homeWas = true, toolAtHome = null; setInterval(() => { const h = document.getElementById('scHome'); const vis = !!h && getComputedStyle(h).display !== 'none' && h.offsetHeight > 0; if (vis) toolAtHome = activeTool; if (homeWas && !vis) { /* a command picked right after the board opened stays armed; only a leftover tool is reset */ if (activeTool === toolAtHome || activeTool === 'pan') { try { enterSelectMode(); } catch (e) {} } } homeWas = vis; }, 300); }
    window.SC_touchsel = { scaleEntity, rotateEntity, mirrorEntity, enterSelectMode, gripPoints, showQuickMenu, hideQuickMenu, refreshUndoChip: () => refreshUndoChip() };
})();
