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
    var txt = sel + '{top:604px!important;bottom:auto!important;height:32px!important;transform:none!important}' +
      sel2 + '{top:637px!important;bottom:auto!important;height:33px!important;min-height:33px!important;transform:none!important}';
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
})();
