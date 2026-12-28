// SurveyCAD Pro landscape fit (v115). Phone held sideways: (1) an open folder strip starts right of the left tool column so it never covers Select/Pan/Undo,
// (2) the left tool column shrinks to fit short screens (e.g. 568x320) instead of running off the bottom.
(function () {
  const st = document.createElement('style');
  st.textContent = '@media (orientation:landscape){body.sc-dock #scStrip{left:58px !important;max-width:calc(100vw - 58px - 62px) !important}}@media (orientation:portrait){body.sc-dock #scStrip:not(.sc-vs) .sc-st{flex:1 1 calc(33.33% - 6px) !important;max-width:calc(33.33% - 4px) !important;min-height:56px !important;flex-direction:column !important;justify-content:center !important;align-items:center !important;padding:4px 3px !important;gap:3px !important}body.sc-dock #scStrip:not(.sc-vs) .sc-st-lb{text-align:center !important;font-size:12px !important}body.sc-dock #scStrip:not(.sc-vs){max-height:calc(100vh - 142px) !important;top:130px !important;padding:6px !important;gap:5px !important}}@media (orientation:landscape) and (max-height:420px){body.sc-dock #scStrip.sc-vs{bottom:104px !important}}@media (orientation:portrait) and (max-width:340px){body.sc-dock #scStrip.sc-vs{top:124px !important}}';
  document.head.appendChild(st);
  const IDS = ['tbSelect', 'tbPan', 'tbUndo', 'tbRedo', 'tbFit', 'tbRedraw'];
  // v255: the bottom quick buttons (GPS, ID POINT, DIST) must end above the drawing tabs in landscape; lifted by a transform only (nothing else moves), removed in portrait.
  function liftFabs() {
    const els = [document.getElementById('scFabGps')].concat([...document.querySelectorAll('.fab-container .fab-btn')]).filter(Boolean);
    els.forEach(e => { if (e.dataset.scLift) { e.style.removeProperty('transform'); delete e.dataset.scLift; } });
    if (innerWidth <= innerHeight) return;
    const tb = document.getElementById('scDwgTabs'); if (!tb) return; const lim = tb.getBoundingClientRect(); if (!(lim.height > 0)) return;
    els.forEach(e => { const q = e.getBoundingClientRect(); if (q.height > 0 && q.top < lim.top && q.bottom > lim.top - 3) { e.dataset.scLift = '1'; e.style.setProperty('transform', 'translateY(' + (-Math.ceil(q.bottom - lim.top + 3)) + 'px)', 'important'); } });
  }
  // v266 (Main 08:21): in landscape nothing of the right-hand button column may sit outside the screen, even
  // when the saved layout carries portrait positions.
  function clampFabs() {
    const fc = document.querySelector('.fab-container');
    if (!fc) return;
    if (fc.dataset.scClampX) { fc.style.removeProperty('transform'); delete fc.dataset.scClampX; }
    if (innerWidth <= innerHeight) return;
    const q = fc.getBoundingClientRect();
    if (!(q.width > 0)) return;
    const over = Math.ceil(q.right - (innerWidth - 2));
    if (over > 0) { fc.dataset.scClampX = '1'; fc.style.setProperty('transform', 'translateX(' + (-over) + 'px)', 'important'); }
    else if (q.left < 2) { fc.dataset.scClampX = '1'; fc.style.setProperty('transform', 'translateX(' + Math.ceil(2 - q.left) + 'px)', 'important'); }
  }
  // v274 (Main 13:20): in landscape no on-screen command sits flush against the right edge or outside it: keep a 4 px gap (transform only, removed in portrait).
  function gapRight() {
    document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#scFabGps').forEach(e => { if (e.dataset.scGapX) { e.style.removeProperty('translate'); delete e.dataset.scGapX; } });
    if (innerWidth <= innerHeight) return;
    const dkEl = document.getElementById('scDock'), dkRow = dkEl && dkEl.scrollWidth > dkEl.clientWidth + 1; // v296: a scrolling dock row keeps its buttons in line (the shift pushed Area onto Layers at 640 wide)
    document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#scFabGps').forEach(e => {
      if (dkRow && e.closest('#scDock')) return;
      const q = e.getBoundingClientRect(); if (!(q.width > 0) || getComputedStyle(e).display === 'none') return;
      const over = Math.ceil(q.right - (innerWidth - 4));
      if (over > 0 && q.left > innerWidth / 2) { e.dataset.scGapX = '1'; e.style.setProperty('translate', (-over) + 'px 0', 'important'); }
    });
  }
  window.SC_clampFabs = clampFabs;
  function fit() {
    try { clampFabs(); } catch (_) {}
    try { gapRight(); } catch (_) {}
    try { liftFabs(); } catch (_) {}
    const els = IDS.map(i => document.getElementById(i)).filter(Boolean);
    if (!els.length) return;
    const tbar = document.getElementById('scTopbar');
    const resetBar = () => { if (tbar && tbar.dataset.scLsUp) { tbar.style.removeProperty('top'); delete tbar.dataset.scLsUp; } };
    if (innerWidth <= innerHeight) { resetBar(); els.forEach(e => { if (e.dataset.scLsFit) { ['top', 'height', 'min-height'].forEach(p => e.style.removeProperty(p)); delete e.dataset.scLsFit; } }); return; }
    resetBar();
    els.forEach(e => { if (e.dataset.scLsFit) { ['top', 'height', 'min-height'].forEach(p => e.style.removeProperty(p)); } });
    let rs = els.map(e => e.getBoundingClientRect());
    let top0 = rs[0].top; let bottom = Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight) - 4;
    // v255: the drawing tabs and the command bar sit at the bottom: the column must end above them, not under them
    ['scDwgTabs', 'scCmdBar'].forEach(i => { const x = document.getElementById(i); if (x) { const q = x.getBoundingClientRect(); if (q.height > 0 && q.top > top0 + 60 && q.top - 3 < bottom) bottom = Math.floor(q.top) - 3; } });
    if (rs[rs.length - 1].bottom <= bottom) return;
    // v296: the column starts 42 px under the ribbon (a gap kept for portrait); when it does not fit it first moves up to just under the ribbon, and only then are the buttons shrunk.
    try {
      const rib = document.querySelector('.top-ribbon'), rq = rib ? rib.getBoundingClientRect() : null;
      if (tbar && rq && rq.height > 0 && rq.bottom < top0 - 4 && rq.bottom > 0) {
        const cur = tbar.getBoundingClientRect().top, up = Math.floor(top0 - (rq.bottom + 2));
        if (up > 0) { tbar.dataset.scLsUp = '1'; tbar.style.setProperty('top', (cur - up) + 'px', 'important'); rs = els.map(e => e.getBoundingClientRect()); top0 = rs[0].top; if (rs[rs.length - 1].bottom <= bottom) return; }
      }
    } catch (_) { }
    // v295: Select/Pan are position:relative and the other four are static, so an inline `top` shifted only Select/Pan (they landed on Redo/Redraw and Pan ran under the tabs). The column is a normal flex column: only the height is set, the real gap between the buttons is measured.
    const gap = Math.max(0, Math.round(rs[1].top - rs[0].bottom)) || 3, h = Math.max(24, Math.floor((bottom - top0 - gap * (els.length - 1)) / els.length));
    els.forEach((e) => { e.dataset.scLsFit = '1'; e.style.setProperty('height', h + 'px', 'important'); e.style.setProperty('min-height', '0', 'important'); });
  }
  // v295: in landscape the yellow hint (#scPrompt, left 62 px) lay over the first row of an open folder strip (#scStrip, 48..238 px). While the strip is open the hint starts right of it; nothing changes when the strip is closed or in portrait.
  function dodgePrompt() {
    const p = document.getElementById('scPrompt'), s = document.getElementById('scStrip'); if (!p) return;
    const vis = e => e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none';
    // v296: in portrait the strip stands on the right and the hint (left 62 .. right 76) crossed its rows (164x21 px over the first row at 390). While the strip is open the hint goes under it (it stays visible where the strip is not, and the command bar shows the same text).
    /* v3462 (reviewer, 412 px, Draw panel open): the hint's box sat on the Draw rows and covered "Rectangle (2-Pts)".
       While a folder strip is open in dock mode the hint now takes the free column between the strip and the right rail,
       and the position is computed from the STRIP's box - not from the hint's own - so it is already right on the frames
       where the hint is hidden. If that column is too narrow to read, the hint is hidden (the command bar has the text). */
    if (document.body.classList.contains('sc-dock')) {
      let l = 0, r = 0;
      if (vis(s)) {
        const sr = s.getBoundingClientRect();
        /* the right limit is the leftmost button that shares the hint's own vertical band (the top icon row sits higher and
           must not count, or the free column looks 24 px wide when it is really 150). */
        const bandT = p.getBoundingClientRect().top || 0, bandB = bandT + 70;
        let railLeft = innerWidth;
        document.querySelectorAll('button').forEach(function (b) { const q = b.getBoundingClientRect(); if (q.width > 0 && q.height > 0 && q.left > sr.right + 8 && q.top < bandB && q.bottom > bandT && q.left < railLeft) railLeft = q.left; });
        l = Math.ceil(sr.right + 6); r = Math.floor(railLeft - 6);
        if (r - l < 130) { l = 0; r = 0; }
      }
      const want = l ? (l + ',' + r) : '';
      if ((p.dataset.scDodge || '') !== want) {
        if (want) { p.dataset.scDodge = want; p.style.setProperty('left', l + 'px', 'important'); p.style.setProperty('right', (innerWidth - r) + 'px', 'important'); }
        else { delete p.dataset.scDodge; p.style.removeProperty('left'); p.style.removeProperty('right'); }
      }
      if (l && vis(p)) {
        const pq = p.getBoundingClientRect();
        const hit = [...document.querySelectorAll('button')].some(function (e) { if (p.contains(e) || !e.getClientRects().length) return false; const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return false; const q = e.getBoundingClientRect(); return q.width > 2 && Math.min(q.right, pq.right) - Math.max(q.left, pq.left) > 1 && Math.min(q.bottom, pq.bottom) - Math.max(q.top, pq.top) > 1; });
        if (hit) { if (!p.dataset.scHide) { p.dataset.scHide = '1'; p.style.setProperty('visibility', 'hidden', 'important'); } }
        else if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
      } else if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
      return;
    }
    const open = vis(s) && vis(p);
    if (innerWidth <= innerHeight) {
      // v297: strip open in portrait -> hide the hint completely (no clipped half behind the strip).
      // v299 (Main): the hint is also hidden while it overlaps any visible button (at 240/320 wide it lay over ORTHO, Color, Size). The command bar keeps the same text.
      let clash = false;
      if (!open && vis(p)) {
        const pq = p.getBoundingClientRect();
        clash = [...document.querySelectorAll('button')].some(e => { if (p.contains(e) || !e.getClientRects().length) return false; const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return false; const q = e.getBoundingClientRect(); return q.width > 2 && Math.min(q.right, pq.right) - Math.max(q.left, pq.left) > 1 && Math.min(q.bottom, pq.bottom) - Math.max(q.top, pq.top) > 1; });
      }
      if (open || clash) { if (!p.dataset.scHide) { p.dataset.scHide = '1'; p.style.setProperty('visibility', 'hidden', 'important'); } }
      else if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
      if (p.dataset.scZ) { delete p.dataset.scZ; p.style.removeProperty('z-index'); }
      if (p.dataset.scDodge) { delete p.dataset.scDodge; p.style.removeProperty('left'); }
      return;
    }
    if (p.dataset.scZ) { delete p.dataset.scZ; p.style.removeProperty('z-index'); }
    if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
    const want = (open) ? Math.ceil(s.getBoundingClientRect().right + 6) : 0;
    const have = p.dataset.scDodge ? +p.dataset.scDodge : 0;
    if (want === have) return;
    if (want) { p.dataset.scDodge = String(want); p.style.setProperty('left', want + 'px', 'important'); } else { delete p.dataset.scDodge; p.style.removeProperty('left'); }
  }
  function watchPrompt() {
    const p = document.getElementById('scPrompt'), s = document.getElementById('scStrip');
    if (!p || !s) { setTimeout(watchPrompt, 1500); return; }
    try { const mo = new MutationObserver(() => dodgePrompt()); mo.observe(s, { attributes: true, attributeFilter: ['style', 'class'] }); mo.observe(p, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (_) { }
    window.addEventListener('resize', () => setTimeout(dodgePrompt, 300)); window.addEventListener('orientationchange', () => setTimeout(dodgePrompt, 500));
    dodgePrompt(); setInterval(dodgePrompt, 700);
  }
  setTimeout(watchPrompt, 1500);
  window.SC_landscapeFit = fit;
  window.addEventListener('resize', () => setTimeout(fit, 250));
  window.addEventListener('orientationchange', () => setTimeout(fit, 450));
  setTimeout(fit, 1800); setTimeout(fit, 4200);
})();
