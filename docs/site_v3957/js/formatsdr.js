// SurveyCAD Pro - FORMATSDR v3 import (port of the workbook parser; additive).
// Pure parser: window.SC_FSDR.parseLine(s, state) -> {id,f,g,z,code,fmt} | null
// f = workbook column F, g = column G. For CSV/NEZ/TOPCON/TRIMBLE/RW5/GSI/GEN/KML/NMEA f = Easting-or-lon.
// For SDR20/SDR33 records the first coordinate is the Northing (real SDR order), so e=g, n=f.
(function () {
    const AR = {}, FA = {};
    for (let i = 0; i < 10; i++) { AR[String.fromCharCode(0x660 + i)] = String(i); FA[String.fromCharCode(0x6F0 + i)] = String(i); }
    function val(t) { const m = String(t == null ? '' : t).replace(/\s+/g, '').match(/^[+-]?(\d+\.?\d*|\.\d+)([eEdD][+-]?\d+)?/); return m ? parseFloat(m[0].replace(/[dD]/, 'e')) : 0; }
    function isNum(t) { return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(String(t).trim()); }
    function wtrim(s) { return String(s).replace(/ +/g, ' ').replace(/^ | $/g, ''); }
    // v274: only whole-numeric tokens are converted; ids/codes with Arabic digits (ن١, P١٢, بلك١) stay exactly as typed
    function normDigits(t) { return String(t).replace(/[^\s,;\t"\u060C]+/g, tk => /^[\d\u0660-\u0669\u06F0-\u06F9\u066B\u066C.+\-\u2212eEdD]+$/.test(tk) ? normDigits0(tk) : tk); }
    function normDigits0(t) { let o = ''; for (const ch of t) { if (AR[ch] !== undefined) o += AR[ch]; else if (FA[ch] !== undefined) o += FA[ch]; else if (ch === '\u066B') o += '.'; else if (ch === '\u066C') { } else o += ch; } return o; }
    // v266: a header row carries field names, no numbers-only cells
    function isHeaderRow(t) {
        if (!t || /\d{3}/.test(t)) return false;
        const parts = t.split(/[,\t;]/).map(x => x.trim()).filter(Boolean);
        return parts.length >= 2 && parts.every(x => /^[A-Za-z][A-Za-z0-9 _\/-]{0,14}$/.test(x));
    }
    function isThousands(t, sep, minG) { const a = t.split(sep); if (a.length - 1 < minG) return false; const g = a[0].replace(/^[+-]/, ''); if (!/^\d{1,3}$/.test(g)) return false; return a.slice(1).every(x => /^\d{3}$/.test(x)); }
    function parseNum(tok) {
        let t = String(tok).trim().replace(/[ \u00a0]/g, ''); if (!t) return 0;
        const d = t.lastIndexOf('.'), c = t.lastIndexOf(',');
        if (d > 0 && c > 0) { t = d > c ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(/,/g, '.'); return val(t); }
        if (c > 0) { t = isThousands(t, ',', 1) ? t.replace(/,/g, '') : t.replace(/,/g, '.'); return val(t); }
        if (d > 0) { if (isThousands(t, '.', 2)) t = t.replace(/\./g, ''); return val(t); }
        return val(t);
    }
    function normSpaceCommas(t) { return t.split(' ').map(tok => (tok.includes(',') && !tok.includes('.') && /\d/.test(tok) && /^[0-9,.+\-]+$/.test(tok)) ? tok.replace(/,/g, '.') : tok).join(' '); }
    function isIntTok(t) { const g = t.replace(/^[+-]/, ''); return g.length > 0 && g.length <= 6 && /^\d+$/.test(g); }
    function isStrict(t) { if (!t) return false; let d = 0; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (/\d/.test(ch)) d++; else if (ch === '.' || ch === ',' || ((ch === '+' || ch === '-') && i === 0)) { } else return false; } return d > 0; }
    function csvRejoin(t) {
        let a = t.split(','); if (a.length <= 5) return t;
        let b = a.slice(), i = 1;
        while (i < b.length) { const h = b[i - 1].replace(/^[+-]/, ''); if (h.length > 0 && h.length <= 10 && /^\d+$/.test(h) && /^\d{1,4}$/.test(b[i])) { b[i - 1] += '.' + b[i]; b.splice(i, 1); } else i++; }
        if (b.length <= 5) return b.join(',');
        const joined = a.map(() => false); i = 1;
        while (i < a.length) {
            const tok = a[i];
            const headOk = isIntTok(a[i - 1]) && (a[i - 1].replace(/^[+-]/, '').length <= 3 || joined[i - 1]);
            if (headOk && ((tok.length === 3 && /^\d+$/.test(tok)) || (tok.length >= 5 && /^\d{3}$/.test(tok.slice(0, 3)) && tok[3] === '.' && /^\d+$/.test(tok.slice(4))))) { a[i - 1] += tok; a.splice(i, 1); joined.splice(i, 1); joined[i - 1] = true; } else i++;
        }
        i = 1;
        while (i < a.length && a.length > 5) { const tok = a[i], h = a[i - 1].replace(/^[+-]/, ''); if (h.length > 0 && h.length <= 10 && /^\d+$/.test(h) && /^\d{1,4}$/.test(tok)) { a[i - 1] += '.' + tok; a.splice(i, 1); } else i++; }
        return a.join(',');
    }
    function csvCand(t) { if (t.startsWith('$GPGGA') || t.startsWith('$GNGGA')) return false; if (t.includes('<coordinates>')) return false; if (t.startsWith('--') || t.startsWith('SP,')) return false; if (t.startsWith('OC,') || t.startsWith('GPS,') || t.startsWith('PT=')) return false; if (t.includes(',N ') || t.includes(',N=')) return false; if (t.toUpperCase().startsWith('POINT')) return false; return true; }
    function nikon(t) { const a = t.slice(3).split(','); if (a.length < 3) return t; return [a[0], a[2], a[1]].concat(a.slice(3)).join(','); }
    function prepass(s) {
        s = normDigits(s);
        if (s.startsWith('NK,')) s = nikon(s);
        if (s.includes(';') || s.includes('\t')) s = s.replace(/,/g, '.');
        else if (s.includes(' ') && s.includes(',')) { if (!/\s,|,\s/.test(s)) s = normSpaceCommas(s); }
        else if (s.includes(',')) { if (csvCand(s)) s = csvRejoin(s); }
        return s;
    }
    function nmeaDeg(raw, h) { const v = parseNum(raw), d = Math.floor(v / 100), o = d + (v - d * 100) / 60; return (h === 'S' || h === 'W') ? -o : o; }
    function gsiVal(g) { const i = g.search(/[+-]/); return i >= 0 ? g.slice(i) : g; }
    function gsiNum(g) {
        // GSI word: 2-char WI is already cut, so g = 4 info chars + sign + digits; info char 4 is the unit (Leica GSI manual):
        // 0 = m, last digit 1 mm; 1 = ft, last digit 1/1000 ft; 6 = m, last digit 1/10 mm; 7 = ft, last digit 1/10000 ft; 8 = m, last digit 1/100 mm
        if (g.charAt(3) !== '0') { (window.SC_gsiUnits = window.SC_gsiUnits || new Set()).add(g.charAt(3)); } // v299: a unit other than 0 (m, last digit 1 mm) is named in the import message
        const sg = g.includes('-') ? -1 : 1, u = g.charAt(3), D = { '0': [1000, 1], '1': [1000, 0.3048], '6': [10000, 1], '7': [10000, 0.3048], '8': [100000, 1] }[u] || [1000, 1];
        const v = val(gsiVal(g).replace(/\D/g, '')) / D[0];
        return sg * (D[1] === 1 ? v : v * D[1]);
    }
    function gsiText(g) { let t = gsiVal(g).replace(/^[+-]/, '').replace(/[^\p{L}\p{N}_.\-\/\\:()#@+*&%,;'"=<>!?$ ]/gu, '').replace(/ {2,}/g, ' ').trim(); while (t.startsWith('0') && t.length > 1) t = t.slice(1); return t; }
    function rwTok(t, m) { let i = t.indexOf(m); if (i < 0) return ''; i += m.length; let j = t.indexOf(',', i); if (j < 0) j = t.length; return t.slice(i, j).trim(); }
    function kvField(t, idx) { const a = t.split(','); if (idx < a.length) { let v = a[idx].trim(); if (v.includes('=')) v = v.split('=').slice(1).join('=').trim(); return v; } return ''; }
    function kvVal(t, k) { for (const part of t.split(',')) { let v = part.trim(); if (v.startsWith(k)) { v = v.slice(k.length).trim(); if (v.startsWith('=')) v = v.slice(1).trim(); return v; } } return ''; }
    function stripZ(p) { while (p.startsWith('0') && p.length > 1) p = p.slice(1); return p; }
    function mid(s, a, n) { return n === undefined ? s.slice(a - 1) : s.substr(a - 1, n); }
    function newState() { return { N: 0, E: 0, Z: 0, HI: 0, HT: 0, bsAz: 0, hasStn: false, hasBs: false }; }
    function parseLine(s0, st) {
        st = st || newState();
        let s = String(s0 || '').replace(/[\r\n]/g, '').trim(); if (!s) return null;
        if (/^(#|\/\/)/.test(s)) return null; // v263c: a comment row is not a point on any route
        if (/^\*11/.test(s)) s = s.slice(1); // GSI blocks may start with '*'
        s = prepass(s);
        let p = '', nV = 0, eV = 0, zV = 0, code = '', fmt = '', ok = false, gNo = '';
        const hdr = s.slice(0, 2);
        if (['00', '01', '06', '10', '13'].includes(hdr) && !/[,;\t]/.test(s)) return null;
        // CSV (original)
        if ((s.includes(',') || s.includes(';') || !s.includes('\t')) && !/^\$G[NP]GGA/.test(s) && !s.includes('<coordinates>') && !s.startsWith('--') && !s.startsWith('SP,') && !s.includes(',N ') && !s.toUpperCase().startsWith('POINT')) {
            const cc = s.replace(/;/g, ',').replace(/\t/g, ',').split(',');
            if (cc.length === 3 && /^\s*(?:[+-]?\d+\.\d+|[+-]?\d{5,})\s*$/.test(cc[0]) && isNum(cc[1]) && isNum(cc[2])) {
                fmt = 'ENZ'; p = ''; nV = val(cc[0]); eV = val(cc[1]); zV = val(cc[2]); ok = true; // bare E,N,Z: no id column, none invented
            } else if (cc.length >= 4 && /^[+-]?\d{1,6}$/.test(cc[1].trim()) && isNum(cc[2]) && isNum(cc[3]) && Math.abs(val(cc[2])) >= 1000 && Math.abs(val(cc[3])) >= 1000) {
                // v263+2 (Main 05:23, item 5): a small whole number in column 2 cannot be a coordinate when columns 3
                // and 4 are both coordinate-sized, so the point number is column 2 and E/N stay in columns 3 and 4.
                // Before, column 2 was read as the easting (E 1) and the point landed in the wrong place.
                fmt = 'CSV'; p = cc[1].trim(); nV = val(cc[2]); eV = val(cc[3]); if (cc.length >= 5) zV = val(cc[4]); if (cc.length >= 6) code = cc[5].trim(); ok = true;
            } else if (cc.length >= 3 && isNum(cc[1]) && isNum(cc[2])) {
                fmt = 'CSV'; p = cc[0].trim(); nV = val(cc[1]); eV = val(cc[2]); if (cc.length >= 4) zV = val(cc[3]); if (cc.length >= 5) code = cc[4].trim(); ok = true;
            }
        }
        // SDR
        if (!ok && ['02', '03', '07', '08', '09'].includes(hdr)) {
            const noSp = !s.includes(' ');
            // v263+2 (Main 05:23, item 3): a 03 record is an observation/height record, never a point, with or without
            // spaces. Before, a spaced 03 line fell through to the numeric scan and became a bogus extra point.
            // v274 (Main 19:45): SDR33 with 16-character fields that contain spaces (right-aligned numbers) is read BY POSITION, the layout
            // GeoEasy's SDR reader uses: 02 = id@4, N@20, E@36, Z@52, instrument height@68, code@84; 03 = target height@4; 07 = ids, then the
            // back azimuth in degrees in the last numeric field; 09 = station@4, target@20, slope distance@36, zenith@52, horizontal angle@68, code@84.
            // Before, these lines were only read when they had no spaces, so they fell into the token scan (code "1.500STN1", 07 and 09 turned into points).
            const W = o => s.length > o ? s.substr(o, 16).trim() : '';
            const sNum = t => /^[+-]?\d+(\.\d+)?$/.test(t);
            const wideOk = !noSp && s.length >= 36 && /^\d\d[A-Z0-9]{2}/.test(s);
            // v299 (Main): a 02 record whose id runs past its 16-character field (the id touches the N field and the N field is not a number) is REFUSED with its length and id, never read as a point with a mangled id and wrong E/N.
            if (hdr === '02' && s.length >= 36 && /^02[A-Z0-9]{2}/.test(s) && (s.slice(4).trim().split(/\s+/)[0] || '').length > 16) { (window.SC_sdrLongIds = window.SC_sdrLongIds || []).push({ len: s.length, id: s.slice(4).trim().split(/\s+/)[0].slice(0, 24) }); window.SC_sdrLongSeen = true; return null; }
            if (hdr === '03' && !noSp && s.length <= 20 && sNum(W(4))) { st.HT = val(W(4)); return null; }
            if (hdr === '07' && wideOk && s.length >= 52 && s.charAt(51) !== ' ' && sNum(W(36))) {
                // v276: 07 = station@4, backsight@20, backsight azimuth@36, circle reading@52 (when present). Direction of a 09 = azimuth + (Hz - circle reading).
                const circ = (s.length >= 68 && s.charAt(67) !== ' ' && sNum(W(52))) ? val(W(52)) : 0;
                if (st.hasStn) { st.bsAz = (val(W(36)) - circ) * Math.PI / 180; st.hasBs = true; }
                return null;
            }
            if (hdr === '09' && wideOk && s.length >= 84 && sNum(W(36)) && sNum(W(52)) && sNum(W(68)) && st.hasStn) {
                if (!st.hasBs) { window.SC_sdrNoBs = (window.SC_sdrNoBs || 0) + 1; return null; } // no backsight azimuth: the direction is unknown, nothing is invented
                fmt = 'SDR33'; p = stripZ(W(20)); code = s.length > 84 ? s.substr(84).trim() : '';
                const sd = val(W(36)), va = val(W(52)) * Math.PI / 180, hz = val(W(68)) * Math.PI / 180;
                const hd = sd * Math.sin(va), az = st.bsAz + hz;
                nV = st.N + hd * Math.cos(az); eV = st.E + hd * Math.sin(az); zV = st.Z + st.HI + sd * Math.cos(va) - st.HT; ok = true;
            }
            if (!ok && hdr === '02' && wideOk && s.length >= 52 && s.charAt(35) !== ' ' && s.charAt(51) !== ' ' && sNum(W(20)) && sNum(W(36)) && sNum(W(52))) {
                fmt = 'SDR33'; p = stripZ(W(4)); nV = val(W(20)); eV = val(W(36)); zV = val(W(52)); st.HI = sNum(W(68)) ? val(W(68)) : 0;
                code = s.length > 84 ? s.substr(84).trim() : ''; st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; ok = true;
            }
            if (ok) { /* wide record done */ } else
            if (hdr === '03') { if (s.length >= 14 && noSp) st.HT = val(mid(s, 5, 10)); return null; }
            if (hdr === '07' && s.length >= 34 && noSp && st.hasStn) {
                const bsN = val(mid(s, 13, 10)), bsE = val(mid(s, 23, 10)); const obs = s.length >= 44 ? val(mid(s, 33, 10)) : 0;
                const dN = bsN - st.N, dE = bsE - st.E;
                if (dN !== 0 || dE !== 0) { st.bsAz = Math.atan2(dE, dN) - obs * Math.PI / 180; st.hasBs = true; }
                return null;
            }
            if (hdr === '09' && s.length >= 42 && noSp && st.hasStn) {
                fmt = 'SDR20'; p = stripZ(mid(s, 9, 4).trim());
                const sd = val(mid(s, 13, 10)), va = val(mid(s, 23, 10)), hz = val(mid(s, 33, 10));
                if (s.length >= 43) code = mid(s, 43).trim();
                const hd = sd * Math.sin(va * Math.PI / 180), az = st.bsAz + hz * Math.PI / 180;
                nV = st.N + hd * Math.cos(az); eV = st.E + hd * Math.sin(az); zV = st.Z + st.HI + sd * Math.cos(va * Math.PI / 180) - st.HT; ok = true;
            }
            if (!ok) {
                // v263+2 (Main 05:23, item 1): SDR33 fields are separated by runs of spaces, so the point id may be 16 or
                // 20 characters (or any width) and the coordinates still land where the file says. The fixed offsets
                // (id 5..21, N 21..37, E 37..53) cut a 20-character id to 16 and pushed its last 4 characters into the
                // northing (E 7890723575, N 0.1233356922). The id is the first run of non-space characters.
                const gapTk = (s.charAt(4) !== ' ' && / {2,}/.test(s.slice(4))) ? s.slice(4).split(/ {2,}/).map(x => x.trim()).filter(x => x.length) : null;
                const gapOk = !!(gapTk && gapTk.length >= 3 && isNum(gapTk[1]) && isNum(gapTk[2]) && Math.abs(val(gapTk[1])) >= 1000);
                if (gapOk) {
                    fmt = 'SDR33'; p = stripZ(gapTk[0]); nV = val(gapTk[1]); eV = val(gapTk[2]);
                    const zt = gapTk.length >= 4 ? /^([+-]?\d+(?:\.\d+)?)\s*(.*)$/.exec(gapTk[3]) : null;
                    if (zt) { zV = val(zt[1]); code = (zt[2] + ' ' + gapTk.slice(4).join(' ')).trim(); }
                    else if (gapTk.length >= 4) code = gapTk.slice(3).join(' ').trim();
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                } else if (s.length >= 38 && noSp) {
                    fmt = 'SDR20'; p = stripZ(mid(s, 5, 4).trim()); nV = val(mid(s, 9, 10)); eV = val(mid(s, 19, 10)); zV = val(mid(s, 29, 10));
                    if (hdr === '02' && s.length >= 39) st.HI = val(mid(s, 39, 10));
                    if (hdr === '02' && s.length >= 49) code = mid(s, 49).trim();
                    if (hdr === '08' && s.length >= 39) code = mid(s, 39).trim();
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                } else if (s.length >= 52 && s.includes('    ')) {
                    fmt = 'SDR33'; p = stripZ(mid(s, 5, 16).trim()); nV = val(mid(s, 21, 16).trim()); eV = val(mid(s, 37, 16).trim());
                    if (s.length >= 53) zV = val(mid(s, 53, 16).trim());
                    if (hdr === '08' && s.length >= 69) code = mid(s, 69, 16).trim();
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                } else {
                    fmt = 'SDR33'; const body = mid(s, 5).trim(); const nums = []; let cur = '';
                    for (let i = 0; i < body.length; i++) {
                        const ch = body[i];
                        if (/[0-9.\-]/.test(ch)) {
                            if (ch === '.' && cur.includes('.')) { const at = cur.indexOf('.') + 3; if (at < cur.length) { nums.push(val(cur.slice(0, at))); cur = cur.slice(at); } }
                            cur += ch;
                        } else {
                            if (cur.length > 0 && cur.includes('.')) nums.push(val(cur));
                            else if (cur.length > 0 && p.length === 0) p = cur;
                            else if (cur.length === 0 && /[A-Za-z]/.test(ch)) { code = body.slice(i).trim(); cur = ''; break; }
                            cur = '';
                        }
                    }
                    if (cur.length > 0 && cur.includes('.') && !code) nums.push(val(cur));
                    if (p.length === 0 && nums.length >= 1) { const fs = wtrim(body).split(' ')[0], dp = fs.indexOf('.') + 1; if (dp > 4) { p = fs.slice(0, 3); nums[0] = val(fs.slice(3)); } }
                    p = stripZ(p);
                    if (nums.length >= 2) { nV = nums[0]; eV = nums[1]; } if (nums.length >= 3) zV = nums[2];
                    if (hdr === '02') { st.N = nV; st.E = eV; st.Z = zV; st.hasStn = true; st.hasBs = false; }
                    ok = true;
                }
            }
        }
        // TAB CSV
        if (!ok && s.includes('\t')) { const tc = s.split('\t'); if (tc.length >= 3 && !isNum(tc[0].trim()) && isNum(tc[1].trim()) && isNum(tc[2].trim())) { fmt = 'CSV'; p = tc[0].trim(); nV = parseNum(tc[1]); eV = parseNum(tc[2]); if (tc.length >= 4) zV = parseNum(tc[3]); if (tc.length >= 5) code = tc[4].trim(); ok = true; } }
        if (!ok && /^\$G[NP]GGA/.test(s)) {
            const nm = s.split(',');
            if (nm.length >= 10 && isNum(nm[2]) && isNum(nm[4])) { fmt = 'NMEA'; code = 'WGS84'; nV = nmeaDeg(nm[4], nm[5]); eV = nmeaDeg(nm[2], nm[3]); zV = parseNum(nm[9]); p = 'GPS-' + nm[1].trim(); if (p === 'GPS-') p = 'GPS'; ok = true; } else return null;
        }
        if (!ok && s.includes('<coordinates>')) {
            const k1 = s.indexOf('<coordinates>') + 13, k2 = s.indexOf('</coordinates>');
            if (k2 > k1) { const kc = s.slice(k1, k2).trim().replace(/ /g, ',').split(','); if (kc.length >= 2 && isNum(kc[0]) && isNum(kc[1])) { fmt = 'KML'; code = 'WGS84'; nV = parseNum(kc[0]); eV = parseNum(kc[1]); if (kc.length >= 3) zV = parseNum(kc[2]); p = 'KML'; ok = true; } }
            if (!ok) return null;
        }
        if (!ok && s.startsWith('11') && s.includes(' 8')) {
            let gP = '', gE = '', gN = '', gH = '', gC = '';
            // v263+2 (Main 05:17, row 5): a GSI text word may contain spaces ("41..00+MH COVER"). A new word starts only
            // when a token looks like a word index (two digits, four info characters, then a sign); anything else belongs
            // to the word before it, so the code keeps its spaces instead of being cut at the first one.
            const gw = []; wtrim(s).split(' ').forEach(t => { if (!t) return; if (!gw.length || /^\d{2}[^ ]{4}[+\-]/.test(t)) gw.push(t); else gw[gw.length - 1] += ' ' + t; });
            gw.forEach(tok => { if (tok.length >= 8) { /* v274 (Main 18:12): short GSI words (WI + 4 info + sign + 1..3 digits) are words too */ const wi = tok.slice(0, 2), gv = tok.slice(2); if (wi === '11') { gP = gsiText(gv); gNo = gv.slice(0, 4).replace(/\D/g, ''); } else if (wi === '81') gE = gv; else if (wi === '82') gN = gv; else if (wi === '83') gH = gv; else if (wi === '41' || wi === '42' || wi === '43' || wi === '71') gC = gsiText(gv); } });
            if (gE && gN) { fmt = 'GSI'; p = gP; code = gC; nV = gsiNum(gE); eV = gsiNum(gN); if (gH) zV = gsiNum(gH); ok = true; } else return null;
        }
        if (!ok && s.startsWith('--')) return null;
        if (!ok && /^GS,PN/i.test(s)) return null; // Carlson RW5 GS point lines: the dedicated GS parser (importplus) reads the point number and code
        if (!ok && (s.startsWith('OC,') || s.startsWith('GPS,'))) {
            const rwP = rwTok(s, 'PN') || rwTok(s, 'OP'), rwN = rwTok(s, 'N ') || rwTok(s, 'LA'), rwE = rwTok(s, 'E ') || rwTok(s, 'LO');
            if (rwN && rwE) { fmt = 'RW5'; p = rwP; nV = parseNum(rwE); eV = parseNum(rwN); const z = rwTok(s, 'EL'); if (z) zV = parseNum(z); if (s.includes('LA')) code = 'WGS84'; ok = true; } else return null;
        }
        if (!ok && s.startsWith('SP,')) {
            const sp = s.slice(3).split(',');
            if (sp.length >= 4 && isNum(sp[1].trim()) && isNum(sp[2].trim())) { fmt = 'TOPCON'; p = sp[0].trim(); nV = parseNum(sp[2]); eV = parseNum(sp[1]); zV = parseNum(sp[3]); if (sp.length >= 5) code = sp[4].trim(); ok = true; } else return null;
        }
        if (!ok && (s.startsWith('PT=') || s.includes(',N ') || s.includes(',N='))) {
            const kP = kvField(s, 0), kN = kvVal(s, 'N'), kE = kvVal(s, 'E'), kZ = kvVal(s, 'Z') || kvVal(s, 'EL'), kC = kvVal(s, 'CD');
            if (kN && kE) { const tn = parseNum(kN), te = parseNum(kE); if (tn !== 0 || te !== 0) { fmt = 'TRIMBLE'; p = kP; code = kC; nV = te; eV = tn; if (kZ) zV = parseNum(kZ); ok = true; } }
            if (!ok) return null;
        }
        if (!ok && s.includes(' ')) {
            const a = wtrim(s).split(' ');
            if (st.penz && a.length >= 4 && /^\d{1,9}$/.test(a[0]) && isNum(a[1]) && isNum(a[2]) && isNum(a[3])) { fmt = 'PENZ'; p = a[0]; nV = val(a[1]); eV = val(a[2]); zV = val(a[3]); code = a.slice(4).join(' '); ok = true; }
            else             if (a.length >= 4 && /^[+-]?\d{1,6}$/.test(a[0]) && /^[+-]?\d{5,}(?:\.\d+)?$/.test(a[1]) && isNum(a[2])) { fmt = 'CSV'; p = a[0]; nV = val(a[1]); eV = val(a[2]); zV = isNum(a[3]) ? val(a[3]) : 0; code = a.slice(isNum(a[3]) ? 4 : 3).join(' '); ok = true; } // ID E N Z [code]
            else if (a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2])) { fmt = 'NEZ'; eV = val(a[0]); nV = val(a[1]); zV = val(a[2]); p = a[3]; if (a.length >= 5) code = a[4]; ok = true; }
        }
        if (!ok) {
            const ga = wtrim(s.replace(/[;\t,]/g, ' ')).split(' ');
            const nums = [], txts = []; ga.forEach((tk, i) => (isStrict(tk) ? nums : txts).push(i));
            if (nums.length >= 4 && txts.length === 0 && /^\d{1,5}$/.test(ga[nums[0]]) && (Math.abs(parseNum(ga[nums[1]])) >= 1000 || Math.abs(parseNum(ga[nums[2]])) >= 1000)) {
                p = ga[nums[0]]; nV = parseNum(ga[nums[1]]); eV = parseNum(ga[nums[2]]); zV = parseNum(ga[nums[3]]); fmt = 'PENZ'; ok = true;
            } else if (nums.length >= 3) {
                const v1 = parseNum(ga[nums[0]]), v2 = parseNum(ga[nums[1]]), v3 = parseNum(ga[nums[2]]);
                if (txts.length) p = ga[txts[0]]; if (txts.length > 1) code = ga[txts[1]];
                if (txts.length && txts[0] > nums[2]) { nV = v2; eV = v1; } else { nV = v1; eV = v2; }
                zV = v3; fmt = 'GEN'; ok = true;
            }
        }
        if (!ok) return null;
        if (nV === 0 && eV === 0) return null;
        return { id: p, f: nV, g: eV, z: Math.round(zV * 1000) / 1000, code, fmt, gno: gNo };
    }
    window.SC_FSDR = { parseLine, newState, parseNum, normDigits, prepass };
    // ---- app hook: lines this parser accepts become points; everything else goes to the previous importer
    const prev = window.parseImportedText;
    if (typeof prev !== 'function' || typeof entities === 'undefined') return;
    window.parseImportedText = function (raw) {
        if (!raw || !raw.trim() || raw.includes('<coordinates>') || /<wpt\b/.test(raw) || window.SC_FSDR_OFF) return prev(raw);
        { const cl = raw.split(/\r\n|\r|\n/).filter(l => /^\s*(#|\/\/)/.test(l)).length; if (cl) { window.SC_commentLines = (window.SC_commentLines || 0) + cl; raw = raw.split(/\r\n|\r|\n/).filter(l => !/^\s*(#|\/\/)/.test(l)).join('\n'); } } // v263c: comment rows never disqualify the whole-file column rule and never reach the per-line parser
        { // v274 (Main 18:19): a tab-delimited file with decimal commas ("500000,123"): the tab is the delimiter, so a numeric token digits,comma,digits is a decimal. Done for the whole file before the column rule sees it (it read the comma token as text: id=MH, N=1).
          const tl = raw.split(/\r\n|\r|\n/).filter(l => l.trim()); if (tl.length && tl.every(l => l.includes('\t') && l.indexOf(';') < 0)) raw = raw.split(/\r\n|\r|\n/).map(l => l.split('\t').map(c => /^\s*[+-]?\d+,\d+\s*$/.test(c) ? c.trim().replace(',', '.') : c).join('\t')).join('\n');
        }
        { // v274 (Main 18:07): comma-delimited rows with MORE fields than a point can have (ID,E,N,Z,code,+1) are ambiguous: a decimal comma
          // ("500000,123") looks like a delimiter, and the old width heuristic joined the wrong pieces silently (E 500010, N 5, code "25").
          // Nothing is guessed: those rows are refused with their row number and field count; the other rows import as before.
          // A header with at least as many columns as the row makes it unambiguous. Semicolon / tab / space files are not touched.
          const rl = raw.split(/\r\n|\r|\n/); const nz = rl.map((l, i) => ({ l: l.trim(), i: i + 1 })).filter(o => o.l);
          const csvLike = nz.length && nz.every(o => o.l.includes(',') && !o.l.includes(';') && !o.l.includes('\t') && !/^(\$G[NP]GGA|--|SP,|OC,|GPS,|PT=|NK,|POINT|GS,|<|\{|\[)/i.test(o.l) && !/,N[ =]/.test(o.l) && !/^\*?11\d{4}[+\-]/.test(o.l));
          if (csvLike && !(window.SC_FSDR_OFF)) {
              const f0 = normDigits(nz[0].l).split(','); const hasHdr = f0.length >= 3 && !/\d/.test(f0[0]) && /[A-Za-z\u0600-\u06FF]/.test(f0.slice(0, 4).join(''));
              const lim = hasHdr ? Math.max(6, f0.length) : 6;
              const bad = nz.filter((o, ix) => !(hasHdr && ix === 0) && normDigits(o.l).split(',').length > lim);
              if (bad.length) {
                  const bs = new Set(bad.map(o => o.i)); const okRows = rl.filter((l, i) => !bs.has(i + 1));
                  const first = bad[0], fc = normDigits(first.l).split(',').length;
                  const msg = 'AMBIGUOUS CSV: row ' + first.i + ' has ' + fc + ' fields (max ' + lim + '); a decimal comma looks like a delimiter. ' + bad.length + ' row' + (bad.length === 1 ? '' : 's') + ' not imported. Use ; or a header row, or a dot decimal.';
                  window.SC_csvAmbig = { rows: bad.map(o => o.i), first: first.i, fields: fc };
                  try { cmdPrompt.innerText = msg; if (window.SC_toast) SC_toast(msg, 12000); } catch (_) { }
                  if (bad.length === nz.length) { try { closeModal(); } catch (_) { } return; }
                  raw = okRows.join('\n');
              }
          }
        }
        { // v274 (Main 19:12): a header-less comma file with 4+ fields whose FIRST column holds a coordinate-sized decimal (500000.123) is not ID,E,N,Z,Code. The order is unconfirmed, so nothing is imported and nothing is guessed.
          const rl2 = raw.split(/\r\n|\r|\n/).map((l, i) => ({ l: l.trim(), i: i + 1 })).filter(o => o.l);
          const csv2 = rl2.length && rl2.every(o => o.l.includes(',') && !o.l.includes(';') && !o.l.includes('\t') && !/^(\$G[NP]GGA|--|SP,|OC,|GPS,|PT=|NK,|POINT|GS,|<|\{|\[)/i.test(o.l) && !/,N[ =]/.test(o.l) && !/^\*?11\d{4}[+\-]/.test(o.l));
          if (csv2) {
              const hdr2 = (() => { const f0 = normDigits(rl2[0].l).split(','); return f0.length >= 3 && !/\d/.test(f0[0]) && /[A-Za-z\u0600-\u06FF]/.test(f0.slice(0, 4).join('')); })();
              const sus = hdr2 ? [] : rl2.filter(o => { const fs = normDigits(o.l).split(','); return fs.length >= 4 && /^[+-]?\d+\.\d+$/.test(fs[0].trim()) && Math.abs(parseFloat(fs[0])) >= 1000; });
              if (sus.length) {
                  const msg = 'CSV: column order unconfirmed - row ' + sus[0].i + ' starts with ' + normDigits(sus[0].l).split(',')[0].trim() + ' (looks like a coordinate, not a point id). Nothing imported. Add a header row (ID,E,N,Z,Code) or use Text Options to set the column order. / ترتيب الأعمدة غير مؤكد: لم يُستورد شيء، أضف صف عناوين أو حدّد الترتيب من Text Options';
                  window.SC_csvOrderRefused = { rows: sus.length, first: sus[0].i };
                  try { cmdPrompt.innerText = msg; if (window.SC_toast) SC_toast(msg, 12000); } catch (_) { }
                  return;
              }
          }
        }
        { // v274 (Main 12:24, decision A): a GSI file of raw observations (words 21/22/31 = Hz/V/SD, 87/88 = heights) has
          // NO coordinates. Reading those words as E/N corrupted two real Leica files (measured: id took the raw word,
          // E=21.024). Refuse the whole file with a clear message. Only the known GSI8 coordinate layout (81../82../83..)
          // proceeds; a GSI16 word layout (3-digit info block) is refused too, never guessed.
          const gl = raw.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);
          const wCount = l => (l.match(/(?:^|\s)\*?\d{2}[.0-9]{4}[+-]/g) || []).length;
          const gsiLines = gl.filter(l => wCount(l) >= 2);
          if (gsiLines.length && gsiLines.length * 2 >= gl.length) {
              const hasGsi8Coord = gsiLines.some(l => /(?:^|\s)\*?8[123]\.\.[.0-9]{2}[+-]/.test(l));
              if (!hasGsi8Coord) {
                  window.SC_gsiObs = (window.SC_gsiObs || 0) + gsiLines.length;
                  try { closeModal(); } catch (_) {}
                  cmdPrompt.innerText = 'GSI: observations (Hz/V/Distance) or unsupported word layout - nothing imported';
                  return;
              }
              else { // v274 (Main 15:15): a GSI file WITH coordinate words (81/82): only the lines that carry them are points. Observation-only lines (Hz/V/Distance) and station-setup lines (84/85/86) were being read as E/N by the generic column parser (E=21.322, N=22.322 / 25.342, 84): they are skipped and counted, never invented
                  const hasXY = l => /(?:^|\s)\*?81\.\.[.0-9]{2}[+-]/.test(l) && /(?:^|\s)\*?82\.\.[.0-9]{2}[+-]/.test(l);
                  const keepL = gl.filter(l => !wCount(l) || hasXY(l)), dropL = gl.filter(l => wCount(l) && !hasXY(l));
                  if (dropL.length) { window.SC_gsiSkipped = dropL.length; raw = keepL.join('\n'); window.SC_gsiSkipNote = ' | ' + dropL.length + ' GSI line' + (dropL.length === 1 ? '' : 's') + ' without E/N (81/82) skipped (observations or station setup)'; }
              }
          }
        }
        const st = newState(), keep = [], add = []; let n = 0; let recSkip = 0; let hdrSkip = 0, dupSkip = 0, dupId = 0; const dupIdNames = [];
        { // space-separated files without commas: ONE column rule for the whole file. A clear rule imports; an unclear one asks.
            const rowsAll = raw.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);
            // v274 (Main 12:25): one uniform delimiter for the whole file - comma, semicolon, tab or space
            const mixTab = rowsAll.every(l => l.includes('\t')), mixCo = rowsAll.every(l => l.includes(',')), mixSe = rowsAll.every(l => l.includes(';')), mixSp = rowsAll.some(l => l.includes(' '));
            const uDelim = mixSe ? ';' : (mixTab && !mixSp) ? '\t' : mixTab ? '\t' : mixCo ? ',' : (!mixCo && mixSp) ? ' ' : ''; /* v274 (Main 18:19): a tab or semicolon on every row is THE delimiter; a comma then is a decimal comma (it made id=MH, N=1 on tab files with decimal commas) */
            if (rowsAll.length && rowsAll.length <= 20000 && uDelim) {
                const R0 = rowsAll.map(l => normDigits(l).split(uDelim === ' ' ? /\s+/ : uDelim).map(x => x.trim()).filter(x => x !== ''));
                let R = R0, ROLES = null;
                { // v274 (Main 12:25): a header row names the columns - read by name, any order; synonyms incl. X/Y and Lat/Long
                    const hrole = t => { t = String(t).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, '');
                        if (/^(no|num|number|id|pt|pnt|point|pointid|ptid|p|name|pointno|sr|serial|\u0631\u0642\u0645|\u0627\u0644\u0631\u0642\u0645)$/.test(t)) return 'id';
                        if (/^(e|east|easting|x)$/.test(t)) return 'e';
                        if (/^(n|north|northing|y)$/.test(t)) return 'n';
                        if (/^(lat|latitude)$/.test(t)) return 'lat';
                        if (/^(lon|long|longitude)$/.test(t)) return 'lon';
                        if (/^(z|h|el|elev|elevation|height|alt|\u0627\u0631\u062a\u0641\u0627\u0639)$/.test(t)) return 'z';
                        if (/^(code|desc|description|remark|remarks|note|notes|feature|\u0643\u0648\u062f|\u0648\u0635\u0641)$/.test(t)) return 'code';
                        return '?'; };
                    const H = R0[0].map(hrole), known = H.filter(x => x !== '?');
                    if (R0.length > 1 && known.length >= 3 && new Set(known).size === known.length && ((H.includes('e') && H.includes('n')) || (H.includes('lat') && H.includes('lon')))) { ROLES = H; R = R0.slice(1); }
                    if ((uDelim === ',' || uDelim === ';') && R0.some(a => a.length < 3)) { R = [['decimal-comma?']]; ROLES = null; } // a decimal-comma file is left to the line parsers
                }
                const mk = (f) => R.map((a, i) => f(a, i));
                const pushAll = (pts, tag) => { saveHistory(); pts.forEach(p => entities.push(Object.assign({ type: 'point', layer: 'POINTS', fmt: tag }, p))); try { closeModal(); } catch (_) { } try { zoomExtents(); render(); } catch (_) { } cmdPrompt.innerText = 'IMPORTED ' + pts.length + (pts.length === 1 ? ' POINT' : ' POINTS') + ' [' + tag + ']' + (window.SC_commentLines ? ' | ' + window.SC_commentLines + ' comment line(s) skipped' : ''); };
                if (ROLES) { // header said which column is which - no guessing
                    const gi = k => ROLES.indexOf(k), iE = gi('e'), iN = gi('n'), iLa = gi('lat'), iLo = gi('lon'), iZ = gi('z'), iId = gi('id'), iC = gi('code');
                    const pts = []; let bad = false;
                    for (const a of R) {
                        if (iLa >= 0) { const la = +a[iLa], lo = +a[iLo]; if (!isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) { bad = true; break; } const g = latLonToGrid(la, lo, activeCoordSys); pts.push({ id: iId >= 0 ? a[iId] : '', fromFile: iId < 0 ? true : undefined, e: g.e, n: g.n, z: iZ >= 0 && isNum(a[iZ] || '') ? +a[iZ] : 0, code: iC >= 0 ? (a[iC] || '') : '' }); }
                        else { if (!isNum(a[iE] || '') || !isNum(a[iN] || '')) { bad = true; break; } pts.push({ id: iId >= 0 ? a[iId] : '', fromFile: iId < 0 ? true : undefined, e: +a[iE], n: +a[iN], z: iZ >= 0 && isNum(a[iZ] || '') ? +a[iZ] : 0, code: iC >= 0 ? (a[iC] || '') : '' }); }
                    }
                    if (pts.length && !bad) { pushAll(pts, iLa >= 0 ? 'LL-HDR' : 'HDR'); return; }
                }
                { // v274 (Main 12:25, LL-1): two degree-range columns with degree-like precision are lat/lon - convert to the zone
                    const num3 = R.every(a => a.length >= 3 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]));
                    if (num3 && R.every(a => Math.abs(+a[0]) <= 90 && Math.abs(+a[1]) <= 180 && Math.abs(+a[2]) < 10000) && R.some(a => /\.\d{4,}/.test(a[0]) || /\.\d{4,}/.test(a[1]))) {
                        pushAll(mk(a => { const g = latLonToGrid(+a[0], +a[1], activeCoordSys); const hasId = a.length >= 4 && String(a[3]).trim() !== ''; return { id: hasId ? a[3] : '', fromFile: hasId ? undefined : true, e: g.e, n: g.n, z: +a[2], code: '' }; }), 'LL'); return;
                    }
                }
                const NE = a => ({ e: +a[0], n: +a[1], z: +a[2] });
                if (R.every(a => a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]) && !isNum(a[3]))) { pushAll(mk(a => Object.assign(NE(a), { id: a[3], code: a.slice(4).join(' ') })), 'ENZ+ID'); return; }
                if (R.every(a => a.length === 3 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]))) {
                    const idLike = R.every(a => /^\d{1,5}$/.test(a[0]));
                    const coordSized = R.every(a => Math.abs(+a[1]) >= 1000 || Math.abs(+a[2]) >= 1000);
                    if (idLike && coordSized) { pushAll(mk(a => ({ id: a[0], e: +a[1], n: +a[2], z: 0, code: '' })), 'PEN'); return; }
                    pushAll(mk(a => Object.assign(NE(a), { id: '', fromFile: true, code: '' })), 'ENZ');
                    if (idLike) { try { cmdPrompt.innerText = 'COLUMN CHECK: read as E, N, Z / \u0642\u0631\u0623\u062A: \u0634\u0631\u0642\u060C \u0634\u0645\u0627\u0644\u060C \u0645\u0646\u0633\u0648\u0628'; if (window.SC_toast) SC_toast(window.SC_t('COLUMN CHECK: 3 small numbers per line were read as E, N, Z (no point numbers). If the first column is point numbers, tell me and I will read it as ID, E, N.'), 9000); } catch (_) { } }
                    return;
                }
                if (R.every(a => a.length === 2 && isNum(a[0]) && isNum(a[1]) && a[0].indexOf('.') < 0 && a[1].indexOf('.') < 0)) {
                    if (R.every(a => Math.abs(+a[0]) >= 1000 || Math.abs(+a[1]) >= 1000)) { pushAll(mk(a => ({ id: '', fromFile: true, e: +a[0], n: +a[1], z: 0, code: '' })), 'EN'); return; }
                    try { cmdPrompt.innerText = 'NOT IMPORTED: 2 small numbers per line / \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0627\u0633\u062A\u064A\u0631\u0627\u062F'; if (window.SC_toast) SC_toast(window.SC_t('NOT IMPORTED: each line has only 2 small numbers - cannot tell E,N from point numbers. Use coordinate-sized values or 3+ columns.'), 9000); } catch (_) { }
                    return;
                }
                const four = R.every(a => a.length >= 4 && isNum(a[0]) && isNum(a[1]) && isNum(a[2]) && isNum(a[3]));
                const intFirst = four && R.every(a => /^\d{1,9}$/.test(a[0]));
                let inc = intFirst; if (inc) for (let i = 1; i < R.length; i++) if (+R[i][0] <= +R[i - 1][0]) inc = false;
                if (four && inc) { pushAll(mk(a => ({ id: a[0], e: +a[1], n: +a[2], z: +a[3], code: a.slice(4).join(' ') })), 'IDENZ'); return; }
                if (four && !inc) { // v274 (Main 12:25, TXT-1/2): pick the order whose numbers fit UTM ranges; refuse when none does
                    const cand = {
                        IDENZ: a => ({ id: a[0], e: +a[1], n: +a[2], z: +a[3], code: a.slice(4).join(' ') }),
                        ENZID: a => ({ id: a[3] === undefined ? '' : a[3], e: +a[0], n: +a[1], z: +a[2], code: a.slice(4).join(' ') })
                    };
                    const score = f => { const ps = R.map(f); let sc = 0;
                        if (ps.every(p => p.e >= 100000 && p.e <= 900000)) sc += 2;
                        if (ps.every(p => p.n >= 0 && p.n <= 10000000)) sc += 2;
                        if (ps.every(p => Math.abs(p.z) < 10000)) sc += 1;
                        const ids = ps.map(p => String(p.id)); if (new Set(ids).size === ids.length && ids.every(x => x.length <= 16)) sc += 1;
                        return sc; };
                    const sA = score(cand.IDENZ), sB = score(cand.ENZID);
                    if (sA >= 5 && sA > sB) { pushAll(mk(cand.IDENZ), 'IDENZ'); return; }
                    if (sB >= 5 && sB > sA) { pushAll(mk(cand.ENZID), 'ENZID'); return; }
                    try { closeModal(); } catch (_) { }
                    cmdPrompt.innerText = 'COLUMN CHECK: cannot fix the column order - nothing imported (add a header row: ID, E, N, Z, Code)';
                    return;
                }
            }
        }
        { // ID E N Z: space-separated rows whose first column is a whole number that increases down the file are point numbers (as in AutoCAD point files), not an easting
            const rows = raw.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean).filter(l => !/[,;\t]/.test(l)).map(l => normDigits(l).split(/\s+/));
            const ok = rows.length > 0 && rows.every(a => a.length >= 4 && /^\d{1,9}$/.test(a[0]) && isNum(a[1]) && isNum(a[2]) && isNum(a[3]));
            if (ok) { let inc = true; for (let i = 1; i < rows.length; i++) if (+rows[i][0] <= +rows[i - 1][0]) inc = false; st.penz = inc; }
        }
        raw.split(/\r\n|\r|\n/).forEach(line => {
            if (!line.trim()) return;
            let r = null; try { r = parseLine(line, st); } catch (e) { r = null; }
            if (!r && window.SC_sdrLongSeen) { window.SC_sdrLongSeen = false; return; } // v299: refused (id longer than 16), counted in SC_sdrLongIds, never kept for the table importer
            if (!r) { const t = line.trim(); if (/^(00|01|03|06|07|10|13)[A-Za-z]{2}/.test(t)) { recSkip++; return; }
                // v266 (Main 08:25): a column-header line ("ID,E,N,Z,Code") is not an unrecognised line; counting it made a
                // one-point file report "LINES NOT RECOGNISED, NOT IMPORTED: 1" and left a false warning.
                if (isHeaderRow(t)) { hdrSkip++; return; }
                keep.push(line); return; } // v263+2: an SDR record line is not a point; it is counted, not passed on as unrecognised
            n++;
            let e, nn;
            if (r.fmt === 'SDR20' || r.fmt === 'SDR33') { nn = r.f; e = r.g; } else { e = r.f; nn = r.g; }
            if (r.fmt === 'NMEA' || r.fmt === 'KML' || (r.fmt === 'RW5' && r.code === 'WGS84')) { const g = latLonToGrid(r.g, r.f, activeCoordSys); e = g.e; nn = g.n; }
            add.push({ type: 'point', gno: r.gno, id: (r.fmt === 'ENZ' || !r.id) ? '' : r.id, fromFile: (r.fmt === 'ENZ' || !r.id) ? true : undefined, /* A23: no invented id such as GEN5 */ e, n: nn, z: r.z, code: r.code, layer: 'POINTS', fmt: r.fmt });
        });
        if (add.length) {
            // v266 (Main 08:25): same id as a point already on the board - an exact duplicate is skipped and counted,
            // a reused id with different coordinates is kept and reported. Same wording as the DWG reader.
            const key = p => [p.e, p.n, p.z].map(v => (v == null || isNaN(v)) ? '' : (+v).toFixed(6)).join(',');
            const have = new Map();
            entities.forEach(e2 => { if (e2.type === 'point' && e2.id != null && e2.id !== '') have.set(String(e2.id), key(e2)); });
            const keepAdd = [], batchIds = new Set(), batchRen = [];
            add.forEach(p2 => {
                let id = p2.id == null ? '' : String(p2.id);
                // v276: in a GSI file the point number (word 11 index) is unique even when the name restarts. A name repeated INSIDE this file with different coordinates keeps its row as NAME_<point number>; a name already on the board is still refused.
                if (id && p2.fmt === 'GSI' && p2.gno && batchIds.has(id) && have.has(id) && have.get(id) !== key(p2)) { const nid = id + '_' + p2.gno; if (!have.has(nid)) { batchRen.push(id); id = nid; p2.id = nid; } }
                // v274 (Main 16:38): a reused ID is REFUSED, never kept. "duplicate id, kept: 1" put two different points
                // on the board under one ID (P2 110,200 and P2 130,220) and told the user it had kept it.
                if (id && have.has(id)) { if (have.get(id) === key(p2)) { dupSkip++; return; } dupId++; if (dupIdNames.indexOf(id) < 0) dupIdNames.push(id); return; }
                if (id) { have.set(id, key(p2)); batchIds.add(id); }
                keepAdd.push(p2);
            });
            add.length = 0; keepAdd.forEach(x => add.push(x));
            saveHistory(); add.forEach(x => { delete x.gno; entities.push(x); });
        }
        let extra = 0;
        if (keep.length) { const b4 = entities.length; prev(keep.join('\n')); extra = entities.length - b4; }
        else { try { closeModal(); } catch (e) { } }
        if (!add.length && !extra && window.SC_sdrLongIds && window.SC_sdrLongIds.length) { const L = window.SC_sdrLongIds; window.SC_sdrLongIds = null; cmdPrompt.innerText = 'IMPORTED 0 POINTS - REFUSED ' + L.length + ' SDR 02 RECORD(S): id longer than 16 characters (line length ' + L.map(x => x.len + ', id ' + x.id).slice(0, 3).join('; ') + ')'; }
        if (add.length) { try { zoomExtents(); render(); } catch (e) { } } // A22: the view goes to the new points also when some lines were left over
        if (add.length) { const sk = keep.length && !extra ? keep.length : 0; const _gn = window.SC_gsiSkipNote || ''; window.SC_gsiSkipNote = ''; const _UM = { '1': 'feet, last digit 1/1000 ft', '6': 'metres, last digit 1/10 mm', '7': 'feet, last digit 1/10000 ft', '8': 'metres, last digit 1/100 mm' }; const _gu = (window.SC_gsiUnits && window.SC_gsiUnits.size) ? ' | GSI UNIT CODE ' + [...window.SC_gsiUnits].map(u => u + ' (' + (_UM[u] || 'unknown, read as metres, last digit 1 mm') + ')').join(', ') : ''; window.SC_gsiUnits = null; const _sl = (window.SC_sdrLongIds && window.SC_sdrLongIds.length) ? ' | REFUSED ' + window.SC_sdrLongIds.length + ' SDR 02 RECORD(S): id longer than 16 characters (line length ' + window.SC_sdrLongIds.map(x => x.len + ', id ' + x.id).slice(0, 3).join('; ') + ')' : ''; window.SC_sdrLongIds = null; const msg0 = 'IMPORTED ' + (add.length + extra) + (add.length + extra === 1 ? ' POINT' : ' POINTS') + ' [' + [...new Set(add.map(a => a.fmt))].join('/') + ']' + (sk ? ' | LINES NOT RECOGNISED, NOT IMPORTED: ' + sk: '') + (recSkip ? ' | RECORD LINES SKIPPED (NOT POINTS): ' + recSkip : '') + (dupSkip ? ' | duplicate point(s) skipped: ' + dupSkip : '') + (dupId ? ' | REFUSED ' + dupId + ' ROW(S): DUPLICATE ID ' + dupIdNames.slice(0, 6).join(', ') + (dupIdNames.length > 6 ? ' ...' : '') : '') + _gn + _gu + _sl + (function () { try { const _w = window.scZoneOutWarn ? scZoneOutWarn(add) : ''; return _w ? ' | ' + _w : ''; } catch (_) { return ''; } })(); cmdPrompt.innerText = window.SC_t ? window.SC_t(msg0) : msg0; }
    };
})();
