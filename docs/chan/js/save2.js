// SurveyCAD Pro - SAVE / SAVE AS (AutoCAD-literal, v85).
// SAVE (= QSAVE): saves the open drawing in place, no dialog, toast says where and when. If the drawing has no name yet it behaves as SAVE AS.
// SAVE AS: asks for a name and a format (.scad project / DXF / CSV points) and a destination through the device save dialog.
(function () {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const cur = () => { try { return window.SC_dwg.store().current; } catch (_) { return null; } };
    const hhmmss = () => new Date().toTimeString().slice(0, 8);
    window.SC_lastSaved = null;
    window.SC_qsave = function () {
        const nm = cur();
        if (!nm) { window.SC_saveAs(); return; }
        window.SC_saveOK = true; window.SC_dwg.saveCurrent(nm);
        const pts = entities.filter(e => e.type === 'point').length;
        window.SC_lastSaved = { name: nm, at: Date.now(), items: entities.length };
        const msg = 'SAVED / تم الحفظ: ' + nm + '\n' + entities.length + (entities.length === 1 ? ' item' : ' items') + ' (' + pts + (pts === 1 ? ' point' : ' points') + ') at ' + hhmmss() + '\nWhere: this device (app storage). Choose a file location below.';
        if (window.SC_saveOK === false) {
            window.SC_lastSaved = null;
            if (window.SC_toast) window.SC_toast(window.SC_saveBigOnly ? window.SC_tv('⚠ SAVED TO DEVICE BUT NOT IN RECENT LIST: {name}\nStorage list is full. Use Save As to a file to be safe.', { name: nm }) : window.SC_tv('✖ NOT SAVED: {name}\nDevice storage is full. The board is still unsaved. Use Save As to a file.', { name: nm }), 9000);
            try { cmdPrompt.innerText = 'QSAVE FAILED: ' + nm + ' not saved'; } catch (_) {}
            if (!window.SC_qsaveNoAsk) { try { window.SC_saveAs(); } catch (_) {} }
            return nm;
        }
        if (window.SC_toast) window.SC_toast(msg, 5000);
        try { cmdPrompt.innerText = 'QSAVE: ' + nm + ' saved at ' + hhmmss(); } catch (_) {}
        if (!window.SC_qsaveNoAsk) { try { window.SC_saveAs(); } catch (_) {} }
        return nm;
    };
    window.SC_saveAs = function () {
        { const o = document.getElementById('scSaveAsDlg'); if (o) o.remove(); }
        const d = document.createElement('div'); d.id = 'scSaveAsDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        const nm = cur() || ('Site_' + new Date().toISOString().slice(0, 10));
        const opt = (v, t, sel) => '<option value="' + v + '"' + (sel ? ' selected' : '') + '>' + t + '</option>';
        const st = 'width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:15px;padding:0 10px;box-sizing:border-box;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);max-height:calc(100vh - 16px);overflow-y:auto;box-sizing:border-box;color:#e6edf3;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">SAVE AS / حفظ باسم</div>' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">File name / اسم الملف</label><input id="scSaNm" value="' + esc(nm) + '" style="' + st + '">' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">Format / الصيغة</label><select id="scSaFm" style="' + st + '">' +
            opt('scad', 'JannahCAD project (.scad)', true) + opt('dxf', 'AutoCAD DXF (.dxf)') + opt('csv', 'Points CSV (.csv)') + '</select>' +
            '<div id="scSaDest" style="font-size:12px;color:#8b949e;margin-top:8px;line-height:1.5"></div>' +
            '<button id="scSaGo2" style="width:100%;min-height:46px;margin-top:12px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;position:sticky;bottom:54px;z-index:2;">Save / حفظ</button>' +
            '<button id="scSaNo2" style="width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;position:sticky;bottom:0;z-index:2;">Cancel / إلغاء</button></div>';
        document.body.appendChild(d);
        const g = id => document.getElementById(id);
        const dest = () => { const apk = !!(window.SCAndroid && SCAndroid.saveFile); const n = (g('scSaNm').value || '').trim().replace(/[\\/:*?"<>|]/g, '_') || 'name'; const f = g('scSaFm').value; const ext = f === 'csv' ? 'csv' : f === 'dxf' ? 'dxf' : 'scad'; const fn = esc(n) + '.' + ext;
            g('scSaDest').innerHTML = (window.SC_pickMode && SC_pickMode()) ? 'The phone Save screen opens: you choose the folder and the name (<b>' + fn + '</b>). The real saved path is shown after saving.<br>The project is also kept inside the app under this name.' : (apk ? 'Will be saved to: <b>Internal storage &gt; Download &gt; ' + fn + '</b> (Files app &gt; Downloads). If the name exists, the phone adds a number.<br>This old app version has no place chooser: install the new JannahCAD APK to choose the folder.' : 'Will be saved by your browser: <b>Downloads folder</b> (or the save dialog it opens). A browser does not tell the exact folder.') + '<br>The project is also kept inside the app under this name.'; };
        g('scSaNm').oninput = dest; g('scSaFm').onchange = dest; dest();
        g('scSaNo2').onclick = () => d.remove();
        g('scSaGo2').onclick = async () => {
            const name = (g('scSaNm').value || '').trim().replace(/[\\/:*?"<>|]/g, '_'), fmt = g('scSaFm').value;
            if (!name) { g('scSaNm').style.borderColor = '#f85149'; return; }
            d.remove();
            if (fmt === 'scad') {
                const s = window.SC_dwg.store();
                if (s.list[name] && name !== cur() && !confirm('Replace "' + name + '"? / استبدال؟')) return;
                window.SC_dwg.saveCurrent(name);
                const payload = JSON.stringify({ app: 'SurveyCAD Pro', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: entities, idTags: idTags }, null, entities.length > 3000 ? 0 : 2);
                const res = await window.SC_saveFile(payload, name + '.scad', 'application/json', 'auto');
                window.SC_lastSaved = { name, at: Date.now(), items: entities.length };
                try { cmdPrompt.innerText = 'SAVE AS: ' + res; } catch (_) {}
            } else {
                window.SC_saPreset = { scope: fmt === 'csv' ? 'pts' : 'all', fmt: fmt, name: name };
                openDynamicModal('export');
            }
        };
    };

    // ---- one confirmation for EVERY file write (Save As, exports DXF/CSV/PDF/points, reports): shown only after the write
    // path returned, with the real result text. Download = triggered (the browser cannot confirm completion), picker = written, share = sent.
    (function wrap() {
        const orig = window.SC_saveFile; if (typeof orig !== 'function' || orig.__wrapped) return;
        const w = async function (text, filename, mime, where) {
            let res;
            try { res = await orig.apply(this, arguments); } catch (e) { res = 'SAVE FAILED: ' + ((e && e.message) || e); }
            const kb = Math.max(1, Math.round(((text && text.length) || 0) / 1024)) + ' KB';
            let head = '\u2714 SAVED / \u062A\u0645 \u0627\u0644\u062D\u0641\u0638';
            if (/CANCELLED/i.test(res)) head = '\u2716 NOT SAVED (cancelled) / \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062D\u0641\u0638';
            else if (/FAILED/i.test(res)) head = '\u2716 NOT SAVED / \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062D\u0641\u0638';
            else if (/^DOWNLOADED/i.test(res)) head += ' (download started)';
            if (window.SC_toast) window.SC_toast(head + '\n' + filename + ' (' + kb + ')\n' + res, 7000);
            return res;
        };
        w.__wrapped = true; window.SC_saveFile = w;
    })();
    // v89: the periodic auto-save is OFF. Saving is manual only (Save / Save As). Optional timer: Settings > Auto-save (default Off).
    window.SC_autosaveTick = () => { sig = '__force__'; };
})();
