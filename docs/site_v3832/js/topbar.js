// ============================================================================
// SurveyCAD Pro - TOP ICON ROW + SAVE DIALOG + MORE MENU (js/topbar.js)
// ADDITIVE. A row of large labelled icons under the coordinates row:
// Save | Undo | Redo | Fit | Labels | More. Save opens ONE dialog:
// Save / Save as / Export / Cancel. Opt-out: SC_UserPrefs.topbar === false.
// ============================================================================
(function () {
    let bar;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    function enabled() { try { return JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}').topbar !== false; } catch (e) { return true; } }
    function say(t) { try { cmdPrompt.innerText = t; } catch (e) {} }
    function dlg(title, body, buttons) {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100000;
        d.innerHTML = '<div class="sc-hm-dbox"><div class="sc-hm-dt">' + title + '</div>' + body + '<div class="sc-hm-err"></div><div class="sc-hm-db tb-col"></div></div>';
        const bb = d.querySelector('.sc-hm-db');
        buttons.forEach(b => { const x = document.createElement('button'); x.className = 'sc-hm-btn' + (b.cls ? ' ' + b.cls : ''); x.textContent = b.t; x.onclick = () => { const i = d.querySelector('input'); const r = b.fn ? b.fn(i ? i.value : '', d) : true; if (r !== false) d.remove(); }; bb.appendChild(x); });
        document.body.appendChild(d); return d;
    }
    function curName() { try { return window.SC_dwg.store().current; } catch (e) { return null; } }
    function doSave(name, d) {
        const s = window.SC_dwg.store();
        const nm = (name || '').trim();
        if (!nm) { if (d) d.querySelector('.sc-hm-err').textContent = 'Name required / الاسم مطلوب'; return false; }
        window.SC_dwg.saveCurrent(nm); say('SAVED: ' + nm); return true;
    }
    function openSave() {
        if (!window.SC_dwg) { if (typeof saveProjectLocal === 'function') saveProjectLocal(); return; }
        const cur = curName();
        const d = dlg('Save / حفظ' + (cur ? ' — ' + esc(cur) : ''), '<input class="sc-hm-in" placeholder="Board name / اسم اللوحة" value="' + esc(cur || 'Site ' + new Date().toISOString().slice(0, 10)) + '">', [
            { t: 'Save / حفظ', cls: 'pri', fn: (v, dd) => doSave(cur || v, dd) },
            { t: 'Save as… / حفظ باسم (الاسم أعلاه)', fn: (v, dd) => {
                v = v.trim(); if (!v) { dd.querySelector('.sc-hm-err').textContent = 'Name required / الاسم مطلوب'; return false; }
                if (window.SC_dwg.store().list[v] && v !== cur) { dd.querySelector('.sc-hm-err').textContent = 'Name exists / الاسم موجود'; return false; }
                return doSave(v, dd); } },
            { t: 'Export… / تصدير', fn: () => { setTimeout(() => openDynamicModal('export'), 50); } },
            { t: 'Cancel / إلغاء' }]);
    }
    window.SC_saveToDevice = function () { openSave(); };
    function boardInfo() {
        const pts = entities.filter(e => e.type === 'point').length;
        dlg('Board info / معلومات اللوحة', '<div class="sc-note" style="line-height:1.9">Name / الاسم: <b>' + esc(curName() || '(unsaved)') + '</b><br>Points / نقاط: <b>' + pts + '</b><br>Items / عناصر: <b>' + entities.length + '</b><br>Zone / نطاق: <b>' + esc(String(activeCoordSys)) + '</b></div>', [{ t: 'Close / إغلاق' }]);
    }

    // ---------------- SETTINGS PAGE (grouped dark toggles) ----------------
    function prefs() { try { return JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}') || {}; } catch (e) { return {}; } }
    function setPref(k, v) { const p = prefs(); p[k] = v; try { localStorage.setItem('SC_UserPrefs', JSON.stringify(p)); } catch (e) {} }
    const SNAPS = [['enabled', 'Auto-Snap / الالتقاط التلقائي'], ['node', 'Node / نقطة'], ['end', 'Endpoint / نهاية'], ['mid', 'Midpoint / منتصف'], ['cen', 'Center / مركز'], ['int', 'Intersection / تقاطع'], ['quad', 'Quadrant / ربع'], ['per', 'Perpendicular / عمودي'], ['tan', 'Tangent / مماس'], ['near', 'Nearest / أقرب']];
    function snapSet(k, on) {
        if (k === 'enabled') snapConfig.enabled = on; else { snapConfig[k] = on; }
        if (typeof populateSnapMenu === 'function') populateSnapMenu();
        const st = document.getElementById('snapStatus'); if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
    }
    function openSettingsPage() {
        let pg = document.getElementById('scSetPage'); if (pg) pg.remove();
        pg = document.createElement('div'); pg.id = 'scSetPage';
        const row = (id, label, on) => '<div class="sc-sp-row"><span>' + label + '</span><button class="sc-sw' + (on ? ' on' : '') + '" data-sw="' + id + '" role="switch" aria-checked="' + !!on + '"><i></i></button></div>';
        const grp = (t, inner) => '<div class="sc-sp-grp"><div class="sc-sp-gt">' + t + '</div>' + inner + '</div>';
        const p = prefs();
        let h = '<div class="sc-sp-top"><button class="sc-hm-ic" id="spBack">◀</button><div class="sc-hm-title">Settings</div></div><div class="sc-sp-body">';
        h += grp('Display', row('topbar', 'Top icon row', p.topbar !== false) + row('dock', 'Bottom tabs', p.dock !== false));
        const D = window.SC_getDisplay ? window.SC_getDisplay() : { theme: 'dark', bright: 100, contrast: 100 };
        const HT = p.homeTheme === 'dark' ? 'dark' : 'light';
        const seg = (attr, cur, arr) => '<div class="sc-sp-seg">' + arr.map(x => '<button class="sc-sp-th" ' + attr + '="' + x[0] + '"' + '>' + x[1] + '</button>').join('') + '</div>';
        h += grp('Appearance', '<div class="sc-sp-row"><span>Main screen</span></div>' + '<div class="sc-sp-seg">' + [['light', 'Light'], ['dark', 'Dark']].map(x => '<button class="sc-sp-ht' + (HT === x[0] ? ' on' : '') + '" data-ht="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
            '<div class="sc-sp-row"><span>Drawing board</span></div><div class="sc-sp-seg">' + [['dark', 'Dark'], ['contrast', 'High Contrast']].map(x => '<button class="sc-sp-th' + (D.theme === x[0] ? ' on' : '') + '" data-th="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
            '<div class="sc-sp-row"><span>Brightness <b id="spBV">' + D.bright + '%</b></span></div><input type="range" class="sc-slider" id="spBr" min="50" max="150" step="5" value="' + D.bright + '">' +
            '<div class="sc-sp-row"><span>Contrast <b id="spCV">' + D.contrast + '%</b></span></div><input type="range" class="sc-slider" id="spCo" min="50" max="150" step="5" value="' + D.contrast + '">');
        if (!document.getElementById('scSpDdCss')) { const st = document.createElement('style'); st.id = 'scSpDdCss'; st.textContent = '.sc-sp-dseg{padding:10px 18px;margin:0 8px 8px 0;border:1px solid #30363d;border-radius:8px;background:#161b22;color:#e6edf3;font-size:14px}.sc-sp-dseg.on{background:#1f6feb;border-color:#58a6ff;color:#fff}'; document.head.appendChild(st); }
        { const P = p, sw = (key, cur, arr) => '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:4px 2px 8px">' + arr.map(c => '<button class="sc-sp-dd" data-dk="' + key + '" data-dv="' + c[0] + '" title="' + c[1] + '" style="width:44px;height:44px;border-radius:10px;border:2px solid ' + ((P[key] || '') === c[0] ? '#58a6ff' : '#30363d') + ';background:' + (c[0] || '#0d1117') + ';color:#8b949e;font-size:10px;padding:0">' + (c[0] ? '' : 'Default') + '</button>').join('') + '</div>';
          h += grp('Drawing display', '<div class="sc-sp-row"><span><svg width="18" height="18" viewBox="0 0 18 18" style="vertical-align:-4px;margin-right:8px" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="14" height="12" rx="1" fill="currentColor" fill-opacity=".35"/></svg>Background</span></div>' + sw('bg', P.bg, [['', 'Default'], ['#000000', 'Black'], ['#0d1b2a', 'Night blue'], ['#0f2a1d', 'Dark green'], ['#1c1c24', 'Dark gray'], ['#2a1a1a', 'Dark brown']]) +
            '<div class="sc-sp-row"><span><svg width="18" height="18" viewBox="0 0 18 18" style="vertical-align:-4px;margin-right:8px" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="14" height="14"/><path d="M9 2v14M2 9h14"/></svg>Grid (squares)</span></div><div class="sc-sp-seg">' + [['1', 'On'], ['0', 'Off']].map(x => '<button class="sc-sp-dd sc-sp-dseg' + ((P.gridOn !== false) === (x[0] === '1') ? ' on' : '') + '" data-dk="gridOn" data-dv="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
            '<div class="sc-sp-row"><span><svg width="18" height="18" viewBox="0 0 18 18" style="vertical-align:-4px;margin-right:8px" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="14" height="14"/><path d="M9 2v14M2 9h14"/><circle cx="13" cy="13" r="3" fill="#58a6ff" stroke="none"/></svg>Grid color</span></div>' + sw('gridColor', P.gridColor, [['', 'Default'], ['#30363d', 'Gray'], ['#264a7a', 'Blue'], ['#3d5a3d', 'Green'], ['#5a4a2a', 'Brown']]) +
            '<div class="sc-sp-row"><span><svg width="18" height="18" viewBox="0 0 18 18" style="vertical-align:-4px;margin-right:8px" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4h14" stroke-width="1"/><path d="M2 9h14" stroke-width="2"/><path d="M2 14h14" stroke-width="3.5"/></svg>Line weight</span></div><div class="sc-sp-seg">' + [['1', 'Normal'], ['1.5', 'Medium'], ['2', 'Thick']].map(x => '<button class="sc-sp-dd sc-sp-dseg' + ((+(P.lineScale || 1)) === +x[0] ? ' on' : '') + '" data-dk="lineScale" data-dv="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>'); }
        h += grp('App', '<button class="sc-hm-btn" id="spHelp" style="width:100%">Help</button><button class="sc-hm-btn" id="spUpd" style="width:100%;margin-top:6px">Check for update (' + esc(String(window.SC_VERSION || '')) + ')</button><div id="spUpdMsg" style="font-size:13px;margin-top:8px;color:#8b949e"></div>');
        h += '</div>';
        pg.innerHTML = h; document.body.appendChild(pg);
        pg.querySelector('#spBack').onclick = () => pg.remove();
        pg.querySelectorAll('.sc-sw').forEach(b => b.onclick = () => {
            const id = b.dataset.sw, on = !b.classList.contains('on');
            if (id === 'labels') { showLabels = on; setPref('showLabels', on); render(); }
            else if (id === 'topbar' || id === 'dock' || id === 'home') { setPref(id, on); if (id === 'topbar') sync(); if (id === 'dock' && window.SC_dockSync) window.SC_dockSync(); }
            else if (id.startsWith('snap:')) snapSet(id.slice(5), on);
            b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
        });
        pg.querySelectorAll('.sc-sp-sg').forEach(b => b.onclick = () => {
            PRECISION = parseInt(b.dataset.pr, 10); setPref('precision', PRECISION);
            const bt = document.getElementById('btnPrec'); if (bt) bt.innerText = (0).toFixed(PRECISION) + 'm';
            pg.querySelectorAll('.sc-sp-sg').forEach(x => x.classList.toggle('on', x === b)); render();
        });
        pg.querySelectorAll('.sc-sp-th').forEach(b => b.onclick = () => { if (window.SC_setDisplay) SC_setDisplay('theme', b.dataset.th); pg.querySelectorAll('.sc-sp-th').forEach(x => x.classList.toggle('on', x === b)); });
        pg.querySelector('#spBr').oninput = e => { pg.querySelector('#spBV').textContent = e.target.value + '%'; if (window.SC_setDisplay) SC_setDisplay('bright', +e.target.value); };
        pg.querySelector('#spCo').oninput = e => { pg.querySelector('#spCV').textContent = e.target.value + '%'; if (window.SC_setDisplay) SC_setDisplay('contrast', +e.target.value); };
        pg.querySelectorAll('.sc-sp-dd').forEach(b => b.onclick = () => {
            const key = b.dataset.dk; let v = b.dataset.dv;
            if (key === 'gridOn') v = (v === '1'); else if (key === 'lineScale') v = +v;
            if (window.SC_setDisplay) SC_setDisplay(key, v); else setPref(key, v);
            pg.querySelectorAll('.sc-sp-dd[data-dk="' + key + '"]').forEach(x => { x.classList.toggle('on', x === b); if (x.style.width) x.style.borderColor = x === b ? '#58a6ff' : '#30363d'; });
            try { render(); } catch (_) { }
        });
        pg.querySelector('#spHelp').onclick = () => { openDynamicModal('help'); };
        pg.querySelector('#spUpd').onclick = async () => {
            const m = pg.querySelector('#spUpdMsg'); m.textContent = 'Checking...';
            try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (_) {}
            try { if (window.SC_checkFresh) await window.SC_checkFresh(); } catch (_) {}
            await new Promise(r => setTimeout(r, 2500));
            // v286 (Main 04:06): never claim "latest version" unless the live version file was actually read and matched.
            const st = window.SC_updCheck || '';
            m.textContent = document.getElementById('scNewVerBar') ? 'A new version is ready. Tap UPDATE at the top.'
                : (st === 'ok' ? 'You have the latest version (' + (window.SC_VERSION || '') + ').'
                    : (st === 'busy' ? 'Checking...' : 'Could not check for updates - check your connection / تعذر فحص التحديث، تأكد من الاتصال'));
        };
        pg.querySelectorAll('.sc-sp-ht').forEach(b => b.onclick = () => { setPref('homeTheme', b.dataset.ht); if (window.SC_applyHomeLook) SC_applyHomeLook(); pg.querySelectorAll('.sc-sp-ht').forEach(x => x.classList.toggle('on', x === b)); });
        
    }
    window.SC_openSettingsPage = openSettingsPage;
    // v61: home look (Light/Dark) and brightness/contrast for the main screen and Settings page
    window.SC_applyHomeLook = function () {
        const p = prefs(), b = (typeof p.bright === 'number' ? p.bright : 100) / 100, c = (typeof p.contrast === 'number' ? p.contrast : 100) / 100;
        const flt = (b === 1 && c === 1) ? '' : 'brightness(' + b + ') contrast(' + c + ')';
        const h = document.getElementById('scHome'); if (h) { h.classList.toggle('hm-dark', p.homeTheme === 'dark'); h.style.filter = flt; }
        const s = document.getElementById('scSetPage'); if (s) s.style.filter = flt;
    };
    window.addEventListener('load', () => { setTimeout(window.SC_applyHomeLook, 300); });
    const BTN = [
        ['tbSelect', '⬚', 'Select', 'تحديد', () => { window.SC_goSelect(); }],
        ['tbPan', '🖐️', 'Pan', 'تحريك', () => { if (window.SC_isResting && window.SC_isResting()) { if (window.SC_panOn) { window.SC_goSelect(); } else { window.SC_panOn = true; say('PAN: drag to move the view. Tap an item to select it.'); } } else { window.SC_panOn = !window.SC_panOn; say(window.SC_panOn ? 'PAN ON: one finger moves the view, the command stays armed' : 'PAN OFF'); } }],
        ['tbUndo', '↩️', 'Undo', 'تراجع', () => undo()],
        ['tbRedo', '↪️', 'Redo', 'إعادة', () => redo()],
        ['tbFit', '⤢', 'Zoom All', 'عرض الكل', () => zoomExtents()],
        ['tbRedraw', '🔄', 'Redraw', 'إعادة رسم', () => { render(); say('REDRAWN'); }]
    ];
    function sync() {
        const on = enabled(), rib = document.querySelector('.top-ribbon');
        if (!rib) return;
        if (on && !bar) {
            bar = document.createElement('div'); bar.id = 'scTopbar';
            bar.innerHTML = BTN.map(b => '<button class="sc-tb" id="' + b[0] + '"><span class="sc-tb-ic">' + (window.SC_ic ? SC_ic(b[1], b[2]) : b[1]) + '</span><span class="sc-tb-lb">' + b[2] + ' ' + b[3] + '</span></button>').join('');
            rib.appendChild(bar);
            BTN.forEach(b => { document.getElementById(b[0]).onclick = b[4]; });
        }
        const spb0 = document.getElementById('scSaveProj'); if (spb0) spb0.remove();
        if (bar) bar.style.display = on ? 'flex' : 'none';
        document.body.classList.toggle('sc-topbar', on);
        document.documentElement.style.setProperty('--sc-top', (rib.offsetHeight + (document.body.classList.contains('sc-dock') ? 48 : 0) + (window.SC_dy || 0)) + 'px');
    }
    window.SC_openSave = openSave; window.SC_boardInfo = boardInfo;
    window.addEventListener('load', () => { sync(); setTimeout(sync, 1800); setTimeout(sync, 3500); });
    window.addEventListener('resize', sync);
})();
