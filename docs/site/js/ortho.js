// ORTHO (AutoCAD F8): while ON, the 2nd and later picks of Line / Polyline / Rectangle-free tools / Move / Copy go only
// horizontal or vertical from the base point. An object snap still wins (as in AutoCAD). Typed coordinates are never changed.
(function () {
  window.SC_ortho = (function () { try { return localStorage.sc_ortho === '1'; } catch (_) { return false; } })();
  const TOOLS = { line: 0, pline: 1, moveItem: 0, selMove: 0, selCopy: 0, rotRect: 0, dist2d: 0, dist3d: 0, measDist: 0, leader: 0, chainage: 1, areaPts: 1, textLine: 0, circle2p: 0, arc3p: 1, angle3: 1, offInterval: 0 };
  window.SC_orthoApply = function (w) {
    try {
      if (!window.SC_ortho || typeof activeTool === 'undefined' || !(activeTool in TOOLS) || !stepPoints || !stepPoints.length) return w;
      const b = TOOLS[activeTool] ? stepPoints[stepPoints.length - 1] : stepPoints[0];
      const de = w.e - b.e, dn = w.n - b.n;
      return Math.abs(de) >= Math.abs(dn) ? { e: w.e, n: b.n, z: w.z } : { e: b.e, n: w.n, z: w.z };
    } catch (_) { return w; }
  };
  window.SC_orthoToggle = function () {
    window.SC_ortho = !window.SC_ortho; try { localStorage.sc_ortho = window.SC_ortho ? '1' : '0'; } catch (_) { }
    try { const p = document.getElementById('cmdPrompt'); if (p) p.innerText = 'ORTHO: ' + (window.SC_ortho ? 'ON' : 'OFF'); } catch (_) { }
    try { render(); } catch (_) { }
    pill();
  };
  function pill() {
    let b = document.getElementById('scOrthoPill');
    if (!b) {
      if (!document.body) return;
      b = document.createElement('button'); b.id = 'scOrthoPill'; b.type = 'button';
      b.innerHTML = '<span>ORTHO</span><small class="sc-ar-only">\u0639\u0645\u0648\u062F\u064A</small>';
      b.style.cssText = 'position:fixed;left:292px;top:82px;width:64px;height:30px;z-index:31;margin:0;padding:0;border-radius:6px;font:700 10px/1.1 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-sizing:border-box;background:#2b3340;color:#e6edf3;border:1px solid #46505f;';
      b.onclick = function (ev) { ev.stopPropagation(); window.SC_orthoToggle(); };
      document.body.appendChild(b);
      const sm = b.querySelector('small'); sm.style.cssText = 'font-size:8.5px;font-weight:600;opacity:.85';
    }
    const on = !!window.SC_ortho;
    /* v3291 (defect fix): this line was the second colour writer of the pill. row3 (b5.js) wrote
       #2b3340/#e6edf3/#46505f with !important on a 250 ms tick and this one wrote #21262d/#8b949e/#30363d
       on a 1500 ms tick, so the button flipped between two palettes 8 times in 301 frames (1.44 s cycle).
       The surface is now written once, in the cssText above, with row3's values, and the toggle writes no
       colour at all. Size, position and the colours themselves are unchanged. */
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.querySelector('span').textContent = 'ORTHO'; /* v3291: constant label, see b1.js */
    { const _a = window.SC_arLabel ? SC_arLabel('ORTHO') : ''; const _sp = b.querySelector('span'); if (_a && _sp) { _sp.setAttribute('data-ar', _a); _sp.setAttribute('data-no-i18n', '1'); } }
    try { const st = document.getElementById('snapStatus'); if (st) { const r = st.getBoundingClientRect(); if (r.width && r.width <= 100 && r.top >= 40) { var LW = Math.round(r.width), LL = Math.round(r.left); if (LL + LW > innerWidth - 4) LL = Math.max(4, innerWidth - 4 - LW); b.style.left = LL + 'px'; b.style.top = Math.round(r.bottom + 2) + 'px'; b.style.width = LW + 'px'; } else { b.style.left = (innerWidth - 68) + 'px'; b.style.top = '82px'; b.style.width = '64px'; } } } catch (_) { }
  }
  // v297: at 240 px the second top row (Zoom All..GPS) lay over the pill so ORTHO was unreachable. Only when the pill clashes with a visible button: look for the nearest free spot below/left of it.
  function clearPill() {
    try {
      const b = document.getElementById('scOrthoPill'); if (!b || !b.getClientRects().length) return;
      const bs = [...document.querySelectorAll('button')].filter(e => e !== b && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 2).map(e => e.getBoundingClientRect());
      const hit = (l, t, w, h) => bs.some(q => Math.min(q.right, l + w) - Math.max(q.left, l) > 1 && Math.min(q.bottom, t + h) - Math.max(q.top, t) > 1);
      const r = b.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (!hit(r.left, r.top, w, h)) return;
      for (let t = Math.round(r.top); t + h < innerHeight - 60; t += 2) for (let l = Math.round(r.left); l >= 4; l -= 4) if (!hit(l, t, w, h)) { b.style.left = l + 'px'; b.style.top = t + 'px'; return; }
    } catch (_) { }
  }
  // v297: the pill took the width of the SNAP readout (46 px in landscape) and its label was 1-4 px wider than the box (scrollWidth > clientWidth). Grow the box by the measured excess, keeping its right edge on screen.
  function fitPillW() {
    try {
      const b = document.getElementById('scOrthoPill'); if (!b || !b.getClientRects().length) return;
      let n = 0;
      while (b.scrollWidth > b.clientWidth && n++ < 12) {
        const r = b.getBoundingClientRect(); const w = Math.ceil(r.width) + 1; let l = Math.round(r.left);
        if (l + w > innerWidth - 4) l = Math.max(4, innerWidth - 4 - w);
        b.style.setProperty('max-width', 'none', 'important'); b.style.width = w + 'px'; b.style.left = l + 'px';
      }
    } catch (_) { }
  }
  const _pill0 = pill; pill = function () { _pill0(); fitPillW(); clearPill(); }; window.SC_orthoPill = pill;
  window.addEventListener('keydown', function (e) { if (e.key === 'F8') { e.preventDefault(); window.SC_orthoToggle(); } });
  setInterval(pill, 1500);
  window.addEventListener('load', function () { pill(); setTimeout(pill, 1500); });
  window.addEventListener('resize', function () { setTimeout(pill, 100); });
})();
