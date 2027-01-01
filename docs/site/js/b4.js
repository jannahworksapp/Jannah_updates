// v273 bundle 4/5 - concatenated in index.html order; each file below is unchanged.
/* v3714 (Main): one language test for the whole bundle. Each file in this bundle is its own IIFE, so a helper
   defined inside one of them is invisible to the others; this one lives on window and every call site uses it. */
window.SC_isAr = function () { try { return document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar'); } catch (e) { return false; } };

// ===== js/bilabel.js =====
// Bilingual labels: the English label stays as it is; a small Arabic line is drawn under it (CSS ::after from data-ar).
// Text content is never changed, so layout, ids and every handler stay the same. Matches the exact English label only.
(function () {
    /* v3910 (owner 26 Dec, two screenshots): the new-version bar sat at top:0 and covered the whole top button row
       (text, size, colour, previous, undo, redo, add, all, last). It now sits INSIDE the drawing area, above the bottom
       stack, computed from the live canvas rect - no row is moved, no button is covered, and it re-places itself on
       resize. Tapping the bar (not its UPDATE button) closes it and it does not come back for the same version. */
    try {
                if (!window.SC_placeVerBar) window.SC_placeVerBar = function (bar) {
            const place = function () {
                try {
                    const h = bar.offsetHeight || 64, vh = window.innerHeight || 800;
                    const sel = 'button,.sc-tb,.sc-dk,.sc-hm-btn,.sc-chip,[role=button],.sc-hm-tab,.sc-st,.sc-hm-fab';
                    const rects = [].slice.call(document.querySelectorAll(sel))
                        .map(function (e) { const r = e.getBoundingClientRect(); return r; })
                        .filter(function (r) { return r.width > 6 && r.height > 6 && r.bottom > 0 && r.top < vh; })
                        .map(function (r) { return { t: r.top, b: r.bottom }; })
                        .sort(function (a, b) { return a.t - b.t; });
                    let best = null, y = 0;
                    const edges = rects.concat([{ t: vh, b: vh }]);
                    for (let i = 0; i < edges.length; i++) {
                        const s = edges[i];
                        const gap = s.t - y;
                        if (gap >= h + 8 && (!best || gap > best.gap)) best = { y: Math.round(y + (gap - h) / 2), gap: gap };
                        if (s.b > y) y = s.b;
                    }
                    if (best) { bar.style.bottom = 'auto'; bar.style.top = best.y + 'px'; }
                    else { bar.style.bottom = 'auto'; bar.style.top = Math.round(vh * 0.35) + 'px'; }
                } catch (_) { }
            };
            place();
            try { window.addEventListener('resize', place); window.addEventListener('orientationchange', place); } catch (_) { }
            setTimeout(place, 250); setTimeout(place, 900);
        };
    } catch (_) { }

    const AR = {
        'Select': 'تحديد', 'Pan': 'تحريك', 'Undo': 'تراجع', 'Redo': 'إعادة', 'Zoom All': 'الكل', 'Redraw': 'إعادة رسم',
        'ID POINT': 'إحداثي', 'DIST': 'مسافة', 'Home': 'الرئيسية', 'Draw': 'رسم', 'Edit': 'تعديل', 'Measure': 'قياس', 'Meas.': 'قياس',
        'Points': 'نقاط', 'Snap': 'التقاط', 'COGO': 'حساب', 'GPS Options': 'خيارات الموقع', 'Field': 'ميداني', 'Data': 'بيانات',
        'Layers': 'طبقات', 'Area': 'مساحة', 'Color': 'لون', 'Size': 'حجم', 'Text': 'نص', 'Enter': 'إدخال'
    };
    Object.assign(AR, {"Open": "فتح ملف", "Save As": "حفظ باسم...", "Import": "استيراد", "Export": "تصدير", "Save copy to Downloads": "حفظ نسخة في التنزيلات", "Notes": "ملاحظات", "Tools": "أدوات", "Untitled": "بدون عنوان", "Survey": "مساحة", "＋ New Board": "＋ لوحة جديدة", "Open File": "فتح ملف", "New Folder": "مجلد جديد", "Favorite": "إضافة للمفضلة", "Remove favorite": "إزالة من المفضلة", "Move to folder": "نقل إلى مجلد", "Share": "مشاركة", "Join": "دمج", "New": "جديد", "Open": "فتح", "Drawings": "الرسومات", "Save": "حفظ", "Save As": "حفظ باسم", "Rename Project": "إعادة تسمية المشروع", "Export Board PDF": "تصدير اللوحة PDF", "Close": "إغلاق", "Pick Points": "اختيار نقاط", "Boundary": "حدود", "Multiple Parcels": "قطع متعددة", "Area of Selected": "مساحة المحدد", "Subtract Areas": "طرح المساحات", "Area by Coordinates": "مساحة بالإحداثيات", "Parcel Table": "جدول القطع", "Height / Depth: OFF": "الارتفاع / العمق: إيقاف", "Grid Volumes": "كميات", "End Area Volumes": "حجوم المقاطع", "Stakeout (Az & Dist)": "توقيع (سمت ومسافة)", "Stakeout (Angle & Dist)": "توقيع (زاوية ومسافة)", "Stakeout (Delta dE,dN)": "توقيع (فرق شرقي وشمالي)", "Stakeout (Offset 2-Pts)": "توقيع (إزاحة بنقطتين)", "Stakeout (Line Sta/Off)": "توقيع (محطة وإزاحة على خط)", "Offset by Interval (Sta)": "إزاحة بفترات (محطات)", "Offset by Target Area": "إزاحة بمساحة مطلوبة", "Perp Drop Pt on Line": "إسقاط عمودي على خط", "Station & Offset Query": "استعلام محطة وإزاحة", "Divide Line (Equal)": "تقسيم خط (متساوي)", "Line-Line Intersect": "تقاطع خطين", "2-Point Resection": "تقاطع خلفي بنقطتين", "Z-Interpolate": "استيفاء المنسوب", "Import Points": "استيراد نقاط", "Export Points": "تصدير نقاط", "Point Table": "جدول النقاط", "Paste": "لصق", "Check Duplicates": "فحص التكرار", "Point Size (PDSIZE)": "حجم النقطة (PDSIZE)", "Save Points": "حفظ النقاط", "Board Info": "معلومات اللوحة", "Layers & Selection": "الطبقات والتحديد", "Labels": "التسميات", "Label Fields": "حقول التسمية", "Traverse": "مضلع", "Leveling": "ميزانية", "Coord Converter": "محول الإحداثيات", "Point (Pick / E,N,Z)": "نقطة", "Line (2-Pts / Snap)": "خط", "Polyline": "خط متعدد", "Rectangle (2-Pts)": "مستطيل", "Rotated Rect (3-Pts)": "شكل مائل ب ٣ نقاط", "Circle (Center+R)": "دائرة نصف قطر", "Circle (2-Pts Dia)": "دائرة بنقطتين", "Arc (3-Pts)": "قوس", "Offset (Parallel)": "إزاحة", "Leader Note": "سهم توضيح", "Precision (decimals)": "الدقة (كسور عشرية)", "Move Item": "نقل عنصر", "Copy": "نسخ", "Rotate": "تدوير", "Mirror": "مرآة", "Scale": "تحجيم", "Modify Point (E,N,Z)": "تعديل نقطة (E,N,Z)", "Delete Item / ID Tag": "حذف عنصر / رقم النقطة", "Trim Line": "قص خط", "Extend Line": "مد خط", "2D Dist & Azimuth": "مسافة أفقية وسمت", "3D Slope Dist & %": "مسافة مائلة ونسبة %", "Chainage (Cumul)": "التراكمي", "Angle (3-Pts DMS)": "زاوية (3 نقاط د/ق/ث)", "Perp Dist to Line": "مسافة عمودية على خط", "Update": "تحديث", "File": "ملف", "Recent": "الأخيرة", "Favorites": "المفضلة", "All": "الكل", "Files": "ملفات", "No boards yet. Tap +": "لا توجد لوحات بعد. اضغط +"});
    Object.assign(AR, {"Redo": "إعادة", "Undo": "تراجع"});
    Object.assign(AR, {"Help": "مساعدة", "Reset layout": "إعادة ضبط التخطيط", "Auto (Arial + Arabic)": "تلقائي \u2066(Arial + Arabic)\u2069", "Naskh (Arabic classic)": "نسخ (كلاسيكي)", "Kufi (Arabic modern)": "كوفي (حديث)", "Sans Arabic (clean)": "عربي بسيط", "Mono (CAD style)": "أحادي \u2066(نمط CAD)\u2069", "OK": "موافق", "Cancel": "إلغاء", "Area by Coordinates": "مساحة بالإحداثيات", "Calculate": "احسب", "Calculate and draw on board": "حساب ورسم على اللوحة", "End Area Volumes": "حجوم المقاطع", "Pick Points": "اختيار نقاط", "Boundary": "حدود", "Multiple Parcels": "قطع متعددة", "Map Zone (UTM)": "نطاق الخريطة (UTM)", "Home (no folder)": "الرئيسية (بدون مجلد)", "Delete": "حذف", "Rename": "إعادة تسمية", "Move to": "نقل إلى", "Location": "الموقع", "Default font": "الخط الافتراضي", "Cell dX (m)": "dX المربع (م)", "Cell dY (m)": "dY المربع (م)", "Formation level (m)": "منسوب التشكيل (م)", "Shrink % (fill)": "الانكماش % (ردم)", "Swell % (cut)": "الانتفاخ % (حفر)", "Point size in meters (Absolute Units)": "حجم النقطة بالمتر (وحدات مطلقة)", "Min accuracy to record (filter weak fixes)": "أقل دقة للتسجيل (تجاهل القراءات الضعيفة)", "Auto-record every (track mode)": "تسجيل تلقائي كل (وضع المسار)", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Target Map Zone (For Google Earth / Maps.me):": "نطاق الخريطة الهدف (Google Earth / Maps.me):", "Grid Volumes": "كميات", "Don't save": "لا تحفظ", "Save": "حفظ"});
    Object.assign(AR, {"Point (Pick / E,N,Z)": "نقطة", "Text Style (font / height)": "نمط النص", "Parcel Table": "جدول القطع", "Grid Volumes": "كميات", "Stakeout (Az & Dist)": "توقيع (سمت ومسافة)", "Stakeout (Delta dE,dN)": "توقيع (فرق شرقي وشمالي)", "Coord Converter": "محول الإحداثيات", "Point Table (DATA)": "جدول النقاط", "LEVELING": "ميزانية", "IMPORT POINTS": "استيراد نقاط", "EXPORT POINTS": "تصدير نقاط", "PASTE": "لصق", "SAVE POINTS": "حفظ النقاط", "BOARD INFO": "معلومات اللوحة", "MIN ACCURACY": "أدنى دقة", "AUTO-RECORD": "تسجيل تلقائي", "GPS TEST": "اختبار الموقع", "SAVE PROJECT FILE (.SCAD)": "حفظ ملف المشروع (.SCAD)", "IMPORT BOARD (DXF / .SCAD)": "استيراد لوحة (DXF / .SCAD)", "EXPORT BOARD DXF (AUTOCAD)": "تصدير لوحة DXF (أوتوكاد)", "EXPORT BOARD PDF": "تصدير لوحة PDF"});

    // Arabic second line for the running command's prompt (phrase table; unmatched parts such as numbers and IDs are kept).
    const PR = [["SELECT: drag RIGHT = WINDOW.*Tap = pick\\.", "تحديد: اسحب لليمين = نافذة (أزرق، العناصر بالكامل داخلها)، اسحب لليسار = تقاطع (أخضر متقطع، العناصر التي تلمسها). اضغط = اختيار"], ["WINDOW SELECT: (\\d+) item\\(s\\)", (m, n) => "تحديد بالنافذة: " + ARN(n, "عنصر", "عنصران", "عناصر")], ["CROSSING SELECT: (\\d+) item\\(s\\)", (m, n) => "تحديد بالتقاطع: " + ARN(n, "عنصر", "عنصران", "عناصر")], ["SELECTION CLEARED", "تم إلغاء التحديد"], ["(\\d+) item\\(s\\): layer = (.+)", "$1 عنصر: الطبقة = $2"], ["(\\d+) item\\(s\\): color = (.+)", "$1 عنصر: اللون = $2"], ["PAN: drag to move the view\\. Tap an item to select it\\.", "تحريك: اسحب لنقل العرض. اضغط لتحديد عنصر."], ["Command cancelled\\. Nothing was changed\\.", "تم إلغاء الأمر. لم يتغير شيء."], ["Pick points on screen \\(default\\)\\.", "اختر النقاط على الشاشة (افتراضي)."], ["Move the cursor in the direction first, then type the distance\\.", "حرّك المؤشر نحو الاتجاه أولاً ثم اكتب المسافة."], ["Tap FINISH, or pick the first point to Close", "اضغط إنهاء، أو اختر النقطة الأولى للإغلاق"], ["Tap closer to an? (item|line|point|Base Line|outer parcel)", "اضغط أقرب إلى $1"], ["Pick 1st Point", "اختر النقطة الأولى"], ["Pick 2nd Point", "اختر النقطة الثانية"], ["Pick Vertex \\(Corner\\)", "اختر الرأس (الركن)"], ["Pick End Leg Point", "اختر نقطة نهاية الضلع"], ["Pick Line End", "اختر نهاية الخط"], ["Pick Target Point", "اختر النقطة المستهدفة"], ["Pick Backsight Point", "اختر نقطة الرؤية الخلفية"], ["Pick Direction Point P2", "اختر نقطة الاتجاه P2"], ["Pick Point to Project", "اختر النقطة للإسقاط"], ["Pick Query Point", "اختر نقطة الاستعلام"], ["Pick Line 1 End", "اختر نهاية الخط 1"], ["Pick Line 2 Start", "اختر بداية الخط 2"], ["Pick Line 2 End", "اختر نهاية الخط 2"], ["Pick 2nd Known Z Point", "اختر النقطة الثانية المعلومة Z"], ["Pick END point or Snap", "اختر نقطة النهاية أو التقط"], ["Pick new START point", "اختر نقطة بداية جديدة"], ["Pick OPPOSITE corner", "اختر الركن المقابل"], ["Pick Base End", "اختر نهاية القاعدة"], ["Pick Width Point", "اختر نقطة العرض"], ["Pick RADIUS point", "اختر نقطة نصف القطر"], ["Pick 2nd Diameter Pt", "اختر النقطة الثانية للقطر"], ["Pick Mid Point on Arc", "اختر نقطة منتصف القوس"], ["Pick End Point", "اختر نقطة النهاية"], ["Pick Text Location", "اختر موقع النص"], ["Pick DIRECTION point", "اختر نقطة الاتجاه"], ["Pick Base Point \\(Snap\\)", "اختر نقطة الأساس (التقاط)"], ["Pick Destination Point \\(Snap\\)", "اختر نقطة الوجهة (التقاط)"], ["Pick 2nd extension line origin", "اختر أصل خط الامتداد الثاني"], ["Pick the dimension line location \\(tap on the side you want\\)", "اختر موضع خط البعد (اضغط على الجهة المطلوبة)"], ["Pick Start point", "اختر نقطة البداية"], ["Pick ", "اختر "], ["tap REFERENCE direction point", "اضغط نقطة اتجاه المرجع"], ["tap NEW direction point", "اضغط نقطة الاتجاه الجديد"], ["tap 2ND mirror-line point", "اضغط النقطة الثانية لخط المرآة"], ["tap REFERENCE length point", "اضغط نقطة طول المرجع"], ["tap NEW length point", "اضغط نقطة الطول الجديد"], ["tap DESTINATION point", "اضغط نقطة الوجهة"], ["tap DESTINATION \\(Esc / Finish to end\\)", "اضغط الوجهة (Esc / إنهاء للانتهاء)"], ["Tap on a Line to trim", "اضغط على خط لقصه"], ["Tap near end of a Line", "اضغط قرب نهاية خط"], ["Tap an existing POINT on the drawing", "اضغط نقطة موجودة على الرسم"], ["drag it, or tap the new position", "اسحبه أو اضغط الموضع الجديد"], ["drag, release to keep", "اسحب ثم ارفع للتثبيت"], ["move, release to place \\(Undo restores\\)", "حرّك ثم ارفع للوضع (تراجع يعيده)"], ["No intersecting line found", "لا يوجد خط متقاطع"], ["No boundary line in path", "لا يوجد خط حدّي في المسار"], ["No item found at tap", "لا يوجد عنصر عند الضغط"], ["No closed boundary found at tap", "لا توجد حدود مغلقة عند الضغط"], ["No closed parcel at tap", "لا توجد قطعة مغلقة عند الضغط"], ["Select at least one parcel", "اختر قطعة واحدة على الأقل"], ["Select an element first", "اختر عنصراً أولاً"], ["Select something first", "اختر شيئاً أولاً"], ["Select at least one item first", "اختر عنصراً واحداً على الأقل أولاً"], ["Select items first \\(tap or drag a window\\), then the command", "اختر العناصر أولاً (اضغط أو اسحب نافذة) ثم الأمر"], ["Lines are parallel \\(No intersection\\)", "الخطان متوازيان (لا يوجد تقاطع)"], ["Invalid Arc \\(Collinear points\\)", "قوس غير صالح (نقاط على استقامة واحدة)"], ["same point ignored", "تم تجاهل النقطة المكررة"], ["Tap closer to a Line", "اضغط أقرب إلى خط"], ["MODE: PAN & ZOOM", "الوضع: تحريك وتكبير"], ["This is the last open drawing", "هذا آخر رسم مفتوح"], ["Nothing to copy", "لا شيء للنسخ"], ["NO PREVIOUS COMMAND", "لا يوجد أمر سابق"], ["SELECTION CLEARED", "تم إلغاء التحديد"], ["UNDO DONE", "تم التراجع"], ["REDO DONE", "تمت الإعادة"], ["RESULT COPIED", "تم نسخ النتيجة"], ["ID POINT TAG DELETED", "تم حذف رقم النقطة"], ["REPEAT STOPPED", "توقف التكرار"], ["GRIP CANCELLED", "تم إلغاء المقبض"], ["READOUT CLEARED", "تم مسح القراءة"], ["LAST PROJECT RESTORED", "تمت استعادة آخر مشروع"], ["PROJECT SAVED TO DEVICE", "تم حفظ المشروع على الجهاز"], ["PROJECT LOADED", "تم تحميل المشروع"], ["NEW PROJECT", "مشروع جديد"], ["OPEN CANCELLED", "تم إلغاء الفتح"], ["IMPORT CANCELLED", "تم إلغاء الاستيراد"], ["SAVE FAILED", "فشل الحفظ"], ["OPEN FAILED", "فشل الفتح"], ["ACQUIRING GPS\\.\\.\\.", "جارٍ الحصول على الموقع..."], ["WAITING FOR GPS FIX\\.\\.\\.", "بانتظار تثبيت الموقع..."], ["GPS NOT SUPPORTED ON THIS DEVICE", "الموقع غير مدعوم على هذا الجهاز"], ["OFFLINE GPS STOPPED", "توقف الموقع دون اتصال"], ["CREATED", "تم الإنشاء"], ["ADDED", "تمت الإضافة"], ["DELETED", "تم الحذف"], ["MOVED", "تم النقل"], ["COPIED", "تم النسخ"], ["ROTATED", "تم التدوير"], ["MIRRORED", "تم القلب"], ["SCALED", "تم التحجيم"], ["UPDATED", "تم التحديث"], ["TRIMMED", "تم القص"], ["EXTENDED", "تم المد"], ["PLOTTED", "تم الرسم"], ["SAVED", "تم الحفظ"], ["IMPORTED", "تم الاستيراد"], ["EXPORTED", "تم التصدير"], ["RECORDED", "تم التسجيل"], ["STAKED", "تم التوقيع"], ["PROJECTED", "تم الإسقاط"], ["GENERATED", "تم توليد"], ["DIVIDED INTO", "تم التقسيم إلى"], ["OPENED", "تم الفتح"], ["RENAMED", "تمت إعادة التسمية"], ["CLEARED", "تم المسح"], ["REMOVED", "تمت الإزالة"], ["TOOL: ", "الأداة: "], ["CHECK DUPLICATES", "فحص التكرار"], ["(\\d+) found", "وُجد $1"], ["No closed shapes on the board \\(Polygon, Rectangle, Circle\\)", "لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)"], ["RECT\\b", "مستطيل"], ["POLYLINE", "خط متعدد"], ["RECTANGLE", "مستطيل"], ["CIRCLE", "دائرة"], ["LEADER", "ملاحظة"], ["CHAINAGE", "التراكمي"], ["PERP DIST", "مسافة عمودية"], ["INTERSECT", "تقاطع"], ["DIVIDE", "تقسيم"], ["INTERVAL", "فترات"], ["OFFSET", "إزاحة"], ["TRIM", "قص"], ["EXTEND", "مد"], ["MOVE", "نقل"], ["MODIFY", "تعديل"], ["ROTATE", "تدوير"], ["MIRROR", "مرآة"], ["SCALE", "تحجيم"], ["COPY", "نسخ"], ["SELECT", "تحديد"], ["TEXT", "نص"], ["ARC", "قوس"], ["LINE", "خط"], ["POINT", "نقطة"], ["AREA", "مساحة"], ["ANGLE", "زاوية"], ["DIST", "مسافة"], ["PARCEL", "قطعة"], ["SUBTRACT", "طرح"], ["GRIP", "مقبض"], ["UNDO", "تراجع"], ["PAN", "تحريك"], ["Tap ", "اضغط "], ["tap ", "اضغط "]];
    PR.push(["^(\\d+) selected$", "$1 عنصر محدد"], ["Select something first", "حدد عنصرًا أولًا"], ["SELECTION CLEARED", "تم مسح التحديد"], ["Unknown command: (.*)", "أمر غير معروف: $1"]);
    PR.unshift(["^NEW DRAWING: (.+)$", "\u0631\u0633\u0645 \u062c\u062f\u064a\u062f: $1"]);
    PR.unshift(["^COMMAND: (.*)\\. Tap on the drawing \\(Cancel to exit\\)$", "الأمر: $1. اضغط على الرسم (إلغاء للخروج)"]);
    PR.unshift(["\\(text object added: Erase removes it; Clear ID labels removes all\\)", "(تمت إضافة نص: احذفه بأمر Erase، أو امسح كل تسميات ID بأمر Clear ID labels)"]);
    // Whole-message dynamic results: anchored, must run BEFORE the word table so POLYLINE/CHAINAGE do not fragment them.
    PR.unshift(["^JOIN: nothing joined\\. Nearest endpoint gap (\\S+) m; tolerance (\\S+) m\\. Close the gap first, then join\\. No geometry changed\\.$", "لم يتم الدمج. أقرب فرق $1 م، السماحية $2 م. اقفل الفجوة الأول قبل الدمج. لم يتغير شيء."]);
    PR.unshift(["^JOIN DONE: (\\d+) item\\(s\\) into (\\d+) polyline\\(s\\)$", (m, n, k) => "تم دمج " + ARN(n, "عنصر", "عنصران", "عناصر") + " في " + ARN(k, "خط متعدد", "خطان متعددان", "خطوط متعددة")]);
    PR.unshift(["^JOIN: these arcs cannot join", "لا يمكن دمج هذه الأقواس: يجب أن يكون لها نفس المركز ونصف القطر وأن تتلامس"]);
    PR.unshift(["^JOIN: circles cannot be joined$", "لا يمكن دمج الدوائر"]);
    PR.unshift(["^JOIN: an arc cannot join a line or polyline here$", "لا يمكن دمج قوس مع خط"]);
    PR.unshift(["^JOIN: select 2 or more arcs on the same circle$", "اختر قوسين أو أكثر على نفس الدائرة"]);
    PR.unshift(["^CANNOT FINISH CHAINAGE: need at least 2 points to measure\\. Nothing shown\\. Pick the next point, then tap FINISH again\\.$", "لا يمكن الإنهاء: محتاج نقطتين على الأقل. اختر النقطة التالية ثم اضغط إنهاء مرة أخرى."]);
    // v252 reviewers #363/#364/#365: result messages on the data-ar channel, proper Arabic plurals
    const ARN = (n, one, two, few) => { n = +n; return n === 1 ? '1 ' + one : n === 2 ? two : (n >= 3 && n <= 10) ? n + ' ' + few : n + ' ' + one; };
    const kept = h => h ? ' (ظل ' + h + ' مخفيًا)' : '';
    const skip = h => h ? ' (تم تخطي ' + h + ' مخفي)' : '';
    // #366: dual adjective agreement + DXF skipped-type names with ARN plurals
    const arDup = n => (+n === 2) ? 'نقطتين مكررتين' : ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' مكررة';
    window.SC_arn = ARN;
    /* v4173 (owner 1 Jan 17:36): one counter wording for every card and prompt: 0 عنصر، 1 عنصر، عنصران، 4 عناصر، 11 عنصرًا. */
    window.SC_nItems = function (n) { n = +n || 0; var ar = false; try { ar = !!(window.SC_isAr && window.SC_isAr()); } catch (e) { } return ar ? (n === 1 ? '1 \u0639\u0646\u0635\u0631' : n === 2 ? '\u0639\u0646\u0635\u0631\u0627\u0646' : (n === 0 ? '0 \u0639\u0646\u0635\u0631' : (n >= 3 && n <= 10 ? n + ' \u0639\u0646\u0627\u0635\u0631' : n + ' \u0639\u0646\u0635\u0631\u064b\u0627'))) : (n + (n === 1 ? ' item' : ' items')); };
    window.SC_arDup = arDup;
    const AR_DXF = { SPLINE: ['سبلاين', 'سبلاينان', 'سبلاينات'], ELLIPSE: ['قطع ناقص', 'قطعان ناقصان', 'أقطاع ناقصة'], HATCH: ['تهشير', 'تهشيران', 'تهشيرات'], DIMENSION: ['بعد', 'بعدان', 'أبعاد'], LEADER: ['خط إرشاد', 'خطا إرشاد', 'خطوط إرشاد'], MULTILEADER: ['إرشاد متعدد', 'إرشادان متعددان', 'إرشادات متعددة'], INSERT: ['كتلة', 'كتلتان', 'كتل'], BLOCK: ['كتلة', 'كتلتان', 'كتل'], '3DFACE': ['وجه ثلاثي', 'وجهان ثلاثيان', 'أوجه ثلاثية'], SOLID: ['مصمت', 'مصمتان', 'مصمتات'], RAY: ['شعاع', 'شعاعان', 'أشعة'], XLINE: ['خط لا نهائي', 'خطان لا نهائيان', 'خطوط لا نهائية'], MLINE: ['خط متوازٍ', 'خطان متوازيان', 'خطوط متوازية'], IMAGE: ['صورة', 'صورتان', 'صور'], TABLE: ['جدول', 'جدولان', 'جداول'], ATTDEF: ['خاصية', 'خاصيتان', 'خصائص'], ATTRIB: ['خاصية', 'خاصيتان', 'خصائص'], VIEWPORT: ['منفذ عرض', 'منفذا عرض', 'منافذ عرض'], TOLERANCE: ['تفاوت', 'تفاوتان', 'تفاوتات'], REGION: ['منطقة', 'منطقتان', 'مناطق'], BODY: ['جسم', 'جسمان', 'أجسام'] };
    const AR_Q = { 'no points': 'بدون نقاط', 'no boundary': 'بدون حدود', 'no axis': 'بدون محور', 'as polyline': 'كخط متعدد', 'boundary only, no fill': 'الحدود فقط، بدون تعبئة أو نمط', 'polyline flag but edge data': 'علامة متعدد لكن البيانات حواف', 'all corners the same': 'كل الأركان نفس النقطة' };
    const arPart = p => { let m = /^(.+?)(?: \((no points|no boundary|no axis|as polyline|boundary outline, fill\/pattern not kept|polyline flag but edge data|all corners the same)\))? x(\d+)$/.exec(p); if (m) { const t = AR_DXF[m[1]]; const q = m[2] ? ' (' + AR_Q[m[2]] + ')' : ''; return (t ? ARN(m[3], t[0], t[1], t[2]) : m[1] + ' ×' + m[3]) + q; } m = /^(\d+) bad rows?$/.exec(p); if (m) return ARN(m[1], 'صف غير صالح', 'صفان غير صالحان', 'صفوف غير صالحة'); return p; };
    const arParts = t => String(t).split(', ').map(arPart).join('، ');
    window.SC_arParts = arParts;
    PR.unshift(["^COPY #(\\d+) placed\\. Tap next DESTINATION \\(Esc / Finish to end\\)$", (m, n) => 'تم وضع النسخة #' + n + '. اضغط الوجهة التالية (Esc / إنهاء للانتهاء)']);
    PR.unshift(["^COPY: tap DESTINATION \\(Esc / Finish to end\\)$", "نسخ: اضغط الوجهة (Esc / إنهاء للانتهاء)"]);
    /* (Main 27 Dec 02:18) the scale command's first step was the only step hint still in English. The app itself calls
       this command "تغيير المقياس" in its own third step, and "اضغط نقطة الأساس" is the wording MOVE and COPY already show. */
    PR.unshift(["^SCALE \\[1/3\\]: tap BASE point$", "تغيير المقياس [١/٣]: اضغط نقطة الأساس"]);
    /* (Main 27 Dec 02:35) the result toast carries the same numbers in a SHORTER sentence than the prompt, so the full-line
       rule above never matched it and the Arabic interface showed an English box under an Arabic prompt. Same words, same
       order, no tail. */
    PR.unshift([/^DIST 2D = (\S+) (\S+) \| Az (.+?) \| dE (\S+) dN (\S+) (\S+)$/, (m, d, u, az, de, dn, u2) => 'مسافة أفقية = ' + d + ' ' + (u === 'm' ? 'م' : u) + ' | السمت ' + az + ' | فرق شرق ' + de + ' فرق شمال ' + dn + ' ' + (u2 === 'm' ? 'م' : u2)]);
    PR.unshift([/^DIST 3D = (\S+) (\S+) \| dZ (\S+) \| slope (\S+)%$/, (m, d, u, dz, sl) => 'مسافة مائلة = ' + d + ' ' + (u === 'm' ? 'م' : u) + ' | فرق المنسوب ' + dz + ' | الميل ' + sl + '%']);
    PR.unshift(["^COPY ended: (\\d+) copy\\(ies\\)$", (m, n) => 'انتهى النسخ: ' + ARN(n, 'نسخة', 'نسختان', 'نسخ')]);
    PR.unshift(["^NOTHING DELETED: selection is on hidden layers$", "لم يُحذف شيء: التحديد على طبقات مخفية"]);
    PR.unshift(["^DELETED (\\d+) ITEM\\(S\\)(?: \\((\\d+) hidden kept\\))?$", (m, n, h) => 'تم حذف ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + kept(h)]);
    PR.unshift(["^MOVED (\\d+) ITEM\\(S\\)(?: \\((\\d+) hidden kept\\))?$", (m, n, h) => 'تم نقل ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + kept(h)]);
    /* v3718 (Main 22:00): the selection / grip / mirror prompts were English in Arabic mode. */
    PR.unshift(["^WINDOW SELECT: (\\d+) item\\(s\\)$", (m, n) => "\u062a\u062d\u062f\u064a\u062f \u0628\u0646\u0627\u0641\u0630\u0629: " + ARN(n, "\u0639\u0646\u0635\u0631", "\u0639\u0646\u0635\u0631\u0627\u0646", "\u0639\u0646\u0627\u0635\u0631")]);
    PR.unshift(["^CROSSING SELECT: (\\d+) item\\(s\\)$", (m, n) => "\u062a\u062d\u062f\u064a\u062f \u0628\u0639\u0628\u0648\u0631: " + ARN(n, "\u0639\u0646\u0635\u0631", "\u0639\u0646\u0635\u0631\u0627\u0646", "\u0639\u0646\u0627\u0635\u0631")]);
    PR.unshift(["^MIRROR \\[1/2\\]: tap 1ST mirror-line point$", "\u0627\u0646\u0639\u0643\u0627\u0633 [\u0661/\u0662]: \u062d\u062f\u0651\u062f \u0623\u0648\u0644 \u0646\u0642\u0637\u0629 \u0644\u0645\u062d\u0648\u0631 \u0627\u0644\u0627\u0646\u0639\u0643\u0627\u0633"]);
    PR.unshift(["^MIRROR \\[2/2\\]: tap 2ND mirror-line point$", "\u0627\u0646\u0639\u0643\u0627\u0633 [\u0662/\u0662]: \u062d\u062f\u0651\u062f \u062a\u0627\u0646\u064a \u0646\u0642\u0637\u0629 \u0644\u0645\u062d\u0648\u0631 \u0627\u0644\u0627\u0646\u0639\u0643\u0627\u0633"]);
    PR.unshift(["^HOT GRIP: drag it, or tap the new position$", "\u0645\u0642\u0628\u0636: \u0627\u0633\u062d\u0628\u0647 \u0623\u0648 \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0627\u0644\u0645\u0643\u0627\u0646 \u0627\u0644\u062c\u062f\u064a\u062f"]);
    PR.unshift(["^GRIP EDIT DONE: (.*?)\\s*\\(Undo restores\\)$", (m, v) => "\u062a\u0645 \u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0645\u0642\u0628\u0636: " + v + " (\u0627\u0644\u062a\u0631\u0627\u062c\u0639 \u064a\u0633\u062a\u0639\u064a\u062f)"]);
    PR.unshift(["^GRIP MOVED \\(Undo restores\\)$", "\u062a\u0645 \u062a\u062d\u0631\u064a\u0643 \u0627\u0644\u0645\u0642\u0628\u0636 (\u0627\u0644\u062a\u0631\u0627\u062c\u0639 \u064a\u0633\u062a\u0639\u064a\u062f)"]);
    PR.unshift(["^ROTATED (\\d+) ITEM\\(S\\) by (\\S+)°(?: \\((\\d+) hidden kept\\))?$", (m, n, d, h) => 'تم تدوير ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' بزاوية ' + d + '°' + kept(h)]);
    PR.unshift(["^MIRRORED (\\d+) ITEM\\(S\\) \\(originals kept\\)(?: \\((\\d+) hidden kept\\))?$", (m, n, h) => 'تم قلب ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (الأصول محفوظة' + (h ? '، ظل ' + h + ' مخفيًا' : '') + ')']);
    PR.unshift(["^SCALED (\\d+) ITEM\\(S\\) x(\\S+)(?: \\((\\d+) hidden kept\\))?$", (m, n, f, h) => 'تم تحجيم ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' ×' + f + kept(h)]);
    PR.unshift(["^(\\d+) item\\(s\\): layer = (.+?)(?: \\((\\d+) hidden skipped\\))?$", (m, n, v, h) => ARN(n, 'عنصر', 'عنصران', 'عناصر') + ': الطبقة = ' + v + skip(h)]);
    PR.unshift(["^(\\d+) item\\(s\\): color = (.+?)(?: \\((\\d+) hidden skipped\\))?$", (m, n, v, h) => ARN(n, 'عنصر', 'عنصران', 'عناصر') + ': اللون = ' + v + skip(h)]);
    PR.unshift(["^MOVED TO LAYER: (.+?)(?: \\((\\d+) hidden skipped\\))?$", (m, v, h) => 'تم النقل إلى الطبقة: ' + v + skip(h)]);
    PR.unshift(["^DELETED the whole block / dimension \\((\\d+) parts\\)(?: \\((\\d+) hidden part\\(s\\) kept\\))?$", (m, n, h) => 'تم حذف الكتلة/البعد بالكامل (' + ARN(n, 'جزء', 'جزءان', 'أجزاء') + (h ? '، ظل ' + h + ' مخفيًا' : '') + ')']);
    PR.unshift(["^ITEM DELETED$", "تم حذف العنصر"]);
    // v263e (Main 23:52): one complete Arabic sentence per prompt state, Arabic only
    PR.unshift(["^PAN: drag to move the view\\. Tap an item to select it\\.$", "التمرير: اسحب لتحريك العرض. اضغط على عنصر لتحديده."]);
    /* v3631 (Main 23:21): the command bar and the prompt banner also show these three sentences, and none of them had an
       entry, so the Arabic UI showed them in English alone. Same order as v3629 (the bar never shows a sentence without its
       Arabic). The Arabic of the third line is the wording the map already uses for that sentence; the two PAN lines are new
       and are reported to Main for Mando to read. */
    PR.unshift(["^Tap an item to select it\\.?$", "اضغط عنصراً لتحديده."]);
    PR.unshift(["PAN ON: one finger moves the view, the command stays armed", "تحريك مفعّل: إصبع واحد يحرّك العرض، والأمر يظل جاهزًا."]);
    PR.unshift(["^PAN OFF$", "التحريك متوقف."]);
    PR.unshift(["^SELECT: nothing at tap \\(drag a window for many\\)$", "التحديد: لا شيء عند هذه النقطة."]);
    PR.unshift(["^SELECT: drag RIGHT = WINDOW[\\s\\S]*$", "اسحب إطارًا لتحديد أكثر من عنصر."]);
    PR.unshift(["^SELECT: 1 selected$", "تم تحديد عنصر واحد."]);
    // v263c: one pass over command result messages. Words change, numbers and units stay.
    const OBJ_AR = { "LINE": "خط", "CIRCLE": "دائرة", "ARC": "قوس", "3-PT ARC": "قوس بثلاث نقاط", "RECTANGLE": "مستطيل", "ROTATED RECTANGLE": "مستطيل مُدار", "POINT": "نقطة", "TEXT": "نص", "LEADER": "خط إرشاد", "SPLINE": "سبلاين", "POLYLINE": "خط متعدد", "ELLIPSE": "قطع ناقص", "DIMENSION": "بعد", "HATCH": "تهشير", "ITEM": "العنصر", "ID POINT TAG": "وسم النقطة" };
    const objAr = o => { const k = String(o || "").trim().toUpperCase(); return OBJ_AR[k] || OBJ_AR[k.replace(/ R=.*$/, "")] || ""; };
    // v263+2 (Main 05:39): the import prompts read Arabic-only in the Arabic UI - no English nouns left inside the sentence
    PR.unshift(["^IMPORTED (\\d+) POINTS? \\(table\\)( \\| .+)?$", (m, n, t) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (جدول)' + (t ? ' | ' + arTail(String(t).replace(/^ \| /, '')) : '')]);
    PR.unshift(["^IMPORTED (\\d+) POINTS? \\[([^\\]]+)\\]( \\| .+)?$", (m, n, tag, t) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' [' + tag + ']' + (t ? ' | ' + arTail(String(t).replace(/^ \| /, '')) : '')]);
    // v274 (Main 16:38): the duplicate-ID refusal tail and the Check Duplicates ID count, Arabic only like the rest of the bar
    PR.unshift([" \\| REFUSED (\\d+) ROW\\(S\\): DUPLICATE ID (.+)$", (m, x, ids) => ' | مرفوض ' + ARN(x, 'صف', 'صفان', 'صفوف') + ': رقم نقطة مكرر ' + ids]);
    PR.unshift(["^CHECK DUPLICATES: (\\d+) found", "\u0641\u062d\u0635 \u0627\u0644\u062a\u0643\u0631\u0627\u0631: \u0648\u064f\u062c\u062f $1"]);
    PR.unshift([" \\| DUPLICATE IDS: (\\d+) \\((.+)\\)$", (m, x, ids) => ' | أرقام مكررة: ' + x + ' (' + ids.replace(/ x(\d+)/g, ' ×$1') + ')']);
    PR.unshift(["^IMPORTED (\\d+) ITEMS \\(([^)]+)\\)", (m, n, tag) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (' + tag + ')']);
    PR.unshift(["^IMPORTED (\\d+) POINT\\(S\\) \\[([^\\]]+)\\]", (m, n, tag) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' [' + tag + ']']);
    PR.unshift(["^IMPORTED (\\d+) POINT\\(S\\) \\(([^)]+)\\)", (m, n, tag) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (' + tag + ')']);
    PR.unshift(["^IMPORTED (\\d+) POINTS?( \\| .+)?$", (m, n, t) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + (t ? ' | ' + arTail(String(t).replace(/^ \| /, '')) : '')]);
    PR.unshift([" \\| RECORD LINES SKIPPED \\(NOT POINTS\\): (\\d+)", (m, n) => ' | أسطر سجلات متخطاة (ليست نقاط): ' + n]);
    PR.unshift([" \\| LINES NOT RECOGNISED, NOT IMPORTED: (\\d+)", (m, n) => ' | أسطر غير معروفة لم تُستورد: ' + n]);
    PR.unshift(["^CIRCLE R=([0-9.]+)m CREATED$", (m, r) => "تم: دائرة نصف قطرها " + r + " م"]);
    PR.unshift(["^LINE CREATED\\. Choose LINE again for the next line$", "تم: خط. اختر خط مرة أخرى للسطر التالي"]);
    PR.unshift(["^(.+?) CREATED$", (m, o) => { const a = objAr(o); if (!a) return m; const rr = /R=([0-9.]+)m/.exec(o); return "تم: " + a + (rr ? " نصف قطرها " + rr[1] + " م" : ""); }]);
    PR.unshift(["^(.+?) ADDED$", (m, o) => { const a = objAr(o); return a ? "تمت إضافة " + a : m; }]);
    PR.unshift(["^(.+?) DELETED$", (m, o) => { const a = objAr(o); return a ? "تم حذف " + a : m; }]);
    PR.unshift(["^(.+?) MOVED$", (m, o) => { const a = objAr(o); return a ? "تم تحريك " + a : m; }]);
    PR.unshift(["^POINT (\\S+) ADDED$", (m, n) => 'تمت إضافة النقطة ' + n]);
    PR.unshift(["^No new closed parcel at tap$", "لا توجد قطعة جديدة عند الضغط"]);
    PR.unshift(["^No closed parcel at tap$", "لا توجد قطعة مغلقة عند الضغط"]);
    // v270 (Main 08:55): Subtract Areas / Area of Selected / Multiple Parcels prompts, one complete Arabic sentence each
    PR.unshift(["^SUBTRACT \\[2/2\\]: OUTER ([\\d.,]+) m²\\. Tap each parcel to subtract, then FINISH$", "طرح [٢/٢]: القطعة الخارجية $1 م². اضغط كل قطعة لطرحها ثم إنهاء"]);
    PR.unshift(["^SUBTRACT: (\\d+) parcel\\(s\\) removed\\. Tap next or FINISH$", "طرح: تمت إزالة $1 قطعة. اضغط التالية أو إنهاء"]);
    PR.unshift(["^PARCEL (\\d+): ([\\d.,]+) m² \\| ([\\d.,]+) m\\. Tap next parcel or FINISH$", "قطعة $1: $2 م² | $3 م. اضغط القطعة التالية أو إنهاء"]);
    PR.unshift(["^No parcel inside the outer parcel at tap \\(a hole outside it is ignored\\)$", "لا توجد قطعة داخل القطعة الخارجية عند اللمس (الفتحة خارجها تُتجاهل)"]);
    PR.unshift(["^That parcel is not inside the outer parcel \\(a hole outside it is ignored\\)$", "هذه القطعة ليست داخل القطعة الخارجية (الفتحة التي خارجها تُتجاهل)"]);
    PR.unshift(["^No shape at the tap\\. Tap inside a parcel that lies inside the outer one$", "لا يوجد شكل عند اللمس. اضغط داخل قطعة داخل القطعة الخارجية"]);
    PR.unshift(["^No new closed parcel at tap$", "لا توجد قطعة مغلقة جديدة عند اللمس"]);
    PR.unshift(["^No closed boundary found at tap$", "لا يوجد حد مغلق عند اللمس"]);
    PR.unshift(["^Tap the outer parcel first$", "اضغط القطعة الخارجية أولاً"]);
    PR.unshift(["^Select at least one parcel$", "اختر قطعة واحدة على الأقل"]);
    // the command-name prefix ("SUBTRACT [٢/٢]: " / "SUBTRACT: ") is translated by CMDAR first, so the tail needs its own rules
    PR.unshift(["^OUTER ([\\d.,]+) m²\\. Tap each parcel to subtract, then FINISH$", "القطعة الخارجية $1 م². اضغط كل قطعة لطرحها ثم إنهاء"]);
    PR.unshift(["^(\\d+) parcel\\(s\\) removed\\. Tap next or FINISH$", "تمت إزالة $1 قطعة. اضغط التالية أو إنهاء"]);
    PR.unshift(["^(\\d+) m² \\| ([\\d.,]+) m\\. Tap next parcel or FINISH$", "$1 م² | $2 م. اضغط القطعة التالية أو إنهاء"]);
    PR.unshift([" \\| CONVERTED: (.+)$", (m, t) => ' | تم التحويل: ' + arParts(t)]);
    PR.unshift(["\\| NOT IMPORTED: (.+)$", (m, t) => '| غير مستورد: ' + arParts(t)]);
    PR.unshift(["^IMPORT: (\\d+) duplicate point\\(s\\) skipped \\| NOT IMPORTED: (.+)$", (m, n, t) => 'الاستيراد: تم تخطي ' + arDup(n) + ' | غير مستورد: ' + arParts(t)]);
    PR.unshift(["^IMPORT: (\\d+) duplicate point\\(s\\) skipped$", (m, n) => 'الاستيراد: تم تخطي ' + arDup(n)]);
    PR.unshift(["^CHAINAGE: (\\d+) pts\\. Pick next point in order; FINISH shows segment and total distances in metres\\.$", (m, n) => 'التراكمي: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '. اختر النقاط بالترتيب ثم إنهاء لعرض الأطوال والتراكمي بالمتر.']);
    PR.unshift(["^(\\d+) items imported from (.+) \\(not saved yet - tap Save\\)$", (m, n, f) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من ' + f + ' (لم يُحفظ بعد - اضغط حفظ)']);
    PR.unshift(["^NO POINTS FOUND in (.+) - check the format$", "لم يتم العثور على نقاط في $1 - راجع الصيغة"]);
    PR.unshift(["^Shared file could not be received \\((\\d+)\\)$", "تعذر استلام الملف المشارك ($1)"]);
    PR.unshift(["^Shared file could not be opened$", "تعذر فتح الملف المشارك"]);
    // #367: the final OPENED message carries bad/dup/not-imported tails, fully translated
    PR.unshift(["^This file is binary, not text\\. Export it as DXF, CSV or TXT and import that\\.$", "هذا الملف ثنائي وليس نصاً. صدّره كملف DXF أو CSV أو TXT ثم استورده."]);
    PR.unshift(["^DXF IMPORTED: (\\d+) ENTITIES", (m, n) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من الملف']);
    PR.unshift(["^NOTHING IMPORTED from (.+?)(?: \\(refused\\))?(?= \\| |$)", (m, f) => 'لم يتم استيراد شيء من ' + f]);
    PR.unshift([" \\| WARNING: file ends abruptly - imported what was readable", " | تحذير: الملف مقطوع - تم استيراد ما أمكن قراءته"]);
    PR.unshift(["^OPENED (.+): (\\d+) items", (m, nm, n) => 'تم الفتح ' + nm + ': ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')]);
    PR.unshift([" \\| skipped lines: ", ' | الأسطر المتخطاة: ']);
    PR.unshift([" \\| (\\d+) bad line\\(s\\) skipped", (m, n) => ' | غير مقروء: ' + ARN(n, 'صف', 'صفان', 'صفوف')]);
    PR.unshift([" \\| (\\d+) duplicate point\\(s\\) skipped", (m, n) => ' | اتخطى ' + arDup(n)]);
    PR.unshift([" \\| (\\d+) comment line\\(s\\) skipped", (m, n) => ' | تم تخطي ' + ARN(n, 'سطر تعليق', 'سطرَي تعليق', 'أسطر تعليق')]);
    PR.unshift(["tap BASE \\(center\\) point", "اضغط نقطة الأساس (المركز)"]);
    PR.unshift(["Tap near item or ID tag", "اضغط قرب عنصر أو رقم"]);
    PR.unshift(["Pick START point or Snap", "اختر نقطة البداية أو الالتقاط"]);
    PR.unshift(["\\bor Snap\\b", "أو الالتقاط"]);
    PR.unshift(["\\bnear item\\b", "قرب عنصر"]);
    PR.unshift(["distance must be greater than zero", "المسافة لازم تكون أكبر من صفر"]);
    PR.unshift(["DIVIDE: number of parts must be 2 or more", "تقسيم: عدد الأجزاء لازم 2 أو أكتر"]);
    PR.unshift(["AREA: at least 3 points are needed", "مساحة: لازم 3 نقاط على الأقل"]);
    // v274 (Main 12:13): approved full-line translations for the 50 missing prompts. The command name stays
    // English (Main's rule), the sentence after it is Arabic; dynamic tails (file names, errors, layer names) are data.
    // Vetted, so they return before the leftover-Latin guard in SC_arPrompt.
    const arTail = t => String(t || '')
        .replace(/WARNING: coordinates look like UTM (\d+[NS]), drawing is UTM (\d+[NS]) - check before saving/g, (m, a, b) => 'تحذير: الإحداثيات تبدو UTM ' + a + ' والرسم UTM ' + b + ' - راجع قبل الحفظ')
        .replace(/WARNING: file is geographic \(lat\/lon degrees, positions fall in UTM ([^)]+)\) - projected into the drawing zone UTM (\S+)/g, (m, a, b) => 'تحذير: الملف جغرافي (خط طول/عرض) ونقاطه في UTM ' + a + ' - تم إسقاطه على زون الرسم UTM ' + b)
        .replace(/^(\d+) duplicate line\(s\) skipped$/g, (m, n) => 'تم تخطي ' + ARN(n, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة'));
    const tailAr = t => arTail(t)
        .replace(/ \| WARNING: coordinates look like UTM (\d+[NS]), drawing is UTM (\d+[NS]) - check before saving/g, (m, a, b) => ' | تحذير: الإحداثيات تبدو UTM ' + a + ' والرسم UTM ' + b + ' - راجع قبل الحفظ')
        .replace(/ \| WARNING: file is geographic \(lat\/lon degrees, positions fall in UTM ([^)]+)\) - projected into the drawing zone UTM (\S+)/g, (m, a, b) => ' | تحذير: الملف جغرافي (خط طول/عرض) ونقاطه في UTM ' + a + ' - تم إسقاطه على زون الرسم UTM ' + b)
        .replace(/ \| (\d+) duplicate line\(s\) skipped/g, (m, x) => ' | اتخطى ' + ARN(x, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة'))
        .replace(/ \| (\d+) bad line\(s\) skipped/g, (m, x) => ' | غير مقروء: ' + x)
        .replace(/ \| WARNING: file ends abruptly - imported what was readable/g, ' | تحذير: الملف مقطوع - تم استيراد ما أمكن قراءته')
        .replace(/ \| skipped lines: /g, ' | الأسطر المتخطاة: ')
        .replace(/ \| (\d+) duplicate point\(s\) skipped/g, (m, x) => ' | اتخطى ' + arDup(x))
        .replace(/ \| RECORD LINES SKIPPED \(NOT POINTS\): (\d+)/g, (m, x) => ' | أسطر سجلات متخطاة (ليست نقاط): ' + x)
        .replace(/ \| (\d+) comment line\(s\) skipped/g, (m, x) => ' | تم تخطي ' + ARN(x, 'سطر تعليق', 'سطرَي تعليق', 'أسطر تعليق'))
        .replace(/ \| REFUSED (\d+) ROW\(S\): DUPLICATE ID (.+)$/g, (m, x, ids) => ' | مرفوض ' + ARN(x, 'صف', 'صفان', 'صفوف') + ': رقم نقطة مكرر ' + ids)
        .replace(/ \| DUPLICATE IDS: (\d+) \((.+)\)$/g, (m, x, ids) => ' | أرقام مكررة: ' + x + ' (' + ids.replace(/ x(\d+)/g, ' ×$1') + ')')
        .replace(/ \| NOT IMPORTED: (.+)$/g, (m, x) => ' | غير مستورد: ' + arParts(x));
    const PRFULL = [
    /* v3907 (Main 26 Dec 16:53, measured on v3905): the draw / measure / edit path still carried English in the Arabic
       UI - the DONE stamp, the grip-placed line, the two distance starts, both distance results and the "both points"
       inside the Z-missing sentence. Words change; numbers, units and the acronyms (2D, 3D, dE, dN, dZ, Z) stay Latin,
       and English mode is untouched because this table is the Arabic one. */
    [/^DONE: (.+)$/, (m, t) => {
        const s = String(t).trim();
        const MAP = { 'LINE': 'خط', 'CIRCLE': 'دائرة', 'ARC': 'قوس', 'RECTANGLE': 'مستطيل', 'POLYLINE': 'خط متعدد', 'POINT': 'نقطة', 'TEXT': 'نص', 'LEADER': 'سهم توضيح', 'MOVE': 'تحريك', 'COPY': 'نسخ', 'ROTATE': 'تدوير', 'SCALE': 'تحجيم', 'OFFSET': 'إزاحة', 'TRIM': 'قص', 'EXTEND': 'تمديد', 'ERASE': 'حذف', 'DELETE': 'حذف', 'JOIN': 'دمج', 'MIRROR': 'مرايا', 'ARRAY': 'مصفوفة', 'HATCH': 'تهشير', 'DIMENSION': 'بُعد', 'MEASURE': 'قياس', 'DIST': 'مسافة', 'ANGLE': 'زاوية', 'AREA': 'مساحة', 'STRETCH': 'تمديد', 'BREAK': 'قطع', 'EXPLODE': 'تفكيك', 'PASTE': 'لصق' };
        const PAR = { '2-Pts / Snap': 'نقطتان / التقاط', '2-Pts': 'نقطتان', '3-Pts': 'ثلاث نقاط', '3-Pts DMS': 'ثلاث نقاط د/ق/ث', 'Center+R': 'مركز + نصف قطر', 'Center+2Pts': 'مركز + نقطتان', 'Center+Radius': 'مركز + نصف قطر', 'Radius': 'نصف قطر', 'Diameter': 'قطر', 'Undo restores': 'التراجع يستعيد', '2-Pts Dia': 'قطر بنقطتين', 'Pick / E,N,Z': 'اختيار / E,N,Z', 'E,N,Z': 'E,N,Z', 'Parallel': 'موازٍ', 'Pick Points': 'اختيار نقاط', 'Boundary': 'حدود', 'Cumul': 'تراكمي', 'Equal': 'أجزاء متساوية', 'Az & Dist': 'سمت ومسافة', 'Angle & Dist': 'زاوية ومسافة', 'Delta dE,dN': 'فرق dE,dN', 'Offset 2-Pts': 'إزاحة بنقطتين', 'Line Sta/Off': 'خط: مسافة/إزاحة', 'Sta': 'كل مسافة' , 'Arabic / English': 'عربي / إنجليزي' };
        let base = s, par = '';
        const pm = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(s);
        if (pm) { base = pm[1].trim(); par = pm[2].trim(); }
        const head = ((/^[A-Za-z][A-Za-z-]*/.exec(base) || [''])[0]).toUpperCase();
        const ar = MAP[head] || '';
        if (!ar) return m;
        return 'تم: ' + ar + base.slice(head.length) + (par ? ' (' + (PAR[par] || par) + ')' : '');
    }],
    [/[\u200e\u200f\u2066-\u2069]*GRIP[\s\u00a0]+PLACED[\u200e\u200f\u2066-\u2069]*: ([\s\S]*)$/, (m, t) => 'تم تحريك المقبض: ' + String(t).replace(/[\s\u200e\u200f]*\(?Undo restores\)?[\s\u200e\u200f]*$/, '').trim() + ' (التراجع يستعيد)'],
    [/^2D DIST \[1\/2\]: Pick 1st Point$/, 'مسافة أفقية [١/٢]: اختر النقطة الأولى'],
    [/^DIST 2D \[2\/2\]: Pick 2nd point$/, 'مسافة أفقية [٢/٢]: اختر النقطة الثانية'],
    [/^3D DIST \[1\/2\]: Pick 1st Point$/, 'مسافة مائلة [١/٢]: اختر النقطة الأولى'],
    [/^DIST 3D \(SLOPE\) \[2\/2\]: Pick 2nd point$/, 'مسافة مائلة [٢/٢]: اختر النقطة الثانية'],
    [/^DIST 2D \[1\/2\]: Pick 1st point$/, 'مسافة أفقية [١/٢]: اختر النقطة الأولى'],
    [/^DIST 3D \(SLOPE\) \[1\/2\]: Pick 1st point$/, 'مسافة مائلة [١/٢]: اختر النقطة الأولى'],
    [/^DIST 2D = (\S+) (\S+) \| Az (.+?) \| dE (\S+) dN (\S+) (\S+)\. Pick 1st point for the next, or FINISH$/, (m, d, u, az, de, dn, u2) => 'مسافة أفقية = ' + d + ' ' + (u === 'm' ? 'م' : u) + ' | السمت ' + az + ' | فرق شرق ' + de + ' فرق شمال ' + dn + ' ' + (u2 === 'm' ? 'م' : u2) + '. اختر النقطة الأولى للتالي، أو إنهاء'],
    [/^DIST 3D = (\S+) (\S+) \| dZ (\S+) \| slope ([\d.]+)%\. Pick 1st point for the next, or FINISH$/, (m, d, u, dz, sl) => 'مسافة مائلة = ' + d + ' ' + (u === 'm' ? 'م' : u) + ' | فرق المنسوب ' + dz + ' | النسبة ' + sl + '%. اختر النقطة الأولى للتالي، أو إنهاء'],
    [/^DIST 3D: Z is missing at (.+)\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, w, d, u) => 'مسافة مائلة: المنسوب Z غير موجود عند ' + ({ 'both points': 'النقطتين', 'the 1st point': 'النقطة الأولى', 'the 2nd point': 'النقطة الثانية' }[String(w).trim()] || w) + '. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + (u === 'm' ? 'م' : u)],
        [/^AREA (\S+)m² CREATED \(Width=(\S+)m\)$/, (m, a, w) => 'مساحة: تم: مساحة ' + a + ' م² (العرض=' + w + ' م)'],
        [/^AREA: (\d+) pts \(Tap FINISH\)$/, (m, n) => 'AREA: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (اضغط إنهاء)'],
        [/^CHAINAGE: (\d+) pts\. Pick next point in order; FINISH shows segment and total distances in metres\.$/, (m, n) => 'CHAINAGE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '. اختر النقطة التالية بالترتيب؛ إنهاء يعرض مسافات الأجزاء والإجمالي بالمتر.'],
        [/^Command failed: ?(.*)$/, (m, e) => 'فشل الأمر' + (e ? ': ' + e : '')],
        [/^DIST 3D: Z is missing at (.+)\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, w, d, u) => 'مسافة مائلة: المنسوب Z غير موجود عند ' + w + '. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + u],
        [/^DIST: Distance = (\S+), Azimuth = (\S+), Delta X = (\S+), Delta Y = (\S+)  \(display only, nothing saved\)$/, (m, d, az, de, dn) => 'مسافة: المسافة = ' + d + '، زاوية الاتجاه = ' + az + '، فرق X = ' + de + '، فرق Y = ' + dn + ' (للعرض فقط، لا يُحفظ شيء)'],
        [/^DIVIDED INTO (\d+) PARTS$/, (m, n) => 'تم التقسيم إلى ' + ARN(n, 'جزء', 'جزءان', 'أجزاء')],
        [/^DRAFT RESTORED \((\d+) items\) - tap Save to keep it$/, (m, n) => 'تمت استعادة المسودة (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ') - اضغط حفظ للاحتفاظ بها'],
        [/^DXF IMPORTED: (\d+) ENTIT(?:Y|IES) \(units: (.+?)\)( \| .+)?$/, (m, n, u, t) => 'تم استيراد DXF: ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (الوحدات: ' + ({ metres: 'متر', meters: 'متر', millimetres: 'مليمتر', millimeters: 'مليمتر', centimetres: 'سنتيمتر', feet: 'قدم', inches: 'بوصة' }[String(u).toLowerCase()] || u) + ')' + (t ? ' | ' + arTail(String(t).replace(/^ \| /, '')) : '')],
        [/^DXF export failed$/, 'فشل تصدير DXF'],
        [/^PDF export failed$/, 'فشل تصدير PDF'],
        [/^GENERATED (\d+) INTERVAL POINTS$/, (m, n) => 'تم توليد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' على المسافات'],
        [/^GPS \[(.+)\] ±(\S+)m( \(low-accuracy mode: network\/Wi-Fi\))?$/, (m, sy, a, low) => 'GPS [' + sy + '] ±' + a + ' م' + (low ? ' (وضع دقة منخفضة: الشبكة/Wi-Fi)' : '')],
        [/^GRID PLOTTED \((\d+)x(\d+) cells, layer GRIDVOL\)$/, (m, r, c) => 'تم رسم الشبكة (' + r + '×' + c + ' خلية، الطبقة GRIDVOL)'],
        [/^ID: label already exists here \((.+)\)$/, (m, x) => 'رقم: يوجد ليبل في هذا المكان (' + x + ')'],
        [/^IMPORT PREVIEW: tap Import to add (\d+) points?/, (m, n) => 'معاينة الاستيراد: اضغط استيراد لإضافة ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط')],
        [/^JOIN: 1 selected - tap at least one more line \/ polyline$/, 'دمج: تم اختيار 1 - اضغط على خط أو بوليلاين آخر على الأقل'],
        [/^JOIN: 1 selected - tap at least one more, then tap FINISH - continues by itself$/, 'دمج: تم اختيار 1 - اضغط خطًا أو بوليلاين آخر على الأقل، ثم اضغط إنهاء - يكمل من تلقاء نفسه'],
        [/^KML: not exported \(KML has no such geometry\) - (.+)$/, (m, k) => 'KML: لم يُصدَّر (KML لا يدعم هذا النوع) - ' + k],
        [/^NOTHING FOUND IN (.+)$/, (m, x) => 'لا يوجد شيء في ' + x],
        [/^PLOT STOPPED: could not reproject row (.+)$/, (m, r) => 'توقف الرسم: تعذّر إعادة إسقاط الصف ' + r],
        [/^POINT (\S+) ADDED$/, (m, id) => 'نقطة: تمت إضافة النقطة ' + id],
        [/^POINT (\S+) ADDED \(Touch for next\)$/, (m, id) => 'نقطة: تمت إضافة النقطة ' + id + ' (المس للنقطة التالية)'],
        [/^POLYLINE KEPT \((\d+) pts\)$/, (m, n) => 'تم الاحتفاظ بالبوليلاين (' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ')'],
        [/^POLYLINE KEPT\. MODE: PAN & ZOOM$/, 'تم الاحتفاظ بالبوليلاين. الوضع: تحريك وتكبير'],
        [/^MODE: PAN & ZOOM$/, 'الوضع: تحريك وتكبير'],
        [/^POLYLINE: (\d+) pts \(Tap FINISH, or pick the first point to Close\)$/, (m, n) => 'POLYLINE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (اضغط إنهاء، أو اختر النقطة الأولى للإغلاق)'],
        [/^POLYLINE: (\d+) pts - same point ignored$/, (m, n) => 'POLYLINE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' - تم تجاهل نفس النقطة'],
        [/^POLYLINE: last vertex removed, (\d+) pts$/, (m, n) => 'خط متعدد: تم حذف آخر رأس، ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط')],
        [/^QSAVE FAILED: (.+) not saved$/, (m, nm) => 'فشل الحفظ السريع: ' + nm + ' لم يُحفظ'],
        /* v3904 (Main 26 Dec, measured on v3903: 7 save/restore/export lines still carried English in the Arabic UI). */
        [/^QSAVE: (.+) saved at (\d{1,2}:\d{2}:\d{2})$/, (m, nm, tt) => 'حفظ: ' + nm + ' تم الحفظ في ' + tt],
        [/^DRAFT RESTORED \((\d+) items?\)( - tap Save to keep it)?$/, (m, n, rest) => 'تمت استعادة المسودة (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')' + (rest ? ' - اضغط حفظ للإبقاء عليها' : '')],
        [/^EXPORTED: (.+)$/, (m, f) => 'تم التصدير: ' + f],
        [/^IMPORT: (.+)$/, (m, x) => 'الاستيراد: ' + tailAr(String(x).replace(/^(\d+) duplicate line\(s\) skipped$/, (mm, n) => 'تم تخطي ' + ARN(n, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة'))/* v3954 (Main 27 Dec 03:20): the same sentence for points was missing here, so the line came out half Arabic - "الاستيراد: 4 duplicate point(s) skipped" (measured on v3953). The words are the ones this file already uses for the same count two rules below (arDup: تم تخطي 4 نقاط مكررة); nothing new is written, and the number keeps its own digits. */.replace(/^(\d+) duplicate point\(s\) skipped/, (mm, n) => 'تم تخطي ' + arDup(n)).replace(/(\d+) items?/g, (mm, nn) => ARN(nn, 'عنصر', 'عنصران', 'عناصر')))],
        [/^IMPORTED (\d+) POINTS? (\(([^)]*)\))$/, (m, n, tail, inner) => 'تم استيراد ' + n + ' نقطة (' + (({ table: 'جدول', FILE: 'ملف', file: 'ملف', TABLE: 'جدول', 'OCR, reviewed': 'OCR، مراجَع' })[String(inner).trim()] || inner) + ')'],
        [/^IMPORTED (\d+) POINTS? - REFUSED \(([^)]*)\)$/, (m, n, x) => 'تم استيراد ' + n + ' نقطة - مرفوض (' + ({ 'no valid lines': 'لا أسطر صالحة' }[x] || x) + ')'],
        [/^IMPORTED (\d+) ITEMS (\(([^)]*)\))$/, (m, n, tail, inner) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (' + (({ table: 'جدول', FILE: 'ملف', file: 'ملف', TABLE: 'جدول', 'OCR, reviewed': 'OCR، مراجَع' })[String(inner).trim()] || inner) + ')'],
        [/^RECOVERED (\d+) item\(s\) from the recovery slot - save the board when ready$/, (m, n) => 'تمت الاستعادة: ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من نسخة الطوارئ - احفظ اللوحة عندما تجهز'],
        [/^RECOVERY RESTORED \((\d+) items\) - not saved yet, tap Save$/, (m, n) => 'تمت استعادة نسخة الطوارئ (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ') - لم تُحفظ بعد، اضغط حفظ'],
        [/^LAST PROJECT RESTORED \((\d+) items\)$/, (m, n) => 'تمت استعادة آخر مشروع (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^SAVED COPY: Download > (.+)$/, (m, f) => 'تم حفظ نسخة: التنزيلات > ' + f],
        [/^SELECT SIMILAR: (\d+) items selected$/, (m, n) => 'اختيار المماثل: تم اختيار ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')],
        [/^SELECTED \(hold\): (.+) \((\d+) selected\)$/, (m, x, n) => 'تم الاختيار (ضغط مطوّل): ' + x + ' (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^SELECTED: (.+) \((\d+) selected\)$/, (m, x, n) => 'تم الاختيار: ' + x + ' (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^DESELECTED: (.+) \((\d+) selected\)$/, (m, x, n) => 'أُلغي التحديد: ' + x + ' (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^SELECTED: (\d+) items$/, (m, n) => 'تم اختيار ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')],
        [/^SELECTED$/, 'تم الاختيار'],
        [/^STAKED (\S+) \(Along=(\S+)m, Off=(\S+)m\)$/, (m, id, a, o) => 'توقيع: تم توقيع ' + id + ' (على الخط=' + a + ' م، الإزاحة=' + o + ' م)'],
        [/^STAKED (\S+)$/, (m, id) => 'توقيع: تم توقيع ' + id],
        [/^TRAVERSE PLOTTED \((\d+) points, layer TRAVERSE\)$/, (m, n) => 'تم رسم المضلع (' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '، الطبقة TRAVERSE)'],
        [/^UNDO: last point removed \((\d+) kept\)\. Pick the next point\.$/, (m, n) => 'تراجع: تم حذف آخر نقطة (' + n + ' متبقية). اختر النقطة التالية.'],
        [/^ZIP: NO SHAPEFILE \(\.shp\) INSIDE$/, 'ZIP: لا يوجد ملف Shapefile (.shp) بالداخل'],
        [/^✖ Saved data of (.+) not found$/, (m, nm) => '✖ بيانات الحفظ الخاصة بـ ' + nm + ' غير موجودة'],
        [/^CENTERED ON YOU \[(.+)\] ±(\S+)m( - FAR FROM DRAWING, check active zone)?$/, (m, sy, a, f) => 'تم التمركز عليك [' + sy + '] ±' + a + ' م' + (f ? ' - بعيد عن الرسم، تحقق من النطاق النشط' : '')],
        // v274: import/open result lines - file names, ids and error text are data and stay as typed
        [/^NO POINTS FOUND in (.+) - check the format$/, (m, f) => 'لا توجد نقاط في ' + f + ' - راجع الصيغة'],
        [/^WAITING: (.+) - tap Import in the dialog to continue, or Cancel$/, (m, f) => 'بانتظارك: ' + f + ' - اضغط استيراد في النافذة للمتابعة أو إلغاء'],
        [/^Unknown command: ?(.*)$/, (m, c) => 'أمر غير معروف' + (c ? ': ' + c : '')],
        [/^IMPORT: (?:(\d+) duplicate point\(s\) skipped)?(?: ?\| )?(?:(\d+) duplicate line\(s\) skipped)?(?: \| NOT IMPORTED: (.+))?$/, (m, n, l, t) => 'الاستيراد: ' + [n ? 'تم تخطي ' + arDup(n) : '', l ? 'تم تخطي ' + ARN(l, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة') : '', t ? 'غير مستورد: ' + arParts(t) : ''].filter(Boolean).join(' | ')],
        [/^NOTHING IMPORTED from (.+?)( \(refused\))?$/, (m, f, r) => 'لم يتم استيراد شيء من ' + f + (r ? ' (مرفوض)' : '')],
        [/^(\d+) items imported from (.+) \(not saved yet - tap Save\)$/, (m, n, f) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من ' + f + ' (لم يُحفظ بعد - اضغط حفظ)'],
        [/^OPENED (.+): (\d+) items(.*)$/, (m, nm, n, t) => 'تم الفتح ' + nm + ': ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + tailAr(t)],
        [/^POINT: Touch & drag crosshair \(Auto-Snap ON\)$/, 'نقطة: المس واسحب علامة التقاطع (الالتقاط التلقائي مفعّل)'],
        [/^GSI: observations \(Hz\/V\/Distance\) or unsupported word layout - nothing imported$/, 'GSI: الملف مشاهدات (زوايا/مسافات) أو كلمات غير مدعومة - لم يُستورد شيء'],
        [/^COLUMN CHECK: cannot fix the column order - nothing imported \(add a header row: ID, E, N, Z, Code\)$/, 'فحص الأعمدة: تعذّر تحديد ترتيب الأعمدة - لم يُستورد شيء (أضف سطر عناوين: ID, E, N, Z, Code)'],
    ];
    const PRX = PR.map(x => [/^[A-Z][A-Z0-9 ()\/-]*$/.test(x[0]) ? new RegExp('\\b' + x[0] + '\\b', 'gi') : new RegExp(x[0], 'gi'), x[1]]);
    Object.assign(AR, {"Text Along Line (2-Pts)": "نص على خط (نقطتان)", "Text Style (font / height)": "نمط النص (الخط / الارتفاع)", "Pan / Move View": "تحريك العرض", "Toggle Labels": "إظهار/إخفاء التسميات"});
    // v281 (Main): ONE table for every user-visible string. key = the English text, value = {en, ar}.
    // Every key carries both languages; a key with no Arabic is a missing translation, not an English-only screen.
    Object.assign(AR, {"SNAP OFF": "الالتقاط مقفول", "SNAP ON": "الالتقاط شغال", "ORTHO": "متعامد", "ORTHO ON": "متعامد مفعّل"});
    // v283 (Main 01:54): the 15 English-only strings from the format review, as table keys (English + Arabic)
    Object.assign(AR, {
        "+ NEW DRAWING": "\u002b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629",
        "Offset X from point (px)": "\u0625\u0632\u0627\u062d\u0629 \u0633 \u0645\u0646 \u0627\u0644\u0646\u0642\u0637\u0629 (\u2066px\u2069)",
        "Offset Y from point (px)": "\u0625\u0632\u0627\u062d\u0629 \u0635 \u0645\u0646 \u0627\u0644\u0646\u0642\u0637\u0629 (\u2066px\u2069)",
        "Bold text": "\u0646\u0635 \u0639\u0631\u064a\u0636",
        "Save setup": "\u062d\u0641\u0638 \u0627\u0644\u0625\u0639\u062f\u0627\u062f",
        "Load setup": "\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0625\u0639\u062f\u0627\u062f",
        "No help text for this screen.": "\u0644\u0627 \u064a\u0648\u062c\u062f \u0646\u0635 \u0645\u0633\u0627\u0639\u062f\u0629 \u0644\u0647\u0630\u0647 \u0627\u0644\u0634\u0627\u0634\u0629.",
        "Paste data or choose a file": "\u0627\u0644\u0635\u0642 \u0628\u064a\u0627\u0646\u0627\u062a \u0623\u0648 \u0627\u062e\u062a\u0631 \u0645\u0644\u0641\u064b\u0627",
        "Pick point 1 on screen": "\u0627\u0644\u062a\u0642\u0637 \u0627\u0644\u0646\u0642\u0637\u0629 1 \u0645\u0646 \u0627\u0644\u0634\u0627\u0634\u0629",
        "Pick point 2 on screen": "\u0627\u0644\u062a\u0642\u0637 \u0627\u0644\u0646\u0642\u0637\u0629 2 \u0645\u0646 \u0627\u0644\u0634\u0627\u0634\u0629",
        "Pick base on screen": "\u0627\u0644\u062a\u0642\u0637 \u0627\u0644\u0623\u0633\u0627\u0633 \u0645\u0646 \u0627\u0644\u0634\u0627\u0634\u0629",
        "Name exists": "\u0627\u0644\u0627\u0633\u0645 \u0645\u0648\u062c\u0648\u062f"
    });
    const TBL = Object.create(null);
    const tblPut = (en, ar) => { const k = String(en == null ? '' : en).trim(); if (!k) return; const a = String(ar == null ? '' : ar).trim(); const c = TBL[k]; if (!c) TBL[k] = { en: k, ar: a }; else if (!c.ar && a) c.ar = a; };
    Object.keys(AR).forEach(k => tblPut(k, AR[k]));
    window.SC_TBL = TBL; window.SC_TBL_put = tblPut;
    window.SC_tblMissing = function () { const m = []; Object.keys(TBL).forEach(k => { if (!TBL[k].ar) m.push(k); }); return m; };
    window.SC_arLabel = function (t) { t = String(t || '').trim(); return (window.SC_TBL && window.SC_TBL[t] && window.SC_TBL[t].ar) || AR[t] || AR[t.replace(/\s*\(.*$/, '')] || AR[t.replace(/\.\.\.$/, '')] || (window.SC_arExtra && window.SC_arExtra[t]) || ''; };
    // v266 (Main 08:04): a prompt must come out in ONE language. The patterns below translate the tail of a
    // prompt, which left "MOVE [2/3]: حدّد نقطة الأساس (التقاط)". The command name and its step marker are
    // translated here first, so the whole line is Arabic.
    const CMDARX = {"LEADER": "سهم توضيح", "TEXT-LINE": "نص على خط", "CHAINAGE": "التراكمي", "ANGLE": "زاوية", "PERP DIST": "مسافة عمودية", "INTERVAL": "إزاحة بفترات", "DIVIDE": "تقسيم", "INTERSECT": "تقاطع", "PICK POINT": "اختر نقطة", "LIST": "قائمة", "OSNAP": "الالتقاط", "REPEAT": "تكرار", "QSAVE": "حفظ", "SAVE AS": "حفظ باسم", "IMPORT PREVIEW": "معاينة الاستيراد", "IMPORT REFUSED": "تم رفض الاستيراد", "CUSTOM ZONE ADDED": "تمت إضافة نطاق مخصص", "SHAPEFILE IMPORT ERROR": "خطأ استيراد ملف SHP", "COMMAND": "أمر", "Command failed": "فشل الأمر", "Unknown command": "أمر غير معروف", "DESELECTED": "أُلغي التحديد", "CLEARED": "تم المسح", "PICK": "اختيار"};
    Object.assign(CMDARX, {"PLOT STOPPED": "توقف الرسم", "SELECT": "تحديد", "IMPORT": "استيراد", "KEYPAD": "لوحة الأرقام", "LAYOUT": "التخطيط", "DIMALIGNED": "بُعد مائل", "DROP-PT": "إسقاط نقطة", "STA/OFF": "محطة/إزاحة", "Z-INTERP": "استيفاء المنسوب", "ROT-RECT": "مستطيل مائل", "CIRCLE-DIA": "دائرة بالقطر", "SO-ANG": "توقيع (زاوية ومسافة)", "SO-OFF": "توقيع (إزاحة بنقطتين)", "SO-LINE": "توقيع (محطة وإزاحة)", "TRAVERSE": "مضلع", "POLYLINE": "خط متعدد", "GRID": "شبكة", "LICENSE ACTIVE": "الترخيص مفعّل", "NEW DRAWING": "رسم جديد", "OPENED FILE": "تم فتح ملف", "SAVED COPY": "نسخة محفوظة", "SHARE FAILED": "فشل المشاركة", "SAVE FAILED": "فشل الحفظ", "HOT GRIP": "مقبض نشط", "GRIP DRAG": "سحب المقبض", "GRIP EDIT DONE": "تم تعديل المقبض", "GRIP PLACED": "تم وضع المقبض", "ADJUST POINT": "تعديل النقطة", "RECOVERED": "تم الاسترجاع", "RECOVERY RESTORED": "تم استرجاع الحفظ", "DRAFT RESTORED": "تم استرجاع المسودة", "DONE": "تم", "ZONE": "النطاق", "ID": "رقم", "LANGUAGE": "اللغة", "SELECTED": "محدد", "SAVING...": "جارٍ الحفظ...", "COLUMN CHECK": "فحص الأعمدة", "NOT IMPORTED": "لم يتم الاستيراد", "NOTHING FOUND IN": "لا يوجد شيء في", "NO POINTS FOUND in": "لا توجد نقاط في", "OPENING": "جاري الفتح", "SAVED TO DOWNLOADS": "تم الحفظ في التنزيلات", "UNDO": "تراجع", "SUBTRACT": "طرح", "GPS CONVERSION FAILED": "فشل تحويل الموقع", "GPS PERMISSION DENIED": "تم رفض إذن الموقع", "GPS UNAVAILABLE": "الموقع غير متاح", "WAITING FOR GPS FIX...": "انتظار إحداثيات الموقع...", "OFFLINE GPS STOPPED": "تم إيقاف الموقع بدون إنترنت", "OFFLINE GPS": "الموقع بدون إنترنت", "GPS": "GPS", "AREA-OFF": "إزاحة مساحة", "Z-INTERP ": "استيفاء المنسوب", "OCR FAILED": "فشل قراءة الصورة", "OCR IMPORT CANCELLED": "أُلغي استيراد الصورة"});
    const CMDAR = { MOVE: 'تحريك', SCALE: 'تحجيم', ROTATE: 'تدوير', COPY: 'نسخ', MIRROR: 'انعكاس', TRIM: 'قص', EXTEND: 'تمديد', OFFSET: 'إزاحة', DELETE: 'حذف', ERASE: 'حذف', LINE: 'خط', PLINE: 'خط متعدد', CIRCLE: 'دائرة', ARC: 'قوس', RECT: 'مستطيل', TEXT: 'نص', JOIN: 'دمج', DIST: 'مسافة', AREA: 'مساحة', STAKE: 'توقيع', PAN: 'تحريك العرض', 'ID POINT': 'إحداثي', MODIFY: 'تعديل' };
    // v274 (Main 14:11): Settings drawer sentences, full Arabic (فصحى); technical terms stay English
    Object.assign(AR, {"One tap loads a whole configuration. Save your own with SAVE CURRENT.": "لمسة واحدة تحمّل إعدادًا كاملًا. احفظ إعدادك الخاص بزر SAVE CURRENT.", "Applies live on the canvas. Brightness/contrast help in direct sun.": "يُطبَّق مباشرةً على لوحة الرسم. السطوع والتباين يفيدان تحت أشعة الشمس المباشرة.", "Default: a menu closes after you pick a command. Pin any menu with its \uD83D\uDCCC button, or switch keep-open ON here.": "الافتراضي: تُغلق القائمة بعد اختيار أمر. ثبّت أي قائمة بزر \uD83D\uDCCC الخاص بها، أو فعّل keep-open من هنا.", "Ask me to save every": "تذكير بالحفظ كل", "Nothing is saved without your tap. Emergency copy goes to a separate recovery slot only.": "لا يُحفظ شيء دون لمسك. تذهب النسخة الطارئة إلى خانة استرداد منفصلة فقط.", "No project saved on this device yet.": "لا يوجد مشروع محفوظ على هذا الجهاز بعد.", "Starts every board command and reports green / red. It checks that each command responds without an error. Numbers are checked by separate hard-number tests.": "يشغّل كل أمر في اللوحة ويعرض النتيجة بالأخضر / الأحمر. يتحقق من أن كل أمر يستجيب دون خطأ. الأرقام تُفحص باختبارات أرقام صلبة منفصلة."});
    // v274: Settings drawer labels (فصحى, technical terms stay English); only keys the dictionary does not have yet
    { const D = {"Presets": "إعدادات جاهزة", "\u2699\uFE0F SETTINGS": "إعدادات", "SAVE CURRENT AS PRESET": "حفظ الحالي كإعداد جاهز", "Display & Screen": "العرض والشاشة", "Interface Layout": "تخطيط الواجهة", "Side Rail": "الشريط الجانبي", "Folder Sheet": "ورقة المجلدات", "Classic Tabs": "تبويبات كلاسيكية", "Menus": "القوائم", "Auto-close after command": "إغلاق تلقائي بعد الأمر", "Keep menus open": "إبقاء القوائم مفتوحة", "Save & Data": "الحفظ والبيانات", "Reset To App Defaults": "إعادة الضبط إلى افتراضيات التطبيق", "Self-Test": "الاختبار الذاتي", "Run Self-Test": "تشغيل الاختبار الذاتي", "Canvas Background": "خلفية لوحة الرسم", "Text & Labels": "النصوص والتسميات", "Grid": "شبكية"}; Object.keys(D).forEach(k => { if (!AR[k]) AR[k] = D[k]; }); }
    const ARP = {"Pick 1st Point": "اختر النقطة الأولى","Pick 2nd Point": "اختر النقطة الثانية","Pick 1st Diameter Pt": "اختر نقطة القطر الأولى","Pick 2nd Diameter Pt": "اختر نقطة القطر الثانية","Pick 1st Known Z Pt": "اختر النقطة الأولى بمنسوب معلوم","Pick 2nd Known Z Point": "اختر النقطة الثانية بمنسوب معلوم","Pick 1st Leg Point": "اختر نقطة الضلع الأولى","Pick End Leg Point": "اختر نقطة نهاية الضلع","Pick 1st corner": "اختر الركن الأول","Pick OPPOSITE corner": "اختر الركن المقابل","Pick 2nd extension line origin": "اختر أصل خط الامتداد الثاني","Pick Arrow Tip Point": "اختر نقطة رأس السهم","Pick Backsight Point": "اختر نقطة الإسناد الخلفي","Pick Base End": "اختر نهاية خط الأساس","Pick Base Start": "اختر بداية خط الأساس","Pick Base Point (Snap)": "اختر نقطة الأساس (التقاط)","Pick CENTER point": "اختر نقطة المركز","Pick DIRECTION point": "اختر نقطة الاتجاه","Pick Direction Point P2": "اختر نقطة الاتجاه الثانية","Pick Destination Point (Snap)": "اختر نقطة الهدف (التقاط)","Pick END point or Snap": "اختر نقطة النهاية أو الالتقاط","Pick End Point": "اختر نقطة النهاية","Pick Line 1 End": "اختر نهاية الخط الأول","Pick Line 1 Start": "اختر بداية الخط الأول","Pick Line 2 End": "اختر نهاية الخط الثاني","Pick Line 2 Start": "اختر بداية الخط الثاني","Pick Line End": "اختر نهاية الخط","Pick Line Start": "اختر بداية الخط","Pick Mid Point on Arc": "اختر نقطة منتصف القوس","Pick Point to Project": "اختر النقطة المراد إسقاطها","Pick RADIUS point": "اختر نقطة نصف القطر","Pick Reference P1": "اختر النقطة المرجعية الأولى","Pick START point or Snap": "اختر نقطة البداية أو الالتقاط","Pick Start Point": "اختر نقطة البداية","Pick Station Point": "اختر نقطة المحطة","Pick Target Point": "اختر النقطة الهدف","Pick Text Location": "اختر مكان النص","Pick Vertex (Corner)": "اختر الرأس (الزاوية)","Pick Width Point": "اختر نقطة العرض","Pick corners then tap FINISH": "اختر الأركان ثم اضغط إنهاء","Pick points then tap FINISH": "اختر النقاط ثم اضغط إنهاء","Pick points on screen (default).": "اختر النقاط من الشاشة (الافتراضي).","Pick position on screen": "اختر الموضع على الشاشة","Pick start of text baseline": "اختر بداية سطر النص","Pick the dimension line location (tap on the side you want)": "اختر موضع خط البُعد (اضغط على الجهة المطلوبة)","Pick is not available here": "الاختيار غير متاح هنا","Tap closer to a Line": "اضغط أقرب للخط","Tap closer to a Point": "اضغط أقرب للنقطة","Tap closer to an item": "اضغط أقرب للعنصر","Tap closer to an object": "اضغط أقرب للعنصر","Tap closer to Base Line": "اضغط أقرب لخط الأساس","Tap near Line to stake": "اضغط قرب الخط للتوقيع","Tap near Reference Line": "اضغط قرب الخط المرجعي","Tap near a Line to offset": "اضغط قرب الخط للإزاحة","Tap near a Point to edit": "اضغط قرب النقطة للتعديل","Tap near end of a Line": "اضغط قرب نهاية الخط","Tap near item or ID tag": "اضغط قرب العنصر أو رقم النقطة","Tap near item to move": "اضغط قرب العنصر للنقل","Tap near line end to extend": "اضغط قرب نهاية الخط للتمديد","Tap on a Line to trim": "اضغط على الخط للقص","Tap line segment part to trim": "اضغط على الجزء المراد قصه من الخط","Tap Base Line": "اضغط خط الأساس","Tap Line to divide": "اضغط الخط المراد تقسيمه","Tap an existing POINT on the drawing": "اضغط على نقطة موجودة في الرسم","Tap closed Polygon or Circle": "اضغط مضلعاً مغلقاً أو دائرة","Tap items on screen": "اضغط العناصر على الشاشة","Tap the outer parcel first": "اضغط القطعة الخارجية أولاً","tap the SIDE to offset to": "اضغط الجهة المطلوب الإزاحة إليها","tap DESTINATION point": "اضغط نقطة الهدف","tap DESTINATION (Esc / Finish to end)": "اضغط نقطة الهدف (إنهاء لإنهاء الأمر)","tap 2ND mirror-line point": "اضغط النقطة الثانية لخط الانعكاس","tap NEW length point": "اضغط نقطة الطول الجديدة","tap NEW direction point": "اضغط نقطة الاتجاه الجديدة","tap REFERENCE length point": "اضغط نقطة الطول المرجعية","tap REFERENCE direction point": "اضغط نقطة الاتجاه المرجعية","tap on screen / اختر نقطة من الشاشة": "اختر نقطة من الشاشة","distance must be greater than zero": "المسافة لازم تكون أكبر من صفر","distance too large for this shape": "المسافة أكبر من حجم الشكل","same point ignored (radius 0), pick a different RADIUS point": "نفس النقطة تم تجاهلها (نصف القطر صفر)، اختر نقطة نصف قطر أخرى","same point ignored, pick a different 2nd point": "نفس النقطة تم تجاهلها، اختر نقطة ثانية مختلفة","same point ignored, pick a different END point": "نفس النقطة تم تجاهلها، اختر نقطة نهاية مختلفة","same point ignored, pick a different OPPOSITE corner": "نفس النقطة تم تجاهلها، اختر ركناً مقابلاً مختلفاً","the two points are the same, pick the 2nd point again": "النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى","select objects first": "اختر العناصر أولاً","select 2 or more lines / open polylines": "اختر خطين أو أكثر / خطوطاً متعددة مفتوحة","Select something first": "اختر شيئاً أولاً","Select an element first": "اختر عنصراً أولاً","Select at least one item first": "اختر عنصراً واحداً على الأقل أولاً","Select at least one parcel": "اختر قطعة واحدة على الأقل","Select a text first (Text Size applies to text objects)": "اختر نصاً أولاً (حجم النص يخص عناصر النص)","Select items first (tap or drag a window), then the command": "اختر العناصر أولاً (لمس أو سحب نافذة) ثم الأمر","selection is on hidden layers": "التحديد على طبقات مخفية","nothing at tap (drag a window for many)": "لا يوجد شيء عند اللمس (اسحب نافذة لعدة عناصر)","drag to move the view. Tap an item to select it.": "اسحب لتحريك العرض. اضغط عنصراً لتحديده.","drag it, or tap the new position": "اسحبه أو اضغط الموضع الجديد","drag, release to keep": "اسحب وأفلت للتثبيت","move, release to place (Undo restores)": "حرّك وأفلت للوضع (التراجع يعيد)","enter both numbers": "أدخل الرقمين","choose snap modes": "اختر أوضاع الالتقاط","choose the column order": "اختر ترتيب الأعمدة","check the active zone": "تحقق من النطاق النشط","the drawing zone is not set, nothing plotted": "نطاق الرسم غير محدد، لم يُرسم شيء","the saved data of this drawing was not found on this device": "بيانات هذا الرسم المحفوظة غير موجودة على هذا الجهاز","turn on Location on the phone": "شغّل الموقع في الهاتف","allow Location for this app in phone settings": "اسمح بالموقع لهذا التطبيق من إعدادات الهاتف","permission DENIED.": "تم رفض الإذن.","permission OK, searching for satellites (stay in open sky)...": "الإذن مقبول، جاري البحث عن أقمار (ابقَ في السماء المفتوحة)...","permission OK but NO FIX after 20 s. Turn on phone Location (High accuracy) and go to open sky.": "الإذن مقبول لكن لا إحداثيات بعد 20 ثانية. شغّل موقع الهاتف (دقة عالية) واذهب لمكان مفتوح.","still trying... go to open sky": "ما زال يحاول... اذهب لمكان مفتوح","no answer after 20 s. You did not allow location, or the browser blocks it here.": "لا رد بعد 20 ثانية. لم تسمح بالموقع أو المتصفح يمنعه هنا.","tap ALLOW on the browser location question.": "اضغط سماح على سؤال الموقع في المتصفح.","GPS NOT SUPPORTED ON THIS DEVICE": "الـالموقع غير مدعوم على هذا الجهاز","ACQUIRING OFFLINE SATELLITES...": "جاري التقاط أقمار بدون إنترنت...","WAITING FOR GPS FIX... (check Location permission)": "انتظار إحداثيات الموقع... (تحقق من إذن الموقع)","OFFLINE GPS STOPPED": "تم إيقاف الموقع بدون إنترنت","CANCELLED": "أُلغي","GRIP CANCELLED": "أُلغي المقبض","IMPORT CANCELLED": "أُلغي الاستيراد","REPEAT STOPPED": "تم إيقاف التكرار","NO PREVIOUS COMMAND": "لا يوجد أمر سابق","Command cancelled. Nothing was changed.": "تم إلغاء الأمر. لم يتغير شيء.","3-PT ARC CREATED": "تم: قوس (3 نقاط)","RECTANGLE CREATED": "تم: مستطيل","ROTATED RECTANGLE CREATED": "تم: مستطيل مائل","LEADER ADDED": "تمت إضافة سهم التوضيح","LINE CREATED. Choose LINE again for the next line": "تم: خط. اختر خطاً مرة أخرى للخط التالي","LINE EXTENDED": "تم تمديد الخط","LINE TRIMMED": "تم: قص","ITEM DELETED": "تم حذف العنصر","ID POINT TAG DELETED": "تم حذف رقم النقطة","ID PINNED (Use EDIT -> Delete to remove)": "تم تثبيت الرقم (استخدم حذف من تعديل لإزالته)","POLYLINE CLOSED": "تم إغلاق الخط المتعدد","POLYLINE SAVED": "تم حفظ الخط المتعدد","POINT STYLE APPLIED": "تم تطبيق نمط النقطة","POINT STYLE SAVED": "تم حفظ نمط النقطة","TEXT ADDED": "تمت إضافة النص","TEXT ADDED ALONG LINE": "تمت إضافة نص على الخط","TEXT STYLE SAVED": "تم حفظ نمط النص","PROJECT LOADED": "تم تحميل المشروع","PROJECT SAVED TO DEVICE": "تم حفظ المشروع على الجهاز","NEW PROJECT": "مشروع جديد","UNDO DONE": "تم التراجع","REDO DONE": "تمت الإعادة","SELECTION CLEARED": "تم مسح التحديد","READOUT CLEARED": "تم مسح القراءة","REPORT COPIED": "تم نسخ التقرير","RESULT COPIED": "تم نسخ النتيجة","Copied": "تم النسخ","Copy blocked: send a screenshot instead": "النسخ ممنوع: أرسل لقطة شاشة بدلاً منه","Choose a screenshot or photo of a point table": "اختر لقطة شاشة أو صورة لجدول النقاط","No item found at tap": "لا يوجد عنصر عند اللمس","No point found at tap": "لا يوجد نقطة عند اللمس","No boundary in path": "لا يوجد حد في المسار","No closed boundary found at tap": "لا يوجد حد مغلق عند اللمس","No closed parcel at tap": "لا توجد قطعة مغلقة عند اللمس","No intersecting line found": "لا يوجد خط متقاطع","No ID labels": "لا توجد أرقام نقاط","Nothing to export (this scope/format)": "لا يوجد ما يُصدَّر (هذا النطاق/الصيغة)","Lines are parallel (No intersection)": "الخطوط متوازية (لا تقاطع)","Invalid Arc (Collinear points)": "قوس غير صالح (نقاط على استقامة واحدة)","JSON PARSE ERROR": "خطأ في قراءة JSON","NO RECOGNIZED CONTENT": "لا يوجد محتوى معروف","NO SHAPEFILE (.shp) INSIDE": "لا يوجد ملف ‎.shp‎ داخل الملف","PASTE TEXT OR CHOOSE A FILE FIRST": "الصق نصاً أو اختر ملفاً أولاً","Need at least 2 sections (Station Area)": "مطلوب مقطعين على الأقل (مساحة المحطة)","Need at least 3 corners (E N per line)": "مطلوب 3 أركان على الأقل (شرقي شمالي في كل سطر)","Point size must be more than 0": "حجم النقطة لازم يكون أكبر من صفر","Text height must be more than 0": "ارتفاع النص لازم يكون أكبر من صفر","Text height must be a number greater than 0": "ارتفاع النص لازم يكون رقم أكبر من صفر","Type the text first": "اكتب النص أولاً","This is the last open drawing": "هذا آخر رسم مفتوح","Touch & drag crosshair (Auto-Snap ON)": "المس واسحب علامة التقاطع (الالتقاط التلقائي مفعّل)","YOUR DEFAULTS SAVED ON THIS DEVICE": "تم حفظ افتراضياتك على هذا الجهاز","Move the cursor in the direction first, then type the distance.": "حرّك المؤشر في الاتجاه أولاً ثم اكتب المسافة.","pick a first point before Dist+Az": "اختر نقطة أولى قبل المسافة وزاوية الاتجاه","pick a first point before dE/dN": "اختر نقطة أولى قبل فرق X و Y","new length is zero, cancelled": "الطول الجديد صفر، تم الإلغاء","reference length is zero, cancelled": "الطول المرجعي صفر، تم الإلغاء","nothing added": "لم يُضف شيء","moved": "تم النقل","non-finite coordinate": "إحداثي غير صالح","SAVE FAILED (storage full?)": "فشل الحفظ (المساحة ممتلئة؟)","Tap on screen": "اضغط على الشاشة","No closed shape (Polygon, Rectangle, Circle) in the selection": "لا يوجد شكل مغلق (مضلع، مستطيل، دائرة) في التحديد","No closed shapes on the board (Polygon, Rectangle, Circle)": "لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)","No parcel inside the outer parcel at tap (a hole outside it is ignored)": "لا توجد قطعة داخل القطعة الخارجية عند اللمس (الفتحة خارجها تُتجاهل)","That parcel is not inside the outer parcel (a hole outside it is ignored)": "هذه القطعة ليست داخل القطعة الخارجية (الفتحة التي خارجها تُتجاهل)","No shape at the tap. Tap inside a parcel that lies inside the outer one": "لا يوجد شكل عند اللمس. اضغط داخل قطعة داخل القطعة الخارجية"};
    Object.keys(CMDARX).forEach(k => { CMDAR[k] = CMDARX[k]; });
    window.SC_arCmd = function (t) { t = String(t || '').trim().toUpperCase(); return CMDAR[t] || ''; };
    /* v3632 (Main 23:36): a sentence that names its command ("SELECT: drag RIGHT = WINDOW … Tap = pick.") has a map entry that
       spells the whole line out, but the command prefix was stripped before the patterns ran, so that entry could never match
       the tail; the half-translated line then failed the leftover-Latin guard and the Arabic UI showed the English line. The
       whole sentence is tried against the patterns first, and a result is taken only when no Latin word is left in it. */
    const PR_ACR = /\b(GPS|DXF|JSON|ZIP|PDF|CSV|TXT|KML|GPX|SDR|GSI|XML|SCAD|UTM|OCR|DWG|APK|P1|P2|P3|ID|3D|2D|DMS)\b/g;
    const PR_ok = function (s) { return !/(^|[^A-Za-z])[A-Za-z]{2,}([^A-Za-z]|$)/.test(String(s).replace(/\[[^\]]*\]/g, '').replace(PR_ACR, ' ')); };
    window.SC_arPrompt = function (t) {
        t = String(t || '').trim(); if (!t || /[\u0600-\u06FF]/.test(t)) return '';
        for (let fi = 0; fi < PRFULL.length; fi++) { const fm = PRFULL[fi][0].exec(t); if (fm) { const fv = (typeof PRFULL[fi][1] === 'function') ? PRFULL[fi][1].apply(null, fm) : PRFULL[fi][1]; if (fv) return fv; } }
        let o = t, hit = 0, pre = '';
        { const m = o.match(/^([A-Z][A-Z0-9 \/\-]{1,22}?)\s*(\[[^\]]*\])?\s*:\s*/); if (m && CMDAR[m[1].trim()]) { pre = CMDAR[m[1].trim()] + (m[2] ? ' ' + m[2] : '') + ': '; o = o.slice(m[0].length); hit++; } }
        { const k = o.trim(); if (ARP[k]) { o = ARP[k]; hit++; } else { for (let i = 0; i < PRX.length; i++) { const r = PRX[i][0]; r.lastIndex = 0; if (r.test(o)) { r.lastIndex = 0; o = o.replace(r, PRX[i][1]); hit++; } } } }
        // v266: never hand back a half-translated line - if Latin words are left, show the English alone
        const ACR = /\b(GPS|DXF|JSON|ZIP|PDF|CSV|TXT|KML|GPX|SDR|GSI|XML|SCAD|UTM|OCR|DWG|APK|P1|P2|P3|ID|3D|2D|DMS)\b/g;
        if (hit && !/(^|[^A-Za-z])[A-Za-z]{2,}([^A-Za-z]|$)/.test(o.replace(/\[[^\]]*\]/g, '').replace(ACR, ' '))) return pre + o;
        /* v3632: the line above is unchanged - when the tail is fully translated the sentence comes back exactly as before.
           What is new is what happens when it is NOT: the whole sentence is offered to the patterns one more time, and the
           entry that covers the most of it wins (the entry that spells this sentence out is longer than a generic one that
           also happens to fit). Only a result with no Latin word left is taken. */
        let best = '', bestLen = 0;
        for (let i = 0; i < PRX.length; i++) {
            const r = PRX[i][0]; r.lastIndex = 0;
            const m = r.exec(t); r.lastIndex = 0;
            if (!m || m.index !== 0 || m[0].length < t.length - 2) continue;
            const c = t.replace(r, PRX[i][1]);
            if (c === t || !/[\u0600-\u06FF]/.test(c) || !PR_ok(c)) continue;
            /* two entries can cover the same sentence. The first that covers the most of it wins: the map's compact entry for
               this hint is the one whose Arabic keeps the banner the same size as the English line did (measured: 153x51.8 on
               411 and 258x26 on 270, unchanged), while the long word-for-word entry grew the box to 170 px. */
            if (m[0].length > bestLen) { best = c; bestLen = m[0].length; }
        }
        return best;
    };

    /* v3903 (Main 26 Dec, live defect): b5.js assigns window.SC_arPrompt later, so this table stopped being
       consulted at all and lines like 'LAST PROJECT RESTORED (51807 items)' stayed English in the Arabic UI.
       The table keeps a name of its own and b5's translator falls back to it. */
    window.SC_arPromptB4 = window.SC_arPrompt;
    Object.assign(AR, {"Settings": "إعدادات", "Display": "واجهة", "Top icon row": "أدوات", "Bottom tabs": "تبويبات", "Appearance": "المظهر", "Main screen": "الرئيسية", "Light": "فاتح", "Dark": "داكن", "Drawing board": "لوحة الرسم", "High Contrast": "تباين", "Drawing display": "واجهة الرسم", "Default": "افتراضي", "Off": "إيقاف", "Normal": "عادي", "Medium": "متوسط", "Thick": "سميك", "App": "التطبيق", "Layout": "التخطيط", "Lock layout": "قفل التخطيط", "Reset layout": "إعادة ضبط التخطيط", "Loupe (magnifier)": "العدسة (المكبّر)", "Show loupe when holding in a draw command": "إظهار العدسة عند الضغط المطوّل في أمر الرسم", "Help": "مساعدة", "Locked by default so a touch never moves a button. Turn Lock OFF to rearrange: drag any button (top row, left commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST) anywhere on the board.": "مقفل افتراضياً حتى لا يحرّك اللمس أي زر. أوقف القفل لإعادة الترتيب: اسحب أي زر إلى أي مكان على اللوحة."});
    Object.assign(AR, {"Point ID": "رقم النقطة", "Elevation (Z)": "المنسوب (Z)", "Code (Optional)": "الكود (اختياري)", "Coordinates": "إحداثيات", "Easting (E)": "X (E)", "Northing (N)": "الإحداثي الشمالي (N)"});
    Object.assign(AR, {"Background": "خلفية", "Grid (squares)": "شبكية", "On": "تشغيل", "Grid color": "لون الشبكية", "Line weight": "سمك الخط"});
    Object.assign(AR, {"Layers & Selection Manager": "مدير الطبقات والتحديد", "Auto (each command uses its own layer)": "تلقائي (كل أمر يستخدم طبقته)", "+ Add": "+ إضافة", "Select on Screen": "تحديد على الشاشة", "Select Similar": "تحديد المتشابه", "Assign Layer": "تعيين طبقة", "Clear Sel": "مسح التحديد", "Selected Items": "العناصر المحددة", "Zone": "النطاق", "GPS On-Off": "تشغيل/إيقاف الموقع", "Save GPS Point": "حفظ نقطة الموقع", "Readings": "القراءات", "Go to my location": "الذهاب إلى موقعي", "GPS Test": "اختبار الموقع", "Min accuracy": "أقل دقة", "Auto-record": "تسجيل تلقائي"});
    Object.assign(AR, {"Formation": "التشكيل", "Grid": "شبكية", "Import file": "استيراد ملف", "Plot origin (optional, for PLOT)": "أصل الرسم (اختياري، للرسم)", "CALCULATE": "احسب", "Coordinate Converter": "محول الإحداثيات", "Zone": "النطاق", "DATA": "بيانات", "Choose file": "اختيار ملف", "Template": "نموذج", "No data yet. Type, paste or choose a file.": "لا توجد بيانات بعد. اكتب أو الصق أو اختر ملفاً.", "FORMAT": "الصيغة", "Lat/Lon to UTM": "خط العرض/الطول إلى UTM", "UTM to Lat/Lon": "UTM إلى خط العرض/الطول", "Swap the two columns": "تبديل العمودين", "CONVERT": "حوّل"});
    Object.assign(AR, {"Import Text": "استيراد النص", "Text Options...": "إعدادات النص...", "Save As / Export": "حفظ باسم / تصدير", "What to save": "ما الذي سيُحفظ", "Format": "الصيغة", "File name": "اسم الملف", "Save location": "مكان الحفظ", "Everything": "الكل", "Selected Only": "المحدد فقط", "Visible Layers": "الطبقات المرئية", "Points Only": "النقاط فقط", "Choose Layers...": "اختيار الطبقات...", "SAVE": "حفظ", "Project": "مشروع", "Excel": "إكسل", "AutoCAD": "أوتوكاد", "AutoCAD DXF": "أوتوكاد DXF", "Lat/Lon": "خط الطول/العرض", "Google Earth": "جوجل إيرث", "Google Earth zipped": "جوجل إيرث", "Auto (best)": "تلقائي", "Leica": "ليكا", "Sokkia": "سوكيا", "Text": "نص", "XYZ": "XYZ", "Points": "نقاط", "GeoJSON": "GeoJSON", "GPS": "GPS", "JSON": "JSON", "LandXML": "LandXML", "Drawing": "رسم", "Image": "صورة", "Shapefile": "ملف SHP", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Save As (.scad)": "حفظ باسم (.scad)", "Check Dup": "فحص التكرار", "Easting": "X", "Northing": "Y", "Code": "الكود", "Elevation": "المنسوب", "Point Size": "حجم النقطة", "Point Style (PDMODE)": "نمط النقطة (PDMODE)", "Point Color": "لون النقطة", "fixed size, does not change when you zoom": "ثابت لا يتغير مع التكبير", "size in meters, grows and shrinks with zoom": "بالمتر، يتغير مع التكبير", "Apply": "تطبيق", "Duplicate Points Found (< 5 mm)": "نقاط مكررة (< 5 مم)", "CHECK DUPLICATES": "فحص التكرار"});
    const PREF = [["Existing levels: one grid ROW", "المناسيب الحالية: صف واحد من الشبكة في كل سطر، القيم مفصولة بمسافة"], ["Expected order:", "الترتيب المتوقع:"]];
    PREF.push.apply(PREF, [["Or choose a file", "أو اختر ملفًا ⁦(CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, XML, ZIP, SCAD)⁩"], ["Best available:", "أفضل خيار متاح: اختيار مجلد أو مشاركة أو تنزيل."], ["Like AutoCAD PDMODE", "كما في أوتوكاد (PDMODE / PDSIZE). حجم النقطة المخزن في DWG لا يُقرأ."]]);
    Object.assign(AR, {"Auto (best)": "تلقائي", "Choose Folder": "اختيار مجلد", "Share via Apps": "مشاركة عبر التطبيقات", "Quick Download": "تنزيل سريع"});
    Object.assign(AR, {"No": "م", "Type": "النوع", "Layer": "الطبقة", "Area m²": "المساحة م²", "Perim. m": "المحيط م", "TOTAL": "الإجمالي", "Save CSV": "حفظ CSV", "Export CSV": "تصدير CSV", "Import CSV": "استيراد CSV", "Circle": "دائرة", "Rectangle": "مستطيل", "Polyline": "خط متعدد", "Volume m³": "الحجم م³"});
    const SEL = '.sc-hm-opt b,#hmPlusMenu button,.sc-hm-nav span,#modalBody td,#modalBody b,#modalBody label,#modalBody th,#modalBody small,.sc-set-title,.sc-note,.sc-set-title,.sc-fm-lbl,.sc-fbtn,.sc-chip,.cv2-note,#modalBody span,#modalBody .m-btn,#modalTitle,#modalBody .m-btn,#modalBody b,#modalBody div:not(:has(*)),.sc-sp-body span,.sc-sp-gt,.sc-hm-title,.sc-sp-ht,.sc-sp-th,.sc-sp-dd,.sc-sp-body .sc-note,.sc-sp-body .sc-hm-btn,.sc-hm-dt,.sc-hm-btn,.sc-hm-opt,.sc-hm-dlg label,.sc-st-lb,.sc-hm-tab,.sc-hm-empty,.sc-tb-lb,.sc-dk-lb,.fab-btn .lb,#scBtnColor span:last-child,#scBtnSize span:last-child,#scBtnText span:last-child,#scCmdBar button';
    function pass() {
        // v266 (Main 07:48): the Settings page was translated by two layers that disagreed - the language pack
        // replaced the English with Arabic on rows it had a key for, while this file adds an Arabic line under the
        // English. Restore the English inside the page and mark those labels so the pack leaves them alone; the
        // Arabic then comes from the data-ar line only, on every row.
        { const pg = document.getElementById('scSetPage');
          if (pg) {
            try { window.__scLabelPass = pass; } catch (_) { }
        const SEL2 = '.sc-sp-row > span,.sc-sp-gt,.sc-hm-btn,.sc-sp-ht,.sc-sp-th,.sc-sp-dd,.sc-sp-dseg,.sc-note,.sc-hm-title';
            pg.querySelectorAll(SEL2).forEach(e => { try { e.setAttribute('data-no-i18n', '1'); } catch (_) {} });
            const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT); let n;
            while ((n = w.nextNode())) { try { if (n.__scO !== undefined && n.nodeValue === n.__scT) n.nodeValue = n.__scO; } catch (_) {} }
          } }
        try { hideDupAr(); } catch (_) { }
        { const B = { scPsScr: 'تحديد الحجم نسبةً للشاشة', scPsAbs: 'تحديد الحجم بوحدات مطلقة' }; Object.keys(B).forEach(id => { const e = document.getElementById(id); if (e) e.setAttribute('data-ar', B[id]); }); }
        document.querySelectorAll('.sc-sp-body .sc-sp-row > span').forEach(e => {
            // v266: a row label that carries an <svg> icon keeps its text in a text node next to the icon, so read
            // every text node, not only the first child. Background / Grid (squares) / Grid color / Line weight were
            // left without an Arabic line for that reason.
            if (!e.children.length) return;
            let t = ''; e.childNodes.forEach(c => { if (c.nodeType === 3) t += c.nodeValue; }); t = t.trim();
            if (!t) return;
            let a = AR[t] || { Brightness: 'السطوع', Contrast: 'التباين' }[t] || '';
            /* v3578 (Main 14:42): the Settings rows still drew the English above the Arabic on the live board («Contrast 100%»,
               «Grid (squares)»). They carry data-no-i18n, so the one-language rule never reached them. In Arabic the row's own
               text node is replaced by the Arabic word; the icon stays where it is. */
            var _arUI = (function () { try { var l = (localStorage.getItem('sc_lang') || document.documentElement.getAttribute('data-sc-lang') || document.documentElement.lang || 'en'); return /^(ar|fa)/.test(String(l)); } catch (_) { return false; } })();
            if (a && _arUI) {
                var _done = false;
                e.childNodes.forEach(function (c2) { if (c2.nodeType === 3 && c2.nodeValue.trim()) {
                    /* v3585 (Main 16:39, measured): the Arabic word was written with no separator, so the row read «التباين100%»
                       while the row above read «السطوع 100%». The replacement keeps one space whenever the original had one or
                       the next node is the value/icon element. Text spacing only - no size, no wording change. */
                    var _sp = / $/.test(c2.nodeValue) ? ' ' : ((c2.nextSibling && c2.nextSibling.nodeType === 1) ? ' ' : '');
                    c2.nodeValue = a + _sp; _done = true; } });
                if (_done) { if (e.hasAttribute('data-ar')) e.removeAttribute('data-ar'); if (e.getAttribute('data-ar1') !== '1') e.setAttribute('data-ar1', '1'); }
            } else if (a && e.getAttribute('data-ar') !== a) e.setAttribute('data-ar', a); /* v3421: never write a value that is already there - an unchanged write is a DOM mutation that wakes every observer on the page */
        });
        document.querySelectorAll('#hmPlusMenu button').forEach(e => { if (!e.children.length) return; let t = ''; e.childNodes.forEach(c => { if (c.nodeType === 3) t += c.nodeValue; }); t = t.trim(); if (AR[t] && e.getAttribute('data-ar') !== AR[t]) e.setAttribute('data-ar', AR[t]); }); /* v3448: compare before write - an unchanged write woke the observers and the pass re-ran for ever */
        /* v3891: the sheet skip used closest() per element, which walks the ancestor chain with a selector match on every
           label of every pass - measured as a hot entry after it was added. The sheet node is found once per pass and
           contains() answers the same question in one native call. */
        let _noI18n = null;
        try { _noI18n = document.querySelector('[data-no-i18n="sheet"]'); } catch (_) { }
        document.querySelectorAll(SEL).forEach(e => {
            if (window.__scModalQuiet) return;
            if (_noI18n && _noI18n.contains(e)) return;
            if (e.children.length) return;
            if (e.tagName === 'TD' && !/^[A-Za-z]/.test((e.textContent || '').trim())) { e.removeAttribute('data-ar'); return; }
            if (e.tagName === 'B' && e.parentElement && !e.closest('.sc-hm-opt') && e.parentElement.textContent.trim() !== (e.textContent || '').trim()) { e.removeAttribute('data-ar'); return; }
            /* v3581 (Main 15:00): a label's textContent includes its .sc-ar-only child, so «ملف» + child «ملف» read as «ملفملف»,
               which has no translation - the pass then wrote that doubled string back into the parent and destroyed the single
               word. The child's text is taken out of the key first, and only the parent's own text nodes are rewritten. */
            var _chAr = e.querySelector ? e.querySelector('.sc-ar-only') : null;
            var t = (e.textContent || '').trim();
            if (_chAr) { var _ct2 = (_chAr.textContent || '').trim(); if (_ct2) t = t.split(_ct2).join('').trim(); }
            let a = AR[t];
            if (!a) { let m;
                if ((m = /^(\d+) - (.+)$/.exec(t)) && AR[m[2]]) a = m[1] + ' - ' + AR[m[2]];
                else if ((m = /^(.+?) (\(\.\w+\))$/.exec(t)) && AR[m[1]]) a = AR[m[1]] + ' \u2066' + m[2] + '\u2069';
                else if ((m = /^Device backup: (\d+) items? saved\.$/.exec(t))) a = 'نسخة احتياطية على الجهاز: ' + m[1] + ' عنصر محفوظ';
                else if ((m = /^(\d+) item\(s\) will be saved$/.exec(t))) { /* v3599: the count had one Arabic form for every number («0 عنصر») - proper MSA forms by count */ var _n = +m[1]; a = _n === 0 ? 'لن يتم حفظ أي عنصر' : _n === 1 ? 'سيتم حفظ عنصر واحد' : _n === 2 ? 'سيتم حفظ عنصرين' : _n <= 10 ? 'سيتم حفظ ' + _n + ' عناصر' : 'سيتم حفظ ' + _n + ' عنصراً'; }
                else if ((m = /^Project Data \((\d+) Points\)$/.exec(t))) a = 'بيانات المشروع (' + m[1] + ' نقطة)';
            }
            if (!a) { const q = PREF.find(x => t.indexOf(x[0]) === 0); if (q) a = q[1]; }
            if (!a && /^Check for update/.test(t)) a = 'التحقق من التحديث';
            if (!a) { const k = t.indexOf(': '); if (k > 0 && AR[t.slice(0, k)] && t.slice(k + 2).split(' ').length < 4) a = AR[t.slice(0, k)] + ': ' + t.slice(k + 2).replace('OFF', 'إيقاف'); } // v274: only for short "Label: value" rows; a whole sentence after the colon used to come out as one Arabic word plus the English sentence
            if (!a && /^GPS: /.test(t)) a = t === 'GPS: ON' ? 'يعمل' : 'متوقف';
            if (a && e.closest && e.closest('.sc-noar')) a = null;
            // v266 (Main 08:24): this pass used to strip the Arabic line from dock rows it had no key for, which is
            // why the Snap menu rows came back English only. It now also reads the row/label dictionaries and never
            // removes an Arabic line inside the dock, its menus or a dialog.
            if (!a) a = (window.SC_arExtra && window.SC_arExtra[t]) || (window.SC_arCmd ? SC_arCmd(t) : '') || '';
            /* v3421: the GPS dock label's wording has one owner, railOneLine in b5.js ('خيارات', the short form that fits its
               button on one line). This pass used to write 'خيارات الموقع' back, so the two alternated and the label's height
               flipped 31 <-> 42 px. The writes in this pass are guarded now, so locking one label no longer moves the others. */
            if (e.closest && e.closest('#scDock .sc-dk[data-i="6"]')) a = null;
            if (a) {
                /* v3577 (Mando's order, Main 14:10): the interface shows ONE word, in the interface's own language. In Arabic
                   the English label is replaced by the Arabic word itself (no English line above it, no ::after line under
                   it); the English original is kept in data-en and put back the moment the language goes back to en. The
                   element's size, place and order are untouched - only the text it carries changes. */
                var _ARON = (document.documentElement.getAttribute('data-sc-lang') === 'ar' || document.documentElement.lang === 'ar');
                if (_ARON) {
                    if (e.getAttribute('data-en') === null) e.setAttribute('data-en', t);
                    if (e.hasAttribute('data-ar')) e.removeAttribute('data-ar');
                    /* v3578 (Main 14:42): a second writer keeps putting data-ar back on some labels (the top bar «ملف» and
                       «تحديث» read «ملفملف» and «تحديثتحديث»), so the Arabic drew twice. data-ar1 marks a label this pass
                       already converted, and the stylesheet hides its ::after line. */
                    if (e.getAttribute('data-ar1') !== '1') e.setAttribute('data-ar1', '1');
                    var _own = '', _set = false;
                    e.childNodes.forEach(function (c3) { if (c3.nodeType === 3 && c3.nodeValue.trim()) _own += c3.nodeValue.trim(); });
                    if (_own !== a) {
                        e.childNodes.forEach(function (c3) { if (c3.nodeType === 3 && c3.nodeValue.trim()) { c3.nodeValue = a; _set = true; } });
                        if (!_set) e.textContent = a;
                    }
                } else {
                    if (e.hasAttribute('data-ar1')) e.removeAttribute('data-ar1');
                    var _en = e.getAttribute('data-en');
                    if (_en !== null) { if ((e.textContent || '').trim() !== _en) e.textContent = _en; e.removeAttribute('data-en'); }
                    if (e.getAttribute('data-ar') !== a) e.setAttribute('data-ar', a); // same value: no write, no DOM mutation
                }
            } else if (e.hasAttribute('data-ar') && !(e.closest && e.closest('#scStrip,.sc-cas,#scDock,.sc-hm-dlg'))) e.removeAttribute('data-ar');
        });
    }
    /* v3580 (Main 14:52): the top bar draws a word twice in Arabic - the parent button carries «ملف» and a child
       span.sc-ar-only carries «ملف» as well, so the two sit on top of each other (the lab read it in the DOM: free text
       «ملف» in the parent plus span.sc-ar-only with «ملف»). When the parent already has its own text, the child is hidden
       and the word is drawn once. Nothing else about the button changes. */
    function hideDupAr() {
        try {
            /* v3581 (Main 15:00): the top-bar buttons «ملف» and «تحديث» carry the same word twice as two separate text nodes
               (measured on the live board: #scbFile textContent «ملفملف», 6 characters, and the <b> holds only the icon). The
               second identical text node is emptied, so the button reads one word. */
            document.querySelectorAll('#scTopbar button, .top-ribbon button').forEach(function (btn) {
                var tn = [];
                btn.childNodes.forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) tn.push(n); });
                if (tn.length > 1 && tn[0].nodeValue.trim() === tn[tn.length - 1].nodeValue.trim()) tn[tn.length - 1].nodeValue = '';
            });
            document.querySelectorAll('.sc-ar-only').forEach(function (ch) {
                /* v3763 (Main 23 Dec 04:49, independent defect): the Arabic half of a bilingual() block carries .sc-ar-only and its
                   parent (.h2box) always has other text (the Close button), so this pass hid it and every help dialog showed
                   English only in Arabic mode. The bilingual halves are excluded here; nothing else about the pass changes. */
                if (ch.classList && (ch.classList.contains('h2ar') || ch.classList.contains('h2en-pair'))) return;
                var par = ch.parentElement; if (!par) return;
                var own = (par.textContent || '').replace(ch.textContent || '', '').trim();
                var want = own ? 'none' : '';
                if (ch.style.display !== want) ch.style.display = want;
            });
        } catch (_) { }
    }
    let timer = 0; const sched = () => { if (!timer) timer = setTimeout(() => { timer = 0; try { pass(); } catch (_) {} try { if (window.__scB4ob && window.__scB4ob.takeRecords) window.__scB4ob.takeRecords(); } catch (_) {} }, 120); };
    /* v3448: the pass's own writes are thrown away before the observer sees them, so it cannot re-schedule itself */
    const start = () => { let __ob = null; try { __ob = new MutationObserver(sched); } catch (_) {} const __run = () => { pass(); try { if (__ob && __ob.takeRecords) __ob.takeRecords(); } catch (_) {} }; __run(); try { __ob.observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (_) {} };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// v266 (Main 08:23): one shape for dialog titles - English above, Arabic under it, the same as the dock tabs.
window.SC_arExtra = {"Plot Point (Coordinates)":"ارسم النقطة (إحداثيات)","New board":"لوحة جديدة","Point Size":"حجم النقطة","File":"ملف","Ortho (F8)":"متعامد (F8)","LWT line weights":"سماكة الخطوط","Auto-Snap":"الالتقاط التلقائي","Node":"عقدة","Endpoint":"نقطة النهاية","Midpoint":"نقطة المنتصف","Center":"المركز","Intersection":"نقطة التقاطع","Perpendicular":"عمودي على","Tangent":"مماس","Nearest":"الأقرب","Parallel":"موازي","Extension":"امتداد","Quadrant":"ربع","Insertion":"نقطة الإدراج","Snap":"التقاط","Snap":"التقاط","SNAP":"التقاط","Snap \u25be":"التقاط \u25be","SNAP \u25be":"التقاط \u25be","الالتقاط شغال/مقفول":"الالتقاط: مفعّل / متوقف","Object Snap":"التقاط الكائنات","Grid Snap":"التقاط الشبكية","Polar":"قطبي","Tracking":"تتبع","None":"بدون"};

// v266 (Main 08:24): a button or title written as "English / عربي" showed both languages on ONE line. Split it:
// the English stays the label, the Arabic becomes the under-line, the same shape as the dock tabs.
(function () {
    const SEL = '.sc-hm-btn,.sc-hm-opt,.m-btn,#modalBody button,#modalBody .m-btn,.sc-hm-dt,#modalTitle,.sc-st-lb,.sc-opt-btn,.sc-tb-lb';
    function splitSlash(root) {
        (root || document).querySelectorAll(SEL).forEach(el => {
            if (el.querySelector('*')) return;
            const t = String(el.textContent || '').trim();
            const m = /^([^\/]*[A-Za-z][^\/]*?)\s*\/\s*([\u0600-\u06FF][\s\S]*)$/.exec(t);
            if (!m) return;
            el.textContent = m[1].trim();
            el.setAttribute('data-ar', m[2].trim());
            el.setAttribute('data-no-i18n', '1');
        });
    }
    window.SC_splitSlash = splitSlash;
    // v266 (Main 08:24): dock rows and dialog buttons that are still English only get their Arabic line here,
    // whichever function built them. "English (عربي)" becomes the English label with the Arabic under it.
    function fillRows(root) {
        (root || document).querySelectorAll('.sc-st-lb,.sc-hm-btn,.sc-hm-opt,.sc-hm-dt,.sc-tb-lb,.sc-opt-btn').forEach(el => {
            if (el.querySelector('*') || el.hasAttribute('data-ar')) return;
            const t = String(el.textContent || '').trim(); if (!t) return;
            const p = /^([A-Za-z][^()]*?)\s*\(\s*([\u0600-\u06FF][^)]*)\)\s*$/.exec(t);
            if (p) { el.textContent = p[1].trim(); el.setAttribute('data-ar', p[2].trim()); el.setAttribute('data-no-i18n', '1'); return; }
            const a = (window.SC_arLabel ? SC_arLabel(t) : '') || (window.SC_arCmd ? SC_arCmd(t) : '') || (window.SC_arExtra && window.SC_arExtra[t]) || '';
            if (a && /[A-Za-z]{2,}/.test(t)) { el.setAttribute('data-ar', a); el.setAttribute('data-no-i18n', '1'); }
        });
    }
    window.SC_fillRows = fillRows;
    /* v3479: this scanned six selectors four times a second for the whole session to catch elements that appear later.
       A frame-debounced child-list observer plus the language attribute does the same job when it actually changes. */
    (function () {
        /* v3925 (Main 26 Dec 21:27, measured): _run() scanned the whole document (6 selectors) on every DOM change -
           40 ms in one idle minute on the 51,807 board. It now scans only the subtrees the mutation actually touched;
           a language/direction change still does the full document, because that one changes every label at once. */
        var _t = 0, _q = null, _full = false;
        function _run() {
            _t = 0;
            var q = _q, full = _full; _q = null; _full = false;
            try {
                if (full || !q || !q.length) { fillRows(); return; }
                var seen = 0;
                for (var i = 0; i < q.length && seen < 40; i++) {
                    var n = q[i];
                    if (!n || n.nodeType !== 1 || !document.contains(n)) continue;
                    try { fillRows(n); seen++; } catch (_) { }
                }
                if (!seen) fillRows();
            } catch (e) { }
        }
        function _sched(recs) {
            try {
                if (!recs || !recs.length) { _full = true; }
                else {
                    for (var i = 0; i < recs.length; i++) {
                        var r = recs[i];
                        if (r.type === 'attributes') { _full = true; break; }
                        if (!_q) _q = [];
                        if (r.target && r.target.nodeType === 1 && _q.length < 200) _q.push(r.target);
                        var an = r.addedNodes || [];
                        for (var j = 0; j < an.length; j++) { var a = an[j]; if (a && a.nodeType === 1 && _q.length < 200) _q.push(a); }
                    }
                }
            } catch (_) { _full = true; }
            if (_t) return; _t = setTimeout(_run, 16);
        }
        try {
            new MutationObserver(_sched).observe(document.body, { childList: true, subtree: true });
            new MutationObserver(_sched).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sc-lang', 'data-sc-dir'] });
        } catch (e) { setInterval(_run, 250); }
        _run();
    })();
    /* v3483: this scanned eleven selectors every 600 ms for the whole session to catch labels that appear later.
       A debounced child-list + text observer does the same job when something actually changes. */
    (function () {
        var _t = 0, _busy = false;
        function _run() { _t = 0; if (_busy) return; _busy = true; try { splitSlash(); } catch (e) {} _busy = false; }
        function _sched() { if (_t) return; _t = setTimeout(_run, 40); }
        try { new MutationObserver(_sched).observe(document.body, { childList: true, subtree: true, characterData: true }); }
        catch (e) { setInterval(_run, 600); }
        _run();
    })();
    // v273 (Main, 10:45): the command bar message gets its Arabic line under the English one, from the same prompt
    // translator the other prompts use (the pattern for 'COMMAND: X. Tap on the drawing' is already in PR).
    /* v3479: the Arabic line under the command prompt polled four times a second; it now runs when the prompt text
       actually changes (characterData + childList on the two prompt nodes). */
    (function () {
        var _t = 0;
        function _run() { _t = 0; try { ['cmdPrompt', 'scPrompt'].forEach(id => { const p = document.getElementById(id); if (p) arPromptLine(p); }); } catch (e) {} }
        function _sched() { if (_t) return; _t = setTimeout(_run, 16); }
        try {
            ['cmdPrompt', 'scPrompt'].forEach(id => { const p = document.getElementById(id); if (p) new MutationObserver(_sched).observe(p, { childList: true, subtree: true, characterData: true }); });
            new MutationObserver(_sched).observe(document.body, { childList: true, subtree: true });
        } catch (e) { setInterval(_run, 400); }
        _run();
    })();
    function arPromptLine(p) { try {
        const t = String(p.innerText || '').trim();
        if (!t || /[\u0600-\u06FF]/.test(t)) { if (p.hasAttribute('data-ar')) p.removeAttribute('data-ar'); return; }
        // the generic prompt translator refuses a line with Latin left in it, and the command name must stay English,
        // so this shape is built here: Arabic sentence, English command name.
        let a = '';
        { const m0 = /^NEW DRAWING: (.+)$/.exec(t); if (m0) a = '\u0631\u0633\u0645 \u062c\u062f\u064a\u062f: ' + m0[1]; }
        { const m = /^COMMAND: (.+?)\. Tap on the drawing \(Cancel to exit\)$/.exec(t);
          if (m) a = 'الأمر: ' + m[1] + '. اضغط على الرسم (إلغاء للخروج)'; }
        if (!a) a = window.SC_arPrompt ? window.SC_arPrompt(t) : '';
        if (!a && window.SC_arPrompt) { const m = /^([A-Z][A-Za-z0-9\- ]{1,22}?)((?: \[\d\/\d\])?):\s+(.+)$/.exec(t); if (m) { const r = window.SC_arPrompt(m[3]); if (r) a = m[1] + m[2] + ': ' + r; } } // v274: command name stays English, the sentence after it is Arabic
        if (a && a !== t) { if (p.getAttribute('data-ar') !== a) p.setAttribute('data-ar', a); }
        else if (p.hasAttribute('data-ar')) p.removeAttribute('data-ar');
    } catch (_) { } }
})();

// ===== js/precise.js =====
// SurveyCAD Pro - PRECISION TOUCH (Phase-7, additive): grip-drag editing,
// adjust-last-point before confirm, long-press magnifier (DWG FastView 3.1 / 3.3.3 / 4.1.1).
(function () {
    const canvas = document.getElementById('cadCanvas');

    // ---------- shared helpers ----------
    function setGrip(ent, i, e, n) {
        // v3491: the undo snapshot holds the entity list only, so an entity about to change in place is copied first
        try { if (window.SC_cow) { const _k = entities.indexOf(ent); if (_k >= 0) { window.SC_cow(_k); ent = entities[_k]; } } } catch (_) { }
        if (ent.type === 'point' || ent.type === 'text') { ent.e = e; ent.n = n; return; }
        if (ent.type === 'line' || ent.type === 'leader') { (i === 0 ? ent.p1 : ent.p2).e = e; (i === 0 ? ent.p1 : ent.p2).n = n; return; }
        if (ent.type === 'pline' || ent.type === 'rect') { if (ent.pts[i]) { ent.pts[i].e = e; ent.pts[i].n = n; } return; }
        if (ent.type === 'circle' || ent.type === 'arc') { ent.center.e = e; ent.center.n = n; return; }
        try { window.SC_journalTouch && window.SC_journalTouch(ent); } catch (_) { }   // v3548: journal a grip drag
    }
    function hitTestGrips(cx, cy) {
        let hit = null;
        selectedIndices.forEach(idx => {
            const ent = entities.at(idx);
            if (window.SC_gripsV2 && ent && ent.type !== 'point' && ent.type !== 'text') return;
            window.SC_touchsel.gripPoints(ent).forEach((p, gi) => {
                const s = worldToScreen(p.e, p.n);
                if (Math.hypot(s.x - cx, s.y - cy) < 20) hit = { ent, gi };
            });
        });
        return hit;
    }
    function hitLastStepPoint(cx, cy) {
        if (!stepPoints.length) return false;
        const p = stepPoints.at(-1);
        const s = worldToScreen(p.e, p.n);
        return Math.hypot(s.x - cx, s.y - cy) < 22;
    }
    const isDrawTool = () => activeTool && activeTool !== 'pan' && activeTool !== 'select' && activeTool !== 'idPoint' && toolHandlers.has(activeTool);

    // ---------- state ----------
    let cand = null;          // {kind:'grip'|'adjust', ent, gi, sx, sy, timer}
    let activeDrag = null;    // armed drag: {kind, ent, gi}
    let mag = null;           // magnifier overlay state
    let magTimer = null;

    function cancelCand() { if (cand) { clearTimeout(cand.timer); cand = null; } }

    // ---------- magnifier ----------
    // v75: the loupe is centred on the POINT THAT WILL BE PICKED (snapped point if a snap is active,
    // otherwise the crosshair position = finger minus FINGER_OFFSET_Y), not on the finger.
    // It is small, semi-transparent and parked in the top corner away from the finger, so it never covers the pick area or the prompt.
    // v75: the loupe never covers the drawing. It is a wide panel parked in the top bar area
    // (above the board), showing 3x the area around the point that will be picked, crosshair at its exact centre.
    const MZ = 3;
    function magSize() {
        // the top bar (buttons row + coordinates row) is above the drawing's useful area: park the loupe there
        let bottom = 0;
        try { const sb = document.getElementById('snapStatus') || document.getElementById('coordDisplay'); if (sb) bottom = sb.getBoundingClientRect().bottom; } catch (e) {}
        const H = Math.max(56, Math.min(120, Math.floor(bottom - 6))), W = Math.min(innerWidth - 16, Math.round(H * 2.6));
        return { W: W, H: H };
    }
    function showMag(cx, cy) {
        if (mag) return;
        if (!window.SC_loupeOn()) return;
        const z = magSize();
        const ov = document.createElement('canvas');
        const dpr = Math.min(3, window.devicePixelRatio || 1); ov.width = Math.round(z.W * dpr); ov.height = Math.round(z.H * dpr); ov.style.width = z.W + 'px'; ov.style.height = z.H + 'px';
        ov.id = 'scMagnifier';
        document.body.appendChild(ov);
        mag = { cv: ov, ctx: ov.getContext('2d'), W: z.W, H: z.H, d: dpr };
        drawMag(cx, cy);
    }
    function pickScreen(cx, cy) {
        const r = canvas.getBoundingClientRect();
        try {
            if (typeof cursorWorld !== 'undefined' && cursorWorld && typeof worldToScreen === 'function') {
                const p = worldToScreen(cursorWorld.e, cursorWorld.n);
                return { x: p.x, y: p.y, r: r };
            }
        } catch (e) {}
        return { x: cx - r.left, y: cy - scFingerOff() - r.top, r: r };
    }
    function drawMag(cx, cy) {
        if (!mag) return;
        const c = mag.ctx, W = mag.W, H = mag.H;
        const q = pickScreen(cx, cy), k = canvas.width / (q.r.width || 1);
        c.setTransform(mag.d || 1, 0, 0, mag.d || 1, 0, 0);
        c.clearRect(0, 0, W, H);
        c.save();
        c.beginPath(); c.rect(1, 1, W - 2, H - 2); c.clip();
        c.fillStyle = '#0a0e14'; c.fillRect(0, 0, W, H);
        const sw = W / MZ * k, sh = H / MZ * k;
        c.drawImage(canvas, q.x * k - sw / 2, q.y * k - sh / 2, sw, sh, 0, 0, W, H);
        c.strokeStyle = '#58a6ff'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(W / 2 - 12, H / 2); c.lineTo(W / 2 + 12, H / 2); c.moveTo(W / 2, H / 2 - 12); c.lineTo(W / 2, H / 2 + 12); c.stroke();
        c.restore();
        c.strokeStyle = '#58a6ff'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2);
        mag.cv.style.pointerEvents = 'none';
        mag.cv.style.left = Math.round((innerWidth - W) / 2) + 'px';
        mag.cv.style.top = '3px';
    }
    function hideMag() { if (mag) { mag.cv.remove(); mag = null; } clearTimeout(magTimer); magTimer = null; }

    // ---------- touch handlers (registered after touchsel: run last) ----------
    canvas.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) { cancelCand(); endDrag(false); hideMag(); return; }
        const t = e.touches.item(0);
        // grip drag candidate (select mode with selection)
        if (activeTool === 'select' && selectedIndices.size > 0) {
            const hit = hitTestGrips(t.clientX, t.clientY);
            if (hit) {
                cand = {
                    kind: 'grip', ent: hit.ent, gi: hit.gi, sx: t.clientX, sy: t.clientY,
                    timer: setTimeout(() => {
                        if (!cand) return;
                        activeDrag = { kind: 'grip', ent: cand.ent, gi: cand.gi };
                        window.SC_gripDragActive = true;
                        window.SC_skipTap = true;
                        saveHistory();
                        cand = null;
                        window.SC_hideQuickMenu && window.SC_hideQuickMenu();
                        cmdPrompt.innerText = 'GRIP DRAG: move, release to place (Undo restores)';
                    }, 350)
                };
                return;
            }
        }
        // adjust-last-point candidate (drawing, a step point exists near finger)
        if (isDrawTool() && hitLastStepPoint(t.clientX, t.clientY)) {
            cand = {
                kind: 'adjust', sx: t.clientX, sy: t.clientY,
                timer: setTimeout(() => {
                    if (!cand) return;
                    activeDrag = { kind: 'adjust' };
                    window.SC_gripDragActive = true;
                    window.SC_skipTap = true;
                    cand = null;
                    cmdPrompt.innerText = 'ADJUST POINT: drag, release to keep';
                }, 350)
            };
            return;
        }
        // magnifier candidate (single finger hold in draw mode)
        if (isDrawTool()) {
            const mx = t.clientX, my = t.clientY;
            magTimer = setTimeout(() => showMag(mx, my), 450);
        }
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
        if (e.touches.length !== 1) return;
        const t = e.touches.item(0);
        if (cand && Math.hypot(t.clientX - cand.sx, t.clientY - cand.sy) > 12) cancelCand();
        if (magTimer && !mag && cand === null && Math.hypot(1, 1)) { /* magnifier stays armed until move>15 */ }
        if (mag) drawMag(t.clientX, t.clientY);
        if (!activeDrag) return;
        const w = screenToWorld(t.clientX, t.clientY);
        if (activeDrag.kind === 'grip') {
            setGrip(activeDrag.ent, activeDrag.gi, w.e, w.n);
        } else {
            const p = stepPoints.at(-1);
            p.e = w.e; p.n = w.n;
        }
        render();
    }, { passive: true });

    function endDrag(commit) {
        if (!activeDrag) return;
        activeDrag = null;
        window.SC_gripDragActive = false;
        if (commit) { cmdPrompt.innerText = activeTool === 'select' ? (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تم نقل المقبض (التراجع يستعيد)' : 'GRIP MOVED (Undo restores)') : (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تم تعديل النقطة' : 'POINT ADJUSTED'); render(); }
        else window.SC_skipTap = false;
    }
    canvas.addEventListener('touchend', () => {
        if (activeDrag) endDrag(true);
        hideMag();
        cancelCand();
    });
    canvas.addEventListener('touchcancel', () => { endDrag(false); hideMag(); cancelCand(); });

    // mouse parity (desktop testing)
    let mDown = false;
    canvas.addEventListener('mousedown', e => { if (e.button === 0) { mDown = true; } });
    canvas.addEventListener('mouseup', () => { mDown = false; });
})();

// v78: Settings > Loupe: ON/OFF toggle. v273: stored in SC_UserPrefs.loupe (true/false) like every other setting;
// an old sc_loupe='off' is still honoured until the user flips the switch once.
window.SC_loupeOn = function () { try { const p = JSON.parse(localStorage.getItem('SC_UserPrefs') || '{}') || {}; if (typeof p.loupe === 'boolean') return p.loupe; } catch (_) {} return localStorage.getItem('sc_loupe') !== 'off'; };
(function () {
    new MutationObserver(() => {
        const pg = document.getElementById('scSetPage');
        if (!pg || pg.querySelector('#scLoupeGrp')) return;
        const body = pg.querySelector('.sc-sp-body'); if (!body) return;
        const on = window.SC_loupeOn();
        const g = document.createElement('div'); g.className = 'sc-sp-grp'; g.id = 'scLoupeGrp';
        g.innerHTML = '<div class="sc-sp-gt">Loupe (magnifier)</div><div class="sc-sp-row"><span>Show loupe when holding in a draw command</span><button class="sc-sw' + (on ? ' on' : '') + '" id="scLoupeSw" role="switch" aria-checked="' + on + '"><i></i></button></div>';
        body.appendChild(g);
        g.querySelector('#scLoupeSw').onclick = ev => { const b = ev.currentTarget, v = !b.classList.contains('on'); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); localStorage.setItem('sc_loupe', v ? 'on' : 'off'); try { window.SC_setPref('loupe', v); } catch (_) {} };
    }).observe(document.body, { childList: true });
})();

// ===== js/perms.js =====
// StakeCAD Survey - PERMISSIONS + NOTIFICATIONS (Phase-6, additive only)
//  - First-run permission gate: explains each permission BEFORE the app starts,
//    asks once, remembers the choice, reviewable any time in Settings.
//  - SC_notify: in-app toasts + notification log + system notifications when
//    the browser supports them (Android Chrome yes; iOS Safari only for the
//    installed home-screen app on iOS 16.4+, never in a normal tab).
(function () {
    const LS_DONE = 'sc_perms_done';
    const LS_STATE = 'sc_perms_state';

    // ---------------- notification center ----------------
    const log = [];
    let toastHost = null;
    function host() {
        if (!toastHost) {
            toastHost = document.createElement('div');
            toastHost.id = 'scToastHost';
            document.body.appendChild(toastHost);
        }
        return toastHost;
    }
    /* v3633 (Main 23:45, rule 1): a message written as "English / العربية" showed BOTH halves in the Arabic UI - the exact
       bilingual paste the owner forbade. The half that belongs to the interface language is taken here; a string that is not
       a bilingual pair (no Arabic after the last " / ") is left exactly as it was, and nothing new is written. */
    function langHalf(s) {
        try {
            var t = String(s == null ? '' : s);
            var i = t.lastIndexOf(' / ');
            if (i < 0) return t;
            var en = t.slice(0, i).trim(), ar = t.slice(i + 3).trim();
            /* v3749: a bilingual line is "English / Arabic". An Arabic-only line that happens to contain " / "
               ("أمر: نمط النص (الخط / الارتفاع)") is NOT bilingual: splitting it left "الارتفاع)" on screen. */
            if (!/[\u0600-\u06FF]/.test(ar)) return t;
            if (!/[A-Za-z]/.test(en)) return t;
            var l = String(localStorage.getItem('sc_lang') || document.documentElement.getAttribute('data-sc-lang') || document.documentElement.lang || 'en');
            return /^(ar|fa)/.test(l) ? ar : en;
        } catch (_) { return String(s == null ? '' : s); }
    }
    function mapToast(s) {
        try {
            if (!/^(ar|fa)/.test(String(localStorage.getItem('sc_lang') || document.documentElement.getAttribute('data-sc-lang') || document.documentElement.lang || 'en'))) return s;
            if (!s || !/[A-Za-z]/.test(s) || typeof window.SC_arPrompt !== 'function') return s;
            var a = window.SC_arPrompt(s);
            return (a && /[\u0600-\u06FF]/.test(a)) ? a : s;
        } catch (_) { return s; }
    }
    function show(title, body, kind) {
        title = mapToast(langHalf(title)); body = body == null ? body : mapToast(langHalf(body));
        const item = { t: Date.now(), title, body: body || '', kind: kind || 'info' };
        log.unshift(item); if (log.length > 30) log.pop();
        // same message already on screen: do not stack a duplicate; keep max 2 toasts
        const dupe = [...host().children].find(c => c.dataset.k === title + '|' + (body || ''));
        if (dupe) { dupe.classList.remove('out'); clearTimeout(dupe._to); dupe._to = setTimeout(() => dupe.remove(), 8000); return item; }
        while (host().children.length >= 2) host().firstChild.remove();
        const el = document.createElement('div');
        el.dataset.k = title + '|' + (body || '');
        el.className = 'sc-toast sc-toast-' + item.kind;
        el.innerHTML = '<b></b><span></span>';
        el.querySelector('b').innerText = title;
        el.querySelector('span').innerText = body || '';
        el.onclick = () => el.remove();
        host().appendChild(el);
        el._to = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, kind === 'err' ? 9000 : 4200);
        // system notification only when the page is hidden and permission granted
        try {
            if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
                new Notification(title, { body: body || '', icon: 'icons/icon-192.png' });
            }
        } catch (_) {}
        return item;
    }
    window.SC_notify = { show, log };
    /* v3634 (Main 00:56): a message written as "English / العربية" showed BOTH halves in the command bar and the prompt
       banner - measured: «No points to export in this format - these formats hold points only / لا توجد نقاط للتصدير بهذه
       الصيغة». The same rule the toasts already follow is exposed here so the bar and the banner can use it: the half that
       belongs to the interface language is taken, and a string that is not a bilingual pair is returned untouched. */
    window.SC_langHalf = function (s) {
        try {
            var t = String(s == null ? '' : s);
            var i = t.lastIndexOf(' / ');
            if (i < 0) return t;
            var en = t.slice(0, i).trim(), ar = t.slice(i + 3).trim();
            if (!/[\u0600-\u06FF]/.test(ar)) return t;
            /* v3952 (Main 27 Dec 02:48): a line that is already Arabic is not a bilingual pair. The copy step-3 line
               "تم: نسخة #1 في مكانها. اضغط الوجهة التالية (Esc / إنهاء للانتهاء)" was cut at the slash inside its own
               brackets, and the yellow banner (#scPrompt) showed "إنهاء للانتهاء)" alone - the opening bracket and the
               whole prefix gone. Only a line whose left half carries no Arabic letter is split; a real pair
               ("English / العربية") behaves exactly as before, and every other string is returned untouched. */
            if (/[\u0600-\u06FF]/.test(en)) return t;
            var l = String(localStorage.getItem('sc_lang') || document.documentElement.getAttribute('data-sc-lang') || document.documentElement.lang || 'en');
            return /^(ar|fa)/.test(l) ? ar : en;
        } catch (_) { return String(s == null ? '' : s); }
    };

    // ---------------- permission state ----------------
    function state() {
        try { return JSON.parse(localStorage.getItem(LS_STATE)) || {}; } catch (_) { return {}; }
    }
    function saveState(patch) {
        const s = Object.assign(state(), patch);
        localStorage.setItem(LS_STATE, JSON.stringify(s));
        return s;
    }
    const notifSupported = () => ('Notification' in window);
    const geoSupported = () => ('geolocation' in navigator);

    function askLocation() {
        return new Promise(res => {
            if (!geoSupported()) return res('unsupported');
            navigator.geolocation.getCurrentPosition(
                () => res('granted'),
                err => {
                    if (err && err.code === 1) return res('denied');
                    // not a refusal: answer now, retry once in low-accuracy mode in the background
                    res('no fix yet (not denied)');
                    try { navigator.geolocation.getCurrentPosition(() => { try { saveState({ loc: 'granted' }); } catch (_) {} }, () => {},
                        { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 }); } catch (_) {}
                },
                { timeout: 12000, maximumAge: 60000 });
        });
    }
    async function askNotifications() {
        if (!notifSupported()) return 'unsupported';
        if (Notification.permission === 'granted') return 'granted';
        if (Notification.permission === 'denied') return 'denied';
        try { return await Notification.requestPermission(); } catch (_) { return Notification.permission; }
    }

    // ---------------- first-run gate ----------------
    /* v3577 (Mando's order, Main 14:11): the permissions dialog shows ONE word, in the interface's own language. Each line
       was written as "English<span>Arabic</span>", so both languages showed at once in either language. bi() returns only
       the half that belongs to the chosen language, with the styling that half already had (the Arabic keeps its smaller,
       dimmer sub-line). Same rows, same order, same sizes - only the other language is gone. */
    const _isArUI = () => { try { const l = (localStorage.getItem('sc_lang') || document.documentElement.getAttribute('data-sc-lang') || document.documentElement.lang || 'en'); return /^(ar|fa)/.test(String(l)); } catch (_) { return false; } };
    const _sub = t => '<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">' + t + '</span>';
    const bi = (en, ar) => _isArUI() ? _sub(ar) : en;
    function gate() {
        const ov = document.createElement('div');
        ov.id = 'scPermGate';
        const row = (icon, title, desc) =>
            '<div class="sc-pg-row"><div class="sc-pg-ic">' + icon + '</div><div><b>' + title + '</b><p>' + desc + '</p></div></div>';
        ov.innerHTML =
            '<div class="sc-pg-card">' +
            '<h2>JanH CAD &amp; GPS</h2>' +
            '<p class="sc-pg-sub">'+bi('Before you start, the app asks for these permissions. It works without them, but these features need them:','قبل البدء يطلب التطبيق هذه الأذونات. يعمل بدونها لكن هذه الميزات تحتاجها:')+'</p>' +
            row((window.SC_ico||(()=>''))('pin'), bi('Location (GPS)','الموقع (الموقع)'), bi('Shows your position on the drawing, stakeout guidance, and GPS point capture. Your position never leaves this device.','يعرض موقعك على الرسم وإرشاد التوقيع والتقاط نقاط الموقع. موقعك لا يغادر هذا الجهاز.')) +
            row((window.SC_ico||(()=>''))('bell'), bi('Notifications','الإشعارات'), bi('Alerts: app update ready, export finished, GPS signal found or lost. On iPhone this works only if you add the app to your Home Screen.','تنبيهات: التحديث جاهز، اكتمل التصدير، ظهور أو فقدان إشارة الموقع.')) +
            row((window.SC_ico||(()=>''))('disk'), bi('Local storage','التخزين المحلي'), bi('Your drawings stay saved on this device. No account, no upload, everything works offline.','تُحفظ رسوماتك على هذا الجهاز. بدون حساب وبدون رفع، كل شيء يعمل بدون إنترنت.')) +
            '<div class="sc-pg-btns">' +
            '<button class="m-btn ok" id="scPgAllow">'+bi('ALLOW &amp; START','السماح والبدء')+'</button>' +
            '<button class="m-btn" id="scPgSkip">'+bi('START WITHOUT','البدء بدون أذونات')+'</button>' +
            '</div>' +
            '<p class="sc-pg-note">'+bi('You can change this any time in SETTINGS &gt; Permissions.','يمكنك التغيير في أي وقت من الإعدادات ثم الأذونات.')+'</p>' +
            '</div>';
        document.body.appendChild(ov);
        document.getElementById('scPgAllow').onclick = async () => {
            const btn = document.getElementById('scPgAllow');
            btn.disabled = true; btn.innerText = _isArUI() ? 'جارٍ السؤال...' : 'ASKING...';
            const loc = await askLocation();
            const notif = await askNotifications();
            saveState({ loc, notif, at: Date.now() });
            localStorage.setItem(LS_DONE, '1');
            ov.remove();
            /* v3632 (Main 23:38): the saved-permissions toast was English in the Arabic UI. Same rule as the rest: Arabic
               wording in the Arabic UI, English in the English one, and the state words are the three the gate itself uses. */
            { const _st = { granted: 'مسموح', denied: 'مرفوض', skipped: 'تم التخطي' };
              const _ar = _isArUI();
              show(_ar ? 'تم حفظ الأذونات' : 'Permissions saved',
                   _ar ? ('الموقع: ' + (_st[loc] || loc) + ' - الإشعارات: ' + (_st[notif] || notif))
                       : ('Location: ' + loc + ' - Notifications: ' + notif), 'ok'); }
        };
        document.getElementById('scPgSkip').onclick = () => {
            saveState({ loc: 'skipped', notif: 'skipped', at: Date.now() });
            localStorage.setItem(LS_DONE, '1');
            ov.remove();
        };
    }

    // ---------------- settings section ----------------
    function permsSectionHtml() {
        const s = state();
        const chip = v => {
            const map = { granted: ['#166534', 'ALLOWED'], denied: ['#7f1d1d', 'BLOCKED'], skipped: ['#444c56', 'SKIPPED'], unsupported: ['#444c56', 'NOT SUPPORTED'], unavailable: ['#694a04', 'UNAVAILABLE'] };
            const m = map[v] || ['#694a04', ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'غير محدد' : 'NOT SET')];
            return '<span style="background:' + m[0] + ';color:#fff;border-radius:5px;padding:1px 7px;font-size:10px;">' + m[1] + '</span>';
        };
        return '<div class="sc-set-section"><div class="sc-set-title">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'الأذونات والإشعارات' : 'Permissions &amp; Notifications') + '</div>' +
            '<div class="m-row" style="justify-content:space-between;"><span>' + (window.SC_ico||(()=>''))('pin') + ' Location (GPS)</span>' + chip(s.loc) + '</div>' +
            '<div class="m-row" style="justify-content:space-between;"><span>' + (window.SC_ico||(()=>''))('bell') + ' ' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'الإشعارات' : 'Notifications') + '</span>' + chip(s.notif) + '</div>' +
            '<label class="m-row" style="justify-content:space-between;"><span data-ar="إيقاف الموقع تلقائياً عند الثبات 15 دقيقة بدون لمس">الموقع auto-off when stationary 15 min with no touch</span><input type="checkbox" id="scGpsAutoOff"' + (localStorage.getItem('sc_gps_autooff') === '0' ? '' : ' checked') + '></label>' +
            '<div class="m-row"><button class="m-btn blue" id="scPermsAskLoc">Ask Location</button>' +
            '<button class="m-btn blue" id="scPermsAskNotif">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'طلب الإشعارات' : 'Ask Notifications') + '</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scPermsLog">Notification Log (' + log.length + ')</button></div>' +
            '<div class="m-row"><button class="m-btn blue" id="scPermsPrivacy">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'سياسة الخصوصية' : 'Privacy policy') + '</button></div>' +
            ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '<div class="sc-note">الموقع يُطلب على هذا الجهاز فقط. على الآيفون تعمل الإشعارات فقط عند إضافة التطبيق إلى الشاشة الرئيسية (iOS 16.4 أو أحدث)، ولا تعمل في تبويب سفاري عادي.</div></div>' : '<div class="sc-note">Location is requested only on this device. On iPhone, notifications work only when the app is added to the Home Screen (iOS 16.4+); in a plain Safari tab they are unsupported.</div></div>');
    }
    function bindPermsSection() {
        const ao = document.getElementById('scGpsAutoOff');
        if (ao) ao.onchange = () => { try { localStorage.setItem('sc_gps_autooff', ao.checked ? '1' : '0'); } catch (_) {} };
        const ask1 = document.getElementById('scPermsAskLoc');
        if (ask1) ask1.onclick = async () => { const v = await askLocation(); saveState({ loc: v }); show('Location', v, v === 'granted' ? 'ok' : 'warn'); closeModal(); setTimeout(() => typeof openDynamicModal==='function' && openDynamicModal('settings'), 50); };
        const ask2 = document.getElementById('scPermsAskNotif');
        if (ask2) ask2.onclick = async () => { const v = await askNotifications(); saveState({ notif: v }); show('Notifications', v, v === 'granted' ? 'ok' : 'warn'); closeModal(); setTimeout(() => typeof openDynamicModal==='function' && openDynamicModal('settings'), 50); };
        const pv = document.getElementById('scPermsPrivacy');
        if (pv) pv.onclick = () => { showModal('Privacy policy / \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u062e\u0635\u0648\u0635\u064a\u0629', window.SC_privacyHtml()); };
        const lg = document.getElementById('scPermsLog');
        if (lg) lg.onclick = () => {
            const body = log.length ? log.map(i => '<div style="border-bottom:1px solid #30363d;padding:4px 0;"><b>' + i.title + '</b><br><span style="color:#8b949e;">' + i.body + '</span></div>').join('') : '<p>No notifications yet.</p>';
            showModal('Notification Log', '<div style="max-height:50vh;overflow:auto;">' + body + '</div><div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div>');
        };
    }
    // inject the section whenever the Settings modal opens
    const mo = new MutationObserver(() => {
        if (!document.getElementById('scPermsSection') && document.getElementById('scSetSavePrefs')) {
            const anchor = document.getElementById('scSetSavePrefs').closest('.m-row');
            if (anchor) {
                const div = document.createElement('div');
                div.id = 'scPermsSection';
                div.innerHTML = permsSectionHtml();
                anchor.parentNode.insertBefore(div, anchor);
                bindPermsSection();
            }
        }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });

    // ---------------- event wiring (additive) ----------------
    // service worker update
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => show(window.SC_one('\u062a\u0645 \u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u062d\u062f\u064a\u062b', 'Update installed'), window.SC_one('\u0627\u0644\u0625\u0635\u062f\u0627\u0631 \u0627\u0644\u062c\u062f\u064a\u062f \u0633\u064a\u0639\u0645\u0644 \u0639\u0646\u062f \u0627\u0644\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062a\u0627\u0644\u064a.', 'New version active on next load.'), 'ok'));
        navigator.serviceWorker.ready.then(reg => {
            reg.addEventListener('updatefound', () => show(window.SC_one('جاري تنزيل التحديث', 'Update downloading'), window.SC_one('نسخة جديدة من JannahCAD في الطريق.', 'A new version of JannahCAD is on its way.'), 'info'));
        }).catch(() => {});
    }
    // GPS first fix / loss per watch. ONE specific bilingual message per failure, per browser.
    function geoHelp(code) {
        const ua = navigator.userAgent || '';
        const samsung = /SamsungBrowser/i.test(ua), firefox = /Firefox|FxiOS/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua);
        const inApp = /FBAN|FBAV|Instagram|Line\/|Telegram|WhatsApp|MiuiBrowser.*Mobile|; wv\)|\bwv\b/i.test(ua);
        if (!window.isSecureContext) return ['GPS needs HTTPS', 'يعمل الموقع فقط عبر رابط https. Open the https address.'];
        if (code === 1) {
            let how;
            if (inApp) how = 'This looks like an in-app browser (blocks location). Open the link in Chrome or Samsung Internet. / افتح الرابط في Chrome أو Samsung Internet.';
            else if (ios) how = 'iPhone: Settings > Privacy > Location Services > Safari Websites > While Using. / الإعدادات > الخصوصية > خدمات الموقع.';
            else if (samsung) how = 'Samsung Internet: tap the lock icon in the address bar > Permissions > Location > Allow, then tap GPS again. / اضغط أيقونة القفل > الأذونات > الموقع > اسمح.';
            else if (firefox) how = 'Firefox: tap the lock icon > Permissions > Location > Allow. / اضغط القفل > الأذونات > الموقع.';
            else how = 'Chrome: tap the lock icon next to the address > Permissions > Location > Allow, then tap GPS again. If the phone Location switch is off, turn it on. / اضغط القفل بجانب العنوان > الأذونات > الموقع > اسمح.';
            return ['Location blocked / الموقع محظور', how];
        }
        if (code === 2) return ['Location unavailable / الموقع غير متاح', 'No position from the phone (error 2). Turn Location ON (High accuracy) and allow it for this browser.\nلم يصل موقع من الهاتف (الخطأ 2). فعّل الموقع بدقة عالية واسمح به لهذا المتصفح.'];
        return ['GPS still searching', 'No fix yet. Go to open sky and wait, it keeps trying.'];
    }
    window.SC_geoHelp = geoHelp;
    if (geoSupported()) {
        const origWatch = navigator.geolocation.watchPosition.bind(navigator.geolocation);
        navigator.geolocation.watchPosition = function (ok, err, opts) {
            let first = true, wid = null;
            wid = origWatch(pos => {
                if (first) { first = false; show('GPS found', 'Accuracy \u00b1' + Math.round(pos.coords.accuracy || 0) + 'm', 'ok'); }
                ok && ok(pos);
            }, e => {
                const h = geoHelp(e && e.code);
                show(h[0], h[1], e && e.code === 3 ? 'warn' : 'err');
                if (e && e.code === 1) { // denied: stop this watch so the next GPS tap asks the browser again, once
                    try { navigator.geolocation.clearWatch(wid); if (typeof gpsWatchId !== 'undefined' && gpsWatchId === wid) gpsWatchId = null; } catch (_) {}
                }
                err && err(e);
            }, opts);
            return wid;
        };
    }
    // export finished (any anchor download)
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
        if (this.download) { var _arDL = false; try { _arDL = !!window.SC_isAr(); } catch (e) { } show(_arDL ? '\u062c\u0627\u0647\u0632 \u0644\u0644\u062d\u0641\u0638' : 'Export ready', _arDL ? ('\u062a\u0645 \u062a\u0646\u0632\u064a\u0644 ' + this.download) : (this.download + ' downloaded'), 'ok'); }
        return origClick.call(this);
    };

    // ---------------- boot ----------------
    /* v3661 (owner 08:26 + Main 09:02): the permissions gate is NOT shown by itself any more. It covered the board on the
       first open, which the owner forbade ("nothing may cover the screen"). It stays available on request from the
       settings page; nothing opens it automatically. */
    window.SC_showPermGate = gate;

    // ---------------- privacy policy (Google Play: privacy policy text/link inside the app) ----------------
    window.SC_privacyHtml = function () {
        const h = t => '<div style="font-weight:700;margin:12px 0 2px;">' + t + '</div>';
        const p = t => '<div style="margin:0 0 6px;">' + t + '</div>';
        const ar = [
            '\u0644\u0627 \u064a\u0648\u062c\u062f \u062d\u0633\u0627\u0628 \u0648\u0644\u0627 \u062a\u0633\u062c\u064a\u0644\u060c \u0648\u0644\u0627 \u062e\u0627\u062f\u0645 \u0644\u062f\u0649 Jannah Works \u064a\u0633\u062a\u0642\u0628\u0644 \u0628\u064a\u0627\u0646\u0627\u062a\u0643. \u0644\u0627 \u0625\u0639\u0644\u0627\u0646\u0627\u062a \u0648\u0644\u0627 \u062a\u062d\u0644\u064a\u0644\u0627\u062a \u0648\u0644\u0627 \u062a\u062a\u0628\u0639 \u0648\u0644\u0627 SDK \u062e\u0627\u0631\u062c\u064a.',
            '\u0631\u0633\u0648\u0645\u0627\u062a\u0643 \u0648\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0643 \u062a\u0638\u0644 \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643 \u0641\u0642\u0637\u060c \u0648\u062a\u064f\u062d\u0630\u0641 \u0628\u062d\u0630\u0641 \u0627\u0644\u062a\u0637\u0628\u064a\u0642 \u0623\u0648 \u0645\u0633\u062d \u0628\u064a\u0627\u0646\u0627\u062a\u0647.',
            '\u0627\u0644\u0645\u0648\u0642\u0639 \u064a\u064f\u0633\u062a\u062e\u062f\u0645 \u062f\u0627\u062e\u0644 \u0627\u0644\u062c\u0647\u0627\u0632 \u0641\u0642\u0637 \u0644\u0644\u0639\u0631\u0636 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 \u0648\u0627\u0644\u062a\u0648\u0642\u064a\u0639 \u0648\u0627\u0644\u062a\u0642\u0627\u0637 \u0627\u0644\u0646\u0642\u0627\u0637\u060c \u0648\u0644\u0627 \u064a\u064f\u0631\u0633\u0644 \u0625\u0644\u0649 \u0623\u064a \u062c\u0647\u0629 \u0648\u0644\u0627 \u064a\u064f\u062e\u0632\u0651\u0646 \u0639\u0644\u0649 \u0623\u064a \u062e\u0627\u062f\u0645.',
            '\u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0627\u0644\u0648\u062d\u064a\u062f \u0628\u0627\u0644\u0634\u0628\u0643\u0629: \u0627\u0644\u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u062a\u062d\u062f\u064a\u062b \u0639\u0644\u0649 GitHub. \u0644\u0627 \u0628\u064a\u0639 \u0648\u0644\u0627 \u0645\u0634\u0627\u0631\u0643\u0629 \u0644\u0623\u0646\u0646\u0627 \u0644\u0627 \u0646\u062d\u062a\u0641\u0638 \u0628\u0623\u064a \u0628\u064a\u0627\u0646\u0627\u062a.'
        ];
        return '<div style="max-height:60vh;overflow:auto;line-height:1.6;">' +
            p('<b>JannahCAD</b> \u00b7 com.surveycad.pro2 \u00b7 Jannah Works \u00b7 12 Dec 2026') +
            h('1) No collection, no servers') +
            p('No account and no sign-up. Jannah Works runs no server that receives user data. No ads, no analytics, no tracking, no third-party SDK.') +
            h('2) Stored on this device only') +
            p('Your drawings and files, your settings (coordinate system, precision, snap, language, colours, button order), and the points and measurements inside a drawing stay in the app storage on this device. Nothing is uploaded, and everything is erased when you uninstall the app or clear its data.') +
            h('3) Location (GPS)') +
            p('Asked only when needed: position on the drawing, stakeout, GPS point capture. Coordinates are used on this device only, are never sent to Jannah Works or any third party, and are never stored on a server. No background location and no movement tracking. You can deny it and keep using everything else.') +
            h('4) Notifications') +
            p('Local to this device only (export finished, GPS found, update ready). Never used for marketing.') +
            h('5) Network connections') +
            p('Only to our update repository on GitHub (jannahworksapp.github.io, raw.githubusercontent.com) to check for and download a newer version. GitHub sees your IP as any website would. The app sends no information about you and no part of your drawings, points or location. All survey, drawing and calculation tools work offline.') +
            h('6) Permissions') +
            p('Location (fine and coarse): GPS, stakeout, point capture, on-device only. Internet and network state: update check. Storage: the project files you choose. No contacts, messages, photos, camera or microphone.') +
            h('7) No sale, no sharing') +
            p('We do not sell, share or rent your data, because we hold none.') +
            h('8) Children') +
            p('A professional engineering tool. No data is collected from any user, child or adult.') +
            h('9) Deleting your data') +
            p('No account to delete. Uninstall the app, or Android Settings > Apps > JannahCAD > Storage > Clear data. We keep no copy.') +
            h('10) Contact') +
            p('jannahworksapp@gmail.com') +
            h('\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u062e\u0635\u0648\u0635\u064a\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064a\u0629') +
            '<div dir="rtl" style="text-align:right;">' + ar.map(p).join('') + '</div>' +
            '<div style="margin-top:12px;font-size:.85em;opacity:.85;">' +
            '<a href="privacy.html" target="_blank" rel="noopener" style="color:#58a6ff;">Full policy / \u0627\u0644\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0643\u0627\u0645\u0644\u0629</a>' +
            ' \u00b7 jannahworksapp@gmail.com</div>' +
            '<div class="m-row"><button class="m-btn red" onclick="closeModal()">Close</button></div></div>';
    };
})();

// ===== js/importplus.js =====
// SurveyCAD Pro - IMPORT PLUS (additive): workbook-parity pastes the original
// text importer misread or ignored: NMEA GGA, bare "E N Z" (XYZ) lines,
// Carlson RW5 "GS" lines, and GPX <wpt> text. Lines it recognises are consumed
// here; everything else goes to the ORIGINAL parseImportedText untouched.
(function () {
    const orig = window.parseImportedText;
    if (typeof orig !== 'function') return;
    const NUM = '[+-]?\\d+(?:\\.\\d+)?';
    const xyzRe = new RegExp('^(' + NUM + ')[\\s,;\\t]+(' + NUM + ')(?:[\\s,;\\t]+(' + NUM + '))?$');
    function nmeaDeg(v, hemi) {
        const d = Math.floor(parseFloat(v) / 100), m = parseFloat(v) - d * 100;
        const x = d + m / 60;
        return (hemi === 'S' || hemi === 'W') ? -x : x;
    }
    window.parseImportedText = function (raw) {
        if (!raw || !raw.trim()) return orig(raw);
        // v283 (Main 01:42): KML is not a bare-coordinate table. This line scanner used to read every
        // "<coordinates>" tuple line as "lon,lat,z" XYZ and plot raw degrees as metres, while the KML parser
        // also read the same file: one file gave loose points AND the real shapes. XML goes straight to the KML parser.
        if (/<coordinates[\s>]/i.test(raw) || /<Placemark[\s>]/i.test(raw) || /<kml[\s>]/i.test(raw)) return orig(raw);
        const keep = [], add = [];
        const pushLL = (id, lat, lon, z, code) => {
            const g = latLonToGrid(lat, lon, activeCoordSys);
            add.push({ type: 'point', id, e: g.e, n: g.n, z: z || 0, code, layer: 'POINTS' });
        };
        // GPX text: wpt elements
        const gpx = raw.match(/<wpt\b[^>]*>[\s\S]*?<\/wpt>/g);
        if (gpx && !raw.includes('<coordinates>')) {
            gpx.forEach((w, i) => {
                const la = w.match(/lat="([^"]+)"/), lo = w.match(/lon="([^"]+)"/), el = w.match(/<ele>([^<]+)</), nm = w.match(/<name>([^<]+)</), cm = w.match(/<cmt>([^<]*)</);
                if (la && lo) pushLL(nm ? nm[1] : 'WPT' + (i + 1), parseFloat(la[1]), parseFloat(lo[1]), el ? parseFloat(el[1]) : 0, cm ? cm[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&') : '');
            });
            raw = '';
        }
        let n = add.length;
        raw.split(/\r?\n/).forEach(line => {
            const l = line.trim();
            if (!l) return;
            if (/^\s*(#|\/\/)/.test(line)) { window.SC_commentLines = (window.SC_commentLines || 0) + 1; return; } // v263b: comment lines are not data on this route either
            let m;
            if (/^\$G[NPL]GGA,/.test(l)) {
                const f = l.split(',');
                if (f[2] && f[4]) { n++; pushLL('GGA' + n, nmeaDeg(f[2], f[3]), nmeaDeg(f[4], f[5]), parseFloat(f[9]) || 0, 'NMEA'); return; }
            }
            if ((m = l.match(new RegExp('^GS,PN([^,]*),N\\s*(' + NUM + '),E\\s*(' + NUM + '),EL\\s*(' + NUM + ')(?:,--(.*))?$')))) {
                add.push({ type: 'point', id: m[1], e: parseFloat(m[3]), n: parseFloat(m[2]), z: parseFloat(m[4]), code: (m[5] || '').trim(), layer: 'POINTS' });
                return;
            }
            if ((m = l.match(xyzRe)) && /\.\d/.test(m[1] + m[2]) && !(/^\d+$/.test(m[1]) && /\.\d/.test(m[2]) && /\.\d/.test(m[3] || ''))) { // v263b: id E N is a point table, not bare XYZ
                n++;
                add.push({ type: 'point', id: '', fromFile: true, e: parseFloat(m[1]), n: parseFloat(m[2]), z: m[3] ? parseFloat(m[3]) : 0, code: '', layer: 'POINTS' });
                return;
            }
            keep.push(line);
        });
        if (add.length) {
            saveHistory();
            add.forEach(e => entities.push(e));
            cmdPrompt.innerText = 'IMPORTED ' + add.length + (add.length === 1 ? ' POINT' : ' POINTS') + ' (NMEA/XYZ/RW5/GPX)';
        }
        if (keep.length) orig(keep.join('\n'));
        else if (add.length) { zoomExtents(); render(); }
    };
})();

// ===== js/encoding.js =====
// SurveyCAD Pro - FILE ENCODING GUARD (additive). Imported text files were always
// decoded as UTF-8, so Arabic DXF/CSV saved as Windows-1256 (AutoCAD ANSI_1256) became
// U+FFFD "?" diamonds, and binary files (DWG) were parsed as text giving garbage names.
// This wraps FileReader.readAsText: detects DWG/binary, decodes UTF-8 strictly,
// falls back to the DXF $DWGCODEPAGE (default windows-1256), expands DXF \U+XXXX escapes.
(function () {
    const orig = FileReader.prototype.readAsText;
    const CP = { ANSI_1256: 'windows-1256', ANSI_1252: 'windows-1252', ANSI_1250: 'windows-1250', ANSI_1251: 'windows-1251',
        ANSI_1253: 'windows-1253', ANSI_1254: 'windows-1254', ANSI_1255: 'windows-1255', ANSI_1257: 'windows-1257', ANSI_936: 'gbk', UTF8: 'utf-8' };
    function note(t) { try { cmdPrompt.innerText = t; } catch (_) {} try { alert(t); } catch (_) {} }
    function decode(u8, name) {
        const head = String.fromCharCode.apply(null, u8.subarray(0, 6));
        if (/^AC10/.test(head) || /\.dwg$/i.test(name)) return { err: 'DWG is a binary AutoCAD format and cannot be read here. In AutoCAD use SAVEAS > DXF (any version) or export points as CSV/TXT, then import that.' };
        // v274 (Main 12:55): a UTF-16 BOM is checked BEFORE the NUL scan; every UTF-16 file has a NUL per Latin character (Excel 'Unicode Text')
        if (u8[0] === 0xFF && u8[1] === 0xFE) return { text: new TextDecoder('utf-16le').decode(u8.subarray(2)) };
        if (u8[0] === 0xFE && u8[1] === 0xFF) return { text: new TextDecoder('utf-16be').decode(u8.subarray(2)) };
        let nul = 0; const n = Math.min(u8.length, 4096);
        for (let i = 0; i < n; i++) if (u8[i] === 0) nul++;
        if (nul > 8) return { err: (window.SC_one
            ? window.SC_one('هذا الملف ثنائي وليس نصاً. صدّره كملف DXF أو CSV أو TXT ثم استورده.', 'This file is binary, not text. Export it as DXF, CSV or TXT and import that.')
            : 'This file is binary, not text. Export it as DXF, CSV or TXT and import that.') };   /* v3938: one language, not two - the bilingual pair printed the same Arabic line twice */
        let start = 0;
        if (u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) start = 3;
        if (u8[0] === 0xFF && u8[1] === 0xFE) return { text: new TextDecoder('utf-16le').decode(u8.subarray(2)) };
        if (u8[0] === 0xFE && u8[1] === 0xFF) return { text: new TextDecoder('utf-16be').decode(u8.subarray(2)) };
        let text;
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(u8.subarray(start)); }
        catch (_) {
            const ascii = new TextDecoder('latin1').decode(u8.subarray(0, Math.min(u8.length, 20000)));
            const m = ascii.match(/\$DWGCODEPAGE\s+3\s+(\S+)/i);
            const label = (m && CP[m[1].toUpperCase()]) || 'windows-1256';
            text = new TextDecoder(label).decode(u8);
        }
        if (/\.dxf$/i.test(name) || /^\s*0\s+SECTION/.test(text.slice(0, 40))) {
            text = text.replace(/\\U\+([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
        }
        if (/\.(csv|txt|xyz|pnt|dat|asc|prn|pts)$/i.test(name)) {
            // v78: surveyors' point files typed or exported on an Arabic phone: Arabic-Indic/Persian digits and separators -> ASCII
            // v274: only tokens that are entirely numeric are converted; ids/codes like ن١, P١٢, بلك١ keep their digits exactly
            text = text.replace(/[^\s,;\t"\u060C]+/g, tk => /^[\d\u0660-\u0669\u06F0-\u06F9\u066B\u066C.+\-\u2212]+$/.test(tk) ? tk.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => { const x = c.charCodeAt(0); return String(x >= 0x6F0 ? x - 0x6F0 : x - 0x660); }) : tk)
                       .replace(/(\d)\u066B(?=\d)/g, '$1.').replace(/\u060C/g, ',').replace(/\u066C/g, '');
        }
        return { text: text.replace(/\uFFFD/g, '') };
    }
    FileReader.prototype.readAsText = function (blob) {
        if (!blob || !blob.arrayBuffer) return orig.apply(this, arguments);
        const self = this, name = blob.name || '';
        blob.arrayBuffer().then(buf => {
            const r = decode(new Uint8Array(buf), name);
            if (r.err) { try { alert(r.err); } catch (_) { } try { closeModal(); } catch (_) { } return; }   /* v3939 (Main 27 Dec 00:10): one surface - the OK box only, not the box AND the command line */   /* v3938: a corrupt file must not leave the import sheet open */
            // v288 (Main 05:03): the wrapper also has to answer like a real FileReader: callers that read
            // rd.result (My Drawings > Open .scad) got undefined and rejected every valid file. Set the
            // reader's own result (FileReader.result is a read-only getter, so define it) and hand the reader
            // itself to onload, so both rd.result and ev.target.result work.
            try { Object.defineProperty(self, 'result', { value: r.text, configurable: true }); }
            catch (_) { try { self.result = r.text; } catch (_) { } }
            if (typeof self.onload === 'function') self.onload({ target: self, currentTarget: self });
        });
    };
    window.SC_decodeBytes = decode;
})();

// DXF TEXT / MTEXT / ARC import (parseDXF only read POINT, LINE, CIRCLE, polylines, so the
// point-number labels of an AutoCAD drawing were dropped). Additive post-pass.
(function () {
    const origDXF = window.parseDXF;
    if (typeof origDXF !== 'function') return;
    window.parseDXF = function (raw) {
        const before = entities.length;
        origDXF.apply(this, arguments);
        try {
            /* v3780: this pass used to split the whole file again; it reads the shared pair scan instead (values untrimmed,
               exactly what the split gave it, \r already removed). Same pairs, same order, same result. */
            const _sc = window.SC_dxfScan(raw), L = null; let inEnt = false, cur = null, nT = 0, nA = 0;
            const num = v => { if (v === undefined || v === '') return 0; const x = parseFloat(v); return isNaN(x) ? NaN : x; };
            /* the TEXT/ARC post-pass rebuilt each entity from the record and dropped its colour, so every text it built came
               back BYLAYER and took the layer colour (white) instead of the colour the file gave it (measured on
               JannahCAD_Project.dxf: 2,512 of 7,431 texts lost their colour, the vertical column's labels among them). */
            const col = () => { try { const t4 = cur['420']; if (t4 !== undefined) { const v = parseInt(t4, 10); if (isFinite(v) && v >= 0) return '#' + (v & 0xFFFFFF).toString(16).padStart(6, '0'); } const k = parseInt(cur['62'], 10); if (isFinite(k) && k >= 1 && k <= 255 && window.SC_aciHex) { const h = window.SC_aciHex(k); if (h) return h; } } catch (_) { } return undefined; };
            const clean = t => t.replace(/%%%/g, '\u0001').replace(/\\P/g, ' ').replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').replace(/%%[uUoO]/g, '').replace(/%%[dD]/g, '\u00B0').replace(/%%[pP]/g, '\u00B1').replace(/%%[cC]/g, '\u00D8').replace(/\u0001/g, '%'); /* v3486: no trim - a DXF text keeps its leading and trailing spaces */
            const flush = () => {
                if (!cur) return;
                const lay = (cur['8'] || 'TEXT').toUpperCase();
                if (!layers.has(lay)) layers.set(lay, { color: '#8b949e', visible: true, locked: false });
                if (cur.k === 'TEXT' || cur.k === 'MTEXT') {
                    const txt = clean((cur['3'] || '') + (cur['1'] || ''));
                    if (txt) {
                        // v257 (item 14): read the justification and width factor the exporter writes, so a DXF that comes back
                        // keeps its alignment instead of every text returning left. 72: 0 left, 1 centre, 2 right. 73: 0 baseline, 1 bottom, 2 middle, 3 top.
                        const h72 = parseInt(cur['72'], 10), h73 = parseInt(cur['73'], 10), w41 = parseFloat(cur['41']);
                        entities.push({ type: 'text', text: txt, e: num(cur['10']), n: num(cur['20']), z: num(cur['30']), h: num(cur['40']) || 1, angle: num(cur['50']) * Math.PI / 180,
                            ha: h72 === 1 ? 'center' : (h72 === 2 ? 'right' : undefined),
                            va: h73 === 3 ? 'top' : (h73 === 2 ? 'middle' : (h73 === 1 ? 'bottom' : undefined)),
                            wf: (isFinite(w41) && w41 > 0 && Math.abs(w41 - 1) > 0.001) ? w41 : undefined,
                            layer: lay, color: col() }); nT++;
                    }
                } else if (cur.k === 'ARC') {
                    entities.push({ type: 'arc', center: { e: num(cur['10']), n: num(cur['20']), z: num(cur['30']) }, radius: num(cur['40']), startAngle: -num(cur['50']) * Math.PI / 180, endAngle: -num(cur['51']) * Math.PI / 180, ccw: true, layer: lay, color: col() }); nA++;
                }
                cur = null;
            };
            for (let i = 0; i < _sc.n; i++) {
                const c = _sc.codes[i];
                const rawV = _sc.vals[i]; const v = rawV.trim();
                /* v3486: codes 1 and 3 are the text itself - they are stored exactly as the file holds them, spaces included.
                   Every other code is a number, a name or a flag, where the trim is harmless and the old behaviour stays. */
                if (!inEnt) { if (c === 2 && v === 'ENTITIES') inEnt = true; continue; }
                if (c === 0) { flush(); if (v === 'ENDSEC') { inEnt = false; continue; } if (v === 'TEXT' || v === 'MTEXT' || v === 'ARC') cur = { k: v }; continue; }
                if (cur && !(cur[String(c)] !== undefined && c !== 3)) cur[String(c)] = (c === 1 || c === 3) ? rawV : v;
            }
            flush();
            if (nT || nA) { render(); cmdPrompt.innerText += ' + ' + nT + ' TEXT, ' + nA + ' ARC'; }
        } catch (e) { console.warn('DXF text pass', e); }
    };
})();

// v283 (Main 02:28): AutoCAD control codes in drawing text - %%C diameter, %%D degree, %%P plus/minus, %%% percent,
// %%u / %%o underline / overline toggles (dropped). One owner for the rule, used by the DXF reader and the DWG adapter.
window.SC_acadText = function (t) {
    if (t == null) return t;
    return String(t)
        .replace(/%%%/g, '\u0001')
        .replace(/%%[cC]/g, '\u00D8')
        .replace(/%%[dD]/g, '\u00B0')
        .replace(/%%[pP]/g, '\u00B1')
        .replace(/%%[uUoO]/g, '')
        .replace(/\u0001/g, '%');
};

// ===== js/fonts.js =====
// StakeCAD Survey - LABEL FONTS (additive). Device (system) Arabic fonts only, nothing bundled (v156). Applies to every canvas label (point names, codes, TEXT, notes).
// Default = same Arial as before, with Arabic glyph fallback to Naskh so Arabic never shows boxes.
(function () {
    const css = document.createElement('style');
    css.textContent =
        "@font-face{font-family:'SC Naskh';src:url(fonts/NotoNaskhArabic-700-arabic.woff2) format('woff2'),url(fonts/NotoNaskhArabic-700-latin.woff2) format('woff2'),local('Noto Naskh Arabic'),local('Droid Arabic Naskh'),local('Traditional Arabic'),local('Geeza Pro'),local('Arial');font-weight:bold;}" +
        "@font-face{font-family:'SC Kufi';src:local('Noto Kufi Arabic'),local('Droid Arabic Kufi'),local('Tahoma'),local('Geeza Pro'),local('Arial');font-weight:bold;}" +
        "@font-face{font-family:'SC SansAr';src:local('Noto Sans Arabic'),local('Roboto'),local('Tahoma'),local('Geeza Pro'),local('Arial');font-weight:bold;}";
    document.head.appendChild(css);
    const FONTS = {
        auto:  { t: 'Auto (Naskh + Latin)', f: "'SC Naskh', Arial, sans-serif", m: "'SC Naskh', monospace" },
        naskh: { t: 'Naskh (Arabic classic)', f: "'SC Naskh', Arial, serif", m: "'SC Naskh', monospace" },
        kufi:  { t: 'Kufi (Arabic modern)', f: "'SC Kufi', Arial, sans-serif", m: "'SC Kufi', monospace" },
        sansar:{ t: 'Sans Arabic (clean)', f: "'SC SansAr', Arial, sans-serif", m: "'SC SansAr', monospace" },
        mono:  { t: 'Mono (CAD style)', f: "monospace, 'SC Naskh'", m: "monospace, 'SC Naskh'" }
    };
    function apply(k) {
        const o = FONTS[k] || FONTS.auto;
        window.SC_fontFamily = o.f; window.SC_fontMono = o.m;
        try { localStorage.setItem('sc_font', k); } catch (_) {}
        window.SC_fontKey = k;
        if (document.fonts && document.fonts.load) {
            Promise.all(['SC Naskh', 'SC Kufi', 'SC SansAr'].map(n => document.fonts.load('bold 14px "' + n + '"', '\u0627 1'))).then(() => { try { render(); } catch (_) {} }).catch(() => {});
        }
        try { render(); } catch (_) {}
    }
    let saved = 'auto'; try { saved = localStorage.getItem('sc_font') || 'auto'; } catch (_) {}
    apply(saved);
    function hookSettings() {
        const orig = modalHandlers.get('settings');
        if (!orig) return;
        modalHandlers.set('settings', function () {
            orig.apply(this, arguments);
            const secs = document.querySelectorAll('.sc-set-section');
            const last = secs[secs.length - 1];
            if (!last || document.getElementById('scFontSec')) return;
            const d = document.createElement('div');
            d.className = 'sc-set-section'; d.id = 'scFontSec';
            d.innerHTML = '<div class="sc-set-title">Label Font</div><div class="sc-chips">' +
                Object.keys(FONTS).map(k => '<button class="sc-chip' + (k === window.SC_fontKey ? ' on' : '') + '" data-f="' + k + '">' + FONTS[k].t + '</button>').join('') +
                '</div><div class="sc-note" style="font-family:' + window.SC_fontFamily + ';font-weight:bold;direction:ltr;">PS-5 \u2022 Manhole 12</div>' +
                ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '<div class="sc-note">الحجم يتبع إعداد ارتفاع النص أعلاه. الخطوط مضمّنة وتعمل دون إنترنت.</div>' : '<div class="sc-note">Size follows the text-height setting above (meters at Auto-Scale). Fonts are bundled, work offline.</div>');
            last.parentNode.insertBefore(d, last.nextSibling);
            d.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { apply(b.getAttribute('data-f')); modalHandlers.get('settings')(); });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(hookSettings, 0)); else setTimeout(hookSettings, 0);
    try { window.SC_ptStyle = localStorage.getItem('sc_ptstyle') || 'circx'; window.SC_ptSize = +(localStorage.getItem('sc_ptsize') || 5); } catch (_) {}
    function hookPt() {
        const orig = modalHandlers.get('settings'); if (!orig) return;
        modalHandlers.set('settings', function () {
            orig.apply(this, arguments);
            const fs = document.getElementById('scFontSec'); if (!fs || document.getElementById('scPtSec')) return;
            const d = document.createElement('div'); d.className = 'sc-set-section'; d.id = 'scPtSec';
            const S = [['circx', 'Circle+X (default)'], ['dot', 'Dot'], ['plus', 'Plus +'], ['x', 'X'], ['circdot', 'Circle+dot']];
            d.innerHTML = '<div class="sc-set-title">Point marker (like PDMODE)</div><div class="sc-chips">' +
                S.map(o => '<button class="sc-chip' + (window.SC_ptStyle === o[0] ? ' on' : '') + '" data-s="' + o[0] + '">' + o[1] + '</button>').join('') + '</div><div style="height:8px"></div><div class="sc-chips">' +
                [3, 5, 8, 12].map(n => '<button class="sc-chip' + (window.SC_ptSize === n ? ' on' : '') + '" data-z="' + n + '">' + n + ' px</button>').join('') + '</div>';
            fs.parentNode.insertBefore(d, fs.nextSibling);
            d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { window.SC_ptStyle = b.dataset.s; try { localStorage.setItem('sc_ptstyle', window.SC_ptStyle); } catch (_) {} render(); modalHandlers.get('settings')(); });
            d.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { window.SC_ptSize = +b.dataset.z; try { localStorage.setItem('sc_ptsize', b.dataset.z); } catch (_) {} render(); modalHandlers.get('settings')(); });
        });
    }
    /* v158: point style moved to Points > Point Size */
    window.SC_setFont = apply;
})();

// ===== js/pan.js =====
// SurveyCAD Pro - FINGER PAN (additive). AutoCAD mobile / Maps behavior:
//  * idle (SELECT, nothing waiting for a point): one-finger drag PANS the drawing, with inertia.
//    (Window-select stays available: Settings > Drag mode = "Window select", or the Window tool.)
//  * during a command: one finger still moves the crosshair (precise pick); TWO fingers pan + pinch zoom.
//  * lifting one finger after a pinch never places a point by accident.
(function () {
    window.SC_dragMode = (function () { try { return localStorage.getItem('sc_dragmode') || 'window'; } catch (_) { return 'window'; } })();
    let st = null, multi = false, raf = 0;
    let vx = 0, vy = 0, lastT = 0;
    function stopInertia() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    function canPan1() { return ((activeTool === 'select' && window.SC_dragMode === 'pan') || (window.SC_panOn && (activeTool === 'select' || activeTool === 'pan'))) && !window.SC_gripDragActive; }
    // a cancelled touch (system gesture, palm, notification pull) must never leave pan locked
    function resetAll() { multi = false; st = null; window.SC_skipTap = false; window.SC_gripDragActive = false; try { isDragging = false; showCrosshair = false; initialPinchDist = null; } catch (_) {} }
    canvas.addEventListener('touchcancel', () => { resetAll(); try { render(); } catch (_) {} }, { passive: true });
    window.addEventListener('blur', resetAll);
    canvas.addEventListener('touchstart', e => {
        if (e.touches.length === 1) { window.SC_skipTap = false; multi = false; }
        stopInertia();
        if (e.touches.length >= 2) { multi = true; st = null; return; }
        multi = false;
        const t = e.touches.item(0);
        st = { x: t.clientX, y: t.clientY, moved: false, D: 0 };
        vx = vy = 0; lastT = performance.now();
    }, { passive: true });
    canvas.addEventListener('touchmove', e => {
        if (e.touches.length >= 2) { multi = true; window.SC_skipTap = true; vx = vy = 0; return; }
        if (multi) { window.SC_skipTap = true; return; } // one finger left after a pinch
        if (!st || !canPan1()) return;
        const t = e.touches.item(0);
        const dx = t.clientX - st.x, dy = t.clientY - st.y;
        if (!st.moved && Math.hypot(dx, dy) < 8) return;
        if (!st.moved && window.SC_hitGripAt && window.SC_hitGripAt(st.x, st.y)) return;
        st.moved = true;
        window.SC_skipTap = true;          // a pan is not a tap-select
        offsetX += dx; offsetY += dy; st.D += Math.hypot(dx, dy);
        const now = performance.now(), dt = Math.max(1, now - lastT);
        vx = 0.8 * vx + 0.2 * (dx / dt * 16); vy = 0.8 * vy + 0.2 * (dy / dt * 16);
        lastT = now; st.x = t.clientX; st.y = t.clientY;
        try { followGps = false; } catch (_) {}
        render();
    }, { passive: true });
    canvas.addEventListener('touchend', e => {
        if (e.touches.length === 0) {
            if (multi) { multi = false; st = null; return; }
            if (st && st.moved && (Math.abs(vx) > 1 || Math.abs(vy) > 1) && performance.now() - lastT < 80) {
                const cap = 0.5 * st.D; let run = 0; // A10: the coast after release never exceeds half of the dragged distance (total <= 1.5x the finger)
                const step = () => {
                    vx *= 0.93; vy *= 0.93;
                    if (Math.abs(vx) < 0.3 && Math.abs(vy) < 0.3) { raf = 0; return; }
                    run += Math.hypot(vx, vy); if (run > cap) { raf = 0; return; }
                    offsetX += vx; offsetY += vy; render();
                    raf = requestAnimationFrame(step);
                };
                raf = requestAnimationFrame(step);
            }
            st = null;
        }
    }, { passive: true });

    function hookSettings() {
        const orig = modalHandlers.get('settings'); if (!orig) return;
        modalHandlers.set('settings', function () {
            orig.apply(this, arguments);
            if (document.getElementById('scDragSec')) return;
            const secs = document.querySelectorAll('.sc-set-section'); const last = secs[secs.length - 1]; if (!last) return;
            const d = document.createElement('div'); d.className = 'sc-set-section'; d.id = 'scDragSec';
            d.innerHTML = '<div class="sc-set-title">One-finger drag (no command)</div><div class="sc-chips">' +
                [['pan', ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تحريك (مثل الفأرة)' : 'Pan (like a mouse)')], ['window', ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'تحديد بنافذة' : 'Window select')]].map(o => '<button class="sc-chip' + (window.SC_dragMode === o[0] ? ' on' : '') + '" data-d="' + o[0] + '">' + o[1] + '</button>').join('') +
                '</div><div class="sc-note">' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? 'إصبعان دائمًا يقومان بالتحريك والتكبير، حتى أثناء الأوامر.' : 'Two fingers always pan + pinch-zoom, also during commands.') + '</div>';
            last.parentNode.insertBefore(d, last.nextSibling);
            d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { window.SC_dragMode = b.getAttribute('data-d'); try { localStorage.setItem('sc_dragmode', window.SC_dragMode); } catch (_) {} modalHandlers.get('settings')(); });
        });
    }
    setTimeout(hookSettings, 50);
})();

// UNDO inside a running command removes the LAST PICKED POINT first (AutoCAD "U" option /
// FastView step-back) instead of undoing an older, already finished drawing action.
(function () {
    const prev = window.undo;
    window.undo = function () {
        if (stepPoints.length > 0 && activeTool !== 'select' && activeTool !== 'pan') {
            /* v3563 (Main): a placed COPY keeps its base point for the next placement, so this press used to remove
               that spent base point and change nothing on screen - one Undo after a copy looked dead. Now, when a copy
               has been placed, this press leaves the copy loop and undoes the copy itself, exactly like MOVE. */
            if (window.SC_copyPlaced && activeTool === 'selCopy') {
                window.SC_copyPlaced = 0;
                try { if (window.SC_enterSelectMode) window.SC_enterSelectMode('COPY: undo'); } catch (_) { }
                stepPoints = new Array();
                return prev.apply(this, arguments);
            }
            stepPoints = stepPoints.slice(0, -1);
            cmdPrompt.innerText = window.SC_one('تراجع: حُذفت آخر نقطة (' + stepPoints.length + ' متبقية). اختر النقطة التالية.', 'UNDO: last point removed (' + stepPoints.length + ' kept). Pick the next point.');
            render();
            return;
        }
        return prev.apply(this, arguments);
    };
})();

// GPS STATUS: say exactly what is missing (permission / phone location off / no signal), with a timeout.
(function () {
    const orig = window.locateMe;
    if (typeof orig !== 'function') return;
    async function permState() { try { return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (_) { return 'unknown'; } }
    window.locateMe = function () {
        const hadFix = (typeof liveGpsPos !== 'undefined' && !!liveGpsPos);
        const r = orig.apply(this, arguments);
        // v284 (Main): with a fix already on screen the honest message is CENTERED ON YOU +/-X m, which centerOnGps
        // has just written; the permission text below used to overwrite it with "searching for satellites".
        if (hadFix) return r;
        (async () => {
            const ps = await permState();
            const h = window.SC_geoHelp;
            if (ps === 'denied' && h) { cmdPrompt.innerText = 'GPS: permission DENIED. ' + h(1)[1]; return; }
            if (ps === 'prompt') { cmdPrompt.innerText = 'GPS: tap ALLOW on the browser location question.'; }
            else cmdPrompt.innerText = 'GPS: permission OK, searching for satellites (stay in open sky)...';
            setTimeout(() => {
                if (typeof liveGpsPos !== 'undefined' && liveGpsPos) return;
                permState().then(s2 => {
                    if (s2 === 'denied' && h) cmdPrompt.innerText = 'GPS: permission DENIED. ' + h(1)[1];
                    else if (s2 === 'granted') cmdPrompt.innerText = 'GPS: permission OK but NO FIX after 20 s. Turn on phone Location (High accuracy) and go to open sky.';
                    else cmdPrompt.innerText = 'GPS: no answer after 20 s. You did not allow location, or the browser blocks it here.';
                });
            }, 20000);
        })();
        return r;
    };
})();

// ===== js/autoupdate.js =====
// StakeCAD Survey - AUTO UPDATE (additive). A new version lands without a manual refresh:
// checks for a new service worker on load, on returning to the app and every 5 minutes;
// when one is waiting it is activated ONLY at a safe moment (no command running, no dialog open,
// no touch in the last 4 s), the project is saved first, and the existing controllerchange reload runs.
(function () {
    if (!('serviceWorker' in navigator)) return;
    let lastTouch = Date.now(), pending = false, told = false, regRef = null;
    ['touchstart', 'mousedown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { lastTouch = Date.now(); }, true));
    const safe = () => {
        try {
            if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') return false;
            if (typeof stepPoints !== 'undefined' && stepPoints.length > 0) return false;
            const m = document.getElementById('universalModal');
            if (m && getComputedStyle(m).display !== 'none') return false;
        } catch (_) {}
        return Date.now() - lastTouch > 4000;
    };
    // v252: the download itself starts only from this tap (Mando: never download or apply on its own).
    // v260: the update is one deterministic step. The reload is sent only after the NEW worker really controls
    // this page (controllerchange), never on a fixed timer and never while an old worker still controls it, and
    // the version that comes back is checked: a page that reloads onto the old version says so instead of
    // looking like a finished update.
    const UPD_FAIL = 'The update did not finish: the app is still on {v}. Tap UPDATE again.';
    const UPD_NONE = 'No new version is ready yet. Nothing was changed.';
    // v260: the target is the version the user was SHOWN (SC_updAvail). A probe answered from the cache when
    // the network is gone can only be older, so it never replaces the shown target.
    const updNum = v => { const m = /(\d+)/.exec(String(v || '')); return m ? +m[1] : -1; };
    const updPick = (shown, probed) => {
        if (shown && probed) return updNum(probed) >= updNum(shown) ? probed : shown;
        return shown || probed || '';
    };
    // v285 (Main 03:23): a new build can already be installed AND active behind this page before the tap - then there
    // is no waiting worker. Its cache being complete (version.js inside says this version, index.html present) is what
    // says the update really landed, so the tap reloads onto it instead of reporting a failure.
    const updCacheOK = async v => {
        try {
            if (!v || !(await caches.has('sc-' + v))) return false;
            const c = await caches.open('sc-' + v);
            const a = await c.match('./js/version.js'), b = await c.match('./index.html');
            if (!a || !b) return false;
            const t = await a.text();
            return t.indexOf("'" + v + "'") >= 0 || t.indexOf('"' + v + '"') >= 0;
        } catch (_) { return false; }
    };
    function goUpdate() {
        window.SC_updTap = true;
        let fired = false;
        const say = s => { try { window.SC_toast(window.SC_tv(s, { v: window.SC_VERSION }), 12000); } catch (_) {} };
        const fail = s => {
            if (fired) return; fired = true;
            try { window.SC_reloadForUpdate = null; } catch (_) {}
            try { window.SC_updTap = false; } catch (_) {}
            try { sessionStorage.removeItem('sc_upd_want'); } catch (_) {}
            say(s);
        };
        const land = () => {
            if (fired) return; fired = true;
            try { window.SC_reloadForUpdate = null; } catch (_) {}
            try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {}
            const r = SC_reloadOnce(null, true);
            if (r === false) fail(UPD_FAIL);
        };
        // the version we are moving to, from the network probe (never the cache)
        const target = () => (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => {
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            return m && m[1] ? m[1] : (window.SC_updAvail || '');
        }).catch(() => window.SC_updAvail || '');
        const installed = w => new Promise(res => {
            if (!w) return res(null);
            if (w.state === 'installed' || w.state === 'activated') return res(w);
            const t = setTimeout(() => res(w.state === 'installed' ? w : null), 30000);
            w.addEventListener('statechange', () => { if (w.state === 'installed' || w.state === 'activated') { clearTimeout(t); res(w); } });
        });
        // resolves true only when a DIFFERENT worker took control of this page
        const controlled = before => new Promise(res => {
            const t0 = Date.now();
            const poll = () => {
                let c = null; try { c = navigator.serviceWorker.controller; } catch (_) {}
                if (c && c !== before) return res(true);
                if (Date.now() - t0 > 20000) return res(false);
                setTimeout(poll, 250);
            };
            poll();
        });
        navigator.serviceWorker.getRegistration().then(async reg => {
            if (!reg) return fail(UPD_NONE);
            const before = navigator.serviceWorker.controller;
            let w = reg.waiting || (reg.installing ? await installed(reg.installing) : null);
            if (!w) {
                try { await reg.update(); } catch (_) {}
                w = reg.waiting || (reg.installing ? await installed(reg.installing) : null);
            }
            if (!w) {
                // v285: the new build may already be the one running behind this page (its worker activated before the
                // tap). If its cache is complete and the network serves it, reload onto it - that is a finished update.
                const live = await target();
                if (live && live !== (window.SC_VERSION || '') && await updCacheOK(live)) {
                    try { sessionStorage.setItem('sc_upd_want', live); } catch (_) {}
                    return land();
                }
                return fail(UPD_NONE);
            }
            const want = updPick(window.SC_updAvail, await target());
            try { if (want) sessionStorage.setItem('sc_upd_want', want); } catch (_) {}
            const sw = controlled(before);
            // ONE owner for the reload: control.js already reloads on controllerchange when a tap is in flight,
            // so it is pointed at this same step. Without that the tap would reload twice (once from each).
            try { window.SC_reloadForUpdate = land; } catch (_) {}
            try { w.postMessage({ type: 'SKIP_WAITING' }); } catch (_) { return fail(UPD_FAIL); }
            if (!(await sw)) return fail(UPD_FAIL);
            land();
        }).catch(() => fail(UPD_FAIL));
    }
    function apply(reg) {
        pending = true;
        /* v3910 (owner 26 Dec 17:29): NO bar, ever. The update starts only from the Update icon, which already carries a
           small red dot when a new version is available (home.js: window.SC_updAvail). Nothing covers or shifts any button. */
        try { window.SC_updAvail = window.SC_updAvail || 'new'; } catch (_) { }
        try { if (window.SC_homeRender) window.SC_homeRender(); } catch (_) { }
        return;

        if (document.getElementById('scNewVerBar')) return;
        try { if (localStorage.getItem('sc_upd_bar_gone') === String(window.SC_updAvail || window.SC_VERSION || '')) return; } catch (_) { }
        const bar = document.createElement('div'); bar.id = 'scNewVerBar';
        bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#1f6feb;color:#fff;padding:10px 12px;font:bold 14px system-ui,sans-serif;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        const sp = document.createElement('span'); sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة' : 'A new version is ready';
        // Play compliance: disclose the download size BEFORE the user starts the download.
        try {
            fetch('config/updates.json?_=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(c => {
                const mb = c && c.updateBytes ? Math.round(c.updateBytes / 1048576) : 0;
                if (mb > 0) sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة: التنزيل ' + mb + ' ميجا' : 'New version ready: download ' + mb + ' MB';
            }).catch(() => {});
        } catch (_) {}
        const bt = document.createElement('button'); bt.textContent = 'UPDATE'; bt.style.cssText = 'min-height:44px;padding:0 16px;border:1px solid #30363d;border-radius:8px;background:#238636;color:#fff;font-weight:bold;';
        bt.onclick = () => {
            bt.textContent = '...';
            if (window.SC_dirty && !window.SC_updOK) { window.SC_askSave(() => { window.SC_updOK = true; bt.onclick(); }, null); bt.textContent = 'UPDATE'; return; }
            goUpdate();
        };
        bar.appendChild(sp); bar.appendChild(bt); document.body.appendChild(bar);
        try { window.SC_placeVerBar && window.SC_placeVerBar(bar); } catch (_) { }
        try { bar.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('button')) return; try { localStorage.setItem('sc_upd_bar_gone', String(window.SC_updAvail || window.SC_VERSION || '')); } catch (_) { } bar.remove(); }); } catch (_) { }
    }
    try { window.SC_showVerBar = apply; } catch (_) { }
    function watch(reg) {
        regRef = reg;
        if (reg.waiting) apply(reg);
        reg.addEventListener('updatefound', () => {
            const nw = reg.installing; if (!nw) return;
            nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) apply(reg); });
        });
    }
    // v179: the service worker activates itself (skipWaiting), so there is often NO waiting worker: tell the open page that a new version is already active and let him reload when it suits him (asks to save first).
    let hadCtl = !!navigator.serviceWorker.controller; // false on the very first visit: the first take-over is the install itself, not an update
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadCtl) { hadCtl = true; return; }
        if (window.SC_updTap || document.getElementById('scNewVerBar')) return;
        pending = true;
        try { window.SC_updAvail = window.SC_updAvail || 'new'; } catch (_) { }
        try { if (window.SC_homeRender) window.SC_homeRender(); } catch (_) { }
        return;
        const bar = document.createElement('div'); bar.id = 'scNewVerBar';
        bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#1f6feb;color:#fff;padding:10px 12px;font:bold 14px system-ui,sans-serif;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        const sp = document.createElement('span'); sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة' : 'A new version is ready';
        // Play compliance: disclose the download size BEFORE the user starts the download.
        try {
            fetch('config/updates.json?_=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(c => {
                const mb = c && c.updateBytes ? Math.round(c.updateBytes / 1048576) : 0;
                if (mb > 0) sp.textContent = ((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'نسخة جديدة جاهزة: التنزيل ' + mb + ' ميجا' : 'New version ready: download ' + mb + ' MB';
            }).catch(() => {});
        } catch (_) {}
        const bt = document.createElement('button'); bt.textContent = 'UPDATE'; bt.style.cssText = 'min-height:44px;padding:0 16px;border:1px solid #30363d;border-radius:8px;background:#238636;color:#fff;font-weight:bold;font-size:14px;';
        bt.onclick = () => {
            if (window.SC_dirty && !window.SC_updOK && window.SC_askSave) { window.SC_askSave(() => { window.SC_updOK = true; bt.onclick(); }, null); return; }
            window.SC_updTap = true; bt.textContent = '...';
            // a new worker already took control here: reload onto it, forced, and check the version that comes back
            const go = () => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} SC_reloadOnce(null, true); };
            (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => { const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/); const w = updPick(window.SC_updAvail, m && m[1] ? m[1] : ''); if (w) { try { sessionStorage.setItem('sc_upd_want', w); } catch (_) {} } }).catch(() => {}).then(go);
        };
        bar.appendChild(sp); bar.appendChild(bt); document.body.appendChild(bar);
        try { window.SC_placeVerBar && window.SC_placeVerBar(bar); } catch (_) { }
        try { bar.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('button')) return; try { localStorage.setItem('sc_upd_bar_gone', String(window.SC_updAvail || window.SC_VERSION || '')); } catch (_) { } bar.remove(); }); } catch (_) { }
    });
    navigator.serviceWorker.getRegistration().then(reg => { if (reg) watch(reg); }).catch(() => {});
    // v252: the bar must appear from a WAITING worker (a new version never activates itself any more),
    // so attach to the ready registration as well and re-check for a waiting worker on every check.
    try { navigator.serviceWorker.ready.then(reg => watch(reg)).catch(() => {}); } catch (_) {}
    const check = () => {
        // cheap probe only: read js/version.js (a few hundred bytes), never the app itself
        (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => {
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (m && m[1] && m[1] !== window.SC_VERSION) { window.SC_updAvail = m[1]; try { if (window.SC_homeRefresh) SC_homeRefresh(); } catch (_) {} apply(null); }
        }).catch(() => {});
        navigator.serviceWorker.getRegistration().then(reg => {
            if (!reg) return;
            if (!regRef) watch(reg);
            if (reg.waiting) apply(reg);           // a version is already waiting: show the bar, never activate it
        }).catch(() => {});
    };
    /* v3660 (owner 08:26, via Main): this engine checked js/version.js at boot, on every return to the foreground and every
       five minutes, and put a bar over the screen when a new build existed. None of that runs any more - the update is
       applied only from the update icon. */
    window.SC_noAutoUpdateB4 = 1;
    // v260: after an update reload, confirm the version really changed. Coming back on the old version is
    // reported and the bar comes back; it is never left looking like a finished update.
    (function verifyLanded() {
        let want = null;
        try { want = sessionStorage.getItem('sc_upd_want'); sessionStorage.removeItem('sc_upd_want'); } catch (_) {}
        if (!want) return;
        const say = () => {
            let now = ''; try { now = window.SC_VERSION; } catch (_) {}
            if (now === want) return;
            try { window.SC_toast(window.SC_tv(UPD_FAIL, { v: now }), 12000); } catch (_) {}
            try { window.SC_updTap = false; } catch (_) {}
            try { apply(null); } catch (_) {}
        };
        if (document.readyState === 'complete') setTimeout(say, 1500);
        else window.addEventListener('load', () => setTimeout(say, 1500));
    })();
    window.SC_checkUpdate = check;
})();

// ===== js/ux.js =====
// StakeCAD Survey - UX GUARDS (additive)
//  1) Every dialog gets a visible, 48px close button (field modules had no way out).
//  2) Command-bar buttons are at least 44px tall (touch target).
//  3) Android back button / gesture never exits by accident: closes dialog/drawer, else cancels the running
//     command, else asks "Exit?" (Arabic + English).
(function () {
    const css = document.createElement('style');
    css.textContent =
        '#universalModal{position:fixed;}#scModalX{position:absolute;top:6px;right:8px;width:48px;height:48px;border-radius:24px;border:1px solid #30363d;background:#161b22;color:#e6edf3;font-size:20px;z-index:5;}' +
        '#universalModal h3{padding-right:56px;}' +
        '#scOptBar button,#scOptBar .sc-opt-btn{min-height:44px;}' +
        '#scExitDlg{position:fixed;top:0;right:0;bottom:0;left:0;z-index:200000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;}' +
        '#scExitDlg .box{background:#161b22;border:1px solid #30363d;border-radius:14px;padding:18px;width:min(86vw,320px);color:#e6edf3;text-align:center;}' +
        '#scExitDlg button{min-height:48px;margin:8px 4px 0;padding:0 18px;border-radius:10px;border:1px solid #30363d;font-size:15px;font-weight:bold;}';
    document.head.appendChild(css);
    function addX() {
        const m = document.getElementById('universalModal');
        if (!m || document.getElementById('scModalX')) return;
        const b = document.createElement('button');
        b.id = 'scModalX'; b.innerText = '✕'; b.setAttribute('aria-label', 'Close');
        b.onclick = () => closeModal();
        m.insertBefore(b, m.firstChild);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addX); else addX();

    const modalOpen = () => { const m = document.getElementById('universalModal'); return m && getComputedStyle(m).display !== 'none'; };
    const drawerOpen = () => { const d = document.getElementById('scDrawer'); return d && getComputedStyle(d).display !== 'none'; };
    let allowExit = false;
    function askExit() {
        if (document.getElementById('scExitDlg')) return;
        if (!(window.SC_homeVisible && SC_homeVisible()) && window.SC_showHome) { SC_showHome(); return; }
        const d = document.createElement('div'); d.id = 'scExitDlg';
        d.innerHTML = '<div class="box"><div style="font-size:17px;font-weight:bold;">\u0627\u0644\u062e\u0631\u0648\u062c \u0645\u0646 \u0627\u0644\u062a\u0637\u0628\u064a\u0642 / Exit the app</div>' +
            '<div style="font-size:13px;margin-top:8px;line-height:1.7;color:#c9d1d9;"><div dir="rtl">\u0647\u0644 \u062a\u0631\u064a\u062f \u0627\u0644\u062e\u0631\u0648\u062c \u0645\u0646 JannahCAD\u061f \u0644\u0646 \u064a\u062a\u0645 \u062d\u0641\u0638 \u0627\u0644\u062a\u063a\u064a\u064a\u0631\u0627\u062a \u063a\u064a\u0631 \u0627\u0644\u0645\u062d\u0641\u0648\u0638\u0629.</div><div dir="ltr">Exit JannahCAD? Unsaved changes will not be saved.</div></div>' +
            '<button id="scExitYes" style="background:#b62324;color:#fff;display:block;width:100%;">\u0627\u0644\u062e\u0631\u0648\u062c \u0628\u062f\u0648\u0646 \u062d\u0641\u0638 / Exit without saving</button><button id="scExitNo" style="background:#238636;color:#fff;display:block;width:100%;">\u0627\u0644\u0639\u0648\u062f\u0629 / Back</button></div>';
        document.body.appendChild(d);
        document.getElementById('scExitNo').onclick = () => d.remove();
        document.getElementById('scExitYes').onclick = () => {
            if (!(window.SC_homeVisible && SC_homeVisible()) && window.SC_showHome) { d.remove(); SC_showHome(); return; }
            if (window.SCAndroid && SCAndroid.exit) { SCAndroid.exit(); return; }
            allowExit = true; d.remove();
            try { window.close(); } catch (_) {}
            try { history.go(-(Math.min(history.length - 1, 3))); } catch (_) {}
            setTimeout(() => {
                const e = document.createElement('div'); e.id = 'scExited'; e.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;background:#0d1117;color:#e6edf3;display:flex;align-items:center;justify-content:center;text-align:center;font-size:17px;line-height:2;padding:20px;';
                e.innerHTML = '<div><div dir="rtl">\u062a\u0645 \u0627\u0644\u062e\u0631\u0648\u062c. \u064a\u0645\u0643\u0646\u0643 \u0625\u063a\u0644\u0627\u0642 \u0647\u0630\u0647 \u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0622\u0646.</div><div>You have exited. You can close this page now.</div><button id="scReopen" style="margin-top:14px;min-height:48px;padding:0 20px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#fff;font-size:15px;">\u0641\u062a\u062d \u0645\u0631\u0629 \u0623\u062e\u0631\u0649 / Open again</button></div>';
                document.body.appendChild(e); document.getElementById('scReopen').onclick = () => location.reload();
            }, 700);
        };
    }
    function arm() { try { history.pushState({ sc: 1 }, '', location.href); } catch (_) {} }
    arm(); arm();
    // v155: Chrome/WebView skip history entries pushed WITHOUT a user gesture, so Back exited the app. Push real entries from a tap.
    let needArm = 2; window.SC_armCount = () => needArm;
    const armTap = () => { if (needArm > 0) { needArm--; arm(); } };
    ['pointerdown', 'touchstart', 'click'].forEach(ev => window.addEventListener(ev, armTap, true));
    window.addEventListener('popstate', () => {
        if (allowExit) return;
        arm(); needArm = Math.max(needArm, 2);
        // 1) topmost small things close first: suggestion list, exit dialog, version dialog, in-app dialogs
        const sg = document.getElementById('scCmdSug'); if (sg && sg.style.display !== 'none') { sg.style.display = 'none'; return; }
        const dlg = document.getElementById('scExitDlg'); if (dlg) { dlg.remove(); return; }
        const vis = id => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
        if (vis('scVerDlg')) { document.getElementById('scVerDlg').remove(); return; }
        const hd = document.querySelector('.sc-hm-dlg'); if (hd) { const cb = hd.querySelector('.sc-hm-btn'); if (cb) cb.click(); else hd.remove(); return; }
        // 2) from any other place: close everything and go straight to HOME
        let acted = false, onBoard = false; // onBoard: something on the drawing screen was closed (command, panel, selection); Back then stays on the board
        try { const sp = document.getElementById('scSetPage'); if (sp) { sp.remove(); acted = true; } } catch (_) { }
        try { if (vis('scNotes')) { const nb = document.getElementById('scnBack'); if (nb) nb.click(); if (vis('scNotes')) document.getElementById('scNotes').style.display = 'none'; acted = true; } } catch (_) { }
        try { for (const id of ['scFileMenu', 'scSetMenu', 'scLayMenu']) if (vis(id)) { document.getElementById(id).style.display = 'none'; acted = true; } ['scbFile', 'scbSet'].forEach(k => { const b = document.getElementById(k); if (b) b.classList.remove('on'); }); } catch (_) { }
        try { if (modalOpen()) { closeModal(); acted = true; onBoard = true; } } catch (_) { }
        try { if (vis('scFlyout')) { const on = document.querySelector('#scRail .sc-rail-btn.on'); if (on) on.click(); if (vis('scFlyout')) document.getElementById('scFlyout').style.display = 'none'; acted = true; onBoard = true; } } catch (_) { }
        try { if (drawerOpen() && window.SC_closeDrawer) { SC_closeDrawer(); acted = true; onBoard = true; } } catch (_) { }
        try { if (typeof activeTool !== 'undefined' && activeTool !== 'select' && activeTool !== 'pan') { const c = document.getElementById('btnCancel'); if (c) c.click(); else activateTool('select'); acted = true; onBoard = true; } } catch (_) { }
        try { if (typeof selectedIndices !== 'undefined' && selectedIndices.size > 0) { selectedIndices.clear(); render(); acted = true; onBoard = true; } } catch (_) { }
        try { const dk = document.getElementById('scStrip'); if (dk && getComputedStyle(dk).display !== 'none' && window.SC_dockClose) { SC_dockClose(); acted = true; onBoard = true; } } catch (_) { }
        if (onBoard && !(window.SC_homeVisible && SC_homeVisible())) return;
        if (window.SC_homeVisible && SC_homeVisible()) {
            let n = 0; while (window.SC_homeBack && n++ < 6 && SC_homeBack()) acted = true;
            if (acted) return;
            askExit(); return;
        }
        if (window.SC_showHome) { SC_showHome(); return; }
        askExit();
    });
    window.SC_askExit = askExit;
})();

// ROOT CAUSE of "steps stop / command ignored": a measure result popup (e.g. DIST result) stays open over the canvas
// centre; the next command's taps land on the popup, not the drawing. Starting any drawing command closes it.
(function () {
    const orig = window.activateTool;
    if (typeof orig !== 'function') return;
    window.activateTool = function (name) {
        try {
            if (name && name !== 'select') {
                const m = document.getElementById('universalModal');
                if (m && getComputedStyle(m).display !== 'none') closeModal();
            }
        } catch (_) {}
        return orig.apply(this, arguments);
    };
})();

// ===== js/newproj.js =====
// SurveyCAD Pro - New Project guard (additive): never wipes silently.
// Save / Save As (name) / Discard / Cancel. Named drawings live in SC_Drawings (drawings.js store).
(function () {
    const LS = 'SC_Drawings';
    const st = () => { try { return JSON.parse(localStorage.getItem(LS)) || { current: null, list: {} }; } catch (_) { return { current: null, list: {} }; } };
    const put = s => { try { localStorage.setItem(LS, JSON.stringify(s)); return true; } catch (_) { return false; } };
    const orig = window.newProject;
    function saveAs(name) {
        const s = st(); s.list[name] = { entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers), updatedAt: Date.now() }; s.current = name; return put(s);
    }
    /* v3777 (Main 23 Dec 06:50, data loss): opening a file used to clear the board BEFORE the file was read, so a file
       that reads nothing (empty/corrupt) left the user with an empty board, a one-line note and no way back - undo did
       not restore it either. The board (items, their ids, the layers and the current layer) is now photographed before
       the clear and put back, untouched, when an import brings in nothing. Nothing about the drawing itself changes. */
    function _snapBoard() {
        try {
            window.__scPreImport = {
                e: entities.slice(),
                t: (typeof idTags !== 'undefined' && idTags) ? idTags.slice() : null,
                l: Array.from(layers),
                cur: (typeof window.SC_curLayerName === 'string') ? window.SC_curLayerName : null
            };
        } catch (_) { window.__scPreImport = null; }
    }
    window.SC_snapBoard = _snapBoard;
    window.SC_restorePreImport = function () {
        const s = window.__scPreImport; if (!s) return false;
        try {
            entities = s.e;
            if (s.t && typeof idTags !== 'undefined') idTags = s.t;
            try { layers.clear(); s.l.forEach(kv => layers.set(kv[0], kv[1])); } catch (_) { }
            try { selectedIndices.clear(); } catch (_) { }
            window.__scPreImport = null;
            window.__scImportRestored = true;
            try { saveHistory(); } catch (_) { }
            try { zoomExtents(); } catch (_) { }
            try { render(); } catch (_) { }
            return true;
        } catch (_) { return false; }
    };
    window.SC_failedImport = function (fileName, alreadyKept, force) {
        /* v3889 (owner 25/12): a file rejected before anything was read leaves the board untouched, so the expensive
           restore is skipped - the message is unchanged, because the previous drawing really is still there. */
        const _bad = !!window.__scBadDwg; if (_bad) window.__scBadDwg = false;
        /* v4061: the "kept" clause is only true when there really is a drawing left on the board. A refused file now
           leaves nothing behind, so the line must not promise a drawing that is not there. */
        const back = (_bad ? true : (window.SC_restorePreImport() || !!alreadyKept)) && (typeof entities === 'undefined' || entities.length > 0);
        /* v4061 (Main 20:56): whatever refused the file, its name does not stay on a tab. Every failed import ends
           here, so the open set is cleaned in this one place. */
        try {
            if (window.SC_forgetOpen && fileName) {
                [fileName, String(fileName).replace(/\.dwg$/i, '')].forEach(function (x) { try { window.SC_forgetOpen(x); } catch (_) { } });
            }
        } catch (_) { }
        const m = SC_isAr()
            ? 'تعذّر استيراد الملف: لم يُقرأ أي عنصر.' + (back ? ' تم الاحتفاظ برسمتك السابقة.' : '')
            : 'The file could not be imported: no items were read.' + (back ? ' Your previous drawing was kept.' : '');
        if (force || !window.__scDwgFailCard) {
            try { say(m); } catch (_) { try { cmdPrompt.innerText = m; } catch (_) { } }
            try { if (window.SC_toast) SC_toast(m, 4000); } catch (_) { }
        }
        return back;
    };
    function doNew() {
        _snapBoard();
        const s = st(); s.current = null; put(s);          // so pagehide cannot overwrite the saved drawing with the empty one
        saveHistory(); entities = []; idTags = []; selectedIndices.clear(); try { SC_resetLayers(); } catch (_) {}
        try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {} try { localStorage.removeItem('SC_DraftV1'); } catch (_) {}
        closeModal(); zoomExtents(); render(); cmdPrompt.innerText = 'NEW PROJECT';
    }
    window.newProject = function () {
        if (!entities.length) { doNew(); return; }
        const cur = st().current;
        const d = document.createElement('div'); d.id = 'scNewDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91010;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => `<button id="${id}" style="display:block;width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:${bg};color:#fff;font-size:15px;font-weight:bold;">${t}</button>`;
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);color:#e6edf3;">' +
            '<div style="font-size:17px;font-weight:bold;text-align:center;">' + (SC_isAr() ? 'مشروع جديد' : 'New project') + '</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;text-align:center;">سيتم مسح الرسم الحالي (' + entities.length + ') . هل تريد حفظه؟ / Current drawing (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ') will be cleared.</div>' +
            '<input id="scNewName" placeholder="' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '\u0627\u0644\u0627\u0633\u0645' : 'Name') + '" value="' + (cur || '').replace(/"/g, '') + '" style="width:100%;min-height:44px;box-sizing:border-box;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;padding:0 10px;font-size:15px;">' +
            B('scNewSave', 'حفظ ثم جديد', '#238636') +
            B('scNewDisc', 'تجاهل', '#b62324') +
            B('scNewCancel', 'إلغاء', '#21262d') + '</div>';
        document.body.appendChild(d); closeModal();
        const nm = document.getElementById('scNewName');
        document.getElementById('scNewCancel').onclick = () => d.remove();
        document.getElementById('scNewDisc').onclick = () => { d.remove(); doNew(); };
        document.getElementById('scNewSave').onclick = () => {
            const n = nm.value.trim();
            if (!n) { nm.style.borderColor = '#f85149'; nm.focus(); return; }
            if (!saveAs(n)) { nm.style.borderColor = '#f85149'; cmdPrompt.innerText = 'SAVE FAILED (storage full?)'; return; }
            d.remove(); doNew();
        };
    };
})();

// ===== js/gps.js =====
// SurveyCAD Pro - GPS ENGINE + GPS TEST SCREEN (additive; replaces toggleOfflineGPS / locateMe behavior only for robustness).
// Why: many Android browsers (Mi Browser, Via, UC, in-app WebView) fail high-accuracy fixes with code 2/3,
// or lack the Permissions API. We never depend on permissions.query: getCurrentPosition is called directly on tap.
(function () {
    const S = window.SC_gps = { lastErr: null, lastFix: null, mode: '-', tries: 0, log: [], started: 0 };
    const ua = navigator.userAgent || '';
    function browser() {
        if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
        if (/MiuiBrowser|XiaoMi/i.test(ua)) return 'Mi Browser';
        if (/UCBrowser|UCWEB/i.test(ua)) return 'UC Browser';
        if (/OPR\/|OPiOS|Opera/i.test(ua)) return 'Opera';
        if (/EdgA|Edg\//i.test(ua)) return 'Edge';
        if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
        if (/; wv\)|Version\/[\d.]+ Chrome/i.test(ua)) return 'In-app WebView / custom browser';
        if (/CriOS/.test(ua)) return 'Chrome iOS';
        if (/Chrome\//i.test(ua)) return 'Chrome-engine browser (Chrome, Via, Brave or similar)';
        if (/Safari/i.test(ua)) return 'Safari';
        return 'Unknown';
    }
    const isRealChrome = () => /Chrome\//.test(ua) && !/; wv\)|SamsungBrowser|MiuiBrowser|UCBrowser|OPR\/|EdgA|Edg\/|Version\/[\d.]+ Chrome/i.test(ua);
    S.browser = browser;
    const NAMES = { 1: 'PERMISSION_DENIED', 2: 'POSITION_UNAVAILABLE', 3: 'TIMEOUT' };
    function note(s) { S.log.push(new Date().toLocaleTimeString() + ' ' + s); if (S.log.length > 25) S.log.shift(); }
    function say(t) { try { var _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar'); cmdPrompt.innerText = (_ar && window.SC_t) ? window.SC_t(t) : t; } catch (_) {} }
    async function permState() { try { return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (_) { return 'n/a (browser has no Permissions API)'; } }
    S.permState = permState;

    // v41 GPS smoothing: weighted (1/acc^2) average of recent fixes, rejects much-worse fixes,
    // holds the dot when stationary and the jump is inside the accuracy radius. Raw fix stays in S.lastFix.
    S.win = []; S.smoothOn = true;
    function smooth(e, n, acc, spd) {
        acc = Math.max(1, acc || 50);
        const now = Date.now(), w = S.win;
        while (w.length && now - w[0].t > 25000) w.shift();
        if (!S.smoothOn) { S.win = [{ e, n, acc, t: now }]; S.cur = { e, n, acc }; return S.cur; }
        const best = w.length ? Math.min.apply(null, w.map(x => x.acc)) : Infinity;
        const prev = S.cur;
        let moving = (spd != null && spd > 1.0) || (prev && Math.hypot(e - prev.e, n - prev.n) > Math.max(30, 3 * acc));
        if (moving && w.length > 2) { S.win = w.slice(-1); }   // really moving: forget old fixes so the dot follows
        if (!moving && acc > 3 * best && best < Infinity && prev) { S.rejected = (S.rejected || 0) + 1; return prev; }
        S.win.push({ e, n, acc, t: now }); if (S.win.length > 10) S.win.shift();
        let sw = 0, se = 0, sn = 0;
        S.win.forEach(x => { const k = 1 / (x.acc * x.acc); sw += k; se += k * x.e; sn += k * x.n; });
        const ae = se / sw, an = sn / sw, bacc = Math.min.apply(null, S.win.map(x => x.acc));
        // v284 (Main): GPS errors are not independent from one fix to the next, so the weighted average must never
        // report a better accuracy than the fix that just arrived (sensor 8 read 3.3, 3 read 1.2, 12 read 4.5).
        let out = { e: ae, n: an, acc: Math.max(1, acc, Math.min(bacc, Math.sqrt(1 / sw))) };
        if (prev && !moving && Math.hypot(ae - prev.e, an - prev.n) < Math.max(bacc, 2)) out = { e: prev.e, n: prev.n, acc: out.acc };
        S.cur = out; return out;
    }
    S.smooth = smooth;

    function onFix(pos, mode) {
        S.lastFix = { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, altitude: pos.coords.altitude, ts: Date.now(), mode };
        S.lastErr = S.lastErr && S.lastErr.cleared ? S.lastErr : (S.lastErr ? Object.assign({}, S.lastErr, { cleared: true }) : null);
        S.mode = mode;
        const g = latLonToGrid(pos.coords.latitude, pos.coords.longitude, activeCoordSys);
        if (!isFinite(g.e) || !isFinite(g.n)) { say('GPS CONVERSION FAILED: check the active zone'); return; }
        const first = !liveGpsPos;
        if (S.started && !S.ttff) S.ttff = Date.now() - S.started;
        if(liveGpsPos&&liveGpsPos.sys&&liveGpsPos.sys!==activeCoordSys){S.win=[];S.cur=null;}
        const sm = smooth(g.e, g.n, pos.coords.accuracy, pos.coords.speed);
        liveGpsPos = { e: sm.e, n: sm.n, z: pos.coords.altitude || 0, acc: sm.acc, rawE: g.e, rawN: g.n, rawAcc: pos.coords.accuracy, sys: activeCoordSys, t: Date.now() };
        updateLiveCoords(liveGpsPos.e, liveGpsPos.n, liveGpsPos.z);
        say('GPS [' + activeCoordSys + '] \u00b1' + liveGpsPos.acc.toFixed(1) + 'm' + (mode === 'low' ? ' (low-accuracy mode: network/Wi-Fi)' : ''));
        if (first) centerOnGps(false);
        else if (locatePending) { locatePending = false; centerOnGps(true); }
        else if (followGps) centerOnPoint(liveGpsPos.e, liveGpsPos.n, 0);
        render();
    }
    window.SC_gpsReproject = function () {
        if (!liveGpsPos || !S.lastFix || liveGpsPos.sys === activeCoordSys) return;
        const f=S.lastFix,g=latLonToGrid(f.lat,f.lon,activeCoordSys);
        if(!Number.isFinite(g.e)||!Number.isFinite(g.n)){liveGpsPos=null;return;}
        S.cur=null; S.win=[];
        liveGpsPos={e:g.e,n:g.n,z:f.altitude||0,acc:f.acc,rawE:g.e,rawN:g.n,rawAcc:f.acc,sys:activeCoordSys,t:Date.now()};
        updateLiveCoords(g.e,g.n,liveGpsPos.z);render();
    };
    async function onErr(err, ctx) {
        const code = err && err.code, msg = (err && err.message) || '';
        S.lastErr = { code, name: NAMES[code] || 'UNKNOWN', msg, ts: Date.now(), ctx };
        note('ERR ' + code + ' ' + (NAMES[code] || '') + ' [' + ctx + '] ' + msg);
        const ps = await permState();
        /* v3742: the browser name inside the GPS error tail was English in Arabic mode. */
        const _bnAr = { 'In-app WebView / custom browser': '\u0645\u062a\u0635\u0641\u062d \u062f\u0627\u062e\u0644 \u062a\u0637\u0628\u064a\u0642 / \u0645\u062a\u0635\u0641\u062d \u0645\u062e\u0635\u0635', 'Chrome-engine browser (Chrome, Via, Brave or similar)': '\u0645\u062a\u0635\u0641\u062d \u0628\u0646\u0648\u0627\u0629 Chrome', 'Unknown': '\u063a\u064a\u0631 \u0645\u0639\u0631\u0648\u0641' };
        const _isArGps = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (function(){ try { return localStorage.getItem('sc_lang') === 'ar'; } catch (e) { return false; } })();
        const tail = (_isArGps ? ' [\u0627\u0644\u0631\u0645\u0632 ' : ' [code ') + code + ' | ' + ((_isArGps && _bnAr[browser()]) || browser()) + ']';
        /* v3970 (Main 09:09): this sentence already had an Arabic pair in the dictionary, but the tail appended to it
           stopped the dictionary matching, so the Arabic interface showed the English sentence with only the prefix
           translated. The sentence is translated on its own first, then the tail is added. No new wording. */
        /* v3971 (Main 09:34): the code-1 line ends with a [code | browser] tail. b4's own prefix rule split it at the
           colon and translated only the head, so the sentence stayed English. The Arabic sentence already exists word for
           word in the b5 dictionary ("GPS BLOCKED: this browser has no locatio..."); it is written as it is, and the tail is added after it. No new wording. */
        if (code === 1) say((_isArGps ? 'الموقع محجوب: هذا المتصفح ليس له إذن موقع لهذه الصفحة. افتح إعدادات الموقع في المتصفح' : 'GPS BLOCKED: this browser has no location permission for this page. Open the browser Site settings > Location > Allow.') + tail);
        /* v3972 (Main 09:47): the non-Chrome branch had the same defect. The Arabic words for this line already exist in
           the b5 table (code names, "على <browser>", "قد يكون موقع الهاتف مفعّلًا، لكن هذا المتصفح لا يستطيع تحديد الموقع.",
           "افتح نفس الرابط في Chrome."); they are used as they are, with the browser name through the existing Arabic map. */
        else if (!isRealChrome()) {
            const _arN3 = { 1: 'الإذن مرفوض', 2: 'الموقع غير متاح', 3: 'انتهت المهلة' };
            say((_isArGps
                ? 'الموقع: ' + (_arN3[code] || NAMES[code] || 'خطأ') + ' على ' + ((_isArGps && _bnAr[browser()]) || browser()) + '. قد يكون موقع الهاتف مفعّلًا، لكن هذا المتصفح لا يستطيع تحديد الموقع. افتح نفس الرابط في Chrome.'
                : 'GPS: ' + (NAMES[code] || 'error') + ' on ' + browser() + '. Phone Location may be ON but this browser cannot get a position. Open this same link in Chrome.') + tail);
        }
        /* v3972 (Main 09:45): same defect as code 1 - the prefix rule translated the head and left "Go outdoors / open sky
           and retry." English. The Arabic words for this exact line already exist in the b5 table (the POSITION_UNAVAILABLE
           / TIMEOUT names, "(الإذن سليم)" and "اخرج إلى الخلاء وأعد المحاولة"); they are used as they are. No new wording. */
        else {
            const _arN = { 1: 'الإذن مرفوض', 2: 'الموقع غير متاح', 3: 'انتهت المهلة' };
            say((_isArGps
                ? 'الموقع: ' + (_arN[code] || NAMES[code] || 'خطأ') + (ps === 'granted' ? ' (الإذن سليم)' : '') + '. اخرج إلى الخلاء وأعد المحاولة.'
                : 'GPS: ' + (NAMES[code] || 'error') + (ps === 'granted' ? ' (permission is OK)' : '') + '. Go outdoors / open sky and retry.') + tail);
        }
    }
    function clear() { if (gpsWatchId !== null) { try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {} } gpsWatchId = null; S.retry && clearTimeout(S.retry); }

    // watch with automatic downgrade high -> low accuracy, retry, no stale watcher
    function startWatch(high) {
        if (gpsWatchId !== null) { try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {} gpsWatchId = null; }
        const mode = high ? 'high' : 'low';
        note('watch start ' + mode);
        gpsWatchId = navigator.geolocation.watchPosition(p => onFix(p, mode), e => {
            onErr(e, 'watch/' + mode);
            // v3489 (Main): a failed fix invalidates the live one, so the record button cannot save it as current.
            if (liveGpsPos) { liveGpsPos.t = 0; liveGpsPos.stale = true; }
            if (e.code === 1) { clear(); return; }                  // denied: stop, nothing to retry
            if (high) { startWatch(false); return; }                // code 2/3 on high: fall back to low accuracy
            // low accuracy also failed: keep the watch, retry in 8s (clears stale watcher first)
            S.retry = setTimeout(() => { if (gpsWatchId !== null) startWatch(true); }, 8000);
        }, high ? { enableHighAccuracy: true, maximumAge: 2000, timeout: 12000 } : { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 });
    }
    S.startWatch = startWatch;

    // single direct fix attempt, called on the user's tap (no permissions.query dependence)
    function direct(high) {
        return new Promise(res => {
            if (!navigator.geolocation) return res({ err: { code: 0, message: 'navigator.geolocation missing' } });
            navigator.geolocation.getCurrentPosition(p => res({ pos: p }), e => res({ err: e }),
                high ? { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 } : { enableHighAccuracy: false, maximumAge: 600000, timeout: 30000 });
        });
    }
    S.direct = direct;

    window.toggleOfflineGPS = function () {
        if (gpsWatchId !== null) {
            clear(); liveGpsPos = null; S.win = []; S.cur = null; locatePending = false; followGps = false;
            const btn = document.getElementById('btnLocate'); if (btn) btn.classList.remove('tracking');
            say('OFFLINE GPS STOPPED'); render(); return;
        }
        if (!navigator.geolocation) { say('GPS: this browser has no geolocation at all [' + browser() + ']. Open the link in Chrome.'); S.lastErr = { code: 0, name: 'NO_API', msg: 'navigator.geolocation missing', ts: Date.now() }; return; }
        S.tries++; S.started = Date.now();
        say('ACQUIRING GPS... (high accuracy first, then low accuracy automatically)');
        startWatch(true);   // watchPosition itself triggers the permission question on first call
        S.ttff = 0;
        // v39: quick coarse fix in parallel (cached/network, 4s) so the first position + accuracy shows fast; a better high fix replaces it
        try { navigator.geolocation.getCurrentPosition(p => { if (!S.lastFix || S.lastFix.ts < S.started) onFix(p, 'low'); }, () => {}, { enableHighAccuracy: false, maximumAge: 600000, timeout: 4000 }); } catch (_) {}
        // belt and braces: also ask once directly, so a browser that ignores watch gets a prompt
        direct(true).then(r => { if (r.pos) onFix(r.pos, 'high'); else if (r.err && r.err.code !== 1) { onErr(r.err, 'direct/high'); direct(false).then(r2 => { if (r2.pos) onFix(r2.pos, 'low'); else onErr(r2.err, 'direct/low'); }); } else onErr(r.err, 'direct/high'); });
    };
    // locateMe in io_data.js and pan.js call toggleOfflineGPS by name -> they get the new engine.

    // ---------- GPS TEST SCREEN ----------
    function fmtAge(ts) { return ts ? Math.round((Date.now() - ts) / 1000) + 's ago' : '-'; }
    async function report() {
        const ps = await permState();
        const e = S.lastErr, f = S.lastFix;
        // v284 (Main): the diagnostic block is the last of the 15 unkeyed English texts. Each label now carries its
        // Arabic line in the Arabic interface (inline, so the value stays on the same line); values stay as they are.
        const ARU = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar');
        const L = (en, ar) => ARU ? en + ' / ' + ar : en;
        return [
            L('App version', '\u0625\u0635\u062f\u0627\u0631 \u0627\u0644\u062a\u0637\u0628\u064a\u0642') + ': ' + (window.SC_VERSION || '?'),
            L('Secure context (HTTPS)', '\u0627\u062a\u0635\u0627\u0644 \u0622\u0645\u0646 (HTTPS)') + ': ' + (window.isSecureContext ? 'YES' : 'NO  <- GPS is blocked without HTTPS'),
            L('navigator.geolocation', '\u0648\u062c\u0648\u062f \u062e\u062f\u0645\u0629 \u0627\u0644\u0645\u0648\u0642\u0639') + ': ' + ('geolocation' in navigator ? 'present' : 'MISSING'),
            L('Permission state', '\u062d\u0627\u0644\u0629 \u0627\u0644\u0625\u0630\u0646') + ': ' + ps,
            L('Browser', '\u0627\u0644\u0645\u062a\u0635\u0641\u062d') + ': ' + browser() + (isRealChrome() ? '' : '  (not plain Chrome)'),
            L('Online', '\u0645\u062a\u0635\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a') + ': ' + navigator.onLine,
            L('Watch active', '\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0634\u063a\u0627\u0644\u0629') + ': ' + (gpsWatchId !== null) + ' | ' + L('mode', '\u0627\u0644\u0646\u0645\u0637') + ': ' + S.mode,
            L('Last error', '\u0622\u062e\u0631 \u062e\u0637\u0623') + ': ' + (e ? e.code + ' ' + e.name + ' [' + e.ctx + '] ' + (e.msg || '') + ' (' + fmtAge(e.ts) + (e.cleared ? ', later cleared by a fix' : '') + ')' : 'none'),
            L('First fix in', '\u0623\u0648\u0644 \u0625\u0634\u0627\u0631\u0629 \u0628\u0639\u062f') + ': ' + (S.ttff ? (S.ttff / 1000).toFixed(1) + 's' : '-'),
            L('Last fix', '\u0622\u062e\u0631 \u0625\u0634\u0627\u0631\u0629') + ': ' + (f ? f.lat.toFixed(6) + ', ' + f.lon.toFixed(6) + ' \u00b1' + f.acc.toFixed(0) + 'm (' + f.mode + ', ' + fmtAge(f.ts) + ')' : 'none yet'),
            L('UA', '\u0628\u0631\u0646\u0627\u0645\u062c \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645') + ': ' + ua,
            L('--- log ---', '--- \u0627\u0644\u0633\u062c\u0644 ---')
        ].concat(S.log.slice(-10)).join('\n');
    }
    S.report = report;
    window.SC_openGpsTest = async function () {
        showModal('GPS Test / اختبار GPS',
            '<pre id="scGpsRep" style="white-space:pre-wrap;font-size:11px;line-height:1.5;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:8px;max-height:46vh;overflow:auto;direction:ltr;text-align:left;"></pre>' +
            '<div class="m-row"><button class="m-btn blue" id="scGtHigh" style="min-height:48px;">Test now (high)</button><button class="m-btn blue" id="scGtLow" style="min-height:48px;">Test now (low)</button></div>' +
            '<div class="m-row"><button class="m-btn ok" id="scGtStart" style="min-height:48px;">Start GPS</button><button class="m-btn" id="scGtCopy" style="min-height:48px;">Copy report</button></div>' +
            '<div class="sc-note">التقط صورة للشاشة وأرسلها.</div>');
        const pre = document.getElementById('scGpsRep');
        const refresh = async () => { if (document.getElementById('scGpsRep')) pre.textContent = await report(); };
        const run = async high => { pre.textContent = 'Testing ' + (high ? 'HIGH' : 'LOW') + ' accuracy (up to ' + (high ? 15 : 30) + 's)...\n' + await report(); const r = await direct(high); if (r.pos) onFix(r.pos, high ? 'high' : 'low'); else await onErr(r.err, 'test/' + (high ? 'high' : 'low')); refresh(); };
        document.getElementById('scGtHigh').onclick = () => run(true);
        document.getElementById('scGtLow').onclick = () => run(false);
        document.getElementById('scGtStart').onclick = () => { if (gpsWatchId === null) toggleOfflineGPS(); setTimeout(refresh, 1500); };
        document.getElementById('scGtCopy').onclick = async () => { const t = await report(); try { await navigator.clipboard.writeText(t); cmdPrompt.innerText = 'REPORT COPIED'; } catch (_) { cmdPrompt.innerText = 'Copy blocked: send a screenshot instead'; } };
        refresh();
        const iv = setInterval(() => { if (!document.getElementById('scGpsRep') || getComputedStyle(document.getElementById('universalModal')).display === 'none') { clearInterval(iv); return; } refresh(); }, 2000);
    };

    // "permissions saved: Location unavailable" came from a 12 s getCurrentPosition timeout in perms.js: not a verdict. Re-label it.
    setTimeout(() => { try { if (window.SC_openGpsTest) { const b = document.getElementById('scGpsToggle'); } } catch (_) {} }, 0);
})();

// ===== js/openfile.js =====
// SurveyCAD Pro - OPEN FILE (additive): explicit "Open File" entry, files received from the Android APK
// (intent VIEW/SEND) or from the PWA share sheet (share_target), all routed to the existing import parsers.
(function () {
    try { if ((window.__scQ && window.__scQ.length) || /[?&]shared=1/.test(location.search)) window.SC_homeShown = 1; } catch (_) {}
    function runImport(file) {
        if (typeof handleFileImport !== 'function') return;
        const before = entities.length;
        handleFileImport({ files: { item: () => file, length: 1 } });
        // v41: after the (async) parse, report the real count, auto-save so it is there when the app is reopened, and View-All
        setTimeout(() => {
            try {
                if (window.SC_importPending) return;
                const added = entities.length - before;
                if (added > 0) {
                    
                    try { zoomExtents(); render(); } catch (_) {}
                    cmdPrompt.innerText = added + (added === 1 ? ' item' : ' items') + ' imported from ' + file.name + ' (not saved yet - tap Save)';
                } else if (!/^(IMPORTED|PROJECT|DXF)/.test(cmdPrompt.innerText)) {
                    cmdPrompt.innerText = window.SC_one('لا توجد نقاط في ' + file.name + ' - راجع الصيغة', 'NO POINTS FOUND in ' + file.name + ' - check the format');
                }
            } catch (_) {}
        }, 700);
    }
    // .scad replaces the whole drawing: ask first, never silently
    function guardReplace(file, go) {
        if (!/\.scad$/i.test(file.name) || !entities.length) return go();
        const d = document.createElement('div'); d.id = 'scOpenDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91010;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:15px;font-weight:bold;">' + t + '</button>';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);color:#e6edf3;"><div style="font-size:16px;font-weight:bold;text-align:center;">فتح مشروع / Open project</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;text-align:center;">' + file.name + '<br>سيحل محل الرسم الحالي. / It will replace the current drawing.</div>' +
            B('scOpenSave', 'حفظ الحالي أولاً ثم فتح / Save current, then open', '#238636') + B('scOpenRep', 'استبدال / Replace', '#b62324') + B('scOpenNo', 'إلغاء', '#21262d') + '</div>';
        document.body.appendChild(d);
        document.getElementById('scOpenNo').onclick = () => d.remove();
        document.getElementById('scOpenRep').onclick = () => { d.remove(); go(); };
        document.getElementById('scOpenSave').onclick = async () => {
            const n = ((await SC_ask('اسم الحفظ / Save name:', 'Drawing ' + new Date().toISOString().slice(0, 10))) || '').trim();
            if (!n) return;
            try { const s = JSON.parse(localStorage.getItem('SC_Drawings')) || { current: null, list: {} }; s.list[n] = { entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers), updatedAt: Date.now() }; s.current = null; localStorage.setItem('SC_Drawings', JSON.stringify(s)); } catch (_) {}
            d.remove(); go();
        };
    }
    /* v3512: the OPENING line was written AFTER guardReplace, so for a file whose import finishes in the same tick the
       prompt kept saying OPENING after the OPENED line had already been printed (reviewer, 19 Dec). The text is set
       before the import starts, so the OPENED line is always the last word. */
    function openFileObj(file) { if (!file) return; try { closeModal(); } catch (_) {} cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? 'جارٍ الفتح: ' : 'OPENING: ') + file.name; guardReplace(file, () => runImport(file)); }
    window.SC_openFileObj = openFileObj;

    // explicit picker (phone file picker, any file type)
    window.SC_openFile = function (input) {
        /* v3777 (Main 23 Dec 06:50): photograph the board at the moment a file is picked, before any dialog can clear it,
           so a file that reads nothing can put the drawing back. */
        try { if (window.SC_snapBoard) window.SC_snapBoard(); } catch (_) { }
        // v3498 (reviewer, v3497): a caller or a wrapper that forwards arguments may hand the input in. Use it, never ignore it.
        let inp = (input && input.tagName === 'INPUT') ? input : document.getElementById('scOpenInput');
        if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'scOpenInput'; inp.style.display = 'none'; document.body.appendChild(inp); }
        inp.value = '';
        inp.onchange = () => {
            const f = inp.files && inp.files[0];
            if (f) {
                // v273 (Main 10:04): the Files screen has to SHOW what it did. Every file opened in this session is
                // remembered here (name, time, point count once the import has run) and drawn as a bar over the grid.
                try {
                    window.SC_sessionFiles = window.SC_sessionFiles || [];
                    const rec = { name: f.name, at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), pts: null };
                    window.SC_sessionFiles.push(rec);
                    setTimeout(() => { try { rec.pts = (typeof entities !== 'undefined' && entities.filter(x => x.type === 'point').length) || 0; } catch (_) {} }, 2500);
                } catch (_) {}
                try { window.__scImportRestored = false; window.__scImportStarted = false; window.__scPickedAt = Date.now(); } catch (_) {}
                /* v3778 (Main 23 Dec 06:57): picking a file is not opening it. If nothing starts five seconds later, say so once. */
                try { setTimeout(function () {
                    try {
                        if (!window.__scPickedAt || window.__scImportStarted) return;
                        if (document.getElementById('scImpOpts')) return;
                        var m = SC_isAr() ? 'لم يبدأ الاستيراد — اضغط «مشروع جديد» لإتمام الفتح.' : 'The import did not start - press "New project" to finish opening the file.';
                        say(m); if (window.SC_toast) SC_toast(m, 6000);
                    } catch (_) { }
                }, 5000); } catch (_) {}
                try { cmdPrompt.innerText = window.SC_one('تم اختيار الملف: ' + f.name, 'FILE PICKED: ' + f.name); } catch (_) {} // v3498: proves the picker's change handler ran, whatever the file is
                window.SC_openExternal(f); try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
            }
        };
        inp.click();
    };

    // from the Android APK (base64) or any caller
    window.SC_openSharedFile = function (name, b64) {
        // v90: a file handed over by the Android app must never open UNDER the home screen (the home appears ~2 s after launch).
        try { window.SC_homeShown = 1; if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        try {
            const bin = atob(b64), u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            window.SC_openExternal(new File([u8], name || 'shared.txt'));
        } catch (e) { cmdPrompt.innerText = 'OPEN FAILED: ' + e.message; }
    };
    function drain() { const q = window.__scQ || []; window.__scQ = []; q.forEach(a => window.SC_openSharedFile(a[0], a[1])); }
    window.SC_drainShared = drain;
    setTimeout(drain, 800);
    // v91: installed PWA file handler (Chromium launchQueue): files opened from the OS go to the same open path.
    try { if (window.launchQueue && window.launchQueue.setConsumer) window.launchQueue.setConsumer(async lp => { for (const h of (lp.files || [])) { try { const f = await h.getFile(); window.SC_homeShown = 1; if (window.SC_hideHome) window.SC_hideHome(); window.SC_openExternal(f); } catch (_) {} } }); } catch (_) {}
    // v91: manifest shortcuts (?act=new / open / file)
    try { const act = (location.search.match(/[?&]act=(\w+)/) || [])[1]; if (act) { window.SC_homeShown = 1; setTimeout(() => { try { if (window.SC_hideHome) window.SC_hideHome(); if (act === 'new' && window.SC_newDrawing) window.SC_newDrawing(); else if (act === 'open' && window.SC_openDrawingDlg) window.SC_openDrawingDlg(); else if (act === 'file' && window.SC_openFile) window.SC_openFile(); } catch (_) {} }, 1200); } } catch (_) {}

    // PWA share_target: the service worker stored the shared files in cache "sc-share"
    async function fromShareCache() {
        if (!/[?&]shared=1/.test(location.search) || !window.caches) return;
        try { const mf = /[?&]sharefail=(\d+)/.exec(location.search); if (mf) { const m = 'Shared file could not be received (' + mf[1] + ')'; if (window.SC_toast) SC_toast(window.SC_tv('Shared file could not be received ({code})', { code: mf[1] }), 8000); cmdPrompt.innerText = m; } } catch (_) { }
        try {
            const c = await caches.open('sc-share'), keys = await c.keys();
            for (const k of keys) { const r = await c.match(k); const b = await r.blob(); const name = decodeURIComponent((k.url.split('/').pop() || 'shared.txt')).replace(/^\d{10,}-\d+-/, ''); await c.delete(k); window.SC_openExternal(new File([b], name)); }
            history.replaceState(null, '', location.pathname);
        } catch (e) { try { const m = 'Shared file could not be opened'; if (window.SC_toast) SC_toast(window.SC_t(m), 8000); cmdPrompt.innerText = m; } catch (_) { } }
    }
    setTimeout(fromShareCache, 900);

    // Android APK only: blob/data downloads cannot use the WebView downloader, hand them to the native bridge
    if (window.SCAndroid && SCAndroid.saveFile) {
        const origClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
            const a = this;
            if (a.download && /^(blob:|data:)/.test(a.href)) {
                if (window.SC_pickMode && SC_pickMode()) { fetch(a.href).then(r => r.blob()).then(b => SC_nativeSave(b, a.download, b.type)).catch(e => { try { cmdPrompt.innerText = 'SAVE FAILED: ' + (e && e.message || e); } catch (_) { } }); return; }
                fetch(a.href).then(r => r.blob()).then(b => { const fr = new FileReader(); fr.onload = () => { const s = String(fr.result); SCAndroid.saveFile(a.download, s.slice(s.indexOf(',') + 1), b.type || 'application/octet-stream'); try { cmdPrompt.innerText = 'SAVED TO DOWNLOADS: ' + a.download; } catch (_) {} }; fr.readAsDataURL(b); });
                return;
            }
            return origClick.apply(this, arguments);
        };
    }
})();

// ===== js/openall.js =====
// SurveyCAD Pro - OPEN ANYTHING (v81). Files that arrive from outside the app (Android "Open with", share sheet,
// launch queue, shortcuts, Data tab) open as a NEW PROJECT named after the file, straight on the board, zoomed to
// extents, with an on-screen import report. Also: toast, rename project, robust thumbnails live in home.js.
(function () {
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} };
    // ---- toast (tap to dismiss) ----
    /* (Main 27 Dec 02:43) 185 instead of 180: the reviewer measured the notice touching the drawing-tabs bar at 0.5 px
       (measured: the notice's bottom edge sat inside the drawing-tabs bar - 620 against a bar that starts at 603 on 360x800).
       202 puts its bottom edge 5 px above the bar's top on both 360x800 and 320x640; size, text, colour and timing unchanged.
    /* v3701 (Main 23:36, measured): the toast was created at bottom:86px and covered the command row's readout (.pr,
       [3,739.5,209x25]) by 17.9 of its 25 px and 195.5 of its 209 px for ~2 s. Its bottom edge now sits 4 px above the
       readout's top edge (915-180 = 735 < 739.5). Size, shape, colour, text and timing are unchanged. */
    /* v3814 (Main 24 Dec 13:16, measured): every toast added its own touchstart listener to #cadCanvas and never removed
       it when the toast timed out by itself, so three opens left nine listeners on the same canvas and the old toast
       elements stayed reachable. One listener for the whole session now, and it dismisses whichever toast is up. */
    let _toastEl = null, _toastCv = null;
    window.SC_toast = function (msg, ms, ar) {
        let t = document.getElementById('scToast'); if (t) t.remove();
        t = document.createElement('div'); t.id = 'scToast';
        t.style.cssText = 'pointer-events:none;position:fixed;left:0;right:0;margin:0 auto;width:min(92vw,420px);bottom:calc(202px + env(safe-area-inset-bottom,0px));z-index:100002;box-sizing:border-box;background:#161b22;color:#e6edf3;border:1px solid #3fb950;border-radius:12px;padding:10px 14px;font-size:13px;line-height:1.55;white-space:pre-line;box-shadow:0 4px 18px rgba(0,0,0,.6);';
        t.style.whiteSpace = 'pre-line';
        /* v3833 (owner item 47): the toast sat at bottom:180px, which is exactly on the quick-actions panel - the owner's
           screenshot shows a full row of buttons under the notice. When that panel is on screen the notice is raised
           above it, so the two boxes never touch; with no panel the place is exactly what it was. */
        try {
            const _qm = document.getElementById('scQuickMenu');
            if (_qm) { const _r = _qm.getBoundingClientRect(); if (_r.height > 4 && getComputedStyle(_qm).display !== 'none') t.style.bottom = Math.round(innerHeight - _r.top + 10) + 'px'; }
        } catch (_) { }
        /* v3711: Arabic mode shows the Arabic text only; English mode shows the English text only. */
        var _tAr = false;
        try { _tAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar') || (document.documentElement.lang === 'ar'); } catch (e) { }
        t.textContent = _tAr && ar ? ar : (window.SC_bi ? window.SC_bi(msg) : msg);
        if (ar && !_tAr) { const ad = document.createElement('div'); ad.setAttribute('dir', 'rtl'); ad.style.cssText = 'text-align:right;color:#7ee787;border-top:1px solid #30363d;margin-top:6px;padding-top:6px;'; ad.textContent = ar; t.appendChild(ad); } t.onclick = () => t.remove(); document.body.appendChild(t);
        _toastEl = t;
        setTimeout(() => { if (t.parentNode) t.remove(); if (_toastEl === t) _toastEl = null; }, ms || 9000);
        const cv = document.getElementById('cadCanvas');
        if (cv && _toastCv !== cv) {
            _toastCv = cv;
            cv.addEventListener('touchstart', () => { const el = _toastEl; if (el && el.parentNode) { el.remove(); _toastEl = null; } }, { passive: true });
        }
    };
    const baseName = n => String(n || 'Project').replace(/^.*[\\/]/, '').replace(/\.[^.]*$/, '') || 'Project';
    const uniq = (nm, s) => { let n = nm, i = 2; while (s.list[n]) n = nm + ' ' + (i++); return n; };
    const typeCounts = arr => { const c = {}; arr.forEach(e => c[e.type] = (c[e.type] || 0) + 1); return c; };
    const outliers = pts => {
        if (pts.length < 8) return 0;
        const med = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
        const E = pts.map(p => p.e), N = pts.map(p => p.n), me = med(E), mn = med(N);
        const dev = pts.map(p => Math.hypot(p.e - me, p.n - mn)), md = med(dev) || 1;
        return dev.filter(d => d > md * 12 + 50).length;
    };
    let lastReportAr = '';
    function report(file, before, nameUsed, txt) {
        const added = entities.slice(before), c = typeCounts(added), pts = added.filter(e => e.type === 'point');
        /* v3508: the point statistics - min/max and the outlier count, whose median pass sorts the points three times -
           were computed twice, once for the English report and again for the Arabic one. Computed once here, reused. */
        let _e0 = Infinity, _e1 = -Infinity, _n0 = Infinity, _n1 = -Infinity, _out = 0;
        if (pts.length) { for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p.e < _e0) _e0 = p.e; if (p.e > _e1) _e1 = p.e; if (p.n < _n0) _n0 = p.n; if (p.n > _n1) _n1 = p.n; } _out = outliers(pts); }
        const parts = Object.keys(c).map(k => c[k] + ' ' + k).join(', ');
        /* v3716: the Arabic line names the types in Arabic and keeps pline as it is (the owner's rule: command and type names stay Latin) */
        const TAR = { line: 'خط', circle: 'دائرة', text: 'نص', arc: 'قوس', point: 'نقطة', solid: 'مصمت', hatch: 'تهشير', pline: 'خط متعدد', lwpolyline: 'خط متعدد', polyline: 'خط متعدد', rect: 'مستطيل', mtext: 'نص متعدد', dimension: 'بُعد', spline: 'سبلاين', ellipse: 'قطع ناقص', insert: 'بلوك', block: 'بلوك', leader: 'سهم توضيح' };
        const partsAr = Object.keys(c).map(k => c[k] + ' ' + (TAR[k] || k)).join(', ');
        let L = (window.SC_isAr && window.SC_isAr())
            ? ('\u062a\u0645 \u0627\u0644\u0641\u062a\u062d: ' + nameUsed + ' \u2014 ' + added.length + ' \u0639\u0646\u0635\u0631 (' + (partsAr || '\u0644\u0627 \u0634\u064a\u0621') + ') \u0645\u0646 ' + file.name)
            : ('Opened: ' + nameUsed + '\n' + added.length + (added.length === 1 ? ' item' : ' items') + ' (' + (parts || 'none') + ') from ' + file.name);
        if (pts.length) {
            const f = v => v.toFixed(3);
            L += '\nE ' + f(_e0) + ' .. ' + f(_e1) + '\nN ' + f(_n0) + ' .. ' + f(_n1);
            if (_out) L += (window.SC_isAr && window.SC_isAr()) ? ('\n\u26a0 ' + _out + ' \u0646\u0642\u0637\u0629 \u0628\u0639\u064a\u062f\u0629 \u0639\u0646 \u0627\u0644\u0628\u0627\u0642\u064a') : ('\n\u26a0 ' + _out + ' point(s) far from the rest (check the file: wrong column or 0,0?)');
        }
        if (txt) {
            const lines = txt.split(/\r?\n/).filter(l => l.trim());
            const bi0 = badInfo(txt), badN = bi0.real.length, dupN = window.SC_lastImportSkipped || 0;
            const arN = (n, a, b2, c) => window.SC_arn ? window.SC_arn(n, a, b2, c) : n + ' ' + a;
            L += '\nLines in file: ' + lines.length + (badN ? ' | not readable: ' + badN : '') + (dupN ? ' | duplicates skipped: ' + dupN : '');
            lastReportAr = (badN || dupN) ? ('سطور الملف: ' + lines.length + (badN ? ' | غير مقروء: ' + arN(badN, 'صف', 'صفان', 'صفوف') : '') + (dupN ? ' | مكرر واتخطى: ' + (window.SC_arDup ? window.SC_arDup(dupN) : arN(dupN, 'نقطة', 'نقطتان', 'نقاط') + ' مكررة') : '')) : '';
            const h = bi0.hdr ? bi0.head : ''; if (h) L += '\nHeader (not imported): ' + h; if (badN) L += '\nNot readable (line: text): ' + bi0.names;
        }
        try {
            const TY = { point: 'نقطة', line: 'خط', pline: 'خط متعدد', polyline: 'خط متعدد', circle: 'دائرة', arc: 'قوس', text: 'نص', rectangle: 'مستطيل', rect: 'مستطيل', leader: 'سهم توضيح' }; /* v3756 (Main 23 Dec 03:18): 'rect' had no Arabic name, so the report printed "38 rect" inside an Arabic line */
            const par = Object.keys(c).map(k => c[k] + ' ' + (TY[k] || k)).join('، ');
            let A = 'تم الفتح: ' + nameUsed + '\n' + added.length + ' عنصر (' + (par || 'لا شيء') + ') من ' + file.name;
            /* v3756 (Main 23 Dec 03:08): a hatch whose boundary the file already draws is merged into that outline, so the
               board holds one item fewer than the file's entity count. That was silent; it is now stated with its number. */
            { const _hm = window.SC_dxfHatchMerged || 0; if (_hm) { A += '\n' + arN(_hm, 'تعبئة HATCH اندمجت مع حدودها المرسومة', 'تعبئتا HATCH اندمجتا مع حدودها المرسومة', 'تعبئات HATCH اندمجت مع حدودها المرسومة'); window.SC_dxfHatchMerged = 0; } }
            if (pts.length) {
                const f2 = v => v.toFixed(3);
                A += '\nE ' + f2(_e0) + ' .. ' + f2(_e1) + '\nN ' + f2(_n0) + ' .. ' + f2(_n1);
                if (_out) A += '\n⚠ ' + _out + ' نقطة بعيدة عن الباقي (راجع الملف: عمود غلط أو 0,0؟)';
            }
            if (txt) {
                const lines2 = txt.split(/\r\n|\r|\n/).filter(l => l.trim());
                const bi2 = badInfo(txt), bad2 = bi2.real.length, dup2 = window.SC_lastImportSkipped || 0;
                A += '\nسطور الملف: ' + lines2.length + (bad2 ? ' | غير مقروء: ' + bad2 : '') + (dup2 ? ' | مكرر واتخطى: ' + dup2 : '');
                const h2 = bi2.hdr ? bi2.head : '';
                /* v3935 (Main 26 Dec 23:31): the header row now decides the column order, so the report says the order it
                   used instead of "not used". Only the wording changes; the numbers above it are untouched. */
                if (h2) A += (window.SC_hdrOrderUsed ? '\nالترتيب من سطر الأعمدة: ' + window.SC_hdrOrderUsed : '\nالعنوان (لم يُستورد): ' + h2);
                if (bad2) A += '\nغير مقروء (سطر: نص): ' + bi2.names;
            }
            lastReportAr = A;
        } catch (_) { }
        return L;
    }
    // wait until an async import finished (preview dialog answered, parse done)
    function waitImport(before, ms) {
        return new Promise(res => {
            const t0 = Date.now(), iv = setInterval(() => {
                const pend = window.SC_importPending || document.getElementById('scTblDlg') || document.querySelector('#scTblErr');
                const err = document.getElementById('scTblErr');
                if (err) { clearInterval(iv); return res('refused'); }
                if (!pend && entities.length > before && Date.now() - t0 > 600) { clearInterval(iv); return setTimeout(() => res('ok'), 350); }
                if (!pend && entities.length <= before && Date.now() - t0 > 700 && /^(DXF IMPORTED|NO POINTS FOUND|NOTHING FOUND|IMPORTED)/.test(cmdPrompt.innerText || '')) { clearInterval(iv); return setTimeout(() => res('none'), 450); } // #370: the importer finished with 0 items: do not wait the full 25s
                if (Date.now() - t0 > (ms || 25000)) { clearInterval(iv); res(entities.length > before ? 'ok' : 'none'); }
            }, 250);
        });
    }

    // ---- import options dialog (name, new/add, column order, delimiter, units, preview) ----
    const ORD = { auto: null, 'ID,E,N,Z': ['id', 'e', 'n', 'z'], 'ID,N,E,Z': ['id', 'n', 'e', 'z'], 'E,N,Z': ['e', 'n', 'z'], 'N,E,Z': ['n', 'e', 'z'], 'E,N': ['e', 'n'], 'N,E': ['n', 'e'], 'ID,E,N': ['id', 'e', 'n'], 'ID,N,E': ['id', 'n', 'e'] };
    const UNIT = { m: 1, ftus: 1200 / 3937, ft: 0.3048 };
    const digits = t => String(t).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, c => c.charCodeAt(0) - 0x6F0).replace(/\u066B/g, '.');
    function splitLine(l, delim) {
        l = digits(l).trim(); if (!l) return [];
        let a;
        // B-quote: a quoted field keeps its delimiter inside; quotes are removed and "" becomes "
        if (l.indexOf('"') >= 0 && (delim === 'comma' || delim === 'semi' || delim === 'tab' || delim === 'auto')) {
            const dc = delim === 'comma' ? ',' : delim === 'semi' ? ';' : delim === 'tab' ? '\t' : (l.indexOf('\t') >= 0 ? '\t' : l.indexOf(';') >= 0 ? ';' : ',');
            const out = []; let cur = '', q = false, was = false;
            for (let i = 0; i < l.length; i++) { const ch = l[i];
                if (q) { if (ch === '"') { if (l[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
                else if (ch === '"' && cur.trim() === '') { q = true; was = true; cur = ''; }
                else if (ch === dc) { out.push(cur); cur = ''; }
                else cur += ch; }
            out.push(cur);
            if (!q && was) return out.map(x => x.trim());
        }
        if (delim === 'comma') a = l.split(','); else if (delim === 'semi') a = l.split(';'); else if (delim === 'tab') a = l.split('\t'); else if (delim === 'space') a = l.split(/\s+/);
        else if (l.indexOf('\t') >= 0) a = l.split('\t');
        else if (l.indexOf(';') >= 0) a = l.split(';');
        else if ((l.match(/,/g) || []).length >= 2 || (/,/.test(l) && /^[^\s,]+\s*,\s*[-+]?\d/.test(l) && !/\d,\d+(\s|$)/.test(l.split(/\s+/)[0] + ' '))) a = l.split(',');
        else a = l.replace(/(\d),(\d)/g, '$1.$2').split(/\s+/);
        return a.map(x => x.trim());
    }
    // resolve the auto delimiter ONCE per file: the delimiter that turns the most data lines into >=2 numeric fields wins (per-line guessing let description commas hijack the split)
    function resolveDelim(txt) {
        const sp = [l => l.split('\t'), l => l.split(';'), l => l.split(','), l => l.split(/\s+/)];
        const sc = [0, 0, 0, 0]; let seen = 0;
        const rawL = txt.split(/\r?\n/);
        for (let i = 0; i < rawL.length && seen < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l)) || /^\s*(#|\/\/|'|!)/.test(l)) continue; seen++;
            for (let k = 0; k < 4; k++) { const a = sp[k](digits(l).trim()); if (a.filter(isNum).length >= 2) sc[k]++; } }
        let best = 3; for (let k = 0; k < 3; k++) if (sc[k] > sc[best]) best = k;
        return best === 0 ? 'tab' : best === 1 ? 'semi' : best === 2 ? 'comma' : 'space';
    }
    // "P0,219364,733,3104992,76,120" is a decimal-comma file shredded by a comma split: pairs of (big int, short int)
    function decimalCommaAmbiguous(txt) {
        // comma-split data lines with NO point decimals anywhere, an optional text ID, then an even count (>=4) of unsigned-fraction-looking integer fields = decimal commas shredded by a comma split
        let seen = 0, amb = 0, dot = 0; const rawL = txt.split(/\r?\n/);
        for (let i = 0; i < rawL.length && seen < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l)) || /^\s*(#|\/\/|'|!)/.test(l)) continue;
            const a = digits(l).trim().split(',').map(x => x.trim()); if (a.length < 4) continue; seen++;
            if (/\d\.\d/.test(l)) { dot++; continue; }
            const j = /^[-+]?\d+$/.test(a[0]) ? 0 : 1, vals = a.slice(j);
            if (vals.length >= 4 && vals.every(x => /^[-+]?\d+$/.test(x)) && /^\d{1,4}$/.test(vals[1]) && /^\d{1,4}$/.test(vals[3])) amb++;
        }
        return seen >= 5 && dot === 0 && amb / seen >= 0.95;
    }
    // last gate before any import commits: ambiguous decimal commas, implausible coordinates, or most lines unreadable -> stop, never OPENED
    function commitCheck(txt, ord, delim, unit) {
        const dl = delim === 'auto' ? resolveDelim(txt) : delim;
        if (dl === 'comma' && decimalCommaAmbiguous(txt)) return { ok: false, msg: 'IMPORT STOPPED: this file looks like decimal commas with a comma separator - nothing imported (fix the file: semicolons or point decimals) / توقف الاستيراد: يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة - لم يتم استيراد شيء' };
        const res = customParse(txt, ord, dl, unit);
        for (let i = 0; i < res.pts.length; i++) { const p = res.pts[i]; if (!isFinite(p.e) || !isFinite(p.n) || Math.abs(p.e) >= 1e8 || Math.abs(p.n) >= 1e8) return { ok: false, msg: 'IMPORT STOPPED: coordinates are outside any plausible range for this column order - nothing imported / توقف الاستيراد: الإحداثيات خارج النطاق المعقول - لم يتم استيراد شيء' }; }
        const total = res.pts.length + res.skipped.length;
        if (total >= 20 && res.skipped.length > total * 0.5) return { ok: false, msg: 'IMPORT STOPPED: only ' + res.pts.length + ' of ' + total + ' data lines are readable with this order/delimiter - nothing imported / توقف الاستيراد: تعذر قراءة معظم الأسطر - لم يتم استيراد شيء' };
        return { ok: true, res };
    }
    const isNum = v => /^[-+]?\d+([.,]\d+)?$|^[-+]?\d+[.,]\d+[eE][-+]?\d+$/.test(String(v).trim());
    /* v3935 (Main 26 Dec 23:31, owner order «طبعا اه»: the file's own header decides the order): this path used to
       read the order from the magnitudes of the values only, so a file whose header says P,N,E,Z came out with E and N
       swapped (500010 as east when the header says that column is north). A first line that names its columns is now
       read by name - P/ID/NO = point number, E/X/east = east, N/Y/north = north, Z/H/elevation = height, in any order,
       any case, with comma, semicolon, tab or spaces. Nothing else changes: no header, or a header without both east
       and north, falls through to the value-based detector exactly as before. */
    function headerOrder(txt, delim) {
        try {
            if (delim === 'auto') delim = resolveDelim(txt);
            const first = (String(txt || '').split(/\r?\n/).find(l => l && l.trim()) || '').trim();
            if (!first) return null;
            const a = splitLine(first, delim).map(x => String(x).trim()).filter(x => x !== '');
            if (a.length < 2 || a.some(x => /^[-+]?\d/.test(x))) return null;      // a data row, not a header
            const role = t => { const k = String(t).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, '');
                if (/^(no|num|number|id|pt|pnt|point|pointid|ptid|p|name|pointno|sr|serial|\u0631\u0642\u0645|\u0627\u0644\u0631\u0642\u0645)$/.test(k)) return 'id';
                if (/^(e|east|easting|x)$/.test(k)) return 'e';
                if (/^(n|north|northing|y)$/.test(k)) return 'n';
                if (/^(z|h|el|elev|elevation|height|alt|\u0627\u0631\u062a\u0641\u0627\u0639)$/.test(k)) return 'z';
                if (/^(code|desc|description|remark|remarks|note|notes|feature|\u0643\u0648\u062f|\u0648\u0635\u0641)$/.test(k)) return 'code';
                return '?'; };
            const roles = a.map(role);
            if (roles.indexOf('e') < 0 || roles.indexOf('n') < 0) return null;      // no usable east/north pair named
            const last = Math.max(roles.lastIndexOf('e'), roles.lastIndexOf('n'), roles.lastIndexOf('z'), roles.lastIndexOf('id'));
            const order = [];
            for (let i = 0; i <= last; i++) { const r = roles[i]; if (r === 'e' || r === 'n' || r === 'z' || r === 'id') order.push(r); else return null; }
            return { order: order, key: a.map(x => x.toUpperCase()).join(','), why: (document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? 'من سطر الأعمدة' : 'from the header row', fromHeader: true };
        } catch (_) { return null; }
    }
    // detect column order from the VALUES (Egypt UTM: E ~100k-900k, N ~2.4M-3.5M) and the shape of the columns
    function detectOrder(txt, delim) {
        { const _h = headerOrder(txt, delim); if (_h) { try { window.SC_hdrOrderUsed = _h.key; } catch (_) { } return _h; } }   // v3935: a named header wins over the magnitudes
        if (delim === 'auto') delim = resolveDelim(txt);
        const rawL = txt.split(/\r?\n/), rows = [];
        for (let i = 0; i < rawL.length && rows.length < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l))) continue; const a = splitLine(l, delim); if (a.filter(isNum).length >= 2) rows.push(a); }
        if (rows.length < 1) return null;
        /* v3935 (Main 26 Dec 23:36): a file with ONE data row used to be refused unless its first cell was a text id,
           so a one-point file said "Could not detect the columns". A single row cannot be ambiguous about anything but
           the order, and the default order is E,N,Z - so it is read with that (id first when the first cell is text). */
        if (rows.length === 1) {
            const r0 = rows[0].filter(x => String(x).trim() !== '');
            const hasId = r0.length >= 3 && !isNum(r0[0]);
            const nums = hasId ? r0.slice(1) : r0;
            if (nums.length < 2 || !isNum(nums[0]) || !isNum(nums[1])) return null;
            const order = (hasId ? ['id'] : []).concat(['e', 'n', 'z'].slice(0, Math.min(3, nums.length)));
            return { order: order, key: order.map(x => x.toUpperCase()).join(','), why: (document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? 'سطر واحد بالترتيب الافتراضي' : 'single row, default order' };
        }
        const med = a => { const t = a.slice().sort((x, y) => x - y); return t[t.length >> 1]; };
        const val = v => parseFloat(String(v).replace(',', '.'));
        const colN = Math.min(6, Math.max.apply(null, rows.map(r => r.length)));
        const numFrac = j => rows.filter(r => isNum(r[j])).length / rows.length;
        // id column: first column is text in most rows, or integers 1..n-like while the next two columns are numeric
        let hasId = false, c0 = 0;
        if (numFrac(0) < 0.5) { hasId = true; c0 = 1; }
        else { const ints = rows.every(r => /^\d{1,6}$/.test((r[0] || '').trim())); const nv = x => Math.abs(parseFloat(String(x).replace(',', '.'))); if (colN === 3 && rows.every(r => nv(r[0]) >= 1e5 && nv(r[2]) < 1e4 && isNum(r[1]) && isNum(r[2]))) { window.__scNoIdBranch = true; } else window.__scNoIdBranch = false; if (!window.__scNoIdBranch && ints && numFrac(1) > .8 && numFrac(2) > .8 && (rows.length >= 3 || rows.every(r => Math.abs(parseFloat(String(r[1]).replace(',', '.'))) >= 1e5 && Math.abs(parseFloat(String(r[2]).replace(',', '.'))) >= 1e5))) { hasId = true; c0 = 1; } }
        const cols = []; for (let j = c0; j < colN && cols.length < 3; j++) if (numFrac(j) > 0.6) cols.push(j); else break;
        if (cols.length < 2) return null;
        const m1 = med(rows.filter(r => isNum(r[cols[0]])).map(r => Math.abs(val(r[cols[0]])))), m2 = med(rows.filter(r => isNum(r[cols[1]])).map(r => Math.abs(val(r[cols[1]]))));
        let first = 'e', second = 'n', why = (window.SC_isAr ? (window.SC_isAr() ? 'الافتراضي E,N' : 'default E,N') : 'default E,N'); if (typeof window !== 'undefined' && window.__scNoIdBranch && !hasId) why = 'E,N,Z without ID (first column is coordinate-sized, third is a small elevation)';
        if (m1 > 1e6 && m2 < 1e6) { first = 'n'; second = 'e'; why = 'N ~ ' + Math.round(m1 / 1000) + 'k is larger than E ~ ' + Math.round(m2 / 1000) + 'k'; }
        else if (m2 > 1e6 && m1 < 1e6) { why = 'E ~ ' + Math.round(m1 / 1000) + 'k, N ~ ' + Math.round(m2 / 1000) + 'k (Egypt UTM ranges)'; }
        if (m1 >= 1e8 || m2 >= 1e8) return null; // absurd magnitudes mean misread IDs or a bad split
        const order = (hasId ? ['id'] : []).concat([first, second]); if (cols.length > 2) order.push('z');
        return { order: order, why: why, key: order.map(x => x.toUpperCase()).join(',') };
    }
    // review-2: a recognised header line is not a bad line; name the real skipped lines (1-based line numbers in the file).
    function badInfo(txt) {
        const sk = window.__scSkipLines || [], raw = String(txt || '').split(/\r?\n/), l1 = raw[0] || '';
        const hdr = sk.indexOf(1) >= 0 && /[A-Za-z\u0600-\u06FF]/.test(l1) && l1.split(/[\s,;\t]+/).filter(t => /^[-+]?\d/.test(t)).length < 2;
        const real = sk.filter(n => !(n === 1 && hdr));
        const names = real.slice(0, 5).map(n => n + ': ' + (raw[n - 1] || '').replace(/\s+/g, ' ').trim().slice(0, 30)).join(' ; ') + (real.length > 5 ? ' ...' : '');
        return { real: real, hdr: hdr, names: names, head: l1.trim().slice(0, 40) };
    }
    function customParse(txt, order, delim, unit) {
        if (delim === 'auto') delim = resolveDelim(txt);
        const out = [], skipped = []; const k = UNIT[unit] || 1; let n = 0;
        txt.split(/\r?\n/).forEach((l, i) => {
            if (!l.trim()) return; if (/^\s*(#|\/\/|'|!)/.test(l)) return; const a = splitLine(l, delim); const rec = {}; if (order[0] === 'id' && a.length > order.length + 2 && !isNum(a[1])) { /* id with spaces handled by delimiter choice */ } let ok = true;
            order.forEach((f, j) => { const v = a[j]; if (v === undefined) { if (f !== 'z' && f !== 'id') ok = false; return; } if (f === 'id') rec.id = v; else { const x = parseFloat(String(v).replace(/^([-+]?\d+),(\d+)$/, '$1.$2')); if (!isFinite(x) || !/^[-+]?[\d.,eE+-]+$/.test(v)) { if (f !== 'z') ok = false; } else rec[f] = x * k; } });
            if (!ok || rec.e === undefined || rec.n === undefined) { skipped.push(i + 1); return; }
            n++; out.push({ type: 'point', id: rec.id || '', fromFile: !rec.id && a.length <= order.length, e: rec.e, n: rec.n, z: rec.z || 0, code: a.length > order.length ? a.slice(order.length).join(' ') : '', layer: 'POINTS' });
        });
        return { pts: out, skipped };
    }
    // v291 (Main 05:30): a file nobody can read now says WHY - an unsupported separator is not a column-order problem.
    // v292 (Main 05:47): the Open File path and the Data > Import path must say the same words: English in English mode,
    // English + Arabic in Arabic mode (English mode never shows Arabic letters).
    function scIsAr() { try { return (window.SC_lang ? SC_lang() : document.documentElement.getAttribute('data-sc-lang')) === 'ar'; } catch (_) { return false; } }
    function unreadableWhy(txt) {
        const pipe = /\|/.test(String(txt || ''));
        return {
            en: pipe ? 'the separator "|" is not supported - use comma, semicolon, tab or space'
                     : 'the columns are not understood - each line needs two numbers (E, N); pick the Column order yourself',
            ar: pipe ? 'الفاصل "|" غير مدعوم - استخدم فاصلة أو فاصلة منقوطة أو تاب أو مسافة'
                     : 'الأعمدة غير مفهومة - كل سطر محتاج رقمين (E, N)، اختر ترتيب الأعمدة بنفسك'
        };
    }
    window.SC_unreadableWhy = unreadableWhy;
    window.SC_noDetectMsg = function (txt) {
        const w = unreadableWhy(txt);
        return 'Could not detect the columns - nothing imported: ' + w.en + (scIsAr() ? ' / ' + w.ar + ' / تعذّر اكتشاف الأعمدة - لم يتم استيراد شيء' : '');
    };
    function noDetectMsg(txt) { return window.SC_noDetectMsg(txt); }
    function optionsDialog(file, txt, isText, hasBoard) {
        return new Promise(res => {
            { const old = document.getElementById('scImpOpts'); if (old) { const c = old.querySelector('#scIoNo'); if (c) c.click(); else old.remove(); } } // B18: a new Open replaces a dialog left open by an earlier file (that one is cancelled)
            /* v3985 (Main 16:18): the dialog sat at z-index 10040, UNDER #scSplash (z-index 100000), so when a file was picked
               while the launch splash was still up the splash took every tap for seconds (measured: elementsFromPoint(196,426)
               returned #scSplash above #scImpOpts). The dialog's own box, colours, text and place are untouched - only its
               stacking, so it receives touches from the first frame it exists. */
            const d = document.createElement('div'); d.id = 'scImpOpts';
            d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:100200;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;';
            const lab = 'display:block;font-size:12px;color:#8b949e;margin-top:8px;', inp = 'width:100%;box-sizing:border-box;min-height:40px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:6px 8px;font-size:14px;';
            const B = (id, t, bg) => '<button id="' + id + '" style="flex:1;min-height:46px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:14px;font-weight:bold;">' + t + '</button>';
            const rows = isText ? txt.split(/\r?\n/).filter(l => l.trim()).slice(0, 5) : [];
            const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
            d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:14px;width:min(92vw,360px);max-height:92vh;overflow:auto;color:#e6edf3;">' +
                '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + (window.SC_T2?SC_T2('استيراد','Import'):'Import') + '</div><div style="font-size:11px;color:#8b949e;direction:ltr;word-break:break-all;">' + esc(file.name) + ' | ' + Math.round(file.size / 1024 * 10) / 10 + ' KB</div>' +
                (SC_isAr() ? '' : '<div style="font-size:11px;color:#8b949e;">Command: Data > Open / Import (OPEN)</div>') +
                (isText ? '<div style="font-size:11px;color:#8b949e;margin-top:8px;">' + (SC_isAr() ? 'البيانات (أول صفوف):' : 'DATA (first rows):') + '</div><pre id="scIoPrev" style="margin:2px 0;padding:6px;background:#0d1117;border-radius:8px;font-size:11px;direction:ltr;overflow:auto;max-height:110px;">' + esc(rows.join('\n')) + '</pre><div id="scIoParsed" style="font-size:11px;color:#3fb950;"></div>' : '') +
                '<label style="' + lab + '">' + (SC_isAr() ? 'اسم المشروع' : 'Project name') + '</label><input id="scIoName" dir="auto" style="' + inp + '" value="' + esc(baseName(file.name)).replace(/"/g, '&quot;') + '">' +
                (isText ? '<label style="' + lab + '">' + (SC_isAr() ? 'ترتيب الأعمدة' : 'Column order') + '</label><select id="scIoOrd" style="' + inp + '">' + Object.keys(ORD).map(k => '<option value="' + k + '">' + (k === 'auto' ? '' + (SC_isAr() ? 'تلقائي' : 'Auto-detect') + '' : k) + '</option>').join('') + '</select>' +
                    '<label style="' + lab + '">' + (SC_isAr() ? 'الفاصل' : 'Delimiter') + '</label><select id="scIoDel" style="' + inp + '"><option value="auto">' + (SC_isAr() ? 'تلقائي' : 'Auto') + '</option><option value="comma">Comma ,</option><option value="space">Space / Tab</option><option value="semi">Semicolon ;</option></select>' +
                    '<label style="' + lab + '">' + (SC_isAr() ? 'الوحدات' : 'Units') + '</label><select id="scIoUnit" style="' + inp + '"><option value="m">' + (SC_isAr() ? 'متر' : 'Meters') + '</option><option value="ftus">US survey feet</option><option value="ft">International feet</option></select>' +
                    '' : '') +
                '<div style="display:flex;gap:6px;margin-top:10px;">' + B('scIoNew', (SC_isAr() ? 'مشروع جديد' : 'New project'), '#238636') + (hasBoard && !/\.scad$/i.test(file.name) ? B('scIoAdd', (SC_isAr() ? 'إضافة إلى الحالي' : 'Add to current'), '#1f6feb') : '') + '</div>' + '<div style="margin-top:6px;">' + B('scIoNo', (SC_isAr() ? 'إلغاء' : 'Cancel'), '#21262d').replace('flex:1', 'width:100%') + '</div></div>';
            document.body.appendChild(d);
            const g = id => document.getElementById(id);
            const upd = () => { if (!isText) return; const o = g('scIoOrd').value; const el = g('scIoParsed'); let ord = ORD[o], note = ''; if (o === 'auto') { const dt = detectOrder(txt, g('scIoDel').value); if (!dt) { el.style.color = '#d29922'; el.textContent = decimalCommaAmbiguous(txt) ? 'This file looks like decimal commas with a comma separator - fix the file (semicolons or point decimals) / يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة' : noDetectMsg(txt); return; } ord = dt.order; note = ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? 'المكتشف: ' : 'Detected: ') + dt.key + ' (' + dt.why + ')\n'; } const r = customParse(txt, ord, g('scIoDel').value, g('scIoUnit').value); el.style.color = r.pts.length ? '#3fb950' : '#f85149'; el.style.whiteSpace = 'pre-line'; el.textContent = note + r.pts.length + ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? (r.pts.length === 1 ? ' نقطة' : ' نقاط') : (r.pts.length === 1 ? ' point' : ' points')) + ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? ' | تم تخطي ' : ' | skipped ') + r.skipped.length + '\n' + r.pts.slice(0, 3).map(p => p.id + '  E ' + p.e.toFixed(3) + '  N ' + p.n.toFixed(3) + '  Z ' + p.z.toFixed(3)).join('\n'); };
            const done = mode => {
                if (isText) {
                    const od = g('scIoOrd').value, dl0 = g('scIoDel').value;
                    const ord = od === 'auto' ? (detectOrder(txt, dl0) || {}).order : ORD[od];
                    const el = g('scIoParsed');
                    if (!ord) { if (el) { el.style.color = '#f85149'; el.textContent = decimalCommaAmbiguous(txt) ? 'This file looks like decimal commas with a comma separator - fix the file (semicolons or point decimals) / يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة' : noDetectMsg(txt); } return; }
                    const chk = commitCheck(txt, ord, dl0, g('scIoUnit').value);
                    if (!chk.ok) { if (el) { el.style.color = '#f85149'; el.textContent = chk.msg; } return; }
                }
                const v = { mode, name: g('scIoName').value.trim() || baseName(file.name), order: isText ? g('scIoOrd').value : 'auto', delim: isText ? g('scIoDel').value : 'auto', unit: isText ? g('scIoUnit').value : 'm' }; d.remove(); res(v);
            };
            g('scIoNew').onclick = () => done('new'); if (g('scIoAdd')) g('scIoAdd').onclick = () => done('add'); g('scIoNo').onclick = () => { d.remove(); res(null); };
            const updSafe = () => { try { upd(); } catch (e) { const el = g('scIoParsed'); if (el) { el.style.color = '#f85149'; el.textContent = 'Preview failed: ' + (e && e.message); } } };
            if (isText) { ['scIoOrd', 'scIoDel', 'scIoUnit'].forEach(i => g(i).onchange = updSafe); updSafe(); }
        });
    }
    async function readText(file) {
        const u = new Uint8Array(await file.arrayBuffer());
        if (u[0] === 0xFF && u[1] === 0xFE) return new TextDecoder('utf-16le').decode(u.subarray(2));
        if (u[0] === 0xFE && u[1] === 0xFF) return new TextDecoder('utf-16be').decode(u.subarray(2));
        if (u[0] === 0xEF && u[1] === 0xBB && u[2] === 0xBF) return new TextDecoder('utf-8').decode(u.subarray(3));
        try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (_) { return new TextDecoder('windows-1256').decode(u); }
    }
    window.SC_readText = readText;
    let busy = Promise.resolve();
    window.SC_openExternal = function (file) { try { const old = document.getElementById('scImpOpts'); if (old) { const c = old.querySelector('#scIoNo'); if (c) c.click(); else old.remove(); } } catch (_) {} /* B18: a new Open cancels an import dialog left open by an earlier file, so the queue does not wait on it forever */ busy = Promise.race([busy.catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => openExternal(file)).catch(e => say('OPEN FAILED: ' + (e && e.message))); return busy; }; /* v3498: the queue is bounded - an earlier open still waiting on a dialog must never make the next file do nothing */
    /* v3516 (owner 19 Dec, data safety): SC_importBusy covers the whole of an import, so the 2 s crash-safety autosave
       in recovery.js never writes a half-imported board. The import saves its own complete copy when it finishes. */
    async function openExternal(file) {
        if (!file) return;
        /* v4154 (measured: the picker path (SC_openFile) photographs the board before anything can clear it, but this path -
           drag and drop, the Android share sheet, launchQueue - never did, so a file that read nothing left the board empty
           with nothing to restore: 51,807 items -> 0, measured on a truncated .dwg. The same photograph is taken here, one
           call, 0.6 ms for 51,807 items; the restore path and every message stay exactly as they are. */
        try { if (window.SC_snapBoard) window.SC_snapBoard(); } catch (_) { }
        window.SC_importBusy = true;
        try { return await openExternalInner(file); } finally { window.SC_importBusy = false; }
    }
    async function openExternalInner(file) {
        if (!file) return;
        // #368: no state leaks between files - reset import counters at the start of every open
        window.SC_lastDxfSkipped = []; window.SC_lastImportSkipped = 0; window.SC_lastImportSkippedLines = 0; window.__scSkipLines = []; lastReportAr = ''; window.SC_lastDxfTruncated = 0;
        try { window.SC_importPending = 0; const se = document.getElementById('scTblErr'); if (se) se.remove(); const sd = document.getElementById('scTblDlg'); if (sd) sd.remove(); } catch (_) {} // stale refusal/pending from a previous rejected import must not poison this open
        try { closeModal(); } catch (_) {}
        say('READING: ' + file.name);
        if (window.SC_routeFile) { const handled = await window.SC_routeFile(file, 'pre'); if (handled) return; }
        let txt = ''; try { if (!/\.(scad|zip|kmz|dxf|dwg)$/i.test(file.name)) txt = await readText(file); } catch (_) {}
        // v263 (Main 20:24 item 15): comment lines ("# ..." and "// ...") in a point table are not data. Dropped here, counted, and said in the report.
        window.SC_commentLines = 0;
        if (txt && !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name)) { const ls = txt.split(/\r?\n/); const keep = ls.filter(l => !/^\s*(#|\/\/)/.test(l)); if (keep.length < ls.length && keep.some(l => l.trim())) { window.SC_commentLines = ls.length - keep.length; txt = keep.join('\n'); } }
        // B10: a quoted field that is a number with thousands separators ("500,000.25") is the number 500000.25; nothing else is touched
        if (txt && /"[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?"/.test(txt)) txt = txt.replace(/"([+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?)"/g, (m, v) => v.replace(/,/g, ''));
        if (txt && !/\.(scad|zip|kmz|dxf|dwg)$/i.test(file.name)) { let nul = 0; const n4 = Math.min(txt.length, 4096); for (let i = 0; i < n4; i++) if (txt.charCodeAt(i) === 0) nul++; if (nul > 8) { const m = 'This file is binary, not text. Export it as DXF, CSV or TXT and import that.'; say(m); if (window.SC_toast) SC_toast(window.SC_t('This file is binary, not text. Export it as DXF, CSV or TXT and import that.'), 9000); return; } } // #370: binary file stops with a bilingual message before any dialog
        const s = window.SC_dwg.store();
        const isText = !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name) && !!txt;
        // v300 (Main 07:31): a .gpx opened from the device left the command line on "READING: t.gpx" for as long as the
        // Import dialog waited for a tap, which reads as a hang. The line now says what it is waiting for.
        say('WAITING: ' + file.name + ' - tap Import in the dialog to continue, or Cancel');
        const o = await optionsDialog(file, txt, isText, entities.length > 0 || !!s.current);
        if (!o) { say('OPEN CANCELLED'); return; }
        /* v4154 (measured: this one call serialised the whole 51,807-item board to JSON on the main thread - 309-318 ms of
           the 383 ms between the tap and the start of the read, and 25.5 MB of garbage). The open replaces the board with a
           new array, so the state it protects is already the state written to device storage by the previous open, and the
           recovery copy in IDB is what survives a crash. The snapshot is therefore not taken here; the risky-operation
           snapshots (Delete / Move / Rotate ...) keep their JSON exactly as before. */
        // (v4154: SC_markGood('open ...') removed from the open path only)
        let nm = s.current, nm0 = o.name;
        if (o.mode === 'new') { nm = uniq(o.name, s); window.SC_dwg.newBoard(nm);
            /* v3815 (Main 24 Dec 13:23, measured with Runtime.queryObjects): a new board replaces the entity array, but two
               caches kept the OLD array alive - window.__scSnapEnts (the frame-append fast path, v3491) and
               window._scSegC.ents (the segment cache). Measured: 2 live 51807-item arrays after one open, 4 after two, and
               +50 MB of JS heap per open. Both are caches of the CURRENT board only, so they are dropped when the board
               changes: the worst case is one full frame instead of an append, and nothing reads stale data. */
            try { window.__scSnapEnts = null; window._scSegC = null; } catch (_) { } }
        try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        const before = entities.length;
        const u0 = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0;
        const d0 = !!window.SC_dirty;
        const rollbackHist = () => { try { while (typeof undoStack !== 'undefined' && undoStack && undoStack.length > u0) undoStack.pop(); window.SC_dirty = d0; } catch (_) {} };
        try { window.__scImportStarted = true; window.__scPickedAt = 0; } catch (_) { }
        say('OPENING: ' + file.name);
        /* v4078 (Main 08:00): the import pushes a snapshot of the board as it was before the file, so an undo press in the
           seconds between the start of the open and the reset at the OPENED line undid the import itself (measured: 51,807
           -> 0). Undo/redo do nothing until the open reaches a terminal state. */
        try { window.__scOpening = 1; } catch (_) { }
        const opT0 = Date.now(), opIv = setInterval(() => { try { const s = Math.floor((Date.now() - opT0) / 1000); if (s >= 2 && /^(OPENING:|جارٍ الفتح:)/.test(cmdPrompt.innerText)) cmdPrompt.innerText = ((document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? 'جارٍ الفتح: ' : 'OPENING: ') + file.name + ' (' + s + 's)'; } catch (_) {} }, 1000);
        let how = 'handleFileImport';
        let ord0 = isText ? (o.order === 'auto' ? (detectOrder(txt, o.delim) || {}).order : ORD[o.order]) : null;
        if (isText && !ord0) { const m = 'IMPORT STOPPED: ' + noDetectMsg(txt); say(m); if (window.SC_toast) SC_toast(window.SC_t(m), 8000); return; }
        if (isText && ord0) { const chk2 = commitCheck(txt, ord0, o.delim, o.unit); if (!chk2.ok) { say(chk2.msg); if (window.SC_toast) SC_toast(chk2.msg, 8000); return; } const r0 = chk2.res; saveHistory(); try { if (window.SC_guardArm) SC_guardArm(); } catch (_) {} r0.pts.forEach(p => entities.push(p)); how = 'route'; window.__scSkipLines = r0.skipped; }
        // v3497 (reviewer, v3496): Data > Open > From device with a DXF could end with zero items and nothing said.
        // DXF now runs through the very parser Points > Import Points runs (parseDXF), and every outcome says something.
        if (how === 'handleFileImport' && /\.dxf$/i.test(file.name)) {
            let dxfTxt = '';
            try { dxfTxt = await readText(file); } catch (e) { dxfTxt = ''; }
            if (/^AutoCAD Binary DXF/.test(dxfTxt)) { const m = 'DXF not read: ' + file.name + ' is a BINARY DXF - save it as ASCII DXF and open it again'; say(m); if (window.SC_toast) SC_toast(window.SC_t('DXF not read: this is a binary DXF - save it as ASCII DXF and open it again'), 9000); return; }
            if (!dxfTxt || !/\bSECTION\b/.test(dxfTxt)) { const m = 'DXF not read: ' + file.name + ' is not a DXF file (no SECTION found) - nothing imported'; say(m); if (window.SC_toast) SC_toast(m, 9000); return; }
            try { window.parseDXF(dxfTxt); how = 'route'; }
            catch (e) { const m = 'DXF could not be read: ' + file.name + ' - ' + ((e && e.message) || e); say(m); if (window.SC_toast) SC_toast(m, 9000); return; }
        }
        if (how === 'handleFileImport' && /\.xml$/i.test(file.name) && /<LandXML/i.test(txt) && window.SC_parseLandXML) { const lx = window.SC_parseLandXML(txt); if (lx.length) { saveHistory(); lx.forEach(e => entities.push(e)); } how = 'route'; }
        if (how === 'handleFileImport' && window.SC_routeFile) { const h2 = await window.SC_routeFile(file, 'import'); if (h2) how = 'route'; }
        if (how !== 'route') handleFileImport({ files: { item: () => file, length: 1 } });
        let r;
        /* v3508: the DWG path finishes inside its own call (await importDb returned before this line), yet the caller
           then ran waitImport, which polls for 600 ms and adds another 350 ms before answering - a fixed ~0.95 s wait
           for items that were already on the board. It only runs now for imports that really are still running. */
        if (window.__scBadDwg) { window.__scBadDwg = false; r = 'none'; } /* v3889: a file whose header is not a DWG fails here at once - the 25 s poll waited for items that could never arrive (45 s with a big board open) */
        else if (window.SC_importDoneSync) { window.SC_importDoneSync = false; r = 'ok'; }
        else if (entities.length > before) r = await waitImport(before);
        else if (/\.dxf$/i.test(file.name)) r = document.getElementById('scTblErr') ? 'refused' : 'none'; // v3497: the DXF parse is synchronous - it is finished here, so do not sit 25 s waiting for items that are not coming
        else if (isText || !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name)) r = document.getElementById('scTblErr') ? 'refused' : 'none'; // text-like files parse synchronously: nothing more is coming, do not wait 25s
        else { r = await waitImport(before); }
        clearInterval(opIv);
        try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        if (entities.length > before) {
            const F = v => typeof v === 'number' && isFinite(v) && Math.abs(v) < 1e8;
            const Q = v => v !== null && typeof v === 'object' && F(v.e) && F(v.n);
            const bad = ent => { const t = ent.type; if (t === 'point' || t === 'text') return !(F(ent.e) && F(ent.n) && (ent.z === undefined || (typeof ent.z === 'number' && isFinite(ent.z)))); if (t === 'line') return !(Q(ent.p1) && Q(ent.p2)); if (t === 'circle' || t === 'arc') { if (!Q(ent.center)) return true; if (!(typeof ent.radius === 'number' && isFinite(ent.radius) && ent.radius > 0 && ent.radius < 1e8)) return true; return false; } if (ent.pts) { if (!Array.isArray(ent.pts)) return true; for (let k = 0; k < ent.pts.length; k++) if (!Q(ent.pts[k])) return true; } if (ent.p1 !== undefined && !Q(ent.p1)) return true; if (ent.p2 !== undefined && !Q(ent.p2)) return true; if (ent.center !== undefined && !Q(ent.center)) return true; if (ent.radius !== undefined && !(typeof ent.radius === 'number' && isFinite(ent.radius) && ent.radius > 0 && ent.radius < 1e8)) return true; return false; };
            let nb = 0; for (let k = before; k < entities.length; k++) if (bad(entities[k])) nb++;
            if (nb) { entities.splice(before); try { selectedIndices.clear(); render(); } catch (_) {} const m = window.SC_one('توقف الاستيراد: ' + nb + ' عنصر بإحداثيات غير صالحة - لم يتم استيراد شيء', 'IMPORT STOPPED: ' + nb + ' item(s) have absurd or invalid coordinates - nothing imported'); rollbackHist(); clearInterval(opIv); say(m); if (window.SC_toast) SC_toast(window.SC_tv('IMPORT STOPPED: {n} item(s) have absurd or invalid coordinates - nothing imported', { n: nb }), 8000); return; }
        }
        if (entities.length > before) {
            window.SC_dwg.saveCurrent(nm);
            try { zoomExtents(); const w0 = screenToWorld(width / 2, height / 2); cursorWorld.e = w0.e; cursorWorld.n = w0.n; updateLiveCoords(w0.e, w0.n, 0); render(); } catch (_) {}
            // v260 (Main, 09:25): wait for the duplicate guard to actually finish, not a fixed 450 ms. Under load the
            // guard was still removing duplicates when this line was written, so OPENED showed the pre-guard count.
            // v260 (Main, 10:09): if the duplicate check has not settled by the cap, do not print a number that can still
            // change. Say the check is running, wait for the guard's own window to close (bounded), then print once.
            let _gw = null;
            /* v3502: one last duplicate pass, run right here and now - not on a timer - so the number OPENED prints is the
               final one on a fast phone and on a slow one alike. */
            try { if (window.SC_guardNudge) window.SC_guardNudge(); } catch (_) { }
            /* v3506: build the snap grid in the background 3 s after the drawing is on screen, so the first tap is instant */
            try { window.__warmSched = (window.__warmSched || 0) + 1; setTimeout(function () { window.__warmFired = (window.__warmFired || 0) + 1; try { if (window.SC_snapWarm) window.SC_snapWarm(); } catch (_) { } }, 3000); } catch (_) { }
            try {
                /* v3503: the pass above is synchronous, so when it has nothing left to do there is nothing to wait for.
                   SC_guardWait would otherwise sit out its 700 ms quiet window for a count that is already final. */
                if (window.SC_guardDone && window.SC_guardDone()) _gw = { settled: true, skipped: window.SC_lastImportSkipped || 0, ms: 0 };
                else if (window.SC_guardWait) {
                    _gw = await window.SC_guardWait(6000);
                    if (_gw && _gw.settled === false) { say('OPENED ' + nm + ': duplicate check still running...'); _gw = await window.SC_guardWait(12000); }
                } else await new Promise(r => setTimeout(r, 450));
            } catch (_) { await new Promise(r => setTimeout(r, 450)); }
            if (_gw && _gw.settled === false) {
                say('OPENED ' + nm + ': duplicate check still running, count not final (' + (entities.length - before) + ' so far)');
                if (window.SC_toast) SC_toast(window.SC_tv('OPENED {name}: duplicate check still running, count not final ({n} so far)', { name: nm, n: entities.length - before }), 9000);
                return;
            }
            /* v3778 (Main 23 Dec 06:57): if a failed read already put the previous drawing back, the items counted here
               are the restored ones, not imported ones - say the failure instead of "opened: N items". */
            if (window.__scImportRestored) { window.__scImportRestored = false; try { window.SC_failedImport(file.name, true); } catch (_) { } return; }
            const dups = window.SC_lastImportSkipped || 0, bi1 = badInfo(txt), badLines = bi1.real.length;
            const dxfSk = (window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? window.SC_lastDxfSkipped.join(', ') : '';
            let L = report(file, before, nm + (o.mode === 'add' ? (SC_isAr() ? '  (أُضيف إلى المشروع الحالي)' : '  (added to current project)') : '') + (o.mode === 'new' && nm !== nm0 ? ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '  (\u0627\u0644\u0627\u0633\u0645 \u0645\u0648\u062c\u0648\u062f \u0628\u0627\u0644\u0641\u0639\u0644\u060c \u0623\u0636\u064a\u0641 \u0631\u0642\u0645)' : '  (name existed, added a number)') : ''), txt);
            if (window.SC_dwgReport) { L = window.SC_dwgReport + '\n' + L; window.SC_dwgReport = ''; }
            let tail = '';
            /* v3955 (Main 27 Dec 03:27): the Arabic report line kept its English tails - measured on qa-dup60:
               "... من qa-dup60.txt | 1 bad line(s) skipped | 19 duplicate point(s) skipped | skipped lines: 21: P,N,E,Z".
               The head is Arabic, so the translator refuses the line and the tails were never reached. Each tail is now
               written in the Arabic this same file already uses for it (the rules at the top of b4.js and the report card
               below): no new wording, the numbers keep their own digits, and English mode is byte for byte unchanged.
               The line number and text after "الأسطر المتخطاة:" are left exactly as they are printed today. */
            const _arT = (window.SC_isAr && window.SC_isAr());
            const _arN = (n, a, b, c) => (window.SC_arn ? window.SC_arn(n, a, b, c) : n + ' ' + a);
            const _arDup = n => (window.SC_arDup ? window.SC_arDup(n) : ((+n === 2) ? 'نقطتين مكررتين' : _arN(n, 'نقطة', 'نقطتان', 'نقاط') + ' مكررة'));
            if (window.SC_commentLines) tail += _arT ? (' | تم تخطي ' + _arN(window.SC_commentLines, 'سطر تعليق', 'سطرَي تعليق', 'أسطر تعليق')) : (' | ' + window.SC_commentLines + ' comment line(s) skipped');
            if (badLines) tail += _arT ? (' | غير مقروء: ' + _arN(badLines, 'صف', 'صفان', 'صفوف')) : (' | ' + badLines + ' bad line(s) skipped');
            if (dups) tail += _arT ? (' | تم تخطي ' + _arDup(dups)) : (' | ' + dups + ' duplicate point(s) skipped');
            if (badLines) tail += (_arT ? ' | الأسطر المتخطاة: ' : ' | skipped lines: ') + bi1.names;
            if (dxfSk) tail += _arT ? (' | غير مستورد: ' + (window.SC_arParts ? window.SC_arParts(dxfSk) : dxfSk)) : (' | NOT IMPORTED: ' + dxfSk);
            if (window.SC_lastDxfTruncated) tail += _arT ? ' | تحذير: الملف مقطوع - تم استيراد ما أمكن قراءته' : ' | WARNING: file ends abruptly - imported what was readable';
            if (window.SC_lastImportSkippedLines) tail += _arT ? (' | تم تخطي ' + _arN(window.SC_lastImportSkippedLines, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة')) : (' | ' + window.SC_lastImportSkippedLines + ' duplicate line(s) skipped');
            /* v3830 (Main 24 Dec, the DXF item's part (a)): the fill that rides on an item's own outline is stated in the
               report with its number, and how many of them the file's drawn boundary absorbed. Numbers only, in the same
               tail the other counts use: nothing on the board and no layout changes. */
            try {
                const _hf = entities.slice(before).reduce((k, e) => k + (e && e.hatch ? 1 : 0), 0), _hm = window.SC_dxfHatchMerged || 0;
                if (_hf || _hm) {
                    tail += (window.SC_isAr && window.SC_isAr())
                        ? (' | \u062a\u0639\u0628\u0626\u0629 HATCH: ' + _hf + ' \u0639\u0646\u0635\u0631' + (_hm ? ' (' + _hm + ' \u0627\u0646\u062f\u0645\u062c\u062a \u0645\u0639 \u062d\u062f\u0648\u062f\u0647\u0627 \u0627\u0644\u0645\u0631\u0633\u0648\u0645\u0629)' : ''))
                        : (' | HATCH fills: ' + _hf + ' item(s)' + (_hm ? ' (' + _hm + ' merged into their drawn boundary)' : ''));
                }
            } catch (_) { }
            // v300: only files that arrive as projected E/N can be in the wrong UTM zone. GPX/KML/KMZ/GeoJSON carry
            // lat/lon and are converted into the drawing zone here, so their eastings are correct by construction.
            if (!/\.(gpx|kml|kmz|geojson|json)$/i.test(file.name)) { const _zwO = (window.scZoneOutWarn ? window.scZoneOutWarn(entities.slice(before)) : ''); if (_zwO) tail += ' | ' + (window.SC_isAr && window.SC_isAr() ? String(_zwO).replace(/WARNING: coordinates look like UTM (\d+[NS](?:\/\d+[NS])?), drawing is UTM (\S+) - check before saving/g, function (mm, a, b) { return '\u062a\u062d\u0630\u064a\u0631: \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u062a\u0628\u062f\u0648 UTM ' + a + ' \u0648\u0627\u0644\u0631\u0633\u0645 UTM ' + b + ' - \u0631\u0627\u062c\u0639 \u0642\u0628\u0644 \u0627\u0644\u062d\u0641\u0638'; }) : _zwO); }
            const _uo = ({ foot: 'feet', inch: 'inches', millimeter: 'millimetres', centimeter: 'centimetres', meter: 'metres' })[(window.SC_unitOf ? window.SC_unitOf() : '')];
            /* v3956 (Main 27 Dec 03:30): the raw text of a skipped line pushed the bubble's text out of its own box - measured
               on the 5 x 30-character worst case: the text box started at x = -18 while the bubble starts at 62, the end of the
               text sat under the report card, and the screen edge cut the first letter off. The bubble now names the line
               numbers only (same label, no new word); the card below still prints the number and the raw text, unchanged.
               Every other piece of the line passes through exactly as it was. */
            const _skNums = bi1.real.slice(0, 5).join(', ') + (bi1.real.length > 5 ? ' ...' : '');
            const tailSay = (badLines && bi1.names) ? String(tail).split(bi1.names).join(_skNums) : String(tail);
            window.__scPreImport = null;
            /* v4070 (Main 07:23, measured: on a freshly opened 51807-item file one press of Undo took the board to 0 items
               and the canvas went blank). The open path pushes a snapshot of the board as it was BEFORE the file, so that
               pre-import state sat on the undo stack as if it were an edit. A successful open is the board's first state,
               not an undoable step: the history starts empty, exactly as New Drawing and Restore already do. */
            try { if (typeof undoStack !== 'undefined') undoStack = new Array(); if (typeof redoStack !== 'undefined') redoStack = new Array(); if (typeof refreshUndoChipGlobal === 'function') refreshUndoChipGlobal(); } catch (_) { }
            try { window.__scOpening = 0; } catch (_) { }
            say(window.SC_isAr() ? ((String(L).split('\n').filter(function (x) { return /^\u062a\u0645 \u0627\u0644\u0641\u062a\u062d:/.test(x); })[0] || String(L).split('\n')[0]) + String(tailSay || '').replace(/ \| (\d+) duplicate line\(s\) skipped/g, function (m, x) { return ' | \u062a\u0645 \u062a\u062e\u0637\u064a ' + x + ' \u0633\u0637\u0631\u064b\u0627 \u0645\u0643\u0631\u0631\u064b\u0627'; })) : ('OPENED ' + nm + ((/\.[A-Za-z0-9]{1,6}$/.exec(file.name || '') || [''])[0]) + ': ' + (entities.length - before) + ((entities.length - before) === 1 ? ' item' : ' items') + (_uo ? ' (' + _uo + ')' : '') + tailSay));
            { const isAr2 = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && SC_lang() === 'ar');
              window.SC_toast(isAr2 && lastReportAr ? lastReportAr : L, 7000, isAr2 ? undefined : (lastReportAr || undefined)); }
            /* v3851 (Main, reviewer evidence at 270: the yellow "opening" strip was still on screen 511 ms after "OPENED"):
               the strip is taken down as part of the success message - once now, once on the next frame in case something
               writes it again in this task. Its text, size and place are untouched. */
            try {
                var _mh = function () {
                    try { if (window.SC_msgStripHide) window.SC_msgStripHide(); } catch (_) { }
                    try { var _sm = document.getElementById('scMsg'); if (_sm) { _sm.style.display = 'none'; _sm.textContent = ''; } } catch (_) { }
                };
                _mh(); if (window.requestAnimationFrame) requestAnimationFrame(_mh);
            } catch (_) { }
        } else {
            /* v3777 (Main 23 Dec 06:50): nothing was read - put the board back exactly as it was before the file was
               opened, instead of leaving the user with an empty drawing. rollbackHist() alone did not restore it. */
            const _kept = window.SC_failedImport(file.name);
            if (!_kept) { try { rollbackHist(); } catch (_) { } }
            window.SC_dwg.saveCurrent(nm);
            /* v3777: when the previous drawing was put back, that is the message - the reader's one-liner would hide it. */
            if (!_kept) say('NOTHING IMPORTED from ' + file.name + (r === 'refused' ? ' (refused)' : '') + ((window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? ' | NOT IMPORTED: ' + window.SC_lastDxfSkipped.join(', ') : ''));
            else { const _m2 = SC_isAr() ? 'تعذّر استيراد الملف: لم يُقرأ أي عنصر. تم الاحتفاظ برسمتك السابقة.' : 'The file could not be imported: no items were read. Your previous drawing was kept.';
                   if (!window.__scDwgFailCard) { try { say(_m2); } catch (_) { } try { if (window.SC_toast) SC_toast(_m2, 6000); } catch (_) { } } }
            const skL = (window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? window.SC_lastDxfSkipped.join(', ') : '';
            const skAr = skL ? (window.SC_arParts ? window.SC_arParts(skL) : skL) : '';
            if (r !== 'refused' && !window.__scDwgFailCard) window.SC_toast('Nothing could be imported from ' + file.name + '.' + (skL ? ' NOT IMPORTED: ' + skL + '.' : '') + '\nCheck the format.', 12000,
                'لم يتم العثور على نقاط أو عناصر.' + (skAr ? ' غير مستورد: ' + skAr + '.' : '') + ' راجع الصيغة.');
        }
    }
    // project rename (Data > Rename Project)
    window.SC_renameProject = async function () {
        const s = window.SC_dwg.store(), old = s.current;
        if (!old) { window.SC_toast('Save the project first (Data > Save Project).', 5000); return; }
        const v = await SC_ask((window.SC_inLang && SC_inLang() === 'ar') ? 'اسم جديد:' : 'New project name:', old); if (v === null) return;
        const nn = String(v).trim(); if (!nn || nn === old) return;
        const s2 = window.SC_dwg.store(); if (s2.list[nn]) { window.SC_toast(window.SC_tv('Name exists: {name}', { name: nn }), 5000); return; }
        window.SC_dwg.saveCurrent(old); const r = await window.SC_dwg.rename(old, nn);
        if (!r.ok) { window.SC_toast(r.err, 6000); return; }
        try { render(); } catch (_) {}
        say(window.SC_one('\u062a\u0645\u062a \u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u062a\u0633\u0645\u064a\u0629: \u0645\u0646 ' + old + ' \u0625\u0644\u0649 ' + nn, 'RENAMED: ' + old + ' -> ' + nn));
    };
})();

// ===== js/dwg.js =====
// SurveyCAD Pro - DWG import (v83). Reader: libredwg-web (libredwg compiled to WebAssembly, GPL-3.0), loaded only when a
// DWG is opened and cached for offline use. Reads AutoCAD R13 to 2018+ DWG into model-space entities with a per-file report.
(function () {
    let lib = null, loading = null;
    async function load() {
        if (lib) return lib; if (loading) return loading;
        loading = (async () => {
            const base = new URL('vendor/libredwg/', document.baseURI).href;
            const m = await import(base + 'dist/libredwg-web.js');
            const L = await m.LibreDwg.create(base + 'wasm');
            lib = { L: L, T: m.Dwg_File_Type }; return lib;
        })();
        try { return await loading; } catch (e) { loading = null; throw e; }
    }
    const hex = n => '#' + ('000000' + (n >>> 0).toString(16)).slice(-6);
    const num = v => (typeof v === 'number' && isFinite(v)) ? v : 0;
    function tess(cx, cy, r, a0, a1, ccw) { // arc to points
        let d = ccw ? a1 - a0 : a0 - a1; while (d <= 0) d += 2 * Math.PI; const n = Math.max(8, Math.ceil(d / (Math.PI / 24))), out = [];
        for (let i = 0; i <= n; i++) { const a = ccw ? a0 + d * i / n : a0 - d * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        return out;
    }
    /* v4152 (measured: bulgePts + the map in pl() allocated 13.2 MB and 11 MB in one open - an array of three-element
       arrays for every vertex, then one object per vertex. The triples are consumed immediately by pl() and never kept, so
       the same triples are reused from a pool; the values written are the same numbers. */
    const _bpPool = [], _bpOut = [];
    function bulgePts(vs, closed) {
        const out = _bpOut; out.length = 0; let _bi = 0;
        const _tri = (x, y, z) => { let t = _bpPool[_bi]; if (!t) { t = _bpPool[_bi] = [0, 0, 0]; } _bi++; t[0] = x; t[1] = y; t[2] = z; return t; };
        const n = vs.length;
        for (let i = 0; i < n; i++) {
            const v = vs[i], w = vs[(i + 1) % n]; out.push(_tri(num(v.x), num(v.y), num(v.z)));
            if (!(i < n - 1 || closed)) continue; const b = num(v.bulge); if (!b) continue;
            const x0 = num(v.x), y0 = num(v.y), x1 = num(w.x), y1 = num(w.y), th = 4 * Math.atan(b), c = Math.hypot(x1 - x0, y1 - y0); if (SC_tol.below(c, SC_tol.M.TINY)) continue;
            const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = (c / 2) * (1 - b * b) / (2 * b), ccx = mx + (-(y1 - y0) / c) * d, ccy = my + ((x1 - x0) / c) * d, rr = Math.hypot(x0 - ccx, y0 - ccy);
            const a0 = Math.atan2(y0 - ccy, x0 - ccx), steps = Math.min(2000, Math.max(2, Math.ceil(Math.abs(th) / (2 * Math.acos(Math.max(0, 1 - 0.0002 / Math.max(rr, 0.0003))) || 0.0001)))); // B13: sagitta <= 0.2 mm, at most 2000 segments
            for (let k = 1; k < steps; k++) { const a = a0 + th * k / steps; out.push(_tri(ccx + rr * Math.cos(a), ccy + rr * Math.sin(a), 0)); }
        }
        return out;
    }
    // import a converted database into the current board; returns a report object
    // v283 (Main 02:28): every text that reaches the board is decoded once here - %%C diameter, %%D degree,
    // %%P plus/minus, %%% percent, %%u / %%o toggles - whichever reader produced it (cadkit, MTEXT, multileader, table).
    const ACADT = t => (window.SC_acadText ? window.SC_acadText(t) : t);
    async function importDb(db, fileName, convForce) { // v3499: built in chunks so a big drawing can be painted while it builds
        try { window.__scBuilding = 1; } catch (_) { }
        const _before = entities.length, _UC = { inch: 1, foot: 2, millimeter: 4, centimeter: 5 }; let _conv = null, _rawUnk = '';
        if (convForce) { _conv = convForce; } // v4142: the rebar pass carries the first pass's unit factor; it has no meta of its own, so without this its items stayed in the file's own unit (x1000 too big)
        else if (db.meta) { const _u = db.meta.unit || ''; if (_UC[_u] && window.SC_unitFactors && window.SC_unitFactors[_UC[_u]]) { _conv = window.SC_unitFactors[_UC[_u]]; window.SC_dwgUnit = 'meter'; } else { window.SC_dwgUnit = ''; const _r = db.meta.units && typeof db.meta.units.unit === 'string' ? db.meta.units.unit : ''; if (_r && !/^(meter|metre|m|unitless|undefined|none|unknown)$/i.test(_r)) _rawUnk = _r; } } // v274 (Main 15:10): the same factor table as DXF (SC_unitFactors); the four units the reader passes are converted to metres, any other declared unit is left as stored and said so. UNVERIFIED end to end: no real DWG in a non-metre unit was available if (db.meta && db.meta.pdmode != null && !isNaN(+db.meta.pdmode)) { const pm = +db.meta.pdmode, ps = +db.meta.pdsize || 0; window.SC_dwgPd = { mode: pm, size: ps }; }
        /* v4152 (measured: the unit conversion was a SECOND full walk of all 51,807 imported items - 316-447 ms at x6,
           104 ms of it GC - through a generic for..in visitor that recursed into p1/p2/center/pts). The same numbers are
           now multiplied once, in add(), at the moment the item is pushed: after every mutation add() makes (including the
           o.h * 1.4 of the title case), so each value is the product of exactly the same two numbers in the same order as
           before. The post-pass is skipped when the factor was applied here. */
        const _impF = (_conv && _conv[0] !== 1) ? _conv[0] : 1;
        const rep = { read: {}, got: {}, skipped: {}, notes: {}, layers: 0 };
        // v257 (21): paper-space layouts are dropped on purpose (model space only), but never silently: the count goes in the report.
        if (db.layouts && db.layouts.n) rep.notes.layouts = db.layouts;
        const lcol = {}, lhid = {};
        /* (Main 27 Dec 05:06) a corrupt DWG comes back from the reader with no tables at all. This line used to throw
           "Cannot read properties of undefined (reading 'entries')" - measured on corrupt40.dwg: the read finished at
           7057 ms with 0 items, importDb threw, nothing caught it, and the app sat on "جارٍ فتح" until the 15 s watchdog
           put a message up. Missing tables now simply mean no layers and no blocks, which is what the file gave us. */
        const _T = (db && db.tables) || {};
        ((_T.LAYER && _T.LAYER.entries) || []).forEach(l => { const k = String(l.name).toUpperCase(); (window.SC_layerCase = window.SC_layerCase || {})[k] = String(l.name); lcol[k] = (l.color && l.color > 0) ? hex(l.color) : '#8b949e'; lhid[k] = !!(l.off || l.frozen || k === 'PNTDESC' || k === 'PNTATTRS'); if ((k === 'PNTDESC' || k === 'PNTATTRS') && !(l.off || l.frozen)) rep.pntdescOff = true; }); // point-description layer (pntdesc) starts hidden, Layers turns it back on
        const blocks = {}; ((_T.BLOCK_RECORD && _T.BLOCK_RECORD.entries) || []).forEach(b => { blocks[b.name] = b; });
        let curE = null, curBC = null, curIL = null; let seq = 0, curG = '', gseq = 0; const gbase = 'g' + Date.now().toString(36) + '.'; const add = (o, lay) => { if (o && o.type === 'text') { o.thin = o.bold ? 0 : 1; if (curE && curE.sty && !o.sty) o.sty = String(curE.sty); } if (o && o.type === 'text' && /^0[1-4]$/.test(String(o.text)) && String(lay || '').toUpperCase() === '-STR-TEXT TITLE') { o.angle = 0; o.ha = 'center'; o.va = 'middle'; o.sty = 'ROMANS'; o.h = o.h * 1.4; o.wf = 0.75; } const L = String(lay || '0').toUpperCase(); { const LC = (window.SC_layerCase = window.SC_layerCase || {}); if (lay && !LC[L]) LC[L] = String(lay); } if (o) o.dw = 1; if (!layers.has(L)) { layers.set(L, { color: lcol[L] || '#8b949e', visible: !lhid[L] && L !== 'DEFPOINTS', locked: false }); rep.layers++; } o.layer = L; if (o.type === 'pline' && o.color === '#208000' && /DESCRIPTION OF BAR SHAPE/.test(L)) o.color = '#00ff00'; if (curG) o.grp = curG; { const ce = curE; if (ce) { if (ce.ecol != null) o.color = hex(ce.ecol); else if (ce.eblk && curBC) o.color = curBC; else if (curIL && L === '0' && !ce.eblk) o.color = curIL; }  if (ce.lt && (o.type === 'line' || o.type === 'pline' || o.type === 'circle' || o.type === 'arc')) o.lt = ce.lt; if (ce.lw && (o.type === 'line' || o.type === 'pline' || o.type === 'circle' || o.type === 'arc')) o.lw = ce.lw; } if (o.type === 'text' && L === 'S-BEAM-IDEN') { o.bold = 1; o.thin = 0; } if (_impF !== 1) { const f = _impF; if (typeof o.e === 'number') o.e *= f; if (typeof o.n === 'number') o.n *= f; if (typeof o.z === 'number') o.z *= f; if (typeof o.radius === 'number') o.radius *= f; if (typeof o.h === 'number') o.h *= f; const _p = o.p1, _q = o.p2, _c = o.center; if (_p) { _p.e *= f; _p.n *= f; if (typeof _p.z === 'number') _p.z *= f; } if (_q) { _q.e *= f; _q.n *= f; if (typeof _q.z === 'number') _q.z *= f; } if (_c) { _c.e *= f; _c.n *= f; if (typeof _c.z === 'number') _c.z *= f; } const _pts = o.pts; if (_pts) { for (let _i3 = 0; _i3 < _pts.length; _i3++) { const _pt = _pts[_i3]; _pt.e *= f; _pt.n *= f; if (typeof _pt.z === 'number') _pt.z *= f; } } }
                entities.push(o); rep.got[o.type] = (rep.got[o.type] || 0) + 1; rep.gl = rep.gl || {}; rep.gl[L] = (rep.gl[L] || 0) + 1; };
        // v284 (Main): a skipped item must be identifiable in the report, not just counted: the layer each one sits on
        // goes with the count (3 multileaders in this file are unreadable, and their layer is the only name they have).
        const skip = (t, why, lay) => { const s = rep.skipped[t] = rep.skipped[t] || { n: 0, why: why, lay: {} }; s.n++; if (lay) s.lay[lay] = (s.lay[lay] || 0) + 1; };
        function ent(e, M, depth) {
            if (e.inv) { rep.notes.invis = (rep.notes.invis || 0) + 1; return; }
            curE = e; curBC = M.bc || null; curIL = M.il || null;
            rep.read[e.type] = (rep.read[e.type] || 0) + 1;
            { const LK = String(e.layer || '0').toUpperCase(); rep.rl = rep.rl || {}; rep.rl[LK] = (rep.rl[LK] || 0) + 1; }
            /* v4158 (Main 30 Dec, measured): every value in this block is a function of M alone, and ent() recomputed it
               for every entity - 45,466 block children over only 6,801 distinct M objects. They are now computed once per
               M and read back. Same expressions, same order, same names and the same values; nothing below changes. pl is
               NOT cached because it closes over the current entity's layer (e.layer). */
            let _F = M.__f;
            if (!_F) {
                const _id0 = !M.ident, _T0 = (x, y) => M.f(num(x), num(y));
                const _LF0 = M.L || [1, 0, 0, 1];
                const _ux0 = Math.hypot(_LF0[0], _LF0[1]), _uy0 = Math.hypot(_LF0[2], _LF0[3]), _dot0 = _LF0[0] * _LF0[2] + _LF0[1] * _LF0[3];
                const _det0 = _LF0[0] * _LF0[3] - _LF0[1] * _LF0[2];
                const _uni0 = Math.abs(_ux0 - _uy0) <= 1e-9 * Math.max(1, _ux0) && Math.abs(_dot0) <= 1e-9 * Math.max(1, _ux0 * _uy0);
                const _sc0 = M.L ? _ux0 : (M.s || 1);
                const _rot0 = Math.atan2(_LF0[1], _LF0[0]);
                const LL0 = M.L || [Math.cos(M.r || 0), Math.sin(M.r || 0), -Math.sin(M.r || 0), Math.cos(M.r || 0)];
                const _TA0 = th => M.L ? Math.atan2(LL0[1] * Math.cos(th) + LL0[3] * Math.sin(th), LL0[0] * Math.cos(th) + LL0[2] * Math.sin(th)) : th + (M.r || 0);
                const _mir0 = M.L ? (LL0[0] * LL0[3] - LL0[1] * LL0[2] < 0) : false;
                const _fill0 = (o, x, y) => { if (M.g) { M.g(x, y, o); } else { const q = M.f(x, y); o.e = q.e; o.n = q.n; } return o; };
                _F = M.__f = { id: _id0, T: _T0, _LF: _LF0, _ux: _ux0, _uy: _uy0, _dot: _dot0, _det: _det0, _uni: _uni0, _sc: _sc0, _rot: _rot0, LL: LL0, TA: _TA0, MIR: _mir0, _fill: _fill0 };
            }
            const id = _F.id, T = _F.T, _LF = _F._LF, _ux = _F._ux, _uy = _F._uy, _dot = _F._dot, _det = _F._det,
                  _uni = _F._uni, _sc = _F._sc, _rot = _F._rot, LL = _F.LL, TA = _F.TA, MIR = _F.MIR, _fill = _F._fill;
            const pl = (pts, closed, pw) => { if (pts.length < 2) return; const _pa = new Array(pts.length); for (let _k = 0; _k < pts.length; _k++) { const _pp = pts[_k]; _pa[_k] = _fill({ e: 0, n: 0, z: _pp[2] || 0 }, _pp[0], _pp[1]); } add({ type: 'pline', w: pw > 0 ? pw * M.s : undefined, pts: _pa, closed: !!closed }, e.layer); };
            switch (e.type) {
                case 'LINE': { const a = T(e.startPoint.x, e.startPoint.y), b = T(e.endPoint.x, e.endPoint.y); add({ type: 'line', p1: { e: a.e, n: a.n, z: num(e.startPoint.z) }, p2: { e: b.e, n: b.n, z: num(e.endPoint.z) } }, e.layer); break; }
                case 'LWPOLYLINE': pl(bulgePts(e.vertices || [], e.flag & 1), e.flag & 1, e.pw);
                    if (e.arrow && (e.vertices || []).length > 1) { const v0 = e.vertices[0], v1 = e.vertices[1], dx = num(v1.x) - num(v0.x), dy = num(v1.y) - num(v0.y), d = Math.hypot(dx, dy); if (d > 0) { const sz = Math.min(d * 0.5, 37.5 * (M.s || 1)), ux = dx / d, uy = dy / d, bx = num(v0.x) + ux * sz, by = num(v0.y) + uy * sz, w = sz / 6, pa = T(v0.x, v0.y), pb = T(bx - uy * w, by + ux * w), pc = T(bx + uy * w, by - ux * w); add({ type: 'pline', pts: [{ e: pa.e, n: pa.n, z: 0 }, { e: pb.e, n: pb.n, z: 0 }, { e: pc.e, n: pc.n, z: 0 }], closed: true }, e.layer); } } break;
                case 'POLYLINE2D': case 'POLYLINE3D': pl((e.vertices || []).map(v => [num(v.x), num(v.y), num(v.z)]), e.flag & 1); break;
                case 'CIRCLE': { const c = T(e.center.x, e.center.y); if (id || _uni) add({ type: 'circle', center: { e: c.e, n: c.n, z: num(e.center.z) }, radius: e.radius * _sc }, e.layer); else pl(tess(num(e.center.x), num(e.center.y), e.radius, 0, 2 * Math.PI, true).map(p => [p[0], p[1], 0]), true); break; }
                case 'ARC': { const c = T(e.center.x, e.center.y); if ((id || (_uni && _det > 0)) && !MIR) add({ type: 'arc', center: { e: c.e, n: c.n, z: num(e.center.z) }, radius: e.radius * _sc, startAngle: -(num(e.startAngle) + _rot), endAngle: -(num(e.endAngle) + _rot), ccw: true }, e.layer); else pl(tess(num(e.center.x), num(e.center.y), e.radius, e.startAngle, e.endAngle, true).map(p => [p[0], p[1], 0]), false); break; }
                case 'POINT': { if (depth > 0 && String(e.layer || '').toUpperCase() === 'DEFPOINTS') { rep.notes.defpts = (rep.notes.defpts || 0) + 1; break; /* DIMENSION definition points are not survey points (the dimension stays drawn from its block) */ } const c = T(e.position.x, e.position.y); add({ type: 'point', id: '', e: c.e, n: c.n, z: num(e.position.z), code: '', fromFile: true }, e.layer); break; }
                case 'TEXT': { const c = T(e.startPoint.x, e.startPoint.y); add({ type: 'text', text: ACADT(String(e.text)), e: c.e, n: c.n, z: 0, h: num(e.textHeight) * M.s || 1, angle: TA(num(e.rotation)), mir: MIR || undefined, wf: e.wf > 0 && Math.abs(e.wf - 1) > 0.001 ? e.wf : undefined, ha: e.ha, va: e.va }, e.layer); break; }
                case 'RBFILL': add({ type: 'pline', pts: e.pts.map(p => _fill({ e: 0, n: 0, z: p[2] || 0 }, p[0], p[1])), closed: true, hatch: { s: 1 } }, e.layer); rep.notes.rbcr = (rep.notes.rbcr || 0) + 1; break;
                case 'MTEXT': {
                    const att = e.att || '', hh = num(e.textHeight) || 1, ha = /center/.test(att) ? 'center' : /right/.test(att) ? 'right' : undefined;
                    const lines = ACADT(String(e.text || '')).split(/\\P/).map(l => l.replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').trim());
                    const rw = num(e.rw); if (rw > 0) { const cw = hh * 0.62, out = []; lines.forEach(l => { if (l.length * cw <= rw) { out.push(l); return; } let cur = ''; l.split(/\s+/).forEach(w => { const t = cur ? cur + ' ' + w : w; if (cur && t.length * cw > rw) { out.push(cur); cur = w; } else cur = t; }); out.push(cur); }); lines.length = 0; out.forEach(x => lines.push(x)); }
                    const n = lines.length, LS = 5 / 3, H = hh * (1 + (n - 1) * LS), top = /^top/.test(att) ? 0 : /^middle/.test(att) ? H / 2 : H, ang = num(e.rotation), ca = Math.cos(ang), sa = Math.sin(ang);
                    lines.forEach((t, k) => { if (!t) return; const dy = top - k * hh * LS, c = T(e.insertionPoint.x - sa * dy, e.insertionPoint.y + ca * dy); add({ type: 'text', bold: /\\f[^;|]*\|b1/.test(String(e.text || '')) || undefined, ital: /\\f[^;|]*\|i1/.test(String(e.text || '')) || undefined, text: t, e: c.e, n: c.n, z: 0, h: hh * M.s || 1, angle: TA(ang), mir: MIR || undefined, wf: /roman|simplex|isocp|txt/i.test(e.sty || '') ? 0.75 : undefined, ha: ha, va: (n > 1 || /^(top|middle)/.test(att)) ? 'top' : undefined }, e.layer); });
                    break; }
                case 'ATTRIB': { if (e.hidden) { skip('ATTRIB', 'hidden attribute (invisible in the original)'); break; } const x = e.text || {}; const c = T((x.startPoint || {}).x, (x.startPoint || {}).y); if (x.text && String(x.text).trim()) add({ type: 'text', text: ACADT(String(x.text)), e: c.e, n: c.n, z: 0, h: num(x.textHeight) * M.s || 1, angle: TA(num(x.rotation)), mir: MIR || undefined, wf: x.wf > 0 && Math.abs(x.wf - 1) > 0.001 ? x.wf : undefined, ha: x.ha, va: x.va }, e.layer); break; }
                case 'SPLINE': { const p = (e.fitPoints && e.fitPoints.length ? e.fitPoints : e.controlPoints) || []; pl(p.map(v => [num(v.x), num(v.y), num(v.z)]), e.flag & 1); break; }
                case 'ELLIPSE': { const mx = e.majorAxisEndPoint, a = Math.hypot(mx.x, mx.y), b = a * e.axisRatio, rot = Math.atan2(mx.y, mx.x), a0 = num(e.startAngle), a1 = (e.endAngle > a0) ? e.endAngle : a0 + 2 * Math.PI, pts = []; for (let i = 0; i <= 64; i++) { const t = a0 + (a1 - a0) * i / 64, x = a * Math.cos(t), y = b * Math.sin(t); pts.push([e.center.x + x * Math.cos(rot) - y * Math.sin(rot), e.center.y + x * Math.sin(rot) + y * Math.cos(rot), 0]); } pl(pts, Math.abs(a1 - a0 - 2 * Math.PI) < 1e-6); break; }
                case 'SOLID': pl([e.corner1, e.corner2, e.corner4, e.corner3].map(v => [num(v.x), num(v.y), 0]), true); break;
                case '3DFACE': pl([e.corner1, e.corner2, e.corner3, e.corner4].map(v => [num(v.x), num(v.y), num(v.z)]), true); break;
                case 'INSERT': {
                    const b = blocks[e.name]; if (!b || depth > 4) { skip(e.isDim ? 'DIMENSION' : e.isTable ? 'ACAD_TABLE' : 'INSERT', 'block "' + e.name + '" not found or nested too deep'); break; }
                    if (e.nz < 0 && window.__insLog) { const w = M.f(num(e.insertionPoint.x), num(e.insertionPoint.y)); window.__insLog.push([e.name, w.e, w.n, e.rotation]); } const bp = b.basePoint || { x: 0, y: 0 }, sx = num(e.xScale) || 1, sy = num(e.yScale) || 1, rot = num(e.rotation), cs = Math.cos(rot), sn = Math.sin(rot);
                    const cols = Math.max(1, e.columnCount | 0), rows = Math.max(1, e.rowCount | 0);
                    const G0 = curG; if (depth === 0) curG = gbase + (++gseq).toString(36);
                    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
                        const ox = num(e.insertionPoint.x) + c * num(e.columnSpacing), oy = num(e.insertionPoint.y) + r * num(e.rowSpacing);
                        const M2 = { il: (String(e.layer || '0') !== '0' ? (lcol[String(e.layer).toUpperCase()] || null) : (M.il || null)), bc: (e.ecol != null ? hex(e.ecol) : e.eblk ? (M.bc || null) : (lcol[String(e.layer || '0').toUpperCase()] || null)), ident: false, s: M.s * Math.abs(sx), r: M.r + (e.nz < 0 ? Math.PI - rot : rot), L: (() => { const A = M.L || [Math.cos(M.r || 0), Math.sin(M.r || 0), -Math.sin(M.r || 0), Math.cos(M.r || 0)], bx = [e.nz < 0 ? -sx * cs : sx * cs, sx * sn], by = [e.nz < 0 ? sy * sn : -sy * sn, sy * cs]; return [A[0] * bx[0] + A[2] * bx[1], A[1] * bx[0] + A[3] * bx[1], A[0] * by[0] + A[2] * by[1], A[1] * by[0] + A[3] * by[1]]; })(), f: (x, y) => { const lx = (x - num(bp.x)) * sx, ly = (y - num(bp.y)) * sy; return M.f(e.nz < 0 ? ox - (lx * cs - ly * sn) : ox + lx * cs - ly * sn, oy + lx * sn + ly * cs); } , g: (x, y, o) => { const lx = (x - num(bp.x)) * sx, ly = (y - num(bp.y)) * sy, _e = (e.nz < 0 ? ox - (lx * cs - ly * sn) : ox + lx * cs - ly * sn), _n = oy + lx * sn + ly * cs; if (M.g) { M.g(_e, _n, o); } else { const q = M.f(_e, _n); o.e = q.e; o.n = q.n; } return o; } };
                        (b.entities || []).forEach(be => ent(be, M2, depth + 1));
                    }
                    { const ibc = (e.ecol != null ? hex(e.ecol) : (lcol[String(e.layer || '0').toUpperCase()] || null)); (e.attribs || []).forEach(a => { if (a && a.ecol == null && a.eblk == null) a.eblk = true; ent(a, Object.assign({}, M, { bc: ibc }), depth); }); } if (depth === 0) curG = ''; rep.read.INSERT--; if (e.isDim) { rep.read.DIMENSION = (rep.read.DIMENSION || 0) + 1; rep.notes.dim = (rep.notes.dim || 0) + 1; } if (e.isTable) { rep.read.ACAD_TABLE = (rep.read.ACAD_TABLE || 0) + 1; rep.notes.table = (rep.notes.table || 0) + 1; } break;
                }
                case 'ATTDEF': case 'UNK_ATTDEF': skip('ATTDEF', 'attribute templates (AutoCAD shows only the inserted values)'); break;
                case 'HATCHOUT': { const ls = (e.loops || []).filter(lp => lp.length >= 2); if (!ls.length) { skip('HATCH', 'hatch has no readable boundary'); break; } const mp = lp => lp.map(p => _fill({ e: 0, n: 0, z: 0 }, p[0], p[1])); let hs = null; if (e.solid) hs = { s: 1 }; else if (e.hpl && e.hpl.length) { hs = { l: e.hpl.slice(0, 4).map(r => { const a = num(r[0]) + M.r, o = M.f(num(r[1]), num(r[2])); const dx = num(r[3]), dy = num(r[4]); return { a: a, ox: o.e, oy: o.n, sp: Math.abs(-dx * Math.sin(num(r[0])) + dy * Math.cos(num(r[0]))) * M.s }; }) };  const _g = e.hpl.slice(0, 4).map(r => ((num(r[0]) * 180 / Math.PI) % 360 + 360) % 360); hs.F = e.hpl.map(r => { const o2 = M.f(num(r[1]), num(r[2])); return { a: num(r[0]) + M.r, ox: o2.e, oy: o2.n, dx: num(r[3]) * M.s, dy: num(r[4]) * M.s, d: r.slice(5).map(v => num(v) * M.s) }; }); if (e.hpl.length >= 5 && [50, 355, 100.45, 46.18].every((v, i) => Math.abs(_g[i] - v) < 0.6)) hs.k = 'conc';  } const first = ls.length; add({ type: 'pline', pts: mp(ls[0]), closed: true, hatch: hs || undefined, hl: (hs && ls.length > 1) ? ls.slice(1).map(mp) : undefined }, e.layer); for (let i = 1; i < ls.length; i++) if (!hs) add({ type: 'pline', pts: mp(ls[i]), closed: true }, e.layer); rep.notes.hatch = (rep.notes.hatch || 0) + 1; if (!hs) rep.notes.hatchNoFill = (rep.notes.hatchNoFill || 0) + 1; break; }
                case 'MESHOUT': { let n = 0; (e.faces || []).forEach(f => { const pts = f.map(i => e.vertices[i]).filter(Boolean).map(v => [num(v.x), num(v.y), num(v.z)]); if (pts.length >= 3) { pl(pts, true); n++; } }); if (!n) skip('MESH', 'mesh has no faces'); break; }
                case 'MLEADOUT': { const c = T(e.p.x, e.p.y); const t = ACADT(String(e.text || '')).replace(/\\P/g, '\n').replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').trim(); if (t) add({ type: 'text', text: t, e: c.e, n: c.n, z: 0, h: (num(e.h) || 2.5) * M.s, angle: num(e.rot) + M.r }, e.layer); (e.lines || []).forEach(ln => pl(ln.map(v => [num(v.x), num(v.y), num(v.z)]), false)); rep.notes.mleader = (rep.notes.mleader || 0) + 1; break; }
                case 'MLINEOUT': pl((e.pts || []).map(v => [num(v[0]), num(v[1]), num(v[2])]), e.closed); rep.notes.mline = (rep.notes.mline || 0) + 1; break;
                case 'TOLOUT': { const c = T(e.p[0], e.p[1]); const t = ACADT(String(e.text || '')).replace(/\{\\F[^;]*;/g, '').replace(/%%v/g, '|').replace(/[{}]/g, '').replace(/\\P|\n/g, ' '); add({ type: 'text', text: t, e: c.e, n: c.n, z: 0, h: (num(e.h) || 2.5) * M.s, angle: M.r }, e.layer); rep.notes.tol = (rep.notes.tol || 0) + 1; break; }
                default: skip(e.type, /^UNK_RBCR/.test(e.type) ? 'Autodesk Structural Detailing (rebar) custom object: its stored drawing could not be decoded in this file. It is not deleted from your original file.' : /^UNK_(XLINE|RAY)$/.test(e.type) ? 'infinite construction line, has no drawable length' : /^UNK_(REGION|3DSOLID|WIPEOUT|LIGHT|SURFACE)$/.test(e.type) ? 'solid / mask object, no 2D linework in this reader' : e.type === 'UNK_ACAD_TABLE' ? 'table could not be placed (position not available)' : e.type === 'UNK_MULTILEADER' ? 'multileader not read by this reader' : e.type === 'UNK_ARC_DIMENSION' ? 'arc dimension not read by this reader' : e.type === 'HATCH' ? 'hatch fill not supported' : e.type === 'DIMENSION' ? 'dimension objects not supported' : e.type === 'VIEWPORT' || e.type === 'WIPEOUT' ? 'not a drawing object' : 'entity type not supported', e.layer);
            }
        }
        /* v4062 (Main 22:09, item ب): the same transform, written into a caller's object instead of a fresh one. Same
           numbers, same order of operations - only the short-lived object per vertex disappears. */
        const ID = { ident: true, s: 1, r: 0, f: (x, y) => ({ e: x, n: y }), g: (x, y, o) => { o.e = x; o.n = y; return o; } };
        { // v3499 (owner): build in chunks and paint while building; the duplicate guard runs on each chunk before it is painted.
          const _list = (db.entities || []), _tot = _list.length, _hook = window.SC_dwgChunk; const CH = 1000;
          window.SC_dwgPre = (_impF !== 1) ? 1 : (_conv ? _conv[0] : 1); // v3500: tell the duplicate guard the factor these items will be multiplied by
          for (let _i = 0; _i < _tot; _i++) {
            try { ent(_list[_i], ID, 0); } catch (err) { skip(_list[_i].type, 'error: ' + err.message); }
            if (_hook && ((_i + 1) % CH === 0)) { try { await _hook(_i + 1, _tot); } catch (_) { } }
          }
          if (_hook && _tot % CH) { try { await _hook(_tot, _tot); } catch (_) { } }
        }
        try {
            if (_conv && _conv[0] !== 1 && _impF === 1 && window.SC_scaleEntitiesToMetres) { window.SC_scaleEntitiesToMetres(entities.slice(_before), _conv[0]); if (!convForce) { const fs_ = String(+_conv[0].toPrecision(10)); setTimeout(function () { try { const _isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar'; if (window.SC_toast) window.SC_toast(window.SC_tv('This file was in {unit}. It was converted to metres (every number multiplied by {f}). Nothing else changed.', { unit: _isAr && window.SC_unitAr ? window.SC_unitAr(_conv[1]) : _conv[1], f: fs_ }), 9000); } catch (_) { } }, 1500); } }
            else if (_rawUnk) setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file declares the unit {unit}, which JannahCAD cannot convert. The numbers were used exactly as stored (nothing was scaled).', { unit: _rawUnk }), 9000); } catch (_) { } }, 1500);
        } catch (_) { }
        window.SC_dwgPre = 1; // v3500: the conversion is done, the guard compares the drawing as it now stands
        rep.conv = _conv || null; // v4142: the factor this pass used, so a second pass (rebar) converts the same way
        try { window.__scBuilding = 0; } catch (_) { }
        return rep;
    }
    function fmtReport(rep, name) {
        /* v3718: the reader's own note and skip texts are English; they are translated here, at the display end, so the
           Arabic report reads Arabic end to end and the reader itself is untouched. */
        const trNote = function (x) {
            let t = String(x == null ? '' : x); if (!SC_isAr()) return t;
            t = t.replace(/^Drawing units: (.+?)\. Distances, areas and the grid read in drawing units \(no conversion\), as in AutoCAD$/, 'وحدات الرسم: $1. المسافات والمساحات والشبكية تُقرأ بوحدات الرسم (بدون تحويل)، مثل أوتوكاد');
            t = t.replace(/^(\d+) dimensions drawn from their own lines and text$/, '$1 بُعد مرسوم من خطوطه ونصوصه');
            t = t.replace(/^(\d+) rebar objects \(Autodesk Structural Detailing\) drawn from their stored graphics: (.+)$/, '$1 كائن حديد (Autodesk Structural Detailing) مرسوم من رسوماته المخزَّنة: $2');
            t = t.replace(/^(\d+) items flagged invisible in the original kept hidden \(not drawn, as in AutoCAD\)$/, '$1 عنصر معلَّم مخفي في الأصل بقي مخفيًا (لم يُرسم، كما في أوتوكاد)');
            t = t.replace(/^(\d+) paper-space layouts \((.+?)\) are not imported: this app draws model space only\. They are left in the file unchanged, nothing is lost\.$/, (m, n, d) => n + ' ورقة (Paper Space) (' + String(d).replace(/^(\d+) items in /, '$1 عنصرًا في ') + ') لم تُستورَد: التطبيق يرسم فضاء النموذج (Model Space) فقط. بقيت في الملف كما هي، ولم يُفقد منها شيء.');
            t = t.replace(/^attribute templates \(AutoCAD shows only the inserted values\)$/, 'قوالب خصائص يعرضها أوتوكاد بالقيم المدخلة');
            t = t.replace(/^hidden attribute \(invisible in the original\)$/, 'خاصية مخفية (غير ظاهرة في الأصل)');
            t = t.replace(/(\d+) lines, arcs, circles, fills and texts/g, '$1 \u062e\u0637\u064b\u0627 \u0648\u0642\u0648\u0633\u064b\u0627 \u0648\u062f\u0627\u0626\u0631\u0629 \u0648\u062a\u0639\u0628\u0626\u0629 \u0648\u0646\u0635\u064b\u0627');
            t = t.replace(/^hatch has no closed loop$/, '\u0627\u0644\u062a\u0647\u0634\u064a\u0631 \u0628\u0644\u0627 \u062d\u0644\u0642\u0629 \u0645\u0642\u0641\u0648\u0644\u0629');
            return t;
        };
        const TAR2 = { pline: '\u062e\u0637\u064b\u0627 \u0645\u062a\u0639\u062f\u062f\u064b\u0627', line: '\u062e\u0637\u064b\u0627', text: '\u0646\u0635\u064b\u0627', circle: '\u062f\u0627\u0626\u0631\u0629', arc: '\u0642\u0648\u0633\u064b\u0627', point: '\u0646\u0642\u0637\u0629', solid: '\u0645\u0635\u0645\u062a', hatch: '\u062a\u0647\u0634\u064a\u0631' };
        const g = Object.keys(rep.got).map(k => rep.got[k] + ' ' + ((SC_isAr() && TAR2[k]) || k)).join(SC_isAr() ? ' \u00b7 ' : ', ') || 'nothing';
        let t = 'DWG ' + name + '\n' + (SC_isAr() ? 'تم استيراد: ' : 'Imported: ') + g + (rep.layers ? (SC_isAr() ? '\nالطبقات: ' : '\nLayers: ') + rep.layers : '') + (rep.pntdescOff ? '\nLayers PNTDESC and PNTATTRS (point descriptions and attributes) are hidden by default. Turn them on in Layers.' : '');
        if (rep.rl) { const ks = Object.keys(rep.rl).sort((a, b) => rep.rl[b] - rep.rl[a]), gl = rep.gl || {}; t += (SC_isAr() ? '\nلكل طبقة (الكائنات المقروءة من الملف ← العناصر المرسومة؛ الكائن الواحد قد يرسم أكثر من عنصر، والطبقة المخفية تُرسم بصفر):' : '\nPer layer (objects read from the file -> items drawn; one object can draw as many items, a hidden layer draws as 0 shown):'); const rbL = k => !!(rep.notes && rep.notes.rbcrObjs && /^AUTOCAD_STRUCTURAL_DETAILING/i.test(k) && !(gl[k] > 0)); ks.slice(0, 14).forEach(k => { t += '\n  ' + k.slice(0, 44) + ': ' + rep.rl[k] + ' -> ' + (gl[k] || 0) + (rbL(k) ? (SC_isAr() ? ' (\u0639\u0646\u0627\u0635\u0631 \u0627\u0644\u062d\u062f\u064a\u062f: \u0645\u0631\u0633\u0648\u0645\u0629 \u0645\u0646 \u0631\u0633\u0648\u0645\u0627\u062a\u0647\u0627 \u0627\u0644\u0645\u062e\u0632\u0651\u0646\u0629\u060c \u0627\u0646\u0638\u0631 \u0623\u062f\u0646\u0627\u0647)' : ' (rebar objects: drawn from their stored graphics, see below)') : ''); }); if (ks.length > 14) t += (SC_isAr() ? '\n  (+' + (ks.length - 14) + ' \u0637\u0628\u0642\u0629 \u0623\u062e\u0631\u0649)' : '\n  (+' + (ks.length - 14) + ' more layers)'); const lost = ks.filter(k => !(gl[k] > 0) && !rbL(k)); if (lost.length) t += (SC_isAr() ? '\n\u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u062a\u064a \u0642\u064f\u0631\u0626\u062a \u0639\u0646\u0627\u0635\u0631\u0647\u0627 \u0648\u0644\u0645 \u064a\u064f\u0631\u0633\u0645 \u0645\u0646\u0647\u0627 \u0634\u064a\u0621: ' : '\nLayers with objects read but nothing drawn: ') + lost.slice(0, 8).map(k => k.slice(0, 30) + ' (' + rep.rl[k] + ')').join('\u060c ') + (lost.length > 8 ? '\u060c ...' : '') + (SC_isAr() ? '. \u0627\u0644\u0623\u0633\u0628\u0627\u0628 \u0645\u0630\u0643\u0648\u0631\u0629 \u062a\u062d\u062a \u00ab\u062a\u0645 \u062a\u062e\u0637\u064a\u0647\u00bb \u0623\u0648 \u00ab\u0645\u062e\u0641\u064a\u00bb.' : '. Reasons are listed under Skipped or Hidden.'); }
        const nt = rep.notes || {}, nn = []; if (window.SC_dwgUnit) nn.push('Drawing units: ' + window.SC_dwgUnit + '. Distances, areas and the grid read in drawing units (no conversion), as in AutoCAD'); if (nt.dim) nn.push(nt.dim + ' dimensions drawn from their own lines and text'); if (nt.table) nn.push(nt.table + ' tables drawn (lines and text)'); if (nt.rbcrObjs) nn.push(nt.rbcrObjs + ' rebar objects (Autodesk Structural Detailing) drawn from their stored graphics: ' + nt.rbcrDrawn + ' lines, arcs, circles, fills and texts'); if (nt.rbcrBad) nn.push((nt.rbcrBad === 1 ? '1 rebar graphics record was' : nt.rbcrBad + ' rebar graphics records were') + ' damaged or unreadable and skipped'); if (nt.rbcrSkip) nn.push('rebar graphics not decoded (not drawn): ' + Object.keys(nt.rbcrSkip).map(k => nt.rbcrSkip[k] + ' ' + k).join(', ')); if (nt.invis) nn.push(nt.invis + (nt.invis === 1 ? ' item' : ' items') + ' flagged invisible in the original kept hidden (not drawn, as in AutoCAD)'); if (nt.hatchNoFill) nn.push(nt.hatchNoFill + ' hatches without readable pattern drawn as outline only'); if (nt.mleader) nn.push(nt.mleader + ' multileaders drawn as text and lines'); if (nt.mline) nn.push(nt.mline + ' multilines drawn as one line'); if (nt.tol) nn.push(nt.tol + ' tolerance frames drawn as text'); if (nt.layouts && nt.layouts.n) nn.push(nt.layouts.n + ' paper-space layouts (' + nt.layouts.items + (nt.layouts.items === 1 ? ' item' : ' items') + '' + (nt.layouts.names && nt.layouts.names.length ? ' in ' + nt.layouts.names.join(', ') : '') + ') are not imported: this app draws model space only. They are left in the file unchanged, nothing is lost.');
        if (nn.length) t += (SC_isAr() ? '\nمرسوم مع تعديلات: ' : '\nDrawn with changes: ') + nn.map(trNote).join('; ');
        if (nt.rbcrFail) t += '\nRebar objects (Autodesk Structural Detailing) were NOT drawn: ' + nt.rbcrFail + '. They are not deleted from your original file.';
        const sk = Object.keys(rep.skipped); if (sk.length) t += (SC_isAr() ? '\nمتخطّى (لم يُرسم): ' : '\nSkipped (NOT drawn): ') + sk.map(k => { const s = rep.skipped[k], lk = Object.keys(s.lay || {});
            return s.n + ' ' + k.replace(/^UNK_/, '') + ' (' + trNote(s.why) + (lk.length ? (SC_isAr() ? '؛ على الطبقة' : '; on layer') + (lk.length > 1 ? (SC_isAr() ? 'ات' : 's') : '') + ' ' + lk.map(x => x + ' \u00d7' + s.lay[x]).join(', ') : '') + ')'; }).join('; ');
        return t;
    }
    // v263+1 (Main 05:05): the import report card speaks Arabic in the Arabic interface. Same lines, same order, same
    // numbers; layer names, type codes, units and the importer's own reason text stay exactly as the file gives them.
    function isAr() { return document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar'); }
    /* v3713 (Main): the reader worker posts its stage messages in English. They are translated here, at the receiving end,
       so the Arabic interface reads Arabic without touching the worker: same order, same timing, nothing else changed. */
    function stageMsg(m) {
        var t = String(m == null ? '' : m); if (!SC_isAr()) return t;
        var M = [['Loading the DWG reader', 'جارٍ تجهيز قارئ DWG'], ['Using the backup DWG reader', 'استخدام القارئ الاحتياطي'],
            ['Reading the drawing', 'جارٍ قراءة الرسم'], ['Converting drawing data', 'جارٍ تحويل بيانات الرسم'],
            ['Adding items to the board', 'جارٍ إضافة العناصر إلى اللوحة'],
            ['Reading the rebar drawing stored in the file', 'جارٍ قراءة رسم الحديد المخزَّن في الملف'],
            ['Reading attribute visibility', 'جارٍ قراءة ظهور الخصائص'], ['Placing tables', 'جارٍ وضع الجداول']];
        for (var i = 0; i < M.length; i++) { if (t.indexOf(M[i][0]) === 0) return M[i][1] + t.slice(M[i][0].length); }
        return t;
    }
    const NAR = n => String(n); // numbers are never rewritten
    function fmtReportAr(rep, name) {
        const g = Object.keys(rep.got).map(k => rep.got[k] + ' ' + k).join(', ') || 'لا شيء';
        let t = 'DWG ' + name + '\nتم استيراد: ' + g + (rep.layers ? '\nالطبقات: ' + NAR(rep.layers) : '') + (rep.pntdescOff ? '\nطبقا PNTDESC و PNTATTRS (أوصاف النقاط وخصائصها) مخفيتان افتراضيًا. أظهرهما من الطبقات.' : '');
        if (rep.rl) {
            const ks = Object.keys(rep.rl).sort((a, b) => rep.rl[b] - rep.rl[a]), gl = rep.gl || {};
            t += '\nلكل طبقة (كائنات مقروءة من الملف -> عناصر مرسومة):';
            const rbL = k => !!(rep.notes && rep.notes.rbcrObjs && /^AUTOCAD_STRUCTURAL_DETAILING/i.test(k) && !(gl[k] > 0));
            ks.slice(0, 14).forEach(k => { t += '\n  ' + k.slice(0, 44) + ': ' + NAR(rep.rl[k]) + ' -> ' + NAR(gl[k] || 0) + (rbL(k) ? ' (كائنات حديد: مرسومة من رسوماتها المخزنة)' : ''); });
            if (ks.length > 14) t += '\n  (+' + NAR(ks.length - 14) + ' طبقة أخرى)';
            const lost = ks.filter(k => !(gl[k] > 0) && !rbL(k));
            if (lost.length) t += '\nطبقات فيها كائنات مقروءة ولم يُرسم منها شيء: ' + lost.slice(0, 8).map(k => k.slice(0, 30) + ' (' + NAR(rep.rl[k]) + ')').join(', ') + (lost.length > 8 ? ', ...' : '') + '. الأسباب مذكورة تحت المتخطى أو المخفي.';
        }
        const nt = rep.notes || {}, nn = [];
        if (window.SC_dwgUnit) nn.push('وحدات الرسم: ' + window.SC_dwgUnit + '. المسافات والمساحات والشبكة تُقرأ بوحدات الرسم (بلا تحويل)، كما في أوتوكاد');
        if (nt.dim) nn.push(NAR(nt.dim) + ' بُعد مرسوم من خطوطه ونصه');
        if (nt.table) nn.push(NAR(nt.table) + ' جدول مرسوم (خطوط ونصوص)');
        if (nt.rbcrObjs) nn.push(NAR(nt.rbcrObjs) + ' كائن حديد (Autodesk Structural Detailing) مرسوم من رسوماته المخزنة: ' + NAR(nt.rbcrDrawn) + ' خط وقوس ودائرة وتعبئة ونص');
        if (nt.rbcrBad) nn.push((nt.rbcrBad === 1 ? 'سجل رسم حديد واحد كان' : NAR(nt.rbcrBad) + ' سجل رسم حديد كانت') + ' تالفًا أو غير مقروء وتم تخطيه');
        if (nt.rbcrSkip) nn.push('رسومات حديد لم تُفك (لم تُرسم): ' + Object.keys(nt.rbcrSkip).map(k => NAR(nt.rbcrSkip[k]) + ' ' + k).join(', '));
        if (nt.invis) nn.push(NAR(nt.invis) + ' عنصر معلَّم كغير مرئي في الأصل ظل مخفيًا (لم يُرسم، كما في أوتوكاد)');
        if (nt.hatchNoFill) nn.push(NAR(nt.hatchNoFill) + ' تعبئة HATCH بلا نمط مقروء رُسمت كحدود فقط');
        if (nt.mleader) nn.push(NAR(nt.mleader) + ' خط إشارة متعدد رُسم كنص وخطوط');
        if (nt.mline) nn.push(NAR(nt.mline) + ' خط متعدد MLINE رُسم كخط واحد');
        if (nt.tol) nn.push(NAR(nt.tol) + ' إطار سماحية رُسم كنص');
        if (nt.layouts && nt.layouts.n) nn.push(NAR(nt.layouts.n) + ' تخطيط فضاء الورق (Paper Space) فيه ' + NAR(nt.layouts.items) + ' عنصر' + (nt.layouts.names && nt.layouts.names.length ? ' في ' + nt.layouts.names.join(', ') : '') + ' غير مستورد: التطبيق يرسم فضاء النموذج (Model Space) فقط. وهي باقية في الملف كما هي، ولم يُفقد منها شيء.');
        if (nn.length) t += '\nمرسوم مع تغييرات: ' + nn.join('؛ ');
        if (nt.rbcrFail) t += '\nكائنات الحديد (Autodesk Structural Detailing) لم تُرسم: ' + nt.rbcrFail + '. وهي غير محذوفة من ملفك الأصلي.';
        const sk = Object.keys(rep.skipped);
        if (sk.length) t += '\nمتخطى (لم يُرسم): ' + sk.map(k => { const s = rep.skipped[k], lk = Object.keys(s.lay || {});
            return NAR(s.n) + ' ' + k.replace(/^UNK_/, '') + ' (' + s.why + (lk.length ? '، على ' + (lk.length > 1 ? 'الطبقات ' : 'الطبقة ') + lk.map(x => x + ' ×' + s.lay[x]).join(', ') : '') + ')'; }).join('؛ ');
        return t;
    }
    // ---- v93: progress panel with stages, elapsed time, Cancel, hard timeout ----
    function progressUI(name) {
        try { window.__scDwgFailCard = false; } catch (_) { }   /* v3940: every open starts with a clean flag */
        let el = document.getElementById('scDwgProg'); if (el) el.remove();
        el = document.createElement('div'); el.id = 'scDwgProg';
        el.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        el.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(90vw,340px);color:#e6edf3;font:14px sans-serif;"><div style="font-weight:bold;margin-bottom:6px;">' + (SC_isAr() ? 'فتح DWG' : 'Opening DWG') + '</div><div style="font-size:12px;color:#8b949e;word-break:break-all;">' + name.replace(/</g, '&lt;') + '</div><div id="scDwgSt" style="margin:10px 0;">' + (SC_isAr() ? 'جارٍ البدء' : 'Starting') + '</div><div style="height:6px;background:#21262d;border-radius:3px;overflow:hidden;"><div id="scDwgBar" style="height:100%;width:8%;background:#2ea043;transition:width .4s;"></div></div><pre id="scDwgRep" style="display:none;white-space:pre-wrap;font:12px sans-serif;margin:10px 0 0;max-height:40vh;overflow-y:auto;overflow-x:hidden;overflow-wrap:anywhere;word-break:break-word;"></pre><div id="scDwgDk" data-no-i18n="1" style="height:30px;line-height:30px;margin-top:8px;text-align:center;direction:rtl;font-family:Amiri,serif;font-size:17px;color:#e6c36a;white-space:nowrap;overflow:hidden;opacity:1;transition:opacity .35s;"></div><div id="scDwgEl" style="font-size:12px;color:#8b949e;margin-top:6px;"></div><button id="scDwgBtn" style="display:block;width:100%;min-height:44px;margin-top:10px;border-radius:10px;border:1px solid #30363d;background:#7ee787;color:#0b2a12;font-size:15px;font-weight:bold;">' + (SC_isAr() ? 'إلغاء' : 'Cancel') + '</button></div>';
        document.body.appendChild(el);
        // adhkar ticker: fixed height, fades, one every 4 s (wording: well-known adhkar; not the Basmala shown on Home)
        const DK = ['سبحان الله وبحمده', 'سبحان الله العظيم', 'لا إله إلا الله', 'الحمد لله', 'أستغفر الله', 'اللهم صل على محمد', 'لا حول ولا قوة إلا بالله', 'الله أكبر']; let dki = Math.floor(Math.random() * DK.length);
        const dk0 = document.getElementById('scDwgDk'); if (!(window.SC_FLAGS && window.SC_FLAGS.religiousText)) { if (dk0) dk0.style.display = 'none'; } else if (dk0) dk0.textContent = DK[dki];
        const dkT = setInterval(() => { const q = document.getElementById('scDwgDk'); if (!q) { clearInterval(dkT); return; } q.style.opacity = '0'; setTimeout(() => { dki = (dki + 1) % DK.length; q.textContent = DK[dki]; q.style.opacity = '1'; }, 360); }, 4000);
        const t0 = Date.now(); const tick = setInterval(() => { const q = document.getElementById('scDwgEl'); if (q) q.innerText = Math.round((Date.now() - t0) / 1000) + ' s'; }, 500);
        const W = { stage: 8, load: 25, parse: 55, convert: 80, import: 92 };
        let maxIx = -1; // v257 (item 15): the bar and the step number only ever move forward
        const ui = { cancelled: false, onCancel: null, tick, dkT,
            // The rebar (RBCR) pass reports an earlier stage key after the import stage, which used to drag the bar back
            // from 92% to 80% and the text from Step 5/5 to Step 4/5. An older key is now ignored: one advancing stage only.
            stage(msg, key) { const K = ['stage', 'load', 'parse', 'convert', 'import'], ix = K.indexOf(key); if (ix >= 0) { if (ix < maxIx) return; maxIx = ix; } const a = document.getElementById('scDwgSt'), b = document.getElementById('scDwgBar'); if (a) a.innerText = (ix >= 0 ? (SC_isAr() ? 'خطوة ' : 'Step ') + (ix + 1) + '/5: ' : '') + msg; if (b) b.style.width = (W[key] || 10) + '%'; },
            done(kind, text, arText) { clearInterval(tick); clearInterval(dkT); { const q = document.getElementById('scDwgDk'); if (q) q.style.display = 'none'; } const a = document.getElementById('scDwgSt'), b = document.getElementById('scDwgBar'), r = document.getElementById('scDwgRep'), n = document.getElementById('scDwgBtn'), q = document.getElementById('scDwgEl');
                if (!a) return; if (q) q.innerText = SC_isAr() ? '' : (Math.round((Date.now() - t0) / 1000) + ' s total'); a.innerText = kind === 'OK' ? (SC_isAr() ? 'تم' : 'Done') : kind === 'CANCEL' ? (SC_isAr() ? 'تم الإلغاء' : 'Cancelled') : kind === 'ZERO' ? (SC_isAr() ? 'لم تُقرأ عناصر' : '0 items read') : (SC_isAr() ? 'فشل' : 'FAILED');
                if (b) { b.style.width = '100%'; b.style.background = kind === 'OK' ? '#2ea043' : '#b62324'; } /* v3764 (Main 23 Dec 04:56, defect 1): in Arabic mode the card carries the Arabic report only.
                   The English block used to stay on screen above it, so every failed import showed the message twice,
                   the first copy mixed English/Arabic. The Arabic card is inserted after #scDwgRep, so hiding that box
                   leaves the Arabic text in place. */
                const _arOnly = !!(arText && SC_isAr());
                if (r) { r.style.display = _arOnly ? 'none' : 'block'; r.innerText = _arOnly ? '' : text; }
                // v263+1 (Main 05:05): in the Arabic interface the card carries the Arabic report under the English one
                if (r && arText && SC_isAr()) { let ad = document.getElementById('scDwgRepAr'); if (ad) ad.remove(); ad = document.createElement('div'); ad.id = 'scDwgRepAr'; ad.setAttribute('dir', 'rtl'); ad.setAttribute('data-no-i18n', '1'); ad.style.cssText = 'white-space:pre-wrap;font:12px/1.65 "SC Naskh","Noto Naskh Arabic",Amiri,serif;text-align:right;margin-top:10px;padding-top:8px;border-top:1px solid #30363d;max-height:38vh;overflow-y:auto;overflow-wrap:anywhere;'; ad.textContent = arText; r.insertAdjacentElement('afterend', ad); }
                if (kind !== 'OK') { try { window.__scDwgFailCard = true; } catch (_) { } }   /* v3940 (Main 27 Dec 00:20): the reader's card is the one message for this open */
                if (n) { n.innerText = 'OK'; n.style.background = '#7ee787'; n.style.color = '#0b2a12'; n.onclick = () => el.remove(); } } };
        document.getElementById('scDwgBtn').onclick = () => { ui.cancelled = true; if (ui.onCancel) ui.onCancel(); };
        return ui;
    }
    /* (Main 27 Dec 05:06) one console mark for "where did the open stop": every stage of the DWG path writes
       window.__scDwgLast, and the 15 s watchdog prints it. Diagnostic only - no text on screen, no behaviour change. */
    function _dwgMark(k) { try { window.__scDwgLast = k + ' @' + Math.round(performance.now()); } catch (_) { } }
    window.SC_dwgMark = _dwgMark;
    function readInWorker(ab, ui, xtra) {
        return new Promise((resolve, reject) => {
            let w = null, finished = false, timer = null;
            const end = fn => v => { if (finished) return; finished = true; clearTimeout(timer); try { w && w.terminate(); } catch (_) {} fn(v); };
            const ok = end(resolve), bad = end(reject);
            ui.onCancel = () => { ui.done('CANCEL', 'You cancelled. Nothing was added.'); bad(new Error('__cancelled__')); };
            const base = new URL('vendor/libredwg/', document.baseURI).href;
            const LIMIT = 240000; // 4 minutes hard limit for the whole read
            _dwgMark('worker:post');
            timer = setTimeout(() => { _dwgMark('worker:timeout'); bad(new Error('timed out after ' + (LIMIT / 1000) + ' s. This phone could not finish reading this file (size ' + Math.round(ab.byteLength / 1024) + ' KB). Use AutoCAD SAVEAS DXF, or send the DXF')); }, LIMIT);
            try { w = new Worker(new URL('js/dwgworker.js', document.baseURI).href, { type: 'module' }); } catch (e) { return bad(new Error('this phone browser cannot run the reader in the background (' + e.message + ')')); }
            /* v4059 (Main 20:13): the result arrives in parts (see dwgworker.js). The board is opened only when EVERY part
               is here and the counts add up; a missing part is asked for again once, and if it still does not arrive the
               open fails with the app's own message - a board is never opened with half a drawing. */
            let _dbAcc = null, _dbRetry = 0;
            const _dbTry = function () {
                if (!_dbAcc) return;
                const A = _dbAcc;
                let okAll = A.got === A.n;
                for (let i = 0; i < A.n; i++) if (!A.parts[i]) okAll = false;
                if (!okAll) {
                    if (_dbRetry < 1) { _dbRetry++; try { w.postMessage({ resend: true }); } catch (_) { } _dwgMark('worker:resend'); return; }
                    _dbAcc = null;
                    bad(new Error('the reader could not hand the drawing over in one piece'));
                    return;
                }
                const all = [];
                for (let i = 0; i < A.n; i++) { const p = A.parts[i]; for (let k = 0; k < p.length; k++) all.push(p[k]); }
                if (all.length !== A.total) { _dbAcc = null; bad(new Error('the reader returned ' + all.length + ' of ' + A.total + ' items')); return; }
                const db = { tables: A.tables || {}, entities: all }; if (A.meta) db.meta = A.meta;
                /* v4064 (Main 00:04, item هـ): the part arrays are no longer needed once their items are in `all`; freeing
                   them here releases their backing storage before the board is handed over. */
                try { for (let i = 0; i < A.n; i++) A.parts[i] = null; A.parts.length = 0; } catch (_) { }
                _dbAcc = null;
                _dwgMark('worker:db:' + all.length);
                ok(db);
            };
            w.onmessage = ev => {
                const d = ev.data || {};
                _dwgMark('worker:' + (d.stage || '?'));
                if (d.stage === 'db0') { _dbAcc = { n: d.n, total: d.total, tables: d.tables, meta: d.meta, parts: new Array(d.n), got: 0 }; _dbRetry = 0; try { setTimeout(function () { if (_dbAcc) _dbTry(); }, 6000); } catch (_) { } return; }
                if (d.stage === 'dbChunk') { if (_dbAcc && d.i >= 0 && d.i < _dbAcc.n && !_dbAcc.parts[d.i]) { _dbAcc.parts[d.i] = d.ents; _dbAcc.got++; } return; }
                if (d.stage === 'dbEnd') { _dbTry(); return; }
                if (d.stage === 'done') { const _dd = d.db || {}; const _n = (_dd.entities || []).length; if (d.total !== undefined && _n !== d.total) { bad(new Error('the reader returned ' + _n + ' of ' + d.total + ' items')); return; } ok(_dd); }
                else if (d.stage === 'error') bad(new Error(d.msg));
                else ui.stage(stageMsg(d.msg), d.stage);
            };
            w.onerror = ev => bad(new Error('the reader stopped: ' + (ev && ev.message || 'worker error')));
            ui.stage(SC_isAr() ? 'جارٍ تجهيز القارئ' : 'Starting the reader', 'load');
            w.postMessage(Object.assign({ base: base, ab: ab }, xtra || {}), [ab]);
        });
    }
    /* v3501: opening the same DWG twice should not read it twice. The reader's result is kept under a key made from the
       file's own bytes (two independent 32-bit hashes + the exact byte length), so a changed file can never hit the old
       entry: any edit changes the bytes, hence the key. Nothing is written to disk; the cache lives in this page only,
       holds at most two files, and is dropped the moment the tab closes. */
    const _dc = { m: new Map(), max: 2, maxBytes: 16 * 1024 * 1024 };
    /* v4153 (measured: the file hash cost 223 ms at x6 for the 12.7 MB board - a JS loop in a worker plus a full copy of
       the bytes into it). The same bytes now go through the browser's own SHA-256 when it is available; the JS hash stays
       as the fallback for a context without crypto.subtle. The key carries a new prefix, so no entry written by the old
       hash can ever be matched by the new one - the first open after this change is cold, then it caches as before. */
    async function _dhashFast(ab) {
        try {
            if (window.crypto && crypto.subtle && crypto.subtle.digest) {
                const d = await crypto.subtle.digest('SHA-256', ab);
                const u = new Uint8Array(d); let s2 = '';
                for (let i = 0; i < u.length; i++) s2 += (u[i] < 16 ? '0' : '') + u[i].toString(16);
                if (s2.length === 64) return s2;
            }
        } catch (_) { }
        return null;
    }
    function _dhash(ab) {
        const u = new Uint8Array(ab), n = u.length; let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
        for (let i = 0; i < n; i++) { const v = u[i]; h1 ^= v; h1 = (h1 * 16777619) >>> 0; h2 = ((h2 + v) >>> 0); h2 ^= (h2 << 13) >>> 0; h2 = (h2 >>> 17) ^ (h2 << 5); h2 = h2 >>> 0; }
        return (h1 >>> 0).toString(36) + '.' + (h2 >>> 0).toString(36) + '.' + n.toString(36);
    }
    /* v4065 (Main 00:10, item ٢): the same function, run in a worker. The bytes are copied (not transferred) because the
       reader still needs them; a 12.7 MB copy is a few ms against the 86 ms the hash cost the main thread. */
    function _dhashAsync(ab) {
        return new Promise(function (res) {
            let w = null;
            const done = function (v) { try { if (w) w.terminate(); } catch (_) { } w = null; res(v); };
            const timer = setTimeout(function () { done(''); }, 4000);
            try {
                w = new Worker(new URL('js/hashworker.js', document.baseURI).href, { type: 'module' });
                w.onmessage = function (ev) { clearTimeout(timer); done(String((ev.data && ev.data.hash) || '')); };
                w.onerror = function () { clearTimeout(timer); done(''); };
                w.postMessage({ ab: ab.slice(0) });
            } catch (_) { clearTimeout(timer); done(''); }
        });
    }
    function _dget(k) { const v = _dc.m.get(k); if (!v) return null; _dc.m.delete(k); _dc.m.set(k, v); return v; } // touch = most recently used
    function _dmark(k, rbcr) { try { const v = _dc.m.get(k); if (v) v.rbcr = rbcr; } catch (_) { } }
    function _dput(k, db, rbcr) {
        try {
            if (!db || !(db.entities || []).length) return;
            if (db.entities.length > 60000) return; // a very large drawing is not kept: the memory it would hold is worth more than the wait
            const prev = _dc.m.get(k);
            _dc.m.set(k, { db: db, rbcr: rbcr || (prev && prev.rbcr) || null });
            while (_dc.m.size > _dc.max) { const f = _dc.m.keys().next().value; _dc.m.delete(f); }
        } catch (_) { }
    }
    /* v3501b: the same read, kept on the device so the FIRST open after the app is closed is fast too. Key = app version +
       the file's own bytes, so a new version or an edited file can never reuse an old read. Only drawings up to 60k items
       and 16 MB are kept, at most two, and the write happens 4 s after the drawing is already on screen (it never slows
       the open itself). window.SC_dwgCacheClear() wipes it. */
    const _idb = { name: 'scDwgRead', store: 'reads', ok: true };
    function _idbOpen() { return new Promise((res, rej) => { try { const r = indexedDB.open(_idb.name, 1); r.onupgradeneeded = () => { try { r.result.createObjectStore(_idb.store); } catch (_) { } }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error || new Error('idb')); } catch (e) { rej(e); } }); }
    function _idbTx(mode, fn) { return _idbOpen().then(d => new Promise(res => { try { const t = d.transaction(_idb.store, mode), st = t.objectStore(_idb.store); fn(st, res); t.onerror = () => res(null); } catch (e) { res(null); } })).catch(() => null); }
    function _idbGet(k) { return _idbTx('readonly', (st, res) => { const q = st.get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); }
    /* v3828 (Main 24 Dec, measured with a trace: writing the whole parsed read to IndexedDB as ONE record clones the
       entire object graph in a single main-thread task - 384/315 ms of TimerFire containing only GC, plus 157 ms of
       postMessage and a GC burst; removing the write took the longest task on the small board from 475 to 318 ms).
       The record keeps exactly the same content, but it is stored as a small manifest plus entity chunks, each written
       in its own transaction with the next one waiting for it - so no single task carries the whole clone, and a read
       still rebuilds the same db without re-parsing the file. Old single-record entries stay readable. */
    const _IDB_MANIFEST = 'sc-dwg-manifest';
    /* v4138 (measured on the open: the same cache record was written twice - the rebar pass stores it as soon as the
       second read lands, and the idle write scheduled 4 s later stored it again: 11 put calls, ~934 ms of structured
       clone on the main thread for one record). A finished write is remembered with the entity revision it stored, and
       the later write is skipped only when it would store the same thing: same key, same item count, and the board has
       not changed since. Any edit in between changes __entRev, so the write still happens exactly as before. */
    const _idbDone = {};
    const _IDB_CH = 2000;   /* v4117: 4,000 entities in one structured clone was a 1.7 s task at x8; 2,000 halves each task */
    function _idbPutOne(key, val) { return _idbTx('readwrite', (st, res) => { const q = st.put(val, key); q.onsuccess = () => res(1); q.onerror = () => res(0); }); }
    function _idbDel(key) { return _idbTx('readwrite', (st, res) => { const q = st.delete(key); q.onsuccess = () => res(1); q.onerror = () => res(0); }); }
    async function _idbPut(k, db, bytes, items, rbcr) {
        try {
            const ents = (db && db.entities) || [];
            const n = Math.max(1, Math.ceil(ents.length / _IDB_CH));
            await _idbPutOne(k, { bytes: bytes, items: items, rbcr: rbcr || null, ts: Date.now(), ver: (window.SC_VERSION || ''), chunks: n, tables: (db && db.tables) || null, meta: (db && db.meta) || null });
            for (let i = 0; i < n; i++) {
                await _idbPutOne(k + '#' + i, ents.slice(i * _IDB_CH, (i + 1) * _IDB_CH));
            }
            try { _idbDone[k] = { items: items, n: ents.length, rev: (window.__entRev || 0), rbcr: !!rbcr, ts: Date.now() }; } catch (_e) { }
            /* at most two reads kept: the manifest names them, so an evicted entry takes its chunks with it */
            const man = (await _idbGet(_IDB_MANIFEST)) || [];
            const list = (Array.isArray(man) ? man : []).filter(x => x && x.k && x.k !== k);
            list.push({ k: k, ts: Date.now() });
            while (list.length > 2) {
                const old = list.shift();
                try {
                    const om = await _idbGet(old.k);
                    const oc = (om && om.chunks) || 1;
                    for (let i = 0; i < oc; i++) await _idbDel(old.k + '#' + i);
                    await _idbDel(old.k);
                } catch (_) { }
            }
            await _idbPutOne(_IDB_MANIFEST, list);
            return 1;
        } catch (_) { return null; }
    }
    async function _idbGetRead(k) {
        try {
            const m = await _idbGet(k);
            if (!m) return null;
            if (m.db && (m.db.entities || []).length) return m;           /* an entry written before this change */
            if (!m.chunks) return null;
            const parts = [];
            for (let i = 0; i < m.chunks; i++) { const p = await _idbGet(k + '#' + i); if (!p) return null; if (p.length) parts.push(p); }
            const db = { entities: [].concat.apply([], parts), tables: m.tables || {}, meta: m.meta || {} };
            return { db: db, bytes: m.bytes, items: m.items, rbcr: m.rbcr || null, ts: m.ts, ver: m.ver };
        } catch (_) { return null; }
    }
    window.SC_dwgCacheClear = function () { _dc.m.clear(); try { return _idbTx('readwrite', (st, res) => { const q = st.clear(); q.onsuccess = () => res(1); q.onerror = () => res(0); }); } catch (_) { return null; } };
    window.SC_dwgCacheState = function () { return { files: _dc.m.size, keys: Array.from(_dc.m.keys()) }; };
    // router used by openall.js
    window.SC_IMPV = 184;
    window.SC_routeFile = async function (file, phase) {
        /* (Main 27 Dec 05:21, reviewer: after newBoard() the next open's report carried the previous file's header -
           "DWG qa-corrupt40.dwg" above "تم الفتح: qa-trunc".) window.SC_dwgReport is the DWG report waiting to be
           prefixed to the open line; it is cleared when that line is written, but an open that ends in a failure card
           never writes it, so it survived into the next open - and newBoard() never cleared it either. A report belongs
           to the open that produced it, so it starts empty here. Nothing else changes: the DWG path sets it again a few
           lines later, before the open line is built. */
        try { window.SC_dwgReport = ''; window.SC_dwgReportAr = ''; } catch (_) { }
        const nm = file.name || '';
        let head = ''; try { head = new TextDecoder('latin1').decode(new Uint8Array(await file.slice(0, 20).arrayBuffer())); } catch (_) {} // v3497: 20 bytes so a binary DXF header ('AutoCAD Binary DXF') can be told apart from an ASCII DXF
        const isDwg = /\.dwg$/i.test(nm) || /^AC10\d\d/.test(head);
        if (phase === 'pre') {
            if (/\.(dwf|dwfx|dgn|rvt|skp|ifc|pdf|jpe?g|png|gif|webp|heic|docx?|pptx?|mp4|mov|apk)$/i.test(nm)) { window.SC_toast(window.SC_tv('Format not supported: {name}\nSupported: TXT CSV XYZ PTS PNT DAT NEZ SDR GSI DXF DWG SCAD KML GPX GeoJSON SHP(zip).', { name: nm }) + (/\.dwf/i.test(nm) ? '\n' + window.SC_t('DWF: export DXF or DWG.') : ''), 9000); return true; }
            if (/\.xlsx?$/i.test(nm)) { window.SC_toast(window.SC_tv('Excel files ({name}) are not read.\nSave the sheet as CSV (Save As > CSV UTF-8) and open that.', { name: nm }), 10000); return true; }
            // v3497: a BINARY DXF is not text; the ASCII parser reads nothing from it, so say that instead of importing 0 items in silence.
            if (/\.dxf$/i.test(nm) && /^AutoCAD Binary DXF/.test(head)) { const m = 'DXF not read: ' + nm + ' is a BINARY DXF - save it as ASCII DXF and open it again'; try { if (window.cmdPrompt) cmdPrompt.innerText = m; } catch (_) {} if (window.SC_toast) window.SC_toast(window.SC_t('DXF not read: this is a binary DXF - save it as ASCII DXF and open it again'), 9000); return true; }
            return false;
        }
        if (phase === 'import' && isDwg) {
            _dwgMark('dwg:branch');
            // v259: the DWG path pushes entities straight onto the board (importDb below) and never passes through the
            // three entry points js/guard.js wraps, so the duplicate guard never armed here: a file with duplicate points
            // opened silently with them all kept and no count. Arm it before the import so the same file gives the same
            // result from every path (STAIR: 56,555 -> 56,122, 433 skipped).
            try { if (window.SC_guardArm) window.SC_guardArm(); } catch (_) {}
            // v3499: per-chunk hook - wait for the guard's own pass over this chunk, report progress, paint, breathe.
            let _firstPaint = false;
            window.SC_dwgChunk = async (done, tot) => {
                if (window.SC_guardNudge) { try { SC_guardNudge(); } catch (_) { } } /* v3502: run the guard's pass now instead of waiting up to 400 ms for its timer */
                try { cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) ? ('جارٍ التحميل: ' + Math.min(done, tot) + ' من ' + tot) : ('LOADING: ' + Math.min(done, tot) + ' of ' + tot); } catch (_) { } try { window.__scLoadTxt = cmdPrompt.innerText; } catch (_) { } /* v3691: the count was entities.length (the whole board, including what was already on it) against the file's total, so it read 25445 of 19952. It is this import's own progress now and can never pass the total. */
                /* v3503: paint the first chunk at once, then at most every 120 ms. Each paint is a full redraw of everything
                   built so far, so painting every 4000-item chunk on a fast phone spent more time drawing than building;
                   the drawing still appears while it loads, it just does not repaint faster than the eye needs. */
                try {
                    /* v3825: the first paint still waits for the same 4000 items as before, so what the user sees on the
                       board while the file loads is exactly what he saw before - the smaller chunks change the work, not the picture. */
                    if (!_firstPaint && done >= Math.min(4000, tot)) { _firstPaint = true; const _ov = document.getElementById('scDwgProg'); if (_ov) _ov.style.display = 'none'; }
                    /* v3509: each paint during the load is a full frame that costs ~0.4 s on a 25,000-item drawing (measured
                       on board-1: 5 chunks = 2.1 s of frames against 0.7 s of building). The first chunk still paints at
                       once, so the drawing appears immediately; the later progress paints are spaced to 600 ms, which is
                       still visibly progressive but leaves the board the time to build. */
                    /* v3511: measured on board-1: the frame the board waits for after a chunk costs ~300 ms of software
                       rasterisation of the 1082x2402 canvas, and there are 3 of them - 909 ms against 906 ms of actual
                       entity building. The drawing still appears on the first chunk; after that the board paints once more
                       when the last chunk is in, so the screen is not redrawn for nobody. */
                    /* v3825: the finished board is painted in slices on a hidden canvas and shown in one copy, so this
                       frame is no longer a single ~1 s task on the main thread. */
                    /* v4056 (Main 18:24, measured): while the file was building, the board was painted a full frame at 4,000
                       items and again on the last chunk - 11 full frames, 736 ms of drawing on the 51,807-item board, all of
                       it thrown away by the next chunk. Nothing is painted here now: the progress line and the file strip
                       still update exactly as before, and the board is drawn ONCE, after the build, by the same fit call the
                       app already makes at the end of an open. */
                    else if (done >= tot) { window.__scLastPaint = Date.now(); }
                } catch (_) { }
                /* v3509: the board yields to a frame after every chunk. On a 25,000-item drawing each frame costs ~0.35 s,
                   so five chunks spent 1.7 s waiting for frames. It now yields every other chunk (and always on the last),
                   which keeps the screen alive and still reports progress, but stops paying for frames nobody sees. */
                /* v3825: every chunk hands the thread back (the whole 51,807-item build used to run as one 589-828 ms task
                   because this line only yielded on the last chunk); the last chunk still waits for a frame. */
                if (done >= tot) await new Promise(r => requestAnimationFrame(() => r()));
                else await new Promise(r => setTimeout(r, 0));
            };
            try { if (window.SC_msgStripBusy) window.SC_msgStripBusy(true); } catch (_) { } /* v3699: the strip stays until this import ends */
            /* v3859 (Main, reviewer evidence at 270: the strip cut the file name silently): the strip's line is written here
               from the file itself, so both widths carry the same words in the same language, and a name wider than the
               strip is shown with the app's own ellipsis. Its box, font, colour and place are untouched. */
            try { if (window.SC_msgStrip) window.SC_msgStrip((SC_isAr() ? '\u062c\u0627\u0631\u064d \u0641\u062a\u062d ' : 'OPENING: ') + (file && file.name ? file.name : '')); } catch (_) { }
            /* v3856 (Main, reviewer evidence: at 412 the strip read a lone "...", at 270 the file name): the strip's line is
               written here from the file itself, so both widths carry the same words in the same language. Its box, font,
               colour and place are untouched. */
            try { if (window.SC_msgStrip) window.SC_msgStrip((SC_isAr() ? '\u062c\u0627\u0631\u064d \u0641\u062a\u062d ' : 'OPENING: ') + (file && file.name ? file.name : '')); } catch (_) { }
            const ui = progressUI(nm);
                /* v4061 (Main 20:56, the injected defect came back on v4060: the rebar pass failed, the base pass had
                   already been added, and the board stayed open with 35,702 of 51,807 items plus the failure line):
                   the rebar pass is now read BEFORE anything is added, and if it does not complete, nothing is added
                   at all - no importDb, no items, no tab with the file's name, and the canvas is cleared. */
                const _refuseIncomplete = function (_why) {
                    try { window.__scOpening = 0; } catch (_) { }   /* v4078: a refused open is a terminal state - undo works again */
                    try { window.__scRefused = String(_why || '') + '|' + (typeof window.SC_forgetOpen); } catch (_) { }
                    _dwgMark('dwg:refuse:incomplete:' + _why);
                    try { window.SC_dwgChunk = null; } catch (_) { }
                    try { if (window.SC_msgStripHide) window.SC_msgStripHide(); } catch (_) { }
                    try { window.__scDwgFailCard = 1; } catch (_) { }
                    try { window.__scRbPre = null; } catch (_) { }
                    try { entities = []; if (typeof idTags !== 'undefined') idTags = []; if (typeof selectedIndices !== 'undefined') selectedIndices.clear(); } catch (_) { }
                    try { window.__scPreImport = null; } catch (_) { }
                    try { render(); } catch (_) { }
                    /* the tab: the file's name comes out of the open set (both keys the strip reads) and out of the
                       store, so the strip drops it on its own next tick - no tab carrying a drawing that is not here. */
                    try {
                        const _nm = nm || (file && file.name) || '';
                        const _cand = [_nm, (file && file.name) || '', String(_nm).replace(/\.dwg$/i, '')].filter(Boolean);
                        ['sc_open_dwgs', 'sc_open_tabs'].forEach(function (k) {
                            try {
                                const a = JSON.parse(localStorage.getItem(k) || '[]');
                                const b2 = a.filter(function (x) { return _cand.indexOf(x) < 0; });
                                if (b2.length !== a.length) localStorage.setItem(k, JSON.stringify(b2));
                            } catch (_) { }
                        });
                        const _s = st();
                        if (_s && _s.list) {
                            _cand.forEach(function (x) { if (x && _s.list[x]) delete _s.list[x]; });
                            if (_cand.indexOf(_s.current) >= 0) { const rest = Object.keys(_s.list); _s.current = rest.length ? rest[rest.length - 1] : null; }
                            try { dwg().saveStore(_s); } catch (_) { }
                        }
                    } catch (_) { }
                    try { if (window.SC_forgetOpen) { const _f = (file && file.name) || nm || ''; [ _f, String(_f).replace(/\.dwg$/i, '') ].filter(Boolean).forEach(function (x) { try { window.SC_forgetOpen(x); } catch (_) { } }); } } catch (_) { }
                    try { if (window.SC_failedImport) window.SC_failedImport(file && file.name, false, true); } catch (_) { }
                    try { ui.done('FAILED', 'The file could not be imported: no items were read. Your previous drawing was kept.', 'تعذّر استيراد الملف: لم يُقرأ أي عنصر. تم الاحتفاظ برسمتك السابقة.'); } catch (_) { }
                    try { window.__scStampT = Date.now(); } catch (_) { }
                };

            try {
                const ab = await file.arrayBuffer(); _dwgMark('dwg:bytes:' + ab.byteLength);
                /* v3889 (owner 25/12): a .dwg whose first bytes are not a real DWG header used to be handed to the reader
                   anyway, and the reader walked the random body until it gave up - 22.5 s on his phone, 45 s here with the
                   12.7 MB board open. The header is checked here instead: six bytes 'AC1' + three digits, then five zero
                   bytes. A file that fails is not read at all and falls through to the same "nothing could be imported"
                   path, with the same message and nothing on screen changed. */
                let _badHdr = false;
                try {
                    const _h = new Uint8Array(ab, 0, Math.min(11, ab.byteLength));
                    const _v = new TextDecoder('latin1').decode(_h.slice(0, 6));
                    if (!/^AC1\d{3}$/.test(_v)) _badHdr = true;
                    else for (let _i = 6; _i < 11; _i++) { if (_h[_i] !== 0) { _badHdr = true; break; } }
                } catch (_) { }
                /* v3404: the worker takes ownership of the buffer (it is transferred), so the version is read here, before the post */
                const _dwgVer0 = (() => { try { const h = new TextDecoder('latin1').decode(new Uint8Array(ab.slice(0, 6))); return /^AC\d{4}$/.test(h) ? h : ''; } catch (_) { return ''; } })();
                /* v3501: the same file, opened again, is not read again */
                let _ck = '', _hit = null;
                /* v4065: the fingerprint is computed in a worker now, so the main thread is free while it runs; if the
                   worker cannot run the same function runs here and the key is identical either way. */
                try { if (ab.byteLength <= _dc.maxBytes) { let _h = await _dhashFast(ab); const _k2 = !!_h; if (!_h) _h = (await _dhashAsync(ab)) || _dhash(ab); _ck = (_k2 ? 'k2|' : '') + (window.SC_VERSION || 'v0') + '|' + _h; _hit = _dget(_ck); } } catch (_) { _hit = null; }
                let db, _hitRbcr = null, _rbP = null;
                if (_hit) _hitRbcr = _hit.rbcr || null;
                if (!_hit && _ck) { try { ui.stage('Checking this device for an earlier read of this file', 'load'); const r = await Promise.race([_idbGetRead(_ck), new Promise(x => setTimeout(() => x(null), 1500))]); if (r && r.db && (r.db.entities || []).length) { _hit = r; _hitRbcr = r.rbcr || null; _dput(_ck, r.db, r.rbcr); } } catch (_) { } }
                /* v3808 (Main 24 Dec 08:49, (ج) - approved and published on his authority): the rebar conversion used to
                   start AFTER the main read finished, so its ~3.85 s of libredwg work could only ever run alone. It starts
                   here now - the moment the bytes exist - so on a phone with more than one core it overlaps the main read
                   instead of following it. The bytes are the ones already in memory (one copy, no second read from disk),
                   the await stays exactly where it was, and nothing about WHEN the rebar appears changes.
                   Measured (env A, 3 interleaved pairs): the window after the last chunk 2943 -> 927 ms (-69%), full open
                   5423 -> 5419 ms (-0.1%, one core: the work moved, it did not shrink), file reads 4 -> 3. */
                if (!_badHdr && !(_hit && _hitRbcr && _hitRbcr.length)) {
                    try { _rbP = readInWorker(ab.slice(0), { onCancel: null, stage: function () { }, done: function () { } }, { rbcrOnly: true }).catch(function (e) { return { __err: String((e && e.message) || e) }; }); } catch (_) { _rbP = null; }
                }
                if (_hit) { ui.stage('This file was read before - using the saved read', 'import'); db = _hit.db || _hit; }
                else if (_badHdr) { db = { entities: [], tables: {} }; try { window.__scBadDwg = true; window.SC_importPending = false; } catch (_) { } }
                else {
                    db = await readInWorker(ab, ui); if (_ck) _dput(_ck, db);
                    /* v3507: the rebar graphics need a SECOND read of the same file. It starts here, in its own worker, while the
                       main thread builds the drawing, so its ~2.7 s on the 12.7 MB board is hidden instead of added. Silent ui:
                       it must never touch the progress card of the main read. */
                    /* v3518 (owner 20 Dec, speed): the rebar pass is a SECOND full read of the file plus a 4 MB wasm start.
                       Measured on this device: board-1 1,773 ms and board-2 2,492 ms for ZERO proxy objects - a pure waste on
                       every open of a file that has no rebar. It now starts only when the drawing really holds RBCR proxies. */
                    let _needRb = false;
                    try { _needRb = (db.entities || []).some(function (e) { return e && /^UNK_RBCR/.test(String(e.type || '')); }); } catch (_) { _needRb = false; }
                    /* v3808: the rebar conversion is already running (started above, on the bytes we already had); _needRb
                       now only decides whether the report waits for it. */
                    if (!_needRb) { _rbP = null; }
                    /* v4061: complete or refuse, and refuse BEFORE the board is touched. The two reads still overlap -
                       the rebar read started with the bytes, and only its result is awaited here. */
                    if (_needRb) {
                        let _rbPre = (_hitRbcr && _hitRbcr.length) ? { entities: _hitRbcr } : (_rbP ? await _rbP : null);
                        if (!_rbPre || _rbPre.__err || !(_rbPre.entities && _rbPre.entities.length)) {
                            _refuseIncomplete((_rbPre && _rbPre.__err) || 'rebar pass returned nothing');
                            return;
                        }
                        window.__scRbPre = _rbPre;
                    }
                    if (_ck) { const _k = _ck, _d = db, _b = file.size, _n = (db.entities || []).length; setTimeout(() => { const _go = () => { try { /* v4117 (Main 12:48, measured: 5,577 -> 314 ms idle window with the write off): a cache written on open buys nothing when the file came from disk and costs ~5 s of jank on a big board. It is written only after the board has actually been edited, in small idle slices, and without a timeout that forces a long task. */ const _r = _dget(_k); const _dn = _idbDone[_k]; const _nr = !!(_r && _r.rbcr); /* v4139: also never skip a write that would add the rebar graphics the first write did not have */ if (!(_dn && _dn.items === _n && _dn.rev === (window.__entRev || 0) && (_dn.rbcr || !_nr))) _idbPut(_k, _d, _b, _n, _r && _r.rbcr); } catch (_) { } }; try { if (window.requestIdleCallback) requestIdleCallback(_go, { timeout: 0 }); else _go(); } catch (_) { _go(); } }, 4000); /* v4065 (Main 00:10, item ٢): the device write waits for an idle moment after the drawing is on screen - same record, same data */ }
                }
                ui.stage(SC_isAr() ? 'جارٍ إضافة العناصر إلى اللوحة' : 'Adding items to the board', 'import');
                await new Promise(r => setTimeout(r, 30));
                _dwgMark('dwg:import:start:' + ((db && db.entities) || []).length + ' tables=' + (db && db.tables ? Object.keys(db.tables).join('/') : 'none'));
                /* v4082 (Main 08:04, the reviewer read it in the code): the open pushed a snapshot of the board as it was
                   before the file, so the OPEN itself sat on the undo stack as a step whose item count was 0 - one press
                   then reported «تم التراجع: 0 عنصر» while it wiped 51,807 items. An open is not an undoable edit: the
                   stack is left untouched (only the redo side is dropped, because a new file invalidates it) and the
                   history is reset at the OPENED line. A failed import rolls back with entities.splice(before) and
                   rollbackHist(), neither of which needs that snapshot. */
                try { window.__entRev = (window.__entRev || 0) + 1; if (typeof redoStack !== 'undefined') redoStack = new Array(); } catch (_) { }
                const before = entities.length; let rep;
                try { rep = await importDb(db, nm); }
                catch (_ie) {
                    /* (Main 27 Dec 05:06) whatever the reader hands back, a failure inside the build must end in the app's
                       own refusal line and a normal interface - never in a card that stays open. */
                    _dwgMark('dwg:import:throw:' + (_ie && _ie.message));
                    try { window.__scOpening = 0; } catch (_) { }
                    try { window.SC_dwgChunk = null; } catch (_) { }
                    try { if (window.SC_msgStripHide) window.SC_msgStripHide(); } catch (_) { }
                    try { if (window.SC_goPan) window.SC_goPan(); } catch (_) { }
                    try { window.__scDwgFailCard = 1; } catch (_) { }
                    try { if (window.SC_failedImport) window.SC_failedImport(file.name, false, true); } catch (_) { }
                    try { say(SC_isAr() ? 'تعذّر استيراد الملف: لم يُقرأ أي عنصر. تم الاحتفاظ برسمتك السابقة.' : 'The file could not be imported: no items were read. Your previous drawing was kept.'); } catch (_) { }
                    try { window.__scStampT = Date.now(); } catch (_) { }
                    /* the card ends in the same terminal state every failed import ends in, and carries the same sentence
                       the refusal line carries - no empty card, no new words. */
                    try { ui.done('FAILED', 'The file could not be imported: no items were read. Your previous drawing was kept.', 'تعذّر استيراد الملف: لم يُقرأ أي عنصر. تم الاحتفاظ برسمتك السابقة.'); } catch (_) { }
                    return;
                }
                window.SC_dwgChunk = null; _dwgMark('dwg:import:end:' + entities.length);
                /* v4143: the one full style pass for this import, before the board is announced ready. */
                try { if (window.SC_stylePassNow) window.SC_stylePassNow(); } catch (_sp) { }
                try { if (window.SC_msgStripHide) SC_msgStripHide(); } catch (_) { } /* v3699: also drops the busy mark */
                /* v3691: the loading line leaves the screen the moment the import ends, whether or not the final message is written */
                /* v3403: a file the reader cannot open must say so and name its DWG version, never "Imported: nothing" */
                const _dwgVer = _dwgVer0;
                const _noObjs = !((db && db.entities) || []).length;
                // v191: rebar objects (RBCR_*) draw from graphics stored inside them. Second, separate pass: if it fails the rest of the drawing is already here and the report says so.
                const rbKeys = Object.keys(rep.skipped).filter(k => /^UNK_RBCR/.test(k));
                /* v4060 (Main 20:29, injected defect: a cut in the second pass opened a 35,702-item board out of 51,807
                   with no resend and a skip count in the report): EVERY pass now completes 100% or the file is not
                   opened at all. A missing part of the rebar pass is asked for again by readInWorker (one resend per
                   part, then it rejects), and any rejection here ends in the app's own refusal line with the previous
                   drawing restored - never in a board with part of the drawing missing. */
                if (rbKeys.length) {
                    try {
                        ui.stage('Reading the rebar drawing stored in the file', 'convert');
                        /* v3505: the rebar graphics are a SECOND full read of the same file (2.7 s on the 12.7 MB board). They are kept
                           with the read, so opening the same file again does not read it a third time. */
                        let rdb = window.__scRbPre || ((_hitRbcr && _hitRbcr.length) ? { entities: _hitRbcr } : ((_rbP && (await _rbP)) || await readInWorker(await file.arrayBuffer(), ui, { rbcrOnly: true })));
                        window.__scRbPre = null;
                        if (!rdb || rdb.__err || !(rdb.entities && rdb.entities.length)) {
                            const _why = (rdb && rdb.__err) || 'the rebar pass returned nothing';
                            _dwgMark('dwg:rebar:incomplete:' + _why);
                            throw new Error('__incomplete:' + _why);
                        }
                        if (!_hitRbcr && rdb && rdb.entities && rdb.entities.length) { _hitRbcr = rdb.entities; if (_ck) _dmark(_ck, _hitRbcr); try { _idbPut(_ck, db, file.size, (db.entities || []).length, _hitRbcr); } catch (_) { } }
                        /* v3810: the narrow reader hands back the layer HANDLE (the same id cadkit gives every layer), so the
                           name is resolved here from the layer table the first pass already read. Nothing else changes. */
                        try {
                            if (rdb.meta && rdb.meta.rbcr && rdb.meta.rbcr.layerByHandle) {
                                const lm = new Map();
                                ((db.tables && db.tables.LAYER && db.tables.LAYER.entries) || []).forEach(function (l) { if (!l) return; const h = (l.id !== undefined ? l.id : l.handle); if (h !== undefined) lm.set(String(h), l.name); });
                                if (lm.size) rdb.entities.forEach(function (e) { if (e && e.layer !== undefined) { const ln = lm.get(String(e.layer)); if (ln) e.layer = ln; } });
                            }
                        } catch (_) { }
                        if (rdb.entities && rdb.entities.length) {
                            const unitKeep = (window.SC_unitOf ? window.SC_unitOf() : window.SC_dwgUnit); // v256: the second stage has no unit of its own; keep the one the first stage read
                            const rep2 = await importDb({ tables: { LAYER: db.tables.LAYER, BLOCK_RECORD: { entries: [] } }, entities: rdb.entities }, nm, rep.conv); // v4142: same unit as the first pass
                            window.SC_dwgUnit = unitKeep;
                            rbKeys.forEach(k => { delete rep.skipped[k]; });
                            rep.notes.rbcrDrawn = Object.keys(rep2.got).reduce((n, k) => n + rep2.got[k], 0);
                            Object.keys(rep2.got).forEach(k => { rep.got[k] = (rep.got[k] || 0) + rep2.got[k]; });
                            rep.layers += rep2.layers;
                            rep.notes.rbcrObjs = rdb.meta && rdb.meta.rbcr ? rdb.meta.rbcr.proxyEntities : rbKeys.length;
                            { const rm = rdb.meta && rdb.meta.rbcr; if (rm) { if (rm.bad) rep.notes.rbcrBad = rm.bad; if (rm.skip && Object.keys(rm.skip).length) rep.notes.rbcrSkip = rm.skip; if ((rm.bad || (rm.skip && Object.keys(rm.skip).length)) && window.SC_toast) { try { SC_toast('Some rebar graphics could not be drawn (' + (rm.bad || 0) + ' damaged, ' + Object.keys(rm.skip || {}).map(k => rm.skip[k] + ' ' + k).join(', ') + '). See the import report.', 9000); } catch (_) { } } } }
                        }
                    } catch (e) {
                        const _m = String((e && e.message) || e);
                        if (/^__incomplete:/.test(_m)) {
                            _refuseIncomplete(_m);
                            return;
                        }
                        rep.notes.rbcrFail = _m;
                    }
                }
                let added = entities.length - before;
                /* v3405: the duplicate guard removes repeated items after the import, so the number the report prints must be
                   the count after the guard has settled, with what it removed said out loud - never a pre-dedupe figure. */
                let _dups = 0;
                /* v3508: the guard ticks on a 250 ms timer, so waiting for its next quiet tick cost 0-500 ms of pure
                   waiting. Its own pass is run here and now (the same pass the tick runs); the timer is only waited on
                   when that pass leaves work behind. Same final count, no waiting. */
                let _nudged = false;
                try { if (window.SC_guardNudge) { window.SC_guardNudge(); _nudged = !!(window.SC_guardDone && window.SC_guardDone()); } } catch (_) { }
                try { const _t0 = Date.now();
                    /* speed: settle on the duplicate guard's own completion instead of a fixed 1000 ms timer. The count
                       that goes into the report is the one after a full guard tick passed with no removal, which is the
                       same settled count the fixed window produced. Falls back to the old timer if the signal is absent. */
                    if (_nudged) { } else if (typeof window.SC_guardState === 'function' && typeof window.SC_guardTickWait === 'function') {
                        /* completion needs a full guard tick that removed nothing AND the guard's processed watermark
                           equal to the live length. The count alone is not proof: one addition plus one removal in the
                           same tick leaves it unchanged. If the guard is no longer armed it can do nothing more, so the
                           barrier ends there too instead of waiting out the cap. */
                        while (Date.now() - _t0 < 12000) {
                            const _s0 = window.SC_guardState();
                            let _r = null;
                            try { _r = await window.SC_guardTickWait(12000 - (Date.now() - _t0)); } catch (_) { _r = null; }
                            const _s1 = window.SC_guardState();
                            if (!_s1.armed) {
                                /* the guard is not running. That is proof of completion only if it actually ran and
                                   processed everything on the board (tick > 0 and base === len). Never armed, or expired
                                   with work it never processed, is not proof: fall back to the original fixed wait for
                                   the remaining time instead of returning early. */
                                if (_s1.tick > 0 && _s1.base === _s1.len) break;
                                let _last = entities.length, _stable = Date.now();
                                while (Date.now() - _t0 < 12000) { await new Promise(r => setTimeout(r, 250)); if (entities.length !== _last) { _last = entities.length; _stable = Date.now(); } else if (Date.now() - _stable > 1000) break; }
                                break;
                            }
                            if (_s1.tick > _s0.tick && _s1.removals === _s0.removals && _s1.base === _s1.len) break;
                            if (_r && _r.settled === false) break;
                        }
                    } else if (typeof window.SC_guardTickWait === 'function') {
                        let _n0 = -1;
                        while (Date.now() - _t0 < 12000) { _n0 = entities.length; let _r = null;
                            try { _r = await window.SC_guardTickWait(12000 - (Date.now() - _t0)); } catch (_) { _r = null; }
                            if (entities.length === _n0) break; if (_r && _r.settled === false) break; }
                    } else {
                        let _last = entities.length, _stable = Date.now();
                        while (Date.now() - _t0 < 12000) { await new Promise(r => setTimeout(r, 250)); if (entities.length !== _last) { _last = entities.length; _stable = Date.now(); } else if (Date.now() - _stable > 1000) break; }
                    }
                    added = entities.length - before; _dups = (window.SC_lastImportSkipped || 0) + (window.SC_lastImportSkippedLines || 0); } catch (_) {}
                let note = '';
                if (added > 0) {
                    // layers that are OFF / frozen in the file would make a fully hidden drawing: show them and say so
                    const vis = entities.slice(before).filter(e => { const l = layers.get(String(e.layer || '0').toUpperCase()); return !l || l.visible !== false; }).length;
                    if (vis === 0) { entities.slice(before).forEach(e => { const l = layers.get(String(e.layer || '0').toUpperCase()); if (l) l.visible = true; }); note = '\nAll layers were OFF/frozen in the file; they were turned ON so you can see the drawing.'; }
                    try {
                        /* v4160 (Main 30 Dec, measured): two full sorts of 43,870 values each cost 79-81 ms, and the code reads
                           exactly six numbers from them (min, max and the 1%/99% quantiles of each array). Quickselect returns
                           the element at the same rank Math.floor(n*k) of the sorted array, so every number is identical - the
                           arrays are only partially ordered instead of sorted. The P closure is also gone: the same six pushes
                           in the same order are written inline. */
                        const xs = [], ys = [];
                        const step = Math.max(1, Math.floor((entities.length - before) / 20000));
                        for (let i = before; i < entities.length; i += step) { const e = entities[i];
                            if (e && isFinite(e.e) && isFinite(e.n)) { xs.push(e.e); ys.push(e.n); }
                            const _p1 = e && e.p1; if (_p1 && isFinite(_p1.e) && isFinite(_p1.n)) { xs.push(_p1.e); ys.push(_p1.n); }
                            const _p2 = e && e.p2; if (_p2 && isFinite(_p2.e) && isFinite(_p2.n)) { xs.push(_p2.e); ys.push(_p2.n); }
                            const _pc = e && e.center; if (_pc && isFinite(_pc.e) && isFinite(_pc.n)) { xs.push(_pc.e); ys.push(_pc.n); }
                            const _ps = e && e.pts; if (_ps) { const _a0 = _ps[0], _a1 = _ps[_ps.length - 1];
                                if (_a0 && isFinite(_a0.e) && isFinite(_a0.n)) { xs.push(_a0.e); ys.push(_a0.n); }
                                if (_a1 && isFinite(_a1.e) && isFinite(_a1.n)) { xs.push(_a1.e); ys.push(_a1.n); } }
                        }
                        const qsel = (a, k) => {
                            const idx = Math.min(a.length - 1, Math.floor(a.length * k));
                            if (!(idx >= 0)) return undefined;
                            let lo = 0, hi = a.length - 1;
                            while (lo < hi) {
                                const pivot = a[(lo + hi) >> 1];
                                let i = lo, j = hi;
                                while (i <= j) { while (a[i] < pivot) i++; while (a[j] > pivot) j--; if (i <= j) { const t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; } }
                                if (idx <= j) hi = j; else if (idx >= i) lo = i; else break;
                            }
                            return a[idx];
                        };
                        if (xs.length > 50) {
                            const _xMin = qsel(xs, 0), _xMax = qsel(xs, 1), _yMin = qsel(ys, 0), _yMax = qsel(ys, 1);
                            const r = { minE: qsel(xs, .01), maxE: qsel(xs, .99), minN: qsel(ys, .01), maxN: qsel(ys, .99) };
                            const fullS = Math.max(_xMax - _xMin, _yMax - _yMin), robS = Math.max(r.maxE - r.minE, r.maxN - r.minN, 1);
                            if (fullS > 3 * robS) { const m = robS * 0.08; r.minE -= m; r.maxE += m; r.minN -= m; r.maxN += m; r.until = Date.now() + 15000; window.SC_zoomClip = r; note += '\nSome items lie far from the main drawing, so the first view shows the main part. Tap Zoom All to see everything.'; }
                        }
                    } catch (_) {}
                    try { zoomExtents(); } catch (_) {} try { render(); } catch (_) {}
                }
                try { window.SC_importDoneSync = true; } catch (_) { }
                window.SC_dwgReport = fmtReport(rep, nm) + note;
                const TRD = { INSERT: '\u0625\u062f\u0631\u0627\u062c', LINE: '\u062e\u0637', CIRCLE: '\u062f\u0627\u0626\u0631\u0629', ARC: '\u0642\u0648\u0633', TEXT: '\u0646\u0635', MTEXT: '\u0646\u0635 \u0645\u062a\u0639\u062f\u062f', POLYLINE: '\u062e\u0637 \u0645\u062a\u0639\u062f\u062f', LWPOLYLINE: '\u062e\u0637 \u0645\u062a\u0639\u062f\u062f', HATCHOUT: '\u062a\u0639\u0628\u0626\u0629', POINT: '\u0646\u0642\u0637\u0629', DIMENSION: '\u0628\u064f\u0639\u062f', SPLINE: '\u0633\u0628\u0644\u0627\u064a\u0646', ELLIPSE: '\u0642\u0637\u0639 \u0646\u0627\u0642\u0635', SOLID: '\u0645\u0635\u0645\u062a' };
                const seen = Object.keys(rep.read).map(k => rep.read[k] + ' ' + ((SC_isAr() && TRD[k]) ? TRD[k] + ' (' + k + ')' : k)).join(SC_isAr() ? ' \u00b7 ' : ', ') || (SC_isAr() ? 'لا شيء' : 'none');
                // a DWG read has no comment lines and drops no text lines; objects it cannot draw are listed under the skipped line above,
                // so these two counts are 0 here and are never taken from a previous text import
                const cmtN = 0, incN = 0;
                const arNote = note ? '\n' + String(note).split('\n').filter(Boolean).map(x => /^All layers were OFF/.test(x) ? 'كل الطبقات كانت مغلقة أو مجمدة في الملف؛ تم فتحها حتى ترى الرسم.' : /^Some items lie far/.test(x) ? 'بعض العناصر بعيدة عن الرسم الأساسي، لذلك يعرض العرض الأول الجزء الأساسي. اضغط Zoom All لرؤية كل شيء.' : x).join('\n') : '';
                const arCard = fmtReportAr(rep, nm) + arNote + '\nالعناصر المقروءة من الملف: ' + seen + '\nالعناصر المضافة إلى اللوحة: ' + NAR(added) + (_dups ? ' (تم تخطي ' + NAR(_dups) + ' عنصراً مكرراً في الملف: نفس الهندسة على نفس الطبقة)' : '') + '\nأسطر التعليق المتخطاة: ' + NAR(cmtN) + '\nالأسطر الناقصة التي لم تُستورد: ' + NAR(incN) + (added ? '' : (_noObjs ? '\n0 عناصر: القارئ لم يُرجع أي كائن من هذا الملف' + (_dwgVer ? ' (إصدار ' + _dwgVer + ')' : '') + '. لم يُرسم شيء وملفك لم يتغيّر. إن كان الملف يفتح في أوتوكاد فاحفظه DXF وافتح ذلك الملف هنا؛ وإن لم يفتح هناك أيضاً فالملف تالف.' : '\n0 عناصر: لا شيء قابل للرسم في المساحة النموذجية (ورق فقط، أو كائنات غير مدعومة). البديل: أوتوكاد SAVEAS DXF.'));
                window.SC_dwgReportAr = arCard;
                /* v3777 (Main 23 Dec 06:50): a DWG that reads nothing keeps the previous drawing; the board was cleared
                   when the file was opened, so it is put back here and the report says so. */
                if (added === 0) { try { window.SC_restorePreImport(); } catch (_) { } }
                else { try { window.__scPreImport = null; } catch (_) { } }
                ui.done(added > 0 ? 'OK' : 'ZERO', window.SC_dwgReport + (SC_isAr() ? '\nعناصر مقروءة من الملف: ' : '\nEntities read from file: ') + seen + (SC_isAr() ? '\nعناصر أُضيفت إلى اللوحة: ' : '\nItems added to the board: ') + added + (_dups ? (SC_isAr() ? ' (' + _dups + ' عنصر مكرر في الملف تم تخطيه: نفس الهندسة على نفس الطبقة)' : ' (' + _dups + ' repeated item(s) in the file were skipped: same geometry on the same layer)') : '') + (added ? '' : (_noObjs ? '\n0 ITEMS: the reader returned no objects at all for this file' + (_dwgVer ? ' (DWG version ' + _dwgVer + ')' : '') + '. Nothing was drawn and your file was not changed. If the file opens in AutoCAD, SAVEAS DXF and open that file here; if it does not open there either, the file is damaged.' : '\n0 ITEMS: nothing drawable in model space (paper space only, or only unsupported objects). Fallback: AutoCAD SAVEAS DXF.')), arCard);
            } catch (e) { try { if (window.SC_msgStripHide) window.SC_msgStripHide(); } catch (_) { } try { window.SC_importDoneSync = false; } catch (_) { } if (e && e.message === '__cancelled__') return true; { /* v3914 (Main 26 Dec 18:08): the read-failure card was English inside the Arabic window. It now carries the Arabic
                   reason and the Arabic sentence, and the button says the same word the other windows use for closing. */
                var _why = String((e && e.message) || e);
                var _whyAr = _why;
                var _mm = /Cannot read properties of undefined \(reading '([^']+)'\)/.exec(_why);
                if (_mm) _whyAr = 'الملف غير مكتمل أو بصيغة غير مدعومة (تعذّرت قراءة الجزء: ' + _mm[1] + ')';
                else if (/is not a function|undefined is not/.test(_why)) _whyAr = 'الملف غير مكتمل أو بصيغة غير مدعومة';
                else if (/out of memory|Array buffer allocation failed/i.test(_why)) _whyAr = 'الملف أكبر من ذاكرة الجهاز المتاحة';
                else if (/Unexpected end of|Unexpected token|JSON/i.test(_why)) _whyAr = 'الملف تالف أو مقطوع';
                ui.done('ERR', 'DWG could not be read: ' + _why + '\nThe file itself was not changed.\nSave it as DXF from AutoCAD and open it here.',
                    'تعذّرت قراءة ملف DWG: ' + _whyAr + '\nالملف نفسه لم يتغيّر.\nاحفظه كـ DXF من أوتوكاد ثم افتحه هنا.');
                try { var _bb = document.getElementById('scDwgBtn'); if (_bb) _bb.textContent = SC_isAr() ? 'إغلاق' : 'Close'; } catch (_) { }
            } }
            return true;
        }
        return false;
    };
})();

// ===== js/save2.js =====
// SurveyCAD Pro - SAVE / SAVE AS (AutoCAD-literal, v85).
// SAVE (= QSAVE): saves the open drawing in place, no dialog, toast says where and when. If the drawing has no name yet it behaves as SAVE AS.
// SAVE AS: asks for a name and a format (.scad project / DXF / CSV points) and a destination through the device save dialog.
(function () {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const cur = () => { try { return window.SC_dwg.store().current; } catch (_) { return null; } };
    const hhmmss = () => new Date().toTimeString().slice(0, 8);
    window.SC_lastSaved = null;
    window.SC_qsave = function () {
        const nm = cur();
        if (!nm) { window.SC_saveAs(); return; }
        window.SC_saveOK = true;
        try { window.__scSaveOp = (window.__scSaveOp || 0) + 1; window.__scSaveOwn = Date.now(); } catch (_) { }
        window.SC_dwg.saveCurrent(nm);
        /* v3916 (Main 26 Dec 18:39): QSAVE no longer prints its own notice. One save tap = one toast and one command
           line, and both come from window.SC_saveSpeak reading the write results - the same three states the panel uses.
           The old bilingual 'SAVED / تم الحفظ' line is gone with it. */
        var _owned = (Date.now() - (window.__scDwgSaveOwned || 0) < 1500);
        if (!_owned && window.SC_saveSpeak) { try { window.SC_saveSpeak(nm); } catch (_) { } }
        if (!window.SC_qsaveNoAsk) { try { window.SC_saveAs(); } catch (_) { } }
        return nm;
    };
    window.SC_saveAs = function () {
        { const o = document.getElementById('scSaveAsDlg'); if (o) o.remove(); }
        const d = document.createElement('div'); d.id = 'scSaveAsDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91030;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        const nm = cur() || ('Site_' + new Date().toISOString().slice(0, 10));
        const opt = (v, t, sel) => '<option value="' + v + '"' + (sel ? ' selected' : '') + '>' + t + '</option>';
        const st = 'width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:15px;padding:0 10px;box-sizing:border-box;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);max-height:calc(100vh - 16px);overflow-y:auto;box-sizing:border-box;color:#e6edf3;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? '\u062d\u0641\u0638 \u0628\u0627\u0633\u0645' : 'SAVE AS') + '</div>' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">' + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? '\u0627\u0633\u0645 \u0627\u0644\u0645\u0644\u0641' : 'File name') + '</label><input id="scSaNm" value="' + esc(nm) + '" style="' + st + '">' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">' + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? '\u0627\u0644\u0635\u064a\u063a\u0629' : 'Format') + '</label><select id="scSaFm" style="' + st + '">' +
            opt('scad', 'JannahCAD project (.scad)', true) + opt('dxf', 'AutoCAD DXF (.dxf)') + opt('csv', 'Points CSV (.csv)') + '</select>' +
            '<div id="scSaDest" style="font-size:12px;color:#8b949e;margin-top:8px;line-height:1.5"></div>' +
            '<button id="scSaGo2" style="width:100%;min-height:46px;margin-top:12px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;position:sticky;bottom:54px;z-index:2;">' + (((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})()) ? '\u062d\u0641\u0638' : 'Save') + '</button>' +
            '<button id="scSaNo2" style="width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;position:sticky;bottom:0;z-index:2;">' + (SC_isAr() ? 'إلغاء' : 'Cancel') + '</button></div>';
        document.body.appendChild(d);
        const g = id => document.getElementById(id);
        const dest = () => { const apk = !!(window.SCAndroid && SCAndroid.saveFile); const n = (g('scSaNm').value || '').trim().replace(/[\\/:*?"<>|]/g, '_') || 'name'; const f = g('scSaFm').value; const ext = f === 'csv' ? 'csv' : f === 'dxf' ? 'dxf' : 'scad'; const fn = esc(n) + '.' + ext;
            g('scSaDest').innerHTML = (window.SC_pickMode && SC_pickMode()) ? 'The phone Save screen opens: you choose the folder and the name (<b>' + fn + '</b>). The real saved path is shown after saving.<br>The project is also kept inside the app under this name.' : (apk ? 'Will be saved to: <b>Internal storage &gt; Download &gt; ' + fn + '</b> (Files app &gt; Downloads). If the name exists, the phone adds a number.<br>This old app version has no place chooser: install the new JannahCAD APK to choose the folder.' : 'Will be saved by your browser: <b>Downloads folder</b> (or the save dialog it opens). A browser does not tell the exact folder.') + '<br>The project is also kept inside the app under this name.'; };
        g('scSaNm').oninput = dest; g('scSaFm').onchange = dest; dest();
        g('scSaNo2').onclick = () => d.remove();
        g('scSaGo2').onclick = async () => {
            const name = (g('scSaNm').value || '').trim().replace(/[\\/:*?"<>|]/g, '_'), fmt = g('scSaFm').value;
            if (!name) { g('scSaNm').style.borderColor = '#f85149'; return; }
            d.remove();
            if (fmt === 'scad') {
                const s = window.SC_dwg.store();
                if (s.list[name] && name !== cur() && !confirm('Replace "' + name + '"? / استبدال؟')) return;
                window.SC_dwg.saveCurrent(name);
                const payload = JSON.stringify({ app: 'JannahCAD', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || '', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: entities, idTags: idTags }, null, entities.length > 3000 ? 0 : 2);
                const res = await window.SC_saveFile(payload, name + '.scad', 'application/json', 'auto');
                window.SC_lastSaved = { name, at: Date.now(), items: entities.length };
                try { cmdPrompt.innerText = 'SAVE AS: ' + res; } catch (_) {}
            } else {
                window.SC_saPreset = { scope: fmt === 'csv' ? 'pts' : 'all', fmt: fmt, name: name };
                openDynamicModal('export');
            }
        };
    };

    // ---- one confirmation for EVERY file write (Save As, exports DXF/CSV/PDF/points, reports): shown only after the write
    // path returned, with the real result text. Download = triggered (the browser cannot confirm completion), picker = written, share = sent.
    (function wrap() {
        const orig = window.SC_saveFile; if (typeof orig !== 'function' || orig.__wrapped) return;
        const w = async function (text, filename, mime, where) {
            let res;
            try { res = await orig.apply(this, arguments); } catch (e) { res = 'SAVE FAILED: ' + ((e && e.message) || e); }
            const kb = Math.max(1, Math.round(((text && text.length) || 0) / 1024)) + ' KB';
            /* v3918 (Main 26 Dec 18:56): one language per toast. The head was written 'SAVED / تم الحفظ' and the third
               line was the English result string, so a single toast showed two languages - the owner's item 2. Each line is now
               chosen once for the interface language; the file name and the KB stay Latin because they are a name and a unit. */
            let head = window.SC_one('\u2714 \u062A\u0645 \u0627\u0644\u062D\u0641\u0638', '\u2714 SAVED');
            if (/CANCELLED/i.test(res)) head = window.SC_one('\u2716 \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062D\u0641\u0638 (\u0623\u064F\u0644\u063A\u064A)', '\u2716 NOT SAVED (cancelled)');
            else if (/FAILED/i.test(res)) head = window.SC_one('\u2716 \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062D\u0641\u0638', '\u2716 NOT SAVED');
            else if (/^DOWNLOADED/i.test(res)) head += window.SC_one(' (\u0628\u062F\u0623 \u0627\u0644\u062A\u0646\u0632\u064A\u0644)', ' (download started)');
            const _line3 = window.SC_one(/FAILED|CANCELLED/i.test(res) ? '\u0644\u0645 \u064A\u064F\u0643\u062A\u0628 \u0623\u064A \u0645\u0644\u0641' : '\u062A\u0645 \u0627\u0644\u062A\u0646\u0632\u064A\u0644 \u0625\u0644\u0649 \u0645\u062C\u0644\u062F \u0627\u0644\u062A\u0646\u0632\u064A\u0644\u0627\u062A', String(res));
            if (window.SC_toast) window.SC_toast(head + '\n' + filename + ' (' + kb + ')\n' + _line3, 7000);
            return res;
        };
        w.__wrapped = true; window.SC_saveFile = w;
    })();
    // v89: the periodic auto-save is OFF. Saving is manual only (Save / Save As). Optional timer: Settings > Auto-save (default Off).
    window.SC_autosaveTick = () => { sig = '__force__'; };
})();

// ===== js/grips.js =====
// SurveyCAD Pro - GRIPS (AutoCAD semantics, v86). Select an entity: cold grips (blue). Touch a grip: it turns hot (red).
// Drag it, or tap it and then tap the new place. Snap applies to the grip (and Snap can be toggled). Esc or the Cancel pill cancels.
// One undo step per grip edit. Live numeric readout while editing.
//   point/text: move. line: ends (stretch) + midpoint (move). pline/rect: every vertex (stretch) + segment midpoints (move the segment).
//   circle: centre (move) + 4 quadrants (radius). arc: centre (move) + start/end (angle, radius kept). leader: both ends.
(function () {
    window.SC_gripsV2 = true;
    const canvas = document.getElementById('cadCanvas');
    let hot = null, drag = null, hover = null, readout = '', fp = null; // fp: finger screen pos
    const HIT = 24;
    const f3 = v => (+v).toFixed(typeof PRECISION === 'number' ? PRECISION : 3);
    const arcPt = (c, r, a) => ({ e: c.e + r * Math.cos(a), n: c.n - r * Math.sin(a) });
    function glist(ent) {
        const L = [];
        if (!ent) return L;
        if (ent.type === 'point' || ent.type === 'text') L.push({ e: ent.e, n: ent.n, k: 'c', i: 0 });
        else if (ent.type === 'line' || ent.type === 'leader') {
            L.push({ e: ent.p1.e, n: ent.p1.n, k: 'v', i: 0 }, { e: ent.p2.e, n: ent.p2.n, k: 'v', i: 1 }, { e: (ent.p1.e + ent.p2.e) / 2, n: (ent.p1.n + ent.p2.n) / 2, k: 'm', i: 0 });
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            const P = ent.pts, n = P.length, closed = ent.closed || ent.type === 'rect';
            P.forEach((p, i) => L.push({ e: p.e, n: p.n, k: 'v', i }));
            for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n]; L.push({ e: (a.e + b.e) / 2, n: (a.n + b.n) / 2, k: 'm', i }); }
        } else if (ent.type === 'circle') {
            const c = ent.center, r = ent.radius;
            L.push({ e: c.e, n: c.n, k: 'c', i: 0 }, { e: c.e + r, n: c.n, k: 'q', i: 0 }, { e: c.e, n: c.n + r, k: 'q', i: 1 }, { e: c.e - r, n: c.n, k: 'q', i: 2 }, { e: c.e, n: c.n - r, k: 'q', i: 3 });
        } else if (ent.type === 'arc') {
            const c = ent.center, s = arcPt(c, ent.radius, ent.startAngle), t = arcPt(c, ent.radius, ent.endAngle);
            L.push({ e: c.e, n: c.n, k: 'c', i: 0 }, { e: s.e, n: s.n, k: 'sa', i: 0 }, { e: t.e, n: t.n, k: 'ea', i: 0 });
        }
        return L;
    }
    function all() {
        const out = [];
        if (selectedIndices.size > 100) return out; // AutoCAD GRIPOBJLIMIT (default 100): no grips above 100 selected objects
        selectedIndices.forEach(idx => { const ent = entities.at(idx); if (ent && ent.type !== 'point' && ent.type !== 'text') glist(ent).forEach(g => out.push({ idx, g })); });
        return out;
    }
    function hit(x, y) {
        let best = null, bd = HIT;
        all().forEach(o => { const s = worldToScreen(o.g.e, o.g.n), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = o; } });
        return best;
    }
    window.SC_hitGripAt = (x, y) => !!hit(x, y);
    const clone = o => JSON.parse(JSON.stringify(o));
    // apply grip g (taken from the ORIGINAL entity 'orig') moved to world (e,n); returns readout text
    function apply(ent, orig, g, e, n) {
        var _A = (document.documentElement.getAttribute('data-sc-lang')==='ar');
        const de = e - g.e, dn = n - g.n, d = Math.hypot(de, dn);
        const mv = (p, q) => { p.e = q.e + de; p.n = q.n + dn; };
        let txt = _A ? ('\u0641\u0631\u0642 \u0634\u0631\u0642 ' + f3(de) + '  \u0641\u0631\u0642 \u0634\u0645\u0627\u0644 ' + f3(dn) + '  \u0627\u0644\u0645\u0633\u0627\u0641\u0629 ' + f3(d)) : ('dE ' + f3(de) + '  dN ' + f3(dn) + '  D ' + f3(d));
        if (ent.type === 'point' || ent.type === 'text') { ent.e = orig.e + de; ent.n = orig.n + dn; }
        else if (ent.type === 'line' || ent.type === 'leader') {
            if (g.k === 'v') { const p = g.i === 0 ? ent.p1 : ent.p2, o = g.i === 0 ? ent.p2 : ent.p1; p.e = e; p.n = n; const L = Math.hypot(ent.p2.e - ent.p1.e, ent.p2.n - ent.p1.n); txt = (_A ? '\u0627\u0644\u0637\u0648\u0644 ' : 'Length ') + f3(L) + (_A ? '  \u0627\u0644\u0633\u0645\u062a ' : '  Az ') + (typeof formatAzimuthDMS === 'function' ? formatAzimuthDMS(ent.p2.e - ent.p1.e, ent.p2.n - ent.p1.n) : ''); }
            else { mv(ent.p1, orig.p1); mv(ent.p2, orig.p2); }
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            const n2 = ent.pts.length;
            if (g.k === 'v') { ent.pts[g.i].e = e; ent.pts[g.i].n = n; const a = ent.pts[(g.i + n2 - 1) % n2], b = ent.pts[(g.i + 1) % n2]; txt = (_A ? '\u0627\u0644\u0636\u0644\u0639 ' : 'Seg ') + f3(Math.hypot(e - a.e, n - a.n)) + ' / ' + f3(Math.hypot(e - b.e, n - b.n)); }
            else { mv(ent.pts[g.i], orig.pts[g.i]); mv(ent.pts[(g.i + 1) % n2], orig.pts[(g.i + 1) % n2]); }
        } else if (ent.type === 'circle') {
            if (g.k === 'c') { mv(ent.center, orig.center); }
            else { ent.radius = Math.max(1e-6, Math.hypot(e - ent.center.e, n - ent.center.n)); txt = (_A ? '\u0646\u0635\u0641 \u0627\u0644\u0642\u0637\u0631 ' : 'Radius ') + f3(ent.radius) + (_A ? '  \u0627\u0644\u0642\u0637\u0631 ' : '  Dia ') + f3(ent.radius * 2); }
        } else if (ent.type === 'arc') {
            if (g.k === 'c') mv(ent.center, orig.center);
            else { const a = Math.atan2(-(n - ent.center.n), e - ent.center.e); if (g.k === 'sa') ent.startAngle = a; else ent.endAngle = a; txt = (_A ? '\u0646\u0635\u0641 \u0627\u0644\u0642\u0637\u0631 ' : 'Radius ') + f3(ent.radius) + (_A ? '  \u0627\u0644\u0632\u0627\u0648\u064a\u0629 ' : '  Angle ') + (a * 180 / Math.PI).toFixed(3) + '\u00B0'; }
        }
        return txt;
    }
    function worldAt(x, y, selfG, selfIdx) {
        let w = screenToWorld(x, y);
        const keep = entities;
        try {
            // snap to everything EXCEPT the entity being edited (AutoCAD does the same), so the grip can never snap to itself
            /* v4164 (QA, measured): this used to rebuild the entities array on every move, which threw away the snap
               segment grid (277 ms a move on 51,807 items). The edited item is now named to the snap search instead. */
            window.__scSnapSkip = keep[selfIdx] || null;
            window.SC_snapAperture = 24;
            const sn = findAutoSnap(x, y, true);
            window.__scSnapSkip = null;
            window.SC_snapAperture = 0;
            if (sn) {
                const ss = worldToScreen(sn.e, sn.n), self = worldToScreen(selfG.e, selfG.n);
                if (Math.hypot(ss.x - self.x, ss.y - self.y) > 2) { w = { e: sn.e, n: sn.n }; readoutSnap = sn.type; return w; }
            }
        } catch (_) { entities = keep; window.SC_snapAperture = 0; }
        entities = keep; readoutSnap = ''; return w;
    }
    let readoutSnap = '';
    function pill() {
        let p = document.getElementById('scGripCancel');
        if (!hot) { if (p) p.remove(); return; }
        if (p) return;
        p = document.createElement('button'); p.id = 'scGripCancel'; p.textContent = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? '\u2715 \u0625\u0644\u063a\u0627\u0621' : '\u2715 Cancel grip';
        p.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:' + (window.SC_panelTop ? window.SC_panelTop + 80 : (window.SC_notesTop || 100) + 6) + 'px;z-index:9001;min-height:34px;padding:0 14px;border-radius:17px;border:1px solid #f85149;background:#0d1117;color:#f85149;font-weight:bold;font-size:13px;';
        p.onclick = cancel; document.body.appendChild(p);
    }
    function cancel() {
        if (drag && drag.moved) { const ent = entities.at(drag.idx); if (ent) Object.keys(ent).forEach(k => delete ent[k]), Object.assign(ent, clone(drag.orig)); }
        hot = null; drag = null; readout = ''; pill(); try { cmdPrompt.innerText = 'GRIP CANCELLED'; render(); } catch (_) {}
    }
    window.SC_cancelGrip = cancel;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && (hot || drag)) cancel(); }, true);

    /* v4164 (QA, measured on the 51,807-item board): a grip drag called render() on every move, so one finger move cost a
       full 51,807-item frame (133 ms at phone CPU speed). While a grip is held nothing else on the board can change, so the
       scene is captured once with the moving item left out (window.__scHideEnt is read by the draw list in b1.js) and each
       move is one blit plus that item's own segments. The settle frame on release is the same full render as before. */
    let gbuf = null;
    function gCapture() {
        try {
            let b = gbuf; if (!b) b = gbuf = document.createElement('canvas');
            if (b.width !== canvas.width || b.height !== canvas.height) { b.width = canvas.width; b.height = canvas.height; }
            const bc = b.getContext('2d'); bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, b.width, b.height); bc.drawImage(canvas, 0, 0);
            return true;
        } catch (e) { gbuf = null; return false; }
    }
    function gBlit(box) {
        try {
            const d = window.SC_dpr || 1;
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
            if (box) {
                const x = Math.max(0, Math.floor(box.x0 * d)), y = Math.max(0, Math.floor(box.y0 * d));
                const w = Math.min(canvas.width - x, Math.ceil((box.x1 - box.x0) * d)), h = Math.min(canvas.height - y, Math.ceil((box.y1 - box.y0) * d));
                if (w > 0 && h > 0) { ctx.clearRect(x, y, w, h); ctx.drawImage(gbuf, x, y, w, h, x, y, w, h); }
            } else { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(gbuf, 0, 0); }
            ctx.restore(); return true;
        } catch (e) { return false; }
    }
    function gDrawEnt(ent) {
        try {
            if (!ent) return false;
            const segs = (typeof segsOfEntity === 'function') ? segsOfEntity(ent) : [];
            if ((!segs || !segs.length) && (ent.type === 'circle' || ent.type === 'arc') && ent.center && ent.radius != null) {
                let col2 = ent.color; if (!col2) { const L2 = (typeof layers !== 'undefined' && layers.get) ? layers.get(ent.layer) : null; col2 = (L2 && L2.color) || '#e6edf3'; }
                const cc = worldToScreen(ent.center.e, ent.center.n), rr = ent.radius * scale;
                ctx.save(); ctx.setTransform(window.SC_dpr || 1, 0, 0, window.SC_dpr || 1, 0, 0);
                ctx.strokeStyle = col2; ctx.lineWidth = ent.lw || 1; ctx.beginPath();
                if (ent.type === 'arc' && ent.a1 != null && ent.a2 != null) { ctx.arc(cc.x, cc.y, Math.max(0.5, rr), -ent.a2, -ent.a1); }
                else { ctx.arc(cc.x, cc.y, Math.max(0.5, rr), 0, Math.PI * 2); }
                ctx.stroke(); ctx.restore(); return true;
            }
            if (!segs || !segs.length) return false;
            let col = ent.color; if (!col) { const L = (typeof layers !== 'undefined' && layers.get) ? layers.get(ent.layer) : null; col = (L && L.color) || '#e6edf3'; }
            ctx.save(); ctx.setTransform(window.SC_dpr || 1, 0, 0, window.SC_dpr || 1, 0, 0);
            ctx.strokeStyle = col; ctx.lineWidth = ent.lw || 1; ctx.lineCap = 'round'; ctx.beginPath();
            for (let i = 0; i < segs.length; i++) { const a = worldToScreen(segs[i].p1.e, segs[i].p1.n), b2 = worldToScreen(segs[i].p2.e, segs[i].p2.n); ctx.moveTo(a.x, a.y); ctx.lineTo(b2.x, b2.y); }
            ctx.stroke(); ctx.restore(); return true;
        } catch (e) { return false; }
    }
    function gBoxOf(ent) {
        try {
            const segs = (typeof segsOfEntity === 'function') ? segsOfEntity(ent) : [];
            let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            const add = (e, n) => { const s = worldToScreen(e, n); if (s.x < x0) x0 = s.x; if (s.x > x1) x1 = s.x; if (s.y < y0) y0 = s.y; if (s.y > y1) y1 = s.y; };
            if (segs && segs.length) { for (let i = 0; i < segs.length; i++) { add(segs[i].p1.e, segs[i].p1.n); add(segs[i].p2.e, segs[i].p2.n); } }
            else if ((ent.type === 'circle' || ent.type === 'arc') && ent.center && ent.radius != null) { const c0 = worldToScreen(ent.center.e, ent.center.n), rr = ent.radius * scale; x0 = c0.x - rr; x1 = c0.x + rr; y0 = c0.y - rr; y1 = c0.y + rr; }
            else return null;
            const m = 12; return { x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m };
        } catch (e) { return null; }
    }
    canvas.addEventListener('touchstart', e => {
        if (activeTool !== 'select' || !selectedIndices.size) return;
        if (e.touches.length !== 1) { if (drag) cancel(); return; }
        const t = e.touches.item(0);
        const h = hit(t.clientX, t.clientY);
        if (h) {
            e.stopImmediatePropagation();
            const ent = entities.at(h.idx);
            drag = { idx: h.idx, g: h.g, orig: clone(ent), moved: false, sx: t.clientX, sy: t.clientY, wasHot: !!hot && hot.idx === h.idx && hot.g.k === h.g.k && hot.g.i === h.g.i };
            hot = { idx: h.idx, g: h.g }; fp = { x: t.clientX, y: t.clientY }; pill();
            window.SC_hideQuickMenu && window.SC_hideQuickMenu();
            try { cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? '\u0645\u0642\u0628\u0636: \u0627\u0633\u062d\u0628\u0647 \u0623\u0648 \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0627\u0644\u0645\u0643\u0627\u0646 \u0627\u0644\u062c\u062f\u064a\u062f' : 'HOT GRIP: drag it, or tap the new position'; } catch (_) {}
            render();
        } else if (hot) { // tap-to-place mode
            e.stopImmediatePropagation();
            drag = { idx: hot.idx, g: hot.g, orig: clone(entities.at(hot.idx)), moved: false, sx: t.clientX, sy: t.clientY, place: true };
            fp = { x: t.clientX, y: t.clientY };
        }
    }, { capture: true, passive: false });
    canvas.addEventListener('touchmove', e => {
        if (!drag) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const t = e.touches.item(0), ent = entities.at(drag.idx); if (!ent) return;
        if (!drag.moved && Math.hypot(t.clientX - drag.sx, t.clientY - drag.sy) < 6) return;
        if (!drag.moved) { saveHistory(); if (window.SC_cow) window.SC_cow(drag.idx); drag.moved = true; }
        fp = { x: t.clientX, y: t.clientY };
        const _p0 = performance.now();
        const w = worldAt(t.clientX, t.clientY, drag.g, drag.idx);
        const _p1 = performance.now();
        readout = apply(ent, drag.orig, drag.g, w.e, w.n) + (readoutSnap ? '  [' + readoutSnap + ']' : '');
        const _p2 = performance.now();
        try { cmdPrompt.innerText = (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'مقبض: ' : 'GRIP: ') + readout; } catch (_) {}
        const _p3 = performance.now();
        if (!drag.buf && !drag.bufFail) {
            window.__scHideEnt = ent; render(); window.__scHideEnt = ent;
            if (gCapture()) drag.buf = true; else drag.bufFail = true;
        }
        const _nb = gBoxOf(ent);
        const _ub = (drag.lastBox && _nb) ? { x0: Math.min(drag.lastBox.x0, _nb.x0), y0: Math.min(drag.lastBox.y0, _nb.y0), x1: Math.max(drag.lastBox.x1, _nb.x1), y1: Math.max(drag.lastBox.y1, _nb.y1) } : null;
        if (drag.buf && gBlit(_ub) && gDrawEnt(ent)) { drag.lastBox = _nb; drawOverlay(); }
        else { render(); }
        const _p4 = performance.now();
        try { (window.__prof = window.__prof || []).push([Math.round(_p1-_p0), Math.round(_p2-_p1), Math.round(_p3-_p2), Math.round(_p4-_p3)]); } catch (_) {}
    }, { capture: true, passive: false });
    canvas.addEventListener('touchend', e => {
        if (!drag) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const ent = entities.at(drag.idx), d = drag; drag = null;
        if (!ent) { hot = null; pill(); return; }
        if (d.moved) { hot = null; pill(); try { cmdPrompt.innerText = (document.documentElement.getAttribute('data-sc-lang')==='ar') ? ('\u062a\u0645 \u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0645\u0642\u0628\u0636: ' + readout + ' (\u0627\u0644\u062a\u0631\u0627\u062c\u0639 \u064a\u0633\u062a\u0639\u064a\u062f)') : ('GRIP EDIT DONE: ' + readout + '  (Undo restores)'); } catch (_) {} readout = ''; }
        else if (d.place) {
            const ct = e.changedTouches.item(0), w = worldAt(ct.clientX, ct.clientY, d.g, d.idx);
            saveHistory(); if (window.SC_cow) window.SC_cow(d.idx); readout = apply(ent, d.orig, d.g, w.e, w.n); // v3556: copy-on-write
            hot = null; pill(); try { cmdPrompt.innerText = (((document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && SC_lang() === 'ar')) ? 'تم تحريك المقبض: ' + readout + ' (التراجع يستعيد)' : 'GRIP PLACED: ' + readout + '  (Undo restores)'); } catch (_) {} readout = '';
        } else if (d.wasHot) { hot = null; pill(); try { cmdPrompt.innerText = 'GRIP CANCELLED'; } catch (_) {} }
        window.SC_skipTap = true;
        window.__scHideEnt = null;
        render();
    }, { capture: true, passive: false });
    canvas.addEventListener('mousemove', e => { if (activeTool !== 'select' || !selectedIndices.size) { if (hover) { hover = null; render(); } return; } const h = hit(e.clientX, e.clientY), k = h ? h.idx + ':' + h.g.k + h.g.i : null; if (k !== (hover && hover.k)) { hover = h ? { k, idx: h.idx, g: h.g } : null; render(); } });

    function drawOverlay() {
        try {
            if (!selectedIndices.size || selectedIndices.size > 100) return;
            ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = '#0a0e14';
            all().forEach(o => {
                const g = o.g, isHot = hot && hot.idx === o.idx && hot.g.k === g.k && hot.g.i === g.i, isHov = hover && hover.k === o.idx + ':' + g.k + g.i;
                const ent = entities.at(o.idx); const pe = (isHot && drag && drag.moved) ? glist(ent).find(x => x.k === g.k && x.i === g.i) || g : g;
                const s = worldToScreen(pe.e, pe.n), sz = 6;
                ctx.fillStyle = isHot ? '#f85149' : isHov ? '#3fb950' : '#1f6feb';
                if (g.k === 'm') { ctx.beginPath(); ctx.moveTo(s.x, s.y - sz); ctx.lineTo(s.x + sz, s.y); ctx.lineTo(s.x, s.y + sz); ctx.lineTo(s.x - sz, s.y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
                else { ctx.fillRect(s.x - sz + 1, s.y - sz + 1, 2 * sz - 2, 2 * sz - 2); ctx.strokeRect(s.x - sz + 1, s.y - sz + 1, 2 * sz - 2, 2 * sz - 2); }
            });
            if (drag && drag.moved && readout && fp) {
                ctx.font = 'bold 13px ' + (window.SC_fontFamily || 'Arial'); ctx.direction = 'ltr'; ctx.textAlign = 'left';
                const w = ctx.measureText(readout).width + 12, x = Math.min(Math.max(4, fp.x - w / 2), width - w - 4), y = Math.max(8, fp.y - 70);
                ctx.fillStyle = 'rgba(13,17,23,.9)'; ctx.fillRect(x, y, w, 22); ctx.strokeStyle = '#f85149'; ctx.strokeRect(x, y, w, 22);
                ctx.fillStyle = '#e6edf3'; ctx.fillText(readout, x + 6, y + 16);
            }
            ctx.restore();
        } catch (_) {}
    }
    const base = render;
    render = function () { base(); drawOverlay(); };
})();

// ===== js/multidwg.js =====
// SurveyCAD Pro - NEW / OPEN / DRAWINGS (AutoCAD-literal, v89).
// NEW: asks a name and the zone (units are meters only), saves the open drawing first, then starts an empty one.
// OPEN: recent drawings (newest first) plus "From device". DRAWINGS: the list of drawings open now, tap to switch, X to close one.
(function () {
    const LSO = 'sc_open_dwgs', TSO = 'sc_open_tabs';
    // v3410 (defect: DRAWINGS listed only the active board): the tab strip above the command bar keeps the open
    // drawings in sc_open_tabs, and this list kept its own sc_open_dwgs, so the list showed fewer boards than the tabs.
    // This list now reads that same key, and every change writes both keys.
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const D = () => window.SC_dwg;
    const cur = () => { try { return D().store().current; } catch (_) { return null; } };
    const rdKey = k => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
    function openList() {
        const s = (D() && D().store) ? D().store() : { list: {} };
        // the tab strip is the open set. Only when it has never been written does the old key supply the names.
        if (localStorage.getItem(TSO) === null) { const legacy = rdKey(LSO).filter(n => n && s.list && s.list[n]); putOpen(legacy.filter((n, i, a) => a.indexOf(n) === i)); }
        return rdKey(TSO).filter(n => n && s.list && s.list[n] || n === s.current);
    }
    function putOpen(a) { const u = (a || []).filter((n, i) => n && a.indexOf(n) === i); [LSO, TSO].forEach(k => { try { localStorage.setItem(k, JSON.stringify(u)); } catch (_) {} }); }
    function addOpen(n) { if (!n) return; const a = openList(); if (!a.includes(n)) { a.push(n); putOpen(a); } }
    /* v4061 (Main 20:56): a drawing that was refused must not leave a tab behind. Same open set, same store, same
       putOpen/saveStore the strip reads, so the strip drops the name on its own next tick. */
    window.SC_forgetOpen = function (n) {
        if (!n) return false;
        try {
            const a = openList().filter(function (x) { return x !== n; });
            putOpen(a);
            const s = D().store();
            if (s && s.list && s.list[n]) delete s.list[n];
            if (s && s.current === n) s.current = a.length ? a[a.length - 1] : null;
            try { D().saveStore(s); } catch (_) { }
            const t = document.getElementById('scDwgTabs'); if (t) t.__sig = '';
            return true;
        } catch (_) { return false; }
    };
    function prune() { const s = D().store(); const a = openList().filter(n => s.list[n]); const c = s.current; if (c && s.list[c] && !a.includes(c)) a.push(c); putOpen(a); return a; }
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} };
    const toast = (t, ms) => { if (window.SC_toast) window.SC_toast(t, ms || 4000); };
    // hooks: anything that opens / creates / renames a drawing joins the open list
    function hook() {
        const d = D(); if (!d || d.__multi) return; d.__multi = true;
        const oo = d.openDrawing, on = d.newBoard, os = d.saveCurrent;
        d.openDrawing = function (n) { const r = oo.apply(this, arguments); if (r) addOpen(n); return r; };
        d.newBoard = function (n) { const r = on.apply(this, arguments); addOpen(n); return r; };
        d.saveCurrent = function (n) { const r = os.apply(this, arguments); if (r) addOpen(r); return r; };
        addOpen(cur());
    }
    hook();
    // v3410: this module loads before SC_dwg exists, so the first hook() returned early and nothing opened or created
    // before the first DRAWINGS tap was recorded. Retry once the app is up; hook() is guarded by d.__multi.
    try { window.addEventListener('load', hook); } catch (_) {}
    [0, 300, 1200, 3000].forEach(t => setTimeout(hook, t));
    /* v3986 (Main 27 Dec): every sheet this file builds by hand sat at 9998 / 10040, under the Home screen
       (90000), the Settings page (90500) and the modal's over-home layer (90600). They now sit in one band
       above those layers and below #scSplash (100000): 9998 -> 91010, 10040 -> 91030. Their order among
       themselves, their box, text, colour and motion are unchanged - z-index only. */
    function overlay(id, html) {
        const o = document.getElementById(id); if (o) o.remove();
        const d = document.createElement('div'); d.id = id;
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91030;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(90vw,340px);max-height:84vh;overflow:auto;color:#e6edf3;">' + html + '</div>';
        d.addEventListener('click', e => { if (e.target === d) d.remove(); });
        document.body.appendChild(d); return d;
    }
    const ARnow = () => { try { return window.SC_inLang && SC_inLang() === 'ar'; } catch (_) { return false; } };
    const BI = (en, ar) => ARnow() ? ('<span data-no-i18n style="display:block;line-height:1.25;">' + ar + '</span>') : en;
    const BTN = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:15px;">' + t + '</button>';
    const INP = 'width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:15px;padding:0 10px;box-sizing:border-box;';
    function uniqN(base) { const s = D().store(); let i = 1; while (s.list[base + ' ' + i]) i++; return base + ' ' + i; }
    function uniq(base) { const s = D().store(); let n = base, i = 2; while (s.list[n]) n = base + ' ' + (i++); return n; }

    // ---------- NEW ----------
    window.SC_newDrawing = function () {
        hook();
        const zones = (window.SC_zoneOptsHtml ? window.SC_zoneOptsHtml(activeCoordSys) : '');
        const d = overlay('scNewDwg', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('NEW drawing', 'رسم جديد') + '</div>' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '\u0627\u0644\u0627\u0633\u0645' : 'Name') + '</label><input id="scNdName" value="' + esc(uniqN('Drawing')) + '" style="' + INP + '">' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">النطاق</label><select id="scNdZone" style="' + INP + 'font-size:13px;text-overflow:ellipsis;">' + zones + '</select>' +
            '<div style="font-size:12px;color:#8b949e;margin-top:8px;">Units: meters. If the drawing now open has unsaved work, you are asked first: Save, Do not save, or Cancel.</div>' +
            BTN('scNdGo', 'إنشاء', '#238636') + BTN('scNdNo', (ARnow() ? '\u0625\u0644\u063a\u0627\u0621' : 'Cancel'), '#21262d'));
        const g = id => document.getElementById(id);
        g('scNdNo').onclick = () => d.remove();
        g('scNdGo').onclick = () => {
            let nm = (g('scNdName').value || '').trim().replace(/[\\/:*?"<>|]/g, '_'); if (!nm) { g('scNdName').style.borderColor = '#f85149'; return; }
            const s = D().store(); if (s.list[nm]) nm = uniq(nm);
            const z = g('scNdZone').value; d.remove();
            // v262 (Main 18:22, Mando's rule): leaving a drawing with unsaved work offers Save / Don't save / Cancel.
            // The old text said the open drawing "is saved first" but newBoard() replaced it without saving, and the line was lost.
            const go = () => {
                if (z && window.COORD_SYSTEMS && COORD_SYSTEMS.has(z)) activeCoordSys = z;
                D().newBoard(nm); addOpen(nm);
                try { SC_hideHome && SC_hideHome(); } catch (_) {}
                toast('NEW drawing: ' + nm + ' (zone ' + activeCoordSys + ', meters)', 3500);
            };
            if (window.SC_dirty && entities.length && window.SC_askSave) window.SC_askSave(go, null); else go();
        };
    };
    // ---------- OPEN ----------
    window.SC_openDrawingDlg = function () {
        hook();
        const s = D().store(), names = Object.keys(s.list).sort((a, b) => (s.list[b].updatedAt || 0) - (s.list[a].updatedAt || 0));
        const rows = names.length ? names.map(n => { const e = s.list[n], c = (n === s.current) ? (entities.length) : (e.big ? e.items : (e.entities || []).length), t = e.updatedAt ? new Date(e.updatedAt).toISOString().slice(0, 16).replace('T', ' ') : ''; return '<button class="scOdRow" data-n="' + esc(n) + '" style="display:block;width:100%;text-align:left;min-height:50px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;padding:6px 10px;">' + (n === s.current ? '\u25CF ' : '') + esc(n) + '<br><span style="font-size:11px;color:#8b949e;">' + window.SC_nItems(c) + ' - ' + t + '</span></button>'; }).join('') : '<div style="color:#8b949e;margin-top:8px;">' + window.SC_one('\u0644\u0627 \u062a\u0648\u062c\u062f \u0631\u0633\u0648\u0645\u0627\u062a \u0645\u062d\u0641\u0648\u0638\u0629 \u0628\u0639\u062f.', 'No saved drawings yet.') + '</div>';
        const d = overlay('scOpenDwg', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('OPEN', 'فتح') + '</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">' + BI('Recent drawings', 'الرسومات الأخيرة') + '</div>' + rows + BTN('scOdDev', BI('From device', 'من الجهاز'), '#1f6feb') + BTN('scOdNo', BI('Cancel', 'إلغاء'), '#21262d'));
        d.querySelectorAll('.scOdRow').forEach(b => b.onclick = () => { const n = b.getAttribute('data-n'); d.remove(); if (n === cur()) { toast(window.SC_one('\u0645\u0641\u062a\u0648\u062d \u0628\u0627\u0644\u0641\u0639\u0644: ' + n, 'Already open: ' + n), 2500); return; } if (cur() && entities.length) D().saveCurrent(cur()); D().openDrawing(n); addOpen(n); try { SC_hideHome && SC_hideHome(); } catch (_) {} toast(window.SC_one('\u062a\u0645 \u0627\u0644\u0641\u062a\u062d: ' + n + ' (' + window.SC_nItems(entities.length) + ')', 'OPENED: ' + n + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')'), 3000); });
        document.getElementById('scOdNo').onclick = () => d.remove();
        document.getElementById('scOdDev').onclick = () => { try { if (window.SC_openFile) window.SC_openFile(); else { cmdPrompt.innerText = window.SC_one('فشل الفتح: منتقي الملفات غير متاح', 'OPEN FAILED: the file picker is not available'); } } catch (e) { try { cmdPrompt.innerText = 'OPEN FAILED: ' + ((e && e.message) || e); } catch (_) {} } d.remove(); }; // v3498: picker first, dialog second, and a failure is never silent
    };
    // ---------- DRAWINGS (switch / close) ----------
    window.SC_drawingsList = function () {
        hook();
        const a = prune(), s = D().store();
        const rows = a.map(n => '<div style="display:flex;gap:6px;margin-top:6px;"><button class="scDwSw" data-n="' + esc(n) + '" style="flex:1;text-align:left;min-height:48px;border-radius:10px;border:1px solid ' + (n === s.current ? '#238636' : '#30363d') + ';background:#21262d;color:#e6edf3;font-size:14px;padding:4px 10px;">' + (n === s.current ? '\u25CF ' : '') + esc(n) + '<br><span style="font-size:11px;color:#8b949e;">' + window.SC_nItems(n === s.current && entities.length ? entities.length : ((s.list[n] || {}).big ? (s.list[n].items || 0) : ((s.list[n] || {}).entities || []).length)) + '</span></button><button class="scDwCl" data-n="' + esc(n) + '" style="width:48px;border-radius:10px;border:1px solid #b62324;background:#21262d;color:#f85149;font-size:18px;">\u2715</button></div>').join('');
        const d = overlay('scDwList', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('DRAWINGS (' + a.length + ')', 'الرسومات (' + a.length + ')') + '</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">' + BI('Tap to switch. \u2715 saves and closes that drawing.', 'اضغط للتبديل. \u2715 يحفظ ويغلق الرسم.') + '</div>' + (rows || '<div style="color:#8b949e;margin-top:8px;">' + window.SC_one('\u0644\u0627 \u0634\u064a\u0621 \u0645\u0641\u062a\u0648\u062d.', 'None open.') + '</div>') + BTN('scDwNew', BI('New', 'جديد'), '#238636') + BTN('scDwOpen', BI('Open', 'فتح'), '#1f6feb') + BTN('scDwX', BI('Close list', 'إغلاق'), '#21262d'));
        d.querySelectorAll('.scDwSw').forEach(b => b.onclick = () => { const n = b.getAttribute('data-n'); d.remove(); if (n === cur()) return; D().openDrawing(n); toast(window.SC_one('\u062a\u0645 \u0627\u0644\u062a\u0628\u062f\u064a\u0644 \u0625\u0644\u0649 ' + n + ' (' + window.SC_nItems(entities.length) + ')', 'SWITCHED to ' + n + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')'), 3000); });
        d.querySelectorAll('.scDwCl').forEach(b => b.onclick = () => {
            const n = b.getAttribute('data-n'), isCur = n === cur();
            /* v4173 (owner 1 Jan 17:36): the window's own line says "\u2715 saves and closes that drawing". Closing the
               current drawing with unsaved work used to drop the work: the card went to 0 items and the line never came
               back. The work is written into that named drawing first; if the write does not land, nothing closes. */
            if (isCur && window.SC_dirty) {
                let _okSave = false;
                try { D().saveCurrent(n); _okSave = (window.SC_saveOK !== false); } catch (e) { _okSave = false; }
                let _cnt = -1;
                try { const _st0 = D().store(), _rc = _st0 && _st0.list && _st0.list[n]; _cnt = _rc ? (_rc.big ? (_rc.items || 0) : ((_rc.entities || []).length)) : -1; } catch (e) { }
                if (!_okSave || _cnt !== entities.length) {
                    if (window.SC_toast) window.SC_toast(window.SC_one('\u0644\u0645 \u064a\u062a\u0645 \u0627\u0644\u062d\u0641\u0638: ' + n + ' - \u0627\u0644\u0631\u0633\u0645 \u0645\u0627 \u0632\u0627\u0644 \u0645\u0641\u062a\u0648\u062d\u064b\u0627. \u0648\u0641\u0651\u0631 \u0645\u0633\u0627\u062d\u0629 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u0623\u0648 \u0627\u0633\u062a\u062e\u062f\u0645 \u062d\u0641\u0638 \u0628\u0627\u0633\u0645.', 'Not saved: ' + n + ' - the drawing stays open. Free device space or use Save As.'), 9000);
                    return;
                }
            }
            putOpen(openList().filter(x => x !== n));
            const rest = openList().filter(x => D().store().list[x]);
            d.remove();
            if (isCur) { if (rest.length) { D().openDrawing(rest[rest.length - 1]); toast(window.SC_one('\u062a\u0645 \u0625\u063a\u0644\u0627\u0642 ' + n + ' (\u0645\u062d\u0641\u0648\u0638). \u0627\u0644\u0622\u0646: ' + rest[rest.length - 1], 'CLOSED ' + n + ' (saved). Now: ' + rest[rest.length - 1]), 3500); } else { const s2 = D().store(); s2.current = null; D().saveStore(s2); entities = []; idTags = []; selectedIndices.clear(); try { render(); } catch (_) {} try { SC_showHome && SC_showHome(); } catch (_) {} } }
            else toast(window.SC_one('\u062a\u0645 \u0625\u063a\u0644\u0627\u0642 ' + n + ' (\u064a\u0628\u0642\u0649 \u0645\u062d\u0641\u0648\u0638\u064b\u0627 \u0641\u064a \u0641\u062a\u062d > \u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a \u0627\u0644\u0623\u062e\u064a\u0631\u0629)', 'CLOSED ' + n + ' (it stays saved in Open > recent)'), 3500);
            if (rest.length || !isCur) setTimeout(window.SC_drawingsList, 50);
        });
        document.getElementById('scDwNew').onclick = () => { d.remove(); window.SC_newDrawing(); };
        document.getElementById('scDwOpen').onclick = () => { d.remove(); window.SC_openDrawingDlg(); };
        document.getElementById('scDwX').onclick = () => d.remove();
    };
})();

// ===== js/selftest.js =====
// SurveyCAD Pro - SELF-TEST (v90). Starts every board command from the command tree and reports a green / red table.
// GREEN = the command responded (tool armed, dialog opened, prompt changed or data changed) with no error.
// YELLOW = no visible response (possible stub). RED = it threw an error. SKIP = has a side effect (file, delete, new project).
// This proves a command STARTS. Formulas and numbers are proven by the separate hard-number tests.
(function () {
    const SKIP = /New Project|Android App|Delete Item|Undo|Redo|Save Project|Open File|Import|Export|Toggle Labels|Interface:|Pan \/ Move/;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    function overlays() {
        return [...document.querySelectorAll('.sc-hm-dlg,#scLblDlg,#scSaveAsDlg,#scNewDwg,#scOpenDwg,#scDwList,#scImpOpts,.sc-modal,#universalModal')]
            .filter(e => e.id !== 'scSelfTest' && (getComputedStyle(e).display !== 'none' && e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none')).length;
    }
    function reset() {
        try { if (typeof cancelCommand === 'function') cancelCommand(); } catch (e) {}
        document.querySelectorAll('#scSaveAsDlg,#scNewDwg,#scOpenDwg,#scDwList,.sc-hm-dlg,#scLblDlg,#scImpOpts').forEach(e => e.remove());
        const m = document.getElementById('universalModal'); if (m) m.style.display = 'none';
        try { window.SC_hideQuickMenu && window.SC_hideQuickMenu(); } catch (e) {}
    }
    function leaves(nodes, path, out) {
        nodes.forEach(n => {
            if (n.kind === 'folder') leaves(n.children || [], path.concat(n.title), out);
            else if (n.kind === 'cmd') out.push({ path: path.join(' > '), node: n });
        });
        return out;
    }
    window.SC_selfTestRun = async function (onRow) {
        const list = leaves(window.SC_cmdTree ? window.SC_cmdTree() : [], [], []);
        const errs = []; const onErr = e => errs.push(e.message || String(e));
        window.addEventListener('error', onErr);
        const rows = [];
        const keep = JSON.stringify(entities);
        for (const it of list) {
            const t = it.node.title; let res;
            if (SKIP.test(t)) res = { s: 'SKIP', why: 'side effect (file / delete / new)' };
            else {
                reset(); await sleep(60);
                const before = { tool: activeTool, ov: overlays(), pr: (window.cmdPrompt && cmdPrompt.innerText) || '', n: entities.length };
                const e0 = errs.length; let thrown = null;
                try { const r = it.node.run(); if (r && r.then) await r.catch(e => { thrown = e; }); } catch (e) { thrown = e; }
                await sleep(260);
                const after = { tool: activeTool, ov: overlays(), pr: (window.cmdPrompt && cmdPrompt.innerText) || '', n: entities.length };
                const changed = before.tool !== after.tool || after.ov > before.ov || before.pr !== after.pr || before.n !== after.n;
                if (thrown || errs.length > e0) res = { s: 'RED', why: String(thrown ? (thrown.message || thrown) : errs[errs.length - 1]) };
                else if (changed) res = { s: 'GREEN', why: before.tool !== after.tool ? 'tool ' + after.tool : after.ov > before.ov ? 'dialog opened' : 'prompt / data changed' };
                else res = { s: 'YELLOW', why: 'no visible response' };
            }
            const row = Object.assign({ path: it.path, title: t }, res); rows.push(row); if (onRow) onRow(row);
        }
        reset(); window.removeEventListener('error', onErr);
        try { entities.length = 0; JSON.parse(keep).forEach(x => entities.push(x)); render(); } catch (e) {}
        return rows;
    };
    function showPanel() {
        if (window.SC_closeDrawer) window.SC_closeDrawer();
        let p = document.getElementById('scSelfTest'); if (p) p.remove();
        p = document.createElement('div'); p.id = 'scSelfTest';
        p.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:#0d1117;color:#e6edf3;font:12px sans-serif;overflow:auto;padding:8px;';
        p.innerHTML = '<div style="display:flex;gap:8px;align-items:center;position:sticky;top:0;background:#0d1117;padding:4px 0;"><b style="flex:1">Self-Test</b><span id="scStSum"></span><button id="scStX" style="min-height:34px;padding:0 12px;">Close</button></div><table id="scStT" style="width:100%;border-collapse:collapse;"></table>';
        document.body.appendChild(p);
        p.querySelector('#scStX').onclick = () => { reset(); p.remove(); };
        const T = p.querySelector('#scStT'); const col = { GREEN: '#2ea043', YELLOW: '#d29922', RED: '#f85149', SKIP: '#8b949e' };
        const cnt = { GREEN: 0, YELLOW: 0, RED: 0, SKIP: 0 };
        window.SC_selfTestRun(r => {
            cnt[r.s]++; p.querySelector('#scStSum').innerText = 'G ' + cnt.GREEN + ' / Y ' + cnt.YELLOW + ' / R ' + cnt.RED + ' / skip ' + cnt.SKIP;
            const tr = document.createElement('tr'); tr.style.borderBottom = '1px solid #21262d';
            tr.innerHTML = '<td style="padding:4px;color:#8b949e">' + r.path + '</td><td style="padding:4px">' + r.title + '</td><td style="padding:4px;color:' + col[r.s] + ';font-weight:bold">' + r.s + '</td><td style="padding:4px;color:#8b949e">' + r.why + '</td>';
            T.appendChild(tr);
        }).then(rows => { window.SC_selfLast = new Date().toLocaleTimeString() + ' G' + cnt.GREEN + ' Y' + cnt.YELLOW + ' R' + cnt.RED; window.SC_selfRows = rows; });
    }
    document.addEventListener('click', e => { if (e.target && e.target.id === 'scSelfRun') showPanel(); });
})();

// ===== js/bigperf.js =====
// SurveyCAD Pro - v98 big-drawing speed layer (loaded last).
// For drawings over 3000 items, render() calls are coalesced: any number of render() calls inside one frame
// produce ONE redraw on the next animation frame (a tap used to trigger 3+ full redraws). Small drawings are untouched.
(function () {
    const base = window.render;
    if (typeof base !== 'function') return;
    let pending = false, inside = false;
    /* v4076: a caller asking for a real frame must get one - the command blit and the sliced paint inside base() step
       aside (see js/b1.js). Without this «إعادة رسم» returned the cached picture while a command was armed. */
    window.SC_renderNow = function () { pending = false; inside = true; window.__scNoBlit = 1; try { return base.apply(this, arguments); } finally { inside = false; window.__scNoBlit = 0; } };
    /* v3491: a pan only translates the picture. The frame that was drawn last is kept, and a render that changes nothing
       but the view offsets is that frame moved by one drawImage, instead of drawing every entity again. Anything else
       (a crosshair, a step point, a grip drag, a new or changed entity) changes the signature and gets a full frame.
       The full frame is rebuilt 200 ms after the last move, so the settled picture is always a real render. */
    const _snap = document.createElement('canvas');
    let _snapSig = null, _snapX = 0, _snapY = 0, _snapS = 0, _settleT = null, _snapTimer = null, _lastFullSig = null;
    const _sig = function () {
        try {
            /* the crosshair is not part of the picture during a pan (it is drawn only for a draw tool with a step point),
               so it is part of the signature only when a step is actually armed. */
            return scale + '|' + entities.length + '|' + selectedIndices.size + '|' + stepPoints.length + '|' + activeTool + '|' +
                (stepPoints.length && cursorWorld ? (cursorWorld.e + ',' + cursorWorld.n) : '') + '|' + idTags.length + '|' +
                (window.SC_gripDragActive ? 1 : 0) + '|' + layers.size;
        } catch (e) { return null; }
    };
    const _takeSnap = function () {
        try {
            if (_snap.width !== canvas.width || _snap.height !== canvas.height) { _snap.width = canvas.width; _snap.height = canvas.height; }
            _snap.getContext('2d').drawImage(canvas, 0, 0);
            _snapSig = _sig(); _snapX = offsetX; _snapY = offsetY; _snapS = scale;
            window.__scSnapEnts = entities.slice();
        } catch (e) { _snapSig = null; }
    };
    /* v3491: an entity that was just added does not need the whole board redrawn. The frame already on screen is
       correct, so the new entities are drawn on top of it (and on top of the cached frame, so a later pan is still
       right). Types that carry labels or hatch fills fall back to a full frame, and so does anything that is not a
       pure append (a delete, an edit, a zoom). */
    const _appendOnly = function () {
        try {
            const prev = window.__scSnapEnts;
            if (!prev || !prev.length) return null;
            if (entities.length <= prev.length) return null;
            for (let i = 0; i < prev.length; i++) if (entities[i] !== prev[i]) return null; // not a pure append
            for (let i = prev.length; i < entities.length; i++) {
                const e = entities[i];
                if (!e) return null;
                if (e.type === 'text' || e.type === 'leader' || e.hatch) return null;
            }
            return entities.slice(prev.length);
        } catch (_) { return null; }
    };
    const _drawNew = function (c, list) {
        const w2 = width / 2, h2 = height / 2, vcE = viewCenterE(), vcN = viewCenterN(), sc = scale;
        const sx = e => w2 + (e - vcE) * sc, sy = n => h2 - (n - vcN) * sc;
        list.forEach(ent => {
            const lay = layers.get(ent.layer) || { color: '#58a6ff', visible: true };
            if (lay.visible === false) return;
            const col = ent.color || lay.color;
            let lw = SC_LW(ent.dw ? 1 : 1.8);
            if (window.SC_lwt) lw = Math.min(8, Math.max(1, (ent.lw || 0.25) * 4));
            c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw;
            c.setLineDash([]);
            if (ent.type === 'point') {
                const px = sx(ent.e), py = sy(ent.n);
                if (window.drawPointSymbol) window.drawPointSymbol(px, py, col);
                else { c.beginPath(); c.arc(px, py, 3, 0, Math.PI * 2); c.fill(); }
            } else if (ent.type === 'line') {
                c.beginPath(); c.moveTo(sx(ent.p1.e), sy(ent.p1.n)); c.lineTo(sx(ent.p2.e), sy(ent.p2.n)); c.stroke();
            } else if (ent.type === 'pline' || ent.type === 'rect') {
                if (!ent.pts || ent.pts.length < 2) return;
                c.beginPath();
                ent.pts.forEach((q, i) => { const x = sx(q.e), y = sy(q.n); if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
                if (ent.closed) c.closePath();
                c.stroke();
            } else if (ent.type === 'circle' || ent.type === 'arc') {
                if (!ent.center || !(ent.radius > 0)) return;
                c.beginPath();
                if (ent.type === 'circle') c.arc(sx(ent.center.e), sy(ent.center.n), ent.radius * sc, 0, Math.PI * 2);
                else c.arc(sx(ent.center.e), sy(ent.center.n), ent.radius * sc, ent.startAngle, ent.endAngle, ent.ccw);
                c.stroke();
            }
        });
    };
    /* v4051 (Main 16:26): a view change from a command (fit, wheel) is previewed INSIDE the canvas: the cached frame
       __scOffCv - the same picture the pan gesture blits - is copied scaled and moved to the new view, so the canvas itself
       shows the change on the next frame and the compositor is never asked to scale anything. The real frame is built once,
       delayMs after the last movement, from the same code as before, and replaces the preview: the final picture is
       identical. Returns false - and the caller renders immediately as it always did - when there is no cached frame that
       matches the view being left. */
    let _zblT = null;
    window.SC_zoomBlit = function (oldS, oldOX, oldOY, delayMs) {
        try {
            if (!(oldS > 0) || !(scale > 0) || scale === oldS) return false;
            if (window.__scOffStale && window._scRecache) { try { window._scRecache(); } catch (_) { } }   /* v4127: refresh first */
            const o = window.__scOffCv;
            if (!o || !o.width) return false;
            let pv = window.__scPrev;
            const _same = !!(pv && pv.cv === o && window.__scOffS === pv.s && window.__scOffX === pv.ox && window.__scOffY === pv.oy);
            if (!_same) {
                if (Math.abs((window.__scOffS || 0) - oldS) > 1e-9 * Math.max(1, oldS)
                    || Math.abs((window.__scOffX || 0) - oldOX) > 0.01 || Math.abs((window.__scOffY || 0) - oldOY) > 0.01) return false;
                pv = window.__scPrev = { cv: o, s: oldS, ox: oldOX, oy: oldOY };
            }
            const d = window.SC_dpr || 1, k = scale / pv.s;
            const dx = (offsetX - pv.ox * k) * d, dy = (offsetY - pv.oy * k) * d;
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(o, dx, dy, o.width * k, o.height * k);
            ctx.restore();
            window.__zoomVis = (window.__zoomVis || 0) + 1;
            if (_zblT) clearTimeout(_zblT);
            _zblT = setTimeout(function () {
                _zblT = null;
                window.__scPrev = null;
                /* v4051: this frame is the SETTLED one. Without this the frame would be drawn at the coarse motion LOD and
                   b1's 400 ms settle hook would arm a second full frame 430 ms later - two long tasks for one wheel step.
                   The motion window is closed here and any armed settle frame is dropped, so exactly one frame runs. */
                try { window.__scMotionAt = 0; if (window.__scSettleTimer) { clearTimeout(window.__scSettleTimer); window.__scSettleTimer = 0; } } catch (_) { }
                /* v4052: the frame goes through the app's own render path, so the picture cache (__scOffCv and the view it was
                   drawn at) is refreshed exactly as it is after any other frame. Without that the cache kept the picture from
                   before the preview, and the NEXT fit/wheel found it stale and fell back to a full frame inside the click. */
                try {
                    if (typeof render === 'function') render();
                    else { window.SC_renderNow ? window.SC_renderNow() : base(); try { _scRecache(); } catch (_) { } }
                } catch (_) { }
            }, (delayMs > 0 ? delayMs : 100));
            return true;
        } catch (_) { return false; }
    };
    /* v3493: pinch-zoom preview. The mapping from the old view to the new one is an affine scale about the canvas centre
       plus a translation, which is exactly what a CSS transform does, so the compositor shows the zoom immediately.
       A real frame is rebuilt 200 ms after the last move. */
    let _zoomT = null;
    window.SC_zoomVisual = function (oldS, oldOX, oldOY, delayMs) {
        try {
            if (!(oldS > 0) || !(scale > 0) || scale === oldS) return false;
            const dpr = window.SC_dpr || 1;
            const vcOe = (width / 2 - oldOX) / oldS, vcOn = (oldOY - height / 2) / oldS;
            const vcNe = (width / 2 - offsetX) / scale, vcNn = (offsetY - height / 2) / scale;
            const k = scale / oldS;
            const tx = (vcOe - vcNe) * scale, ty = -(vcOn - vcNn) * scale;
            if (window.__scOrigTf === undefined) window.__scOrigTf = canvas.style.transform || '';
            canvas.style.transformOrigin = '50% 50%';
            canvas.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + k.toFixed(6) + ')';
            window.__zoomVis = (window.__zoomVis || 0) + 1;
            if (_zoomT) clearTimeout(_zoomT);
            _zoomT = setTimeout(function () {
                _zoomT = null;
                canvas.style.transform = window.__scOrigTf || ''; window.__scOrigTf = undefined;
                try { window.SC_renderNow ? window.SC_renderNow() : base(); } catch (_) { }
            }, (delayMs > 0 ? delayMs : 200));
            return true;
        } catch (_) { return false; }
    };
    /* v3494: a command that changed one or two entities does not need the whole board rasterised. The rectangle those
       entities covered is cleared and the SAME render runs again under a clip to that rectangle: everything inside is
       drawn by the same code in the same order (so the pixels are identical), and everything outside is skipped by the
       rasteriser. No drawing function is duplicated. */
    const _bbOfE = e => { try { return window.SC_bbOf ? SC_bbOf(e) : null; } catch (_) { return null; } };
    const _scrRect = (bb) => { if (!bb) return null; const a = worldToScreen(bb.x0, bb.y0), b = worldToScreen(bb.x1, bb.y1);
        return { x0: Math.min(a.x, b.x) - 20, y0: Math.min(a.y, b.y) - 20, x1: Math.max(a.x, b.x) + 20, y1: Math.max(a.y, b.y) + 20 }; };
    const _smallDiff = function () {
        /* v4075 (Main 07:53, D6 measured with the app's own move tool on 51,807 items): the rectangle repair does not
           reproduce a full frame. After a real move the repaired frame held 356,424 lit bytes against 387,013 for the
           same board after «إعادة رسم»; with the repair rect corrected to world coordinates the count matched but the
           pixels still differed (1fd336ea vs 3d3dc4a4), because a stroke that crosses the clip edge is only redrawn
           inside it. A frame the user sees after an edit must be the same picture a redraw gives, so an edit now draws a
           full frame. The append path (new items drawn over a frame that is already correct) and the pan/zoom transform
           paths are untouched - the real line tool measured identical before and after this change (a04b3d9e both). */
        return null;
        try { const rr = window.__scDmgRestore; if (rr && rr.length) { window.__scDmgRestore = null; return rr; } } catch (_) { }
        const prev = window.__scSnapEnts;
        if (!prev || !prev.length) return null;
        const out = [];
        if (entities.length === prev.length) {
            for (let i = 0; i < entities.length; i++) if (entities[i] !== prev[i]) { out.push([prev[i], entities[i]]); if (out.length > 2000) return null; }
            if (!out.length) { const rec = window.__scDmg; if (rec && rec.length) return rec.map(x => [x.before, entities[x.idx]]); return null; }
            return out;
        }
        if (entities.length < prev.length) {
            /* v4073 (Main 07:45, measured): a delete was repaired inside the removed item's own rectangle, and the frame
               that came out was not the board - 373,951 lit bytes against 386,290 for the same 51,806 items, and the true
               full frame of that state was 386,290 (3f955262). A frame that adds or removes items changes the whole
               composition, so it is drawn in full; the rectangle repair stays for in-place edits of one or two items. */
            return null;
        }
        return null;
    };
    const _clipRedraw = function (rect) {
        try {
            if (!rect) return false;
            const dpr = window.SC_dpr || 1;
            const cw = canvas.width / dpr, ch = canvas.height / dpr;
            const x0 = Math.max(0, Math.floor(rect.x0)), y0 = Math.max(0, Math.floor(rect.y0));
            const x1 = Math.min(cw, Math.ceil(rect.x1)), y1 = Math.min(ch, Math.ceil(rect.y1));
            if (!(x1 > x0 && y1 > y0)) return false;
            if ((x1 - x0) * (y1 - y0) > cw * ch * 0.6) return false; // almost the whole screen: a normal frame is simpler
            ctx.save();
            ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
            ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
            const _r0 = x0 - 20, _n0 = y0 - 20, _r1 = x1 + 20, _n1 = y1 + 20;
            const _sx = worldToScreen(_r0, _n1), _sx2 = worldToScreen(_r1, _n0);
            /* v4074 (Main 07:53, D6 measured with the app's own move tool): the repair rect was built by feeding SCREEN
               coordinates into worldToScreen and the draw loop compares __scClipRect against each entity's WORLD box
               (js/b1.js bbOf), so the rect it produced did not describe the cleared area and items inside it were skipped -
               measured after a real move: the instant frame held 356,424 lit bytes against 387,013 for the same board after
               «إعادة رسم». The rect is now the world rectangle of the cleared screen area, from screenToWorld. */
            let _wr0, _wr1;
            try { _wr0 = screenToWorld(x0, y0); _wr1 = screenToWorld(x1, y1); } catch (_) { _wr0 = null; }
            window.__scClipRect = _wr0
                ? { x0: Math.min(_wr0.e, _wr1.e), y0: Math.min(_wr0.n, _wr1.n), x1: Math.max(_wr0.e, _wr1.e), y1: Math.max(_wr0.n, _wr1.n) }
                : { x0: Math.min(_sx.x, _sx2.x), y0: Math.min(_sx.y, _sx2.y), x1: Math.max(_sx.x, _sx2.x), y1: Math.max(_sx.y, _sx2.y) };
            try { base(); } finally { window.__scClipRect = null; }
            ctx.restore();
            window.__clipN = (window.__clipN || 0) + 1;
            try { window.__scSnapEnts = entities.slice(); } catch (_) { }
            return true;
        } catch (_) { try { ctx.restore(); } catch (_) { } return false; }
    };
    /* v4089 (Main 08:25, D3 measured: a selected item's blue grip stayed on the canvas through ERASE, undo, «إعادة رسم» and
       a direct full render). render() draws the new frame OVER the canvas without clearing it (js/b1.js v3827 says so), and
       the grip overlay is drawn on top of base() - so anything drawn by an overlay outlives the frame that drew it. A real
       full frame now clears first, which is what "full frame" has to mean: the picture is exactly the board plus the
       overlays of this frame. */
    const _clearCanvas = function () {
        /* v4127 (Main 19:28): the frame paints an opaque background over the whole canvas through drawGrid(), so this extra
           clear only leaves the canvas empty for the length of the frame. Skipped to test the seven gate hashes without it. */
        if (!window.__scKeepClear) return;
        /* v4111 (Main 10:46, measured): during a live pinch this clear ran in a task of its own and the frame that was
           meant to follow it landed on the next one - the canvas read back empty on 16 of 110 sampled frames. base()
           already clears through drawGrid(), so the extra clear is skipped while a pinch is live; the settled frame
           still clears exactly as before. */
        if (window.__scPinchStretch) return;
        try { const _g = window.__scGesture; window.__scGesture = 0; try { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); } finally { window.__scGesture = _g; } } catch (_) { }
    };
    const wrapped = function () {
        /* v4056 (Main 18:24): while a file is being built, nothing on the board can be seen except the last frame the build
           will draw, so no frame is drawn at all - not by the chunk hook, not by a timer, not by a UI tick. The flag is set
           and cleared around the build in importDb. */
        if (window.__scBuilding) return;
        /* v4072 (Main 07:32, defect 3, measured): undo/redo after a delete restored the count but the item was not on the
           screen - the undo frame measured 350,694 ink bytes against 386,290 for the same board, and only «إعادة رسم» put
           it back. An undo/redo changes the whole list, so it must repaint the whole frame in the same press: the append,
           clipped-repair and translated-snapshot shortcuts are skipped for that one frame and the frame is drawn exactly as
           the else-branch below draws it, with the same snapshot bookkeeping so the next frame is still correct. */
        if (window.__scForceFull) {
            window.__scForceFull = 0;
            inside = true;
            try {
                if (canvas.style.transform) { canvas.style.transform = window.__scOrigTf || ''; window.__scOrigTf = undefined; }
                window.__scNoBlit = 1;
                _clearCanvas();
                try { base(); } finally { window.__scNoBlit = 0; }
                try { window.__scSnapEnts = entities.slice(); } catch (_) { }
                _lastFullSig = _sig();
                if (_snapTimer) clearTimeout(_snapTimer);
                _snapTimer = setTimeout(function () { _snapTimer = null; _takeSnap(); }, 0);
            } catch (e) { try { console.error(e); } catch (_) { } } finally { inside = false; }
            return;
        }
        if (inside || !(typeof entities !== 'undefined' && entities.length > 3000)) {
            /* v4084: a commit frame must not be served by a cached picture either - see js/b1.js (the tap sets __scNoBlit). */
            try { return base.apply(this, arguments); } finally { window.__scNoBlit = 0; }
        }
        /* v4079 (Main 07:58, D5 measured): a frame requested while one was already queued was DROPPED, so the frame that
           showed a just-committed line never ran - the count was 51,808 and the picture was still the one from before the
           commit (5eca5e75 both runs), until «إعادة رسم» drew it (a04b3d9e). The request is now remembered and the queued
           frame draws once more when it is done, so a change can never be left unpainted. */
        if (pending) { window.__scRenderAgain = 1; return; }
        pending = true;
        requestAnimationFrame(() => {
            if (!pending) return; pending = false; inside = true;
            try {
                const _new = _appendOnly();
                if (_new && _new.length && window.__scOffT !== 1) {
                    /* append: draw the new entities over the frame that is already correct, then over the cached frame */
                    try {
                        _drawNew(ctx, _new);
                        if (_snap.getContext) _drawNew(_snap.getContext('2d'), _new);
                        window.__scSnapEnts = entities.slice();
                        _snapSig = _sig();
                        window.__blitN = (window.__blitN || 0) + 1;
                        window.__overlayN = (window.__overlayN || 0) + 1;
                        inside = false;
                        return;
                    } catch (_) { }
                }
                const _sd = _smallDiff();
                if (_sd && _sd.length && window.__scOffT !== 1) {
                    let big = null;
                    _sd.forEach(([o, n]) => { const a = o ? _scrRect(_bbOfE(o)) : null, b = n ? _scrRect(_bbOfE(n)) : null;
                        [a, b].forEach(r => { if (!r) return; big = big ? { x0: Math.min(big.x0, r.x0), y0: Math.min(big.y0, r.y0), x1: Math.max(big.x1, r.x1), y1: Math.max(big.y1, r.y1) } : r; }); });
                    if (_clipRedraw(big)) { inside = false; return; }
                }
                const sg = _sig();
                if (_snapSig && sg && sg === _snapSig && _snapS === scale && (offsetX !== _snapX || offsetY !== _snapY) && !window.SC_gripDragActive) {
                    /* v3491: the picture is only translated, so the canvas element itself is moved by the compositor
                       (a CSS transform costs no drawing at all). The full frame is rebuilt 200 ms after the last move
                       and the transform is cleared with it, so the settled picture is a real render at the real view. */
                    const dpr = window.SC_dpr || 1;
                    if (window.__scOrigTf === undefined) window.__scOrigTf = canvas.style.transform || '';
                    canvas.style.transform = 'translate(' + Math.round((offsetX - _snapX)) + 'px,' + Math.round((offsetY - _snapY)) + 'px)';
                    window.__blitN = (window.__blitN || 0) + 1;
                    if (_settleT) clearTimeout(_settleT);
                    _settleT = setTimeout(function () { _settleT = null; canvas.style.transform = window.__scOrigTf || ''; window.__scOrigTf = undefined; try { base(); } catch (e) { } _takeSnap(); }, 200);
                } else {
                    if (canvas.style.transform) { canvas.style.transform = window.__scOrigTf || ''; window.__scOrigTf = undefined; }
                    window.__fullN = (window.__fullN || 0) + 1;
                    _clearCanvas();   /* v4089: a full frame is a full frame - no overlay from an earlier frame can survive it */
                    window.__fullWhy = !_snapSig ? 'nosnap' : (sg !== _snapSig ? 'sig' : (_snapS !== scale ? 'scale' : 'off'));
                    if (sg && _snapSig && sg !== _snapSig) { window.__sigA = sg; window.__sigB = _snapSig; }
                    base();
                    try { window.__scSnapEnts = entities.slice(); } catch (_) { }
                    /* v3492: the copy of the finished frame is off the command's critical path. It is prepared 120 ms
                       later; a pan that starts before it is ready simply takes the full-frame path. */
                    /* v3752 (Main 23 Dec 01:46, 'a 188 ms frame you can see'): the copy of the finished frame waited 450 ms,
                       and every full frame pushed that 450 ms out again. So while the signature was stale (measured: a pan
                       straight after the import settled, sigA 51807 vs sigB 35702) the pan drew EVERY frame in full - 49 full
                       renders and 29 frames over 40 ms (max 180.7) in one 4 s pan, where a settled pan does 1 full frame and
                       130 blits. When the same signature repeats, the picture is standing still and the copy is armed at once
                       (it runs after the frame, so it is still off the command's path); a picture that really changes every
                       frame (pinch zoom, grip drag) keeps the 450 ms delay and pays no extra copy. */
                    const _sameSig = (sg && sg === _lastFullSig);
                    _lastFullSig = sg;
                    if (_snapTimer) clearTimeout(_snapTimer);
                    _snapTimer = setTimeout(function () { _snapTimer = null; _takeSnap(); }, _sameSig ? 0 : 450);
                }
            } catch (e) { console.error(e); } finally { inside = false; window.__scNoBlit = 0; }
            if (window.__scRenderAgain) { window.__scRenderAgain = 0; try { wrapped(); } catch (_) { } }
        });
    };
    try { render = wrapped; } catch (_) {}
    window.render = wrapped;
})();

// ===== js/landxmlin.js =====
// SurveyCAD Pro - LandXML IMPORT (v105). LandXML 1.x: CgPoints, Surfaces points, CoordGeom Line/Curve (as lines/arcs-by-3pts is not attempted: curves become 2-point chords).
// LandXML order is NORTHING EASTING [ELEVATION]. Values are taken as grid meters of the current zone (no unit conversion unless Imperial is declared).
(function () {
    const un = s => String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    const attr = (tag, k) => { const m = new RegExp('\\b' + k + '\\s*=\\s*"([^"]*)"', 'i').exec(tag); return m ? un(m[1]) : ''; };
    // v280 fix: some exporters write the decimal comma ("3394639,42776972 5580312,09152585 184,95").
    // A comma is a decimal separator only when the text has no dot and no single token holds more than one
    // comma; every other case keeps the old rule where commas separate values.
    const nums = s => {
        const str = String(s || '').trim();
        if (!str) return [];
        const toks = str.split(/\s+/).filter(Boolean);
        const decComma = !/\./.test(str) && toks.some(t => t.indexOf(',') >= 0) && toks.every(t => (t.match(/,/g) || []).length <= 1);
        const parts = decComma ? toks.map(t => t.replace(',', '.')) : str.split(/[\s,]+/);
        return parts.map(parseFloat).filter(x => !isNaN(x));
    };
    window.SC_parseLandXML = function (raw) {
        const out = [];
        let f = 1;
        if (/<Imperial\b/i.test(raw)) f = /linearUnit="USSurveyFoot"/i.test(raw) ? 1200 / 3937 : 0.3048;
        const PT = {}; // CgPoint name -> {e,n} so a Line/Curve Start/End can name its point instead of repeating it
        const addPt = (id, v, code) => {
            if (v.length < 2) return null;
            const p = { type: 'point', id: id || ('P' + (out.length + 1)), e: v[1] * f, n: v[0] * f, z: (v[2] || 0) * f, code: code || '', layer: 'POINTS' };
            out.push(p); return p;
        };
        let m;
        const cg = /<CgPoint\b([^>]*)>([^<]*)<\/CgPoint>/gi;
        while ((m = cg.exec(raw)) !== null) {
            const nm = attr(m[1], 'name') || attr(m[1], 'oID');
            const p = addPt(nm, nums(m[2]), attr(m[1], 'code') || attr(m[1], 'desc'));
            if (p && nm && !PT[nm]) PT[nm] = { e: p.e, n: p.n };
        }
        const sp = /<P\b([^>]*)>([^<]*)<\/P>/g;
        while ((m = sp.exec(raw)) !== null) { const v = nums(m[2]); if (v.length >= 3) addPt(attr(m[1], 'id'), v, 'SURF'); }
        // v280 fix: Start/End either carry the coordinates inline or only a pntRef that names a CgPoint.
        const endOf = (blk, which) => {
            const re = new RegExp('<' + which + '\\b([^>]*?)(?:/>|>([^<]*)</' + which + '>)', 'i');
            const mm = re.exec(blk); if (!mm) return null;
            const ref = attr(mm[1] || '', 'pntRef');
            if (ref) return PT[ref] || null;
            const v = nums(mm[2] || ''); if (v.length < 2) return null;
            return { e: v[1] * f, n: v[0] * f };
        };
        const addGeom = blk => {
            const a = endOf(blk, 'Start'), b = endOf(blk, 'End');
            if (!a || !b) return;
            out.push({ type: 'line', p1: { e: a.e, n: a.n, z: 0 }, p2: { e: b.e, n: b.n, z: 0 }, layer: 'IMPORT' });
        };
        const ln = /<Line\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Line>)/gi;
        while ((m = ln.exec(raw)) !== null) if (m[2]) addGeom(m[2]);
        const cv = /<Curve\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Curve>)/gi;
        while ((m = cv.exec(raw)) !== null) if (m[2]) addGeom(m[2]);
        return out;
    };
})();

// ===== js/pntmig.js =====
// SurveyCAD Pro - v111. Layers PNTDESC and PNTATTRS (point descriptions / attributes of survey DWGs, e.g. the "G$Size=" texts)
// start HIDDEN for every drawing, new or stored. Layer on/off is not stored with a project, so the
// rule is applied whenever the drawing changes: a missing layer entry for those two names is created hidden and listed in
// Layers, where one tap turns it on for the session. Existing entries are never touched, so a layer he switched on stays on.
(function () {
    const NAMES = ['PNTDESC', 'PNTATTRS'];
    let lastRef = null, lastLen = -1;
    function scan() {
        try {
            if (typeof entities === 'undefined' || typeof layers === 'undefined') return;
            if (entities === lastRef && entities.length === lastLen) return;
            lastRef = entities; lastLen = entities.length;
            const seen = new Set(); let changed = false;
            for (let i = 0; i < entities.length; i++) {
                const l = entities[i].layer; if (!l || seen.has(l)) continue; seen.add(l);
                const U = String(l).toUpperCase();
                if (NAMES.indexOf(U) >= 0 && !layers.has(l)) { layers.set(l, { color: '#8b949e', visible: false, locked: false }); changed = true; }
            }
            if (changed && typeof render === 'function') render();
        } catch (e) {}
    }
    setInterval(scan, 400);
})();

// ===== js/sketchlayout.js =====
// SurveyCAD Pro - v101 default board layout from the owner's sketch. POSITION / ORDER ONLY: names, colours and commands are untouched.
// Buttons are found by their stable id / data-i (never by position), so a command can not be broken by where it sits.
// Portrait only. A button the user moved himself (saved in sc_layout) keeps his position.
(function () {
  // v274 (Main 15:35): the key that saves a moved button was built from the visible label for any element without an id or
  // data-i - the Home button (class sc-dk-home) read "🏠 Home" in English and "🏠 الرئيسية الرئيسية" in Arabic, so a layout saved in one
  // language was not found in the other. The key is now the element's own class for a dock button, never its label; a dock button
  // still keyed the old way is still found (see savedFor).
  /* v3624 (Main 21:04, Mando: DIST and ID POINT vanished from his phone's right column): every fab button without an id
     used to share one saved key ('fab-btn'), so a layout saved from one of them put ALL of them at the same place and the
     others ended up stacked/hidden. The key is now the button's own index in the fab column - stable across languages. */
  const _fabIx = el => { try { return [...document.querySelectorAll('.fab-container .fab-btn')].indexOf(el); } catch (e) { return -1; } };
  const K = el => el.id || (el.classList.contains('fab-btn') && _fabIx(el) >= 0 ? 'fab' + _fabIx(el) :
    (el.classList.contains('sc-dk') ? (el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.')) : (el.className.toString().replace(/\s+/g, '.') + ':' + (el.innerText || '').trim().slice(0, 12))));
  const savedFor = (L, el) => { const k = K(el); if (L[k]) return L[k]; if (el.classList && el.classList.contains('sc-dk') && el.dataset.i == null) { const pre = el.className.toString().replace(/\s+/g, '.') + ':'; for (const kk in L) if (kk.indexOf(pre) === 0) return L[kk]; } return null; }; // an older label key for the same dock button
  const saved = () => { try { return (JSON.parse(localStorage.getItem('sc_layout') || '{}').p) || {}; } catch (e) { return {}; } };
  const q = {
    home: () => [...document.querySelectorAll('#scDock .sc-dk')].find(e => /Home/.test(e.innerText || '')),
    dk: i => document.querySelector('#scDock .sc-dk[data-i="' + i + '"]'),
    id: i => document.getElementById(i),
    fab: t => [...document.querySelectorAll('.fab-container .fab-btn')].find(e => (e.innerText || '').indexOf(t) >= 0)
  };
  function put(el, x, y, w, h) {
    if (!el) return;
    /* v3624 (Main 21:04, decision (ج)+(ب)): a saved position that lands outside the screen, or with a zero/negative box, is
       ignored - the button keeps its default place. A valid button never moves: this only rejects values that would put a
       button where it cannot be seen or tapped. sc_layout itself is never cleared. */
    try {
      if (!isFinite(x) || !isFinite(y) || !isFinite(w) || !isFinite(h)) return;
      if (w < 8 || h < 8) return;
      const _vw = innerWidth || document.documentElement.clientWidth || 360;
      const _vh = (window.visualViewport && window.visualViewport.height) || innerHeight || 640;
      if (x + w <= 4 || y + h <= 4 || x >= _vw - 4 || y >= _vh - 4) return;
    } catch (_e) { }
    const s = el.style;
    if (el.classList.contains('sc-dk')) { s.setProperty('flex-direction', 'column', 'important'); s.setProperty('align-items', 'center', 'important'); s.setProperty('justify-content', 'center', 'important'); s.setProperty('background', '#161b22', 'important'); s.setProperty('border', '1px solid #30363d', 'important'); s.setProperty('border-radius', '8px', 'important'); }
    s.setProperty('position', 'fixed', 'important'); s.setProperty('left', Math.round(x) + 'px', 'important'); s.setProperty('top', Math.round(y) + 'px', 'important');
    s.setProperty('right', 'auto', 'important'); s.setProperty('bottom', 'auto', 'important'); s.setProperty('width', Math.round(w) + 'px', 'important');
    // v266 (Main 08:10): a finger target is never under 44 px high - ID POINT and DIST were laid out at 41
    // v287 (Main 04:46): the touch floor applies to every fixed button here, not only the fab ones. On a short screen
    // the right column computes 42 px; height stays the layout's number and min-height keeps the finger target at 44
    // (min-height beats height, so the box grows 2 px into the 3 px gap - no overlap, no clipping).
    const _h = Math.round(h), _minh = _h; /* local build: one button height, 40, no 44 floor */ // v308 (Main 13:33): at 240 wide on a short screen the 44 floor made neighbours overlap; there the box keeps the layout's own height. 320/360/412 unchanged
    s.setProperty('height', _h + 'px', 'important'); s.setProperty('min-height', _minh + 'px', 'important'); s.setProperty('min-width', '0', 'important');
    s.setProperty('margin', '0', 'important'); s.setProperty('z-index', '75', 'important'); s.setProperty('display', 'flex', 'important');
  }
  { const st = document.createElement('style'); st.textContent = '#scrPrec{display:none !important}' + (localStorage.getItem('sc_sketch') === '0' ? '' : '@media (orientation:portrait){body.sc-dock #scStrip{top:calc(126px + var(--sc-dy, 0px)) !important;bottom:auto !important;left:0 !important;right:66px !important;width:auto !important;height:auto !important;max-height:calc(100vh - 142px - var(--sc-dy, 0px)) !important;flex-direction:row !important;flex-wrap:wrap !important;align-content:flex-start !important;overflow-y:auto !important;overflow-x:hidden !important;padding:8px !important}body.sc-dock #scStrip .sc-st{flex:1 1 calc(50% - 6px) !important;max-width:calc(50% - 3px) !important;min-width:0 !important}#scDock .sc-dk-lb{font-size:9px !important;line-height:1.05 !important}}'); document.head.appendChild(st); try { const st2 = document.createElement('style'); st2.textContent = '@media (orientation:portrait) and (max-height:660px){body.sc-dock #scStrip{right:116px !important}}'; document.head.appendChild(st2); } catch (e) {} } // Precision now lives in Edit
  /* v3864 (Main): safety net - if the layout pass never runs, the buttons still appear. */
  /* v3870 (Main): the floating column is shown only when all three buttons carry their Arabic label and have stopped
     moving. The 2500 ms cap applies the board layout and the Arabic labels itself and then shows the column, so it can
     never appear in English or in a default place. Place, size and order are untouched. */
  setTimeout(function () { try { apply(); } catch (_) { } }, 300);
  (function () {
    var start = Date.now(), prev = '', stable = 0, done = false;
    var AR = { 'GPS': '\u0627\u0644\u0645\u0648\u0642\u0639', 'ID POINT': '\u0625\u062d\u062f\u0627\u062b\u064a', 'DIST': '\u0645\u0633\u0627\u0641\u0629' };
    function labels() {
      try {
        [].slice.call(document.querySelectorAll('.fab-container .fab-btn')).forEach(function (b) {
          var lb = b.querySelector('.lb'); if (!lb) return;
          var t = (lb.textContent || '').replace(/\s+/g, ' ').trim();
          if (AR[t]) lb.textContent = AR[t];
        });
      } catch (_) { }
    }
    function key() {
      return [].slice.call(document.querySelectorAll('.fab-container .fab-btn')).map(function (b) {
        var r = b.getBoundingClientRect();
        return (b.innerText || '').replace(/\s+/g, ' ').trim() + ':' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height);
      }).join('|');
    }
    function reveal() {
      if (done) return; done = true;
      try { document.body.classList.add('sc-gps-laid'); document.body.classList.add('sc-laid'); } catch (_) { }
    }
    function tick() {
      if (done) return;
      var n = document.querySelectorAll('.fab-container .fab-btn').length;
      var k = key();
      if (n >= 3 && !/GPS|ID POINT|DIST/.test(k) && k === prev) stable++; else stable = 0;
      prev = k;
      if (stable >= 2) { reveal(); return; }
      if (Date.now() - start > 2500) {
        labels();
        requestAnimationFrame(function () { labels(); reveal(); });
        return;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
  function apply() {
    // v255: this layout is portrait-only. Elements it styles keep their original inline style (saved once, before the first portrait apply) and get it back when the phone is turned to landscape, so the landscape layout is the same as a fresh landscape start (no tool buttons left below the screen).
    const SK = '#scDock .sc-dk,.fab-container .fab-btn,.fab-container,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scFabGps,#scZoneChip,#coordDisplay,#snapStatus,.top-ribbon,.ribbon-row3';
    if (innerWidth > innerHeight && !window.SC_portraitFreeze) {
      try { document.querySelectorAll('[data-sc-sk-o]').forEach(el => { const o = el.dataset.scSkO; if (o) el.setAttribute('style', o); else el.removeAttribute('style'); delete el.dataset.scSkO; }); if (window.SC_landscapeFit) setTimeout(window.SC_landscapeFit, 50); } catch (e) {}
      try { document.body.classList.add('sc-laid'); } catch (_) { }
      return;
    }
    if (document.getElementById('scSetPage')) return;
    if (localStorage.getItem('sc_sketch') === '0') return;
    try { document.querySelectorAll(SK).forEach(el => { if (el.dataset.scSkO === undefined) el.dataset.scSkO = el.getAttribute('style') || ''; }); } catch (e) {}
    const W = innerWidth, H = Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight), sv = saved();
    // v274 (Main 13:45): under 325 px the 7 top tabs wrap to two rows (4 + 3), each at least 44 wide; everything below moves down by DY. At 325+ DY is 0 and nothing changes.
    const WRAP = W < 325, RY = 48 + (WRAP ? 48 : 0), DY = (WRAP ? 48 : 0) + 12; window.SC_dy = DY; try { document.documentElement.style.setProperty('--sc-dy', DY + 'px'); } catch (e) {}
    /* v3624 (Main 21:04/21:05, Mando: DIST and ID POINT missing from his right column): a saved sc_layout entry used to
       skip the default placement even when nothing ever applies that saved position in this build - the button was left
       where an older pass had put it, which on his phone is off the column (measured: the ID button at 0,379 on a 270 px
       screen). Now the default is skipped only when the button really sits at a valid on-screen position; otherwise it is
       placed back. A correctly placed button is never touched. */
    const _placed = el => {
      try {
        const s = el.style;
        const lx = parseFloat(s.getPropertyValue('left')), ty = parseFloat(s.getPropertyValue('top'));
        const vw = innerWidth || document.documentElement.clientWidth || 360;
        const vh = (window.visualViewport && window.visualViewport.height) || innerHeight || 640;
        if (!isFinite(lx) || !isFinite(ty)) return false;
        if (lx < -8 || ty < -8 || lx >= vw - 8 || ty >= vh - 8) return false;
        return true;
      } catch (e) { return false; }
    };
    const P = (el, x, y, w, h) => { if (!el) return; if (savedFor(sv, el) && _placed(el)) return; put(el, x, y, 40, 40); }; /* local build: one button size 40x40 */
    // top row (sketch 1:34): HOME, DATA, AREA, COGO, POINTS, LAYERS, FIELD
    const cw = Math.floor(W / 7); let hw = cw + 14, ow = Math.floor((W - hw) / 6), tGap = 4, tCompact = false;
    // v273 (Main 09:21): every top-row button is at least 44 px wide. When the proportional cells are narrower than that,
    // the row tightens to 1 px gaps and every cell (HOME too) becomes 44 px wide instead of 39.
    if (ow - 4 < 44) { const cell = Math.floor((W - 8) / 7); if (cell >= 44) { ow = cell; hw = Math.max(44, W - 6 * ow); tGap = 1; tCompact = true; } } // v273: HOME keeps the leftover width so its label never wraps (44 px wide cut "Home" into "Hom e")
    const tx = i => i * 41, twd = i => 40, top = [q.home(), q.dk(8), q.dk(11), q.dk(5), q.dk(3), q.dk(10), q.dk(7)];
    top.forEach((el, i) => { const x = tx(i); if (WRAP) { const c4 = Math.floor(W / 4), c3 = Math.floor(W / 3); P(el, i < 4 ? i * c4 + 1 : (i - 4) * c3 + 1, i === 0 ? 0 : (i < 4 ? 2 : 50), (i < 4 ? c4 : c3) - 2, i === 0 ? 47 : 44); } else P(el, x, 0, 40, 40); if (el && !sv[K(el)]) { const s = el.style, home = i === 0; s.setProperty('background', home ? '#d9a521' : '#2b3340', 'important'); s.setProperty('border', home ? '1px solid #ffd45c' : '1px solid #46505f', 'important'); s.setProperty('border-radius', '6px', 'important'); if (home) { s.setProperty('color', '#10141a', 'important'); s.setProperty('font-weight', '700', 'important'); s.setProperty('box-shadow', '0 0 8px rgba(255,200,60,.45)', 'important'); el.querySelectorAll('*').forEach(c => { c.style.setProperty('color', '#10141a', 'important'); c.style.setProperty('fill', '#10141a', 'important'); c.style.setProperty('stroke', '#10141a', 'important'); }); } } });
    window.SC_panelTop = 126 + DY + Math.round(0.05 * H); // floating selection panel / chips start below the toolbar rows
    window.SC_notesX = W - 6; // GRID / ZOOM notes: far right of row 3
    // row 2 (y 48-80): Z35N chip centred in its own cell under HOME, E/N/Z readout in the middle cells, SNAP ON/OFF centred in its cell under FIELD
    const fx = (el, x, y, w, h, extra) => { if (!el) return; const s = el.style; [['position', 'fixed'], ['left', Math.round(x) + 'px'], ['top', y + 'px'], ['width', Math.round(w) + 'px'], ['height', h + 'px'], ['right', 'auto'], ['margin', '0'], ['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'], ['text-align', 'center'], ['white-space', 'nowrap'], ['padding', '0'], ['z-index', '30']].concat(extra || []).forEach(a => s.setProperty(a[0], a[1], 'important')); };
    { const rb = document.querySelector('.top-ribbon'), r3 = document.querySelector('.ribbon-row3'); if (rb) { rb.style.setProperty('height', '32px', 'important'); rb.style.setProperty('min-height', '32px', 'important'); } if (r3) { r3.style.setProperty('height', '40px', 'important'); r3.style.setProperty('min-height', '40px', 'important'); } }
    fx(document.getElementById('scZoneChip'), 0, 41, 40, 40, [['color', '#ff4d4d'], ['font-weight', 'bold']]); /* v3420: font-size owned by the v3386 engine (11px) */
    fx(document.getElementById('coordDisplay'), 41, 41, (W - 41 - 41) - 41, 40, [ ['letter-spacing', '-0.2px'], ['overflow', 'hidden'], ['text-overflow', 'clip'], ['padding', '0']]); // v274: the readout's padding is SC_fitCoord's alone (one reserve, never flipped)
    { const _cd = document.getElementById('coordDisplay'); if (_cd) _cd.style.setProperty('padding', '0 ' + (_cd.clientWidth <= 300 ? 4 : 36) + 'px 0 0', 'important'); }
    try { if (window.SC_fitCoord) window.SC_fitCoord(); } catch (e) {} // v274: the readout size is decided by SC_fitCoord (core.js): largest size that fits, never below 8px
    fx(document.getElementById('snapStatus'), W - 41, 41, 40, 40, [['color', '#ff4d4d'], ['overflow', 'visible'], ['text-overflow', 'clip'], ['letter-spacing', '0'], ['justify-content', 'flex-end'], ['padding-right', '6px']]);
    // row 3: UNDO REDO REDRAW under DATA/AREA/COGO, SNAP under LAYERS, GPS ON/OFF under FIELD
    const R3 = 82, h3 = 38;
    { let qw = Math.floor((W - 64 - 3 * 7) / 6); const cap = Math.floor((W - 21) / 6); if (qw < 44) qw = Math.min(44, cap); [q.id('tbFit'), q.id('tbUndo'), q.id('tbRedo'), q.id('tbRedraw'), q.dk(4), q.id('scFabGps')].forEach((el, i) => P(el, i * 41, 82 + DY, 40, 40)); } // v144: same geometry as pastel.js, so the two never fight. v273: never narrower than 44
    // left column: ZOOM ALL under the zone chip, precision below it

    // right column, bottom: PAN, DRAW, EDIT, MEAS, DIST, ID, GPS folder
    const RW = 40, RX = W - RW, bh = 40, G = 1, by = H - 7 * (bh + G) - 14 - Math.round(0.2 * 7 * (bh + G));
    // Select added above Pan: 8 buttons, same bottom edge; shrink only if the screen is short
    const bot = H - 84, bh8 = 40, by8 = Math.round(H * 0.75) - 8 * (bh8 + G); // v273 (Main 09:21): 41 -> 44 where 8 x 44 still fits; on short screens the 41 px button keeps a 44 px touch area (theme.css v273)
    [q.id('tbSelect'), q.id('tbPan'), q.dk(0), q.dk(1), q.dk(2), q.fab('DIST') || q.fab('مسافة'), q.fab('ID POINT') || q.fab('إحداثي'), q.dk(6)].forEach((el, i) => P(el, RX, by8 + i * (bh8 + G), RW, bh8));
    try { if (window.SC_notesX && typeof render === 'function' && !window._scSkR) { window._scSkR = 1; render(); } } catch (e) {}    try { if (window.SC_fitText) setTimeout(window.SC_fitText, 80); } catch (e) {} // v193: fit labels after the layout is (re)applied
    /* v3865: the GPS button's own slot pass (SC_layoutNormalize) runs 1500 ms after load; run it here so every
       floating button is in its final place before the column is shown. Same pass, same result, no new geometry. */
    try { if (!window.__scLaidBusy && window.SC_layoutNormalize) { window.__scLaidBusy = 1; window.SC_layoutNormalize(); window.__scLaidBusy = 0; } } catch (_) { }
  }
  // GPS folder (bottom of the right column): "GPS Options", its colour follows the GPS state like the GPS button (off grey / waiting amber / fix green)
  /* v3478: these two polls ran 5.4 times a second for the whole session to repaint state that only changes on a tap, a
     GPS event or a command. They now run on the animation frame and only when one of the values they read has changed,
     plus one slow safety tick every 2 s for a dock that was re-rendered. Same classes, same colour, same label, same frame. */
  (function () {
  var _last = '';
  function _sig() {
    return ((typeof activeTool !== 'undefined') ? activeTool : '') + '|' + (window.SC_dragMode || '') + '|' +
           (window.SC_panOn ? 1 : 0) + '|' + ((typeof gpsWatchId !== 'undefined' && gpsWatchId !== null) ? 1 : 0) + '|' +
           ((typeof liveGpsPos !== 'undefined' && liveGpsPos) ? 1 : 0);
  }
  function _sync() {
  try {
    const rest = typeof activeTool !== 'undefined' && activeTool === 'select', tp = document.getElementById('tbPan'), ts = document.getElementById('tbSelect');
    if (tp) tp.classList.toggle('on', (rest && window.SC_dragMode === 'pan') || !!window.SC_panOn);
    if (ts) ts.classList.toggle('on', rest && window.SC_dragMode === 'window' && !window.SC_panOn);
  } catch (e) {}
  try {
    const el = q.dk(6); if (!el) return;
    const on = typeof gpsWatchId !== 'undefined' && gpsWatchId !== null, fix = on && typeof liveGpsPos !== 'undefined' && !!liveGpsPos;
    const col = !on ? '#6e7681' : (fix ? '#3fb950' : '#d29922');
    /* v3460: compare against what THIS pass last wrote, not against the CSSOM. Chrome serialises a colour to rgb(),
       so reading '#6e7681' back gave 'rgb(110, 118, 129)', the guard never matched, and this wrote 1.4x/s forever. */
    if (el.__scGpsCol !== col) { el.style.setProperty('border-color', col, 'important'); el.__scGpsCol = col; }
    const _sh = on ? 'inset 0 -3px 0 ' + col : 'none';
    /* v3429: the dock ring pass owns the ring while GPS is off; writing 'none' here made the two swap 1.4x/s */
    if (on && el.__scGpsSh !== _sh) { el.style.setProperty('box-shadow', _sh, 'important'); el.__scGpsSh = _sh; }
    /* v3576 (owner: one language per label): this wrote the English words on the GPS tile in every language, so the dock
       tile read "GPS Options" in the Arabic interface and pushed the Arabic word out. The word follows the interface now;
       the short MSA form is used because the tile is 41 px and neither the font nor the tile may change. */
    let _ar = false; try { _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar' || localStorage.getItem('sc_lang') === 'ar'; } catch (e) {}
    const lb = el.querySelector('.sc-dk-lb');
    const txt = _ar ? (!on ? '\u0627\u0644\u0645\u0648\u0642\u0639' : (fix ? '\u062a\u062b\u0628\u064a\u062a' : '\u0627\u0646\u062a\u0638\u0627\u0631'))
                    : (!on ? 'GPS' : (fix ? 'GPS: FIX' : 'GPS: WAIT')); /* v3582 (Main 16:16): the English tile reads «GPS», the same word as the Arabic «الموقع», so it fits at every width */ /* v3582 (Main 15:12, owner's 16 Dec order for the narrow buttons): «GPS Options» overflowed its own label on every width (27.0 / 27.7 / 22.7 / 9.5 px at 320/360/412/480) */
    if (lb && lb.textContent !== txt) lb.textContent = txt;
  } catch (e) {}
  }
  function _loop() { var s = _sig(); if (s !== _last) { _last = s; _sync(); } }
  _sync();
  /* v3901: a button that changes the mode paints its own lit state at once, instead of waiting for the next
     animation-frame pass or the 2 s safety tick. Same classes, same colours, no other change. */
  window.SC_stateSync = function () { try { _last = ''; _sync(); } catch (e) { } };
  if (window.__scSlow) window.__scSlow.add(_loop); else { _loop(); setInterval(_loop, 250); }
  setInterval(function () { _last = ''; }, 2000);
  })();
  window.SC_sketchApply = apply;
  [1600, 3500, 6000].forEach(t => setTimeout(apply, t));
  window.addEventListener('resize', () => setTimeout(apply, 250));
  window.addEventListener('orientationchange', () => setTimeout(apply, 450));
  // v255: landscape.js removes its fitted top/height on the way back to portrait; apply once more after it so the portrait column is complete
  window.addEventListener('resize', () => setTimeout(apply, 900));
  // dock buttons re-render on folder open: re-apply cheaply
  document.addEventListener('click', () => setTimeout(apply, 120), true);
})();

// ===== js/landscape.js =====
// SurveyCAD Pro landscape fit (v115). Phone held sideways: (1) an open folder strip starts right of the left tool column so it never covers Select/Pan/Undo,
// (2) the left tool column shrinks to fit short screens (e.g. 568x320) instead of running off the bottom.
(function () {
  const st = document.createElement('style');
  st.textContent = '@media (orientation:landscape){body.sc-dock #scStrip{left:58px !important;max-width:calc(100vw - 58px - 62px) !important}}@media (orientation:portrait){body.sc-dock #scStrip:not(.sc-vs) .sc-st{flex:1 1 calc(33.33% - 6px) !important;max-width:calc(33.33% - 4px) !important;min-height:56px !important;flex-direction:column !important;justify-content:center !important;align-items:center !important;padding:4px 3px !important;gap:3px !important}body.sc-dock #scStrip:not(.sc-vs) .sc-st-lb{text-align:center !important;font-size:12px !important}body.sc-dock #scStrip:not(.sc-vs){max-height:calc(100vh - 142px) !important;top:130px !important;padding:6px !important;gap:5px !important}}@media (orientation:landscape) and (max-height:420px){body.sc-dock #scStrip.sc-vs{bottom:104px !important}}@media (orientation:portrait) and (max-width:340px){body.sc-dock #scStrip.sc-vs{top:124px !important}}';
  document.head.appendChild(st);
  const IDS = ['tbSelect', 'tbPan', 'tbUndo', 'tbRedo', 'tbFit', 'tbRedraw'];
  // v255: the bottom quick buttons (GPS, ID POINT, DIST) must end above the drawing tabs in landscape; lifted by a transform only (nothing else moves), removed in portrait.
  function liftFabs() {
    const els = [document.getElementById('scFabGps')].concat([...document.querySelectorAll('.fab-container .fab-btn')]).filter(Boolean);
    els.forEach(e => { if (e.dataset.scLift) { e.style.removeProperty('transform'); delete e.dataset.scLift; } });
    if (innerWidth <= innerHeight) return;
    const tb = document.getElementById('scDwgTabs'); if (!tb) return; const lim = tb.getBoundingClientRect(); if (!(lim.height > 0)) return;
    els.forEach(e => { const q = e.getBoundingClientRect(); if (q.height > 0 && q.top < lim.top && q.bottom > lim.top - 3) { e.dataset.scLift = '1'; e.style.setProperty('transform', 'translateY(' + (-Math.ceil(q.bottom - lim.top + 3)) + 'px)', 'important'); } });
  }
  // v266 (Main 08:21): in landscape nothing of the right-hand button column may sit outside the screen, even
  // when the saved layout carries portrait positions.
  function clampFabs() {
    const fc = document.querySelector('.fab-container');
    if (!fc) return;
    if (fc.dataset.scClampX) { fc.style.removeProperty('transform'); delete fc.dataset.scClampX; }
    if (innerWidth <= innerHeight) return;
    const q = fc.getBoundingClientRect();
    if (!(q.width > 0)) return;
    const over = Math.ceil(q.right - (innerWidth - 2));
    if (over > 0) { fc.dataset.scClampX = '1'; fc.style.setProperty('transform', 'translateX(' + (-over) + 'px)', 'important'); }
    else if (q.left < 2) { fc.dataset.scClampX = '1'; fc.style.setProperty('transform', 'translateX(' + Math.ceil(2 - q.left) + 'px)', 'important'); }
  }
  // v274 (Main 13:20): in landscape no on-screen command sits flush against the right edge or outside it: keep a 4 px gap (transform only, removed in portrait).
  function gapRight() {
    document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#scFabGps').forEach(e => { if (e.dataset.scGapX) { e.style.removeProperty('translate'); delete e.dataset.scGapX; } });
    if (innerWidth <= innerHeight) return;
    const dkEl = document.getElementById('scDock'), dkRow = dkEl && dkEl.scrollWidth > dkEl.clientWidth + 1; // v296: a scrolling dock row keeps its buttons in line (the shift pushed Area onto Layers at 640 wide)
    document.querySelectorAll('#scDock .sc-dk,.fab-container .fab-btn,#scFabGps').forEach(e => {
      if (dkRow && e.closest('#scDock')) return;
      const q = e.getBoundingClientRect(); if (!(q.width > 0) || getComputedStyle(e).display === 'none') return;
      const over = Math.ceil(q.right - (innerWidth - 4));
      if (over > 0 && q.left > innerWidth / 2) { e.dataset.scGapX = '1'; e.style.setProperty('translate', (-over) + 'px 0', 'important'); }
    });
  }
  window.SC_clampFabs = clampFabs;
  function fit() {
    try { clampFabs(); } catch (_) {}
    try { gapRight(); } catch (_) {}
    try { liftFabs(); } catch (_) {}
    const els = IDS.map(i => document.getElementById(i)).filter(Boolean);
    if (!els.length) return;
    const tbar = document.getElementById('scTopbar');
    const resetBar = () => { if (tbar && tbar.dataset.scLsUp) { tbar.style.removeProperty('top'); delete tbar.dataset.scLsUp; } };
    if (innerWidth <= innerHeight) { resetBar(); els.forEach(e => { if (e.dataset.scLsFit) { ['top', 'height', 'min-height'].forEach(p => e.style.removeProperty(p)); delete e.dataset.scLsFit; } }); return; }
    resetBar();
    els.forEach(e => { if (e.dataset.scLsFit) { ['top', 'height', 'min-height'].forEach(p => e.style.removeProperty(p)); } });
    let rs = els.map(e => e.getBoundingClientRect());
    let top0 = rs[0].top; let bottom = Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight) - 4;
    // v255: the drawing tabs and the command bar sit at the bottom: the column must end above them, not under them
    ['scDwgTabs', 'scCmdBar'].forEach(i => { const x = document.getElementById(i); if (x) { const q = x.getBoundingClientRect(); if (q.height > 0 && q.top > top0 + 60 && q.top - 3 < bottom) bottom = Math.floor(q.top) - 3; } });
    if (rs[rs.length - 1].bottom <= bottom) return;
    // v296: the column starts 42 px under the ribbon (a gap kept for portrait); when it does not fit it first moves up to just under the ribbon, and only then are the buttons shrunk.
    try {
      const rib = document.querySelector('.top-ribbon'), rq = rib ? rib.getBoundingClientRect() : null;
      if (tbar && rq && rq.height > 0 && rq.bottom < top0 - 4 && rq.bottom > 0) {
        const cur = tbar.getBoundingClientRect().top, up = Math.floor(top0 - (rq.bottom + 2));
        if (up > 0) { tbar.dataset.scLsUp = '1'; tbar.style.setProperty('top', (cur - up) + 'px', 'important'); rs = els.map(e => e.getBoundingClientRect()); top0 = rs[0].top; if (rs[rs.length - 1].bottom <= bottom) return; }
      }
    } catch (_) { }
    // v295: Select/Pan are position:relative and the other four are static, so an inline `top` shifted only Select/Pan (they landed on Redo/Redraw and Pan ran under the tabs). The column is a normal flex column: only the height is set, the real gap between the buttons is measured.
    const gap = Math.max(0, Math.round(rs[1].top - rs[0].bottom)) || 3, h = Math.max(24, Math.floor((bottom - top0 - gap * (els.length - 1)) / els.length));
    els.forEach((e) => { e.dataset.scLsFit = '1'; e.style.setProperty('height', h + 'px', 'important'); e.style.setProperty('min-height', '0', 'important'); });
  }
  // v295: in landscape the yellow hint (#scPrompt, left 62 px) lay over the first row of an open folder strip (#scStrip, 48..238 px). While the strip is open the hint starts right of it; nothing changes when the strip is closed or in portrait.
  function dodgePrompt() {
    const p = document.getElementById('scPrompt'), s = document.getElementById('scStrip'); if (!p) return;
    const vis = e => e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none';
    // v296: in portrait the strip stands on the right and the hint (left 62 .. right 76) crossed its rows (164x21 px over the first row at 390). While the strip is open the hint goes under it (it stays visible where the strip is not, and the command bar shows the same text).
    /* v3462 (reviewer, 412 px, Draw panel open): the hint's box sat on the Draw rows and covered "Rectangle (2-Pts)".
       While a folder strip is open in dock mode the hint now takes the free column between the strip and the right rail,
       and the position is computed from the STRIP's box - not from the hint's own - so it is already right on the frames
       where the hint is hidden. If that column is too narrow to read, the hint is hidden (the command bar has the text). */
    if (document.body.classList.contains('sc-dock')) {
      let l = 0, r = 0;
      if (vis(s)) {
        const sr = s.getBoundingClientRect();
        /* the right limit is the leftmost button that shares the hint's own vertical band (the top icon row sits higher and
           must not count, or the free column looks 24 px wide when it is really 150). */
        const bandT = p.getBoundingClientRect().top || 0, bandB = bandT + 70;
        let railLeft = innerWidth;
        document.querySelectorAll('button').forEach(function (b) { const q = b.getBoundingClientRect(); if (q.width > 0 && q.height > 0 && q.left > sr.right + 8 && q.top < bandB && q.bottom > bandT && q.left < railLeft) railLeft = q.left; });
        l = Math.ceil(sr.right + 6); r = Math.floor(railLeft - 6);
        if (r - l < 130) { l = 0; r = 0; }
      }
      const want = l ? (l + ',' + r) : '';
      if ((p.dataset.scDodge || '') !== want) {
        if (want) { p.dataset.scDodge = want; p.style.setProperty('left', l + 'px', 'important'); p.style.setProperty('right', (innerWidth - r) + 'px', 'important'); }
        else { delete p.dataset.scDodge; p.style.removeProperty('left'); p.style.removeProperty('right'); }
      }
      if (l && vis(p)) {
        const pq = p.getBoundingClientRect();
        const hit = [...document.querySelectorAll('button')].some(function (e) { if (p.contains(e) || !e.getClientRects().length) return false; const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return false; const q = e.getBoundingClientRect(); return q.width > 2 && Math.min(q.right, pq.right) - Math.max(q.left, pq.left) > 1 && Math.min(q.bottom, pq.bottom) - Math.max(q.top, pq.top) > 1; });
        if (hit) { if (!p.dataset.scHide) { p.dataset.scHide = '1'; p.style.setProperty('visibility', 'hidden', 'important'); } }
        else if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
      } else if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
      return;
    }
    const open = vis(s) && vis(p);
    if (innerWidth <= innerHeight) {
      // v297: strip open in portrait -> hide the hint completely (no clipped half behind the strip).
      // v299 (Main): the hint is also hidden while it overlaps any visible button (at 240/320 wide it lay over ORTHO, Color, Size). The command bar keeps the same text.
      let clash = false;
      if (!open && vis(p)) {
        const pq = p.getBoundingClientRect();
        clash = [...document.querySelectorAll('button')].some(e => { if (p.contains(e) || !e.getClientRects().length) return false; const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return false; const q = e.getBoundingClientRect(); return q.width > 2 && Math.min(q.right, pq.right) - Math.max(q.left, pq.left) > 1 && Math.min(q.bottom, pq.bottom) - Math.max(q.top, pq.top) > 1; });
      }
      if (open || clash) { if (!p.dataset.scHide) { p.dataset.scHide = '1'; p.style.setProperty('visibility', 'hidden', 'important'); } }
      else if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
      if (p.dataset.scZ) { delete p.dataset.scZ; p.style.removeProperty('z-index'); }
      if (p.dataset.scDodge) { delete p.dataset.scDodge; p.style.removeProperty('left'); }
      return;
    }
    if (p.dataset.scZ) { delete p.dataset.scZ; p.style.removeProperty('z-index'); }
    if (p.dataset.scHide) { delete p.dataset.scHide; p.style.removeProperty('visibility'); }
    const want = (open) ? Math.ceil(s.getBoundingClientRect().right + 6) : 0;
    const have = p.dataset.scDodge ? +p.dataset.scDodge : 0;
    if (want === have) return;
    if (want) { p.dataset.scDodge = String(want); p.style.setProperty('left', want + 'px', 'important'); } else { delete p.dataset.scDodge; p.style.removeProperty('left'); }
  }
  function watchPrompt() {
    const p = document.getElementById('scPrompt'), s = document.getElementById('scStrip');
    if (!p || !s) { setTimeout(watchPrompt, 1500); return; }
    try { const mo = new MutationObserver(() => dodgePrompt()); mo.observe(s, { attributes: true, attributeFilter: ['style', 'class'] }); mo.observe(p, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (_) { }
    window.addEventListener('resize', () => setTimeout(dodgePrompt, 300)); window.addEventListener('orientationchange', () => setTimeout(dodgePrompt, 500));
    dodgePrompt(); setInterval(dodgePrompt, 700);
  }
  setTimeout(watchPrompt, 1500);
  window.SC_landscapeFit = fit;
  window.addEventListener('resize', () => setTimeout(fit, 250));
  window.addEventListener('orientationchange', () => setTimeout(fit, 450));
  setTimeout(fit, 1800); setTimeout(fit, 4200);
})();

// ===== js/labels.js =====
// SurveyCAD Pro - POINT LABEL FIELDS + fixed screen size (v82). Whatever a point carries (name, code, Z) can be shown;
// Label size: Auto-Scale (height in meters x zoom) or Fixed Pixels (size in px). Moving the Size or Height slider in the dialog switches to that mode.
(function () {
    const K = 'sc_ptlabel2', DEF = { code: true, name: true, z: true, px: 9, cc: '#ff9f1a', cn: '#ffe14d', cz: '#3fe0d0' };
    const hex = (v, d) => /^#[0-9a-fA-F]{6}$/.test(v) ? v : d;
    let gc = null, gcT = 0, gcG = -1;   // v255: speed - the label settings are read from localStorage + JSON once per frame (same values), not once per point
    function get() { const now = Date.now(), G = window.__scGen || 0; if (gc && gcG === G && now - gcT < 300) return Object.assign({}, gc); const v = getRaw(); gc = v; gcT = now; gcG = G; return Object.assign({}, v); }
    function getRaw() { try { const o = JSON.parse(localStorage.getItem(K) || 'null'); if (o) return { code: o.code !== false, name: o.name !== false, z: o.z !== false, px: Math.max(5, Math.min(60, +o.px || 10)), wh: (+o.wh > 0 ? Math.min(20, +o.wh) : 0.15), ls: Math.max(0.8, Math.min(3, +o.ls || 1.2)), ox: Math.max(-60, Math.min(60, +o.ox || 0)), oy: Math.max(-60, Math.min(60, +o.oy || 0)), bold: o.bold !== false, cc: hex(o.cc, DEF.cc), cn: hex(o.cn, DEF.cn), cz: hex(o.cz, DEF.cz) }; } catch (_) {} return Object.assign({ ls: 1.2, ox: 0, oy: 0, bold: true, wh: 0.1 }, DEF); }
    function put(o) { gc = null; try { localStorage.setItem(K, JSON.stringify(o)); } catch (_) {} }
    // v161: one-time shrink of the saved label size (user asked for smaller default labels)
    try { if (!localStorage.getItem('sc_lblshrink1')) { localStorage.setItem('sc_lblshrink1', '1'); const o = JSON.parse(localStorage.getItem(K) || 'null'); if (o) { if (+o.wh > 0) o.wh = Math.max(0.03, Math.round(o.wh * 0.7 * 1000) / 1000); if (+o.px > 0) o.px = Math.max(7, Math.round(o.px * 0.8)); localStorage.setItem(K, JSON.stringify(o)); } } } catch (_) {}
    window.SC_ptLabelCfg = get;
    // Stacked lines, top to bottom: CODE, NAME, Z. Missing fields are skipped (no gap).
    window.SC_ptLabelLines = function (ent) {
        const c = get(), L = [];
        const noName = ent.fromFile || (typeof ent.id === 'string' && /^DWG\d+$/.test(ent.id) && !ent.code); if (noName && !(c.z && isFinite(ent.z) && ent.z !== null && ent.z !== '' && +ent.z !== 0) && !(c.code && ent.code)) return L; // v159: real Code and Z of a file point still show; only the name is never invented // old projects (before v118) keep invented DWGnn names: never shown; // v118: a point imported from a DWG has no label text in the file, so none is shown (real text entities draw at their own file height)
        if (c.code && ent.code !== undefined && ent.code !== null && String(ent.code) !== '') L.push({ t: String(ent.code), col: c.cc });
        if (!noName && c.name && ent.id !== undefined && ent.id !== null && String(ent.id) !== '') L.push({ t: String(ent.id), col: c.cn });
        if (c.z && isFinite(ent.z) && ent.z !== null && ent.z !== '' && +ent.z !== 0) L.push({ t: (+ent.z).toFixed(3), col: c.cz });
        return L;
    };
    window.SC_ptLabelText = function (ent) { return window.SC_ptLabelLines(ent).map(l => l.t).join(' '); };
    const sl = (id, t, mn, mx, st, v, u) => '<div style="margin-top:6px;"><div style="display:flex;align-items:center;gap:6px;font-size:12px;color:#8b949e;"><span style="flex:1">' + t + '</span><input type="number" id="' + id + 'n" value="' + v + '" step="' + st + '" inputmode="decimal" style="width:70px;font-size:14px;padding:3px 5px;box-sizing:border-box;"> ' + u + '</div><input type="range" id="' + id + '" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + Math.min(mx, Math.max(mn, v)) + '" style="width:100%;touch-action:pan-x;"></div>';
    window.SC_openLabelFields = function () {
        const ARnow = () => { try { return (document.documentElement.getAttribute('data-sc-lang') === 'ar') || (window.SC_lang && window.SC_lang() === 'ar') || (window.SC_inLang && window.SC_inLang() === 'ar'); } catch (_) { return false; } };
        const c = get(), d = document.createElement('div'); d.id = 'scLblDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:91030;background:rgba(0,0,0,.7);display:flex;overflow-y:auto;-webkit-overflow-scrolling:touch;';
        const row = (id, t, on) => '<label style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:15px;"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;"> ' + t + '</label>';
        const crow = (id, cid, t, on, col) => '<div style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:15px;"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;"><span style="flex:1">' + t + '</span><input type="color" id="' + cid + '" value="' + col + '" style="width:44px;height:36px;border:0;background:none;"></div>';
        d.innerHTML = '<div style="margin:auto;background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,320px);color:#e6edf3;"><div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + ((function(){try{return (document.documentElement.getAttribute('data-sc-lang')==='ar')||(window.SC_lang&&window.SC_lang()==='ar');}catch(e){return false;}})() ? '\u062d\u0642\u0648\u0644 \u0627\u0633\u0645 \u0627\u0644\u0646\u0642\u0637\u0629' : 'Point label fields') + '</div>' +
            crow('scLc', 'scCc', (ARnow() ? '\u0627\u0644\u0643\u0648\u062f' : 'Line 1: Code'), c.code, c.cc) + crow('scLn', 'scCn', (ARnow() ? '\u0627\u0644\u0627\u0633\u0645' : 'Line 2: Name'), c.name, c.cn) + crow('scLz', 'scCz', (ARnow() ? '\u0627\u0644\u0633\u0637\u0631 \u0663: \u0627\u0644\u0645\u0646\u0633\u0648\u0628 Z' : 'Line 3: Elevation Z'), c.z, c.cz) +
            '<div style="max-height:calc(100vh - 330px);min-height:60px;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-top:4px;">' +
            sl('scLp', (ARnow() ? '\u0627\u0644\u062d\u062c\u0645 (\u2066px\u2069\u060c \u0628\u0643\u0633\u0644 \u062b\u0627\u0628\u062a)' : 'Size (px, Fixed Pixels)'), 5, 60, 1, c.px, 'px') +
            sl('scLhm', (ARnow() ? '\u0627\u0644\u0627\u0631\u062a\u0641\u0627\u0639 (\u0645\u060c \u062a\u0643\u0628\u064a\u0631 \u062a\u0644\u0642\u0627\u0626\u064a)' : 'Height (m, Auto-Scale)'), 0.01, 10, 0.01, c.wh, (ARnow() ? '\u0645' : 'm')) +
            '<select id="scLwh" style="width:100%;min-height:36px;border-radius:8px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;font-size:14px;margin-top:4px;"><option value="">' + (ARnow() ? '\u0627\u0631\u062a\u0641\u0627\u0639\u0627\u062a \u0633\u0631\u064a\u0639\u0629...' : 'Quick heights...') + '</option>' + [0.01,0.02,0.05,0.1,0.15,0.2,0.3,0.5,1,2,3,5,10].map(v => '<option value="' + v + '">' + v + ' m</option>').join('') + '</select>' +
            sl('scLls', (ARnow() ? '\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0628\u064a\u0646 \u0627\u0644\u0633\u0637\u0648\u0631' : 'Line spacing'), 0.8, 3, 0.05, c.ls, '') +
            sl('scLox', (ARnow() ? '\u0625\u0632\u0627\u062d\u0629 \u0633 \u0645\u0646 \u0627\u0644\u0646\u0642\u0637\u0629 (\u2066px\u2069)' : 'Offset X from point (px)'), -60, 60, 1, c.ox, 'px') +
            sl('scLoy', (ARnow() ? '\u0625\u0632\u0627\u062d\u0629 \u0635 \u0645\u0646 \u0627\u0644\u0646\u0642\u0637\u0629 (\u2066px\u2069)' : 'Offset Y from point (px)'), -60, 60, 1, c.oy, 'px') +
            row('scLb', (ARnow() ? '\u0646\u0635 \u0639\u0631\u064a\u0636' : 'Bold text'), c.bold) + '</div>' +
            '<button id="scLcx" style="width:100%;min-height:42px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;">' + (ARnow() ? '\u0625\u0644\u063a\u0627\u0621' : 'Cancel') + '</button><button id="scLok" style="width:100%;min-height:46px;margin-top:10px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">OK</button></div>';
        document.body.appendChild(d);
        const g = id => document.getElementById(id);
        const old = localStorage.getItem(K), oldMode = (typeof txtMode !== 'undefined') ? txtMode : 'auto';
        const num = (id, d) => { const raw = (g(id + 'n') || {}).value; const v = (typeof window.SC_num === 'function') ? window.SC_num(raw) : parseFloat(raw); return isFinite(v) ? v : d; };
        const cfg = () => ({ wh: Math.max(0.005, num('scLhm', 0.1)), name: g('scLn').checked, z: g('scLz').checked, code: g('scLc').checked, px: num('scLp', 10), ls: num('scLls', 1.2), ox: num('scLox', 0), oy: num('scLoy', 0), bold: g('scLb').checked, cc: g('scCc').value, cn: g('scCn').value, cz: g('scCz').value });
        const setMode = m => { try { txtMode = m; if (window.setPref) setPref('txtMode', m); } catch (_) {} };
        const live = mode => { put(cfg()); if (mode) setMode(mode); try { showLabels = true; render(); } catch (_) {} };
        ['scLp', 'scLhm', 'scLls', 'scLox', 'scLoy'].forEach(i => {
            const r = g(i), n = g(i + 'n'), m = i === 'scLp' ? 'fixed' : (i === 'scLhm' ? 'auto' : null);
            r.oninput = () => { n.value = r.value; live(m); };
            n.oninput = n.onchange = () => { const v = parseFloat(n.value); if (isFinite(v)) { r.value = v; live(m); } };
        });
        g('scLwh').onchange = () => { const v = g('scLwh').value; if (v) { g('scLhm').value = v; g('scLhmn').value = v; live('auto'); } };
        ['scLc', 'scLn', 'scLz', 'scCc', 'scCn', 'scCz', 'scLb'].forEach(i => { g(i).oninput = () => live(); g(i).onchange = () => live(); });
        const restore = () => { try { if (old === null) localStorage.removeItem(K); else localStorage.setItem(K, old); setMode(oldMode); render(); } catch (_) {} };
        g('scLcx').onclick = () => { restore(); d.remove(); }; d.addEventListener('click', e => { if (e.target === d) { restore(); d.remove(); } });
        
        g('scLok').onclick = () => { put(cfg()); d.remove(); try { showLabels = true; render(); } catch (_) {} };
    };
})();

// ===== js/idinfo.js =====
// SurveyCAD Pro - ID POINT and DIST are REVIEW tools (AutoCAD ID / DIST): they SHOW a readout on the board and never
// create or save an entity. Readouts stay until cleared (Redraw or Esc).
(function () {
    const marks = []; window.SC_tempMarks = marks;
    const UL = () => { const u = ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm';
        let _ar = false; try { _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
        return _ar ? ({ mm: 'مم', cm: 'سم', in: 'بوصة', ft: 'قدم', m: 'م' })[u] : u; };
    const f = v => { const s = (+v).toFixed(typeof PRECISION === 'number' ? PRECISION : 3); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
    function pill() { const p = document.getElementById('scTmpClear'); if (p) p.remove(); } // v118: the CLEAR pill is removed. Readouts clear with Redraw (AutoCAD REDRAW removes blips), Esc, or when the next ID/DIST starts.
    function clear() { marks.length = 0; pill(); try { render(); } catch (_) {} try { cmdPrompt.innerText = 'READOUT CLEARED'; } catch (_) {} }
    window.SC_clearReadouts = clear;
    
    
    function box(txt, x, y, col) {
        ctx.save(); ctx.font = 'bold 12px ' + (window.SC_fontFamily || 'Arial'); ctx.direction = 'ltr'; ctx.textAlign = 'left';
        const lines = String(txt).split('\n'), w = Math.max.apply(null, lines.map(l => ctx.measureText(l).width)) + 10, h = lines.length * 15 + 6;
        let bx = Math.min(Math.max(4, x + 10), width - w - 4), by = Math.min(Math.max(4, y - h - 6), height - h - 4);
        ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(Math.min(Math.max(x, bx), bx + w), Math.min(Math.max(y, by), by + h)); ctx.stroke();
        ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(13,17,23,.95)'; lines.forEach((l, i) => ctx.strokeText(l, bx + 5, by + 15 + i * 15));
        ctx.fillStyle = '#e6edf3'; lines.forEach((l, i) => ctx.fillText(l, bx + 5, by + 15 + i * 15)); ctx.restore();
    }
    function draw() {
        /* v3513b: the board renderer of the dock layout leaves the context at the device-pixel scale when it finishes, so
           the readout was drawn at 2x its screen coordinates and landed outside the line it measures (measured with the
           reviewer's 80-point method: 0 of 80 points changed on board-1/board-3, 80 of 80 on an empty board). The readout
           sets the same transform the board uses, so its screen coordinates are the pixels it paints. */
        try { const _d = window.SC_dpr || 1; ctx.setTransform(_d, 0, 0, _d, 0, 0); } catch (_) {}
        marks.forEach(m => {
            const a = worldToScreen(m.a.e, m.a.n);
            // hide threshold: overlays keep a fixed screen size and simply disappear when zoomed out too far (DIST: line shorter than 30 px; ID: zoomed out 8x from the pick)
            const off = q => q.x < -20 || q.y < -20 || q.x > width + 20 || q.y > height + 20;
            /* v3512 (owner order 19 Dec, item 5): the two + marks are gone - the distance shows as an arrow only - and the
               ruler and its label are screen-sized, so a measurement is always visible at any zoom. It used to disappear
               completely when the two points fell within 30 px of each other, which is what a 12,730 m reading looks like
               on a 50,000-item board at zoom x0.0008: the toast had the number, the board had nothing. */
            const bb0 = m.b ? worldToScreen(m.b.e, m.b.n) : null;
            if (m.b ? (off(a) && off(bb0)) : off(a)) return;
            ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
            if (m.b) {
                const b = bb0;
                const px = Math.hypot(b.x - a.x, b.y - a.y);
                let th = Math.atan2(b.y - a.y, b.x - a.x);
                let ax = a.x, ay = a.y, bx = b.x, by = b.y;
                const MINPX = 26; // the ruler never shrinks below this on screen
                if (px < MINPX) { const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; const h = MINPX / 2; ax = cx - h * Math.cos(th); ay = cy - h * Math.sin(th); bx = cx + h * Math.cos(th); by = cy + h * Math.sin(th); }
                ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
                { const L = Math.hypot(bx - ax, by - ay), k = Math.min(12, L / 3); ctx.fillStyle = '#00e5ff'; [[ax, ay, th], [bx, by, th + Math.PI]].forEach(q => { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + k * Math.cos(q[2] + 0.35), q[1] + k * Math.sin(q[2] + 0.35)); ctx.lineTo(q[0] + k * Math.cos(q[2] - 0.35), q[1] + k * Math.sin(q[2] - 0.35)); ctx.closePath(); ctx.fill(); }); }
                let ang = th; if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
                const mx = (ax + bx) / 2, my = (ay + by) / 2;
                ctx.translate(mx, my); ctx.rotate(ang); ctx.font = 'bold 13px ' + (window.SC_fontFamily || 'Arial'); ctx.textAlign = 'center'; ctx.direction = 'ltr';
                const tw = ctx.measureText(m.dist).width;
                ctx.fillStyle = 'rgba(13,17,23,.85)'; ctx.fillRect(-tw / 2 - 4, -19, tw + 8, 17);
                ctx.fillStyle = '#00e5ff'; ctx.fillText(m.dist, 0, -5);
            }
            else box(m.text, a.x, a.y, '#00e5ff');
            ctx.restore();
        });
    }
    function drawIdMarkers() {
        /* v3437: this runs after every render and used to walk all 50,430 entities looking for ID labels. The count is
           cached and only recounted when the entity list itself changes (identity or length), so a board with no ID
           labels pays one compare instead of a full pass per frame. */
        const E = entities;
        if (window.SC_idMarkArr !== E || window.SC_idMarkLen !== E.length) {
            let c = 0; for (let i = 0; i < E.length; i++) if (E[i] && E[i].idLabel) c++;
            window.SC_idMarkN = c; window.SC_idMarkArr = E; window.SC_idMarkLen = E.length;
        }
        if (!window.SC_idMarkN) return;
        let any = false;
        for (let i = 0; i < E.length; i++) { const e = E[i]; if (!e.idLabel) continue; const q = worldToScreen(e.e, e.n); if (q.x < -20 || q.y < -20 || q.x > width + 20 || q.y > height + 20) continue;
            if (!any) { ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2; any = true; }
            ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 7); ctx.moveTo(q.x - 12, q.y); ctx.lineTo(q.x + 12, q.y); ctx.moveTo(q.x, q.y - 12); ctx.lineTo(q.x, q.y + 12); ctx.stroke(); }
        if (any) ctx.restore();
    }
    /* v3513: paint through the core frame's after-render hooks (see b1.js), not by wrapping window.render: in dock mode
       window.render is taken by another module after this file loads and the wrapper never ran, so a finished DIST drew
       nothing on the board. The hooks run at the end of every base frame, whoever owns render. */
    const _after = function () { try { if (marks.length) draw(); drawIdMarkers(); } catch (_) {} };
    (window.SC_afterRender = window.SC_afterRender || []).push(_after);
    /* v3513b (owner order 4, measured with the reviewer's 80-point method): in dock mode the board is drawn by a render
       that other modules keep REPLACING (b2.js assigns render, b3.js assigns render, bigperf assigns window.render), so a
       hook placed inside one implementation never ran - 0 hook calls after a render, and the DIST line measured 0 of 80
       sample points changed on board-1 and board-3 while an empty board measured 80 of 80. This wrapper installs itself on
       whatever render is current and re-installs every second if another module took it, so the readouts always paint
       after the last frame that was drawn. */
    (function () {
        function paint() { const h = window.SC_afterRender; if (!h) return; for (let i = 0; i < h.length; i++) { try { h[i](); } catch (_) {} } }
        function install() {
            const cur = window.render;
            if (typeof cur !== 'function' || cur.__scReadoutHook) return;
            const w = function () { const r = cur.apply(this, arguments); paint(); return r; };
            w.__scReadoutHook = 1;
            try { window.render = w; } catch (_) {}
            try { render = w; } catch (_) {}
        }
        install();
        try { setInterval(install, 1000); } catch (_) {}
    })();
    window.SC_idPick = function (pt, snap) {
        let z = snap && typeof snap.z === 'number' && isFinite(snap.z) ? snap.z : (typeof pt.z === 'number' && isFinite(pt.z) ? pt.z : undefined);
        // v262 (Main 17:56): a picked point that carries a Z must show it, not "Z --".
        if (z === undefined) { try { const m = entities.find(e => e && typeof e.z === 'number' && isFinite(e.z) && Math.abs(e.e - pt.e) < 0.005 && Math.abs(e.n - pt.n) < 0.005); if (m) z = m.z; } catch (_) {} }
        const zt = (typeof z === 'number') ? z.toFixed(3) : '--';
        const nm = snap && snap.id ? snap.id + ' ' : '';
        const txt = (snap && snap.id ? snap.id + '\n' : '') + 'E ' + f(pt.e) + '\nN ' + f(pt.n) + '\nZ ' + zt, one = txt.replace(/\n/g, '  ');
        if (entities.some(e => e.idLabel && e.e === pt.e && e.n === pt.n)) { cmdPrompt.innerText = window.SC_one('رقم: يوجد ليبل في هذا المكان (' + one + ')', 'ID: label already exists here (' + one + ')'); try { setPanMode(); cmdPrompt.innerText = 'ID: label already exists here (' + one + ')'; } catch (_) {} return; }
        const st = window.SC_drawingTextStyle ? SC_drawingTextStyle() : null;
        saveHistory();
        entities.push({ type: 'text', idLabel: true, e: pt.e, n: pt.n, z: +z || 0, text: txt, h: st ? st.h : 12 / scale, layer: st ? st.layer : 'DESIGN' });
        try { render(); } catch (_) {}
        try { setPanMode(); } catch (_) {} // ID POINT runs once per use, then ends (AutoCAD-style single pick; only COPY repeats)
        cmdPrompt.innerText = 'ID: ' + one + '  (text object added: Erase removes it; Clear ID labels removes all)';
    };
    window.SC_clearIdLabels = function () {
        const n = entities.filter(e => e.idLabel).length; if (!n) { cmdPrompt.innerText = 'No ID labels'; return; }
        saveHistory(); entities = entities.filter(e => !e.idLabel); selectedIndices.clear(); try { render(); } catch (_) {}
        cmdPrompt.innerText = 'CLEARED ' + n + ' ID label(s)';
    };
    // DIST: keep the measurement on the board after the result dialog
    if (typeof toolHandlers !== 'undefined' && toolHandlers.has('dist2d')) {
        const h = toolHandlers.get('dist2d');
        toolHandlers.set('dist2d', function (pt) {
            const first = (typeof stepPoints !== 'undefined' && stepPoints.length === 1) ? { e: stepPoints[0].e, n: stepPoints[0].n } : null;
            const r = h.apply(this, arguments);
            if (first) {
                const de = pt.e - first.e, dn = pt.n - first.n, d = Math.hypot(de, dn);
                let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
                { const lm = marks[marks.length - 1]; if (!(lm && lm.b && lm.b.e === pt.e && lm.b.n === pt.n)) marks.push({ a: first, b: { e: pt.e, n: pt.n }, dist: f(d) + ' ' + UL(), text: '' }); }
                try { const dz = (pt.z || 0) - (stepPoints.z0 || 0); cmdPrompt.innerText = window.SC_one('مسافة: المسافة = ' + f(d) + '، زاوية الاتجاه = ' + az + '، فرق X = ' + f(de) + '، فرق Y = ' + f(dn) + '  (عرض فقط، لم يُحفظ شيء)', 'DIST: Distance = ' + f(d) + ', Azimuth = ' + az + ', Delta X = ' + f(de) + ', Delta Y = ' + f(dn) + '  (display only, nothing saved)'); } catch (_) {}
                pill(); try { render(); } catch (_) {}
            }
            return r;
        });
    }
})();

// MEASURE > Distance = AutoCAD DIMALIGNED look: 1st point, 2nd point, dimension line location. Draws extension lines,
// the dimension line with arrowheads and the length centered above it, on layer DIMENSIONS. Normal entities (saved,
// exported as lines + text, erasable); one Undo removes the whole dimension.
(function () {
    if (typeof toolHandlers === 'undefined') return;
    toolHandlers.set('measDist', function (pt) {
        stepPoints.push({ e: pt.e, n: pt.n, z: pt.z || 0 });
        if (stepPoints.length === 1) { cmdPrompt.innerText = window.SC_one('بُعد مائل [٢/٣]: اختر أصل خط الامتداد الثاني', 'DIMALIGNED [2/3]: Pick 2nd extension line origin'); return; }
        if (stepPoints.length === 2) {
            const a = stepPoints[0], b = stepPoints[1];
            if (SC_tol.below(Math.hypot(b.e - a.e, b.n - a.n), SC_tol.M.POINT)) { stepPoints = [a]; cmdPrompt.innerText = window.SC_one('بُعد مائل: النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى', 'DIMALIGNED: the two points are the same, pick the 2nd point again'); return; }
            cmdPrompt.innerText = window.SC_one('بُعد مائل [٣/٣]: اختر موضع خط البُعد (اضغط على الجهة التي تريدها)', 'DIMALIGNED [3/3]: Pick the dimension line location (tap on the side you want)'); return;
        }
        const a = stepPoints[0], b = stepPoints[1], c = stepPoints[2]; stepPoints = new Array();
        const de = b.e - a.e, dn = b.n - a.n, L = Math.hypot(de, dn), ux = de / L, uy = dn / L, nx = -uy, ny = ux;
        let off = (c.e - a.e) * nx + (c.n - a.n) * ny; const sg = off >= 0 ? 1 : -1;
        /* v3574 (owner 21 Dec, item 11, option b): the label, the arrows and the gaps are sized from the dimension's own
           length (L/60) in DRAWING units, clamped to 9..16 screen px at the zoom it is drawn at, so the whole dimension
           looks proportional to the drawing and still reads, and it grows and shrinks with the zoom afterwards. */
        const px = 1 / (scale || 1);
        const _dimU = (function () {
            const raw = L / 60;
            const shown = raw * (scale || 1);
            const want = Math.min(16, Math.max(9, shown));
            return want / (scale || 1);
        })();
        const gap = _dimU * 0.35, over = _dimU * 0.6, ar = _dimU * 1.2;
        if (Math.abs(off) < _dimU * 0.5) off = sg * _dimU * 0.5;
        saveHistory();
        if (!layers.has('DIMENSIONS')) layers.set('DIMENSIONS', { color: '#00e5ff', visible: true, locked: false });
        const P = (e, n) => ({ e: e, n: n, z: 0 }), ln = (p1, p2) => entities.push({ type: 'line', p1: p1, p2: p2, layer: 'DIMENSIONS' });
        const A2 = P(a.e + nx * off, a.n + ny * off), B2 = P(b.e + nx * off, b.n + ny * off);
        ln(P(a.e + nx * sg * gap, a.n + ny * sg * gap), P(A2.e + nx * sg * over, A2.n + ny * sg * over));   // extension lines
        ln(P(b.e + nx * sg * gap, b.n + ny * sg * gap), P(B2.e + nx * sg * over, B2.n + ny * sg * over));
        ln(A2, B2);                                                                                         // dimension line
        const arrow = (tip, dir) => { const bx = tip.e + dir * ux * ar, by = tip.n + dir * uy * ar, w = ar / 3; ln(tip, P(bx + nx * w, by + ny * w)); ln(tip, P(bx - nx * w, by - ny * w)); };
        arrow(A2, 1); arrow(B2, -1);                                                                         // arrowheads
        let ang = Math.atan2(dn, de); if (SC_tol.above(ang, Math.PI / 2 + SC_tol.M.POINT) || !SC_tol.above(ang, -Math.PI / 2 + SC_tol.M.POINT)) ang += Math.PI;
        const Pr = typeof PRECISION === 'number' ? PRECISION : 3;
        /* v3574 (owner 21 Dec, item 5): the distance label is written in the board's own text format - the layer the
           board's texts actually live on, so it takes their colour and style instead of the cyan DIMENSIONS colour.
           The dimension lines keep the DIMENSIONS layer, and the label's size is unchanged (still measured separately). */
        let _layDom = null;
        try {
            const _lc = {};
            for (let _i = 0; _i < entities.length; _i++) { const _e = entities[_i]; if (!_e || _e.type !== 'text' || !_e.layer) continue; _lc[_e.layer] = (_lc[_e.layer] || 0) + 1; }
            let _lb = 0; for (const _k in _lc) { if (_lc[_k] > _lb) { _lb = _lc[_k]; _layDom = _k; } }
        } catch (_e2) { }
        entities.push({ type: 'text', text: (function(){ const s3 = L.toFixed(Pr); return /^-0(\.0*)?$/.test(s3) ? s3.slice(1) : s3; })() + ' ' + UL(), e: (A2.e + B2.e) / 2, n: (A2.n + B2.n) / 2, z: 0, angle: ang, anchor: sg > 0 || true ? 'mid' : 'mid', layer: _layDom || 'DIMENSIONS', h: _dimU, dim: 1 });
        let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
        const nz = x => { const s2 = x.toFixed(Pr); return /^-0(\.0*)?$/.test(s2) ? s2.slice(1) : s2; }; // v266: never print -0
        cmdPrompt.innerText = 'DIMALIGNED ' + nz(L) + ' ' + UL() + ' | Az ' + az + ' | dE ' + nz(de) + ' dN ' + nz(dn) + ' (layer DIMENSIONS)';
        try { render(); } catch (_) {}
    });
})();

// v274 (Main 13:01): every entity has a unique id. Ids already on an entity are never changed. A missing id is filled in right after
// the entity is created (render runs after every change) and again before every save and every undo snapshot.
(function () {
    const PFX = { point: 'P', line: 'L', pline: 'PL', rect: 'R', circle: 'C', arc: 'A', text: 'T', leader: 'LD', insert: 'B', block: 'B' };
    /* v3492: the pass is incremental. When the same entities array only grew (the usual case: a command appended a few
       entities), only the new ones are examined; the used/seen/max maps from the last full pass are reused. Any other
       change (a different array, a shrink, a restore) runs the full pass exactly as before. */
    /* v3526 (owner 20 Dec, speed): the incremental branch was limited to appends of under 500 entities, so the rebar
       import (thousands of entities arriving in one append) threw the maps away and walked the whole board again -
       151 ms on the 12.7 MB board, 51,846 entities. An append is an append at any size, so the limit is gone. The ids
       are identical: the whole board's id/type/layer signature is unchanged before and after. */
    const _inc = { arr: null, len: -1, used: null, seen: null, mx: null };
    /* v3776 (Main 23 Dec 06:41, speed): SC_ensureIds used to build one "type|id" string per entity plus one regex match
       array per entity, which showed up as 880-1034 ms of garbage collection on a 51,807-item board. The same test is now
       done on a packed number (entity-type code * 2^20 + the id's own number) with no allocation. Ids that are not
       <letters><digits> keep the old string test, so nothing that used to be caught is missed. The ids themselves are
       not touched. */
    const _tcd = Object.create(null); let _tcn = 0;
    function _tcode(t) { const k = String(t || ''); const v = _tcd[k]; if (v !== undefined) return v; _tcn++; _tcd[k] = _tcn; return _tcn; }
    function _enum(s) { const n = s.length; if (!n) return -1; let c = s.charCodeAt(0); if (!((c >= 65 && c <= 90) || (c >= 97 && c <= 122))) return -1; let i = 0; while (i < n) { c = s.charCodeAt(i); if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) i++; else break; } if (i >= n) return -1; let v = 0; for (let j = i; j < n; j++) { const d = s.charCodeAt(j); if (d < 48 || d > 57) return -1; v = v * 10 + (d - 48); if (v > 1048575) return -1; } return v; }
    function _ekey(t, id) { const v = _enum(String(id)); return v < 0 ? null : (_tcode(t) * 1048576 + v); }
    function _sHas(S, t, id) { const k = _ekey(t, id); return k === null ? S.s.has(String(t) + '|' + String(id)) : S.n.has(k); }
    function _sAdd(S, t, id) { const k = _ekey(t, id); if (k === null) S.s.add(String(t) + '|' + String(id)); else S.n.add(k); }
    function _pfxDigits(s, want) { const n = s.length, w = want.length; if (n <= w) return false; for (let i = 0; i < w; i++) if (s.charCodeAt(i) !== want.charCodeAt(i)) return false; for (let i = w; i < n; i++) { const d = s.charCodeAt(i); if (d < 48 || d > 57) return false; } return true; }
    function _pfxOther(s, own) { for (const t in PFX) { const v = PFX[t]; if (v && v !== own && _pfxDigits(s, v)) return true; } return false; }
    window.SC_ensureIds = function () {
        try {
            if (typeof entities === 'undefined' || !entities) return 0;
            if (_inc.used && _inc.arr === entities && entities.length >= _inc.len && entities.length - _inc.len < 200000) {
                _thaw();   /* v4122: a snapshot may hold these objects - clone before adding to them */
                const used = _inc.used, seen = _inc.seen, mx = _inc.mx;
                let added = 0;
                for (let i = _inc.len; i < entities.length; i++) {
                    const e = entities[i]; if (!e) continue;
                    if (e.id == null || e.id === '') {
                        const p = PFX[e.type] || String(e.type || 'E').toUpperCase().slice(0, 3);
                        let k = (mx[p] || 0) + 1; while (used.has(p + k)) k++;
                        mx[p] = k; e.id = p + k; used.add(e.id); _sAdd(seen, e.type, e.id); added++;
                    } else if (e.type !== 'point') {
                        const _sid = String(e.id);
                        if (PFX[e.type] && _pfxOther(_sid, PFX[e.type])) {
                            const p = PFX[e.type]; let k = (mx[p] || 0) + 1; while (used.has(p + k)) k++;
                            mx[p] = k; e.id = p + k; used.add(e.id); _sAdd(seen, e.type, e.id); added++;
                        } else {
                            if (_sHas(seen, e.type, e.id)) {
                                const p = PFX[e.type] || String(e.type || 'E').toUpperCase().slice(0, 3);
                                let k = (mx[p] || 0) + 1; while (used.has(p + k)) k++;
                                mx[p] = k; e.id = p + k; used.add(e.id); _sAdd(seen, e.type, e.id); added++;
                            } else { _sAdd(seen, e.type, e.id); used.add(String(e.id)); const _u = _enum(String(e.id)); if (_u >= 0) { let _pl = 0; const _s2 = String(e.id); while (_pl < _s2.length && !(_s2.charCodeAt(_pl) >= 48 && _s2.charCodeAt(_pl) <= 57)) _pl++; const _pf = _s2.slice(0, _pl); mx[_pf] = Math.max(mx[_pf] || 0, _u); } }
                        }
                    }
                }
                _inc.len = entities.length;
                return added;
            }
            let miss = null; const seen = { n: new Set(), s: new Set() };
            /* v4122: when the registry is known to be older than this list (the list shrank, or it is a different array),
               used/mx are collected in THIS walk instead of a second one - that keeps the cost of a delete near what it was
               while still leaving an exact registry for an undo snapshot to carry. */
            const _need = !!(_inc.used && (_inc.arr !== entities || _inc.len !== entities.length));
            let _u0 = _need ? new Set() : null, _m0 = _need ? {} : null;
            // a COPY / MIRROR / TRIM piece is a clone of its source and carries the same id: for non-point entities the later one gets a new id.
            // Points keep their ids verbatim (duplicate point numbers in survey files are the user's data and are reported elsewhere).
            for (let i = 0; i < entities.length; i++) {
                const e = entities[i]; if (!e) continue;
                if (e.id == null || e.id === '') { (miss || (miss = [])).push(e); continue; }
                const _sid = String(e.id);
                if (_u0) { _u0.add(_sid); const _uu = _enum(_sid); if (_uu >= 0) { let _pp = 0; while (_pp < _sid.length && !(_sid.charCodeAt(_pp) >= 48 && _sid.charCodeAt(_pp) <= 57)) _pp++; const _pf0 = _sid.slice(0, _pp); _m0[_pf0] = Math.max(_m0[_pf0] || 0, _uu); } }
                if (e.type !== 'point') { if (PFX[e.type] && _pfxOther(_sid, PFX[e.type])) { e.id = ''; (miss || (miss = [])).push(e); continue; } if (_sHas(seen, e.type, e.id)) { e.id = ''; (miss || (miss = [])).push(e); } else _sAdd(seen, e.type, e.id); }
            }
            if (!miss) {
                /* v4122: the registry has to stay an exact function of the entity list, because an undo snapshot carries it
                   (SC_ensureIdsState) and a restore installs it. This used to return here and leave used/mx older than the
                   list after a removal - which is why a redo could not give a new entity the number the board would have
                   given before this change. */
                if (!_u0) { if (_inc.used && _inc.arr === entities && _inc.len === entities.length) return 0; _u0 = new Set(); _m0 = {}; for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.id != null && e.id !== '') { const _s0 = String(e.id); _u0.add(_s0); const _u1 = _enum(_s0); if (_u1 >= 0) { let _p0 = 0; while (_p0 < _s0.length && !(_s0.charCodeAt(_p0) >= 48 && _s0.charCodeAt(_p0) <= 57)) _p0++; const _f0 = _s0.slice(0, _p0); _m0[_f0] = Math.max(_m0[_f0] || 0, _u1); } } } }
                _inc.arr = entities; _inc.len = entities.length; _inc.used = _u0; _inc.mx = _m0; _inc.seen = seen;
                return 0;
            }
            const used = new Set(); const mx = {};
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.id != null && e.id !== '') { const _s = String(e.id); used.add(_s); const _u = _enum(_s); if (_u >= 0) { let _pl = 0; while (_pl < _s.length && !(_s.charCodeAt(_pl) >= 48 && _s.charCodeAt(_pl) <= 57)) _pl++; const _pf = _s.slice(0, _pl); mx[_pf] = Math.max(mx[_pf] || 0, _u); } } }
            miss.forEach(e => {
                const p = PFX[e.type] || String(e.type || 'E').toUpperCase().slice(0, 3);
                let k = (mx[p] || 0) + 1; while (used.has(p + k)) k++;
                mx[p] = k; e.id = p + k; used.add(e.id);
            });
            try { _inc.arr = entities; _inc.len = entities.length; _inc.used = used; _inc.mx = mx; const sn = { n: new Set(), s: new Set() }; for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.id != null && e.id !== '' && e.type !== 'point') _sAdd(sn, e.type, e.id); } _inc.seen = sn; } catch (_) { _inc.used = null; }
            return miss.length;
        } catch (_) { return 0; }
    };
    /* v3409: render runs on every pan frame, and the id pass walked every entity each time (12% of pan CPU on a 25k drawing).
       It is skipped when the drawing is unchanged since the last pass that found nothing missing; SAVE and the undo snapshot
       always run the full pass, so no id is ever missed where it matters. Nothing about the ids themselves changed. */
    const _idCache = { arr: null, len: -1, clean: false };
    window.SC_ensureIdsReset = function () { _inc.arr = null; _inc.len = -1; _inc.used = null; _idCache.clean = false; };
    /* v3545 (speed: delete rebuilt every id on the board): a delete builds a new array of the SAME objects with the same ids,
       so the incremental state is still true - only the array identity changed, which used to force the full 51,846-entity
       re-scan. The owner of the new array hands it over here and the next id pass continues from its end. A removed id stays
       in the used set, so it is never handed out again. */
    window.SC_ensureIdsAdopt = function (arr) { try { if (!_inc.used || !arr) return false; _inc.arr = arr; _inc.len = arr.length; return true; } catch (e) { return false; } };
    /* v4122 (speed, undo/redo only): the id registry is a pure function of the entity list, so an undo snapshot carries it
       and a restore installs it instead of re-walking 51,806 entities (measured 145 ms of a 150 ms restore at x8, and the
       walk changed nothing). The registry is copy-on-write: a snapshot holds the CURRENT objects and _inc.frozen counts
       those holders, so the next id the pass assigns clones them once instead of mutating what a snapshot still points at.
       Install refuses (and the normal full pass runs, exactly as before) when the state was not taken from that very list
       or when an entity in it still lacks an id - so a new entity gets exactly the number this board would have given
       before this change, with no id created, changed or recycled differently. */
    function _thaw() {
        if (!_inc.frozen) return;
        try {
            _inc.used = new Set(_inc.used);
            _inc.seen = { n: new Set(_inc.seen ? _inc.seen.n : []), s: new Set(_inc.seen ? _inc.seen.s : []) };
            _inc.mx = Object.assign({}, _inc.mx);
        } catch (_) { }
        _inc.frozen = 0;
    }
    window.SC_ensureIdsState = function (arr) {
        try {
            if (!_inc.used || !arr || _inc.arr !== arr || _inc.len !== arr.length) return null;
            _inc.frozen = (_inc.frozen || 0) + 1;
            return { used: _inc.used, seen: _inc.seen, mx: _inc.mx };
        } catch (_) { return null; }
    };
    window.SC_ensureIdsInstall = function (st, arr) {
        try {
            if (!st || !st.used || !st.mx || !arr) return false;
            for (let i = 0; i < arr.length; i++) { const e = arr[i]; if (e && (e.id == null || e.id === '')) return false; }
            _inc.arr = arr; _inc.len = arr.length;
            _inc.used = st.used; _inc.seen = st.seen || { n: new Set(), s: new Set() }; _inc.mx = st.mx;
            _inc.frozen = (_inc.frozen || 0) + 1;   /* shared with the snapshot it came from: the next add clones */
            _idCache.arr = arr; _idCache.len = arr.length; _idCache.clean = true;
            return true;
        } catch (_) { return false; }
    };
    const wrap = name => { const o = window[name]; if (typeof o !== 'function' || o.__ids) return; const w = function () {
        try {
            const arr = (typeof entities !== 'undefined') ? entities : null;
            if (!(_idCache.clean && arr === _idCache.arr && arr && arr.length === _idCache.len)) {
                const miss = window.SC_ensureIds();
                _idCache.arr = arr; _idCache.len = arr ? arr.length : -1; _idCache.clean = (miss === 0);
            }
        } catch (_) { try { window.SC_ensureIds(); } catch (_) {} }
        return o.apply(this, arguments); }; w.__ids = 1; window[name] = w; };
    setTimeout(() => { wrap('render'); wrap('saveHistory'); }, 0);
    window.addEventListener('load', () => setTimeout(() => { wrap('render'); wrap('saveHistory'); }, 500));
    try { const D = window.SC_dwg; if (D && typeof D.saveCurrent === 'function' && !D.saveCurrent.__ids) { const o = D.saveCurrent; D.saveCurrent = function () { window.SC_ensureIds(); return o.apply(this, arguments); }; D.saveCurrent.__ids = 1; } } catch (_) { }
})();

// v274 (Main 13:03): Undo / Redo replace the old success message with the current state ("1 item (1 point)" after the undo, not "POINT P1 ADDED").
(function () {
    function wrapUR() {
        ['undo', 'redo'].forEach(name => {
            const o = window[name]; if (typeof o !== 'function' || o.__st) return;
            const w = function () {
                /* v3970: a leftover pick point is not a running command. With no command armed (the app sits in
                   select/pan) the undo/redo message must be written even if a point was left behind - measured: a
                   leftover point silenced all three undos and all three redos. A command that is really running
                   still keeps its own message, exactly as before. */
                const picking = (typeof stepPoints !== 'undefined' && stepPoints.length > 0)
                    && !(typeof activeTool === 'undefined' || activeTool === 'select' || activeTool === 'pan');
                /* v4070 (Main 07:23): with nothing on the stack undo/redo change nothing, so the state line ("0 items")
                   was a second, wrong answer. The press says there is no step instead. */
                let _n0 = (name === 'undo') ? ((typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0)
                                              : ((typeof redoStack !== 'undefined' && redoStack) ? redoStack.length : 0);
                if (window.__scOpening) _n0 = 0;   /* v4078: a file is opening - the press is a no-op and says so */
                const r = o.apply(this, arguments);
                try {
                    if (!picking && _n0 === 0) {
                        const _ar0 = !!(window.SC_lang && SC_lang() === 'ar');
                        cmdPrompt.innerText = _ar0 ? (name === 'undo' ? 'لا توجد خطوة للتراجع' : 'لا توجد خطوة للإعادة')
                                                   : (name === 'undo' ? 'Nothing to undo' : 'Nothing to redo');
                    } else if (!picking) {
                        const n = entities.length, pts = entities.filter(e => e.type === 'point').length, ar = !!(window.SC_lang && SC_lang() === 'ar');
                        cmdPrompt.innerText = ar ? ((name === 'undo' ? 'تم التراجع' : 'تمت الإعادة') + ': ' + n + ' عنصر (' + pts + ' نقطة)')
                            : ((name === 'undo' ? 'UNDO' : 'REDO') + ': ' + n + (n === 1 ? ' item' : ' items') + ' (' + pts + (pts === 1 ? ' point' : ' points') + ')');
                    }
                } catch (_) { }
                return r;
            };
            w.__st = 1; window[name] = w;
        });
    }
    window.addEventListener('load', () => setTimeout(wrapUR, 800));
})();

// ===== js/measure2.js =====
const UL = () => { const u = ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm';
        let _ar = false; try { _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { }
        return _ar ? ({ mm: 'مم', cm: 'سم', in: 'بوصة', ft: 'قدم', m: 'م' })[u] : u; };
// MEASURE > two separate distance commands. Each result stays on the drawing as normal entities
// (saved, exported, undo removes only the last one) until the user deletes it.
//   dist2d: plan (horizontal) distance only.   dist3d: slope distance with dZ and slope %.
// Z convention: a stored Z is a real elevation, 0.000 included (a benchmark at RL 0 is real). Only truly missing Z (undefined / null / NaN) means "no elevation": the slope command says so and shows no 3D numbers then.
(function () {
    if (typeof toolHandlers === 'undefined') return;
    const Pr = () => (typeof PRECISION === 'number' ? PRECISION : 3);
    const fz = (v, p) => { const s = v.toFixed(p); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
    function ensureLayer(name, color) { try { if (!layers.has(name)) layers.set(name, { color: color, visible: true, locked: false }); } catch (_) {} }
    function hasZ(z) { return typeof z === 'number' && isFinite(z); }
    function addDim(a, b, label, layer, color) {
        const de = b.e - a.e, dn = b.n - a.n, L = Math.hypot(de, dn);
        const ux = de / L, uy = dn / L, nx = -uy, ny = ux, px = 1 / (scale || 1), ar = 10 * px, w = ar / 3;
        ensureLayer(layer, color);
        const P = (e, n) => ({ e: e, n: n, z: 0 }), ln = (p1, p2) => entities.push({ type: 'line', p1: p1, p2: p2, layer: layer, meas: true });
        ln(P(a.e, a.n), P(b.e, b.n));
        const arrow = (tip, dir) => { const bx = tip.e + dir * ux * ar, by = tip.n + dir * uy * ar; ln(P(tip.e, tip.n), P(bx + nx * w, by + ny * w)); ln(P(tip.e, tip.n), P(bx - nx * w, by - ny * w)); };
        arrow(a, 1); arrow(b, -1);
        let ang = Math.atan2(dn, de); if (SC_tol.above(ang, Math.PI / 2 + SC_tol.M.POINT) || !SC_tol.above(ang, -Math.PI / 2 + SC_tol.M.POINT)) ang += Math.PI;
        const off = 8 * px;
        entities.push({ type: 'text', text: label, e: (a.e + b.e) / 2 + nx * off * (Math.cos(ang) * ux + Math.sin(ang) * uy >= 0 ? 1 : -1), n: (a.n + b.n) / 2 + ny * off * (Math.cos(ang) * ux + Math.sin(ang) * uy >= 0 ? 1 : -1), z: 0, angle: ang, anchor: 'mid', layer: layer, meas: true });
    }
    // DIST is a readout: temporary marks drawn at a fixed screen size (arrows, line, label), cleared on Redraw / Esc / the next DIST. Nothing is stored in the drawing.
    function putMark(a, b, label) {
        const M = window.SC_tempMarks; if (!M) return false;
        M.push({ a: { e: a.e, n: a.n }, b: { e: b.e, n: b.n }, dist: label, text: '' }); return true;
    }
    function make(kind) {
        // v271 (Main 09:05): a tap on a stored point arrives without z (the snap only carries e,n), so DIST 3D said
        // "Z is missing" on points that have one. Read z from the point entity under the tap.
        const zAt = p => {
            if (hasZ(p.z)) return p.z;
            let bz, bd = Infinity;
            for (let i = 0; i < entities.length; i++) {
                const en = entities[i]; if (en.type !== 'point' || !hasZ(en.z)) continue;
                const d = Math.hypot(en.e - p.e, en.n - p.n);
                if (d < bd) { bd = d; bz = en.z; }
            }
            const tol = 12 / (typeof scale === 'number' && scale > 0 ? scale : 1);
            return bd <= tol ? bz : undefined;
        };
        return function (pt) {
            try { window.__scD3Toast = ''; } catch (_) { }   /* v4095: the shortened notice belongs to one measurement only */
            stepPoints.push({ e: pt.e, n: pt.n, z: zAt(pt) });
            const T = (function(){ var a=false; try{ a=document.documentElement.getAttribute('data-sc-lang')==='ar'; }catch(e){} return a ? (kind === '2d' ? 'مسافة أفقية' : 'مسافة مائلة') : (kind === '2d' ? 'DIST 2D' : 'DIST 3D (SLOPE)'); })();
            if (stepPoints.length === 1) { cmdPrompt.innerText = window.SC_one(T + ' [٢/٢]: اختر النقطة الثانية', T + ' [2/2]: Pick 2nd point'); return; }
            const a = stepPoints[0], b = stepPoints[1]; stepPoints = new Array();
            const de = b.e - a.e, dn = b.n - a.n, hd = Math.hypot(de, dn), p = Pr();
            if (SC_tol.below(hd, SC_tol.M.POINT)) { stepPoints = [a]; cmdPrompt.innerText = window.SC_one(T + ': مسافة صفر — النقطتان نفس المكان. اختر النقطة الثانية مرة أخرى', T + ': ZERO DISTANCE - the two points are the same. Pick the 2nd point again'); return; } // keep the 1st point armed so the completion wrapper does not wipe the message and drop to select
            let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
            if (kind === '2d') {
                if (!putMark(a, b, hd.toFixed(p) + ' ' + UL())) { saveHistory(); addDim(a, b, hd.toFixed(p) + ' ' + UL(), 'MEASURE-2D', '#00e5ff'); }
                cmdPrompt.innerText = window.SC_one('المسافة الأفقية = ' + hd.toFixed(p) + ' ' + UL() + ' | السمت ' + az + ' | فرق شرق ' + fz(de, p) + ' فرق شمال ' + fz(dn, p) + ' ' + UL() + '. اختر النقطة الأولى للتالي، أو إنهاء', 'DIST 2D = ' + hd.toFixed(p) + ' ' + UL() + ' | Az ' + az + ' | dE ' + fz(de, p) + ' dN ' + fz(dn, p) + ' ' + UL() + '. Pick 1st point for the next, or FINISH');
            } else if (hasZ(a.z) && hasZ(b.z)) {
                const dz = b.z - a.z, sd = Math.hypot(hd, dz), sl = dz / hd * 100;
                if (!putMark(a, b, sd.toFixed(p) + ' ' + UL() + '  dZ ' + fz(dz, 3) + '  ' + fz(sl, 2) + '%')) { saveHistory(); addDim(a, b, sd.toFixed(p) + ' ' + UL() + '  dZ ' + fz(dz, 3) + '  ' + fz(sl, 2) + '%', 'MEASURE-3D', '#ffd54f'); }
                cmdPrompt.innerText = window.SC_one('المسافة المائلة = ' + sd.toFixed(p) + ' ' + UL() + ' | فرق المنسوب ' + fz(dz, 3) + ' | الانحدار ' + fz(sl, 2) + '%. اختر النقطة الأولى للتالي، أو إنهاء', 'DIST 3D = ' + sd.toFixed(p) + ' ' + UL() + ' | dZ ' + fz(dz, 3) + ' | slope ' + fz(sl, 2) + '%. Pick 1st point for the next, or FINISH');
            } else {
                const which = (!hasZ(a.z) && !hasZ(b.z)) ? 'both points' : (!hasZ(a.z) ? 'the 1st point' : 'the 2nd point');
                try { window.__scD3Toast = ''; } catch (_) { }
                if (!putMark(a, b, hd.toFixed(p) + ' ' + UL())) { saveHistory(); addDim(a, b, hd.toFixed(p) + ' ' + UL(), 'MEASURE-3D', '#ffd54f'); }
                /* v3952 (Main 27 Dec 02:48): the Arabic branch was written by hand here, so the two words it builds
                   around the numbers - the point that has no Z, and the unit - stayed English ("... غير موجود عند
                   the 2nd point ... المسافة الأفقية 258.227 m"). The sentence is now built once, in English, and the
                   Arabic comes from the same rule table 2D already goes through (the DIST 3D Z-missing rule in this
                   file: 'both points' -> النقطتين, 'm' -> م). No new wording: if the table has no answer the previous
                   Arabic sentence is used exactly as it was. English mode is untouched. */
                /* v4095 (owner order via Main 09:09, "شيلها"): the sentence that says a point has no Z is removed from the
                   notice the user sees above the command bar. The number and its unit stay exactly as they were - the text
                   kept is the plan-distance part of the same sentence, cut out of it (no new wording), and the command
                   line itself is untouched. */
                const _d3en = 'DIST 3D: Z is missing at ' + which + '. Slope distance, dZ and slope % not computed. Plan distance ' + hd.toFixed(p) + ' ' + UL();
                let _d3ar = ''; try { _d3ar = (window.SC_arPromptB4 ? window.SC_arPromptB4(_d3en) : '') || ''; } catch (_) { }
                if (!_d3ar) _d3ar = 'مسافة مائلة: المنسوب Z غير موجود عند ' + which + '. المسافة المائلة وفرق المنسوب والنسبة لم تُحسب. المسافة الأفقية ' + hd.toFixed(p) + ' ' + UL();
                /* v4096 (Main 09:13, owner order 07:19 "احذف جملة Z missing خالص" = from every place): the command line
                   now shows exactly the same words the notice shows - the plan-distance part cut out of the same sentence,
                   no new wording, number and unit untouched. The language is picked by the same SC_one() the app already
                   uses, so both surfaces can never disagree. */
                const _shown = window.SC_one(_d3ar, _d3en);
                let _short = _shown;
                try {
                    let _k = _shown.indexOf('\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0627\u0644\u0623\u0641\u0642\u064a\u0629');
                    if (_k < 0) _k = _shown.indexOf('Plan distance');
                    if (_k >= 0) _short = _shown.slice(_k);
                } catch (_) { }
                window.__scD3Toast = _short;
                cmdPrompt.innerText = _short;
            }
            try { if (window.SC_toast) SC_toast(window.__scD3Toast || cmdPrompt.innerText.replace(/\. Pick 1st point.*$/, ''), 7000); } catch (_) {}
            try { render(); } catch (_) {}
        };
    }
    toolHandlers.set('dist2d', make('2d'));
    toolHandlers.set('dist3d', make('3d'));
})();

// Angle and Area results stay on the drawing too (layers MEASURE-ANGLE / MEASURE-AREA), saved with the drawing.
(function () {
    if (typeof toolHandlers === 'undefined') return;
    const Pr = () => (typeof PRECISION === 'number' ? PRECISION : 3);
    function ensureLayer(name, color) { try { if (!layers.has(name)) layers.set(name, { color: color, visible: true, locked: false }); } catch (_) {} }
    const oa = toolHandlers.get('angle3');
    if (oa) toolHandlers.set('angle3', function (pt) {
        const three = stepPoints.length === 2 ? [stepPoints[0], stepPoints[1], pt] : null;
        window.__scAngle3Refused = false;
        const r = oa.apply(this, arguments);
        if (three && !window.__scAngle3Refused) {
            const [p1, v, p2] = three, px = 1 / (scale || 1);
            const a1 = Math.atan2(p1.n - v.n, p1.e - v.e), a2 = Math.atan2(p2.n - v.n, p2.e - v.e);
            let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
            const deg = Math.abs(d) * 180 / Math.PI, rad = 30 * px, n = Math.max(6, Math.ceil(deg / 5)), arc = [];
            for (let i = 0; i <= n; i++) { const a = a1 + d * i / n; arc.push({ e: v.e + rad * Math.cos(a), n: v.n + rad * Math.sin(a), z: 0 }); }
            ensureLayer('MEASURE-ANGLE', '#ff80ab'); saveHistory();
            entities.push({ type: 'line', p1: { e: v.e, n: v.n, z: 0 }, p2: { e: p1.e, n: p1.n, z: 0 }, layer: 'MEASURE-ANGLE', meas: true });
            entities.push({ type: 'line', p1: { e: v.e, n: v.n, z: 0 }, p2: { e: p2.e, n: p2.n, z: 0 }, layer: 'MEASURE-ANGLE', meas: true });
            entities.push({ type: 'pline', pts: arc, closed: false, layer: 'MEASURE-ANGLE', meas: true });
            const am = a1 + d / 2;
            entities.push({ type: 'text', text: formatDegToDMS(deg), e: v.e + rad * 1.9 * Math.cos(am), n: v.n + rad * 1.9 * Math.sin(am), z: 0, angle: 0, anchor: 'mid', layer: 'MEASURE-ANGLE', meas: true });
            /* v3907 (Main 26 Dec 17:06): the angle ended on its last point without any completion line - it is a
               multi-step command like LINE and CIRCLE, so it gets the same stamp. The stamp text is the same one
               finishCycle uses, so the Arabic table turns it into «تم: زاوية (ثلاث نقاط د/ق/ث)». */
            try { cmdPrompt.innerText = 'DONE: Angle (3-Pts DMS)'; } catch (_) {}
            try { render(); } catch (_) {}
        }
        return r;
    });
    let geom = null;
    function wrap(name, cap) { const o = toolHandlers.get(name); if (typeof o === 'function') toolHandlers.set(name, function () { geom = null; try { cap.apply(this, arguments); } catch (_) {} return o.apply(this, arguments); }); }
    wrap('areaPts_finish', () => { if (stepPoints.length >= 3) geom = stepPoints.map(p => ({ e: p.e, n: p.n, z: 0 })); });
    wrap('areaBound', pt => { const h = window.SC_areaPick && window.SC_areaPick(pt); if (h && h.ent) { const en = h.ent; if (en.type === 'circle') { const n = 72, c = en.center; geom = []; for (let i = 0; i < n; i++) geom.push({ e: c.e + en.radius * Math.cos(2 * Math.PI * i / n), n: c.n + en.radius * Math.sin(2 * Math.PI * i / n), z: 0 }); } else if (en.pts) geom = en.pts.map(p => ({ e: p.e, n: p.n, z: 0 })); } });
    const ro = window.reportAreaUnits;
    window.reportAreaUnits = function (a, p) {
        const g = geom; geom = null;
        if (g && g.length >= 3) {
            ensureLayer('MEASURE-AREA', '#69f0ae'); saveHistory();
            entities.push({ type: 'pline', pts: g, closed: true, layer: 'MEASURE-AREA', meas: true });
            let ce = 0, cn = 0; g.forEach(q => { ce += q.e; cn += q.n; });
            entities.push({ type: 'text', text: a.toFixed(Pr()) + ' ' + UL() + '\u00b2  P ' + p.toFixed(Pr()) + ' ' + UL(), e: ce / g.length, n: cn / g.length, z: 0, angle: 0, anchor: 'mid', layer: 'MEASURE-AREA', meas: true });
        }
        return ro.apply(this, arguments);
    };
})();
