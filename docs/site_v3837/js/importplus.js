// SurveyCAD Pro - IMPORT PLUS (additive): workbook-parity pastes the original
// text importer misread or ignored: NMEA GGA, bare "E N Z" (XYZ) lines,
// Carlson RW5 "GS" lines, and GPX <wpt> text. Lines it recognises are consumed
// here; everything else goes to the ORIGINAL parseImportedText untouched.
(function () {
    const orig = window.parseImportedText;
    if (typeof orig !== 'function') return;
    const NUM = '[+-]?\\d+(?:\\.\\d+)?';
    const xyzRe = new RegExp('^(' + NUM + ')[\\s,;\\t]+(' + NUM + ')(?:[\\s,;\\t]+(' + NUM + '))?$');
    function nmeaDeg(v, hemi) {
        const d = Math.floor(parseFloat(v) / 100), m = parseFloat(v) - d * 100;
        const x = d + m / 60;
        return (hemi === 'S' || hemi === 'W') ? -x : x;
    }
    window.parseImportedText = function (raw) {
        if (!raw || !raw.trim()) return orig(raw);
        // v283 (Main 01:42): KML is not a bare-coordinate table. This line scanner used to read every
        // "<coordinates>" tuple line as "lon,lat,z" XYZ and plot raw degrees as metres, while the KML parser
        // also read the same file: one file gave loose points AND the real shapes. XML goes straight to the KML parser.
        if (/<coordinates[\s>]/i.test(raw) || /<Placemark[\s>]/i.test(raw) || /<kml[\s>]/i.test(raw)) return orig(raw);
        const keep = [], add = [];
        const pushLL = (id, lat, lon, z, code) => {
            const g = latLonToGrid(lat, lon, activeCoordSys);
            add.push({ type: 'point', id, e: g.e, n: g.n, z: z || 0, code, layer: 'POINTS' });
        };
        // GPX text: wpt elements
        const gpx = raw.match(/<wpt\b[^>]*>[\s\S]*?<\/wpt>/g);
        if (gpx && !raw.includes('<coordinates>')) {
            gpx.forEach((w, i) => {
                const la = w.match(/lat="([^"]+)"/), lo = w.match(/lon="([^"]+)"/), el = w.match(/<ele>([^<]+)</), nm = w.match(/<name>([^<]+)</), cm = w.match(/<cmt>([^<]*)</);
                if (la && lo) pushLL(nm ? nm[1] : 'WPT' + (i + 1), parseFloat(la[1]), parseFloat(lo[1]), el ? parseFloat(el[1]) : 0, cm ? cm[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&') : '');
            });
            raw = '';
        }
        let n = add.length;
        raw.split(/\r?\n/).forEach(line => {
            const l = line.trim();
            if (!l) return;
            if (/^\s*(#|\/\/)/.test(line)) { window.SC_commentLines = (window.SC_commentLines || 0) + 1; return; } // v263b: comment lines are not data on this route either
            let m;
            if (/^\$G[NPL]GGA,/.test(l)) {
                const f = l.split(',');
                if (f[2] && f[4]) { n++; pushLL('GGA' + n, nmeaDeg(f[2], f[3]), nmeaDeg(f[4], f[5]), parseFloat(f[9]) || 0, 'NMEA'); return; }
            }
            if ((m = l.match(new RegExp('^GS,PN([^,]*),N\\s*(' + NUM + '),E\\s*(' + NUM + '),EL\\s*(' + NUM + ')(?:,--(.*))?$')))) {
                add.push({ type: 'point', id: m[1], e: parseFloat(m[3]), n: parseFloat(m[2]), z: parseFloat(m[4]), code: (m[5] || '').trim(), layer: 'POINTS' });
                return;
            }
            if ((m = l.match(xyzRe)) && /\.\d/.test(m[1] + m[2]) && !(/^\d+$/.test(m[1]) && /\.\d/.test(m[2]) && /\.\d/.test(m[3] || ''))) { // v263b: id E N is a point table, not bare XYZ
                n++;
                add.push({ type: 'point', id: '', fromFile: true, e: parseFloat(m[1]), n: parseFloat(m[2]), z: m[3] ? parseFloat(m[3]) : 0, code: '', layer: 'POINTS' });
                return;
            }
            keep.push(line);
        });
        if (add.length) {
            saveHistory();
            add.forEach(e => entities.push(e));
            cmdPrompt.innerText = 'IMPORTED ' + add.length + (add.length === 1 ? ' POINT' : ' POINTS') + ' (NMEA/XYZ/RW5/GPX)';
        }
        if (keep.length) orig(keep.join('\n'));
        else if (add.length) { zoomExtents(); render(); }
    };
})();
