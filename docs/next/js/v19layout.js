/* v19 layout (owner order 14:23/14:28, numbers measured from mock-v19-grid-zoom-text.png).
   Owns: SNAP row 7 x 38 at 0..290 top 82; right column 10 x 40, right edge 360, tops 122..512;
   drawing-name row 604..636 (32); command bar 637..669 (33).
   Ad behaviour is NOT implemented (frozen by the owner). */
(function () {
  var SNAP_TOP = 82, SNAP_W = 38, SNAP_STEP = 42, SNAP_H = 28; /* v3359 (user 19:27): quick-tools row 38 -> 28 px, glued under the coordinates row. */
  var COL_X = 320, COL_W = 40;
  var COL_OFF = 'sc-col-off'; /* v3361 (user answer 28) */
  var COL_TOPS = [0, 44, 88, 132, 174, 216, 260, 304, 346, 390]; /* v3359 (user 19:33): the column starts at y=0, the same level as the seven-icon row; same order, sizes and gaps. */
  var COL_H = [40, 40, 40, 38, 38, 40, 40, 38, 40, 40];
  function dk(i) { return document.querySelector('#scDock .sc-dk[data-i="' + i + '"]'); }
  function byText(t) {
    var r = null;
    document.querySelectorAll('.fab-btn').forEach(function (e) {
      if (r) return;
      var s = (e.innerText || '').replace(/\s+/g, ' ').trim();
      if (s === t) r = e;
    });
    return r;
  }
  function snapEls() {
    return [document.getElementById('tbFit'), document.getElementById('tbUndo'),
      document.getElementById('tbRedo'), document.getElementById('tbRedraw'), dk(4),
      dk(6), document.getElementById('scOrthoPill')];
  }
  /* v3318: found by class and id, never by the visible label. The label search is only a last fallback - it failed in
     English and left the fourth slot of the column empty. */
  function fab(sel, label) { return document.querySelector(sel) || byText(label); }
  function colEls() {
    return [document.getElementById('scBtnColor'), document.getElementById('scBtnSize'),
      document.getElementById('scBtnText'), fab('.fab-container .fab-btn.dist', 'مسافة'),
      fab('.fab-container .fab-btn:not(.dist):not(.sc-qt)', 'نقطة'), dk(2),
      document.getElementById('tbSelect'), document.getElementById('tbPan'), dk(0), dk(1)];
  }
  /* v3318 (owner order «انا ال هرتب»): this file supplies DEFAULTS only. A button whose key already has a slot in
     sc_layout is left untouched here, so the arrangement the owner made himself survives every launch and reload.
     Nothing is written over a saved position, and sc_layout is never removed or rewritten by this file. */
  var _L = null, _Lat = 0;
  function savedMap() {
    var now = Date.now();
    if (_L && now - _Lat < 400) return _L;
    _Lat = now;
    try { var o = JSON.parse(localStorage.getItem('sc_layout') || '{}'); _L = (o && o[innerWidth > innerHeight ? 'l' : 'p']) || {}; } catch (e) { _L = {}; }
    return _L;
  }
  /* same key the app itself saves under (b3.js / layout.js keyOf): id, or dk<data-i>, or class:label */
  function keyOf(el) {
    if (!el) return '';
    if (el.id) return el.id;
    if (el.classList && el.classList.contains('sc-dk')) return el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.');
    return el.className.toString().replace(/\s+/g, '.') + ':' + (el.innerText || '').trim().slice(0, 12);
  }
  /* the slot the owner saved for this button, under the exact key or any label variant of it */
  function savedSlot(L, el) {
    if (!el || !L) return null;
    var k = keyOf(el); if (k && L[k]) return L[k];
    var c = el.className ? el.className.toString().replace(/\s+/g, '.') : '';
    if (c) { var pre = c + ':'; for (var kk in L) { if (kk === c || kk.indexOf(pre) === 0) return L[kk]; } }
    return null;
  }
  function put(el, l, t, w, h) {
    if (!el) return;
    /* v3354 (owner defect: 11 buttons shook on open): every element this file owns is marked, so the app's own layout
       passes can see it is already placed, and so the guard below knows which style writes are ours to correct. */
    try { if (el.getAttribute('data-sc-v19') !== '1') el.setAttribute('data-sc-v19', '1'); } catch (e) { }
    /* the owner's saved slot wins. If the app's own layout module already parked the button, its value stands and this
       file writes nothing; if nothing placed it, the saved slot is applied here instead of the default below. */
    /* a drag in progress owns the button: the app writes the position and reads it back on release, so nothing here
       may move it in between (measured: this loop pulled the button back to its slot mid-drag, and the release then
       saved the old slot as if the owner had put it there) */
    if (el.dataset && el.dataset.scDrag === '1') return;
    var sv = savedSlot(savedMap(), el);
    if (sv) {
      l = Math.max(0, Math.min(innerWidth - w, sv[0] * innerWidth));
      t = Math.max(0, Math.min(innerHeight - h, sv[1] * innerHeight));
    }
    var s = el.style;
    if (s.getPropertyValue('left') !== l + 'px' || s.getPropertyValue('top') !== t + 'px' ||
      s.getPropertyValue('width') !== w + 'px' || s.getPropertyValue('height') !== h + 'px') {
      s.setProperty('position', 'fixed', 'important');
      s.setProperty('left', l + 'px', 'important'); s.setProperty('top', t + 'px', 'important');
      s.setProperty('width', w + 'px', 'important'); s.setProperty('height', h + 'px', 'important');
      s.setProperty('right', 'auto', 'important'); s.setProperty('bottom', 'auto', 'important');
      s.setProperty('margin', '0', 'important'); s.setProperty('box-sizing', 'border-box', 'important');
      s.setProperty('min-width', '0', 'important'); s.setProperty('min-height', '0', 'important');
      s.setProperty('transform', 'none', 'important');
    }
  }
  function css() {
    var sel = 'html body #scDwgTabs,html[data-sc-lang] body #scDwgTabs';
    var sel2 = 'html body #scCmdBar,html[data-sc-lang] body #scCmdBar,html[data-sc-lang="ar"] body #scCmdBar';
    /* v3356 (Main 11:46): the two bottom strips are bottom-anchored, not pinned to top 604/637. On the old fixed 820
       canvas that left 150 px of empty board under the command bar, and it stayed there when the canvas height changed
       with the screen. Now the command bar sits on the bottom edge and the tabs strip on top of it, so the drawing area
       is the only thing that grows or shrinks. No icon moves, changes size or changes order; the ad band is untouched. */
    /* v3359 (user 19:04-19:10): command row 34 px (was 33 box / 44 content), tabs row 27 px (was 32), both glued,
       the field and Enter fit inside the command row, GPS on/off button and Ortho pill hidden with their space kept
       (Ortho lives as the first row of the Snap menu). Nothing else moves. */
    var txt = sel + '{top:auto!important;bottom:35px!important;height:27px!important;transform:none!important}' +
      sel2 + '{top:auto!important;bottom:0!important;height:35px!important;min-height:35px!important;transform:none!important}' +
      'html body #scCmdBar input,html body #scCmdBar>span:not(.pr),html body #scCmdBar button{height:34px!important;min-height:34px!important;max-height:34px!important;align-self:center!important}' +
      'html body #scFabGps,html body #scOrthoPill{visibility:hidden!important;pointer-events:none!important}' +
      /* v3359 (user 19:27): the coordinates row loses 15 px of height (32 -> 17). Font, texts, top icon row and the bottom
         strips are untouched; the row's top edge stays at 48 so nothing above it moves, and the strip below keeps its y. */
      'html body.sc-shell .ribbon-row3{height:17px!important;min-height:17px!important;max-height:17px!important}' +
      'html body #coordDisplay{height:17px!important;min-height:17px!important;line-height:17px!important}';
    var st = document.getElementById('scV19Css');
    if (!st) { st = document.createElement('style'); st.id = 'scV19Css'; }
    if (st.textContent !== txt) st.textContent = txt;
    if (st.parentNode !== document.head || document.head.lastElementChild !== st) document.head.appendChild(st);
  }
  /* v3359 (user 19:26): the word SNAP moves from the strip's right edge to sit right after the last coordinate value,
     same row, same font size and colour. Only its left/top are computed here; the font-size and colour rules stay in
     theme.css so the green/red state keeps working. The box is clamped so its right edge never reaches the column at 320. */
  function snapWord() {
    var cd = document.getElementById('coordDisplay'), sn = document.getElementById('snapStatus');
    if (!cd || !sn) return;
    var _rw = document.querySelector('.ribbon-row3');
    var rowTop = _rw ? Math.round(_rw.getBoundingClientRect().top) : 50;
    var right = cd.getBoundingClientRect().right, top = rowTop + 2;
    try {
      var rg = document.createRange(); rg.selectNodeContents(cd);
      var rs = rg.getClientRects();
      if (rs.length) right = rs[rs.length - 1].right;
    } catch (_) { }
    var W = 56, left = Math.round(right + 4);
    if (left + W > 318) left = 318 - W;
    if (left < 4) left = 4;
    var want = { position: 'fixed', left: left + 'px', top: Math.round(top) + 'px', right: 'auto', bottom: 'auto',
      width: W + 'px', 'min-width': W + 'px', 'max-width': W + 'px', height: '17px', display: 'flex',
      'align-items': 'center', 'justify-content': 'center', margin: '0px', transform: 'none' };
    want.top = rowTop + 'px';
    for (var k in want) if (sn.style.getPropertyValue(k) !== want[k]) sn.style.setProperty(k, want[k], 'important');
    /* the readout keeps its 17 px box so the text sits inside the shortened row instead of hanging over the row below */
    var cw = { height: '17px', 'min-height': '17px', 'line-height': '17px', top: rowTop + 'px', transform: 'none' };
    for (var k2 in cw) if (cd.style.getPropertyValue(k2) !== cw[k2]) cd.style.setProperty(k2, cw[k2], 'important');
  }
  function run() {
    try { topRow(); } catch (e) { }
    try { barBtn(); } catch (e) { }
    try { snapWord(); } catch (e) { }
    try {
      css();
      /* v3359 (user 19:28): the top rows stay pushed to the top edge, with a 2 px gap between each pair (owner: "a small gap
         so the commands keep their freedom", not a zero gap). The gap is applied as `translate` on the coordinates row, which
         the app's own pass does not write, so nothing is overwritten; the two rows below follow the measured edge. */
      var _r3 = document.querySelector('.ribbon-row3');
      if (_r3) {
        if (_r3.style.getPropertyValue('translate') !== 'none') _r3.style.setProperty('translate', 'none', 'important');
        if (_r3.style.getPropertyValue('margin-top') !== '2px') _r3.style.setProperty('margin-top', '2px', 'important');
        if (_r3.style.getPropertyValue('height') !== '17px') _r3.style.setProperty('height', '17px', 'important');
      }
      var _c0 = _r3 ? Math.round(_r3.getBoundingClientRect().top) : 48;
      var _qTop = _r3 ? Math.round(_r3.getBoundingClientRect().bottom) + 2 : SNAP_TOP;
      /* v3361 (English mode): each quick-row button is as wide as its own label needs, so an English label is
         never cut; the row still starts at 0 and the gap between buttons stays 4 px. Arabic widths are unchanged. */
      var _se = snapEls(), _n = 0, _i2, _ww = SNAP_W;
      /* v3361 (English mode): the label must stay on ONE line; without this "Zoom All" wraps to two lines and
         spills 5 px below the 28 px button. nowrap first, then the width is measured. */
      for (_i2 = 0; _i2 < _se.length; _i2++) { try { if (_se[_i2]) _se[_i2].style.setProperty('white-space', 'nowrap', 'important'); } catch (_w1) { } }
      /* every button gets the same width: the widest label decides, so no label is cut and none is shorter */
      for (_i2 = 0; _i2 < _se.length; _i2++) { var _el = _se[_i2]; if (!_el) continue; _n++; try { var _nw = (_el.scrollWidth || 0) + 8; if (_nw > _ww) _ww = _nw; } catch (_w0) { } }
      var _avail = (innerWidth - 42) - 2 * Math.max(0, _n - 1) * 2;
      if (_n) { _ww = Math.min(_ww, Math.floor(_avail / _n)); if (_ww < SNAP_W) _ww = SNAP_W; }
      var _sx = 2;
      snapEls().forEach(function (el) { put(el, _sx, _qTop, _ww, SNAP_H); _sx += _ww + 4; });
      /* v3361 (user order 06:47, answer 25 "shrink it"): the Z35N zone chip shrinks to the coordinates row height (17 px)
         and sits fully inside that row at its north (left) end, with no overflow above or below and no overlap with any
         button or text. Width and wording unchanged; the text keeps a readable size. The four icons from Select down are
         NOT changed here: that order (question 26) has no answer yet. */
      /* v3361 (user answer 26, 06:49): the four icons from Select down keep their width (44) and grow in HEIGHT only to
         54 px, with the icon and label centred inside each button. Nothing else in the column changes. */
      var _g4 = [6, 7, 8, 9], _tops = COL_TOPS.slice(0), _h = COL_H.slice(0), _w = [], _i;
      for (_i = 0; _i < COL_TOPS.length; _i++) _w.push(COL_W);
      for (_i = 0; _i < _g4.length; _i++) { _h[_g4[_i]] = 44; _w[_g4[_i]] = 44; if (_i > 0) _tops[_g4[_i]] = _tops[_g4[_i - 1]] + 44 + 4; }
      /* v3361 (user answer 28): two 22x30 toggles go directly under Select, and the three buttons below it
         (Pan, Draw, Edit) move down by exactly 34 px to make room. Size, text and function unchanged. */
      for (_i = 7; _i <= 9; _i++) _tops[_i] += 34;
      colEls().forEach(function (el, i) {
        put(el, (i >= 6 ? innerWidth - 44 : innerWidth - 40), _tops[i], (i >= 6 ? 44 : COL_W), _h[i]);
        if (i >= 6 && el) { try { el.style.setProperty('height', '44px', 'important'); el.style.setProperty('min-height', '44px', 'important'); el.style.setProperty('max-height', '44px', 'important'); el.style.setProperty('width', '44px', 'important'); el.style.setProperty('display', document.documentElement.classList.contains(COL_OFF) ? 'none' : 'flex', 'important'); el.style.setProperty('align-items', 'center', 'important'); el.style.setProperty('justify-content', 'center', 'important'); el.style.setProperty('text-align', 'center', 'important'); el.style.setProperty('padding', '0', 'important'); } catch (e) { } }
      });
      if (!window.__sc3361) { window.__sc3361 = setInterval(function () { try { [6, 7, 8, 9].forEach(function (k) { var e = colEls()[k]; if (e && e.style.getPropertyValue('height') !== '44px') { e.style.setProperty('height', '44px', 'important'); e.style.setProperty('min-height', '44px', 'important'); e.style.setProperty('max-height', '44px', 'important'); e.style.setProperty('width', '44px', 'important'); }
          var ch = document.getElementById('scZoneChip'), rw = document.querySelector('.ribbon-row3'); if (ch && rw) { var rt = (Math.round(rw.getBoundingClientRect().top) + 6) + 'px'; if (ch.style.getPropertyValue('top') !== rt) ch.style.setProperty('top', rt, 'important'); if (ch.style.getPropertyValue('left') !== '6px') ch.style.setProperty('left', '6px', 'important'); } }); } catch (e) { } }, 30); }
      var _chip = document.getElementById('scZoneChip');
      if (_chip && _r3) {
        var _rr = _r3.getBoundingClientRect();
        /* the app's own Arabic rules force margin-top:-6px on this chip (css line 1234 and b4.js line 4709), so the
           top is written 6 px lower to land the chip exactly on the row's top edge. Nothing else is touched. */
        put(_chip, 6, Math.round(_rr.top), 44, 17);
        try { _chip.style.setProperty('margin-top', '0px', 'important'); } catch (_cm) { }
        var _cs = _chip.style;
        try {
          if (_cs.getPropertyValue('font-size') !== '11px') { _cs.setProperty('font-size', '11px', 'important'); _cs.setProperty('line-height', '17px', 'important'); }
          if (_cs.getPropertyValue('border-radius') !== '8px') _cs.setProperty('border-radius', '8px', 'important');
          if (_cs.getPropertyValue('display') !== 'flex') { _cs.setProperty('display', 'flex', 'important'); _cs.setProperty('align-items', 'center', 'important'); _cs.setProperty('justify-content', 'center', 'important'); }
          if (_cs.getPropertyValue('padding') !== '0px') _cs.setProperty('padding', '0px', 'important');
        } catch (e) { }
      }
      put(document.getElementById('scFabGps'), 0, 126, 44, 44);
    } catch (e) { }
  }
  /* v3359 (user 19:09): the top icon row packs with a 1 px gap and leaves one icon slot free at the end.
     The app's own pass owns these buttons' left values, so this file shifts them with `translate`, which that pass
     does not write: the offset converges once and is only rewritten when the natural position or the screen changes. */
  /* v3361: the seven top icons pack into the space left of the right column; at 351 the step shrinks to 44 so the
     seventh icon never touches the column (was a 3 px overlap). At 360 the step stays 45 and nothing changes. */
  function topXs() { var st = Math.min(45, Math.floor((innerWidth - 42) / 7)); var a = [], i; for (i = 0; i < 7; i++) a.push(i * st); return a; }
  function topRow() {
    var dk = document.getElementById('scDock'); if (!dk) return;
    var kids = [], i, e, r, placed = 0;
    for (i = 0; i < dk.children.length; i++) {
      e = dk.children[i]; r = e.getBoundingClientRect(); if (!(r.width > 0)) continue;
      kids.push({ e: e, r: r }); if (r.top > 2) placed++;
    }
    for (i = 0; i < kids.length; i++) {
      var k0 = kids[i];
      if (k0.r.top > 2 && k0.e.dataset.scTopDx) { delete k0.e.dataset.scTopDx; try { k0.e.style.removeProperty('translate'); } catch (_) { } }
    }
    if (placed < 3) return; /* the dock has not been laid out yet: every button still sits at the top edge */
    var arr = [];
    for (i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.r.top < 2 && k.r.bottom <= 60) arr.push({ e: k.e, nat: k.r.left - (parseFloat(k.e.dataset.scTopDx || '0') || 0) });
    }
    arr.sort(function (a, b) { return a.nat - b.nat; });
    var TOPX = topXs();
    for (i = 0; i < arr.length && i < TOPX.length; i++) {
      var o = arr[i], cur = parseFloat(o.e.dataset.scTopDx || '0') || 0;
      var d = TOPX[i] - (o.nat + cur);
      if (Math.abs(d) > 0.4) {
        var nv = cur + d;
        o.e.dataset.scTopDx = nv;
        try { o.e.style.setProperty('translate', nv + 'px 0', 'important'); } catch (_) { }
      }
    }
  }
  function barBtn() {
    var bar = document.getElementById('scCmdBar'); if (!bar) return;
    var b = bar.querySelector('button'); if (!b) return;
    try { if (b.style.getPropertyValue('height') !== '34px') { b.style.setProperty('height', '34px', 'important'); b.style.setProperty('min-height', '34px', 'important'); b.style.setProperty('max-height', '34px', 'important'); } } catch (_) { }
  }
  /* v3361 (user answer 28): the quick-tools toggle is pinned under Select instead of jumping 266 px, and a second
     toggle of the same shape hides and shows the whole right column. Nothing else in the column changes size or text. */
  function colCss() {
    if (document.getElementById('scColCss')) return;
    var st = document.createElement('style'); st.id = 'scColCss';
    st.textContent = 'html.' + COL_OFF + ' .sc-colitem{display:none!important}';
    document.head.appendChild(st);
  }
  function colTog() {
    colCss();
    var q = document.getElementById('scQtTog'); if (!q) return null;
    var c = document.getElementById('scColTog');
    if (!c) {
      c = document.createElement('button'); c.id = 'scColTog'; c.type = 'button';
      c.innerHTML = q.innerHTML;
      c.setAttribute('aria-label', 'إخفاء أو إظهار العمود الجانبي');
      c.onclick = function (e) {
        e.stopPropagation();
        var off = document.documentElement.classList.toggle(COL_OFF);
        try { localStorage.setItem('sc_col_off', off ? '1' : '0'); } catch (_) { }
      };
      document.body.appendChild(c);
    }
    return c;
  }
  function toggles() {
    try {
      colCss();
      colEls().forEach(function (el) { if (el && !el.classList.contains('sc-colitem')) el.classList.add('sc-colitem'); });
      var off = document.documentElement.classList.contains(COL_OFF);
      colEls().forEach(function (el) {
        if (!el) return;
        if (off) { if (el.style.getPropertyValue('display') !== 'none') { el.style.setProperty('display', 'none', 'important'); el.dataset.scColHid = '1'; } }
        else if (el.dataset.scColHid === '1') { delete el.dataset.scColHid; el.style.removeProperty('display'); }
      });
      var q = document.getElementById('scQtTog'), c = colTog();
      put(q, innerWidth - 44, 308, 22, 30);
      put(c, innerWidth - 22, 308, 22, 30);
      if (c) { try { if (c.style.getPropertyValue('display') !== 'flex') { c.style.setProperty('display', 'flex', 'important'); c.style.setProperty('align-items', 'center', 'important'); c.style.setProperty('justify-content', 'center', 'important'); c.style.setProperty('padding', '0px', 'important'); } } catch (_) { } }
      [7, 8, 9].forEach(function (k) {
        var e = colEls()[k]; if (!e) return;
        var t = (COL_TOPS[k] + 34) + 'px';
        if (k === 7) t = '342px'; else if (k === 8) t = '390px'; else t = '438px';
        if (e.style.getPropertyValue('top') !== t) e.style.setProperty('top', t, 'important');
      });
    } catch (_e) { }
  }
  window.SC_v19toggles = toggles;
  try { if (localStorage.getItem('sc_col_off') === '1') document.documentElement.classList.add(COL_OFF); } catch (_e) { }
  if (!window.__sc3362) { window.__sc3362 = setInterval(toggles, 150); }
  window.SC_v19top = topRow;
  window.SC_v19run = run;
  run();
  setInterval(run, 50);
  (function loop() { run(); requestAnimationFrame(loop); })();
  window.addEventListener('resize', function () { setTimeout(run, 60); });
  setTimeout(run, 1200); setTimeout(run, 2600);
  /* v3354 (owner defect: a button must not shake, and there must be no jump from the first frame): the app's own layout
     module rewrites these buttons on its own timers (measured: 11 buttons flipped to 44x44 every ~300 ms while this file
     put them back 50 ms later, so the board flickered the whole time the board was open). A mutation observer now puts the
     slot back inside the same task, before the browser paints, so the wrong size never reaches a frame. Nothing is written
     when the value already matches, so this cannot loop. */
  var _guard = false;
  function ownedTarget(t) {
    return !!(t && t.nodeType === 1 && t.getAttribute && t.getAttribute('data-sc-v19') === '1');
  }
  function addedOurs(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i]; if (!n || n.nodeType !== 1) continue;
      if ((n.id && /^(tb|scBtn|scFab|scOrtho)/.test(n.id)) || (n.classList && (n.classList.contains('sc-dk') || n.classList.contains('fab-btn'))) ||
        (n.querySelector && n.querySelector('#tbFit,#scBtnColor,#scFabGps,#scOrthoPill,.sc-dk,.fab-btn'))) return true;
    }
    return false;
  }
  function watch() {
    try {
      var mo = new MutationObserver(function (muts) {
        if (_guard) return;
        var need = false;
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'attributes') { if (ownedTarget(m.target)) { need = true; break; } }
          else if (m.type === 'childList') { if (addedOurs(m.addedNodes)) { need = true; break; } }
        }
        if (!need) return;
        _guard = true;
        try { run(); } finally { _guard = false; }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'], subtree: true, childList: true });
    } catch (e) { }
  }
  watch();
})();

/* v3355/v3357 (Main 11:16, 11:54): a right-column label must stay whole. The label's own text width is compared with
   the space inside its button; if the word does not fit, the label's font shrinks until it does. No button box, row,
   order, position or gap changes, and a label that already fits is never written to. The pass repeats for the first
   ~28 s because other passes set label sizes late (measured: Measure stayed at 8.75 px and clipped on 360). */
(function () {
  var SEL = '#scPropBtns button,.fab-container .fab-btn,#scDock .sc-dk,#tbSelect,#tbPan', busy = false;
  function lab(el) { return el.querySelector('.sc-pb-lb') || el.querySelector('.lb') || el.querySelector('.sc-dk-lb'); }
  function textW(l) {
    var w = 0, rg = document.createRange();
    for (var k = 0; k < l.childNodes.length; k++) {
      var nd = l.childNodes[k];
      if (nd.nodeType === 3 && (nd.nodeValue || '').trim()) { rg.selectNodeContents(nd); w = Math.max(w, rg.getBoundingClientRect().width); }
    }
    return w;
  }
  /* another pass writes these label sizes late and wins the cascade, so the size we compute is re-applied the moment
     anything overwrites it (measured: Measure went back to 8.75 px and clipped after the first pass set 7.5 px). */
  function pin(l, fs) {
    if (l.style.getPropertyValue('font-size') !== fs) l.style.setProperty('font-size', fs, 'important');
    if (l.__scFitFs === fs) return;
    l.__scFitFs = fs;
    if (l.__scFitObs) return;
    try {
      l.__scFitObs = new MutationObserver(function () {
        if (l.style.getPropertyValue('font-size') !== l.__scFitFs) l.style.setProperty('font-size', l.__scFitFs, 'important');
      });
      l.__scFitObs.observe(l, { attributes: true, attributeFilter: ['style'] });
    } catch (e) { }
  }
  function fitOne(bt) {
    var l = lab(bt); if (!l) return;
    var base = parseFloat(getComputedStyle(l).fontSize) || 10;
    var tw = textW(l), have = bt.getBoundingClientRect().width - 6;
    if (have > 0 && tw > have + 0.5) {
      var fs = Math.max(5.5, base * have / tw);
      if (base - fs > 0.1) pin(l, fs.toFixed(2) + 'px');
    }
  }
  function run() {
    if (busy) return; busy = true;
    try {
      var W = window.innerWidth, els = [].slice.call(document.querySelectorAll(SEL));
      for (var i = 0; i < els.length; i++) {
        var bt = els[i];
        if (bt.id === 'scFabGps') continue;
        var r = bt.getBoundingClientRect();
        if (!r.width || r.left < W - 70) continue;
        try { fitOne(bt); } catch (e) { }
      }
    } finally { busy = false; }
  }
  window.SC_fitColLabels = run;
  var n = 0, t = setInterval(function () { run(); if (++n > 40) clearInterval(t); }, 700);
  window.addEventListener('resize', run);
  run();
})();

