/* v3613 (Main 20:15): one title per language. A dialog title written 'عربي / English' showed both languages in one mode. */
window.SC_T2=function(ar,en){try{return ((document.documentElement.getAttribute('data-sc-lang')||localStorage.getItem('sc_lang'))==='ar')?ar:en;}catch(e){return en;}};
// v273 bundle 1/5 - concatenated in index.html order; each file below is unchanged.

/* v3448 (owner 16 Dec: "عالجها"): no style write that changes nothing. One guard in front of every
   style write in the app: if the property already holds the value being written (after the browser's own
   normalisation) with the same priority, the write is dropped before it can invalidate style or layout.
   This is what kept the board busy every frame while nothing was moving. */
(function () {
  try {
    var P = window.CSSStyleDeclaration && CSSStyleDeclaration.prototype;
    if (!P || P.__scGuard) return;
    var orig = P.setProperty, scratch = null, cache = Object.create(null);
    function norm(k, v) {
      var key = k + '\u0001' + v, n = cache[key];
      if (n !== undefined) return n;
      try { if (!scratch) scratch = document.createElement('div'); var s = scratch.style; s.cssText = ''; s.setProperty(k, v, ''); n = s.getPropertyValue(k); }
      catch (e) { n = v; }
      cache[key] = n; return n;
    }
    P.setProperty = function (k, v, pr) {
      try {
        pr = pr || '';
        var cur = this.getPropertyValue(k);
        if (cur !== '' && (cur === v || cur === norm(k, v)) && this.getPropertyPriority(k) === pr) { P.__scSkipped = (P.__scSkipped || 0) + 1; return; }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    P.__scGuard = 1;
  } catch (e) {}
})();


// ===== js/flags.js =====
// StakeCAD Survey - BUILD FLAGS + FEATURE FLAGS (v179). FREE build: every feature is ON, no server needed.
// Defaults are below. The owner can change them WITHOUT a new app release by editing config/flags.json on his site:
// the app reads it on every start (network first), keeps the last good copy for offline use, and ignores a file that is
// missing, broken or has wrong types (then the last good copy, then these defaults apply). Changes show on the next start.
// religiousText: true brings back the Basmala, the verse box and the DWG adhkar ticker (on in this build; a commercial build sets it false in config/flags.json).
// trialLabel: true shows "Trial version / نسخة تجريبية" on Home. features: { "commandName": false } switches a command off; unknown names stay ON.
window.SC_FLAGS = { religiousText: true, trialLabel: false, features: {} };
window.SC_feature = function (name) { var f = window.SC_FLAGS.features; return !(f && f[name] === false); };
(function () {
    function ok(o) {
        if (!o || typeof o !== 'object' || Array.isArray(o)) return null; var r = {}, k;
        if ('religiousText' in o) { if (typeof o.religiousText !== 'boolean') return null; r.religiousText = o.religiousText; }
        if ('trialLabel' in o) { if (typeof o.trialLabel !== 'boolean') return null; r.trialLabel = o.trialLabel; }
        if ('features' in o) { if (!o.features || typeof o.features !== 'object' || Array.isArray(o.features)) return null; r.features = {}; for (k in o.features) { if (typeof o.features[k] !== 'boolean') return null; r.features[k] = o.features[k]; } }
        return r;
    }
    function use(r) { if (!r) return false; if ('religiousText' in r) SC_FLAGS.religiousText = r.religiousText; if ('trialLabel' in r) SC_FLAGS.trialLabel = r.trialLabel; if (r.features) SC_FLAGS.features = r.features; return true; }
    try { use(ok(JSON.parse(localStorage.getItem('sc_flags_last') || 'null'))); } catch (e) {}
    try {
        fetch('config/flags.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            var r = ok(j); if (r && use(r)) { try { localStorage.setItem('sc_flags_last', JSON.stringify(r)); } catch (e) {} }
            /* v4169 (tester): the dock is built before this file lands, so the page is told the flags are in. */
            try { window.dispatchEvent(new Event('sc:flags')); } catch (e) {}
        }).catch(function () {});
    } catch (e) {}
})();

// ===== js/compat.js =====
// SurveyCAD Pro compat (v114): small polyfills so older phones (Android WebView < 92, iOS Safari < 15.4) run the same code.
(function () {
  function at(n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return (n < 0 || n >= this.length) ? undefined : this[n]; }
  [Array, String, Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array].forEach(function (C) {
    if (typeof C === 'function' && C.prototype && !C.prototype.at) Object.defineProperty(C.prototype, 'at', { value: at, writable: true, configurable: true });
  });
  if (!Math.trunc) Math.trunc = function (x) { return x < 0 ? Math.ceil(x) : Math.floor(x); };
  if (!String.prototype.replaceAll) Object.defineProperty(String.prototype, 'replaceAll', { value: function (a, b) { return typeof a === 'string' ? this.split(a).join(b) : this.replace(a, b); }, writable: true, configurable: true });
  if (!Object.fromEntries) Object.fromEntries = function (it) { var o = {}; for (var e of it) o[e[0]] = e[1]; return o; };
  if (!Array.prototype.flat) Object.defineProperty(Array.prototype, 'flat', { value: function (d) { d = d === undefined ? 1 : d; return this.reduce(function (a, v) { return a.concat(Array.isArray(v) && d > 0 ? v.flat(d - 1) : v); }, []); }, writable: true, configurable: true });
  if (typeof window.structuredClone !== 'function') window.structuredClone = function (v) { return JSON.parse(JSON.stringify(v)); };
})();

// ===== js/idle.js =====
// Idle suspension: when the page is hidden (app in the background or screen off), all interval
// timers stop and the GPS watch is released, so the open app consumes nothing. Everything
// resumes on return. (requestAnimationFrame loops stop on their own when hidden.)
(function () {
    const realSet = window.setInterval.bind(window);
    const realClear = window.clearInterval.bind(window);
    const realClearTO = window.clearTimeout.bind(window);
    const reg = new Map(); let seq = 1;
    const arm = e => { e.native = realSet(() => { if (!document.hidden) { try { e.fn(); } catch (err) { try { console.error('[sc interval] ' + ((err && err.message) || err) + ' @ ' + String((err && err.stack) || '').split('\n')[1].trim()); } catch (_) { } } } }, e.ms); };
    /* v3638: this shim's ids live in their own range (BASE + n). setTimeout is NOT shimmed, so its ids are native, and
       window.clearInterval is shared by both. With small ids for both, a clearInterval(timeoutId) landed on a registry
       entry that happened to have that number and killed a real interval: measured, the selection strip's 250 ms timer
       died about one second after start, so #scSelInfo never appeared again. An id outside our range now goes straight
       to the native clearInterval, which is what a timeout id needs. */
    const BASE = 1000000000;
    window.setInterval = function (fn, ms) {
        if (typeof fn !== 'function') return realSet(fn, ms);
        const e = { fn, ms: ms || 0, native: null }; const id = BASE + (seq++);
        // always arm: a page that LOADS hidden (background tab) must not stall; the hide transition below does the real stopping
        reg.set(id, e); arm(e); return id;
    };
    /* v3638: clearTimeout and clearInterval share one id space in the browser, so a shim id handed to clearTimeout must
       reach the shim too - otherwise a shim interval cleared that way could never be stopped. */
    window.clearTimeout = function (id) {
        const e = reg.get(id);
        if (e) { reg.delete(id); if (e.native !== null) realClear(e.native); return; }
        realClearTO(id);
    };
    window.clearInterval = function (id) {
        const e = reg.get(id);
        /* v3638: an id that is not in the registry was never handed out by this shim (or was already cleared), so it is
           NOT a native id - passing it to realClear killed whatever native timer happened to hold that number. Measured:
           a stale clearInterval(3) killed the selection strip's 250 ms timer about one second after start, so #scSelInfo
           never appeared again. Every interval created after this shim is in the registry; the shim's own timers are
           cleared through realClear directly, so nothing real is lost. */
        if (e) { reg.delete(id); if (e.native !== null) realClear(e.native); }
        else if (!(typeof id === 'number' && id >= BASE)) realClear(id); // a timeout id, not ours
    };
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            reg.forEach(e => { if (e.native !== null) { realClear(e.native); e.native = null; } });
            // GPS: release the watch while hidden; remember to restart it on return
            try {
                window.__idleGps = (typeof gpsWatchId !== 'undefined' && gpsWatchId !== null);
                if (window.__idleGps) { navigator.geolocation.clearWatch(gpsWatchId); gpsWatchId = null; }
            } catch (_) { window.__idleGps = false; }
        } else {
            reg.forEach(e => { if (e.native === null) arm(e); });
            try {
                if (window.__idleGps) {
                    window.__idleGps = false;
                    if (typeof gpsWatchId !== 'undefined' && gpsWatchId === null && typeof toggleOfflineGPS === 'function') toggleOfflineGPS();
                }
            } catch (_) { }
        }
    });
})();

// GPS auto-off: switches the GPS watch off ONLY when ALL are true for 15 minutes: page visible, no touch/key,
// the position has not moved (stationary), no command/stakeout/collection active, and Follow is not on.
// A moving surveyor, an active command, follow mode, or track-mode auto-record never gets switched off. Distances are metres (UTM grid). Off-switch: Settings > Permissions & Notifications.
(function () {
    const LIMIT = 15 * 60 * 1000;
    let last = Date.now(), moved = Date.now(), ax = null, an = null;
    const touch = () => { last = Date.now(); };
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(t => document.addEventListener(t, touch, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = Date.now(); moved = Date.now(); } });
    setInterval(() => {
        try {
            const now = Date.now();
            const on = typeof gpsWatchId !== 'undefined' && gpsWatchId !== null;
            if (!on) { ax = null; moved = now; return; }
            const p = (typeof liveGpsPos !== 'undefined') ? liveGpsPos : null;
            if (p && Number.isFinite(p.e) && Number.isFinite(p.n)) {
                const tol = Math.max(10, 2 * (p.acc || 0));
                if (ax === null || Math.hypot(p.e - ax, p.n - an) > tol) { ax = p.e; an = p.n; moved = now; }
            } else { moved = now; }                       // no fix yet: still acquiring, never switch off
            if (document.hidden || now - last < LIMIT || now - moved < LIMIT) return;
            if (localStorage.getItem('sc_gps_autooff') === '0') return;
            if (typeof activeTool !== 'undefined' && activeTool !== 'pan' && activeTool !== 'select') { last = now; return; }
            if (typeof followGps !== 'undefined' && followGps) return;
            if (typeof window.SC_gpsGetOpts === 'function' && (window.SC_gpsGetOpts() || {}).autoSec > 0) return;   // track-mode auto-record is on: never switch off
            toggleOfflineGPS();
            if (window.SC_notify) SC_notify.show('GPS turned off / \u062a\u0645 \u0625\u064a\u0642\u0627\u0641 GPS', 'Stationary and no touch for 15 min, stopped to save battery. Tap Locate to start again. / \u062b\u0627\u0628\u062a \u0628\u062f\u0648\u0646 \u0644\u0645\u0633 15 \u062f\u0642\u064a\u0642\u0629\u060c \u062a\u0645 \u0627\u0644\u0625\u064a\u0642\u0627\u0641 \u0644\u062a\u0648\u0641\u064a\u0631 \u0627\u0644\u0628\u0637\u0627\u0631\u064a\u0629.', 'info');
            last = now;
        } catch (_) { }
    }, 30000);
})();

// ===== js/verses.js =====
// SurveyCAD Pro - SPLASH MESSAGES: curated Quran verses and hadith, each with its own written source (v3693).
// Arabic (Uthmani, api.alquran.cloud) + English (Saheeh Intl / hadith-api). Entry: [type, arabic, english, source]. A different one each open.
window.SC_VERSES = [
/* v3693 (owner's order, 22/12): the splash list is now a curated set on love, mercy, peace, affection, good and work.
   Every entry carries its own source: Quran = surah:ayah, Arabic from api.alquran.cloud (quran-uthmani), English from
   Saheeh International. Hadith = book + number + grade, stated on the comment line above each entry, so any of them can
   be removed in a minute. Nothing weak or fabricated is included. */
// Quran 3:31 - حب
["Q", "قُلْ إِن كُنتُمْ تُحِبُّونَ ٱللَّهَ فَٱتَّبِعُونِى يُحْبِبْكُمُ ٱللَّهُ وَيَغْفِرْ لَكُمْ ذُنُوبَكُمْ ۗ وَٱللَّهُ غَفُورٌۭ رَّحِيمٌۭ",
 "Say: If you love Allah, then follow me, and Allah will love you and forgive you your sins; Allah is Forgiving, Merciful.",
 "Quran 3:31"],
// Quran 21:107 - رحمة
["Q", "وَمَآ أَرْسَلْنَٰكَ إِلَّا رَحْمَةًۭ لِّلْعَٰلَمِينَ",
 "We sent you only as a mercy to all the worlds.",
 "Quran 21:107"],
// Quran 39:53 - رحمة
["Q", "۞ قُلْ يَٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا ۚ إِنَّهُۥ هُوَ ٱلْغَفُورُ ٱلرَّحِيمُ",
 "Say: O My servants who have gone beyond bounds against themselves, do not despair of the mercy of Allah; indeed Allah forgives all sins; indeed He is the Forgiving, the Merciful.",
 "Quran 39:53"],
// Quran 30:21 - مودة
["Q", "وَمِنْ ءَايَٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًۭا لِّتَسْكُنُوٓا۟ إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةًۭ وَرَحْمَةً ۚ إِنَّ فِى ذَٰلِكَ لَءَايَٰتٍۢ لِّقَوْمٍۢ يَتَفَكَّرُونَ",
 "And among His signs is that He created for you, from among yourselves, mates, so that you may find rest in them; and He placed affection and mercy between you; in that are signs for a people who reflect.",
 "Quran 30:21"],
// Quran 8:61 - سلام
["Q", "۞ وَإِن جَنَحُوا۟ لِلسَّلْمِ فَٱجْنَحْ لَهَا وَتَوَكَّلْ عَلَى ٱللَّهِ ۚ إِنَّهُۥ هُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ",
 "And if they lean towards peace, lean towards it as well, and put your trust in Allah; He is the All-Hearing, the All-Knowing.",
 "Quran 8:61"],
// Quran 25:63 - سلام
["Q", "وَعِبَادُ ٱلرَّحْمَٰنِ ٱلَّذِينَ يَمْشُونَ عَلَى ٱلْأَرْضِ هَوْنًۭا وَإِذَا خَاطَبَهُمُ ٱلْجَٰهِلُونَ قَالُوا۟ سَلَٰمًۭا",
 "And the servants of the Most Merciful are those who walk the earth in humility, and when the ignorant address them, they say: \"Peace.\"",
 "Quran 25:63"],
// Quran 41:34 - خير
["Q", "وَلَا تَسْتَوِى ٱلْحَسَنَةُ وَلَا ٱلسَّيِّئَةُ ۚ ٱدْفَعْ بِٱلَّتِى هِىَ أَحْسَنُ فَإِذَا ٱلَّذِى بَيْنَكَ وَبَيْنَهُۥ عَدَٰوَةٌۭ كَأَنَّهُۥ وَلِىٌّ حَمِيمٌۭ",
 "The good deed and the evil deed are not equal; repel with what is better, and then the one between whom and you there is enmity will be as if he were a devoted friend.",
 "Quran 41:34"],
// Quran 9:105 - عمل
["Q", "وَقُلِ ٱعْمَلُوا۟ فَسَيَرَى ٱللَّهُ عَمَلَكُمْ وَرَسُولُهُۥ وَٱلْمُؤْمِنُونَ ۖ وَسَتُرَدُّونَ إِلَىٰ عَٰلِمِ ٱلْغَيْبِ وَٱلشَّهَٰدَةِ فَيُنَبِّئُكُم بِمَا كُنتُمْ تَعْمَلُونَ",
 "And say: Work, for Allah will see your deeds, and so will His Messenger and the believers; and you will be returned to the Knower of the unseen and the seen, and He will inform you of what you used to do.",
 "Quran 9:105"],
// hadith (حب) - Bukhari 13 - Sahih (also Muslim 45)
["H", "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
 "None of you believes until he wishes for his brother what he wishes for himself.",
 "Bukhari 13 - Sahih (also Muslim 45)"],
// hadith (رحمة) - Bukhari 5997 - Sahih (also Muslim 2319)
["H", "مَنْ لَا يَرْحَمُ لَا يُرْحَمُ",
 "Whoever shows no mercy is shown no mercy.",
 "Bukhari 5997 - Sahih (also Muslim 2319)"],
// hadith (سلام) - Bukhari 10 - Sahih
["H", "الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ",
 "The Muslim is the one from whose tongue and hand the Muslims are safe.",
 "Bukhari 10 - Sahih"],
// hadith (خير / عمل) - Tirmidhi 1956 - hasan sahih (graded by Tirmidhi)
["H", "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ",
 "Your smiling in your brother's face is charity for you.",
 "Tirmidhi 1956 - hasan gharib (Tirmidhi); sahih (Albani)"]
];
(function () {
    var L = window.SC_VERSES, sp = document.getElementById('scSplash'); if (!sp || !L.length || !(window.SC_FLAGS && window.SC_FLAGS.religiousText)) return;
    var i = 0; try { var ss = sessionStorage.getItem('SC_verseNow'); if (ss !== null) { i = parseInt(ss, 10) % L.length; } else { var last = parseInt(localStorage.getItem('SC_verseIdx'), 10); i = isNaN(last) ? 0 : (last + 1) % L.length; localStorage.setItem('SC_verseIdx', String(i)); sessionStorage.setItem('SC_verseNow', String(i)); } } catch (e) {}
    var hint = document.getElementById('scSplHint') || sp.lastElementChild;
    var v = L[i], d = document.createElement('div'); d.id = 'scVerse';
    d.style.cssText = 'margin:0 18px 8px;width:calc(100% - 36px);max-width:560px;text-align:center;overflow:hidden;min-height:0;flex:0 1 auto;box-sizing:border-box;';
    var isQ = v[0] === 'Q'; // Quran text, like the basmala, is shown in the Quran-style naskh; a hadith is shown in a plain font (owner's rule)
    var AF = isQ ? "'SC Ruqaa','SC Naskh','Noto Naskh Arabic','Amiri','Traditional Arabic',serif" : "'SC SansAr','Noto Sans Arabic',system-ui,sans-serif";
    var a = document.createElement('div'); a.dir = 'rtl';
    /* v3795 (owner 23 Dec 23:18: '28: Arabic right, English left, beside it'): the hadith header is one row - English on the left,
       Arabic on the right, on the same line. Text, size and colour of the two halves are the ones the Arabic half already had. */
    if (!isQ) { var pre = document.createElement('div'); pre.dir = 'ltr'; pre.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:.72em;opacity:.85;margin-bottom:.35em;';
        var preEn = document.createElement('span'); preEn.dir = 'ltr'; preEn.textContent = 'Hadith of the Prophet Muhammad \uFDFA';
        var preAr = document.createElement('span'); preAr.dir = 'rtl'; preAr.textContent = '\u062D\u062F\u064A\u062B \u0639\u0646 \u0627\u0644\u0631\u0633\u0648\u0644 \u0645\u062D\u0645\u062F \uFDFA';
        pre.appendChild(preEn); pre.appendChild(preAr); a.appendChild(pre); }
    a.appendChild(document.createTextNode(v[1]));
    a.style.cssText = "font-family:" + AF + ";line-height:1.9;color:#e6c36a;";
    var sep = document.createElement('div'); sep.style.cssText = 'height:1px;width:46px;background:#3a4650;margin:10px auto;';
    var e = document.createElement('div'); e.textContent = v[2]; e.dir = 'ltr';
    e.style.cssText = isQ
        ? "font-family:Georgia,'Times New Roman','Noto Serif',serif;font-style:italic;line-height:1.5;color:#bfe3dc;"
        : "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.45;color:#bfe3dc;";
    var r = document.createElement('div'); r.textContent = v[3]; r.dir = 'ltr';
    r.style.cssText = "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:11px;color:#8fa8a3;margin-top:6px;letter-spacing:.3px;";
    d.appendChild(a); d.appendChild(sep); d.appendChild(e); d.appendChild(r);
    /* v3795 (owner 23 Dec 23:18: 'drop the whole text 50 px'): 50 px of padding inside the block's own top edge. The block keeps its place; the words move down exactly 50 px and nothing above them moves. */
    /* v3795 (owner 23 Dec 23:18: 'drop the whole text 50 px'; Main 00:32: the BLOCK moves, not its inside): the whole block is
       shifted down 50 px as one unit - position:relative + top does not touch layout, so the block's height and the gaps between
       the hadith line, the verse, the translation and the source stay exactly as v3794 has them. Inline !important because the
       stylesheet pins this element's box with !important rules. */
    d.style.setProperty('position', 'relative', 'important');
    d.style.setProperty('top', '50px', 'important'); // Arabic + English (owner's order); a slightly smaller font than before, auto-fit still shrinks long entries
    function fit() {
        d.style.maxHeight = 'none';
        var abs = getComputedStyle(d).position === 'absolute'; // landscape: the verse is a side panel next to the centered icon group
        if (!abs) {
            d.style.marginTop = '0px';
            var midEl = document.getElementById('scSplMid'); // the centered icon group is out of flow: keep the verse below it
            var topEl = document.getElementById('scSplTop');
            var place = function (gap) { // icon group sits one gap under the basmala box, the verse one gap under the icon group
                if (!midEl || !topEl) return;
                var mh = midEl.offsetHeight; midEl.style.top = Math.round(topEl.getBoundingClientRect().bottom + gap + mh / 2) + 'px';
                d.style.marginTop = '0px';
                var nd = midEl.getBoundingClientRect().bottom + gap - d.getBoundingClientRect().top;
                if (nd > 0) d.style.marginTop = Math.round(nd) + 'px';
            };
            place(18); d.__place = place;
        }
        var avail = abs ? Math.round(window.innerHeight * 0.86) : Math.max(80, (hint ? hint.getBoundingClientRect().top : window.innerHeight) - d.getBoundingClientRect().top - 10);
        var fs = 15;
        for (; fs >= 11; fs--) { a.style.fontSize = fs + 'px'; e.style.fontSize = Math.max(10, Math.round(fs * 0.6)) + 'px'; d.style.maxHeight = avail + 'px'; if (d.scrollHeight <= avail + 1) break; }
        /* v3635 (Main 22/12 02:01): on 320x568 the box was clamped to 53 px while the verse needed 255, so the text was cut
           by 202 px. When the smallest size still does not fit, the box now keeps its width and takes its own height as a
           min-height instead of a fixed clamp, and the splash scrolls. On 411/480/600 the loop already fits, so nothing
           here runs and every measured number stays exactly as it was. */
        if (d.scrollHeight > avail + 1) {
            d.style.minHeight = (Math.ceil(d.scrollHeight) + 2) + 'px';
            d.style.maxHeight = 'none';
            if (sp && getComputedStyle(sp).overflowY === 'hidden') { sp.style.overflowY = 'auto'; sp.style.webkitOverflowScrolling = 'touch'; }
        }
        if (!abs && d.__place && document.getElementById('scSplTop') && document.getElementById('scSplMid')) { // (splash already removed: skip) spread the leftover height evenly so no gap is big (14 to 48 px)
            var hr = hint ? hint.getBoundingClientRect().top : window.innerHeight, tb = document.getElementById('scSplTop').getBoundingClientRect().bottom, mh2 = document.getElementById('scSplMid').offsetHeight;
            var gap = Math.max(14, Math.min(48, Math.floor((hr - 10 - tb - mh2 - d.scrollHeight) / 3)));
            d.__place(gap);
        }
    }
    /* v3795 (owner 23 Dec 23:18: 'drop the whole text 50 px'): the block is moved down by exactly 50 px with a transform, so the
       measured fit above still sees the same box and nothing shrinks or re-flows - only the drawn position moves. */
    sp.insertBefore(d, hint); fit(); window.addEventListener('orientationchange', function(){setTimeout(fit,200)}); setTimeout(fit, 300); setTimeout(fit, 900); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); window.addEventListener('resize', fit);
    if (hint) { hint.style.visibility = 'hidden'; setTimeout(function () { hint.style.visibility = 'visible'; }, 5000); }
})();

// ===== js/hershey.js =====
// Hershey Roman Simplex (public domain, EMS/Hershey Text tables). Glyph box: x 0..2*adv, cap top y=1, baseline y=22 (21 units = text height).
window.SC_HER = (function () {
    const D = {"0":["M9,1 L6,2 4,5 3,10 3,13 4,18 6,21 9,22 11,22 14,21 16,18 17,13 17,10 16,5 14,2 11,1 9,1",10],"1":["M6,5 L8,4 11,1 11,22",10],"2":["M4,6 L4,5 5,3 6,2 8,1 12,1 14,2 15,3 16,5 16,7 15,9 13,12 3,22 17,22",10],"3":["M5,1 L16,1 10,9 13,9 15,10 16,11 17,14 17,16 16,19 14,21 11,22 8,22 5,21 4,20 3,18",10],"4":["M13,1 L3,15 18,15 M13,1 L13,22",10],"5":["M15,1 L5,1 4,10 5,9 8,8 11,8 14,9 16,11 17,14 17,16 16,19 14,21 11,22 8,22 5,21 4,20 3,18",10],"6":["M16,4 L15,2 12,1 10,1 7,2 5,5 4,10 4,15 5,19 7,21 10,22 11,22 14,21 16,19 17,16 17,15 16,12 14,10 11,9 10,9 7,10 5,12 4,15",10],"7":["M17,1 L7,22 M3,1 L17,1",10],"8":["M8,1 L5,2 4,4 4,6 5,8 7,9 11,10 14,11 16,13 17,15 17,18 16,20 15,21 12,22 8,22 5,21 4,20 3,18 3,15 4,13 6,11 9,10 13,9 15,8 16,6 16,4 15,2 12,1 8,1",10],"9":["M16,8 L15,11 13,13 10,14 9,14 6,13 4,11 3,8 3,7 4,4 6,2 9,1 10,1 13,2 15,4 16,8 16,13 15,18 13,21 10,22 8,22 5,21 4,19",10],"!":["M5,1 L5,15 M5,20 L4,21 5,22 6,21 5,20",5],"\"":["M4,1 L4,8 M12,1 L12,8",8],"#":["M11,-3 L4,29 M17,-3 L10,29 M4,10 L18,10 M3,16 L17,16",11],"$":["M8,-3 L8,26 M12,-3 L12,26 M17,4 L15,2 12,1 8,1 5,2 3,4 3,6 4,8 5,9 7,10 13,12 15,13 16,14 17,16 17,19 15,21 12,22 8,22 5,21 3,19",10],"%":["M21,1 L3,22 M8,1 L10,3 10,5 9,7 7,8 5,8 3,6 3,4 4,2 6,1 8,1 10,2 13,3 16,3 19,2 21,1 M17,15 L15,16 14,18 14,20 16,22 18,22 20,21 21,19 21,17 19,15 17,15",12],"&":["M23,10 L23,9 22,8 21,8 20,9 19,11 17,16 15,19 13,21 11,22 7,22 5,21 4,20 3,18 3,16 4,14 5,13 12,9 13,8 14,6 14,4 13,2 11,1 9,2 8,4 8,6 9,9 11,12 16,19 18,21 20,22 22,22 23,21 23,20",13],"'":["M5,3 L4,2 5,1 6,2 6,4 5,6 4,7",5],"(":["M11,-3 L9,-1 7,2 5,6 4,11 4,15 5,20 7,24 9,27 11,29",7],")":["M3,-3 L5,-1 7,2 9,6 10,11 10,15 9,20 7,24 5,27 3,29",7],"*":["M8,7 L8,19 M3,10 L13,16 M13,10 L3,16",8],"+":["M13,4 L13,22 M4,13 L22,13",13],",":["M5,18 L4,19 3,18 4,17 5,18 5,20 3,22",4],"-":["M4,13 L22,13",13],".":["M4,17 L3,18 4,19 5,18 4,17",4],"/":["M20,-3 L2,29",11],":":["M4,10 L3,11 4,12 5,11 4,10 M4,17 L3,18 4,19 5,18 4,17",4],";":["M4,10 L3,11 4,12 5,11 4,10 M5,18 L4,19 3,18 4,17 5,18 5,20 3,22",4],"<":["M20,4 L4,13 20,22",12],"=":["M4,10 L22,10 M4,16 L22,16",13],">":["M4,4 L20,13 4,22",12],"?":["M3,6 L3,5 4,3 5,2 7,1 11,1 13,2 14,3 15,5 15,7 14,9 13,10 9,12 9,15 M9,20 L8,21 9,22 10,21 9,20",9],"@":["M18,9 L17,7 15,6 12,6 10,7 9,8 8,11 8,14 9,16 11,17 14,17 16,16 17,14 M12,6 L10,8 9,11 9,14 10,16 11,17 M18,6 L17,14 17,16 19,17 21,17 23,15 24,12 24,10 23,7 22,5 20,3 18,2 15,1 12,1 9,2 7,3 5,5 4,7 3,10 3,13 4,16 5,18 7,20 9,21 12,22 15,22 18,21 20,20 21,19 M19,6 L18,14 18,16 19,17",14],"A":["M9,1 L1,22 M9,1 L17,22 M4,15 L14,15",9],"B":["M4,1 L4,22 M4,1 L13,1 16,2 17,3 18,5 18,7 17,9 16,10 13,11 M4,11 L13,11 16,12 17,13 18,15 18,18 17,20 16,21 13,22 4,22",10],"C":["M18,6 L17,4 15,2 13,1 9,1 7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17",11],"D":["M4,1 L4,22 M4,1 L11,1 14,2 16,4 17,6 18,9 18,14 17,17 16,19 14,21 11,22 4,22",10],"E":["M4,1 L4,22 M4,1 L17,1 M4,11 L12,11 M4,22 L17,22",9],"F":["M4,1 L4,22 M4,1 L17,1 M4,11 L12,11",8],"G":["M18,6 L17,4 15,2 13,1 9,1 7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 18,14 M13,14 L18,14",11],"H":["M4,1 L4,22 M18,1 L18,22 M4,11 L18,11",11],"I":["M4,1 L4,22",4],"J":["M12,1 L12,17 11,20 10,21 8,22 6,22 4,21 3,20 2,17 2,15",8],"K":["M4,1 L4,22 M18,1 L4,15 M9,10 L18,22",10],"L":["M4,1 L4,22 M4,22 L16,22",7],"M":["M4,1 L4,22 M4,1 L12,22 M20,1 L12,22 M20,1 L20,22",12],"N":["M4,1 L4,22 M4,1 L18,22 M18,1 L18,22",11],"O":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1",11],"P":["M4,1 L4,22 M4,1 L13,1 16,2 17,3 18,5 18,8 17,10 16,11 13,12 4,12",10],"Q":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1 M12,18 L18,24",11],"R":["M4,1 L4,22 M4,1 L13,1 16,2 17,3 18,5 18,7 17,9 16,10 13,11 4,11 M11,11 L18,22",10],"S":["M17,4 L15,2 12,1 8,1 5,2 3,4 3,6 4,8 5,9 7,10 13,12 15,13 16,14 17,16 17,19 15,21 12,22 8,22 5,21 3,19",10],"T":["M8,1 L8,22 M1,1 L15,1",8],"U":["M4,1 L4,16 5,19 7,21 10,22 12,22 15,21 17,19 18,16 18,1",11],"V":["M1,1 L9,22 M17,1 L9,22",9],"W":["M2,1 L7,22 M12,1 L7,22 M12,1 L17,22 M22,1 L17,22",12],"X":["M3,1 L17,22 M17,1 L3,22",10],"Y":["M1,1 L9,11 9,22 M17,1 L9,11",9],"Z":["M17,1 L3,22 M3,1 L17,1 M3,22 L17,22",10],"[":["M4,-3 L4,29 M5,-3 L5,29 M4,-3 L11,-3 M4,29 L11,29",7],"\\":["M0,1 L14,25",7],"]":["M9,-3 L9,29 M10,-3 L10,29 M3,-3 L10,-3 M3,29 L10,29",7],"^":["M8,-1 L0,13 M8,-1 L16,13",8],"_":["M0,29 L18,29",9],"`":["M5,6 L3,8 3,10 4,11 5,10 4,9 3,10",4],"a":["M15,8 L15,22 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"b":["M4,1 L4,22 M4,11 L6,9 8,8 11,8 13,9 15,11 16,14 16,16 15,19 13,21 11,22 8,22 6,21 4,19",9],"c":["M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",9],"d":["M15,1 L15,22 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"e":["M3,14 L15,14 15,12 14,10 13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",9],"f":["M10,1 L8,1 6,2 5,5 5,22 M2,8 L9,8",7],"g":["M15,8 L15,24 14,27 13,28 11,29 8,29 6,28 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"h":["M4,1 L4,22 M4,12 L7,9 9,8 12,8 14,9 15,12 15,22",10],"i":["M3,1 L4,2 5,1 4,0 3,1 M4,8 L4,22",4],"j":["M5,1 L6,2 7,1 6,0 5,1 M6,8 L6,25 5,28 3,29 1,29",5],"k":["M4,1 L4,22 M14,8 L4,18 M8,14 L15,22",8],"l":["M4,1 L4,22",4],"m":["M4,8 L4,22 M4,12 L7,9 9,8 12,8 14,9 15,12 15,22 M15,12 L18,9 20,8 23,8 25,9 26,12 26,22",15],"n":["M4,8 L4,22 M4,12 L7,9 9,8 12,8 14,9 15,12 15,22",10],"o":["M8,8 L6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19 16,16 16,14 15,11 13,9 11,8 8,8",10],"p":["M4,8 L4,29 M4,11 L6,9 8,8 11,8 13,9 15,11 16,14 16,16 15,19 13,21 11,22 8,22 6,21 4,19",9],"q":["M15,8 L15,29 M15,11 L13,9 11,8 8,8 6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19",10],"r":["M4,8 L4,22 M4,14 L5,11 7,9 9,8 12,8",6],"s":["M14,11 L13,9 10,8 7,8 4,9 3,11 4,13 6,14 11,15 13,16 14,18 14,19 13,21 10,22 7,22 4,21 3,19",9],"t":["M5,1 L5,18 6,21 8,22 10,22 M2,8 L9,8",7],"u":["M4,8 L4,18 5,21 7,22 10,22 12,21 15,18 M15,8 L15,22",10],"v":["M2,8 L8,22 M14,8 L8,22",8],"w":["M3,8 L7,22 M11,8 L7,22 M11,8 L15,22 M19,8 L15,22",11],"x":["M3,8 L14,22 M14,8 L3,22",9],"y":["M2,8 L8,22 M14,8 L8,22 6,26 4,28 2,29 1,29",8],"z":["M14,8 L3,22 M3,8 L14,8 M3,22 L14,22",9],"{":["M9,-3 L7,-2 6,-1 5,1 5,3 6,5 7,6 8,8 8,10 6,12 M7,-2 L6,0 6,2 7,4 8,5 9,7 9,9 8,11 4,13 8,15 9,17 9,19 8,21 7,22 6,24 6,26 7,28 M6,14 L8,16 8,18 7,20 6,21 5,23 5,25 6,27 7,28 9,29",7],"|":["M4,-3 L4,29",4],"}":["M5,-3 L7,-2 8,-1 9,1 9,3 8,5 7,6 6,8 6,10 8,12 M7,-2 L8,0 8,2 7,4 6,5 5,7 5,9 6,11 10,13 6,15 5,17 5,19 6,21 7,22 8,24 8,26 7,28 M8,14 L6,16 6,18 7,20 8,21 9,23 9,25 8,27 7,28 5,29",7],"~":["M3,16 L3,14 4,11 6,10 8,10 10,11 14,14 16,15 18,15 20,14 21,12 M3,14 L4,12 6,11 8,11 10,12 14,15 16,16 18,16 20,15 21,12 21,10",12],"°":["M9,1 L12,2 13,5 12,8 9,9 6,8 5,5 6,2 9,1",7],"±":["M10,5 L10,15 M5,10 L15,10 M5,19 L15,19",10],"Ø":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1 M2,22 L18,1",11],"⌀":["M9,1 L7,2 5,4 4,6 3,9 3,14 4,17 5,19 7,21 9,22 13,22 15,21 17,19 18,17 19,14 19,9 18,6 17,4 15,2 13,1 9,1 M2,22 L18,1",11],"ø":["M8,8 L6,9 4,11 3,14 3,16 4,19 6,21 8,22 11,22 13,21 15,19 16,16 16,14 15,11 13,9 11,8 8,8 M3,22 L15,8",10]," ":["",6]};
    const cache = {};
    function parse(ch) { if (cache[ch]) return cache[ch]; const g = D[ch]; if (!g) return null; const segs = []; let cur = null; (g[0].match(/[ML]|-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) || []).forEach(t => { if (t === "M") { cur = []; segs.push(cur); } else if (t !== "L") { const p = t.split(","); if (cur) cur.push(+p[0], +p[1]); } }); return cache[ch] = { s: segs, a: g[1] * 2 }; }
    return {
        ok: txt => { for (const c of txt) if (!D[c]) return false; return true; },
        width: (txt, px) => { let w = 0; for (const c of txt) w += parse(c).a; return w * px / 21; },
        draw: (ctx, txt, x, y, px, lw, col) => {
            const k = px / 21; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); let ox = x;
            for (const c of txt) { const g = parse(c); g.s.forEach(s => { for (let i = 0; i < s.length; i += 2) { const px_ = ox + s[i] * k, py_ = y - (22 - s[i + 1]) * k; if (i) ctx.lineTo(px_, py_); else ctx.moveTo(px_, py_); } if (s.length === 2) ctx.lineTo(ox + s[0] * k + 0.01, y - (22 - s[1]) * k); }); ox += g.a * k; }
            ctx.stroke(); ctx.restore();
        }
    };
})();

// ===== js/core.js =====
const canvas = document.getElementById('cadCanvas');
let ctx = canvas.getContext('2d'); // v3825: swappable, so a paint can run on a hidden canvas in slices
const coordDisplay = document.getElementById('coordDisplay');
const snapStatus = document.getElementById('snapStatus');
const cmdPrompt = document.getElementById('cmdPrompt');
const btnFinish = document.getElementById('btnFinish');
const btnCancel = document.getElementById('btnCancel');

let width = 0, height = 0;
let offsetX = 0, offsetY = 0;
let scale = 10;
let PRECISION = 3;
// Every measure in the app is in metres. A unit declared by a file header or an old save is remembered but never applied:
// the numbers are used exactly as stored (no scaling), and the user is told once.
(function () {
    let declared = '', told = '';
    try { Object.defineProperty(window, 'SC_dwgUnit', { configurable: true, get: function () { return ''; }, set: function (v) {
        declared = (typeof v === 'string') ? v : '';
        if (declared && declared !== 'meter' && declared !== told) { told = declared; setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file says its unit is {unit}. JannahCAD shows every measure in metres and uses the numbers exactly as stored (nothing was scaled).', { unit: declared }), 9000); } catch (_) {} }, 1500); }
    } }); } catch (_) {}
    window.SC_declaredUnit = function () { return declared; };
    // v256: the unit a file declares, for labelling the file and for the DXF header only.
    // SC_dwgUnit itself stays '' on purpose: measure_cogo.js scUnitF() and formats.js paper scale multiply by it,
    // so returning it here would rescale measured areas and distances (mm would divide them by 1000).
    window.SC_unitOf = function () { return declared || ''; };
})();
// v274 (Main 15:15): ONE tolerance helper for every float comparison. A caller passes the magnitude that
// produced the value, so the tolerance scales with it instead of a bare > or a magic number per site.
// REL is relative to that magnitude; ABS is only a floor for a scale that came out at or near zero.
window.SC_tol = (function () {
    const REL = 1e-10, ABS = 1e-12;
    // absolute tolerances, named once: metres for POINT/VERTEX/TINY, a squared length for LEN2,
    // a determinant for DET, and a unitless curve parameter for PARAM
    const M = { POINT: 1e-9, VERTEX: 1e-6, DET: 1e-8, TINY: 1e-12, LEN2: 1e-10, LEN2_COGO: 1e-8, LEN: 1e-8, PARAM: 1e-5, CROSS: 1e-10, MICRO: 1e-6, ANG: 1e-9, CROSS9: 1e-9 };
    function eps(scale) { const s = Math.abs(scale || 0); return Math.max(ABS, REL * s); }
    return {
        REL: REL, ABS: ABS, M: M, eps: eps,
        zero: function (v, scale) { return Math.abs(v) <= eps(scale); },                        // v is indistinguishable from 0
        eq: function (a, b, scale) { return Math.abs(a - b) <= eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        gt: function (a, b, scale) { return (a - b) > eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        lt: function (a, b, scale) { return (b - a) > eps(scale == null ? Math.max(Math.abs(a), Math.abs(b)) : scale); },
        len2Zero: function (l2, l) { return l2 <= eps(l * l); },                                // a squared length judged against the length
        // an absolute tolerance is already the threshold, so these compare against it directly
        below: function (v, tol) { return v < tol; },
        above: function (v, tol) { return v > tol; }
    };
})();
// v257: ONE place that decides how a text is justified. Screen, SVG, PNG and PDF all read this and nothing else.
// ha/va come from the importer (DXF 72/73). anchor === 'mid' is kept only as a fallback for the labels this app
// generates itself (measure/area/id), which set anchor and no ha/va.
window.SC_textAlign = function (ent) {
    const ha = ent ? (ent.ha || (ent.anchor === 'mid' ? 'center' : '')) : '';
    const va = ent ? (ent.va || (ent.anchor === 'mid' ? 'middle' : '')) : '';
    // DXF 72: 0 left, 1 centre, 2 right.  DXF 73: 0 baseline, 1 bottom, 2 middle, 3 top.
    // vf is measured in line heights: +1 = the point is at the top of the text, -1 = at its bottom, 0.5 = middle, 0 = baseline.
    const hf = (ha === 'center' || ha === 'middle' || ha === 1) ? 0.5 : ((ha === 'right' || ha === 'end' || ha === 2) ? 1 : 0);
    const vf = (va === 'middle' || va === 'center' || va === 2) ? 0.5 : ((va === 'top' || va === 3) ? 1 : ((va === 'bottom' || va === 1) ? -1 : 0));
    return { hf: hf, vf: vf, h: hf === 0.5 ? 'center' : (hf === 1 ? 'right' : 'left'), v: vf === 0.5 ? 'middle' : (vf === 1 ? 'top' : (vf === -1 ? 'bottom' : 'baseline')) };
};
const FINGER_OFFSET_Y = 42;
// Tools that pick an existing shape act on the finger itself; point-placing tools keep the crosshair above the finger.
window.SC_FINGER_PICK = { areaBound: 1, areaMulti: 1, areaSub: 1, offset: 1, offArea: 1, offInterval: 1, divide: 1, soLineSta: 1 }; // v266: Delete / Trim / Extend / Modify now aim with the same visible crosshair as Select
function scFingerOff() { return 0; /* v3490: a tap lands exactly where the finger lands. The old 42 px lift moved the pick far from the touch on any zoomed-out board. */ }

let entities = new Array();
let idTags = new Array();
let undoStack = new Array();
let redoStack = new Array();
let showLabels = true;
// Text & annotation engine (additive). 'auto' = world-unit text height that
// scales with zoom (readability-clamped); 'fixed' = legacy constant pixels.
let txtMode = 'auto';
let txtHeightM = 2.0;      // world-unit height (m) for labels & text in auto mode
let txtDeclutter = true;   // skip colliding labels; priority: text > leader > point

let layers = new Map();
// v286 (Mando 01:53): layer "0" exists from the start as the current layer, like AutoCAD. New items go on it.
layers.set('0', { color: '#8b949e', visible: true, locked: false });
layers.set('POINTS', { color: '#ffd54f', visible: true, locked: false });
layers.set('LINES', { color: '#58a6ff', visible: true, locked: false });
layers.set('DESIGN', { color: '#3fb950', visible: true, locked: false });
let activeLayer = 'POINTS';

/* v3591 (Main 17:36): the master switch was false while every mode read true, so the panel showed all modes ticked and
   nothing ever snapped - b1.js:1158 returned before the search. The master now follows the modes it governs: with a mode on,
   snapping runs. The Auto-Snap switch still turns everything off in one tap. */
let snapConfig = { enabled: true, node: true, end: true, mid: true, cen: true, int: true, quad: true, per: true, tan: true, near: false };

let activeTool = 'pan';
let stepPoints = new Array();
let cursorWorld = { e: 0, n: 0, z: 0 };
let activeSnap = null;
let showCrosshair = false;
let isDragging = false;
let lastTouchX = 0, lastTouchY = 0;
let initialPinchDist = null;
let initialScale = scale;
let toolHandlers = new Map();
let modalHandlers = new Map();

function resizeCanvas() {
    /* v3627 (Mando 21:51 «إيقاف التدوير نهائي»): while the phone is held sideways the board keeps its portrait size - the
       layout is frozen behind the portrait-only layer, so nothing is re-laid out or clipped. Back in portrait everything runs. */
    if (window.SC_portraitFreeze && innerWidth > innerHeight) return;
    /* v3718 (owner 22 Dec: the board 'shivers' 3-6 px under a moving finger): on a phone the URL bar collapses and
       re-appears while a finger drags, so innerHeight changes 100+ times inside one gesture; each real height change
       rebuilt the backing store AND moved the view centre (offsetY / height), which shifted the whole picture. A resize
       that lands while a finger is down is remembered and applied once, after the gesture, so nothing moves mid-drag. */
    if (window.__scTouchDown || window.__scDrag) { window.__scResizePend = 1; return; }
    // v127: crisp text on high-density phones: backing store = CSS size x dpr (max 2), drawing code keeps using CSS pixels
    window.SC_dpr = Math.min(2, window.devicePixelRatio || 1); // v3504: back to the 2x cap - the owner's order is speed first, and drawing at 2.625 made the board 1.72x the pixels for 7-9 fewer pan frames.
    /* v3528 (owner 20 Dec: 'every touch on the board and everything shakes'): the label-fit guard in b5 dispatches a
       resize event whenever it sees a rebuilt node, and a resize here reset canvas.width/height - which throws the whole
       backing store away and repaints from nothing, on a plain touch. A resize that changes no pixel now does nothing. */
    { const _w = Math.round(window.innerWidth * window.SC_dpr), _h = Math.round(window.innerHeight * window.SC_dpr);
      if (canvas.width === _w && canvas.height === _h && window.__scSized) return; window.__scSized = 1; }
    canvas.width = Math.round(window.innerWidth * window.SC_dpr); canvas.height = Math.round(window.innerHeight * window.SC_dpr);
    /* v3436 EXPERIMENT: while a finger is moving, the board is drawn at one device pixel per CSS pixel; the full-resolution
       canvas comes back 250 ms after the last move, with a full redraw. Nothing about the settled picture changes. */
    (function () {
        var full = window.SC_dpr || 1, t = 0, low = false;
        /* v3442: the low-resolution pass used to resize the canvas on the first touch, and the browser's reallocation of the
           backing store cost a 166 ms frame at the start of every gesture (JS was 1 ms of it). The canvas keeps its size and
           the frame budget is won in the cull threshold instead: while a finger is down the LOD list is cut at 1.5 px of
           screen size instead of 0.7 px, which draws fewer items without touching the settled picture. */
        function goLow() { if (low || full <= 1) return; low = true; window.__scTouchDown = 1; window.__scMotionAt = performance.now(); }
        function goHigh() { if (!low) return; low = false; }
        /* v3442: one flag for "a finger is down", used by the label-fit pass in b5 so it never runs inside a gesture */
        function down() { window.__scTouchDown = 1; }
        function up() { setTimeout(function () { window.__scTouchDown = 0; if (window.__scResizePend) { window.__scResizePend = 0; try { resizeCanvas(); } catch (e) { } } }, 300); }
        ['touchstart', 'pointerdown', 'mousedown'].forEach(function (e) { addEventListener(e, down, { passive: true, capture: true }); });
        ['touchend', 'touchcancel', 'pointerup', 'pointercancel', 'mouseup'].forEach(function (e) { addEventListener(e, up, { passive: true, capture: true }); });
        /* v3894 (26 Dec, measured on the 12.7 MB board): the coarse motion window is entered when the finger MOVES, not
           when it touches down. A press on a button changed no view, yet it dropped every item under 1.5 px for 400 ms and
           then paid a full redraw 430 ms later to put the same picture back - 255-292 ms of main-thread work per press.
           A press now draws one full-quality frame and nothing after it; a drag enters the window exactly as before. */
        ['touchmove', 'pointermove'].forEach(function (e) { addEventListener(e, function () { goLow(); window.__scMotionAt = performance.now(); }, { passive: true, capture: true }); });
        ['touchend', 'pointerup', 'touchcancel', 'pointercancel'].forEach(function (e) { addEventListener(e, function () { clearTimeout(t); t = setTimeout(goHigh, 250); }, { passive: true, capture: true }); });
    })();
    width = window.innerWidth; height = window.innerHeight;
    if (offsetX === 0 && offsetY === 0) {
        offsetX = width / 2;
        offsetY = height / 2;
    }
    render();
}
window.addEventListener('resize', resizeCanvas);

// Deep-zoom engine: coordinates are transformed RELATIVE TO THE VIEW CENTER.
// Identical math to offsetX + e*scale, but subtraction happens before scaling,
// so rendering and snapping keep full precision even at 1,000,000x zoom.
const MIN_SCALE = 1e-6, MAX_SCALE = 1e6;
function viewCenterE() { return (width / 2 - offsetX) / scale; }
function viewCenterN() { return (offsetY - height / 2) / scale; }
function worldToScreen(e, n) {
    return { x: width / 2 + (e - viewCenterE()) * scale, y: height / 2 - (n - viewCenterN()) * scale };
}

function screenToWorld(x, y) {
    return { e: viewCenterE() + (x - width / 2) / scale, n: viewCenterN() - (y - height / 2) / scale, z: undefined };
}

function updateLiveCoords(e, n, z) {
    // Z: CAD-honest. A snapped point shows its real Z. With no snap the readout shows "--" (AutoCAD has no elevation under a free cursor in a 2D view), never a fake 0.000.
    const zTxt = (typeof z === 'number' && isFinite(z)) ? z.toFixed(3) : '--';
    const full = `E: ${e.toFixed(PRECISION)} | N: ${n.toFixed(PRECISION)} | Z: ${zTxt}`;
    coordDisplay.dataset.full = full; // copy always gets the full text
    // v274: on phones <=340 px wide the readout drops the separators and puts Z on a second line (same numbers, same digits)
    /* v3463: this runs on every cursor move and on the idle tick; writing the same string again is a style mutation with
       nothing on screen changing. Same text, no write - and no layout read, because the string is kept on the element. */
    const _ct = (window.innerWidth <= 340) ? `E${e.toFixed(PRECISION)} N${n.toFixed(PRECISION)}\nZ${zTxt}` : full;
    if (coordDisplay.__ct !== _ct) { coordDisplay.__ct = _ct; coordDisplay.innerText = _ct; }
    { const L = _ct.length; if (coordDisplay.__fl !== L) { coordDisplay.__fl = L; window.SC_fitCoord(); } }
}

// v274: the readout size: largest size (CSS size down to 8px) at which the whole text is inside its box
window.SC_fitCoord = function (keep) {
    /* v3420: one owner. The v3386 layout engine owns the readout's font-size and padding (it is what the board shows:
       20 px high, 11 px text). This function used to fight it every pass - padding 0 4px 0 0 against 0, and a
       12.98 -> 10.75 -> 10.00 px cascade against 11 px - which made the readout grow and shrink continuously.
       It no longer writes anything. */
    return;
    const c = document.getElementById('coordDisplay'); if (!c) return;
    // v274 (Main 17:12): ONE owner, ONE starting point. The base size is read from the CSS once and stored; every fit starts
    // from it, so the same text in the same box always ends at the same size. Before, the fit started from whatever size the
    // element happened to carry (9.5 px right after a text update, 9.25 px after a reflow) and the readout flickered at 268 px.
    if (!c.dataset.scBaseF) {
        const _s = c.style.fontSize; c.style.removeProperty('font-size');
        c.dataset.scBaseF = (parseFloat(getComputedStyle(c).fontSize) || 11).toFixed(2);
        if (_s) c.style.fontSize = _s;
    }
    const _base = parseFloat(c.dataset.scBaseF) || 11;
    // v274 (Main 17:12): ONE owner for the readout's padding as well. sketchlayout wrote padding:0 on every layout apply and
    // quickrow wrote padding-right 4/36 px, so the text box flipped 146 <-> 150 px at 268 and 166 <-> 202 px at 320-390:
    // that flipped the fitted size (9 <-> 9.25) and slid the whole readout 18 px sideways. The reserve is decided here, once.
    const _pr = c.clientWidth <= 300 ? 4 : 36;
    if (parseFloat(c.style.paddingRight) !== _pr || parseFloat(c.style.paddingTop || 0) !== 0) c.style.setProperty('padding', '0 ' + _pr + 'px 0 0', 'important');
    const _pad = _pr;
    const _room = c.clientWidth - _pad;                  // the width the glyphs may use, padding excluded
    // v274 (Main 17:12): the size is COMPUTED from the width of the text itself and verified the same way.
    // Why not scrollWidth: this box is flex-centred with overflow hidden, so a centred overflow reports clientWidth (never
    // shows the clip) and a reading taken in the same task as a size change comes back stale (152 px for a 145 px text).
    // A text Range, read after a forced reflow, is exact and repeatable: measured 5/5 identical at every size on 240, 268,
    // 320 and 390. The font is monospace (ui-monospace / Menlo / Consolas), so width is proportional to size:
    // size = base x room / text, on a 0.25 px grid with 1 px of headroom. The result depends only on (box width, text),
    // so the readout settles once and then holds still while the numbers change.
    const _rg = document.createRange();
    const _tw = () => { void c.offsetWidth; try { _rg.selectNodeContents(c); return _rg.getBoundingClientRect().width; } catch (e) { return 0; } };
    c.style.setProperty('font-size', _base.toFixed(2) + 'px', 'important');
    let f = _base;
    if (_room > 8) {
        const _w0 = _tw();
        if (_w0 > _room - 0.5) {                          // the CSS size does not hold the whole number
            f = Math.max(8, Math.min(_base, Math.floor(((_base * (_room - 1)) / _w0) * 4) / 4));
            c.style.setProperty('font-size', f.toFixed(2) + 'px', 'important');
            let _w = _tw();
            while (_w > _room - 0.5 && f > 8) { f = Math.max(8, f - 0.25); c.style.setProperty('font-size', f.toFixed(2) + 'px', 'important'); _w = _tw(); }
        }
    }
    // v274 (Main 13:50): at the 8 px floor a value that still does not fit is never cut: tighten the letter spacing instead (down to -0.6 px)
    if (_room > 8 && _tw() > _room - 0.5) { let ls = parseFloat(getComputedStyle(c).letterSpacing); if (isNaN(ls)) ls = 0; while (_tw() > _room - 0.5 && ls > -0.6) { ls -= 0.1; c.style.setProperty('letter-spacing', ls.toFixed(2) + 'px', 'important'); } }
};
// v274 (Main 17:11): the size is recomputed from the CSS base on every tick, never from the size it happens to have now.
// The old keep=true call only ever shrank, so a text update that removed the inline size left 9.5 px for one reading and the
// next tick shrank it to 9.25 - the readout flickered between two sizes at 268 px.
setInterval(() => { try { window.SC_fitCoord(); } catch (e) { } }, 1000);
document.addEventListener('DOMContentLoaded', () => { // other layout code rewrites this element's style: re-fit whenever it does
    const c = document.getElementById('coordDisplay'); if (!c) return; let t = null;
    try { let busy = false; const mo = new MutationObserver(() => { if (busy) return; busy = true; try { window.SC_fitCoord(true); } catch (e) { } try { mo.takeRecords(); } catch (e) { } busy = false; }); /* v274: fit in the same task as the change (no 30 ms window where the old size shows) */ mo.observe(c, { attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true }); } catch (e) { }
}); // late layout / font load can widen the text after the first fit
window.addEventListener('resize', () => setTimeout(window.SC_fitCoord, 100));
function copyCoords() {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(coordDisplay.dataset.full || coordDisplay.innerText);
        cmdPrompt.innerText = 'COPIED: ' + (coordDisplay.dataset.full || coordDisplay.innerText);
    }
}

function saveHistory() {
    try { window.__entRev = (window.__entRev || 0) + 1; } catch (_) {}
    try { window.__scDirtySinceOpen = 1; } catch (_) { }   /* v4117: the device cache is only written after a real edit */ // v3757: the cached fit box is keyed on this
    /* v4083 (Main 08:09: the new line was recorded and never drawn, and «إعادة رسم» showed the same frame as before the
       drawing). The command-blit cache (js/b1.js v3922) is a copy of the CANVAS stamped with the item count at the time
       the copy is taken, not at the time the frame was drawn - so a recache that lands after a commit stamped the OLD
       picture with the NEW count, and every later frame blitted that stale picture back. Any edit invalidates the stamp:
       the next command frame then draws the board instead of blitting. Nothing about the picture changes otherwise. */
    try { window.__scCmdBlit = null; } catch (_) { }
    /* v3491: a snapshot no longer serialises the whole board. It keeps the entity LIST (a 25k-element array copy costs
       0.3 ms instead of 733 ms of JSON) and the objects are copied only when one is actually modified (SC_cow) or when
       the snapshot is restored. Same undo behaviour, a fraction of the cost. */
    undoStack.push({ __h: 2, e: entities.slice(), t: idTags.slice(), ids: (window.SC_ensureIdsState ? window.SC_ensureIdsState(entities) : null) });
    SC_capHist(undoStack);
    redoStack = new Array();
    try { if (window.SC_autodraftTick) window.SC_autodraftTick(); } catch (_) {}
}
/* copy-on-write: before an entity is modified in place, make sure the newest snapshot does not share that object. */
/* v3992 (Main 00:31): the copy-on-write clone used to be JSON.parse(JSON.stringify(ent)) for EVERY snapshot that still
   shares the object (up to 50) plus one for the damage rect - hundreds of deep serialisations per command (measured 12.4%
   of a Move). This is the same copy without the round trip: a new object, a new array for every array field, and a new
   object for every plain-object field. The entity shapes here are flat (points, p1/p2, center, hatch), so one level is the
   whole structure - the result is structurally identical to the JSON round trip, which is what the undo steps rely on. */
function _scCloneEnt(o) {
    if (!o || typeof o !== 'object') return o;
    const c = {};
    for (const k in o) {
        const v = o[k];
        if (v === null || typeof v !== 'object') { c[k] = v; }
        else if (Array.isArray(v)) { c[k] = v.map(q => (q && typeof q === 'object') ? (Array.isArray(q) ? q.slice() : Object.assign({}, q)) : q); }
        else { c[k] = Object.assign({}, v); }
    }
    return c;
}

window.SC_cow = function (i) {
    try {
        const cur = entities[i];
        try { (window.__scDirtyEnt || (window.__scDirtyEnt = new Set())).add(i); } catch (_) { }   /* v3993: the pick grid moves this item's box, it does not rebuild */
        try { if (cur && window.SC_hatchBump) window.SC_hatchBump(cur); } catch (_) { }   // v3549: about to change in place
        try { if (window.SC_bbOf) { const bb = SC_bbOf(cur); if (bb) { (window.__scDmg || (window.__scDmg = [])).push({ idx: i, before: _scCloneEnt(cur) }); if (window.__scDmg.length > 2000) window.__scDmg.shift(); } } } catch (_) { }
        for (const st of [undoStack, redoStack]) {
            for (let k = st.length - 1; k >= 0; k--) {
                const sn = st[k];
                if (sn && sn.__h === 2 && sn.e && sn.e[i] === cur) sn.e[i] = _scCloneEnt(cur);
            }
        }
    } catch (_) { }
};
// Undo memory cap: at most 50 steps AND about 30 million characters of snapshots in total; the newest step is always kept.
function SC_capHist(st) {
    while (st.length > 50) st.shift();
    let tot = 0; for (let i = 0; i < st.length; i++) { const x = st[i]; tot += (typeof x === 'string') ? x.length : ((x && x.e) ? x.e.length * 40 : 0); }
    let cut = false; while (st.length > 1 && tot > 30000000) { const x = st[0]; tot -= (typeof x === 'string') ? x.length : ((x && x.e) ? x.e.length * 40 : 0); st.shift(); cut = true; }
    if (cut && st.length <= 3 && !(window.SC_undoWarnAt && Date.now() - window.SC_undoWarnAt < 60000)) { window.SC_undoWarnAt = Date.now(); try { if (window.SC_toast) window.SC_toast(window.SC_tv('UNDO LIMITED: this board is very large, so only the last {n} step(s) can be undone.', { n: st.length }), 7000); } catch (_) {} }
}

function restoreSnap(s) {
    // v3491: a shallow snapshot is deep-copied on restore, so the restored objects are never shared with a later step
    const o = (typeof s === 'string') ? JSON.parse(s) : s;
    /* v4070 (Main 07:23, measured: after REDO the count was 51807 and the canvas still showed the empty board - canvas
       checksum identical to the blank frame). An undo/redo replaces the whole list, but the frame shortcuts in b4.js
       still held the damage list of the PREVIOUS undo (__scDmgRestore, up to 2000 rects) and the append snapshot
       (__scSnapEnts) of the frame before it, so redo was drawn as a clipped repair of a few rectangles instead of a
       frame. A restore now drops both and bumps the entity revision, so the next frame is a normal full render - the
       same path "الكل" / "إعادة رسم" take. Nothing about the drawing changes. */
    try {
        window.__scDmgRestore = null; window.__scSnapEnts = null; window.__scDmg = null;
        window.__entRev = (window.__entRev || 0) + 1;
    } catch (_) { }
    /* v3495: an undo/redo is a small change to a few entities, so the entities that differ between the current list and
       the restored one are recorded here; the damage-rect path repairs only their rectangles instead of the whole board. */
    try {
        const old = entities, next = (o && o.__h === 2) ? o.e : null;
        if (next && Array.isArray(next)) {
            const rec = [], n = Math.max(old.length, next.length);
            for (let i = 0; i < n; i++) { if (old[i] !== next[i]) { rec.push([old[i] || null, next[i] || null]); if (rec.length > 2000) break; } }
            if (rec.length) window.__scDmgRestore = rec;
        }
    } catch (_) { }
    if (o && o.__h === 2) { entities = o.e; idTags = o.t || new Array(); }
    else if (o && o.__h === 1) { entities = o.e; idTags = o.t || new Array(); }
    else { entities = o; }
    /* v4122 (speed, undo/redo path only): the id state of a board is a pure function of its entity list, so it travels with
       the snapshot (saveHistory / undo / redo capture it) and is put back here instead of walking all 51,806 entities again
       after every undo/redo - that walk was 145 ms of a 150 ms restore at x8, and it found nothing to change.
       Install refuses (and the normal full pass runs, exactly as before) when the state was not taken from this very list
       or when any entity still lacks an id, so no id can be created, changed or recycled differently than before. */
    try {
        const _st = (o && o.ids) ? o.ids : null;
        let _ok = false;
        if (_st && window.SC_ensureIdsInstall) _ok = window.SC_ensureIdsInstall(_st, entities);
        if (!_ok && window.SC_ensureIdsAdopt && entities && entities.length) {
            let _all = true;
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && (e.id == null || e.id === '')) { _all = false; break; } }
            if (_all) window.SC_ensureIdsAdopt(entities);
        }
    } catch (_) { }
}

function undo() {
    /* v4078 (Main 08:00, measured: an undo press in the first moments of a file opening could undo the import itself and
       leave 0 items). While a file is opening the board is being replaced, so there is no step to undo - the press does
       nothing and says so. The history is reset when the open finishes (js/b4.js), so nothing is lost. */
    if (window.__scOpening) { window.__scHistNoop = 1; return; }
    if (undoStack.length === 0) return;
    redoStack.push({ __h: 2, e: entities.slice(), t: idTags.slice(), ids: (window.SC_ensureIdsState ? window.SC_ensureIdsState(entities) : null) }); SC_capHist(redoStack);
    restoreSnap(undoStack.pop());
    /* v4072 (Main 07:32): the frame must come back in this same press - see the forced-full-frame branch in js/b4.js. */
    try { window.__scForceFull = 1; } catch (_) { }
    render();
}

function redo() {
    if (window.__scOpening) { window.__scHistNoop = 1; return; }
    if (redoStack.length === 0) { /* v3745: nothing to redo must say so in Arabic, never the English command name */
        try { if (typeof cmdPrompt !== 'undefined' && cmdPrompt) cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? '\u0644\u0627 \u062a\u0648\u062c\u062f \u062e\u0637\u0648\u0629 \u0644\u0644\u0625\u0639\u0627\u062f\u0629' : 'Nothing to redo'; } catch (e) { }
        return;
    }
    undoStack.push({ __h: 2, e: entities.slice(), t: idTags.slice(), ids: (window.SC_ensureIdsState ? window.SC_ensureIdsState(entities) : null) }); SC_capHist(undoStack);
    restoreSnap(redoStack.pop());
    try { window.__scForceFull = 1; } catch (_) { }
    render();
}

// A different drawing was opened / created / imported: its history starts empty,
// so Undo can never bring back items of another drawing.
function SC_resetHistory() {
    undoStack = new Array(); redoStack = new Array();
    if (typeof refreshUndoChipGlobal === 'function') refreshUndoChipGlobal();
}
window.SC_resetHistory = SC_resetHistory;
// =========================================================================
// [END CORE PART 1]
// =========================================================================
function segsOfEntity(ent) { /* v3506: the same segments getAllSegments would produce for this one entity */
    const segs = new Array();
    if (!ent) return segs;
    const lay = layers.get(ent.layer); if (lay && !lay.visible) return segs;
    if (ent.type === 'line' || ent.type === 'leader') segs.push({ p1: ent.p1, p2: ent.p2, ent: ent });
    else if (ent.type === 'pline' || ent.type === 'rect') { const a2 = ent.pts || []; for (let i = 0; i < a2.length - 1; i++) segs.push({ p1: a2[i], p2: a2[i + 1], ent: ent }); if (ent.closed && a2.length > 2) segs.push({ p1: a2[a2.length - 1], p2: a2[0], ent: ent }); }
    return segs;
}
/* v3965: on a small drawing this ran on EVERY snap and rebuilt the whole list: qa-poly400.dxf is 400 polylines
   = 80,000 segments, 12.7 ms of a 15.1 ms snap call. The list only changes when the drawing or a layer changes,
   so it is kept and rebuilt on a new entities array, a new length, or a board version bump (every mutation and
   every layer visibility change bumps it). The segment objects hold the entities' own point objects, so a move
   or a rotate of an existing item is seen by the cached list without a rebuild. */
let _scSegS = null;
function getAllSegments() {
    const _n = entities.length, _v = window.__scBoardVer || 0;
    if (_scSegS && _scSegS.arr === entities && _scSegS.len === _n && _scSegS.ver === _v) return _scSegS.segs;
    let segs = new Array();
    entities.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (ent.type === 'line' || ent.type === 'leader') {
            segs.push({ p1: ent.p1, p2: ent.p2, ent: ent });
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            for (let i = 0; i < ent.pts.length - 1; i++) {
                segs.push({ p1: ent.pts.at(i), p2: ent.pts.at(i + 1), ent: ent });
            }
            if (ent.closed && ent.pts.length > 2) {
                segs.push({ p1: ent.pts.at(ent.pts.length - 1), p2: ent.pts.at(0), ent: ent });
            }
        }
    });
    _scSegS = { arr: entities, len: _n, ver: _v, segs: segs };
    return segs;
}

function calcLineIntersection(a, b, c, d, extend) {
    const denom = (b.e - a.e) * (d.n - c.n) - (b.n - a.n) * (d.e - c.e);
    if (SC_tol.below(Math.abs(denom), SC_tol.M.CROSS)) return null;
    const t = ((c.e - a.e) * (d.n - c.n) - (c.n - a.n) * (d.e - c.e)) / denom;
    const u = ((c.e - a.e) * (b.n - a.n) - (c.n - a.n) * (b.e - a.e)) / denom;
    if (!extend && (t < 0 || t > 1 || u < 0 || u > 1)) return null;
    return {
        e: a.e + t * (b.e - a.e),
        n: a.n + t * (b.n - a.n),
        z: (a.z || 0) + t * ((b.z || 0) - (a.z || 0))
    };
}

try { document.addEventListener('touchstart', () => { window.__scTouchT = Date.now(); }, { capture: true, passive: true }); } catch (_) {}
/* v3718 (owner 21:53: 'رعشة في كل الكلام جوّه الأيقونات'): a finger on the board must not make the layout engine re-fit every
   label. While a touch or pointer is down the flag below is on, the label passes stand down, and one real resize is fired
   250 ms after the finger lifts so nothing is left stale. Nothing about any size, place, colour or word changes. */
try {
    var __scDragOn = function () { window.__scDrag = 1; };
    var __scDragOff = function () { setTimeout(function () { window.__scDrag = 0; if (window.__scFitPend) { window.__scFitPend = 0; try { window.dispatchEvent(new Event('resize')); } catch (_) { } } }, 250); };
    document.addEventListener('touchstart', __scDragOn, { capture: true, passive: true });
    document.addEventListener('pointerdown', __scDragOn, { capture: true, passive: true });
    document.addEventListener('touchend', __scDragOff, { capture: true, passive: true });
    document.addEventListener('touchcancel', __scDragOff, { capture: true, passive: true });
    document.addEventListener('pointerup', __scDragOff, { capture: true, passive: true });
    document.addEventListener('pointercancel', __scDragOff, { capture: true, passive: true });
} catch (_) { }
function SC_snapWarm() { /* v3506: build the snap grid while the board is idle, so the owner's first tap does not pay for it */
    try { if (typeof entities === 'undefined' || entities.length < 3001) return; const _sv = (typeof snapConfig !== 'undefined') ? snapConfig.enabled : null; if (typeof snapConfig !== 'undefined') snapConfig.enabled = true; try { findAutoSnap(-99999, -99999, true); } finally { if (typeof snapConfig !== 'undefined' && _sv !== null) snapConfig.enabled = _sv; } } catch (_) { }
}
function findAutoSnap(screenX, screenY, force) {
    if (!snapConfig.enabled) return null;
    // v95: big drawings - snap runs only while a command needs a point (AutoCAD-literal); idle pan / zoom / tap-select do no snap work. Grips pass force.
    if (!force && entities.length > 3000 && (activeTool === 'select' || activeTool === 'pan') && !window.SC_cmdWantsPoint) return null;
    window.SC_snapCalls = (window.SC_snapCalls || 0) + 1;
    let best = null;
    let minDist = window.SC_snapAperture || (activeTool === 'select' ? 45 : ((Date.now() - (window.__scTouchT || 0) < 4000) ? 28 : 12)); // A6: mouse / pen aperture 12 px (AutoCAD uses 10), a finger keeps 28 px;   // aperture px: v86 drawing tools 28 (was 45, a snap trapped small moves); select pick stays 45

    // Priority (v75): the nearest snap wins, but a precise snap (End, Node, Center, Intersection) beats a loose one
    // (Mid, Quadrant, Perpendicular, Tangent) that is less than 3px closer, and Nearest only wins when nothing else is in range.
    const LOOSE = { MID: 3, QUA: 3, PER: 3, TAN: 3 };
    const ap0 = minDist; let nea = null, neaD = ap0;
    const testPt = (e, n, z, kind, label) => {
        z = (typeof z === 'number' && isFinite(z)) ? z : undefined; // a real Z of 0.000 stays real; only truly missing Z stays missing
        const s = worldToScreen(e, n);
        if (kind === 'NEA') { const dn = Math.hypot(s.x - screenX, s.y - screenY); if (dn < neaD) { neaD = dn; nea = { e: e, n: n, z: z, type: kind, id: label || kind }; } return; }
        const d = Math.hypot(s.x - screenX, s.y - screenY) + (LOOSE[kind] || 0);
        if (d < minDist) {
            minDist = d;
            best = { e: e, n: n, z: z, type: kind, id: label || kind };
        }
    };

    if (snapConfig.node) {
        idTags.forEach(tag => testPt(tag.e, tag.n, tag.z, 'ID_NODE', tag.label));
    }

    let segs, SE = entities;
    if (entities.length > 3000) { // v95: big drawings - cached segment grid; only segments near the cursor can produce a snap (every snap point lies ON a segment)
        let sg = 0; for (let i = 0; i < entities.length; i += Math.ceil(entities.length / 64)) { const e = entities[i], q = e.p1 || (e.pts && e.pts[0]) || e.center || e; sg += (q.e || 0) + (q.n || 0); }
        for (const l of layers.values()) if (l.visible === false) sg += 1e-3;
        let c = window._scSegC;
        /* v3506: a command that APPENDS items (draw a line, a point...) used to invalidate this grid, so the very next tap
           rebuilt it over the whole drawing - 300-600 ms of snap work per command on 50,430 items. Growth now extends the
           existing grid with just the new segments; anything else (deletion, a new drawing, a segment outside the cached
           box) still rebuilds it exactly as before. */
        let _inc = false;
        /* v3507: a DELETION used to throw the whole grid away (235 ms on 50,430 items). When the drawing only got smaller and
           the items that remain are the same objects, the deleted items' segments are dropped from the cells instead. A
           sample check keeps this honest: if any sampled item is not one this grid has seen, it is a different drawing and
           the grid is rebuilt as before. */
        if (c && entities.length < c.len && Date.now() - c.t < 30000 && entities.length > 3000) {
            let _same = true; const _step = Math.max(1, Math.floor(entities.length / 200));
            for (let k = 0; k < entities.length && _same; k += _step) { const e3 = entities[k]; if (!e3) continue; let found = false; for (let q = 0; q < c.se.length; q++) if (c.se[q] === e3) { found = true; break; } if (!found) { const cells = c.cells; let hit = false; cells.forEach(arr => { if (hit) return; for (let z = 0; z < arr.length; z++) if (arr[z].ent === e3) { hit = true; break; } }); if (!hit) _same = false; } }
            if (_same) {
                const alive = new Set(entities);
                c.cells.forEach((arr, key) => { const keep = arr.filter(g => alive.has(g.ent)); if (keep.length !== arr.length) { if (keep.length) c.cells.set(key, keep); else c.cells.delete(key); } });
                c.se = c.se.filter(e4 => alive.has(e4));
                c.ents = entities; c.len = entities.length; c.sg = sg; c.t = Date.now(); c.circs = null;
                _inc = true;
            }
        }
        if (!_inc && c && c.ents === entities && entities.length > c.len && Date.now() - c.t < 30000) {
            _inc = true;
            for (let k = c.len; k < entities.length && _inc; k++) {
                const e2 = entities[k]; if (!e2) continue;
                if (e2.type === 'point' || e2.type === 'circle' || e2.type === 'arc' || e2.type === 'text') c.se.push(e2);
                const gs = segsOfEntity(e2);
                for (let q = 0; q < gs.length && _inc; q++) {
                    const g = gs[q];
                    const a0 = Math.floor((Math.min(g.p1.e, g.p2.e) - c.X0) / c.cw), a1 = Math.floor((Math.max(g.p1.e, g.p2.e) - c.X0) / c.cw), b0 = Math.floor((Math.min(g.p1.n, g.p2.n) - c.Y0) / c.ch), b1 = Math.floor((Math.max(g.p1.n, g.p2.n) - c.Y0) / c.ch);
                    if (a0 < -1 || b0 < -1 || a1 > 200 || b1 > 200) { _inc = false; break; }
                    if ((a1 - a0 + 1) * (b1 - b0 + 1) > 400) { (c.cells.get('L') || c.cells.set('L', []).get('L')).push(g); continue; }
                    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const key = a * 1000 + b; (c.cells.get(key) || c.cells.set(key, []).get(key)).push(g); }
                }
            }
            if (_inc) { c.len = entities.length; c.sg = sg; c.t = Date.now(); }
            else { try { window._scSegC = null; } catch (_) { } c = null; }
        }
        if (!_inc && !(c && c.ents === entities && c.len === entities.length && c.sg === sg && Date.now() - c.t < 30000)) { /* v3506: 1.5 s expired between two taps and rebuilt the whole grid - 30 s, and any content change still invalidates it through sg/len */
            const all = getAllSegments(); let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
            for (let k = 0; k < all.length; k++) { const g = all[k]; X0 = Math.min(X0, g.p1.e, g.p2.e); X1 = Math.max(X1, g.p1.e, g.p2.e); Y0 = Math.min(Y0, g.p1.n, g.p2.n); Y1 = Math.max(Y1, g.p1.n, g.p2.n); }
            const G = 200, cw = Math.max((X1 - X0) / G, 1e-9), ch = Math.max((Y1 - Y0) / G, 1e-9), cells = new Map();
            for (let k = 0; k < all.length; k++) { const g = all[k], a0 = Math.floor((Math.min(g.p1.e, g.p2.e) - X0) / cw), a1 = Math.floor((Math.max(g.p1.e, g.p2.e) - X0) / cw), b0 = Math.floor((Math.min(g.p1.n, g.p2.n) - Y0) / ch), b1 = Math.floor((Math.max(g.p1.n, g.p2.n) - Y0) / ch); if ((a1 - a0 + 1) * (b1 - b0 + 1) > 400) { (cells.get('L') || cells.set('L', []).get('L')).push(g); continue; } for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const key = a * 1000 + b; (cells.get(key) || cells.set(key, []).get(key)).push(g); } }
            c = window._scSegC = { se: entities.filter(e => e.type === 'point' || e.type === 'circle' || e.type === 'arc' || e.type === 'text'), ents: entities, len: entities.length, sg: sg, t: Date.now(), cells: cells, X0: X0, Y0: Y0, cw: cw, ch: ch };
        }
        SE = c.se;
        const c0 = screenToWorld(screenX, screenY), c1 = screenToWorld(screenX + minDist + 20, screenY), tol = Math.hypot(c1.e - c0.e, c1.n - c0.n);
        const a0 = Math.floor((c0.e - tol - c.X0) / c.cw), a1 = Math.floor((c0.e + tol - c.X0) / c.cw), b0 = Math.floor((c0.n - tol - c.Y0) / c.ch), b1 = Math.floor((c0.n + tol - c.Y0) / c.ch);
        const seen = new Set(); let cand = [];
        /* v4164 (QA, measured: 277 ms of every grip-drag move on the 51,807-item board): the caller used to replace the
           entities array to keep the edited item out of the snap search, which broke the segment-grid cache on every move
           and rebuilt it over the whole drawing. The edited item is named here instead, so the grid is built once. */
        const _skipE = window.__scSnapSkip || null;
        const add = arr => { if (arr) for (let k = 0; k < arr.length && cand.length < 60000; k++) { const _g = arr[k]; if (_skipE && _g && _g.ent === _skipE) continue; if (!seen.has(_g)) { seen.add(_g); cand.push(_g); } } };
        add(c.cells.get('L'));
        if ((a1 - a0 + 1) * (b1 - b0 + 1) <= 4000) { for (let a = Math.max(a0, -1); a <= a1; a++) for (let b = Math.max(b0, -1); b <= b1; b++) add(c.cells.get(a * 1000 + b)); }
        else c.cells.forEach((arr, key) => { if (key === 'L') return; const a = Math.round(key / 1000), b = key - a * 1000; if (a >= a0 - 1 && a <= a1 + 1 && b >= b0 - 1 && b <= b1 + 1) add(arr); });
        // keep the segments really near the cursor (point-to-segment distance), nearest first; in-session lines are never cut by insertion order
        const px = c0.e, py = c0.n, d2 = g => { const dx = g.p2.e - g.p1.e, dy = g.p2.n - g.p1.n, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - g.p1.e) * dx + (py - g.p1.n) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = g.p1.e + t * dx - px, fy = g.p1.n + t * dy - py; return fx * fx + fy * fy; };
        const tl2 = tol * tol; const sc2 = [];
        for (let k = 0; k < cand.length; k++) { const dd = d2(cand[k]); if (dd <= tl2) sc2.push([dd, cand[k]]); }
        sc2.sort((u, v) => u[0] - v[0]); segs = sc2.slice(0, 150).map(u => u[1]);
    } else {
        /* v3964: a small drawing can still be dense. qa-poly400.dxf is 400 polylines = 80,000 segments, and the whole
           list went to the intersection pass: the pair set blew past the engine limit ("Set maximum size exceeded"),
           the pass threw, and every snap after it (quadrant, nearest, perpendicular, tangent, circle intersections)
           was lost for that tap. A segment that cannot pass within the snap aperture of the cursor cannot produce an
           accepted END / MID / INTERSECT / NEAREST / PERPENDICULAR point, so the same near-cursor filter and the same
           150-nearest cap the big-drawing branch already uses are applied here too. */
        const _w0 = screenToWorld(screenX, screenY), _w1 = screenToWorld(screenX + minDist + 20, screenY);
        const _tol = Math.hypot(_w1.e - _w0.e, _w1.n - _w0.n), _tol2 = _tol * _tol, _cx = _w0.e, _cy = _w0.n;
        const _d2 = g => { const dx = g.p2.e - g.p1.e, dy = g.p2.n - g.p1.n, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((_cx - g.p1.e) * dx + (_cy - g.p1.n) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = g.p1.e + t * dx - _cx, fy = g.p1.n + t * dy - _cy; return fx * fx + fy * fy; };
        const _all = getAllSegments(), _near = [];
        for (let k = 0; k < _all.length; k++) { const dd = _d2(_all[k]); if (dd <= _tol2) _near.push([dd, _all[k]]); }
        _near.sort((u, v) => u[0] - v[0]);
        segs = _near.slice(0, 150).map(u => u[1]);
    }
    /* v3506: on a big drawing this loop used to project EVERY point/circle/arc/text to the screen (14,660 items on the
       50,430-item board) and take a square root for each - 220-240 ms per tap. Only items whose own snap point is inside
       the aperture box can possibly win, so the box is computed once in world units and the rest are skipped. */
    let _sbox = null;
    if (entities.length > 3000) { try { const _c0 = screenToWorld(screenX, screenY), _c1 = screenToWorld(screenX + minDist + 20, screenY); const _tol = Math.hypot(_c1.e - _c0.e, _c1.n - _c0.n); _sbox = { e0: _c0.e - _tol, e1: _c0.e + _tol, n0: _c0.n - _tol, n1: _c0.n + _tol }; } catch (_) { _sbox = null; } }
    /* v3994 (Main 00:42): every snap mode walked the whole SE list again and threw away the same out-of-aperture items each
       time (node, centre, quadrant, nearest, perpendicular, tangent = six full passes per tap). The same test is applied
       once here and every mode iterates the surviving list. The test is the identical expression the loops used, so the
       candidates, their order and every snap result are unchanged - the per-loop check is left in place and simply passes. */
    let _SEin = SE;
    if (_sbox) {
        _SEin = [];
        for (let _k = 0; _k < SE.length; _k++) {
            if (window.__scSnapSkip && SE[_k] === window.__scSnapSkip) continue;
            const _e = SE[_k];
            const _pt = (_e.type === 'circle' || _e.type === 'arc') ? _e.center : _e;
            const _ee = _pt && _pt.e, _nn = _pt && _pt.n;
            if (typeof _ee === 'number' && typeof _nn === 'number' && (_ee < _sbox.e0 || _ee > _sbox.e1 || _nn < _sbox.n0 || _nn > _sbox.n1)) continue;
            _SEin.push(_e);
        }
    }
    _SEin.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        if (_sbox) { const pt = (ent.type === 'circle' || ent.type === 'arc') ? ent.center : ent; const ee = pt && pt.e, nn = pt && pt.n; if (typeof ee === 'number' && typeof nn === 'number' && (ee < _sbox.e0 || ee > _sbox.e1 || nn < _sbox.n0 || nn > _sbox.n1)) return; }
        if (snapConfig.node && ent.type === 'point') testPt(ent.e, ent.n, ent.z, 'NODE', (typeof ent.id === 'string' && /^DWG\d+$/.test(ent.id)) ? '' : ent.id);
        if (snapConfig.cen && (ent.type === 'circle' || ent.type === 'arc')) testPt(ent.center.e, ent.center.n, ent.center.z, 'CEN', 'CENTER');
    });

    segs.forEach(s => {
        if (snapConfig.end) {
            testPt(s.p1.e, s.p1.n, s.p1.z, 'END', 'ENDPOINT');
            testPt(s.p2.e, s.p2.n, s.p2.z, 'END', 'ENDPOINT');
        }
        if (snapConfig.mid) {
            testPt((s.p1.e + s.p2.e) / 2, (s.p1.n + s.p2.n) / 2, (typeof s.p1.z === 'number' && isFinite(s.p1.z) && typeof s.p2.z === 'number' && isFinite(s.p2.z)) ? (s.p1.z + s.p2.z) / 2 : undefined, 'MID', 'MIDPOINT');
        }
    });

    if (snapConfig.int && segs.length > 1) {
        /* v3506: 150 near segments made 11,175 pair calls to calcLineIntersection on every tap (~800 ms of the 1 s the
           first snap after a change used to take). Two segments whose bounding boxes do not overlap cannot intersect, so
           they are rejected with four comparisons first. Every pair that can produce a point is still computed exactly as
           before - the result of the search is unchanged. */
        /* v3506: 150 near segments made 11,175 pair calls to calcLineIntersection on every tap (~830 ms of the ~1 s the
           first snap after a change took). An accepted intersection must lie within the aperture of the cursor, so the
           segments are bucketed into a small grid over that box and only pairs that share a cell are intersected: an
           intersection inside the box lies in some cell, and both its segments pass through that cell, so every pair that
           can produce an accepted point is still computed. The result of the search is unchanged. */
        const _sb = new Array(segs.length);
        let _bx0 = Infinity, _bx1 = -Infinity, _by0 = Infinity, _by1 = -Infinity;
        for (let i2 = 0; i2 < segs.length; i2++) { const g2 = segs[i2], a3 = g2.p1.e, b3 = g2.p2.e, c3 = g2.p1.n, d3 = g2.p2.n; const bb = { x0: a3 < b3 ? a3 : b3, x1: a3 < b3 ? b3 : a3, y0: c3 < d3 ? c3 : d3, y1: c3 < d3 ? d3 : c3 }; _sb[i2] = bb; if (bb.x0 < _bx0) _bx0 = bb.x0; if (bb.x1 > _bx1) _bx1 = bb.x1; if (bb.y0 < _by0) _by0 = bb.y0; if (bb.y1 > _by1) _by1 = bb.y1; }
        const _GN = 4, _gw = Math.max((_bx1 - _bx0) / _GN, 1e-9), _gh = Math.max((_by1 - _by0) / _GN, 1e-9), _gc = new Map();
        for (let i2 = 0; i2 < segs.length; i2++) {
            const bb = _sb[i2], a0 = Math.floor((bb.x0 - _bx0) / _gw), a1 = Math.floor((bb.x1 - _bx0) / _gw), b0 = Math.floor((bb.y0 - _by0) / _gh), b1 = Math.floor((bb.y1 - _by0) / _gh);
            for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k2 = a * 1000 + b; const arr = _gc.get(k2); if (arr) arr.push(i2); else _gc.set(k2, [i2]); }
        }
        const _done = new Set();
        _gc.forEach(arr => {
            for (let x = 0; x < arr.length; x++) for (let y = x + 1; y < arr.length; y++) {
                const i = arr[x] < arr[y] ? arr[x] : arr[y], j = arr[x] < arr[y] ? arr[y] : arr[x], k2 = i * 100000 + j;
                if (_done.has(k2)) continue; _done.add(k2);
                const inter = calcLineIntersection(segs[i].p1, segs[i].p2, segs[j].p1, segs[j].p2, false);
                if (inter) testPt(inter.e, inter.n, inter.z, 'INT', 'INTERSECT');
            }
        });
    }

    // --- Extended snap modes (GstarCAD/DWG FastView mobile guide 3.3.4) ---
    if (snapConfig.quad) {
        _SEin.forEach(ent => {
            const lay = layers.get(ent.layer);
            if (lay && !lay.visible) return;
            if (_sbox) { const _pt = (ent.type === 'circle' || ent.type === 'arc') ? ent.center : ent; const _ee = _pt && _pt.e, _nn = _pt && _pt.n; if (typeof _ee === 'number' && typeof _nn === 'number' && (_ee < _sbox.e0 || _ee > _sbox.e1 || _nn < _sbox.n0 || _nn > _sbox.n1)) return; }
            if ((ent.type === 'circle' || ent.type === 'arc') && ent.radius > 0) {
                const c = ent.center, r = ent.radius;
                testPt(c.e + r, c.n, c.z, 'QUA', 'QUADRANT');
                testPt(c.e - r, c.n, c.z, 'QUA', 'QUADRANT');
                testPt(c.e, c.n + r, c.z, 'QUA', 'QUADRANT');
                testPt(c.e, c.n - r, c.z, 'QUA', 'QUADRANT');
            }
        });
    }

    const refPt = (typeof stepPoints !== 'undefined' && stepPoints.length > 0) ? stepPoints.at(-1) : null;
    if (snapConfig.near || (snapConfig.per && refPt)) {
        const cur = screenToWorld(screenX, screenY);
        segs.forEach(s => {
            const dx = s.p2.e - s.p1.e, dy = s.p2.n - s.p1.n;
            const L2 = dx * dx + dy * dy;
            if (SC_tol.below(L2, SC_tol.M.TINY)) return;
            if (snapConfig.near) {
                let t = ((cur.e - s.p1.e) * dx + (cur.n - s.p1.n) * dy) / L2;
                t = Math.max(0, Math.min(1, t));
                testPt(s.p1.e + t * dx, s.p1.n + t * dy, (s.p1.z || 0) + t * ((s.p2.z || 0) - (s.p1.z || 0)), 'NEA', 'NEAREST');
            }
            if (snapConfig.per && refPt) {
                const t = ((refPt.e - s.p1.e) * dx + (refPt.n - s.p1.n) * dy) / L2;
                const fx = s.p1.e + t * dx, fy = s.p1.n + t * dy;
                if (SC_tol.above(t, 0) && SC_tol.below(t, 1) && SC_tol.above(Math.hypot(refPt.e - fx, refPt.n - fy), SC_tol.M.VERTEX)) {
                    testPt(fx, fy, refPt.z, 'PER', 'PERPENDIC');
                }
            }
        });
    }

    if (snapConfig.tan && refPt) {
        _SEin.forEach(ent => {
            const lay = layers.get(ent.layer);
            if (lay && !lay.visible) return;
            if (_sbox) { const _pt = (ent.type === 'circle' || ent.type === 'arc') ? ent.center : ent; const _ee = _pt && _pt.e, _nn = _pt && _pt.n; if (typeof _ee === 'number' && typeof _nn === 'number' && (_ee < _sbox.e0 || _ee > _sbox.e1 || _nn < _sbox.n0 || _nn > _sbox.n1)) return; }
            if ((ent.type === 'circle' || ent.type === 'arc') && ent.radius > 0) {
                const c = ent.center, r = ent.radius;
                const d = Math.hypot(refPt.e - c.e, refPt.n - c.n);
                if (!SC_tol.above(d, r + SC_tol.M.POINT)) return;
                const a = Math.atan2(refPt.n - c.n, refPt.e - c.e);
                const b = Math.acos(Math.min(1, r / d));
                testPt(c.e + r * Math.cos(a + b), c.n + r * Math.sin(a + b), c.z, 'TAN', 'TANGENT');
                testPt(c.e + r * Math.cos(a - b), c.n + r * Math.sin(a - b), c.z, 'TAN', 'TANGENT');
            }
        });
    }
    // --- v75 additions: arc end points, text insertion, circle/arc intersections and Nearest on circles ---
    _SEin.forEach(ent => {
        const lay = layers.get(ent.layer);
        if (lay && !lay.visible) return;
        /* v3506: same cheap reject as the other passes. An arc/circle is kept when its own radius reaches into the box. */
        if (_sbox) {
            if (ent.type === 'circle' || ent.type === 'arc') { const _c = ent.center || {}, _r = +ent.radius || 0; if ((_c.e + _r < _sbox.e0 || _c.e - _r > _sbox.e1) || (_c.n + _r < _sbox.n0 || _c.n - _r > _sbox.n1)) return; }
            else { const _e2 = ent.e, _n2 = ent.n; if (typeof _e2 === 'number' && typeof _n2 === 'number' && (_e2 < _sbox.e0 || _e2 > _sbox.e1 || _n2 < _sbox.n0 || _n2 > _sbox.n1)) return; }
        }
        if (snapConfig.end && ent.type === 'arc' && ent.radius > 0) {
            [ent.startAngle, ent.endAngle].forEach(a => testPt(ent.center.e + ent.radius * Math.cos(a), ent.center.n - ent.radius * Math.sin(a), ent.center.z, 'END', 'ENDPOINT'));
        }
        if (snapConfig.node && ent.type === 'text') testPt(ent.e, ent.n, ent.z, 'NODE', 'INSERT');
        if (snapConfig.near && (ent.type === 'circle') && ent.radius > 0) {
            const cur = screenToWorld(screenX, screenY), dx = cur.e - ent.center.e, dy = cur.n - ent.center.n, L = Math.hypot(dx, dy);
            if (SC_tol.above(L, SC_tol.M.POINT)) testPt(ent.center.e + dx / L * ent.radius, ent.center.n + dy / L * ent.radius, ent.center.z, 'NEA', 'NEAREST');
        }
    });
    if (snapConfig.int) {
        /* v3506: the circle list is kept with the grid cache instead of being filtered out of 14,660 items on every tap */
        let circs = (window._scSegC && window._scSegC.circs && window._scSegC.circsLen === SE.length) ? window._scSegC.circs : SE.filter(e => e.type === 'circle' && e.radius > 0 && !(layers.get(e.layer) && !layers.get(e.layer).visible));
        try { if (window._scSegC) { window._scSegC.circs = circs; window._scSegC.circsLen = SE.length; } } catch (_) { }
        /* v3506: the old test kept every circle whose CENTRE box reached the cursor, which on this board left hundreds of
           big circles and made the circle/segment loop 800 ms. An intersection point lies on the circle, so the circle's
           own ring has to pass within the aperture of the cursor - one hypot per circle, and typically 0-5 circles remain.
           Nothing that could produce an accepted point is dropped. */
        { const w = screenToWorld(screenX, screenY), w1 = screenToWorld(screenX + minDist + 20, screenY), tl = Math.hypot(w1.e - w.e, w1.n - w.n);
          circs = circs.filter(c => Math.abs(Math.hypot(c.center.e - w.e, c.center.n - w.n) - c.radius) <= tl + 1e-9); }
        circs.forEach(c => {
            segs.forEach(sg => { // segment / circle
                const dx = sg.p2.e - sg.p1.e, dy = sg.p2.n - sg.p1.n, fx = sg.p1.e - c.center.e, fy = sg.p1.n - c.center.n;
                const A = dx * dx + dy * dy; if (SC_tol.below(A, SC_tol.M.TINY)) return;
                const B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - c.radius * c.radius, D = B * B - 4 * A * C;
                if (D < 0) return;
                /* v3506: two roots computed inline - the array + forEach allocated on every segment/circle pair */
                const _sq = Math.sqrt(D), _t1 = (-B - _sq) / (2 * A), _t2 = (-B + _sq) / (2 * A);
                if (_t1 >= 0 && _t1 <= 1) testPt(sg.p1.e + _t1 * dx, sg.p1.n + _t1 * dy, 0, 'INT', 'INTERSECT');
                if (_t2 >= 0 && _t2 <= 1) testPt(sg.p1.e + _t2 * dx, sg.p1.n + _t2 * dy, 0, 'INT', 'INTERSECT');
            });
        });
        for (let i = 0; i < circs.length; i++) for (let j = i + 1; j < circs.length; j++) { // circle / circle
            const a = circs[i], b = circs[j], d = Math.hypot(b.center.e - a.center.e, b.center.n - a.center.n);
            if (SC_tol.below(d, SC_tol.M.POINT) || SC_tol.above(d, a.radius + b.radius) || SC_tol.below(d, Math.abs(a.radius - b.radius))) continue;
            const x = (d * d + a.radius * a.radius - b.radius * b.radius) / (2 * d), h = Math.sqrt(Math.max(0, a.radius * a.radius - x * x));
            const ux = (b.center.e - a.center.e) / d, uy = (b.center.n - a.center.n) / d, px = a.center.e + ux * x, py = a.center.n + uy * x;
            testPt(px - uy * h, py + ux * h, 0, 'INT', 'INTERSECT'); testPt(px + uy * h, py - ux * h, 0, 'INT', 'INTERSECT');
        }
    }
    return best || nea;
}

function drawPointSymbol(sx, sy, color) {
    // v158: AutoCAD PDMODE style: base (none/dot/plus/x/tick) + optional circle + optional square; PDSIZE relative/absolute; optional point colour
    let md = window.SC_pdMode || { b: 'x', c: 1, q: 0 };
    // v196: imported DWG points follow the DWG's own PDMODE/PDSIZE until the user saves his own Point Size setting (his setting wins)
    const dp = window.SC_dwgPd; let userSet = false; { const G = window.__scGen || 0, T = Date.now(); if (window.__scUsG === G && T - window.__scUsT < 300) userSet = window.__scUs; else { try { userSet = !!localStorage.getItem('sc_ptmode') || !!localStorage.getItem('sc_pdmode'); } catch (_) { } window.__scUs = userSet; window.__scUsG = G; window.__scUsT = T; } }
    const useDwg = dp && !userSet && window.SC_ptSizeMode !== 'abs' && window.SC_ptSizeMode !== 'screen';
    if (useDwg) { const lo = dp.mode & 7; md = { b: ['dot', 'none', 'plus', 'x', 'tick'][lo] || 'dot', c: (dp.mode & 32) ? 1 : 0, q: (dp.mode & 64) ? 1 : 0 }; }
    if (window.SC_ptColor) color = window.SC_ptColor;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = SC_LW(0.5); /* v3532: hairline stroke (the marker size is a separate order) */
    // v187: drawing content is in WORLD units. 'abs' = the size he typed; 'auto' (default) = size derived from the drawing extents (cached); 'screen' only when he chose it.
    let R;
    if (useDwg) { const ps = dp.size; R = ps > 0 ? Math.max(2, ps * scale / 2) : Math.max(2, (ps < 0 ? -ps : 5) / 100 * (canvas.clientHeight || 780) / 2); }
    else if (window.SC_ptSizeMode === 'screen') R = 4;
    else if (window.SC_ptSizeMode === 'abs') R = Math.max(1, (window.SC_ptAbs || 0.5) * scale / 2);
    else {
        const ck = window._scPtAuto;
        if (!ck || ck.n !== entities.length) {
            let x0 = 1e300, y0 = 1e300, x1 = -1e300, y1 = -1e300;
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e.type === 'point') { if (e.e < x0) x0 = e.e; if (e.e > x1) x1 = e.e; if (e.n < y0) y0 = e.n; if (e.n > y1) y1 = e.n; } }
            const d = (x1 > x0 || y1 > y0) ? Math.hypot(x1 - x0, y1 - y0) : 0;
            /* v3574 (owner 21 Dec, item 11, option b): the marker takes the board's own text height in DRAWING units, held
               inside 9..16 screen px at the zoom it is drawn at, so it looks like the rest of the drawing and still scales
               with the zoom afterwards. A board with no text falls back to its extent-based size. */
            const _bu = (function () { try { const H = {}; let b = 0, h = 0; for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.type === 'text' && e.h > 0) { const k = +e.h.toFixed(4); H[k] = (H[k] || 0) + 1; if (H[k] > b) { b = H[k]; h = k; } } } return h > 0 ? h : 0; } catch (e) { return 0; } })();
            const _raw = _bu > 0 ? _bu : (d > 0 ? Math.min(2, Math.max(0.05, d * 0.002)) : 0.5);
            const _want = Math.min(16, Math.max(9, _raw * (scale || 1)));
            window._scPtAuto = { n: entities.length, w: _want / (scale || 1) };
        }
        R = Math.max(2, window._scPtAuto.w * scale / 2); /* v3536 (owner: the point must take the drawing's own size, thin, 4-5 px across at fit): world units x zoom, floor 2 = 4 px across */
    }
    const X = R * 1.1;
    ctx.beginPath();
    if (md.b === 'dot') { ctx.arc(sx, sy, Math.max(1.5, R / 2.5), 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); }
    else if (md.b === 'plus') { ctx.moveTo(sx - X, sy); ctx.lineTo(sx + X, sy); ctx.moveTo(sx, sy - X); ctx.lineTo(sx, sy + X); }
    else if (md.b === 'x') { ctx.moveTo(sx - X, sy - X); ctx.lineTo(sx + X, sy + X); ctx.moveTo(sx + X, sy - X); ctx.lineTo(sx - X, sy + X); }
    else if (md.b === 'tick') { ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - X); }
    if (md.c) { ctx.moveTo(sx + R, sy); ctx.arc(sx, sy, R, 0, Math.PI * 2); }
    if (md.q) ctx.rect(sx - R, sy - R, R * 2, R * 2);
    ctx.stroke();
}

// Display-preference hooks (additive, opt-in via the settings drawer).
// SC_LW scales line weights; window.SC_grid = {on, color, bg} customizes grid/bg.
function SC_LW(w) { return w * (window.SC_lineScale || 1); }

function drawGrid() {
    ctx.setTransform(window.SC_dpr || 1, 0, 0, window.SC_dpr || 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const gpref = window.SC_grid || {};
    if (gpref.bg) { ctx.fillStyle = gpref.bg; ctx.fillRect(0, 0, width, height); }
    const gridCol = gpref.color || '#161b22';
    if (gpref.on === false) return;
    // Adaptive grid step (1-2-5 family): ~10-25 lines on screen at ANY zoom level
    const minPx = 40;
    let step = Math.pow(10, Math.floor(Math.log10(minPx / scale)));
    if (step * scale < minPx) step *= 2;
    if (step * scale < minPx) step *= 2.5;
    if (step * scale < minPx) step *= 2;

    const tl = screenToWorld(0, 0);
    const br = screenToWorld(width, height);
    const sE = Math.floor(tl.e / step) * step;
    const eE = Math.ceil(br.e / step) * step;
    const sN = Math.floor(br.n / step) * step;
    const eN = Math.ceil(tl.n / step) * step;

    ctx.lineWidth = 1;
    const gridOk = isFinite(sE) && isFinite(eE) && isFinite(sN) && isFinite(eN) && isFinite(step) && step > 0 && (eE - sE) / step < 2000 && (eN - sN) / step < 2000 && sE + step !== sE && sN + step !== sN; // absurd coordinates: skip the grid instead of looping forever
    for (let e = sE; gridOk && e <= eE; e += step) {
        const sx = worldToScreen(e, 0).x;
        ctx.strokeStyle = (Math.abs(e) < 1e-5) ? '#238636' : gridCol;
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, height); ctx.stroke();
    }
    for (let n = sN; gridOk && n <= eN; n += step) {
        const sy = worldToScreen(0, n).y;
        ctx.strokeStyle = (Math.abs(n) < 1e-5) ? '#da3633' : gridCol;
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(width, sy); ctx.stroke();
    }
    ctx.fillStyle = '#8b949e';
    ctx.font = '10px monospace';
    const stepTxt = (window.SC_dwgUnit && entities.length) ? (+step.toPrecision(3)) + ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] : step >= 1000 ? (step / 1000) + 'km' : step >= 1 ? step + 'm' : (step < 0.001 ? (step * 1e6).toFixed(0) + 'µm' : (step * 1000).toFixed(step < 0.01 ? 0 : 1) + 'mm');
    // v75: the notes live at the TOP-RIGHT of the drawing area (below the top bar), right-aligned, two lines
    let T0 = 104; try { const cd = document.getElementById('coordDisplay'); if (cd) { const r = (cd.closest('#scTopInfo, .status-bar, .top-info') || cd.parentElement).getBoundingClientRect(); if (r.bottom > 40 && r.bottom < 220) T0 = r.bottom; } } catch (e) {}
    window.SC_notesTop = T0;
    /* v3531 (owner 20 Dec: 'GRID and ZOOM must not disappear when the rows are hidden'): the notes were placed from the
       coordinates row, and hiding the bottom rows moved that row down by 134 px on 320 - the two words were still drawn,
       but 650 px down in a strip that reads as empty. The place is now kept: the first sane position for a given width is
       remembered and used from then on, and the fallback (no room beside the GPS button) draws at that same place instead
       of at height-70. Nothing else about the notes changes. */
    /* v3537 (owner 20 Dec, final rule): the GRID/ZOOM note is drawn every frame at the bottom-left of the VISIBLE drawing
       rect - the part of the canvas above the command bar, and above the ad band when one is present. The y is computed in
       this same frame from the live rects; no position is stored, so it cannot drift between row states or environments,
       and it always stays inside the visible board. */
    /* v3539 (owner 20 Dec: 'the words must not disappear' is not 'the words must follow the edge' - any move when the
       rows are hidden is a change of place): the note keeps ONE place, 12 px above the bottom stack of the drawing area,
       in both row states. The stack is the drawing-name row + the command bar (47 px together), measured live when they are
       on screen and taken as that same 47 px when they are hidden, so the y is identical before and after hiding. Nothing
       is stored between frames and the value is still recomputed every frame from the live rects. */
    let _noteY = Math.round(height - 12);
    try {
        const _el = (id) => { try { return document.getElementById(id); } catch (e) { return null; } };
        const _h = (e) => { if (!e) return 0; const r = e.getBoundingClientRect(); return r.height > 2 ? Math.round(r.height) : 0; };
        const _cmd = _el('scCmdBar'), _tabs = _el('scDwgTabs'), _ad = _el('scAdSlot');
        let _stack = 47; /* the drawing-name row + the command bar, with their borders, as they sit above the ad band */
        if (_tabs && _ad) { const _rt = _tabs.getBoundingClientRect(), _ra = _ad.getBoundingClientRect(); const _g = Math.round(_ra.top - _rt.top); if (_rt.height > 2 && _ra.height > 2 && _g > 20 && _g < 140) _stack = _g; }
        let _base = height;
        const _ar = _ad ? _ad.getBoundingClientRect() : null;
        if (_ar && _ar.height > 2 && _ar.top > 60) _base = _ar.top;
        _noteY = Math.round(_base - _stack - 12);
    } catch (e) { }
    ctx.textAlign = 'right';
    { // never let the GPS button cover the notes: shrink the font until the longest line ends right of the button
        const nx = window.SC_notesX || width - 8, zt = 'ZOOM x' + (function (v) { if (!(v > 0) || !isFinite(v)) return '0'; if (v >= 10) return v.toFixed(0); if (v >= 1) return v.toFixed(1); if (v >= 0.1) return v.toFixed(2); return String(Number(v.toPrecision(1))); })(scale), gt = 'GRID: ' + stepTxt;
        let gb = null; try { gb = document.getElementById('scFabGps'); gb = gb ? gb.getBoundingClientRect() : null; if (gb && !gb.width) gb = null; } catch (_) {}
        // v127: GRID / ZOOM centred in their own cell (between the GPS box and the right edge), vertically centred on the GPS box
        const cellL = gb && gb.top < T0 + 60 && gb.bottom > T0 - 20 ? gb.right + 3 : 0; let cellR = nx + 2; if (!cellL) { try { const pg = document.getElementById('scPropBtns'); if (pg && pg.getClientRects().length) cellR = Math.min(cellR, pg.getBoundingClientRect().left - 4); } catch (_) {} } const _u = 0; let cx, cw, fb = true; /* v3537: the note always sits at the bottom-left of the visible drawing rect */ { let cR = cellR; try { const pb = document.getElementById('scOrthoPill'); if (pb && pb.getClientRects().length && gb) { const r = pb.getBoundingClientRect(); if (r.bottom > gb.top && r.top < gb.bottom && r.right > cellL && r.left < cR) cR = r.left - 3; } } catch (_) {} cx = (cellL + cR) / 2; cw = cR - cellL - 4; cw = 9999; /* v3537: one place only - bottom-left - so the width no longer decides it */ } // v263 item 24: the ORTHO pill never covers GRID/ZOOM; when no room is left beside it, both lines move to the bottom-left, above the board tabs
        let px = 11; ctx.font = 'bold ' + px + 'px monospace';
        while (px > 6 && Math.max(ctx.measureText(zt).width, ctx.measureText(gt).width) > cw) { px -= 0.5; ctx.font = 'bold ' + px + 'px monospace'; }
        const cy = gb && cellL ? (gb.top + gb.bottom) / 2 : (T0 + 20);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let y0 = 0;
        // v283 (Main 01:55): in Arabic mode ONE line is drawn - the Arabic line replaces GRID/ZOOM, so two lines can
        // never sit on top of each other at the bottom-left.
        const _arM = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar');
        const _LRI = '\u2066', _PDI = '\u2069';
        // v283 (Main 02:04): each run is drawn on its own with its own direction, right to left, so the numbers
        // and the unit never jump to the wrong side of the Arabic word.
        const _arP = [
            { t: '\u0634\u0628\u0643\u064a\u0629:', d: 'rtl' },
            { t: gt.replace(/^GRID: /, ''), d: 'ltr' },
            { t: '\u00b7 \u0627\u0644\u062a\u0643\u0628\u064a\u0631', d: 'rtl' },
            { t: '\u00d7' + zt.replace(/^ZOOM x/, ''), d: 'ltr' }
        ];
        const _arGap = [4, 4, 4];
        const _arTxt = _arP[0].t + ' ' + _arP[1].t + '   ' + _arP[2].t + ' ' + _arP[3].t;
        const _arDraw = (x, y) => {
            const w = _arP.map(q => { ctx.direction = q.d; const v = ctx.measureText(q.t).width; return v; });
            let tot = 0; w.forEach((v, i) => { tot += v + (_arGap[i] || 0); });
            let xx = x;
            for (let i = _arP.length - 1; i >= 0; i--) { ctx.direction = _arP[i].d; ctx.textAlign = 'left'; ctx.fillText(_arP[i].t, xx, y); xx += w[i] + (_arGap[i] || 0); }
            ctx.direction = 'inherit';
            return tot;
        };
        if (_arM) { ctx.save(); ctx.font = 'bold ' + Math.max(8, px) + 'px "SC Naskh","Noto Naskh Arabic",serif'; }
        /* v3572 (owner 21 Dec, item 6): GRID/ZOOM is no longer painted on the board - it lives in the command line's own
           message row in place of the "Last Project Restored" text (module at the end of this file). Nothing else moves. */
        y0 = _noteY;
        /* v3572: nothing is painted on the board for GRID/ZOOM in either language - the command row owns it. */
        /* v3692 (owner 22/12 08:09: "أرقام الشبكية والزوم لا تعمل"): the numbers were published to window.__nd only inside the
           Arabic-font branch, so in the English interface __nd stayed null, the row's idle text could not be built, and the
           command row kept the PAN hint instead of the GRID/ZOOM numbers for ever (measured: __nd null, row = "PAN: drag to
           move the view..."). The numbers are published in both languages now; nothing else about the drawing changes. */
        window.__nd = { gt: gt, zt: zt, ar: _arTxt };
        if (_arM) { ctx.restore(); }

        ctx.textBaseline = 'alphabetic';
    }
    ctx.textAlign = 'left';
}

/* v3491: pan by moving the cached frame. The offsets are the only thing that changes in a pan, so the picture is
   exactly the cached frame translated; the full frame is rebuilt 200 ms after the last move (or on touchend). */
let __scSettleT = null;
/* v3827: the gesture cache must always be exactly the picture on the screen, tagged with the offset that picture
   was drawn at. Without this the next move blits a frame from a different view and the board flashes (measured with
   the reviewer harness: 156,723 lit pixels in one frame, 22,809 in the next at the same coordinates). */
function _scRecache() {
    try {
        if (window.__scSlicing) return;
        /* v4098 (Main 09:27, D6 root cause measured): after a move the picture on screen came from the command blit with
           the command overlay painted on top, and copying THAT as the cache baked the overlay into the cache - the frame
           then differed from a fresh full draw by 86 px along one marker's 1 px border (box 295,968-323,995 device).
           The cache may only be taken from a genuine full draw; a blit frame invalidates it instead. */
        if (window.__scLastBlit) { window.__scCmdBlit = null; return; }
        if (!window.__scOffCv) window.__scOffCv = document.createElement('canvas');
        const _o = window.__scOffCv;
        if (_o.width !== canvas.width || _o.height !== canvas.height) { _o.width = canvas.width; _o.height = canvas.height; }
        /* v3827 (Main 24 Dec, reviewer evidence: the same drawing appears several times at different offsets). The finished
           frame was composited onto the old cache without clearing it, and the board background is transparent, so every
           frame piled onto the last: the cache measured 162,547 lit pixels while the screen it was copied from held 21,831,
           and a pan drag painted those trails back onto the board. The cache is cleared first, so it is exactly the frame
           that is on screen. */
        try { const _oc = _o.getContext('2d'); _oc.save(); _oc.setTransform(1, 0, 0, 1, 0, 0); _oc.clearRect(0, 0, _o.width, _o.height); _oc.restore(); } catch (_) { }
        _o.getContext('2d').drawImage(canvas, 0, 0);
        /* v4127: the canvas holds the picture of the LAST frame, so the stamp is that frame's view - not the offsets at
           the moment of the copy (a pan that starts before the copy landed had already moved them, and stamping those
           made the first blit stand still instead of following the finger). */
        const _fv = window.__scFrameView;
        window.__scOffX = _fv ? _fv.x : offsetX; window.__scOffY = _fv ? _fv.y : offsetY; window.__scOffS = _fv ? _fv.s : scale;
        window.__scOffStale = 0;
    } catch (_) { window.__scOffCv = null; }
}
/* (Main 27 Dec 01:02) the part of the canvas the user can actually see: below the top ribbon and above the drawing-tabs
   row / ad band. Measured from the live elements - the same rule the fit and the readout band use - and only read when the
   live distance/angle box would otherwise land outside it, so an ordinary frame pays nothing for it. */
function _scBoardBand() {
    /* (Main 27 Dec 01:26 / 01:46) the safe rectangle is read from the live UI in the SAME units the interface uses
       (CSS px, exactly what getBoundingClientRect returns): the top ribbon's bottom, the left edge of the right-hand
       column, and the top edge of the bottom strip - the options bar FIRST, then its buttons, the tabs and the dock. */
    let L = 4, T = 2, R = width - 4, B = height - 8;
    try {
        const rb = document.querySelector('.top-ribbon');
        if (rb) { const b = rb.getBoundingClientRect(); if (b.bottom > 40 && b.bottom < height) T = Math.round(b.bottom) + 4; }
        let rmin = width, bmin = height;
        ['scOptBar', 'scFmtBotBtn', 'scDwgTabs', 'scCmdBar', 'scDock', 'scAdSlot'].forEach(function (id) {
            const el = document.getElementById(id); if (!el) return;
            let r; try { r = el.getBoundingClientRect(); } catch (_) { return; }
            if (r.width < 6 || r.height < 6) return;
            if (r.top > height * 0.55 && r.top < bmin) bmin = Math.round(r.top);
        });
        document.querySelectorAll('button, .fab-btn, .sc-dk, [role="button"]').forEach(function (e) {
            let r; try { r = e.getBoundingClientRect(); } catch (_) { return; }
            if (r.width < 6 || r.height < 6) return;
            if (r.left > width * 0.80 && r.left < rmin) rmin = Math.round(r.left);
            if (r.top > height * 0.55 && r.top < bmin) bmin = Math.round(r.top);
        });
        if (rmin < width) R = rmin - 8;
        if (bmin < height) B = bmin - 2;
    } catch (_) { }
    if (!(R > L + 80)) { L = 4; R = width - 4; }
    if (!(B > T + 40)) { T = 2; B = height - 8; }
    return { top: T, bot: B, left: L, right: R };
}
/* the yellow command prompt sits over the board; the box never goes under it. */
function _scPromptRect() {
    try { const sp = document.getElementById('scPrompt'); if (!sp) return null; const r = sp.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; return r; } catch (_) { return null; }
}
function _scHits(pr, x, y, w, h) { return !!(pr && x < pr.right && x + w > pr.left && y < pr.bottom && y + h > pr.top); }
/* (Main 27 Dec 01:46) one placement owner for both draw sites. Arguments and result are CSS px - the same units as
   getBoundingClientRect - and the canvas transform is scale(dpr), so a fillRect in these units lands exactly here. */
function _scPlaceBox(px, py, bw, bh) {
    const bd = _scBoardBand(), pr = _scPromptRect();
    /* vertical: above the point, then below it, then just clear of the prompt, then inside the band */
    const cand = [py - bh - 12, py + 12];
    const inBand = c => (c >= bd.top && c + bh <= bd.bot);
    let y = null;
    for (let i = 0; i < cand.length && y === null; i++) if (inBand(cand[i]) && !_scHits(pr, 0, cand[i], width, bh)) y = cand[i];
    if (y === null) for (let i = 0; i < cand.length && y === null; i++) if (inBand(cand[i])) y = cand[i];
    if (y === null) y = Math.max(bd.top, Math.min(bd.bot - bh, cand[0]));
    if (_scHits(pr, 0, y, width, bh)) {
        const up = Math.round(pr.top) - bh - 2, dn = Math.round(pr.bottom) + 2;
        if (up >= bd.top && up + bh <= bd.bot) y = up;
        else if (dn + bh <= bd.bot) y = dn;
    }
    /* horizontal: v3943's own rule, which the reviewer accepted and which the owner has frozen - the box sits 14 px to
       the RIGHT of the point and only flips left when it would leave the screen. The one addition: a button that really
       sits at this box's own height (the right-hand column has gaps) is not covered. */
    let rightEdge = width - 4;
    if (px >= width * 0.80) {   /* the point itself is in the right-hand column: that column's edge is the limit */
        try {
            document.querySelectorAll('button, .fab-btn, .sc-dk, [role="button"]').forEach(function (e) {
                let r; try { r = e.getBoundingClientRect(); } catch (_) { return; }
                if (r.width < 6 || r.height < 6 || r.left < width * 0.80) return;
                if (r.bottom <= y || r.top >= y + bh) return;
                if (Math.round(r.left) - 4 < rightEdge) rightEdge = Math.round(r.left) - 4;
            });
        } catch (_) { }
        if (rightEdge < bd.left + bw) rightEdge = width - 4;
    }
    let x = px + 14;
    if (x + bw > rightEdge) { x = px - 14 - bw; if (x < bd.left) x = Math.max(bd.left, rightEdge - bw); }
    x = Math.max(bd.left, Math.min(x, rightEdge - bw));
    /* (Main 27 Dec 02:22) never on the snap label that sits just above the crosshair: take the other side of the point */
    try {
        const sr = window.__scSnapRect;
        if (sr && x < sr.x1 && x + bw > sr.x0 && y < sr.y1 && y + bh > sr.y0) {
            const alt = (y < py) ? (py + 12) : (py - bh - 12);
            if (alt >= bd.top && alt + bh <= bd.bot && !_scHits(pr, x, alt, bw, bh)) y = alt;
        }
    } catch (e) { }
    return { x: x, y: y };
}
window.SC_panBlit = function () { return panBlit(); };
function panBlit() {
    /* v4127: the cache is written after the frame now, so a pan that starts before that copy landed refreshes it here,
       synchronously, from the picture on screen - never a blit of an old frame. */
    if (window.__scOffStale) { try { _scRecache(); } catch (_) { } if (window.__scOffStale) { render(); return; } }
    const o = window.__scOffCv;
    if (!o || !o.width || window.__scOffS !== scale) { render(); return; }
    const dpr = window.SC_dpr || 1;
    /* v3582 (Main 15:22): the blit rounded the move to whole device pixels while render() draws at the fractional offsets, so the
       settled frame never matched a full redraw. The copy now uses the same fractional distance as the render. */
    const dx = (offsetX - window.__scOffX) * dpr, dy = (offsetY - window.__scOffY) * dpr;
    /* v3527 (owner 20 Dec: 'the board disappears while I drag it and comes back after'): the cached frame is only as big
       as the screen, so past a margin the moved picture left empty ground behind it and the drawing looked gone until the
       finger stopped. Past the margin the frame is rebuilt once (and the cache re-taken) instead of sliding further, so
       the drawing is always on the screen while the finger moves. Inside the margin the move is still the cheap blit. */
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(o, dx, dy);
    ctx.restore();
    window.__blitN = (window.__blitN || 0) + 1;
    /* v3826: the moved frame leaves a strip of bare canvas where the old picture did not reach. That strip is drawn now,
       clipped, so the board under the finger is complete - this was the missing line: the guard inside render() was the
       only caller, and a pan drag never calls render(). */
    /* v3827 (Main 24 Dec, decision 2): NOTHING is drawn inside a gesture except the blit of the cached frame.
       The exposed strip used to be repainted here, but every render() inside a gesture also drew over the blitted
       frame (measured: 156,723 lit pixels in one drag frame, 22,809 in the next at the same coordinates - the
       shiver the owner hears). The strip is filled by the settled frame, which clears and draws in full. */
    if (__scSettleT) clearTimeout(__scSettleT);
    /* v3582 (Main 15:21, measured): after a drag the settled frame did not match a full redraw - the blit leaves a translated
       copy of the previous frame on the canvas and render() draws the new frame over it without clearing, so the old edges
       stayed visible. The canvas is cleared before the settling render, so the settled screen is exactly a full redraw. */
    __scSettleT = setTimeout(function () { __scSettleT = null;
      /* v3827 (measured: holding the finger still after a drag left the board EMPTY - the canvas was cleared here and the
         full frame that followed was turned into a blit by the gesture guard, which cannot fill what it cleared). The guard
         is switched off for this one frame, so the settle is a real full redraw of the current view. */
      const _g = window.__scGesture; window.__scGesture = 0;
      try { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); } catch (_) { }
      try { if (window.SC_stylePassNow) window.SC_stylePassNow(); } catch (_) { }   /* v4147: the one full style pass for this gesture, at rest */
      try { render(); } catch (_) { }
      window.__scGesture = _g; }, 200);
}
/* v3752 (Main 23 Dec 01:41): the canvas covers the whole screen, so a point near the top of the board drew its name on
   top of the ribbon's buttons. The band is measured from the ribbon itself (dock / rail / folders modes move it) and is
   re-read only when the viewport or a layout class changes, so a pan frame pays one string compare. Nothing about the
   ribbon, its z-index or any button changes. */
let _ribBot = -1, _ribKey = '';
function _ribBand() {
    let key;
    try { key = innerWidth + 'x' + innerHeight + '|' + (document.body.className || '') + '|' + (document.documentElement.className || ''); } catch (e) { key = 'x'; }
    if (key !== _ribKey) {
        _ribKey = key; _ribBot = 0;
        try {
            const rb = document.querySelector('.top-ribbon');
            if (rb) { const q = rb.getBoundingClientRect(); const c = canvas.getBoundingClientRect(); if (q.height > 0 && q.bottom > c.top) _ribBot = Math.max(0, q.bottom - c.top); }
        } catch (e) { }
    }
    return _ribBot;
}
/* v3826: repaint only the part of the canvas that the moved frame does not cover. The draw loop already skips any item
   whose box misses __scClipRect, so this costs one box test per item and rasterises a strip instead of the whole board. */
function _scStripRepaint(dx, dy) {
    try {
        const W = canvas.width, H = canvas.height, d = window.SC_dpr || 1;
        const rects = [];
        if (dx > 0) rects.push([0, 0, dx, H]); else if (dx < 0) rects.push([W + dx, 0, W, H]);
        if (dy > 0) rects.push([0, 0, W, dy]); else if (dy < 0) rects.push([0, H + dy, W, H]);
        if (!rects.length) return;
        window.__scGesture = 0;
        for (let i = 0; i < rects.length; i++) {
            const r = rects[i];
            window.__scClipRect = { x0: r[0] / d, y0: r[1] / d, x1: r[2] / d, y1: r[3] / d };
            try { render(); } catch (_) { }
        }
        window.__scClipRect = null;
        window.__scGesture = 1;
        window.__scStripN = (window.__scStripN || 0) + 1;

    } catch (_) { window.__scClipRect = null; window.__scGesture = 1; }
}
/* v3825 (Main 24 Dec: 'the longest task is the freeze'). One full frame of 51,807 items measured 992 ms on the main
   thread. The frame is now drawn on a HIDDEN canvas in slices, each slice its own task, and copied to the visible canvas
   in one drawImage at the end - the user never sees a half-drawn board. The hidden canvas starts as an exact copy of the
   visible one, so every slice draws onto the same picture a single pass would have drawn onto: same items, same order,
   same pixels. */
window.SC_paintSliced = async function (bands) {
    if (window.__scSlicing) { try { render(); } catch (_) { } return; }
    bands = Math.max(1, bands || 8);
    let off = window.__scPaintCv;
    if (!off) off = window.__scPaintCv = document.createElement('canvas');
    if (off.width !== canvas.width || off.height !== canvas.height) { off.width = canvas.width; off.height = canvas.height; }
    const offCtx = off.getContext('2d');
    const realCtx = ctx;
    window.__scSlicing = 1;
    try {
        try { offCtx.setTransform(1, 0, 0, 1, 0, 0); offCtx.clearRect(0, 0, off.width, off.height); offCtx.drawImage(canvas, 0, 0); } catch (_) { }
        const base = realCtx.getTransform ? realCtx.getTransform() : null;
        for (let k = 0; k < bands; k++) {
            window.__scBand = { k: k, n: bands };
            ctx = offCtx;
            if (base && offCtx.setTransform) { try { offCtx.setTransform(base); } catch (_) { } }
            try { render(); } catch (_) { }
            /* the canvas backend queues the drawing and rasterises it in one go at the end of the task, which is why the
               slices alone did not cut the longest task: reading one pixel forces the queue to be rasterised now, so each
               slice carries its own share of the rasterising work. */
            try { offCtx.getImageData(0, 0, 1, 1); } catch (_) { }
            await new Promise(r => setTimeout(r, 0));
        }
    } finally {
        window.__scBand = null; ctx = realCtx; window.__scSlicing = 0;
    }
    try { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(off, 0, 0); ctx.restore(); } catch (_) { }
};
/* v3901 (Mando 26 Dec, measured on the 51,807-item board): while the finger is down a gesture frame is the blit of
   the cached picture, so a running command drew nothing until the finger lifted. This paints the command's own live
   overlay on top of that blit - the dashed rubber band, its live distance and azimuth, the crosshair and the snap
   marker - with the same strokes, colours and sizes the full frame uses. It adds no geometry pass, so the board is
   still not redrawn while the finger moves. */
/* v3902: read-only view of the snap state for the reviewer's harness - same pattern as window.__scView. The app
   itself never reads it. */
try { Object.defineProperty(window, '__scSnapNow', { configurable: true, get: function () { return activeSnap ? { type: activeSnap.type, e: activeSnap.e, n: activeSnap.n } : null; } }); } catch (_) { }
function scOverlayAfterBlit() {
    try {
        if (typeof stepPoints !== 'undefined' && stepPoints.length > 0) {
            ctx.strokeStyle = '#ff7b72';
            ctx.lineWidth = SC_LW(0.5);
            ctx.setLineDash(new Array(5, 5));
            ctx.beginPath();
            stepPoints.forEach((p, i) => { const s = worldToScreen(p.e, p.n); if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y); });
            const sc0 = worldToScreen(cursorWorld.e, cursorWorld.n);
            ctx.lineTo(sc0.x, sc0.y);
            ctx.stroke();
            ctx.setLineDash(new Array());
            const lp = stepPoints.at(-1);
            const dE = cursorWorld.e - lp.e, dN = cursorWorld.n - lp.n, dist = Math.hypot(dE, dN);
            if (dist > 1e-9 && showCrosshair) {
                let az = Math.atan2(dE, dN) * 180 / Math.PI;
                if (az < 0) az += 360;
                const txt = dist.toFixed(3) + 'm  \u2220' + az.toFixed(2) + '\u00B0';
                const _dfs = Math.max(9, Math.min(44, Math.round((typeof txtHeightM === 'number' && txtHeightM > 0 ? txtHeightM : 2) * scale)));
                const _dbh = Math.round(_dfs * 1.5);
                ctx.font = 'bold ' + _dfs + 'px Arial';
                const tw = ctx.measureText(txt).width;
                ctx.fillStyle = 'rgba(13,17,23,0.85)';
                /* (Main 27 Dec 00:59, reviewer: the live distance/angle box ran off the right edge and the angle was hidden
                   under the side buttons at a point near the edge). The box now stays fully on screen: it flips to the left of
                   the point when there is no room on the right, and is pushed inside if the flip has no room either. Same
                   width, font, colours and text, and when the point is away from the edges nothing moves. */
                const _bw = tw + 10, _bp = _scPlaceBox(sc0.x, sc0.y, _bw, _dbh), _bx = _bp.x, _by = _bp.y;
                ctx.fillRect(_bx, _by, _bw, _dbh);
                ctx.fillStyle = '#ff7b72';
                ctx.fillText(txt, _bx + 5, _by + _dbh - Math.round(_dfs * 0.3));
            }
        }
        if (showCrosshair && activeTool !== 'pan' && activeTool !== 'select') {
            const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
            ctx.strokeStyle = activeSnap ? '#3fb950' : '#ffd54f';
            ctx.lineWidth = SC_LW(0.5);
            ctx.beginPath();
            ctx.moveTo(sc.x - 18, sc.y); ctx.lineTo(sc.x + 18, sc.y);
            ctx.moveTo(sc.x, sc.y - 18); ctx.lineTo(sc.x, sc.y + 18);
            ctx.stroke();
            if (!activeSnap) { try { window.__scSnapRect = null; } catch (e) { } }
            if (activeSnap) {
                ctx.strokeRect(sc.x - 7, sc.y - 7, 14, 14);
                ctx.font = 'bold 13px Arial';
                const sTxt = (window.SC_snapName ? window.SC_snapName(activeSnap.type) : String(activeSnap.type)), sW = ctx.measureText(sTxt).width;
                ctx.fillStyle = 'rgba(13,17,23,0.85)'; ctx.fillRect(sc.x + 9, sc.y - 24, sW + 8, 17);
                ctx.fillStyle = '#3fb950'; ctx.fillText(sTxt, sc.x + 13, sc.y - 11);
                /* (Main 27 Dec 02:22) the readout must not sit on this label - its box is remembered here, where it is drawn */
                try { window.__scSnapRect = { x0: sc.x + 9, y0: sc.y - 24, x1: sc.x + 9 + sW + 8, y1: sc.y - 7 }; } catch (e) { }
            }
            /* v3974: the command's own shape (rect / circle / arc / polyline), screen only. */
            if (window.__scPrevFrom) _scPrevShape(ctx, activeTool, window.__scPrevFrom, cursorWorld);
        }
    } catch (_) { }
}
/* v3974 (Main 11:44): the drag preview must show the COMMAND'S OWN SHAPE, not a straight line - a rectangle command
   previewed a segment. This draws, on screen only, the shape the command will create from the press point to the finger
   (or from the points already picked). It creates no entity and changes nothing about when a point is taken. */
function _scPrevShape(ctx, tool, pf, cw) {
    try {
        if (!pf || !cw || !isFinite(pf.e) || !isFinite(cw.e)) return;
        const P = w => worldToScreen(w.e, w.n);
        const pts = (typeof stepPoints !== 'undefined' && Array.isArray(stepPoints)) ? stepPoints : [];
        const cur = P(cw), a = P(pf);
        ctx.save();
        ctx.strokeStyle = (typeof activeSnap !== 'undefined' && activeSnap) ? '#3fb950' : '#ffd54f';
        ctx.lineWidth = SC_LW(0.5);
        if (ctx.setLineDash) ctx.setLineDash([6, 4]);
        ctx.beginPath();
        if (tool === 'rect') {
            ctx.rect(a.x, a.y, cur.x - a.x, cur.y - a.y);
        } else if (tool === 'circle') {
            ctx.arc(a.x, a.y, Math.max(0.5, Math.hypot(cur.x - a.x, cur.y - a.y)), 0, Math.PI * 2);
        } else if (tool === 'circle2p') {
            const r = Math.max(0.5, Math.hypot(cur.x - a.x, cur.y - a.y) / 2);
            ctx.arc((a.x + cur.x) / 2, (a.y + cur.y) / 2, r, 0, Math.PI * 2);
        } else if (tool === 'rotRect' && pts.length >= 2) {
            const p1 = P(pts[0]), p2 = P(pts[1]);
            const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
            if (len > 0.5) {
                const ux = -dy / len, uy = dx / len;
                const w = (cur.x - p2.x) * ux + (cur.y - p2.y) * uy;
                ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
                ctx.lineTo(p2.x + ux * w, p2.y + uy * w); ctx.lineTo(p1.x + ux * w, p1.y + uy * w);
                ctx.closePath();
            } else { ctx.moveTo(a.x, a.y); ctx.lineTo(cur.x, cur.y); }
        } else if (tool === 'arc3p' && pts.length >= 2 && typeof solveCircleFrom3Pts === 'function') {
            const arc = solveCircleFrom3Pts(pts[0], pts[1], cw);
            if (arc && arc.center && isFinite(arc.radius)) {
                const c = arc.center, r = Math.abs(arc.radius);
                const ang = p => Math.atan2(p.n - c.n, p.e - c.e);
                const nrm = x => { while (x < 0) x += Math.PI * 2; while (x >= Math.PI * 2) x -= Math.PI * 2; return x; };
                const a1 = ang(pts[0]), a2 = ang(pts[1]), a3 = ang(cw);
                const d13 = nrm(a3 - a1), d12 = nrm(a2 - a1);
                const sweep = (d12 <= d13) ? d13 : d13 - Math.PI * 2;
                const N = 28;
                let first = true;
                for (let i = 0; i <= N; i++) {
                    const t = a1 + sweep * i / N;
                    const q = P({ e: c.e + r * Math.cos(t), n: c.n + r * Math.sin(t) });
                    if (first) { ctx.moveTo(q.x, q.y); first = false; } else ctx.lineTo(q.x, q.y);
                }
            } else { ctx.moveTo(a.x, a.y); ctx.lineTo(cur.x, cur.y); }
        } else if (tool === 'pline' && pts.length) {
            const f = P(pts[0]); ctx.moveTo(f.x, f.y);
            for (let i = 1; i < pts.length; i++) { const q = P(pts[i]); ctx.lineTo(q.x, q.y); }
            ctx.lineTo(cur.x, cur.y);
        } else {
            ctx.moveTo(a.x, a.y); ctx.lineTo(cur.x, cur.y);
        }
        ctx.stroke();
        ctx.restore();
    } catch (_) { }
}
/* v4124: one full-quality copy of the canvas per gesture, taken on the first gesture frame. */
function _scGestureSnapshot(cx, cy) {
    try {
        let b = window.__scGSBuf;
        if (!b) b = window.__scGSBuf = document.createElement('canvas');
        if (b.width !== canvas.width || b.height !== canvas.height) { b.width = canvas.width; b.height = canvas.height; }
        const bc = b.getContext('2d');
        bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, b.width, b.height); bc.drawImage(canvas, 0, 0);
        window.__scGS = { buf: b, s: scale, ox: offsetX, oy: offsetY, cx: cx, cy: cy };
        return true;
    } catch (_) { window.__scGS = null; return false; }
}
window.SC_gestureSnapshot = _scGestureSnapshot;
function render() {
    /* v4056 (Main 18:24): no frame at all while a file is being built - the flag is set and cleared around the build in
       importDb (b4.js). Every render path ends here, so this is the one place that has to know. */
    if (window.__scBuilding) return;
    /* v3990 (Main 22:07): one frame per animation frame, not one per call. A tap on the 51,807-item board called render()
       4-5 times in the same frame; each call redrew every item. The first call in a frame still runs synchronously and
       unchanged (nothing that reads the canvas right after a render can see a stale frame); the calls that arrive in the
       same 16 ms window are folded into ONE trailing render, so the last state is never lost. */
    if (window.__scRbusy) { window.__scRagain = 1; return; }
    window.__scRbusy = 1;
    try { setTimeout(function () { window.__scRbusy = 0; if (window.__scRagain) { window.__scRagain = 0; try { render(); } catch (_) { } } }, 16); } catch (_) { window.__scRbusy = 0; }
    window.__scGen = (window.__scGen || 0) + 1;
    /* v3822 (owner 24 Dec, measured on the 12.7 MB board: a finger down cost a full 51,807-item frame per move, and the
       select tool's two-finger gesture measured 123,000 canvas ops per frame against 1,200 in pan). While a gesture is
       live nothing on the board can change except the view, so the frame that is already on screen is moved instead of
       being drawn again: a translate is a blit of the cached frame, a zoom is the compositor transform of that same
       frame. One full frame is drawn 260 ms after the finger lifts, so the settled picture is exactly a full redraw. */
    if (window.__scGesture) {
        if (window.__scOffStale) { try { _scRecache(); } catch (_) { } }   /* v4127: never blit a cache older than the screen */
        const _o = window.__scOffCv;
        if (_o && _o.width) {
            if (window.__scOffS === scale) {
                const _d = window.SC_dpr || 1;
                const _dx = (offsetX - window.__scOffX) * _d, _dy = (offsetY - window.__scOffY) * _d;
                /* v4124 (Main 19:22): no fallback to a full frame inside a gesture - it locked the thread and left the board
                   blank. The blit always runs; the settle frame draws the real picture. */
                if (true) {
                    try {
                        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(_o, _dx, _dy);
                        ctx.restore();
                        /* v3827 (Main 24 Dec, decision 2): a gesture frame is the blit only - no render() call of any
                           kind while the finger is down. The settled frame fills what the blit left bare. */
                        /* v3901: the board stays the cached picture; only the running command's own overlay is painted
                           on top, so the line follows the finger without a geometry pass. */
                        if (typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select' && !window.SC_panOn) { scOverlayAfterBlit(); }
                        window.__scLastBlit = true;   /* v4098: this frame is the cached picture plus an overlay, not a full draw */
                        return;
                    } catch (_) { }
                }
            }
            else {
                /* v4124 (Main 19:22): the blit source is a FIXED copy of the canvas taken at gesture start (window.__scGSBuf),
                   never the previous move's output - so nothing degrades and nothing accumulates. Every move draws that one
                   buffer with the cumulative transform from the gesture-start view to the current view. */
                try {
                    const _gs = window.__scGS;
                    if (_gs && _gs.buf && _gs.buf.width) {
                        const _d = window.SC_dpr || 1;
                        const _k = scale / _gs.s;
                        if (isFinite(_k) && _k > 0.05 && _k < 20) {
                            /* v4125 (Main 19:23): the difference transform, not a hand-computed rectangle:
                               s_new = k*s_old + (ox1 - ox0*k). In device pixels that is
                               setTransform(k, 0, 0, k, dpr*(ox1 - ox0*k), dpr*(oy1 - oy0*k)) - so every point that was on
                               screen at T0 stays on screen at T1, with no image leaving the canvas and no bare ground. */
                            const _ax = _d * (offsetX - _gs.ox * _k), _ay = _d * (offsetY - _gs.oy * _k);
                            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
                            ctx.setTransform(_k, 0, 0, _k, _ax, _ay); ctx.drawImage(_gs.buf, 0, 0); ctx.restore();
                            if (typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select' && !window.SC_panOn) { scOverlayAfterBlit(); }
                            window.__scLastBlit = true; window.__scPinchBlitN = (window.__scPinchBlitN || 0) + 1;
                            return;
                        }
                    }
                } catch (_) { }
                /* v3891 (owner 25/12, "the drawing must follow his finger at all times"): a pinch used to hand the scale to
                   the compositor and draw nothing, so the screen showed the old bitmap stretched until the fingers lifted -
                   1,780 ms before the drawing changed at all. The frame now falls through and is drawn here, at the coarse
                   motion LOD the gesture frames already use, so the geometry follows the fingers; the full-quality frame
                   still lands on release through the settle hook, which is unchanged. */
                /* v3900-H: in stretch mode (pinch started below 1.5 px per unit) the last drawn frame is what the
                   compositor shows - the same rule the live build follows - so the frame is not redrawn here. */
                if (window.__scPinchStretch) {
                    /* v4111: the last drawn frame stays on screen; a new one lands at most every 120 ms. Never blank. */
                    window.__scPinchDrawAt = (window.performance && performance.now) ? performance.now() : Date.now();
                }
                window.__scPinchDraw = 1;
                window.__scMotionAt = performance.now();
            }
        }
    }
    /* ===== v3922 (Main 26 Dec 20:56, approved): a command step is not a view change =====
       Measured on the 51,807-item board: one line drawn with two taps cost 5 full frames (two at tool pick, one per tap,
       one settle) at ~101,000 canvas calls each. While a command is running nothing on the board can change except the
       command's own overlay, so a frame whose view, tool, selection and entity count all match the cached picture is the
       cached picture plus that overlay - the same blit + scOverlayAfterBlit the gesture path already uses (v3901). Any
       difference at all - a committed entity, another tool, another selection, a moved view - falls through to the full
       frame exactly as before. No drawing code is new and nothing about the picture changes. */
    /* v4076 (Main 07:58, measured): with a command armed (one point picked) a redraw returned the CACHED picture plus the
       overlay instead of drawing the board - 271,268 lit bytes against 386,290, stable across two redraws, and back to
       386,290 the moment the command was cancelled. The same number came from SC_renderNow() (a direct base() call), which
       is how the culprit was found: these two shortcuts live INSIDE base(). A caller that asks for a real frame now sets
       __scNoBlit, and both shortcuts step aside for that frame - the picture is then drawn item by item as any full frame. */
    if (!window.__scGesture && !window.__scSlicing && !window.__scNoBlit) {
        const _isCmd = (typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select' && !window.SC_panOn);
        const _c = window.__scCmdBlit;
        const _o = window.__scOffCv;
        if (_isCmd && !window.__scOffStale && _c && _o && _o.width && window.__scOffS === scale && offsetX === window.__scOffX && offsetY === window.__scOffY
            && _c.n === ((typeof entities !== 'undefined') ? entities.length : -1) && _c.tool === activeTool
            && _c.sel === ((typeof selectedIndices !== 'undefined') ? selectedIndices.size : -1)
            && _c.rev === (window.__entRev || 0)) {   /* v4098: a move keeps the count the same - the revision catches it */
            try {
                ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(_o, 0, 0);
                ctx.restore();
                scOverlayAfterBlit();
                window.__scCmdBlitHits = (window.__scCmdBlitHits || 0) + 1;
                window.__scLastBlit = true;   /* v4098: cached picture + overlay, not a full draw */
                return;
            } catch (_) { }
        }
        if (_isCmd) {
            window.__scCmdAt = (window.performance && performance.now) ? performance.now() : Date.now();
            /* the picture on the screen after this frame is what the next command step blits from. One queued recache
               only: the values are read at recache time, so a newer frame in the same tick is still what gets copied. */
            if (!window.__scRecacheQ) {
                window.__scRecacheQ = 1;
                const _doRecache = function (tries) {
                    try {
                        /* v3923 fix: the sliced painter runs over several tasks, so the recache has to wait for it to
                           finish - otherwise no stamp is written and the v3922 blit never fires (measured: hits 1 -> 0). */
                        if (window.__scSlicing && tries > 0) { setTimeout(function () { _doRecache(tries - 1); }, 60); return; }
                        window.__scRecacheQ = 0;
                        if (window.__scGesture || window.__scSlicing) return;
                        _scRecache();
                        window.__scCmdBlit = { n: ((typeof entities !== 'undefined') ? entities.length : -1), tool: activeTool, sel: ((typeof selectedIndices !== 'undefined') ? selectedIndices.size : -1), rev: (window.__entRev || 0) };
                    } catch (_) { window.__scRecacheQ = 0; }
                };
                requestAnimationFrame(function () { _doRecache(12); });
            }
        } else if (window.__scCmdBlit) { window.__scCmdBlit = null; }
    }
    /* ===== v3923 (Main 26 Dec 21:02, approved): the command's full frame is painted in slices =====
       The frames that are still full after v3922 are the commit frame and the one that follows it - 173 ms of one task
       on the 51,807-item board (measured). SC_paintSliced already paints a full frame as 8 bands on a hidden canvas and
       shows it in one copy (v3825, used by the import): same items, same order, same pixels, longest task divided by 8.
       Only frames inside a command burst (1.5 s after a command frame) take this path; everything else is unchanged. */
    /* v4088 (reproduced with a REAL tap): the frame after the first point of the line tool held 627-762 lit pixels instead
       of 2,207 - a fraction of the board, i.e. some of the 8 bands of this sliced paint landed and the rest did not. A
       command frame is now drawn as one full frame; the sliced painter stays for the import path that was built around it. */
    if (false && !window.__scGesture && !window.__scSlicing && !window.__scNoBlit && window.SC_paintSliced && window.SC_isBig && window.SC_isBig()
        && window.__scCmdAt && (((window.performance && performance.now) ? performance.now() : Date.now()) - window.__scCmdAt) < 1500) {
        window.__scCmdAt = 0;
        try { window.SC_paintSliced(8); return; } catch (_) { }
    }
    // v255: frame counter, lets per-point helpers cache settings for one frame
    /* v3441: the transform the frame starts with, read once; the rotated text box composes its rotation onto it instead of
       pushing the whole canvas state for every box */
    const _baseT = (ctx.getTransform ? ctx.getTransform() : null);
    drawGrid();
    // Annotation pass state: collision boxes for this frame + deferred point labels
    const labelRects = [];
    window.SC_hitRects = [];
    const ptLabelQueue = [];
    // v112 AutoCAD text model: in Auto mode EVERY text is world-sized (height x zoom), no min/max clamp, no collision hiding, no per-frame cap.
    // Text smaller than 3 px is drawn as its box (AutoCAD draws unreadable text as a box), it is never hidden.
    const lblPx = legacy => txtMode === 'auto' ? txtHeightM * scale : legacy;
    function drawLabel(txt, x, y, px, color, angle) {
        if (!txt) return;
        if (txtMode !== 'auto' && entities.length > 3000 && labelRects.length > 350) return; // v95 cap, Fixed-Pixels mode only
        if (txtMode === 'auto') {
            if (px > 3000 || !(px > 0)) return;
            /* v3820 (owner 24 Dec, after 'the board is frozen all the time'): the margin was 4000 px on every side, i.e.
               5300 drawing units at fit zoom - almost nothing was ever skipped and every frame walked all 51,807 items.
               200 px keeps a label or a line that starts just off the edge, and skips the rest. The settled picture is
               identical: an item outside the 200 px band cannot put a pixel on the screen. */
            if (x > width + 200 || x < -200 || y < -200 || y > height + 200) return;
            if (px < 3) { // too small to read: draw its box like AutoCAD, never hide it
                const bw = Math.max(1, String(txt).length * px * 0.6), bh = Math.max(1, px);
                /* v3439: a board zoomed out draws tens of thousands of these boxes per frame, and a full save/restore of the
                   canvas state around each one was 8% of a pan frame. The three properties it needs are set and put back
                   explicitly instead; the rotation case keeps the save/restore because it also moves the transform. */
                /* v3441: half of these boxes are rotated, and each one used to pay a full save/restore plus translate and
                   rotate (96,899 in four seconds of panning). The frame's base transform is the plain dpr scale set once at
                   the top of render(), so the rotation is composed into one setTransform and the base is put back after the
                   box - same matrix, no state stack. */
                if (angle) {
                    const _dp = (window.SC_dpr || 1), _ca = Math.cos(angle), _sa = -Math.sin(angle);
                    const _a0 = _baseT ? _baseT.a : _dp, _b0 = _baseT ? _baseT.b : 0, _c0 = _baseT ? _baseT.c : 0,
                          _d0 = _baseT ? _baseT.d : _dp, _e0 = _baseT ? _baseT.e : 0, _f0 = _baseT ? _baseT.f : 0;
                    const _ps = ctx.strokeStyle, _pa = ctx.globalAlpha, _pl = ctx.lineWidth;
                    ctx.strokeStyle = color; ctx.globalAlpha = 0.8; ctx.lineWidth = 1;
                    ctx.setTransform(_a0 * _ca + _c0 * _sa, _b0 * _ca + _d0 * _sa, -_a0 * _sa + _c0 * _ca, -_b0 * _sa + _d0 * _ca,
                        _a0 * x + _c0 * y + _e0, _b0 * x + _d0 * y + _f0);
                    ctx.strokeRect(0, -bh, bw, bh);
                    ctx.setTransform(_a0, _b0, _c0, _d0, _e0, _f0);
                    ctx.strokeStyle = _ps; ctx.globalAlpha = _pa; ctx.lineWidth = _pl;
                }
                else {
                    const _ps = ctx.strokeStyle, _pa = ctx.globalAlpha, _pl = ctx.lineWidth;
                    ctx.strokeStyle = color; ctx.globalAlpha = 0.8; ctx.lineWidth = 1;
                    ctx.strokeRect(x, y - bh, bw, bh);
                    ctx.strokeStyle = _ps; ctx.globalAlpha = _pa; ctx.lineWidth = _pl;
                }
                return;
            }
        }
        ctx.font = ((window.__scCur && window.__scCur.ital) ? 'italic ' : '') + ((window.__scCur && (window.__scCur.bold === true || window.__scCur.bold === 1)) ? 'bold ' : '') + px + 'px ' + (window.SC_fontFamily || 'Arial');
        ctx.textAlign = 'left'; ctx.direction = (t => { const m = /[\u0590-\u08FF\uFB50-\uFEFF]|[A-Za-z]/.exec(t); if (m) return /[\u0590-\u08FF\uFB50-\uFEFF]/.test(m[0]) ? 'rtl' : 'ltr'; return (window.__scCur && typeof window.__scCur.rtl === 'boolean') ? (window.__scCur.rtl ? 'rtl' : 'ltr') : (/[\u0590-\u08FF\uFB50-\uFEFF]/.test(t) ? 'rtl' : 'ltr'); })(txt); // A5: the text's own RTL flag wins; without a flag the script decides
        const _wf = ((window.__scCur && window.__scCur.wf > 0) ? window.__scCur.wf : 1) * ((window.__scCur && window.__scCur.dw && /^HAC(lable|textstyle)/i.test(String(window.__scCur.sty || ''))) ? 0.85 : 1) * ((window.__scCur && window.__scCur.dw && /dim/i.test(String(window.__scCur.sty || '')) && !(window.__scCur.wf > 0 && window.__scCur.wf < 0.99) && !(window.SC_HER && SC_HER.ok(String(txt)))) ? 0.7 : 1); const _cu = window.__scCur, _sy = _cu && _cu.sty ? String(_cu.sty) : '', _shx = !!(_cu && _cu.dw) && (_sy ? /roman|simplex|rmjm|^txt$|^standard$|dim/i.test(_sy) : _wf < 1), _her = _shx && !!(window.SC_HER && SC_HER.ok(String(txt))), _cond = !_her && !!(_cu && _cu.dw) && /^HAC(lable|textstyle)/i.test(_sy) ; const w = (_her ? SC_HER.width(String(txt), px) : ctx.measureText(txt).width) * _wf, h = px * 1.2;
        { const cu = window.__scCur, _A = window.SC_textAlign(cu); if (cu && (_A.hf || _A.vf)) { const lx = -w * _A.hf, ly = px * 0.72 * _A.vf * (cu.mir ? -1 : 1), ca = Math.cos(angle || 0), sa = Math.sin(angle || 0); x += lx * ca + ly * sa; y += -lx * sa + ly * ca; } }
        let r;
        if (angle) {
            const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
            r = { x0: x, y0: y - (w * s + h * c), x1: x + (w * c + h * s), y1: y };
        } else {
            r = { x0: x, y0: y - h, x1: x + w, y1: y };
        }
        if (txtDeclutter && txtMode !== 'auto') {
            for (let i = 0; i < labelRects.length; i++) {
                const o = labelRects[i];
                if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return;
            }
        }
        ctx.fillStyle = color;
        const _mir = !!(window.__scCur && window.__scCur.mir);
        // imported DWG text: Hershey Roman simplex stroke glyphs (AutoCAD ROMANS/ROMANT look). 1 px line, heavier only for bold (RomanT_B) texts.
        if (_her) { const _bd = _cu.bold === 1 || _cu.bold === true, _lw = (_bd && px >= 12) ? Math.max(1.8, Math.min(7, px * 0.1)) : Math.max(1.3, Math.min(5, px * 0.075));
            ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(-angle); if (_wf !== 1 || _mir) ctx.scale(_wf, _mir ? -1 : 1); SC_HER.draw(ctx, txt, 0, 0, px, _lw, color); ctx.restore(); }
        else if (angle || _wf !== 1 || _mir) { ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(-angle); if (_wf !== 1 || _mir) ctx.scale(_wf, _mir ? -1 : 1); ctx.fillText(txt, 0, 0); ctx.restore(); }
        else ctx.fillText(txt, x, y);
        labelRects.push(r); window.SC_hitRects.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, ent: window.__scCur });
    }
    // v95: big drawings - draw only what is on screen and bigger than a pixel (bbox cached per entity)
    const BIGR = entities.length > 3000; let vx0, vx1, vy0, vy1;
    if (BIGR) { const A = screenToWorld(0, 0), B = screenToWorld(width, height); vx0 = Math.min(A.e, B.e); vx1 = Math.max(A.e, B.e); vy0 = Math.min(A.n, B.n); vy1 = Math.max(A.n, B.n); if (!window._scBB) window._scBB = new WeakMap(); }
    if (BIGR) { window.SC_view = { x0: vx0, x1: vx1, y0: vy0, y1: vy1 }; } else window.SC_view = null;
    const fpOf = ent => { // cheap fingerprint of the geometry, so an in-place edit (Move, Rotate, Scale, grips) invalidates the cached bbox
        if (ent.type === 'point' || ent.type === 'text') return ent.e + ent.n * 1.7;
        if (ent.type === 'line' || ent.type === 'leader') return ent.p1.e + ent.p1.n * 1.7 + ent.p2.e * 2.3 + ent.p2.n * 3.1;
        if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) { const n = ent.pts.length, f = ent.pts[0], l = ent.pts[n - 1], m = ent.pts[n >> 1]; return n + f.e + f.n * 1.7 + l.e * 2.3 + l.n * 3.1 + m.e * 4.1 + m.n * 5.3; }
        if ((ent.type === 'circle' || ent.type === 'arc') && ent.center) return ent.center.e + ent.center.n * 1.7 + ent.radius * 2.9;
        return 0;
    };
    /* v4058 (Main 18:55): every entity's box lived in a WeakMap as its own object - 51,807 objects, 8.76 MB measured
       (heap before and after dropping _scBB + the grid). The grid keeps the four numbers per entity in one Float64Array and
       bbOf reads them from there into ONE scratch object; the WeakMap is only the fallback for an entity with no grid slot
       yet. The numbers are the same doubles, so every caller sees the same box. The grid is keyed on the document revision
       too, so any edit rebuilds it - the same rule the fit cache follows. */
    /* the same four numbers, computed without caching anything: used where a box is needed once and must not leave an
       object behind in the WeakMap (the draw list build), so the 51,807 cached boxes never come back. */
    const _bbRaw = e => {
        try {
            if (e.type === 'point' || e.type === 'text') return { x0: e.e, x1: e.e, y0: e.n, y1: e.n };
            if (e.type === 'line' || e.type === 'leader') return { x0: Math.min(e.p1.e, e.p2.e), x1: Math.max(e.p1.e, e.p2.e), y0: Math.min(e.p1.n, e.p2.n), y1: Math.max(e.p1.n, e.p2.n) };
            if ((e.type === 'pline' || e.type === 'rect') && e.pts) { let a0 = Infinity, a1 = -Infinity, c0 = Infinity, c1 = -Infinity; for (let k = 0; k < e.pts.length; k++) { const pp = e.pts[k]; if (pp.e < a0) a0 = pp.e; if (pp.e > a1) a1 = pp.e; if (pp.n < c0) c0 = pp.n; if (pp.n > c1) c1 = pp.n; } if (!isFinite(a0)) return null; return { x0: a0, x1: a1, y0: c0, y1: c1 }; }
            if ((e.type === 'circle' || e.type === 'arc') && e.center) return { x0: e.center.e - e.radius, x1: e.center.e + e.radius, y0: e.center.n - e.radius, y1: e.center.n + e.radius };
        } catch (_) { }
        return null;
    };
    const _bbScratch = { x0: 0, x1: 0, y0: 0, y1: 0, fp: 0 };
    const bbOf = ent => {
        try {
            const G = window.__scGrid;
            if (G && G.bx && G.key === entities && G.len === entities.length && G.rev === (window.__entRev || 0)) {
                const gi = ent.__gi;
                if (gi !== undefined && gi >= 0 && gi < G.len) {
                    const o = gi * 4, _x0 = G.bx[o];
                    if (_x0 !== _x0) return null;
                    _bbScratch.x0 = _x0; _bbScratch.y0 = G.bx[o + 1]; _bbScratch.x1 = G.bx[o + 2]; _bbScratch.y1 = G.bx[o + 3];
                    return _bbScratch;
                }
            }
        } catch (_) { }
        if (!window._scBB) window._scBB = new WeakMap();
        let b = window._scBB.get(ent); const fp = fpOf(ent);
        if (b && b.fp === fp) return b;
        b = null;
        let x0, x1, y0, y1;
        if (ent.type === 'point' || ent.type === 'text') { x0 = x1 = ent.e; y0 = y1 = ent.n; }
        else if (ent.type === 'line' || ent.type === 'leader') { x0 = Math.min(ent.p1.e, ent.p2.e); x1 = Math.max(ent.p1.e, ent.p2.e); y0 = Math.min(ent.p1.n, ent.p2.n); y1 = Math.max(ent.p1.n, ent.p2.n); }
        else if ((ent.type === 'pline' || ent.type === 'rect') && ent.pts) { x0 = y0 = Infinity; x1 = y1 = -Infinity; for (let i = 0; i < ent.pts.length; i++) { const p = ent.pts[i]; if (p.e < x0) x0 = p.e; if (p.e > x1) x1 = p.e; if (p.n < y0) y0 = p.n; if (p.n > y1) y1 = p.n; } }
        else if ((ent.type === 'circle' || ent.type === 'arc') && ent.center) { x0 = ent.center.e - ent.radius; x1 = ent.center.e + ent.radius; y0 = ent.center.n - ent.radius; y1 = ent.center.n + ent.radius; }
        else return null;
        b = { x0: x0, x1: x1, y0: y0, y1: y1, fp: fp }; window._scBB.set(ent, b); return b;
    };
    window.SC_bbOf = bbOf;
    // v100: big drawings - draw list sorted by size (largest first); at a given zoom only the first k items are bigger than a pixel, so a redraw no longer scans all 100k+ items. Points and texts are always kept.
    const lodList = () => {
        let sg = 0; for (let i = 0; i < entities.length; i += Math.ceil(entities.length / 64)) sg += fpOf(entities[i]) || 0;
        let c = window._scLOD;
        /* v3491: the sorted list depends on the entity set and the checksum only, never on the clock. The old 2 s TTL
           rebuilt it (a full pass plus a sort of every entity) inside a frame for no gain - a pan frame paid for it. */
        if (!(c && c.ents === entities && c.len === entities.length && c.sg === sg)) {
            const big = [], keep = [];
            entities.forEach(e => { const bb = _bbRaw(e); if (!bb) { keep.push(e); return; } if (e.type === 'point' || e.type === 'text') { keep.push(e); return; } big.push({ e: e, d: Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) }); });
            big.sort((u, v) => v.d - u.d);
            c = window._scLOD = { ents: entities, len: entities.length, sg: sg, t: Date.now(), arr: big.map(x => x.e), d: big.map(x => x.d), keep: keep };
        }
        /* v4151 (Main 09:16, measured): while a finger was on the board the list was built with a coarser level-of-detail
           threshold (1.5) than at rest (0.7), inside a 400 ms window after the last move - and the first frame after the
           finger lifts still falls inside that window. A gesture therefore ended on a list of 16,371 items and the next
           frame redrew 17,886: 1,515 items appeared at once, which is the hiding the owner reports. With 0.7 the
           mid-gesture list equals the settled one exactly (17,886 = 17,886, zero pixels of ink difference) and the
           post-gesture pop-in is zero. It costs nothing: no full frame is drawn while a finger is down (the gesture frame
           is the cached picture, blitted), so this value only ever shaped the one settle frame. */
        const th = (window.__scMotionAt && performance.now() - window.__scMotionAt < 400 ? (window.__scPinchTh || 0.7) : 0.7) / scale; let lo = 0, hi = c.d.length; while (lo < hi) { const m = (lo + hi) >> 1; if (c.d[m] >= th) lo = m + 1; else hi = m; }
        /* v4155 (Main 30 Dec, measured): slice+concat allocated a fresh list of 51,807 entries on every frame, so the draw
           list had a new identity every frame and nothing downstream could key a cache on it (the drawable index missed on
           every frame and rebuilt). The same array is reused until the zoom threshold or the LOD cache itself changes. */
        if (c.slLo !== lo || !c.sl) { c.sl = c.arr.slice(0, lo).concat(c.keep); c.slLo = lo; }
        /* v4164 (QA, measured on the 51,807-item board): a grip drag called render() on every move, so one finger move
           cost a full 51,807-item frame (133 ms a frame at phone CPU speed). While a grip is being dragged the picture is
           the cached scene plus the one item that moves, so the renderer leaves that item out and the drag paints it. */
        const _hE = window.__scHideEnt;
        if (_hE) { const _out = []; for (let _i = 0; _i < c.sl.length; _i++) { if (c.sl[_i] !== _hE) _out.push(c.sl[_i]); } return _out; }
        return c.sl;
    };
    /* v3491: the view transform is constant for the whole frame, so it is read once and the projection is inlined.
       The arithmetic is the same expression in the same order as worldToScreen(), so every pixel is unchanged. */
    /* v3493: a canvas style write costs a call and most neighbours share the style. The cache is per frame and is
       cleared whenever a helper (point symbol, hatch, label, text) writes the style itself, so the state at every draw
       is exactly what it was before. */
    let _lCol = null, _lLW = -1;
    const _resetStyle = () => { _lCol = null; _lLW = -1; };
    const _w2 = width / 2, _h2 = height / 2, _vcE = viewCenterE(), _vcN = viewCenterN(), _sc = scale;
    const _sx = (e) => _w2 + (e - _vcE) * _sc, _sy = (n) => _h2 - (n - _vcN) * _sc;
    /* v3825 (Main 24 Dec): the draw list is built once and walked with a band filter, so one paint can be split into
       slices that keep the exact order of a single pass - every item is still drawn once, in this order. */
    const _dl = (BIGR ? lodList() : entities);
    /* v3831 (Main 21:36): a frame drawn inside the 400 ms motion window uses the coarse LOD (1.5 px), which drops items
       whose box is under that size - measured on JannahCAD_Project.dxf at 52.2042 px/unit: 2,134 bright-green pixels
       (the 0.012-unit circles) missing in a motion frame and back in a settled one. If nothing draws after the window
       expires the board stays incomplete until the next gesture, which is what the owner sees as a missing drawing.
       One settled frame is scheduled for the moment the window ends; the gesture frames themselves are untouched. */
    try { if (window.__scMotionAt && performance.now() - window.__scMotionAt < 400 && !window.__scSettleTimer) window.__scSettleTimer = setTimeout(function () { window.__scSettleTimer = 0; try { render(); } catch (_) { } }, 430); } catch (_) { }
    const _band = window.__scBand;
    /* v3890 (Main 25/12, approved): a frame walked all 51,807 entities and recomputed every box (bbOf + fpOf) just to
       drop most of them at the viewport test - 424-593 ms of self time per settled frame at 6x. Boxes are now computed
       once per board into a coarse grid, and each frame marks the entities whose cell touches the current viewport. The
       draw list is still walked in its exact original order and every entity is drawn by the same code, so the picture
       is unchanged; the only saving is that an entity outside the view is skipped before any box or canvas work. The
       index is keyed on the entities array and its length, and rebuilt when the board changes. Any error falls back to
       the old full walk. */
    let _vis = null;
    if (BIGR && !_band && !window.__scClipRect) {
        try {
            let G = window.__scGrid;
            const _rev = (window.__entRev || 0);
            if (!G || G.key !== entities || G.len !== entities.length || G.rev !== _rev) {
                const n = entities.length;
                let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
                const bx = new Float64Array(n * 4);
                for (let i = 0; i < n; i++) {
                    const e = entities[i]; e.__gi = i;
                    let b = null;
                    try {
                        if (e.type === 'point' || e.type === 'text') b = { x0: e.e, x1: e.e, y0: e.n, y1: e.n };
                        else if (e.type === 'line' || e.type === 'leader') b = { x0: Math.min(e.p1.e, e.p2.e), x1: Math.max(e.p1.e, e.p2.e), y0: Math.min(e.p1.n, e.p2.n), y1: Math.max(e.p1.n, e.p2.n) };
                        else if ((e.type === 'pline' || e.type === 'rect') && e.pts) { let a0 = Infinity, a1 = -Infinity, c0 = Infinity, c1 = -Infinity; for (let k = 0; k < e.pts.length; k++) { const pp = e.pts[k]; if (pp.e < a0) a0 = pp.e; if (pp.e > a1) a1 = pp.e; if (pp.n < c0) c0 = pp.n; if (pp.n > c1) c1 = pp.n; } if (isFinite(a0)) b = { x0: a0, x1: a1, y0: c0, y1: c1 }; }
                        else if ((e.type === 'circle' || e.type === 'arc') && e.center) b = { x0: e.center.e - e.radius, x1: e.center.e + e.radius, y0: e.center.n - e.radius, y1: e.center.n + e.radius };
                    } catch (_) { b = null; }
                    if (!b || !isFinite(b.x0) || !isFinite(b.x1)) { bx[i * 4] = NaN; continue; }
                    bx[i * 4] = b.x0; bx[i * 4 + 1] = b.y0; bx[i * 4 + 2] = b.x1; bx[i * 4 + 3] = b.y1;
                    if (b.x0 < x0) x0 = b.x0; if (b.x1 > x1) x1 = b.x1; if (b.y0 < y0) y0 = b.y0; if (b.y1 > y1) y1 = b.y1;
                }
                if (!(isFinite(x0) && isFinite(x1) && x1 > x0)) throw 0;
                const NX = 48, NY = 48, cw = (x1 - x0) / NX || 1, ch = (y1 - y0) / NY || 1;
                const cells = new Array(NX * NY);
                for (let i = 0; i < n; i++) {
                    const _bx0 = bx[i * 4], _by0 = bx[i * 4 + 1], _bx1 = bx[i * 4 + 2], _by1 = bx[i * 4 + 3];
                    if (_bx0 !== _bx0) continue;
                    const ax = Math.max(0, Math.min(NX - 1, ((_bx0 - x0) / cw) | 0)), bx2 = Math.max(0, Math.min(NX - 1, ((_bx1 - x0) / cw) | 0));
                    const ay = Math.max(0, Math.min(NY - 1, ((_by0 - y0) / ch) | 0)), by2 = Math.max(0, Math.min(NY - 1, ((_by1 - y0) / ch) | 0));
                    for (let cx = ax; cx <= bx2; cx++) for (let cy = ay; cy <= by2; cy++) { const k = cy * NX + cx; (cells[k] = cells[k] || []).push(i); }
                }
                G = window.__scGrid = { key: entities, len: n, rev: _rev, bx: bx, cells: cells, x0: x0, y0: y0, cw: cw, ch: ch, NX: NX, NY: NY, mask: new Uint8Array(n) };
            }
            const mask = G.mask; mask.fill(0);
            const cxa = Math.max(0, Math.min(G.NX - 1, ((vx0 - G.x0) / G.cw) | 0)), cxb = Math.max(0, Math.min(G.NX - 1, ((vx1 - G.x0) / G.cw) | 0));
            const cya = Math.max(0, Math.min(G.NY - 1, ((vy0 - G.y0) / G.ch) | 0)), cyb = Math.max(0, Math.min(G.NY - 1, ((vy1 - G.y0) / G.ch) | 0));
            for (let cx = cxa; cx <= cxb; cx++) for (let cy = cya; cy <= cyb; cy++) {
                const arr = G.cells[cy * G.NX + cx]; if (!arr) continue;
                for (let t = 0; t < arr.length; t++) mask[arr[t]] = 1;
            }
            _vis = mask;
        } catch (_) { _vis = null; }
    }
    /* v4155 (Main 30 Dec, measured): the size test in this loop drops 38,401 of the 51,807 entities at fit zoom, yet the
       walk still paid the band, mask, layer and box work on every one of them. The drawable set is now an index list over
       _dl, built with the identical predicate in the identical order and rebuilt only when the board revision or the zoom
       changes - a pan reuses it, because the position test stays in the walk (it depends on the view, not the scale). An
       entity with no box is kept, exactly as the old test kept it. Order is the order of _dl, so overlapping items paint
       in the same sequence. */
    let _dlIdx = null;
    if (!_band && BIGR) {
        try {
            const _rev5 = (window.__entRev || 0), _c5 = window.__scDlIdx;
            /* v4155c (Main 30 Dec): the cache key is the board revision and the zoom, the same rule the grid uses - NOT the
               draw-list identity, which changes whenever lodList builds a new array. With this key the index is built once
               per revision/zoom and reused for every frame in between; the length check is the safety net for a draw list
               that shrank without a revision change. */
            if (_c5 && _c5.rev === _rev5 && _c5.scale === scale && _c5.len === _dl.length) _dlIdx = _c5;
            else {
                const _tb5 = performance.now();
                const _n5 = _dl.length, _a5 = new Uint32Array(_n5);
                let _k5 = 0;
                for (let _j5 = 0; _j5 < _n5; _j5++) {
                    const _e5 = _dl[_j5], _b5 = bbOf(_e5);
                    if (_b5 && _e5.type !== 'point' && _e5.type !== 'text' && Math.max(_b5.x1 - _b5.x0, _b5.y1 - _b5.y0) * scale < 0.7) continue;
                    _a5[_k5++] = _j5;
                }
                _dlIdx = window.__scDlIdx = { len: _n5, rev: _rev5, scale: scale, list: _a5.subarray(0, _k5), count: _k5 };
                window.__scDlIdxBuilds = (window.__scDlIdxBuilds || 0) + 1;
                window.__scDlIdxMs = +(performance.now() - _tb5).toFixed(2);
            }
        } catch (_) { _dlIdx = null; }
    }
    /* v4155: three values that were recomputed for every entity on every frame and are constant for the frame. */
    const _lw0 = SC_LW(0.5);
    let _fMap = null, _fArr = null;
    const _scLines = (e) => {
        const r = (window.__entRev || 0);
        let L = e.__ln;
        if (!L || e.__lnRev !== r || e.__lnSrc !== e.text) { L = String(e.text == null ? '' : e.text).split('\n'); e.__ln = L; e.__lnRev = r; e.__lnSrc = e.text; }
        return L;
    };
    const _walkN = _dlIdx ? _dlIdx.count : _dl.length;
    for (let _w5 = 0; _w5 < _walkN; _w5++) {
        const _di = _dlIdx ? _dlIdx.list[_w5] : _w5;
        const ent = _dl[_di];
        if (_band && ((((_di * _band.n) / _dl.length) | 0) !== _band.k)) continue;
        if (_vis !== null) { const _gi = ent.__gi; if (_gi !== undefined && !_vis[_gi]) continue; }
        window.__scCur = ent;
        const lay = layers.get(ent.layer) || { color: '#58a6ff', visible: true };
        if (!lay.visible) continue;
        /* v3494: during a damage-rect redraw the canvas is clipped to that rectangle, so an entity whose box misses it
           needs no canvas calls at all. Same test, same order, only the skip is earlier. */
        if (window.__scClipRect) { const _r = window.__scClipRect; const _b = bbOf(ent); if (_b && (_b.x1 < _r.x0 || _b.x0 > _r.x1 || _b.y1 < _r.y0 || _b.y0 > _r.y1)) continue; }
        if (BIGR) { const bb = bbOf(ent); if (bb) { if (bb.x1 < vx0 || bb.x0 > vx1 || bb.y1 < vy0 || bb.y0 > vy1) continue; if (ent.type !== 'point' && ent.type !== 'text' && Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * scale < 0.7) continue; } }
        const col = ent.color || lay.color;
        /* v3532 (owner 20 Dec: 'the drawing lines, the distance and the point are far too thick'): one hairline on the
           screen - 0.5 CSS px is exactly one device pixel at the 2x cap. Colour, dashes, layer and geometry unchanged;
           the PDF and DXF writers never read this value (proved byte for byte). */
        let _lwv = _lw0;
        if (window.SC_lwt) _lwv = Math.min(8, Math.max(1, (ent.lw || 0.25) * 4)); // default lineweight 0.25 mm when LWT is on
        if (_lCol !== col) { ctx.strokeStyle = col; ctx.fillStyle = col; _lCol = col; }
        if (_lLW !== _lwv) { ctx.lineWidth = _lwv; _lLW = _lwv; }
        if (ent.lt) {
            /* v4155: the dash array was rebuilt for every dashed entity on every frame (4,870 entities, 4.2 ms measured).
               It depends only on the pattern and the zoom, so it is kept on the entity and dropped when either changes. */
            const _r5 = (window.__entRev || 0);
            let _dc = ent.__dash;
            if (!_dc || _dc.scale !== scale || _dc.lt !== ent.lt || _dc.rev !== _r5) {
                let per = 0; const dl = ent.lt.map(v => { per += Math.abs(v); return Math.max(Math.abs(v) * scale, v === 0 ? 1 : 0.5); });
                _dc = ent.__dash = { scale: scale, lt: ent.lt, rev: _r5, per: per, dl: dl, pad: dl.length % 2 ? dl.concat(dl) : dl };
            }
            if (_dc.per * scale >= 4) { ctx.setLineDash(_dc.pad); window.__scDash = 1; } else if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }
        } else if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }

        if (ent.type === 'point') {
            const s = { x: _sx(ent.e), y: _sy(ent.n) };
            drawPointSymbol(s.x, s.y, col); _resetStyle();
            if (showLabels) ptLabelQueue.push({ ent: ent, lines: window.SC_ptLabelLines ? window.SC_ptLabelLines(ent) : [{ t: String(ent.id || ''), col }], x: s.x + 7, y: s.y });
        } else if (ent.type === 'line') {
            /* v4114: the same two points, computed with the same arithmetic as _sx/_sy, without a closure call and
               without an object per point - 23,798 lines x 2 points of garbage per frame. Pixels are unchanged. */
            ctx.beginPath();
            ctx.moveTo(_w2 + (ent.p1.e - _vcE) * _sc, _h2 - (ent.p1.n - _vcN) * _sc);
            ctx.lineTo(_w2 + (ent.p2.e - _vcE) * _sc, _h2 - (ent.p2.n - _vcN) * _sc);
            ctx.stroke();
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            if (ent.pts.length > 1) {
                if (ent.hatch) { try { SC_drawHatch(ent, col); } catch (_) { } _resetStyle(); } // before the outline path: the hatch stripes must not be re-stroked unclipped
                ctx.beginPath();
                /* v4114: same arithmetic as _sx/_sy inlined, plain for loop, no object per vertex (283,781 vertices on the
                   big board). Identical coordinates, identical picture - the canvas gate hashes are the proof. */
                { const _pts = ent.pts, _pn2 = _pts.length;
                  for (let _i2 = 0; _i2 < _pn2; _i2++) { const _p2 = _pts[_i2];
                    const _px2 = _w2 + (_p2.e - _vcE) * _sc, _py2 = _h2 - (_p2.n - _vcN) * _sc;
                    if (_i2 === 0) ctx.moveTo(_px2, _py2); else ctx.lineTo(_px2, _py2); } }
                if (ent.closed) ctx.closePath();
                if (ent.w) { ctx.save(); ctx.lineWidth = Math.max(ctx.lineWidth, Math.min(40, ent.w * scale)); ctx.stroke(); ctx.restore(); } else ctx.stroke();
            }
        } else if (ent.type === 'circle') {
            const sc = { x: _sx(ent.center.e), y: _sy(ent.center.n) };
            ctx.beginPath(); if (ent.radius > 0 && isFinite(ent.radius * scale)) { ctx.arc(sc.x, sc.y, ent.radius * scale, 0, Math.PI * 2); ctx.stroke(); }
        } else if (ent.type === 'arc') {
            const sc = { x: _sx(ent.center.e), y: _sy(ent.center.n) };
            ctx.beginPath(); if (ent.radius > 0 && isFinite(ent.radius * scale)) { ctx.arc(sc.x, sc.y, ent.radius * scale, ent.startAngle, ent.endAngle, ent.ccw); ctx.stroke(); }
        } else if (ent.type === 'leader') {
            const s1 = { x: _sx(ent.p1.e), y: _sy(ent.p1.n) };
            const s2 = { x: _sx(ent.p2.e), y: _sy(ent.p2.n) };
            ctx.beginPath(); ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); const _ll = txtMode === 'auto' ? Math.max(3, txtHeightM * scale * 2.3) : 28; ctx.lineTo(s2.x + _ll, s2.y); ctx.stroke();
            drawLabel(ent.text, s2.x + _ll + 4, s2.y + 4, lblPx(11), col, 0); _resetStyle();
        } else if (ent.type === 'text') {
            const _sf = window.SC_fontFamily;
            if (ent.font && window.SC_textFonts) {
                /* v4155: a linear find over the font table for every text entity, every frame (7,431 x 8, 1.7 ms measured);
                   the same table in a Map is built once and looked up by name. */
                const _fs5 = window.SC_textFonts;
                if (_fArr !== _fs5) { _fArr = _fs5; _fMap = new Map(); for (let _q = 0; _q < _fs5.length; _q++) _fMap.set(_fs5[_q][0], _fs5[_q]); }
                const _f = _fMap.get(ent.font); if (_f) window.SC_fontFamily = _f[2];
            }
            const s = { x: _sx(ent.e), y: _sy(ent.n) };
            /* v3575 (owner 21 Dec, item 11): a dimension label is sized in DRAWING units, so it grows and shrinks with the
               zoom's own ratio, held inside the readable band 9-16 screen px (owner 21 Dec, final): the label grows with the zoom
               while it stays inside that band and can never become a giant or vanish. */
            /* v3583 (Main 15:53, measured): the floor of 9 was a FONT size, and a 9px bold font draws digits only 6px tall, so the
               label measured 6px of ink at 10.000 px/m - below the 9px the owner set. The floor is 13px, whose ink is 9px, so the
               label stays inside the 9-16 band on every zoom (13px at 10 px/m, 13.7 at 15.2, 16 at 23.1). */
            /* v4168 (owner's order, "نفذ زي اوتوكاد بالضبط"): text is drawn at its own height in DRAWING units, so it grows and
               shrinks with the zoom exactly like the geometry around it - the same rule AutoCAD uses. The dimension-label band
               (13-16 screen px) and the 26 px cap with its 9 px floor are gone: they held the label at a fixed pixel size, which
               is the one thing he asked to remove. A text with no height of its own keeps the drawing's text height. */
            const tpx = ent.h ? (ent.h * scale) : lblPx(12); let tx = s.x, ty = s.y;
            /* v3576 (Main 12:30, item 2): a dimension longer than the screen put its label at the line's own midpoint, which
               can be thousands of px outside the canvas - the line was on screen and the measurement was not drawn at all
               (2000 m: line 380-2140 px). The label of a dimension is held on the visible part of the board. Nothing else
               moves: only text that belongs to a dimension is clamped, and only to the canvas edge. */
            if (ent.dim) { const _cw = _w2 * 2, _chh = _h2 * 2;
              if (tx < 8) tx = 8; else if (tx > _cw - 8) tx = _cw - 8;
              if (ty < 14) ty = 14; else if (ty > _chh - 10) ty = _chh - 10; }
            // v257 (18): the justification offset is applied ONCE, inside drawLabel, with the width that is actually drawn (Hershey or
            // measured, times the width factor). It used to be applied here too, at Arial metrics, so a right text moved two widths and a
            // centre text moved one width too far. The export was already right and is unchanged.
            { const _tm = txtMode; if (ent.idLabel) txtMode = 'auto'; // ID labels are normal drawing text: always drawing scale
              const _tp = ent.idLabel && ent.h ? ent.h * scale : tpx, _ln = _scLines(ent); /* v4155: the split was rebuilt every frame for 7,431 labels (2.8 ms) */
              _ln.forEach((t, i) => { const a = ent.angle || 0, d = i * _tp * 1.25; drawLabel(t, tx + Math.sin(a) * d, ty + Math.cos(a) * d, _tp, col, a); });
              txtMode = _tm; }
            window.SC_fontFamily = _sf;
        }
    }
    if (window.__scDash) { ctx.setLineDash([]); window.__scDash = 0; }
    // Lowest priority: point name labels (drawn last, first to declutter)
    const _tm2 = txtMode; // point name labels follow the text mode: Auto = world size (height x zoom), Fixed Pixels = the Size (px) typed in Label Fields
    ptLabelQueue.forEach(q => {
        const cfgL = window.SC_ptLabelCfg ? window.SC_ptLabelCfg() : null, px = txtMode === 'auto' ? ((cfgL && cfgL.wh) || 0.15) * scale : (cfgL ? cfgL.px : 11), lh = px * ((cfgL && cfgL.ls) || 1.2), L = q.lines.filter(l => l.t);
        if (!L.length) return;
        /* v3752: the ribbon band belongs to the buttons - a label whose box reaches into it is not drawn (no half glyph
           on a button, and no hit box for a name that is not on screen). Every other label is untouched. */
        { const _rb = _ribBand(); if (_rb > 0 && (q.y + ((cfgL && cfgL.oy) || 0) + 1) < _rb) return; }
        if (txtMode === 'auto') { if (px > 3000) return; if (px < 3) { const bw = Math.max(1, Math.max.apply(null, L.map(l => l.t.length)) * px * 0.6), bh = lh * L.length; ctx.save(); ctx.strokeStyle = L[0].col; ctx.globalAlpha = 0.8; ctx.lineWidth = 1; ctx.strokeRect(q.x, q.y + 4, bw, bh); ctx.restore(); return; } }
        ctx.font = ((cfgL && cfgL.bold === false) ? '' : 'bold ') + px + 'px ' + (window.SC_fontFamily || "'SC Naskh','Noto Naskh Arabic',Arial");
        const qx = q.x + ((cfgL && cfgL.ox) || 0), qy = q.y + ((cfgL && cfgL.oy) || 0);
        let w = 0; L.forEach(l => { w = Math.max(w, ctx.measureText(l.t).width); });
        const top = qy + 4, r = { x0: qx - 3, y0: top - 3, x1: qx + w + 3, y1: top + lh * L.length + 3 };
        if (txtDeclutter && txtMode !== 'auto') for (let i = 0; i < labelRects.length; i++) { const o = labelRects[i]; if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return; }
        ctx.textAlign = 'left'; ctx.direction = 'ltr';
        L.forEach((l, i) => { ctx.fillStyle = l.col; ctx.fillText(l.t, qx, top + lh * (i + 1) - px * 0.2); });
        labelRects.push(r); window.SC_hitRects.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, ent: q.ent });
    });
    txtMode = _tm2;


    if (stepPoints.length > 0) {
        ctx.strokeStyle = '#ff7b72';
        ctx.lineWidth = SC_LW(0.5); /* v3532: hairline, same as the entities */
        ctx.setLineDash(new Array(5, 5));
        ctx.beginPath();
        stepPoints.forEach((p, i) => {
            const s = worldToScreen(p.e, p.n);
            if (i === 0) ctx.moveTo(s.x, s.y);
            else ctx.lineTo(s.x, s.y);
        });
        const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
        ctx.lineTo(sc.x, sc.y);
        ctx.stroke();
        ctx.setLineDash(new Array());
        // Live auxiliary parameters while drafting (FastView 3.3.5: length + angle on the temp segment)
        const lp = stepPoints.at(-1);
        const dE = cursorWorld.e - lp.e, dN = cursorWorld.n - lp.n;
        const dist = Math.hypot(dE, dN);
        if (dist > 1e-9 && showCrosshair) {
            let az = Math.atan2(dE, dN) * 180 / Math.PI;
            if (az < 0) az += 360;
            const txt = dist.toFixed(3) + 'm  \u2220' + az.toFixed(2) + '\u00B0';
            /* v3535 (owner: distance text too thin/small on screen): the label now takes the drawing's own text height at
               the current zoom (txtHeightM x scale, the same value the labels use), so it grows and shrinks with the drawing
               and travels with the point it measures. The floor is 9 px and the ceiling 44 px, so the label is the drawing's own size at any zoom, never a fixed screen label. */
            const _dfs = Math.max(9, Math.min(44, Math.round((typeof txtHeightM === 'number' && txtHeightM > 0 ? txtHeightM : 2) * scale)));
            const _dbh = Math.round(_dfs * 1.5);
            ctx.font = 'bold ' + _dfs + 'px Arial';
            const tw = ctx.measureText(txt).width;
            ctx.fillStyle = 'rgba(13,17,23,0.85)';
            /* (Main 27 Dec 00:59) same fix as the blit copy: the box stays fully on screen - it flips to the left of the point
               when there is no room on the right, and is pushed inside if the flip has no room either. Same width, font,
               colours and text; a point away from the edges is drawn exactly where it was. */
            const _bw = tw + 10, _bp = _scPlaceBox(sc.x, sc.y, _bw, _dbh), _bx = _bp.x, _by = _bp.y;
            ctx.fillRect(_bx, _by, _bw, _dbh);
            ctx.fillStyle = '#ff7b72';
            ctx.fillText(txt, _bx + 5, _by + _dbh - Math.round(_dfs * 0.3));
        }
    }

    // ID tags: collision-aware. The ID line always tries to draw; the E/N detail
    // lines draw only when all three lines fit without overlapping anything
    // (real apps show the point name, details on tap/zoom - never overlapping text).
    idTags.forEach(tag => {
        const s = worldToScreen(tag.e, tag.n);
        drawPointSymbol(s.x, s.y, '#3fb950');
        const idLine = tag.label;
        const eLine = `E: ${tag.e.toFixed(PRECISION)}`;
        const nLine = `N: ${tag.n.toFixed(PRECISION)}`;
        const x = s.x + 9, y = s.y + 10; // baseline of the bottom (N) line
        const canFit = (txt, yy) => {
            ctx.font = 'bold 11px ' + (window.SC_fontMono || 'monospace');
            const w = ctx.measureText(txt).width, h = 13;
            const r = { x0: x - 3, y0: yy - h - 2, x1: x + w + 3, y1: yy + 2 }; // 3px padding: labels never touch
            for (let i = 0; i < labelRects.length; i++) {
                const o = labelRects[i];
                if (!(r.x1 < o.x0 || r.x0 > o.x1 || r.y1 < o.y0 || r.y0 > o.y1)) return null;
            }
            return r;
        };
        const rId = canFit(idLine, y - 24), rE = canFit(eLine, y - 12), rN = canFit(nLine, y);
        ctx.font = 'bold 11px ' + (window.SC_fontMono || 'monospace');
        if (rId && rE && rN) {
            ctx.fillStyle = '#ffd54f'; ctx.fillText(idLine, x, y - 24); labelRects.push(rId);
            ctx.fillStyle = '#3fb950'; ctx.fillText(eLine, x, y - 12); labelRects.push(rE);
            ctx.fillText(nLine, x, y); labelRects.push(rN);
        } else if (rId) {
            ctx.fillStyle = '#ffd54f'; ctx.fillText(idLine, x, y - 24); labelRects.push(rId);
        }
    });

    if (showCrosshair && activeTool !== 'pan' && activeTool !== 'select') {
        const sc = worldToScreen(cursorWorld.e, cursorWorld.n);
        ctx.strokeStyle = activeSnap ? '#3fb950' : '#ffd54f';
        ctx.lineWidth = SC_LW(0.5); /* v3532: hairline */
        ctx.beginPath();
        ctx.moveTo(sc.x - 18, sc.y); ctx.lineTo(sc.x + 18, sc.y);
        ctx.moveTo(sc.x, sc.y - 18); ctx.lineTo(sc.x, sc.y + 18);
        ctx.stroke();

        if (activeSnap) {
            ctx.strokeRect(sc.x - 7, sc.y - 7, 14, 14);
            ctx.fillStyle = '#3fb950';
            ctx.font = 'bold 13px Arial';
            const sTxt = (window.SC_snapName ? window.SC_snapName(activeSnap.type) : String(activeSnap.type)), sW = ctx.measureText(sTxt).width;
            ctx.fillStyle = 'rgba(13,17,23,0.85)'; ctx.fillRect(sc.x + 9, sc.y - 24, sW + 8, 17);
            ctx.fillStyle = '#3fb950'; ctx.fillText(sTxt, sc.x + 13, sc.y - 11);
            try { window.__scSnapRect = { x0: sc.x + 9, y0: sc.y - 24, x1: sc.x + 9 + sW + 8, y1: sc.y - 7 }; } catch (e) { }
        }
        else { try { window.__scSnapRect = null; } catch (e) { } }
        /* v3974: the command's own shape (rect / circle / arc / polyline), screen only. */
        if (window.__scPrevFrom) _scPrevShape(ctx, activeTool, window.__scPrevFrom, cursorWorld);
    }
    /* v3491: keep the finished frame. A pan is a translation of exactly this picture, so it is moved with one
       drawImage instead of drawing every entity again; the frame is redrawn in full when the finger stops. */
    try {
        if (window.__scSlicing) throw 0; // a sliced paint never refreshes the cache from the untouched visible canvas
        if (!window.__scOffCv) window.__scOffCv = document.createElement('canvas');
        const _o = window.__scOffCv;
        if (_o.width !== canvas.width || _o.height !== canvas.height) { _o.width = canvas.width; _o.height = canvas.height; }
        /* v3827 (Main 24 Dec, reviewer evidence: the same drawing appears several times at different offsets). The finished
           frame was composited onto the old cache without clearing it, and the board background is transparent, so every
           frame piled onto the last: the cache measured 162,547 lit pixels while the screen it was copied from held 21,831,
           and a pan drag painted those trails back onto the board. The cache is cleared first, so it is exactly the frame
           that is on screen. */
        /* v4127 (measured: this copy was 166 ms of a 355 ms full frame at x8, and the frame drops to 208 ms without it).
           The finished frame is copied into the gesture cache in its OWN task, after the frame has returned. Until that
           copy lands the cache is marked stale, and every reader of it (pan blit, zoom blit, selection-rect blit, the
           command blit, the gesture frame) refreshes it synchronously first - so no gesture can ever blit an old or an
           empty picture. Pixels are untouched: the same canvas is copied, only later. */
        const _vx = offsetX, _vy = offsetY, _vs = scale;
        window.__scFrameView = { x: _vx, y: _vy, s: _vs };   /* the view the picture on screen was drawn at */
        window.__scOffStale = 1;
        if (!window.__scCacheQ) {
            window.__scCacheQ = 1;
            const _doCacheCopy = function () {
                window.__scCacheQ = 0;
                try {
                    if (offsetX !== _vx || offsetY !== _vy || scale !== _vs) { window.__scOffStale = 1; return; } /* the view moved on: a newer frame owns the cache */
                    const _oc = _o.getContext('2d');
                    _oc.save(); _oc.setTransform(1, 0, 0, 1, 0, 0); _oc.clearRect(0, 0, _o.width, _o.height); _oc.restore();
                    _oc.drawImage(canvas, 0, 0);
                    window.__scOffX = _vx; window.__scOffY = _vy; window.__scOffS = _vs;
                    window.__scOffStale = 0;
                } catch (_) { window.__scOffCv = null; window.__scOffStale = 0; }
            };
            try { setTimeout(_doCacheCopy, 0); } catch (_) { _doCacheCopy(); }
        }
    } catch (_) { window.__scOffCv = null; }

    /* v3513 (owner order 4, 'the distance ruler does not draw on the board'): the DIST and ID readouts used to wrap
       window.render at load. In dock mode another module takes window.render afterwards, so the wrapper never ran: a
       finished DIST put its number in the toast and drew NOTHING on the board (measured on board-3 at 412x880 in dock
       mode: cyan pixels 792 before and 792 after the measurement, while the plain mode measured 792 -> 1494). The base
       frame calls these hooks itself now, so the readouts paint on every render whoever owns render. */
    window.__scLastBlit = false;   /* v4098: the frame on screen is now a full draw - a cache may be taken from it */
    /* v4132 (measured: the entity grid - 51,807 boxes + the 200x200 cell map - was built inside the FIRST PICK after the
       board changed, which on a pinch is the first touch: 160 ms inside the gesture's opening task, and that task is what
       the 272 ms blank sits in). It is built here instead, in idle time after the frame, once per entity-list version.
       Nothing about the grid, the picks or the picture changes - only WHEN it is built. A pick that arrives before idle
       ran still builds it synchronously, exactly as before. */
    try {
        if (!window.__scGesture && !window.__scGridQ && window.requestIdleCallback) {
            window.__scGridQ = 1;
            requestIdleCallback(function () { window.__scGridQ = 0; try { if (!window.__scGesture && typeof _scEntGridSync === 'function') _scEntGridSync(); } catch (_) { } }, { timeout: 1500 });
        }
    } catch (_) { }
    try { const _h = window.SC_afterRender; if (_h && _h.length) for (let _i = 0; _i < _h.length; _i++) { try { _h[_i](); } catch (_) {} } } catch (_) {}
}
// =========================================================================
// [END CORE PART 2]
// =========================================================================
function deleteIdTagAt(worldPt) {
    const tol = 25 / scale;
    for (let i = idTags.length - 1; i >= 0; i--) {
        const tag = idTags.at(i);
        if (Math.hypot(tag.e - worldPt.e, tag.n - worldPt.n) < tol) {
            idTags.splice(i, 1);
            cmdPrompt.innerText = 'ID POINT TAG DELETED';
            render();
            return true;
        }
    }
    return false;
}

canvas.addEventListener('touchstart', e => {
    /* v3827 (Main 24 Dec, measured with the reviewer harness: the gesture cache held 180,903 lit pixels while the screen
       showed 21,831 - the cache was a picture from before the zoom, so the first blit of a drag painted it back and the
       board flashed a dense frame the settled view does not have). The cache is taken from the visible canvas at the
       first touch of every gesture, so a drag always moves exactly the picture the user is looking at. */
    try { _scRecache(); } catch (_) { }
    window.__scGesture = 1; window.__scGestureMove = 0;
    /* v4124: one full-quality copy of the picture at the start of the gesture - every move is drawn from it. */
    try { const _t0 = (e.touches && e.touches.length) ? e.touches.item(0) : null; window.__scGS = null; _scGestureSnapshot(); } catch (_) { }
    lastTouchTime = Date.now();
    closeDropdowns();
    if (e.touches.length === 1) {
        const t = e.touches.item(0);
        if (activeTool === 'pan') {
            isDragging = true;
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            const w = screenToWorld(t.clientX, t.clientY);
            updateLiveCoords(w.e, w.n, w.z);
        } else {
            showCrosshair = true;
            const targetY = t.clientY - scFingerOff();
            activeSnap = findAutoSnap(t.clientX, targetY);
            cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(t.clientX, targetY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
            updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
            try { window.__scPrevFrom = (toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan') ? { e: cursorWorld.e, n: cursorWorld.n } : null; } catch (_) { window.__scPrevFrom = null; }
            snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + (window.SC_snapName ? window.SC_snapName(activeSnap.type) : activeSnap.type)) : 'SNAP: SEARCHING');
            render();
        }
    } else if (e.touches.length === 2) {
        isDragging = false;
        showCrosshair = false;
        const t0 = e.touches.item(0);
        const t1 = e.touches.item(1);
        initialPinchDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        initialScale = scale;
    }
});

canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1) {
        const t = e.touches.item(0);
        if (activeTool === 'pan' && isDragging) {
            offsetX += (t.clientX - lastTouchX);
            offsetY += (t.clientY - lastTouchY);
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            const w = screenToWorld(t.clientX, t.clientY);
            updateLiveCoords(w.e, w.n, w.z);
            panBlit();
        } else if (activeTool !== 'pan' && !window.SC_rectDrag) {
            window.__scGestureMove = 1;
            showCrosshair = true;
            const targetY = t.clientY - scFingerOff();
            /* v3822 (Main 24 Dec, measured: a select drag spent 425 ms in single main-thread tasks while drawing nothing):
               the auto-snap search walks the whole board, and two DOM writes per finger move forced a layout each time.
               The search now runs on the tap and on the lift only, and the readout is written at most every 150 ms. */
            /* v3901 (Mando 26 Dec, "no snapping in any drawing command"): v3822 switched the snap search off on every
               finger move for the sake of a select drag. With a drawing command armed the search runs again, throttled to
               one every 120 ms, so the snap marker and the snapped point follow the finger; select and pan drags keep the
               old behaviour exactly. */
            const _liveCmdS = (typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select' && !window.SC_panOn);
            if (_liveCmdS) {
                const _nowS = performance.now();
                if (!window.__scSnapMoveT || _nowS - window.__scSnapMoveT > 120) { window.__scSnapMoveT = _nowS; try { activeSnap = findAutoSnap(t.clientX, targetY); } catch (_) { activeSnap = null; } }
            } else { activeSnap = null; }
            cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(t.clientX, targetY);
            if (!window.__scLiveT || performance.now() - window.__scLiveT > 150) {
                window.__scLiveT = performance.now();
                updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
                snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + (window.SC_snapName ? window.SC_snapName(activeSnap.type) : activeSnap.type)) : 'SNAP: SEARCHING');
            }
            render();
        }
    } else if (e.touches.length === 2 && initialPinchDist) {
        const t0 = e.touches.item(0);
        const t1 = e.touches.item(1);
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const cx = (t0.clientX + t1.clientX) / 2;
        const cy = (t0.clientY + t1.clientY) / 2;
        const wBefore = screenToWorld(cx, cy);
        const _s0 = scale, _ox0 = offsetX, _oy0 = offsetY;
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, initialScale * (dist / initialPinchDist)));
        const sAfter = worldToScreen(wBefore.e, wBefore.n);
        offsetX += (cx - sAfter.x);
        offsetY += (cy - sAfter.y);
        /* v3493: a pinch is a zoom of the picture that is already on screen, so the canvas element is scaled and moved by
           the compositor instead of being redrawn (a full frame is 460 ms on a 25k board). The real frame is rebuilt
           200 ms after the last pinch move, which is also when the transform is cleared. */
        /* v3900-H (Main 26 Dec, measured): below 1.5 px per drawing unit the viewport culling has almost nothing to
           remove - 0% of the 51,807 items culled at fit, 5.2% at 1.0, then 42.1% at 1.5 and 72.5% at 2.59 - so a drawn
           gesture frame there costs the whole board (p95 88-108 ms). In that band the pinch shows the last drawn frame
           stretched and moved, exactly as the live build does, and the full frame lands on settle. At 1.5 and above the
           frame is drawn and follows the finger as v3897 does (p95 18.5 ms measured at 6). */
        if (window.__scPinchStretch === undefined) window.__scPinchStretch = (scale < 1.5);
        /* v4111 (Main 10:46, measured on the video and in the lab): handing the pinch to the compositor left the drawing area
           nearly empty while the fingers were down - lit pixels fell 40,121 -> 19,355 -> 4,224 and the canvas bitmap itself
           went to zero for ~70 frames. The picture now stays on the canvas at every scale: the frame is drawn (coarse LOD,
           at most one every 120 ms so the cost is bounded) and no compositor stretch is applied. */
        if (window.__scPinchStretch) { try { if (window.__scOrigTf !== undefined) { canvas.style.transform = window.__scOrigTf || ''; window.__scOrigTf = undefined; } } catch (_) { } }
        render();
    }
});

/* v3822: the cheap-frame guard above is live only while a finger is down. When the fingers lift, one full frame is drawn
   after the view has stopped changing: the settle is re-armed for as long as scale or offsets keep moving, so the frame
   the user is left with is always a complete redraw of the final view (measured: without this, a pinch left a frame that
   was one move out of date). */
/* v3843 (Main): a read-only view of the current view for the reviewer's harness - {scale, offsetX, offsetY} read from the
   live variables, no copy, no write path, and nothing in the app reads it. */
try { Object.defineProperty(window, '__scView', { configurable: true, get: function () { return { scale: scale, offsetX: offsetX, offsetY: offsetY }; } }); } catch (_) { }
window.__scSettleRun = function () {
    window.__scSettleT = null;
    window.__scPinchStretch = undefined;
    const key = scale + '|' + offsetX + '|' + offsetY;
    if (key !== window.__scSettleKeyAt) { window.__scScheduleSettle(); return; }
    window.__scSettleDone = key;
    window.__scGesture = 0;
        try { if (window.__scOrigTf !== undefined) { canvas.style.transform = window.__scOrigTf || ''; window.__scOrigTf = undefined; } } catch (_) { }
        try { window.__scSnapEnts = null; window.__scDmg = null; window.__scDmgRestore = null; } catch (_) { }
        /* v3995 (Main 01:09): the clear is GONE. It emptied the visible canvas and then handed the frame to the sliced
           painter, which paints 8 bands on a hidden canvas across 8 separate tasks - measured: the drawing area showed
           0.00% lit for 650 ms+ after a tap on the 51,807-item board ("any tap makes the board vanish for seconds").
           The settle frame needs no clear: drawGrid() clears the whole canvas at the start of every frame, and the
           sliced path blits a full-canvas image over it. Nothing else about the frame changes. */
        /* (removed) */
        try { render(); } catch (_) { }
        /* v3827: and the cache is taken from the settled frame, so the next gesture starts from the picture on screen
           (measured before this: the cache still held 181,791 lit pixels after the settle had drawn 12,067). */
        try { _scRecache(); } catch (_) { }
};
window.__scScheduleSettle = function () {
    window.__scSettleKeyAt = scale + '|' + offsetX + '|' + offsetY;
    if (window.__scSettleT) clearTimeout(window.__scSettleT);
    window.__scSettleT = setTimeout(function () {
        if (window.__scSettleDone === window.__scSettleKeyAt) { window.__scSettleT = null; return; }
        try { window.__scSettleRun(); } catch (_) { window.__scSettleT = null; }
    }, 260);
};
['touchend', 'touchcancel', 'pointerup', 'pointercancel', 'mouseup'].forEach(function (ev) {
    addEventListener(ev, function () {
        if (!window.__scGesture) return;
        try { window.__scScheduleSettle(); } catch (_) { }
        /* v3843 (Main, item 7): the strip a drag exposed stayed bare until the 260 ms settle timer fired - measured on
           v3842 at 412: the exposed band held 0 ink pixels at +70 ms after the finger lifted and 12,799 at +600 ms, and
           the whole canvas gained 16,517 lit pixels in between. The settled frame is drawn on the next frame instead, so
           the picture is complete the moment the finger lifts; the timer stays as the fallback for a view that is still
           moving, and __scSettleDone keeps one settled frame per view. No layout, button, size or order changes. */
        try { (window.requestAnimationFrame || setTimeout)(function () { try { if (window.__scSettleDone !== window.__scSettleKeyAt) window.__scSettleRun(); } catch (_) { } }); } catch (_) { }
    }, { passive: true, capture: true });
});
canvas.addEventListener('touchend', () => {
/* v4090 (Main 08:31, D3 measured: after the FIRST tap the canvas stopped updating - the hash stayed 8a702936 through
   ERASE, undo, Escape, «إعادة رسم» and a direct SC_renderNow, while entities went 51,807 -> 51,806 -> 51,807). Cause:
   touchstart sets __scGesture = 1 ("nothing is drawn inside a gesture except the blit"), and only the settle path that
   follows a MOVE clears it. A tap never moves, so the flag stayed 1 for the rest of the session and every later frame
   took the gesture path. A tap ends the gesture here, so the next frame draws. */
try { if (!window.__scGestureMove) window.__scGesture = 0; } catch (_) { }
/* v3705 (Main 01:18, the owner's answer): a tap that does not complete ID POINT used to say nothing at all - the bar kept
   whatever the previous command had written there. The message is written only when ID POINT is the command running and the
   tap produced no mark; a normal pan, select or move never reaches it. */
function scIdPointNoMark() {
    try {
        var ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar');
        var msg = ar ? '\u0644\u0645 \u062a\u064f\u0633\u062c\u0651\u0644 \u0646\u0642\u0637\u0629. \u0627\u0636\u063a\u0637 \u0636\u063a\u0637\u0629 \u0648\u0627\u062d\u062f\u0629 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645.'
                         : 'No point recorded. Tap once on the drawing.';
        var el = document.getElementById('cmdPrompt'); if (el) el.innerText = msg;
        var pr = document.querySelector('#scCmdBar .pr'); if (pr) pr.innerText = msg;
    } catch (e) { }
}
    try { window.__scPrevFrom = null; } catch (_) { } // v3973: the drag preview ends with the gesture
    if (window.SC_skipTap) { window.SC_skipTap = false; showCrosshair = false; render(); return; } // precision drag release (js/precise.js)
    /* v3527: the finger is up - the picture is redrawn once from the entities, so the frame the drag left behind is
       complete immediately instead of waiting for the 200 ms settle timer. */
    if (isDragging) { isDragging = false; try { render(); } catch (_) {} if (activeTool === 'idPoint') scIdPointNoMark(); return; }
    if (showCrosshair && activeTool !== 'pan') {
        if (activeTool === 'idPoint') {
            if (window.SC_idPick) window.SC_idPick(cursorWorld, activeSnap); else {
            const lbl = activeSnap ? activeSnap.id : ('ID_' + (idTags.length + 1));
            idTags.push({ label: lbl, e: cursorWorld.e, n: cursorWorld.n, z: cursorWorld.z });
            cmdPrompt.innerText = 'ID PINNED (Use EDIT -> Delete to remove)'; }
        } else if (toolHandlers.has(activeTool)) {
            /* v4080 (Main 07:58, D5 measured): a tap that commits an item must leave a frame that shows it. The frame that
               followed the commit drew the board as it was before it (measured twice: count 51,808, picture 5eca5e75, and
               «إعادة رسم» then drew a04b3d9e), because the command-frame shortcuts inside base() were still armed by the
               running command. A tap that changes the item count asks for a real full frame. */
            const _n0 = (typeof entities !== 'undefined') ? entities.length : -1;
            toolHandlers.get(activeTool)(cursorWorld);
            /* v4081 (Main 07:58, D5): the frame that showed a committed line also carried the rubber band of the step that
               had just ended - measured 391,415 lit bytes against 387,012 for the same board on the next frame, i.e. the
               preview line and its distance label drawn one more time. The preview starts again from the new state on the
               next move, so it is cleared with the step. */
            try { window.__scPrevFrom = null; } catch (_) { }
            try { if ((typeof entities !== 'undefined') && entities.length !== _n0) { window.__scForceFull = 1; window.__scNoBlit = 1; } } catch (_) { }
        }
        showCrosshair = false;
        activeSnap = null;
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        render();
    } else if (activeTool === 'idPoint') { scIdPointNoMark(); }
    initialPinchDist = null;
});

// =========================================================================
// MOUSE SUPPORT (desktop testing / stylus) - mirrors the touch logic
// =========================================================================
let lastTouchTime = 0;
// Compatibility mouse events fire AFTER touchend (also after a long hold with the loupe): measure the 700ms guard from the
// END of the touch, not only from its start, or a held pick is registered twice (hold-release = base AND destination).
['touchmove', 'touchend', 'touchcancel'].forEach(ev => canvas.addEventListener(ev, () => { lastTouchTime = Date.now(); }, true));
let isMouseDragging = false;
let mouseDownOnTool = false;

canvas.addEventListener('mousedown', e => {
    if (Date.now() - lastTouchTime < 700) return;
    // v300 (Main 07:40): with Pan lit (window.SC_panOn) a LEFT drag on the canvas pans the view, and the middle button
    // pans from any tool. Before this the drag only panned when activeTool === 'pan', which the resting Pan button never set.
    const _panDrag = (e.button === 0 && (activeTool === 'pan' || !!window.SC_panOn)) || e.button === 1;
    if (e.button !== 0 && !_panDrag) return;
    closeDropdowns();
    if (_panDrag) {
        isMouseDragging = true;
        lastTouchX = e.clientX;
        lastTouchY = e.clientY;
        const w = screenToWorld(e.clientX, e.clientY);
        updateLiveCoords(w.e, w.n, w.z);
    } else {
        mouseDownOnTool = true;
        showCrosshair = true;
        activeSnap = findAutoSnap(e.clientX, e.clientY);
        cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(e.clientX, e.clientY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
        updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + (window.SC_snapName ? window.SC_snapName(activeSnap.type) : activeSnap.type)) : 'SNAP: SEARCHING');
        render();
    }
});

canvas.addEventListener('mousemove', e => {
    if (Date.now() - lastTouchTime < 700) return;
    if (activeTool === 'pan' || isMouseDragging) {
        const w = screenToWorld(e.clientX, e.clientY);
        updateLiveCoords(w.e, w.n, w.z);
        if (isMouseDragging) {
            offsetX += (e.clientX - lastTouchX);
            offsetY += (e.clientY - lastTouchY);
            lastTouchX = e.clientX;
            lastTouchY = e.clientY;
            panBlit(); /* v3527: the same cheap move the finger uses - a full frame on every mouse move is what made the drag shake */
        }
    } else {
        showCrosshair = true;
        activeSnap = findAutoSnap(e.clientX, e.clientY);
        cursorWorld = activeSnap ? { e: activeSnap.e, n: activeSnap.n, z: activeSnap.z } : screenToWorld(e.clientX, e.clientY); if (window.SC_orthoApply && !activeSnap) cursorWorld = SC_orthoApply(cursorWorld);
        updateLiveCoords(cursorWorld.e, cursorWorld.n, cursorWorld.z);
        snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : (activeSnap ? ('SNAP: ' + (window.SC_snapName ? window.SC_snapName(activeSnap.type) : activeSnap.type)) : 'SNAP: SEARCHING');
        render();
    }
});

canvas.addEventListener('mouseup', e => {
    if (Date.now() - lastTouchTime < 700) return;
    if (isMouseDragging) { isMouseDragging = false; return; } // also the middle button ends its pan here
    if (e.button !== 0) return;
    if (mouseDownOnTool && !showCrosshair && activeTool === 'idPoint') scIdPointNoMark();
    if (mouseDownOnTool && showCrosshair && activeTool !== 'pan') {
        if (activeTool === 'idPoint') {
            if (window.SC_idPick) window.SC_idPick(cursorWorld, activeSnap); else {
            const lbl = activeSnap ? activeSnap.id : ('ID_' + (idTags.length + 1));
            idTags.push({ label: lbl, e: cursorWorld.e, n: cursorWorld.n, z: cursorWorld.z });
            cmdPrompt.innerText = 'ID PINNED (Use EDIT -> Delete to remove)'; }
        } else if (toolHandlers.has(activeTool)) {
            toolHandlers.get(activeTool)(cursorWorld);
        }
        mouseDownOnTool = false;
        render();
    }
});

canvas.addEventListener('mouseleave', () => {
    isMouseDragging = false;
    mouseDownOnTool = false;
    if (activeTool !== 'pan') { showCrosshair = false; activeSnap = null; render(); }
});

canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const wBefore = screenToWorld(e.clientX, e.clientY);
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const _ws0 = scale, _wox0 = offsetX, _woy0 = offsetY;
    scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
    const sAfter = worldToScreen(wBefore.e, wBefore.n);
    offsetX += (e.clientX - sAfter.x);
    offsetY += (e.clientY - sAfter.y);
    /* v4051 (Main 16:26): the wheel shows the picture that is already drawn, scaled by the compositor, on the same step - and
       the real frame lands once, 100 ms after the last step, from the same code. Zoom factor, view numbers and final frame
       unchanged. */
    try { if (window.SC_zoomBlit && window.SC_zoomBlit(_ws0, _wox0, _woy0, 100)) return; } catch (_) { }
    render();
}, { passive: false });

function populateSnapMenu() {
    const grid = document.getElementById('gridSnap');
    if (!grid) return;
    const items = new Array(
        { k: 'node', t: 'Node (Point)' },
        { k: 'end', t: 'Endpoint' },
        { k: 'mid', t: 'Midpoint' },
        { k: 'cen', t: 'Center' },
        { k: 'int', t: 'Intersection' },
        { k: 'quad', t: 'ربع دائرة (Quadrant)' },
        { k: 'per', t: 'Perpendicular' },
        { k: 'tan', t: 'مماس لدائرة (Tangent)' },
        { k: 'near', t: 'Nearest on Line' }
    );
    grid.innerHTML = '';
    items.forEach(it => {
        const btn = document.createElement('div');
        btn.className = 'drop-btn' + (snapConfig[it.k] === false ? '' : ' on');
        btn.innerText = it.t;
        btn.onclick = () => {
            snapConfig.enabled = true;
            const cur = Reflect.get(snapConfig, it.k);
            Reflect.set(snapConfig, it.k, !cur);
            btn.classList.toggle('on', !cur);
            snapStatus.innerText = snapConfig.enabled === false ? 'AUTO-SNAP: OFF' : 'AUTO-SNAP: ON';
        };
        grid.appendChild(btn);
    });
}

function toggleDropdown(id) {
    const el = document.getElementById(id);
    const isOpen = (el.style.display === 'block');
    closeDropdowns();
    if (!isOpen) el.style.display = 'block';
}

function closeDropdowns() {
    document.querySelectorAll('.sub-dropdown').forEach(d => d.style.display = 'none');
}

// Leaving a command (Cancel, Esc, another tool, Pan) never throws away drawn work:
// a polyline with 2+ picked vertices is kept as a polyline.
function SC_keepPending() {
    if (window.__scKeeping) return; window.__scKeeping = true;
    try {
        if (activeTool === 'pline' && stepPoints.length >= 2 && toolHandlers.has('pline_finish')) {
            const n = stepPoints.length;
            toolHandlers.get('pline_finish')();
            stepPoints = new Array();
            cmdPrompt.innerText = 'POLYLINE KEPT (' + n + ' pts)';
        }
    } catch (e) {} finally { window.__scKeeping = false; }
}
window.SC_keepPending = SC_keepPending;

function activateTool(toolName, promptText) {
    SC_keepPending();
    closeDropdowns();
    /* v3895: a tool switch repainted all 51,807 items and changed 0 pixels on a settled board (measured at 4x: 260-371 ms
       of the 342-479 ms a press costs). The repaint is kept exactly where it has something to erase or clear: a polyline
       preview in progress, a live selection, or a crosshair on the canvas. */
    var _scHadPts = !!(stepPoints && stepPoints.length);
    var _scHadSel = false; try { _scHadSel = !!(typeof selectedIndices !== 'undefined' && selectedIndices && selectedIndices.size > 0); } catch (_e0) { }
    var _scHadCross = !!showCrosshair;
    activeTool = toolName;
    stepPoints = new Array();
    btnFinish.style.display = 'none';
    btnCancel.style.display = 'inline-block';
    /* v3606 (Main 19:48): the command bubble was English in Arabic mode. Mando's rule: the language alone when the strip is one
       line - a second line would change the strip's height. Tool name stays Latin, the words are MSA. */
    var _cName = String(toolName).replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase();
    var _cAr = false; try { _cAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (localStorage.getItem('sc_lang') === 'ar'); } catch (e) { }
    cmdPrompt.innerText = promptText || (_cAr ? ('أمر: ' + (function (nm) { var t = ''; try { t = (window.SC_arLabel && window.SC_arLabel(nm)) || (window.SC_arCmd && window.SC_arCmd(nm)) || (window.SC_AR && window.SC_AR[nm]) || ''; } catch (e) { } return String(t || nm).replace(/\(Pick \/ /, '(اختيار / ').replace(/\(font \/ height\)/, '(الخط / الارتفاع)'); })(_cName) + '. اضغط على الرسم (إلغاء للخروج)') : ('COMMAND: ' + _cName + '. Tap on the drawing (Cancel to exit)'));
    if (_scHadPts || _scHadSel || _scHadCross) render();
}

function setPanMode() {
    const _kept = (activeTool === 'pline' && stepPoints.length >= 2);
    SC_keepPending();
    closeDropdowns();
    activeTool = 'pan';
    stepPoints = new Array();
    showCrosshair = false;
    btnFinish.style.display = 'none';
    btnCancel.style.display = 'none';
    const _done = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|CANNOT)/.test(cmdPrompt.innerText || '');
    if (!_done || _kept)     cmdPrompt.innerText = _kept ? 'POLYLINE KEPT. MODE: PAN & ZOOM' : 'MODE: PAN & ZOOM';
    render();
}

function finishActiveCommand() {
    if (toolHandlers.has(activeTool + '_finish')) {
        const wasK = window.__scKeeping; window.__scKeeping = true;
        let r;
        try { r = toolHandlers.get(activeTool + '_finish')(); } finally { window.__scKeeping = wasK; }
        if (r === false) { render(); return; } // finish refused (e.g. too few points): keep the picked points and stay armed
    }
    btnFinish.style.display = 'none';
    stepPoints = new Array();
    render();
}

function openDynamicModal(key) {
    if (modalHandlers.has(key)) {
        modalHandlers.get(key)();
    } else {
        showModal('Module Loading', '<div class="res-box">Please load io_data.js module first.</div><div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>');
    }
}

function showModal(title, htmlContent) {
    const _mt = document.getElementById('modalTitle');
    _mt.innerText = title;
    { const _ar = (window.SC_arLabel ? SC_arLabel(title) : '') || (window.SC_AR && SC_AR[title]) || '';
      if (_ar && /[A-Za-z]/.test(title)) { _mt.setAttribute('data-ar', _ar); _mt.setAttribute('data-no-i18n', '1'); }
      else { _mt.removeAttribute('data-ar'); _mt.removeAttribute('data-no-i18n'); } }
    /* v3890 (owner 25/12): a sheet this large is a table with thousands of rows (the Parcel Table is 16,462). Its own
       height is certain to exceed the screen, and measuring it costs a forced layout of the whole table - 6 s on his
       file at 6x. The dialog fit reads this flag instead of measuring. Same top-anchored layout, no measurement. */
    try { window.__scBigModal = (htmlContent || '').length > 150000; } catch (_) { window.__scBigModal = false; }
    document.getElementById('modalBody').innerHTML = htmlContent;
    { const _um = document.getElementById('universalModal'); _um.style.display = 'block'; _um.classList.remove('sc-export'); } // v273: the export modal re-adds its own class
}

// v306 (Main 13:13, defect 5b): Escape closes the Save As / Export sheet. Scoped to that sheet only - it does nothing
// unless #universalModal is showing with the sc-export class - and it never calls preventDefault or stopPropagation, so the
// drawing and selection tools' own Escape handlers still run exactly as before. No other dialog changes behaviour.
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    const um = document.getElementById('universalModal');
    if (!um || !um.classList.contains('sc-export')) return;
    if (getComputedStyle(um).display === 'none' || um.style.display === 'none') return;
    closeModal();
}, false);

function closeModal() {
    { const _um = document.getElementById('universalModal'); _um.classList.remove('sc-export'); _um.style.display = 'none'; } // v306 (Main 13:04, defect 5): the export sheet's own class forces display:flex !important, so the class has to go before the sheet can come off the screen
    try { const cb = document.getElementById('calcOutBox'); if (cb) cb.removeAttribute('id'); } catch (_) {}
}

// v3636 (Main 22/12 02:42): the Import sheet stayed on screen after a successful DWG import and swallowed every tap on the
// board underneath - the Layers panel could not be opened at all. Escape now closes any open sheet (until now it worked on
// the export sheet only). It never calls preventDefault or stopPropagation, so a drawing tool's own Escape still runs exactly
// as before, and nothing about the sheet's layout, buttons or size changes.
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    const um = document.getElementById('universalModal');
    if (!um || getComputedStyle(um).display === 'none' || um.style.display === 'none') return;
    closeModal();
}, false);

// v3750 (Main 01:17): Board Info is a plain dialog (.sc-hm-dlg), not the universal sheet, so Escape left it on screen and
// it blocked the board (5 of 5 presses). Every dialog built by dlg() now answers Escape: its Cancel/Close button is clicked
// if it has one (so the caller's promise resolves exactly as a tap would), otherwise the node is removed. Nothing is
// prevented or stopped, so a drawing tool's own Escape still runs as before.
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    const open = [].slice.call(document.querySelectorAll('.sc-hm-dlg, #scLblDlg, #scImpOpts')).filter(function (d) { return getComputedStyle(d).display !== 'none'; });
    if (!open.length) return;
    const top = open[open.length - 1];
    const btn = [].slice.call(top.querySelectorAll('button')).filter(function (b) { return /\u0625\u0644\u063a\u0627\u0621|Cancel|\u0625\u063a\u0644\u0627\u0642|Close|\u2715/.test(b.textContent || ''); })[0];
    try { if (btn) { btn.click(); return; } top.remove(); } catch (_) { }
}, false);


// v257 (16): EXPORT fill, one helper. The screen fills a hatched entity with SC_drawHatch below; SVG, PNG and PDF read this
// so a filled area is never blank in an export. Solid fill = the same 0.9 alpha the screen uses. A patterned fill exports as the
// same 0.35 translucent fill the screen itself falls back to when its stripes are too dense to draw, so it is never blank either.
// Returns null for an entity with no fill. Loops are world coordinates: outer loop first, then ent.hl islands (even-odd).
window.SC_hatchFill = function (ent) {
    const h = ent && ent.hatch; if (!h) return null;
    const loops = [];
    if (ent.pts && ent.pts.length > 1) loops.push(ent.pts);
    (ent.hl || []).forEach(L => { if (L && L.length > 1) loops.push(L); });
    if (!loops.length) return null;
    return { solid: !!h.s, alpha: h.s ? 0.9 : 0.35, loops: loops };
};

// v184: HATCH fill (solid or pattern lines) for imported DWG hatches. ent.hatch = {s:1} or {l:[{a,ox,oy,sp}]}; ent.hl = extra loops (islands, even-odd).
// v257 (16): the pattern is GENERATED ONCE, here. A renderer hands in its own frame (px per world unit, its origin, its view box in its
// own pixels) and gets back segments, dots, circles and triangles in WORLD coordinates. The screen, SVG, PNG and PDF therefore draw the
// identical pattern; only the frame differs. The screen's own pixels are unchanged - its frame is the same screen space it always used.
/* v3549: the hatch pattern is a pure function of the entity's hatch data and the frame it is drawn in, but it was
   regenerated on every render - 72 ms of the ~290 ms long task after a single change on a 14,640-item board. The plan is
   now kept per entity (WeakMap, so nothing is retained after the entity goes) under a key of the frame plus a revision
   counter that only that entity's own edits bump (SC_hatchBump). A pan or zoom changes the frame and the plan is rebuilt;
   an edit to any OTHER entity leaves the cached plan valid, which is exactly the render the owner waits on.
   The screen, SVG, PNG and PDF still ask for their own frame, so a cached screen plan can never leak into an export. */
window.__scHatchRev = new WeakMap();
window.SC_hatchBump = function (ent) { try { if (ent) window.__scHatchRev.set(ent, (window.__scHatchRev.get(ent) || 0) + 1); } catch (_) { } };
const _scHatchRaw = function (ent, F) {
    const h = ent && ent.hatch; if (!h) return null;
    if (h.s) return { solid: true, alpha: 0.9 };
    const scale = F.px, offsetX = F.ox, offsetY = F.oy, x0 = F.x0, y0 = F.y0, x1 = F.x1, y1 = F.y1;
    const segs = [], dots = [], circles = [], tris = [];
    const W = (sx, sy) => ({ e: (sx - offsetX) / scale, n: (offsetY - sy) / scale });
    const pushSeg = (ax, ay, bx, by) => { const a = W(ax, ay), b = W(bx, by); segs.push(a.e, a.n, b.e, b.n); };
    const pushDot = (sx, sy) => { const a = W(sx, sy); dots.push(a.e, a.n); };
    if (h.F && h.F.length) { // AR-CONC: the real pattern, every family with origin, angle, offset and dash array (zero dash = dot)
        const wx0 = (x0 - offsetX) / scale, wx1 = (x1 - offsetX) / scale, wy0 = (offsetY - y1) / scale, wy1 = (offsetY - y0) / scale;
        const cr = [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]]; const plan = []; let total = 0, ok = true;
        for (const Fm of h.F) {
            const ux = Math.cos(Fm.a), uy = Math.sin(Fm.a), nx = -uy, ny = ux; const P = Fm.d.reduce((s, v) => s + Math.abs(v), 0);
            const pd = Fm.dx * nx + Fm.dy * ny; Fm.pd = pd; if ((!(P > 0) && Fm.d.length) || !pd || (P > 0 && P * scale < 1.5) || Math.abs(pd) * scale < 1.5) { ok = false; break; }
            const pr = cr.map(q => (q[0] - Fm.ox) * nx + (q[1] - Fm.oy) * ny); const lo = Math.min(...pr), hi = Math.max(...pr);
            const k0 = Math.ceil(Math.min(lo / pd, hi / pd)), k1 = Math.floor(Math.max(lo / pd, hi / pd));
            const span = Math.hypot(wx1 - wx0, wy1 - wy0); total += (k1 - k0 + 1) * (P > 0 ? (span / P + 1) * Fm.d.length : 1); if (total > 90000) { ok = false; break; }
            plan.push({ Fm, ux, uy, P, k0, k1 });
        }
        if (!ok) return { fallback: true, alpha: 0.35 };
        for (const p of plan) for (let k = p.k0; k <= p.k1; k++) {
            const bx = p.Fm.ox + k * p.Fm.dx, by = p.Fm.oy + k * p.Fm.dy;
            const ts = cr.map(q => (q[0] - bx) * p.ux + (q[1] - by) * p.uy); const tmin = Math.min(...ts), tmax = Math.max(...ts);
            if (!(p.P > 0)) { pushSeg(offsetX + (bx + p.ux * tmin) * scale, offsetY - (by + p.uy * tmin) * scale, offsetX + (bx + p.ux * tmax) * scale, offsetY - (by + p.uy * tmax) * scale); continue; }
            for (let t = Math.floor(tmin / p.P) * p.P; t < tmax; t += p.P) { let tt = t; for (const dv of p.Fm.d) {
                if (dv > 0) pushSeg(offsetX + (bx + p.ux * tt) * scale, offsetY - (by + p.uy * tt) * scale, offsetX + (bx + p.ux * (tt + dv)) * scale, offsetY - (by + p.uy * (tt + dv)) * scale);
                else if (dv === 0) pushDot(offsetX + (bx + p.ux * tt) * scale, offsetY - (by + p.uy * tt) * scale);
                tt += Math.abs(dv); } }
        }
        return { segs: segs, dots: dots, alpha: 0.85, lw: 1 / scale, dotR: 0.6 / scale };
    }
    if (h.k === 'conc' && h.l && h.l[0]) { // AR-CONC: small scattered dots plus short triangle ticks (AutoCAD look), not crossing lines
        const cell = h.l[0].sp * 0.5, cpx = cell * scale;
        if (cpx < 3) return { fallback: true, alpha: 0.35 };
        const wx0 = (x0 - offsetX) / scale, wx1 = (x1 - offsetX) / scale, wy0 = (offsetY - y1) / scale, wy1 = (offsetY - y0) / scale;
        const i0 = Math.floor(wx0 / cell), i1 = Math.ceil(wx1 / cell), j0 = Math.floor(wy0 / cell), j1 = Math.ceil(wy1 / cell);
        if ((i1 - i0) * (j1 - j0) > 40000) return { circles: circles, tris: tris, alpha: 1, lw: 1.5 / scale };
        const hs = (i, j, k) => { let x = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; };
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
            const sx = offsetX + (i + hs(i, j, 1)) * cell * scale, sy = offsetY - (j + hs(i, j, 2)) * cell * scale;
            if (hs(i, j, 3) < 0.34) { const r = Math.max(0.8, Math.min(cpx * 0.05, 1 * scale * 0.5 + 0.8)); const a = W(sx, sy); circles.push(a.e, a.n, r / scale); }
            else if (hs(i, j, 3) < 0.5) { const t = Math.max(2.5, cpx * 0.16), a2 = hs(i, j, 4) * 6.2832; const p1 = W(sx + Math.cos(a2) * t, sy + Math.sin(a2) * t), p2 = W(sx + Math.cos(a2 + 2.094) * t, sy + Math.sin(a2 + 2.094) * t), p3 = W(sx + Math.cos(a2 + 4.189) * t, sy + Math.sin(a2 + 4.189) * t); tris.push(p1.e, p1.n, p2.e, p2.n, p3.e, p3.n); }
        }
        return { circles: circles, tris: tris, alpha: 1, lw: 1.5 / scale };
    }
    let dense = false;
    /* v3829 (Main 24 Dec, the DXF hatch/pattern item): some imported hatches carry their pattern only in the DXF pattern
       object h.p ({n, solid, l:[{a in DEGREES, bx, by, ox, oy, d}]}) and have no h.l at all. The plan then had no geometry,
       and the frame painted the area SOLID - measured on JannahCAD_Project.dxf: at fit zoom 21 hatches drawn, 6 patterned
       and 15 solid. The families are derived here from h.p the same way the importer derives h.l (angle in radians, spacing
       = the length of the offset vector, origin = the pattern base point), so a hatch that already has h.l is untouched. */
    let _hl = h.l;
    if ((!_hl || !_hl.length) && h.p && h.p.l && h.p.l.length) {
        _hl = [];
        for (let i = 0; i < h.p.l.length; i++) {
            const Q = h.p.l[i]; if (!Q) continue;
            const ox = +Q.ox || 0, oy = +Q.oy || 0;
            const sp = Math.hypot(ox, oy);
            if (!(sp > 0)) continue;
            _hl.push({ a: (+Q.a || 0) * Math.PI / 180, ox: (+Q.bx || 0), oy: (+Q.by || 0), sp: sp });
        }
    }
    (_hl || []).forEach(L => {
        const spx = L.sp * scale; const ux = Math.cos(L.a), uy = -Math.sin(L.a), nx = -uy, ny = ux; // screen dir and normal
        if (spx < 2.5) { dense = true; return; }
        const o = { x: offsetX + L.ox * scale, y: offsetY - L.oy * scale }; const ob = o.x * nx + o.y * ny;
        const cs = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(c => c[0] * nx + c[1] * ny); const lo = Math.min(...cs), hi = Math.max(...cs);
        const k0 = Math.ceil((lo - ob) / spx), k1 = Math.floor((hi - ob) / spx); if (k1 - k0 > 600) return;
        const ext = Math.hypot(x1 - x0, y1 - y0) + 10, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        for (let k = k0; k <= k1; k++) { const d = ob + k * spx; const px = nx * d, py = ny * d; const t = (cx * ux + cy * uy); pushSeg(px + ux * t - ux * ext, py + uy * t - uy * ext, px + ux * t + ux * ext, py + uy * t + uy * ext); }
    });
    if (!segs.length && dense) return { fallback: true, alpha: 0.35 };
    return { segs: segs, dots: dots, alpha: 1, lw: 1.5 / scale, dense: dense };
};
function SC_drawHatch(ent, col) {
    const h = ent.hatch; if (!h) return;
    const P = ent.pts; let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
    const path = new Path2D(); const addLoop = pts => { pts.forEach((p, i) => { const s = worldToScreen(p.e, p.n); if (s.x < x0) x0 = s.x; if (s.x > x1) x1 = s.x; if (s.y < y0) y0 = s.y; if (s.y > y1) y1 = s.y; if (i) path.lineTo(s.x, s.y); else path.moveTo(s.x, s.y); }); path.closePath(); };
    addLoop(P); (ent.hl || []).forEach(addLoop);
    if (x1 < 0 || y1 < 0 || x0 > width || y0 > height || (x1 - x0) < 1 && (y1 - y0) < 1) return;
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col;
    if (h.s) { ctx.globalAlpha = 0.9; ctx.fill(path, 'evenodd'); ctx.restore(); return; }
    ctx.clip(path, 'evenodd');
    const pl = window.SC_hatchPlan(ent, { px: scale, ox: offsetX, oy: offsetY, x0: x0, y0: y0, x1: x1, y1: y1 });
    /* v3804 (Main 06:38, owner: the hatch must be a pattern, not a solid fill): a pattern we cannot compute (SOLID, or a plan
       with no geometry at all) keeps the solid fill it had before, so nothing can disappear. */
    if (!pl || pl.fallback || (!(pl.segs && pl.segs.length) && !(pl.dots && pl.dots.length) && !(pl.circles && pl.circles.length))) { ctx.globalAlpha = 0.9; ctx.fill(path, 'evenodd'); ctx.restore(); return; }
    ctx.lineWidth = pl.lw * scale;
    if (pl.dense) { ctx.globalAlpha = 0.35; ctx.fill(path, 'evenodd'); ctx.globalAlpha = 0.85; } else ctx.globalAlpha = pl.alpha;
    if (pl.segs && pl.segs.length) { const p2 = new Path2D(); for (let i = 0; i < pl.segs.length; i += 4) { const a = worldToScreen(pl.segs[i], pl.segs[i + 1]), b = worldToScreen(pl.segs[i + 2], pl.segs[i + 3]); p2.moveTo(a.x, a.y); p2.lineTo(b.x, b.y); } ctx.stroke(p2); }
    if (pl.dots && pl.dots.length) { const dr = (pl.dotR || 0.6 / scale) * scale; for (let i = 0; i < pl.dots.length; i += 2) { const a = worldToScreen(pl.dots[i], pl.dots[i + 1]); ctx.fillRect(a.x - dr, a.y - dr, dr * 2, dr * 2); } }
    if (pl.circles && pl.circles.length) { ctx.beginPath(); for (let i = 0; i < pl.circles.length; i += 3) { const a = worldToScreen(pl.circles[i], pl.circles[i + 1]); const r = pl.circles[i + 2] * scale; ctx.moveTo(a.x + r, a.y); ctx.arc(a.x, a.y, r, 0, 6.2832); } ctx.fill(); }
    if (pl.tris && pl.tris.length) { const tp = new Path2D(); for (let i = 0; i < pl.tris.length; i += 6) { const a = worldToScreen(pl.tris[i], pl.tris[i + 1]), b = worldToScreen(pl.tris[i + 2], pl.tris[i + 3]), c = worldToScreen(pl.tris[i + 4], pl.tris[i + 5]); tp.moveTo(a.x, a.y); tp.lineTo(b.x, b.y); tp.lineTo(c.x, c.y); tp.closePath(); } ctx.stroke(tp); }
    ctx.restore();
}
function zoomExtents() {
    const _zs0 = scale, _zox0 = offsetX, _zoy0 = offsetY; // v4051: the view the picture on screen was drawn at
    const _warm = !!window.__fitWarm; // v4052: warm-up run - cache the numbers, leave the view and the screen alone
    /* v4051 (Main 16:34, measured): a repeat Zoom Extents still walked all 51,807 entities to rebuild the box array that
       was already cached - 56 ms of the click before anything could be shown. The whole answer (scale + the two offsets)
       is cached for the document, the canvas size and the visible band it was fitted into, and a hit returns it without
       touching the entities. Same numbers, same fit: the pass and the fit box are untouched on a miss. */
    const _visTop = (function () { try { const r = document.querySelector('.top-ribbon'); if (r) { const b = r.getBoundingClientRect(); if (b.bottom > 40 && b.bottom < height) return Math.round(b.bottom); } } catch (_) {} return T; })();
    const _visBot = (function () { try { const tb = document.getElementById('scDwgTabs'); if (tb) { const r = tb.getBoundingClientRect(); if (r.top > _visTop + 50 && r.top <= height) return Math.round(r.top); } const ad = document.getElementById('scAdSlot'); if (ad) { const r = ad.getBoundingClientRect(); if (r.top > _visTop + 50 && r.top <= height) return Math.round(r.top); } } catch (_) {} return B; })();
    const _fitKey = entities.length + ':' + (window.__entRev || 0) + ':' + width + ':' + height + ':' + _visTop + ':' + _visBot;
    try {
        const _fr = window.__fitRes;
        if (_fr && _fr.k === _fitKey) {
            scale = _fr.s; offsetX = _fr.ox; offsetY = _fr.oy;
            if (window.SC_zoomBlit && window.SC_zoomBlit(_zs0, _zox0, _zoy0, 100)) return;
            render(); return;
        }
    } catch (_) { }

    // v77: AutoCAD ZOOM Extents: every entity (points, lines, polylines, rects, circles, arcs, text, leaders) and ID tags,
    // fitted into the free drawing area (between the left column, the right dock and the top bar) with a small margin.
    let minE = Infinity, maxE = -Infinity, minN = Infinity, maxN = -Infinity, hasData = false;
    const expand = (e, n) => {
        if (!isFinite(e) || !isFinite(n)) return;
        hasData = true;
        if (e < minE) minE = e; if (e > maxE) maxE = e;
        if (n < minN) minN = n; if (n > maxN) maxN = n;
    };
    /* v3757 (Main 23 Dec 03:52): the outlier-resistant fit cost 126 ms per call on a 51,807-item board because every call
       rebuilt every entity's box (objects and closures) and sorted the whole size list. Now: one allocation-free pass into
       four Float32Arrays (the same box definitions as before), a sampled median for the threshold (the full sort only for
       boards of 4,096 items or fewer, so small boards keep the exact v3756 result), a second pass over the typed arrays,
       and the answer is CACHED for the document - keyed on the entity count and the history revision that every mutation
       bumps - so a repeat Zoom Extents is free. Same bounds, same fit numbers as v3756. */
    const _n = entities.length;
    const _A = new Float32Array(_n * 4);
    for (let _i = 0; _i < _n; _i++) {
        const _e = entities[_i]; let e0, e1, n0, n1;
        const _t = _e.type;
        if (_t === 'point' || _t === 'text') { e0 = e1 = _e.e; n0 = n1 = _e.n; }
        else if (_t === 'line' || _t === 'leader') { const p1 = _e.p1, p2 = _e.p2; if (!p1 || !p2) { _A[_i * 4] = NaN; continue; } e0 = p1.e < p2.e ? p1.e : p2.e; e1 = p1.e < p2.e ? p2.e : p1.e; n0 = p1.n < p2.n ? p1.n : p2.n; n1 = p1.n < p2.n ? p2.n : p1.n; }
        else if (_t === 'pline' || _t === 'rect') { const pts = _e.pts; if (!pts || !pts.length) { _A[_i * 4] = NaN; continue; } e0 = e1 = pts[0].e; n0 = n1 = pts[0].n; for (let k = 1; k < pts.length; k++) { const p = pts[k]; if (p.e < e0) e0 = p.e; if (p.e > e1) e1 = p.e; if (p.n < n0) n0 = p.n; if (p.n > n1) n1 = p.n; } }
        else if (_t === 'circle' || _t === 'arc') { const c = _e.center, r = _e.radius; if (!c || !isFinite(r)) { _A[_i * 4] = NaN; continue; } e0 = c.e - r; e1 = c.e + r; n0 = c.n - r; n1 = c.n + r; }
        else { _A[_i * 4] = NaN; continue; }
        _A[_i * 4] = e0; _A[_i * 4 + 1] = e1; _A[_i * 4 + 2] = n0; _A[_i * 4 + 3] = n1;
        if (!isFinite(e0) || !isFinite(n0)) continue;
        hasData = true;
        if (e0 < minE) minE = e0; if (e1 > maxE) maxE = e1; if (n0 < minN) minN = n0; if (n1 > maxN) maxN = n1;
    }
    if (typeof idTags !== 'undefined') idTags.forEach(t => expand(t.e, t.n));
    /* the fit box, cached per document revision */
    try {
        const _key = _n + ':' + (window.__entRev || 0);
        let _box = window.__fitBox;
        if (!_box || _box.key !== _key) {
            let rE0 = Infinity, rE1 = -Infinity, rN0 = Infinity, rN1 = -Infinity;
            const _step = Math.max(1, Math.floor(_n / 4096));
            const _S = [];
            for (let i = 0; i < _n; i += _step) { const b = _A[i * 4]; if (b !== b) continue; const sw = Math.max(_A[i * 4 + 1] - b, _A[i * 4 + 3] - _A[i * 4 + 2]); if (sw > 0) _S.push(sw); }
            _S.sort((x, y) => x - y);
            const _med = _S.length ? _S[_S.length >> 1] : 0;
            /* same formula as v3756 (the 90th percentile is the median of the tail that starts at 90% of the ENTITY count),
               so the fit numbers stay identical to the published v3756: x1.4 / x4.6 / x0.56 / x1.2. */
            const _tail = _S.slice(Math.floor(_n * 0.9));
            const _p90 = _tail.length ? _tail[_tail.length >> 1] : _med;
            const _lim = Math.max(_med * 50, _p90 * 5);
            if (_lim > 0) {
                for (let i = 0; i < _n; i++) {
                    const b = _A[i * 4]; if (b !== b) continue;
                    if (Math.max(_A[i * 4 + 1] - b, _A[i * 4 + 3] - _A[i * 4 + 2]) > _lim) continue;
                    if (b < rE0) rE0 = b; if (_A[i * 4 + 1] > rE1) rE1 = _A[i * 4 + 1];
                    if (_A[i * 4 + 2] < rN0) rN0 = _A[i * 4 + 2]; if (_A[i * 4 + 3] > rN1) rN1 = _A[i * 4 + 3];
                }
            }
            _box = window.__fitBox = { key: _key, rE0: rE0, rE1: rE1, rN0: rN0, rN1: rN1 };
        }
        if (_box && isFinite(_box.rE0) && isFinite(_box.rN0)) {
            const _rSpan = Math.max(_box.rE1 - _box.rE0, _box.rN1 - _box.rN0), _fSpan = Math.max(maxE - minE, maxN - minN);
            if (_rSpan > 0 && _fSpan > _rSpan * 20) { minE = _box.rE0; maxE = _box.rE1; minN = _box.rN0; maxN = _box.rN1; }
        }
    } catch (_) {}
    // v93: after a big DWG import the first views fit the MAIN drawing (stray far-away items would shrink it to dots); Zoom All later shows everything
    try { const z = window.SC_zoomClip; if (z && Date.now() < z.until) { minE = z.minE; maxE = z.maxE; minN = z.minN; maxN = z.maxN; hasData = true; } } catch (e) {}
    // free area of the board (px)
    /* v3626 (Main 21:45, Mando 21:01 «اللوحه تكمل تحت الأيقونات لحد كل الشاشه من فوق»): the fit used B = height - 12,
       i.e. the bottom of the CANVAS - but the last 150 px of the canvas are the reserved ad band (#scAdSlot, which paints
       its own background over the grid), so a height-limited drawing was fitted into a strip that is not visible. B is now
       the top of the visible drawing area: the ad band's top, else the drawing-tabs row's top, else height - 12. Nothing
       about the layout changes - the ad band keeps its 150 px and its place, the bars keep theirs. */
    const L = 66, R = width - 78, T = (window.SC_notesTop || 104) + 8, B = (function () {
        try {
            const ad = document.getElementById('scAdSlot');
            if (ad) { const r = ad.getBoundingClientRect(); if (r.height > 2 && r.top > 80) return Math.round(r.top) - 2; }
            const tb = document.getElementById('scDwgTabs');
            if (tb) { const r = tb.getBoundingClientRect(); if (r.height > 2 && r.top > 80) return Math.round(r.top) - 2; }
        } catch (e) { }
        return height - 12;
    })();
    const aw = Math.max(80, R - L), ah = Math.max(80, B - T);
    // v284 (Main): Zoom All fills the SCREEN, not the narrow strip between the side bars. Fitting to aw/ah
    // left a wide drawing at 38% (240) / 59% (390) of the canvas width, which reads as a tiny drawing.
    // 0.92 leaves a 4% margin on each side and lands inside the 85-95% target in the longer direction.
    // v283+1 (review): the height budget is the FREE BAND between the top bar and the bottom bar, not the whole
    // canvas: a height-limited drawing ran off the canvas (1280x800: 81..817, 390x844: 71..848) and started
    // under the toolbar. The width still uses the whole screen (a wide drawing must not be a thin strip).
    const fw = Math.max(80, Math.round(width * 0.92)), fh = Math.max(80, Math.round((B - T) * 0.96));
    if (!hasData) { if (_warm) return; offsetX = width / 2; offsetY = height / 2; scale = 10; render(); return; }
    const spanE = maxE - minE, spanN = maxN - minN;
    if (!isFinite(spanE) || !isFinite(spanN) || Math.abs(minE) > 1e15 || Math.abs(maxE) > 1e15 || Math.abs(minN) > 1e15 || Math.abs(maxN) > 1e15) { if (_warm) return; offsetX = width / 2; offsetY = height / 2; scale = 10; render(); return; } // absurd extents cannot be fitted
    if (Math.max(spanE, spanN) < 0.5) {
        // a single point or a tiny drawing: keep a usable scale (AutoCAD keeps the view size), center it
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.max(scale, 20)));
    } else {
        const fit = Math.min(fw / Math.max(spanE, 1e-9), fh / Math.max(spanN, 1e-9));
        scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, fit));
    }
    /* v3757 (Main 23 Dec 03:53): the fit was centred on the free band between the side rails (L..R, T..B), which put the
       drawing's centre at (172.3, 493.2) on a 412-wide canvas whose centre is (206.0, 412.5) - 33.7 px left and 80.7 px
       down. It is centred on the CANVAS centre now, with the same scale and the same fit box, so the drawing sits in the
       middle of the screen. Nothing about the scale, the margins or the content changed. */
    /* v3759 (Main 23 Dec 04:09, measured by the tester with SC_idMarkArr bounds - no ink threshold): the drawing was
       centred on the CANVAS element (0..915), whose centre is 457.5, while the area the user can see runs from the bottom
       of the top ribbon to the top of the drawing-tabs row - centre 411.5. On the owner's file the bounds centre sat at
       456.2, i.e. 44.7 px below the visible centre. Both edges are now MEASURED from the live elements (the same rule
       _ribBand() uses), never a fixed number. The scale, the fit box and the margins are untouched. */
    offsetX = width / 2 - ((minE + maxE) / 2) * scale;
    offsetY = (_visTop + _visBot) / 2 + ((minN + maxN) / 2) * scale;
    try { window.__fitRes = { k: _fitKey, s: scale, ox: offsetX, oy: offsetY }; } catch (_) { }
    if (_warm) { scale = _zs0; offsetX = _zox0; offsetY = _zoy0; return; }
    /* v4051 (Main 16:26): the picture changes on screen IMMEDIATELY - the frame that is already drawn is scaled and
       moved by the compositor to the new fit (the same preview the pinch has used since v3493) - and the real frame is built
       once, 100 ms later, by the same code. The final picture is identical: the preview is the same canvas at the new view,
       the real frame replaces it. Falls back to the old immediate render when there is nothing to preview. */
    try { if (window.SC_zoomBlit && window.SC_zoomBlit(_zs0, _zox0, _zoy0, 100)) return; } catch (_) { }
    render();
}
/* v4052 (Main 16:43): the first Zoom Extents after a file opens built the bounds of all 51,807 entities inside the click -
   82 ms measured here, 250-600 ms on a slower machine - so the picture could not change until it finished. The same numbers
   are now computed in idle time once the board is loaded, and again whenever the document revision changes, so the click
   always finds the cached answer and the preview is immediate. The warm run saves and restores the view and draws nothing. */
(function () {
    /* v4053 (Main 17:28, measured by the reviewer): the warm-up ran as soon as a few entities existed and stole main-thread
       time from the build itself - done->entities went from 1,118 ms (v4044) to 1,279 ms (+161 ms). It now waits until the
       board has been STILL for 2 s (no change in the entity count) before it touches anything, so it can never compete with
       the load. */
    let lastKey = null, tries = 0, lastLen = -1, stableAt = 0;
    const rev = () => (window.__entRev || 0);
    function warm() {
        try {
            if (typeof entities === 'undefined' || !entities || entities.length < 2) return false;
            const k = entities.length + ':' + rev();
            if (k === lastKey) return true;
            const cur = window.__fitRes;
            if (cur && typeof cur.k === 'string' && cur.k.indexOf(k + ':') === 0) { lastKey = k; return true; }
            window.__fitWarm = 1;
            try { zoomExtents(); } finally { window.__fitWarm = 0; }
            lastKey = k;
            return true;
        } catch (_) { window.__fitWarm = 0; return true; }
    }
    function tick() {
        try {
            const n = (typeof entities !== 'undefined' && entities) ? entities.length : 0;
            if (n !== lastLen) { lastLen = n; stableAt = performance.now(); }
            if (n >= 2 && stableAt && performance.now() - stableAt >= 2000) {
                const idle = window.requestIdleCallback;
                if (idle) idle(function () { warm(); }, { timeout: 1500 }); else warm();
            }
        } catch (_) { }
        if (++tries < 600) setTimeout(tick, 400);
    }
    setTimeout(tick, 600);
})();

function cyclePrecision() {
    PRECISION = (typeof PRECISION !== 'number' || PRECISION >= 6 || PRECISION < 0) ? 0 : PRECISION + 1; // v263: 0,1,2,3,4,5,6 in order, then back to 0 (display only)
    const btn = document.getElementById('btnPrec');
    if (btn) btn.innerText = (0).toFixed(PRECISION) + 'm';
    try { if (window.SC_setPref) window.SC_setPref('precision', PRECISION); } catch (_) { } // the user's choice survives a reload (same key the Settings chips write)
    render();
}

populateSnapMenu();
resizeCanvas();
// =========================================================================
// [END OF core.js]
// =========================================================================

// ---------------------------------------------------------------------------
// v75: Arabic-Indic / Persian digits and Arabic separators typed on a phone keyboard are converted to ASCII
// in every text field and textarea (typing and paste), so no parser ever sees them.
// ---------------------------------------------------------------------------
(function () {
    const MAP = c => { const x = c.charCodeAt(0); return x >= 0x660 && x <= 0x669 ? String(x - 0x660) : String(x - 0x6F0); };
    window.SC_normDigits = function (s, numericLike) {
        s = String(s == null ? '' : s).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, MAP);
        if (numericLike === false) return s;
        if (/^[\s\d.,\u066B\u066C\u060C+\-eE;:]*$/.test(s)) s = s.replace(/\u066B/g, '.').replace(/[\u066C\u060C]/g, ',');
        return s;
    };
window.SC_hatchPlan = function (ent, F) {
    try {
        if (!ent) return null;
        const sig = F.px + '|' + F.ox + '|' + F.oy + '|' + F.x0 + '|' + F.y0 + '|' + F.x1 + '|' + F.y1 + '|' + ((window.__scHatchRev && window.__scHatchRev.get(ent)) || 0);
        let cc = window.__scHatchCache; if (!cc) cc = window.__scHatchCache = new WeakMap();
        const hit = cc.get(ent);
        if (hit && hit.sig === sig) { window.__scHatchHit = (window.__scHatchHit || 0) + 1; return hit.plan; }
        const plan = _scHatchRaw(ent, F);
        cc.set(ent, { sig: sig, plan: plan });
        window.__scHatchMiss = (window.__scHatchMiss || 0) + 1;
        return plan;
    } catch (_) { return _scHatchRaw(ent, F); }
};
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
        if (el.tagName === 'INPUT' && !/^(text|tel|search|)$/.test(el.type || '')) return;
        const v = el.value;
        if (!/[\u0660-\u0669\u06F0-\u06F9\u066B\u066C\u060C]/.test(v)) return;
        const nv = window.SC_normDigits(v);
        if (nv === v) return;
        let a = null, b = null; try { a = el.selectionStart; b = el.selectionEnd; } catch (x) {}
        el.value = nv;
        try { if (a != null) el.setSelectionRange(a, b); } catch (x) {}
    }, true);
})();

// ===== js/draw.js =====
// v126: AutoCAD current layer: when a drawing with layer '0' is loaded, new objects go on '0' (drawing's own layer/colour); otherwise the app defaults.
// v283 (Main 01:49): a new item goes on the CURRENT layer, like AutoCAD. Before, the layer was chosen by item type
// (line -> LINES, circle -> DESIGN) and the Layers window's "CURRENT LAYER ... New items go on it" was never applied.
// v283 (Main 01:53): like AutoCAD - layer "0" is the default current layer and every new item goes on the current
// layer. The per-type assignment (line -> LINES, circle -> DESIGN) is gone.
window.SC_dl = function (d) {
    try {
        if (!layers.has('0')) layers.set('0', { color: '#8b949e', visible: true, locked: false });
        if (window.SC_curLayer && layers.has(window.SC_curLayer)) return window.SC_curLayer;
        return '0';
    } catch (_) { return d; }
};
// v123: new text follows the loaded drawing (AutoCAD: same text height, current layer). Height = the drawing's most common text height; layer '0' (AutoCAD default CLAYER) when the drawing has imported text.
/* v4168 (owner's order, item 8: "حجمها أكبر من تنسيق اللوحة ... وشكلها مختلف"): a shape drawn on an existing drawing took no
   colour and no lineweight of its own, so it rendered with the app's defaults while every line around it carried the drawing's
   own colour and weight. The new shape now takes the drawing's most common line colour and lineweight. The layer is NOT touched:
   that is the user's choice, not a look. Text height is already handled by SC_drawingTextStyle below, which returns the height
   the drawing itself uses most. */
window.SC_boardLineStyle = function () {
    try {
        const c = {}, l = {}; let n = 0;
        for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (!e) continue;
            if (e.type === 'line' || e.type === 'pline' || e.type === 'rect' || e.type === 'circle' || e.type === 'arc') {
                if (e.color) { c[e.color] = (c[e.color] || 0) + 1; n++; }
                if (e.lw != null) { const k = (+e.lw).toPrecision(3); l[k] = (l[k] || 0) + 1; }
            } }
        if (!n) return {};
        const ck = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
        const lk = Object.keys(l).sort((a, b) => l[b] - l[a])[0];
        /* measured on the 51,807-item board: 34,131 of 44,376 shapes carry NO lineweight at all and only 2,446 carry the most
           common explicit one. Setting a weight would make a new line heavier than three quarters of the drawing, so a weight
           is only taken when the drawing really does use one for most of its shapes. */
        const defined = Object.values(l).reduce((a, b) => a + b, 0);
        const lw = (defined && defined >= n * 0.5) ? +lk : undefined;
        return { color: ck, lw: lw };
    } catch (e) { return {}; }
};
window.SC_drawingTextStyle = function () {
    const c = {}, o = {}; let n = 0;
    entities.forEach(e => { if (e.type === 'text' && e.h > 0) { const k = (+e.h).toPrecision(4); c[k] = (c[k] || 0) + 1; o[k] = +e.h; n++; } });
    if (!n) return null;
    const k = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return { h: o[k], layer: layers.has('0') ? '0' : 'DESIGN' };
};
function initDrawAndEditMenus() {
    const gridDraw = document.getElementById('gridDraw');
    if (gridDraw) {
        gridDraw.innerHTML = '';
        const drawTools = new Array(
            { label: 'نقطة (Point)', fn: openUnifiedPointChoice },
            { label: 'خط (Line)', fn: () => activateTool('line', 'LINE [1/2]: Pick START point or Snap') },
            { label: 'خط متعدد (Polyline)', fn: () => activateTool('pline', 'POLYLINE: Pick points then tap FINISH') },
            { label: 'مستطيل بنقطتين (Rectangle 2-Pts)', fn: () => activateTool('rect', 'RECT [1/2]: Pick 1st corner') },
            { label: 'مستطيل مائل بثلاث نقاط (Rotated Rect 3-Pts)', fn: () => activateTool('rotRect', 'ROT-RECT [1/3]: Pick Base Start') },
            { label: 'دائرة بمركز ونصف قطر (Circle Center+R)', fn: () => activateTool('circle', 'CIRCLE [1/2]: Pick CENTER point') },
            { label: 'دائرة بقطر (Circle 2-Pts Dia)', fn: () => activateTool('circle2p', 'CIRCLE-DIA [1/2]: Pick 1st Diameter Pt') },
            { label: 'قوس بثلاث نقاط (Arc 3-Pts)', fn: () => activateTool('arc3p', 'ARC [1/3]: Pick Start Point') },
            { label: 'إزاحة موازية (Offset Parallel)', fn: () => activateTool('offset', 'OFFSET: Tap near a Line to offset') },
            { label: 'سهم توضيح (Leader)', fn: () => activateTool('leader', 'LEADER [1/2]: Pick Arrow Tip Point') },
            { label: 'نص (Text)', fn: () => activateTool('drawTextAr', 'TEXT: Pick position on screen') }
        );
        drawTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = t.fn;
            gridDraw.appendChild(btn);
        });
    }

    const gridEdit = document.getElementById('gridEdit');
    if (gridEdit) {
        gridEdit.innerHTML = '';
        const editTools = new Array(
            { label: 'Pan / Move View', fn: setPanMode },
            { label: 'Move Item', fn: () => activateTool('moveItem', 'MOVE [1/3]: Tap near item to move') },
            { label: 'Modify Point (E,N,Z)', fn: () => activateTool('modPoint', 'MODIFY: Tap near a Point to edit') },
            { label: 'قص خط (Trim)', fn: () => activateTool('trimLine', 'TRIM: Tap line segment part to trim') },
            { label: 'مد خط (Extend)', fn: () => activateTool('extendLine', 'EXTEND: Tap near line end to extend') },
            { label: 'Toggle Labels', fn: () => { closeDropdowns(); showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); } },
            { label: 'Undo', fn: () => { closeDropdowns(); undo(); } },
            { label: 'Delete Item / ID Tag', fn: () => activateTool('delete', 'DELETE: Tap near item or ID tag') },
            { label: 'Redo', fn: () => { closeDropdowns(); redo(); } }
        );
        /* v3745: the labels toggle is reachable by typing its own name too (item 25 of the 90-command review). */
        try { window.SC_toggleLabels = function () { showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) { } render(); }; } catch (_) { }
        editTools.forEach(t => {
            const btn = document.createElement('div');
            btn.className = 'drop-btn';
            btn.innerText = t.label;
            btn.onclick = t.fn;
            gridEdit.appendChild(btn);
        });
    }
}

function openUnifiedPointChoice() {
    closeDropdowns();
    const html =
        `<div class="m-row" style="flex-direction:column; gap:10px;">` +
        `<button class="m-btn ok" onclick="closeModal(); activateTool('drawPoint', 'POINT: Touch & drag crosshair (Auto-Snap ON)');">Pick on Screen (Auto-Snap)</button>` +
        `<button class="m-btn blue" onclick="openManualPointModal();">Enter Coordinates (E, N, Z)</button>` +
        `<button class="m-btn red" onclick="closeModal();">Cancel</button>` +
        `</div>`;
    showModal('Draw Point - Select Method', html);
}

function openManualPointModal() {
    closeDropdowns();
    const nextNum = entities.filter(x => x.type === 'point').length + 1;
    // v266 (Main 08:15): in the Arabic UI every field hint is Arabic; the pack left Point ID, Elevation (Z)
    // and Code (Optional) in English inside an otherwise Arabic dialog.
    const _ar = !!(window.SC_lang && SC_lang() === 'ar');
    const PH = _ar ? { id: 'رقم النقطة', e: 'X (E)', n: 'الإحداثي الشمالي (N)', z: 'المنسوب (Z)', c: 'الكود (اختياري)' }
                   : { id: 'Point ID', e: 'Easting (E)', n: 'Northing (N)', z: 'Elevation (Z)', c: 'Code (Optional)' };
    const html =
        `<input type="text" id="mPtId" value="P${nextNum}" placeholder="${PH.id}">` +
        `<input type="text" inputmode="decimal" id="mPtE" placeholder="${PH.e}">` +
        `<input type="text" inputmode="decimal" id="mPtN" placeholder="${PH.n}">` +
        `<input type="text" inputmode="decimal" id="mPtZ" value="0.000" placeholder="${PH.z}">` +
        `<input type="text" id="mPtCode" placeholder="${PH.c}">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="submitManualPoint()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('Plot Point (Coordinates)', html);
}

// v266 (Main 07:52): a bad coordinate field now says which field is wrong and why, on the bar and as a toast,
// in the Arabic UI in Arabic. Before, an empty or non-numeric field was silently ignored: the browser's number input
// returned '' for letters, the only message was an alert() the WebView drops, and the modal just sat there.
const PT_FIELDS = {
    e: { en: 'Easting (E)', ar: 'X (E)' },
    n: { en: 'Northing (N)', ar: 'الشمالي (N)' },
    z: { en: 'Elevation (Z)', ar: 'المنسوب (Z)' }
};
function ptNum(raw) {
    let s = String(raw == null ? '' : raw).trim();
    if (!s) return { err: 'empty' };
    s = s.replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0));
    if (/^[-+.,]$/.test(s)) return { err: 'sign' };
    if (s.indexOf(',') >= 0) { if (!/^-?\d+,\d+$/.test(s)) return { err: 'comma' }; s = s.replace(',', '.'); }
    if (!/^[-+]?\d*\.?\d+([eE][-+]?\d+)?$/.test(s)) return { err: 'letters' };
    const v = parseFloat(s);
    if (!isFinite(v)) return { err: 'letters' };
    if (Math.abs(v) > 1e8) return { err: 'big' };
    return { val: v };
}
function ptSay(en, ar) {
    const arUI = (window.SC_lang && SC_lang() === 'ar');
    try { cmdPrompt.innerText = arUI ? ar : en; } catch (_) { }
    try { if (window.SC_toast) window.SC_toast(arUI ? ar : en, 7000); } catch (_) { }
}
function ptBad(field, err, raw) {
    const F = PT_FIELDS[field], v = String(raw == null ? '' : raw).trim();
    const en = { empty: F.en + ' is empty. Enter a number.', sign: F.en + ' is only a sign. Enter a number.', comma: F.en + ' has a comma in the wrong place: ' + v + '. Use 1234,56 or 1234.56.', letters: F.en + ' is not a number: ' + v + '. Enter digits only.', big: F.en + ' is too large to be a coordinate: ' + v + '.' }[err];
    const ar = { empty: F.ar + ' فاضي. اكتب رقم.', sign: F.ar + ' إشارة لوحدها. اكتب رقم.', comma: F.ar + ' فيه فاصلة في مكان غلط: ' + v + '. اكتب 1234,56 أو 1234.56.', letters: F.ar + ' ليس رقمًا: ' + v + '. اكتب أرقامًا فقط.', big: F.ar + ' أكبر من إنه يكون إحداثي: ' + v + '.' }[err];
    ptSay('PLOT POINT: ' + en, 'رسم نقطة: ' + ar);
    try { const el = document.getElementById('mPt' + field.toUpperCase()); if (el) { el.style.borderColor = '#f85149'; el.focus(); } } catch (_) { }
}
function submitManualPoint() {
    const id = document.getElementById('mPtId').value.trim() || ('P' + (entities.length + 1));
    const rawE = document.getElementById('mPtE').value;
    const rawN = document.getElementById('mPtN').value;
    const rawZ = document.getElementById('mPtZ').value;
    const code = document.getElementById('mPtCode').value.trim();
    const pe = ptNum(rawE); if (pe.err) return ptBad('e', pe.err, rawE);
    const pn = ptNum(rawN); if (pn.err) return ptBad('n', pn.err, rawN);
    const pz = String(rawZ || '').trim() === '' ? { val: 0 } : ptNum(rawZ); if (pz.err) return ptBad('z', pz.err, rawZ);
    const e = pe.val, n = pn.val, z = pz.val;
    const dup = entities.find(x => x.type === 'point' && String(x.id) === String(id));
    if (dup) {
        const en = 'POINT ' + id + ' ALREADY EXISTS at E ' + Number(dup.e).toFixed(3) + ' N ' + Number(dup.n).toFixed(3) + '. Nothing plotted - change the ID to plot this point.';
        const ar = 'النقطة ' + id + ' موجودة بالفعل عند E ' + Number(dup.e).toFixed(3) + ' N ' + Number(dup.n).toFixed(3) + '. لم يُرسم شيء - غيّر الرقم لرسم النقطة.';
        ptSay(en, ar);
        try { const el = document.getElementById('mPtId'); if (el) { el.style.borderColor = '#f85149'; el.focus(); } } catch (_) { }
        return;
    }

    saveHistory();
    entities.push({ type: 'point', id: id, e: e, n: n, z: z, code: code, layer: SC_dl('POINTS') });
    closeModal();
    /* v3529 (owner 20 Dec: 'the command shows up far from the work'): plotting a point used to zoom to extents, so the
       view jumped and the point landed somewhere other than where the owner was looking. The view is left exactly as it
       was; a point outside the screen stays outside until the owner pans or zooms himself. */
    render();
    cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `رُسمت النقطة ${id}` : `POINT ${id} PLOTTED`);
}
// =========================================================================
// [END DRAW PART 1]
// =========================================================================
toolHandlers.set('drawPoint', pt => {
    saveHistory();
    const id = 'P' + (entities.filter(x => x.type === 'point').length + 1);
    entities.push({ type: 'point', id: id, e: pt.e, n: pt.n, z: pt.z || 0, code: '', layer: SC_dl('POINTS') });
    cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `أُضيفت النقطة ${id}` : `POINT ${id} ADDED`);
});

toolHandlers.set('line', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'خط [٢/٢]: حدّد نقطة النهاية أو الالتقاط' : 'LINE [2/2]: Pick END point or Snap');
    } else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'خط [٢/٢]: نفس النقطة — اختر نقطة نهاية أخرى' : 'LINE [2/2]: same point ignored, pick a different END point'); return; }
        saveHistory();
        entities.push(Object.assign({ type: 'line', p1: stepPoints.at(0), p2: stepPoints.at(1), layer: SC_dl('LINES') }, window.SC_boardLineStyle()));
        stepPoints = new Array();
        cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar') ? '\u062a\u0645 \u0625\u0646\u0634\u0627\u0621 \u062e\u0637. \u0627\u062e\u062a\u0631 \u00ab\u062e\u0637\u00bb \u0645\u0631\u0629 \u0623\u062e\u0631\u0649 \u0644\u0644\u0633\u0637\u0631 \u0627\u0644\u062a\u0627\u0644\u064a' : 'LINE CREATED. Choose LINE again for the next line';
    }
});

toolHandlers.set('pline', pt => {
    const q = { e: pt.e, n: pt.n, z: pt.z || 0 };
    const prev = stepPoints.length ? stepPoints[stepPoints.length - 1] : null;
    if (prev && SC_tol.below(Math.hypot(prev.e - q.e, prev.n - q.n), SC_tol.M.VERTEX)) { cmdPrompt.innerText = `POLYLINE: ${stepPoints.length} pts - same point ignored`; return; }
    const f = stepPoints.length ? stepPoints[0] : null;
    // picking the first point again (snapped) = Close: a CLOSED polyline, no duplicate end vertex
    if (f && stepPoints.length >= 3 && SC_tol.below(Math.hypot(f.e - q.e, f.n - q.n), SC_tol.M.VERTEX)) {
        saveHistory();
        entities.push(Object.assign({ type: 'pline', pts: Array.from(stepPoints), closed: true, layer: SC_dl('LINES') }, window.SC_boardLineStyle()));
        stepPoints = new Array();
        btnFinish.style.display = 'none';
        cmdPrompt.innerText = 'POLYLINE CLOSED';
        return;
    }
    stepPoints.push(q);
    cmdPrompt.innerText = `POLYLINE: ${stepPoints.length} pts (Tap FINISH, or pick the first point to Close)`;
    btnFinish.style.display = (stepPoints.length >= 2) ? 'inline-block' : 'none';
});

toolHandlers.set('pline_finish', () => {
    if (stepPoints.length >= 2) {
        saveHistory();
        entities.push(Object.assign({ type: 'pline', pts: Array.from(stepPoints), closed: false, layer: SC_dl('LINES') }, window.SC_boardLineStyle()));
        cmdPrompt.innerText = 'POLYLINE SAVED';
    }
});

toolHandlers.set('rect', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'مستطيل [٢/٢]: حدّد الركن المقابل' : 'RECT [2/2]: Pick OPPOSITE corner');
    } else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'مستطيل [٢/٢]: نفس النقطة — اختر الركن المقابل' : 'RECT [2/2]: same point ignored, pick a different OPPOSITE corner'); return; }
        saveHistory();
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const rPts = new Array(
            { e: a.e, n: a.n, z: a.z },
            { e: b.e, n: a.n, z: a.z },
            { e: b.e, n: b.n, z: b.z },
            { e: a.e, n: b.n, z: a.z }
        );
        entities.push(Object.assign({ type: 'rect', pts: rPts, closed: true, layer: SC_dl('DESIGN') }, window.SC_boardLineStyle()));
        stepPoints = new Array();
        cmdPrompt.innerText = 'RECTANGLE CREATED';
    }
});

toolHandlers.set('rotRect', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'مستطيل مائل [٢/٣]: حدّد نهاية القاعدة' : 'ROT-RECT [2/3]: Pick Base End');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'مستطيل مائل [٣/٣]: حدّد نقطة العرض' : 'ROT-RECT [3/3]: Pick Width Point');
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1), p3 = stepPoints.at(2);
        const dx = p2.e - p1.e, dy = p2.n - p1.n;
        const len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.VERTEX)) {
            const ux = -dy / len, uy = dx / len;
            const w = (p3.e - p2.e) * ux + (p3.n - p2.n) * uy;
            const c3 = { e: p2.e + ux * w, n: p2.n + uy * w, z: p2.z };
            const c4 = { e: p1.e + ux * w, n: p1.n + uy * w, z: p1.z };
            saveHistory();
            entities.push({ type: 'rect', pts: new Array(p1, p2, c3, c4), closed: true, layer: SC_dl('DESIGN') });
            cmdPrompt.innerText = 'ROTATED RECTANGLE CREATED';
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('circle', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'دائرة بالمركز ونصف القطر [٢/٢]: حدّد نقطة نصف القطر' : 'CIRCLE [2/2]: Pick RADIUS point');
    else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'دائرة بالمركز ونصف القطر [٢/٢]: نفس النقطة — اختر نقطة نصف قطر أخرى' : 'CIRCLE [2/2]: same point ignored (radius 0), pick a different RADIUS point'); return; }
        saveHistory();
        const c = stepPoints.at(0), rPt = stepPoints.at(1);
        const rad = Math.hypot(rPt.e - c.e, rPt.n - c.n);
        entities.push(Object.assign({ type: 'circle', center: c, radius: rad, layer: SC_dl('DESIGN') }, window.SC_boardLineStyle()));
        stepPoints = new Array();
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `دائرة نصف قطرها ${rad.toFixed(PRECISION)} م — تم الرسم` : `CIRCLE R=${rad.toFixed(PRECISION)}m CREATED`);
    }
});

toolHandlers.set('circle2p', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'دائرة بالقطر [٢/٢]: حدّد نقطة القطر الثانية' : 'CIRCLE-DIA [2/2]: Pick 2nd Diameter Pt');
    else if (stepPoints.length === 2) {
        if (SC_tol.below(Math.hypot(stepPoints[1].e - stepPoints[0].e, stepPoints[1].n - stepPoints[0].n), SC_tol.M.POINT)) { stepPoints.pop(); cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'دائرة بالقطر [٢/٢]: نفس النقطة — اختر نقطة أخرى' : 'CIRCLE-DIA [2/2]: same point ignored, pick a different 2nd point'); return; }
        const a = stepPoints.at(0), b = stepPoints.at(1);
        const center = { e: (a.e + b.e) / 2, n: (a.n + b.n) / 2, z: (a.z + b.z) / 2 };
        const rad = Math.hypot(b.e - a.e, b.n - a.n) / 2;
        saveHistory();
        entities.push(Object.assign({ type: 'circle', center: center, radius: rad, layer: SC_dl('DESIGN') }, window.SC_boardLineStyle()));
        stepPoints = new Array();
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `دائرة قطرها ${(rad * 2).toFixed(PRECISION)} م — تم الرسم` : `CIRCLE D=${(rad * 2).toFixed(PRECISION)}m CREATED`);
    }
});

function solveCircleFrom3Pts(p1, p2, p3) {
    const d = 2 * (p1.e * (p2.n - p3.n) + p2.e * (p3.n - p1.n) + p3.e * (p1.n - p2.n));
    if (SC_tol.below(Math.abs(d), SC_tol.M.DET)) return null;
    const ux = ((p1.e * p1.e + p1.n * p1.n) * (p2.n - p3.n) + (p2.e * p2.e + p2.n * p2.n) * (p3.n - p1.n) + (p3.e * p3.e + p3.n * p3.n) * (p1.n - p2.n)) / d;
    const uy = ((p1.e * p1.e + p1.n * p1.n) * (p3.e - p2.e) + (p2.e * p2.e + p2.n * p2.n) * (p1.e - p3.e) + (p3.e * p3.e + p3.n * p3.n) * (p2.e - p1.e)) / d;
    const r = Math.hypot(p1.e - ux, p1.n - uy);
    const a1 = Math.atan2(-(p1.n - uy), p1.e - ux);
    const a3 = Math.atan2(-(p3.n - uy), p3.e - ux);
    const cross = (p2.e - p1.e) * (p3.n - p1.n) - (p2.n - p1.n) * (p3.e - p1.e);
    return { type: 'arc', center: { e: ux, n: uy, z: 0 }, radius: r, startAngle: a1, endAngle: a3, ccw: cross > 0 };
}

toolHandlers.set('arc3p', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'قوس [٢/٣]: حدّد نقطة على منتصف القوس' : 'ARC [2/3]: Pick Mid Point on Arc');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'قوس [٣/٣]: حدّد نقطة النهاية' : 'ARC [3/3]: Pick End Point');
    else if (stepPoints.length === 3) {
        const arc = solveCircleFrom3Pts(stepPoints.at(0), stepPoints.at(1), stepPoints.at(2));
        if (arc) {
            saveHistory();
            arc.layer = SC_dl('DESIGN');
            entities.push(arc);
            cmdPrompt.innerText = '3-PT ARC CREATED';
        } else {
            cmdPrompt.innerText = 'Invalid Arc (Collinear points)';
        }
        stepPoints = new Array();
    }
});

window.SC_offsetCalc = function (ent, d, side) {
    // d > 0 distance; side: a point {e,n} on the wanted side. Returns a new entity or null.
    const L = ent.layer;
    if (ent.type === 'circle' || ent.type === 'arc') {
        const out = Math.hypot(side.e - ent.center.e, side.n - ent.center.n) > ent.radius;
        const r = out ? ent.radius + d : ent.radius - d; if (!(r > 0)) return null;
        const o = JSON.parse(JSON.stringify(ent)); o.radius = r; o.layer = L; return o;
    }
    let pts = ent.type === 'line' ? [ent.p1, ent.p2] : ent.pts; if (!pts || pts.length < 2) return null;
    const closed = ent.type === 'rect' || (ent.type === 'pline' && ent.closed && pts.length > 2);
    const n = pts.length, ne = closed ? n : n - 1, E = [];
    for (let i = 0; i < ne; i++) { const a = pts[i], b = pts[(i + 1) % n]; const l = Math.hypot(b.e - a.e, b.n - a.n); if (SC_tol.below(l, SC_tol.M.TINY)) continue; E.push({ a, b, ux: (b.e - a.e) / l, uy: (b.n - a.n) / l, za: a.z || 0, zb: b.z || 0 }); }
    if (!E.length) return null;
    // side sign from the nearest edge: +1 = left of direction
    let best = null, bd = 1e99; E.forEach(e => { const dd = distToSeg(side, e.a, e.b); if (dd < bd) { bd = dd; best = e; } });
    let sg = ((side.e - best.a.e) * (-best.uy) + (side.n - best.a.n) * best.ux) >= 0 ? 1 : -1;
    if (closed) { // pick side relative to inside/outside by the pick point, keeping one consistent normal side for all edges
        let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a.e * b.n - b.e * a.n; }
        const ccw = area > 0; let inside = false; for (let i = 0, k = n - 1; i < n; k = i++) { const a = pts[i], b = pts[k]; if (((a.n > side.n) !== (b.n > side.n)) && (side.e < (b.e - a.e) * (side.n - a.n) / (b.n - a.n) + a.e)) inside = !inside; }
        sg = (inside === ccw) ? 1 : -1;
    }
    const sh = E.map(e => ({ a: { e: e.a.e - e.uy * d * sg, n: e.a.n + e.ux * d * sg }, ux: e.ux, uy: e.uy }));
    const X = (p, q) => { const den = p.ux * q.uy - p.uy * q.ux; if (SC_tol.below(Math.abs(den), SC_tol.M.TINY)) return null; const t = ((q.a.e - p.a.e) * q.uy - (q.a.n - p.a.n) * q.ux) / den; return { e: p.a.e + p.ux * t, n: p.a.n + p.uy * t }; };
    const z0 = (pts[0].z || 0), out = [];
    if (closed) { for (let i = 0; i < sh.length; i++) { const q = sh[(i + sh.length - 1) % sh.length], c = sh[i]; const x = X(q, c) || c.a; out.push({ e: x.e, n: x.n, z: E[i].za }); } }
    else { out.push({ e: sh[0].a.e, n: sh[0].a.n, z: E[0].za }); for (let i = 1; i < sh.length; i++) { const x = X(sh[i - 1], sh[i]) || sh[i].a; out.push({ e: x.e, n: x.n, z: E[i].za }); } const l = E[E.length - 1]; const q = sh[sh.length - 1]; out.push({ e: l.b.e - l.uy * d * sg, n: l.b.n + l.ux * d * sg, z: l.zb }); }
    // v274 (Main 15:04): refuse a result that is not an offset of the shape (reversed or collapsed segment, or self-crossing), like the circle branch does; each vertex keeps its own z (above)
    { const TOL = 1e-9, m = out.length, cnt = closed ? m : m - 1;
      for (let i = 0; i < cnt && i < E.length; i++) { const a = out[i], b = out[(i + 1) % m]; const dd = (b.e - a.e) * E[i].ux + (b.n - a.n) * E[i].uy; if (!(dd > TOL)) return null; }
      if (m <= 2000) { const segs = []; for (let i = 0; i < cnt; i++) segs.push([out[i], out[(i + 1) % m]]);
        const cr = (o, a, b) => (a.e - o.e) * (b.n - o.n) - (a.n - o.n) * (b.e - o.e);
        for (let i = 0; i < segs.length; i++) for (let j = i + 2; j < segs.length; j++) { if (closed && i === 0 && j === segs.length - 1) continue; const [p, q] = segs[i], [r, t] = segs[j];
            const d1 = cr(p, q, r), d2 = cr(p, q, t), d3 = cr(r, t, p), d4 = cr(r, t, q); if (((SC_tol.above(d1, SC_tol.M.TINY) && SC_tol.below(d2, -SC_tol.M.TINY)) || (SC_tol.below(d1, -SC_tol.M.TINY) && SC_tol.above(d2, SC_tol.M.TINY))) && ((SC_tol.above(d3, SC_tol.M.TINY) && SC_tol.below(d4, -SC_tol.M.TINY)) || (SC_tol.below(d3, -SC_tol.M.TINY) && SC_tol.above(d4, SC_tol.M.TINY)))) return null; } } }
    if (ent.type === 'line') return { type: 'line', p1: out[0], p2: out[out.length - 1], layer: L };
    const o = JSON.parse(JSON.stringify(ent)); o.pts = out; o.layer = L; return o;
};
let offPend = null; window.SC_offReset = () => { offPend = null; };
toolHandlers.set('offset', async pt => {
    if (offPend) { // second tap = side
        const P = offPend; offPend = null;
        const o = SC_offsetCalc(P.ent, P.d, pt);
        if (!o) { cmdPrompt.innerText = 'OFFSET: distance too large for this shape'; return; }
        saveHistory(); entities.push(o);
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `إزاحة موازية ${P.d.toFixed(PRECISION)} م — تم الرسم` : `OFFSET ${P.d.toFixed(PRECISION)}m CREATED`); return;
    }
    /* v3561: the pick under the tap used to build every segment of the drawing as a fresh object first (303,818 of them
       on a 12.7 MB board, 138 ms a tap) and then test them. It walks the same entities in the same order and skips a
       segment whose own bounding box is already further from the tap than the best hit so far, so the picked entity is
       unchanged and the tap costs 3 ms. */
    let bestEnt = null, minD = 25 / scale;
    const _offChk = (p1, p2, ent) => {
        if (p1.e < pt.e - minD && p2.e < pt.e - minD) return;
        if (p1.e > pt.e + minD && p2.e > pt.e + minD) return;
        if (p1.n < pt.n - minD && p2.n < pt.n - minD) return;
        if (p1.n > pt.n + minD && p2.n > pt.n + minD) return;
        const d = distToSeg(pt, p1, p2); if (d < minD) { minD = d; bestEnt = ent; }
    };
    for (let _i = 0; _i < entities.length; _i++) {
        const ent = entities[_i];
        const lay = layers.get(ent.layer); if (lay && !lay.visible) continue;
        if (ent.type === 'line' || ent.type === 'leader') { _offChk(ent.p1, ent.p2, ent); }
        else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts;
            for (let k = 0; k < P.length - 1; k++) _offChk(P[k], P[k + 1], ent);
            if (ent.closed && P.length > 2) _offChk(P[P.length - 1], P[0], ent);
        }
    }
    entities.forEach(en => {
        if (en.type !== 'circle' && en.type !== 'arc') return;
        const lay = layers.get(en.layer); if (lay && !lay.visible) return;
        const d = Math.abs(Math.hypot(pt.e - en.center.e, pt.n - en.center.n) - en.radius); if (d < minD) { minD = d; bestEnt = en; }
    });
    if (!bestEnt) { cmdPrompt.innerText = 'OFFSET: Tap closer to an object'; return; }
    const raw = await SC_askNum('Offset Distance in meters (side = your next tap):', '2.000');
    if (activeTool !== 'offset') return;
    if (raw === null || raw === undefined || String(raw).trim() === '') return;
    const val = Math.abs(parseFloat(raw));
    // v266 (Main 08:17): a zero distance said "Tap closer to an object", which points at the wrong problem
    if (!(val > 0)) { cmdPrompt.innerText = 'OFFSET: distance must be greater than zero'; return; }
    offPend = { ent: bestEnt, d: val };
    cmdPrompt.innerText = 'OFFSET: tap the SIDE to offset to';
});

toolHandlers.set('leader', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'سهم توضيح [٢/٢]: حدّد مكان النص' : 'LEADER [2/2]: Pick Text Location');
    else if (stepPoints.length === 2) {
        const txt = await SC_ask('Enter Leader Note:', (window.SC_lang && window.SC_lang() === 'ar') ? 'وسم / ملاحظة' : 'BM / Note', { hint: 1 });
        if (txt && txt.trim()) {
            saveHistory();
            entities.push({ type: 'leader', p1: stepPoints.at(0), p2: stepPoints.at(1), text: txt.trim(), layer: SC_dl('DESIGN') });
            cmdPrompt.innerText = 'LEADER ADDED';
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('drawText', async pt => {
    const _p0 = SC_ask('Enter Text / Axis Label:', 'Axis A');
    await Promise.resolve(); // let this tap's own writes (the completion wrapper's hint) land first
    const _sq = window.__scSeq || 0;
    const txt = await _p0;
    if (txt && txt.trim()) {
        saveHistory();
        entities.push({ type: 'text', e: pt.e, n: pt.n, z: pt.z || 0, text: txt.trim(), layer: 'DESIGN' }); { const st = window.SC_drawingTextStyle(); if (st) { const t = entities[entities.length - 1]; t.h = st.h; t.layer = st.layer; } }
        if ((window.__scSeq || 0) === _sq) cmdPrompt.innerText = window.SC_one('تم: نص', 'TEXT ADDED');
    }
});

// Text Along Line: two picks define the baseline; text is stored with a world
// angle (readable: flipped when the line points left) and rendered rotated.
toolHandlers.set('textLine', async pt => {
    if (stepPoints.length > 1) return; // the text dialog owns the tool: a tap must not take a third point
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'نص على امتداد خط [٢/٢]: حدّد نقطة الاتجاه' : 'TEXT-LINE [2/2]: Pick DIRECTION point');
        return;
    }
    const p1 = stepPoints[0], p2 = stepPoints[1];
    /* v3970 (Main 09:09): the points are cleared only AFTER the dialog returns. Before, stepPoints was emptied before the
       await, so the shared completion wrapper saw "tool armed + no points" in the same tap, called enterSelectMode() and
       tore the just-opened dialog down - measured: the dialog was created and the promise came back null ~1 ms later.
       The wrapper is untouched; this handler returns to select itself when it is done. */
    const _pT = SC_ask('Enter text to place along the line:', 'Axis A');
    await Promise.resolve(); // let this tap's own writes land first
    const _sqT = window.__scSeq || 0;
    const txt = await _pT;
    stepPoints = new Array();
    if (txt && txt.trim()) {
        saveHistory();
        let ang = Math.atan2(p2.n - p1.n, p2.e - p1.e);
        if (ang > Math.PI / 2) ang -= Math.PI; else if (ang < -Math.PI / 2) ang += Math.PI; // keep text upright
        entities.push({ type: 'text', e: p1.e, n: p1.n, z: p1.z || 0, text: txt.trim(), angle: ang, layer: 'DESIGN' }); { const st = window.SC_drawingTextStyle(); if (st) { const t = entities[entities.length - 1]; t.h = st.h; t.layer = st.layer; } }
        try { if (window.SC_enterSelectMode) window.SC_enterSelectMode(); } catch (_) { }
        /* the resting mode writes its hint on its own tick; the result line is stamped again after it, and only over a
           hint or a step line, never over a message another command wrote in the meantime. */
        const _stamp = () => { try { const c = (cmdPrompt.innerText || '').trim(); if (!c || /^(تحريك العرض|نص على امتداد|PAN:|SELECT:)/.test(c)) cmdPrompt.innerText = window.SC_one('تم: نص على خط', 'TEXT ADDED ALONG LINE'); } catch (_) { } };
        _stamp(); setTimeout(_stamp, 60);
    } else {
        try { if (window.SC_enterSelectMode) window.SC_enterSelectMode(); } catch (_) { }
    }
});
// =========================================================================
// [END DRAW PART 2]
// =========================================================================
function distToSeg(p, a, b) {
    const dx = b.e - a.e, dy = b.n - a.n;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(p.e - a.e, p.n - a.n);
    const t = Math.max(0, Math.min(1, ((p.e - a.e) * dx + (p.n - a.n) * dy) / l2));
    return Math.hypot(p.e - (a.e + t * dx), p.n - (a.n + t * dy));
}

// An entity on a hidden layer is invisible, so it is unpickable and uneditable everywhere
// (AutoCAD: objects on OFF layers are not selected). Every selection and mutation path must
// go through this one predicate so nothing hidden can be changed or deleted by accident.
window.SC_entVisible = ent => !!ent && !(layers.get(ent.layer) && layers.get(ent.layer).visible === false);
/* v3990 (Main 22:14): a tap on the 51,807-item board walked every entity to find the one under the finger (10-20 ms of
   every pick, measured in the CPU profile). The walk is replaced by a world-space grid of entity bounding boxes, built
   once per drawing and rebuilt only when the item count changes. Every entity is registered in every cell its own
   bounding box touches (a box too large to register cheaply goes to one 'big' list that is always examined), and a pick
   collects the cells around the tap and tests exactly the same distances, in the same order (highest index first, so a
   tie still goes to the item drawn last). Nothing that could have won is skipped, so the picked item is unchanged. */
window._scEntG = null;
/* v3993 (Main 00:37): the entity grid used to be thrown away and rebuilt (51,807 boxes) whenever the item count changed,
   and a moved item kept its old box. It is now kept up to date in place: the boxes are stored, an item that is about to be
   modified is recorded by SC_cow, and the next pick moves just those items between cells. A full build runs only when the
   drawing itself changes (new array, fewer items, or a box outside the cached extent). */
window.__scDirtyEnt = null;
function _scEntBox4(e, o) {
    if (!e) return false;
    const t = e.type;
    if (t === 'point' || t === 'text') { o[0] = o[2] = e.e; o[1] = o[3] = e.n; return true; }
    if (t === 'line' || t === 'leader') {
        const p1 = e.p1, p2 = e.p2; if (!p1 || !p2) return false;
        o[0] = p1.e < p2.e ? p1.e : p2.e; o[2] = p1.e < p2.e ? p2.e : p1.e;
        o[1] = p1.n < p2.n ? p1.n : p2.n; o[3] = p1.n < p2.n ? p2.n : p1.n; return true;
    }
    if (t === 'circle' || t === 'arc') {
        const c = e.center; if (!c) return false; const R = e.radius || 0;
        o[0] = c.e - R; o[1] = c.n - R; o[2] = c.e + R; o[3] = c.n + R; return true;
    }
    if ((t === 'pline' || t === 'rect') && e.pts && e.pts.length) {
        let a = Infinity, b = Infinity, c2 = -Infinity, d = -Infinity;
        for (let k = 0; k < e.pts.length; k++) { const q = e.pts[k]; if (q.e < a) a = q.e; if (q.e > c2) c2 = q.e; if (q.n < b) b = q.n; if (q.n > d) d = q.n; }
        o[0] = a; o[1] = b; o[2] = c2; o[3] = d; return true;
    }
    return false;
}
const _scBoxTmp = [0, 0, 0, 0];
function _scEntGridBuild() {
    const E = entities, n = E.length;
    /* v4133 (measured: 51,807 boxes were computed a second time for the pick grid although the frame had already computed
       exactly the same boxes for the same entity list). When the render grid is valid for this list and this revision, its
       box array and extent are reused - the boxes are a function of the geometry, not of the view, so a zoom or a pan can
       never change them. The array is copied because the pick grid moves single boxes in place. */
    let _reuse = null;
    try {
        const G = window.__scGrid;
        if (G && G.bx && G.key === entities && G.len === n && G.rev === (window.__entRev || 0)) _reuse = G;
    } catch (_) { }
    let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
    for (let i = 0; i < n && !_reuse; i++) { if (!_scEntBox4(E[i], _scBoxTmp)) continue;
        if (_scBoxTmp[0] < X0) X0 = _scBoxTmp[0]; if (_scBoxTmp[2] > X1) X1 = _scBoxTmp[2];
        if (_scBoxTmp[1] < Y0) Y0 = _scBoxTmp[1]; if (_scBoxTmp[3] > Y1) Y1 = _scBoxTmp[3]; }
    if (_reuse) { X0 = _reuse.x0; Y0 = _reuse.y0; const _sx = (_reuse.cw * _reuse.NX); const _sy = (_reuse.ch * _reuse.NY); X1 = X0 + _sx; Y1 = Y0 + _sy; }
    if (!isFinite(X0)) { X0 = 0; X1 = 1; Y0 = 0; Y1 = 1; }
    const G = 200, cw = Math.max((X1 - X0) / G, 1e-9), ch = Math.max((Y1 - Y0) / G, 1e-9);
    /* v4134: the cell map was a Map with ~40,000 numeric keys - every insert and every lookup hashed the key, and the
       build pushed ~50,000 entries through it. It is now a plain sparse array over a 202x202 lattice (the +1 offset keeps
       the -1 and 200 edge cells the build can produce). Same cells, same contents, indexed instead of hashed. */
    const cells = new Array(202 * 202), big = [];
    const boxes = _reuse ? _reuse.bx.slice() : new Float64Array(n * 4);
    for (let i = 0; i < n; i++) {
        if (!_reuse) {
            if (!_scEntBox4(E[i], _scBoxTmp)) { boxes[i * 4] = NaN; continue; }
            boxes[i * 4] = _scBoxTmp[0]; boxes[i * 4 + 1] = _scBoxTmp[1]; boxes[i * 4 + 2] = _scBoxTmp[2]; boxes[i * 4 + 3] = _scBoxTmp[3];
        } else {
            if (boxes[i * 4] !== boxes[i * 4]) continue;              /* NaN: no box, exactly as the full path stores it */
            _scBoxTmp[0] = boxes[i * 4]; _scBoxTmp[1] = boxes[i * 4 + 1]; _scBoxTmp[2] = boxes[i * 4 + 2]; _scBoxTmp[3] = boxes[i * 4 + 3];
        }
        const a0 = Math.floor((_scBoxTmp[0] - X0) / cw), a1 = Math.floor((_scBoxTmp[2] - X0) / cw);
        const b0 = Math.floor((_scBoxTmp[1] - Y0) / ch), b1 = Math.floor((_scBoxTmp[3] - Y0) / ch);
        if ((a1 - a0 + 1) * (b1 - b0 + 1) > 400) { big.push(i); continue; }
        for (let x = a0; x <= a1; x++) for (let y = b0; y <= b1; y++) { const k = (x + 1) * 202 + (y + 1); const arr = cells[k]; if (arr) arr.push(i); else cells[k] = [i]; }
    }
    return { X0: X0, Y0: Y0, cw: cw, ch: ch, cells: cells, big: big, boxes: boxes, len: n, ents: E };
}
/* move one item between cells: out of every cell its stored box covers, then into the cells of its box now */
function _scEntGridMove(g, i) {
    const o = [0, 0, 0, 0];
    const oldOk = !isNaN(g.boxes[i * 4]);
    if (oldOk) {
        o[0] = g.boxes[i * 4]; o[1] = g.boxes[i * 4 + 1]; o[2] = g.boxes[i * 4 + 2]; o[3] = g.boxes[i * 4 + 3];
        const a0 = Math.floor((o[0] - g.X0) / g.cw), a1 = Math.floor((o[2] - g.X0) / g.cw);
        const b0 = Math.floor((o[1] - g.Y0) / g.ch), b1 = Math.floor((o[3] - g.Y0) / g.ch);
        if ((a1 - a0 + 1) * (b1 - b0 + 1) <= 400) {
            for (let x = a0; x <= a1; x++) for (let y = b0; y <= b1; y++) {
                const k = (x + 1) * 202 + (y + 1), arr = g.cells[k]; if (!arr) continue;
                const j = arr.indexOf(i); if (j >= 0) arr.splice(j, 1);
            }
        } else { const j = g.big.indexOf(i); if (j >= 0) g.big.splice(j, 1); }
    }
    if (!_scEntBox4(entities[i], o)) { g.boxes[i * 4] = NaN; return true; }
    g.boxes[i * 4] = o[0]; g.boxes[i * 4 + 1] = o[1]; g.boxes[i * 4 + 2] = o[2]; g.boxes[i * 4 + 3] = o[3];
    const a0 = Math.floor((o[0] - g.X0) / g.cw), a1 = Math.floor((o[2] - g.X0) / g.cw);
    const b0 = Math.floor((o[1] - g.Y0) / g.ch), b1 = Math.floor((o[3] - g.Y0) / g.ch);
    if (a0 < -1 || b0 < -1 || a1 > 201 || b1 > 201) return false;      /* outside the cached extent: ask for a full build */
    if ((a1 - a0 + 1) * (b1 - b0 + 1) > 400) { if (g.big.indexOf(i) < 0) g.big.push(i); return true; }
    for (let x = a0; x <= a1; x++) for (let y = b0; y <= b1; y++) { const k = (x + 1) * 202 + (y + 1); const arr = g.cells[k]; if (arr) { if (arr.indexOf(i) < 0) arr.push(i); } else g.cells[k] = [i]; }
    return true;
}
/* bring the cached grid up to date; returns the grid (never null unless the build itself failed) */
function _scEntGridSync() {
    let g = window._scEntG;
    const d = window.__scDirtyEnt;
    if (!g || g.ents !== entities) { window.__scDirtyEnt = null; return (window._scEntG = _scEntGridBuild()); }
    if (entities.length < g.len) { window.__scDirtyEnt = null; return (window._scEntG = _scEntGridBuild()); }
    if (entities.length > g.len) {
        const nb = new Float64Array(entities.length * 4); nb.set(g.boxes); g.boxes = nb;
        for (let i = g.len; i < entities.length; i++) { if (!_scEntGridMove(g, i)) { window.__scDirtyEnt = null; g.len = entities.length; return (window._scEntG = _scEntGridBuild()); } }
        g.len = entities.length;
    }
    if (d && d.size) {
        if (d.size > 800) { window.__scDirtyEnt = null; return (window._scEntG = _scEntGridBuild()); }
        for (const i of d) { if (i < entities.length) { if (!_scEntGridMove(g, i)) { window.__scDirtyEnt = null; return (window._scEntG = _scEntGridBuild()); } } }
        window.__scDirtyEnt = null;
    }
    return g;
}

function findEntityAt(pt) {
    // Pickbox: the NEAREST entity within the tolerance wins (ties go to the one drawn last).
    const tol = 24 / scale;
    let best = -1, bd = tol;
    const hit = (i, d) => { if (d < bd || (d === bd && best !== -1)) { bd = d; best = i; } };
    /* v3562: a tap on a 51,846-item board spent 22 ms here, most of it on two Map lookups per item for the layer's
       visibility. The visibility answer is now asked once per layer and kept for this pick, and an item whose own
       bounding box is already further from the tap than the best hit so far is skipped before the distance maths.
       Both only skip what could not have won, so the same item is still picked. */
    const _vis = new Map();
    const _shown = ent => { const k = ent.layer; let v = _vis.get(k); if (v === undefined) { const l = layers.get(k); v = !(l && l.visible === false); _vis.set(k, v); } return v; };
    const _far = (e0, n0, e1, n1) => (e0 < pt.e - bd && e1 < pt.e - bd) || (e0 > pt.e + bd && e1 > pt.e + bd) || (n0 < pt.n - bd && n1 < pt.n - bd) || (n0 > pt.n + bd && n1 > pt.n + bd);
    let _cand = null;
    try {
        const g = _scEntGridSync();
        const _a0 = Math.floor((pt.e - tol - g.X0) / g.cw), _a1 = Math.floor((pt.e + tol - g.X0) / g.cw);
        const _b0 = Math.floor((pt.n - tol - g.Y0) / g.ch), _b1 = Math.floor((pt.n + tol - g.Y0) / g.ch);
        const _seen = new Set();
        for (let x = _a0; x <= _a1; x++) { if (x < -1 || x > 200) continue; for (let y = _b0; y <= _b1; y++) { if (y < -1 || y > 200) continue; const arr = g.cells[(x + 1) * 202 + (y + 1)]; if (arr) for (let k = 0; k < arr.length; k++) _seen.add(arr[k]); } }
        for (let k = 0; k < g.big.length; k++) _seen.add(g.big[k]);
        _cand = Array.from(_seen); _cand.sort((u, v) => v - u);
    } catch (_) { _cand = null; }
    if (_cand) {
        for (let _ci = 0; _ci < _cand.length; _ci++) {
            const i = _cand[_ci]; const ent = entities[i];
            if (!ent) continue;
            if (!_shown(ent)) continue;

        if (ent.type === 'point' || ent.type === 'text') { if (_far(ent.e, ent.n, ent.e, ent.n)) continue; hit(i, Math.hypot(ent.e - pt.e, ent.n - pt.n)); }
        else if (ent.type === 'line' || ent.type === 'leader') { if (_far(ent.p1.e, ent.p1.n, ent.p2.e, ent.p2.n)) continue; hit(i, distToSeg(pt, ent.p1, ent.p2)); }
        else if (ent.type === 'circle') { const R = ent.radius; if (_far(ent.center.e - R, ent.center.n - R, ent.center.e + R, ent.center.n + R)) continue; hit(i, Math.abs(Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) - R)); }
        else if (ent.type === 'arc') { // v173: an arc is picked only along its own span, not along the whole circle
            const R0 = ent.radius; if (_far(ent.center.e - R0, ent.center.n - R0, ent.center.e + R0, ent.center.n + R0)) continue;
            const dx = pt.e - ent.center.e, dy = pt.n - ent.center.n, T = Math.PI * 2, r = Math.hypot(dx, dy);
            const sA = -ent.startAngle, eA = -ent.endAngle, st = ent.ccw === false ? eA : sA, en = ent.ccw === false ? sA : eA; // stored arc angles are y-flipped
            const span = (((en - st) % T) + T) % T || T, rel = (((Math.atan2(dy, dx) - st) % T) + T) % T;
            if (rel <= span) hit(i, Math.abs(r - ent.radius));
            else hit(i, Math.min(Math.hypot(ent.center.e + ent.radius * Math.cos(st) - pt.e, ent.center.n + ent.radius * Math.sin(st) - pt.n), Math.hypot(ent.center.e + ent.radius * Math.cos(en) - pt.e, ent.center.n + ent.radius * Math.sin(en) - pt.n)));
        }
        else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts;
            for (let k = 0; k < P.length - 1; k++) { const a = P.at(k), b2 = P.at(k + 1); if (_far(a.e, a.n, b2.e, b2.n)) continue; hit(i, distToSeg(pt, a, b2)); }
            if (ent.closed && P.length > 2) { const a = P.at(P.length - 1), b2 = P.at(0); if (!_far(a.e, a.n, b2.e, b2.n)) hit(i, distToSeg(pt, a, b2)); }
        }
    }
    } else {
        for (let i = entities.length - 1; i >= 0; i--) {
            const ent = entities[i];
            if (!_shown(ent)) continue;

        if (ent.type === 'point' || ent.type === 'text') { if (_far(ent.e, ent.n, ent.e, ent.n)) continue; hit(i, Math.hypot(ent.e - pt.e, ent.n - pt.n)); }
        else if (ent.type === 'line' || ent.type === 'leader') { if (_far(ent.p1.e, ent.p1.n, ent.p2.e, ent.p2.n)) continue; hit(i, distToSeg(pt, ent.p1, ent.p2)); }
        else if (ent.type === 'circle') { const R = ent.radius; if (_far(ent.center.e - R, ent.center.n - R, ent.center.e + R, ent.center.n + R)) continue; hit(i, Math.abs(Math.hypot(ent.center.e - pt.e, ent.center.n - pt.n) - R)); }
        else if (ent.type === 'arc') { // v173: an arc is picked only along its own span, not along the whole circle
            const R0 = ent.radius; if (_far(ent.center.e - R0, ent.center.n - R0, ent.center.e + R0, ent.center.n + R0)) continue;
            const dx = pt.e - ent.center.e, dy = pt.n - ent.center.n, T = Math.PI * 2, r = Math.hypot(dx, dy);
            const sA = -ent.startAngle, eA = -ent.endAngle, st = ent.ccw === false ? eA : sA, en = ent.ccw === false ? sA : eA; // stored arc angles are y-flipped
            const span = (((en - st) % T) + T) % T || T, rel = (((Math.atan2(dy, dx) - st) % T) + T) % T;
            if (rel <= span) hit(i, Math.abs(r - ent.radius));
            else hit(i, Math.min(Math.hypot(ent.center.e + ent.radius * Math.cos(st) - pt.e, ent.center.n + ent.radius * Math.sin(st) - pt.n), Math.hypot(ent.center.e + ent.radius * Math.cos(en) - pt.e, ent.center.n + ent.radius * Math.sin(en) - pt.n)));
        }
        else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts;
            for (let k = 0; k < P.length - 1; k++) { const a = P.at(k), b2 = P.at(k + 1); if (_far(a.e, a.n, b2.e, b2.n)) continue; hit(i, distToSeg(pt, a, b2)); }
            if (ent.closed && P.length > 2) { const a = P.at(P.length - 1), b2 = P.at(0); if (!_far(a.e, a.n, b2.e, b2.n)) hit(i, distToSeg(pt, a, b2)); }
        }
    }
    }
    // v128: text and point labels are picked by their drawn box (what the finger sees), not only by the insertion point
    try {
        if (!(best !== -1 && bd < 8 / scale) && window.SC_hitRects && window.SC_hitRects.length) {
            const sp = worldToScreen(pt.e, pt.n), pad = 8, R = window.SC_hitRects;
            for (let k = R.length - 1; k >= 0; k--) {
                const r = R[k];
                if (!window.SC_entVisible(r.ent)) continue;
                if (sp.x >= r.x0 - pad && sp.x <= r.x1 + pad && sp.y >= r.y0 - pad && sp.y <= r.y1 + pad) { const ix = entities.indexOf(r.ent); if (ix !== -1) return ix; }
            }
        }
    } catch (_) { }
    return best;
}




// 1. Delete Item / ID Tag
toolHandlers.set('delete', pt => {
    /* v4170 (Mohamed's item 1, review copy): with exactly one element selected, the command now removes that element and
       nothing else. Before this, the selection was ignored: the tap decided, and a tapped part of an imported block took
       the whole block with it (measured on the 51,807-element board: one tap deleted 7,866 parts). The tap path below is
       untouched - a tapped block is still deleted as a block - because that is a separate decision, reported not changed. */
    try {
        if (typeof selectedIndices !== 'undefined' && selectedIndices && selectedIndices.size === 1) {
            const _only = [...selectedIndices][0];
            const _i1 = isNaN(+_only) ? entities.indexOf(_only) : +_only;
            if (_i1 >= 0 && _i1 < entities.length) {
                saveHistory();
                entities.splice(_i1, 1);
                selectedIndices.clear();
                cmdPrompt.innerText = 'ITEM DELETED';
                return;
            }
        }
    } catch (e) { }
    if (deleteIdTagAt(pt)) return;
    const idx = findEntityAt(pt);
    if (idx !== -1) {
        saveHistory();
        const g = entities[idx].grp;
        if (g) { const n0 = entities.length; let hid = 0; entities = entities.filter(x => { if (x.grp !== g) return true; if (!window.SC_entVisible(x)) { hid++; return true; } return false; }); (typeof selectedIndices !== 'undefined') && selectedIndices.clear(); cmdPrompt.innerText = 'DELETED the whole block / dimension (' + (n0 - entities.length) + ' parts)' + (hid ? ' (' + hid + ' hidden part(s) kept)' : ''); }
        else { entities.splice(idx, 1); (typeof selectedIndices !== 'undefined') && selectedIndices.clear(); cmdPrompt.innerText = 'ITEM DELETED'; }
    } else {
        cmdPrompt.innerText = 'No item found at tap';
    }
});

// 2. Move Item
let moveTargetIdx = -1;
window.SC_moveEntity = function (ent, de, dn) {
    const seen = new Set(); let n = 0, bad = false;
    const POS = /^(loops|segs|edges|pts|points|vertices|pathPts|verts)$/;
    (function w(o, depth, inPos) {
        if (!o || typeof o !== 'object' || seen.has(o) || depth > 7) return; seen.add(o);
        if (Array.isArray(o)) {
            if (inPos && o.length >= 2 && o.length <= 3 && o.every(v => typeof v === 'number')) { o[0] += de; o[1] += dn; n++; return; }
            o.forEach(x => w(x, depth + 1, inPos)); return;
        }
        if (typeof o.e === 'number' && typeof o.n === 'number') { o.e += de; o.n += dn; n++; }
        else if (typeof o.x === 'number' && typeof o.y === 'number') { o.x += de; o.y += dn; n++; }
        Object.keys(o).forEach(k => { if (k !== 'ent' && k !== 'majorAxisEndPoint' && k !== 'normal' && k !== 'extrusion' && o[k] && typeof o[k] === 'object') w(o[k], depth + 1, inPos || POS.test(k)); });
    })(ent, 0, false);
    return n > 0;
};
toolHandlers.set('moveItem', pt => {
    if (stepPoints.length === 0) {
        const idx = findEntityAt(pt);
        if (idx === -1) { cmdPrompt.innerText = 'MOVE: Tap closer to an item'; return; }
        moveTargetIdx = idx;
        stepPoints.push({ e: pt.e, n: pt.n });
        cmdPrompt.innerText = 'MOVE [2/3]: Pick Base Point (Snap)';
    } else if (stepPoints.length === 1) {
        stepPoints.push({ e: pt.e, n: pt.n });
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'نقل عنصر [٣/٣]: حدّد نقطة الوجهة (الالتقاط)' : 'MOVE [3/3]: Pick Destination Point (Snap)');
    } else if (stepPoints.length === 2) {
        const de = pt.e - stepPoints.at(1).e;
        const dn = pt.n - stepPoints.at(1).n;
        const ent = entities.at(moveTargetIdx);
        if (ent) {
            saveHistory();
            const parts = ent.grp ? entities.filter(x => x.grp === ent.grp) : [ent];
            let moved = 0; parts.forEach(x => { const _i = entities.indexOf(x); if (_i >= 0 && window.SC_cow) window.SC_cow(_i); if (SC_moveEntity(x, de, dn)) moved++; });
            cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? (moved ? (parts.length > 1 ? ('تم نقل العنصر (' + moved + ' جزء)') : 'تم نقل العنصر') : ('لا يمكن نقل هذا العنصر (النوع: ' + ent.type + ')')) : (moved ? (parts.length > 1 ? 'ITEM MOVED (' + moved + ' parts)' : 'ITEM MOVED') : 'CANNOT MOVE this item (type: ' + ent.type + ')');
            try { window.__scStampT = Date.now(); } catch (e) { }   /* (Main 27 Dec 02:04) a finished command's line is not wiped by the pan hint */
        }
        moveTargetIdx = -1;
        stepPoints = new Array();
    }
});

// 3. Modify Point (E,N,Z)
let modPtIdx = -1;
toolHandlers.set('modPoint', pt => {
    const tol = 28 / scale;
    for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities.at(i);
        if (ent.type === 'point' && Math.hypot(ent.e - pt.e, ent.n - pt.n) < tol) {
            modPtIdx = i;
            const html =
                `<input type="text" id="edPtId" value="${String(ent.id == null ? '' : ent.id).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" placeholder="رقم النقطة">` +
                `<input type="number" id="edPtE" value="${ent.e}" step="any">` +
                `<input type="number" id="edPtN" value="${ent.n}" step="any">` +
                `<input type="number" id="edPtZ" value="${ent.z || 0}" step="any">` +
                `<input type="text" id="edPtCode" value="${ent.code || ''}" placeholder="الكود">` +
                `<div class="m-row">` +
                `<button class="m-btn ok" onclick="applyPointEdit()">Save Changes</button>` +
                `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
                `</div>`;
            showModal('Modify Point: ' + (ent.id == null ? '' : ent.id), html);
            return;
        }
    }
    cmdPrompt.innerText = 'MODIFY: Tap closer to a Point';
});

function applyPointEdit() {
    const ent = entities.at(modPtIdx);
    if (!ent) return;
    // v274 (Main 12:58): strict numbers. "3,5" or "3abc" is REFUSED with a message (it used to be cut to 3 silently); the dialog stays open.
    const strict = v => { const t = String(v == null ? '' : v).trim(); return t !== '' && /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN; };
    const e = strict(document.getElementById('edPtE').value);
    const n = strict(document.getElementById('edPtN').value);
    const zRaw = String(document.getElementById('edPtZ').value || '').trim();
    const zv = zRaw === '' ? 0 : strict(zRaw);
    if (isNaN(e) || isNaN(n) || isNaN(zv)) {
        const which = isNaN(e) ? 'E' : isNaN(n) ? 'N' : 'Z';
        const _ar = !!(window.SC_lang && SC_lang() === 'ar');
        const msg = _ar ? 'لم يُحفظ: قيمة ' + which + ' ليست رقمًا صحيحًا. استخدم أرقامًا ونقطة عشرية فقط (مثال 123.45)' : 'NOT SAVED: ' + which + ' is not a valid number. Use digits and a decimal point only (example 123.45).';
        try { cmdPrompt.innerText = msg; } catch (_) {}
        try { if (window.SC_toast) window.SC_toast(msg, 5000); } catch (_) {}
        return;
    }
    saveHistory();
    if (window.SC_cow) window.SC_cow(modPtIdx); // v3556: copy-on-write before the point is edited in place, so Undo restores it
    { const nid = document.getElementById('edPtId').value.trim(); if (nid) ent.id = nid; } // blank keeps the existing id, never the text "undefined"
    ent.e = e;
    ent.n = n;
    ent.z = zv;
    ent.code = document.getElementById('edPtCode').value.trim();
    try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548: journal the edited point
    closeModal();
    render();
    cmdPrompt.innerText = `POINT ${ent.id == null ? '' : ent.id} UPDATED`;
}

// 4. Trim Line
// Boundaries for TRIM / EXTEND: circles and arcs. Returns parameters t along the infinite line a->b where it meets the circle or arc.
window.SC_lineCircleT = function (a, b, en) {
    const dx = b.e - a.e, dy = b.n - a.n, A = dx * dx + dy * dy; if (A < 1e-18) return [];
    const fx = a.e - en.center.e, fy = a.n - en.center.n, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - en.radius * en.radius;
    const D = B * B - 4 * A * C; if (D < 0) return [];
    if (window.SC_tol ? window.SC_tol.zero(D, B * B + Math.abs(4 * A * C)) : (D <= 1e-10 * (B * B + Math.abs(4 * A * C)))) return []; // v274 (Main 15:04/15:15): a tangent is a double root, not a crossing: nothing to trim or extend against (shared tolerance, first customer)
    const sq = Math.sqrt(D), ts = D === 0 ? [-B / (2 * A)] : [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
    if (en.type === 'circle') return ts;
    const T = Math.PI * 2, sA = -en.startAngle, eA = -en.endAngle, st = en.ccw === false ? eA : sA, ea = en.ccw === false ? sA : eA; // stored arc angles are y-flipped
    const span = (((ea - st) % T) + T) % T || T;
    return ts.filter(t => { const x = a.e + t * dx - en.center.e, y = a.n + t * dy - en.center.n; const rel = (((Math.atan2(y, x) - st) % T) + T) % T; return rel <= span + 1e-9; });
};
toolHandlers.set('trimLine', pt => {
    const idx = findEntityAt(pt);
    if (idx === -1 || entities.at(idx).type !== 'line') {
        cmdPrompt.innerText = 'TRIM: Tap on a Line to trim';
        return;
    }
    const target = entities.at(idx);
    const dx = target.p2.e - target.p1.e, dy = target.p2.n - target.p1.n;
    const len2 = dx * dx + dy * dy;
    // v274 (Main 15:23): a target line of zero length used to return with no word at all
    if (SC_tol.below(len2, SC_tol.M.LEN2)) { cmdPrompt.innerText = 'TRIM: the line has zero length (start = end), so there is nothing to trim'; return; }

    const tClick = Math.max(0, Math.min(1, ((pt.e - target.p1.e) * dx + (pt.n - target.p1.n) * dy) / len2));
    const segs = getAllSegments();
    let tParams = new Array(0, 1);

    segs.forEach(s => {
        if (s.ent === target) return;
        const inter = calcLineIntersection(target.p1, target.p2, s.p1, s.p2, false);
        if (inter) {
            const t = ((inter.e - target.p1.e) * dx + (inter.n - target.p1.n) * dy) / len2;
            // v274 (Main 17:56 defect 4): a boundary that only TOUCHES the target at one of its vertices (a faceted circle tangent to the line) is not a crossing.
            // At a shared vertex the two neighbouring segments must lie on opposite sides of the target line to count.
            try {
                const eps = 1e-9 * Math.max(1, Math.sqrt(len2)), V = (Math.hypot(inter.e - s.p1.e, inter.n - s.p1.n) <= eps) ? s.p1 : (Math.hypot(inter.e - s.p2.e, inter.n - s.p2.n) <= eps) ? s.p2 : null;
                if (V) {
                    const O1 = V === s.p1 ? s.p2 : s.p1, sd = q => dx * (q.n - target.p1.n) - dy * (q.e - target.p1.e), same = (a, b) => Math.hypot(a.e - b.e, a.n - b.n) <= eps;
                    let touch = false;
                    segs.forEach(s2 => { if (touch || s2 === s || s2.ent !== s.ent) return; const O2 = same(s2.p1, V) ? s2.p2 : same(s2.p2, V) ? s2.p1 : null; if (!O2) return; const a = sd(O1), c = sd(O2); if ((a > 0 && c > 0) || (a < 0 && c < 0)) touch = true; });
                    if (touch) return;
                }
            } catch (_) { }
            if (SC_tol.above(t, SC_tol.M.PARAM) && SC_tol.below(t, 1 - SC_tol.M.PARAM)) tParams.push(t);
        }
    });

    entities.forEach(en => { if ((en.type === 'circle' || en.type === 'arc') && en !== target) { const lay = layers.get(en.layer); if (lay && !lay.visible) return; SC_lineCircleT(target.p1, target.p2, en).forEach(t => { if (SC_tol.above(t, SC_tol.M.PARAM) && SC_tol.below(t, 1 - SC_tol.M.PARAM)) tParams.push(t); }); } });
    if (tParams.length <= 2) { cmdPrompt.innerText = 'TRIM: No intersecting line found'; return; }
    tParams.sort((a, b) => a - b);

    let tLow = 0, tHigh = 1;
    for (let i = 0; i < tParams.length - 1; i++) {
        if (tClick >= tParams.at(i) && tClick <= tParams.at(i + 1)) {
            tLow = tParams.at(i);
            tHigh = tParams.at(i + 1);
            break;
        }
    }

    const ptAt = t => ({
        e: target.p1.e + t * dx,
        n: target.p1.n + t * dy,
        z: (target.p1.z || 0) + t * ((target.p2.z || 0) - (target.p1.z || 0))
    });

    saveHistory();
    const mk = (a, b) => { const o = JSON.parse(JSON.stringify(target)); o.p1 = a; o.p2 = b; return o; };
    const rem = [];
    if (SC_tol.above(tLow, SC_tol.M.PARAM)) rem.push(mk({ e: target.p1.e, n: target.p1.n, z: target.p1.z || 0 }, ptAt(tLow)));
    if (SC_tol.below(tHigh, 1 - SC_tol.M.PARAM)) rem.push(mk(ptAt(tHigh), { e: target.p2.e, n: target.p2.n, z: target.p2.z || 0 }));
    entities.splice(idx, 1, ...rem);
    (typeof selectedIndices !== 'undefined') && selectedIndices.clear();
    /* v3940 (Main 27 Dec 00:24): the trim line is the same pattern as the other completion lines - «تم: » then the
       command's own short name. English is the same string as before. */
    cmdPrompt.innerText = 'LINE TRIMMED';
});

// 5. Extend Line
toolHandlers.set('extendLine', pt => {
    const idx = findEntityAt(pt);
    if (idx === -1 || entities.at(idx).type !== 'line') {
        cmdPrompt.innerText = 'EXTEND: Tap near end of a Line';
        return;
    }
    const target = entities.at(idx);
    const d1 = Math.hypot(pt.e - target.p1.e, pt.n - target.p1.n);
    const d2 = Math.hypot(pt.e - target.p2.e, pt.n - target.p2.n);
    const extendP2 = (d2 <= d1);

    const a = extendP2 ? target.p1 : target.p2;
    const b = extendP2 ? target.p2 : target.p1;
    const dx = b.e - a.e, dy = b.n - a.n;
    const len2 = dx * dx + dy * dy;
    // v274 (Main 15:23): a target line of zero length used to return with no word at all
    if (SC_tol.below(len2, SC_tol.M.LEN2)) { cmdPrompt.innerText = 'EXTEND: the line has zero length (start = end), so there is nothing to extend'; return; }

    const segs = getAllSegments();
    let bestT = Infinity, bestPt = null;

    segs.forEach(s => {
        if (s.ent === target) return;
        const inter = calcLineIntersection(a, b, s.p1, s.p2, true);
        if (inter) {
            const t = ((inter.e - a.e) * dx + (inter.n - a.n) * dy) / len2;
            const uDx = s.p2.e - s.p1.e, uDy = s.p2.n - s.p1.n;
            const uLen2 = uDx * uDx + uDy * uDy;
            const u = uLen2 > 0 ? ((inter.e - s.p1.e) * uDx + (inter.n - s.p1.n) * uDy) / uLen2 : 0;
            if (SC_tol.above(t, 1 + SC_tol.M.PARAM) && u >= -SC_tol.M.PARAM && u <= 1 + SC_tol.M.PARAM && t < bestT) {
                bestT = t;
                bestPt = inter;
            }
        }
    });

    entities.forEach(en => { if (en.type !== 'circle' && en.type !== 'arc') return; const lay = layers.get(en.layer); if (lay && !lay.visible) return; SC_lineCircleT(a, b, en).forEach(t => { if (SC_tol.above(t, 1 + SC_tol.M.PARAM) && t < bestT) { bestT = t; bestPt = { e: a.e + t * dx, n: a.n + t * dy, z: (a.z || 0) + t * ((b.z || 0) - (a.z || 0)) }; } }); });
    if (!bestPt) { cmdPrompt.innerText = 'EXTEND: No boundary in path'; return; }
    saveHistory();
    { const _i = entities.indexOf(target); if (_i >= 0 && window.SC_cow) window.SC_cow(_i); } // v3556: the undo snapshot shares this object, so it is copied before the edit or Undo cannot restore the line
    if (extendP2) target.p2 = bestPt;
    else target.p1 = bestPt;
    cmdPrompt.innerText = 'LINE EXTENDED';
});

initDrawAndEditMenus();
// =========================================================================
// [END OF draw.js]
// =========================================================================

// ===== js/arabictext.js =====
// SurveyCAD Pro - TEXT folder (v124): write text in Arabic (right-to-left, shaped) or English, with a font choice and a height.
// Text follows the drawing's own settings by default (height = the drawing's most common text height, layer 0), like AutoCAD.
(function () {
    const FONTS = [
        ['naskh', 'Serif (system)', "'SC Naskh', serif"],
        ['kufi', 'Sans-serif (system)', "'SC Kufi', sans-serif"],
        ['sansar', 'Sans Arabic (system)', "'SC SansAr', sans-serif"],
        ['arial', 'Arial', 'Arial, sans-serif'],
        ['tahoma', 'Tahoma', "Tahoma, 'SC SansAr', sans-serif"],
        ['trad', 'Traditional Arabic', "'Traditional Arabic', 'SC Naskh', serif"],
        ['times', 'Times New Roman', "'Times New Roman', 'SC Naskh', serif"],
        ['mono', 'Courier (CAD style)', "'Courier New', monospace, 'SC Naskh'"]
    ];
    window.SC_textFonts = FONTS;
    const KEY = 'SC_TextStyle';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
    const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) {} };
    const num = t => (typeof window.SC_num === 'function') ? window.SC_num(t) : parseFloat(String(t).replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0)).replace(',', '.'));
    function defaultH() {
        const st = window.SC_drawingTextStyle && window.SC_drawingTextStyle();
        if (st) return st.h;
        if (typeof txtMode !== 'undefined' && txtMode === 'auto' && typeof txtHeightM === 'number' && txtHeightM > 0) return txtHeightM; // A4: the same height the labels use (Settings > text size)
        return +(14 / scale).toPrecision(3); // 14 screen px at the current zoom
    }
    function dialog(pt) {
        const S = load(), h0 = +(S.h > 0 ? S.h : defaultH()).toPrecision(12);
        let lang = (window.SC_inLang ? window.SC_inLang() : 'en');
        const opts = FONTS.map(f => '<option value="' + f[0] + '"' + (S.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('');
        const html = '<div class="m-row" style="gap:6px;"><button class="m-btn blue" id="scTxAr">Arabic (RTL) / عربي</button><button class="m-btn" id="scTxEn">English (LTR) / إنجليزي</button></div>' +
            '<textarea id="scTxIn" rows="3" style="width:100%;margin-top:8px;font-size:18px;" placeholder="اكتب النص. إدخال = سطر جديد"></textarea>' +
            '<label class="sc-fm-lbl" for="scTxFont">Font / الخط</label><select id="scTxFont" style="width:100%;font-size:16px;">' + opts + '</select>' +
            '<label class="sc-fm-lbl" for="scTxH">Text height (m) / ارتفاع النص</label><input id="scTxH" type="text" inputmode="decimal" value="' + h0 + '">' +
            '<div id="scTxPrev" style="margin-top:8px;min-height:36px;font-size:22px;color:#e6edf3;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:6px;"></div>' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTxOk">ADD TEXT / إضافة النص</button></div>';
        // v287 (Main 04:42): the dock list must not stay over the text dialog - it covered the dialog and ate canvas taps.
        try { if (window.SC_dockClose) window.SC_dockClose(); } catch (_) { }
        showModal('Text / نص', html);
        { const w = setInterval(() => { const m = document.getElementById('universalModal'); if (!m || m.style.display !== 'block') { clearInterval(w); if (activeTool === 'drawTextAr') { try { setPanMode(); } catch (_) {} } } }, 250); }
        const g = id => document.getElementById(id);
        const fam = () => (FONTS.find(f => f[0] === g('scTxFont').value) || FONTS[0])[2];
        const refresh = () => {
            g('scTxAr').classList.toggle('blue', lang === 'ar'); g('scTxEn').classList.toggle('blue', lang === 'en');
            const t = g('scTxIn'); t.dir = lang === 'ar' ? 'rtl' : 'ltr'; t.style.textAlign = lang === 'ar' ? 'right' : 'left';
            const p = g('scTxPrev'); p.dir = lang === 'ar' ? 'rtl' : 'ltr'; p.style.fontFamily = fam(); p.textContent = t.value || (lang === 'ar' ? 'نص تجريبي' : 'Sample text');
        };
        g('scTxAr').onclick = () => { lang = 'ar'; refresh(); }; g('scTxEn').onclick = () => { lang = 'en'; refresh(); };
        g('scTxIn').oninput = refresh; g('scTxFont').onchange = refresh; refresh();
        g('scTxOk').onclick = () => {
            const txt = g('scTxIn').value.replace(/\r/g, '').split('\n').map(l => l.trim()).join('\n').replace(/^\n+|\n+$/g, ''), h = num(g('scTxH').value);
            if (!txt) { cmdPrompt.innerText = 'Type the text first'; return; }
            if (!(h > 0)) { cmdPrompt.innerText = 'Text height must be a number greater than 0'; return; }
            const font = g('scTxFont').value; save({ lang, font, h });
            const st = window.SC_drawingTextStyle && window.SC_drawingTextStyle();
            const ent = { type: 'text', e: pt.e, n: pt.n, z: pt.z || 0, text: txt, h, font, rtl: lang === 'ar', layer: st ? st.layer : (window.SC_dl ? window.SC_dl('0') : '0') }; // v287 (Main 04:42): a new text goes on the current layer ("0"), like every other new item - it was hard-wired to DESIGN
            saveHistory(); entities.push(ent); try { if (typeof ensureLayer === 'function') ensureLayer(ent.layer); } catch (_) {}
            closeModal(); render(); try { setPanMode(); } catch (_) {} cmdPrompt.innerText = window.SC_one('تم: نص (' + (lang === 'ar' ? 'عربي' : 'إنجليزي') + ', ' + (FONTS.find(f => f[0] === font) || [])[1] + ', h ' + (+(+h).toPrecision(12)) + ' m)', 'TEXT ADDED (' + (lang === 'ar' ? 'Arabic' : 'English') + ', ' + (FONTS.find(f => f[0] === font) || [])[1] + ', h ' + (+(+h).toPrecision(12)) + ' m)');
        };
    }
    toolHandlers.set('drawTextAr', pt => { dialog(pt); });
    window.SC_textStyleDialog = function () {
        const S = load();
        const opts = FONTS.map(f => '<option value="' + f[0] + '"' + (S.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('');
        showModal('Text Style', '<label class="sc-fm-lbl" for="scTsF">Default font</label><select id="scTsF" style="width:100%;font-size:16px;">' + opts + '</select>' +
            '<label class="sc-fm-lbl" for="scTsH">Default text height (m), empty = drawing\'s own</label><input id="scTsH" type="text" inputmode="decimal" value="' + (S.h > 0 ? S.h : '') + '">' +
            '<div class="m-row" style="margin-top:8px;"><button class="m-btn ok" id="scTsOk">SAVE</button></div>');
        document.getElementById('scTsOk').onclick = () => { const h = num(document.getElementById('scTsH').value); save({ lang: S.lang, font: document.getElementById('scTsF').value, h: h > 0 ? h : 0 }); closeModal(); cmdPrompt.innerText = 'TEXT STYLE SAVED'; };
    };
})();
(function(){function r(){if(window.SC_registerHelp)window.SC_registerHelp(/^Text \/ /,"<h4>TEXT: what it does</h4><p>Adds a text note to the drawing at the point you tap. It is a normal drawing text: it scales with the drawing, it zooms with it, and it is saved with it.</p><h4>Steps</h4><ol><li>Choose Draw > Text, then tap the position on the board.</li><li>Pick <b>Arabic (RTL)</b> or <b>English (LTR)</b>. This sets the direction of the box and of the saved text.</li><li>Type the text. Enter makes a new line. Each line is trimmed.</li><li>Pick a <b>Font</b>. The preview shows it. The fonts are the ones on the phone (system fonts).</li><li>Set the <b>Text height</b> in meters of the drawing. The default is the most common text height of the drawing, or 14 screen px at the current zoom.</li><li>Tap <b>ADD TEXT</b>. The command ends. To add another, start Text again.</li></ol><p>Closing the box with X also ends the command. The last language, font and height are remembered.</p>","<h4>\u0623\u0645\u0631 \u0627\u0644\u0646\u0635: \u0648\u0638\u064a\u0641\u062a\u0647</h4><p>\u064a\u0636\u064a\u0641 \u0646\u0635\u0627 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 \u0639\u0646\u062f \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u062a\u064a \u062a\u0636\u063a\u0637\u0647\u0627. \u0647\u0648 \u0646\u0635 \u0631\u0633\u0645 \u0639\u0627\u062f\u064a: \u064a\u0643\u0628\u0631 \u0648\u064a\u0635\u063a\u0631 \u0645\u0639 \u0627\u0644\u0631\u0633\u0645 \u0648\u064a\u062a\u062d\u0641\u0638 \u0645\u0639\u0647.</p><h4>\u0627\u0644\u062e\u0637\u0648\u0627\u062a</h4><ol><li>\u0627\u062e\u062a\u0631 Draw \u062b\u0645 Text \u062b\u0645 \u0627\u0636\u063a\u0637 \u0645\u0643\u0627\u0646 \u0627\u0644\u0646\u0635 \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u062d\u0629.</li><li>\u0627\u062e\u062a\u0631 <b>\u0639\u0631\u0628\u064a (RTL)</b> \u0623\u0648 <b>\u0625\u0646\u062c\u0644\u064a\u0632\u064a (LTR)</b>. \u062f\u0647 \u0628\u064a\u062d\u062f\u062f \u0627\u062a\u062c\u0627\u0647 \u0627\u0644\u0643\u062a\u0627\u0628\u0629.</li><li>\u0627\u0643\u062a\u0628 \u0627\u0644\u0646\u0635. Enter \u0633\u0637\u0631 \u062c\u062f\u064a\u062f. \u0643\u0644 \u0633\u0637\u0631 \u0628\u064a\u062a\u0646\u0636\u0641 \u0645\u0646 \u0627\u0644\u0645\u0633\u0627\u0641\u0627\u062a.</li><li>\u0627\u062e\u062a\u0631 <b>\u0627\u0644\u062e\u0637</b>. \u0627\u0644\u0645\u0639\u0627\u064a\u0646\u0629 \u0628\u062a\u0648\u0631\u064a\u0647. \u0627\u0644\u062e\u0637\u0648\u0637 \u0647\u064a \u062e\u0637\u0648\u0637 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0646\u0641\u0633\u0647.</li><li>\u062d\u062f\u062f <b>\u0627\u0631\u062a\u0641\u0627\u0639 \u0627\u0644\u0646\u0635</b> \u0628\u0627\u0644\u0645\u062a\u0631. \u0627\u0644\u0627\u0641\u062a\u0631\u0627\u0636\u064a \u0647\u0648 \u0623\u0643\u062b\u0631 \u0627\u0631\u062a\u0641\u0627\u0639 \u0646\u0635 \u0641\u064a \u0627\u0644\u0631\u0633\u0645\u060c \u0623\u0648 14 \u0628\u0643\u0633\u0644 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0639\u0646\u062f \u0627\u0644\u0632\u0648\u0645 \u0627\u0644\u062d\u0627\u0644\u064a.</li><li>\u0627\u0636\u063a\u0637 <b>ADD TEXT</b>. \u0627\u0644\u0623\u0645\u0631 \u0628\u064a\u0642\u0641\u0644. \u0644\u0625\u0636\u0627\u0641\u0629 \u0646\u0635 \u062a\u0627\u0646\u064a \u0627\u0628\u062f\u0623 \u0627\u0644\u0623\u0645\u0631 \u0645\u0646 \u062c\u062f\u064a\u062f.</li></ol><p>\u0642\u0641\u0644 \u0627\u0644\u0646\u0627\u0641\u0630\u0629 \u0628\u0640 X \u0628\u064a\u0642\u0641\u0644 \u0627\u0644\u0623\u0645\u0631 \u0643\u0645\u0627\u0646. \u0622\u062e\u0631 \u0644\u063a\u0629 \u0648\u062e\u0637 \u0648\u0627\u0631\u062a\u0641\u0627\u0639 \u0628\u064a\u062a\u062d\u0641\u0638\u0648\u0627.</p>")}if(window.SC_registerHelp)r();else window.addEventListener('load',r)})();

// ===== js/pastel.js =====
// v130: colours disabled (see paint)
// v127: pastel squares. Top row (except Home) pink, quick-commands row light blue,
// side column (Select .. GPS Options) light green, every Close button light green.
// Layout code writes inline !important colours, so this re-applies them after every layout pass.
(function () {
    const PINK = ['#ffd6e4', '#f2a9c3', '#4a1f2e'], BLUE = ['#d4e8ff', '#a6c8f0', '#0f2a4a'], GREEN = ['#d3f2d9', '#9fd6aa', '#12391c'];
    const dk = i => '#scDock .sc-dk[data-i="' + i + '"]';
    const MAP = [
        [PINK, [3, 5, 7, 8, 10, 11].map(dk)],
        [BLUE, ['#tbFit', '#tbUndo', '#tbRedo', '#tbRedraw', '#scFabGps', dk(4)]],
        [GREEN, ['#tbSelect', '#tbPan', dk(0), dk(1), dk(2), dk(6), '.fab-container .fab-btn:not(#scFabGps)']]
    ];
    function paint(el, c) {
        return; // v130: - pastel colours removed, dark squares restored (geometry changes stay)
        if (!el || el.classList.contains('on')) return;
        el.classList.add('sc-pas'); const s = el.style;
        if (s.backgroundColor !== c[0]) { s.setProperty('background', c[0], 'important'); s.setProperty('border-color', c[1], 'important'); }
    }
    function run() {
        try {
            { // v129: quick-commands row: six identical squares (same width, height, radius, even spacing); GRID/ZOOM cell to the right
                const ids = ['tbFit', 'tbUndo', 'tbRedo', 'tbRedraw', 'tbPan', 'scFabGps'];
                const els = ids.map(i => i ? document.getElementById(i) : document.querySelector('#scDock .sc-dk[data-i="4"]'));
                if (els.every(Boolean) && window.innerWidth <= window.innerHeight) { // v255: portrait row only; in landscape landscape.js owns this column
                    if (!window.__scFmt3386) {
                    const W = window.innerWidth, cell = 64, gap = 3, h = 46; let w = Math.floor((W - cell - gap * 7) / 6); if (w < 44) w = Math.min(44, Math.floor((W - 21) / 6)); // v273 (Main 09:21): a quick-row button is never narrower than 44 px, top = els[0].getBoundingClientRect().top > 0 && els[1].getBoundingClientRect().top > 0 ? 82 : 82;
                    const sig = W + '|' + els.map(e => e.style.left + e.style.width).join();
                    els.forEach(e => { if (e.dataset.scSkO === undefined) e.dataset.scSkO = e.getAttribute('style') || ''; }); /* v255: keep the original style so landscape can restore it */ els.forEach((e, i) => { const s = e.style; const L = (gap + i * (w + gap)) + 'px'; if (s.left !== L || s.width !== w + 'px' || s.height !== h + 'px') { ['left', L, 'top', top + 'px', 'width', w + 'px', 'height', h + 'px', 'min-width', '0', 'min-height', '0', 'border-radius', '8px', 'padding', '0', 'margin', '0', 'right', 'auto', 'bottom', 'auto'].forEach((v, k, arr) => { if (k % 2 === 0) s.setProperty(v, arr[k + 1], 'important'); }); window.__scQrChanged = true; } e.querySelectorAll('svg').forEach(v => { if (v.getAttribute('width') !== '18') { v.setAttribute('width', '18'); v.setAttribute('height', '18'); } }); });
                    if (window.__scQrChanged) { window.__scQrChanged = false;
                        let _ny = -1; try { const _tb = document.querySelector('.t.on'); _ny = _tb && _tb.getClientRects().length ? Math.round(_tb.getBoundingClientRect().top) : Math.round(window.innerHeight - 70); } catch (_) { }
                        if (window.__scNoteY !== _ny) { window.__scNoteY = _ny; try { render(); } catch (_) { } } }
                                        }
                    if (window.__scFmt3386) { let _ny0 = -1; try { const _tb0 = document.querySelector('.t.on'); _ny0 = _tb0 && _tb0.getClientRects().length ? Math.round(_tb0.getBoundingClientRect().top) : Math.round(window.innerHeight - 70); } catch (_) { } if (window.__scNoteY !== _ny0) { window.__scNoteY = _ny0; try { render(); } catch (_) { } } }
                }
            }
            MAP.forEach(m => m[1].forEach(sel => document.querySelectorAll(sel).forEach(el => {
                if (el.id === 'scFabGps' || el.id === 'tbFit' || el.id === 'tbUndo' || el.id === 'tbRedo' || el.id === 'tbRedraw' || el.matches('.fab-btn.dist,.fab-btn')) { }
                paint(el, m[0]);
            })));
            document.querySelectorAll('button, .sc-st, .m-btn').forEach(el => {
                if (el.querySelector('button')) return;
                const t = (el.innerText || '').replace(/[✕✖×xX]/g, '').trim();
                if (/^close$/i.test(t)) paint(el, GREEN);
            });
        } catch (_) { }
    }
    window.SC_pastel = run;
    /* v3478: this repainted every Close button twice a second for the whole session to catch buttons that appear later.
       A frame-debounced child-list observer does the same job at the moment a button is added. */
    (function () {
        var _t = 0;
        try {
            new MutationObserver(function () {
                if (_t) return;
                _t = setTimeout(function () { _t = 0; try { run(); } catch (e) {} }, 16);
            }).observe(document.body, { childList: true, subtree: true });
        } catch (e) { setInterval(run, 500); }
    })();
    document.addEventListener('DOMContentLoaded', run);
})();

// ===== js/pointsize.js =====
// v158: Points > Point Size (PDSIZE) + point shape (PDMODE) + point colour. AutoCAD-literal names.
(function () {
    const LS = (k, d) => { try { return localStorage.getItem(k) || d; } catch (_) { return d; } };
    const SV = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { } };
    window.SC_ptSizeMode = LS('sc_ptmode', 'auto'); /* v3536 (owner: the point takes the drawing's natural size inside the board, not a fixed screen dot) */ window.SC_ptAbs = parseFloat(LS('sc_ptabs', '')) || 0.5;
    try { window.SC_pdMode = JSON.parse(LS('sc_pdmode', '')) || null; } catch (_) { window.SC_pdMode = null; }
    if (!window.SC_pdMode) {
        const o = LS('sc_ptstyle', 'circx'); // migrate the older marker choice
        window.SC_pdMode = ({ circx: { b: 'x', c: 1, q: 0 }, dot: { b: 'dot', c: 0, q: 0 }, plus: { b: 'plus', c: 0, q: 0 }, x: { b: 'x', c: 0, q: 0 }, circdot: { b: 'dot', c: 1, q: 0 } })[o] || { b: 'x', c: 1, q: 0 };
    }
    window.SC_ptStyle = 'circx'; // old chooser no longer used for drawing
    window.SC_ptColor = LS('sc_ptcolor', '') || '';
    const SHAPES = [['none', 0, 0, 'Empty'], ['dot', 0, 0, 'Dot'], ['plus', 0, 0, 'Plus'], ['x', 0, 0, 'X'], ['tick', 0, 0, 'Tick'],
        ['none', 1, 0, 'Circle'], ['dot', 1, 0, 'Circle+Dot'], ['plus', 1, 0, 'Circle+Plus'], ['x', 1, 0, 'Circle+X'], ['tick', 1, 0, 'Circle+Tick'],
        ['none', 0, 1, 'Square'], ['dot', 0, 1, 'Square+Dot'], ['plus', 0, 1, 'Square+Plus'], ['x', 0, 1, 'Square+X'], ['tick', 0, 1, 'Square+Tick'],
        ['none', 1, 1, 'Circle+Square'], ['dot', 1, 1, 'C+Sq+Dot'], ['plus', 1, 1, 'C+Sq+Plus'], ['x', 1, 1, 'C+Sq+X'], ['tick', 1, 1, 'C+Sq+Tick']];
    const COLORS = [['', 'Layer'], ['#ffffff', 'White'], ['#ff3b30', 'Red'], ['#ffd60a', 'Yellow'], ['#30d158', 'Green'], ['#00e5ff', 'Cyan'], ['#2f81f7', 'Blue'], ['#ff2bd6', 'Magenta'], ['#ff9500', 'Orange'], ['#bfff00', 'Lime'], ['#00ff7f', 'Spring'], ['#00bfff', 'Sky'], ['#7f00ff', 'Violet'], ['#ff007f', 'Rose'], ['#a52a2a', 'Brown'], ['#808080', 'Gray'], ['#000000', 'Black']];
    function icon(b, c, q) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 28; const g = cv.getContext('2d');
        g.strokeStyle = g.fillStyle = '#e6edf3'; g.lineWidth = 1.2; g.beginPath(); const m = 14, R = 9;
        if (b === 'dot') { g.arc(m, m, 2, 0, 7); g.fill(); g.beginPath(); } else if (b === 'plus') { g.moveTo(m - R, m); g.lineTo(m + R, m); g.moveTo(m, m - R); g.lineTo(m, m + R); } else if (b === 'x') { g.moveTo(m - R, m - R); g.lineTo(m + R, m + R); g.moveTo(m + R, m - R); g.lineTo(m - R, m + R); } else if (b === 'tick') { g.moveTo(m, m); g.lineTo(m, m - R); }
        if (c) { g.moveTo(m + R, m); g.arc(m, m, R, 0, 7); } if (q) g.rect(m - R, m - R, 2 * R, 2 * R); g.stroke(); return cv.toDataURL();
    }
    window.SC_pointSizeDialog = function () {
        let mode = window.SC_ptSizeMode, md = Object.assign({}, window.SC_pdMode), col = window.SC_ptColor;
        showModal('Point Size', '<div id="scPsBox" style="min-height:70px;">' +
            '<div style="font-size:12px;color:#8b949e;margin-bottom:6px;">Like AutoCAD PDMODE / PDSIZE. Default is a constant screen size (like PDSIZE = 0). Relative follows the zoom, Absolute is a fixed size in meters. The PDMODE/PDSIZE saved in a DWG is used only in Relative mode until you save your own setting.</div>' +
            '<div style="font-size:12px;color:#8b949e;">Point Style (PDMODE)</div><div id="scPsShapes" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0 8px;"></div>' +
            '<div style="font-size:12px;color:#8b949e;">Point Color</div><div id="scPsCols" style="display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px;"></div>' +
            '<div style="display:flex;flex-direction:column;gap:6px;"><button class="m-btn blue" id="scPsScr" style="font-size:13px;padding:6px 8px;line-height:1.2;">Set Size Relative to Screen<br><small>fixed size, does not change when you zoom</small></button>' +
            '<button class="m-btn blue" id="scPsAbs" style="font-size:13px;padding:6px 8px;line-height:1.2;">Set Size in Absolute Units<br><small>size in meters, grows and shrinks with zoom</small></button>' +
            '<label style="font-size:12px;color:#8b949e;">Point size in meters (Absolute Units)</label>' +
            '<input id="scPsVal" type="text" lang="en" dir="ltr" inputmode="decimal" value="' + window.SC_ptAbs + '" style="width:100%;font-size:18px;padding:8px;box-sizing:border-box;"></div></div>' +
            '<div style="display:flex;gap:8px;margin-top:10px;position:sticky;bottom:-14px;background:#161b22;padding:8px 0 14px;z-index:3;"><button class="m-btn ok" id="scPsApply" style="flex:1;">Apply</button><button class="m-btn blue" id="scPsSave" style="flex:1;">Save</button></div>');
        const $ = id => document.getElementById(id);
        const paint = () => {
            $('scPsShapes').innerHTML = ''; SHAPES.forEach(s => { const b = document.createElement('button'); const on = s[0] === md.b && s[1] === md.c && s[2] === md.q; b.title = s[3]; b.setAttribute('aria-label', s[3]); b.style.cssText = 'padding:2px;border-radius:6px;background:#161b22;border:2px solid ' + (on ? '#2ea043' : '#30363d'); b.innerHTML = '<img src="' + icon(s[0], s[1], s[2]) + '" width="28" height="28" style="display:block;margin:auto">'; b.onclick = () => { md = { b: s[0], c: s[1], q: s[2] }; paint(); live(); }; $('scPsShapes').appendChild(b); });
            $('scPsCols').innerHTML = ''; COLORS.forEach(c => { const b = document.createElement('button'); b.title = c[1]; b.setAttribute('aria-label', c[1]); b.style.cssText = 'width:30px;height:30px;border-radius:50%;border:3px solid ' + (col === c[0] ? '#2ea043' : '#30363d') + ';background:' + (c[0] || 'linear-gradient(135deg,#888 50%,#333 50%)'); b.onclick = () => { col = c[0]; paint(); live(); }; $('scPsCols').appendChild(b); });
            $('scPsScr').style.outline = mode === 'screen' ? '2px solid #fff' : 'none'; $('scPsAbs').style.outline = mode === 'abs' ? '2px solid #fff' : 'none';
        };
        const val = () => { const v = parseFloat(window.SC_latinDigits($('scPsVal').value).replace(',', '.')); return v > 0 ? v : null; };
        const commit = save => {
            if (mode === 'abs' && !val()) { cmdPrompt.innerText = 'Point size must be more than 0'; return false; }
            if (val()) window.SC_ptAbs = val(); window.SC_ptSizeMode = mode; window.SC_pdMode = md; window.SC_ptColor = col;
            if (save) { SV('sc_ptmode', mode); SV('sc_ptabs', String(window.SC_ptAbs)); SV('sc_pdmode', JSON.stringify(md)); SV('sc_ptcolor', col); }
            render(); return true;
        };
        const live = () => { /* preview on board stays unchanged until Apply */ };
        $('scPsScr').onclick = () => { mode = 'screen'; paint(); }; $('scPsAbs').onclick = () => { mode = 'abs'; paint(); };
        $('scPsApply').onclick = () => { if (commit(false)) { closeModal(); cmdPrompt.innerText = 'POINT STYLE APPLIED'; } };
        $('scPsSave').onclick = () => { if (commit(true)) { closeModal(); cmdPrompt.innerText = 'POINT STYLE SAVED'; } };
        const fitShapes = () => { const g = $('scPsShapes'); if (!g) return; const host = g.parentElement; const avail = (host && host.clientWidth) || 0; if (avail < 60) return; const n = Math.max(3, Math.min(5, Math.floor((avail + 4) / 48))); g.style.gridTemplateColumns = 'repeat(' + n + ',1fr)'; };
        paint(); fitShapes(); setTimeout(fitShapes, 60);
        if (!window.__scPsFit) { window.__scPsFit = 1; window.addEventListener('resize', () => { if (document.getElementById('scPsShapes')) fitShapes(); }); }
    };
})();

// ===== js/ortho.js =====
// ORTHO (AutoCAD F8): while ON, the 2nd and later picks of Line / Polyline / Rectangle-free tools / Move / Copy go only
// horizontal or vertical from the base point. An object snap still wins (as in AutoCAD). Typed coordinates are never changed.
(function () {
  window.SC_ortho = (function () { try { return localStorage.sc_ortho === '1'; } catch (_) { return false; } })();
  const TOOLS = { line: 0, pline: 1, moveItem: 0, selMove: 0, selCopy: 0, rotRect: 0, dist2d: 0, dist3d: 0, measDist: 0, leader: 0, chainage: 1, areaPts: 1, textLine: 0, circle2p: 0, arc3p: 1, angle3: 1, offInterval: 0 };
  window.SC_orthoApply = function (w) {
    try {
      if (!window.SC_ortho || typeof activeTool === 'undefined' || !(activeTool in TOOLS) || !stepPoints || !stepPoints.length) return w;
      const b = TOOLS[activeTool] ? stepPoints[stepPoints.length - 1] : stepPoints[0];
      const de = w.e - b.e, dn = w.n - b.n;
      return Math.abs(de) >= Math.abs(dn) ? { e: w.e, n: b.n, z: w.z } : { e: b.e, n: w.n, z: w.z };
    } catch (_) { return w; }
  };
  window.SC_orthoToggle = function () {
    window.SC_ortho = !window.SC_ortho; try { localStorage.sc_ortho = window.SC_ortho ? '1' : '0'; } catch (_) { }
    try { const p = document.getElementById('cmdPrompt'); if (p) p.innerText = (window.SC_one ? window.SC_one('تعامد (ORTHO): ','ORTHO: ') : 'ORTHO: ') + (window.SC_ortho ? (window.SC_one ? window.SC_one('مفتوح','ON') : 'ON') : (window.SC_one ? window.SC_one('مقفول','OFF') : 'OFF')); } catch (_) { }
    try { render(); } catch (_) { }
    pill();
  };
  function pill() {
    let b = document.getElementById('scOrthoPill');
    if (!b) {
      if (!document.body) return;
      b = document.createElement('button'); b.id = 'scOrthoPill'; b.type = 'button';
      b.innerHTML = '<span>ORTHO</span><small class="sc-ar-only">\u0639\u0645\u0648\u062F\u064A</small>';
      b.style.cssText = 'position:fixed;left:292px;top:82px;width:64px;height:30px;z-index:31;margin:0;padding:0;border-radius:6px;font:700 10px/1.1 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;';
      b.onclick = function (ev) { ev.stopPropagation(); window.SC_orthoToggle(); };
      document.body.appendChild(b);
      const sm = b.querySelector('small'); sm.style.cssText = 'font-size:8.5px;font-weight:600;opacity:.85';
    }
    const on = !!window.SC_ortho;
    b.style.background = on ? '#ffd54f' : '#21262d'; b.style.color = on ? '#161b22' : '#8b949e'; b.style.border = '1px solid ' + (on ? '#ffd54f' : '#30363d');
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.querySelector('span').textContent = on ? 'ORTHO ON' : 'ORTHO';
    { const _a = window.SC_arLabel ? SC_arLabel(on ? 'ORTHO ON' : 'ORTHO') : ''; const _sp = b.querySelector('span'); if (_a && _sp) { _sp.setAttribute('data-ar', _a); _sp.setAttribute('data-no-i18n', '1'); } }
    try { const st = document.getElementById('snapStatus'); if (st) { const r = st.getBoundingClientRect(); if (r.width && r.width <= 100 && r.top >= 40) { var LW = Math.round(r.width), LL = Math.round(r.left); if (LL + LW > innerWidth - 4) LL = Math.max(4, innerWidth - 4 - LW); b.style.left = LL + 'px'; b.style.top = Math.round(r.bottom + 2) + 'px'; b.style.width = LW + 'px'; } else { b.style.left = (innerWidth - 68) + 'px'; b.style.top = '82px'; b.style.width = '64px'; } } } catch (_) { }
  }
  // v297: at 240 px the second top row (Zoom All..GPS) lay over the pill so ORTHO was unreachable. Only when the pill clashes with a visible button: look for the nearest free spot below/left of it.
  function clearPill() {
    try {
      const b = document.getElementById('scOrthoPill'); if (!b || !b.getClientRects().length) return;
      const bs = [...document.querySelectorAll('button')].filter(e => e !== b && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 2).map(e => e.getBoundingClientRect());
      const hit = (l, t, w, h) => bs.some(q => Math.min(q.right, l + w) - Math.max(q.left, l) > 1 && Math.min(q.bottom, t + h) - Math.max(q.top, t) > 1);
      const r = b.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (!hit(r.left, r.top, w, h)) return;
      for (let t = Math.round(r.top); t + h < innerHeight - 60; t += 2) for (let l = Math.round(r.left); l >= 4; l -= 4) if (!hit(l, t, w, h)) { b.style.left = l + 'px'; b.style.top = t + 'px'; return; }
    } catch (_) { }
  }
  // v297: the pill took the width of the SNAP readout (46 px in landscape) and its label was 1-4 px wider than the box (scrollWidth > clientWidth). Grow the box by the measured excess, keeping its right edge on screen.
  function fitPillW() {
    try {
      const b = document.getElementById('scOrthoPill'); if (!b || !b.getClientRects().length) return;
      let n = 0;
      while (b.scrollWidth > b.clientWidth && n++ < 12) {
        const r = b.getBoundingClientRect(); const w = Math.ceil(r.width) + 1; let l = Math.round(r.left);
        if (l + w > innerWidth - 4) l = Math.max(4, innerWidth - 4 - w);
        b.style.setProperty('max-width', 'none', 'important'); b.style.width = w + 'px'; b.style.left = l + 'px';
      }
    } catch (_) { }
  }
  const _pill0 = pill; pill = function () { _pill0(); fitPillW(); clearPill(); }; window.SC_orthoPill = pill;
  window.addEventListener('keydown', function (e) { if (e.key === 'F8') { e.preventDefault(); window.SC_orthoToggle(); } });
  setInterval(pill, 1500);
  window.addEventListener('load', function () { pill(); setTimeout(pill, 1500); });
  window.addEventListener('resize', function () { setTimeout(pill, 100); });
})();

// ===== js/tabs.js =====
// v131: bottom command bar (AutoCAD command line: prompt + typed command) and a drawing-tabs strip above it.
// Tabs = the drawings that are open (a drawing opened, created or imported joins the strip). Closing a tab only closes it,
// the drawing stays saved in Data > Drawings. English names only.
(function () {
    const KEY = 'sc_open_tabs';
    const esc = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { return []; } };
    const put = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (_) { } };
    const dwg = () => window.SC_dwg;
    function st() { try { return dwg().store(); } catch (_) { return { list: {}, current: null }; } }
    let bar, tabs, inp, pr;
    function build() {
        const css = document.createElement('style');
        css.textContent = '#scDwgTabs{position:fixed;left:0;right:0;bottom:44px;height:30px;z-index:60;display:flex;gap:3px;align-items:center;overflow-x:auto;overflow-y:hidden;background:#0d1117;border-top:1px solid #30363d;padding:0 3px;-webkit-overflow-scrolling:touch}' +
            '#scDwgTabs .t{flex:0 0 auto;max-width:150px;display:flex;align-items:center;gap:6px;height:24px;padding:0 4px 0 8px;border:1px solid #30363d;border-radius:6px 6px 0 0;background:#161b22;color:#c9d1d9;font-size:12px;white-space:nowrap}' +
            '#scDwgTabs .t.on{background:#1f6feb;border-color:#58a6ff;color:#fff;font-weight:bold}' +
            '#scDwgTabs .t .n{overflow:hidden;text-overflow:ellipsis;max-width:110px}' +
            '#scDwgTabs .t .x{width:20px;height:20px;line-height:18px;text-align:center;border-radius:4px;font-size:13px;opacity:.85}' +
            '#scDwgTabs .p{flex:0 0 auto;width:28px;height:24px;border:1px solid #30363d;border-radius:6px;background:#161b22;color:#3fb950;font-size:16px;line-height:20px;text-align:center}' +
            '#scCmdBar{position:fixed;left:0;right:0;bottom:0;height:52px;z-index:60;display:flex;align-items:center;gap:6px;background:#0a0e14;border-top:1px solid #30363d;padding:0 6px}' +
            '#scCmdBar .pr{flex:1 1 58%;min-width:0;color:#ffd54f;font-size:11px;font-weight:bold;white-space:nowrap;line-height:25px;max-height:25px;overflow:hidden}' +
            '#scCmdBar input{flex:1 1 40%;min-width:0;height:44px;box-sizing:border-box;background:#161b22;border:1px solid #30363d;border-radius:6px;color:#e6edf3;font-size:15px;padding:0 10px}' +
            '#scCmdBar button{flex:0 0 auto;min-height:44px;height:44px;padding:0 10px;border:1px solid #30363d;border-radius:6px;background:#238636;color:#fff;font-weight:bold;font-size:12px}';
        document.head.appendChild(css);
        tabs = document.createElement('div'); tabs.id = 'scDwgTabs';
        bar = document.createElement('div'); bar.id = 'scCmdBar';
        bar.innerHTML = '<span class="pr"></span><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type a command"><button type="button">Enter</button>';
        document.body.appendChild(tabs); document.body.appendChild(bar);
        pr = bar.querySelector('.pr'); inp = bar.querySelector('input');
        // v295: v296: the tabs strip stands exactly on the command bar, whatever its height (52 px normally, taller when the prompt wraps at 240 px); the old fixed 44 px left the bar covering the lower 8 px of every tab.
        const syncTabsBottom = () => { try { const h = bar.offsetHeight; if (h > 0) tabs.style.setProperty('bottom', h + 'px', 'important'); } catch (_) { } };
        try { if (window.ResizeObserver) new ResizeObserver(syncTabsBottom).observe(bar); } catch (_) { }
        window.addEventListener('resize', () => setTimeout(syncTabsBottom, 60)); setTimeout(syncTabsBottom, 300); setTimeout(syncTabsBottom, 2000);
        const go = () => { const g = document.getElementById('scCmdSug'); if (g) { g.style.display = 'none'; g.innerHTML = ''; } const v = inp.value.trim(); if (!v) return; inp.value = ''; runTyped(v); };
        bar.querySelector('button').onclick = go;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); go(); } });
        inp.addEventListener('keyup', e => { if (e.key === 'Enter' || e.keyCode === 13) { const g = document.getElementById('scCmdSug'); if (g) { g.style.display = 'none'; g.innerHTML = ''; } } });
        inp.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak') { e.preventDefault(); go(); } });
        const sg = document.createElement('div'); sg.id = 'scCmdSug';
        sg.style.cssText = 'position:fixed;left:6px;right:6px;bottom:78px;max-height:200px;overflow:auto;background:#0d1117;border:1px solid #f0c040;border-radius:8px;z-index:99998;display:none';
        document.body.appendChild(sg);
        const hasAr = t => /[\u0600-\u06FF]/.test(t);
        const arn = t => String(t).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0622\u0623\u0625]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/[\u06A9]/g, '\u0643').replace(/[\u06CC]/g, '\u064A').replace(/[^\u0600-\u06FF0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        const ARAL = { 'مساحه': 'area', 'خط': 'line', 'دايره': 'circle', 'دائره': 'circle', 'قياس': 'dist', 'مسافه': 'dist', 'نص': 'text', 'كتابه': 'text', 'طبقه': 'layers', 'طبقات': 'layers', 'نقطه': 'point', 'نقاط': 'point', 'مستطيل': 'rectangle', 'قوس': 'arc', 'تراجع': 'undo', 'اعاده': 'redo', 'نسخ': 'copy', 'تحريك': 'move', 'نقل': 'move', 'مسح': 'erase', 'حذف': 'erase', 'دوران': 'rotate', 'تدوير': 'rotate', 'انعكاس': 'mirror', 'مرآه': 'mirror', 'تكبير': 'scale', 'ازاحه': 'offset', 'قص': 'trim', 'تمديد': 'extend', 'زاويه': 'angle', 'حجم': 'volume', 'كميات': 'volume', 'توقيع': 'stakeout', 'تخطيط': 'stakeout', 'ميزانيه': 'leveling', 'مضلع': 'traverse', 'تقاطع': 'intersect', 'تحويل': 'converter', 'احداثيات': 'converter', 'جدول': 'table', 'تقسيم': 'divide', 'منسوب': 'height', 'ارتفاع': 'height', 'انحدار': 'slope', 'محطه': 'station', 'قطعه': 'parcel', 'حدود': 'boundary', 'متعدد الاضلاع': 'polyline', 'بوليلاين': 'polyline', 'تسميات': 'labels' };
        const arOf = c => arn((window.SC_arLabel ? SC_arLabel(c.title) : '') + ' ' + (/[\u0600-\u06FF]/.test(c.title) ? c.title : ''));
        const arHits = (L, q) => { q = arn(q); if (!q) return []; const al = ARAL[q]; const sc = c => { const a = ' ' + arOf(c) + ' '; return a.includes(' ' + q + ' ') ? 0 : a.includes(' ' + q) ? 1 : 2; }; return L.filter(c => { const a = arOf(c); return (a && a.includes(q)) || (al && String(c.title).toLowerCase().includes(al)); }).sort((x, y) => sc(x) - sc(y)); };
        window.SC_cmdArSearch = v => arHits(leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []), v);
        const norm2 = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        inp.addEventListener('input', () => {
            if (hasAr(inp.value)) {
                sg.innerHTML = ''; const LA = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []), ah = arHits(LA, inp.value).slice(0, 6);
                ah.forEach(c => { const d = document.createElement('div'); const ar = window.SC_arLabel ? SC_arLabel(c.title) : ''; /* v3754 (owner item 14): Arabic is the primary line - on top and right - and the English name sits under it, left. Same row box, same two sizes, order only. */ if (ar) { const s0 = document.createElement('div'); s0.textContent = ar; s0.style.cssText = 'font-size:14px;line-height:16px;color:#e6edf3;direction:rtl;text-align:right'; d.appendChild(s0); const s2 = document.createElement('div'); s2.textContent = c.title; s2.style.cssText = 'font-size:11px;line-height:13px;color:#8b949e;direction:ltr;text-align:left'; d.appendChild(s2); } else d.textContent = c.title; d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px;border-bottom:1px solid #21262d'; d.onclick = () => { inp.value = ''; sg.style.display = 'none'; try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } }; sg.appendChild(d); });
                if (!ah.length) { const d = document.createElement('div'); d.className = 'sc-nomatch'; const s0 = document.createElement('div'); s0.textContent = '\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u062a\u0627\u0626\u062c'; s0.style.cssText = 'font-size:14px;line-height:16px;color:#e6edf3;direction:rtl;text-align:right'; d.appendChild(s0); const s2 = document.createElement('div'); s2.textContent = 'No match'; s2.style.cssText = 'font-size:11px;line-height:13px;color:#8b949e;direction:ltr;text-align:left'; d.appendChild(s2); d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px'; sg.appendChild(d); }
                sg.style.display = 'block'; return;
            }
            let q = norm2(inp.value); sg.innerHTML = ''; if (AL[q]) q = AL[q];
            if (!q || /^[-\d]/.test(q)) { sg.style.display = 'none'; return; }
            const L = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []);
            const hit = L.filter(c => norm2(c.title).includes(q)).sort((a, b) => (norm2(a.title).startsWith(q) ? 0 : 1) - (norm2(b.title).startsWith(q) ? 0 : 1)).slice(0, 6);
            hit.forEach(c => { const d = document.createElement('div'); d.textContent = c.title; d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px;border-bottom:1px solid #21262d'; d.onclick = () => { inp.value = ''; sg.style.display = 'none'; try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } }; sg.appendChild(d); });
            if (!hit.length) { const d = document.createElement('div'); d.className = 'sc-nomatch'; const s0 = document.createElement('div'); s0.textContent = '\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u062a\u0627\u0626\u062c'; s0.style.cssText = 'font-size:14px;line-height:16px;color:#e6edf3;direction:rtl;text-align:right'; d.appendChild(s0); const s2 = document.createElement('div'); s2.textContent = 'No match'; s2.style.cssText = 'font-size:11px;line-height:13px;color:#8b949e;direction:ltr;text-align:left'; d.appendChild(s2); d.style.cssText = 'padding:10px 12px;color:#e6edf3;font-size:14px'; sg.appendChild(d); }
            sg.style.display = 'block';
        });
        
        ['touchstart', 'mousedown', 'click'].forEach(ev => { sg.addEventListener(ev, e => e.stopPropagation()); });
        ['touchstart', 'mousedown', 'click'].forEach(ev => { tabs.addEventListener(ev, e => e.stopPropagation()); bar.addEventListener(ev, e => e.stopPropagation()); });
    }
    const AL = { f8: 'ortho', l: 'line', c: 'circle', pl: 'polyline', a: 'arc', rec: 'rectangle', t: 'text', mt: 'text', po: 'point', pt: 'point', di: 'dist', m: 'move', co: 'copy', cp: 'copy', e: 'erase', u: 'undo', p: 'pan', o: 'offset', tr: 'trim', ex: 'extend', ro: 'rotate', sc: 'scale', mi: 'mirror', j: 'join', st: 'style', la: 'layer', li: 'list', id: 'id point', ar2: 'area', area: 'area' }; // v3497: pt -> POINT (it used to land on Line via the loose 'includes' match in '2-Pts'); do/el/xl/ml/al removed - they pointed at commands that do not exist and only returned Unknown command
    function leaves(nodes, out) { (nodes || []).forEach(n => { if (n.children) leaves(n.children, out); else if (n.run && n.title) out.push(n); }); return out; }
    function listObjs() {
        const sel = (typeof selectedIndices !== 'undefined') ? [...selectedIndices] : [];
        if (!sel.length) { if (window.SC_enterSelectMode) window.SC_enterSelectMode('LIST: SELECT objects (tap, or drag a window), then type LIST again'); else cmdPrompt.innerText = 'LIST: select objects first'; return; }
        const u = ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm', P = (typeof PRECISION === 'number' ? PRECISION : 3), f = v => (+v).toFixed(P), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const pt = q => 'E ' + f(q.e) + '  N ' + f(q.n) + (q.z ? '  Z ' + f(q.z) : '');
        let out = '';
        sel.slice(0, 25).forEach(i => {
            const e = entities[i]; if (!e) return; let r = '<b>' + esc(String(e.type).toUpperCase()) + '</b>  Layer: ' + esc(e.layer || '0') + '<br>';
            if (e.type === 'line') { const L = Math.hypot(e.p2.e - e.p1.e, e.p2.n - e.p1.n); r += 'From ' + pt(e.p1) + '<br>To ' + pt(e.p2) + '<br>Length ' + f(L) + ' ' + u + '  Angle ' + f(Math.atan2(e.p2.n - e.p1.n, e.p2.e - e.p1.e) * 180 / Math.PI) + '\u00b0'; }
            else if (e.type === 'circle') r += 'Center ' + pt(e.center) + '<br>Radius ' + f(e.radius) + ' ' + u + '<br>Circumference ' + f(2 * Math.PI * e.radius) + ' ' + u + '<br>Area ' + f(Math.PI * e.radius * e.radius) + ' ' + u + '\u00b2';
            else if (e.type === 'arc') r += 'Center ' + pt(e.center) + '<br>Radius ' + f(e.radius) + ' ' + u;
            else if (e.type === 'point') r += (e.id ? 'ID ' + esc(e.id) + '<br>' : '') + pt(e);
            else if (e.type === 'text') r += 'Text: ' + esc(e.text) + '<br>At ' + pt(e) + '  Height ' + f(e.h || 0) + ' ' + u;
            else if (e.pts) { let L = 0; for (let k = 1; k < e.pts.length; k++) L += Math.hypot(e.pts[k].e - e.pts[k - 1].e, e.pts[k].n - e.pts[k - 1].n); if (e.closed && e.pts.length > 2) L += Math.hypot(e.pts[0].e - e.pts[e.pts.length - 1].e, e.pts[0].n - e.pts[e.pts.length - 1].n); r += e.pts.length + (e.pts.length === 1 ? ' vertex' : ' vertices') + '' + (e.closed ? ', closed' : '') + '<br>Length ' + f(L) + ' ' + u; if (e.closed && window.SC_shoe) r += '<br>Area ' + f(window.SC_shoe(e.pts).a) + ' ' + u + '\u00b2'; }
            out += r + '<hr>';
        });
        if (sel.length > 25) out += '+ ' + (sel.length - 25) + ' more';
        showCalcOutput('LIST (' + sel.length + ')', out);
    }
    /* v3515: run the control that carries this exact label. Exact normalized match only (case, punctuation and extra
       spaces ignored), first on the visible text, then on aria-label, then on title; a miss returns false so the caller
       still reports Unknown command. */
    window.SC_runByLabel = function (name, allowHidden) {
        try {
            const nz = t => String(t == null ? '' : t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
            const want = nz(name); if (!want) return false;
            const els = [].slice.call(document.querySelectorAll('button,[role=button],.sc-dk,.fab-btn,.sc-st,.it,.sc-hm-btn,.sc-opt-btn'));
            const vis = e => { try { return e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; } catch (_) { return false; } };
            const ok = e => allowHidden ? true : vis(e); /* v3670: the Arabic labels live on controls inside the closed command sheet */
            let hit = els.filter(e => ok(e) && nz(e.textContent) === want)[0];
            if (!hit) hit = els.filter(e => ok(e) && nz(e.getAttribute('aria-label')) === want)[0];
            if (!hit) hit = els.filter(e => ok(e) && nz(e.getAttribute('title')) === want)[0];
            if (!hit) return false;
            try { cmdPrompt.innerText = 'COMMAND: ' + String(name).toUpperCase(); } catch (_) {}
            hit.click();
            return true;
        } catch (_) { return false; }
    };
    function runTyped(v) {
        /* v4179 (owner 1 Jan 19:07): ZOOM 2X is a normal CAD way to type a zoom. It is read here, before the command
           table, and zooms about the middle of the drawing area. ZOOM, ZOOM 2X, ZOOM 2, ZOOM 0.5X all work. */
        try {
            const _mz = /^\s*zoom\s*([0-9]*\.?[0-9]+)?\s*x?\s*$/i.exec(String(v));
            if (_mz) {
                const _f = _mz[1] ? parseFloat(_mz[1]) : 2;
                if (_f > 0 && isFinite(_f)) {
                    const _cw = width, _ch = height;
                    const _w0 = screenToWorld(_cw / 2, _ch / 2);
                    scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * _f));
                    const _sA = worldToScreen(_w0.e, _w0.n);
                    offsetX += (_cw / 2 - _sA.x); offsetY += (_ch / 2 - _sA.y);
                    render();
                    cmdPrompt.innerText = window.SC_one('التكبير ×' + _f, 'ZOOM x' + _f);
                    return;
                }
            }
        } catch (_) { }
        /* v3671 (reviewer: "Leveling" and "Paste" answered Unknown command: ميزانية / لصق): the Arabic word IS the app's own
           name for the command - it is the value in window.SC_AR, keyed by the English name. The word is translated back to
           its English command before anything is matched, so every Arabic name in that map runs its command. */
        try {
            if (window.SC_AR && /[\u0600-\u06FF]/.test(String(v))) {
                var _w = String(v).trim(), _hit = null, _ks = Object.keys(window.SC_AR);
                for (var _i = 0; _i < _ks.length; _i++) { if (String(window.SC_AR[_ks[_i]]).trim() === _w) { _hit = _ks[_i]; break; } }
                /* v3721: an alias the owner uses for the same command, searchable only - no visible name changes. */
                if (!_hit && window.SC_AR_ALIAS) {
                    var _nA = String(v).replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, '').replace(/\u0663/g, '3');
                    var _aM = window.SC_AR_ALIAS, _aK = Object.keys(_aM);
                    for (var _mi = 0; _mi < _aK.length; _mi++) { if (String(_aK[_mi]).replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, '').replace(/\u0663/g, '3') === _nA) { if (typeof _aM[_aK[_mi]] === 'function') { try { _aM[_aK[_mi]](); } catch (_) { } return; } _hit = _aM[_aK[_mi]]; break; } }
                }
                if (!_hit && window.SC_AR_SHEET) {
                    var _s2 = window.SC_AR_SHEET, _k2 = Object.keys(_s2);
                    for (var _j = 0; _j < _k2.length; _j++) { if (String(_s2[_k2[_j]]).trim() === _w) { _hit = _k2[_j]; break; } }
                }
                if (_hit) v = _hit;
            }
        } catch (e) { }
        const tree = window.SC_cmdTree ? window.SC_cmdTree() : [];
        let L = leaves(tree, []), q = v.toLowerCase().replace(/\s+/g, ' ');
        // coordinate typed while a command waits for a point: "E,N" or "E N"
        const m = q.match(/^(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)(?:[ ,]+(-?\d+(?:\.\d+)?))?$/);
        if (m && typeof toolHandlers !== 'undefined' && typeof activeTool !== 'undefined' && toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan') {
            toolHandlers.get(activeTool)({ e: +m[1], n: +m[2], z: m[3] !== undefined ? +m[3] : (activeTool === "dist3d" ? undefined : 0) }); try { render(); } catch (_) { } return;
        }
        // AutoCAD direct distance: a single number while a command waits for a next point goes that far from the last point toward the cursor (ORTHO snaps the direction).
        const dm = q.match(/^\+?(\d+(?:\.\d+)?)$/);
        if (dm && typeof toolHandlers !== 'undefined' && typeof activeTool !== 'undefined' && toolHandlers.has(activeTool) && activeTool !== 'select' && activeTool !== 'pan' && typeof stepPoints !== 'undefined' && stepPoints.length >= 1 && typeof cursorWorld !== 'undefined' && cursorWorld) {
            const b = stepPoints[stepPoints.length - 1];
            let w = { e: cursorWorld.e, n: cursorWorld.n, z: b.z || 0 };
            if (window.SC_orthoApply) w = window.SC_orthoApply(w);
            const de = w.e - b.e, dn = w.n - b.n, L0 = Math.hypot(de, dn);
            if (SC_tol.above(L0, SC_tol.M.POINT)) { const d = +dm[1]; toolHandlers.get(activeTool)({ e: b.e + de / L0 * d, n: b.n + dn / L0 * d, z: b.z || 0 }); try { render(); } catch (_) { } return; }
            cmdPrompt.innerText = 'Move the cursor in the direction first, then type the distance.'; return;
        }
        if (/[\u0600-\u06FF]/.test(v)) { const ah = window.SC_cmdArSearch ? SC_cmdArSearch(v) : []; if (!ah.length && window.SC_runByLabel && window.SC_runByLabel(v, true)) return; if (!ah.length) { if (window.SC_importBusy && window.__scLoadTxt) { cmdPrompt.innerText = window.__scLoadTxt; return; } /* v3755 (Main 23 Dec 02:22): while a board is still loading, 'no results' read as 'the board is empty' */ cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'لا توجد نتائج' : 'No match'); return; } try { cmdPrompt.innerText = 'COMMAND: ' + ah[0].title; ah[0].run(); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + ah[0].title; } return; }
        const norm = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (AL[norm(q)]) q = AL[norm(q)]; /* v3497: aliases to commands this app does not have (donut / ellipse / xline / multiline / align). They were removed from AL; without this line the loose 'includes' match below sent 'do' to UNDO and 'el'/'al' to OFFSET - a wrong command is worse than Unknown. */ if (/^(do|el|xl|ml|al)$/.test(norm(q))) { if (window.cmdPrompt || typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'أمر غير معروف: ' : 'Unknown command: ') + v; return; }
        /* v4181 (QA, 1 Jan): a typed string with no letter or digit (? / . # * ...) normalized to an empty string, and the loose
           "includes" match at the bottom of this function then matched EVERY command - so typing ? ran the first command in
           the tree, which is Height / Depth. Punctuation only is now refused as an unknown command; nothing else changes. */
        if (!norm(q)) { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'أمر غير معروف: ' : 'Unknown command: ') + v; return; }
        {
            const nq = norm(q), FN = { 'esc': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'escape': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'cancel': () => { setPanMode(); cmdPrompt.innerText = 'CANCELLED'; render(); }, 'finish': () => { if (toolHandlers.has(activeTool + '_finish')) finishActiveCommand(); else { setPanMode(); } }, 'done': () => { if (toolHandlers.has(activeTool + '_finish')) finishActiveCommand(); else { setPanMode(); } }, 'zoom': () => zoomExtents(), 'zoom e': () => zoomExtents(), 'zoom extents': () => zoomExtents(), 'zoom all': () => zoomExtents(), 'z': () => zoomExtents(), 'regen': () => render(), 'redraw': () => render(), 'ortho': () => window.SC_orthoToggle && window.SC_orthoToggle(), 'save': () => { if (window.SC_saveToDevice) window.SC_saveToDevice(); else if (window.SC_saveAs) window.SC_saveAs(); }, 'qsave': () => { if (window.SC_saveToDevice) window.SC_saveToDevice(); else if (window.SC_saveAs) window.SC_saveAs(); }, /* v273 (tester 2, Main 09:34): DXF, PDF and SAVE typed in the command line. Same path as the Export modal / Save As dialog -
   no second exporter. DXF runs the very function the Export modal's AutoCAD button runs; PDF opens the Save As dialog,
   which is where the PDF format lives; SAVE opens Save As (the .scad project). */
            'dxf': () => { try { window.SC_saPreset = { scope: 'all', fmt: 'dxf' }; openDynamicModal('export'); } catch (e) { cmdPrompt.innerText = 'DXF export failed'; } },
            'pdf': () => { try { window.SC_saPreset = { scope: 'all', fmt: 'pdf' }; openDynamicModal('export'); } catch (e) { cmdPrompt.innerText = 'PDF export failed'; } }, 'saveas': () => window.SC_saveAs && window.SC_saveAs(), 'osnap': () => { toggleDropdown('dropSnap'); cmdPrompt.innerText = 'OSNAP: choose snap modes'; }, 'list': () => listObjs() };
            const T2 = { 'pline': 'polyline', 'rectang': 'rectangle', 'rectangle': 'rectangle', 'erase': 'delete item', 'move': 'move item', 'trim': 'trim line', 'extend': 'extend line', 'dtext': 'text', 'mtext': 'text', 'layer': 'layers & selection', 'layers': 'layers & selection', 'units': 'precision', 'divide': 'divide line' };
            if (FN[nq]) { try { cmdPrompt.innerText = 'COMMAND: ' + v.toUpperCase(); FN[nq](); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + v.toUpperCase(); } return; }
            if (T2[nq]) q = T2[nq];
        }
        if (/^(id|id point|idpoint|idp)$/.test(norm(q).replace(/^id ?point$/, 'idpoint').replace(/^id$/, 'idpoint').replace(/^idp$/, 'idpoint'))) { try { cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? '\u0623\u0645\u0631: ID POINT. \u0627\u0636\u063a\u0637 \u0636\u063a\u0637\u0629 \u0648\u0627\u062d\u062f\u0629 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 \u0644\u062a\u0633\u062c\u064a\u0644 \u0646\u0642\u0637\u0629' : 'COMMAND: ID POINT. Tap once on the drawing to record a point'; activateTool('idPoint'); } catch (e) { cmdPrompt.innerText = 'Command failed: ID POINT'; } return; }
        /* v3515 (owner order 19 Dec 20:15): every name the NOTES screen lists is accepted in the command bar.
           (a) the nine snap names are SNAP MODES, not draw commands - "Center" used to fall through the loose match
               below and armed CIRCLE; it now toggles the snap and says so. Auto-Snap toggles all of them.
           (b) a name with no tree entry runs the control that carries that exact label (dock button, panel row, menu
               row, fab) - the same handler the button runs, so nothing is duplicated. No visible text changes. */
        {
            const nq1 = norm(q);
            const SNAP = { 'node': 'node', 'endpoint': 'end', 'midpoint': 'mid', 'center': 'cen', 'intersection': 'int', 'quadrant': 'quad', 'perpendicular': 'per', 'tangent': 'tan', 'nearest': 'near' };
            if (SNAP[nq1]) {
                try {
                    const k = SNAP[nq1]; snapConfig.enabled = true; snapConfig[k] = !snapConfig[k];
                    try { populateSnapMenu(); } catch (_) {}
                    try { snapStatus.innerText = 'AUTO-SNAP: ' + (snapConfig[k] ? 'ON' : 'OFF'); } catch (_) {}
                    cmdPrompt.innerText = 'SNAP ' + String(q).toUpperCase() + ': ' + (snapConfig[k] ? 'ON' : 'OFF');
                } catch (e) { cmdPrompt.innerText = 'Command failed: ' + v; }
                return;
            }
            if (nq1 === 'auto snap') {
                try { snapConfig.enabled = !snapConfig.enabled; try { populateSnapMenu(); } catch (_) {} cmdPrompt.innerText = 'AUTO-SNAP: ' + (snapConfig.enabled ? 'ON' : 'OFF'); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + v; }
                return;
            }
            /* the sixteen names whose control lives inside a dialog/panel, mapped to the very function that dialog runs */
            const NAME = {
                'text note': () => activateTool('text'),
                'import points': () => { openDynamicModal('import'); setTimeout(() => { const f = document.getElementById('impFileInput'); if (f) f.click(); }, 150); },
                'export points': () => { window.SC_saPreset = { scope: (typeof selectedIndices !== 'undefined' && selectedIndices.size) ? 'sel' : 'pts', fmt: 'csv' }; openDynamicModal('export'); },
                'save points': () => { window.SC_saPreset = { scope: (typeof selectedIndices !== 'undefined' && selectedIndices.size) ? 'sel' : 'pts', fmt: 'csv' }; openDynamicModal('export'); },
                'gps on off': () => { if (window.locateMe) locateMe(); },
                'save gps point': () => { if (window.SC_recordGpsPoint) SC_recordGpsPoint(); },
                'go to my location': () => { if (window.locateMe) locateMe(); },
                'min accuracy': () => { if (window.SC_GpsOpts) SC_GpsOpts(); else openDynamicModal('settings'); },
                'auto record': () => { if (window.SC_GpsOpts) SC_GpsOpts(); else openDynamicModal('settings'); },
                'gps test': () => { if (window.SC_openGpsTest) SC_openGpsTest(); },
                'save project': () => { if (typeof saveProjectLocal === 'function') saveProjectLocal(); else if (window.SC_saveToDevice) SC_saveToDevice(); },
                'save project file scad': () => { if (window.SC_saveAs) SC_saveAs(); },
                'import board dxf scad': () => { if (window.SC_openFile) SC_openFile(); },
                'export board dxf autocad': () => { window.SC_saPreset = { scope: 'all', fmt: 'dxf' }; openDynamicModal('export'); },
                'export board pdf': () => { window.SC_saPreset = { scope: 'all', fmt: 'pdf' }; openDynamicModal('export'); },
                'board info': () => { if (window.SC_boardInfo) SC_boardInfo(); },
                /* v3673 (reviewer, measured on v3671): these two names never reached a function - the command sheet holds
                   them, but the sheet is closed, so the tree lookup found nothing and the bar said Unknown command. They are
                   wired to the very functions their sheet rows run. */
                'leveling': () => { if (window.SC_openLeveling) SC_openLeveling(); else { const b = [].slice.call(document.querySelectorAll('button')).filter(x => /^(Leveling|ميزانية)$/.test((x.textContent || '').trim()))[0]; if (b) b.click(); } },
                'paste': () => { const b = [].slice.call(document.querySelectorAll('button')).filter(x => /^(Paste|لصق)$/.test((x.textContent || '').trim()) && x.getClientRects().length)[0]; if (b) b.click(); }
            };
            if (NAME[nq1]) { try { cmdPrompt.innerText = 'COMMAND: ' + String(v).toUpperCase(); NAME[nq1](); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + v; } return; }
            if (window.SC_runByLabel && window.SC_runByLabel(v)) return;
        }
        let best = L.find(c => norm(c.title) === norm(q)) || L.find(c => norm(c.title).split(' ')[0] === norm(q)) || L.find(c => norm(c.title).startsWith(norm(q))) || L.find(c => norm(c.title).includes(norm(q)));
        if (!best) { if (window.cmdPrompt || typeof cmdPrompt !== 'undefined') cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'أمر غير معروف: ' : 'Unknown command: ') + v; return; }
        try { cmdPrompt.innerText = 'COMMAND: ' + best.title; best.run(); } catch (e) { cmdPrompt.innerText = 'Command failed: ' + best.title; }
    }
    function sync() {
        const s = st(), cur = s.current; let open = get().filter(n => s.list[n]);
        if (cur && s.list[cur] && !open.includes(cur)) open.push(cur);
        if (JSON.stringify(open) !== JSON.stringify(get())) put(open);
        const ph = !(cur && s.list[cur]); // v151: no saved name yet -> show a tab for the drawing that is open now
        const sig = open.join('\u0001') + '|' + cur + '|' + ph;
        if (sig !== tabs.__sig) {
            tabs.__sig = sig;
            tabs.innerHTML = (ph ? '<div class="t on" data-n=""><span class="n">Untitled</span></div>' : '') + open.map(n => '<div class="t' + (n === cur ? ' on' : '') + '" data-n="' + esc(n) + '"><span class="x" data-x="1">\u2715</span><span class="n">' + esc(n) + '</span></div>').join('') + '<div class="p" data-p="1">+</div>';
            tabs.querySelectorAll('.t').forEach(t => {
                const n = t.dataset.n; if (!n) { t.onclick = null; return; }
                const xEl = t.querySelector('.x');
                /* v3559 (owner order): the close mark answers on its own drawn glyph only. Its 20 px box used to
                   swallow the left part of the tab, so a tap there closed the drawing instead of switching to it.
                   Nothing moves and nothing changes size: the box stops taking the touch (pointer-events none) and the
                   tap is measured against the glyph's own rect, the text range inside that box. */
                if (xEl) xEl.style.pointerEvents = 'none';
                t.onclick = e => {
                    let inX = false;
                    if (xEl) { try { const rg = document.createRange(); rg.selectNodeContents(xEl); const q = rg.getBoundingClientRect(); inX = e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom; } catch (_) { inX = false; } }
                    if (inX) { closeAsk(n); return; }
                    if (n !== st().current) { dwg().openDrawing(n); setTimeout(sync, 50); }
                };
            });
            const p = tabs.querySelector('.p'); if (p) p.onclick = newTab;
            const on = tabs.querySelector('.t.on'); if (on) on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        }
        /* v3634: a bilingual "English / العربية" line shows only the half that belongs to the interface language */
        const t0 = (typeof cmdPrompt !== 'undefined' && cmdPrompt) ? cmdPrompt.innerText : '';
        const t = (window.SC_langHalf ? window.SC_langHalf(t0) : t0);
        let show = t;
        if (t) {
            const ar = window.SC_arPrompt ? SC_arPrompt(t) : '';
            const isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
            // v263e (Main 23:52): in the Arabic UI the command bar shows the Arabic sentence alone, never the English line
            if (isAr && ar) { show = ar; pr.removeAttribute('data-ar'); pr.dir = 'rtl'; pr.style.textAlign = 'right'; }
            else { show = t; pr.dir = ''; pr.style.textAlign = ''; if (ar) pr.setAttribute('data-ar', ar); else pr.removeAttribute('data-ar'); }
        }
        if (pr.textContent !== show) pr.textContent = show;
    }
    function closeAsk(n) {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg sc-noar'; d.style.zIndex = 100001;
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = n; t.style.paddingLeft = '30px';
        const box = document.createElement('div'); box.className = 'sc-hm-dbox'; const bar = document.createElement('div'); bar.className = 'sc-hm-db'; bar.style.flexWrap = 'wrap';
        const mk = (txt, cls, fn) => { const b = document.createElement('button'); b.className = 'sc-hm-btn' + (cls ? ' ' + cls : ''); b.textContent = txt; b.style.width = '100%'; b.style.margin = '3px 0'; b.onclick = () => { d.remove(); fn && fn(); }; return b; };
        // Cancel stays FIRST in the DOM: the Back button clicks the first button of a dialog
        bar.style.display = 'flex'; bar.style.flexDirection = 'column';
        const bc = mk(window.SC_one('إلغاء', 'Cancel'), '', null), bn = mk(window.SC_one('لا تحفظ', "Don't save"), '', () => closeTab(n, true)), bs = mk(window.SC_one('حفظ', 'Save'), '', () => closeTab(n, false));
        bs.style.order = 1; bn.style.order = 2; bc.style.order = 3;
        bar.append(bc, bn, bs);
        const x = document.createElement('button'); x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close'); x.style.cssText = 'position:absolute;left:6px;top:6px;width:28px;height:28px;border:0;background:transparent;color:#c9d1d9;font-size:16px;line-height:1;padding:0;cursor:pointer;'; x.onclick = () => d.remove();
        box.style.position = 'relative'; box.append(x, t, bar); d.appendChild(box); document.body.appendChild(d);
    }
    function closeTab(n, discard) {
        const open = get().filter(x => x !== n), s = st();
        if (open.length === 0) { cmdPrompt.innerText = 'This is the last open drawing'; return; }
        if (s.current === n) {
            const nx = open[open.length - 1];
            if (discard) { const s2 = st(); s2.current = nx; dwg().saveStore(s2); } 
            put(open); dwg().openDrawing(nx);
        } else put(open);
        tabs.__sig = ''; sync();
    }
    async function newTab() {
        const nm = await (window.SC_ask ? SC_ask('New drawing name:', 'Drawing ' + (Object.keys(st().list).length + 1)) : null);
        if (!nm) return;
        dwg().newBoard(nm); tabs.__sig = ''; sync();
    }
    function propBtns() {
        if (document.getElementById('scPropBtns')) return;
        const zb = [...document.querySelectorAll('button')].find(b => /Zoom\s*All/i.test(b.textContent) && b.getBoundingClientRect().top < 220);
        const top = zb ? Math.round(zb.getBoundingClientRect().bottom + 8) : 140;
        const w = document.createElement('div'); w.id = 'scPropBtns';
        w.style.cssText = 'position:fixed;right:0;top:134px;width:50px;z-index:35;display:flex;flex-direction:column;gap:4px;';
        const IC = {
            scBtnColor: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 10 L10 1 A9 9 0 0 1 18.5 7.2Z" fill="#e53935"/><path d="M10 10 L18.5 7.2 A9 9 0 0 1 15.3 17Z" fill="#fdd835"/><path d="M10 10 L15.3 17 A9 9 0 0 1 4.7 17Z" fill="#43a047"/><path d="M10 10 L4.7 17 A9 9 0 0 1 1.5 7.2Z" fill="#1e88e5"/><path d="M10 10 L1.5 7.2 A9 9 0 0 1 10 1Z" fill="#8e24aa"/></svg>',
            scBtnSize: '<svg width="22" height="20" viewBox="0 0 22 20"><text x="1" y="16" font-size="15" font-weight="bold" font-family="sans-serif" fill="#1f2a37">A</text><text x="12" y="16" font-size="9" font-weight="bold" font-family="sans-serif" fill="#1f2a37">a</text><path d="M20 3v5M18.2 5l1.8-2.5L21.8 5" stroke="#d81b60" stroke-width="1.6" fill="none"/></svg>',
            scBtnText: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 3h14M10 3v13M7 16h6" stroke="#1f2a37" stroke-width="2.2" fill="none"/><path d="M16.5 11l2 2-4 4-2.6.6.6-2.6z" fill="#fb8c00"/></svg>' };
        const mk = (id, txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;line-height:1.05;gap:1px">' + IC[id] + '<span class="sc-pb-lb">' + txt + '</span></span>'; b.style.cssText = 'height:40px;width:54px;background:#dfe6ee;border:1px solid #9fb0c3;border-radius:8px;color:#1f2a37;font-size:12.1px;font-weight:600;padding:0;'; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
        const need = () => { const n = (typeof selectedIndices !== 'undefined') ? selectedIndices.size : 0; if (!n) { try { cmdPrompt.innerText = 'Select an element first'; } catch (_) { } return false; } return true; };
        w.append(mk('scBtnColor', 'Color', () => { if (need() && window.SC_selDialogs) SC_selDialogs.color(); }), mk('scBtnSize', 'Size', () => { if (need() && window.SC_selDialogs) SC_selDialogs.size(); }), mk('scBtnText', 'Text', () => { const L = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], []); const c = L.find(x => /^Text \(Arabic/i.test(x.title)) || L.find(x => /^Text/i.test(x.title)); if (c) { try { cmdPrompt.innerText = 'COMMAND: ' + c.title; c.run(); } catch (_) { } } }));
        // v283 (Main 01:55): these three keep their English label with the Arabic line under it, like the dock tabs
        try { [['scBtnColor', 'Color'], ['scBtnSize', 'Size'], ['scBtnText', 'Text']].forEach(([id, en]) => { const b = w.querySelector('#' + id); if (!b) return; const sp = b.querySelector('.sc-pb-lb') || b; /* v286 (review): the LABEL span only - span:last-child matched the wrapper and setting its textContent wiped the A/a SVG */ sp.setAttribute('data-no-i18n', '1'); if ((sp.textContent || '').trim() !== en) sp.textContent = en; const a = (window.SC_arLabel && window.SC_arLabel(en)) || ''; if (a) sp.setAttribute('data-ar', a); }); } catch (_) {}
        ['touchstart', 'touchend', 'mousedown', 'click', 'pointerdown'].forEach(ev => w.addEventListener(ev, e => e.stopPropagation()));
        document.body.appendChild(w);
    }
    function colStyle() {
        if (window.__scFmt3386) return; /* the top area and the right column belong to the v3386 engine (js/b5.js) */
        try { if (!KB.locked) { const pp = document.getElementById('scPrompt'); if (pp && pp.getBoundingClientRect().width > 0) KB.pt = Math.round(pp.getBoundingClientRect().top); } } catch (_) { }
        const W = document.documentElement.clientWidth || innerWidth, CW = 50, X = W - CW;
        const els = [...document.querySelectorAll('#tbSelect,#tbPan,.sc-dk,.fab-btn')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left > W - 90 && r.top > 120 + (window.SC_dy || 0) && getComputedStyle(e).position !== 'relative'; }); // v274 (Main 13:29): an in-flow (relative) button, e.g. ID POINT / DIST inside the landscape rail, must never get left = W-50 (that formula is for fixed buttons only; it pushed them to W+76)
        els.forEach(e => {
            const r = e.getBoundingClientRect();
            if (Math.abs(r.left - X) > 0.5 || Math.abs(r.width - CW) > 0.5) { ['left', 'width', 'min-width', 'max-width'].forEach(p => e.style.setProperty(p, p === 'left' ? X + 'px' : CW + 'px', 'important')); e.style.setProperty('right', 'auto', 'important'); e.style.setProperty('padding-left', '0', 'important'); e.style.setProperty('padding-right', '0', 'important'); }
            const tx = e.textContent.trim();
            if (/^ID POINT/i.test(tx) || /^DIST/i.test(tx)) { const pt = /^ID/i.test(tx); e.style.setProperty('background', pt ? '#15261d' : '#16223a', 'important'); e.style.setProperty('border', '1px solid ' + (pt ? '#2e7d4f' : '#2f5fa8'), 'important'); e.style.setProperty('color', '#e6edf3', 'important'); e.style.setProperty('line-height', '1', 'important'); const sv = e.querySelector('svg'); if (sv) { sv.style.setProperty('width', '20px', 'important'); sv.style.setProperty('height', '20px', 'important'); } }
            if (/GPS\s*Options/i.test(tx) && !e.dataset.gpsIc) {
                e.dataset.gpsIc = '1'; e.style.setProperty('background', '#2b3748', 'important'); e.style.setProperty('border', '1px solid #4a5d75', 'important'); e.style.setProperty('color', '#e6edf3', 'important');
                const svg = '<svg width="24" height="24" viewBox="0 0 24 24" style="display:block;margin:0 auto"><circle cx="12" cy="12" r="6.5" fill="none" stroke="#4fc3f7" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="#4fc3f7"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="#4fc3f7" stroke-width="2"/></svg>';
                const ic = e.querySelector('svg, .sc-dk-ic, .ic, span, i'); if (ic && ic.tagName.toLowerCase() === 'svg') ic.outerHTML = svg; else if (ic) ic.innerHTML = svg; else e.insertAdjacentHTML('afterbegin', svg);
            }
        });
        const pb = document.getElementById('scPropBtns'); if (pb && window.__scFmt3386) { pb.style.setProperty('display', 'contents', 'important'); } else if (pb) { /* v167: TOP-RIGHT, under the GRID/ZOOM readout and the toolbar row; landscape sits left of the tool column */ const land = innerWidth > innerHeight; const tbs = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && !pb.contains(x) && /^(Zoom All|Undo|Redo|Redraw|Snap|GPS:)/.test((x.innerText || '').trim())); const off = document.documentElement.classList.contains('sc-qt-off'); const topN = land ? 50 : (tbs.length ? Math.round(Math.max.apply(null, tbs.map(x => x.getBoundingClientRect().bottom))) : (off ? 84 : 128)) + 4; const cols = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length && !pb.contains(x) && getComputedStyle(x).position === 'fixed' && x.getBoundingClientRect().left > innerWidth - 70 && x.getBoundingClientRect().top > topN - 2 && x.getBoundingClientRect().height > 24); const colTop = cols.length ? Math.min.apply(null, cols.map(x => x.getBoundingClientRect().top)) : 1e4; let bh = 34, gp = 4; let side = false; if (!land) { const room = colTop - 4 - topN; if (room < 3 * 44 + 2 * 2) { /* v273 (Main 09:29): the three buttons are 44 high now, so on a short screen they no longer fit above the tool column. They are MOVED into their own column on the left of it (never hidden, never shrunk): the tool column keeps x W-50, this group takes W-104, and the command strip stops at W-116. */ side = true; gp = 4; bh = 44; } else if (room < 3 * bh + 2 * gp) { gp = 2; bh = Math.max(24, Math.floor((room - 2 * gp) / 3)); } } const ro = [...document.querySelectorAll('div,span')].filter(x => !pb.contains(x) && x.children.length === 0 && /^GRID:/.test((x.textContent || '').trim()) && x.getClientRects().length).map(x => x.parentElement && /ZOOM/.test(x.parentElement.textContent) && x.parentElement.children.length < 4 ? x.parentElement : x); const roB = ro.length ? Math.round(Math.max.apply(null, ro.map(x => x.getBoundingClientRect().bottom))) + 3 : 0; const topF = (!land && off) ? Math.max(topN, roB) : topN; const tp = (side ? Math.round(colTop) : topF) + 'px'; const pbW = parseInt(window.SC_propColW || '50', 10) || 50; const pbEdge = (side && (innerWidth - 104 - pbW) < innerWidth / 2); /* v286 (Main 03:58): at 240/268 the 104 px offset put this group over the MIDDLE of the canvas, so a tap on the drawing hit #scBtnText and armed the Text tool instead of selecting the element. Below 308 px the group sits on the left edge instead; 390/320 keep their exact position (320 left edge 166 > centre 160). */ [['left', pbEdge ? '0' : 'auto'], ['right', land ? '62px' : (pbEdge ? 'auto' : (side ? '104px' : '0'))], ['top', tp], ['bottom', 'auto'], ['width', (window.SC_propColW || '50px')], ['flex-direction', 'column'], ['gap', gp + 'px']].forEach(a => { if (pb.style.getPropertyValue(a[0]) !== a[1]) pb.style.setProperty(a[0], a[1], 'important'); }); pb.querySelectorAll('button').forEach(b => { if (b.style.width !== (window.SC_propColW || '50px')) b.style.setProperty('width', (window.SC_propColW || '50px'), 'important'); if (b.style.height !== bh + 'px') b.style.setProperty('height', bh + 'px', 'important'); }); }
        const qm = document.getElementById('scQuickMenu'); if (qm) qm.style.setProperty('right', '56px', 'important');
    }
    // Keyboard: the Android WebView shrinks the page (adjustResize), which pushes every fixed button up. While the command box has focus
    // the page keeps its old height (frozen innerHeight, body frame of the old height) and only the command bar and the suggestion list lift above the keyboard.
    const KB = { H0: 0, locked: false, desc: null, vdesc: null };
    function realIH() { return KB.desc && KB.desc.get ? KB.desc.get.call(window) : window.innerHeight; }
    function kbLock() {
        if (KB.locked || !KB.H0) return;
        KB.locked = true; const H0 = KB.H0;
        KB.desc = Object.getOwnPropertyDescriptor(window, 'innerHeight') || null; KB.keep = KB.desc;
        try { Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => H0 }); } catch (_) { }
        try { if (window.visualViewport) { KB.vdesc = Object.getOwnPropertyDescriptor(window.visualViewport, 'height') || null; Object.defineProperty(window.visualViewport, 'height', { configurable: true, get: () => H0 }); } } catch (_) { }
        try { const pp = document.getElementById('scPrompt'); if (pp) { KB.sst = document.body.style.getPropertyValue('--sc-side-top'); document.body.style.setProperty('--sc-side-top', (KB.pt != null ? KB.pt : Math.round(pp.getBoundingClientRect().top)) + 'px'); } } catch (_) { }
        const b = document.body.style; KB.bs = [b.position, b.top, b.left, b.width, b.height, b.transform, b.overflow].join('|');
        b.position = 'absolute'; b.top = '0'; b.left = '0'; b.width = '100%'; b.height = H0 + 'px'; b.transform = 'translateZ(0)'; b.overflow = 'visible';
    }
    function kbUnlock() {
        if (!KB.locked) return; KB.locked = false;
        try { if (KB.keep) Object.defineProperty(window, 'innerHeight', KB.keep); else delete window.innerHeight; } catch (_) { }
        try { if (window.visualViewport) { if (KB.vdesc) Object.defineProperty(window.visualViewport, 'height', KB.vdesc); else delete window.visualViewport.height; } } catch (_) { }
        try { if (KB.sst) document.body.style.setProperty('--sc-side-top', KB.sst); else document.body.style.removeProperty('--sc-side-top'); } catch (_) { }
        const b = document.body.style, s = (KB.bs || '||||||').split('|'); b.position = s[0]; b.top = s[1]; b.left = s[2]; b.width = s[3]; b.height = s[4]; b.transform = s[5]; b.overflow = s[6];
        try { document.body.style.removeProperty('--sc-kb'); document.body.classList.remove('sc-kb-up'); } catch (e) { }
        const B = document.getElementById('scCmdBar'), S = document.getElementById('scCmdSug'); if (B) { B.style.bottom = '0px'; B.style.zIndex = ''; } if (S) S.style.bottom = '78px';
        try { render(); } catch (e) { }
    }
    function kbPlace() {
        if (!KB.locked) return;
        /* the ad band sits under the command bar, so the stack only has to climb by (keyboard height - ad height): the
           command line ends exactly at the keyboard's top edge and nothing climbs over the right-hand button column. */
        const _kbH = Math.max(0, KB.H0 - realIH());
        const _ad = (function () { try { const a = document.getElementById('scAdSlot'); const r = a ? a.getBoundingClientRect() : null; return r && r.height > 2 ? r.height : 0; } catch (e) { return 0; } })();
        const lift = Math.max(0, _kbH - _ad), B = document.getElementById('scCmdBar'), S = document.getElementById('scCmdSug');
        /* v3568 (owner 21 Dec, photo 1511): the keyboard covered the whole bottom band - the command line AND the ZOOM/GRID
           note. The lift is now one variable the whole bottom stack reads (command bar, drawing-name row, ad band) and the
           canvas note reads its own place from the ad band's rect, so it lifts with the same number. Written as a transform
           so it never fights a layout pass that writes bottom. */
        try { document.body.style.setProperty('--sc-kb', lift + 'px'); document.body.classList.toggle('sc-kb-up', lift > 0); } catch (e) { }
        if (B) { B.style.zIndex = '99990'; } if (S) S.style.bottom = (78 + lift) + 'px';
        /* the ZOOM/GRID note is painted on the canvas from the ad band's live rect, so the board has to be redrawn once
           for it to take its new place above the keyboard. */
        try { render(); } catch (e) { }
    }
    function kbWatch() {
        KB.H0 = window.innerHeight;
        const inCmd = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#scCmdBar')); };
        window.addEventListener('resize', () => {
            const h = realIH();
            if (!KB.locked) { if (!inCmd()) KB.H0 = h; else if (h < KB.H0 - 100) { kbLock(); kbPlace(); } }
            else if (h >= KB.H0 - 60 || !inCmd()) { kbUnlock(); }
            else kbPlace();
        }, true);
        document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('#scCmdBar')) { if (!KB.locked && window.innerHeight < KB.H0 - 100) { kbLock(); kbPlace(); } } });
        document.addEventListener('focusout', e => { if (KB.locked && e.target.closest && e.target.closest('#scCmdBar')) setTimeout(() => { if (!inCmd()) kbUnlock(); }, 120); });
        window.__scKb = KB;
        try {
            const st = document.createElement('style'); st.id = 'scKbCss';
            st.textContent = 'body.sc-kb-up #scCmdBar,body.sc-kb-up #scDwgTabs,body.sc-kb-up #scAdSlot{transform:translateY(calc(-1 * var(--sc-kb, 0px))) !important}';
            document.head.appendChild(st);
        } catch (e) { }
    }
    function init() { if (!window.SC_dwg || !document.body) { setTimeout(init, 400); return; } build(); propBtns(); kbWatch(); sync(); colStyle(); /* v3481: the strip polls 2.5 times a second. It now runs on the frame, and only when the DRAWING STATE changed -
       signature taken from the store (open drawings + the active one), never from the strip's own text, which was the
       v3479 mistake: the function's output can never be its own trigger. */
    /* v3483: ONE shared frame driver for every signature check. Before this there were six continuous frame chains
       (b1 strip, b3 unsaved marker, b3 options bar, b4 GPS dock, plus the two b5 paint loops), two of them registered
       twice: 1049 animation-frame callbacks in 3 s against 363 on v3477. Each registered check now runs at most four
       times a second - still faster than the 400-700 ms intervals it replaced - and all of them share a single chain. */
    window.__scSlow = window.__scSlow || (function () {
        var q = [], t = -1e9, on = false;
        /* v3520 (owner 20 Dec, speed/jitter): these checks only need to run four times a second, but the driver asked the
           browser for a frame every 16 ms for ever - 67 requestAnimationFrame calls a second in complete stillness on an
           idle board, measured. A plain 250 ms timer gives the same cadence and no frame traffic at all. */
        function pump() {
            on = false;
            for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} }
            if (q.length) go();
        }
        function go() {
            if (on) return; on = true;
            setTimeout(pump, 250);
        }
        return { add: function (fn) { q.push(fn); go(); } };
    })();
    (function () {
        var _last = null;
        function _sig() { try { var s = st(); return Object.keys(s.list || {}).join(',') + '|' + (s.current || '') + '|' + (s.list && s.current && s.list[s.current] ? '1' : '0'); } catch (e) { return ''; } }
        function _run() { try { var g = _sig(); if (g !== _last) { _last = g; sync(); colStyle(); } } catch (e) {} }
        try { _last = _sig(); } catch (e) {}
        window.__scSlow.add(_run);
    })(); window.SC_bottomBars = 74; }
    setTimeout(init, 1500);
})();

// ===== js/ask.js =====
// StakeCAD Survey - IN-APP INPUT DIALOG (js/ask.js). Replaces native prompt() in
// COGO commands: dark dialog, numeric validation with a clear error, Enter/OK/Cancel.
// Returns a Promise: the entered string, or null on Cancel. Formulas are untouched.
(function () {
    // Bilingual helper: English message + Arabic after ' / ' (messages that already hold Arabic are left alone).
    const BI = [["Hatch pattern: 1 = diagonal lines, 2 = cross, 3 = solid", "نوع التهشير: 1 = خطوط مائلة، 2 = متقاطع، 3 = مصمت"], ["Hatch line spacing in meters", "المسافة بين خطوط التهشير بالمتر"], ["Chamfer first distance in meters (0 = sharp corner)", "مسافة الشطف الأولى بالمتر (0 = زاوية حادة)"], ["Chamfer second distance in meters", "مسافة الشطف الثانية بالمتر"], ["Fillet radius in meters (0 = sharp corner)", "نصف قطر التقويس بالمتر (0 = زاوية حادة)"], ["Array rows (including the original)", "عدد الصفوف (مع الأصل)"], ["Array columns (including the original)", "عدد الأعمدة (مع الأصل)"], ["Array row spacing in meters (+ up)", "مسافة الصفوف بالمتر (+ لأعلى)"], ["Array column spacing in meters (+ right)", "مسافة الأعمدة بالمتر (+ لليمين)"], ["Accuracy ±", "الدقة ±"], ["Already open: ", "مفتوح بالفعل: "], ["At least 2 readings.", "مطلوب قراءتان على الأقل."], ["CLOSED ", "تم الإغلاق "], ["Central meridian must be between -180 and 180.", "خط الطول المركزي يجب أن يكون بين -180 و 180."], ["Clear the current drawing and start a NEW project?", "مسح الرسم الحالي وبدء مشروع جديد؟"], ["Could not read coordinates. Use: E, N or E, N, Z", "تعذرت قراءة الإحداثيات. استخدم: E, N أو E, N, Z"], ["Could not read distance/azimuth.", "تعذرت قراءة المسافة/السمت."], ["Could not read the file: ", "تعذرت قراءة الملف: "], ["Data not found", "البيانات غير موجودة"], ["Delete custom zone", "حذف النطاق المخصص"], ["Delete drawing", "حذف الرسم"], ["Dist & Az works FROM the last picked point.", "مسافة وسمت تعمل من آخر نقطة تم اختيارها. اختر أو اكتب النقطة الأولى أولاً."], ["Dist from P1 toward P2", "المسافة من P1 نحو P2"], ["Elevation Z1 at 1st Point:", "المنسوب Z1 عند النقطة الأولى:"], ["Elevation Z2 at 2nd Point:", "المنسوب Z2 عند النقطة الثانية:"], ["Enable Offline GPS first.", "فعّل الموقع دون اتصال أولاً."], ["Enter Leader Note:", "أدخل الملاحظة:"], ["Enter Project File Name:", "أدخل اسم ملف المشروع:"], ["Enter START RL.", "أدخل منسوب البداية RL."], ["Enter Text / Axis Label:", "أدخل النص / اسم المحور:"], ["Enter a start point and at least 2 valid legs.", "أدخل نقطة بداية وضلعين صحيحين على الأقل."], ["Enter a zone name.", "أدخل اسم النطاق."], ["Enter easting and northing.", "أدخل X و Y."], ["Enter latitude and longitude.", "أدخل خط العرض وخط الطول."], ["Enter plot origin E,N first.", "أدخل أصل الرسم E,N أولاً."], ["Enter text to place along the line:", "أدخل النص لوضعه على الخط:"], ["Enter valid Easting and Northing.", "أدخل شرقي وشمالي صحيحين."], ["Excel files (", "ملفات Excel ("], ["Failed: ", "فشل: "], ["Format not supported: ", "الصيغة غير مدعومة: "], ["GPS is disabled", "الموقع معطّل"], ["GPS sensor not supported on this device.", "حساس الموقع غير مدعوم على هذا الجهاز."], ["Horizontal Distance (m):", "المسافة الأفقية (م):"], ["Invalid distances", "مسافات غير صالحة (لا يوجد تقاطع للدوائر)"], ["Loading large drawing", "جارٍ تحميل رسم كبير"], ["New board", "لوحة جديدة"], ["NEW drawing: ", "رسم جديد: "], ["New drawing name:", "اسم الرسم الجديد:"], ["No items selected.", "لم يتم تحديد عناصر."], ["No point with ID", "لا توجد نقطة بالرقم"], ["Not a valid JannahCAD drawing file.", "ليس ملف رسم JannahCAD صالحاً."], ["Nothing could be imported from", "تعذر استيراد أي شيء من"], ["Number of equal segments:", "عدد الأجزاء المتساوية:"], ["OPENED: ", "تم الفتح: "], ["Offset (+Right / -Left) in meters:", "الإزاحة (+يمين / -يسار) بالمتر:"], ["Offset Distance in meters", "مسافة الإزاحة بالمتر (الجهة بالضغطة التالية):"], ["Offset Side (R for Right, L for Left):", "جهة الإزاحة (R يمين، L يسار):"], ["PDF: ", "PDF: "], ["Perp Offset (+Right / -Left) in meters:", "الإزاحة العمودية (+يمين / -يسار) بالمتر:"], ["Preparing ", "جارٍ التجهيز "], ["Preset name:", "اسم الإعداد:"], ["Press Convert all first.", "اضغط تحويل الكل أولاً."], ["Rename drawing:", "إعادة تسمية الرسم:"], ["Required Area in m²", "المساحة المطلوبة بالمتر المربع"], ["SWITCHED to ", "تم التبديل إلى "], ["Save drawing as:", "حفظ الرسم باسم:"], ["Save failed: data not found", "فشل الحفظ: البيانات غير موجودة"], ["Save the project first", "احفظ المشروع أولاً (Data > Save)."], ["Saved in the app: ", "تم الحفظ داخل التطبيق: "], ["Saved: Internal storage", "تم الحفظ: التخزين الداخلي > Download > "], ["Scale factor must be between 0 and 2.", "معامل القياس يجب أن يكون بين 0 و 2."], ["Start GPS and wait for a fix first.", "شغّل الموقع وانتظر التثبيت أولاً."], ["Station Interval in meters", "الفاصل بين المحطات بالمتر"], ["Station along line", "المحطة على الخط"], ["Turn Angle Right from BS", "زاوية الدوران يميناً من BS"], ["Type the EXISTING POINT ID to use:", "اكتب رقم النقطة الموجودة لاستخدامها:"], ["You have the latest version", "لديك أحدث إصدار"], ["Could not load", "تعذر تحميل"]];
    window.SC_bi = function (m) {
        m = String(m == null ? '' : m);
        if (/[\u0600-\u06FF]/.test(m)) return m;
        /* v3711: one language only. Arabic mode shows the Arabic line, English mode the English one -
           the two were printed together (English above Arabic) which the owner forbids. */
        var _ar = false;
        try { _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar') || (document.documentElement.lang === 'ar'); } catch (e) { }
        for (let i = 0; i < BI.length; i++) { if (m.indexOf(BI[i][0]) === 0 || (m.indexOf(BI[i][0]) > 0 && m.indexOf(BI[i][0]) < 4)) return _ar ? BI[i][1] : m; }
        return m;
    };
    /* v3918 (Main 26 Dec 18:56): one language per toast. SC_bi returns a message unchanged when it already contains
       Arabic, so a message written as 'English / عربي' reached the screen in both languages at once - the owner's item 2.
       SC_one takes the two versions and returns the one that matches the interface language. Technical tokens (GSI, SDR,
       GPS, ID, UTM, DWG, DXF, scad) stay Latin in both, because they are system names, not language. */
    window.SC_one = function (ar, en) {
        var _a = false;
        try { _a = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar') || (document.documentElement.lang === 'ar'); } catch (e) { }
        return _a ? ar : en;
    };
    function norm(v) {
        v = String(v).trim().replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x6F0).replace(/\u066B|\u060C/g, '.').replace(/,/g, '.');
        return v;
    }
    const OPEN = []; // open input dialogs: a cancelled or replaced command closes its own dialog (resolves null)
    window.SC_askCancelAll = function () { OPEN.slice().forEach(f => { try { f(null); } catch (_) { } }); };
    try { const bc0 = document.getElementById('btnCancel'); if (bc0) bc0.addEventListener('click', () => { window.SC_askCancelAll(); if (window.SC_offReset) window.SC_offReset(); }); } catch (_) { } // the Cancel button (and Back, which presses it) closes an open input dialog and clears a half-done offset
    function ask(msg, def, opts) {
        opts = opts || {};
        return new Promise(res => {
            const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100001;
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_bi(msg);
            const box = document.createElement('div'); box.className = 'sc-hm-dbox';
            /* v3926 (Main 26 Dec 21:39): the default used to be the input's VALUE, so pressing OK without typing saved the
               literal default (the leader note was stored as "وسم / ملاحظة"). It is a placeholder now, the field starts
               empty, and OK on an empty field resolves null exactly like Cancel - no message, no entity. */
            /* v3926 (Main 26 Dec 21:43): ONLY a hint becomes a placeholder. A real default (R, Axis A, Drawing , Site ,
               Site_Survey_01, a point id) stays the field's VALUE exactly as before, and OK on an untouched field returns
               it - no command behaviour changes. opts.hint is passed only by the leader note, whose default was a label. */
            const _hint = !!opts.hint;
            const inp = document.createElement('input'); inp.className = 'sc-hm-in';
            inp.value = _hint ? '' : (def == null ? '' : def);
            if (_hint && def != null && String(def).trim() !== '') { try { inp.placeholder = String(def); } catch (_) { } }
            if (opts.num) inp.setAttribute('inputmode', 'text'); // allows minus sign on all keyboards
            const err = document.createElement('div'); err.className = 'sc-hm-err';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db';
            const bc = document.createElement('button'); bc.className = 'sc-hm-btn'; bc.textContent = 'Cancel / إلغاء';
            const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = 'OK / موافق';
            bar.append(bc, bo); box.append(t, inp, err, bar); d.appendChild(box); document.body.appendChild(d);
            inp.focus(); inp.select();
            const done = v => { d.remove(); const k = OPEN.indexOf(done); if (k >= 0) OPEN.splice(k, 1); res(v); }; OPEN.push(done);
            const ok = () => {
                let v = inp.value;
                if (opts.num) {
                    v = norm(v); const x = Number(v);
                    if (v === '' || !isFinite(x)) { err.textContent = 'Enter a number / أدخل رقمًا صحيحًا'; return; }
                    if (opts.int && !Number.isInteger(x)) { err.textContent = 'Whole number required / عدد صحيح مطلوب'; return; }
                    if (opts.gt != null && !(x > opts.gt)) { err.textContent = 'Must be greater than ' + opts.gt + ' / يجب أن يكون أكبر من ' + opts.gt; return; }
                    if (opts.min != null && x < opts.min) { err.textContent = 'Minimum ' + opts.min + ' / الحد الأدنى ' + opts.min; return; }
                }
                else if (_hint && !String(v).trim()) { done(null); return; }
                done(v);
            };
            bo.onclick = ok; bc.onclick = () => done(null);
            inp.onkeydown = e => { if (e.key === 'Enter') ok(); else if (e.key === 'Escape') done(null); };
        });
    }
    // In-app confirm (native confirm() can be blocked in Android WebView). Resolves true/false.
    window.SC_confirm = msg => new Promise(res => {
        const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100001;
        const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_bi(msg);
        const box = document.createElement('div'); box.className = 'sc-hm-dbox';
        const bar = document.createElement('div'); bar.className = 'sc-hm-db';
        const bc = document.createElement('button'); bc.className = 'sc-hm-btn'; bc.textContent = 'Cancel / إلغاء';
        const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = 'OK / موافق';
        bar.append(bc, bo); box.append(t, bar); d.appendChild(box); document.body.appendChild(d);
        bc.onclick = () => { d.remove(); res(false); }; bo.onclick = () => { d.remove(); res(true); };
    });
    // In-app alert: native alert() is silent in some WebViews, so messages were invisible.
    window.alert = msg => {
        try {
            const d = document.createElement('div'); d.className = 'sc-hm-dlg'; d.style.zIndex = 100002;
            const t = document.createElement('div'); t.className = 'sc-hm-dt'; t.textContent = window.SC_bi(String(msg));
            const box = document.createElement('div'); box.className = 'sc-hm-dbox';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db';
            const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = 'OK / موافق';
            bar.append(bo); box.append(t, bar); d.appendChild(box); document.body.appendChild(d);
            bo.onclick = () => d.remove();
        } catch (e) { try { console.log(msg); } catch (_) {} }
    };
    window.SC_ask = (m, d, o) => ask(m, d, o || {});
    window.SC_askNum = (m, d, o) => ask(m, d, Object.assign({ num: true }, o || {}));
})();

// v79: ghost-tap guard. On a real phone a pick that OPENS a dialog (Text, Leader, Offset, Modify...) is followed by the
// browser's compatibility mouse/click events at the SAME screen point, which then land on the new dialog (often on Cancel or OK)
// and dismiss or answer it at once. Pointer input inside a dialog is ignored when it lands within 55 px of the last canvas touch
// and within 700 ms after that touch ended. Taps elsewhere in the dialog, or later, are not affected.
(function () {
    let last = null;
    const rec = e => { const t = (e.changedTouches && e.changedTouches[0]); if (t) last = { x: t.clientX, y: t.clientY, t: Date.now() }; };
    const cv = () => document.getElementById('cadCanvas');
    const hook = () => { const c = cv(); if (!c) return setTimeout(hook, 300); c.addEventListener('touchend', rec, true); };
    hook();
    const guard = e => {
        if (!last || Date.now() - last.t > 700) return;
        const t = e.target && e.target.closest ? e.target.closest('.sc-hm-dlg,#universalModal') : null;
        if (!t) return;
        const x = e.clientX != null ? e.clientX : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : null);
        const y = e.clientY != null ? e.clientY : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : null);
        if (x == null || y == null) return;
        if (Math.hypot(x - last.x, y - last.y) < 55) { e.stopPropagation(); e.preventDefault(); }
    };
    ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(ev => document.addEventListener(ev, guard, true));
})();

// ===== js/measure_cogo.js =====
function initMeasureAndCogoMenus() {
    const gridMeas = document.getElementById('gridMeasure');
    if (gridMeas) {
        gridMeas.innerHTML = '';
        const measTools = new Array(
            { label: '2D Dist & Azimuth', fn: () => activateTool('dist2d', window.SC_one('مسافة أفقية [١/٢]: اختر النقطة الأولى','2D DIST [1/2]: Pick 1st Point')) },
            { label: '3D Slope Dist & %', fn: () => activateTool('dist3d', window.SC_one('مسافة مائلة [١/٢]: اختر النقطة الأولى','3D DIST [1/2]: Pick 1st Point')) },
            { label: 'سلسلة مسافات (Chainage)', fn: () => activateTool('chainage', 'CHAINAGE: Pick points then tap FINISH') },
            { label: 'زاوية بثلاث نقاط (Angle 3-Pts DMS)', fn: () => activateTool('angle3', 'ANGLE [1/3]: Pick 1st Leg Point') },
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
            { label: 'توقيع بسمت ومسافة (Stakeout Az & Dist)', fn: openStakeoutAzModal },
            { label: 'توقيع بزاوية ومسافة (Stakeout Angle & Dist)', fn: () => activateTool('soAngDist', 'SO-ANG [1/2]: Pick Station Point') },
            { label: 'توقيع بالفرق (Stakeout Delta dE,dN)', fn: openStakeoutDeltaModal },
            { label: 'توقيع بإزاحة عن نقطتين (Stakeout Offset 2-Pts)', fn: () => activateTool('soOff2Pt', 'SO-OFF [1/2]: Pick Reference P1') },
            { label: 'توقيع بمحطة وإزاحة (Stakeout Line Sta/Off)', fn: () => activateTool('soLineSta', 'SO-LINE: Tap near Reference Line') },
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

function showCalcOutput(title, htmlLines) {
    const plain = htmlLines.replace(/<br>/g, '\n');
    const body =
        `<div class="res-box" id="calcOutBox">${htmlLines}</div>` +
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
        ((document.documentElement.getAttribute('data-sc-lang') === 'ar') ? `${fed} فدان، ${kir} قيراط، ${sahm} سهم` : `Egyptian Units: ${fed} Fed, ${kir} Kirat, ${sahm} Sahm`) + du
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
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'مسافة أفقية وسمت [٢/٢]: حدّد النقطة الثانية' : 'DIST [2/2]: Pick 2nd Point');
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
        cmdPrompt.innerText = window.SC_one('مسافة [١/٢]: اختر النقطة الأولى','DIST [1/2]: Pick 1st Point');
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
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'زاوية [٢/٣]: حدّد رأس الزاوية' : 'ANGLE [2/3]: Pick Vertex (Corner)');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'زاوية [٣/٣]: حدّد نقطة نهاية الضلع' : 'ANGLE [3/3]: Pick End Leg Point');
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), v = stepPoints.at(1), p2 = stepPoints.at(2);
        /* fixed 25/12 (owner): picking the same point twice printed 90 deg instead of refusing, while DIST refuses the
           same slip with ZERO DISTANCE. A leg of zero length has no direction: refuse and keep the last pick. */
        const _dg = (a, b) => Math.hypot(a.e - b.e, a.n - b.n);
        const _tl = (window.SC_tol && window.SC_tol.M && window.SC_tol.M.POINT) || 0.001;
        const _zr = (x, y) => (window.SC_tol && window.SC_tol.below) ? window.SC_tol.below(_dg(x, y), _tl) : (_dg(x, y) < _tl);
        if (_zr(p1, v) || _zr(p2, v) || _zr(p1, p2)) {
            stepPoints = [pt]; window.__scAngle3Refused = true;
            cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'زاوية: طول صفر — نقطتان متطابقتان. حدّد نقطة مختلفة.' : '3-Point Angle: ZERO LENGTH - two points are the same. Pick a different point.');
            return;
        }
        const a1 = Math.atan2(p1.n - v.n, p1.e - v.e);
        const a2 = Math.atan2(p2.n - v.n, p2.e - v.e);
        let deg = Math.abs((a2 - a1) * 180 / Math.PI);
        if (deg > 180) deg = 360 - deg;
        /* v4193 (owner 2 Jan): the result was English on an Arabic screen, and the closing double quote of the DMS value
           jumped to the start of the line in RTL. The numbers are wrapped in dir=ltr and the words are Arabic. */
        showCalcOutput((function () { let ar = false; try { ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
            const A = '<span dir="ltr">' + formatDegToDMS(deg) + '</span>', R = '<span dir="ltr">' + formatReflexDMS(deg) + '</span>';
            return ar ? 'زاوية بثلاث نقاط' : '3-Point Angle'; })(),
            (function () { let ar = false; try { ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
            const A = '<span dir="ltr">' + formatDegToDMS(deg) + '</span>', R = '<span dir="ltr">' + formatReflexDMS(deg) + '</span>';
            return ar ? ('الزاوية بين الضلعين: ' + A + '<br>الزاوية المنعكسة: ' + R) : ('Angle between legs: ' + A + '<br>Reflex (360° minus): ' + R); })());
        stepPoints = new Array();
    }
});

toolHandlers.set('areaPts', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    cmdPrompt.innerText = `AREA: ${stepPoints.length} pts (Tap FINISH)`;
    btnFinish.style.display = (stepPoints.length >= 3) ? 'inline-block' : 'none';
});

toolHandlers.set('areaPts_finish', () => {
    if (stepPoints.length < 3) { cmdPrompt.innerText = 'AREA: at least 3 points are needed'; return false; } // v311 (Main 13:59): refusal message; false = stay armed with the picked points, as finishActiveCommand already treats a refused finish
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
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'المسافة العمودية على خط [٢/٣]: حدّد نهاية الخط' : 'PERP DIST [2/3]: Pick Line End');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'المسافة العمودية على خط [٣/٣]: حدّد النقطة الهدف' : 'PERP DIST [3/3]: Pick Target Point');
    else if (stepPoints.length === 3) {
        const a = stepPoints.at(0), b = stepPoints.at(1), p = stepPoints.at(2);
        const dx = b.e - a.e, dy = b.n - a.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const sta = ((p.e - a.e) * dx + (p.n - a.n) * dy) / len * scF2();
            const off = ((p.e - a.e) * dy - (p.n - a.n) * dx) / len * scF2();
            const side = off >= 0 ? 'Right' : 'Left';
            const zf = v => { const s = v.toFixed(PRECISION); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
            /* v4193 (owner 2 Jan): the same result was English on an Arabic screen. Arabic words, numbers wrapped in
               dir=ltr so a trailing sign never jumps, and the side word is Arabic too. English mode is unchanged. */
            showCalcOutput((function () { let ar = false; try { ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
                return ar ? 'المسافة العمودية' : 'Perpendicular Distance'; })(),
                (function () { let ar = false; try { ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
                const offS = Math.abs(off).toFixed(PRECISION), zero = /^[0.]*$/.test(offS);
                const sideAr = off >= 0 ? 'يمين' : 'يسار', sideEn = side;
                const ov = '<span dir="ltr">' + offS + '</span> م', st = '<span dir="ltr">' + zf(sta) + '</span> م';
                const ovE = '<span dir="ltr">' + offS + '</span> m', stE = '<span dir="ltr">' + zf(sta) + '</span> m';
                return ar ? ('الإزاحة العمودية: ' + ov + (zero ? '' : ' (' + sideAr + ')') + '<br>الموقع على الخط: ' + st)
                          : ('Perp Offset: ' + ovE + (zero ? '' : ' (' + sideEn + ')') + '<br>Station:     ' + stE); })());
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
        `<input type="text" inputmode="decimal" id="soAzE" placeholder="إحداثي الأساس (E)">` +
        `<input type="text" inputmode="decimal" id="soAzN" placeholder="إحداثي الأساس (N)">` +
        `<input type="text" inputmode="decimal" id="soAzDeg" placeholder="\u0623\u0632\u064a\u0645\u0648\u062b (45.5 \u0623\u0648 45-30-00)">` +
        `<input type="text" inputmode="decimal" id="soAzDist" placeholder="المسافة الأفقية (م)">` +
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
    if (isNaN(az)) { soMsg(window.SC_one('\u0627\u0644\u0623\u0632\u064a\u0645\u0648\u062b \u063a\u064a\u0631 \u0645\u0641\u0647\u0648\u0645. \u0627\u0633\u062a\u062e\u062f\u0645 45.5 \u0623\u0648 45-30-00 \u0623\u0648 45\u00b030\'00"', "Azimuth not understood. Use 45.5, 45-30-00 or 45\u00b030'00\"")); return; }
    if (isNaN(d)) { soMsg('Distance is needed (a number, metres)'); return; }
    const rad = az * Math.PI / 180;
    const dd = d / soUF(); // the distance is typed in metres; the board is in drawing units
    const id = plotCogoPoint(e0 + dd * Math.sin(rad), n0 + dd * Math.cos(rad), 0, 'SO_AZ');
    closeModal();
    render(); /* v3529: plotting never moves the view (same rule as POINT) */
    cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم التوقيع ${id}` : `STAKED ${id}`);
}

function openStakeoutDeltaModal() {
    closeDropdowns();
    const html =
        `<input type="text" inputmode="decimal" id="soDlE" placeholder="إحداثي الأساس (E)">` +
        `<input type="text" inputmode="decimal" id="soDlN" placeholder="إحداثي الأساس (N)">` +
        `<input type="text" inputmode="decimal" id="soDlDe" placeholder="فرق E (+شرق / -غرب)">` +
        `<input type="text" inputmode="decimal" id="soDlDn" placeholder="فرق N (+شمال / -جنوب)">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runStakeoutDelta()">Plot Point</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal(window.SC_one ? window.SC_one('التوقيع (الفرق dE, dN)','Stakeout (Delta dE, dN)') : 'Stakeout (Delta dE, dN)', html);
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
    render(); /* v3529: plotting never moves the view (same rule as POINT) */
    cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم التوقيع ${id}` : `STAKED ${id}`);
}

toolHandlers.set('soAngDist', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) {
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'توقيع بالزاوية والمسافة [٢/٢]: حدّد نقطة الرجوع' : 'SO-ANG [2/2]: Pick Backsight Point');
    } else if (stepPoints.length === 2) {
        const stn = stepPoints.at(0), bs = stepPoints.at(1);
        const angDeg = parseFloat(await SC_askNum('Turn Angle Right from BS (Decimal Deg):', '90'));
        const dist = parseFloat(await SC_askNum('Horizontal Distance (m):', '10')) / soUF();
        if (!isNaN(angDeg) && !isNaN(dist)) {
            const bsAz = Math.atan2(bs.e - stn.e, bs.n - stn.n);
            const targetAz = bsAz + (angDeg * Math.PI / 180);
            const id = plotCogoPoint(stn.e + dist * Math.sin(targetAz), stn.n + dist * Math.cos(targetAz), stn.z, 'SO_ANG');
            cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم التوقيع ${id}` : `STAKED ${id}`);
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
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'توقيع بإزاحة عن خط [٢/٢]: حدّد نقطة الاتجاه P2' : 'SO-OFF [2/2]: Pick Direction Point P2');
    } else if (stepPoints.length === 2) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1);
        const dx = p2.e - p1.e, dy = p2.n - p1.n, len = Math.hypot(dx, dy);
        if (SC_tol.above(len, SC_tol.M.LEN)) {
            const ux = dx / len, uy = dy / len;
            const rx = uy, ry = -ux;
            const along = parseFloat(await SC_askNum(`Dist from P1 toward P2 (P1-P2 = ${(len * scF2()).toFixed(PRECISION)}m):`, (len * scF2()).toFixed(PRECISION))) / scF2();
            const off = parseFloat(await SC_askNum('Perp Offset (+Right / -Left) in meters:', '2.000')) / scF2();
            if (!isNaN(along) && !isNaN(off)) {
                const id = plotCogoPoint(p1.e + ux * along + rx * off, p1.n + uy * along + ry * off, zAt(p1, p2, len ? along / len : 0), 'SO_OFF');
                cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم التوقيع ${id} (الطولي=${(along * scF2()).toFixed(PRECISION)} م، الإزاحة=${(off * scF2()).toFixed(PRECISION)} م)` : `STAKED ${id} (Along=${(along * scF2()).toFixed(PRECISION)}m, Off=${(off * scF2()).toFixed(PRECISION)}m)`);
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
    const sta = parseFloat(await SC_askNum(`Station along line (0 to ${(len * scF2()).toFixed(PRECISION)}m):`, '5.000')) / scF2();
    const off = parseFloat(await SC_askNum('Offset (+Right / -Left) in meters:', '0.000')) / scF2();
    if (!isNaN(sta) && !isNaN(off)) {
        const ux = dx / len, uy = dy / len;
        const id = plotCogoPoint(best.p1.e + ux * sta + uy * off, best.p1.n + uy * sta - ux * off, zAt(best.p1, best.p2, sta / len), 'STA_OFF');
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم التوقيع ${id}` : `STAKED ${id}`);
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
    const step = parseFloat(await SC_askNum('Station Interval in meters (e.g. 5):', '5.000', { gt: 0 })) / scF2();
    const off = parseFloat(await SC_askNum('Offset (+Right / -Left) in meters:', '0.000')) / scF2();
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
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم توليد ${count} نقطة على مُدد متساوية` : `GENERATED ${count} INTERVAL POINTS`);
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
    const areaReq = parseFloat(await SC_askNum(`Required Area in m² (Base Length = ${(len * soUF()).toFixed(PRECISION)}m):`, '500', { gt: 0 }));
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
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `مساحة ${areaReq} م² — تم الرسم (العرض=${(Math.abs(widthOff) * soUF()).toFixed(PRECISION)} م)` : `AREA ${areaReq}m² CREATED (Width=${(Math.abs(widthOff) * soUF()).toFixed(PRECISION)}m)`);
    }
});

toolHandlers.set('perpDrop', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'إسقاط نقطة عموديا على خط [٢/٣]: حدّد نهاية الخط' : 'DROP-PT [2/3]: Pick Line End');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'إسقاط نقطة عموديا على خط [٣/٣]: حدّد النقطة المطلوب إسقاطها' : 'DROP-PT [3/3]: Pick Point to Project');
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
            cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم إسقاط ${id} (الإزاحة=${_off} م)` : `PROJECTED ${id} (Offset=${_off}m)`);
            try { showCalcOutput('Perpendicular Drop', `Point: ${id}<br>E: ${pe.toFixed(PRECISION)}<br>N: ${pn.toFixed(PRECISION)}<br>Offset= ${_off} m`); } catch (_) { }
        }
        stepPoints = new Array();
    }
});

toolHandlers.set('staOff', pt => {
    stepPoints.push({ e: pt.e, n: pt.n });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'استعلام محطة وإزاحة [٢/٣]: حدّد نهاية الخط' : 'STA/OFF [2/3]: Pick Line End');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'استعلام محطة وإزاحة [٣/٣]: حدّد نقطة الاستعلام' : 'STA/OFF [3/3]: Pick Query Point');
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
    const parts = parseInt(await SC_askNum('Number of equal segments:', '4', { int: true, min: 2 }), 10);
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
        cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? `تم التقسيم إلى ${parts} جزءًا` : `DIVIDED INTO ${parts} PARTS`);
    }
});

toolHandlers.set('extInt', pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 }); // v274 (z pass): z was dropped at collection, so the intersection could never carry it
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تقاطع خطين [٢/٤]: حدّد نهاية الخط الأول' : 'INTERSECT [2/4]: Pick Line 1 End');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تقاطع خطين [٣/٤]: حدّد بداية الخط الثاني' : 'INTERSECT [3/4]: Pick Line 2 Start');
    else if (stepPoints.length === 3) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تقاطع خطين [٤/٤]: حدّد نهاية الخط الثاني' : 'INTERSECT [4/4]: Pick Line 2 End');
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
        `<input type="number" id="rsE1" placeholder="إحداثي النقطة 1 (E1)" step="any">` +
        `<input type="number" id="rsN1" placeholder="إحداثي النقطة 1 (N1)" step="any">` +
        `<input type="number" id="rsD1" placeholder="المسافة للنقطة 1 (D1)" step="any">` +
        `<input type="number" id="rsE2" placeholder="إحداثي النقطة 2 (E2)" step="any">` +
        `<input type="number" id="rsN2" placeholder="إحداثي النقطة 2 (N2)" step="any">` +
        `<input type="number" id="rsD2" placeholder="المسافة للنقطة 2 (D2)" step="any">` +
        `<div class="m-row">` +
        `<button class="m-btn ok" onclick="runResection()">Solve & Plot</button>` +
        `<button class="m-btn red" onclick="closeModal()">Cancel</button>` +
        `</div>`;
    showModal('2-Point Distance Resection', html);
}

function runResection() {
    let e1 = parseFloat(document.getElementById('rsE1').value), n1 = parseFloat(document.getElementById('rsN1').value), d1 = parseFloat(document.getElementById('rsD1').value);
    let e2 = parseFloat(document.getElementById('rsE2').value), n2 = parseFloat(document.getElementById('rsN2').value), d2 = parseFloat(document.getElementById('rsD2').value);
    if (isNaN(e1) || isNaN(n1) || isNaN(d1) || isNaN(e2) || isNaN(n2) || isNaN(d2)) { soMsg(window.SC_one('التقاطع العكسي: املأ الأرقام الستة كلها', 'Resection: fill all six numbers')); return; }
    d1 = d1 / scF2(); d2 = d2 / scF2(); // distances are typed in metres
    const dist = Math.hypot(e2 - e1, n2 - n1);
    if (dist > d1 + d2 || dist < Math.abs(d1 - d2) || dist === 0) { alert(window.SC_one('مسافات غير صالحة: لا تتقاطع الدائرتان. راجع المسافتين.', 'Invalid distances (No circle intersection).')); return; }
    const a = (d1 * d1 - d2 * d2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, d1 * d1 - a * a));
    const xm = e1 + a * (e2 - e1) / dist, ym = n1 + a * (n2 - n1) / dist;
    const rx = -(n2 - n1) * (h / dist), ry = (e2 - e1) * (h / dist);
    const s1 = { e: xm + rx, n: ym + ry }, s2 = { e: xm - rx, n: ym - ry };
    if (2 * h < 0.0005) { /* v274: tangent circles: both solutions are the same point (closer than 0.5 mm): one station */
        const idT = plotCogoPoint(xm, ym, 0, 'STN');
        /* v4179 (owner 1 Jan 19:07): the result explanation was English under an Arabic title. Arabic only, symbols kept. */
        showCalcOutput(window.SC_one('حل التقاطع العكسي بنقطتين', '2-Point Resection Solution'),
            window.SC_one('حل واحد فقط: الدائرتان متلامستان (' + idT + ')، والنقطة هي: E=' + xm.toFixed(PRECISION) + '، N=' + ym.toFixed(PRECISION),
                'Single solution, the two circles touch (' + idT + '): E=' + xm.toFixed(PRECISION) + ', N=' + ym.toFixed(PRECISION)));
        return;
    }
    const id1 = plotCogoPoint(s1.e, s1.n, 0, 'STN_A');
    const id2 = plotCogoPoint(s2.e, s2.n, 0, 'STN_B');
    showCalcOutput(window.SC_one('حلول التقاطع العكسي بنقطتين', '2-Point Resection Solutions'),
        window.SC_one('الخيار أ (' + id1 + '): E=' + s1.e.toFixed(PRECISION) + '، N=' + s1.n.toFixed(PRECISION) + '<br>' +
            'الخيار ب (' + id2 + '): E=' + s2.e.toFixed(PRECISION) + '، N=' + s2.n.toFixed(PRECISION),
            'Option A (' + id1 + '): E=' + s1.e.toFixed(PRECISION) + ', N=' + s1.n.toFixed(PRECISION) + '<br>' +
            'Option B (' + id2 + '): E=' + s2.e.toFixed(PRECISION) + ', N=' + s2.n.toFixed(PRECISION))
    );
}

toolHandlers.set('zInterp', async pt => {
    stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
    if (stepPoints.length === 1) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'استيفاء المنسوب [٢/٣]: حدّد النقطة الثانية المعلومة' : 'Z-INTERP [2/3]: Pick 2nd Known Z Point');
    else if (stepPoints.length === 2) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'استيفاء المنسوب [٣/٣]: حدّد النقطة الهدف' : 'Z-INTERP [3/3]: Pick Target Point');
    else if (stepPoints.length === 3) {
        const p1 = stepPoints.at(0), p2 = stepPoints.at(1), t = stepPoints.at(2);
        const dBase=Math.hypot(p2.e-p1.e,p2.n-p1.n);if(!(dBase>0)){showCalcOutput('Z-Interpolation','Cannot interpolate: the two known points coincide. No point added. / لا يمكن الاستيفاء: النقطتان المعلومتان متطابقتان. لم تضف نقطة.');stepPoints=[];return;}
        const z1 = parseFloat(await SC_askNum('Elevation Z1 at 1st Point:', (p1.z || 0).toFixed(PRECISION)));
        const z2 = parseFloat(await SC_askNum('Elevation Z2 at 2nd Point:', (p2.z || 0).toFixed(PRECISION)));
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

/* v3569 (owner 21 Dec, item 5): the command line's message row owns GRID/ZOOM. When nothing is being said it shows
   GRID/ZOOM (the same text the board used to paint), and any message takes its place for 5 s and then gives it back.
   Nothing about the row's size, font, colour or place changes. */
(function () {
    var pr = null, timer = null, lastIdle = '', lastBase = '';
    function zg() {
        try {
            var nd = window.__nd; if (!nd) return '';
            var ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar');
            /* v3697 (Main 22/12, owner's 9 px floor): at 300 and below the full sentence does not fit at 9 px, so the WORDS are
               shortened and the two numbers stay exactly as they are: "G 100m \u00b7 \u00d70.61". 340 and above keeps the full line. */
            if (!ar) { if (innerWidth <= 300) { var g0 = String(nd.gt || '').replace(/^GRID: /, ''), z0 = String(nd.zt || '').replace(/^ZOOM x/, ''); return 'Grid ' + g0 + ' \u00b7 \u00d7' + z0; } return (nd.gt || '') + '   ' + (nd.zt || ''); }
            /* the numbers stay left-to-right inside the Arabic line: LRI/PDI around each run, exactly like the canvas note */
            var g = String(nd.gt || '').replace(/^GRID: /, '').replace(/(\d)\s*m$/, '$1 \u0645'), z = String(nd.zt || '').replace(/^ZOOM x/, '');
            /* v3569 (owner 21 Dec): on a narrow screen the full sentence does not fit in the command row, so it shows the two
               numbers only ("5m x10") - the row keeps its height and the command field keeps its place, and nothing is cut. */
            /* v3653 (Main 08:30, owner's rule): the same words, in the same order, in the same language at every width.
               The short "5m x10" form and the .0 compaction are gone: 320 shows the full Arabic line exactly like 412.
               The room comes from the row's distribution, never from shortening the text. */

            /* v3803 (Main 06:08, owner's clipping item): the short form that was already used below 300 is the one used up to 320
               too - the longer "\u062a\u0643\u0628\u064a\u0631" form does not fit the cell at 301-320 with the longest values (measured 116.1 px
               against 112.4 available). Same words the app already shows, no new term, no padding or place change. */
            if (innerWidth <= 320) return '\u202B' + '\u0634\u0628\u0643\u064a\u0629 ' + '\u2066' + g + '\u2069 \u00b7 \u2066\u00d7' + z + '\u2069' + '\u202C';
            /* v3702 (Main 23:45, measured on 320: scrollWidth 162 against a 154 px cell, the last 8 px of the zoom number cut):
               the full line does not fit at 320 either. Per the owner's rule the WORDS are shortened, never the size - the
               definite article and the colon go, the word for zoom stays, and both numbers are untouched:
               "\u0634\u0628\u0643\u064a\u0629 100m \u00b7 \u062a\u0643\u0628\u064a\u0631 \u00d70.58" measures 154 = the cell exactly. 360 and 412 keep the full line as before. */
            /* v3803: the 301-320 branch that carried "\u062a\u0643\u0628\u064a\u0631" is gone - that width range now takes the short form above. */
            /* v3712: at 360 the line with the word for zoom still overflows the cell by up to 12 px (measured: "\u0634\u0628\u0643\u064a\u0629 100m \u00b7 \u062a\u0643\u0628\u064a\u0631 \u00d70.58" = 138 against 126 usable), so 360 shows the two numbers with the grid word only, exactly as 320 does without the zoom word. */
            if (innerWidth <= 360) return '\u202B' + '\u0634\u0628\u0643\u064a\u0629 ' + '\u2066' + g + '\u2069 \u00b7 \u2066\u00d7' + z + '\u2069' + '\u202C';
            return '\u202B' + '\u0634\u0628\u0643\u064a\u0629: \u2066' + g + '\u2069 \u00b7 \u0627\u0644\u062a\u0643\u0628\u064a\u0631 \u2066\u00d7' + z + '\u2069' + '\u202C';
        } catch (e) { return ''; }
    }
    function norm(v) { return String(v == null ? '' : v).replace(/[\u2026\s]+$/g, ''); }
    /* v3697 (Main 22/12): one size for both languages at each width, and it is measured, not guessed: the longest readout
       the row can ever show ("GRID: 100m ZOOM x0.61" / its Arabic twin) is measured against the cell and the largest size
       that fits wins. Cached per width, so the size cannot drift between loads or change while zooming. */
    var _prFsW = 0, _prFsV = 0;
    try { window.__prFitSize = function () { return prFitSize(); }; } catch (e) { }
    function prFitSize() {
        /* v3697 (Main 22/12): the largest size at which the LONGEST readout still fits the cell, measured on the real row:
           9 px at 300 and below (the owner's 9 px floor), 10 px from 301 to 340, 11 px above that. One number per width for
           both languages, so the line never changes size between loads or while zooming. */
        return innerWidth <= 300 ? 9 : (innerWidth <= 340 ? 10 : 11);
    }
    function setIdle() {
        var t = zg(); if (!t || !pr) return; lastIdle = t;
        if (pr.textContent !== t) pr.textContent = t;
        /* v3662 (Main 09:02): at 270 the full line does not fit at 11 px and was clipped. The row's own size is set here
           (the app writes font-size inline with !important, so a stylesheet rule cannot win): 11 px normally, 9 px at
           300 px and narrower, so the same words fit instead of being cut. */
        try { var _fsn = prFitSize(); var _fs = _fsn + 'px'; if (pr.style.getPropertyValue('font-size') !== _fs || pr.style.getPropertyPriority('font-size') !== 'important') pr.style.setProperty('font-size', _fs, 'important');
            /* v3697 (Main): the last word belongs to the element itself - if the line is still wider than its cell, the size
               steps down one pixel at a time and the smaller size is remembered for this width, so it cannot drift back. */
            var _g2 = 0; while (pr.scrollWidth > pr.clientWidth + 1 && _fsn > 7 && _g2++ < 5) { _fsn--; pr.style.setProperty('font-size', _fsn + 'px', 'important'); }
            if (_fsn < _prFsV || !_prFsV) { _prFsV = _fsn; _prFsW = innerWidth; }
        } catch (e) {}
        /* v3696 (Main 22/12): the one-line rule and the 25 px height are written inline here too, next to the font size.
           A stylesheet rule depends on the new theme.css reaching the phone, and 3 of 8 loads served an older copy
           (measured: the rule was absent from the loaded sheet and the line fell back to white-space:normal, 14.3 / 28.6 px).
           Inline cannot be cached away, so the line is one line at 25 px from the first paint. */
        try { var _pin = { 'white-space': 'nowrap', 'height': '25px', 'max-height': '25px', 'line-height': '25px' };
            for (var _k in _pin) { if (pr.style.getPropertyValue(_k) !== _pin[_k] || pr.style.getPropertyPriority(_k) !== 'important') pr.style.setProperty(_k, _pin[_k], 'important'); } } catch (e) { }
        /* v3697 (Main 22/12): one size for both languages at each width: 8 px at 300 and below (the widest readout,
           "GRID: 100m ZOOM x0.61", fits the 123 px cell at that size), 11 px above it. The readout itself and the fit
           pass both use this one number, so no pass can put a bigger size back and cut the line. */
        try { pr.setAttribute('dir', 'rtl'); } catch (e) { }   /* v3574 (item 14): the Arabic GRID/ZOOM line lives in an RTL box */
        try { if (pr.parentElement) pr.parentElement.classList.add('sc-zg'); } catch (e) { }
        /* the row's own fit pass may shorten the text with an ellipsis on a narrow screen: whatever it settles on is the
           idle text, so the observer never mistakes that write for a new message. */
        setTimeout(function () { try { lastIdle = pr.textContent; } catch (e) { } }, 120);
    }
    function boot() {
        pr = document.querySelector('#scCmdBar .pr'); if (!pr) { setTimeout(boot, 400); return; }
        setIdle();
        try {
            new MutationObserver(function () {
                var base = norm(pr.textContent);
                if (base === lastBase) return;                 // the row's own ellipsis re-fit of the same text
                lastBase = base;
                if (base === norm(lastIdle)) { lastIdle = pr.textContent; return; }   // the row is back on GRID/ZOOM
                try { if (pr.parentElement) pr.parentElement.classList.remove('sc-zg'); } catch (e) { }
                clearTimeout(timer);
                /* v3650 (Main 08:16, measured on v3649): the idle PAN hint ("تحريك: اسحب لنقل العرض") was written over the
                   GRID/ZOOM numbers and the numbers only came back 5 s later, so the row showed the hint for the first
                   seconds and the numbers appeared at +7 s. The hint now gives the row straight back (50 ms); a tool's own
                   command prompt keeps the old 5 s. The numbers are the resting state from the first frame. */
                var _isHint = /تحريك: اسحب|PAN: drag/i.test(String(base || ''));
                timer = setTimeout(function () { lastBase = ''; setIdle(); }, 250); /* v3676: the message itself is shown in the strip above the bar, so the readout comes back at once */
            }).observe(pr, { childList: true, characterData: true, subtree: true });
        } catch (e) { }
        setInterval(function () { if (pr.textContent === lastIdle) { var t = zg(); if (t && t !== lastIdle) setIdle(); } }, 500);
    }
    /* the row's message cell may not grow past its share: on a narrow screen the long GRID/ZOOM text pushed the command
       field out of the bar and floated the line above it. It now shrinks and ends with an ellipsis instead - the row's
       height, the field and every button keep their place. */
    try {
        var st = document.createElement('style'); st.id = 'scZgCss';
        st.textContent = '#scCmdBar .pr{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            /* v3572: the message cell takes the leftover space only (flex-basis 0), so its text can never push the
               Enter button: with a wider cell Enter moved 7.9 px right at 320 (gate1), and no button may move. */
            '#scCmdBar.sc-zg .pr{min-width:0 !important}';
        document.head.appendChild(st);
    } catch (e) { }
    if (document.readyState === 'complete') setTimeout(boot, 900); else window.addEventListener('load', function () { setTimeout(boot, 900); });
})();
