// v158: Points > Point Size (PDSIZE) + point shape (PDMODE) + point colour. AutoCAD-literal names.
(function () {
    const LS = (k, d) => { try { return localStorage.getItem(k) || d; } catch (_) { return d; } };
    const SV = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { } };
    window.SC_ptSizeMode = LS('sc_ptmode', 'screen'); window.SC_ptAbs = parseFloat(LS('sc_ptabs', '')) || 0.5;
    try { window.SC_pdMode = JSON.parse(LS('sc_pdmode', '')) || null; } catch (_) { window.SC_pdMode = null; }
    if (!window.SC_pdMode) {
        const o = LS('sc_ptstyle', 'circx'); // migrate the older marker choice
        window.SC_pdMode = ({ circx: { b: 'x', c: 1, q: 0 }, dot: { b: 'dot', c: 0, q: 0 }, plus: { b: 'plus', c: 0, q: 0 }, x: { b: 'x', c: 0, q: 0 }, circdot: { b: 'dot', c: 1, q: 0 } })[o] || { b: 'x', c: 1, q: 0 };
    }
    window.SC_ptStyle = 'circx'; // old chooser no longer used for drawing
    window.SC_ptColor = LS('sc_ptcolor', '') || '';
    const SHAPES = [['none', 0, 0, 'Empty'], ['dot', 0, 0, 'Dot'], ['plus', 0, 0, 'Plus'], ['x', 0, 0, 'X'], ['tick', 0, 0, 'Tick'],
        ['none', 1, 0, 'Circle'], ['dot', 1, 0, 'Circle+Dot'], ['plus', 1, 0, 'Circle+Plus'], ['x', 1, 0, 'Circle+X'], ['tick', 1, 0, 'Circle+Tick'],
        ['none', 0, 1, 'Square'], ['dot', 0, 1, 'Square+Dot'], ['plus', 0, 1, 'Square+Plus'], ['x', 0, 1, 'Square+X'], ['tick', 0, 1, 'Square+Tick'],
        ['none', 1, 1, 'Circle+Square'], ['dot', 1, 1, 'C+Sq+Dot'], ['plus', 1, 1, 'C+Sq+Plus'], ['x', 1, 1, 'C+Sq+X'], ['tick', 1, 1, 'C+Sq+Tick']];
    const COLORS = [['', 'Layer'], ['#ffffff', 'White'], ['#ff3b30', 'Red'], ['#ffd60a', 'Yellow'], ['#30d158', 'Green'], ['#00e5ff', 'Cyan'], ['#2f81f7', 'Blue'], ['#ff2bd6', 'Magenta'], ['#ff9500', 'Orange'], ['#bfff00', 'Lime'], ['#00ff7f', 'Spring'], ['#00bfff', 'Sky'], ['#7f00ff', 'Violet'], ['#ff007f', 'Rose'], ['#a52a2a', 'Brown'], ['#808080', 'Gray'], ['#000000', 'Black']];
    function icon(b, c, q) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 28; const g = cv.getContext('2d');
        g.strokeStyle = g.fillStyle = '#e6edf3'; g.lineWidth = 1.2; g.beginPath(); const m = 14, R = 9;
        if (b === 'dot') { g.arc(m, m, 2, 0, 7); g.fill(); g.beginPath(); } else if (b === 'plus') { g.moveTo(m - R, m); g.lineTo(m + R, m); g.moveTo(m, m - R); g.lineTo(m, m + R); } else if (b === 'x') { g.moveTo(m - R, m - R); g.lineTo(m + R, m + R); g.moveTo(m + R, m - R); g.lineTo(m - R, m + R); } else if (b === 'tick') { g.moveTo(m, m); g.lineTo(m, m - R); }
        if (c) { g.moveTo(m + R, m); g.arc(m, m, R, 0, 7); } if (q) g.rect(m - R, m - R, 2 * R, 2 * R); g.stroke(); return cv.toDataURL();
    }
    window.SC_pointSizeDialog = function () {
        let mode = window.SC_ptSizeMode, md = Object.assign({}, window.SC_pdMode), col = window.SC_ptColor;
        showModal('Point Size', '<div id="scPsBox" style="min-height:70px;">' +
            '<div style="font-size:12px;color:#8b949e;margin-bottom:6px;">Like AutoCAD PDMODE / PDSIZE. Default is a constant screen size (like PDSIZE = 0). Relative follows the zoom, Absolute is a fixed size in meters. The PDMODE/PDSIZE saved in a DWG is used only in Relative mode until you save your own setting.</div>' +
            '<div style="font-size:12px;color:#8b949e;">Point Style (PDMODE)</div><div id="scPsShapes" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0 8px;"></div>' +
            '<div style="font-size:12px;color:#8b949e;">Point Color</div><div id="scPsCols" style="display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px;"></div>' +
            '<div style="display:flex;flex-direction:column;gap:6px;"><button class="m-btn blue" id="scPsScr" style="font-size:13px;padding:6px 8px;line-height:1.2;">Set Size Relative to Screen<br><small>fixed size, does not change when you zoom</small></button>' +
            '<button class="m-btn blue" id="scPsAbs" style="font-size:13px;padding:6px 8px;line-height:1.2;">Set Size in Absolute Units<br><small>size in meters, grows and shrinks with zoom</small></button>' +
            '<label style="font-size:12px;color:#8b949e;">Point size in meters (Absolute Units)</label>' +
            '<input id="scPsVal" type="text" lang="en" dir="ltr" inputmode="decimal" value="' + window.SC_ptAbs + '" style="width:100%;font-size:18px;padding:8px;box-sizing:border-box;"></div></div>' +
            '<div style="display:flex;gap:8px;margin-top:10px;position:sticky;bottom:-14px;background:#161b22;padding:8px 0 14px;z-index:3;"><button class="m-btn ok" id="scPsApply" style="flex:1;">Apply</button><button class="m-btn blue" id="scPsSave" style="flex:1;">Save</button></div>');
        const $ = id => document.getElementById(id);
        const paint = () => {
            $('scPsShapes').innerHTML = ''; SHAPES.forEach(s => { const b = document.createElement('button'); const on = s[0] === md.b && s[1] === md.c && s[2] === md.q; b.title = s[3]; b.setAttribute('aria-label', s[3]); b.style.cssText = 'padding:2px;border-radius:6px;background:#161b22;border:2px solid ' + (on ? '#2ea043' : '#30363d'); b.innerHTML = '<img src="' + icon(s[0], s[1], s[2]) + '" width="28" height="28" style="display:block;margin:auto">'; b.onclick = () => { md = { b: s[0], c: s[1], q: s[2] }; paint(); live(); }; $('scPsShapes').appendChild(b); });
            $('scPsCols').innerHTML = ''; COLORS.forEach(c => { const b = document.createElement('button'); b.title = c[1]; b.setAttribute('aria-label', c[1]); b.style.cssText = 'width:30px;height:30px;border-radius:50%;border:3px solid ' + (col === c[0] ? '#2ea043' : '#30363d') + ';background:' + (c[0] || 'linear-gradient(135deg,#888 50%,#333 50%)'); b.onclick = () => { col = c[0]; paint(); live(); }; $('scPsCols').appendChild(b); });
            $('scPsScr').style.outline = mode === 'screen' ? '2px solid #fff' : 'none'; $('scPsAbs').style.outline = mode === 'abs' ? '2px solid #fff' : 'none';
        };
        const val = () => { const v = parseFloat(window.SC_latinDigits($('scPsVal').value).replace(',', '.')); return v > 0 ? v : null; };
        const commit = save => {
            if (mode === 'abs' && !val()) { cmdPrompt.innerText = 'Point size must be more than 0'; return false; }
            if (val()) window.SC_ptAbs = val(); window.SC_ptSizeMode = mode; window.SC_pdMode = md; window.SC_ptColor = col;
            if (save) { SV('sc_ptmode', mode); SV('sc_ptabs', String(window.SC_ptAbs)); SV('sc_pdmode', JSON.stringify(md)); SV('sc_ptcolor', col); }
            render(); return true;
        };
        const live = () => { /* preview on board stays unchanged until Apply */ };
        $('scPsScr').onclick = () => { mode = 'screen'; paint(); }; $('scPsAbs').onclick = () => { mode = 'abs'; paint(); };
        $('scPsApply').onclick = () => { if (commit(false)) { closeModal(); cmdPrompt.innerText = 'POINT STYLE APPLIED'; } };
        $('scPsSave').onclick = () => { if (commit(true)) { closeModal(); cmdPrompt.innerText = 'POINT STYLE SAVED'; } };
        const fitShapes = () => { const g = $('scPsShapes'); if (!g) return; const host = g.parentElement; const avail = (host && host.clientWidth) || 0; if (avail < 60) return; const n = Math.max(3, Math.min(5, Math.floor((avail + 4) / 48))); g.style.gridTemplateColumns = 'repeat(' + n + ',1fr)'; };
        paint(); fitShapes(); setTimeout(fitShapes, 60);
        if (!window.__scPsFit) { window.__scPsFit = 1; window.addEventListener('resize', () => { if (document.getElementById('scPsShapes')) fitShapes(); }); }
    };
})();
