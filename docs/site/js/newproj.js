// SurveyCAD Pro - New Project guard (additive): never wipes silently.
// Save / Save As (name) / Discard / Cancel. Named drawings live in SC_Drawings (drawings.js store).
(function () {
    const LS = 'SC_Drawings';
    const st = () => { try { return JSON.parse(localStorage.getItem(LS)) || { current: null, list: {} }; } catch (_) { return { current: null, list: {} }; } };
    const put = s => { try { localStorage.setItem(LS, JSON.stringify(s)); return true; } catch (_) { return false; } };
    const orig = window.newProject;
    function saveAs(name) {
        const s = st(); s.list[name] = { entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers), updatedAt: Date.now() }; s.current = name; return put(s);
    }
    function doNew() {
        const s = st(); s.current = null; put(s);          // so pagehide cannot overwrite the saved drawing with the empty one
        saveHistory(); entities = []; idTags = []; selectedIndices.clear(); try { SC_resetLayers(); } catch (_) {}
        try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {} try { localStorage.removeItem('SC_DraftV1'); } catch (_) {}
        closeModal(); zoomExtents(); render(); cmdPrompt.innerText = 'NEW PROJECT';
    }
    window.newProject = function () {
        if (!entities.length) { doNew(); return; }
        const cur = st().current;
        const d = document.createElement('div'); d.id = 'scNewDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9998;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => `<button id="${id}" style="display:block;width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:${bg};color:#fff;font-size:15px;font-weight:bold;">${t}</button>`;
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);color:#e6edf3;">' +
            '<div style="font-size:17px;font-weight:bold;text-align:center;">مشروع جديد<br>New project</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;text-align:center;">سيتم مسح الرسم الحالي (' + entities.length + ') . هل تريد حفظه؟ / Current drawing (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ') will be cleared.</div>' +
            '<input id="scNewName" placeholder="Name / الاسم" value="' + (cur || '').replace(/"/g, '') + '" style="width:100%;min-height:44px;box-sizing:border-box;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;padding:0 10px;font-size:15px;">' +
            B('scNewSave', 'حفظ ثم جديد / Save then New', '#238636') +
            B('scNewDisc', 'تجاهل / Discard', '#b62324') +
            B('scNewCancel', 'إلغاء / Cancel', '#21262d') + '</div>';
        document.body.appendChild(d);
        /* v3274 (Main 23:52): closeModal() here closed the dialog the confirm was opened FROM (the point table), so
           «إلغاء» closed both and the table was gone. The confirm now sits on top and closes alone. */
        try { var _under = document.querySelector('.modal-backdrop, #universalModal'); if (_under) _under.style.setProperty('z-index', '9997', 'important'); } catch (_) { }
        const nm = document.getElementById('scNewName');
        document.getElementById('scNewCancel').onclick = () => { d.remove(); try { var _u = document.querySelector('.modal-backdrop, #universalModal'); if (_u) _u.style.removeProperty('z-index'); } catch (_) { } };
        document.getElementById('scNewDisc').onclick = () => { d.remove(); doNew(); };
        document.getElementById('scNewSave').onclick = () => {
            const n = nm.value.trim();
            if (!n) { nm.style.borderColor = '#f85149'; nm.focus(); return; }
            if (!saveAs(n)) { nm.style.borderColor = '#f85149'; cmdPrompt.innerText = 'SAVE FAILED (storage full?)'; return; }
            d.remove(); doNew();
        };
    };
})();
