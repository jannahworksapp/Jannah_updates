// SurveyCAD Pro - v111. Layers PNTDESC and PNTATTRS (point descriptions / attributes of survey DWGs, e.g. the "G$Size=" texts)
// start HIDDEN for every drawing, new or stored. Layer on/off is not stored with a project, so the
// rule is applied whenever the drawing changes: a missing layer entry for those two names is created hidden and listed in
// Layers, where one tap turns it on for the session. Existing entries are never touched, so a layer he switched on stays on.
(function () {
    const NAMES = ['PNTDESC', 'PNTATTRS'];
    let lastRef = null, lastLen = -1;
    function scan() {
        try {
            if (typeof entities === 'undefined' || typeof layers === 'undefined') return;
            if (entities === lastRef && entities.length === lastLen) return;
            lastRef = entities; lastLen = entities.length;
            const seen = new Set(); let changed = false;
            for (let i = 0; i < entities.length; i++) {
                const l = entities[i].layer; if (!l || seen.has(l)) continue; seen.add(l);
                const U = String(l).toUpperCase();
                if (NAMES.indexOf(U) >= 0 && !layers.has(l)) { layers.set(l, { color: '#8b949e', visible: false, locked: false }); changed = true; }
            }
            if (changed && typeof render === 'function') render();
        } catch (e) {}
    }
    setInterval(scan, 400);
})();
