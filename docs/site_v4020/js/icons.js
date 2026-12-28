// SurveyCAD Pro - COMMAND ICONS (thin AutoCAD-style line SVGs, same family as the snap icons).
// SC_ic(emoji, title) returns an SVG for mapped commands, or the original glyph when unmapped.
window.SC_ico = function (k, z) { z = z || 18; const D = {'pin': '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', 'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', 'disk': '<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/>', 'folder': '<path d="M3 6h6l2 2h10v11H3z"/>', 'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>', 'book': '<path d="M4 5h7a2 2 0 0 1 1 1v14a2 2 0 0 0-1-1H4zM20 5h-7a2 2 0 0 0-1 1v14a2 2 0 0 1 1-1h7z"/>', 'open': '<path d="M3 7h6l2 2h10v10H3z"/><path d="M3 19l3-8h17l-3 8"/>'}; return D[k] ? '<svg width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px">' + D[k] + '</svg>' : ''; };
(function () {
    const sv = b => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + '</svg>';
    const D = p => '<g opacity=".6">' + p + '</g>';
    const C = (col, p) => '<g stroke="' + col + '">' + p + '</g>';
    const Y = p => '<g stroke="#ffd33d">' + p + '</g>';
    const M = [
        [/^New( Project)?$/, D('<path d="M6 3h8l4 4v14H6z"/>') + Y('<path d="M14 3v4h4M12 11v6M9 14h6"/>')],
        [/^Open$/, D('<path d="M3 7h6l2 2h10v10H3z"/>') + Y('<path d="M3 19l3-8h16l-3 8"/>')],
        [/^Drawings$/, D('<path d="M3 7h6l2 2h10v10H3z"/>') + Y('<path d="M7 14h10"/>')],
        [/^Area of Selected/, D('<path d="M6 17l2-8 9 2-1 8z"/>') + Y('<rect x="3" y="4" width="18" height="16" stroke-dasharray="3 2"/>')],
        [/^Area by Coord/, D('<path d="M5 18l2-9 10 2-1 9z"/>') + Y('<path d="M3 21h18M3 21V3"/>')],
        [/^Pick Points/, D('<path d="M5 17l3-10 11 3-2 9z"/>') + Y('<circle cx="5" cy="17" r="1.6"/><circle cx="8" cy="7" r="1.6"/><circle cx="19" cy="10" r="1.6"/><circle cx="17" cy="19" r="1.6"/>')],
        [/^Boundary/, D('<path d="M5 17l3-10 11 3-2 9z"/>') + Y('<path d="M9 14l5-5M11 17l6-6" />')],
        [/^Multiple Parcels/, D('<path d="M3 9l3-5 6 2-1 6z"/>') + Y('<path d="M12 18l2-6 7 2-2 6z"/>')],
        [/^Subtract Areas/, D('<rect x="3" y="3" width="18" height="18"/>') + Y('<rect x="8" y="8" width="8" height="8"/><path d="M10 12h4"/>')],
        [/^Parcel Table/, D('<rect x="3" y="4" width="18" height="16"/><path d="M3 10h18"/>') + Y('<path d="M9 10v10M15 10v10"/>')],
        [/^Height \/ Depth/, D('<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/>') + Y('<path d="M4 8l8 4 8-4M12 12v9"/>')],
        [/^End Area/, D('<path d="M3 20h18"/>') + Y('<path d="M5 20v-9h4v9M15 20V7h4v13"/><path d="M9 14h6" stroke-dasharray="2 2"/>')],
        [/^(Fit|Zoom All)/, D('<rect x="6" y="6" width="12" height="12"/>') + Y('<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>')],
        [/^Redraw/, D('<path d="M20 12a8 8 0 1 1-3-6.2"/>') + Y('<path d="M20 3v5h-5"/>')],
        [/^Points$/, D('<circle cx="12" cy="12" r="6"/>') + Y('<path d="M9 9l6 6M15 9l-6 6"/>')],
        [/^Measure$/, D('<path d="M3 17L17 3l4 4L7 21z"/>') + Y('<path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>')],
        [/^Field/, D('<path d="M3 20h18"/>') + Y('<path d="M6 20v-7M11 20V6M16 20v-10M21 20v-4" transform="translate(-1 0)"/>')],
        [/^Data$/, D('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>') + Y('<path d="M12 9v6M9.5 12.5L12 15l2.5-2.5"/>')],
        [/^Files$/, D('<path d="M3 6h7l2 2h9v11H3z"/>') + Y('<path d="M3 11h18"/>')],
        // ---- Draw ----
        [/^Line \(2-Pts/, D('<path d="M3 20L21 4"/>') + Y('<rect x="1.5" y="18.5" width="3" height="3"/><rect x="19.5" y="2.5" width="3" height="3"/>')],
        [/^Polyline/, D('<path d="M3 18l6-9 5 6 7-10"/>') + Y('<circle cx="3" cy="18" r="1.5"/><circle cx="21" cy="5" r="1.5"/>')],
        [/^Rectangle/, D('<rect x="4" y="7" width="16" height="10"/>') + Y('<path d="M4 7h2M4 7v2M20 17h-2M20 17v-2"/>')],
        [/^Rotated Rect/, D('<path d="M5 15L12 5l8 6-7 10z"/>') + Y('<circle cx="5" cy="15" r="1.5"/>')],
        [/^Circle \(Center/, D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M12 12h9"/><path d="M10.5 12h3M12 10.5v3"/>')],
        [/^Circle \(2-Pts/, D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M3 12h18"/>')],
        [/^Arc/, D('<path d="M3 18A12 12 0 0 1 21 18"/>') + Y('<circle cx="3" cy="18" r="1.5"/><circle cx="12" cy="6" r="1.5"/><circle cx="21" cy="18" r="1.5"/>')],
        [/^Offset \(Parallel/, D('<path d="M3 17L17 3"/>') + Y('<path d="M7 21L21 7"/>')],
        [/^Move Item/, D('<rect x="4" y="4" width="9" height="9"/>') + Y('<path d="M13 13l8 8M21 15v6h-6"/>')],
        [/^Leader/, D('<path d="M4 20l9-9"/>') + Y('<path d="M13 11l-4 .5M13 11l-.5 4"/><path d="M14 8h7M14 5h7"/>')],
        [/^Text/, D('<path d="M5 5h14M12 5v15"/>') + Y('<path d="M9 20h6"/>')],
        // ---- Edit ----
        [/^Copy$/, D('<rect x="4" y="8" width="11" height="11"/>') + Y('<rect x="9" y="4" width="11" height="11"/>')],
        [/^Rotate$/, D('<rect x="5" y="11" width="9" height="9"/>') + Y('<path d="M14 4a8 8 0 0 1 6 6M20 4v6h-6"/>')],
        [/^Mirror$/, D('<path d="M4 18V8l6 5z"/>') + Y('<path d="M12 4v16" stroke-dasharray="2 2"/>') + D('<path d="M20 18V8l-6 5z"/>')],
        [/^Scale$/, D('<rect x="4" y="12" width="8" height="8"/>') + Y('<rect x="4" y="4" width="16" height="16"/><path d="M13 11l7-7M15 4h5v5"/>')],
        [/^Pan/, D('<circle cx="12" cy="12" r="8.5"/>') + C('#ff9f43', '<path d="M12 5v14M5 12h14M9.5 7.5L12 5l2.5 2.5M9.5 16.5L12 19l2.5-2.5M7.5 9.5L5 12l2.5 2.5M16.5 9.5L19 12l-2.5 2.5"/>')],
        [/^GPS/, D('<path d="M4.5 4.5a10.5 10.5 0 0 0 0 15M19.5 4.5a10.5 10.5 0 0 1 0 15"/>') + C('#3fb950', '<circle cx="12" cy="12" r="3"/><path d="M12 5v4M12 15v4M5 12h4M15 12h4"/><path d="M7.6 7.6a6.2 6.2 0 0 0 0 8.8M16.4 7.6a6.2 6.2 0 0 1 0 8.8" opacity=".8"/>')],
        [/^Modify Point/, D('<circle cx="10" cy="10" r="5"/><path d="M7.5 7.5l5 5M12.5 7.5l-5 5"/>') + Y('<path d="M14 20l1-4 6-6 3 3-6 6z" transform="translate(-3 0)"/>')],
        [/^Trim/, D('<path d="M3 21L21 3"/>') + Y('<path d="M3 5l8 4M3 13l8-4"/>')],
        [/^Extend/, D('<path d="M3 20h8"/><path d="M20 4v16"/>') + Y('<path d="M11 20h7M15 17l3 3-3 3" transform="translate(0 -1)"/>')],
        [/^Delete/, D('<path d="M6 7h12l-1 14H7z"/>') + Y('<path d="M4 7h16M9 7V4h6v3"/>')],
        [/^Undo/, D('<path d="M4 12h12a5 5 0 0 1 0 10h-3"/>') + Y('<path d="M8 7l-4 5 4 5"/>')],
        [/^Redo/, D('<path d="M20 12H8a5 5 0 0 0 0 10h3"/>') + Y('<path d="M16 7l4 5-4 5"/>')],
        // ---- Measure ----
        [/^2D Dist/, D('<path d="M3 19L21 5"/>') + Y('<path d="M3 19v-4M21 5v4"/><path d="M3 19h6" opacity=".7"/>')],
        [/^3D Slope/, D('<path d="M3 19h18"/>') + Y('<path d="M3 19L19 7M19 19V7"/>')],
        [/^Chainage/, D('<path d="M3 17c5-8 13-8 18-4"/>') + Y('<path d="M8 20v-4M12 20v-5M16 20v-4"/>')],
        [/^Angle/, D('<path d="M3 20h18"/><path d="M3 20L16 5"/>') + Y('<path d="M10 20a7 7 0 0 0-2-5"/>')],
        [/^Area/, D('<path d="M4 18l3-12 12 3-2 10z"/>') + Y('<path d="M4 18h2M19 9v2M7 6h2"/>')],
        [/^Perp/, D('<path d="M3 20h18"/><path d="M9 4v16"/>') + Y('<path d="M9 15h5v5"/>')],
        [/^Station & Offset/, D('<path d="M3 17h18"/>') + Y('<path d="M10 17V6"/><circle cx="10" cy="5" r="1.5"/>')],
        [/^Leveling/, D('<path d="M3 20h18M7 20V9M17 20V13"/>') + Y('<path d="M4 9h6M14 13h6"/>')],
        // ---- COGO ----
        [/^2-Point Resection/, D('<path d="M4 20l8-14 8 14"/>') + Y('<circle cx="12" cy="6" r="1.8"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="20" r="1.5"/>')],
        [/^Divide Line/, D('<path d="M3 12h18"/>') + Y('<path d="M8 8v8M16 8v8"/>')],
        [/^Line-Line/, D('<path d="M3 5l18 14M3 19L21 5"/>') + Y('<path d="M9 9l6 6M15 9l-6 6"/>')],
        [/^Z-Interp/, D('<path d="M3 19h18"/><path d="M3 19L21 5"/>') + Y('<path d="M12 19V12"/><circle cx="12" cy="12" r="1.5"/>')],
        [/^Offset by/, D('<path d="M4 18L20 6"/>') + Y('<path d="M4 22L20 10" opacity=".9"/>')],
        [/^Stakeout/, D('<circle cx="12" cy="12" r="8"/>') + Y('<path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"/>')],
        // ---- Field modules / data ----
        [/^Traverse/, D('<path d="M4 18l4-10 9-3 3 11z"/>') + Y('<circle cx="4" cy="18" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="17" cy="5" r="1.5"/><circle cx="20" cy="16" r="1.5"/>')],
        [/^Grid Volumes/, D('<path d="M3 8h18M3 14h18M8 3v18M14 3v18"/>') + Y('<path d="M8 8h6v6H8z"/>')],
        [/^Point Table/, D('<rect x="3" y="4" width="18" height="16"/><path d="M3 10h18"/>') + Y('<path d="M9 10v10"/>')],
        [/^(Paste|Import Text)/, D('<rect x="5" y="5" width="14" height="16"/>') + Y('<path d="M9 5V3h6v2M9 12h6M9 16h6"/>')],
        [/^Rename/, D('<path d="M4 20h4L19 9l-4-4L4 16z"/>') + Y('<path d="M13 7l4 4"/>')],
        [/^(Open File|Import Board)/, D('<path d="M3 6h7l2 2h9v11H3z"/>') + Y('<path d="M3 11h18"/>')],
        [/^Import/, D('<path d="M4 15v5h16v-5"/>') + Y('<path d="M12 3v12M7 10l5 5 5-5"/>')],
        [/^Export/, D('<path d="M4 15v5h16v-5"/>') + Y('<path d="M12 15V3M7 8l5-5 5 5"/>')],
        [/^Check Dup/, D('<circle cx="9" cy="12" r="5"/><circle cx="14" cy="12" r="5"/>') + Y('<path d="M19 19l3 3"/>')],
        [/^Save/, D('<path d="M4 4h13l3 3v13H4z"/>') + Y('<path d="M8 4v6h8V4M8 20v-6h8v6"/>')],
        [/^(Layers|Data & Layers)/, D('<path d="M12 4l9 5-9 5-9-5z"/>') + Y('<path d="M3 14l9 5 9-5"/>')],
        [/^Label Fields/, D('<path d="M4 18l5-12 5 12M6 14h6"/>') + Y('<path d="M17 8h4M17 12h4M17 16h4"/>')],
        [/^(Labels|Toggle Labels)/, D('<path d="M3 12l9-8h9v8l-9 8z"/>') + Y('<circle cx="16" cy="8" r="1.5"/>')],
        [/^Board Info/, D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M12 11v6M12 7.5v.5"/>')],
        [/^Coord Converter/, D('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>') + Y('<path d="M12 3c-4 4-4 14 0 18"/>')],
        [/^Go to my location/, D('<circle cx="12" cy="12" r="7"/>') + Y('<path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>')],
        [/^(Point \(Pick|Record Point)/, D('<circle cx="12" cy="12" r="5"/>') + Y('<path d="M9 9l6 6M15 9l-6 6"/>')]
    ];
    const FLD = { '✏️': D('<path d="M3 21l4-1 12-12-3-3L4 17z"/>') + Y('<path d="M14 6l3 3"/>'),
        '📝': D('<path d="M4 20h16"/>') + Y('<path d="M5 17l1-4 9-9 3 3-9 9z"/>'),
        '🧭': D('<circle cx="12" cy="12" r="9"/>') + Y('<path d="M15 9l-2 6-4 0 2-6z"/>'),
        '🧲': C('#22d3ee', '<path d="M6 8v4a6 6 0 0 0 12 0V8M10 8v4a2 2 0 0 0 4 0V8"/>') + C('#f85149', '<path d="M6 3h4v5H6zM14 3h4v5h-4z"/>') };
    // v170: each icon gets its own color (by function, else a stable color from its name); smaller size.
    const PAL = ['#ff7b72', '#ffa657', '#ffd33d', '#56d364', '#39d0d0', '#58a6ff', '#a371f7', '#ff7ad9', '#7ee787', '#f2cc60'];
    const BYF = [[/Delete|Erase|Remove|Clear/i, '#ff5c5c'], [/Area|Parcel|Boundary|Volume|Grid/i, '#56d364'], [/Point|ID/i, '#ffa657'], [/Measure|Dist|Angle|Bearing|Azimuth/i, '#39d0d0'], [/Edit|Modify|Move|Copy|Rotate|Mirror|Scale/i, '#ffd33d'], [/Line|Draw|Circle|Arc|Pline|Poly|Rect/i, '#58a6ff'], [/Import|Open|Save|Export|Data|New|Drawings/i, '#a371f7'], [/Layer|Color|Style/i, '#ff7ad9'], [/Zoom|Fit|Redraw|Pan|View/i, '#7ee787'], [/GPS|Stake|Survey|Field|COGO|Coord/i, '#f2cc60']];
    const colorFor = t => { for (const b of BYF) if (b[0].test(t)) return b[1]; let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return PAL[h % PAL.length]; };
    const own = (svg, t) => svg.replace(/#ffd33d/g, colorFor(t)).replace('width="24" height="24"', 'width="20" height="20"').replace('opacity=".6"', 'opacity=".85"');
    window.SC_ic = function (icon, title) {
        const r = window.SC_ic0(icon, title);
        return (typeof r === 'string' && r.indexOf('<svg') === 0) ? own(r, String(title || '')) : r;
    };
    window.SC_ic0 = function (icon, title) {
        try {
            const t = String(title || '');
            for (let i = 0; i < M.length; i++) if (M[i][0].test(t)) return sv(M[i][1]);
            if (FLD[icon] && /^(Draw|Edit|COGO|Measure|Snap)/.test(t) === false) { /* folders matched below */ }
            if (FLD[icon]) return sv(FLD[icon]);
            if (icon === '📐' && /^Measure/.test(t)) return sv(D('<path d="M3 17L17 3l4 4L7 21z"/>') + Y('<path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>'));
        } catch (e) {}
        return icon;
    };
})();
