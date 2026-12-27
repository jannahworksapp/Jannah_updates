// v130: colours disabled (see paint)
// v127: pastel squares. Top row (except Home) pink, quick-commands row light blue,
// side column (Select .. GPS Options) light green, every Close button light green.
// Layout code writes inline !important colours, so this re-applies them after every layout pass.
(function () {
    const PINK = ['#ffd6e4', '#f2a9c3', '#4a1f2e'], BLUE = ['#d4e8ff', '#a6c8f0', '#0f2a4a'], GREEN = ['#d3f2d9', '#9fd6aa', '#12391c'];
    const dk = i => '#scDock .sc-dk[data-i="' + i + '"]';
    const MAP = [
        [PINK, [3, 5, 7, 8, 10, 11].map(dk)],
        [BLUE, ['#tbFit', '#tbUndo', '#tbRedo', '#tbRedraw', '#scFabGps', dk(4)]],
        [GREEN, ['#tbSelect', '#tbPan', dk(0), dk(1), dk(2), dk(6), '.fab-container .fab-btn:not(#scFabGps)']]
    ];
    function paint(el, c) {
        return; // v130: - pastel colours removed, dark squares restored (geometry changes stay)
        if (!el || el.classList.contains('on')) return;
        el.classList.add('sc-pas'); const s = el.style;
        if (s.backgroundColor !== c[0]) { s.setProperty('background', c[0], 'important'); s.setProperty('border-color', c[1], 'important'); }
    }
    function run() {
        try {
            { // v129: quick-commands row: six identical squares (same width, height, radius, even spacing); GRID/ZOOM cell to the right
                const ids = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw', 'tbPan', 'scFabGps'];
                const els = ids.map(i => i ? document.getElementById(i) : document.querySelector('#scDock .sc-dk[data-i="4"]'));
                if (els.every(Boolean) && window.innerWidth <= window.innerHeight) { // v255: portrait row only; in landscape landscape.js owns this column
                    if (!window.__scFmt3386) {
                    const W = window.innerWidth, cell = 64, gap = 3, h = 46; let w = Math.floor((W - cell - gap * 7) / 6); if (w < 44) w = Math.min(44, Math.floor((W - 21) / 6)); // v273 (Main 09:21): a quick-row button is never narrower than 44 px, top = els[0].getBoundingClientRect().top > 0 && els[1].getBoundingClientRect().top > 0 ? 82 : 82;
                    const sig = W + '|' + els.map(e => e.style.left + e.style.width).join();
                    els.forEach(e => { if (e.dataset.scSkO === undefined) e.dataset.scSkO = e.getAttribute('style') || ''; }); /* v255: keep the original style so landscape can restore it */ els.forEach((e, i) => { const s = e.style; const L = (gap + i * (w + gap)) + 'px'; if (s.left !== L || s.width !== w + 'px' || s.height !== h + 'px') { ['left', L, 'top', top + 'px', 'width', w + 'px', 'height', h + 'px', 'min-width', '0', 'min-height', '0', 'border-radius', '8px', 'padding', '0', 'margin', '0', 'right', 'auto', 'bottom', 'auto'].forEach((v, k, arr) => { if (k % 2 === 0) s.setProperty(v, arr[k + 1], 'important'); }); window.__scQrChanged = true; } e.querySelectorAll('svg').forEach(v => { if (v.getAttribute('width') !== '18') { v.setAttribute('width', '18'); v.setAttribute('height', '18'); } }); });
                    if (window.__scQrChanged) { window.__scQrChanged = false;
                        let _ny = -1; try { const _tb = document.querySelector('.t.on'); _ny = _tb && _tb.getClientRects().length ? Math.round(_tb.getBoundingClientRect().top) : Math.round(window.innerHeight - 70); } catch (_) { }
                        if (window.__scNoteY !== _ny) { window.__scNoteY = _ny; try { render(); } catch (_) { } } }
                                        }
                    if (window.__scFmt3386) { let _ny0 = -1; try { const _tb0 = document.querySelector('.t.on'); _ny0 = _tb0 && _tb0.getClientRects().length ? Math.round(_tb0.getBoundingClientRect().top) : Math.round(window.innerHeight - 70); } catch (_) { } if (window.__scNoteY !== _ny0) { window.__scNoteY = _ny0; try { render(); } catch (_) { } } }
                }
            }
            MAP.forEach(m => m[1].forEach(sel => document.querySelectorAll(sel).forEach(el => {
                if (el.id === 'scFabGps' || el.id === 'tbFit' || el.id === 'tbUndo' || el.id === 'tbRedo' || el.id === 'tbRedraw' || el.matches('.fab-btn.dist,.fab-btn')) { }
                paint(el, m[0]);
            })));
            document.querySelectorAll('button, .sc-st, .m-btn').forEach(el => {
                if (el.querySelector('button')) return;
                const t = (el.innerText || '').replace(/[✕✖×xX]/g, '').trim();
                if (/^close$/i.test(t)) paint(el, GREEN);
            });
        } catch (_) { }
    }
    window.SC_pastel = run;
    setInterval(run, 500);
    document.addEventListener('DOMContentLoaded', run);
})();
