// SurveyCAD Pro - FILE ENCODING GUARD (additive). Imported text files were always
// decoded as UTF-8, so Arabic DXF/CSV saved as Windows-1256 (AutoCAD ANSI_1256) became
// U+FFFD "?" diamonds, and binary files (DWG) were parsed as text giving garbage names.
// This wraps FileReader.readAsText: detects DWG/binary, decodes UTF-8 strictly,
// falls back to the DXF $DWGCODEPAGE (default windows-1256), expands DXF \U+XXXX escapes.
(function () {
    const orig = FileReader.prototype.readAsText;
    const CP = { ANSI_1256: 'windows-1256', ANSI_1252: 'windows-1252', ANSI_1250: 'windows-1250', ANSI_1251: 'windows-1251',
        ANSI_1253: 'windows-1253', ANSI_1254: 'windows-1254', ANSI_1255: 'windows-1255', ANSI_1257: 'windows-1257', ANSI_936: 'gbk', UTF8: 'utf-8' };
    function note(t) { try { cmdPrompt.innerText = t; } catch (_) {} try { alert(t); } catch (_) {} }
    function decode(u8, name) {
        const head = String.fromCharCode.apply(null, u8.subarray(0, 6));
        if (/^AC10/.test(head) || /\.dwg$/i.test(name)) return { err: 'DWG is a binary AutoCAD format and cannot be read here. In AutoCAD use SAVEAS > DXF (any version) or export points as CSV/TXT, then import that.' };
        // v274 (Main 12:55): a UTF-16 BOM is checked BEFORE the NUL scan; every UTF-16 file has a NUL per Latin character (Excel 'Unicode Text')
        if (u8[0] === 0xFF && u8[1] === 0xFE) return { text: new TextDecoder('utf-16le').decode(u8.subarray(2)) };
        if (u8[0] === 0xFE && u8[1] === 0xFF) return { text: new TextDecoder('utf-16be').decode(u8.subarray(2)) };
        let nul = 0; const n = Math.min(u8.length, 4096);
        for (let i = 0; i < n; i++) if (u8[i] === 0) nul++;
        if (nul > 8) return { err: 'This file is binary, not text. Export it as DXF, CSV or TXT and import that.\nهذا الملف ثنائي وليس نصاً. صدّره كملف DXF أو CSV أو TXT ثم استورده.' };
        let start = 0;
        if (u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) start = 3;
        if (u8[0] === 0xFF && u8[1] === 0xFE) return { text: new TextDecoder('utf-16le').decode(u8.subarray(2)) };
        if (u8[0] === 0xFE && u8[1] === 0xFF) return { text: new TextDecoder('utf-16be').decode(u8.subarray(2)) };
        let text;
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(u8.subarray(start)); }
        catch (_) {
            const ascii = new TextDecoder('latin1').decode(u8.subarray(0, Math.min(u8.length, 20000)));
            const m = ascii.match(/\$DWGCODEPAGE\s+3\s+(\S+)/i);
            const label = (m && CP[m[1].toUpperCase()]) || 'windows-1256';
            text = new TextDecoder(label).decode(u8);
        }
        if (/\.dxf$/i.test(name) || /^\s*0\s+SECTION/.test(text.slice(0, 40))) {
            text = text.replace(/\\U\+([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
        }
        if (/\.(csv|txt|xyz|pnt|dat|asc|prn|pts)$/i.test(name)) {
            // v78: surveyors' point files typed or exported on an Arabic phone: Arabic-Indic/Persian digits and separators -> ASCII
            // v274: only tokens that are entirely numeric are converted; ids/codes like ن١, P١٢, بلك١ keep their digits exactly
            text = text.replace(/[^\s,;\t"\u060C]+/g, tk => /^[\d\u0660-\u0669\u06F0-\u06F9\u066B\u066C.+\-\u2212]+$/.test(tk) ? tk.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => { const x = c.charCodeAt(0); return String(x >= 0x6F0 ? x - 0x6F0 : x - 0x660); }) : tk)
                       .replace(/(\d)\u066B(?=\d)/g, '$1.').replace(/\u060C/g, ',').replace(/\u066C/g, '');
        }
        return { text: text.replace(/\uFFFD/g, '') };
    }
    FileReader.prototype.readAsText = function (blob) {
        if (!blob || !blob.arrayBuffer) return orig.apply(this, arguments);
        const self = this, name = blob.name || '';
        blob.arrayBuffer().then(buf => {
            const r = decode(new Uint8Array(buf), name);
            if (r.err) { note(r.err); return; }
            // v288 (Main 05:03): the wrapper also has to answer like a real FileReader: callers that read
            // rd.result (My Drawings > Open .scad) got undefined and rejected every valid file. Set the
            // reader's own result (FileReader.result is a read-only getter, so define it) and hand the reader
            // itself to onload, so both rd.result and ev.target.result work.
            try { Object.defineProperty(self, 'result', { value: r.text, configurable: true }); }
            catch (_) { try { self.result = r.text; } catch (_) { } }
            if (typeof self.onload === 'function') self.onload({ target: self, currentTarget: self });
        });
    };
    window.SC_decodeBytes = decode;
})();

// DXF TEXT / MTEXT / ARC import (parseDXF only read POINT, LINE, CIRCLE, polylines, so the
// point-number labels of an AutoCAD drawing were dropped). Additive post-pass.
(function () {
    const origDXF = window.parseDXF;
    if (typeof origDXF !== 'function') return;
    window.parseDXF = function (raw) {
        const before = entities.length;
        origDXF.apply(this, arguments);
        try {
            const L = raw.split(/\r?\n/); let inEnt = false, cur = null, nT = 0, nA = 0;
            const num = v => { if (v === undefined || v === '') return 0; const x = parseFloat(v); return isNaN(x) ? NaN : x; };
            const clean = t => t.replace(/%%%/g, '\u0001').replace(/\\P/g, ' ').replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').replace(/%%[uUoO]/g, '').replace(/%%[dD]/g, '\u00B0').replace(/%%[pP]/g, '\u00B1').replace(/%%[cC]/g, '\u00D8').replace(/\u0001/g, '%').trim();
            const flush = () => {
                if (!cur) return;
                const lay = (cur['8'] || 'TEXT').toUpperCase();
                if (!layers.has(lay)) layers.set(lay, { color: '#8b949e', visible: true, locked: false });
                if (cur.k === 'TEXT' || cur.k === 'MTEXT') {
                    const txt = clean((cur['3'] || '') + (cur['1'] || ''));
                    if (txt) {
                        // v257 (item 14): read the justification and width factor the exporter writes, so a DXF that comes back
                        // keeps its alignment instead of every text returning left. 72: 0 left, 1 centre, 2 right. 73: 0 baseline, 1 bottom, 2 middle, 3 top.
                        const h72 = parseInt(cur['72'], 10), h73 = parseInt(cur['73'], 10), w41 = parseFloat(cur['41']);
                        entities.push({ type: 'text', text: txt, e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), h: num(cur['40']) || 1, angle: num(cur['50']) * Math.PI / 180,
                            ha: h72 === 1 ? 'center' : (h72 === 2 ? 'right' : undefined),
                            va: h73 === 3 ? 'top' : (h73 === 2 ? 'middle' : (h73 === 1 ? 'bottom' : undefined)),
                            wf: (isFinite(w41) && w41 > 0 && Math.abs(w41 - 1) > 0.001) ? w41 : undefined,
                            layer: lay }); nT++;
                    }
                } else if (cur.k === 'ARC') {
                    entities.push({ type: 'arc', center: { e: num(cur['10']), n: num(cur['20']), z: num(cur['30']) }, radius: num(cur['40']), startAngle: -num(cur['50']) * Math.PI / 180, endAngle: -num(cur['51']) * Math.PI / 180, ccw: true, layer: lay }); nA++;
                }
                cur = null;
            };
            for (let i = 0; i + 1 < L.length; i += 2) {
                const c = parseInt(L[i].trim(), 10); if (isNaN(c)) continue; const v = (L[i + 1] || '').trim();
                if (!inEnt) { if (c === 2 && v === 'ENTITIES') inEnt = true; continue; }
                if (c === 0) { flush(); if (v === 'ENDSEC') { inEnt = false; continue; } if (v === 'TEXT' || v === 'MTEXT' || v === 'ARC') cur = { k: v }; continue; }
                if (cur && !(cur[String(c)] !== undefined && c !== 3)) cur[String(c)] = v;
            }
            flush();
            if (nT || nA) { render(); cmdPrompt.innerText += ' + ' + nT + ' TEXT, ' + nA + ' ARC'; }
        } catch (e) { console.warn('DXF text pass', e); }
    };
})();

// v283 (Main 02:28): AutoCAD control codes in drawing text - %%C diameter, %%D degree, %%P plus/minus, %%% percent,
// %%u / %%o underline / overline toggles (dropped). One owner for the rule, used by the DXF reader and the DWG adapter.
window.SC_acadText = function (t) {
    if (t == null) return t;
    return String(t)
        .replace(/%%%/g, '\u0001')
        .replace(/%%[cC]/g, '\u00D8')
        .replace(/%%[dD]/g, '\u00B0')
        .replace(/%%[pP]/g, '\u00B1')
        .replace(/%%[uUoO]/g, '')
        .replace(/\u0001/g, '%');
};
