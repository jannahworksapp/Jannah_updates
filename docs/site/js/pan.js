// SurveyCAD Pro - FINGER PAN (additive). AutoCAD mobile / Maps behavior:
//  * idle (SELECT, nothing waiting for a point): one-finger drag PANS the drawing, with inertia.
//    (Window-select stays available: Settings > Drag mode = "Window select", or the Window tool.)
//  * during a command: one finger still moves the crosshair (precise pick); TWO fingers pan + pinch zoom.
//  * lifting one finger after a pinch never places a point by accident.
(function () {
    window.SC_dragMode = (function () { try { return localStorage.getItem('sc_dragmode') || 'window'; } catch (_) { return 'window'; } })();
    let st = null, multi = false, raf = 0;
    let vx = 0, vy = 0, lastT = 0;
    function stopInertia() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    function canPan1() { return ((activeTool === 'select' && window.SC_dragMode === 'pan') || (window.SC_panOn && (activeTool === 'select' || activeTool === 'pan'))) && !window.SC_gripDragActive; }
    // a cancelled touch (system gesture, palm, notification pull) must never leave pan locked
    function resetAll() { multi = false; st = null; window.SC_skipTap = false; window.SC_gripDragActive = false; try { isDragging = false; showCrosshair = false; initialPinchDist = null; } catch (_) {} }
    canvas.addEventListener('touchcancel', () => { resetAll(); try { render(); } catch (_) {} }, { passive: true });
    window.addEventListener('blur', resetAll);
    canvas.addEventListener('touchstart', e => {
        if (e.touches.length === 1) { window.SC_skipTap = false; multi = false; }
        stopInertia();
        if (e.touches.length >= 2) { multi = true; st = null; return; }
        multi = false;
        const t = e.touches.item(0);
        st = { x: t.clientX, y: t.clientY, moved: false, D: 0 };
        vx = vy = 0; lastT = performance.now();
    }, { passive: true });
    canvas.addEventListener('touchmove', e => {
        if (e.touches.length >= 2) { multi = true; window.SC_skipTap = true; vx = vy = 0; return; }
        if (multi) { window.SC_skipTap = true; return; } // one finger left after a pinch
        if (!st || !canPan1()) return;
        const t = e.touches.item(0);
        const dx = t.clientX - st.x, dy = t.clientY - st.y;
        if (!st.moved && Math.hypot(dx, dy) < 8) return;
        if (!st.moved && window.SC_hitGripAt && window.SC_hitGripAt(st.x, st.y)) return;
        st.moved = true;
        window.SC_skipTap = true;          // a pan is not a tap-select
        offsetX += dx; offsetY += dy; st.D += Math.hypot(dx, dy);
        const now = performance.now(), dt = Math.max(1, now - lastT);
        vx = 0.8 * vx + 0.2 * (dx / dt * 16); vy = 0.8 * vy + 0.2 * (dy / dt * 16);
        lastT = now; st.x = t.clientX; st.y = t.clientY;
        try { followGps = false; } catch (_) {}
        /* v3491: a pan only translates the picture, so the cached frame is moved instead of redrawing the board */
        if (window.panBlit) window.panBlit(); else render();
    }, { passive: true });
    canvas.addEventListener('touchend', e => {
        if (e.touches.length === 0) {
            if (multi) { multi = false; st = null; return; }
            if (st && st.moved && (Math.abs(vx) > 1 || Math.abs(vy) > 1) && performance.now() - lastT < 80) {
                const cap = 0.5 * st.D; let run = 0; // A10: the coast after release never exceeds half of the dragged distance (total <= 1.5x the finger)
                const step = () => {
                    vx *= 0.93; vy *= 0.93;
                    if (Math.abs(vx) < 0.3 && Math.abs(vy) < 0.3) { raf = 0; return; }
                    run += Math.hypot(vx, vy); if (run > cap) { raf = 0; return; }
                    offsetX += vx; offsetY += vy; if (window.panBlit) window.panBlit(); else render();
                    raf = requestAnimationFrame(step);
                };
                raf = requestAnimationFrame(step);
            }
            st = null;
        }
    }, { passive: true });

    function hookSettings() {
        const orig = modalHandlers.get('settings'); if (!orig) return;
        modalHandlers.set('settings', function () {
            orig.apply(this, arguments);
            if (document.getElementById('scDragSec')) return;
            const secs = document.querySelectorAll('.sc-set-section'); const last = secs[secs.length - 1]; if (!last) return;
            const d = document.createElement('div'); d.className = 'sc-set-section'; d.id = 'scDragSec';
            d.innerHTML = '<div class="sc-set-title">One-finger drag (no command)</div><div class="sc-chips">' +
                [['pan', 'Pan (like a mouse)'], ['window', 'Window select']].map(o => '<button class="sc-chip' + (window.SC_dragMode === o[0] ? ' on' : '') + '" data-d="' + o[0] + '">' + o[1] + '</button>').join('') +
                '</div><div class="sc-note">Two fingers always pan + pinch-zoom, also during commands.</div>';
            last.parentNode.insertBefore(d, last.nextSibling);
            d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { window.SC_dragMode = b.getAttribute('data-d'); try { localStorage.setItem('sc_dragmode', window.SC_dragMode); } catch (_) {} modalHandlers.get('settings')(); });
        });
    }
    setTimeout(hookSettings, 50);
})();

// UNDO inside a running command removes the LAST PICKED POINT first (AutoCAD "U" option /
// FastView step-back) instead of undoing an older, already finished drawing action.
(function () {
    const prev = window.undo;
    window.undo = function () {
        if (stepPoints.length > 0 && activeTool !== 'select' && activeTool !== 'pan') {
            /* v3563 (Main): a placed COPY keeps its base point for the next placement, so this press used to remove
               that spent base point and change nothing on screen - one Undo after a copy looked dead. Now, when a copy
               has been placed, this press leaves the copy loop and undoes the copy itself, exactly like MOVE. */
            if (window.SC_copyPlaced && activeTool === 'selCopy') {
                window.SC_copyPlaced = 0;
                try { if (window.SC_enterSelectMode) window.SC_enterSelectMode('COPY: undo'); } catch (_) { }
                stepPoints = new Array();
                return prev.apply(this, arguments);
            }
            stepPoints = stepPoints.slice(0, -1);
            /* v3938 (Main 27 Dec 00:05): the undo line was English, so the language pack translated only the part after
               'UNDO: ' and the user saw a mixed line. The Arabic wording is the one already used in js/b4.js:1510. */
            cmdPrompt.innerText = window.SC_one
                ? window.SC_one('تراجع: حُذفت آخر نقطة (' + stepPoints.length + ' متبقية). اختر النقطة التالية.', 'UNDO: last point removed (' + stepPoints.length + ' kept). Pick the next point.')
                : 'UNDO: last point removed (' + stepPoints.length + ' kept). Pick the next point.';
            render();
            return;
        }
        return prev.apply(this, arguments);
    };
})();

// GPS STATUS: say exactly what is missing (permission / phone location off / no signal), with a timeout.
(function () {
    const orig = window.locateMe;
    if (typeof orig !== 'function') return;
    async function permState() { try { return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (_) { return 'unknown'; } }
    window.locateMe = function () {
        const hadFix = (typeof liveGpsPos !== 'undefined' && !!liveGpsPos);
        const r = orig.apply(this, arguments);
        // v284 (Main): with a fix already on screen the honest message is CENTERED ON YOU +/-X m, which centerOnGps
        // has just written; the permission text below used to overwrite it with "searching for satellites".
        if (hadFix) return r;
        (async () => {
            const ps = await permState();
            const h = window.SC_geoHelp;
            if (ps === 'denied' && h) { cmdPrompt.innerText = 'GPS: permission DENIED. ' + h(1)[1]; return; }
            if (ps === 'prompt') { cmdPrompt.innerText = 'GPS: tap ALLOW on the browser location question.'; }
            else cmdPrompt.innerText = 'GPS: permission OK, searching for satellites (stay in open sky)...';
            setTimeout(() => {
                if (typeof liveGpsPos !== 'undefined' && liveGpsPos) return;
                permState().then(s2 => {
                    if (s2 === 'denied' && h) cmdPrompt.innerText = 'GPS: permission DENIED. ' + h(1)[1];
                    else if (s2 === 'granted') cmdPrompt.innerText = 'GPS: permission OK but NO FIX after 20 s. Turn on phone Location (High accuracy) and go to open sky.';
                    else cmdPrompt.innerText = 'GPS: no answer after 20 s. You did not allow location, or the browser blocks it here.';
                });
            }, 20000);
        })();
        return r;
    };
})();
