// StakeCAD Survey - last-good-state safety (in memory only, never writes a file by itself).
// 1) a snapshot is taken in memory right before risky operations; "Restore last good state" puts it back.
// 2) the undo history is capped by memory size (it used to keep 50 full copies, which can exhaust a phone on huge drawings).
// 3) a short-lived "busy" marker tells the next launch that the page died during a risky operation.
(function () {
    let snap = null;
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} try { window.SC_toast && SC_toast(t, 6000); } catch (_) {} };
    // ---- 2) undo memory budget ----
    const BUDGET = 60e6; // characters across all undo snapshots
    if (typeof saveHistory === 'function') {
        const sh = saveHistory;
        const wrapped = function () { const r = sh.apply(this, arguments); try { let tot = 0; for (let i = 0; i < undoStack.length; i++) tot += undoStack[i].length; while (tot > BUDGET && undoStack.length > 1) tot -= undoStack.shift().length; } catch (_) {} return r; };
        try { saveHistory = wrapped; } catch (_) {} window.saveHistory = wrapped;
    }
    // ---- 1) snapshot / restore ----
    window.SC_markGood = function (why) { try { window.SC_noteHeavy && SC_noteHeavy(); } catch (_) {}
        try { snap = { why: why || '', t: Date.now(), json: JSON.stringify({ e: entities, t: idTags, l: Array.from(layers), n: entities.length }) }; } catch (e) { snap = null; }
        return !!snap;
    };
    window.SC_restoreGood = function () {
        if (!snap) { say('No in-memory snapshot (the page was reloaded). Open your last saved drawing from Home / لا توجد لقطة، افتح آخر رسم محفوظ من الرئيسية'); try { window.SC_openDrawings && SC_openDrawings(); } catch (_) {} return false; }
        try {
            const o = JSON.parse(snap.json); entities = o.e; idTags = o.t || new Array(); layers = new Map(o.l); try { selectedIndices.clear(); } catch (_) {}
            try { render(); } catch (_) {} say('RESTORED the state before "' + snap.why + '" (' + o.n + (o.n === 1 ? ' item' : ' items') + ') / تمت استعادة آخر حالة سليمة'); return true;
        } catch (e) { say('Could not restore: ' + e.message); return false; }
    };
    window.SC_goodInfo = () => snap ? { why: snap.why, items: JSON.parse(snap.json.slice(0, 0) || '{}') && undefined, t: snap.t } : null;
    // ---- risky operations: take the snapshot first (capture phase, before the handler runs) ----
    const RISKY = /^\s*(🗑\s*)?(Delete|Select Similar|Assign Layer|Import Text|Plot on drawing|Plot|Calculate and draw|Move|Rotate|Scale|Mirror|Erase)\b/i;
    function busy(on, why) { try { if (on) localStorage.setItem('sc_busy', JSON.stringify({ why: why, t: Date.now() })); else localStorage.removeItem('sc_busy'); } catch (_) {} }
    document.addEventListener('click', e => {
        const b = e.target && e.target.closest ? e.target.closest('button,.sc-chip') : null; if (!b) return;
        const tx = (b.textContent || '').trim(); if (!RISKY.test(tx)) return;
        if (!(typeof entities !== 'undefined' && entities.length)) return;
        SC_markGood(tx.replace(/^🗑\s*/, '').slice(0, 30)); busy(true, tx.slice(0, 30)); setTimeout(() => busy(false), 2500); // a frozen page never clears it
    }, true);
    // DWG / file import: snapshot, marker kept until the import settles, watchdog offers the restore
    function hookRoute() {
        const o = window.SC_routeFile; if (typeof o !== 'function' || o.__safe) return false;
        const w = async function (file, phase) {
            if (phase !== 'import') return o.apply(this, arguments);
            if (typeof entities !== 'undefined' && entities.length) SC_markGood('open ' + ((file && file.name) || 'file').slice(0, 30));
            busy(true, 'open ' + ((file && file.name) || 'file').slice(0, 30));
            const wd = setTimeout(() => { if (snap) say('The open is taking very long. Tap Restore last good state if you want to go back / العملية بطيئة، يمكنك استعادة آخر حالة سليمة'); }, 120000);
            try { return await o.apply(this, arguments); } catch (err) { if (snap) say('Open failed: ' + (err && err.message || err) + '. Restore last good state is available'); throw err; } finally { clearTimeout(wd); busy(false); }
        };
        w.__safe = true; window.SC_routeFile = w; return true;
    }
    hookRoute(); window.addEventListener('load', () => { hookRoute(); setTimeout(hookRoute, 1500); });
    // ---- startup guard: the last session died during a risky operation ----
    try {
        const raw = localStorage.getItem('sc_busy');
        if (raw) {
            const o = JSON.parse(raw); localStorage.removeItem('sc_busy');
            if (Date.now() - o.t < 15 * 60 * 1000) setTimeout(() => {
                const d = document.createElement('div'); d.id = 'scSafeDlg'; d.setAttribute('data-no-i18n', '1');
                d.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:100070;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center';
                d.innerHTML = '<div style="width:min(90vw,340px);background:#161b22;border:1px solid #30363d;border-radius:14px;padding:14px;color:#e6edf3;font:13px/1.6 sans-serif"><b>The app closed during: ' + String(o.why).replace(/</g, '&lt;') + '</b><br>Your last saved work was not touched. Open it from Home (My drawings). Unsaved changes made after that save were lost.<br><span dir="rtl" lang="ar">أُغلق التطبيق أثناء العملية. آخر ملف حفظته سليم. افتحه من الرئيسية. التغييرات غير المحفوظة ضاعت.</span><button id="scSafeOk" class="m-btn blue" style="width:100%;min-height:44px;margin-top:10px">OK / حسنًا</button><button id="scSafeOpen" class="m-btn" style="width:100%;min-height:44px;margin-top:6px">My drawings / رسوماتي</button></div>';
                document.body.appendChild(d); d.querySelector('#scSafeOk').onclick = () => d.remove(); d.querySelector('#scSafeOpen').onclick = () => { d.remove(); try { window.SC_openDrawings && SC_openDrawings(); } catch (_) {} };
            }, 1500);
        }
    } catch (_) {}
    // command: Data & Layers > Restore last good state
    window.SC_restoreGoodCmd = () => SC_restoreGood();
})();
// ---- v173: NO autosave. Unsaved-work tracking, Save-first dialog, indicator ----
(function () {
    window.SC_dirty = false;
    try {
        const sh2 = window.saveHistory;
        if (typeof sh2 === 'function') { const w2 = function () { window.SC_dirty = true; return sh2.apply(this, arguments); }; try { saveHistory = w2; } catch (_) {} window.saveHistory = w2; }
    } catch (_) {}
    window.SC_askSave = function (proceed, cancel) {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg sc-noar'; d.style.zIndex = 100002;
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = 'Unsaved work'; t.style.paddingLeft = '30px';
        const box = document.createElement('div'); box.className = 'sc-hm-dbox'; box.style.position = 'relative';
        const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap'; bar.style.display = 'flex'; bar.style.flexDirection = 'column';
        const mk = (txt, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn(); }; return b; };
        const bc = mk('Cancel', () => { cancel && cancel(); });
        const bn = mk("Don't save", () => { window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {} proceed && proceed(); });
        const bs = mk('Save', () => { try { const D = window.SC_dwg; window.SC_bigNow = true; try { (function(){ var st=D.store(); if (st && st.current && st.list && st.list[st.current]) D.saveCurrent(st.current); })(); } finally { window.SC_bigNow = false; } } catch (_) { window.SC_saveOK = false; } if (window.SC_saveOK === false) { try { window.SC_toast(window.SC_t('✖ NOT SAVED\nThe board is still open and unsaved. Free device space or use Save As to a file.'), 9000); } catch (_) {} return; } window.SC_dirty = false; proceed && proceed(); });
        bs.style.order = 1; bn.style.order = 2; bc.style.order = 3;
        bar.append(bc, bn, bs);
        const x = document.createElement('button'); x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close'); x.style.cssText = 'position:absolute;left:6px;top:6px;width:28px;height:28px;border:0;background:transparent;color:#c9d1d9;font-size:16px;line-height:1;padding:0;cursor:pointer;'; x.onclick = () => { d.remove(); cancel && cancel(); };
        box.append(x, t, bar); d.appendChild(box); document.body.appendChild(d);
    };
    const st = document.createElement('style'); st.textContent = '.t.on.scU .n::before{content:"\\25CF ";color:#f0883e}';
    document.head.appendChild(st);
    setInterval(() => { try { const t = document.querySelector('.t.on'); document.querySelectorAll('.t.scU').forEach(x => { if (x !== t || !window.SC_dirty) x.classList.remove('scU'); }); if (t && window.SC_dirty) { t.classList.add('scU'); t.title = 'Unsaved / غير محفوظ'; } } catch (_) {} }, 500);
})();
(function () { const r = window.SC_resetHistory; if (typeof r === 'function') window.SC_resetHistory = function () { const x = r.apply(this, arguments); window.SC_dirty = false; return x; }; })();
// ---- v173: timed Save prompt + emergency RECOVERY slot (never touches the manual save) ----
(function () {
    const RK = '__recovery', D = () => window.SC_dwgBig;
    const mins = () => { const v = localStorage.getItem('sc_saveask'); return v === null ? 10 : (parseInt(v, 10) || 0); };
    window.SC_saveAskMin = mins;
    let lastAsk = Date.now(), heavyAt = 0, asking = false;
    window.SC_noteHeavy = () => { heavyAt = Date.now(); };
    const lowBatt = { v: false };
    try { if (navigator.getBattery) navigator.getBattery().then(b => { const u = () => { lowBatt.v = b.level < 0.1 && !b.charging; if (lowBatt.v) writeRecovery('low battery'); }; b.addEventListener('levelchange', u); b.addEventListener('chargingchange', u); u(); }); } catch (_) {}
    function writeRecovery(why) {
        try {
            if (!window.SC_dirty || !D() || !entities.length) return;
            const d = { entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers), ts: Date.now(), why: why, base: (window.SC_dwg && SC_dwg.store().current) || '' };
            window.SC_recWrites = (window.SC_recWrites || 0) + 1;
            D().put(RK, d).then(() => { try { window.SC_journalClear && window.SC_journalClear(); } catch (_) { } }).catch(() => {});
        } catch (_) {}
    }
    window.SC_writeRecovery = writeRecovery;
    const hardest = () => entities.length > 3000 || Date.now() - heavyAt < 600000;
    const onHide = () => { if (document.visibilityState === 'hidden' || arguments.length === 0) if (window.SC_dirty && hardest()) writeRecovery('app hidden or closing'); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && window.SC_dirty && hardest()) writeRecovery('app hidden'); });
    window.addEventListener('pagehide', () => { if (window.SC_dirty && hardest()) writeRecovery('app closing'); });
    // delete the recovery copy whenever the user saves manually
    const sc = () => { try { const D0 = window.SC_dwg; if (D0 && !D0.__recWrap) { const o = D0.saveCurrent; D0.saveCurrent = function () { const r = o.apply(this, arguments); try { if (window.SC_saveOK !== false) { window.SC_dirty = false; SC_dwgBig.del(RK); } } catch (_) {} return r; }; D0.__recWrap = 1; } } catch (_) {} };
    setTimeout(sc, 1500);
    let down = false, lastTouch = 0;
    ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => document.addEventListener(ev, () => { down = true; lastTouch = Date.now(); }, true));
    ['pointerup', 'touchend', 'touchcancel', 'mouseup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { down = false; lastTouch = Date.now(); }, true));
    const busy = () => { try { if (down || Date.now() - lastTouch < 8000) return true; if (window.SC_cmdWantsPoint) return true; if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') return true; if (typeof stepPoints !== 'undefined' && stepPoints.length > 0) return true; } catch (_) {} return false; };
    window.SC_saveAskAge = ms => { lastAsk = Date.now() - ms; };
    window.SC_saveAskTick = () => tick();
    const tick = () => {
        try {
            if (!window.SC_dirty) { lastAsk = Date.now(); return; }
            if (lowBatt.v || (performance.memory && performance.memory.usedJSHeapSize > 0.8 * performance.memory.jsHeapSizeLimit)) writeRecovery(lowBatt.v ? 'low battery' : 'low memory');
            const m = mins(); if (!m || asking || Date.now() - lastAsk < m * 60000) return;
            const modalVisible=()=>{const m=document.getElementById('universalModal');return !!(m&&getComputedStyle(m).display!=='none')||!!document.querySelector('.sc-hm-dlg,#scSaveAsDlg,#scRecDlg,#scIoDlg');};
            if (document.visibilityState !== 'visible' || modalVisible() || busy()) return;
            asking = true; lastAsk = Date.now();
            const d = document.createElement('div'); d.id='scSaveAskBar'; d.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 4px);z-index:9000;display:flex;justify-content:center;pointer-events:none;'; setTimeout(() => { if (d.parentNode) { d.remove(); asking = false; lastAsk = Date.now(); } }, 12000);
            const box = document.createElement('div'); box.className = 'sc-hm-dbox'; box.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:8px;padding:6px 8px;width:auto;max-width:100%;min-width:0;background:#161b22;border:1px solid #30363d;border-radius:10px;box-shadow:0 2px 8px #0008;';
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.style.cssText = 'font-size:12px;margin:0;'; t.textContent = 'Save now? / \u062D\u0641\u0638 \u0627\u0644\u0622\u0646\u061F';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.cssText = 'display:flex;gap:6px;margin:0;';
            const mk = (txt, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.style.cssText = 'font-size:12px;padding:4px 8px;min-height:30px;'; b.textContent = txt; b.onclick = () => { d.remove(); asking = false; lastAsk = Date.now(); fn(); }; bar.appendChild(b); };
            mk('Save / \u062D\u0641\u0638', () => { try { const S = window.SC_dwg; window.SC_bigNow = true; try { (function(){ var st=S.store(); if (st && st.current && st.list && st.list[st.current]) S.saveCurrent(st.current); })(); } finally { window.SC_bigNow = false; } } catch (_) {} });
            mk('Later / \u0644\u0627\u062D\u0642\u0627\u064B', () => {});
            box.appendChild(t); box.appendChild(bar); d.appendChild(box); document.body.appendChild(d);
            const mo=new MutationObserver(()=>{if(!d.isConnected){mo.disconnect();return;}if(modalVisible()){d.remove();asking=false;lastAsk=Date.now();mo.disconnect();}});mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']});
        } catch (_) { asking = false; }
    };
    setInterval(tick, 15000);
    // next launch: offer the recovery copy
    window.addEventListener('load', () => setTimeout(async () => {
        try {
            if (!D()) return; const r = await D().get(RK); if (!r || !r.entities || !r.entities.length) return;
            /* v3547: the snapshot is the base and the journal holds every edit made after it - replay by entity id
               (idempotent, so an op already inside the snapshot can never duplicate or resurrect anything). */
            try { const j = await D().get('__recj'); if (j && j.ops && j.ops.length) { const list = r.entities, idx = new Map(); for (let i = 0; i < list.length; i++) { const id = list[i] && list[i].id; if (id) idx.set(id, i); } for (let n = 0; n < j.ops.length; n++) { const op = j.ops[n]; if (!op) continue; if (op.o === 'a' && op.e && op.e.id) { const i = idx.get(op.e.id); if (i === undefined) { idx.set(op.e.id, list.length); list.push(op.e); } else list[i] = op.e; } else if (op.o === 'd' && op.i) { const i = idx.get(op.i); if (i !== undefined) { list.splice(i, 1); idx.clear(); for (let q = 0; q < list.length; q++) { const id2 = list[q] && list[q].id; if (id2) idx.set(id2, q); } } } } window.SC_journalReplayed = j.ops.length; } } catch (_) { }
            const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100003; d.id = 'scRecDlg';
            const box = document.createElement('div'); box.className = 'sc-hm-dbox';
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = 'Recovery copy found / \u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0646\u0633\u062E\u0629 \u0627\u0633\u062A\u0631\u062C\u0627\u0639';
            const m = document.createElement('div'); m.style.cssText = 'font-size:13px;margin:8px 0;color:#c9d1d9;'; m.textContent = r.entities.length + (r.entities.length === 1 ? ' item' : ' items') + ', ' + new Date(r.ts).toLocaleString() + '. Your last saved drawing was not changed. / \u0644\u0645 \u064A\u062A\u063A\u064A\u0631 \u0622\u062E\u0631 \u062D\u0641\u0638.';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap';
            const mk = (txt, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn(); }; bar.appendChild(b); };
            mk('Restore recovery / \u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u0627\u0644\u0646\u0633\u062E\u0629', () => { try { SC_hideHome && SC_hideHome(); } catch (_) {} entities = r.entities; idTags = r.idTags || []; if (r.sys && window.COORD_SYSTEMS && COORD_SYSTEMS.has(r.sys)) activeCoordSys = r.sys; try { SC_restoreLayers(r.layers); } catch (_) {} selectedIndices.clear(); if (window.SC_resetHistory) SC_resetHistory(); zoomExtents(); render(); window.SC_dirty = true; cmdPrompt.innerText = 'RECOVERY RESTORED (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ') - not saved yet, tap Save'; });
            mk('Open last save / \u0641\u062A\u062D \u0622\u062E\u0631 \u062D\u0641\u0638', () => { D().del(RK); });
            box.appendChild(t); box.appendChild(m); box.appendChild(bar); d.appendChild(box); document.body.appendChild(d);
        } catch (_) {}
    }, 3000));
})();
// ---- v173+: AutoCAD Enter / right-click while a command is active: finish it (or leave it when nothing is pending); idle: repeat the last command ----
(function () {
    function enterKey() {
        try {
            const idle = activeTool === 'select' || activeTool === 'pan';
            if (idle) { if (window.SC_lastCmd && typeof SC_lastCmd.run === 'function') { cmdPrompt.innerText = 'REPEAT: ' + SC_lastCmd.title; SC_lastCmd.run(); } return true; }
            if (toolHandlers.has(activeTool + '_finish')) { finishActiveCommand(); }
            else if (window.SC_goSelect) { if (stepPoints.length) { stepPoints = new Array(); try { btnFinish.style.display = 'none'; } catch (_) {} } window.SC_goSelect(); } // v274 (Main 12:55): Enter mid-command ends it and returns to select; uncommitted picks are discarded, committed entities stay
            return true;
        } catch (_) { return false; }
    }
    window.SC_enterKey = enterKey;
    window.addEventListener('keydown', ev => {
        if (ev.key !== 'Enter' || ev.__scE) return;
        const tg = ev.target && ev.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
        const m = document.getElementById('universalModal'); if (m && m.style.display === 'block') return;
        if (document.querySelector('.sc-hm-dlg') || document.body.classList.contains('sc-home-on')) return;
        if (activeTool === 'select' || activeTool === 'pan') return; // touchsel.js already repeats the last command when idle
        ev.__scE = true; ev.preventDefault(); enterKey(); // v274: this Enter already finished the command; the idle-repeat handler must not restart it
    });
    document.addEventListener('contextmenu', ev => {
        const c = document.getElementById('cadCanvas'); if (!c || ev.target !== c && !(c.contains && c.contains(ev.target))) return;
        if (ev.sourceCapabilities && ev.sourceCapabilities.firesTouchEvents) return; // touch long-press keeps the app's own menu
        if (document.body.classList.contains('sc-home-on')) return;
        ev.preventDefault(); enterKey();
    }, true);
})();
