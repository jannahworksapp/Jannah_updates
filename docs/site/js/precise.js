// SurveyCAD Pro - PRECISION TOUCH (Phase-7, additive): grip-drag editing,
// adjust-last-point before confirm, long-press magnifier (DWG FastView 3.1 / 3.3.3 / 4.1.1).
(function () {
    const canvas = document.getElementById('cadCanvas');

    // ---------- shared helpers ----------
    function setGrip(ent, i, e, n) {
        // v3491: the undo snapshot holds the entity list only, so an entity about to change in place is copied first
        try { if (window.SC_cow) { const _k = entities.indexOf(ent); if (_k >= 0) { window.SC_cow(_k); ent = entities[_k]; } } } catch (_) { }
        if (ent.type === 'point' || ent.type === 'text') { ent.e = e; ent.n = n; return; }
        if (ent.type === 'line' || ent.type === 'leader') { (i === 0 ? ent.p1 : ent.p2).e = e; (i === 0 ? ent.p1 : ent.p2).n = n; return; }
        if (ent.type === 'pline' || ent.type === 'rect') { if (ent.pts[i]) { ent.pts[i].e = e; ent.pts[i].n = n; } return; }
        if (ent.type === 'circle' || ent.type === 'arc') { ent.center.e = e; ent.center.n = n; return; }
    }
    function hitTestGrips(cx, cy) {
        let hit = null;
        selectedIndices.forEach(idx => {
            const ent = entities.at(idx);
            if (window.SC_gripsV2 && ent && ent.type !== 'point' && ent.type !== 'text') return;
            window.SC_touchsel.gripPoints(ent).forEach((p, gi) => {
                const s = worldToScreen(p.e, p.n);
                if (Math.hypot(s.x - cx, s.y - cy) < 20) hit = { ent, gi };
            });
        });
        return hit;
    }
    function hitLastStepPoint(cx, cy) {
        if (!stepPoints.length) return false;
        const p = stepPoints.at(-1);
        const s = worldToScreen(p.e, p.n);
        return Math.hypot(s.x - cx, s.y - cy) < 22;
    }
    const isDrawTool = () => activeTool && activeTool !== 'pan' && activeTool !== 'select' && activeTool !== 'idPoint' && toolHandlers.has(activeTool);

    // ---------- state ----------
    let cand = null;          // {kind:'grip'|'adjust', ent, gi, sx, sy, timer}
    let activeDrag = null;    // armed drag: {kind, ent, gi}
    let mag = null;           // magnifier overlay state
    let magTimer = null;

    function cancelCand() { if (cand) { clearTimeout(cand.timer); cand = null; } }

    // ---------- magnifier ----------
    // v75: the loupe is centred on the POINT THAT WILL BE PICKED (snapped point if a snap is active,
    // otherwise the crosshair position = finger minus FINGER_OFFSET_Y), not on the finger.
    // It is small, semi-transparent and parked in the top corner away from the finger, so it never covers the pick area or the prompt.
    // v75: the loupe never covers the drawing. It is a wide panel parked in the top bar area
    // (above the board), showing 3x the area around the point that will be picked, crosshair at its exact centre.
    const MZ = 3;
    function magSize() {
        // the top bar (buttons row + coordinates row) is above the drawing's useful area: park the loupe there
        let bottom = 0;
        try { const sb = document.getElementById('snapStatus') || document.getElementById('coordDisplay'); if (sb) bottom = sb.getBoundingClientRect().bottom; } catch (e) {}
        const H = Math.max(56, Math.min(120, Math.floor(bottom - 6))), W = Math.min(innerWidth - 16, Math.round(H * 2.6));
        return { W: W, H: H };
    }
    function showMag(cx, cy) {
        if (mag) return;
        if (!window.SC_loupeOn()) return;
        const z = magSize();
        const ov = document.createElement('canvas');
        const dpr = Math.min(3, window.devicePixelRatio || 1); ov.width = Math.round(z.W * dpr); ov.height = Math.round(z.H * dpr); ov.style.width = z.W + 'px'; ov.style.height = z.H + 'px';
        ov.id = 'scMagnifier';
        document.body.appendChild(ov);
        mag = { cv: ov, ctx: ov.getContext('2d'), W: z.W, H: z.H, d: dpr };
        drawMag(cx, cy);
    }
    function pickScreen(cx, cy) {
        const r = canvas.getBoundingClientRect();
        try {
            if (typeof cursorWorld !== 'undefined' && cursorWorld && typeof worldToScreen === 'function') {
                const p = worldToScreen(cursorWorld.e, cursorWorld.n);
                return { x: p.x, y: p.y, r: r };
            }
        } catch (e) {}
        return { x: cx - r.left, y: cy - scFingerOff() - r.top, r: r };
    }
    function drawMag(cx, cy) {
        if (!mag) return;
        const c = mag.ctx, W = mag.W, H = mag.H;
        const q = pickScreen(cx, cy), k = canvas.width / (q.r.width || 1);
        c.setTransform(mag.d || 1, 0, 0, mag.d || 1, 0, 0);
        c.clearRect(0, 0, W, H);
        c.save();
        c.beginPath(); c.rect(1, 1, W - 2, H - 2); c.clip();
        c.fillStyle = '#0a0e14'; c.fillRect(0, 0, W, H);
        const sw = W / MZ * k, sh = H / MZ * k;
        c.drawImage(canvas, q.x * k - sw / 2, q.y * k - sh / 2, sw, sh, 0, 0, W, H);
        c.strokeStyle = '#58a6ff'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(W / 2 - 12, H / 2); c.lineTo(W / 2 + 12, H / 2); c.moveTo(W / 2, H / 2 - 12); c.lineTo(W / 2, H / 2 + 12); c.stroke();
        c.restore();
        c.strokeStyle = '#58a6ff'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2);
        mag.cv.style.pointerEvents = 'none';
        mag.cv.style.left = Math.round((innerWidth - W) / 2) + 'px';
        mag.cv.style.top = '3px';
    }
    function hideMag() { if (mag) { mag.cv.remove(); mag = null; } clearTimeout(magTimer); magTimer = null; }

    // ---------- touch handlers (registered after touchsel: run last) ----------
    canvas.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) { cancelCand(); endDrag(false); hideMag(); return; }
        const t = e.touches.item(0);
        // grip drag candidate (select mode with selection)
        if (activeTool === 'select' && selectedIndices.size > 0) {
            const hit = hitTestGrips(t.clientX, t.clientY);
            if (hit) {
                cand = {
                    kind: 'grip', ent: hit.ent, gi: hit.gi, sx: t.clientX, sy: t.clientY,
                    timer: setTimeout(() => {
                        if (!cand) return;
                        activeDrag = { kind: 'grip', ent: cand.ent, gi: cand.gi };
                        window.SC_gripDragActive = true;
                        window.SC_skipTap = true;
                        saveHistory();
                        cand = null;
                        window.SC_hideQuickMenu && window.SC_hideQuickMenu();
                        cmdPrompt.innerText = (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'سحب المقبض: حرّك وأفلت للتثبيت (التراجع يستعيد)' : 'GRIP DRAG: move, release to place (Undo restores)');
                    }, 350)
                };
                return;
            }
        }
        // adjust-last-point candidate (drawing, a step point exists near finger)
        if (isDrawTool() && hitLastStepPoint(t.clientX, t.clientY)) {
            cand = {
                kind: 'adjust', sx: t.clientX, sy: t.clientY,
                timer: setTimeout(() => {
                    if (!cand) return;
                    activeDrag = { kind: 'adjust' };
                    window.SC_gripDragActive = true;
                    window.SC_skipTap = true;
                    cand = null;
                    cmdPrompt.innerText = (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تعديل النقطة: اسحب وأفلت للتثبيت' : 'ADJUST POINT: drag, release to keep');
                }, 350)
            };
            return;
        }
        // magnifier candidate (single finger hold in draw mode)
        if (isDrawTool()) {
            const mx = t.clientX, my = t.clientY;
            magTimer = setTimeout(() => showMag(mx, my), 450);
        }
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
        if (e.touches.length !== 1) return;
        const t = e.touches.item(0);
        if (cand && Math.hypot(t.clientX - cand.sx, t.clientY - cand.sy) > 12) cancelCand();
        if (magTimer && !mag && cand === null && Math.hypot(1, 1)) { /* magnifier stays armed until move>15 */ }
        if (mag) drawMag(t.clientX, t.clientY);
        if (!activeDrag) return;
        const w = screenToWorld(t.clientX, t.clientY);
        if (activeDrag.kind === 'grip') {
            setGrip(activeDrag.ent, activeDrag.gi, w.e, w.n);
        } else {
            const p = stepPoints.at(-1);
            p.e = w.e; p.n = w.n;
        }
        render();
    }, { passive: true });

    function endDrag(commit) {
        if (!activeDrag) return;
        activeDrag = null;
        window.SC_gripDragActive = false;
        if (commit) { cmdPrompt.innerText = activeTool === 'select' ? (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تم نقل المقبض (التراجع يستعيد)' : 'GRIP MOVED (Undo restores)') : (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تم تعديل النقطة' : 'POINT ADJUSTED'); render(); }
        else window.SC_skipTap = false;
    }
    canvas.addEventListener('touchend', () => {
        if (activeDrag) endDrag(true);
        hideMag();
        cancelCand();
    });
    canvas.addEventListener('touchcancel', () => { endDrag(false); hideMag(); cancelCand(); });

    // mouse parity (desktop testing)
    let mDown = false;
    canvas.addEventListener('mousedown', e => { if (e.button === 0) { mDown = true; } });
    canvas.addEventListener('mouseup', () => { mDown = false; });
})();

// v78: Settings > Loupe: ON/OFF toggle. v273: stored in SC_UserPrefs.loupe (true/false) like every other setting;
// an old sc_loupe='off' is still honoured until the user flips the switch once.
window.SC_loupeOn = function () { try { const p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}') || {}; if (typeof p.loupe === 'boolean') return p.loupe; } catch (_) {} return localStorage.getItem('sc_loupe') !== 'off'; };
(function () {
    new MutationObserver(() => {
        const pg = document.getElementById('scSetPage');
        if (!pg || pg.querySelector('#scLoupeGrp')) return;
        const body = pg.querySelector('.sc-sp-body'); if (!body) return;
        const on = window.SC_loupeOn();
        const g = document.createElement('div'); g.className = 'sc-sp-grp'; g.id = 'scLoupeGrp';
        g.innerHTML = '<div class="sc-sp-gt">Loupe (magnifier)</div><div class="sc-sp-row"><span>Show loupe when holding in a draw command</span><button class="sc-sw' + (on ? ' on' : '') + '" id="scLoupeSw" role="switch" aria-checked="' + on + '"><i></i></button></div>';
        body.appendChild(g);
        g.querySelector('#scLoupeSw').onclick = ev => { const b = ev.currentTarget, v = !b.classList.contains('on'); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); localStorage.setItem('sc_loupe', v ? 'on' : 'off'); try { window.SC_setPref('loupe', v); } catch (_) {} };
    }).observe(document.body, { childList: true });
})();
