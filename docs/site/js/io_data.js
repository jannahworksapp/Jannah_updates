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
function scZoneOutWarn(list) {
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
        const warn = zs => {
            const zl = [...zs].filter(Boolean).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
            return 'WARNING: coordinates look like UTM ' + (zl.length ? zl.join('/') : '?') + ', drawing is UTM ' + zA + hA + ' - check before saving';
        };
        const draw = (typeof entities !== 'undefined' && entities ? entities : []).filter(x => x && x.type === 'point' && isFinite(x.e) && isFinite(x.n));
        const med = a => { const b = a.slice().sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
        const fE = med(pts.map(x => x.e)), fN = med(pts.map(x => x.n));
        // the guard runs FIRST (Main 07:40): a file that already lands on the drawing is never warned about, whatever its
        // easting - Cairo drawn in zone 35 legitimately sits at E 908,528, which is outside the band but exactly right.
        let d0 = Infinity, cE = 0, cN = 0;
        if (draw.length >= 3) { cE = med(draw.map(x => x.e)); cN = med(draw.map(x => x.n)); d0 = Math.hypot(fE - cE, fN - cN); }
        if (d0 <= 5000) return '';
        // rule 1: absolute band
        const zs = new Set(); let out = 0;
        pts.forEach(p => { if (p.e < 200000 || p.e > 800000) { out++; zs.add(zOf(p)); } });
        if (out) return warn(zs);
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
                if (d1 <= 5000 && d1 < d0) return warn(new Set([String(zn) + hA]));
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
        // v3489 (Main): a failed fix invalidates the live one (see recordGpsPoint).
        if (liveGpsPos) { liveGpsPos.t = 0; liveGpsPos.stale = true; }
        // honest, specific, and the watch stays alive (timeout recovers on its own)
        if (err && err.code === 1) cmdPrompt.innerText = 'GPS PERMISSION DENIED: allow Location for this app in phone settings';
        else if (err && err.code === 2) cmdPrompt.innerText = 'GPS UNAVAILABLE: turn on Location on the phone';
        else cmdPrompt.innerText = 'GPS: still trying... go to open sky';
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}

function recordGpsPoint() {
    if (!liveGpsPos) { alert('Enable Offline GPS first.'); return false; }
    // v3489 (Main): a dropped signal leaves the last fix sitting in liveGpsPos, so an old or weak
    // reading must never be saved as if it were live. Returns true only when a point was recorded.
    const _age = liveGpsPos.t ? (Date.now() - liveGpsPos.t) : Infinity;
    if (!(_age <= SC_GPS_MAXAGE_MS)) {
        cmdPrompt.innerText = 'GPS: NO RECENT FIX - last reading is ' + (isFinite(_age) ? Math.round(_age / 1000) + 's old' : 'of unknown age') + ' / \u0644\u0627 \u062a\u0648\u062c\u062f \u0625\u0634\u0627\u0631\u0629 \u062d\u062f\u064a\u062b\u0629';
        return false;
    }
    const _acc = Number(liveGpsPos.rawAcc || liveGpsPos.acc) || 0;
    const _lim = (typeof window.SC_gpsGetOpts === 'function') ? (window.SC_gpsGetOpts().minAcc || 0) : 0;
    if (_lim && _acc > _lim) {
        cmdPrompt.innerText = 'GPS: accuracy \u00b1' + _acc.toFixed(1) + 'm is worse than your \u00b1' + _lim + 'm filter / \u0627\u0644\u062f\u0642\u0629 \u0623\u0633\u0648\u0623 \u0645\u0646 \u0627\u0644\u062d\u062f \u0627\u0644\u0645\u062d\u062f\u062f';
        return false;
    }
    saveHistory();
    const id = 'GPS' + (entities.filter(x => x.type === 'point').length + 1);
    const pt = { type: 'point', id: id, e: liveGpsPos.e, n: liveGpsPos.n, z: liveGpsPos.z, gpsAcc: liveGpsPos.acc, gpsSys: activeCoordSys, code: 'GPS', layer: 'POINTS', ts: Date.now() };
    if (liveGpsPos.rawAcc != null && Number(liveGpsPos.rawAcc) !== Number(liveGpsPos.acc)) pt.gpsAccRaw = Number(liveGpsPos.rawAcc);
    if (_acc > SC_GPS_WEAK_ACC) pt.gpsWeak = true;
    entities.push(pt);
    cmdPrompt.innerText = `RECORDED ${id} (±${liveGpsPos.acc.toFixed(1)}m)` + (pt.gpsWeak ? ' - WEAK SIGNAL' : '');
    render();
    return true;
}
const SC_GPS_MAXAGE_MS = 10000; // a fix older than 10 s is not live
const SC_GPS_WEAK_ACC = 10;     // worse than 10 m is marked weak on the point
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
    if (selectedIndices.size === 0) { cmdPrompt.innerText = 'Select at least one item first'; return; }
    const refs = Array.from(selectedIndices).map(i => entities.at(i)).filter(Boolean);
    const key = e => [e.type, e.layer || '', e.color || '', e.type === 'text' ? (+e.h || 0).toPrecision(4) : ''].join('|');
    const keys = new Set(refs.map(key));
    entities.forEach((ent, i) => { if (keys.has(key(ent)) && !(layers.get(ent.layer) && layers.get(ent.layer).visible === false)) selectedIndices.add(i); });
    try { closeModal(); } catch (_) { }
    render();
    cmdPrompt.innerText = `SELECT SIMILAR: ${selectedIndices.size} ${selectedIndices.size === 1 ? "item" : "items"} selected`;
}

function moveSelectedToLayer() {
    if (selectedIndices.size === 0) { alert('No items selected.'); return; }
    const targetLay = document.getElementById('selTargetLayer').value;
    saveHistory();
    let hid = 0;
    selectedIndices.forEach(idx => {
        const e = entities.at(idx);
        if (!e) return;
        if (!window.SC_entVisible(e)) { hid++; return; } // hidden entities never change layer silently
        if (window.SC_cow) window.SC_cow(idx); // v3556: copy-on-write, so Undo puts the item back on its old layer
        e.layer = targetLay;
    });
    selectedIndices.clear();
    closeModal();
    render();
    cmdPrompt.innerText = `MOVED TO LAYER: ${targetLay}` + (hid ? ' (' + hid + ' hidden skipped)' : '');
}

function createNewLayer() {
    const name = document.getElementById('newLayName').value.trim().toUpperCase();
    const color = document.getElementById('newLayColor').value;
    if (!name) return;
    layers.set(name, { color: color, visible: true, locked: false });
    openLayersModal();
}

function toggleLayerVis(name) {
    const l = layers.get(name);
    if (l) { l.visible = !l.visible; if (!l.visible) { Array.from(selectedIndices).forEach(i => { if (entities[i] && entities[i].layer === name) selectedIndices.delete(i); }); } render(); openLayersModal(); }
}

// v286 (Mando 01:53, Main 03:45): the default current layer is "0" - the panel must show the layer items really go on.
// "Auto" stays available from the Layers window (SC_setCurLayer('')).
window.SC_curLayer = (window.SC_curLayer === '' || window.SC_curLayer === undefined) ? '0' : window.SC_curLayer;
window.SC_setCurLayer = function (n) { window.SC_curLayer = (n && layers.has(n)) ? n : ''; try { cmdPrompt.innerText = window.SC_curLayer ? ('CURRENT LAYER: ' + window.SC_curLayer + '. New items go on it.') : 'CURRENT LAYER: Auto (each command uses its own layer)'; } catch (_) { } openLayersModal(); };
window.SC_setLayerColor = function (n, c) { const l = layers.get(n); if (l && /^#[0-9a-fA-F]{6}$/.test(c)) { l.color = c; try { render(); } catch (_) { } } };
function openLayersModal() {
    closeDropdowns();
    let layRows = '';
    let optHtml = '';
    if (window.SC_curLayer && !layers.has(window.SC_curLayer)) window.SC_curLayer = '';
    const cur = window.SC_curLayer;
    const keys = Array.from(layers.keys());
    if (cur) { keys.splice(keys.indexOf(cur), 1); keys.unshift(cur); }
    layRows += `<div class="sc-cur-row" style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:4px 5px;font-size:11px;color:#ffd54f;border-bottom:1px solid #30363d;">CURRENT LAYER / \u0627\u0644\u0637\u0628\u0642\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629: <b style="margin:0;white-space:normal;overflow-wrap:anywhere;">${cur ? scEsc(SC_layName(cur)) : 'Auto (each command uses its own layer)'}</b>` + (cur ? `<button class="m-btn" style="padding:2px 8px;flex:none;" onclick="SC_setCurLayer('')">Auto</button>` : '') + `</div>`;
    keys.forEach(key => {
        const val = layers.get(key);
        const cnt = entities.filter(x => x.layer === key).length;
        const isCur = key === cur;
        optHtml += `<option value="${scEsc(key)}"${isCur ? ' selected' : ''}>${scEsc(SC_layName(key))}</option>`;
        layRows += `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:5px;border-bottom:1px solid #30363d;${isCur ? 'background:#1f2a37;' : ''}">` +
            `<input type="color" value="${scEsc(/^#[0-9a-fA-F]{6}$/.test(val.color) ? val.color : '#ffffff')}" data-n="${scEsc(key)}" aria-label="Layer colour" onchange="SC_setLayerColor(this.dataset.n,this.value)" style="width:44px;height:44px;padding:0;border:2px solid #fff;border-radius:6px;flex:none;background:none;">` +
            `<span data-n="${scEsc(key)}" onclick="SC_setCurLayer(this.dataset.n)" style="flex:1 1 96px;min-width:96px;color:${scEsc(val.color)};font-weight:bold;white-space:normal;overflow-wrap:anywhere;">${isCur ? '&#9733; ' : ''}${scEsc(SC_layName(key))}${({POINTS:' / \u0646\u0642\u0627\u0637',LINES:' / \u062E\u0637\u0648\u0637',DESIGN:' / \u062A\u0635\u0645\u064A\u0645'})[key] || ''} <span style="color:#8b949e;font-weight:normal;font-size:10px;">(${cnt} item${cnt === 1 ? '' : 's'})</span></span>` +
            `<button class="sys-btn sc-vis" data-n="${scEsc(key)}" aria-label="${val.visible ? 'Visible / ظاهر' : 'Hidden / مخفي'}" aria-pressed="${val.visible ? 'true' : 'false'}" onclick="toggleLayerVis(this.dataset.n)" style="width:44px;min-width:44px;height:44px;padding:0;font-size:24px;line-height:1;font-weight:bold;color:${val.visible ? '#3fb950' : '#f85149'}">${val.visible ? '\u2713' : '\u2715'}</button>` +
            `</div>`;

    });

    const html =
        `<div class="sc-layer-rows" style="margin:0 0 8px;width:100%;">${layRows}</div>` +
        `<div class="m-row">` +
        `<input type="text" id="newLayName" placeholder="New Layer Name" style="margin:0;">` +
        `<input type="color" id="newLayColor" value="#ff7b72" style="width:50px;height:36px;padding:2px;margin:0;">` +
        `<button class="m-btn ok" style="flex:0.6;" onclick="createNewLayer()">+ Add</button>` +
        `</div>` +
        `<hr style="border-color:#30363d;">` +
        `<div style="font-size:11px;color:#ffd54f;margin-bottom:6px;">Selected Items: ${selectedIndices.size}</div>` +
        `<div class="m-row">` +
        `<button class="m-btn blue" onclick="closeModal(); activateTool('selectObj', 'SELECT: Tap items on screen');">Select on Screen</button>` +
        `<button class="m-btn blue" onclick="selectSimilarItems()">Select Similar</button>` +
        `</div>` +
        `<div class="m-row">` +
        `<select id="selTargetLayer" style="margin:0;">${optHtml}</select>` +
        `<button class="m-btn ok" onclick="moveSelectedToLayer()">Assign Layer</button>` +
        `</div>` +
        `<div class="m-row">` +
        `<button class="m-btn" style="background:#30363d;" onclick="selectedIndices.clear(); closeModal(); render();">Clear Sel</button>` +
        `<button class="m-btn red" onclick="closeModal()">Close</button>` +
        `</div>`;
    showModal('Layers & Selection Manager', html);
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

function saveProjectLocal() {
    // v3489 (Main): a large drawing is written to device storage asynchronously (IndexedDB). The save line must
    // wait for that write and report its real result, never print a success line before the device confirms it.
    if (window.SC_isBig && SC_isBig()) {
        const _n = entities.length;
        cmdPrompt.innerText = 'SAVING... / \u062C\u0627\u0631\u064D \u0627\u0644\u062D\u0641\u0638 (' + _n + ' items)';
        closeModal();
        let _nm = null;
        try { _nm = (window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || null; } catch (_) { }
        if (!_nm || !window.SC_dwg || typeof window.SC_dwg.saveCurrent !== 'function') {
            cmdPrompt.innerText = 'NOT SAVED: this drawing is too large for the quick slot and has no saved name yet. Use Save As to save it as a file. / \u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629: \u062D\u062C\u0645\u0647\u0627 \u0643\u0628\u064A\u0631 \u0648\u0644\u064A\u0633 \u0644\u0647\u0627 \u0627\u0633\u0645 \u0645\u062D\u0641\u0648\u0638. \u0627\u0633\u062A\u062E\u062F\u0645 \u00AB\u062D\u0641\u0638 \u0628\u0627\u0633\u0645\u00BB \u0644\u062D\u0641\u0638\u0647\u0627 \u0641\u064A \u0645\u0644\u0641.';
            return;
        }
        window.SC_bigLast = null;
        try { window.SC_dwg.saveCurrent(_nm); } catch (err) {
            cmdPrompt.innerText = 'NOT SAVED: ' + ((err && err.message) || err) + ' / \u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629.';
            return;
        }
        const _t0 = Date.now();
        (function _waitBig() {
            const _busy = (window.SC_bigSaving || 0) > 0;
            const _last = window.SC_bigLast;
            if (_busy || !_last || _last.name !== _nm) {
                if (Date.now() - _t0 < 120000) { setTimeout(_waitBig, 300); return; }
                cmdPrompt.innerText = 'NOT SAVED: device storage did not confirm the write in 120 s. Use Save As to save it as a file. / \u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629: \u0644\u0645 \u064A\u0624\u0643\u062F \u0627\u0644\u062C\u0647\u0627\u0632 \u0627\u0644\u062D\u0641\u0638 \u062E\u0644\u0627\u0644 120 \u062B\u0627\u0646\u064A\u0629.';
                return;
            }
            if (_last.ok) cmdPrompt.innerText = 'SAVED: device storage confirmed ' + _nm + ' (' + _last.items + ' items). / \u062A\u0645 \u0627\u0644\u062D\u0641\u0638: \u0623\u0643\u062F \u0627\u0644\u062C\u0647\u0627\u0632 \u062d\u0641\u0638 ' + _nm + ' (' + _last.items + ' \u0639\u0646\u0635\u0631).';
            else cmdPrompt.innerText = 'NOT SAVED: device storage refused the write (' + (_last.err || 'unknown error') + '). Use Save As to save it as a file. / \u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629: \u0631\u0641\u0636 \u0627\u0644\u062C\u0647\u0627\u0632 \u0627\u0644\u0643\u062A\u0627\u0628\u0629.';
        })();
        return;
    }
    // v3489 (Main): a save that cannot fit must never look like a save. The drawing is reported as NOT saved,
    // with the real size and the biggest item, instead of a "saved" line over a drawing that is already lost.
    let _s = '';
    try { _s = JSON.stringify({ entities: entities, idTags: idTags, sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers) }); } catch (_) { }
    const _MB = _s.length / 1048576;
    if (_s.length > 4 * 1048576) {
        let _b = 0, _bid = '';
        entities.forEach(e => { let n = 0; try { n = JSON.stringify(e).length; } catch (_) { } if (n > _b) { _b = n; _bid = e.id || e.type; } });
        cmdPrompt.innerText = 'NOT SAVED: the drawing is ' + _MB.toFixed(1) + ' MB, over the 4 MB device limit. Biggest item: ' + _bid + ' (' + (_b / 1048576).toFixed(1) + ' MB). Use Save As to save it as a file. / \u0644\u0645 \u062a\u064f\u062d\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629: \u062d\u062c\u0645\u0647\u0627 ' + _MB.toFixed(1) + ' \u0645\u064a\u062c\u0627\u0628\u0627\u064a\u062a \u0648\u0623\u0643\u0628\u0631 \u0639\u0646\u0635\u0631 ' + _bid + ' \u0628\u062d\u062c\u0645 ' + (_b / 1048576).toFixed(1) + ' \u0645\u064a\u062c\u0627\u0628\u0627\u064a\u062a\u060c \u0648\u0647\u0630\u0627 \u064a\u062a\u062c\u0627\u0648\u0632 \u062d\u062f \u0627\u0644\u062c\u0647\u0627\u0632. \u0627\u0633\u062a\u062e\u062f\u0645 \u00ab\u062d\u0641\u0638 \u0628\u0627\u0633\u0645\u00bb \u0644\u062d\u0641\u0638\u0647\u0627 \u0641\u064a \u0645\u0644\u0641.';
        closeModal();
        return;
    }
    try {
        localStorage.setItem('SurveyCAD_Backup', _s);
    } catch (err) {
        cmdPrompt.innerText = 'NOT SAVED: device storage is full (' + _MB.toFixed(1) + ' MB needed). Use Save As to save the drawing as a file. / \u0644\u0645 \u062a\u064f\u062d\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629: \u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062c\u0647\u0627\u0632 \u0645\u0645\u062a\u0644\u0626\u0629 (\u0627\u0644\u0645\u0637\u0644\u0648\u0628 ' + _MB.toFixed(1) + ' \u0645\u064a\u062c\u0627\u0628\u0627\u064a\u062a). \u0627\u0633\u062a\u062e\u062f\u0645 \u00ab\u062d\u0641\u0638 \u0628\u0627\u0633\u0645\u00bb \u0644\u062d\u0641\u0638 \u0627\u0644\u0631\u0633\u0645\u0629 \u0641\u064a \u0645\u0644\u0641.';
        closeModal();
        return;
    }
    cmdPrompt.innerText = 'PROJECT SAVED TO DEVICE';
    closeModal();
}

async function saveProjectAsFile() {
    const name = await SC_ask('Enter Project File Name:', 'Site_Survey_01');
    if (!name) return;
    const payload = JSON.stringify({ app: 'JannahCAD', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: entities, idTags: idTags }, null, entities.length > 3000 ? 0 : 2);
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
    showModal('Check Duplicates', html);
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
    cmdPrompt.innerText = 'EXPORTED: ' + filename;
}
// =========================================================================
// [END IO_DATA PART 3]
// =========================================================================
function openImportModal() {
    closeDropdowns();
    const html =
        `<div class="sc-set-section"><div class="sc-set-title">DATA</div>` +
        `<textarea id="impPasteBox" rows="4" placeholder="Paste points: ID, E, N, Z, Code"></textarea>` +
        `<label style="font-size:11px;color:#8b949e;">Or choose a file (CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, XML, ZIP, SCAD):</label>` +
        `<input type="file" id="impFileInput" accept=".csv,.txt,.xyz,.pts,.sdr,.gsi,.dxf,.dwg,.kml,.kmz,.geojson,.json,.gpx,.zip,.scad,.xml" onchange="handleFileImport(this)"></div>` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="parseImportedText(document.getElementById('impPasteBox').value)">Import Text</button>` +
        `<button class="m-btn" onclick="SC_openTxtImportOpts(document.getElementById('impPasteBox').value)">Text Options...</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('استيراد / Import', html);
}
modalHandlers.set('import', openImportModal);

function handleFileImport(input) {
    const file = input.files.item(0);
    if (!file) return;
    // v274 (Main 17:57): Data > Import takes the same DWG path as File > Open File (SC_routeFile in js/dwg.js). Before, only the Open File handler routed .dwg, so Import hit the 'DWG is a binary format' refusal on a file Open File reads.
    if (/\.dwg$/i.test(file.name) && window.SC_routeFile) { window.SC_routeFile(file, 'import'); return; }
    if (/\.(zip|kmz)$/i.test(file.name)) {
        const zr = new FileReader();
        zr.onload = ev => { SC_importShapefileZip(new Uint8Array(ev.target.result)); };
        zr.readAsArrayBuffer(file);
        return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
        const content = ev.target.result;
        const fname = file.name.toLowerCase();
        if (fname.endsWith('.dxf')) {
            parseDXF(content);
        } else if (fname.endsWith('.scad')) {
            let obj = null;
            try { obj = JSON.parse(content); } catch (e) { obj = null; }
            if (!obj || typeof obj !== 'object' || Array.isArray(obj) || (obj.entities !== undefined && !Array.isArray(obj.entities)) || (obj.idTags !== undefined && !Array.isArray(obj.idTags)) || (obj.entities === undefined && obj.idTags === undefined)) {
                const m = '\u0645\u0644\u0641 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D / Invalid file: ' + file.name + ' (not changed)';
                try { cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 6000); else alert(m); } catch (_) { }
                try { closeModal(); } catch (_) { }
                return;
            }
            saveHistory();
            entities = obj.entities || new Array();
            idTags = obj.idTags || new Array(); if (window.SC_restoreLayers) SC_restoreLayers(obj.layers); window.SC_ltypes = (obj.ltypes && typeof obj.ltypes === 'object' && !Array.isArray(obj.ltypes)) ? obj.ltypes : {};
            if (obj.sys) activeCoordSys = obj.sys;
            window.SC_dwgUnit = (typeof obj.unit === 'string') ? obj.unit : '';
            closeModal();
            zoomExtents();
            cmdPrompt.innerText = 'PROJECT LOADED';
            if (obj.entities === undefined) { const m = 'PROJECT LOADED WITH 0 ITEMS: this file has no "entities" list (damaged or incomplete file) / \u062A\u0645 \u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u0628\u062F\u0648\u0646 \u0623\u064A \u0639\u0646\u0627\u0635\u0631: \u0627\u0644\u0645\u0644\u0641 \u0628\u0644\u0627 \u0642\u0627\u0626\u0645\u0629 entities'; try { cmdPrompt.innerText = m; if (window.SC_toast) SC_toast(m, 8000); } catch (_) { } }
        } else if (fname.endsWith('.geojson')) {
            SC_importEntities(SC_fmt.parseGeoJSON(content), 'GEOJSON');
        } else if (fname.endsWith('.gpx')) {
            SC_importEntities(SC_fmt.parseGPX(content), 'GPX');
        } else if (fname.endsWith('.json')) {
            try {
                const obj = JSON.parse(content);
                if (obj && obj.type === 'FeatureCollection') SC_importEntities(SC_fmt.parseGeoJSON(content), 'GEOJSON');
                else if (obj && Array.isArray(obj.entities)) SC_importEntities(obj.entities, 'JSON');
                else cmdPrompt.innerText = 'JSON: NO RECOGNIZED CONTENT';
            } catch (e) { cmdPrompt.innerText = 'JSON PARSE ERROR'; }
        } else if (fname.endsWith('.xyz') || fname.endsWith('.pts')) {
            // v274 (Main 18:19): a space-delimited file may use a decimal comma ("500000,123"); parseDelimited read it as 500000 and lost the fraction without a word.
            // A token that is only digits, one comma and digits becomes a dot decimal. Semicolon/comma-delimited files are not touched.
            const dc = String(content).split(/\r\n|\r|\n/).map(l => (l.indexOf(';') < 0 && /[ \t]/.test(l.trim())) ? l.replace(/(^|[ \t])([+-]?\d+),(\d+)(?=[ \t]|$)/g, '$1$2.$3') : l).join('\n');
            if (fname.endsWith('.xyz')) SC_importEntities(SC_fmt.parseDelimited(dc, { delim: 'space', order: 'XYZ' }), 'XYZ');
            else SC_importEntities(SC_fmt.parseDelimited(dc, { delim: 'space', order: 'PENZC' }), 'PTS');
        } else {
            window.SC_commentLines = 0; parseImportedText(content);
        }
    };
    reader.readAsText(file);
}

function parseImportedText(raw) {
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

    let _kmlPt = 0, _kmlLine = 0, _kmlPline = 0, _zoneWarn = '', _llBad = 0;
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
                return;
            }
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
        else if (/\t/.test(raw)) _why = 'the columns are not understood with a tab separator - each line needs two numbers (E, N)' + (_ar2 ? ' / الأعمدة غير مفهومة بفاصل التاب - كل سطر محتاج رقمين (E, N)' : '');
        else if (_llBad) _why = _llBad + ' coordinate(s) out of range (longitude must be -180..180, latitude -90..90)' + (_ar2 ? ' / ' + _llBad + ' إحداثي خارج المدى (خط الطول -180..180 وخط العرض -90..90)' : '');
        else _why = 'the columns are not understood - each line needs two numbers (E, N) in a known order' + (_ar2 ? ' / الأعمدة غير مفهومة - كل سطر محتاج رقمين (E, N) بترتيب معروف' : '');
        // v293 (Main 05:56): the "(3 line(s) read)" tail was English in the Arabic UI - it follows the same language rule now
        const _m = 'IMPORTED 0 POINTS - nothing imported: ' + _why + (_ar2 ? ' (' + _lines + ' سطر مقروء)' : ' (' + _lines + ' line(s) read)');
        cmdPrompt.innerText = _m;
        // no toast here: on the Data > Import path the refusal dialog already carries the same reason, and a second
        // box on top of it covered the dialog's own button. The prompt line is the one place that is always visible.
        return;
    }
    // v300: a KML/GeoJSON carries lat/lon and is CONVERTED into the drawing zone, so its eastings are meant to be
    // there - the projected-zone warning would be false on it (Cairo in zone 35 legitimately lands at E 903,000).
    const _zwOut = raw.includes('<coordinates>') ? '' : scZoneOutWarn(entities.slice(_e0));
    cmdPrompt.innerText = (_kmlParts.length ? 'IMPORTED ' + _kmlParts.join(' + ') : `IMPORTED ${added} POINTS`) + (_llBad ? ' | SKIPPED ' + _llBad + ' coordinate(s) out of range (lon -180..180, lat -90..90)' : '') + (_zwOut ? ' | ' + _zwOut : '') + (_zoneWarn ? ' | ' + _zoneWarn : '') + (_dupRows ? ` | REFUSED ${_dupRows} ROW(S): DUPLICATE ID ${[..._dupIds].slice(0, 6).join(', ')}${_dupIds.size > 6 ? ' ...' : ''}` : '');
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
function parseDXF(raw) {
    if (!raw || !raw.trim()) return;
    saveHistory();
    const _e0 = entities.length; // v300: the zone warning looks only at what THIS file added
    const lines = raw.split(/\r?\n/);
    const pairs = new Array();
    for (let i = 0; i + 1 < lines.length; i += 2) {
        const code = parseInt(lines[i].trim(), 10);
        if (!isNaN(code)) pairs.push({ code: code, value: (lines[i + 1] || '').trim() });
    }
    { // header $INSUNITS sets the drawing unit when the board is empty (4 mm, 5 cm, 1 in, 2 ft, 6 m); absent = old behaviour
        const hi = pairs.findIndex(q => q.code === 9 && q.value === '$INSUNITS');
        if (hi >= 0 && pairs[hi + 1] && pairs[hi + 1].code === 70 && !entities.length) {
            const u = ({ 1: 'meter', 2: 'meter', 3: 'meter', 4: 'meter', 5: 'meter', 6: 'meter', 7: 'meter', 10: 'meter', 14: 'meter', 21: 'meter' })[parseInt(pairs[hi + 1].value, 10)]; // v274 (Main 15:02): every recognised unit is CONVERTED to metres on import (dxfexpand.js wrapper), so the drawing is in metres, declared 'meter'; an unrecognised unit stays '' as before // v274 (Main 12:59): 6 = metres is a DECLARED unit too (the PDF footer said 'UNITS NOT DECLARED' on a metre file)
            window.SC_dwgUnit = u || '';
        }
    }
    let added = 0;
    let inEntities = false;
    let kind = null;
    let cur = null;
    let verts = null;
    let layer = 'LINES';
    let closed = false;
    const num = v => { if (v === undefined || v === '') return 0; const x = parseFloat(v); return isNaN(x) ? NaN : x; };
    const layerTbl0 = {}; // v274 (Main 14:26): colours from the LAYER table (true colour 420 wins over ACI 62)
    const ensureLayer = name => {
        if (!layers.has(name)) { const L0 = { color: layerTbl[name] || '#8b949e', visible: true, locked: false }; if (layerLt[name]) L0.ltype = layerLt[name]; if (layerLw[name] !== undefined) L0.lw = layerLw[name]; layers.set(name, L0); }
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
        for (let i = 0; i < pairs.length; i++) { const q = pairs[i];
            if (q.code === 0) { done(); if (q.value === 'ENDSEC' || q.value === 'ENDTAB') tbl = ''; if ((q.value === 'LAYER' || q.value === 'LTYPE') && tbl === q.value) { rec = { name: '', c: {}, items: [] }; kind = q.value; } continue; }
            if (q.code === 2 && pairs[i - 1] && pairs[i - 1].code === 0 && pairs[i - 1].value === 'TABLE') { tbl = q.value; continue; }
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
        }
    };
    for (const pr of pairs) {
        if (!inEntities) {
            if (pr.code === 2 && pr.value === 'ENTITIES') inEntities = true;
            continue;
        }
        if (pr.code === 0) {
            const tag = pr.value;
            if (tag === 'VERTEX') { if (kind === 'VERTEX' && cur) { if (!verts) verts = new Array(); verts.push({ e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), b: num(cur['42']) || undefined }); } kind = 'VERTEX'; cur = {}; continue; }
            if (tag === 'SEQEND') {
                if (kind === 'VERTEX' && cur) { if (!verts) verts = new Array(); verts.push({ e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), b: num(cur['42']) || undefined }); }
                if (verts && verts.length >= 2) { added++; ensureLayer(layer); entities.push(scDxfPline(verts, closed, layer)); }
                kind = null; cur = null; verts = null; closed = false; layer = 'LINES';
                continue;
            }
            if (kind === 'VERTEX') {
                if (!verts) verts = new Array();
                verts.push({ e: num(cur && cur['10']), n: num(cur && cur['20']), z: num(cur && cur['30']), b: num(cur && cur['42']) || undefined });
            } else {
                flush();
            }
            kind = tag; cur = {}; verts = null; layer = 'LINES'; closed = false;
            if (tag === 'ENDSEC' || tag === 'EOF') { kind = null; inEntities = false; }
            continue;
        }
        if (kind === 'VERTEX' && cur) {
            if (pr.code === 10 || pr.code === 20 || pr.code === 30 || pr.code === 42) cur[String(pr.code)] = pr.value;
            continue;
        }
        if (!kind) continue;
        if (pr.code === 8) { layer = pr.value.toUpperCase(); continue; }
        if (pr.code === 70 && (kind === 'LWPOLYLINE' || kind === 'POLYLINE')) { closed = (parseInt(pr.value, 10) & 1) === 1; continue; }
        if (kind === 'LWPOLYLINE') {
            if (pr.code === 10) { if (!verts) verts = new Array(); verts.push({ e: num(pr.value), n: 0, z: 0 }); continue; }
            if (pr.code === 20 && verts && verts.length > 0) { verts[verts.length - 1].n = num(pr.value); continue; }
            if (pr.code === 30 && verts && verts.length > 0) { verts[verts.length - 1].z = num(pr.value); continue; }
            if (pr.code === 42 && verts && verts.length > 0) { verts[verts.length - 1].b = num(pr.value); continue; }
        }
        if (cur) cur[String(pr.code)] = pr.value;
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
        const _zwOut = scZoneOutWarn(entities.slice(_e0));
        /* v3565 (Main 05:41): the count is the number of items that actually landed on the board. A hatch whose boundary
           the file also draws is merged into that boundary above (the parked hatch is dropped), so counting the pushes
           said one more than the drawing held (measured: "DXF IMPORTED: 7 ENTITIES" over 6 items). */
        const _landed = Math.max(0, entities.length - _e0);
        cmdPrompt.innerText = `DXF IMPORTED: ${_landed} ${_landed === 1 ? 'ENTITY' : 'ENTITIES'} (units: ${_un})` + (_zwOut ? ' | ' + _zwOut : ''); } // v274 (Main 12:55): the declared $INSUNITS is stated. v274 (Main 17:23): coordinates ARE scaled here - the dxfexpand.js wrapper multiplies by SC_unitFactors before this reader runs (measured: 10 ft -> 3.048 m); the old comment 'never scaled' was wrong and is corrected.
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

function exportLeicaGSI() {
    const list = getExportEntities().filter(x => x.type === 'point');
    let out = '';
    list.forEach((p, idx) => {
        const num = String(idx + 1).padStart(4, '0');
        const idStr = String(p.id).slice(0, 16).padStart(16, '0'); // v274: GSI16 word is 16 chars; longer ids are cut (toast below)
        const eVal = Math.round(p.e * 1000);
        const nVal = Math.round(p.n * 1000);
        const zVal = Math.round((p.z || 0) * 1000);
        const eStr = (eVal >= 0 ? '+' : '-') + String(Math.abs(eVal)).padStart(16, '0');
        const nStr = (nVal >= 0 ? '+' : '-') + String(Math.abs(nVal)).padStart(16, '0');
        const zStr = (zVal >= 0 ? '+' : '-') + String(Math.abs(zVal)).padStart(16, '0');
        const cdStr = String(p.code || '').replace(/\s+/g, '_').slice(0, 16);
        out += `11${num}+${idStr} 81..00${eStr} 82..00${nStr} 83..00${zStr}` + (cdStr ? ` 71....+${cdStr.padStart(16, '0')}` : '') + `\r\n`; // code word 71 (remark 1); 16 characters is the GSI16 limit
    });
    { const lg = list.filter(p => String(p.id).length > 16).length; if (lg && window.SC_toast) SC_toast('GSI: ' + lg + ' point id(s) longer than 16 characters were shortened (format limit) / ' + lg + ' معرّف أطول من 16 حرفًا تم اختصاره (حد الصيغة)', 9000); }
    triggerDownload(out, 'JannahCAD_Leica.gsi');
    closeModal();
}

function exportSokkiaSDR() {
    const list = getExportEntities().filter(x => x.type === 'point');
    let out = '00NMSDR33 V04-04.01\r\n';
    list.forEach(p => {
        const id = p.id.padEnd(16, ' ').substring(0, 16);
        const n = p.n.toFixed(3).padStart(16, ' ');
        const e = p.e.toFixed(3).padStart(16, ' ');
        const z = (p.z || 0).toFixed(3).padStart(16, ' ');
        const cd = (p.code || '').padEnd(16, ' ').substring(0, 16);
        out += `08KI${id}${n}${e}${z}${cd}\r\n`;
    });
    { const lg = list.filter(p => String(p.id).length > 16).length; if (lg && window.SC_toast) SC_toast('SDR: ' + lg + ' point id(s) longer than 16 characters were shortened (format limit) / ' + lg + ' معرّف أطول من 16 حرفًا تم اختصاره (حد الصيغة)', 9000); }
    triggerDownload(out, 'JannahCAD_Sokkia.sdr');
    closeModal();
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
    let out = '\uFEFFPoint_ID,Easting,Northing,Elevation,Code,Time\n'; // UTF-8 BOM so Excel and ANSI-default apps read Arabic codes correctly
    list.forEach(p => {
        out += [SC_csvCell(p.id), SC_fix3(p.e), SC_fix3(p.n), SC_fix3(p.z), SC_csvCell(p.code), SC_csvCell(p.ts ? new Date(p.ts).toISOString() : '')].join(',') + '\n';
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
        if (!obj && raw) obj = JSON.parse(raw);
        if (obj && Array.isArray(obj.entities) && obj.entities.length > 0) {
            entities = obj.entities;
            idTags = obj.idTags || new Array();
            if (window.SC_resetHistory) SC_resetHistory();
            if (obj.sys && COORD_SYSTEMS.has(obj.sys)) activeCoordSys = obj.sys;
            if (typeof obj.unit === 'string') window.SC_dwgUnit = obj.unit;
            if (window.SC_restoreLayers) SC_restoreLayers(obj.layers); window.SC_ltypes = (obj.ltypes && typeof obj.ltypes === 'object' && !Array.isArray(obj.ltypes)) ? obj.ltypes : {};
            zoomExtents();
            cmdPrompt.innerText = 'LAST PROJECT RESTORED (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')';
        }
    } catch (err) { /* corrupted backup: start empty */ }
    window.SC_restored = true;
});
// =========================================================================
// [END OF io_data.js]
// =========================================================================
