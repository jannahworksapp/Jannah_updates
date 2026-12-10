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
  function colEls() {
    return [document.getElementById('scBtnColor'), document.getElementById('scBtnSize'),
      document.getElementById('scBtnText'), byText('مسافة'), document.querySelector('.fab-btn:not(.dist):not(.sc-qt)'), dk(2),
      document.getElementById('tbSelect'), document.getElementById('tbPan'), dk(0), dk(1)];
  }
  function put(el, l, t, w, h) {
    if (!el) return;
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
