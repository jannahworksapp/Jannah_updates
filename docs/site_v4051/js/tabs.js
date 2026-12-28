// v131: bottom command bar (AutoCAD command line: prompt + typed command) and a drawing-tabs strip above it.
// Tabs = the drawings that are open (a drawing opened, created or imported joins the strip). Closing a tab only closes it,
// the drawing stays saved in Data > Drawings. English names only.
(function () {
    const KEY = 'sc_open_tabs';
    const esc = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { return []; } };
    const put = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (_) { } };
    const dwg = () => window.SC_dwg;
    function st() { try { return dwg().store(); } catch (_) { return { list: {}, current: null }; } }
    let bar, tabs, inp, pr;
    function build() {
        const css = document.createElement('style');
        css.textContent = '#scDwgTabs{position:fixed;left:0;right:0;bottom:44px;height:30px;z-index:60;display:flex;gap:3px;align-items:center;overflow-x:auto;overflow-y:hidden;background:#0d1117;border-top:1px solid #30363d;padding:0 3px;-webkit-overflow-scrolling:touch}' +
            '#scDwgTabs .t{flex:0 0 auto;max-width:150px;display:flex;align-items:center;gap:6px;height:24px;padding:0 4px 0 8px;border:1px solid #30363d;border-radius:6px 6px 0 0;background:#161b22;color:#c9d1d9;font-size:12px;white-space:nowrap}' +
            '#scDwgTabs .t.on{background:#1f6feb;border-color:#58a6ff;color:#fff;font-weight:bold}' +
            '#scDwgTabs .t .n{overflow:hidden;text-overflow:ellipsis;max-width:110px}' +
            '#scDwgTabs .t .x{width:20px;height:20px;line-height:18px;text-align:center;border-radius:4px;font-size:13px;opacity:.85}' +
            '#scDwgTabs .p{flex:0 0 auto;width:28px;height:24px;border:1px solid #30363d;border-radius:6px;background:#161b22;color:#3fb950;font-size:16px;line-height:20px;text-align:center}' +
            '#scCmdBar{position:fixed;left:0;right:0;bottom:0;height:52px;z-index:60;display:flex;align-items:center;gap:6px;background:#0a0e14;border-top:1px solid #30363d;padding:0 6px}' +
            '#scCmdBar .pr{flex:1 1 58%;min-width:0;color:#ffd54f;font-size:11px;font-weight:bold;white-space:normal;line-height:1.1;max-height:37px;overflow:hidden}' +
            '#scCmdBar input{flex:1 1 40%;min-width:0;height:44px;box-sizing:border-box;background:#161b22;border:1px solid #30363d;border-radius:6px;color:#e6edf3;font-size:15px;padding:0 10px}' +
            '#scCmdBar button{flex:0 0 auto;min-height:44px;height:44px;padding:0 10px;border:1px solid #30363d;border-radius:6px;background:#238636;color:#fff;font-weight:bold;font-size:12px}';
        document.head.appendChild(css);
        tabs = document.createElement('div'); tabs.id = 'scDwgTabs';
        bar = document.createElement('div'); bar.id = 'scCmdBar';
        bar.innerHTML = '<span class="pr"></span><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type a command"><button type="button">Enter</button>';
        document.body.appendChild(tabs); document.body.appendChild(bar);
        pr = bar.querySelector('.pr'); inp = bar.querySelector('input');
        // v295: v296: the tabs strip stands exactly on the command bar, whatever its height (52 px normally, taller when the prompt wraps at 240 px); the old fixed 44 px left the bar covering the lower 8 px of every tab.
        const syncTabsBottom = () => { try { const h = bar.offsetHeight; if (h > 0) tabs.style.setProperty('bottom', h + 'px', 'important'); } catch (_) { } };
        try { if (window.ResizeObserver) new ResizeObserver(syncTabsBottom).observe(bar); } catch (_) { }
        window.addEventListener('resize', () => setTimeout(syncTabsBottom, 60)); setTimeout(syncTabsBottom, 300); setTimeout(syncTabsBottom, 2000);
        const go = () => { const g = document.getElementById('scCmdSug'); if (g) { g.style.display = 'none'; g.innerHTML = ''; } const v = inp.value.trim(); if (!v) return; inp.value = ''; runTyped(v); };
        bar.querySelector('button').onclick = go;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); go(); } });
        inp.addEventListener('keyup', e => { if (e.key === 'Enter' || e.keyCode === 13) { const g = document.getElementById('scCmdSug'); if (g) { g.style.display = 'none'; g.innerHTML = ''; } } });
        inp.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak') { e.preventDefault(); go(); } });
        const sg = document.createElement('div'); sg.id = 'scCmdSug';
        sg.style.cssText = 'position:fixed;left:6px;right:6px;bottom:78px;max-height:200px;overflow:auto;background:#0d1117;border:1px solid #f0c040;border-radius:8px;z-index:99998;display:none';
        document.body.appendChild(sg);
        const hasAr = t => /[\u0600-\u06FF]/.test(t);
        const arn = t => String(t).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0622\u0623\u0625]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/[\u06A9]/g, '\u0643').replace(/[\u06CC]/g, '\u064A').replace(/[^\u0600-\u06FF0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        const ARAL = { 'مساحه': 'area', 'خط': 'line', 'دايره': 'circle', 'دائره': 'circle', 'قياس': 'dist', 'مسافه': 'dist', 'نص': 'text', 'كتابه': 'text', 'طبقه': 'layers', 'طبقات': 'layers', 'نقطه': 'point', 'نقاط': 'point', 'مستطيل': 'rectangle', 'قوس': 'arc', 'تراجع': 'undo', 'اعاده': 'redo', 'نسخ': 'copy', 'تحريك': 'move', 'نقل': 'move', 'مسح': 'erase', 'حذف': 'erase', 'دوران': 'rotate', 'تدوير': 'rotate', 'انعكاس': 'mirror', 'مرآه': 'mirror', 'تكبير': 'scale', 'ازاحه': 'offset', 'قص': 'trim', 'تمديد': 'extend', 'زاويه': 'angle', 'حجم': 'volume', 'كميات': 'volume', 'توقيع': 'stakeout', 'تخطيط': 'stakeout', 'ميزانيه': 'leveling', 'مضلع': 'traverse', 'تقاطع': 'intersect', 'تحويل': 'converter', 'احداثيات': 'converter', 'جدول': 'table', 'تقسيم': 'divide', 'منسوب': 'height', 'ارتفاع': 'height', 'انحدار': 'slope', 'محطه': 'station', 'قطعه': 'parcel', 'حدود': 'boundary', 'متعدد الاضلاع': 'polyline', 'بوليلاين': 'polyline', 'تسميات': 'labels' };
        const arOf = c => arn((window.SC_arLabel ? SC_arLabel(c.title) : '') + ' ' + (/[\u0600-\u06FF]/.test(c.title) ? c.title : ''));
        const arHits = (L, q) => { q = arn(q); if (!q) return []; const al = ARAL[q]; const sc = c => { const a = ' ' + arOf(c) + ' '; return a.includes(' ' + q + ' ') ? 0 : a.includes(' ' + q) ? 1 : 2; }; return L.filter(c => { const a = arOf(c); return (a && a.includes(q)) || (al && String(c.title).toLowerCase().includes(al)); }).sort((x, y) => sc(x) - sc(y)); };
        window.SC_cmdArSearch = v => arHits(leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []), v);
        const norm2 = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        inp.addEventListener('input', () => {
            if (hasAr(inp.value)) {
                sg.innerHTML = ''; const LA = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []), ah = arHits(LA, inp.value).slice(0, 6);
                ah.forEach(c => { const d = document.createElement('div'); d.textContent = c.title; const ar = window.SC_arLabel ? SC_arLabel(c.title) : ''; if (ar) { const s2 = document.createElement('div'); s2.textContent = ar; s2.style.cssText = 'font-size:11px;color:#8b949e'; d.appendChild(s2); } d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px;border-bottom:1px solid #21262d'; d.onclick = () => { inp.value = ''; sg.style.display = 'none'; try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } }; sg.appendChild(d); });
                if (!ah.length) { const d = document.createElement('div'); d.className = 'sc-nomatch'; d.textContent = 'No match'; const s2 = document.createElement('div'); s2.textContent = '\u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C'; s2.style.cssText = 'font-size:11px;color:#8b949e'; d.appendChild(s2); d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px'; sg.appendChild(d); }
                sg.style.display = 'block'; return;
            }
            let q = norm2(inp.value); sg.innerHTML = ''; if (AL[q]) q = AL[q];
            if (!q || /^[-\d]/.test(q)) { sg.style.display = 'none'; return; }
            const L = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []);
            const hit = L.filter(c => norm2(c.title).includes(q)).sort((a, b) => (norm2(a.title).startsWith(q) ? 0 : 1) - (norm2(b.title).startsWith(q) ? 0 : 1)).slice(0, 6);
            hit.forEach(c => { const d = document.createElement('div'); d.textContent = c.title; d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px;border-bottom:1px solid #21262d'; d.onclick = () => { inp.value = ''; sg.style.display = 'none'; try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } }; sg.appendChild(d); });
            if (!hit.length) { const d = document.createElement('div'); d.className = 'sc-nomatch'; d.textContent = 'No match'; const s2 = document.createElement('div'); s2.textContent = '\u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C'; s2.style.cssText = 'font-size:11px;color:#8b949e'; d.appendChild(s2); d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px'; sg.appendChild(d); }
            sg.style.display = 'block';
        });
        
        ['touchstart', 'mousedown', 'click'].forEach(ev => { sg.addEventListener(ev, e => e.stopPropagation()); });
        ['touchstart', 'mousedown', 'click'].forEach(ev => { tabs.addEventListener(ev, e => e.stopPropagation()); bar.addEventListener(ev, e => e.stopPropagation()); });
    }
    const AL = { f8: 'ortho', l: 'line', c: 'circle', pl: 'polyline', a: 'arc', rec: 'rectangle', t: 'text', mt: 'text', po: 'point', pt: 'point', di: 'dist', m: 'move', co: 'copy', cp: 'copy', e: 'erase', u: 'undo', p: 'pan', o: 'offset', tr: 'trim', ex: 'extend', ro: 'rotate', sc: 'scale', mi: 'mirror', j: 'join', st: 'style', la: 'layer', li: 'list', id: 'id point', ar2: 'area', area: 'area' }; // v3497: pt -> POINT (it used to land on Line via the loose 'includes' match in '2-Pts'); do/el/xl/ml/al removed - they pointed at commands that do not exist and only returned Unknown command
    function leaves(nodes, out) { (nodes || []).forEach(n => { if (n.children) leaves(n.children, out); else if (n.run && n.title) out.push(n); }); return out; }
    function listObjs() {
        const sel = (typeof selectedIndices !== 'undefined') ? [...selectedIndices] : [];
        if (!sel.length) { if (window.SC_enterSelectMode) window.SC_enterSelectMode('LIST: SELECT objects (tap, or drag a window), then type LIST again'); else cmdPrompt.innerText = 'LIST: select objects first'; return; }
        const u = ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm', P = (typeof PRECISION === 'number' ? PRECISION : 3), f = v => (+v).toFixed(P), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const pt = q => 'E ' + f(q.e) + '  N ' + f(q.n) + (q.z ? '  Z ' + f(q.z) : '');
        let out = '';
        sel.slice(0, 25).forEach(i => {
            const e = entities[i]; if (!e) return; let r = '<b>' + esc(String(e.type).toUpperCase()) + '</b>  Layer: ' + esc(e.layer || '0') + '<br>';
            if (e.type === 'line') { const L = Math.hypot(e.p2.e - e.p1.e, e.p2.n - e.p1.n); r += 'From ' + pt(e.p1) + '<br>To ' + pt(e.p2) + '<br>Length ' + f(L) + ' ' + u + '  Angle ' + f(Math.atan2(e.p2.n - e.p1.n, e.p2.e - e.p1.e) * 180 / Math.PI) + '\u00b0'; }
            else if (e.type === 'circle') r += 'Center ' + pt(e.center) + '<br>Radius ' + f(e.radius) + ' ' + u + '<br>Circumference ' + f(2 * Math.PI * e.radius) + ' ' + u + '<br>Area ' + f(Math.PI * e.radius * e.radius) + ' ' + u + '\u00b2';
            else if (e.type === 'arc') r += 'Center ' + pt(e.center) + '<br>Radius ' + f(e.radius) + ' ' + u;
            else if (e.type === 'point') r += (e.id ? 'ID ' + esc(e.id) + '<br>' : '') + pt(e);
            else if (e.type === 'text') r += 'Text: ' + esc(e.text) + '<br>At ' + pt(e) + '  Height ' + f(e.h || 0) + ' ' + u;
            else if (e.pts) { let L = 0; for (let k = 1; k < e.pts.length; k++) L += Math.hypot(e.pts[k].e - e.pts[k - 1].e, e.pts[k].n - e.pts[k - 1].n); if (e.closed && e.pts.length > 2) L += Math.hypot(e.pts[0].e - e.pts[e.pts.length - 1].e, e.pts[0].n - e.pts[e.pts.length - 1].n); r += e.pts.length + (e.pts.length === 1 ? ' vertex' : ' vertices') + '' + (e.closed ? ', closed' : '') + '<br>Length ' + f(L) + ' ' + u; if (e.closed && window.SC_shoe) r += '<br>Area ' + f(window.SC_shoe(e.pts).a) + ' ' + u + '\u00b2'; }
            out += r + '<hr>';
        });
        if (sel.length > 25) out += '+ ' + (sel.length - 25) + ' more';
        showCalcOutput('LIST (' + sel.length + ')', out);
    }
    function runTyped(v) {
        const tree = window.SC_cmdTree ? window.SC_cmdTree() : [];
        let L = leaves(tree, []), q = v.toLowerCase().replace(/\s+/g, ' ');
        // coordinate typed while a command waits for a point: "E,N" or "E N"
        const m = q.match(/^(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)(?:[ ,]+(-?\d+(?:\.\d+)?))?$/);
        if (m && typeof toolHandlers !== 'undefined' && typeof activeTool !== 'undefined' && toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan') {
            toolHandlers.get(activeTool)({ e: +m[1], n: +m[2], z: m[3] !== undefined ? +m[3] : (activeTool === "dist3d" ? undefined : 0) }); try { render(); } catch (_) { } return;
        }
        // AutoCAD direct distance: a single number while a command waits for a next point goes that far from the last point toward the cursor (ORTHO snaps the direction).
        const dm = q.match(/^\+?(\d+(?:\.\d+)?)$/);
        if (dm && typeof toolHandlers !== 'undefined' && typeof activeTool !== 'undefined' && toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan' && typeof stepPoints !== 'undefined' && stepPoints.length >= 1 && typeof cursorWorld !== 'undefined' && cursorWorld) {
            const b = stepPoints[stepPoints.length - 1];
            let w = { e: cursorWorld.e, n: cursorWorld.n, z: b.z || 0 };
            if (window.SC_orthoApply) w = window.SC_orthoApply(w);
            const de = w.e - b.e, dn = w.n - b.n, L0 = Math.hypot(de, dn);
            if (SC_tol.above(L0, SC_tol.M.POINT)) { const d = +dm[1]; toolHandlers.get(activeTool)({ e: b.e + de / L0 * d, n: b.n + dn / L0 * d, z: b.z || 0 }); try { render(); } catch (_) { } return; }
            cmdPrompt.innerText = 'Move the cursor in the direction first, then type the distance.'; return;
        }
        if (/[\u0600-\u06FF]/.test(v)) { const ah = window.SC_cmdArSearch ? SC_cmdArSearch(v) : []; if (!ah.length) { cmdPrompt.innerText = 'No match / \u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C'; return; } try { cmdPrompt.innerText = 'COMMAND: ' + ah[0].title; ah[0].run(); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + ah[0].title; } return; }
        const norm = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (AL[norm(q)]) q = AL[norm(q)]; /* v3497: aliases to commands this app does not have (donut / ellipse / xline / multiline / align). They were removed from AL; without this line the loose 'includes' match below sent 'do' to UNDO and 'el'/'al' to OFFSET - a wrong command is worse than Unknown. */ if (/^(do|el|xl|ml|al)$/.test(norm(q))) { if (window.cmdPrompt || typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = 'Unknown command: ' + v; return; }
        {
            const nq = norm(q), FN = { 'esc': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'escape': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'cancel': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'finish': () => { if (toolHandlers.has(activeTool + '_finish')) finishActiveCommand(); else { setPanMode(); } }, 'done': () => { if (toolHandlers.has(activeTool + '_finish')) finishActiveCommand(); else { setPanMode(); } }, 'zoom': () => zoomExtents(), 'zoom e': () => zoomExtents(), 'zoom extents': () => zoomExtents(), 'zoom all': () => zoomExtents(), 'z': () => zoomExtents(), 'regen': () => render(), 'redraw': () => render(), 'ortho': () => window.SC_orthoToggle && window.SC_orthoToggle(), 'save': () => { if (window.SC_saveToDevice) window.SC_saveToDevice(); else if (window.SC_saveAs) window.SC_saveAs(); }, 'qsave': () => { if (window.SC_saveToDevice) window.SC_saveToDevice(); else if (window.SC_saveAs) window.SC_saveAs(); }, /* v273 (tester 2, Main 09:34): DXF, PDF and SAVE typed in the command line. Same path as the Export modal / Save As dialog -
   no second exporter. DXF runs the very function the Export modal's AutoCAD button runs; PDF opens the Save As dialog,
   which is where the PDF format lives; SAVE opens Save As (the .scad project). */
            'dxf': () => { try { window.SC_saPreset = { scope: 'all', fmt: 'dxf' }; openDynamicModal('export'); } catch (e) { cmdPrompt.innerText = 'DXF export failed'; } },
            'pdf': () => { try { window.SC_saPreset = { scope: 'all', fmt: 'pdf' }; openDynamicModal('export'); } catch (e) { cmdPrompt.innerText = 'PDF export failed'; } }, 'saveas': () => window.SC_saveAs && window.SC_saveAs(), 'osnap': () => { toggleDropdown('dropSnap'); cmdPrompt.innerText = 'OSNAP: choose snap modes'; }, 'list': () => listObjs() };
            const T2 = { 'pline': 'polyline', 'rectang': 'rectangle', 'rectangle': 'rectangle', 'erase': 'delete item', 'move': 'move item', 'trim': 'trim line', 'extend': 'extend line', 'dtext': 'text', 'mtext': 'text', 'layer': 'layers & selection', 'layers': 'layers & selection', 'units': 'precision', 'divide': 'divide line' };
            if (FN[nq]) { try { cmdPrompt.innerText = 'COMMAND: ' + v.toUpperCase(); FN[nq](); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + v.toUpperCase(); } return; }
            if (T2[nq]) q = T2[nq];
        }
        if (/^(id|id point|idpoint|idp)$/.test(norm(q).replace(/^id ?point$/, 'idpoint').replace(/^id$/, 'idpoint').replace(/^idp$/, 'idpoint'))) { try { cmdPrompt.innerText = 'COMMAND: ID POINT'; activateTool('idPoint'); } catch (e) { cmdPrompt.innerText = 'Command failed: ID POINT'; } return; }
        let best = L.find(c => norm(c.title) === norm(q)) || L.find(c => norm(c.title).split(' ')[0] === norm(q)) || L.find(c => norm(c.title).startsWith(norm(q))) || L.find(c => norm(c.title).includes(norm(q)));
        if (!best) { if (window.cmdPrompt || typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = 'Unknown command: ' + v; return; }
        try { cmdPrompt.innerText = 'COMMAND: ' + best.title; best.run(); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + best.title; }
    }
    function sync() {
        const s = st(), cur = s.current; let open = get().filter(n => s.list[n]);
        if (cur && s.list[cur] && !open.includes(cur)) open.push(cur);
        if (JSON.stringify(open) !== JSON.stringify(get())) put(open);
        const ph = !(cur && s.list[cur]); // v151: no saved name yet -> show a tab for the drawing that is open now
        const sig = open.join('\u0001') + '|' + cur + '|' + ph;
        if (sig !== tabs.__sig) {
            tabs.__sig = sig;
            tabs.innerHTML = (ph ? '<div class="t on" data-n=""><span class="n">Untitled</span></div>' : '') + open.map(n => '<div class="t' + (n === cur ? ' on' : '') + '" data-n="' + esc(n) + '"><span class="x" data-x="1">\u2715</span><span class="n">' + esc(n) + '</span></div>').join('') + '<div class="p" data-p="1">+</div>';
            tabs.querySelectorAll('.t').forEach(t => {
                const n = t.dataset.n; if (!n) { t.onclick = null; return; }
                const xEl = t.querySelector('.x');
                /* v3559 (owner order): the close mark answers on its own drawn glyph only. Its 20 px box used to
                   swallow the left part of the tab, so a tap there closed the drawing instead of switching to it.
                   Nothing moves and nothing changes size: the box stops taking the touch (pointer-events none) and the
                   tap is measured against the glyph's own rect, the text range inside that box. */
                if (xEl) xEl.style.pointerEvents = 'none';
                t.onclick = e => {
                    let inX = false;
                    if (xEl) { try { const rg = document.createRange(); rg.selectNodeContents(xEl); const q = rg.getBoundingClientRect(); inX = e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom; } catch (_) { inX = false; } }
                    if (inX) { closeAsk(n); return; }
                    if (n !== st().current) { dwg().openDrawing(n); setTimeout(sync, 50); }
                };
            });
            const p = tabs.querySelector('.p'); if (p) p.onclick = newTab;
            const on = tabs.querySelector('.t.on'); if (on) on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        }
        const t = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
        let show = t;
        if (t) {
            const ar = window.SC_arPrompt ? SC_arPrompt(t) : '';
            const isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
            // v263e (Main 23:52): in the Arabic UI the command bar shows the Arabic sentence alone, never the English line
            if (isAr && ar) { show = ar; pr.removeAttribute('data-ar'); pr.dir = 'rtl'; pr.style.textAlign = 'right'; }
            else { show = t; pr.dir = ''; pr.style.textAlign = ''; if (ar) pr.setAttribute('data-ar', ar); else pr.removeAttribute('data-ar'); }
        }
        if (pr.textContent !== show) pr.textContent = show;
    }
    function closeAsk(n) {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg sc-noar'; d.style.zIndex = 100001;
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = n; t.style.paddingLeft = '30px';
        const box = document.createElement('div'); box.className = 'sc-hm-dbox'; const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap';
        const mk = (txt, cls, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn' + (cls ? ' ' + cls : ''); b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn && fn(); }; return b; };
        // Cancel stays FIRST in the DOM: the Back button clicks the first button of a dialog
        bar.style.display = 'flex'; bar.style.flexDirection = 'column';
        const bc = mk('Cancel', '', null), bn = mk("Don't save", '', () => closeTab(n, true)), bs = mk('Save', '', () => closeTab(n, false));
        bs.style.order = 1; bn.style.order = 2; bc.style.order = 3;
        bar.append(bc, bn, bs);
        const x = document.createElement('button'); x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close'); x.style.cssText = 'position:absolute;left:6px;top:6px;width:28px;height:28px;border:0;background:transparent;color:#c9d1d9;font-size:16px;line-height:1;padding:0;cursor:pointer;'; x.onclick = () => d.remove();
        box.style.position = 'relative'; box.append(x, t, bar); d.appendChild(box); document.body.appendChild(d);
    }
    function closeTab(n, discard) {
        const open = get().filter(x => x !== n), s = st();
        if (open.length === 0) { cmdPrompt.innerText = 'This is the last open drawing'; return; }
        if (s.current === n) {
            const nx = open[open.length - 1];
            if (discard) { const s2 = st(); s2.current = nx; dwg().saveStore(s2); } 
            put(open); dwg().openDrawing(nx);
        } else put(open);
        tabs.__sig = ''; sync();
    }
    async function newTab() {
        const nm = await (window.SC_ask ? SC_ask('New drawing name:', 'Drawing ' + (Object.keys(st().list).length + 1)) : null);
        if (!nm) return;
        dwg().newBoard(nm); tabs.__sig = ''; sync();
    }
    function propBtns() {
        if (document.getElementById('scPropBtns')) return;
        const zb = [...document.querySelectorAll('button')].find(b => /Zoom\s*All/i.test(b.textContent) && b.getBoundingClientRect().top < 220);
        const top = zb ? Math.round(zb.getBoundingClientRect().bottom + 8) : 140;
        const w = document.createElement('div'); w.id = 'scPropBtns';
        w.style.cssText = 'position:fixed;right:0;top:134px;width:50px;z-index:35;display:flex;flex-direction:column;gap:4px;';
        const IC = {
            scBtnColor: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 10 L10 1 A9 9 0 0 1 18.5 7.2Z" fill="#e53935"/><path d="M10 10 L18.5 7.2 A9 9 0 0 1 15.3 17Z" fill="#fdd835"/><path d="M10 10 L15.3 17 A9 9 0 0 1 4.7 17Z" fill="#43a047"/><path d="M10 10 L4.7 17 A9 9 0 0 1 1.5 7.2Z" fill="#1e88e5"/><path d="M10 10 L1.5 7.2 A9 9 0 0 1 10 1Z" fill="#8e24aa"/></svg>',
            scBtnSize: '<svg width="22" height="20" viewBox="0 0 22 20"><text x="1" y="16" font-size="15" font-weight="bold" font-family="sans-serif" fill="#1f2a37">A</text><text x="12" y="16" font-size="9" font-weight="bold" font-family="sans-serif" fill="#1f2a37">a</text><path d="M20 3v5M18.2 5l1.8-2.5L21.8 5" stroke="#d81b60" stroke-width="1.6" fill="none"/></svg>',
            scBtnText: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 3h14M10 3v13M7 16h6" stroke="#1f2a37" stroke-width="2.2" fill="none"/><path d="M16.5 11l2 2-4 4-2.6.6.6-2.6z" fill="#fb8c00"/></svg>' };
        const mk = (id, txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;line-height:1.05;gap:1px">' + IC[id] + '<span class="sc-pb-lb">' + txt + '</span></span>'; b.style.cssText = 'height:40px;width:54px;background:#dfe6ee;border:1px solid #9fb0c3;border-radius:8px;color:#1f2a37;font-size:12.1px;font-weight:600;padding:0;'; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
        const need = () => { const n = (typeof selectedIndices !== 'undefined') ? selectedIndices.size : 0; if (!n) { try { cmdPrompt.innerText = 'Select an element first'; } catch (_) { } return false; } return true; };
        w.append(mk('scBtnColor', 'Color', () => { if (need() && window.SC_selDialogs) SC_selDialogs.color(); }), mk('scBtnSize', 'Size', () => { if (need() && window.SC_selDialogs) SC_selDialogs.size(); }), mk('scBtnText', 'Text', () => { const L = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []); const c = L.find(x => /^Text \(Arabic/i.test(x.title)) || L.find(x => /^Text/i.test(x.title)); if (c) { try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } } }));
        // v283 (Main 01:55): these three keep their English label with the Arabic line under it, like the dock tabs
        try { [['scBtnColor', 'Color'], ['scBtnSize', 'Size'], ['scBtnText', 'Text']].forEach(([id, en]) => { const b = w.querySelector('#' + id); if (!b) return; const sp = b.querySelector('.sc-pb-lb') || b; /* v286 (review): the LABEL span only - span:last-child matched the wrapper and setting its textContent wiped the A/a SVG */ sp.setAttribute('data-no-i18n', '1'); if ((sp.textContent || '').trim() !== en) sp.textContent = en; const a = (window.SC_arLabel && window.SC_arLabel(en)) || ''; if (a) sp.setAttribute('data-ar', a); }); } catch (_) {}
        ['touchstart', 'touchend', 'mousedown', 'click', 'pointerdown'].forEach(ev => w.addEventListener(ev, e => e.stopPropagation()));
        document.body.appendChild(w);
    }
    function colStyle() {
        try { if (!KB.locked) { const pp = document.getElementById('scPrompt'); if (pp && pp.getBoundingClientRect().width > 0) KB.pt = Math.round(pp.getBoundingClientRect().top); } } catch (_) { }
        const W = document.documentElement.clientWidth || innerWidth, CW = 50, X = W - CW;
        const els = [...document.querySelectorAll('#tbSelect,#tbPan,.sc-dk,.fab-btn')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left > W - 90 && r.top > 120 + (window.SC_dy || 0) && getComputedStyle(e).position !== 'relative'; }); // v274 (Main 13:29): an in-flow (relative) button, e.g. ID POINT / DIST inside the landscape rail, must never get left = W-50 (that formula is for fixed buttons only; it pushed them to W+76)
        els.forEach(e => {
            const r = e.getBoundingClientRect();
            if (Math.abs(r.left - X) > 0.5 || Math.abs(r.width - CW) > 0.5) { ['left', 'width', 'min-width', 'max-width'].forEach(p => e.style.setProperty(p, p === 'left' ? X + 'px' : CW + 'px', 'important')); e.style.setProperty('right', 'auto', 'important'); e.style.setProperty('padding-left', '0', 'important'); e.style.setProperty('padding-right', '0', 'important'); }
            const tx = e.textContent.trim();
            if (/^ID POINT/i.test(tx) || /^DIST/i.test(tx)) { const pt = /^ID/i.test(tx); e.style.setProperty('background', pt ? '#15261d' : '#16223a', 'important'); e.style.setProperty('border', '1px solid ' + (pt ? '#2e7d4f' : '#2f5fa8'), 'important'); e.style.setProperty('color', '#e6edf3', 'important'); e.style.setProperty('line-height', '1', 'important'); const sv = e.querySelector('svg'); if (sv) { sv.style.setProperty('width', '20px', 'important'); sv.style.setProperty('height', '20px', 'important'); } }
            if (/GPS\s*Options/i.test(tx) && !e.dataset.gpsIc) {
                e.dataset.gpsIc = '1'; e.style.setProperty('background', '#2b3748', 'important'); e.style.setProperty('border', '1px solid #4a5d75', 'important'); e.style.setProperty('color', '#e6edf3', 'important');
                const svg = '<svg width="24" height="24" viewBox="0 0 24 24" style="display:block;margin:0 auto"><circle cx="12" cy="12" r="6.5" fill="none" stroke="#4fc3f7" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="#4fc3f7"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="#4fc3f7" stroke-width="2"/></svg>';
                const ic = e.querySelector('svg, .sc-dk-ic, .ic, span, i'); if (ic && ic.tagName.toLowerCase() === 'svg') ic.outerHTML = svg; else if (ic) ic.innerHTML = svg; else e.insertAdjacentHTML('afterbegin', svg);
            }
        });
        const pb = document.getElementById('scPropBtns'); if (pb) { /* v167: TOP-RIGHT, under the GRID/ZOOM readout and the toolbar row; landscape sits left of the tool column */ const land = innerWidth > innerHeight; const tbs = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && !pb.contains(x) && /^(Zoom All|Undo|Redo|Redraw|Snap|GPS:)/.test((x.innerText || '').trim())); const off = document.documentElement.classList.contains('sc-qt-off'); const topN = land ? 50 : (tbs.length ? Math.round(Math.max.apply(null, tbs.map(x => x.getBoundingClientRect().bottom))) : (off ? 84 : 128)) + 4; const cols = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && !pb.contains(x) && getComputedStyle(x).position === 'fixed' && x.getBoundingClientRect().left > innerWidth - 70 && x.getBoundingClientRect().top > topN - 2 && x.getBoundingClientRect().height > 24); const colTop = cols.length ? Math.min.apply(null, cols.map(x => x.getBoundingClientRect().top)) : 1e4; let bh = 34, gp = 4; let side = false; if (!land) { const room = colTop - 4 - topN; if (room < 3 * 44 + 2 * 2) { /* v273 (Main 09:29): the three buttons are 44 high now, so on a short screen they no longer fit above the tool column. They are MOVED into their own column on the left of it (never hidden, never shrunk): the tool column keeps x W-50, this group takes W-104, and the command strip stops at W-116. */ side = true; gp = 4; bh = 44; } else if (room < 3 * bh + 2 * gp) { gp = 2; bh = Math.max(24, Math.floor((room - 2 * gp) / 3)); } } const ro = [...document.querySelectorAll('div,span')].filter(x => !pb.contains(x) && x.children.length === 0 && /^GRID:/.test((x.textContent || '').trim()) && x.getClientRects().length).map(x => x.parentElement && /ZOOM/.test(x.parentElement.textContent) && x.parentElement.children.length < 4 ? x.parentElement : x); const roB = ro.length ? Math.round(Math.max.apply(null, ro.map(x => x.getBoundingClientRect().bottom))) + 3 : 0; const topF = (!land && off) ? Math.max(topN, roB) : topN; const tp = (side ? Math.round(colTop) : topF) + 'px'; const pbW = parseInt(window.SC_propColW || '50', 10) || 50; const pbEdge = (side && (innerWidth - 104 - pbW) < innerWidth / 2); /* v286 (Main 03:58): at 240/268 the 104 px offset put this group over the MIDDLE of the canvas, so a tap on the drawing hit #scBtnText and armed the Text tool instead of selecting the element. Below 308 px the group sits on the left edge instead; 390/320 keep their exact position (320 left edge 166 > centre 160). */ [['left', pbEdge ? '0' : 'auto'], ['right', land ? '62px' : (pbEdge ? 'auto' : (side ? '104px' : '0'))], ['top', tp], ['bottom', 'auto'], ['width', (window.SC_propColW || '50px')], ['flex-direction', 'column'], ['gap', gp + 'px']].forEach(a => { if (pb.style.getPropertyValue(a[0]) !== a[1]) pb.style.setProperty(a[0], a[1], 'important'); }); pb.querySelectorAll('button').forEach(b => { if (b.style.width !== (window.SC_propColW || '50px')) b.style.setProperty('width', (window.SC_propColW || '50px'), 'important'); if (b.style.height !== bh + 'px') b.style.setProperty('height', bh + 'px', 'important'); }); }
        const qm = document.getElementById('scQuickMenu'); if (qm) qm.style.setProperty('right', '56px', 'important');
    }
    // Keyboard: the Android WebView shrinks the page (adjustResize), which pushes every fixed button up. While the command box has focus
    // the page keeps its old height (frozen innerHeight, body frame of the old height) and only the command bar and the suggestion list lift above the keyboard.
    const KB = { H0: 0, locked: false, desc: null, vdesc: null };
    function realIH() { return KB.desc && KB.desc.get ? KB.desc.get.call(window) : window.innerHeight; }
    function kbLock() {
        if (KB.locked || !KB.H0) return;
        KB.locked = true; const H0 = KB.H0;
        KB.desc = Object.getOwnPropertyDescriptor(window, 'innerHeight') || null; KB.keep = KB.desc;
        try { Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => H0 }); } catch (_) { }
        try { if (window.visualViewport) { KB.vdesc = Object.getOwnPropertyDescriptor(window.visualViewport, 'height') || null; Object.defineProperty(window.visualViewport, 'height', { configurable: true, get: () => H0 }); } } catch (_) { }
        try { const pp = document.getElementById('scPrompt'); if (pp) { KB.sst = document.body.style.getPropertyValue('--sc-side-top'); document.body.style.setProperty('--sc-side-top', (KB.pt != null ? KB.pt : Math.round(pp.getBoundingClientRect().top)) + 'px'); } } catch (_) { }
        const b = document.body.style; KB.bs = [b.position, b.top, b.left, b.width, b.height, b.transform, b.overflow].join('|');
        b.position = 'absolute'; b.top = '0'; b.left = '0'; b.width = '100%'; b.height = H0 + 'px'; b.transform = 'translateZ(0)'; b.overflow = 'visible';
    }
    function kbUnlock() {
        if (!KB.locked) return; KB.locked = false;
        try { if (KB.keep) Object.defineProperty(window, 'innerHeight', KB.keep); else delete window.innerHeight; } catch (_) { }
        try { if (window.visualViewport) { if (KB.vdesc) Object.defineProperty(window.visualViewport, 'height', KB.vdesc); else delete window.visualViewport.height; } } catch (_) { }
        try { if (KB.sst) document.body.style.setProperty('--sc-side-top', KB.sst); else document.body.style.removeProperty('--sc-side-top'); } catch (_) { }
        const b = document.body.style, s = (KB.bs || '||||||').split('|'); b.position = s[0]; b.top = s[1]; b.left = s[2]; b.width = s[3]; b.height = s[4]; b.transform = s[5]; b.overflow = s[6];
        try { document.body.style.removeProperty('--sc-kb'); document.body.classList.remove('sc-kb-up'); } catch (e) { }
        const B = document.getElementById('scCmdBar'), S = document.getElementById('scCmdSug'); if (B) { B.style.bottom = '0px'; B.style.zIndex = ''; } if (S) S.style.bottom = '78px';
        try { render(); } catch (e) { }
    }
    function kbPlace() {
        if (!KB.locked) return;
        /* the ad band sits under the command bar, so the stack only has to climb by (keyboard height - ad height): the
           command line ends exactly at the keyboard's top edge and nothing climbs over the right-hand button column. */
        const _kbH = Math.max(0, KB.H0 - realIH());
        const _ad = (function () { try { const a = document.getElementById('scAdSlot'); const r = a ? a.getBoundingClientRect() : null; return r && r.height > 2 ? r.height : 0; } catch (e) { return 0; } })();
        const lift = Math.max(0, _kbH - _ad), B = document.getElementById('scCmdBar'), S = document.getElementById('scCmdSug');
        /* v3568 (owner 21 Dec, photo 1511): the keyboard covered the whole bottom band - the command line AND the ZOOM/GRID
           note. The lift is now one variable the whole bottom stack reads (command bar, drawing-name row, ad band) and the
           canvas note reads its own place from the ad band's rect, so it lifts with the same number. Written as a transform
           so it never fights a layout pass that writes bottom. */
        try { document.body.style.setProperty('--sc-kb', lift + 'px'); document.body.classList.toggle('sc-kb-up', lift > 0); } catch (e) { }
        if (B) { B.style.zIndex = '99990'; } if (S) S.style.bottom = (78 + lift) + 'px';
        /* the ZOOM/GRID note is painted on the canvas from the ad band's live rect, so the board has to be redrawn once
           for it to take its new place above the keyboard. */
        try { render(); } catch (e) { }
    }
    function kbWatch() {
        KB.H0 = window.innerHeight;
        const inCmd = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#scCmdBar')); };
        window.addEventListener('resize', () => {
            const h = realIH();
            if (!KB.locked) { if (!inCmd()) KB.H0 = h; else if (h < KB.H0 - 100) { kbLock(); kbPlace(); } }
            else if (h >= KB.H0 - 60 || !inCmd()) { kbUnlock(); }
            else kbPlace();
        }, true);
        document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('#scCmdBar')) { if (!KB.locked && window.innerHeight < KB.H0 - 100) { kbLock(); kbPlace(); } } });
        document.addEventListener('focusout', e => { if (KB.locked && e.target.closest && e.target.closest('#scCmdBar')) setTimeout(() => { if (!inCmd()) kbUnlock(); }, 120); });
        window.__scKb = KB;
        try {
            const st = document.createElement('style'); st.id = 'scKbCss';
            st.textContent = 'body.sc-kb-up #scCmdBar,body.sc-kb-up #scDwgTabs,body.sc-kb-up #scAdSlot{transform:translateY(calc(-1 * var(--sc-kb, 0px))) !important}';
            document.head.appendChild(st);
        } catch (e) { }
    }
    function init() { if (!window.SC_dwg || !document.body) { setTimeout(init, 400); return; } build(); propBtns(); kbWatch(); sync(); colStyle(); setInterval(() => { sync(); colStyle(); }, 400); window.SC_bottomBars = 74; }
    setTimeout(init, 1500);
})();
