// SurveyCAD Pro - v101 default board layout from the owner's sketch. POSITION / ORDER ONLY: names, colours and commands are untouched.
// Buttons are found by their stable id / data-i (never by position), so a command can not be broken by where it sits.
// Portrait only. A button the user moved himself (saved in sc_layout) keeps his position.
(function () {
  // v274 (Main 15:35): the key that saves a moved button was built from the visible label for any element without an id or
  // data-i - the Home button (class sc-dk-home) read "🏠 Home" in English and "🏠 Home الرئيسية" in Arabic, so a layout saved in one
  // language was not found in the other. The key is now the element's own class for a dock button, never its label; a dock button
  // still keyed the old way is still found (see savedFor).
  const K = el => el.id || (el.classList.contains('sc-dk') ? (el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.')) : (el.className.toString().replace(/\s+/g, '.') + ':' + (el.innerText || '').trim().slice(0, 12)));
  const savedFor = (L, el) => { const k = K(el); if (L[k]) return L[k]; if (el.classList && el.classList.contains('sc-dk') && el.dataset.i == null) { const pre = el.className.toString().replace(/\s+/g, '.') + ':'; for (const kk in L) if (kk.indexOf(pre) === 0) return L[kk]; } return null; }; // an older label key for the same dock button
  const saved = () => { try { return (JSON.parse(localStorage.getItem('sc_layout') || '{}').p) || {}; } catch (e) { return {}; } };
  const q = {
    home: () => [...document.querySelectorAll('#scDock .sc-dk')].find(e => /Home/.test(e.innerText || '')),
    dk: i => document.querySelector('#scDock .sc-dk[data-i="' + i + '"]'),
    id: i => document.getElementById(i),
    fab: t => [...document.querySelectorAll('.fab-container .fab-btn')].find(e => (e.innerText || '').indexOf(t) >= 0)
  };
  function put(el, x, y, w, h) {
    if (!el) return;
    const s = el.style;
    if (el.classList.contains('sc-dk')) { s.setProperty('flex-direction', 'column', 'important'); s.setProperty('align-items', 'center', 'important'); s.setProperty('justify-content', 'center', 'important'); s.setProperty('background', '#161b22', 'important'); s.setProperty('border', '1px solid #30363d', 'important'); s.setProperty('border-radius', '8px', 'important'); }
    s.setProperty('position', 'fixed', 'important'); s.setProperty('left', Math.round(x) + 'px', 'important'); s.setProperty('top', Math.round(y) + 'px', 'important');
    s.setProperty('right', 'auto', 'important'); s.setProperty('bottom', 'auto', 'important'); s.setProperty('width', Math.round(w) + 'px', 'important');
    // v266 (Main 08:10): a finger target is never under 44 px high - ID POINT and DIST were laid out at 41
    // v287 (Main 04:46): the touch floor applies to every fixed button here, not only the fab ones. On a short screen
    // the right column computes 42 px; height stays the layout's number and min-height keeps the finger target at 44
    // (min-height beats height, so the box grows 2 px into the 3 px gap - no overlap, no clipping).
    const _h = Math.round(h), _minh = _h; /* local build: one button height, 40, no 44 floor */ // v308 (Main 13:33): at 240 wide on a short screen the 44 floor made neighbours overlap; there the box keeps the layout's own height. 320/360/412 unchanged
    s.setProperty('height', _h + 'px', 'important'); s.setProperty('min-height', _minh + 'px', 'important'); s.setProperty('min-width', '0', 'important');
    s.setProperty('margin', '0', 'important'); s.setProperty('z-index', '75', 'important'); s.setProperty('display', 'flex', 'important');
  }
  { const st = document.createElement('style'); st.textContent = '#scrPrec{display:none !important}' + (localStorage.getItem('sc_sketch') === '0' ? '' : '@media (orientation:portrait){body.sc-dock #scStrip{top:calc(126px + var(--sc-dy, 0px)) !important;bottom:auto !important;left:0 !important;right:66px !important;width:auto !important;height:auto !important;max-height:calc(100vh - 142px - var(--sc-dy, 0px)) !important;flex-direction:row !important;flex-wrap:wrap !important;align-content:flex-start !important;overflow-y:auto !important;overflow-x:hidden !important;padding:8px !important}body.sc-dock #scStrip .sc-st{flex:1 1 calc(50% - 6px) !important;max-width:calc(50% - 3px) !important;min-width:0 !important}#scDock .sc-dk-lb{font-size:9px !important;line-height:1.05 !important}}'); document.head.appendChild(st); try { const st2 = document.createElement('style'); st2.textContent = '@media (orientation:portrait) and (max-height:660px){body.sc-dock #scStrip{right:116px !important}}'; document.head.appendChild(st2); } catch (e) {} } // Precision now lives in Edit
  function apply() {
    // v255: this layout is portrait-only. Elements it styles keep their original inline style (saved once, before the first portrait apply) and get it back when the phone is turned to landscape, so the landscape layout is the same as a fresh landscape start (no tool buttons left below the screen).
    const SK = '#scDock .sc-dk,.fab-container .fab-btn,.fab-container,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scFabGps,#scZoneChip,#coordDisplay,#snapStatus,.top-ribbon,.ribbon-row3';
    if (innerWidth > innerHeight) {
      try { document.querySelectorAll('[data-sc-sk-o]').forEach(el => { const o = el.dataset.scSkO; if (o) el.setAttribute('style', o); else el.removeAttribute('style'); delete el.dataset.scSkO; }); if (window.SC_landscapeFit) setTimeout(window.SC_landscapeFit, 50); } catch (e) {}
      return;
    }
    if (window.__scFmt3386) return; /* v3386: the top area and the right column belong to the v3386 engine (js/b5.js) */
    if (document.getElementById('scSetPage')) return;
    if (localStorage.getItem('sc_sketch') === '0') return;
    try { document.querySelectorAll(SK).forEach(el => { if (el.dataset.scSkO === undefined) el.dataset.scSkO = el.getAttribute('style') || ''; }); } catch (e) {}
    const W = innerWidth, H = Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight), sv = saved();
    // v274 (Main 13:45): under 325 px the 7 top tabs wrap to two rows (4 + 3), each at least 44 wide; everything below moves down by DY. At 325+ DY is 0 and nothing changes.
    const WRAP = W < 325, RY = 48 + (WRAP ? 48 : 0), DY = (WRAP ? 48 : 0) + 12; window.SC_dy = DY; try { document.documentElement.style.setProperty('--sc-dy', DY + 'px'); } catch (e) {}
    const P = (el, x, y, w, h) => { if (el && !savedFor(sv, el)) put(el, x, y, 40, 40); }; /* local build: one button size 40x40 */
    // top row (sketch 1:34): HOME, DATA, AREA, COGO, POINTS, LAYERS, FIELD
    const cw = Math.floor(W / 7); let hw = cw + 14, ow = Math.floor((W - hw) / 6), tGap = 4, tCompact = false;
    // v273 (Main 09:21): every top-row button is at least 44 px wide. When the proportional cells are narrower than that,
    // the row tightens to 1 px gaps and every cell (HOME too) becomes 44 px wide instead of 39.
    if (ow - 4 < 44) { const cell = Math.floor((W - 8) / 7); if (cell >= 44) { ow = cell; hw = Math.max(44, W - 6 * ow); tGap = 1; tCompact = true; } } // v273: HOME keeps the leftover width so its label never wraps (44 px wide cut "Home" into "Hom e")
    const tx = i => i * 41, twd = i => 40, top = [q.home(), q.dk(8), q.dk(11), q.dk(5), q.dk(3), q.dk(10), q.dk(7)];
    top.forEach((el, i) => { const x = tx(i); if (WRAP) { const c4 = Math.floor(W / 4), c3 = Math.floor(W / 3); P(el, i < 4 ? i * c4 + 1 : (i - 4) * c3 + 1, i === 0 ? 0 : (i < 4 ? 2 : 50), (i < 4 ? c4 : c3) - 2, i === 0 ? 47 : 44); } else P(el, x, 0, 40, 40); if (el && !sv[K(el)]) { const s = el.style, home = i === 0; s.setProperty('background', home ? '#d9a521' : '#2b3340', 'important'); s.setProperty('border', home ? '1px solid #ffd45c' : '1px solid #46505f', 'important'); s.setProperty('border-radius', '6px', 'important'); if (home) { s.setProperty('color', '#10141a', 'important'); s.setProperty('font-weight', '700', 'important'); s.setProperty('box-shadow', '0 0 8px rgba(255,200,60,.45)', 'important'); el.querySelectorAll('*').forEach(c => { c.style.setProperty('color', '#10141a', 'important'); c.style.setProperty('fill', '#10141a', 'important'); c.style.setProperty('stroke', '#10141a', 'important'); }); } } });
    window.SC_panelTop = 126 + DY + Math.round(0.05 * H); // floating selection panel / chips start below the toolbar rows
    window.SC_notesX = W - 6; // GRID / ZOOM notes: far right of row 3
    // row 2 (y 48-80): Z35N chip centred in its own cell under HOME, E/N/Z readout in the middle cells, SNAP ON/OFF centred in its cell under FIELD
    const fx = (el, x, y, w, h, extra) => { if (!el) return; const s = el.style; [['position', 'fixed'], ['left', Math.round(x) + 'px'], ['top', y + 'px'], ['width', Math.round(w) + 'px'], ['height', h + 'px'], ['right', 'auto'], ['margin', '0'], ['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'], ['text-align', 'center'], ['white-space', 'nowrap'], ['padding', '0'], ['z-index', '30']].concat(extra || []).forEach(a => s.setProperty(a[0], a[1], 'important')); };
    { const rb = document.querySelector('.top-ribbon'), r3 = document.querySelector('.ribbon-row3'); if (rb) { rb.style.setProperty('height', '32px', 'important'); rb.style.setProperty('min-height', '32px', 'important'); } if (r3) { r3.style.setProperty('height', '40px', 'important'); r3.style.setProperty('min-height', '40px', 'important'); } }
    fx(document.getElementById('scZoneChip'), 0, 41, 40, 40, [['color', '#ff4d4d'], ['font-weight', 'bold']]); /* v3420: font-size owned by the v3386 engine (11px) */
    fx(document.getElementById('coordDisplay'), 41, 41, (W - 41 - 41) - 41, 40, [ ['letter-spacing', '-0.2px'], ['overflow', 'visible'], ['text-overflow', 'clip'], ['padding', '0']]); // v274: the readout's padding is SC_fitCoord's alone (one reserve, never flipped)
    { const _cd = document.getElementById('coordDisplay'); if (_cd) _cd.style.setProperty('padding', '0 ' + (_cd.clientWidth <= 300 ? 4 : 36) + 'px 0 0', 'important'); }
    try { if (window.SC_fitCoord) window.SC_fitCoord(); } catch (e) {} // v274: the readout size is decided by SC_fitCoord (core.js): largest size that fits, never below 8px
    fx(document.getElementById('snapStatus'), W - 41, 41, 40, 40, [['color', '#ff4d4d'], ['overflow', 'visible'], ['text-overflow', 'clip'], ['letter-spacing', '0'], ['justify-content', 'flex-end'], ['padding-right', '6px']]);
    // row 3: UNDO REDO REDRAW under DATA/AREA/COGO, SNAP under LAYERS, GPS ON/OFF under FIELD
    const R3 = 82, h3 = 38;
    { let qw = Math.floor((W - 64 - 3 * 7) / 6); const cap = Math.floor((W - 21) / 6); if (qw < 44) qw = Math.min(44, cap); [q.id('tbFit'), q.id('tbUndo'), q.id('tbRedo'), q.id('tbRedraw'), q.dk(4), q.id('scFabGps')].forEach((el, i) => P(el, i * 41, 82 + DY, 40, 40)); } // v144: same geometry as pastel.js, so the two never fight. v273: never narrower than 44
    // left column: ZOOM ALL under the zone chip, precision below it

    // right column, bottom: PAN, DRAW, EDIT, MEAS, DIST, ID, GPS folder
    const RW = 40, RX = W - RW, bh = 40, G = 1, by = H - 7 * (bh + G) - 14 - Math.round(0.2 * 7 * (bh + G));
    // Select added above Pan: 8 buttons, same bottom edge; shrink only if the screen is short
    const bot = H - 84, bh8 = 40, by8 = Math.round(H * 0.75) - 8 * (bh8 + G); // v273 (Main 09:21): 41 -> 44 where 8 x 44 still fits; on short screens the 41 px button keeps a 44 px touch area (theme.css v273)
    [q.id('tbSelect'), q.id('tbPan'), q.dk(0), q.dk(1), q.dk(2), q.fab('DIST'), q.fab('ID POINT'), q.dk(6)].forEach((el, i) => P(el, RX, by8 + i * (bh8 + G), RW, bh8));
    try { if (window.SC_notesX && typeof render === 'function' && !window._scSkR) { window._scSkR = 1; render(); } } catch (e) {}    try { if (window.SC_fitText) setTimeout(window.SC_fitText, 80); } catch (e) {} // v193: fit labels after the layout is (re)applied
  }
  // GPS folder (bottom of the right column): "GPS Options", its colour follows the GPS state like the GPS button (off grey / waiting amber / fix green)
  setInterval(() => {
    const rest = typeof activeTool !== 'undefined' && activeTool === 'select', tp = document.getElementById('tbPan'), ts = document.getElementById('tbSelect');
    if (tp) tp.classList.toggle('on', (rest && window.SC_dragMode === 'pan') || !!window.SC_panOn);
    if (ts) ts.classList.toggle('on', rest && window.SC_dragMode === 'window' && !window.SC_panOn);
  }, 250);
  setInterval(() => {
    const el = q.dk(6); if (!el) return;
    const on = typeof gpsWatchId !== 'undefined' && gpsWatchId !== null, fix = on && typeof liveGpsPos !== 'undefined' && !!liveGpsPos;
    const col = !on ? '#6e7681' : (fix ? '#3fb950' : '#d29922');
    el.style.setProperty('border-color', col, 'important'); el.style.setProperty('box-shadow', on ? 'inset 0 -3px 0 ' + col : 'none', 'important');
    const lb = el.querySelector('.sc-dk-lb'); const txt = !on ? 'GPS Options' : (fix ? 'GPS: FIX' : 'GPS: WAIT');
    if (lb && lb.textContent !== txt) lb.textContent = txt;
  }, 700);
  window.SC_sketchApply = apply;
  [1600, 3500, 6000].forEach(t => setTimeout(apply, t));
  window.addEventListener('resize', () => setTimeout(apply, 250));
  window.addEventListener('orientationchange', () => setTimeout(apply, 450));
  // v255: landscape.js removes its fitted top/height on the way back to portrait; apply once more after it so the portrait column is complete
  window.addEventListener('resize', () => setTimeout(apply, 900));
  // dock buttons re-render on folder open: re-apply cheaply
  document.addEventListener('click', () => setTimeout(apply, 120), true);
})();
