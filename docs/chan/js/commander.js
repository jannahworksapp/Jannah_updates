// ============================================================================
// SurveyCAD Pro - COMMAND FOLDERS (js/commander.js)
// ADDITIVE module. A folder-style command tree replaces on-screen command
// tabs (classic tabs stay available: SETTINGS > Display > Interface).
// No existing tool, formula or behavior is modified: every row calls the
// original functions (activateTool, modal handlers, GPS functions).
//
// Folders: Draw (with Edit + Snap inside), Measure, COGO, GPS & Location
// (zone + options), Import/Export, Data & Layers, Settings & Help.
// ============================================================================
(function () {
    const GPS_OPTS_KEY = 'SC_GpsOpts';
    let gpsOpts = { minAcc: 0, autoSec: 0 };
    try { Object.assign(gpsOpts, JSON.parse(localStorage.getItem(GPS_OPTS_KEY) || '{}')); } catch (e) {}
    function saveGpsOpts() { try { localStorage.setItem(GPS_OPTS_KEY, JSON.stringify(gpsOpts)); } catch (e) {} }

    let autoTimer = null;
    function gpsAutoTick() {
        if (!gpsOpts.autoSec || !liveGpsPos) return;
        if (gpsOpts.minAcc && (liveGpsPos.rawAcc || liveGpsPos.acc) > gpsOpts.minAcc) return; // v284 (Main): sensor accuracy, not the average
        recordGpsPoint();
    }
    function applyAutoTimer() {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
        if (gpsOpts.autoSec > 0) autoTimer = setInterval(gpsAutoTick, gpsOpts.autoSec * 1000);
    }
    applyAutoTimer();
    window.SC_gpsSetAuto = sec => { gpsOpts.autoSec = sec; saveGpsOpts(); applyAutoTimer(); };
    window.SC_gpsSetMinAcc = m => { gpsOpts.minAcc = m; saveGpsOpts(); };
    window.SC_gpsGetOpts = () => Object.assign({}, gpsOpts);

    // ---------------- UI MODE (rail vs folders vs classic tabs) ----------------
    function applyUiMode(mode) {
        document.body.classList.toggle('sc-folders', mode === 'folders');
        document.body.classList.toggle('sc-rail', mode === 'rail' || (mode !== 'classic' && mode !== 'folders' && mode !== 'off'));
        if (mode === 'classic') { document.body.classList.remove('sc-folders', 'sc-rail'); }
        syncRailVisibility();
    }
    window.SC_applyUiMode = applyUiMode;
    function currentUiMode() {
        if (document.body.classList.contains('sc-rail')) return 'rail';
        return document.body.classList.contains('sc-folders') ? 'folders' : 'classic';
    }
    window.addEventListener('load', () => {
        let p = {};
        try { p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}') || {}; } catch (e) {}
        if (typeof p !== 'object') p = {};
        applyUiMode(p.uiMode || 'rail');
        setTimeout(() => {
            try { applyUiMode((JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}')).uiMode || 'rail'); } catch (e) {}
        }, 1600);
    });

    // ---------------- PANEL ----------------
    let navStack = [];
    let panel = null;

    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

    // ---------------- RUN-ONCE / REPEAT manager ----------------
    // Every folder command runs ONCE by default: when it completes (produces
    // an entity/tag or its modal closes) the tool is ended with a clear DONE
    // state. Tapping the row's repeat chip runs it in REPEAT mode instead:
    // the command re-arms after each completion, with a visible indicator bar
    // and a STOP button. Cancelling (CANCEL / Pan) also stops the repeat.
    let watchTimer = null;
    let repState = null;
    let repBar = null;

    function outSig() {
        return (typeof entities !== 'undefined' ? entities.length : 0) + '|' +
               (typeof idTags !== 'undefined' ? idTags.length : 0);
    }
    function modalOpenNow() {
        const m = document.getElementById('universalModal');
        return !!(m && m.style.display === 'block');
    }
    function hideRepBar() { if (repBar) repBar.style.display = 'none'; }
    function stopWatch() { if (watchTimer) { clearInterval(watchTimer); watchTimer = null; } repState = null; hideRepBar(); }
    /* v3342 (Main 06:33): a dialog closed by its own control is a cancel. The launch watcher that would write
       "DONE: <command>" over the bar is stopped from here, so the resting line the close restores stays put. */
    window.SC_stopLaunchWatch = function () { try { stopWatch(); } catch (_) { } };
    function showRepBar(title) {
        if (!repBar) {
            repBar = document.createElement('div');
            repBar.id = 'scRepBar';
            repBar.innerHTML = '<span class="sc-rep-tx"></span><button class="sc-rep-stop">■ STOP</button>';
            document.body.appendChild(repBar);
            repBar.querySelector('.sc-rep-stop').onclick = () => { const t = repState ? repState.title : ''; stopWatch(); if (typeof setPanMode === 'function') setPanMode(); cmdPrompt.innerText = 'REPEAT STOPPED' + (t ? ': ' + t : ''); };
        }
        repBar.querySelector('.sc-rep-tx').innerText = '↻ REPEAT: ' + title;
        repBar.style.display = 'flex';
    }

    function launch(title, run, mode) {
        stopWatch();
        window.SC_lastCmd = { title, run };
        // Menus auto-close after a command runs (correction).
        // They stay open only if the flyout is pinned (✏️) or the optional
        // "keep panels open" setting is ON (both default OFF).
        if (currentUiMode() === 'rail') {
            if (panel) panel.style.display = 'none';
            let keep = false;
            try { keep = !!(JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}').keepPanels); } catch (e) {}
            if (!flyPinned && !keep) closeFlyout();
        } else closePanel();
        repState = { title, run, mode, baseline: outSig(), modalSeen: false, prompt0: (typeof cmdPrompt !== 'undefined' ? cmdPrompt.innerText : '') };
        if (mode === 'repeat') showRepBar(title);
        run();
        watchTimer = setInterval(() => {
            if (!repState) { stopWatch(); return; }
            const sig = outSig();
            const armedNow = !!activeTool && activeTool !== 'pan' && activeTool !== 'select';
            if (armedNow) repState.armedEver = true;
            if (modalOpenNow()) { repState.modalSeen = true; return; }
            const _resting = (typeof SC_isResting === 'function') ? SC_isResting() : activeTool === 'pan';
            // A modal that armed a drawing tool (e.g. Point > Pick on Screen) must NOT be ended when it closes.
            if (repState.modalSeen) { repState.modalSeen = false; if (_resting) { finishCycle(); return; } }
            if (_resting) {
                if (sig !== repState.baseline) finishCycle();
                else stopWatch(); // instant command done, or cancelled with no output
                return;
            }
            // v170 (AutoCAD): a drawing command that is still armed keeps running; it ends only by Esc / Cancel / FINISH.
            if (armedNow) { repState.baseline = sig; return; }
            if (sig !== repState.baseline) finishCycle();
        }, 300);
    }
    function finishCycle() {
        if (!repState) return;
        if (repState.mode === 'once') {
            const _rested = (typeof SC_isResting === 'function') ? SC_isResting() : activeTool === 'pan';
            if (!_rested && typeof setPanMode === 'function') setPanMode();
            // Keep the command's own result message (e.g. 'JOIN DONE: 2 item(s) into 1 polyline(s)');
            // stamp DONE only when the command left the prompt untouched.
            if (typeof cmdPrompt !== 'undefined' && cmdPrompt.innerText === repState.prompt0) cmdPrompt.innerText = 'DONE: ' + repState.title;
            stopWatch();
        } else {
            const rs = repState;
            repState = { title: rs.title, run: rs.run, mode: 'repeat', baseline: outSig(), modalSeen: false };
            rs.run();
        }
    }

    function rowHtml(icon, title, desc, idx, isCmd) {
        return '<div class="sc-cmd-row" data-idx="' + idx + '">' +
            '<span class="sc-cmd-ic">' + SC_ic(icon, title) + '</span>' +
            '<span class="sc-cmd-tx"><b>' + esc(title) + '</b>' + (desc ? '<i>' + esc(desc) + '</i>' : '') + '</span>' +
            (isCmd ? '<span class="sc-rep-btn" data-rep="' + idx + '" title="Run repeatedly / تكرار">»</span>' : '<span class="sc-cmd-ar">›</span>') + '</div>';
    }

    function tree() {
        const T = [];
        const cmd = (icon, title, desc, run) => ({ kind: 'cmd', icon, title, desc, run });
        const folder = (icon, title, desc, children) => ({ kind: 'folder', icon, title, desc, children });
        const custom = (icon, title, desc, renderFn) => ({ kind: 'custom', icon, title, desc, renderFn });

        T.push(folder('✏️', 'Draw', 'Points, lines, shapes - Edit & Snap inside', [
            cmd('📍', 'Point (Pick / E,N,Z)', 'By tap or by typing coordinates', () => openUnifiedPointChoice()),
            cmd('📏', 'Line (2-Pts / Snap)', 'Tap start then end', () => activateTool('line', 'LINE [1/2]: Pick START point or Snap')),
            cmd('〰️', 'Polyline', 'Tap points then FINISH', () => activateTool('pline', 'POLYLINE: Pick points then tap FINISH')),
            cmd('▭', 'Rectangle (2-Pts)', 'Two opposite corners', () => activateTool('rect', 'RECT [1/2]: Pick 1st corner')),
            cmd('◱', 'Rotated Rect (3-Pts)', 'Base line then width', () => activateTool('rotRect', 'ROT-RECT [1/3]: Pick Base Start')),
            cmd('◯', 'Circle (Center+R)', 'Center then radius point', () => activateTool('circle', 'CIRCLE [1/2]: Pick CENTER point')),
            cmd('◯', 'Circle (2-Pts Dia)', 'Two diameter points', () => activateTool('circle2p', 'CIRCLE-DIA [1/2]: Pick 1st Diameter Pt')),
            cmd('◠', 'Arc (3-Pts)', 'Start, pass point, end', () => activateTool('arc3p', 'ARC [1/3]: Pick Start Point')),
            cmd('↔️', 'Offset (Parallel)', 'Tap near a line', () => activateTool('offset', 'OFFSET: Tap near a Line to offset')),
            cmd('↗️', 'Leader Note', 'Arrow with text', () => activateTool('leader', 'LEADER [1/2]: Pick Arrow Tip Point')),
            folder('🅣', 'Text', 'Arabic or English text, font, height', [
                cmd('🅣', 'Text (Arabic / English)', 'Pick a point, type, choose language and font', () => activateTool('drawTextAr', 'TEXT: Pick position on screen')),
                cmd('🅣', 'Text Along Line (2-Pts)', 'Text rotated to follow a line', () => activateTool('textLine', 'TEXT-LINE [1/2]: Pick start of text baseline')),
                cmd('Aa', 'Text Style (font / height)', 'Default font and height', () => window.SC_textStyleDialog())
            ]),
            folder('📝', 'Edit', 'Move, copy, rotate, mirror, scale, modify, trim, extend, delete, undo', [
                cmd('🖐️', 'Pan / Move View', 'Back to navigation', () => setPanMode()),
                cmd('↔️', 'Move Item', 'Drag an item to a new place', () => activateTool('moveItem', 'MOVE [1/3]: Tap near item to move')),
                cmd('⧉', 'Copy', 'Copy selected items to a new place', () => window.SC_selOp('selCopy', 'COPY: tap BASE point', 'COPY')),
                cmd('↻', 'Rotate', 'Rotate selected items about a base point', () => window.SC_selOp('selRotate', 'ROTATE [1/3]: tap BASE (center) point', 'ROTATE')),
                cmd('⇆', 'Mirror', 'Mirror selected items about a line', () => window.SC_selOp('selMirror', 'MIRROR [1/2]: tap 1ST mirror-line point', 'MIRROR')),
                cmd('⤡', 'Scale', 'Scale selected items about a base point', () => window.SC_selOp('selScale', 'SCALE [1/3]: tap BASE point', 'SCALE')),
                cmd('✎', 'Modify Point (E,N,Z)', 'Edit coordinates of a point', () => activateTool('modPoint', 'MODIFY: Tap near a Point to edit')),
                cmd('⛓', 'Join', 'Join lines and open polylines whose ends touch into one polyline', () => window.SC_joinCmd()),
                cmd('✂️', 'Trim Line', 'Cut part of a line', () => activateTool('trimLine', 'TRIM: Tap line segment part to trim')),
                cmd('⤢', 'Extend Line', 'Stretch a line end', () => activateTool('extendLine', 'EXTEND: Tap near line end to extend')),
                cmd('🔢', 'Precision (decimals)', 'Decimals shown for E/N, distances, areas: tap to cycle 0-6 (display only)', () => { cyclePrecision(); const m = 'Precision: ' + PRECISION + ' decimals (display only)'; try { cmdPrompt.innerText = m; if (typeof toast === 'function') toast(m); } catch (e) {} }),
                cmd('🏷️', 'Toggle Labels', 'Show/hide point names', () => { showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); }),
                cmd('↩️', 'Undo', 'Step back', () => undo()),
                cmd('🗑️', 'Delete Item / ID Tag', 'Remove items', () => activateTool('delete', 'DELETE: Tap near item or ID tag')),
                cmd('↪️', 'Redo', 'Step forward', () => redo())
            ]),
            folder('🧲', 'Snap', 'What the crosshair jumps to', [
                { kind: 'snap' }
            ])
        ]));
        T.push(folder('📐', 'Measure', 'Distances, angles', [
            cmd('📏', '2D Dist & Azimuth', 'Flat distance + direction', () => activateTool('dist2d', '2D DIST [1/2]: Pick 1st Point')),
            cmd('📏', '3D Slope Dist & %', 'With height difference', () => activateTool('dist3d', '3D DIST [1/2]: Pick 1st Point')),
            cmd('⛓️', 'Chainage (Cumul)', 'Running distance along points', () => activateTool('chainage', 'CHAINAGE: Pick points then tap FINISH')),
            cmd('∠', 'Angle (3-Pts DMS)', 'Point - corner - point', () => activateTool('angle3', 'ANGLE [1/3]: Pick 1st Leg Point')),
            cmd('⊥', 'Perp Dist to Line', 'Point to line distance', () => activateTool('perpDist', 'PERP DIST [1/3]: Pick Line Start'))
        ]));
        T.push((() => {
            const hd = cmd('⬚', 'Height / Depth: ' + (window.SC_areaH ? window.SC_areaH + ' m' : 'OFF'), 'Optional: adds Volume = Area x Height to area results', () => {
                window.SC_askNum('Height / Depth (m), negative = cut, 0 = off / الارتفاع أو العمق (م)، القيمة السالبة = قطع، 0 = إيقاف', String(window.SC_areaH || 0), { min: -100000, max: 100000 }).then(v => { if (v != null) { window.SC_areaH = (isFinite(+v) && +v !== 0) ? +v : null; if (window.SC_dockRefresh) window.SC_dockRefresh(); } });
            });
            hd.keep = true;
            return folder('⬠', 'Area & Volume', 'Areas, parcels, volumes and quantities', [
                cmd('⬠', 'Pick Points', 'Pick corners, then FINISH', () => window.SC_areaStart('areaPts')),
                cmd('⬠', 'Boundary', 'Tap a closed shape', () => window.SC_areaStart('areaBound')),
                cmd('⬠', 'Multiple Parcels', 'Per parcel details and the total', () => window.SC_areaStart('areaMulti')),
                cmd('⬠', 'Area of Selected', 'Total of the selected closed shapes', () => window.SC_areaSelected()),
                cmd('⬠', 'Subtract Areas', 'Outer parcel minus holes', () => window.SC_areaStart('areaSub')),
                cmd('⬠', 'Area by Coordinates', 'Type or paste E N corners', () => window.SC_areaCoords()),
                cmd('📋', 'Parcel Table', 'All closed shapes with areas, save CSV', () => window.SC_parcelTable()),
                hd,
                cmd('⛰️', 'Grid Volumes', 'Cut/fill, shrink & swell', () => SC_openGridVol()),
                cmd('📊', 'End Area Volumes', 'Volume between cross-sections', () => window.SC_endAreaVol())
            ]);
        })());
        T.push(folder('🧭', 'COGO', 'Stakeout, offsets, intersections', [
            cmd('🎯', 'Stakeout (Az & Dist)', 'Type azimuth and distance', () => openStakeoutAzModal()),
            cmd('🎯', 'Stakeout (Angle & Dist)', 'From a station point', () => activateTool('soAngDist', 'SO-ANG [1/2]: Pick Station Point')),
            cmd('🎯', 'Stakeout (Delta dE,dN)', 'Type coordinate shifts', () => openStakeoutDeltaModal()),
            cmd('🎯', 'Stakeout (Offset 2-Pts)', 'Offset from a reference line', () => activateTool('soOff2Pt', 'SO-OFF [1/2]: Pick Reference P1')),
            cmd('🎯', 'Stakeout (Line Sta/Off)', 'Station & offset on a line', () => activateTool('soLineSta', 'SO-LINE: Tap near Reference Line')),
            cmd('📍', 'Offset by Interval (Sta)', 'Points every N meters', () => activateTool('offInterval', 'INTERVAL: Tap near Line to stake')),
            cmd('📍', 'Offset by Target Area', 'Split to reach an area', () => activateTool('offArea', 'AREA-OFF: Tap Base Line')),
            cmd('⊥', 'Perp Drop Pt on Line', 'Project a point on a line', () => activateTool('perpDrop', 'DROP-PT [1/3]: Pick Line Start')),
            cmd('❓', 'Station & Offset Query', 'Ask sta/off of any tap', () => activateTool('staOff', 'STA/OFF [1/3]: Pick Line Start')),
            cmd('➗', 'Divide Line (Equal)', 'Equal segments', () => activateTool('divide', 'DIVIDE: Tap Line to divide')),
            cmd('✖️', 'Line-Line Intersect', 'Where two lines meet', () => activateTool('extInt', 'INTERSECT [1/4]: Pick Line 1 Start')),
            cmd('📐', '2-Point Resection', 'Free station from 2 points', () => openResectionModal()),
            cmd('🏔️', 'Z-Interpolate', 'Height between two points', () => activateTool('zInterp', 'Z-INTERP [1/3]: Pick 1st Known Z Pt'))
        ]));
        T.push(folder('📊', 'Field Modules', 'Traverse, leveling, volumes, converter', [
            cmd('🧮', 'Traverse', 'Legs + azimuths, Bowditch, 1:N, area', () => SC_openTraverse()),
            cmd('📏', 'Leveling', 'Rise & fall booking with checks', () => SC_openLeveling()),
            cmd('🌐', 'Coord Converter', 'Lat/Lon <-> UTM, AUTO zone, Earth link', () => SC_openCoordConv())
        ]));
        T.push(folder('🛰️', 'GPS & Location', 'Zone, live GPS, record, options', [
            { kind: 'gps' }
        ]));
        T.push(folder('📂', 'Import / Export', 'All formats in and out', [
            cmd('📂', 'Open File / فتح ملف', 'Pick a DXF, CSV, TXT, SDR, PNT, project', () => { if (window.SC_openFile) window.SC_openFile(); }),
            cmd('📥', 'Import File', 'CSV, TXT, GSI, SDR, KML, DXF, .scad', () => openDynamicModal('import')),
            cmd('📋', 'Import Text (Paste)', 'Paste points from WhatsApp', () => { openDynamicModal('import'); }),
            cmd('🖼', 'Import from image (OCR)', 'Read a point table from a screenshot or photo, review, then add', () => window.SC_openOcr()),
            cmd('🌍', 'Export Google Earth (.KML)', 'For Earth / Maps.me', () => { openDynamicModal('export'); }),
            cmd('📊', 'Export Excel (.CSV)', 'Point table', () => { openDynamicModal('export'); }),
            cmd('📐', 'Export AutoCAD (.DXF)', 'CAD drawing', () => { openDynamicModal('export'); }),
            cmd('📟', 'Export Leica (.GSI)', 'Leica instruments', () => { openDynamicModal('export'); }),
            cmd('📟', 'Export Sokkia (.SDR)', 'Sokkia instruments', () => { openDynamicModal('export'); }),
            cmd('💾', 'Save Project File (.scad)', 'Full project to share', () => saveProjectAsFile())
        ]));
        T.push(folder('🗂️', 'Data & Layers', 'Point table, levels, project', [
            cmd('📂', 'Open File / فتح ملف', 'Pick a DXF, CSV, TXT, SDR, PNT, project', () => { if (window.SC_openFile) window.SC_openFile(); }),
            cmd('📋', 'Point Table (DATA)', 'All points, GPS, save, new', () => openDynamicModal('data')),
            cmd('🗂️', 'Layers & Selection', 'Levels, colors, visibility', () => openDynamicModal('layers')),
            cmd('🧹', 'Clear ID labels / مسح تسميات ID', 'Remove all ID POINT text labels', () => window.SC_clearIdLabels && window.SC_clearIdLabels()),
            cmd('↩️', 'Restore last good state / استعادة آخر حالة سليمة', 'Back to before the last risky operation (memory only)', () => window.SC_restoreGood && window.SC_restoreGood()),
            cmd('💾', 'Save Project (Device)', 'Auto-restored next time', () => saveProjectLocal()),
            cmd('🔍', 'Check Duplicates', 'Find doubled points', () => checkDuplicates()),
            cmd('🆕', 'New Project', 'Clear everything', () => newProject())
        ]));
        T.push(folder('⚙️', 'Settings & Help', 'Options, themes, guide', [
            cmd('⚙️', 'Settings', 'Full settings panel (display, units, save, presets)', () => { if (typeof window.SC_openDrawer === 'function') window.SC_openDrawer(); else openDynamicModal('settings'); }),
            cmd('📱', 'Android App (APK) / تطبيق أندرويد', 'Appears in Open with + Share', () => { window.open('app.html', '_blank'); }),
            cmd('🛰️', 'GPS Test', 'Permission, error code, last fix', () => { if (window.SC_openGpsTest) window.SC_openGpsTest(); }),
            cmd('❔', 'Guide (HELP)', 'Every button and step', () => openDynamicModal('help')),
            cmd('🔀', 'Interface: Classic Tabs', 'Switch back to top menus', () => {
                let p = {}; try { p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}'); } catch (e) {}
                p.uiMode = 'classic'; localStorage.setItem('SC_UserPrefs', JSON.stringify(p));
                applyUiMode('classic');
            })
        ]));
        { const dI = T.findIndex(n => n.title === 'Draw'); if (dI >= 0) { const ei = T[dI].children.findIndex(n => n.kind === 'folder' && n.title === 'Edit'); if (ei >= 0) { const ed = T[dI].children.splice(ei, 1)[0]; T.splice(dI + 1, 0, ed); } } }
        // App commands (open/import/export/save/new, settings, help) live on Home and in Settings, not on the board.
        for (let i = T.length - 1; i >= 0; i--) {
            if (T[i].title === 'Import / Export' || T[i].title === 'Settings & Help') T.splice(i, 1);
            else if (T[i].title === 'Data & Layers') { T[i].children = T[i].children.filter(n => /Point Table|Layers & Selection|Check Duplicates|Restore last good|Clear ID labels/.test(n.title)); }
        }
        return T;
    }

    function currentNodes() {
        let nodes = tree();
        navStack.forEach(i => { nodes = nodes[i].children; });
        return nodes;
    }
    function crumbs() {
        if (!navStack.length) return 'COMMANDS';
        let nodes = tree();
        const names = [];
        navStack.forEach(i => { names.push(nodes[i].title); nodes = nodes[i].children; });
        return 'COMMANDS / ' + names.join(' / ');
    }

    function renderPanel() {
        const nodes = currentNodes();
        let html = '<div class="sc-cmd-head">' +
            (navStack.length ? '<button class="sc-cmd-back" id="scCmdBack">‹ BACK</button>' : '') +
            '<span class="sc-cmd-path">' + esc(crumbs()) + '</span>' +
            '<button class="sc-cmd-close" id="scCmdClose">✕</button></div><div class="sc-cmd-list">';
        nodes.forEach((n, i) => {
            if (n.kind === 'folder') html += rowHtml(n.icon, n.title, n.desc, i, false);
            else if (n.kind === 'cmd') html += rowHtml(n.icon, n.title, n.desc, i, true);
            else if (n.kind === 'snap') html += '<div id="scCmdSnap"></div>';
            else if (n.kind === 'gps') html += '<div id="scCmdGps"></div>';
        });
        html += '</div>';
        panel.innerHTML = html;

        document.getElementById('scCmdClose').onclick = closePanel;
        const back = document.getElementById('scCmdBack');
        if (back) back.onclick = () => { navStack.pop(); renderPanel(); };
        panel.querySelectorAll('.sc-cmd-row').forEach(r => {
            r.onclick = () => {
                const n = nodes[parseInt(r.getAttribute('data-idx'), 10)];
                if (n.kind === 'folder') { navStack.push(parseInt(r.getAttribute('data-idx'), 10)); renderPanel(); }
                else if (n.kind === 'cmd') { launch(n.title, n.run, 'once'); }
            };
        });
        panel.querySelectorAll('.sc-rep-btn').forEach(b => {
            b.onclick = e => {
                e.stopPropagation();
                const n = nodes[parseInt(b.getAttribute('data-rep'), 10)];
                if (n && n.kind === 'cmd') launch(n.title, n.run, 'repeat');
            };
        });
        const snapHost = document.getElementById('scCmdSnap');
        if (snapHost) renderSnapRows(snapHost);
        const gpsHost = document.getElementById('scCmdGps');
        if (gpsHost) renderGpsRows(gpsHost);
    }

    function renderSnapRows(host) {
        const defs = [
            { k: 'enabled', t: 'Auto-Snap Master', d: 'All snapping on/off' },
            { k: 'node', t: 'Node (Point)', d: 'Jump to points' },
            { k: 'end', t: 'Endpoint', d: 'Line/segment ends' },
            { k: 'mid', t: 'Midpoint', d: 'Middle of segments' },
            { k: 'cen', t: 'Center', d: 'Circle/arc centers' },
            { k: 'int', t: 'Intersection', d: 'Where lines cross' }
        ];
        host.innerHTML = defs.map(x =>
            '<div class="sc-cmd-row sc-snap-row" data-k="' + x.k + '"><span class="sc-cmd-ic">🧲</span>' +
            '<span class="sc-cmd-tx"><b>' + x.t + '</b><i>' + x.d + '</i></span>' +
            '<span class="sc-snap-state ' + (snapConfig[x.k] !== false ? 'on' : '') + '">' + (snapConfig[x.k] !== false ? 'ON' : 'OFF') + '</span></div>'
        ).join('');
        host.querySelectorAll('.sc-snap-row').forEach(r => {
            r.onclick = () => {
                const k = r.getAttribute('data-k');
                if (k === 'enabled') snapConfig.enabled = snapConfig.enabled === false ? true : false;
                else { snapConfig.enabled = true; snapConfig[k] = snapConfig[k] === false ? true : false; }
                if (typeof populateSnapMenu === 'function') populateSnapMenu();
                const st = document.getElementById('snapStatus');
                if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
                renderPanel();
            };
        });
    }

    function renderGpsRows(host) {
        let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);
        const status = (typeof gpsWatchId !== 'undefined' && gpsWatchId !== null)
            ? (liveGpsPos ? ('<div>🟢 LIVE &nbsp;±' + liveGpsPos.acc.toFixed(1) + ' m</div><div style="display:flex;justify-content:space-between;font-family:monospace;margin-top:4px"><span>E</span><span>' + liveGpsPos.e.toFixed(3) + '</span></div><div style="display:flex;justify-content:space-between;font-family:monospace"><span>N</span><span>' + liveGpsPos.n.toFixed(3) + '</span></div>')
                          : '🟡 ACQUIRING SATELLITES...')
            : '⚫ GPS OFF';
        const chip = (cur, vals, prefix) => '<div class="sc-chips">' + vals.map(v =>
            '<button class="sc-chip sc-gps-chip' + (cur === v ? ' on' : '') + '" data-v="' + v + '" data-p="' + prefix + '">' +
            (v === 0 ? 'OFF' : (prefix === 'acc' ? '±' + v + 'm' : v + 's')) + '</button>').join('') + '</div>';

        host.innerHTML =
            '<div class="sc-gps-box">' +
            '<div class="sc-gps-status">' + status + '</div>' +
            '<label class="sc-gps-lbl">Map Zone (UTM)</label><select id="scGpsZone">' + sysOpts + '</select>' +
            '<div class="m-row">' +
            '<button class="m-btn ok" id="scGpsToggle">' + ((typeof gpsWatchId !== 'undefined' && gpsWatchId !== null) ? 'STOP GPS' : 'START GPS') + '</button>' +
            '<button class="m-btn blue" id="scGpsRec">RECORD POINT</button>' +
            '</div>' +
            '<div class="m-row"><button class="m-btn" id="scGpsTest" style="min-height:48px;">GPS TEST / اختبار GPS</button></div>' +
            '<label class="sc-gps-lbl">Min accuracy to record (filter weak fixes)</label>' + chip(gpsOpts.minAcc, [0, 2, 5, 10, 20], 'acc') +
            '<label class="sc-gps-lbl">Auto-record every (track mode)</label>' + chip(gpsOpts.autoSec, [0, 5, 10, 30, 60], 'sec') +
            '<div class="sc-note">Live GPS works fully offline using the phone sensor. Recorded points are converted to the selected UTM zone.</div>' +
            '</div>';

        document.getElementById('scGpsZone').onchange = e => { activeCoordSys = e.target.value; cmdPrompt.innerText = 'ZONE: ' + e.target.value; };
        document.getElementById('scGpsToggle').onclick = () => { toggleOfflineGPS(); setTimeout(renderPanel, 800); };
        document.getElementById('scGpsTest').onclick = () => { if (window.SC_openGpsTest) window.SC_openGpsTest(); };
        document.getElementById('scGpsRec').onclick = () => {
            if (!liveGpsPos) { alert('Start GPS and wait for a fix first.'); return; }
            if (gpsOpts.minAcc && (liveGpsPos.rawAcc || liveGpsPos.acc) > gpsOpts.minAcc) { alert('Accuracy ±' + (liveGpsPos.rawAcc || liveGpsPos.acc).toFixed(1) + 'm is worse than your ±' + gpsOpts.minAcc + 'm filter.'); return; }
            recordGpsPoint();
            setTimeout(renderPanel, 300);
        };
        host.querySelectorAll('.sc-gps-chip').forEach(b => {
            b.onclick = () => {
                const v = parseInt(b.getAttribute('data-v'), 10);
                if (b.getAttribute('data-p') === 'acc') window.SC_gpsSetMinAcc(v);
                else window.SC_gpsSetAuto(v);
                renderPanel();
            };
        });
    }

    function openPanel() {
        if (currentUiMode() === 'rail') { toggleRail(); return; }
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'scCmdPanel';
            document.body.appendChild(panel);
        }
        renderPanel();
        panel.style.display = 'flex';
    }
    function closePanel() { if (panel) panel.style.display = 'none'; closeFlyout(); navStack = []; }
    window.SC_openCommands = openPanel;
    window.SC_cmdTree = tree;
    window.SC_stopRepeat = stopWatch;

    // ---------------- SIDE RAIL + FLYOUT (layout) ----------------
    let rail = null, flyout = null, railTab = null, railCollapsed = false, railRoot = -1, flyPinned = false;

    function railRoots() {
        // Display list: Edit pulled out as its own root before Draw (by title,
        // structure-independent). Node identity is NOT kept across calls.
        const t = tree();
        const draw = t.find(n => n.title === 'Draw');
        const edit = draw.children.find(n => n.kind === 'folder' && n.title === 'Edit');
        // v34: fewer folders on screen. Edit lives INSIDE Draw; File and Settings live in the top bar.
        const keep = ['Draw', 'Edit', 'Measure', 'Area & Volume', 'COGO', 'Field Modules', 'GPS & Location'];
        return t.filter(n => keep.indexOf(n.title) >= 0);
    }

    function buildRail() {
        if (rail) return;
        rail = document.createElement('div');
        rail.id = 'scRail';
        document.body.appendChild(rail);
        railTab = document.createElement('button');
        railTab.id = 'scRailTab';
        railTab.innerText = '»';
        railTab.title = 'Show command rail';
        railTab.style.display = 'none';
        railTab.onclick = () => { railCollapsed = false; syncRailVisibility(); };
        document.body.appendChild(railTab);
        flyout = document.createElement('div');
        flyout.id = 'scFlyout';
        flyout.style.display = 'none';
        document.body.appendChild(flyout);
        renderRail();
    }

    function renderRail() {
        const roots = railRoots();
        rail.innerHTML = roots.map((n, i) =>
            '<button class="sc-rail-btn' + (n.title === 'GPS & Location' ? ' sc-rail-gps' : '') + (i === railRoot ? ' on' : '') + '" data-i="' + i + '">' +
            '<span class="sc-rail-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-rail-lb">' + esc(n.title.split(' ')[0].replace('&', '')) + '</span></button>'
        ).join('') + '<button class="sc-rail-btn sc-rail-hide" title="Hide rail">«</button>';
        rail.querySelectorAll('.sc-rail-btn[data-i]').forEach(b => {
            b.onclick = () => {
                const i = parseInt(b.getAttribute('data-i'), 10);
                if (railRoot === i && flyout.style.display !== 'none' && !flyPinned) { closeFlyout(); return; }
                railRoot = i;
                navStack = rootPath(i);
                renderRail();
                renderFlyout();
            };
        });
        rail.querySelector('.sc-rail-hide').onclick = () => { railCollapsed = true; if (!flyPinned) closeFlyout(); syncRailVisibility(); };
    }

    // navStack path to the rail root node, resolved by title in one tree build
    function rootPath(railIdx) {
        const t = tree();
        const label = railRoots()[railIdx].title;
        const ti = t.findIndex(n => n.title === label);
        if (ti >= 0) return [ti];
        const di = t.findIndex(n => n.title === 'Draw');
        const ei = t[di].children.findIndex(n => n.kind === 'folder' && n.title === label);
        return [di, ei];
    }

    function syncRailVisibility() {
        if (currentUiMode() !== 'rail') {
            if (rail) rail.style.display = 'none';
            if (railTab) railTab.style.display = 'none';
            closeFlyout();
            return;
        }
        buildRail();
        rail.style.display = railCollapsed ? 'none' : 'flex';
        railTab.style.display = railCollapsed ? 'flex' : 'none';
    }

    function toggleRail() {
        buildRail();
        if (railCollapsed || rail.style.display === 'none') { railCollapsed = false; }
        else { railCollapsed = true; closeFlyout(); }
        syncRailVisibility();
    }

    function closeFlyout() { if (flyout) { flyout.style.display = 'none'; flyout.classList.remove('pinned'); } flyPinned = false; railRoot = -1; if (rail) renderRail(); }

    function renderFlyout() {
        const nodes = currentNodes();
        let html = '<div class="sc-cmd-head">' +
            (navStack.length > 1 ? '<button class="sc-cmd-back" id="scFlyBack">‹</button>' : '') +
            '<span class="sc-cmd-path">' + esc(crumbs().replace('COMMANDS / ', '')) + '</span>' +
            '<button class="sc-cmd-pin' + (flyPinned ? ' on' : '') + '" id="scFlyPin" title="Pin panel (stays open)">✏️</button>' +
            '<button class="sc-cmd-close" id="scFlyClose">✕</button></div><div class="sc-cmd-list">';
        nodes.forEach((n, i) => {
            if (n.kind === 'folder') html += rowHtml(n.icon, n.title, n.desc, i, false);
            else if (n.kind === 'cmd') html += rowHtml(n.icon, n.title, n.desc, i, true);
            else if (n.kind === 'snap') html += '<div id="scCmdSnap"></div>';
            else if (n.kind === 'gps') html += '<div id="scCmdGps"></div>';
        });
        html += '</div>';
        flyout.innerHTML = html;
        flyout.style.display = 'flex';
        flyout.classList.toggle('pinned', flyPinned);
        document.getElementById('scFlyClose').onclick = closeFlyout;
        document.getElementById('scFlyPin').onclick = () => { flyPinned = !flyPinned; flyout.classList.toggle('pinned', flyPinned); renderFlyout(); };
        const back = document.getElementById('scFlyBack');
        if (back) back.onclick = () => { navStack.pop(); renderFlyout(); };
        flyout.querySelectorAll('.sc-cmd-row').forEach(r => {
            r.onclick = () => {
                const n = nodes[parseInt(r.getAttribute('data-idx'), 10)];
                if (n.kind === 'folder') { navStack.push(parseInt(r.getAttribute('data-idx'), 10)); renderFlyout(); }
                else if (n.kind === 'cmd') { launch(n.title, n.run, 'once'); }
            };
        });
        flyout.querySelectorAll('.sc-rep-btn').forEach(b => {
            b.onclick = e => {
                e.stopPropagation();
                const n = nodes[parseInt(b.getAttribute('data-rep'), 10)];
                if (n && n.kind === 'cmd') launch(n.title, n.run, 'repeat');
            };
        });
        const snapHost = document.getElementById('scCmdSnap');
        if (snapHost) renderSnapRows(snapHost);
        const gpsHost = document.getElementById('scCmdGps');
        if (gpsHost) renderGpsRows(gpsHost);
    }
    window.SC_tree = tree;
    window.SC_launch = launch;
    window.SC_railSync = syncRailVisibility;
})();
