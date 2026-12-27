// StakeCAD Survey - LABEL FONTS (additive). Device (system) Arabic fonts only, nothing bundled (v156). Applies to every canvas label (point names, codes, TEXT, notes).
// Default = same Arial as before, with Arabic glyph fallback to Naskh so Arabic never shows boxes.
(function () {
    const css = document.createElement('style');
    css.textContent =
        "@font-face{font-family:'SC Naskh';src:local('Noto Naskh Arabic'),local('Droid Naskh Arabic'),local('Droid Arabic Naskh'),local('Traditional Arabic'),local('Geeza Pro'),local('Damascus'),local('Arial');font-weight:bold;}" +
        "@font-face{font-family:'SC Kufi';src:local('Noto Kufi Arabic'),local('Droid Arabic Kufi'),local('Tahoma'),local('Geeza Pro'),local('Arial');font-weight:bold;}" +
        "@font-face{font-family:'SC SansAr';src:local('Noto Sans Arabic'),local('Roboto'),local('Tahoma'),local('Geeza Pro'),local('Arial');font-weight:bold;}";
    document.head.appendChild(css);
    const FONTS = {
        auto:  { t: 'Auto (Arial + Arabic)', f: "Arial, 'SC Naskh', sans-serif", m: "monospace, 'SC Naskh'" },
        naskh: { t: 'Naskh (Arabic classic)', f: "'SC Naskh', Arial, serif", m: "'SC Naskh', monospace" },
        kufi:  { t: 'Kufi (Arabic modern)', f: "'SC Kufi', Arial, sans-serif", m: "'SC Kufi', monospace" },
        sansar:{ t: 'Sans Arabic (clean)', f: "'SC SansAr', Arial, sans-serif", m: "'SC SansAr', monospace" },
        mono:  { t: 'Mono (CAD style)', f: "monospace, 'SC Naskh'", m: "monospace, 'SC Naskh'" }
    };
    function apply(k) {
        const o = FONTS[k] || FONTS.auto;
        window.SC_fontFamily = o.f; window.SC_fontMono = o.m;
        try { localStorage.setItem('sc_font', k); } catch (_) {}
        window.SC_fontKey = k;
        if (document.fonts && document.fonts.load) {
            Promise.all(['SC Naskh', 'SC Kufi', 'SC SansAr'].map(n => document.fonts.load('bold 14px "' + n + '"', '\u0627 1'))).then(() => { try { render(); } catch (_) {} }).catch(() => {});
        }
        try { render(); } catch (_) {}
    }
    let saved = 'auto'; try { saved = localStorage.getItem('sc_font') || 'auto'; } catch (_) {}
    apply(saved);
    function hookSettings() {
        const orig = modalHandlers.get('settings');
        if (!orig) return;
        modalHandlers.set('settings', function () {
            orig.apply(this, arguments);
            const secs = document.querySelectorAll('.sc-set-section');
            const last = secs[secs.length - 1];
            if (!last || document.getElementById('scFontSec')) return;
            const d = document.createElement('div');
            d.className = 'sc-set-section'; d.id = 'scFontSec';
            d.innerHTML = '<div class="sc-set-title">Label Font</div><div class="sc-chips">' +
                Object.keys(FONTS).map(k => '<button class="sc-chip' + (k === window.SC_fontKey ? ' on' : '') + '" data-f="' + k + '">' + FONTS[k].t + '</button>').join('') +
                '</div><div class="sc-note" style="font-family:' + window.SC_fontFamily + ';font-weight:bold;direction:ltr;">PS-5 \u2022 Manhole 12</div>' +
                '<div class="sc-note">Size follows the text-height setting above (meters at Auto-Scale). Fonts are bundled, work offline.</div>';
            last.parentNode.insertBefore(d, last.nextSibling);
            d.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { apply(b.getAttribute('data-f')); modalHandlers.get('settings')(); });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(hookSettings, 0)); else setTimeout(hookSettings, 0);
    try { window.SC_ptStyle = localStorage.getItem('sc_ptstyle') || 'circx'; window.SC_ptSize = +(localStorage.getItem('sc_ptsize') || 5); } catch (_) {}
    function hookPt() {
        const orig = modalHandlers.get('settings'); if (!orig) return;
        modalHandlers.set('settings', function () {
            orig.apply(this, arguments);
            const fs = document.getElementById('scFontSec'); if (!fs || document.getElementById('scPtSec')) return;
            const d = document.createElement('div'); d.className = 'sc-set-section'; d.id = 'scPtSec';
            const S = [['circx', 'Circle+X (default)'], ['dot', 'Dot'], ['plus', 'Plus +'], ['x', 'X'], ['circdot', 'Circle+dot']];
            d.innerHTML = '<div class="sc-set-title">Point marker (like PDMODE)</div><div class="sc-chips">' +
                S.map(o => '<button class="sc-chip' + (window.SC_ptStyle === o[0] ? ' on' : '') + '" data-s="' + o[0] + '">' + o[1] + '</button>').join('') + '</div><div style="height:8px"></div><div class="sc-chips">' +
                [3, 5, 8, 12].map(n => '<button class="sc-chip' + (window.SC_ptSize === n ? ' on' : '') + '" data-z="' + n + '">' + n + ' px</button>').join('') + '</div>';
            fs.parentNode.insertBefore(d, fs.nextSibling);
            d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { window.SC_ptStyle = b.dataset.s; try { localStorage.setItem('sc_ptstyle', window.SC_ptStyle); } catch (_) {} render(); modalHandlers.get('settings')(); });
            d.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { window.SC_ptSize = +b.dataset.z; try { localStorage.setItem('sc_ptsize', b.dataset.z); } catch (_) {} render(); modalHandlers.get('settings')(); });
        });
    }
    /* v158: point style moved to Points > Point Size */
    window.SC_setFont = apply;
})();
