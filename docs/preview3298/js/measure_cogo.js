function initMeasureAndCogoMenus() {
    const gridMeas = document.getElementById('gridMeasure');
    if (gridMeas) {
        gridMeas.innerHTML = '';
        const measTools = new Array(
            { label: '2D Dist & Azimuth', fn: () => activateTool('dist2d', '2D DIST [1/2]: Pick 1st Point') },
            { label: '3D Slope Dist & %', fn: () => activateTool('dist3d', 'DIST 3D [1/2]: Pick 1st Point') },
            { label: 'Chainage (Cumul)', fn: () => activateTool('chainage', 'CHAINAGE: Pick points then tap FINISH') },
            { label: 'Angle (3-Pts DMS)', fn: () => activateTool('angle3', 'ANGLE [1/3]: Pick 1st Leg Point') },
            { label: 'Area (Pick Points)', fn: () => activateTool('areaPts', 'AREA: Pick corners then tap FINISH') },
            { label: 'Area (Boundary)', fn: () => activateTool('areaBound', 'AREA: Tap closed Polygon or Circle') },
            { label: 'Perp Dist to Line', fn: () => activateTool('perpDist', 'PERP DIST [1/3]: Pick Line Start') }
        );
        measTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = t.fn;
            gridMeas.appendChild(btn);
        });
    }

    const gridCogo = document.getElementById('gridCogo');
    if (gridCogo) {
        gridCogo.innerHTML = '';
        const cogoTools = new Array(
            { label: 'Stakeout (Az & Dist)', fn: openStakeoutAzModal },
            { label: 'Stakeout (Angle & Dist)', fn: () => activateTool('soAngDist', 'SO-ANG [1/2]: Pick Station Point') },
            { label: 'Stakeout (Delta dE,dN)', fn: openStakeoutDeltaModal },
            { label: 'Stakeout (Offset 2-Pts)', fn: () => activateTool('soOff2Pt', 'SO-OFF [1/2]: Pick Reference P1') },
            { label: 'Stakeout (Line Sta/Off)', fn: () => activateTool('soLineSta', 'SO-LINE: Tap near Reference Line') },
            { label: 'Offset by Interval (Sta)', fn: () => activateTool('offInterval', 'INTERVAL: Tap near Line to stake') },
            { label: 'Offset by Target Area', fn: () => activateTool('offArea', 'AREA-OFF: Tap Base Line') },
            { label: 'Perp Drop Pt on Line', fn: () => activateTool('perpDrop', 'DROP-PT [1/3]: Pick Line Start') },
            { label: 'Station & Offset Query', fn: () => activateTool('staOff', 'STA/OFF [1/3]: Pick Line Start') },
            { label: 'Divide Line (Equal)', fn: () => activateTool('divide', 'DIVIDE: Tap Line to divide') },
            { label: 'Line-Line Intersect', fn: () => activateTool('extInt', 'INTERSECT [1/4]: Pick Line 1 Start') },
            { label: '2-Point Resection', fn: openResectionModal },
            { label: 'Z-Interpolate', fn: () => activateTool('zInterp', 'Z-INTERP [1/3]: Pick 1st Known Z Pt') }
        );
        cogoTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = t.fn;
            gridCogo.appendChild(btn);
        });
    }
}

// v274 (Main 17:30): the app's rounding rule - half-up, and anything within 1e-6 of a .5 tie is a tie and goes up.
function scRTenths(v) { const f = Math.floor(v), fr = v - f; return (Math.abs(fr - 0.5) < 1e-6) ? f + 1 : Math.round(v); }
function formatAzimuthDMS(de, dn) {
    let deg = Math.atan2(de, dn) * (180 / Math.PI);
    if (deg < 0) deg += 360;
    return formatDegToDMS(deg);
}

function formatDegToDMS(deg, keepFullTurn) {
    // round to 0.1" first, then split, so 59.96" carries into minutes and degrees
    // v274 (Main 17:23): no +360 round trip for a value already in [0, 360) - it moved the value off the tie
    // (0.05" -> 0.4999999994 tenths, reflex 359.9994861 -> 12959981.499999998) and the rounding fell the wrong way.
    const _g = (deg >= 0 && deg < 360) ? deg : (((deg % 360) + 360) % 360);
    let t = scRTenths(_g * 36000); // tenths of a second, tie-tolerant half-up (v274 Main 17:30)
    // v274 (Main 13:05): a REFLEX of a 0 degree angle is a full turn and prints 360, it does not wrap to 0 (display only, stored values unchanged).
    // Only callers that ask for it (keepFullTurn) get this; azimuths and ordinary angles still wrap 360 -> 0.
    if (keepFullTurn && deg > 0 && Math.round(deg * 36000) >= 360 * 36000) return `360° 0' 0.0"`;
    if (t >= 360 * 36000) t = 0;
    const d = Math.floor(t / 36000); t -= d * 36000;
    const m = Math.floor(t / 600); t -= m * 600;
    return `${d}° ${m}' ${(t / 10).toFixed(1)}"`;
}
// v274: the reflex value the command holds (360 - deg, a double) is rounded ONCE to 0.1" on its exact binary value (BigInt, half up), with no wrap arithmetic before the rounding. formatDegToDMS (shared with DIST) is NOT changed.
function formatReflexDMS(deg) {
    // v274 (Main 17:30): same rule as everywhere else - half-up on the value this formatter receives, with a 1e-6 tenth
    // tie tolerance, so the reflex of a tiny angle rounds like the angle itself (359.9994861111111 -> 359 deg 59' 58.2").
    const r = 360 - deg;
    if (!(r >= 0 && r <= 360) || !isFinite(r)) return formatDegToDMS(360 - deg, true);
    const T = scRTenths(r * 36000);
    if (T >= 360 * 36000) return `360\u00b0 0' 0.0"`;
    let t = T; const d = Math.floor(t / 36000); t -= d * 36000; const m = Math.floor(t / 600); t -= m * 600;
    return `${d}\u00b0 ${m}' ${(t / 10).toFixed(1)}"`;
}
window.SC_feddanM2 = 4200.833;
function scEgUnits(areaM2) { // round to 0.01 sahm first, then split (rolls Sahm -> Kirat -> Fed)
    let h = Math.round(areaM2 / 4200.833 * 576 * 100); // hundredths of a sahm
    const fed = Math.floor(h / 57600); h -= fed * 57600;
    const kir = Math.floor(h / 2400); h -= kir * 2400;
    return { fed, kir, sahm: (h / 100).toFixed(2) };
}
window.SC_egUnits = scEgUnits;

/* SC_CALCAR_BEGIN  v3297 (Mando 10:49): one point for every result-box body.
   In the Arabic UI the body is Arabic; every value sits on its own line with a clear separator; numbers and survey
   symbols (m, m², m³, °, ', ", E, N, Z, Az, dE, dN) stay as they are; the title and the two buttons are untouched.
   English bodies are translated here, once. A body that is already Arabic passes through unchanged.
   window.SC_calcMiss collects every English head this pass does not know, so a missing entry shows up instead of
   slipping through silently. */
window.SC_calcMiss = [];
function scArCalcOn() { try { return !!(window.SC_inLang && window.SC_inLang() === 'ar'); } catch (e) { return false; } }
const SC_CALCAR_R = [
    [/^Cannot interpolate: the two known points coincide\. No point added\.\s*\/\s*لا يمكن الاستيفاء: النقطتان المعلومتان متطابقتان\. لم تضف نقطة\.$/, 'لا يمكن الاستيفاء: النقطتان المعلومتان متطابقتان. لم تضف نقطة.'],
    [/^The line has zero length \(start = end\), so there is no perpendicular distance\.$/, 'الخط طوله صفر (البداية = النهاية) فلا توجد مسافة عمودية.'],
    [/^The line has zero length \(start = end\), so there is no station\.$/, 'الخط طوله صفر (البداية = النهاية) فلا توجد محطة.'],
    [/^The base line has zero length \(start = end\), so there is no width\.$/, 'خط القاعدة طوله صفر (البداية = النهاية) فلا يوجد عرض.'],
    [/^Pick the line start again\.$/, 'اختر بداية الخط من جديد.'],
    [/^Pick the base line again\.$/, 'اختر خط القاعدة من جديد.'],
    [/^Target is projected onto the baseline\.$/, 'الهدف مسقط على الخط الأساس.'],
    [/^Interpolation along the known segment\.$/, 'استيفاء على الضلع المعلوم.'],
    [/^EXTRAPOLATION: target lies outside the known segment\.$/, 'استقراء: الهدف خارج الضلع المعلوم.'],
    [/^Polygon self-intersects - area not calculated$/, 'المضلع يتقاطع مع نفسه فلم تُحسب المساحة'],
    [/^Area is 0: the corners are in a straight line or repeated\. Check the numbers\.$/, 'المساحة صفر: النقاط على استقامة واحدة أو مكررة. تحقق من الأرقام.'],
    [/^dE: (.*) \| dN: (.*)$/, 'dE: $1 | dN: $2'],
    [/^dZ: (.*) \| Slope: (.*)$/, 'dZ: $1 | الميل: $2'],
    [/^Seg (\d+): (.*?) \| Cum: (.*)$/, 'القطعة $1: $2 | التراكمي: $3'],
    [/^Horizontal \(2D\):\s*/, 'المسافة الأفقية 2D: '],
    [/^Slope Dist \(3D\):\s*/, 'المسافة المائلة 3D: '],
    [/^Azimuth \(DMS\):\s*/, 'السمت DMS: '],
    [/^Angle between legs:\s*/, 'الزاوية بين الضلعين: '],
    [/^Reflex \(360° minus\):\s*/, 'الزاوية المنعكسة، ناقص <bdi dir="ltr">360°</bdi>: '],
    [/^Perp Offset:\s*/, 'المسافة العمودية: '],
    [/^Station:\s*/, 'المحطة: '],
    [/^Offset(?:=|:)\s*/, 'الإزاحة: '],
    [/^Point (\S+) Elevation \(Z\):\s*/, 'النقطة $1 المنسوب Z: '],
    [/^Along-baseline distance:\s*/, 'المسافة على الخط الأساس: '],
    [/^Point:\s*/, 'النقطة: '],
    [/^Option ([A-Z]) \((P\d+)\):\s*/, 'الاختيار $1 $2: '],
    [/^Single solution, the two circles touch \((P\d+)\):\s*/, 'حل واحد، الدائرتان متماستان $1: '],
    [/^TOTAL:\s*/, 'الإجمالي: '],
    [/^Total Volume:\s*/, 'إجمالي الحجم: '],
    [/^Volume:\s*/, 'الحجم: '],
    [/^Parcel (\d+):\s*/, 'القطعة $1: '],
    [/^Perimeter \(m\):\s*/, 'المحيط م: '],
    [/^Area \(m²\):\s*/, 'المساحة م²: '],
    [/^Perimeter:\s*/, 'المحيط: '],
    [/^Area:\s*/, 'المساحة: '],
    [/^Egyptian Units:\s*/, 'وحدات مصرية: '],
    [/^Height \/ Depth\s*/, 'الارتفاع / العمق '],
    [/^Not understood and skipped \((.*?)\):\s*/, 'لم يُفهم واستُثني ($1): '],
    [/^Not understood and skipped:\s*/, 'لم يُفهم واستُثني: '],
    [/^([\d.]+) → ([\d.]+): L (.*?) \| (.*)$/, '$1 → $2: الطول $3 | $4'],
    [/^ \| Perimeter /, ' | المحيط '],
    [/^ \| Holes perimeter /, ' | محيط الفتحات ']
];
const SC_CALCAR_PH = [
    [/\((Right)\)/g, '(يمين)'], [/\((Left)\)/g, '(يسار)'],
    [/\((outside the line)\)/g, '(خارج الخط)'], [/\((On line)\)/g, '(على الخط)'],
    [/\bFed\b/g, 'فدان'], [/\bKirat\b/g, 'قيراط'], [/\bSahm\b/g, 'سهم']
];
const SC_CALCAR_SYM = /^(m|m²|m³|km|mm|cm|ft|in|ha|E|N|Z|dE|dN|dZ|Az|ID|DMS|2D|3D|P\d+)$/;
function scArCalcPh(out) {
    for (let k = 0; k < SC_CALCAR_PH.length; k++) out = out.replace(SC_CALCAR_PH[k][0], SC_CALCAR_PH[k][1]);
    if (/^وحدات مصرية:/.test(out)) out = out.replace(/,\s*/g, '، ');
    return out;
}
function scArCalcText(t) {
    const s = String(t);
    let out = null;
    for (let i = 0; i < SC_CALCAR_R.length; i++) {
        const r = SC_CALCAR_R[i];
        if (r[0].test(s)) { out = s.replace(r[0], r[1]); break; }
    }
    if (out !== null) return scArCalcPh(out);
    if (!/[A-Za-z]{2,}/.test(s)) return s;                                   // numbers, units and symbols only
    if (/[\u0600-\u06FF]/.test(s)) {                                         // already Arabic (or mixed): keep the Arabic
        const lat = s.replace(/[\u0600-\u06FF]/g, '').match(/[A-Za-z]{2,}/g);
        if (!lat || lat.every(function (w) { return SC_CALCAR_SYM.test(w); })) return s;
    }
    const ph = scArCalcPh(s);
    if (ph !== s) return ph;
    const words = (s.match(/[A-Za-z]{2,}/g) || []).filter(function (w) { return !SC_CALCAR_SYM.test(w); });
    if (words.length) window.SC_calcMiss.push({ line: s, words: words });
    return s;
}
function scArCalcSentences(t) {
    const s = String(t);
    for (let i = 0; i < SC_CALCAR_R.length; i++) if (SC_CALCAR_R[i][0].test(s)) return scArCalcText(s);
    const bits = []; let rest = s;
    while (rest.length) {
        const m = rest.match(/^([\s\S]*?\.)\s+([A-Z][\s\S]*)$/);
        if (!m) { bits.push(rest); break; }
        bits.push(m[1]); rest = m[2];
    }
    if (bits.length < 2) return scArCalcText(s);
    return bits.map(scArCalcText).join(' ');
}
function scArCalcParens(s) {                                                 // (Z), (2D), (P1) stay one LTR run inside an Arabic line
    return String(s).replace(/\(([^()<>\u0600-\u06FF]*)\)/g, '<bdi dir="ltr">($1)</bdi>');
}
function scArCalcLine(seg) {
    const parts = String(seg).split(/(<[^>]+>)/);
    let s = '';
    for (let i = 0; i < parts.length; i++) s += (i % 2 ? parts[i] : scArCalcSentences(parts[i]));
    const m = s.match(/^(.*:)\s*(\S[\s\S]*)$/);                            // last colon: label before it, value after
    if (m && !/[\u0600-\u06FF]/.test(m[2])) s = scArCalcParens(m[1]) + ' <bdi dir="ltr">' + m[2] + '</bdi>';
    else s = scArCalcParens(s);
    s = s.trim();
    if (s && !/[\u0600-\u06FF]/.test(s)) s = '<bdi dir="ltr">' + s + '</bdi>';   // a formula or a symbol-only line stays one LTR run
    return s;
}
function scArCalcNorm(s) { return String(s).replace(/[\s()|،.:]+/g, ''); }
function scArCalcBody(html) {
    if (html == null || !scArCalcOn()) return html;
    const ars = [];
    const src = String(html).replace(/<span class="sc-ar-only">([\s\S]*?)<\/span>/g, function (_m, inner) {
        let tok = '';
        String(inner).split(/<br\s*\/?>/i).forEach(function (x) {
            const t = x.replace(/^\s*\/\s*/, '').trim();
            if (!t) return;
            ars.push(t); tok += '\u0001' + (ars.length - 1) + '\u0001';
        });
        return tok;
    });
    const chunks = src.split(/(<br\s*\/?>|<hr\s*\/?>)/i), lines = [];
    const push = function (l) { const t = String(l).trim(); if (t) lines.push(t); };
    for (let i = 0; i < chunks.length; i++) {
        const c = chunks[i];
        if (!c) continue;
        if (/^<hr/i.test(c)) { push('<hr>'); continue; }
        if (/^<br/i.test(c)) continue;
        const mine = [];
        const en = c.replace(/\u0001(\d+)\u0001/g, function (_m, n) { mine.push(ars[+n]); return ''; });
        const one = scArCalcLine(en);
        if (one) push(one);
        for (let k = 0; k < mine.length; k++) {
            const na = scArCalcNorm(mine[k]);
            if (na && scArCalcNorm(one || '').indexOf(na) < 0) push(mine[k]);
        }
    }
    const seen = {}, out = [];
    for (let i = 0; i < lines.length; i++) {
        const key = scArCalcNorm(lines[i]);
        if (seen[key]) continue;
        seen[key] = 1; out.push(lines[i]);
    }
    return out.map(function (l) {
        return /^<hr>$/.test(l) ? '<hr>' : '<div dir="rtl" style="text-align:right">' + l + '</div>';
    }).join('');
}
window.SC_arCalcBody = scArCalcBody;
/* SC_CALCAR_END */
function showCalcOutput(title, htmlLines) {
    const plain = String(htmlLines == null ? '' : htmlLines).replace(/<br>/g, '\n');
    const body =
        `<div class="res-box" id="calcOutBox">${scArCalcBody(htmlLines)}</div>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="copyCalcBox()">Copy</button>` +
        `<button class="m-btn red" onclick="closeModal()">Close</button>` +
        `</div>`;
    showModal(title, body);
}

function copyCalcBox() {
    const el = document.getElementById('calcOutBox');
    if (el && navigator.clipboard) {
        navigator.clipboard.writeText(el.innerText);
        cmdPrompt.innerText = 'RESULT COPIED';
    }
}

function scUnitF() { return ({ millimeter: 0.001, centimeter: 0.01, inch: 0.0254, foot: 0.3048 })[window.SC_dwgUnit] || 1; }
function scF2() { const f = window.SC_unitF ? window.SC_unitF() : 1; return f > 0 ? f : 1; } // drawing units -> metres
function scUnitL() { return ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm'; }
window.SC_unitF = scUnitF;
function reportAreaUnits(areaD, perimD) {
    const f = scUnitF(), areaM2 = areaD * f * f, perimM = perimD * f;
    const { fed, kir, sahm } = scEgUnits(areaM2);
    const UN = ({ millimeter: 'millimetre', centimeter: 'centimetre', inch: 'inch', foot: 'foot' })[window.SC_dwgUnit] || window.SC_dwgUnit;
    const du = true ? '' : `<br>This board's unit is ${UN} (read from the file), so the lines above are converted to metres.<br>In drawing units: ${areaD.toFixed(PRECISION)} ${scUnitL()}\u00b2, perimeter ${perimD.toFixed(PRECISION)} ${scUnitL()}`;
    showCalcOutput('Area & Perimeter',
        `Area (m²):      ${areaM2.toFixed(PRECISION)} m²<br>` +
        `Perimeter (m):  ${perimM.toFixed(PRECISION)} m<br>` +
        `Egyptian Units: ${fed} Fed, ${kir} Kirat, ${sahm} Sahm` + du
    );
}

function plotCogoPoint(e, n, z, codeText) {
    saveHistory();
    const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
    entities.push({ type: 'point', id: id, e: e, n: n, z: z || 0, code: codeText || 'COGO', layer: SC_dl('POINTS') });
    render();
    return id;
}
// =========================================================================
// [END MEASURE_COGO PART 1]
// =========================================================================
const handleDist = pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'DIST [2/2]: Pick 2nd Point';
    } else if (stepPoints.length === 2) {
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const de = b.e - a.e, dn = b.n - a.n, dz = (b.z || 0) - (a.z || 0);
        const fu = scF2(), hd = Math.hypot(de, dn) * fu;
        const sd = Math.hypot(hd, dz);
        const slope = hd > 0 ? (dz / hd) * 100 : 0;
        const az = formatAzimuthDMS(de, dn);
        showCalcOutput('Distance & Azimuth',
            `Horizontal (2D): ${hd.toFixed(PRECISION)} m<br>` +
            `Slope Dist (3D): ${sd.toFixed(PRECISION)} m<br>` +
            `Azimuth (DMS):   ${az}<br>` +
            `dE: ${(de * fu).toFixed(PRECISION)} m | dN: ${(dn * fu).toFixed(PRECISION)} m<br>` +
            `dZ: ${dz.toFixed(3)} m | Slope: ${slope.toFixed(2)}%`
        );
        stepPoints = new Array();
        cmdPrompt.innerText = 'DIST [1/2]: Pick 1st Point';
    }
};
toolHandlers.set('dist2d', handleDist);
toolHandlers.set('dist3d', handleDist);

toolHandlers.set('chainage', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    cmdPrompt.innerText = `CHAINAGE: ${stepPoints.length} pts. Pick next point in order; FINISH shows segment and total distances in metres.`;
    btnFinish.style.display = (stepPoints.length >= 2) ? 'inline-block' : 'none';
});

toolHandlers.set('chainage_finish', () => {
    if (stepPoints.length < 2) { cmdPrompt.innerText = 'CANNOT FINISH CHAINAGE: need at least 2 points to measure. Nothing shown. Pick the next point, then tap FINISH again.'; return false; }
    let cum = 0, out = '';
    for (let i = 1; i < stepPoints.length; i++) {
        const d = Math.hypot(stepPoints.at(i).e - stepPoints.at(i - 1).e, stepPoints.at(i).n - stepPoints.at(i - 1).n) * scF2();
        cum += d;
        const stF = v => { let k = Math.floor(v / 1000), r = (v - k * 1000).toFixed(PRECISION); if (+r >= 1000) { k++; r = (0).toFixed(PRECISION); } const ip = r.split('.'); ip[0] = ip[0].padStart(3, '0'); return k + '+' + ip.join('.'); };
        out += `Seg ${i}: ${d.toFixed(PRECISION)}m | Cum: ${stF(cum)} (${cum.toFixed(PRECISION)}m)<br>`;
    }
    showCalcOutput('Chainage Result', out);
});

toolHandlers.set('angle3', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'ANGLE [2/3]: Pick Vertex (Corner)';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'ANGLE [3/3]: Pick End Leg Point';
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), v = stepPoints.at(1), p2 = stepPoints.at(2);
        const a1 = Math.atan2(p1.n - v.n, p1.e - v.e);
        const a2 = Math.atan2(p2.n - v.n, p2.e - v.e);
        let deg = Math.abs((a2 - a1) * 180 / Math.PI);
        if (deg > 180) deg = 360 - deg;
        showCalcOutput('3-Point Angle', `Angle between legs: ${formatDegToDMS(deg)}<br>Reflex (360° minus): ${formatReflexDMS(deg)}`);
        stepPoints = new Array();
    }
});

toolHandlers.set('areaPts', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    cmdPrompt.innerText = `AREA: ${stepPoints.length} pts (Tap FINISH)`;
    btnFinish.style.display = (stepPoints.length >= 3) ? 'inline-block' : 'none';
});

toolHandlers.set('areaPts_finish', () => {
    if (stepPoints.length < 3) { cmdPrompt.innerText = 'AREA: at least 3 points are needed (' + stepPoints.length + ' picked)'; return false; } // v311 (Main 13:59): refusal message; false = stay armed with the picked points, as finishActiveCommand already treats a refused finish
    const r = window.SC_shoe ? window.SC_shoe(stepPoints) : null;
    if (r && r.x) { if (window.SC_areaReject) window.SC_areaReject(); return; }
    if (r) { reportAreaUnits(r.a, r.p); return; }
    let area = 0, perim = 0, n = stepPoints.length;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += (stepPoints.at(i).e * stepPoints.at(j).n - stepPoints.at(j).e * stepPoints.at(i).n);
        perim += Math.hypot(stepPoints.at(j).e - stepPoints.at(i).e, stepPoints.at(j).n - stepPoints.at(i).n);
    }
    reportAreaUnits(Math.abs(area) / 2, perim);
});

toolHandlers.set('areaBound', pt => {
    const tol = 24 / scale;
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (ent.type === 'circle' && Math.abs(Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) - ent.radius) < tol) {
            reportAreaUnits(Math.PI * ent.radius * ent.radius, 2 * Math.PI * ent.radius);
            return;
        } else if ((ent.type === 'rect' || ent.type === 'pline') && ent.closed) {
            let area = 0, perim = 0, n = ent.pts.length;
            for (let k = 0; k < n; k++) {
                const j = (k + 1) % n;
                area += (ent.pts.at(k).e * ent.pts.at(j).n - ent.pts.at(j).e * ent.pts.at(k).n);
                perim += Math.hypot(ent.pts.at(j).e - ent.pts.at(k).e, ent.pts.at(j).n - ent.pts.at(k).n);
            }
            reportAreaUnits(Math.abs(area) / 2, perim);
            return;
        }
    }
    cmdPrompt.innerText = 'No closed boundary found at tap';
});

toolHandlers.set('perpDist', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'PERP DIST [2/3]: Pick Line End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'PERP DIST [3/3]: Pick Target Point';
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const sta = ((p.e - a.e) * dx + (p.n - a.n) * dy) / len * scF2();
            const off = ((p.e - a.e) * dy - (p.n - a.n) * dx) / len * scF2();
            const side = off >= 0 ? 'Right' : 'Left';
            const zf = v => { const s = v.toFixed(PRECISION); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
            showCalcOutput('Perpendicular Distance', `Perp Offset: ${Math.abs(off).toFixed(PRECISION)} m${/^[0.]*$/.test(Math.abs(off).toFixed(PRECISION)) ? '' : ' (' + side + ')'}<br>Station:     ${zf(sta)} m`);
        } else {
            // v274 (Main 15:21): a zero-length line said nothing at all; it now says so, like Station & Offset does
            showCalcOutput('Perpendicular Distance', 'The line has zero length (start = end), so there is no perpendicular distance.<span class="sc-ar-only"><br>الخط طوله صفر (البداية = النهاية) فلا توجد مسافة عمودية.</span><br>Pick the line start again.<span class="sc-ar-only"><br>اختر بداية الخط من جديد.</span>');
        }
        stepPoints = new Array();
    }
});
// =========================================================================
// [END MEASURE_COGO PART 2]
// =========================================================================
function soNum(v) { return window.SC_num(v); }
function soAz(v) { return window.SC_ang(v); }
function soUF() { const f = window.SC_unitF ? window.SC_unitF() : 1; return f > 0 ? f : 1; }
function soMsg(m) { try { cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 5000); } catch (_) { } }
function openStakeoutAzModal() {
    closeDropdowns();
    const html =
        `<input type="text" inputmode="decimal" id="soAzE" placeholder="Base Easting (E)">` +
        `<input type="text" inputmode="decimal" id="soAzN" placeholder="Base Northing (N)">` +
        `<input type="text" inputmode="decimal" id="soAzDeg" placeholder="Azimuth (45.5 or 45-30-00)">` +
        `<input type="text" inputmode="decimal" id="soAzDist" placeholder="Horizontal Distance (m)">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runStakeoutAz()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('Stakeout (Azimuth & Dist)', html);
}

function runStakeoutAz() {
    const e0 = soNum(document.getElementById('soAzE').value);
    const n0 = soNum(document.getElementById('soAzN').value);
    const az = soAz(document.getElementById('soAzDeg').value);
    const d = soNum(document.getElementById('soAzDist').value);
    if (isNaN(e0) || isNaN(n0)) { soMsg('Base Easting and Northing are needed (numbers)'); return; }
    if (isNaN(az)) { soMsg("Azimuth not understood. Use 45.5, 45-30-00 or 45\u00b030'00\"" ); return; }
    if (isNaN(d)) { soMsg('Distance is needed (a number, metres)'); return; }
    const rad = az * Math.PI / 180;
    const dd = d / soUF(); // the distance is typed in metres; the board is in drawing units
    const id = plotCogoPoint(e0 + dd * Math.sin(rad), n0 + dd * Math.cos(rad), 0, 'SO_AZ');
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = `STAKED ${id}`;
}

function openStakeoutDeltaModal() {
    closeDropdowns();
    const html =
        `<input type="text" inputmode="decimal" id="soDlE" placeholder="Base Easting (E)">` +
        `<input type="text" inputmode="decimal" id="soDlN" placeholder="Base Northing (N)">` +
        `<input type="text" inputmode="decimal" id="soDlDe" placeholder="Delta E (+East / -West)">` +
        `<input type="text" inputmode="decimal" id="soDlDn" placeholder="Delta N (+North / -South)">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runStakeoutDelta()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('Stakeout (Delta dE, dN)', html);
}

function runStakeoutDelta() {
    const e0 = soNum(document.getElementById('soDlE').value);
    const n0 = soNum(document.getElementById('soDlN').value);
    const de = soNum(document.getElementById('soDlDe').value);
    const dn = soNum(document.getElementById('soDlDn').value);
    if (isNaN(e0) || isNaN(n0)) { soMsg('Base Easting and Northing are needed (numbers)'); return; }
    if (isNaN(de) || isNaN(dn)) { soMsg('Delta E and Delta N are needed (numbers, + or -)'); return; }
    const id = plotCogoPoint(e0 + de / soUF(), n0 + dn / soUF(), 0, 'SO_DL');
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = `STAKED ${id}`;
}

toolHandlers.set('soAngDist', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'SO-ANG [2/2]: Pick Backsight Point';
    } else if (stepPoints.length === 2) {
        const stn = stepPoints.at(0), bs = stepPoints.at(1);
        const angDeg = parseFloat(await SC_askNum('Turn Angle Right from BS (Decimal Deg):', '90', { clearDef: true }));
        const dist = parseFloat(await SC_askNum('Horizontal Distance (m):', '10', { clearDef: true })) / soUF();
        if (!isNaN(angDeg) && !isNaN(dist)) {
            const bsAz = Math.atan2(bs.e - stn.e, bs.n - stn.n);
            const targetAz = bsAz + (angDeg * Math.PI / 180);
            const id = plotCogoPoint(stn.e + dist * Math.sin(targetAz), stn.n + dist * Math.cos(targetAz), stn.z, 'SO_ANG');
            cmdPrompt.innerText = `STAKED ${id}`;
        }
        stepPoints = new Array();
    }
});

// v266 (Main 07:54): a staked point takes the Z of the line at that station, interpolated the same way Divide Line
// does. Before, every staked point took p1's Z, so a line rising 10 -> 20 staked 10 all the way along.
function zAt(p1, p2, r) { const z1 = (typeof p1.z === 'number' ? p1.z : 0), z2 = (typeof p2.z === 'number' ? p2.z : 0); return z1 + (z2 - z1) * r; }
toolHandlers.set('soOff2Pt', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = 'SO-OFF [2/2]: Pick Direction Point P2';
    } else if (stepPoints.length === 2) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1);
        const dx = p2.e - p1.e, dy = p2.n - p1.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const ux = dx / len, uy = dy / len;
            const rx = uy, ry = -ux;
            const along = parseFloat(await SC_askNum(`Dist from P1 toward P2 (P1-P2 = ${(len * scF2()).toFixed(PRECISION)}m):`, (len * scF2()).toFixed(PRECISION), { clearDef: true })) / scF2();
            const off = parseFloat(await SC_askNum('Perp Offset (+Right / -Left) in meters:', '2.000', { clearDef: true })) / scF2();
            if (!isNaN(along) && !isNaN(off)) {
                const id = plotCogoPoint(p1.e + ux * along + rx * off, p1.n + uy * along + ry * off, zAt(p1, p2, len ? along / len : 0), 'SO_OFF');
                cmdPrompt.innerText = `STAKED ${id} (Along=${(along * scF2()).toFixed(PRECISION)}m, Off=${(off * scF2()).toFixed(PRECISION)}m)`;
            }
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('soLineSta', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'SO-LINE: Tap closer to a Line'; return; }
    const dx = best.p2.e - best.p1.e, dy = best.p2.n - best.p1.n, len = Math.hypot(dx, dy);
    if (SC_tol.below(len, SC_tol.M.LEN)) return;
    const sta = parseFloat(await SC_askNum(`Station along line (0 to ${(len * scF2()).toFixed(PRECISION)}m):`, '5.000', { clearDef: true })) / scF2();
    const off = parseFloat(await SC_askNum('Offset (+Right / -Left) in meters:', '0.000', { clearDef: true })) / scF2();
    if (!isNaN(sta) && !isNaN(off)) {
        const ux = dx / len, uy = dy / len;
        const id = plotCogoPoint(best.p1.e + ux * sta + uy * off, best.p1.n + uy * sta - ux * off, zAt(best.p1, best.p2, sta / len), 'STA_OFF');
        cmdPrompt.innerText = `STAKED ${id}`;
    }
});
// =========================================================================
// [END MEASURE_COGO PART 3]
// =========================================================================
toolHandlers.set('offInterval', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'INTERVAL: Tap closer to a Line'; return; }
    const step = parseFloat(await SC_askNum('Station Interval in meters (e.g. 5):', '5.000', { clearDef: true, gt: 0 })) / scF2();
    const off = parseFloat(await SC_askNum('Offset (+Right / -Left) in meters:', '0.000', { clearDef: true })) / scF2();
    if (!isNaN(step) && step > 0 && !isNaN(off)) {
        const dx = best.p2.e - best.p1.e, dy = best.p2.n - best.p1.n, len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len;
        saveHistory();
        let count = 0;
        for (let s = 0; s <= len + SC_tol.M.MICRO; s += step) {
            const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
            entities.push({
                type: 'point', id: id,
                e: best.p1.e + ux * s + uy * off,
                n: best.p1.n + uy * s - ux * off,
                z: zAt(best.p1, best.p2, len ? s / len : 0), code: 'INTV', layer: 'POINTS'
            });
            count++;
        }
        // end station is always included when the length is not a multiple of the step
        if (count > 0 && SC_tol.above(len - (count - 1) * step, SC_tol.M.MICRO)) {
            const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
            entities.push({
                type: 'point', id: id,
                e: best.p1.e + ux * len + uy * off,
                n: best.p1.n + uy * len - ux * off,
                z: zAt(best.p1, best.p2, 1), code: 'INTV', layer: 'POINTS'
            });
            count++;
        }
        try { render(); } catch (_) { }
        cmdPrompt.innerText = `GENERATED ${count} INTERVAL POINTS`;
    }
});

toolHandlers.set('offArea', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'AREA-OFF: Tap closer to Base Line'; return; }
    const len = Math.hypot(best.p2.e - best.p1.e, best.p2.n - best.p1.n);
    if (SC_tol.below(len, SC_tol.M.MICRO)) {
        // v274 (Main 15:22): a base line under 1e-6 said nothing at all; it now says so, like Station & Offset does
        showCalcOutput('Offset by Target Area', 'The base line has zero length (start = end), so there is no width.<span class="sc-ar-only"><br>خط القاعدة طوله صفر (البداية = النهاية) فلا يوجد عرض.</span><br>Pick the base line again.<span class="sc-ar-only"><br>اختر خط القاعدة من جديد.</span>');
        return;
    }
    const areaReq = parseFloat(await SC_askNum(`Required Area in m² (Base Length = ${(len * soUF()).toFixed(PRECISION)}m):`, '500', { gt: 0, clearDef: true }));
    const sideStr = await SC_ask('Offset Side (R for Right, L for Left):', 'R');
    if (!isNaN(areaReq) && areaReq > 0 && sideStr) {
        const sign = (sideStr.trim().toUpperCase() === 'L') ? -1 : 1;
        const widthOff = (areaReq / (soUF() * soUF()) / len) * sign;
        const ang = Math.atan2(best.p2.n - best.p1.n, best.p2.e - best.p1.e) - Math.PI / 2;
        const dx = Math.cos(ang) * widthOff, dy = Math.sin(ang) * widthOff;
        const p3 = { e: best.p2.e + dx, n: best.p2.n + dy, z: best.p2.z || 0 };
        const p4 = { e: best.p1.e + dx, n: best.p1.n + dy, z: best.p1.z || 0 };
        saveHistory();
        entities.push({ type: 'rect', pts: new Array(best.p1, best.p2, p3, p4), closed: true, layer: SC_dl('DESIGN') });
        plotCogoPoint(p3.e, p3.n, p3.z, 'AREA_COR');
        plotCogoPoint(p4.e, p4.n, p4.z, 'AREA_COR');
        cmdPrompt.innerText = `AREA ${areaReq}m² CREATED (Width=${(Math.abs(widthOff) * soUF()).toFixed(PRECISION)}m)`;
    }
});

toolHandlers.set('perpDrop', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'DROP-PT [2/3]: Pick Line End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'DROP-PT [3/3]: Pick Point to Project';
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, l2 = dx * dx + dy * dy;
        if (SC_tol.above(l2, SC_tol.M.LEN2_COGO)) {
            const t = ((p.e - a.e) * dx + (p.n - a.n) * dy) / l2;
            const pe = a.e + t * dx, pn = a.n + t * dy;
            const id = plotCogoPoint(pe, pn, zAt(a, b, t), 'PERP'); // v274 (z pass): the projected point takes the line's z at that station, not the start's z
            // v266 (Main 08:09): the offset was written to the command line and replaced by the PAN line in the same
            // call, so the user never saw it. It now goes to the result box that stays on screen, like Station & Offset.
            const _off = (Math.hypot(p.e - pe, p.n - pn) * scF2()).toFixed(PRECISION);
            cmdPrompt.innerText = `PROJECTED ${id} (Offset=${_off}m)`;
            try { showCalcOutput('Perpendicular Drop', `Point: ${id}<br>E: ${pe.toFixed(PRECISION)}<br>N: ${pn.toFixed(PRECISION)}<br>Offset= ${_off} m`); } catch (_) { }
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('staOff', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'STA/OFF [2/3]: Pick Line End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'STA/OFF [3/3]: Pick Query Point';
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const sta = ((p.e - a.e) * dx + (p.n - a.n) * dy) / len * scF2();
            const off = ((p.e - a.e) * dy - (p.n - a.n) * dx) / len * scF2();
            // v273 (reviewer): a point before the start or past the end of the line still gets a station on the extended line; say so.
            const _lineLen = len * scF2(), _out = (SC_tol.below(sta, -SC_tol.M.POINT) || SC_tol.above(sta, _lineLen + SC_tol.M.POINT));
            showCalcOutput('Station & Offset', `Station: ${sta.toFixed(PRECISION)} m` + (_out ? ' <b style="color:#f0883e">(outside the line)<span class="sc-ar-only"> / (خارج الخط)</span></b>' : '') + `<br>Offset:  ${Math.abs(off).toFixed(PRECISION)} m ${/^[0.]*$/.test(Math.abs(off).toFixed(PRECISION)) ? '(On line<span class="sc-ar-only"> / على الخط</span>)' : '(' + (off >= 0 ? 'Right' : 'Left') + ')'}`); // v274 (Main 13:08): an offset that prints as 0 is on the line, not a side
        } else {
            // v273 (reviewer): a zero-length line gives no station. Say so on screen and start again at step 1 (not 3/3).
            showCalcOutput('Station & Offset', 'The line has zero length (start = end), so there is no station.<span class="sc-ar-only"><br>الخط طوله صفر (البداية = النهاية) فلا توجد محطة.</span><br>Pick the line start again.<span class="sc-ar-only"><br>اختر بداية الخط من جديد.</span>');
            stepPoints = new Array();
            setTimeout(() => { try { activateTool('staOff', 'STA/OFF [1/3]: Pick Line Start'); stepPoints = new Array(); } catch (_) { } }, 0);
            return;
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('divide', async pt => {
    const segs = getAllSegments();
    let best = null, minD = 25 / scale;
    segs.forEach(s => {
        const d = distToSeg(pt, s.p1, s.p2);
        if (d < minD) { minD = d; best = s; }
    });
    if (!best) { cmdPrompt.innerText = 'DIVIDE: Tap closer to a Line'; return; }
    const parts = parseInt(await SC_askNum('Number of equal segments:', '4', { clearDef: true, int: true, min: 2 }), 10);
    if (!isNaN(parts) && parts < 2) { cmdPrompt.innerText = 'DIVIDE: number of parts must be 2 or more'; return; } // v311 (Main 13:59): refusal message, the line stays as it is
    if (!isNaN(parts) && parts >= 2) {
        saveHistory();
        for (let i = 1; i < parts; i++) {
            const r = i / parts;
            const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
            entities.push({
                type: 'point', id: id,
                e: best.p1.e + r * (best.p2.e - best.p1.e),
                n: best.p1.n + r * (best.p2.n - best.p1.n),
                z: (best.p1.z || 0) + r * ((best.p2.z || 0) - (best.p1.z || 0)),
                code: 'DIV', layer: 'POINTS'
            });
        }
        try { render(); } catch (_) { }
        cmdPrompt.innerText = `DIVIDED INTO ${parts} PARTS`;
    }
});

toolHandlers.set('extInt', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 }); // v274 (z pass): z was dropped at collection, so the intersection could never carry it
    if (stepPoints.length === 1) cmdPrompt.innerText = 'INTERSECT [2/4]: Pick Line 1 End';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'INTERSECT [3/4]: Pick Line 2 Start';
    else if (stepPoints.length === 3) cmdPrompt.innerText = 'INTERSECT [4/4]: Pick Line 2 End';
    else if (stepPoints.length === 4) {
        const inter = calcLineIntersection(stepPoints.at(0), stepPoints.at(1), stepPoints.at(2), stepPoints.at(3), true);
        if (inter) {
            const id = plotCogoPoint(inter.e, inter.n, inter.z, 'INT'); // v274 (z pass): calcLineIntersection already interpolates z; the tool was writing 0
            cmdPrompt.innerText = `INTERSECT: ${id} at E ${inter.e.toFixed(PRECISION)} N ${inter.n.toFixed(PRECISION)} Z ${(inter.z || 0).toFixed(PRECISION)}`; // v274 (Main 15:29): the command bar said nothing on completion
            showCalcOutput('Line-Line Intersection', `Point: ${id}<br>E: ${inter.e.toFixed(PRECISION)}<br>N: ${inter.n.toFixed(PRECISION)}`);
        } else {
            cmdPrompt.innerText = 'Lines are parallel (No intersection)';
        }
        stepPoints = new Array();
    }
});

function openResectionModal() {
    closeDropdowns();
    const html =
        `<input type="number" id="rsE1" placeholder="Point 1 Easting (E1)" step="any">` +
        `<input type="number" id="rsN1" placeholder="Point 1 Northing (N1)" step="any">` +
        `<input type="number" id="rsD1" placeholder="Dist to Point 1 (D1)" step="any">` +
        `<input type="number" id="rsE2" placeholder="Point 2 Easting (E2)" step="any">` +
        `<input type="number" id="rsN2" placeholder="Point 2 Northing (N2)" step="any">` +
        `<input type="number" id="rsD2" placeholder="Dist to Point 2 (D2)" step="any">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runResection()">Solve & Plot</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('2-Point Distance Resection', html);
}

function runResection() {
    let e1 = parseFloat(document.getElementById('rsE1').value), n1 = parseFloat(document.getElementById('rsN1').value), d1 = parseFloat(document.getElementById('rsD1').value);
    let e2 = parseFloat(document.getElementById('rsE2').value), n2 = parseFloat(document.getElementById('rsN2').value), d2 = parseFloat(document.getElementById('rsD2').value);
    if (isNaN(e1) || isNaN(n1) || isNaN(d1) || isNaN(e2) || isNaN(n2) || isNaN(d2)) { soMsg('Resection: fill all six numbers'); return; }
    d1 = d1 / scF2(); d2 = d2 / scF2(); // distances are typed in metres
    const dist = Math.hypot(e2 - e1, n2 - n1);
    if (dist > d1 + d2 || dist < Math.abs(d1 - d2) || dist === 0) { alert('Invalid distances (No circle intersection).'); return; }
    const a = (d1 * d1 - d2 * d2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, d1 * d1 - a * a));
    const xm = e1 + a * (e2 - e1) / dist, ym = n1 + a * (n2 - n1) / dist;
    const rx = -(n2 - n1) * (h / dist), ry = (e2 - e1) * (h / dist);
    const s1 = { e: xm + rx, n: ym + ry }, s2 = { e: xm - rx, n: ym - ry };
    if (2 * h < 0.0005) { /* v274: tangent circles: both solutions are the same point (closer than 0.5 mm): one station */
        const idT = plotCogoPoint(xm, ym, 0, 'STN');
        showCalcOutput('2-Point Resection Solution',
            `Single solution, the two circles touch (${idT}): E=${xm.toFixed(PRECISION)}, N=${ym.toFixed(PRECISION)}`);
        return;
    }
    const id1 = plotCogoPoint(s1.e, s1.n, 0, 'STN_A');
    const id2 = plotCogoPoint(s2.e, s2.n, 0, 'STN_B');
    showCalcOutput('2-Point Resection Solutions',
        `Option A (${id1}): E=${s1.e.toFixed(PRECISION)}, N=${s1.n.toFixed(PRECISION)}<br>` +
        `Option B (${id2}): E=${s2.e.toFixed(PRECISION)}, N=${s2.n.toFixed(PRECISION)}`
    );
}

toolHandlers.set('zInterp', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = 'Z-INTERP [2/3]: Pick 2nd Known Z Point';
    else if (stepPoints.length === 2) cmdPrompt.innerText = 'Z-INTERP [3/3]: Pick Target Point';
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1), t = stepPoints.at(2);
        const dBase=Math.hypot(p2.e-p1.e,p2.n-p1.n);if(!(dBase>0)){showCalcOutput('Z-Interpolation','Cannot interpolate: the two known points coincide. No point added. / لا يمكن الاستيفاء: النقطتان المعلومتان متطابقتان. لم تضف نقطة.');stepPoints=[];return;}
        const z1 = parseFloat(await SC_askNum('Elevation Z1 at 1st Point:', (p1.z || 0).toFixed(PRECISION), { clearDef: true }));
        const z2 = parseFloat(await SC_askNum('Elevation Z2 at 2nd Point:', (p2.z || 0).toFixed(PRECISION), { clearDef: true }));
        if (!isNaN(z1) && !isNaN(z2)) {
            const dTotal = Math.hypot(p2.e - p1.e, p2.n - p1.n);
            const dPart = dTotal > 0 ? ((t.e - p1.e) * (p2.e - p1.e) + (t.n - p1.n) * (p2.n - p1.n)) / dTotal : 0; // distance along p1-p2 (target projected on the line)
            const zOut = dTotal > 0 ? z1 + (dPart / dTotal) * (z2 - z1) : z1;
            const id = plotCogoPoint(t.e, t.n, zOut, 'Z_INT');
            showCalcOutput('Z-Interpolation', `Point ${id} Elevation (Z): ${zOut.toFixed(PRECISION)} m<br>Along-baseline distance: ${(dPart*scF2()).toFixed(PRECISION)} m / ${(dTotal*scF2()).toFixed(PRECISION)} m<br>Z = ${z1} + (${dPart/dTotal}) × (${z2} − ${z1})<br>Target is projected onto the baseline. ${(SC_tol.below(dPart, -SC_tol.M.ANG * Math.max(1, dTotal)) || SC_tol.above(dPart, dTotal + SC_tol.M.ANG * Math.max(1, dTotal)))? 'EXTRAPOLATION: target lies outside the known segment.<span class="sc-ar-only"> / استقراء: الهدف خارج الضلع المعلوم.</span>':'Interpolation along the known segment.<span class="sc-ar-only"> / استيفاء على الضلع المعلوم.</span>'}`);
        }
        stepPoints = new Array();
    }
});

initMeasureAndCogoMenus();
// =========================================================================
// [END OF measure_cogo.js]
// =========================================================================
