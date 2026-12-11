// ============================================================================
// StakeCAD Survey - HOME SCREEN (js/home.js)
// ADDITIVE. Standalone-app entry: boards (drawings) as cards with thumbnails,
// Recent / Favorites / All tabs, search, list/grid, folders to organize boards,
// "+" (New Board / Import Points / Open File / New Folder), bottom nav.
// Uses the existing SC_Drawings store (same data). Opt-out: SC_UserPrefs.home === false.
// ============================================================================
(function () {
    const META = 'SC_BoardMeta';
    let root, tab = 'recent', view = 'list', q = '', inFolder = null, menuOpen = false;
    function meta() { let m = {}; try { m = JSON.parse(localStorage.getItem(META) || '{}'); } catch (e) {} if (!m || typeof m !== 'object' || Array.isArray(m)) m = {}; m.fav = m.fav || {}; m.folder = m.folder || {}; m.folders = m.folders || []; return m; }
    function saveMeta(m) { try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {} }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
    function prefOn() { try { if (localStorage.getItem('sc_testing') !== '1') return true; return JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}').home !== false; } catch (e) { return true; } }
    function ok() { return !!window.SC_dwg; }

    // ---- in-app dialogs (dark, no native prompt) ----
    function dlg(title, bodyHtml, buttons) {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg';
        let _t = String(title), _ar = '';
        { const m = /^(.+?)\s*\/\s*([\u0600-\u06FF].*)$/.exec(_t); if (m) { _t = m[1]; _ar = m[2]; }
          else { const a = (window.SC_arLabel ? SC_arLabel(_t) : '') || (window.SC_AR && SC_AR[_t]) || ''; if (a && /[A-Za-z]/.test(_t)) { _ar = a; } } }
        d.innerHTML = '<div class="sc-hm-dbox"><div class="sc-hm-dt"' + (_ar ? ' data-ar="' + esc(_ar) + '" data-no-i18n="1"' : '') + '>' + esc(_t) + '</div>' + bodyHtml + '<div class="sc-hm-db"></div></div>';
        const bar = d.querySelector('.sc-hm-db');
        buttons.forEach(b => { const x = document.createElement('button'); x.className = 'sc-hm-btn' + (b.cls ? ' ' + b.cls : ''); x.textContent = b.t; x.onclick = () => { const v = d.querySelector('input'); const r = b.fn ? b.fn(v ? v.value : '') : true; if (r !== false) d.remove(); }; bar.appendChild(x); });
        document.body.appendChild(d); const i = d.querySelector('input'); if (i) { i.focus(); i.select(); }
        return d;
    }
    function askName(title, def, fn) {
        const d = dlg(title, '<input class="sc-hm-in" value="' + esc(def) + '"><div class="sc-hm-err"></div>', [
            { t: 'Cancel' },
            { t: 'OK', cls: 'pri', fn: v => { v = v.trim(); if (!v) { d.querySelector('.sc-hm-err').textContent = 'Name required'; return false; } const e = fn(v); if (e) { d.querySelector('.sc-hm-err').textContent = e; return false; } } }]);
    }
    function confirmDlg(msg, fn) { dlg(msg, '', [{ t: 'Cancel' }, { t: 'Delete', cls: 'red', fn: () => { fn(); } }]); }

    // ---- data ----
    function boards() {
        const s = window.SC_dwg.store(), m = meta();
        return Object.keys(s.list).map(n => ({ name: n, d: s.list[n], fav: !!m.fav[n], folder: m.folder[n] || null, cur: n === s.current }));
    }
    function uniqueName(base, s) { let n = base, i = 2; while (s.list[n]) n = base + ' ' + (i++); return n; }
    function thumb(d) {
        const c = document.createElement('canvas'); c.width = 160; c.height = 110; const g = c.getContext('2d');
        g.fillStyle = '#0a0e14'; g.fillRect(0, 0, 160, 110);
        const pts = [], segs = [];
        (d.big ? (d.thumbEnts || []) : (d.entities || [])).forEach(e => {
            if (e.type === 'point') pts.push([e.e, e.n]);
            else if (e.type === 'line') { segs.push([[e.p1.e, e.p1.n], [e.p2.e, e.p2.n]]); }
            else if ((e.type === 'pline' || e.type === 'rect') && e.pts) segs.push(e.pts.map(p => [p.e, p.n]).concat(e.closed ? [[e.pts[0].e, e.pts[0].n]] : []));
            else if ((e.type === 'circle' || e.type === 'arc') && e.center) { pts.push([e.center.e - e.radius, e.center.n - e.radius], [e.center.e + e.radius, e.center.n + e.radius]); }
        });
        const all = pts.concat([].concat.apply([], segs));
        if (!all.length) return c;
        let x0 = 1e99, x1 = -1e99, y0 = 1e99, y1 = -1e99; all.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
        if (all.length >= 12) { // stray far points must not shrink the whole drawing to a dot: scale to the 3%..97% band
            const q = (a, f) => { const t = a.slice().sort((u, v) => u - v); return t[Math.min(t.length - 1, Math.max(0, Math.round(f * (t.length - 1))))]; };
            const xs = all.map(p => p[0]), ys = all.map(p => p[1]), a0 = q(xs, .03), a1 = q(xs, .97), b0 = q(ys, .03), b1 = q(ys, .97);
            if ((x1 - x0) > 8 * Math.max(a1 - a0, 1e-6) || (y1 - y0) > 8 * Math.max(b1 - b0, 1e-6)) { x0 = a0; x1 = a1; y0 = b0; y1 = b1; }
        }
        const sc = Math.min(140 / Math.max(x1 - x0, 1e-6), 90 / Math.max(y1 - y0, 1e-6)), ox = 80 - (x0 + x1) / 2 * sc, oy = 55 + (y0 + y1) / 2 * sc;
        const X = p => p[0] * sc + ox, Y = p => oy - p[1] * sc;
        g.strokeStyle = '#58a6ff'; g.lineWidth = 1.2; segs.forEach(sg => { g.beginPath(); sg.forEach((p, i) => i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); g.stroke(); });
        g.fillStyle = '#3fb950'; pts.forEach(p => { if (X(p) > -4 && X(p) < 164 && Y(p) > -4 && Y(p) < 114) g.fillRect(X(p) - 2, Y(p) - 2, 4, 4); });
        return c;
    }
    function fmtDate(t) { if (!t) return ''; const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function info(d) { const n = d.big ? d.items : (d.entities || []).length, np = d.big ? d.pts : (d.entities || []).filter(e => e.type === 'point').length; return (document.documentElement.getAttribute('data-sc-lang')==='ar') ? (np + ' نقطة · ' + n + (n === 1 ? ' عنصر' : ' عناصر')) : (np + ' pts · ' + n + (n === 1 ? ' item' : ' items')); }
    function infoAr(d) { const n = d.big ? d.items : (d.entities || []).length, np = d.big ? d.pts : (d.entities || []).filter(e => e.type === 'point').length; return np + ' نقطة · ' + n + (n === 1 ? ' عنصر' : ' عناصر'); }

    // ---- actions ----
    function enter(name) { if (name) window.SC_dwg.openDrawing(name); hide(); }
    function newBoard(then) {
        askName('New board / لوحة جديدة', 'Site ' + fmtDate(Date.now()), v => {
            const s = window.SC_dwg.store(); if (s.list[v]) return 'Name exists';
            window.SC_dwg.newBoard(v); if (inFolder) { const m = meta(); m.folder[v] = inFolder; saveMeta(m); }
            hide(); if (then) setTimeout(then, 300);
        });
    }
    function newFolder() {
        askName('New folder / مجلد جديد', 'Folder', v => { const m = meta(); if (m.folders.includes(v)) return 'Name exists'; m.folders.push(v); saveMeta(m); render(); try { const ar = !!(window.SC_lang && SC_lang() === 'ar'); if (window.SC_toast) window.SC_toast(ar ? 'تم إنشاء المجلد: ' + v : 'FOLDER CREATED: ' + v, 3500); } catch (_) { } }); // v274 (Main 13:15): visible confirmation naming the folder
    }
    function moveTo(name) {
        const m = meta();
        const opts = ['<button class="sc-hm-opt" data-f="">Home (no folder)</button>'].concat(m.folders.map(f => '<button class="sc-hm-opt" data-f="' + esc(f) + '">📁 ' + esc(f) + '</button>')).join('');
        const d = dlg('Move to', '<div class="sc-hm-opts">' + opts + '</div>', [{ t: 'Cancel' }]);
        d.querySelectorAll('.sc-hm-opt').forEach(b => b.onclick = () => { const mm = meta(); if (b.dataset.f) mm.folder[name] = b.dataset.f; else delete mm.folder[name]; saveMeta(mm); d.remove(); render(); });
    }
    function cardMenu(b) {
        const d = dlg(esc(b.name), '<div class="sc-hm-opts">' +
            ['open|Open', 'fav|' + (b.fav ? 'Remove favorite' : 'Favorite'), 'ren|Rename', 'dup|Copy', 'mv|Move to folder', 'loc|Location', 'shr|Share', 'del|Delete'].map(x => { const p = x.split('|'); const _a = (window.SC_arLabel ? SC_arLabel(p[1]) : '') || (window.SC_AR && SC_AR[p[1]]) || ''; return '<button class="sc-hm-opt' + (p[0] === 'del' ? ' red' : '') + '" data-a="' + p[0] + '"' + (_a ? ' data-ar="' + esc(_a) + '" data-no-i18n="1"' : '') + '>' + p[1] + '</button>'; }).join('') + '</div>', [{ t: 'Close' }]);
        d.querySelectorAll('.sc-hm-opt').forEach(o => o.onclick = () => {
            const a = o.dataset.a; d.remove(); const m = meta(), s = window.SC_dwg.store();
            if (a === 'open') enter(b.name);
            else if (a === 'fav') { if (m.fav[b.name]) delete m.fav[b.name]; else m.fav[b.name] = 1; saveMeta(m); render(); }
            else if (a === 'mv') moveTo(b.name);
            else if (a === 'loc') {
                const dd = s.list[b.name] || {}, fo = m.folder[b.name] || 'Home (no folder)';
                let kb = 0; try { kb = Math.round(JSON.stringify(dd).length / 1024); } catch (_) { }
                const apk = !!(window.SCAndroid && SCAndroid.saveFile);
                const fn = b.name.replace(/[\\/:*?"<>|]+/g, '_') + '.scad';
                const exact = (window.SC_pickMode && SC_pickMode()) ? '<b>Exact file place:</b> you choose it. After you tap Save copy the phone Save screen opens (folder and name), then the app shows the real saved path.' : apk ? '<b>Exact file place (after Save copy):</b> phone Internal storage &gt; <b>Download</b> &gt; <b>' + esc(fn) + '</b> (Files app &gt; Downloads). If that name already exists, the phone adds a number to it.' : '<b>Exact file place (after Save copy):</b> your browser\'s Downloads folder. A browser does not tell the page the full path; the installed Android app saves to Download exactly.';
                dlg('Location', '<div style="line-height:1.7;font-size:14px;text-align:left" dir="ltr"><b>Name:</b> ' + esc(b.name) + '<br><b>Folder in app:</b> ' + esc(fo) + '<br><b>Working copy:</b> inside the app (app storage). Not visible in the Files app.<br><b>Size:</b> about ' + kb + ' KB<br><b>Last saved:</b> ' + (dd.updatedAt ? new Date(dd.updatedAt).toLocaleString() : 'unknown') + '<br><br>' + exact + '</div>', [{ t: 'Close' }, { t: ((window.SC_pickMode && SC_pickMode()) ? 'Save copy (choose place)' : 'Save copy to Downloads'), cls: 'pri', fn: () => {
                    if (window.SC_toast) SC_toast('Preparing ' + b.name + ' ...', 4000);
                    window.SC_dwg.payload(b.name).then(payload => {
                        if (!payload) { cmdPrompt.innerText = 'SAVE FAILED: the saved data of this drawing was not found on this device'; if (window.SC_toast) SC_toast('Save failed: data not found', 6000); return; }
                        if (window.SC_pickMode && SC_pickMode()) { SC_nativeSave(new Blob([payload], { type: 'application/json' }), fn, 'application/octet-stream'); }
                        else if (apk) { try { const rd = new FileReader(); rd.onload = () => { try { const b64 = String(rd.result).split(',')[1] || ''; SCAndroid.saveFile(fn, b64, 'application/json'); cmdPrompt.innerText = 'SAVED COPY: Download > ' + fn; if (window.SC_toast) SC_toast('Saved: Internal storage > Download > ' + fn + ' (' + Math.round(payload.length / 1024) + ' KB)', 7000); } catch (e) { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); } }; rd.readAsDataURL(new Blob([payload], { type: 'application/json' })); } catch (e) { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); } }
                        else if (window.SC_saveFile) Promise.resolve(window.SC_saveFile(payload, fn, 'application/json', 'download')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                    }).catch(e => { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); });
                } }]);
            }
            else if (a === 'shr') {
                const dd = s.list[b.name];
                if (!dd) return;
                const fn = b.name.replace(/[\\/:*?"<>|]+/g, '_') + '.scad';
                if (window.SC_toast) SC_toast('Preparing ' + b.name + ' ...', 4000);
                window.SC_dwg.payload(b.name).then(payload => {
                    if (!payload) { cmdPrompt.innerText = 'SHARE FAILED: the saved data of this drawing was not found on this device'; return; }
                    if (window.SC_saveFile) Promise.resolve(window.SC_saveFile(payload, fn, 'application/json', 'share')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                }).catch(e => { cmdPrompt.innerText = 'SHARE FAILED: ' + (e && e.message || e); });
            }
            else if (a === 'dup') { window.SC_dwg.copy(b.name, b.name + ' copy').then(r => { if (!r.ok && window.SC_toast) SC_toast('\u2716 ' + r.err, 6000); render(); }); }
            else if (a === 'ren') askName('Rename', b.name, v => {
                if (v === b.name) return; const s2 = window.SC_dwg.store(); if (s2.list[v]) return 'Name exists';
                window.SC_dwg.rename(b.name, v).then(r => { if (!r.ok && window.SC_toast) SC_toast('\u2716 ' + r.err, 7000); render(); }); });
            else if (a === 'del') confirmDlg((document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('حذف «' + b.name + '»؟') : ('Delete "' + b.name + '"?'), () => { window.SC_dwg.remove(b.name).then(() => render()); });
        });
    }
    // v150: ONE place for file actions, each with the exact place it reads from / writes to
    window.SC_homeRefresh = () => { try { if (root && root.style.display !== 'none' && typeof render === 'function') render(); } catch (_) { } };
    function fileMenu() {
        /* v3267 (Main 22:20): a board the user drew himself has no record until something creates one, so File answered
           "No drawing is open" while four items stood on the board and Save / Share / Save copy did nothing. Opening File
           on a board that has items now creates the record the same way quick save does (SC_dwg.saveCurrent), so the
           three commands have a name to write. An empty board still gets the message - there is nothing to save. */
        const apk = !!(window.SCAndroid && SCAndroid.saveFile), sd = window.SC_dwg.store();
        try {
            const _n = (window.SC_liveCount ? SC_liveCount() : 0);
            if (!sd.current && _n > 0 && window.SC_dwg && SC_dwg.saveCurrent) {
                SC_dwg.saveCurrent((window.SC_lang && SC_lang() === 'ar') ? 'لوحة بلا اسم' : 'Untitled');
            }
        } catch (_) { }
        /* the store hands back a fresh snapshot, so read the name again after creating the record - otherwise this
           first menu is built from the null it saw before the record existed. */
        let cur = sd.current;
        try { const _s2 = window.SC_dwg.store(); if (_s2 && _s2.current) cur = _s2.current; } catch (_) { }
        const fn = cur ? cur.replace(/[\\/:*?"<>|]+/g, '_') : '';
        const isAr = (window.SC_lang ? SC_lang() : 'en') === 'ar';
        const T = (k, v) => { let r = window.SC_tv ? SC_tv(k, v) : k; if (!window.SC_tv) Object.keys(v || {}).forEach(x => { r = r.split('{' + x + '}').join(String(v[x])); }); return r; };
        const dlEn = (window.SC_pickMode && SC_pickMode()) ? 'a place you choose > ' : apk ? 'Internal storage > Download > ' : 'Browser Downloads folder > ';
        const dlAr = (window.SC_pickMode && SC_pickMode()) ? 'مكان تختاره > ' : apk ? 'التخزين الداخلي > Download > ' : 'مجلد التنزيلات في المتصفح > ';
        const dl = T(dlEn.trim()) + ' ', nameV = { n: cur || '', f: fn, p: dl }, noDwg = 'No drawing is open';
        const R = [
            ['open', 'Open a file', T('Reads a file you pick from the phone (.scad, DXF, CSV, TXT, KML, SDR, GSI...)'), 'يقرأ ملفًا تختاره من الهاتف (.scad وDXF وCSV وTXT وKML وSDR وGSI...)'],
            ['save', 'Save', cur ? T('Saves "{n}" inside the app, then lets you choose a file location', nameV) : T(noDwg), cur ? 'يحفظ "' + cur + '" داخل التطبيق ثم يتيح لك اختيار مكان الملف' : 'لا يوجد رسم مفتوح'],
            ['saveas', 'Save As...', T('Asks name and format. File goes to: {p}name.ext', nameV), 'يسأل عن الاسم والصيغة. الملف يذهب إلى: ' + dlAr + 'name.ext'],
            ['import', 'Import', T('Reads points/drawing from a file you pick. Nothing is written'), 'يقرأ نقاطًا أو رسمًا من ملف تختاره. لا يُكتب شيء'],
            ['export', 'Export', T('Preview first, then it is written to: {p}name.ext', nameV), 'معاينة أولًا ثم يُكتب في: ' + dlAr + 'name.ext'],
            ['share', 'Share', cur ? T('Sends "{f}.scad" through the phone share sheet (WhatsApp, Drive, email)', nameV) : T(noDwg), cur ? 'يرسل "' + fn + '.scad" عبر قائمة المشاركة بالهاتف (واتساب، درايف، بريد)' : 'لا يوجد رسم مفتوح'],
            ['copy', 'Save copy to Downloads', cur ? T('Writes {p}{f}.scad', nameV) : T(noDwg), cur ? 'يكتب ' + dlAr + fn + '.scad' : 'لا يوجد رسم مفتوح']
        ];
        const d = dlg('File', '<div class="sc-hm-opts">' + R.map(r => '<button class="sc-hm-opt" data-a="' + r[0] + '" style="text-align:left;white-space:normal"><b>' + r[1] + '</b><br><span style="font-size:11px;opacity:.75"' + (isAr ? ' data-ar="' + esc(r[3]) + '"' : '') + '>' + esc(r[2]) + '</span></button>').join('') + '</div>', [{ t: 'Close' }]);
        { const _bx = d.querySelector('.sc-hm-dbox'); if (_bx) _bx.classList.add('sc-fitbox'); }
        d.querySelectorAll('.sc-hm-opt').forEach(o => o.onclick = () => {
            const a = o.dataset.a; d.remove();
            try {
                if (a === 'open') { const b = root.querySelector('[data-p="open"]'); if (b) { menuOpen = true; render(); const x = root.querySelector('[data-p="open"]'); if (x) x.click(); } }
                else if (a === 'save') { if (cur) { if (window.SC_qsave) window.SC_qsave(); else { window.SC_dwg.saveCurrent(cur); if (window.SC_toast) SC_toast('Saved in the app: ' + cur, 4000); } } }
                else if (a === 'saveas') { if (window.SC_hideHome) SC_hideHome(); window.SC_saveAs(); }
                else if (a === 'import') { if (window.SC_hideHome) SC_hideHome(); openDynamicModal('import'); }
                else if (a === 'export') { if (window.SC_hideHome) SC_hideHome(); openDynamicModal('export'); }
                else if (a === 'share' || a === 'copy') {
                    if (!cur) return;
                    window.SC_dwg.payload(cur).then(p => {
                        if (!p) { if (window.SC_toast) SC_toast('Data not found', 5000); return; }
                        if (a === 'share') Promise.resolve(window.SC_saveFile(p, fn + '.scad', 'application/json', 'share')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                        else Promise.resolve(window.SC_saveFile(p, fn + '.scad', 'application/json', 'dl')).then(r => { try { cmdPrompt.innerText = r; } catch (_) { } });
                    });
                }
            } catch (e) { if (window.SC_toast) SC_toast('Failed: ' + (e && e.message || e), 6000); }
        });
    }
    function folderMenu(f) {
        dlg('📁 ' + esc(f), '', [{ t: 'Close' }, { t: 'Rename', fn: () => { askName('Rename folder', f, v => { const m = meta(); if (m.folders.includes(v)) return 'Name exists'; m.folders[m.folders.indexOf(f)] = v; Object.keys(m.folder).forEach(k => { if (m.folder[k] === f) m.folder[k] = v; }); saveMeta(m); render(); }); } },
            { t: 'Delete', cls: 'red', fn: () => { const m = meta(); m.folders = m.folders.filter(x => x !== f); Object.keys(m.folder).forEach(k => { if (m.folder[k] === f) delete m.folder[k]; }); saveMeta(m); render(); } }]);
    }

    // ---- UI ----
    function build() {
        if (root) return;
        root = document.createElement('div'); root.id = 'scHome'; root.style.display = 'none';
        document.body.appendChild(root);
    }
    function list() {
        let b = boards();
        if (q) b = b.filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
        if (inFolder) b = b.filter(x => x.folder === inFolder);
        else if (tab === 'fav') b = b.filter(x => x.fav);
        else if (tab === 'recent') b = b.sort((x, y) => (y.d.updatedAt || 0) - (x.d.updatedAt || 0)).slice(0, 20);
        else b = b.filter(x => !x.folder || q);
        if (tab !== 'recent' || inFolder) b.sort((x, y) => (y.d.updatedAt || 0) - (x.d.updatedAt || 0));
        return b;
    }
    let filesMode = false;
    function runNode(n) {
        if (n.kind === 'tog') { try { n.run(); } catch (e) {} render(); return; }
        if (n.kind === 'folder') return;
        hide();
        setTimeout(() => { try { window.SC_launch(n.title, n.run, 'once'); } catch (e) { try { n.run(); } catch (_) {} } }, 120);
    }
    function navHtml() {
        return '<div class="sc-hm-nav"><button data-n="files"' + (filesMode ? ' class="on"' : '') + '>' + (window.SC_ico||(()=>''))('folder', 26) + '<span>Files</span></button><button data-n="notes">' + (window.SC_ico||(()=>''))('book', 26) + '<span>Notes</span></button></div>';
    }
    function bindNav() {
        root.querySelectorAll('.sc-hm-nav button').forEach(x => x.onclick = () => {
            const n = x.dataset.n;
            if (n === 'home') { tab = 'recent'; inFolder = null; q = ''; render(); }
            else if (n === 'files') { filesMode = true; tab = 'all'; inFolder = null; q = ''; menuOpen = false; render(); if (window.SC_openFile) window.SC_openFile(); }
            else if (n === 'notes') { if (window.SC_openNotes) SC_openNotes(); }
            else if (n === 'settings') { if (window.SC_openSettingsPage) SC_openSettingsPage(); }
        });
    }
    function render() {
        if (!root) return;
        const m = meta(), items = list();
        // v273 (Main 09:49): a new folder was written to SC_BoardMeta but never drawn on the home screen, because folder
        // cards were built for the All tab only and the home opens on Recent. Folders now show on Recent and All.
        const folders = (!inFolder && (tab === 'all' || tab === 'recent') && !q) ? m.folders : [];
        let h = ((window.SC_FLAGS && window.SC_FLAGS.trialLabel) ? '<div id="scTrialTag" data-no-i18n="1" style="text-align:center;font:700 11px system-ui,sans-serif;color:#7a5200;background:#ffe8a3;padding:3px 8px;white-space:nowrap">Trial version / نسخة تجريبية</div>' : '') + '<div class="sc-hm-top">' +
            (inFolder ? '<button class="sc-hm-ic" id="hmBack">◀</button><div class="sc-hm-title">📁 ' + esc(inFolder) + '</div>' : '<div class="sc-hm-title" style="display:flex;align-items:center;gap:8px;min-width:0"><img src="icons/logo.svg" alt="" width="34" height="34" style="flex:none;border-radius:9px"><div style="min-width:0;line-height:1.15"><div style="font-size:15px;white-space:nowrap;font-weight:800">JannahCAD</div><div style="font-size:12px;font-weight:600;white-space:nowrap;letter-spacing:.5px"><span data-ar="مساحة" data-no-i18n="1">Survey</span> <span style="font-size:14px;font-weight:800;color:#d9480f;margin:0 0 0 4px">' + esc(String(window.SC_VERSION || '')) + '</span></div>' + '</div></div>') +
            '<button class="sc-hm-ic" id="hmUpd" title="Update" style="font-size:12px;width:auto;padding:0 8px;position:relative"><span data-no-i18n="1" style="display:flex;flex-direction:column;align-items:center;line-height:1.1">Update<span class="sc-ar-only" style="font-size:8px;opacity:.8">تحديث</span></span>' + (window.SC_updAvail ? '<span style="position:absolute;top:2px;right:2px;width:9px;height:9px;border-radius:50%;background:#f85149"></span>' : '') + '</button>' + '<button class="sc-hm-ic" id="hmFile" title="File" style="font-size:12px;width:auto;padding:0 8px"><span data-no-i18n="1" style="display:flex;flex-direction:column;align-items:center;line-height:1.1">File<span class="sc-ar-only" style="font-size:8px;opacity:.8">ملف</span></span></button>' + '<button class="sc-hm-ic" id="hmView">' + (view === 'list' ? '▦' : '☰') + '</button><button class="sc-hm-ic" id="hmSet" title="Settings">⚙</button></div>';
        h += '<div class="sc-hm-tabs">' + [['recent', 'Recent'], ['fav', 'Favorites'], ['all', 'All']].map(t => '<button class="sc-hm-tab' + (tab === t[0] ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
        h += '<div class="sc-hm-search" style="display:flex;gap:8px;align-items:center"><input id="hmQ" placeholder="Search" value="' + esc(q) + '" style="flex:1;min-width:0"><button id="hmLang" title="Input language: English or Arabic" style="flex:none;width:52px;min-height:42px;border-radius:10px;border:1px solid #5f788f;background:transparent;color:inherit;font-size:14px;font-weight:700">' + (String((window.SC_lang && window.SC_lang()) || 'en').toUpperCase()) + '</button></div>' + ((window.SC_lang ? SC_lang() : 'en') === 'ar' ? '<div data-no-i18n="1" style="flex:none;font:10px system-ui,sans-serif;color:#5a6b7d;text-align:center;padding:0 14px 2px;opacity:.85;white-space:normal;line-height:1.35;direction:rtl">⏻ نوصي بغلق GPS في حالة عدم الاستخدام وذلك لعدم الضغط علي طاقة الجهاز وبطئ العمل</div>' : '<div style="flex:none;font:10px system-ui,sans-serif;color:#5a6b7d;text-align:center;padding:0 14px 2px;opacity:.85;white-space:normal;line-height:1.35">⏻ We recommend turning GPS off when not in use, to save battery and avoid slowing the app.</div>') + '<div class="sc-hm-body ' + view + '">';
        // v273 (Main 10:04): Files opens the device picker, so the screen says so and lists the files opened this
        // session. The grid stays exactly as it is; the All tab is untouched.
        if (filesMode) {
            const LF = window.SC_sessionFiles || [];
            h += '<div class="sc-files-bar" id="scFilesBar"><div class="sc-files-h">📂 Open a file from your device</div>' +
                (LF.length
                    ? LF.slice(-5).reverse().map(f => '<div class="sc-files-row"><b>' + esc(f.name) + '</b> · ' + esc(f.at || '') + (f.pts != null ? ' · ' + f.pts + ' pts' : '') + '</div>').join('')
                    : '<div class="sc-files-row">No files opened yet</div>') +
                '</div>';
        }
        folders.forEach(f => { const n = Object.keys(m.folder).filter(k => m.folder[k] === f).length; h += '<div class="sc-hm-card fld" data-f="' + esc(f) + '"><div class="sc-hm-th">📁</div><div class="sc-hm-meta"><b>' + esc(f) + '</b><span>' + n + ' boards</span></div><button class="sc-hm-dots" data-fm="' + esc(f) + '">⋮</button></div>'; });
        items.forEach((b, i) => { h += '<div class="sc-hm-card" data-i="' + i + '"><div class="sc-hm-th" data-th="' + i + '"></div><div class="sc-hm-meta"><b>' + (b.fav ? '★ ' : '') + esc(b.name) + (b.cur ? ' •' : '') + '</b><span data-ar="' + esc(infoAr(b.d)) + '" data-no-i18n="1">' + info(b.d) + '</span><span>' + fmtDate(b.d.updatedAt) + '</span></div><button class="sc-hm-dots" data-m="' + i + '">⋮</button></div>'; });
        if (!folders.length && !items.length) h += '<div class="sc-hm-empty">' + (q ? 'No match' : (tab === 'fav' ? 'No favorites yet' : 'No boards yet. Tap +')) + '</div>';
        h += '</div>';
        h += '<div class="sc-hm-plus" id="hmPlusMenu" style="display:' + (menuOpen ? 'flex' : 'none') + '"><button data-p="new">＋ New Board</button><button data-p="open">'+(window.SC_ico||(()=>''))('open')+' Open File</button><button data-p="fld">'+(window.SC_ico||(()=>''))('folder')+' New Folder</button></div>';
        h += '<button class="sc-hm-fab" id="hmPlus">' + (menuOpen ? '✕' : '＋') + '</button>';
        h += navHtml();
        root.innerHTML = h;
        items.forEach((b, i) => { const t = root.querySelector('[data-th="' + i + '"]'); if (t) t.appendChild(thumb(b.d)); });
        const $ = s => root.querySelector(s);
        const bk = $('#hmBack'); if (bk) bk.onclick = () => { inFolder = null; render(); };
        { const lg = $('#hmLang'); if (lg) lg.onclick = e => { e.stopPropagation(); const old = document.getElementById('scLangMenu'); if (old) { old.remove(); return; } const r = lg.getBoundingClientRect(), m = document.createElement('div'); m.id = 'scLangMenu'; m.setAttribute('data-no-i18n', '1'); m.style.cssText = 'position:fixed;z-index:99999;right:8px;top:' + (r.bottom + 4) + 'px;background:#161b22;color:#e6edf3;border:1px solid #5f788f;border-radius:10px;padding:4px;min-width:150px;box-shadow:0 8px 24px rgba(0,0,0,.6)'; const cur = window.SC_lang(); (window.SC_LANGS || [['en', 'English']]).forEach(L => { const b = document.createElement('button'); b.textContent = (L[0] === cur ? '✓ ' : '') + L[1]; b.style.cssText = 'display:block;width:100%;min-height:40px;text-align:left;background:transparent;border:0;color:inherit;font-size:15px;padding:0 10px'; b.onclick = ev => { ev.stopPropagation(); m.remove(); window.SC_setLang(L[0]); try { cmdPrompt.innerText = 'LANGUAGE: ' + L[1]; } catch (_) { } setTimeout(render, 150); }; m.appendChild(b); }); document.body.appendChild(m); const away = ev => { if (!m.contains(ev.target) && ev.target !== lg) { m.remove(); document.removeEventListener('mousedown', away, true); document.removeEventListener('touchstart', away, true); } }; document.addEventListener('mousedown', away, true); document.addEventListener('touchstart', away, true); }; }
        $('#hmFile').onclick = () => fileMenu();
        // v286 (Main 04:06): the message follows what the check actually did. "You have the latest version" is said ONLY
        // when the live version file was read and matched; a failed or offline check says so instead.
        $('#hmUpd').onclick = async () => {
            let res = '';
            try { if (window.SC_checkFresh) res = await window.SC_checkFresh(); } catch (_) { res = 'fail'; }
            await new Promise(r => setTimeout(r, 1500));
            if (window.SC_updAvail) { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) { } if (window.SC_updateNow) SC_updateNow({force:true}); else location.reload(); return; }
            if (!window.SC_toast) return;
            const st = res || window.SC_updCheck || '';
            const arUI = !!(window.SC_lang && SC_lang() === 'ar');
            if (st === 'ok') { SC_toast((window.SC_t ? window.SC_t('You have the latest version') : 'You have the latest version') + ' (' + (window.SC_VERSION || '') + ')', 4000); return; }
            if (st === 'busy') return;
            // v292 (Main 05:47): the release feed failing with the network up is not a connection problem - say only that
            // the check could not be done; the connection hint stays for the offline case.
            if (st === 'offline') SC_toast(arUI ? 'Could not check for updates - check your connection\nتعذر فحص التحديث، تأكد من الاتصال' : 'Could not check for updates - check your connection', 5000);
            else SC_toast(arUI ? 'Could not check for updates\nتعذر الفحص' : 'Could not check for updates', 5000);
        };
        $('#hmView').onclick = () => { view = view === 'list' ? 'grid' : 'list'; render(); };
        $('#hmSet').onclick = () => { if (window.SC_openSettingsPage) SC_openSettingsPage(); };
        root.querySelectorAll('.sc-hm-tab').forEach(x => x.onclick = () => { filesMode = false; tab = x.dataset.t; inFolder = null; render(); });
        const qi = $('#hmQ'); qi.oninput = () => { q = qi.value; const pos = qi.selectionStart; render(); const n = $('#hmQ'); n.focus(); n.setSelectionRange(pos, pos); };
        root.querySelectorAll('.sc-hm-card[data-i]').forEach(c => c.onclick = e => { if (e.target.closest('.sc-hm-dots')) return; enter(items[+c.dataset.i].name); });
        root.querySelectorAll('.sc-hm-dots[data-m]').forEach(c => c.onclick = e => { e.stopPropagation(); cardMenu(items[+c.dataset.m]); });
        root.querySelectorAll('.sc-hm-card.fld').forEach(c => c.onclick = e => { if (e.target.closest('.sc-hm-dots')) return; inFolder = c.dataset.f; render(); });
        root.querySelectorAll('.sc-hm-dots[data-fm]').forEach(c => c.onclick = e => { e.stopPropagation(); folderMenu(c.dataset.fm); });
        $('#hmPlus').onclick = () => { menuOpen = !menuOpen; render(); };
        root.querySelectorAll('#hmPlusMenu button, .sc-hm-fa button').forEach(x => x.onclick = () => {
            menuOpen = false; const p = x.dataset.p;
            if (p === 'new') newBoard(); else if (p === 'fld') newFolder();
            else if (p === 'imp') newBoard(() => { if (window.SC_openFile) window.SC_openFile(); });
            else if (p === 'open') { if (window.SC_openFile) window.SC_openFile(); }
            render();
        });
        bindNav();
    }
    function show() {
        if (!ok()) return; build();
        try { const st = window.SC_dwg.store(), cd = st.current && st.list[st.current]; if (st.current && !(window.SC_cntMismatch === st.current && !window.SC_dirty) && !(cd && ((cd.entities || []).length || cd.big) && !(typeof entities !== 'undefined' && entities.length))) window.SC_dwg.saveCurrent(st.current); } catch (e) {}
        if (window.SC_dockClose) window.SC_dockClose();
        menuOpen = false; render(); root.style.display = 'flex'; document.body.classList.add('sc-home-on'); try { if (window.SC_applyHomeLook) window.SC_applyHomeLook(); } catch (e) {}
    }
    function hide() { if (root) root.style.display = 'none'; document.body.classList.remove('sc-home-on'); }
    window.SC_showHome = show; window.SC_hideHome = hide;
    window.SC_homeVisible = () => !!(root && root.style.display === 'flex');
    window.SC_homeBack = () => { if (!root || root.style.display !== 'flex') return false; if (menuOpen) { menuOpen = false; render(); return true; } if (inFolder) { inFolder = null; render(); return true; } if (q) { q = ''; render(); return true; } if (tab !== 'recent') { tab = 'recent'; render(); return true; } return false; };
    function addHomeBtn() {
        const d = document.getElementById('scDock'); if (!d || d.querySelector('.sc-dk-home')) return;
        const b = document.createElement('button'); b.className = 'sc-dk sc-dk-home';
        b.innerHTML = '<span class="sc-dk-ic">🏠</span><span class="sc-dk-lb">Home</span><span class="sc-dk-ar">الرئيسية</span>';
        b.onclick = show; d.insertBefore(b, d.firstChild);
        /* v3283 (Main 03:45): in Arabic the label pass translates .sc-dk-lb to «الرئيسية» while .sc-dk-ar already
           carries the same word, so the key read «الرئيسيةالرئيسية». The second copy is hidden; no size changes. */
        try {
            var _hid = function () {
                if ((document.documentElement.getAttribute('data-sc-lang') || '') !== 'ar') return;
                var lb = b.querySelector('.sc-dk-lb'), ar = b.querySelector('.sc-dk-ar');
                if (!lb || !ar) return;
                var txt = (lb.textContent || '').trim();
                if (/[\u0600-\u06FF]/.test(txt)) { ar.style.display = 'none'; } else { ar.style.display = ''; }
            };
            setTimeout(_hid, 120); setTimeout(_hid, 900); setTimeout(_hid, 2500);
        } catch (_) { }
    }
    const saveView = () => { try { sessionStorage.setItem('sc_view', root && root.style.display === 'flex' ? 'home' : 'board'); } catch (e) { } };
    window.addEventListener('pagehide', saveView); document.addEventListener('visibilitychange', saveView);
    window.addEventListener('load', () => {
        setTimeout(addHomeBtn, 1900);
        // Home ALWAYS opens on launch (waits for the app + splash to be ready, then shows once).
        let tries = 0; const _rs = window.SC_resume === 'home'; const iv = setInterval(() => {
            tries++; const sp = document.getElementById('scSplash') || document.querySelector('[id*=plash]');
            const splashUp = sp && getComputedStyle(sp).display !== 'none';
            if (window.SC_homeShown || tries > 40) { clearInterval(iv); return; }
            if (!prefOn()) { clearInterval(iv); return; }
            if (ok() && tries >= (_rs ? 1 : 2)) { clearInterval(iv); window.SC_homeShown = 1; if (window.SC_resume === 'board') return; show(); }
        }, _rs ? 80 : 300);
    });
})();
