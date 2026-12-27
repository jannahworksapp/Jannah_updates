// SurveyCAD Pro v155 - cadkit (MIT OR Apache-2.0) document -> the entity shape dwg.js imports.
const acadTxt = t => t == null ? t : String(t).replace(/%%%/g, '\u0001').replace(/%%[cC]/g, '\u00D8').replace(/%%[dD]/g, '\u00B0').replace(/%%[pP]/g, '\u00B1').replace(/%%[uUoO]/g, '').replace(/\u0001/g, '%');
export function aciHex(i) {
    const B = { 1: 'ff0000', 2: 'ffff00', 3: '00ff00', 4: '00ffff', 5: '0000ff', 6: 'ff00ff', 7: 'ffffff', 8: '808080', 9: 'c0c0c0' };
    if (B[i]) return parseInt(B[i], 16);
    if (i >= 250 && i <= 255) { const g = [51, 91, 132, 173, 214, 255][i - 250]; return (g << 16) | (g << 8) | g; }
    if (i >= 10 && i <= 249) {
        const h = Math.floor((i - 10) / 10) * 15, k = (i - 10) % 10, S = k % 2 ? 0.5 : 1, V = [1, 1, .65, .65, .5, .5, .3, .3, .15, .15][k];
        const f = n => { const a = (n + h / 60) % 6, v = V * (1 - S * Math.max(0, Math.min(a, 4 - a, 1))); return Math.round(v * 255); };
        return (f(5) << 16) | (f(3) << 8) | f(1);
    }
    return 0x8b949e;
}
const col = c => !c ? 0 : c.type === 'rgb' ? ((c.r << 16) | (c.g << 8) | c.b) : c.type === 'aci' ? aciHex(c.index) : 0;
const P = p => ({ x: p ? p.x : 0, y: p ? p.y : 0, z: p ? (p.z || 0) : 0 });
let LTM = {}, LAYLT = {}, LTS = 1, LAYLW = {};
function conv(en) {
    const k = en.kind || {}, L = en.layer, t = k.type, o = { layer: L };
    if (en.visible === false) o.inv = true;
    { let ln = en.linetype; if (!ln || /^by_?layer$/i.test(ln)) ln = LAYLT[L]; if (/^by_?block$/i.test(ln || '')) o.ltblk = true; else if (ln && LTM[ln]) { let ls = +((en.props || {})['dwg.linetype_scale']) > 0 ? +en.props['dwg.linetype_scale'] : 1; if (ls > 100) ls = 1; /* huge per-object scales would hide the line */ o.lt = LTM[ln].map(v => v * LTS * ls); } }
    { let w = en.lineweight; if (!w || w.type === 'by_layer') w = LAYLW[L]; if (w && w.type === 'millimeters' && w.value >= 0) o.lw = w.value > 0 ? w.value : 0.01; }
    { const c = en.color; if (c && c.type === 'aci' && c.index >= 1 && c.index <= 255) o.ecol = aciHex(c.index); else if (c && c.type === 'rgb') o.ecol = (c.r << 16) | (c.g << 8) | c.b; else if (c && c.type === 'by_block') o.eblk = true; }
    switch (t) {
        case 'line': return Object.assign(o, { type: 'LINE', startPoint: P(k.start), endPoint: P(k.end) });
        case 'polyline': return Object.assign(o, { type: 'LWPOLYLINE', pw: (k.vertices || []).reduce((m, v) => Math.max(m, v.start_width || 0, v.end_width || 0), 0), flag: k.closed ? 1 : 0, vertices: (k.vertices || []).map(v => ({ x: v.position.x, y: v.position.y, z: v.position.z || 0, bulge: v.bulge || 0 })) });
        case 'circle': return Object.assign(o, { type: 'CIRCLE', center: P(k.center), radius: k.radius });
        case 'arc': return Object.assign(o, { type: 'ARC', center: P(k.center), radius: k.radius, startAngle: k.start_angle, endAngle: k.end_angle });
        case 'point': return Object.assign(o, { type: 'POINT', position: P(k.position) });
        case 'text': return Object.assign(o, { type: 'TEXT', text: acadTxt(k.value), startPoint: P(k.position), textHeight: k.height || 0, rotation: k.rotation || 0, ha: k.halign, va: k.valign, wf: k.width_factor, sty: k.style });
        case 'm_text': return Object.assign(o, { type: 'MTEXT', text: acadTxt(k.plain != null ? k.plain : k.value), insertionPoint: P(k.position), textHeight: k.height, rotation: k.rotation || 0, att: k.attachment, sty: k.style, rw: (k.rect_width != null ? k.rect_width : k.rectWidth != null ? k.rectWidth : k.width) || 0 });
        case 'spline': return Object.assign(o, { type: 'SPLINE', flag: k.closed ? 1 : 0, fitPoints: (k.fit_points || []).map(P), controlPoints: (k.control_points || []).map(P) });
        case 'face': { const p = k.points || []; return Object.assign(o, { type: '3DFACE', corner1: P(p[0]), corner2: P(p[1]), corner3: P(p[2]), corner4: P(p[3] || p[2]) }); }
        case 'leader': return Object.assign(o, { type: 'LWPOLYLINE', flag: 0, arrow: k.arrowhead ? 1 : 0, vertices: (k.vertices || []).map(v => ({ x: v.x, y: v.y, z: v.z || 0, bulge: 0 })) });
        case 'ellipse': if (k.center && k.major_axis) return Object.assign(o, { type: 'ELLIPSE', center: P(k.center), majorAxisEndPoint: P(k.major_axis), axisRatio: k.ratio, startAngle: k.start_param || 0, endAngle: k.end_param != null ? k.end_param : 2 * Math.PI }); return Object.assign(o, { type: 'ELLIPSE?' });
        case 'insert': return Object.assign(o, { type: 'INSERT', nz: k.normal && k.normal.z < 0 && !k.normal.x && !k.normal.y ? -1 : 1, name: k.block, insertionPoint: P(k.position), xScale: k.scale ? k.scale.x : 1, yScale: k.scale ? k.scale.y : 1, rotation: k.rotation || 0, columnCount: k.columns || 1, rowCount: k.rows || 1, columnSpacing: k.column_spacing || 0, rowSpacing: k.row_spacing || 0,
            attribs: (en.attributes || []).map((a, ai) => ({ type: 'ATTRIB', layer: a.layer || L, hidden: (ATTVIS && ATTVIS[en.id]) ? ATTVIS[en.id][ai] === false : (!!a.invisible || !!(en.kind && en.kind.block && HIDTAG[en.kind.block] && HIDTAG[en.kind.block][a.tag])), tag: a.tag, text: { startPoint: P(a.position), text: a.value, textHeight: (a.display && a.display.height) || 0, rotation: (a.display && a.display.rotation) || 0, ha: a.display && a.display.halign, va: a.display && a.display.valign, wf: a.display && a.display.height ? a.display.width / a.display.height : 1 } })) });
        case 'hatch': { const loops = (k.loops || []).map(lp => { const segs = []; (lp.edges || []).forEach(ed => { const pts = []; if (ed.type === 'line') { pts.push([ed.start.x, ed.start.y, 0], [ed.end.x, ed.end.y, 0]); } else if (ed.type === 'polyline' && ed.vertices) { ed.vertices.forEach(v => pts.push([v.x != null ? v.x : v.position.x, v.y != null ? v.y : v.position.y, 0])); } else if (ed.center && ed.radius != null) { const a0 = ed.start_angle || 0; let a1 = ed.end_angle != null ? ed.end_angle : 2 * Math.PI; if (a1 <= a0) a1 += 2 * Math.PI; for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push([ed.center.x + ed.radius * Math.cos(a), ed.center.y + ed.radius * Math.sin(a), 0]); } } else if (ed.start && ed.end) { pts.push([ed.start.x, ed.start.y, 0], [ed.end.x, ed.end.y, 0]); } if (pts.length) segs.push(pts); }); const out = []; const d2 = (p, q) => (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); const used = new Array(segs.length).fill(false); if (segs.length) { let cur = segs[0]; used[0] = true; out.push(...cur); for (let n = 1; n < segs.length; n++) { const last = out[out.length - 1]; let bi = -1, bd = Infinity, brev = false; for (let i = 0; i < segs.length; i++) { if (used[i]) continue; const s0 = segs[i][0], s1 = segs[i][segs[i].length - 1]; const da = d2(last, s0), db = d2(last, s1); if (da < bd) { bd = da; bi = i; brev = false; } if (db < bd) { bd = db; bi = i; brev = true; } } used[bi] = true; const sg = brev ? segs[bi].slice().reverse() : segs[bi]; out.push(...sg); } } return out; }); return Object.assign(o, { type: 'HATCHOUT', loops: loops, solid: !!k.solid, hpl: (en.props || {})['dwg.hatch_pattern_lines'] || null, hang: k.pattern_angle || 0, hsc: k.pattern_scale || 1 }); }
        case 'dimension': return Object.assign(o, { type: 'INSERT', name: k.block, insertionPoint: { x: 0, y: 0, z: 0 }, xScale: 1, yScale: 1, rotation: 0, columnCount: 1, rowCount: 1, columnSpacing: 0, rowSpacing: 0, attribs: [], isDim: true });
        case 'mesh': return Object.assign(o, { type: 'MESHOUT', vertices: (k.vertices || []).map(P), faces: k.faces || [] });
        case 'unknown': {
            const nm = String(k.type_name || 'unknown').replace(/^dwg\./, '').toUpperCase(), pr = en.props || {};
            if (nm === 'MLINE' && pr['dwg.vertices']) return Object.assign(o, { type: 'MLINEOUT', pts: pr['dwg.vertices'], closed: !!pr['dwg.closed'] });
            if (nm === 'TOLERANCE' && pr['dwg.text']) return Object.assign(o, { type: 'TOLOUT', text: acadTxt(pr['dwg.text']), p: pr['dwg.insertion_point'] || [0, 0, 0], h: 0 });
            if (nm === 'ACAD_TABLE') return Object.assign(o, { type: 'ACAD_TABLE', id: en.id });
            return Object.assign(o, { type: 'UNK_' + nm });
        }
        default: return Object.assign(o, { type: String(t || 'UNKNOWN').toUpperCase() });
    }
}
let HIDTAG = {}; let ATTVIS = null;
export function toDb(j, extra) {
    LTS = +((j.props || {})['dwg.header.LTSCALE']) || 1; LTM = {}; (j.linetypes || []).forEach(t => { if (t.pattern && t.pattern.length > 1) LTM[t.name] = t.pattern; }); LAYLT = {}; LAYLW = {}; (j.layers || []).forEach(l => { LAYLT[l.name] = l.linetype; LAYLW[l.name] = l.lineweight; });
    ATTVIS = (extra && extra.attvis) || null; HIDTAG = {}; (j.blocks || []).forEach(b => (b.entities || []).forEach(e => { if (e.visible === false && e.kind && e.kind.type_name === 'dwg.ATTDEF' && e.props && e.props['dwg.tag']) { (HIDTAG[b.name] = HIDTAG[b.name] || {})[e.props['dwg.tag']] = 1; } }));
    const layers = (j.layers || []).map(l => ({ name: l.name, id: l.id, color: col(l.color), off: l.visible === false, frozen: !!l.frozen })); // v3810: id kept (the DWG handle the narrow rebar reader reports) - nothing else reads it
    const m = (j.models || []).find(x => x.kind === 'model') || (j.models || [])[0] || { entities: [] };
    const ents = (m.entities || []).map(conv);
    const byId = {}; (j.blocks || []).forEach(b => { byId[b.id] = b; });
    const unplacedTables = [];
    for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (e.type === 'UNK_MULTILEADER') { const src = (m.entities || [])[i]; const ml = extra && extra.mleaders && extra.mleaders[src.id]; if (ml) ents[i] = { layer: e.layer, type: 'MLEADOUT', text: ml.text, p: ml.p, h: ml.h, rot: ml.rot, lines: ml.lines }; } }
    for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (e.type === 'ACAD_TABLE') { const src = (m.entities || [])[i]; const pos = extra && extra.tablePos && extra.tablePos[src.id]; const b = byId[(extra && extra.tableBlock && extra.tableBlock[src.id]) || (src.id + 1)]; if (pos && b && /^\*T/i.test(b.name)) { ents[i] = Object.assign({ layer: e.layer, ecol: e.ecol, eblk: e.eblk }, { type: 'INSERT', name: b.name, insertionPoint: { x: pos.x, y: pos.y, z: pos.z || 0 }, xScale: 1, yScale: 1, rotation: 0, columnCount: 1, rowCount: 1, columnSpacing: 0, rowSpacing: 0, attribs: [], isTable: true }); } else { e.type = 'UNK_ACAD_TABLE'; unplacedTables.push(src.id); } } }
    // Speed: convert only the blocks the drawing really uses (model space INSERTs, nested up to the importer's depth). Unused blocks can hold tens of thousands of entities.
    const raw = {}; (j.blocks || []).forEach(b => { raw[b.name] = b; });
    const need = new Set(), out = [];
    const walk = list => list.forEach(e => { if (e.type === 'INSERT' && e.name != null && !need.has(e.name)) { need.add(e.name); const b = raw[e.name]; if (b) { const ce = (b.entities || []).map(conv); out.push({ name: b.name, basePoint: P(b.base_point), entities: ce }); walk(ce); } } });
    walk(ents);
    // v257 (21): paper-space layouts are not imported (this app draws model space only). Count them and their items here so
    // the import report can say so instead of dropping them silently.
    let _lay = { n: 0, items: 0, names: [] };
    try {
        const _ls = (j.models || []).filter(x => x && x.kind && x.kind !== 'model');
        _lay = { n: _ls.length, items: _ls.reduce((a, x) => a + ((x.entities || []).length), 0), names: _ls.map(x => x.name).filter(Boolean).slice(0, 6) };
    } catch (_) { }
    return { tables: { LAYER: { entries: layers }, BLOCK_RECORD: { entries: out } }, entities: ents, layouts: _lay, meta: { pdmode: (j.props || {})['dwg.header.PDMODE'], pdsize: (j.props || {})['dwg.header.PDSIZE'], unit: (() => { const u = j.units && j.units.unit; return (u === 'millimeter' || u === 'centimeter' || u === 'inch' || u === 'foot') ? u : ''; })(), unplacedTables: unplacedTables, warnings: (j.warnings || []).map(w => w.message), units: j.units, blocksTotal: (j.blocks || []).length, blocksUsed: out.length } };
}
