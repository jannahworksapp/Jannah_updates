// StakeCAD Survey - OCR IMPORT (v176). Reads a screenshot/photo of a point table ON THE PHONE (Tesseract.js, Apache-2.0,
// bundled in vendor/tess). Nothing is uploaded. The recognised text is shown for review; points are added only after "Add points".
(function () {
    'use strict';
    const esc = s => (typeof scEsc === 'function' ? scEsc(s) : String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'));
    const AI = '٠١٢٣٤٥٦٧٨٩', PI = '۰۱۲۳۴۵۶۷۸۹';
    function normDigits(t) {
        return String(t).replace(/[٠-٩۰-۹]/g, c => { let i = AI.indexOf(c); if (i < 0) i = PI.indexOf(c); return String(i); })
            .replace(/٫/g, '.').replace(/،/g, ',').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
            .replace(/[|]/g, ' ').replace(/[ \t]+/g, ' ')
            /* v3560: the engine often breaks a number at its decimal point ("2005. 250", "1030 .250"). Joined back here,
               before anything reads the columns: a space was the only thing separating the two halves of one number, and
               leaving it split turned 2005.250 into 250.000 - a wrong coordinate accepted as if it were read correctly. */
            .replace(/(\d)\s+\.\s*/g, '$1.').replace(/\.\s+(\d)/g, '.$1')
            .split(/\r?\n/).map(l => l.trim()).filter(Boolean).join('\n');
    }
    function loadImage(file) {
        return new Promise((res, rej) => {
            const u = URL.createObjectURL(file), im = new Image();
            im.onload = () => { URL.revokeObjectURL(u); res(im); };
            im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('not an image')); };
            im.src = u;
        });
    }
    function prep(im) {
        let w = im.naturalWidth, h = im.naturalHeight; const k = Math.min(3000 / w, Math.max(1, 1800 / w), 3000 / h);
        w = Math.round(w * k); h = Math.round(h * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
        x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h), p = d.data; let sum = 0, lo = 255, hi = 0; const g = new Uint8Array(w * h);
        for (let i = 0, j = 0; i < p.length; i += 4, j++) { const v = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0; g[j] = v; sum += v; if (v < lo) lo = v; if (v > hi) hi = v; }
        const inv = sum / g.length < 110, span = Math.max(1, hi - lo);
        for (let i = 0, j = 0; i < p.length; i += 4, j++) { let v = (g[j] - lo) * 255 / span; if (inv) v = 255 - v; p[i] = p[i + 1] = p[i + 2] = v; }
        x.putImageData(d, 0, 0); return c;
    }
    let worker = null;
    async function getWorker(setMsg) {
        if (worker) return worker;
        if (!window.Tesseract) {
            await new Promise((res, rej) => { const s = document.createElement('script'); s.src = new URL('vendor/tess/tesseract.min.js', document.baseURI).href; s.onload = res; s.onerror = () => rej(new Error('engine missing')); document.head.appendChild(s); });
        }
        const base = new URL('vendor/tess/', document.baseURI).href;
        worker = await Tesseract.createWorker('eng', 1, {
            workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, cacheMethod: 'none',
            logger: m => { if (m && m.status === 'recognizing text') setMsg(Math.round((m.progress || 0) * 100) + ' %'); }
        });
        try { await worker.setParameters({ preserve_interword_spaces: '1', tessedit_pageseg_mode: '6' }); } catch (_) {}
        return worker;
    }
    function plain(raw) {
        const pts = [], num = /^[+-]?\d+(?:\.\d+)?$/;
        raw.split('\n').forEach((l, i) => {
            let t = l.split(/[\s,;:]+/).filter(Boolean); const nums = t.filter(x => num.test(x)); if (nums.length < 2) return;
            // A stray symbol read out of the image (#, |, *, -) must not shift E/N/Z into the wrong columns.
            if (num.test(t[0]) && nums.length !== t.length) t = nums;
            let id, v;
            if (!num.test(t[0])) { id = t[0]; v = t.slice(1).filter(x => num.test(x)).map(Number); }
            else if (nums.length >= 4 && nums.length === t.length) { id = t[0]; v = nums.slice(1).map(Number); }
            else { id = String(pts.length + 1); v = nums.map(Number); }
            if (v.length < 2 || !isFinite(v[0]) || !isFinite(v[1]) || Math.abs(v[0]) > 5e7 || Math.abs(v[1]) > 5e7) return;
            pts.push({ id: id, e: v[0], n: v[1], z: v.length > 2 ? v[2] : 0, code: v.length > 3 ? '' : '' });
        });
        return pts.length ? { pts: pts } : null;
    }
    function parseText(raw) {
        let q = plain(raw); if (q) return q; let r = null; try { r = typeof SC_tableParse === 'function' ? SC_tableParse(raw) : null; } catch (_) { r = null; } return r && r.pts && r.pts.length ? r : null; }
    function review(text, img) {
        document.querySelectorAll('#scOcrDlg').forEach(x => x.remove());
        const d = document.createElement('div'); d.id = 'scOcrDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:12px;width:min(94vw,420px);max-height:92vh;overflow:auto;box-sizing:border-box;color:#e6edf3;font-size:13px;line-height:1.5;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">Import from image (OCR)</div>' +
            '<div style="color:#d29922;font-size:12px;margin:4px 0;">Check every number against the image before adding. Photos can misread digits.</div>' +
            '<div style="color:#8b949e;font-size:12px;">Recognized text (edit mistakes here)</div>' +
            '<textarea id="scOcrTx" wrap="off" spellcheck="false" style="width:100%;box-sizing:border-box;min-height:110px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;font:12px monospace;white-space:pre;overflow:auto;direction:ltr;"></textarea>' +
            '<div id="scOcrSt" style="margin:6px 0;font-size:12px;"></div><div id="scOcrTb" style="max-height:30vh;overflow:auto;direction:ltr;"></div>' +
            '<button id="scOcrOk" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#238636;color:#fff;font-weight:bold;font-size:14px;">Add points</button>' +
            '<button id="scOcrNo" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#fff;font-weight:bold;font-size:14px;">Cancel</button></div>';
        document.body.appendChild(d);
        const ta = d.querySelector('#scOcrTx'), st = d.querySelector('#scOcrSt'), tb = d.querySelector('#scOcrTb'), ok = d.querySelector('#scOcrOk');
        ta.value = text; let cur = null, lastV = null, armed = false;
        // v281 (Main): a photo can produce numbers that look like a success. Before anything may be added the
        // points are checked: a point far from the rest, an odd gap, or a point number that is not a point number.
        const idOk = s => /^(?=.*\d)[A-Za-z\u0600-\u06FF0-9][A-Za-z\u0600-\u06FF0-9 ._\/-]{0,11}$/.test(String(s == null ? '' : s).trim());
        const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
        // v283+1 (review): a healthy table was flagged because "P1" was read as "Pl". Letter/digit lookalikes in the
        // point number are repaired when the table's ids agree on a shape (P+digits, or plain digits).
        const fixIds = pts => {
            if (pts.length < 2) return pts;
            const L2D = { l: '1', I: '1', i: '1', O: '0', o: '0', S: '5', s: '5', B: '8', Z: '2', G: '6', D: '0', Q: '0', T: '7', '|': '1', A: '4' };
            const norm = v => String(v == null ? '' : v).trim().split('').map(c => L2D[c] || c).join('');
            // v284+1 (review): the ids are repaired as a SEQUENCE, not one by one: the table's dominant prefix is taken
            // (P in P1..Pn) and every id becomes prefix+number; an id too broken to read (PS, Pi, pA) takes its own
            // place in the run. Nothing is renamed when the table does not look like one prefix plus numbers.
            const parsed = pts.map(p => { const m = /^([A-Za-z])[A-Za-z0-9|]{0,5}$/.exec(String(p.id).trim());
                if (!m) return null; const rest = norm(String(p.id).trim().slice(1));
                return { pre: m[1].toUpperCase(), num: /^[0-9]{1,6}$/.test(rest) ? parseInt(rest, 10) : null }; });
            const okPre = parsed.filter(q => q && q.num != null);
            if (okPre.length >= Math.max(2, Math.ceil(pts.length * 0.4))) {
                const cnt = {}; okPre.forEach(q => { cnt[q.pre] = (cnt[q.pre] || 0) + 1; });
                const pre = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
                const used = new Set(okPre.map(q => q.num));
                pts.forEach((p, i) => { const q = parsed[i];
                    let num = q && q.num != null ? q.num : null;
                    if (num == null) { let k = i + 1; while (used.has(k) && k < 1e6) k++; if (k < 1e6) { num = k; used.add(k); } }
                    if (num != null) p.id = pre + num; });
                return pts;
            }
            const nu = pts.filter(p => /^[0-9]+$/.test(p.id)).length;
            if (nu >= Math.max(2, Math.ceil(pts.length * 0.6))) {
                pts.forEach(p => { if (/^[0-9]+$/.test(p.id) || p.id.length > 3) return;
                    const f = norm(p.id); if (/^[0-9]+$/.test(f)) p.id = f; });
            }
            return pts;
        };
        // one column's residual against a straight line fitted through every OTHER point: a single misread digit
        // breaks the line while the real points stay on it. Only used when the table is near-linear (median
        // residual <= 0.5 m), so a genuinely scattered point table can never be flagged for its shape.
        const lineOut = (arr) => {
            const n = arr.length; if (n < 4) return null;
            const fit = idx => {
                const sl = [];
                for (let a = 0; a < idx.length; a++) for (let b = a + 1; b < idx.length; b++) sl.push((arr[idx[b]] - arr[idx[a]]) / (idx[b] - idx[a]));
                if (!sl.length) return null;
                sl.sort((x, y) => x - y);
                const beta = sl[sl.length >> 1];
                const ic = idx.map(i => arr[i] - beta * (i + 1)).sort((x, y) => x - y);
                return { a: ic[ic.length >> 1], b: beta };
            };
            const medAbs = a => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[s.length >> 1]; };
            const steps = []; for (let i = 1; i < n; i++) steps.push(Math.abs(arr[i] - arr[i - 1]));
            const tol = Math.max(0.5, 0.25 * median(steps));   // this column's own scale, not the plan distance
            const all = arr.map((_, i) => i), f = fit(all); if (!f) return null;
            const r = all.map(i => arr[i] - (f.a + f.b * (i + 1)));
            let w = 0; r.forEach((v, k) => { if (Math.abs(v) > Math.abs(r[w])) w = k; });
            const rest = all.filter(i => i !== w); if (rest.length < 4) return null;
            const f2 = fit(rest), r2 = rest.map(i => arr[i] - (f2.a + f2.b * (i + 1))), med2 = medAbs(r2);
            // the rest of the table must be a straight run (<= 0.5 m off it) before shape can judge anything;
            // a genuinely scattered table is never flagged for its shape.
            if (!(med2 <= Math.min(2.0, tol))) return null;   // only a straight run is judged by shape (<= 2 m)
            const t = Math.max(1.0, 6 * med2), out = new Set();
            if (Math.abs(r[w]) > t) out.add(w);
            r2.forEach((v, k) => { if (Math.abs(v) > t) out.add(rest[k]); });
            return out.size ? out : null;
        };
        const validate = pts => {
            const bad = new Set(), why = new Map(), N = pts.length;
            if (N >= 3) {
                const medE = median(pts.map(p => +p.e)), medN = median(pts.map(p => +p.n));
                pts.forEach((p, i) => { const dd = Math.hypot(+p.e - medE, +p.n - medN); if (dd > 10000) { bad.add(i); why.set(i, 'about ' + Math.round(dd / 1000) + ' km away from the rest'); } });
                const sp = []; for (let i = 1; i < N; i++) sp.push(Math.hypot(+pts[i].e - +pts[i - 1].e, +pts[i].n - +pts[i - 1].n));
                const md = median(sp);
                if (md > 0) for (let i = 1; i < N; i++) { const dd = sp[i - 1]; if (dd > 8 * md && dd > 100) { bad.add(i); if (!why.has(i)) why.set(i, 'odd gap of ' + Math.round(dd) + ' m from the point before it'); } }
                // v284+1 (review): the "off the straight run" test is REMOVED. A healthy scattered table (N 456.789 /
                // 480.125 / 455.500 / 430.750 / 410.333) was flagged for its shape, and a false alarm on good numbers
                // is worse than a missed digit. What is left is distance from the rest, an odd gap, and the id run.
            }
            // point numbers must be a clean run: duplicates and numbers out of order are flagged
            const num = pts.map(p => { const m = /^([A-Za-z]*)([0-9]+)$/.exec(String(p.id).trim()); return m ? { pre: m[1], v: parseInt(m[2], 10) } : null; });
            if (num.every(Boolean) && N >= 2) {
                const seen = new Map();
                num.forEach((q, i) => { if (seen.has(q.v)) { bad.add(i); if (!why.has(i)) why.set(i, 'point number ' + q.v + ' is repeated'); } else seen.set(q.v, i); });
                let inc = 0, dec = 0; for (let i = 1; i < N; i++) { if (num[i].v > num[i - 1].v) inc++; else if (num[i].v < num[i - 1].v) dec++; }
                if (inc >= N - 1 || dec >= N - 1) for (let i = 1; i < N; i++) { const up = inc >= N - 1; if (up ? num[i].v < num[i - 1].v : num[i].v > num[i - 1].v) { bad.add(i); if (!why.has(i)) why.set(i, 'point number ' + num[i].v + ' is out of order'); } }
            }
            pts.forEach((p, i) => { if (!idOk(p.id)) { bad.add(i); if (!why.has(i)) why.set(i, 'point number "' + String(p.id) + '" is not a point number'); } });
            return { bad: bad, why: why };
        };
        const upd = () => {
            const raw = normDigits(ta.value); cur = parseText(raw); if (cur && cur.pts) fixIds(cur.pts); lastV = cur ? validate(cur.pts) : null;
            const nb = lastV ? lastV.bad.size : 0;
            if (!ta.value.trim()) { st.style.color = '#f85149'; st.textContent = 'Nothing readable found. Try a sharper, straighter image.'; }
            else if (!cur) { st.style.color = '#f85149'; st.textContent = 'No point table recognised yet. Fix the text above.'; }
            else if (nb) { st.style.color = '#f85149'; st.innerHTML = '\u26a0 <b dir="ltr">' + nb + '</b> of <b dir="ltr">' + cur.pts.length + '</b> points look wrong (marked below). Check them against the image.'; }
            else { st.style.color = '#3fb950'; st.innerHTML = '<span>Points found</span> <b dir="ltr">' + cur.pts.length + '</b>'; }
            tb.innerHTML = cur ? '<table style="border-collapse:collapse;font:11px monospace;width:100%;"><tr style="color:#8b949e"><td>ID</td><td>E</td><td>N</td><td>Z</td></tr>' +
                cur.pts.slice(0, 200).map((p, i) => '<tr' + (lastV.bad.has(i) ? ' style="background:#3d1418;color:#ffb3b3"' : '') + '><td>' + (lastV.bad.has(i) ? '\u26a0 ' : '') + esc(p.id) + '</td><td>' + (+p.e).toFixed(3) + '</td><td>' + (+p.n).toFixed(3) + '</td><td>' + (+p.z).toFixed(3) + '</td></tr>').join('') + '</table>' +
                (nb ? '<div style="margin-top:6px;color:#ffb3b3;font-size:11px;direction:ltr;">' + cur.pts.slice(0, 200).map((p, i) => lastV.bad.has(i) ? i + 1 + '. ' + esc(String(p.id)) + ': ' + esc(lastV.why.get(i) || '') : '').filter(Boolean).slice(0, 6).join('<br>') + '</div>' : '') : '';
            ok.disabled = !cur; ok.style.opacity = cur ? '1' : '.4';
            ok.style.background = nb ? '#da3633' : '#238636';
            ok.textContent = nb ? (armed ? 'Tap again to add anyway (' + nb + ' wrong)' : 'Add points \u2014 ' + nb + ' look wrong') : 'Add points';
        };
        ta.addEventListener('input', () => { armed = false; upd(); }); upd();
        d.querySelector('#scOcrNo').onclick = () => { d.remove(); cmdPrompt.innerText = 'OCR IMPORT CANCELLED: nothing added'; };
        ok.onclick = () => {
            if (!cur) return;
            const nb = lastV ? lastV.bad.size : 0;
            if (nb && !armed) { armed = true; upd(); try { cmdPrompt.innerText = 'OCR: ' + nb + ' points look wrong - tap Add again only after checking them'; } catch (_) { } return; }
            d.remove(); saveHistory();
            cur.pts.forEach(p => entities.push({ type: 'point', id: p.id, e: p.e, n: p.n, z: p.z, code: p.code, layer: 'POINTS', fmt: 'OCR' }));
            try { zoomExtents(); render(); } catch (_) {}
            cmdPrompt.innerText = 'IMPORTED ' + cur.pts.length + ' POINTS (OCR, reviewed)' + (nb ? ' - ' + nb + ' were marked as suspect' : '');
        };
        return d;
    }
    function busy(msg) {
        let d = document.getElementById('scOcrBusy');
        if (!d) { d = document.createElement('div'); d.id = 'scOcrBusy'; d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10000;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;color:#e6edf3;font:14px system-ui;text-align:center;padding:20px;'; document.body.appendChild(d); }
        d.textContent = msg; return d;
    }
    async function run(file) {
        const b = busy('Reading the image... first use loads about 11 MB, then works offline');
        try {
            const c = prep(await loadImage(file));
            const w = await getWorker(m => { b.textContent = 'Reading the image... ' + m; });
            const r = await w.recognize(c);
            b.remove(); review(normDigits(r.data.text || ''));
        } catch (e) { b.remove(); review(''); cmdPrompt.innerText = 'OCR FAILED: ' + (e && e.message || e); }
    }
    window.SC_ocrRun = run; window.SC_ocrNorm = normDigits;
    window.SC_openOcr = function () {
        const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none';
        f.onchange = () => { if (f.files && f.files[0]) run(f.files[0]); f.remove(); };
        document.body.appendChild(f); f.click();
        cmdPrompt.innerText = 'Choose a screenshot or photo of a point table';
    };
})();
