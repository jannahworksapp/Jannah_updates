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
        }).catch(function () {});
    } catch (e) {}
})();
