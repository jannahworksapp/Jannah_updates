// JannahCAD v193 - text always fits its button. When the phone's font size is larger than normal (Android "Font size" 130 %),
// labels used to spill out of their buttons or hide behind the next one. This shrinks ONLY the text of an overflowing label
// (never below 62 %), nowrap, so layout stays the same on every phone. Runs on load, resize, menu open; throttled; no work when nothing overflows.
(function () {
    const SEL = 'button, .fab-btn, [role=button], .sc-hm-title, #scCoordBar, #scCoord, #coordDisplay, #snapStatus, #scZoneChip, .sc-hm-tabs > *, #scGridInfo';
    let pend = false, busy = false, mo = null;
    const kids = el => [el].concat(Array.prototype.slice.call(el.querySelectorAll('*')));
    // real overflow = visible content (icon or text) leaves the button box. scrollWidth is NOT used: decorative ::after / ripple layers inflate it.
    function over(el) {
        const b = el.getBoundingClientRect();
        if (Array.prototype.some.call(el.childNodes, c => c.nodeType === 3 && c.textContent.trim()) && el.scrollWidth > el.clientWidth + 1) return true; // own text overflows
        const list = el.children.length ? Array.prototype.slice.call(el.querySelectorAll('*')) : [el];
        for (let i = 0; i < list.length; i++) {
            const n = list[i]; if (n === el) { if (el.children.length) continue; if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) return true; continue; }
            if (n.closest && n.closest('svg') && n.tagName !== 'svg') continue;
            const hasTxt = Array.prototype.some.call(n.childNodes, c => c.nodeType === 3 && c.textContent.trim()), isIc = n.tagName === 'svg' || n.tagName === 'IMG';
            if (!hasTxt && !isIc) continue;
            const r = n.getBoundingClientRect(); if (r.width < 1) continue;
            let w = r.right, l = r.left; if (hasTxt) { try { const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (q.width) { w = q.right; l = q.left; } } catch (e) {} }
            if (w > b.right + 1 || l < b.left - 1 || r.bottom > b.bottom + 2 || r.top < b.top - 2) return true;
        }
        return false;
    }
    function shown(el) { const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; }
    function fit(el) {
        if (!shown(el)) return;
        if (el.id === 'coordDisplay') return; // v274: core.js SC_fitCoord owns the readout (one deterministic size, never below 8px)
        if (window.innerWidth <= 420 && el.closest && el.closest('#scTopbar') && el.querySelector && el.querySelector('.sc-tb-lb')) { el.querySelectorAll('.sc-tb-lb').forEach(l => { if (l.dataset.fitLb !== '1') l.style.removeProperty('font-size'); }); return; } // v274: SC_fitBars (dock.js) sets one label size for the whole bar
        if (el.closest && el.closest('#scDock')) return;
 // v273 (Main 09:36): dock labels wrap to two lines - dockFit() owns them
        const text = (el.innerText || '').trim(); if (!text) return;
        const ow = el.dataset.fitW, nw = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
        if (el.dataset.fitK === '1.00' && ow === nw && !over(el)) return; // already fitted at this size
        // v262 (Main 17:46): a label shrunk once (during layout) never grew back. When it fits at its own size, restore it.
        if (el.dataset.fitK && el.dataset.fitK !== '1.00' && ow === nw && !over(el)) { kids(el).forEach(n => { if (n.dataset && n.dataset.fitO !== undefined) { n.style.removeProperty('white-space'); n.style.removeProperty('letter-spacing'); n.style.removeProperty('font-size'); if (n.dataset.fitO) n.style.fontSize = n.dataset.fitO; delete n.dataset.fitO; } }); el.style.removeProperty('gap'); delete el.dataset.fitK; return; }
        // restore, then measure
        if (el.dataset.fitK) { kids(el).forEach(n => { if (n.dataset && n.dataset.fitO !== undefined) { n.style.removeProperty('white-space'); n.style.removeProperty('letter-spacing'); n.style.removeProperty('font-size'); if (n.dataset.fitO) n.style.fontSize = n.dataset.fitO; delete n.dataset.fitO; } }); el.querySelectorAll('svg,img').forEach(n => { if (n.dataset.fitIw !== undefined) { n.style.removeProperty('width'); n.style.removeProperty('height'); if (n.dataset.fitIw) n.style.width = n.dataset.fitIw; if (n.dataset.fitIh) n.style.height = n.dataset.fitIh; delete n.dataset.fitIw; delete n.dataset.fitIh; } }); delete el.dataset.fitK; }
        if (!over(el)) { if (el.dataset.fitW !== nw) el.dataset.fitW = nw; return; }
        const ns = kids(el).filter(n => n.nodeType === 1 && (n === el || (n.childNodes.length && Array.prototype.some.call(n.childNodes, c => c.nodeType === 3 && c.textContent.trim()))));
        /* v3420: on the four right-column buttons the button's own font-size belongs to CSS (7.5 px, b5.js:605). The shrink loop
           wrote 3 px on it while the format pass wrote 7.5 px, so the button's line box flipped every 250 ms and the b inside it
           jumped 2.47 px. The b keeps its shrink (5.2 px, what the screen shows today); only the button itself is left to CSS. */
        const nsBtn = (el.closest && el.closest('#scRight')) ? ns.filter(n => n !== el) : ns;
        const base = nsBtn.map(n => { const f = parseFloat(getComputedStyle(n).fontSize) || 12; if (n.dataset.fitO === undefined) n.dataset.fitO = n.style.fontSize || ''; return f; });
        const inDlg0 = !!(el.closest && el.closest('#universalModal,.sc-hm-dlg,.sc-hm-plus'));
        nsBtn.forEach(n => { if (n.dataset.fitN === undefined) n.dataset.fitN = '1'; n.style.setProperty('white-space', inDlg0 ? 'normal' : 'nowrap', 'important'); }); // v286 (Main 04:00): a dialog button wraps to two lines before anything shrinks
        const ic = Array.prototype.slice.call(el.querySelectorAll('svg,img')).map(n => { const r = n.getBoundingClientRect(); if (n.dataset.fitIw === undefined) { n.dataset.fitIw = n.style.width; n.dataset.fitIh = n.style.height; } return [n, r.width, r.height]; });
        let k = 1;
        let kMin = (el.id === 'coordDisplay') ? Math.min(1, Math.max(0.4, 8 / Math.max(8, base[0] || 8))) : 0.4;
        // v286 (Main 04:00): a button inside a dialog never goes below 10 px. With the phone's font size at 130 % the base
        // is 15.6 px and the old 0.4 floor produced 6.24 px ("Text Options..." in Import at 268). The label wraps to two
        // lines instead, and only if 10 px still does not fit is a break inside a word allowed - never a smaller font.
        const inDlg = inDlg0;
        if (inDlg) { const bmax = Math.max.apply(null, base.concat([8])); kMin = Math.max(kMin, Math.min(1, 10 / bmax)); }
        if (el.classList && el.classList.contains('sc-hm-title')) kMin = Math.min(1, Math.max(0.4, 8 / Math.max(8, Math.min.apply(null, base.concat([99]))))); // v274 (Main 18:19): the home title never goes below 8px (it was 6px / 4.8px at 240) // v274: the coordinate readout never goes below 8px
        while (over(el) && k > kMin) { k = Math.max(kMin, k - 0.06); nsBtn.forEach((n, i) => { n.style.setProperty('font-size', (base[i] * k).toFixed(2) + 'px', 'important'); }); if (k < 0.7) el.style.setProperty('gap', '3px', 'important'); if (k < 0.9) ic.forEach(a => { const f = Math.max(0.35, k * 0.8); a[0].style.setProperty('width', (a[1] * f).toFixed(1) + 'px', 'important'); a[0].style.setProperty('height', (a[2] * f).toFixed(1) + 'px', 'important'); }); }
        if (over(el) && el.scrollWidth > el.clientWidth + 1) nsBtn.forEach(n => n.style.setProperty('letter-spacing', '-0.4px', 'important'));
        if (inDlg && over(el)) {
            // v286 (Main 04:00): still too narrow at 10 px - the button takes its own full-width line in the wrapping row
            // instead of breaking a word or shrinking the font further.
            el.style.setProperty('flex', '1 1 auto', 'important');
            el.style.setProperty('min-width', 'min(100%,max-content)', 'important');
        }
        if (inDlg && over(el)) ns.forEach(n => n.style.setProperty('overflow-wrap', 'anywhere', 'important'));
        el.dataset.fitK = k.toFixed(2); el.dataset.fitW = Math.round(el.clientWidth) + 'x' + Math.round(el.clientHeight) + '@' + text.length;
    }
    // v273 (Main 09:36): the dock's own pass. The label wraps (two lines allowed), and only when two lines still do not
    // fit the button does the text shrink (268/300: "GPS Options" needs 72 px inside 48). Never below 55 %.
    function dockFit() {
        document.querySelectorAll('#scDock .sc-dk').forEach(function (b) {
            try {
                if (!shown(b)) return;
                var lb = b.querySelector('.sc-dk-lb') || b;
                if (window.innerWidth <= 420 && lb.classList && lb.classList.contains('sc-dk-lb')) { if (lb.dataset.fitLb !== '1') lb.style.removeProperty('font-size'); return; } // v274: one size per bar (SC_fitBars)
                if (lb.dataset.dkO === undefined) lb.dataset.dkO = getComputedStyle(lb).fontSize || '12px';
                var base = parseFloat(lb.dataset.dkO) || 12;
                var r = b.getBoundingClientRect();
                var fits = function () {
                    var g = document.createRange(); g.selectNodeContents(lb); var q = g.getBoundingClientRect();
                    return q.width <= r.width - 1 && q.height <= r.height - 1 && lb.scrollWidth <= lb.clientWidth + 1;
                };
                var k = 1;
                lb.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important');
                while (!fits() && k > 0.55) { k -= 0.05; lb.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important'); }
            } catch (e) { window.__dockFitErr = String(e); }
        });
    }
    // v273 (Main 09:43): the move hint (#scCmdBar .pr) was clamped at max-height 37px and clipped at 130/150% text
    // (63x37, 79x37, 145x37). It wraps to two lines and shrinks until the whole sentence is inside the bar.
    // v273 (Main 09:56): the only measure of "text is complete" is scrollWidth vs clientWidth of the label itself.
    // The column widens (50 -> up to 96 px) until the label fits, and only then shrinks, never below ~10.5 px.
    function prFit() {
        document.querySelectorAll('#scCmdBar .pr, #scPropBtns > button, #scOrthoPill').forEach(function (el) {
            try {
                if (!shown(el)) return;
                var sp = el.querySelector('span') || el;
                var isPr = !!(el.matches && el.matches('#scCmdBar .pr'));
                var base;
                if (isPr) { base = 11; } /* v3422: a saved base, never read back from the DOM: this pass must give the same result on every run, whatever the other writer left behind */
                else { el.style.removeProperty('font-size'); sp.style.removeProperty('font-size'); base = parseFloat(getComputedStyle(sp).fontSize) || 11; }
                var cut = function () { return sp.scrollWidth > sp.clientWidth + 1 || sp.scrollHeight > sp.clientHeight + 1; };
                var inCol = !!(el.closest && el.closest('#scPropBtns'));
                if (inCol) {
                    var lbl = (sp.querySelector && sp.querySelector('span')) || sp; /* v277: measure the label itself; the outer span fills the button, so measuring it made the column grow by itself (50 -> 96) */ var need = Math.ceil((lbl.scrollWidth + 10) / 2) * 2;
                    var W = Math.max(50, Math.min(96, need)); window.SC_propColW = W + 'px'; // tabs.js colStyle reads this so the two never disagree
                    var box = document.getElementById('scPropBtns');
                    if (box && box.style.getPropertyValue('width') !== W + 'px') {
                        box.style.setProperty('width', W + 'px', 'important'); box.style.setProperty('max-width', W + 'px', 'important');
                        document.querySelectorAll('#scPropBtns > button').forEach(function (b) { b.style.setProperty('width', W + 'px', 'important'); b.style.setProperty('max-width', W + 'px', 'important'); });
                    }
                } else if (el.id === 'scOrthoPill') {
                    el.style.setProperty('max-width', Math.min(window.innerWidth - 10, Math.ceil(sp.scrollWidth + 16)) + 'px', 'important');
                }
                var k = 1;
                var _fl = isPr ? 8 : 10.5; // v274 (Main 13:52): the move hint may go down to the 8 px floor so the whole sentence shows at 240 px
                /* v3422: write only what changes. A write that repeats the value on screen costs a style invalidation and buys nothing. */
                var wr = function (n, v) { if (n.style.getPropertyValue('font-size') !== v || n.style.getPropertyPriority('font-size') !== 'important') n.style.setProperty('font-size', v, 'important'); };
                if (isPr) {
                    /* v3422: the move hint has one owner, this pass. Its size is a function of the saved base (11 px), the
                       label's own box and its text - nothing else - so the same inputs always give the same size. When none
                       of the three changed since the last pass the cached size is written back, which is a no-op. */
                    var _key = (el.clientWidth | 0) + '|' + (sp.clientWidth | 0) + '|' + (sp.textContent || '') + '|' + innerWidth;
                    if (el.dataset.prKey === _key && el.dataset.prSz) { wr(el, el.dataset.prSz); if (sp !== el) wr(sp, el.dataset.prSz); return; }
                    wr(el, base + 'px'); if (sp !== el) wr(sp, base + 'px');
                    while (cut() && k > 0.4 && base * k > _fl) { k -= 0.05; wr(el, (base * k).toFixed(2) + 'px'); if (sp !== el) wr(sp, (base * k).toFixed(2) + 'px'); }
                    el.dataset.prKey = _key; el.dataset.prSz = (base * k).toFixed(2) + 'px';
                    return;
                }
                while (cut() && k > 0.4 && base * k > _fl) {
                    k -= 0.05;
                    wr(el, (base * k).toFixed(2) + 'px');
                    wr(sp, (base * k).toFixed(2) + 'px');
                }
            } catch (e) { window.__prFitErr = String(e); }
        });
    }
    // v277: the GPS quick button label ("GPS: OFF") is one nowrap line. It clipped at 240/268/360 (39 px of text in 34 px). Size by the measured width of the whole text: 9 px down to the 8 px floor, then tighter letter spacing; never wraps, never hidden.
    function gpsFit() {
        var lb = document.querySelector('#scFabGps .lb'), bt = document.getElementById('scFabGps');
        if (!lb || !bt || !bt.getBoundingClientRect().width || bt.dataset.n1) return; /* v312: railOneLine owns it at 260 px and narrower */
        var room = function () { return bt.getBoundingClientRect().width - 2; };
        var over = function () { return lb.scrollWidth > room() + 0.5 || lb.getBoundingClientRect().width > room() + 0.5 || lb.scrollWidth > lb.clientWidth + 0.5; };
        var fs = 9; lb.style.setProperty('letter-spacing', '0px', 'important'); lb.style.setProperty('max-width', room() + 'px', 'important'); lb.style.setProperty('font-size', fs + 'px', 'important');
        while (over() && fs > 8) { fs -= 0.25; lb.style.setProperty('font-size', fs + 'px', 'important'); }
        var ls = 0; while (over() && ls > -0.8) { ls -= 0.1; lb.style.setProperty('letter-spacing', ls.toFixed(2) + 'px', 'important'); }
    }
    // v308/v310 (Main 13:34, 13:45): a dock/fab/toolbar button keeps its label inside its own box at every width: the rail label shrinks (floor 9.5 px, v312),
    // then the icon (floor 12 px), until nothing leaves the button. A button whose text is already inside is never touched.
    // The Arabic line is a ::after of the label, so a label that has one is measured by its whole box, not by its text rectangles.
    function narrowContain() {
        document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scFabGps').forEach(function (b) {
            try {
                var dlb = b.matches('#scDock .sc-dk:not(.sc-qt)') ? b.querySelector('.sc-dk-lb') : null;
                if (b.dataset.n1) return; /* v312: railOneLine owns this button (one line, 10 px, never shrunk) */
                if (b.dataset.ncFit) { delete b.dataset.ncFit; b.style.removeProperty('--sc-fit-dock'); if (dlb) { var rv = getComputedStyle(document.documentElement).getPropertyValue('--sc-fit-dock').trim(); if (rv) dlb.style.setProperty('font-size', rv, 'important'); } }
                var r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).display === 'none') return;
                var leaves = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
                while ((n = w.nextNode())) { if (n.textContent.trim() && n.parentElement && leaves.indexOf(n.parentElement) < 0) leaves.push(n.parentElement); }
                if (!leaves.length) return;
                var out = function () { var rr = b.getBoundingClientRect(), m = 0; leaves.forEach(function (e) { var pa = getComputedStyle(e, '::after'); if (pa && pa.content && pa.content !== 'none' && pa.content !== 'normal' && pa.display !== 'none') { var eb = e.getBoundingClientRect(); m = Math.max(m, eb.bottom - rr.bottom, rr.top - eb.top, eb.right - rr.right, rr.left - eb.left); } var g = document.createRange(); g.selectNodeContents(e); var cs = g.getClientRects(); for (var i = 0; i < cs.length; i++) { var c = cs[i]; m = Math.max(m, c.bottom - rr.bottom, rr.top - c.top, c.right - rr.right, rr.left - c.left); } }); return m; };
                var icons = [].slice.call(b.querySelectorAll('svg'));
                var guard = 0;
                while (out() > 0.5 && guard++ < 40) {
                    var did = false;
                    if (dlb) { var df = parseFloat(getComputedStyle(dlb).fontSize) || 10; if (df > 9.5) { df = Math.max(9.5, df - 0.5); b.dataset.ncFit = '1'; dlb.dataset.fitN = '1'; /* v310: the sanctioned 'fittext owns this label' flag, so the 400 ms 10 px pass in b3 leaves it alone */ b.style.setProperty('--sc-fit-dock', df + 'px'); dlb.style.setProperty('font-size', df + 'px', 'important'); did = true; } }
                    else leaves.forEach(function (e) { var fs = parseFloat(getComputedStyle(e).fontSize) || 10; if (fs > 6.5) { e.style.setProperty('font-size', Math.max(6.5, fs - 0.5) + 'px', 'important'); did = true; } /* v312: only the rail label has the 9.5 px floor; the topbar keeps its own size */ });
                    if (!did) icons.forEach(function (s) { var sw = s.getBoundingClientRect().width; if (sw > 12) { s.style.setProperty('width', (sw - 1) + 'px', 'important'); s.style.setProperty('height', (sw - 1) + 'px', 'important'); did = true; } });
                    if (!did) break;
                }
            } catch (e) { window.__ncErr = String(e); }
        });
    }

    // v312 (Main 14:10): at 260 px and narrower every rail button shows ONE line in the active language only, at 10 px.
    // A label that does not fit is shortened to one word instead of being shrunk, and nothing goes under 9.5 px.
    // The GPS Options button shows its own language alone at every width: "خيارات" one line in Arabic, "GPS Options" two lines in English.
    function railOneLine() {
        var nar = window.innerWidth <= 260;
        var ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        var word = function (t) { t = String(t || '').trim(); if (t.indexOf(':') > -1) t = t.slice(t.lastIndexOf(':') + 1).trim(); var p = t.split(/\s+/); return p.length > 1 ? p[p.length - 1] : t; };
        var tw = function (txt, ref, arabic) { var pr = document.createElement('span'), cs = getComputedStyle(ref), af = arabic ? getComputedStyle(ref, '::after') : null; pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0;font-weight:' + (af ? af.fontWeight : cs.fontWeight) + ';font-family:' + (af ? af.fontFamily : cs.fontFamily) + ';font-size:10px'; pr.textContent = txt; document.body.appendChild(pr); var q = pr.getBoundingClientRect().width; pr.remove(); return q; };
        document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn').forEach(function (b) {
            try {
                var lb = b.querySelector('.sc-dk-lb') || b.querySelector('.lb'); if (!lb) return;
                if (!lb.dataset.n1t && (lb.textContent || '').trim()) lb.dataset.n1t = (lb.textContent || '').trim();
                if (!lb.dataset.ar0 && (lb.getAttribute('data-ar') || '')) lb.dataset.ar0 = lb.getAttribute('data-ar');
                var orig = lb.dataset.n1t || (lb.textContent || '').trim(), arO = lb.dataset.ar0 || (lb.getAttribute('data-ar') || '');
                var gpsOpt = b.matches('#scDock .sc-dk[data-i="6"]');
                var arOnly = ar && (nar || gpsOpt), enOne = !ar && nar && !gpsOpt;
                if (!arOnly && !enOne) {
                    if (!b.dataset.n1) return; /* v312: never touch a button the one-line mode does not own */
                    delete b.dataset.n1;
                    if (lb.dataset.n1t && lb.textContent !== orig) lb.textContent = orig;
                    if (lb.dataset.ar0 && (lb.getAttribute('data-ar') || '') !== arO) lb.setAttribute('data-ar', arO);
                    lb.style.removeProperty('font-size'); lb.style.removeProperty('line-height'); b.style.removeProperty('--sc-fit-dock');
                    return;
                }
                var cs = getComputedStyle(b), room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
                b.dataset.n1 = '1'; b.dataset.ncFit = '1'; lb.dataset.fitN = '1';
                if (arOnly) {
                    var a = gpsOpt ? 'خيارات' : arO;
                    if (a && tw(a, lb, true) > room - 0.5) a = word(a);
                    if (a && (lb.getAttribute('data-ar') || '') !== a) lb.setAttribute('data-ar', a);
                    lb.style.setProperty('font-size', '0px', 'important');
                    lb.style.setProperty('line-height', '0', 'important');
                    b.style.setProperty('--sc-fit-dock', '10px');
                } else {
                    var s = orig; if (tw(s, lb, false) > room + 0.5) s = word(s);
                    if (lb.textContent !== s) lb.textContent = s;
                    lb.style.setProperty('font-size', '10px', 'important');
                    lb.style.setProperty('line-height', '1.05', 'important');
                    b.style.setProperty('--sc-fit-dock', '10px');
                }
            } catch (e) { window.__n1Err = String(e); }
        });
    }
    function run() { window.__fitRuns = (window.__fitRuns || 0) + 1; pend = false; if (busy) return; busy = true; try { document.querySelectorAll(SEL).forEach(el => { try { fit(el); } catch (e) { window.__fitErr = String(e); } }); } catch (e) {} busy = false; try { if (mo) mo.takeRecords(); } catch (e) {} try { dockFit(); prFit(); gpsFit(); narrowContain(); railOneLine(); } catch (e) {} }
    function later() { if (pend) return; pend = true; setTimeout(() => (window.requestIdleCallback || (f => f()))(run, { timeout: 300 }), 450); }
    window.SC_fitText = run;
    addEventListener('resize', later); addEventListener('orientationchange', later); addEventListener('load', () => { later(); setTimeout(later, 1500); setTimeout(later, 5000); });
    setInterval(() => { if (!document.hidden && !pend) later(); }, 2000); // other modules re-write label styles on their own timers: re-check
    try { mo = new MutationObserver(later); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); } catch (e) {}
})();
