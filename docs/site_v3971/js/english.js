// StakeCAD Survey - ENGLISH NAMES (additive). every command / folder / menu name is written in English only.
// Strips the Arabic half of bilingual labels ("Name / اسم", "Name (اسم)") inside menus, folders, buttons and settings.
// Splash, notes, help text, project names and user data are not touched.
(function () {
    const SCOPE = '.app-title,#scDock,#scStrip,#scTopbar,.sc-hm-nav,.sc-hm-top,.sc-sp-top,.sc-sp-body,.sc-set-section,#scDrawer,.sc-hm-plus,.sc-hm-tabs,.sc-hm-sec,.sc-hm-grid,.sc-update-bar';
    const AR = /[\u0600-\u06FF]/;
    function clean(s) {
        return s.replace(/\s*\/\s*[\u0600-\u06FF][^\n]*$/, '').replace(/\s*\([\u0600-\u06FF\s]+\)/g, '').replace(/\s*\/\s*[\u0600-\u06FF][\u0600-\u06FF\s]*(?=[:(]|$)/g, '');
    }
    function run() {
        document.querySelectorAll(SCOPE).forEach(root => {
            root.querySelectorAll('.sc-dk-ar').forEach(e => { if (e.style.display !== 'none') e.style.display = 'none'; });
            const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            let n; while ((n = w.nextNode())) {
                const v = n.nodeValue; if (!AR.test(v)) continue;
                const p = n.parentElement; if (!p || p.closest('.sc-hm-card,#scSplash,textarea,input,.sc-hm-in,select,option,[data-no-i18n]')) continue;
                let c = clean(v);
                if (c === v && (p.closest('#scTopbar') || p.closest('.app-title')) && /[A-Za-z]/.test(v)) c = v.replace(/\s*[\u0600-\u06FF][\u0600-\u06FF\s]*/g, ' ').replace(/\s+$/, '');
                if (c !== v && c.trim()) n.nodeValue = c;
            }
        });
    }
    let q = 0;
    function sched() { if (q) return; q = requestAnimationFrame(() => { q = 0; try { run(); } catch (_) {} }); }
    function start() { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true }); sched(); }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    window.SC_englishClean = run;
})();
