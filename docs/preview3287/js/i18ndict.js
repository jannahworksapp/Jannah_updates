// JannahCAD v273 - static UI dictionary. i18n/en.json holds the English inventory (key -> English) and
// i18n/ar.json the same keys in Arabic. The pairs are merged into the live Arabic language pack (lang/ar.js)
// so the existing translation pass covers every string in the dictionary, then the page is walked again.
// Not touched: anything the pack already skips (note content, [data-no-i18n]), input values, and entries the
// dictionary itself leaves in English (command names, units, symbols).
(function () {
    const S = window.SC_i18nDict = { ready: false, pairs: 0, merged: false, err: null };
    let map = null, done = false;
    function lang() { try { return localStorage.getItem('sc_lang') || 'en'; } catch (_) { return 'en'; } }
    function build() {
        if (map) return Promise.resolve(map);
        const g = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : {});
        return Promise.all([g('i18n/en.json'), g('i18n/ar.json')]).then(([en, ar]) => {
            const m = {};
            Object.keys(en).forEach(k => {
                const e = String(en[k] == null ? '' : en[k]).replace(/\s+/g, ' ').trim();
                const a = ar[k];
                if (!e || a == null) return;
                const t = String(a).replace(/\s+/g, ' ').trim();
                if (!t || t === e) return;
                if (!/[\u0600-\u06FF]/.test(t)) return;
                m[e] = t;
            });
            map = m; S.pairs = Object.keys(m).length; S.ready = true;
            return m;
        }).catch(e => { S.err = String(e); map = {}; return map; });
    }
    function merge(force) {
        if (!map) return false;
        if (typeof window.SC_langPackMerge !== 'function') return false;
        const ok = window.SC_langPackMerge('ar', map);
        if (!ok) return false;
        if (!S.merged) S.merged = true;
        if (force && lang() === 'ar' && typeof window.SC_langReapply === 'function') window.SC_langReapply();
        return true;
    }
    let tries = 0;
    function pump() {
        if (done) return;
        if (merge(false)) { done = true; if (lang() === 'ar' && typeof window.SC_langReapply === 'function') window.SC_langReapply(); return; }
        if (++tries > 120) return;
        setTimeout(pump, 250);
    }
    const boot = () => {
        // v273 (Main, 10:32): the dictionaries are only fetched when Arabic is the chosen language.
        if (lang() !== 'ar' && !window.__scDictHooked) {
            const orig0 = window.SC_setLang;
            if (typeof orig0 === 'function') {
                window.__scDictHooked = true;
                window.SC_setLang = function (code) { orig0(code); if (String(code) === 'ar') boot(); };
            }
            return;
        }
        build().then(() => {
        const orig = window.SC_setLang;
        if (typeof orig === 'function' && !window.__scDictHooked) {
            window.__scDictHooked = true;
            window.SC_setLang = function (code) { orig(code); setTimeout(function () { merge(true); }, 500); };
        }
        pump();
        });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
