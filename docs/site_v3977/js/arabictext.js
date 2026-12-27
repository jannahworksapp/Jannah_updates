// SurveyCAD Pro - TEXT folder (v124): write text in Arabic (right-to-left, shaped) or English, with a font choice and a height.
// Text follows the drawing's own settings by default (height = the drawing's most common text height, layer 0), like AutoCAD.
(function () {
    const FONTS = [
        ['naskh', 'Serif (system)', "'SC Naskh', serif"],
        ['kufi', 'Sans-serif (system)', "'SC Kufi', sans-serif"],
        ['sansar', 'Sans Arabic (system)', "'SC SansAr', sans-serif"],
        ['arial', 'Arial', 'Arial, sans-serif'],
        ['tahoma', 'Tahoma', "Tahoma, 'SC SansAr', sans-serif"],
        ['trad', 'Traditional Arabic', "'Traditional Arabic', 'SC Naskh', serif"],
        ['times', 'Times New Roman', "'Times New Roman', 'SC Naskh', serif"],
        ['mono', 'Courier (CAD style)', "'Courier New', monospace, 'SC Naskh'"]
    ];
    window.SC_textFonts = FONTS;
    const KEY = 'SC_TextStyle';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
    const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) {} };
    const num = t => (typeof window.SC_num === 'function') ? window.SC_num(t) : parseFloat(String(t).replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0)).replace(',', '.'));
    function defaultH() {
        const st = window.SC_drawingTextStyle && window.SC_drawingTextStyle();
        if (st) return st.h;
        if (typeof txtMode !== 'undefined' && txtMode === 'auto' && typeof txtHeightM === 'number' && txtHeightM > 0) return txtHeightM; // A4: the same height the labels use (Settings > text size)
        return +(14 / scale).toPrecision(3); // 14 screen px at the current zoom
    }
    function dialog(pt) {
        const S = load(), h0 = +(S.h > 0 ? S.h : defaultH()).toPrecision(12);
        let lang = (window.SC_inLang ? window.SC_inLang() : 'en');
        const opts = FONTS.map(f => '<option value="' + f[0] + '"' + (S.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('');
        const html = '<div class="m-row" style="gap:6px;"><button class="m-btn blue" id="scTxAr">Arabic (RTL) / عربي</button><button class="m-btn" id="scTxEn">English (LTR) / إنجليزي</button></div>' +
            '<textarea id="scTxIn" rows="3" style="width:100%;margin-top:8px;font-size:18px;" placeholder="Type text. Enter = new line / اكتب النص"></textarea>' +
            '<label class="sc-fm-lbl" for="scTxFont">Font / الخط</label><select id="scTxFont" style="width:100%;font-size:16px;">' + opts + '</select>' +
            '<label class="sc-fm-lbl" for="scTxH">Text height (m) / ارتفاع النص</label><input id="scTxH" type="text" inputmode="decimal" value="' + h0 + '">' +
            '<div id="scTxPrev" style="margin-top:8px;min-height:36px;font-size:22px;color:#e6edf3;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:6px;"></div>' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTxOk">ADD TEXT / إضافة النص</button></div>';
        // v287 (Main 04:42): the dock list must not stay over the text dialog - it covered the dialog and ate canvas taps.
        try { if (window.SC_dockClose) window.SC_dockClose(); } catch (_) { }
        showModal('Text / نص', html);
        { const w = setInterval(() => { const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') { clearInterval(w); if (activeTool === 'drawTextAr') { try { setPanMode(); } catch (_) {} } } }, 250); }
        const g = id => document.getElementById(id);
        const fam = () => (FONTS.find(f => f[0] === g('scTxFont').value) || FONTS[0])[2];
        const refresh = () => {
            g('scTxAr').classList.toggle('blue', lang === 'ar'); g('scTxEn').classList.toggle('blue', lang === 'en');
            const t = g('scTxIn'); t.dir = lang === 'ar' ? 'rtl' : 'ltr'; t.style.textAlign = lang === 'ar' ? 'right' : 'left';
            const p = g('scTxPrev'); p.dir = lang === 'ar' ? 'rtl' : 'ltr'; p.style.fontFamily = fam(); p.textContent = t.value || (lang === 'ar' ? 'نص تجريبي' : 'Sample text');
        };
        g('scTxAr').onclick = () => { lang = 'ar'; refresh(); }; g('scTxEn').onclick = () => { lang = 'en'; refresh(); };
        g('scTxIn').oninput = refresh; g('scTxFont').onchange = refresh; refresh();
        g('scTxOk').onclick = () => {
            const txt = g('scTxIn').value.replace(/\r/g, '').split('\n').map(l => l.trim()).join('\n').replace(/^\n+|\n+$/g, ''), h = num(g('scTxH').value);
            if (!txt) { cmdPrompt.innerText = 'Type the text first'; return; }
            if (!(h > 0)) { cmdPrompt.innerText = 'Text height must be a number greater than 0'; return; }
            const font = g('scTxFont').value; save({ lang, font, h });
            const st = window.SC_drawingTextStyle && window.SC_drawingTextStyle();
            const ent = { type: 'text', e: pt.e, n: pt.n, z: pt.z || 0, text: txt, h, font, rtl: lang === 'ar', layer: st ? st.layer : (window.SC_dl ? window.SC_dl('0') : '0') }; // v287 (Main 04:42): a new text goes on the current layer ("0"), like every other new item - it was hard-wired to DESIGN
            saveHistory(); entities.push(ent); try { if (typeof ensureLayer === 'function') ensureLayer(ent.layer); } catch (_) {}
            closeModal(); render(); try { setPanMode(); } catch (_) {} cmdPrompt.innerText = 'TEXT ADDED (' + (lang === 'ar' ? 'Arabic' : 'English') + ', ' + (FONTS.find(f => f[0] === font) || [])[1] + ', h ' + (+(+h).toPrecision(12)) + ' m)';
        };
    }
    toolHandlers.set('drawTextAr', pt => { dialog(pt); });
    window.SC_textStyleDialog = function () {
        const S = load();
        const opts = FONTS.map(f => '<option value="' + f[0] + '"' + (S.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('');
        showModal('Text Style', '<label class="sc-fm-lbl" for="scTsF">Default font</label><select id="scTsF" style="width:100%;font-size:16px;">' + opts + '</select>' +
            '<label class="sc-fm-lbl" for="scTsH">Default text height (m), empty = drawing\'s own</label><input id="scTsH" type="text" inputmode="decimal" value="' + (S.h > 0 ? S.h : '') + '">' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTsOk">SAVE</button></div>');
        document.getElementById('scTsOk').onclick = () => { const h = num(document.getElementById('scTsH').value); save({ lang: S.lang, font: document.getElementById('scTsF').value, h: h > 0 ? h : 0 }); closeModal(); cmdPrompt.innerText = 'TEXT STYLE SAVED'; };
    };
})();
(function(){function r(){if(window.SC_registerHelp)window.SC_registerHelp(/^Text \/ /,"<h4>TEXT: what it does</h4><p>Adds a text note to the drawing at the point you tap. It is a normal drawing text: it scales with the drawing, it zooms with it, and it is saved with it.</p><h4>Steps</h4><ol><li>Choose Draw > Text, then tap the position on the board.</li><li>Pick <b>Arabic (RTL)</b> or <b>English (LTR)</b>. This sets the direction of the box and of the saved text.</li><li>Type the text. Enter makes a new line. Each line is trimmed.</li><li>Pick a <b>Font</b>. The preview shows it. The fonts are the ones on the phone (system fonts).</li><li>Set the <b>Text height</b> in meters of the drawing. The default is the most common text height of the drawing, or 14 screen px at the current zoom.</li><li>Tap <b>ADD TEXT</b>. The command ends. To add another, start Text again.</li></ol><p>Closing the box with X also ends the command. The last language, font and height are remembered.</p>","<h4>\u0623\u0645\u0631 \u0627\u0644\u0646\u0635: \u0648\u0638\u064a\u0641\u062a\u0647</h4><p>\u064a\u0636\u064a\u0641 \u0646\u0635\u0627 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 \u0639\u0646\u062f \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u062a\u064a \u062a\u0636\u063a\u0637\u0647\u0627. \u0647\u0648 \u0646\u0635 \u0631\u0633\u0645 \u0639\u0627\u062f\u064a: \u064a\u0643\u0628\u0631 \u0648\u064a\u0635\u063a\u0631 \u0645\u0639 \u0627\u0644\u0631\u0633\u0645 \u0648\u064a\u062a\u062d\u0641\u0638 \u0645\u0639\u0647.</p><h4>\u0627\u0644\u062e\u0637\u0648\u0627\u062a</h4><ol><li>\u0627\u062e\u062a\u0631 Draw \u062b\u0645 Text \u062b\u0645 \u0627\u0636\u063a\u0637 \u0645\u0643\u0627\u0646 \u0627\u0644\u0646\u0635 \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u062d\u0629.</li><li>\u0627\u062e\u062a\u0631 <b>\u0639\u0631\u0628\u064a (RTL)</b> \u0623\u0648 <b>\u0625\u0646\u062c\u0644\u064a\u0632\u064a (LTR)</b>. \u062f\u0647 \u0628\u064a\u062d\u062f\u062f \u0627\u062a\u062c\u0627\u0647 \u0627\u0644\u0643\u062a\u0627\u0628\u0629.</li><li>\u0627\u0643\u062a\u0628 \u0627\u0644\u0646\u0635. Enter \u0633\u0637\u0631 \u062c\u062f\u064a\u062f. \u0643\u0644 \u0633\u0637\u0631 \u0628\u064a\u062a\u0646\u0636\u0641 \u0645\u0646 \u0627\u0644\u0645\u0633\u0627\u0641\u0627\u062a.</li><li>\u0627\u062e\u062a\u0631 <b>\u0627\u0644\u062e\u0637</b>. \u0627\u0644\u0645\u0639\u0627\u064a\u0646\u0629 \u0628\u062a\u0648\u0631\u064a\u0647. \u0627\u0644\u062e\u0637\u0648\u0637 \u0647\u064a \u062e\u0637\u0648\u0637 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0646\u0641\u0633\u0647.</li><li>\u062d\u062f\u062f <b>\u0627\u0631\u062a\u0641\u0627\u0639 \u0627\u0644\u0646\u0635</b> \u0628\u0627\u0644\u0645\u062a\u0631. \u0627\u0644\u0627\u0641\u062a\u0631\u0627\u0636\u064a \u0647\u0648 \u0623\u0643\u062b\u0631 \u0627\u0631\u062a\u0641\u0627\u0639 \u0646\u0635 \u0641\u064a \u0627\u0644\u0631\u0633\u0645\u060c \u0623\u0648 14 \u0628\u0643\u0633\u0644 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0639\u0646\u062f \u0627\u0644\u0632\u0648\u0645 \u0627\u0644\u062d\u0627\u0644\u064a.</li><li>\u0627\u0636\u063a\u0637 <b>ADD TEXT</b>. \u0627\u0644\u0623\u0645\u0631 \u0628\u064a\u0642\u0641\u0644. \u0644\u0625\u0636\u0627\u0641\u0629 \u0646\u0635 \u062a\u0627\u0646\u064a \u0627\u0628\u062f\u0623 \u0627\u0644\u0623\u0645\u0631 \u0645\u0646 \u062c\u062f\u064a\u062f.</li></ol><p>\u0642\u0641\u0644 \u0627\u0644\u0646\u0627\u0641\u0630\u0629 \u0628\u0640 X \u0628\u064a\u0642\u0641\u0644 \u0627\u0644\u0623\u0645\u0631 \u0643\u0645\u0627\u0646. \u0622\u062e\u0631 \u0644\u063a\u0629 \u0648\u062e\u0637 \u0648\u0627\u0631\u062a\u0641\u0627\u0639 \u0628\u064a\u062a\u062d\u0641\u0638\u0648\u0627.</p>")}if(window.SC_registerHelp)r();else window.addEventListener('load',r)})();
