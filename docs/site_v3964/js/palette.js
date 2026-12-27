// StakeCAD Survey - shared COLOR PALETTE (v170): big tiles filled with the real colour, readable label, border.
// AutoCAD ACI standard 1-9 first, then more colours, ByLayer separate, and a custom colour.
(function () {
    const STD = [['#ff0000', 'Red'], ['#ffff00', 'Yellow'], ['#00ff00', 'Green'], ['#00ffff', 'Cyan'], ['#0000ff', 'Blue'], ['#ff00ff', 'Magenta'], ['#ffffff', 'White'], ['#808080', 'Gray'], ['#c0c0c0', 'Light gray']];
    const MORE = [['#ff7f00', 'Orange'], ['#ffbf00', 'Amber'], ['#bfff00', 'Lime'], ['#00ff7f', 'Spring'], ['#00bfff', 'Sky'], ['#007fff', 'Azure'], ['#7f00ff', 'Violet'], ['#ff007f', 'Rose'],
        ['#a52a2a', 'Brown'], ['#8b4513', 'Saddle'], ['#006400', 'Dark green'], ['#008080', 'Teal'], ['#000080', 'Navy'], ['#800080', 'Purple'], ['#800000', 'Maroon'], ['#ffd700', 'Gold'],
        ['#ffa07a', 'Salmon'], ['#98fb98', 'Mint'], ['#add8e6', 'Pale blue'], ['#dda0dd', 'Plum'], ['#f5deb3', 'Wheat'], ['#40e0d0', 'Turquoise'], ['#4da3ff', 'Light blue'], ['#000000', 'Black']];
    const lum = h => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
    const tile = (v, name, big) => '<button type="button" class="scPal" data-v="' + v + '" title="' + name + '" style="min-height:' + (big ? 48 : 40) + 'px;border-radius:10px;border:2px solid ' + (lum(v) < 0.2 ? '#8b949e' : '#ffffff') + ';background:' + v + ';color:' + (lum(v) > 0.55 ? '#000' : '#fff') + ';font-weight:bold;font-size:' + (big ? 13 : 11) + 'px;padding:2px;">' + name + '</button>';
    window.SC_paletteHtml = function (o) {
        o = o || {};
        let h = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">' + STD.map(c => tile(c[0], c[1], true)).join('') + '</div>' +
            (o.byLayer === false ? '' : '<button type="button" class="scPal" data-v="" style="margin-top:8px;width:100%;min-height:48px;border-radius:10px;border:2px dashed #8b949e;background:repeating-linear-gradient(45deg,#21262d,#21262d 8px,#30363d 8px,#30363d 16px);color:#fff;font-weight:bold;font-size:13px;">' + (o.byLayerText || 'ByLayer (use the layer color)') + '</button>') +
            '<div style="font-size:11px;color:#8b949e;margin:8px 0 4px;">More colors</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">' + MORE.map(c => tile(c[0], c[1], false)).join('') + '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;margin-top:8px;"><span style="font-size:12px;color:#8b949e;">Custom</span><input type="color" id="scPalCustom" value="#ff8800" style="width:56px;height:40px;padding:2px;border-radius:8px;"><button type="button" class="m-btn blue" id="scPalCustomGo" style="flex:1;min-height:40px;">Use custom color</button></div>';
        return h;
    };
    window.SC_paletteBind = function (root, onPick) {
        (root || document).querySelectorAll('.scPal').forEach(b => b.onclick = () => onPick(b.dataset.v));
        const g = (root || document).querySelector('#scPalCustomGo'); if (g) g.onclick = () => onPick((root || document).querySelector('#scPalCustom').value);
    };
})();
