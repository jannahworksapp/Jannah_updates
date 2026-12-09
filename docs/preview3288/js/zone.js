// SurveyCAD Pro v43 - ZONE PERSISTENCE (additive). The last UTM zone the user worked in is kept on the device
// and restored at every start (first run: UTM35N). No GPS auto-override. One watcher saves any change, whichever
// control (Settings, Data, GPS panel, project open) changed activeCoordSys.
(function () {
    const KEY = 'sc_last_zone', DEF = 'UTM35N';
    function valid(k) { return k && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(k); }
    function stored() { try { const k = localStorage.getItem(KEY); return valid(k) ? k : null; } catch (_) { return null; } }
    function save(k) { try { localStorage.setItem(KEY, k); } catch (_) {} try { if (typeof setPref === 'function') setPref('coordSys', k); } catch (_) {} }
    window.SC_zoneKey = KEY;
    function label() {
        let el = document.getElementById('scZoneChip');
        const host = document.getElementById('coordDisplay');
        if (!host) return;
        if (!el) {
            el = document.createElement('span'); el.id = 'scZoneChip';
            el.style.cssText = 'color:#ffd54f;font-weight:bold;margin-right:6px;font-size:11px;';
            host.parentNode.insertBefore(el, host);
        }
        el.textContent = activeCoordSys.replace('UTM', 'Z');
    }
    function sync() { document.querySelectorAll('#scGpsZone,#sysSelect,#scSetSys,#expSysSel').forEach(s => { if (s.value !== activeCoordSys && [...s.options].some(o => o.value === activeCoordSys)) s.value = activeCoordSys; }); label(); }
    let last = null;
    function tick() {
        if (typeof activeCoordSys === 'undefined') return;
        if (activeCoordSys !== last) { last = activeCoordSys; if(window.SC_gpsReproject)SC_gpsReproject();save(activeCoordSys); sync(); try { render(); } catch (_) {} }
    }
    function restore() {
        const k = stored() || DEF;
        if (valid(k)) activeCoordSys = k;
        last = activeCoordSys; if (!stored()) save(activeCoordSys); sync();
    }
    window.SC_zoneRestore = restore;
    window.addEventListener('load', () => { restore(); setTimeout(restore, 1200); setInterval(tick, 400); });
})();
