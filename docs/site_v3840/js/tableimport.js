// StakeCAD Survey v43 - TABLE IMPORT (additive, wraps parseImportedText AFTER formatsdr.js).
// Handles whole-file coordinate tables that the line-by-line importers mis-map, e.g. his "PS" file:
//   NO  X  Y  Z   /  1  739811.0177  3363628.7630  0.0000
// A file is taken ONLY when it is clearly a table (header with NO/X/Y/Z-style names, or headerless rows of
// integer-number + 3 numeric columns). Everything else goes unchanged to the previous importers.
// Axis order is decided by magnitude (northing 1e6-1e7 > easting < 1e6), so X,Y and Y,X files both land right.
// A preview (points / E range / N range) is shown and the user accepts or cancels.
(function () {
    const prev = window.parseImportedText;
    if (typeof prev !== 'function') return;
    const F = window.SC_FSDR || {};
    const norm = t => (F.normDigits ? F.normDigits(t) : t);
    const NUM = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
    const ID = /^(no|num|number|id|pt|pnt|point|pointid|ptid|p|name|pointno|sr|serial|رقم|الرقم)$/i;
    const EN = /^(x|e|east|easting|y|n|north|northing|lon|long|lat|latitude|longitude)$/i;
    const ZZ = /^(z|h|el|elev|elevation|height|alt|ارتفاع)$/i;
    const CD = /^(code|desc|description|remark|remarks|note|notes|feature|كود|وصف)$/i;
    // v263+1 (Main): quote-aware split. The delimiter is the separator that appears most often OUTSIDE quotes, so a
    // code like "خط, مياه" in a semicolon file keeps its comma. Quotes are stripped, a code is kept exactly as in the
    // file, and a comma becomes a decimal point only in a cell that is nothing but a number.
    const THOU = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
    function split(line) {
        let s = norm(line).replace(/^\uFEFF/, '').trim();
        if (!s) return null;
        const cnt = { ',': 0, ';': 0, '\t': 0 };
        { let q = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '"') { if (q && s[i + 1] === '"') i++; else q = !q; } else if (!q && cnt[c] !== undefined) cnt[c]++; } }
        let d = '';
        if (cnt['\t'] > 0 && cnt['\t'] >= cnt[';'] && cnt['\t'] >= cnt[',']) d = '\t';
        else if (cnt[';'] > 0 && cnt[';'] >= cnt[',']) d = ';';
        else if (cnt[','] > 0) d = ',';
        if (!d) return s.split(/\s+/).map(x => (/^[+-]?\d+,\d+$/.test(x) ? x.replace(',', '.') : x));
        const out = []; let f = '', q = false, wq = false;
        for (let i = 0; i < s.length; i++) {
            const c = s[i];
            if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
            else if (c === '"' && !f.trim()) { q = true; wq = true; }
            else if (c === d) { out.push([f, wq]); f = ''; wq = false; }
            else f += c;
        }
        out.push([f, wq]);
        return out.map(([v, wasQ]) => {
            v = v.trim();
            const g = (v.match(/,/g) || []).length;
            if (d === ',') return THOU.test(v) ? v.replace(/,/g, '') : v;   // quoted cell in a comma file: 1,234 is thousands
            if (g >= 2 && THOU.test(v)) return v.replace(/,/g, '');         // 1,234,567 in a ; or tab file: thousands
            if (/^[+-]?\d+,\d+$/.test(v)) return v.replace(',', '.');       // one comma in a ; or tab file: decimal comma
            return v;                                                       // everything else, codes included, untouched
        });
    }
    // Wrapped / broken records (pasted from a narrow screen): rebuild records from the token stream.
    function streamParse(raw) {
        const toks = norm(raw).replace(/^\uFEFF/, '').split(/[\s;]+/).filter(Boolean);
        let i = 0; const hdr = [];
        while (i < toks.length && !NUM.test(toks[i])) { hdr.push(toks[i]); i++; }
        const body = toks.slice(i);
        if (body.length < 12 || !body.every(t => NUM.test(t))) return null;
        for (const k of [4, 3, 5]) {
            const full = Math.floor(body.length / k), dropped = body.length - full * k;
            if (full < 3) continue;
            const g = []; for (let r = 0; r < full; r++) g.push(body.slice(r * k, r * k + k));
            const idsOk = g.every((r, ix) => /^\d{1,9}$/.test(r[0]) && (ix === 0 || +r[0] > +g[ix - 1][0]));
            const crd = g.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); });
            if (!idsOk || !crd) continue;
            const pts = g.map(r => { let A = +r[1], B = +r[2], e = A, n = B; if (Math.abs(A) >= 1e6) { e = B; n = A; } return { id: r[0], e, n, z: k > 3 ? +r[3] : 0, code: k > 4 ? r[4] : '' }; });
            return { pts, hdr: hdr.length > 0, wrapped: true, dropped };
        }
        return null;
    }
    function parse(raw) {
        const lines = raw.split(/\r\n|\r|\n/).filter(l => l.trim());
        const lp = parseLines(lines);
        const sp = streamParse(raw);
        // v263+1 (Main): when the table reader found a header row and returned rows, it is the answer. The wrapped-record
        // guess only stands in when the table reader found nothing, and it never wins by returning FEWER rows than the table.
        if (lp && lp.hdr && lp.pts.length) return lp;
        if (sp) {
            if (lp && lp.pts.length > sp.pts.length) return lp;
            const ln = lines.map(l => (split(l) || []).length);
            if (!(ln.length > 3 && ln.every(x => x === ln[0]) && !sp.hdr)) { if (!lp || lines.length < 3 || lp.pts.length !== sp.pts.length) return sp; return lp; }
        }
        return lp;
    }
    function parseLines(lines) {
        if (lines.length < 1) return null;
        let hdr = null, start = 0;
        const h0 = split(lines[0]);
        if (h0 && h0.length >= 3 && !h0.some(t => NUM.test(t))) {
            h0.forEach((t, i) => { h0[i] = t.replace(/[^A-Za-z0-9\u0600-\u06FF]/g, ''); });
            const roles = h0.map(t => ID.test(t) ? 'id' : EN.test(t) ? 'en' : ZZ.test(t) ? 'z' : CD.test(t) ? 'code' : '?');
            if (roles.includes('en') && roles.filter(r => r === 'en').length >= 2) { hdr = { names: h0, roles }; start = 1; }
        }
        const rows = [];
        let droppedRows = 0;
        for (let i = start; i < lines.length; i++) {
            const c = split(lines[i]); if (!c || c.length < 2) return null;
            // header says N columns but the record has fewer: a cut-off record. Only the LAST one may be dropped (with a warning); elsewhere refuse.
            if (hdr && hdr.names.length >= 4 && c.length < hdr.names.length) { if (i === lines.length - 1) { droppedRows = 1; continue; } return null; }
            rows.push(c);
        }
        let idC, c1, c2, zC, cdC;
        if (hdr) {
            idC = hdr.roles.indexOf('id'); const en = hdr.roles.map((r, i) => r === 'en' ? i : -1).filter(i => i >= 0);
            c1 = en[0]; c2 = en[1]; zC = hdr.roles.indexOf('z'); cdC = hdr.roles.indexOf('code');
        } else {
            // headerless numeric tables: same count on every row; the preview shows the detected mapping before anything imports
            const w = rows[0].length; if (rows.some(r => r.length !== w)) return null;
            if (w >= 4 && w <= 6 && rows.every(r => /^\d{1,9}$/.test(r[0]) && NUM.test(r[1]) && NUM.test(r[2]) && NUM.test(r[3]))) {
                // integer number + 3 numeric columns: only when the magnitudes decide the axes on EVERY row (one value >=1e6 northing, the other <1e6 easting); otherwise the existing importers decide as before
                if (!rows.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); })) return null;
                idC = 0; c1 = 1; c2 = 2; zC = 3; cdC = w > 4 ? 4 : -1;
            } else if (w >= 4 && w <= 6 && rows.every(r => NUM.test(r[1]) && NUM.test(r[2]) && (!r[3] || NUM.test(r[3])) && /^[^,;\t"]{1,32}$/.test(String(r[0]).trim())) && rows.every(r => { const a = Math.abs(+r[1]), b = Math.abs(+r[2]); return (a >= 1e6 && b < 1e6 && b >= 1000) || (b >= 1e6 && a < 1e6 && a >= 1000); })) {
                // v263+1: id + E + N + Z (+ code) with a short alphanumeric id, e.g. a 2-row CSV whose first cell is a code
                idC = 0; c1 = 1; c2 = 2; zC = 3; cdC = w > 4 ? 4 : -1;
            } else if (w === 3 && rows.every(r => NUM.test(r[0]) && NUM.test(r[1]) && NUM.test(r[2]))) {
                const idLike = rows.every(r => /^\d{1,5}$/.test(r[0].trim()));
                const coordSized = rows.every(r => Math.abs(+r[1]) >= 1000 || Math.abs(+r[2]) >= 1000);
                const firstIsCoord = rows.every(r => /\d{6,}|\./.test(r[0]));
                if (idLike && coordSized) { idC = 0; c1 = 1; c2 = 2; zC = -1; cdC = -1; }
                else if (firstIsCoord) { idC = -1; c1 = 0; c2 = 1; zC = 2; cdC = -1; }
                else return null;
            } else if (w === 2 && rows.every(r => NUM.test(r[0]) && NUM.test(r[1]) && r[0].indexOf('.') < 0 && r[1].indexOf('.') < 0 && (Math.abs(+r[0]) >= 1000 || Math.abs(+r[1]) >= 1000))) {
                idC = -1; c1 = 0; c2 = 1; zC = -1; cdC = -1;
            } else return null;
        }
        // v274 (Main 12:25, LL-1): a header that names lat/lon columns means degrees - convert to the active zone (export round trip)
        const llMode = hdr ? (/^(lat|latitude)$/i.test(String(hdr.names[c1])) && /^(lon|long|longitude)$/i.test(String(hdr.names[c2])) ? 'latlon' : (/^(lon|long|longitude)$/i.test(String(hdr.names[c1])) && /^(lat|latitude)$/i.test(String(hdr.names[c2]))) ? 'lonlat' : '') : '';
        if (c1 === undefined || c2 === undefined) return null;
        const pts = [];
        for (let i = 0; i < rows.length; i++) {
            const r = rows[i], a = r[c1], b = r[c2];
            if (!NUM.test(a) || !NUM.test(b)) return null;
            let A = +a, B = +b, e = A, n = B;
            if (llMode) { const la = llMode === 'latlon' ? A : B, lo = llMode === 'latlon' ? B : A; if (Math.abs(la) > 90 || Math.abs(lo) > 180) return null; const g2 = latLonToGrid(la, lo, activeCoordSys); e = g2.e; n = g2.n; }
            // axis order by magnitude: northing is the one in 1e6..1e7 while the other is under 1e6
            else if (Math.abs(A) >= 1e6 && Math.abs(B) < 1e6) { e = B; n = A; }
            else if (hdr && /^(y|n|north|northing|lat)$/i.test(hdr.names[c1]) && !(Math.abs(B) >= 1e6 && Math.abs(A) < 1e6)) { e = B; n = A; }
            const z = zC >= 0 && NUM.test(r[zC] || '') ? +r[zC] : 0;
            pts.push({ id: idC >= 0 ? r[idC] : (hdr ? String(pts.length + 1) : ''), fromFile: idC < 0 && !hdr ? true : undefined, e, n, z, code: cdC >= 0 ? (r[cdC] || '') : '' });
        }
        let eName = '', nName = '', zName = '';
        if (pts.length && c1 !== undefined && c2 !== undefined) { const r0 = rows[0]; const nm = i => hdr ? hdr.names[i] : ('column ' + (i + 1)); eName = (pts[0].e === +r0[c1]) ? nm(c1) : nm(c2); nName = (eName === nm(c1)) ? nm(c2) : nm(c1); zName = zC >= 0 ? nm(zC) : ''; }
        return pts.length >= (hdr ? 2 : 1) ? { pts, hdr: !!hdr, dropped: droppedRows, droppedRows, eName, nName, zName } : null;
    }
    window.SC_tableParse = parse;
    function dlg(res, accept) {
        for (let i = 0; i < res.pts.length; i++) { const p = res.pts[i]; if (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) >= 1e8 || Math.abs(p.n) >= 1e8) { showErr('Coordinates outside any plausible range - check the column mapping / الإحداثيات خارج النطاق المعقول'); return; } }
        const E = res.pts.map(p => p.e), N = res.pts.map(p => p.n), mn = a => { let m = Infinity; for (let i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }, mx = a => { let m = -Infinity; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; };
        const d = document.createElement('div'); d.id = 'scTblDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-weight:bold;font-size:14px;">' + t + '</button>';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,340px);color:#e6edf3;font-size:13px;line-height:1.6;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">معاينة الاستيراد / Import preview</div>' +
            '<div style="margin-top:8px;">' + res.pts.length + ' نقطة / points' + (res.hdr ? ' (header skipped / تم تخطي سطر العنوان)' : '') + (res.wrapped ? ' (broken lines rebuilt)' : '') + '</div>' + (res.dropped ? '<div style="color:#d29922;font-size:12px;">آخر سجل ناقص تم تجاهله / last incomplete record ignored (' + res.dropped + ' values)</div>' : '') +
            '<div style="font-family:monospace;">E: ' + mn(E).toFixed(3) + ' → ' + mx(E).toFixed(3) + '<br>N: ' + mn(N).toFixed(3) + ' → ' + mx(N).toFixed(3) + '</div>' +
            '<div style="font-family:monospace;color:#8b949e;">' + res.pts.slice(0, 3).map(p => p.id + '  ' + p.e.toFixed(3) + '  ' + p.n.toFixed(3) + '  ' + p.z.toFixed(3)).join('<br>') + '</div>' +
            (res.eName ? '<div style="color:#8b949e;font-size:11px;">Columns / \u0627\u0644\u0623\u0639\u0645\u062F\u0629: E \u2190 "' + String(res.eName).replace(/</g, '&lt;') + '", N \u2190 "' + String(res.nName).replace(/</g, '&lt;') + '"' + (res.zName ? ', Z \u2190 "' + String(res.zName).replace(/</g, '&lt;') + '"' : '') + '</div>' : '') +
            (() => { /* v263 (Main 20:20 item 21): never show a zone the coordinates contradict */ const z = String(activeCoordSys || ''); if (/^UTM/i.test(z)) { const lo = mn(E), hi = mx(E), nl = mn(N), nh = mx(N); if (lo < 0 || hi > 1000000 || nl < 0 || nh > 10000000) return '<div style="color:#f85149;font-size:12px;">Zone ' + z + ' does not fit these coordinates (E ' + lo.toFixed(0) + ' .. ' + hi.toFixed(0) + ', N ' + nl.toFixed(0) + ' .. ' + nh.toFixed(0) + '): a UTM easting is 0 to 1,000,000 and a northing 0 to 10,000,000. Check the file or the zone before importing. / المنطقة ' + z + ' لا تناسب هذه الإحداثيات، راجع الملف أو المنطقة قبل الاستيراد</div>'; } return '<div style="color:#8b949e;font-size:11px;">Zone: ' + z + ((window.SC_lang && SC_lang() === 'ar') ? ' / النطاق: ' + z : '') + '</div>'; })() +
            B('scTblOk', 'استيراد / Import', '#238636') + B('scTblNo', 'إلغاء / Cancel', '#21262d') + '</div>';
        document.body.appendChild(d);
        document.getElementById('scTblOk').onclick = () => { d.remove(); accept(); };
        document.getElementById('scTblNo').onclick = () => { d.remove(); window.SC_importPending = false; cmdPrompt.innerText = 'IMPORT CANCELLED'; };
    }
    function showErr(msg) {
        window.SC_importPending = false;
        const d = document.createElement('div'); d.id = 'scTblErr';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:transparent;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(90px + env(safe-area-inset-bottom,0px));';
        d.innerHTML = '<div style="pointer-events:auto;box-shadow:0 4px 18px rgba(0,0,0,.7);background:#161b22;border:1px solid #f85149;border-radius:14px;padding:16px;width:min(88vw,340px);color:#e6edf3;font-size:13px;line-height:1.6;"><div style="font-size:16px;font-weight:bold;color:#f85149;">الملف غير صالح / Not imported</div><div style="margin:8px 0;">' + msg + '</div><div style="color:#8b949e;font-size:11px;">لم يتم استيراد أي شيء / Nothing was imported.</div><button id="scTblErrOk" style="display:block;width:100%;min-height:44px;margin-top:10px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-weight:bold;">موافق / OK</button></div>';
        document.body.appendChild(d); document.getElementById('scTblErrOk').onclick = () => d.remove(); setTimeout(() => { if (d.parentNode) d.remove(); }, 20000); { const cv = document.getElementById('cadCanvas'); if (cv) cv.addEventListener('touchstart', () => { if (d.parentNode) d.remove(); }, { once: true, passive: true }); }
        cmdPrompt.innerText = 'IMPORT REFUSED: ' + msg;
    }
    window.SC_detect = function (raw) {
        if (!raw || !raw.trim()) return { ok: null, msg: 'Paste data or choose a file / الصق البيانات أو اختر ملفًا' };
        let r = null; try { r = parse(raw); } catch (_) {}
        if (r) { let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity; for (let i = 0; i < r.pts.length; i++) { const p = r.pts[i]; if (p.e < e0) e0 = p.e; if (p.e > e1) e1 = p.e; if (p.n < n0) n0 = p.n; if (p.n > n1) n1 = p.n; } return { ok: true, msg: '✔ ' + (r.wrapped ? 'Wrapped table rebuilt' : 'Table') + ': ' + r.pts.length + (r.pts.length === 1 ? ' point' : ' points') + ' | E ' + e0.toFixed(1) + '..' + e1.toFixed(1) + ' | N ' + n0.toFixed(1) + '..' + n1.toFixed(1) + (r.dropped ? ' | last incomplete record (' + r.dropped + ' values) ignored' : '') }; }
        const lines = raw.split(/\r\n|\r|\n/).filter(l => l.trim()); let ok = 0; const badL = []; const st = F.newState ? F.newState() : null;
        lines.forEach((l, i) => { let x = null; try { x = F.parseLine ? F.parseLine(l, st) : null; } catch (_) {} if (x) ok++; else if (badL.length < 3) badL.push(i + 1); });
        const nTok = (norm(raw).match(/[+-]?\d+(?:[.,]\d+)?/g) || []).length;
        if (ok === 0) return { ok: false, msg: '✖ Not recognised (' + nTok + ' numbers). Expected e.g. NO X Y Z / P,E,N,Z / SDR / GSI. Check the first lines.' };
        return { ok: true, msg: '✔ ' + ok + ' of ' + lines.length + ' lines recognised (SDR/GSI/CSV/TXT...)' + (badL.length ? ' | not recognised: line ' + badL.join(', ') : '') };
    };
    const origOpen = window.openImportModal;
    if (typeof origOpen === 'function') window.openImportModal = function () {
        origOpen.apply(this, arguments);
        const ta = document.getElementById('impPasteBox'); if (!ta) return;
        ta.rows = 14; ta.setAttribute('wrap', 'off'); ta.spellcheck = false;
        ta.style.cssText += ';font-family:monospace;font-size:12px;white-space:pre;overflow:auto;width:100%;min-height:42vh;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;box-sizing:border-box;';
        const v = document.createElement('div'); v.id = 'impVerdict'; v.style.cssText = 'font-size:12px;line-height:1.5;margin:6px 0;padding:6px 8px;border-radius:8px;background:#0d1117;border:1px solid #30363d;color:#8b949e;';
        ta.insertAdjacentElement('afterend', v);
        const upd = () => { const d = window.SC_detect(ta.value); v.textContent = d.msg; v.style.color = d.ok === true ? '#3fb950' : d.ok === false ? '#f85149' : '#8b949e'; v.style.borderColor = d.ok === false ? '#f85149' : '#30363d'; };
        ta.addEventListener('input', upd); upd();
    };
    // "P1: 100.5, 200.5, 5" (WhatsApp style): the colon after the point name is a separator, not part of the name
    function fixColon(raw) { return typeof raw === 'string' ? raw.replace(/^([ \t]*)([^\s,;:]+)[ \t]*:[ \t]*(?=[-+]?[\d٠-٩])/gm, '$1$2,') : raw; }
    // RFC 4180 quoting: "P,1" and "desc, with comma" stay one field; "" inside quotes is a quote. Quoted thousands numbers are left for the number normaliser.
    // v263: a delimiter inside a quoted field (code "a, b") is kept as a private placeholder while the importers split the line, and put back afterwards
    const PH_C = '\uE000', PH_S = '\uE001', PH_T = '\uE002';
    const phBack = v => typeof v === 'string' ? v.replace(/\uE000/g, ',').replace(/\uE001/g, ';').replace(/\uE002/g, '\t') : v;
    const phFix = (list) => { try { list.forEach(p => { if (p && (typeof p.id === 'string' || typeof p.code === 'string')) { p.id = phBack(p.id); p.code = phBack(p.code); } }); } catch (_) {} };
    function fixQuotes(raw) {
        if (typeof raw !== 'string' || raw.indexOf('"') < 0) return raw;
        return raw.split(/\r\n|\r|\n/).map(line => {
            if (line.indexOf('"') < 0) return line;
            const d = line.includes('\t') ? '\t' : (line.includes(';') && !/,(?=[^"]*(?:"[^"]*"[^"]*)*$)/.test(line)) ? ';' : ',';
            const out = []; let i = 0, f = '', q = false, wasQ = false;
            const push = () => { const v = f; if (wasQ && /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(v)) out.push(v.replace(/,/g, '')); else out.push(v.replace(/,/g, PH_C).replace(/;/g, PH_S).replace(/\t/g, PH_T).replace(/ {2,}/g, ' ').trim()); f = ''; wasQ = false; };
            for (; i < line.length; i++) {
                const c = line[i];
                if (q) { if (c === '"') { if (line[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
                else if (c === '"' && f === '') { q = true; wasQ = true; }
                else if (c === d) push();
                else f += c;
            }
            push();
            return out.join(d === ';' ? ';' : ',');
        }).join('\n');
    }
    window.parseImportedText = function (raw) {
        // v263+2 (Main 05:23, item 4): GeoJSON and LandXML are whole-document formats. They are routed by their content,
        // so a paste, or a file saved as .txt, reaches the same parser a .geojson / .xml file does. Nothing here is
        // line-parsed: before this, only a .geojson name imported and every other route reported IMPORTED 0 POINTS.
        {
            const t0 = String(raw || '').trim();
            if (t0.charAt(0) === '{' || t0.charAt(0) === '[') {
                let o = null; try { o = JSON.parse(t0); } catch (_) { o = null; }
                if (o && (o.type === 'FeatureCollection' || o.type === 'Feature') && window.SC_fmt && SC_fmt.parseGeoJSON && window.SC_importEntities) { SC_importEntities(SC_fmt.parseGeoJSON(t0), 'GEOJSON'); return; }
            }
            if (/<LandXML\b/i.test(t0) && window.SC_parseLandXML && window.SC_importEntities) { SC_importEntities(SC_parseLandXML(t0), 'LANDXML'); return; }
        }
        const raw0 = raw;
        if (!/<(coordinates|wpt|kml|gpx|LandXML|CgPoint)\b/i.test(raw || '')) raw = fixColon(raw); // v263: markup (KML, GPX) is not a quoted table: its text keeps its own commas and spaces
        let res = null;
        // v263+1 (Main): the table reader gets the file as it is and does its own quote-aware split; the placeholder
        // quoting below is only for the older line importers, so a code is never rewritten before the table reader sees it.
        try { if (raw && !window.SC_TBL_OFF && !raw.includes('<coordinates>') && !/<wpt\b/.test(raw)) res = parse(raw); } catch (_) { res = null; }
        if (!res) {
            raw = fixQuotes(raw0); if (!/<(coordinates|wpt|kml|gpx|LandXML|CgPoint)\b/i.test(raw0 || '')) raw = fixColon(raw);
            // old line importers: run, then judge. Refuse implausible results (reversible: entities are restored).
            const before = entities.length, nTok = (norm(raw || '').match(/[+-]?\d+(?:[.,]\d+)?/g) || []).length;
            const out = prev(raw);
            phFix(entities.slice(before)); setTimeout(() => phFix(entities.slice(before)), 400);
            const added = entities.slice(before);
            const bad = added.filter(p => p.type === 'point' && (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) > 5e7 || Math.abs(p.n) > 5e7));
            const isGsi = /(^|\n)\s*\*?11[.\d]{2,4}[+-]/.test(raw || '') || /\b8[123]\.\.\d\d[+-]/.test(raw || ''); // GSI word indexes (11, 81, 82, 83) are not coordinates
            const isMarkup = /<(coordinates|wpt|kml|gpx|LandXML|CgPoint)\b/i.test(raw || '') || /OziExplorer/i.test(raw || ''); // one-point KML / GPX / PLT files carry many numbers
            const isSdr = /^(00|01|02|03|06|07|08|09|10|13)[A-Za-z]{2}/m.test(raw || ''); // v263+2: an SDR record line carries many numbers and one point
            const sus = added.length <= 1 && nTok >= 10 && !isGsi && !isMarkup && !isSdr;
            if (bad.length || sus) {
                entities.length = before;
                try { render(); } catch (_) {}
                showErr(bad.length ? bad.length + ' point(s) have impossible numbers' : nTok + ' numbers found but only ' + added.length + ' point recognised: the lines look broken or the columns are not clear'
                    // v291 (Main 05:30): zero points must name the reason, not just say the lines look broken
                    // v292 (Main 05:47): same words as the Open File path - Arabic half only in Arabic mode
                    + (added.length ? '' : (() => { const w = (window.SC_unreadableWhy ? window.SC_unreadableWhy(raw) : { en: 'the columns are not understood', ar: 'الأعمدة غير مفهومة' });
                        let ar = false; try { ar = (window.SC_lang ? SC_lang() : document.documentElement.getAttribute('data-sc-lang')) === 'ar'; } catch (_) { }
                        return ' | ' + w.en + (ar ? ' / ' + w.ar : ''); })()));
                return out;
            }
            return out;
        }
        try { closeModal(); } catch (_) {}
        window.SC_importPending = true;
        try { cmdPrompt.innerText = 'IMPORT PREVIEW: tap Import to add ' + res.pts.length + (res.pts.length === 1 ? ' point' : ' points') + ' / \u0645\u0639\u0627\u064A\u0646\u0629'; } catch (_) { }
        dlg(res, () => {
            saveHistory();
            // v274 (Main 16:38): same refusal as the line importers - a table row whose ID is already on the board is refused
            // and named, not pushed as a second point under one ID.
            const _haveId = new Set();
            entities.forEach(e2 => { if (e2 && e2.type === 'point' && e2.id != null && String(e2.id).trim() !== '') _haveId.add(String(e2.id).trim()); });
            const _dupT = [];
            const _okPts = res.pts.filter(p => { const s = String(phBack(p.id) == null ? '' : phBack(p.id)).trim(); if (!s) return true; if (_haveId.has(s)) { if (_dupT.indexOf(s) < 0) _dupT.push(s); return false; } _haveId.add(s); return true; });
            const _refT = res.pts.length - _okPts.length;
            _okPts.forEach(p => entities.push({ type: 'point', id: phBack(p.id), e: p.e, n: p.n, z: p.z, code: phBack(p.code), layer: 'POINTS', fmt: 'TABLE' }));
            window.SC_importPending = false;
            try { if (entities.length < 3000) localStorage.setItem('SurveyCAD_Backup', JSON.stringify({ entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers) })); } catch (_) {}
            try { zoomExtents(); render(); } catch (_) {}
            // v263+1 (Main): nothing is dropped without a count and a reason
            const dropMsg = res.dropped ? (res.wrapped ? ' | last broken record ignored: ' + res.dropped + ' value(s) not imported' : ' | last incomplete line not imported: ' + res.dropped + (res.dropped === 1 ? ' line' : ' lines') + ' (fewer columns than the header)') : '';
            const _zwT = (window.scZoneOutWarn ? scZoneOutWarn(_okPts) : ''); // v300: a table from another UTM zone is named
            cmdPrompt.innerText = 'IMPORTED ' + _okPts.length + (_okPts.length === 1 ? ' POINT' : ' POINTS') + ' (table)' + (_refT ? ' | REFUSED ' + _refT + ' ROW(S): DUPLICATE ID ' + _dupT.slice(0, 6).join(', ') + (_dupT.length > 6 ? ' ...' : '') : '') + dropMsg + (_zwT ? ' | ' + _zwT : '');
        });
    };
})();
