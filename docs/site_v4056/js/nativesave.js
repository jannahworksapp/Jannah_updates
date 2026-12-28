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
