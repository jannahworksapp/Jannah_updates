// StakeCAD Survey language-pack system. English is built in. A pack is one file lang/<code>.js calling
// SC_LANGPACK(code, {name, dir, review, strings:{English text: translation}}). To add a language: add the file and list it in SC_LANGS.
// Translated: descriptive text, hints, dialog labels and prompt messages (exact-match). Command, folder and menu names stay English.
// Not touched: Notes, drawing content, project names, file names.
(function () {
    const LANGS = [['en', 'English'], ['ar', 'العربية'], ['zh', '中文(简体)'], ['ru', 'Русский'], ['es', 'Español'], ['fa', 'فارسی']];
    window.SC_LANGS = LANGS;
    const KEY = 'sc_lang', packs = {};
    window.SC_LANGPACK = (c, p) => { if (packs[c] && p && p.strings) { Object.assign(packs[c].strings, p.strings); } else { packs[c] = p; } };
    // v273: a static dictionary (i18n/ar.json) is merged into the live pack instead of replacing it, then the
    // page is walked again so every entry takes effect without a reload.
    window.SC_langPackMerge = (c, extra) => { if (!packs[c] || !extra) return false; Object.assign(packs[c].strings, extra); return true; };
    window.SC_langReapply = () => { try { apply(get()); return true; } catch (_) { return false; } };
    const get = () => { try { return localStorage.getItem(KEY) || 'en'; } catch (_) { return 'en'; } };
    window.SC_lang = get;
    window.SC_inLang = () => { const l = get(); return l === 'ar' || l === 'fa' ? 'ar' : 'en'; }; // Text tool default; digits stay Latin
    let cur = 'en', S = null;
    const skip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || /^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName) || (e.closest && e.closest('#scNotes,.sc-notes,[data-no-i18n]')) || (cur === 'ar' && e.classList && e.classList.contains('sc-st-lb')); };
    // v262: a label written in code as "English / Arabic" shows the English half only unless Arabic is the chosen language.
    let stripAr = false;
    function tr(s) {
        if (!s || !(S || stripAr)) return null; const t0 = s.trim(); if (!t0) return null;
        if (stripAr) { const m = /^([^\u0600-\u06FF]*\S)\s+\/\s+([\u0600-\u06FF][\u0600-\u06FF\s\u200E\u200F]*)([\s\S]*)$/.exec(t0); if (m) { const rest = m[3]; const keep = /^[:\uFF1A]/.test(rest); if (!keep && /[0-9]/.test(rest)) return null; const inner = tr0(m[1]); return s.replace(t0, (inner != null ? inner : m[1]) + (keep ? rest : '')); } }
        return tr0(s);
    }
    function tr0(s) {
        if (!S || !s) return null; const t = s.trim(); if (!t) return null;
        if (S[t]) return s.replace(t, S[t]);
        const i = t.indexOf(': '); if (i > 0 && S[t.slice(i + 2)]) return s.replace(t, t.slice(0, i + 2) + S[t.slice(i + 2)]);
        const nm = /^(.+?):\s*(-?[\d.,]+)$/.exec(t); if (nm && S[nm[1]]) return s.replace(t, S[nm[1]] + ': ' + nm[2]);
        const ni = /^\((\d+) items?\)$/.exec(t); if (ni && S.items) return s.replace(t, '(' + ni[1] + ' ' + S.items + ')');
        const m = /^(.*?)\s*(\([^)]*\))$/.exec(t); if (m && S[m[1]]) return s.replace(t, S[m[1]] + ' ' + m[2]);
        return null;
    }
    const ATTR = ['placeholder', 'title', 'aria-label'];
    function doText(n) {
        if (skip(n)) return; const o = n.__scO !== undefined && n.nodeValue === n.__scT ? n.__scO : n.nodeValue; const r = tr(o);
        if (r != null && r !== n.nodeValue) { n.__scO = o; n.__scT = r; n.nodeValue = r; }
    }
    function doEl(e) {
        if (skip(e)) return;
        ATTR.forEach(a => { const v = e.getAttribute && e.getAttribute(a); if (!v) return; const o = e['__scA' + a] !== undefined && v === e['__scT' + a] ? e['__scA' + a] : v; const r = tr(o); if (r != null && r !== v) { e['__scA' + a] = o; e['__scT' + a] = r; e.setAttribute(a, r); } });
    }
    function walk(root) {
        if (!S && !stripAr) return; if (root.nodeType === 3) return doText(root); if (root.nodeType !== 1) return;
        doEl(root); const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
    }
    function revert() {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
            if (n.nodeType === 3) { if (n.__scO !== undefined && n.nodeValue === n.__scT) n.nodeValue = n.__scO; }
            else ATTR.forEach(a => { if (n['__scA' + a] !== undefined && n.getAttribute(a) === n['__scT' + a]) n.setAttribute(a, n['__scA' + a]); });
        }
    }
    const css = document.createElement('style');
    css.textContent = 'html[data-sc-dir=rtl] #modalBody,html[data-sc-dir=rtl] .sc-hm-dlg,html[data-sc-dir=rtl] #scPrompt,html[data-sc-dir=rtl] .sc-toast{direction:rtl;text-align:right}html[data-sc-dir=rtl] #modalBody input,html[data-sc-dir=rtl] #modalBody select,html[data-sc-dir=rtl] .sc-hm-dlg input{direction:ltr;text-align:left}html[data-sc-lang=fa] #modalBody,html[data-sc-lang=fa] .sc-hm-dlg,html[data-sc-lang=fa] #scPrompt,html[data-sc-lang=ar] #modalBody,html[data-sc-lang=ar] .sc-hm-dlg,html[data-sc-lang=ar] #scPrompt{font-family:system-ui,"SC SansAr","SC Naskh",sans-serif}html[data-sc-lang=zh] body{font-family:system-ui,"Noto Sans SC","PingFang SC","Microsoft YaHei","Heiti SC",sans-serif}';
    document.head.appendChild(css);
    let obs = null;
    function start() {
        if (obs) return; obs = new MutationObserver(ms => { ms.forEach(m => { if (m.type === 'characterData') doText(m.target); else if (m.type === 'attributes') doEl(m.target); else m.addedNodes.forEach(walk); }); });
        obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
    }
    function apply(code) {
        const h = document.documentElement; revert(); cur = code; S = null; stripAr = code !== 'ar';
        if (code !== 'en' && packs[code]) { S = packs[code].strings; h.setAttribute('data-sc-dir', packs[code].dir); h.setAttribute('data-sc-lang', code); h.setAttribute('lang', code); }
        else { h.removeAttribute('data-sc-dir'); h.setAttribute('data-sc-lang', 'en'); h.setAttribute('lang', 'en'); } // v274: <html lang> follows the active language
        if (S || stripAr) { walk(document.body); start(); }
        try { if (window.SC_homeRefresh) window.SC_homeRefresh(); } catch (_) { } // the Home screen is drawn again in the new language
        /* v3287 (dev 04:46, Main 04:44): the canvas grid line carries the language of the last paint. On a cold Arabic load the
           first paint happens before the pack arrives, so «GRID: 5m / ZOOM: x10» stayed English until the user pressed Redraw.
           One redraw here - the same call the Redraw button makes - and the first frame is in the UI language. */
        try { if (typeof render === 'function') render(); } catch (_) { }
    }
    function load(code, cb) {
        if (code === 'en' || packs[code]) return cb();
        const s = document.createElement('script'); s.src = 'lang/' + code + '.js?v=' + (window.SC_VERSION || ''); s.onload = cb; s.onerror = () => { cb(); }; document.head.appendChild(s);
    }
    window.SC_setLang = code => { try { localStorage.setItem(KEY, code); } catch (_) { } load(code, () => apply(code)); };
    window.SC_langReview = () => LANGS.filter(l => l[0] !== 'en').map(l => l[0]);
    // v259 (Main, 06:45): text built in JS (the update bar, the version tag, toasts) goes through the same pack as the
    // DOM text. SC_t returns the translation of an exact string, or the string itself when the pack has no key.
    window.SC_t = s => { try { const r = tr(String(s)); return r == null ? String(s) : r; } catch (_) { return String(s); } };
    // v260 (Main, 09:25): a message with values in it (a name, a count) keeps the same English key and the values are
    // filled in after the translation, so every language keeps its own word order and placeholders.
    window.SC_tv = (s, v) => { let r = window.SC_t(s); try { Object.keys(v || {}).forEach(k => { r = r.split('{' + k + '}').join(String(v[k])); }); } catch (_) { } return r; };
    const boot = () => load(get(), () => apply(get()));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
