// SurveyCAD Pro - movable board buttons. Additive.
// Free drag of: top row tabs, left light commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST.
// Positions saved per orientation. Settings > Layout: Lock layout (off = movable) and Reset layout.
(function () {
  const SEL = '#scTopbar .sc-tb, body.sc-dock .sc-dk, #scrPrec, .fab-container .fab-btn';
  const LK = 'sc_layout', LOCK = 'sc_layout_lock2'; // v77: layout is LOCKED by default; only an explicit '0' unlocks
  const orient = () => (innerWidth > innerHeight ? 'l' : 'p');
  try { if (localStorage.getItem('sc_layout_ver') !== '69') { localStorage.removeItem(LK); localStorage.setItem('sc_layout_ver', '69'); } } catch (e) {} // v69: Mando's arrangement is the new default
  const load = () => { try { return JSON.parse(localStorage.getItem(LK) || '{}'); } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(LK, JSON.stringify(o)); } catch (e) {} };
  const locked = () => localStorage.getItem(LOCK) !== '0';
  // v274 (Main 15:35): same key as sketchlayout.js - a dock button is keyed on its own class, never on its visible label, so a
  // position saved in English is found in Arabic and the other way round. An older label key is still read (savedFor).
  const keyOf = el => el.id || (el.classList.contains('sc-dk') ? (el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.')) : (el.className.toString().replace(/\s+/g, '.') + ':' + (el.innerText || '').trim().slice(0, 12)));
  const savedFor = (L, el) => { const k = keyOf(el); if (L[k]) return L[k]; if (el.classList && el.classList.contains('sc-dk') && el.dataset.i == null) { const pre = el.className.toString().replace(/\s+/g, '.') + ':'; for (const kk in L) if (kk.indexOf(pre) === 0) return L[kk]; } return null; };
  const park = (el, x, y, w0, h0, yOnly) => {
    const w = w0 || el.offsetWidth, h = h0 || el.offsetHeight;
    const cw = w || 44, ch = h || 44; // a hidden button reports 0x0: clamp with the 44 px minimum, never freeze width:0
    x = Math.max(0, Math.min(innerWidth - cw, x)); y = Math.max(0, Math.min(innerHeight - ch, y));
    el.style.setProperty('position', 'fixed', 'important');
    if (!yOnly) el.style.setProperty('left', x + 'px', 'important');
    el.style.setProperty('top', y + 'px', 'important');
    el.style.setProperty('right', 'auto', 'important'); el.style.setProperty('bottom', 'auto', 'important');
    if (w > 0) el.style.setProperty('width', w + 'px', 'important');
    if (h > 0) el.style.setProperty('height', h + 'px', 'important'); // v274 (Main 16:53): the dock height too - a parked Area came back 55 px tall against 44 in the dock el.style.setProperty('z-index', '75', 'important');
    el.style.setProperty('margin', '0', 'important');
    el.dataset.scParked = '1'; // v274 (Main 16:55): parked once; a second pass would read the parked 50x55 and re-freeze it
    return [x / innerWidth, y / innerHeight];
  };
  const unpark = el => ['position', 'left', 'top', 'right', 'bottom', 'width', 'z-index', 'margin'].forEach(p => el.style.removeProperty(p));
  // v274 (Main 16:50): the dock buttons are display:none while Home is open, so at 1500/4000 ms they have no size yet and
  // the restore used to freeze them at width:0px (Home came back 4 px wide, its dock size is 65 px). An element with no size
  // is skipped and the restore repeats until every button has a settled size, then parks with the real one.
  let _watch = null, _tries = 0;
  function applyAll() {
    const L = load()[orient()] || {};
    let waiting = false;
    // v274 (Main 16:55): every size is read in ONE pass before anything is parked. Parking the first button re-flows the
    // dock row, so a button measured after it read 50x55 instead of its dock slot 49x44 (the +11 was the label wrapping).
    const _els = [...document.querySelectorAll(SEL)];
    const _sz = _els.map(e => [e.offsetWidth, e.offsetHeight]);
    _els.forEach((el, _i) => {
      const v = savedFor(L, el);
      if (!v || el.dataset.scDrag || el.dataset.scParked === '1') return;
      const w0 = _sz[_i][0], h0 = _sz[_i][1];
      if (!w0) { waiting = true; return; }
      // Main 16:51: wait for the button's own size, not a timer. A dock button stretched across the whole dock row
      // (Home reads 390 px right after the board opens, its slot is 65 px) is not laid out yet: keep waiting for it.
      // Main 16:52: an element as wide as the dock row is in flow and full-width (Home: 390x47). It restores the vertical
      // axis only, x is ignored, and it is marked full-width so a later pass does not try to place it sideways.
      let yOnly = false;
      { const dk = document.getElementById('scDock'), dw = dk ? dk.clientWidth : 0;
        if (dw && el.closest('#scDock') && w0 >= dw - 2) { el.dataset.scFull = '1'; yOnly = true; } }
      // three equal readings 250 ms apart: the dock is still being laid out right after the board opens (Home reads 390 px
      // for a moment before it settles at its 65 px slot), so one reading is not enough to freeze a size
      if (el.__scW !== w0) { el.__scW = w0; el.__scN = 1; waiting = true; return; }
      el.__scN = (el.__scN || 1) + 1;
      if (el.__scN < 3) { waiting = true; return; }
      unpark(el); park(el, v[0] * innerWidth, v[1] * innerHeight, w0, h0, yOnly);
    });
    if (waiting) armRetry(); else if (_watch) { clearInterval(_watch); _watch = null; }
    return waiting; // v3811: the caller can drive the restore until every saved button is really parked
  }
  function armRetry() {
    if (_watch) return;
    _tries = 0;
    /* v3811 (owner 24 Dec, measured): 20 tries = 5 s was not enough. The drawing toolbars are built after the board opens,
       so a saved position could still be waiting for its button's size when the loop gave up, and nothing ever applied it
       again until a resize. The loop now runs longer and is restarted by a kick (below) whenever the bars are rebuilt. */
    _watch = setInterval(() => { if (++_tries > 120) { clearInterval(_watch); _watch = null; return; } if (!applyAll()) { clearInterval(_watch); _watch = null; } }, 250);
  }
  // v3811: restart the restore from outside (a rebuilt toolbar, a finished drag, the board opening).
  function kick() { _tries = 0; if (_watch) applyAll(); else armRetry(); }
  try { window.SC_layoutKick = kick; } catch (e) {}
  // the board opening is what gives the dock buttons a size: restore 1.5 s later, once the dock row has been laid out
  try { new MutationObserver(() => { if (!document.body.classList.contains('sc-home-on')) setTimeout(() => { applyAll(); normalize(); }, 3000); }).observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  try {
    let _mt = null;
    const rebar = () => { if (_mt) clearTimeout(_mt); _mt = setTimeout(() => { try { applyAll(); kick(); } catch (e) {} }, 150); };
    ['scTopbar', 'scDock'].forEach(id => { const h = document.getElementById(id); if (h) new MutationObserver(rebar).observe(h, { childList: true, subtree: true }); });
  } catch (e) {}
  /* v3811 (owner 24 Dec): the top row and the dock are rebuilt by the app (language switch, board open, home close) and a
     rebuilt button comes back in its default slot, so a saved position looked like it was never applied. Watch the bars
     and restore again after every rebuild. Debounced, and it only ever parks buttons that have a saved spot. */
  try {
    let _mt = null;
    const again = () => { clearTimeout(_mt); _mt = setTimeout(() => { repark(); kick(); }, 150); };
    ['scTopbar', 'scDock'].forEach(id => { const n = document.getElementById(id); if (n) new MutationObserver(again).observe(n, { childList: true, subtree: true }); });
    new MutationObserver(() => { const t = document.getElementById('scTopbar'); if (t && !t.__scWatched) { t.__scWatched = 1; new MutationObserver(again).observe(t, { childList: true, subtree: true }); } }).observe(document.body, { childList: true });
  } catch (e) {}

  // v79: normalize saved arrangements so nothing overlaps, nothing is clipped, and the bottom dock row has equal comfortable boxes.
  const DOCKI = ['11', '2', '3', '6', '0', '1', '5']; // Area, Measure, Points, GPS, Draw, Edit, COGO
  const vh = () => Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight);
  const rectOf = el => el.getBoundingClientRect();
  const inter = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return (w > 2 && h > 2) ? w * h : 0; };
  function normalize() {
    if (document.getElementById('scSetPage')) return;
    const o = orient(), all = load(), L = all[o] || {}; let changed = false, rowChanged = false;
    const dks = DOCKI.map(i => document.querySelector('.sc-dk[data-i="' + i + '"]')).filter(Boolean);
    // 1) bottom dock row: if the user parked the dock buttons near the bottom, lay all seven out as one equal row
    const rows = dks.filter(el => L[keyOf(el)] && L[keyOf(el)][1] * innerHeight > innerHeight * 0.7);
    if (rows.length >= 2) {
      const W = innerWidth, H = vh(), n = DOCKI.length, gap = 3, bw = Math.floor((W - 8 - gap * (n - 1)) / n), bh = 62;
      const top = H - bh - 10 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sc-safe-b')) || 0);
      DOCKI.forEach((i, k) => {
        const el = document.querySelector('.sc-dk[data-i="' + i + '"]'); if (!el) return;
        unpark(el);
        const x = 4 + k * (bw + gap);
        el.style.setProperty('position', 'fixed', 'important'); el.style.setProperty('left', x + 'px', 'important'); el.style.setProperty('top', top + 'px', 'important');
        el.style.setProperty('right', 'auto', 'important'); el.style.setProperty('bottom', 'auto', 'important');
        el.style.setProperty('width', bw + 'px', 'important'); el.style.setProperty('min-width', '0', 'important');
        el.style.setProperty('height', bh + 'px', 'important'); el.style.setProperty('min-height', bh + 'px', 'important');
        el.style.setProperty('z-index', '75', 'important'); el.style.setProperty('margin', '0', 'important');
        L[keyOf(el)] = [x / W, top / innerHeight]; changed = true; rowChanged = true;
      });
    }
    // 2) GPS POINT always returns to its slot in the left column (it must not float over the drawing)
    const g = document.getElementById('scFabGps');
    if (g && L[keyOf(g)]) { unpark(g); changed = true; } // v274 (Main 16:50): the saved key stays, only the screen moves
    // 3) any parked button that overlaps another visible button, or is off screen, goes back to its default slot
    const sel = [...document.querySelectorAll(SEL)].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed');
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      sel.forEach(a => {
        const k = keyOf(a); if (!L[k]) return;
        const ra = rectOf(a);
        const off = ra.left < -2 || ra.top < -2 || ra.right > innerWidth + 2 || ra.bottom > vh() + 2;
        const hit = sel.some(b => b !== a && inter(ra, rectOf(b)) > 0.25 * Math.min(ra.width * ra.height, rectOf(b).width * rectOf(b).height));
        if (a.dataset.scFull === '1') return; // v274 (Main 16:52): a full-width dock row restores y only; the overlap rule would unpark it straight away
        if (off || hit) { unpark(a); moved = true; changed = true; } // v274 (Main 16:50): never delete the saved key
      });
      if (!moved) break;
    }
    // v274 (Main 16:50): only a recomputed dock row is written back. An invalid key is fixed on screen and stays saved, so
    // nothing the user arranged disappears from sc_layout (it used to be deleted here, and the next launch restored nothing).
    if (rowChanged) { all[o] = L; save(all); }
  }
  window.SC_layoutNormalize = normalize;
  window.SC_layoutReset = function () {
    const a = load(); delete a[orient()]; save(a);
    document.querySelectorAll(SEL).forEach(unpark);
  };
  let d = null, suppress = 0, supEl = null;
  document.addEventListener('touchstart', e => {
    if (locked() || e.touches.length !== 1) { d = null; return; }
    const el = e.target.closest && e.target.closest(SEL);
    if (!el || document.getElementById('scSetPage')) { d = null; return; }
    const t = e.touches[0], r = el.getBoundingClientRect();
    d = { el, sx: t.clientX, sy: t.clientY, ox: r.left, oy: r.top, on: false };
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', e => {
    if (!d) return;
    const t = e.touches[0], dx = t.clientX - d.sx, dy = t.clientY - d.sy;
    if (!d.on && Math.hypot(dx, dy) < 10) return;
    // Top-row tabs scroll sideways: only a mostly-vertical pull picks one up.
    if (!d.on && d.el.classList.contains('sc-dk') && getComputedStyle(d.el).position !== 'fixed' && !(Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx))) { if (Math.abs(dx) > 14) d = null; return; }
    if (!d.on) { d.on = true; d.el.dataset.scDrag = '1'; d.el.style.outline = '2px solid #ffd33d'; }
    e.preventDefault(); e.stopPropagation();
    park(d.el, d.ox + dx, d.oy + dy);
  }, { passive: false, capture: true });
  function end() {
    if (!d) return;
    if (d.on) {
      const r = d.el.getBoundingClientRect(), all = load(), o = orient();
      all[o] = all[o] || {}; all[o][keyOf(d.el)] = [r.left / innerWidth, r.top / innerHeight]; save(all);
      d.el.style.outline = ''; delete d.el.dataset.scDrag; suppress = Date.now(); supEl = d.el;
      try { cmdPrompt.innerText = 'LAYOUT: moved'; } catch (e) {}
      try { kick(); } catch (e) {} // v3811: keep the parked spot applied even if the bar is rebuilt now
    }
    d = null;
  }
  document.addEventListener('touchend', end, { capture: true, passive: true });
  document.addEventListener('touchcancel', end, { capture: true, passive: true });
  document.addEventListener('click', e => { if (Date.now() - suppress < 600 && supEl && supEl.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  ['touchend', 'mouseup'].forEach(() => {});
  const repark = () => document.querySelectorAll(SEL).forEach(e => { delete e.dataset.scParked; });
  window.addEventListener('resize', () => setTimeout(() => { repark(); applyAll(); normalize(); }, 200));
  window.addEventListener('orientationchange', () => setTimeout(() => { repark(); applyAll(); }, 400));
  setTimeout(() => { applyAll(); normalize(); }, 1500); setTimeout(() => { applyAll(); normalize(); }, 4000);
  // Settings group
  new MutationObserver(() => {
    const pg = document.getElementById('scSetPage');
    if (!pg || pg.querySelector('#scLayGrp')) return;
    const body = pg.querySelector('.sc-sp-body'); if (!body) return;
    const g = document.createElement('div'); g.className = 'sc-sp-grp'; g.id = 'scLayGrp';
    g.innerHTML = '<div class="sc-sp-gt">Layout</div>' +
      '<div class="sc-sp-row"><span>Lock layout</span><button class="sc-sw' + (locked() ? ' on' : '') + '" id="scLayLock" role="switch" aria-checked="' + locked() + '"><i></i></button></div>' +
      '<div class="sc-note" style="font-size:12px;opacity:.8;padding:4px 2px">Locked by default so a touch never moves a button. Turn Lock OFF to rearrange: drag any button (top row, left commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST) anywhere on the board.</div>' +
      '<button class="sc-hm-btn" id="scLayReset" style="width:100%">Reset layout</button>';
    body.appendChild(g);
    g.querySelector('#scLayLock').onclick = ev => { const b = ev.currentTarget, on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); localStorage.setItem(LOCK, on ? '1' : '0'); };
    g.querySelector('#scLayReset').onclick = () => { window.SC_layoutReset(); };
  }).observe(document.body, { childList: true });
})();
