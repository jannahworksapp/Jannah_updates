// Main 20:03 item 14: the Side Rail / Folder Sheet choices were hidden while the bottom Dock is on. Choosing one now turns the Dock off (and says so) so the choice shows.
window.SC_pickLayout = function (v) {
    try {
        if (typeof window.SC_applyUiMode === 'function') window.SC_applyUiMode(v);
        if ((v === 'rail' || v === 'folders') && document.body.classList.contains('sc-dock')) {
            const p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}'); p.dock = false; localStorage.setItem('SC_UserPrefs', JSON.stringify(p));
            if (window.SC_dockSync) window.SC_dockSync();
            if (window.SC_toast) window.SC_toast('Bottom dock turned off so the ' + (v === 'rail' ? 'side rail' : 'folder sheet') + ' shows. Turn it on again in Settings > Dock.', 6000, 'تم إيقاف الشريط السفلي ليظهر التخطيط المختار. يمكن تشغيله من الإعدادات.');
        }
    } catch (_) {}
};
// ============================================================================
// StakeCAD Survey - SETTINGS & HELP MODULE (js/settings.js)
// ADDITIVE module: changes nothing unless the user opens SETTINGS and picks
// options. All formulas and tool behavior stay untouched. Personal choices
// are saved on the device (localStorage 'SC_UserPrefs') and re-applied on
// every start, on top of the owner's config/settings.json defaults.
// ============================================================================
(function () {
    const PREFS_KEY = 'SC_UserPrefs';

    function readPrefs() {
        try { const o = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; }
    }
    function writePrefs(p) {
        try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
    }

    function currentTheme() {
        if (document.body.classList.contains('sc-theme-light')) return 'light';
        if (document.body.classList.contains('sc-theme-contrast')) return 'contrast';
        return 'dark';
    }
    function applyTheme(t) {
        document.body.classList.toggle('sc-theme-light', t === 'light');
        document.body.classList.toggle('sc-theme-contrast', t === 'contrast');
    }

    function applyPrefs(p) {
        if (!p) return;
        if (Number.isInteger(p.precision) && p.precision >= 0 && p.precision <= 6) {
            PRECISION = p.precision;
            const btn = document.getElementById('btnPrec');
            if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
        }
        if (p.coordSys && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(p.coordSys)) {
            activeCoordSys = p.coordSys;
        }
        if (p.snap && typeof snapConfig !== 'undefined') {
            Object.assign(snapConfig, p.snap);
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
            const st = document.getElementById('snapStatus');
            if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        }
        if (typeof p.showLabels === 'boolean') {
            showLabels = p.showLabels;
        }
        if (p.txtMode === 'auto' || p.txtMode === 'fixed') txtMode = p.txtMode;
        try { localStorage.setItem('sc_mig195t', '1'); } catch (_) {} // v273: the old one-time reset of Fixed Pixels to Auto ran on the first reload and undid the user's own choice
        if (typeof p.txtH === 'number' && p.txtH > 0 && p.txtH <= 1000) txtHeightM = p.txtH;
        if (typeof p.txtDeclutter === 'boolean') txtDeclutter = p.txtDeclutter;
        if (p.theme) applyTheme(p.theme);
        if (p.uiMode && typeof window.SC_applyUiMode === 'function') window.SC_applyUiMode(p.uiMode);
        applyDisplayPrefs(p);
        if (typeof render === 'function') render();
    }

    // Re-apply personal prefs after the owner's config finishes loading
    window.addEventListener('load', () => {
        const p = readPrefs();
        if (!Object.keys(p).length) return;
        applyPrefs(p);
        setTimeout(() => applyPrefs(readPrefs()), 1500);
    });

    // ---------------- SETTINGS SCREEN ----------------
    function chipRow(options, isOn, onPick) {
        // v273: isOn gets the option itself (every caller reads o.v) and the row gets its id, so bindChips finds it
        return '<div class="sc-chips"' + (typeof onPick === 'string' && onPick ? ' id="' + onPick + '"' : '') + '>' + options.map(o =>
            '<button class="sc-chip' + (isOn(o) ? ' on' : '') + '" data-v="' + o.v + '">' + o.t + '</button>'
        ).join('') + '</div>';
    }

    function bindChips(containerId, onPick) {
        const c = document.getElementById(containerId);
        if (!c) return;
        c.querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { onPick(b.getAttribute('data-v')); openSettingsModal(); };
        });
    }

    function openSettingsModal() {
        closeDropdowns();
        const p = readPrefs();
        const theme = currentTheme();

        let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);

        const snapDefs = [
            { k: 'enabled', t: 'SNAP ON/OFF' }, { k: 'node', t: 'Node' }, { k: 'end', t: 'Endpoint' },
            { k: 'mid', t: 'Midpoint' }, { k: 'cen', t: 'Center' }, { k: 'int', t: 'Intersection' }
        ];

        const html =
            '<div class="m-row"><button class="m-btn ok" id="scSetDrawer">OPEN FULL SETTINGS PANEL</button></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Units &amp; Precision</div>' +
            chipRow([1, 2, 3, 4, 5, 6].map(n => ({ v: n, t: '0.' + '0'.repeat(n - 1) + (n === 1 ? '' : '') + '0 m'.replace('0 m', 'm') })), o => o.v === PRECISION, null) +
            '<div class="sc-note">Decimal places shown for coordinates, distances and areas. Display only - calculations keep full precision.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Coordinate System (Egypt UTM)</div>' +
            '<select id="scSetSys">' + sysOpts + '</select>' +
            '<div class="sc-note">Used for GPS conversion and Google Earth (KML) export.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Auto-Snap</div>' +
            chipRow(snapDefs.map(s => ({ v: s.k, t: s.t })), o => snapConfig[o.v] !== false, null) +
            '<div class="sc-note">Which points the crosshair jumps to while drawing.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Display</div>' +
            chipRow([{ v: 'labels', t: 'Point Labels' }], () => showLabels, null) +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'dark', t: 'Dark' }, { v: 'contrast', t: 'High Contrast' }], o => o.v === theme, null) +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'rail', t: 'Side Rail' }, { v: 'folders', t: 'Folder Sheet' }, { v: 'classic', t: 'Classic Tabs' }], o => o.v === (document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic')), null) +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'auto', t: 'Text Auto-Scale' }, { v: 'fixed', t: 'Fixed Pixels' }], o => o.v === txtMode, 'scSetTxtMode') +
            '<div style="height:8px;"></div>' +
            chipRow([1, 2, 3.5, 5, 10].map(h => ({ v: h, t: h + 'm text' })), o => Math.abs(o.v - txtHeightM) < 1e-9, 'scSetTxtH') +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'decl', t: 'Declutter Labels' }], () => txtDeclutter, 'scSetTxtDecl') +
            '<div class="sc-note">Theme restyles menus and panels. Interface: side rail (vertical buttons), folder sheet (one COMMANDS button) or classic top tabs. Text Auto-Scale: annotations grow/shrink with zoom at the chosen meter height; Declutter hides overlapping labels when zoomed out.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Data &amp; Backup</div>' +
            '<div class="m-row"><button class="m-btn blue" id="scSetSave">Save Project</button>' +
            '<button class="m-btn blue" id="scSetFile">Save .scad File</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scSetImport">Import File</button>' +
            '<button class="m-btn red" id="scSetNew">New Project</button></div>' +
            '<div class="sc-note" id="scSetBk"></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">About</div><div class="m-row"><button class="m-btn" style="background:#30363d;" id="scSetLic">Licenses &amp; Notices</button></div></div>' +

            '<div class="m-row"><button class="m-btn ok" id="scSetSavePrefs">SAVE AS MY DEFAULTS</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scSetReset">Reset To App Defaults</button>' +
            '<button class="m-btn red" onclick="closeModal()">Close</button></div>';

        showModal('Settings', html);

        // fix precision chips labels (0.m / 0.0m style was awkward above; set clean labels)
        const sec1 = document.querySelectorAll('.sc-set-section')[0].querySelector('.sc-chips');
        const labels = ['0m', '0.0m', '0.00m', '0.000m', '0.0000m', '0.00000m', '0.000000m'];
        sec1.querySelectorAll('.sc-chip').forEach((b, i) => { b.innerText = labels[i + 1]; });

        bindChips(null, null); // no-op guard

        // precision chips
        sec1.querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => {
                PRECISION = parseInt(b.getAttribute('data-v'), 10); setPref('precision', PRECISION);
                const btn = document.getElementById('btnPrec');
                if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
                render();
                openSettingsModal();
            };
        });
        // coord system
        document.getElementById('scSetSys').onchange = e => { activeCoordSys = e.target.value; setPref('coordSys', activeCoordSys); };
        // snap chips
        const sec3 = document.querySelectorAll('.sc-set-section')[2].querySelector('.sc-chips');
        sec3.querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => {
                const k = b.getAttribute('data-v');
                if (k === 'enabled') { snapConfig.enabled = snapConfig.enabled === false ? true : false; }
                else { snapConfig.enabled = true; snapConfig[k] = snapConfig[k] === false ? true : false; }
                if (typeof populateSnapMenu === 'function') populateSnapMenu();
                const st = document.getElementById('snapStatus');
                if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
                setPref('snap', Object.assign({}, snapConfig));
                openSettingsModal();
            };
        });
        // display chips: labels + theme
        const sec4 = document.querySelectorAll('.sc-set-section')[3].querySelectorAll('.sc-chips');
        sec4[0].querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { showLabels = !showLabels; setPref('showLabels', showLabels); render(); openSettingsModal(); };
        });
        sec4[1].querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { applyTheme(b.getAttribute('data-v')); setPref('theme', b.getAttribute('data-v')); openSettingsModal(); };
        });
        sec4[2].querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { window.SC_pickLayout(b.getAttribute('data-v')); setPref('uiMode', b.getAttribute('data-v')); openSettingsModal(); };
        });
        bindChips('scSetTxtMode', v => { txtMode = v; setPref('txtMode', v); render(); });
        bindChips('scSetTxtH', v => { txtHeightM = parseFloat(v); setPref('txtH', txtHeightM); render(); });
        bindChips('scSetTxtDecl', () => { txtDeclutter = !txtDeclutter; setPref('txtDeclutter', txtDeclutter); render(); });
        // data & backup
        const bk = localStorage.getItem('SurveyCAD_Backup');
        document.getElementById('scSetBk').innerText = bk ? ('Device backup: ' + (JSON.parse(bk).entities || []).length + ((JSON.parse(bk).entities || []).length === 1 ? ' item' : ' items') + ' saved.') : 'No project saved on this device yet.';
        document.getElementById('scSetSave').onclick = () => { saveProjectLocal(); };
        document.getElementById('scSetFile').onclick = () => { closeModal(); saveProjectAsFile(); };
        document.getElementById('scSetImport').onclick = () => { closeModal(); openDynamicModal('import'); };
        document.getElementById('scSetNew').onclick = () => { closeModal(); newProject(); };
        // save / reset defaults
        document.getElementById('scSetSavePrefs').onclick = () => {
            writePrefs({
                precision: PRECISION,
                coordSys: activeCoordSys,
                snap: Object.assign({}, snapConfig),
                showLabels: showLabels,
                theme: currentTheme(),
                uiMode: document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic'),
                txtMode: txtMode,
                txtH: txtHeightM,
                txtDeclutter: txtDeclutter
            });
            cmdPrompt.innerText = 'YOUR DEFAULTS SAVED ON THIS DEVICE';
            openSettingsModal();
        };
        document.getElementById('scSetReset').onclick = () => {
            localStorage.removeItem(PREFS_KEY);
            window.location.reload();
        };
        document.getElementById('scSetDrawer').onclick = () => { closeModal(); openDrawer(); };
        // v56: one command = one place. These repeat commands that live on the board / dock, so they are not shown here.
        try {
            const secs = Array.from(document.querySelectorAll('.sc-set-section'));
            const rows = secs[3] ? Array.from(secs[3].querySelectorAll('.sc-chips')) : [];
            [secs[0], secs[1], secs[2], secs[4]].forEach(x => { if (x) x.remove(); });
            [rows[0], rows[1]].forEach(r => { if (r) { const sp = r.nextElementSibling; r.remove(); if (sp && sp.tagName === 'DIV' && !sp.className && sp.style.height) sp.remove(); } });
        } catch (_) {}
    }
    modalHandlers.set('settings', openSettingsModal);

    // ---------------- SIDE SETTINGS DRAWER ----------------
    // Persistent slide-out panel on the right edge, from below the title bar to
    // above the bottom prompt bar, so the canvas and its controls stay usable.
    // Every change applies live AND is saved on the device immediately.
    // Sections collapse; named presets save/apply whole configurations.
    let drawerEl = null;
    let autoSaveTimer = null;

    const BUILTIN_PRESETS = {
        'Field (Bright Sun)': { theme: 'contrast', bright: 115, contrast: 115, lineScale: 1.5, gridOn: true, gridColor: '#30363d', bg: '' },
        'Office (Dark)': { theme: 'dark', bright: 100, contrast: 100, lineScale: 1, gridOn: true, gridColor: '', bg: '' },
    };

    function setPref(k, v) { const p = readPrefs(); p[k] = v; writePrefs(p); }
    window.SC_setPref = setPref; window.setPref = setPref; // v273: one place for every setting (labels.js, precise.js, commands call it)

    window.SC_getDisplay = function () { const p = readPrefs(); return { theme: currentTheme(), bright: p.bright != null ? p.bright : 100, contrast: p.contrast != null ? p.contrast : 100 }; };
    window.SC_setDisplay = function (k, v) { if (k === 'theme') { applyTheme(v); setPref('theme', v); } else { setPref(k, v); applyDisplayPrefs(readPrefs()); } };
    function applyDisplayPrefs(p) {
        if (!p) return;
        try { if (window.SC_applyHomeLook) window.SC_applyHomeLook(); } catch (_) {}
        const cv = document.getElementById('cadCanvas');
        if (cv) {
            const b = (typeof p.bright === 'number' ? p.bright : 100) / 100;
            const c = (typeof p.contrast === 'number' ? p.contrast : 100) / 100;
            cv.style.filter = (b === 1 && c === 1) ? '' : 'brightness(' + b + ') contrast(' + c + ')';
        }
        window.SC_grid = { on: p.gridOn !== false, color: p.gridColor || '', bg: p.bg || '' };
        window.SC_lineScale = (typeof p.lineScale === 'number' && p.lineScale > 0) ? p.lineScale : 1;
        applyAutosave(typeof p.autoSaveMin === 'number' ? p.autoSaveMin : 0);
    }

    function applyAutosave(min) {
        if (autoSaveTimer) { clearInterval(autoSaveTimer); autoSaveTimer = null; }
        if (false) { // v173: autosave removed
            autoSaveTimer = setInterval(() => {
                try {
                    if (entities.length && typeof saveProjectLocal === 'function') {
                        saveProjectLocal();
                        const cp = document.getElementById('cmdPrompt');
                        if (cp) cp.innerText = 'AUTO-SAVED ON DEVICE (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')';
                    }
                } catch (e) {}
            }, min * 60000);
        }
    }

    function applyPreset(name) {
        const custom = (readPrefs().presets || {});
        const base = BUILTIN_PRESETS[name] || custom[name];
        if (!base) return;
        const p = Object.assign(readPrefs(), base);
        writePrefs(p);
        if (base.theme) applyTheme(base.theme);
        if (base.txtMode) txtMode = base.txtMode;
        if (typeof base.txtH === 'number') txtHeightM = base.txtH;
        if (typeof base.txtDeclutter === 'boolean') txtDeclutter = base.txtDeclutter;
        if (typeof base.showLabels === 'boolean') showLabels = base.showLabels;
        if (Number.isInteger(base.precision)) { PRECISION = base.precision; const b = document.getElementById('btnPrec'); if (b) b.innerText = (0).toFixed(PRECISION) + 'm'; }
        if (base.uiMode && typeof window.SC_applyUiMode === 'function') window.SC_applyUiMode(base.uiMode);
        applyDisplayPrefs(p);
        if (typeof render === 'function') render();
    }

    function saveCurrentAsPreset(name) {
        const p = readPrefs();
        const custom = p.presets || {};
        custom[name] = {
            theme: currentTheme(), bright: p.bright != null ? p.bright : 100, contrast: p.contrast != null ? p.contrast : 100,
            lineScale: window.SC_lineScale || 1, gridOn: !window.SC_grid || window.SC_grid.on !== false,
            gridColor: (window.SC_grid && window.SC_grid.color) || '', bg: (window.SC_grid && window.SC_grid.bg) || '',
            txtMode: txtMode, txtH: txtHeightM, txtDeclutter: txtDeclutter, showLabels: showLabels,
            precision: PRECISION, angleFmt: p.angleFmt || 'dec',
            uiMode: document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic')
        };
        setPref('presets', custom);
    }

    function drawerChips(options, isOn, k) {
        return '<div class="sc-chips">' + options.map(o =>
            '<button class="sc-chip' + (isOn(o.v) ? ' on' : '') + '" data-k="' + k + '" data-v="' + o.v + '">' + o.t + '</button>'
        ).join('') + '</div>';
    }
    function swatchRow(colors, cur, k) {
        return '<div class="sc-swatches">' + colors.map(c =>
            '<button class="sc-sw' + ((cur || '') === c.v ? ' on' : '') + '" data-k="' + k + '" data-v="' + c.v + '" title="' + c.t + '" style="background:' + (c.v || 'var(--sc-bg)') + '">' + (c.v ? '' : 'A') + '</button>'
        ).join('') + '</div>';
    }

    const DRAWER_SECTIONS = [
        {
            key: 'presets', title: 'Presets',
            note: 'One tap loads a whole configuration. Save your own with SAVE CURRENT.'
        },
        { key: 'display', title: 'Display & Screen', note: 'Applies live on the canvas. Brightness/contrast help in direct sun.' },
        { key: 'text', title: 'Text & Labels', note: '' },
        { key: 'layout', title: 'Interface Layout', note: '' },
        { key: 'savedata', title: 'Save & Data', note: '' },
        { key: 'selftest', title: 'Self-Test', note: 'Starts every board command and reports green / red. It checks that each command responds without an error. Numbers are checked by separate hard-number tests.' }
    ];

    function drawerSectionBody(key) {
        const p = readPrefs();
        if (key === 'presets') {
            const custom = p.presets || {};
            const names = Object.keys(BUILTIN_PRESETS).concat(Object.keys(custom));
            return drawerChips(names.map(n => ({ v: n, t: n })), () => false, 'preset') +
                (Object.keys(custom).length ? '<div class="sc-note">Delete a custom preset: ' + Object.keys(custom).map(n => '<button class="sc-chip" data-delpreset="' + n + '">✕ ' + n + '</button>').join(' ') + '</div>' : '') +
                '<div class="m-row"><button class="m-btn ok" id="scDrwSavePreset">SAVE CURRENT AS PRESET</button></div>';
        }
        if (key === 'display') {
            const theme = currentTheme();
            return '<div class="sc-drw-lbl">Canvas Background</div>' +
                swatchRow([{ v: '', t: 'App default' }, { v: '#000000', t: 'Black' }, { v: '#ffffff', t: 'White' }, { v: '#0d1b2a', t: 'Night blue' }, { v: '#f4ecd8', t: 'Paper' }, { v: '#0f2a1d', t: 'Dark green' }], p.bg || '', 'bg') +
                '<div class="sc-drw-lbl">Grid</div>' +
                drawerChips([{ v: '1', t: 'Grid ON' }, { v: '0', t: 'Grid OFF' }], v => (p.gridOn !== false) === (v === '1'), 'gridOn') +
                swatchRow([{ v: '', t: 'Theme default' }, { v: '#30363d', t: 'Gray' }, { v: '#264a7a', t: 'Blue' }, { v: '#b8c0c8', t: 'Light gray' }, { v: '#3d2b1f', t: 'Brown' }], p.gridColor || '', 'gridColor') +
                '<div class="sc-drw-lbl">Line Weight</div>' +
                drawerChips([{ v: '0.75', t: 'Thin' }, { v: '1', t: 'Normal' }, { v: '1.5', t: 'Bold' }, { v: '2', t: 'Heavy' }, { v: '3', t: 'X-Heavy' }], v => Math.abs(parseFloat(v) - (p.lineScale || 1)) < 1e-9, 'lineScale');
        }
        if (key === 'text') {
            return '<div class="sc-drw-lbl">Text Size Mode</div>' +
                drawerChips([{ v: 'auto', t: 'Auto-Scale (m)' }, { v: 'fixed', t: 'Fixed Pixels' }], v => v === txtMode, 'txtMode') +
                drawerChips([1, 2, 3.5, 5, 10].map(h => ({ v: h, t: h + 'm' })), v => Math.abs(v - txtHeightM) < 1e-9, 'txtH') +
                drawerChips([{ v: 'decl', t: 'Declutter Labels' }], () => txtDeclutter, 'decl');
        }
        if (key === 'units') {
            const plabels = ['0m', '0.0m', '0.00m', '0.000m', '0.0000m', '0.00000m', '0.000000m'];
            return '<div class="sc-drw-lbl">Decimals</div>' +
                drawerChips([0, 1, 2, 3, 4, 5, 6].map(n => ({ v: n, t: plabels[n] })), v => v === PRECISION, 'precision') +
                '<div class="sc-drw-lbl">Angle Format (field modules)</div>' +
                drawerChips([{ v: 'dec', t: 'Decimal °' }, { v: 'dms', t: 'D°M\'S"' }], v => v === (p.angleFmt || 'dec'), 'angleFmt');
        }
        if (key === 'snap') {
            const defs = [
                { k: 'enabled', t: 'SNAP ON/OFF' }, { k: 'node', t: 'Node' }, { k: 'end', t: 'Endpoint' },
                { k: 'mid', t: 'Midpoint' }, { k: 'cen', t: 'Center' }, { k: 'int', t: 'Intersection' }
            ];
            return drawerChips(defs.map(s => ({ v: s.k, t: s.t })), v => snapConfig[v] !== false, 'snap');
        }
        if (key === 'coordsys') {
            const cz = (typeof window.SC_listCustomZones === 'function') ? window.SC_listCustomZones() : {};
            const del = Object.keys(cz).map(k =>
                '<button class="sc-chip" data-delzone="' + k + '">✕ ' + cz[k].name + '</button>').join(' ');
            return '<select id="scDrwSys">' + window.SC_zoneOptsHtml(activeCoordSys) + '</select>' +
                '<div class="m-row"><button class="m-btn blue" id="scDrwAddZone">+ ADD CUSTOM ZONE</button></div>' +
                (del ? '<div class="sc-note">Your custom zones (tap ✕ to delete): ' + del + '</div>' : '') +
                '<div class="sc-note">Custom zones project GPS (WGS 84) lat/lon onto the chosen ellipsoid with your parameters. No datum shift is applied - if the local datum differs from WGS 84, expect an offset of up to a few hundred meters from official grid values.</div>';
        }
        if (key === 'layout') {
            const cur = document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic');
            return drawerChips([{ v: 'rail', t: 'Side Rail' }, { v: 'folders', t: 'Folder Sheet' }, { v: 'classic', t: 'Classic Tabs' }], v => v === cur, 'uiMode') +
                '<div class="sc-drw-lbl">Menus</div>' +
                drawerChips([{ v: '0', t: 'Auto-close after command' }, { v: '1', t: 'Keep menus open' }], v => (!!p.keepPanels) === (v === '1'), 'keepPanels') +
                '<div class="sc-note">Default: a menu closes after you pick a command. Pin any menu with its 📌 button, or switch keep-open ON here.</div>';
        }
        if (key === 'gps') {
            const g = (typeof window.SC_gpsGetOpts === 'function') ? window.SC_gpsGetOpts() : { autoSec: 0, minAcc: 0 };
            return '<div class="sc-drw-lbl">Auto-record every</div>' +
                drawerChips([{ v: '0', t: 'Off' }, { v: '5', t: '5s' }, { v: '10', t: '10s' }, { v: '30', t: '30s' }, { v: '60', t: '60s' }], v => parseInt(v, 10) === (g.autoSec || 0), 'gpsAuto') +
                '<div class="sc-drw-lbl">Minimum accuracy</div>' +
                drawerChips([{ v: '0', t: 'Any' }, { v: '5', t: '5m' }, { v: '10', t: '10m' }, { v: '20', t: '20m' }], v => parseInt(v, 10) === (g.minAcc || 0), 'gpsAcc');
        }
        if (key === 'selftest') {
            return '<div class="m-row"><button class="m-btn" id="scSelfRun">Run Self-Test</button></div>' + (window.SC_selfLast ? '<div class="sc-note">Last run: ' + window.SC_selfLast + '</div>' : '');
        }
        if (key === 'savedata') {
            const bk = localStorage.getItem('SurveyCAD_Backup');
            return '<div class="sc-drw-lbl">Ask me to save every</div>' + drawerChips([{ v: '0', t: 'Off' }, { v: '2', t: '2 min' }, { v: '5', t: '5 min' }, { v: '10', t: '10 min' }], v => parseInt(v, 10) === (window.SC_saveAskMin ? SC_saveAskMin() : 5), 'autoSaveMin') +
                '<div class="sc-note">Nothing is saved without your tap. Emergency copy goes to a separate recovery slot only.</div>' +
                '<div class="sc-note" id="scDrwBk">' + (bk ? 'Device backup: ' + (JSON.parse(bk).entities || []).length + ((JSON.parse(bk).entities || []).length === 1 ? ' item' : ' items') + ' saved.' : 'No project saved on this device yet.') + '</div>' +
                '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scDrwReset">Reset To App Defaults</button></div>';
        }
        return '';
    }

    function renderDrawer(keepScroll) {
        if (!drawerEl) return;
        const body = drawerEl.querySelector('.sc-drw-body');
        const st = keepScroll ? body.scrollTop : 0;
        const collapsed = readPrefs().drawerCollapsed || {};
        body.innerHTML = DRAWER_SECTIONS.map(s =>
            '<div class="sc-drw-sec' + (collapsed[s.key] ? ' closed' : '') + '" data-sec="' + s.key + '">' +
            '<div class="sc-drw-sec-h"><span>' + s.title + '</span><span class="sc-drw-arrow">' + (collapsed[s.key] ? '▸' : '▾') + '</span></div>' +
            '<div class="sc-drw-sec-b">' + drawerSectionBody(s.key) + (s.note ? '<div class="sc-note">' + s.note + '</div>' : '') + '</div></div>'
        ).join('');
        // v274 (Main 14:24): these stay English in Arabic mode (owner's list); everything else in the drawer is translated by the language dictionary
        { const KEEP = ['Grid ON', 'Grid OFF', 'Line Weight', 'Thin', 'Normal', 'Bold', 'Heavy', 'X-Heavy', 'Text Size Mode', 'Auto-Scale (m)', 'Fixed Pixels', '1m', '2m', '3.5m', '5m', '10m', 'Declutter Labels', 'Off', '2 min', '5 min', '10 min', 'Field (Bright Sun)', 'Office (Dark)'];
          body.querySelectorAll('.sc-chip,.sc-drw-lbl').forEach(e => { if (KEEP.indexOf((e.textContent || '').trim()) >= 0) e.setAttribute('data-no-i18n', '1'); }); }
        body.scrollTop = st;
        bindDrawer();
    }

    function bindDrawer() {
        const body = drawerEl.querySelector('.sc-drw-body');
        body.querySelectorAll('.sc-drw-sec-h').forEach(h => {
            h.onclick = () => {
                const k = h.parentElement.getAttribute('data-sec');
                const c = readPrefs().drawerCollapsed || {};
                c[k] = !c[k]; setPref('drawerCollapsed', c); renderDrawer(true);
            };
        });
        body.querySelectorAll('.sc-chip[data-k]').forEach(b => {
            b.onclick = () => { drawerChip(b.getAttribute('data-k'), b.getAttribute('data-v')); };
        });
        body.querySelectorAll('.sc-sw[data-k]').forEach(b => {
            b.onclick = () => { setPref(b.getAttribute('data-k'), b.getAttribute('data-v')); applyDisplayPrefs(readPrefs()); render(); renderDrawer(true); };
        });
        body.querySelectorAll('[data-delpreset]').forEach(b => {
            b.onclick = () => {
                const p = readPrefs(); const custom = p.presets || {};
                delete custom[b.getAttribute('data-delpreset')];
                setPref('presets', custom); renderDrawer(true);
            };
        });
        const sp = document.getElementById('scDrwSavePreset');
        if (sp) sp.onclick = async () => {
            const name = await SC_ask('Preset name:', '');
            if (name && name.trim()) { saveCurrentAsPreset(name.trim()); renderDrawer(true); }
        };
        const br = document.getElementById('scDrwBright');
        if (br) {
            br.oninput = () => { document.getElementById('scDrwBVal').innerText = br.value + '%'; setPref('bright', parseInt(br.value, 10)); applyDisplayPrefs(readPrefs()); };
        }
        const cr = document.getElementById('scDrwContrast');
        if (cr) {
            cr.oninput = () => { document.getElementById('scDrwCVal').innerText = cr.value + '%'; setPref('contrast', parseInt(cr.value, 10)); applyDisplayPrefs(readPrefs()); };
        }
        const sys = document.getElementById('scDrwSys');
        if (sys) sys.onchange = e => { activeCoordSys = e.target.value; setPref('coordSys', activeCoordSys); };
        body.querySelectorAll('[data-delzone]').forEach(b => {
            b.onclick = async () => {
                if (!(await SC_confirm('Delete custom zone "' + b.getAttribute('data-delzone') + '"?'))) return;
                window.SC_deleteCustomZone(b.getAttribute('data-delzone'));
                renderDrawer(true);
            };
        });
        const az = document.getElementById('scDrwAddZone');
        if (az) az.onclick = () => openCustomZoneForm();
        const sd = document.getElementById('scDrwSave'); if (sd) sd.onclick = () => saveProjectLocal();
        const sf = document.getElementById('scDrwFile'); if (sf) sf.onclick = () => { closeDrawer(); saveProjectAsFile(); };
        const si = document.getElementById('scDrwImport'); if (si) si.onclick = () => { closeDrawer(); openDynamicModal('import'); };
        const sn = document.getElementById('scDrwNew'); if (sn) sn.onclick = () => { closeDrawer(); newProject(); };
        const sr = document.getElementById('scDrwReset'); if (sr) sr.onclick = () => { localStorage.removeItem(PREFS_KEY); window.location.reload(); };
    }

    function drawerChip(k, v) {
        if (k === 'preset') { applyPreset(v); renderDrawer(true); return; }
        if (k === 'theme') { applyTheme(v); setPref('theme', v); render(); }
        else if (k === 'uiMode') { window.SC_pickLayout(v); setPref('uiMode', v); }
        else if (k === 'precision') { PRECISION = parseInt(v, 10); const b = document.getElementById('btnPrec'); if (b) b.innerText = (0).toFixed(PRECISION) + 'm'; setPref('precision', PRECISION); render(); }
        else if (k === 'angleFmt') { setPref('angleFmt', v); }
        else if (k === 'labels') { showLabels = !showLabels; setPref('showLabels', showLabels); render(); }
        else if (k === 'txtMode') { txtMode = v; setPref('txtMode', v); render(); }
        else if (k === 'txtH') { txtHeightM = parseFloat(v); setPref('txtH', txtHeightM); render(); }
        else if (k === 'decl') { txtDeclutter = !txtDeclutter; setPref('txtDeclutter', txtDeclutter); render(); }
        else if (k === 'snap') {
            if (v === 'enabled') snapConfig.enabled = snapConfig.enabled === false ? true : false;
            else { snapConfig.enabled = true; snapConfig[v] = snapConfig[v] === false ? true : false; }
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
            const st = document.getElementById('snapStatus');
            if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
            setPref('snap', Object.assign({}, snapConfig));
        }
        else if (k === 'gridOn') { setPref('gridOn', v === '1'); applyDisplayPrefs(readPrefs()); render(); }
        else if (k === 'lineScale') { setPref('lineScale', parseFloat(v)); applyDisplayPrefs(readPrefs()); render(); }
        else if (k === 'gpsAuto') { if (typeof window.SC_gpsSetAuto === 'function') window.SC_gpsSetAuto(parseInt(v, 10)); }
        else if (k === 'gpsAcc') { if (typeof window.SC_gpsSetMinAcc === 'function') window.SC_gpsSetMinAcc(parseInt(v, 10)); }
        else if (k === 'autoSaveMin') { try { localStorage.setItem('sc_saveask', String(parseInt(v, 10))); } catch (_) {} setPref('autoSaveMin', parseInt(v, 10)); applyAutosave(parseInt(v, 10)); }
        else if (k === 'keepPanels') { setPref('keepPanels', v === '1'); }
        renderDrawer(true);
    }

    // ---------------- CUSTOM ZONE FORM ----------------
    function openCustomZoneForm() {
        let datOpts = '';
        Object.keys(window.SC_DATUMS).forEach(k => { datOpts += '<option value="' + k + '">' + window.SC_DATUMS[k].name + '</option>'; });
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Zone Definition (Transverse Mercator)</div>' +
            '<input id="scCzName" placeholder="Zone name (e.g. My Site Grid)">' +
            '<input id="scCzLon0" type="number" step="any" placeholder="Central meridian ° (e.g. 33)">' +
            '<input id="scCzLat0" type="number" step="any" placeholder="Latitude of origin ° (usually 0)" value="0">' +
            '<input id="scCzFe" type="number" step="any" placeholder="False easting m (e.g. 500000)" value="500000">' +
            '<input id="scCzFn" type="number" step="any" placeholder="False northing m (usually 0)" value="0">' +
            '<input id="scCzK0" type="number" step="any" placeholder="Scale factor (0.9996 UTM / 1 local)" value="0.9996">' +
            '<select id="scCzDatum">' + datOpts + '</select></div>' +
            '<div class="sc-note">The projection math is the same verified engine as the built-in zones. No datum shift to/from WGS 84.</div>' +
            '<div class="m-row"><button class="m-btn ok" id="scCzSave">ADD ZONE</button>' +
            '<button class="m-btn red" onclick="closeModal()">Cancel</button></div>';
        showModal('Add Custom Zone', html);
        document.getElementById('scCzSave').onclick = () => {
            const name = document.getElementById('scCzName').value.trim();
            const lon0 = parseFloat(document.getElementById('scCzLon0').value);
            const lat0 = parseFloat(document.getElementById('scCzLat0').value) || 0;
            const fe = parseFloat(document.getElementById('scCzFe').value) || 0;
            const fn = parseFloat(document.getElementById('scCzFn').value) || 0;
            const k0 = parseFloat(document.getElementById('scCzK0').value);
            const datum = document.getElementById('scCzDatum').value;
            if (!name) { alert('Enter a zone name.'); return; }
            if (isNaN(lon0) || lon0 < -180 || lon0 > 180) { alert('Central meridian must be between -180 and 180.'); return; }
            if (isNaN(k0) || k0 <= 0 || k0 > 2) { alert('Scale factor must be between 0 and 2.'); return; }
            const key = window.SC_addCustomZone({ name, lon0, lat0, fe, fn, k0, datum });
            activeCoordSys = key; setPref('coordSys', key);
            closeModal();
            cmdPrompt.innerText = 'CUSTOM ZONE ADDED: ' + name;
            renderDrawer(true);
        };
    }

    function openDrawer() {
        if (!drawerEl) {
            drawerEl = document.createElement('div');
            drawerEl.id = 'scDrawer';
            drawerEl.innerHTML = '<div class="sc-drw-head"><span>⚙️ SETTINGS</span>' +
                '<button class="sc-cmd-close" id="scDrwClose">✕</button></div><div class="sc-drw-body"></div>';
            document.body.appendChild(drawerEl);
            document.getElementById('scDrwClose').onclick = closeDrawer;
        }
        renderDrawer();
        drawerEl.style.display = 'flex';
    }
    function closeDrawer() { if (drawerEl) drawerEl.style.display = 'none'; }
    window.SC_openDrawer = openDrawer;
    window.SC_closeDrawer = closeDrawer;
    window.SC_applyPreset = applyPreset;
    window.SC_applyDisplayPrefs = applyDisplayPrefs;

    // ---------------- HELP / GUIDE ----------------
    function openHelpModal() {
        closeDropdowns();
        const sec = (t, d) => '<div class="sc-help-sec"><b>' + t + '</b><div>' + d + '</div></div>';
        const html =
            sec('Top Buttons', 'IMPORT: bring in points (CSV, TXT, Leica GSI, Sokkia SDR, KML, DXF, .scad project). EXPORT: save your work as CSV, DXF (AutoCAD), KML (Google Earth), GSI or SDR. DATA: point table, GPS, save/new project. LAYERS: organize items into levels. ALL: zoom to fit everything. 0.000m: tap to change decimals.') +
            sec('DRAW Menu', 'Every tool tells you each step in the yellow strip at the bottom (example: LINE [1/2] then [2/2]). Tap FINISH to end a polyline, CANCEL to exit a tool.') +
            sec('SNAP Menu', 'Controls what the crosshair jumps to: point, endpoint, midpoint, center, intersection. Green = active.') +
            sec('MEASURE Menu', 'Distances (2D/3D), chainage, 3-point angle, areas by picking corners or by tapping a closed shape. Results show in meters and Egyptian units (feddan, kirat, sahm).') +
            sec('COGO Menu', 'Stakeout by azimuth/angle/delta/offset, station &amp; offset, divide line, intersections, resection, Z interpolation. Modal tools ask for numbers; screen tools ask you to tap points.') +
            sec('EDIT Menu', 'Move, modify point E/N/Z, trim, extend, delete, hide labels, undo/redo.') +
            sec('GPS (DATA Menu)', 'Live GPS works offline using the phone sensor. Start it, wait for the accuracy reading, then Record GPS Pt. Needs location permission.') +
            sec('Saving', 'DATA &gt; Save keeps the project on this device and it comes back automatically next time. Save As (.scad) makes a file you can send by WhatsApp and import anywhere.') +
            sec('Settings', 'SETTINGS button: precision, coordinate system, snap, labels, theme, backup. Tap SAVE AS MY DEFAULTS to keep your choices on this device.') +
            '<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>';
        showModal('Guide - Every Button and Step', html);
    }
    modalHandlers.set('help', openHelpModal);
})();

/* v154: Settings > About > Licenses & Notices */
(function () {
    const TXT = [
        ['JannahCAD', 'Eng. Mohamed Saeed Hammad. Application code is the author\'s own work.'],
        ['DWG reader: cadkit (WebAssembly)', 'Copyright 2026 TNYCL. MIT OR Apache-2.0. Source: https://github.com/TNYCL/cadkit . Used to open .dwg files.'],
        ['DWG backup reader: LibreDWG (libredwg-web, WebAssembly)', 'Licensed under GNU GPL v3. Copyright Free Software Foundation, LibreDWG contributors, and MLight Lee (libredwg-web). Source: https://github.com/LibreDWG/libredwg and https://github.com/mlightcad/libredwg-web . License text: https://www.gnu.org/licenses/gpl-3.0.html . Used only to open .dwg files, loaded on demand.'],
        ['Fonts', 'No font files are bundled. Text uses the fonts already installed on the device.'],
        ['Trademarks', 'AutoCAD, DWG and DXF are trademarks of Autodesk, Inc. Leica, Sokkia, Topcon and other brand or format names are trademarks of their owners. JannahCAD is not affiliated with, endorsed by or sponsored by any of them. Names are used only to describe file formats and compatibility.'],
        ['Quran verses and Hadith', 'Arabic text of the Quran and the Sunnah only. No translation is included.'],
        ['Maps and coordinates', 'No map tiles, imagery or online services are bundled. The "open in Google Maps" action opens a standard link in the user\'s own browser. Coordinate conversion uses public geodetic formulas (WGS84, UTM).']
    ];
    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('#scSetLic'); if (!b) return;
        const o = document.createElement('div'); o.id = 'scLicBox';
        o.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:14px;';
        const c = document.createElement('div'); c.style.cssText = 'background:#161b22;color:#e6edf3;border:1px solid #30363d;border-radius:12px;max-width:520px;width:100%;max-height:85vh;overflow:auto;padding:14px;font:13px/1.5 system-ui,sans-serif;direction:ltr;';
        TXT.forEach(t => { const h = document.createElement('div'); h.style.cssText = 'font-weight:700;color:#7ee0a0;margin-top:10px'; h.textContent = t[0]; const p = document.createElement('div'); p.style.cssText = 'color:#c9d1d9;word-break:break-word'; p.textContent = t[1]; c.appendChild(h); c.appendChild(p); });
        const x = document.createElement('button'); x.className = 'm-btn'; x.textContent = 'Close'; x.style.cssText = 'margin-top:14px;width:100%'; x.onclick = () => o.remove(); c.appendChild(x);
        o.appendChild(c); o.onclick = ev => { if (ev.target === o) o.remove(); }; document.body.appendChild(o);
    });
})();
