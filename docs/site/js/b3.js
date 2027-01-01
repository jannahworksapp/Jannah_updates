// v273 bundle 3/5 - concatenated in index.html order; each file below is unchanged.

// ===== js/convert2.js =====
// StakeCAD Survey - COORDINATE CONVERTER (v169 layout): compact top, DATA area with live preview,
// FORMAT (direction + swap with example and before/after), CONVERT last, result under it.
(function () {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const f3 = v => (+v).toFixed(3), f8 = v => (+v).toFixed(8);
    function css() {
        if (document.getElementById('cv2css')) return;
        const s = document.createElement('style'); s.id = 'cv2css';
        s.textContent = 'html body #universalModal.cv2{z-index:9500!important;left:calc(50% - 26px)!important;width:calc(100vw - 70px)!important;max-width:none!important;box-sizing:border-box}' +
            '.cv2 .sc-set-section{margin:6px 0;padding:8px}.cv2 .sc-set-title{font-size:11px;margin-bottom:4px}' +
            '.cv2-top{display:flex;gap:6px;align-items:center;font-size:12px;color:#8b949e}.cv2-top select{flex:1;min-width:0;min-height:34px;font-size:12px;padding:2px 4px}' +
            '.cv2-top label{display:flex;align-items:center;gap:4px;white-space:nowrap}.cv2-top input{width:auto;min-height:0}' +
            '.cv2 textarea{width:100%;box-sizing:border-box;font-size:12px;font-family:monospace;min-height:48px;direction:ltr}' +
            '.cv2-tbl{width:100%;border-collapse:collapse;font-size:11px;font-family:monospace,"SC Naskh",Arial,sans-serif;direction:ltr;margin-top:4px}' +
            '.cv2-tbl th{color:#58a6ff;text-align:left;font-weight:bold;padding:1px 4px}.cv2-tbl td{padding:1px 4px;color:#e6edf3;white-space:nowrap}' +
            '.cv2-tbl td.ch{color:#f0b429;font-weight:bold}.cv2-note{font-size:11px;color:#8b949e;margin-top:3px;word-break:break-word}' +
            '.cv2-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px}.cv2-bar .m-btn{flex:1 1 40%;min-height:40px}' +
            '.cv2-result{table-layout:fixed}.cv2-result th:first-child{width:28px}.cv2-result td{white-space:normal;overflow-wrap:anywhere;vertical-align:top;border-bottom:1px solid #30363d;padding:4px 2px}.cv2-result th{font-size:10px}' +
            '.cv2 #cv2Go{width:100%;min-height:46px;margin-top:4px}';
        document.head.appendChild(s);
    }
    function open() {
        css();
        let sysOpts = window.SC_zoneOptsHtml(typeof activeCoordSys !== 'undefined' ? activeCoordSys : 'UTM35N');
        const html = '<div class="cv2-top"><span>Zone</span><select id="fmCcSys">' + sysOpts + '</select><label><input type="checkbox" id="fmCcAuto" checked>AUTO</label></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">DATA</div>' +
            '<textarea id="cv2Txt" rows="2" placeholder="ID, Easting, Northing  or  ID, Lat, Lon (one per line)"></textarea>' +
            '<div class="cv2-bar"><button class="m-btn blue" id="cv2Pick">Choose file</button><button class="m-btn" style="background:#30363d;" id="cv2Tpl">Template</button></div>' +
            '<div id="cv2Prev" class="cv2-note"></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">FORMAT</div>' +
            '<div id="cv2Det" class="cv2-note" style="margin:0 0 4px;"></div>' +
            '<div class="sc-chips" id="fmCcDir"><button class="sc-chip on" data-v="fwd">' + ("+A+" ? '\u062e\u0637 \u0627\u0644\u0637\u0648\u0644/\u0627\u0644\u0639\u0631\u0636 \u0625\u0644\u0649 UTM' : 'Lat/Lon to UTM') + '</button><button class="sc-chip" data-v="inv">' + ("+A+" ? 'UTM \u0625\u0644\u0649 \u062e\u0637 \u0627\u0644\u0637\u0648\u0644/\u0627\u0644\u0639\u0631\u0636' : 'UTM to Lat/Lon') + '</button></div>' +
            '<div id="cv2Amb" style="display:none;margin-top:6px;"><div class="cv2-note" style="color:#f0b429;margin:0 0 4px;">The file does not say which column is which. Both orders are possible. Choose:</div><div class="sc-chips"><button class="sc-chip" id="cv2OLL">Lat, Lon</button><button class="sc-chip" id="cv2OLO">Lon, Lat</button></div></div>' +
            '<label class="cv2-top" style="margin-top:6px;"><input type="checkbox" id="cv2Sw"><span>Swap the two columns</span></label>' +
            '<div id="cv2Ex" class="cv2-note"></div><div id="cv2Chg"></div></div>' +
            '<button class="m-btn ok" id="cv2Go">CONVERT</button><div id="cv2Res"></div>';
        showModal('Coordinate Converter', html);
        document.getElementById('universalModal').classList.add('cv2');
        const $ = id => document.getElementById(id);
        const inp = document.createElement('input'); inp.type = 'file'; inp.id = 'cv2File'; inp.accept = '.csv,.txt,.xyz,.pts,.pnt,.dat,.kml,.gpx,.geojson,.json,.dxf,.scad,text/*'; inp.style.display = 'none'; $('modalBody').appendChild(inp);
        let src = { name: 'typed.txt', txt: '' }, orderConfirmed = false, dir = 'fwd', parsed = null, out = null, auto = { dir: 'fwd', swap: false };
        const names = () => dir === 'fwd' ? ['Lat', 'Lon'] : ['Easting', 'Northing'];
        function detect() {
            const r = parsed.rows; if (!r.length) return;
            const big = r.filter(x => Math.abs(x.a) > 1000 && Math.abs(x.b) > 1000).length;
            let o = parsed.order, d = /^(en|ne)$/.test(o) ? 'inv' : /^(latlon|lonlat)$/.test(o) ? 'fwd' : big > r.length / 2 ? 'inv' : 'fwd', swap = (o === 'lonlat');
            if (d === 'fwd' && !o) { if (r.filter(x => Math.abs(x.a) > 90).length > r.length / 2) swap = true; else { const g1 = r.filter(x => x.a > 20 && x.a < 35 && x.b > 24 && x.b < 38).length, g2 = r.filter(x => x.b > 20 && x.b < 35 && x.a > 24 && x.a < 38).length; if (g2 > g1) swap = true; } }
            if (d === 'inv' && o === 'ne') swap = true;
            if (d === 'inv' && !o && r.filter(x => x.a > 1e6 && x.b < 1e6).length > r.length / 2) swap = true;
            auto = { dir: d, swap };
        }
        const ambiguous = () => !!parsed && parsed.rows.length > 0 && !parsed.order && dir === 'fwd' && parsed.rows.every(x => Math.abs(x.a) <= 90 && Math.abs(x.b) <= 90);
        function view() {
            const sw = $('cv2Sw').checked, nm = names();
            const amb = ambiguous(); $('cv2Amb').style.display = amb ? 'block' : 'none';
            $('cv2OLL').classList.toggle('on', orderConfirmed && !sw); $('cv2OLO').classList.toggle('on', orderConfirmed && sw);
            $('fmCcDir').querySelectorAll('.sc-chip').forEach(x => x.classList.toggle('on', x.getAttribute('data-v') === dir));
            $('cv2Ex').innerHTML = dir === 'fwd' ? 'Expected order: ' + (sw ? 'Lon, Lat' : 'Lat, Lon') + '. Swap example: 30.2231, 29.4999 &harr; 29.4999, 30.2231' : 'Expected order: ' + (sw ? 'Northing, Easting' : 'Easting, Northing') + '. Swap example: 740610.163, 3346154.344 &harr; 3346154.344, 740610.163';
            if (parsed && parsed.errors && parsed.errors.length) { $('cv2Prev').innerHTML = '<span style="color:#f85149">Input refused: '+esc(parsed.errors.slice(0,5).join('; '))+'</span>'; $('cv2Chg').innerHTML=''; $('cv2Det').textContent=''; return; }
            if (!parsed || !parsed.rows.length) { $('cv2Prev').innerHTML = src.txt.trim() ? '<span style="color:#f85149">No coordinates found. Expected rows like: ID, Easting, Northing or ID, Lat, Lon.</span>' : 'No data yet. Type, paste or choose a file.'; $('cv2Chg').innerHTML = ''; $('cv2Det').textContent = ''; return; }
            const r = parsed.rows, show = r.slice(0, 3);
            $('cv2Prev').innerHTML = '<b>' + r.length + '</b> point' + (r.length > 1 ? 's' : '') + ' read from <b>' + esc(src.name) + '</b>' + ($('cv2Txt').readOnly ? '<div>Full file retained; preview is read-only. / الملف الكامل محفوظ؛ المعاينة للقراءة فقط.</div>' : '') +
                '<table class="cv2-tbl"><tr><th>ID</th><th>' + nm[0] + '</th><th>' + nm[1] + '</th></tr>' + show.map((p, i) => '<tr><td>' + esc(p.id || (i + 1)) + '</td><td>' + (sw ? p.b : p.a) + '</td><td>' + (sw ? p.a : p.b) + '</td></tr>').join('') + '</table>' + (r.length > 3 ? '<div>... ' + (r.length - 3) + ' more</div>' : '');
            $('cv2Det').innerHTML = 'Detected: <b>' + (auto.dir === 'inv' ? 'UTM (E,N) to Lat/Lon' : 'Lat/Lon to UTM') + '</b>' + (auto.swap ? ' (columns look swapped, swap is ON)' : '') + (dir !== auto.dir ? ' | you chose the other direction' : '');
            if (sw) $('cv2Chg').innerHTML = '<div class="cv2-note" style="color:#f0b429">Swap changed these:</div><table class="cv2-tbl"><tr><th>ID</th><th>Before</th><th>After</th></tr>' + show.map((p, i) => '<tr><td>' + esc(p.id || (i + 1)) + '</td><td>' + p.a + ', ' + p.b + '</td><td class="ch">' + p.b + ', ' + p.a + '</td></tr>').join('') + '</table>'; else $('cv2Chg').innerHTML = '';
        }
        function reparse(keepDir) {
            out = null; orderConfirmed = false; $('cv2Res').innerHTML = '';
            parsed = window.SC_convParse(src.name, src.txt);
            if (parsed.rows.length) { detect(); if (!keepDir) { dir = auto.dir; $('cv2Sw').checked = auto.swap; } }
            view();
        }
        $('cv2Pick').onclick = () => inp.click();
        $('cv2Tpl').onclick = () => window.SC_saveFile('Point_ID,Latitude,Longitude\nP1,0.000000,0.000000\nP2,0.000000,0.000000\n\n# For UTM to Lat/Lon use: Point_ID,Easting,Northing\n# P1,0.000,0.000\n', 'Converter-template.csv', 'text/csv', 'auto');
        inp.onchange = async () => {
            const f = inp.files[0]; if (!f) return;
            if (/\.xlsx?$/i.test(f.name)) { $('cv2Prev').innerHTML = '<span style="color:#f85149">Excel files are not read. Save the sheet as CSV and choose that file.</span>'; return; }
            let t = ''; try { t = window.SC_readText ? await window.SC_readText(f) : await f.text(); } catch (e) { $('cv2Prev').textContent = 'Could not read the file: ' + e.message; return; }
            src = { name: f.name, txt: t };
            const L = t.split(/\r?\n/); $('cv2Txt').value = L.length > 60 ? L.slice(0, 60).join('\n') + '\n... (' + (L.length - 60) + ' more lines in the file)' : t; $('cv2Txt').dataset.full = L.length > 60 ? '1' : ''; $('cv2Txt').readOnly = L.length > 60; $('cv2Txt').title = L.length > 60 ? 'Full file retained. Preview is read-only; choose another file to replace it. / الملف الكامل محفوظ. المعاينة للقراءة فقط؛ اختر ملفاً آخر لاستبداله.' : '';
            reparse(false);
        };
        $('cv2Txt').oninput = () => { $('cv2Txt').dataset.full = ''; src = { name: 'typed text', txt: $('cv2Txt').value }; reparse(false); };
        $('fmCcDir').querySelectorAll('.sc-chip').forEach(b => b.onclick = () => { dir = b.getAttribute('data-v'); out = null; $('cv2Res').innerHTML = ''; view(); });
        $('cv2OLL').onclick = () => { orderConfirmed = true; $('cv2Sw').checked = false; out = null; $('cv2Res').innerHTML = ''; view(); };
        $('cv2OLO').onclick = () => { orderConfirmed = true; $('cv2Sw').checked = true; out = null; $('cv2Res').innerHTML = ''; view(); };
        $('cv2Sw').onchange = () => { orderConfirmed = true; out = null; $('cv2Res').innerHTML = ''; view(); };
        ['fmCcSys','fmCcAuto'].forEach(id => $(id).addEventListener('change', () => {out=null;$('cv2Res').innerHTML='';}));
        $('cv2Go').onclick = async () => {
            out = null; $('cv2Res').innerHTML = '';
            const beforeTxt=src.txt,beforeDir=dir;
            if (parsed && parsed.errors && parsed.errors.length) { $('cv2Res').textContent = 'Conversion stopped: correct invalid rows first. / التحويل موقوف: صحح الصفوف غير الصالحة أولاً.'; return; }
            if (!parsed || !parsed.rows.length) { $('cv2Res').innerHTML = '<div class="cv2-note" style="color:#f85149">Enter or load some points first.</div>'; return; }
            if (ambiguous() && !orderConfirmed) { $('cv2Res').innerHTML = '<div class="cv2-note" style="color:#f0b429">Choose Lat, Lon or Lon, Lat first. Both columns fit either order. / اختر ترتيب خط العرض والطول أولاً. كلا الترتيبين محتمل.</div>'; return; }
            const sw = $('cv2Sw').checked, aut = $('fmCcAuto').checked, sys0 = $('fmCcSys').value, res = [], errs = [];
            if (dir==='inv' && !(await SC_confirm(window.SC_one('إحداثيات UTM لا تحدد نطاقها. تأكد أن نطاق المصدر هو ' + sys0 + '. النطاق الخطأ يغيّر خط الطول بنحو 6 درجات.', 'UTM coordinates do not identify their zone. Confirm the source zone is ' + sys0 + '. A wrong zone shifts longitude by about 6 degrees.')))) return;
            if (!$('cv2Go') || src.txt!==beforeTxt || dir!==beforeDir || $('cv2Sw').checked!==sw || $('fmCcSys').value!==sys0 || $('fmCcAuto').checked!==aut) return;
            parsed.rows.forEach((p, i) => {
                const a = sw ? p.b : p.a, b = sw ? p.a : p.b;
                try {
                    if (![a,b].every(Number.isFinite) || (p.z !== undefined && !Number.isFinite(p.z))) throw new Error('non-finite coordinate');
                    if (dir === 'fwd') { if (Math.abs(a) > 90 || Math.abs(b) > 180) throw new Error('lat/lon out of range'); let s = sys0; if (aut) { const zn = Math.max(1, Math.min(60, Math.floor((b + 180) / 6) + 1)), k = 'UTM' + zn + (a < 0 ? 'S' : 'N'); if (COORD_SYSTEMS.has(k)) s = k; } const g = latLonToGrid(a, b, s); if (![g.e,g.n].every(Number.isFinite)) throw new Error('projection is not finite'); res.push({ id: p.id || String(i + 1), lat: a, lon: b, e: g.e, n: g.n, z: p.z, sys: s, code: p.code }); }
                    else { const ll = gridToLatLon(a, b, sys0); if (!isFinite(ll.lat) || !isFinite(ll.lon)) throw new Error('bad E/N'); res.push({ id: p.id || String(i + 1), lat: ll.lat, lon: ll.lon, e: a, n: b, z: p.z, sys: sys0, code: p.code }); }
                } catch (e) { errs.push('row ' + (i + 1) + ': ' + e.message); }
            });
            if (errs.length) { $('cv2Res').innerHTML = '<div class="cv2-note" style="color:#f85149">Conversion stopped. No rows exported or plotted. / توقف التحويل. لم يتم تصدير أو رسم أي صف.<br>'+esc(errs.slice(0,5).join('; '))+'</div>'; return; }
            out = res;
            const show = res.slice(0, 5), orderTxt = dir === 'fwd' ? (sw ? 'read as Lon, Lat' : 'read as Lat, Lon') : (sw ? 'read as Northing, Easting' : 'read as Easting, Northing'), zoneTxt = res.length ? (res.every(x => x.sys === res[0].sys) ? res[0].sys : 'mixed zones') : sys0;
            $('cv2Res').innerHTML = '<div class="sc-set-section"><div class="sc-set-title">RESULT (' + esc(zoneTxt) + ') - ' + res.length + ' converted, ' + orderTxt + (errs.length ? ', ' + errs.length + ' skipped' : '') + '</div>' +
                '<table class="cv2-tbl cv2-result"><tr><th>ID</th><th>'+ (dir==='fwd'?'Lat / Lon':'E / N (m)') +'</th><th>'+ (dir==='fwd'?'E / N (m)':'Lat / Lon') +'</th></tr>' + show.map(x => '<tr><td style="color:#58a6ff">' + esc(x.id) + '</td><td>' + (dir==='fwd'?f8(x.lat)+'<br>'+f8(x.lon):f3(x.e)+'<br>'+f3(x.n)) + '</td><td>' + (dir==='fwd'?f3(x.e)+'<br>'+f3(x.n):f8(x.lat)+'<br>'+f8(x.lon)) + '</td></tr>').join('') + '</table>' + (res.length > 5 ? '<div class="cv2-note">... ' + (res.length - 5) + ' more (all included when you save or plot)</div>' : '') +
                (errs.length ? '<div class="cv2-note" style="color:#f85149">' + esc(errs.slice(0, 3).join('; ')) + '</div>' : '') +
                '<div class="cv2-bar"><button class="m-btn ok" id="cv2Plot">Plot on drawing</button><button class="m-btn blue" id="cv2Csv">Save CSV</button><button class="m-btn blue" id="cv2Kml">Save KML</button><button class="m-btn blue" id="cv2Gj">Save GeoJSON</button>' +
                (window.SC_canOpenIn && SC_canOpenIn() ? '<button class="m-btn blue" id="cv2Open">Open in app (Earth, Maps.me)</button>' : '') + '</div></div>';
            const base = () => (src.name.replace(/\.[^.]+$/, '') || 'points').replace(/\s+/g, '_') + '-converted';
            const csvCell = v => { const s=String(v); return /[",\r\n]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s; };
            const csv = () => 'Point_ID,Latitude,Longitude,Easting,Northing,Elevation,Zone\n' + out.map(x => [x.id, x.lat, x.lon, x.e, x.n, x.z === undefined ? '' : x.z, x.sys].map(csvCell).join(',')).join('\n') + '\n';
            const kml = () => '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n' + out.map(x => '<Placemark><name>' + String(x.id).replace(/[<&>]/g, '') + '</name><Point><coordinates>' + x.lon + ',' + x.lat + ',' + (x.z || 0) + '</coordinates></Point></Placemark>').join('\n') + '\n</Document></kml>\n';
            const gj = () => JSON.stringify({ type: 'FeatureCollection', features: out.map(x => ({ type: 'Feature', properties: { id: x.id, easting: x.e, northing: x.n, zone: x.sys }, geometry: { type: 'Point', coordinates: [x.lon, x.lat].concat(x.z === undefined || isNaN(x.z) ? [] : [x.z]) } })) }, null, 1);
            const say = r => { Promise.resolve(r).then(m => { if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = String(m); }); };
            $('cv2Csv').onclick = () => say(window.SC_saveFile(csv(), base() + '.csv', 'text/csv', 'auto'));
            $('cv2Kml').onclick = () => say(window.SC_saveFile(kml(), base() + '.kml', 'application/vnd.google-earth.kml+xml', 'auto'));
            $('cv2Gj').onclick = () => say(window.SC_saveFile(gj(), base() + '.geojson', 'application/geo+json', 'auto'));
            if ($('cv2Open')) $('cv2Open').onclick = () => say(window.SC_nativeOpen(new Blob([kml()], { type: 'application/vnd.google-earth.kml+xml' }), base() + '.kml', 'application/vnd.google-earth.kml+xml'));
            $('cv2Plot').onclick = () => {
                if (!out.length) return;
                const target = (typeof activeCoordSys !== 'undefined' && COORD_SYSTEMS.has(activeCoordSys)) ? activeCoordSys : null;
                if (!target) { cmdPrompt.innerText = 'PLOT STOPPED: the drawing zone is not set, nothing plotted'; return; }
                const pts = []; let moved = 0;
                for (const x of out) { let e = x.e, n = x.n; if (x.sys !== target) { try { const g = latLonToGrid(x.lat, x.lon, target); e = g.e; n = g.n; moved++; } catch (_) { cmdPrompt.innerText = 'PLOT STOPPED: could not reproject row ' + x.id; return; } } if (![e,n].every(Number.isFinite)) { cmdPrompt.innerText='PLOT STOPPED: non-finite coordinate'; return; } pts.push({ type: 'point', id: String(x.id), e, n, z: x.z || 0, code: x.code || 'CONV', layer: 'POINTS' }); }
                saveHistory(); pts.forEach(p => entities.push(p));
                closeModal(); render(); try { zoomExtents(); } catch (_) {}
                cmdPrompt.innerText = 'PLOTTED ' + pts.length + (pts.length === 1 ? ' POINT' : ' POINTS') + ' in ' + target + (moved ? ' (' + moved + ' reprojected from other zones)' : '');
            };
        };
        view();
    }
    window.SC_openCoordConv = open;
    const sm = window.showModal;
    window.showModal = function () { const m = document.getElementById('universalModal'); if (m) m.classList.remove('cv2'); const r = sm.apply(this, arguments); if (m && /Import|Converter/.test(String(arguments[0]))) m.classList.add('cv2'); return r; };
    const cm = window.closeModal;
    window.closeModal = function () { const m = document.getElementById('universalModal'); if (m) m.classList.remove('cv2'); return cm.apply(this, arguments); };
    window.SC_convOpenV2 = open; css();
})();

// ===== js/calc2.js =====
// StakeCAD Survey - TRAVERSE and LEVELING dialogs (v171): steps Input > Review > Check > Result, paste/import in, copy/save out,
// English + Arabic labels, a Help button, input fields stay English/Latin.
(function () {
    const C = () => window.SC_calc;
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const AR = k => (window.SC_AR && window.SC_AR[k]) || '';
    const B = k => document.documentElement.getAttribute('data-sc-lang') === 'ar' ? '<span class="cv-ar" data-no-i18n>' + (AR(k) ? esc(AR(k)) : esc(k)) + '</span>' : esc(k); // v274: English mode has no Arabic; Arabic mode shows one label (the Arabic), not the pack's translation plus a second span
    const $ = id => document.getElementById(id);
    function css() {
        if ($('calc2css')) return; const s = document.createElement('style'); s.id = 'calc2css';
        s.textContent = 'html:not([data-sc-lang=ar]) .cv-ar{display:none}.cv-ar{color:#8b949e;font-weight:normal;direction:rtl;unicode-bidi:isolate}' +
            '#universalModal.cv2 .c2-step{font-size:11px;color:#58a6ff;margin:0 0 6px}.c2 label{display:block;font-size:12px;margin:6px 0 2px;color:#c9d1d9}.c2 input,.c2 select,.c2 textarea{width:100%;box-sizing:border-box;font-size:13px;min-height:36px}' +
            '.c2 textarea{font-family:monospace;min-height:84px;direction:ltr}.c2 .row2{display:flex;gap:6px}.c2 .row2>*{flex:1;min-width:0}.c2 .bar{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.c2 .bar .m-btn{flex:1 1 40%;min-height:40px}' +
            '.c2 table{width:100%;border-collapse:collapse;font-size:11px;font-family:\'SC MonoNum\',\'SC ArabicShaped\',monospace,sans-serif;direction:ltr}.c2 th{color:#58a6ff;text-align:left;padding:1px 3px}.c2 td{padding:1px 3px;white-space:nowrap}.c2 .tw{max-height:150px;overflow:auto;border:1px solid #30363d;border-radius:6px}' +
            '.c2 .kv{font-size:12px;line-height:1.7}.c2 .bad{color:#f85149}.c2 .good{color:#3fb950}.c2 .warn{color:#f0b429}' +
            '#universalModal.sc-hasHelp #modalTitle{padding-right:112px;box-sizing:border-box}' +
            '#scHelpBtn{position:absolute;top:6px;right:62px;width:44px;height:44px;border-radius:22px;border:1px solid #58a6ff;background:#161b22;color:#58a6ff;font-size:20px;font-weight:bold;z-index:5}' +
            '#scHelpPane{position:absolute;left:0;right:0;top:0;bottom:0;background:#161b22;z-index:6;overflow:auto;padding:14px;border-radius:12px}#scHelpPane h4{color:#58a6ff;margin:10px 0 4px;font-size:13px}#scHelpPane p,#scHelpPane li{font-size:12px;line-height:1.55;margin:2px 0}#scHelpPane .ar{direction:rtl;text-align:right;color:#e6edf3}#scHelpPane .en{direction:ltr;text-align:left}#scHelpPane hr{border:0;border-top:1px solid #30363d;margin:10px 0}';
        document.head.appendChild(s);
    }
    // ---- Help button (every complex dialog) ----
    const HELP = {};
    window.SC_registerHelp = (re, en, ar) => { HELP[re.source] = { re, en, ar }; };
    function helpFor(title) { for (const k in HELP) if (HELP[k].re.test(title)) return HELP[k]; return null; }
    // v3590 (Main 17:24): inside an Arabic help block a list of Latin tokens separated by neutrals
    // (CSV, TXT, KML ...) was laid out in reverse: bidi splits it into separate LTR runs and orders
    // those runs right to left. One dir="ltr" span over the whole non-Arabic run keeps the list in
    // its own order, and the Arabic around it still reads right to left.
    const SC_AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
    window.SC_wrapLTR = function (root) {
        if (!root || !root.querySelectorAll) return 0;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
        let made = 0;
        nodes.forEach(n => {
            const t = n.nodeValue; if (!t || !/[A-Za-z0-9]/.test(t)) return;
            const par = n.parentNode; if (par && par.getAttribute && par.getAttribute('dir') === 'ltr') return;
            const segs = []; let cur = '', kind = null;
            for (const ch of t) { const a = SC_AR.test(ch); if (kind === null || a === kind) { cur += ch; } else { segs.push({ t: cur, a: kind }); cur = ch; } kind = a; }
            if (cur) segs.push({ t: cur, a: kind });
            if (!segs.some(s => !s.a && /[A-Za-z0-9]/.test(s.t))) return;
            const frag = document.createDocumentFragment();
            segs.forEach(s => {
                if (!s.a && /[A-Za-z0-9]/.test(s.t)) { const sp = document.createElement('span'); sp.setAttribute('dir', 'ltr'); sp.textContent = s.t; frag.appendChild(sp); made++; }
                else frag.appendChild(document.createTextNode(s.t));
            });
            n.parentNode.replaceChild(frag, n);
        });
        return made;
    };
    function attachHelp(title) {
        const m = $('universalModal'); if (!m) return; const old = $('scHelpBtn'); if (old) old.remove(); m.classList.remove('sc-hasHelp'); const op = $('scHelpPane'); if (op) op.remove();
        const h = helpFor(String(title)); if (!h) return;
        const b = document.createElement('button'); b.id = 'scHelpBtn'; b.type = 'button'; b.textContent = '?'; b.title = 'Help / مساعدة'; b.setAttribute('aria-label', 'Help');
        b.onclick = () => { const p = document.createElement('div'); p.id = 'scHelpPane'; p.setAttribute('data-no-i18n', '1'); /* v3788 (Main 23 Dec 16:40): in the Arabic interface the Arabic block comes FIRST and the English follows it. Only the order
   changes - the same two blocks, the same text, the same <hr> between them. */
        const _enB = '<div class="en">' + (h.en == null ? '' : h.en) + '</div>', _arB = '<div class="ar" lang="ar">' + (h.ar == null ? '' : h.ar) + '</div>';
        const _isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        p.innerHTML = '<button type="button" class="m-btn blue" id="scHelpClose" style="width:100%;min-height:40px;">Close / إغلاق</button>' + (_isAr ? (_arB + '<hr>' + _enB) : (_enB + '<hr>' + _arB)); m.appendChild(p); try { window.SC_wrapLTR(p.querySelector('.ar')); } catch (_) {} $('scHelpClose').onclick = () => p.remove(); p.scrollTop = 0; };
        m.appendChild(b); m.classList.add('sc-hasHelp'); // v273: the title leaves room for the ? button (it used to sit on top of the last words at 240)
    }
    const sm = window.showModal;
    window.showModal = function (title) { const r = sm.apply(this, arguments); try { attachHelp(title); } catch (_) {} return r; };
    // ---- data in / out helpers ----
    async function pasteInto(ta, say) { try { const t = await navigator.clipboard.readText(); if (t) { ta.value = t; ta.dispatchEvent(new Event('input')); return; } } catch (_) {} ta.focus(); say(B('Paste')); }
    function importInto(ta) { const f = document.createElement('input'); f.type = 'file'; f.accept = '.csv,.txt,.dat,.xyz,.pts,text/*'; f.onchange = async () => { const x = f.files[0]; if (!x) return; try { ta.value = window.SC_readText ? await window.SC_readText(x) : await x.text(); ta.dispatchEvent(new Event('input')); } catch (e) { alert('Could not read the file: ' + e.message); } }; f.click(); }
    function copyText(t, say) { if (!t) { say('Nothing to copy'); return; } const done = () => { if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = 'Copied'; }; try { navigator.clipboard.writeText(t).then(done, () => { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (_) {} a.remove(); done(); }); } catch (_) { done(); } }
    const save = (txt, name, mime) => Promise.resolve(window.SC_saveFile(txt, name, mime, 'auto')).then(m => { if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = String(m || ('SAVED ' + name)); });
    const dxf = (pts, lines) => '0\nSECTION\n2\nENTITIES\n' + pts.map(p => '0\nPOINT\n8\nTRAVERSE\n10\n' + p.e + '\n20\n' + p.n + '\n30\n0\n').join('') + lines.map(l => '0\nLINE\n8\nTRAVERSE\n10\n' + l[0].e + '\n20\n' + l[0].n + '\n30\n0\n11\n' + l[1].e + '\n21\n' + l[1].n + '\n31\n0\n').join('') + '0\nENDSEC\n0\nEOF\n';
    function parseLines(text, nf) {
        return String(text || '').replace(/\r/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^[#\/]/.test(l)).map(l => { let t; const dc = x => /^[+-]?\d+,\d+$/.test(x) ? x.replace(',', '.') : x;
                if (/[;\t]/.test(l)) t = l.split(/[;\t]/).map(x => dc(x.trim())); // ; or tab separate fields, so a comma inside a field is a decimal comma
                else if (/\d,\d/.test(l) && /\s/.test(l) && !/,\s/.test(l) && l.split(/\s+/).every(x => /^[+-]?\d+(,\d+)?$/.test(x) || !/,/.test(x))) t = l.split(/\s+/).map(dc); // "100,5 90": spaces separate, comma is decimal
                else if (/,/.test(l)) t = l.split(',').map(x => x.trim()); else t = l.split(/\s+/); return t; });
    }
    function stepHead(n, names) {
        /* v3587 (Main 17:02, from the v3586 screenshots): the wizard showed two different heads - «الخطوة 1/4: الإدخال ‹ مراجعة ‹ فحص ‹ النتيجة»
           on step 1 and «Input > Review > الفحص > Result» on step 3. One head now, in one language, with its own direction. */
        const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        const S = { Input: 'الإدخال', Review: 'مراجعة', Check: 'الفحص', Result: 'النتيجة' }, D = ['٠', '١', '٢', '٣', '٤'];
        if (_ar) return '<div class="c2-step" dir="rtl" style="direction:rtl;unicode-bidi:plaintext;text-align:right;">' + 'الخطوة ' + D[n] + '/٤: ' + names.map((x, i) => (i + 1 === n ? '<b>' + esc(S[x] || x) + '</b>' : esc(S[x] || x))).join(' \u2039 ') + '</div>';
        return '<div class="c2-step" dir="ltr">Step ' + n + '/4: ' + names.map((x, i) => (i + 1 === n ? '<b>' + esc(x) + '</b>' : esc(x))).join(' > ') + '</div>'; }
    const STEPS = ['Input', 'Review', 'Check', 'Result'];
    try { css(); } catch (_) {}

    // ================== TRAVERSE ==================
    let T = { E: '', N: '', back: '', mode: 'az', text: '', closed: null, method: 'bowditch', dec: '4' }; // v3586 (Mando 21 Dec 16:57): no silent default - the run asks ON or OFF
    function openTraverse() {
        css(); try { closeDropdowns(); } catch (_) {}
        const html = '<div class="c2">' + stepHead(1, STEPS) +
            '<div class="row2"><div><label>' + B('Easting') + '</label><input id="c2E" inputmode="decimal" value="' + esc(T.E) + '"></div><div><label>' + B('Northing') + '</label><input id="c2N" inputmode="decimal" value="' + esc(T.N) + '"></div></div>' +
            '<button class="m-btn blue" id="c2Pick" style="width:100%;margin-top:6px;">' + B('Pick from drawing') + '</button>' +
            '<div class="row2"><div><label>' + B('Legs') + '</label><select id="c2Mode"><option value="az">' + esc('Azimuth') + '</option><option value="brg">' + esc('Bearing') + '</option><option value="ang">' + esc('Angle right') + '</option></select></div>' +
            '<div><label>' + B('Backsight azimuth') + '</label><input id="c2Back" inputmode="decimal" placeholder="0-00-00" value="' + esc(T.back) + '"></div></div>' +
            '<label id="c2Hint"></label><textarea id="c2Txt" placeholder="100.000, 45-30-00&#10;85.250, 132-10-30"></textarea>' +
            '<div class="bar"><button class="m-btn" id="c2PasteB" style="background:#30363d;">' + B('Paste') + '</button><button class="m-btn" id="c2ImpB" style="background:#30363d;">' + B('Import file') + '</button></div>' +
            '<div class="row2"><div><label>' + B('Adjustment') + '</label><select id="c2Meth"><option value="bowditch">Bowditch (compass)</option><option value="transit">Transit</option></select></div><div><label>' + B('Decimals') + '</label><select id="c2Dec"><option>3</option><option>4</option><option>5</option></select></div></div>' +
            '<div class="row2" style="align-items:center;gap:6px;"><label style="margin:0;flex:1 1 100%;direction:rtl;unicode-bidi:plaintext;text-align:right;">' + B('Closed loop back to start') + ' - ' + B('مفتوح / مقفول؟','ON / OFF?') + '</label>' +
            '<button class="m-btn" id="c2ClosedOn" style="flex:1;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '\u0645\u0641\u0639\u0651\u0644' : 'ON') + '</button><button class="m-btn" id="c2ClosedOff" style="flex:1;">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '\u0645\u0639\u0637\u0651\u0644' : 'OFF') + '</button></div>' +
            '<div id="c2Msg" class="kv bad"></div><div class="bar"><button class="m-btn ok" id="c2Next" style="flex:1 1 100%;">' + B('Next: review') + '</button></div></div>';
        showModal('Traverse', html); $('universalModal').classList.add('cv2');
        $('c2Mode').value = T.mode; $('c2Txt').value = T.text; $('c2Meth').value = T.method; $('c2Dec').value = T.dec;
        /* v3586 (Mando's order 21 Dec 16:57): the traverse asks ON or OFF for the closed loop every time it runs. There is no
           silent default: the previous build started with the closure ON, so an open traverse had its closure correction
           distributed over the legs and Easting came out zero. Until the user picks, «Next» does not continue. */
        const paintClosed = () => { const on = $('c2ClosedOn'), off = $('c2ClosedOff'); if (!on || !off) return;
            on.style.background = T.closed === true ? '#238636' : '#30363d'; off.style.background = T.closed === false ? '#da3633' : '#30363d'; };
        if ($('c2ClosedOn')) $('c2ClosedOn').onclick = () => { T.closed = true; paintClosed(); };
        if ($('c2ClosedOff')) $('c2ClosedOff').onclick = () => { T.closed = false; paintClosed(); };
        paintClosed();
        const hint = () => { const m = $('c2Mode').value; $('c2Hint').innerHTML = B(m === 'az' ? 'Lines: length, azimuth' : m === 'brg' ? 'Lines: length, bearing (N45-30-00E)' : 'Lines: length, angle right (last line: closing angle only)'); };
        hint(); $('c2Mode').onchange = hint;
        const save0 = () => { T = { E: $('c2E').value, N: $('c2N').value, back: $('c2Back').value, mode: $('c2Mode').value, text: $('c2Txt').value, closed: T.closed, method: $('c2Meth').value, dec: $('c2Dec').value }; };
        $('c2PasteB').onclick = () => pasteInto($('c2Txt'), () => {}); $('c2ImpB').onclick = () => importInto($('c2Txt'));
        $('c2Pick').onclick = () => { save0(); if (typeof window.SC_fmPickPoint === 'function') window.SC_fmPickPoint(ent => { openTraverse(); if (ent) { T.E = String(ent.e); T.N = String(ent.n); openTraverse(); } }); else { cmdPrompt.innerText = 'Pick is not available here'; } };
        $('c2Next').onclick = () => { if (T.closed !== true && T.closed !== false) { const m = $('c2Msg'); if (m) m.textContent = String(B('Choose ON or OFF for the closed loop first')).replace(/<[^>]*>/g, '');   /* v4102 (Main 10:14, screenshot): B() returns a <span> for the Arabic pass and this line put it in with textContent, so the tags showed on screen. Same sentence, same place, same colour - only the tags are gone. The Arabic of this sentence is not added (waiting on the owner). */ return; } save0(); review(); };
    }
    function trav() { const N = window.SC_normDigits || (x => x); const E0 = window.SC_num(N(T.E)), N0 = window.SC_num(N(T.N)); const rows = parseLines(N(T.text)).map(t => ({ len: t.length > 1 ? t[0] : '', val: t.length > 1 ? t.slice(1).join(' ') : t[0] })); return { E0, N0, parsed: C().legsFromLines(rows, T.mode, C().parseAngle(N(T.back))) }; }
    function review() {
        const d = trav(), errs = d.parsed.errs.slice(); if (!Number.isFinite(d.E0) || !Number.isFinite(d.N0)) errs.unshift('start point is missing or invalid'); if (d.parsed.legs.length < 2) errs.push('at least 2 legs are needed');
        const dec = +T.dec, rows = d.parsed.legs.map((l, i) => '<tr><td>L' + (i + 1) + '</td><td>' + l.len.toFixed(3) + '</td><td>' + C().fmtDMS(l.az, 1) + '</td><td>' + l.az.toFixed(5) + '</td></tr>').join('');
        const html = '<div class="c2">' + stepHead(2, STEPS) + '<div class="kv"><b>' + B('Review the data') + '</b><br>E ' + (isNaN(d.E0) ? '?' : d.E0.toFixed(dec)) + ' | N ' + (isNaN(d.N0) ? '?' : d.N0.toFixed(dec)) + '</div>' +
            '<div class="tw"><table><tr><th>#</th><th>Len</th><th>Az DMS</th><th>Az deg</th></tr>' + rows + '</table></div>' +
            (errs.length ? '<div class="kv bad">' + errs.map(esc).join('<br>') + '</div>' : '') +
            '<div class="bar"><button class="m-btn" id="c2Bk" style="background:#30363d;">' + B('Back') + '</button><button class="m-btn ok" id="c2Go"' + (errs.length ? ' disabled style="opacity:.4"' : '') + '>' + B('Looks right, check closure') + '</button></div></div>';
        showModal('Traverse', html); $('universalModal').classList.add('cv2'); $('c2Bk').onclick = openTraverse; if (!errs.length) $('c2Go').onclick = () => check(d);
    }
    // v262 (Main 17:47): a perfect loop printed float noise (1:10,591,575,380,780,044). The printed ratio is capped.
    const precTxt = p => p === Infinity ? '\u221e' : (p >= 1e6 ? '1,000,000+' : Math.round(p).toLocaleString('en-US'));
    function check(d) {
        const dec = +T.dec, angMis = d.parsed.angMis, r0 = C().traverse(d.E0, d.N0, d.parsed.legs, { closed: T.closed, method: T.method, angMis: angMis });
        if (![r0.perim,r0.lin,r0.area,...r0.adj.flatMap(p=>[p.e,p.n])].every(Number.isFinite)) { alert(window.SC_one('توقف المضلع: نتيجة غير صالحة. راجع المدخلات.', 'Traverse stopped: non-finite result. Check inputs.')); return; }
        const verdict = !T.closed ? '<span class="warn">' + esc('Open traverse: no adjustment') + '</span>' : (r0.prec >= 5000 ? '<span class="good">' + esc('Within tolerance (1:5000 or better)') + '</span>' : '<span class="bad">' + esc('Outside tolerance (worse than 1:5000)') + '</span>');
        const html = '<div class="c2">' + stepHead(3, STEPS) + '<div class="kv"><b>' + B('Closure before adjustment') + '</b><br>' + B('Perimeter') + ': ' + r0.perim.toFixed(dec) + ' m<br>' +
            (T.closed ? 'dE ' + r0.misE.toFixed(dec + 1) + ' | dN ' + r0.misN.toFixed(dec + 1) + '<br>' + B('Linear misclosure') + ': <b>' + r0.lin.toFixed(dec + 1) + ' m</b><br>' + B('Precision') + ': <b>1 : ' + precTxt(r0.prec) + '</b><br>' : '') +
            (angMis != null ? B('Angular misclosure') + ': <b>' + C().fmtDMS(Math.abs(angMis), 1) + (angMis < 0 ? ' (-)' : ' (+)') + '</b> (' + angMis.toFixed(5) + '\u00b0), ' + esc('corrected equally over ' + (d.parsed.legs.length + 1) + ' angles') + '<br>' : '') +
            verdict + '</div><div class="bar"><button class="m-btn red" id="c2Rej" style="background:#7d1f1f;">' + B('Reject, edit data') + '</button><button class="m-btn ok" id="c2Acc">' + B('Accept and adjust') + '</button></div></div>';
        showModal('Traverse', html); $('universalModal').classList.add('cv2'); $('c2Rej').onclick = openTraverse; $('c2Acc').onclick = () => result(d, r0);
    }
    function result(d, r) {
        const dec = +T.dec, fed = (typeof FEDDAN !== 'undefined' ? FEDDAN : 4200.833);
        const corrRows = r.corr.map((c, i) => '<tr><td>L' + (i + 1) + '</td><td>' + c.e.toFixed(dec + 1) + '</td><td>' + c.n.toFixed(dec + 1) + '</td></tr>').join('');
        const ptRows = r.adj.map((p, i) => '<tr><td>T' + (i + 1) + '</td><td>' + p.e.toFixed(dec) + '</td><td>' + p.n.toFixed(dec) + '</td></tr>').join('');
        const legRows = r.adjLegs.map((l, i) => '<tr><td>T' + (i + 1) + '-T' + (i + 2) + '</td><td>' + l.len.toFixed(dec) + '</td><td>' + C().fmtDMS(l.az, 1) + '</td></tr>').join('');
        const html = '<div class="c2">' + stepHead(4, STEPS) + '<div class="kv"><b>' + B('Adjusted result') + '</b> (' + (T.closed ? (T.method === 'transit' ? 'Transit' : 'Bowditch') : esc('Open traverse: no adjustment')) + ')<br>' +
            (T.closed ? B('Check after adjustment') + ': ' + (r.closeCheck).toFixed(dec + 2) + ' m <span class="good">\u2713</span><br>' + B('Area') + ': <b>' + r.area.toFixed(3) + ' m\u00b2</b> = ' + (r.area / fed).toFixed(5) + ' fed<br>' : '') + '</div>' +
            (T.closed ? '<div class="kv"><b>' + B('Corrections per leg') + '</b></div><div class="tw"><table><tr><th>Leg</th><th>dE</th><th>dN</th></tr>' + corrRows + '</table></div>' : '') +
            '<div class="kv"><b>' + B('Adjusted coordinates') + '</b></div><div class="tw"><table><tr><th>Pt</th><th>E</th><th>N</th></tr>' + ptRows + '</table></div>' +
            '<div class="tw" style="margin-top:6px;"><table><tr><th>Leg</th><th>Len</th><th>Az</th></tr>' + legRows + '</table></div>' +
            '<div class="bar"><button class="m-btn ok" id="c2Plot">' + B('Plot to drawing') + '</button><button class="m-btn blue" id="c2Copy">' + B('Copy results') + '</button><button class="m-btn blue" id="c2Csv">' + B('Save CSV') + '</button><button class="m-btn blue" id="c2Kml">' + B('Save KML') + '</button><button class="m-btn blue" id="c2Dxf">' + B('Save DXF') + '</button><button class="m-btn" id="c2Bk2" style="background:#30363d;">' + B('Back') + '</button></div></div>';
        showModal('Traverse', html); $('universalModal').classList.add('cv2');
        const csv = () => 'Station,Easting,Northing\n' + r.adj.map((p, i) => 'T' + (i + 1) + ',' + p.e + ',' + p.n).join('\n') + '\nPerimeter_m,' + r.perim + (T.closed ? '\nLinear_misclosure_m,' + r.lin + '\nPrecision,1:' + (r.prec === Infinity ? 'inf' : (r.prec >= 1e6 ? '1000000+' : Math.round(r.prec))) + '\nArea_m2,' + r.area + '\n' : '\n');
        const txt = () => 'TRAVERSE (' + (T.closed ? T.method : 'open') + ')\n' + csv();
        const kml = () => { const sys = (typeof activeCoordSys !== 'undefined') ? activeCoordSys : 'UTM35N'; const ll = r.adj.map(p => gridToLatLon(p.e, p.n, sys)); return '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n' + ll.map((p, i) => '<Placemark><name>T' + (i + 1) + '</name><Point><coordinates>' + p.lon + ',' + p.lat + ',0</coordinates></Point></Placemark>').join('\n') + '\n<Placemark><name>Traverse</name><LineString><tessellate>1</tessellate><coordinates>' + ll.map(p => p.lon + ',' + p.lat + ',0').join(' ') + '</coordinates></LineString></Placemark>\n</Document></kml>\n'; };
        $('c2Copy').onclick = () => copyText(txt(), m => { cmdPrompt.innerText = m; }); $('c2Csv').onclick = () => save(csv(), 'Traverse.csv', 'text/csv');
        $('c2Kml').onclick = () => save(kml(), 'Traverse.kml', 'application/vnd.google-earth.kml+xml');
        $('c2Dxf').onclick = () => save(dxf(r.adj, r.adj.slice(0, -1).map((p, i) => [p, r.adj[i + 1]])), 'Traverse.dxf', 'application/dxf');
        $('c2Bk2').onclick = () => check(d);
        $('c2Plot').onclick = () => { saveHistory(); r.adj.forEach((p, i) => entities.push({ type: 'point', id: 'T' + (i + 1), e: p.e, n: p.n, z: 0, code: 'TRAV', layer: 'TRAVERSE' })); r.adj.slice(0, -1).forEach((p, i) => entities.push({ type: 'line', p1: { e: p.e, n: p.n, z: 0 }, p2: { e: r.adj[i + 1].e, n: r.adj[i + 1].n, z: 0 }, layer: 'TRAVERSE' })); closeModal(); try { zoomExtents(); } catch (_) {} render(); cmdPrompt.innerText = 'TRAVERSE PLOTTED (' + r.adj.length + (r.adj.length === 1 ? ' point' : ' points') + ', layer TRAVERSE)'; };
    }
    // ================== LEVELING ==================
    let L = { start: '100', close: '', K: '', method: 'rf', text: 'A, 2.500, ,\nB, , 1.000, \nCP1, 2.000, , 1.500\nC, , , 1.000', dec: '3' };
    function openLeveling() {
        css(); try { closeDropdowns(); } catch (_) {}
        const html = '<div class="c2">' + stepHead(1, STEPS) +
            '<div class="row2"><div><label>' + B('Start RL') + '</label><input id="l2S" inputmode="decimal" value="' + esc(L.start) + '"></div><div><label>' + B('Known closing RL (optional)') + '</label><input id="l2C" inputmode="decimal" value="' + esc(L.close) + '"></div></div>' +
            '<div class="row2"><div><label>' + B('Method') + '</label><select id="l2M"><option value="rf">Rise and Fall</option><option value="hpc">Height of Collimation</option></select></div><div><label>' + B('Route length K (km, optional)') + '</label><input id="l2K" inputmode="decimal" value="' + esc(L.K) + '"></div></div>' +
            '<label>' + B('Booking: ID, BS, IS, FS') + '</label><textarea id="l2T"></textarea>' +
            '<div class="bar"><button class="m-btn" id="l2P" style="background:#30363d;">' + B('Paste') + '</button><button class="m-btn" id="l2I" style="background:#30363d;">' + B('Import file') + '</button></div>' +
            '<div class="row2"><div><label>' + B('Decimals') + '</label><select id="l2D"><option>3</option><option>4</option><option>5</option></select></div></div>' +
            '<div class="bar"><button class="m-btn ok" id="l2N" style="flex:1 1 100%;">' + B('Next: review') + '</button></div></div>';
        showModal('Leveling', html); $('universalModal').classList.add('cv2');
        $('l2M').value = L.method; $('l2T').value = L.text; $('l2D').value = L.dec;
        const sv = () => { L = { start: $('l2S').value, close: $('l2C').value, K: $('l2K').value, method: $('l2M').value, text: $('l2T').value, dec: $('l2D').value }; };
        $('l2P').onclick = () => pasteInto($('l2T'), () => {}); $('l2I').onclick = () => importInto($('l2T'));
        $('l2N').onclick = () => { sv(); levReview(); };
    }
    function levData() {
        const N = window.SC_normDigits || (x => x), errs = [], rows = [];
        parseLines(N(L.text)).forEach((t, i) => { const f = k => { const v = (t[k] == null ? '' : String(t[k]).trim()); return v === '' || v === '-' ? NaN : parseFloat(v.replace(',', '.')); }; const bad = k => t[k] != null && String(t[k]).trim() !== '' && String(t[k]).trim() !== '-' && isNaN(f(k)); if (bad(1) || bad(2) || bad(3)) { errs.push('line ' + (i + 1) + ': a reading is not a number'); return; } const r = { id: String(t[0] || ('P' + (i + 1))).trim(), bs: f(1), is: f(2), fs: f(3) }; if (isNaN(r.bs) && isNaN(r.is) && isNaN(r.fs)) { errs.push('line ' + (i + 1) + ': no reading'); return; } rows.push(r); });
        if (L.method !== 'rf' && L.method !== 'hpc') errs.unshift('Method must be Rise and Fall or Height of Collimation'); const start = parseFloat(N(L.start)); if (isNaN(start)) errs.unshift('Start RL is missing'); if (rows.length < 2) errs.push('at least 2 rows are needed'); else if (isNaN(rows[0].bs)) errs.push('the first row must have a BS');
        return { rows, errs, start, closeRL: L.close.trim() === '' ? NaN : parseFloat(N(L.close)), K: L.K.trim() === '' ? NaN : parseFloat(N(L.K)) };
    }
    function levReview() {
        const d = levData(), dec = +L.dec;
        const tbl = d.rows.map(r => '<tr><td>' + esc(r.id) + '</td><td>' + (isNaN(r.bs) ? '' : r.bs.toFixed(dec)) + '</td><td>' + (isNaN(r.is) ? '' : r.is.toFixed(dec)) + '</td><td>' + (isNaN(r.fs) ? '' : r.fs.toFixed(dec)) + '</td></tr>').join('');
        const html = '<div class="c2">' + stepHead(2, STEPS) + '<div class="kv"><b>' + B('Review the data') + '</b></div><div class="tw"><table><tr><th>ID</th><th>BS</th><th>IS</th><th>FS</th></tr>' + tbl + '</table></div>' +
            (d.errs.length ? '<div class="kv bad">' + d.errs.map(esc).join('<br>') + '</div>' : '') + '<div class="bar"><button class="m-btn" id="l2B" style="background:#30363d;">' + B('Back') + '</button><button class="m-btn ok" id="l2G"' + (d.errs.length ? ' disabled style="opacity:.4"' : '') + '>' + B('Looks right, check closure') + '</button></div></div>';
        showModal('Leveling', html); $('universalModal').classList.add('cv2'); $('l2B').onclick = openLeveling;
        if (!d.errs.length) $('l2G').onclick = () => { let r; try { r = C().leveling(d.start, d.rows, { method: L.method, closeRL: d.closeRL, K: d.K }); } catch (e) { alert(e.message); return; } levCheck(d, r); };
    }
    function levCheck(d, r) {
        const dec = +L.dec, m = r.mis;
        const html = '<div class="c2">' + stepHead(3, STEPS) + '<div class="kv"><b>' + B('Arithmetic check') + '</b><br>\u03a3BS \u2212 \u03a3FS = <b>' + r.chk1.toFixed(dec) + '</b><br>' + (r.chk2 != null ? '\u03a3Rise \u2212 \u03a3Fall = <b>' + r.chk2.toFixed(dec) + '</b><br>' : '') + 'Last RL \u2212 Start RL = <b>' + r.chk3.toFixed(dec) + '</b><br>' + (r.ok ? '<span class="good">' + B('Checks agree') + ' \u2713</span>' : '<span class="bad">' + B('Checks disagree: re-check the booking') + '</span>') + '</div>' +
            (r.hasClose ? '<div class="kv">' + B('Misclosure') + ': <b>' + (m >= 0 ? '+' : '') + (m * 1000).toFixed(1) + ' mm</b>' + (r.allow != null ? '<br>' + B('Allowable misclosure 12√K mm') + ': ' + (r.allow * 1000).toFixed(1) + ' mm ' + (Math.round(Math.abs(m) * 1e4) <= Math.round(r.allow * 1e4) ? '<span class="good">\u2713</span>' : '<span class="bad">\u2717</span>') : '') + '</div>' : '') +
            '<div class="bar"><button class="m-btn" id="l2R" style="background:#7d1f1f;">' + B('Reject, edit data') + '</button><button class="m-btn ok" id="l2A">' + B('Accept and adjust') + '</button></div></div>';
        showModal('Leveling', html); $('universalModal').classList.add('cv2'); $('l2R').onclick = openLeveling; $('l2A').onclick = () => levResult(d, r);
    }
    function levResult(d, r) {
        const dec = +L.dec, f = v => v == null || isNaN(v) ? '' : v.toFixed(dec);
        const tbl = r.rows.map((x, i) => '<tr><td>' + esc(x.id) + '</td><td>' + f(x.bs) + '</td><td>' + f(x.is) + '</td><td>' + f(x.fs) + '</td><td>' + f(x.rise) + '</td><td>' + f(x.fall) + '</td><td>' + f(x.rl) + '</td>' + (r.hasClose ? '<td>' + (r.adj[i].c ? r.adj[i].c.toFixed(dec + 1) : '') + '</td><td>' + f(r.adj[i].rl) + '</td>' : '') + '</tr>').join('');
        const html = '<div class="c2">' + stepHead(4, STEPS) + '<div class="kv"><b>' + B('Result') + '</b> (' + (r.method === 'hpc' ? 'Height of Collimation' : 'Rise and Fall') + ')</div><div class="tw"><table><tr><th>ID</th><th>BS</th><th>IS</th><th>FS</th><th>Rise</th><th>Fall</th><th>RL</th>' + (r.hasClose ? '<th>Corr</th><th>Adj RL</th>' : '') + '</tr>' + tbl + '</table></div>' +
            '<div class="bar"><button class="m-btn blue" id="l2Cp">' + B('Copy results') + '</button><button class="m-btn blue" id="l2Cs">' + B('Save CSV') + '</button><button class="m-btn" id="l2B2" style="background:#30363d;">' + B('Back') + '</button></div></div>';
        showModal('Leveling', html); $('universalModal').classList.add('cv2');
        const csv = () => 'Point,BS,IS,FS,Rise,Fall,RL' + (r.hasClose ? ',Correction,Adjusted_RL' : '') + '\n' + r.rows.map((x, i) => [x.id, f(x.bs), f(x.is), f(x.fs), f(x.rise), f(x.fall), f(x.rl)].concat(r.hasClose ? [r.adj[i].c ? r.adj[i].c.toFixed(dec + 1) : '', f(r.adj[i].rl)] : []).join(',')).join('\n') + '\nSUM_BS,' + r.sBS.toFixed(dec) + '\nSUM_FS,' + r.sFS.toFixed(dec) + '\nCheck_BS_minus_FS,' + r.chk1.toFixed(dec) + '\nCheck_last_minus_start,' + r.chk3.toFixed(dec) + (r.hasClose ? '\nMisclosure_mm,' + (r.mis * 1000).toFixed(1) : '') + '\n';
        $('l2Cp').onclick = () => copyText(csv(), m => { cmdPrompt.innerText = m; }); $('l2Cs').onclick = () => save(csv(), 'Leveling.csv', 'text/csv'); $('l2B2').onclick = () => levCheck(d, r);
    }
    // ================== HELP TEXTS (match what the code does) ==================
    window.SC_registerHelp(/^Traverse/, '<h4>Traverse: what it does</h4><p>You enter a known start point and the legs (length + direction). The app computes each point, checks how well the loop closes, and (for a closed loop) spreads the error over the legs.</p><h4>Step 1 Input</h4><ul><li><b>Easting / Northing</b>: start point, or tap Pick from drawing and tap an existing point.</li><li><b>Legs</b>: how directions are written. Azimuth = clockwise from North (45-30-00 or 45.5). Bearing = N45-30-00E style. Angle right = angle turned clockwise at each station, measured from the back direction; it needs the Backsight azimuth.</li><li><b>Text box</b>: one leg per line: length, direction. Use Paste or Import file. In Angle right mode the last line may be only the closing angle.</li><li><b>Adjustment</b>: Bowditch spreads the error by leg length. Transit spreads it by the size of each E and N change.</li><li><b>Closed loop</b>: ticked = the last point should equal the start.</li></ul><h4>Step 2 Review</h4><p>Shows every leg with its azimuth. Lines that cannot be read are listed in red and block the next step.</p><h4>Step 3 Check</h4><p>Shows the closure before adjustment: dE, dN, linear misclosure, precision 1:N (perimeter divided by misclosure; 1:5000 or better is marked within tolerance), and the angular misclosure in Angle right mode. Accept to adjust or reject to edit.</p><h4>Step 4 Result</h4><p>Corrections per leg, adjusted coordinates, adjusted lengths and azimuths, the check after adjustment (should be 0), and the area. Plot, Copy, Save CSV, KML or DXF.</p><h4>Example</h4><p>Start E 1000, N 2000. Lines: 100, 0 / 100, 90-00-10 / 100, 180 / 100.02, 270.</p>',
        '<h4>المضلع (Traverse): ماذا يفعل</h4><p>تدخل نقطة بداية معلومة والأضلاع (الطول + الاتجاه). يحسب التطبيق كل نقطة، ويفحص دقة إقفال المضلع، وفي المضلع المغلق يوزع الخطأ على الأضلاع.</p><h4>الخطوة 1 الإدخال</h4><ul><li><b>X / Y</b>: نقطة البداية، أو اضغط اختر من الرسم ثم اضغط نقطة موجودة.</li><li><b>الأضلاع</b>: طريقة كتابة الاتجاه. زاوية الاتجاه = مع عقارب الساعة من الشمال (45-30-00 أو 45.5). الاتجاه الربعي مثل N45-30-00E. الزاوية يمينًا = الزاوية مع عقارب الساعة عند كل محطة من الاتجاه الخلفي، وتحتاج سمت الرؤية الخلفية.</li><li><b>مربع النص</b>: ضلع في كل سطر: الطول، الاتجاه. استخدم لصق أو استيراد ملف. في وضع الزاوية يمينًا يمكن أن يكون آخر سطر زاوية الإقفال فقط.</li><li><b>التعديل</b>: قاعدة البوصلة توزع الخطأ حسب طول الضلع. قاعدة توزيع الأخطاء توزعه حسب مقدار تغير X و Y لكل ضلع.</li><li><b>مضلع مغلق</b>: إذا فعّلته تكون النقطة الأخيرة هي نقطة البداية.</li></ul><h4>الخطوة 2 المراجعة</h4><p>تعرض كل ضلع مع زاوية اتجاهه. الأسطر غير المقروءة تظهر بالأحمر وتمنع الخطوة التالية.</p><h4>الخطوة 3 الفحص</h4><p>تعرض الإقفال قبل التعديل: dE وdN وخطأ الإقفال الخطي والدقة 1:N (المحيط مقسومًا على الخطأ، و1:5000 أو أفضل يعتبر ضمن السماح)، وخطأ الإقفال الزاوي في وضع الزاوية يمينًا. اقبل للتعديل أو ارفض لتعديل البيانات.</p><h4>الخطوة 4 النتيجة</h4><p>تصحيحات كل ضلع، X و Y بعد التعديل، الأطوال وزوايا الاتجاه بعد التعديل، الفحص بعد التعديل (يجب أن يساوي 0)، والمساحة. يمكنك الرسم أو النسخ أو حفظ CSV وKML وDXF.</p><h4>مثال</h4><p>البداية E 1000، N 2000. الأسطر: 100, 0 / 100, 90-00-10 / 100, 180 / 100.02, 270.</p>');
    window.SC_registerHelp(/^Leveling/, '<h4>Leveling: what it does</h4><p>You enter the staff readings of a level run. The app computes the RL (reduced level) of every point, checks the arithmetic, compares with a known closing RL if you give one, and spreads the misclosure over the instrument setups.</p><h4>Step 1 Input</h4><ul><li><b>Start RL</b>: known level of the first point.</li><li><b>Known closing RL</b>: optional. The level of the last point if it is known.</li><li><b>Method</b>: Rise and Fall compares each reading with the previous one. Height of Collimation uses the instrument height of each setup.</li><li><b>Route length K</b>: optional, in km. Gives the allowable misclosure 12 x sqrt(K) mm.</li><li><b>Booking</b>: one line per point: ID, BS, IS, FS. Leave a field empty when there is no reading. The first line needs a BS. A change point has both FS and BS on one line.</li></ul><h4>Step 2 Review</h4><p>Shows the booking as read. Bad lines are listed in red.</p><h4>Step 3 Check</h4><p>Sum BS minus sum FS must equal last RL minus start RL (and sum Rise minus sum Fall in Rise and Fall). Shows the misclosure against the closing RL and the allowable value.</p><h4>Step 4 Result</h4><p>RL of every point. With a closing RL, the correction is -misclosure x (setup number / number of setups), and the adjusted RL is shown. Copy or Save CSV.</p><h4>Example</h4><p>Start RL 100. A,2.500 / B,,1.000 / CP1,2.000,,1.500 / C,,,1.000 gives RL 100, 101.5, 101, 102.</p>',
        '<h4>الميزانية (Leveling): ماذا تفعل</h4><p>تدخل قراءات المسطرة لخط ميزانية. يحسب التطبيق منسوب (RL) كل نقطة، ويفحص الحساب، ويقارن بمنسوب الإقفال المعلوم إن أدخلته، ويوزع خطأ الإقفال على محطات الجهاز.</p><h4>الخطوة 1 الإدخال</h4><ul><li><b>المنسوب الابتدائي</b>: منسوب أول نقطة المعلوم.</li><li><b>منسوب الإقفال المعلوم</b>: اختياري. منسوب آخر نقطة إن كان معلومًا.</li><li><b>الطريقة</b>: الصعود والهبوط يقارن كل قراءة بالتي قبلها. ارتفاع خط النظر يستخدم ارتفاع الجهاز لكل محطة.</li><li><b>طول المسار K</b>: اختياري بالكيلومتر. يعطي الخطأ المسموح 12 × جذر K مم.</li><li><b>السجل</b>: سطر لكل نقطة: الرقم، BS، IS، FS. اترك الخانة فارغة إذا لا توجد قراءة. أول سطر يحتاج BS. نقطة التحويل لها FS وBS في نفس السطر.</li></ul><h4>الخطوة 2 المراجعة</h4><p>تعرض السجل كما قُرئ. الأسطر الخاطئة تظهر بالأحمر.</p><h4>الخطوة 3 الفحص</h4><p>مجموع BS ناقص مجموع FS يجب أن يساوي آخر منسوب ناقص المنسوب الابتدائي (وكذلك مجموع الصعود ناقص الهبوط في طريقة الصعود والهبوط). تعرض الخطأ مقابل منسوب الإقفال والقيمة المسموحة.</p><h4>الخطوة 4 النتيجة</h4><p>منسوب كل نقطة. مع منسوب الإقفال يكون التصحيح = -الخطأ × (رقم المحطة / عدد المحطات) ويظهر المنسوب المعدّل. نسخ أو حفظ CSV.</p><h4>مثال</h4><p>المنسوب الابتدائي 100. A,2.500 / B,,1.000 / CP1,2.000,,1.500 / C,,,1.000 يعطي 100 و101.5 و101 و102.</p>');
    window.SC_registerHelp(/Coordinate Converter/, '<h4>Coordinate Converter: what it does</h4><p>Converts points between Lat/Lon (WGS84) and UTM (E, N). It reads one point or a whole file.</p><h4>Zone + AUTO</h4><p>The zone is used for UTM to Lat/Lon. With AUTO ticked, Lat/Lon to UTM picks the zone from each longitude (zone = INT((lon+180)/6)+1).</p><h4>DATA</h4><p>Type or paste points, one per line: ID, Easting, Northing or ID, Lat, Lon. Or Choose file (CSV, TXT, KML, GPX, GeoJSON, DXF, SCAD). The count and the first 3 rows are shown. Template saves an example CSV.</p><h4>FORMAT</h4><p>The direction is detected from the numbers; tap the other chip to change it. Swap the two columns exchanges the first and second value. If the file does not say which column is latitude, you choose Lat, Lon or Lon, Lat. When swap is on, a Before/After table shows what changed.</p><h4>CONVERT</h4><p>Shows how many points were converted and how the columns were read. Plot on drawing puts the points in the drawing zone (other zones are reprojected). Save CSV, KML or GeoJSON writes the result.</p><h4>Example</h4><p>740610.163, 3346154.344 in UTM 35N gives 30.2231357, 29.4999404.</p>',
        '<h4>محوّل الإحداثيات: ماذا يفعل</h4><p>يحوّل النقاط بين خط العرض/الطول (WGS84) وUTM (E وN). يقرأ نقطة واحدة أو ملفًا كاملًا.</p><h4>النطاق + AUTO</h4><p>النطاق يُستخدم في التحويل من UTM إلى خط العرض/الطول. مع AUTO يختار التحويل من خط العرض/الطول إلى UTM النطاق من كل خط طول (النطاق = INT((lon+180)/6)+1).</p><h4>البيانات</h4><p>اكتب أو الصق النقاط، نقطة في كل سطر: الرقم، شرقي، شمالي أو الرقم، عرض، طول. أو اختر ملفًا (CSV, TXT, KML, GPX, GeoJSON, DXF, SCAD). يظهر العدد وأول 3 صفوف. النموذج يحفظ ملف CSV مثالًا.</p><h4>الصيغة</h4><p>يُكتشف الاتجاه من الأرقام؛ اضغط الخيار الآخر لتغييره. بدّل العمودين يبدّل القيمة الأولى والثانية. إذا لم يحدد الملف أي عمود هو خط العرض تختار أنت عرض، طول أو طول، عرض. عند التبديل يعرض جدول قبل/بعد ما تغيّر.</p><h4>تحويل</h4><p>يعرض عدد النقاط المحوّلة وكيف قُرئت الأعمدة. ارسم على اللوحة يضع النقاط في نطاق الرسم (النطاقات الأخرى تُعاد إسقاطها). حفظ CSV أو KML أو GeoJSON يكتب النتيجة.</p><h4>مثال</h4><p>740610.163, 3346154.344 في UTM 35N تعطي 30.2231357, 29.4999404.</p>');
    window.SC_registerHelp(/Import/, '<h4>Import: what it does</h4><p>Reads points or a drawing into the app.</p><h4>DATA</h4><ul><li><b>Paste box</b>: paste points, one per line: ID, E, N, Z, Code.</li><li><b>Choose a file</b>: CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, ZIP or SCAD. After you pick it, a second window shows the first rows, the column order, delimiter and units, and asks New project or Add to current.</li></ul><h4>Buttons</h4><ul><li><b>Import Text</b>: imports what is in the paste box.</li><li><b>Text Options...</b>: opens the column order, delimiter and units options for the pasted text.</li><li><b>Cancel</b>: closes without importing.</li></ul>',
        '<h4>الاستيراد: ماذا يفعل</h4><p>يقرأ نقاطًا أو رسمًا إلى التطبيق.</p><h4>البيانات</h4><ul><li><b>مربع اللصق</b>: الصق النقاط، نقطة في كل سطر: الرقم، E، N، Z، الكود.</li><li><b>اختر ملفًا</b>: CSV أو TXT أو DXF أو KML أو GeoJSON أو GPX أو SDR أو GSI أو ZIP أو SCAD. بعد اختياره تظهر نافذة ثانية بأول الصفوف وترتيب الأعمدة والفاصل والوحدات، وتسأل مشروع جديد أو إضافة للحالي.</li></ul><h4>الأزرار</h4><ul><li><b>استيراد Text</b>: يستورد ما في مربع اللصق.</li><li><b>Text Options...</b>: يفتح خيارات ترتيب الأعمدة والفاصل والوحدات للنص الملصوق.</li><li><b>Cancel</b>: يغلق بدون استيراد.</li></ul>');
    window.SC_registerHelp(/^Grid Volumes/, '<h4>Grid Volumes: what it does</h4><p>Cut and fill volumes between existing ground levels on a grid and one fixed formation level.</p><h4>Fields</h4><ul><li><b>Cell dX / dY</b>: width and length of one grid cell in meters.</li><li><b>Existing levels</b>: one grid row per line, values separated by space or comma. Rows+1 by columns+1 corner points.</li><li><b>Formation level</b>: the finished level in meters.</li><li><b>Shrink % (fill)</b> and <b>Swell % (cut)</b>: adjust the fill and cut volumes.</li><li><b>Plot origin</b>: optional E and N, used to plot the grid lines on layer GRIDVOL.</li></ul><h4>Result</h4><p>Cells, area, cut, fill, net volume, and the volumes with shrink and swell. You can save the result as CSV or plot the grid.</p><p>Method: each cell is split into 4 triangles around the average of its 4 corner levels. A saddle cell therefore reads 66.67 / 66.67 where the two-triangle method reads 50 / 50. The net volume is the same.</p>',
        '<h4>كميات الشبكة: ماذا تفعل</h4><p>تحسب الحفر والردم بين مناسيب الأرض الحالية على شبكة ومنسوب تشطيب ثابت.</p><h4>الحقول</h4><ul><li><b>Cell dX / dY</b>: عرض وطول المربع الواحد بالمتر.</li><li><b>المناسيب الحالية</b>: صف واحد من الشبكة في كل سطر، القيم مفصولة بمسافة أو فاصلة. عدد الصفوف+1 × عدد الأعمدة+1 نقطة ركن.</li><li><b>منسوب التشطيب</b>: المنسوب النهائي بالمتر.</li><li><b>انكماش % (fill)</b> و<b>انتفاخ % (cut)</b>: تعدّل كميات الردم والحفر.</li><li><b>أصل الرسم</b>: E وN اختياريان لرسم خطوط الشبكة في طبقة GRIDVOL.</li></ul><h4>النتيجة</h4><p>عدد الخلايا والمساحة والحفر والردم والصافي والكميات مع الانكماش والانتفاخ. يمكنك حفظ النتيجة CSV أو رسم الشبكة.</p><p>الطريقة: تُقسَّم كل خلية إلى 4 مثلثات حول متوسط مناسيب أركانها الأربعة. لذلك تظهر خلية السرج 66.67 / 66.67 بينما طريقة المثلثين تعطي 50 / 50. صافي الحجم واحد.</p>');
    window.SC_openTraverse = openTraverse; window.SC_openLeveling = openLeveling;
    window.SC_calcUI = { openTraverse, openLeveling };
})();

// ===== js/help2.js =====
// StakeCAD Survey - help (?) for Labels, Layers, Points, COGO, Area and file buttons where data is saved/imported.
(function () {
    const $ = id => document.getElementById(id);
    const sec = (t, x) => '<h4>' + t + '</h4><p>' + x + '</p>';
    // ---- help overlay (English + Arabic per section) ----
    // Each section is shown in English then Arabic, section by section (both languages next to each other). Falls back to the old two-block layout if sections do not pair up.
    function bilingual(en, ar) {
        const A = document.createElement('div'), B = document.createElement('div'); A.innerHTML = en; B.innerHTML = ar;
        const ha = A.querySelectorAll('h4'), hb = B.querySelectorAll('h4');
        if (!ha.length || ha.length !== hb.length) return '<div class="h2en' + (String(ar).trim() ? ' h2en-pair' : '') + '" style="direction:ltr;text-align:left">' + en + '</div><hr style="border-color:#30363d"><div class="h2ar sc-ar-only" lang="ar" style="direction:rtl;text-align:right">' + ar + '</div>';
        let out = '';
        for (let i = 0; i < ha.length; i++) {
            out += '<div class="h2en' + (String(ar).trim() ? ' h2en-pair' : '') + '" style="direction:ltr;text-align:left">' + ha[i].outerHTML + ha[i].nextElementSibling.outerHTML + '</div>' +
                '<div class="h2ar sc-ar-only" lang="ar" style="direction:rtl;text-align:right">' + hb[i].outerHTML + hb[i].nextElementSibling.outerHTML + '</div><hr style="border-color:#30363d">';
        }
        return out;
    }
    function showHelp(en, ar) {
        en = (en == null ? '' : String(en)); ar = (ar == null ? '' : String(ar)); // v273: a missing text is empty, never the word "undefined"
        if (!en && !ar) { en = '<h4>Help</h4><p>No help text for this screen.</p>'; ar = '<h4>مساعدة</h4><p>لا يوجد شرح لهذه الشاشة.</p>'; }
        const old = $('scHelp2'); if (old) old.remove();
        const p = document.createElement('div'); p.id = 'scHelp2'; p.setAttribute('data-no-i18n', '1');
        p.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:100060;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center';
        p.innerHTML = '<div class="h2box" style="width:min(92vw,400px);max-height:86vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#161b22;border:1px solid #58a6ff;border-radius:14px;padding:12px;color:#e6edf3;font-size:12px;line-height:1.55">' +
            '<button type="button" id="scHelp2X" class="m-btn blue" style="width:100%;min-height:44px">' + (document.documentElement.getAttribute('data-sc-lang') === 'ar' ? 'إغلاق' : 'Close') + '</button>' +
            bilingual(en, ar) + '</div>';
        p.querySelectorAll('h4').forEach(h => { h.style.cssText = 'color:#58a6ff;margin:10px 0 3px;font-size:13px'; });
        p.querySelectorAll('p,li').forEach(h => { h.style.cssText = 'margin:2px 0;font-size:12px'; });
        document.body.appendChild(p);
        $('scHelp2X').onclick = () => p.remove(); p.addEventListener('click', e => { if (e.target === p) p.remove(); });
    }
    window.SC_showHelp = showHelp;
    function qBtn(fn, style) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'sc-help2'; b.textContent = '?'; b.title = 'Help / مساعدة'; b.setAttribute('aria-label', 'Help');
        b.style.cssText = 'width:44px;height:44px;min-width:44px;border-radius:22px;border:1px solid #58a6ff;background:#161b22;color:#58a6ff;font-size:19px;font-weight:bold;padding:0;' + (style || '');
        b.onclick = e => { e.stopPropagation(); e.preventDefault(); fn(); }; return b;
    }
    // ---- help texts ----
    const D = {};
    D.labels = [
        sec('Labels: what it does', 'Chooses what is written next to every point and how big it is. Changes show on the drawing at once.') +
        sec('Line 1 / 2 / 3', 'Line 1 = Code, Line 2 = Name (point ID), Line 3 = Elevation Z. Tick a line to show it. The color square beside it sets that line color. A field the point does not have is skipped.') +
        sec('Size (px, Fixed Pixels)', 'The text keeps the same size on the screen at any zoom. Moving it switches the labels to fixed size.') +
        sec('Height (m, Auto-Scale)', 'The text has a real height in meters, so it grows when you zoom in. Quick height gives common values. Moving it switches the labels to auto-scale.') +
        sec('Line spacing, Offset X / Y', 'Space between the lines, and the shift of the label from the point in pixels.') +
        sec('Bold text', 'Draws the label in bold.') +
        sec('OK / Cancel', 'OK keeps the settings. Cancel (or tapping outside) puts back the settings you had before.') +
        sec('File', 'Save setup writes the label settings to a file. Load setup reads such a file back.') +
        sec('Example', 'Tick Name and Z only, set Size 12 px: every point shows its ID and level, 12 px high.'),
        sec('الملصقات (التسميات): ماذا تفعل', 'تختار ما يُكتب بجانب كل نقطة وحجمه. التغييرات تظهر على الرسم فورًا.') +
        sec('السطر 1 / 2 / 3', 'السطر 1 = الكود، السطر 2 = الاسم (رقم النقطة)، السطر 3 = المنسوب Z. علّم السطر لإظهاره. المربع الملون بجانبه يحدد لون السطر. الحقل غير الموجود في النقطة يُتخطى.') +
        sec('الحجم (px بكسل ثابت)', 'النص يظل بنفس الحجم على الشاشة مهما كبّرت. تحريكه يحوّل الملصقات إلى حجم ثابت.') +
        sec('الارتفاع (م، تكبير تلقائي)', 'للنص ارتفاع حقيقي بالمتر فيكبر عند التكبير. الارتفاع السريع يعطي قيمًا شائعة. تحريكه يحوّل الملصقات إلى تكبير تلقائي.') +
        sec('تباعد السطور، الإزاحة X / Y', 'المسافة بين السطور، وإزاحة الملصق عن النقطة بالبكسل.') +
        sec('خط عريض', 'يرسم الملصق بخط عريض.') +
        sec('موافق / إلغاء', 'موافق يحفظ الإعدادات. إلغاء (أو الضغط خارج النافذة) يرجّع الإعدادات السابقة.') +
        sec('الملف', 'Save setup يكتب إعدادات الملصقات في ملف. Load setup يقرأ ملفًا كهذا.') +
        sec('مثال', 'علّم الاسم وZ فقط واضبط الحجم 12 px: كل نقطة تُظهر رقمها ومنسوبها بارتفاع 12 بكسل.')];
    D.layers = [
        sec('Layers & Selection: what it does', 'Controls the layers of the drawing and moves selected items between them.') +
        sec('Layer list', 'Each row shows the layer name in its color and how many items it holds. VISIBLE / HIDDEN switches the layer on or off on the drawing.') +
        sec('New layer: name, color, + Add', 'Type a name (it is made UPPER CASE), pick a color, tap + Add.') +
        sec('Selected Items', 'Shows how many items are selected. Select on Screen lets you tap items on the drawing. Select Similar adds every item with the same type, layer and color (text: same height) as the selected ones.') +
        sec('Assign Layer', 'Moves all selected items to the layer chosen in the list. Undo is available.') +
        sec('Clear Sel / Close', 'Clear Sel empties the selection. Close shuts the window.') +
        sec('File', 'Export CSV saves the layer list (name, color, visible, item count). Import CSV adds or updates layers from such a file (name, color, visible).') +
        sec('Example', 'Select 5 points on screen, choose layer STAKE, tap Assign Layer.'),
        sec('الطبقات والتحديد: ماذا تفعل', 'تتحكم في طبقات الرسم وتنقل العناصر المحددة بينها.') +
        sec('قائمة الطبقات', 'كل صف يعرض اسم الطبقة بلونها وعدد عناصرها. VISIBLE / HIDDEN تظهر الطبقة أو تخفيها على الرسم.') +
        sec('طبقة جديدة: الاسم واللون و + Add', 'اكتب اسمًا (يتحول إلى حروف كبيرة)، اختر لونًا، اضغط + Add.') +
        sec('العناصر المحددة', 'يعرض عدد العناصر المحددة. Select on Screen تتيح لك الضغط على العناصر في الرسم. Select Similar تضيف كل عنصر له نفس النوع والطبقة واللون (النص: نفس الارتفاع) مثل المحدد.') +
        sec('Assign Layer', 'تنقل كل العناصر المحددة إلى الطبقة المختارة في القائمة. التراجع متاح.') +
        sec('Clear Sel / Close', 'Clear Sel تفرّغ التحديد. Close تغلق النافذة.') +
        sec('الملف', 'Export CSV يحفظ قائمة الطبقات (الاسم واللون والظهور وعدد العناصر). استيراد CSV يضيف أو يحدّث الطبقات من ملف كهذا (الاسم، اللون، الظهور).') +
        sec('مثال', 'حدّد 5 نقاط على الشاشة، اختر الطبقة STAKE، اضغط Assign Layer.')];
    D.points = [
        sec('Points (Project Data): what it does', 'The table of all points in the project, with the project save buttons.') +
        sec('Coordinate System / Zone', 'Sets the zone used for the project (for example UTM 35N). It changes the zone, it does not move the points.') +
        sec('Save', 'Saves the project on this device. It is restored when you open the app again.') +
        sec('Save As (.scad)', 'Writes the full project to a file, so you can choose where it goes and share it.') +
        sec('New', 'Clears everything and starts an empty project. Use Save As first if you need the old one.') +
        sec('Check Dup', 'Finds points that are doubled (same place).') +
        sec('Table', 'ID, Easting, Northing, Z, Code of every point.') +
        sec('File', 'Import file opens the Import window (CSV, TXT, DXF, KML and more). Export CSV saves this table as ID,E,N,Z,Code.'),
        sec('النقاط (بيانات المشروع): ماذا تفعل', 'جدول بكل نقاط المشروع مع أزرار حفظ المشروع.') +
        sec('نظام الإحداثيات / النطاق', 'يحدد النطاق المستخدم للمشروع (مثل UTM 35N). يغيّر النطاق ولا يحرّك النقاط.') +
        sec('Save', 'يحفظ المشروع على هذا الجهاز ويُستعاد عند فتح التطبيق مرة أخرى.') +
        sec('Save As (.scad)', 'يكتب المشروع كاملًا في ملف، فتختار مكانه وتشاركه.') +
        sec('New', 'يمسح كل شيء ويبدأ مشروعًا فارغًا. استخدم Save As أولًا إن احتجت القديم.') +
        sec('Check Dup', 'يجد النقاط المكررة (في نفس المكان).') +
        sec('الجدول', 'الرقم وE وN وZ والكود لكل نقطة.') +
        sec('الملف', 'استيراد file يفتح نافذة الاستيراد (CSV وTXT وDXF وKML وغيرها). Export CSV يحفظ هذا الجدول بصيغة ID,E,N,Z,Code.')];
    D.areaCoords = [
        sec('Area by Coordinates', 'Type or paste the corners of a parcel and get area and perimeter.') +
        sec('Input', 'One corner per line: E N. A name before them is allowed (ID E N). A third number (Z) is ignored. Order the corners around the parcel. At least 3 corners.') +
        sec('Calculate', 'Shows area (m²), perimeter (m) and Egyptian units (Fed, Kirat, Sahm; 1 Fed = 4200.833 m²). With a Height / Depth set, it also shows Volume = Area x Height.') +
        sec('Calculate and draw on board', 'Same, and draws the parcel as a closed polyline on layer AREA.') +
        sec('File', 'Paste reads the clipboard. Import file reads a CSV or TXT. Save CSV writes the corners as ID,E,N.') +
        sec('Example', '0 0, 50 0, 50 30, 0 30 gives 1500 m² and perimeter 160 m.'),
        sec('المساحة بالإحداثيات', 'اكتب أو الصق أركان القطعة لتحصل على المساحة والمحيط.') +
        sec('الإدخال', 'ركن في كل سطر: E N. يجوز اسم قبلهما (الرقم E N). الرقم الثالث (Z) يُهمل. رتّب الأركان حول القطعة. 3 أركان على الأقل.') +
        sec('Calculate', 'يعرض المساحة (م²) والمحيط (م) والوحدات المصرية (فدان، قيراط، سهم؛ الفدان = 4200.833 م²). مع تحديد الارتفاع أو العمق يعرض أيضًا الحجم = المساحة × الارتفاع.') +
        sec('Calculate and draw on board', 'نفس الشيء ويرسم القطعة كخط متعدد مغلق في طبقة AREA.') +
        sec('الملف', 'Paste يقرأ الحافظة. استيراد file يقرأ ملف CSV أو TXT. Save CSV يكتب الأركان بصيغة ID,E,N.') +
        sec('مثال', '0 0 و50 0 و50 30 و0 30 تعطي 1500 م² ومحيط 160 م.')];
    D.endArea = [
        sec('End Area Volumes', 'Volume of earthworks between cross-sections along a road or channel.') +
        sec('Input', 'One section per line: Station and Area (m²). Sections are sorted by station.') +
        sec('Rule', 'Volume between two sections = (A1 + A2) / 2 x distance between the stations. The total is the sum.') +
        sec('File', 'Paste, Import file and Save CSV (sections with the volume of each interval).') +
        sec('Example', '0 12.5 and 20 15.0 gives (12.5 + 15) / 2 x 20 = 275 m³.'),
        sec('كميات المساحات الطرفية', 'حجم أعمال الحفر بين القطاعات العرضية على طريق أو قناة.') +
        sec('الإدخال', 'قطاع في كل سطر: المحطة والمساحة (م²). تُرتّب القطاعات حسب المحطة.') +
        sec('القاعدة', 'الحجم بين قطاعين = (A1 + A2) / 2 × المسافة بين المحطتين. الإجمالي هو المجموع.') +
        sec('الملف', 'Paste واستيراد file وSave CSV (القطاعات مع حجم كل فترة).') +
        sec('مثال', '0 12.5 و20 15.0 تعطي (12.5 + 15) / 2 × 20 = 275 م³.')];
    D.areaMenu = [
        sec('Area', 'Choose a method. Height / Depth (m) is optional: when it is above 0, results also show Volume = Area x Height.') +
        sec('Pick Points', 'Tap the corners, then FINISH.') + sec('Boundary', 'Tap a closed polygon, rectangle or circle.') + sec('Multiple Parcels', 'Tap each closed shape, then FINISH. Shows each parcel and the total.'),
        sec('المساحة', 'اختر طريقة. الارتفاع أو العمق (م) اختياري: إذا زاد عن 0 تعرض النتائج أيضًا الحجم = المساحة × الارتفاع.') +
        sec('Pick Points', 'اضغط الأركان ثم إنهاء.') + sec('Boundary', 'اضغط على مضلع أو مستطيل أو دائرة مغلقة.') + sec('Multiple Parcels', 'اضغط كل شكل مغلق ثم إنهاء. يعرض كل قطعة والإجمالي.')];
    D.parcel = [
        sec('Parcel Table', 'Lists every closed shape on the drawing (polyline, rectangle, circle): type, layer, area and perimeter, then the total. With Height / Depth set it adds a Volume column. Save CSV writes the table to a file you choose.'),
        sec('جدول القطع', 'يسرد كل شكل مغلق في الرسم (خط متعدد ومستطيل ودائرة): النوع والطبقة والمساحة والمحيط ثم الإجمالي. مع تحديد الارتفاع أو العمق يضيف عمود الحجم. Save CSV يكتب الجدول في ملف تختاره.')];
    D.soAz = [
        sec('Stakeout (Azimuth & Dist)', 'Computes and plots a point from a base point, an azimuth and a distance.') +
        sec('Fields', 'Base Easting / Northing: the known point. Azimuth: decimal degrees, clockwise from North (90 = East). Horizontal Distance in meters.') +
        sec('Rule', 'E = E0 + D x sin(Az), N = N0 + D x cos(Az). The point is plotted with code SO_AZ.') +
        sec('Example', 'Base 1000, 2000, azimuth 90, distance 50 gives 1050, 2000.'),
        sec('توقيع (اتجاه ومسافة)', 'يحسب نقطة وينزلها من نقطة أساس وسمت ومسافة.') +
        sec('الحقول', 'شرقي وشمالي الأساس: النقطة المعلومة. زاوية الاتجاه: درجات عشرية مع عقارب الساعة من الشمال (90 = شرق). المسافة الأفقية بالمتر.') +
        sec('القاعدة', 'E = E0 + D × sin(Az)، N = N0 + D × cos(Az). تُنزَّل النقطة بالكود SO_AZ.') +
        sec('مثال', 'الأساس 1000، 2000 وزاوية الاتجاه 90 والمسافة 50 تعطي 1050، 2000.')];
    D.soDl = [
        sec('Stakeout (Delta dE, dN)', 'Plots a point shifted from a base point by east and north amounts.') +
        sec('Fields', 'Base E, N. Delta E (+East / -West). Delta N (+North / -South), in meters.') +
        sec('Rule', 'E = E0 + dE, N = N0 + dN. Code SO_DL.') + sec('Example', 'Base 1000, 2000 with dE 5 and dN -3 gives 1005, 1997.'),
        sec('توقيع (فرق X وY)', 'ينزّل نقطة مزاحة عن نقطة أساس بمقدار شرقي وشمالي.') +
        sec('الحقول', 'شرقي وشمالي الأساس. Delta E (+شرق / -غرب). Delta N (+شمال / -جنوب) بالمتر.') +
        sec('القاعدة', 'E = E0 + dE، N = N0 + dN. الكود SO_DL.') + sec('مثال', 'الأساس 1000، 2000 مع dE = 5 وdN = -3 يعطي 1005، 1997.')];
    D.resect = [
        sec('2-Point Distance Resection', 'Finds your station when you know two points and measured the distance to each.') +
        sec('Fields', 'E1, N1 and D1 for point 1. E2, N2 and D2 for point 2. Distances in meters.') +
        sec('Result', 'Two circles cross in two places, so there are two solutions: Option A and Option B (points STN_A and STN_B). Pick the one on the correct side. If the distances cannot meet, it says the distances are invalid.') +
        sec('Example', 'P1 0,0 D1 5 and P2 6,0 D2 5 give 3,4 and 3,-4.'),
        sec('القطع العكسي بمسافتين', 'يجد محطتك عندما تعرف نقطتين وقست المسافة إلى كل منهما.') +
        sec('الحقول', 'E1 وN1 وD1 للنقطة 1. E2 وN2 وD2 للنقطة 2. المسافات بالمتر.') +
        sec('النتيجة', 'الدائرتان تتقاطعان في مكانين فيوجد حلان: Option A وOption B (النقطتان STN_A وSTN_B). اختر الحل في الجهة الصحيحة. إذا لم تلتقِ المسافتان يقول إن المسافات غير صحيحة.') +
        sec('مثال', 'P1 0,0 وD1 5 وP2 6,0 وD2 5 تعطي 3,4 و3,-4.')];
    D.gridvol = null; // registered in calc2.js
    // ---- folder help (commands that work on the drawing and ask in the prompt bar) ----
    const I = (en, ar) => ['<li><b>' + en[0] + '</b>: ' + en[1] + '</li>', '<li dir="rtl"><b>' + ar[0] + '</b>: ' + ar[1] + '</li>'];
    function list(title, titleAr, items) { return [sec(title, 'Tap the command, then follow the prompt line. Esc cancels.') + '<ul>' + items.map(i => i[0][0]).join('') + '</ul>', sec(titleAr, 'اضغط الأمر ثم اتبع سطر التعليمات. Esc يلغي.') + '<ul>' + items.map(i => i[1][0]).join('') + '</ul>']; }
    const it = (en, ar) => { const x = I(en, ar); return [[x[0]], [x[1]]]; };
    D.fArea = list('Area & Volume: every command', 'المساحة والكميات: كل الأوامر', [
        it(['Pick Points', 'tap the corners, then FINISH. Shows area, perimeter and Egyptian units.'], ['Pick Points', 'اضغط الأركان ثم إنهاء. يعرض المساحة والمحيط والوحدات المصرية.']),
        it(['Boundary', 'tap a closed polygon, rectangle or circle. Shows its area and perimeter.'], ['Boundary', 'اضغط مضلعًا أو مستطيلًا أو دائرة مغلقة. يعرض مساحته ومحيطه.']),
        it(['Multiple Parcels', 'tap each closed shape, then FINISH. Shows every parcel and the total, and writes P1, P2... labels on layer AREA.'], ['Multiple Parcels', 'اضغط كل شكل مغلق ثم إنهاء. يعرض كل قطعة والإجمالي ويكتب P1 وP2... في طبقة AREA.']),
        it(['Area of Selected', 'first select closed shapes, then run it. Gives the total of the selected ones.'], ['Area of Selected', 'حدّد أشكالًا مغلقة أولًا ثم شغّله. يعطي إجمالي المحدد.']),
        it(['Subtract Areas', 'tap the outer parcel, then each hole, then FINISH. Shows the net area (outer minus holes).'], ['Subtract Areas', 'اضغط القطعة الخارجية ثم كل فتحة ثم إنهاء. يعرض الصافي (الخارجية ناقص الفتحات).']),
        it(['Area by Coordinates', 'type or paste E N corners. Its own ? explains it.'], ['Area by Coordinates', 'اكتب أو الصق أركان E N. زر ? الخاص به يشرحه.']),
        it(['Parcel Table', 'all closed shapes with areas, Save CSV.'], ['Parcel Table', 'كل الأشكال المغلقة مع المساحات وSave CSV.']),
        it(['Height / Depth', 'a number in meters (0 = off). When above 0 every area result also shows Volume = Area x Height.'], ['Height / Depth', 'رقم بالمتر (0 = إيقاف). إذا زاد عن 0 تعرض كل نتائج المساحة أيضًا الحجم = المساحة × الارتفاع.']),
        it(['Grid Volumes', 'cut and fill on a grid against a formation level. Its own ? explains it.'], ['Grid Volumes', 'حفر وردم على شبكة مقابل منسوب تشطيب. زر ? الخاص به يشرحه.']),
        it(['End Area Volumes', 'volume between cross-sections. Its own ? explains it.'], ['End Area Volumes', 'الحجم بين القطاعات. زر ? الخاص به يشرحه.'])]);
    D.fCogo = list('COGO: every command', 'إحداثيات: كل الأوامر', [
        it(['توقيع بسمت ومسافة (Stakeout Az & Dist)', 'dialog: base point, azimuth (decimal degrees from North), distance. Plots the point (SO_AZ).'], ['توقيع بسمت ومسافة (Stakeout Az & Dist)', 'نافذة: نقطة الأساس وزاوية الاتجاه (درجات عشرية من الشمال) والمسافة. تنزّل النقطة (SO_AZ).']),
        it(['توقيع بزاوية ومسافة (Stakeout Angle & Dist)', 'pick the station, pick the backsight, then type the turn angle to the right from the backsight (decimal degrees) and the horizontal distance. Plots SO_ANG.'], ['توقيع بزاوية ومسافة (Stakeout Angle & Dist)', 'اختر المحطة ثم النقطة الخلفية، ثم اكتب زاوية الدوران لليمين من الخلفية (درجات عشرية) والمسافة الأفقية. تنزّل SO_ANG.']),
        it(['توقيع بالفرق (Stakeout Delta dE,dN)', 'dialog: base point and east / north shifts. Plots SO_DL.'], ['توقيع بالفرق (Stakeout Delta dE,dN)', 'نافذة: نقطة الأساس وفروق الشرق والشمال. تنزّل SO_DL.']),
        it(['توقيع بإزاحة عن نقطتين (Stakeout Offset 2-Pts)', 'pick P1 and P2 (the reference line), then type the distance from P1 toward P2 and the perpendicular offset (+ right, - left). Plots SO_OFF.'], ['توقيع بإزاحة عن نقطتين (Stakeout Offset 2-Pts)', 'اختر P1 وP2 (خط المرجع) ثم اكتب المسافة من P1 نحو P2 والإزاحة العمودية (+ يمين، - يسار). تنزّل SO_OFF.']),
        it(['توقيع بمحطة وإزاحة (Stakeout Line Sta/Off)', 'tap near an existing line, then type the station along it (from the line first point) and the offset (+ right, - left). Plots STA_OFF.'], ['توقيع بمحطة وإزاحة (Stakeout Line Sta/Off)', 'اضغط قرب خط موجود ثم اكتب المحطة عليه (من أول نقطة في الخط) والإزاحة (+ يمين، - يسار). تنزّل STA_OFF.']),
        it(['Offset by Interval (Sta)', 'tap near a line, type the interval (m) and the offset. Creates points every interval from the start, plus the end point (code INTV, layer POINTS).'], ['Offset by Interval (Sta)', 'اضغط قرب خط واكتب الفاصل (م) والإزاحة. ينشئ نقاطًا كل فاصل من البداية مع نقطة النهاية (الكود INTV، طبقة POINTS).']),
        it(['Offset by Target Area', 'tap a base line, type the required area (m²) and the side R or L. Draws a rectangle on that side whose width = area / line length (layer DESIGN) and plots its two far corners.'], ['Offset by Target Area', 'اضغط خط أساس واكتب المساحة المطلوبة (م²) والجهة R أو L. يرسم مستطيلًا في تلك الجهة عرضه = المساحة / طول الخط (طبقة DESIGN) وينزل ركنيه البعيدين.']),
        it(['Perp Drop Pt on Line', 'pick the line start, the line end, then the point. Plots the foot of the perpendicular (PERP) and reports the offset. The line is treated as endless.'], ['Perp Drop Pt on Line', 'اختر بداية الخط ونهايته ثم النقطة. ينزّل أسفل العمود (PERP) ويعرض الإزاحة. الخط يُعتبر ممتدًا بلا نهاية.']),
        it(['Station & Offset Query', 'pick the line start, the line end, then any point. Shows its station along the line and its offset (Right or Left). Plots nothing.'], ['Station & Offset Query', 'اختر بداية الخط ونهايته ثم أي نقطة. يعرض محطتها على الخط وإزاحتها (يمين أو يسار). لا ينزّل شيئًا.']),
        it(['Divide Line (Equal)', 'tap a line, type the number of equal parts (2 or more). Plots the points between (code DIV), Z interpolated.'], ['Divide Line (Equal)', 'اضغط خطًا واكتب عدد الأجزاء المتساوية (2 أو أكثر). ينزّل النقاط بينها (الكود DIV) مع استيفاء Z.']),
        it(['Line-Line Intersect', 'pick line 1 start and end, then line 2 start and end. Lines are extended; plots the crossing (INT) and shows E, N. Parallel lines give a message.'], ['Line-Line Intersect', 'اختر بداية ونهاية الخط 1 ثم بداية ونهاية الخط 2. الخطان يمتدان؛ ينزّل نقطة التقاطع (INT) ويعرض E وN. الخطان المتوازيان يعطيان رسالة.']),
        it(['2-Point Resection', 'dialog: two known points and the distance to each. Gives two solutions (STN_A, STN_B). Its own ? explains it.'], ['2-Point Resection', 'نافذة: نقطتان معلومتان والمسافة إلى كل منهما. يعطي حلين (STN_A وSTN_B). زر ? الخاص به يشرحه.']),
        it(['Z-Interpolate', 'pick two points with known Z, then the target point; type Z1 and Z2 (the point Z is offered). Z is interpolated by horizontal distance. Plots Z_INT.'], ['Z-Interpolate', 'اختر نقطتين معلومتي Z ثم النقطة الهدف؛ اكتب Z1 وZ2 (يُقترح Z النقطة). يُستوفى Z حسب المسافة الأفقية. ينزّل Z_INT.'])]);
    D.fField = list('Field Modules', 'وحدات الحقل', [
        it(['Traverse', 'legs in, 4 steps (Input, Review, Check, Result), Bowditch or Transit. Its own ? explains it.'], ['Traverse', 'إدخال الأضلاع، 4 خطوات (إدخال، مراجعة، فحص، نتيجة)، Bowditch أو Transit. زر ? الخاص به يشرحه.']),
        it(['Leveling', 'Rise & Fall or HPC, checks, misclosure and adjusted RLs. Its own ? explains it.'], ['Leveling', 'Rise & Fall أو HPC، الفحوص وخطأ الإقفال والمناسيب المعدلة. زر ? الخاص به يشرحه.']),
        it(['Coord Converter', 'Lat/Lon and UTM, one point or a file. Its own ? explains it.'], ['Coord Converter', 'خط العرض/الطول وUTM، نقطة أو ملف. زر ? الخاص به يشرحه.'])]);
    D.fData = list('Data & Layers', 'البيانات والطبقات', [
        it(['Point Table (DATA)', 'all points with Save, Save As, New, Check Dup. Its own ? explains it.'], ['Point Table (DATA)', 'كل النقاط مع Save وSave As وNew وCheck Dup. زر ? الخاص به يشرحه.']),
        it(['Layers & Selection', 'layers on / off, new layer, select and assign. Its own ? explains it.'], ['Layers & Selection', 'تشغيل / إيقاف الطبقات، طبقة جديدة، تحديد ونقل. زر ? الخاص به يشرحه.']),
        it(['Check Duplicates', 'finds points placed twice at the same spot.'], ['Check Duplicates', 'يجد النقاط المنزلة مرتين في نفس المكان.'])]);
    // modal titles
    const R = window.SC_registerHelp;
    if (R) {
        R(/^Layers & Selection Manager/, D.layers[0], D.layers[1]); R(/^Project Data/, D.points[0], D.points[1]);
        R(/^Stakeout \(Azimuth/, D.soAz[0], D.soAz[1]); R(/^Stakeout \(Delta/, D.soDl[0], D.soDl[1]);
        R(/^2-Point Distance Resection/, D.resect[0], D.resect[1]); R(/^Parcel Table/, D.parcel[0], D.parcel[1]);
    }
    // ---- file helpers ----
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} };
    const save = (txt, name, mime) => Promise.resolve(window.SC_saveFile(txt, name, mime || 'text/csv', 'auto')).then(m => say(String(m || ('SAVED ' + name))));
    async function readFile(accept) { return new Promise(res => { const f = document.createElement('input'); f.type = 'file'; f.accept = accept || '.csv,.txt,.dat,.xyz,.pts,.json,text/*'; f.onchange = async () => { const x = f.files[0]; if (!x) return res(null); try { res(window.SC_readText ? await window.SC_readText(x) : await x.text()); } catch (e) { alert('Could not read the file: ' + e.message); res(null); } }; f.click(); }); }
    async function readClip() { try { return await navigator.clipboard.readText(); } catch (_) { return null; } }
    function fbtn(label, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sc-fbtn m-btn'; b.textContent = label; b.style.cssText = 'flex:1 1 30%;min-height:44px;font-size:12px;padding:2px 4px'; b.onclick = fn; return b; }
    function fileRow(items, host, before) { if (host.querySelector('.sc-frow')) return; const r = document.createElement('div'); r.className = 'sc-frow'; r.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0'; items.forEach(i => r.appendChild(fbtn(i[0], i[1]))); if (before) host.insertBefore(r, before); else host.appendChild(r); }
    const numTxt = s => parseFloat(String(s).replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0)).replace(',', '.'));
    const csvq = s => '"' + String(s).replace(/"/g, '""') + '"';
    const taFile = (ta, nm, csvFn) => [['Paste / لصق', async () => { const t = await readClip(); if (t) { ta.value = t; ta.dispatchEvent(new Event('input')); } else { ta.focus(); say('PASTE INTO THE BOX'); } }],
        ['Import file / استيراد ملف', async () => { const t = await readFile(); if (t != null) { ta.value = t; ta.dispatchEvent(new Event('input')); } }],
        ['Save CSV / حفظ CSV', () => { const c = csvFn(); if (!c) { say('NOTHING TO SAVE'); return; } save(c, nm); }]];
    // per-dialog enhancement, run when a dialog appears
    function enhance(root) {
        // sc-hm-dlg dialogs
        root.querySelectorAll && root.querySelectorAll('.sc-hm-dlg').forEach(d => {
            if (d.dataset.h2) return; const dt = d.querySelector('.sc-hm-dt'), box = d.querySelector('.sc-hm-dbox'); if (!dt || !box) return;
            const t = dt.textContent; let key = null;
            if (d.querySelector('#acTxt') || /^Area by Coordinates/.test(t)) key = 'areaCoords'; else if (d.querySelector('#eaTxt') || /^End Area Volumes/.test(t)) key = 'endArea'; else if (/^Area \//.test(t)) key = 'areaMenu'; // v274: identify by the dialog's own fields, not its English title (the Arabic title never matched)
            if (!key) return; d.dataset.h2 = 1; box.style.position = 'relative'; dt.style.paddingRight = '46px';
            const q = qBtn(() => showHelp(D[key][0], D[key][1]), 'position:absolute;top:8px;right:8px;z-index:3'); box.appendChild(q);
            if (key === 'areaCoords') { const ta = d.querySelector('#acTxt'); fileRow(taFile(ta, 'AreaCorners.csv', () => { const rows = []; ta.value.split(/\r?\n/).forEach(l => { const k = l.trim().split(/[\s,;\t]+/).filter(Boolean); const nums = k.filter(x => /^[-+]?[\d\u0660-\u0669\u06F0-\u06F9.,]+$/.test(x)); const nn = (nums.length >= 3 && nums.length === k.length) ? nums.slice(1) : nums; if (nn.length >= 2) rows.push([nums.length >= 3 && nums.length === k.length ? k[0] : (k.length > nn.length ? k[0] : 'P' + (rows.length + 1)), numTxt(nn[0]), numTxt(nn[1])]); }); return rows.length ? 'ID,E,N\n' + rows.map(r => csvq(r[0]) + ',' + r[1] + ',' + r[2]).join('\n') + '\n' : ''; }), box, ta.nextSibling); }
            if (key === 'endArea') { const ta = d.querySelector('#eaTxt'); fileRow(taFile(ta, 'EndAreaVolumes.csv', () => { const rows = []; ta.value.split(/\r?\n/).forEach(l => { const n = l.trim().split(/[\s,;\t]+/).map(numTxt).filter(v => !isNaN(v)); if (n.length >= 2) rows.push({ s: n[0], a: n[1] }); }); if (rows.length < 2) return ''; rows.sort((x, y) => x.s - y.s); let tot = 0, c = 'From_Sta,To_Sta,Length_m,Volume_m3\n'; for (let k = 1; k < rows.length; k++) { const L = rows[k].s - rows[k - 1].s, v = (rows[k].a + rows[k - 1].a) / 2 * L; tot += v; c += rows[k - 1].s + ',' + rows[k].s + ',' + L.toFixed(3) + ',' + v.toFixed(3) + '\n'; } return c + 'TOTAL,,,' + tot.toFixed(3) + '\n'; }), box, ta.nextSibling); }
        });
        // labels dialog
        const lb = root.id === 'scLblDlg' ? root : (root.querySelector && root.querySelector('#scLblDlg'));
        if (lb && !lb.dataset.h2) {
            lb.dataset.h2 = 1; const box = lb.firstElementChild; box.style.position = 'relative'; const title = box.firstElementChild; if (title) title.style.paddingRight = '46px';
            box.appendChild(qBtn(() => showHelp(D.labels[0], D.labels[1]), 'position:absolute;top:8px;right:8px;z-index:3'));
            const K = 'sc_ptlabel2'; const ok = $('scLok');
            fileRow([['Save setup / حفظ الإعداد', () => save(localStorage.getItem(K) || JSON.stringify(window.SC_ptLabelCfg ? window.SC_ptLabelCfg() : {}), 'LabelSetup.json', 'application/json')],
                ['Load setup / فتح إعداد', async () => { const t = await readFile('.json,application/json,text/*'); if (t == null) return; try { const o = JSON.parse(t); if (typeof o !== 'object' || !o) throw 0; localStorage.setItem(K, JSON.stringify(o)); lb.remove(); try { render(); } catch (_) {} window.SC_openLabelFields(); say('LABEL SETUP LOADED'); } catch (_) { say('NOT A LABEL SETUP FILE'); } }]], box, ok);
        }
        // modals: layers / points / grid volumes
        const mb = $('modalBody');
        if (mb && root.contains && (root === document.body || root.contains(mb) || root.id === 'universalModal' || mb.contains(root))) modalFiles();
        // command panel head
        root.querySelectorAll && root.querySelectorAll('.sc-cmd-head').forEach(h => {
            if (h.querySelector('.sc-help2')) return; const p = h.querySelector('.sc-cmd-path'); if (!p) return;
            const last = p.textContent.split(' / ').pop().trim(); const key = { 'Area & Volume': 'fArea', 'COGO': 'fCogo', 'Field Modules': 'fField', 'Data & Layers': 'fData' }[last]; if (!key) return;
            const close = h.querySelector('.sc-cmd-close'); h.insertBefore(qBtn(() => showHelp(D[key][0], D[key][1]), 'flex:0 0 44px'), close);
        });
    }
    function modalFiles() {
        const mb = $('modalBody'), tt = ($('modalTitle') || {}).textContent || ''; if (!mb) return;
        const m = $('universalModal'); const ttl = (m && m.querySelector('h3,.modal-title,#modalTitle')) || null; const title = ttl ? ttl.textContent : tt;
        if (mb.querySelector('.sc-frow')) return;
        if (/^Layers & Selection/.test(title) || mb.querySelector('#newLayName')) {
            const last = mb.lastElementChild; fileRow([['Export CSV / تصدير CSV', () => { let c = 'Layer,Color,Visible,Items\n'; layers.forEach((v, k) => { c += csvq(k) + ',' + v.color + ',' + (v.visible ? 1 : 0) + ',' + entities.filter(x => x.layer === k).length + '\n'; }); save(c, 'Layers.csv'); }],
                ['Import CSV / استيراد CSV', async () => { const t = await readFile(); if (t == null) return; let n = 0; t.split(/\r?\n/).forEach((l, i) => { const f = l.split(/[,;\t]/).map(x => x.trim().replace(/^"|"$/g, '')); if (!f[0] || (i === 0 && /^layer$/i.test(f[0]))) return; const nm = f[0].toUpperCase(); const col = /^#[0-9a-fA-F]{6}$/.test(f[1] || '') ? f[1] : (layers.get(nm) || {}).color || '#ff7b72'; const vis = f[2] === undefined || f[2] === '' ? true : !/^(0|false|no|hidden)$/i.test(f[2]); const o = layers.get(nm) || { locked: false }; o.color = col; o.visible = vis; layers.set(nm, o); n++; }); try { render(); } catch (_) {} openLayersModal(); say('LAYERS IMPORTED: ' + n); }]], mb, last);
        } else if (/^Project Data/.test(title) || mb.querySelector('#sysSelect')) {
            const last = mb.lastElementChild; fileRow([['Import file / استيراد ملف', () => { try { closeModal(); } catch (_) {} openDynamicModal('import'); }],
                ['Export CSV / تصدير CSV', () => { const pts = entities.filter(x => x.type === 'point'); if (!pts.length) { say('NO POINTS'); return; } save('ID,E,N,Z,Code\n' + pts.map(p => csvq(p.id) + ',' + p.e.toFixed(PRECISION) + ',' + p.n.toFixed(PRECISION) + ',' + (+p.z || 0).toFixed(3) + ',' + csvq(p.code || '')).join('\n') + '\n', 'Points.csv'); }]], mb, last);
        } else if (mb.querySelector('#fmGvGrid')) {
            const ta = mb.querySelector('#fmGvGrid'); fileRow([['Paste / لصق', async () => { const t = await readClip(); if (t) ta.value = t; else { ta.focus(); say('PASTE INTO THE BOX'); } }], ['Import file / استيراد ملف', async () => { const t = await readFile(); if (t != null) ta.value = t; }]], ta.parentNode, ta.nextSibling);
        }
    }
    let q = false;
    const mo = new MutationObserver(() => { if (q) return; q = true; setTimeout(() => { q = false; try { enhance(document.body); } catch (e) { console.warn('help2', e); } }, 60); });
    mo.observe(document.body, { childList: true, subtree: true });
    window.SC_help2Run = () => enhance(document.body);
})();

// ===== js/pressfx.js =====
// StakeCAD Survey - press feedback on every button: a ~140 ms highlight (no layout change, no delay) + tiny vibration.
(function () {
    const st = document.createElement('style');
    st.textContent = '.sc-press{filter:brightness(1.6) saturate(1.25)!important;box-shadow:inset 0 0 0 60px rgba(88,166,255,.38)!important;transition:none!important}';
    document.head.appendChild(st);
    const SEL = 'button,[role=button],a[href],.sc-cmd-row,.sc-rep-btn,.sc-rail-btn,.m-btn,.sys-btn,.sc-hm-btn,.sc-hm-tile,.sc-tile,.sc-chip,[onclick]';
    const last = { t: 0 };
    function hit(e) {
        let el = e.target && e.target.closest ? e.target.closest(SEL) : null; if (!el) return;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.tagName === 'CANVAS') return;
        if (el.offsetHeight > 140 || el.offsetWidth > 420 || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return; // not containers, not text fields
        const now = Date.now(); if (now - last.t < 40 && last.el === el) return; last.t = now; last.el = el;
        el.classList.add('sc-press'); setTimeout(() => { try { el.classList.remove('sc-press'); } catch (_) {} }, 140);
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) {}
    }
    document.addEventListener('pointerdown', hit, { capture: true, passive: true });
    window.SC_pressFx = hit;
})();

// ===== js/safety.js =====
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
        if (!snap) { say(window.SC_one('لا توجد لقطة، افتح آخر رسم محفوظ من الرئيسية', 'No in-memory snapshot (the page was reloaded). Open your last saved drawing from Home')); try { window.SC_openDrawings && SC_openDrawings(); } catch (_) {} return false; }
        try {
            const o = JSON.parse(snap.json); entities = o.e; idTags = o.t || new Array(); layers = new Map(o.l); try { selectedIndices.clear(); } catch (_) {}
            try { render(); } catch (_) {} say(window.SC_one('تمت استعادة آخر حالة سليمة', 'RESTORED the state before "' + snap.why + '" (' + o.n + (o.n === 1 ? ' item' : ' items') + ')'))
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
            const wd = setTimeout(() => { if (snap) say(window.SC_one('العملية بطيئة، يمكنك استعادة آخر حالة سليمة', 'The open is taking very long. Tap Restore last good state if you want to go back')); }, 120000);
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
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_one('عمل غير محفوظ', 'Unsaved work'); t.style.paddingLeft = '30px';
        const box = document.createElement('div'); box.className = 'sc-hm-dbox'; box.style.position = 'relative';
        const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap'; bar.style.display = 'flex'; bar.style.flexDirection = 'column';
        const mk = (txt, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn(); }; return b; };
        const bc = mk(window.SC_one('إلغاء', 'Cancel'), () => { cancel && cancel(); });
        const bn = mk(window.SC_one('لا تحفظ', "Don't save"), () => { window.SC_dirty = false; try { window.SC_autodraftClear && window.SC_autodraftClear(); } catch (_) {} proceed && proceed(); });
        const bs = mk(window.SC_one('حفظ', 'Save'), () => { try { const D = window.SC_dwg; window.SC_bigNow = true; try { (function(){ var st=D.store(); if (st && st.current && st.list && st.list[st.current]) D.saveCurrent(st.current); })(); } finally { window.SC_bigNow = false; } } catch (_) { window.SC_saveOK = false; } if (window.SC_saveOK === false) { try { window.SC_toast(window.SC_t('✖ NOT SAVED\nThe board is still open and unsaved. Free device space or use Save As to a file.'), 9000); } catch (_) {} return; } window.SC_dirty = false; proceed && proceed(); });
        bs.style.order = 1; bn.style.order = 2; bc.style.order = 3;
        bar.append(bc, bn, bs);
        const x = document.createElement('button'); x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close'); x.style.cssText = 'position:absolute;left:6px;top:6px;width:28px;height:28px;border:0;background:transparent;color:#c9d1d9;font-size:16px;line-height:1;padding:0;cursor:pointer;'; x.onclick = () => { d.remove(); cancel && cancel(); };
        box.append(x, t, bar); d.appendChild(box); document.body.appendChild(d);
    };
    const st = document.createElement('style'); st.textContent = '.t.on.scU .n::before{content:"\\25CF ";color:#f0883e}';
    document.head.appendChild(st);
    /* v3478: the unsaved marker polled twice a second. It now runs on the frame and only when the dirty flag or the
       active tab changed - the two things it reads. */
    (function () {
        var _last = '';
        function _tick() {
            try {
                var t = document.querySelector('.t.on');
                var sig = (window.SC_dirty ? 1 : 0) + '|' + (t ? ((t.getAttribute('data-i') || '') + '#' + ((t.textContent || '').trim().slice(0, 12))) : '-');
                if (sig !== _last) {
                    _last = sig;
                    document.querySelectorAll('.t.scU').forEach(x => { if (x !== t || !window.SC_dirty) x.classList.remove('scU'); });
                    if (t && window.SC_dirty) { t.classList.add('scU'); t.title = 'Unsaved / غير محفوظ'; }
                }
            } catch (_) {}
        }
        if (window.__scSlow) window.__scSlow.add(_tick); else { _tick(); setInterval(_tick, 250); }
    })();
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
    const sc = () => { try { const D0 = window.SC_dwg; if (D0 && !D0.__recWrap) { const o = D0.saveCurrent; D0.saveCurrent = function () { const _wasDirty = (window.SC_dirty === true); const r = o.apply(this, arguments); try { if (window.SC_saveOK !== false) { window.SC_dirty = false; /* v4159: only a save that followed real edits (the user's save) clears the recovery record; a boot-time automatic save with nothing unsaved must not delete the only copy of an unsaved board. */ if (_wasDirty) { try { window.SC_journalClear && window.SC_journalClear(); } catch (_) { } SC_dwgBig.del(RK); } } } catch (_) {} return r; }; D0.__recWrap = 1; } } catch (_) {} };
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
            /* v3986 (Main 27 Dec): the save reminder was z 9000, under #scHome (90000) and #scSetPage (90500),
               so a reminder that fired while the Home screen was showing was created and never seen or tapped.
               It is the one layer that must sit above every screen; only its z-index changed. */
            const d = document.createElement('div'); d.id='scSaveAskBar'; d.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 4px);z-index:90650;display:flex;justify-content:center;pointer-events:none;'; setTimeout(() => { if (d.parentNode) { d.remove(); asking = false; lastAsk = Date.now(); } }, 12000);
            const box = document.createElement('div'); box.className = 'sc-hm-dbox'; box.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:8px;padding:6px 8px;width:auto;max-width:100%;min-width:0;background:#161b22;border:1px solid #30363d;border-radius:10px;box-shadow:0 2px 8px #0008;';
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.style.cssText = 'font-size:12px;margin:0;'; t.textContent = '\u062D\u0641\u0638 \u0627\u0644\u0622\u0646\u061F';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.cssText = 'display:flex;gap:6px;margin:0;';
            const mk = (txt, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.style.cssText = 'font-size:12px;padding:4px 8px;min-height:30px;'; b.textContent = txt; b.onclick = () => { d.remove(); asking = false; lastAsk = Date.now(); fn(); }; bar.appendChild(b); };
            mk('Save / \u062D\u0641\u0638', () => { try { const S = window.SC_dwg; window.SC_bigNow = true; try { (function(){ var st=S.store(); if (st && st.current && st.list && st.list[st.current]) S.saveCurrent(st.current); })(); } finally { window.SC_bigNow = false; } } catch (_) {} });
            mk('لاحقًا', () => {});
            box.appendChild(t); box.appendChild(bar); d.appendChild(box); document.body.appendChild(d);
            const mo=new MutationObserver(()=>{if(!d.isConnected){mo.disconnect();return;}if(modalVisible()){d.remove();asking=false;lastAsk=Date.now();mo.disconnect();}});mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']});
        } catch (_) { asking = false; }
    };
    setInterval(tick, 15000);
    // next launch: offer the recovery copy
    /* v4161 (Main 30 Dec, measured): the offer has to appear on every launch that has a record, whatever the board load
       speed. v4157 retried only while the database handle was missing, and v4159 stopped every retry the moment one
       build threw - so one transient failure left the record on disk with nothing offering it for the rest of the
       session (measured by the independent tester: record 43,941 present, read once in 594 ms, no dialog in 20 s).
       The offer is now driven by a watchdog: it keeps trying for 120 s, records every failed step in __recOfferFail
       (step + attempt number) and window.__recOfferLog, and stops only when the dialog is on screen. The dialog
       itself is unchanged - same id, same text, same buttons, same order. */
    const _startOffer = () => {
        /* v4157 (Main 30 Dec, measured): the offer was one attempt at load+3 s. If the big-board database handle was not
           ready at that instant the block returned silently and the record stayed on disk with nothing offering it for the
           rest of the session (measured: handle ready at 5,750 ms -> no dialog in 11 s; handle ready at 54 ms -> dialog at
           2,750 ms). The same body now runs on a bounded retry: at most 30 tries, 500 ms apart, so it can wait up to 15 s
           for the database. Nothing else changes - no record means no retry, and the dialog is still built once. */
        /* v4159 (Main 30 Dec): the record is read ONCE, as early as the load event allows, and kept in memory; the offer
           reads that snapshot. sc() wraps saveCurrent and deletes the stored record at +1.5 s, before the offer at +3 s,
           so a boot-time automatic save could remove the only copy before anyone was offered it. A snapshot cannot be
           deleted by that path. */
        let _snap = null, _snapDone = false, _offered = false, _readP = null;
        const _t0 = Date.now();
        window.__recOfferLog = { tries: 0, built: 0, last: null, snapMs: null };
        const _recFail = (e, where) => {
            try {
                const L = window.__recOfferLog; L.tries = (L.tries || 0) + 1;
                const msg = String((e && (e.stack || e.message)) || e).slice(0, 240);
                L.last = where + ': ' + msg;
                window.__recOfferFail = '[' + where + ' #' + L.tries + '] ' + msg;
            } catch (_) { }
        };
        const _one = (ar, en) => { try { return (typeof window.SC_one === 'function') ? window.SC_one(ar, en) : en; } catch (_) { return en; } };
        /* one shared read: the early call and the watchdog can never start two reads of the same record */
        const _readOnce = () => {
            if (_readP) return _readP;
            if (!D()) return Promise.resolve(false);
            _readP = (async () => {
                try {
                    const _t = Date.now();
                    _snap = await D().get(RK);
                    try { window.__recOfferLog.snapMs = Date.now() - _t; } catch (_) { }
                } catch (e) { _snap = null; _readP = null; _recFail(e, 'read'); return false; }
                _snapDone = true;
                return !!_snap;
            })();
            return _readP;
        };
        const _earlyRead = () => { if (_snapDone) return; if (!D()) { if (Date.now() - _t0 < 120000) setTimeout(_earlyRead, 250); return; } _readOnce(); };
        const _schedule = () => { if (_offered || Date.now() - _t0 > 120000) return; setTimeout(_tryOffer, 1500); };
        const _tryOffer = async () => {
        if (_offered) return;
        if (document.getElementById('scRecDlg') || document.getElementById('scRecJDlg')) { _offered = true; return; }
        try {
            if (!_snapDone) {
                const _ok = await _readOnce();
                /* v4161: a read that failed is retried by the watchdog; a read that completed with no record ends the
                   offer for this launch (a record can only be written while the app is running). */
                if (!_ok) { if (!_snapDone) _schedule(); return; }
            }
            const r = _snap;
            /* v3921 (data safety): a big board has no localStorage slot and no full snapshot until it has been still for
               6 s, so an edit followed by a close used to leave the journal on disk with nothing offering it. When the
               snapshot is missing but the synchronous marker says the journal has ops, offer the journal alone. */
            if (!r || !r.entities || !r.entities.length) {
                let mk = null; try { mk = JSON.parse(localStorage.getItem('SC_RecJ') || 'null'); } catch (_) { }
                if (!mk || !(mk.ops > 0)) return;
                let jj = null; try { jj = await D().get('__recj'); } catch (_) { jj = null; }
                if (!jj || !Array.isArray(jj.ops) || !jj.ops.length) return;
                /* v4176 (owner 1 Jan 18:08): the offer appeared after a drawing had already been saved with its line
                   inside it, and restoring added the same line a second time. The journal is replayed on a copy first;
                   when it would change nothing, it is dropped silently and no question is asked. */
                try {
                    const _probe = entities.slice();
                    const _dry = applyOps(_probe, jj.ops);
                    if (!_dry.added && !_dry.changed && !_dry.removed) { try { localStorage.removeItem('SC_RecJ'); } catch (_) { } if (window.SC_journalClear) SC_journalClear(); return; }
                } catch (_) { }
                if (document.getElementById('scRecJYes')) return;
                const applyOps = (list, ops) => {
                    const idx = new Map(); for (let i = 0; i < list.length; i++) { const id = list[i] && list[i].id; if (id) idx.set(id, i); }
                    let added = 0, changed = 0, removed = 0;
                    for (let n = 0; n < ops.length; n++) {
                        const op = ops[n]; if (!op) continue;
                        if (op.o === 'a' && op.e && op.e.id) { const i = idx.get(op.e.id); if (i === undefined) { const _sg = JSON.stringify(op.e); let _hit = -1; for (let q = Math.max(0, list.length - 2000); q < list.length; q++) { if (JSON.stringify(list[q]) === _sg) { _hit = q; break; } } if (_hit >= 0) { list[_hit] = op.e; changed++; } else { idx.set(op.e.id, list.length); list.push(op.e); added++; } } else { list[i] = op.e; changed++; } }
                        else if (op.o === 'd' && op.i) { const i = idx.get(op.i); if (i !== undefined) { list.splice(i, 1); idx.clear(); for (let q = 0; q < list.length; q++) { const id2 = list[q] && list[q].id; if (id2) idx.set(id2, q); } removed++; } }
                        else if (op.o === 'n' && op.e) {
                            const sig = JSON.stringify(op.e); let hit = -1;
                            for (let q = Math.max(0, list.length - 2000); q < list.length; q++) { if (JSON.stringify(list[q]) === sig) { hit = q; break; } }
                            if (hit >= 0) { list[hit] = op.e; changed++; } else { list.push(op.e); added++; }
                        }
                        else if (op.o === 't' && op.e) {
                            const i2 = (op.idx >= 0 && list[op.idx] && list[op.idx].type === op.e.type) ? op.idx : -1;
                            if (i2 >= 0) { list[i2] = op.e; changed++; } else { list.push(op.e); added++; }
                        }
                    }
                    return { added: added, changed: changed, removed: removed };
                };
                const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100003; d.id = 'scRecJDlg';
                const box = document.createElement('div'); box.className = 'sc-hm-dbox';
                const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = _one('توجد تعديلات غير محفوظة', 'Unsaved edits found');
                const m = document.createElement('div'); m.style.cssText = 'font-size:13px;margin:8px 0;color:#c9d1d9;';
                /* v4170 (Mohamed's item 2, review copy): one neutral sentence, the exact words he specified, no talk of the app
                   closing or of anything unusual happening. Buttons unchanged: «استرجاع التعديلات» and «تجاهل». */
                m.textContent = _one('توجد تعديلات غير محفوظة، هل تريد استرجاعها؟',
                    'There are unsaved edits. Do you want to restore them?');
                const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap';
                const mk2 = (txt, id, fn) => { const b2 = document.createElement('button'); b2.className = 'sc-hm-btn'; b2.id = id; b2.textContent = txt; b2.style.width = '100%'; b2.style.margin = '3px 0'; b2.onclick = () => { d.remove(); fn(); }; bar.appendChild(b2); };
                mk2(_one('استرجاع التعديلات', 'Restore the edits'), 'scRecJYes', () => {
                    try {
                        const res = applyOps(entities, jj.ops);
                        if (window.SC_journalClear) SC_journalClear();
                        selectedIndices.clear(); if (window.SC_resetHistory) SC_resetHistory();
                        try { window.SC_hideHome && SC_hideHome(); } catch (_) { }
                        render(); window.SC_dirty = true;
                        cmdPrompt.innerText = _one('تمت استعادة ' + (res.added + res.changed + res.removed) + ' تعديل غير محفوظ - احفظ اللوحة عندما تجهز',
                            'RESTORED ' + (res.added + res.changed + res.removed) + ' unsaved edit(s) - save the board when ready');
                    } catch (_) { }
                });
                mk2(_one('تجاهل', 'Discard'), 'scRecJNo', () => { try { localStorage.removeItem('SC_RecJ'); if (window.SC_journalClear) SC_journalClear(); } catch (_) { } });
                box.appendChild(t); box.appendChild(m); box.appendChild(bar); d.appendChild(box); document.body.appendChild(d);
                _offered = true; try { window.__recOfferLog.built = Date.now() - _t0; } catch (_) { }
                return;
            }
            /* v3547: the snapshot is the base and the journal holds every edit made after it - replay by entity id
               (idempotent, so an op already inside the snapshot can never duplicate or resurrect anything). */
            try { const j = await D().get('__recj'); if (j && j.ops && j.ops.length) { const list = r.entities, idx = new Map(); for (let i = 0; i < list.length; i++) { const id = list[i] && list[i].id; if (id) idx.set(id, i); } for (let n = 0; n < j.ops.length; n++) { const op = j.ops[n]; if (!op) continue; if (op.o === 'a' && op.e && op.e.id) { const i = idx.get(op.e.id); if (i === undefined) { idx.set(op.e.id, list.length); list.push(op.e); } else list[i] = op.e; } else if (op.o === 'd' && op.i) { const i = idx.get(op.i); if (i !== undefined) { list.splice(i, 1); idx.clear(); for (let q = 0; q < list.length; q++) { const id2 = list[q] && list[q].id; if (id2) idx.set(id2, q); } } } else if (op.o === 'n' && op.e) { const sg = JSON.stringify(op.e); let h2 = -1; for (let q = Math.max(0, list.length - 2000); q < list.length; q++) { if (JSON.stringify(list[q]) === sg) { h2 = q; break; } } if (h2 >= 0) list[h2] = op.e; else list.push(op.e); } else if (op.o === 't' && op.e) { const i3 = (op.idx >= 0 && list[op.idx] && list[op.idx].type === op.e.type) ? op.idx : -1; if (i3 >= 0) list[i3] = op.e; else list.push(op.e); } } window.SC_journalReplayed = j.ops.length; } } catch (_) { }
            const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100003; d.id = 'scRecDlg';
            const box = document.createElement('div'); box.className = 'sc-hm-dbox';
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = _one('وُجدت نسخة استرجاع', 'Recovery copy found');
            const m = document.createElement('div'); m.style.cssText = 'font-size:13px;margin:8px 0;color:#c9d1d9;';
            { const _x = new Date(r.ts), _q = v => String(v).padStart(2, '0'), _d = _x.getFullYear() + '-' + _q(_x.getMonth() + 1) + '-' + _q(_x.getDate()) + ' ' + _q(_x.getHours()) + ':' + _q(_x.getMinutes());
              m.textContent = _one(r.entities.length + ' عنصر · ' + _d + '. آخر حفظ لم يتغير.', r.entities.length + (r.entities.length === 1 ? ' item' : ' items') + ', ' + _d + '. Your last saved drawing was not changed.'); }
            const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap';
            const mk = (txt, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn'; b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn(); }; bar.appendChild(b); };
            mk(_one('استرجاع النسخة', 'Restore recovery'), () => { try { SC_hideHome && SC_hideHome(); } catch (_) {} entities = r.entities; idTags = r.idTags || []; if (r.sys && window.COORD_SYSTEMS && COORD_SYSTEMS.has(r.sys)) activeCoordSys = r.sys; try { SC_restoreLayers(r.layers); } catch (_) {} selectedIndices.clear(); if (window.SC_resetHistory) SC_resetHistory(); zoomExtents(); render(); window.SC_dirty = true; cmdPrompt.innerText = 'RECOVERY RESTORED (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ') - not saved yet, tap Save'; });
            mk(_one('فتح آخر حفظ', 'Open last save'), () => { D().del(RK); });
            box.appendChild(t); box.appendChild(m); box.appendChild(bar); d.appendChild(box); document.body.appendChild(d);
            _offered = true; try { window.__recOfferLog.built = Date.now() - _t0; } catch (_) { }
        } catch (e) {
            /* v4161: a failed step is recorded AND the watchdog keeps trying. v4159 recorded it and stopped, so a single
               transient failure ended the offer for the whole session. */
            _recFail(e, 'offer');
            _schedule();
            return;
        }
        if (!_offered) _schedule();
        };
        _earlyRead();
        setTimeout(_tryOffer, 3000);
    };
    /* v4161: the offer no longer depends on the load event alone - if this module ever runs after load (a restored
       page, a late script) that listener would never fire and no dialog would ever be offered. */
    if (document.readyState === 'complete') _startOffer(); else window.addEventListener('load', _startOffer);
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

// ===== js/seldetail.js =====
// v3638: the selection strip is finished but NOT shown in a published version yet - the owner decides whether a new strip
// appears on screen. One line turns it on: window.SC_SELINFO = true. The timer below keeps running either way.
window.SC_SELINFO = true; /* v3697 (owner 22/12, via Main): the selection strip is ON. One line back to false hides it again - nothing else changes. */
// SurveyCAD Pro v158 - selection details strip (top, under the toolbar): real data of the selected item(s) only.
(function () {
    const f3 = v => (typeof v === 'number' && isFinite(v)) ? v.toFixed(3) : '-';
    const d = (a, b) => Math.hypot(b.e - a.e, b.n - a.n);
    const plen = (pts, closed) => { let s = 0; for (let i = 1; i < pts.length; i++) s += d(pts[i - 1], pts[i]); if (closed && pts.length > 2) s += d(pts[pts.length - 1], pts[0]); return s; };
    const area = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a.e * b.n - b.e * a.n; } return Math.abs(s) / 2; };
    const az = (a, b) => { let t = Math.atan2(b.e - a.e, b.n - a.n) * 180 / Math.PI; if (t < 0) t += 360; return t; };
    const colorOf = e => { try { if (e.color) return e.color; const L = layers.get(e.layer); return L && L.color || ''; } catch (_) { return ''; } };
    var _arI = function () { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; };
    function one(e) {
        var A = _arI();
        var L = [A ? 'الطبقة ' + (e.layer || '0') : 'Layer ' + (e.layer || '0')], c = colorOf(e); if (c && !A) L.push(String(c));
        switch (e.type) {
            case 'point': return [A ? 'نقطة ' + (e.id || '') : 'Point ' + (e.id || ''), 'E ' + f3(e.e) + '  N ' + f3(e.n) + '  Z ' + f3(e.z)].concat(e.code ? [(A ? 'الرمز ' : 'Code ') + e.code] : [], L);
            case 'line': return [A ? 'خط' : 'Line', (A ? 'الطول ' : 'Length ') + f3(d(e.p1, e.p2)) + (A ? ' م' : ' m'), (A ? 'السمت ' : 'Azimuth ') + az(e.p1, e.p2).toFixed(4) + '\u00b0', (A ? 'البداية ' : 'Start ') + f3(e.p1.e) + ', ' + f3(e.p1.n), (A ? 'النهاية ' : 'End ') + f3(e.p2.e) + ', ' + f3(e.p2.n)].concat(L);
            case 'pline': { const p = e.pts || []; const a = [A ? (e.closed ? 'خط متعدد مغلق' : 'خط متعدد') : (e.closed ? 'Closed polyline' : 'خط متعدد (Polyline)'), A ? (p.length + ' رأس') : (p.length + (p.length === 1 ? ' vertex' : ' vertices') + ''), (A ? 'الطول ' : 'Length ') + f3(plen(p, e.closed)) + (A ? ' م' : ' m')]; if (e.closed) a.push((A ? 'المساحة ' : 'Area ') + f3(area(p)) + ' m\u00b2'); return a.concat(L); }
            case 'rect': return [A ? 'مستطيل' : 'Rectangle'].concat(L);
            case 'circle': return [A ? 'دائرة' : 'Circle', (A ? 'نصف القطر ' : 'Radius ') + f3(e.radius) + (A ? ' م' : ' m'), (A ? 'المركز ' : 'Center ') + f3(e.center.e) + ', ' + f3(e.center.n), (A ? 'المساحة ' : 'Area ') + f3(Math.PI * e.radius * e.radius) + ' m\u00b2'].concat(L);
            case 'arc': return [A ? 'قوس' : 'Arc', (A ? 'نصف القطر ' : 'Radius ') + f3(e.radius) + (A ? ' م' : ' m'), (A ? 'المركز ' : 'Center ') + f3(e.center.e) + ', ' + f3(e.center.n)].concat(L);
            case 'text': return [(A ? 'نص "' : 'Text "') + String(e.text).slice(0, 40) + '"', 'E ' + f3(e.e) + '  N ' + f3(e.n), (A ? 'الارتفاع ' : 'Height ') + f3(e.h) + (A ? ' م' : ' m')].concat(L);
            default: return [e.type].concat(L);
        }
    }
    function info() {
        if (typeof selectedIndices === 'undefined' || !selectedIndices || !selectedIndices.size) return null;
        const idx = [...selectedIndices].filter(i => entities[i]); if (!idx.length) return null;
        const A = _arI();
        if (idx.length === 1) return one(entities[idx[0]]);
        const c = {}; let len = 0, ar = 0; idx.forEach(i => { const e = entities[i]; c[e.type] = (c[e.type] || 0) + 1; if (e.type === 'line') len += d(e.p1, e.p2); else if (e.type === 'circle') len += 2 * Math.PI * e.radius; else if (e.type === 'arc') len += e.radius * (e.a2 - e.a1 < 0 ? e.a2 - e.a1 + 2 * Math.PI : e.a2 - e.a1); else if (e.pts) len += plen(e.pts, e.closed); if (e.closed && e.pts) ar += area(e.pts); });
        var TN = { point: 'نقطة', line: 'خط', pline: 'خط متعدد', rect: 'مستطيل', circle: 'دائرة', arc: 'قوس', text: 'نص', leader: 'خط دلالة' };
        const a = [A ? ('محدد: ' + idx.length) : (idx.length + ' selected'), Object.keys(c).map(k => c[k] + ' ' + (A ? (TN[k] || k) : k)).join(', ')];
        if (len) a.push(A ? ('الطول الكلي ' + f3(len) + ' م') : ('Total length ' + f3(len) + ' m (lines, polylines, arcs, circles)'));
        if (ar) a.push(A ? ('المساحة الكلية ' + f3(ar) + ' م\u00b2') : ('Total area ' + f3(ar) + ' m\u00b2'));
        return a;
    }
    let el = null, last = '';
    /* v3847 (Main): the list of controls was queried again on every 3 px step of top()'s walk, so one strip update ran
       dozens of querySelectorAll calls and took 50-150 ms. The same list is taken once per tick and reused; the DOM does
       not change inside the walk, so the answer and the strip's place are identical. */
    let _freeNodes = null;
    function free(t, l, r, h) { return !(_freeNodes || [...document.querySelectorAll('button,#scCmdBar,#scPrompt')]).some(x => { if (!x.getClientRects().length || el.contains(x)) return false; const q = x.getBoundingClientRect(); return q.width > 0 && q.height > 0 && !(q.right <= l || q.left >= r || q.bottom <= t || q.top >= t + h); }); }
    function top() { if (innerWidth > innerHeight) { const l = 6, r = innerWidth - (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))), h = el.offsetHeight || 24; for (let t = 2; t < innerHeight - h; t += 3) if (free(t, l, r, h)) return t; return 2; } const zs = [...document.querySelectorAll('button')].filter(b => b.getClientRects().length && /^(Zoom All|Undo|Redo|Redraw|Snap|GPS:)/.test((b.innerText || '').trim())); let t0 = zs.length ? Math.round(Math.max.apply(null, zs.map(b => b.getBoundingClientRect().bottom)) + 3) : (document.documentElement.classList.contains('sc-qt-off') ? 84 : 134); /* v3697 (Main): the portrait placement only ever looked at the zoom row. It now walks down until the strip's own rectangle is over no button, no command bar and no prompt - the same test the landscape branch uses - so it can never sit on a control. */ const _l = 6, _r = innerWidth - Math.min(70, Math.round(innerWidth * 0.2)), _h = el.offsetHeight || 24; for (let t = t0; t < innerHeight - _h; t += 3) if (free(t, _l, _r, _h)) return t; return t0; }
    function _selInfoTick() {
        try {
            if (!el) { el = document.createElement('div'); el.id = 'scSelInfo'; el.style.cssText = 'position:fixed;left:6px;z-index:58;display:none;direction:ltr;text-align:left;box-sizing:border-box;padding:3px 7px;background:rgba(22,27,34,.94);border:1px solid #30363d;border-radius:8px;color:#e6edf3;font:11px/1.35 system-ui,sans-serif;pointer-events:none;overflow:visible;max-height:none'  /* v3697 (Main): a strip that clipped its own text at 320 (scrollHeight > 50 px) now takes the height it needs */; document.body.appendChild(el); }
            const home = window.SC_homeVisible && SC_homeVisible(); const a = (!window.SC_SELINFO || home) ? null : info();
            if (!a) { if (el.style.display !== 'none') el.style.display = 'none'; last = ''; return; }
            const t = a.join('  \u00b7  ');
            /* v3726 (Main 23:02): a coordinate pair was breaking across two lines ("80.000," at the end of one line and
               "40.000" at the start of the next), so the reader pairs the wrong numbers. Each field is now one nowrap span:
               the words and values are unchanged, the font/size/place are unchanged, only a line break inside a field is
               no longer allowed. */
            const _esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const h = a.map(x => '<span style="white-space:nowrap">' + _esc(x) + '</span>').join('  \u00b7  ');
            if (el.__h !== h) { el.__h = h; el.innerHTML = h; el.style.display = 'block'; el.style.right = (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))) + 'px'; }
            let tp; try { _freeNodes = [...document.querySelectorAll('button,#scCmdBar,#scPrompt')]; tp = top(); } finally { _freeNodes = null; }
            const key = t + '|' + tp + '|' + innerWidth;
            if (key === last) return; last = key;
            el.innerHTML = h; el.style.display = 'block'; el.style.right = (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))) + 'px'; el.style.top = tp + 'px'; el.style.right = (innerWidth > innerHeight ? 126 : Math.min(70, Math.round(innerWidth * 0.2))) + 'px'; el.style.display = 'block';
        } catch (e) { }
    }
    setInterval(_selInfoTick, 250);
    try { window.__scSelTick = _selInfoTick; } catch (_) { }
    /* v3844 (Main, measured on v3843): the strip's text came from the 250 ms interval alone, so a selection made by a tap
       showed its text 187-383 ms after the finger lifted. The same tick now also runs once when the finger lifts - on the
       window bubble phase, i.e. after the tap has committed its selection - and the interval stays for motion. Nothing
       about the text, its size, its place or top() changes. */
    try {
        ['touchend', 'pointerup', 'mouseup', 'touchcancel', 'pointercancel'].forEach(function (ev) {
            addEventListener(ev, function () {
                try { _selInfoTick(); } catch (_) { }
                /* one more pass on the next frame: a tap that commits its selection a frame later still shows its text
                   at once instead of waiting for the interval */
                try { (window.requestAnimationFrame || setTimeout)(function () { try { _selInfoTick(); } catch (_) { } }); } catch (_) { }
            }, { passive: true });
        });
    } catch (_) { }
})();

// ===== js/i18n.js =====
// StakeCAD Survey language-pack system. English is built in. A pack is one file lang/<code>.js calling
// SC_LANGPACK(code, {name, dir, review, strings:{English text: translation}}). To add a language: add the file and list it in SC_LANGS.
// Translated: descriptive text, hints, dialog labels and prompt messages (exact-match). Command, folder and menu names stay English.
// Not touched: Notes, drawing content, project names, file names.
(function () {
    const LANGS = [['en', 'English'], ['ar', 'العربية'], ['zh', '中文(简体)'], ['ru', 'Русский'], ['es', 'Español'], ['fa', 'فارسي']];
    window.SC_LANGS = LANGS;
    const KEY = 'sc_lang', packs = {};
    window.SC_LANGPACK = (c, p) => { if (packs[c] && p && p.strings) { Object.assign(packs[c].strings, p.strings); } else { packs[c] = p; } };
    // v273: a static dictionary (i18n/ar.json) is merged into the live pack instead of replacing it, then the
    // page is walked again so every entry takes effect without a reload.
    window.SC_langPackMerge = (c, extra) => { if (!packs[c] || !extra) return false; Object.assign(packs[c].strings, extra); return true; };
    window.SC_langReapply = () => { try { apply(get()); return true; } catch (_) { return false; } };
    const get = () => { try { return localStorage.getItem(KEY) || 'en'; } catch (_) { return 'en'; } };
    window.SC_lang = get;
    window.SC_inLang = () => { const l = get(); return l === 'ar' || l === 'fa' ? 'ar' : 'en'; }; // Text tool default; digits stay Latin
    let cur = 'en', S = null;
    const skip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || /^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName) || (e.closest && e.closest('#scNotes,.sc-notes,[data-no-i18n]')) || (cur === 'ar' && e.classList && e.classList.contains('sc-st-lb')); };
    // v262: a label written in code as "English / Arabic" shows the English half only unless Arabic is the chosen language.
    let stripAr = false;
    function tr(s) {
        if (!s || !(S || stripAr)) return null; const t0 = s.trim(); if (!t0) return null;
        if (stripAr) { const m = /^([^\u0600-\u06FF]*\S)\s+\/\s+([\u0600-\u06FF][\u0600-\u06FF\s\u200E\u200F]*)([\s\S]*)$/.exec(t0); if (m) { const rest = m[3]; const keep = /^[:\uFF1A]/.test(rest); if (!keep && /[0-9]/.test(rest)) return null; const inner = tr0(m[1]); return s.replace(t0, (inner != null ? inner : m[1]) + (keep ? rest : '')); } }
        return tr0(s);
    }
    function tr0(s) {
        if (!S || !s) return null; const t = s.trim(); if (!t) return null;
        if (S[t]) return s.replace(t, S[t]);
        const i = t.indexOf(': '); if (i > 0 && S[t.slice(i + 2)]) return s.replace(t, t.slice(0, i + 2) + S[t.slice(i + 2)]);
        const nm = /^(.+?):\s*(-?[\d.,]+)$/.exec(t); if (nm && S[nm[1]]) return s.replace(t, S[nm[1]] + ': ' + nm[2]);
        const ni = /^\((\d+) items?\)$/.exec(t); if (ni && S.items) return s.replace(t, '(' + ni[1] + ' ' + S.items + ')');
        const m = /^(.*?)\s*(\([^)]*\))$/.exec(t); if (m && S[m[1]]) return s.replace(t, S[m[1]] + ' ' + m[2]);
        return null;
    }
    const ATTR = ['placeholder', 'title', 'aria-label'];
    function doText(n) {
        if (skip(n)) return; const o = n.__scO !== undefined && n.nodeValue === n.__scT ? n.__scO : n.nodeValue; const r = tr(o);
        if (r != null && r !== n.nodeValue) { n.__scO = o; n.__scT = r; n.nodeValue = r; }
    }
    function doEl(e) {
        /* v3641: skip() drops TEXTAREA so the user's own text is never translated - but a textarea's placeholder is UI
           text and was left in English because of it (the import box: "Paste points: ID, E, N, Z, Code"). The attributes
           are translated; the content still is not. */
        if (skip(e)) { if (!(e && e.tagName === 'TEXTAREA') || (e.closest && e.closest('#scNotes,.sc-notes,[data-no-i18n]'))) return; }
        ATTR.forEach(a => { const v = e.getAttribute && e.getAttribute(a); if (!v) return; const o = e['__scA' + a] !== undefined && v === e['__scT' + a] ? e['__scA' + a] : v; const r = tr(o); if (r != null && r !== v) { e['__scA' + a] = o; e['__scT' + a] = r; e.setAttribute(a, r); } });
    }
    function walk(root) {
        if (!S && !stripAr) return; if (root.nodeType === 3) return doText(root); if (root.nodeType !== 1) return;
        doEl(root); const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
    }
    function revert() {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
            if (n.nodeType === 3) { if (n.__scO !== undefined && n.nodeValue === n.__scT) n.nodeValue = n.__scO; }
            else ATTR.forEach(a => { if (n['__scA' + a] !== undefined && n.getAttribute(a) === n['__scT' + a]) n.setAttribute(a, n['__scA' + a]); });
        }
    }
    const css = document.createElement('style');
    css.textContent = 'html[data-sc-dir=rtl] #modalBody,html[data-sc-dir=rtl] .sc-hm-dlg,html[data-sc-dir=rtl] #scPrompt,html[data-sc-dir=rtl] .sc-toast{direction:rtl;text-align:right}html[data-sc-dir=rtl] #modalBody input,html[data-sc-dir=rtl] #modalBody select,html[data-sc-dir=rtl] .sc-hm-dlg input{direction:ltr;text-align:left}html[data-sc-lang=fa] #modalBody,html[data-sc-lang=fa] .sc-hm-dlg,html[data-sc-lang=fa] #scPrompt,html[data-sc-lang=ar] #modalBody,html[data-sc-lang=ar] .sc-hm-dlg,html[data-sc-lang=ar] #scPrompt{font-family:system-ui,"SC SansAr","SC Naskh",sans-serif}html[data-sc-lang=zh] body{font-family:system-ui,"Noto Sans SC","PingFang SC","Microsoft YaHei","Heiti SC",sans-serif}';
    document.head.appendChild(css);
    let obs = null;
    function start() {
        if (obs) return; obs = new MutationObserver(ms => { ms.forEach(m => { if (m.type === 'characterData') doText(m.target); else if (m.type === 'attributes') doEl(m.target); else m.addedNodes.forEach(walk); }); });
        obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
    }
    function apply(code) {
        const h = document.documentElement; revert(); cur = code; S = null; stripAr = code !== 'ar';
        if (code !== 'en' && packs[code]) { S = packs[code].strings; h.setAttribute('data-sc-dir', packs[code].dir); h.setAttribute('data-sc-lang', code); h.setAttribute('lang', code); }
        else { h.removeAttribute('data-sc-dir'); h.setAttribute('data-sc-lang', 'en'); h.setAttribute('lang', 'en'); } // v274: <html lang> follows the active language
        if (S || stripAr) { walk(document.body); start(); }
        try { if (window.SC_homeRefresh) window.SC_homeRefresh(); } catch (_) { } // the Home screen is drawn again in the new language
    }
    function load(code, cb) {
        if (code === 'en' || packs[code]) return cb();
        const s = document.createElement('script'); s.src = 'lang/' + code + '.js?v=' + (window.SC_VERSION || ''); s.onload = cb; s.onerror = () => { cb(); }; document.head.appendChild(s);
    }
    window.SC_setLang = code => { try { localStorage.setItem(KEY, code); } catch (_) { } load(code, () => apply(code)); };
    window.SC_langReview = () => LANGS.filter(l => l[0] !== 'en').map(l => l[0]);
    // v259 (Main, 06:45): text built in JS (the update bar, the version tag, toasts) goes through the same pack as the
    // DOM text. SC_t returns the translation of an exact string, or the string itself when the pack has no key.
    window.SC_t = s => { try { const r = tr(String(s)); return r == null ? String(s) : r; } catch (_) { return String(s); } };
    // v260 (Main, 09:25): a message with values in it (a name, a count) keeps the same English key and the values are
    // filled in after the translation, so every language keeps its own word order and placeholders.
    window.SC_tv = (s, v) => { let r = window.SC_t(s); try { Object.keys(v || {}).forEach(k => { r = r.split('{' + k + '}').join(String(v[k])); }); } catch (_) { } return r; };
    const boot = () => load(get(), () => apply(get()));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// ===== js/latin.js =====
// StakeCAD Survey: inputs default to English (Latin digits and separators). Arabic text stays available
// only where the user picks it (Text tool font/language, Notes). Numeric-looking input is converted to Latin as typed.
(function () {
    const MAP = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9', '\u06F0': '0', '\u06F1': '1', '\u06F2': '2', '\u06F3': '3', '\u06F4': '4', '\u06F5': '5', '\u06F6': '6', '\u06F7': '7', '\u06F8': '8', '\u06F9': '9', '\u066B': '.', '\u066C': ',', '\u060C': ',' };
    const AR = /[\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C]/g, NUMLIKE = /^[\s\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C.,;+\-\d]+$/;
    const KEY = 'sc_inlang';
    const EN = () => true;
    window.SC_latinDigits = s => String(s).replace(AR, c => MAP[c]);
    function fix(el) {
        if (!EN()) return;
        if (!el || el.tagName !== 'INPUT' || el.type === 'password' || el.type === 'file' || el.type === 'checkbox' || el.type === 'radio') return;
        const v = el.value; if (!v || !AR.test(v)) { AR.lastIndex = 0; return; } AR.lastIndex = 0;
        const num = el.type === 'number' || el.type === 'tel' || /^(decimal|numeric)$/.test(el.getAttribute('inputmode') || '') || NUMLIKE.test(v);
        if (!num) return;
        const n = window.SC_latinDigits(v); if (n !== v) { try { el.value = n; } catch (_) { } }
    }
    document.addEventListener('input', e => fix(e.target), true);
    document.addEventListener('change', e => fix(e.target), true);
    document.addEventListener('focusin', e => {
        const el = e.target; if (!el || el.tagName !== 'INPUT' || !EN()) return;
        if (el.type === 'number' || /^(decimal|numeric)$/.test(el.getAttribute('inputmode') || '')) { el.setAttribute('lang', 'en'); el.setAttribute('dir', 'ltr'); }
    }, true);
    // number fields: text + decimal keypad, left-to-right, so Latin digits and a correct minus sign show on any phone locale
    function nums(root) {
        if (!EN()) return;
        [...(root.matches && root.matches('input[type=number]') ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll('input[type=number]') : [])].forEach(el => {
            if (el.closest('#scNotes,.sc-notes')) return;
            const v = el.value; el.setAttribute('inputmode', 'decimal'); el.type = 'text'; el.setAttribute('lang', 'en'); el.setAttribute('dir', 'ltr'); el.style.direction = 'ltr'; el.style.textAlign = 'left'; el.value = v;
        });
    }
    nums(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) nums(n); }))).observe(document.documentElement, { childList: true, subtree: true });
    // dialog fits above the keyboard: top-anchored, height = real visible height, focused field scrolled into view
    let _fitBusy = false;
    function fit() {
        /* v3890 (owner 25/12): this observer watches the dialog's OWN style attribute, and fit() writes that attribute -
           so every write woke the observer and the pass ran again. On the Parcel Table (16,462 rows) each run read
           offsetHeight, which forces layout of the whole table: measured 8,343 ms in one open. The pass now writes only
           a value that differs, so a pass that changes nothing writes nothing and the loop stops on its own. Same
           values, same visible result. */
        if (_fitBusy) return;
        if (window.__scModalQuiet) return;
        const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') return;
        _fitBusy = true;
        try {
        const h = Math.floor(window.innerHeight);
        const _wm = (h - 16) + 'px';
        if (m.style.getPropertyValue('max-height') !== _wm) m.style.setProperty('max-height', _wm, 'important');
        // v274 (Main 16:43): the dialog is centred again. This rule pinned EVERY dialog to the top (top:8px) and dropped
        // translateY, so the box sat 210 px above centre at 390x844 and 65 px at 240x640. The top anchor is only right
        // when the dialog is taller than the visible area (the phone keyboard case): then it starts at the top and scrolls.
        /* a table of thousands of rows is certainly taller than the screen: measuring it forces a layout of the whole
           table (6 s on the 16,462-row Parcel Table at 6x). Counting rows is ~10 ms and tells us the same thing. */
        let _big = !!window.__scBigModal;
        if (!_big) { try { _big = m.getElementsByTagName('tr').length > 3000; } catch (_) { } }
        /* the dialog is capped by max-height (50 vh here), so a table of thousands of rows is still SHORTER than the
           screen and takes the centred branch - the same branch the real measurement would give. Treating it as tall
           would move the dialog to the top of the screen, which is a visible change. */
        const dh = _big ? 0 : m.offsetHeight;
        if (dh <= h - 16) {
            if (m.style.getPropertyValue('top') !== '50%') m.style.setProperty('top', '50%', 'important');
            if (m.style.getPropertyValue('transform') !== 'translate(-50%, -50%)') m.style.setProperty('transform', 'translate(-50%, -50%)', 'important');
        } else {
            if (m.style.getPropertyValue('top') !== '8px') m.style.setProperty('top', '8px', 'important');
            if (m.style.getPropertyValue('transform') !== 'translateX(-50%)') m.style.setProperty('transform', 'translateX(-50%)', 'important');
        }
        } finally { _fitBusy = false; }
    }
    window.__scModalFit = fit;
    window.addEventListener('resize', () => setTimeout(fit, 30), true);
    document.addEventListener('focusin', e => { const m = document.getElementById('universalModal'); if (m && m.contains(e.target)) setTimeout(() => { fit(); try { e.target.scrollIntoView({ block: 'center' }); } catch (_) { } }, 300); }, true);
    /* v3890: the observer fires once per style mutation record, and fit() reads offsetHeight (a forced layout of the
       whole 16,462-row Parcel Table, ~8 ms each). Hundreds of records in one open turned into seconds. Calls are now
       coalesced to one per frame. */
    let _fitQ = false;
    function fitQ() { if (_fitQ) return; _fitQ = true; const r = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); }; r(function () { _fitQ = false; fit(); }); }
    new MutationObserver(fitQ).observe(document.getElementById('universalModal') || document.documentElement, { attributes: true, attributeFilter: ['style'] });
    setInterval(fit, 700);
})();

// ===== js/quickrow.js =====
// v167 - (1) one small toggle hides/shows the whole quick row (Zoom All, Undo, Redo, Redraw, Snap, GPS); the choice is remembered.
//        (2) the right tool column uses ONE label size for every button. Nothing else moves.
(function () {
    const KEY = 'sc_qt_off', H = document.documentElement;
    try { if (localStorage.getItem(KEY) === '1') H.classList.add('sc-qt-off'); } catch (_) { }
    /* v4172: sc_fmt_strip is a dead key - four readers in the app and no writer left. A value left in storage by an older
       build kept the quick row's buttons hidden with no way back, so it is cleared once here and never written again. */
    try { localStorage.removeItem('sc_fmt_strip'); } catch (_) { }
    const css = document.createElement('style');
    css.textContent = 'html.sc-qt-off .sc-qt{display:none!important}' +
        /* v3407: the GPS quick button carries its own id rule, so the class rule alone left it on screen when the row was hidden */
        'html.sc-qt-off #scFabGps{display:none!important}' +
        /* v3513 (owner, 19 Dec 18:35: 'review hiding row 2 entirely'): the toggle hid 6 of the row's 10 controls - Select,
           Color, Size and Text stayed on screen and kept their space. The whole row hides now: the same 10 controls the
           layout engine treats as row 2 (b5.js r2 list). Nothing visible changes while the row is shown. */
        'html.sc-qt-off #tbSelect,html.sc-qt-off #scBtnColor,html.sc-qt-off #scBtnSize,html.sc-qt-off #scBtnText{display:none!important}' +
        'html.sc-qt-off #scPropBtns{display:none!important}' +
        'html.sc-qt-off #scZoneChip,html.sc-qt-off #coordDisplay,html.sc-qt-off #snapStatus{display:none!important}' +
        '#scQtTog{position:fixed;z-index:61;width:22px;height:30px;padding:0;margin:0;border:1px solid #4a5d75;border-radius:8px;background:#2b3748;color:#e6edf3;display:none;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
        '#scQtTog svg{width:14px;height:14px;display:block;transition:none}' +
        'html.sc-qt-off #scQtTog svg{transform:rotate(180deg)}';
    (document.head || H).appendChild(css);
    const SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15l7-7 7 7"/></svg>';
    const vis = x => x && x.getClientRects().length;
    const set = (el, k, v) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v, 'important'); };
    function tick() {
        try {
            if (!document.body) return;
            // mark the six quick-row buttons
            document.querySelectorAll('#tbUndo,#tbRedo,#tbFit,#tbRedraw,#scFabGps').forEach(b => { if (!b.classList.contains('sc-qt')) b.classList.add('sc-qt'); });
            { const snk = document.getElementById('tbPan'); if (snk && snk.getBoundingClientRect().top < 200 && !snk.classList.contains('sc-qt')) snk.classList.add('sc-qt'); }
            /* v3541 (owner 20 Dec 15:02: 'every icon shakes with the hide button'): the 3386 format engine in b5.js is the
               ONE owner of every button's place and size. This 300 ms tick used to write the same boxes from a second place,
               so after the quick row was hidden the two engines corrected each other and the icons shook. When the engine is
               present this tick only reads the layout; it never writes a button's place or size. */
            const _own = !!window.__scFmt3386;
            /* the row's display is state, not layout: it is written once here (only when it differs) because b5's engine writes
               display:flex inline with !important, which beats the stylesheet's html.sc-qt-off rule. Places and sizes stay the
               engine's alone. */
            const sn = document.getElementById('snapStatus');
            const off = H.classList.contains('sc-qt-off') || (function () { try { return localStorage.getItem('sc_fmt_strip') === '1'; } catch (_) { return false; } })();
            if (!_own) document.querySelectorAll('.sc-qt').forEach(b => { if (off) { if (b.style.getPropertyValue('display') !== 'none' || b.style.getPropertyPriority('display') !== 'important') b.style.setProperty('display', 'none', 'important'); } else if (b.style.getPropertyValue('display') === 'none') b.style.removeProperty('display'); });
            // status line: slightly larger text that always fits (zone chip, coordinates, SNAP)
            const zc = document.getElementById('scZoneChip'), cdp = document.getElementById('coordDisplay');
            const base = (el, d) => { if (!el) return 0; if (!el.dataset.fs0) el.dataset.fs0 = String(parseFloat(getComputedStyle(el).fontSize) || d); return +el.dataset.fs0; };
            /* v3420: the zone chip and SNAP text are sized by the v3386 engine (11px); this tick used to overwrite them with 10px / 9.5px every pass */
            if (cdp && vis(cdp) && !cdp.dataset.fitK) { const b0 = base(cdp, 9); /* v273 (Main 09:30): on a 240 px screen the 36 px reserve left 86 px for the readout and it shrank to 5.76 px - the full number now has 118 px */ set(cdp, 'box-sizing', 'border-box'); set(cdp, 'white-space', 'nowrap'); /* v3612 (Main 20:11): the format engine in b5.js owns this element's overflow (it writes 'visible' from set() at b5:5112).
               This tick wrote 'hidden' over it every 300 ms, so the two writers alternated and the idle board logged 6.7 style writes a second with a net change of zero.
               The tick no longer writes the property; the value on screen is unchanged. */ const tw = () => { const g = document.createRange(); g.selectNodeContents(cdp); return g.getBoundingClientRect().width; }; if (!window.SC_fitCoord) { let f = b0 + 1.5; set(cdp, 'font-size', f + 'px'); while (f > b0 - 1 && tw() > cdp.clientWidth - 42) { f -= 0.5; set(cdp, 'font-size', f + 'px'); } } /* v274: core.js SC_fitCoord owns the readout size; this timer used to reset it to 11.5px every 300 ms and the two fought (129/122 clip at 240 Arabic) */ }
            const pbx = document.getElementById('scPropBtns'); 
            // toggle button, left of the SNAP ON text in the status line
            let t = document.getElementById('scQtTog');
            const home = window.SC_homeVisible && SC_homeVisible();
            if (!t) { t = document.createElement('button'); t.id = 'scQtTog'; t.type = 'button'; t.innerHTML = SVG; t.setAttribute('aria-label', 'Hide or show the quick tools row'); t.onclick = e => { e.stopPropagation(); const off = H.classList.toggle('sc-qt-off'); window.__scQtChangedAt = Date.now(); try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (_) { } try { window.__scFmtApplyNow && window.__scFmtApplyNow(); } catch (_) { } tick(); try { render(); } catch (_) { } }; document.body.appendChild(t); }
            /* v3401: once the v3386 layout engine (js/b5.js) has taken this button it owns its size, place and
               visibility; this 300 ms tick used to put it on the SNAP status line for a frame every 300 ms */
            const fmtOwns = _own || !!(window.__scFmt3386 && t.__scFmtTarget);
            if (!fmtOwns && sn && vis(sn) && !home) {
                const r = sn.getBoundingClientRect();
                let tx = r.left - 2;
                try { const rg = document.createRange(); rg.selectNodeContents(sn); const q = rg.getBoundingClientRect(); if (q.width > 0) tx = Math.min(tx, q.left - 26); } catch (_) { }
                let ty = r.top + (r.height - 30) / 2;
                // v296: the toggle (22x30) must not sit on another button: below a top dock row, and left of the Color/Size/Text column when it would overlap it
                try {
                    const hit = (a, b) => Math.min(a.r, b.right) - Math.max(a.l, b.left) > 1 && Math.min(a.b, b.bottom) - Math.max(a.t, b.top) > 1;
                    const dk = document.getElementById('scDock'), dq = dk && vis(dk) ? dk.getBoundingClientRect() : null;
                    if (dq && dq.top < 5 && ty < dq.bottom + 1) ty = dq.bottom + 1;
                    const pbs = [...document.querySelectorAll('#scPropBtns button')].filter(vis).map(b => b.getBoundingClientRect());
                    const clash = pbs.filter(b => hit({ l: tx, r: tx + 22, t: ty, b: ty + 30 }, b));
                    if (clash.length) tx = Math.min.apply(null, clash.map(b => b.left)) - 24;
                } catch (_) { }
                set(t, 'left', Math.round(tx) + 'px'); set(t, 'top', Math.round(ty) + 'px'); set(t, 'display', 'flex');
            } else if (!fmtOwns) set(t, 'display', 'none');
            // one label size for the whole right column
            const pb = document.getElementById('scPropBtns');
            document.querySelectorAll('button').forEach(b => {
                if (!vis(b) || (pb && pb.contains(b))) return;
                const r = b.getBoundingClientRect();
                if (r.left < innerWidth - 62 || r.width > 60 || r.top < 120 || r.height < 24 || r.height > 70) return;
                /* v3452 (owner 16 Dec: "عالجها"): this tick runs every 300 ms and re-wrote the same properties on the same
                   labels for ever. A button whose box did not move or resize has nothing to settle, so it is skipped. */
                const _tk = Math.round(r.left) + 'x' + Math.round(r.top) + 'x' + Math.round(r.width) + 'x' + Math.round(r.height);
                if (b.__scTickKey === _tk) return;
                b.__scTickKey = _tk;
                if (getComputedStyle(b).position !== 'fixed') return;
                b.querySelectorAll('*').forEach(k => {
                    if (k.children.length) return; const tx = (k.textContent || '').trim(); if (tx.length < 2) return; if (k.dataset.fitN !== undefined) return; /* v193: fittext.js owns this label's size */
                    /* v3450 (owner 16 Dec: "عالجها"): a label that fitLabels owns carries its size AND its line box. This tick
                       ran every 300 ms and wrote line-height/letter-spacing/white-space over what fitLabels had just measured,
                       which put the two in a loop that never settled. On a fitLabels label only the weight is written here. */
                    set(k, 'font-weight', '600');
                    if (k.dataset.fitLb === '1') return;
                    set(k, 'line-height', '1.05'); set(k, 'letter-spacing', '0'); set(k, 'white-space', 'normal'); set(k, 'text-align', 'center');
                });
            });
        } catch (_) { }
    }
    setInterval(tick, 300); setTimeout(tick, 50);
})();

// ===== js/i18ndict.js =====
// JannahCAD v273 - static UI dictionary. i18n/en.json holds the English inventory (key -> English) and
// i18n/ar.json the same keys in Arabic. The pairs are merged into the live Arabic language pack (lang/ar.js)
// so the existing translation pass covers every string in the dictionary, then the page is walked again.
// Not touched: anything the pack already skips (note content, [data-no-i18n]), input values, and entries the
// dictionary itself leaves in English (command names, units, symbols).
(function () {
    const S = window.SC_i18nDict = { ready: false, pairs: 0, merged: false, err: null };
    let map = null, done = false;
    function lang() { try { return localStorage.getItem('sc_lang') || 'en'; } catch (_) { return 'en'; } }
    function build() {
        if (map) return Promise.resolve(map);
        const g = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : {});
        return Promise.all([g('i18n/en.json'), g('i18n/ar.json')]).then(([en, ar]) => {
            const m = {};
            Object.keys(en).forEach(k => {
                const e = String(en[k] == null ? '' : en[k]).replace(/\s+/g, ' ').trim();
                const a = ar[k];
                if (!e || a == null) return;
                const t = String(a).replace(/\s+/g, ' ').trim();
                if (!t || t === e) return;
                if (!/[\u0600-\u06FF]/.test(t)) return;
                m[e] = t;
            });
            map = m; S.pairs = Object.keys(m).length; S.ready = true;
            return m;
        }).catch(e => { S.err = String(e); map = {}; return map; });
    }
    function merge(force) {
        if (!map) return false;
        if (typeof window.SC_langPackMerge !== 'function') return false;
        const ok = window.SC_langPackMerge('ar', map);
        if (!ok) return false;
        if (!S.merged) S.merged = true;
        if (force && lang() === 'ar' && typeof window.SC_langReapply === 'function') window.SC_langReapply();
        return true;
    }
    let tries = 0;
    function pump() {
        if (done) return;
        if (merge(false)) { done = true; if (lang() === 'ar' && typeof window.SC_langReapply === 'function') window.SC_langReapply(); return; }
        if (++tries > 120) return;
        setTimeout(pump, 250);
    }
    const boot = () => {
        // v273 (Main, 10:32): the dictionaries are only fetched when Arabic is the chosen language.
        if (lang() !== 'ar' && !window.__scDictHooked) {
            const orig0 = window.SC_setLang;
            if (typeof orig0 === 'function') {
                window.__scDictHooked = true;
                window.SC_setLang = function (code) { orig0(code); if (String(code) === 'ar') boot(); };
            }
            return;
        }
        build().then(() => {
        const orig = window.SC_setLang;
        if (typeof orig === 'function' && !window.__scDictHooked) {
            window.__scDictHooked = true;
            window.SC_setLang = function (code) { orig(code); setTimeout(function () { merge(true); }, 500); };
        }
        pump();
        });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// ===== js/cmdopts.js =====
// ============================================================================
// SurveyCAD Pro - COMMAND OPTIONS BAR (js/cmdopts.js)
// ADDITIVE module. While a pick-based command is active, a small options bar
// offers CAD-style entry methods, like AutoCAD command options:
//   [Pick on screen] (default, unchanged) | Type E,N,Z | Use Point ID |
//   Dist & Azimuth from last picked point.
// Typed points are fed to the ACTIVE tool handler exactly like a screen tap,
// so no tool's internal behavior changes. Bar hides when the command ends.
// ============================================================================
(function () {
    let bar = null;

    function feed(pt) {
        if (activeTool === 'pan' || !toolHandlers.has(activeTool)) return;
        toolHandlers.get(activeTool)({ e: pt.e, n: pt.n, z: pt.z });
        render();
    }

    function parseDMS(s) {
        s = String(s).trim().replace(/[°\s]+/g, '-').replace(/--+/g, '-').replace(/-$/, '');
        if (!isNaN(parseFloat(s)) && isFinite(s) && !s.includes('-')) return parseFloat(s);
        const parts = s.split('-').map(Number);
        if (parts.some(isNaN)) return NaN;
        const sign = parts[0] < 0 ? -1 : 1;
        return sign * (Math.abs(parts[0]) + (parts[1] || 0) / 60 + (parts[2] || 0) / 3600);
    }

    function typeCoords() {
        if (window.SC_keypad) { window.SC_keypad.show('abs'); return; }
        const v = prompt('Type coordinates as: Easting, Northing [, Z]', '320500.000, 3320500.000');
        if (!v) return;
        const p = v.split(',').map(x => parseFloat(x.trim()));
        if (p.length < 2 || isNaN(p[0]) || isNaN(p[1])) { alert('Could not read coordinates. Use: E, N or E, N, Z'); return; }
        feed({ e: p[0], n: p[1], z: (typeof p[2] === 'number' && isFinite(p[2])) ? p[2] : undefined });
    }

    async function usePointId() {
        const id = await SC_ask('Type the EXISTING POINT ID to use:', '');
        if (!id) return;
        const ent = entities.find(e => e.type === 'point' && e.id === id.trim());
        if (!ent) { alert('No point with ID "' + id.trim() + '" in this project.'); return; }
        feed({ e: ent.e, n: ent.n, z: (typeof ent.z === 'number' && isFinite(ent.z)) ? ent.z : undefined });
    }

    function distAz() {
        if (!stepPoints || stepPoints.length === 0) {
            alert('Dist & Az works FROM the last picked point. Pick or type the first point of the command, then use Dist & Az.');
            return;
        }
        if (window.SC_keypad) { window.SC_keypad.show('polar'); return; }
        const base = stepPoints.at(-1);
        const v = prompt('Distance (m), Azimuth (decimal or D-M-S, clockwise from North):', '25.000, 45-30-00');
        if (!v) return;
        const p = v.split(',');
        const d = parseFloat((p[0] || '').trim());
        const az = parseDMS((p[1] || '').trim());
        if (isNaN(d) || isNaN(az)) { alert('Could not read distance/azimuth. Example: 25.000, 45-30-00'); return; }
        const rad = az * Math.PI / 180;
        feed({ e: base.e + d * Math.sin(rad), n: base.n + d * Math.cos(rad), z: (typeof base.z === 'number' && isFinite(base.z)) ? base.z : undefined });
    }

    let barCollapsed = false, cancelOnly = false;
    function refreshBarChrome() {
        if (!bar) return;
        // FINISH mirrors the app's own btnFinish visibility (e.g. pline after 2 pts)
        const canFinish = !!(activeTool && btnFinish && getComputedStyle(btnFinish).display !== 'none');
        bar.querySelector('.sc-opt-fin').style.display = (!barCollapsed && canFinish) ? 'block' : 'none';
        // always say WHICH command this bar belongs to and what to do (never a bare tick/cross box)
        const nm = bar.querySelector('.sc-opt-name'), tn = String(activeTool || '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase();
        const ins = String(cmdPrompt.innerText || '').replace(/\s+/g, ' ').trim();
        nm.innerHTML = '<b></b><i></i><u>' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&SC_lang()==='ar');}catch(e){return false;}})() ? '\u2714 \u0625\u0646\u0647\u0627\u0621 \u00B7 \u2715 \u0625\u0644\u063A\u0627\u0621' : '\u2714 Finish / \u0625\u0646\u0647\u0627\u0621 \u00B7 \u2715 Cancel / \u0625\u0644\u063A\u0627\u0621') + '</u>';
        nm.firstChild.textContent = tn; { const _a = (window.SC_arCmd ? SC_arCmd(tn) : '') || (window.SC_arLabel ? SC_arLabel(tn) : ''); if (_a) { nm.firstChild.setAttribute('data-ar', _a); nm.firstChild.textContent = _a; } else nm.firstChild.removeAttribute('data-ar'); } nm.children[1].textContent = ins.replace(/^[A-Za-z0-9 \/&()+\-]{2,40}?(\[[^\]]*\])?\s*:\s*/, ''); { const ar = window.SC_arPrompt ? window.SC_arPrompt(nm.children[1].textContent) : ''; if (ar) nm.children[1].setAttribute('data-ar', ar); }
        nm.style.display = (barCollapsed || cancelOnly) ? 'block' : 'none';
        bar.querySelector('.sc-opt-lbl').title = tn;
        const isP = !barCollapsed && activeTool === 'pline' && typeof stepPoints !== 'undefined';
        bar.querySelector('.sc-opt-pu').style.display = (isP && stepPoints.length >= 1) ? 'block' : 'none';
        bar.querySelector('.sc-opt-pc').style.display = (isP && stepPoints.length >= 3) ? 'block' : 'none';
        bar.querySelector('.sc-opt-row').style.display = barCollapsed ? 'none' : 'flex';
        bar.querySelector('.sc-opt-lbl').style.display = barCollapsed ? 'none' : 'block';
        bar.querySelector('.sc-opt-coll').innerText = barCollapsed ? '▴' : '▾';
        bar.classList.toggle('collapsed', barCollapsed);
        if (cancelOnly) { ['.sc-opt-pu', '.sc-opt-pc', '.sc-opt-row', '.sc-opt-lbl', '.sc-opt-coll'].forEach(q => { bar.querySelector(q).style.display = 'none'; }); bar.querySelector('.sc-opt-fin').style.display = canFinish ? 'block' : 'none'; }
    }
    function showBar() {
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'scOptBar';
            bar.innerHTML =
                '<span class="sc-opt-lbl" data-ar="الخيارات:">OPTIONS:</span>' +
                '<span class="sc-opt-name"></span>' +
                '<div class="sc-opt-row">' +
                '<button class="sc-opt-btn" data-o="pick"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>Pick</button>' +
                '<button class="sc-opt-btn" data-o="type"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>E,N,Z</button>' +
                '<button class="sc-opt-btn" data-o="pid"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/></svg>Point ID</button>' +
                '<button class="sc-opt-btn" data-o="da"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><path d="M3 20h18L3 4z"/><path d="M8 20a5 5 0 0 0-3-4"/></svg>Dist+Az</button>' +
                '</div>' +
                '<button class="sc-opt-btn sc-opt-pu" data-ar="تراجع نقطة" style="display:none">UNDO PT</button>' +
                '<button class="sc-opt-btn sc-opt-pc" data-ar="إغلاق" style="display:none">CLOSE</button>' +
                '<button class="sc-opt-btn sc-opt-fin" data-ar="إنهاء ✔">FINISH ✔</button>' +
                '<button class="sc-opt-btn sc-opt-coll" title="Hide bar">▾</button>' +
                '<button class="sc-opt-btn sc-opt-cancel" title="Cancel command">✕</button>';
            document.body.appendChild(bar);
            { const A = { pick: 'اختيار', type: 'إدخال', pid: 'رقم نقطة', da: 'مسافة/سمت' };
              /* v3608 (Main 19:50): in Arabic mode the button already shows its Arabic word, so the small line under it
                 repeated the same Arabic. Mando's rule: the small line is the other language, and where it does not fit it
                 goes away - so in Arabic the second line is dropped and the button keeps its one Arabic line. */
              var _arOpt = false; try { _arOpt = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (localStorage.getItem('sc_lang') === 'ar'); } catch (e) { }
              bar.querySelectorAll('.sc-opt-btn').forEach(b => { if (_arOpt) { b.removeAttribute('data-ar'); } else if (A[b.dataset.o]) { b.setAttribute('data-ar', A[b.dataset.o]); } }); }
            bar.querySelector('[data-o="pick"]').onclick = () => { cmdPrompt.innerText = 'Pick points on screen (default).'; };
            bar.querySelector('[data-o="type"]').onclick = typeCoords;
            bar.querySelector('[data-o="pid"]').onclick = usePointId;
            bar.querySelector('[data-o="da"]').onclick = distAz;
            { // FINISH acts on pointerdown/touchstart (the bar can move a line between press and release when the prompt text wraps), once per press
                const fin = bar.querySelector('.sc-opt-fin'); let lastAt = 0;
                const go = ev => { if (ev && ev.preventDefault) ev.preventDefault(); if (ev && ev.stopPropagation) ev.stopPropagation(); const t = Date.now(); if (t - lastAt < 600) return; lastAt = t; try { btnFinish.click(); } catch (_) {} };
                fin.addEventListener('pointerdown', go); fin.addEventListener('touchstart', go, { passive: false });
                fin.addEventListener('pointerup', ev => { ev.stopPropagation(); }); fin.addEventListener('touchend', ev => { ev.preventDefault(); ev.stopPropagation(); }, { passive: false });
                fin.onclick = ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); go(null); };
            }
            ['pointerdown', 'touchstart'].forEach(n => bar.addEventListener(n, () => { window.SC_optBarDown = Date.now(); }, true));
            bar.querySelector('.sc-opt-pu').onclick = () => { if (activeTool === 'pline' && stepPoints.length) { stepPoints.pop(); cmdPrompt.innerText = 'POLYLINE: last vertex removed, ' + stepPoints.length + ' pts'; if (stepPoints.length < 2) btnFinish.style.display = 'none'; render(); refreshBarChrome(); } };
            bar.querySelector('.sc-opt-pc').onclick = () => { if (activeTool === 'pline' && stepPoints.length >= 3) { const f = stepPoints[0]; toolHandlers.get('pline')({ e: f.e, n: f.n, z: f.z || 0 }); render(); refreshBarChrome(); } };
            /* v3479: the options bar polled 3.3 times a second. It now runs on the frame and only when the tool or the
               prompt text changed - the two things it reads. */
            (function () {
                var _last = '';
                function _tick() {
                    try {
                        var s = (typeof activeTool !== 'undefined' ? activeTool : '') + '|' + ((cmdPrompt && cmdPrompt.innerText) ? cmdPrompt.innerText.slice(0, 40) : '');
                        if (s !== _last) { _last = s; refreshBarChrome(); if (!activeTool && /^Options hidden/.test(cmdPrompt.innerText || '')) cmdPrompt.innerText = 'PAN: drag to move the view. Tap an item to select it.'; }
                    } catch (_) {}
                }
                if (window.__scSlow) window.__scSlow.add(_tick); else { _tick(); setInterval(_tick, 250); }
            })();
            bar.querySelector('.sc-opt-coll').onclick = () => { barCollapsed = !barCollapsed; refreshBarChrome(); };
            bar.querySelector('.sc-opt-cancel').onclick = () => { cancelOnly = false; try { setPanMode(); } catch (_) { hideBar(); } cmdPrompt.innerText = 'Command cancelled. Nothing was changed.'; };
            // keep the in-bar FINISH in sync with the app's own FINISH button
            new MutationObserver(() => refreshBarChrome()).observe(btnFinish, { attributes: true, attributeFilter: ['style'] });
            // Esc anywhere exits the active command to pan mode (real apps: Esc cancels).
            window.addEventListener('keydown', ev => {
                if (ev.key === 'Escape' && activeTool) { try { setPanMode(); } catch (_) {} }
            });
        }
        cancelOnly = false;
        barCollapsed = false; // a new command always opens with the full bar; he can re-collapse
        refreshBarChrome();
        bar.style.display = 'flex'; document.body.classList.add('sc-opt-on');
    }
    function hideBar() { cancelOnly = false; if (bar) bar.style.display = 'none'; document.body.classList.remove('sc-opt-on'); }

    // Wrap the global command entry/exit points (function declarations, so the
    // same binding every module calls).
    const origActivate = window.activateTool;
    if (typeof origActivate === 'function') {
        window.activateTool = function (tool, msg) {
            origActivate(tool, msg);
            showBar();
        };
    }
    const origPan = window.setPanMode;
    if (typeof origPan === 'function') {
        window.setPanMode = function () {
            origPan();
            hideBar();
        };
    }
    window.SC_hideOptBar = hideBar;
    // Select-first state of Copy/Rotate/Mirror/Scale: only a Cancel chip.
    window.SC_cancelBar = function () { showBar(); cancelOnly = true; refreshBarChrome(); };
})();

// ===== js/commander.js =====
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
        repState = { title, run, mode, baseline: outSig(), modalSeen: false, prompt0: (typeof cmdPrompt !== 'undefined' ? cmdPrompt.innerText : ''), p0seq: (window.__scPromptSeq || 0) };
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
    /* v3909 (tester 26 Dec 17:22): the command start records the prompt text, but the Arabic UI translates that text, so the
   stored English copy never equals the Arabic text at the end and the stamp was skipped on a loaded board. Every write to the
   command bar is counted instead: if nothing wrote between the command start and its end, the command left the prompt alone. */
try {
    if (!window.__scPromptSeqHook) {
        window.__scPromptSeqHook = 1; window.__scPromptSeq = 0;
        const _el = document.getElementById('cmdPrompt');
        if (_el) {
            const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerText');
            if (d && d.set) Object.defineProperty(_el, 'innerText', { configurable: true, get() { return d.get.call(this); }, set(v) { try { window.__scPromptSeq++; } catch (_) { } d.set.call(this, v); } });
        }
    }
} catch (_) { }
function finishCycle() {
        if (!repState) return;
        if (repState.mode === 'once') {
            /* v3907: the command's own last prompt must be read BEFORE the pan-mode switch below overwrites it -
               the step counter [n/m] is what tells a command that ended on its last point from one that wrote a result. */
            const _pre = (typeof cmdPrompt !== 'undefined') ? String(cmdPrompt.innerText || '') : '';
            const _rested = (typeof SC_isResting === 'function') ? SC_isResting() : activeTool === 'pan';
            if (!_rested && typeof setPanMode === 'function') setPanMode();
            // Keep the command's own result message (e.g. 'JOIN DONE: 2 item(s) into 1 polyline(s)');
            // stamp DONE only when the command left the prompt untouched.
            /* v3907 (Main 26 Dec 17:06, tester refused v3907): the stamp only fired when the command left the prompt
               untouched, so every multi-step command (LINE [1/2] -> [2/2], CIRCLE, ANGLE, DIST) finished without it.
               A prompt that still shows a step counter or a FINISH prompt is a command that ended on its last point, so
               it gets the stamp too. A command's own result message (LINE CREATED, DIST 2D = ..., JOIN DONE) is not a
               step prompt and is never overwritten. */
            if (typeof cmdPrompt !== 'undefined') {
                /* read the text BEFORE the pan-mode switch below overwrites it: the step counter is what tells a
                   command that ended on its last point from one that wrote its own result. Arabic-Indic digits count
                   too - the Arabic prompt prints [٣/٣], which \d does not match. */
                const _step = /\[\s*[\d\u0660-\u0669]+\s*\/\s*[\d\u0660-\u0669]+\s*\]/.test(_pre) || /\bFINISH\b|إنهاء/.test(_pre);
                /* v3909: LINE and CIRCLE write their own creation line ('LINE CREATED…' / 'CIRCLE R=… CREATED') - those are
                   exactly the two commands the owner wants the completion stamp on, so their own line is replaced by it. */
                const _own = /LINE CREATED|تم إنشاء الخط|CIRCLE R=|تم إنشاء دائرة/.test(_pre);
                /* the owner's rule (tester 26 Dec 17:22): line, circle and angle always end with the completion line; the
                   distance command keeps its own result and is never stamped. Keyed on the command title, so a command that
                   re-arms or restores an old prompt cannot skip it. */
                const _stampable = /^(Line|Circle|Angle)\b/i.test(String(repState.title || ''));
                if (_stampable || _pre === repState.prompt0 || _step || _own || (window.__scPromptSeq || 0) === (repState.p0seq || 0)) {
                    /* v3909 (tester 26 Dec 17:22, measured with 16 samples every 50 ms): something writes over the stamp AFTER
                       this point - LINE came back as the old import line and CIRCLE as the pan hint - so the stamp is written
                       now and re-asserted on the next task and 120 ms later. It never overwrites a newly started command (those
                       always open with a [1/n] step prompt). */
                    /* v3936 (Main 26 Dec 23:45, item #1): this stamp is UI text. The language pack translates the
                       title inside it by its prefix rule but left 'DONE: ' English, so Arabic showed a mixed line.
                       The prefix now comes out in the UI language; English is the same string as before. */
                    const _arUi = (function () { try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (_) { return false; } })();
                    /* v3937 (Main 26 Dec 23:57): the stamp shows the command's own Arabic name. The language pack only
                       knows a few of the command titles, so Line/Circle/Arc/Rectangle/Point stayed English inside an
                       Arabic line. The name now comes from the same command table the panels and the first step hint
                       use (window.SC_arLabel, the panel row's own word); a title the pack already translates fully is kept, and the
                       English UI is untouched. */
                    let _ttl = repState.title;
                    if (_arUi) {
                        const _p = (window.SC_t ? window.SC_t(_ttl) : _ttl);
                        const _hasAr = /[\u0600-\u06FF]/;
                        /* v3938 (Main 27 Dec 00:05): the stamp always shows the same word as the command panel row - the user
                           knows the command by the button they saw, so Leader shows «سهم توضيح» and Rotated Rect shows
                           «شكل مائل ب ٣ نقاط». The pack text is only the fallback when the panel has no Arabic word. */
                        const _lbl0 = (window.SC_arLabel && window.SC_arLabel(_ttl)) || '';
                        if (_lbl0 && _hasAr.test(_lbl0)) { _ttl = _lbl0; }
                        else if (_p !== _ttl && _hasAr.test(_p) && !/[A-Za-z]/.test(_p)) { _ttl = _p; }
                        else {
                            /* the exact word the command panel row shows */
                            const _lbl = (window.SC_arLabel && window.SC_arLabel(_ttl)) || '';
                            if (_lbl && _hasAr.test(_lbl)) { _ttl = _lbl; }
                            else if (window.SC_AR_SHEET && window.SC_AR_SHEET[_ttl] && _hasAr.test(String(window.SC_AR_SHEET[_ttl]))) { _ttl = window.SC_AR_SHEET[_ttl]; }
                            else { _ttl = _p; }
                        }
                    }
                    const _done = (_arUi ? 'تم: ' : 'DONE: ') + _ttl;
                    /* (Main 27 Dec 01:05, reviewer trace: after a line, pressing «إزاحة» one second later armed the command -
                       activeTool = offset in 0.25 s - but the bar kept saying «تم: خط» for six seconds, because the delayed
                       stamp writes below overwrote the new command's own prompt.) Each stamp now carries the command it
                       belongs to: if a different command has taken over the board since it was scheduled, the stamp stands
                       down and the bar keeps the new command's words. Nothing else changes - with no other command, the
                       same five writes happen at the same moments. */
                    const _toolAt = String(typeof activeTool !== 'undefined' ? activeTool : '');
                    const _put = () => { try {
                        if (String(typeof activeTool !== 'undefined' ? activeTool : '') !== _toolAt) return;
                        const c = String(cmdPrompt.innerText || ''); if (c === _done) return; if (/\[\s*[\d\u0660-\u0669]+\s*\/\s*[\d\u0660-\u0669]+\s*\]/.test(c)) return; cmdPrompt.innerText = _done; } catch (_) { } };
                    _put(); try { setTimeout(_put, 0); setTimeout(_put, 120); setTimeout(_put, 320); setTimeout(_put, 700); setTimeout(_put, 1200); } catch (_) { }
                }
            }
            stopWatch();
        } else {
            const rs = repState;
            repState = { title: rs.title, run: rs.run, mode: 'repeat', baseline: outSig(), modalSeen: false };
            rs.run();
        }
    }

    function rowHtml(icon, title, desc, idx, isCmd) {
        /* v3921 (Main 26 Dec 20:19): every row of every panel is written in the UI language here, at build time - the
           English titles in the command tree are the keys, the Arabic comes from the same table the rest of the app
           uses. Falls back to the original text when the table has no entry, so nothing can go blank. */
        const _aT = (window.SC_arLabel && SC_arLabel(title)) || '';
        const _aD = (window.SC_arLabel && desc && SC_arLabel(desc)) || '';
        const _T = _aT ? window.SC_one(_aT, title) : title;
        const _D = _aD ? window.SC_one(_aD, desc) : desc;
        return '<div class="sc-cmd-row" data-idx="' + idx + '">' +
            '<span class="sc-cmd-ic">' + SC_ic(icon, title) + '</span>' +
            '<span class="sc-cmd-tx"><b>' + esc(_T) + '</b>' + (_D ? '<i>' + esc(_D) + '</i>' : '') + '</span>' +
            (isCmd ? '<span class="sc-rep-btn" data-rep="' + idx + '" title="Run repeatedly / تكرار">»</span>' : '<span class="sc-cmd-ar">›</span>') + '</div>';
    }

    function tree() {
        const T = [];
        const cmd = (icon, title, desc, run) => ({ kind: 'cmd', icon, title, desc, run });
        const folder = (icon, title, desc, children) => ({ kind: 'folder', icon, title, desc, children });
        const custom = (icon, title, desc, renderFn) => ({ kind: 'custom', icon, title, desc, renderFn });

        T.push(folder('✏️', 'Draw', 'Points, lines, shapes - Edit & Snap inside', [
            cmd('📍', 'نقطة (Point)', 'By tap or by typing coordinates', () => openUnifiedPointChoice()),
            cmd('📏', 'خط (Line)', 'Tap start then end', () => activateTool('line', 'LINE [1/2]: Pick START point or Snap')),
            cmd('〰️', 'خط متعدد (Polyline)', 'Tap points then FINISH', () => activateTool('pline', 'POLYLINE: Pick points then tap FINISH')),
            cmd('▭', 'مستطيل بنقطتين (Rectangle 2-Pts)', 'Two opposite corners', () => activateTool('rect', 'RECT [1/2]: Pick 1st corner')),
            cmd('◱', 'مستطيل مائل بثلاث نقاط (Rotated Rect 3-Pts)', 'Base line then width', () => activateTool('rotRect', 'ROT-RECT [1/3]: Pick Base Start')),
            cmd('◯', 'دائرة بمركز ونصف قطر (Circle Center+R)', 'Center then radius point', () => activateTool('circle', 'CIRCLE [1/2]: Pick CENTER point')),
            cmd('◯', 'دائرة بقطر (Circle 2-Pts Dia)', 'Two diameter points', () => activateTool('circle2p', 'CIRCLE-DIA [1/2]: Pick 1st Diameter Pt')),
            cmd('◠', 'قوس بثلاث نقاط (Arc 3-Pts)', 'Start, pass point, end', () => activateTool('arc3p', 'ARC [1/3]: Pick Start Point')),
            cmd('↔️', 'إزاحة موازية (Offset Parallel)', 'Tap near a line', () => activateTool('offset', 'OFFSET: Tap near a Line to offset')),
            cmd('↗️', 'سهم توضيح (Leader)', 'Arrow with text', () => activateTool('leader', 'LEADER [1/2]: Pick Arrow Tip Point')),
            folder('🅣', 'Text', 'Arabic or English text, font, height', [
                cmd('🅣', 'نص (Text)', 'Pick a point, type, choose language and font', () => activateTool('drawTextAr', 'TEXT: Pick position on screen')),
                cmd('🅣', 'نص على خط (Text Along Line)', 'Text rotated to follow a line', () => activateTool('textLine', 'TEXT-LINE [1/2]: Pick start of text baseline')),
                cmd('Aa', 'نمط النص (Text Style)', 'Default font and height', () => window.SC_textStyleDialog())
            ]),
            folder('📝', 'Edit', 'Move, copy, rotate, mirror, scale, modify, trim, extend, delete, undo', [
                cmd('🖐️', 'Pan / Move View', 'Back to navigation', () => setPanMode()),
                cmd('↔️', 'Move Item', 'Drag an item to a new place', () => activateTool('moveItem', 'MOVE [1/3]: Tap near item to move')),
                cmd('⧉', 'Copy', 'Copy selected items to a new place', () => window.SC_selOp('selCopy', window.SC_one('نسخ (COPY): اضغط نقطة الأساس','COPY: tap BASE point'), window.SC_one('نسخ','COPY'))),
                cmd('↻', 'Rotate', 'Rotate selected items about a base point', () => window.SC_selOp('selRotate', window.SC_one('تدوير (ROTATE) [١/٣]: اضغط نقطة الأساس (المركز)','ROTATE [1/3]: tap BASE (center) point'), window.SC_one('تدوير','ROTATE'))),
                cmd('⇆', 'Mirror', 'Mirror selected items about a line', () => window.SC_selOp('selMirror', window.SC_one('انعكاس (MIRROR) [١/٢]: اضغط أول نقطة لمحور الانعكاس','MIRROR [1/2]: tap 1ST mirror-line point'), window.SC_one('انعكاس','MIRROR'))),
                cmd('⤡', 'Scale', 'Scale selected items about a base point', () => window.SC_selOp('selScale', window.SC_one('تحجيم (SCALE) [١/٣]: اضغط نقطة الأساس','SCALE [1/3]: tap BASE point'), window.SC_one('تحجيم','SCALE'))),
                cmd('✎', 'Modify Point (E,N,Z)', 'Edit coordinates of a point', () => activateTool('modPoint', 'MODIFY: Tap near a Point to edit')),
                cmd('⛓', 'Join', 'Join lines and open polylines whose ends touch into one polyline', () => window.SC_joinCmd()),
                cmd('✂️', 'قص خط (Trim)', 'Cut part of a line', () => activateTool('trimLine', 'TRIM: Tap line segment part to trim')),
                cmd('⤢', 'مد خط (Extend)', 'Stretch a line end', () => activateTool('extendLine', 'EXTEND: Tap near line end to extend')),
                cmd('🔢', 'Precision (decimals)', 'Decimals shown for E/N, distances, areas: tap to cycle 0-6 (display only)', () => { cyclePrecision();
                /* v3939 (Main 27 Dec 00:10): only the 4-decimals line had a translation, so the second tap dropped the Arabic
                   and showed English. The Arabic line is built from the same words as the existing one; English unchanged. */
                const _d = String(PRECISION), _arD = '٠١٢٣٤٥٦٧٨٩'[_d] || _d;
                const m = (window.SC_one ? window.SC_one('الدقة: ' + _arD + ' منازل عشرية (للعرض فقط)', 'Precision: ' + _d + ' decimals (display only)') : ('Precision: ' + _d + ' decimals (display only)'));
                try { cmdPrompt.innerText = m; if (typeof toast === 'function') toast(m); } catch (e) {} }),
                cmd('🏷️', 'Toggle Labels', 'Show/hide point names', () => { showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); }),
                cmd('↩️', 'Undo', 'Step back', () => undo()),
                cmd('🗑️', 'Delete Item / ID Tag', 'Remove items', () => activateTool('delete', 'DELETE: Tap near item or ID tag')),
                cmd('↪️', 'Redo', 'Step forward', () => redo())
            ]),
            folder('🧲', 'Snap', 'What the crosshair jumps to', [
                { kind: 'snap', title: 'Snap Modes / أوضاع الالتقاط', run: null }
            ])
        ]));
        T.push(folder('📐', 'Measure', 'Distances, angles', [
            cmd('📏', '2D Dist & Azimuth', 'Flat distance + direction', () => activateTool('dist2d', window.SC_one('مسافة أفقية [١/٢]: اختر النقطة الأولى','2D DIST [1/2]: Pick 1st Point'))),
            cmd('📏', '3D Slope Dist & %', 'With height difference', () => activateTool('dist3d', window.SC_one('مسافة مائلة [١/٢]: اختر النقطة الأولى','3D DIST [1/2]: Pick 1st Point'))),
            cmd('⛓️', 'سلسلة مسافات (Chainage)', 'Running distance along points', () => activateTool('chainage', 'CHAINAGE: Pick points then tap FINISH')),
            cmd('∠', 'زاوية بثلاث نقاط (Angle 3-Pts DMS)', 'Point - corner - point', () => activateTool('angle3', 'ANGLE [1/3]: Pick 1st Leg Point')),
            cmd('⊥', 'Perp Dist to Line', 'Point to line distance', () => activateTool('perpDist', 'PERP DIST [1/3]: Pick Line Start'))
        ]));
        T.push((() => {
            const hd = cmd('⬚', (document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('الارتفاع / العمق: ' + (window.SC_areaH ? window.SC_areaH + ' م' : 'مُعطّل')) : ('Height / Depth: ' + (window.SC_areaH ? window.SC_areaH + ' m' : 'OFF')), 'Optional: adds Volume = Area x Height to area results', () => {
                window.SC_askNum(window.SC_one('الارتفاع / العمق (م): السالب حفر، والصفر إيقاف', 'Height / Depth (m): negative = cut, 0 = off'), String(window.SC_areaH || 0), { min: -100000, max: 100000 }).then(v => { if (v != null) { window.SC_areaH = (isFinite(+v) && +v !== 0) ? +v : null; if (window.SC_dockRefresh) window.SC_dockRefresh(); } });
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
            cmd('🎯', 'توقيع بسمت ومسافة (Stakeout Az & Dist)', 'Type azimuth and distance', () => openStakeoutAzModal()),
            cmd('🎯', 'توقيع بزاوية ومسافة (Stakeout Angle & Dist)', 'From a station point', () => activateTool('soAngDist', ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'توقيع بالزاوية والمسافة [١/٢]: حدّد نقطة المحطة' : 'SO-ANG [1/2]: Pick Station Point'))),
            cmd('🎯', 'توقيع بالفرق (Stakeout Delta dE,dN)', 'Type coordinate shifts', () => openStakeoutDeltaModal()),
            cmd('🎯', 'توقيع بإزاحة عن نقطتين (Stakeout Offset 2-Pts)', 'Offset from a reference line', () => activateTool('soOff2Pt', ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'توقيع بإزاحة عن خط [١/٢]: حدّد نقطة المرجع P1' : 'SO-OFF [1/2]: Pick Reference P1'))),
            cmd('🎯', 'توقيع بمحطة وإزاحة (Stakeout Line Sta/Off)', 'Station & offset on a line', () => activateTool('soLineSta', 'SO-LINE: Tap near Reference Line')),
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
            /* v3589 (Mando's order 21 Dec 17:18, via Main): «الميزانيات كلها تتحذف خالص» - the Leveling command is deleted, not
               hidden. The row is gone from the Field tab and the dialog is unreachable; the other rows keep their own layout. */
            cmd('🌐', 'Coord Converter', 'Lat/Lon <-> UTM, AUTO zone, Earth link', () => SC_openCoordConv())
        ]));
        T.push(folder('🛰️', 'GPS & Location', 'Zone, live GPS, record, options', [
            { kind: 'gps', title: 'GPS Options / خيارات GPS', run: null }
        ]));
        T.push(folder('📂', 'Import / Export', 'All formats in and out', [
            cmd('📂', 'Open File / فتح ملف', 'Pick a DXF, CSV, TXT, SDR, PNT, project', () => { if (window.SC_openFile) window.SC_openFile(); }),
            cmd('📥', 'Import File', 'CSV, TXT, GSI, SDR, KML, DXF, .scad', () => openDynamicModal('import')),
            cmd('📋', 'Import Text (Paste)', 'Paste points from WhatsApp', () => { openDynamicModal('import'); }),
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

        document.getElementById('scGpsZone').onchange = e => { const el = e.target, v = el.value; el.value = activeCoordSys; window.SC_zoneAsk(v, () => { activeCoordSys = v; el.value = v; cmdPrompt.innerText = 'ZONE: ' + v; }); };
        document.getElementById('scGpsToggle').onclick = () => { toggleOfflineGPS(); setTimeout(renderPanel, 800); };
        document.getElementById('scGpsTest').onclick = () => { if (window.SC_openGpsTest) window.SC_openGpsTest(); };
        document.getElementById('scGpsRec').onclick = () => {
            if (!liveGpsPos) { alert('Start GPS and wait for a fix first.'); return; }
            if (gpsOpts.minAcc && (liveGpsPos.rawAcc || liveGpsPos.acc) > gpsOpts.minAcc) { alert('Accuracy ±' + (liveGpsPos.rawAcc || liveGpsPos.acc).toFixed(1) + 'm is worse than your ±' + gpsOpts.minAcc + 'm filter.'); return; }
            if (!recordGpsPoint()) { setTimeout(renderPanel, 300); return; }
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

// ===== js/icons.js =====
// SurveyCAD Pro - COMMAND ICONS (thin AutoCAD-style line SVGs, same family as the snap icons).
// SC_ic(emoji, title) returns an SVG for mapped commands, or the original glyph when unmapped.
window.SC_ico = function (k, z) { z = z || 18; const D = {'pin': '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', 'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', 'disk': '<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/>', 'folder': '<path d="M3 6h6l2 2h10v11H3z"/>', 'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>', 'book': '<path d="M4 5h7a2 2 0 0 1 1 1v14a2 2 0 0 0-1-1H4zM20 5h-7a2 2 0 0 0-1 1v14a2 2 0 0 1 1-1h7z"/>', 'open': '<path d="M3 7h6l2 2h10v10H3z"/><path d="M3 19l3-8h17l-3 8"/>', 'zoom': '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l6 6"/>', 'close': '<path d="M6 6l12 12M18 6L6 18"/>'}; return D[k] ? '<svg width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px">' + D[k] + '</svg>' : ''; };
(function () {
    const sv = b => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + '</svg>';
    const D = p => '<g opacity=".6">' + p + '</g>';
    const C = (col, p) => '<g stroke="' + col + '">' + p + '</g>';
    const Y = p => '<g stroke="#ffd33d">' + p + '</g>';
    const M = [
        [/^New( Project)?$/, D('<path d="M6 3h8l4 4v14H6z"/>') + Y('<path d="M14 3v4h4M12 11v6M9 14h6"/>')],
        [/^Open$/, D('<path d="M3 7h6l2 2h10v10H3z"/>') + Y('<path d="M3 19l3-8h16l-3 8"/>')],
        [/^Drawings$/, D('<path d="M3 7h6l2 2h10v10H3z"/>') + Y('<path d="M7 14h10"/>')],
        [/^Area of Selected/, D('<path d="M6 17l2-8 9 2-1 8z"/>') + Y('<rect x="3" y="4" width="18" height="16" stroke-dasharray="3 2"/>')],
        [/^Area by Coord/, D('<path d="M5 18l2-9 10 2-1 9z"/>') + Y('<path d="M3 21h18M3 21V3"/>')],
        [/^Pick Points/, D('<path d="M5 17l3-10 11 3-2 9z"/>') + Y('<circle cx="5" cy="17" r="1.6"/><circle cx="8" cy="7" r="1.6"/><circle cx="19" cy="10" r="1.6"/><circle cx="17" cy="19" r="1.6"/>')],
        [/^Boundary/, D('<path d="M5 17l3-10 11 3-2 9z"/>') + Y('<path d="M9 14l5-5M11 17l6-6" />')],
        [/^Multiple Parcels/, D('<path d="M3 9l3-5 6 2-1 6z"/>') + Y('<path d="M12 18l2-6 7 2-2 6z"/>')],
        [/^Subtract Areas/, D('<rect x="3" y="3" width="18" height="18"/>') + Y('<rect x="8" y="8" width="8" height="8"/><path d="M10 12h4"/>')],
        [/^Parcel Table/, D('<rect x="3" y="4" width="18" height="16"/><path d="M3 10h18"/>') + Y('<path d="M9 10v10M15 10v10"/>')],
        [/^Height \/ Depth/, D('<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/>') + Y('<path d="M4 8l8 4 8-4M12 12v9"/>')],
        [/^End Area/, D('<path d="M3 20h18"/>') + Y('<path d="M5 20v-9h4v9M15 20V7h4v13"/><path d="M9 14h6" stroke-dasharray="2 2"/>')],
        [/^(Fit|Zoom All)/, D('<rect x="6" y="6" width="12" height="12"/>') + Y('<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>')],
        [/^Redraw/, D('<path d="M20 12a8 8 0 1 1-3-6.2"/>') + Y('<path d="M20 3v5h-5"/>')],
        [/^Points$/, D('<circle cx="12" cy="12" r="6"/>') + Y('<path d="M9 9l6 6M15 9l-6 6"/>')],
        [/^Measure$/, D('<path d="M3 17L17 3l4 4L7 21z"/>') + Y('<path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>')],
        [/^Field/, D('<path d="M3 20h18"/>') + Y('<path d="M6 20v-7M11 20V6M16 20v-10M21 20v-4" transform="translate(-1 0)"/>')],
        [/^Data$/, D('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>') + Y('<path d="M12 9v6M9.5 12.5L12 15l2.5-2.5"/>')],
        [/^Files$/, D('<path d="M3 6h7l2 2h9v11H3z"/>') + Y('<path d="M3 11h18"/>')],
        // ---- Draw ----
        [/^Line \(2-Pts/, D('<path d="M3 20L21 4"/>') + Y('<rect x="1.5" y="18.5" width="3" height="3"/><rect x="19.5" y="2.5" width="3" height="3"/>')],
        [/^Polyline/, D('<path d="M3 18l6-9 5 6 7-10"/>') + Y('<circle cx="3" cy="18" r="1.5"/><circle cx="21" cy="5" r="1.5"/>')],
        [/^Rectangle/, D('<rect x="4" y="7" width="16" height="10"/>') + Y('<path d="M4 7h2M4 7v2M20 17h-2M20 17v-2"/>')],
        [/^Rotated Rect/, D('<path d="M5 15L12 5l8 6-7 10z"/>') + Y('<circle cx="5" cy="15" r="1.5"/>')],
        [/^Circle \(Center/, D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M12 12h9"/><path d="M10.5 12h3M12 10.5v3"/>')],
        [/^Circle \(2-Pts/, D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M3 12h18"/>')],
        [/^Arc/, D('<path d="M3 18A12 12 0 0 1 21 18"/>') + Y('<circle cx="3" cy="18" r="1.5"/><circle cx="12" cy="6" r="1.5"/><circle cx="21" cy="18" r="1.5"/>')],
        [/^Offset \(Parallel/, D('<path d="M3 17L17 3"/>') + Y('<path d="M7 21L21 7"/>')],
        [/^Move Item/, D('<rect x="4" y="4" width="9" height="9"/>') + Y('<path d="M13 13l8 8M21 15v6h-6"/>')],
        [/^Leader/, D('<path d="M4 20l9-9"/>') + Y('<path d="M13 11l-4 .5M13 11l-.5 4"/><path d="M14 8h7M14 5h7"/>')],
        [/^Text/, D('<path d="M5 5h14M12 5v15"/>') + Y('<path d="M9 20h6"/>')],
        // ---- Edit ----
        [/^Copy$/, D('<rect x="4" y="8" width="11" height="11"/>') + Y('<rect x="9" y="4" width="11" height="11"/>')],
        [/^Rotate$/, D('<rect x="5" y="11" width="9" height="9"/>') + Y('<path d="M14 4a8 8 0 0 1 6 6M20 4v6h-6"/>')],
        [/^Mirror$/, D('<path d="M4 18V8l6 5z"/>') + Y('<path d="M12 4v16" stroke-dasharray="2 2"/>') + D('<path d="M20 18V8l-6 5z"/>')],
        [/^Scale$/, D('<rect x="4" y="12" width="8" height="8"/>') + Y('<rect x="4" y="4" width="16" height="16"/><path d="M13 11l7-7M15 4h5v5"/>')],
        [/^Pan/, D('<circle cx="12" cy="12" r="8.5"/>') + C('#ff9f43', '<path d="M12 5v14M5 12h14M9.5 7.5L12 5l2.5 2.5M9.5 16.5L12 19l2.5-2.5M7.5 9.5L5 12l2.5 2.5M16.5 9.5L19 12l-2.5 2.5"/>')],
        [/^GPS/, D('<path d="M4.5 4.5a10.5 10.5 0 0 0 0 15M19.5 4.5a10.5 10.5 0 0 1 0 15"/>') + C('#3fb950', '<circle cx="12" cy="12" r="3"/><path d="M12 5v4M12 15v4M5 12h4M15 12h4"/><path d="M7.6 7.6a6.2 6.2 0 0 0 0 8.8M16.4 7.6a6.2 6.2 0 0 1 0 8.8" opacity=".8"/>')],
        [/^Modify Point/, D('<circle cx="10" cy="10" r="5"/><path d="M7.5 7.5l5 5M12.5 7.5l-5 5"/>') + Y('<path d="M14 20l1-4 6-6 3 3-6 6z" transform="translate(-3 0)"/>')],
        [/^Trim/, D('<path d="M3 21L21 3"/>') + Y('<path d="M3 5l8 4M3 13l8-4"/>')],
        [/^Extend/, D('<path d="M3 20h8"/><path d="M20 4v16"/>') + Y('<path d="M11 20h7M15 17l3 3-3 3" transform="translate(0 -1)"/>')],
        [/^Delete/, D('<path d="M6 7h12l-1 14H7z"/>') + Y('<path d="M4 7h16M9 7V4h6v3"/>')],
        [/^Undo/, D('<path d="M4 12h12a5 5 0 0 1 0 10h-3"/>') + Y('<path d="M8 7l-4 5 4 5"/>')],
        [/^Redo/, D('<path d="M20 12H8a5 5 0 0 0 0 10h3"/>') + Y('<path d="M16 7l4 5-4 5"/>')],
        // ---- Measure ----
        [/^2D Dist/, D('<path d="M3 19L21 5"/>') + Y('<path d="M3 19v-4M21 5v4"/><path d="M3 19h6" opacity=".7"/>')],
        [/^3D Slope/, D('<path d="M3 19h18"/>') + Y('<path d="M3 19L19 7M19 19V7"/>')],
        [/^Chainage/, D('<path d="M3 17c5-8 13-8 18-4"/>') + Y('<path d="M8 20v-4M12 20v-5M16 20v-4"/>')],
        [/^Angle/, D('<path d="M3 20h18"/><path d="M3 20L16 5"/>') + Y('<path d="M10 20a7 7 0 0 0-2-5"/>')],
        [/^Area/, D('<path d="M4 18l3-12 12 3-2 10z"/>') + Y('<path d="M4 18h2M19 9v2M7 6h2"/>')],
        [/^Perp/, D('<path d="M3 20h18"/><path d="M9 4v16"/>') + Y('<path d="M9 15h5v5"/>')],
        [/^Station & Offset/, D('<path d="M3 17h18"/>') + Y('<path d="M10 17V6"/><circle cx="10" cy="5" r="1.5"/>')],
        [/^Leveling/, D('<path d="M3 20h18M7 20V9M17 20V13"/>') + Y('<path d="M4 9h6M14 13h6"/>')],
        // ---- COGO ----
        [/^2-Point Resection/, D('<path d="M4 20l8-14 8 14"/>') + Y('<circle cx="12" cy="6" r="1.8"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="20" r="1.5"/>')],
        [/^Divide Line/, D('<path d="M3 12h18"/>') + Y('<path d="M8 8v8M16 8v8"/>')],
        [/^Line-Line/, D('<path d="M3 5l18 14M3 19L21 5"/>') + Y('<path d="M9 9l6 6M15 9l-6 6"/>')],
        [/^Z-Interp/, D('<path d="M3 19h18"/><path d="M3 19L21 5"/>') + Y('<path d="M12 19V12"/><circle cx="12" cy="12" r="1.5"/>')],
        [/^Offset by/, D('<path d="M4 18L20 6"/>') + Y('<path d="M4 22L20 10" opacity=".9"/>')],
        [/^Stakeout/, D('<circle cx="12" cy="12" r="8"/>') + Y('<path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"/>')],
        // ---- Field modules / data ----
        [/^Traverse/, D('<path d="M4 18l4-10 9-3 3 11z"/>') + Y('<circle cx="4" cy="18" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="17" cy="5" r="1.5"/><circle cx="20" cy="16" r="1.5"/>')],
        [/^Grid Volumes/, D('<path d="M3 8h18M3 14h18M8 3v18M14 3v18"/>') + Y('<path d="M8 8h6v6H8z"/>')],
        [/^Point Table/, D('<rect x="3" y="4" width="18" height="16"/><path d="M3 10h18"/>') + Y('<path d="M9 10v10"/>')],
        [/^(Paste|Import Text)/, D('<rect x="5" y="5" width="14" height="16"/>') + Y('<path d="M9 5V3h6v2M9 12h6M9 16h6"/>')],
        [/^Rename/, D('<path d="M4 20h4L19 9l-4-4L4 16z"/>') + Y('<path d="M13 7l4 4"/>')],
        [/^(Open File|Import Board)/, D('<path d="M3 6h7l2 2h9v11H3z"/>') + Y('<path d="M3 11h18"/>')],
        [/^Import/, D('<path d="M4 15v5h16v-5"/>') + Y('<path d="M12 3v12M7 10l5 5 5-5"/>')],
        [/^Export/, D('<path d="M4 15v5h16v-5"/>') + Y('<path d="M12 15V3M7 8l5-5 5 5"/>')],
        [/^Check Dup/, D('<circle cx="9" cy="12" r="5"/><circle cx="14" cy="12" r="5"/>') + Y('<path d="M19 19l3 3"/>')],
        [/^Save/, D('<path d="M4 4h13l3 3v13H4z"/>') + Y('<path d="M8 4v6h8V4M8 20v-6h8v6"/>')],
        [/^(Layers|Data & Layers)/, D('<path d="M12 4l9 5-9 5-9-5z"/>') + Y('<path d="M3 14l9 5 9-5"/>')],
        [/^Label Fields/, D('<path d="M4 18l5-12 5 12M6 14h6"/>') + Y('<path d="M17 8h4M17 12h4M17 16h4"/>')],
        [/^(Labels|Toggle Labels)/, D('<path d="M3 12l9-8h9v8l-9 8z"/>') + Y('<circle cx="16" cy="8" r="1.5"/>')],
        [/^Board Info/, D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M12 11v6M12 7.5v.5"/>')],
        [/^Coord Converter/, D('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>') + Y('<path d="M12 3c-4 4-4 14 0 18"/>')],
        [/^Go to my location/, D('<circle cx="12" cy="12" r="7"/>') + Y('<path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>')],
        [/^(Point \(Pick|Record Point)/, D('<circle cx="12" cy="12" r="5"/>') + Y('<path d="M9 9l6 6M15 9l-6 6"/>')]
    ];
    const FLD = { '✏️': D('<path d="M3 21l4-1 12-12-3-3L4 17z"/>') + Y('<path d="M14 6l3 3"/>'),
        '📝': D('<path d="M4 20h16"/>') + Y('<path d="M5 17l1-4 9-9 3 3-9 9z"/>'),
        '🧭': D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M15 9l-2 6-4 0 2-6z"/>'),
        '🧲': C('#22d3ee', '<path d="M6 8v4a6 6 0 0 0 12 0V8M10 8v4a2 2 0 0 0 4 0V8"/>') + C('#f85149', '<path d="M6 3h4v5H6zM14 3h4v5h-4z"/>') };
    // v170: each icon gets its own color (by function, else a stable color from its name); smaller size.
    const PAL = ['#ff7b72', '#ffa657', '#ffd33d', '#56d364', '#39d0d0', '#58a6ff', '#a371f7', '#ff7ad9', '#7ee787', '#f2cc60'];
    const BYF = [[/Delete|Erase|Remove|Clear/i, '#ff5c5c'], [/Area|Parcel|Boundary|Volume|Grid/i, '#56d364'], [/Point|ID/i, '#ffa657'], [/Measure|Dist|Angle|Bearing|Azimuth/i, '#39d0d0'], [/Edit|Modify|Move|Copy|Rotate|Mirror|Scale/i, '#ffd33d'], [/Line|Draw|Circle|Arc|Pline|Poly|Rect/i, '#58a6ff'], [/Import|Open|Save|Export|Data|New|Drawings/i, '#a371f7'], [/Layer|Color|Style/i, '#ff7ad9'], [/Zoom|Fit|Redraw|Pan|View/i, '#7ee787'], [/GPS|Stake|Survey|Field|COGO|Coord/i, '#f2cc60']];
    const colorFor = t => { for (const b of BYF) if (b[0].test(t)) return b[1]; let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return PAL[h % PAL.length]; };
    const own = (svg, t) => svg.replace(/#ffd33d/g, colorFor(t)).replace('width="24" height="24"', 'width="20" height="20"').replace('opacity=".6"', 'opacity=".85"');
    window.SC_ic = function (icon, title) {
        const r = window.SC_ic0(icon, title);
        return (typeof r === 'string' && r.indexOf('<svg') === 0) ? own(r, String(title || '')) : r;
    };
    /* v3841 (owner: the icon slot showed an empty box on Android without an emoji font): every emoji that a command
       row can carry now has an internal SVG of the same 24-unit stroke style, so no row ever falls back to a pictograph.
       The words and the order of every row are untouched - only the glyph in the icon slot changes. */
    const EMO = {
        '📋': 'doc', '📄': 'doc', '📃': 'doc', '📝': 'pencil', '🧾': 'doc', '📊': 'chart', '📈': 'chart',
        '📂': 'folder', '📁': 'folder', '🗂️': 'folder', '🗂': 'folder', '🗺️': 'map', '🗺': 'map',
        '💾': 'save', '📥': 'down', '📤': 'up', '🔍': 'search', '🔎': 'search',
        '📍': 'pin', '🎯': 'target', '⚙️': 'gear', '⚙': 'gear', '🛠️': 'gear',
        '✏️': 'pencil', '✎': 'pencil', '🗑️': 'trash', '🗑': 'trash', '🧹': 'broom',
        '❓': 'help', '❔': 'help', 'ℹ️': 'info', '🌐': 'globe', '🌍': 'globe', '🌎': 'globe',
        '🧮': 'calc', '➗': 'calc', '✖️': 'close', '📱': 'phone', '📟': 'device', '🖨️': 'printer',
        '🖼': 'image', '🖼️': 'image', '📏': 'ruler', '📐': 'ruler', '🔢': 'list', '🏷️': 'tag',
        '🆕': 'plus', '➕': 'plus', '🧲': 'magnet', '🧭': 'compass', '⛓️': 'link', '⛓': 'link',
        '✂️': 'scissors', '✂': 'scissors', '🔀': 'swap', '↔️': 'swap', '↔': 'swap', '↗️': 'arrowNE',
        '↩️': 'undo', '↪️': 'redo', '〰️': 'wave', '⛰️': 'mountain', '🏔️': 'mountain',
        '🎚️': 'slider', '⏱️': 'clock', '🩺': 'health', '🔤': 'text', '🅣': 'text', '🛰️': 'satellite',
        '🖐️': 'hand', '⭐': 'star', '▦': 'grid',
        '⬚': 'rect', '⬠': 'poly', '◯': 'circle', '⊥': 'perp', '▭': 'rect', '◱': 'rect', '◠': 'arc',
        '∠': 'angle', '●': 'dot', '⧉': 'copy', '↻': 'rotate', '⇆': 'swap', '⤡': 'scale', '⤢': 'scale',
        '✕': 'close', '✖': 'close', '✓': 'check'
    };
    const EMO_SVG = {
        doc: D('<path d="M6 3h8l4 4v14H6z"/>') + Y('<path d="M14 3v4h4M9 12h6M9 16h6"/>'),
        chart: D('<path d="M4 20V4M4 20h16"/>') + Y('<path d="M8 16v-5M12 16V8M16 16v-8"/>'),
        folder: D('<path d="M3 6h7l2 2h9v11H3z"/>'),
        map: D('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/>') + Y('<path d="M9 4v14M15 6v14"/>'),
        save: D('<path d="M4 4h13l3 3v13H4z"/>') + Y('<path d="M8 4v6h8V4M8 20v-6h8v6"/>'),
        down: D('<path d="M12 3v12"/>') + Y('<path d="M7 10l5 5 5-5M4 20h16"/>'),
        up: D('<path d="M12 21V9"/>') + Y('<path d="M7 14l5-5 5 5M4 4h16"/>'),
        search: D('<circle cx="10.5" cy="10.5" r="6"/>') + Y('<path d="M15 15l6 6"/>'),
        pin: D('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/>') + Y('<circle cx="12" cy="10" r="2"/>'),
        target: D('<circle cx="12" cy="12" r="8"/>') + Y('<circle cx="12" cy="12" r="3"/>'),
        gear: D('<circle cx="12" cy="12" r="3"/>') + Y('<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'),
        pencil: D('<path d="M3 21l4-1 12-12-3-3L4 17z"/>') + Y('<path d="M14 6l3 3"/>'),
        trash: D('<path d="M4 7h16M9 7V4h6v3"/>') + Y('<path d="M6 7l1 14h10l1-14"/>'),
        broom: D('<path d="M14 3l7 7"/>') + Y('<path d="M3 21l6-6 3 3-6 6z"/>'),
        help: D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17v.5"/>'),
        info: D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M12 11v6M12 7.5v.5"/>'),
        globe: D('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>') + Y('<path d="M12 3c-4 4-4 14 0 18"/>'),
        calc: D('<rect x="4" y="3" width="16" height="18" rx="2"/>') + Y('<path d="M8 8h8M8 12h2M12 12h2M16 12h.5M8 16h2M12 16h2M16 16h.5"/>'),
        close: D('<path d="M6 6l12 12M18 6L6 18"/>'),
        phone: D('<rect x="7" y="2" width="10" height="20" rx="2"/>') + Y('<path d="M10 18h4"/>'),
        device: D('<rect x="3" y="6" width="18" height="12" rx="2"/>') + Y('<path d="M7 10h6M7 14h4"/>'),
        printer: D('<path d="M6 8V3h12v5"/>') + Y('<rect x="3" y="8" width="18" height="8"/><path d="M7 16h10v5H7z"/>'),
        image: D('<rect x="3" y="4" width="18" height="16" rx="2"/>') + Y('<circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'),
        ruler: D('<path d="M3 17L17 3l4 4L7 21z"/>') + Y('<path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>'),
        list: D('<path d="M4 6h16M4 12h16M4 18h16"/>') + Y('<path d="M7 6v.5M7 12v.5M7 18v.5"/>'),
        tag: D('<path d="M3 12V4h8l10 10-8 8z"/>') + Y('<circle cx="7.5" cy="7.5" r="1.5"/>'),
        plus: D('<path d="M12 5v14M5 12h14"/>'),
        magnet: D('<path d="M6 8v4a6 6 0 0 0 12 0V8"/>') + Y('<path d="M6 3h4v5H6zM14 3h4v5h-4z"/>'),
        compass: D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M15 9l-2 6-4 0 2-6z"/>'),
        link: D('<path d="M9 15l6-6"/>') + Y('<path d="M7 12l-2 2a3 3 0 0 0 4 4l2-2M17 12l2-2a3 3 0 0 0-4-4l-2 2"/>'),
        scissors: D('<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>') + Y('<path d="M8 16L19 4M16 16L5 4"/>'),
        swap: D('<path d="M4 8h14M14 4l4 4-4 4"/>') + Y('<path d="M20 16H6M10 12l-4 4 4 4"/>'),
        arrowNE: D('<path d="M6 18L18 6"/>') + Y('<path d="M12 6h6v6"/>'),
        undo: D('<path d="M9 7L4 12l5 5"/>') + Y('<path d="M4 12h9a6 6 0 0 1 0 12"/>'),
        redo: D('<path d="M15 7l5 5-5 5"/>') + Y('<path d="M20 12h-9a6 6 0 0 0 0 12"/>'),
        wave: D('<path d="M3 12c3-6 6 6 9 0s6-6 9 0"/>'),
        mountain: D('<path d="M3 19l6-10 4 6 3-4 5 8z"/>') + Y('<path d="M9 9l2 3"/>'),
        slider: D('<path d="M4 7h16M4 17h16"/>') + Y('<circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>'),
        clock: D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M12 7v5l4 2"/>'),
        health: D('<path d="M4 12h4l2-4 3 8 2-4h5"/>'),
        text: D('<path d="M5 6h14M12 6v13"/>') + Y('<path d="M9 19h6"/>'),
        satellite: D('<path d="M4 14a10 10 0 0 0 6 6M4 8a16 16 0 0 0 12 12"/>') + Y('<circle cx="17" cy="7" r="3"/>'),
        hand: D('<path d="M8 12V6a2 2 0 0 1 4 0v5"/>') + Y('<path d="M12 11V5a2 2 0 0 1 4 0v6M16 12v-2a2 2 0 0 1 4 0v6a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-3"/>'),
        star: D('<path d="M12 3l3 6 6 1-4.5 4.5L18 21l-6-3-6 3 1.5-6.5L3 10l6-1z"/>'),
        grid: D('<rect x="3" y="3" width="18" height="18"/>') + Y('<path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>'),
        rect: D('<rect x="4" y="6" width="16" height="12"/>'),
        poly: D('<path d="M12 3l8 6-3 10H7L4 9z"/>') + Y('<circle cx="12" cy="3" r="1.4"/>'),
        circle: D('<circle cx="12" cy="12" r="8"/>'),
        perp: D('<path d="M4 20h16M12 20V6"/>') + Y('<path d="M9 9h6"/>'),
        arc: D('<path d="M3 19a9 9 0 0 1 18 0"/>') + Y('<circle cx="3" cy="19" r="1.4"/><circle cx="21" cy="19" r="1.4"/>'),
        angle: D('<path d="M4 20h16M4 20L16 6"/>') + Y('<path d="M9 20a6 6 0 0 0-1-3"/>'),
        dot: D('<circle cx="12" cy="12" r="4"/>'),
        copy: D('<rect x="8" y="8" width="12" height="12"/>') + Y('<path d="M16 8V4H4v12h4"/>'),
        rotate: D('<path d="M20 12a8 8 0 1 1-3-6.2"/>') + Y('<path d="M20 3v5h-5"/>'),
        scale: D('<rect x="4" y="4" width="16" height="16"/>') + Y('<path d="M4 4l16 16M20 4L4 20"/>'),
        check: D('<path d="M4 13l5 5L20 6"/>')
    };
    window.SC_EMO = EMO;
    window.SC_emoSvg = function (icon) { var k = EMO[icon]; return k ? (EMO_SVG[k] || '') : ''; };
    window.SC_ic0 = function (icon, title) {
        try {
            const t = String(title || '');
            for (let i = 0; i < M.length; i++) if (M[i][0].test(t)) return sv(M[i][1]);
            if (FLD[icon] && /^(Draw|Edit|COGO|Measure|Snap)/.test(t) === false) { /* folders matched below */ }
            if (FLD[icon]) return sv(FLD[icon]);
            if (icon === '📐' && /^Measure/.test(t)) return sv(D('<path d="M3 17L17 3l4 4L7 21z"/>') + Y('<path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>'));
        } catch (e) {}
        try { var _e = window.SC_emoSvg && window.SC_emoSvg(icon); if (_e) return sv(_e); } catch (e) { }
        return icon;
    };
})();

// ===== js/dock.js =====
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
        { id: 'Measure', ic: '📏', en: 'Meas.', ar: '' },
        { id: 'Points', ic: '📍', en: 'Points', ar: '' },
        { id: 'Snap', ic: '🧲', en: 'Snap', ar: '' },
        { id: 'COGO', ic: '🧭', en: 'COGO', ar: '' },
        { id: 'GPS & Location', ic: '🛰️', en: 'GPS', ar: '' }, /* v3472: the dock label is "GPS Options"; the tab name was the short "GPS", so every GPS tap rewrote the label to "GPS" for ~650 ms and the label fitter sized that shorter text at 6.5 px - the 6 flips in 60 s the owner sees. The tab name now equals the label, so the write is the correct text. */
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
        /* v3914 (Main 26 Dec 18:15, defect found by the reviewer): the Snap tab drew each row from TWO sources - these short
           Arabic words here, and the full translation in the b4/bilabel table that rewrites the row a moment later - so the
           same row read "عمودي" or "متعامد (F8)" depending on how fast the page was. The words here are now exactly the ones
           the published v3911 ends up showing, so both sources say the same thing and the timing cannot change the text. */
        const defs = [['enabled', 'Auto-Snap / الالتقاط التلقائي'], ['node', 'Node / عقدة'], ['end', 'Endpoint / نقطة النهاية'], ['mid', 'Midpoint / نقطة المنتصف'], ['cen', 'Center / المركز'], ['int', 'Intersection / نقطة التقاطع'], ['quad', 'Quadrant / ربع'], ['per', 'Perpendicular / عمودي على'], ['tan', 'Tangent / مماس'], ['near', 'Nearest / الأقرب']];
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
        const orthoNode = { kind: 'tog', icon: sv('<path d="M5 4v16h15"/><path d="M5 14h6v6" stroke="#ffd33d"/>'), title: 'Ortho (F8) / متعامد (F8)', get: () => !!window.SC_ortho, run: () => { if (window.SC_orthoToggle) window.SC_orthoToggle(); } };
        const lwtNode = { kind: 'tog', icon: sv('<path d="M4 7h16" stroke-width="1"/><path d="M4 12h16" stroke-width="2.5"/><path d="M4 18h16" stroke-width="4.5"/>'), title: 'LWT line weights / سماكة الخطوط', get: () => !!window.SC_lwt, run: () => { window.SC_lwt = !window.SC_lwt; try { localStorage.sc_lwt = window.SC_lwt ? '1' : '0'; } catch (_) { } try { const p = document.getElementById('cmdPrompt'); if (p) p.innerText = 'LWT: ' + (window.SC_lwt ? 'ON' : 'OFF'); } catch (_) { } try { (window.SC_renderNow || render)(); } catch (_) { } } };
        return [orthoNode, lwtNode].concat(defs.map(d => ({ kind: 'tog', icon: SNAP_SVG[d[0]] || '🧲', title: d[1], get: () => d[0] === 'near' ? snapConfig.near === true : snapConfig[d[0]] !== false, run: () => {
            if (d[0] === 'enabled') snapConfig.enabled = snapConfig.enabled === false; else { snapConfig.enabled = true; snapConfig[d[0]] = d[0] === 'near' ? snapConfig.near !== true : snapConfig[d[0]] === false; }
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
            const st = document.getElementById('snapStatus'); if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        } })));
    }
    window.SC_zonePick = function () {
        const dl = document.createElement('div'); dl.className = 'sc-hm-dlg'; dl.style.zIndex = 100001;
        dl.innerHTML = '<div class="sc-hm-box"><div style="font-weight:bold;margin-bottom:8px">النطاق</div><select id="zpSel" style="width:100%;min-width:0;min-height:40px;box-sizing:border-box;padding:8px;font-size:8px;background:#0d1117;color:#58a6ff;border:1px solid #30363d">' + window.SC_zoneOptsHtml(activeCoordSys) + '</select><div style="margin-top:10px;display:flex;gap:8px"><button class="sc-hm-btn" id="zpOk" style="flex:1">OK</button><button class="sc-hm-btn" id="zpNo" style="flex:1">Cancel</button></div></div>';
        document.body.appendChild(dl);
        dl.querySelector('#zpNo').onclick = () => dl.remove();
        dl.querySelector('#zpOk').onclick = () => { const _v = dl.querySelector('#zpSel').value; dl.remove(); window.SC_zoneAsk(_v, () => { activeCoordSys = _v; if(window.SC_gpsReproject)SC_gpsReproject(); say('ZONE: ' + activeCoordSys); try { window.render(); } catch (e) {} }); };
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
                if (typeof liveGpsPos === 'undefined' || !liveGpsPos) { say(window.SC_one('شغّل GPS وانتظر الإشارة', 'GPS: start GPS and wait for a fix first')); return; }
                const N = readings();
                const bad = p => o().minAcc && (p.rawAcc || p.acc) > o().minAcc; // v284 (Main): the sensor's accuracy, not the averaged one
                if (N <= 1) {
                    if (bad(liveGpsPos)) { say('GPS: accuracy ±' + (liveGpsPos.rawAcc || liveGpsPos.acc).toFixed(1) + 'm is worse than filter ±' + o().minAcc + 'm'); return; }
                    if (!recordGpsPoint()) return; const _m = 'SAVED ' + entities[entities.length-1].id + '  E ' + liveGpsPos.e.toFixed(2) + '  N ' + liveGpsPos.n.toFixed(2) + '  Z ' + (liveGpsPos.z||0).toFixed(3); say(_m); setTimeout(() => { cmdPrompt.innerText = _m; }, 80); return;
                }
                if (window.SC_gpsAvgBusy) return; window.SC_gpsAvgBusy = true;
                const got = []; const sampleZone=activeCoordSys;let last = null, t0 = Date.now();
                const tm = setInterval(() => {
                    if(activeCoordSys!==sampleZone){clearInterval(tm);window.SC_gpsAvgBusy=false;say(window.SC_one('توقف المتوسط: تغير النطاق. لم تسجل نقطة.', 'GPS averaging stopped: zone changed. Nothing recorded.'));return;}
                    const p = liveGpsPos;
                    // v3489 (Main): if the signal drops mid-average the samples stop arriving; stop and record nothing
                    // instead of averaging the last old readings into a fresh-looking point.
                    if (p && !(p.t && Date.now() - p.t <= 10000)) { clearInterval(tm); window.SC_gpsAvgBusy = false; say('GPS: \u0644\u0627 \u062a\u0648\u062c\u062f \u0625\u0634\u0627\u0631\u0629 \u062d\u062f\u064a\u062b\u0629 - NO RECENT FIX, nothing recorded'); return; }
                    if (p && p !== last && !bad(p)) { got.push({ e: p.e, n: p.n, z: p.z || 0, acc: p.acc }); }
                    last = p;
                    say('GPS: reading ' + got.length + ' / ' + N + (p ? ' (±' + p.acc.toFixed(1) + 'm)' : ''));
                    if (got.length >= N || Date.now() - t0 > 20000 + N * 3000) {
                        clearInterval(tm); window.SC_gpsAvgBusy = false;
                        if (!got.length) { say('الموقع: لا توجد قراءات صالحة'); return; }
                        const m = k => got.reduce((a, g) => a + g[k], 0) / got.length;
                        saveHistory();
                        const id = 'GPS' + (entities.filter(x => x.type === 'point').length + 1);
                        const _ap = { type: 'point', id: id, e: m('e'), n: m('n'), z: m('z'), code: 'GPS x' + got.length, gpsAcc: m('acc'), gpsSys: activeCoordSys, layer: 'POINTS', ts: Date.now() };
                        if (m('acc') > 10) _ap.gpsWeak = true;
                        entities.push(_ap);
                        window.render(); say('RECORDED ' + id + ' from ' + got.length + ' readings');
                    }
                }, 1000);
            } },
            { kind: 'cmd', icon: '🔢', title: 'Readings: ' + readings(), keep: true, run: () => { window.SC_askNum('Readings before recording (1-100) / عدد القراءات', String(readings()), { min: 1, max: 100 }).then(v => { if (v != null) { try { localStorage.setItem('SC_gpsReadings', String(Math.max(1, Math.min(100, Math.round(+v) || 1)))); } catch (e) {} render2(); } }); } },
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
    function say(t) {
        try {
            cmdPrompt.innerText = t;
            /* v3574 (owner order 21 Dec, item 14): an Arabic message starts at the RIGHT edge of the command line,
               an English one at the left. Direction and alignment only - the bar, its height and its place are untouched. */
            var _ar = /[؀-ۿ]/.test(String(t == null ? '' : t));
            cmdPrompt.setAttribute('dir', _ar ? 'rtl' : 'ltr');
            cmdPrompt.style.textAlign = _ar ? 'right' : 'left';
        } catch (e) {}
    }
    function short(t) { return t.replace(/\s+/g, ' ').trim(); }
    function build() {
        if (dock) return;
        dock = document.createElement('div'); dock.id = 'scDock';
        /* v4166 (owner's order): a locked Layers feature means the Layers tab is not in the dock at all - in Arabic and in
           English alike. It is decided by the tab's own id, never by its label text. */
        /* v4169 (tester): the lock lives in config/flags.json, which reaches the page as SC_FLAGS.features / SC_feature().
           The dock reads that function first; SC_features stays only as a fallback for a page that has neither. */
        const _noLay = (typeof window.SC_feature === 'function') ? !window.SC_feature('layers') : !!(window.SC_features && window.SC_features.layers === false);
        dock.innerHTML = TABS.map((t, i) => (t.id === 'Files' || (t.id === 'Layers' && _noLay)) ? '' : '<button class="sc-dk" data-tab="' + t.id + '" data-i="' + i + '"><span class="sc-dk-ic">' + SC_ic(t.ic, t.en) + '</span><span class="sc-dk-lb">' + t.en + '</span><span class="sc-dk-ar">' + t.ar + '</span></button>').join('');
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
    /* v3576 (owner: one language per label; Main 12:36): in the Arabic interface every dock tile showed its ENGLISH word
       (Home / Data / Area / COGO / Points / Layers / Snap / GPS Options / Field) because the label was always written from
       the English tab name and the Arabic line only ever went into data-ar. The word now follows the interface language.
       The Arabic words are the short MSA form: the tile is 41 px and the font may not be shrunk or the box enlarged, so a
       word that would not fit is replaced by a shorter MSA word of the same meaning (الموقع for GPS Options, الحقل for
       Field, كوجو for COGO). Nothing about a tile's size, order or position changes. */
    const AR_DK = { 'Home': 'الرئيسية', 'Draw': 'رسم', 'Edit': 'تعديل', 'Measure': 'قياس', 'Meas.': 'قياس', 'Points': 'نقاط', 'Snap': 'التقاط',
        'COGO': 'حساب', 'GPS': 'الموقع', 'GPS Options': 'الموقع', 'GPS Opt.': 'الموقع', 'Field': 'ميداني', 'Data': 'بيانات', 'Layers': 'طبقات', 'Area': 'مساحة' };
    function fixLabels() {
        if (!dock) return;
        let isAr = false;
        try { isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || localStorage.getItem('sc_lang') === 'ar'; } catch (e) {}
        dock.querySelectorAll('.sc-dk').forEach(b => {
            const i = b.dataset.i, t = (i != null && TABS[+i]) ? TABS[+i] : { en: 'Home' };
            const lb = b.querySelector('.sc-dk-lb'); if (!lb || !t) return;
            lb.setAttribute('data-no-i18n', '1');
            const a = AR_DK[t.en] || (window.SC_arLabel && window.SC_arLabel(t.en)) || '';
            const want = (isAr && a) ? a : t.en;
            if ((lb.textContent || '').trim() !== want) lb.textContent = want;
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
    /* v3912 (Main 26 Dec 17:50, confirmed defect): a cascading sub-list (#scCas1 and deeper) had no way out - Escape did
       nothing, a tap outside did nothing, and the list carried no Close row; the only exit was running one of its rows.
       Every cascade level now ends with the same Close row the parent list (#scStrip) already carries, Escape closes the
       whole dock list, and a tap outside the list and its sub-lists closes it. A tap on the dock rail, the top bar or the
       + menu is left alone because those buttons toggle the list themselves. No row's size, place, order or text changes. */
    function closeOnEsc(e) { if (e.key !== 'Escape' && e.key !== 'Esc') return; if (cur < 0) return; try { close(); } catch (_) { } }
    function closeOnOutside(e) {
        if (cur < 0) return;
        const t = e.target; if (!t) return;
        try {
            if (strip && strip.contains(t)) return;
            if (t.closest && t.closest('.sc-cas')) return;
            if (t.closest && t.closest('#scDock, #scTopbar, #hmPlusMenu')) return;
        } catch (_) { }
        try { close(); } catch (_) { }
    }
    document.addEventListener('keydown', closeOnEsc, false);
    document.addEventListener('pointerdown', closeOnOutside, true);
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
        if (n.kind === 'folder') return '<button class="sc-st sc-st-fold' + (stack.indexOf(i) >= 0 ? '' : '') + '" data-i="' + i + '"><span class="sc-st-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-st-lb"' + _AR + '>' + esc(window.SC_one(_A.ar || short(_A.en), short(_A.en))) + '</span><span class="sc-st-arr">\u203A</span></button>';
        if (n.kind === 'cmd') return '<button class="sc-st" data-i="' + i + '"><span class="sc-st-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-st-lb"' + _AR + '>' + esc(window.SC_one(_A.ar || short(_A.en), short(_A.en))) + '</span></button>';
        if (n.kind === 'tog') return '<button class="sc-st sc-st-tog' + (n.get() ? ' on' : '') + '" data-i="' + i + '"><span class="sc-st-ic">' + SC_ic(n.icon, n.title) + '</span><span class="sc-st-lb"' + _AR + '>' + esc(window.SC_one(_A.ar || _A.en, _A.en)) + '</span><span class="sc-st-state ' + (n.get() ? 'y' : 'n') + '" role="img" aria-label="' + (n.get() ? 'ON' : 'OFF') + '">' + (n.get() ? '\u2714' : '\u2716') + '</span></button>';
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
        /* v3837 (owner item 5, Main 00:15): in the dock layout the two system buttons the owner asked for inside every
           command - View all (#scrView) and Notes (#scbHelp) - are hidden by the dock CSS (theme.css:483/486), so from the
           board there was no way to reach either one. Each command's own list now carries them as its last two rows, in the
           same row markup, size and order as the rest; the Close row stays last. Nothing else about any command changes. */
        var _arNow = false; try { _arNow = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
        h += '<button class="sc-st sc-st-vw"><span class="sc-st-ic">' + (window.SC_ico ? SC_ico('zoom', 18) : '') + '</span><span class="sc-st-lb" data-ar="عرض الكل" data-no-i18n="1">' + (_arNow ? 'عرض الكل' : 'View all') + '</span></button>';
        h += '<button class="sc-st sc-st-nt"><span class="sc-st-ic">' + (window.SC_ico ? SC_ico('book', 18) : '') + '</span><span class="sc-st-lb" data-ar="ملاحظات" data-no-i18n="1">' + (_arNow ? 'ملاحظات' : 'Notes') + '</span></button>';
        h += '<button class="sc-st sc-st-x"><span class="sc-st-ic">' + (window.SC_ico ? SC_ico('close', 18) : '') + '</span><span class="sc-st-lb"' + (_arNow ? ' data-ar="إغلاق" data-no-i18n="1">إغلاق' : '>Close') + '</span></button>';
        strip.innerHTML = h; strip.style.display = 'flex'; strip.scrollLeft = 0;
        if (TABS[cur] && TABS[cur].id === 'GPS & Location') { // ordered note (Mando Nov 30 19:07), small, above the GPS commands
            const nt = document.createElement('div'); const arLang = (window.SC_lang ? SC_lang() : 'en') === 'ar'; if (arLang) { nt.setAttribute('data-no-i18n', '1'); nt.dir = 'rtl'; }
            nt.style.cssText = 'flex:none;font:10px system-ui,sans-serif;color:#8b949e;text-align:center;padding:2px 6px 4px;line-height:1.35;white-space:normal';
            nt.textContent = arLang ? 'نوصي بغلق الموقع في حالة عدم الاستخدام وذلك لعدم الضغط على طاقة الجهاز وبطء العمل' : 'We recommend turning GPS off when not in use, to save battery and avoid slowing the app.';
            strip.insertBefore(nt, strip.firstChild);
        }
        strip.classList.toggle('sc-st-tall', !!strip.querySelector('.sc-st-host'));
        strip.classList.toggle('sc-vs', !!TABS[cur] && !strip.querySelector('.sc-st-host')); // every toolbar popup is a vertical list of compact rows
        strip.querySelector('.sc-st-x').onclick = close;
        /* v3837: the two rows above call the same functions the hidden buttons called - the fit-to-drawing zoom and the
           notes panel. They close the list first, exactly like a command row does. */
        try {
            var _vw = strip.querySelector('.sc-st-vw');
            if (_vw) _vw.onclick = function () { close(); try { if (window.zoomExtents) zoomExtents(); } catch (e) { } };
            var _nt2 = strip.querySelector('.sc-st-nt');
            if (_nt2) _nt2.onclick = function () { close(); try { if (window.SC_openNotes) SC_openNotes(); else openDynamicModal('help'); } catch (e) { } };
        } catch (e) { }
        wire(strip, levels[0], 0);
        // each menu opens directly under its own top tab (aligned to it); rail tabs open beside their own button
        try {
            const bt = dock.querySelector('.sc-dk[data-i="' + cur + '"]'), W = document.documentElement.clientWidth || innerWidth, H = innerHeight, S = (k, v) => strip.style.setProperty(k, v, 'important');
            if (bt) {
                const br = bt.getBoundingClientRect(); S('right', 'auto'); S('bottom', 'auto');
                const sw = strip.getBoundingClientRect().width, sh = strip.getBoundingClientRect().height;
                if (br.top < 130 && br.width > 0) { S('top', Math.round(br.bottom + 3) + 'px'); S('left', Math.round(Math.max(3, Math.min(br.left, W - sw - 3))) + 'px'); }
                else { S('left', Math.round(Math.max(3, br.left - sw - 4)) + 'px'); S('top', Math.round(Math.max(60, Math.min(br.top, H - 60 - sh))) + 'px'); }
                /* v3443: the open strip's right column ran under the floating button column (measured 864 px2 at rest and
                   936 px2 when the strip was scrolled). The strip now stops 44 px before the floating column, whichever state
                   it is in; nothing about its contents changes, it only moves left. */
                try {
                    var _fb = [].slice.call(document.querySelectorAll('.fab-container .fab-btn')).filter(function (e) {
                        return e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
                    });
                    if (_fb.length) {
                        var _fl = Math.min.apply(null, _fb.map(function (e) { return e.getBoundingClientRect().left; }));
                        var _sr = strip.getBoundingClientRect();
                        if (_sr.right > _fl - 44) { S('left', Math.round(Math.max(3, _fl - 44 - _sr.width)) + 'px'); }
                    }
                } catch (_) {}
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
            el.innerHTML = (levels[k].map((n, i) => rowHtml(n, i)).join('') || '<div class="sc-st-lb" style="padding:8px">Empty</div>')
                + '<button class="sc-st sc-st-x sc-cas-x"><span class="sc-st-ic">' + (window.SC_ico ? SC_ico('close', 18) : '') + '</span><span class="sc-st-lb"' + (_arNow ? ' data-ar="\u0625\u063a\u0644\u0627\u0642" data-no-i18n="1">\u0625\u063a\u0644\u0627\u0642' : '>Close') + '</span></button>';
            document.body.appendChild(el); wire(el, levels[k], k);
            { const xb = el.querySelector('.sc-cas-x'); if (xb) xb.onclick = close; }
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
            const t0 = (src.innerText || '').trim();
            /* v3748: an Arabic-only line has no second half to pick; SC_langHalf split "أمر: نمط النص (الخط / الارتفاع)" on the
               slash and left "الارتفاع)". Only split when the line actually carries Latin. */
            const _isArNow = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
            const t = ((_isArNow && !/[A-Za-z]/.test(t0)) ? t0 : (window.SC_langHalf ? window.SC_langHalf(t0) : t0));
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
    window.addEventListener('load', () => { (window.__scBootPass || function (f) { f(); })(sync); setTimeout(sync, 1800); setTimeout(fixLabels, 600); setTimeout(fixLabels, 2200); setTimeout(fixLabels, 3600); });
    document.addEventListener('click', () => setTimeout(fixLabels, 300), true);
    try { new MutationObserver(() => setTimeout(fixLabels, 120)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang'] }); } catch (_) { }
})();


/* v3476 (path B): one boot pass instead of several. paint (outline), apply (ad layout) and sync (dock) each ran
   synchronously while the bundles were still parsing, so the page paid separate forced layouts before it settled. They
   now queue into a single animation frame and run once, in the order they used to run. */
(function () {
    if (window.__scBootPass) return;
    var q = [];
    window.__scBootQ = q;
    window.__scBootPass = function (fn) {
        try {
            q.push(fn);
            if (window.__scBootSched) return;
            window.__scBootSched = 1;
            var run = function () {
                window.__scBootSched = 0;
                var a = q; q = []; window.__scBootQ = q;
                for (var i = 0; i < a.length; i++) { try { a[i](); } catch (e) {} }
            };
            if (window.requestAnimationFrame) requestAnimationFrame(run); else setTimeout(run, 0);
        } catch (e) { try { fn(); } catch (_) {} }
    };
})();
// v274: ONE label size per bar on narrow phones. The size is the largest (10px down to 6px) at which every English
// and Arabic label of that bar fits inside its button without breaking a word. Applied as a CSS variable.
(function () {
    /* v3470 (speed, measurement only): this measured every word of every label by creating a span, appending it to the body,
       reading getBoundingClientRect and removing it - once per 0.25 px step from 10 down to 6. Measured on load: 916 calls,
       74.5 ms, the single largest getBoundingClientRect source in the whole page. The same text width now comes from a canvas
       with the label's own font; a canvas measure never touches layout. The chosen size is verified unchanged at 320/360/412
       in Arabic and English before this ships. */
    var __wc = null, __wctx = null, __wcache = {};
    function width(txt, ref, fs) {
        try {
            var cs = getComputedStyle(ref);
            var key = fs + '|' + cs.fontWeight + '|' + cs.fontFamily + '|' + txt;
            var hit = __wcache[key]; if (hit !== undefined) return hit;
            if (!__wctx) { __wc = document.createElement('canvas'); __wctx = __wc.getContext('2d'); }
            __wctx.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
            var w = __wctx.measureText(txt).width;
            __wcache[key] = w; return w;
        } catch (e) {
            const pr = document.createElement('span'), cs2 = getComputedStyle(ref);
            pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0;font-weight:' + cs2.fontWeight + ';font-family:' + cs2.fontFamily + ';font-size:' + fs + 'px';
            pr.textContent = txt; document.body.appendChild(pr); const w2 = pr.getBoundingClientRect().width; pr.remove(); return w2;
        }
    }
    function fitGroup(items, varName) {
        // items: [{lb, btn}]; the longest unbreakable word of each label (English and Arabic) must fit the button width
        let fs = 10;
        const arOn = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        /* v3474: the button width and the word list of a label do not change while the size steps from 10 down to 6,
           so each is read once per item instead of once per 0.25 px step (17 steps x items = 477 getBoundingClientRect
           calls / 24.6 ms at 320). Same words, same widths, same chosen size. */
        const prep = items.map(it => ({
            lb: it.lb,
            bw: it.btn.getBoundingClientRect().width - 2,
            words: (it.lb.textContent || '').trim().split(/\s+/).concat(arOn ? (it.lb.getAttribute('data-ar') || '').trim().split(/\s+/) : [])
        }));
        for (; fs >= 9; fs -= 0.25) {   /* v3574 (owner order 21 Dec, item 2): the ladder stops at 9 px - no label is ever smaller */
            let ok = true;
            for (const it of prep) {
                const bw = it.bw; if (bw <= 0) continue;
                for (const w of it.words) if (w && width(w, it.lb, fs) > bw) { ok = false; break; }
                if (!ok) break;
            }
            if (ok) break;
        }
        document.documentElement.style.setProperty(varName, fs + 'px');
        if (window.innerWidth <= 420) items.forEach(it => { if (!it.btn.dataset.ncFit && it.lb.dataset.fitLb !== '1') it.lb.style.setProperty('font-size', fs + 'px', 'important'); }); /* v3429: a label fitLabels owns has one size writer */ /* v310: a button narrowContain shrank keeps its own size */ // the English label gets the same size as the ::after Arabic line
        /* v3524 (owner order 13/12, 20 Dec): the width test only proved the longest WORD fits, so the Arabic second line
           (the ::after box under the English word) still left the button: 12 / 7 / 4 buttons had the Arabic word cut on
           v3523 at 320/360/412. Each label's size is now reduced in ONE step - from the geometry that is already on
           screen, never by trial writes - until the label box sits inside its button; when the per-label sizes of a bar
           differ by more than 1.5 px the bar takes the smallest one, so neighbouring labels stay consistent. A label
           another pass owns keeps its own size. Only the label's font-size changes: no button, icon, size or position. */
        for (let round = 0; round < 3 && window.innerWidth <= 420; round++) {
            const per = [];
            items.forEach(it => {
                const r = it.btn.getBoundingClientRect();
                if (r.width < 4 || r.height < 4) return;
                const q = it.lb.getBoundingClientRect();
                const avail = r.bottom - q.top - 1;
                const cur = Math.max(9, parseFloat(getComputedStyle(it.lb).fontSize) || fs);   /* v3574: a size left by an earlier pass never pulls the ladder back under 9 px */
                per.push(q.height <= avail ? cur : Math.max(9, cur * (avail / q.height)));
            });
            if (per.length) {
                const lo = Math.min.apply(null, per), hi = Math.max.apply(null, per);
                fs = Math.round(((hi - lo > 1.5) ? lo : hi) * 4) / 4;
                items.forEach(it => {
                    const v = fs + 'px';
                    /* the Arabic line is a ::after box sized from --sc-fit-dock (the bar's own fitted size), so the label
                       carries that variable too - otherwise the Arabic stays at the bar size while the English shrinks and
                       the word keeps leaving the button (measured: label 10.5 px, Arabic still 8 px, 4 px cut). */
                    if (it.lb.style.getPropertyValue('--sc-fit-dock') !== v) it.lb.style.setProperty('--sc-fit-dock', v);
                    if (it.lb.style.getPropertyValue('font-size') === v) return;
                    it.lb.style.setProperty('font-size', v, 'important');
                });
                /* v3524: one bounded correction for the labels whose box is still a hair over after the step above (a
                   label whose height is driven by the Arabic line, e.g. Measure at 320). Still inside the same pass, so
                   an idle screen writes nothing. */
                items.forEach(it => {
                    const r = it.btn.getBoundingClientRect();
                    if (r.width < 4 || r.height < 4) return;
                    const q = it.lb.getBoundingClientRect();
                    if (q.bottom + 0.32 * fs <= r.bottom + 0.5) return;
                    const v2 = Math.max(9, fs - 0.5) + 'px';
                    it.lb.style.setProperty('--sc-fit-dock', v2);
                    it.lb.style.setProperty('font-size', v2, 'important');
                });
            }
        }
        /* v3836 (owner item 4, Main 00:15): at 270 px a dock word is wider than the tile that holds it - «حساب» 26.9 px and
           «مساحة» 27.9 px inside a 27 px tile - and the ladder above cannot go under 9 px, so the tile's own overflow cut the
           first and last letter of the word. The WORD alone is now squeezed horizontally by exactly the ratio it overflows
           (transform:scaleX, origin centre) on the dock and the quick row at 280 px and below; the tile, its border and size, the icon and the
           9 px font are untouched, and above 280 px the transform is cleared so nothing changes there. The ink is measured by
           a probe span in the label's own computed font, outside the tile, because a Range inside an overflow:hidden tile
           reports the box and never the ink. 2 px of headroom is kept so a later font-size step cannot undo the fit. */
        try {
            if ((varName === '--sc-fit-dock' || varName === '--sc-fit-quick') && window.innerWidth <= 280) {
                items.forEach(function (it) {
                    var lb = it.lb, btn = it.btn;
                    if (!lb || !btn) return;
                    var cw = btn.clientWidth; if (!cw) return;
                    if (lb.style.getPropertyValue('white-space') !== 'nowrap') lb.style.setProperty('white-space', 'nowrap', 'important');
                    var cs2 = getComputedStyle(lb);
                    var pr = document.createElement('span');
                    pr.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;' +
                        'font-family:' + cs2.fontFamily + ';font-weight:' + cs2.fontWeight + ';font-style:' + cs2.fontStyle +
                        ';letter-spacing:' + (cs2.letterSpacing || 'normal') + ';font-size:' + cs2.fontSize;
                    pr.textContent = (lb.textContent || '').trim();
                    document.body.appendChild(pr);
                    var w = pr.getBoundingClientRect().width; pr.remove();
                    var lim = cw - 2;
                    if (w > lim + 0.4) {
                        var k = Math.max(0.6, lim / w);
                        var v = 'scaleX(' + (Math.round(k * 1000) / 1000) + ')';
                        if (lb.style.getPropertyValue('transform') !== v) lb.style.setProperty('transform', v, 'important');
                        if (lb.style.getPropertyValue('transform-origin') !== 'center center') lb.style.setProperty('transform-origin', 'center center', 'important');
                    } else if (lb.style.getPropertyValue('transform')) {
                        lb.style.setProperty('transform', 'none', 'important');
                    }
                });
            }
        } catch (e) { }
        return fs;
    }
    /* v3528 (owner 20 Dec: 'every touch shakes the whole board'): this pass and the label pass in b5 both size the same
       labels, and each one's write made the other one write back - a tap that changed a class on <body> was enough to
       start the exchange (32 writes from here, 16 there, 16 more from the keep guard). The pass now does nothing when
       nothing it depends on changed: the viewport, the language, and the pinned box of every dock/topbar button. */
    let _fitKey = '';
    function fitKey() {
        try {
            let g = innerWidth + 'x' + innerHeight + '|' + (document.documentElement.getAttribute('data-sc-lang') || '') + '|';
            const bs = document.querySelectorAll('#scDock .sc-dk, #scTopbar button');
            for (let i = 0; i < bs.length; i++) { const r = bs[i].getBoundingClientRect(); g += Math.round(r.width) + 'x' + Math.round(r.height) + ','; }
            return g;
        } catch (e) { return ''; }
    }
    function run() {
        try {
            /* v3544 (reviewer 20 Dec: three dock labels shrink and grow back on two frames, one run in two): hiding the quick
               row changes the class on <html>, this pass wakes up on that mutation and re-measures while the row is still
               collapsing - it fits three labels to a width that is already gone, then a later pass puts them back. The quick
               row is not part of the dock's own width, so the dock's labels need no re-fit at all for that change: the pass
               stands down for the moment the hide is settling and leaves the sizes the engine gave them. */
            if (Date.now() - (+window.__scQtChangedAt || 0) < 400) return;
            const _k = fitKey(); if (_k && _k === _fitKey) return; _fitKey = _k;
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

// ===== js/topbar.js =====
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
    function say(t) {
        try {
            cmdPrompt.innerText = t;
            /* v3574 (owner order 21 Dec, item 14): an Arabic message starts at the RIGHT edge of the command line,
               an English one at the left. Direction and alignment only - the bar, its height and its place are untouched. */
            var _ar = /[؀-ۿ]/.test(String(t == null ? '' : t));
            cmdPrompt.setAttribute('dir', _ar ? 'rtl' : 'ltr');
            cmdPrompt.style.textAlign = _ar ? 'right' : 'left';
        } catch (e) {}
    }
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
        /* v3630 (Main 23:15, Mando: «ممنوع أي كلام مصري» / no mixed language): in the Arabic UI two of these buttons
           still read English - the "En / Ar" splitter that handles the other two does not split a label whose Arabic half
           carries parentheses. The two labels are now chosen by language here, so the Arabic UI shows Arabic and the
           English UI shows English. No command, no wording of any technical term and no other button changes. */
        const _arUI = (function () { try { var l = document.documentElement.getAttribute('data-sc-lang') || localStorage.getItem('sc_lang') || ''; return /^ar/i.test(l); } catch (e) { return true; } })();
        const _lblSaveAs = _arUI ? 'حفظ باسم…' : 'Save as…';
        const _lblExport = _arUI ? 'تصدير…' : 'Export…';
        const d = dlg('Save / حفظ' + (cur ? ' — ' + esc(cur) : ''), '<input class="sc-hm-in" placeholder="Board name / اسم اللوحة" value="' + esc(cur || 'Site ' + new Date().toISOString().slice(0, 10)) + '">', [
            { t: 'Save / حفظ', cls: 'pri', fn: (v, dd) => doSave(cur || v, dd) },
            { t: _lblSaveAs, fn: (v, dd) => {
                v = v.trim(); if (!v) { dd.querySelector('.sc-hm-err').textContent = 'Name required / الاسم مطلوب'; return false; }
                if (window.SC_dwg.store().list[v] && v !== cur) { dd.querySelector('.sc-hm-err').textContent = 'Name exists / الاسم موجود'; return false; }
                return doSave(v, dd); } },
            { t: _lblExport, fn: () => { setTimeout(() => openDynamicModal('export'), 50); } },
            { t: 'Cancel / إلغاء' }]);
    }
    window.SC_saveToDevice = function () { openSave(); };
    function boardInfo() {
        const pts = entities.filter(e => e.type === 'point').length;
        const _biAr = (function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar'||(window.SC_lang&&SC_lang()==='ar'));}catch(e){return false;}})();
        /* v4173 (owner 1 Jan 17:36): Arabic mode shows the Arabic label only, never "Name / الاسم". */
        const _bi = _biAr ? { n: 'الاسم', p: 'النقاط', i: 'العناصر', z: 'النطاق', u: '(غير محفوظة)', t: 'معلومات اللوحة', c: 'إغلاق' }
            : { n: 'Name', p: 'Points', i: 'Items', z: 'Zone', u: '(unsaved)', t: 'Board info', c: 'Close' };
        dlg(_bi.t, '<div class="sc-note" style="line-height:1.9">' + _bi.n + ': <b>' + esc(curName() || _bi.u) + '</b><br>' + _bi.p + ': <b>' + pts + '</b><br>' + _bi.i + ': <b>' + entities.length + '</b><br>' + _bi.z + ': <b>' + esc(String(activeCoordSys)) + '</b></div>', [{ t: _bi.c }]);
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
        /* v4179 (owner 1 Jan 19:07): tapping the row's own title now flips its switch. The title looked like a button
           and did nothing; the switch stays exactly where it was and keeps working the same way. */
        const row = (id, label, on) => '<div class="sc-sp-row"><span data-swlab="' + id + '" style="cursor:pointer;">' + label + '</span><button class="sc-sw' + (on ? ' on' : '') + '" data-sw="' + id + '" role="switch" aria-checked="' + !!on + '"><i></i></button></div>';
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
        /* v4179: the row title flips its own switch (same handler the switch uses). */
        pg.querySelectorAll('[data-swlab]').forEach(sp => sp.onclick = () => { const b = pg.querySelector('.sc-sw[data-sw="' + sp.dataset.swlab + '"]'); if (b) b.onclick(); });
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
            /* v4177 (owner 1 Jan 18:18): the update check answered in English only. Same meaning, Arabic, version kept. */
            m.textContent = document.getElementById('scNewVerBar') ? window.SC_one('يوجد تحديث جاهز. اضغط «تحديث» في الأعلى.', 'A new version is ready. Tap UPDATE at the top.')
                : (st === 'ok' ? window.SC_one('لديك أحدث إصدار (' + (window.SC_VERSION || '') + ').', 'You have the latest version (' + (window.SC_VERSION || '') + ').')
                    : (st === 'busy' ? window.SC_one('جارٍ التحقق...', 'Checking...') : window.SC_one('تعذر فحص التحديث، تأكد من الاتصال', 'Could not check for updates - check your connection')));
        };
        pg.querySelectorAll('.sc-sp-ht').forEach(b => b.onclick = () => { setPref('homeTheme', b.dataset.ht); if (window.SC_applyHomeLook) SC_applyHomeLook(); pg.querySelectorAll('.sc-sp-ht').forEach(x => x.classList.toggle('on', x === b)); });
        
    }
    /* v3576 (Main 12:18, owner: one language per label): the Settings page was written in English only - 73 English words
       with no Arabic anywhere, while the rest of the app was Arabic. The words are replaced after the page is built, so
       nothing about a row's size, place or order changes: only the text of the leaf that already holds that word. A word
       that would not fit its row is given a shorter MSA word of the same meaning, never a smaller font or a bigger row. */
    const SET_AR = {
        'Settings': 'إعدادات', 'Display': 'واجهة', 'Top icon row': 'أدوات', 'Bottom tabs': 'تبويبات',
        'Appearance': 'المظهر', 'Main screen': 'الرئيسية', 'Light': 'فاتح', 'Dark': 'داكن',
        'Drawing board': 'لوحة الرسم', 'High Contrast': 'تباين', 'Drawing display': 'واجهة الرسم',
        'Default': 'افتراضي', 'On': 'تشغيل', 'Off': 'إيقاف', 'Normal': 'عادي', 'Medium': 'متوسط', 'Thick': 'سميك',
        'App': 'التطبيق', 'Help': 'المساعدة', 'Layout': 'التخطيط', 'Lock layout': 'قفل التخطيط', 'Reset layout': 'إعادة ضبط التخطيط',
        'Loupe (magnifier)': 'المكبّر', 'Show loupe when holding in a draw command': 'إظهار المكبّر عند الاستمرار في أمر الرسم',
        'Check for update': 'التحقق من التحديث', 'Update app': 'تحديث التطبيق', 'Android App': 'تطبيق أندرويد',
        'Units': 'الوحدات', 'Coordinates': 'الإحداثيات', 'Precision (decimals)': 'الدقة (منازل عشرية)',
        'Coordinate System / Zone:': 'نظام الإحداثيات / النطاق:', 'Input language: English or Arabic': 'لغة الإدخال والواجهة',
        'Brightness': 'السطوع', 'Background': 'خلفية', 'Grid color': 'لون الشبكية', 'Line weight': 'سماكة الخط',
        'Snap': 'الالتقاط', 'Auto-Snap': 'الالتقاط التلقائي', 'Point': 'نقطة', 'Endpoint': 'نهاية', 'Midpoint': 'منتصف',
        'Center': 'مركز', 'Intersection': 'تقاطع', 'Perpendicular': 'عمودي', 'Parallel': 'متوازٍ', 'Nearest': 'الأقرب',
        'Save': 'حفظ', 'Cancel': 'إلغاء', 'Close': 'إغلاق', 'OK': 'موافق', 'Apply': 'تطبيق', 'Reset': 'إعادة ضبط',
        'Sound': 'الصوت', 'Vibration': 'الاهتزاز', 'Language': 'اللغة', 'Arabic': 'العربية', 'English': 'الإنجليزية',
        'Permissions & Notifications': 'الأذونات والإشعارات', 'Storage': 'التخزين', 'About': 'حول', 'Version': 'الإصدار'
    };
    const SET_EN = {}; for (const k in SET_AR) SET_EN[SET_AR[k]] = k;
    function arFixSettings() {
        let isAr = false;
        try { isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || localStorage.getItem('sc_lang') === 'ar'; } catch (e) {}
        const pg = document.getElementById('scSetPage'); if (!pg) return;
        /* the pass runs both ways: in Arabic it puts the Arabic word in, in English it puts the English word back, so a
           language switch can never leave the other language's word behind. */
        const map = isAr ? SET_AR : SET_EN;
        const walk = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT, null);
        const jobs = []; let n;
        while ((n = walk.nextNode())) {
            const raw = n.nodeValue || ''; const key = raw.trim(); if (!key || key.length > 80) continue;
            if (isAr && !/^[\x20-\x7E]+$/.test(key)) continue;
            let out = map[key];
            if (!out) { /* a row's text can carry a trailing marker after the word - match the longest known word at its start */
                let best = '';
                for (const kk in map) { if (kk.length > best.length && key.indexOf(kk) === 0 && (key.length === kk.length || !/[A-Za-z\u0600-\u06FF]/.test(key.charAt(kk.length)))) best = kk; }
                if (best) out = map[best] + key.slice(best.length);
            }
            if (!out && isAr) { const m = key.match(/^Check for update \(v(.+)\)$/); if (m) out = 'التحقق من التحديث (نسخة ' + m[1] + ')'; }
            if (!out && !isAr) { const m = key.match(/^التحقق من التحديث \(نسخة (.+)\)$/); if (m) out = 'Check for update (v' + m[1] + ')'; }
            if (out) jobs.push([n, raw.replace(key, out)]);
        }
        jobs.forEach(([node, txt]) => { node.nodeValue = txt; });
        /* a language switch rebuilds parts of the page: re-arm the watch on the live element and take one more pass on the
           next frame, so the other language's word is never left on screen. Both passes are inside the same frame as the
           rebuild, so nothing is painted in the wrong language first. */
        try { watchSettings(); } catch (e) {}
        if (!arFixSettings._q) { arFixSettings._q = 1; try { requestAnimationFrame(function () { arFixSettings._q = 0; try { arFixSettings(); } catch (e) {} }); } catch (e) { arFixSettings._q = 0; } }
    }
    /* The Layout section is mounted after the page is built. Watching the page and translating each node the moment it is
       added keeps the English word from ever being painted, so there is no flash of English before the Arabic. */
    let _setObs = null;
    function watchSettings() {
        try { if (_setObs) _setObs.disconnect(); } catch (e) {}
        const pg = document.getElementById('scSetPage'); if (!pg) return;
        try {
            _setObs = new MutationObserver(function (recs) {
                for (let i = 0; i < recs.length; i++) { if (recs[i].addedNodes && recs[i].addedNodes.length) { arFixSettings(); return; } }
            });
            _setObs.observe(pg, { childList: true, subtree: true });
        } catch (e) {}
    }
    window.SC_arFixSettings = arFixSettings;
    window.SC_openSettingsPage = function () { openSettingsPage(); try { arFixSettings(); } catch (e) {} try { watchSettings(); } catch (e) {} };
    // v61: home look (Light/Dark) and brightness/contrast for the main screen and Settings page
    window.SC_applyHomeLook = function () {
        const p = prefs(), b = (typeof p.bright === 'number' ? p.bright : 100) / 100, c = (typeof p.contrast === 'number' ? p.contrast : 100) / 100;
        const flt = (b === 1 && c === 1) ? '' : 'brightness(' + b + ') contrast(' + c + ')';
        const h = document.getElementById('scHome'); if (h) { h.classList.toggle('hm-dark', p.homeTheme === 'dark'); h.style.filter = flt; }
        const s = document.getElementById('scSetPage'); if (s) s.style.filter = flt;
    };
    window.addEventListener('load', () => { setTimeout(window.SC_applyHomeLook, 300); });
    const BTN = [
        ['tbSelect', '⬚', 'Select', 'تحديد', () => {
            /* v3901 (Mando 26 Dec, measured): the toggle read window.SC_panOn, which is the "pan while a command is armed"
               override, not the resting mode. At rest SC_panOn is false in BOTH modes, so the first tap on SELECT took the
               exit branch and did nothing, and a tap meant to cancel could re-enter SELECT. The state is read now from the
               tool and the drag mode - the same two values the lit icon is computed from (b4.js _sync). */
            const _inSelect = (typeof activeTool !== 'undefined' && activeTool === 'select' && window.SC_dragMode === 'window' && !window.SC_panOn);
            if (_inSelect) {
                try { if (typeof selectedIndices !== 'undefined') selectedIndices.clear(); } catch (_) { }
                try { if (typeof hideQuickMenu === 'function') hideQuickMenu(); } catch (_) { }
                window.SC_panOn = false;
                try { if (window.SC_goPan) window.SC_goPan(); else say('PAN: drag to move the view. Tap an item to select it.'); } catch (_) { }
                try { render(); } catch (_) { }
                try { if (window.SC_stateSync) window.SC_stateSync(); } catch (_) { }
                return;
            }
            try { if (window.SC_goSelect) window.SC_goSelect(); } catch (_) { }
            try { if (window.SC_stateSync) window.SC_stateSync(); } catch (_) { } }],
        ['tbPan', '🖐️', 'Pan', 'تحريك', () => {
            /* v3901 (same measurement): at rest the Pan button only set SC_panOn = true, which lit the icon while a drag
               still did window-select - the icon said PAN and the finger did SELECT. At rest it now enters the resting pan
               mode; with a command armed it keeps its old job of toggling the one-finger pan override. */
            const _resting = (typeof activeTool !== 'undefined' && (activeTool === 'select' || activeTool === 'pan'));
            if (!_resting) { window.SC_panOn = !window.SC_panOn; say(window.SC_panOn ? 'PAN ON: one finger moves the view, the command stays armed' : 'PAN OFF'); try { if (window.SC_stateSync) window.SC_stateSync(); } catch (_) { } return; }
            const _inPan = (typeof activeTool !== 'undefined' && activeTool === 'pan') || (activeTool === 'select' && (window.SC_dragMode === 'pan' || !!window.SC_panOn));
            if (_inPan) { say('PAN: drag to move the view. Tap an item to select it.'); try { if (window.SC_stateSync) window.SC_stateSync(); } catch (_) { } return; }
            window.SC_panOn = false;
            try { if (window.SC_goPan) window.SC_goPan(); } catch (_) { }
            try { if (window.SC_stateSync) window.SC_stateSync(); } catch (_) { } }],
        ['tbUndo', '↩️', 'Undo', 'تراجع', () => undo()],
        ['tbRedo', '↪️', 'Redo', 'إعادة', () => redo()],
        ['tbFit', '⤢', 'Zoom All', 'الكل', () => zoomExtents()],
        ['tbRedraw', '🔄', 'Redraw', 'إعادة رسم', () => { /* v4073 (Main 07:45: «إعادة رسم» must always bring the drawing back): the redraw button takes the full-frame path, never a shortcut repair - measured: it returned 62e1c1d where the true full frame of the same board was 17ee5948. */ try { window.__scForceFull = 1; } catch (_) { } render(); say((function(){try{var l=(localStorage.getItem('sc_lang')||document.documentElement.getAttribute('data-sc-lang')||'');return /^ar/i.test(l)||document.documentElement.lang==='ar';}catch(e){return false;}})() ? 'تمت إعادة الرسم' : 'REDRAWN'); }]
    ];
    function sync() {
        const on = enabled(), rib = document.querySelector('.top-ribbon');
        if (!rib) return;
        /* v4071 (Main 07:29, decision أ; Mando reported the row-2 icons missing): the six buttons in BTN are the whole of
           #scTopbar and they ARE row 2 of the quick row - the format engine places them there (js/b5.js row-2 list). The bar
           was built only when the "Top icon row" preference was on, so with that preference off the six buttons never
           existed in the page at all and row 2 was laid out with the four that live elsewhere (GPS / colour / size / text) -
           measured on 412: present = 4, the six absent from the DOM. The bar is now built and shown in both states, so the
           same six buttons, in the same places, at the same size, in the same order, are there either way. The preference
           still drives the body class below; nothing about the row itself changes. */
        if (!bar) {
            bar = document.createElement('div'); bar.id = 'scTopbar';
            bar.innerHTML = BTN.map(b => '<button class="sc-tb" id="' + b[0] + '"><span class="sc-tb-ic">' + (window.SC_ic ? SC_ic(b[1], b[2]) : b[1]) + '</span><span class="sc-tb-lb">' + b[2] + ' ' + b[3] + '</span></button>').join('');
            rib.appendChild(bar);
            BTN.forEach(b => { document.getElementById(b[0]).onclick = b[4]; });
        }
        const spb0 = document.getElementById('scSaveProj'); if (spb0) spb0.remove();
        if (bar) bar.style.display = 'flex';
        document.body.classList.toggle('sc-topbar', on);
        document.documentElement.style.setProperty('--sc-top', (rib.offsetHeight + (document.body.classList.contains('sc-dock') ? 48 : 0) + (window.SC_dy || 0)) + 'px');
    }
    window.SC_openSave = openSave; window.SC_boardInfo = boardInfo;
    window.addEventListener('load', () => { (window.__scBootPass || function (f) { f(); })(sync); setTimeout(sync, 1800); setTimeout(sync, 3500); });
    window.addEventListener('resize', sync);
})();

// ===== js/touchsel.js =====
// ============================================================================
// SurveyCAD Pro - TOUCH SELECTION SYSTEM (js/touchsel.js) - Phase 4
// A plain touch is now SELECTION, never a point:
//   - tap an item   -> select it (highlight + grips) + quick-actions menu
//   - drag on empty -> window (rectangle) selection
//   - two-finger move -> pan (pinch zoom unchanged)
// Points are created ONLY by the point drawing command. Drawing commands
// return to select mode when they complete (polyline on FINISH/CANCEL).
// A floating UNDO button appears whenever there is something to undo.
// ADDITIVE: original tools/handlers untouched; this wraps entry/exit points.
// ============================================================================
(function () {
    // ---------- mode ----------
    // PAN is the resting tool. Select (window/crossing drag) is a separate, explicit tool.
    function enterSelectMode(msg, opt) {
        if (!/continues by itself/.test(msg || '')) window.SC_pendingOp = null;
        if (window.SC_keepPending) window.SC_keepPending();
        window.SC_dragMode = (opt && opt.window) ? 'window' : 'pan';
        closeDropdowns();
        activeTool = 'select';
        stepPoints = new Array();
        showCrosshair = false;
        btnFinish.style.display = 'none';
        btnCancel.style.display = 'none';
        if (window.SC_hideOptBar) window.SC_hideOptBar();
        // v266 (Main 08:12): a finished command's message must stay readable. The old rule was a whitelist of result
        // words, so any message it did not list (PROJECTED ... Offset=, No parcel inside the outer parcel at tap, and
        // every future one) was wiped by the PAN hint in the same call and the user never saw why nothing happened.
        // Now a line that is not a hint and not an in-progress step is kept as it is.
        {
            const _cur = (cmdPrompt.innerText || '').trim();
            const HINT = /^(PAN:|SELECT:|SNAP:|MODE:|Options hidden|Type a command|READY)/i;
            const STEP = /\[\s*\d+\s*\/\s*\d+\s*\]|then tap|continues by itself/i;
            const RESULT = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|CANNOT|Cannot|cannot|not possible|JOIN|Nothing|NOTHING|No |nothing|Invalid|STOPPED|FAILED|parallel|Tap closer|too large|is zero|Offset=|PROJECTED|STAKED|RESULT|FOUND|DIST 2D|DIST 3D)/;
            /* (Main 27 Dec 02:04) an Arabic result line is a result too - the old test only knew Latin words, so the
               Arabic stamp ("تم نقل العنصر") was wiped by the pan hint in the same call. A fresh stamp also holds for
               6 s against a generic hint. Nothing else changes. */
            const RESULT_AR = /^\u062a\u0645 |\u062a\u0645 \u0646\u0642\u0644|\u0644\u0627 \u064a\u0645\u0643\u0646|\u062a\u0639\u0630\u0651\u0631|\u0644\u0645 \u064a\u062a\u0645/;
            const _keep = _cur && !HINT.test(_cur) && !STEP.test(_cur) && (RESULT.test(_cur) || RESULT_AR.test(_cur));
            const _target = msg || 'PAN: drag to move the view. Tap an item to select it.';
            const _fresh = (window.__scStampT && (Date.now() - window.__scStampT) < 6000);
            const _generic = /^(PAN:|SELECT:|SNAP:|MODE:)/i.test(_target);
            if ((msg || !_keep) && !(_fresh && _generic)) cmdPrompt.innerText = _target;
        }
        if (/then tap|continues by itself/i.test(msg || '') && window.SC_cancelBar) window.SC_cancelBar();
        render();
    }
    window.SC_enterSelectMode = function (msg) { enterSelectMode(msg, { window: /window/i.test(msg || '') }); };
    window.SC_goPan = function () { window.SC_panOn = false; enterSelectMode(); };
    window.SC_goSelect = function () { window.SC_panOn = false; enterSelectMode('SELECT: drag RIGHT = WINDOW (blue, fully inside), drag LEFT = CROSSING (green dashed, touching). Tap = pick.', { window: true }); };
    // Edit-strip entry for Copy / Rotate / Mirror / Scale: AutoCAD asks for the objects first when nothing is selected.
    window.SC_selOp = function (tool, msg, name) {
        if (selectedIndices.size === 0) { window.SC_pendingOp = { tool: tool, msg: msg, name: name }; const _nmAr = (function(){ try { return (window.SC_t && /[A-Za-z]/.test(name)) ? window.SC_t(name) : name; } catch (e) { return name; } })();
        enterSelectMode(window.SC_one(_nmAr + ': \u0627\u062e\u062a\u0631 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 (\u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0639\u0646\u0635\u0631 \u0623\u0648 \u0627\u0633\u062d\u0628 \u0625\u0637\u0627\u0631\u064b\u0627)\u061b \u062b\u0645 \u064a\u0643\u0645\u0644 \u00ab' + _nmAr + '\u00bb \u062a\u0644\u0642\u0627\u0626\u064a\u064b\u0627', name + ': SELECT items (tap, or drag a window); ' + name + ' continues by itself'), { window: true }); return; }
        window.SC_pendingOp = null;
        armTwoTap(tool, msg);
    };
    // Resting state for the command watcher: select is the new pan.
    window.SC_isResting = function () { return activeTool === 'select' || activeTool === 'pan'; };

    // PAN as a mode is retired: one-finger touch = selection, two-finger = pan.
    // The old setPanMode entry points (CANCEL button, menus) now land in select.
    const origSetPan = window.setPanMode;
    window.setPanMode = function () { enterSelectMode(); };

    // After a drawing command completes its geometry, go back to select mode.
    // Heuristic: handlers keep picks in stepPoints; a completed cycle empties it
    // (drawPoint never fills it -> one-shot). Polyline stays armed until FINISH.
    const KEEP_ARMED = new Set(['pline', 'select', 'selMove', 'selCopy']); // POINT is one-shot again (Main 12:55, Mando rule Nov 28: every command runs once; Copy is the only continuous one)
    const RETRY = new Set(['areaSub', 'areaMulti', 'areaBound', 'trimLine', 'extendLine', 'delete', 'moveItem', 'modPoint', 'offset']);
    function modalShown() { const m = document.getElementById('universalModal'); return !!(m && m.style.display === 'block'); }
    // Current layer (Layers panel): new drawn items land on it. Measure / area results keep their own layers.
    const DRAWSET = new Set(['point', 'line', 'pline', 'rect', 'rotRect', 'circle', 'circle2p', 'arc3p', 'arc', 'leader', 'text', 'textLine']);
    function applyCurLayer(n0, key) {
        const L = window.SC_curLayer || '0';
        if (!L || !DRAWSET.has(String(key).replace(/_finish$/, '')) || typeof layers === 'undefined' || !layers.has(L)) return;
        for (let i = n0; i < entities.length; i++) {
            const e = entities[i];
            if (!e || e.meas || /^(MEASURE|AREA)/.test(e.layer || '')) continue;
            e.layer = L;
        }
    }
    function wrapCompletion() {
        toolHandlers.forEach((fn, key) => {
            if (KEEP_ARMED.has(key)) return;
            if (key.endsWith('_finish')) {
                const base = key.slice(0, -7);
                toolHandlers.set(key, function (...a) {
                    const n0 = entities.length;
                    const r = fn(...a);
                    applyCurLayer(n0, key);
                    if (activeTool === base && r !== false) enterSelectMode(); // FINISH = Esc: end to resting (AutoCAD mobile); a handler returning false refused to finish and stays armed
                    return r;
                });
                return;
            }
            toolHandlers.set(key, function (pt) {
                const h0 = window.__scHist || 0, m0 = modalShown(), n0 = entities.length;
                fn(pt);
                applyCurLayer(n0, key);
                if (activeTool === key && stepPoints.length === 0) {
                    // Edit tools: a tap that missed / did nothing keeps the tool armed (retry), like AutoCAD.
                    if (RETRY.has(key) && (window.__scHist || 0) === h0 && !modalShown() && !m0) return;
                    const done = window.__scHist !== h0 && /DONE|TRIMMED|EXTENDED|CREATED|DELETED|MOVED|ADDED/.test(cmdPrompt.innerText) ? cmdPrompt.innerText : '';
                    enterSelectMode();
                    if (done) cmdPrompt.innerText = done; // keep the result message visible
                }
            });
        });
    }

    // ---------- grip points of an entity ----------
    function gripPoints(ent) {
        if (!ent) return [];
        if (ent.type === 'point' || ent.type === 'text') return [{ e: ent.e, n: ent.n }];
        if (ent.type === 'line' || ent.type === 'leader') return [ent.p1, ent.p2];
        if (ent.type === 'pline' || ent.type === 'rect') return ent.pts;
        if (ent.type === 'circle' || ent.type === 'arc') return [ent.center];
        return [];
    }

    function translateEntity(ent, de, dn) {
        if (ent.type === 'point' || ent.type === 'text') { ent.e += de; ent.n += dn; }
        else if (window.SC_moveEntity) { SC_moveEntity(ent, de, dn); }
        else { gripPoints(ent).forEach(p => { p.e += de; p.n += dn; }); }
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548: journal the moved entity
    }

    // ---------- quick actions menu ----------
    let qm = null;
    function hideQuickMenu() { if (qm) qm.style.display = 'none'; }
    window.SC_hideQuickMenu = hideQuickMenu;

    function showQuickMenu(clientX, clientY) {
        if (!qm) {
            qm = document.createElement('div');
            qm.id = 'scQuickMenu';
            qm.style.cssText = 'position:fixed;z-index:60;display:none;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 4px 14px rgba(0,0,0,.6);max-width:92vw;';
            document.body.appendChild(qm);
        }
        qm.innerHTML =
            '<div style="font-size:10px;color:#8b949e;padding:0 4px 4px;" id="scQmCount"></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            '<button class="sc-chip" data-a="del">🗑 Delete</button>' +
            '<button class="sc-chip" data-a="move">✥ Move</button>' +
            '<button class="sc-chip" data-a="copy">⧉ Copy</button>' +
            '<button class="sc-chip" data-a="rot">↻ Rotate</button>' +
            '<button class="sc-chip" data-a="mir">⇆ Mirror</button>' +
            '<button class="sc-chip" data-a="scl">⤢ Scale</button>' +
            '<button class="sc-chip" data-a="sim">≣ Select Similar</button>' +
            '<button class="sc-chip" data-a="all">☑ Select All</button>' +
            '<button class="sc-chip" data-a="tsz">Aa Text Size</button>' +
            '<button class="sc-chip" data-a="lay">▤ Layer</button>' +
            '<button class="sc-chip" data-a="col">◐ Color</button>' +
            '<button class="sc-chip" data-a="clear">✕ Clear</button>' +
            '</div>';
        qm.querySelector('[data-a="lay"]').onclick = () => selPropDialog('layer');
        qm.querySelector('[data-a="col"]').onclick = () => selPropDialog('color');
        qm.querySelector('[data-a="tsz"]').onclick = textSizeDialog;
        qm.querySelector('[data-a="del"]').onclick = doDelete;
        qm.querySelector('[data-a="move"]').onclick = () => armTwoTap('selMove', window.SC_one('تحريك (MOVE): اضغط نقطة الأساس','MOVE: tap BASE point'));
        qm.querySelector('[data-a="copy"]').onclick = () => armTwoTap('selCopy', window.SC_one('نسخ (COPY): اضغط نقطة الأساس','COPY: tap BASE point'));
        qm.querySelector('[data-a="rot"]').onclick = () => armTwoTap('selRotate', window.SC_one('تدوير (ROTATE) [١/٣]: اضغط نقطة الأساس (المركز)','ROTATE [1/3]: tap BASE (center) point'));
        qm.querySelector('[data-a="mir"]').onclick = () => armTwoTap('selMirror', window.SC_one('انعكاس (MIRROR) [١/٢]: اضغط أول نقطة لمحور الانعكاس','MIRROR [1/2]: tap 1ST mirror-line point'));
        qm.querySelector('[data-a="scl"]').onclick = () => armTwoTap('selScale', 'SCALE [1/3]: tap BASE point');
        qm.querySelector('[data-a="sim"]').onclick = () => { selectSimilarItems(); refreshCount(); cmdPrompt.innerText = selectedIndices.size + ' selected'; };
        qm.querySelector('[data-a="all"]').onclick = () => { entities.forEach((e, i) => { if (window.SC_entVisible(e)) selectedIndices.add(i); }); refreshCount(); cmdPrompt.innerText = selectedIndices.size + ' selected'; render(); };
        qm.querySelector('[data-a="clear"]').onclick = () => { selectedIndices.clear(); hideQuickMenu(); render(); cmdPrompt.innerText = 'SELECTION CLEARED'; };
        // v86: the selection panel lives at the very top (one scrollable row under the status area). It never sits over the
        // drawing, and its empty parts pass touches through to the board so grip editing is never blocked.
        const top = window.SC_panelTop ? window.SC_panelTop : (window.SC_notesTop || 100) + 4;
        qm.style.cssText = 'position:fixed;z-index:60;display:block;left:4px;right:68px;top:'+Math.round(top+40)+'px;bottom:auto;background:transparent;border:0;padding:0;box-shadow:none;max-width:none;pointer-events:none;';
        const row = qm.lastElementChild; row.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;pointer-events:none;';
        qm.querySelectorAll('button').forEach(bn => { bn.style.pointerEvents = 'auto'; bn.style.minHeight = '34px'; bn.style.fontSize = '11px'; bn.style.padding = '0 1px'; bn.style.minWidth = '0'; bn.style.overflow = 'hidden'; bn.style.whiteSpace = 'normal'; bn.style.lineHeight = '1.1'; });
        { const CL = { del: '#ff5c5c', move: '#4da3ff', copy: '#2ee6d6', rot: '#ffa43a', mir: '#c58bff', scl: '#4be36b', sim: '#ffe34d', all: '#e6edf3', tsz: '#ff7ad9', lay: '#3fd0b0', col: '#ffc233', clear: '#9aa4b2' };
          qm.querySelectorAll('button[data-a]').forEach(bn => { const c = CL[bn.dataset.a] || '#e6edf3'; const t = bn.textContent; const i = t.indexOf(' '); bn.innerHTML = '<span style="color:' + c + ';font-size:12px;">' + t.slice(0, i) + '</span> ' + t.slice(i + 1); bn.style.setProperty('background', '#0f141b', 'important'); bn.style.setProperty('color', '#ffffff', 'important'); bn.style.setProperty('font-weight', 'bold', 'important'); bn.style.setProperty('border', '1.5px solid ' + c, 'important'); }); }
        /* v274: a tap that SELECTS can finish (ghost click / mouse event) right where the menu has just appeared: for 400 ms after it opens, the menu ignores clicks and presses */
        qm._shownAt = Date.now();
        if (!qm._guard) { qm._guard = true; ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach(ev => qm.addEventListener(ev, e => { if (Date.now() - (qm._shownAt || 0) < 400) { e.stopImmediatePropagation(); e.preventDefault(); } }, true)); }
        const cnt = qm.querySelector('#scQmCount'); cnt.style.cssText = 'font-size:10px;color:#8b949e;padding:0 4px 2px;pointer-events:none;text-shadow:0 0 3px #000;';
        refreshCount();
    }
    window.SC_selDialogs = { color: () => selPropDialog('color'), size: () => textSizeDialog() };
    // v128: Text Size of the selected text (AutoCAD Properties: Text height). Points: label size is a global Labels setting.
    function textSizeDialog() {
        const ids = Array.from(selectedIndices).filter(i => entities[i] && entities[i].type === 'text' && window.SC_entVisible(entities[i]));
        if (!ids.length) { cmdPrompt.innerText = 'Select a text first (Text Size applies to text objects)'; return; }
        const cur = entities[ids[0]].h || (window.SC_drawingTextStyle && window.SC_drawingTextStyle() ? window.SC_drawingTextStyle().h : 0.15);
        let h = '<div style="font-size:12px;color:#8b949e;margin-bottom:8px;">' + ids.length + ' text(s). Height in meters (as in AutoCAD).</div>' +
            '<input id="scTsH" type="number" step="any" inputmode="decimal" value="' + (+cur).toPrecision(4) + '" style="width:100%;font-size:18px;padding:8px;margin-bottom:8px;box-sizing:border-box;">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + [0.1, 0.25, 0.5, 1, 2, 5].map(v => '<button class="m-btn scTsP" data-v="' + v + '" style="flex:1 1 28%;">' + v + ' m</button>').join('') + '</div>' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTsOk">APPLY</button></div>';
        showModal('Text Size', h);
        document.querySelectorAll('.scTsP').forEach(b => b.onclick = () => { document.getElementById('scTsH').value = b.dataset.v; });
        document.getElementById('scTsOk').onclick = () => {
            const v = parseFloat(document.getElementById('scTsH').value);
            if (!(v > 0)) { cmdPrompt.innerText = 'Text height must be more than 0'; return; }
            saveHistory(); ids.forEach(i => { if (window.SC_cow) window.SC_cow(i); entities[i].h = v; }); closeModal(); render(); cmdPrompt.innerText = ids.length + ' text(s): height = ' + v + ' m';
        };
    }
    // v121: Layer / Color of the selection (AutoCAD Properties: same entities, new layer or color)
    function selPropDialog(kind) {
        if (!selectedIndices.size) { cmdPrompt.innerText = window.SC_one('اختر عنصرًا أولًا', 'Select something first'); return; }
        const _selN = window.SC_one('محدد: ' + selectedIndices.size, selectedIndices.size + ' selected');
        let h = '<div style="font-size:12px;color:#8b949e;margin-bottom:8px;">' + _selN + '</div><div style="display:flex;flex-wrap:wrap;gap:6px;">';
        if (kind === 'layer') {
            Array.from(layers.keys()).forEach(n => { h += '<button class="m-btn blue scSelProp" data-v="' + String(n).replace(/"/g, '&quot;') + '" style="flex:1 1 40%;">' + String(n).replace(/[<>&]/g, '') + '</button>'; });
        } else {
            h = '<div style="font-size:12px;color:#8b949e;margin-bottom:8px;">' + _selN + '</div>' + (window.SC_paletteHtml ? window.SC_paletteHtml({}) : '');
        }
        h += '</div>';
        showModal(kind === 'layer' ? window.SC_one('طبقة العناصر المحددة', 'Layer of selection') : window.SC_one('لون العناصر المحددة', 'Color of selection'), h);
        { // A19: a tap on the drawing closes this dialog (it cleared the selection, so a later pick would colour nothing)
            const cl = () => { try { canvas.removeEventListener('mousedown', cl, true); canvas.removeEventListener('touchstart', cl, true); } catch (_) {} try { const m = document.getElementById('universalModal'); if (m && m.style.display === 'block') closeModal(); } catch (_) {} };
            canvas.addEventListener('mousedown', cl, true); canvas.addEventListener('touchstart', cl, true);
            const w = setInterval(() => { const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') { clearInterval(w); try { canvas.removeEventListener('mousedown', cl, true); canvas.removeEventListener('touchstart', cl, true); } catch (_) {} } }, 400);
        }
        const apply = v => {
            let hid = 0;
            saveHistory();
            selectedIndices.forEach(i => { const e = entities[i]; if (!e) return; if (!window.SC_entVisible(e)) { hid++; return; } if (window.SC_cow) window.SC_cow(i); if (kind === 'layer') e.layer = v; else if (v) e.color = v; else delete e.color; }); // v3556: copy-on-write, so Undo restores the old layer / colour
            closeModal(); render(); { const _n2 = selectedIndices.size - hid; cmdPrompt.innerText = window.SC_one(window.SC_nItems(_n2) + ': ' + (kind === 'layer' ? 'الطبقة = ' + v : 'اللون = ' + (v || 'ByLayer')) + (hid ? ' (' + hid + ' مخفي تم تخطيه)' : ''), _n2 + ' item(s): ' + (kind === 'layer' ? 'layer = ' + v : 'color = ' + (v || 'ByLayer')) + (hid ? ' (' + hid + ' hidden skipped)' : '')); }
        };
        document.querySelectorAll('.scSelProp').forEach(b => b.onclick = () => apply(b.dataset.v));
        if (kind !== 'layer' && window.SC_paletteBind) window.SC_paletteBind(document.getElementById('modalBody'), apply);
    }
    function refreshCount() {
        const el = document.getElementById('scQmCount');
        if (el) el.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? ('\u0645\u062d\u062f\u062f: ' + selectedIndices.size) : (selectedIndices.size + ' selected');
    }

    function doDelete() {
        if (selectedIndices.size === 0) return;
        // Guard at the mutation layer itself: a hidden entity is NEVER deleted, even if a stale
        // or forced selection carries its index (reviewer #356: Select All used to catch hidden).
        let hid = 0; const ds = new Set();
        selectedIndices.forEach(i => { const e = entities[i]; if (!e) return; if (window.SC_entVisible(e)) ds.add(i); else hid++; });
        if (!ds.size) { cmdPrompt.innerText = 'NOTHING DELETED: selection is on hidden layers'; hideQuickMenu(); render(); return; }
        saveHistory();
        { const keep = new Array(); for (let i = 0; i < entities.length; i++) if (!ds.has(i)) keep.push(entities[i]); entities = keep; try { if (window.SC_ensureIdsAdopt) window.SC_ensureIdsAdopt(entities); } catch (_) { } } // v173: one pass (was one splice per item, quadratic: froze at 39k)
        cmdPrompt.innerText = 'DELETED ' + ds.size + ' ITEM(S)' + (hid ? ' (' + hid + ' hidden kept)' : '');
        selectedIndices.clear();
        hideQuickMenu();
        render();
    }

    // JOIN: lines and open polylines whose end points touch become one polyline (closed when the ends meet).
    // Arcs on the same circle (same centre and radius) that touch or overlap become one arc (a full circle if they close it).
    function joinArcs(arcEnts, tol) {
        const T = Math.PI * 2, md = x => ((x % T) + T) % T;
        const ivl = en => { const lo = en.ccw ? en.endAngle : en.startAngle, hi = en.ccw ? en.startAngle : en.endAngle; let sw = md(hi - lo); if (sw === 0) sw = T; return { lo: md(lo), sw: sw }; };
        let g = arcEnts.map(en => ({ c: en.center, r: en.radius, lo: ivl(en).lo, sw: ivl(en).sw, srcs: [en] }));
        let merged = true;
        while (merged) {
            merged = false;
            for (let a = 0; a < g.length && !merged; a++) for (let b = a + 1; b < g.length && !merged; b++) {
                const A = g[a], B = g[b];
                if (Math.hypot(A.c.e - B.c.e, A.c.n - B.c.n) > tol || Math.abs(A.r - B.r) > tol) continue;
                const ga = tol / Math.max(A.r, 1e-12);
                const d = md(B.lo - A.lo), e = md(A.lo - B.lo);
                let m = null;
                if (d <= A.sw + ga) m = { lo: A.lo, sw: Math.max(A.sw, d + B.sw) };
                else if (e <= B.sw + ga) m = { lo: B.lo, sw: Math.max(B.sw, e + A.sw) };
                if (m) { g[a] = { c: A.c, r: A.r, lo: m.lo, sw: m.sw, srcs: A.srcs.concat(B.srcs) }; g.splice(b, 1); merged = true; }
            }
        }
        return g.filter(x => x.srcs.length > 1).map(x => {
            const o = JSON.parse(JSON.stringify(x.srcs[0]));
            if (x.sw >= T - tol / Math.max(x.r, SC_tol.M.TINY)) { delete o.startAngle; delete o.endAngle; delete o.ccw; o.type = 'circle'; }
            else if (o.ccw) { o.startAngle = x.lo + x.sw; o.endAngle = x.lo; }
            else { o.startAngle = x.lo; o.endAngle = x.lo + x.sw; }
            return { o: o, srcs: x.srcs };
        });
    }
    function joinMsg(en, ar) { try { cmdPrompt.innerText = en; if (window.SC_toast) SC_toast(en + '\n' + ar, 6000); } catch (_) {} }
    function runJoin() {
        joinFinishWire(false);
        const uf = (typeof scF2 === 'function') ? scF2() : 1, tol = 1e-6 / uf;
        // arcs first (objects, so index shifts do not matter), then the line / polyline stage below
        let arcDone = 0, arcOut = 0, arcNote = '';
        {
            const sel = [...selectedIndices].sort((x, y) => x - y).map(i => entities.at(i)).filter(Boolean);
            const arcEnts = sel.filter(en => en.type === 'arc' && en.center && en.radius > 0), circs = sel.filter(en => en.type === 'circle');
            const lineObjs = sel.filter(en => en.type === 'line' || (en.type === 'pline' && !en.closed && en.pts && en.pts.length >= 2));
            if (arcEnts.length >= 2) {
                const res = joinArcs(arcEnts, tol);
                if (res.length) {
                    saveHistory();
                    const rm = new Set(); res.forEach(r => r.srcs.forEach(x => rm.add(x)));
                    entities = entities.filter(x => !rm.has(x));
                    res.forEach(r => entities.push(r.o)); arcDone = rm.size; arcOut = res.length;
                    arcNote = res.some(r => r.o.type === 'circle') ? ' (closed into a circle)' : '';
                    selectedIndices.clear(); lineObjs.forEach(x => { const k = entities.indexOf(x); if (k >= 0) selectedIndices.add(k); });
                }
            }
            if (!arcDone && lineObjs.length < 2) {
                if (arcEnts.length >= 2) { joinMsg('JOIN: these arcs cannot join (they need the same centre and radius, and must touch or overlap)', 'لا يمكن دمج هذه الأقواس: يجب أن يكون لها نفس المركز ونصف القطر وأن تتلامس'); enterSelectMode(); return; }
                if (circs.length) { joinMsg('JOIN: circles cannot be joined', 'لا يمكن دمج الدوائر'); enterSelectMode(); return; }
                if (arcEnts.length === 1 && lineObjs.length >= 1) { joinMsg('JOIN: an arc cannot join a line or polyline here', 'لا يمكن دمج قوس مع خط'); enterSelectMode(); return; }
                if (arcEnts.length === 1) { joinMsg('JOIN: select 2 or more arcs on the same circle', 'اختر قوسين أو أكثر على نفس الدائرة'); enterSelectMode(); return; }
            }
        }
        if (arcDone && selectedIndices.size < 2) { selectedIndices.clear(); enterSelectMode(); joinMsg('JOIN DONE: ' + arcDone + ' arc(s) into ' + arcOut + ' arc(s)' + arcNote, 'تم دمج الأقواس'); render(); return; }
        const same = (a, b) => Math.hypot(a.e - b.e, a.n - b.n) <= tol;
        const P = q => ({ e: q.e, n: q.n, z: q.z || 0 });
        let ch = [];
        [...selectedIndices].sort((a, b) => a - b).forEach(i => {
            const en = entities.at(i); if (!en) return;
            if (en.type === 'line') ch.push({ pts: [P(en.p1), P(en.p2)], idx: [i], src: en });
            else if (en.type === 'pline' && !en.closed && en.pts && en.pts.length >= 2) ch.push({ pts: en.pts.map(P), idx: [i], src: en });
        });
        if (ch.length < 2) { enterSelectMode(); cmdPrompt.innerText = 'JOIN: select 2 or more lines / open polylines'; return; }
        /* v3540 (owner 20 Dec: Join after Select All never came back): the merge was a full pairwise scan repeated after
           every single join - quadratic per pass, and up to one pass per chain - so a 25,000 item selection froze the app.
           The same joins are now found through a map from an endpoint (rounded to the join tolerance) to the chains that
           touch it, so each chain is walked once. Two and three item joins give exactly the same result and messages. */
        {
            const _ek = q => Math.round(q.e / tol) + '|' + Math.round(q.n / tol);
            const _by = new Map();
            for (let i = 0; i < ch.length; i++) {
                const c = ch[i];
                const k1 = _ek(c.pts[0]), k2 = _ek(c.pts[c.pts.length - 1]);
                if (!_by.has(k1)) _by.set(k1, []);
                _by.get(k1).push(i);
                if (k2 !== k1) { if (!_by.has(k2)) _by.set(k2, []); _by.get(k2).push(i); }
                else _by.get(k1).push(i);
            }
            const _used = new Uint8Array(ch.length), _out = [];
            for (let i = 0; i < ch.length; i++) {
                if (_used[i]) continue;
                _used[i] = 1;
                let pts = ch[i].pts.slice(), idx = ch[i].idx.slice(), src = ch[i].src, grew = true;
                while (grew) {
                    grew = false;
                    for (let end = 0; end < 2 && !grew; end++) {
                        const p = end === 0 ? pts[pts.length - 1] : pts[0];
                        const cands = _by.get(_ek(p)) || [];
                        for (let t = 0; t < cands.length; t++) {
                            const j = cands[t];
                            if (_used[j]) continue;
                            const B = ch[j], bs = B.pts[0], be = B.pts[B.pts.length - 1];
                            let np = null;
                            if (end === 0 && same(p, bs)) np = pts.concat(B.pts.slice(1));
                            else if (end === 0 && same(p, be)) np = pts.concat(B.pts.slice(0, -1).reverse());
                            else if (end === 1 && same(p, be)) np = B.pts.concat(pts.slice(1));
                            else if (end === 1 && same(p, bs)) np = B.pts.slice().reverse().concat(pts.slice(1));
                            if (np) { pts = np; idx = idx.concat(B.idx); _used[j] = 1; grew = true; break; }
                        }
                    }
                }
                _out.push({ pts, idx, src });
            }
            ch = _out;
        }
        const joined = ch.filter(c => c.idx.length > 1);
        if (!joined.length) { let gap=Infinity;for(let a=0;a<ch.length;a++)for(let b=a+1;b<ch.length;b++)for(const p of [ch[a].pts[0],ch[a].pts[ch[a].pts.length-1]])for(const q of [ch[b].pts[0],ch[b].pts[ch[b].pts.length-1]])gap=Math.min(gap,Math.hypot(p.e-q.e,p.n-q.n)*uf);enterSelectMode();joinMsg('JOIN: nothing joined. Nearest endpoint gap '+(Number.isFinite(gap)?gap.toPrecision(8):'?')+' m; tolerance '+(tol*uf)+' m. Close the gap first, then join. No geometry changed.','لم يتم الدمج. أقرب فرق '+(Number.isFinite(gap)?gap.toPrecision(8):'?')+' م، السماحية '+(tol*uf)+' م. اقفل الفجوة الأول قبل الدمج. لم يتغير شيء.');return; }
        saveHistory();
        const rm = new Set(); let used = 0;
        const out = joined.map(c => {
            c.idx.forEach(i => rm.add(i)); used += c.idx.length;
            const o = JSON.parse(JSON.stringify(c.src)); delete o.p1; delete o.p2; o.type = 'pline';
            let pts = c.pts, closed = false;
            if (pts.length >= 4 && same(pts[0], pts[pts.length - 1])) { pts = pts.slice(0, -1); closed = true; }
            o.pts = pts; o.closed = closed; return o;
        });
        [...rm].sort((a, b) => b - a).forEach(i => entities.splice(i, 1));
        out.forEach(o => entities.push(o));
        selectedIndices.clear();
        enterSelectMode(); if (arcDone) joinMsg('JOIN DONE: ' + arcDone + ' arc(s) into ' + arcOut + ' arc(s)' + arcNote + ' and ' + used + ' line item(s) into ' + out.length + ' polyline(s)', 'تم الدمج'); else joinMsg('JOIN DONE: ' + used + ' item(s) into ' + out.length + ' polyline(s)', 'تم دمج ' + used + ' عنصر في ' + out.length + ' خط متعدد');
        render();
    }
    window.SC_joinCmd = function () {
        if (selectedIndices.size === 0) { window.SC_pendingOp = { run: runJoin, collect: true }; enterSelectMode('JOIN: tap the lines / polylines to join (2 or more), then tap FINISH - continues by itself', { window: true }); return; }
        if (selectedIndices.size === 1) { window.SC_pendingOp = { run: runJoin, collect: true }; enterSelectMode('JOIN: 1 selected - tap at least one more, then tap FINISH - continues by itself', { window: true }); contPending(); return; }
        window.SC_pendingOp = null; runJoin();
    };
    // The command chosen before any selection continues by itself once something is selected.
    function joinFinishWire(on) {
        if (typeof btnFinish === 'undefined' || !btnFinish) return;
        if (on) {
            if (!btnFinish.__joinPrev) { btnFinish.__joinPrev = btnFinish.onclick || null; btnFinish.onclick = () => { const f = btnFinish.__joinPrev; btnFinish.__joinPrev = null; btnFinish.onclick = f; btnFinish.style.display = 'none'; window.SC_pendingOp = null; runJoin(); }; }
            btnFinish.style.display = 'inline-block';
        } else if (btnFinish.__joinPrev) { const f = btnFinish.__joinPrev; btnFinish.__joinPrev = null; btnFinish.onclick = f; btnFinish.style.display = 'none'; }
    }
    function contPending() {
        const po = window.SC_pendingOp; if (!po || selectedIndices.size === 0) return false;
        if (po.collect) {
            const joinable = [...selectedIndices].filter(i => { const en = entities.at(i); return en && (en.type === 'line' || en.type === 'arc' || (en.type === 'pline' && !en.closed)); }).length, skipped = selectedIndices.size - joinable;
            if (selectedIndices.size >= 2) { joinFinishWire(true); cmdPrompt.innerText = window.SC_one('دمج: تم اختيار ' + selectedIndices.size + (skipped ? ' (' + skipped + ' لا يمكن دمجها: دوائر / أشكال مغلقة)' : '') + ' - اضغط المزيد أو اضغط إنهاء', 'JOIN: ' + selectedIndices.size + ' selected' + (skipped ? ' (' + skipped + ' cannot be joined: circles / closed shapes)' : '') + ' - tap more or tap FINISH'); }
            else { joinFinishWire(false); cmdPrompt.innerText = 'JOIN: 1 selected - tap at least one more line / polyline'; }
            return true;
        }
        window.SC_pendingOp = null; if (po.run) setTimeout(po.run, 0); else armTwoTap(po.tool, po.msg); return true;
    }
    function armTwoTap(tool, msg) {
        hideQuickMenu();
        activateTool(tool, msg);
    }
    toolHandlers.set('selMove', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'MOVE: tap DESTINATION point'; return; }
        const de = stepPoints.at(1).e - stepPoints.at(0).e, dn = stepPoints.at(1).n - stepPoints.at(0).n;
        saveHistory();
        let hidM = 0;
        selectedIndices.forEach(i => { const ent = entities.at(i); if (!ent) return; if (!window.SC_entVisible(ent)) { hidM++; return; } if (window.SC_cow) window.SC_cow(i); translateEntity(ent, de, dn); }); // v3556: copy-on-write before the move
        stepPoints = new Array();
        cmdPrompt.innerText = 'MOVED ' + (selectedIndices.size - hidM) + ' ITEM(S)' + (hidM ? ' (' + hidM + ' hidden kept)' : '');
        enterSelectMode();
    });
    // v89: COPY is multiple like AutoCAD: base point once, then every tap places another copy until Esc/Enter/Cancel.
    let copyN = 0;
    // v274: a copy or mirror of a point must never carry the original's ID (reports and exports would hold two points with one number).
    // Numeric IDs: highest numeric ID + 1. Other IDs: the original ID + "-2", "-3", ... (first one not used).
    window.SC_uniqPointId = function (c) {
        if (!c || c.type !== 'point' || c.id == null) return c;
        const used = new Set(), pts = entities.filter(x => x && x.type === 'point');
        pts.forEach(x => used.add(String(x.id)));
        const id0 = String(c.id);
        if (!used.has(id0)) return c;
        if (/^\d+$/.test(id0)) { let mx = 0; pts.forEach(x => { const t = String(x.id); if (/^\d+$/.test(t)) mx = Math.max(mx, parseInt(t, 10)); }); c.id = String(mx + 1); return c; }
        let k = 2; while (used.has(id0 + '-' + k)) k++; c.id = id0 + '-' + k; return c;
    };
    toolHandlers.set('selCopy', pt => {
        if (!needSelection()) return;
        if (stepPoints.length === 0) { copyN = 0; window.SC_copyPlaced = 0; stepPoints.push({ e: pt.e, n: pt.n }); btnFinish.style.display = 'inline-block'; cmdPrompt.innerText = 'COPY: tap DESTINATION (Esc / Finish to end)'; return; }
        const b0 = stepPoints.at(0);
        const de = pt.e - b0.e, dn = pt.n - b0.n;
        saveHistory();
        const gmap = {};
        [...selectedIndices].forEach(i => {
            const ent = entities.at(i);
            if (!ent || !window.SC_entVisible(ent)) return;
            const c = JSON.parse(JSON.stringify(ent));
            if (c.grp) { if (!gmap[c.grp]) gmap[c.grp] = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); c.grp = gmap[c.grp]; }
            translateEntity(c, de, dn);
            window.SC_uniqPointId(c);
            entities.push(c);
        });
        copyN++;
        window.SC_copyPlaced = (window.SC_copyPlaced || 0) + 1; // v3563: one Undo after a copy must undo the copy itself
        cmdPrompt.innerText = window.SC_one('تم: نسخة #' + copyN + ' في مكانها. اضغط الوجهة التالية (Esc / إنهاء للانتهاء)', 'COPY #' + copyN + ' placed. Tap next DESTINATION (Esc / Finish to end)');
        render();
    });
    toolHandlers.set('selCopy_finish', () => { stepPoints = new Array(); window.SC_copyPlaced = 0; const _end = 'COPY ended: ' + copyN + ' copy(ies)'; enterSelectMode(); cmdPrompt.innerText = _end; }); // v3557: the result line is written AFTER the return to select mode, so the PAN hint no longer replaces it (the text itself is unchanged)

    // ---------- rotate / mirror / scale on selection ----------
    // Same model as FastView 6.2.5/6.2.6 and AutoCAD mobile MODIFY: select first,
    // then the command, then base/reference points. All undoable, all end in SELECT.
    function eachSelEnt(fn) {
        let n = 0;
        [...selectedIndices].forEach(i => { const e = entities.at(i); if (e && window.SC_entVisible(e)) { if (window.SC_cow) window.SC_cow(i); fn(e); n++; } }); // v3556: copy-on-write, so Undo restores a rotate / scale
        return n;
    }
    function hidSelCount() {
        let h = 0;
        selectedIndices.forEach(i => { const e = entities.at(i); if (e && !window.SC_entVisible(e)) h++; });
        return h;
    }
    const hidSuffix = h => h ? ' (' + h + ' hidden kept)' : '';
    function rotPt(p, b, cosA, sinA) {
        const de = p.e - b.e, dn = p.n - b.n;
        p.e = b.e + de * cosA - dn * sinA;
        p.n = b.n + de * sinA + dn * cosA;
    }
    function rotateEntity(ent, base, angRad) {
        const c = Math.cos(angRad), s = Math.sin(angRad);
        const doP = p => { if (p && typeof p.e === 'number') rotPt(p, base, c, s); };
        if (ent.type === 'point' || ent.type === 'text') doP(ent);
        if (ent.p1) doP(ent.p1);
        if (ent.p2) doP(ent.p2);
        if (ent.center) doP(ent.center);
        if (ent.pts) ent.pts.forEach(doP);
        if (ent.type === 'arc') { ent.startAngle -= angRad; ent.endAngle -= angRad; } // stored arc angles are y-flipped
        if (ent.type === 'text') ent.angle = (ent.angle || 0) + angRad;
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548
    }
    function mirrorEntity(ent, a, b) {
        // reflect across the line a-b
        const dx = b.e - a.e, dy = b.n - a.n, L2 = dx * dx + dy * dy;
        if (SC_tol.below(L2, SC_tol.M.TINY)) { cmdPrompt.innerText = 'MIRROR: the two axis points are the same, so there is no mirror line. Nothing mirrored'; return; }
        const lineAng = Math.atan2(dy, dx);
        const doP = p => {
            if (!p || typeof p.e !== 'number') return;
            const t = ((p.e - a.e) * dx + (p.n - a.n) * dy) / L2;
            const fx = a.e + t * dx, fy = a.n + t * dy;
            p.e = 2 * fx - p.e;
            p.n = 2 * fy - p.n;
        };
        if (ent.type === 'point' || ent.type === 'text') doP(ent);
        if (ent.p1) doP(ent.p1);
        if (ent.p2) doP(ent.p2);
        if (ent.center) doP(ent.center);
        if (ent.pts) ent.pts.forEach(doP);
        if (ent.type === 'arc') {
            // stored angles are y-flipped: s' = -2*lineAng - s; the sweep reverses, so start and end swap and the ccw flag stays
            const s1 = -2 * lineAng - ent.startAngle, e1 = -2 * lineAng - ent.endAngle;
            ent.startAngle = e1; ent.endAngle = s1;
        }
        // v273 (Main 09:47): a mirrored label kept its old rotation (0.5 stayed 0.5). The angle reflects across the
        // mirror line: ang' = 2*lineAng - ang, so a mirror about the E axis turns 0.5 into -0.5.
        if (ent.type === 'text' && typeof ent.angle === 'number') ent.angle = 2 * lineAng - ent.angle;
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548
        // vertex order is preserved on purpose (AutoCAD MIRROR keeps the sequence: station/azimuth direction must survive)

    }
    function scaleEntity(ent, base, f) {
        const doP = p => {
            if (!p || typeof p.e !== 'number') return;
            p.e = base.e + (p.e - base.e) * f;
            p.n = base.n + (p.n - base.n) * f;
        };
        if (ent.type === 'point' || ent.type === 'text') { doP(ent); if (ent.type === 'text' && typeof ent.h === 'number') ent.h *= f; } // v266: a 2D scale never touches Z - a point keeps its RL like every other entity (before, a point's Z was multiplied by the scale factor while lines kept theirs)
        if (ent.p1) doP(ent.p1);
        if (ent.p2) doP(ent.p2);
        if (ent.center) doP(ent.center);
        if (ent.pts) ent.pts.forEach(doP);
        if ((ent.type === 'circle' || ent.type === 'arc') && typeof ent.radius === 'number') ent.radius *= f;
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548
    }
    function needSelection() {
        if (selectedIndices.size > 0) return true;
        cmdPrompt.innerText = 'Select items first (tap or drag a window), then the command';
        enterSelectMode();
        return false;
    }
    const azOf = (a, b) => Math.atan2(b.n - a.n, b.e - a.e); // math angle from East, CCW

    toolHandlers.set('selRotate', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تدوير [٢/٣]: اضغط نقطة الاتجاه المرجعي' : 'ROTATE [2/3]: tap REFERENCE direction point'); return; }
        if (stepPoints.length === 2) { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تدوير [٣/٣]: اضغط نقطة الاتجاه الجديد' : 'ROTATE [3/3]: tap NEW direction point'); return; }
        const b = stepPoints.at(0), r1 = stepPoints.at(1), r2 = stepPoints.at(2);
        const ang = azOf(b, r2) - azOf(b, r1);
        saveHistory();
        const nRot = eachSelEnt(e => rotateEntity(e, b, ang));
        const deg = (ang * 180 / Math.PI).toFixed(2);
        stepPoints = new Array();
        cmdPrompt.innerText = 'ROTATED ' + nRot + ' ITEM(S) by ' + deg + '\u00B0' + hidSuffix(hidSelCount());
        render();
        enterSelectMode();
    });

    toolHandlers.set('selMirror', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'انعكاس [٢/٢]: اضغط نقطة محور الانعكاس الثانية' : 'MIRROR [2/2]: tap 2ND mirror-line point'); return; }
        const a = stepPoints.at(0), b = stepPoints.at(1);
        // v274 (Main 15:23): the same point twice used to push an exact duplicate of every selected item, silently
        { const ax = b.e - a.e, an = b.n - a.n; if (SC_tol.below(ax * ax + an * an, SC_tol.M.TINY)) { stepPoints = new Array(); cmdPrompt.innerText = 'MIRROR: the two axis points are the same, so there is no mirror line. Nothing mirrored'; return; } }
        saveHistory();
        const fresh = new Set();
        [...selectedIndices].forEach(i => {
            const ent = entities.at(i);
            if (!ent || !window.SC_entVisible(ent)) return;
            const c = JSON.parse(JSON.stringify(ent));
            mirrorEntity(c, a, b);
            window.SC_uniqPointId(c);
            fresh.add(entities.length);
            entities.push(c);
        });
        const hidMir = hidSelCount();
        selectedIndices.clear();
        fresh.forEach(i => selectedIndices.add(i));
        stepPoints = new Array();
        cmdPrompt.innerText = 'MIRRORED ' + fresh.size + ' ITEM(S) (originals kept)' + hidSuffix(hidMir);
        render();
        enterSelectMode();
    });

    toolHandlers.set('selScale', pt => {
        if (!needSelection()) return;
        stepPoints.push({ e: pt.e, n: pt.n });
        if (stepPoints.length === 1) { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تغيير المقياس [٢/٣]: اضغط نقطة الطول المرجعي' : 'SCALE [2/3]: tap REFERENCE length point'); return; }
        if (stepPoints.length === 2) { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تغيير المقياس [٣/٣]: اضغط نقطة الطول الجديد' : 'SCALE [3/3]: tap NEW length point'); return; }
        const b = stepPoints.at(0), r1 = stepPoints.at(1), r2 = stepPoints.at(2);
        const d1 = Math.hypot(r1.e - b.e, r1.n - b.n), d2 = Math.hypot(r2.e - b.e, r2.n - b.n);
        if (SC_tol.below(d1, SC_tol.M.POINT)) { cmdPrompt.innerText = 'SCALE: reference length is zero, cancelled'; stepPoints = new Array(); enterSelectMode(); return; }
        if (SC_tol.below(d2, SC_tol.M.TINY)) { cmdPrompt.innerText = 'SCALE: new length is zero, cancelled'; stepPoints = new Array(); enterSelectMode(); return; }
        const f = d2 / d1;
        saveHistory();
        const nScl = eachSelEnt(e => scaleEntity(e, b, f));
        stepPoints = new Array();
        const sm = 'SCALED ' + nScl + ' ITEM(S) x' + f.toFixed(4) + hidSuffix(hidSelCount());
        render();
        enterSelectMode(sm);
    });

    // ---------- tap = pick, drag = window ----------
    // NOTE: on the canvas element itself, listeners fire in registration order
    // (capture flag ignored at target), so these run AFTER core's handlers.
    // pendingRect is therefore maintained during MOVE (ready before touchend),
    // and the 'select' tool handler consumes it when core's touchend fires.
    let downClient = null, dragRect = null, pendingRect = null, lastTapClient = null;
    let slopPx = 10; // v262 (Main 17:53): touch slop. A drag beyond it is a window/crossing, not a tap (5 px with a mouse).
    let twoFingerMid = null;
    let lpTimer = null, lpFired = false, lastUp = null;
    /* v3963 (speed, no behaviour change): the pick taken on touch-down is kept and reused by the select handler
       below. Both asked the same question at the same point, so a tap paid for two full passes over 51,807 items. */
    let tapHit = null;
    // Long-press (AutoCAD right-click equivalent) = context menu
    let ctx2 = null;
    function showCtxMenu(x, y) {
        hideQuickMenu();
        if (!ctx2) {
            ctx2 = document.createElement('div');
            ctx2.id = 'scCtxMenu';
            ctx2.style.cssText = 'position:fixed;z-index:40;display:none;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 4px 14px rgba(0,0,0,.6);max-width:92vw;';
            document.body.appendChild(ctx2);
            document.addEventListener('touchstart', ev => { if (ctx2.style.display !== 'none' && !ctx2.contains(ev.target)) ctx2.style.display = 'none'; }, true);
        }
        const last = window.SC_lastCmd ? window.SC_lastCmd.title : null;
        ctx2.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            (last ? '<button class="sc-chip" data-a="rep">↵ Repeat ' + String(last).replace(/[<>&]/g, '') + '</button>' : '') +
            '<button class="sc-chip" data-a="fit">⤢ Zoom Extents</button>' +
            '<button class="sc-chip" data-a="all">☑ Select All</button>' +
            '<button class="sc-chip" data-a="clr">✕ Clear Selection</button></div>';
        ctx2.style.display = 'block';
        const w = ctx2.offsetWidth, h = ctx2.offsetHeight;
        ctx2.style.left = Math.max(4, Math.min(innerWidth - w - 4, x - w / 2)) + 'px';
        ctx2.style.top = Math.max(4, Math.min(innerHeight - h - 4, y - h - 10)) + 'px';
        const q = a => ctx2.querySelector('[data-a="' + a + '"]');
        const close = () => { ctx2.style.display = 'none'; };
        if (q('rep')) q('rep').onclick = () => { close(); repeatLast(); };
        q('fit').onclick = () => { close(); zoomExtents(); render(); };
        q('all').onclick = () => { close(); entities.forEach((e, i) => { if (window.SC_entVisible(e)) selectedIndices.add(i); }); cmdPrompt.innerText = selectedIndices.size + ' selected'; render(); };
        q('clr').onclick = () => { close(); selectedIndices.clear(); hideQuickMenu(); render(); };
    }
    function repeatLast() {
        if (window.SC_lastCmd && typeof window.SC_lastCmd.run === 'function') { cmdPrompt.innerText = 'REPEAT: ' + window.SC_lastCmd.title; window.SC_lastCmd.run(); }
        else cmdPrompt.innerText = 'NO PREVIOUS COMMAND';
    }
    // Hardware keyboard (when present): Enter/Space = repeat last command, Esc = cancel
    window.addEventListener('keydown', ev => {
        const tg = ev.target && ev.target.tagName;
        if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
        const m = document.getElementById('universalModal');
        if (m && m.style.display === 'block') return;
        if (document.body.classList.contains('sc-home-on')) return;
        /* v3829 (Main 24 Dec, the one gap the measured select cycle left: Ctrl+A did nothing). A keyboard shortcut only -
           no button, no strip, no pixel: it does exactly what the quick menu's Select All chip does. */
        if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'a' || ev.key === 'A')) {
            ev.preventDefault();
            entities.forEach((e, i) => { if (window.SC_entVisible(e)) selectedIndices.add(i); });
            refreshCount(); cmdPrompt.innerText = selectedIndices.size + ' selected'; render();
            return;
        }
        if (ev.key === 'Escape') { selectedIndices.clear(); hideQuickMenu(); if (ctx2) ctx2.style.display = 'none'; if (typeof setPanMode === 'function') setPanMode(); render(); }
        else if (ev.key === 'Enter' || ev.key === ' ') { if (ev.__scE) return; if (activeTool === 'select' || activeTool === 'pan') { ev.preventDefault(); repeatLast(); } }
    });

    function onDown(x, y) {
        if (activeTool !== 'select') return;
        downClient = { x, y };
        lastTapClient = { x, y };
        dragRect = null;
        clearTimeout(lpTimer);
        { // v128: holding a finger ~3 s on an element selects it (any type); holding on empty space still opens the context menu after 0.6 s
            let hitIdx = -1, hitW = null; try { hitW = screenToWorld(x, y); hitIdx = findEntityAt(hitW); } catch (_) { }
            tapHit = hitW ? { e: hitW.e, n: hitW.n, sc: scale, idx: hitIdx, ent: hitIdx !== -1 ? entities[hitIdx] : null, arr: entities } : null;
            if (hitIdx !== -1) lpTimer = setTimeout(() => { if (downClient && !dragRect) { window.SC_skipTap = true; lpFired = true; selectedIndices.add(hitIdx); const en = entities[hitIdx]; cmdPrompt.innerText = 'SELECTED (hold): ' + ((en && (en.text || en.id)) || (en && en.type.toUpperCase())) + ' (' + selectedIndices.size + ' selected)'; showQuickMenu(downClient.x, downClient.y); render(); } }, 3000);
            else lpTimer = setTimeout(() => { if (downClient && !dragRect) { window.SC_skipTap = true; lpFired = true; showCtxMenu(downClient.x, downClient.y); } }, 600);
        }
    }
    function onMove(x, y) {
        if (window.SC_gripDragActive) return; // precision grip drag owns this gesture (js/precise.js)
        if (activeTool !== 'select' || !downClient) return;
        if (Math.hypot(x - downClient.x, y - downClient.y) > slopPx) clearTimeout(lpTimer);
        if (window.SC_dragMode === 'pan' || window.SC_panOn) return; // one-finger drag pans (js/pan.js)
        lastTapClient = { x, y };
        if (!dragRect && Math.hypot(x - downClient.x, y - downClient.y) > slopPx) clearTimeout(lpTimer);
        if (!dragRect && Math.hypot(x - downClient.x, y - downClient.y) > slopPx) {
            dragRect = { x0: downClient.x, y0: downClient.y, x1: x, y1: y };
            followGps = false; // user is interacting with the map directly
        }
        if (dragRect) {
            dragRect.x1 = x; dragRect.y1 = y;
            pendingRect = { x0: dragRect.x0, y0: dragRect.y0, x1: x, y1: y };
            /* v3647: while a selection rectangle is being dragged the frame is a cached blit plus the rectangle, so the
               crosshair/snap pass in b1 must not also redraw the whole board on the same move (it did: one full frame of
               51,807 items per finger move, ~25-30 ms, which is the dropped frame). */
            window.SC_rectDrag = 1;
            if (!(window.SC_selRectBlit && window.SC_selRectBlit())) render();
        }
    }
    function onUp() {
        window.SC_rectDrag = 0;
        clearTimeout(lpTimer);
        if (lpFired) { lpFired = false; downClient = null; dragRect = null; pendingRect = null; return; }
        // double-tap on empty space = Zoom Extents
        if (activeTool === 'select' && downClient && !dragRect) {
            const now = Date.now();
            if (lastUp && now - lastUp.t < 320 && Math.hypot(downClient.x - lastUp.x, downClient.y - lastUp.y) < 30) {
                const w = screenToWorld(downClient.x, downClient.y);
                if (findEntityAt(w) === -1) { zoomExtents(); selectedIndices.clear(); hideQuickMenu(); render(); }
                lastUp = null;
            } else lastUp = { t: now, x: downClient.x, y: downClient.y };
        }
        const hadRect = !!dragRect;
        downClient = null;
        dragRect = null;
        pendingRect = null; // already consumed by the select handler if it applied
        // the selection rectangle disappears the moment the finger lifts, even when it selected nothing
        if (hadRect) { try { render(); } catch (e) {} setTimeout(() => { try { render(); } catch (e) {} }, 0); }
    }

    canvas.addEventListener('touchstart', e => {
        hideQuickMenu();
        if (e.touches.length === 2) {
            const t0 = e.touches.item(0), t1 = e.touches.item(1);
            twoFingerMid = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
            downClient = null; dragRect = null; pendingRect = null;
        } else if (e.touches.length === 1) {
            const t = e.touches.item(0);
            slopPx = 10; onDown(t.clientX, t.clientY);
        }
    });
    canvas.addEventListener('touchmove', e => {
        if (e.touches.length === 2 && twoFingerMid) {
            const t0 = e.touches.item(0), t1 = e.touches.item(1);
            const mid = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
            offsetX += (mid.x - twoFingerMid.x);
            offsetY += (mid.y - twoFingerMid.y);
            twoFingerMid = mid;
            followGps = false; // manual pan breaks follow mode
            /* v3823 (Main 24 Dec, measured: select + two fingers drew 23,914 canvas ops per frame against 1,200 in pan):
               a two-finger gesture never redraws the whole board. A pinch is already on screen through the compositor
               transform the pinch handler applies, and a two-finger translate is a blit of the cached frame. The full
               frame follows from the settle scheduler in b1 once the fingers stop. */
            if (window.SC_panBlit) { try { window.SC_panBlit(); } catch (_) { render(); } }
            else render();
        } else if (e.touches.length === 1) {
            const t = e.touches.item(0);
            onMove(t.clientX, t.clientY);
        }
    });
    canvas.addEventListener('touchend', e => {
        if (e.touches.length < 2) twoFingerMid = null;
        onUp();
        /* v3845 (Main, measured): the strip's tick is run right here, after onUp has committed the tap's selection, so the
           text is final on the next frame instead of waiting for the 250 ms interval. Same text, same size, same place. */
        try { if (window.__scSelTick) window.__scSelTick(); } catch (_) { }
    });
    // v300 (Main 07:40): a left drag with Pan lit belongs to the pan handler in js/core.js, not to window-select
    const _panning = () => !!window.SC_panOn || (typeof activeTool !== 'undefined' && activeTool === 'pan');
    canvas.addEventListener('mousedown', e => { if (Date.now() - lastTouchTime < 700) return; if (e.button === 0 && !_panning()) { hideQuickMenu(); slopPx = 5; onDown(e.clientX, e.clientY); } });
    canvas.addEventListener('mousemove', e => { if (Date.now() - lastTouchTime < 700) return; onMove(e.clientX, e.clientY); });
    canvas.addEventListener('mouseup', e => { if (Date.now() - lastTouchTime < 700) return; if (e.button === 0 && !_panning()) onUp(); });

    function entInsideRect(ent, w0, w1, crossing) {
        const pts = gripPoints(ent);
        if (!pts.length) return false;
        const e0 = Math.min(w0.e, w1.e), e1 = Math.max(w0.e, w1.e);
        const n0 = Math.min(w0.n, w1.n), n1 = Math.max(w0.n, w1.n);
        const inside = p => p.e >= e0 && p.e <= e1 && p.n >= n0 && p.n <= n1;
        if (crossing) {
            // Crossing (right-to-left drag, AutoCAD/FastView): anything TOUCHING the rect counts.
            if (pts.some(inside)) return true;
            // segment-vs-rect intersection for linear entities
            const segs = [];
            if (ent.type === 'line' || ent.type === 'leader') segs.push([ent.p1, ent.p2]);
            else if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) {
                for (let i = 0; i < ent.pts.length - 1; i++) segs.push([ent.pts.at(i), ent.pts.at(i + 1)]);
                if (ent.closed && ent.pts.length > 2) segs.push([ent.pts.at(-1), ent.pts.at(0)]);
            }
            const corners = [{ e: e0, n: n0 }, { e: e1, n: n0 }, { e: e1, n: n1 }, { e: e0, n: n1 }];
            const edges = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => [corners[a], corners[b]]);
            return segs.some(([a, b]) => edges.some(([c, d]) => segsCross(a, b, c, d)));
        }
        return pts.every(inside); // Window (left-to-right): fully contained only
    }
    function segsCross(a, b, c, d) {
        const o = (p, q, r) => (q.e - p.e) * (r.n - p.n) - (q.n - p.n) * (r.e - p.e);
        const o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b);
        return (o1 * o2 < 0) && (o3 * o4 < 0);
    }

    /* v3966: one guard for both pick calls in this handler. The same point, zoom, entities array and entity object
       mean the same answer, so the pick taken on touch-down is reused instead of scanning 51,807 items again. */
    const _pickCached = w => (tapHit && tapHit.e === w.e && tapHit.n === w.n && tapHit.sc === scale
        && tapHit.arr === entities && (tapHit.idx === -1 || entities[tapHit.idx] === tapHit.ent)) ? tapHit : null;
    /* v3967: the "smallest closed shape around the finger" scan walked every item (51,807) on every empty tap and
       cost 26.2 ms. Only a closed shape can contain the finger, and only one whose own box covers it can, so the
       closed shapes are indexed once per board version in a 64x64 grid of their boxes. The candidates are tested in
       their original order with the same rule (smallest area wins, ties go to the earlier item), so the item picked
       is exactly the one the full scan picked. */
    let _scClosed = null;
    function closedIndex() {
        const v = window.__scBoardVer || 0, n = entities.length;
        if (_scClosed && _scClosed.arr === entities && _scClosed.len === n && _scClosed.ver === v) return _scClosed;
        const list = []; let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
        for (let i = 0; i < n; i++) {
            const en = entities[i]; if (!en) continue;
            let x0, x1, y0, y1, area = -1;
            if (en.type === 'circle' && en.center && en.radius > 0) {
                const c = en.center, r = en.radius; x0 = c.e - r; x1 = c.e + r; y0 = c.n - r; y1 = c.n + r; area = Math.PI * r * r;
            } else if (en.type === 'pline' && en.closed && en.pts && en.pts.length >= 3) {
                const P = en.pts; let ar = 0, mne = Infinity, mxe = -Infinity, mnn = Infinity, mxn = -Infinity;
                for (let k = 0, j = P.length - 1; k < P.length; j = k++) {
                    const pk = P[k], pj = P[j];
                    ar += pj.e * pk.n - pk.e * pj.n;
                    if (pk.e < mne) mne = pk.e; if (pk.e > mxe) mxe = pk.e;
                    if (pk.n < mnn) mnn = pk.n; if (pk.n > mxn) mxn = pk.n;
                }
                x0 = mne; x1 = mxe; y0 = mnn; y1 = mxn; area = Math.abs(ar) / 2;
            } else continue;
            if (x0 < X0) X0 = x0; if (x1 > X1) X1 = x1; if (y0 < Y0) Y0 = y0; if (y1 > Y1) Y1 = y1;
            list.push({ i: i, en: en, x0: x0, x1: x1, y0: y0, y1: y1, area: area });
        }
        const G = 64, cw = Math.max((X1 - X0) / G, 1e-9), ch = Math.max((Y1 - Y0) / G, 1e-9), cells = new Map();
        for (let k = 0; k < list.length; k++) {
            const o = list[k];
            const a0 = Math.floor((o.x0 - X0) / cw), a1 = Math.floor((o.x1 - X0) / cw), b0 = Math.floor((o.y0 - Y0) / ch), b1 = Math.floor((o.y1 - Y0) / ch);
            if ((a1 - a0 + 1) * (b1 - b0 + 1) > 4000) { (cells.get('L') || cells.set('L', []).get('L')).push(k); continue; }
            for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const key = a * 1000 + b; (cells.get(key) || cells.set(key, []).get(key)).push(k); }
        }
        _scClosed = { arr: entities, len: n, ver: v, list: list, X0: X0, Y0: Y0, cw: cw, ch: ch, cells: cells };
        return _scClosed;
    }
    toolHandlers.set('select', pt => {
        // window selection (finger dragged a rectangle)
        if (pendingRect) {
            const w0 = screenToWorld(pendingRect.x0, pendingRect.y0);
            const w1 = screenToWorld(pendingRect.x1, pendingRect.y1);
            const crossing = pendingRect.x1 < pendingRect.x0; // right-to-left = crossing (AutoCAD/FastView)
            pendingRect = null;
            entities.forEach((ent, i) => { if (window.SC_entVisible(ent) && entInsideRect(ent, w0, w1, crossing)) selectedIndices.add(i); });
            cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? ((crossing ? '\u062a\u062d\u062f\u064a\u062f \u0628\u0639\u0628\u0648\u0631: ' : '\u062a\u062d\u062f\u064a\u062f \u0628\u0646\u0627\u0641\u0630\u0629: ') + selectedIndices.size + ' \u0639\u0646\u0635\u0631') : ((crossing ? 'CROSSING SELECT: ' : 'WINDOW SELECT: ') + selectedIndices.size + ' item(s)');
            if (selectedIndices.size > 0 && contPending()) { render(); return; }
            if (selectedIndices.size > 0 && lastTapClient) showQuickMenu(lastTapClient.x, lastTapClient.y);
            render();
            return;
        }
        // single tap pick (v128: at the FINGER, not at the 42 px crosshair offset used by drawing commands)
        let idx = -1;
        if (lastTapClient) {
            const wT = screenToWorld(lastTapClient.x, lastTapClient.y);
            const _c1 = _pickCached(wT); // v3963: same point and same zoom as the touch-down pick => same answer
            idx = _c1 ? _c1.idx : findEntityAt(wT);
        }
        if (idx === -1) { // fallback pick (the point the tap dispatch handed in); v3966: reused when it is the same point
            const _c2 = _pickCached(pt);
            idx = _c2 ? _c2.idx : findEntityAt(pt);
        }
        if (idx === -1 && lastTapClient) { // tap inside a closed shape (polygon / rectangle / circle) selects the smallest one that contains the finger
            const w = screenToWorld(lastTapClient.x, lastTapClient.y); let ba = Infinity;
            /* v3968: the index only pays on a big board. On a small one the scan was already ~1 ms and the index's
               one-time build made the tap slower, so a small board keeps the plain scan. */
            if (entities.length > 3000) {
            const IX = closedIndex(), cand = [];
            const _addC = arr => { if (arr) for (let k = 0; k < arr.length; k++) cand.push(IX.list[arr[k]]); };
            _addC(IX.cells.get('L'));
            _addC(IX.cells.get(Math.floor((w.e - IX.X0) / IX.cw) * 1000 + Math.floor((w.n - IX.Y0) / IX.ch)));
            cand.sort((u, v) => u.i - v.i);
            let _prev = -1;
            for (let q = 0; q < cand.length; q++) {
                const o = cand[q]; if (o.i === _prev) continue; _prev = o.i;
                const en = o.en;
                if (!window.SC_entVisible(en)) continue;
                if (w.e < o.x0 || w.e > o.x1 || w.n < o.y0 || w.n > o.y1) continue;
                let a2 = -1;
                if (en.type === 'circle') { if (Math.hypot(en.center.e - w.e, en.center.n - w.n) <= en.radius) a2 = o.area; }
                else { const P = en.pts; let ins = false; for (let k = 0, j = P.length - 1; k < P.length; j = k++) { if ((P[k].n > w.n) !== (P[j].n > w.n) && w.e < (P[j].e - P[k].e) * (w.n - P[k].n) / (P[j].n - P[k].n) + P[k].e) ins = !ins; } if (ins) a2 = o.area; }
                if (a2 >= 0 && a2 < ba) { ba = a2; idx = o.i; }
            }
            } else {
                entities.forEach((en, i) => {
                    if (!window.SC_entVisible(en)) return;
                    let a2 = -1;
                    if (en.type === 'circle' && en.center && en.radius > 0) { if (Math.hypot(en.center.e - w.e, en.center.n - w.n) <= en.radius) a2 = Math.PI * en.radius * en.radius; }
                    else if (en.type === 'pline' && en.closed && en.pts && en.pts.length >= 3) {
                        const P = en.pts; let ins = false, ar = 0;
                        for (let k = 0, j = P.length - 1; k < P.length; j = k++) { if ((P[k].n > w.n) !== (P[j].n > w.n) && w.e < (P[j].e - P[k].e) * (w.n - P[k].n) / (P[j].n - P[k].n) + P[k].e) ins = !ins; ar += P[j].e * P[k].n - P[k].e * P[j].n; }
                        if (ins) a2 = Math.abs(ar) / 2;
                    }
                    if (a2 >= 0 && a2 < ba) { ba = a2; idx = i; }
                });
            }
        }
        if (idx === -1) {
            selectedIndices.clear();
            joinFinishWire(false);
            hideQuickMenu();
            cmdPrompt.innerText = 'SELECT: nothing at tap (drag a window for many)';
            render();
            return;
        }
        // AutoCAD pick: each tap ADDS to the selection; tapping a selected item removes it (Shift-pick)
        const ent = entities.at(idx);
        if (selectedIndices.has(idx)) { selectedIndices.delete(idx); cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('\u062a\u0645 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631: ' + (ent.id || ent.type.toUpperCase()) + ' (' + selectedIndices.size + ' \u0639\u0646\u0635\u0631)') : ('DESELECTED: ' + (ent.id || ent.type.toUpperCase()) + ' (' + selectedIndices.size + ' selected)'); }
        else { selectedIndices.add(idx); cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('\u062a\u0645 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631: ' + (ent.id || ent.type.toUpperCase()) + ' (' + selectedIndices.size + ' \u0639\u0646\u0635\u0631)') : ('SELECTED: ' + (ent.id || ent.type.toUpperCase()) + ' (' + selectedIndices.size + ' selected)'); }
        if (selectedIndices.size === 0) { joinFinishWire(false); hideQuickMenu(); render(); return; }
        if (contPending()) { render(); return; }
        if (lastTapClient) showQuickMenu(lastTapClient.x, lastTapClient.y);
        render();
    });

    // ---------- render additions: window rect + grips ----------
    /* v3643 (speed only, no behaviour change): a rubber-band drag redrew all 51,807 items on every finger move
       (0.9 ms of drawing plus the whole frame) although the only thing that changes is the rectangle. The overlay
       below is now one function, so the drag can blit the cached base frame (0.1 ms) and draw just this overlay on
       top - the same pixels, because the cache holds exactly the base frame this overlay was drawn over. */
    function drawSelOverlay() {
        // grips on selected entities
        /* v3664 (owner 09:09, via Main): the selection was drawn as 8x8 SOLID yellow squares on every grip of every selected
           entity. A window selection over a big drawing therefore painted thousands of filled blocks over the geometry and
           the drawing looked deformed ("blocks of yellow"). A selection is now an OUTLINE only - never a filled area: a
           hollow 7x7 marker, and only for a small selection (AutoCAD shows grips for a handful, not for thousands). Nothing
           is filled, so the hatch and the lines stay visible. */
        ctx.fillStyle = 'transparent';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 1;
        if (selectedIndices.size <= 12) selectedIndices.forEach(idx => {
            const ent = entities.at(idx);
            (window.SC_gripsV2 && ent && ent.type !== 'point' && ent.type !== 'text' ? [] : gripPoints(ent)).forEach(p => {
                const s = worldToScreen(p.e, p.n);
                ctx.strokeRect(s.x - 3.5, s.y - 3.5, 7, 7);
            });
        });
        // window-selection rectangle: blue solid = window (left-to-right), green dashed = crossing (right-to-left), AutoCAD convention
        if (dragRect) {
            const crossing = dragRect.x1 < dragRect.x0;
            ctx.strokeStyle = crossing ? '#3fb950' : '#58a6ff';
            ctx.fillStyle = crossing ? 'rgba(63,185,80,0.10)' : 'rgba(88,166,255,0.12)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash(crossing ? [6, 4] : []);
            const x = Math.min(dragRect.x0, dragRect.x1), y = Math.min(dragRect.y0, dragRect.y1);
            const w = Math.abs(dragRect.x1 - dragRect.x0), h = Math.abs(dragRect.y1 - dragRect.y0);
            ctx.fillRect(x, y, w, h);
            ctx.strokeRect(x, y, w, h);
            ctx.setLineDash([]);
        }
    }
    const baseRenderTS = render;
    render = function () { baseRenderTS(); drawSelOverlay(); };
    /* blit the cached base frame and repaint only the overlay; false when there is no usable cache */
    window.SC_selRectBlit = function () {
        if (window.__scOffStale && window._scRecache) { try { window._scRecache(); } catch (_) { } }   /* v4127: refresh first */
        const o = window.__scOffCv;
        /* the cached frame is only usable at the view it was taken at: same scale AND same offset, otherwise the blit
           would show a picture shifted by the difference (measured: 34,795 pixels of a 411x937 canvas). */
        if (!o || !o.width || window.__scOffS !== scale || window.__scOffX !== offsetX || window.__scOffY !== offsetY) return false;
        try {
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(o, 0, 0);
            ctx.restore();
        } catch (_) { return false; }
        drawSelOverlay();
        return true;
    };

    // ---------- floating UNDO chip ----------
    let undoChip = null;
    function refreshUndoChip() {
        if (!undoChip) {
            undoChip = document.createElement('button');
            undoChip.id = 'scUndoChip';
            undoChip.innerText = '↺ UNDO';
            undoChip.style.cssText = 'position:fixed;right:84px;top:134px;z-index:19;display:none;padding:6px 11px;border-radius:20px;background:#161b22;border:1px solid #ffd54f;color:#ffd54f;font-size:12px;font-weight:bold;opacity:.9;box-shadow:0 3px 10px rgba(0,0,0,.5);';
            undoChip.onclick = () => { selectedIndices.clear(); hideQuickMenu(); undo(); refreshUndoChip(); };
            document.body.appendChild(undoChip);
            const rc = document.createElement('button'); rc.id = 'scRedoChip'; rc.innerText = 'REDO ↻';
            rc.style.cssText = undoChip.style.cssText; rc.style.left = 'auto'; rc.style.right = '8px';
            rc.onclick = () => { selectedIndices.clear(); hideQuickMenu(); redo(); refreshUndoChip(); cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? '\u062a\u0645\u062a \u0627\u0644\u0625\u0639\u0627\u062f\u0629' : 'REDO DONE'; };
            document.body.appendChild(rc);
        }
        { const tp = (window.SC_panelTop ? window.SC_panelTop + 80 : (window.SC_notesTop || 104) + 34) + 'px'; undoChip.style.top = tp; const r0 = document.getElementById('scRedoChip'); if (r0) r0.style.top = tp; }
        const rcb = document.getElementById('scRedoChip');
        if (rcb) rcb.style.display = (typeof redoStack !== 'undefined' && redoStack.length > 0) ? 'block' : 'none';
        /* v3957 (Main 27 Dec 04:22): the redo pill sat at right:8px, so on a 360-wide screen it ran 280..352 and lay over the
           dock column (buttons at 322..357): measured overlaps of 30x12 and 30x15 px, and the covered corner of each button
           took the tap instead of the button. The pill now stops 4 px left of the dock column, whatever the screen width and
           whatever the pill's own width is; its size, shape, colours, font, text and top stay exactly as they were. */
        try {
            if (rcb && rcb.style.display !== 'none') {
                let _lim = 0;
                const _dk = [].slice.call(document.querySelectorAll('.sc-dk')).filter(function (e) {
                    return e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
                });
                /* only the buttons that share the pill's own height band count - the top icon row is far above it and must not
                   push the pill into the middle of the board */
                const _cr0 = rcb.getBoundingClientRect();
                const _rightSide = _dk.filter(function (e) { const r = e.getBoundingClientRect();
                    return r.left > innerWidth * 0.5 && r.bottom > _cr0.top && r.top < _cr0.bottom; })
                    .map(function (e) { return e.getBoundingClientRect().left; });
                if (_rightSide.length) _lim = Math.min.apply(null, _rightSide) - 4;
                const _rp = _lim > 0 ? Math.max(8, Math.round(innerWidth - _lim)) : 8;
                if (String(rcb.style.right) !== _rp + 'px') rcb.style.right = _rp + 'px';
            }
        } catch (_) { }
        undoChip.style.display = 'none'; // v75: the floating UNDO pill is removed (Undo lives in the left column)
    }
    window.refreshUndoChipGlobal = refreshUndoChip;
    const origSaveH = window.saveHistory;
    window.saveHistory = function () { window.__scHist = (window.__scHist || 0) + 1; window.__scBoardVer = (window.__scBoardVer || 0) + 1; tapHit = null; /* v3963: the board is about to change, so a pick taken before it is no longer valid */ origSaveH(); refreshUndoChip(); };
    const origUndo = window.undo;
    window.__origRedo = redo;
    window.redo = function () { window.__scBoardVer = (window.__scBoardVer || 0) + 1; tapHit = null; window.__origRedo(); selectedIndices.clear(); hideQuickMenu(); refreshUndoChip(); };
    window.undo = function () { window.__scBoardVer = (window.__scBoardVer || 0) + 1; tapHit = null; origUndo(); selectedIndices.clear(); hideQuickMenu(); refreshUndoChip(); };

    // Arming ANY command hides the quick menu (it must never cover the canvas
    // while a command is picking points).
    const origActivateTS = window.activateTool;
    window.activateTool = function (tool, msg) {
        hideQuickMenu();
        origActivateTS(tool, msg);
    };

    // ---------- boot ----------
    window.addEventListener('load', () => {
        wrapCompletion();
        enterSelectMode();
        refreshUndoChip();
    });
    // board open (home hidden) -> Pan is the active tool
    { let homeWas = true, toolAtHome = null; setInterval(() => { const h = document.getElementById('scHome'); const vis = !!h && getComputedStyle(h).display !== 'none' && h.offsetHeight > 0; if (vis) toolAtHome = activeTool; if (homeWas && !vis) { /* a command picked right after the board opened stays armed; only a leftover tool is reset */ if (activeTool === toolAtHome || activeTool === 'pan') { try { enterSelectMode(); } catch (e) {} } } homeWas = vis; }, 300); }
    window.SC_dropTapHit = function () { window.__scBoardVer = (window.__scBoardVer || 0) + 1; tapHit = null; }; // v3963: anything that changes the board or what is pickable calls this
    window.SC_touchsel = { scaleEntity, rotateEntity, mirrorEntity, enterSelectMode, gripPoints, showQuickMenu, hideQuickMenu, refreshUndoChip: () => refreshUndoChip() };
})();

// ===== js/layout.js =====
// SurveyCAD Pro - movable board buttons. Additive.
// Free drag of: top row tabs, left light commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST.
// Positions saved per orientation. Settings > Layout: Lock layout (off = movable) and Reset layout.
(function () {
  const SEL = '#scTopbar .sc-tb, body.sc-dock .sc-dk, #scrPrec, .fab-container .fab-btn';
  const LK = 'sc_layout', LOCK = 'sc_layout_lock2'; // v77: layout is LOCKED by default; only an explicit '0' unlocks
  const orient = () => (innerWidth > innerHeight ? 'l' : 'p');
  try { if (localStorage.getItem('sc_layout_ver') !== '69') { localStorage.removeItem(LK); localStorage.setItem('sc_layout_ver', '69'); } } catch (e) {} // v69: Mando's arrangement is the new default
  const load = () => { try { return JSON.parse(localStorage.getItem(LK) || '{}'); } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(LK, JSON.stringify(o)); } catch (e) {} };
  const locked = () => localStorage.getItem(LOCK) !== '0';
  // v274 (Main 15:35): same key as sketchlayout.js - a dock button is keyed on its own class, never on its visible label, so a
  // position saved in English is found in Arabic and the other way round. An older label key is still read (savedFor).
  const _fabIx3 = el => { try { return [...document.querySelectorAll('.fab-container .fab-btn')].indexOf(el); } catch (e) { return -1; } };
  const keyOf = el => el.id || (el.classList.contains('fab-btn') && _fabIx3(el) >= 0 ? 'fab' + _fabIx3(el) : (el.classList.contains('sc-dk') ? (el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.')) : (el.className.toString().replace(/\s+/g, '.') + ':' + (el.innerText || '').trim().slice(0, 12))));
  const savedFor = (L, el) => { const k = keyOf(el); if (L[k]) return L[k]; if (el.classList && el.classList.contains('sc-dk') && el.dataset.i == null) { const pre = el.className.toString().replace(/\s+/g, '.') + ':'; for (const kk in L) if (kk.indexOf(pre) === 0) return L[kk]; } return null; };
  const park = (el, x, y, w0, h0, yOnly) => {
    /* v3624 (Main 21:06, Mando: DIST and ID POINT missing from his phone): a saved entry written by an older build is an
       object ({x,y,w,h}), while this pass reads fractions (v[0], v[1]). Reading v[0] off an object gave undefined, so
       park() wrote left:NaNpx / top:NaNpx - the browser drops an invalid value and the button stayed at left:0, outside
       the column. Non-finite coordinates are refused here, so the default placement stands. */
    if (!isFinite(x) || !isFinite(y)) return null;
    const w = w0 || el.offsetWidth, h = h0 || el.offsetHeight;
    const cw = w || 44, ch = h || 44; // a hidden button reports 0x0: clamp with the 44 px minimum, never freeze width:0
    x = Math.max(0, Math.min(innerWidth - cw, x)); y = Math.max(0, Math.min(innerHeight - ch, y));
    el.style.setProperty('position', 'fixed', 'important');
    if (!yOnly) el.style.setProperty('left', x + 'px', 'important');
    el.style.setProperty('top', y + 'px', 'important');
    el.style.setProperty('right', 'auto', 'important'); el.style.setProperty('bottom', 'auto', 'important');
    if (w > 0) el.style.setProperty('width', w + 'px', 'important');
    if (h > 0) el.style.setProperty('height', h + 'px', 'important'); // v274 (Main 16:53): the dock height too - a parked Area came back 55 px tall against 44 in the dock el.style.setProperty('z-index', '75', 'important');
    el.style.setProperty('margin', '0', 'important');
    el.dataset.scParked = '1'; // v274 (Main 16:55): parked once; a second pass would read the parked 50x55 and re-freeze it
    return [x / innerWidth, y / innerHeight];
  };
  const unpark = el => ['position', 'left', 'top', 'right', 'bottom', 'width', 'z-index', 'margin'].forEach(p => el.style.removeProperty(p));
  // v274 (Main 16:50): the dock buttons are display:none while Home is open, so at 1500/4000 ms they have no size yet and
  // the restore used to freeze them at width:0px (Home came back 4 px wide, its dock size is 65 px). An element with no size
  // is skipped and the restore repeats until every button has a settled size, then parks with the real one.
  /* v3448 (Main 16 Dec 10:29, owner: one engine owns the board): the ten row-2 buttons and the coordinate row are laid out
     from the screen size on every run by the format engine. A position saved in sc_layout by an older build must never
     win over that, or two devices on the same version show two different boards. The saved arrangement is still honoured
     for everything else, and nothing is deleted from sc_layout. */
  const CORE = { tbSelect: 1, tbPan: 1, tbFit: 1, tbUndo: 1, tbRedo: 1, tbRedraw: 1, scFabGps: 1, scBtnColor: 1, scBtnSize: 1, scBtnText: 1,
    coordDisplay: 1, scZoneChip: 1, snapStatus: 1 };
  let _watch = null, _tries = 0;
  function applyAll() {
    const L = load()[orient()] || {};
    let waiting = false;
    // v274 (Main 16:55): every size is read in ONE pass before anything is parked. Parking the first button re-flows the
    // dock row, so a button measured after it read 50x55 instead of its dock slot 49x44 (the +11 was the label wrapping).
    const _els = [...document.querySelectorAll(SEL)];
    const _sz = _els.map(e => [e.offsetWidth, e.offsetHeight]);
    _els.forEach((el, _i) => {
      if (el.id && CORE[el.id]) return;
      const v = savedFor(L, el);
      if (!v || el.dataset.scDrag || el.dataset.scParked === '1') return;
      const w0 = _sz[_i][0], h0 = _sz[_i][1];
      if (!w0) { waiting = true; return; }
      // Main 16:51: wait for the button's own size, not a timer. A dock button stretched across the whole dock row
      // (Home reads 390 px right after the board opens, its slot is 65 px) is not laid out yet: keep waiting for it.
      // Main 16:52: an element as wide as the dock row is in flow and full-width (Home: 390x47). It restores the vertical
      // axis only, x is ignored, and it is marked full-width so a later pass does not try to place it sideways.
      let yOnly = false;
      { const dk = document.getElementById('scDock'), dw = dk ? dk.clientWidth : 0;
        if (dw && el.closest('#scDock') && w0 >= dw - 2) { el.dataset.scFull = '1'; yOnly = true; } }
      // three equal readings 250 ms apart: the dock is still being laid out right after the board opens (Home reads 390 px
      // for a moment before it settles at its 65 px slot), so one reading is not enough to freeze a size
      if (el.__scW !== w0) { el.__scW = w0; el.__scN = 1; waiting = true; return; }
      el.__scN = (el.__scN || 1) + 1;
      if (el.__scN < 3) { waiting = true; return; }
      /* v3624: read both saved shapes - [fx,fy] fractions (this build) and {x,y} absolute pixels (older builds, which is
         what Mando's phone holds). A value that cannot be read, or that lands outside the screen, is ignored so the button
         keeps its default place. Nothing valid is moved. */
      let _fx = NaN, _fy = NaN;
      if (Array.isArray(v)) { _fx = v[0] * innerWidth; _fy = v[1] * innerHeight; }
      else if (v && isFinite(v.x) && isFinite(v.y)) {
        const _ax = v.x <= 1.5 ? v.x * innerWidth : v.x, _ay = v.y <= 1.5 ? v.y * innerHeight : v.y;
        _fx = _ax; _fy = _ay;
      }
      if (!isFinite(_fx) || !isFinite(_fy) || _fx < -2 || _fy < -2 || _fx > innerWidth - 8 || _fy > innerHeight - 8) return;
      unpark(el); park(el, _fx, _fy, w0, h0, yOnly);
    });
    if (waiting) armRetry(); else if (_watch) { clearInterval(_watch); _watch = null; }
    return waiting; // v3811: the caller can drive the restore until every saved button is really parked
  }
  function armRetry() {
    if (_watch) return;
    _tries = 0;
    /* v3811 (owner 24 Dec, measured): 20 tries = 5 s was not enough - the toolbars are built after the board opens, so a
       saved position could still be waiting for its button's size when the loop gave up, and nothing applied it again. */
    _watch = setInterval(() => { if (++_tries > 120) { clearInterval(_watch); _watch = null; return; } if (!applyAll()) { clearInterval(_watch); _watch = null; } }, 250);
  }
  // v3811: restart the restore from outside (a rebuilt toolbar, a finished drag, the board opening).
  function kick() { _tries = 0; if (_watch) applyAll(); else armRetry(); }
  try { window.SC_layoutKick = kick; } catch (e) {}
  // the board opening is what gives the dock buttons a size: restore 1.5 s later, once the dock row has been laid out
  try { new MutationObserver(() => { if (!document.body.classList.contains('sc-home-on')) setTimeout(() => { applyAll(); normalize(); }, 3000); }).observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  /* v3811 (owner 24 Dec, measured): the top ribbon and the right dock are rebuilt after a project opens and after some
     commands. A rebuilt bar has fresh, unsized buttons, so the saved spot was lost until the page was reloaded twice.
     Watch the two bars and re-park right after any rebuild (debounced 150 ms). */
  try {
    let _mt = null;
    const rebar = () => { if (_mt) clearTimeout(_mt); _mt = setTimeout(() => { try { applyAll(); kick(); } catch (e) {} }, 150); };
    ['scTopbar', 'scDock'].forEach(id => { const h = document.getElementById(id); if (h) new MutationObserver(rebar).observe(h, { childList: true, subtree: true }); });
  } catch (e) {}

  // v79: normalize saved arrangements so nothing overlaps, nothing is clipped, and the bottom dock row has equal comfortable boxes.
  const DOCKI = ['11', '2', '3', '6', '0', '1', '5']; // Area, Measure, Points, GPS, Draw, Edit, COGO
  const vh = () => Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight);
  const rectOf = el => el.getBoundingClientRect();
  const inter = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return (w > 2 && h > 2) ? w * h : 0; };
  function normalize() {
    if (document.getElementById('scSetPage')) return;
    const o = orient(), all = load(), L = all[o] || {}; let changed = false, rowChanged = false;
    const dks = DOCKI.map(i => document.querySelector('.sc-dk[data-i="' + i + '"]')).filter(Boolean);
    // 1) bottom dock row: if the user parked the dock buttons near the bottom, lay all seven out as one equal row
    const rows = dks.filter(el => L[keyOf(el)] && L[keyOf(el)][1] * innerHeight > innerHeight * 0.7);
    if (rows.length >= 2) {
      const W = innerWidth, H = vh(), n = DOCKI.length, gap = 3, bw = Math.floor((W - 8 - gap * (n - 1)) / n), bh = 62;
      const top = H - bh - 10 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sc-safe-b')) || 0);
      DOCKI.forEach((i, k) => {
        const el = document.querySelector('.sc-dk[data-i="' + i + '"]'); if (!el) return;
        unpark(el);
        const x = 4 + k * (bw + gap);
        el.style.setProperty('position', 'fixed', 'important'); el.style.setProperty('left', x + 'px', 'important'); el.style.setProperty('top', top + 'px', 'important');
        el.style.setProperty('right', 'auto', 'important'); el.style.setProperty('bottom', 'auto', 'important');
        el.style.setProperty('width', bw + 'px', 'important'); el.style.setProperty('min-width', '0', 'important');
        el.style.setProperty('height', bh + 'px', 'important'); el.style.setProperty('min-height', bh + 'px', 'important');
        el.style.setProperty('z-index', '75', 'important'); el.style.setProperty('margin', '0', 'important');
        L[keyOf(el)] = [x / W, top / innerHeight]; changed = true; rowChanged = true;
      });
    }
    // 2) GPS POINT always returns to its slot in the left column (it must not float over the drawing)
    const g = document.getElementById('scFabGps');
    if (g && L[keyOf(g)]) { unpark(g); changed = true; } // v274 (Main 16:50): the saved key stays, only the screen moves
    // 3) any parked button that overlaps another visible button, or is off screen, goes back to its default slot
    const sel = [...document.querySelectorAll(SEL)].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed');
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      sel.forEach(a => {
        const k = keyOf(a); if (!L[k]) return;
        const ra = rectOf(a);
        const off = ra.left < -2 || ra.top < -2 || ra.right > innerWidth + 2 || ra.bottom > vh() + 2;
        const hit = sel.some(b => b !== a && inter(ra, rectOf(b)) > 0.25 * Math.min(ra.width * ra.height, rectOf(b).width * rectOf(b).height));
        if (a.dataset.scFull === '1') return; // v274 (Main 16:52): a full-width dock row restores y only; the overlap rule would unpark it straight away
        if (off || hit) { unpark(a); moved = true; changed = true; } // v274 (Main 16:50): never delete the saved key
      });
      if (!moved) break;
    }
    // v274 (Main 16:50): only a recomputed dock row is written back. An invalid key is fixed on screen and stays saved, so
    // nothing the user arranged disappears from sc_layout (it used to be deleted here, and the next launch restored nothing).
    if (rowChanged) { all[o] = L; save(all); }
  }
  window.SC_layoutNormalize = normalize;
  /* v3869: read-only export of the board layout pass, so the GPS button can be placed the moment it is created. */
  window.SC_applyAll = applyAll;
  window.SC_layoutReset = function () {
    // v306 (Main 13:04, defect 4): the reset cleared only the current orientation and never put the buttons back, so the
    // screen looked untouched. Now every saved position goes and the sketch layout is applied again.
    const a = load(); Object.keys(a).forEach(k => { try { delete a[k]; } catch (_) { } }); save(a);
    document.querySelectorAll(SEL).forEach(unpark);
    try { window.dispatchEvent(new Event('resize')); } catch (_) { }
  };
  let d = null, suppress = 0, supEl = null;
  document.addEventListener('touchstart', e => {
    if (locked() || e.touches.length !== 1) { d = null; return; }
    const el = e.target.closest && e.target.closest(SEL);
    if (!el || document.getElementById('scSetPage')) { d = null; return; }
    const t = e.touches[0], r = el.getBoundingClientRect();
    d = { el, sx: t.clientX, sy: t.clientY, ox: r.left, oy: r.top, on: false };
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', e => {
    if (!d) return;
    const t = e.touches[0], dx = t.clientX - d.sx, dy = t.clientY - d.sy;
    if (!d.on && Math.hypot(dx, dy) < 10) return;
    // Top-row tabs scroll sideways: only a mostly-vertical pull picks one up.
    if (!d.on && d.el.classList.contains('sc-dk') && getComputedStyle(d.el).position !== 'fixed' && !(Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx))) { if (Math.abs(dx) > 14) d = null; return; }
    if (!d.on) { d.on = true; d.el.dataset.scDrag = '1'; d.el.style.outline = '2px solid #ffd33d'; }
    e.preventDefault(); e.stopPropagation();
    park(d.el, d.ox + dx, d.oy + dy);
  }, { passive: false, capture: true });
  function end() {
    if (!d) return;
    if (d.on) {
      const r = d.el.getBoundingClientRect(), all = load(), o = orient();
      all[o] = all[o] || {}; all[o][keyOf(d.el)] = [r.left / innerWidth, r.top / innerHeight]; save(all);
      d.el.style.outline = ''; delete d.el.dataset.scDrag; suppress = Date.now(); supEl = d.el;
      try { cmdPrompt.innerText = 'LAYOUT: moved'; } catch (e) {}
      try { kick(); } catch (e) {} // v3811: keep the parked spot applied even if the bar is rebuilt now
    }
    d = null;
  }
  document.addEventListener('touchend', end, { capture: true, passive: true });
  document.addEventListener('touchcancel', end, { capture: true, passive: true });
  document.addEventListener('click', e => { if (Date.now() - suppress < 600 && supEl && supEl.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  ['touchend', 'mouseup'].forEach(() => {});
  const repark = () => document.querySelectorAll(SEL).forEach(e => { delete e.dataset.scParked; });
  window.addEventListener('resize', () => setTimeout(() => { repark(); applyAll(); normalize(); }, 200));
  window.addEventListener('orientationchange', () => setTimeout(() => { repark(); applyAll(); }, 400));
  setTimeout(() => { applyAll(); normalize(); }, 1500); setTimeout(() => { applyAll(); normalize(); }, 4000);
  // Settings group
  new MutationObserver(() => {
    const pg = document.getElementById('scSetPage');
    if (!pg || pg.querySelector('#scLayGrp')) return;
    const body = pg.querySelector('.sc-sp-body'); if (!body) return;
    const g = document.createElement('div'); g.className = 'sc-sp-grp'; g.id = 'scLayGrp';
    g.innerHTML = '<div class="sc-sp-gt">Layout</div>' +
      '<div class="sc-sp-row"><span>Lock layout</span><button class="sc-sw' + (locked() ? ' on' : '') + '" id="scLayLock" role="switch" aria-checked="' + locked() + '"><i></i></button></div>' +
      '<div class="sc-note" style="font-size:12px;opacity:.8;padding:4px 2px">Locked by default so a touch never moves a button. Turn Lock OFF to rearrange: drag any button (top row, left commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST) anywhere on the board.</div>' +
      '<button class="sc-hm-btn" id="scLayReset" style="width:100%">Reset layout</button>';
    body.appendChild(g);
    g.querySelector('#scLayLock').onclick = ev => { const b = ev.currentTarget, on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); localStorage.setItem(LOCK, on ? '1' : '0'); };
    g.querySelector('#scLayReset').onclick = () => { window.SC_layoutReset(); };
  }).observe(document.body, { childList: true });
})();

// ===== js/keypad.js =====
// ============================================================================
// KEYPAD - numeric point entry during commands (GstarCAD/DWG FastView mobile
// guide 3.3.6: polar or relative coordinates keyed in while drafting/editing,
// plus absolute E/N like the coordinate marker). ADDITIVE: touch picking is
// untouched; the keypad only feeds the active tool a computed point.
// Modes: POLAR (distance + azimuth from North, survey convention),
//        RELATIVE (dE / dN from last picked point),
//        ABSOLUTE (E / N coordinates, like the FastView coordinate marker).
// ============================================================================
(function () {
    let kpMode = 'polar'; // polar | rel | abs
    let kpEl = null, kpChip = null, kpOpen = false; // collapsed by default: never covers the drawing

    function kpVisible() {
        if (!toolHandlers.has(activeTool) || activeTool === 'select' || activeTool === 'pan' || kpNoRef()) return false;
        return stepPoints.length > 0 || kpMode === 'abs'; // absolute entry needs no reference point
    }
    function kpNoRef() {
        // tools whose next pick is an entity tap, not a coordinate (extend/trim/offset pick entities)
        return activeTool === 'trimLine' || activeTool === 'extendLine' || activeTool === 'offset'
            || activeTool === 'delete' || activeTool === 'modPoint' || activeTool === 'selectObj'
            || activeTool === 'soLineSta';
    }

    function buildKeypad() {
        kpEl = document.createElement('div');
        kpEl.id = 'scKeypad';
        kpEl.style.cssText = 'position:fixed;left:8px;right:76px;bottom:214px;z-index:21;display:none;' +
            'background:#161b22;border:1px solid #30363d;border-radius:14px;padding:8px 10px;' +
            'box-shadow:0 4px 14px rgba(0,0,0,.55);color:#e6edf3;font-size:13px;';
        kpEl.innerHTML =
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<button class="sc-chip" data-m="polar"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><path d="M3 20h18L3 4z"/><path d="M8 20a5 5 0 0 0-3-4"/></svg>Dist+Az</button>' +
            '<button class="sc-chip" data-m="rel">Δ E/N</button>' +
            '<button class="sc-chip" data-m="abs">E , N</button>' +
            '<span id="scKpName" style="flex:1;min-width:0;align-self:center;font-size:10px;color:#8b949e;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;"></span>' +
            '<button class="sc-chip" id="scKpClose" style="border-color:#8b949e">✕</button>' +
            '</div>' +
            '<div style="display:flex;gap:6px;align-items:center;">' +
            '<input id="scKpV1" type="number" inputmode="decimal" step="any" style="flex:1;min-width:0;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:9px 8px;font-size:15px;">' +
            '<input id="scKpV2" type="number" inputmode="decimal" step="any" style="flex:1;min-width:0;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:9px 8px;font-size:15px;">' +
            '<button class="sc-chip" id="scKpGo" style="background:#238636;border-color:#238636;color:#fff;font-weight:bold;font-size:16px;">✓</button>' +
            '</div>' +
            '<div id="scKpZrow" style="display:none;margin-top:6px;">' +
            '<input id="scKpV3" type="number" inputmode="decimal" step="any" placeholder="Z (m)" style="width:100%;box-sizing:border-box;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:9px 8px;font-size:15px;">' +
            '</div>' +
            '<div id="scKpHint" style="margin-top:4px;color:#8b949e;font-size:11px;"></div>';
        document.body.appendChild(kpEl);
        kpChip = document.createElement('button');
        kpChip.id = 'scKpChip';
        kpChip.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>Dist+Az / E,N';
        kpChip.style.cssText = 'position:fixed;left:70px;bottom:104px;z-index:21;display:none;background:#161b22;color:#e6edf3;border:1px solid #30363d;border-radius:16px;padding:6px 12px;font-size:12px;font-weight:bold;box-shadow:0 2px 8px rgba(0,0,0,.5);';
        kpChip.onclick = () => { kpOpen = true; refreshKeypad(); };
        document.body.appendChild(kpChip);
        kpEl.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { kpMode = b.getAttribute('data-m'); refreshKeypad(); });
        kpEl.querySelector('#scKpClose').onclick = () => { kpOpen = false; refreshKeypad(); };
        kpEl.querySelector('#scKpGo').onclick = applyKeypad;
        kpEl.querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') applyKeypad(); }));
    }

    function refreshKeypad() {
        if (!kpEl) return;
        if (!kpVisible()) { kpEl.style.display = 'none'; if (kpChip) kpChip.style.display = 'none'; return; }
        if (kpChip) kpChip.style.display = kpOpen ? 'none' : 'block';
        if (!kpOpen) { kpEl.style.display = 'none'; return; }
        kpEl.style.display = 'block';
        try { const kn = kpEl.querySelector('#scKpName'); if (kn) kn.style.display = 'none'; const kh = kpEl.querySelector('#scKpHint'); if (kh) kh.setAttribute('data-nm', String(activeTool || '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase()); if (false) kn.textContent = String(activeTool || '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase() + ' \u00B7 \u2713 Enter point / \u0625\u062F\u062E\u0627\u0644 \u00B7 \u2715 Close / \u0625\u063A\u0644\u0627\u0642'; } catch (_) {}
        { const zr = kpEl.querySelector('#scKpZrow'); if (zr) zr.style.display = (activeTool === 'dist3d') ? 'block' : 'none'; } // Z only where a point carries an elevation (DIST 3D / 3D Slope); every other command's panel is unchanged
        kpEl.querySelectorAll('[data-m]').forEach(b => {
            const on = b.getAttribute('data-m') === kpMode;
            b.style.background = on ? '#1f6feb' : '';
            b.style.borderColor = on ? '#1f6feb' : '';
            b.style.color = on ? '#fff' : '';
        });
        const v1 = kpEl.querySelector('#scKpV1'), v2 = kpEl.querySelector('#scKpV2'), hint = kpEl.querySelector('#scKpHint');
        if (kpMode === 'polar') {
            v1.placeholder = 'Distance (m)'; v2.placeholder = 'Azimuth° from North';
            hint.innerText = 'From last point: distance + azimuth (0=N, 90=E, 180=S, 270=W)';
        } else if (kpMode === 'rel') {
            v1.placeholder = 'dE (m)'; v2.placeholder = 'dN (m)';
            hint.innerText = 'From last point: easting/northing deltas';
        } else {
            v1.placeholder = 'E (m)'; v2.placeholder = 'N (m)';
            hint.innerText = 'Absolute coordinates of the new point';
        }
        { const nmv = hint.getAttribute('data-nm'); hint.innerText = nmv + ' \u00B7 \u2713 Enter point / \u0625\u062F\u062E\u0627\u0644 \u00B7 \u2715 Close / \u0625\u063A\u0644\u0627\u0642\n' + hint.innerText; hint.style.whiteSpace = 'pre-line'; }
    }

    function applyKeypad() {
        if (!kpEl || kpEl.style.display === 'none') return;
        const PN = t => (typeof window.SC_num === 'function') ? window.SC_num(t) : parseFloat(t);
        const a = PN(kpEl.querySelector('#scKpV1').value);
        const b = PN(kpEl.querySelector('#scKpV2').value);
        if (isNaN(a) || isNaN(b)) { cmdPrompt.innerText = 'KEYPAD: enter both numbers'; return; }
        const ref = stepPoints.length > 0 ? stepPoints.at(-1) : null;
        let e, n;
        if (kpMode === 'polar') {
            if (!ref) { cmdPrompt.innerText = 'KEYPAD: pick a first point before Dist+Az'; return; }
            e = ref.e + a * Math.sin(b * Math.PI / 180);
            n = ref.n + a * Math.cos(b * Math.PI / 180);
        } else if (kpMode === 'rel') {
            if (!ref) { cmdPrompt.innerText = 'KEYPAD: pick a first point before dE/dN'; return; }
            e = ref.e + a; n = ref.n + b;
        } else {
            e = a; n = b;
        }
        let z = (ref && typeof ref.z === 'number' && isFinite(ref.z)) ? ref.z : undefined;
        { const zv3 = kpEl.querySelector('#scKpV3'); // DIST 3D: the Z typed for this point, never the previous point's Z
          if (zv3 && zv3.parentNode && zv3.parentNode.style.display !== 'none') { const raw = String(zv3.value).trim(); const zz = raw === '' ? NaN : PN(raw); z = isNaN(zz) ? undefined : zz; } }
        if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)({ e: e, n: n, z: z });
            kpEl.querySelector('#scKpV1').value = '';
            kpEl.querySelector('#scKpV2').value = '';
            { const zv3c = kpEl.querySelector('#scKpV3'); if (zv3c) zv3c.value = ''; }
            render();
        }
    }

    // Refresh alongside the render chain (additive wrap, same pattern as io_data/touchsel)
    function hookKeypad() {
        const prevRender = render;
        render = function () { prevRender(); refreshKeypad(); };
        const prevActivate = window.activateTool;
        window.activateTool = function (t, p) { kpOpen = false; prevActivate(t, p); refreshKeypad(); };
        const prevSetPan = window.setPanMode;
        window.setPanMode = function () { prevSetPan(); refreshKeypad(); };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { buildKeypad(); hookKeypad(); });
    } else {
        buildKeypad(); hookKeypad();
    }
    window.SC_keypad = {
        refresh: refreshKeypad,
        apply: applyKeypad,
        show: function (mode) { kpMode = mode || kpMode; kpOpen = true; refreshKeypad(); }
    };
})();
