/* v19 layout (owner order 14:23/14:28, numbers measured from mock-v19-grid-zoom-text.png).
   Owns: SNAP row 7 x 38 at 0..290 top 82; right column 10 x 40, right edge 360, tops 122..512;
   drawing-name row 604..636 (32); command bar 637..669 (33).
   Ad behaviour is NOT implemented (frozen by the owner). */
(function () {
  var SNAP_TOP = 82, SNAP_W = 38, SNAP_STEP = 42;
  var COL_X = 320, COL_W = 40;
  var COL_TOPS = [122, 166, 210, 254, 296, 338, 382, 426, 468, 512];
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
    var txt = sel + '{top:auto!important;bottom:33px!important;height:32px!important;transform:none!important}' +
      sel2 + '{top:auto!important;bottom:0!important;height:33px!important;min-height:33px!important;transform:none!important}';
    var st = document.getElementById('scV19Css');
    if (!st) { st = document.createElement('style'); st.id = 'scV19Css'; }
    if (st.textContent !== txt) st.textContent = txt;
    if (st.parentNode !== document.head || document.head.lastElementChild !== st) document.head.appendChild(st);
  }
  function run() {
    try {
      css();
      snapEls().forEach(function (el, i) { put(el, i * SNAP_STEP, SNAP_TOP, SNAP_W, SNAP_W); });
      colEls().forEach(function (el, i) { put(el, COL_X, COL_TOPS[i], COL_W, COL_H[i]); });
      put(document.getElementById('scFabGps'), 0, 126, 44, 44);
    } catch (e) { }
  }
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
