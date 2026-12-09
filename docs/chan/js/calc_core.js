// StakeCAD Survey - CALC CORE (v171): pure functions for Traverse and Leveling (no DOM). Tested against an independent calculation.
(function () {
    const D2R = Math.PI / 180, R2D = 180 / Math.PI;
    // v274 (Main 17:23): a value already inside [0, 360) is returned untouched. The old +360 step was a floating point
    // subtraction that changed the value: 0.05" is 0.00001388888888888888955 deg, and after ((x % 360) + 360) % 360 it
    // became 0.000013888888872770622, which x 36000 gives 0.4999999994197424 -> 0 tenths of a second instead of 0.1.
    // Same in the reflex case: 359.9994861111111 x 36000 = 12959981.500000002, after the step 12959981.499999998 -> 58.1".
    const mod360 = a => (a >= 0 && a < 360) ? a : ((a % 360) + 360) % 360;
    // v274 (Main 17:30): THE rounding rule of the app - half-up, and a value within 1e-6 of a .5 tie counts as a tie and
    // goes UP. Without the tolerance the stored double decided the tie by 5e-17 (0-0-0.15" is 1.49999999999999995 tenths
    // and printed 0.1" instead of 0.2"). Measured after: 0.05" -> 0.1", 0.15" -> 0.2", 1.85" -> 1.9", 59.95" -> carry.
    const rTenths = v => { const f = Math.floor(v), fr = v - f; return (Math.abs(fr - 0.5) < 1e-6) ? f + 1 : Math.round(v); };
    // Angle text -> decimal degrees. Accepts 45.5, 45-30-00, 45°30'00", 45 30 00. Returns NaN when unreadable.
    function parseAngle(s) {
        s = String(s == null ? '' : s).trim();
        const neg = /^-/.test(s); // the sign is taken first: the cleaning below eats a leading minus
        s = s.replace(/^[+-]/, '').replace(/[°'"′″:]+/g, ' ').replace(/,/g, '.').replace(/[\s-]+/g, ' ').trim();
        if (!s) return NaN;
        const p = s.split(' ').map(t => /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN); // strict: Number() would take 0x10 and 1e1
        if (p.some(isNaN) || p.length > 3) return NaN;
        if (p[1] >= 60 || p[2] >= 60) return NaN; // minutes and seconds stay under 60
        const v = p[0] + (p[1] || 0) / 60 + (p[2] || 0) / 3600;
        return neg ? -v : v;
    }
    // Bearing like N45-30-00E, S 12.5 W, N45°30'E -> azimuth. Returns NaN when unreadable.
    function parseBearing(s) {
        const m = /^\s*([NSns])\s*([0-9.°'"′″\s:-]+?)\s*([EWew])\s*$/.exec(String(s)); if (!m) return NaN;
        const a = parseAngle(m[2]); if (isNaN(a) || a > 90 || a < 0) return NaN;
        const ns = m[1].toUpperCase(), ew = m[3].toUpperCase();
        return ns === 'N' ? (ew === 'E' ? a : 360 - a) : (ew === 'E' ? 180 - a : 180 + a);
    }
    // v274: round(x * mul) with the EXACT binary value of x (BigInt), half up: a tie is decided by the stored double, not by a product that was already rounded to 53 bits
    // v274 (Main 17:28): THE RULE FOR THE WHOLE APP - half-up on the STORED double, never on the decimal the user typed.
    // Measured: 0-0-0.15" stays 0.1" (its stored value is 1.4999999999999999 tenths, below the tie), 0-0-0.05" gives 0.1"
    // (0.5 exactly), 0-0-59.95" carries to 0 deg 01' 00.0" (599.5000000000001). A decimal-aware parse is NOT added on
    // purpose: it would change every input path to win a 0.15 arcsecond tie that does not occur in practice.
    function exactRoundMul(x, mul) {
        const dv = new DataView(new ArrayBuffer(8)); dv.setFloat64(0, x); const hi = dv.getUint32(0), lo = dv.getUint32(4), ex = (hi >>> 20) & 0x7ff;
        let man = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo), e; if (ex === 0) e = -1074; else { man |= 1n << 52n; e = ex - 1075; }
        const num = man * BigInt(mul); if (e >= 0) return num << BigInt(e);
        const sh = BigInt(-e), q = num >> sh, rem = num - (q << sh); return rem >= (1n << (sh - 1n)) ? q + 1n : q;
    }
    function fmtDMS(deg, sec) {
        const k = sec == null ? 1 : sec, U = Math.pow(10, k); if (!(deg >= 0 && deg < 360)) deg = mod360(deg);
        const per = 3600 * U, full = 360 * per; let T = rTenths(deg * per); if (T >= full) T -= full; // 359.999994 wraps to 0
        const D = Math.floor(T / per); let R = T - D * per; const M = Math.floor(R / (60 * U)); R -= M * 60 * U;
        return D + '\u00b0' + String(M).padStart(2, '0') + "'" + (R / U).toFixed(k).padStart(k ? 3 + k : 2, '0') + '"';
    }
    // mode: 'az' | 'brg' | 'ang'. lines: [{len, val(text)}] ; for 'ang' a final line may have no len (closing angle).
    function legsFromLines(lines, mode, backAz) {
        const errs = [], legs = []; let closeAng = null;
        lines.forEach((l, i) => {
            const n = i + 1, hasLen = l.len !== '' && l.len != null, len = (typeof window.SC_num === 'function' ? window.SC_num(l.len) : Number(String(l.len).replace(',', '.')));
            if (!hasLen) { if (mode === 'ang' && l.val !== '' && i === lines.length - 1) { const a = parseAngle(l.val); if (!Number.isFinite(a) || a<0 || a>360) errs.push('line ' + n + ': closing angle must be between 0 and 360 degrees'); else closeAng = a; } else errs.push('line ' + n + ': length missing'); return; }
            if (!Number.isFinite(len) || !(len > 0)) { errs.push('line ' + n + ': length must be more than 0'); return; }
            let v = NaN; if (mode === 'az') v = parseAngle(l.val); else if (mode === 'brg') v = parseBearing(l.val); else v = parseAngle(l.val);
            if ((mode==='az'||mode==='ang') && Number.isFinite(v) && (v<0||v>360)) { errs.push('line '+n+': azimuth or angle must be between 0 and 360 degrees / الزاوية أو السمت من 0 إلى 360 درجة');return; }
            if (isNaN(v)) { errs.push('line ' + n + ': ' + (mode === 'brg' ? 'bearing' : mode === 'az' ? 'azimuth' : 'angle') + ' not readable'); return; }
            legs.push({ len, val: v, line: n });
        });
        let angMis = null;
        if (mode === 'ang') {
            if (!Number.isFinite(backAz) || backAz<0 || backAz>360) errs.push('backsight azimuth must be between 0 and 360 degrees');
            else {
                let back = backAz; legs.forEach(l => { l.az = mod360(back + l.val); back = l.az + 180; });
                if (closeAng != null && legs.length) { const az = mod360(legs[legs.length - 1].az + 180 + closeAng); angMis = ((az - backAz + 540) % 360) - 180; }
            }
        } else legs.forEach(l => { l.az = mod360(l.val); });
        return { legs, errs, angMis, closeAng };
    }
    // Traverse. legs: [{len, az}] ; opts {closed, method:'bowditch'|'transit', angMis (apply equal angle correction), nAngles}
    function traverse(E0, N0, legs0, o) {
        o = o || {}; const closed = !!o.closed, method = o.method || 'bowditch';
        let legs = legs0.map(l => ({ len: l.len, az: l.az })), angCorr = 0;
        if (o.angMis != null && o.angMis !== 0 && legs.length) { const n1 = legs.length + 1; angCorr = -o.angMis / n1; legs.forEach((l, i) => { l.az = mod360(l.az + (i + 1) * angCorr); }); }
        const raw = [{ e: E0, n: N0 }]; let perim = 0, sAbsE = 0, sAbsN = 0; const dE = [], dN = [];
        legs.forEach(l => { const a = l.az * D2R, de = l.len * Math.sin(a), dn = l.len * Math.cos(a); dE.push(de); dN.push(dn); sAbsE += Math.abs(de); sAbsN += Math.abs(dn); perim += l.len; const p = raw[raw.length - 1]; raw.push({ e: p.e + de, n: p.n + dn }); });
        const last = raw[raw.length - 1]; const misE = closed ? last.e - E0 : 0, misN = closed ? last.n - N0 : 0, lin = Math.hypot(misE, misN);
        const prec = closed ? (lin > 0 ? perim / lin : Infinity) : null;
        const corr = legs.map((l, i) => closed ? (method === 'transit' ? { e: -misE * Math.abs(dE[i]) / (sAbsE || 1), n: -misN * Math.abs(dN[i]) / (sAbsN || 1) } : { e: -misE * l.len / perim, n: -misN * l.len / perim }) : { e: 0, n: 0 });
        const adj = [{ e: E0, n: N0 }]; corr.forEach((c, i) => { const p = adj[adj.length - 1]; adj.push({ e: p.e + dE[i] + c.e, n: p.n + dN[i] + c.n }); });
        const area = (pts) => { let s=0; const x=pts[0].e,y=pts[0].n; for(let i=0;i<pts.length-1;i++) s+=(pts[i].e-x)*(pts[i+1].n-y)-(pts[i+1].e-x)*(pts[i].n-y); return Math.abs(s)/2; };
        const adjLegs = adj.slice(0, -1).map((p, i) => { const de = adj[i + 1].e - p.e, dn = adj[i + 1].n - p.n; return { len: Math.hypot(de, dn), az: mod360(Math.atan2(de, dn) * R2D) }; });
        const end = adj[adj.length - 1];
        return { legs, raw, adj, adjLegs, corr, misE, misN, lin, prec, perim, closed, method, angCorr, areaRaw: closed ? area(raw.concat([raw[0]])) : 0, area: closed ? area(adj) : 0, closeCheck: closed ? Math.hypot(end.e - E0, end.n - N0) : null };
    }
    // Leveling. rows: [{id, bs, is, fs}] numbers or NaN. method 'rf' (rise and fall) | 'hpc' (height of collimation).
    // The first row must have a BS (start point). A row with FS and BS is a change point: its RL comes from the FS of the setup that ends, then a new setup starts with its BS.
    function leveling(startRL, rows, o) {
        if (o && o.method != null && o.method !== 'rf' && o.method !== 'hpc') throw new Error('Leveling: the method must be Rise and Fall (rf) or Height of Collimation (hpc), not "' + o.method + '".');
        o = o || {}; const method = o.method || 'rf'; const out = []; let RL = startRL, last = null, hpc = null, setup = 0;
        let sBS = 0, sFS = 0, sR = 0, sF = 0;
        rows.forEach((r, i) => {
            const x = { id: r.id, bs: r.bs, is: r.is, fs: r.fs, rise: null, fall: null, rl: null, hpc: null, setup: 0 };
            const cur = !isNaN(r.fs) ? r.fs : (!isNaN(r.is) ? r.is : null);
            if (i === 0) { if (isNaN(r.bs)) throw new Error('First row must have a BS'); x.rl = startRL; last = r.bs; hpc = startRL + r.bs; setup = 1; x.setup = 1; x.hpc = hpc; }
            else {
                x.setup = setup;
                if (cur !== null) {
                    if (method === 'hpc') RL = hpc - cur; else { const d = last - cur; if (d >= 0) { x.rise = d; sR += d; } else { x.fall = -d; sF += -d; } RL = RL + d; }
                    x.rl = RL; x.hpc = hpc;
                } else x.rl = RL;
                if (!isNaN(r.bs)) { last = r.bs; if (cur !== null) { setup++; hpc = RL + r.bs; } } else if (cur !== null) last = cur;
            }
            if (!isNaN(r.bs)) sBS += r.bs; if (!isNaN(r.fs)) sFS += r.fs;
            out.push(x);
        });
        const lastRL = out[out.length - 1].rl;
        const chk1 = sBS - sFS, chk2 = method === 'hpc' ? null : sR - sF, chk3 = lastRL - startRL;
        const _tol = 0.001 + 1e-9; // v273 (Main, 11:02): one arithmetic-check tolerance, 1 mm (the reading precision), same in fieldmod.js
        const ok = method === 'hpc' ? Math.abs(chk1 - chk3) <= _tol : (Math.abs(chk1 - chk2) <= _tol && Math.abs(chk2 - chk3) <= _tol);
        // v266 (Main 08:03): a closing row that carries BS and FS together opens one more setup with no reading of
        // its own. Counting it divided the misclosure over a setup nobody read from, so the adjusted last RL stopped
        // short of the closing RL by mis x (1 - lastUsedSetup / setups). Only setups that carry a reading count.
        const usedMax = out.reduce((m, x) => (x.rl != null ? Math.max(m, x.setup || 0) : m), 1);
        const nSet = Math.max(1, usedMax);
        const hasClose = typeof o.closeRL === 'number' && !isNaN(o.closeRL);
        const mis = hasClose ? lastRL - o.closeRL : null, K = typeof o.K === 'number' && o.K > 0 ? o.K : null;
        const allow = K ? 12 * Math.sqrt(K) / 1000 : null;
        // adjustment: equal share per instrument setup; a reading taken from setup k gets k/N of the misclosure; the start row stays fixed
        const adj = out.map((x, i) => { const c = (hasClose && i > 0 && x.rl != null) ? -mis * (x.setup / nSet) : 0; return { c, rl: x.rl == null ? null : x.rl + c }; });
        return { rows: out, sBS, sFS, sR: method === 'hpc' ? null : sR, sF: method === 'hpc' ? null : sF, chk1, chk2, chk3, ok, mis, allow, nSet, adj, hasClose, method };
    }
    window.SC_calc = { parseAngle, parseBearing, fmtDMS, legsFromLines, traverse, leveling, mod360 };
})();
