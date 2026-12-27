// SurveyCAD Pro - LandXML IMPORT (v105). LandXML 1.x: CgPoints, Surfaces points, CoordGeom Line/Curve (as lines/arcs-by-3pts is not attempted: curves become 2-point chords).
// LandXML order is NORTHING EASTING [ELEVATION]. Values are taken as grid meters of the current zone (no unit conversion unless Imperial is declared).
(function () {
    const un = s => String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    const attr = (tag, k) => { const m = new RegExp('\\b' + k + '\\s*=\\s*"([^"]*)"', 'i').exec(tag); return m ? un(m[1]) : ''; };
    // v280 fix: some exporters write the decimal comma ("3394639,42776972 5580312,09152585 184,95").
    // A comma is a decimal separator only when the text has no dot and no single token holds more than one
    // comma; every other case keeps the old rule where commas separate values.
    const nums = s => {
        const str = String(s || '').trim();
        if (!str) return [];
        const toks = str.split(/\s+/).filter(Boolean);
        const decComma = !/\./.test(str) && toks.some(t => t.indexOf(',') >= 0) && toks.every(t => (t.match(/,/g) || []).length <= 1);
        const parts = decComma ? toks.map(t => t.replace(',', '.')) : str.split(/[\s,]+/);
        return parts.map(parseFloat).filter(x => !isNaN(x));
    };
    window.SC_parseLandXML = function (raw) {
        const out = [];
        let f = 1;
        if (/<Imperial\b/i.test(raw)) f = /linearUnit="USSurveyFoot"/i.test(raw) ? 1200 / 3937 : 0.3048;
        const PT = {}; // CgPoint name -> {e,n} so a Line/Curve Start/End can name its point instead of repeating it
        const addPt = (id, v, code) => {
            if (v.length < 2) return null;
            const p = { type: 'point', id: id || ('P' + (out.length + 1)), e: v[1] * f, n: v[0] * f, z: (v[2] || 0) * f, code: code || '', layer: 'POINTS' };
            out.push(p); return p;
        };
        let m;
        const cg = /<CgPoint\b([^>]*)>([^<]*)<\/CgPoint>/gi;
        while ((m = cg.exec(raw)) !== null) {
            const nm = attr(m[1], 'name') || attr(m[1], 'oID');
            const p = addPt(nm, nums(m[2]), attr(m[1], 'code') || attr(m[1], 'desc'));
            if (p && nm && !PT[nm]) PT[nm] = { e: p.e, n: p.n };
        }
        const sp = /<P\b([^>]*)>([^<]*)<\/P>/g;
        while ((m = sp.exec(raw)) !== null) { const v = nums(m[2]); if (v.length >= 3) addPt(attr(m[1], 'id'), v, 'SURF'); }
        // v280 fix: Start/End either carry the coordinates inline or only a pntRef that names a CgPoint.
        const endOf = (blk, which) => {
            const re = new RegExp('<' + which + '\\b([^>]*?)(?:/>|>([^<]*)</' + which + '>)', 'i');
            const mm = re.exec(blk); if (!mm) return null;
            const ref = attr(mm[1] || '', 'pntRef');
            if (ref) return PT[ref] || null;
            const v = nums(mm[2] || ''); if (v.length < 2) return null;
            return { e: v[1] * f, n: v[0] * f };
        };
        const addGeom = blk => {
            const a = endOf(blk, 'Start'), b = endOf(blk, 'End');
            if (!a || !b) return;
            out.push({ type: 'line', p1: { e: a.e, n: a.n, z: 0 }, p2: { e: b.e, n: b.n, z: 0 }, layer: 'IMPORT' });
        };
        const ln = /<Line\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Line>)/gi;
        while ((m = ln.exec(raw)) !== null) if (m[2]) addGeom(m[2]);
        const cv = /<Curve\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Curve>)/gi;
        while ((m = cv.exec(raw)) !== null) if (m[2]) addGeom(m[2]);
        return out;
    };
})();
