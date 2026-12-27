// SurveyCAD Pro - POINT LABEL FIELDS + fixed screen size (v82). Whatever a point carries (name, code, Z) can be shown;
// Label size: Auto-Scale (height in meters x zoom) or Fixed Pixels (size in px). Moving the Size or Height slider in the dialog switches to that mode.
(function () {
    const K = 'sc_ptlabel2', DEF = { code: true, name: true, z: true, px: 9, cc: '#ff9f1a', cn: '#ffe14d', cz: '#3fe0d0' };
    const hex = (v, d) => /^#[0-9a-fA-F]{6}$/.test(v) ? v : d;
    let gc = null, gcT = 0, gcG = -1;   // v255: speed - the label settings are read from localStorage + JSON once per frame (same values), not once per point
    function get() { const now = Date.now(), G = window.__scGen || 0; if (gc && gcG === G && now - gcT < 300) return Object.assign({}, gc); const v = getRaw(); gc = v; gcT = now; gcG = G; return Object.assign({}, v); }
    function getRaw() { try { const o = JSON.parse(localStorage.getItem(K) || 'null'); if (o) return { code: o.code !== false, name: o.name !== false, z: o.z !== false, px: Math.max(5, Math.min(60, +o.px || 10)), wh: (+o.wh > 0 ? Math.min(20, +o.wh) : 0.15), ls: Math.max(0.8, Math.min(3, +o.ls || 1.2)), ox: Math.max(-60, Math.min(60, +o.ox || 0)), oy: Math.max(-60, Math.min(60, +o.oy || 0)), bold: o.bold !== false, cc: hex(o.cc, DEF.cc), cn: hex(o.cn, DEF.cn), cz: hex(o.cz, DEF.cz) }; } catch (_) {} return Object.assign({ ls: 1.2, ox: 0, oy: 0, bold: true, wh: 0.1 }, DEF); }
    function put(o) { gc = null; try { localStorage.setItem(K, JSON.stringify(o)); } catch (_) {} }
    // v161: one-time shrink of the saved label size (user asked for smaller default labels)
    try { if (!localStorage.getItem('sc_lblshrink1')) { localStorage.setItem('sc_lblshrink1', '1'); const o = JSON.parse(localStorage.getItem(K) || 'null'); if (o) { if (+o.wh > 0) o.wh = Math.max(0.03, Math.round(o.wh * 0.7 * 1000) / 1000); if (+o.px > 0) o.px = Math.max(7, Math.round(o.px * 0.8)); localStorage.setItem(K, JSON.stringify(o)); } } } catch (_) {}
    window.SC_ptLabelCfg = get;
    // Stacked lines, top to bottom: CODE, NAME, Z. Missing fields are skipped (no gap).
    window.SC_ptLabelLines = function (ent) {
        const c = get(), L = [];
        const noName = ent.fromFile || (typeof ent.id === 'string' && /^DWG\d+$/.test(ent.id) && !ent.code); if (noName && !(c.z && isFinite(ent.z) && ent.z !== null && ent.z !== '' && +ent.z !== 0) && !(c.code && ent.code)) return L; // v159: real Code and Z of a file point still show; only the name is never invented // old projects (before v118) keep invented DWGnn names: never shown; // v118: a point imported from a DWG has no label text in the file, so none is shown (real text entities draw at their own file height)
        if (c.code && ent.code !== undefined && ent.code !== null && String(ent.code) !== '') L.push({ t: String(ent.code), col: c.cc });
        if (!noName && c.name && ent.id !== undefined && ent.id !== null && String(ent.id) !== '') L.push({ t: String(ent.id), col: c.cn });
        if (c.z && isFinite(ent.z) && ent.z !== null && ent.z !== '' && +ent.z !== 0) L.push({ t: (+ent.z).toFixed(3), col: c.cz });
        return L;
    };
    window.SC_ptLabelText = function (ent) { return window.SC_ptLabelLines(ent).map(l => l.t).join(' '); };
    const sl = (id, t, mn, mx, st, v, u) => '<div style="margin-top:6px;"><div style="display:flex;align-items:center;gap:6px;font-size:12px;color:#8b949e;"><span style="flex:1">' + t + '</span><input type="number" id="' + id + 'n" value="' + v + '" step="' + st + '" inputmode="decimal" style="width:70px;font-size:14px;padding:3px 5px;box-sizing:border-box;"> ' + u + '</div><input type="range" id="' + id + '" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + Math.min(mx, Math.max(mn, v)) + '" style="width:100%;touch-action:pan-x;"></div>';
    window.SC_openLabelFields = function () {
        const c = get(), d = document.createElement('div'); d.id = 'scLblDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.7);display:flex;overflow-y:auto;-webkit-overflow-scrolling:touch;';
        const row = (id, t, on) => '<label style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:15px;"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;"> ' + t + '</label>';
        const crow = (id, cid, t, on, col) => '<div style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:15px;"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;"><span style="flex:1">' + t + '</span><input type="color" id="' + cid + '" value="' + col + '" style="width:44px;height:36px;border:0;background:none;"></div>';
        d.innerHTML = '<div style="margin:auto;background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,320px);color:#e6edf3;"><div style="font-size:16px;font-weight:bold;color:#58a6ff;">حقول اسم النقطة / Point label fields</div>' +
            crow('scLc', 'scCc', 'Line 1: Code / الكود', c.code, c.cc) + crow('scLn', 'scCn', 'Line 2: Name / الاسم', c.name, c.cn) + crow('scLz', 'scCz', 'Line 3: Elevation Z / المنسوب', c.z, c.cz) +
            '<div style="max-height:calc(100vh - 330px);min-height:60px;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-top:4px;">' +
            sl('scLp', 'Size / الحجم (px, Fixed Pixels)', 5, 60, 1, c.px, 'px') +
            sl('scLhm', 'Height / الارتفاع (m, Auto-Scale)', 0.01, 10, 0.01, c.wh, 'm') +
            '<select id="scLwh" style="width:100%;min-height:36px;border-radius:8px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;font-size:14px;margin-top:4px;"><option value="">Quick heights...</option>' + [0.01,0.02,0.05,0.1,0.15,0.2,0.3,0.5,1,2,3,5,10].map(v => '<option value="' + v + '">' + v + ' m</option>').join('') + '</select>' +
            sl('scLls', 'Line spacing / المسافة بين السطور', 0.8, 3, 0.05, c.ls, '') +
            sl('scLox', 'Offset X from point (px)', -60, 60, 1, c.ox, 'px') +
            sl('scLoy', 'Offset Y from point (px)', -60, 60, 1, c.oy, 'px') +
            row('scLb', 'Bold text', c.bold) + '</div>' +
            '<button id="scLcx" style="width:100%;min-height:42px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;">Cancel / إلغاء</button><button id="scLok" style="width:100%;min-height:46px;margin-top:10px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">OK</button></div>';
        document.body.appendChild(d);
        const g = id => document.getElementById(id);
        const old = localStorage.getItem(K), oldMode = (typeof txtMode !== 'undefined') ? txtMode : 'auto';
        const num = (id, d) => { const raw = (g(id + 'n') || {}).value; const v = (typeof window.SC_num === 'function') ? window.SC_num(raw) : parseFloat(raw); return isFinite(v) ? v : d; };
        const cfg = () => ({ wh: Math.max(0.005, num('scLhm', 0.1)), name: g('scLn').checked, z: g('scLz').checked, code: g('scLc').checked, px: num('scLp', 10), ls: num('scLls', 1.2), ox: num('scLox', 0), oy: num('scLoy', 0), bold: g('scLb').checked, cc: g('scCc').value, cn: g('scCn').value, cz: g('scCz').value });
        const setMode = m => { try { txtMode = m; if (window.setPref) setPref('txtMode', m); } catch (_) {} };
        const live = mode => { put(cfg()); if (mode) setMode(mode); try { showLabels = true; render(); } catch (_) {} };
        ['scLp', 'scLhm', 'scLls', 'scLox', 'scLoy'].forEach(i => {
            const r = g(i), n = g(i + 'n'), m = i === 'scLp' ? 'fixed' : (i === 'scLhm' ? 'auto' : null);
            r.oninput = () => { n.value = r.value; live(m); };
            n.oninput = n.onchange = () => { const v = parseFloat(n.value); if (isFinite(v)) { r.value = v; live(m); } };
        });
        g('scLwh').onchange = () => { const v = g('scLwh').value; if (v) { g('scLhm').value = v; g('scLhmn').value = v; live('auto'); } };
        ['scLc', 'scLn', 'scLz', 'scCc', 'scCn', 'scCz', 'scLb'].forEach(i => { g(i).oninput = () => live(); g(i).onchange = () => live(); });
        const restore = () => { try { if (old === null) localStorage.removeItem(K); else localStorage.setItem(K, old); setMode(oldMode); render(); } catch (_) {} };
        g('scLcx').onclick = () => { restore(); d.remove(); }; d.addEventListener('click', e => { if (e.target === d) { restore(); d.remove(); } });
        
        g('scLok').onclick = () => { put(cfg()); d.remove(); try { showLabels = true; render(); } catch (_) {} };
    };
})();
