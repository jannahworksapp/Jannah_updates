// JannahCAD v191 - Autodesk Structural Detailing (RBCR_*) drawing. The DWG stores each rebar object's ready-made
// graphics (AutoCAD "proxy graphics"). This module decodes them. Runs only inside the DWG worker, only for drawings that
// contain RBCR objects. It never builds one big text string: the DXF bytes are scanned in place and each hex block is
// decoded as it is found, so phone memory stays low. Decoder written from scratch (own code, no third-party source).
'use strict';
  // ---- record type ids (observed + verified on STAIR drawing) ----
  var T = { CIRCLE: 2, CIRCLE3: 3, ARC: 4, ARC3: 5, POLYLINE: 6, POLYGON: 7, SHELL: 9, TEXT: 10, TEXT2: 11,
    COLOR: 14, MARKER: 19, LWEIGHT: 23, POLYLINE_N: 32, UTEXT: 38, UTEXT2: 33 };

function lineAt(u, p, n) { let q = p; while (q < n && u[q] !== 10) q++; let e = q; if (e > p && u[e - 1] === 13) e--; return { s: p, e: e, next: q + 1 }; }
const asStr = (u, a, b) => { let s = ''; for (let i = a; i < b; i++) s += String.fromCharCode(u[i]); return s; };
const hv = c => c < 58 ? c - 48 : (c | 32) - 87;
const MARK = 'ACAD_PROXY_ENTITY';
// decode statistics for the current scan: malformed records and record types that are named but not decoded
var ST = { bad: 0, skip: {} };
const NAMED = { 3: 'CIRCLE3', 4: 'ARC', 10: 'TEXT', 11: 'TEXT2', 33: 'UTEXT2' };
// u = DXF bytes. onEnt(ent) is called for every proxy entity found.
export function scanProxyEntities(u, onEnt) {
    const n = u.length, m = MARK.length, c0 = MARK.charCodeAt(0);
    let count = 0;
    for (let i = 4; i < n - m; i++) {
        if (u[i] !== c0) continue;
        let ok = true; for (let k = 1; k < m; k++) if (u[i + k] !== MARK.charCodeAt(k)) { ok = false; break; }
        if (!ok) continue;
        // must be the value line of group code 0 ("  0" on the line above) and a whole line
        if (u[i - 1] !== 10 || (u[i + m] !== 10 && u[i + m] !== 13)) continue;
        let b = i - 2; if (u[b] === 13) b--; let a = b; while (a > 0 && u[a] !== 10) a--; if (asStr(u, a, b + 1).trim() !== '0') continue;
        let p = i + m; p = lineAt(u, p, n).next;
        const ent = { handle: '', owner: '', layer: '0', aci: 256, classNum: 0, bytes: null };
        const parts = []; let total = 0;
        while (p < n) {
            const l1 = lineAt(u, p, n), code = parseInt(asStr(u, l1.s, l1.e), 10);
            if (code === 0) break;
            const l2 = lineAt(u, l1.next, n); p = l2.next;
            if (code === 310) { const len = (l2.e - l2.s) >> 1, o = new Uint8Array(len); for (let k = 0; k < len; k++) o[k] = (hv(u[l2.s + 2 * k]) << 4) | hv(u[l2.s + 2 * k + 1]); parts.push(o); total += len; }
            else { const v = asStr(u, l2.s, l2.e); if (code === 5) ent.handle = v.trim(); else if (code === 330 && !ent.owner) ent.owner = v.trim(); else if (code === 8) ent.layer = v; else if (code === 62) ent.aci = parseInt(v, 10); else if (code === 91) ent.classNum = parseInt(v, 10); }
        }
        if (total) { const all = new Uint8Array(total); let o = 0; parts.forEach(q => { all.set(q, o); o += q.length; }); ent.bytes = all; count++; onEnt(ent); }
        i = p - 1;
    }
    return count;
}

export function decodeProxyGraphics(bytes, ent) {
    ent = ent || {};
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var out = [];
    if (bytes.length < 8) return out;
    var total = dv.getUint32(0, true), n = dv.getUint32(4, true);
    if (total > bytes.length) total = bytes.length;
    var p = 8, aci = (ent.aci === undefined ? 256 : ent.aci), lw = -1, tc = null;
    function base(k) { return { k: k, layer: ent.layer || '0', aci: aci, tc: tc, lw: lw, handle: ent.handle || '', owner: ent.owner || '' }; }
    function pt(o) { return [dv.getFloat64(o, true), dv.getFloat64(o + 8, true), dv.getFloat64(o + 16, true)]; }
    function ustr(o, maxEnd) { var s = ''; while (o + 1 < maxEnd) { var c = dv.getUint16(o, true); o += 2; if (!c) break; s += String.fromCharCode(c); } return { s: s, end: o }; }
    for (var r = 0; r < n && p + 8 <= total; r++) {
      var sz = dv.getUint32(p, true), ty = dv.getUint32(p + 4, true), d = p + 8, e = p + sz;
      if (sz < 8 || e > bytes.length) { ST.bad++; break; }
      try {
        if (ty === T.COLOR) { var c = dv.getInt32(d, true); aci = (c >= 0 && c <= 256) ? c : 256; tc = null; }
        else if (ty === 22 && sz >= 12) { var tv = dv.getUint32(d, true), cm = tv >>> 24; if (cm === 0xC3) { aci = tv & 255; tc = null; } else if (cm === 0xC2) { tc = tv & 0xFFFFFF; } else { aci = 256; tc = null; } }
        else if (ty === T.LWEIGHT) { lw = dv.getInt32(d, true); }
        else if (ty === T.CIRCLE) { var c0 = pt(d), o = base('circle'); o.cx = c0[0]; o.cy = c0[1]; o.cz = c0[2]; o.r = dv.getFloat64(d + 24, true); out.push(o); }
        else if (ty === T.POLYLINE || ty === T.POLYGON || ty === T.POLYLINE_N) {
          var cnt = dv.getUint32(d, true), pts = [];
          for (var i = 0; i < cnt; i++) pts.push(pt(d + 4 + i * 24));
          var o2 = base('line'); o2.pts = pts; o2.closed = false;
          if (ty === T.POLYGON) { o2.k = 'solid'; }
          out.push(o2);
        }
        else if (ty === T.ARC3) {
          var a = pt(d), b = pt(d + 24), c3 = pt(d + 48);
          out.push(arcFrom3(a, b, c3, base('arc')));
        }
        else if (ty === T.SHELL) {
          var nv = dv.getUint32(d, true), v = [];
          for (var i2 = 0; i2 < nv; i2++) v.push(pt(d + 4 + i2 * 24));
          var q = d + 4 + nv * 24, fl = dv.getUint32(q, true); q += 4;
          var idx = [];
          for (var j = 0; j < fl; j++) idx.push(dv.getInt32(q + j * 4, true));
          var f = 0;
          while (f < idx.length) {
            var m = idx[f++]; if (m <= 0) { if (m < 0) f += -m; continue; }
            var face = idx.slice(f, f + m); f += m;
            for (var t = 1; t + 1 < face.length; t++) { // fan triangulation
              var s = base('solid'); s.pts = [v[face[0]], v[face[t]], v[face[t + 1]]]; if (s.pts[0] && s.pts[1] && s.pts[2]) out.push(s);
            }
          }
        }
        else if (ty === T.UTEXT) {
          var pos = pt(d), dir = pt(d + 48), u = ustr(d + 72, e);
          var q2 = u.end; q2 = d + 72 + (((u.end - (d + 72)) + 3) & ~3); // string field is padded to 4 bytes
          var nch = dv.getInt32(q2, true); q2 += 4; q2 += 4; // length, flag
          var h = dv.getFloat64(q2, true), wf = dv.getFloat64(q2 + 8, true);
          var o3 = base('text'); o3.x = pos[0]; o3.y = pos[1]; o3.z = pos[2]; o3.text = u.s; o3.height = h; o3.wf = wf;
          o3.rot = Math.atan2(dir[1], dir[0]);
          // font name = last UTF-16 string in record
          var fs = lastString(d + 72, e); if (fs) o3.font = fs;
          out.push(o3);
        }
        else if (NAMED[ty]) { ST.skip[NAMED[ty]] = (ST.skip[NAMED[ty]] || 0) + 1; }
        // everything else (extents, markers, layer/ltype ids, ...) is ignored on purpose
      } catch (err) { ST.bad++; }
      p = e;
    }
    function lastString(from, to) {
      var best = '', cur = '';
      for (var o = from; o + 1 < to; o += 2) { var c = dv.getUint16(o, true); if (c >= 32 && c < 127) cur += String.fromCharCode(c); else { if (cur.length >= 3 && /\./.test(cur)) best = cur; cur = ''; } }
      return best;
    }
    return out;
  }

  function arcFrom3(a, b, c, o) {
    var ax = a[0], ay = a[1], bx = b[0], by = b[1], cx = c[0], cy = c[1];
    var D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    o.p0 = a; o.p1 = b; o.p2 = c;
    if (SC_tol.below(Math.abs(D), SC_tol.M.TINY)) { o.k = 'line'; o.pts = [a, b, c]; o.closed = false; return o; }
    var a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy;
    var ux = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / D;
    var uy = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / D;
    o.cx = ux; o.cy = uy; o.cz = a[2]; o.r = Math.hypot(ax - ux, ay - uy);
    var cross = (bx - ax) * (cy - by) - (by - ay) * (cx - bx);
    var s = Math.atan2(ay - uy, ax - ux), e = Math.atan2(cy - uy, cx - ux);
    if (cross < 0) { var t = s; s = e; e = t; } // clockwise through b: swap so arc is CCW
    while (e <= s) e += 2 * Math.PI;
    o.a0 = s; o.a1 = e;
    return o;
  }


// primitives -> the entity shapes the DWG importer already understands (plus RBFILL for filled triangles)
export function primsToEntities(prims, aciHex) {
    const out = [], seen = new Set();
    for (const q of prims) {
        const key = q.k + '|' + q.layer + '|' + q.aci + '|' + q.tc + '|' + (q.pts ? q.pts.map(p => p[0] + ',' + p[1]).join(';') : [q.cx, q.cy, q.r, q.a0, q.a1, q.x, q.y, q.text, q.height].join(','));
        if (seen.has(key)) continue; seen.add(key);
        const o = { layer: q.layer, rb: 1 };
        if (q.tc != null) o.ecol = q.tc; else if (q.aci >= 1 && q.aci <= 255) o.ecol = aciHex(q.aci);
        if (q.k === 'line') {
            if (q.pts.length === 2) { o.type = 'LINE'; o.startPoint = { x: q.pts[0][0], y: q.pts[0][1], z: q.pts[0][2] }; o.endPoint = { x: q.pts[1][0], y: q.pts[1][1], z: q.pts[1][2] }; }
            else { o.type = 'POLYLINE3D'; o.flag = 0; o.vertices = q.pts.map(p => ({ x: p[0], y: p[1], z: p[2] })); }
        } else if (q.k === 'solid') { o.type = 'RBFILL'; o.pts = q.pts; }
        else if (q.k === 'circle') { o.type = 'CIRCLE'; o.center = { x: q.cx, y: q.cy, z: q.cz }; o.radius = q.r; }
        else if (q.k === 'arc') { o.type = 'ARC'; o.center = { x: q.cx, y: q.cy, z: q.cz }; o.radius = q.r; o.startAngle = q.a0; o.endAngle = q.a1; }
        else if (q.k === 'text') { o.type = 'TEXT'; o.text = q.text; o.startPoint = { x: q.x, y: q.y, z: q.z }; o.textHeight = q.height; o.rotation = q.rot; if (q.wf && Math.abs(q.wf - 1) > 1e-6) o.wf = q.wf; }
        else continue;
        out.push(o);
    }
    return out;
}
export function rbcrFromDxfBytes(u, aciHex) {
    ST = { bad: 0, skip: {} };
    const prims = []; let nEnt = 0;
    nEnt = scanProxyEntities(u, ent => { const ps = decodeProxyGraphics(ent.bytes, ent); for (let j = 0; j < ps.length; j++) prims.push(ps[j]); ent.bytes = null; });
    return { entities: primsToEntities(prims, aciHex), proxyEntities: nEnt, prims: prims.length, stats: ST };
}

// v3810: the same decode, fed from the proxy graphics read straight out of the DWG (no full DWG->DXF write).
// records: [{ bytes, layer, aci, handle }] - one per proxy entity, in file order.
export function rbcrFromRecords(records, aciHex) {
    ST = { bad: 0, skip: {} };
    const prims = [];
    for (let i = 0; i < records.length; i++) {
        const r = records[i];
        let ps = [];
        try { ps = decodeProxyGraphics(r.bytes, { layer: r.layer, aci: r.aci, handle: r.handle, owner: r.owner, classNum: r.classNum }); }
        catch (err) { ST.bad++; continue; }
        for (let j = 0; j < ps.length; j++) prims.push(ps[j]);
    }
    return { entities: primsToEntities(prims, aciHex), proxyEntities: records.length, prims: prims.length, stats: ST };
}
