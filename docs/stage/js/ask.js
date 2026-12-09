// StakeCAD Survey - IN-APP INPUT DIALOG (js/ask.js). Replaces native prompt() in
// COGO commands: dark dialog, numeric validation with a clear error, Enter/OK/Cancel.
// Returns a Promise: the entered string, or null on Cancel. Formulas are untouched.
(function () {
    // Bilingual helper: English message + Arabic after ' / ' (messages that already hold Arabic are left alone).
    const BI = [["Hatch pattern: 1 = diagonal lines, 2 = cross, 3 = solid", "نوع التهشير: 1 = خطوط مائلة، 2 = متقاطع، 3 = مصمت"], ["Hatch line spacing in meters", "المسافة بين خطوط التهشير بالمتر"], ["Chamfer first distance in meters (0 = sharp corner)", "مسافة الشطف الأولى بالمتر (0 = زاوية حادة)"], ["Chamfer second distance in meters", "مسافة الشطف الثانية بالمتر"], ["Fillet radius in meters (0 = sharp corner)", "نصف قطر التقويس بالمتر (0 = زاوية حادة)"], ["Array rows (including the original)", "عدد الصفوف (مع الأصل)"], ["Array columns (including the original)", "عدد الأعمدة (مع الأصل)"], ["Array row spacing in meters (+ up)", "مسافة الصفوف بالمتر (+ لأعلى)"], ["Array column spacing in meters (+ right)", "مسافة الأعمدة بالمتر (+ لليمين)"], ["Accuracy ±", "الدقة ±"], ["Already open: ", "مفتوح بالفعل: "], ["At least 2 readings.", "مطلوب قراءتان على الأقل."], ["CLOSED ", "تم الإغلاق "], ["Central meridian must be between -180 and 180.", "خط الطول المركزي يجب أن يكون بين -180 و 180."], ["Clear the current drawing and start a NEW project?", "مسح الرسم الحالي وبدء مشروع جديد؟"], ["Could not read coordinates. Use: E, N or E, N, Z", "تعذرت قراءة الإحداثيات. استخدم: E, N أو E, N, Z"], ["Could not read distance/azimuth.", "تعذرت قراءة المسافة/السمت."], ["Could not read the file: ", "تعذرت قراءة الملف: "], ["Data not found", "البيانات غير موجودة"], ["Delete custom zone", "حذف النطاق المخصص"], ["Delete drawing", "حذف الرسم"], ["Dist & Az works FROM the last picked point.", "مسافة وسمت تعمل من آخر نقطة تم اختيارها. اختر أو اكتب النقطة الأولى أولاً."], ["Dist from P1 toward P2", "المسافة من P1 نحو P2"], ["Elevation Z1 at 1st Point:", "المنسوب Z1 عند النقطة الأولى:"], ["Elevation Z2 at 2nd Point:", "المنسوب Z2 عند النقطة الثانية:"], ["Enable Offline GPS first.", "فعّل GPS دون اتصال أولاً."], ["Enter Leader Note:", "أدخل الملاحظة:"], ["Enter Project File Name:", "أدخل اسم ملف المشروع:"], ["Enter START RL.", "أدخل منسوب البداية RL."], ["Enter Text / Axis Label:", "أدخل النص / اسم المحور:"], ["Enter a start point and at least 2 valid legs.", "أدخل نقطة بداية وضلعين صحيحين على الأقل."], ["Enter a zone name.", "أدخل اسم النطاق."], ["Enter easting and northing.", "أدخل الشرقي والشمالي."], ["Enter latitude and longitude.", "أدخل خط العرض وخط الطول."], ["Enter plot origin E,N first.", "أدخل أصل الرسم E,N أولاً."], ["Enter text to place along the line:", "أدخل النص لوضعه على الخط:"], ["Enter valid Easting and Northing.", "أدخل شرقي وشمالي صحيحين."], ["Excel files (", "ملفات Excel ("], ["Failed: ", "فشل: "], ["Format not supported: ", "الصيغة غير مدعومة: "], ["GPS is disabled", "GPS معطّل"], ["GPS sensor not supported on this device.", "حساس GPS غير مدعوم على هذا الجهاز."], ["Horizontal Distance (m):", "المسافة الأفقية (م):"], ["Invalid distances", "مسافات غير صالحة (لا يوجد تقاطع للدوائر)"], ["Loading large drawing", "جارٍ تحميل رسم كبير"], ["New board", "لوحة جديدة"], ["NEW drawing: ", "رسم جديد: "], ["New drawing name:", "اسم الرسم الجديد:"], ["No items selected.", "لم يتم تحديد عناصر."], ["No point with ID", "لا توجد نقطة بالرقم"], ["Not a valid JannahCAD drawing file.", "ليس ملف رسم JannahCAD صالحاً."], ["Nothing could be imported from", "تعذر استيراد أي شيء من"], ["Number of equal segments:", "عدد الأجزاء المتساوية:"], ["OPENED: ", "تم الفتح: "], ["Offset (+Right / -Left) in meters:", "الإزاحة (+يمين / -يسار) بالمتر:"], ["Offset Distance in meters", "مسافة الإزاحة بالمتر (الجهة بالضغطة التالية):"], ["Offset Side (R for Right, L for Left):", "جهة الإزاحة (R يمين، L يسار):"], ["PDF: ", "PDF: "], ["Perp Offset (+Right / -Left) in meters:", "الإزاحة العمودية (+يمين / -يسار) بالمتر:"], ["Preparing ", "جارٍ التجهيز "], ["Preset name:", "اسم الإعداد:"], ["Press Convert all first.", "اضغط تحويل الكل أولاً."], ["Rename drawing:", "إعادة تسمية الرسم:"], ["Required Area in m²", "المساحة المطلوبة بالمتر المربع"], ["SWITCHED to ", "تم التبديل إلى "], ["Save drawing as:", "حفظ الرسم باسم:"], ["Save failed: data not found", "فشل الحفظ: البيانات غير موجودة"], ["Save the project first", "احفظ المشروع أولاً (Data > Save)."], ["Saved in the app: ", "تم الحفظ داخل التطبيق: "], ["Saved: Internal storage", "تم الحفظ: التخزين الداخلي > Download > "], ["Scale factor must be between 0 and 2.", "معامل القياس يجب أن يكون بين 0 و 2."], ["Start GPS and wait for a fix first.", "شغّل GPS وانتظر التثبيت أولاً."], ["Station Interval in meters", "الفاصل بين المحطات بالمتر"], ["Station along line", "المحطة على الخط"], ["Turn Angle Right from BS", "زاوية الدوران يميناً من BS"], ["Type the EXISTING POINT ID to use:", "اكتب رقم النقطة الموجودة لاستخدامها:"], ["You have the latest version", "لديك أحدث إصدار"], ["Could not load", "تعذر تحميل"]];
    window.SC_bi = function (m) {
        m = String(m == null ? '' : m);
        if (/[\u0600-\u06FF]/.test(m)) return m;
        const _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar');
        for (let i = 0; i < BI.length; i++) { if (m.indexOf(BI[i][0]) === 0 || (m.indexOf(BI[i][0]) > 0 && m.indexOf(BI[i][0]) < 4)) return _ar ? BI[i][1] : (m + '\n' + BI[i][1]); }
        return m;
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
            const inp = document.createElement('input'); inp.className = 'sc-hm-in'; inp.value = def == null ? '' : def;
            if (opts.num) inp.setAttribute('inputmode', 'text'); // allows minus sign on all keyboards
            const err = document.createElement('div'); err.className = 'sc-hm-err';
            const bar = document.createElement('div'); bar.className = 'sc-hm-db';
            const bc = document.createElement('button'); bc.className = 'sc-hm-btn'; bc.textContent = 'Cancel / إلغاء';
            const bo = document.createElement('button'); bo.className = 'sc-hm-btn pri'; bo.textContent = 'OK / موافق';
            bar.append(bc, bo); box.append(t, inp, err, bar); d.appendChild(box); document.body.appendChild(d);
            inp.focus(); inp.select();
            // v3299 (Main 13:03): a field that carries its default must not glue the typed number to it. The default
            // stays visible until the field is touched for the first time; that first touch empties it. An untouched
            // field still answers with the default, and a field left empty answers with the default instead of refusing.
            const _defStr = (def == null) ? '' : String(def);
            let _pristine = !!opts.clearDef && _defStr !== '';
            const _clearDef = () => { if (_pristine) { _pristine = false; inp.value = ''; } };
            if (_pristine) { inp.addEventListener('pointerdown', _clearDef); inp.addEventListener('touchstart', _clearDef); inp.addEventListener('focus', _clearDef); }
            const done = v => { d.remove(); const k = OPEN.indexOf(done); if (k >= 0) OPEN.splice(k, 1); res(v); }; OPEN.push(done);
            const ok = () => {
                let v = inp.value;
                if (opts.num) {
                    v = norm(v); if (v === '' && opts.clearDef && _defStr !== '') v = norm(_defStr); const x = Number(v);
                    if (v === '' || !isFinite(x)) { err.textContent = 'Enter a number / أدخل رقمًا صحيحًا'; return; }
                    if (opts.int && !Number.isInteger(x)) { err.textContent = 'Whole number required / عدد صحيح مطلوب'; return; }
                    if (opts.gt != null && !(x > opts.gt)) { err.textContent = 'Must be greater than ' + opts.gt + ' / يجب أن يكون أكبر من ' + opts.gt; return; }
                    if (opts.min != null && x < opts.min) { err.textContent = 'Minimum ' + opts.min + ' / الحد الأدنى ' + opts.min; return; }
                }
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
    window.SC_ask = (m, d) => ask(m, d, {});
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
