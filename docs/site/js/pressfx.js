// StakeCAD Survey - press feedback on every button: a ~140 ms highlight (no layout change, no delay) + tiny vibration.
(function () {
    const st = document.createElement('style');
    st.textContent = '.sc-press{filter:brightness(1.6) saturate(1.25)!important;box-shadow:inset 0 0 0 60px rgba(88,166,255,.38)!important;transition:none!important}';
    document.head.appendChild(st);
    const SEL = 'button,[role=button],a[href],.sc-cmd-row,.sc-rep-btn,.sc-rail-btn,.m-btn,.sys-btn,.sc-hm-btn,.sc-hm-tile,.sc-tile,.sc-chip,[onclick]';
    const last = { t: 0 };
    function hit(e) {
        let el = e.target && e.target.closest ? e.target.closest(SEL) : null; if (!el) return;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.tagName === 'CANVAS') return;
        if (el.offsetHeight > 140 || el.offsetWidth > 420 || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return; // not containers, not text fields
        const now = Date.now(); if (now - last.t < 40 && last.el === el) return; last.t = now; last.el = el;
        el.classList.add('sc-press'); setTimeout(() => { try { el.classList.remove('sc-press'); } catch (_) {} }, 140);
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) {}
    }
    document.addEventListener('pointerdown', hit, { capture: true, passive: true });
    window.SC_pressFx = hit;
})();
