window.SC_ar2 = window.SC_ar2 || function (t) { try { return window.SC_inLang && window.SC_inLang() === 'ar' ? '<span dir="rtl" style="display:block;font-size:.8em">' + t + '</span>' : ''; } catch (e) { return ''; } }; // v274: the Arabic line exists only in the Arabic interface
// ============================================================================
// SurveyCAD Pro - SAVE AS SYSTEM (js/saveas.js)
// ADDITIVE module. One Save As dialog for saving/exporting: the user picks
// WHAT (scope), FORMAT, FILE NAME and WHERE (location). Content is produced
// by the ORIGINAL export functions (captured, not rewritten), so every file
// format stays byte-identical to before.
//
// Location: File System Access API (showSaveFilePicker) where supported,
// Web Share sheet where supported, honest fallback to a plain download
// with a clear note when neither exists.
// ============================================================================
(function () {
    const FMTS = [
        { v: 'scad', t: 'Project (.scad)', gen: () => JSON.stringify({ app: 'JannahCAD', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: getScoped(), idTags: idTags }, null, getScoped().length > 3000 ? 0 : 2), mime: 'application/json' },
        { v: 'csv', t: 'Excel (.csv)', gen: () => capture(exportCSV), mime: 'text/csv' },
        // v273 (Main, 10:39): exportDXF writes the whole drawing and takes no list, so the chosen layers are swapped into
        // the global entities array for the length of the call and restored straight after (synchronous, nothing else runs).
        { v: 'dxf', t: 'AutoCAD (.dxf)', gen: () => { const list = getScoped(); const orig = entities.slice(); try { entities.length = 0; list.forEach(e => entities.push(e)); return capture(exportDXF); } finally { entities.length = 0; orig.forEach(e => entities.push(e)); } }, mime: 'application/dxf' },
        { v: 'kml', t: 'Google Earth (.kml)', gen: () => capture(exportKML), mime: 'application/vnd.google-earth.kml+xml' },
        { v: 'kmz', t: 'Google Earth zipped (.kmz)', gen: () => { const u = new TextEncoder().encode(SC_kmlBuild()); return SC_fmt.buildZip([{ name: 'doc.kml', data: u }]); }, mime: 'application/vnd.google-earth.kmz', bin: true },
        { v: 'gsi', t: 'Leica (.gsi)', gen: () => capture(exportLeicaGSI), mime: 'text/plain' },
        { v: 'sdr', t: 'Sokkia (.sdr)', gen: () => capture(exportSokkiaSDR), mime: 'text/plain' },
        // --- Phase 3: advanced formats (builders live in js/formats.js) ---
        { v: 'txt', t: 'Text (.txt)', gen: () => SC_fmt.buildDelimited(getScoped(), txtOpts), mime: 'text/plain' },
        { v: 'xyz', t: 'XYZ (.xyz)', gen: () => SC_fmt.buildDelimited(getScoped(), Object.assign({}, txtOpts, { delim: 'space', order: 'XYZ', header: false })), mime: 'text/plain' },
        { v: 'pts', t: 'Points (.pts)', gen: () => SC_fmt.buildDelimited(getScoped(), Object.assign({}, txtOpts, { delim: 'space', order: 'PENZC', header: false })), mime: 'text/plain' },
        { v: 'geojson', t: 'GeoJSON (.geojson)', gen: () => SC_fmt.buildGeoJSON(getScoped()), mime: 'application/geo+json' },
        { v: 'gpx', t: 'GPS (.gpx)', gen: () => SC_fmt.buildGPX(getScoped()), mime: 'application/gpx+xml' },
        { v: 'json', t: 'JSON (.json)', gen: () => SC_fmt.buildJSON(getScoped()), mime: 'application/json' },
        { v: 'xml', t: 'LandXML (.xml)', gen: () => SC_fmt.buildLandXML(getScoped()), mime: 'application/xml' },
        { v: 'svg', t: 'Drawing (.svg)', gen: () => SC_fmt.buildSVG(getScoped(), { layers: printLayers }), mime: 'image/svg+xml' },
        /* v3519 (owner 20 Dec): the DXF writer existed (SC_buildDXF, b5.js:42) but had no route in Save As, so the command
           name in the 84-command catalogue led nowhere. It is a format in this existing list - no new button, no new dialog. */
        { v: 'dxf', t: 'AutoCAD DXF (.dxf)', gen: () => window.SC_buildDXF((window.getExportEntitiesAll || window.getExportEntities)()), mime: 'application/dxf' },
        { v: 'png', t: 'Image (.png)', gen: () => SC_fmt.dataURLtoBytes(SC_fmt.buildPNGDataURL({ area: pngOpts.area, layers: printLayers })), mime: 'image/png', bin: true },
        { v: 'pdf', t: 'Drawing (.pdf)', gen: () => SC_fmt.buildPDF(getScoped(), Object.assign({}, pdfOpts, { layers: printLayers })), mime: 'application/pdf', bin: true },
        { v: 'shp', t: 'Shapefile (.zip)', ext: 'zip', gen: () => SC_fmt.buildShapefileZip(getScoped()), mime: 'application/zip', bin: true }
    ];
    // Text (.txt) per-format options, persisted.
    let txtOpts = (() => { try { return JSON.parse(localStorage.getItem('SC_TxtOpts')) || {}; } catch (e) { return {}; } })();
    // v307 (Main 13:18): v300 defaulted prec to 3, and any Text option change wrote that 3 into the stored set, so those profiles
    // would keep writing 3 decimals. Cleared once, guarded by a marker, so a precision the user picks later - 3 included - sticks.
    try {
        if (!localStorage.getItem('SC_TxtPrecMig1')) {
            if (txtOpts.prec === 3) { txtOpts.prec = null; try { localStorage.setItem('SC_TxtOpts', JSON.stringify(txtOpts)); } catch (e) {} }
            localStorage.setItem('SC_TxtPrecMig1', '1');
        }
    } catch (e) {}
    txtOpts = Object.assign({ delim: 'comma', order: 'PENZC', header: true, prec: null }, txtOpts); // v306 (Main 13:14): no precision chosen means the exact writer, so an untouched txt/xyz/pts file stays byte-identical to v300
    const DELIM_CHIPS = [{ v: 'comma', t: 'Comma ,' }, { v: 'space', t: 'Space' }, { v: 'tab', t: 'Tab' }, { v: 'semi', t: 'Semicolon ;' }];
    const ORDER_CHIPS = [{ v: 'PENZC', t: 'ID, E, N, Z, Code' }, { v: 'PNEZC', t: 'ID, N, E, Z, Code' }, { v: 'ENZPC', t: 'E, N, Z, ID, Code' }, { v: 'XYZ', t: 'E, N, Z only' }, { v: 'LL', t: 'Lat, Lon, Z, ID' }];
    const HDR_CHIPS = [{ v: 'on', t: 'Header row' }, { v: 'off', t: 'No header' }];
    const PREC_CHIPS = [{ v: '2', t: '0.00' }, { v: '3', t: '0.000' }, { v: '4', t: '0.0000' }];
    // v259 (Main, 04:04): sheets and images print the layers the screen draws. Data files keep every item, always.
    let printLayers = (function () { try { return localStorage.getItem('SC_PrintLayers') === 'all' ? 'all' : 'visible'; } catch (e) { return 'visible'; } })();
    const LAYERS_CHIPS = [{ v: 'visible', t: 'Visible layers only' }, { v: 'all', t: 'All layers' }];
    let pdfOpts = (() => { try { return JSON.parse(localStorage.getItem('SC_PdfOpts')) || {}; } catch (e) { return {}; } })();
    pdfOpts = Object.assign({ area: 'all', paper: 'A4', scale: 0 }, pdfOpts);
    window.SC_pdfOpts = pdfOpts;
    // v258: the PNG frame choice, the same two options the PDF has (Whole drawing / Current view).
    let pngOpts = (() => { try { return JSON.parse(localStorage.getItem('SC_PngOpts')) || {}; } catch (e) { return {}; } })();
    pngOpts = Object.assign({ area: 'all' }, pngOpts);
    window.SC_pngOpts = pngOpts;
    // Huge extent: the whole drawing is more than 40 times the screen width, and the user never picked an area themselves, so default to the current view.
    function pdfHuge() {
        try {
            if (pdfOpts._chosen) return false;
            let x0 = 1e300, x1 = -1e300, y0 = 1e300, y1 = -1e300; const add = (e, n) => { if (isFinite(e) && isFinite(n)) { if (e < x0) x0 = e; if (e > x1) x1 = e; if (n < y0) y0 = n; if (n > y1) y1 = n; } };
            entities.forEach(t => { if (t.e != null) add(t.e, t.n); if (t.p1) add(t.p1.e, t.p1.n); if (t.p2) add(t.p2.e, t.p2.n); });
            const ext = Math.max(x1 - x0, y1 - y0), vw = width / (scale || 1);
            const huge = ext > vw * 40;
            if (huge) pdfOpts.area = 'view';
            return huge;
        } catch (e) { return false; }
    }
    const PDF_AREA = [{ v: 'all', t: 'Whole drawing' }, { v: 'view', t: 'Current view' }];
    // v258: same rule as pdfHuge, for the PNG image frame.
    function pngHuge() {
        try {
            if (pngOpts._chosen) return false;
            let x0 = 1e300, x1 = -1e300, y0 = 1e300, y1 = -1e300; const add = (e, n) => { if (isFinite(e) && isFinite(n)) { if (e < x0) x0 = e; if (e > x1) x1 = e; if (n < y0) y0 = n; if (n > y1) y1 = n; } };
            entities.forEach(t => { if (t.e != null) add(t.e, t.n); if (t.p1) add(t.p1.e, t.p1.n); if (t.p2) add(t.p2.e, t.p2.n); });
            const ext = Math.max(x1 - x0, y1 - y0), vw = width / (scale || 1);
            const huge = ext > vw * 40;
            if (huge) pngOpts.area = 'view';
            return huge;
        } catch (e) { return false; }
    }
    const PDF_PAPER = ['A4', 'A3', 'A2', 'A1', 'A0'].map(k => ({ v: k, t: k }));
    const PDF_SCALE = [{ v: '0', t: 'Fit page' }].concat([10, 20, 25, 50, 100, 200, 500, 1000].map(k => ({ v: String(k), t: '1:' + k })));
    const SCOPES = [
        { v: 'all', t: 'Everything' },
        { v: 'sel', t: 'Selected Only' },
        { v: 'vis', t: 'Visible Layers' },
        { v: 'pts', t: 'Points Only' },
        { v: 'lay', t: 'Choose Layers...' }
    ];
    const LOCS = [
        { v: 'auto', t: 'Auto (best)' },
        { v: 'picker', t: 'Choose Folder' },
        { v: 'share', t: 'Share via Apps' },
        { v: 'dl', t: 'Quick Download' }
    ];

    const LOCS_APK = [{ v: 'dl', t: 'Choose place (Save as)' }, { v: 'share', t: 'Share via Apps' }];
    const PT_ONLY = ['csv', 'txt', 'xyz', 'pts', 'gsi', 'sdr']; // v274: point-only formats
    const NOPTS_MSG = 'No points to export in this format - these formats hold points only / لا توجد نقاط للتصدير بهذه الصيغة';
    const PICK = () => !!(window.SC_pickMode && window.SC_pickMode());
    let scope = 'all';
    let fmt = 'scad';
    let loc = (() => { try { return localStorage.getItem('SC_SaveLoc') || 'auto'; } catch (e) { return 'auto'; } })();
    let pickedLayers = new Set();

    // Run an original export function but capture its output instead of
    // downloading it. The generator logic is 100% the original code.
    function capture(fn) {
        let got = null;
        const orig = window.triggerDownload;
        window.triggerDownload = (text, filename) => { got = { text, filename }; };
        window.SC_capturing = true;
        try { fn(); } finally { window.triggerDownload = orig; window.SC_capturing = false; }
        return got ? got.text : '';
    }

    function getScoped() {
        let list = entities;
        if (scope === 'sel' && selectedIndices.size > 0) {
            list = [];
            selectedIndices.forEach(i => { if (entities.at(i)) list.push(entities.at(i)); });
        } else if (scope === 'vis') {
            list = entities.filter(e => { const l = layers.get(e.layer); return !l || l.visible !== false; });
        } else if (scope === 'pts') {
            list = entities.filter(e => e.type === 'point');
        } else if (scope === 'lay') {
            list = entities.filter(e => pickedLayers.has(e.layer));
        }
        return list === entities ? entities.slice() : list; // v274: a copy, because the DXF writer empties and refills entities; returning the live array left it empty (Everything -> DXF = nothing)
    }

    function chips(id, defs, cur, single) {
        return '<div class="sc-chips" id="' + id + '">' + defs.map(d =>
            '<button class="sc-chip' + (cur === d.v ? ' on' : '') + '" data-v="' + d.v + '">' + d.t + '</button>').join('') + '</div>';
    }

    function openSaveAsModal() {
        closeDropdowns();
        if (window.SC_saPreset) { const pr = window.SC_saPreset; window.SC_saPreset = null; if (pr.scope) scope = pr.scope; if (pr.fmt) fmt = pr.fmt; if (pr.name) window.SC_saNameHint = pr.name; }
        const layRows = [];
        layers.forEach((v, k) => layRows.push(k));
        // v273 (Main, 10:39): a layer that entities sit on must be selectable even when the layers map has no entry
        // for it (a point drawn on '0' or a layer name typed by an import). Before this the list only had the map's
        // layers, so choosing it left 0 items and nothing could be ticked.
        try { entities.forEach(e => { const k = (e && e.layer) || '0'; if (layRows.indexOf(k) < 0) layRows.push(k); }); } catch (_) {}
        const _bf = FMTS.find(x => x.v === fmt), _bs = SCOPES.find(x => x.v === scope);
        const html =
            '<div id="scSaBanner" style="background:#0d2a17;border:1px solid #238636;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:13px;line-height:1.5;color:#e6edf3">You chose: <b>' + (_bf ? _bf.t : fmt) + '</b> &middot; <b>' + (_bs ? _bs.t : scope) + '</b><br>Next: press <b>SAVE</b> at the bottom to review and save.<span class="sc-ar-only" dir="rtl" style="display:block;font-size:.9em">\u0627\u062e\u062a\u0631\u062a \u0627\u0644\u0635\u064a\u063a\u0629 \u0648\u0627\u0644\u0646\u0637\u0627\u0642. \u0627\u0636\u063a\u0637 <b>SAVE</b> \u0628\u0627\u0644\u0623\u0633\u0641\u0644 \u0644\u0644\u0645\u0631\u0627\u062c\u0639\u0629 \u062b\u0645 \u0627\u0644\u062d\u0641\u0638.</span></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">1 - What to save</div>' +
            chips('scSaScope', SCOPES, scope) +
            '<div id="scSaLayPick" style="display:' + (scope === 'lay' ? 'block' : 'none') + ';margin-top:6px;">' +
            layRows.map(k => '<label style="display:inline-block;font-size:11px;margin:2px 8px 2px 0;"><input type="checkbox" class="scSaLay" data-k="' + k + '"' + (pickedLayers.has(k) ? ' checked' : '') + ' style="width:auto;"> ' + k + '</label>').join('') +
            '</div>' +
            '<div class="sc-note" id="scSaCount"></div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">2 - Format</div>' +
            chips('scSaFmt', FMTS, fmt) + '</div>' +

            (fmt === 'txt' ?
                '<div class="sc-set-section"><div class="sc-set-title">Text options</div>' +
                '<div class="sc-note">Delimiter</div>' + chips('scSaDelim', DELIM_CHIPS, txtOpts.delim) +
                '<div class="sc-note">Column order</div>' + chips('scSaOrder', ORDER_CHIPS, txtOpts.order) +
                '<div class="sc-note">Header</div>' + chips('scSaHdr', HDR_CHIPS, txtOpts.header ? 'on' : 'off') +
                '<div class="sc-note">Decimals</div>' + chips('scSaPrec', PREC_CHIPS, String(txtOpts.prec)) +
                '</div>' : '') +

            (fmt === 'xyz' ?
                // v274 (Main 17:53): XYZ is coordinates only, by definition: every other tool reads the first three
                // columns as X Y Z. Writing the point ID and code into it would be read as a fourth/fifth coordinate by
                // those tools, so they are not written - and the dialog now says so instead of the user finding out later.
                '<div class="sc-set-section"><div class="sc-set-title">XYZ options</div>' +
                '<div class="sc-note">XYZ holds coordinates only: X Y Z, one point per line, space separated. The point ID and code are not part of this format, so they are not written - other software reads the first three columns as X Y Z. To keep the ID and code, save Points (.pts) or Text (.txt).' + window.SC_ar2('\u0635\u064a\u063a\u0629 XYZ \u062a\u062d\u0645\u0644 \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u0641\u0642\u0637: X Y Z\u060c \u0646\u0642\u0637\u0629 \u0641\u064a \u0643\u0644 \u0633\u0637\u0631. \u0631\u0642\u0645 \u0627\u0644\u0646\u0642\u0637\u0629 \u0648\u0627\u0644\u0643\u0648\u062f \u0644\u064a\u0633\u0627 \u062c\u0632\u0621\u064b\u0627 \u0645\u0646 \u0627\u0644\u0635\u064a\u063a\u0629 \u0641\u0644\u0627 \u064f\u064a\u0643\u062a\u0628\u0627\u0646\u060c \u0648\u0623\u064a \u0628\u0631\u0646\u0627\u0645\u062c \u064a\u0642\u0631\u0623 XYZ \u064a\u0639\u062a\u0628\u0631 \u0627\u0644\u0623\u0639\u0645\u062f\u0629 \u0627\u0644\u062b\u0644\u0627\u062b\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 X Y Z. \u0644\u062d\u0641\u0638 \u0627\u0644\u0631\u0642\u0645 \u0648\u0627\u0644\u0643\u0648\u062f \u0627\u0633\u062a\u062e\u062f\u0645 Points (.pts) \u0623\u0648 Text (.txt).') + '</div></div>' : '') +

            (fmt === 'pdf' ?
                '<div class="sc-set-section"><div class="sc-set-title">PDF options</div>' +
                (pdfHuge() ? '<div class="sc-note" style="color:#f0b429">Large drawing: the whole drawing is much bigger than the screen, so the PDF would be tiny. Area is set to Current view. Pick Whole drawing to override.' + window.SC_ar2('\u0627\u0644\u0631\u0633\u0645 \u0643\u0628\u064a\u0631 \u062c\u062f\u064b\u0627 \u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u0627\u0644\u0634\u0627\u0634\u0629\u060c \u0644\u0630\u0644\u0643 \u062a\u0645 \u0627\u062e\u062a\u064a\u0627\u0631 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629. \u0627\u062e\u062a\u0631 \u0627\u0644\u0631\u0633\u0645 \u0643\u0627\u0645\u0644\u064b\u0627 \u0644\u062a\u063a\u064a\u064a\u0631 \u0630\u0644\u0643.') + '</div>' : '') +
                '<div class="sc-note">Area</div>' + chips('scSaPdfArea', PDF_AREA, pdfOpts.area) +
                '<div class="sc-note">Paper</div>' + chips('scSaPdfPaper', PDF_PAPER, pdfOpts.paper) +
                '<div class="sc-note">Scale</div>' + chips('scSaPdfScale', PDF_SCALE, String(pdfOpts.scale)) +
                '<div class="sc-note">Layers' + (window.SC_inLang && window.SC_inLang() === 'ar' ? ' / \u0627\u0644\u0637\u0628\u0642\u0627\u062a' : '') + '</div>' + chips('scSaLayers', LAYERS_CHIPS, printLayers) +
                '<div class="sc-note">The sheet prints what the screen shows. Hidden layers are left out unless you pick All layers. DXF, GeoJSON and SHP always keep every item.' + window.SC_ar2('\u062a\u0637\u0628\u0639 \u0627\u0644\u0648\u0631\u0642\u0629 \u0645\u0627 \u062a\u0639\u0631\u0636\u0647 \u0627\u0644\u0634\u0627\u0634\u0629. \u0644\u0627 \u062a\u064f\u0637\u0628\u0639 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0645\u062e\u0641\u064a\u0629 \u0625\u0644\u0627 \u0625\u0630\u0627 \u0627\u062e\u062a\u0631\u062a \u0643\u0644 \u0627\u0644\u0637\u0628\u0642\u0627\u062a. \u062a\u062d\u062a\u0641\u0638 \u0645\u0644\u0641\u0627\u062a DXF \u0648GeoJSON \u0648SHP \u0628\u0643\u0644 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u062f\u0627\u0626\u0645\u064b\u0627.') + '</div>' +
                '<div class="sc-note" id="scSaPdfScaleNote" style="color:#f0b429"></div>' +
                '</div>' : '') +

            (fmt === 'svg' ?
                '<div class="sc-set-section"><div class="sc-set-title">SVG options</div>' +
                '<div class="sc-note">Layers' + (window.SC_inLang && window.SC_inLang() === 'ar' ? ' / \u0627\u0644\u0637\u0628\u0642\u0627\u062a' : '') + '</div>' + chips('scSaLayers', LAYERS_CHIPS, printLayers) +
                '<div class="sc-note">The SVG keeps what the screen shows. Hidden layers are left out unless you pick All layers.' + window.SC_ar2('\u064a\u062d\u062a\u0641\u0638 \u0645\u0644\u0641 SVG \u0628\u0645\u0627 \u062a\u0639\u0631\u0636\u0647 \u0627\u0644\u0634\u0627\u0634\u0629. \u0644\u0627 \u062a\u0638\u0647\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0645\u062e\u0641\u064a\u0629 \u0625\u0644\u0627 \u0625\u0630\u0627 \u0627\u062e\u062a\u0631\u062a \u0643\u0644 \u0627\u0644\u0637\u0628\u0642\u0627\u062a.') + '</div>' +
                '</div>' : '') +

            (fmt === 'png' ?
                '<div class="sc-set-section"><div class="sc-set-title">Image frame / \u0625\u0637\u0627\u0631 \u0627\u0644\u0635\u0648\u0631\u0629</div>' +
                (pngHuge() ? '<div class="sc-note" style="color:#f0b429">Large drawing: the whole drawing is much bigger than the screen, so the image would be tiny. Frame is set to Current view. Pick Whole drawing to override.' + window.SC_ar2('\u0627\u0644\u0631\u0633\u0645 \u0643\u0628\u064a\u0631 \u062c\u062f\u064b\u0627 \u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u0627\u0644\u0634\u0627\u0634\u0629\u060c \u0644\u0630\u0644\u0643 \u062a\u0645 \u0627\u062e\u062a\u064a\u0627\u0631 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629. \u0627\u062e\u062a\u0631 \u0627\u0644\u0631\u0633\u0645 \u0643\u0627\u0645\u0644\u064b\u0627 \u0644\u062a\u063a\u064a\u064a\u0631 \u0630\u0644\u0643.') + '</div>' : '') +
                '<div class="sc-note">Frame</div>' + chips('scSaPngArea', PDF_AREA, pngOpts.area) +
                '<div class="sc-note">Layers' + (window.SC_inLang && window.SC_inLang() === 'ar' ? ' / \u0627\u0644\u0637\u0628\u0642\u0627\u062a' : '') + '</div>' + chips('scSaLayers', LAYERS_CHIPS, printLayers) +
                (function () {
                    // v258: the same decision the writer uses (SC_fmt.pngFrame with the chosen area), so the note cannot disagree with the file.
                    const fr = (window.SC_fmt && SC_fmt.pngFrame) ? SC_fmt.pngFrame(getScoped(), { area: pngOpts.area }) : { view: false };
                    return fr.view
                        ? '<div class="sc-note">The image will be the part on screen now, at full detail.' + window.SC_ar2('\u0627\u0644\u0635\u0648\u0631\u0629 \u0633\u062a\u0643\u0648\u0646 \u0627\u0644\u062c\u0632\u0621 \u0627\u0644\u0638\u0627\u0647\u0631 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0622\u0646 \u0648\u0628\u062a\u0641\u0635\u064a\u0644 \u0643\u0627\u0645\u0644.') + '</div>'
                        : '<div class="sc-note">The image will cover the whole drawing.' + window.SC_ar2('\u0627\u0644\u0635\u0648\u0631\u0629 \u0633\u062a\u0634\u0645\u0644 \u0627\u0644\u0631\u0633\u0645 \u0643\u0627\u0645\u0644\u064b\u0627.') + '</div>';
                })() +
                '</div>' : '') +

            '<div class="sc-set-section"><div class="sc-set-title">3 - File name</div>' +
            '<input id="scSaName" type="text" style="width:100%;padding:9px;" value="' + (window.SC_saNameHint || 'JannahCAD_Project') + '">' +
            '<div class="sc-note">The extension is added automatically: <b id="scSaExt">.scad</b></div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">4 - Save location</div>' +
            (PICK() ? chips('scSaLoc', LOCS_APK, loc === 'share' ? 'share' : 'dl') : ((window.SCAndroid && SCAndroid.saveFile) ? '' : chips('scSaLoc', LOCS, loc))) +
            '<div class="sc-note" id="scSaLocNote"></div></div>' +

            '<div class="m-row sc-actrow"><button class="m-btn ok" id="scSaGo">SAVE</button>' +
            '<button class="m-btn red" onclick="closeModal()">Cancel</button></div>';
        showModal('Save As / Export', html);
        document.getElementById('universalModal').classList.add('sc-export'); // v273 (Main 09:39): sticky footer, confirm always on screen

        const updCount = () => {
            // v259 (reviewer 2): the count must be the count the file will have. With Visible layers only the sheet or
            // image leaves the hidden layers out, so the promise on screen has to drop them too.
            let _cntList = getScoped();
            if (fmt === 'pdf' || fmt === 'png' || fmt === 'svg') { try { _cntList = SC_fmt.printList(_cntList, printLayers); } catch (e) {} }
            // v274 (Main 19:35): CSV, KML, KMZ, GSI and SDR are written through getExportEntities, which leaves out layers that are off; the other data formats write every item. The count must be what the file holds, and says how many hidden items stay out.
            let _hidN = 0;
            if (['csv', 'kml', 'kmz', 'gsi', 'sdr'].indexOf(fmt) >= 0) { const _v = e => { try { const L = layers.get(e.layer); return !(L && L.visible === false); } catch (_) { return true; } }; const _all = _cntList.length; _cntList = _cntList.filter(_v); _hidN = _all - _cntList.length; }
            if (PT_ONLY.indexOf(fmt) >= 0) _cntList = _cntList.filter(e => e.type === 'point'); // v274 (Main 19:50): these formats hold points only, so the count is the points
            let n = _cntList.length; if (fmt === 'pdf' && pdfOpts.area === 'view') { try { n = SC_fmt.viewCount(_cntList); } catch (e) {} }
            document.getElementById('scSaCount').innerText =
                n + ' item(s) will be saved' + (_hidN ? ' (' + _hidN + ' on hidden layers not included in this format)' : '') + (scope === 'sel' && selectedIndices.size === 0 ? ' (nothing selected - will save everything)' : '');
            document.getElementById('scSaExt').innerText = '.' + fmt;
            // v259 (20d): the same numbers the sheet prints, so the screen cannot promise a scale the paper does not keep.
            try {
                const _sn = document.getElementById('scSaPdfScaleNote');
                if (_sn) {
                    const _i = (SC_fmt && SC_fmt_pdfScaleInfo) ? SC_fmt_pdfScaleInfo(getScoped(), pdfOpts) : null;
                    // v260 (Main, 09:40): say the scale that is really on the paper. A fixed scale too large for the sheet
                    // is exported as FIT, so the screen must not promise the requested ratio.
                    if (_i && _i.text) {
                        const _t = _i.text.replace(/^shows /, ''), _eff = _i.effScale || pdfOpts.scale;
                        // v260 (Main, 10:09): one language from the pack. The note used to append an Arabic half to every
                        // English sentence, so Arabic mode showed English words inside the Arabic line.
                        const _tv = (k, v) => (window.SC_tv ? window.SC_tv(k, v) : k);
                        // the two lengths are numbers, not an English phrase, so the Arabic line carries no English words
                        const _fv = window.SC_fmt_len || (v => String(v));
                        const _v = { req: pdfOpts.scale, eff: _eff, vis: _fv(_i.visM), tot: _fv(_i.totM) };
                        let _txt;
                        if (_i.fitUsed) _txt = _tv('FIT: 1:{req} is too large for this sheet, so it is fitted - the paper is at 1:{eff} and {vis} m of {tot} m.', _v);
                        else if (pdfOpts.scale > 0) _txt = _tv('At 1:{eff} this sheet holds {vis} m of {tot} m.', _v);
                        else _txt = _tv('FIT: the paper is at 1:{eff} and {vis} m of {tot} m.', _v);
                        // v260 (Main, 10:11): the paper warns when it had to assume millimetres, so the screen must warn too.
                        if (_i.assumed) _txt += ' ' + _tv('UNITS ASSUMED mm - the file declares no unit, so the numbers are read as millimetres.', {});
                        _sn.innerText = _txt;
                    } else _sn.innerText = '';
                }
            } catch (e) {}
            const note = { auto: 'Best available: folder picker, share sheet, or download.',
                picker: 'Pick the exact folder (supported browsers only - falls back honestly).',
                share: 'Send straight to WhatsApp, Drive, email... (supported browsers only).',
                dl: 'Classic download to the Downloads folder. / تنزيل عادي إلى مجلد التنزيلات.' }[loc];
            const nmv = ((document.getElementById('scSaName') || {}).value || 'JannahCAD_Project').trim().replace(/[\\/:*?"<>|]/g, '_');
            document.getElementById('scSaLocNote').innerText = PICK() ? (loc === 'share' ? 'The Android share sheet opens: send to WhatsApp, Drive, email...' : 'The phone Save screen opens: you choose the folder and the name. The exact saved path is shown after saving.') : (window.SCAndroid && SCAndroid.saveFile) ? ('Will be saved to: Internal storage > Download > ' + nmv + '.' + fmt + ' (Files app > Downloads). If the name exists, the phone adds a number. This old app version has no place chooser: install the new JannahCAD APK to choose the folder.') : (note + ' Browser Downloads folder: the exact folder is chosen by the browser.');
        };
        updCount();

        const bind = (id, fn) => document.getElementById(id).querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { fn(b.getAttribute('data-v')); openSaveAsModal(); };
        });
        bind('scSaScope', v => { scope = v; });
        bind('scSaFmt', v => { fmt = v; });
        if (document.getElementById('scSaLoc')) bind('scSaLoc', v => { loc = v; try { localStorage.setItem('SC_SaveLoc', v); } catch (e) {} });
        if (fmt === 'pdf') {
            const savePdf = () => { window.SC_pdfOpts = pdfOpts; try { localStorage.setItem('SC_PdfOpts', JSON.stringify(pdfOpts)); } catch (e) {} };
            bind('scSaPdfArea', v => { pdfOpts.area = v; pdfOpts._chosen = true; savePdf(); updCount(); });
            bind('scSaPdfPaper', v => { pdfOpts.paper = v; savePdf(); });
            bind('scSaPdfScale', v => { pdfOpts.scale = parseInt(v, 10) || 0; savePdf(); });
            bind('scSaLayers', v => { printLayers = (v === 'all') ? 'all' : 'visible'; try { localStorage.setItem('SC_PrintLayers', printLayers); } catch (e) {} });
        }
        if (fmt === 'svg') {
            // v259 (tester 2, 07:40): SVG had no layers choice at all, so it always exported the visible layers only and
            // the All layers chip did nothing. Same control, same storage key, same counter as PDF and PNG now.
            bind('scSaLayers', v => { printLayers = (v === 'all') ? 'all' : 'visible'; try { localStorage.setItem('SC_PrintLayers', printLayers); } catch (e) {} });
        }
        if (fmt === 'png') {
            const savePng = () => { window.SC_pngOpts = pngOpts; try { localStorage.setItem('SC_PngOpts', JSON.stringify(pngOpts)); } catch (e) {} };
            bind('scSaPngArea', v => { pngOpts.area = v; pngOpts._chosen = true; savePng(); });
            bind('scSaLayers', v => { printLayers = (v === 'all') ? 'all' : 'visible'; try { localStorage.setItem('SC_PrintLayers', printLayers); } catch (e) {} });
        }
        if (fmt === 'txt') {
            const saveTxt = () => { try { localStorage.setItem('SC_TxtOpts', JSON.stringify(txtOpts)); } catch (e) {} };
            bind('scSaDelim', v => { txtOpts.delim = v; saveTxt(); });
            bind('scSaOrder', v => { txtOpts.order = v; saveTxt(); });
            bind('scSaHdr', v => { txtOpts.header = (v === 'on'); saveTxt(); });
            bind('scSaPrec', v => { txtOpts.prec = parseInt(v, 10); saveTxt(); });
        }
        document.querySelectorAll('.scSaLay').forEach(c => {
            c.onchange = () => { if (c.checked) pickedLayers.add(c.getAttribute('data-k')); else pickedLayers.delete(c.getAttribute('data-k')); updCount(); };
        });
        window.SC_saNameHint = null; document.getElementById('scSaName').oninput = e => { updCount(); };

        document.getElementById('scSaGo').onclick = () => { try { // v3497: any error inside SAVE is now said out loud, never swallowed
            const name = (document.getElementById('scSaName').value || 'JannahCAD_Project').trim().replace(/[\\/:*?"<>|]/g, '_');
            const f = FMTS.find(x => x.v === fmt);
            if (PT_ONLY.indexOf(fmt) >= 0 && !getScoped().some(e => e.type === 'point')) { // v274: no points = no file and a clear message, never silence or a header-only file
                cmdPrompt.innerText = NOPTS_MSG; try { if (window.SC_toast) SC_toast(NOPTS_MSG, 6000); } catch (_) { } return;
            }
            window.SC_exportScope = getScoped();
            let out = null;
            try { out = f.gen(); } finally { window.SC_exportScope = null; }
            if (!out || out.length === 0) { cmdPrompt.innerText = 'Nothing to export (this scope/format)'; try { if (window.SC_toast) SC_toast(window.SC_t('Nothing to export in this scope/format'), 5000); } catch (_) { } return; }
            showPreview(out, name + '.' + (f.ext || fmt), f.mime);
            // v3498 (reviewer, v3497): pressing SAVE opens the review step and the SAVE button becomes CONFIRM SAVE. That read
            // as "the button did nothing": no file, no message. The command line and a short toast now say what it waits for.
            try { cmdPrompt.innerText = 'REVIEW: ' + name + '.' + (f.ext || fmt) + ' - press CONFIRM SAVE / \u0627\u0636\u063a\u0637 \u062a\u0623\u0643\u064a\u062f \u0627\u0644\u062d\u0641\u0638'; } catch (_) {}
            try { if (window.SC_toast) SC_toast('REVIEW: press CONFIRM SAVE to save the file / \u0627\u0636\u063a\u0637 \u062a\u0623\u0643\u064a\u062f \u0627\u0644\u062d\u0641\u0638 \u0644\u062d\u0641\u0638 \u0627\u0644\u0645\u0644\u0641', 5000); } catch (_) {}
        } catch (e) { const m = 'SAVE FAILED: ' + ((e && e.message) || e); try { cmdPrompt.innerText = m; } catch (_) {} try { if (window.SC_toast) SC_toast(m, 8000); } catch (_) {} } };
    }
    // v274 (Main 19:35): remember which coordinate system the drawing in memory was in. Changing the system afterwards does NOT convert
    // the coordinates, so a KML/KMZ/GPX/GeoJSON written after the change would put every point in the wrong place. The decision on
    // converting is open, so nothing is converted here: the export only warns, with both system names.
    // (no timer: the app stops its intervals after boot, so the check rides on render(), which runs after every drawing change)
    (function () { let ref = null, base = null; const tick = function () { try { if (typeof entities === 'undefined' || typeof activeCoordSys === 'undefined') return; if (entities !== ref || !entities.length) { ref = entities; base = activeCoordSys; } window.SC_dataSys = base; } catch (_) { } }; const wrap = function () { const r = window.render; if (typeof r !== 'function' || r.__scSys) return false; const w = function () { tick(); return r.apply(this, arguments); }; w.__scSys = true; window.render = w; return true; }; if (!wrap()) window.addEventListener('load', wrap); window.SC_sysTick = tick; })();
    // Step 3: show exactly what will be written, then confirm (or go back).
    function showPreview(out, fname, mime) {
        // v256: never dump raw bytes. Text files get the first lines; anything else gets a real preview or a plain note.
        const mm = String(mime || '');
        const isText = /^text\//i.test(mm) || /^application\/(json|xml|csv|x-yaml)/i.test(mm) || (mm === 'application/octet-stream' && /\.(txt|csv|kml|gpx|geojson|dxf|svg|json|xml|md)$/i.test(fname)) || /^application\/(dxf|vnd\.dxf)/i.test(mm);
        const bytes = (() => { if (typeof out === 'string') { const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255; return u; } if (out instanceof Uint8Array) return out; if (out && out.byteLength != null) return new Uint8Array(out); return new Uint8Array(0); })();
        const kb = Math.max(1, Math.ceil(bytes.length / 1024));
        const lines = isText ? String(out).split('\n') : [];
        const head = isText ? lines.slice(0, 25).join('\n').slice(0, 3000).replace(/&/g, '&amp;').replace(/</g, '&lt;') : '';
        const locNames = { auto: 'Best available', picker: 'Folder picker', share: 'Share sheet', dl: 'Downloads folder / مجلد التنزيلات' };
        let bodyPrev;
        if (isText) {
            bodyPrev = '<pre id="scSaPrev" style="max-height:45vh;overflow:auto;background:#010409;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:8px;font-size:11px;white-space:pre;">' + head + (lines.length > 25 ? '\n... (' + (lines.length - 25) + ' more lines)' : '') + '</pre>';
        } else if (/pdf/i.test(mm) || /\.pdf$/i.test(fname)) {
            let url = '';
            try { url = URL.createObjectURL(new Blob([bytes], { type: mm || 'application/pdf' })); } catch (_) { }
            bodyPrev = url ? '<iframe id="scSaPrev" src="' + url + '" style="width:100%;height:45vh;border:1px solid #30363d;border-radius:8px;background:#fff"></iframe>' : '<div class="sc-note">No preview for this file type / لا توجد معاينة لهذا النوع (' + kb + ' KB)</div>';
        } else {
            bodyPrev = '<div class="sc-note">No preview for this file type / لا توجد معاينة لهذا النوع (' + kb + ' KB)</div>';
        }
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Preview / معاينة</div>' +
            '<div class="sc-note"><b>' + fname + '</b> | ' + (isText ? (lines.length + ' lines | ') : '') + kb + ' KB | ' + (PICK() ? (loc === 'share' ? 'Share sheet' : 'You choose the place when you confirm') : (window.SCAndroid && SCAndroid.saveFile) ? ('Internal storage > Download > ' + fname) : (locNames[loc] || loc)) + '</div>' +
            ((window.SC_fmtNotes && window.SC_fmtNotes.tint > 0) ? '<div class="sc-note" style="color:#d29922">' + window.SC_fmtNotes.tint + ' fill(s) whose pattern is too dense to draw at this size were filled solid instead of hatched (nothing is left blank)</div>' : '') +
            (/\.(kml|kmz|gpx|geojson)$/i.test(fname) ? (window.SC_dataSys && window.SC_dataSys !== activeCoordSys ? '<div class="sc-note" id="scSaSysWarn" style="color:#f0b429"><b>COORDINATE SYSTEM CHANGED / تغيّر نظام الإحداثيات:</b> the drawing was made in ' + window.SC_dataSys + ' and the system is now ' + activeCoordSys + '. The coordinates were NOT converted, so this file places every point as if it were in ' + activeCoordSys + '. Switch back to ' + window.SC_dataSys + ' before saving unless that is what you want. / لم تُحوَّل الإحداثيات: سيُحسب موضع كل نقطة وكأنها في ' + activeCoordSys + '.</div>' : '<div class="sc-note" id="scSaSysNote">Positions are computed from the grid coordinates in ' + activeCoordSys + '.</div>') : '') +
            bodyPrev + '</div>' +
            '<div class="m-row sc-actrow"><button class="m-btn ok" id="scSaConfirm">CONFIRM SAVE / تأكيد الحفظ</button>' +
            '<button class="m-btn" id="scSaBack">Back / رجوع</button></div>' + ((window.SC_canOpenIn && SC_canOpenIn() && /\.(kml|kmz|gpx|geojson)$/i.test(fname)) ? '<div class="m-row"><button class="m-btn blue" id="scSaOpenIn">OPEN IN APP (Google Earth, Maps.me...)</button></div>' : '');
        showModal('Review before saving / مراجعة قبل الحفظ', html);
        document.getElementById('universalModal').classList.add('sc-export');
        document.getElementById('scSaBack').onclick = () => openSaveAsModal();
        { const oi = document.getElementById('scSaOpenIn'); if (oi) oi.onclick = async () => { const r = await window.SC_nativeOpen(new Blob([out], { type: mime }), fname, mime); cmdPrompt.innerText = String(r || ('OPEN IN APP: ' + fname)); closeModal(); }; }
        document.getElementById('scSaConfirm').onclick = async () => {
            let res; // v3497: the confirm can never end with the dialog open and no message
            try { cmdPrompt.innerText = 'SAVING: ' + fname; } catch (_) {} // v3498: the line changes on the tap, before any await
            try { res = await window.SC_saveFile(out, fname, mime, PICK() ? (loc === 'share' ? 'share' : 'dl') : (window.SCAndroid && SCAndroid.saveFile) ? 'dl' : loc); }
            catch (e) { res = 'SAVE FAILED: ' + ((e && e.message) || e); }
            try { cmdPrompt.innerText = res; } catch (_) {} try { if (window.SC_toast) SC_toast(res, 7000); } catch (_) {}
            closeModal();
        };
    }
    modalHandlers.set('export', openSaveAsModal);

    // ---------- the delivery engine ----------
    // Returns a human note describing where the file actually went.
    window.SC_saveFile = async function (text, filename, mime, where) {
        where = where || 'auto';
        if (where === 'auto') {
            try { const saved = localStorage.getItem('SC_SaveLoc'); if (saved && saved !== 'auto') where = saved; } catch (e) {}
        }
        if (where === 'auto' && window.SCAndroid && SCAndroid.saveFile) where = 'dl'; if (PICK() && where !== 'share') where = 'dl'; // installed app with the native picker: the user always chooses the place
        const settleN = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => { const e = new Error('the save sheet did not answer'); e.name = 'TimeoutError'; rej(e); }, ms || 12000); Promise.resolve(p).then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); }); // v3497: a native bridge that never answers must not hang SAVE
        if (PICK() && where === 'share') { try { return await settleN(window.SC_nativeShare(new Blob([text], { type: mime || 'application/octet-stream' }), filename, mime)); } catch (e) { return 'SHARE FAILED: ' + (e && e.message || e); } }
        if (PICK()) { try { return await settleN(window.SC_nativeSave(new Blob([text], { type: mime || 'application/octet-stream' }), filename, mime)); } catch (e) { return 'SAVE FAILED: ' + (e && e.message || e); } } // v149: in the APK 'auto' always means: Internal storage > Download (the place we state)
        const isBin = (typeof Uint8Array !== 'undefined') && text instanceof Uint8Array;
        const blob = new Blob([text], { type: isBin ? (mime || 'application/octet-stream') : (mime || 'text/plain') + ';charset=utf-8' });
        window.SC_lastSave = { text, filename, mime }; // testability hook

        const canPicker = typeof window.showSaveFilePicker === 'function';
        let canShare = false;
        try {
            const file = new File([blob], filename, { type: blob.type });
            canShare = navigator.canShare ? !!navigator.canShare({ files: [file] }) : (typeof navigator.share === 'function'); // v274: a browser with share() but no canShare() is tried (a failure falls back to the download below)
        } catch (e) { canShare = false; }

        async function viaPicker() {
            const h = await window.showSaveFilePicker({ suggestedName: filename });
            const w = await h.createWritable();
            await w.write(blob); await w.close();
            return 'SAVED: ' + filename + ' (you chose the folder)';
        }
        async function viaShare() {
            const file = new File([blob], filename, { type: blob.type });
            await navigator.share({ files: [file], title: filename });
            return 'SHARED: ' + filename;
        }
        function viaDownload() {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = filename;
            a.click();
            return (window.SCAndroid && SCAndroid.saveFile) ? ('DOWNLOADED: ' + filename + ' -> Internal storage > Download > ' + filename) : ('DOWNLOADED: ' + filename + ' -> this browser\'s Downloads folder');
        }

        // v3497 (reviewer, v3496): a folder picker, a share sheet or the APK bridge that never answers left SAVE doing nothing
        // at all - no file, no message, the dialog still open. Every delivery method now has a deadline, and a method that
        // misses it falls through to the plain download below and says so.
        const settle = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => { const e = new Error('the save sheet did not answer'); e.name = 'TimeoutError'; rej(e); }, ms || 12000); Promise.resolve(p).then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
        try {
            if (where === 'picker' || (where === 'auto' && canPicker)) {
                if (!canPicker) return viaDownload() + ' - note: folder picker not supported on this browser';
                return await settle(viaPicker());
            }
            if (where === 'share' || (where === 'auto' && !canPicker && canShare)) {
                if (!canShare) return viaDownload() + ' - note: share sheet not supported on this browser';
                return await settle(viaShare());
            }
            return viaDownload();
        } catch (e) {
            if (e && e.name === 'AbortError') return 'SAVE CANCELLED';
            return viaDownload() + ' - note: ' + (e && e.message ? e.message : 'chosen method failed');
        }
    };
})();
