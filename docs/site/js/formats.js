// ============================================================================
// StakeCAD Survey - ADVANCED FORMATS MODULE (js/formats.js) - Phase 3
// ADDITIVE module. Original export/import functions stay untouched; this adds
// TXT/XYZ/PTS (with delimiter, column order, header, precision, grid/lat-lon),
// GeoJSON (RFC 7946), GPX 1.1, JSON dump, LandXML 1.2, SVG, PNG, a minimal
// vector PDF, and ESRI Shapefile (points + polylines, zipped, stored).
// All builders are pure functions exposed on window.SC_fmt for testing.
// ============================================================================
(function () {
    function ptsOf(list) { return list.filter(e => e.type === 'point'); }
    function fnum(v, d) { return Number(v).toFixed(d); }
    function fexact(v) { v = Number(v); if (!isFinite(v)) return '0'; const t = String(v); return /e/i.test(t) ? v.toFixed(15).replace(/0+$/, '').replace(/\.$/, '') : t; }
    function escXml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

    // ---------------- DELIMITED TEXT (CSV / TXT / XYZ / PTS) ----------------
    const DELIMS = { comma: ',', space: ' ', tab: '\t', semi: ';' };
    const ORDERS = {
        PENZC: ['id', 'e', 'n', 'z', 'code'],
        PNEZC: ['id', 'n', 'e', 'z', 'code'],
        ENZPC: ['e', 'n', 'z', 'id', 'code'],
        XYZ: ['e', 'n', 'z'],
        LL: ['lat', 'lon', 'z', 'id']
    };
    const HEADERS = { id: 'Point_ID', e: 'Easting', n: 'Northing', z: 'Elevation', code: 'Code', lat: 'Latitude', lon: 'Longitude' };

    // v266 (Main 07:52): a field is quoted whenever it holds the delimiter, a space (space-delimited files) or a
    // quote, and the reader below puts it back exactly. Before, a code was rewritten with underscores on export
    // ("خط, مياه" came back as "خط,_مياه") and a space file split it in two.
    function qField(v, delim) {
        v = String(v == null ? '' : v);
        const need = v.indexOf('"') >= 0 || /[\r\n]/.test(v) || v.indexOf(delim) >= 0 || (delim === ' ' && /\s/.test(v));
        return need ? '"' + v.replace(/"/g, '""').replace(/[\r\n]+/g, ' ') + '"' : v;
    }
    function splitFields(line, delim) {
        const l = String(line);
        const out = []; let cur = '', q = false, has = false;
        for (let i = 0; i < l.length; i++) {
            const ch = l[i];
            if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else { q = !q; has = true; } continue; }
            if (!q && (delim === ' ' ? /\s/.test(ch) : ch === delim)) { if (cur !== '' || has) { out.push(cur); cur = ''; has = false; } continue; }
            cur += ch;
        }
        if (cur !== '' || has) out.push(cur);
        return out.map(x => x.trim());
    }

    function buildDelimited(list, opts) {
        opts = opts || {};
        const d = opts.prec == null ? 3 : opts.prec;
        const delim = DELIMS[opts.delim || 'comma'];
        const order = ORDERS[opts.order || 'PENZC'];
        let out = '';
        if (opts.header) out += order.map(c => HEADERS[c]).join(delim) + '\n';
        ptsOf(list).forEach(p => {
            const clean = v => qField(v, delim); // v266: every delimiter quotes instead of rewriting the value
            const V = { id: clean(p.id), e: fexact(p.e), n: fexact(p.n), z: fexact(p.z || 0), code: clean(p.code || ''), lat: '', lon: '' };
            if (order.indexOf('lat') >= 0) {
                const ll = gridToLatLon(p.e, p.n, opts.sys || activeCoordSys);
                V.lat = ll.lat.toFixed(8); V.lon = ll.lon.toFixed(8);
            }
            out += order.map(c => V[c]).join(delim) + '\n';
        });
        return out;
    }

    function parseDelimited(raw, opts) {
        opts = opts || {};
        const delimKey = opts.delim || 'comma';
        const order = Array.isArray(opts.orderArr) ? opts.orderArr : ORDERS[opts.order || 'PENZC'];
        const skip = opts.skip || 0;
        const lines = raw.split(/\r?\n/).slice(skip);
        let added = 0;
        const out = [];
        lines.forEach(line => {
            const l = line.trim();
            if (!l) return;
            const cols = splitFields(l, DELIMS[delimKey]);
            if (cols.length < order.length - (order.indexOf('code') >= 0 ? 1 : 0)) return;
            const rec = {};
            order.forEach((c, i) => { rec[c] = cols[i]; });
            let e, n, z = 0, id = rec.id || '', code = rec.code || '';
            if (order.indexOf('lat') >= 0) {
                const lat = parseFloat(rec.lat), lon = parseFloat(rec.lon);
                if (isNaN(lat) || isNaN(lon)) return;
                const g = latLonToGrid(lat, lon, opts.sys || activeCoordSys);
                e = g.e; n = g.n;
            } else {
                e = parseFloat(rec.e); n = parseFloat(rec.n);
                if (isNaN(e) || isNaN(n)) return;
            }
            if (rec.z !== undefined && rec.z !== '') z = parseFloat(rec.z) || 0;
            out.push({ type: 'point', id: id || ('PT' + (out.length + 1)), e: e, n: n, z: z, code: code, layer: 'POINTS' });
            added++;
        });
        return out;
    }

    // v258: ONE arc sampler for every exporter (SVG, PNG, GeoJSON, SHP). The angles are the arc's own span in world
    // angles - the same numbers SVG and PNG have always stroked - so all four files carry the same points.
    function arcSamplePts(ent, N) {
        N = N || 48;
        let a0 = ent.ccw ? -ent.startAngle : -ent.endAngle, a1 = ent.ccw ? -ent.endAngle : -ent.startAngle;
        while (a1 <= a0) a1 += Math.PI * 2;
        const out = [];
        for (let i = 0; i <= N; i++) { const t = a0 + (a1 - a0) * i / N; out.push({ e: ent.center.e + ent.radius * Math.cos(t), n: ent.center.n + ent.radius * Math.sin(t) }); }
        return out;
    }

    // ---------------- GeoJSON (RFC 7946, WGS84 lon/lat) ----------------
    function buildGeoJSON(list, opts) {
        opts = opts || {};
        const feats = [];
        list.forEach(ent => {
            const props = { id: ent.id || '', code: ent.code || '', layer: ent.layer || '0' };
            if (ent.type === 'point') {
                const ll = gridToLatLon(ent.e, ent.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [+ll.lon.toFixed(8), +ll.lat.toFixed(8), +(ent.z || 0)] } });
            } else if (ent.type === 'line') {
                const a = gridToLatLon(ent.p1.e, ent.p1.n, activeCoordSys), b = gridToLatLon(ent.p2.e, ent.p2.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: [[+a.lon.toFixed(8), +a.lat.toFixed(8)], [+b.lon.toFixed(8), +b.lat.toFixed(8)]] } });
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                const cs = ent.pts.map(p => { const ll = gridToLatLon(p.e, p.n, activeCoordSys); return [+ll.lon.toFixed(8), +ll.lat.toFixed(8)]; });
                if (ent.closed && cs.length > 2) {
                    cs.push(cs[0].slice());
                    feats.push({ type: 'Feature', properties: props, geometry: { type: 'Polygon', coordinates: [cs] } });
                } else {
                    feats.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: cs } });
                }
            } else if (ent.type === 'arc' && ent.center && ent.radius > 0) {
                // v258 (item 1): GeoJSON (RFC 7946) has no arc, so the arc is written as a LineString sampled over its own
                // span - the same 49 points SVG and DXF use. Before this the arc was not written at all.
                const cs = arcSamplePts(ent, 48).map(p => { const ll = gridToLatLon(p.e, p.n, activeCoordSys); return [+ll.lon.toFixed(8), +ll.lat.toFixed(8)]; });
                feats.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: cs } });
            } else if (ent.type === 'circle') {
                const ll = gridToLatLon(ent.center.e, ent.center.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: Object.assign({ radius_m: ent.radius }, props), geometry: { type: 'Point', coordinates: [+ll.lon.toFixed(8), +ll.lat.toFixed(8)] } });
            } else if (ent.type === 'text' && ent.text) {
                const ll = gridToLatLon(ent.e, ent.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: Object.assign({ text: ent.text }, props), geometry: { type: 'Point', coordinates: [+ll.lon.toFixed(8), +ll.lat.toFixed(8)] } });
            }
        });
        return JSON.stringify({ type: 'FeatureCollection', generator: 'JannahCAD', crs_zone: activeCoordSys, features: feats }, null, feats.length > 3000 ? 0 : 2);
    }

    function parseGeoJSON(raw) {
        const gj = JSON.parse(raw);
        const feats = gj.type === 'FeatureCollection' ? gj.features : (gj.type === 'Feature' ? [gj] : []);
        const out = []; let nProj = 0, nBad = 0;
        // v263 (Main 20:11 item 16): coordinates outside lon/lat range are projected E,N (read as they are), never turned into null
        const toGrid = c => { if (!c || typeof c[0] !== 'number' || typeof c[1] !== 'number') return null; const x = +c[0], y = +c[1]; if (!isFinite(x) || !isFinite(y)) return null; if (Math.abs(x) <= 180 && Math.abs(y) <= 90) { const r = latLonToGrid(y, x, activeCoordSys); return (r && isFinite(r.e) && isFinite(r.n)) ? r : null; } nProj++; return { e: x, n: y }; };
        feats.forEach(f => {
            const g = f.geometry || {}, p = f.properties || {};
            const lay = p.layer || 'IMPORT';
            if (g.type === 'Point' && g.coordinates) {
                const gr = toGrid(g.coordinates); if (!gr) { nBad++; return; }
                if (p.radius_m) out.push({ type: 'circle', center: { e: gr.e, n: gr.n }, radius: p.radius_m, layer: lay });
                else if (p.text) out.push({ type: 'text', e: gr.e, n: gr.n, text: p.text, layer: lay });
                else out.push({ type: 'point', id: p.id || p.name || ('GJ' + (out.length + 1)), e: gr.e, n: gr.n, z: g.coordinates[2] || 0, code: p.code || '', layer: 'POINTS' });
            } else if ((g.type === 'LineString' || g.type === 'Polygon') && g.coordinates) {
                const ring = g.type === 'Polygon' ? g.coordinates[0] : g.coordinates;
                const pts = ring.map(c => { const gr = toGrid(c); return gr ? { e: gr.e, n: gr.n, z: 0 } : null; }).filter(Boolean); if (pts.length < ring.length) { nBad++; return; }
                if (g.type === 'Polygon' && pts.length > 1) pts.pop();
                // v3489 (Main): the same element must come back as the same type - a 2-point LineString is a line,
                // exactly as the KML parser already does, not a 2-point polyline.
                if (g.type === 'LineString' && pts.length === 2) out.push({ type: 'line', p1: pts[0], p2: pts[1], layer: lay });
                else out.push({ type: 'pline', pts: pts, closed: g.type === 'Polygon', layer: lay });
            }
        });
        try { if (window.SC_toast && (nProj || nBad)) window.SC_toast('GeoJSON: ' + (nProj ? nProj + ' coordinate(s) are outside longitude/latitude range and were read as projected E,N as they are. ' : '') + (nBad ? nBad + ' feature(s) had invalid coordinates and were not imported.' : ''), 9000); } catch (_) { }
        return out;
    }

    // ---------------- GPX 1.1 ----------------
    function buildGPX(list) {
        let wpts = '', trks = '';
        ptsOf(list).forEach(p => {
            const ll = gridToLatLon(p.e, p.n, activeCoordSys);
            wpts += '<wpt lat="' + ll.lat.toFixed(10) + '" lon="' + ll.lon.toFixed(10) + '"><ele>' + fnum(p.z || 0, 3) + '</ele><name>' + escXml(p.id) + '</name><cmt>' + escXml(p.code || '') + '</cmt></wpt>\n';
        });
        list.forEach((ent, i) => {
            if (ent.type !== 'pline' && ent.type !== 'rect' && ent.type !== 'line') return;
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts;
            trks += '<trk>' + (ent.id ? '<name>' + escXml(ent.id) + '</name>' : '') + '<trkseg>\n';
            pts.forEach(p => {
                const ll = gridToLatLon(p.e, p.n, activeCoordSys);
                trks += '<trkpt lat="' + ll.lat.toFixed(10) + '" lon="' + ll.lon.toFixed(10) + '"><ele>' + fnum(p.z || 0, 3) + '</ele></trkpt>\n';
            });
            trks += '</trkseg></trk>\n';
        });
        return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="JannahCAD" xmlns="http://www.topografix.com/GPX/1/1">\n' + wpts + trks + '</gpx>';
    }

    function parseGPX(raw) {
        const out = [];
        // v273 (Main 09:28): a lat/lon that cannot be a WGS84 position (projected E/N pasted into a GPX, or a NaN) is REJECTED and
        // counted, never turned into a point with e=NaN. A <rte> is read like a track instead of being ignored (the reviewer's
        // rte file came back as "0 points, NOTHING FOUND IN GPX").
        let rejected = 0;
        const okLL = (lat, lon) => isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
        // v274 (Main): the order of the attributes inside a GPX tag is free (lon before lat is valid GPX 1.1), and a track or
        // route point carries its elevation in <ele>. Before this, a lon-first file read as 0 points and every track point came
        // back with z=0 even though our own export wrote <ele>. Both are read here without depending on attribute order.
        const at = (tag, name) => { const r = new RegExp('\\b' + name + '\\s*=\\s*"([^"]*)"', 'i').exec(tag); return r ? parseFloat(r[1]) : NaN; };
        const unesc = v => String(v).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
        const eleOf = inner => { const e = /<ele>([^<]*)<\/ele>/i.exec(inner); return e ? (parseFloat(e[1]) || 0) : 0; };
        let m;
        const wptRe = /<wpt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/wpt>)/gi;
        while ((m = wptRe.exec(raw)) !== null) {
            const lat = at(m[1], 'lat'), lon = at(m[1], 'lon');
            if (!okLL(lat, lon)) { rejected++; continue; }
            const inner = m[2] || '';
            const nm0 = /<name>([^<]*)<\/name>/i.exec(inner); const nm = nm0 ? unesc(nm0[1]) : '';
            const cm = /<cmt>([^<]+)<\/cmt>/i.exec(inner) || /<desc>([^<]+)<\/desc>/i.exec(inner) || /<sym>([^<]+)<\/sym>/i.exec(inner) || /<type>([^<]+)<\/type>/i.exec(inner); // B6: the feature code is the comment, else the description, else the symbol, else the type
            const gr = latLonToGrid(lat, lon, activeCoordSys);
            out.push({ type: 'point', id: nm ? nm : ('WPT' + (out.length + 1)), e: gr.e, n: gr.n, z: eleOf(inner), code: cm ? unesc(cm[1]) : '', layer: 'POINTS' });
        }
        // v273: <rte>/<rtept> (a route) - same treatment as a track segment
        const seg = (tag, ptTag) => {
            const segRe = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi');
            let s;
            while ((s = segRe.exec(raw)) !== null) {
                const pts = [];
                const pRe = new RegExp('<' + ptTag + '\\b([^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/' + ptTag + '>)', 'gi');
                let t;
                while ((t = pRe.exec(s[1])) !== null) {
                    const lat = at(t[1], 'lat'), lon = at(t[1], 'lon');
                    if (!okLL(lat, lon)) { rejected++; continue; }
                    const gr = latLonToGrid(lat, lon, activeCoordSys);
                    pts.push({ e: gr.e, n: gr.n, z: eleOf(t[2] || '') });
                }
                // v3489 (Main): a 2-point track is a line, matching KML/KMZ and the GeoJSON parser.
                if (pts.length === 2) out.push({ type: 'line', p1: pts[0], p2: pts[1], layer: 'IMPORT' });
                else if (pts.length > 1) out.push({ type: 'pline', pts: pts, closed: false, layer: 'IMPORT' });
            }
        };
        seg('rte', 'rtept'); seg('trkseg', 'trkpt');
        window.SC_gpxRejected = rejected;
        return out;
    }

    // ---------------- JSON dump ----------------
    function buildJSON(list) {
        return JSON.stringify({ app: 'JannahCAD', kind: 'entities-export', sys: activeCoordSys, count: list.length, entities: list }, null, list.length > 3000 ? 0 : 2);
    }

    // ---------------- LandXML 1.2 ----------------
    function buildLandXML(list) {
        const now = new Date();
        let cgps = '';
        ptsOf(list).forEach(p => {
            cgps += '<CgPoint name="' + escXml(p.id) + '" oID="' + escXml(p.id) + '"' + (p.code ? ' code="' + escXml(p.code) + '"' : '') + '>' +
                fexact(p.n) + ' ' + fexact(p.e) + ' ' + fexact(p.z || 0) + '</CgPoint>\n';
        });
        // v274 (Main 19:35): lines and polylines were not written at all (the importer reads them back as Line elements). Each line / polyline / rect becomes one Alignment whose CoordGeom holds one Line per segment (Start/End = northing easting); a closed polyline gets its closing segment. Arcs, circles and text have no Line form here: they are counted in a comment, never dropped silently.
        let aligns = '', nAl = 0; const skip = {};
        const seg = (a, b) => { const L = Math.hypot(b.e - a.e, b.n - a.n); return { L, x: '<Line length="' + fexact(L) + '"><Start>' + fexact(a.n) + ' ' + fexact(a.e) + '</Start><End>' + fexact(b.n) + ' ' + fexact(b.e) + '</End></Line>\n' }; };
        (list || []).forEach(en => {
            let P = null;
            if (en.type === 'line' && en.p1 && en.p2) P = [en.p1, en.p2];
            else if ((en.type === 'pline' || en.type === 'rect') && en.pts && en.pts.length > 1) { P = en.pts.slice(); if (en.closed || en.type === 'rect') P.push(en.pts[0]); }
            else if (en.type !== 'point') { skip[en.type] = (skip[en.type] || 0) + 1; return; }
            if (!P) return;
            let body = '', tot = 0;
            for (let i = 0; i + 1 < P.length; i++) { const s = seg(P[i], P[i + 1]); body += s.x; tot += s.L; }
            nAl++;
            aligns += '<Alignment name="' + escXml((en.layer || '0') + '_' + nAl) + '" length="' + fexact(tot) + '" staStart="0"><CoordGeom>\n' + body + '</CoordGeom></Alignment>\n';
        });
        window.SC_lxSkipped = skip;
        const sk = Object.keys(skip).map(k => skip[k] + ' ' + k).join(', ');
        return '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<LandXML xmlns="http://www.landxml.org/schema/LandXML-1.2" version="1.2" date="' + now.toISOString().slice(0, 10) + '" time="' + now.toISOString().slice(11, 19) + '">\n' +
            '<Units><Metric areaUnit="squareMeter" linearUnit="meter" volumeUnit="cubicMeter" temperatureUnit="celsius" pressureUnit="milliBars"/></Units>\n' +
            '<Project name="JannahCAD Export"/>\n<CgPoints>\n' + cgps + '</CgPoints>\n' + (aligns ? '<Alignments>\n' + aligns + '</Alignments>\n' : '') + (sk ? '<!-- not written (no LandXML line form): ' + sk + ' -->\n' : '') + '</LandXML>\n';
    }

    // ---------------- SVG (vector drawing) ----------------
    function layerColor(lay) {
        const l = (typeof layers !== 'undefined' && layers.get(lay));
        return (l && l.color) || '#58a6ff';
    }
    // v259 (Main, 04:04): a printed sheet or image shows what the screen shows. A layer that is off is not printed unless
    // the user asks for every layer. Data files (DXF, GeoJSON, SHP, TXT, KML) never pass through this filter: they travel
    // to other programs and must keep every item.
    function printVisible(ent) { try { const l = layers.get(ent.layer); return !l || l.visible !== false; } catch (e) { return true; } }
    function printList(list, mode) { const a = list || []; return (mode === 'all') ? a : a.filter(printVisible); }
    function inView(list, win) { return list.filter(en => { const q = extentsOf([en]), pad = en.type === 'text' ? (en.h || 0) * String(en.text || '').length : 0; return !(q.x1 + pad < win.x0 || q.x0 - pad > win.x1 || q.y1 < win.y0 || q.y0 > win.y1); }); }
    function viewCount(list) { const a = screenToWorld(0, 0), b = screenToWorld(width, height); return inView(list, { x0: Math.min(a.e, b.e), x1: Math.max(a.e, b.e), y0: Math.min(a.n, b.n), y1: Math.max(a.n, b.n) }).length; }
    function extentsOf(list) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        function eat(e, n) { x0 = Math.min(x0, e); y0 = Math.min(y0, n); x1 = Math.max(x1, e); y1 = Math.max(y1, n); }
        list.forEach(ent => {
            if (ent.type === 'point') eat(ent.e, ent.n);
            else if (ent.type === 'line') { eat(ent.p1.e, ent.p1.n); eat(ent.p2.e, ent.p2.n); }
            else if (ent.type === 'pline' || ent.type === 'rect') ent.pts.forEach(p => eat(p.e, p.n));
            else if (ent.type === 'circle' || ent.type === 'arc') { eat(ent.center.e - ent.radius, ent.center.n - ent.radius); eat(ent.center.e + ent.radius, ent.center.n + ent.radius); }
            else if (ent.type === 'text') eat(ent.e, ent.n);
        });
        if (x0 === Infinity) { x0 = 0; y0 = 0; x1 = 100; y1 = 100; }
        return { x0, y0, x1, y1 };
    }

    // v257 (16): a patterned fill exports as a solid tint for now. Never silent: the count goes in the export summary and the
    // next-version promise sits on the same line. One message per export, the same way the PDF lost-character note works.
    function noteTint(n) {
        window.SC_fmtNotes = { tint: n };
        if (!(n > 0)) return;
        const m = n + ' fill(s) whose pattern is too dense to draw at this size were filled solid instead of hatched (nothing is left blank) / ' + n + ' \u062a\u0639\u0628\u0626\u0629 \u0646\u0642\u0634\u0647\u0627 \u0623\u0643\u062b\u0641 \u0645\u0646 \u0623\u0646 \u062a\u062a\u0631\u0633\u0645 \u0628\u0627\u0644\u062d\u062c\u0645 \u062f\u0647\u060c \u0627\u062a\u0639\u0645\u0644\u062a \u062a\u0639\u0628\u0626\u0629 \u0645\u0635\u0645\u062a\u0629 \u0645\u0643\u0627\u0646 \u0627\u0644\u0646\u0642\u0634 (\u0645\u0641\u064a\u0634 \u062d\u0627\u062c\u0629 \u0628\u062a\u0637\u0644\u0639 \u0641\u0627\u0636\u064a\u0629)';
        try { if (window.SC_toast) SC_toast(m, 9000); } catch (_) { }
        try { cmdPrompt.innerText = m; } catch (_) { }
    }

    function buildSVG(list, opts) {
        opts = opts || {};
        list = printList(list, opts.layers); // v259: SVG is a sheet, so it follows the screen's layers
        const ex = extentsOf(list);
        const padX = (ex.x1 - ex.x0) * 0.05 + 1e-6, padY = (ex.y1 - ex.y0) * 0.05 + 1e-6;
        const W = 1000, H = Math.max(200, Math.round(W * ((ex.y1 - ex.y0 + 2 * padY) / (ex.x1 - ex.x0 + 2 * padX))));
        const sc = (e, n) => [ ((e - ex.x0 + padX) / (ex.x1 - ex.x0 + 2 * padX)) * W, H - ((n - ex.y0 + padY) / (ex.y1 - ex.y0 + 2 * padY)) * H ];
        const _den = ex.x1 - ex.x0 + 2 * padX, _den2 = ex.y1 - ex.y0 + 2 * padY, _kx = W / _den;
        const _oxs = ((padX - ex.x0) / _den) * W, _oys = H + ((ex.y0 - padY) / _den2) * H; // the same frame SC_drawHatch uses, in this image's pixels
        let body = ''; let _nTint = 0, _cpN = 0;
        list.forEach(ent => {
            const col = ent.color || layerColor(ent.layer);
            if (ent.type === 'point') {
                const [x, y] = sc(ent.e, ent.n);
                body += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="4" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
                body += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="1.2" fill="' + col + '"/>';
                // v281: the sheet writes the same label fields as the PDF (code, name, Z), stacked top to bottom,
                // each line in the colour it has on screen. Arabic letters go in as plain text (the file is UTF-8).
                { let _pl = []; try { _pl = (window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : []) || []; } catch (_) { _pl = []; }
                  if (!_pl.length && ent.id) _pl = [{ t: String(ent.id), col: col }];
                  _pl = _pl.filter(ln => ln && String(ln.t == null ? '' : ln.t) !== '');
                  // a point on the bottom or top edge keeps its whole label inside the sheet
                  let _dy = 0; const _lh = 12, _top = y - 5;
                  if (_pl.length) { const _bot = _top + (_pl.length - 1) * _lh + _lh * 0.8; if (_bot > H - 2) _dy = (H - 2) - _bot; if (_top + _dy < 10) _dy = 10 - _top; }
                  _pl.forEach((ln, _i) => { const _t = String(ln.t); const _lc = col; // the sheet keeps one colour per point (layer colour), so an existing file does not change
                    body += '<text x="' + (x + 7).toFixed(2) + '" y="' + (_top + _i * _lh + _dy).toFixed(2) + '" font-size="12" fill="' + _lc + '" font-family="monospace">' + escXml(_t) + '</text>'; }); }
            } else if (ent.type === 'line') {
                const [x1, y1] = sc(ent.p1.e, ent.p1.n), [x2, y2] = sc(ent.p2.e, ent.p2.n);
                body += '<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '" stroke="' + col + '" stroke-width="1.5"/>';
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                const pp = ent.pts.map(p => { const [x, y] = sc(p.e, p.n); return x.toFixed(2) + ',' + y.toFixed(2); }).join(' ');
                const _hf = window.SC_hatchFill(ent);
                if (_hf) {
                    let d = ''; _hf.loops.forEach(L => { L.forEach((p, i) => { const [x, y] = sc(p.e, p.n); d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); }); d += 'Z'; });
                    if (_hf.solid) body += '<path d="' + d + '" fill="' + col + '" fill-rule="evenodd" opacity="0.9"/>';
                    else {
                        const _pl = window.SC_hatchPlan(ent, { px: _kx, ox: _oxs, oy: _oys, x0: 0, y0: 0, x1: W, y1: H });
                        if (!_pl || _pl.fallback) { _nTint++; body += '<path d="' + d + '" fill="' + col + '" fill-rule="evenodd" opacity="0.35"/>'; }
                        else {
                            const _id = 'hp' + (_cpN++);
                            body += '<clipPath id="' + _id + '"><path d="' + d + '" clip-rule="evenodd"/></clipPath><g clip-path="url(#' + _id + ')">';
                            if (_pl.segs && _pl.segs.length) { let pd = ''; for (let i = 0; i < _pl.segs.length; i += 4) { const [ax, ay] = sc(_pl.segs[i], _pl.segs[i + 1]), [bx, by] = sc(_pl.segs[i + 2], _pl.segs[i + 3]); pd += 'M' + ax.toFixed(2) + ' ' + ay.toFixed(2) + 'L' + bx.toFixed(2) + ' ' + by.toFixed(2); } body += '<path d="' + pd + '" fill="none" stroke="' + col + '" stroke-width="' + (_pl.lw * _kx).toFixed(2) + '" opacity="' + _pl.alpha + '"/>'; }
                            if (_pl.dots && _pl.dots.length) { let pd = ''; const r = (_pl.dotR || 0.6 / _kx) * _kx; for (let i = 0; i < _pl.dots.length; i += 2) { const [x, y] = sc(_pl.dots[i], _pl.dots[i + 1]); pd += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="' + col + '" opacity="' + _pl.alpha + '"/>'; } body += pd; }
                            if (_pl.circles && _pl.circles.length) { for (let i = 0; i < _pl.circles.length; i += 3) { const [x, y] = sc(_pl.circles[i], _pl.circles[i + 1]); body += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + (_pl.circles[i + 2] * _kx).toFixed(2) + '" fill="' + col + '" opacity="' + _pl.alpha + '"/>'; } }
                            if (_pl.tris && _pl.tris.length) { let pd = ''; for (let i = 0; i < _pl.tris.length; i += 6) { const [ax, ay] = sc(_pl.tris[i], _pl.tris[i + 1]), [bx, by] = sc(_pl.tris[i + 2], _pl.tris[i + 3]), [cx2, cy2] = sc(_pl.tris[i + 4], _pl.tris[i + 5]); pd += 'M' + ax.toFixed(2) + ' ' + ay.toFixed(2) + 'L' + bx.toFixed(2) + ' ' + by.toFixed(2) + 'L' + cx2.toFixed(2) + ' ' + cy2.toFixed(2) + 'Z'; } body += '<path d="' + pd + '" fill="none" stroke="' + col + '" stroke-width="' + (_pl.lw * _kx).toFixed(2) + '" opacity="' + _pl.alpha + '"/>'; }
                            body += '</g>';
                        }
                    }
                }
                body += (ent.closed ? '<polygon points="' : '<polyline points="') + pp + '" fill="none" stroke="' + col + '" stroke-width="1.5"' + (ent.closed ? '/>' : '/>');
            } else if (ent.type === 'circle') {
                const [cx, cy] = sc(ent.center.e, ent.center.n);
                const r = (ent.radius / (ex.x1 - ex.x0 + 2 * padX)) * W;
                body += '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
            } else if (ent.type === 'arc') {
                // v256: an arc is an arc, not a full circle. Sampled with the same angles the DXF writer uses, so SVG and DXF agree.
                // v258: one sampler for every exporter, so SVG and GeoJSON and SHP carry identical points.
                const pp = arcSamplePts(ent, 48).map(p => { const [px, py] = sc(p.e, p.n); return px.toFixed(2) + ',' + py.toFixed(2); });
                body += '<polyline points="' + pp.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
            } else if (ent.type === 'text' && ent.text) {
                const [x, y] = sc(ent.e, ent.n);
                const kx = W / (ex.x1 - ex.x0 + 2 * padX), fs = ent.h > 0 ? ent.h * kx : 14, deg = -(ent.angle || 0) * 180 / Math.PI, wf = ent.wf > 0 ? ent.wf : 1;
                const _A = window.SC_textAlign(ent), lines = String(ent.text).split('\n'), tsp = lines.map((t, i) => '<tspan x="0" dy="' + (i ? (fs * 1.25).toFixed(2) : 0) + '">' + escXml(t) + '</tspan>').join('');
                body += '<text transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + deg.toFixed(4) + ')' + (wf !== 1 ? ' scale(' + wf + ' 1)' : '') + '" x="0" y="0" font-size="' + fs.toFixed(3) + '"' + (_A.hf ? ' text-anchor="' + (_A.hf === 0.5 ? 'middle' : 'end') + '"' : '') + (_A.vf ? ' dominant-baseline="' + (_A.vf === 0.5 ? 'central' : (_A.vf === 1 ? 'hanging' : 'text-bottom')) + '"' : '') + ' fill="' + col + '" font-family="monospace">' + tsp + '</text>';
            }
        });
        noteTint(_nTint);
        return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">\n' +
            '<rect width="100%" height="100%" fill="' + (opts.bg || '#0a0e14') + '"/>\n' + body + '</svg>\n';
    }

    // v258: the PNG frame decision in ONE place, so the Save As note can never disagree with the file that is written.
    // The rule is the PDF's (js/saveas.js pdfHuge): a drawing more than 40 screen widths wide cannot show a 100 m arc
    // in a 1600 px image - the arc lands under one pixel and reads as a straight line - so the image is the current view.
    function pngFrame(list, opts) {
        const _area = (opts && opts.area) || '';
        list = printList(list, opts && opts.layers); // v259: the frame is measured on the items the image will actually hold
        try {
            const _w = (typeof width === 'number' ? width : 0), _sc = (typeof scale === 'number' && scale > 0 ? scale : 1);
            if (_w > 0 && typeof screenToWorld === 'function') {
                const _ex = extentsOf(list), _vw = _w / _sc, _ext = Math.max(_ex.x1 - _ex.x0, _ex.y1 - _ex.y0);
                const _winOf = () => {
                    const _a = screenToWorld(0, 0), _b = screenToWorld(_w, (typeof height === 'number' ? height : 0));
                    const win = { x0: Math.min(_a.e, _b.e), x1: Math.max(_a.e, _b.e), y0: Math.min(_a.n, _b.n), y1: Math.max(_a.n, _b.n) };
                    return (isFinite(win.x0) && win.x1 > win.x0 && win.y1 > win.y0) ? win : null;
                };
                // v258: the user's choice wins. 'view' = the part on screen, 'all' = the whole drawing, anything else = the
                // PDF's 40x rule (a drawing more than 40 screen widths wide would put a 100 m arc under one pixel).
                if (_area === 'view') { const _v = _winOf(); if (_v) return { view: true, win: _v, ext: _ext, vw: _vw }; }
                else if (_area !== 'all' && _ext > _vw * 40) { const _v = _winOf(); if (_v) return { view: true, win: _v, ext: _ext, vw: _vw }; }
                return { view: false, ext: _ext, vw: _vw };
            }
        } catch (e) { }
        return { view: false };
    }

    // ---------------- PNG (full drawing rendered offscreen from extents) ----------------
    function buildPNGDataURL(opts) {
        opts = opts || {};
        let list = printList(window.SC_exportScope || entities, opts.layers); // v259: the image shows what the screen shows
        let ex = extentsOf(list);
        // v258 (item 4): same rule as the PDF export, decided by pngFrame (the Save As screen shows the same answer).
        let _framedView = false;
        const _fr = pngFrame(list, opts);
        if (_fr.view) {
            list = (typeof inView === 'function') ? inView(list, _fr.win) : list;
            ex = _fr.win; _framedView = true;
        }
        const _padF = _framedView ? 0 : 0.05;
        const padX = (ex.x1 - ex.x0) * _padF + 1e-6, padY = (ex.y1 - ex.y0) * _padF + 1e-6;
        const W = 1600, H = Math.max(320, Math.round(W * ((ex.y1 - ex.y0 + 2 * padY) / (ex.x1 - ex.x0 + 2 * padX))));
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = opts.bg || '#0a0e14';
        ctx.fillRect(0, 0, W, H);
        const sc = (e, n) => [((e - ex.x0 + padX) / (ex.x1 - ex.x0 + 2 * padX)) * W, H - ((n - ex.y0 + padY) / (ex.y1 - ex.y0 + 2 * padY)) * H];
        ctx.lineWidth = 2; let _nTint = 0;
        const _den = ex.x1 - ex.x0 + 2 * padX, _den2 = ex.y1 - ex.y0 + 2 * padY, _kx = W / _den;
        const _oxs = ((padX - ex.x0) / _den) * W, _oys = H + ((ex.y0 - padY) / _den2) * H; // the same frame SC_drawHatch uses, in this image's pixels
        list.forEach(ent => {
            const col = ent.color || layerColor(ent.layer);
            ctx.strokeStyle = col; ctx.fillStyle = col;
            if (ent.type === 'point') {
                const [x, y] = sc(ent.e, ent.n);
                ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
                if (ent.id) { ctx.font = '20px monospace'; ctx.fillText(String(ent.id), x + 10, y - 8); }
            } else if (ent.type === 'line') {
                const [x1, y1] = sc(ent.p1.e, ent.p1.n), [x2, y2] = sc(ent.p2.e, ent.p2.n);
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                const _hf = window.SC_hatchFill(ent);
                if (_hf) {
                    const _hp = new Path2D(); _hf.loops.forEach(L => { L.forEach((p, i) => { const [x, y] = sc(p.e, p.n); if (i) _hp.lineTo(x, y); else _hp.moveTo(x, y); }); _hp.closePath(); });
                    const _a0 = ctx.globalAlpha;
                    if (_hf.solid) { ctx.globalAlpha = 0.9; ctx.fill(_hp, 'evenodd'); }
                    else {
                        const _pl = window.SC_hatchPlan(ent, { px: _kx, ox: _oxs, oy: _oys, x0: 0, y0: 0, x1: W, y1: H });
                        if (!_pl || _pl.fallback) { _nTint++; ctx.globalAlpha = 0.35; ctx.fill(_hp, 'evenodd'); }
                        else {
                            ctx.save(); ctx.clip(_hp, 'evenodd'); ctx.globalAlpha = _pl.alpha; ctx.lineWidth = Math.max(0.6, _pl.lw * _kx);
                            if (_pl.segs && _pl.segs.length) { const _sp = new Path2D(); for (let i = 0; i < _pl.segs.length; i += 4) { const [ax, ay] = sc(_pl.segs[i], _pl.segs[i + 1]), [bx, by] = sc(_pl.segs[i + 2], _pl.segs[i + 3]); _sp.moveTo(ax, ay); _sp.lineTo(bx, by); } ctx.stroke(_sp); }
                            if (_pl.dots && _pl.dots.length) { const r = Math.max(0.6, (_pl.dotR || 0.6 / _kx) * _kx); for (let i = 0; i < _pl.dots.length; i += 2) { const [x, y] = sc(_pl.dots[i], _pl.dots[i + 1]); ctx.fillRect(x - r, y - r, r * 2, r * 2); } }
                            if (_pl.circles && _pl.circles.length) { ctx.beginPath(); for (let i = 0; i < _pl.circles.length; i += 3) { const [x, y] = sc(_pl.circles[i], _pl.circles[i + 1]); const r = Math.max(0.6, _pl.circles[i + 2] * _kx); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); } ctx.fill(); }
                            if (_pl.tris && _pl.tris.length) { const _tp = new Path2D(); for (let i = 0; i < _pl.tris.length; i += 6) { const [ax, ay] = sc(_pl.tris[i], _pl.tris[i + 1]), [bx, by] = sc(_pl.tris[i + 2], _pl.tris[i + 3]), [cx2, cy2] = sc(_pl.tris[i + 4], _pl.tris[i + 5]); _tp.moveTo(ax, ay); _tp.lineTo(bx, by); _tp.lineTo(cx2, cy2); _tp.closePath(); } ctx.stroke(_tp); }
                            ctx.restore();
                        }
                    }
                    ctx.globalAlpha = _a0;
                }
                ctx.beginPath();
                ent.pts.forEach((p, i) => { const [x, y] = sc(p.e, p.n); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
                if (ent.closed) ctx.closePath();
                ctx.stroke();
            } else if (ent.type === 'circle') {
                const [cx, cy] = sc(ent.center.e, ent.center.n);
                const r = (ent.radius / (ex.x1 - ex.x0 + 2 * padX)) * W;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            } else if (ent.type === 'arc') {
                // v256: an arc is stroked along its own start and end angle, never as a full ring
                const _ap = arcSamplePts(ent, 48);
                ctx.beginPath();
                for (let i = 0; i < _ap.length; i++) { const [px, py] = sc(_ap[i].e, _ap[i].n); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
                ctx.stroke();
            } else if (ent.type === 'text' && ent.text) {
                const [x, y] = sc(ent.e, ent.n);
                const _A = window.SC_textAlign(ent);
                // v257 (1b): real height, real rotation and the width factor, the same numbers SVG and PDF use.
                const _kx = W / (ex.x1 - ex.x0 + 2 * padX), _fs = ent.h > 0 ? ent.h * _kx : 14, _wf = ent.wf > 0 ? ent.wf : 1, _ang = -(ent.angle || 0);
                ctx.save(); ctx.translate(x, y); if (_ang) ctx.rotate(_ang); if (_wf !== 1) ctx.scale(_wf, 1);
                ctx.font = _fs.toFixed(2) + 'px monospace';
                ctx.textAlign = _A.h; ctx.textBaseline = _A.v === 'middle' ? 'middle' : (_A.v === 'top' ? 'top' : (_A.v === 'bottom' ? 'bottom' : 'alphabetic'));
                String(ent.text).split('\n').forEach((ln, i) => { if (ln) ctx.fillText(ln, 0, i * _fs * 1.25); });
                ctx.restore();
            }
        });
        noteTint(_nTint);
        return cv.toDataURL('image/png');
    }
    function dataURLtoBytes(durl) {
        const b64 = durl.split(',')[1];
        const bin = atob(b64);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        return u8;
    }

    // ---------------- minimal vector PDF (one page, A4 landscape) ----------------
    function pdfEscape(s) {
        return String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)').replace(/[^\x20-\x7E]/g, ch => {
            const k = ch.charCodeAt(0);
            if (k >= 0xA0 && k <= 0xFF) return '\\' + k.toString(8).padStart(3, '0'); // Latin-1 (degree, plus-minus, accents) is in the PDF font
            window.__pdfLost = (window.__pdfLost || 0) + 1; return '?';
        });
    }
    function hexRgb(hex) {
        const m = /^#?([0-9a-f]{6})/i.exec(hex || '#58a6ff');
        const v = parseInt(m ? m[1] : '58a6ff', 16);
        return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
    }
    // text with characters outside Latin-1 (Arabic etc.) is shaped by the browser, drawn on a canvas and embedded as a 1-bit stencil image painted in the text colour
    function pdfNeedsImg(t) { return /[^\x00-\xFF]/.test(String(t)); }
    function pdfTextImg(txt, hPt, rtlForce) {
        try {
            const PX = 64, f = PX + 'px "Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif';
            const cv = document.createElement('canvas'), g = cv.getContext('2d');
            // v262 (Main 18:48): the text object's own rtl flag decides the direction, as it does on screen; a string with
            // Arabic in an ltr object printed reversed ("Plot \u0628" came out "\u0628 Plot").
            const _fs = /[\u0590-\u08FF\uFB1D-\uFEFF]|[A-Za-z]/.exec(txt);
            const rtl = _fs ? /[\u0590-\u08FF\uFB1D-\uFEFF]/.test(_fs[0]) : ((rtlForce === true || rtlForce === false) ? rtlForce : /[\u0590-\u08FF\uFB1D-\uFEFF]/.test(txt));
            g.font = f; g.direction = rtl ? 'rtl' : 'ltr';
            const w = Math.min(4000, Math.ceil(g.measureText(txt).width) + 8), h = Math.ceil(PX * 1.6);
            cv.width = w; cv.height = h;
            const g2 = cv.getContext('2d'); g2.font = f; g2.direction = rtl ? 'rtl' : 'ltr'; g2.textAlign = 'left'; g2.textBaseline = 'alphabetic'; g2.fillStyle = '#000';
            const base = Math.round(PX * 1.15);
            if (rtl) { g2.textAlign = 'right'; g2.fillText(txt, w - 4, base); } else g2.fillText(txt, 4, base);
            const d = g2.getImageData(0, 0, w, h).data, rb = (w + 7) >> 3;
            let bin = '';
            for (let y = 0; y < h; y++) {
                for (let bx = 0; bx < rb; bx++) {
                    let by = 0;
                    for (let k = 0; k < 8; k++) { const x = bx * 8 + k; const ink = x < w && d[(y * w + x) * 4 + 3] > 110; by = (by << 1) | (ink ? 0 : 1); }
                    bin += String.fromCharCode(by);
                }
            }
            const k = hPt / PX;
            return { w: w, h: h, bin: bin, wPt: w * k, hPt: h * k, below: (h - base) * k };
        } catch (_) { return null; }
    }
    // v259: paper sizes at closure level, so the sheet label and the save screen's note read the same table.
    const PAPER = { A4: [297, 210], A3: [420, 297], A2: [594, 420], A1: [841, 594], A0: [1189, 841] };
    const MMPT = 72 / 25.4; // points per millimetre, the same constant buildPDF uses
    // v259 (20d): one place that words how much of the drawing a sheet holds. The scale itself is never changed.
    // v260 (Main, 10:09): a small drawing used to read "of 0.0 m", which is a misleading zero. Same unit (metres),
    // but the decimals follow the size of the number so a real length never prints as zero. One formatter, used by the
    // sheet and by the save screen, so the paper and the screen cannot disagree.
    function lenNum(v) {
        const a = Math.abs(v);
        if (!isFinite(a)) return String(v);
        if (a >= 100) return String(Math.round(v));
        if (a >= 1) return (Math.round(v * 10) / 10).toFixed(1);
        const d = Math.min(6, Math.max(2, Math.ceil(-Math.log10(a || 1e-12)) + 2));
        return v.toFixed(d);
    }
    window.SC_fmt_len = lenNum;
    function showsText(visM, totM) { return 'shows ' + lenNum(visM) + ' m of ' + lenNum(totM) + ' m'; }
    function buildPDF(list, popt) {
        popt = popt || window.SC_pdfOpts || {};
        list = printList(list, popt.layers); // v259: the sheet prints what the screen shows unless the user asks for all layers
        window.__pdfLost = 0;
        const imgs = [];
        const mmPt = 72 / 25.4;
        // v257 (17): the PDF font is Courier (a PDF base-14 MONOSPACE font), the same advance the screen and the SVG use, so a text
        // that does not overlap on screen does not overlap on paper. Every Courier glyph is 600/1000 em, so the width is exact.
        const mctx = (() => { try { return document.createElement('canvas').getContext('2d'); } catch (_) { return null; } })();
        const txtW = (str, hPt) => String(str).length * hPt * 0.6;
        // v257 (17): the ink height of a Courier string, in em, for THIS string: capitals and digits 0.562, ascenders 0.629,
        // lowercase 0.426, descenders -0.157. The font size is chosen so the drawn ink measures the drawing's text height h.
        // Measured on the rendered PDF at 1200 dpi (Courier via the base-14 substitution): capitals 0.5634 em, digits up to 0.6354,
        // ascenders 0.6396, x-height 0.441. The tallest LETTER in the line sets the font size, so the letter ink measures the drawing's
        // text height whatever the string is (Main 17b: brackets, hyphens and descenders are not part of the measure).
        // v257 (17c): per-character ink fractions, averaged over two independent renderers (poppler and MuPDF, 600 dpi).
        // Courier's glyphs do NOT share one height: capitals 0.5625 em, digits 0.630, b/d 0.625, h/k/l/f 0.612, t 0.581,
        // x-height letters 0.425. Using one number for a whole class is what made letter ink land up to 12% short.
        // Brackets, hyphens and descenders are excluded from the measure (Main 17b), so they never set the size.
        const COU_EM_CAP = 0.5625;
        const courierInkEm = ch => {
            const c = String(ch);
            if (c >= '0' && c <= '9') return 0.630;
            if (c === 'b' || c === 'd') return 0.625;
            if (c === 'h' || c === 'k' || c === 'l' || c === 'f') return 0.612;
            if (c === 't') return 0.581;
            if (c === 'O' || c === 'C' || c === 'G' || c === 'Q' || c === 'S') return 0.590; // round capitals overshoot the flat cap height
            if (c >= 'A' && c <= 'Z') return COU_EM_CAP;
            if (c >= 'a' && c <= 'z') return 0.425;
            if (c === 'm' || c === 'w') return 0.425;
            return 0; // punctuation, brackets, spaces: not part of the ink measure
        };
        const courierTopEm = str => {
            let top = 0;
            for (const ch of String(str)) top = Math.max(top, courierInkEm(ch));
            return top || COU_EM_CAP;
        };
        const rot = (dx, dy, a) => [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
        const imgText = (str, hPt, x, y, col, ang, hf, vf, rtlForce) => {
            const im = pdfTextImg(String(str), hPt, rtlForce); if (!im) return false;
            imgs.push(im); ang = ang || 0;
            const o = rot(-(hf || 0) * im.wPt, -im.below - (vf || 0) * hPt * 0.72, ang), ca = Math.cos(ang), sa = Math.sin(ang);
            return 'q ' + col + ' rg ' + (im.wPt * ca).toFixed(3) + ' ' + (im.wPt * sa).toFixed(3) + ' ' + (-im.hPt * sa).toFixed(3) + ' ' + (im.hPt * ca).toFixed(3) + ' ' + (x + o[0]).toFixed(2) + ' ' + (y + o[1]).toFixed(2) + ' cm /Im' + imgs.length + ' Do Q\n';
        };
        // area: whole drawing, or the part of it inside the current screen view
        let win = null;
        if (popt.area === 'view' && typeof screenToWorld === 'function' && typeof width === 'number') {
            const a = screenToWorld(0, 0), b = screenToWorld(width, height);
            win = { x0: Math.min(a.e, b.e), x1: Math.max(a.e, b.e), y0: Math.min(a.n, b.n), y1: Math.max(a.n, b.n) };
            list = inView(list, win);
        }
        const ex = win ? { x0: win.x0, y0: win.y0, x1: win.x1, y1: win.y1 } : extentsOf(list);
        const dw = ex.x1 - ex.x0, dh = ex.y1 - ex.y0;
        const pp = PAPER[popt.paper] || PAPER.A4, land = dw >= dh;
        const PW = Math.round((land ? pp[0] : pp[1]) * mmPt), PH = Math.round((land ? pp[1] : pp[0]) * mmPt), M = Math.round(10 * mmPt);
        const padF = win ? 0 : 0.05, padX = dw * padF + 1e-6, padY = dh * padF + 1e-6;
        let s = Math.min((PW - 2 * M) / (dw + 2 * padX), (PH - 2 * M) / (dh + 2 * padY));
        // v257 (20): the drawing unit decides the paper scale. SC_dwgUnit is '' for many files (DXF/DWG that never declare
        // INSUNITS), and the old fallback was 1000 mm per unit, i.e. it assumed metres: a millimetre drawing then plotted
        // 1000x too large and the sheet came out with no ink on it. The unit now comes from SC_unitOf(), then SC_dwgUnit,
        // and a drawing that declares no unit is read as millimetres, which is what the app's own rebar drawings use.
        let uMm = 1; // v259 (20d): hoisted so the sheet label can say how much of the drawing is visible
        let _fitUsed = false, _unitAssumed = false;
        // v260 (Main, 10:11): the unit decides the ratio and the coverage on every sheet, including one asked to Fit page.
        // Resolving it only for a fixed scale made a Fit-page sheet of a metre drawing print a ratio 1000x too large.
        {
            let _u = ''; try { _u = (window.SC_unitOf ? window.SC_unitOf() : '') || window.SC_dwgUnit || ''; } catch (_) { _u = window.SC_dwgUnit || ''; }
            const _uMm = ({ millimeter: 1, millimeters: 1, centimeter: 10, centimeters: 10, inch: 25.4, inches: 25.4, foot: 304.8, feet: 304.8, meter: 1000, meters: 1000, metre: 1000, metres: 1000, unitless: 1 })[_u];
            uMm = (_uMm == null ? 1 : _uMm);
            _unitAssumed = (_u === '' || _u === 'unitless'); // v260: an explicit unitless file is the same millimetre assumption
        }
        if (popt.scale > 0) {
            const fitS = s;
            // v273 (Main, 10:48): an undeclared unit is read in the app's own world unit (metres) in the footer, so the
            // fixed scale must use the same unit. It used millimetres here, which printed "shows 27728 m of 1210 m".
            const _uScale = _unitAssumed ? 1000 : uMm;
            s = mmPt * _uScale / popt.scale;
            // A sheet with nothing on it is never the right answer: if the fixed scale would push the drawing off the page
            // by more than 200x, the unit reading is wrong, so the export falls back to fitting the sheet instead.
            if (s > fitS * 200) { s = fitS; _fitUsed = true; }
        }
        // v257 (20): at a fixed scale a drawing that is larger than the sheet gets a window over the drawing, not a hole in
        // the middle of its bounding box: the sheet is centred on the median entity position, so it always lands on content.
        // When the drawing fits, the usual centring is kept.
        const _over = ((dw + 2 * padX) * s > PW - 2 * M) || ((dh + 2 * padY) * s > PH - 2 * M);
        let _cx = (ex.x0 + ex.x1) / 2, _cy = (ex.y0 + ex.y1) / 2;
        if (popt.scale > 0 && _over) {
            const _ax = [], _ay = [], _st = Math.max(1, Math.floor(list.length / 4000));
            for (let _i = 0; _i < list.length; _i += _st) {
                const _e = list[_i]; let _p = null;
                if (_e.type === 'point' || _e.type === 'text') _p = { e: _e.e, n: _e.n };
                else if (_e.type === 'line') _p = { e: (_e.p1.e + _e.p2.e) / 2, n: (_e.p1.n + _e.p2.n) / 2 };
                else if (_e.pts && _e.pts.length) _p = { e: _e.pts[0].e, n: _e.pts[0].n };
                else if (_e.center) _p = { e: _e.center.e, n: _e.center.n };
                if (_p && isFinite(_p.e) && isFinite(_p.n)) { _ax.push(_p.e); _ay.push(_p.n); }
            }
            if (_ax.length > 2) {
                _ax.sort((a, b) => a - b); _ay.sort((a, b) => a - b);
                _cx = _ax[Math.floor(_ax.length / 2)]; _cy = _ay[Math.floor(_ay.length / 2)];
            }
        }
        const _fx = (popt.scale > 0 && _over) ? ((PW - 2 * M) / 2 - (_cx - ex.x0 + padX) * s) : ((PW - 2 * M) - (dw + 2 * padX) * s) / 2;
        const _fy = (popt.scale > 0 && _over) ? ((PH - 2 * M) / 2 - (_cy - ex.y0 + padY) * s) : ((PH - 2 * M) - (dh + 2 * padY) * s) / 2;
        const ox = M + _fx;
        const oy = M + _fy;
        const X = e => ox + (e - ex.x0 + padX) * s;
        const Y = n => oy + (n - ex.y0 + padY) * s;
        const lwOf = ent => (ent.lw > 0 ? Math.max(0.15, ent.lw * mmPt) : 0.5).toFixed(2);
        // v273 (Main, 10:48): the clip used to be the inner margin box, so a point label that runs into the right margin
        // was cut (a label ending at x 580.9 on a 595 pt page was clipped at 567 and printed "23.("). The clip is the
        // paper edge now (2 pt in), so nothing drawn inside the page is cut; content past the paper is still clipped.
        let c = 'q 2 2 ' + (PW - 4) + ' ' + (PH - 4) + ' re W n\n1 J 1 j\n';
        let _nTint = 0;
        list.forEach(ent => {
            let [r, g, b] = hexRgb(ent.color || layerColor(ent.layer));
            if (!ent.hatch && r >= 0.93 && g >= 0.93 && b >= 0.93) { r = 0; g = 0; b = 0; } // white prints black on white paper (AutoCAD plots colour 7 black)
            const col = r.toFixed(3) + ' ' + g.toFixed(3) + ' ' + b.toFixed(3);
            if (ent.type === 'point') {
                c += col + ' RG 0.8 w ' + (X(ent.e) - 3).toFixed(2) + ' ' + (Y(ent.n) - 3).toFixed(2) + ' 6 6 re S\n';
                c += col + ' RG 0.6 w ' + (X(ent.e) - 4).toFixed(2) + ' ' + Y(ent.n).toFixed(2) + ' m ' + (X(ent.e) + 4).toFixed(2) + ' ' + Y(ent.n).toFixed(2) + ' l S ' + X(ent.e).toFixed(2) + ' ' + (Y(ent.n) - 4).toFixed(2) + ' m ' + X(ent.e).toFixed(2) + ' ' + (Y(ent.n) + 4).toFixed(2) + ' l S\n';
                // v262 (Main 18:48): the sheet printed only the point name. It now prints every field the Label Fields
                // setting has on (code, name, Z), stacked, each in the colour it has on screen.
                {
                    let _pl = []; try { _pl = (window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : []) || []; } catch (_) { _pl = []; }
                    if (!_pl.length && ent.id) _pl = [{ t: String(ent.id), col: col }];
                    _pl.forEach((ln, _i) => {
                        const _ly = Y(ent.n) + 5 - _i * 9, _tx = String(ln.t);
                        let _lc = col; if (/^#[0-9a-fA-F]{6}$/.test(String(ln.col || ''))) { const _q = hexRgb(ln.col); _lc = _q[0].toFixed(3) + ' ' + _q[1].toFixed(3) + ' ' + _q[2].toFixed(3); }
                        // v273 (Main, 10:49): Courier is 0.6 em per character, so the real label width is known. A label that would
                        // end less than 8 pt from the paper edge moves to the left of its point; never past the left 8 pt either.
                        let _lx = X(ent.e) + 6; const _lw = _tx.length * 0.6 * 9;
                        if (_lx + _lw > PW - 8) _lx = X(ent.e) - 6 - _lw;
                        if (_lx < 8) _lx = 8;
                        if (pdfNeedsImg(_tx)) { const r2 = imgText(_tx, 9, _lx, _ly, _lc); if (r2) { c += r2; return; } }
                        c += 'BT /F1 9 Tf ' + _lc + ' rg ' + _lx.toFixed(2) + ' ' + _ly.toFixed(2) + ' Td (' + pdfEscape(_tx) + ') Tj ET\n';
                    });
                }
            } else if (ent.type === 'text' && ent.text) {
                // real world height, real rotation, width factor and justification (no forced size)
                String(ent.text).split('\n').forEach((ln, li) => {
                    if (!ln) return;
                    // v257 (17): the thing that must be right is the INK HEIGHT in the drawing, not the font size. capPt is the text height in
                    // points, which is what the ink must measure; Courier's capital height is 562/1000 em, so the font size is capPt/0.562.
                    const capPt = Math.min(5000, ent.h > 0 ? ent.h * s : 9);
                    if (popt.minText > 0 && capPt < popt.minText) return;
                    // v257 (17b): the LETTER height is the measure, so the font size is always the capital height: Courier capitals are 0.562 em,
                    // which makes a capital or a digit exactly capPt tall whatever else the string contains (brackets and descenders may add to
                    // the total ink box, and Main's criterion excludes them).
                    const hPt = capPt / courierTopEm(ln);
                    const a = ent.angle || 0, wf = ent.wf > 0 ? ent.wf : 1, _A = window.SC_textAlign(ent), hf = _A.hf, vf = _A.vf;
                    const lo = rot(0, -li * capPt * 1.25, a), x = X(ent.e) + lo[0], y = Y(ent.n) + lo[1];
                    if (pdfNeedsImg(ln)) { const r2 = imgText(ln, capPt, x, y, col, a, hf, vf, ent.rtl === true ? true : (ent.rtl === false ? false : undefined)); if (r2) { c += r2; return; } }
                    // DWG text drawn on screen with Hershey strokes: the Tz below matches the drawn WIDTH to the Hershey width, while the
                    // font size above keeps the ink height at the text height.
                    let herW = 0; try { if (ent.dw && window.SC_HER && SC_HER.ok(ln)) herW = SC_HER.width(ln, capPt) * wf; } catch (_) { herW = 0; }
                    const hvW = txtW(ln, hPt), _ink = capPt / hPt;
                    // v257 (17): with no Hershey width to match, the advance must stay 0.6 em of the TEXT HEIGHT (what the screen's monospace
                    // does), so the font size is scaled back down by the ink ratio - otherwise a bigger font size would also make the text wider.
                    const tzf = herW > 0 && hvW > 0 ? herW / hvW : _ink * wf, lineW = herW > 0 ? herW : hvW * tzf;
                    const o = rot(-hf * lineW, -vf * capPt * 0.72, a), ca = Math.cos(a), sa = Math.sin(a);
                    c += 'BT /F1 ' + hPt.toFixed(3) + ' Tf ' + (tzf * 100).toFixed(1) + ' Tz ' + col + ' rg ' + ca.toFixed(5) + ' ' + sa.toFixed(5) + ' ' + (-sa).toFixed(5) + ' ' + ca.toFixed(5) + ' ' + (x + o[0]).toFixed(2) + ' ' + (y + o[1]).toFixed(2) + ' Tm (' + pdfEscape(ln) + ') Tj ET\n';
                });
            } else if (ent.type === 'line' && ent.dw && ent.p1.e === ent.p2.e && ent.p1.n === ent.p2.n) {
                /* zero-length DWG line: nothing to draw */
            } else if (ent.type === 'line') {
                c += col + ' RG ' + lwOf(ent) + ' w ' + X(ent.p1.e).toFixed(2) + ' ' + Y(ent.p1.n).toFixed(2) + ' m ' + X(ent.p2.e).toFixed(2) + ' ' + Y(ent.p2.n).toFixed(2) + ' l S\n';
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                if (!ent.pts.length) return;
                const _hf = window.SC_hatchFill(ent);
                if (_hf) {
                    let _lp = ''; _hf.loops.forEach(L => { _lp += X(L[0].e).toFixed(2) + ' ' + Y(L[0].n).toFixed(2) + ' m '; L.slice(1).forEach(p => { _lp += X(p.e).toFixed(2) + ' ' + Y(p.n).toFixed(2) + ' l '; }); _lp += 'h '; });
                    if (_hf.solid) c += 'q ' + col + ' rg ' + _lp + 'f* Q\n';
                    else {
                        const _pl = window.SC_hatchPlan(ent, { px: s, ox: -ex.x0 * s, oy: ex.y1 * s, x0: 0, y0: 0, x1: PW, y1: PH });
                        if (!_pl || _pl.fallback) { _nTint++; c += 'q ' + col + ' rg ' + _lp + 'f* Q\n'; }
                        else {
                            c += 'q ' + _lp + 'W* n ' + col + ' RG ' + Math.max(0.15, _pl.lw * s).toFixed(2) + ' w ';
                            if (_pl.segs && _pl.segs.length) { for (let i = 0; i < _pl.segs.length; i += 4) { c += X(_pl.segs[i]).toFixed(2) + ' ' + Y(_pl.segs[i + 1]).toFixed(2) + ' m ' + X(_pl.segs[i + 2]).toFixed(2) + ' ' + Y(_pl.segs[i + 3]).toFixed(2) + ' l '; } c += 'S '; }
                            if (_pl.dots && _pl.dots.length) { c += col + ' rg '; const r = Math.max(0.3, (_pl.dotR || 0.6 / s) * s); for (let i = 0; i < _pl.dots.length; i += 2) { c += (X(_pl.dots[i]) - r).toFixed(2) + ' ' + (Y(_pl.dots[i + 1]) - r).toFixed(2) + ' ' + (r * 2).toFixed(2) + ' ' + (r * 2).toFixed(2) + ' re f '; } }
                            if (_pl.circles && _pl.circles.length) { c += col + ' rg '; for (let i = 0; i < _pl.circles.length; i += 3) { const r = Math.max(0.3, _pl.circles[i + 2] * s), k = 0.5523 * r, x = X(_pl.circles[i]), y = Y(_pl.circles[i + 1]); c += (x + r).toFixed(2) + ' ' + y.toFixed(2) + ' m ' + (x + r).toFixed(2) + ' ' + (y + k).toFixed(2) + ' ' + (x + k).toFixed(2) + ' ' + (y + r).toFixed(2) + ' ' + x.toFixed(2) + ' ' + (y + r).toFixed(2) + ' c ' + (x - k).toFixed(2) + ' ' + (y + r).toFixed(2) + ' ' + (x - r).toFixed(2) + ' ' + (y + k).toFixed(2) + ' ' + (x - r).toFixed(2) + ' ' + y.toFixed(2) + ' c ' + (x - r).toFixed(2) + ' ' + (y - k).toFixed(2) + ' ' + (x - k).toFixed(2) + ' ' + (y - r).toFixed(2) + ' ' + x.toFixed(2) + ' ' + (y - r).toFixed(2) + ' c ' + (x + k).toFixed(2) + ' ' + (y - r).toFixed(2) + ' ' + (x + r).toFixed(2) + ' ' + (y - k).toFixed(2) + ' ' + (x + r).toFixed(2) + ' ' + y.toFixed(2) + ' c f '; } }
                            if (_pl.tris && _pl.tris.length) { c += col + ' RG '; for (let i = 0; i < _pl.tris.length; i += 6) { c += X(_pl.tris[i]).toFixed(2) + ' ' + Y(_pl.tris[i + 1]).toFixed(2) + ' m ' + X(_pl.tris[i + 2]).toFixed(2) + ' ' + Y(_pl.tris[i + 3]).toFixed(2) + ' l ' + X(_pl.tris[i + 4]).toFixed(2) + ' ' + Y(_pl.tris[i + 5]).toFixed(2) + ' l h '; } c += 'S '; }
                            c += 'Q\n';
                        }
                    }
                }
                c += col + ' RG ' + lwOf(ent) + ' w ' + X(ent.pts[0].e).toFixed(2) + ' ' + Y(ent.pts[0].n).toFixed(2) + ' m ';
                ent.pts.slice(1).forEach(p => { c += X(p.e).toFixed(2) + ' ' + Y(p.n).toFixed(2) + ' l '; });
                if (ent.closed) c += 'h ';
                c += 'S\n';
            } else if (ent.type === 'arc' && ent.radius > 0) {
                let a0 = -ent.startAngle, a1 = -ent.endAngle;
                if (ent.ccw !== false) { while (a1 <= a0) a1 += 2 * Math.PI; } else { while (a1 >= a0) a1 -= 2 * Math.PI; }
                const nseg = Math.max(4, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 36)));
                c += col + ' RG ' + lwOf(ent) + ' w ';
                for (let q = 0; q <= nseg; q++) { const a = a0 + (a1 - a0) * q / nseg; c += X(ent.center.e + ent.radius * Math.cos(a)).toFixed(2) + ' ' + Y(ent.center.n + ent.radius * Math.sin(a)).toFixed(2) + (q ? ' l ' : ' m '); }
                c += 'S\n';
            } else if (ent.type === 'circle') {
                const cx = X(ent.center.e), cy = Y(ent.center.n), rr = ent.radius * s, k = 0.5523 * rr;
                c += col + ' RG ' + lwOf(ent) + ' w ' + (cx + rr).toFixed(2) + ' ' + cy.toFixed(2) + ' m ' +
                    (cx + rr).toFixed(2) + ' ' + (cy + k).toFixed(2) + ' ' + (cx + k).toFixed(2) + ' ' + (cy + rr).toFixed(2) + ' ' + cx.toFixed(2) + ' ' + (cy + rr).toFixed(2) + ' c ' +
                    (cx - k).toFixed(2) + ' ' + (cy + rr).toFixed(2) + ' ' + (cx - rr).toFixed(2) + ' ' + (cy + k).toFixed(2) + ' ' + (cx - rr).toFixed(2) + ' ' + cy.toFixed(2) + ' c ' +
                    (cx - rr).toFixed(2) + ' ' + (cy - k).toFixed(2) + ' ' + (cx - k).toFixed(2) + ' ' + (cy - rr).toFixed(2) + ' ' + cx.toFixed(2) + ' ' + (cy - rr).toFixed(2) + ' c ' +
                    (cx + k).toFixed(2) + ' ' + (cy - rr).toFixed(2) + ' ' + (cx + rr).toFixed(2) + ' ' + (cy - k).toFixed(2) + ' ' + (cx + rr).toFixed(2) + ' ' + cy.toFixed(2) + ' c S\n';
            }
        });
        // v257 (20b): the sheet says its own scale. A fixed scale that had to fall back says FIT, and a drawing whose file
        // declares no unit says the millimetre reading was assumed. A sheet that looks right at the wrong scale is worse
        // than an empty one, so the sheet never claims a scale it is not plotted at.
        // v260 (Main, 09:40): the footer is drawn AFTER the clipping state is closed. It used to be written inside the
        // clip (the page area starts at y = M) with its baseline at y = M/2, so the line sat below the clip edge: it was
        // in the PDF stream, a text extraction found it, and the paper never showed it. The paper is what counts.
        c += 'Q\n';
        {
            // v260 (Main, 10:09): the paper has to carry the ratio it was really plotted at, not only the word FIT.
            // v262 (Main 18:48): a board that declares no unit was labelled with the millimetre reading, so a metre board
            // printed "SCALE FIT 1:0" and "shows 0.0449 m of 0.0396 m". The printed sheet now reads an undeclared board in
            // the app's own world unit (metres) and says the unit is not declared instead of assuming mm.
            const _uDisp = _unitAssumed ? 1000 : uMm;
            const _effF = (s > 0 ? Math.round(MMPT * _uDisp / s) : 0);
            let _st = popt.scale > 0 ? ('SCALE 1:' + popt.scale) : ('SCALE FIT 1:' + _effF);
            if (popt.scale > 0 && _fitUsed) _st = 'SCALE FIT 1:' + _effF + ' - 1:' + popt.scale + ' too large for this sheet';
            if (_unitAssumed) _st += ' - UNITS NOT DECLARED (read as metres)';
            // v259 (20d): a fixed scale that is larger than the sheet keeps its scale (Main, 04:02) and the sheet says so:
            // the real scale plus how much of the drawing is on the paper, so nobody is told the sheet holds everything.
            // v260 (Main, 10:11): the same for a sheet asked to Fit page directly, not only for the fallback from a fixed scale.
            {
                const _vu = _uDisp / 1000, _visM = (PW - 2 * M) / s * _vu, _totM = (dw + 2 * padX) * _vu;
                // v274 (Main 13:00): ONE unambiguous statement. A fitted sheet says the single extent it was fitted to and whether text is in it,
                // plus the declared unit. Only a fixed scale that leaves part of the drawing off the paper says how much is shown.
                const _hasTxt = (list || []).some(e => e && (e.type === 'text' || e.type === 'mtext'));
                const _uName = ({ foot: 'feet', inch: 'inches', millimeter: 'millimetres', centimeter: 'centimetres', meter: 'metres' })[(window.SC_unitOf ? window.SC_unitOf() : '')];
                if (popt.scale > 0 && !_fitUsed && _visM < dw * _vu) _st += ' - paper extent ' + lenNum(_visM) + ' m, part of the drawing is off the sheet';
                else { _st += ' - extents ' + lenNum(dw * _vu) + ' m, ' + (_hasTxt ? 'text insertion points included, not text width' : 'geometry only'); if (!_unitAssumed && _uName) _st += ' - units ' + _uName; }
            }
            _st = _st.replace(/[()\\]/g, ' ');
            c += 'BT /F1 7 Tf 0.15 0.15 0.15 rg 1 0 0 1 ' + M + ' ' + (M / 2).toFixed(2) + ' Tm (' + _st + ') Tj ET\n';
            // v262 (Main 14:12): in the Arabic UI the footer also carries an Arabic line (second line, same words, same numbers).
            // Arabic goes through the existing image-text path (the base Courier font has no Arabic). Other languages: unchanged.
            try {
                if (typeof SC_lang === 'function' && SC_lang() === 'ar') {
                    const _n = x => String(x), _vu2 = _uDisp / 1000, _vis2 = (PW - 2 * M) / s * _vu2, _tot2 = (dw + 2 * padX) * _vu2;
                    let _ar = popt.scale > 0 ? ('مقياس الرسم 1:' + popt.scale) : ('مقياس الرسم (ملاءمة الصفحة) 1:' + _effF);
                    if (popt.scale > 0 && _fitUsed) _ar = 'مقياس الرسم (ملاءمة الصفحة) 1:' + _effF + ' - المقياس 1:' + popt.scale + ' أكبر من الورقة';
                    if (_unitAssumed) _ar += ' - الوحدة غير محددة (تقرأ بالمتر)';
                    if (popt.scale > 0 && !_fitUsed && _vis2 < dw * _vu2) _ar += ' - امتداد الورقة ' + lenNum(_vis2) + ' م، جزء من الرسم خارج الورقة';
                    else _ar += ' - الامتداد ' + lenNum(dw * _vu2) + ' م (' + ((list || []).some(e => e && (e.type === 'text' || e.type === 'mtext')) ? 'تشمل نقاط إدراج النص دون عرضه' : 'هندسة فقط') + ')';
                    const _r = imgText(_ar, 7, PW - M, 5, '0.15 0.15 0.15', 0, 1, 0);
                    if (_r) c += _r;
                }
            } catch (_) { }
        }
        const objects = [];
        objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        objects[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
        let xo = '';
        imgs.forEach((im, i) => { xo += '/Im' + (i + 1) + ' ' + (6 + i) + ' 0 R '; });
        objects[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >>' + (xo ? ' /XObject << ' + xo + '>>' : '') + ' >> >>';
        objects[4] = '<< /Length ' + c.length + ' >>\nstream\n' + c + 'endstream';
        objects[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>';
        imgs.forEach((im, i) => { objects[6 + i] = '<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ImageMask true /BitsPerComponent 1 /Length ' + im.bin.length + ' >>\nstream\n' + im.bin + '\nendstream'; });
        const NO = objects.length - 1;
        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        for (let i = 1; i <= NO; i++) {
            offsets[i] = pdf.length;
            pdf += i + ' 0 obj\n' + objects[i] + '\nendobj\n';
        }
        const xrefPos = pdf.length;
        pdf += 'xref\n0 ' + (NO + 1) + '\n0000000000 65535 f \n';
        for (let i = 1; i <= NO; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
        pdf += 'trailer\n<< /Size ' + (NO + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n';
        const u8 = new Uint8Array(pdf.length);
        for (let i = 0; i < pdf.length; i++) u8[i] = pdf.charCodeAt(i) & 0xff;
        noteTint(_nTint);
        if (window.__pdfLost && window.SC_toast) { try { window.SC_toast('PDF: ' + window.__pdfLost + ' character(s) (Arabic or other scripts) cannot be shown by the PDF font and print as ?. Use PNG, SVG or DXF to keep them.', 9000); } catch (_) { } }
        return u8;
    }

    // ---------------- Shapefile (points + polylines) + stored ZIP ----------------
    const CRC_TABLE = (() => {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            t[n] = c >>> 0;
        }
        return t;
    })();
    function crc32(u8) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
        return (c ^ 0xFFFFFFFF) >>> 0;
    }

    function shpWKT() {
        const sys = COORD_SYSTEMS.get(activeCoordSys) || COORD_SYSTEMS.get('UTM36N');
        const datum = (sys.a === 6378137.0 && Math.abs(sys.invF - 298.257223563) < 1e-6) ? 'WGS_1984' : 'Custom';
        return 'PROJCS["JannahCAD ' + activeCoordSys + '",GEOGCS["GCS_' + datum + '",DATUM["' + datum + '",SPHEROID["Ellipsoid",' + sys.a + ',' + sys.invF + ']],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",' + sys.lat0 + '],PARAMETER["central_meridian",' + sys.lon0 + '],PARAMETER["scale_factor",' + sys.k0 + '],PARAMETER["false_easting",' + sys.fe + '],PARAMETER["false_northing",' + sys.fn + '],UNIT["metre",1]]';
    }

    function buildShpPoints(points) {
        // SHP main file (shape type 1) + SHX index + DBF (NAME field)
        const n = points.length;
        const contentWords = 10; // shape type (4B) + X (8B) + Y (8B) = 20 bytes = 10 words
        const recWords = 4 + contentWords; // + 8-byte record header
        const shpLen = 50 + n * recWords; // words
        const shp = new DataView(new ArrayBuffer(shpLen * 2));
        const shx = new DataView(new ArrayBuffer((50 + n * 4) * 2));
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        points.forEach(p => { x0 = Math.min(x0, p.e); y0 = Math.min(y0, p.n); x1 = Math.max(x1, p.e); y1 = Math.max(y1, p.n); });
        if (!n) { x0 = y0 = 0; x1 = y1 = 0; }
        function header(dv, totalWords, nrec, withIndex) {
            dv.setInt32(0, 9994); dv.setInt32(24, totalWords); dv.setInt32(28, 1000, true); dv.setInt32(32, 1, true);
            dv.setFloat64(36, x0, true); dv.setFloat64(44, y0, true); dv.setFloat64(52, x1, true); dv.setFloat64(60, y1, true);
        }
        header(shp, shpLen);
        header(shx, 50 + n * 4);
        let off = 50;
        points.forEach((p, i) => {
            shp.setInt32(off * 2, i + 1); shp.setInt32(off * 2 + 4, contentWords);
            shp.setInt32(off * 2 + 8, 1, true);
            shp.setFloat64(off * 2 + 12, p.e, true); shp.setFloat64(off * 2 + 20, p.n, true);
            shx.setInt32(100 + i * 8, off); shx.setInt32(100 + i * 8 + 4, contentWords);
            off += recWords;
        });
        // DBF: version 3, fields NAME(C,48) + Z(N,12,3) + CODE(C,48), text as UTF-8 (a .cpg file says so); the .shp itself stays 2D point type 1
        const NL = 48, CL = 48, hLen = 32 + 96 + 1, rLen = 1 + NL + 12 + CL;
        const te = new TextEncoder();
        const fit = (str, w) => { let b = te.encode(String(str)); if (b.length <= w) return b; let k = w; while (k > 0 && (b[k] & 0xC0) === 0x80) k--; return b.subarray(0, k); };
        const dbf = new DataView(new ArrayBuffer(hLen + n * rLen + 1));
        const now = new Date();
        dbf.setUint8(0, 3); dbf.setUint8(1, now.getFullYear() - 1900); dbf.setUint8(2, now.getMonth() + 1); dbf.setUint8(3, now.getDate());
        dbf.setUint32(4, n, true); dbf.setUint16(8, hLen, true); dbf.setUint16(10, rLen, true);
        const fld = (o, nm, ty, ln, dc) => { for (let i = 0; i < nm.length; i++) dbf.setUint8(o + i, nm.charCodeAt(i)); dbf.setUint8(o + 11, ty.charCodeAt(0)); dbf.setUint8(o + 16, ln); if (dc) dbf.setUint8(o + 17, dc); };
        fld(32, 'NAME', 'C', NL); fld(64, 'Z', 'N', 12, 3); fld(96, 'CODE', 'C', CL);
        dbf.setUint8(hLen - 1, 0x0D);
        points.forEach((p, i) => {
            const base = hLen + i * rLen;
            dbf.setUint8(base, 0x20);
            const nb = fit(p.id || ('PT' + (i + 1)), NL);
            for (let j = 0; j < NL; j++) dbf.setUint8(base + 1 + j, j < nb.length ? nb[j] : 0x20);
            const zs = (+p.z || 0).toFixed(3).padStart(12, ' ').slice(-12);
            for (let j = 0; j < 12; j++) dbf.setUint8(base + 1 + NL + j, zs.charCodeAt(j));
            const cb = fit(p.code || '', CL);
            for (let j = 0; j < CL; j++) dbf.setUint8(base + 1 + NL + 12 + j, j < cb.length ? cb[j] : 0x20);
        });
        dbf.setUint8(hLen + n * rLen, 0x1A);
        return { shp: new Uint8Array(shp.buffer), shx: new Uint8Array(shx.buffer), dbf: new Uint8Array(dbf.buffer), prj: shpWKT() };
    }

    function buildShpLines(lines, shapeType) {
        // shape type 3 (polyline) or 5 (polygon); one part per entity.
        // Polygons always get their ring closed (spec requirement).
        const stype = shapeType || 3;
        const n = lines.length;
        let totalWords = 50;
        const recs = [];
        lines.forEach(ent => {
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts;
            const close = (stype === 5) || (ent.closed && ent.type !== 'line');
            const npt = pts.length + (close ? 1 : 0);
            const recordWords = 4 + 24 + npt * 8; // hdr + fixed content (48B=24w) + pts (16B each)
            recs.push({ npt });
            totalWords += recordWords;
        });
        const shp = new DataView(new ArrayBuffer(totalWords * 2));
        const shx = new DataView(new ArrayBuffer((50 + n * 4) * 2));
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        lines.forEach(ent => {
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts;
            pts.forEach(p => { x0 = Math.min(x0, p.e); y0 = Math.min(y0, p.n); x1 = Math.max(x1, p.e); y1 = Math.max(y1, p.n); });
        });
        if (!n) { x0 = y0 = 0; x1 = y1 = 0; }
        function header(dv, tw, shapeType) {
            dv.setInt32(0, 9994); dv.setInt32(24, tw); dv.setInt32(28, 1000, true); dv.setInt32(32, shapeType, true);
            dv.setFloat64(36, x0, true); dv.setFloat64(44, y0, true); dv.setFloat64(52, x1, true); dv.setFloat64(60, y1, true);
        }
        header(shp, totalWords, stype); header(shx, 50 + n * 4, stype);
        let off = 50;
        lines.forEach((ent, i) => {
            let pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts.slice();
            const close = (stype === 5) || (ent.closed && ent.type !== 'line');
            if (close && pts.length) pts = pts.concat([pts[0]]);
            const npt = pts.length;
            const contentWords = 24 + npt * 8;
            shp.setInt32(off * 2, i + 1); shp.setInt32(off * 2 + 4, contentWords);
            let p = off * 2 + 8;
            shp.setInt32(p, stype, true);
            let rx0 = Infinity, ry0 = Infinity, rx1 = -Infinity, ry1 = -Infinity;
            pts.forEach(pt => { rx0 = Math.min(rx0, pt.e); ry0 = Math.min(ry0, pt.n); rx1 = Math.max(rx1, pt.e); ry1 = Math.max(ry1, pt.n); });
            shp.setFloat64(p + 4, rx0, true); shp.setFloat64(p + 12, ry0, true); shp.setFloat64(p + 20, rx1, true); shp.setFloat64(p + 28, ry1, true);
            shp.setInt32(p + 36, 1, true); shp.setInt32(p + 40, npt, true); shp.setInt32(p + 44, 0, true);
            pts.forEach((pt, j) => { shp.setFloat64(p + 48 + j * 16, pt.e, true); shp.setFloat64(p + 48 + j * 16 + 8, pt.n, true); });
            shx.setInt32(100 + i * 8, off); shx.setInt32(100 + i * 8 + 4, contentWords);
            off += 4 + contentWords;
        });
        const hLen = 32 + 32 + 1, rLen = 1 + 16;
        const dbf = new DataView(new ArrayBuffer(hLen + n * rLen + 1));
        const now = new Date();
        dbf.setUint8(0, 3); dbf.setUint8(1, now.getFullYear() - 1900); dbf.setUint8(2, now.getMonth() + 1); dbf.setUint8(3, now.getDate());
        dbf.setUint32(4, n, true); dbf.setUint16(8, hLen, true); dbf.setUint16(10, rLen, true);
        for (let i = 0; i < 4; i++) dbf.setUint8(32 + i, 'NAME'.charCodeAt(i));
        dbf.setUint8(32 + 11, 'C'.charCodeAt(0)); dbf.setUint8(32 + 16, 16);
        dbf.setUint8(hLen - 1, 0x0D);
        lines.forEach((ent, i) => {
            const base = hLen + i * rLen;
            dbf.setUint8(base, 0x20);
            const nm = ('FEAT' + (i + 1)).slice(0, 16);
            for (let j = 0; j < 16; j++) dbf.setUint8(base + 1 + j, j < nm.length ? nm.charCodeAt(j) : 0x20);
        });
        dbf.setUint8(hLen + n * rLen, 0x1A);
        return { shp: new Uint8Array(shp.buffer), shx: new Uint8Array(shx.buffer), dbf: new Uint8Array(dbf.buffer), prj: shpWKT() };
    }

    function buildZip(files) {
        // files: [{name, data:Uint8Array}] - stored (no compression)
        let out = [];
        const central = [];
        let offset = 0;
        const encoder = new TextEncoder();
        files.forEach(f => {
            const nameU8 = encoder.encode(f.name);
            const crc = crc32(f.data);
            const lh = new DataView(new ArrayBuffer(30));
            lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0, true);
            lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);
            lh.setUint32(14, crc, true); lh.setUint32(18, f.data.length, true); lh.setUint32(22, f.data.length, true);
            lh.setUint16(26, nameU8.length, true); lh.setUint16(28, 0, true);
            out.push(new Uint8Array(lh.buffer), nameU8, f.data);
            const ch = new DataView(new ArrayBuffer(46));
            ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
            ch.setUint32(16, crc, true); ch.setUint32(20, f.data.length, true); ch.setUint32(24, f.data.length, true);
            ch.setUint16(28, nameU8.length, true); ch.setUint32(42, offset, true);
            central.push({ dv: new Uint8Array(ch.buffer), name: nameU8 });
            offset += 30 + nameU8.length + f.data.length;
        });
        const cdStart = offset;
        let cdLen = 0;
        central.forEach(c => { out.push(c.dv, c.name); cdLen += 46 + c.name.length; });
        const eocd = new DataView(new ArrayBuffer(22));
        eocd.setUint32(0, 0x06054b50, true);
        eocd.setUint16(8, files.length, true); eocd.setUint16(10, files.length, true);
        eocd.setUint32(12, cdLen, true); eocd.setUint32(16, cdStart, true);
        out.push(new Uint8Array(eocd.buffer));
        const total = out.reduce((a, b) => a + b.length, 0);
        const zip = new Uint8Array(total);
        let pos = 0;
        out.forEach(part => { zip.set(part, pos); pos += part.length; });
        return zip;
    }

    function buildShapefileZip(list) {
        const points = ptsOf(list);
        // v258 (item 1b): an arc is written as an open polyline part (shape type 3), sampled exactly like SVG/GeoJSON/DXF.
        // Before this an arc was in none of the three lists and every curve was dropped from the shapefile without a word.
        const openLines = list.filter(e => e.type === 'line' || ((e.type === 'pline' || e.type === 'rect') && !e.closed && e.pts && e.pts.length > 1))
            .concat(list.filter(e => e.type === 'arc' && e.center && e.radius > 0).map(e => ({ type: 'pline', pts: arcSamplePts(e, 48), closed: false })));
        // v3558: a circle is written as a closed polygon ring, sampled with the same 48 steps the arc sampler uses.
        // Before this a circle was in none of the three lists, so it left the shapefile without a word.
        const circleRings = list.filter(e => e.type === 'circle' && e.center && e.radius > 0).map(e => {
            const ring = [], N = 48;
            for (let i = 0; i < N; i++) { const t = Math.PI * 2 * i / N; ring.push({ e: e.center.e + e.radius * Math.cos(t), n: e.center.n + e.radius * Math.sin(t) }); }
            return { type: 'pline', pts: ring, closed: true };
        });
        const polygons = list.filter(e => (e.type === 'pline' || e.type === 'rect') && e.closed && e.pts && e.pts.length > 2).concat(circleRings);
        const files = [];
        const enc = new TextEncoder();
        if (points.length) {
            const p = buildShpPoints(points);
            files.push({ name: 'points.shp', data: p.shp }, { name: 'points.shx', data: p.shx }, { name: 'points.dbf', data: p.dbf }, { name: 'points.cpg', data: enc.encode('UTF-8') }, { name: 'points.prj', data: enc.encode(p.prj) });
        }
        if (openLines.length) {
            const l = buildShpLines(openLines, 3);
            files.push({ name: 'lines.shp', data: l.shp }, { name: 'lines.shx', data: l.shx }, { name: 'lines.dbf', data: l.dbf }, { name: 'lines.prj', data: enc.encode(l.prj) });
        }
        if (polygons.length) {
            const g = buildShpLines(polygons, 5);
            files.push({ name: 'polygons.shp', data: g.shp }, { name: 'polygons.shx', data: g.shx }, { name: 'polygons.dbf', data: g.dbf }, { name: 'polygons.prj', data: enc.encode(g.prj) });
        }
        if (!files.length) files.push({ name: 'EMPTY.txt', data: enc.encode('No points or lines to export.') });
        return buildZip(files);
    }

    // ---------------- ZIP reader + Shapefile import ----------------
    async function readZipEntries(u8) {
        // locate End Of Central Directory
        let eocd = -1;
        for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
            if (u8[i] === 0x50 && u8[i + 1] === 0x4B && u8[i + 2] === 0x05 && u8[i + 3] === 0x06) { eocd = i; break; }
        }
        if (eocd < 0) throw new Error('not a zip');
        const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        const count = dv.getUint16(eocd + 10, true);
        let p = dv.getUint32(eocd + 16, true);
        const entries = {};
        for (let i = 0; i < count; i++) {
            if (dv.getUint32(p, true) !== 0x02014b50) break;
            const method = dv.getUint16(p + 10, true);
            const csize = dv.getUint32(p + 20, true);
            const nlen = dv.getUint16(p + 28, true);
            const elen = dv.getUint16(p + 30, true);
            const clen = dv.getUint16(p + 32, true);
            const lho = dv.getUint32(p + 42, true);
            const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
            const lnlen = dv.getUint16(lho + 26, true);
            const lelen = dv.getUint16(lho + 28, true);
            const dataStart = lho + 30 + lnlen + lelen;
            let data = u8.subarray(dataStart, dataStart + csize);
            if (method === 8) {
                const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
                data = new Uint8Array(await new Response(stream).arrayBuffer());
            } else if (method !== 0) {
                throw new Error('unsupported zip method ' + method);
            } else {
                data = data.slice();
            }
            entries[name] = data;
            p += 46 + nlen + elen + clen;
        }
        return entries;
    }

    // DBF text: UTF-8 when valid, else the code page from the .cpg file or the DBF language byte (offset 29).
    function dbfDecode(bytes, u8, cpg) {
        try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (_) { }
        const LD = { 0xC9: 'windows-1251', 0xC8: 'windows-1250', 0x57: 'windows-1252', 0x03: 'windows-1252', 0x7E: 'windows-1256', 0xCB: 'windows-1253', 0xCA: 'windows-1254', 0x4D: 'gbk', 0x4E: 'euc-kr', 0x7B: 'shift_jis', 0x78: 'big5', 0x65: 'ibm866', 0x26: 'ibm866' };
        const c = String(cpg || '').trim().toLowerCase();
        let lab = /1256/.test(c) ? 'windows-1256' : /1251/.test(c) ? 'windows-1251' : /1250/.test(c) ? 'windows-1250' : /1252/.test(c) ? 'windows-1252' : /gb|936/.test(c) ? 'gbk' : /8859-?6/.test(c) ? 'iso-8859-6' : (LD[u8[29]] || 'windows-1252');
        try { return new TextDecoder(lab).decode(bytes); } catch (_) { return new TextDecoder('windows-1252').decode(bytes); }
    }
    function readDbfNames(u8, cpg, rx) {
        const NM = rx || /^(NAME|POINT_?ID|PT_?ID|POINT|PNT|LABEL|ID|NO|NUMBER|NUM)$/i;
        const names = [];
        try {
            const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
            const nrec = dv.getUint32(4, true), hLen = dv.getUint16(8, true), rLen = dv.getUint16(10, true);
            let nameOff = -1, nameLen = 0, off = 32, nameKey = '';
            while (off + 32 <= hLen && dv.getUint8(off) !== 0x0D) {
                const fname = new TextDecoder().decode(u8.subarray(off, off + 11)).replace(/\0.*$/, '');
                const flen = dv.getUint8(off + 16);
                if (NM.test(fname) && (nameOff < 0 || /^(NAME|CODE)$/i.test(fname))) { nameOff = off - 32; nameLen = flen; nameKey = fname.toUpperCase(); }
                off += 32;
            }
            if (nameOff < 0) return names;
            // field offsets are cumulative from byte 1 of each record
            let cum = 1, off2 = 32;
            while (off2 + 32 <= hLen && dv.getUint8(off2) !== 0x0D) {
                const fname = new TextDecoder().decode(u8.subarray(off2, off2 + 11)).replace(/\0.*$/, '');
                if (fname.toUpperCase() === nameKey) { nameOff = cum; break; }
                cum += dv.getUint8(off2 + 16);
                off2 += 32;
            }
            for (let i = 0; i < nrec; i++) {
                const base = hLen + i * rLen + nameOff;
                names.push(dbfDecode(u8.subarray(base, base + nameLen), u8, cpg).replace(/\0/g, '').trim());
            }
        } catch (e) { /* names optional */ }
        return names;
    }

    function readDbfZ(u8) {
        const zs = [];
        try {
            const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
            const nrec = dv.getUint32(4, true), hLen = dv.getUint16(8, true), rLen = dv.getUint16(10, true);
            let cum = 1, zOff = -1, zLen = 0, off = 32;
            while (off + 32 <= hLen && dv.getUint8(off) !== 0x0D) {
                const fname = new TextDecoder().decode(u8.subarray(off, off + 11)).replace(/\0.*$/, '');
                if (fname.toUpperCase() === 'Z') { zOff = cum; zLen = dv.getUint8(off + 16); break; }
                cum += dv.getUint8(off + 16); off += 32;
            }
            if (zOff < 0) return zs;
            for (let i = 0; i < nrec; i++) { const base = hLen + i * rLen + zOff; const v = parseFloat(new TextDecoder().decode(u8.subarray(base, base + zLen)).trim()); zs.push(isFinite(v) ? v : 0); }
        } catch (e) { /* Z optional */ }
        return zs;
    }

    function parseShp(u8) {
        const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        if (dv.getInt32(0) !== 9994) throw new Error('not a shapefile');
        const stype = dv.getInt32(32, true);
        const recs = [];
        let off = 100;
        while (off + 8 <= u8.length) {
            const clen = dv.getInt32(off + 4) * 2; // bytes
            const base = off + 8;
            if (base + clen > u8.length) break;
            const rt = dv.getInt32(base, true);
            if (rt === 1) {
                recs.push({ type: 1, e: dv.getFloat64(base + 4, true), n: dv.getFloat64(base + 12, true) });
            } else if (rt === 3 || rt === 5) {
                const nParts = dv.getInt32(base + 36, true), nPts = dv.getInt32(base + 40, true);
                const pts = [];
                for (let j = 0; j < nPts; j++) pts.push({ e: dv.getFloat64(base + 48 + j * 16, true), n: dv.getFloat64(base + 48 + j * 16 + 8, true), z: 0 });
                recs.push({ type: rt, pts: pts });
            }
            off = base + clen;
        }
        return { stype, recs };
    }

    window.SC_importShapefileZip = async function (u8) {
        try {
            const entries = await readZipEntries(u8);
            const shpNames = Object.keys(entries).filter(n => n.toLowerCase().endsWith('.shp'));
            const kmlName = Object.keys(entries).find(n => /(^|\/)doc\.kml$/i.test(n)) || Object.keys(entries).find(n => /\.kml$/i.test(n));
            if (!shpNames.length && kmlName) { // KMZ = zipped KML. v298: every .kml inside is read (before, only the first), merged as one document
                const kmls = Object.keys(entries).filter(n => /\.kml$/i.test(n) && !/(^|\/)__MACOSX\//.test(n)).sort((a, b) => (a === kmlName ? -1 : b === kmlName ? 1 : 0));
                const dec = n => new TextDecoder('utf-8').decode(entries[n]);
                if (kmls.length < 2) { parseImportedText(dec(kmlName)); return; }
                const pms = []; kmls.forEach(n => { (dec(n).match(/<Placemark\b[\s\S]*?<\/Placemark>/g) || []).forEach(x => pms.push(x)); });
                parseImportedText('<?xml version="1.0"?><kml><Document>' + pms.join('\n') + '</Document></kml>');
                try { cmdPrompt.innerText += ' | ' + kmls.length + ' KML FILES READ (' + kmls.map(n => n.split('/').pop()).join(', ') + ')'; } catch (_) { }
                return;
            }
            if (!shpNames.length) { cmdPrompt.innerText = 'ZIP: NO SHAPEFILE (.shp) INSIDE'; return; }
            const out = [];
            shpNames.forEach(sn => {
                const { recs } = parseShp(entries[sn]);
                const dbfName = sn.replace(/\.shp$/i, '.dbf');
                const cpgE = entries[dbfName.replace(/\.dbf$/i, '.cpg')]; const names = entries[dbfName] ? readDbfNames(entries[dbfName], cpgE ? new TextDecoder().decode(cpgE) : '') : [];
                const codesAll = entries[dbfName] ? readDbfNames(entries[dbfName], cpgE ? new TextDecoder().decode(cpgE) : '', /^(CODE|DESC|DESCRIPT|DESCRIPTION|FEATURE|FEATURECODE|FC|REMARK|REMARKS)$/i) : [];
                const zsAll = entries[dbfName] ? readDbfZ(entries[dbfName]) : [];
                recs.forEach((r, i) => {
                    const nm = names[i] || '';
                    if (r.type === 1) out.push({ type: 'point', id: nm || '', fromFile: !nm, e: r.e, n: r.n, z: zsAll[i] || 0, code: codesAll[i] || '', layer: 'POINTS' });
                    else if (r.type === 3 || r.type === 5) {
                        let pts = r.pts;
                        const closed = r.type === 5;
                        if (closed && pts.length > 1) {
                            const a = pts[0], b = pts[pts.length - 1];
                            if (SC_tol.below(Math.abs(a.e - b.e), SC_tol.M.POINT) && SC_tol.below(Math.abs(a.n - b.n), SC_tol.M.POINT)) pts = pts.slice(0, -1);
                        }
                        if (pts.length > 1) out.push({ type: 'pline', pts: pts, closed: closed, layer: 'IMPORT' });
                    }
                });
            });
            window.SC_importEntities(out, 'SHAPEFILE');
        } catch (e) {
            cmdPrompt.innerText = 'SHAPEFILE IMPORT ERROR: ' + e.message;
        }
    };

    // ---------------- delivery helper ----------------
    function triggerDownloadBin(u8, filename, mime) {
        const blob = new Blob([u8], { type: mime || 'application/octet-stream' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        cmdPrompt.innerText = 'EXPORTED: ' + filename;
    }

    // ---------------- testable surface ----------------
    window.SC_fmt = {
        viewCount: viewCount,
        buildDelimited, parseDelimited, detectOrder, splitFields, qField, buildGeoJSON, parseGeoJSON, buildGPX, parseGPX,
        buildJSON, buildLandXML, buildSVG, buildPNGDataURL, pngFrame, dataURLtoBytes, buildPDF,
        buildShpPoints, buildShpLines, buildZip, buildShapefileZip, shpWKT, ORDERS,
        printList: printList, printVisible: printVisible,
        readZipEntries, parseShp, readDbfNames
    };
    // v259 (20d): the save screen asks for the same numbers the sheet prints. Same inputs, same arithmetic, same wording.
    window.SC_fmt_pdfScaleInfo = function (list, popt) {
        popt = popt || window.SC_pdfOpts || {};
        let l = list || [];
        if (popt.area === 'view' && typeof screenToWorld === 'function' && typeof width === 'number') {
            const a = screenToWorld(0, 0), b = screenToWorld(width, height);
            const w = { x0: Math.min(a.e, b.e), x1: Math.max(a.e, b.e), y0: Math.min(a.n, b.n), y1: Math.max(a.n, b.n) };
            l = inView(l, w);
        }
        if (!l.length) return { text: '' };
        const ex = extentsOf(l), dw = ex.x1 - ex.x0, dh = ex.y1 - ex.y0;
        if (!(isFinite(dw) && isFinite(dh)) || (dw <= 0 && dh <= 0)) return { text: '' };
        const pp = PAPER[popt.paper] || PAPER.A4, land = dw >= dh;
        const PW = Math.round((land ? pp[0] : pp[1]) * MMPT), PH = Math.round((land ? pp[1] : pp[0]) * MMPT), M = Math.round(10 * MMPT);
        const padX = dw * 0.05 + 1e-6, padY = dh * 0.05 + 1e-6;
        let s = Math.min((PW - 2 * M) / (dw + 2 * padX), (PH - 2 * M) / (dh + 2 * padY));
        let uMm = 1, fitUsed = false, assumed = false;
        // v260 (Main, 10:11): same hoist as buildPDF, so the screen and the paper read the unit on a Fit-page sheet too.
        {
            let _u = ''; try { _u = (window.SC_unitOf ? window.SC_unitOf() : '') || window.SC_dwgUnit || ''; } catch (_) { _u = window.SC_dwgUnit || ''; }
            const _uMm = ({ millimeter: 1, millimeters: 1, centimeter: 10, centimeters: 10, inch: 25.4, inches: 25.4, foot: 304.8, feet: 304.8, meter: 1000, meters: 1000, metre: 1000, metres: 1000, unitless: 1 })[_u];
            uMm = (_uMm == null ? 1 : _uMm);
            assumed = (_u === '' || _u === 'unitless'); // v260: explicit unitless is the same millimetre assumption
        }
        if (popt.scale > 0) {
            const fitS = s;
            const _uScale = assumed ? 1000 : uMm; // v273: same unit rule as the sheet
            s = MMPT * _uScale / popt.scale;
            if (s > fitS * 200) { s = fitS; fitUsed = true; }
        }
        const vu = uMm / 1000, visM = (PW - 2 * M) / s * vu, totM = (dw + 2 * padX) * vu;
        // v260 (Main, 09:40): the screen must say the scale the sheet is really at. When a fixed scale was too large the
        // export falls back to fitting, so the executed ratio is the fit ratio, not the one that was asked for.
        const effScale = s > 0 ? Math.round(MMPT * uMm / s) : 0;
        const scaleTxt = popt.scale > 0 ? ('1:' + popt.scale) : 'FIT';
        return { scale: popt.scale, fitUsed: fitUsed, assumed: assumed, effScale: effScale, visM: visM, totM: totM, s: s, uMm: uMm, text: showsText(visM, totM), scaleTxt: scaleTxt };
    };
    window.SC_triggerDownloadBin = triggerDownloadBin;

    // ---------------- shared import helpers ----------------
    window.SC_importEntities = function (list, label) {
        // v298 (Main): an item that is skipped always says why (GPX lat/lon that are not degrees).
        const gj = (label === 'GPX' && window.SC_gpxRejected > 0) ? window.SC_gpxRejected : 0;
        const why = gj ? ': ' + gj + ' lat/lon value(s) are not degrees (impossible numbers, looks like E/N)' : '';
        if (!list || !list.length) { cmdPrompt.innerText = 'NOTHING FOUND IN ' + (label || 'FILE') + why; return; }
        saveHistory();
        list.forEach(e => entities.push(e));
        closeModal();
        zoomExtents();
        cmdPrompt.innerText = 'IMPORTED ' + list.length + ' ITEMS (' + (label || 'FILE') + ')' + (gj ? ' | SKIPPED ' + gj + ' lat/lon value(s): not degrees' : '');
    };

    // Advanced delimited-text import with user-controlled options.
    // Auto-detects the delimiter from the first non-empty line; the old
    // parseImportedText path stays the untouched default for CSV/TXT.
    // v266 (Main 07:52): the import dialog assumed ID, E, N, Z, Code, so a file exported as E, N, Z, ID, Code or
    // ID, N, E, Z, Code came back with every column shifted. Read the order out of the file: a header row names the
    // columns exactly; without one, the columns are told apart by their content (an id is a small whole number, the
    // two large columns are the coordinates, the small one is Z, the one that is not a number is the code).
    function detectOrder(lines, delimKey) {
        const delim = DELIMS[delimKey] || ',';
        const rows = lines.map(l => splitFields(l, delim)).filter(r => r.length && r.some(x => x !== ''));
        if (!rows.length) return null;
        const H = { point_id: 'id', id: 'id', p: 'id', pt: 'id', no: 'id', easting: 'e', east: 'e', x: 'e', northing: 'n', north: 'n', y: 'n', elevation: 'z', elev: 'z', z: 'z', rl: 'z', code: 'code', desc: 'code', description: 'code', latitude: 'lat', lat: 'lat', longitude: 'lon', lon: 'lon' };
        const hk = rows[0].map(c => H[String(c).toLowerCase().replace(/[^a-z_]/g, '')] || null);
        if (hk.filter(Boolean).length >= 3 && new Set(hk.filter(Boolean)).size === hk.filter(Boolean).length) {
            const arr = hk.map(x => x).filter(Boolean);
            return { arr, skip: 1, exact: true };
        }
        const body = rows.slice(0, 40);
        const nCols = Math.max.apply(null, body.map(r => r.length));
        const num = v => { const x = Number(String(v).replace(',', '.')); return isFinite(x) ? x : NaN; };
        const colStats = [];
        for (let i = 0; i < nCols; i++) {
            const vals = body.map(r => r[i]).filter(v => v !== undefined && v !== '');
            const nums = vals.map(num).filter(x => !isNaN(x));
            colStats.push({ i, n: vals.length, numeric: nums.length === vals.length, allInt: nums.every(x => Math.abs(x - Math.round(x)) < 1e-9), maxAbs: nums.length ? Math.max.apply(null, nums.map(Math.abs)) : 0, sample: vals[0] });
        }
        const textCol = colStats.find(c => !c.numeric && c.n > 0 && !/^[\d.\-+]+$/.test(c.sample));
        const nums = colStats.filter(c => c.numeric);
        const big = nums.filter(c => c.maxAbs >= 1000).sort((a, b) => b.maxAbs - a.maxAbs);
        const small = nums.filter(c => c.maxAbs < 1000);
        if (big.length >= 2 && small.length >= 1) {
            let N = big[0], E = big[1]; // in a projected grid the northing usually carries the larger value
            // v274 (Main 19:11): the larger-value rule is only a guess. When the two values are within 2x of each other (500000.123 vs 300000.456) it cannot tell E from N, so the file's own left-to-right order is kept (E then N) and the user can change it with the order buttons.
            if (big[0].maxAbs < 2 * big[1].maxAbs && E.i > N.i) { const t = N; N = E; E = t; }
            // the id is a whole number that repeats for no row; Z is the other small column
            const uniq = c => { const vals = body.map(r => r[c.i]).filter(v => v !== undefined && v !== ''); return vals.length >= 1 && new Set(vals).size === vals.length; }; // v274: one pasted row must still find its id
            const idSmall = small.find(c => c.allInt && uniq(c));
            const Z = small.find(c => c !== idSmall) || small[0];
            const idCol = idSmall || nums.find(c => c !== N && c !== E && c !== Z && c.allInt && c.maxAbs < 1e9);
            const arr = [];
            for (let i = 0; i < nCols; i++) {
                if (i === N.i) arr.push('n'); else if (i === E.i) arr.push('e'); else if (i === Z.i) arr.push('z');
                else if (idCol && i === idCol.i) arr.push('id'); else if (textCol && i === textCol.i) arr.push('code'); else arr.push('code');
            }
            if (arr.indexOf('id') < 0 && nCols > 3) arr[0] = arr[0] === 'code' ? 'id' : arr[0];
            return { arr, skip: 0, exact: false };
        }
        if (nums.length === 3) return { arr: ['e', 'n', 'z'], skip: 0, exact: false };
        if (nums.length === 4 && big.length >= 2) {
            const N = big[0], E = big[1], rest = nums.filter(c => c !== N && c !== E);
            const arr = []; for (let i = 0; i < nCols; i++) arr.push(i === N.i ? 'n' : i === E.i ? 'e' : (rest[0] && i === rest[0].i ? 'z' : 'id'));
            return { arr, skip: 0, exact: false };
        }
        return null;
    }
    let txtImpOpts = { delim: 'comma', order: 'PENZC', skip: 0, orderArr: null };
    window.SC_openTxtImportOpts = function (content, keep) {
        if (!keep) { txtImpOpts.srcKey = null; txtImpOpts.delimPinned = false; } // v274: opened from outside = start from detection; chip clicks pass keep
        if (!content || !content.trim()) { cmdPrompt.innerText = 'PASTE TEXT OR CHOOSE A FILE FIRST'; return; }
        const lines = content.split(/\r?\n/).filter(l => l.trim());
        const first = (lines[0] || '');
        if (!txtImpOpts.delimPinned) txtImpOpts.delim = first.indexOf('\t') >= 0 ? 'tab' : (first.indexOf(';') >= 0 ? 'semi' : (first.indexOf(',') >= 0 ? 'comma' : 'space'));
        if (txtImpOpts.srcKey !== content) { txtImpOpts.srcKey = content; txtImpOpts.orderPinned = false; txtImpOpts.skipPinned = false; } // v274: a new text starts from detection again
        { const det = (txtImpOpts.orderPinned || txtImpOpts.skipPinned) ? null : detectOrder(lines, txtImpOpts.delim);
          if (det) {
              txtImpOpts.orderArr = det.arr; txtImpOpts.skip = det.skip;
              const k = Object.keys(ORDERS).find(k => ORDERS[k].join() === det.arr.join());
              txtImpOpts.order = k || 'CUSTOM';
          } }
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Delimiter (auto-detected)</div>' +
            '<div class="sc-chips" id="scTiDelim">' + Object.keys(DELIMS).map(k => '<button class="sc-chip' + (txtImpOpts.delim === k ? ' on' : '') + '" data-v="' + k + '">' + ({ comma: 'Comma ,', space: 'Space', tab: 'Tab', semi: 'Semicolon ;' })[k] + '</button>').join('') + '</div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Column order</div>' +
            '<div class="sc-chips" id="scTiOrder">' + (txtImpOpts.order === 'CUSTOM' && Array.isArray(txtImpOpts.orderArr) ? '<button class="sc-chip on" data-v="CUSTOM">Read from the file: ' + txtImpOpts.orderArr.join(', ') + '</button>' : '') + Object.keys(ORDERS).map(k => '<button class="sc-chip' + (txtImpOpts.order === k ? ' on' : '') + '" data-v="' + k + '">' + ({ PENZC: 'ID, E, N, Z, Code', PNEZC: 'ID, N, E, Z, Code', ENZPC: 'E, N, Z, ID, Code', XYZ: 'E, N, Z only', LL: 'Lat, Lon, Z, ID' })[k] + '</button>').join('') + '</div>' +
            '<div class="sc-note">Choose Lat/Lon order if the file holds geographic coordinates; they are converted with the active zone.</div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Skip first lines (headers)</div>' +
            '<div class="sc-chips" id="scTiSkip">' + [0, 1, 2, 3].map(n => '<button class="sc-chip' + (txtImpOpts.skip === n ? ' on' : '') + '" data-v="' + n + '">' + n + '</button>').join('') + '</div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scTiGo">IMPORT</button>' +
            '<button class="m-btn red" onclick="openImportModal()">Back</button></div>';
        showModal('Text Import Options', html);
        const bind = (id, fn) => document.getElementById(id).querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { fn(b.getAttribute('data-v')); window.SC_openTxtImportOpts(content, true); };
        });
        bind('scTiDelim', v => { txtImpOpts.delim = v; txtImpOpts.delimPinned = true; if (!txtImpOpts.orderPinned) txtImpOpts.orderArr = null; });
        bind('scTiOrder', v => { txtImpOpts.orderPinned = true; txtImpOpts.order = v; if (v !== 'CUSTOM') txtImpOpts.orderArr = null; });
        bind('scTiSkip', v => { txtImpOpts.skipPinned = true; txtImpOpts.skip = parseInt(v, 10); });
        document.getElementById('scTiGo').onclick = () => {
            const list = parseDelimited(content, txtImpOpts);
            if (!list.length) { // v274: never a silent 0
                const dl = DELIMS[txtImpOpts.delim] || ',', ord = Array.isArray(txtImpOpts.orderArr) ? txtImpOpts.orderArr : ORDERS[txtImpOpts.order || 'PENZC'];
                const rows = content.split(/\r?\n/).slice(txtImpOpts.skip || 0).filter(l => l.trim());
                const nf = rows.length ? splitFields(rows[0].trim(), dl).length : 0;
                const msg = 'IMPORT: 0 points read. Row 1 has ' + nf + ' field(s) with delimiter "' + txtImpOpts.delim + '"; the column order needs ' + ord.length + '. Change the delimiter, the column order or the skipped lines, then press IMPORT again. / لم تُقرأ أي نقطة: الصف الأول فيه ' + nf + ' حقل؛ غيّر الفاصل أو ترتيب الأعمدة أو الأسطر المتخطاة';
                cmdPrompt.innerText = msg; if (window.SC_toast) SC_toast(msg); return;
            }
            window.SC_importEntities(list, 'TEXT');
        };
    };
})();
