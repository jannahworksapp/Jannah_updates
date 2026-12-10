// ============================================================================
// SurveyCAD Pro - BOTTOM DOCK + COMMAND STRIP (js/dock.js)
// ADDITIVE. Bottom tab bar (Draw | Edit | Measure | COGO | Field | Layers | GPS)
// opens a horizontal labelled command strip above it. Every command calls the
// original handler through SC_launch (menus auto-close after a command).
// Opt-out: SC_UserPrefs.dock === false (or Settings > Display > Interface classic).
// ============================================================================
(function () {
    const TABS = [
        { id: 'Draw', ic: '✏️', en: 'Draw', ar: '' },
        { id: 'Edit', ic: '📝', en: 'Edit', ar: '' },
        { id: 'Measure', ic: '📏', en: 'Measure', ar: '' },
        { id: 'Points', ic: '📍', en: 'Points', ar: '' },
        { id: 'Snap', ic: '🧲', en: 'Snap', ar: '' },
        { id: 'COGO', ic: '🧭', en: 'COGO', ar: '' },
        { id: 'GPS & Location', ic: '🛰️', en: 'GPS', ar: '' },
        { id: 'Field Modules', ic: '📊', en: 'Field', ar: '' },
        { id: 'Save', ic: '💾', en: 'Data', ar: '' },
        { id: 'Files', ic: '📁', en: 'Files', ar: '' },
        { id: 'Layers', ic: '🗂️', en: 'Layers', ar: '' },
        { id: 'Area & Volume', ic: '⬠', en: 'Area', ar: '' }
    ];
    let dock, strip, cur = -1, stack = [];
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function enabled() {
        try { if (JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}').dock === false) return false; } catch (e) {}
        return !!(window.SC_tree && window.SC_launch);
    }
    function ordEdit(l) { const o = ['Move', 'Copy', 'Rotate', 'Mirror', 'Scale', 'Modify', 'Delete', 'Join', 'Trim', 'Extend']; return l.slice().sort((a, b) => o.findIndex(k => a.title.indexOf(k) === 0) - o.findIndex(k => b.title.indexOf(k) === 0)); }
    function findNodes(id) {
        const t = window.SC_tree();
        const DUPE = /^(Pan \/ Move View|Undo|Redo|Toggle Labels)/;
        if (id === 'Edit') {
            const top = t.find(n => n.title === 'Edit'); if (top) return ordEdit(top.children.filter(n => !DUPE.test(n.title)));
            const d = t.find(n => n.title === 'Draw'); const e = d && d.children.find(n => n.kind === 'folder' && n.title === 'Edit'); return e ? ordEdit(e.children.filter(n => !DUPE.test(n.title))) : [];
        }
        if (id === 'Draw') { const d = t.find(n => n.title === 'Draw'); return d ? d.children.filter(n => !(n.kind === 'folder' && (n.title === 'Edit' || n.title === 'Snap'))) : []; }
        if (id === 'Snap') return snapNodes();
        if (id === 'Layers') return [
            { kind: 'cmd', icon: 'ℹ️', title: 'Board Info', run: () => { if (window.SC_boardInfo) window.SC_boardInfo(); } },
            { kind: 'cmd', icon: '🗂️', title: 'Layers & Selection', run: () => openDynamicModal('layers') },
            { kind: 'tog', icon: '🏷️', title: 'Labels', get: () => !!showLabels, run: () => { showLabels = !showLabels; try { const q = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}'); q.showLabels = showLabels; localStorage.setItem('SC_UserPrefs', JSON.stringify(q)); } catch (e) {} window.render(); } },
            { kind: 'cmd', icon: '🔤', title: 'Label Fields', run: () => { if (window.SC_openLabelFields) window.SC_openLabelFields(); } }];
        if (id === 'Save' || id === 'Files') return [
            { kind: 'cmd', icon: '🆕', title: 'New', run: () => { if (window.SC_newDrawing) window.SC_newDrawing(); } },
            { kind: 'cmd', icon: '📂', title: 'Open', run: () => { if (window.SC_openDrawingDlg) window.SC_openDrawingDlg(); } },
            { kind: 'cmd', icon: '🗂️', title: 'Drawings', run: () => { if (window.SC_drawingsList) window.SC_drawingsList(); } },
            { kind: 'cmd', icon: '💾', title: 'Save', run: () => { if (window.SC_qsave) window.SC_qsave(); } },
            { kind: 'cmd', icon: '📄', title: 'Save As', run: () => { if (window.SC_saveAs) window.SC_saveAs(); } },
            { kind: 'cmd', icon: '✏️', title: 'Rename Project', run: () => { if (window.SC_renameProject) window.SC_renameProject(); } },
            { kind: 'cmd', icon: '🖨️', title: 'Export Board PDF', run: () => { window.SC_saPreset = { scope: 'all', fmt: 'pdf' }; openDynamicModal('export'); } }];
        if (id === 'Points') return [
            { kind: 'cmd', icon: '📥', title: 'Import Points', run: () => { openDynamicModal('import'); setTimeout(() => { const f = document.getElementById('impFileInput'); if (f) f.click(); }, 150); } },
            { kind: 'cmd', icon: '📤', title: 'Export Points', run: () => openDynamicModal('export') },
            { kind: 'cmd', icon: '📋', title: 'Point Table', run: () => openDynamicModal('data') },
            { kind: 'cmd', icon: '📋', title: 'Paste', run: () => { openDynamicModal('import'); setTimeout(() => { const f = document.getElementById('impPasteBox'); if (f) f.focus(); }, 150); } },
            { kind: 'cmd', icon: '🔍', title: 'Check Duplicates', run: () => checkDuplicates() },
            { kind: 'cmd', icon: '●', title: 'Point Size (PDSIZE)', run: () => window.SC_pointSizeDialog && window.SC_pointSizeDialog() },
            { kind: 'cmd', icon: '💾', title: 'Save Points', run: () => { window.SC_saPreset = { scope: (typeof selectedIndices !== 'undefined' && selectedIndices.size) ? 'sel' : 'pts', fmt: 'csv' }; openDynamicModal('export'); } }];
        const n = t.find(x => x.title === id);
        return n ? n.children : [];
    }
    function snapNodes() {
        const defs = [['enabled', 'Auto-Snap / الالتقاط'], ['node', 'Node / نقطة'], ['end', 'Endpoint / نهاية'], ['mid', 'Midpoint / منتصف'], ['cen', 'Center / مركز'], ['int', 'Intersection / تقاطع'], ['quad', 'Quadrant / ربع'], ['per', 'Perpendicular / عمودي'], ['tan', 'Tangent / مماس'], ['near', 'Nearest / أقرب']];
        const sv=b=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+b+'</svg>';
        const SNAP_SVG = {
            enabled: '🧲',
            node: sv('<circle cx="12" cy="12" r="5"/><path d="M9 9l6 6M15 9l-6 6"/>'),
            end: sv('<path d="M2 20L16 6" opacity=".6"/><rect x="15" y="3" width="7" height="7" stroke="#ffd33d"/>'),
            mid: sv('<path d="M2 20L22 4" opacity=".6"/><path d="M12 6.5l5 8.5H7z" stroke="#ffd33d"/>'),
            cen: sv('<circle cx="12" cy="12" r="9" opacity=".6"/><circle cx="12" cy="12" r="3" stroke="#ffd33d"/>'),
            int: sv('<path d="M3 5l18 14M3 19L21 5" opacity=".6"/><path d="M9 9l6 6M15 9l-6 6" stroke="#ffd33d"/>'),
            quad: sv('<circle cx="12" cy="13" r="9" opacity=".6"/><path d="M12 1.5l3.5 3.5-3.5 3.5L8.5 5z" stroke="#ffd33d"/>'),
            per: sv('<path d="M2 20h20" opacity=".6"/><path d="M8 3v17" opacity=".6"/><path d="M8 15h5v5" stroke="#ffd33d"/>'),
            tan: sv('<circle cx="12" cy="9" r="7" opacity=".6"/><path d="M2 16h20" opacity=".6"/><circle cx="12" cy="16" r="2" stroke="#ffd33d"/>'),
            near: sv('<path d="M2 12h20" opacity=".6"/><path d="M8 5h8L8 19h8z" stroke="#ffd33d"/>')
        };
        const orthoNode = { kind: 'tog', icon: sv('<path d="M5 4v16h15"/><path d="M5 14h6v6" stroke="#ffd33d"/>'), title: 'Ortho (F8) / عمودي', get: () => !!window.SC_ortho, run: () => { if (window.SC_orthoToggle) window.SC_orthoToggle(); } };
        const lwtNode = { kind: 'tog', icon: sv('<path d="M4 7h16" stroke-width="1"/><path d="M4 12h16" stroke-width="2.5"/><path d="M4 18h16" stroke-width="4.5"/>'), title: 'LWT line weights / سمك الخطوط', get: () => !!window.SC_lwt, run: () => { window.SC_lwt = !window.SC_lwt; try { localStorage.sc_lwt = window.SC_lwt ? '1' : '0'; } catch (_) { } try { const p = document.getElementById('cmdPrompt'); if (p) p.innerText = ((function(){ try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { return false; } })() ? ('سماكة الخطوط: ' + (window.SC_lwt ? 'مفعّل' : 'مقفول')) : ('LWT: ' + (window.SC_lwt ? 'ON' : 'OFF'))); } catch (_) { } try { (window.SC_renderNow || render)(); } catch (_) { } } };
        return [orthoNode, lwtNode].concat(defs.map(d => ({ kind: 'tog', icon: SNAP_SVG[d[0]] || '🧲', title: d[1], get: () => d[0] === 'near' ? snapConfig.near === true : snapConfig[d[0]] !== false, run: () => {
            if (d[0] === 'enabled') snapConfig.enabled = snapConfig.enabled === false; else { snapConfig.enabled = true; snapConfig[d[0]] = d[0] === 'near' ? snapConfig.near !== true : snapConfig[d[0]] === false; }
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
            const st = document.getElementById('snapStatus'); if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        } })));
    }
    window.SC_zonePick = function () {
        const dl = document.createElement('div'); dl.className = 'sc-hm-dlg'; dl.style.zIndex = 100001;
        dl.innerHTML = '<div class="sc-hm-box"><div style="font-weight:bold;margin-bottom:8px">Zone / النطاق</div><select id="zpSel" style="width:100%;min-width:0;min-height:40px;box-sizing:border-box;padding:8px;font-size:8px;background:#0d1117;color:#58a6ff;border:1px solid #30363d">' + window.SC_zoneOptsHtml(activeCoordSys) + '</select><div style="margin-top:10px;display:flex;gap:8px"><button class="sc-hm-btn" id="zpOk" style="flex:1">OK</button><button class="sc-hm-btn" id="zpNo" style="flex:1">Cancel</button></div></div>';
        document.body.appendChild(dl);
        dl.querySelector('#zpNo').onclick = () => dl.remove();
        dl.querySelector('#zpOk').onclick = () => { activeCoordSys = dl.querySelector('#zpSel').value;if(window.SC_gpsReproject)SC_gpsReproject(); dl.remove(); say('ZONE: ' + activeCoordSys); try { window.render(); } catch (e) {} };
    };
    function readings() { try { return Math.max(1, parseInt(localStorage.getItem('SC_gpsReadings') || '1', 10) || 1); } catch (e) { return 1; } }
    function render2() { if (cur >= 0) render(); }
    window.SC_dockRefresh = render2;
    function gpsNodes() {
        const o = () => (window.SC_gpsGetOpts ? window.SC_gpsGetOpts() : { minAcc: 0, autoSec: 0 });
        const on = () => typeof gpsWatchId !== 'undefined' && gpsWatchId !== null;
        const cyc = (arr, cur) => arr[(arr.indexOf(cur) + 1) % arr.length];
        return [
            { kind: 'cmd', icon: '🗺️', title: 'Zone: UTM ' + String(activeCoordSys).replace('UTM', ''), keep: true, run: () => window.SC_zonePick() },
            { kind: 'tog', icon: '🛰️', title: 'GPS On-Off / تشغيل GPS', get: on, run: () => { toggleOfflineGPS(); say('GPS: ' + (on() ? 'starting, wait for fix' : 'stopping')); } },
            { kind: 'cmd', icon: '📍', title: 'Save GPS Point / حفظ نقطة GPS', run: () => {
                if (typeof liveGpsPos === 'undefined' || !liveGpsPos) { say('GPS: start GPS and wait for a fix first / شغّل GPS وانتظر الإشارة'); return; }
                const N = readings();
                const bad = p => o().minAcc && (p.rawAcc || p.acc) > o().minAcc; // v284 (Main): the sensor's accuracy, not the averaged one
                if (N <= 1) {
                    if (bad(liveGpsPos)) { say('GPS: accuracy ±' + (liveGpsPos.rawAcc || liveGpsPos.acc).toFixed(1) + 'm is worse than filter ±' + o().minAcc + 'm'); return; }
                    recordGpsPoint(); const _m = 'SAVED ' + entities[entities.length-1].id + '  E ' + liveGpsPos.e.toFixed(2) + '  N ' + liveGpsPos.n.toFixed(2) + '  Z ' + (liveGpsPos.z||0).toFixed(3); say(_m); setTimeout(() => { cmdPrompt.innerText = _m; }, 80); return;
                }
                if (window.SC_gpsAvgBusy) return; window.SC_gpsAvgBusy = true;
                const got = []; const sampleZone=activeCoordSys;let last = null, t0 = Date.now();
                const tm = setInterval(() => {
                    if(activeCoordSys!==sampleZone){clearInterval(tm);window.SC_gpsAvgBusy=false;say('GPS averaging stopped: zone changed. Nothing recorded. / توقف المتوسط: تغير النطاق. لم تسجل نقطة.');return;}
                    const p = liveGpsPos;
                    if (p && p !== last && !bad(p)) { got.push({ e: p.e, n: p.n, z: p.z || 0, acc: p.acc }); }
                    last = p;
                    say('GPS: reading ' + got.length + ' / ' + N + (p ? ' (±' + p.acc.toFixed(1) + 'm)' : ''));
                    if (got.length >= N || Date.now() - t0 > 20000 + N * 3000) {
                        clearInterval(tm); window.SC_gpsAvgBusy = false;
                        if (!got.length) { say('GPS: no usable readings / لا توجد قراءات صالحة'); return; }
                        const m = k => got.reduce((a, g) => a + g[k], 0) / got.length;
                        saveHistory();
                        const id = 'GPS' + (entities.filter(x => x.type === 'point').length + 1);
                        entities.push({ type: 'point', id: id, e: m('e'), n: m('n'), z: m('z'), code: 'GPS x' + got.length, gpsAcc: m('acc'), gpsSys: activeCoordSys, layer: 'POINTS' });
                        window.render(); say('RECORDED ' + id + ' from ' + got.length + ' readings');
                    }
                }, 1000);
            } },
            { kind: 'cmd', icon: '🔢', title: 'Readings: ' + readings(), keep: true, run: () => { window.SC_askNum('Readings before recording (1-100) / عدد القراءات قبل التسجيل (1-100)', String(readings()), { min: 1, max: 100 }).then(v => { if (v != null) { try { localStorage.setItem('SC_gpsReadings', String(Math.max(1, Math.min(100, Math.round(+v) || 1)))); } catch (e) {} render2(); } }); } },
            { kind: 'cmd', icon: '🎯', title: 'Go to my location / موقعي', run: () => { if (typeof locateMe === 'function') locateMe(); } },
            { kind: 'cmd', icon: '🩺', title: 'GPS Test / اختبار GPS', run: () => { if (window.SC_openGpsTest) window.SC_openGpsTest(); } },
            { kind: 'cmd', icon: '🎚️', title: 'Min accuracy: ' + (o().minAcc ? '±' + o().minAcc + 'm' : 'OFF'), keep: true, run: () => { window.SC_gpsSetMinAcc(cyc([0, 2, 5, 10, 20], o().minAcc)); } },
            { kind: 'cmd', icon: '⏱️', title: 'Auto-record: ' + (o().autoSec ? o().autoSec + 's' : 'OFF'), keep: true, run: () => { window.SC_gpsSetAuto(cyc([0, 5, 10, 30, 60], o().autoSec)); } }
        ];
    }
    function expand(nodes) {
        const out = [];
        nodes.forEach(n => { if (n.kind === 'snap') out.push.apply(out, snapNodes()); else if (n.kind === 'gps') out.push.apply(out, gpsNodes()); else out.push(n); });
        return out;
    }
    window.SC_recordGpsPoint = function () { const n = gpsNodes().find(x => /^Save GPS Point/.test(x.title)); if (n) n.run(); };
    function say(t) { try { cmdPrompt.innerText = t; } catch (e) {} }
    function short(t) { return t.replace(/\s+/g, ' ').trim(); }
    function build() {
        if (dock) return;
        dock = document.createElement('div'); dock.id = 'scDock';
        dock.innerHTML = TABS.map((t, i) => t.id === 'Files' ? '' : '<button class="sc-dk" data-i="' + i + '"><span class="sc-dk-ic">' + SC_ic(t.ic, t.en) + '</span><span class="sc-dk-lb">' + t.en + '</span><span class="sc-dk-ar">' + t.ar + '</span></button>').join('');
        document.body.appendChild(dock);
        strip = document.createElement('div'); strip.id = 'scStrip'; strip.style.display = 'none';
        document.body.appendChild(strip);
        dock.querySelectorAll('.sc-dk').forEach(b => b.onclick = () => {
            const i = +b.dataset.i;
            if (cur === i) { close(); return; }
            cur = i; stack = []; render();
        });
    }
    // v266 (Main 08:00): one tab was left Arabic only ("المساحة") because the language pack replaced its English
    // label instead of adding a line under it. Every tab keeps its English label and gets the Arabic line as
    // data-ar, exactly like the other tabs; the pack is told to leave these labels alone.
    function fixLabels() {
        if (!dock) return;
        dock.querySelectorAll('.sc-dk').forEach(b => {
            const i = b.dataset.i, t = (i != null && TABS[+i]) ? TABS[+i] : { en: 'Home' };
            const lb = b.querySelector('.sc-dk-lb'); if (!lb || !t) return;
            lb.setAttribute('data-no-i18n', '1');
            if ((lb.textContent || '').trim() !== t.en) lb.textContent = t.en;
            const a = (window.SC_arLabel && window.SC_arLabel(t.en)) || '';
            if (a) lb.setAttribute('data-ar', a); else lb.removeAttribute('data-ar');
        });
    }
    window.SC_dockFixLabels = fixLabels;
    // v274: every popup list keeps rows at 44 tall; the list is capped to the room above the board tabs and scrolls, with the Close row pinned at the bottom
    function fitV(el, wantTop) {
        try {
            const H = innerHeight, tb = document.getElementById('scDwgTabs'), tr = tb ? tb.getBoundingClientRect() : null;
            const floor = (tr && tr.height > 0 ? tr.top : H) - 4;
            el.style.setProperty('max-height', 'none', 'important');
            const nat = el.scrollHeight + 2; let top = Math.max(4, wantTop);
            if (top + nat > floor) { if (nat <= floor - 52) top = Math.max(52, floor - nat); }
            const mh = Math.max(132, Math.floor(floor - top));
            el.style.setProperty('top', Math.round(top) + 'px', 'important'); el.style.setProperty('max-height', mh + 'px', 'important');
            el.style.setProperty('overflow-y', 'auto', 'important'); el.style.setProperty('-webkit-overflow-scrolling', 'touch'); el.style.setProperty('overscroll-behavior', 'contain'); el.style.setProperty('touch-action', 'pan-y');
        } catch (_) { }
    }
    function cascEls() { return Array.prototype.slice.call(document.querySelectorAll('.sc-cas')); }
    function close() { cur = -1; stack = []; if (strip) strip.style.display = 'none'; cascEls().forEach(e => e.remove()); if (dock) dock.querySelectorAll('.sc-dk').forEach(b => b.classList.remove('on')); }
    /* v3343 (Main 06:50): Escape closes an open command list, exactly as the list's own bottom-bar button does -
       the list is hidden, its button loses the highlight, and the next tap on the board reaches the board from
       idle. Nothing about the list's text, size, position or colour changes. */
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' && e.key !== 'Esc') return;
        try { if (strip && getComputedStyle(strip).display !== 'none') { close(); return; } } catch (_) { }
        /* v3346 (Main 07:10): Escape also cancels the command that is running, by pressing the bar's own cancel
           control - the same path the bar's cancel already takes, so the wording and the idle line are its own.
           An open dialog is left alone: Escape does not close dialogs. */
        try {
            var um = document.getElementById('universalModal');
            if (um && getComputedStyle(um).display !== 'none' && um.getBoundingClientRect().height > 2) return;
            if (document.querySelector('.sc-hm-dlg')) return;
            var c = document.querySelector('.sc-opt-cancel');
            if (c) { var q = c.getBoundingClientRect(); if (q.width > 4 && q.height > 4) { c.click(); return; } }
        } catch (_) { }
    }, false);
    // v266 (Main 08:24): every dock menu row shows English + Arabic, like the tabs. A title already written as
    // "English / عربي" is split so the Arabic is the under-line, never on the same line.
    function arOf(title) {
        const t = String(title == null ? '' : title);
        const m = /^(.+?)\s*\/\s*([\u0600-\u06FF][\s\S]*)$/.exec(t);
        if (m) return { en: m[1].trim(), ar: m[2].trim() };
        const a = (window.SC_arLabel ? SC_arLabel(t) : '') || (window.SC_arCmd ? SC_arCmd(t) : '') || (window.SC_arExtra && window.SC_arExtra[t]) || '';
        return { en: t, ar: a };
    }
    window.SC_arOf = arOf;
    function rowHtml(n, i) {
        const _A = arOf(n.title), _AR = _A.ar ? ' data-ar="' + esc(_A.ar) + '" data-no-i18n="1"' : '';
        if (n.kind === 'folder') return '<button class="sc-st sc-st-fold' + (stack.indexOf(i) >= 0 ? '' : '') + '" data-i="' + i + '"><span class="sc-st-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-st-lb"' + _AR + '>' + esc(short(_A.en)) + '</span><span class="sc-st-arr">\u203A</span></button>';
        if (n.kind === 'cmd') return '<button class="sc-st" data-i="' + i + '"><span class="sc-st-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-st-lb"' + _AR + '>' + esc(short(_A.en)) + '</span></button>';
        if (n.kind === 'tog') return '<button class="sc-st sc-st-tog' + (n.get() ? ' on' : '') + '" data-i="' + i + '"><span class="sc-st-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-st-lb"' + _AR + '>' + esc(_A.en) + '</span><span class="sc-st-state ' + (n.get() ? 'y' : 'n') + '" role="img" aria-label="' + (n.get() ? 'ON' : 'OFF') + '">' + (n.get() ? '\u2714' : '\u2716') + '</span></button>';
        return '';
    }
    function wire(el, nodes, level) {
        el.querySelectorAll('.sc-st[data-i]').forEach(b => b.onclick = () => {
            const i = +b.dataset.i, n = nodes[i];
            if (n.kind === 'folder') { if (stack[level] === i) stack = stack.slice(0, level); else stack = stack.slice(0, level).concat([i]); render(); }
            else if (n.kind === 'tog' || n.keep) { n.run(); render(); }
            else { close(); window.SC_launch(n.title, n.run, 'once'); }
        });
    }
    function render() {
        if (cur < 0 || !TABS[cur]) return;
        const levels = [expand(findNodes(TABS[cur].id))];
        for (let k = 0; k < stack.length; k++) { const nd = levels[k][stack[k]]; if (!nd || !nd.children) { stack = stack.slice(0, k); break; } levels.push(expand(nd.children)); }
        dock.querySelectorAll('.sc-dk').forEach(b => b.classList.toggle('on', +b.dataset.i === cur));
        let h = '';
        levels[0].forEach((n, i) => { h += rowHtml(n, i); });
        h += '<button class="sc-st sc-st-x"><span class="sc-st-ic">✕</span><span class="sc-st-lb">Close / إغلاق</span></button>';
        strip.innerHTML = h; strip.style.display = 'flex'; strip.scrollLeft = 0;
        if (TABS[cur] && TABS[cur].id === 'GPS & Location') { // ordered note (Mando Nov 30 19:07), small, above the GPS commands
            const nt = document.createElement('div'); const arLang = (window.SC_lang ? SC_lang() : 'en') === 'ar'; if (arLang) { nt.setAttribute('data-no-i18n', '1'); nt.dir = 'rtl'; }
            nt.style.cssText = 'flex:none;font:10px system-ui,sans-serif;color:#8b949e;text-align:center;padding:2px 6px 4px;line-height:1.35;white-space:normal';
            nt.textContent = arLang ? 'نوصي بغلق GPS في حالة عدم الاستخدام وذلك لعدم الضغط علي طاقة الجهاز وبطئ العمل' : 'We recommend turning GPS off when not in use, to save battery and avoid slowing the app.';
            strip.insertBefore(nt, strip.firstChild);
        }
        strip.classList.toggle('sc-st-tall', !!strip.querySelector('.sc-st-host'));
        strip.classList.toggle('sc-vs', !!TABS[cur] && !strip.querySelector('.sc-st-host')); // every toolbar popup is a vertical list of compact rows
        strip.querySelector('.sc-st-x').onclick = close;
        wire(strip, levels[0], 0);
        // each menu opens directly under its own top tab (aligned to it); rail tabs open beside their own button
        try {
            const bt = dock.querySelector('.sc-dk[data-i="' + cur + '"]'), W = document.documentElement.clientWidth || innerWidth, H = innerHeight, S = (k, v) => strip.style.setProperty(k, v, 'important');
            if (bt) {
                const br = bt.getBoundingClientRect(); S('right', 'auto'); S('bottom', 'auto');
                const sw = strip.getBoundingClientRect().width, sh = strip.getBoundingClientRect().height;
                if (br.top < 130 && br.width > 0) { S('top', Math.round(br.bottom + 3) + 'px'); S('left', Math.round(Math.max(3, Math.min(br.left, W - sw - 3))) + 'px'); }
                else { S('left', Math.round(Math.max(3, br.left - sw - 4)) + 'px'); S('top', Math.round(Math.max(60, Math.min(br.top, H - 60 - sh))) + 'px'); }
                // v263c: the menu always ends above the board tab strip, whatever the width or language
                const _tb = document.getElementById('scDwgTabs'); if (_tb) { const _tr = _tb.getBoundingClientRect(), _sr = strip.getBoundingClientRect(); if (_tr.height > 0 && _sr.height > 0 && _sr.bottom > _tr.top - 2) S('top', Math.round(Math.max(4, _tr.top - 2 - _sr.height)) + 'px'); }
            }
        } catch (_) { }
        try { const bt2 = dock.querySelector('.sc-dk[data-i="' + cur + '"]'), br2 = bt2 ? bt2.getBoundingClientRect() : null; const sr0 = strip.getBoundingClientRect(); fitV(strip, br2 && br2.top < 130 && br2.width > 0 ? br2.bottom + 3 : sr0.top); } catch (_) { }
        // cascading side menus: a row with items opens its sub-list BESIDE it, level by level
        cascEls().forEach(e => e.remove());
        let parent = strip;
        for (let k = 1; k < levels.length; k++) {
            const el = document.createElement('div'); el.className = 'sc-cas sc-vs'; el.id = 'scCas' + k;
            el.innerHTML = levels[k].map((n, i) => rowHtml(n, i)).join('') || '<div class="sc-st-lb" style="padding:8px">Empty</div>';
            document.body.appendChild(el); wire(el, levels[k], k);
            const row = parent.querySelector('.sc-st[data-i="' + stack[k - 1] + '"]'), pr = parent.getBoundingClientRect(), rr = row ? row.getBoundingClientRect() : pr, W = document.documentElement.clientWidth || innerWidth, H = innerHeight;
            const hh = Math.min(el.getBoundingClientRect().height, H - 70);
            const pw = pr.width; let left = pr.right + 3; if (left + pw > W - 2) { left = pr.left - pw - 3; if (left < 2) left = 2; }
            el.style.setProperty('left', left + 'px', 'important'); el.style.setProperty('right', 'auto', 'important');
            el.style.setProperty('top', Math.max(4, Math.min(rr.top, H - 64 - hh)) + 'px', 'important');
            fitV(el, rr.top);
            parent = el;
        }
    }
    // Prompt banner: shows what the running command expects next (cmdPrompt text),
    // because the classic bottom prompt strip is hidden in the dock layout.
    let pbar, pTimer;
    function promptBar() {
        if (pbar) return;
        const src = document.getElementById('cmdPrompt'); if (!src) return;
        pbar = document.createElement('div'); pbar.id = 'scPrompt'; pbar.style.display = 'none'; document.body.appendChild(pbar);
        const upd = () => {
            const t = (src.innerText || '').trim();
            if (!document.body.classList.contains('sc-dock') || !t || /^(MODE:|\u0627\u0644\u0648\u0636\u0639:)/i.test(t)) { pbar.style.display = 'none'; return; }
            { const ar = window.SC_arPrompt ? window.SC_arPrompt(t) : ''; const isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
              // v263e (Main 23:52): Arabic UI shows the Arabic sentence alone, never the English line with Arabic under it
              if (isAr && ar) { pbar.textContent = ar; pbar.removeAttribute('data-ar'); pbar.dir = 'rtl'; pbar.style.textAlign = 'right'; }
              else { pbar.textContent = t; pbar.dir = ''; pbar.style.textAlign = ''; if (ar) pbar.setAttribute('data-ar', ar); else pbar.removeAttribute('data-ar'); } } pbar.style.display = 'block';
            clearTimeout(pTimer);
            const busy = typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select';
            if (!busy) pTimer = setTimeout(() => { pbar.style.display = 'none'; }, 5000);
        };
        new MutationObserver(upd).observe(src, { childList: true, characterData: true, subtree: true });
        window.SC_promptRefresh = upd;
    }
    function sync() {
        const on = enabled();
        document.body.classList.toggle('sc-dock', on);
        if (on) { build(); promptBar(); }
        if (dock) dock.style.display = on ? 'flex' : 'none';
        if (!on) close();
    }
    window.SC_dockNodes = id => expand(findNodes(id));
    window.SC_dockSync = sync; window.SC_dockClose = close;
    window.addEventListener('load', () => { sync(); setTimeout(sync, 1800); setTimeout(fixLabels, 600); setTimeout(fixLabels, 2200); setTimeout(fixLabels, 3600); });
    document.addEventListener('click', () => setTimeout(fixLabels, 300), true);
    try { new MutationObserver(() => setTimeout(fixLabels, 120)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang'] }); } catch (_) { }
})();


// v274: ONE label size per bar on narrow phones. The size is the largest (10px down to 6px) at which every English
// and Arabic label of that bar fits inside its button without breaking a word. Applied as a CSS variable.
(function () {
    function width(txt, ref, fs) {
        const pr = document.createElement('span'), cs = getComputedStyle(ref);
        pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0;font-weight:' + cs.fontWeight + ';font-family:' + cs.fontFamily + ';font-size:' + fs + 'px';
        pr.textContent = txt; document.body.appendChild(pr); const w = pr.getBoundingClientRect().width; pr.remove(); return w;
    }
    function fitGroup(items, varName) {
        // items: [{lb, btn}]; the longest unbreakable word of each label (English and Arabic) must fit the button width
        let fs = 10;
        const arOn = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        for (; fs >= 6; fs -= 0.25) {
            let ok = true;
            for (const it of items) {
                const bw = it.btn.getBoundingClientRect().width - 2; if (bw <= 0) continue;
                const words = (it.lb.textContent || '').trim().split(/\s+/).concat(arOn ? (it.lb.getAttribute('data-ar') || '').trim().split(/\s+/) : []);
                for (const w of words) if (w && width(w, it.lb, fs) > bw) { ok = false; break; }
                if (!ok) break;
            }
            if (ok) break;
        }
        document.documentElement.style.setProperty(varName, fs + 'px');
        if (window.innerWidth <= 420) items.forEach(it => { if (!it.btn.dataset.ncFit) it.lb.style.setProperty('font-size', fs + 'px', 'important'); }); /* v310: a button narrowContain shrank keeps its own size */ // the English label gets the same size as the ::after Arabic line
        return fs;
    }
    function run() {
        try {
            const dock = [], quick = [];
            document.querySelectorAll('#scDock .sc-dk').forEach(b => { const lb = b.querySelector('.sc-dk-lb'); if (!lb || getComputedStyle(b).display === 'none' || !b.getBoundingClientRect().width) return; (b.classList.contains('sc-qt') ? quick : dock).push({ lb: lb, btn: b }); });
            document.querySelectorAll('#scTopbar .sc-tb-lb').forEach(lb => { const b = lb.closest('button'); if (!b || getComputedStyle(b).display === 'none' || !b.getBoundingClientRect().width) return; quick.push({ lb: lb, btn: b }); });
            if (dock.length) fitGroup(dock, '--sc-fit-dock'); if (quick.length) fitGroup(quick, '--sc-fit-quick');
        } catch (e) { }
    }
    window.SC_fitBars = run;
    let t = null; const later = () => { clearTimeout(t); t = setTimeout(run, 120); };
    window.addEventListener('resize', later); window.addEventListener('orientationchange', later);
    window.addEventListener('load', () => { later(); setTimeout(run, 1200); setTimeout(run, 2600); setTimeout(run, 4500); });
    try { document.addEventListener('DOMContentLoaded', () => { new MutationObserver(later).observe(document.body, { attributes: true, attributeFilter: ['class'] }); }); } catch (e) { }
    try { new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang', 'class'] }); } catch (e) { }
})();
