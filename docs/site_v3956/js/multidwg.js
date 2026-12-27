// SurveyCAD Pro - NEW / OPEN / DRAWINGS (AutoCAD-literal, v89).
// NEW: asks a name and the zone (units are meters only), saves the open drawing first, then starts an empty one.
// OPEN: recent drawings (newest first) plus "From device". DRAWINGS: the list of drawings open now, tap to switch, X to close one.
(function () {
    const LSO = 'sc_open_dwgs', TSO = 'sc_open_tabs';
    // v3410 (defect: DRAWINGS listed only the active board): the tab strip above the command bar keeps the open
    // drawings in sc_open_tabs, and this list kept its own sc_open_dwgs, so the list showed fewer boards than the tabs.
    // This list now reads that same key, and every change writes both keys.
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const D = () => window.SC_dwg;
    const cur = () => { try { return D().store().current; } catch (_) { return null; } };
    const rdKey = k => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
    function openList() {
        const s = (D() && D().store) ? D().store() : { list: {} };
        // the tab strip is the open set. Only when it has never been written does the old key supply the names.
        if (localStorage.getItem(TSO) === null) { const legacy = rdKey(LSO).filter(n => n && s.list && s.list[n]); putOpen(legacy.filter((n, i, a) => a.indexOf(n) === i)); }
        return rdKey(TSO).filter(n => n && s.list && s.list[n] || n === s.current);
    }
    function putOpen(a) { const u = (a || []).filter((n, i) => n && a.indexOf(n) === i); [LSO, TSO].forEach(k => { try { localStorage.setItem(k, JSON.stringify(u)); } catch (_) {} }); }
    function addOpen(n) { if (!n) return; const a = openList(); if (!a.includes(n)) { a.push(n); putOpen(a); } }
    function prune() { const s = D().store(); const a = openList().filter(n => s.list[n]); const c = s.current; if (c && s.list[c] && !a.includes(c)) a.push(c); putOpen(a); return a; }
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} };
    const toast = (t, ms) => { if (window.SC_toast) window.SC_toast(t, ms || 4000); };
    // hooks: anything that opens / creates / renames a drawing joins the open list
    function hook() {
        const d = D(); if (!d || d.__multi) return; d.__multi = true;
        const oo = d.openDrawing, on = d.newBoard, os = d.saveCurrent;
        d.openDrawing = function (n) { const r = oo.apply(this, arguments); if (r) addOpen(n); return r; };
        d.newBoard = function (n) { const r = on.apply(this, arguments); addOpen(n); return r; };
        d.saveCurrent = function (n) { const r = os.apply(this, arguments); if (r) addOpen(r); return r; };
        addOpen(cur());
    }
    hook();
    // v3410: this module loads before SC_dwg exists, so the first hook() returned early and nothing opened or created
    // before the first DRAWINGS tap was recorded. Retry once the app is up; hook() is guarded by d.__multi.
    try { window.addEventListener('load', hook); } catch (_) {}
    [0, 300, 1200, 3000].forEach(t => setTimeout(hook, t));
    function overlay(id, html) {
        const o = document.getElementById(id); if (o) o.remove();
        const d = document.createElement('div'); d.id = id;
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(90vw,340px);max-height:84vh;overflow:auto;color:#e6edf3;">' + html + '</div>';
        d.addEventListener('click', e => { if (e.target === d) d.remove(); });
        document.body.appendChild(d); return d;
    }
    const ARnow = () => { try { return window.SC_inLang && SC_inLang() === 'ar'; } catch (_) { return false; } };
    const BI = (en, ar) => ARnow() ? ('<span data-no-i18n style="display:block;line-height:1.25;">' + en + '</span><span data-no-i18n style="display:block;line-height:1.3;font-size:12px;color:#8b949e;">' + ar + '</span>') : en;
    const BTN = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:15px;">' + t + '</button>';
    const INP = 'width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:15px;padding:0 10px;box-sizing:border-box;';
    function uniqN(base) { const s = D().store(); let i = 1; while (s.list[base + ' ' + i]) i++; return base + ' ' + i; }
    function uniq(base) { const s = D().store(); let n = base, i = 2; while (s.list[n]) n = base + ' ' + (i++); return n; }

    // ---------- NEW ----------
    window.SC_newDrawing = function () {
        hook();
        const zones = (window.SC_zoneOptsHtml ? window.SC_zoneOptsHtml(activeCoordSys) : '');
        const d = overlay('scNewDwg', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('NEW drawing', 'رسم جديد') + '</div>' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">Name / الاسم</label><input id="scNdName" value="' + esc(uniqN('Drawing')) + '" style="' + INP + '">' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">Zone / النطاق</label><select id="scNdZone" style="' + INP + 'font-size:13px;text-overflow:ellipsis;">' + zones + '</select>' +
            '<div style="font-size:12px;color:#8b949e;margin-top:8px;">Units: meters. If the drawing now open has unsaved work, you are asked first: Save, Do not save, or Cancel.</div>' +
            BTN('scNdGo', 'Create / إنشاء', '#238636') + BTN('scNdNo', 'Cancel / إلغاء', '#21262d'));
        const g = id => document.getElementById(id);
        g('scNdNo').onclick = () => d.remove();
        g('scNdGo').onclick = () => {
            let nm = (g('scNdName').value || '').trim().replace(/[\\/:*?"<>|]/g, '_'); if (!nm) { g('scNdName').style.borderColor = '#f85149'; return; }
            const s = D().store(); if (s.list[nm]) nm = uniq(nm);
            const z = g('scNdZone').value; d.remove();
            // v262 (Main 18:22, Mando's rule): leaving a drawing with unsaved work offers Save / Don't save / Cancel.
            // The old text said the open drawing "is saved first" but newBoard() replaced it without saving, and the line was lost.
            const go = () => {
                if (z && window.COORD_SYSTEMS && COORD_SYSTEMS.has(z)) activeCoordSys = z;
                D().newBoard(nm); addOpen(nm);
                try { SC_hideHome && SC_hideHome(); } catch (_) {}
                toast('NEW drawing: ' + nm + ' (zone ' + activeCoordSys + ', meters)', 3500);
            };
            if (window.SC_dirty && entities.length && window.SC_askSave) window.SC_askSave(go, null); else go();
        };
    };
    // ---------- OPEN ----------
    window.SC_openDrawingDlg = function () {
        hook();
        const s = D().store(), names = Object.keys(s.list).sort((a, b) => (s.list[b].updatedAt || 0) - (s.list[a].updatedAt || 0));
        const rows = names.length ? names.map(n => { const e = s.list[n], c = (n === s.current) ? (entities.length) : (e.big ? e.items : (e.entities || []).length), t = e.updatedAt ? new Date(e.updatedAt).toISOString().slice(0, 16).replace('T', ' ') : ''; return '<button class="scOdRow" data-n="' + esc(n) + '" style="display:block;width:100%;text-align:left;min-height:50px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;padding:6px 10px;">' + (n === s.current ? '\u25CF ' : '') + esc(n) + '<br><span style="font-size:11px;color:#8b949e;">' + c + (c === 1 ? ' item' : ' items') + ' - ' + t + '</span></button>'; }).join('') : '<div style="color:#8b949e;margin-top:8px;">No saved drawings yet.</div>';
        const d = overlay('scOpenDwg', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('OPEN', 'فتح') + '</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">' + BI('Recent drawings', 'الرسومات الأخيرة') + '</div>' + rows + BTN('scOdDev', BI('From device', 'من الجهاز'), '#1f6feb') + BTN('scOdNo', BI('Cancel', 'إلغاء'), '#21262d'));
        d.querySelectorAll('.scOdRow').forEach(b => b.onclick = () => { const n = b.getAttribute('data-n'); d.remove(); if (n === cur()) { toast('Already open: ' + n, 2500); return; } if (cur() && entities.length) D().saveCurrent(cur()); D().openDrawing(n); addOpen(n); try { SC_hideHome && SC_hideHome(); } catch (_) {} toast('OPENED: ' + n + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')', 3000); });
        document.getElementById('scOdNo').onclick = () => d.remove();
        document.getElementById('scOdDev').onclick = () => { d.remove(); if (window.SC_openFile) window.SC_openFile(); };
    };
    // ---------- DRAWINGS (switch / close) ----------
    window.SC_drawingsList = function () {
        hook();
        const a = prune(), s = D().store();
        const rows = a.map(n => '<div style="display:flex;gap:6px;margin-top:6px;"><button class="scDwSw" data-n="' + esc(n) + '" style="flex:1;text-align:left;min-height:48px;border-radius:10px;border:1px solid ' + (n === s.current ? '#238636' : '#30363d') + ';background:#21262d;color:#e6edf3;font-size:14px;padding:4px 10px;">' + (n === s.current ? '\u25CF ' : '') + esc(n) + '<br><span style="font-size:11px;color:#8b949e;">' + (n === s.current && entities.length ? entities.length : ((s.list[n] || {}).big ? (s.list[n].items || 0) : ((s.list[n] || {}).entities || []).length)) + ' items / عنصر</span></button><button class="scDwCl" data-n="' + esc(n) + '" style="width:48px;border-radius:10px;border:1px solid #b62324;background:#21262d;color:#f85149;font-size:18px;">\u2715</button></div>').join('');
        const d = overlay('scDwList', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('DRAWINGS (' + a.length + ')', 'الرسومات (' + a.length + ')') + '</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">' + BI('Tap to switch. \u2715 saves and closes that drawing.', 'اضغط للتبديل. \u2715 يحفظ ويغلق الرسم.') + '</div>' + (rows || '<div style="color:#8b949e;margin-top:8px;">None open.</div>') + BTN('scDwNew', BI('New', 'جديد'), '#238636') + BTN('scDwOpen', BI('Open', 'فتح'), '#1f6feb') + BTN('scDwX', BI('Close list', 'إغلاق'), '#21262d'));
        d.querySelectorAll('.scDwSw').forEach(b => b.onclick = () => { const n = b.getAttribute('data-n'); d.remove(); if (n === cur()) return; D().openDrawing(n); toast('SWITCHED to ' + n + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')', 3000); });
        d.querySelectorAll('.scDwCl').forEach(b => b.onclick = () => {
            const n = b.getAttribute('data-n'), isCur = n === cur();
            
            putOpen(openList().filter(x => x !== n));
            const rest = openList().filter(x => D().store().list[x]);
            d.remove();
            if (isCur) { if (rest.length) { D().openDrawing(rest[rest.length - 1]); toast('CLOSED ' + n + ' (saved). Now: ' + rest[rest.length - 1], 3500); } else { const s2 = D().store(); s2.current = null; D().saveStore(s2); entities = []; idTags = []; selectedIndices.clear(); try { render(); } catch (_) {} try { SC_showHome && SC_showHome(); } catch (_) {} } }
            else toast('CLOSED ' + n + ' (it stays saved in Open > recent)', 3500);
            if (rest.length || !isCur) setTimeout(window.SC_drawingsList, 50);
        });
        document.getElementById('scDwNew').onclick = () => { d.remove(); window.SC_newDrawing(); };
        document.getElementById('scDwOpen').onclick = () => { d.remove(); window.SC_openDrawingDlg(); };
        document.getElementById('scDwX').onclick = () => d.remove();
    };
})();
