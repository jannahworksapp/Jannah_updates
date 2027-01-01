// ============================================================================
// SurveyCAD Pro - FIELD MODULES (js/fieldmod.js)
// ADDITIVE module: Traverse, Leveling, Grid Volumes, Coordinate Converter.
// Implements the methods of the owner's workbook (survey-cad-tools-v2.xlsm):
//  - TRAVERSE: lengths+azimuths, misclosure, precision 1:N, Bowditch adjust,
//    area m2/feddan/qirat. (feddan = 4200.833, the app's current constant,
//    until the owner confirms unifying with the workbook's 4200.8333)
//  - LEVELING: rise & fall booking, BS/IS/FS, START RL, 3-way arithmetic check
//    (sum BS - sum FS = sum rise - sum fall = last RL - first RL).
//  - GRID-VOL: average-of-4-corners cell method, fixed or grid formation,
//    cut/fill/net, shrink & swell %, area m2/feddan.
//  - COORD: lat/lon <-> UTM, zone AUTO/manual, Google Earth link.
// No existing code or formula is modified.
// ============================================================================
(function () {
    const pfn = v => (typeof window.SC_num === 'function') ? window.SC_num(v) : parseFloat(String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, c => c.charCodeAt(0) - 0x6F0).replace(/\u066B/g, '.').replace(/\u066C/g, '').replace(',', '.').trim()); // SC_num: last of ,/. is the decimal mark, junk is NaN (fields then show their not-a-number error)
    const FEDDAN = 4200.833; // app constant (workbook: unified to 4200.833)
    const D2R = Math.PI / 180;

    function parseAz(s) {
        s = String(s).trim().replace(/[°\s:]+/g, '-').replace(/--+/g, '-').replace(/-$/, '');
        if (s !== '' && !s.includes('-') && !isNaN(pfn(s))) {
            // plain number: decimal degrees, or workbook DMS text like 45.3025 (DD.MMSS)?
            // Treat as decimal degrees (workbook column P); DMS entry uses dashes/spaces.
            return pfn(s);
        }
        const p = s.split('-').map(Number);
        if (p.some(isNaN)) return NaN;
        const sign = p[0] < 0 ? -1 : 1;
        return sign * (Math.abs(p[0]) + (p[1] || 0) / 60 + (p[2] || 0) / 3600);
    }
    function fmtDMS(deg) {
        const _v = Math.abs(deg) * 36000, _f = Math.floor(_v); let t = (Math.abs((_v - _f) - 0.5) < 1e-6) ? _f + 1 : Math.round(_v); // v274 (Main 17:30): tie-tolerant half-up, same rule as the traverse and the measuring commands
        const sign = (deg < 0 && t > 0) ? '-' : ''; // a tiny negative that rounds to zero shows 0, never -0
        let d = Math.floor(t / 36000); t -= d * 36000; const m = Math.floor(t / 600); t -= m * 600;
        if (d === 360) d = 0; // 359.99999... rounds to the full circle: show 0, never 360
        return sign + d + '° ' + m + "' " + (t / 10).toFixed(1) + '"';
    }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function fm(n, d) { return Number(n).toFixed(d == null ? 3 : d); }

    function pickPointCB(cb) {
        closeModal();
        cmdPrompt.innerText = 'Tap an existing POINT on the drawing';
        window.__fmPick = ev => {
            const tol = 24 / scale;
            let best = null, bd = tol;
            entities.forEach(ent => {
                if (ent.type !== 'point') return;
                const d = Math.hypot(ent.e - ev.e, ent.n - ev.n);
                if (d < bd) { bd = d; best = ent; }
            });
            canvas.removeEventListener('fm-pick', window.__fmPick);
            cb(best);
        };
        const h = ev => { const pt = screenToWorld(ev.clientX, ev.clientY); const cb2 = window.__fmPick; window.__fmPick = null; canvas.removeEventListener('mousedown', h); cb2(pt); };
        canvas.addEventListener('mousedown', h);
    }

    // ============================ 1. TRAVERSE ============================
    let travRows = []; // {len, az}
    function openTraverse() {
        closeDropdowns();
        if (!travRows.length) travRows = [{ len: '', az: '' }, { len: '', az: '' }, { len: '', az: '' }, { len: '', az: '' }];
        const rowsHtml = travRows.map((r, i) =>
            '<div class="m-row" style="gap:6px;"><b style="width:34px;font-size:11px;color:var(--sc-text-dim);">L' + (i + 1) + '</b>' +
            '<input class="fm-tlen" data-i="' + i + '" placeholder="Length (m)" type="text" inputmode="decimal" value="' + esc(r.len) + '">' +
            '<input class="fm-taz" data-i="' + i + '" placeholder="Azimuth (dec or D-M-S)" value="' + esc(r.az) + '"></div>').join('');
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Start Point (known)</div>' +
            '<div class="m-row" style="gap:6px;"><input id="fmTrE" type="text" inputmode="decimal" placeholder="Easting">' +
            '<input id="fmTrN" type="text" inputmode="decimal" placeholder="Northing"></div>' +
            '<button class="m-btn blue" id="fmTrPick" style="width:100%;">Pick from drawing</button></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Legs (length + azimuth)</div>' + rowsHtml +
            '<div class="m-row"><button class="m-btn blue" id="fmTrAdd">+ Add Leg</button></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Closure</div>' +
            '<label style="font-size:12px;"><input type="checkbox" id="fmTrClosed" checked style="width:auto;"> Closed loop back to start</label></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmTrCalc">CALCULATE</button></div>' +
            '<div id="fmTrRes"></div>';
        showModal('Traverse - Bowditch', html);

        document.getElementById('fmTrPick').onclick = () => pickPointCB(ent => {
            openTraverse();
            if (ent) { document.getElementById('fmTrE').value = ent.e; document.getElementById('fmTrN').value = ent.n; }
            else cmdPrompt.innerText = 'No point found at tap';
        });
        const collect = () => {
            document.querySelectorAll('.fm-tlen').forEach(inp => { travRows[+inp.getAttribute('data-i')].len = inp.value; });
            document.querySelectorAll('.fm-taz').forEach(inp => { travRows[+inp.getAttribute('data-i')].az = inp.value; });
        };
        document.getElementById('fmTrAdd').onclick = () => { collect(); travRows.push({ len: '', az: '' }); openTraverse(); restoreStart(); };
        function restoreStart() { /* start inputs re-typed after rerender are kept by caller */ }
        document.getElementById('fmTrCalc').onclick = () => {
            collect();
            const E0 = pfn(document.getElementById('fmTrE').value);
            const N0 = pfn(document.getElementById('fmTrN').value);
            const closed = document.getElementById('fmTrClosed').checked;
            const legs = travRows.map(r => ({ len: pfn(r.len), az: parseAz(r.az) })).filter(l => !isNaN(l.len) && !isNaN(l.az) && l.len > 0);
            if (isNaN(E0) || isNaN(N0) || legs.length < 2) { alert('Enter a start point and at least 2 valid legs.'); return; }
            const res = calcTraverse(E0, N0, legs, closed);
            showTravRes(res);
        };
    }

    function calcTraverse(E0, N0, legs, closed) {
        const raw = [{ e: E0, n: N0 }];
        let perim = 0;
        legs.forEach(l => {
            const a = l.az * D2R;
            const last = raw[raw.length - 1];
            raw.push({ e: last.e + l.len * Math.sin(a), n: last.n + l.len * Math.cos(a) });
            perim += l.len;
        });
        let misE = 0, misN = 0, linMis = 0, prec = null;
        const adj = raw.map(p => ({ e: p.e, n: p.n }));
        if (closed) {
            misE = raw[raw.length - 1].e - E0;
            misN = raw[raw.length - 1].n - N0;
            linMis = Math.hypot(misE, misN);
            prec = linMis > 0 ? perim / linMis : Infinity;
            // Bowditch: correction proportional to cumulative length (workbook method)
            let cum = 0;
            for (let i = 0; i < legs.length; i++) {
                cum += legs[i].len;
                adj[i + 1].e = raw[i + 1].e - misE * (cum / perim);
                adj[i + 1].n = raw[i + 1].n - misN * (cum / perim);
            }
        }
        let area = 0;
        if (closed) {
            for (let i = 0; i < adj.length - 1; i++) area += adj[i].e * adj[i + 1].n - adj[i + 1].e * adj[i].n;
            area = Math.abs(area) / 2;
        }
        return { raw, adj, misE, misN, linMis, prec, perim, area, closed };
    }

    function fmtAzPref(deg) {
        let p = {};
        try { p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}'); } catch (e) {}
        return p.angleFmt === 'dms' ? fmtDMS(deg) : fm(((deg % 360) + 360) % 360, 4) + '°';
    }

    function showTravRes(r) {
        let rows = r.adj.map((p, i) => '<tr><td>T' + (i + 1) + '</td><td>' + fm(p.e) + '</td><td>' + fm(p.n) + '</td></tr>').join('');
        let legRows = '';
        for (let i = 0; i < r.adj.length - 1; i++) {
            const dE = r.adj[i + 1].e - r.adj[i].e, dN = r.adj[i + 1].n - r.adj[i].n;
            const az = Math.atan2(dE, dN) * 180 / Math.PI, len = Math.hypot(dE, dN);
            legRows += '<tr><td>T' + (i + 1) + '→T' + (i + 2) + '</td><td>' + fm(len) + '</td><td>' + fmtAzPref(az) + '</td></tr>';
        }
        const fed = r.area / FEDDAN, qir = (r.area / FEDDAN) * 24;
        const html = '<div class="sc-set-section"><div class="sc-set-title">Results</div>' +
            '<div class="res-box" style="font-size:12px;line-height:1.7;">' +
            'Perimeter: <b>' + fm(r.perim) + ' m</b><br>' +
            (r.closed ?
                'Misclosure: dE ' + fm(r.misE, 4) + ' | dN ' + fm(r.misN, 4) + ' | Linear ' + fm(r.linMis, 4) + ' m<br>' +
                'Precision: <b>1 : ' + (r.prec === Infinity ? '∞' : (r.prec >= 1e6 ? '1,000,000+' : Math.round(r.prec).toLocaleString())) + '</b><br>' +
                'Area (adjusted): <b>' + fm(r.area, 2) + ' m²</b> = ' + fm(fed, 4) + ' fed = ' + fm(qir, 2) + ' qirat<br>'
                : 'Open traverse - no adjustment.<br>') +
            '</div>' +
            '<div style="max-height:150px;overflow-y:auto;"><table class="data-tbl"><thead><tr><th>Pt</th><th>E (adj)</th><th>N (adj)</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '<div class="sc-set-title" style="margin-top:6px;">Adjusted Legs</div>' +
            '<div style="max-height:120px;overflow-y:auto;"><table class="data-tbl"><thead><tr><th>Leg</th><th>Length m</th><th>Azimuth</th></tr></thead><tbody>' + legRows + '</tbody></table></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmTrPlot">PLOT TO DRAWING</button>' +
            '<button class="m-btn blue" id="fmTrCsv">EXPORT CSV</button></div></div>';
        document.getElementById('fmTrRes').innerHTML = html;
        document.getElementById('fmTrPlot').onclick = () => {
            saveHistory();
            r.adj.forEach((p, i) => entities.push({ type: 'point', id: 'T' + (i + 1), e: p.e, n: p.n, z: 0, code: 'TRAV', layer: 'TRAVERSE' }));
            for (let i = 0; i < r.adj.length - 1; i++) entities.push({ type: 'line', p1: { e: r.adj[i].e, n: r.adj[i].n, z: 0 }, p2: { e: r.adj[i + 1].e, n: r.adj[i + 1].n, z: 0 }, layer: 'TRAVERSE' });
            closeModal(); zoomExtents(); render();
            cmdPrompt.innerText = 'TRAVERSE PLOTTED (' + r.adj.length + (r.adj.length === 1 ? ' point' : ' points') + ', layer TRAVERSE)';
        };
        document.getElementById('fmTrCsv').onclick = () => {
            let csv = 'Station,Easting,Northing\n';
            r.adj.forEach((p, i) => csv += 'T' + (i + 1) + ',' + fm(p.e) + ',' + fm(p.n) + '\n');
            csv += 'Perimeter_m,' + fm(r.perim) + '\nLinear_Misclosure_m,' + fm(r.linMis, 4) + '\nPrecision,1:' + (r.prec === Infinity ? 'inf' : (r.prec >= 1e6 ? '1000000+' : Math.round(r.prec))) + '\nArea_m2,' + fm(r.area, 3) + '\nArea_feddan,' + fm(r.area / FEDDAN, 5) + '\n';
            window.SC_saveFile(csv, 'Traverse.csv', 'text/csv', 'auto');
        };
    }

    // ============================ 2. LEVELING ============================
    let levRows = [];
    function openLeveling() {
        closeDropdowns();
        if (!levRows.length) levRows = [{ id: 'A', bs: '2.500', is: '', fs: '' }, { id: 'B', bs: '', is: '1.000', fs: '' }, { id: 'CP1', bs: '2.000', is: '', fs: '1.500' }, { id: 'C', bs: '', is: '', fs: '1.000' }];
        const rowsHtml = levRows.map((r, i) =>
            '<div class="m-row" style="gap:5px;">' +
            '<input class="fm-lid" data-i="' + i + '" placeholder="Pt" value="' + esc(r.id) + '" style="width:56px;">' +
            '<input class="fm-lbs" data-i="' + i + '" placeholder="BS" type="text" inputmode="decimal" value="' + esc(r.bs) + '">' +
            '<input class="fm-lis" data-i="' + i + '" placeholder="IS" type="text" inputmode="decimal" value="' + esc(r.is) + '">' +
            '<input class="fm-lfs" data-i="' + i + '" placeholder="FS" type="text" inputmode="decimal" value="' + esc(r.fs) + '"></div>').join('');
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Start</div>' +
            '<input id="fmLvRL" type="text" inputmode="decimal" placeholder="START RL (e.g. 100.000)" value="100">' +
            '<input id="fmLvClose" type="text" inputmode="decimal" placeholder="Known CLOSING RL (optional)"></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Booking (BS / IS / FS) - CP row has FS+BS</div>' + rowsHtml +
            '<div class="m-row"><button class="m-btn blue" id="fmLvAdd">+ Add Row</button></div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmLvCalc">CALCULATE</button></div>' +
            '<div id="fmLvRes"></div>';
        showModal('Leveling - Rise & Fall', html);

        const collect = () => {
            ['lid', 'lbs', 'lis', 'lfs'].forEach(c => {
                document.querySelectorAll('.fm-' + c).forEach(inp => {
                    const k = { lid: 'id', lbs: 'bs', lis: 'is', lfs: 'fs' }[c];
                    levRows[+inp.getAttribute('data-i')][k] = inp.value;
                });
            });
        };
        document.getElementById('fmLvAdd').onclick = () => { collect(); levRows.push({ id: 'P' + (levRows.length + 1), bs: '', is: '', fs: '' }); const rl = document.getElementById('fmLvRL').value; openLeveling(); document.getElementById('fmLvRL').value = rl; };
        document.getElementById('fmLvCalc').onclick = () => {
            collect();
            const startRL = pfn(document.getElementById('fmLvRL').value);
            if (isNaN(startRL)) { alert('Enter START RL.'); return; }
            const rows = levRows.map(r => ({ id: r.id || '?', bs: pfn(r.bs), is: pfn(r.is), fs: pfn(r.fs) }))
                .filter(r => !isNaN(r.bs) || !isNaN(r.is) || !isNaN(r.fs));
            if (rows.length < 2) { alert('At least 2 readings.'); return; }
            showLevRes(calcLeveling(startRL, rows), startRL, pfn(document.getElementById('fmLvClose').value));
        };
    }

    function calcLeveling(startRL, rows) {
        // Rise & fall: consecutive readings compared ONLY within one instrument
        // setup (BS...IS...FS). An FS followed by a BS starts a new setup (CP).
        const out = [];
        let RL = startRL, lastReading = null, sumBS = 0, sumFS = 0, sumRise = 0, sumFall = 0;
        rows.forEach((r, i) => {
            const o = { id: r.id, bs: r.bs, is: r.is, fs: r.fs, rise: null, fall: null, rl: null };
            if (i === 0) {
                if (isNaN(r.bs)) throw new Error('First row must have a BS.');
                o.rl = startRL; lastReading = r.bs;
            } else {
                // FS side (closes previous setup reading on this point or final)
                const cur = !isNaN(r.fs) ? r.fs : (!isNaN(r.is) ? r.is : null);
                if (cur !== null && lastReading !== null) {
                    const d = lastReading - cur;
                    if (d >= 0) { o.rise = d; sumRise += d; } else { o.fall = -d; sumFall += -d; }
                    RL = RL + d;
                    o.rl = RL;
                } else if (cur === null && !isNaN(r.bs)) {
                    o.rl = RL; // BS-only row: turning point already leveled by its FS twin row? keep RL
                }
                // BS starts a new setup (this row may be a CP: FS + BS)
                if (!isNaN(r.bs)) lastReading = r.bs;
                else if (cur !== null) lastReading = cur;
            }
            if (!isNaN(r.bs)) sumBS += r.bs;
            if (!isNaN(r.fs)) sumFS += r.fs;
            out.push(o);
        });
        const chk1 = sumBS - sumFS, chk2 = sumRise - sumFall, chk3 = out[out.length - 1].rl - startRL;
        const _tol = 0.001 + 1e-9; // v273 (Main, 11:02): one arithmetic-check tolerance, 1 mm (the reading precision), same in calc_core.js
        const ok = Math.abs(chk1 - chk2) <= _tol && Math.abs(chk2 - chk3) <= _tol;
        return { rows: out, sumBS, sumFS, sumRise, sumFall, chk1, chk2, chk3, ok };
    }

    function showLevRes(r, startRL, closeRL) {
        const hasClose = typeof closeRL === 'number' && !isNaN(closeRL);
        const misCL = hasClose ? (r.rows[r.rows.length - 1].rl - closeRL) : null;
        const rows = r.rows.map(o => '<tr><td>' + esc(o.id) + '</td><td>' + (isNaN(o.bs) ? '' : fm(o.bs)) + '</td><td>' + (isNaN(o.is) ? '' : fm(o.is)) + '</td><td>' + (isNaN(o.fs) ? '' : fm(o.fs)) + '</td><td>' + (o.rise === null ? '' : fm(o.rise)) + '</td><td>' + (o.fall === null ? '' : fm(o.fall)) + '</td><td><b>' + (o.rl === null ? '' : fm(o.rl)) + '</b></td></tr>').join('');
        const html = '<div class="sc-set-section"><div class="sc-set-title">Results ' + (r.ok ? '✓ CHECKS PASS' : '✗ CHECK FAILED') + '</div>' +
            '<div class="res-box" style="font-size:12px;line-height:1.7;">' +
            'ΣBS − ΣFS = <b>' + fm(r.chk1) + '</b><br>ΣRise − ΣFall = <b>' + fm(r.chk2) + '</b><br>Last RL − Start RL = <b>' + fm(r.chk3) + '</b><br>' +
            (r.ok ? '<span style="color:var(--sc-green);">Arithmetic checks agree ✓</span>' : '<span style="color:var(--sc-red);">Disagreement - re-check booking</span>') +
            (hasClose ? '<br>Closure vs known RL ' + fm(closeRL) + ': <b' + (Math.round(Math.abs(misCL) * 1e4) > 100 ? ' style="color:var(--sc-red);"' : '') + '>' + (misCL >= 0 ? '+' : '') + fm(misCL) + ' m' + (Math.round(Math.abs(misCL) * 1e4) > 100 ? ' (over 10mm)' : ' ✓') + '</b>' : '') +
            '</div>' +
            '<div style="max-height:180px;overflow-y:auto;"><table class="data-tbl"><thead><tr><th>Pt</th><th>BS</th><th>IS</th><th>FS</th><th>Rise</th><th>Fall</th><th>RL</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '<div class="m-row"><button class="m-btn blue" id="fmLvCsv">EXPORT CSV</button></div></div>';
        document.getElementById('fmLvRes').innerHTML = html;
        document.getElementById('fmLvCsv').onclick = () => {
            let csv = 'Point,BS,IS,FS,Rise,Fall,RL\n';
            r.rows.forEach(o => { csv += [o.id, isNaN(o.bs) ? '' : fm(o.bs), isNaN(o.is) ? '' : fm(o.is), isNaN(o.fs) ? '' : fm(o.fs), o.rise === null ? '' : fm(o.rise), o.fall === null ? '' : fm(o.fall), o.rl === null ? '' : fm(o.rl)].join(',') + '\n'; });
            csv += 'SUMS,' + fm(r.sumBS) + ',,' + fm(r.sumFS) + ',' + fm(r.sumRise) + ',' + fm(r.sumFall) + ',\n';
            csv += 'CHECK BS-FS,' + fm(r.chk1) + '\nCHECK Rise-Fall,' + fm(r.chk2) + '\nCHECK RL diff,' + fm(r.chk3) + '\n';
            window.SC_saveFile(csv, 'Leveling.csv', 'text/csv', 'auto');
        };
    }

    // ============================ 3. GRID VOLUMES ============================
    function openGridVol() {
        closeDropdowns();
        const html =
            '<div class="sc-fm-help">طريقة الاستخدام: قسّم الأرض إلى مربعات (شبكة). <b>dX</b> و <b>dY</b> هما طول وعرض المربع الواحد بالمتر. اكتب المناسيب الحالية للأرض عند كل ركن، <b>صف واحد في كل سطر</b> والقيم تفصلها مسافة أو فاصلة. عدد القيم في كل سطر = عدد المربعات أفقيا + 1، وعدد الأسطر = عدد المربعات رأسيا + 1. <b>Formation</b> هو منسوب التصميم النهائي. مثال: شبكة 2 × 2 مربع (3 أسطر × 3 قيم): السطر الأول <span dir="ltr">100.2 100.5 100.1</span> والثاني <span dir="ltr">100.4 100.0 99.8</span> والثالث <span dir="ltr">100.1 99.9 99.7</span> و Formation = 100. الناتج: Cut (حفر) و Fill (ردم) و Net، مع Shrink لتقليل الردم و Swell لانتفاخ الحفر.</div>' +
            '<div class="m-row" style="gap:6px;"><div style="flex:1"><label class="sc-fm-lbl" for="fmGvDx">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'dX المربع (م)' : 'Cell dX (m)') + '</label><input id="fmGvDx" type="text" inputmode="decimal" placeholder="Cell dX (m)" value="10">' + '</div>' +
            '<div style="flex:1"><label class="sc-fm-lbl" for="fmGvDy">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'dY المربع (م)' : 'Cell dY (m)') + '</label><input id="fmGvDy" type="text" inputmode="decimal" placeholder="Cell dY (m)" value="10">' + '</div></div>' +
            '<label class="sc-fm-lbl" for="fmGvGrid">Existing levels: one grid ROW per line, values separated by space/comma (rows+1 x cols+1 corner points)</label>' +
            '<textarea id="fmGvGrid" rows="3" placeholder="100 100 100\n100 100 100\n100 100 100"></textarea></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Formation</div>' +
            '<label class="sc-fm-lbl" for="fmGvForm">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'منسوب التأسيس (م)' : 'Formation level (m)') + '</label>' +
            '<input id="fmGvForm" type="text" inputmode="decimal" placeholder="Fixed formation level (e.g. 98.000)" value="98">' +
            '<div class="m-row" style="gap:6px;"><div style="flex:1"><label class="sc-fm-lbl" for="fmGvSh">Shrink % (fill)</label><input id="fmGvSh" type="text" inputmode="decimal" placeholder="Shrink % (fill)" value="0">' + '</div>' +
            '<div style="flex:1"><label class="sc-fm-lbl" for="fmGvSw">Swell % (cut)</label><input id="fmGvSw" type="text" inputmode="decimal" placeholder="Swell % (cut)" value="0">' + '</div></div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmGvCalc">CALCULATE</button></div>' +
            '<div id="fmGvRes"></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Plot origin (optional, for PLOT)</div>' +
            '<div class="m-row" style="gap:6px;"><input id="fmGvE" type="text" inputmode="decimal" placeholder="Origin E">' +
            '<input id="fmGvN" type="text" inputmode="decimal" placeholder="Origin N"></div>' + '</div>' +
            '</div>';
        showModal('Grid Volumes - Cut & Fill', html);
        ['fmGvDx','fmGvDy','fmGvGrid','fmGvForm','fmGvSh','fmGvSw'].forEach(id => document.getElementById(id).addEventListener('input', () => { document.getElementById('fmGvRes').innerHTML = ''; }));
        document.getElementById('fmGvCalc').onclick = async () => {
            document.getElementById('fmGvRes').innerHTML = '';
            const sig=()=>['fmGvDx','fmGvDy','fmGvGrid','fmGvForm','fmGvSh','fmGvSw'].map(id=>document.getElementById(id)?.value).join('\u0000'), before=sig();
            const N = window.SC_normDigits;
            const num = id => pfn(N(document.getElementById(id).value));
            const dX = num('fmGvDx'), dY = num('fmGvDy'), form = num('fmGvForm');
            const sh = num('fmGvSh'), sw = num('fmGvSw');
            const lines = N(document.getElementById('fmGvGrid').value).trim().split('\n').map(l => l.trim()).filter(l => l.length);
            if (lines.some(l => /\d,\d/.test(l) && /[ \t;]/.test(l))) { alert('Grid input refused: comma may mean a decimal or column separator. Use decimal points and spaces between levels. Example: 100.5 101.2 99.8 / رُفض الإدخال: الفاصلة محتملة. استخدم النقطة العشرية ومسافة بين المناسيب.'); return; }
            const levelToken = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
            const grid = lines.map(l => l.split(/[\s,;]+/).filter(x => x.length).map(t => levelToken.test(t) ? Number(t) : NaN));
            let err = '';
            if (!Number.isFinite(dX) || dX <= 0) err = 'Cell dX must be a number greater than 0.';
            else if (!Number.isFinite(dY) || dY <= 0) err = 'Cell dY must be a number greater than 0.';
            else if (!Number.isFinite(form)) err = 'Formation level must be finite. / أدخل منسوب تصميم صالحاً.';
            else if (!Number.isFinite(sh) || sh < 0 || !Number.isFinite(sw) || sw < 0) err = 'Shrink and swell must be finite percentages of 0 or more. / نسب الانكماش والانتفاخ أرقام صالحة لا تقل عن 0.';
            else if (grid.length < 2) err = 'Levels: need at least 2 rows (one per line). Found ' + grid.length + '.';
            else {
                const w = grid[0].length;
                for (let i = 0; i < grid.length && !err; i++) {
                    if (grid[i].length !== w) err = 'Row ' + (i + 1) + ' has ' + grid[i].length + ' values, expected ' + w + ' (same as row 1).';
                    else { const j = grid[i].findIndex(v => !Number.isFinite(v)); if (j >= 0) err = 'Row ' + (i + 1) + ', value ' + (j + 1) + ' is not a number.'; }
                }
                if (!err && w < 2) err = 'Levels: need at least 2 values per row. Found ' + w + '.';
            }
            if (err) { alert(err); return; }
            if ((sh>100||sw>100) && !(await SC_confirm('Shrink or swell exceeds 100%. Check the percentages. Continue? / نسبة الانكماش أو الانتفاخ تتجاوز 100%. راجع النسب. متابعة؟'))) return;
            { // refuse absurd input or results instead of printing them
                let mx = Math.abs(form); grid.forEach(r => r.forEach(v => { if (Math.abs(v) > mx) mx = Math.abs(v); }));
                let bad = '';
                if (!isFinite(mx) || mx >= 100000) bad = 'Unusually large level: ' + fm(mx, 1) + ' m. Check the units (metres) and the values. / منسوب ' + fm(mx, 1) + ' م غير منطقي. راجع الوحدات (متر) والقيم.';
                else if (dX * dY > 1e6) bad = 'One square is ' + fm(dX * dY, 0) + ' m² (dX x dY). Check dX and dY in metres. / مساحة المربع ' + fm(dX * dY, 0) + ' م². راجع dX و dY بالمتر.';
                
                if (bad && !(await SC_confirm('Check unusual inputs before calculating: / راجع المدخلات الكبيرة قبل الحساب\n' + bad + '\nContinue with these values? / متابعة بهذه القيم؟'))) return;
                const r0 = calcGridVol(grid, dX, dY, form, sh, sw);
                if (![r0.cut, r0.fill, r0.net, r0.area, r0.fillShrink, r0.cutSwell].every(Number.isFinite)) { alert('Calculation refused: non-finite result. Check the inputs. / رُفض الحساب: نتيجة غير صالحة. راجع المدخلات.'); return; }
                if (Math.max(r0.cut, r0.fill) >= 1e9 && !(await SC_confirm('Unusually large result: 1,000,000,000 m³ or more. Check units. Show result anyway? / نتيجة كبيرة جداً: مليار م³ أو أكثر. راجع الوحدات. عرض النتيجة؟'))) return;
                if (!document.getElementById('fmGvCalc') || sig()!==before) { alert('Inputs changed during confirmation. Calculate again. / تغيرت المدخلات أثناء التأكيد. أعد الحساب.'); return; }
                showGvRes(r0, grid, { dX: dX, dY: dY, form: form });
            }
        };
    }

    function calcGridVol(grid, dX, dY, form, sh, sw) {
        // Exact prism method: each cell is split into 4 triangles around the cell centre (average of the 4 corners).
        // Depth is linear on each triangle, so a triangle that crosses the formation level is split at the zero line:
        // cut and fill are computed separately (no whole-cell averaging of mixed cells).
        const rows = grid.length, cols = grid[0].length;
        let cut = 0, fill = 0;
        const tri = (A, d1, d2, d3) => {
            const m = (d1 + d2 + d3) / 3;
            if (d1 >= 0 && d2 >= 0 && d3 >= 0) { cut += A * m; return; }
            if (d1 <= 0 && d2 <= 0 && d3 <= 0) { fill += -A * m; return; }
            const pos = [d1, d2, d3].filter(v => v > 0).length;
            let lone, o1, o2;
            const arr = [d1, d2, d3];
            const loneIdx = arr.findIndex(v => (pos === 1) ? v > 0 : v < 0);
            lone = arr[loneIdx]; [o1, o2] = arr.filter((_, k) => k !== loneIdx);
            const L = A * Math.abs(lone) ** 3 / (3 * Math.abs(lone - o1) * Math.abs(lone - o2));
            const signed = A * m; // cut - fill
            if (lone > 0) { cut += L; fill += L - signed; } else { fill += L; cut += L + signed; }
        };
        for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
            const c = [grid[i][j] - form, grid[i][j + 1] - form, grid[i + 1][j + 1] - form, grid[i + 1][j] - form];
            const mid = (c[0] + c[1] + c[2] + c[3]) / 4, A = dX * dY / 4;
            for (let k = 0; k < 4; k++) tri(A, c[k], c[(k + 1) % 4], mid);
        }
        const cells = (rows - 1) * (cols - 1);
        const area = cells * dX * dY;
        return {
            cut, fill, net: cut - fill,
            fillShrink: fill * (1 + sh / 100), cutSwell: cut * (1 + sw / 100),
            area, cells, sh, sw
        };
    }

    function showGvRes(r, grid, ctx) {
        const html = '<div class="sc-set-section"><div class="sc-set-title">Results</div>' +
            '<div class="res-box" style="font-size:12.5px;line-height:1.8;">' +
            'Cells: ' + r.cells + ' | Area: <b>' + fm(r.area, 1) + ' m²</b> = ' + fm(r.area / FEDDAN, 4) + ' feddan<br>' +
            'CUT: <b>' + fm(r.cut, 2) + ' m³</b>' + (r.sw ? ' → with swell ' + r.sw + '%: <b>' + fm(r.cutSwell, 2) + ' m³</b>' : '') + '<br>' +
            'FILL: <b>' + fm(r.fill, 2) + ' m³</b>' + (r.sh ? ' → with shrink ' + r.sh + '%: <b>' + fm(r.fillShrink, 2) + ' m³</b>' : '') + '<br>' +
            'NET (cut−fill): <b>' + fm(r.net, 2) + ' m³</b></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmGvPlot">PLOT GRID</button>' +
            '<button class="m-btn blue" id="fmGvCsv">EXPORT CSV</button></div></div>';
        document.getElementById('fmGvRes').innerHTML = html;
        document.getElementById('fmGvPlot').onclick = () => {
            const E0 = pfn(document.getElementById('fmGvE').value), N0 = pfn(document.getElementById('fmGvN').value);
            const guf = (typeof scF2 === 'function') ? scF2() : 1; // cell size is typed in metres; the board may be mm/cm/ft
            const dX = ctx.dX / guf, dY = ctx.dY / guf;
            if (!Number.isFinite(E0) || !Number.isFinite(N0)) { alert('Enter plot origin E,N first.'); return; }
            saveHistory();
            const rows = grid.length, cols = grid[0].length;
            for (let i = 0; i < rows; i++) entities.push({ type: 'line', p1: { e: E0, n: N0 + i * dY, z: 0 }, p2: { e: E0 + (cols - 1) * dX, n: N0 + i * dY, z: 0 }, layer: 'GRIDVOL' });
            for (let j = 0; j < cols; j++) entities.push({ type: 'line', p1: { e: E0 + j * dX, n: N0, z: 0 }, p2: { e: E0 + j * dX, n: N0 + (rows - 1) * dY, z: 0 }, layer: 'GRIDVOL' });
            closeModal(); zoomExtents(); render();
            cmdPrompt.innerText = 'GRID PLOTTED (' + (rows - 1) + 'x' + (cols - 1) + ' cells, layer GRIDVOL)';
        };
        document.getElementById('fmGvCsv').onclick = () => {
            let csv = 'Grid Volumes Results\nCells,' + r.cells + '\nArea_m2,' + r.area + '\nArea_feddan,' + (r.area / FEDDAN) +
                '\nCut_m3,' + r.cut + '\nFill_m3,' + r.fill + '\nNet_m3,' + r.net +
                '\nShrink_pct,' + r.sh + '\nFill_with_shrink_m3,' + r.fillShrink + '\nSwell_pct,' + r.sw + '\nCut_with_swell_m3,' + r.cutSwell + '\n';
            window.SC_saveFile(csv, 'GridVolumes.csv', 'text/csv', 'auto');
        };
    }

    // ============================ 4. COORD CONVERTER ============================
    function openCoordConv() {
        closeDropdowns();
        let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Direction</div>' +
            '<div class="sc-chips" id="fmCcDir"><button class="sc-chip on" data-v="fwd">Lat/Lon → UTM</button><button class="sc-chip" data-v="inv">UTM → Lat/Lon</button></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Zone</div>' +
            '<select id="fmCcSys">' + sysOpts + '</select>' +
            '<label style="font-size:12px;display:block;margin-top:6px;"><input type="checkbox" id="fmCcAuto" checked style="width:auto;"> AUTO zone from longitude (workbook: INT((lon+180)/6)+1)</label></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Input</div>' +
            '<div id="fmCcLL"><div class="m-row" style="gap:6px;"><input id="fmCcLat" type="text" inputmode="decimal" placeholder="Latitude (dec)"><input id="fmCcLon" type="text" inputmode="decimal" placeholder="Longitude (dec)"></div></div>' +
            '<div id="fmCcEN" style="display:none;"><div class="m-row" style="gap:6px;"><input id="fmCcE" type="text" inputmode="decimal" placeholder="Easting"><input id="fmCcN" type="text" inputmode="decimal" placeholder="Northing"></div></div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmCcGo">CONVERT</button></div>' +
            '<div id="fmCcRes"></div>';
        showModal('Coordinate Converter (تحويل إحداثيات)', html);
        let dir = 'fwd';
        document.querySelectorAll('#fmCcDir .sc-chip').forEach(b => b.onclick = () => {
            dir = b.getAttribute('data-v');
            document.querySelectorAll('#fmCcDir .sc-chip').forEach(x => x.classList.toggle('on', x === b));
            document.getElementById('fmCcLL').style.display = dir === 'fwd' ? 'block' : 'none';
            document.getElementById('fmCcEN').style.display = dir === 'inv' ? 'block' : 'none';
            document.getElementById('fmCcRes').innerHTML = '';
        });
        document.getElementById('fmCcGo').onclick = () => {
            let sys = document.getElementById('fmCcSys').value;
            const auto = document.getElementById('fmCcAuto').checked;
            const res = document.getElementById('fmCcRes');
            if (dir === 'fwd') {
                const lat = pfn(document.getElementById('fmCcLat').value), lon = pfn(document.getElementById('fmCcLon').value);
                if (isNaN(lat) || isNaN(lon)) { alert('Enter latitude and longitude.'); return; }
                if (auto) {
                    const zone = Math.max(1, Math.min(60, Math.floor((lon + 180) / 6) + 1));
                    const key = 'UTM' + zone + (lat < 0 ? 'S' : 'N');
                    if (COORD_SYSTEMS.has(key)) { sys = key; document.getElementById('fmCcSys').value = key; }
                }
                const g = latLonToGrid(lat, lon, sys);
                const gmap = 'https://www.google.com/maps?q=' + lat.toFixed(8) + ',' + lon.toFixed(8);
                res.innerHTML = '<div class="sc-set-section"><div class="sc-set-title">Result (' + esc(sys) + ')</div>' +
                    '<div class="res-box" style="font-size:13px;line-height:1.8;">E: <b>' + fm(g.e) + '</b><br>N: <b>' + fm(g.n) + '</b><br>' +
                    '<a href="' + gmap + '" target="_blank" style="color:var(--sc-accent);">Open in Google Maps / Earth</a></div>' +
                    '<div class="m-row"><button class="m-btn ok" id="fmCcPlot">PLOT POINT</button></div></div>';
                document.getElementById('fmCcPlot').onclick = () => {
                    saveHistory();
                    const id = 'GPS' + (entities.filter(x => x.type === 'point').length + 1);
                    entities.push({ type: 'point', id, e: g.e, n: g.n, z: 0, code: 'CONV', layer: 'POINTS' });
                    closeModal(); render(); cmdPrompt.innerText = 'PLOTTED ' + id + ' (' + sys + ')';
                };
            } else {
                const e = pfn(document.getElementById('fmCcE').value), n = pfn(document.getElementById('fmCcN').value);
                if (isNaN(e) || isNaN(n)) { alert('Enter easting and northing.'); return; }
                const ll = gridToLatLon(e, n, sys);
                const gmap = 'https://www.google.com/maps?q=' + ll.lat.toFixed(8) + ',' + ll.lon.toFixed(8);
                res.innerHTML = '<div class="sc-set-section"><div class="sc-set-title">Result</div>' +
                    '<div class="res-box" style="font-size:13px;line-height:1.8;">Lat: <b>' + ll.lat.toFixed(8) + '°</b><br>Lon: <b>' + ll.lon.toFixed(8) + '°</b><br>' +
                    '<a href="' + gmap + '" target="_blank" style="color:var(--sc-accent);">Open in Google Maps / Earth</a></div></div>';
            }
        };
    }

    window.SC_fieldmod = { calcTraverse, calcLeveling, calcGridVol, parseAz, FEDDAN };
    window.SC_fmPickPoint = pickPointCB;
    window.SC_openTraverse = openTraverse;
    window.SC_openLeveling = openLeveling;
    window.SC_openGridVol = openGridVol;
    window.SC_openCoordConv = openCoordConv;
})();
