// SurveyCAD Pro v157 - Coordinate Converter: convert a whole file in one tap (both directions), auto-detect, export.
(function () {
    const num = s => { let t = String(s); if (typeof window.SC_normDigits === 'function') t = window.SC_normDigits(t); const v = parseFloat(t.replace(',', '.')); return isFinite(v) && /^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(t.trim().replace(',', '.')) ? v : NaN; };
    function parseText(txt) {
        const lines = txt.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^[#\/;]/.test(l));
        let head = null, rows = [], errors = [];
        lines.forEach((l, i) => {
            const semi = l.indexOf(';') >= 0; // semicolon file: the comma is a decimal mark, never a column break
            const comma = !semi && l.includes(',');
            const t = (semi || comma) ? (() => { const a=[];let v='',q=false;const sep=semi?';':',';for(let k=0;k<l.length;k++){const c=l[k];if(c==='"'){if(q&&l[k+1]==='"'){v+='"';k++;}else q=!q;}else if(c===sep&&!q){a.push(v.trim());v='';}else v+=c;}a.push(v.trim());return a;})() : l.split(/[\t ]+/);
            if ((l.match(/"/g)||[]).length % 2) { errors.push('Row '+(i+1)+': unclosed quote / علامة اقتباس غير مغلقة'); return; }
            if (!semi && t.some(v=>/^[+-]?\d{1,3},\d{3}$/.test(v))) { errors.push('Row '+(i+1)+': comma may mean decimal or thousands; use a decimal point / الفاصلة قد تعني كسراً أو آلافاً؛ استخدم النقطة العشرية');return; }
            const ns = t.map(num);
            if (i === 0 && ns.filter(isNaN).length === t.length && t.length >= 2 && t.some(v => /^(lat|latitude|lon|lng|long|longitude|e|east|easting|n|north|northing|x|y)$/i.test(v))) { head = t.map(x => x.toLowerCase()); return; }
            if (head) {
                const ix = rx => head.findIndex(h => rx.test(h));
                const la=ix(/^(lat|latitude)$/),lo=ix(/^(lon|lng|long|longitude)$/),ei=ix(/^(e|east|easting|x)$/),ni=ix(/^(n|north|northing|y)$/),ii=ix(/^(id|point_id|point|no|number|name|pt|pt_id|point_name|pointname|point_no|label)$/),ci=ix(/^(code|desc|description)$/),zi=ix(/^(z|elev|elevation|height|alt)$/);
                const ai=la>=0&&lo>=0 ? Math.min(la,lo) : Math.min(ei,ni), bi=la>=0&&lo>=0 ? Math.max(la,lo) : Math.max(ei,ni);
                if(ai<0||bi<0||t.length!==head.length||!Number.isFinite(ns[ai])||!Number.isFinite(ns[bi])||(zi>=0&&t[zi]!==''&&!Number.isFinite(ns[zi]))) { errors.push('Row '+(i+1)+': invalid or missing coordinate / إحداثي غير صالح أو مفقود');return; }
                rows.push({id:ii>=0?t[ii]:'',a:ns[ai],b:ns[bi],z:zi>=0&&t[zi]!==''?ns[zi]:undefined,hasId:ii>=0,code:ci>=0&&t[ci]?t[ci]:undefined});return;
            }
            if (!head && ns.length===3 && ns.every(Number.isFinite) && Number.isInteger(ns[0])) { errors.push('Row '+(i+1)+': three numeric columns are ambiguous (ID,A,B or A,B,Z). Add a header: ID,Latitude,Longitude or Easting,Northing,Elevation / ثلاثة أعمدة رقمية محتملة. أضف عناوين الأعمدة.');return; }
            const first = isNaN(ns[0]) ? t[0] : '';
            const coordStart = first ? 1 : 0;
            if (ns.slice(coordStart).some(v => !Number.isFinite(v)) || ns.length - coordStart < 2) { errors.push('Row ' + (i+1) + ': invalid coordinate value / قيمة إحداثي غير صالحة'); return; }
            const vals = ns.slice(coordStart);
            let id = first, vs = vals;
            if (!head && !id && t.length >= 3 && !isNaN(ns[0]) && ns[0] === Math.round(ns[0])) {
                // numeric first column: it is the point ID when the columns after it are plausible coordinates
                const rest = ns.slice(1).filter(v => !isNaN(v));
                const ll = rest.length >= 2 && Math.abs(rest[0]) <= 90 && Math.abs(rest[1]) <= 180; // ID,lat,lon(,z)
                const en = rest.length >= 2 && ((Math.abs(rest[0]) > 1000 && Math.abs(rest[1]) > 1000) || (rest.length >= 3 && Math.abs(rest[1]) > 1000)); // ID,E,N(,z)
                if (ll || en) { id = String(t[0]); vs = rest; }
            }
            if (head && /^(id|point_id|point|no|number)$/.test(head[0])) { id = t[0]; vs = ns.slice(1); }
            if (vs.length > 3) { errors.push('Row ' + (i+1) + ': extra columns / أعمدة زائدة'); return; }
            if (vs.length >= 2) rows.push({ id: id, a: vs[0], b: vs[1], z: vs[2], hasId: !!id });
        });
        // numeric id column (ID E N Z)
        rows.forEach(r => { if (!r.id && r.z !== undefined && Math.abs(r.a) < 1e6 && r.a === Math.round(r.a) && Math.abs(r.b) < 1e6 && r.z && Math.abs(r.z) > 1000) { /* ID,E,N: shift */ } });
        let order = null;
        if (head) { const li = head.findIndex(h => /^(lat|latitude)$/.test(h)), lo = head.findIndex(h => /^(lon|lng|long|longitude)$/.test(h)); if (li >= 0 && lo >= 0) order = li < lo ? 'latlon' : 'lonlat'; const ei = head.findIndex(h => /^(e|east|easting|x)$/.test(h)), ni = head.findIndex(h => /^(n|north|northing|y)$/.test(h)); if (ei >= 0 && ni >= 0 && li < 0) order = ei < ni ? 'en' : 'ne'; }
        return { rows, order, head, errors };
    }
    function parseXmlCoords(txt, kind) {
        const rows = [];
        if (kind === 'kml') { (txt.match(/<coordinates>[\s\S]*?<\/coordinates>/g) || []).forEach(c => c.replace(/<\/?coordinates>/g, '').trim().split(/\s+/).forEach(p => { const a = p.split(',').map(Number); if (a.length >= 2 && !isNaN(a[0]) && !isNaN(a[1])) rows.push({ id: '', a: a[1], b: a[0], z: a[2] }); })); }
        else if (kind === 'gpx') { const grab = tag => { const r = new RegExp('<' + tag + '\\b([^>]*)>([\\s\\S]*?)<\\/' + tag + '>', 'gi'); let m; while ((m = r.exec(txt)) !== null) { const la = /\blat\s*=\s*"([^"]+)"/i.exec(m[1]), lo = /\blon\s*=\s*"([^"]+)"/i.exec(m[1]); if (la && lo) { const e = /<ele>([^<]*)<\/ele>/i.exec(m[2]); rows.push({ id: '', a: +la[1], b: +lo[1], z: e ? +e[1] : undefined }); } } }; grab('wpt'); grab('trkpt'); grab('rtept'); }
        return { rows, order: 'latlon' };
    }
    function walkGeo(o, out) { if (!o) return; if (Array.isArray(o)) { if (typeof o[0] === 'number' && typeof o[1] === 'number') { out.push({ id: '', a: o[1], b: o[0], z: o[2] }); return; } o.forEach(x => walkGeo(x, out)); return; } if (o.coordinates) walkGeo(o.coordinates, out); if (o.geometry) walkGeo(o.geometry, out); if (o.features) walkGeo(o.features, out); if (o.geometries) walkGeo(o.geometries, out); }
    function parseDxf(txt) { const L = txt.replace(/\r/g, '').split('\n'), rows = []; for (let i = 0; i < L.length - 1; i++) { if (L[i].trim() === '0' && L[i + 1].trim() === 'POINT') { let x, y, z; for (let j = i + 2; j < L.length - 1 && L[j].trim() !== '0'; j += 2) { const c = L[j].trim(), v = parseFloat(L[j + 1]); if (c === '10') x = v; else if (c === '20') y = v; else if (c === '30') z = v; } if (x !== undefined && y !== undefined) rows.push({ id: '', a: x, b: y, z: z }); } } return { rows, order: 'en' }; }
    function parseFile(name, txt) {
        const ext = (name.split('.').pop() || '').toLowerCase();
        if (ext === 'kml') return parseXmlCoords(txt, 'kml');
        if (ext === 'gpx') return parseXmlCoords(txt, 'gpx');
        if (ext === 'geojson' || ext === 'json') { try { const j = JSON.parse(txt), out = []; if (j.entities) j.entities.forEach(e => { if (e.type === 'point') out.push({ id: e.id === undefined ? '' : String(e.id), a: e.e, b: e.n, z: e.z }); }); else walkGeo(j, out); return { rows: out, order: j.entities ? 'en' : 'latlon' }; } catch (e) { return { rows: [], err: 'not valid JSON' }; } }
        if (ext === 'dxf') return parseDxf(txt);
        return parseText(txt);
    }
    // v273 (reviewer): the old "Convert a whole file" block looked for #fmCcRes, which the converter layout (convert2.js) no longer has,
    // so it never drew. It is removed; convert2.js does the whole-file conversion. SC_convParse stays as the shared parser.
    window.SC_convParse = parseFile;
})();
