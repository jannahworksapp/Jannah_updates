// Number normalisation for text import/paste (additive; only touches text that needs it):
// Arabic-Indic and Persian digits, Arabic decimal/thousands marks, quoted thousands separators,
// and comma-decimal files (semicolon-separated, or whitespace-separated).
(function () {
    const prev = window.parseImportedText; if (typeof prev !== 'function') return;
    const DIG = { '\u0660': 0, '\u0661': 1, '\u0662': 2, '\u0663': 3, '\u0664': 4, '\u0665': 5, '\u0666': 6, '\u0667': 7, '\u0668': 8, '\u0669': 9, '\u06F0': 0, '\u06F1': 1, '\u06F2': 2, '\u06F3': 3, '\u06F4': 4, '\u06F5': 5, '\u06F6': 6, '\u06F7': 7, '\u06F8': 8, '\u06F9': 9 };
    window.SC_normNumText = function (raw) {
        let t = String(raw).replace(/[^\s,;\t"\u060C\u061B]+/g, tk => /^[\d\u0660-\u0669\u06F0-\u06F9\u066B\u066C.+\-\u2212]+$/.test(tk) ? tk.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => DIG[c]) : tk) // v274: ids/codes with Arabic digits stay verbatim
            .replace(/\u066B/g, '.').replace(/\u066C/g, '').replace(/\u060C/g, ',').replace(/\u061B/g, ';');
        const num = '[+-]?\\d+(?:,\\d+)?';
        return t.split(/\r?\n/).map(l => {
            // quoted number with thousands separators: "500,000.123"
            l = l.replace(/"([+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?)"/g, (m, g) => g.replace(/,/g, ''));
            // semicolon-separated: commas inside fields are decimal commas
            if (l.indexOf(';') >= 0) return l.split(';').map(f => /^\s*[+-]?\d+,\d+\s*$/.test(f) ? f.replace(',', '.') : f).join(',');
            // whitespace-separated numbers with decimal commas
            if (new RegExp('^\\s*' + num + '(?:\\s+' + num + ')+\\s*$').test(l) && /\d,\d/.test(l)) return l.replace(/[+-]?\d+,\d+/g, tk => /^[+-]?[1-9]\d{0,2},\d{3}$/.test(tk) ? tk.replace(',', '') : tk.replace(',', '.'));
            return l;
        }).join('\n');
    };
    window.parseImportedText = function (raw) {
        let t = raw; try { if (raw && !/<(coordinates|wpt|kml|gpx|LandXML)\b/i.test(raw)) t = window.SC_normNumText(raw); } catch (_) { } // markup (KML, GPX) is text, not number columns
        return prev.call(this, t);
    };
})();
