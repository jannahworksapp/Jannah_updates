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
            '.cv2-tbl{width:100%;border-collapse:collapse;font-size:11px;font-family:monospace;direction:ltr;margin-top:4px}' +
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
            '<textarea id="cv2Txt" rows="2" placeholder="' + (document.documentElement.getAttribute('data-sc-lang') === 'ar' ? 'المعرّف، الشرق، الشمال  أو  المعرّف، خط العرض، خط الطول (نقطة في كل سطر)' : 'ID, Easting, Northing  or  ID, Lat, Lon (one per line)') + '"></textarea>' +
            '<div class="cv2-bar"><button class="m-btn blue" id="cv2Pick">Choose file</button><button class="m-btn" style="background:#30363d;" id="cv2Tpl">Template</button></div>' +
            '<div id="cv2Prev" class="cv2-note"></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">FORMAT</div>' +
            '<div id="cv2Det" class="cv2-note" style="margin:0 0 4px;"></div>' +
            '<div class="sc-chips" id="fmCcDir"><button class="sc-chip on" data-v="fwd">Lat/Lon to UTM</button><button class="sc-chip" data-v="inv">UTM to Lat/Lon</button></div>' +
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
            if (dir==='inv' && !(await SC_confirm('UTM coordinates do not identify their zone. Confirm the source zone is '+sys0+'. A wrong zone shifts longitude by about 6 degrees. / إحداثيات UTM لا تحدد نطاقها. تأكد أن نطاق المصدر هو '+sys0+'. النطاق الخطأ يغيّر خط الطول بنحو 6 درجات.'))) return;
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
