// StakeCAD Survey - UX GUARDS (additive)
//  1) Every dialog gets a visible, 48px close button (field modules had no way out).
//  2) Command-bar buttons are at least 44px tall (touch target).
//  3) Android back button / gesture never exits by accident: closes dialog/drawer, else cancels the running
//     command, else asks "Exit?" (Arabic + English).
(function () {
    const css = document.createElement('style');
    css.textContent =
        '#universalModal{position:fixed;}#scModalX{position:absolute;top:6px;right:8px;width:48px;height:48px;border-radius:24px;border:1px solid #30363d;background:#161b22;color:#e6edf3;font-size:20px;z-index:5;}' +
        '#universalModal h3{padding-right:56px;}' +
        '#scOptBar button,#scOptBar .sc-opt-btn{min-height:44px;}' +
        '#scExitDlg{position:fixed;top:0;right:0;bottom:0;left:0;z-index:200000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;}' +
        '#scExitDlg .box{background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(86vw,320px);color:#e6edf3;text-align:center;}' +
        '#scExitDlg button{min-height:48px;margin:8px 4px 0;padding:0 18px;border-radius:10px;border:1px solid #30363d;font-size:15px;font-weight:bold;}';
    document.head.appendChild(css);
    function addX() {
        const m = document.getElementById('universalModal');
        if (!m || document.getElementById('scModalX')) return;
        const b = document.createElement('button');
        b.id = 'scModalX'; b.innerText = '✕'; b.setAttribute('aria-label', 'Close');
    /* v3342 (Main 06:26 and 06:33): a command that opens a dialog used to leave its name on the command bar
       after the dialog was closed by its own control, and the next tap on the board ran the armed command
       instead of select. Closing a dialog now ends the command the way Area by Coordinates' own Cancel does:
       the bar returns to the resting line in the same place, nothing is drawn, and the next tap behaves as
       from idle. The text, size, position and colour of the bar are untouched. */
    window.SC_restAfterDialog = function () {
        try {
            const p = document.getElementById('cmdPrompt');
            const t = p ? String(p.innerText || '').trim() : '';
            const REST = 'PAN: drag to move the view. Tap an item to select it.';
            const armed = (typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select');
            const RESULT = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|SAVED|PLOTTED|IMPORTED|EXPORTED|STAKED|PROJECTED|RENAMED|FAILED|CANNOT|Cancelled|cancelled|\u062a\u0645 |\u0641\u0634\u0644|\u0644\u0627 \u064a\u0645\u0643\u0646|\u0625\u0644\u063a\u0627\u0621)/;
            if (window.SC_sayUntil && Date.now() < window.SC_sayUntil) return;
            if (!armed && (!t || t === REST || RESULT.test(t))) return;
            try { if (window.SC_keepPending) window.SC_keepPending(); } catch (_) { }
            if (window.SC_enterSelectMode) window.SC_enterSelectMode();
            else if (typeof setPanMode === 'function') setPanMode();
        } catch (_) { }
    };
    b.onclick = () => { closeModal(); if (window.SC_restAfterDialog) window.SC_restAfterDialog(); };
        m.insertBefore(b, m.firstChild);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addX); else addX();

    const modalOpen = () => { const m = document.getElementById('universalModal'); return m && getComputedStyle(m).display !== 'none'; };
    const drawerOpen = () => { const d = document.getElementById('scDrawer'); return d && getComputedStyle(d).display !== 'none'; };
    let allowExit = false;
    function askExit() {
        if (document.getElementById('scExitDlg')) return;
        if (!(window.SC_homeVisible && SC_homeVisible()) && window.SC_showHome) { SC_showHome(); return; }
        const d = document.createElement('div'); d.id = 'scExitDlg';
        d.innerHTML = '<div class="box"><div style="font-size:17px;font-weight:bold;">\u0627\u0644\u062e\u0631\u0648\u062c \u0645\u0646 \u0627\u0644\u062a\u0637\u0628\u064a\u0642 / Exit the app</div>' +
            '<div style="font-size:13px;margin-top:8px;line-height:1.7;color:#c9d1d9;"><div dir="rtl">\u0647\u0644 \u062a\u0631\u064a\u062f \u0627\u0644\u062e\u0631\u0648\u062c \u0645\u0646 JannahCAD\u061f \u0644\u0646 \u064a\u062a\u0645 \u062d\u0641\u0638 \u0627\u0644\u062a\u063a\u064a\u064a\u0631\u0627\u062a \u063a\u064a\u0631 \u0627\u0644\u0645\u062d\u0641\u0648\u0638\u0629.</div><div dir="ltr">Exit JannahCAD? Unsaved changes will not be saved.</div></div>' +
            '<button id="scExitYes" style="background:#b62324;color:#fff;display:block;width:100%;">\u0627\u0644\u062e\u0631\u0648\u062c \u0628\u062f\u0648\u0646 \u062d\u0641\u0638 / Exit without saving</button><button id="scExitNo" style="background:#238636;color:#fff;display:block;width:100%;">\u0627\u0644\u0639\u0648\u062f\u0629 / Back</button></div>';
        document.body.appendChild(d);
        document.getElementById('scExitNo').onclick = () => d.remove();
        document.getElementById('scExitYes').onclick = () => {
            if (!(window.SC_homeVisible && SC_homeVisible()) && window.SC_showHome) { d.remove(); SC_showHome(); return; }
            if (window.SCAndroid && SCAndroid.exit) { SCAndroid.exit(); return; }
            allowExit = true; d.remove();
            try { window.close(); } catch (_) {}
            try { history.go(-(Math.min(history.length - 1, 3))); } catch (_) {}
            setTimeout(() => {
                const e = document.createElement('div'); e.id = 'scExited'; e.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;background:#0d1117;color:#e6edf3;display:flex;align-items:center;justify-content:center;text-align:center;font-size:17px;line-height:2;padding:20px;';
                e.innerHTML = '<div><div dir="rtl">\u062a\u0645 \u0627\u0644\u062e\u0631\u0648\u062c. \u064a\u0645\u0643\u0646\u0643 \u0625\u063a\u0644\u0627\u0642 \u0647\u0630\u0647 \u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0622\u0646.</div><div>You have exited. You can close this page now.</div><button id="scReopen" style="margin-top:14px;min-height:48px;padding:0 20px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#fff;font-size:15px;">\u0641\u062a\u062d \u0645\u0631\u0629 \u0623\u062e\u0631\u0649 / Open again</button></div>';
                document.body.appendChild(e); document.getElementById('scReopen').onclick = () => location.reload();
            }, 700);
        };
    }
    function arm() { try { history.pushState({ sc: 1 }, '', location.href); } catch (_) {} }
    arm(); arm();
    // v155: Chrome/WebView skip history entries pushed WITHOUT a user gesture, so Back exited the app. Push real entries from a tap.
    let needArm = 2; window.SC_armCount = () => needArm;
    const armTap = () => { if (needArm > 0) { needArm--; arm(); } };
    ['pointerdown', 'touchstart', 'click'].forEach(ev => window.addEventListener(ev, armTap, true));
    window.addEventListener('popstate', () => {
        if (allowExit) return;
        arm(); needArm = Math.max(needArm, 2);
        // 1) topmost small things close first: suggestion list, exit dialog, version dialog, in-app dialogs
        const sg = document.getElementById('scCmdSug'); if (sg && sg.style.display !== 'none') { sg.style.display = 'none'; return; }
        const dlg = document.getElementById('scExitDlg'); if (dlg) { dlg.remove(); return; }
        /* v3301 (Main 20:05, defect 216): Back closes the Save As dialog and cancels it, and the exit dialog
           is never raised while it is open. Same button the user's Cancel taps: no visual change. */
        const sad = document.getElementById('scSaveAsDlg');
        if (sad) { const cb = document.getElementById('scSaNo2'); if (cb) cb.click(); if (document.getElementById('scSaveAsDlg')) sad.remove(); return; }
        const vis = id => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
        if (vis('scVerDlg')) { document.getElementById('scVerDlg').remove(); return; }
        const hd = document.querySelector('.sc-hm-dlg'); if (hd) { const cb = hd.querySelector('.sc-hm-btn'); if (cb) cb.click(); else hd.remove(); return; }
        // 2) from any other place: close everything and go straight to HOME
        let acted = false, onBoard = false; // onBoard: something on the drawing screen was closed (command, panel, selection); Back then stays on the board
        try { const sp = document.getElementById('scSetPage'); if (sp) { sp.remove(); acted = true; } } catch (_) { }
        try { if (vis('scNotes')) { const nb = document.getElementById('scnBack'); if (nb) nb.click(); if (vis('scNotes')) document.getElementById('scNotes').style.display = 'none'; acted = true; } } catch (_) { }
        try { for (const id of ['scFileMenu', 'scSetMenu', 'scLayMenu']) if (vis(id)) { document.getElementById(id).style.display = 'none'; acted = true; } ['scbFile', 'scbSet'].forEach(k => { const b = document.getElementById(k); if (b) b.classList.remove('on'); }); } catch (_) { }
        try { if (modalOpen()) { closeModal(); acted = true; onBoard = true; } } catch (_) { }
        try { if (vis('scFlyout')) { const on = document.querySelector('#scRail .sc-rail-btn.on'); if (on) on.click(); if (vis('scFlyout')) document.getElementById('scFlyout').style.display = 'none'; acted = true; onBoard = true; } } catch (_) { }
        try { if (drawerOpen() && window.SC_closeDrawer) { SC_closeDrawer(); acted = true; onBoard = true; } } catch (_) { }
        try { if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') { const c = document.getElementById('btnCancel'); if (c) c.click(); else activateTool('select'); acted = true; onBoard = true; } } catch (_) { }
        try { if (typeof selectedIndices !== 'undefined' && selectedIndices.size > 0) { selectedIndices.clear(); render(); acted = true; onBoard = true; } } catch (_) { }
        try { const dk = document.getElementById('scStrip'); if (dk && getComputedStyle(dk).display !== 'none' && window.SC_dockClose) { SC_dockClose(); acted = true; onBoard = true; } } catch (_) { }
        if (onBoard && !(window.SC_homeVisible && SC_homeVisible())) return;
        if (window.SC_homeVisible && SC_homeVisible()) {
            let n = 0; while (window.SC_homeBack && n++ < 6 && SC_homeBack()) acted = true;
            if (acted) return;
            askExit(); return;
        }
        if (window.SC_showHome) { SC_showHome(); return; }
        askExit();
    });
    window.SC_askExit = askExit;
})();

// ROOT CAUSE of "steps stop / command ignored": a measure result popup (e.g. DIST result) stays open over the canvas
// centre; the next command's taps land on the popup, not the drawing. Starting any drawing command closes it.
(function () {
    const orig = window.activateTool;
    if (typeof orig !== 'function') return;
    window.activateTool = function (name) {
        try {
            if (name && name !== 'select') {
                const m = document.getElementById('universalModal');
                if (m && getComputedStyle(m).display !== 'none') closeModal();
            }
        } catch (_) {}
        return orig.apply(this, arguments);
    };
})();
