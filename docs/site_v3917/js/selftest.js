// SurveyCAD Pro - SELF-TEST (v90). Starts every board command from the command tree and reports a green / red table.
// GREEN = the command responded (tool armed, dialog opened, prompt changed or data changed) with no error.
// YELLOW = no visible response (possible stub). RED = it threw an error. SKIP = has a side effect (file, delete, new project).
// This proves a command STARTS. Formulas and numbers are proven by the separate hard-number tests.
(function () {
    const SKIP = /New Project|Android App|Delete Item|Undo|Redo|Save Project|Open File|Import|Export|Toggle Labels|Interface:|Pan \/ Move/;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    function overlays() {
        return [...document.querySelectorAll('.sc-hm-dlg,#scLblDlg,#scSaveAsDlg,#scNewDwg,#scOpenDwg,#scDwList,#scImpOpts,.sc-modal,#universalModal')]
            .filter(e => e.id !== 'scSelfTest' && (getComputedStyle(e).display !== 'none' && e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none')).length;
    }
    function reset() {
        try { if (typeof cancelCommand === 'function') cancelCommand(); } catch (e) {}
        document.querySelectorAll('#scSaveAsDlg,#scNewDwg,#scOpenDwg,#scDwList,.sc-hm-dlg,#scLblDlg,#scImpOpts').forEach(e => e.remove());
        const m = document.getElementById('universalModal'); if (m) m.style.display = 'none';
        try { window.SC_hideQuickMenu && window.SC_hideQuickMenu(); } catch (e) {}
    }
    function leaves(nodes, path, out) {
        nodes.forEach(n => {
            if (n.kind === 'folder') leaves(n.children || [], path.concat(n.title), out);
            else if (n.kind === 'cmd') out.push({ path: path.join(' > '), node: n });
        });
        return out;
    }
    window.SC_selfTestRun = async function (onRow) {
        const list = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], [], []);
        const errs = []; const onErr = e => errs.push(e.message || String(e));
        window.addEventListener('error', onErr);
        const rows = [];
        const keep = JSON.stringify(entities);
        for (const it of list) {
            const t = it.node.title; let res;
            if (SKIP.test(t)) res = { s: 'SKIP', why: 'side effect (file / delete / new)' };
            else {
                reset(); await sleep(60);
                const before = { tool: activeTool, ov: overlays(), pr: (window.cmdPrompt && cmdPrompt.innerText) || '', n: entities.length };
                const e0 = errs.length; let thrown = null;
                try { const r = it.node.run(); if (r && r.then) await r.catch(e => { thrown = e; }); } catch (e) { thrown = e; }
                await sleep(260);
                const after = { tool: activeTool, ov: overlays(), pr: (window.cmdPrompt && cmdPrompt.innerText) || '', n: entities.length };
                const changed = before.tool !== after.tool || after.ov > before.ov || before.pr !== after.pr || before.n !== after.n;
                if (thrown || errs.length > e0) res = { s: 'RED', why: String(thrown ? (thrown.message || thrown) : errs[errs.length - 1]) };
                else if (changed) res = { s: 'GREEN', why: before.tool !== after.tool ? 'tool ' + after.tool : after.ov > before.ov ? 'dialog opened' : 'prompt / data changed' };
                else res = { s: 'YELLOW', why: 'no visible response' };
            }
            const row = Object.assign({ path: it.path, title: t }, res); rows.push(row); if (onRow) onRow(row);
        }
        reset(); window.removeEventListener('error', onErr);
        try { entities.length = 0; JSON.parse(keep).forEach(x => entities.push(x)); render(); } catch (e) {}
        return rows;
    };
    function showPanel() {
        if (window.SC_closeDrawer) window.SC_closeDrawer();
        let p = document.getElementById('scSelfTest'); if (p) p.remove();
        p = document.createElement('div'); p.id = 'scSelfTest';
        p.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:#0d1117;color:#e6edf3;font:12px sans-serif;overflow:auto;padding:8px;';
        p.innerHTML = '<div style="display:flex;gap:8px;align-items:center;position:sticky;top:0;background:#0d1117;padding:4px 0;"><b style="flex:1">Self-Test</b><span id="scStSum"></span><button id="scStX" style="min-height:34px;padding:0 12px;">Close</button></div><table id="scStT" style="width:100%;border-collapse:collapse;"></table>';
        document.body.appendChild(p);
        p.querySelector('#scStX').onclick = () => { reset(); p.remove(); };
        const T = p.querySelector('#scStT'); const col = { GREEN: '#2ea043', YELLOW: '#d29922', RED: '#f85149', SKIP: '#8b949e' };
        const cnt = { GREEN: 0, YELLOW: 0, RED: 0, SKIP: 0 };
        window.SC_selfTestRun(r => {
            cnt[r.s]++; p.querySelector('#scStSum').innerText = 'G ' + cnt.GREEN + ' / Y ' + cnt.YELLOW + ' / R ' + cnt.RED + ' / skip ' + cnt.SKIP;
            const tr = document.createElement('tr'); tr.style.borderBottom = '1px solid #21262d';
            tr.innerHTML = '<td style="padding:4px;color:#8b949e">' + r.path + '</td><td style="padding:4px">' + r.title + '</td><td style="padding:4px;color:' + col[r.s] + ';font-weight:bold">' + r.s + '</td><td style="padding:4px;color:#8b949e">' + r.why + '</td>';
            T.appendChild(tr);
        }).then(rows => { window.SC_selfLast = new Date().toLocaleTimeString() + ' G' + cnt.GREEN + ' Y' + cnt.YELLOW + ' R' + cnt.RED; window.SC_selfRows = rows; });
    }
    document.addEventListener('click', e => { if (e.target && e.target.id === 'scSelfRun') showPanel(); });
})();
