// ============================================================================
// SurveyCAD Pro - COMMAND OPTIONS BAR (js/cmdopts.js)
// ADDITIVE module. While a pick-based command is active, a small options bar
// offers CAD-style entry methods, like AutoCAD command options:
//   [Pick on screen] (default, unchanged) | Type E,N,Z | Use Point ID |
//   Dist & Azimuth from last picked point.
// Typed points are fed to the ACTIVE tool handler exactly like a screen tap,
// so no tool's internal behavior changes. Bar hides when the command ends.
// ============================================================================
(function () {
    let bar = null;

    function feed(pt) {
        if (activeTool === 'pan' || !toolHandlers.has(activeTool)) return;
        toolHandlers.get(activeTool)({ e: pt.e, n: pt.n, z: pt.z });
        render();
    }

    function parseDMS(s) {
        s = String(s).trim().replace(/[°\s]+/g, '-').replace(/--+/g, '-').replace(/-$/, '');
        if (!isNaN(parseFloat(s)) && isFinite(s) && !s.includes('-')) return parseFloat(s);
        const parts = s.split('-').map(Number);
        if (parts.some(isNaN)) return NaN;
        const sign = parts[0] < 0 ? -1 : 1;
        return sign * (Math.abs(parts[0]) + (parts[1] || 0) / 60 + (parts[2] || 0) / 3600);
    }

    function typeCoords() {
        if (window.SC_keypad) { window.SC_keypad.show('abs'); return; }
        const v = prompt('Type coordinates as: Easting, Northing [, Z]', '320500.000, 3320500.000');
        if (!v) return;
        const p = v.split(',').map(x => parseFloat(x.trim()));
        if (p.length < 2 || isNaN(p[0]) || isNaN(p[1])) { alert('Could not read coordinates. Use: E, N or E, N, Z'); return; }
        feed({ e: p[0], n: p[1], z: (typeof p[2] === 'number' && isFinite(p[2])) ? p[2] : undefined });
    }

    async function usePointId() {
        const id = await SC_ask('Type the EXISTING POINT ID to use:', '');
        if (!id) return;
        const ent = entities.find(e => e.type === 'point' && e.id === id.trim());
        if (!ent) { alert('No point with ID "' + id.trim() + '" in this project.'); return; }
        feed({ e: ent.e, n: ent.n, z: (typeof ent.z === 'number' && isFinite(ent.z)) ? ent.z : undefined });
    }

    function distAz() {
        if (!stepPoints || stepPoints.length === 0) {
            alert('Dist & Az works FROM the last picked point. Pick or type the first point of the command, then use Dist & Az.');
            return;
        }
        if (window.SC_keypad) { window.SC_keypad.show('polar'); return; }
        const base = stepPoints.at(-1);
        const v = prompt('Distance (m), Azimuth (decimal or D-M-S, clockwise from North):', '25.000, 45-30-00');
        if (!v) return;
        const p = v.split(',');
        const d = parseFloat((p[0] || '').trim());
        const az = parseDMS((p[1] || '').trim());
        if (isNaN(d) || isNaN(az)) { alert('Could not read distance/azimuth. Example: 25.000, 45-30-00'); return; }
        const rad = az * Math.PI / 180;
        feed({ e: base.e + d * Math.sin(rad), n: base.n + d * Math.cos(rad), z: (typeof base.z === 'number' && isFinite(base.z)) ? base.z : undefined });
    }

    let barCollapsed = false, cancelOnly = false;
    function refreshBarChrome() {
        if (!bar) return;
        // FINISH mirrors the app's own btnFinish visibility (e.g. pline after 2 pts)
        const canFinish = !!(activeTool && btnFinish && getComputedStyle(btnFinish).display !== 'none');
        bar.querySelector('.sc-opt-fin').style.display = (!barCollapsed && canFinish) ? 'block' : 'none';
        // always say WHICH command this bar belongs to and what to do (never a bare tick/cross box)
        const nm = bar.querySelector('.sc-opt-name'), tn = String(activeTool || '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase();
        const ins = String(cmdPrompt.innerText || '').replace(/\s+/g, ' ').trim();
        nm.innerHTML = '<b></b><i></i><u>' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&SC_lang()==='ar');}catch(e){return false;}})() ? '\u2714 \u0625\u0646\u0647\u0627\u0621 \u00B7 \u2715 \u0625\u0644\u063A\u0627\u0621' : '\u2714 Finish / \u0625\u0646\u0647\u0627\u0621 \u00B7 \u2715 Cancel / \u0625\u0644\u063A\u0627\u0621') + '</u>';
        nm.firstChild.textContent = tn; { const _a = (window.SC_arCmd ? SC_arCmd(tn) : '') || (window.SC_arLabel ? SC_arLabel(tn) : ''); if (_a) nm.firstChild.setAttribute('data-ar', _a); else nm.firstChild.removeAttribute('data-ar'); } nm.children[1].textContent = ins.replace(/^[A-Za-z0-9 \/&()+\-]{2,40}?(\[[^\]]*\])?\s*:\s*/, ''); { const ar = window.SC_arPrompt ? window.SC_arPrompt(nm.children[1].textContent) : ''; if (ar) nm.children[1].setAttribute('data-ar', ar); }
        nm.style.display = (barCollapsed || cancelOnly) ? 'block' : 'none';
        bar.querySelector('.sc-opt-lbl').title = tn;
        const isP = !barCollapsed && activeTool === 'pline' && typeof stepPoints !== 'undefined';
        bar.querySelector('.sc-opt-pu').style.display = (isP && stepPoints.length >= 1) ? 'block' : 'none';
        bar.querySelector('.sc-opt-pc').style.display = (isP && stepPoints.length >= 3) ? 'block' : 'none';
        bar.querySelector('.sc-opt-row').style.display = barCollapsed ? 'none' : 'flex';
        bar.querySelector('.sc-opt-lbl').style.display = barCollapsed ? 'none' : 'block';
        bar.querySelector('.sc-opt-coll').innerText = barCollapsed ? '▴' : '▾';
        bar.classList.toggle('collapsed', barCollapsed);
        if (cancelOnly) { ['.sc-opt-pu', '.sc-opt-pc', '.sc-opt-row', '.sc-opt-lbl', '.sc-opt-coll'].forEach(q => { bar.querySelector(q).style.display = 'none'; }); bar.querySelector('.sc-opt-fin').style.display = canFinish ? 'block' : 'none'; }
    }
    function showBar() {
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'scOptBar';
            bar.innerHTML =
                '<span class="sc-opt-lbl" data-ar="الخيارات:">OPTIONS:</span>' +
                '<span class="sc-opt-name"></span>' +
                '<div class="sc-opt-row">' +
                '<button class="sc-opt-btn" data-o="pick"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>Pick</button>' +
                '<button class="sc-opt-btn" data-o="type"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>E,N,Z</button>' +
                '<button class="sc-opt-btn" data-o="pid"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/></svg>Point ID</button>' +
                '<button class="sc-opt-btn" data-o="da"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><path d="M3 20h18L3 4z"/><path d="M8 20a5 5 0 0 0-3-4"/></svg>Dist+Az</button>' +
                '</div>' +
                '<button class="sc-opt-btn sc-opt-pu" data-ar="تراجع نقطة" style="display:none">UNDO PT</button>' +
                '<button class="sc-opt-btn sc-opt-pc" data-ar="إغلاق" style="display:none">CLOSE</button>' +
                '<button class="sc-opt-btn sc-opt-fin" data-ar="إنهاء ✔">FINISH ✔</button>' +
                '<button class="sc-opt-btn sc-opt-coll" title="Hide bar">▾</button>' +
                '<button class="sc-opt-btn sc-opt-cancel" title="Cancel command">✕</button>';
            document.body.appendChild(bar);
            { const A = { pick: 'اختيار', type: 'إدخال', pid: 'رقم نقطة', da: 'مسافة/سمت' }; bar.querySelectorAll('.sc-opt-btn').forEach(b => { if (A[b.dataset.o]) b.setAttribute('data-ar', A[b.dataset.o]); }); }
            bar.querySelector('[data-o="pick"]').onclick = () => { cmdPrompt.innerText = 'Pick points on screen (default).'; };
            bar.querySelector('[data-o="type"]').onclick = typeCoords;
            bar.querySelector('[data-o="pid"]').onclick = usePointId;
            bar.querySelector('[data-o="da"]').onclick = distAz;
            { // FINISH acts on pointerdown/touchstart (the bar can move a line between press and release when the prompt text wraps), once per press
                const fin = bar.querySelector('.sc-opt-fin'); let lastAt = 0;
                const go = ev => { if (ev && ev.preventDefault) ev.preventDefault(); if (ev && ev.stopPropagation) ev.stopPropagation(); const t = Date.now(); if (t - lastAt < 600) return; lastAt = t; try { btnFinish.click(); } catch (_) {} };
                fin.addEventListener('pointerdown', go); fin.addEventListener('touchstart', go, { passive: false });
                fin.addEventListener('pointerup', ev => { ev.stopPropagation(); }); fin.addEventListener('touchend', ev => { ev.preventDefault(); ev.stopPropagation(); }, { passive: false });
                fin.onclick = ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); go(null); };
            }
            ['pointerdown', 'touchstart'].forEach(n => bar.addEventListener(n, () => { window.SC_optBarDown = Date.now(); }, true));
            bar.querySelector('.sc-opt-pu').onclick = () => { if (activeTool === 'pline' && stepPoints.length) { stepPoints.pop(); cmdPrompt.innerText = 'POLYLINE: last vertex removed, ' + stepPoints.length + ' pts'; if (stepPoints.length < 2) btnFinish.style.display = 'none'; render(); refreshBarChrome(); } };
            bar.querySelector('.sc-opt-pc').onclick = () => { if (activeTool === 'pline' && stepPoints.length >= 3) { const f = stepPoints[0]; toolHandlers.get('pline')({ e: f.e, n: f.n, z: f.z || 0 }); render(); refreshBarChrome(); } };
            setInterval(() => { try { refreshBarChrome(); if (!activeTool && /^Options hidden/.test(cmdPrompt.innerText || '')) cmdPrompt.innerText = 'PAN: drag to move the view. Tap an item to select it.'; } catch (_) {} }, 300);
            bar.querySelector('.sc-opt-coll').onclick = () => { barCollapsed = !barCollapsed; refreshBarChrome(); };
            bar.querySelector('.sc-opt-cancel').onclick = () => { cancelOnly = false; try { setPanMode(); } catch (_) { hideBar(); } cmdPrompt.innerText = 'Command cancelled. Nothing was changed.'; };
            // keep the in-bar FINISH in sync with the app's own FINISH button
            new MutationObserver(() => refreshBarChrome()).observe(btnFinish, { attributes: true, attributeFilter: ['style'] });
            // Esc anywhere exits the active command to pan mode (real apps: Esc cancels).
            window.addEventListener('keydown', ev => {
                if (ev.key === 'Escape' && activeTool) { try { setPanMode(); } catch (_) {} }
            });
        }
        cancelOnly = false;
        barCollapsed = false; // a new command always opens with the full bar; he can re-collapse
        refreshBarChrome();
        bar.style.display = 'flex'; document.body.classList.add('sc-opt-on');
    }
    function hideBar() { cancelOnly = false; if (bar) bar.style.display = 'none'; document.body.classList.remove('sc-opt-on'); }

    // Wrap the global command entry/exit points (function declarations, so the
    // same binding every module calls).
    const origActivate = window.activateTool;
    if (typeof origActivate === 'function') {
        window.activateTool = function (tool, msg) {
            origActivate(tool, msg);
            showBar();
        };
    }
    const origPan = window.setPanMode;
    if (typeof origPan === 'function') {
        window.setPanMode = function () {
            origPan();
            hideBar();
        };
    }
    window.SC_hideOptBar = hideBar;
    // Select-first state of Copy/Rotate/Mirror/Scale: only a Cancel chip.
    window.SC_cancelBar = function () { showBar(); cancelOnly = true; refreshBarChrome(); };
})();
