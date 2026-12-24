// v167 - (1) one small toggle hides/shows the whole quick row (Zoom All, Undo, Redo, Redraw, Snap, GPS); the choice is remembered.
//        (2) the right tool column uses ONE label size for every button. Nothing else moves.
(function () {
    const KEY = 'sc_qt_off', H = document.documentElement;
    try { if (localStorage.getItem(KEY) === '1') H.classList.add('sc-qt-off'); } catch (_) { }
    const css = document.createElement('style');
    css.textContent = 'html.sc-qt-off .sc-qt{display:none!important}' +
        /* v3407: the GPS quick button carries its own id rule, so the class rule alone left it on screen when the row was hidden */
        'html.sc-qt-off #scFabGps{display:none!important}' +
        /* v3513 (owner, 19 Dec 18:35: 'review hiding row 2 entirely'): the toggle hid 6 of the row's 10 controls - Select,
           Color, Size and Text stayed on screen and kept their space. The whole row hides now: the same 10 controls the
           layout engine treats as row 2 (b5.js r2 list). Nothing visible changes while the row is shown. */
        'html.sc-qt-off #tbSelect,html.sc-qt-off #scBtnColor,html.sc-qt-off #scBtnSize,html.sc-qt-off #scBtnText{display:none!important}' +
        'html.sc-qt-off #scPropBtns{display:none!important}' +
        'html.sc-qt-off #scZoneChip,html.sc-qt-off #coordDisplay,html.sc-qt-off #snapStatus{display:none!important}' +
        '#scQtTog{position:fixed;z-index:61;width:22px;height:30px;padding:0;margin:0;border:1px solid #4a5d75;border-radius:8px;background:#2b3748;color:#e6edf3;display:none;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
        '#scQtTog svg{width:14px;height:14px;display:block;transition:none}' +
        'html.sc-qt-off #scQtTog svg{transform:rotate(180deg)}';
    (document.head || H).appendChild(css);
    const SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15l7-7 7 7"/></svg>';
    const vis = x => x && x.getClientRects().length;
    const set = (el, k, v) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v, 'important'); };
    function tick() {
        try {
            if (!document.body) return;
            // mark the six quick-row buttons
            document.querySelectorAll('#tbUndo,#tbRedo,#tbFit,#tbRedraw,#scFabGps').forEach(b => { if (!b.classList.contains('sc-qt')) b.classList.add('sc-qt'); });
            { const snk = document.getElementById('tbPan'); if (snk && snk.getBoundingClientRect().top < 200 && !snk.classList.contains('sc-qt')) snk.classList.add('sc-qt'); }
            const sn = document.getElementById('snapStatus');
            const off = H.classList.contains('sc-qt-off') || (function () { try { return localStorage.getItem('sc_fmt_strip') === '1'; } catch (_) { return false; } })();
            document.querySelectorAll('.sc-qt').forEach(b => { if (off) { if (b.style.getPropertyValue('display') !== 'none' || b.style.getPropertyPriority('display') !== 'important') b.style.setProperty('display', 'none', 'important'); } else if (b.style.getPropertyValue('display') === 'none') b.style.removeProperty('display'); });
            // status line: slightly larger text that always fits (zone chip, coordinates, SNAP)
            const zc = document.getElementById('scZoneChip'), cdp = document.getElementById('coordDisplay');
            const base = (el, d) => { if (!el) return 0; if (!el.dataset.fs0) el.dataset.fs0 = String(parseFloat(getComputedStyle(el).fontSize) || d); return +el.dataset.fs0; };
            /* v3420: the zone chip and SNAP text are sized by the v3386 engine (11px); this tick used to overwrite them with 10px / 9.5px every pass */
            if (cdp && vis(cdp) && !cdp.dataset.fitK) { const b0 = base(cdp, 9); /* v273 (Main 09:30): on a 240 px screen the 36 px reserve left 86 px for the readout and it shrank to 5.76 px - the full number now has 118 px */ set(cdp, 'box-sizing', 'border-box'); set(cdp, 'white-space', 'nowrap'); set(cdp, 'overflow', 'hidden'); const tw = () => { const g = document.createRange(); g.selectNodeContents(cdp); return g.getBoundingClientRect().width; }; if (!window.SC_fitCoord) { let f = b0 + 1.5; set(cdp, 'font-size', f + 'px'); while (f > b0 - 1 && tw() > cdp.clientWidth - 42) { f -= 0.5; set(cdp, 'font-size', f + 'px'); } } /* v274: core.js SC_fitCoord owns the readout size; this timer used to reset it to 11.5px every 300 ms and the two fought (129/122 clip at 240 Arabic) */ }
            const pbx = document.getElementById('scPropBtns'); 
            // toggle button, left of the SNAP ON text in the status line
            let t = document.getElementById('scQtTog');
            const home = window.SC_homeVisible && SC_homeVisible();
            if (!t) { t = document.createElement('button'); t.id = 'scQtTog'; t.type = 'button'; t.innerHTML = SVG; t.setAttribute('aria-label', 'Hide or show the quick tools row'); t.onclick = e => { e.stopPropagation(); const off = H.classList.toggle('sc-qt-off'); try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (_) { } tick(); try { render(); } catch (_) { } }; document.body.appendChild(t); }
            /* v3401: once the v3386 layout engine (js/b5.js) has taken this button it owns its size, place and
               visibility; this 300 ms tick used to put it on the SNAP status line for a frame every 300 ms */
            const fmtOwns = !!(window.__scFmt3386 && t.__scFmtTarget);
            if (!fmtOwns && sn && vis(sn) && !home) {
                const r = sn.getBoundingClientRect();
                let tx = r.left - 2;
                try { const rg = document.createRange(); rg.selectNodeContents(sn); const q = rg.getBoundingClientRect(); if (q.width > 0) tx = Math.min(tx, q.left - 26); } catch (_) { }
                let ty = r.top + (r.height - 30) / 2;
                // v296: the toggle (22x30) must not sit on another button: below a top dock row, and left of the Color/Size/Text column when it would overlap it
                try {
                    const hit = (a, b) => Math.min(a.r, b.right) - Math.max(a.l, b.left) > 1 && Math.min(a.b, b.bottom) - Math.max(a.t, b.top) > 1;
                    const dk = document.getElementById('scDock'), dq = dk && vis(dk) ? dk.getBoundingClientRect() : null;
                    if (dq && dq.top < 5 && ty < dq.bottom + 1) ty = dq.bottom + 1;
                    const pbs = [...document.querySelectorAll('#scPropBtns button')].filter(vis).map(b => b.getBoundingClientRect());
                    const clash = pbs.filter(b => hit({ l: tx, r: tx + 22, t: ty, b: ty + 30 }, b));
                    if (clash.length) tx = Math.min.apply(null, clash.map(b => b.left)) - 24;
                } catch (_) { }
                set(t, 'left', Math.round(tx) + 'px'); set(t, 'top', Math.round(ty) + 'px'); set(t, 'display', 'flex');
            } else if (!fmtOwns) set(t, 'display', 'none');
            // one label size for the whole right column
            const pb = document.getElementById('scPropBtns');
            document.querySelectorAll('button').forEach(b => {
                if (!vis(b) || (pb && pb.contains(b))) return;
                const r = b.getBoundingClientRect();
                if (r.left < innerWidth - 62 || r.width > 60 || r.top < 120 || r.height < 24 || r.height > 70) return;
                if (getComputedStyle(b).position !== 'fixed') return;
                b.querySelectorAll('*').forEach(k => {
                    if (k.children.length) return; const tx = (k.textContent || '').trim(); if (tx.length < 2) return; if (k.dataset.fitN !== undefined) return; /* v193: fittext.js owns this label's size */
                    set(k, 'font-weight', '600'); /* v3420: font-size owned by the v3386 engine */ set(k, 'line-height', '1.05'); set(k, 'letter-spacing', '0'); set(k, 'white-space', 'normal'); set(k, 'text-align', 'center');
                });
            });
        } catch (_) { }
    }
    setInterval(tick, 300); setTimeout(tick, 50);
})();
