// SurveyCAD Pro - OPEN ANYTHING (v81). Files that arrive from outside the app (Android "Open with", share sheet,
// launch queue, shortcuts, Data tab) open as a NEW PROJECT named after the file, straight on the board, zoomed to
// extents, with an on-screen import report. Also: toast, rename project, robust thumbnails live in home.js.
(function () {
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} };
    // ---- toast (tap to dismiss) ----
    window.SC_toast = function (msg, ms, ar) {
        let t = document.getElementById('scToast'); if (t) t.remove();
        t = document.createElement('div'); t.id = 'scToast';
        t.style.cssText = 'pointer-events:none;position:fixed;left:0;right:0;margin:0 auto;width:min(92vw,420px);bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:10050;box-sizing:border-box;background:#161b22;color:#e6edf3;border:1px solid #3fb950;border-radius:12px;padding:10px 14px;font-size:13px;line-height:1.55;white-space:pre-line;box-shadow:0 4px 18px rgba(0,0,0,.6);';
        t.style.whiteSpace = 'pre-line'; t.textContent = (window.SC_bi ? window.SC_bi(msg) : msg);
        if (ar) { const ad = document.createElement('div'); ad.setAttribute('dir', 'rtl'); ad.style.cssText = 'text-align:right;color:#7ee787;border-top:1px solid #30363d;margin-top:6px;padding-top:6px;'; ad.textContent = ar; t.appendChild(ad); } t.onclick = () => t.remove(); document.body.appendChild(t);
        setTimeout(() => { if (t.parentNode) t.remove(); }, ms || 9000);
        const cv = document.getElementById('cadCanvas'); if (cv) cv.addEventListener('touchstart', () => { if (t.parentNode) t.remove(); }, { once: true, passive: true });
    };
    const baseName = n => String(n || 'Project').replace(/^.*[\\/]/, '').replace(/\.[^.]*$/, '') || 'Project';
    const uniq = (nm, s) => { let n = nm, i = 2; while (s.list[n]) n = nm + ' ' + (i++); return n; };
    const typeCounts = arr => { const c = {}; arr.forEach(e => c[e.type] = (c[e.type] || 0) + 1); return c; };
    const outliers = pts => {
        if (pts.length < 8) return 0;
        const med = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
        const E = pts.map(p => p.e), N = pts.map(p => p.n), me = med(E), mn = med(N);
        const dev = pts.map(p => Math.hypot(p.e - me, p.n - mn)), md = med(dev) || 1;
        return dev.filter(d => d > md * 12 + 50).length;
    };
    let lastReportAr = '';
    function report(file, before, nameUsed, txt) {
        const added = entities.slice(before), c = typeCounts(added), pts = added.filter(e => e.type === 'point');
        const parts = Object.keys(c).map(k => c[k] + ' ' + k).join(', ');
        let L = 'تم الفتح / Opened: ' + nameUsed + '\n' + added.length + (added.length === 1 ? ' item' : ' items') + ' (' + (parts || 'none') + ') from ' + file.name;
        if (pts.length) {
            const E = pts.map(p => p.e), N = pts.map(p => p.n), f = v => v.toFixed(3);
            let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p.e < e0) e0 = p.e; if (p.e > e1) e1 = p.e; if (p.n < n0) n0 = p.n; if (p.n > n1) n1 = p.n; }
            L += '\nE ' + f(e0) + ' .. ' + f(e1) + '\nN ' + f(n0) + ' .. ' + f(n1);
            const o = outliers(pts); if (o) L += '\n⚠ ' + o + ' point(s) far from the rest (check the file: wrong column or 0,0?)';
        }
        if (txt) {
            const lines = txt.split(/\r?\n/).filter(l => l.trim());
            const bi0 = badInfo(txt), badN = bi0.real.length, dupN = window.SC_lastImportSkipped || 0;
            const arN = (n, a, b2, c) => window.SC_arn ? window.SC_arn(n, a, b2, c) : n + ' ' + a;
            L += '\nLines in file: ' + lines.length + (badN ? ' | not readable: ' + badN : '') + (dupN ? ' | duplicates skipped: ' + dupN : '');
            lastReportAr = (badN || dupN) ? ('سطور الملف: ' + lines.length + (badN ? ' | غير مقروء: ' + arN(badN, 'صف', 'صفان', 'صفوف') : '') + (dupN ? ' | مكرر واتخطى: ' + (window.SC_arDup ? window.SC_arDup(dupN) : arN(dupN, 'نقطة', 'نقطتان', 'نقاط') + ' مكررة') : '')) : '';
            const h = bi0.hdr ? bi0.head : ''; if (h) L += '\nHeader (not imported): ' + h; if (badN) L += '\nNot readable (line: text): ' + bi0.names;
        }
        try {
            const TY = { point: 'نقطة', line: 'خط', polyline: 'خط متعدد', circle: 'دايرة', arc: 'قوس', text: 'نص', rectangle: 'مستطيل', leader: 'ملاحظة بسهم' };
            const par = Object.keys(c).map(k => c[k] + ' ' + (TY[k] || k)).join('، ');
            let A = 'تم الفتح: ' + nameUsed + '\n' + added.length + ' عنصر (' + (par || 'لا شيء') + ') من ' + file.name;
            if (pts.length) {
                let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity;
                pts.forEach(p2 => { if (p2.e < e0) e0 = p2.e; if (p2.e > e1) e1 = p2.e; if (p2.n < n0) n0 = p2.n; if (p2.n > n1) n1 = p2.n; });
                const f2 = v => v.toFixed(3);
                A += '\nE ' + f2(e0) + ' .. ' + f2(e1) + '\nN ' + f2(n0) + ' .. ' + f2(n1);
                const o2 = outliers(pts); if (o2) A += '\n⚠ ' + o2 + ' نقطة بعيدة عن الباقي (راجع الملف: عمود غلط أو 0,0؟)';
            }
            if (txt) {
                const lines2 = txt.split(/\r\n|\r|\n/).filter(l => l.trim());
                const bi2 = badInfo(txt), bad2 = bi2.real.length, dup2 = window.SC_lastImportSkipped || 0;
                A += '\nسطور الملف: ' + lines2.length + (bad2 ? ' | غير مقروء: ' + bad2 : '') + (dup2 ? ' | مكرر واتخطى: ' + dup2 : '');
                const h2 = bi2.hdr ? bi2.head : ''; if (h2) A += '\nالعنوان (لم يُستورد): ' + h2; if (bad2) A += '\nغير مقروء (سطر: نص): ' + bi2.names;
            }
            lastReportAr = A;
        } catch (_) { }
        return L;
    }
    // wait until an async import finished (preview dialog answered, parse done)
    function waitImport(before, ms) {
        return new Promise(res => {
            const t0 = Date.now(), iv = setInterval(() => {
                const pend = window.SC_importPending || document.getElementById('scTblDlg') || document.querySelector('#scTblErr');
                const err = document.getElementById('scTblErr');
                if (err) { clearInterval(iv); return res('refused'); }
                if (!pend && entities.length > before && Date.now() - t0 > 600) { clearInterval(iv); return setTimeout(() => res('ok'), 350); }
                if (!pend && entities.length <= before && Date.now() - t0 > 700 && /^(DXF IMPORTED|NO POINTS FOUND|NOTHING FOUND|IMPORTED)/.test(cmdPrompt.innerText || '')) { clearInterval(iv); return setTimeout(() => res('none'), 450); } // #370: the importer finished with 0 items: do not wait the full 25s
                if (Date.now() - t0 > (ms || 25000)) { clearInterval(iv); res(entities.length > before ? 'ok' : 'none'); }
            }, 250);
        });
    }

    // ---- import options dialog (name, new/add, column order, delimiter, units, preview) ----
    const ORD = { auto: null, 'ID,E,N,Z': ['id', 'e', 'n', 'z'], 'ID,N,E,Z': ['id', 'n', 'e', 'z'], 'E,N,Z': ['e', 'n', 'z'], 'N,E,Z': ['n', 'e', 'z'], 'E,N': ['e', 'n'], 'N,E': ['n', 'e'], 'ID,E,N': ['id', 'e', 'n'], 'ID,N,E': ['id', 'n', 'e'] };
    const UNIT = { m: 1, ftus: 1200 / 3937, ft: 0.3048 };
    const digits = t => String(t).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, c => c.charCodeAt(0) - 0x6F0).replace(/\u066B/g, '.');
    function splitLine(l, delim) {
        l = digits(l).trim(); if (!l) return [];
        let a;
        // B-quote: a quoted field keeps its delimiter inside; quotes are removed and "" becomes "
        if (l.indexOf('"') >= 0 && (delim === 'comma' || delim === 'semi' || delim === 'tab' || delim === 'auto')) {
            const dc = delim === 'comma' ? ',' : delim === 'semi' ? ';' : delim === 'tab' ? '\t' : (l.indexOf('\t') >= 0 ? '\t' : l.indexOf(';') >= 0 ? ';' : ',');
            const out = []; let cur = '', q = false, was = false;
            for (let i = 0; i < l.length; i++) { const ch = l[i];
                if (q) { if (ch === '"') { if (l[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
                else if (ch === '"' && cur.trim() === '') { q = true; was = true; cur = ''; }
                else if (ch === dc) { out.push(cur); cur = ''; }
                else cur += ch; }
            out.push(cur);
            if (!q && was) return out.map(x => x.trim());
        }
        if (delim === 'comma') a = l.split(','); else if (delim === 'semi') a = l.split(';'); else if (delim === 'tab') a = l.split('\t'); else if (delim === 'space') a = l.split(/\s+/);
        else if (l.indexOf('\t') >= 0) a = l.split('\t');
        else if (l.indexOf(';') >= 0) a = l.split(';');
        else if ((l.match(/,/g) || []).length >= 2 || (/,/.test(l) && /^[^\s,]+\s*,\s*[-+]?\d/.test(l) && !/\d,\d+(\s|$)/.test(l.split(/\s+/)[0] + ' '))) a = l.split(',');
        else a = l.replace(/(\d),(\d)/g, '$1.$2').split(/\s+/);
        return a.map(x => x.trim());
    }
    // resolve the auto delimiter ONCE per file: the delimiter that turns the most data lines into >=2 numeric fields wins (per-line guessing let description commas hijack the split)
    function resolveDelim(txt) {
        const sp = [l => l.split('\t'), l => l.split(';'), l => l.split(','), l => l.split(/\s+/)];
        const sc = [0, 0, 0, 0]; let seen = 0;
        const rawL = txt.split(/\r?\n/);
        for (let i = 0; i < rawL.length && seen < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l)) || /^\s*(#|\/\/|'|!)/.test(l)) continue; seen++;
            for (let k = 0; k < 4; k++) { const a = sp[k](digits(l).trim()); if (a.filter(isNum).length >= 2) sc[k]++; } }
        let best = 3; for (let k = 0; k < 3; k++) if (sc[k] > sc[best]) best = k;
        return best === 0 ? 'tab' : best === 1 ? 'semi' : best === 2 ? 'comma' : 'space';
    }
    // "P0,219364,733,3104992,76,120" is a decimal-comma file shredded by a comma split: pairs of (big int, short int)
    function decimalCommaAmbiguous(txt) {
        // comma-split data lines with NO point decimals anywhere, an optional text ID, then an even count (>=4) of unsigned-fraction-looking integer fields = decimal commas shredded by a comma split
        let seen = 0, amb = 0, dot = 0; const rawL = txt.split(/\r?\n/);
        for (let i = 0; i < rawL.length && seen < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l)) || /^\s*(#|\/\/|'|!)/.test(l)) continue;
            const a = digits(l).trim().split(',').map(x => x.trim()); if (a.length < 4) continue; seen++;
            if (/\d\.\d/.test(l)) { dot++; continue; }
            const j = /^[-+]?\d+$/.test(a[0]) ? 0 : 1, vals = a.slice(j);
            if (vals.length >= 4 && vals.every(x => /^[-+]?\d+$/.test(x)) && /^\d{1,4}$/.test(vals[1]) && /^\d{1,4}$/.test(vals[3])) amb++;
        }
        return seen >= 5 && dot === 0 && amb / seen >= 0.95;
    }
    // last gate before any import commits: ambiguous decimal commas, implausible coordinates, or most lines unreadable -> stop, never OPENED
    function commitCheck(txt, ord, delim, unit) {
        const dl = delim === 'auto' ? resolveDelim(txt) : delim;
        if (dl === 'comma' && decimalCommaAmbiguous(txt)) return { ok: false, msg: 'IMPORT STOPPED: this file looks like decimal commas with a comma separator - nothing imported (fix the file: semicolons or point decimals) / توقف الاستيراد: يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة - لم يتم استيراد شيء' };
        const res = customParse(txt, ord, dl, unit);
        for (let i = 0; i < res.pts.length; i++) { const p = res.pts[i]; if (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) >= 1e8 || Math.abs(p.n) >= 1e8) return { ok: false, msg: 'IMPORT STOPPED: coordinates are outside any plausible range for this column order - nothing imported / توقف الاستيراد: الإحداثيات خارج النطاق المعقول - لم يتم استيراد شيء' }; }
        const total = res.pts.length + res.skipped.length;
        if (total >= 20 && res.skipped.length > total * 0.5) return { ok: false, msg: 'IMPORT STOPPED: only ' + res.pts.length + ' of ' + total + ' data lines are readable with this order/delimiter - nothing imported / توقف الاستيراد: تعذر قراءة معظم الأسطر - لم يتم استيراد شيء' };
        return { ok: true, res };
    }
    const isNum = v => /^[-+]?\d+([.,]\d+)?$|^[-+]?\d+[.,]\d+[eE][-+]?\d+$/.test(String(v).trim());
    // detect column order from the VALUES (Egypt UTM: E ~100k-900k, N ~2.4M-3.5M) and the shape of the columns
    function detectOrder(txt, delim) {
        if (delim === 'auto') delim = resolveDelim(txt);
        const rawL = txt.split(/\r?\n/), rows = [];
        for (let i = 0; i < rawL.length && rows.length < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l))) continue; const a = splitLine(l, delim); if (a.filter(isNum).length >= 2) rows.push(a); }
        if (rows.length < 1) return null;
        if (rows.length === 1 && !(rows[0].length >= 3 && !isNum(rows[0][0]))) return null; // v263: a one-point export has one data row; accepted only when column 1 is a text id
        const med = a => { const t = a.slice().sort((x, y) => x - y); return t[t.length >> 1]; };
        const val = v => parseFloat(String(v).replace(',', '.'));
        const colN = Math.min(6, Math.max.apply(null, rows.map(r => r.length)));
        const numFrac = j => rows.filter(r => isNum(r[j])).length / rows.length;
        // id column: first column is text in most rows, or integers 1..n-like while the next two columns are numeric
        let hasId = false, c0 = 0;
        if (numFrac(0) < 0.5) { hasId = true; c0 = 1; }
        else { const ints = rows.every(r => /^\d{1,6}$/.test((r[0] || '').trim())); const nv = x => Math.abs(parseFloat(String(x).replace(',', '.'))); if (colN === 3 && rows.every(r => nv(r[0]) >= 1e5 && nv(r[2]) < 1e4 && isNum(r[1]) && isNum(r[2]))) { window.__scNoIdBranch = true; } else window.__scNoIdBranch = false; if (!window.__scNoIdBranch && ints && numFrac(1) > .8 && numFrac(2) > .8 && (rows.length >= 3 || rows.every(r => Math.abs(parseFloat(String(r[1]).replace(',', '.'))) >= 1e5 && Math.abs(parseFloat(String(r[2]).replace(',', '.'))) >= 1e5))) { hasId = true; c0 = 1; } }
        const cols = []; for (let j = c0; j < colN && cols.length < 3; j++) if (numFrac(j) > 0.6) cols.push(j); else break;
        if (cols.length < 2) return null;
        const m1 = med(rows.filter(r => isNum(r[cols[0]])).map(r => Math.abs(val(r[cols[0]])))), m2 = med(rows.filter(r => isNum(r[cols[1]])).map(r => Math.abs(val(r[cols[1]]))));
        let first = 'e', second = 'n', why = 'default E,N'; if (typeof window !== 'undefined' && window.__scNoIdBranch && !hasId) why = 'E,N,Z without ID (first column is coordinate-sized, third is a small elevation)';
        if (m1 > 1e6 && m2 < 1e6) { first = 'n'; second = 'e'; why = 'N ~ ' + Math.round(m1 / 1000) + 'k is larger than E ~ ' + Math.round(m2 / 1000) + 'k'; }
        else if (m2 > 1e6 && m1 < 1e6) { why = 'E ~ ' + Math.round(m1 / 1000) + 'k, N ~ ' + Math.round(m2 / 1000) + 'k (Egypt UTM ranges)'; }
        if (m1 >= 1e8 || m2 >= 1e8) return null; // absurd magnitudes mean misread IDs or a bad split
        const order = (hasId ? ['id'] : []).concat([first, second]); if (cols.length > 2) order.push('z');
        return { order: order, why: why, key: order.map(x => x.toUpperCase()).join(',') };
    }
    // review-2: a recognised header line is not a bad line; name the real skipped lines (1-based line numbers in the file).
    function badInfo(txt) {
        const sk = window.__scSkipLines || [], raw = String(txt || '').split(/\r?\n/), l1 = raw[0] || '';
        const hdr = sk.indexOf(1) >= 0 && /[A-Za-z\u0600-\u06FF]/.test(l1) && l1.split(/[\s,;\t]+/).filter(t => /^[-+]?\d/.test(t)).length < 2;
        const real = sk.filter(n => !(n === 1 && hdr));
        const names = real.slice(0, 5).map(n => n + ': ' + (raw[n - 1] || '').replace(/\s+/g, ' ').trim().slice(0, 30)).join(' ; ') + (real.length > 5 ? ' ...' : '');
        return { real: real, hdr: hdr, names: names, head: l1.trim().slice(0, 40) };
    }
    function customParse(txt, order, delim, unit) {
        if (delim === 'auto') delim = resolveDelim(txt);
        const out = [], skipped = []; const k = UNIT[unit] || 1; let n = 0;
        txt.split(/\r?\n/).forEach((l, i) => {
            if (!l.trim()) return; if (/^\s*(#|\/\/|'|!)/.test(l)) return; const a = splitLine(l, delim); const rec = {}; if (order[0] === 'id' && a.length > order.length + 2 && !isNum(a[1])) { /* id with spaces handled by delimiter choice */ } let ok = true;
            order.forEach((f, j) => { const v = a[j]; if (v === undefined) { if (f !== 'z' && f !== 'id') ok = false; return; } if (f === 'id') rec.id = v; else { const x = parseFloat(String(v).replace(/^([-+]?\d+),(\d+)$/, '$1.$2')); if (!isFinite(x) || !/^[-+]?[\d.,eE+-]+$/.test(v)) { if (f !== 'z') ok = false; } else rec[f] = x * k; } });
            if (!ok || rec.e === undefined || rec.n === undefined) { skipped.push(i + 1); return; }
            n++; out.push({ type: 'point', id: rec.id || '', fromFile: !rec.id && a.length <= order.length, e: rec.e, n: rec.n, z: rec.z || 0, code: a.length > order.length ? a.slice(order.length).join(' ') : '', layer: 'POINTS' });
        });
        return { pts: out, skipped };
    }
    // v291 (Main 05:30): a file nobody can read now says WHY - an unsupported separator is not a column-order problem.
    // v292 (Main 05:47): the Open File path and the Data > Import path must say the same words: English in English mode,
    // English + Arabic in Arabic mode (English mode never shows Arabic letters).
    function scIsAr() { try { return (window.SC_lang ? SC_lang() : document.documentElement.getAttribute('data-sc-lang')) === 'ar'; } catch (_) { return false; } }
    function unreadableWhy(txt) {
        const pipe = /\|/.test(String(txt || ''));
        return {
            en: pipe ? 'the separator "|" is not supported - use comma, semicolon, tab or space'
                     : 'the columns are not understood - each line needs two numbers (E, N); pick the column order yourself',
            ar: pipe ? 'الفاصل "|" غير مدعوم - استخدم فاصلة أو فاصلة منقوطة أو تاب أو مسافة'
                     : 'الأعمدة غير مفهومة - كل سطر يحتاج رقمين (E, N)، اختر ترتيب الأعمدة بنفسك'
        };
    }
    window.SC_unreadableWhy = unreadableWhy;
    window.SC_noDetectMsg = function (txt) {
        const w = unreadableWhy(txt);
        /* v3287 (dev 04:30, Main 04:29 item 1): one language per mode. The old line glued an English sentence, an Arabic
           sentence and a second Arabic sentence with ' / ' between them, so Arabic mode read half English. */
        return scIsAr() ? ('تعذّر اكتشاف الأعمدة - لم يتم استيراد شيء: ' + w.ar)
                        : ('Could not detect the columns - nothing imported: ' + w.en);
    };
    function noDetectMsg(txt) { return window.SC_noDetectMsg(txt); }
    function optionsDialog(file, txt, isText, hasBoard) {
        return new Promise(res => {
            { const old = document.getElementById('scImpOpts'); if (old) { const c = old.querySelector('#scIoNo'); if (c) c.click(); else old.remove(); } } // B18: a new Open replaces a dialog left open by an earlier file (that one is cancelled)
            const d = document.createElement('div'); d.id = 'scImpOpts';
            d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;';
            const lab = 'display:block;font-size:12px;color:#8b949e;margin-top:8px;', inp = 'width:100%;box-sizing:border-box;min-height:40px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:6px 8px;font-size:14px;';
            const B = (id, t, bg) => '<button id="' + id + '" style="flex:1;min-height:46px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:14px;font-weight:bold;">' + t + '</button>';
            const rows = isText ? txt.split(/\r?\n/).filter(l => l.trim()).slice(0, 5) : [];
            const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
            d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:14px;width:min(92vw,360px);max-height:92vh;overflow:auto;color:#e6edf3;">' +
                '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">استيراد / Import</div><div style="font-size:11px;color:#8b949e;direction:ltr;word-break:break-all;">' + esc(file.name) + ' | ' + Math.round(file.size / 1024 * 10) / 10 + ' KB</div>' +
                '<div style="font-size:11px;color:#8b949e;">Command: Data > Open / Import (OPEN)</div>' +
                (isText ? '<div style="font-size:11px;color:#8b949e;margin-top:8px;">البيانات / DATA (first rows):</div><pre id="scIoPrev" style="margin:2px 0;padding:6px;background:#0d1117;border-radius:8px;font-size:11px;direction:ltr;overflow:auto;max-height:110px;">' + esc(rows.join('\n')) + '</pre><div id="scIoParsed" style="font-size:11px;color:#3fb950;"></div>' : '') +
                '<label style="' + lab + '">اسم المشروع / Project name</label><input id="scIoName" dir="auto" style="' + inp + '" value="' + esc(baseName(file.name)).replace(/"/g, '&quot;') + '">' +
                (isText ? '<label style="' + lab + '">ترتيب الأعمدة / Column order</label><select id="scIoOrd" style="' + inp + '">' + Object.keys(ORD).map(k => '<option value="' + k + '">' + (k === 'auto' ? 'Auto-detect / تلقائي' : k) + '</option>').join('') + '</select>' +
                    '<label style="' + lab + '">الفاصل / Delimiter</label><select id="scIoDel" style="' + inp + '"><option value="auto">Auto / تلقائي</option><option value="comma">Comma ,</option><option value="space">Space / Tab</option><option value="semi">Semicolon ;</option></select>' +
                    '<label style="' + lab + '">الوحدات / Units</label><select id="scIoUnit" style="' + inp + '"><option value="m">Meters / متر</option><option value="ftus">US survey feet</option><option value="ft">International feet</option></select>' +
                    '' : '') +
                '<div style="display:flex;gap:6px;margin-top:10px;">' + B('scIoNew', 'مشروع جديد / New project', '#238636') + (hasBoard && !/\.scad$/i.test(file.name) ? B('scIoAdd', 'إضافة / Add to current', '#1f6feb') : '') + '</div>' + '<div style="margin-top:6px;">' + B('scIoNo', 'إلغاء / Cancel', '#21262d').replace('flex:1', 'width:100%') + '</div></div>';
            document.body.appendChild(d);
            const g = id => document.getElementById(id);
            const upd = () => { if (!isText) return; const o = g('scIoOrd').value; const el = g('scIoParsed'); let ord = ORD[o], note = ''; if (o === 'auto') { const dt = detectOrder(txt, g('scIoDel').value); if (!dt) { el.style.color = '#d29922'; /* v3288 (dev 05:12, Main 05:10): this dialog is bilingual in every other label, so the rejection carries the English line and the
                       Arabic line under it - both always, whatever the UI language. The Arabic line is the one Main dictated. */
                    if (decimalCommaAmbiguous(txt)) { el.textContent = 'This file looks like decimal commas with a comma separator - fix the file (semicolons or point decimals) / يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة'; return; }
                    { const _w = unreadableWhy(txt); el.style.whiteSpace = 'pre-line'; el.textContent = 'Could not detect the columns - nothing imported: ' + _w.en + '\n' + 'لم يتم التعرف على الأعمدة، لم يُستورد شيء: كل سطر يحتاج رقمين (E, N). اختر ترتيب الأعمدة بنفسك.'; return; } } ord = dt.order; note = 'Detected: ' + dt.key + ' (' + dt.why + ')\n'; } const r = customParse(txt, ord, g('scIoDel').value, g('scIoUnit').value); el.style.color = r.pts.length ? '#3fb950' : '#f85149'; el.style.whiteSpace = 'pre-line'; el.textContent = note + r.pts.length + (r.pts.length === 1 ? ' point' : ' points') + ' | skipped ' + r.skipped.length + '\n' + r.pts.slice(0, 3).map(p => p.id + '  E ' + p.e.toFixed(3) + '  N ' + p.n.toFixed(3) + '  Z ' + p.z.toFixed(3)).join('\n'); };
            const done = mode => {
                if (isText) {
                    const od = g('scIoOrd').value, dl0 = g('scIoDel').value;
                    const ord = od === 'auto' ? (detectOrder(txt, dl0) || {}).order : ORD[od];
                    const el = g('scIoParsed');
                    if (!ord) { if (el) { el.style.color = '#f85149'; el.textContent = decimalCommaAmbiguous(txt) ? 'This file looks like decimal commas with a comma separator - fix the file (semicolons or point decimals) / يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة' : noDetectMsg(txt); } return; }
                    const chk = commitCheck(txt, ord, dl0, g('scIoUnit').value);
                    if (!chk.ok) { if (el) { el.style.color = '#f85149'; el.textContent = chk.msg; } return; }
                }
                const v = { mode, name: g('scIoName').value.trim() || baseName(file.name), order: isText ? g('scIoOrd').value : 'auto', delim: isText ? g('scIoDel').value : 'auto', unit: isText ? g('scIoUnit').value : 'm' }; d.remove(); res(v);
            };
            g('scIoNew').onclick = () => done('new'); if (g('scIoAdd')) g('scIoAdd').onclick = () => done('add'); g('scIoNo').onclick = () => { d.remove(); res(null); };
            const updSafe = () => { try { upd(); } catch (e) { const el = g('scIoParsed'); if (el) { el.style.color = '#f85149'; el.textContent = 'Preview failed: ' + (e && e.message); } } };
            if (isText) { ['scIoOrd', 'scIoDel', 'scIoUnit'].forEach(i => g(i).onchange = updSafe); updSafe(); }
        });
    }
    async function readText(file) {
        const u = new Uint8Array(await file.arrayBuffer());
        if (u[0] === 0xFF && u[1] === 0xFE) return new TextDecoder('utf-16le').decode(u.subarray(2));
        if (u[0] === 0xFE && u[1] === 0xFF) return new TextDecoder('utf-16be').decode(u.subarray(2));
        if (u[0] === 0xEF && u[1] === 0xBB && u[2] === 0xBF) return new TextDecoder('utf-8').decode(u.subarray(3));
        try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (_) { return new TextDecoder('windows-1256').decode(u); }
    }
    window.SC_readText = readText;
    let busy = Promise.resolve();
    window.SC_openExternal = function (file) { try { const old = document.getElementById('scImpOpts'); if (old) { const c = old.querySelector('#scIoNo'); if (c) c.click(); else old.remove(); } } catch (_) {} /* B18: a new Open cancels an import dialog left open by an earlier file, so the queue does not wait on it forever */ busy = busy.then(() => openExternal(file)).catch(e => say('OPEN FAILED: ' + (e && e.message))); return busy; };
    async function openExternal(file) {
        if (!file) return;
        // #368: no state leaks between files - reset import counters at the start of every open
        window.SC_lastDxfSkipped = []; window.SC_lastImportSkipped = 0; window.SC_lastImportSkippedLines = 0; window.__scSkipLines = []; lastReportAr = ''; window.SC_lastDxfTruncated = 0;
        try { window.SC_importPending = 0; const se = document.getElementById('scTblErr'); if (se) se.remove(); const sd = document.getElementById('scTblDlg'); if (sd) sd.remove(); } catch (_) {} // stale refusal/pending from a previous rejected import must not poison this open
        try { closeModal(); } catch (_) {}
        say('READING: ' + file.name);
        if (window.SC_routeFile) { const handled = await window.SC_routeFile(file, 'pre'); if (handled) return; }
        let txt = ''; try { if (!/\.(scad|zip|kmz|dxf|dwg)$/i.test(file.name)) txt = await readText(file); } catch (_) {}
        // v263 (Main 20:24 item 15): comment lines ("# ..." and "// ...") in a point table are not data. Dropped here, counted, and said in the report.
        window.SC_commentLines = 0;
        if (txt && !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name)) { const ls = txt.split(/\r?\n/); const keep = ls.filter(l => !/^\s*(#|\/\/)/.test(l)); if (keep.length < ls.length && keep.some(l => l.trim())) { window.SC_commentLines = ls.length - keep.length; txt = keep.join('\n'); } }
        // B10: a quoted field that is a number with thousands separators ("500,000.25") is the number 500000.25; nothing else is touched
        if (txt && /"[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?"/.test(txt)) txt = txt.replace(/"([+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?)"/g, (m, v) => v.replace(/,/g, ''));
        if (txt && !/\.(scad|zip|kmz|dxf|dwg)$/i.test(file.name)) { let nul = 0; const n4 = Math.min(txt.length, 4096); for (let i = 0; i < n4; i++) if (txt.charCodeAt(i) === 0) nul++; if (nul > 8) { const m = 'This file is binary, not text. Export it as DXF, CSV or TXT and import that.'; say(m); if (window.SC_toast) SC_toast(window.SC_t('This file is binary, not text. Export it as DXF, CSV or TXT and import that.'), 9000); return; } } // #370: binary file stops with a bilingual message before any dialog
        const s = window.SC_dwg.store();
        const isText = !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name) && !!txt;
        // v300 (Main 07:31): a .gpx opened from the device left the command line on "READING: t.gpx" for as long as the
        // Import dialog waited for a tap, which reads as a hang. The line now says what it is waiting for.
        say('WAITING: ' + file.name + ' - tap Import in the dialog to continue, or Cancel');
        const o = await optionsDialog(file, txt, isText, entities.length > 0 || !!s.current);
        if (!o) { say('OPEN CANCELLED'); return; }
        try { if (entities.length && window.SC_markGood) SC_markGood('open ' + String(file.name).slice(0, 30)); } catch (_) {} // Restore last good state must also work after a text/CSV/SDR/GSI open or Add
        let nm = s.current, nm0 = o.name;
        if (o.mode === 'new') { nm = uniq(o.name, s); window.SC_dwg.newBoard(nm); }
        try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        const before = entities.length;
        const u0 = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0;
        const d0 = !!window.SC_dirty;
        const rollbackHist = () => { try { while (typeof undoStack !== 'undefined' && undoStack && undoStack.length > u0) undoStack.pop(); window.SC_dirty = d0; } catch (_) {} };
        say('OPENING: ' + file.name);
        const opT0 = Date.now(), opIv = setInterval(() => { try { const s = Math.floor((Date.now() - opT0) / 1000); if (s >= 2 && cmdPrompt.innerText.indexOf('OPENING:') === 0) cmdPrompt.innerText = 'OPENING: ' + file.name + ' (' + s + 's)'; } catch (_) {} }, 1000);
        let how = 'handleFileImport';
        let ord0 = isText ? (o.order === 'auto' ? (detectOrder(txt, o.delim) || {}).order : ORD[o.order]) : null;
        if (isText && !ord0) { const m = (scIsAr() ? 'الاستيراد متوقف: ' : 'IMPORT STOPPED: ') + noDetectMsg(txt); say(m); if (window.SC_toast) SC_toast(window.SC_t(m), 8000); return; }
        if (isText && ord0) { const chk2 = commitCheck(txt, ord0, o.delim, o.unit); if (!chk2.ok) { say(chk2.msg); if (window.SC_toast) SC_toast(chk2.msg, 8000); return; } const r0 = chk2.res; saveHistory(); try { if (window.SC_guardArm) SC_guardArm(); } catch (_) {} r0.pts.forEach(p => entities.push(p)); how = 'route'; window.__scSkipLines = r0.skipped; }
        if (how === 'handleFileImport' && /\.xml$/i.test(file.name) && /<LandXML/i.test(txt) && window.SC_parseLandXML) { const lx = window.SC_parseLandXML(txt); if (lx.length) { saveHistory(); lx.forEach(e => entities.push(e)); } how = 'route'; }
        if (how === 'handleFileImport' && window.SC_routeFile) { const h2 = await window.SC_routeFile(file, 'import'); if (h2) how = 'route'; }
        if (how !== 'route') handleFileImport({ files: { item: () => file, length: 1 } });
        let r;
        if (entities.length > before) r = await waitImport(before);
        else if (isText || !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name)) r = document.getElementById('scTblErr') ? 'refused' : 'none'; // text-like files parse synchronously: nothing more is coming, do not wait 25s
        else r = await waitImport(before);
        clearInterval(opIv);
        try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        if (entities.length > before) {
            const F = v => typeof v === 'number' && isFinite(v) && Math.abs(v) < 1e8;
            const Q = v => v !== null && typeof v === 'object' && F(v.e) && F(v.n);
            const bad = ent => { const t = ent.type; if (t === 'point' || t === 'text') return !(F(ent.e) && F(ent.n) && (ent.z === undefined || (typeof ent.z === 'number' && isFinite(ent.z)))); if (t === 'line') return !(Q(ent.p1) && Q(ent.p2)); if (t === 'circle' || t === 'arc') { if (!Q(ent.center)) return true; if (!(typeof ent.radius === 'number' && isFinite(ent.radius) && ent.radius > 0 && ent.radius < 1e8)) return true; return false; } if (ent.pts) { if (!Array.isArray(ent.pts)) return true; for (let k = 0; k < ent.pts.length; k++) if (!Q(ent.pts[k])) return true; } if (ent.p1 !== undefined && !Q(ent.p1)) return true; if (ent.p2 !== undefined && !Q(ent.p2)) return true; if (ent.center !== undefined && !Q(ent.center)) return true; if (ent.radius !== undefined && !(typeof ent.radius === 'number' && isFinite(ent.radius) && ent.radius > 0 && ent.radius < 1e8)) return true; return false; };
            let nb = 0; for (let k = before; k < entities.length; k++) if (bad(entities[k])) nb++;
            if (nb) { entities.splice(before); try { selectedIndices.clear(); render(); } catch (_) {} const m = 'IMPORT STOPPED: ' + nb + ' item(s) have absurd or invalid coordinates - nothing imported / توقف الاستيراد: إحداثيات غير صالحة - لم يتم استيراد شيء'; rollbackHist(); clearInterval(opIv); say(m); if (window.SC_toast) SC_toast(window.SC_tv('IMPORT STOPPED: {n} item(s) have absurd or invalid coordinates - nothing imported', { n: nb }), 8000); return; }
        }
        if (entities.length > before) {
            window.SC_dwg.saveCurrent(nm);
            try { zoomExtents(); const w0 = screenToWorld(width / 2, height / 2); cursorWorld.e = w0.e; cursorWorld.n = w0.n; updateLiveCoords(w0.e, w0.n, 0); render(); } catch (_) {}
            // v260 (Main, 09:25): wait for the duplicate guard to actually finish, not a fixed 450 ms. Under load the
            // guard was still removing duplicates when this line was written, so OPENED showed the pre-guard count.
            // v260 (Main, 10:09): if the duplicate check has not settled by the cap, do not print a number that can still
            // change. Say the check is running, wait for the guard's own window to close (bounded), then print once.
            let _gw = null;
            try {
                if (window.SC_guardWait) {
                    _gw = await window.SC_guardWait(6000);
                    if (_gw && _gw.settled === false) { say('OPENED ' + nm + ': duplicate check still running...'); _gw = await window.SC_guardWait(12000); }
                } else await new Promise(r => setTimeout(r, 450));
            } catch (_) { await new Promise(r => setTimeout(r, 450)); }
            if (_gw && _gw.settled === false) {
                say('OPENED ' + nm + ': duplicate check still running, count not final (' + (entities.length - before) + ' so far)');
                if (window.SC_toast) SC_toast(window.SC_tv('OPENED {name}: duplicate check still running, count not final ({n} so far)', { name: nm, n: entities.length - before }), 9000);
                return;
            }
            const dups = window.SC_lastImportSkipped || 0, bi1 = badInfo(txt), badLines = bi1.real.length;
            const dxfSk = (window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? window.SC_lastDxfSkipped.join(', ') : '';
            let L = report(file, before, nm + (o.mode === 'add' ? '  (added to current project)' : '') + (o.mode === 'new' && nm !== nm0 ? '  (name existed, added a number)' : ''), txt);
            if (window.SC_dwgReport) { L = window.SC_dwgReport + '\n' + L; window.SC_dwgReport = ''; }
            let tail = '';
            if (window.SC_commentLines) tail += ' | ' + window.SC_commentLines + ' comment line(s) skipped';
            if (badLines) tail += ' | ' + badLines + ' bad line(s) skipped';
            if (dups) tail += ' | ' + dups + ' duplicate point(s) skipped';
            if (badLines) tail += ' | skipped lines: ' + bi1.names;
            if (dxfSk) tail += ' | NOT IMPORTED: ' + dxfSk;
            if (window.SC_lastDxfTruncated) tail += ' | WARNING: file ends abruptly - imported what was readable';
            if (window.SC_lastImportSkippedLines) tail += ' | ' + window.SC_lastImportSkippedLines + ' duplicate line(s) skipped';
            // v300: only files that arrive as projected E/N can be in the wrong UTM zone. GPX/KML/KMZ/GeoJSON carry
            // lat/lon and are converted into the drawing zone here, so their eastings are correct by construction.
            if (!/\.(gpx|kml|kmz|geojson|json)$/i.test(file.name)) { const _zwO = (window.scZoneOutWarn ? window.scZoneOutWarn(entities.slice(before)) : ''); if (_zwO) tail += ' | ' + _zwO; }
            const _uo = ({ foot: 'feet', inch: 'inches', millimeter: 'millimetres', centimeter: 'centimetres', meter: 'metres' })[(window.SC_unitOf ? window.SC_unitOf() : '')];
            say('OPENED ' + nm + ((/\.[A-Za-z0-9]{1,6}$/.exec(file.name || '') || [''])[0]) + ': ' + (entities.length - before) + ((entities.length - before) === 1 ? ' item' : ' items') + (_uo ? ' (' + _uo + ')' : '') + tail);
            { const isAr2 = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && SC_lang() === 'ar');
              window.SC_toast(isAr2 && lastReportAr ? lastReportAr : L, 7000, isAr2 ? undefined : (lastReportAr || undefined)); }
        } else {
            rollbackHist();
            window.SC_dwg.saveCurrent(nm);
            say('NOTHING IMPORTED from ' + file.name + (r === 'refused' ? ' (refused)' : '') + ((window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? ' | NOT IMPORTED: ' + window.SC_lastDxfSkipped.join(', ') : ''));
            const skL = (window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? window.SC_lastDxfSkipped.join(', ') : '';
            const skAr = skL ? (window.SC_arParts ? window.SC_arParts(skL) : skL) : '';
            if (r !== 'refused') window.SC_toast('Nothing could be imported from ' + file.name + '.' + (skL ? ' NOT IMPORTED: ' + skL + '.' : '') + '\nCheck the format.', 12000,
                'لم يتم العثور على نقاط أو عناصر.' + (skAr ? ' غير مستورد: ' + skAr + '.' : '') + ' راجع الصيغة.');
        }
    }
    // project rename (Data > Rename Project)
    window.SC_renameProject = async function () {
        const s = window.SC_dwg.store(), old = s.current;
        if (!old) { window.SC_toast('Save the project first (Data > Save Project).', 5000); return; }
        const v = await SC_ask((window.SC_inLang && SC_inLang() === 'ar') ? 'اسم جديد:' : 'New project name:', old); if (v === null) return;
        const nn = String(v).trim(); if (!nn || nn === old) return;
        const s2 = window.SC_dwg.store(); if (s2.list[nn]) { window.SC_toast(window.SC_tv('Name exists: {name}', { name: nn }), 5000); return; }
        window.SC_dwg.saveCurrent(old); const r = await window.SC_dwg.rename(old, nn);
        if (!r.ok) { window.SC_toast(r.err, 6000); return; }
        try { render(); } catch (_) {}
        say('RENAMED: ' + old + ' -> ' + nn);
    };
    // launch queue (installed PWA file handlers)
    if (window.launchQueue && window.launchQueue.setConsumer) window.launchQueue.setConsumer(async p => { for (const h of (p.files || [])) { try { window.SC_openExternal(await h.getFile()); } catch (_) {} } });
})();
