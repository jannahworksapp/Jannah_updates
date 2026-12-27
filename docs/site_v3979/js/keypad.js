// ============================================================================
// KEYPAD - numeric point entry during commands (GstarCAD/DWG FastView mobile
// guide 3.3.6: polar or relative coordinates keyed in while drafting/editing,
// plus absolute E/N like the coordinate marker). ADDITIVE: touch picking is
// untouched; the keypad only feeds the active tool a computed point.
// Modes: POLAR (distance + azimuth from North, survey convention),
//        RELATIVE (dE / dN from last picked point),
//        ABSOLUTE (E / N coordinates, like the FastView coordinate marker).
// ============================================================================
(function () {
    let kpMode = 'polar'; // polar | rel | abs
    let kpEl = null, kpChip = null, kpOpen = false; // collapsed by default: never covers the drawing

    function kpVisible() {
        if (!toolHandlers.has(activeTool) || activeTool === 'select' || activeTool === 'pan' || kpNoRef()) return false;
        return stepPoints.length > 0 || kpMode === 'abs'; // absolute entry needs no reference point
    }
    function kpNoRef() {
        // tools whose next pick is an entity tap, not a coordinate (extend/trim/offset pick entities)
        return activeTool === 'trimLine' || activeTool === 'extendLine' || activeTool === 'offset'
            || activeTool === 'delete' || activeTool === 'modPoint' || activeTool === 'selectObj'
            || activeTool === 'soLineSta';
    }

    function buildKeypad() {
        kpEl = document.createElement('div');
        kpEl.id = 'scKeypad';
        kpEl.style.cssText = 'position:fixed;left:8px;right:76px;bottom:214px;z-index:21;display:none;' +
            'background:#161b22;border:1px solid #30363d;border-radius:14px;padding:8px 10px;' +
            'box-shadow:0 4px 14px rgba(0,0,0,.55);color:#e6edf3;font-size:13px;';
        kpEl.innerHTML =
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<button class="sc-chip" data-m="polar"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><path d="M3 20h18L3 4z"/><path d="M8 20a5 5 0 0 0-3-4"/></svg>Dist+Az</button>' +
            '<button class="sc-chip" data-m="rel">Δ E/N</button>' +
            '<button class="sc-chip" data-m="abs">E , N</button>' +
            '<span id="scKpName" style="flex:1;min-width:0;align-self:center;font-size:10px;color:#8b949e;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;"></span>' +
            '<button class="sc-chip" id="scKpClose" style="border-color:#8b949e">✕</button>' +
            '</div>' +
            '<div style="display:flex;gap:6px;align-items:center;">' +
            '<input id="scKpV1" type="number" inputmode="decimal" step="any" style="flex:1;min-width:0;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:9px 8px;font-size:15px;">' +
            '<input id="scKpV2" type="number" inputmode="decimal" step="any" style="flex:1;min-width:0;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:9px 8px;font-size:15px;">' +
            '<button class="sc-chip" id="scKpGo" style="background:#238636;border-color:#238636;color:#fff;font-weight:bold;font-size:16px;">✓</button>' +
            '</div>' +
            '<div id="scKpZrow" style="display:none;margin-top:6px;">' +
            '<input id="scKpV3" type="number" inputmode="decimal" step="any" placeholder="Z (m)" style="width:100%;box-sizing:border-box;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:9px 8px;font-size:15px;">' +
            '</div>' +
            '<div id="scKpHint" style="margin-top:4px;color:#8b949e;font-size:11px;"></div>';
        document.body.appendChild(kpEl);
        kpChip = document.createElement('button');
        kpChip.id = 'scKpChip';
        kpChip.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>Dist+Az / E,N';
        kpChip.style.cssText = 'position:fixed;left:70px;bottom:104px;z-index:21;display:none;background:#161b22;color:#e6edf3;border:1px solid #30363d;border-radius:16px;padding:6px 12px;font-size:12px;font-weight:bold;box-shadow:0 2px 8px rgba(0,0,0,.5);';
        kpChip.onclick = () => { kpOpen = true; refreshKeypad(); };
        document.body.appendChild(kpChip);
        kpEl.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { kpMode = b.getAttribute('data-m'); refreshKeypad(); });
        kpEl.querySelector('#scKpClose').onclick = () => { kpOpen = false; refreshKeypad(); };
        kpEl.querySelector('#scKpGo').onclick = applyKeypad;
        kpEl.querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') applyKeypad(); }));
    }

    function refreshKeypad() {
        if (!kpEl) return;
        if (!kpVisible()) { kpEl.style.display = 'none'; if (kpChip) kpChip.style.display = 'none'; return; }
        if (kpChip) kpChip.style.display = kpOpen ? 'none' : 'block';
        if (!kpOpen) { kpEl.style.display = 'none'; return; }
        kpEl.style.display = 'block';
        try { const kn = kpEl.querySelector('#scKpName'); if (kn) kn.style.display = 'none'; const kh = kpEl.querySelector('#scKpHint'); if (kh) kh.setAttribute('data-nm', String(activeTool || '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase()); if (false) kn.textContent = String(activeTool || '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase() + ' \u00B7 \u2713 Enter point / \u0625\u062F\u062E\u0627\u0644 \u00B7 \u2715 Close / \u0625\u063A\u0644\u0627\u0642'; } catch (_) {}
        { const zr = kpEl.querySelector('#scKpZrow'); if (zr) zr.style.display = (activeTool === 'dist3d') ? 'block' : 'none'; } // Z only where a point carries an elevation (DIST 3D / 3D Slope); every other command's panel is unchanged
        kpEl.querySelectorAll('[data-m]').forEach(b => {
            const on = b.getAttribute('data-m') === kpMode;
            b.style.background = on ? '#1f6feb' : '';
            b.style.borderColor = on ? '#1f6feb' : '';
            b.style.color = on ? '#fff' : '';
        });
        const v1 = kpEl.querySelector('#scKpV1'), v2 = kpEl.querySelector('#scKpV2'), hint = kpEl.querySelector('#scKpHint');
        if (kpMode === 'polar') {
            v1.placeholder = 'Distance (m)'; v2.placeholder = 'Azimuth° from North';
            hint.innerText = 'From last point: distance + azimuth (0=N, 90=E, 180=S, 270=W)';
        } else if (kpMode === 'rel') {
            v1.placeholder = 'dE (m)'; v2.placeholder = 'dN (m)';
            hint.innerText = 'From last point: easting/northing deltas';
        } else {
            v1.placeholder = 'E (m)'; v2.placeholder = 'N (m)';
            hint.innerText = 'Absolute coordinates of the new point';
        }
        { const nmv = hint.getAttribute('data-nm'); hint.innerText = nmv + ' \u00B7 \u2713 Enter point / \u0625\u062F\u062E\u0627\u0644 \u00B7 \u2715 Close / \u0625\u063A\u0644\u0627\u0642\n' + hint.innerText; hint.style.whiteSpace = 'pre-line'; }
    }

    function applyKeypad() {
        if (!kpEl || kpEl.style.display === 'none') return;
        const PN = t => (typeof window.SC_num === 'function') ? window.SC_num(t) : parseFloat(t);
        const a = PN(kpEl.querySelector('#scKpV1').value);
        const b = PN(kpEl.querySelector('#scKpV2').value);
        if (isNaN(a) || isNaN(b)) { cmdPrompt.innerText = 'KEYPAD: enter both numbers'; return; }
        const ref = stepPoints.length > 0 ? stepPoints.at(-1) : null;
        let e, n;
        if (kpMode === 'polar') {
            if (!ref) { cmdPrompt.innerText = 'KEYPAD: pick a first point before Dist+Az'; return; }
            e = ref.e + a * Math.sin(b * Math.PI / 180);
            n = ref.n + a * Math.cos(b * Math.PI / 180);
        } else if (kpMode === 'rel') {
            if (!ref) { cmdPrompt.innerText = 'KEYPAD: pick a first point before dE/dN'; return; }
            e = ref.e + a; n = ref.n + b;
        } else {
            e = a; n = b;
        }
        let z = (ref && typeof ref.z === 'number' && isFinite(ref.z)) ? ref.z : undefined;
        { const zv3 = kpEl.querySelector('#scKpV3'); // DIST 3D: the Z typed for this point, never the previous point's Z
          if (zv3 && zv3.parentNode && zv3.parentNode.style.display !== 'none') { const raw = String(zv3.value).trim(); const zz = raw === '' ? NaN : PN(raw); z = isNaN(zz) ? undefined : zz; } }
        if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)({ e: e, n: n, z: z });
            kpEl.querySelector('#scKpV1').value = '';
            kpEl.querySelector('#scKpV2').value = '';
            { const zv3c = kpEl.querySelector('#scKpV3'); if (zv3c) zv3c.value = ''; }
            render();
        }
    }

    // Refresh alongside the render chain (additive wrap, same pattern as io_data/touchsel)
    function hookKeypad() {
        const prevRender = render;
        render = function () { prevRender(); refreshKeypad(); };
        const prevActivate = window.activateTool;
        window.activateTool = function (t, p) { kpOpen = false; prevActivate(t, p); refreshKeypad(); };
        const prevSetPan = window.setPanMode;
        window.setPanMode = function () { prevSetPan(); refreshKeypad(); };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { buildKeypad(); hookKeypad(); });
    } else {
        buildKeypad(); hookKeypad();
    }
    window.SC_keypad = {
        refresh: refreshKeypad,
        apply: applyKeypad,
        show: function (mode) { kpMode = mode || kpMode; kpOpen = true; refreshKeypad(); }
    };
})();
