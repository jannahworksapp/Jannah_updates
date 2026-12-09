// StakeCAD Survey: inputs default to English (Latin digits and separators). Arabic text stays available
// only where the user picks it (Text tool font/language, Notes). Numeric-looking input is converted to Latin as typed.
(function () {
    const MAP = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9', '\u06F0': '0', '\u06F1': '1', '\u06F2': '2', '\u06F3': '3', '\u06F4': '4', '\u06F5': '5', '\u06F6': '6', '\u06F7': '7', '\u06F8': '8', '\u06F9': '9', '\u066B': '.', '\u066C': ',', '\u060C': ',' };
    const AR = /[\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C]/g, NUMLIKE = /^[\s\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C.,;+\-\d]+$/;
    const KEY = 'sc_inlang';
    const EN = () => true;
    window.SC_latinDigits = s => String(s).replace(AR, c => MAP[c]);
    function fix(el) {
        if (!EN()) return;
        if (!el || el.tagName !== 'INPUT' || el.type === 'password' || el.type === 'file' || el.type === 'checkbox' || el.type === 'radio') return;
        const v = el.value; if (!v || !AR.test(v)) { AR.lastIndex = 0; return; } AR.lastIndex = 0;
        const num = el.type === 'number' || el.type === 'tel' || /^(decimal|numeric)$/.test(el.getAttribute('inputmode') || '') || NUMLIKE.test(v);
        if (!num) return;
        const n = window.SC_latinDigits(v); if (n !== v) { try { el.value = n; } catch (_) { } }
    }
    document.addEventListener('input', e => fix(e.target), true);
    document.addEventListener('change', e => fix(e.target), true);
    document.addEventListener('focusin', e => {
        const el = e.target; if (!el || el.tagName !== 'INPUT' || !EN()) return;
        if (el.type === 'number' || /^(decimal|numeric)$/.test(el.getAttribute('inputmode') || '')) { el.setAttribute('lang', 'en'); el.setAttribute('dir', 'ltr'); }
    }, true);
    // number fields: text + decimal keypad, left-to-right, so Latin digits and a correct minus sign show on any phone locale
    function nums(root) {
        if (!EN()) return;
        [...(root.matches && root.matches('input[type=number]') ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll('input[type=number]') : [])].forEach(el => {
            if (el.closest('#scNotes,.sc-notes')) return;
            const v = el.value; el.setAttribute('inputmode', 'decimal'); el.type = 'text'; el.setAttribute('lang', 'en'); el.setAttribute('dir', 'ltr'); el.style.direction = 'ltr'; el.style.textAlign = 'left'; el.value = v;
        });
    }
    nums(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) nums(n); }))).observe(document.documentElement, { childList: true, subtree: true });
    // dialog fits above the keyboard: top-anchored, height = real visible height, focused field scrolled into view
    function fit() {
        const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') return;
        const h = Math.floor(window.innerHeight);
        m.style.setProperty('max-height', (h - 16) + 'px', 'important');
        // v274 (Main 16:43): the dialog is centred again. This rule pinned EVERY dialog to the top (top:8px) and dropped
        // translateY, so the box sat 210 px above centre at 390x844 and 65 px at 240x640. The top anchor is only right
        // when the dialog is taller than the visible area (the phone keyboard case): then it starts at the top and scrolls.
        const dh = m.offsetHeight;
        if (dh <= h - 16) { m.style.setProperty('top', '50%', 'important'); m.style.setProperty('transform', 'translate(-50%, -50%)', 'important'); }
        else { m.style.setProperty('top', '8px', 'important'); m.style.setProperty('transform', 'translateX(-50%)', 'important'); }
    }
    window.addEventListener('resize', () => setTimeout(fit, 30), true);
    document.addEventListener('focusin', e => { const m = document.getElementById('universalModal'); if (m && m.contains(e.target)) setTimeout(() => { fit(); try { e.target.scrollIntoView({ block: 'center' }); } catch (_) { } }, 300); }, true);
    new MutationObserver(fit).observe(document.getElementById('universalModal') || document.documentElement, { attributes: true, attributeFilter: ['style'] });
    setInterval(fit, 700);
})();
