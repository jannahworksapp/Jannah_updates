// v273 bundle 2/5 - concatenated in index.html order; each file below is unchanged.

// ===== js/io_data.js =====
window.SC_layerCase = window.SC_layerCase || {};
window.SC_layName = function (k) { return (window.SC_layerCase && window.SC_layerCase[String(k).toUpperCase()]) || k; };
/* v174: HTML-escape for text that comes from files (ids, codes, layer names, descriptions) */
function scEsc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
window.scEsc = scEsc;
let activeCoordSys = 'UTM36N';
let gpsWatchId = null;
let liveGpsPos = null;
let locatePending = false;
let followGps = false;
let selectedIndices = new Set();
// v306 (Main 13:04, defects 1 and 2): the layer an item is really on - an empty layer is the "0" layer - shared by Select Similar and Select layer.
window.SC_layOf = e => { const n = (e && (e.layer === undefined || e.layer === null || e.layer === '')) ? '0' : String(e && e.layer); return n; };

const COORD_SYSTEMS = new Map();
// ============================================================================
// FULL UTM ZONE REGISTRY (Phase-3): all 60 zones, N and S.
// Zone math: zone = floor((lon+180)/6)+1, central meridian = 6*zone-183,
// false easting 500000, false northing 0 (N) / 10000000 (S), k0 = 0.9996
// (sources: EPSG/PROJ convention, exceltokml.com, flxcode.com zone table).
// Country labels computed from Natural Earth 110m country outlines clipped
// to each longitude band (top countries by land area in band), spot-checked
// against gisgp.com zone pages (35N and 37N matched exactly).
// ============================================================================
const SC_ZONE_LABELS = {};
SC_ZONE_LABELS["UTM1N"] = "Russia (180W-174W)";
SC_ZONE_LABELS["UTM1S"] = "Fiji (180W-174W)";
SC_ZONE_LABELS["UTM2N"] = "Russia, USA (174W-168W)";
SC_ZONE_LABELS["UTM2S"] = "Ocean, no major land (174W-168W)";
SC_ZONE_LABELS["UTM3N"] = "USA (168W-162W)";
SC_ZONE_LABELS["UTM3S"] = "Ocean, no major land (168W-162W)";
SC_ZONE_LABELS["UTM4N"] = "USA (162W-156W)";
SC_ZONE_LABELS["UTM4S"] = "Ocean, no major land (162W-156W)";
SC_ZONE_LABELS["UTM5N"] = "USA (156W-150W)";
SC_ZONE_LABELS["UTM5S"] = "Ocean, no major land (156W-150W)";
SC_ZONE_LABELS["UTM6N"] = "USA (150W-144W)";
SC_ZONE_LABELS["UTM6S"] = "Ocean, no major land (150W-144W)";
SC_ZONE_LABELS["UTM7N"] = "USA, Canada (144W-138W)";
SC_ZONE_LABELS["UTM7S"] = "Ocean, no major land (144W-138W)";
SC_ZONE_LABELS["UTM8N"] = "Canada, USA (138W-132W)";
SC_ZONE_LABELS["UTM8S"] = "Ocean, no major land (138W-132W)";
SC_ZONE_LABELS["UTM9N"] = "Canada, USA (132W-126W)";
SC_ZONE_LABELS["UTM9S"] = "Ocean, no major land (132W-126W)";
SC_ZONE_LABELS["UTM10N"] = "Canada, USA (126W-120W)";
SC_ZONE_LABELS["UTM10S"] = "Ocean, no major land (126W-120W)";
SC_ZONE_LABELS["UTM11N"] = "USA, Canada, Mexico (120W-114W)";
SC_ZONE_LABELS["UTM11S"] = "Ocean, no major land (120W-114W)";
SC_ZONE_LABELS["UTM12N"] = "USA, Canada, Mexico (114W-108W)";
SC_ZONE_LABELS["UTM12S"] = "Ocean, no major land (114W-108W)";
SC_ZONE_LABELS["UTM13N"] = "USA, Canada, Mexico (108W-102W)";
SC_ZONE_LABELS["UTM13S"] = "Ocean, no major land (108W-102W)";
SC_ZONE_LABELS["UTM14N"] = "USA, Canada, Mexico (102W-96W)";
SC_ZONE_LABELS["UTM14S"] = "Ocean, no major land (102W-96W)";
SC_ZONE_LABELS["UTM15N"] = "USA, Canada, Mexico (96W-90W)";
SC_ZONE_LABELS["UTM15S"] = "Ocean, no major land (96W-90W)";
SC_ZONE_LABELS["UTM16N"] = "USA, Canada, Honduras (90W-84W)";
SC_ZONE_LABELS["UTM16S"] = "Ocean, no major land (90W-84W)";
SC_ZONE_LABELS["UTM17N"] = "USA, Canada, Panama (84W-78W)";
SC_ZONE_LABELS["UTM17S"] = "Peru, Ecuador (84W-78W)";
SC_ZONE_LABELS["UTM18N"] = "Canada, Colombia, USA (78W-72W)";
SC_ZONE_LABELS["UTM18S"] = "Peru, Chile, Ecuador (78W-72W)";
SC_ZONE_LABELS["UTM19N"] = "Canada, Venezuela, Colombia (72W-66W)";
SC_ZONE_LABELS["UTM19S"] = "Argentina, Brazil, Chile (72W-66W)";
SC_ZONE_LABELS["UTM20N"] = "Venezuela, Canada, Brazil (66W-60W)";
SC_ZONE_LABELS["UTM20S"] = "Argentina, Brazil, Bolivia (66W-60W)";
SC_ZONE_LABELS["UTM21N"] = "Canada, Guyana, Greenland (60W-54W)";
SC_ZONE_LABELS["UTM21S"] = "Brazil, Argentina, Paraguay (60W-54W)";
SC_ZONE_LABELS["UTM22N"] = "Greenland, Brazil, France (54W-48W)";
SC_ZONE_LABELS["UTM22S"] = "Brazil, Uruguay, Argentina (54W-48W)";
SC_ZONE_LABELS["UTM23N"] = "Greenland (48W-42W)";
SC_ZONE_LABELS["UTM23S"] = "Brazil (48W-42W)";
SC_ZONE_LABELS["UTM24N"] = "Greenland (42W-36W)";
SC_ZONE_LABELS["UTM24S"] = "Brazil (42W-36W)";
SC_ZONE_LABELS["UTM25N"] = "Greenland (36W-30W)";
SC_ZONE_LABELS["UTM25S"] = "Brazil (36W-30W)";
SC_ZONE_LABELS["UTM26N"] = "Greenland (30W-24W)";
SC_ZONE_LABELS["UTM26S"] = "Ocean, no major land (30W-24W)";
SC_ZONE_LABELS["UTM27N"] = "Greenland, Iceland (24W-18W)";
SC_ZONE_LABELS["UTM27S"] = "Ocean, no major land (24W-18W)";
SC_ZONE_LABELS["UTM28N"] = "Mauritania, Senegal, Morocco (18W-12W)";
SC_ZONE_LABELS["UTM28S"] = "Ocean, no major land (18W-12W)";
SC_ZONE_LABELS["UTM29N"] = "Mauritania, Mali, Morocco (12W-6W)";
SC_ZONE_LABELS["UTM29S"] = "Ocean, no major land (12W-6W)";
SC_ZONE_LABELS["UTM30N"] = "Mali, Algeria, Spain (6W-0)";
SC_ZONE_LABELS["UTM30S"] = "Ocean, no major land (6W-0)";
SC_ZONE_LABELS["UTM31N"] = "Algeria, France, Nigeria (0E-6E)";
SC_ZONE_LABELS["UTM31S"] = "Ocean, no major land (0E-6E)";
SC_ZONE_LABELS["UTM32N"] = "Niger, Algeria, Nigeria (6E-12E)";
SC_ZONE_LABELS["UTM32S"] = "Gabon, Congo Rep., Angola (6E-12E)";
SC_ZONE_LABELS["UTM33N"] = "Libya, Chad, Niger (12E-18E)";
SC_ZONE_LABELS["UTM33S"] = "Angola, Namibia, DR Congo (12E-18E)";
SC_ZONE_LABELS["UTM34N"] = "Libya, Chad, CAR (18E-24E)";
SC_ZONE_LABELS["UTM34S"] = "DR Congo, Angola, South Africa (18E-24E)";
SC_ZONE_LABELS["UTM35N"] = "Egypt, Sudan, DR Congo (24E-30E)";
SC_ZONE_LABELS["UTM35S"] = "DR Congo, South Africa, Zambia (24E-30E)";
SC_ZONE_LABELS["UTM36N"] = "Egypt, Sudan, Russia (30E-36E)";
SC_ZONE_LABELS["UTM36S"] = "Tanzania, Mozambique, Zambia (30E-36E)";
SC_ZONE_LABELS["UTM37N"] = "Saudi, Russia, Ethiopia (36E-42E)";
SC_ZONE_LABELS["UTM37S"] = "Mozambique, Tanzania, Kenya (36E-42E)";
SC_ZONE_LABELS["UTM38N"] = "Saudi, Russia, Iraq (42E-48E)";
SC_ZONE_LABELS["UTM38S"] = "Madagascar, Somalia (42E-48E)";
SC_ZONE_LABELS["UTM39N"] = "Saudi, Russia, Iran (48E-54E)";
SC_ZONE_LABELS["UTM39S"] = "Madagascar (48E-54E)";
SC_ZONE_LABELS["UTM40N"] = "Iran, Russia, Kazakhstan (54E-60E)";
SC_ZONE_LABELS["UTM40S"] = "Ocean, no major land (54E-60E)";
SC_ZONE_LABELS["UTM41N"] = "Russia, Kazakhstan, Afghanistan (60E-66E)";
SC_ZONE_LABELS["UTM41S"] = "Ocean, no major land (60E-66E)";
SC_ZONE_LABELS["UTM42N"] = "Kazakhstan, Russia, Pakistan (66E-72E)";
SC_ZONE_LABELS["UTM42S"] = "Fr. S. Lands (66E-72E)";
SC_ZONE_LABELS["UTM43N"] = "India, Russia, Kazakhstan (72E-78E)";
SC_ZONE_LABELS["UTM43S"] = "Ocean, no major land (72E-78E)";
SC_ZONE_LABELS["UTM44N"] = "India, China, Russia (78E-84E)";
SC_ZONE_LABELS["UTM44S"] = "Ocean, no major land (78E-84E)";
SC_ZONE_LABELS["UTM45N"] = "China, Russia, India (84E-90E)";
SC_ZONE_LABELS["UTM45S"] = "Ocean, no major land (84E-90E)";
SC_ZONE_LABELS["UTM46N"] = "China, Russia, Myanmar (90E-96E)";
SC_ZONE_LABELS["UTM46S"] = "Ocean, no major land (90E-96E)";
SC_ZONE_LABELS["UTM47N"] = "China, Russia, Mongolia (96E-102E)";
SC_ZONE_LABELS["UTM47S"] = "Indonesia (96E-102E)";
SC_ZONE_LABELS["UTM48N"] = "China, Russia, Mongolia (102E-108E)";
SC_ZONE_LABELS["UTM48S"] = "Indonesia (102E-108E)";
SC_ZONE_LABELS["UTM49N"] = "China, Russia, Mongolia (108E-114E)";
SC_ZONE_LABELS["UTM49S"] = "Indonesia, Australia (108E-114E)";
SC_ZONE_LABELS["UTM50N"] = "China, Russia, Indonesia (114E-120E)";
SC_ZONE_LABELS["UTM50S"] = "Australia, Indonesia (114E-120E)";
SC_ZONE_LABELS["UTM51N"] = "China, Russia, Philippines (120E-126E)";
SC_ZONE_LABELS["UTM51S"] = "Australia, Indonesia, East Timor (120E-126E)";
SC_ZONE_LABELS["UTM52N"] = "Russia, China, S. Korea (126E-132E)";
SC_ZONE_LABELS["UTM52S"] = "Australia, Indonesia, East Timor (126E-132E)";
SC_ZONE_LABELS["UTM53N"] = "Russia, Japan, China (132E-138E)";
SC_ZONE_LABELS["UTM53S"] = "Australia, Indonesia (132E-138E)";
SC_ZONE_LABELS["UTM54N"] = "Russia, Japan (138E-144E)";
SC_ZONE_LABELS["UTM54S"] = "Australia, Indonesia, PNG (138E-144E)";
SC_ZONE_LABELS["UTM55N"] = "Russia, Japan (144E-150E)";
SC_ZONE_LABELS["UTM55S"] = "Australia, PNG (144E-150E)";
SC_ZONE_LABELS["UTM56N"] = "Russia (150E-156E)";
SC_ZONE_LABELS["UTM56S"] = "Australia, PNG (150E-156E)";
SC_ZONE_LABELS["UTM57N"] = "Russia (156E-162E)";
SC_ZONE_LABELS["UTM57S"] = "Solomons (156E-162E)";
SC_ZONE_LABELS["UTM58N"] = "Russia (162E-168E)";
SC_ZONE_LABELS["UTM58S"] = "New Caledonia, NZ, Vanuatu (162E-168E)";
SC_ZONE_LABELS["UTM59N"] = "Russia (168E-174E)";
SC_ZONE_LABELS["UTM59S"] = "NZ (168E-174E)";
SC_ZONE_LABELS["UTM60N"] = "Russia (174E-180E)";
SC_ZONE_LABELS["UTM60S"] = "NZ, Fiji (174E-180E)";

for (let scZ = 1; scZ <= 60; scZ++) {
    const scLon0 = 6 * scZ - 183;
    ['N', 'S'].forEach(scH => {
        const scKey = 'UTM' + scZ + scH;
        COORD_SYSTEMS.set(scKey, {
            name: 'UTM ' + scZ + scH + ' - ' + (SC_ZONE_LABELS[scKey] || ''),
            a: 6378137.0, invF: 298.257223563, k0: 0.9996,
            lon0: scLon0, lat0: 0.0, fe: 500000.0, fn: scH === 'S' ? 10000000.0 : 0.0
        });
    });
}

// Reference ellipsoids for custom zones (datum = ellipsoid only, no datum shift)
const SC_DATUMS = {
    WGS84:  { name: 'WGS 84 (GPS)', a: 6378137.0, invF: 298.257223563 },
    GRS80:  { name: 'GRS 80', a: 6378137.0, invF: 298.257222101 },
    INTL24: { name: 'International 1924 (Helmert / old Egypt)', a: 6378388.0, invF: 297.0 },
    CLK80:  { name: 'Clarke 1880', a: 6378249.145, invF: 293.465 }
};

// Custom zones persist on the device and are re-registered on every load.
const CUSTOM_ZONES_KEY = 'SC_CustomZones';
function registerCustomZone(key, def) {
    const d = SC_DATUMS[def.datum] || SC_DATUMS.WGS84;
    COORD_SYSTEMS.set(key, {
        name: def.name + ' (custom)', a: d.a, invF: d.invF,
        k0: def.k0, lon0: def.lon0, lat0: def.lat0 || 0, fe: def.fe || 0, fn: def.fn || 0,
        custom: true
    });
}
function loadCustomZones() {
    try {
        const cz = JSON.parse(localStorage.getItem(CUSTOM_ZONES_KEY) || '{}');
        Object.keys(cz).forEach(k => registerCustomZone(k, cz[k]));
    } catch (e) {}
}
loadCustomZones();
window.SC_addCustomZone = function(def) {
    // def: {name, lon0, lat0, fe, fn, k0, datum}
    let cz = {};
    try { cz = JSON.parse(localStorage.getItem(CUSTOM_ZONES_KEY) || '{}'); } catch (e) {}
    const key = 'CZ_' + def.name.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase().slice(0, 18);
    cz[key] = def;
    try { localStorage.setItem(CUSTOM_ZONES_KEY, JSON.stringify(cz)); } catch (e) {}
    registerCustomZone(key, def);
    return key;
};
window.SC_deleteCustomZone = function(key) {
    let cz = {};
    try { cz = JSON.parse(localStorage.getItem(CUSTOM_ZONES_KEY) || '{}'); } catch (e) {}
    delete cz[key];
    try { localStorage.setItem(CUSTOM_ZONES_KEY, JSON.stringify(cz)); } catch (e) {}
    COORD_SYSTEMS.delete(key);
    if (typeof activeCoordSys !== 'undefined' && activeCoordSys === key) activeCoordSys = 'UTM36N';
};
window.SC_listCustomZones = function() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_ZONES_KEY) || '{}'); } catch (e) { return {}; }
};
window.SC_DATUMS = SC_DATUMS;

// Shared zone-select options with groups (used by settings, GPS, converter, import/export)
window.SC_zoneOptsHtml = function(activeKey) {
    let custom = '', egy = '', utmN = '', utmS = '';
    COORD_SYSTEMS.forEach((v, k) => {
        const o = '<option value="' + k + '"' + (k === activeKey ? ' selected' : '') + '>' + v.name + (v.egy ? ' - Egypt 1907 datum' : '') + '</option>';
        if (v.custom) custom += o;
        else if (k.indexOf('EGY_') === 0) egy += o;
        else if (k.slice(-1) === 'S') utmS += o;
        else utmN += o;
    });
    return (custom ? '<optgroup label="Custom Zones">' + custom + '</optgroup>' : '') +
        (egy ? '<optgroup label="Egypt National (ETM)">' + egy + '</optgroup>' : '') +
        '<optgroup label="UTM North (1-60)">' + utmN + '</optgroup>' +
        '<optgroup label="UTM South (1-60)">' + utmS + '</optgroup>';
};
COORD_SYSTEMS.set('EGY_RED', { name: 'Egypt Red Belt (ETM)', a: 6378200.0, invF: 298.3, k0: 1.0, lon0: 31.0, lat0: 30.0, fe: 615000.0, fn: 810000.0 });
COORD_SYSTEMS.set('EGY_PUR', { name: 'Egypt Purple Belt (ETM)', a: 6378200.0, invF: 298.3, k0: 1.0, lon0: 27.0, lat0: 30.0, fe: 700000.0, fn: 200000.0 });


// Egypt 1907 <-> WGS 84 datum shift (EPSG:1131-class "Egypt 1907 to WGS 84 (4)", Molodensky-Badekas 10 parameters, accuracy about 1.2 m).
// National belts (EGY_*) are on Egypt 1907 (Helmert 1906 ellipsoid); GPS is WGS 84, so GPS <-> belt conversions apply this shift. UTM zones are WGS 84 and are not shifted.
const SC_EGY_MB = { tx: -127.535, ty: 113.495, tz: -12.7, rx: 1.603747 * Math.PI / 648000, ry: -0.153612 * Math.PI / 648000, rz: -5.364408 * Math.PI / 648000, s: 5.33745e-6, px: 4854969.728, py: 2945552.013, pz: 2868447.61 };
function scCart(lat, lon, a, f) { const e2 = 2 * f - f * f, N = a / Math.sqrt(1 - e2 * Math.sin(lat) * Math.sin(lat)); return [N * Math.cos(lat) * Math.cos(lon), N * Math.cos(lat) * Math.sin(lon), N * (1 - e2) * Math.sin(lat)]; }
function scGeod(X, Y, Z, a, f) { const e2 = 2 * f - f * f, p = Math.hypot(X, Y); let lat = Math.atan2(Z, p * (1 - e2)); for (let i = 0; i < 8; i++) { const N = a / Math.sqrt(1 - e2 * Math.sin(lat) * Math.sin(lat)); lat = Math.atan2(Z + e2 * N * Math.sin(lat), p); } return [lat, Math.atan2(Y, X)]; }
function scEgyToWgsXYZ(X, Y, Z) { const m = SC_EGY_MB, dx = X - m.px, dy = Y - m.py, dz = Z - m.pz, k = 1 + m.s; return [m.px + m.tx + k * (dx + m.rz * dy - m.ry * dz), m.py + m.ty + k * (-m.rz * dx + dy + m.rx * dz), m.pz + m.tz + k * (m.ry * dx - m.rx * dy + dz)]; }
// WGS 84 lat/lon (deg) -> Egypt 1907 lat/lon (deg)
function scWgsToEgy1907(latDeg, lonDeg) {
    const w = scCart(latDeg * Math.PI / 180, lonDeg * Math.PI / 180, 6378137.0, 1 / 298.257223563); let e = w.slice();
    for (let i = 0; i < 6; i++) { const f = scEgyToWgsXYZ(e[0], e[1], e[2]); e = [e[0] - (f[0] - w[0]), e[1] - (f[1] - w[1]), e[2] - (f[2] - w[2])]; }
    const g = scGeod(e[0], e[1], e[2], 6378200.0, 1 / 298.3); return { lat: g[0] * 180 / Math.PI, lon: g[1] * 180 / Math.PI };
}
// Egypt 1907 lat/lon (deg) -> WGS 84 lat/lon (deg)
function scEgy1907ToWgs(latDeg, lonDeg) {
    const e = scCart(latDeg * Math.PI / 180, lonDeg * Math.PI / 180, 6378200.0, 1 / 298.3), w = scEgyToWgsXYZ(e[0], e[1], e[2]);
    const g = scGeod(w[0], w[1], w[2], 6378137.0, 1 / 298.257223563); return { lat: g[0] * 180 / Math.PI, lon: g[1] * 180 / Math.PI };
}
window.SC_wgsToEgy1907 = scWgsToEgy1907; window.SC_egy1907ToWgs = scEgy1907ToWgs;
COORD_SYSTEMS.forEach((v, k) => { if (k.indexOf('EGY_') === 0) { v.egy = true; v.datumNote = 'Datum: Egypt 1907 (Helmert 1906). GPS WGS 84 is shifted to it with the Molodensky-Badekas 10-parameter set (about 1.2 m).'; } });

function meridianArc(latRad, a, e2) {
    const e4 = e2 * e2, e6 = e4 * e2;
    const c0 = 1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256;
    const c2 = 3 * e2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024;
    const c4 = 15 * e4 / 256 + 45 * e6 / 1024;
    const c6 = 35 * e6 / 3072;
    return a * (c0 * latRad - c2 * Math.sin(2 * latRad) + c4 * Math.sin(4 * latRad) - c6 * Math.sin(6 * latRad));
}

// Transverse Mercator, Krueger n-series to the 6th order (Karney 2011): millimetre-exact far from the central meridian
// (the older Snyder series lost millimetres to centimetres beyond about 4 degrees from the central meridian).
function scTMk(sys) {
    if (sys._k) return sys._k;
    const f = 1 / sys.invF, n = f / (2 - f), n2 = n * n, n3 = n2 * n, n4 = n3 * n, n5 = n4 * n, n6 = n5 * n;
    const K = { n, A: sys.a / (1 + n) * (1 + n2 / 4 + n4 / 64 + n6 / 256),
        al: [n / 2 - 2 * n2 / 3 + 5 * n3 / 16 + 41 * n4 / 180 - 127 * n5 / 288 + 7891 * n6 / 37800,
            13 * n2 / 48 - 3 * n3 / 5 + 557 * n4 / 1440 + 281 * n5 / 630 - 1983433 * n6 / 1935360,
            61 * n3 / 240 - 103 * n4 / 140 + 15061 * n5 / 26880 + 167603 * n6 / 181440,
            49561 * n4 / 161280 - 179 * n5 / 168 + 6601661 * n6 / 7257600,
            34729 * n5 / 80640 - 3418889 * n6 / 1995840,
            212378941 * n6 / 319334400],
        be: [n / 2 - 2 * n2 / 3 + 37 * n3 / 96 - n4 / 360 - 81 * n5 / 512 + 96199 * n6 / 604800,
            n2 / 48 + n3 / 15 - 437 * n4 / 1440 + 46 * n5 / 105 - 1118711 * n6 / 3870720,
            17 * n3 / 480 - 37 * n4 / 840 - 209 * n5 / 4480 + 5569 * n6 / 90720,
            4397 * n4 / 161280 - 11 * n5 / 504 - 830251 * n6 / 7257600,
            4583 * n5 / 161280 - 108847 * n6 / 3991680,
            20648693 * n6 / 638668800],
        de: [2 * n - 2 * n2 / 3 - 2 * n3 + 116 * n4 / 45 + 26 * n5 / 45 - 2854 * n6 / 675,
            7 * n2 / 3 - 8 * n3 / 5 - 227 * n4 / 45 + 2704 * n5 / 315 + 2323 * n6 / 945,
            56 * n3 / 15 - 136 * n4 / 35 - 1262 * n5 / 105 + 73814 * n6 / 2835,
            4279 * n4 / 630 - 332 * n5 / 35 - 399572 * n6 / 14175,
            4174 * n5 / 315 - 144838 * n6 / 6237,
            601676 * n6 / 22275] };
    const e = Math.sqrt(f * (2 - f));
    K.tau = (phi) => { const s = Math.sin(phi); return Math.sinh(Math.atanh(s) - e * Math.atanh(e * s)); };
    const t0 = K.tau(sys.lat0 * Math.PI / 180), xp0 = Math.atan(t0); let xi0 = xp0;
    for (let j = 1; j <= 6; j++) xi0 += K.al[j - 1] * Math.sin(2 * j * xp0);
    K.xi0 = xi0; K.e = e;
    return (sys._k = K);
}

function latLonToGrid(latDeg, lonDeg, sysKey) {
    if (latDeg === null || lonDeg === null || latDeg === '' || lonDeg === '' || typeof latDeg === 'boolean' || typeof lonDeg === 'boolean' || !(Math.abs(latDeg) <= 90 && Math.abs(lonDeg) <= 360)) return { e: NaN, n: NaN }; // invalid lat/lon never becomes a plausible-looking grid point
    const sys = COORD_SYSTEMS.get(sysKey || activeCoordSys) || COORD_SYSTEMS.get('UTM36N');
    if (sys.egy) { const g = scWgsToEgy1907(latDeg, lonDeg); latDeg = g.lat; lonDeg = g.lon; }
    const K = scTMk(sys), phi = latDeg * Math.PI / 180;
    let dl = (lonDeg - sys.lon0) * Math.PI / 180; dl = Math.atan2(Math.sin(dl), Math.cos(dl));
    const t = K.tau(phi), xp = Math.atan2(t, Math.cos(dl)), ep = Math.asinh(Math.sin(dl) / Math.hypot(t, Math.cos(dl)));
    let xi = xp, eta = ep;
    for (let j = 1; j <= 6; j++) { xi += K.al[j - 1] * Math.sin(2 * j * xp) * Math.cosh(2 * j * ep); eta += K.al[j - 1] * Math.cos(2 * j * xp) * Math.sinh(2 * j * ep); }
    return { e: sys.fe + sys.k0 * K.A * eta, n: sys.fn + sys.k0 * K.A * (xi - K.xi0) };
}

function gridToLatLon(easting, northing, sysKey) {
    const sys = COORD_SYSTEMS.get(sysKey || activeCoordSys) || COORD_SYSTEMS.get('UTM36N');
    const K = scTMk(sys);
    const xi = (northing - sys.fn) / (sys.k0 * K.A) + K.xi0, eta = (easting - sys.fe) / (sys.k0 * K.A);
    let xp = xi, ep = eta;
    for (let j = 1; j <= 6; j++) { xp -= K.be[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta); ep -= K.be[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta); }
    const chi = Math.asin(Math.sin(xp) / Math.cosh(ep));
    let phi = chi; for (let j = 1; j <= 6; j++) phi += K.de[j - 1] * Math.sin(2 * j * chi);
    const lam = sys.lon0 * Math.PI / 180 + Math.atan2(Math.sinh(ep), Math.cos(xp));
    const lat = phi * 180 / Math.PI, lon = lam * 180 / Math.PI;
    if (sys.egy) return scEgy1907ToWgs(lat, lon);
    return { lat, lon };
}

// v300 (Main 07:30, extended 07:40): a projected file (DXF/CSV/SDR/GSI) can arrive with coordinates recorded in
// ANOTHER UTM zone and import silently - the parcel then sits hundreds of km from the drawing. Two rules, both measured:
//  (1) an easting outside the normal 200,000..800,000 band is named with the zone its numbers fall in;
//  (2) otherwise, when the drawing has 3+ points, the file's median point is compared with the drawing's own centroid:
//      if reading the file's numbers in the adjacent zone puts them ON the drawing (<= 5 km) while the current reading
//      is far from it, the file was written in that adjacent zone. A file that is simply a different site never matches
//      the centroid in any zone, so it imports with no warning. Nothing is converted or moved: the numbers are imported
//      exactly as the file holds them.
function scZoneOutWarn(list, ref) {
    try {
        const sys = COORD_SYSTEMS.get(activeCoordSys) || COORD_SYSTEMS.get('UTM36N');
        const zA = Math.round((sys.lon0 + 183) / 6), hA = sys.lat0 >= 0 ? 'N' : 'S';
        const pts = [];
        const take = p => { if (p && isFinite(p.e) && isFinite(p.n)) pts.push(p); };
        (list || []).forEach(en => {
            if (!en) return;
            // a table row arrives as {id, fromFile, e, n, z, code} with no type field, so the coordinate pair itself decides
            if (isFinite(en.e) && isFinite(en.n)) { take(en); return; }
            if (en.pts) en.pts.forEach(take);
            else { take(en.p1); take(en.p2); if (en.center) take(en.center); if (en.c) take(en.c); }
        });
        if (!pts.length) return '';
        const zOf = p => { try { const gg = gridToLatLon(p.e, p.n, activeCoordSys); const lon = (((gg.lon + 180) % 360) + 360) % 360; return (Math.floor(lon / 6) + 1) + (gg.lat >= 0 ? 'N' : 'S'); } catch (_) { return ''; } };
        /* v3069b (Main 04:51): a zone mismatch names the zone AND how far the file lands from the drawing when read in
           the drawing's own zone. Same wording whether or not a distance could be measured. */
        const fmtD = d => (d >= 1000 ? Math.round(d / 1000) + ' km' : Math.round(d) + ' m');
        const warn = (zs, dist) => {
            const zl = [...zs].filter(Boolean).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
            const dd = (dist !== undefined && dist !== null && isFinite(dist)) ? ' - about ' + fmtD(dist) + ' away' : '';
            return 'WARNING: coordinates look like UTM ' + (zl.length ? zl.join('/') : '?') + ', drawing is UTM ' + zA + hA + dd + ' - check before saving';
        };
        // v3048 (Main 00:31): the reference must be the drawing as it was BEFORE the import. Reading it from
        // entities after the points are pushed made the distance 0 on a drawing that had no points before, so an
        // empty drawing never warned. Callers pass the pre-import slice; without it the old behaviour stays.
        const _refSrc = (ref && ref.length !== undefined) ? ref : (typeof entities !== 'undefined' && entities ? entities : []);
        const draw = _refSrc.filter(x => x && x.type === 'point' && isFinite(x.e) && isFinite(x.n));
        const med = a => { const b = a.slice().sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
        const fE = med(pts.map(x => x.e)), fN = med(pts.map(x => x.n));
        // the guard runs FIRST (Main 07:40): a file that already lands on the drawing is never warned about, whatever its
        // easting - Cairo drawn in zone 35 legitimately sits at E 908,528, which is outside the band but exactly right.
        let d0 = Infinity, cE = 0, cN = 0;
        if (draw.length >= 3) { cE = med(draw.map(x => x.e)); cN = med(draw.map(x => x.n)); d0 = Math.hypot(fE - cE, fN - cN); }
        if (d0 <= 5000) return '';
        // v3048b (Main 01:08): a second import of the same coordinates warned again when the drawing held only one or
        // two points, because the centroid guard needs three. With any point already on the drawing, the file's
        // easting and northing must fall inside the drawing's own span (5 km of slack); inside it, there is nothing to
        // warn about. An empty drawing still falls through to the easting band below.
        if (draw.length) {
            let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity;
            for (let i = 0; i < draw.length; i++) { const q = draw[i];
                if (q.e < e0) e0 = q.e; if (q.e > e1) e1 = q.e;
                if (q.n < n0) n0 = q.n; if (q.n > n1) n1 = q.n; }
            if (fE >= e0 - 5000 && fE <= e1 + 5000 && fN >= n0 - 5000 && fN <= n1 + 5000) return '';
            // v3052 (Main 01:43): the same rule for every point count. The guards above need three points, so a drawing
            // holding one or two said nothing at all, and a drawing of three or more stayed silent about a file 8 km away
            // while one or two points warned. From one point on, the nearest drawing point is the reference: a file that
            // lands more than 5 km from it is named - as a zone when reading its numbers in the adjacent zone puts them on
            // that point, as a distance otherwise. Nothing is converted or moved.
            // v3057 (Main 03:52): the reference is the nearest PAIR of points, not the file's median point. A file whose
            // bounding box overlaps the drawing's box is never "far", and the distance in the message is the real
            // smallest gap between any file point and any drawing point. The zone rule is unchanged.
            if (pts.every(p => p.e >= 100000 && p.e <= 999999 && p.n >= 0 && p.n <= 10000000)) {
                if (draw.length) {
                    let fe0 = Infinity, fe1 = -Infinity, fn0 = Infinity, fn1 = -Infinity;
                    for (const p of pts) { if (p.e < fe0) fe0 = p.e; if (p.e > fe1) fe1 = p.e; if (p.n < fn0) fn0 = p.n; if (p.n > fn1) fn1 = p.n; }
                    let de0 = Infinity, de1 = -Infinity, dn0 = Infinity, dn1 = -Infinity;
                    for (const q of draw) { if (q.e < de0) de0 = q.e; if (q.e > de1) de1 = q.e; if (q.n < dn0) dn0 = q.n; if (q.n > dn1) dn1 = q.n; }
                    if (!(fe1 < de0 || fe0 > de1 || fn1 < dn0 || fn0 > dn1)) return '';
                    let dmin = Infinity, np = null, nq = null;
                    for (const p of pts) { for (const q of draw) { const dx = p.e - q.e; if (dx >= dmin || -dx >= dmin) continue; const dy = p.n - q.n; const d = Math.sqrt(dx * dx + dy * dy); if (d < dmin) { dmin = d; np = p; nq = q; } } }
                    if (dmin > 5000) {
                        const zn0 = parseInt(String(activeCoordSys).replace(/[^0-9]/g, ''), 10);
                        /* v3069b (Main 04:51): the zone is named only when reading the file's numbers in that neighbouring
                           zone puts them ON the drawing (<= 5 km, the rule already in force), and then the message also
                           carries the distance the file sits away in the drawing's own zone. A file that stays far in every
                           zone is a different site and is reported as a distance only - it is never given a zone name.
                           (Measured: a "twice as close" rule named UTM 34N for a point that was still 118 km away.) */
                        for (let zn = 1; zn <= 60; zn++) {
                            const key = 'UTM' + zn + hA;
                            if (!COORD_SYSTEMS.get(key)) continue;
                            try {
                                const g2 = gridToLatLon(np.e, np.n, key);
                                const back = latLonToGrid(g2.lat, g2.lon, activeCoordSys);
                                const d1 = Math.hypot(back.e - nq.e, back.n - nq.n);
                                if (d1 <= 5000 && d1 < dmin) return warn(new Set([String(zn) + hA]), dmin);
                            } catch (_) {}
                        }
                        return 'WARNING: the file is about ' + fmtD(dmin) + ' from the nearest point in this drawing - check before saving';
                    }
                }
            }
        }
        // v3028 (Main 20:19): a local drawing (E/N near 0..10) is never warned about; the band stops short of
        // 999999 so a real Egyptian zone-35 easting (Cairo sits near 908,000) still warns.
        if (!pts.every(p => p.e >= 100000 && p.e <= 999999 && p.n >= 0 && p.n <= 10000000)) return '';
        /* v3069b: the nearest gap between any file point and any drawing point, used for the distance in a zone
           message. Skipped when the pair count is large, so a big file still names the zone but never stalls. */
        const nearDist = () => {
            if (!draw.length || !pts.length) return undefined;
            if (pts.length * draw.length > 4000000) return undefined;
            let m = Infinity;
            for (const p of pts) { for (const q of draw) { const dx = p.e - q.e, dy = p.n - q.n, d = dx * dx + dy * dy; if (d < m) m = d; } }
            return Math.sqrt(m);
        };
        // rule 1: absolute band
        const zs = new Set(); let out = 0;
        pts.forEach(p => { if (p.e < 200000 || p.e > 800000) { out++; zs.add(zOf(p)); } });
        if (out) return warn(zs, nearDist());
        // rule 2: adjacent zone that puts the file on the drawing
        if (draw.length < 3) return '';
        const zn0 = parseInt(String(activeCoordSys).replace(/[^0-9]/g, ''), 10);
        for (const zn of [zn0 - 1, zn0 + 1]) {
            if (!(zn >= 1 && zn <= 60)) continue;
            const key = 'UTM' + zn + hA;
            if (!COORD_SYSTEMS.get(key)) continue;
            try {
                const g2 = gridToLatLon(fE, fN, key);              // the file's numbers read in that zone
                const back = latLonToGrid(g2.lat, g2.lon, activeCoordSys); // where they would land in the drawing zone
                const d1 = Math.hypot(back.e - cE, back.n - cN);
                if (d1 <= 5000 && d1 < d0) return warn(new Set([String(zn) + hA]), nearDist());
            } catch (_) {}
        }
        return '';
    } catch (_) { return ''; }
}
window.scZoneOutWarn = scZoneOutWarn;

function centerOnPoint(e, n, minScale) {
    scale = Math.max(scale, minScale || 2);
    offsetX = width / 2 - e * scale;
    offsetY = height / 2 + n * scale;
    render();
}

// Fixed on-screen LOCATE button: center the drawing on the live
// GPS position. Starts the GPS watch if needed, keeps the live marker going,
// and says honestly what is happening (acquiring, accuracy, denied, missing).
function locateMe() {
    if (!navigator.geolocation) {
        cmdPrompt.innerText = 'GPS NOT SUPPORTED ON THIS DEVICE';
        alert('GPS sensor not supported on this device.');
        return;
    }
    if (gpsWatchId === null) toggleOfflineGPS();
    if (gpsWatchId === null) return; // start failed; toggleOfflineGPS already said why
    const btn = document.getElementById('btnLocate');
    if (btn) btn.classList.add('tracking');
    followGps = true; // Maps.me-style follow: keep centering until user pans
    if (liveGpsPos) {
        centerOnGps(true);
    } else {
        locatePending = true;
        cmdPrompt.innerText = 'WAITING FOR GPS FIX... (check Location permission)';
    }
}

// Center the view on the live fix; say honestly when it is far from the drawing
// (usually a wrong active zone) instead of silently jumping.
function centerOnGps(manual) {
    if (!liveGpsPos) return;
    if (!isFinite(liveGpsPos.e) || !isFinite(liveGpsPos.n)) {
        cmdPrompt.innerText = 'GPS CONVERSION FAILED: check the active zone';
        return;
    }
    centerOnPoint(liveGpsPos.e, liveGpsPos.n, 2);
    let far = '';
    if (entities.length > 0) {
        let ce = 0, cn = 0, cnt = 0;
        entities.forEach(ent => {
            if (ent.type === 'point') { ce += ent.e; cn += ent.n; cnt++; }
        });
        if (cnt > 0 && Math.hypot(liveGpsPos.e - ce / cnt, liveGpsPos.n - cn / cnt) > 50000) {
            far = ' - FAR FROM DRAWING, check active zone';
        }
    }
    cmdPrompt.innerText = `CENTERED ON YOU [${activeCoordSys}] ±${liveGpsPos.acc.toFixed(1)}m${far}`;
}

function toggleOfflineGPS() {
    if (gpsWatchId !== null) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
        try { if (window.SC_gpsStopAll) window.SC_gpsStopAll(); } catch (_) { }
        liveGpsPos = null;
        locatePending = false;
        followGps = false;
        const btn = document.getElementById('btnLocate');
        if (btn) btn.classList.remove('tracking');
        cmdPrompt.innerText = 'OFFLINE GPS STOPPED';
        render();
        return;
    }
    if (!navigator.geolocation) {
        alert('GPS sensor not supported on this device.');
        return;
    }
    cmdPrompt.innerText = 'ACQUIRING OFFLINE SATELLITES...';
    let firstFix = true;
    try { window.__scGpsSite = 'b2.toggleOfflineGPS'; } catch (_) { }
    try { if (window.SC_gpsStopAll) window.SC_gpsStopAll(); } catch (_) { }
    gpsWatchId = navigator.geolocation.watchPosition(pos => {
        const g = latLonToGrid(pos.coords.latitude, pos.coords.longitude, activeCoordSys);
        if (!isFinite(g.e) || !isFinite(g.n)) {
            cmdPrompt.innerText = 'GPS CONVERSION FAILED: check the active zone';
            return;
        }
        liveGpsPos = { e: g.e, n: g.n, z: pos.coords.altitude || 0, acc: pos.coords.accuracy };
        updateLiveCoords(liveGpsPos.e, liveGpsPos.n, liveGpsPos.z);
        cmdPrompt.innerText = `GPS [${activeCoordSys}] ±${liveGpsPos.acc.toFixed(1)}m`;
        if (firstFix) {
            // first fix ever: bring the view to the user so the marker is never off-screen
            firstFix = false;
            centerOnGps(false);
        } else if (locatePending) {
            locatePending = false;
            centerOnGps(true);
        } else if (followGps) {
            centerOnPoint(liveGpsPos.e, liveGpsPos.n, 0);
        }
        render();
    }, err => {
        // honest, specific, and the watch stays alive (timeout recovers on its own)
        if (err && err.code === 1) cmdPrompt.innerText = 'GPS PERMISSION DENIED: allow Location for this app in phone settings';
        else if (err && err.code === 2) cmdPrompt.innerText = 'GPS UNAVAILABLE: turn on Location on the phone';
        else cmdPrompt.innerText = 'GPS: still trying... go to open sky';
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}

function recordGpsPoint() {
    if (!liveGpsPos) { alert('Enable Offline GPS first.'); return; }
    saveHistory();
    const id = 'GPS' + (entities.filter(x => x.type === 'point').length + 1);
    entities.push({ type: 'point', id: id, e: liveGpsPos.e, n: liveGpsPos.n, z: liveGpsPos.z, gpsAcc: liveGpsPos.acc, gpsSys: activeCoordSys, code: 'GPS', layer: 'POINTS' });
    /* v3192 (Main 14:43): this writer set the English line straight into #scPrompt while the rest of the app went
       through SC_arPrompt, so the same element alternated between English and Arabic for the same event. One path now. */
    { const _m = `RECORDED ${id} (±${liveGpsPos.acc.toFixed(1)}m)`;
      let _ar = false; try { _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar'); } catch (_) { }
      cmdPrompt.innerText = (_ar && window.SC_arPrompt && (window.SC_arPrompt(_m) || '')) ? window.SC_arPrompt(_m) : _m; }
    render();
}
// =========================================================================
// [END IO_DATA PART 1]
// =========================================================================
const _baseRenderBeforeIo = render;
render = function() {
    _baseRenderBeforeIo();

    // Highlight Selected Entities
    selectedIndices.forEach(idx => {
        const ent = entities.at(idx);
        if (!ent || !window.SC_entVisible(ent)) return; // a hidden entity stays invisible, highlight included
        if (window.SC_view && window.SC_bbOf) { const bb = SC_bbOf(ent), V = window.SC_view; if (bb && (bb.x1 < V.x0 || bb.x0 > V.x1 || bb.y1 < V.y0 || bb.y0 > V.y1 || (ent.type !== 'point' && Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * scale < 0.7))) return; }
        ctx.strokeStyle = '#ff7b72';
        ctx.lineWidth = selectedIndices.size > 3000 ? SC_LW(1.2) : SC_LW(3); // huge selections: thin outline, not a flood
        if (ent.type === 'point') {
            const s = worldToScreen(ent.e, ent.n);
            ctx.strokeRect(s.x - 9, s.y - 9, 18, 18);
        } else if (ent.type === 'line') {
            const s1 = worldToScreen(ent.p1.e, ent.p1.n), s2 = worldToScreen(ent.p2.e, ent.p2.n);
            ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.stroke();
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            ctx.beginPath();
            ent.pts.forEach((p, i) => {
                const s = worldToScreen(p.e, p.n);
                if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
            });
            if (ent.closed) ctx.closePath();
            ctx.stroke();
        } else if (ent.type === 'circle' || ent.type === 'arc') {
            const sc = worldToScreen(ent.center.e, ent.center.n);
            ctx.beginPath(); if (!(ent.radius > 0 && isFinite(ent.radius * scale))) { } else if (ent.type === 'arc') ctx.arc(sc.x, sc.y, ent.radius * scale, ent.startAngle, ent.endAngle, ent.ccw); else ctx.arc(sc.x, sc.y, ent.radius * scale, 0, Math.PI * 2); ctx.stroke();
        }
    });

    // Draw Live GPS marker, Maps.me style: accuracy circle + white-ringed blue dot
    if (liveGpsPos) {
        const sg = worldToScreen(liveGpsPos.e, liveGpsPos.n);
        // accuracy circle (real meters -> pixels, clamped to something visible)
        const accPx = Math.max(16, Math.min(2000, (liveGpsPos.acc || 0) * scale));
        ctx.fillStyle = 'rgba(31, 111, 235, 0.12)';
        ctx.strokeStyle = 'rgba(31, 111, 235, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sg.x, sg.y, accPx, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // blue dot with white ring
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(sg.x, sg.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1f6feb';
        ctx.beginPath(); ctx.arc(sg.x, sg.y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 11px Arial';
        { const t = 'YOU ±' + (liveGpsPos.acc || 0).toFixed(0) + 'm', w = ctx.measureText(t).width; ctx.fillStyle = 'rgba(13,17,23,0.85)'; ctx.fillRect(sg.x + 12, sg.y - 22, w + 4, 15); }
        ctx.fillStyle = '#58a6ff';
        ctx.fillText('YOU ±' + (liveGpsPos.acc || 0).toFixed(0) + 'm', sg.x + 14, sg.y - 10);
    }
};

toolHandlers.set('selectObj', pt => {
    const idx = findEntityAt(pt);
    if (idx === -1) { cmdPrompt.innerText = 'SELECT: Tap closer to an item'; return; }
    if (selectedIndices.has(idx)) selectedIndices.delete(idx);
    else selectedIndices.add(idx);
    cmdPrompt.innerText = `SELECTED: ${selectedIndices.size} ${selectedIndices.size === 1 ? "item" : "items"}`;
});

function selectSimilarItems() {
    // AutoCAD SELECTSIMILAR: same object type, same layer, same color (text: same height) as ANY selected object
    if (selectedIndices.size === 0) {
        /* v3260 (بند 281): with nothing selected the command wrote a line to the bar behind the open window, so the
           user saw no reply at all. The line is now in the UI language and it also shows as a toast above the window. */
        const _ar281 = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar');
        const _m281 = _ar281 ? '\u0627\u062e\u062a\u0631 \u0639\u0646\u0635\u0631\u0627 \u0648\u0627\u062d\u062f\u0627 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0623\u0648\u0644\u0627' : 'Select at least one item first';
        try { cmdPrompt.innerText = _m281; } catch (_) { }
        try { if (window.SC_toast) SC_toast(_m281, 4000); } catch (_) { }
        return; }
    const refs = Array.from(selectedIndices).map(i => entities.at(i)).filter(Boolean);
    // v306 (Main 13:04, defect 1): the match was exact-string, so an item that stores its colour and one that takes the
    // layer's colour never matched, and an empty layer never matched the "0" layer. Both now resolve before comparing.
    const key = e => { const L = (layers.get(e.layer) || layers.get(window.SC_layOf(e)) || {}); return [e.type, window.SC_layOf(e), String(e.color || L.color || '').toLowerCase(), e.type === 'text' ? (+e.h || 0).toPrecision(4) : ''].join('|'); };
    const keys = new Set(refs.map(key));
    entities.forEach((ent, i) => { if (keys.has(key(ent)) && !(layers.get(ent.layer) && layers.get(ent.layer).visible === false)) selectedIndices.add(i); });
    try { closeModal(); } catch (_) { }
    render();
    cmdPrompt.innerText = `SELECT SIMILAR: ${selectedIndices.size} ${selectedIndices.size === 1 ? "item" : "items"} selected`;
}

// v306 (Main 13:04, defects 2 and 3): one clear, one select-by-layer, used by the controls that offer them.
window.SC_clearSel = function () {
    try { selectedIndices.clear(); } catch (_) { }
    try { if (window.SC_hideQuickMenu) window.SC_hideQuickMenu(); } catch (_) { }
    try { render(); } catch (_) { }
    try { cmdPrompt.innerText = 'SELECTION CLEARED'; } catch (_) { }
    try { const c = document.getElementById('scSelCountRow'); if (c) c.textContent = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? '\u0627\u0644\u0645\u062d\u062f\u062f: 0' : 'Selected Items: 0'; } catch (_) { }
};
window.SC_pickLayer = function (n) {
    try { selectedIndices.clear(); } catch (_) { }
    try { entities.forEach((e, i) => { if (window.SC_layOf(e) === String(n) && window.SC_entVisible(e)) selectedIndices.add(i); }); } catch (_) { }
    try { render(); } catch (_) { }
    try { window.SC_setCurLayer(n); } catch (_) { }   // sets the current layer and re-opens the window, and writes its own prompt
};
function moveSelectedToLayer() {
    if (selectedIndices.size === 0) { alert('No items selected.'); return; }
    const targetLay = document.getElementById('selTargetLayer').value;
    saveHistory();
    let hid = 0;
    selectedIndices.forEach(idx => {
        const e = entities.at(idx);
        if (!e) return;
        if (!window.SC_entVisible(e)) { hid++; return; } // hidden entities never change layer silently
        e.layer = targetLay;
    });
    selectedIndices.clear();
    closeModal();
    render();
    cmdPrompt.innerText = `MOVED TO LAYER: ${targetLay}` + (hid ? ' (' + hid + ' hidden skipped)' : '');
}

/* v3274 fix (dev 01:11, item 3): hiding or showing a layer changed the Map only, so a reload brought every layer back
   (the tester measured the layer visible again and visible:true in the stored record). The board record carries
   `layers: Array.from(layers)` when it is written by snapshot(); this writes that one field into the record of the
   board that is open now, through the same store the save path uses, and leaves entities untouched. */
function persistLayerState() {
    try {
        const D = window.SC_dwg;
        if (!D || !D.store || !D.saveStore) return;
        const s = D.store();
        if (!s || !s.current || !s.list || !s.list[s.current]) return;
        s.list[s.current].layers = Array.from(layers);
        D.saveStore(s);
        /* the restore paths also read the crash-recovery slot, which carries its own copy of the layers - without this
           the board record said visible:false and the slot brought the layer back visible after a reload. */
        try {
            if (typeof window.SC_slotWrite === 'function') window.SC_slotWrite({ entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {} });
        } catch (_) { }
        try { const m = D.bigStore && D.bigStore.mem; if (m && m[s.current]) { m[s.current].layers = Array.from(layers); D.bigStore.flush(); } } catch (_) { }
    } catch (_) { }
}

function createNewLayer() {
    const name = document.getElementById('newLayName').value.trim().toUpperCase();
    const color = document.getElementById('newLayColor').value;
    if (!name) return;
    layers.set(name, { color: color, visible: true, locked: false });
    persistLayerState();
    openLayersModal();
}

function toggleLayerVis(name) {
    const l = layers.get(name);
    if (l) { l.visible = !l.visible; if (!l.visible) { Array.from(selectedIndices).forEach(i => { if (entities[i] && entities[i].layer === name) selectedIndices.delete(i); }); } persistLayerState(); render(); openLayersModal(); }
}

// v286 (Mando 01:53, Main 03:45): the default current layer is "0" - the panel must show the layer items really go on.
// "Auto" stays available from the Layers window (SC_setCurLayer('')).
window.SC_curLayer = (window.SC_curLayer === '' || window.SC_curLayer === undefined) ? '0' : window.SC_curLayer;
window.SC_setCurLayer = function (n) { window.SC_curLayer = (n && layers.has(n)) ? n : ''; try { cmdPrompt.innerText = window.SC_curLayer ? ('CURRENT LAYER: ' + window.SC_curLayer + '. New items go on it.') : 'CURRENT LAYER: Auto (each command uses its own layer)'; } catch (_) { } openLayersModal(); };
window.SC_setLayerColor = function (n, c) { const l = layers.get(n); if (l && /^#[0-9a-fA-F]{6}$/.test(c)) { l.color = c; try { render(); } catch (_) { } } };
function openLayersModal() {
    /* v3264 (Main 17:46 item j): the English labels of this window in an Arabic UI. Text only - no button is added,
       removed or moved, and the stored layer keys are untouched: the Arabic name is a display name. */
    const _arL = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
    const L = (en, ar) => (_arL ? ar : en);
    const _layName = k => (_arL && ({ POINTS: 'نقاط', LINES: 'خطوط', DESIGN: 'تصميم' })[k]) || SC_layName(k);
    closeDropdowns();
    let layRows = '';
    let optHtml = '';
    if (window.SC_curLayer && !layers.has(window.SC_curLayer)) window.SC_curLayer = '';
    const cur = window.SC_curLayer;
    const keys = Array.from(layers.keys());
    if (cur) { keys.splice(keys.indexOf(cur), 1); keys.unshift(cur); }
    layRows += `<div class="sc-cur-row" style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:4px 5px;font-size:11px;color:#ffd54f;border-bottom:1px solid #30363d;">${L('CURRENT LAYER / \u0627\u0644\u0637\u0628\u0642\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629', '\u0627\u0644\u0637\u0628\u0642\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629')}: <b style="margin:0;white-space:normal;overflow-wrap:anywhere;">${cur ? scEsc(SC_layName(cur)) : 'Auto (each command uses its own layer)'}</b>` + (cur ? `<button class="m-btn" style="padding:2px 8px;flex:none;" onclick="SC_setCurLayer('')">Auto</button>` : '') + `</div>`;
    keys.forEach(key => {
        const val = layers.get(key);
        const cnt = entities.filter(x => x.layer === key).length;
        const isCur = key === cur;
        optHtml += `<option value="${scEsc(key)}"${isCur ? ' selected' : ''}>${scEsc(_layName(key))}</option>`;
        layRows += `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:5px;border-bottom:1px solid #30363d;${isCur ? 'background:#1f2a37;' : ''}">` +
            `<input type="color" value="${scEsc(/^#[0-9a-fA-F]{6}$/.test(val.color) ? val.color : '#ffffff')}" data-n="${scEsc(key)}" aria-label="${L('Layer colour','\u0644\u0648\u0646 \u0627\u0644\u0637\u0628\u0642\u0629')}" onchange="SC_setLayerColor(this.dataset.n,this.value)" style="width:44px;height:44px;padding:0;border:2px solid #fff;border-radius:6px;flex:none;background:none;">` +
            `<span data-n="${scEsc(key)}" onclick="window.SC_pickLayer(this.dataset.n)" style="flex:1 1 96px;min-width:96px;color:${scEsc(val.color)};font-weight:bold;white-space:normal;overflow-wrap:anywhere;">${isCur ? '&#9733; ' : ''}${scEsc(_layName(key))}${_arL ? '' : ({POINTS:' / \u0646\u0642\u0627\u0637',LINES:' / \u062E\u0637\u0648\u0637',DESIGN:' / \u062A\u0635\u0645\u064A\u0645'})[key] || ''} <span style="color:#8b949e;font-weight:normal;font-size:10px;">(${_arL ? (cnt + ' \u0639\u0646\u0635\u0631') : (cnt + ' item' + (cnt === 1 ? '' : 's'))})</span></span>` +
            `<button class="sys-btn sc-vis" data-n="${scEsc(key)}" aria-label="${val.visible ? 'Visible / ظاهر' : 'Hidden / مخفي'}" aria-pressed="${val.visible ? 'true' : 'false'}" onclick="toggleLayerVis(this.dataset.n)" style="width:44px;min-width:44px;height:44px;padding:0;font-size:24px;line-height:1;font-weight:bold;color:${val.visible ? '#3fb950' : '#f85149'}">${val.visible ? '\u2713' : '\u2715'}</button>` +
            `</div>`;

    });

    const html =
        `<div class="sc-layer-rows" style="margin:0 0 8px;width:100%;">${layRows}</div>` +
        `<div class="m-row">` +
        `<input type="text" id="newLayName" placeholder="${L('New Layer Name','\u0627\u0633\u0645 \u0627\u0644\u0637\u0628\u0642\u0629 \u0627\u0644\u062c\u062f\u064a\u062f\u0629')}" style="margin:0;">` +
        `<input type="color" id="newLayColor" value="#ff7b72" style="width:50px;height:36px;padding:2px;margin:0;">` +
        `<button class="m-btn ok" style="flex:0.6;" onclick="createNewLayer()">${L('+ Add','+ \u0625\u0636\u0627\u0641\u0629')}</button>` +
        `</div>` +
        `<hr style="border-color:#30363d;">` +
        `<div style="font-size:11px;color:#ffd54f;margin-bottom:6px;" id="scSelCountRow">${(document.documentElement.getAttribute('data-sc-lang') === 'ar') ? ('\u0627\u0644\u0645\u062d\u062f\u062f: ' + selectedIndices.size) : ('Selected Items: ' + selectedIndices.size)}</div>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="closeModal(); activateTool('selectObj', 'SELECT: Tap items on screen');">${L('Select on Screen','\u062a\u062d\u062f\u064a\u062f \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629')}</button>` +
        `<button class="m-btn blue" onclick="selectSimilarItems()">${L('Select Similar','\u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0645\u0627\u062b\u0644')}</button>` +
        `</div>` +
        `<div class="m-row">` +
        `<select id="selTargetLayer" style="margin:0;">${optHtml}</select>` +
        `<button class="m-btn ok" onclick="moveSelectedToLayer()">${L('Assign Layer','\u062a\u0639\u064a\u064a\u0646 \u0627\u0644\u0637\u0628\u0642\u0629')}</button>` +
        `</div>` +
        `<div class="m-row">` +
        `<button class="m-btn" style="background:#30363d;" onclick="window.SC_clearSel(); closeModal();">${L('Clear Sel','\u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062a\u062d\u062f\u064a\u062f')}</button>` +
        `<button class="m-btn red" onclick="closeModal()">${L('Close','\u0625\u063a\u0644\u0627\u0642')}</button>` +
        `</div>`;
    showModal((document.documentElement.getAttribute('data-sc-lang') === 'ar') ? 'الطبقات والتحديد' : 'Layers & Selection Manager', html); /* v3173 */
}
modalHandlers.set('layers', openLayersModal);
// =========================================================================
// [END IO_DATA PART 2]
// =========================================================================
function openDataModal() {
    closeDropdowns();
    const pts = entities.filter(x => x.type === 'point');
    let rows = '';
    pts.forEach(p => {
        rows += `<tr><td>${scEsc(p.id)}</td><td>${p.e.toFixed(PRECISION)}</td><td>${p.n.toFixed(PRECISION)}</td><td>${(p.z || 0).toFixed(3)}</td><td>${scEsc(p.code || '')}</td></tr>`;
    });

    let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);

    const html =
        `<label style="font-size:11px;color:#8b949e;">Coordinate System / Zone:</label>` +
        `<select id="sysSelect" onchange="activeCoordSys=this.value; cmdPrompt.innerText='ZONE: '+this.value;">${sysOpts}</select>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="saveProjectLocal()">Save</button>` +
        `<button class="m-btn blue" onclick="saveProjectAsFile()">Save As (.scad)</button>` +
        `<button class="m-btn red" onclick="newProject()">New</button>` +
        `<button class="m-btn" style="background:#30363d;" onclick="checkDuplicates()">Check Dup</button>` +
        `</div>` +
        `<div style="max-height:210px;overflow-y:auto;margin-top:8px;">` +
        `<table class="data-tbl"><thead><tr><th>ID</th><th>Easting</th><th>Northing</th><th>Z</th><th>Code</th></tr></thead><tbody>${rows}</tbody></table>` +
        `</div>` +
        `<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>`;
    showModal(`Project Data (${pts.length} Points)`, html);
}
modalHandlers.set('data', openDataModal);

/* v3134 (Main 09:27): the recovery slot is the only copy of a drawing whose drawings-list write failed. Two rules, so it can
   never be lost: a writer may not shrink it, and the restore must prefer it when it is ahead of the list copy. */
window.SC_slotCount = function () { try { const r = localStorage.getItem('SurveyCAD_Backup'); if (!r) return null; const o = JSON.parse(r); return Array.isArray(o.entities) ? o.entities.length : null; } catch (_) { return null; } };
window.SC_slotWrite = function (payload, force) {
    try {
        /* v3332 (Main 02:46): the slot records whether it was written by a real edit after the last save. Only such a slot
           may win the restore with FEWER items than the list copy; a boot write or an autosave of an unedited board may not. */
        try { if (payload && typeof payload === 'object' && payload.edit === undefined) payload.edit = (window.SC_dirty === true); } catch (_) { }
        if (!force) { const cur = window.SC_slotCount(); if (cur != null && payload && Array.isArray(payload.entities) && payload.entities.length < cur) return false; }
        /* v3154 (Main 11:18): the slot carries the time it was written, so the restore can tell a slot that is AHEAD
           from a slot that is merely STALE. Without a time the restore used the entity count, and a delete could never
           win: the slot kept the old count, so every reload put the deleted item back. */
        try { if (payload && typeof payload === 'object') payload.at = Date.now(); } catch (_) { }
        /* v3183 (Main 13:44): the slot wins the restore when it is newer than the list copy, so it must carry the
           layer-name case map too - a slot without it restored the board and then re-saved the record with an empty map. */
        try { if (payload && typeof payload === 'object' && !payload.layCase) payload.layCase = window.SC_layerCase || {}; } catch (_) { }
        localStorage.setItem('SurveyCAD_Backup', JSON.stringify(payload));
        return true;
    } catch (_) { return false; }
};
/* v3136 (Main 09:27): the strip marker for a drawing that is on the device only. One flag drives it, a confirmed list write
   clears it, and it sits after the tabs so it never reflows a tab or moves a button. */
window.SC_paintNotInList = function () {
    try {
        const strip = document.getElementById('scDwgTabs'); if (!strip) return;
        const old = document.getElementById('scNotInList'); if (old) old.remove();
        if (!window.SC_notInList) return;
        // v3199 (Main 15:08): this badge read the <html> attribute only, and that attribute is not set in every entry path,
        // so the Arabic UI showed the English badge. The language is now taken from the attribute or from SC_lang().
        const ar = document.documentElement.getAttribute('data-sc-lang') === 'ar' || !!(window.SC_lang && SC_lang() === 'ar');
        const b = document.createElement('span');
        b.id = 'scNotInList';
        b.textContent = '\u26a0 ' + (ar ? '\u063a\u064a\u0631 \u0645\u062d\u0641\u0648\u0638 \u0641\u064a \u0627\u0644\u0642\u0627\u0626\u0645\u0629' : 'NOT IN THE LIST');
        b.title = ar ? '\u062d\u064f\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u0641\u0642\u0637\u060c \u0648\u0644\u0645 \u064a\u064f\u062d\u0641\u0638 \u0641\u064a \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a' : 'Saved on the device only, not in the drawings list';
        b.style.cssText = 'flex:0 0 auto;font:700 9px system-ui,sans-serif;color:#f85149;background:#2d1114;border:1px solid #f85149;border-radius:6px;padding:1px 5px;margin:0 2px;white-space:nowrap;direction:' + (ar ? 'rtl' : 'ltr');
        strip.appendChild(b);
    } catch (_) { }
};
function saveProjectLocal() {
    if (window.SC_importBusy) { window.SC_importBusySay(); return; }
    if (window.SC_isBig && SC_isBig()) { const _arS = document.documentElement.getAttribute('data-sc-lang') === 'ar'; cmdPrompt.innerText = (_arS ? '\u062c\u0627\u0631\u064a \u0627\u0644\u062d\u0641\u0638 (' : 'SAVING... (') + entities.length + (_arS ? (entities.length === 1 ? ' \u0639\u0646\u0635\u0631' : ' \u0639\u0646\u0627\u0635\u0631') : (entities.length === 1 ? ' item' : ' items')) + (_arS ? ') - \u064a\u062a\u0623\u0643\u062f \u0628\u0631\u0633\u0627\u0644\u0629 SAVED' : ') - confirmed by the SAVED message'); closeModal(); return; }
    window.SC_slotWrite({ entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers) });
    /* v3304 (Main 21:16): this is the line that promises a copy on the device. It used to be written at once, while the
       record only sat in localStorage, which a hard kill lost (measured: lost at 1 s and 3 s, kept at 6 s). The same
       record is committed to IndexedDB and the line is written only when that transaction is complete. */
    const _say = () => { cmdPrompt.innerText = 'PROJECT SAVED TO DEVICE'; closeModal(); };
    try {
        if (window.SC_durable && window.SC_durable.commit) { window.SC_durable.commit((window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || 'My Survey').then(_say, _say); }
        else { _say(); }
    } catch (_) { _say(); }
}

async function saveProjectAsFile() {
    if (window.SC_importBusy) { window.SC_importBusySay(); return; }
    const name = await SC_ask('Enter Project File Name:', 'Site_Survey_01');
    if (!name) return;
    const payload = JSON.stringify({ app: 'SurveyCAD Pro', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: entities, idTags: idTags }, null, entities.length > 3000 ? 0 : 2);
    if (typeof window.SC_saveFile === 'function') {
        window.SC_saveFile(payload, name.trim() + '.scad', 'application/json');
    } else {
        triggerDownload(payload, name.trim() + '.scad');
    }
    closeModal();
}

function checkDuplicates() {
    // v114: in-app result (native alert() is unreliable in the phone WebView), exact pairs listed, grid hash so big drawings do not freeze.
    const TOL = 0.005, cell = new Map(), pairs = [];
    entities.forEach((x, idx) => {
        if (x.type !== 'point') return;
        const cx = Math.floor(x.e / TOL), cy = Math.floor(x.n / TOL);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
            const l = cell.get((cx + a) + ',' + (cy + b));
            if (l) for (const k of l) { const y = entities[k]; if (Math.hypot(x.e - y.e, x.n - y.n) < TOL) pairs.push([k, idx]); }
        }
        const key = cx + ',' + cy; if (!cell.has(key)) cell.set(key, []); cell.get(key).push(idx);
    });
    // v274 (Main 16:38): a duplicate ID is a duplicate too, even when the two points are far apart (P2 at 110,200 and P2 at
    // 130,220). It was invisible here: the message said 0 found while the board held two points with one ID.
    const _idN = new Map();
    entities.forEach(x => { if (!x || x.type !== 'point') return; const s = String(x.id == null ? '' : x.id).trim(); if (s) _idN.set(s, (_idN.get(s) || 0) + 1); });
    const _idDup = [..._idN.entries()].filter(q => q[1] > 1);
    const esc = scEsc;
    // v262 (Main 17:56): with nothing found the title says so plainly, not "Duplicate Points Found: 0".
    let html = pairs.length ? '<div class="sc-note"><b>Duplicate Points Found (&lt; 5 mm): ' + pairs.length + '</b></div>' : '<div class="sc-note"><b>No duplicates found</b></div>';
    if (_idDup.length) html += '<div class="sc-note"><b>Duplicate IDs: ' + _idDup.length + '</b> (' + _idDup.slice(0, 8).map(q => esc(q[0]) + ' ×' + q[1]).join(', ') + (_idDup.length > 8 ? ' ...' : '') + ')</div>';
    if (pairs.length) {
        html += '<div style="max-height:40vh;overflow:auto;font-size:12px;border:1px solid #30363d;border-radius:8px;padding:6px">' +
            pairs.slice(0, 60).map(p => { const a = entities[p[0]], b = entities[p[1]]; return esc(a.id) + ' = ' + esc(b.id) + '<br><span style="color:#8b949e">E ' + a.e.toFixed(3) + '  N ' + a.n.toFixed(3) + '</span>'; }).join('<hr style="border:0;border-top:1px solid #21262d;margin:4px 0">') +
            (pairs.length > 60 ? '<div>... and ' + (pairs.length - 60) + ' more</div>' : '') + '</div>' +
            '<div class="m-row"><button class="m-btn ok" id="scDupSel">Select the duplicates</button><button class="m-btn" onclick="closeModal()">Close</button></div>';
    } else { html += '<div class="m-row"><button class="m-btn" onclick="closeModal()">Close</button></div>'; }
    showModal((document.documentElement.getAttribute('data-sc-lang') === 'ar') ? 'فحص النقاط المكررة' : 'Check Duplicates', html); /* v3173 */
    const sb = document.getElementById('scDupSel');
    if (sb) sb.onclick = () => { try { selectedIndices.clear(); pairs.forEach(p => selectedIndices.add(p[1])); closeModal(); cmdPrompt.innerText = 'SELECTED ' + new Set(pairs.map(p => p[1])).size + ' DUPLICATE POINT(S)'; if (typeof draw === 'function') draw(); } catch (e) {} };
    cmdPrompt.innerText = 'CHECK DUPLICATES: ' + pairs.length + ' found' + (_idDup.length ? ' | DUPLICATE IDS: ' + _idDup.length + ' (' + _idDup.slice(0, 4).map(q => q[0] + ' x' + q[1]).join(', ') + (_idDup.length > 4 ? ' ...' : '') + ')' : '');
}

function triggerDownload(textData, filename) {
    const blob = new Blob([textData], { type: /\.kml$/i.test(filename) ? 'application/vnd.google-earth.kml+xml' : 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    /* v3080 (Main 05:42): the export line carries the changed-code count, so it is not lost when the toast is missed. */
    try { const _arE = document.documentElement.getAttribute('data-sc-lang') === 'ar'; const _n2 = window.SC_asciiNote; window.SC_asciiNote = null;
        cmdPrompt.innerText = (_arE ? '\u062a\u0645 \u0627\u0644\u062a\u0635\u062f\u064a\u0631: ' + filename : 'EXPORTED: ' + filename) + (_n2 ? ' | ' + (_arE ? _n2.ar : _n2.en) : '');
    } catch (_) { cmdPrompt.innerText = 'EXPORTED: ' + filename; }
}
// =========================================================================
// [END IO_DATA PART 3]
// =========================================================================
function openImportModal() {
    closeDropdowns();
    const html =
        `<div class="sc-set-section"><div class="sc-set-title">DATA</div>` +
        `<textarea id="impPasteBox" rows="4" placeholder="Paste points: ID, E, N, Z, Code"></textarea>` +
        `<label style="font-size:11px;color:#8b949e;">أو اختر ملفا (CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, XML, ZIP, SCAD):</label>` +
        `<input type="file" id="impFileInput" accept=".csv,.txt,.xyz,.pts,.sdr,.gsi,.dxf,.dwg,.kml,.kmz,.geojson,.json,.gpx,.zip,.scad,.xml" onchange="handleFileImport(this)"></div>` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="parseImportedText(document.getElementById('impPasteBox').value)">Import Text</button>` +
        `<button class="m-btn" onclick="SC_openTxtImportOpts(document.getElementById('impPasteBox').value)">Text Options...</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('استيراد / Import', html);
}
modalHandlers.set('import', openImportModal);

/* v3062 (Main 04:20): the import is synchronous, so the browser cannot paint a message written right before it starts.
   The message is written, the page gets one frame (requestAnimationFrame + setTimeout 0), and only then the parse runs.
   While SC_importBusy is true the export, save and command dialogs refuse with one short line, so nobody exports or draws
   on a half-imported drawing. No size, place or colour is touched: the message uses the existing command line. */
window.SC_importBusy = false;
window.SC_importBusySay = function () {
    const m = '\u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f \u0645\u0627 \u0632\u0627\u0644 \u062c\u0627\u0631\u064a\u0627 \u2014 \u0627\u0633\u062a\u0646\u0649 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 / Import still running - wait for the result';
    try { if (typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 4000); } catch (_) { }
};
/* v3066 (deploy 04:41): ONE completion lock for every import path. The lock is a counter, it is started by the entry
   point that actually reads the file, and it is released only by that entry point's own promise/return - never by a
   stability guess and never by a timeout. Wrapped here, from outside: SC_routeFile (DWG and Open File), SC_openFileObj
   (the file picker funnel: DXF, CSV, SDR, GSI, KML, project), SC_importShapefileZip (ZIP/KMZ, async), and
   handleFileImport's own reader (DXF, SCAD, GeoJSON, GPX, JSON, XYZ, PTS, text). js/dwg.js is untouched. */
(function () {
    let armed = false, tries = 0, depth = 0, t0 = 0, lastReal = '', iv = null;
    const IMP = 'IMPORTING... / \u062c\u0627\u0631\u064a \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f';
    const SLOW = 'IMPORTING... / \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f \u0645\u0627 \u0632\u0627\u0644 \u062c\u0627\u0631\u064a\u0627';
    function cpEl() { try { return (typeof cmdPrompt !== 'undefined') ? cmdPrompt : null; } catch (_) { return null; } }
    function nOf() { try { return (typeof entities !== 'undefined' && entities) ? entities.length : -1; } catch (_) { return -1; } }
    window.SC_importLockStats = { starts: 0, ends: 0 };
    function start() {
        window.SC_importLockStats.starts++;
        const c = cpEl();
        if (depth === 0) { lastReal = ''; t0 = Date.now(); try { if (c) c.innerText = IMP; } catch (_) { } }
        depth++; window.SC_importBusy = true;
        if (!iv) iv = setInterval(() => {
            const d = cpEl(); if (!d) return;
            const t = String(d.innerText || '');
            if (t && t.indexOf('IMPORTING...') < 0) lastReal = t;
            if (window.SC_importBusy && !window.SC_impWaitDlg) d.innerText = (Date.now() - t0 > 90000) ? SLOW : IMP; // v3263: keep the waiting-for-dialog line
        }, 200);
    }
    function end() {
        window.SC_importLockStats.ends++;
        if (depth > 0) depth--;
        if (depth) return;
        if (iv) { clearInterval(iv); iv = null; }
        window.SC_importBusy = false;
        if (window.SC_renderPending) { window.SC_renderPending = 0; try { render(); } catch (_) {} }
        /* v3069b: never overwrite the import's own report or a warning. The count line is written only when the line is
           still showing the progress text (or is empty), so a real message that arrived during the import is kept. */
        const c = cpEl();
        /* v3069b: the count is appended after a short beat, so the import's own last line lands first. It never replaces
           that line or a warning, and it is skipped when the line already carries the count. */
        try { if (c) {
            setTimeout(function () { try { const c2 = cpEl(); if (!c2) return; const t2 = String(c2.innerText || '');
                /* v3078 (Main 05:34): the count was always Arabic, so an English import line ended with an Arabic tail.
                   The count now speaks the language of the line it is put on - one language per status line. */
                const _cntAr = '\u0639\u062f\u062f \u0627\u0644\u0639\u0646\u0627\u0635\u0631: ' + nOf(), _cntEn = 'Items: ' + nOf();
                /* v3084 (Main 06:10): the counter speaks the UI's language, always. It used to follow the text already on
                   the line, so an English line in an Arabic UI left "Items: 1" under Arabic messages. */
                const _isAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
                const _cnt = _isAr ? _cntAr : _cntEn;   /* v3073: counted when it is written, not when the lock ended - an async import keeps adding items after end() */
                /* v3084 (Main 06:51): a line that already carries the count ("1200 \u0639\u0646\u0635\u0631" / "1200 items") must not get it a second time. */
                if (t2.indexOf('\u0639\u062f\u062f \u0627\u0644\u0639\u0646\u0627\u0635\u0631') >= 0 || /(^|\| )Items: \d+\s*$/.test(t2)
                    || /\d\s*(\u0639\u0646\u0635\u0631|\u0639\u0646\u0635\u0631\u0627\u0646|\u0639\u0646\u0627\u0635\u0631)/.test(t2) || /\d\s*items?\b/i.test(t2) || /\d+\s*entit(?:y|ies)\b/i.test(t2)) return;
                /* v3084 (Main 06:10): in Arabic mode the line the count is put on is made Arabic first (the app's own
                   prompt translator, which never returns a half-translated line), so the bar is not one language with
                   the other's counter on the end. */
                let _line = (t2 === '' || t2.indexOf('IMPORTING...') >= 0) ? String(lastReal || '') : t2;
                if (_isAr && _line && !/[\u0600-\u06FF]/.test(_line) && window.SC_arPrompt) { const _a = window.SC_arPrompt(_line); if (_a) _line = _a; }
                c2.innerText = _line ? (_line + ' | ' + _cnt) : _cnt; } catch (_) { } }, 700);
        } } catch (_) { }
    }
    window.SC_importLockStart = start; window.SC_importLockEnd = end; window.SC_importLockDepth = function () { return depth; };
    function wrapFn(owner, key) {
        const o = owner && owner[key]; if (typeof o !== 'function' || o.__lk) return !!o;
        const w = function () {
            start(); let out;
            try { out = o.apply(this, arguments); } catch (e) { end(); throw e; }
            if (out && typeof out.then === 'function') out.then(end, end); else end();
            return out;
        };
        w.__lk = 1; owner[key] = w; return true;
    }
    function install() {
        /* v3068c: dwg.js is an ES module and assigns window.SC_routeFile late, overwriting an earlier wrapper, so the
           wrappers are re-checked (they are idempotent: __lk stops a second wrap). */
        /* v3068 (deploy 04:43): the lock lives at the lowest funnel that actually adds items, so every button, modal and
           path is covered without wrapping each caller. Any import ends in parseDXF, parseImportedText or
           SC_importEntities; DWG and ZIP own theirs because they are async. */
        wrapFn(window, 'parseDXF');
        wrapFn(window, 'parseImportedText');
        wrapFn(window, 'SC_importEntities');
        wrapFn(window, 'SC_openExternal');
        wrapFn(window, 'openDrawing');
        wrapFn(window, 'SC_routeFile');
        wrapFn(window, 'SC_openFileObj');
        wrapFn(window, 'SC_importShapefileZip');
        if (typeof window.SC_routeFile === 'function' && window.SC_routeFile.__lk && typeof window.SC_importShapefileZip === 'function' && window.SC_importShapefileZip.__lk && typeof window.SC_importEntities === 'function' && window.SC_importEntities.__lk && typeof window.parseDXF === 'function' && window.parseDXF.__lk && typeof window.parseImportedText === 'function' && window.parseImportedText.__lk) armed = true;
        else if (tries++ < 60) setTimeout(install, 250);
    }
    install(); setInterval(install, 1000);
})();

function handleFileImport(input) {
    const file = input.files.item(0);
    if (!file) return;
    if (window.SC_refuseNotText && window.SC_refuseNotText(file)) return; // v3092 (Main 12:26): a PDF never reaches the point reader
    // v274 (Main 17:57): Data > Import takes the same DWG path as File > Open File (SC_routeFile in js/dwg.js). Before, only the Open File handler routed .dwg, so Import hit the 'DWG is a binary format' refusal on a file Open File reads.
    if (/\.dwg$/i.test(file.name) && window.SC_routeFile) { window.SC_routeFile(file, 'import'); return; }
    if (/\.(zip|kmz)$/i.test(file.name)) {
        const zr = new FileReader();
        zr.onload = ev => { SC_importShapefileZip(new Uint8Array(ev.target.result)); };
        zr.readAsArrayBuffer(file);
        return;
    }
    const reader = new FileReader();
    reader.onload = async ev => {
        const content = ev.target.result;
        const fname = file.name.toLowerCase();
        if (/^\s*%PDF-/.test(String(content).slice(0, 8)) && window.SC_refuseNotText) { if (window.SC_refuseNotText({ name: file.name, type: 'application/pdf' })) return; } // v3092: a PDF renamed to .txt is refused too
        await new Promise(r => { try { requestAnimationFrame(() => setTimeout(r, 0)); } catch (_) { setTimeout(r, 0); } });
        try {
        if (fname.endsWith('.dxf')) {
            await parseDXF(content);
        } else if (fname.endsWith('.scad')) {
            let obj = null;
            try { obj = JSON.parse(content); } catch (e) { obj = null; }
            if (!obj || typeof obj !== 'object' || Array.isArray(obj) || (obj.entities !== undefined && !Array.isArray(obj.entities)) || (obj.idTags !== undefined && !Array.isArray(obj.idTags)) || (obj.entities === undefined && obj.idTags === undefined)) {
                /* v3079 (Main 05:40): one language per status line - this message was bilingual on one line. */
                const _arUI = document.documentElement.getAttribute('data-sc-lang') === 'ar';
                const m = _arUI ? '\u0645\u0644\u0641 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D: ' + file.name + ' (\u0644\u0645 \u064A\u062A\u063A\u064A\u0631 \u0634\u064A\u0621)'
                                : 'Invalid file: ' + file.name + ' (not changed)';
                try { cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 6000); else alert(m); } catch (_) { }
                try { closeModal(); } catch (_) { }
                return;
            }
            /* v3078 (Main 05:34): this branch replaced the whole drawing directly, outside every lock - and the FileReader
               path returns before the replace happens, so a wrapper around the opener could not cover it. The lock is taken
               here, at the point that replaces, and released on every exit (success, refusal, exception). */
            window.SC_importLockStart();
            try {
            saveHistory();
            entities = obj.entities || new Array();
            idTags = obj.idTags || new Array(); if (window.SC_restoreLayers) SC_restoreLayers(obj.layers); try { window.SC_layerCase = Object.assign({}, obj.layCase || {}); } catch (_) {} window.SC_ltypes = (obj.ltypes && typeof obj.ltypes === 'object' && !Array.isArray(obj.ltypes)) ? obj.ltypes : {};
            if (obj.sys) activeCoordSys = obj.sys;
            window.SC_dwgUnit = (typeof obj.unit === 'string') ? obj.unit : '';
            closeModal();
            zoomExtents();
            cmdPrompt.innerText = 'PROJECT LOADED';
            if (obj.entities === undefined) { const m = 'PROJECT LOADED WITH 0 ITEMS: this file has no "entities" list (damaged or incomplete file) / \u062A\u0645 \u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u0628\u062F\u0648\u0646 \u0623\u064A \u0639\u0646\u0627\u0635\u0631: \u0627\u0644\u0645\u0644\u0641 \u0628\u0644\u0627 \u0642\u0627\u0626\u0645\u0629 entities'; try { cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 8000); } catch (_) { } }
            } finally { window.SC_importLockEnd(); }
        } else if (fname.endsWith('.geojson')) {
            /* v3198 (Main 15:14, his category 4): a file that is not JSON threw inside parseGeoJSON and the user got no
               message at all - the prompt just went back to neutral. The valid-but-empty path already speaks; this one
               now speaks too, in the same Arabic. */
            try { SC_importEntities(SC_fmt.parseGeoJSON(content), 'GEOJSON'); }
            catch (e) { cmdPrompt.innerText = 'GEOJSON PARSE ERROR: the file is not valid JSON / تعذر قراءة ملف GEOJSON: الملف ليس JSON صالحًا. لم يتغير شيء.'; }
        } else if (fname.endsWith('.gpx')) {
            SC_importEntities(SC_fmt.parseGPX(content), 'GPX');
        } else if (fname.endsWith('.json')) {
            try {
                const obj = JSON.parse(content);
                if (obj && obj.type === 'FeatureCollection') SC_importEntities(SC_fmt.parseGeoJSON(content), 'GEOJSON');
                else if (obj && Array.isArray(obj.entities)) SC_importEntities(obj.entities, 'JSON');
                else cmdPrompt.innerText = 'JSON: NO RECOGNIZED CONTENT';
            } catch (e) { cmdPrompt.innerText = 'JSON PARSE ERROR: the file is not valid JSON / تعذر قراءة ملف JSON: الملف ليس JSON صالحًا. لم يتغير شيء.'; }
        } else if (fname.endsWith('.xyz') || fname.endsWith('.pts')) {
            // v274 (Main 18:19): a space-delimited file may use a decimal comma ("500000,123"); parseDelimited read it as 500000 and lost the fraction without a word.
            // A token that is only digits, one comma and digits becomes a dot decimal. Semicolon/comma-delimited files are not touched.
            const dc = String(content).split(/\r\n|\r|\n/).map(l => (l.indexOf(';') < 0 && /[ \t]/.test(l.trim())) ? l.replace(/(^|[ \t])([+-]?\d+),(\d+)(?=[ \t]|$)/g, '$1$2.$3') : l).join('\n');
            /* v3114 (FAIL 13): a space file with an empty column imported the good rows and lost the rest without a word.
               The rows that did not become points are counted and named on the status line. */
            const _isXyz = fname.endsWith('.xyz');
            const _pl = SC_fmt.parseDelimited(dc, { delim: 'space', order: _isXyz ? 'XYZ' : 'PENZC' });
            const _lines = dc.split(/\r\n|\r|\n/).filter(l => l.trim()).length;
            const _skipped = Math.max(0, _lines - ((_pl && _pl.length) || 0));
            SC_importEntities(_pl, _isXyz ? 'XYZ' : 'PTS');
            if (_skipped > 0) { const _m = ' | SKIPPED ' + _skipped + ' ROW(S): EMPTY OR NON-NUMERIC E/N'; try { cmdPrompt.innerText += _m; if (window.SC_toast) SC_toast(_skipped + (_skipped === 1 ? ' row' : ' rows') + ' skipped: empty or non-numeric E/N', 8000); } catch (_) { } }
        } else {
            window.SC_commentLines = 0; parseImportedText(content);
        }
        } finally { /* v3068: the lock is owned by the funnel that actually adds the items (parseDXF / parseImportedText / SC_importEntities), so nothing is opened twice here */ }
    };
    reader.readAsText(file);
}

function parseImportedText(raw) {
    /* v3068b: the lock is opened here, in the funnel itself, and released on the next task. This function is synchronous,
       so the lock covers exactly its work and cannot leak whatever it returns from. */
    if (window.SC_importLockStart) { window.SC_importLockStart(); setTimeout(function () { if (window.SC_importLockEnd) window.SC_importLockEnd(); }, 0); }
    if (!raw || !raw.trim()) return;
    saveHistory();
    const _e0 = entities.length; // v300: the zone warning looks only at what THIS import added
    let added = 0;
    // v274 (Main 16:38): a pasted row whose ID is already on the board, or already used earlier in the same paste, is REFUSED
    // (same family as the MIRROR refusal) and counted; the message names the ID. Before this, two different points could carry
    // the same ID (P2 110,200 and P2 130,220) with no word to the user.
    const _usedId = new Set();
    entities.forEach(e => { if (e && e.type === 'point' && e.id != null && String(e.id).trim() !== '') _usedId.add(String(e.id).trim()); });
    const _dupIds = new Set(); let _dupRows = 0;
    const _takeId = v => { const s = String(v == null ? '' : v).trim(); if (!s) return true; if (_usedId.has(s)) { _dupIds.add(s); _dupRows++; return false; } _usedId.add(s); return true; };

    let _kmlPt = 0, _kmlLine = 0, _kmlPline = 0, _zoneWarn = '', _llBad = 0, _kmlDrop = 0; /* v3119 (FAIL 10): a Placemark with nothing usable in it was dropped in silence */
    if (raw.includes('<coordinates>')) {
        // v283 (Main 01:42): each <coordinates> block is bound to ITS OWN Placemark. Before, one entry was pushed per
        // block and matched by index only when the two counts happened to agree; a Placemark with no coordinates, or
        // one with two rings, shifted every entry after it (names lost, shapes read as loose points).
        const blocks = [];
        (raw.match(/<Placemark\b[\s\S]*?<\/Placemark>/g) || []).forEach(pm => {
            const nm = /<name>([^<]*)<\/name>/.exec(pm), ds = /<description>([^<]*)<\/description>/.exec(pm);
            const isPt = /<Point>/.test(pm);
            const kind = /<LinearRing>|<Polygon>/.test(pm) ? 'poly' : /<LineString>/.test(pm) ? 'ls' : 'pt';
            const meta = isPt && nm ? { id: nm[1].trim(), code: ds ? ds[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/(^|\s\|\s)E\s*-?[\d.]+\s+N\s*-?[\d.]+(?:\s+Z\s*-?[\d.]+)?(?:\s*\([^)]*\))?\s*$/, '').trim() : '' } : (kind !== 'pt' ? { kind: kind } : null);
            const geoms = pm.match(/<(Point|LineString|LinearRing)\b[\s\S]*?<\/\1>/g) || [];
            /* v3119 (FAIL 10, KML half): a Placemark that carries no geometry, or one whose shape cannot be built, used to
               vanish with no count. It is counted and named on the status line now. */
            if (!geoms.length && !/<coordinates>/.test(pm)) { _kmlDrop++; return; }
            if (geoms.length > 1 && nm) { // v298: Placemark with several geometries (MultiGeometry): each geometry is read as what it is, a second Point gets id NAME_2
                let np = 0;
                geoms.forEach(gm => {
                    const gk = /^<Point/.test(gm) ? 'pt' : /^<LineString/.test(gm) ? 'ls' : 'poly';
                    let gmeta; if (gk === 'pt') { np++; gmeta = Object.assign({}, meta && meta.id !== undefined ? meta : { id: nm[1].trim(), code: '' }); gmeta.id = np > 1 ? nm[1].trim() + '_' + np : nm[1].trim(); } else gmeta = { kind: gk };
                    (gm.match(/<coordinates>[\s\S]*?<\/coordinates>/g) || []).forEach(b => blocks.push({ b: b, meta: gmeta }));
                });
                return;
            }
            (pm.match(/<coordinates>[\s\S]*?<\/coordinates>/g) || []).forEach(b => blocks.push({ b: b, meta: meta }));
        });
        if (!blocks.length) (raw.match(/<coordinates>[\s\S]*?<\/coordinates>/g) || []).forEach(b => blocks.push({ b: b, meta: null }));
        const _ll = [];
        blocks.forEach(blk => {
            const kn = blk.meta;
            const clean = blk.b.replace(/<\/?coordinates>/g, '').trim();
            if (kn && kn.kind) { // v152: LineString / Polygon come back as a line / polyline, not as loose points
                const ps = []; clean.split(/\s+/).forEach(tuple => { const q = tuple.split(','); const lon = parseFloat(q[0]), lat = parseFloat(q[1]); if (q.length >= 2 && !isNaN(lat) && !isNaN(lon) && (Math.abs(lat) > 90 || Math.abs(lon) > 180)) { _llBad++; return; } if (q.length >= 2 && !isNaN(lat) && !isNaN(lon)) { _ll.push([lat, lon]); const g = latLonToGrid(lat, lon, activeCoordSys); ps.push({ e: g.e, n: g.n, z: parseFloat(q[2]) || 0 }); } });
                if (kn.kind === 'poly' && ps.length > 2 && SC_tol.below(Math.abs(ps[0].e - ps[ps.length - 1].e), SC_tol.M.VERTEX) && SC_tol.below(Math.abs(ps[0].n - ps[ps.length - 1].n), SC_tol.M.VERTEX)) ps.pop();
                if (ps.length === 2 && kn.kind === 'ls') { entities.push({ type: 'line', p1: ps[0], p2: ps[1], layer: 'LINES' }); added++; _kmlLine++; }
                else if (ps.length >= 2) { entities.push({ type: 'pline', pts: ps, closed: kn.kind === 'poly', layer: 'LINES' }); added++; _kmlPline++; }
                else _kmlDrop++;
                return;
            }
            const _a0 = added;
            clean.split(/\s+/).forEach(tuple => {
                const parts = tuple.split(',');
                if (parts.length >= 2) {
                    const lon = parseFloat(parts.at(0)), lat = parseFloat(parts.at(1)), z = parseFloat(parts.at(2)) || 0;
                    if (!isNaN(lat) && !isNaN(lon) && (Math.abs(lat) > 90 || Math.abs(lon) > 180)) { _llBad++; return; }
                    if (!isNaN(lat) && !isNaN(lon)) {
                        _ll.push([lat, lon]);
                        const g = latLonToGrid(lat, lon, activeCoordSys);
                        added++; _kmlPt++;
                        entities.push({ type: 'point', id: (kn && kn.id) ? kn.id : '', fromFile: !(kn && kn.id), e: g.e, n: g.n, z: z, code: (kn && kn.id) ? (kn.code || '') : '', layer: 'POINTS' });
                    }
                }
            });
            if (added === _a0) _kmlDrop++;
        });
        // v283 (Main 01:42): a file drawn in another UTM zone is converted into the drawing zone, and the message says so
        try {
            if (_ll.length) {
                const sys = COORD_SYSTEMS.get(activeCoordSys) || COORD_SYSTEMS.get('UTM36N');
                const zA = Math.round((sys.lon0 + 183) / 6), hA = sys.lat0 >= 0 ? 'N' : 'S';
                let sLat = 0, sLon = 0; _ll.forEach(q => { sLat += q[0]; sLon += q[1]; });
                const cLat = sLat / _ll.length, cLon = sLon / _ll.length;
                const zs = new Set(); _ll.forEach(q => { zs.add((Math.floor(((((q[1] + 180) % 360) + 360) % 360) / 6) + 1) + (q[0] >= 0 ? 'N' : 'S')); });
                const zl = [...zs].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
                if (!(zl.length === 1 && zl[0] === zA + hA)) _zoneWarn = 'WARNING: file is geographic (lat/lon degrees, positions fall in UTM ' + zl.join('/') + ') - projected into the drawing zone UTM ' + zA + hA; // v299: KML holds lon/lat degrees, never UTM; the zones listed are where its points lie
            }
        } catch (_) {}
    } else {
        raw.split(/\r\n|\r|\n/).forEach(line => {
            const l = line.trim();
            if (!l) return;
            if (l.startsWith('11') && l.includes('81..') && l.includes('82..')) {
                const idMatch = l.match(/11\d{4}\+([^\s]+)/);
                const eMatch = l.match(/81\.\.\d+\+([+-]?\d+)/);
                const nMatch = l.match(/82\.\.\d+\+([+-]?\d+)/);
                const zMatch = l.match(/83\.\.\d+\+([+-]?\d+)/);
                if (eMatch && nMatch) {
                    const id = idMatch ? idMatch.at(1).replace(/^0+/, '') || '' : '';
                    const e = parseFloat(eMatch.at(1)) / 1000;
                    const n = parseFloat(nMatch.at(1)) / 1000;
                    const z = zMatch ? parseFloat(zMatch.at(1)) / 1000 : 0;
                    entities.push({ type: 'point', id: id, fromFile: !id, e: e, n: n, z: z, code: '', layer: 'POINTS' });
                    added++;
                }
            } else if (l.startsWith('08KI') || l.startsWith('02TP')) {
                const id = l.substring(4, 20).trim();
                const n = parseFloat(l.substring(20, 36).trim());
                const e = parseFloat(l.substring(36, 52).trim());
                const z = parseFloat(l.substring(52, 68).trim()) || 0;
                const code = l.substring(68).trim();
                if (!isNaN(e) && !isNaN(n)) {
                    entities.push({ type: 'point', id: id || '', fromFile: !id && !code, e: e, n: n, z: z, code: code, layer: 'POINTS' });
                    added++;
                }
            } else {
                const cols = l.split(/[,;\t\s]+/).filter(Boolean);
                if (cols.length >= 3) {
                    const e = parseFloat(cols.at(1)), n = parseFloat(cols.at(2)), z = parseFloat(cols.at(3)) || 0;
                    if (!isNaN(e) && !isNaN(n) && _takeId(cols.at(0))) {
                        entities.push({ type: 'point', id: cols.at(0), e: e, n: n, z: z, code: cols.at(4) || '', layer: 'POINTS' });
                        added++;
                    }
                }
            }
        });
    }

    closeModal();
    if (added > 0) zoomExtents();
    const _kmlParts = [];
    if (_kmlPt) _kmlParts.push(_kmlPt + (_kmlPt === 1 ? ' POINT' : ' POINTS'));
    if (_kmlLine) _kmlParts.push(_kmlLine + (_kmlLine === 1 ? ' LINE' : ' LINES'));
    if (_kmlPline) _kmlParts.push(_kmlPline + (_kmlPline === 1 ? ' POLYLINE' : ' POLYLINES'));
    // v291 (Main 05:30): "IMPORTED 0 POINTS" said nothing about WHY - a file with an unsupported separator (|) or
    // columns nobody could read looked like a successful import of nothing. Zero points now names the reason and the
    // number of data lines it looked at, and the same words go to the toast so they are visible on a phone.
    if (!_kmlParts.length && added === 0) {
        const _lines = String(raw).split(/\r?\n/).filter(l => l.trim()).length;
        // v292 (Main 05:47): English mode stays English (no Arabic letters); Arabic mode adds the Arabic line, like the Open File path
        let _ar2 = false; try { _ar2 = (window.SC_lang ? SC_lang() : document.documentElement.getAttribute('data-sc-lang')) === 'ar'; } catch (_) { }
        let _why;
        if (/\|/.test(raw)) _why = 'the separator "|" is not supported - use comma, semicolon, tab or space' + (_ar2 ? ' / الفاصل "|" غير مدعوم - استخدم فاصلة أو فاصلة منقوطة أو تاب أو مسافة' : '');
        else if (/\t/.test(raw)) _why = 'the columns are not understood with a tab separator - each line needs two numbers (E, N)' + (_ar2 ? ' / الأعمدة غير مفهومة بفاصل التاب - كل سطر يحتاج رقمين (E, N)' : '');
        else if (_llBad) _why = _llBad + ' coordinate(s) out of range (longitude must be -180..180, latitude -90..90)' + (_ar2 ? ' / ' + _llBad + ' إحداثي خارج المدى (خط الطول -180..180 وخط العرض -90..90)' : '');
        else _why = 'the columns are not understood - each line needs two numbers (E, N) in a known order' + (_ar2 ? ' / الأعمدة غير مفهومة - كل سطر يحتاج رقمين (E, N) بترتيب معروف' : '');
        // v293 (Main 05:56): the "(3 line(s) read)" tail was English in the Arabic UI - it follows the same language rule now
        const _m = 'IMPORTED 0 POINTS - nothing imported: ' + _why + (_ar2 ? ' (' + _lines + ' سطر مقروء)' : ' (' + _lines + ' line(s) read)');
        cmdPrompt.innerText = _m;
        // no toast here: on the Data > Import path the refusal dialog already carries the same reason, and a second
        // box on top of it covered the dialog's own button. The prompt line is the one place that is always visible.
        return;
    }
    // v300: a KML/GeoJSON carries lat/lon and is CONVERTED into the drawing zone, so its eastings are meant to be
    // there - the projected-zone warning would be false on it (Cairo in zone 35 legitimately lands at E 903,000).
    const _zwOut = raw.includes('<coordinates>') ? '' : scZoneOutWarn(entities.slice(_e0), entities.slice(0, _e0));
    cmdPrompt.innerText = (_kmlParts.length ? 'IMPORTED ' + _kmlParts.join(' + ') : `IMPORTED ${added} POINTS`) + (_llBad ? ' | SKIPPED ' + _llBad + ' coordinate(s) out of range (lon -180..180, lat -90..90)' : '') + (_kmlDrop ? ' | NOT IMPORTED: ' + _kmlDrop + ' Placemark(s) with no usable geometry' : '') + (_zwOut ? ' | ' + _zwOut : '') + (_zoneWarn ? ' | ' + _zoneWarn : '') + (_dupRows ? ` | REFUSED ${_dupRows} ROW(S): DUPLICATE ID ${[..._dupIds].slice(0, 6).join(', ')}${_dupIds.size > 6 ? ' ...' : ''}` : '');
}

// DXF bulge (group 42): the segment from this vertex to the next is an arc, bulge = tan(sweep/4).
function scDxfBulge(verts, closed) {
    if (!verts || !verts.some(v => v.b)) return verts;
    const out = [], n = verts.length, last = closed ? n : n - 1;
    for (let i = 0; i < n; i++) {
        const a = verts[i]; out.push({ e: a.e, n: a.n, z: a.z });
        if (i >= last || !a.b) continue;
        const b = verts[(i + 1) % n], bl = a.b, sw = 4 * Math.atan(bl), cd = Math.hypot(b.e - a.e, b.n - a.n);
        if (SC_tol.below(cd, SC_tol.M.TINY) || SC_tol.below(Math.abs(sw), SC_tol.M.ANG)) continue;
        const R = cd / (2 * Math.sin(Math.abs(sw) / 2)), mx = (a.e + b.e) / 2, my = (a.n + b.n) / 2, h = (cd / 2) / Math.tan(sw / 2);
        const ux = -(b.n - a.n) / cd, uy = (b.e - a.e) / cd, cx = mx + ux * h, cy = my + uy * h;
        const a0 = Math.atan2(a.n - cy, a.e - cx), k = Math.min(2000, Math.max(2, Math.ceil(Math.abs(sw) / (2 * Math.acos(Math.max(0, 1 - 0.0002 / Math.max(Math.abs(R), 0.0003))) || 0.0001)))); // B13: sagitta <= 0.2 mm, at most 2000 segments per arc
        for (let j = 1; j < k; j++) { const t = a0 + sw * j / k; out.push({ e: cx + Math.abs(R) * Math.cos(t), n: cy + Math.abs(R) * Math.sin(t), z: a.z }); }
    }
    return out;
}
// v274 (Main 17:54): a bulged segment must survive as an arc, not become chords. The screen keeps the flattened curve
// (sagitta <= 0.2 mm, so no renderer change), and the SOURCE vertices with their bulge values are kept beside it in
// ent.dxfv, so the export can write group code 42 again. If the entity is edited after import, the export checks that the
// flattened dxfv still equals pts and falls back to plain chords instead of writing geometry the screen does not show.
function scDxfPline(verts, closed, layer) {
    const e = { type: 'pline', pts: scDxfBulge(verts, closed), closed: closed, layer: layer };
    if (verts && verts.some(v => v.b)) e.dxfv = verts.map(v => ({ e: v.e, n: v.n, z: v.z || 0, b: v.b || 0 }));
    return e;
}
window.SC_dxfFlatten = scDxfBulge;
/* v3085 (Main 06:59): the DXF import runs in slices so no single block holds the UI. Yields are time-based
   (about every 12 ms), not per N items - a per-item counter added 10 s to a 21 MB file. */
window.SC_yield = window.SC_yield || function () {
    return new Promise(function (res) {
        try { var c = new MessageChannel(); c.port1.onmessage = function () { res(); }; c.port2.postMessage(0); }
        catch (_) { setTimeout(res, 0); }
    });
};
window.SC_TICK = 12;
/* v3085 (Main 07:38): the clock was read on every loop pass (0.92 s of a 15 s import, measured in the CPU profile).
   The pass counter keeps the same 12 ms budget but reads the clock once every 512 passes. */
window.SC__tc = 0;
async function parseDXF(raw) {
    if (!raw || !raw.trim()) return;
    let _t = performance.now();
    saveHistory();
    const _e0 = entities.length; // v300: the zone warning looks only at what THIS file added
    /* v3085 (Main 07:07): raw.split(/\r?\n/) on a 21.8 MB file is ONE 560 ms block and allocates 3.9M strings in one
       go (the GC pause after it is part of the longest remaining block). Same result, built in time slices. */
    /* v3085 (Main 07:12): no lines array and no pair array. One pointer scan over the text fills the two primitive
       arrays directly - 3.9M strings and 1.95M objects were the allocation behind the last ~1.5 s block. */
    const pc = [], pv = []; let np = 0;
    { let _s = 0, _isCode = true, _code = -1; const _N = raw.length;
      while (_s <= _N) {
        let _e = raw.indexOf('\n', _s); if (_e < 0) _e = _N;
        let _ln = raw.slice(_s, _e); if (_ln.charCodeAt(_ln.length - 1) === 13) _ln = _ln.slice(0, -1);
        if (_isCode) { const c = parseInt(_ln.trim(), 10); _code = isNaN(c) ? -1 : c; }
        else if (_code >= 0) { const _tv = _ln.replace(/[\r\n]+$/, ''); pc[np] = _code; pv[np] = (_code === 1 || _code === 3) ? _tv : _tv.trim(); np++; }
        _isCode = !_isCode; _s = _e + 1;
        if (_s > _N) break;
        if (((++window.SC__tc) & 511) === 0 && performance.now() - _t > SC_TICK) { await SC_yield(); _t = performance.now(); }
      } }
    { // header $INSUNITS sets the drawing unit when the board is empty (4 mm, 5 cm, 1 in, 2 ft, 6 m); absent = old behaviour
        let hi = -1; for (let i = 0; i < np; i++) { if (pc[i] === 9 && pv[i] === '$INSUNITS') { hi = i; break; } }
        if (hi >= 0 && hi + 1 < np && pc[hi + 1] === 70 && !entities.length) {
            const u = ({ 1: 'meter', 2: 'meter', 3: 'meter', 4: 'meter', 5: 'meter', 6: 'meter', 7: 'meter', 10: 'meter', 14: 'meter', 21: 'meter' })[parseInt(pv[hi + 1], 10)]; // v274 (Main 15:02): every recognised unit is CONVERTED to metres on import (dxfexpand.js wrapper), so the drawing is in metres, declared 'meter'; an unrecognised unit stays '' as before // v274 (Main 12:59): 6 = metres is a DECLARED unit too (the PDF footer said 'UNITS NOT DECLARED' on a metre file)
            window.SC_dwgUnit = u || '';
        }
    }
    let added = 0;
    let inEntities = false;
    let kind = null;
    let cur = null;
    let verts = null;
    let layer = 'LINES';
    let closed = false, lwElev = null;
    const num = v => { if (v === undefined || v === '') return 0; const x = parseFloat(v); return isNaN(x) ? NaN : x; };
    const layerTbl0 = {}; // v274 (Main 14:26): colours from the LAYER table (true colour 420 wins over ACI 62)
    /* v3182 (Main 13:31): the layer table of a DXF arrives in the file's own case while entities are keyed upper-case,
       so this created a second layer for every mixed-case name ("Tavolo" next to "TAVOLO") and the export wrote both.
       The key is always upper-case; the file's own spelling is remembered for display. */
    const ensureLayer = name => {
        const raw = String(name == null || name === '' ? '0' : name);
        const k = raw.toUpperCase();
        try { const LC = (window.SC_layerCase = window.SC_layerCase || {}); if (raw !== k && !LC[k]) LC[k] = raw; } catch (_) { }
        if (!layers.has(k)) { const L0 = { color: layerTbl[k] || '#8b949e', visible: true, locked: false }; if (layerLt[k]) L0.ltype = layerLt[k]; if (layerLw[k] !== undefined) L0.lw = layerLw[k]; layers.set(k, L0); }
    };
    /* v274: full AutoCAD ACI table (1..255): 1-9 fixed, 10-249 = 24 hues x (S 100/50 x V 100/80/60/50/30), 250-255 greys */
    window.SC_ACITBL = window.SC_ACITBL || (function () {
        const T = { 1: [255, 0, 0], 2: [255, 255, 0], 3: [0, 255, 0], 4: [0, 255, 255], 5: [0, 0, 255], 6: [255, 0, 255], 7: [255, 255, 255], 8: [128, 128, 128], 9: [192, 192, 192] };
        const V = [1, 0.8, 0.6, 0.5, 0.3];
        for (let i = 10; i <= 249; i++) {
            const k = i - 10, hue = Math.floor(k / 10) * 15, pair = k % 10, v = V[pair >> 1] * 255, s = (pair & 1) ? 0.5 : 1;
            const h6 = hue / 60, sec = Math.floor(h6), f = h6 - sec, mn = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
            const rgb = [[v, t, mn], [q, v, mn], [mn, v, t], [mn, q, v], [t, mn, v], [v, mn, q]][sec % 6];
            T[i] = rgb.map(x => Math.floor(x + 1e-9));
        }
        [51, 91, 132, 173, 214, 255].forEach((g, j) => { T[250 + j] = [g, g, g]; });
        return T;
    })();
    window.SC_aciHex = window.SC_aciHex || function (k) { const c = window.SC_ACITBL[k]; return c ? '#' + c.map(x => x.toString(16).padStart(2, '0')).join('') : undefined; };
    const ACIH = new Proxy({}, { get: (o, k) => window.SC_aciHex(parseInt(k, 10)) });
    const colOf = c => { if (c && c['420'] !== undefined) { const v = parseInt(c['420'], 10); if (isFinite(v) && v >= 0) return '#' + (v & 0xFFFFFF).toString(16).padStart(6, '0'); } if (c && c['62'] !== undefined) { const k = parseInt(c['62'], 10); if (ACIH[k]) return ACIH[k]; } return undefined; };
    const layerTbl = layerTbl0, layerLt = {}, layerLw = {};
    try { // v274: LAYER table (62 ACI, 420 true colour, 6 linetype, 370 lineweight) and LTYPE table (name, description, dash pattern)
        let tbl = '', rec = null, kind = ''; const lts = {}; const tblNames = [];
        const done = () => { if (!rec) return; if (kind === 'LAYER' && rec.name) { tblNames.push(rec.name); const col = colOf(rec.c); if (col) layerTbl[rec.name] = col; if (rec.lt) layerLt[rec.name] = rec.lt; if (rec.lw !== undefined) layerLw[rec.name] = rec.lw; } else if (kind === 'LTYPE' && rec.name) lts[rec.name] = { desc: rec.desc || '', items: rec.items }; rec = null; };
        for (let i = 0; i < np; i++) { const q = { code: pc[i], value: pv[i] };
            if (q.code === 0) { done(); if (q.value === 'ENDSEC' || q.value === 'ENDTAB') tbl = ''; if ((q.value === 'LAYER' || q.value === 'LTYPE') && tbl === q.value) { rec = { name: '', c: {}, items: [] }; kind = q.value; } continue; }
            if (q.code === 2 && i > 0 && pc[i - 1] === 0 && pv[i - 1] === 'TABLE') { tbl = q.value; continue; }
            if (!rec) continue;
            if (q.code === 2 && !rec.name) rec.name = q.value;
            else if (kind === 'LAYER') { if (q.code === 62) rec.c['62'] = String(Math.abs(parseInt(q.value, 10))); else if (q.code === 420) rec.c['420'] = q.value; else if (q.code === 6) rec.lt = q.value; else if (q.code === 370) { const w = parseInt(q.value, 10); if (isFinite(w) && w >= 0) rec.lw = w; } }
            else if (kind === 'LTYPE') { if (q.code === 3) rec.desc = q.value; else if (q.code === 49) rec.items.push(parseFloat(q.value)); }
        }
        done();
        tblNames.forEach(n => { if (n !== '0') ensureLayer(n); }); // v274: a LAYER table entry is part of the drawing even when nothing is on it yet (colour, linetype, lineweight kept)
        const keep = {}; Object.keys(lts).forEach(n => { if (!/^(CONTINUOUS|BYLAYER|BYBLOCK)$/i.test(n)) keep[n] = lts[n]; });
        window.SC_ltypes = Object.assign(window.SC_ltypes || {}, keep);
    } catch (e) { }
    const flush = () => {
        if (!kind || !cur) return;
        ensureLayer(layer);
        const _n0 = entities.length;
        try { flush0(); } finally { const col = colOf(cur); if (col) for (let i = _n0; i < entities.length; i++) if (!entities[i].color) entities[i].color = col; const lt = cur['6'], lwv = cur['370'] !== undefined ? parseInt(cur['370'], 10) : NaN; for (let i = _n0; i < entities.length; i++) { if (lt && !/^BYLAYER$/i.test(lt) && entities[i].ltype === undefined) entities[i].ltype = lt; if (isFinite(lwv) && lwv >= 0 && entities[i].lw === undefined) entities[i].lw = lwv; } }
    };
    const flush0 = () => {
        if (kind === 'POINT') {
            added++;
            entities.push({ type: 'point', id: '', fromFile: true, e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), code: cur['1'] ? String(cur['1']).trim() : '', layer: layer });
        } else if (kind === 'LINE') {
            added++;
            entities.push({ type: 'line', p1: { e: num(cur['10']), n: num(cur['20']), z: num(cur['30']) }, p2: { e: num(cur['11']), n: num(cur['21']), z: num(cur['31']) }, layer: layer });
        } else if (kind === 'CIRCLE') {
            added++;
            entities.push({ type: 'circle', center: { e: num(cur['10']), n: num(cur['20']), z: num(cur['30']) }, radius: num(cur['40']), layer: layer });
        } else if ((kind === 'LWPOLYLINE' || kind === 'POLYLINE') && verts && verts.length >= 2) {
            added++;
            entities.push(scDxfPline(verts, closed, layer));
        } else if ((kind === 'LEADER' || kind === 'MULTILEADER') && verts && verts.length >= 2) {
            added++;
            entities.push(scDxfPline(verts, false, layer));
        }
    };
    for (let _pi = 0; _pi < np; _pi++) {
        if (((++window.SC__tc) & 511) === 0 && performance.now() - _t > SC_TICK) { await SC_yield(); _t = performance.now(); }
        const _pc = pc[_pi], _pv = pv[_pi];
        if (!inEntities) {
            if (_pc === 2 && _pv === 'ENTITIES') inEntities = true;
            continue;
        }
        if (_pc === 0) {
            const tag = _pv;
            if (tag === 'VERTEX') { if (kind === 'VERTEX' && cur) { if (!verts) verts = new Array(); verts.push({ e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), b: num(cur['42']) || undefined }); } kind = 'VERTEX'; cur = {}; continue; }
            if (tag === 'SEQEND') {
                if (kind === 'VERTEX' && cur) { if (!verts) verts = new Array(); verts.push({ e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), b: num(cur['42']) || undefined }); }
                if (verts && verts.length >= 2) { added++; ensureLayer(layer); entities.push(scDxfPline(verts, closed, layer)); }
                kind = null; cur = null; verts = null; closed = false; lwElev = null; layer = 'LINES';
                continue;
            }
            if (kind === 'VERTEX') {
                if (!verts) verts = new Array();
                verts.push({ e: num(cur && cur['10']), n: num(cur && cur['20']), z: num(cur && cur['30']), b: num(cur && cur['42']) || undefined });
            } else {
                flush();
            }
            kind = tag; cur = {}; verts = null; layer = 'LINES'; closed = false; lwElev = null;
            if (tag === 'ENDSEC' || tag === 'EOF') { kind = null; inEntities = false; }
            continue;
        }
        if (kind === 'VERTEX' && cur) {
            if (_pc === 10 || _pc === 20 || _pc === 30 || _pc === 42) cur[String(_pc)] = _pv;
            continue;
        }
        if (!kind) continue;
        if (_pc === 8) { layer = _pv.toUpperCase(); continue; }
        if (_pc === 70 && (kind === 'LWPOLYLINE' || kind === 'POLYLINE')) { closed = (parseInt(_pv, 10) & 1) === 1; continue; }
        if (kind === 'LWPOLYLINE') {
            if (_pc === 38) { lwElev = num(_pv); continue; } // v311 (Main 14:05): LWPOLYLINE elevation, used by vertices that carry no 30
            if (_pc === 10) { if (!verts) verts = new Array(); verts.push({ e: num(_pv), n: 0, z: (lwElev != null ? lwElev : 0) }); continue; }
            if (_pc === 20 && verts && verts.length > 0) { verts[verts.length - 1].n = num(_pv); continue; }
            if (_pc === 30 && verts && verts.length > 0) { verts[verts.length - 1].z = num(_pv); continue; }
            if (_pc === 42 && verts && verts.length > 0) { verts[verts.length - 1].b = num(_pv); continue; }
        }
        if (kind === 'LEADER' || kind === 'MULTILEADER') {
            // v3011 (Main 16:16): a LEADER / MULTILEADER is read as an ordinary polyline through its vertices,
            // elevation included, instead of being refused with "NOT IMPORTED".
            if (_pc === 10) { if (!verts) verts = new Array(); verts.push({ e: num(_pv), n: 0, z: 0 }); continue; }
            if (_pc === 20 && verts && verts.length) { verts[verts.length - 1].n = num(_pv); continue; }
            if (_pc === 30 && verts && verts.length) { verts[verts.length - 1].z = num(_pv); continue; }
        }
        if (cur) cur[String(_pc)] = _pv;
    }
    if (kind === 'VERTEX') {
        if (!verts) verts = new Array();
        verts.push({ e: num(cur && cur['10']), n: num(cur && cur['20']), z: num(cur && cur['30']), b: num(cur && cur['42']) || undefined });
    } else {
        flush();
    }
    closeModal();
    zoomExtents();
    { const _u = (window.SC_unitOf ? window.SC_unitOf() : ''); const _un = ({ foot: 'feet', inch: 'inches', millimeter: 'millimetres', centimeter: 'centimetres', meter: 'metres' })[_u] || _u || 'not declared';
        const _zwOut = scZoneOutWarn(entities.slice(_e0), entities.slice(0, _e0));
        /* v3016 (Main 16:49): the import line is written in Arabic at the source in Arabic mode, not left English for a translator. */
        let _ar = false; try { _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) {}
        if (_ar) { const _um = { 'not declared': 'غير معلنة', 'metres': 'متر', 'meters': 'متر', 'feet': 'قدم', 'inches': 'بوصة', 'millimetres': 'مليمتر', 'centimetres': 'سنتيمتر' };
            const _nu = _um[String(_un).trim()] || String(_un).trim();
            const _arD = d => String(d).replace(/(\d)\s*km\b/, '$1 كيلومتر').replace(/(\d)\s*m\b/, '$1 متر');
            const _zwAr = _zwOut ? String(_zwOut)
                .replace(/WARNING: coordinates look like UTM ([^,]+), drawing is UTM (\S+) - about ([^-]+) away - check before saving/, function (m, a1, a2, a3) { return 'تحذير: الإحداثيات تبدو UTM ' + a1 + '، والرسم UTM ' + a2 + ' - المسافة حوالي ' + _arD(a3) + ' - راجع قبل الحفظ'; })
                .replace(/WARNING: coordinates look like UTM ([^,]+), drawing is UTM (\S+) - check before saving/, function (m, a1, a2) { return 'تحذير: الإحداثيات تبدو UTM ' + a1 + '، والرسم UTM ' + a2 + ' - راجع قبل الحفظ'; })
                .replace(/WARNING: the file is about (\d+) (km|m) from the nearest point in this drawing - check before saving/g, function (m, a1, u) { return 'تحذير: الملف بعيد عن أقرب نقطة في هذا الرسم بحوالي ' + a1 + ' ' + (u === 'km' ? 'كيلومتر' : 'متر') + ' - راجع قبل الحفظ'; })
                : '';
            cmdPrompt.innerText = `تم استيراد DXF: ${added} ${added === 1 ? 'عنصر' : added === 2 ? 'عنصران' : (added >= 3 && added <= 10) ? 'عناصر' : 'عنصر'} (الوحدات: ${_nu})` + (_zwAr ? ' | ' + _zwAr : '');
        } else {
            cmdPrompt.innerText = `DXF IMPORTED: ${added} ${added === 1 ? 'ENTITY' : 'ENTITIES'} (units: ${_un})` + (_zwOut ? ' | ' + _zwOut : '');
        } } // v274 (Main 12:55): the declared $INSUNITS is stated. v274 (Main 17:23): coordinates ARE scaled here - the dxfexpand.js wrapper multiplies by SC_unitFactors before this reader runs (measured: 10 ft -> 3.048 m); the old comment 'never scaled' was wrong and is corrected.
}

async function newProject() {
    if (!(await SC_confirm('Clear the current drawing and start a NEW project?'))) return;
    saveHistory();
    entities = new Array();
    idTags = new Array();
    selectedIndices.clear();
    try { SC_resetLayers(); } catch (_) {}
    localStorage.removeItem('SurveyCAD_Backup');
    closeModal();
    zoomExtents();
    cmdPrompt.innerText = 'NEW PROJECT';
}
// =========================================================================
// [END IO_DATA PART 4A]
// =========================================================================
function openExportModal() {
    closeDropdowns();
    // v284 (Main): the selected-only switch carries a live count, so it can never be a fixed dictionary key: the Arabic
    // line is built with the same number in the Arabic interface ("Export Selected Items Only (0)" was item 8 of the 15).
    const _arUI = () => (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar');
    let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);

    const html =
        `<label style="font-size:11px;color:#8b949e;">Target Map Zone (For Google Earth / Maps.me):</label>` +
        `<select id="expSysSel" onchange="activeCoordSys=this.value;">${sysOpts}</select>` +
        `<label style="font-size:11px;color:#ffd54f;"><input type="checkbox" id="expOnlySel" style="width:auto;"> Export Selected Items Only (${selectedIndices.size})${_arUI() ? ' / \u062a\u0635\u062f\u064a\u0631 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0627\u0644\u0645\u062d\u062f\u062f\u0629 \u0641\u0642\u0637 (' + selectedIndices.size + ')' : ''}</label>` +
        `<div class="m-row"><button class="m-btn ok" onclick="exportKML()">Google Earth / Maps.me (.KML)</button></div>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="exportLeicaGSI()">Leica GSI (.GSI)</button>` +
        `<button class="m-btn blue" onclick="exportSokkiaSDR()">Sokkia (.SDR)</button>` +
        `</div>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="exportDXF()">AutoCAD (.DXF)</button>` +
        `<button class="m-btn blue" onclick="exportCSV()">Excel / CSV (.CSV)</button>` +
        `</div>` +
        `<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>`;
    showModal('Export Survey & Map Data', html);
}
modalHandlers.set('export', openExportModal);

// v257 (14): DXF is an interchange file, so it carries every entity including the ones on a layer that is off (AutoCAD keeps
// them too). The visibility filter stays on PDF/PNG/SVG, which are pictures of what the screen shows.
function getExportEntitiesAll() {
    if (window.SC_exportScope) return window.SC_exportScope;
    const onlySel = document.getElementById('expOnlySel') && document.getElementById('expOnlySel').checked;
    if (onlySel && selectedIndices.size > 0) {
        let list = new Array();
        selectedIndices.forEach(i => { if (entities.at(i)) list.push(entities.at(i)); });
        return list;
    }
    return entities;
}

function getExportEntities() {
    // Additive hook: the Save As dialog (js/saveas.js) pre-filters the scope
    // (all / selected / visible / points only / chosen layers) before export.
    // v257 (19): every export respects the layer's visibility, exactly like the screen does. A layer that is off is not exported.
    const _vis = e => { try { const L = layers.get(e.layer); return !(L && L.visible === false); } catch (_) { return true; } };
    if (window.SC_exportScope) return window.SC_exportScope.filter(_vis);
    const onlySel = document.getElementById('expOnlySel') && document.getElementById('expOnlySel').checked;
    if (onlySel && selectedIndices.size > 0) {
        let list = new Array();
        selectedIndices.forEach(i => { if (entities.at(i)) list.push(entities.at(i)); });
        return list.filter(_vis);
    }
    return entities.filter(_vis);
}

function sc_kmlBuild() {
    const X = v => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const list = getExportEntities();
    const skipped = {}; // v273: what KML cannot carry, counted - never a silent drop
    // v273: a lon outside +-180 or a NaN never goes into the file (the reviewer read lon=200 on v272). The projected E/N/Z stay
    // in the description, so nothing is lost. Returns null when the point cannot be converted.
    const C = (e, n, z) => { const ll = gridToLatLon(e, n, activeCoordSys); let lo = ll && ll.lon, la = ll && ll.lat;
        if (!isFinite(lo) || !isFinite(la)) return null;
        lo = ((lo + 180) % 360 + 360) % 360 - 180; la = Math.max(-90, Math.min(90, la));
        return lo.toFixed(10) + ',' + la.toFixed(10) + ',' + (+(z) || 0).toFixed(3); }; // KML order: lon,lat,alt (WGS84)
    let pm = '';
    list.forEach(ent => {
        if (ent.type === 'point') {
            const z = ent.z || 0, d = (ent.code ? ent.code + ' | ' : '') + 'E ' + (+ent.e).toFixed(3) + ' N ' + (+ent.n).toFixed(3) + ' Z ' + z.toFixed(3) + ' (' + activeCoordSys + ')';
            const cp = C(ent.e, ent.n, z);
            if (cp) pm += '<Placemark><name>' + X(ent.id) + '</name><description>' + X(d) + '</description><Point><coordinates>' + cp + '</coordinates></Point></Placemark>\n';
            else skipped['point outside the projection'] = (skipped['point outside the projection'] || 0) + 1;
        } else if (ent.type === 'line') {
            const c1 = C(ent.p1.e, ent.p1.n, ent.p1.z || 0), c2 = C(ent.p2.e, ent.p2.n, ent.p2.z || 0);
            if (c1 && c2) pm += '<Placemark><name>Line</name><description>Line</description><LineString><tessellate>1</tessellate><coordinates>' + c1 + ' ' + c2 + '</coordinates></LineString></Placemark>\n';
            else skipped['line outside the projection'] = (skipped['line outside the projection'] || 0) + 1;
        } else if (ent.type === 'circle' || ent.type === 'arc') {
            // v273 (Main 09:26): an arc (and a circle) used to be dropped from the KML with no warning. They are written as a
            // LineString of sampled points along the real span. Canvas angle convention: screen y is inverted against N, and
            // ccw=true walks the angle downwards, so the samples follow exactly what the board draws.
            const R = +ent.radius;
            if (!ent.center || !(R > 0) || !isFinite(R)) { skipped['degenerate ' + ent.type] = (skipped['degenerate ' + ent.type] || 0) + 1; return; }
            const N = ent.type === 'circle' ? 72 : 48; let a0 = 0, dd = Math.PI * 2;
            if (ent.type === 'arc') { a0 = +ent.startAngle || 0; dd = (+ent.endAngle || 0) - a0; if (ent.ccw) { while (dd > 0) dd -= Math.PI * 2; } else { while (dd < 0) dd += Math.PI * 2; } }
            const cs2 = [];
            for (let i = 0; i <= N; i++) { const a = a0 + dd * i / N; const q = C(ent.center.e + R * Math.cos(a), ent.center.n - R * Math.sin(a), ent.center.z || 0); if (q) cs2.push(q); }
            if (cs2.length > 1) pm += '<Placemark><name>' + (ent.type === 'circle' ? 'Circle' : 'Arc') + '</name><description>' + (ent.type === 'circle' ? 'Circle' : 'Arc') + ' R ' + R.toFixed(3) + ' (' + activeCoordSys + ')</description><LineString><tessellate>1</tessellate><coordinates>' + cs2.join(' ') + '</coordinates></LineString></Placemark>\n';
            else skipped[ent.type + ' outside the projection'] = (skipped[ent.type + ' outside the projection'] || 0) + 1;
        } else if (ent.type === 'text' && ent.text) {
            const q = C(ent.e, ent.n, ent.z || 0);
            if (q) pm += '<Placemark><name>' + X(String(ent.text).slice(0, 60)) + '</name><description>Text</description><Point><coordinates>' + q + '</coordinates></Point></Placemark>';
            else skipped['text outside the projection'] = (skipped['text outside the projection'] || 0) + 1;
        } else if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts && ent.pts.length > 1) {
            const cs = ent.pts.map(p => C(p.e, p.n, p.z || 0)).filter(Boolean); if ((ent.closed || ent.type === 'rect') && cs.length) cs.push(cs[0]);
            if (cs.length > 1) pm += '<Placemark><name>' + (ent.type === 'rect' ? 'Rectangle' : 'Polyline') + '</name><description>' + (ent.type === 'rect' ? 'Rectangle' : 'Polyline') + '</description><LineString><tessellate>1</tessellate><coordinates>' + cs.join(' ') + '</coordinates></LineString></Placemark>\n';
            else skipped['polyline outside the projection'] = (skipped['polyline outside the projection'] || 0) + 1;
        }
    });
    // v273 (Main 09:26 + rule 7): a shape KML cannot carry is never dropped in silence - the count goes back to the caller
    list.forEach(ent => { if (ent.type !== 'point' && ent.type !== 'line' && ent.type !== 'pline' && ent.type !== 'rect' && ent.type !== 'arc' && ent.type !== 'circle') { const k = ent.type || 'unknown'; skipped[k] = (skipped[k] || 0) + 1; } });
    window.SC_kmlSkipped = skipped;
    return '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + X('JannahCAD_' + activeCoordSys) + '</name>\n' + pm + '</Document></kml>\n';
}
window.SC_kmlBuild = sc_kmlBuild;
function sc_kmlWarn() {
    try {
        const sk = window.SC_kmlSkipped || {}, ks = Object.keys(sk);
        if (ks.length) cmdPrompt.innerText = 'KML: not exported (KML has no such geometry) - ' + ks.map(k => sk[k] + ' ' + k).join(', ');
        else cmdPrompt.innerText = 'KML EXPORTED';
        try { if (window.SC_sysTick) { /* keep the drawing's own system as it was */ } if (window.SC_dataSys && typeof activeCoordSys !== 'undefined' && window.SC_dataSys !== activeCoordSys) { const w = 'KML EXPORTED, BUT THE COORDINATE SYSTEM CHANGED: drawn in ' + window.SC_dataSys + ', now ' + activeCoordSys + '. Coordinates were NOT converted; every point is placed as if in ' + activeCoordSys + ' / \u062A\u063A\u064A\u0651\u0631 \u0646\u0638\u0627\u0645 \u0627\u0644\u0625\u062D\u062F\u0627\u062B\u064A\u0627\u062A \u0648\u0644\u0645 \u062A\u064F\u062D\u0648\u0651\u0644 \u0627\u0644\u0625\u062D\u062F\u0627\u062B\u064A\u0627\u062A'; cmdPrompt.innerText = w; if (window.SC_toast) SC_toast(w, 9000); } } catch (_) { }
    } catch (_) { }
}
window.SC_kmlWarn = sc_kmlWarn;
function exportKML() {
    triggerDownload(sc_kmlBuild(), 'JannahCAD_' + activeCoordSys + '.kml');
    sc_kmlWarn();
    closeModal();
}

/* v3076 (Main 05:29): GSI and SDR are ASCII files. A survey instrument (Leica, Sokkia) rejects or misreads a
   non-ASCII byte, and an Arabic code went into both files as raw Arabic letters. Every code is now written as
   deterministic Latin ASCII (same input, same output) and the codes that changed are named in one short line. */
function SC_asciiCode(s) {
    s = String(s == null ? '' : s);
    const M = { '\u0627':'A','\u0623':'A','\u0625':'A','\u0622':'A','\u0628':'B','\u062A':'T','\u062B':'TH','\u062C':'J','\u062D':'H','\u062E':'KH','\u062F':'D','\u0630':'DH','\u0631':'R','\u0632':'Z','\u0633':'S','\u0634':'SH','\u0635':'S','\u0636':'D','\u0637':'T','\u0638':'Z','\u0639':'A','\u063A':'GH','\u0641':'F','\u0642':'Q','\u0643':'K','\u0644':'L','\u0645':'M','\u0646':'N','\u0647':'H','\u0648':'W','\u064A':'Y','\u0649':'Y','\u0629':'H','\u0621':'','\u0626':'Y','\u0624':'W','\u0640':'-',
        '\u0660':'0','\u0661':'1','\u0662':'2','\u0663':'3','\u0664':'4','\u0665':'5','\u0666':'6','\u0667':'7','\u0668':'8','\u0669':'9','\u06F0':'0','\u06F1':'1','\u06F2':'2','\u06F3':'3','\u06F4':'4','\u06F5':'5','\u06F6':'6','\u06F7':'7','\u06F8':'8','\u06F9':'9' };
    let o = '';
    for (const ch of s) {
        if (ch.charCodeAt(0) < 128) { o += ch; continue; }
        if (Object.prototype.hasOwnProperty.call(M, ch)) { o += M[ch]; continue; }
        if (/[\u064B-\u0652\u0670\u06D6-\u06ED]/.test(ch)) continue;   /* vowel marks: dropped, not written */
        o += '_';
    }
    return o;
}
/* one short warning line, English then Arabic, naming up to three codes that were changed */
function SC_asciiCodeNote(fmt, changed) {
    if (!changed.length) return;
    const n = changed.length;
    const ex = changed.slice(0, 3).map(c => c[0] + ' -> ' + c[1]).join(', ');
    /* v3079: in the Arabic line the arrow showed reversed (bidi), so each pair is isolated as left-to-right. */
    const exAr = changed.slice(0, 3).map(c => '\u2066' + c[0] + ' -> ' + c[1] + '\u2069').join(', ');
    /* v3081 (Main 05:42): same fact, shorter text - the long form wrapped to three visual lines in the narrow bar. */
    window.SC_asciiNote = { en: n + ' ASCII codes', ar: n + ' \u0643\u0648\u062f ASCII' };
    const en = fmt + ': ' + n + ' Arabic code(s) written as ASCII: ' + ex;
    const ar = fmt + ': ' + n + ' كود عربي اتكتب ASCII: ' + exAr;
    /* v3076 (Main 05:29): one language per status line - English line, Arabic line under it, never inside one sentence. */
    try { if (window.SC_toast) window.SC_toast(en, 6000, ar); } catch (_) { }
    /* v3079: the bar carries one language (the UI's); the toast shows the English line with the Arabic line under it. */
    try { cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? ar : en; } catch (_) { }
}
/* v3120 (FAIL 14, Main 08:09): the export warnings were toasts, and the save confirmation lands milliseconds after
   them and replaces the toast - the user ended with "downloaded" and no warning at all. A warning about lost data has to
   stay readable after the export, so it is written into its own fixed banner that no toast and no modal touches, and the
   status bar line is written again after the download has finished. Tapping the banner closes it; it also clears itself. */
function SC_exportWarnBanner(lines) {
    try {
        const arr = (lines || []).filter(x => x && String(x).trim());
        if (!arr.length) return '';
        let d = document.getElementById('scExportWarn');
        if (d) d.remove();
        d = document.createElement('div');
        d.id = 'scExportWarn';
        d.setAttribute('dir', 'auto');
        /* v3121 (Main 08:13): the banner must never sit on a button. It starts near the top of the drawing and is moved
           down until its rectangle touches no button, so every dock button stays tappable at its own coordinates. */
        d.style.cssText = 'position:fixed;left:8px;right:8px;top:56px;z-index:10070;background:#161b22;border:1px solid #d29922;border-radius:12px;padding:10px 12px;color:#e6edf3;font-size:12.5px;line-height:1.5;box-shadow:0 4px 18px rgba(0,0,0,.6);white-space:pre-line;overflow-wrap:anywhere;';
        d.textContent = arr.join('\n');
        d.onclick = () => { const x = document.getElementById('scExportWarn'); if (x) x.remove(); };
        document.body.appendChild(d);
        try {
            const hits = () => {
                const br = d.getBoundingClientRect();
                const obs = [...document.querySelectorAll('#scDock .sc-dk, .fab-container .fab-btn, #scDock button, #scToast, [id*="oast"], .sc-toast')];
                return obs.filter(e => {
                    if (e === d || d.contains(e)) return false;
                    const r = e.getBoundingClientRect();
                    return r.width > 0 && r.height > 0 && !(r.right <= br.left || r.left >= br.right || r.bottom <= br.top || r.top >= br.bottom);
                }).length;
            };
            const place = () => { for (let y = 56; y <= 520 && hits() > 0; y += 40) d.style.setProperty('top', y + 'px', 'important'); };
            place();
            [300, 800, 1600, 2600, 4000].forEach(t => setTimeout(() => { if (document.getElementById('scExportWarn')) place(); }, t));
        } catch (_) { }
        setTimeout(() => { const x = document.getElementById('scExportWarn'); if (x) x.remove(); }, 30000);
        return d.textContent;
    } catch (_) { return ''; }
}
function SC_exportWarnStatus(txt) {
    if (!txt) return;
    const parts = String(txt).split(' | ').map(x => x.trim()).filter(Boolean);
    const oneLine = () => { try { cmdPrompt.style.setProperty('white-space', 'nowrap', 'important'); cmdPrompt.style.setProperty('overflow', 'hidden', 'important'); cmdPrompt.style.setProperty('text-overflow', 'ellipsis', 'important'); cmdPrompt.style.setProperty('max-height', (parseFloat(getComputedStyle(cmdPrompt).lineHeight) || 16) + 'px', 'important'); } catch (_) { } };
    const put = () => { try { const cur = String((cmdPrompt && cmdPrompt.innerText) || ''); const add = parts.filter(x => !cur.includes(x)); if (add.length) cmdPrompt.innerText = add.join(' | ') + ' | ' + cur.trim(); oneLine(); } catch (_) { } };
    put(); setTimeout(put, 1500); setTimeout(put, 3000);
}
/* v3123 (Main 08:18 item 4): the warning cut the source code at 16 characters, so two codes sharing that prefix were
   indistinguishable. A code that fits is shown whole; a longer one shows its start, an ellipsis and its end. */
function SC_warnCode(t) {
    const s = String(t == null ? '' : t).trim();
    if (s.length <= 24) return s;
    return s.slice(0, 12) + '\u2026' + s.slice(-8);
}
function exportLeicaGSI() {
    const list = getExportEntities().filter(x => x.type === 'point');
    let out = ''; const _chg = [];
    list.forEach((p, idx) => {
        const num = String(idx + 1).padStart(4, '0');
        /* v3077 (Main 05:31): the rule is every text written into a GSI file goes through the ASCII conversion, not the
           code alone - an Arabic point id was still written raw and broke the fixed 16-byte field. */
        const _rawId = String(p.id == null ? '' : p.id);
        const _ascId = SC_asciiCode(_rawId);
        if (_ascId !== _rawId) _chg.push([_rawId.slice(0, 16), _ascId.slice(0, 16)]);
        const idStr = _ascId.slice(0, 16).padStart(16, '0'); // v274: GSI16 word is 16 chars; longer ids are cut (toast below)
        const eVal = Math.round(p.e * 1000);
        const nVal = Math.round(p.n * 1000);
        const zVal = Math.round((p.z || 0) * 1000);
        const eStr = (eVal >= 0 ? '+' : '-') + String(Math.abs(eVal)).padStart(16, '0');
        const nStr = (nVal >= 0 ? '+' : '-') + String(Math.abs(nVal)).padStart(16, '0');
        const zStr = (zVal >= 0 ? '+' : '-') + String(Math.abs(zVal)).padStart(16, '0');
        const _rawCd = String(p.code || '').replace(/\s+/g, '_');
        const cdStr = SC_asciiCode(_rawCd).slice(0, 16);
        if (cdStr !== _rawCd.slice(0, 16)) _chg.push([_rawCd.slice(0, 16), cdStr]);
        out += `11${num}+${idStr} 81..00${eStr} 82..00${nStr} 83..00${zStr}` + (cdStr ? ` 71....+${cdStr.padStart(16, '0')}` : '') + `\r\n`; // code word 71 (remark 1); 16 characters is the GSI16 limit
    });
    /* v3117 (FAIL 14, Main 07:37): the warnings were shown before the file was handed over and the dialog closed, so the
       save confirmation that follows replaced the toast on screen - the user saw "saved" and never saw the warning. The
       notes are written to the status bar at once and shown as a toast a moment later, after any confirmation toast. */
    const _lg = list.filter(p => String(p.id).length > 16).length;
    const _lc = list.filter(p => SC_asciiCode(String(p.code || '').replace(/\s+/g, '_')).length > 16).length;
    SC_asciiCodeNote('GSI', _chg);
    const _gsiNotes = () => {
        if (_lg && window.SC_toast) SC_toast('GSI: ' + _lg + ' point id(s) longer than 16 characters were shortened (format limit) / ' + _lg + ' معرّف أطول من 16 حرفًا تم اختصاره (حد الصيغة)', 9000);
        if (_lc && window.SC_toast) SC_toast('GSI: ' + _lc + ' code(s) longer than 16 characters were shortened (format limit) / ' + _lc + ' \u0643\u0648\u062f \u0623\u0637\u0648\u0644 \u0645\u0646 16 \u062d\u0631\u0641 \u062a\u0645 \u0627\u062e\u062a\u0635\u0627\u0631\u0647 (\u062d\u062f \u0627\u0644\u0635\u064a\u063a\u0629)', 9000);
    };
    const _codeChg = list.filter(p => String(p.code || '').trim() && SC_asciiCode(String(p.code || '').replace(/\s+/g, '_')) !== String(p.code || '').replace(/\s+/g, '_')).map(p => String(p.code || ''));
    const _gsiWarn = []
        .concat(_codeChg.length ? ['GSI: ' + _codeChg.length + ' Arabic code(s) written as ASCII: ' + _codeChg.slice(0, 3).map(c => SC_warnCode(c) + ' -> ' + SC_asciiCode(c).slice(0, 16)).join(', ')] : [])
        .concat(_lg ? ['GSI: ' + _lg + ' point id(s) longer than 16 characters were shortened (format limit)'] : [])
        .concat(_lc ? ['GSI: ' + _lc + ' code(s) longer than 16 characters were shortened (format limit)'] : []);
    window.SC_exportWarn = (window.SC_exportWarn || []).concat(_gsiWarn);
    triggerDownload(out, 'JannahCAD_Leica.gsi');
    closeModal();
    SC_exportWarnBanner(_gsiWarn); SC_exportWarnStatus(_gsiWarn.join(' | '));
    try { setTimeout(_gsiNotes, 1200); } catch (_) { _gsiNotes(); }
}

function exportSokkiaSDR() {
    const list = getExportEntities().filter(x => x.type === 'point');
    let out = '00NMSDR33 V04-04.01\r\n'; const _chg = [];
    list.forEach(p => {
        const _rawId = String(p.id == null ? '' : p.id);
        const _ascId = SC_asciiCode(_rawId);
        if (_ascId !== _rawId) _chg.push([_rawId.slice(0, 16), _ascId.slice(0, 16)]);
        const id = _ascId.padEnd(16, ' ').substring(0, 16);
        const n = p.n.toFixed(3).padStart(16, ' ');
        const e = p.e.toFixed(3).padStart(16, ' ');
        const z = (p.z || 0).toFixed(3).padStart(16, ' ');
        const _rawCd = String(p.code || '');
        const _ascCd = SC_asciiCode(_rawCd);
        if (_ascCd !== _rawCd) _chg.push([_rawCd.slice(0, 16), _ascCd.slice(0, 16)]);
        const cd = _ascCd.padEnd(16, ' ').substring(0, 16);
        out += `08KI${id}${n}${e}${z}${cd}\r\n`;
    });
    /* v3117 (FAIL 14): same as the GSI export - the warning must outlive the save confirmation. */
    const _slg = list.filter(p => String(p.id).length > 16).length;
    const _slc = list.filter(p => SC_asciiCode(String(p.code || '')).length > 16).length;
    SC_asciiCodeNote('SDR', _chg);
    const _sdrNotes = () => {
        if (_slg && window.SC_toast) SC_toast('SDR: ' + _slg + ' point id(s) longer than 16 characters were shortened (format limit) / ' + _slg + ' معرّف أطول من 16 حرفًا تم اختصاره (حد الصيغة)', 9000);
        if (_slc && window.SC_toast) SC_toast('SDR: ' + _slc + ' code(s) longer than 16 characters were shortened (format limit) / ' + _slc + ' \u0643\u0648\u062f \u0623\u0637\u0648\u0644 \u0645\u0646 16 \u062d\u0631\u0641 \u062a\u0645 \u0627\u062e\u062a\u0635\u0627\u0631\u0647 (\u062d\u062f \u0627\u0644\u0635\u064a\u063a\u0629)', 9000);
    };
    const _codeChg = list.filter(p => String(p.code || '').trim() && SC_asciiCode(String(p.code || '').replace(/\s+/g, '_')) !== String(p.code || '').replace(/\s+/g, '_')).map(p => String(p.code || ''));
    const _sdrWarn = []
        .concat(_codeChg.length ? ['SDR: ' + _codeChg.length + ' Arabic code(s) written as ASCII: ' + _codeChg.slice(0, 3).map(c => SC_warnCode(c) + ' -> ' + SC_asciiCode(c).slice(0, 16)).join(', ')] : [])
        .concat(_slg ? ['SDR: ' + _slg + ' point id(s) longer than 16 characters were shortened (format limit)'] : [])
        .concat(_slc ? ['SDR: ' + _slc + ' code(s) longer than 16 characters were shortened (format limit)'] : []);
    window.SC_exportWarn = (window.SC_exportWarn || []).concat(_sdrWarn);
    triggerDownload(out, 'JannahCAD_Sokkia.sdr');
    closeModal();
    SC_exportWarnBanner(_sdrWarn); SC_exportWarnStatus(_sdrWarn.join(' | '));
    try { setTimeout(_sdrNotes, 1200); } catch (_) { _sdrNotes(); }
}

function SC_nothingToExport() {
    if (window.SC_capturing) return;
    const m = 'Nothing to export / \u0644\u0627 \u064A\u0648\u062C\u062F \u0634\u064A\u0621 \u0644\u0644\u062A\u0635\u062F\u064A\u0631';
    try { if (window.SC_toast) SC_toast(m, 5000); } catch (_) { }
    try { cmdPrompt.innerText = m; } catch (_) { }
    try { closeModal(); } catch (_) { }
}
function SC_csvCell(v) { v = v == null ? '' : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function SC_numStr(v) { if (v == null || v === '' || !isFinite(Number(v))) return ''; const t = String(Number(v)); return /e/i.test(t) ? Number(v).toFixed(15).replace(/0+$/, '').replace(/\.$/, '') : t; }
function SC_fix3(v) { if (v == null || v === '' || !isFinite(Number(v))) return ''; const t = Number(v).toFixed(3); return t === '-0.000' ? '0.000' : t; }
function exportCSV() {
    const list = getExportEntities().filter(x => x.type === 'point');
    if (!list.length) { SC_nothingToExport(); return; }
    let out = '\uFEFFPoint_ID,Easting,Northing,Elevation,Code\n'; // UTF-8 BOM so Excel and ANSI-default apps read Arabic codes correctly
    list.forEach(p => {
        out += [SC_csvCell(p.id), SC_fix3(p.e), SC_fix3(p.n), SC_fix3(p.z), SC_csvCell(p.code)].join(',') + '\n';
    });
    triggerDownload(out, 'JannahCAD_Points.csv');
    closeModal();
}

function exportDXF() {
    const list = getExportEntities();
    if (!list.length) { SC_nothingToExport(); return; }
    let dxf = '0\nSECTION\n2\nENTITIES\n';
    list.forEach(ent => {
        if (ent.type === 'point') {
            dxf += `0\nPOINT\n8\n${ent.layer}\n10\n${ent.e.toFixed(4)}\n20\n${ent.n.toFixed(4)}\n30\n${(ent.z || 0).toFixed(4)}\n`;
        } else if (ent.type === 'line') {
            dxf += `0\nLINE\n8\n${ent.layer}\n10\n${ent.p1.e.toFixed(4)}\n20\n${ent.p1.n.toFixed(4)}\n11\n${ent.p2.e.toFixed(4)}\n21\n${ent.p2.n.toFixed(4)}\n`;
        } else if (ent.type === 'circle') {
            dxf += `0\nCIRCLE\n8\n${ent.layer}\n10\n${ent.center.e.toFixed(4)}\n20\n${ent.center.n.toFixed(4)}\n40\n${ent.radius.toFixed(4)}\n`;
        }
    });
    dxf += '0\nENDSEC\n0\nEOF\n';
    triggerDownload(dxf, 'JannahCAD_Drawing.dxf');
    closeModal();
}
// Auto-restore the last saved project (DATA -> Save) on startup
window.addEventListener('load', () => {
    try {
        // v61: the saved named drawing (SC_Drawings.current) is the source of truth; the legacy slot is only a fallback
        let obj = null;
        try { const st = JSON.parse(localStorage.getItem('SC_Drawings') || 'null'); if (st && st.current && st.list && st.list[st.current]) obj = st.list[st.current]; } catch (e) {}
        const raw = localStorage.getItem('SurveyCAD_Backup');
        let slotObj = null; try { slotObj = raw ? JSON.parse(raw) : null; } catch (_) {}
        /* v3154 (Main 11:18): the slot wins only when it is NEWER than the list copy. It used to win whenever it held more
           items, which made every delete undo itself on the next reload: the slot kept the pre-delete count and the list
           copy could never catch up. A slot with no stamp (written by an older build) is treated as old, so the list wins. */
        /* v3156 (Main 11:28): read the stamp whatever shape it is in - milliseconds, seconds, or a date string - so a slot
           written by any build is compared by time, never silently treated as zero and thrown away. */
        const _ts = v => { if (v == null) return 0; if (typeof v === 'number') return v < 1e12 ? v * 1000 : v;
            const n = Number(v); if (isFinite(n) && n > 0) return n < 1e12 ? n * 1000 : n;
            const d = Date.parse(String(v)); return isFinite(d) ? d : 0; };
        const _slotAt = _ts(slotObj && slotObj.at);
        const _listAt = _ts(obj && obj.updatedAt);
        if (!obj && slotObj) obj = slotObj;
        else if (obj && slotObj && Array.isArray(slotObj.entities) && Array.isArray(obj.entities) && _slotAt > _listAt && (slotObj.entities.length >= obj.entities.length || slotObj.edit === true)) {
            obj = slotObj;
            /* v3268 (Main 22:25): the slot being NEWER than the list copy means the newest edits are on the device; it does
               not mean the drawing is missing from the list. The autosave writes the slot on every change, so the slot is
               almost always newer, and this line raised the red badge on every restore of a board that IS in the list.
               The badge keeps its real case: b4.js raises it when a save did not land in the list. */
            window.SC_notInList = false;
        }
        /* v3277 (dev 01:55): an empty saved board restored nothing at boot - the block below was skipped whenever
           entities.length was 0, so the saved layer visibility never came back. Measured on v3276: hide POINTS, save a
           0-item board, reload -> record and device slot both held POINTS:false while the live layer read true. */
        function _bootApply(o) {
            if (!o || !Array.isArray(o.entities)) return;
            /* v3340 (Main 05:15): the record this applies is read straight out of SC_Drawings, so the count a save wrote is
               enforced here too, at the point the board is accepted - not only where the list is read. */
            if (window.SC_recFix && typeof o.items === 'number') o = window.SC_recFix(o);
            if (o.entities.length === 0) {
                if (window.SC_restoreLayers) SC_restoreLayers(o.layers);
                try { window.SC_layerCase = Object.assign({}, o.layCase || {}); } catch (_) {}
                window.SC_ltypes = (o.ltypes && typeof o.ltypes === 'object' && !Array.isArray(o.ltypes)) ? o.ltypes : {};
                return;
            }
            entities = o.entities;
            idTags = o.idTags || new Array();
            if (window.SC_resetHistory) SC_resetHistory();
            if (o.sys && COORD_SYSTEMS.has(o.sys)) activeCoordSys = o.sys;
            if (typeof o.unit === 'string') window.SC_dwgUnit = o.unit;
            if (window.SC_restoreLayers) SC_restoreLayers(o.layers); try { window.SC_layerCase = Object.assign({}, o.layCase || {}); } catch (_) {} window.SC_ltypes = (o.ltypes && typeof o.ltypes === 'object' && !Array.isArray(o.ltypes)) ? o.ltypes : {};
            zoomExtents();
            try { if (o.view && window.SC_viewSet) window.SC_viewSet(o.view); } catch (_) { }
            /* v3341 (Main 05:51, item 1): the boot line is Arabic MSA in every language mode - no English status text on the
               board. The count sits in the same place, inside the same parentheses, with ASCII digits and the existing Arabic
               count rule; no size, position, colour or format changes. */
            cmdPrompt.innerText = '\u062a\u0645\u062a \u0627\u0633\u062a\u0639\u0627\u062f\u0629 \u0622\u062e\u0631 \u0645\u0634\u0631\u0648\u0639 (' +
                (window.SC_arCount ? window.SC_arCount(entities.length, 'item') : (entities.length + ' \u0639\u0646\u0635\u0631')) + ')';
            try { if (window.SC_paintNotInList) setTimeout(window.SC_paintNotInList, 400); } catch (_) { }
        }
        _bootApply(obj);
        /* v3334 (Main 03:22): a hard kill (SIGKILL of the browser) can lose the localStorage write before Chrome flushes it
           while IndexedDB keeps it, so the saved record survived only on the device copy and the board came back empty with
           no recovery offer (measured on v3332 and again on v3334: LS 0, IDB 611 bytes with 1 item, board 0 items). The boot
           now reads the durable copies and adopts the LARGEST valid record when the live board is smaller and the user has
           not edited in this session. */
        /* v3339 (Main 03:47): after a hard kill the IndexedDB open can take longer than the first read, and the adoption
           then never ran (measured on v3337: the drawing came back under the default name 'My Survey' because the device
           copy with its real name was never read). Each read is now time-limited and the whole step is retried. */
        function _getT(k) {
            return Promise.race([
                Promise.resolve().then(function () { return window.SC_durable.get(k); }).catch(function () { return null; }),
                new Promise(function (res) { setTimeout(function () { res(null); }, 2500); })
            ]).catch(function () { return null; });
        }
        var _adoptTries = 0;
        (function _adopt() {
            _adoptTries++;
            try {
                if (!(window.SC_durable && window.SC_durable.get)) { if (_adoptTries < 8) setTimeout(_adopt, 800); return; }
                Promise.all(['SC_Drawings', 'SurveyCAD_Backup', 'SC_Recovery'].map(_getT)).then(function (vals) {
                    try {
                        if (window.SC_dirty === true) return;
                        /* the device copy keeps the drawing name and the list the kill erased from localStorage */
                        try {
                            var _oL = vals[0] ? JSON.parse(vals[0]) : null;
                            if (_oL && _oL.list && _oL.current && _oL.list[_oL.current]) window.SC_storeSeed = { current: _oL.current, list: _oL.list };
                        } catch (_) { }
                        var best = null, bestN = -1, bestSrc = null, bestName = null;
                        (vals || []).forEach(function (raw, i) {
                            if (!raw) return;
                            var o = null; try { o = JSON.parse(raw); } catch (e) { return; }
                            var e2 = (o && o.list && o.current && o.list[o.current]) ? o.list[o.current] : (o && Array.isArray(o.entities) ? o : null);
                            if (!e2 || !Array.isArray(e2.entities) || !e2.entities.length) return;
                            if (window.SC_recFix) e2 = window.SC_recFix(e2);
                            if (!e2.entities.length) return;
                            if (e2.entities.length > bestN) { bestN = e2.entities.length; best = e2; bestName = (o && o.list && o.current) ? o.current : null; bestSrc = ['SC_Drawings', 'SurveyCAD_Backup', 'SC_Recovery'][i]; }
                        });
                        window.SC_bootAccepted = { name: bestName, rec: best, n: (best && best.entities) ? best.entities.length : 0, src: bestSrc };
                        if (bestName) window.SC_bootName = bestName;
                        var liveN = (typeof entities !== 'undefined' && entities) ? entities.length : 0;
                        if (best && bestN > liveN) {
                            window.SC_bootAdopted = bestSrc + ':' + bestN;
                            _bootApply(best);
                            try { if (bestName && window.SC_dwg && window.SC_dwg.store) { var st2 = window.SC_dwg.store(); if (st2 && !st2.list[bestName]) st2.list[bestName] = best; if (st2) st2.current = bestName; } } catch (e) { }
                            try { if (window.SC_render) window.SC_render(); else render(); } catch (e) { }
                            try { window.SC_dirty = false; } catch (e) { }
                        }
                    } catch (e) { }
                    if (!window.SC_bootAccepted && _adoptTries < 6) setTimeout(_adopt, 1200);
                }).catch(function () { if (_adoptTries < 6) setTimeout(_adopt, 1200); });
            } catch (e) { if (_adoptTries < 6) setTimeout(_adopt, 1200); }
        })();
        try { } catch (e) { }
    } catch (err) { /* corrupted backup: start empty */ }
    window.SC_restored = true;
});
// =========================================================================
// [END OF io_data.js]
// =========================================================================

// ===== js/formats.js =====
// ============================================================================
// StakeCAD Survey - ADVANCED FORMATS MODULE (js/formats.js) - Phase 3
// ADDITIVE module. Original export/import functions stay untouched; this adds
// TXT/XYZ/PTS (with delimiter, column order, header, precision, grid/lat-lon),
// GeoJSON (RFC 7946), GPX 1.1, JSON dump, LandXML 1.2, SVG, PNG, a minimal
// vector PDF, and ESRI Shapefile (points + polylines, zipped, stored).
// All builders are pure functions exposed on window.SC_fmt for testing.
// ============================================================================
(function () {
    function ptsOf(list) { return list.filter(e => e.type === 'point' || (e.type === 'text' && isFinite(Number(e.e)) && isFinite(Number(e.n)))); } // v300.9: text joins the points layer
    function fnum(v, d) { return Number(v).toFixed(d); }
    function fexact(v) { v = Number(v); if (!isFinite(v)) return '0'; const t = String(v); return /e/i.test(t) ? v.toFixed(15).replace(/0+$/, '').replace(/\.$/, '') : t; }
    function escXml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

    // ---------------- DELIMITED TEXT (CSV / TXT / XYZ / PTS) ----------------
    const DELIMS = { comma: ',', space: ' ', tab: '\t', semi: ';' };
    const ORDERS = {
        PENZC: ['id', 'e', 'n', 'z', 'code'],
        PNEZC: ['id', 'n', 'e', 'z', 'code'],
        ENZPC: ['e', 'n', 'z', 'id', 'code'],
        XYZ: ['e', 'n', 'z'],
        LL: ['lat', 'lon', 'z', 'id']
    };
    const HEADERS = { id: 'Point_ID', e: 'Easting', n: 'Northing', z: 'Elevation', code: 'Code', lat: 'Latitude', lon: 'Longitude' };

    // v266 (Main 07:52): a field is quoted whenever it holds the delimiter, a space (space-delimited files) or a
    // quote, and the reader below puts it back exactly. Before, a code was rewritten with underscores on export
    // ("خط, مياه" came back as "خط,_مياه") and a space file split it in two.
    function qField(v, delim) {
        v = String(v == null ? '' : v);
        const need = v.indexOf('"') >= 0 || /[\r\n]/.test(v) || v.indexOf(delim) >= 0 || (delim === ' ' && /\s/.test(v));
        return need ? '"' + v.replace(/"/g, '""').replace(/[\r\n]+/g, ' ') + '"' : v;
    }
    function splitFields(line, delim, keepEmpty) {
        const l = String(line);
        const out = []; let cur = '', q = false, has = false;
        for (let i = 0; i < l.length; i++) {
            const ch = l[i];
            if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else { q = !q; has = true; } continue; }
            if (!q && (delim === ' ' ? /\s/.test(ch) : ch === delim)) { if (cur !== '' || has || keepEmpty) { out.push(cur); cur = ''; has = false; } continue; }
            cur += ch;
        }
        if (cur !== '' || has || keepEmpty) out.push(cur);
        return out.map(x => x.trim());
    }

    function buildDelimited(list, opts) {
        opts = opts || {};
        const d = opts.prec == null ? 3 : opts.prec;
        const delim = DELIMS[opts.delim || 'comma'];
        const order = ORDERS[opts.order || 'PENZC'];
        let out = '';
        if (opts.header) out += order.map(c => HEADERS[c]).join(delim) + '\n';
        /* v3076 (Main 05:31): TXT / XYZ / PTS are exchange formats read by other survey programs, so an Arabic code is
           written as the same deterministic ASCII as GSI and SDR (CSV keeps UTF-8 with its BOM, for Excel). */
        const _chg = [];
        const codeOut = v => { const raw = String(v == null ? '' : v); if (!opts.asciiCode) return raw; const a = SC_asciiCode(raw); if (a !== raw) _chg.push([raw, a]); return a; };
        const fdec = (opts.prec == null) ? fexact : (v => (v == null || v === '' || !isFinite(v)) ? '' : Number(v).toFixed(d)); // v306 (Main 13:06, defect 7): the chosen decimals land in the file; with no choice the exact writer is unchanged
        ptsOf(list).forEach(p => {
            const clean = v => qField(v, delim); // v266: every delimiter quotes instead of rewriting the value
            const V = { id: clean(opts.asciiCode ? SC_asciiCode(String(p.id == null ? '' : p.id)) : p.id), e: fdec(p.e), n: fdec(p.n), z: fdec(p.z || 0), code: clean(codeOut(p.code || '')), lat: '', lon: '' };
            if (order.indexOf('lat') >= 0) {
                const ll = gridToLatLon(p.e, p.n, opts.sys || activeCoordSys);
                V.lat = ll.lat.toFixed(8); V.lon = ll.lon.toFixed(8);
            }
            out += order.map(c => V[c]).join(delim) + '\n';
        });
        try { window.SC_asciiChanged = _chg; } catch (_) { }
        return out;
    }

    function parseDelimited(raw, opts) {
        opts = opts || {};
        const delimKey = opts.delim || 'comma';
        const order = Array.isArray(opts.orderArr) ? opts.orderArr : ORDERS[opts.order || 'PENZC'];
        const skip = opts.skip || 0;
        const lines = raw.split(/\r?\n/).slice(skip);
        let added = 0;
        /* v3111 (FAIL 13): a short row used to shift the columns silently - a missing Northing made the height
           the northing and the point landed kilometres away - and a non-numeric row was dropped without a word.
           Now every rejected row is counted and reported to the user, and a numeric field that does not parse
           rejects the row instead of being read as the next column. */
        /* v3340 (Main 05:45): a field that carries a comma decimal is a number, not a truncated one. With any separator
           other than the comma itself, "12,75" reached parseFloat as 12 and the row was reported as imported, so the paste
           path and the file path disagreed on identical data. Every numeric field now goes through one reader: a comma is
           the decimal separator (and dots are grouping) when the separator is not the comma. A field that still does not
           parse rejects the row and is counted, so no wrong coordinate is ever imported silently. */
        const numField = v => {
            let t = String(v == null ? '' : v).trim();
            if (!t) return NaN;
            if (delimKey !== 'comma' && t.indexOf(',') >= 0) {
                if (t.indexOf('.') >= 0) t = t.replace(/\./g, '');
                t = t.replace(/,/g, '.');
            }
            return parseFloat(t);
        };
        let skipped = 0, shortRows = 0;
        const out = [];
        const minCols = order.length - (order.indexOf('code') >= 0 ? 1 : 0);
        lines.forEach(line => {
            const l = line.trim();
            if (!l) return;
            const cols = splitFields(l, DELIMS[delimKey], delimKey !== 'space');
            if (cols.length < minCols) { shortRows++; return; }
            const rec = {};
            order.forEach((c, i) => { rec[c] = cols[i]; });
            let e, n, z = 0, id = rec.id || '', code = rec.code || '';
            if (order.indexOf('lat') >= 0) {
                const lat = numField(rec.lat), lon = numField(rec.lon);
                if (isNaN(lat) || isNaN(lon)) return;
                const g = latLonToGrid(lat, lon, opts.sys || activeCoordSys);
                e = g.e; n = g.n;
            } else {
                e = numField(rec.e); n = numField(rec.n);
                if (!isFinite(e) || !isFinite(n)) { skipped++; return; }
                if (rec.z !== undefined && rec.z !== '' && !isFinite(numField(rec.z))) { skipped++; return; }
            }
            if (rec.z !== undefined && rec.z !== '') z = numField(rec.z) || 0;
            out.push({ type: 'point', id: id || ('PT' + (out.length + 1)), e: e, n: n, z: z, code: code, layer: 'POINTS' });
            added++;
        });
        out.skipped = skipped; out.shortRows = shortRows;
        return out;
    }

    // v258: ONE arc sampler for every exporter (SVG, PNG, GeoJSON, SHP). The angles are the arc's own span in world
    // angles - the same numbers SVG and PNG have always stroked - so all four files carry the same points.
    function arcSamplePts(ent, N) {
        N = N || 48;
        let a0 = ent.ccw ? -ent.startAngle : -ent.endAngle, a1 = ent.ccw ? -ent.endAngle : -ent.startAngle;
        while (a1 <= a0) a1 += Math.PI * 2;
        const out = [];
        const _az = Number.isFinite(Number(ent.center.z)) ? Number(ent.center.z) : (Number.isFinite(Number(ent.z)) ? Number(ent.z) : null);
        for (let i = 0; i <= N; i++) { const t = a0 + (a1 - a0) * i / N; const q = { e: ent.center.e + ent.radius * Math.cos(t), n: ent.center.n + ent.radius * Math.sin(t) }; if (_az !== null) q.z = _az; out.push(q); }
        return out;
    }

    // ---------------- GeoJSON (RFC 7946, WGS84 lon/lat) ----------------
    function buildGeoJSON(list, opts) {
        opts = opts || {};
        const feats = [];
        list.forEach(ent => {
            const props = { id: ent.id || '', code: ent.code || '', layer: ent.layer || '0' };
            if (ent.type === 'point') {
                const ll = gridToLatLon(ent.e, ent.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [+ll.lon.toFixed(8), +ll.lat.toFixed(8), +(ent.z || 0)] } });
            } else if (ent.type === 'line') {
                const a = gridToLatLon(ent.p1.e, ent.p1.n, activeCoordSys), b = gridToLatLon(ent.p2.e, ent.p2.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: [[+a.lon.toFixed(8), +a.lat.toFixed(8)].concat(Number.isFinite(ent.p1.z) ? [+ent.p1.z] : []), [+b.lon.toFixed(8), +b.lat.toFixed(8)].concat(Number.isFinite(ent.p2.z) ? [+ent.p2.z] : [])] } }); // v308 (Main 13:33): a vertex that has z keeps it, like the Point does
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                const cs = ent.pts.map(p => { const ll = gridToLatLon(p.e, p.n, activeCoordSys); return [+ll.lon.toFixed(8), +ll.lat.toFixed(8)].concat(Number.isFinite(p.z) ? [+p.z] : []); }); // v309 (Main 13:43): a vertex that has z keeps it
                if (ent.closed && cs.length > 2) {
                    cs.push(cs[0].slice());
                    feats.push({ type: 'Feature', properties: props, geometry: { type: 'Polygon', coordinates: [cs] } });
                } else {
                    feats.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: cs } });
                }
            } else if (ent.type === 'arc' && ent.center && ent.radius > 0) {
                // v258 (item 1): GeoJSON (RFC 7946) has no arc, so the arc is written as a LineString sampled over its own
                // span - the same 49 points SVG and DXF use. Before this the arc was not written at all.
                const cs = arcSamplePts(ent, 48).map(p => { const ll = gridToLatLon(p.e, p.n, activeCoordSys); return [+ll.lon.toFixed(8), +ll.lat.toFixed(8)].concat(Number.isFinite(Number(p.z)) && Number(p.z) !== 0 ? [+Number(p.z)] : []); }); // v300.9: arc elevation
                feats.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: cs } });
            } else if (ent.type === 'circle') {
                const ll = gridToLatLon(ent.center.e, ent.center.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: Object.assign({ radius_m: ent.radius }, props), geometry: { type: 'Point', coordinates: [+ll.lon.toFixed(8), +ll.lat.toFixed(8)].concat(Number.isFinite(Number(ent.center.z)) && Number(ent.center.z) !== 0 ? [+Number(ent.center.z)] : []) } });
            } else if (ent.type === 'text' && ent.text) {
                const ll = gridToLatLon(ent.e, ent.n, activeCoordSys);
                feats.push({ type: 'Feature', properties: Object.assign({ text: ent.text }, props), geometry: { type: 'Point', coordinates: [+ll.lon.toFixed(8), +ll.lat.toFixed(8)].concat(Number.isFinite(Number(ent.z)) && Number(ent.z) !== 0 ? [+Number(ent.z)] : []) } });
            }
        });
        return JSON.stringify({ type: 'FeatureCollection', generator: 'JannahCAD', crs_zone: activeCoordSys, features: feats }, null, feats.length > 3000 ? 0 : 2);
    }

    function parseGeoJSON(raw) {
        const gj = JSON.parse(raw);
        const feats = gj.type === 'FeatureCollection' ? gj.features : (gj.type === 'Feature' ? [gj] : []);
        const out = []; let nProj = 0, nBad = 0;
        /* v3113 (FAIL 15): a file that declares EPSG:3857 (Web Mercator) was read as if its metres were UTM,
           so every point landed in the wrong place with no warning. The declaration is now honoured: metres are
           converted back to longitude/latitude and then into the drawing system. */
        const _crsName = String((gj.crs && gj.crs.properties && gj.crs.properties.name) || '');
        const _merc = /3857|900913|web.?mercator/i.test(_crsName);
        let nMerc = 0;
        const _R = 6378137;
        const _mercToLL = (x, y) => ({ lon: x / _R * 180 / Math.PI, lat: (2 * Math.atan(Math.exp(y / _R)) - Math.PI / 2) * 180 / Math.PI });
        // v263 (Main 20:11 item 16): coordinates outside lon/lat range are projected E,N (read as they are), never turned into null
        const toGrid = c => {
            if (_merc) {
                if (!c || typeof c[0] !== 'number' || typeof c[1] !== 'number') return null;
                const ll0 = _mercToLL(+c[0], +c[1]);
                if (!isFinite(ll0.lat) || !isFinite(ll0.lon)) return null;
                const g0 = latLonToGrid(ll0.lat, ll0.lon, activeCoordSys);
                nMerc++;
                return g0;
            } if (!c || typeof c[0] !== 'number' || typeof c[1] !== 'number') return null; const x = +c[0], y = +c[1]; if (!isFinite(x) || !isFinite(y)) return null; if (Math.abs(x) <= 180 && Math.abs(y) <= 90) { const r = latLonToGrid(y, x, activeCoordSys); return (r && isFinite(r.e) && isFinite(r.n)) ? r : null; } nProj++; return { e: x, n: y }; };
        /* v3115 (FAIL 10): a feature whose geometry was a Multi* type or a GeometryCollection, or had no geometry at all,
           was dropped in silence - the file imported and the features simply were not there. Every geometry is now read
           (a Multi* is expanded, a collection is walked), and anything that still cannot be read is counted and reported. */
        let nSkip = 0, nHoles = 0;
        const addGeom = (g, p, lay) => {
            if (!g || !g.type) { nSkip++; return; }
            const t = g.type;
            if (t === 'GeometryCollection') { const gs = Array.isArray(g.geometries) ? g.geometries : []; if (!gs.length) { nSkip++; return; } gs.forEach(x => addGeom(x, p, lay)); return; }
            if (t === 'MultiPoint' || t === 'MultiLineString' || t === 'MultiPolygon') {
                const cs = Array.isArray(g.coordinates) ? g.coordinates : [];
                if (!cs.length) { nSkip++; return; }
                const inner = t === 'MultiPoint' ? 'Point' : (t === 'MultiLineString' ? 'LineString' : 'Polygon');
                cs.forEach(c => addGeom({ type: inner, coordinates: c }, p, lay));
                return;
            }
            if (t === 'Point' && g.coordinates) {
                const gr = toGrid(g.coordinates); if (!gr) { nBad++; return; }
                if (p.radius_m) out.push({ type: 'circle', center: { e: gr.e, n: gr.n }, radius: p.radius_m, layer: lay });
                else if (p.text) out.push({ type: 'text', e: gr.e, n: gr.n, text: p.text, layer: lay });
                else out.push({ type: 'point', id: p.id || p.name || ('GJ' + (out.length + 1)), e: gr.e, n: gr.n, z: g.coordinates[2] || 0, code: p.code || '', layer: 'POINTS' });
                return;
            }
            if ((t === 'LineString' || t === 'Polygon') && g.coordinates) {
                /* v3118 (FAIL 16): a Polygon was read from its outer ring only, so every interior ring (a courtyard, an
                   excluded area) was dropped without a word and the plot imported as a solid block. Each interior ring is
                   now imported as its own closed line - the same thing the KML reader does with the same shape - and the
                   number of them is reported, because the drawing has no polygon-with-hole object to put them in. */
                const rings = t === 'Polygon' ? g.coordinates : [g.coordinates];
                if (!Array.isArray(rings) || !rings.length) { nSkip++; return; }
                let drew = 0;
                for (let ri = 0; ri < rings.length; ri++) {
                    const ring = rings[ri];
                    if (!Array.isArray(ring)) { nSkip++; continue; }
                    const pts = ring.map(c => { const gr = toGrid(c); return gr ? { e: gr.e, n: gr.n, z: (c && Number.isFinite(c[2])) ? +c[2] : 0 } : null; }).filter(Boolean);
                    if (pts.length < ring.length) { nBad++; continue; }
                    if (t === 'Polygon' && pts.length > 1) pts.pop();
                    out.push({ type: 'pline', pts: pts, closed: t === 'Polygon', layer: lay });
                    drew++; if (ri > 0) nHoles++;
                }
                if (!drew) return;
                return;
            }
            nSkip++;
        };
        feats.forEach(f => { const g = f.geometry || {}, p = f.properties || {}; addGeom(g, p, p.layer || 'IMPORT'); });
        try { if (window.SC_toast && nMerc) window.SC_toast('GeoJSON: ' + nMerc + ' coordinate(s) were Web Mercator (EPSG:3857) and were converted to the drawing system. / ' + nMerc + ' \u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a EPSG:3857 \u062a\u0645 \u062a\u062d\u0648\u064a\u0644\u0647\u0627 \u0625\u0644\u0649 \u0646\u0638\u0627\u0645 \u0627\u0644\u0631\u0633\u0645.', 9000); } catch (_) { }
        try { if (window.SC_toast && (nProj || nBad || nSkip)) window.SC_toast('GeoJSON: ' + (nProj ? nProj + ' coordinate(s) are outside longitude/latitude range and were read as projected E,N as they are. ' : '') + (nBad ? nBad + ' feature(s) had invalid coordinates and were not imported. ' : '') + (nSkip ? nSkip + ' feature(s) had a geometry type this app cannot read and were not imported. ' : '') + (nHoles ? nHoles + ' interior ring(s) (holes) were imported as separate closed lines.' : ''), 9000); } catch (_) { }
        return out;
    }

    // ---------------- GPX 1.1 ----------------
    function buildGPX(list) {
        let wpts = '', trks = '';
        ptsOf(list).forEach(p => {
            const ll = gridToLatLon(p.e, p.n, activeCoordSys);
            wpts += '<wpt lat="' + ll.lat.toFixed(10) + '" lon="' + ll.lon.toFixed(10) + '"><ele>' + fnum(p.z || 0, 3) + '</ele><name>' + escXml(p.id) + '</name><cmt>' + escXml(p.code || '') + '</cmt></wpt>\n';
        });
        list.forEach((ent, i) => {
            if (ent.type !== 'pline' && ent.type !== 'rect' && ent.type !== 'line') return;
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts;
            trks += '<trk>' + (ent.id ? '<name>' + escXml(ent.id) + '</name>' : '') + '<trkseg>\n';
            pts.forEach(p => {
                const ll = gridToLatLon(p.e, p.n, activeCoordSys);
                trks += '<trkpt lat="' + ll.lat.toFixed(10) + '" lon="' + ll.lon.toFixed(10) + '"><ele>' + fnum(p.z || 0, 3) + '</ele></trkpt>\n';
            });
            trks += '</trkseg></trk>\n';
        });
        return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="JannahCAD" xmlns="http://www.topografix.com/GPX/1/1">\n' + wpts + trks + '</gpx>';
    }

    function parseGPX(raw) {
        const out = [];
        // v273 (Main 09:28): a lat/lon that cannot be a WGS84 position (projected E/N pasted into a GPX, or a NaN) is REJECTED and
        // counted, never turned into a point with e=NaN. A <rte> is read like a track instead of being ignored (the reviewer's
        // rte file came back as "0 points, NOTHING FOUND IN GPX").
        let rejected = 0;
        const okLL = (lat, lon) => isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
        // v274 (Main): the order of the attributes inside a GPX tag is free (lon before lat is valid GPX 1.1), and a track or
        // route point carries its elevation in <ele>. Before this, a lon-first file read as 0 points and every track point came
        // back with z=0 even though our own export wrote <ele>. Both are read here without depending on attribute order.
        const at = (tag, name) => { const r = new RegExp('\\b' + name + '\\s*=\\s*"([^"]*)"', 'i').exec(tag); return r ? parseFloat(r[1]) : NaN; };
        const unesc = v => String(v).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
        const eleOf = inner => { const e = /<ele>([^<]*)<\/ele>/i.exec(inner); return e ? (parseFloat(e[1]) || 0) : 0; };
        let m;
        const wptRe = /<wpt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/wpt>)/gi;
        while ((m = wptRe.exec(raw)) !== null) {
            const lat = at(m[1], 'lat'), lon = at(m[1], 'lon');
            if (!okLL(lat, lon)) { rejected++; continue; }
            const inner = m[2] || '';
            const nm0 = /<name>([^<]*)<\/name>/i.exec(inner); const nm = nm0 ? unesc(nm0[1]) : '';
            const cm = /<cmt>([^<]+)<\/cmt>/i.exec(inner) || /<desc>([^<]+)<\/desc>/i.exec(inner) || /<sym>([^<]+)<\/sym>/i.exec(inner) || /<type>([^<]+)<\/type>/i.exec(inner); // B6: the feature code is the comment, else the description, else the symbol, else the type
            const gr = latLonToGrid(lat, lon, activeCoordSys);
            out.push({ type: 'point', id: nm ? nm : ('WPT' + (out.length + 1)), e: gr.e, n: gr.n, z: eleOf(inner), code: cm ? unesc(cm[1]) : '', layer: 'POINTS' });
        }
        // v273: <rte>/<rtept> (a route) - same treatment as a track segment
        const seg = (tag, ptTag) => {
            const segRe = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi');
            let s;
            while ((s = segRe.exec(raw)) !== null) {
                const pts = [];
                const pRe = new RegExp('<' + ptTag + '\\b([^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/' + ptTag + '>)', 'gi');
                let t;
                while ((t = pRe.exec(s[1])) !== null) {
                    const lat = at(t[1], 'lat'), lon = at(t[1], 'lon');
                    if (!okLL(lat, lon)) { rejected++; continue; }
                    const gr = latLonToGrid(lat, lon, activeCoordSys);
                    pts.push({ e: gr.e, n: gr.n, z: eleOf(t[2] || '') });
                }
                if (pts.length > 1) out.push({ type: 'pline', pts: pts, closed: false, layer: 'IMPORT' });
            }
        };
        seg('rte', 'rtept'); seg('trkseg', 'trkpt');
        window.SC_gpxRejected = rejected;
        return out;
    }

    // ---------------- JSON dump ----------------
    function buildJSON(list) {
        return JSON.stringify({ app: 'SurveyCAD Pro', kind: 'entities-export', sys: activeCoordSys, count: list.length, entities: list }, null, list.length > 3000 ? 0 : 2);
    }

    // ---------------- LandXML 1.2 ----------------
    function buildLandXML(list) {
        const now = new Date();
        let cgps = '';
        ptsOf(list).forEach(p => {
            cgps += '<CgPoint name="' + escXml(p.id) + '" oID="' + escXml(p.id) + '"' + (p.code ? ' code="' + escXml(p.code) + '"' : '') + '>' +
                fexact(p.n) + ' ' + fexact(p.e) + ' ' + fexact(p.z || 0) + '</CgPoint>\n';
        });
        // v274 (Main 19:35): lines and polylines were not written at all (the importer reads them back as Line elements). Each line / polyline / rect becomes one Alignment whose CoordGeom holds one Line per segment (Start/End = northing easting); a closed polyline gets its closing segment. Arcs, circles and text have no Line form here: they are counted in a comment, never dropped silently.
        let aligns = '', nAl = 0; const skip = {};
        const seg = (a, b) => { const L = Math.hypot(b.e - a.e, b.n - a.n); return { L, x: '<Line length="' + fexact(L) + '"><Start>' + fexact(a.n) + ' ' + fexact(a.e) + '</Start><End>' + fexact(b.n) + ' ' + fexact(b.e) + '</End></Line>\n' }; };
        (list || []).forEach(en => {
            let P = null;
            if (en.type === 'line' && en.p1 && en.p2) P = [en.p1, en.p2];
            else if ((en.type === 'pline' || en.type === 'rect') && en.pts && en.pts.length > 1) { P = en.pts.slice(); if (en.closed || en.type === 'rect') P.push(en.pts[0]); }
            else if (en.type !== 'point') { skip[en.type] = (skip[en.type] || 0) + 1; return; }
            if (!P) return;
            let body = '', tot = 0;
            for (let i = 0; i + 1 < P.length; i++) { const s = seg(P[i], P[i + 1]); body += s.x; tot += s.L; }
            nAl++;
            aligns += '<Alignment name="' + escXml((en.layer || '0') + '_' + nAl) + '" length="' + fexact(tot) + '" staStart="0"><CoordGeom>\n' + body + '</CoordGeom></Alignment>\n';
        });
        window.SC_lxSkipped = skip;
        const sk = Object.keys(skip).map(k => skip[k] + ' ' + k).join(', ');
        return '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<LandXML xmlns="http://www.landxml.org/schema/LandXML-1.2" version="1.2" date="' + now.toISOString().slice(0, 10) + '" time="' + now.toISOString().slice(11, 19) + '">\n' +
            '<Units><Metric areaUnit="squareMeter" linearUnit="meter" volumeUnit="cubicMeter" temperatureUnit="celsius" pressureUnit="milliBars"/></Units>\n' +
            '<Project name="JannahCAD Export"/>\n<CgPoints>\n' + cgps + '</CgPoints>\n' + (aligns ? '<Alignments>\n' + aligns + '</Alignments>\n' : '') + (sk ? '<!-- not written (no LandXML line form): ' + sk + ' -->\n' : '') + '</LandXML>\n';
    }

    // ---------------- SVG (vector drawing) ----------------
    function layerColor(lay) {
        const l = (typeof layers !== 'undefined' && layers.get(lay));
        return (l && l.color) || '#58a6ff';
    }
    // v259 (Main, 04:04): a printed sheet or image shows what the screen shows. A layer that is off is not printed unless
    // the user asks for every layer. Data files (DXF, GeoJSON, SHP, TXT, KML) never pass through this filter: they travel
    // to other programs and must keep every item.
    function printVisible(ent) { try { const l = layers.get(ent.layer); return !l || l.visible !== false; } catch (e) { return true; } }
    function printList(list, mode) { const a = list || []; return (mode === 'all') ? a : a.filter(printVisible); }
    function inView(list, win) { return list.filter(en => { const q = extentsOf([en]), pad = en.type === 'text' ? (en.h || 0) * String(en.text || '').length : 0; return !(q.x1 + pad < win.x0 || q.x0 - pad > win.x1 || q.y1 < win.y0 || q.y0 > win.y1); }); }
    function viewCount(list) { const a = screenToWorld(0, 0), b = screenToWorld(width, height); return inView(list, { x0: Math.min(a.e, b.e), x1: Math.max(a.e, b.e), y0: Math.min(a.n, b.n), y1: Math.max(a.n, b.n) }).length; }
    function extentsOf(list) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        function eat(e, n) { x0 = Math.min(x0, e); y0 = Math.min(y0, n); x1 = Math.max(x1, e); y1 = Math.max(y1, n); }
        list.forEach(ent => {
            if (ent.type === 'point') eat(ent.e, ent.n);
            else if (ent.type === 'line') { eat(ent.p1.e, ent.p1.n); eat(ent.p2.e, ent.p2.n); }
            else if (ent.type === 'pline' || ent.type === 'rect') ent.pts.forEach(p => eat(p.e, p.n));
            else if (ent.type === 'circle' || ent.type === 'arc') { eat(ent.center.e - ent.radius, ent.center.n - ent.radius); eat(ent.center.e + ent.radius, ent.center.n + ent.radius); }
            else if (ent.type === 'text') eat(ent.e, ent.n);
        });
        if (x0 === Infinity) { x0 = 0; y0 = 0; x1 = 100; y1 = 100; }
        return { x0, y0, x1, y1 };
    }

    // v257 (16): a patterned fill exports as a solid tint for now. Never silent: the count goes in the export summary and the
    // next-version promise sits on the same line. One message per export, the same way the PDF lost-character note works.
    function noteTint(n) {
        window.SC_fmtNotes = { tint: n };
        if (!(n > 0)) return;
        const m = n + ' fill(s) whose pattern is too dense to draw at this size were filled solid instead of hatched (nothing is left blank) / ' + n + ' \u062a\u0639\u0628\u0626\u0629 \u0646\u0642\u0634\u0647\u0627 \u0623\u0643\u062b\u0641 \u0645\u0646 \u0623\u0646 \u062a\u0631\u0633\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u062d\u062c\u0645\u060c \u0641\u062a\u0645\u062a \u062a\u0639\u0628\u0626\u0629 \u0645\u0635\u0645\u062a\u0629 \u0645\u0643\u0627\u0646 \u0627\u0644\u0646\u0642\u0634 (\u0644\u0627 \u064a\u0638\u0647\u0631 \u0634\u064a\u0621 \u0641\u0627\u0631\u063a\u0627)';
        try { if (window.SC_toast) SC_toast(m, 9000); } catch (_) { }
        try { cmdPrompt.innerText = m; } catch (_) { }
    }

    function buildSVG(list, opts) {
        opts = opts || {};
        list = printList(list, opts.layers); // v259: SVG is a sheet, so it follows the screen's layers
        const ex = extentsOf(list);
        const padX = (ex.x1 - ex.x0) * 0.05 + 1e-6, padY = (ex.y1 - ex.y0) * 0.05 + 1e-6;
        const W = 1000, H = Math.max(200, Math.round(W * ((ex.y1 - ex.y0 + 2 * padY) / (ex.x1 - ex.x0 + 2 * padX))));
        const sc = (e, n) => [ ((e - ex.x0 + padX) / (ex.x1 - ex.x0 + 2 * padX)) * W, H - ((n - ex.y0 + padY) / (ex.y1 - ex.y0 + 2 * padY)) * H ];
        const _den = ex.x1 - ex.x0 + 2 * padX, _den2 = ex.y1 - ex.y0 + 2 * padY, _kx = W / _den;
        const _oxs = ((padX - ex.x0) / _den) * W, _oys = H + ((ex.y0 - padY) / _den2) * H; // the same frame SC_drawHatch uses, in this image's pixels
        let body = ''; let _nTint = 0, _cpN = 0;
        list.forEach(ent => {
            const col = ent.color || layerColor(ent.layer);
            if (ent.type === 'point') {
                const [x, y] = sc(ent.e, ent.n);
                body += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="4" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
                body += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="1.2" fill="' + col + '"/>';
                // v281: the sheet writes the same label fields as the PDF (code, name, Z), stacked top to bottom,
                // each line in the colour it has on screen. Arabic letters go in as plain text (the file is UTF-8).
                { let _pl = []; try { _pl = (window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : []) || []; } catch (_) { _pl = []; }
                  if (!_pl.length && ent.id) _pl = [{ t: String(ent.id), col: col }];
                  _pl = _pl.filter(ln => ln && String(ln.t == null ? '' : ln.t) !== '');
                  // a point on the bottom or top edge keeps its whole label inside the sheet
                  let _dy = 0; const _lh = 12, _top = y - 5;
                  if (_pl.length) { const _bot = _top + (_pl.length - 1) * _lh + _lh * 0.8; if (_bot > H - 2) _dy = (H - 2) - _bot; if (_top + _dy < 10) _dy = 10 - _top; }
                  _pl.forEach((ln, _i) => { const _t = String(ln.t); const _lc = col; // the sheet keeps one colour per point (layer colour), so an existing file does not change
                    body += '<text x="' + (x + 7).toFixed(2) + '" y="' + (_top + _i * _lh + _dy).toFixed(2) + '" font-size="12" fill="' + _lc + '" font-family="monospace">' + escXml(_t) + '</text>'; }); }
            } else if (ent.type === 'line') {
                const [x1, y1] = sc(ent.p1.e, ent.p1.n), [x2, y2] = sc(ent.p2.e, ent.p2.n);
                body += '<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '" stroke="' + col + '" stroke-width="1.5"/>';
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                const pp = ent.pts.map(p => { const [x, y] = sc(p.e, p.n); return x.toFixed(2) + ',' + y.toFixed(2); }).join(' ');
                const _hf = window.SC_hatchFill(ent);
                if (_hf) {
                    let d = ''; _hf.loops.forEach(L => { L.forEach((p, i) => { const [x, y] = sc(p.e, p.n); d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); }); d += 'Z'; });
                    if (_hf.solid) body += '<path d="' + d + '" fill="' + col + '" fill-rule="evenodd" opacity="0.9"/>';
                    else {
                        const _pl = window.SC_hatchPlan(ent, { px: _kx, ox: _oxs, oy: _oys, x0: 0, y0: 0, x1: W, y1: H });
                        if (!_pl || _pl.fallback) { _nTint++; body += '<path d="' + d + '" fill="' + col + '" fill-rule="evenodd" opacity="0.35"/>'; }
                        else {
                            const _id = 'hp' + (_cpN++);
                            body += '<clipPath id="' + _id + '"><path d="' + d + '" clip-rule="evenodd"/></clipPath><g clip-path="url(#' + _id + ')">';
                            if (_pl.segs && _pl.segs.length) { let pd = ''; for (let i = 0; i < _pl.segs.length; i += 4) { const [ax, ay] = sc(_pl.segs[i], _pl.segs[i + 1]), [bx, by] = sc(_pl.segs[i + 2], _pl.segs[i + 3]); pd += 'M' + ax.toFixed(2) + ' ' + ay.toFixed(2) + 'L' + bx.toFixed(2) + ' ' + by.toFixed(2); } body += '<path d="' + pd + '" fill="none" stroke="' + col + '" stroke-width="' + (_pl.lw * _kx).toFixed(2) + '" opacity="' + _pl.alpha + '"/>'; }
                            if (_pl.dots && _pl.dots.length) { let pd = ''; const r = (_pl.dotR || 0.6 / _kx) * _kx; for (let i = 0; i < _pl.dots.length; i += 2) { const [x, y] = sc(_pl.dots[i], _pl.dots[i + 1]); pd += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="' + col + '" opacity="' + _pl.alpha + '"/>'; } body += pd; }
                            if (_pl.circles && _pl.circles.length) { for (let i = 0; i < _pl.circles.length; i += 3) { const [x, y] = sc(_pl.circles[i], _pl.circles[i + 1]); body += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + (_pl.circles[i + 2] * _kx).toFixed(2) + '" fill="' + col + '" opacity="' + _pl.alpha + '"/>'; } }
                            if (_pl.tris && _pl.tris.length) { let pd = ''; for (let i = 0; i < _pl.tris.length; i += 6) { const [ax, ay] = sc(_pl.tris[i], _pl.tris[i + 1]), [bx, by] = sc(_pl.tris[i + 2], _pl.tris[i + 3]), [cx2, cy2] = sc(_pl.tris[i + 4], _pl.tris[i + 5]); pd += 'M' + ax.toFixed(2) + ' ' + ay.toFixed(2) + 'L' + bx.toFixed(2) + ' ' + by.toFixed(2) + 'L' + cx2.toFixed(2) + ' ' + cy2.toFixed(2) + 'Z'; } body += '<path d="' + pd + '" fill="none" stroke="' + col + '" stroke-width="' + (_pl.lw * _kx).toFixed(2) + '" opacity="' + _pl.alpha + '"/>'; }
                            body += '</g>';
                        }
                    }
                }
                body += (ent.closed ? '<polygon points="' : '<polyline points="') + pp + '" fill="none" stroke="' + col + '" stroke-width="1.5"' + (ent.closed ? '/>' : '/>');
            } else if (ent.type === 'circle') {
                const [cx, cy] = sc(ent.center.e, ent.center.n);
                const r = (ent.radius / (ex.x1 - ex.x0 + 2 * padX)) * W;
                body += '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
            } else if (ent.type === 'arc') {
                // v256: an arc is an arc, not a full circle. Sampled with the same angles the DXF writer uses, so SVG and DXF agree.
                // v258: one sampler for every exporter, so SVG and GeoJSON and SHP carry identical points.
                const pp = arcSamplePts(ent, 48).map(p => { const [px, py] = sc(p.e, p.n); return px.toFixed(2) + ',' + py.toFixed(2); });
                body += '<polyline points="' + pp.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
            } else if (ent.type === 'text' && ent.text) {
                const [x, y] = sc(ent.e, ent.n);
                const kx = W / (ex.x1 - ex.x0 + 2 * padX), fs = ent.h > 0 ? ent.h * kx : 14, deg = -(ent.angle || 0) * 180 / Math.PI, wf = ent.wf > 0 ? ent.wf : 1;
                const _A = window.SC_textAlign(ent), lines = String(ent.text).split('\n'), tsp = lines.map((t, i) => '<tspan x="0" dy="' + (i ? (fs * 1.25).toFixed(2) : 0) + '">' + escXml(t) + '</tspan>').join('');
                body += '<text transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + deg.toFixed(4) + ')' + (wf !== 1 ? ' scale(' + wf + ' 1)' : '') + '" x="0" y="0" font-size="' + fs.toFixed(3) + '"' + (_A.hf ? ' text-anchor="' + (_A.hf === 0.5 ? 'middle' : 'end') + '"' : '') + (_A.vf ? ' dominant-baseline="' + (_A.vf === 0.5 ? 'central' : (_A.vf === 1 ? 'hanging' : 'text-bottom')) + '"' : '') + ' fill="' + col + '" font-family="monospace">' + tsp + '</text>';
            }
        });
        noteTint(_nTint);
        return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">\n' +
            '<rect width="100%" height="100%" fill="' + (opts.bg || '#0a0e14') + '"/>\n' + body + '</svg>\n';
    }

    // v258: the PNG frame decision in ONE place, so the Save As note can never disagree with the file that is written.
    // The rule is the PDF's (js/saveas.js pdfHuge): a drawing more than 40 screen widths wide cannot show a 100 m arc
    // in a 1600 px image - the arc lands under one pixel and reads as a straight line - so the image is the current view.
    function pngFrame(list, opts) {
        const _area = (opts && opts.area) || '';
        list = printList(list, opts && opts.layers); // v259: the frame is measured on the items the image will actually hold
        try {
            const _w = (typeof width === 'number' ? width : 0), _sc = (typeof scale === 'number' && scale > 0 ? scale : 1);
            if (_w > 0 && typeof screenToWorld === 'function') {
                const _ex = extentsOf(list), _vw = _w / _sc, _ext = Math.max(_ex.x1 - _ex.x0, _ex.y1 - _ex.y0);
                const _winOf = () => {
                    const _a = screenToWorld(0, 0), _b = screenToWorld(_w, (typeof height === 'number' ? height : 0));
                    const win = { x0: Math.min(_a.e, _b.e), x1: Math.max(_a.e, _b.e), y0: Math.min(_a.n, _b.n), y1: Math.max(_a.n, _b.n) };
                    return (isFinite(win.x0) && win.x1 > win.x0 && win.y1 > win.y0) ? win : null;
                };
                // v258: the user's choice wins. 'view' = the part on screen, 'all' = the whole drawing, anything else = the
                // PDF's 40x rule (a drawing more than 40 screen widths wide would put a 100 m arc under one pixel).
                if (_area === 'view') { const _v = _winOf(); if (_v) return { view: true, win: _v, ext: _ext, vw: _vw }; }
                else if (_area !== 'all' && _ext > _vw * 40) { const _v = _winOf(); if (_v) return { view: true, win: _v, ext: _ext, vw: _vw }; }
                return { view: false, ext: _ext, vw: _vw };
            }
        } catch (e) { }
        return { view: false };
    }

    // ---------------- PNG (full drawing rendered offscreen from extents) ----------------
    function buildPNGDataURL(opts) {
        opts = opts || {};
        let list = printList(window.SC_exportScope || entities, opts.layers); // v259: the image shows what the screen shows
        let ex = extentsOf(list);
        // v258 (item 4): same rule as the PDF export, decided by pngFrame (the Save As screen shows the same answer).
        let _framedView = false;
        const _fr = pngFrame(list, opts);
        if (_fr.view) {
            list = (typeof inView === 'function') ? inView(list, _fr.win) : list;
            ex = _fr.win; _framedView = true;
        }
        const _padF = _framedView ? 0 : 0.05;
        const padX = (ex.x1 - ex.x0) * _padF + 1e-6, padY = (ex.y1 - ex.y0) * _padF + 1e-6;
        const W = 1600, H = Math.max(320, Math.round(W * ((ex.y1 - ex.y0 + 2 * padY) / (ex.x1 - ex.x0 + 2 * padX))));
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = opts.bg || '#0a0e14';
        ctx.fillRect(0, 0, W, H);
        const sc = (e, n) => [((e - ex.x0 + padX) / (ex.x1 - ex.x0 + 2 * padX)) * W, H - ((n - ex.y0 + padY) / (ex.y1 - ex.y0 + 2 * padY)) * H];
        ctx.lineWidth = 2; let _nTint = 0;
        const _den = ex.x1 - ex.x0 + 2 * padX, _den2 = ex.y1 - ex.y0 + 2 * padY, _kx = W / _den;
        const _oxs = ((padX - ex.x0) / _den) * W, _oys = H + ((ex.y0 - padY) / _den2) * H; // the same frame SC_drawHatch uses, in this image's pixels
        list.forEach(ent => {
            const col = ent.color || layerColor(ent.layer);
            ctx.strokeStyle = col; ctx.fillStyle = col;
            if (ent.type === 'point') {
                const [x, y] = sc(ent.e, ent.n);
                ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
                if (ent.id) { ctx.font = '20px monospace'; ctx.fillText(String(ent.id), x + 10, y - 8); }
            } else if (ent.type === 'line') {
                const [x1, y1] = sc(ent.p1.e, ent.p1.n), [x2, y2] = sc(ent.p2.e, ent.p2.n);
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                const _hf = window.SC_hatchFill(ent);
                if (_hf) {
                    const _hp = new Path2D(); _hf.loops.forEach(L => { L.forEach((p, i) => { const [x, y] = sc(p.e, p.n); if (i) _hp.lineTo(x, y); else _hp.moveTo(x, y); }); _hp.closePath(); });
                    const _a0 = ctx.globalAlpha;
                    if (_hf.solid) { ctx.globalAlpha = 0.9; ctx.fill(_hp, 'evenodd'); }
                    else {
                        const _pl = window.SC_hatchPlan(ent, { px: _kx, ox: _oxs, oy: _oys, x0: 0, y0: 0, x1: W, y1: H });
                        if (!_pl || _pl.fallback) { _nTint++; ctx.globalAlpha = 0.35; ctx.fill(_hp, 'evenodd'); }
                        else {
                            ctx.save(); ctx.clip(_hp, 'evenodd'); ctx.globalAlpha = _pl.alpha; ctx.lineWidth = Math.max(0.6, _pl.lw * _kx);
                            if (_pl.segs && _pl.segs.length) { const _sp = new Path2D(); for (let i = 0; i < _pl.segs.length; i += 4) { const [ax, ay] = sc(_pl.segs[i], _pl.segs[i + 1]), [bx, by] = sc(_pl.segs[i + 2], _pl.segs[i + 3]); _sp.moveTo(ax, ay); _sp.lineTo(bx, by); } ctx.stroke(_sp); }
                            if (_pl.dots && _pl.dots.length) { const r = Math.max(0.6, (_pl.dotR || 0.6 / _kx) * _kx); for (let i = 0; i < _pl.dots.length; i += 2) { const [x, y] = sc(_pl.dots[i], _pl.dots[i + 1]); ctx.fillRect(x - r, y - r, r * 2, r * 2); } }
                            if (_pl.circles && _pl.circles.length) { ctx.beginPath(); for (let i = 0; i < _pl.circles.length; i += 3) { const [x, y] = sc(_pl.circles[i], _pl.circles[i + 1]); const r = Math.max(0.6, _pl.circles[i + 2] * _kx); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); } ctx.fill(); }
                            if (_pl.tris && _pl.tris.length) { const _tp = new Path2D(); for (let i = 0; i < _pl.tris.length; i += 6) { const [ax, ay] = sc(_pl.tris[i], _pl.tris[i + 1]), [bx, by] = sc(_pl.tris[i + 2], _pl.tris[i + 3]), [cx2, cy2] = sc(_pl.tris[i + 4], _pl.tris[i + 5]); _tp.moveTo(ax, ay); _tp.lineTo(bx, by); _tp.lineTo(cx2, cy2); _tp.closePath(); } ctx.stroke(_tp); }
                            ctx.restore();
                        }
                    }
                    ctx.globalAlpha = _a0;
                }
                ctx.beginPath();
                ent.pts.forEach((p, i) => { const [x, y] = sc(p.e, p.n); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
                if (ent.closed) ctx.closePath();
                ctx.stroke();
            } else if (ent.type === 'circle') {
                const [cx, cy] = sc(ent.center.e, ent.center.n);
                const r = (ent.radius / (ex.x1 - ex.x0 + 2 * padX)) * W;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            } else if (ent.type === 'arc') {
                // v256: an arc is stroked along its own start and end angle, never as a full ring
                const _ap = arcSamplePts(ent, 48);
                ctx.beginPath();
                for (let i = 0; i < _ap.length; i++) { const [px, py] = sc(_ap[i].e, _ap[i].n); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
                ctx.stroke();
            } else if (ent.type === 'text' && ent.text) {
                const [x, y] = sc(ent.e, ent.n);
                const _A = window.SC_textAlign(ent);
                // v257 (1b): real height, real rotation and the width factor, the same numbers SVG and PDF use.
                const _kx = W / (ex.x1 - ex.x0 + 2 * padX), _fs = ent.h > 0 ? ent.h * _kx : 14, _wf = ent.wf > 0 ? ent.wf : 1, _ang = -(ent.angle || 0);
                ctx.save(); ctx.translate(x, y); if (_ang) ctx.rotate(_ang); if (_wf !== 1) ctx.scale(_wf, 1);
                ctx.font = _fs.toFixed(2) + 'px monospace';
                ctx.textAlign = _A.h; ctx.textBaseline = _A.v === 'middle' ? 'middle' : (_A.v === 'top' ? 'top' : (_A.v === 'bottom' ? 'bottom' : 'alphabetic'));
                String(ent.text).split('\n').forEach((ln, i) => { if (ln) ctx.fillText(ln, 0, i * _fs * 1.25); });
                ctx.restore();
            }
        });
        noteTint(_nTint);
        return cv.toDataURL('image/png');
    }
    function dataURLtoBytes(durl) {
        const b64 = durl.split(',')[1];
        const bin = atob(b64);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        return u8;
    }

    // ---------------- minimal vector PDF (one page, A4 landscape) ----------------
    function pdfEscape(s) {
        return String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)').replace(/[^\x20-\x7E]/g, ch => {
            const k = ch.charCodeAt(0);
            if (k >= 0xA0 && k <= 0xFF) return '\\' + k.toString(8).padStart(3, '0'); // Latin-1 (degree, plus-minus, accents) is in the PDF font
            window.__pdfLost = (window.__pdfLost || 0) + 1; return '?';
        });
    }
    function hexRgb(hex) {
        const m = /^#?([0-9a-f]{6})/i.exec(hex || '#58a6ff');
        const v = parseInt(m ? m[1] : '58a6ff', 16);
        return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
    }
    // text with characters outside Latin-1 (Arabic etc.) is shaped by the browser, drawn on a canvas and embedded as a 1-bit stencil image painted in the text colour
    function pdfNeedsImg(t) { return /[^\x00-\xFF]/.test(String(t)); }
    function pdfTextImg(txt, hPt, rtlForce) {
        try {
            const PX = 64, f = PX + 'px "Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif';
            const cv = document.createElement('canvas'), g = cv.getContext('2d');
            // v262 (Main 18:48): the text object's own rtl flag decides the direction, as it does on screen; a string with
            // Arabic in an ltr object printed reversed ("Plot \u0628" came out "\u0628 Plot").
            const _fs = /[\u0590-\u08FF\uFB1D-\uFEFF]|[A-Za-z]/.exec(txt);
            const rtl = _fs ? /[\u0590-\u08FF\uFB1D-\uFEFF]/.test(_fs[0]) : ((rtlForce === true || rtlForce === false) ? rtlForce : /[\u0590-\u08FF\uFB1D-\uFEFF]/.test(txt));
            g.font = f; g.direction = rtl ? 'rtl' : 'ltr';
            const w = Math.min(4000, Math.ceil(g.measureText(txt).width) + 8), h = Math.ceil(PX * 1.6);
            cv.width = w; cv.height = h;
            const g2 = cv.getContext('2d'); g2.font = f; g2.direction = rtl ? 'rtl' : 'ltr'; g2.textAlign = 'left'; g2.textBaseline = 'alphabetic'; g2.fillStyle = '#000';
            const base = Math.round(PX * 1.15);
            if (rtl) { g2.textAlign = 'right'; g2.fillText(txt, w - 4, base); } else g2.fillText(txt, 4, base);
            const d = g2.getImageData(0, 0, w, h).data, rb = (w + 7) >> 3;
            let bin = '';
            for (let y = 0; y < h; y++) {
                for (let bx = 0; bx < rb; bx++) {
                    let by = 0;
                    for (let k = 0; k < 8; k++) { const x = bx * 8 + k; const ink = x < w && d[(y * w + x) * 4 + 3] > 110; by = (by << 1) | (ink ? 0 : 1); }
                    bin += String.fromCharCode(by);
                }
            }
            const k = hPt / PX;
            return { w: w, h: h, bin: bin, wPt: w * k, hPt: h * k, below: (h - base) * k };
        } catch (_) { return null; }
    }
    // v259: paper sizes at closure level, so the sheet label and the save screen's note read the same table.
    const PAPER = { A4: [297, 210], A3: [420, 297], A2: [594, 420], A1: [841, 594], A0: [1189, 841] };
    const MMPT = 72 / 25.4; // points per millimetre, the same constant buildPDF uses
    // v259 (20d): one place that words how much of the drawing a sheet holds. The scale itself is never changed.
    // v260 (Main, 10:09): a small drawing used to read "of 0.0 m", which is a misleading zero. Same unit (metres),
    // but the decimals follow the size of the number so a real length never prints as zero. One formatter, used by the
    // sheet and by the save screen, so the paper and the screen cannot disagree.
    function lenNum(v) {
        const a = Math.abs(v);
        if (!isFinite(a)) return String(v);
        if (a >= 100) return String(Math.round(v));
        if (a >= 1) return (Math.round(v * 10) / 10).toFixed(1);
        const d = Math.min(6, Math.max(2, Math.ceil(-Math.log10(a || 1e-12)) + 2));
        return v.toFixed(d);
    }
    window.SC_fmt_len = lenNum;
    function showsText(visM, totM) { return 'shows ' + lenNum(visM) + ' m of ' + lenNum(totM) + ' m'; }
    function buildPDF(list, popt) {
        popt = popt || window.SC_pdfOpts || {};
        list = printList(list, popt.layers); // v259: the sheet prints what the screen shows unless the user asks for all layers
        window.__pdfLost = 0;
        const imgs = [];
        const mmPt = 72 / 25.4;
        // v257 (17): the PDF font is Courier (a PDF base-14 MONOSPACE font), the same advance the screen and the SVG use, so a text
        // that does not overlap on screen does not overlap on paper. Every Courier glyph is 600/1000 em, so the width is exact.
        const mctx = (() => { try { return document.createElement('canvas').getContext('2d'); } catch (_) { return null; } })();
        const txtW = (str, hPt) => String(str).length * hPt * 0.6;
        // v257 (17): the ink height of a Courier string, in em, for THIS string: capitals and digits 0.562, ascenders 0.629,
        // lowercase 0.426, descenders -0.157. The font size is chosen so the drawn ink measures the drawing's text height h.
        // Measured on the rendered PDF at 1200 dpi (Courier via the base-14 substitution): capitals 0.5634 em, digits up to 0.6354,
        // ascenders 0.6396, x-height 0.441. The tallest LETTER in the line sets the font size, so the letter ink measures the drawing's
        // text height whatever the string is (Main 17b: brackets, hyphens and descenders are not part of the measure).
        // v257 (17c): per-character ink fractions, averaged over two independent renderers (poppler and MuPDF, 600 dpi).
        // Courier's glyphs do NOT share one height: capitals 0.5625 em, digits 0.630, b/d 0.625, h/k/l/f 0.612, t 0.581,
        // x-height letters 0.425. Using one number for a whole class is what made letter ink land up to 12% short.
        // Brackets, hyphens and descenders are excluded from the measure (Main 17b), so they never set the size.
        const COU_EM_CAP = 0.5625;
        const courierInkEm = ch => {
            const c = String(ch);
            if (c >= '0' && c <= '9') return 0.630;
            if (c === 'b' || c === 'd') return 0.625;
            if (c === 'h' || c === 'k' || c === 'l' || c === 'f') return 0.612;
            if (c === 't') return 0.581;
            if (c === 'O' || c === 'C' || c === 'G' || c === 'Q' || c === 'S') return 0.590; // round capitals overshoot the flat cap height
            if (c >= 'A' && c <= 'Z') return COU_EM_CAP;
            if (c >= 'a' && c <= 'z') return 0.425;
            if (c === 'm' || c === 'w') return 0.425;
            return 0; // punctuation, brackets, spaces: not part of the ink measure
        };
        const courierTopEm = str => {
            let top = 0;
            for (const ch of String(str)) top = Math.max(top, courierInkEm(ch));
            return top || COU_EM_CAP;
        };
        const rot = (dx, dy, a) => [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
        const imgText = (str, hPt, x, y, col, ang, hf, vf, rtlForce) => {
            const im = pdfTextImg(String(str), hPt, rtlForce); if (!im) return false;
            imgs.push(im); ang = ang || 0;
            const o = rot(-(hf || 0) * im.wPt, -im.below - (vf || 0) * hPt * 0.72, ang), ca = Math.cos(ang), sa = Math.sin(ang);
            return 'q ' + col + ' rg ' + (im.wPt * ca).toFixed(3) + ' ' + (im.wPt * sa).toFixed(3) + ' ' + (-im.hPt * sa).toFixed(3) + ' ' + (im.hPt * ca).toFixed(3) + ' ' + (x + o[0]).toFixed(2) + ' ' + (y + o[1]).toFixed(2) + ' cm /Im' + imgs.length + ' Do Q\n';
        };
        // area: whole drawing, or the part of it inside the current screen view
        let win = null;
        if (popt.area === 'view' && typeof screenToWorld === 'function' && typeof width === 'number') {
            const a = screenToWorld(0, 0), b = screenToWorld(width, height);
            win = { x0: Math.min(a.e, b.e), x1: Math.max(a.e, b.e), y0: Math.min(a.n, b.n), y1: Math.max(a.n, b.n) };
            list = inView(list, win);
        }
        const ex = win ? { x0: win.x0, y0: win.y0, x1: win.x1, y1: win.y1 } : extentsOf(list);
        const dw = ex.x1 - ex.x0, dh = ex.y1 - ex.y0;
        const pp = PAPER[popt.paper] || PAPER.A4, land = dw >= dh;
        const PW = Math.round((land ? pp[0] : pp[1]) * mmPt), PH = Math.round((land ? pp[1] : pp[0]) * mmPt), M = Math.round(10 * mmPt);
        const padF = win ? 0 : 0.05, padX = dw * padF + 1e-6, padY = dh * padF + 1e-6;
        let s = Math.min((PW - 2 * M) / (dw + 2 * padX), (PH - 2 * M) / (dh + 2 * padY));
        // v257 (20): the drawing unit decides the paper scale. SC_dwgUnit is '' for many files (DXF/DWG that never declare
        // INSUNITS), and the old fallback was 1000 mm per unit, i.e. it assumed metres: a millimetre drawing then plotted
        // 1000x too large and the sheet came out with no ink on it. The unit now comes from SC_unitOf(), then SC_dwgUnit,
        // and a drawing that declares no unit is read as millimetres, which is what the app's own rebar drawings use.
        let uMm = 1; // v259 (20d): hoisted so the sheet label can say how much of the drawing is visible
        let _fitUsed = false, _unitAssumed = false;
        // v260 (Main, 10:11): the unit decides the ratio and the coverage on every sheet, including one asked to Fit page.
        // Resolving it only for a fixed scale made a Fit-page sheet of a metre drawing print a ratio 1000x too large.
        {
            let _u = ''; try { _u = (window.SC_unitOf ? window.SC_unitOf() : '') || window.SC_dwgUnit || ''; } catch (_) { _u = window.SC_dwgUnit || ''; }
            const _uMm = ({ millimeter: 1, millimeters: 1, centimeter: 10, centimeters: 10, inch: 25.4, inches: 25.4, foot: 304.8, feet: 304.8, meter: 1000, meters: 1000, metre: 1000, metres: 1000, unitless: 1 })[_u];
            uMm = (_uMm == null ? 1 : _uMm);
            _unitAssumed = (_u === '' || _u === 'unitless'); // v260: an explicit unitless file is the same millimetre assumption
        }
        if (popt.scale > 0) {
            const fitS = s;
            // v273 (Main, 10:48): an undeclared unit is read in the app's own world unit (metres) in the footer, so the
            // fixed scale must use the same unit. It used millimetres here, which printed "shows 27728 m of 1210 m".
            const _uScale = _unitAssumed ? 1000 : uMm;
            s = mmPt * _uScale / popt.scale;
            // A sheet with nothing on it is never the right answer: if the fixed scale would push the drawing off the page
            // by more than 200x, the unit reading is wrong, so the export falls back to fitting the sheet instead.
            if (s > fitS * 200) { s = fitS; _fitUsed = true; }
        }
        // v257 (20): at a fixed scale a drawing that is larger than the sheet gets a window over the drawing, not a hole in
        // the middle of its bounding box: the sheet is centred on the median entity position, so it always lands on content.
        // When the drawing fits, the usual centring is kept.
        const _over = ((dw + 2 * padX) * s > PW - 2 * M) || ((dh + 2 * padY) * s > PH - 2 * M);
        let _cx = (ex.x0 + ex.x1) / 2, _cy = (ex.y0 + ex.y1) / 2;
        if (popt.scale > 0 && _over) {
            const _ax = [], _ay = [], _st = Math.max(1, Math.floor(list.length / 4000));
            for (let _i = 0; _i < list.length; _i += _st) {
                const _e = list[_i]; let _p = null;
                if (_e.type === 'point' || _e.type === 'text') _p = { e: _e.e, n: _e.n };
                else if (_e.type === 'line') _p = { e: (_e.p1.e + _e.p2.e) / 2, n: (_e.p1.n + _e.p2.n) / 2 };
                else if (_e.pts && _e.pts.length) _p = { e: _e.pts[0].e, n: _e.pts[0].n };
                else if (_e.center) _p = { e: _e.center.e, n: _e.center.n };
                if (_p && isFinite(_p.e) && isFinite(_p.n)) { _ax.push(_p.e); _ay.push(_p.n); }
            }
            if (_ax.length > 2) {
                _ax.sort((a, b) => a - b); _ay.sort((a, b) => a - b);
                _cx = _ax[Math.floor(_ax.length / 2)]; _cy = _ay[Math.floor(_ay.length / 2)];
            }
        }
        const _fx = (popt.scale > 0 && _over) ? ((PW - 2 * M) / 2 - (_cx - ex.x0 + padX) * s) : ((PW - 2 * M) - (dw + 2 * padX) * s) / 2;
        const _fy = (popt.scale > 0 && _over) ? ((PH - 2 * M) / 2 - (_cy - ex.y0 + padY) * s) : ((PH - 2 * M) - (dh + 2 * padY) * s) / 2;
        const ox = M + _fx;
        const oy = M + _fy;
        const X = e => ox + (e - ex.x0 + padX) * s;
        const Y = n => oy + (n - ex.y0 + padY) * s;
        const lwOf = ent => (ent.lw > 0 ? Math.max(0.15, ent.lw * mmPt) : 0.5).toFixed(2);
        // v273 (Main, 10:48): the clip used to be the inner margin box, so a point label that runs into the right margin
        // was cut (a label ending at x 580.9 on a 595 pt page was clipped at 567 and printed "23.("). The clip is the
        // paper edge now (2 pt in), so nothing drawn inside the page is cut; content past the paper is still clipped.
        let c = 'q 2 2 ' + (PW - 4) + ' ' + (PH - 4) + ' re W n\n1 J 1 j\n';
        let _nTint = 0;
        list.forEach(ent => {
            let [r, g, b] = hexRgb(ent.color || layerColor(ent.layer));
            if (!ent.hatch && r >= 0.93 && g >= 0.93 && b >= 0.93) { r = 0; g = 0; b = 0; } // white prints black on white paper (AutoCAD plots colour 7 black)
            const col = r.toFixed(3) + ' ' + g.toFixed(3) + ' ' + b.toFixed(3);
            if (ent.type === 'point') {
                c += col + ' RG 0.8 w ' + (X(ent.e) - 3).toFixed(2) + ' ' + (Y(ent.n) - 3).toFixed(2) + ' 6 6 re S\n';
                c += col + ' RG 0.6 w ' + (X(ent.e) - 4).toFixed(2) + ' ' + Y(ent.n).toFixed(2) + ' m ' + (X(ent.e) + 4).toFixed(2) + ' ' + Y(ent.n).toFixed(2) + ' l S ' + X(ent.e).toFixed(2) + ' ' + (Y(ent.n) - 4).toFixed(2) + ' m ' + X(ent.e).toFixed(2) + ' ' + (Y(ent.n) + 4).toFixed(2) + ' l S\n';
                // v262 (Main 18:48): the sheet printed only the point name. It now prints every field the Label Fields
                // setting has on (code, name, Z), stacked, each in the colour it has on screen.
                {
                    let _pl = []; try { _pl = (window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : []) || []; } catch (_) { _pl = []; }
                    if (!_pl.length && ent.id) _pl = [{ t: String(ent.id), col: col }];
                    _pl.forEach((ln, _i) => {
                        const _ly = Y(ent.n) + 5 - _i * 9, _tx = String(ln.t);
                        let _lc = col; if (/^#[0-9a-fA-F]{6}$/.test(String(ln.col || ''))) { const _q = hexRgb(ln.col); _lc = _q[0].toFixed(3) + ' ' + _q[1].toFixed(3) + ' ' + _q[2].toFixed(3); }
                        // v273 (Main, 10:49): Courier is 0.6 em per character, so the real label width is known. A label that would
                        // end less than 8 pt from the paper edge moves to the left of its point; never past the left 8 pt either.
                        let _lx = X(ent.e) + 6; const _lw = _tx.length * 0.6 * 9;
                        if (_lx + _lw > PW - 8) _lx = X(ent.e) - 6 - _lw;
                        if (_lx < 8) _lx = 8;
                        if (pdfNeedsImg(_tx)) { const r2 = imgText(_tx, 9, _lx, _ly, _lc); if (r2) { c += r2; return; } }
                        c += 'BT /F1 9 Tf ' + _lc + ' rg ' + _lx.toFixed(2) + ' ' + _ly.toFixed(2) + ' Td (' + pdfEscape(_tx) + ') Tj ET\n';
                    });
                }
            } else if (ent.type === 'text' && ent.text) {
                // real world height, real rotation, width factor and justification (no forced size)
                String(ent.text).split('\n').forEach((ln, li) => {
                    if (!ln) return;
                    // v257 (17): the thing that must be right is the INK HEIGHT in the drawing, not the font size. capPt is the text height in
                    // points, which is what the ink must measure; Courier's capital height is 562/1000 em, so the font size is capPt/0.562.
                    const capPt = Math.min(5000, ent.h > 0 ? ent.h * s : 9);
                    if (popt.minText > 0 && capPt < popt.minText) return;
                    // v257 (17b): the LETTER height is the measure, so the font size is always the capital height: Courier capitals are 0.562 em,
                    // which makes a capital or a digit exactly capPt tall whatever else the string contains (brackets and descenders may add to
                    // the total ink box, and Main's criterion excludes them).
                    const hPt = capPt / courierTopEm(ln);
                    const a = ent.angle || 0, wf = ent.wf > 0 ? ent.wf : 1, _A = window.SC_textAlign(ent), hf = _A.hf, vf = _A.vf;
                    const lo = rot(0, -li * capPt * 1.25, a), x = X(ent.e) + lo[0], y = Y(ent.n) + lo[1];
                    if (pdfNeedsImg(ln)) { const r2 = imgText(ln, capPt, x, y, col, a, hf, vf, ent.rtl === true ? true : (ent.rtl === false ? false : undefined)); if (r2) { c += r2; return; } }
                    // DWG text drawn on screen with Hershey strokes: the Tz below matches the drawn WIDTH to the Hershey width, while the
                    // font size above keeps the ink height at the text height.
                    let herW = 0; try { if (ent.dw && window.SC_HER && SC_HER.ok(ln)) herW = SC_HER.width(ln, capPt) * wf; } catch (_) { herW = 0; }
                    const hvW = txtW(ln, hPt), _ink = capPt / hPt;
                    // v257 (17): with no Hershey width to match, the advance must stay 0.6 em of the TEXT HEIGHT (what the screen's monospace
                    // does), so the font size is scaled back down by the ink ratio - otherwise a bigger font size would also make the text wider.
                    const tzf = herW > 0 && hvW > 0 ? herW / hvW : _ink * wf, lineW = herW > 0 ? herW : hvW * tzf;
                    const o = rot(-hf * lineW, -vf * capPt * 0.72, a), ca = Math.cos(a), sa = Math.sin(a);
                    c += 'BT /F1 ' + hPt.toFixed(3) + ' Tf ' + (tzf * 100).toFixed(1) + ' Tz ' + col + ' rg ' + ca.toFixed(5) + ' ' + sa.toFixed(5) + ' ' + (-sa).toFixed(5) + ' ' + ca.toFixed(5) + ' ' + (x + o[0]).toFixed(2) + ' ' + (y + o[1]).toFixed(2) + ' Tm (' + pdfEscape(ln) + ') Tj ET\n';
                });
            } else if (ent.type === 'line' && ent.dw && ent.p1.e === ent.p2.e && ent.p1.n === ent.p2.n) {
                /* zero-length DWG line: nothing to draw */
            } else if (ent.type === 'line') {
                c += col + ' RG ' + lwOf(ent) + ' w ' + X(ent.p1.e).toFixed(2) + ' ' + Y(ent.p1.n).toFixed(2) + ' m ' + X(ent.p2.e).toFixed(2) + ' ' + Y(ent.p2.n).toFixed(2) + ' l S\n';
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                if (!ent.pts.length) return;
                const _hf = window.SC_hatchFill(ent);
                if (_hf) {
                    let _lp = ''; _hf.loops.forEach(L => { _lp += X(L[0].e).toFixed(2) + ' ' + Y(L[0].n).toFixed(2) + ' m '; L.slice(1).forEach(p => { _lp += X(p.e).toFixed(2) + ' ' + Y(p.n).toFixed(2) + ' l '; }); _lp += 'h '; });
                    if (_hf.solid) c += 'q ' + col + ' rg ' + _lp + 'f* Q\n';
                    else {
                        const _pl = window.SC_hatchPlan(ent, { px: s, ox: -ex.x0 * s, oy: ex.y1 * s, x0: 0, y0: 0, x1: PW, y1: PH });
                        if (!_pl || _pl.fallback) { _nTint++; c += 'q ' + col + ' rg ' + _lp + 'f* Q\n'; }
                        else {
                            c += 'q ' + _lp + 'W* n ' + col + ' RG ' + Math.max(0.15, _pl.lw * s).toFixed(2) + ' w ';
                            if (_pl.segs && _pl.segs.length) { for (let i = 0; i < _pl.segs.length; i += 4) { c += X(_pl.segs[i]).toFixed(2) + ' ' + Y(_pl.segs[i + 1]).toFixed(2) + ' m ' + X(_pl.segs[i + 2]).toFixed(2) + ' ' + Y(_pl.segs[i + 3]).toFixed(2) + ' l '; } c += 'S '; }
                            if (_pl.dots && _pl.dots.length) { c += col + ' rg '; const r = Math.max(0.3, (_pl.dotR || 0.6 / s) * s); for (let i = 0; i < _pl.dots.length; i += 2) { c += (X(_pl.dots[i]) - r).toFixed(2) + ' ' + (Y(_pl.dots[i + 1]) - r).toFixed(2) + ' ' + (r * 2).toFixed(2) + ' ' + (r * 2).toFixed(2) + ' re f '; } }
                            if (_pl.circles && _pl.circles.length) { c += col + ' rg '; for (let i = 0; i < _pl.circles.length; i += 3) { const r = Math.max(0.3, _pl.circles[i + 2] * s), k = 0.5523 * r, x = X(_pl.circles[i]), y = Y(_pl.circles[i + 1]); c += (x + r).toFixed(2) + ' ' + y.toFixed(2) + ' m ' + (x + r).toFixed(2) + ' ' + (y + k).toFixed(2) + ' ' + (x + k).toFixed(2) + ' ' + (y + r).toFixed(2) + ' ' + x.toFixed(2) + ' ' + (y + r).toFixed(2) + ' c ' + (x - k).toFixed(2) + ' ' + (y + r).toFixed(2) + ' ' + (x - r).toFixed(2) + ' ' + (y + k).toFixed(2) + ' ' + (x - r).toFixed(2) + ' ' + y.toFixed(2) + ' c ' + (x - r).toFixed(2) + ' ' + (y - k).toFixed(2) + ' ' + (x - k).toFixed(2) + ' ' + (y - r).toFixed(2) + ' ' + x.toFixed(2) + ' ' + (y - r).toFixed(2) + ' c ' + (x + k).toFixed(2) + ' ' + (y - r).toFixed(2) + ' ' + (x + r).toFixed(2) + ' ' + (y - k).toFixed(2) + ' ' + (x + r).toFixed(2) + ' ' + y.toFixed(2) + ' c f '; } }
                            if (_pl.tris && _pl.tris.length) { c += col + ' RG '; for (let i = 0; i < _pl.tris.length; i += 6) { c += X(_pl.tris[i]).toFixed(2) + ' ' + Y(_pl.tris[i + 1]).toFixed(2) + ' m ' + X(_pl.tris[i + 2]).toFixed(2) + ' ' + Y(_pl.tris[i + 3]).toFixed(2) + ' l ' + X(_pl.tris[i + 4]).toFixed(2) + ' ' + Y(_pl.tris[i + 5]).toFixed(2) + ' l h '; } c += 'S '; }
                            c += 'Q\n';
                        }
                    }
                }
                c += col + ' RG ' + lwOf(ent) + ' w ' + X(ent.pts[0].e).toFixed(2) + ' ' + Y(ent.pts[0].n).toFixed(2) + ' m ';
                ent.pts.slice(1).forEach(p => { c += X(p.e).toFixed(2) + ' ' + Y(p.n).toFixed(2) + ' l '; });
                if (ent.closed) c += 'h ';
                c += 'S\n';
            } else if (ent.type === 'arc' && ent.radius > 0) {
                let a0 = -ent.startAngle, a1 = -ent.endAngle;
                if (ent.ccw !== false) { while (a1 <= a0) a1 += 2 * Math.PI; } else { while (a1 >= a0) a1 -= 2 * Math.PI; }
                const nseg = Math.max(4, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 36)));
                c += col + ' RG ' + lwOf(ent) + ' w ';
                for (let q = 0; q <= nseg; q++) { const a = a0 + (a1 - a0) * q / nseg; c += X(ent.center.e + ent.radius * Math.cos(a)).toFixed(2) + ' ' + Y(ent.center.n + ent.radius * Math.sin(a)).toFixed(2) + (q ? ' l ' : ' m '); }
                c += 'S\n';
            } else if (ent.type === 'circle') {
                const cx = X(ent.center.e), cy = Y(ent.center.n), rr = ent.radius * s, k = 0.5523 * rr;
                c += col + ' RG ' + lwOf(ent) + ' w ' + (cx + rr).toFixed(2) + ' ' + cy.toFixed(2) + ' m ' +
                    (cx + rr).toFixed(2) + ' ' + (cy + k).toFixed(2) + ' ' + (cx + k).toFixed(2) + ' ' + (cy + rr).toFixed(2) + ' ' + cx.toFixed(2) + ' ' + (cy + rr).toFixed(2) + ' c ' +
                    (cx - k).toFixed(2) + ' ' + (cy + rr).toFixed(2) + ' ' + (cx - rr).toFixed(2) + ' ' + (cy + k).toFixed(2) + ' ' + (cx - rr).toFixed(2) + ' ' + cy.toFixed(2) + ' c ' +
                    (cx - rr).toFixed(2) + ' ' + (cy - k).toFixed(2) + ' ' + (cx - k).toFixed(2) + ' ' + (cy - rr).toFixed(2) + ' ' + cx.toFixed(2) + ' ' + (cy - rr).toFixed(2) + ' c ' +
                    (cx + k).toFixed(2) + ' ' + (cy - rr).toFixed(2) + ' ' + (cx + rr).toFixed(2) + ' ' + (cy - k).toFixed(2) + ' ' + (cx + rr).toFixed(2) + ' ' + cy.toFixed(2) + ' c S\n';
            }
        });
        // v257 (20b): the sheet says its own scale. A fixed scale that had to fall back says FIT, and a drawing whose file
        // declares no unit says the millimetre reading was assumed. A sheet that looks right at the wrong scale is worse
        // than an empty one, so the sheet never claims a scale it is not plotted at.
        // v260 (Main, 09:40): the footer is drawn AFTER the clipping state is closed. It used to be written inside the
        // clip (the page area starts at y = M) with its baseline at y = M/2, so the line sat below the clip edge: it was
        // in the PDF stream, a text extraction found it, and the paper never showed it. The paper is what counts.
        c += 'Q\n';
        {
            // v260 (Main, 10:09): the paper has to carry the ratio it was really plotted at, not only the word FIT.
            // v262 (Main 18:48): a board that declares no unit was labelled with the millimetre reading, so a metre board
            // printed "SCALE FIT 1:0" and "shows 0.0449 m of 0.0396 m". The printed sheet now reads an undeclared board in
            // the app's own world unit (metres) and says the unit is not declared instead of assuming mm.
            const _uDisp = _unitAssumed ? 1000 : uMm;
            const _effF = (s > 0 ? Math.round(MMPT * _uDisp / s) : 0);
            let _st = popt.scale > 0 ? ('SCALE 1:' + popt.scale) : ('SCALE FIT 1:' + _effF);
            if (popt.scale > 0 && _fitUsed) _st = 'SCALE FIT 1:' + _effF + ' - 1:' + popt.scale + ' too large for this sheet';
            if (_unitAssumed) _st += ' - UNITS NOT DECLARED (read as metres)';
            // v259 (20d): a fixed scale that is larger than the sheet keeps its scale (Main, 04:02) and the sheet says so:
            // the real scale plus how much of the drawing is on the paper, so nobody is told the sheet holds everything.
            // v260 (Main, 10:11): the same for a sheet asked to Fit page directly, not only for the fallback from a fixed scale.
            {
                const _vu = _uDisp / 1000, _visM = (PW - 2 * M) / s * _vu, _totM = (dw + 2 * padX) * _vu;
                // v274 (Main 13:00): ONE unambiguous statement. A fitted sheet says the single extent it was fitted to and whether text is in it,
                // plus the declared unit. Only a fixed scale that leaves part of the drawing off the paper says how much is shown.
                const _hasTxt = (list || []).some(e => e && (e.type === 'text' || e.type === 'mtext'));
                const _uName = ({ foot: 'feet', inch: 'inches', millimeter: 'millimetres', centimeter: 'centimetres', meter: 'metres' })[(window.SC_unitOf ? window.SC_unitOf() : '')];
                if (popt.scale > 0 && !_fitUsed && _visM < dw * _vu) _st += ' - paper extent ' + lenNum(_visM) + ' m, part of the drawing is off the sheet';
                else { _st += ' - extents ' + lenNum(dw * _vu) + ' m, ' + (_hasTxt ? 'text insertion points included, not text width' : 'geometry only'); if (!_unitAssumed && _uName) _st += ' - units ' + _uName; }
            }
            _st = _st.replace(/[()\\]/g, ' ');
            c += 'BT /F1 7 Tf 0.15 0.15 0.15 rg 1 0 0 1 ' + M + ' ' + (M / 2).toFixed(2) + ' Tm (' + _st + ') Tj ET\n';
            // v262 (Main 14:12): in the Arabic UI the footer also carries an Arabic line (second line, same words, same numbers).
            // Arabic goes through the existing image-text path (the base Courier font has no Arabic). Other languages: unchanged.
            try {
                if (typeof SC_lang === 'function' && SC_lang() === 'ar') {
                    const _n = x => String(x), _vu2 = _uDisp / 1000, _vis2 = (PW - 2 * M) / s * _vu2, _tot2 = (dw + 2 * padX) * _vu2;
                    let _ar = popt.scale > 0 ? ('مقياس الرسم 1:' + popt.scale) : ('مقياس الرسم (ملاءمة الصفحة) 1:' + _effF);
                    if (popt.scale > 0 && _fitUsed) _ar = 'مقياس الرسم (ملاءمة الصفحة) 1:' + _effF + ' - المقياس 1:' + popt.scale + ' أكبر من الورقة';
                    if (_unitAssumed) _ar += ' - الوحدة غير محددة (تقرأ بالمتر)';
                    if (popt.scale > 0 && !_fitUsed && _vis2 < dw * _vu2) _ar += ' - امتداد الورقة ' + lenNum(_vis2) + ' م، جزء من الرسم خارج الورقة';
                    else _ar += ' - الامتداد ' + lenNum(dw * _vu2) + ' م (' + ((list || []).some(e => e && (e.type === 'text' || e.type === 'mtext')) ? 'تشمل نقاط إدراج النص دون عرضه' : 'هندسة فقط') + ')';
                    const _r = imgText(_ar, 7, PW - M, 5, '0.15 0.15 0.15', 0, 1, 0);
                    if (_r) c += _r;
                }
            } catch (_) { }
        }
        const objects = [];
        objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        objects[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
        let xo = '';
        imgs.forEach((im, i) => { xo += '/Im' + (i + 1) + ' ' + (6 + i) + ' 0 R '; });
        objects[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >>' + (xo ? ' /XObject << ' + xo + '>>' : '') + ' >> >>';
        objects[4] = '<< /Length ' + c.length + ' >>\nstream\n' + c + 'endstream';
        objects[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>';
        imgs.forEach((im, i) => { objects[6 + i] = '<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ImageMask true /BitsPerComponent 1 /Length ' + im.bin.length + ' >>\nstream\n' + im.bin + '\nendstream'; });
        const NO = objects.length - 1;
        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        for (let i = 1; i <= NO; i++) {
            offsets[i] = pdf.length;
            pdf += i + ' 0 obj\n' + objects[i] + '\nendobj\n';
        }
        const xrefPos = pdf.length;
        pdf += 'xref\n0 ' + (NO + 1) + '\n0000000000 65535 f \n';
        for (let i = 1; i <= NO; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
        pdf += 'trailer\n<< /Size ' + (NO + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n';
        const u8 = new Uint8Array(pdf.length);
        for (let i = 0; i < pdf.length; i++) u8[i] = pdf.charCodeAt(i) & 0xff;
        noteTint(_nTint);
        if (window.__pdfLost && window.SC_toast) { try { window.SC_toast('PDF: ' + window.__pdfLost + ' character(s) (Arabic or other scripts) cannot be shown by the PDF font and print as ?. Use PNG, SVG or DXF to keep them.', 9000); } catch (_) { } }
        return u8;
    }

    // ---------------- Shapefile (points + polylines) + stored ZIP ----------------
    const CRC_TABLE = (() => {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            t[n] = c >>> 0;
        }
        return t;
    })();
    function crc32(u8) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
        return (c ^ 0xFFFFFFFF) >>> 0;
    }

    function shpWKT() {
        const sys = COORD_SYSTEMS.get(activeCoordSys) || COORD_SYSTEMS.get('UTM36N');
        const datum = (sys.a === 6378137.0 && Math.abs(sys.invF - 298.257223563) < 1e-6) ? 'WGS_1984' : 'Custom';
        return 'PROJCS["JannahCAD ' + activeCoordSys + '",GEOGCS["GCS_' + datum + '",DATUM["' + datum + '",SPHEROID["Ellipsoid",' + sys.a + ',' + sys.invF + ']],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",' + sys.lat0 + '],PARAMETER["central_meridian",' + sys.lon0 + '],PARAMETER["scale_factor",' + sys.k0 + '],PARAMETER["false_easting",' + sys.fe + '],PARAMETER["false_northing",' + sys.fn + '],UNIT["metre",1]]';
    }

    function buildShpPoints(points) {
        // SHP main file (shape type 1) + SHX index + DBF (NAME field)
        const n = points.length;
        // v300.9 (Main 16:08): a real elevation makes points.shp a PointZ (type 11, X/Y/Z/M = 36 bytes = 18 words)
        // instead of a 2D Point with Z only in the DBF. Flat points stay type 1, byte for byte.
        let _zLo = Infinity, _zHi = -Infinity, _zSeen = false;
        points.forEach(p => { const z = Number(p && p.z); if (isFinite(z)) { _zSeen = true; _zLo = Math.min(_zLo, z); _zHi = Math.max(_zHi, z); } });
        const useZ = _zSeen && (Math.abs(_zHi) > 1e-12 || Math.abs(_zLo) > 1e-12);
        const contentWords = useZ ? 18 : 10; // shape type (4B) + X/Y (+Z/M)
        const recWords = 4 + contentWords; // + 8-byte record header
        const shpLen = 50 + n * recWords; // words
        const shp = new DataView(new ArrayBuffer(shpLen * 2));
        const shx = new DataView(new ArrayBuffer((50 + n * 4) * 2));
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        points.forEach(p => { x0 = Math.min(x0, p.e); y0 = Math.min(y0, p.n); x1 = Math.max(x1, p.e); y1 = Math.max(y1, p.n); });
        if (!n) { x0 = y0 = 0; x1 = y1 = 0; }
        function header(dv, totalWords, nrec, withIndex) {
            dv.setInt32(0, 9994); dv.setInt32(24, totalWords); dv.setInt32(28, 1000, true); dv.setInt32(32, useZ ? 11 : 1, true);
            dv.setFloat64(36, x0, true); dv.setFloat64(44, y0, true); dv.setFloat64(52, x1, true); dv.setFloat64(60, y1, true);
        }
        header(shp, shpLen);
        header(shx, 50 + n * 4);
        if (useZ) { shp.setFloat64(68, _zLo, true); shp.setFloat64(76, _zHi, true); shp.setFloat64(84, 0, true); shp.setFloat64(92, 0, true); }
        let off = 50;
        points.forEach((p, i) => {
            shp.setInt32(off * 2, i + 1); shp.setInt32(off * 2 + 4, contentWords);
            shp.setInt32(off * 2 + 8, useZ ? 11 : 1, true);
            shp.setFloat64(off * 2 + 12, p.e, true); shp.setFloat64(off * 2 + 20, p.n, true);
            if (useZ) { shp.setFloat64(off * 2 + 28, isFinite(Number(p.z)) ? Number(p.z) : 0, true); shp.setFloat64(off * 2 + 36, 0, true); }
            shx.setInt32(100 + i * 8, off); shx.setInt32(100 + i * 8 + 4, contentWords);
            off += recWords;
        });
        // DBF: version 3, fields NAME(C,48) + Z(N,12,3) + CODE(C,48), text as UTF-8 (a .cpg file says so); the .shp itself stays 2D point type 1
        const NL = 48, CL = 48, hLen = 32 + 96 + 1, rLen = 1 + NL + 12 + CL;
        const te = new TextEncoder();
        const fit = (str, w) => { let b = te.encode(String(str)); if (b.length <= w) return b; let k = w; while (k > 0 && (b[k] & 0xC0) === 0x80) k--; return b.subarray(0, k); };
        const dbf = new DataView(new ArrayBuffer(hLen + n * rLen + 1));
        const now = new Date();
        dbf.setUint8(0, 3); dbf.setUint8(1, now.getFullYear() - 1900); dbf.setUint8(2, now.getMonth() + 1); dbf.setUint8(3, now.getDate());
        dbf.setUint32(4, n, true); dbf.setUint16(8, hLen, true); dbf.setUint16(10, rLen, true);
        const fld = (o, nm, ty, ln, dc) => { for (let i = 0; i < nm.length; i++) dbf.setUint8(o + i, nm.charCodeAt(i)); dbf.setUint8(o + 11, ty.charCodeAt(0)); dbf.setUint8(o + 16, ln); if (dc) dbf.setUint8(o + 17, dc); };
        fld(32, 'NAME', 'C', NL); fld(64, 'Z', 'N', 12, 3); fld(96, 'CODE', 'C', CL);
        dbf.setUint8(hLen - 1, 0x0D);
        points.forEach((p, i) => {
            const base = hLen + i * rLen;
            dbf.setUint8(base, 0x20);
            const nb = fit(p.id || ('PT' + (i + 1)), NL);
            for (let j = 0; j < NL; j++) dbf.setUint8(base + 1 + j, j < nb.length ? nb[j] : 0x20);
            const zs = (+p.z || 0).toFixed(3).padStart(12, ' ').slice(-12);
            for (let j = 0; j < 12; j++) dbf.setUint8(base + 1 + NL + j, zs.charCodeAt(j));
            const cb = fit(p.code || '', CL);
            for (let j = 0; j < CL; j++) dbf.setUint8(base + 1 + NL + 12 + j, j < cb.length ? cb[j] : 0x20);
        });
        dbf.setUint8(hLen + n * rLen, 0x1A);
        return { shp: new Uint8Array(shp.buffer), shx: new Uint8Array(shx.buffer), dbf: new Uint8Array(dbf.buffer), prj: shpWKT() };
    }

    function buildShpLines(lines, shapeType) {
        // shape type 3 (polyline) or 5 (polygon); one part per entity.
        // Polygons always get their ring closed (spec requirement).
        let stype = shapeType || 3;
        // v300.8 (Main 16:02): real elevations make the layer 3D - shape type 13 (PolyLineZ) / 15 (PolygonZ)
        // with a Z range in the header, a Z range and Z array per record, and .shx lengths that match.
        // Flat data (no Z, or every Z zero) keeps type 3 / 5 so nothing changes for 2D exports; a constant
        // non-zero Z is real data (an arc's elevation is constant by nature) and still gets the Z type.
        let zLo = Infinity, zHi = -Infinity, zSeen = false;
        lines.forEach(ent => {
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : (ent.pts || []);
            pts.forEach(p => { const z = Number(p && p.z); if (isFinite(z)) { zSeen = true; zLo = Math.min(zLo, z); zHi = Math.max(zHi, z); } });
        });
        const useZ = zSeen && (Math.abs(zHi) > 1e-12 || Math.abs(zLo) > 1e-12);
        if (useZ) { stype = (stype === 5) ? 15 : 13; }
        else { zLo = zHi = 0; }

        const n = lines.length;
        let totalWords = 50;
        const recs = [];
        lines.forEach(ent => {
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts;
            const close = (stype === 5) || (ent.closed && ent.type !== 'line');
            const npt = pts.length + (close ? 1 : 0);
            const recordWords = 4 + 24 + npt * 8 + (useZ ? (8 + npt * 4) : 0); // hdr + content (48B=24w) + pts + Z range/array
            recs.push({ npt });
            totalWords += recordWords;
        });
        const shp = new DataView(new ArrayBuffer(totalWords * 2));
        const shx = new DataView(new ArrayBuffer((50 + n * 4) * 2));
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        lines.forEach(ent => {
            const pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts;
            pts.forEach(p => { x0 = Math.min(x0, p.e); y0 = Math.min(y0, p.n); x1 = Math.max(x1, p.e); y1 = Math.max(y1, p.n); });
        });
        if (!n) { x0 = y0 = 0; x1 = y1 = 0; }
        function header(dv, tw, shapeType) {
            dv.setInt32(0, 9994); dv.setInt32(24, tw); dv.setInt32(28, 1000, true); dv.setInt32(32, shapeType, true);
            dv.setFloat64(36, x0, true); dv.setFloat64(44, y0, true); dv.setFloat64(52, x1, true); dv.setFloat64(60, y1, true);
        }
        header(shp, totalWords, stype); header(shx, 50 + n * 4, stype);
        if (useZ) { shp.setFloat64(68, zLo, true); shp.setFloat64(76, zHi, true); shp.setFloat64(84, 0, true); shp.setFloat64(92, 0, true); }
        let off = 50;
        lines.forEach((ent, i) => {
            let pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts.slice();
            const close = (stype === 5) || (ent.closed && ent.type !== 'line');
            if (close && pts.length) pts = pts.concat([pts[0]]);
            const npt = pts.length;
            const contentWords = 24 + npt * 8 + (useZ ? (8 + npt * 4) : 0);
            shp.setInt32(off * 2, i + 1); shp.setInt32(off * 2 + 4, contentWords);
            let p = off * 2 + 8;
            shp.setInt32(p, stype, true);
            let rx0 = Infinity, ry0 = Infinity, rx1 = -Infinity, ry1 = -Infinity;
            pts.forEach(pt => { rx0 = Math.min(rx0, pt.e); ry0 = Math.min(ry0, pt.n); rx1 = Math.max(rx1, pt.e); ry1 = Math.max(ry1, pt.n); });
            shp.setFloat64(p + 4, rx0, true); shp.setFloat64(p + 12, ry0, true); shp.setFloat64(p + 20, rx1, true); shp.setFloat64(p + 28, ry1, true);
            shp.setInt32(p + 36, 1, true); shp.setInt32(p + 40, npt, true); shp.setInt32(p + 44, 0, true);
            pts.forEach((pt, j) => { shp.setFloat64(p + 48 + j * 16, pt.e, true); shp.setFloat64(p + 48 + j * 16 + 8, pt.n, true); });
            if (useZ) {
                const zBase = p + 48 + npt * 16;
                let rl = Infinity, rh = -Infinity;
                pts.forEach(pt => { const z = Number(pt && pt.z); const v = isFinite(z) ? z : 0; rl = Math.min(rl, v); rh = Math.max(rh, v); });
                shp.setFloat64(zBase, rl, true); shp.setFloat64(zBase + 8, rh, true);
                pts.forEach((pt, j) => { const z = Number(pt && pt.z); shp.setFloat64(zBase + 16 + j * 8, isFinite(z) ? z : 0, true); });
            }
            shx.setInt32(100 + i * 8, off); shx.setInt32(100 + i * 8 + 4, contentWords);
            off += 4 + contentWords;
        });
        const hLen = 32 + 32 + 1, rLen = 1 + 16;
        const dbf = new DataView(new ArrayBuffer(hLen + n * rLen + 1));
        const now = new Date();
        dbf.setUint8(0, 3); dbf.setUint8(1, now.getFullYear() - 1900); dbf.setUint8(2, now.getMonth() + 1); dbf.setUint8(3, now.getDate());
        dbf.setUint32(4, n, true); dbf.setUint16(8, hLen, true); dbf.setUint16(10, rLen, true);
        for (let i = 0; i < 4; i++) dbf.setUint8(32 + i, 'NAME'.charCodeAt(i));
        dbf.setUint8(32 + 11, 'C'.charCodeAt(0)); dbf.setUint8(32 + 16, 16);
        dbf.setUint8(hLen - 1, 0x0D);
        lines.forEach((ent, i) => {
            const base = hLen + i * rLen;
            dbf.setUint8(base, 0x20);
            const nm = ('FEAT' + (i + 1)).slice(0, 16);
            for (let j = 0; j < 16; j++) dbf.setUint8(base + 1 + j, j < nm.length ? nm.charCodeAt(j) : 0x20);
        });
        dbf.setUint8(hLen + n * rLen, 0x1A);
        return { shp: new Uint8Array(shp.buffer), shx: new Uint8Array(shx.buffer), dbf: new Uint8Array(dbf.buffer), prj: shpWKT() };
    }

    function buildZip(files) {
        // files: [{name, data:Uint8Array}] - stored (no compression)
        let out = [];
        const central = [];
        let offset = 0;
        const encoder = new TextEncoder();
        files.forEach(f => {
            const nameU8 = encoder.encode(f.name);
            const crc = crc32(f.data);
            const lh = new DataView(new ArrayBuffer(30));
            lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0, true);
            lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);
            lh.setUint32(14, crc, true); lh.setUint32(18, f.data.length, true); lh.setUint32(22, f.data.length, true);
            lh.setUint16(26, nameU8.length, true); lh.setUint16(28, 0, true);
            out.push(new Uint8Array(lh.buffer), nameU8, f.data);
            const ch = new DataView(new ArrayBuffer(46));
            ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
            ch.setUint32(16, crc, true); ch.setUint32(20, f.data.length, true); ch.setUint32(24, f.data.length, true);
            ch.setUint16(28, nameU8.length, true); ch.setUint32(42, offset, true);
            central.push({ dv: new Uint8Array(ch.buffer), name: nameU8 });
            offset += 30 + nameU8.length + f.data.length;
        });
        const cdStart = offset;
        let cdLen = 0;
        central.forEach(c => { out.push(c.dv, c.name); cdLen += 46 + c.name.length; });
        const eocd = new DataView(new ArrayBuffer(22));
        eocd.setUint32(0, 0x06054b50, true);
        eocd.setUint16(8, files.length, true); eocd.setUint16(10, files.length, true);
        eocd.setUint32(12, cdLen, true); eocd.setUint32(16, cdStart, true);
        out.push(new Uint8Array(eocd.buffer));
        const total = out.reduce((a, b) => a + b.length, 0);
        const zip = new Uint8Array(total);
        let pos = 0;
        out.forEach(part => { zip.set(part, pos); pos += part.length; });
        return zip;
    }

    // v300.9 (Main 16:10): a circle had no shapefile at all. It is written as a closed ring (polygon),
    // sampled like KML (72 points), carrying the centre elevation on every vertex.
    function circleRingPts(ent, N) {
        N = N || 72; const R = +ent.radius, z = Number(ent.center.z), out = [];
        for (let i = 0; i < N; i++) { const a = Math.PI * 2 * i / N; const q = { e: ent.center.e + R * Math.cos(a), n: ent.center.n - R * Math.sin(a) }; if (isFinite(z)) q.z = z; out.push(q); }
        return out;
    }

    function buildShapefileZip(list) {
        const points = ptsOf(list);
        // v258 (item 1b): an arc is written as an open polyline part (shape type 3), sampled exactly like SVG/GeoJSON/DXF.
        // Before this an arc was in none of the three lists and every curve was dropped from the shapefile without a word.
        const openLines = list.filter(e => e.type === 'line' || ((e.type === 'pline' || e.type === 'rect') && !e.closed && e.pts && e.pts.length > 1))
            .concat(list.filter(e => e.type === 'arc' && e.center && e.radius > 0).map(e => ({ type: 'pline', pts: arcSamplePts(e, 48), closed: false })));
        const polygons = list.filter(e => (e.type === 'pline' || e.type === 'rect') && e.closed && e.pts && e.pts.length > 2)
            .concat(list.filter(e => e.type === 'circle' && e.center && +e.radius > 0).map(e => ({ type: 'pline', pts: circleRingPts(e, 72), closed: true })));
        const files = [];
        const enc = new TextEncoder();
        if (points.length) {
            const p = buildShpPoints(points);
            files.push({ name: 'points.shp', data: p.shp }, { name: 'points.shx', data: p.shx }, { name: 'points.dbf', data: p.dbf }, { name: 'points.cpg', data: enc.encode('UTF-8') }, { name: 'points.prj', data: enc.encode(p.prj) });
        }
        if (openLines.length) {
            const l = buildShpLines(openLines, 3);
            files.push({ name: 'lines.shp', data: l.shp }, { name: 'lines.shx', data: l.shx }, { name: 'lines.dbf', data: l.dbf }, { name: 'lines.prj', data: enc.encode(l.prj) });
        }
        if (polygons.length) {
            const g = buildShpLines(polygons, 5);
            files.push({ name: 'polygons.shp', data: g.shp }, { name: 'polygons.shx', data: g.shx }, { name: 'polygons.dbf', data: g.dbf }, { name: 'polygons.prj', data: enc.encode(g.prj) });
        }
        if (!files.length) files.push({ name: 'EMPTY.txt', data: enc.encode('No points or lines to export.') });
        return buildZip(files);
    }

    // ---------------- ZIP reader + Shapefile import ----------------
    async function readZipEntries(u8) {
        // locate End Of Central Directory
        let eocd = -1;
        for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
            if (u8[i] === 0x50 && u8[i + 1] === 0x4B && u8[i + 2] === 0x05 && u8[i + 3] === 0x06) { eocd = i; break; }
        }
        if (eocd < 0) throw new Error('not a zip');
        const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        const count = dv.getUint16(eocd + 10, true);
        let p = dv.getUint32(eocd + 16, true);
        const entries = {};
        for (let i = 0; i < count; i++) {
            if (dv.getUint32(p, true) !== 0x02014b50) break;
            const method = dv.getUint16(p + 10, true);
            const csize = dv.getUint32(p + 20, true);
            const nlen = dv.getUint16(p + 28, true);
            const elen = dv.getUint16(p + 30, true);
            const clen = dv.getUint16(p + 32, true);
            const lho = dv.getUint32(p + 42, true);
            const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
            const lnlen = dv.getUint16(lho + 26, true);
            const lelen = dv.getUint16(lho + 28, true);
            const dataStart = lho + 30 + lnlen + lelen;
            let data = u8.subarray(dataStart, dataStart + csize);
            if (method === 8) {
                const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
                data = new Uint8Array(await new Response(stream).arrayBuffer());
            } else if (method !== 0) {
                throw new Error('unsupported zip method ' + method);
            } else {
                data = data.slice();
            }
            entries[name] = data;
            p += 46 + nlen + elen + clen;
        }
        return entries;
    }

    // DBF text: UTF-8 when valid, else the code page from the .cpg file or the DBF language byte (offset 29).
    function dbfDecode(bytes, u8, cpg) {
        try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (_) { }
        const LD = { 0xC9: 'windows-1251', 0xC8: 'windows-1250', 0x57: 'windows-1252', 0x03: 'windows-1252', 0x7E: 'windows-1256', 0xCB: 'windows-1253', 0xCA: 'windows-1254', 0x4D: 'gbk', 0x4E: 'euc-kr', 0x7B: 'shift_jis', 0x78: 'big5', 0x65: 'ibm866', 0x26: 'ibm866' };
        const c = String(cpg || '').trim().toLowerCase();
        let lab = /1256/.test(c) ? 'windows-1256' : /1251/.test(c) ? 'windows-1251' : /1250/.test(c) ? 'windows-1250' : /1252/.test(c) ? 'windows-1252' : /gb|936/.test(c) ? 'gbk' : /8859-?6/.test(c) ? 'iso-8859-6' : (LD[u8[29]] || 'windows-1252');
        try { return new TextDecoder(lab).decode(bytes); } catch (_) { return new TextDecoder('windows-1252').decode(bytes); }
    }
    function readDbfNames(u8, cpg, rx, firstText) {
        /* v3122 (FAIL 11): the code field was read only when its name was CODE/DESC/DESCRIPTION or similar, so a
           shapefile whose code column is called anything else (TYPE, MATERIAL, CLASS...) imported every point with an
           empty code and said nothing. With firstText set, the first text field that is not an id field is used when no
           named code field exists. */
        const NM = rx || /^(NAME|POINT_?ID|PT_?ID|POINT|PNT|LABEL|ID|NO|NUMBER|NUM)$/i;
        /* v3125 (Main 08:24 item 5): the fallback must never take the point id as the code. A field is only used when its
           name is not an id-style name (POINT_IDEN, CODE_DESCR, ELEV_VALUE are all handled), and a field whose name
           mentions code/description/type/class/material is preferred over a plain text field. */
        const IDN = /(^|_)(NAME|ID|IDEN|IDENT|IDENTIFIER|PT|POINT|PNT|LABEL|NO|NUM|NUMBER)(_|$)|^(Z|E|N|X|Y|EASTING|NORTHING|ELEV|ELEVATION|ELEV_VALUE|HEIGHT)$/i;
        const CODISH = /CODE|DESC|DESCRIPT|FEATURE|REMARK|TYPE|CLASS|MATERIAL/i;
        const names = [];
        try {
            const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
            const nrec = dv.getUint32(4, true), hLen = dv.getUint16(8, true), rLen = dv.getUint16(10, true);
            let nameOff = -1, nameLen = 0, off = 32, nameKey = '';
            let altOff = -1, altLen = 0, altKey = '';
            let alt2 = null;
            while (off + 32 <= hLen && dv.getUint8(off) !== 0x0D) {
                const fname = new TextDecoder().decode(u8.subarray(off, off + 11)).replace(/\0.*$/, '');
                const flen = dv.getUint8(off + 16);
                if (NM.test(fname) && (nameOff < 0 || /^(NAME|CODE)$/i.test(fname))) { nameOff = off - 32; nameLen = flen; nameKey = fname.toUpperCase(); }
                else if (firstText && String.fromCharCode(dv.getUint8(off + 11)).toUpperCase() === 'C' && flen >= 1 && !IDN.test(fname)) {
                    const cand = { o: off - 32, l: flen, k: fname.toUpperCase(), good: CODISH.test(fname) };
                    if (!alt2 || (cand.good && !alt2.good)) alt2 = cand;
                }
                off += 32;
            }
            if (nameOff < 0 && alt2) { nameOff = alt2.o; nameLen = alt2.l; nameKey = alt2.k; }
            if (nameOff < 0) return names;
            // field offsets are cumulative from byte 1 of each record
            let cum = 1, off2 = 32;
            while (off2 + 32 <= hLen && dv.getUint8(off2) !== 0x0D) {
                const fname = new TextDecoder().decode(u8.subarray(off2, off2 + 11)).replace(/\0.*$/, '');
                if (fname.toUpperCase() === nameKey) { nameOff = cum; break; }
                cum += dv.getUint8(off2 + 16);
                off2 += 32;
            }
            for (let i = 0; i < nrec; i++) {
                const base = hLen + i * rLen + nameOff;
                names.push(dbfDecode(u8.subarray(base, base + nameLen), u8, cpg).replace(/\0/g, '').trim());
            }
        } catch (e) { /* names optional */ }
        return names;
    }

    function readDbfZ(u8) {
        const zs = [];
        try {
            const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
            const nrec = dv.getUint32(4, true), hLen = dv.getUint16(8, true), rLen = dv.getUint16(10, true);
            let cum = 1, zOff = -1, zLen = 0, off = 32;
            while (off + 32 <= hLen && dv.getUint8(off) !== 0x0D) {
                const fname = new TextDecoder().decode(u8.subarray(off, off + 11)).replace(/\0.*$/, '');
                if (fname.toUpperCase() === 'Z') { zOff = cum; zLen = dv.getUint8(off + 16); break; }
                cum += dv.getUint8(off + 16); off += 32;
            }
            if (zOff < 0) return zs;
            for (let i = 0; i < nrec; i++) { const base = hLen + i * rLen + zOff; const v = parseFloat(new TextDecoder().decode(u8.subarray(base, base + zLen)).trim()); zs.push(isFinite(v) ? v : 0); }
        } catch (e) { /* Z optional */ }
        return zs;
    }

    function parseShp(u8) {
        const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        if (dv.getInt32(0) !== 9994) throw new Error('not a shapefile');
        const stype = dv.getInt32(32, true);
        const recs = [];
        let off = 100;
        while (off + 8 <= u8.length) {
            const clen = dv.getInt32(off + 4) * 2; // bytes
            const base = off + 8;
            if (base + clen > u8.length) break;
            const rt = dv.getInt32(base, true);
            /* v3090 (Mando via Main): the app writes a PointZ (type 11) as soon as the points carry an elevation, and this
               reader only knew 1 / 3 / 5, so a Shapefile the app exported itself came back as "NOTHING FOUND ... Items: 0".
               11 / 13 / 15 (the Z variants) are read now, and the elevation is taken from the geometry itself. */
            if (rt === 1 || rt === 11) {
                const p = { type: 1, e: dv.getFloat64(base + 4, true), n: dv.getFloat64(base + 12, true) };
                if (rt === 11 && clen >= 28) { const zz = dv.getFloat64(base + 20, true); if (isFinite(zz)) p.z = zz; }
                recs.push(p);
            } else if (rt === 3 || rt === 5 || rt === 13 || rt === 15) {
                const nParts = dv.getInt32(base + 36, true), nPts = dv.getInt32(base + 40, true);
                const pts = [];
                for (let j = 0; j < nPts; j++) pts.push({ e: dv.getFloat64(base + 48 + j * 16, true), n: dv.getFloat64(base + 48 + j * 16 + 8, true), z: 0 });
                if (rt === 13 || rt === 15) { const zOff = base + 44 + 4 * nParts + 16 * nPts + 16; if (zOff + 8 * nPts <= base + clen) for (let j = 0; j < nPts; j++) { const zz = dv.getFloat64(zOff + j * 8, true); if (isFinite(zz)) pts[j].z = zz; } }
                recs.push({ type: (rt === 15 ? 5 : (rt === 13 ? 3 : rt)), pts: pts });
            }
            off = base + clen;
        }
        return { stype, recs };
    }

    window.SC_importShapefileZip = async function (u8) {
        try {
            const entries = await readZipEntries(u8);
            const shpNames = Object.keys(entries).filter(n => n.toLowerCase().endsWith('.shp'));
            const kmlName = Object.keys(entries).find(n => /(^|\/)doc\.kml$/i.test(n)) || Object.keys(entries).find(n => /\.kml$/i.test(n));
            if (!shpNames.length && kmlName) { // KMZ = zipped KML. v298: every .kml inside is read (before, only the first), merged as one document
                const kmls = Object.keys(entries).filter(n => /\.kml$/i.test(n) && !/(^|\/)__MACOSX\//.test(n)).sort((a, b) => (a === kmlName ? -1 : b === kmlName ? 1 : 0));
                const dec = n => new TextDecoder('utf-8').decode(entries[n]);
                if (kmls.length < 2) { parseImportedText(dec(kmlName)); return; }
                const pms = []; kmls.forEach(n => { (dec(n).match(/<Placemark\b[\s\S]*?<\/Placemark>/g) || []).forEach(x => pms.push(x)); });
                parseImportedText('<?xml version="1.0"?><kml><Document>' + pms.join('\n') + '</Document></kml>');
                try { cmdPrompt.innerText += ' | ' + kmls.length + ' KML FILES READ (' + kmls.map(n => n.split('/').pop()).join(', ') + ')'; } catch (_) { }
                return;
            }
            if (!shpNames.length) {
                /* v3028 (Main 20:24): a zip with nothing usable inside answered with a prompt line hidden behind the
                   open import dialog. It now says what the zip holds, as a toast, and the dialog stays open. */
                const _ext = {}; Object.keys(entries).forEach(n => { if (/(^|\/)__MACOSX\//.test(n) || /\/$/.test(n)) return; const m = /\.([a-z0-9]+)$/i.exec(n); if (m) _ext[m[1].toLowerCase()] = 1; });
                const _found = Object.keys(_ext).sort().join(', ') || '-';
                const _en = 'ZIP: the format inside is not supported - a zip must hold a Shapefile (.shp) or a KML (.kml). Found: ' + _found;
                const _arM = '\u0627\u0644\u0635\u064a\u063a\u0629 \u062f\u0627\u062e\u0644 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u0636\u063a\u0648\u0637 \u063a\u064a\u0631 \u0645\u062f\u0639\u0648\u0645\u0629 - \u0627\u0644\u0645\u0644\u0641 \u0644\u0627\u0632\u0645 \u064a\u062d\u062a\u0648\u064a Shapefile (.shp) \u0623\u0648 KML (.kml). \u0627\u0644\u0645\u0648\u062c\u0648\u062f: ' + _found;
                try { cmdPrompt.innerText = _en; } catch (e) {}
                try { if (window.SC_toast) SC_toast(_en, 9000, _arM); } catch (e) {}
                return;
            }
            const out = [];
            shpNames.forEach(sn => {
                const { recs } = parseShp(entries[sn]);
                const dbfName = sn.replace(/\.shp$/i, '.dbf');
                const cpgE = entries[dbfName.replace(/\.dbf$/i, '.cpg')]; const names = entries[dbfName] ? readDbfNames(entries[dbfName], cpgE ? new TextDecoder().decode(cpgE) : '') : [];
                const codesAll = entries[dbfName] ? readDbfNames(entries[dbfName], cpgE ? new TextDecoder().decode(cpgE) : '', /^(CODE|DESC|DESCRIPT|DESCRIPTION|FEATURE|FEATURECODE|FC|REMARK|REMARKS)$/i, true) : [];
                const zsAll = entries[dbfName] ? readDbfZ(entries[dbfName]) : [];
                recs.forEach((r, i) => {
                    const nm = names[i] || '';
                    if (r.type === 1) out.push({ type: 'point', id: nm || '', fromFile: !nm, e: r.e, n: r.n, z: (r.z !== undefined && isFinite(r.z)) ? r.z : (zsAll[i] || 0), code: codesAll[i] || '', layer: 'POINTS' });
                    else if (r.type === 3 || r.type === 5) {
                        let pts = r.pts;
                        const closed = r.type === 5;
                        if (closed && pts.length > 1) {
                            const a = pts[0], b = pts[pts.length - 1];
                            if (SC_tol.below(Math.abs(a.e - b.e), SC_tol.M.POINT) && SC_tol.below(Math.abs(a.n - b.n), SC_tol.M.POINT)) pts = pts.slice(0, -1);
                        }
                        if (pts.length > 1) out.push({ type: 'pline', pts: pts, closed: closed, layer: 'IMPORT' });
                    }
                });
            });
            window.SC_importEntities(out, 'SHAPEFILE');
        } catch (e) {
            cmdPrompt.innerText = 'SHAPEFILE IMPORT ERROR: ' + e.message;
        }
    };

    // ---------------- delivery helper ----------------
    function triggerDownloadBin(u8, filename, mime) {
        const blob = new Blob([u8], { type: mime || 'application/octet-stream' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        cmdPrompt.innerText = 'EXPORTED: ' + filename;
    }

    // ---------------- testable surface ----------------
    window.SC_fmt = {
        viewCount: viewCount,
        parseDXF, buildDelimited, parseDelimited, detectOrder, splitFields, qField, buildGeoJSON, parseGeoJSON, buildGPX, parseGPX,
        buildJSON, buildLandXML, buildSVG, buildPNGDataURL, pngFrame, dataURLtoBytes, buildPDF,
        buildShpPoints, buildShpLines, buildZip, buildShapefileZip, shpWKT, ORDERS,
        printList: printList, printVisible: printVisible,
        readZipEntries, parseShp, readDbfNames
    };
    // v259 (20d): the save screen asks for the same numbers the sheet prints. Same inputs, same arithmetic, same wording.
    window.SC_fmt_pdfScaleInfo = function (list, popt) {
        popt = popt || window.SC_pdfOpts || {};
        let l = list || [];
        if (popt.area === 'view' && typeof screenToWorld === 'function' && typeof width === 'number') {
            const a = screenToWorld(0, 0), b = screenToWorld(width, height);
            const w = { x0: Math.min(a.e, b.e), x1: Math.max(a.e, b.e), y0: Math.min(a.n, b.n), y1: Math.max(a.n, b.n) };
            l = inView(l, w);
        }
        if (!l.length) return { text: '' };
        const ex = extentsOf(l), dw = ex.x1 - ex.x0, dh = ex.y1 - ex.y0;
        if (!(isFinite(dw) && isFinite(dh)) || (dw <= 0 && dh <= 0)) return { text: '' };
        const pp = PAPER[popt.paper] || PAPER.A4, land = dw >= dh;
        const PW = Math.round((land ? pp[0] : pp[1]) * MMPT), PH = Math.round((land ? pp[1] : pp[0]) * MMPT), M = Math.round(10 * MMPT);
        const padX = dw * 0.05 + 1e-6, padY = dh * 0.05 + 1e-6;
        let s = Math.min((PW - 2 * M) / (dw + 2 * padX), (PH - 2 * M) / (dh + 2 * padY));
        let uMm = 1, fitUsed = false, assumed = false;
        // v260 (Main, 10:11): same hoist as buildPDF, so the screen and the paper read the unit on a Fit-page sheet too.
        {
            let _u = ''; try { _u = (window.SC_unitOf ? window.SC_unitOf() : '') || window.SC_dwgUnit || ''; } catch (_) { _u = window.SC_dwgUnit || ''; }
            const _uMm = ({ millimeter: 1, millimeters: 1, centimeter: 10, centimeters: 10, inch: 25.4, inches: 25.4, foot: 304.8, feet: 304.8, meter: 1000, meters: 1000, metre: 1000, metres: 1000, unitless: 1 })[_u];
            uMm = (_uMm == null ? 1 : _uMm);
            assumed = (_u === '' || _u === 'unitless'); // v260: explicit unitless is the same millimetre assumption
        }
        if (popt.scale > 0) {
            const fitS = s;
            const _uScale = assumed ? 1000 : uMm; // v273: same unit rule as the sheet
            s = MMPT * _uScale / popt.scale;
            if (s > fitS * 200) { s = fitS; fitUsed = true; }
        }
        const vu = uMm / 1000, visM = (PW - 2 * M) / s * vu, totM = (dw + 2 * padX) * vu;
        // v260 (Main, 09:40): the screen must say the scale the sheet is really at. When a fixed scale was too large the
        // export falls back to fitting, so the executed ratio is the fit ratio, not the one that was asked for.
        const effScale = s > 0 ? Math.round(MMPT * uMm / s) : 0;
        const scaleTxt = popt.scale > 0 ? ('1:' + popt.scale) : 'FIT';
        return { scale: popt.scale, fitUsed: fitUsed, assumed: assumed, effScale: effScale, visM: visM, totM: totM, s: s, uMm: uMm, text: showsText(visM, totM), scaleTxt: scaleTxt };
    };
    window.SC_triggerDownloadBin = triggerDownloadBin;

    // ---------------- shared import helpers ----------------
    window.SC_importEntities = function (list, label) {
        // v298 (Main): an item that is skipped always says why (GPX lat/lon that are not degrees).
        const gj = (label === 'GPX' && window.SC_gpxRejected > 0) ? window.SC_gpxRejected : 0;
        const why = gj ? ': ' + gj + ' lat/lon value(s) are not degrees (impossible numbers, looks like E/N)' : '';
        if (!list || !list.length) { cmdPrompt.innerText = 'NOTHING FOUND IN ' + (label || 'FILE') + why; return; }
        saveHistory();
        list.forEach(e => entities.push(e));
        closeModal();
        zoomExtents();
        cmdPrompt.innerText = 'IMPORTED ' + list.length + ' ITEMS (' + (label || 'FILE') + ')' + (gj ? ' | SKIPPED ' + gj + ' lat/lon value(s): not degrees' : '');
    };

    // Advanced delimited-text import with user-controlled options.
    // Auto-detects the delimiter from the first non-empty line; the old
    // parseImportedText path stays the untouched default for CSV/TXT.
    // v266 (Main 07:52): the import dialog assumed ID, E, N, Z, Code, so a file exported as E, N, Z, ID, Code or
    // ID, N, E, Z, Code came back with every column shifted. Read the order out of the file: a header row names the
    // columns exactly; without one, the columns are told apart by their content (an id is a small whole number, the
    // two large columns are the coordinates, the small one is Z, the one that is not a number is the code).
    function detectOrder(lines, delimKey) {
        const delim = DELIMS[delimKey] || ',';
        const rows = lines.map(l => splitFields(l, delim)).filter(r => r.length && r.some(x => x !== ''));
        if (!rows.length) return null;
        const H = { point_id: 'id', id: 'id', p: 'id', pt: 'id', no: 'id', easting: 'e', east: 'e', x: 'e', northing: 'n', north: 'n', y: 'n', elevation: 'z', elev: 'z', z: 'z', rl: 'z', code: 'code', desc: 'code', description: 'code', latitude: 'lat', lat: 'lat', longitude: 'lon', lon: 'lon' };
        const hk = rows[0].map(c => H[String(c).toLowerCase().replace(/[^a-z_]/g, '')] || null);
        if (hk.filter(Boolean).length >= 3 && new Set(hk.filter(Boolean)).size === hk.filter(Boolean).length) {
            const arr = hk.map(x => x).filter(Boolean);
            return { arr, skip: 1, exact: true };
        }
        const body = rows.slice(0, 40);
        const nCols = Math.max.apply(null, body.map(r => r.length));
        const num = v => { const x = Number(String(v).replace(',', '.')); return isFinite(x) ? x : NaN; };
        const colStats = [];
        for (let i = 0; i < nCols; i++) {
            const vals = body.map(r => r[i]).filter(v => v !== undefined && v !== '');
            const nums = vals.map(num).filter(x => !isNaN(x));
            colStats.push({ i, n: vals.length, numeric: nums.length === vals.length, allInt: nums.every(x => Math.abs(x - Math.round(x)) < 1e-9), maxAbs: nums.length ? Math.max.apply(null, nums.map(Math.abs)) : 0, sample: vals[0] });
        }
        const textCol = colStats.find(c => !c.numeric && c.n > 0 && !/^[\d.\-+]+$/.test(c.sample));
        const nums = colStats.filter(c => c.numeric);
        const big = nums.filter(c => c.maxAbs >= 1000).sort((a, b) => b.maxAbs - a.maxAbs);
        const small = nums.filter(c => c.maxAbs < 1000);
        if (big.length >= 2 && small.length >= 1) {
            let N = big[0], E = big[1]; // in a projected grid the northing usually carries the larger value
            // v274 (Main 19:11): the larger-value rule is only a guess. When the two values are within 2x of each other (500000.123 vs 300000.456) it cannot tell E from N, so the file's own left-to-right order is kept (E then N) and the user can change it with the order buttons.
            if (big[0].maxAbs < 2 * big[1].maxAbs && E.i > N.i) { const t = N; N = E; E = t; }
            // the id is a whole number that repeats for no row; Z is the other small column
            const uniq = c => { const vals = body.map(r => r[c.i]).filter(v => v !== undefined && v !== ''); return vals.length >= 1 && new Set(vals).size === vals.length; }; // v274: one pasted row must still find its id
            const idSmall = small.find(c => c.allInt && uniq(c));
            const Z = small.find(c => c !== idSmall) || small[0];
            const idCol = idSmall || nums.find(c => c !== N && c !== E && c !== Z && c.allInt && c.maxAbs < 1e9);
            const arr = [];
            for (let i = 0; i < nCols; i++) {
                if (i === N.i) arr.push('n'); else if (i === E.i) arr.push('e'); else if (i === Z.i) arr.push('z');
                else if (idCol && i === idCol.i) arr.push('id'); else if (textCol && i === textCol.i) arr.push('code'); else arr.push('code');
            }
            if (arr.indexOf('id') < 0 && nCols > 3) arr[0] = arr[0] === 'code' ? 'id' : arr[0];
            return { arr, skip: 0, exact: false };
        }
        if (nums.length === 3) return { arr: ['e', 'n', 'z'], skip: 0, exact: false };
        if (nums.length === 4 && big.length >= 2) {
            const N = big[0], E = big[1], rest = nums.filter(c => c !== N && c !== E);
            const arr = []; for (let i = 0; i < nCols; i++) arr.push(i === N.i ? 'n' : i === E.i ? 'e' : (rest[0] && i === rest[0].i ? 'z' : 'id'));
            return { arr, skip: 0, exact: false };
        }
        return null;
    }
    let txtImpOpts = { delim: 'comma', order: 'PENZC', skip: 0, orderArr: null };
    window.SC_openTxtImportOpts = function (content, keep) {
        if (!keep) { txtImpOpts.srcKey = null; txtImpOpts.delimPinned = false; } // v274: opened from outside = start from detection; chip clicks pass keep
        if (!content || !content.trim()) { cmdPrompt.innerText = 'PASTE TEXT OR CHOOSE A FILE FIRST'; return; }
        const lines = content.split(/\r?\n/).filter(l => l.trim());
        const first = (lines[0] || '');
        if (!txtImpOpts.delimPinned) txtImpOpts.delim = first.indexOf('\t') >= 0 ? 'tab' : (first.indexOf(';') >= 0 ? 'semi' : (first.indexOf(',') >= 0 ? 'comma' : 'space'));
        if (txtImpOpts.srcKey !== content) { txtImpOpts.srcKey = content; txtImpOpts.orderPinned = false; txtImpOpts.skipPinned = false; } // v274: a new text starts from detection again
        { const det = (txtImpOpts.orderPinned || txtImpOpts.skipPinned) ? null : detectOrder(lines, txtImpOpts.delim);
          if (det) {
              txtImpOpts.orderArr = det.arr; txtImpOpts.skip = det.skip;
              const k = Object.keys(ORDERS).find(k => ORDERS[k].join() === det.arr.join());
              txtImpOpts.order = k || 'CUSTOM';
          } }
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">الفاصل (تلقائي)</div>' +
            '<div class="sc-chips" id="scTiDelim">' + Object.keys(DELIMS).map(k => '<button class="sc-chip' + (txtImpOpts.delim === k ? ' on' : '') + '" data-v="' + k + '">' + ({ comma: 'Comma ,', space: 'Space', tab: 'Tab', semi: 'Semicolon ;' })[k] + '</button>').join('') + '</div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">ترتيب الأعمدة</div>' +
            '<div class="sc-chips" id="scTiOrder">' + (txtImpOpts.order === 'CUSTOM' && Array.isArray(txtImpOpts.orderArr) ? '<button class="sc-chip on" data-v="CUSTOM">Read from the file: ' + txtImpOpts.orderArr.join(', ') + '</button>' : '') + Object.keys(ORDERS).map(k => '<button class="sc-chip' + (txtImpOpts.order === k ? ' on' : '') + '" data-v="' + k + '">' + ({ PENZC: 'ID, E, N, Z, Code', PNEZC: 'ID, N, E, Z, Code', ENZPC: 'E, N, Z, ID, Code', XYZ: 'E, N, Z only', LL: 'Lat, Lon, Z, ID' })[k] + '</button>').join('') + '</div>' +
            '<div class="sc-note">اختر ترتيب Lat/Lon إذا كان الملف إحداثيات جغرافية، فتحول إلى النطاق النشط.</div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">تخطي أول أسطر (headers)</div>' +
            '<div class="sc-chips" id="scTiSkip">' + [0, 1, 2, 3].map(n => '<button class="sc-chip' + (txtImpOpts.skip === n ? ' on' : '') + '" data-v="' + n + '">' + n + '</button>').join('') + '</div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scTiGo">IMPORT</button>' +
            '<button class="m-btn red" onclick="openImportModal()">Back</button></div>';
        showModal('Text Import Options', html);
        const bind = (id, fn) => document.getElementById(id).querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { fn(b.getAttribute('data-v')); window.SC_openTxtImportOpts(content, true); };
        });
        bind('scTiDelim', v => { txtImpOpts.delim = v; txtImpOpts.delimPinned = true; if (!txtImpOpts.orderPinned) txtImpOpts.orderArr = null; });
        bind('scTiOrder', v => { txtImpOpts.orderPinned = true; txtImpOpts.order = v; if (v !== 'CUSTOM') txtImpOpts.orderArr = null; });
        bind('scTiSkip', v => { txtImpOpts.skipPinned = true; txtImpOpts.skip = parseInt(v, 10); });
        document.getElementById('scTiGo').onclick = () => {
            const list = parseDelimited(content, txtImpOpts);
            if (!list.length) { // v274: never a silent 0
                const dl = DELIMS[txtImpOpts.delim] || ',', ord = Array.isArray(txtImpOpts.orderArr) ? txtImpOpts.orderArr : ORDERS[txtImpOpts.order || 'PENZC'];
                const rows = content.split(/\r?\n/).slice(txtImpOpts.skip || 0).filter(l => l.trim());
                const nf = rows.length ? splitFields(rows[0].trim(), dl).length : 0;
                /* v3175 (Main 12:25): Arabic only, no diacritics on screen, and the field count through the count rule. */
                const _nfAr = (nf === 1 ? 'حقل واحد' : (nf === 2 ? 'حقلان' : nf + ' حقول'));
                const msg = 'لم يتم قراءة أي نقطة: الصف الأول فيه ' + _nfAr + '، وترتيب الأعمدة يحتاج ' + ord.length + '. غير الفاصل أو ترتيب الأعمدة أو الأسطر المتخطاة، ثم اضغط استيراد مرة أخرى.';
                cmdPrompt.innerText = msg; if (window.SC_toast) SC_toast(msg); return;
            }
            const _bad = (list.skipped || 0) + (list.shortRows || 0);
            if (_bad) {
                const msg = 'IMPORT: ' + _bad + ' row(s) skipped - a required number was missing, was not a number, or the row was short. ' +
                    '\u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f: ' + _bad + ' \u0635\u0641\u0648\u0641 \u0645\u062a\u062e\u0637\u0627\u0629 - \u0631\u0642\u0645 \u0645\u0637\u0644\u0648\u0628 \u0646\u0627\u0642\u0635 \u0623\u0648 \u063a\u064a\u0631 \u0635\u0627\u0644\u062d\u060c \u0623\u0648 \u0627\u0644\u0635\u0641 \u0623\u0642\u0635\u0631 \u0645\u0646 \u0627\u0644\u0645\u0637\u0644\u0648\u0628.';
                try { cmdPrompt.innerText = msg; } catch (_) { }
                if (window.SC_toast) SC_toast(msg, 9000);
            }
            window.SC_importEntities(list, 'TEXT');
        };
    };
})();

// ===== js/control.js =====
// ============================================================================
// StakeCAD Survey - CONTROL MODULE (js/control.js)
// Loads owner-managed control files from config/ and applies them:
//   config/settings.json  -> defaults + feature flags
//   config/users.json     -> activation / user control
//   config/updates.json   -> update notices (owner publishes a new version)
// Everything here is static-hosting friendly: plain JSON files over HTTP.
// Limits: control applies when the app has connectivity (or from the last
// cached copy offline). Client-side checks can be bypassed by a determined
// user; real license enforcement needs a server.
// ============================================================================
(function () {
    const FALLBACK_SETTINGS = {
        defaultCoordSystem: 'UTM35N',
        defaultPrecision: 3,
        defaultSnap: null,
        features: { gps: true, importExport: true, layers: true, cogo: true, stakeout: true }
    };

    async function fetchConfig(name) {
        if (name === 'settings.json' && window.SC_cfgJson) { const j = await window.SC_cfgJson(); if (!j) throw new Error('settings.json'); return j; }
        const resp = await fetch('config/' + name, { cache: 'no-store' });
        if (!resp.ok) throw new Error(name + ' http ' + resp.status);
        return resp.json();
    }

    function cmpVersions(a, b) {
        // v257 (items 4 and 13): "v256" used to parse as 0, and a build tag compared against a release name ("1.14")
        // invented an order. Two different schemes are not comparable: a v-tag on one side only returns 0, so no false update bar.
        const sa = String(a == null ? '' : a).trim(), sb = String(b == null ? '' : b).trim();
        if (/^v/i.test(sa) !== /^v/i.test(sb)) return 0;
        const pv = (v) => String(v).trim().replace(/^[^0-9]*/, '').split('.').map(x => parseInt(x, 10) || 0);
        const pa = pv(sa);
        const pb = pv(sb);
        for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
            const x = pa[i] || 0, y = pb[i] || 0;
            if (x > y) return 1;
            if (x < y) return -1;
        }
        return 0;
    }

    // ---------------- settings + feature flags ----------------
    function applySettings(s) {
        if (!localStorage.getItem('sc_last_zone') && s.defaultCoordSystem && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(s.defaultCoordSystem)) {
            activeCoordSys = s.defaultCoordSystem;
        }
        if (Number.isInteger(s.defaultPrecision) && s.defaultPrecision >= 1 && s.defaultPrecision <= 6) {
            PRECISION = s.defaultPrecision;
            const btn = document.getElementById('btnPrec');
            if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
        }
        if (s.defaultSnap && typeof snapConfig !== 'undefined') {
            Object.assign(snapConfig, s.defaultSnap);
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
        }
        const f = s.features || {};
        if (f.importExport === false) {
            document.querySelectorAll('.sys-btn').forEach(b => {
                const oc = b.getAttribute('onclick') || '';
                if (oc.includes("'import'") || oc.includes("'export'")) b.style.display = 'none';
            });
        }
        if (f.layers === false) {
            document.querySelectorAll('.sys-btn').forEach(b => {
                if (b.innerText.trim() === 'LAYERS') b.style.display = 'none';
            });
        }
        if (f.cogo === false || f.stakeout === false) {
            document.querySelectorAll('#gridCogo .drop-btn').forEach(b => {
                if (f.cogo === false || b.innerText.trim().startsWith('Stakeout')) b.style.display = 'none';
            });
        }
        if (f.gps === false && typeof toggleOfflineGPS === 'function') {
            const orig = toggleOfflineGPS;
            toggleOfflineGPS = function () {
                alert('GPS is disabled by the owner in config/settings.json');
            };
        }
    }

    // ---------------- update banner ----------------
    function showUpdateBar(info, force) {
        if (window.SCAndroid) return; // v3099
        const bar = document.createElement('div');
        bar.className = 'sc-update-bar';
        /* v3268 (Main 22:25): the bar used to append config/updates.json's releaseNotes after the version, and that field
           carries development prose ("blocks taps on the controls unless it; ..."), which showed as a wall of English
           inside the Arabic UI. The bar now shows the version and its two buttons only. The field stays in the config as
           a record; it is never painted. */
        const note = '';
        // v259 (Main, 06:45): every word on this bar goes through the language pack (SC_t), like the rest of the UI.
        const T = x => (window.SC_t ? window.SC_t(x) : x);
        bar.innerHTML = '<span>' + T('UPDATE') + ' ' + (/^v/i.test(String(info.latestVersion)) ? info.latestVersion : ('v' + info.latestVersion)) + note + '</span>'; // v259: latestVersion already carries the v
        const btnUpdate = document.createElement('button');
        btnUpdate.innerText = T('UPDATE');
        btnUpdate.onclick = async () => {
            btnUpdate.innerText = '...'; window.SC_updTap = true;
            // v259 (Main, 06:10): the UPDATE tap reloads the page, so the open project is saved first - exactly as
            // version.js and autoupdate.js already do. Without this, tapping UPDATE could throw away unsaved work.
            const saveNow = () => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} };
            saveNow();
            // v259 (Main, 05:43): if the first tap cannot finish (the old page keeps running until the new worker takes
            // over), say it plainly instead of looking dead: the update is downloaded, one more tap or a reopen finishes it.
            setTimeout(() => { try { const sp = bar.querySelector('span'); if (sp && document.body.contains(bar)) sp.textContent = T('UPDATE DOWNLOADED - tap UPDATE once more, or reopen the app, to finish'); } catch (_) {} }, 20000);
            // v259 (reviewer 2): the old code reloaded plainly when there was no waiting worker yet, and a plain
            // reload takes the document and the js straight out of the browser cache, so the phone stayed on the old
            // version. Now: wait for the new worker to finish installing, tell it to take over, and reload on a URL
            // that goes over the network (?u=timestamp).
            const goNet = () => {
                saveNow();
                // v259 (Main, 06:25): a deliberate update clears the 15 s reload guard first, so the guard can never
                // swallow the reload the user asked for.
                try { sessionStorage.removeItem('sc_rl'); } catch (_) {}
                try { if (window.SC_reloadOnce) return window.SC_reloadOnce(location.pathname + '?u=' + Date.now()); } catch (_) {}
                location.replace(location.pathname + '?u=' + Date.now());
            };
            // v285 (Main 03:23): the new build may already be installed AND active behind this page, so nothing is
            // waiting and the tap would sit 15 s for a worker that will never come. Check that first: a complete
            // cache for the version the network serves means the update is here - reload onto it at once.
            const alreadyLive = async () => {
                try {
                    const t = await fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text());
                    const mm = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
                    const lv = mm && mm[1];
                    if (!lv || lv === (window.SC_VERSION || '') || !(await caches.has('sc-' + lv))) return false;
                    const c = await caches.open('sc-' + lv);
                    const a = await c.match('./js/version.js'), b = await c.match('./index.html');
                    const tt = a ? await a.text() : '';
                    if (!a || !b) return false;
                    if (tt.indexOf("'" + lv + "'") < 0 && tt.indexOf('"' + lv + '"') < 0) return false;
                    try { sessionStorage.setItem('sc_upd_want', lv); } catch (_) {}
                    return true;
                } catch (_) { return false; }
            };
            try {
                const reg = await navigator.serviceWorker.getRegistration();
                if (reg) {
                    if (!reg.waiting && !reg.installing && await alreadyLive()) { goNet(); return; }
                    const w = await new Promise(res => {
                        if (reg.waiting) return res(reg.waiting);
                        let settled = false;
                        const done = x => { if (!settled) { settled = true; res(x || null); } };
                        const watch = nw => { if (!nw) return; if (nw.state === 'installed') return done(nw); nw.addEventListener('statechange', () => { if (nw.state === 'installed') done(nw); }); };
                        if (reg.installing) watch(reg.installing);
                        reg.addEventListener('updatefound', () => watch(reg.installing));
                        try { reg.update(); } catch (_) {}
                        setTimeout(() => done(reg.waiting), 15000);
                    });
                    if (w) {
                        w.postMessage({ type: 'SKIP_WAITING' });
                        // controllerchange reloads (see the boot listener); this is the ONE backstop if it never fires
                        setTimeout(() => { if (window.SC_updTap) goNet(); }, 8000);
                        return;
                    }
                }
            } catch (e) { /* fall through */ }
            // v285: never wipe the only complete cache while the new build is already here.
            if (await alreadyLive()) { goNet(); return; }
            // no new worker at all: clear the old caches so the next load is really the new build, and never depend on
            // SC_updateNow alone (it has a 15 s sessionStorage guard that can make it do nothing).
            // v259 (Main, 06:25): ONE owner for this path. SC_updateNow saves, clears the app caches and reloads itself,
            // so the old setTimeout(goNet, 1500) here was a second, racing reload. It is gone.
            try { if (window.SC_updateNow) { window.SC_updateNow({ force: true }); return; } } catch (_) {}
            goNet();
        };
        bar.appendChild(btnUpdate);
        if (!force) {
            const btnLater = document.createElement('button');
            btnLater.className = 'sc-later';
            btnLater.innerText = T('LATER');
            btnLater.onclick = () => bar.remove();
            bar.appendChild(btnLater);
        }
        document.body.appendChild(bar);
    }

    async function checkUpdates(currentVersion) {
        try {
            const u = await fetchConfig('updates.json');
            if (u && u.latestVersion && cmpVersions(u.latestVersion, currentVersion) > 0) {
                showUpdateBar(u, !!u.force);
            }
        } catch (e) { /* offline or missing file: no update info, app keeps working */ }
    }

    // ---------------- user activation gate ----------------
    function showGate(usersCfg, onDone) {
        const gate = document.createElement('div');
        gate.className = 'sc-gate';
        gate.innerHTML =
            '<div class="sc-gate-box">' +
            '<h2>' + (FALLBACK_SETTINGS.appName || 'JannahCAD') + '</h2>' +
            '<p>' + (usersCfg.blockedMessage || 'Activation required.') + '</p>' +
            '<input id="scGateCode" type="text" placeholder="Activation code" autocomplete="off">' +
            '<div class="sc-gate-err" id="scGateErr"></div>' +
            '<button id="scGateBtn">ACTIVATE</button>' +
            (usersCfg.ownerContact ? '<p>Owner: ' + usersCfg.ownerContact + '</p>' : '') +
            '</div>';
        document.body.appendChild(gate);
        const tryCode = () => {
            const code = document.getElementById('scGateCode').value.trim();
            const hit = (usersCfg.users || []).find(u => u.active && u.code === code);
            if (hit) {
                try { localStorage.setItem('SC_ActiveUser', JSON.stringify({ code: hit.code, name: hit.name || '' })); } catch (e) {}
                gate.remove();
                onDone(hit);
            } else {
                document.getElementById('scGateErr').innerText = 'Invalid or inactive code.';
            }
        };
        document.getElementById('scGateBtn').onclick = tryCode;
        document.getElementById('scGateCode').addEventListener('keydown', e => { if (e.key === 'Enter') tryCode(); });
    }

    async function checkUsers() {
        let usersCfg = null;
        try { usersCfg = await fetchConfig('users.json'); } catch (e) { return; } // offline: allow
        if (!usersCfg || !usersCfg.requireActivation) return;
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem('SC_ActiveUser') || 'null'); } catch (e) {}
        const ok = saved && (usersCfg.users || []).some(u => u.active && u.code === saved.code);
        if (!ok) {
            await new Promise(resolve => showGate(usersCfg, resolve));
        }
    }

    // ---------------- boot ----------------
    window.addEventListener('load', async () => {
        let settings = FALLBACK_SETTINGS;
        try { settings = Object.assign({}, FALLBACK_SETTINGS, await fetchConfig('settings.json')); } catch (e) {}
        try { applySettings(settings); } catch (e) { console.warn('settings apply failed', e); }

        if ('serviceWorker' in navigator) {
            // v259 (Main, 06:10): every reload on the update path saves the project first. SC_reloadForUpdate saves in its own
            // idle path (and on its banner tap), so only the plain fallback below needed the save added.
            navigator.serviceWorker.addEventListener('controllerchange', () => { if (!window.SC_updTap) return; if (window.SC_reloadForUpdate) window.SC_reloadForUpdate(); else { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} SC_reloadOnce(); } });
        }
        // v257 (item 13): the app version has ONE source, version.js, read at boot. settings.json no longer carries one.
        checkUpdates(window.SC_VERSION || '');
        checkUsers();
    });
})();

// ===== js/settings.js =====
// Main 20:03 item 14: the Side Rail / Folder Sheet choices were hidden while the bottom Dock is on. Choosing one now turns the Dock off (and says so) so the choice shows.
window.SC_pickLayout = function (v) {
    try {
        if (typeof window.SC_applyUiMode === 'function') window.SC_applyUiMode(v);
        if ((v === 'rail' || v === 'folders') && document.body.classList.contains('sc-dock')) {
            const p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}'); p.dock = false; localStorage.setItem('SC_UserPrefs', JSON.stringify(p));
            if (window.SC_dockSync) window.SC_dockSync();
            if (window.SC_toast) window.SC_toast('Bottom dock turned off so the ' + (v === 'rail' ? 'side rail' : 'folder sheet') + ' shows. Turn it on again in Settings > Dock.', 6000, 'تم إيقاف الشريط السفلي ليظهر التخطيط المختار. يمكن تشغيله من الإعدادات.');
        }
    } catch (_) {}
};
// ============================================================================
// StakeCAD Survey - SETTINGS & HELP MODULE (js/settings.js)
// ADDITIVE module: changes nothing unless the user opens SETTINGS and picks
// options. All formulas and tool behavior stay untouched. Personal choices
// are saved on the device (localStorage 'SC_UserPrefs') and re-applied on
// every start, on top of the owner's config/settings.json defaults.
// ============================================================================
(function () {
    const PREFS_KEY = 'SC_UserPrefs';

    function readPrefs() {
        try { const o = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; }
    }
    function writePrefs(p) {
        try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
    }

    function currentTheme() {
        if (document.body.classList.contains('sc-theme-light')) return 'light';
        if (document.body.classList.contains('sc-theme-contrast')) return 'contrast';
        return 'dark';
    }
    function applyTheme(t) {
        document.body.classList.toggle('sc-theme-light', t === 'light');
        document.body.classList.toggle('sc-theme-contrast', t === 'contrast');
    }

    function applyPrefs(p) {
        if (!p) return;
        if (Number.isInteger(p.precision) && p.precision >= 0 && p.precision <= 6) {
            PRECISION = p.precision;
            const btn = document.getElementById('btnPrec');
            if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
        }
        if (p.coordSys && typeof COORD_SYSTEMS !== 'undefined' && COORD_SYSTEMS.has(p.coordSys)) {
            activeCoordSys = p.coordSys;
        }
        if (p.snap && typeof snapConfig !== 'undefined') {
            Object.assign(snapConfig, p.snap);
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
            const st = document.getElementById('snapStatus');
            if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        }
        if (typeof p.showLabels === 'boolean') {
            showLabels = p.showLabels;
        }
        if (p.txtMode === 'auto' || p.txtMode === 'fixed') txtMode = p.txtMode;
        try { localStorage.setItem('sc_mig195t', '1'); } catch (_) {} // v273: the old one-time reset of Fixed Pixels to Auto ran on the first reload and undid the user's own choice
        if (typeof p.txtH === 'number' && p.txtH > 0 && p.txtH <= 1000) txtHeightM = p.txtH;
        if (typeof p.txtDeclutter === 'boolean') txtDeclutter = p.txtDeclutter;
        if (p.theme) applyTheme(p.theme);
        if (p.uiMode && typeof window.SC_applyUiMode === 'function') window.SC_applyUiMode(p.uiMode);
        applyDisplayPrefs(p);
        if (typeof render === 'function') render();
    }

    // Re-apply personal prefs after the owner's config finishes loading
    window.addEventListener('load', () => {
        const p = readPrefs();
        if (!Object.keys(p).length) return;
        applyPrefs(p);
        setTimeout(() => applyPrefs(readPrefs()), 1500);
    });

    // ---------------- SETTINGS SCREEN ----------------
    function chipRow(options, isOn, onPick) {
        // v273: isOn gets the option itself (every caller reads o.v) and the row gets its id, so bindChips finds it
        return '<div class="sc-chips"' + (typeof onPick === 'string' && onPick ? ' id="' + onPick + '"' : '') + '>' + options.map(o =>
            '<button class="sc-chip' + (isOn(o) ? ' on' : '') + '" data-v="' + o.v + '">' + o.t + '</button>'
        ).join('') + '</div>';
    }

    function bindChips(containerId, onPick) {
        const c = document.getElementById(containerId);
        if (!c) return;
        c.querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { onPick(b.getAttribute('data-v')); openSettingsModal(); };
        });
    }

    function openSettingsModal() {
        closeDropdowns();
        const p = readPrefs();
        const theme = currentTheme();

        let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);

        const snapDefs = [
            { k: 'enabled', t: 'SNAP ON/OFF' }, { k: 'node', t: 'Node' }, { k: 'end', t: 'Endpoint' },
            { k: 'mid', t: 'Midpoint' }, { k: 'cen', t: 'Center' }, { k: 'int', t: 'Intersection' }
        ];

        const html =
            '<div class="m-row"><button class="m-btn ok" id="scSetDrawer">OPEN FULL SETTINGS PANEL</button></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Units &amp; Precision</div>' +
            chipRow([1, 2, 3, 4, 5, 6].map(n => ({ v: n, t: '0.' + '0'.repeat(n - 1) + (n === 1 ? '' : '') + '0 m'.replace('0 m', 'm') })), o => o.v === PRECISION, null) +
            '<div class="sc-note">Decimal places shown for coordinates, distances and areas. Display only - calculations keep full precision.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Coordinate System (Egypt UTM)</div>' +
            '<select id="scSetSys">' + sysOpts + '</select>' +
            '<div class="sc-note">Used for GPS conversion and Google Earth (KML) export.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Auto-Snap</div>' +
            chipRow(snapDefs.map(s => ({ v: s.k, t: s.t })), o => snapConfig[o.v] !== false, null) +
            '<div class="sc-note">Which points the crosshair jumps to while drawing.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Display</div>' +
            chipRow([{ v: 'labels', t: 'Point Labels' }], () => showLabels, null) +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'dark', t: 'Dark' }, { v: 'contrast', t: 'High Contrast' }], o => o.v === theme, null) +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'rail', t: 'Side Rail' }, { v: 'folders', t: 'Folder Sheet' }, { v: 'classic', t: 'Classic Tabs' }], o => o.v === (document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic')), null) +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'auto', t: 'Text Auto-Scale' }, { v: 'fixed', t: 'Fixed Pixels' }], o => o.v === txtMode, 'scSetTxtMode') +
            '<div style="height:8px;"></div>' +
            chipRow([1, 2, 3.5, 5, 10].map(h => ({ v: h, t: h + 'm text' })), o => Math.abs(o.v - txtHeightM) < 1e-9, 'scSetTxtH') +
            '<div style="height:8px;"></div>' +
            chipRow([{ v: 'decl', t: 'Declutter Labels' }], () => txtDeclutter, 'scSetTxtDecl') +
            '<div class="sc-note">Theme restyles menus and panels. Interface: side rail (vertical buttons), folder sheet (one COMMANDS button) or classic top tabs. Text Auto-Scale: annotations grow/shrink with zoom at the chosen meter height; Declutter hides overlapping labels when zoomed out.</div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">Data &amp; Backup</div>' +
            '<div class="m-row"><button class="m-btn blue" id="scSetSave">Save Project</button>' +
            '<button class="m-btn blue" id="scSetFile">Save .scad File</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scSetImport">Import File</button>' +
            '<button class="m-btn red" id="scSetNew">New Project</button></div>' +
            '<div class="sc-note" id="scSetBk"></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">About</div><div class="m-row"><button class="m-btn" style="background:#30363d;" id="scSetLic">Licenses &amp; Notices</button></div></div>' +

            '<div class="m-row"><button class="m-btn ok" id="scSetSavePrefs">SAVE AS MY DEFAULTS</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scSetReset">Reset To App Defaults</button>' +
            '<button class="m-btn red" onclick="closeModal()">Close</button></div>';

        showModal('Settings', html);

        // fix precision chips labels (0.m / 0.0m style was awkward above; set clean labels)
        const sec1 = document.querySelectorAll('.sc-set-section')[0].querySelector('.sc-chips');
        const labels = ['0m', '0.0m', '0.00m', '0.000m', '0.0000m', '0.00000m', '0.000000m'];
        sec1.querySelectorAll('.sc-chip').forEach((b, i) => { b.innerText = labels[i + 1]; });

        bindChips(null, null); // no-op guard

        // precision chips
        sec1.querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => {
                PRECISION = parseInt(b.getAttribute('data-v'), 10); setPref('precision', PRECISION);
                const btn = document.getElementById('btnPrec');
                if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
                render();
                openSettingsModal();
            };
        });
        // coord system
        document.getElementById('scSetSys').onchange = e => { activeCoordSys = e.target.value; setPref('coordSys', activeCoordSys); };
        // snap chips
        const sec3 = document.querySelectorAll('.sc-set-section')[2].querySelector('.sc-chips');
        sec3.querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => {
                const k = b.getAttribute('data-v');
                if (window.SC_snapToggle) window.SC_snapToggle(k);
                else if (k === 'enabled') { snapConfig.enabled = snapConfig.enabled === false ? true : false; }
                else { snapConfig.enabled = true; snapConfig[k] = snapConfig[k] === false ? true : false; }
                if (typeof populateSnapMenu === 'function') populateSnapMenu();
                const st = document.getElementById('snapStatus');
                if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
                setPref('snap', Object.assign({}, snapConfig));
                openSettingsModal();
            };
        });
        // display chips: labels + theme
        const sec4 = document.querySelectorAll('.sc-set-section')[3].querySelectorAll('.sc-chips');
        sec4[0].querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { showLabels = !showLabels; setPref('showLabels', showLabels); render(); openSettingsModal(); };
        });
        sec4[1].querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { applyTheme(b.getAttribute('data-v')); setPref('theme', b.getAttribute('data-v')); openSettingsModal(); };
        });
        sec4[2].querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { window.SC_pickLayout(b.getAttribute('data-v')); setPref('uiMode', b.getAttribute('data-v')); openSettingsModal(); };
        });
        bindChips('scSetTxtMode', v => { txtMode = v; setPref('txtMode', v); render(); });
        bindChips('scSetTxtH', v => { txtHeightM = parseFloat(v); setPref('txtH', txtHeightM); render(); });
        bindChips('scSetTxtDecl', () => { txtDeclutter = !txtDeclutter; setPref('txtDeclutter', txtDeclutter); render(); });
        // data & backup
        const bk = localStorage.getItem('SurveyCAD_Backup');
        document.getElementById('scSetBk').innerText = bk ? ('Device backup: ' + (JSON.parse(bk).entities || []).length + ((JSON.parse(bk).entities || []).length === 1 ? ' item' : ' items') + ' saved.') : 'No project saved on this device yet.';
        document.getElementById('scSetSave').onclick = () => { saveProjectLocal(); };
        document.getElementById('scSetFile').onclick = () => { closeModal(); saveProjectAsFile(); };
        document.getElementById('scSetImport').onclick = () => { closeModal(); openDynamicModal('import'); };
        document.getElementById('scSetNew').onclick = () => { closeModal(); newProject(); };
        // save / reset defaults
        document.getElementById('scSetSavePrefs').onclick = () => {
            writePrefs({
                precision: PRECISION,
                coordSys: activeCoordSys,
                snap: Object.assign({}, snapConfig),
                showLabels: showLabels,
                theme: currentTheme(),
                uiMode: document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic'),
                txtMode: txtMode,
                txtH: txtHeightM,
                txtDeclutter: txtDeclutter
            });
            cmdPrompt.innerText = 'YOUR DEFAULTS SAVED ON THIS DEVICE';
            openSettingsModal();
        };
        document.getElementById('scSetReset').onclick = () => {
            localStorage.removeItem(PREFS_KEY);
            window.location.reload();
        };
        document.getElementById('scSetDrawer').onclick = () => { closeModal(); openDrawer(); };
        // v56: one command = one place. These repeat commands that live on the board / dock, so they are not shown here.
        try {
            const secs = Array.from(document.querySelectorAll('.sc-set-section'));
            const rows = secs[3] ? Array.from(secs[3].querySelectorAll('.sc-chips')) : [];
            [secs[0], secs[1], secs[2], secs[4]].forEach(x => { if (x) x.remove(); });
            [rows[0], rows[1]].forEach(r => { if (r) { const sp = r.nextElementSibling; r.remove(); if (sp && sp.tagName === 'DIV' && !sp.className && sp.style.height) sp.remove(); } });
        } catch (_) {}
    }
    modalHandlers.set('settings', openSettingsModal);

    // ---------------- SIDE SETTINGS DRAWER ----------------
    // Persistent slide-out panel on the right edge, from below the title bar to
    // above the bottom prompt bar, so the canvas and its controls stay usable.
    // Every change applies live AND is saved on the device immediately.
    // Sections collapse; named presets save/apply whole configurations.
    let drawerEl = null;
    let autoSaveTimer = null;

    const BUILTIN_PRESETS = {
        'Field (Bright Sun)': { theme: 'contrast', bright: 115, contrast: 115, lineScale: 1.5, gridOn: true, gridColor: '#30363d', bg: '' },
        'Office (Dark)': { theme: 'dark', bright: 100, contrast: 100, lineScale: 1, gridOn: true, gridColor: '', bg: '' },
    };

    function setPref(k, v) { const p = readPrefs(); p[k] = v; writePrefs(p); }
    window.SC_setPref = setPref; window.setPref = setPref; // v273: one place for every setting (labels.js, precise.js, commands call it)

    window.SC_getDisplay = function () { const p = readPrefs(); return { theme: currentTheme(), bright: p.bright != null ? p.bright : 100, contrast: p.contrast != null ? p.contrast : 100 }; };
    window.SC_setDisplay = function (k, v) { if (k === 'theme') { applyTheme(v); setPref('theme', v); } else { setPref(k, v); applyDisplayPrefs(readPrefs()); } };
    function applyDisplayPrefs(p) {
        if (!p) return;
        try { if (window.SC_applyHomeLook) window.SC_applyHomeLook(); } catch (_) {}
        const cv = document.getElementById('cadCanvas');
        if (cv) {
            const b = (typeof p.bright === 'number' ? p.bright : 100) / 100;
            const c = (typeof p.contrast === 'number' ? p.contrast : 100) / 100;
            cv.style.filter = (b === 1 && c === 1) ? '' : 'brightness(' + b + ') contrast(' + c + ')';
        }
        window.SC_grid = { on: p.gridOn !== false, color: p.gridColor || '', bg: p.bg || '' };
        window.SC_lineScale = (typeof p.lineScale === 'number' && p.lineScale > 0) ? p.lineScale : 1;
        applyAutosave(typeof p.autoSaveMin === 'number' ? p.autoSaveMin : 0);
    }

    function applyAutosave(min) {
        if (autoSaveTimer) { clearInterval(autoSaveTimer); autoSaveTimer = null; }
        if (false) { // v173: autosave removed
            autoSaveTimer = setInterval(() => {
                try {
                    if (entities.length && typeof saveProjectLocal === 'function') {
                        saveProjectLocal();
                        const cp = document.getElementById('cmdPrompt');
                        if (cp) cp.innerText = 'AUTO-SAVED ON DEVICE (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')';
                    }
                } catch (e) {}
            }, min * 60000);
        }
    }

    function applyPreset(name) {
        const custom = (readPrefs().presets || {});
        const base = BUILTIN_PRESETS[name] || custom[name];
        if (!base) return;
        const p = Object.assign(readPrefs(), base);
        writePrefs(p);
        if (base.theme) applyTheme(base.theme);
        if (base.txtMode) txtMode = base.txtMode;
        if (typeof base.txtH === 'number') txtHeightM = base.txtH;
        if (typeof base.txtDeclutter === 'boolean') txtDeclutter = base.txtDeclutter;
        if (typeof base.showLabels === 'boolean') showLabels = base.showLabels;
        if (Number.isInteger(base.precision)) { PRECISION = base.precision; const b = document.getElementById('btnPrec'); if (b) b.innerText = (0).toFixed(PRECISION) + 'm'; }
        if (base.uiMode && typeof window.SC_applyUiMode === 'function') window.SC_applyUiMode(base.uiMode);
        applyDisplayPrefs(p);
        if (typeof render === 'function') render();
    }

    function saveCurrentAsPreset(name) {
        const p = readPrefs();
        const custom = p.presets || {};
        custom[name] = {
            theme: currentTheme(), bright: p.bright != null ? p.bright : 100, contrast: p.contrast != null ? p.contrast : 100,
            lineScale: window.SC_lineScale || 1, gridOn: !window.SC_grid || window.SC_grid.on !== false,
            gridColor: (window.SC_grid && window.SC_grid.color) || '', bg: (window.SC_grid && window.SC_grid.bg) || '',
            txtMode: txtMode, txtH: txtHeightM, txtDeclutter: txtDeclutter, showLabels: showLabels,
            precision: PRECISION, angleFmt: p.angleFmt || 'dec',
            uiMode: document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic')
        };
        setPref('presets', custom);
    }

    function drawerChips(options, isOn, k) {
        return '<div class="sc-chips">' + options.map(o =>
            '<button class="sc-chip' + (isOn(o.v) ? ' on' : '') + '" data-k="' + k + '" data-v="' + o.v + '">' + o.t + '</button>'
        ).join('') + '</div>';
    }
    function swatchRow(colors, cur, k) {
        return '<div class="sc-swatches">' + colors.map(c =>
            '<button class="sc-sw' + ((cur || '') === c.v ? ' on' : '') + '" data-k="' + k + '" data-v="' + c.v + '" title="' + c.t + '" style="background:' + (c.v || 'var(--sc-bg)') + '">' + (c.v ? '' : 'A') + '</button>'
        ).join('') + '</div>';
    }

    const DRAWER_SECTIONS = [
        {
            key: 'presets', title: 'Presets',
            note: 'One tap loads a whole configuration. Save your own with SAVE CURRENT.'
        },
        { key: 'display', title: 'Display & Screen', note: 'Applies live on the canvas. Brightness/contrast help in direct sun.' },
        { key: 'text', title: 'Text & Labels', note: '' },
        { key: 'layout', title: 'Interface Layout', note: '' },
        { key: 'savedata', title: 'Save & Data', note: '' },
        { key: 'selftest', title: 'Self-Test', note: 'Starts every board command and reports green / red. It checks that each command responds without an error. Numbers are checked by separate hard-number tests.' }
    ];

    function drawerSectionBody(key) {
        const p = readPrefs();
        if (key === 'presets') {
            const custom = p.presets || {};
            const names = Object.keys(BUILTIN_PRESETS).concat(Object.keys(custom));
            return drawerChips(names.map(n => ({ v: n, t: n })), () => false, 'preset') +
                (Object.keys(custom).length ? '<div class="sc-note">Delete a custom preset: ' + Object.keys(custom).map(n => '<button class="sc-chip" data-delpreset="' + n + '">✕ ' + n + '</button>').join(' ') + '</div>' : '') +
                '<div class="m-row"><button class="m-btn ok" id="scDrwSavePreset">SAVE CURRENT AS PRESET</button></div>';
        }
        if (key === 'display') {
            const theme = currentTheme();
            return '<div class="sc-drw-lbl">Canvas Background</div>' +
                swatchRow([{ v: '', t: 'App default' }, { v: '#000000', t: 'Black' }, { v: '#ffffff', t: 'White' }, { v: '#0d1b2a', t: 'Night blue' }, { v: '#f4ecd8', t: 'Paper' }, { v: '#0f2a1d', t: 'Dark green' }], p.bg || '', 'bg') +
                '<div class="sc-drw-lbl">Grid</div>' +
                drawerChips([{ v: '1', t: 'Grid ON' }, { v: '0', t: 'Grid OFF' }], v => (p.gridOn !== false) === (v === '1'), 'gridOn') +
                swatchRow([{ v: '', t: 'Theme default' }, { v: '#30363d', t: 'Gray' }, { v: '#264a7a', t: 'Blue' }, { v: '#b8c0c8', t: 'Light gray' }, { v: '#3d2b1f', t: 'Brown' }], p.gridColor || '', 'gridColor') +
                '<div class="sc-drw-lbl">Line Weight</div>' +
                drawerChips([{ v: '0.75', t: 'Thin' }, { v: '1', t: 'Normal' }, { v: '1.5', t: 'Bold' }, { v: '2', t: 'Heavy' }, { v: '3', t: 'X-Heavy' }], v => Math.abs(parseFloat(v) - (p.lineScale || 1)) < 1e-9, 'lineScale');
        }
        if (key === 'text') {
            return '<div class="sc-drw-lbl">Text Size Mode</div>' +
                drawerChips([{ v: 'auto', t: 'Auto-Scale (m)' }, { v: 'fixed', t: 'Fixed Pixels' }], v => v === txtMode, 'txtMode') +
                drawerChips([1, 2, 3.5, 5, 10].map(h => ({ v: h, t: h + 'm' })), v => Math.abs(v - txtHeightM) < 1e-9, 'txtH') +
                drawerChips([{ v: 'decl', t: 'Declutter Labels' }], () => txtDeclutter, 'decl');
        }
        if (key === 'units') {
            const plabels = ['0m', '0.0m', '0.00m', '0.000m', '0.0000m', '0.00000m', '0.000000m'];
            return '<div class="sc-drw-lbl">Decimals</div>' +
                drawerChips([0, 1, 2, 3, 4, 5, 6].map(n => ({ v: n, t: plabels[n] })), v => v === PRECISION, 'precision') +
                '<div class="sc-drw-lbl">Angle Format (field modules)</div>' +
                drawerChips([{ v: 'dec', t: 'Decimal °' }, { v: 'dms', t: 'D°M\'S"' }], v => v === (p.angleFmt || 'dec'), 'angleFmt');
        }
        if (key === 'snap') {
            const defs = [
                { k: 'enabled', t: 'SNAP ON/OFF' }, { k: 'node', t: 'Node' }, { k: 'end', t: 'Endpoint' },
                { k: 'mid', t: 'Midpoint' }, { k: 'cen', t: 'Center' }, { k: 'int', t: 'Intersection' }
            ];
            return drawerChips(defs.map(s => ({ v: s.k, t: s.t })), v => snapConfig[v] !== false, 'snap');
        }
        if (key === 'coordsys') {
            const cz = (typeof window.SC_listCustomZones === 'function') ? window.SC_listCustomZones() : {};
            const del = Object.keys(cz).map(k =>
                '<button class="sc-chip" data-delzone="' + k + '">✕ ' + cz[k].name + '</button>').join(' ');
            return '<select id="scDrwSys">' + window.SC_zoneOptsHtml(activeCoordSys) + '</select>' +
                '<div class="m-row"><button class="m-btn blue" id="scDrwAddZone">+ ADD CUSTOM ZONE</button></div>' +
                (del ? '<div class="sc-note">Your custom zones (tap ✕ to delete): ' + del + '</div>' : '') +
                '<div class="sc-note">Custom zones project GPS (WGS 84) lat/lon onto the chosen ellipsoid with your parameters. No datum shift is applied - if the local datum differs from WGS 84, expect an offset of up to a few hundred meters from official grid values.</div>';
        }
        if (key === 'layout') {
            const cur = document.body.classList.contains('sc-rail') ? 'rail' : (document.body.classList.contains('sc-folders') ? 'folders' : 'classic');
            return drawerChips([{ v: 'rail', t: 'Side Rail' }, { v: 'folders', t: 'Folder Sheet' }, { v: 'classic', t: 'Classic Tabs' }], v => v === cur, 'uiMode') +
                '<div class="sc-drw-lbl">Menus</div>' +
                drawerChips([{ v: '0', t: 'Auto-close after command' }, { v: '1', t: 'Keep menus open' }], v => (!!p.keepPanels) === (v === '1'), 'keepPanels') +
                '<div class="sc-note">Default: a menu closes after you pick a command. Pin any menu with its 📌 button, or switch keep-open ON here.</div>';
        }
        if (key === 'gps') {
            const g = (typeof window.SC_gpsGetOpts === 'function') ? window.SC_gpsGetOpts() : { autoSec: 0, minAcc: 0 };
            return '<div class="sc-drw-lbl">Auto-record every</div>' +
                drawerChips([{ v: '0', t: 'Off' }, { v: '5', t: '5s' }, { v: '10', t: '10s' }, { v: '30', t: '30s' }, { v: '60', t: '60s' }], v => parseInt(v, 10) === (g.autoSec || 0), 'gpsAuto') +
                '<div class="sc-drw-lbl">Minimum accuracy</div>' +
                drawerChips([{ v: '0', t: 'Any' }, { v: '5', t: '5m' }, { v: '10', t: '10m' }, { v: '20', t: '20m' }], v => parseInt(v, 10) === (g.minAcc || 0), 'gpsAcc');
        }
        if (key === 'selftest') {
            return '<div class="m-row"><button class="m-btn" id="scSelfRun">Run Self-Test</button></div>' + (window.SC_selfLast ? '<div class="sc-note">Last run: ' + window.SC_selfLast + '</div>' : '');
        }
        if (key === 'savedata') {
            const bk = localStorage.getItem('SurveyCAD_Backup');
            return '<div class="sc-drw-lbl">Ask me to save every</div>' + drawerChips([{ v: '0', t: 'Off' }, { v: '2', t: '2 min' }, { v: '5', t: '5 min' }, { v: '10', t: '10 min' }], v => parseInt(v, 10) === (window.SC_saveAskMin ? SC_saveAskMin() : 5), 'autoSaveMin') +
                '<div class="sc-note">Nothing is saved without your tap. Emergency copy goes to a separate recovery slot only.</div>' +
                '<div class="sc-note" id="scDrwBk">' + (bk ? 'Device backup: ' + (JSON.parse(bk).entities || []).length + ((JSON.parse(bk).entities || []).length === 1 ? ' item' : ' items') + ' saved.' : 'No project saved on this device yet.') + '</div>' +
                '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scDrwReset">Reset To App Defaults</button></div>';
        }
        return '';
    }

    function renderDrawer(keepScroll) {
        if (!drawerEl) return;
        const body = drawerEl.querySelector('.sc-drw-body');
        const st = keepScroll ? body.scrollTop : 0;
        const collapsed = readPrefs().drawerCollapsed || {};
        body.innerHTML = DRAWER_SECTIONS.map(s =>
            '<div class="sc-drw-sec' + (collapsed[s.key] ? ' closed' : '') + '" data-sec="' + s.key + '">' +
            '<div class="sc-drw-sec-h"><span>' + s.title + '</span><span class="sc-drw-arrow">' + (collapsed[s.key] ? '▸' : '▾') + '</span></div>' +
            '<div class="sc-drw-sec-b">' + drawerSectionBody(s.key) + (s.note ? '<div class="sc-note">' + s.note + '</div>' : '') + '</div></div>'
        ).join('');
        // v274 (Main 14:24): these stay English in Arabic mode (owner's list); everything else in the drawer is translated by the language dictionary
        { const KEEP = ['Grid ON', 'Grid OFF', 'Line Weight', 'Thin', 'Normal', 'Bold', 'Heavy', 'X-Heavy', 'Text Size Mode', 'Auto-Scale (m)', 'Fixed Pixels', '1m', '2m', '3.5m', '5m', '10m', 'Declutter Labels', 'Off', '2 min', '5 min', '10 min', 'Field (Bright Sun)', 'Office (Dark)'];
          body.querySelectorAll('.sc-chip,.sc-drw-lbl').forEach(e => { if (KEEP.indexOf((e.textContent || '').trim()) >= 0) e.setAttribute('data-no-i18n', '1'); }); }
        body.scrollTop = st;
        bindDrawer();
    }

    function bindDrawer() {
        const body = drawerEl.querySelector('.sc-drw-body');
        body.querySelectorAll('.sc-drw-sec-h').forEach(h => {
            h.onclick = () => {
                const k = h.parentElement.getAttribute('data-sec');
                const c = readPrefs().drawerCollapsed || {};
                c[k] = !c[k]; setPref('drawerCollapsed', c); renderDrawer(true);
            };
        });
        body.querySelectorAll('.sc-chip[data-k]').forEach(b => {
            b.onclick = () => { drawerChip(b.getAttribute('data-k'), b.getAttribute('data-v')); };
        });
        body.querySelectorAll('.sc-sw[data-k]').forEach(b => {
            b.onclick = () => { setPref(b.getAttribute('data-k'), b.getAttribute('data-v')); applyDisplayPrefs(readPrefs()); render(); renderDrawer(true); };
        });
        body.querySelectorAll('[data-delpreset]').forEach(b => {
            b.onclick = () => {
                const p = readPrefs(); const custom = p.presets || {};
                delete custom[b.getAttribute('data-delpreset')];
                setPref('presets', custom); renderDrawer(true);
            };
        });
        const sp = document.getElementById('scDrwSavePreset');
        if (sp) sp.onclick = async () => {
            const name = await SC_ask('Preset name:', '');
            if (name && name.trim()) { saveCurrentAsPreset(name.trim()); renderDrawer(true); }
        };
        const br = document.getElementById('scDrwBright');
        if (br) {
            br.oninput = () => { document.getElementById('scDrwBVal').innerText = br.value + '%'; setPref('bright', parseInt(br.value, 10)); applyDisplayPrefs(readPrefs()); };
        }
        const cr = document.getElementById('scDrwContrast');
        if (cr) {
            cr.oninput = () => { document.getElementById('scDrwCVal').innerText = cr.value + '%'; setPref('contrast', parseInt(cr.value, 10)); applyDisplayPrefs(readPrefs()); };
        }
        const sys = document.getElementById('scDrwSys');
        if (sys) sys.onchange = e => { activeCoordSys = e.target.value; setPref('coordSys', activeCoordSys); };
        body.querySelectorAll('[data-delzone]').forEach(b => {
            b.onclick = async () => {
                if (!(await SC_confirm('Delete custom zone "' + b.getAttribute('data-delzone') + '"?'))) return;
                window.SC_deleteCustomZone(b.getAttribute('data-delzone'));
                renderDrawer(true);
            };
        });
        const az = document.getElementById('scDrwAddZone');
        if (az) az.onclick = () => openCustomZoneForm();
        const sd = document.getElementById('scDrwSave'); if (sd) sd.onclick = () => saveProjectLocal();
        const sf = document.getElementById('scDrwFile'); if (sf) sf.onclick = () => { closeDrawer(); saveProjectAsFile(); };
        const si = document.getElementById('scDrwImport'); if (si) si.onclick = () => { closeDrawer(); openDynamicModal('import'); };
        const sn = document.getElementById('scDrwNew'); if (sn) sn.onclick = () => { closeDrawer(); newProject(); };
        const sr = document.getElementById('scDrwReset'); if (sr) sr.onclick = () => { localStorage.removeItem(PREFS_KEY); window.location.reload(); };
    }

    function drawerChip(k, v) {
        if (k === 'preset') { applyPreset(v); renderDrawer(true); return; }
        if (k === 'theme') { applyTheme(v); setPref('theme', v); render(); }
        else if (k === 'uiMode') { window.SC_pickLayout(v); setPref('uiMode', v); }
        else if (k === 'precision') { PRECISION = parseInt(v, 10); const b = document.getElementById('btnPrec'); if (b) b.innerText = (0).toFixed(PRECISION) + 'm'; setPref('precision', PRECISION); render(); }
        else if (k === 'angleFmt') { setPref('angleFmt', v); }
        else if (k === 'labels') { showLabels = !showLabels; setPref('showLabels', showLabels); render(); }
        else if (k === 'txtMode') { txtMode = v; setPref('txtMode', v); render(); }
        else if (k === 'txtH') { txtHeightM = parseFloat(v); setPref('txtH', txtHeightM); render(); }
        else if (k === 'decl') { txtDeclutter = !txtDeclutter; setPref('txtDeclutter', txtDeclutter); render(); }
        else if (k === 'snap') {
            if (window.SC_snapToggle) window.SC_snapToggle(v);
            else if (v === 'enabled') snapConfig.enabled = snapConfig.enabled === false ? true : false;
            else { snapConfig.enabled = true; snapConfig[v] = snapConfig[v] === false ? true : false; }
            if (typeof populateSnapMenu === 'function') populateSnapMenu();
            const st = document.getElementById('snapStatus');
            if (st) st.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
            setPref('snap', Object.assign({}, snapConfig));
        }
        else if (k === 'gridOn') { setPref('gridOn', v === '1'); applyDisplayPrefs(readPrefs()); render(); }
        else if (k === 'lineScale') { setPref('lineScale', parseFloat(v)); applyDisplayPrefs(readPrefs()); render(); }
        else if (k === 'gpsAuto') { if (typeof window.SC_gpsSetAuto === 'function') window.SC_gpsSetAuto(parseInt(v, 10)); }
        else if (k === 'gpsAcc') { if (typeof window.SC_gpsSetMinAcc === 'function') window.SC_gpsSetMinAcc(parseInt(v, 10)); }
        else if (k === 'autoSaveMin') { try { localStorage.setItem('sc_saveask', String(parseInt(v, 10))); } catch (_) {} setPref('autoSaveMin', parseInt(v, 10)); applyAutosave(parseInt(v, 10)); }
        else if (k === 'keepPanels') { setPref('keepPanels', v === '1'); }
        renderDrawer(true);
    }

    // ---------------- CUSTOM ZONE FORM ----------------
    function openCustomZoneForm() {
        let datOpts = '';
        Object.keys(window.SC_DATUMS).forEach(k => { datOpts += '<option value="' + k + '">' + window.SC_DATUMS[k].name + '</option>'; });
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Zone Definition (Transverse Mercator)</div>' +
            '<input id="scCzName" placeholder="Zone name (e.g. My Site Grid)">' +
            '<input id="scCzLon0" type="number" step="any" placeholder="Central meridian ° (e.g. 33)">' +
            '<input id="scCzLat0" type="number" step="any" placeholder="Latitude of origin ° (usually 0)" value="0">' +
            '<input id="scCzFe" type="number" step="any" placeholder="False easting m (e.g. 500000)" value="500000">' +
            '<input id="scCzFn" type="number" step="any" placeholder="False northing m (usually 0)" value="0">' +
            '<input id="scCzK0" type="number" step="any" placeholder="Scale factor (0.9996 UTM / 1 local)" value="0.9996">' +
            '<select id="scCzDatum">' + datOpts + '</select></div>' +
            '<div class="sc-note">The projection math is the same verified engine as the built-in zones. No datum shift to/from WGS 84.</div>' +
            '<div class="m-row"><button class="m-btn ok" id="scCzSave">ADD ZONE</button>' +
            '<button class="m-btn red" onclick="closeModal()">Cancel</button></div>';
        showModal('Add Custom Zone', html);
        document.getElementById('scCzSave').onclick = () => {
            const name = document.getElementById('scCzName').value.trim();
            const lon0 = parseFloat(document.getElementById('scCzLon0').value);
            const lat0 = parseFloat(document.getElementById('scCzLat0').value) || 0;
            const fe = parseFloat(document.getElementById('scCzFe').value) || 0;
            const fn = parseFloat(document.getElementById('scCzFn').value) || 0;
            const k0 = parseFloat(document.getElementById('scCzK0').value);
            const datum = document.getElementById('scCzDatum').value;
            if (!name) { alert('Enter a zone name.'); return; }
            if (isNaN(lon0) || lon0 < -180 || lon0 > 180) { alert('Central meridian must be between -180 and 180.'); return; }
            if (isNaN(k0) || k0 <= 0 || k0 > 2) { alert('Scale factor must be between 0 and 2.'); return; }
            const key = window.SC_addCustomZone({ name, lon0, lat0, fe, fn, k0, datum });
            activeCoordSys = key; setPref('coordSys', key);
            closeModal();
            cmdPrompt.innerText = 'CUSTOM ZONE ADDED: ' + name;
            renderDrawer(true);
        };
    }

    function openDrawer() {
        if (!drawerEl) {
            drawerEl = document.createElement('div');
            drawerEl.id = 'scDrawer';
            drawerEl.innerHTML = '<div class="sc-drw-head"><span>⚙️ SETTINGS</span>' +
                '<button class="sc-cmd-close" id="scDrwClose">✕</button></div><div class="sc-drw-body"></div>';
            document.body.appendChild(drawerEl);
            document.getElementById('scDrwClose').onclick = closeDrawer;
        }
        renderDrawer();
        drawerEl.style.display = 'flex';
    }
    function closeDrawer() { if (drawerEl) drawerEl.style.display = 'none'; }
    window.SC_openDrawer = openDrawer;
    window.SC_closeDrawer = closeDrawer;
    window.SC_applyPreset = applyPreset;
    window.SC_applyDisplayPrefs = applyDisplayPrefs;

    // ---------------- HELP / GUIDE ----------------
    function openHelpModal() {
        closeDropdowns();
        const sec = (t, d) => '<div class="sc-help-sec"><b>' + t + '</b><div>' + d + '</div></div>';
        const html =
            sec('Top Buttons', 'IMPORT: bring in points (CSV, TXT, Leica GSI, Sokkia SDR, KML, DXF, .scad project). EXPORT: save your work as CSV, DXF (AutoCAD), KML (Google Earth), GSI or SDR. DATA: point table, GPS, save/new project. LAYERS: organize items into levels. ALL: zoom to fit everything. 0.000m: tap to change decimals.') +
            sec('DRAW Menu', 'Every tool tells you each step in the yellow strip at the bottom (example: LINE [1/2] then [2/2]). Tap FINISH to end a polyline, CANCEL to exit a tool.') +
            sec('SNAP Menu', 'Controls what the crosshair jumps to: point, endpoint, midpoint, center, intersection. Green = active.') +
            sec('MEASURE Menu', 'Distances (2D/3D), chainage, 3-point angle, areas by picking corners or by tapping a closed shape. Results show in meters and Egyptian units (feddan, kirat, sahm).') +
            sec('COGO Menu', 'Stakeout by azimuth/angle/delta/offset, station &amp; offset, divide line, intersections, resection, Z interpolation. Modal tools ask for numbers; screen tools ask you to tap points.') +
            sec('EDIT Menu', 'Move, modify point E/N/Z, trim, extend, delete, hide labels, undo/redo.') +
            sec('GPS (DATA Menu)', 'Live GPS works offline using the phone sensor. Start it, wait for the accuracy reading, then Record GPS Pt. Needs location permission.') +
            sec('Saving', 'DATA &gt; Save keeps the project on this device and it comes back automatically next time. Save As (.scad) makes a file you can send by WhatsApp and import anywhere.') +
            sec('Settings', 'SETTINGS button: precision, coordinate system, snap, labels, theme, backup. Tap SAVE AS MY DEFAULTS to keep your choices on this device.') +
            '<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>';
        showModal('Guide - Every Button and Step', html);
    }
    modalHandlers.set('help', openHelpModal);
})();

/* v154: Settings > About > Licenses & Notices */
(function () {
    const TXT = [
        ['JannahCAD', 'Eng. Mohamed Saeed Hammad. Application code is the author\'s own work.'],
        ['DWG reader: cadkit (WebAssembly)', 'Copyright 2026 TNYCL. MIT OR Apache-2.0. Source: https://github.com/TNYCL/cadkit . Used to open .dwg files.'],
        ['DWG backup reader: LibreDWG (libredwg-web, WebAssembly)', 'Licensed under GNU GPL v3. Copyright Free Software Foundation, LibreDWG contributors, and MLight Lee (libredwg-web). Source: https://github.com/LibreDWG/libredwg and https://github.com/mlightcad/libredwg-web . License text: https://www.gnu.org/licenses/gpl-3.0.html . Used only to open .dwg files, loaded on demand.'],
        ['Fonts', 'No font files are bundled. Text uses the fonts already installed on the device.'],
        ['Trademarks', 'AutoCAD, DWG and DXF are trademarks of Autodesk, Inc. Leica, Sokkia, Topcon and other brand or format names are trademarks of their owners. JannahCAD is not affiliated with, endorsed by or sponsored by any of them. Names are used only to describe file formats and compatibility.'],
        ['Quran verses and Hadith', 'Arabic text of the Quran and the Sunnah only. No translation is included.'],
        ['Maps and coordinates', 'No map tiles, imagery or online services are bundled. The "open in Google Maps" action opens a standard link in the user\'s own browser. Coordinate conversion uses public geodetic formulas (WGS84, UTM).']
    ];
    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('#scSetLic'); if (!b) return;
        const o = document.createElement('div'); o.id = 'scLicBox';
        o.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:14px;';
        const c = document.createElement('div'); c.style.cssText = 'background:#161b22;color:#e6edf3;border:1px solid #30363d;border-radius:12px;max-width:520px;width:100%;max-height:85vh;overflow:auto;padding:14px;font:13px/1.5 system-ui,sans-serif;direction:ltr;';
        TXT.forEach(t => { const h = document.createElement('div'); h.style.cssText = 'font-weight:700;color:#7ee0a0;margin-top:10px'; h.textContent = t[0]; const p = document.createElement('div'); p.style.cssText = 'color:#c9d1d9;word-break:break-word'; p.textContent = t[1]; c.appendChild(h); c.appendChild(p); });
        const x = document.createElement('button'); x.className = 'm-btn'; x.textContent = 'Close'; x.style.cssText = 'margin-top:14px;width:100%'; x.onclick = () => o.remove(); c.appendChild(x);
        o.appendChild(c); o.onclick = ev => { if (ev.target === o) o.remove(); }; document.body.appendChild(o);
    });
})();

// ===== js/nativesave.js =====
// Native "Save as" (system file picker) and Share sheet, only inside the installed Android app.
// In a browser or in an older app build these helpers do nothing and the old paths stay in use.
(function () {
    const A = () => window.SCAndroid;
    window.SC_pickMode = () => !!(A() && typeof A().pickSave === 'function');
    let waiter = null;
    const b64of = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = () => rej(fr.error || new Error('read failed')); fr.readAsDataURL(blob); });
    const kb = n => Math.max(1, Math.round(n / 1024)) + ' KB';
    // Called by the app after the user chose a place (or cancelled).
    window.SC_nativeSaveDone = function (ok, name, path, len, msg) {
        let text;
        if (ok && msg === 'share') text = 'SHARE SHEET OPENED: ' + name;
        else if (ok) text = 'SAVED: ' + path + ' (' + kb(len) + ')';
        else if (msg === 'cancelled') text = 'SAVE CANCELLED (nothing was written)';
        else text = 'SAVE FAILED: ' + msg;
        try { if (window.cmdPrompt) cmdPrompt.innerText = text; } catch (_) { }
        try { if (window.SC_toast) SC_toast(text, 7000); } catch (_) { }
        window.SC_lastNativeSave = { ok, name, path, len, msg, text };
        if (waiter) { const w = waiter; waiter = null; w(text); }
    };
    window.SC_nativeSave = function (blob, filename, mime) {
        return b64of(blob).then(b64 => new Promise(res => { waiter = res; A().pickSave(filename, b64, mime || 'application/octet-stream'); }));
    };
    window.SC_nativeShare = function (blob, filename, mime) {
        return b64of(blob).then(b64 => new Promise(res => { waiter = res; A().shareFile(filename, b64, mime || 'application/octet-stream'); }));
    };
    window.SC_nativeOpen = function (blob, filename, mime) {
        return b64of(blob).then(b64 => new Promise(res => { waiter = res; A().openIn(filename, b64, mime || 'application/octet-stream'); }));
    };
    window.SC_canOpenIn = () => { try { return !!(window.SCAndroid && typeof SCAndroid.openIn === 'function'); } catch (_) { return false; } };
    window.SC_placeText = fn => window.SC_pickMode() ? 'the phone Save screen opens and you choose the folder and the name' : 'Internal storage > Download > ' + fn;
})();

// ===== js/saveas.js =====
window.SC_ar2 = window.SC_ar2 || function (t) { try { return window.SC_inLang && window.SC_inLang() === 'ar' ? '<span dir="rtl" style="display:block;font-size:.8em">' + t + '</span>' : ''; } catch (e) { return ''; } }; // v274: the Arabic line exists only in the Arabic interface
// ============================================================================
// SurveyCAD Pro - SAVE AS SYSTEM (js/saveas.js)
// ADDITIVE module. One Save As dialog for saving/exporting: the user picks
// WHAT (scope), FORMAT, FILE NAME and WHERE (location). Content is produced
// by the ORIGINAL export functions (captured, not rewritten), so every file
// format stays byte-identical to before.
//
// Location: File System Access API (showSaveFilePicker) where supported,
// Web Share sheet where supported, honest fallback to a plain download
// with a clear note when neither exists.
// ============================================================================
(function () {
    const FMTS = [
        { v: 'scad', t: 'Project (.scad)', gen: () => JSON.stringify({ app: 'SurveyCAD Pro', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: getScoped(), idTags: idTags }, null, getScoped().length > 3000 ? 0 : 2), mime: 'application/json' },
        { v: 'csv', t: 'Excel (.csv)', gen: () => capture(exportCSV), mime: 'text/csv' },
        // v273 (Main, 10:39): exportDXF writes the whole drawing and takes no list, so the chosen layers are swapped into
        // the global entities array for the length of the call and restored straight after (synchronous, nothing else runs).
        { v: 'dxf', t: 'AutoCAD (.dxf)', gen: () => { const list = getScoped(); const orig = entities.slice(); try { entities.length = 0; list.forEach(e => entities.push(e)); return capture(exportDXF); } finally { entities.length = 0; orig.forEach(e => entities.push(e)); } }, mime: 'application/dxf' },
        { v: 'kml', t: 'Google Earth (.kml)', gen: () => capture(exportKML), mime: 'application/vnd.google-earth.kml+xml' },
        { v: 'kmz', t: 'Google Earth zipped (.kmz)', gen: () => { const u = new TextEncoder().encode(SC_kmlBuild()); return SC_fmt.buildZip([{ name: 'doc.kml', data: u }]); }, mime: 'application/vnd.google-earth.kmz', bin: true },
        { v: 'gsi', t: 'Leica (.gsi)', gen: () => capture(exportLeicaGSI), mime: 'text/plain' },
        { v: 'sdr', t: 'Sokkia (.sdr)', gen: () => capture(exportSokkiaSDR), mime: 'text/plain' },
        // --- Phase 3: advanced formats (builders live in js/formats.js) ---
        { v: 'txt', t: 'Text (.txt)', gen: () => { const t = SC_fmt.buildDelimited(getScoped(), txtOpts); return t; }, mime: 'text/plain' },
        { v: 'xyz', t: 'XYZ (.xyz)', gen: () => { const t = SC_fmt.buildDelimited(getScoped(), Object.assign({}, txtOpts, { delim: 'space', order: 'XYZ', header: false })); return t; }, mime: 'text/plain' },
        { v: 'pts', t: 'Points (.pts)', gen: () => { const t = SC_fmt.buildDelimited(getScoped(), Object.assign({}, txtOpts, { delim: 'space', order: 'PENZC', header: false })); return t; }, mime: 'text/plain' },
        { v: 'geojson', t: 'GeoJSON (.geojson)', gen: () => SC_fmt.buildGeoJSON(getScoped()), mime: 'application/geo+json' },
        { v: 'gpx', t: 'GPS (.gpx)', gen: () => SC_fmt.buildGPX(getScoped()), mime: 'application/gpx+xml' },
        { v: 'json', t: 'JSON (.json)', gen: () => SC_fmt.buildJSON(getScoped()), mime: 'application/json' },
        { v: 'xml', t: 'LandXML (.xml)', gen: () => SC_fmt.buildLandXML(getScoped()), mime: 'application/xml' },
        { v: 'svg', t: 'Drawing (.svg)', gen: () => SC_fmt.buildSVG(getScoped(), { layers: printLayers }), mime: 'image/svg+xml' },
        { v: 'png', t: 'Image (.png)', gen: () => SC_fmt.dataURLtoBytes(SC_fmt.buildPNGDataURL({ area: pngOpts.area, layers: printLayers })), mime: 'image/png', bin: true },
        { v: 'pdf', t: 'Drawing (.pdf)', gen: () => SC_fmt.buildPDF(getScoped(), Object.assign({}, pdfOpts, { layers: printLayers })), mime: 'application/pdf', bin: true },
        { v: 'shp', t: 'Shapefile (.zip)', ext: 'zip', gen: () => SC_fmt.buildShapefileZip(getScoped()), mime: 'application/zip', bin: true }
    ];
    // Text (.txt) per-format options, persisted.
    let txtOpts = (() => { try { return JSON.parse(localStorage.getItem('SC_TxtOpts')) || {}; } catch (e) { return {}; } })();
    // v307 (Main 13:18): v300 defaulted prec to 3, and any Text option change wrote that 3 into the stored set, so those profiles
    // would keep writing 3 decimals. Cleared once, guarded by a marker, so a precision the user picks later - 3 included - sticks.
    try {
        if (!localStorage.getItem('SC_TxtPrecMig1')) {
            if (txtOpts.prec === 3) { txtOpts.prec = null; try { localStorage.setItem('SC_TxtOpts', JSON.stringify(txtOpts)); } catch (e) {} }
            localStorage.setItem('SC_TxtPrecMig1', '1');
        }
    } catch (e) {}
    txtOpts = Object.assign({ delim: 'comma', order: 'PENZC', header: true, prec: null }, txtOpts); // v306 (Main 13:14): no precision chosen means the exact writer, so an untouched txt/xyz/pts file stays byte-identical to v300
    const DELIM_CHIPS = [{ v: 'comma', t: 'Comma ,' }, { v: 'space', t: 'Space' }, { v: 'tab', t: 'Tab' }, { v: 'semi', t: 'Semicolon ;' }];
    const ORDER_CHIPS = [{ v: 'PENZC', t: 'ID, E, N, Z, Code' }, { v: 'PNEZC', t: 'ID, N, E, Z, Code' }, { v: 'ENZPC', t: 'E, N, Z, ID, Code' }, { v: 'XYZ', t: 'E, N, Z only' }, { v: 'LL', t: 'Lat, Lon, Z, ID' }];
    const HDR_CHIPS = [{ v: 'on', t: 'Header row' }, { v: 'off', t: 'No header' }];
    const PREC_CHIPS = [{ v: '2', t: '0.00' }, { v: '3', t: '0.000' }, { v: '4', t: '0.0000' }];
    // v259 (Main, 04:04): sheets and images print the layers the screen draws. Data files keep every item, always.
    let printLayers = (function () { try { return localStorage.getItem('SC_PrintLayers') === 'all' ? 'all' : 'visible'; } catch (e) { return 'visible'; } })();
    const LAYERS_CHIPS = [{ v: 'visible', t: 'Visible layers only' }, { v: 'all', t: 'All layers' }];
    let pdfOpts = (() => { try { return JSON.parse(localStorage.getItem('SC_PdfOpts')) || {}; } catch (e) { return {}; } })();
    pdfOpts = Object.assign({ area: 'all', paper: 'A4', scale: 0 }, pdfOpts);
    window.SC_pdfOpts = pdfOpts;
    // v258: the PNG frame choice, the same two options the PDF has (Whole drawing / Current view).
    let pngOpts = (() => { try { return JSON.parse(localStorage.getItem('SC_PngOpts')) || {}; } catch (e) { return {}; } })();
    pngOpts = Object.assign({ area: 'all' }, pngOpts);
    window.SC_pngOpts = pngOpts;
    // Huge extent: the whole drawing is more than 40 times the screen width, and the user never picked an area themselves, so default to the current view.
    function pdfHuge() {
        try {
            if (pdfOpts._chosen) return false;
            let x0 = 1e300, x1 = -1e300, y0 = 1e300, y1 = -1e300; const add = (e, n) => { if (isFinite(e) && isFinite(n)) { if (e < x0) x0 = e; if (e > x1) x1 = e; if (n < y0) y0 = n; if (n > y1) y1 = n; } };
            entities.forEach(t => { if (t.e != null) add(t.e, t.n); if (t.p1) add(t.p1.e, t.p1.n); if (t.p2) add(t.p2.e, t.p2.n); });
            const ext = Math.max(x1 - x0, y1 - y0), vw = width / (scale || 1);
            const huge = ext > vw * 40;
            if (huge) pdfOpts.area = 'view';
            return huge;
        } catch (e) { return false; }
    }
    const PDF_AREA = [{ v: 'all', t: 'Whole drawing' }, { v: 'view', t: 'Current view' }];
    // v258: same rule as pdfHuge, for the PNG image frame.
    function pngHuge() {
        try {
            if (pngOpts._chosen) return false;
            let x0 = 1e300, x1 = -1e300, y0 = 1e300, y1 = -1e300; const add = (e, n) => { if (isFinite(e) && isFinite(n)) { if (e < x0) x0 = e; if (e > x1) x1 = e; if (n < y0) y0 = n; if (n > y1) y1 = n; } };
            entities.forEach(t => { if (t.e != null) add(t.e, t.n); if (t.p1) add(t.p1.e, t.p1.n); if (t.p2) add(t.p2.e, t.p2.n); });
            const ext = Math.max(x1 - x0, y1 - y0), vw = width / (scale || 1);
            const huge = ext > vw * 40;
            if (huge) pngOpts.area = 'view';
            return huge;
        } catch (e) { return false; }
    }
    const PDF_PAPER = ['A4', 'A3', 'A2', 'A1', 'A0'].map(k => ({ v: k, t: k }));
    const PDF_SCALE = [{ v: '0', t: 'Fit page' }].concat([10, 20, 25, 50, 100, 200, 500, 1000].map(k => ({ v: String(k), t: '1:' + k })));
    const SCOPES = [
        { v: 'all', t: 'Everything' },
        { v: 'sel', t: 'Selected Only' },
        { v: 'vis', t: 'Visible Layers' },
        { v: 'pts', t: 'Points Only' },
        { v: 'lay', t: 'Choose Layers...' }
    ];
    const LOCS = [
        { v: 'auto', t: 'Auto (best)' },
        { v: 'picker', t: 'Choose Folder' },
        { v: 'share', t: 'Share via Apps' },
        { v: 'dl', t: 'Quick Download' }
    ];

    const LOCS_APK = [{ v: 'dl', t: 'Choose place (Save as)' }, { v: 'share', t: 'Share via Apps' }];
    const PT_ONLY = ['csv', 'txt', 'xyz', 'pts', 'gsi', 'sdr']; // v274: point-only formats
    const NOPTS_MSG = 'No points to export in this format - these formats hold points only / لا توجد نقاط للتصدير بهذه الصيغة';
    const PICK = () => !!(window.SC_pickMode && window.SC_pickMode());
    let scope = 'all';
    let fmt = 'scad';
    let loc = (() => { try { return localStorage.getItem('SC_SaveLoc') || 'auto'; } catch (e) { return 'auto'; } })();
    let pickedLayers = new Set();

    // Run an original export function but capture its output instead of
    // downloading it. The generator logic is 100% the original code.
    function capture(fn) {
        let got = null;
        const orig = window.triggerDownload;
        window.triggerDownload = (text, filename) => { got = { text, filename }; };
        window.SC_capturing = true;
        try { fn(); } finally { window.triggerDownload = orig; window.SC_capturing = false; }
        return got ? got.text : '';
    }

    function getScoped() {
        let list = entities;
        if (scope === 'sel' && selectedIndices.size > 0) {
            list = [];
            selectedIndices.forEach(i => { if (entities.at(i)) list.push(entities.at(i)); });
        } else if (scope === 'vis') {
            list = entities.filter(e => { const l = layers.get(e.layer); return !l || l.visible !== false; });
        } else if (scope === 'pts') {
            list = entities.filter(e => e.type === 'point');
        } else if (scope === 'lay') {
            list = entities.filter(e => pickedLayers.has(e.layer));
        }
        return list === entities ? entities.slice() : list; // v274: a copy, because the DXF writer empties and refills entities; returning the live array left it empty (Everything -> DXF = nothing)
    }

    function chips(id, defs, cur, single) {
        return '<div class="sc-chips" id="' + id + '">' + defs.map(d =>
            '<button class="sc-chip' + (cur === d.v ? ' on' : '') + '" data-v="' + d.v + '">' + d.t + '</button>').join('') + '</div>';
    }

    /* v3029 (Main 21:59): the Export dialog's file name follows the open project, the same way Save As does.
       It used to default to the fixed JannahCAD_Project for every drawing, so exports of different projects
       landed on each other in the Downloads folder. An unsaved drawing gets Untitled. The field stays editable. */
    function curProjName() {
        try {
            const s = JSON.parse(localStorage.getItem('SC_Drawings') || 'null');
            if (s && s.current && s.list && s.list[s.current]) return String(s.current);
        } catch (e) {}
        return 'Untitled';
    }

    function openSaveAsModal() {
        closeDropdowns();
        if (window.SC_saPreset) { const pr = window.SC_saPreset; window.SC_saPreset = null; if (pr.scope) scope = pr.scope; if (pr.fmt) fmt = pr.fmt; if (pr.name) window.SC_saNameHint = pr.name; }
        const layRows = [];
        layers.forEach((v, k) => layRows.push(k));
        // v273 (Main, 10:39): a layer that entities sit on must be selectable even when the layers map has no entry
        // for it (a point drawn on '0' or a layer name typed by an import). Before this the list only had the map's
        // layers, so choosing it left 0 items and nothing could be ticked.
        try { entities.forEach(e => { const k = (e && e.layer) || '0'; if (layRows.indexOf(k) < 0) layRows.push(k); }); } catch (_) {}
        const _bf = FMTS.find(x => x.v === fmt), _bs = SCOPES.find(x => x.v === scope);
        const html =
            ((function(){const _bAr=(document.documentElement.getAttribute('data-sc-lang')==='ar')||!!(window.SC_lang&&SC_lang()==='ar');const _fmt=_bf?_bf.t:fmt,_sc=_bs?_bs.t:scope;return _bAr?('<div id="scSaBanner" style="background:#0d2a17;border:1px solid #238636;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:13px;line-height:1.5;color:#e6edf3">اخترت الصيغة <b>'+_fmt+'</b> &middot; <b>'+_sc+'</b><br>اضغط <b>SAVE</b> بالأسفل للمراجعة ثم الحفظ.</div>'):('<div id="scSaBanner" style="background:#0d2a17;border:1px solid #238636;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:13px;line-height:1.5;color:#e6edf3">You chose: <b>'+_fmt+'</b> &middot; <b>'+_sc+'</b><br>Next: press <b>SAVE</b> at the bottom to review and save.</div>');})()) +
            '<div class="sc-set-section"><div class="sc-set-title">1 - What to save</div>' +
            chips('scSaScope', SCOPES, scope) +
            '<div id="scSaLayPick" style="display:' + (scope === 'lay' ? 'block' : 'none') + ';margin-top:6px;">' +
            layRows.map(k => '<label style="display:inline-block;font-size:11px;margin:2px 8px 2px 0;"><input type="checkbox" class="scSaLay" data-k="' + k + '"' + (pickedLayers.has(k) ? ' checked' : '') + ' style="width:auto;"> ' + k + '</label>').join('') +
            '</div>' +
            '<div class="sc-note" id="scSaCount"></div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">2 - Format</div>' +
            chips('scSaFmt', FMTS, fmt) + '</div>' +

            (fmt === 'txt' ?
                '<div class="sc-set-section"><div class="sc-set-title">Text options</div>' +
                '<div class="sc-note">Delimiter</div>' + chips('scSaDelim', DELIM_CHIPS, txtOpts.delim) +
                '<div class="sc-note">ترتيب الأعمدة</div>' + chips('scSaOrder', ORDER_CHIPS, txtOpts.order) +
                '<div class="sc-note">Header</div>' + chips('scSaHdr', HDR_CHIPS, txtOpts.header ? 'on' : 'off') +
                '<div class="sc-note">Decimals</div>' + chips('scSaPrec', PREC_CHIPS, String(txtOpts.prec)) +
                '</div>' : '') +

            (fmt === 'xyz' ?
                // v274 (Main 17:53): XYZ is coordinates only, by definition: every other tool reads the first three
                // columns as X Y Z. Writing the point ID and code into it would be read as a fourth/fifth coordinate by
                // those tools, so they are not written - and the dialog now says so instead of the user finding out later.
                '<div class="sc-set-section"><div class="sc-set-title">XYZ options</div>' +
                '<div class="sc-note">XYZ holds coordinates only: X Y Z, one point per line, space separated. The point ID and code are not part of this format, so they are not written - other software reads the first three columns as X Y Z. To keep the ID and code, save Points (.pts) or Text (.txt).' + window.SC_ar2('\u0635\u064a\u063a\u0629 XYZ \u062a\u062d\u0645\u0644 \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u0641\u0642\u0637: X Y Z\u060c \u0646\u0642\u0637\u0629 \u0641\u064a \u0643\u0644 \u0633\u0637\u0631. \u0631\u0642\u0645 \u0627\u0644\u0646\u0642\u0637\u0629 \u0648\u0627\u0644\u0643\u0648\u062f \u0644\u064a\u0633\u0627 \u062c\u0632\u0621\u064b\u0627 \u0645\u0646 \u0627\u0644\u0635\u064a\u063a\u0629 \u0641\u0644\u0627 \u064f\u064a\u0643\u062a\u0628\u0627\u0646\u060c \u0648\u0623\u064a \u0628\u0631\u0646\u0627\u0645\u062c \u064a\u0642\u0631\u0623 XYZ \u064a\u0639\u062a\u0628\u0631 \u0627\u0644\u0623\u0639\u0645\u062f\u0629 \u0627\u0644\u062b\u0644\u0627\u062b\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 X Y Z. \u0644\u062d\u0641\u0638 \u0627\u0644\u0631\u0642\u0645 \u0648\u0627\u0644\u0643\u0648\u062f \u0627\u0633\u062a\u062e\u062f\u0645 Points (.pts) \u0623\u0648 Text (.txt).') + '</div></div>' : '') +

            (fmt === 'pdf' ?
                '<div class="sc-set-section"><div class="sc-set-title">PDF options</div>' +
                (pdfHuge() ? '<div class="sc-note" style="color:#f0b429">Large drawing: the whole drawing is much bigger than the screen, so the PDF would be tiny. Area is set to Current view. Pick Whole drawing to override.' + window.SC_ar2('\u0627\u0644\u0631\u0633\u0645 \u0643\u0628\u064a\u0631 \u062c\u062f\u064b\u0627 \u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u0627\u0644\u0634\u0627\u0634\u0629\u060c \u0644\u0630\u0644\u0643 \u062a\u0645 \u0627\u062e\u062a\u064a\u0627\u0631 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629. \u0627\u062e\u062a\u0631 \u0627\u0644\u0631\u0633\u0645 \u0643\u0627\u0645\u0644\u064b\u0627 \u0644\u062a\u063a\u064a\u064a\u0631 \u0630\u0644\u0643.') + '</div>' : '') +
                '<div class="sc-note">Area</div>' + chips('scSaPdfArea', PDF_AREA, pdfOpts.area) +
                '<div class="sc-note">Paper</div>' + chips('scSaPdfPaper', PDF_PAPER, pdfOpts.paper) +
                '<div class="sc-note">Scale</div>' + chips('scSaPdfScale', PDF_SCALE, String(pdfOpts.scale)) +
                '<div class="sc-note">Layers' + (window.SC_inLang && window.SC_inLang() === 'ar' ? ' / \u0627\u0644\u0637\u0628\u0642\u0627\u062a' : '') + '</div>' + chips('scSaLayers', LAYERS_CHIPS, printLayers) +
                '<div class="sc-note">The sheet prints what the screen shows. Hidden layers are left out unless you pick All layers. DXF, GeoJSON and SHP always keep every item.' + window.SC_ar2('\u062a\u0637\u0628\u0639 \u0627\u0644\u0648\u0631\u0642\u0629 \u0645\u0627 \u062a\u0639\u0631\u0636\u0647 \u0627\u0644\u0634\u0627\u0634\u0629. \u0644\u0627 \u062a\u064f\u0637\u0628\u0639 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0645\u062e\u0641\u064a\u0629 \u0625\u0644\u0627 \u0625\u0630\u0627 \u0627\u062e\u062a\u0631\u062a \u0643\u0644 \u0627\u0644\u0637\u0628\u0642\u0627\u062a. \u062a\u062d\u062a\u0641\u0638 \u0645\u0644\u0641\u0627\u062a DXF \u0648GeoJSON \u0648SHP \u0628\u0643\u0644 \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u062f\u0627\u0626\u0645\u064b\u0627.') + '</div>' +
                '<div class="sc-note" id="scSaPdfScaleNote" style="color:#f0b429"></div>' +
                '</div>' : '') +

            (fmt === 'svg' ?
                '<div class="sc-set-section"><div class="sc-set-title">SVG options</div>' +
                '<div class="sc-note">Layers' + (window.SC_inLang && window.SC_inLang() === 'ar' ? ' / \u0627\u0644\u0637\u0628\u0642\u0627\u062a' : '') + '</div>' + chips('scSaLayers', LAYERS_CHIPS, printLayers) +
                '<div class="sc-note">The SVG keeps what the screen shows. Hidden layers are left out unless you pick All layers.' + window.SC_ar2('\u064a\u062d\u062a\u0641\u0638 \u0645\u0644\u0641 SVG \u0628\u0645\u0627 \u062a\u0639\u0631\u0636\u0647 \u0627\u0644\u0634\u0627\u0634\u0629. \u0644\u0627 \u062a\u0638\u0647\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0645\u062e\u0641\u064a\u0629 \u0625\u0644\u0627 \u0625\u0630\u0627 \u0627\u062e\u062a\u0631\u062a \u0643\u0644 \u0627\u0644\u0637\u0628\u0642\u0627\u062a.') + '</div>' +
                '</div>' : '') +

            (fmt === 'png' ?
                '<div class="sc-set-section"><div class="sc-set-title">Image frame / \u0625\u0637\u0627\u0631 \u0627\u0644\u0635\u0648\u0631\u0629</div>' +
                (pngHuge() ? '<div class="sc-note" style="color:#f0b429">Large drawing: the whole drawing is much bigger than the screen, so the image would be tiny. Frame is set to Current view. Pick Whole drawing to override.' + window.SC_ar2('\u0627\u0644\u0631\u0633\u0645 \u0643\u0628\u064a\u0631 \u062c\u062f\u064b\u0627 \u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u0627\u0644\u0634\u0627\u0634\u0629\u060c \u0644\u0630\u0644\u0643 \u062a\u0645 \u0627\u062e\u062a\u064a\u0627\u0631 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629. \u0627\u062e\u062a\u0631 \u0627\u0644\u0631\u0633\u0645 \u0643\u0627\u0645\u0644\u064b\u0627 \u0644\u062a\u063a\u064a\u064a\u0631 \u0630\u0644\u0643.') + '</div>' : '') +
                '<div class="sc-note">Frame</div>' + chips('scSaPngArea', PDF_AREA, pngOpts.area) +
                '<div class="sc-note">Layers' + (window.SC_inLang && window.SC_inLang() === 'ar' ? ' / \u0627\u0644\u0637\u0628\u0642\u0627\u062a' : '') + '</div>' + chips('scSaLayers', LAYERS_CHIPS, printLayers) +
                (function () {
                    // v258: the same decision the writer uses (SC_fmt.pngFrame with the chosen area), so the note cannot disagree with the file.
                    const fr = (window.SC_fmt && SC_fmt.pngFrame) ? SC_fmt.pngFrame(getScoped(), { area: pngOpts.area }) : { view: false };
                    return fr.view
                        ? '<div class="sc-note">The image will be the part on screen now, at full detail.' + window.SC_ar2('\u0627\u0644\u0635\u0648\u0631\u0629 \u0633\u062a\u0643\u0648\u0646 \u0627\u0644\u062c\u0632\u0621 \u0627\u0644\u0638\u0627\u0647\u0631 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0622\u0646 \u0648\u0628\u062a\u0641\u0635\u064a\u0644 \u0643\u0627\u0645\u0644.') + '</div>'
                        : '<div class="sc-note">The image will cover the whole drawing.' + window.SC_ar2('\u0627\u0644\u0635\u0648\u0631\u0629 \u0633\u062a\u0634\u0645\u0644 \u0627\u0644\u0631\u0633\u0645 \u0643\u0627\u0645\u0644\u064b\u0627.') + '</div>';
                })() +
                '</div>' : '') +

            '<div class="sc-set-section"><div class="sc-set-title">3 - File name</div>' +
            '<input id="scSaName" type="text" style="width:100%;padding:9px;" value="' + (window.SC_saNameHint || curProjName()) + '">' +
            '<div class="sc-note">The extension is added automatically: <b id="scSaExt">.scad</b></div></div>' +

            '<div class="sc-set-section"><div class="sc-set-title">4 - Save location</div>' +
            (PICK() ? chips('scSaLoc', LOCS_APK, loc === 'share' ? 'share' : 'dl') : ((window.SCAndroid && SCAndroid.saveFile) ? '' : chips('scSaLoc', LOCS, loc))) +
            '<div class="sc-note" id="scSaLocNote"></div></div>' +

            '<div class="m-row sc-actrow"><button class="m-btn ok" id="scSaGo">SAVE</button>' +
            '<button class="m-btn red" onclick="closeModal()">Cancel</button></div>';
        showModal('Save As / Export', html);
        document.getElementById('universalModal').classList.add('sc-export'); // v273 (Main 09:39): sticky footer, confirm always on screen

        const updCount = () => {
            // v259 (reviewer 2): the count must be the count the file will have. With Visible layers only the sheet or
            // image leaves the hidden layers out, so the promise on screen has to drop them too.
            let _cntList = getScoped();
            if (fmt === 'pdf' || fmt === 'png' || fmt === 'svg') { try { _cntList = SC_fmt.printList(_cntList, printLayers); } catch (e) {} }
            // v274 (Main 19:35): CSV, KML, KMZ, GSI and SDR are written through getExportEntities, which leaves out layers that are off; the other data formats write every item. The count must be what the file holds, and says how many hidden items stay out.
            let _hidN = 0;
            if (['csv', 'kml', 'kmz', 'gsi', 'sdr'].indexOf(fmt) >= 0) { const _v = e => { try { const L = layers.get(e.layer); return !(L && L.visible === false); } catch (_) { return true; } }; const _all = _cntList.length; _cntList = _cntList.filter(_v); _hidN = _all - _cntList.length; }
            if (PT_ONLY.indexOf(fmt) >= 0) _cntList = _cntList.filter(e => e.type === 'point'); // v274 (Main 19:50): these formats hold points only, so the count is the points
            let n = _cntList.length; if (fmt === 'pdf' && pdfOpts.area === 'view') { try { n = SC_fmt.viewCount(_cntList); } catch (e) {} }
            /* v3046 (Main 00:11): with Selected Only and nothing selected the sheet said '3 item(s) will be saved (nothing selected - nothing will be saved)'.
               The number now follows the state: nothing selected means nothing will be saved. */
            if (scope === 'sel' && selectedIndices.size === 0) n = 0;
            document.getElementById('scSaCount').innerText =
                n + ' item(s) will be saved' + (_hidN ? ' (' + _hidN + ' on hidden layers not included in this format)' : '') + (scope === 'sel' && selectedIndices.size === 0 ? ' (nothing selected - nothing will be saved)' : '');
            document.getElementById('scSaExt').innerText = '.' + fmt;
            // v259 (20d): the same numbers the sheet prints, so the screen cannot promise a scale the paper does not keep.
            try {
                const _sn = document.getElementById('scSaPdfScaleNote');
                if (_sn) {
                    const _i = (SC_fmt && SC_fmt_pdfScaleInfo) ? SC_fmt_pdfScaleInfo(getScoped(), pdfOpts) : null;
                    // v260 (Main, 09:40): say the scale that is really on the paper. A fixed scale too large for the sheet
                    // is exported as FIT, so the screen must not promise the requested ratio.
                    if (_i && _i.text) {
                        const _t = _i.text.replace(/^shows /, ''), _eff = _i.effScale || pdfOpts.scale;
                        // v260 (Main, 10:09): one language from the pack. The note used to append an Arabic half to every
                        // English sentence, so Arabic mode showed English words inside the Arabic line.
                        const _tv = (k, v) => (window.SC_tv ? window.SC_tv(k, v) : k);
                        // the two lengths are numbers, not an English phrase, so the Arabic line carries no English words
                        const _fv = window.SC_fmt_len || (v => String(v));
                        const _v = { req: pdfOpts.scale, eff: _eff, vis: _fv(_i.visM), tot: _fv(_i.totM) };
                        let _txt;
                        if (_i.fitUsed) _txt = _tv('FIT: 1:{req} is too large for this sheet, so it is fitted - the paper is at 1:{eff} and {vis} m of {tot} m.', _v);
                        else if (pdfOpts.scale > 0) _txt = _tv('At 1:{eff} this sheet holds {vis} m of {tot} m.', _v);
                        else _txt = _tv('FIT: the paper is at 1:{eff} and {vis} m of {tot} m.', _v);
                        // v260 (Main, 10:11): the paper warns when it had to assume millimetres, so the screen must warn too.
                        if (_i.assumed) _txt += ' ' + _tv('UNITS ASSUMED mm - the file declares no unit, so the numbers are read as millimetres.', {});
                        _sn.innerText = _txt;
                    } else _sn.innerText = '';
                }
            } catch (e) {}
            const note = { auto: 'Best available: folder picker, share sheet, or download.',
                picker: 'Pick the exact folder (supported browsers only - falls back honestly).',
                share: 'Send straight to WhatsApp, Drive, email... (supported browsers only).',
                dl: 'Classic download to the Downloads folder. / تنزيل عادي إلى مجلد التنزيلات.' }[loc];
            const nmv = ((document.getElementById('scSaName') || {}).value || curProjName()).trim().replace(/[\\/:*?"<>|]/g, '_');
            document.getElementById('scSaLocNote').innerText = PICK() ? (loc === 'share' ? 'The Android share sheet opens: send to WhatsApp, Drive, email...' : 'The phone Save screen opens: you choose the folder and the name. The exact saved path is shown after saving.') : (window.SCAndroid && SCAndroid.saveFile) ? ('Will be saved to: Internal storage > Download > ' + nmv + '.' + fmt + ' (Files app > Downloads). If the name exists, the phone adds a number. This old app version has no place chooser: install the new JannahCAD APK to choose the folder.') : (note + ' Browser Downloads folder: the exact folder is chosen by the browser.');
        };
        updCount();

        const bind = (id, fn) => document.getElementById(id).querySelectorAll('.sc-chip').forEach(b => {
            b.onclick = () => { fn(b.getAttribute('data-v')); openSaveAsModal(); };
        });
        bind('scSaScope', v => { scope = v; });
        bind('scSaFmt', v => { fmt = v; });
        if (document.getElementById('scSaLoc')) bind('scSaLoc', v => { loc = v; try { localStorage.setItem('SC_SaveLoc', v); } catch (e) {} });
        if (fmt === 'pdf') {
            const savePdf = () => { window.SC_pdfOpts = pdfOpts; try { localStorage.setItem('SC_PdfOpts', JSON.stringify(pdfOpts)); } catch (e) {} };
            bind('scSaPdfArea', v => { pdfOpts.area = v; pdfOpts._chosen = true; savePdf(); updCount(); });
            bind('scSaPdfPaper', v => { pdfOpts.paper = v; savePdf(); });
            bind('scSaPdfScale', v => { pdfOpts.scale = parseInt(v, 10) || 0; savePdf(); });
            bind('scSaLayers', v => { printLayers = (v === 'all') ? 'all' : 'visible'; try { localStorage.setItem('SC_PrintLayers', printLayers); } catch (e) {} });
        }
        if (fmt === 'svg') {
            // v259 (tester 2, 07:40): SVG had no layers choice at all, so it always exported the visible layers only and
            // the All layers chip did nothing. Same control, same storage key, same counter as PDF and PNG now.
            bind('scSaLayers', v => { printLayers = (v === 'all') ? 'all' : 'visible'; try { localStorage.setItem('SC_PrintLayers', printLayers); } catch (e) {} });
        }
        if (fmt === 'png') {
            const savePng = () => { window.SC_pngOpts = pngOpts; try { localStorage.setItem('SC_PngOpts', JSON.stringify(pngOpts)); } catch (e) {} };
            bind('scSaPngArea', v => { pngOpts.area = v; pngOpts._chosen = true; savePng(); });
            bind('scSaLayers', v => { printLayers = (v === 'all') ? 'all' : 'visible'; try { localStorage.setItem('SC_PrintLayers', printLayers); } catch (e) {} });
        }
        if (fmt === 'txt') {
            const saveTxt = () => { try { localStorage.setItem('SC_TxtOpts', JSON.stringify(txtOpts)); } catch (e) {} };
            bind('scSaDelim', v => { txtOpts.delim = v; saveTxt(); });
            bind('scSaOrder', v => { txtOpts.order = v; saveTxt(); });
            bind('scSaHdr', v => { txtOpts.header = (v === 'on'); saveTxt(); });
            bind('scSaPrec', v => { txtOpts.prec = parseInt(v, 10); saveTxt(); });
        }
        document.querySelectorAll('.scSaLay').forEach(c => {
            c.onchange = () => { if (c.checked) pickedLayers.add(c.getAttribute('data-k')); else pickedLayers.delete(c.getAttribute('data-k')); updCount(); };
        });
        window.SC_saNameHint = null; document.getElementById('scSaName').oninput = e => { updCount(); };

        document.getElementById('scSaGo').onclick = () => {
            const name = (document.getElementById('scSaName').value || curProjName()).trim().replace(/[\\/:*?"<>|]/g, '_');
            const f = FMTS.find(x => x.v === fmt);
            /* v3028 (Main 20:24): Selected Only with nothing selected used to export the whole drawing silently.
               It now refuses, says why, and leaves this sheet open. */
            if (scope === 'sel' && selectedIndices.size === 0) {
                const _m = 'SELECTED ONLY: nothing is selected - select the objects first, or choose another scope.';
                const _a = '\u0645\u062d\u062f\u062f \u0641\u0642\u0637: \u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u064a \u0639\u0646\u0635\u0631 \u0645\u062d\u062f\u062f - \u062d\u062f\u062f \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0623\u0648\u0644\u0627 \u0623\u0648 \u0627\u062e\u062a\u0631 \u0646\u0637\u0627\u0642\u0627 \u0622\u062e\u0631.';
                try { cmdPrompt.innerText = _m; } catch (_) {}
                try { if (window.SC_toast) SC_toast(_m, 8000, _a); } catch (_) {}
                return;
            }
            if (PT_ONLY.indexOf(fmt) >= 0 && !getScoped().some(e => e.type === 'point')) { // v274: no points = no file and a clear message, never silence or a header-only file
                cmdPrompt.innerText = NOPTS_MSG; try { if (window.SC_toast) SC_toast(NOPTS_MSG, 6000); } catch (_) { } return;
            }
            window.SC_exportScope = getScoped();
            let out = null;
            try { out = f.gen(); } finally { window.SC_exportScope = null; }
            if (!out || out.length === 0) { cmdPrompt.innerText = 'Nothing to export (this scope/format)'; try { if (window.SC_toast) SC_toast(window.SC_t('Nothing to export in this scope/format'), 5000); } catch (_) { } return; }
            showPreview(out, name + '.' + (f.ext || fmt), f.mime);
        };
    }
    // v274 (Main 19:35): remember which coordinate system the drawing in memory was in. Changing the system afterwards does NOT convert
    // the coordinates, so a KML/KMZ/GPX/GeoJSON written after the change would put every point in the wrong place. The decision on
    // converting is open, so nothing is converted here: the export only warns, with both system names.
    // (no timer: the app stops its intervals after boot, so the check rides on render(), which runs after every drawing change)
    (function () { let ref = null, base = null; const tick = function () { try { if (typeof entities === 'undefined' || typeof activeCoordSys === 'undefined') return; if (entities !== ref || !entities.length) { ref = entities; base = activeCoordSys; } window.SC_dataSys = base; } catch (_) { } }; const wrap = function () { const r = window.render; if (typeof r !== 'function' || r.__scSys) return false; const w = function () { tick(); return r.apply(this, arguments); }; w.__scSys = true; window.render = w; return true; }; if (!wrap()) window.addEventListener('load', wrap); window.SC_sysTick = tick; })();
    // Step 3: show exactly what will be written, then confirm (or go back).
    function showPreview(out, fname, mime) {
        // v256: never dump raw bytes. Text files get the first lines; anything else gets a real preview or a plain note.
        const mm = String(mime || '');
        const isText = /^text\//i.test(mm) || /^application\/(json|xml|csv|x-yaml)/i.test(mm) || (mm === 'application/octet-stream' && /\.(txt|csv|kml|gpx|geojson|dxf|svg|json|xml|md)$/i.test(fname)) || /^application\/(dxf|vnd\.dxf)/i.test(mm);
        const bytes = (() => { if (typeof out === 'string') { const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255; return u; } if (out instanceof Uint8Array) return out; if (out && out.byteLength != null) return new Uint8Array(out); return new Uint8Array(0); })();
        const kb = Math.max(1, Math.ceil(bytes.length / 1024));
        const lines = isText ? String(out).split('\n') : [];
        const head = isText ? lines.slice(0, 25).join('\n').slice(0, 3000).replace(/&/g, '&amp;').replace(/</g, '&lt;') : '';
        const locNames = { auto: 'Best available', picker: 'Folder picker', share: 'Share sheet', dl: 'Downloads folder / مجلد التنزيلات' };
        let bodyPrev;
        if (isText) {
            bodyPrev = '<pre id="scSaPrev" style="max-height:45vh;overflow:auto;background:#010409;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:8px;font-size:11px;white-space:pre;">' + head + (lines.length > 25 ? '\n... (' + (lines.length - 25) + ' more lines)' : '') + '</pre>';
        } else if (/pdf/i.test(mm) || /\.pdf$/i.test(fname)) {
            let url = '';
            try { url = URL.createObjectURL(new Blob([bytes], { type: mm || 'application/pdf' })); } catch (_) { }
            bodyPrev = url ? '<iframe id="scSaPrev" src="' + url + '" style="width:100%;height:45vh;border:1px solid #30363d;border-radius:8px;background:#fff"></iframe>' : '<div class="sc-note">No preview for this file type / لا توجد معاينة لهذا النوع (' + kb + ' KB)</div>';
        } else {
            bodyPrev = '<div class="sc-note">No preview for this file type / لا توجد معاينة لهذا النوع (' + kb + ' KB)</div>';
        }
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Preview / معاينة</div>' +
            '<div class="sc-note"><b>' + fname + '</b> | ' + (isText ? (lines.length + ' lines | ') : '') + kb + ' KB | ' + (PICK() ? (loc === 'share' ? 'Share sheet' : 'You choose the place when you confirm') : (window.SCAndroid && SCAndroid.saveFile) ? ('Internal storage > Download > ' + fname) : (locNames[loc] || loc)) + '</div>' +
            ((window.SC_fmtNotes && window.SC_fmtNotes.tint > 0) ? '<div class="sc-note" style="color:#d29922">' + window.SC_fmtNotes.tint + ' fill(s) whose pattern is too dense to draw at this size were filled solid instead of hatched (nothing is left blank)</div>' : '') +
            (/\.(kml|kmz|gpx|geojson)$/i.test(fname) ? (window.SC_dataSys && window.SC_dataSys !== activeCoordSys ? '<div class="sc-note" id="scSaSysWarn" style="color:#f0b429"><b>COORDINATE SYSTEM CHANGED / تغيّر نظام الإحداثيات:</b> the drawing was made in ' + window.SC_dataSys + ' and the system is now ' + activeCoordSys + '. The coordinates were NOT converted, so this file places every point as if it were in ' + activeCoordSys + '. Switch back to ' + window.SC_dataSys + ' before saving unless that is what you want. / لم تُحوَّل الإحداثيات: سيُحسب موضع كل نقطة وكأنها في ' + activeCoordSys + '.</div>' : '<div class="sc-note" id="scSaSysNote">Positions are computed from the grid coordinates in ' + activeCoordSys + '.</div>') : '') +
            bodyPrev + '</div>' +
            '<div class="m-row sc-actrow"><button class="m-btn ok" id="scSaConfirm">CONFIRM SAVE / تأكيد الحفظ</button>' +
            '<button class="m-btn" id="scSaBack">Back / رجوع</button></div>' + ((window.SC_canOpenIn && SC_canOpenIn() && /\.(kml|kmz|gpx|geojson)$/i.test(fname)) ? '<div class="m-row"><button class="m-btn blue" id="scSaOpenIn">OPEN IN APP (Google Earth, Maps.me...)</button></div>' : '');
        showModal('Review before saving / مراجعة قبل الحفظ', html);
        document.getElementById('universalModal').classList.add('sc-export');
        document.getElementById('scSaBack').onclick = () => openSaveAsModal();
        { const oi = document.getElementById('scSaOpenIn'); if (oi) oi.onclick = async () => { const r = await window.SC_nativeOpen(new Blob([out], { type: mime }), fname, mime); cmdPrompt.innerText = String(r || ('OPEN IN APP: ' + fname)); closeModal(); }; }
        document.getElementById('scSaConfirm').onclick = async () => {
            const res = await window.SC_saveFile(out, fname, mime, PICK() ? (loc === 'share' ? 'share' : 'dl') : (window.SCAndroid && SCAndroid.saveFile) ? 'dl' : loc);
            cmdPrompt.innerText = res;
            closeModal();
        };
    }
    modalHandlers.set('export', openSaveAsModal);

    // ---------- the delivery engine ----------
    // Returns a human note describing where the file actually went.
    window.SC_saveFile = async function (text, filename, mime, where) {
        where = where || 'auto';
        if (where === 'auto') {
            try { const saved = localStorage.getItem('SC_SaveLoc'); if (saved && saved !== 'auto') where = saved; } catch (e) {}
        }
        if (where === 'auto' && window.SCAndroid && SCAndroid.saveFile) where = 'dl'; if (PICK() && where !== 'share') where = 'dl'; // installed app with the native picker: the user always chooses the place
        if (PICK() && where === 'share') { try { return await window.SC_nativeShare(new Blob([text], { type: mime || 'application/octet-stream' }), filename, mime); } catch (e) { return 'SHARE FAILED: ' + (e && e.message || e); } }
        if (PICK()) { try { return await window.SC_nativeSave(new Blob([text], { type: mime || 'application/octet-stream' }), filename, mime); } catch (e) { return 'SAVE FAILED: ' + (e && e.message || e); } } // v149: in the APK 'auto' always means: Internal storage > Download (the place we state)
        const isBin = (typeof Uint8Array !== 'undefined') && text instanceof Uint8Array;
        const blob = new Blob([text], { type: isBin ? (mime || 'application/octet-stream') : (mime || 'text/plain') + ';charset=utf-8' });
        window.SC_lastSave = { text, filename, mime }; // testability hook

        const canPicker = typeof window.showSaveFilePicker === 'function';
        let canShare = false;
        try {
            const file = new File([blob], filename, { type: blob.type });
            canShare = navigator.canShare ? !!navigator.canShare({ files: [file] }) : (typeof navigator.share === 'function'); // v274: a browser with share() but no canShare() is tried (a failure falls back to the download below)
        } catch (e) { canShare = false; }

        async function viaPicker() {
            const h = await window.showSaveFilePicker({ suggestedName: filename });
            const w = await h.createWritable();
            await w.write(blob); await w.close();
            return 'SAVED: ' + filename + ' (you chose the folder)';
        }
        async function viaShare() {
            const file = new File([blob], filename, { type: blob.type });
            await navigator.share({ files: [file], title: filename });
            return 'SHARED: ' + filename;
        }
        function viaDownload() {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = filename;
            a.click();
            const _enS = (window.SCAndroid && SCAndroid.saveFile) ? ('DOWNLOADED: ' + filename + ' -> Internal storage > Download > ' + filename) : ('DOWNLOADED: ' + filename + ' -> this browser\'s Downloads folder');
            /* v3295: in the Arabic UI the status line is Arabic, but the status box must keep the exact size and place the
               English line gives it (measured 167.1x36.3 at (186.9,718.4)); the Arabic line is shorter, so the box is pinned
               to the height the English line needs and the Arabic text is centred inside it. */
            if (window.SC_lang && SC_lang() === 'ar') {
                const _arS = (window.SCAndroid && SCAndroid.saveFile) ? ('تم التنزيل: ' + filename + ' -> الذاكرة الداخلية > Download > ' + filename) : ('تم التنزيل: ' + filename + ' -> مجلد التنزيلات في هذا المتصفح');
                setTimeout(() => { try {
                    const pr = document.querySelector('#scCmdBar .pr');
                    if (pr && !pr.dataset.scPin) {
                        const keep = pr.innerText; pr.innerText = _enS; const h = pr.getBoundingClientRect().height; pr.innerText = keep;
                        if (h > 0) { pr.style.minHeight = h.toFixed(1) + 'px'; pr.style.display = 'flex'; pr.style.alignItems = 'center'; pr.dataset.scPin = '1'; }
                    }
                } catch (e) { } }, 0);
                return _arS;
            }
            return _enS;
        }

        let route = 'dl';
        try {
            if (where === 'picker' || (where === 'auto' && canPicker)) {
                if (!canPicker) return viaDownload() + ' - note: folder picker not supported on this browser';
                route = 'picker';
                return await viaPicker();
            }
            /* v3269 (Main 22:28): Share must produce a file like Save copy. It used to call navigator.share() and, when the
               sheet did not open (AbortError, or a browser whose canShare() says yes but share() refuses), the outer catch
               returned the English 'SAVE CANCELLED' and NOTHING was written - two taps, no sheet, no file. Any failure on
               this path now falls through to the same download Save copy uses, and the sentence is Arabic in the Arabic UI. */
            if (where === 'share' || (where === 'auto' && !canPicker && canShare)) {
                const _arS = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar');
                if (!canShare) return viaDownload() + (_arS ? ' — قائمة المشاركة غير مدعومة في هذا المتصفح، وحُفظ الملف في التنزيلات' : ' - note: share sheet not supported on this browser');
                route = 'share';
                try { return await viaShare(); }
                catch (e) {
                    const why = (e && e.name) ? e.name : 'error';
                    return viaDownload() + (_arS ? ' — لم تُفتح قائمة المشاركة (' + why + ')، وحُفظ الملف في التنزيلات' : ' - note: share sheet did not open (' + why + '); the file was downloaded instead');
                }
            }
            return viaDownload();
        } catch (e) {
            if (e && e.name === 'AbortError') {
                const _arS2 = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar');
                /* v3274 fix (dev 01:23): AbortError comes from the folder picker as well as from the share sheet, and the
                   line used to say "share cancelled" even when no share sheet was ever opened - a path that did not
                   happen. One sentence now states only where the file actually went. */
                if (route === 'picker') return viaDownload();
                return viaDownload() + (_arS2 ? ' — لم تُفتح قائمة المشاركة، وحُفظ الملف في التنزيلات' : ' - note: the share sheet did not open; the file was saved to Downloads');
            }
            return viaDownload() + ' - note: ' + (e && e.message ? e.message : 'chosen method failed');
        }
    };
})();

// ===== js/fieldmod.js =====
// ============================================================================
// SurveyCAD Pro - FIELD MODULES (js/fieldmod.js)
// ADDITIVE module: Traverse, Leveling, Grid Volumes, Coordinate Converter.
// Implements the methods of the owner's workbook (survey-cad-tools-v2.xlsm):
//  - TRAVERSE: lengths+azimuths, misclosure, precision 1:N, Bowditch adjust,
//    area m2/feddan/qirat. (feddan = 4200.833, the app's current constant,
//    until the owner confirms unifying with the workbook's 4200.8333)
//  - LEVELING: rise & fall booking, BS/IS/FS, START RL, 3-way arithmetic check
//    (sum BS - sum FS = sum rise - sum fall = last RL - first RL).
//  - GRID-VOL: average-of-4-corners cell method, fixed or grid formation,
//    cut/fill/net, shrink & swell %, area m2/feddan.
//  - COORD: lat/lon <-> UTM, zone AUTO/manual, Google Earth link.
// No existing code or formula is modified.
// ============================================================================
(function () {
    const pfn = v => (typeof window.SC_num === 'function') ? window.SC_num(v) : parseFloat(String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, c => c.charCodeAt(0) - 0x6F0).replace(/\u066B/g, '.').replace(/\u066C/g, '').replace(',', '.').trim()); // SC_num: last of ,/. is the decimal mark, junk is NaN (fields then show their not-a-number error)
    const FEDDAN = 4200.833; // app constant (workbook: unified to 4200.833)
    const D2R = Math.PI / 180;

    function parseAz(s) {
        s = String(s).trim().replace(/[°\s:]+/g, '-').replace(/--+/g, '-').replace(/-$/, '');
        if (s !== '' && !s.includes('-') && !isNaN(pfn(s))) {
            // plain number: decimal degrees, or workbook DMS text like 45.3025 (DD.MMSS)?
            // Treat as decimal degrees (workbook column P); DMS entry uses dashes/spaces.
            return pfn(s);
        }
        const p = s.split('-').map(Number);
        if (p.some(isNaN)) return NaN;
        const sign = p[0] < 0 ? -1 : 1;
        return sign * (Math.abs(p[0]) + (p[1] || 0) / 60 + (p[2] || 0) / 3600);
    }
    function fmtDMS(deg) {
        const _v = Math.abs(deg) * 36000, _f = Math.floor(_v); let t = (Math.abs((_v - _f) - 0.5) < 1e-6) ? _f + 1 : Math.round(_v); // v274 (Main 17:30): tie-tolerant half-up, same rule as the traverse and the measuring commands
        const sign = (deg < 0 && t > 0) ? '-' : ''; // a tiny negative that rounds to zero shows 0, never -0
        let d = Math.floor(t / 36000); t -= d * 36000; const m = Math.floor(t / 600); t -= m * 600;
        if (d === 360) d = 0; // 359.99999... rounds to the full circle: show 0, never 360
        return sign + d + '° ' + m + "' " + (t / 10).toFixed(1) + '"';
    }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function fm(n, d) { return Number(n).toFixed(d == null ? 3 : d); }

    function pickPointCB(cb) {
        closeModal();
        cmdPrompt.innerText = 'Tap an existing POINT on the drawing';
        window.__fmPick = ev => {
            const tol = 24 / scale;
            let best = null, bd = tol;
            entities.forEach(ent => {
                if (ent.type !== 'point') return;
                const d = Math.hypot(ent.e - ev.e, ent.n - ev.n);
                if (d < bd) { bd = d; best = ent; }
            });
            canvas.removeEventListener('fm-pick', window.__fmPick);
            cb(best);
        };
        const h = ev => { const pt = screenToWorld(ev.clientX, ev.clientY); const cb2 = window.__fmPick; window.__fmPick = null; canvas.removeEventListener('mousedown', h); cb2(pt); };
        canvas.addEventListener('mousedown', h);
    }

    // ============================ 1. TRAVERSE ============================
    let travRows = []; // {len, az}
    function openTraverse() {
        closeDropdowns();
        if (!travRows.length) travRows = [{ len: '', az: '' }, { len: '', az: '' }, { len: '', az: '' }, { len: '', az: '' }];
        const rowsHtml = travRows.map((r, i) =>
            '<div class="m-row" style="gap:6px;"><b style="width:34px;font-size:11px;color:var(--sc-text-dim);">L' + (i + 1) + '</b>' +
            '<input class="fm-tlen" data-i="' + i + '" placeholder="Length (m)" type="text" inputmode="decimal" value="' + esc(r.len) + '">' +
            '<input class="fm-taz" data-i="' + i + '" placeholder="Azimuth (dec or D-M-S)" value="' + esc(r.az) + '"></div>').join('');
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Start Point (known)</div>' +
            '<div class="m-row" style="gap:6px;"><input id="fmTrE" type="text" inputmode="decimal" placeholder="Easting">' +
            '<input id="fmTrN" type="text" inputmode="decimal" placeholder="Northing"></div>' +
            '<button class="m-btn blue" id="fmTrPick" style="width:100%;">Pick from drawing</button></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Legs (length + azimuth)</div>' + rowsHtml +
            '<div class="m-row"><button class="m-btn blue" id="fmTrAdd">+ Add Leg</button></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Closure</div>' +
            '<label style="font-size:12px;"><input type="checkbox" id="fmTrClosed" checked style="width:auto;"> Closed loop back to start</label></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmTrCalc">CALCULATE</button></div>' +
            '<div id="fmTrRes"></div>';
        showModal('Traverse - Bowditch', html);

        document.getElementById('fmTrPick').onclick = () => pickPointCB(ent => {
            openTraverse();
            if (ent) { document.getElementById('fmTrE').value = ent.e; document.getElementById('fmTrN').value = ent.n; }
            else cmdPrompt.innerText = 'No point found at tap';
        });
        const collect = () => {
            document.querySelectorAll('.fm-tlen').forEach(inp => { travRows[+inp.getAttribute('data-i')].len = inp.value; });
            document.querySelectorAll('.fm-taz').forEach(inp => { travRows[+inp.getAttribute('data-i')].az = inp.value; });
        };
        document.getElementById('fmTrAdd').onclick = () => { collect(); travRows.push({ len: '', az: '' }); openTraverse(); restoreStart(); };
        function restoreStart() { /* start inputs re-typed after rerender are kept by caller */ }
        document.getElementById('fmTrCalc').onclick = () => {
            collect();
            const E0 = pfn(document.getElementById('fmTrE').value);
            const N0 = pfn(document.getElementById('fmTrN').value);
            const closed = document.getElementById('fmTrClosed').checked;
            const legs = travRows.map(r => ({ len: pfn(r.len), az: parseAz(r.az) })).filter(l => !isNaN(l.len) && !isNaN(l.az) && l.len > 0);
            if (isNaN(E0) || isNaN(N0) || legs.length < 2) { alert('Enter a start point and at least 2 valid legs.'); return; }
            const res = calcTraverse(E0, N0, legs, closed);
            showTravRes(res);
        };
    }

    function calcTraverse(E0, N0, legs, closed) {
        const raw = [{ e: E0, n: N0 }];
        let perim = 0;
        legs.forEach(l => {
            const a = l.az * D2R;
            const last = raw[raw.length - 1];
            raw.push({ e: last.e + l.len * Math.sin(a), n: last.n + l.len * Math.cos(a) });
            perim += l.len;
        });
        let misE = 0, misN = 0, linMis = 0, prec = null;
        const adj = raw.map(p => ({ e: p.e, n: p.n }));
        if (closed) {
            misE = raw[raw.length - 1].e - E0;
            misN = raw[raw.length - 1].n - N0;
            linMis = Math.hypot(misE, misN);
            prec = linMis > 0 ? perim / linMis : Infinity;
            // Bowditch: correction proportional to cumulative length (workbook method)
            let cum = 0;
            for (let i = 0; i < legs.length; i++) {
                cum += legs[i].len;
                adj[i + 1].e = raw[i + 1].e - misE * (cum / perim);
                adj[i + 1].n = raw[i + 1].n - misN * (cum / perim);
            }
        }
        let area = 0;
        if (closed) {
            for (let i = 0; i < adj.length - 1; i++) area += adj[i].e * adj[i + 1].n - adj[i + 1].e * adj[i].n;
            area = Math.abs(area) / 2;
        }
        return { raw, adj, misE, misN, linMis, prec, perim, area, closed };
    }

    function fmtAzPref(deg) {
        let p = {};
        try { p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}'); } catch (e) {}
        return p.angleFmt === 'dms' ? fmtDMS(deg) : fm(((deg % 360) + 360) % 360, 4) + '°';
    }

    function showTravRes(r) {
        let rows = r.adj.map((p, i) => '<tr><td>T' + (i + 1) + '</td><td>' + fm(p.e) + '</td><td>' + fm(p.n) + '</td></tr>').join('');
        let legRows = '';
        for (let i = 0; i < r.adj.length - 1; i++) {
            const dE = r.adj[i + 1].e - r.adj[i].e, dN = r.adj[i + 1].n - r.adj[i].n;
            const az = Math.atan2(dE, dN) * 180 / Math.PI, len = Math.hypot(dE, dN);
            legRows += '<tr><td>T' + (i + 1) + '→T' + (i + 2) + '</td><td>' + fm(len) + '</td><td>' + fmtAzPref(az) + '</td></tr>';
        }
        const fed = r.area / FEDDAN, qir = (r.area / FEDDAN) * 24;
        const html = '<div class="sc-set-section"><div class="sc-set-title">Results</div>' +
            '<div class="res-box" style="font-size:12px;line-height:1.7;">' +
            'Perimeter: <b>' + fm(r.perim) + ' m</b><br>' +
            (r.closed ?
                'Misclosure: dE ' + fm(r.misE, 4) + ' | dN ' + fm(r.misN, 4) + ' | Linear ' + fm(r.linMis, 4) + ' m<br>' +
                'Precision: <b>1 : ' + (r.prec === Infinity ? '∞' : (r.prec >= 1e6 ? '1,000,000+' : Math.round(r.prec).toLocaleString())) + '</b><br>' +
                'Area (adjusted): <b>' + fm(r.area, 2) + ' m²</b> = ' + fm(fed, 4) + ' fed = ' + fm(qir, 2) + ' qirat<br>'
                : 'Open traverse - no adjustment.<br>') +
            '</div>' +
            '<div style="max-height:150px;overflow-y:auto;"><table class="data-tbl"><thead><tr><th>Pt</th><th>E (adj)</th><th>N (adj)</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '<div class="sc-set-title" style="margin-top:6px;">Adjusted Legs</div>' +
            '<div style="max-height:120px;overflow-y:auto;"><table class="data-tbl"><thead><tr><th>Leg</th><th>Length m</th><th>Azimuth</th></tr></thead><tbody>' + legRows + '</tbody></table></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmTrPlot">PLOT TO DRAWING</button>' +
            '<button class="m-btn blue" id="fmTrCsv">EXPORT CSV</button></div></div>';
        document.getElementById('fmTrRes').innerHTML = html;
        document.getElementById('fmTrPlot').onclick = () => {
            saveHistory();
            r.adj.forEach((p, i) => entities.push({ type: 'point', id: 'T' + (i + 1), e: p.e, n: p.n, z: 0, code: 'TRAV', layer: 'TRAVERSE' }));
            for (let i = 0; i < r.adj.length - 1; i++) entities.push({ type: 'line', p1: { e: r.adj[i].e, n: r.adj[i].n, z: 0 }, p2: { e: r.adj[i + 1].e, n: r.adj[i + 1].n, z: 0 }, layer: 'TRAVERSE' });
            closeModal(); zoomExtents(); render();
            cmdPrompt.innerText = 'TRAVERSE PLOTTED (' + r.adj.length + (r.adj.length === 1 ? ' point' : ' points') + ', layer TRAVERSE)';
        };
        document.getElementById('fmTrCsv').onclick = () => {
            let csv = 'Station,Easting,Northing\n';
            r.adj.forEach((p, i) => csv += 'T' + (i + 1) + ',' + fm(p.e) + ',' + fm(p.n) + '\n');
            csv += 'Perimeter_m,' + fm(r.perim) + '\nLinear_Misclosure_m,' + fm(r.linMis, 4) + '\nPrecision,1:' + (r.prec === Infinity ? 'inf' : (r.prec >= 1e6 ? '1000000+' : Math.round(r.prec))) + '\nArea_m2,' + fm(r.area, 3) + '\nArea_feddan,' + fm(r.area / FEDDAN, 5) + '\n';
            window.SC_saveFile(csv, 'Traverse.csv', 'text/csv', 'auto');
        };
    }

    // ============================ 2. LEVELING ============================
    let levRows = [];
    function openLeveling() {
        closeDropdowns();
        if (!levRows.length) levRows = [{ id: 'A', bs: '2.500', is: '', fs: '' }, { id: 'B', bs: '', is: '1.000', fs: '' }, { id: 'CP1', bs: '2.000', is: '', fs: '1.500' }, { id: 'C', bs: '', is: '', fs: '1.000' }];
        const rowsHtml = levRows.map((r, i) =>
            '<div class="m-row" style="gap:5px;">' +
            '<input class="fm-lid" data-i="' + i + '" placeholder="Pt" value="' + esc(r.id) + '" style="width:56px;">' +
            '<input class="fm-lbs" data-i="' + i + '" placeholder="BS" type="text" inputmode="decimal" value="' + esc(r.bs) + '">' +
            '<input class="fm-lis" data-i="' + i + '" placeholder="IS" type="text" inputmode="decimal" value="' + esc(r.is) + '">' +
            '<input class="fm-lfs" data-i="' + i + '" placeholder="FS" type="text" inputmode="decimal" value="' + esc(r.fs) + '"></div>').join('');
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Start</div>' +
            '<input id="fmLvRL" type="text" inputmode="decimal" placeholder="START RL (e.g. 100.000)" value="100">' +
            '<input id="fmLvClose" type="text" inputmode="decimal" placeholder="Known CLOSING RL (optional)"></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Booking (BS / IS / FS) - CP row has FS+BS</div>' + rowsHtml +
            '<div class="m-row"><button class="m-btn blue" id="fmLvAdd">+ Add Row</button></div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmLvCalc">CALCULATE</button></div>' +
            '<div id="fmLvRes"></div>';
        showModal('Leveling - Rise & Fall', html);

        const collect = () => {
            ['lid', 'lbs', 'lis', 'lfs'].forEach(c => {
                document.querySelectorAll('.fm-' + c).forEach(inp => {
                    const k = { lid: 'id', lbs: 'bs', lis: 'is', lfs: 'fs' }[c];
                    levRows[+inp.getAttribute('data-i')][k] = inp.value;
                });
            });
        };
        document.getElementById('fmLvAdd').onclick = () => { collect(); levRows.push({ id: 'P' + (levRows.length + 1), bs: '', is: '', fs: '' }); const rl = document.getElementById('fmLvRL').value; openLeveling(); document.getElementById('fmLvRL').value = rl; };
        document.getElementById('fmLvCalc').onclick = () => {
            collect();
            const startRL = pfn(document.getElementById('fmLvRL').value);
            if (isNaN(startRL)) { alert('Enter START RL.'); return; }
            const rows = levRows.map(r => ({ id: r.id || '?', bs: pfn(r.bs), is: pfn(r.is), fs: pfn(r.fs) }))
                .filter(r => !isNaN(r.bs) || !isNaN(r.is) || !isNaN(r.fs));
            if (rows.length < 2) { alert('At least 2 readings.'); return; }
            showLevRes(calcLeveling(startRL, rows), startRL, pfn(document.getElementById('fmLvClose').value));
        };
    }

    function calcLeveling(startRL, rows) {
        // Rise & fall: consecutive readings compared ONLY within one instrument
        // setup (BS...IS...FS). An FS followed by a BS starts a new setup (CP).
        const out = [];
        let RL = startRL, lastReading = null, sumBS = 0, sumFS = 0, sumRise = 0, sumFall = 0;
        rows.forEach((r, i) => {
            const o = { id: r.id, bs: r.bs, is: r.is, fs: r.fs, rise: null, fall: null, rl: null };
            if (i === 0) {
                if (isNaN(r.bs)) throw new Error('First row must have a BS.');
                o.rl = startRL; lastReading = r.bs;
            } else {
                // FS side (closes previous setup reading on this point or final)
                const cur = !isNaN(r.fs) ? r.fs : (!isNaN(r.is) ? r.is : null);
                if (cur !== null && lastReading !== null) {
                    const d = lastReading - cur;
                    if (d >= 0) { o.rise = d; sumRise += d; } else { o.fall = -d; sumFall += -d; }
                    RL = RL + d;
                    o.rl = RL;
                } else if (cur === null && !isNaN(r.bs)) {
                    o.rl = RL; // BS-only row: turning point already leveled by its FS twin row? keep RL
                }
                // BS starts a new setup (this row may be a CP: FS + BS)
                if (!isNaN(r.bs)) lastReading = r.bs;
                else if (cur !== null) lastReading = cur;
            }
            if (!isNaN(r.bs)) sumBS += r.bs;
            if (!isNaN(r.fs)) sumFS += r.fs;
            out.push(o);
        });
        const chk1 = sumBS - sumFS, chk2 = sumRise - sumFall, chk3 = out[out.length - 1].rl - startRL;
        const _tol = 0.001 + 1e-9; // v273 (Main, 11:02): one arithmetic-check tolerance, 1 mm (the reading precision), same in calc_core.js
        const ok = Math.abs(chk1 - chk2) <= _tol && Math.abs(chk2 - chk3) <= _tol;
        return { rows: out, sumBS, sumFS, sumRise, sumFall, chk1, chk2, chk3, ok };
    }

    function showLevRes(r, startRL, closeRL) {
        const hasClose = typeof closeRL === 'number' && !isNaN(closeRL);
        const misCL = hasClose ? (r.rows[r.rows.length - 1].rl - closeRL) : null;
        const rows = r.rows.map(o => '<tr><td>' + esc(o.id) + '</td><td>' + (isNaN(o.bs) ? '' : fm(o.bs)) + '</td><td>' + (isNaN(o.is) ? '' : fm(o.is)) + '</td><td>' + (isNaN(o.fs) ? '' : fm(o.fs)) + '</td><td>' + (o.rise === null ? '' : fm(o.rise)) + '</td><td>' + (o.fall === null ? '' : fm(o.fall)) + '</td><td><b>' + (o.rl === null ? '' : fm(o.rl)) + '</b></td></tr>').join('');
        const html = '<div class="sc-set-section"><div class="sc-set-title">Results ' + (r.ok ? '✓ CHECKS PASS' : '✗ CHECK FAILED') + '</div>' +
            '<div class="res-box" style="font-size:12px;line-height:1.7;">' +
            'ΣBS − ΣFS = <b>' + fm(r.chk1) + '</b><br>ΣRise − ΣFall = <b>' + fm(r.chk2) + '</b><br>Last RL − Start RL = <b>' + fm(r.chk3) + '</b><br>' +
            (r.ok ? '<span style="color:var(--sc-green);">Arithmetic checks agree ✓</span>' : '<span style="color:var(--sc-red);">Disagreement - re-check booking</span>') +
            (hasClose ? '<br>Closure vs known RL ' + fm(closeRL) + ': <b' + (Math.round(Math.abs(misCL) * 1e4) > 100 ? ' style="color:var(--sc-red);"' : '') + '>' + (misCL >= 0 ? '+' : '') + fm(misCL) + ' m' + (Math.round(Math.abs(misCL) * 1e4) > 100 ? ' (over 10mm)' : ' ✓') + '</b>' : '') +
            '</div>' +
            '<div style="max-height:180px;overflow-y:auto;"><table class="data-tbl"><thead><tr><th>Pt</th><th>BS</th><th>IS</th><th>FS</th><th>Rise</th><th>Fall</th><th>RL</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '<div class="m-row"><button class="m-btn blue" id="fmLvCsv">EXPORT CSV</button></div></div>';
        document.getElementById('fmLvRes').innerHTML = html;
        document.getElementById('fmLvCsv').onclick = () => {
            let csv = 'Point,BS,IS,FS,Rise,Fall,RL\n';
            r.rows.forEach(o => { csv += [o.id, isNaN(o.bs) ? '' : fm(o.bs), isNaN(o.is) ? '' : fm(o.is), isNaN(o.fs) ? '' : fm(o.fs), o.rise === null ? '' : fm(o.rise), o.fall === null ? '' : fm(o.fall), o.rl === null ? '' : fm(o.rl)].join(',') + '\n'; });
            csv += 'SUMS,' + fm(r.sumBS) + ',,' + fm(r.sumFS) + ',' + fm(r.sumRise) + ',' + fm(r.sumFall) + ',\n';
            csv += 'CHECK BS-FS,' + fm(r.chk1) + '\nCHECK Rise-Fall,' + fm(r.chk2) + '\nCHECK RL diff,' + fm(r.chk3) + '\n';
            window.SC_saveFile(csv, 'Leveling.csv', 'text/csv', 'auto');
        };
    }

    // ============================ 3. GRID VOLUMES ============================
    function openGridVol() {
        closeDropdowns();
        /* v3260 (بند 103): the labels, the section titles and the button were English inside the Arabic UI. */
        const _A103 = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && SC_lang() === 'ar');
        const L = (en, ar) => _A103 ? ar : en;
        const html =
            '<div class="sc-fm-help">طريقة الاستخدام: قسّم الأرض إلى مربعات (شبكة). <b>dX</b> و <b>dY</b> هما طول وعرض المربع الواحد بالمتر. اكتب المناسيب الحالية للأرض عند كل ركن، <b>صف واحد في كل سطر</b> وبين القيم مسافة أو فاصلة.</div>' +
            '<div class="m-row" style="gap:6px;"><div style="flex:1"><label class="sc-fm-lbl" for="fmGvDx">' + L('Cell dX (m)', 'طول الخلية dX (م)') + '</label><input id="fmGvDx" type="text" inputmode="decimal" placeholder="' + L('Cell dX (m)', 'طول الخلية dX (م)') + '" value="10">' + '</div>' +
            '<div style="flex:1"><label class="sc-fm-lbl" for="fmGvDy">' + L('Cell dY (m)', 'عرض الخلية dY (م)') + '</label><input id="fmGvDy" type="text" inputmode="decimal" placeholder="' + L('Cell dY (m)', 'عرض الخلية dY (م)') + '" value="10">' + '</div></div>' +
            '<label class="sc-fm-lbl" for="fmGvGrid">' + L('Existing levels: one grid ROW per line, values separated by space/comma (rows+1 x cols+1 corner points)', 'المناسيب الحالية: صف واحد لكل سطر، والقيم مفصولة بمسافة أو فاصلة (عدد الصفوف + 1 في عدد الأعمدة + 1 نقطة ركن)') + '</label>' +
            '<textarea id="fmGvGrid" rows="3" placeholder="100 100 100\n100 100 100\n100 100 100"></textarea></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">' + L('Formation', 'منسوب التشطيب') + '</div>' +
            '<label class="sc-fm-lbl" for="fmGvForm">' + L('Formation level (m)', 'منسوب التشطيب (م)') + '</label>' +
            '<input id="fmGvForm" type="text" inputmode="decimal" placeholder="' + L('Fixed formation level (e.g. 98.000)', 'منسوب تشطيب ثابت (مثال 98.000)') + '" value="98">' +
            '<div class="m-row" style="gap:6px;"><div style="flex:1"><label class="sc-fm-lbl" for="fmGvSh">' + L('Shrink % (fill)', 'نسبة الانكماش % (ردم)') + '</label><input id="fmGvSh" type="text" inputmode="decimal" placeholder="' + L('Shrink % (fill)', 'نسبة الانكماش % (ردم)') + '" value="0">' + '</div>' +
            '<div style="flex:1"><label class="sc-fm-lbl" for="fmGvSw">' + L('Swell % (cut)', 'نسبة الانتفاش % (حفر)') + '</label><input id="fmGvSw" type="text" inputmode="decimal" placeholder="' + L('Swell % (cut)', 'نسبة الانتفاش % (حفر)') + '" value="0">' + '</div></div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmGvCalc">' + L('CALCULATE', 'احسب') + '</button></div>' +
            '<div id="fmGvRes"></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">' + L('Plot origin (optional, for PLOT)', 'أصل الرسم (اختياري، لأمر الرسم)') + '</div>' +
            '<div class="m-row" style="gap:6px;"><input id="fmGvE" type="text" inputmode="decimal" placeholder="' + L('Origin E', 'أصل E') + '">' +
            '<input id="fmGvN" type="text" inputmode="decimal" placeholder="' + L('Origin N', 'أصل N') + '"></div>' + '</div>' +
            '</div>';
        showModal(L('Grid Volumes - Cut & Fill', 'حجوم الشبكة - حفر وردم'), html);
        ['fmGvDx','fmGvDy','fmGvGrid','fmGvForm','fmGvSh','fmGvSw'].forEach(id => document.getElementById(id).addEventListener('input', () => { document.getElementById('fmGvRes').innerHTML = ''; }));
        document.getElementById('fmGvCalc').onclick = async () => {
            document.getElementById('fmGvRes').innerHTML = '';
            const sig=()=>['fmGvDx','fmGvDy','fmGvGrid','fmGvForm','fmGvSh','fmGvSw'].map(id=>document.getElementById(id)?.value).join('\u0000'), before=sig();
            const N = window.SC_normDigits;
            const num = id => pfn(N(document.getElementById(id).value));
            const dX = num('fmGvDx'), dY = num('fmGvDy'), form = num('fmGvForm');
            const sh = num('fmGvSh'), sw = num('fmGvSw');
            const lines = N(document.getElementById('fmGvGrid').value).trim().split('\n').map(l => l.trim()).filter(l => l.length);
            if (lines.some(l => /\d,\d/.test(l) && /[ \t;]/.test(l))) { alert('Grid input refused: comma may mean a decimal or column separator. Use decimal points and spaces between levels. Example: 100.5 101.2 99.8 / رُفض الإدخال: الفاصلة محتملة. استخدم النقطة العشرية ومسافة بين المناسيب.'); return; }
            const levelToken = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
            const grid = lines.map(l => l.split(/[\s,;]+/).filter(x => x.length).map(t => levelToken.test(t) ? Number(t) : NaN));
            let err = '';
            if (!Number.isFinite(dX) || dX <= 0) err = 'Cell dX must be a number greater than 0.';
            else if (!Number.isFinite(dY) || dY <= 0) err = 'Cell dY must be a number greater than 0.';
            else if (!Number.isFinite(form)) err = 'Formation level must be finite. / أدخل منسوب تصميم صالحاً.';
            else if (!Number.isFinite(sh) || sh < 0 || !Number.isFinite(sw) || sw < 0) err = 'Shrink and swell must be finite percentages of 0 or more. / نسب الانكماش والانتفاخ أرقام صالحة لا تقل عن 0.';
            else if (grid.length < 2) err = 'Levels: need at least 2 rows (one per line). Found ' + grid.length + '.';
            else {
                const w = grid[0].length;
                for (let i = 0; i < grid.length && !err; i++) {
                    if (grid[i].length !== w) err = 'Row ' + (i + 1) + ' has ' + grid[i].length + ' values, expected ' + w + ' (same as row 1).';
                    else { const j = grid[i].findIndex(v => !Number.isFinite(v)); if (j >= 0) err = 'Row ' + (i + 1) + ', value ' + (j + 1) + ' is not a number.'; }
                }
                if (!err && w < 2) err = 'Levels: need at least 2 values per row. Found ' + w + '.';
            }
            if (err) { alert(err); return; }
            if ((sh>100||sw>100) && !(await SC_confirm('Shrink or swell exceeds 100%. Check the percentages. Continue? / نسبة الانكماش أو الانتفاخ تتجاوز 100%. راجع النسب. متابعة؟'))) return;
            { // refuse absurd input or results instead of printing them
                let mx = Math.abs(form); grid.forEach(r => r.forEach(v => { if (Math.abs(v) > mx) mx = Math.abs(v); }));
                let bad = '';
                if (!isFinite(mx) || mx >= 100000) bad = 'Unusually large level: ' + fm(mx, 1) + ' m. Check the units (metres) and the values. / منسوب ' + fm(mx, 1) + ' م غير منطقي. راجع الوحدات (متر) والقيم.';
                else if (dX * dY > 1e6) bad = 'One square is ' + fm(dX * dY, 0) + ' m² (dX x dY). Check dX and dY in metres. / مساحة المربع ' + fm(dX * dY, 0) + ' م². راجع dX و dY بالمتر.';
                
                if (bad && !(await SC_confirm('Check unusual inputs before calculating: / راجع المدخلات الكبيرة قبل الحساب\n' + bad + '\nContinue with these values? / متابعة بهذه القيم؟'))) return;
                const r0 = calcGridVol(grid, dX, dY, form, sh, sw);
                if (![r0.cut, r0.fill, r0.net, r0.area, r0.fillShrink, r0.cutSwell].every(Number.isFinite)) { alert('Calculation refused: non-finite result. Check the inputs. / رُفض الحساب: نتيجة غير صالحة. راجع المدخلات.'); return; }
                if (Math.max(r0.cut, r0.fill) >= 1e9 && !(await SC_confirm('Unusually large result: 1,000,000,000 m³ or more. Check units. Show result anyway? / نتيجة كبيرة جداً: مليار م³ أو أكثر. راجع الوحدات. عرض النتيجة؟'))) return;
                if (!document.getElementById('fmGvCalc') || sig()!==before) { alert('Inputs changed during confirmation. Calculate again. / تغيرت المدخلات أثناء التأكيد. أعد الحساب.'); return; }
                showGvRes(r0, grid, { dX: dX, dY: dY, form: form });
            }
        };
    }

    function calcGridVol(grid, dX, dY, form, sh, sw) {
        // Exact prism method: each cell is split into 4 triangles around the cell centre (average of the 4 corners).
        // Depth is linear on each triangle, so a triangle that crosses the formation level is split at the zero line:
        // cut and fill are computed separately (no whole-cell averaging of mixed cells).
        const rows = grid.length, cols = grid[0].length;
        let cut = 0, fill = 0;
        const tri = (A, d1, d2, d3) => {
            const m = (d1 + d2 + d3) / 3;
            if (d1 >= 0 && d2 >= 0 && d3 >= 0) { cut += A * m; return; }
            if (d1 <= 0 && d2 <= 0 && d3 <= 0) { fill += -A * m; return; }
            const pos = [d1, d2, d3].filter(v => v > 0).length;
            let lone, o1, o2;
            const arr = [d1, d2, d3];
            const loneIdx = arr.findIndex(v => (pos === 1) ? v > 0 : v < 0);
            lone = arr[loneIdx]; [o1, o2] = arr.filter((_, k) => k !== loneIdx);
            const L = A * Math.abs(lone) ** 3 / (3 * Math.abs(lone - o1) * Math.abs(lone - o2));
            const signed = A * m; // cut - fill
            if (lone > 0) { cut += L; fill += L - signed; } else { fill += L; cut += L + signed; }
        };
        for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
            const c = [grid[i][j] - form, grid[i][j + 1] - form, grid[i + 1][j + 1] - form, grid[i + 1][j] - form];
            const mid = (c[0] + c[1] + c[2] + c[3]) / 4, A = dX * dY / 4;
            for (let k = 0; k < 4; k++) tri(A, c[k], c[(k + 1) % 4], mid);
        }
        const cells = (rows - 1) * (cols - 1);
        const area = cells * dX * dY;
        return {
            cut, fill, net: cut - fill,
            fillShrink: fill * (1 + sh / 100), cutSwell: cut * (1 + sw / 100),
            area, cells, sh, sw
        };
    }

    function showGvRes(r, grid, ctx) {
        const html = '<div class="sc-set-section"><div class="sc-set-title">Results</div>' +
            '<div class="res-box" style="font-size:12.5px;line-height:1.8;">' +
            'Cells: ' + r.cells + ' | Area: <b>' + fm(r.area, 1) + ' m²</b> = ' + fm(r.area / FEDDAN, 4) + ' feddan<br>' +
            'CUT: <b>' + fm(r.cut, 2) + ' m³</b>' + (r.sw ? ' → with swell ' + r.sw + '%: <b>' + fm(r.cutSwell, 2) + ' m³</b>' : '') + '<br>' +
            'FILL: <b>' + fm(r.fill, 2) + ' m³</b>' + (r.sh ? ' → with shrink ' + r.sh + '%: <b>' + fm(r.fillShrink, 2) + ' m³</b>' : '') + '<br>' +
            'NET (cut−fill): <b>' + fm(r.net, 2) + ' m³</b></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmGvPlot">PLOT GRID</button>' +
            '<button class="m-btn blue" id="fmGvCsv">EXPORT CSV</button></div></div>';
        document.getElementById('fmGvRes').innerHTML = html;
        document.getElementById('fmGvPlot').onclick = () => {
            const E0 = pfn(document.getElementById('fmGvE').value), N0 = pfn(document.getElementById('fmGvN').value);
            const guf = (typeof scF2 === 'function') ? scF2() : 1; // cell size is typed in metres; the board may be mm/cm/ft
            const dX = ctx.dX / guf, dY = ctx.dY / guf;
            if (!Number.isFinite(E0) || !Number.isFinite(N0)) { alert('Enter plot origin E,N first.'); return; }
            saveHistory();
            const rows = grid.length, cols = grid[0].length;
            for (let i = 0; i < rows; i++) entities.push({ type: 'line', p1: { e: E0, n: N0 + i * dY, z: 0 }, p2: { e: E0 + (cols - 1) * dX, n: N0 + i * dY, z: 0 }, layer: 'GRIDVOL' });
            for (let j = 0; j < cols; j++) entities.push({ type: 'line', p1: { e: E0 + j * dX, n: N0, z: 0 }, p2: { e: E0 + j * dX, n: N0 + (rows - 1) * dY, z: 0 }, layer: 'GRIDVOL' });
            closeModal(); zoomExtents(); render();
            cmdPrompt.innerText = 'GRID PLOTTED (' + (rows - 1) + 'x' + (cols - 1) + ' cells, layer GRIDVOL)';
        };
        document.getElementById('fmGvCsv').onclick = () => {
            let csv = 'Grid Volumes Results\nCells,' + r.cells + '\nArea_m2,' + r.area + '\nArea_feddan,' + (r.area / FEDDAN) +
                '\nCut_m3,' + r.cut + '\nFill_m3,' + r.fill + '\nNet_m3,' + r.net +
                '\nShrink_pct,' + r.sh + '\nFill_with_shrink_m3,' + r.fillShrink + '\nSwell_pct,' + r.sw + '\nCut_with_swell_m3,' + r.cutSwell + '\n';
            window.SC_saveFile(csv, 'GridVolumes.csv', 'text/csv', 'auto');
        };
    }

    // ============================ 4. COORD CONVERTER ============================
    function openCoordConv() {
        closeDropdowns();
        let sysOpts = window.SC_zoneOptsHtml(activeCoordSys);
        const html =
            '<div class="sc-set-section"><div class="sc-set-title">Direction</div>' +
            '<div class="sc-chips" id="fmCcDir"><button class="sc-chip on" data-v="fwd">Lat/Lon → UTM</button><button class="sc-chip" data-v="inv">UTM → Lat/Lon</button></div></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Zone</div>' +
            '<select id="fmCcSys">' + sysOpts + '</select>' +
            '<label style="font-size:12px;display:block;margin-top:6px;"><input type="checkbox" id="fmCcAuto" checked style="width:auto;"> AUTO zone from longitude (workbook: INT((lon+180)/6)+1)</label></div>' +
            '<div class="sc-set-section"><div class="sc-set-title">Input</div>' +
            '<div id="fmCcLL"><div class="m-row" style="gap:6px;"><input id="fmCcLat" type="text" inputmode="decimal" placeholder="Latitude (dec)"><input id="fmCcLon" type="text" inputmode="decimal" placeholder="Longitude (dec)"></div></div>' +
            '<div id="fmCcEN" style="display:none;"><div class="m-row" style="gap:6px;"><input id="fmCcE" type="text" inputmode="decimal" placeholder="Easting"><input id="fmCcN" type="text" inputmode="decimal" placeholder="Northing"></div></div></div>' +
            '<div class="m-row"><button class="m-btn ok" id="fmCcGo">CONVERT</button></div>' +
            '<div id="fmCcRes"></div>';
        showModal('Coordinate Converter (تحويل إحداثيات)', html);
        let dir = 'fwd';
        document.querySelectorAll('#fmCcDir .sc-chip').forEach(b => b.onclick = () => {
            dir = b.getAttribute('data-v');
            document.querySelectorAll('#fmCcDir .sc-chip').forEach(x => x.classList.toggle('on', x === b));
            document.getElementById('fmCcLL').style.display = dir === 'fwd' ? 'block' : 'none';
            document.getElementById('fmCcEN').style.display = dir === 'inv' ? 'block' : 'none';
            document.getElementById('fmCcRes').innerHTML = '';
        });
        document.getElementById('fmCcGo').onclick = () => {
            let sys = document.getElementById('fmCcSys').value;
            const auto = document.getElementById('fmCcAuto').checked;
            const res = document.getElementById('fmCcRes');
            if (dir === 'fwd') {
                const lat = pfn(document.getElementById('fmCcLat').value), lon = pfn(document.getElementById('fmCcLon').value);
                if (isNaN(lat) || isNaN(lon)) { alert('Enter latitude and longitude.'); return; }
                if (auto) {
                    const zone = Math.max(1, Math.min(60, Math.floor((lon + 180) / 6) + 1));
                    const key = 'UTM' + zone + (lat < 0 ? 'S' : 'N');
                    if (COORD_SYSTEMS.has(key)) { sys = key; document.getElementById('fmCcSys').value = key; }
                }
                const g = latLonToGrid(lat, lon, sys);
                const gmap = 'https://www.google.com/maps?q=' + lat.toFixed(8) + ',' + lon.toFixed(8);
                res.innerHTML = '<div class="sc-set-section"><div class="sc-set-title">Result (' + esc(sys) + ')</div>' +
                    '<div class="res-box" style="font-size:13px;line-height:1.8;">E: <b>' + fm(g.e) + '</b><br>N: <b>' + fm(g.n) + '</b><br>' +
                    '<a href="' + gmap + '" target="_blank" style="color:var(--sc-accent);">Open in Google Maps / Earth</a></div>' +
                    '<div class="m-row"><button class="m-btn ok" id="fmCcPlot">PLOT POINT</button></div></div>';
                document.getElementById('fmCcPlot').onclick = () => {
                    saveHistory();
                    const id = 'GPS' + (entities.filter(x => x.type === 'point').length + 1);
                    entities.push({ type: 'point', id, e: g.e, n: g.n, z: 0, code: 'CONV', layer: 'POINTS' });
                    closeModal(); render(); cmdPrompt.innerText = 'PLOTTED ' + id + ' (' + sys + ')';
                };
            } else {
                const e = pfn(document.getElementById('fmCcE').value), n = pfn(document.getElementById('fmCcN').value);
                if (isNaN(e) || isNaN(n)) { alert('Enter easting and northing.'); return; }
                const ll = gridToLatLon(e, n, sys);
                const gmap = 'https://www.google.com/maps?q=' + ll.lat.toFixed(8) + ',' + ll.lon.toFixed(8);
                res.innerHTML = '<div class="sc-set-section"><div class="sc-set-title">Result</div>' +
                    '<div class="res-box" style="font-size:13px;line-height:1.8;">Lat: <b>' + ll.lat.toFixed(8) + '°</b><br>Lon: <b>' + ll.lon.toFixed(8) + '°</b><br>' +
                    '<a href="' + gmap + '" target="_blank" style="color:var(--sc-accent);">Open in Google Maps / Earth</a></div></div>';
            }
        };
    }

    window.SC_fieldmod = { calcTraverse, calcLeveling, calcGridVol, parseAz, FEDDAN };
    window.SC_fmPickPoint = pickPointCB;
    window.SC_openTraverse = openTraverse;
    window.SC_openLeveling = openLeveling;
    window.SC_openGridVol = openGridVol;
    window.SC_openCoordConv = openCoordConv;
})();

// ===== js/convbatch.js =====
// SurveyCAD Pro v157 - Coordinate Converter: convert a whole file in one tap (both directions), auto-detect, export.
(function () {
    const num = s => { let t = String(s); if (typeof window.SC_normDigits === 'function') t = window.SC_normDigits(t); const v = parseFloat(t.replace(',', '.')); return isFinite(v) && /^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(t.trim().replace(',', '.')) ? v : NaN; };
    function parseText(txt) {
        const lines = txt.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^[#\/;]/.test(l));
        let head = null, rows = [], errors = [];
        lines.forEach((l, i) => {
            const semi = l.indexOf(';') >= 0; // semicolon file: the comma is a decimal mark, never a column break
            const comma = !semi && l.includes(',');
            const t = (semi || comma) ? (() => { const a=[];let v='',q=false;const sep=semi?';':',';for(let k=0;k<l.length;k++){const c=l[k];if(c==='"'){if(q&&l[k+1]==='"'){v+='"';k++;}else q=!q;}else if(c===sep&&!q){a.push(v.trim());v='';}else v+=c;}a.push(v.trim());return a;})() : l.split(/[\t ]+/);
            if ((l.match(/"/g)||[]).length % 2) { errors.push('Row '+(i+1)+': unclosed quote / علامة اقتباس غير مغلقة'); return; }
            if (!semi && t.some(v=>/^[+-]?\d{1,3},\d{3}$/.test(v))) { errors.push('Row '+(i+1)+': comma may mean decimal or thousands; use a decimal point / الفاصلة قد تعني كسراً أو آلافاً؛ استخدم النقطة العشرية');return; }
            const ns = t.map(num);
            if (i === 0 && ns.filter(isNaN).length === t.length && t.length >= 2 && t.some(v => /^(lat|latitude|lon|lng|long|longitude|e|east|easting|n|north|northing|x|y)$/i.test(v))) { head = t.map(x => x.toLowerCase()); return; }
            if (head) {
                const ix = rx => head.findIndex(h => rx.test(h));
                const la=ix(/^(lat|latitude)$/),lo=ix(/^(lon|lng|long|longitude)$/),ei=ix(/^(e|east|easting|x)$/),ni=ix(/^(n|north|northing|y)$/),ii=ix(/^(id|point_id|point|no|number|name|pt|pt_id|point_name|pointname|point_no|label)$/),ci=ix(/^(code|desc|description)$/),zi=ix(/^(z|elev|elevation|height|alt)$/);
                const ai=la>=0&&lo>=0 ? Math.min(la,lo) : Math.min(ei,ni), bi=la>=0&&lo>=0 ? Math.max(la,lo) : Math.max(ei,ni);
                if(ai<0||bi<0||t.length!==head.length||!Number.isFinite(ns[ai])||!Number.isFinite(ns[bi])||(zi>=0&&t[zi]!==''&&!Number.isFinite(ns[zi]))) { errors.push('Row '+(i+1)+': invalid or missing coordinate / إحداثي غير صالح أو مفقود');return; }
                rows.push({id:ii>=0?t[ii]:'',a:ns[ai],b:ns[bi],z:zi>=0&&t[zi]!==''?ns[zi]:undefined,hasId:ii>=0,code:ci>=0&&t[ci]?t[ci]:undefined});return;
            }
            if (!head && ns.length===3 && ns.every(Number.isFinite) && Number.isInteger(ns[0])) { errors.push('Row '+(i+1)+': three numeric columns are ambiguous (ID,A,B or A,B,Z). Add a header: ID,Latitude,Longitude or Easting,Northing,Elevation / ثلاثة أعمدة رقمية محتملة. أضف عناوين الأعمدة.');return; }
            const first = isNaN(ns[0]) ? t[0] : '';
            const coordStart = first ? 1 : 0;
            if (ns.slice(coordStart).some(v => !Number.isFinite(v)) || ns.length - coordStart < 2) { errors.push('Row ' + (i+1) + ': invalid coordinate value / قيمة إحداثي غير صالحة'); return; }
            const vals = ns.slice(coordStart);
            let id = first, vs = vals;
            if (!head && !id && t.length >= 3 && !isNaN(ns[0]) && ns[0] === Math.round(ns[0])) {
                // numeric first column: it is the point ID when the columns after it are plausible coordinates
                const rest = ns.slice(1).filter(v => !isNaN(v));
                const ll = rest.length >= 2 && Math.abs(rest[0]) <= 90 && Math.abs(rest[1]) <= 180; // ID,lat,lon(,z)
                const en = rest.length >= 2 && ((Math.abs(rest[0]) > 1000 && Math.abs(rest[1]) > 1000) || (rest.length >= 3 && Math.abs(rest[1]) > 1000)); // ID,E,N(,z)
                if (ll || en) { id = String(t[0]); vs = rest; }
            }
            if (head && /^(id|point_id|point|no|number)$/.test(head[0])) { id = t[0]; vs = ns.slice(1); }
            if (vs.length > 3) { errors.push('Row ' + (i+1) + ': extra columns / أعمدة زائدة'); return; }
            if (vs.length >= 2) rows.push({ id: id, a: vs[0], b: vs[1], z: vs[2], hasId: !!id });
        });
        // numeric id column (ID E N Z)
        rows.forEach(r => { if (!r.id && r.z !== undefined && Math.abs(r.a) < 1e6 && r.a === Math.round(r.a) && Math.abs(r.b) < 1e6 && r.z && Math.abs(r.z) > 1000) { /* ID,E,N: shift */ } });
        let order = null;
        if (head) { const li = head.findIndex(h => /^(lat|latitude)$/.test(h)), lo = head.findIndex(h => /^(lon|lng|long|longitude)$/.test(h)); if (li >= 0 && lo >= 0) order = li < lo ? 'latlon' : 'lonlat'; const ei = head.findIndex(h => /^(e|east|easting|x)$/.test(h)), ni = head.findIndex(h => /^(n|north|northing|y)$/.test(h)); if (ei >= 0 && ni >= 0 && li < 0) order = ei < ni ? 'en' : 'ne'; }
        return { rows, order, head, errors };
    }
    function parseXmlCoords(txt, kind) {
        const rows = [];
        if (kind === 'kml') { (txt.match(/<coordinates>[\s\S]*?<\/coordinates>/g) || []).forEach(c => c.replace(/<\/?coordinates>/g, '').trim().split(/\s+/).forEach(p => { const a = p.split(',').map(Number); if (a.length >= 2 && !isNaN(a[0]) && !isNaN(a[1])) rows.push({ id: '', a: a[1], b: a[0], z: a[2] }); })); }
        else if (kind === 'gpx') { const grab = tag => { const r = new RegExp('<' + tag + '\\b([^>]*)>([\\s\\S]*?)<\\/' + tag + '>', 'gi'); let m; while ((m = r.exec(txt)) !== null) { const la = /\blat\s*=\s*"([^"]+)"/i.exec(m[1]), lo = /\blon\s*=\s*"([^"]+)"/i.exec(m[1]); if (la && lo) { const e = /<ele>([^<]*)<\/ele>/i.exec(m[2]); rows.push({ id: '', a: +la[1], b: +lo[1], z: e ? +e[1] : undefined }); } } }; grab('wpt'); grab('trkpt'); grab('rtept'); }
        return { rows, order: 'latlon' };
    }
    function walkGeo(o, out) { if (!o) return; if (Array.isArray(o)) { if (typeof o[0] === 'number' && typeof o[1] === 'number') { out.push({ id: '', a: o[1], b: o[0], z: o[2] }); return; } o.forEach(x => walkGeo(x, out)); return; } if (o.coordinates) walkGeo(o.coordinates, out); if (o.geometry) walkGeo(o.geometry, out); if (o.features) walkGeo(o.features, out); if (o.geometries) walkGeo(o.geometries, out); }
    function parseDxf(txt) { const L = txt.replace(/\r/g, '').split('\n'), rows = []; for (let i = 0; i < L.length - 1; i++) { if (L[i].trim() === '0' && L[i + 1].trim() === 'POINT') { let x, y, z; for (let j = i + 2; j < L.length - 1 && L[j].trim() !== '0'; j += 2) { const c = L[j].trim(), v = parseFloat(L[j + 1]); if (c === '10') x = v; else if (c === '20') y = v; else if (c === '30') z = v; } if (x !== undefined && y !== undefined) rows.push({ id: '', a: x, b: y, z: z }); } } return { rows, order: 'en' }; }
    function parseFile(name, txt) {
        const ext = (name.split('.').pop() || '').toLowerCase();
        if (ext === 'kml') return parseXmlCoords(txt, 'kml');
        if (ext === 'gpx') return parseXmlCoords(txt, 'gpx');
        if (ext === 'geojson' || ext === 'json') { try { const j = JSON.parse(txt), out = []; if (j.entities) j.entities.forEach(e => { if (e.type === 'point') out.push({ id: e.id === undefined ? '' : String(e.id), a: e.e, b: e.n, z: e.z }); }); else walkGeo(j, out); return { rows: out, order: j.entities ? 'en' : 'latlon' }; } catch (e) { return { rows: [], err: 'not valid JSON' }; } }
        if (ext === 'dxf') return parseDxf(txt);
        return parseText(txt);
    }
    // v273 (reviewer): the old "Convert a whole file" block looked for #fmCcRes, which the converter layout (convert2.js) no longer has,
    // so it never drew. It is removed; convert2.js does the whole-file conversion. SC_convParse stays as the shared parser.
    window.SC_convParse = parseFile;
})();

// ===== js/palette.js =====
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

// ===== js/calc_ar.js =====
// generated by i18n-build/build.py: Arabic text shown next to English labels in commands
window.SC_AR={"Type a command": "اكتب أمرًا", "Search": "بحث", "No match": "لا توجد نتائج", "No favorites yet": "لا توجد مفضلات بعد", "No boards yet. Tap +": "لا توجد لوحات بعد. اضغط +", "No drawing is open": "لا يوجد رسم مفتوح", "Apply": "تطبيق", "Cancel": "إلغاء", "Close": "إغلاق", "OK": "موافق", "Save": "حفظ", "Point Size": "حجم النقطة", "Point Color": "لون النقطة", "Point Style (PDMODE)": "نمط النقطة (PDMODE)", "Like AutoCAD PDMODE / PDSIZE. The point size stored in a DWG is not read.": "مثل PDMODE / PDSIZE في أوتوكاد. لا يتم قراءة حجم النقطة المخزّن في ملف DWG.", "Set Size Relative to Screen": "الحجم نسبةً للشاشة", "fixed size, does not change when you zoom": "حجم ثابت، لا يتغير عند التكبير", "Set Size in Absolute Units": "الحجم بوحدات مطلقة", "size in meters, grows and shrinks with zoom": "الحجم بالأمتار، يكبر ويصغر مع التكبير", "Point size in meters (Absolute Units)": "حجم النقطة بالأمتار (وحدات مطلقة)", "Point size must be more than 0": "يجب أن يكون حجم النقطة أكبر من 0", "Hide or show the quick tools row": "إخفاء أو إظهار صف الأدوات السريعة", "Tap to change display precision": "اضغط لتغيير دقة العرض", "Input language: English or Arabic": "لغة الإدخال والواجهة", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Precision (decimals)": "الدقة (منازل عشرية)", "Appearance": "المظهر", "Brightness": "السطوع", "Background": "الخلفية", "Grid color": "لون الشبكة", "Line weight": "سماكة الخط", "Lock layout": "قفل التخطيط", "Reset layout": "إعادة ضبط التخطيط", "Permissions & Notifications": "الأذونات والإشعارات", "Select an element first": "حدد عنصرًا أولًا", "Select something first": "حدد شيئًا أولًا", "Select at least one item first": "حدد عنصرًا واحدًا على الأقل أولًا", "No item found at tap": "لا يوجد عنصر عند اللمس", "No point found at tap": "لا توجد نقطة عند اللمس", "No closed boundary found at tap": "لا توجد حدود مغلقة عند اللمس", "Lines are parallel (No intersection)": "الخطان متوازيان (لا يوجد تقاطع)", "Invalid Arc (Collinear points)": "قوس غير صالح (نقاط على استقامة واحدة)", "This is the last open drawing": "هذا آخر رسم مفتوح", "Pick 1st Point": "حدد النقطة الأولى", "Pick 2nd Point": "حدد النقطة الثانية", "Pick Vertex (Corner)": "حدد الرأس (الزاوية)", "Pick End Leg Point": "حدد نقطة نهاية الضلع", "Pick Line End": "حدد نهاية الخط", "Pick Target Point": "حدد النقطة المطلوبة", "Pick END point or Snap": "حدد نقطة النهاية أو التقاط", "Pick OPPOSITE corner": "حدد الزاوية المقابلة", "Pick RADIUS point": "حدد نقطة نصف القطر", "Pick Mid Point on Arc": "حدد نقطة وسطى على القوس", "Pick End Point": "حدد نقطة النهاية", "Pick Text Location": "حدد موضع النص", "Pick Base Point (Snap)": "حدد نقطة الأساس (التقاط)", "Pick Destination Point (Snap)": "حدد نقطة الوجهة (التقاط)", "Tap closer to a Line": "اضغط أقرب إلى الخط", "Tap closer to an item": "اضغط أقرب إلى العنصر", "UNDO DONE": "تم التراجع", "REDO DONE": "تمت الإعادة", "SELECTION CLEARED": "تم مسح التحديد", "ITEM DELETED": "تم حذف العنصر", "ITEM MOVED": "تم نقل العنصر", "TEXT ADDED": "تمت إضافة النص", "LEADER ADDED": "تمت إضافة خط الإشارة", "RECTANGLE CREATED": "تم إنشاء المستطيل", "POLYLINE CLOSED": "تم إغلاق الخط المتعدد", "POLYLINE SAVED": "تم حفظ الخط المتعدد", "PROJECT SAVED TO DEVICE": "تم حفظ المشروع على الجهاز", "PROJECT LOADED": "تم تحميل المشروع", "NEW PROJECT": "مشروع جديد", "READOUT CLEARED": "تم مسح القراءة", "RESULT COPIED": "تم نسخ النتيجة", "REPORT COPIED": "تم نسخ التقرير", "POINT STYLE APPLIED": "تم تطبيق نمط النقطة", "POINT STYLE SAVED": "تم حفظ نمط النقطة", "IMPORT CANCELLED": "تم إلغاء الاستيراد", "SAVE FAILED (storage full?)": "فشل الحفظ (التخزين ممتلئ؟)", "PASTE TEXT OR CHOOSE A FILE FIRST": "الصق نصًا أو اختر ملفًا أولًا", "GPS NOT SUPPORTED ON THIS DEVICE": "نظام GPS غير مدعوم على هذا الجهاز", "WAITING FOR GPS FIX... (check Location permission)": "بانتظار تحديد موقع GPS... (تحقق من إذن الموقع)", "OFFLINE GPS STOPPED": "تم إيقاف GPS دون اتصال", "GPS UNAVAILABLE: turn on Location on the phone": "GPS غير متاح: شغّل الموقع في الهاتف", "GPS PERMISSION DENIED: allow Location for this app in phone settings": "تم رفض إذن GPS: اسمح بالموقع لهذا التطبيق من إعدادات الهاتف", "GPS: still trying... go to open sky": "GPS: لا تزال المحاولة... انتقل إلى مكان مفتوح", "GPS ON: waiting for a fix": "GPS يعمل: بانتظار تحديد الموقع", "GPS already ON": "GPS يعمل بالفعل", "GPS already OFF": "GPS متوقف بالفعل", "GPS is OFF: choose ON first": "GPS متوقف: اختر ON أولًا", "GO: view centered on your GPS position": "GO: تم تمركز العرض على موقعك", "Unknown command": "أمر غير معروف", "NO PREVIOUS COMMAND": "لا يوجد أمر سابق", "Red": "أحمر", "Yellow": "أصفر", "Green": "أخضر", "Cyan": "سماوي", "Blue": "أزرق", "Magenta": "أرجواني", "White": "أبيض", "Gray": "رمادي", "Light gray": "رمادي فاتح", "Orange": "برتقالي", "Amber": "كهرماني", "Lime": "ليموني", "Spring": "أخضر ربيعي", "Sky": "سماوي فاتح", "Azure": "لازوردي", "Violet": "بنفسجي", "Rose": "وردي", "Brown": "بني", "Saddle": "بني سرج", "Dark green": "أخضر داكن", "Teal": "أزرق مخضر", "Navy": "كحلي", "Purple": "أرجواني داكن", "Maroon": "عنابي", "Gold": "ذهبي", "Salmon": "سلموني", "Mint": "نعناعي", "Pale blue": "أزرق باهت", "Plum": "برقوقي", "Wheat": "قمحي", "Turquoise": "فيروزي", "Light blue": "أزرق فاتح", "Black": "أسود", "ByLayer (use the layer color)": "حسب الطبقة (لون الطبقة)", "More colors": "ألوان أخرى", "Custom": "مخصص", "Use custom color": "استخدم اللون المخصص", "Color of selection": "لون العناصر المحددة", "Coordinate Converter": "محوّل الإحداثيات", "DATA": "البيانات", "FORMAT": "الصيغة", "CONVERT": "تحويل", "Choose file": "اختر ملفًا", "Template": "نموذج", "Swap the two columns": "بدّل العمودين", "The file does not say which column is which. Both orders are possible. Choose:": "الملف لا يحدد ترتيب الأعمدة. الترتيبان ممكنان. اختر:", "Lat, Lon": "خط العرض، خط الطول", "Lon, Lat": "خط الطول، خط العرض", "Lat/Lon to UTM": "من خط العرض/الطول إلى UTM", "UTM to Lat/Lon": "من UTM إلى خط العرض/الطول", "Plot on drawing": "ارسم على اللوحة", "Save CSV": "حفظ CSV", "Save KML": "حفظ KML", "Save GeoJSON": "حفظ GeoJSON", "Open in app (Earth, Maps.me)": "فتح في تطبيق (Earth, Maps.me)", "Paste points: ID, E, N, Z, Code": "الصق النقاط: الرقم، E، N، Z، الكود", "أو اختر ملفا (CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, ZIP, SCAD):": "أو اختر ملفًا (CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, ZIP, SCAD):", "Options hidden. The command is still running. Esc or Cancel ends it.": "تم إخفاء الخيارات. الأمر ما زال يعمل. Esc أو إلغاء ينهيه.", "Step": "الخطوة", "Input": "الإدخال", "Review": "المراجعة", "Check": "الفحص", "Result": "النتيجة", "Paste": "لصق", "Import file": "استيراد ملف", "Back": "رجوع", "Next: review": "التالي: مراجعة", "Review the data": "راجع البيانات", "Looks right, check closure": "صحيح، افحص الإقفال", "Accept and adjust": "قبول وتعديل", "Reject, edit data": "رفض، تعديل البيانات", "Copy results": "نسخ النتائج", "Save DXF": "حفظ DXF", "Copied": "تم النسخ", "Nothing to copy": "لا يوجد ما يُنسخ", "Decimals": "المنازل العشرية", "Adjustment": "التعديل", "Misclosure": "خطأ الإقفال", "Traverse": "مضلع (المضلع)", "Start point (known)": "نقطة البداية (معلومة)", "Easting": "الإحداثي الشرقي", "Northing": "الإحداثي الشمالي", "Pick from drawing": "اختر من الرسم", "Legs": "الأضلاع", "Length (m)": "الطول (م)", "Azimuth": "السمت", "Bearing": "الاتجاه الربعي", "Angle right": "الزاوية يمينًا", "Backsight azimuth": "سمت الرؤية الخلفية", "Bowditch (compass)": "باودتش (البوصلة)", "Transit": "الترانزيت", "Closed loop back to start": "مضلع مغلق يعود للبداية", "Lines: length, azimuth": "الأسطر: الطول، السمت", "Lines: length, bearing (N45-30-00E)": "الأسطر: الطول، الاتجاه (N45-30-00E)", "Lines: length, angle right (last line: closing angle only)": "الأسطر: الطول، الزاوية يمينًا (آخر سطر: زاوية الإقفال فقط)", "Closure before adjustment": "الإقفال قبل التعديل", "Linear misclosure": "خطأ الإقفال الخطي", "Precision": "الدقة", "Angular misclosure": "خطأ الإقفال الزاوي", "Perimeter": "المحيط", "Adjusted result": "النتيجة بعد التعديل", "Corrections per leg": "التصحيحات لكل ضلع", "Adjusted coordinates": "الإحداثيات بعد التعديل", "Check after adjustment": "الفحص بعد التعديل", "Area": "المساحة", "Plot to drawing": "ارسم على اللوحة", "Open traverse: no adjustment": "مضلع مفتوح: بلا تعديل", "Within tolerance (1:5000 or better)": "ضمن السماح (1:5000 أو أفضل)", "Outside tolerance (worse than 1:5000)": "خارج السماح (أسوأ من 1:5000)", "Leveling": "المناسيب", "Coord Converter": "محول الإحداثيات", "Start RL": "المنسوب الابتدائي", "Known closing RL (optional)": "منسوب الإقفال المعلوم (اختياري)", "Method": "الطريقة", "Rise and Fall": "الصعود والهبوط", "Height of Collimation": "ارتفاع خط النظر", "Route length K (km, optional)": "طول المسار K (كم، اختياري)", "Booking: ID, BS, IS, FS": "السجل: الرقم، BS، IS، FS", "Arithmetic check": "الفحص الحسابي", "Allowable misclosure 12√K mm": "الخطأ المسموح 12√K مم", "Adjusted RL": "المنسوب بعد التعديل", "Correction": "التصحيح", "Checks agree": "الفحوص متطابقة", "Checks disagree: re-check the booking": "الفحوص غير متطابقة: راجع السجل"};

// ===== js/calc_core.js =====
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
