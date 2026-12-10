// v273 bundle 4/5 - concatenated in index.html order; each file below is unchanged.

// ===== js/bilabel.js =====
// Bilingual labels: the English label stays as it is; a small Arabic line is drawn under it (CSS ::after from data-ar).
// Text content is never changed, so layout, ids and every handler stay the same. Matches the exact English label only.
(function () {
    const AR = {
        'Select': 'تحديد', 'Pan': 'تحريك', 'Undo': 'تراجع', 'Redo': 'إعادة', 'Zoom All': 'عرض الكل', 'Redraw': 'إعادة رسم',
        'ID POINT': 'تعريف نقطة', 'DIST': 'مسافة', 'Home': 'الرئيسية', 'Draw': 'رسم', 'Edit': 'تعديل', 'Measure': 'قياس',
        'Points': 'نقاط', 'Snap': 'التقاط', 'COGO': 'COGO', 'GPS Options': 'خيارات الموقع', 'Field': 'ميداني', 'Data': 'بيانات',
        'Layers': 'طبقات', 'Area': 'مساحة', 'Color': 'لون', 'Size': 'حجم', 'Text': 'نص', 'Enter': 'إدخال'
    };
    Object.assign(AR, {"Open a file": "فتح ملف", "Save As...": "حفظ باسم...", "Import": "استيراد", "Export": "تصدير", "Save copy to Downloads": "حفظ نسخة في التنزيلات", "Notes": "الملاحظات", "Tools": "أدوات", "Untitled": "بدون عنوان", "Survey": "مساحة", "＋ New Board": "＋ لوحة جديدة", "Open File": "فتح ملف", "New Folder": "مجلد جديد", "Favorite": "إضافة للمفضلة", "Remove favorite": "إزالة من المفضلة", "Move to folder": "نقل إلى مجلد", "Share": "مشاركة", "Join": "دمج", "New": "جديد", "Open": "فتح", "Drawings": "الرسومات", "Save": "حفظ", "Save As": "حفظ باسم", "Rename Project": "إعادة تسمية المشروع", "Export Board PDF": "تصدير اللوحة PDF", "Close": "إغلاق", "Pick Points": "اختيار نقاط", "Boundary": "حدود", "Multiple Parcels": "قطع متعددة", "Area of Selected": "مساحة المحدد", "Subtract Areas": "طرح المساحات", "Area by Coordinates": "مساحة بالإحداثيات", "Parcel Table": "جدول القطع", "Height / Depth: OFF": "الارتفاع / العمق: إيقاف", "Grid Volumes": "حجوم الشبكة", "End Area Volumes": "حجوم المقاطع", "Stakeout (Az & Dist)": "توقيع (سمت ومسافة)", "Stakeout (Angle & Dist)": "التوقيع (زاوية ومسافة)", "Stakeout (Delta dE,dN)": "التوقيع (فرق شرقي وشمالي)", "Stakeout (Offset 2-Pts)": "توقيع (إزاحة بنقطتين)", "Stakeout (Line Sta/Off)": "توقيع (محطة وإزاحة على خط)", "Offset by Interval (Sta)": "إزاحة بفترات (محطات)", "Offset by Target Area": "إزاحة بمساحة مطلوبة", "Perp Drop Pt on Line": "إسقاط عمودي على خط", "Station & Offset Query": "استعلام محطة وإزاحة", "Divide Line (Equal)": "تقسيم خط (متساوي)", "Line-Line Intersect": "تقاطع خطين", "2-Point Resection": "تقاطع خلفي بنقطتين", "Z-Interpolate": "استيفاء المنسوب", "Import Points": "استيراد نقاط", "Export Points": "تصدير نقاط", "Point Table": "جدول النقاط", "Paste": "لصق", "Check Duplicates": "فحص النقاط المكررة", "Point Size (PDSIZE)": "حجم النقطة (PDSIZE)", "Save Points": "حفظ النقاط", "Board Info": "معلومات اللوحة", "Layers & Selection": "الطبقات والتحديد", "Labels": "التسميات", "Label Fields": "حقول التسمية", "Traverse": "مضلع (المضلع)", "Leveling": "المناسيب", "Coord Converter": "محول الإحداثيات", "Point (Pick / E,N,Z)": "نقطة (اختيار / E,N,Z)", "Line (2-Pts / Snap)": "خط (نقطتان / التقاط)", "Polyline": "خط متعدد", "Rectangle (2-Pts)": "مستطيل (نقطتان)", "Rotated Rect (3-Pts)": "مستطيل مائل (3 نقاط)", "Circle (Center+R)": "دائرة (مركز + نصف قطر)", "Circle (2-Pts Dia)": "دائرة (قطر بنقطتين)", "Arc (3-Pts)": "قوس (3 نقاط)", "Offset (Parallel)": "إزاحة (موازي)", "Leader Note": "ملاحظة بسهم", "Precision (decimals)": "الدقة (كسور عشرية)", "Move Item": "نقل عنصر", "Copy": "نسخ", "Rotate": "تدوير", "Mirror": "مرآة", "Scale": "تحجيم", "Modify Point (E,N,Z)": "تعديل نقطة (E,N,Z)", "Delete Item / ID Tag": "حذف عنصر / رقم النقطة", "Trim Line": "قص خط", "Extend Line": "مد خط", "2D Dist & Azimuth": "مسافة أفقية وسمت", "3D Slope Dist & %": "مسافة مائلة ونسبة %", "Chainage (Cumul)": "التراكمي (Chainage)", "Angle (3-Pts DMS)": "زاوية (3 نقاط د/ق/ث)", "Perp Dist to Line": "مسافة عمودية على خط", "Update": "تحديث", "File": "ملف", "Recent": "الأخيرة", "Favorites": "المفضلة", "All": "الكل", "Files": "الملفات", "No boards yet. Tap +": "لا توجد لوحات بعد. اضغط +"});
    Object.assign(AR, {"Help": "مساعدة", "Reset layout": "إعادة ضبط التخطيط", "Auto (Arial + Arabic)": "تلقائي (Arial + عربي)", "Naskh (Arabic classic)": "نسخ (كلاسيكي)", "Kufi (Arabic modern)": "كوفي (حديث)", "Sans Arabic (clean)": "عربي بسيط", "Mono (CAD style)": "أحادي (نمط CAD)", "OK": "موافق", "Cancel": "إلغاء", "Area by Coordinates": "مساحة بالإحداثيات", "Calculate": "احسب", "Calculate and draw on board": "احسب وارسم على اللوحة", "End Area Volumes": "حجوم المقاطع", "Pick Points": "اختيار نقاط", "Boundary": "حدود", "Multiple Parcels": "قطع متعددة", "Map Zone (UTM)": "نطاق الخريطة (UTM)", "Home (no folder)": "الرئيسية (بدون مجلد)", "Delete": "حذف", "Rename": "إعادة تسمية", "Move to": "نقل إلى", "Location": "الموقع", "Default font": "الخط الافتراضي", "Cell dX (m)": "بعد الخلية dX (م)", "Cell dY (m)": "بعد الخلية dY (م)", "Formation level (m)": "منسوب التشكيل (م)", "Shrink % (fill)": "الانكماش % (ردم)", "Swell % (cut)": "الانتفاخ % (حفر)", "Point size in meters (Absolute Units)": "حجم النقطة بالمتر (وحدات مطلقة)", "Min accuracy to record (filter weak fixes)": "أقل دقة للتسجيل (تجاهل القراءات الضعيفة)", "Auto-record every (track mode)": "تسجيل تلقائي كل (وضع المسار)", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Target Map Zone (For Google Earth / Maps.me):": "نطاق الخريطة الهدف (Google Earth / Maps.me):", "Grid Volumes": "حجوم الشبكة", "Don't save": "لا تحفظ", "Save": "حفظ"});

    // Arabic second line for the running command's prompt (phrase table; unmatched parts such as numbers and IDs are kept).
    const PR = [["SELECT: drag RIGHT = WINDOW.*Tap = pick\\.", "تحديد: اسحب لليمين = نافذة (أزرق، العناصر بالكامل جوّاها)، اسحب لليسار = تقاطع (أخضر متقطع، العناصر التي تلمسه). اضغط = اختيار عنصر."], ["WINDOW SELECT: (\\d+) item\\(s\\)", (m, n) => "تحديد بالنافذة: " + ARN(n, "عنصر", "عنصران", "عناصر")], ["CROSSING SELECT: (\\d+) item\\(s\\)", (m, n) => "تحديد بالتقاطع: " + ARN(n, "عنصر", "عنصران", "عناصر")], ["SELECTION CLEARED", "تم إلغاء التحديد"], ["(\\d+) item\\(s\\): layer = (.+)", "$1 عنصر: الطبقة = $2"], ["(\\d+) item\\(s\\): color = (.+)", "$1 عنصر: اللون = $2"], ["PAN: drag to move the view\\. Tap an item to select it\\.", "تحريك: اسحب لتحريك العرض. اضغط على عنصر لتحديده."], ["Command cancelled\\. Nothing was changed\\.", "تم إلغاء الأمر. لم يتغير شيء."], ["Pick points on screen \\(default\\)\\.", "اختر النقاط على الشاشة (افتراضي)."], ["Move the cursor in the direction first, then type the distance\\.", "حرّك المؤشر نحو الاتجاه أولاً ثم اكتب المسافة."], ["Tap FINISH, or pick the first point to Close", "اضغط إنهاء، أو اختر النقطة الأولى للإغلاق"], ["Tap closer to an? (item|line|point|Base Line|outer parcel)", "اضغط أقرب إلى $1"], ["Pick 1st Point", "اختر النقطة الأولى"], ["Pick 2nd Point", "اختر النقطة الثانية"], ["Pick Vertex \\(Corner\\)", "اختر الرأس (الركن)"], ["Pick End Leg Point", "اختر نقطة نهاية الضلع"], ["Pick Line End", "اختر نهاية الخط"], ["Pick Target Point", "اختر النقطة المستهدفة"], ["Pick Backsight Point", "اختر نقطة الرؤية الخلفية"], ["Pick Direction Point P2", "اختر نقطة الاتجاه P2"], ["Pick Point to Project", "اختر النقطة للإسقاط"], ["Pick Query Point", "اختر نقطة الاستعلام"], ["Pick Line 1 End", "اختر نهاية الخط 1"], ["Pick Line 2 Start", "اختر بداية الخط 2"], ["Pick Line 2 End", "اختر نهاية الخط 2"], ["Pick 2nd Known Z Point", "اختر النقطة الثانية المعلومة Z"], ["Pick END point or Snap", "اختر نقطة النهاية أو التقط"], ["Pick new START point", "اختر نقطة بداية جديدة"], ["Pick OPPOSITE corner", "اختر الركن المقابل"], ["Pick Base End", "اختر نهاية القاعدة"], ["Pick Width Point", "اختر نقطة العرض"], ["Pick RADIUS point", "اختر نقطة نصف القطر"], ["Pick 2nd Diameter Pt", "اختر النقطة الثانية للقطر"], ["Pick Mid Point on Arc", "اختر نقطة منتصف القوس"], ["Pick End Point", "اختر نقطة النهاية"], ["Pick Text Location", "اختر موقع النص"], ["Pick DIRECTION point", "اختر نقطة الاتجاه"], ["Pick Base Point \\(Snap\\)", "اختر نقطة الأساس (التقاط)"], ["Pick Destination Point \\(Snap\\)", "اختر نقطة الوجهة (التقاط)"], ["Pick 2nd extension line origin", "اختر أصل خط الامتداد الثاني"], ["Pick the dimension line location \\(tap on the side you want\\)", "اختر موضع خط البعد (اضغط على الجهة المطلوبة)"], ["Pick Start point", "اختر نقطة البداية"], ["Pick ", "اختر "], ["tap REFERENCE direction point", "اضغط نقطة اتجاه المرجع"], ["tap NEW direction point", "اضغط نقطة الاتجاه الجديد"], ["tap 2ND mirror-line point", "اضغط النقطة الثانية لخط المرآة"], ["tap REFERENCE length point", "اضغط نقطة طول المرجع"], ["tap NEW length point", "اضغط نقطة الطول الجديد"], ["tap DESTINATION point", "اضغط نقطة الوجهة"], ["tap DESTINATION \\(Esc / Finish to end\\)", "اضغط الوجهة (Esc / إنهاء للانتهاء)"], ["Tap on a Line to trim", "اضغط على خط لقصه"], ["Tap near end of a Line", "اضغط قرب نهاية خط"], ["Tap an existing POINT on the drawing", "اضغط نقطة موجودة على الرسم"], ["drag it, or tap the new position", "اسحبه أو اضغط الموضع الجديد"], ["drag, release to keep", "اسحب ثم ارفع للتثبيت"], ["move, release to place \\(Undo restores\\)", "حرّك ثم ارفع للوضع (تراجع يعيده)"], ["No intersecting line found", "لا يوجد خط متقاطع"], ["No boundary line in path", "لا يوجد خط حدّي في المسار"], ["No item found at tap", "لا يوجد عنصر عند الضغط"], ["No closed boundary found at tap", "لا توجد حدود مغلقة عند الضغط"], ["No closed parcel at tap", "لا توجد قطعة مغلقة عند الضغط"], ["Select at least one parcel", "اختر قطعة واحدة على الأقل"], ["Select an element first", "اختر عنصراً أولاً"], ["Select something first", "اختر شيئاً أولاً"], ["Select at least one item first", "اختر عنصراً واحداً على الأقل أولاً"], ["Select items first \\(tap or drag a window\\), then the command", "اختر العناصر أولاً (اضغط أو اسحب نافذة) ثم الأمر"], ["Lines are parallel \\(No intersection\\)", "الخطان متوازيان (لا يوجد تقاطع)"], ["Invalid Arc \\(Collinear points\\)", "قوس غير صالح (نقاط على استقامة واحدة)"], ["same point ignored", "تم تجاهل النقطة المكررة"], ["Tap closer to a Line", "اضغط أقرب إلى خط"], ["MODE: PAN & ZOOM", "الوضع: تحريك وتكبير"], ["This is the last open drawing", "هذا آخر رسم مفتوح"], ["Nothing to copy", "لا شيء للنسخ"], ["NO PREVIOUS COMMAND", "لا يوجد أمر سابق"], ["SELECTION CLEARED", "تم إلغاء التحديد"], ["UNDO DONE", "تم التراجع"], ["REDO DONE", "تمت الإعادة"], ["RESULT COPIED", "تم نسخ النتيجة"], ["ID POINT TAG DELETED", "تم حذف رقم النقطة"], ["REPEAT STOPPED", "توقف التكرار"], ["GRIP CANCELLED", "تم إلغاء المقبض"], ["READOUT CLEARED", "تم مسح القراءة"], ["LAST PROJECT RESTORED", "تمت استعادة آخر مشروع"], ["PROJECT SAVED TO DEVICE", "تم حفظ المشروع على الجهاز"], ["PROJECT LOADED", "تم تحميل المشروع"], ["NEW PROJECT", "مشروع جديد"], ["OPEN CANCELLED", "تم إلغاء الفتح"], ["IMPORT CANCELLED", "تم إلغاء الاستيراد"], ["SAVE FAILED", "فشل الحفظ"], ["OPEN FAILED", "فشل الفتح"], ["ACQUIRING GPS\\.\\.\\.", "جارٍ الحصول على GPS..."], ["WAITING FOR GPS FIX\\.\\.\\.", "بانتظار تثبيت GPS..."], ["GPS NOT SUPPORTED ON THIS DEVICE", "GPS غير مدعوم على هذا الجهاز"], ["OFFLINE GPS STOPPED", "توقف GPS دون اتصال"], ["CREATED", "تم الإنشاء"], ["ADDED", "تمت الإضافة"], ["DELETED", "تم الحذف"], ["MOVED", "تم النقل"], ["COPIED", "تم النسخ"], ["ROTATED", "تم التدوير"], ["MIRRORED", "تم القلب"], ["SCALED", "تم التحجيم"], ["UPDATED", "تم التحديث"], ["TRIMMED", "تم القص"], ["EXTENDED", "تم المد"], ["PLOTTED", "تم الرسم"], ["SAVED", "تم الحفظ"], ["IMPORTED", "تم الاستيراد"], ["EXPORTED", "تم التصدير"], ["RECORDED", "تم التسجيل"], ["STAKED", "تم التوقيع"], ["PROJECTED", "تم الإسقاط"], ["GENERATED", "تم توليد"], ["DIVIDED INTO", "تم التقسيم إلى"], ["OPENED", "تم الفتح"], ["RENAMED", "تمت إعادة التسمية"], ["CLEARED", "تم المسح"], ["REMOVED", "تمت الإزالة"], ["TOOL: ", "الأداة: "], ["CHECK DUPLICATES", "فحص النقاط المكررة"], ["(\\d+) found", "وُجد $1"], ["No closed shapes on the board \\(Polygon, Rectangle, Circle\\)", "لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)"], ["RECT\\b", "مستطيل"], ["POLYLINE", "خط متعدد"], ["RECTANGLE", "مستطيل"], ["CIRCLE", "دائرة"], ["LEADER", "ملاحظة"], ["CHAINAGE", "التراكمي"], ["PERP DIST", "مسافة عمودية"], ["INTERSECT", "تقاطع"], ["DIVIDE", "تقسيم"], ["INTERVAL", "فترات"], ["OFFSET", "إزاحة"], ["TRIM", "قص"], ["EXTEND", "مد"], ["MOVE", "نقل"], ["MODIFY", "تعديل"], ["ROTATE", "تدوير"], ["MIRROR", "مرآة"], ["SCALE", "تحجيم"], ["COPY", "نسخ"], ["SELECT", "تحديد"], ["TEXT", "نص"], ["ARC", "قوس"], ["LINE", "خط"], ["POINT", "نقطة"], ["AREA", "مساحة"], ["ANGLE", "زاوية"], ["DIST", "مسافة"], ["PARCEL", "قطعة"], ["SUBTRACT", "طرح"], ["GRIP", "مقبض"], ["UNDO", "تراجع"], ["PAN", "تحريك"], ["Tap ", "اضغط "], ["tap ", "اضغط "]];
    PR.push(["^(\\d+) selected$", "$1 عنصر محدد"], ["Select something first", "حدد عنصرًا أولًا"], ["SELECTION CLEARED", "تم مسح التحديد"], ["Unknown command: (.*)", "أمر غير معروف: $1"]);
    PR.unshift(["^NEW DRAWING: (.+)$", "\u0631\u0633\u0645 \u062c\u062f\u064a\u062f: $1"]);
    PR.unshift(["^QSAVE: (.+) saved at (.+)$", "حفظ سريع: $1 محفوظ في $2"]);
    PR.unshift(["^GRID PLOTTED \\((\\d+)x(\\d+) cells, layer (.+)\\)$", "تم رسم الشبكة ($1x$2 خلية، طبقة $3)"]);
    PR.unshift(["^SAVED: (.+)$", "تم الحفظ: $1"]);
    PR.unshift(["^OPENED: (.+)$", "تم الفتح: $1"]);
    PR.unshift(["^COMMAND: (.*)\\. Tap on the drawing \\(Cancel to exit\\)$", "الأمر: $1. اضغط على الرسم (إلغاء للخروج)"]);
    PR.unshift(["\\(text object added: Erase removes it; Clear ID labels removes all\\)", "(تمت إضافة نص: احذفه بأمر Erase، أو امسح كل تسميات ID بأمر Clear ID labels)"]);
    // Whole-message dynamic results: anchored, must run BEFORE the word table so POLYLINE/CHAINAGE do not fragment them.
    PR.unshift(["^JOIN: nothing joined\\. Nearest endpoint gap (\\S+) m; tolerance (\\S+) m\\. Close the gap first, then join\\. No geometry changed\\.$", "لم يتم الدمج. أقرب فرق $1 م، السماحية $2 م. اقفل الفجوة الأول قبل الدمج. لم يتغير شيء."]);
    PR.unshift(["^JOIN DONE: (\\d+) item\\(s\\) into (\\d+) polyline\\(s\\)$", (m, n, k) => "تم دمج " + ARN(n, "عنصر", "عنصران", "عناصر") + " في " + ARN(k, "خط متعدد", "خطان متعددان", "خطوط متعددة")]);
    PR.unshift(["^JOIN: these arcs cannot join", "لا يمكن دمج هذه الأقواس: يجب أن يكون لها نفس المركز ونصف القطر وأن تتلامس"]);
    PR.unshift(["^JOIN: circles cannot be joined$", "لا يمكن دمج الدوائر"]);
    PR.unshift(["^JOIN: an arc cannot join a line or polyline here$", "لا يمكن دمج قوس مع خط"]);
    PR.unshift(["^JOIN: select 2 or more arcs on the same circle$", "اختر قوسين أو أكثر على نفس الدائرة"]);
    PR.unshift(["^CANNOT FINISH CHAINAGE: need at least 2 points to measure\\. Nothing shown\\. Pick the next point, then tap FINISH again\\.$", "لا يمكن الإنهاء: يحتاج نقطتين على الأقل. اختر النقطة التالية ثم اضغط إنهاء مرة أخرى."]);
    // v252 reviewers #363/#364/#365: result messages on the data-ar channel, proper Arabic plurals
    const ARN = (n, one, two, few) => { n = +n; return n === 1 ? '1 ' + one : n === 2 ? two : (n >= 3 && n <= 10) ? n + ' ' + few : n + ' ' + one; };
    const kept = h => h ? ' (بقي ' + h + ' مخفي)' : '';
    const skip = h => h ? ' (تم تخطي ' + h + ' مخفي)' : '';
    // #366: dual adjective agreement + DXF skipped-type names with ARN plurals
    const arDup = n => (+n === 2) ? 'نقطتين مكررتين' : ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' مكررة';
    window.SC_arn = ARN;
    window.SC_arDup = arDup;
    const AR_DXF = { SPLINE: ['سبلاين', 'سبلاينان', 'سبلاينات'], ELLIPSE: ['قطع ناقص', 'قطعان ناقصان', 'أقطاع ناقصة'], HATCH: ['تهشير', 'تهشيران', 'تهشيرات'], DIMENSION: ['بعد', 'بعدان', 'أبعاد'], LEADER: ['خط إرشاد', 'خطا إرشاد', 'خطوط إرشاد'], MULTILEADER: ['إرشاد متعدد', 'إرشادان متعددان', 'إرشادات متعددة'], INSERT: ['كتلة', 'كتلتان', 'كتل'], BLOCK: ['كتلة', 'كتلتان', 'كتل'], '3DFACE': ['وجه ثلاثي', 'وجهان ثلاثيان', 'أوجه ثلاثية'], SOLID: ['مصمت', 'مصمتان', 'مصمتات'], RAY: ['شعاع', 'شعاعان', 'أشعة'], XLINE: ['خط لا نهائي', 'خطان لا نهائيان', 'خطوط لا نهائية'], MLINE: ['خط متوازٍ', 'خطان متوازيان', 'خطوط متوازية'], IMAGE: ['صورة', 'صورتان', 'صور'], TABLE: ['جدول', 'جدولان', 'جداول'], ATTDEF: ['خاصية', 'خاصيتان', 'خصائص'], ATTRIB: ['خاصية', 'خاصيتان', 'خصائص'], VIEWPORT: ['منفذ عرض', 'منفذا عرض', 'منافذ عرض'], TOLERANCE: ['تفاوت', 'تفاوتان', 'تفاوتات'], REGION: ['منطقة', 'منطقتان', 'مناطق'], BODY: ['جسم', 'جسمان', 'أجسام'] };
    const AR_Q = { 'no points': 'بدون نقاط', 'no boundary': 'بدون حدود', 'no axis': 'بدون محور', 'as polyline': 'كخط متعدد', 'boundary only, no fill': 'الحدود فقط، بدون تعبئة أو نمط', 'polyline flag but edge data': 'علامة متعدد لكن البيانات حواف', 'all corners the same': 'كل الأركان نفس النقطة' };
    const arPart = p => { let m = /^(.+?)(?: \((no points|no boundary|no axis|as polyline|boundary outline, fill\/pattern not kept|polyline flag but edge data|all corners the same)\))? x(\d+)$/.exec(p); if (m) { const t = AR_DXF[m[1]]; const q = m[2] ? ' (' + AR_Q[m[2]] + ')' : ''; return (t ? ARN(m[3], t[0], t[1], t[2]) : m[1] + ' ×' + m[3]) + q; } m = /^(\d+) bad rows?$/.exec(p); if (m) return ARN(m[1], 'صف غير صالح', 'صفان غير صالحان', 'صفوف غير صالحة'); return p; };
    const arParts = t => String(t).split(', ').map(arPart).join('، ');
    window.SC_arParts = arParts;
    PR.unshift(["^COPY #(\\d+) placed\\. Tap next DESTINATION \\(Esc / Finish to end\\)$", (m, n) => 'تم وضع النسخة #' + n + '. اضغط الوجهة التالية (Esc / إنهاء للانتهاء)']);
    PR.unshift(["^COPY: tap DESTINATION \\(Esc / Finish to end\\)$", "نسخ: اضغط الوجهة (Esc / إنهاء للانتهاء)"]);
    PR.unshift(["^COPY ended: (\\d+) copy\\(ies\\)$", (m, n) => 'انتهى النسخ: ' + ARN(n, 'نسخة', 'نسختان', 'نسخ')]);
    PR.unshift(["^NOTHING DELETED: selection is on hidden layers$", "لم يُحذف شيء: التحديد على طبقات مخفية"]);
    PR.unshift(["^DELETED (\\d+) ITEM\\(S\\)(?: \\((\\d+) hidden kept\\))?$", (m, n, h) => 'تم حذف ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + kept(h)]);
    PR.unshift(["^MOVED (\\d+) ITEM\\(S\\)(?: \\((\\d+) hidden kept\\))?$", (m, n, h) => 'تم نقل ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + kept(h)]);
    PR.unshift(["^ROTATED (\\d+) ITEM\\(S\\) by (\\S+)°(?: \\((\\d+) hidden kept\\))?$", (m, n, d, h) => 'تم تدوير ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' بزاوية ' + d + '°' + kept(h)]);
    PR.unshift(["^MIRRORED (\\d+) ITEM\\(S\\) \\(originals kept\\)(?: \\((\\d+) hidden kept\\))?$", (m, n, h) => 'تم قلب ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (الأصول محفوظة' + (h ? '، بقي ' + h + ' مخفي' : '') + ')']);
    PR.unshift(["^SCALED (\\d+) ITEM\\(S\\) x(\\S+)(?: \\((\\d+) hidden kept\\))?$", (m, n, f, h) => 'تم تحجيم ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' ×' + f + kept(h)]);
    PR.unshift(["^(\\d+) item\\(s\\): layer = (.+?)(?: \\((\\d+) hidden skipped\\))?$", (m, n, v, h) => ARN(n, 'عنصر', 'عنصران', 'عناصر') + ': الطبقة = ' + v + skip(h)]);
    PR.unshift(["^(\\d+) item\\(s\\): color = (.+?)(?: \\((\\d+) hidden skipped\\))?$", (m, n, v, h) => ARN(n, 'عنصر', 'عنصران', 'عناصر') + ': اللون = ' + v + skip(h)]);
    PR.unshift(["^MOVED TO LAYER: (.+?)(?: \\((\\d+) hidden skipped\\))?$", (m, v, h) => 'تم النقل إلى الطبقة: ' + v + skip(h)]);
    PR.unshift(["^DELETED the whole block / dimension \\((\\d+) parts\\)(?: \\((\\d+) hidden part\\(s\\) kept\\))?$", (m, n, h) => 'تم حذف الكتلة/البعد بالكامل (' + ARN(n, 'جزء', 'جزءان', 'أجزاء') + (h ? '، بقي ' + h + ' مخفي' : '') + ')']);
    PR.unshift(["^ITEM DELETED$", "تم حذف العنصر"]);
    // v263e (Main 23:52): one complete Arabic sentence per prompt state, Arabic only
    PR.unshift(["^PAN: drag to move the view\\. Tap an item to select it\\.$", "التمرير: اسحب لتحريك العرض. اضغط على عنصر لتحديده."]);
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
    PR.unshift([" \\| DUPLICATE IDS: (\\d+) \\((.+)\\)$", (m, x, ids) => ' | أرقام مكررة: ' + x + ' (' + ids.replace(/ x(\d+)/g, ' ×$1') + ')']);
    PR.unshift(["^IMPORTED (\\d+) ITEMS \\(([^)]+)\\)", (m, n, tag) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (' + tag + ')']);
    PR.unshift(["^IMPORTED (\\d+) POINT\\(S\\) \\[([^\\]]+)\\]", (m, n, tag) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' [' + tag + ']']);
    PR.unshift(["^IMPORTED (\\d+) POINT\\(S\\) \\(([^)]+)\\)", (m, n, tag) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (' + tag + ')']);
    PR.unshift(["^IMPORTED (\\d+) POINTS?( \\| .+)?$", (m, n, t) => 'تم استيراد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + (t ? ' | ' + arTail(String(t).replace(/^ \| /, '')) : '')]);
    PR.unshift([" \\| RECORD LINES SKIPPED \\(NOT POINTS\\): (\\d+)", (m, n) => ' | تم تخطي ' + n + ' سطر غير نقطي']);
    PR.unshift([" \\| LINES NOT RECOGNISED, NOT IMPORTED: (\\d+)", (m, n) => ' | أسطر غير معروفة لم تُستورد: ' + n]);
    PR.unshift(["^CIRCLE R=([0-9.]+)m CREATED$", (m, r) => "تم إنشاء دائرة نصف قطرها " + r + " م"]);
    PR.unshift(["^LINE CREATED\\. Choose LINE again for the next line$", "تم إنشاء خط. اختر خط مرة أخرى للسطر التالي"]);
    PR.unshift(["^(.+?) CREATED$", (m, o) => { const a = objAr(o); if (!a) return m; const rr = /R=([0-9.]+)m/.exec(o); return "تم إنشاء " + a + (rr ? " نصف قطرها " + rr[1] + " م" : ""); }]);
    PR.unshift(["^(.+?) ADDED$", (m, o) => { const a = objAr(o); return a ? "تمت إضافة " + a : m; }]);
    PR.unshift(["^(.+?) DELETED$", (m, o) => { const a = objAr(o); return a ? "تم حذف " + a : m; }]);
    PR.unshift(["^(.+?) MOVED$", (m, o) => { const a = objAr(o); return a ? "تم تحريك " + a : m; }]);
    PR.unshift(["^POINT (\\S+) ADDED$", (m, n) => 'تمت إضافة النقطة ' + n]);
    PR.unshift(["^No new closed parcel at tap$", "لا يوجد قطعة جديدة عند الضغط"]);
    PR.unshift(["^No closed parcel at tap$", "لا يوجد قطعة مغلقة عند الضغط"]);
    // v270 (Main 08:55): Subtract Areas / Area of Selected / Multiple Parcels prompts, one complete Arabic sentence each
    PR.unshift(["^SUBTRACT \\[2/2\\]: OUTER ([\\d.,]+) m²\\. Tap each parcel to subtract, then FINISH$", "طرح [2/2]: القطعة الخارجية $1 م². اضغط كل قطعة لطرحها ثم إنهاء"]);
    PR.unshift(["^SUBTRACT: (\\d+) parcel\\(s\\) removed\\. Tap next or FINISH$", "طرح: تمت إزالة $1 قطعة. اضغط التالية أو إنهاء"]);
    PR.unshift(["^PARCEL (\\d+): ([\\d.,]+) m² \\| ([\\d.,]+) m\\. Tap next parcel or FINISH$", "قطعة $1: $2 م² | $3 م. اضغط القطعة التالية أو إنهاء"]);
    PR.unshift(["^No parcel inside the outer parcel at tap \\(a hole outside it is ignored\\)$", "لا توجد قطعة داخل القطعة الخارجية عند اللمس (الفتحة خارجها تُتجاهل)"]);
    PR.unshift(["^That parcel is not inside the outer parcel \\(a hole outside it is ignored\\)$", "هذه القطعة ليست داخل القطعة الخارجية (الفتحة التي خارجها لا تحسب)"]);
    PR.unshift(["^No shape at the tap\\. Tap inside a parcel that lies inside the outer one$", "لا يوجد شكل عند اللمس. اضغط داخل قطعة داخلة في القطعة الخارجية"]);
    PR.unshift(["^No new closed parcel at tap$", "لا توجد قطعة مغلقة جديدة عند اللمس"]);
    PR.unshift(["^No closed boundary found at tap$", "لا يوجد حد مغلق عند اللمس"]);
    PR.unshift(["^Tap the outer parcel first$", "اضغط القطعة الخارجية أولاً"]);
    PR.unshift(["^Select at least one parcel$", "اختر قطعة واحدة على الأقل"]);
    // the command-name prefix ("SUBTRACT [2/2]: " / "SUBTRACT: ") is translated by CMDAR first, so the tail needs its own rules
    PR.unshift(["^OUTER ([\\d.,]+) m²\\. Tap each parcel to subtract, then FINISH$", "القطعة الخارجية $1 م². اضغط كل قطعة لطرحها ثم إنهاء"]);
    PR.unshift(["^(\\d+) parcel\\(s\\) removed\\. Tap next or FINISH$", "تمت إزالة $1 قطعة. اضغط التالية أو إنهاء"]);
    PR.unshift(["^(\\d+) m² \\| ([\\d.,]+) m\\. Tap next parcel or FINISH$", "$1 م² | $2 م. اضغط القطعة التالية أو إنهاء"]);
    PR.unshift([" \\| CONVERTED: (.+)$", (m, t) => ' | تم التحويل: ' + arParts(t)]);
    PR.unshift(["\\| NOT IMPORTED: (.+)$", (m, t) => '| غير مستورد: ' + arParts(t)]);
    PR.unshift(["^IMPORT: (\\d+) duplicate point\\(s\\) skipped \\| NOT IMPORTED: (.+)$", (m, n, t) => 'الاستيراد: تم تخطي ' + arDup(n) + ' | غير مستورد: ' + arParts(t)]);
    PR.unshift(["^IMPORT: (\\d+) duplicate point\\(s\\) skipped$", (m, n) => 'الاستيراد: تم تخطي ' + arDup(n)]);
    PR.unshift(["^CHAINAGE: (\\d+) pts\\. Pick next point in order; FINISH shows segment and total distances in metres\\.$", (m, n) => 'التراكمي: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '. اختر النقاط بالترتيب ثم إنهاء لعرض الأطوال والتراكمي بالمتر.']);
    PR.unshift(["^(\\d+) items imported from (.+) \\(not saved yet - tap Save\\)$", (m, n, f) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من ' + _isoNm(f) + ' (لم يُحفظ بعد - اضغط حفظ)']);
    PR.unshift(["^NO POINTS FOUND in (.+) - check the format$", "لم يتم العثور على نقاط في $1 - راجع الصيغة"]);
    PR.unshift(["^Shared file could not be received \\((\\d+)\\)$", "تعذر استلام الملف المشارك ($1)"]);
    PR.unshift(["^Shared file could not be opened$", "تعذر فتح الملف المشارك"]);
    // #367: the final OPENED message carries bad/dup/not-imported tails, fully translated
    PR.unshift(["^This file is binary, not text\\. Export it as DXF, CSV or TXT and import that\\.$", "هذا الملف ثنائي وليس نصاً. صدّره كملف DXF أو CSV أو TXT ثم استورده."]);
    PR.unshift(["^DXF IMPORTED: (\\d+) ENTITIES", (m, n) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من الملف']);
    /* v3088 (Main 08:07): a long file name inside an Arabic sentence was re-ordered by bidi and split across lines, so the
       extension ("n2.sdr") landed at the start of a line beside the Arabic and the user could not tell where the name ends.
       The name is now an isolated LTR run (LRI ... PDI, the plain-text equivalent of <bdi>) and a word joiner after every dot
       keeps the extension attached to the rest of the name. Plain characters only - the toast renders text, not markup. */
    const _isoNm = f => '\u0001' + String(f == null ? '' : f) + '\u0001';
    window.SC_isoName = _isoNm;
    PR.unshift(["^NOTHING IMPORTED from (.+?)(?: \\(refused\\))?(?= \\| |$)", (m, f) => 'لم يتم استيراد شيء من ' + _isoNm(f)]);
    PR.unshift([" \\| WARNING: file ends abruptly - imported what was readable", " | تحذير: الملف مقطوع - تم استيراد ما أمكن قراءته"]);
    PR.unshift(["^OPENED (.+): (\\d+) items", (m, nm, n) => 'تم الفتح ' + nm + ': ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')]);
    PR.unshift([" \\| skipped lines: ", ' | الأسطر المتخطاة: ']);
    PR.unshift([" \\| (\\d+) bad line\\(s\\) skipped", (m, n) => ' | غير مقروء: ' + ARN(n, 'صف', 'صفان', 'صفوف')]);
    PR.unshift([" \\| (\\d+) duplicate point\\(s\\) skipped", (m, n) => ' | اتخطى ' + arDup(n)]);
    PR.unshift([" \\| (\\d+) comment line\\(s\\) skipped", (m, n) => ' | تم تخطي ' + ARN(n, 'سطر تعليق', 'سطرَي تعليق', 'أسطر تعليق')]);
    PR.unshift(["^LWT: ON$", "سماكة الخطوط: مفعّل"]);
    PR.unshift(["^LWT: OFF$", "سماكة الخطوط: مغلق"]);
    PR.unshift(["^LIST: SELECT objects \\(tap, or drag a window\\), then type LIST again$", "قائمة: حدد العناصر (بلمسة، أو اسحب إطارًا)، ثم اكتب LIST مرة أخرى"]);
    PR.unshift(["^LIST: select objects first$", "قائمة: حدد العناصر أولًا"]);
    PR.unshift(["^SELECT objects \\(tap, or drag a window\\), then type LIST again$", "حدد العناصر (بلمسة، أو اسحب إطارًا)، ثم اكتب LIST مرة أخرى"]);
    PR.unshift(["tap BASE \\(center\\) point", "اضغط نقطة الأساس (المركز)"]);
    PR.unshift(["Tap near item or ID tag", "اضغط قرب عنصر أو رقم"]);
    PR.unshift(["Pick START point or Snap", "اختر نقطة البداية أو الالتقاط"]);
    PR.unshift(["\\bor Snap\\b", "أو الالتقاط"]);
    PR.unshift(["\\bnear item\\b", "قرب عنصر"]);
    PR.unshift(["distance must be greater than zero", "المسافة لازم تكون أكبر من صفر"]);
    PR.unshift(["DIVIDE: number of parts must be 2 or more", "DIVIDE: عدد الأجزاء لازم 2 أو أكتر"]);
    PR.unshift(["AREA: at least 3 points are needed", "AREA: لازم 3 نقاط على الأقل"]);
    // v274 (Main 12:13): approved full-line translations for the 50 missing prompts. The command name stays
    // English (Main's rule), the sentence after it is Arabic; dynamic tails (file names, errors, layer names) are data.
    // Vetted, so they return before the leftover-Latin guard in SC_arPrompt.
    const arTail = t => String(t || '')
        .replace(/WARNING: coordinates look like UTM (\S+), drawing is UTM (\S+) - check before saving/g, (m, a, b) => 'تحذير: الإحداثيات تبدو UTM ' + a + ' والرسم UTM ' + b + ' - راجع قبل الحفظ')
        .replace(/WARNING: coordinates look like UTM (\S+), drawing is UTM (\S+) - about ([^-]+) away - check before saving/g, (m, a, b, d) => '\u062a\u062d\u0630\u064a\u0631: \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u062a\u0628\u062f\u0648 UTM ' + a + ' \u0648\u0627\u0644\u0631\u0633\u0645 UTM ' + b + ' - \u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u062d\u0648\u0627\u0644\u064a ' + d + ' - \u0631\u0627\u062c\u0639 \u0642\u0628\u0644 \u0627\u0644\u062d\u0641\u0638')
        .replace(/WARNING: the file is about (\d+) (km|m) from the nearest point in this drawing - check before saving/g, (m, a, b) => 'تحذير: الملف بعيد عن أقرب نقطة في هذا الرسم بحوالي ' + a + ' ' + (b === 'km' ? 'كيلومتر' : 'متر') + ' - راجع قبل الحفظ')
        .replace(/WARNING: file is geographic \(lat\/lon degrees, positions fall in UTM ([^)]+)\) - projected into the drawing zone UTM (\S+)/g, (m, a, b) => 'تحذير: الملف جغرافي (خط طول/عرض) ونقاطه في UTM ' + a + ' - تم إسقاطه على نطاق الرسم UTM ' + b)
        .replace(/^(\d+) duplicate line\(s\) skipped$/g, (m, n) => 'تم تخطي ' + ARN(n, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة'))
        .replace(/^(\d+) lat\/lon value\(s\): not degrees$/g, (m, n) => 'تم تخطي ' + ARN(n, 'قيمة', 'قيمتان', 'قيم') + ' خط/عرض: ليست درجات')
        .replace(/^(\d+) duplicate point\(s\) skipped$/g, (m, n) => 'تم تخطي ' + ARN(n, 'نقطة مكررة', 'نقطتان مكررتان', 'نقاط مكررة'))
        .replace(/ \| (\d+) duplicate point\(s\) skipped/g, (m, x) => ' | تم تخطي ' + ARN(x, 'نقطة مكررة', 'نقطتان مكررتان', 'نقاط مكررة'));
    const tailAr = t => arTail(t)
        .replace(/ \| WARNING: coordinates look like UTM (\S+), drawing is UTM (\S+) - check before saving/g, (m, a, b) => ' | تحذير: الإحداثيات تبدو UTM ' + a + ' والرسم UTM ' + b + ' - راجع قبل الحفظ')
        .replace(/ \| WARNING: the file is about (\d+) (km|m) from the nearest point in this drawing - check before saving/g, (m, a, b) => ' | ' + ('تحذير: الملف بعيد عن أقرب نقطة في هذا الرسم بحوالي ' + a + ' ' + (b === 'km' ? 'كيلومتر' : 'متر') + ' - راجع قبل الحفظ'))
        .replace(/ \| WARNING: file is geographic \(lat\/lon degrees, positions fall in UTM ([^)]+)\) - projected into the drawing zone UTM (\S+)/g, (m, a, b) => ' | تحذير: الملف جغرافي (خط طول/عرض) ونقاطه في UTM ' + a + ' - تم إسقاطه على نطاق الرسم UTM ' + b)
        .replace(/ \| (\d+) duplicate line\(s\) skipped/g, (m, x) => ' | اتخطى ' + ARN(x, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة'))
        .replace(/ \| (\d+) bad line\(s\) skipped/g, (m, x) => ' | غير مقروء: ' + x)
        .replace(/ \| WARNING: file ends abruptly - imported what was readable/g, ' | تحذير: الملف مقطوع - تم استيراد ما أمكن قراءته')
        .replace(/ \| skipped lines: /g, ' | الأسطر المتخطاة: ')
        .replace(/ \| (\d+) duplicate point\(s\) skipped/g, (m, x) => ' | اتخطى ' + arDup(x))
        .replace(/ \| RECORD LINES SKIPPED \(NOT POINTS\): (\d+)/g, (m, x) => ' | تم تخطي ' + x + ' سطر غير نقطي')
        .replace(/ \| (\d+) comment line\(s\) skipped/g, (m, x) => ' | تم تخطي ' + ARN(x, 'سطر تعليق', 'سطرَي تعليق', 'أسطر تعليق'))
        .replace(/ \| REFUSED (\d+) ROW\(S\): DUPLICATE ID (.+)$/g, (m, x, ids) => ' | مرفوض ' + ARN(x, 'صف', 'صفان', 'صفوف') + ': رقم نقطة مكرر ' + ids)
        .replace(/ \| DUPLICATE IDS: (\d+) \((.+)\)$/g, (m, x, ids) => ' | أرقام مكررة: ' + x + ' (' + ids.replace(/ x(\d+)/g, ' ×$1') + ')')
        .replace(/ \| NOT IMPORTED: (.+)$/g, (m, x) => ' | غير مستورد: ' + arParts(x));
    const PRFULL = [
        /* v3187 (Main 14:21): the per-point GPS record line stayed English - «RECORDED GPS1 (±5.0m)» - because the only
           rule for that verb knew the plural form «RECORDED n points». The per-point shape carries an id and an
           accuracy, so it belongs in the vetted table, where the leftover-Latin guard cannot throw it away for the
           Latin id. The same shape rule covers any id the recorder writes. */
        [/^RECORDED (\S+) \(±([\d.]+)m\)$/, (m, id, acc) => 'تم تسجيل النقطة ' + id + ' (±' + acc + ' م)'],
        [/^SELECTED: (\d+) items?$/, (m, n) => 'تم اختيار ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')],
        [/^AREA (\S+)m² CREATED \(Width=(\S+)m\)$/, (m, a, w) => 'AREA: تم إنشاء مساحة ' + a + ' م² (العرض=' + w + ' م)'],
        [/^AREA: (\d+) pts \(Tap FINISH\)$/, (m, n) => 'AREA: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (اضغط إنهاء)'],
        [/^CHAINAGE: (\d+) pts\. Pick next point in order; FINISH shows segment and total distances in metres\.$/, (m, n) => 'CHAINAGE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '. اختر النقطة التالية بالترتيب؛ إنهاء يعرض مسافات الأجزاء والإجمالي بالمتر.'],
        [/^Command failed: ?(.*)$/, (m, e) => 'فشل الأمر' + (e ? ': ' + e : '')],
        /* v3219 (Main 18:27): the "which" part stayed English ("both points"), so the line was half Arabic. */
        [/^DIST 3D: Z is missing at both points\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, d, u) => 'DIST 3D: المنسوب Z غير موجود عند النقطتين. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + u],
        [/^DIST 3D: Z is missing at the (1st|2nd) point\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, w, d, u) => 'DIST 3D: المنسوب Z غير موجود عند ' + (w === '1st' ? 'النقطة الأولى' : 'النقطة الثانية') + '. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + u],
        [/^DIST: Distance = (\S+), Azimuth = (\S+), Delta X = (\S+), Delta Y = (\S+)  \(display only, nothing saved\)$/, (m, d, az, de, dn) => 'DIST: المسافة = ' + d + '، السمت = ' + az + '، فرق الشرقي = ' + de + '، فرق الشمالي = ' + dn + ' (للعرض فقط، لا يُحفظ شيء)'],
        [/^DIVIDED INTO (\d+) PARTS$/, (m, n) => 'تم التقسيم إلى ' + ARN(n, 'جزء', 'جزءان', 'أجزاء')],
        [/^DRAFT RESTORED \((\d+) items\) - tap Save to keep it$/, (m, n) => 'تمت استعادة المسودة (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ') - اضغط حفظ للاحتفاظ بها'],
        [/^DXF IMPORTED: (\d+) ENTIT(?:Y|IES) \(units: (.+?)\)( \| .+)?$/, (m, n, u, t) => 'تم استيراد DXF: ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' (الوحدات: ' + u + ')' + (t ? ' | ' + arTail(String(t).replace(/^ \| /, '')) : '')],
        [/^DXF export failed$/, 'فشل تصدير DXF'],
        [/^PDF export failed$/, 'فشل تصدير PDF'],
        [/^GENERATED (\d+) INTERVAL POINTS$/, (m, n) => 'تم توليد ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' على المسافات'],
        [/^GPS \[(.+)\] ±(\S+)m( \(low-accuracy mode: network\/Wi-Fi\))?$/, (m, sy, a, low) => 'GPS [' + sy + '] ±' + a + ' م' + (low ? ' (وضع دقة منخفضة: الشبكة/Wi-Fi)' : '')],
        [/^GRID PLOTTED \((\d+)x(\d+) cells, layer GRIDVOL\)$/, (m, r, c) => 'تم رسم الشبكة (' + r + '×' + c + ' خلية، الطبقة GRIDVOL)'],
        [/^ID: label already exists here \((.+)\)$/, (m, x) => 'ID: يوجد ليبل في هذا المكان (' + x + ')'],
        [/^IMPORT PREVIEW: tap Import to add (\d+) points?/, (m, n) => 'معاينة الاستيراد: اضغط استيراد لإضافة ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط')],
        [/^JOIN: 1 selected - tap at least one more line \/ polyline$/, 'JOIN: تم اختيار 1 - اضغط على خط أو بوليلاين آخر على الأقل'],
        [/^JOIN: 1 selected - tap at least one more, then tap FINISH - continues by itself$/, 'JOIN: تم اختيار 1 - اضغط خطًا أو بوليلاين آخر على الأقل، ثم اضغط إنهاء - يكمل من تلقاء نفسه'],
        [/^KML: not exported \(KML has no such geometry\) - (.+)$/, (m, k) => 'KML: لم يُصدَّر (KML لا يدعم هذا النوع) - ' + k],
        [/^NOTHING FOUND IN (.+)$/, (m, x) => 'لا يوجد شيء في ' + x],
        [/^PLOT STOPPED: could not reproject row (.+)$/, (m, r) => 'توقف الرسم: تعذّر إعادة إسقاط الصف ' + r],
        [/^POINT (\S+) ADDED$/, (m, id) => 'POINT: تمت إضافة النقطة ' + id],
        [/^POINT (\S+) ADDED \(Touch for next\)$/, (m, id) => 'POINT: تمت إضافة النقطة ' + id + ' (المس للنقطة التالية)'],
        [/^POLYLINE KEPT \((\d+) pts\)$/, (m, n) => 'تم الاحتفاظ بالبوليلاين (' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ')'],
        [/^POLYLINE KEPT\. MODE: PAN & ZOOM$/, 'تم الاحتفاظ بالبوليلاين. الوضع: تحريك وتكبير'],
        [/^MODE: PAN & ZOOM$/, 'الوضع: تحريك وتكبير'],
        [/^POLYLINE: (\d+) pts \(Tap FINISH, or pick the first point to Close\)$/, (m, n) => 'POLYLINE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (اضغط إنهاء، أو اختر النقطة الأولى للإغلاق)'],
        [/^POLYLINE: (\d+) pts - same point ignored$/, (m, n) => 'POLYLINE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' - تم تجاهل نفس النقطة'],
        [/^POLYLINE: last vertex removed, (\d+) pts$/, (m, n) => 'POLYLINE: تم حذف آخر رأس، ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط')],
        [/^QSAVE FAILED: (.+) not saved$/, (m, nm) => 'فشل الحفظ السريع: ' + nm + ' لم يُحفظ'],
        [/^RECOVERED (\d+) item\(s\) from the recovery slot - save the board when ready$/, (m, n) => 'تمت الاستعادة: ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من نسخة الطوارئ - احفظ اللوحة عندما تجهز'],
        /* v3159 (Main 11:47): one sentence for the one recovery event, counts through the shared rule. ARN is not in this
           file's scope, so the count goes through window.SC_arCount; «تجهز» is colloquial, «تصبح جاهزة» is the ruling. */
        [/^RECOVERY RESTORED \((\d+) items?\) - not saved yet, tap Save$/, (m, n) => 'تم استرجاع ' + (window.SC_arCount ? window.SC_arCount(+n, 'item') : n + ' عنصر') + ' من نسخة الطوارئ - لم تحفظ بعد، اضغط حفظ'],
        [/^LAST PROJECT RESTORED \((\d+) items\)$/, (m, n) => 'تمت استعادة آخر مشروع (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^SAVED COPY: Download > (.+)$/, (m, f) => 'تم حفظ نسخة: التنزيلات > ' + f],
        [/^SELECT SIMILAR: (\d+) items selected$/, (m, n) => 'SELECT SIMILAR: تم اختيار ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')],
        [/^SELECTED \(hold\): (.+) \((\d+) selected\)$/, (m, x, n) => 'تم الاختيار (ضغط مطوّل): ' + x + ' (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^SELECTED: (.+) \((\d+) selected\)$/, (m, x, n) => 'تم الاختيار: ' + x + ' (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^DESELECTED: (.+) \((\d+) selected\)$/, (m, x, n) => 'أُلغي التحديد: ' + x + ' (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ')'],
        [/^SELECTED: (\d+) items$/, (m, n) => 'تم اختيار ' + ARN(n, 'عنصر', 'عنصران', 'عناصر')],
        [/^SELECTED$/, 'تم الاختيار'],
        [/^STAKED (\S+) \(Along=(\S+)m, Off=(\S+)m\)$/, (m, id, a, o) => 'STAKED: تم توقيع ' + id + ' (على الخط=' + a + ' م، الإزاحة=' + o + ' م)'],
        [/^STAKED (\S+)$/, (m, id) => 'STAKED: تم توقيع ' + id],
        [/^TRAVERSE PLOTTED \((\d+) points, layer TRAVERSE\)$/, (m, n) => 'تم رسم المضلع (' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '، الطبقة TRAVERSE)'],
        [/^UNDO: last point removed \((\d+) kept\)\. Pick the next point\.$/, (m, n) => 'UNDO: تم حذف آخر نقطة (' + n + ' متبقية). اختر النقطة التالية.'],
        [/^ZIP: NO SHAPEFILE \(\.shp\) INSIDE$/, 'ZIP: لا يوجد ملف Shapefile (.shp) بالداخل'],
        [/^✖ Saved data of (.+) not found$/, (m, nm) => '✖ بيانات الحفظ الخاصة بـ ' + nm + ' غير موجودة'],
        [/^CENTERED ON YOU \[(.+)\] ±(\S+)m( - FAR FROM DRAWING, check active zone)?$/, (m, sy, a, f) => 'تم التمركز عليك [' + sy + '] ±' + a + ' م' + (f ? ' - بعيد عن الرسم، تحقق من النطاق النشط' : '')],
        // v274: import/open result lines - file names, ids and error text are data and stay as typed
        [/^NO POINTS FOUND in (.+) - check the format$/, (m, f) => 'لا توجد نقاط في ' + f + ' - راجع الصيغة'],
        [/^WAITING: (.+) - tap Import in the dialog to continue, or Cancel$/, (m, f) => 'بانتظارك: ' + f + ' - اضغط استيراد في النافذة للمتابعة أو إلغاء'],
        [/^Unknown command: ?(.*)$/, (m, c) => 'أمر غير معروف' + (c ? ': ' + c : '')],
        [/^IMPORT: (?:(\d+) duplicate point\(s\) skipped)?(?: ?\| )?(?:(\d+) duplicate line\(s\) skipped)?(?: \| NOT IMPORTED: (.+))?$/, (m, n, l, t) => 'الاستيراد: ' + [n ? 'تم تخطي ' + arDup(n) : '', l ? 'تم تخطي ' + ARN(l, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة') : '', t ? 'غير مستورد: ' + arParts(t) : ''].filter(Boolean).join(' | ')],
        [/^NOTHING IMPORTED from (.+?)( \(refused\))?$/, (m, f, r) => 'لم يتم استيراد شيء من ' + f + (r ? ' (مرفوض)' : '')],
        [/^(\d+) items imported from (.+) \(not saved yet - tap Save\)$/, (m, n, f) => 'تم استيراد ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ' من ' + _isoNm(f) + ' (لم يُحفظ بعد - اضغط حفظ)'],
        [/^OPENED (.+): (\d+) items(.*)$/, (m, nm, n, t) => 'تم الفتح ' + nm + ': ' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + tailAr(t)],
        [/^POINT: Touch & drag crosshair \(Auto-Snap ON\)$/, 'نقطة: المس واسحب علامة التقاطع (الالتقاط التلقائي مفعّل)'],
        [/^GSI: observations \(Hz\/V\/Distance\) or unsupported word layout - nothing imported$/, 'GSI: الملف مشاهدات (زوايا/مسافات) أو كلمات غير مدعومة - لم يُستورد شيء'],
        [/^COLUMN CHECK: cannot fix the column order - nothing imported \(add a header row: ID, E, N, Z, Code\)$/, 'فحص الأعمدة: تعذّر تحديد ترتيب الأعمدة - لم يُستورد شيء (أضف سطر عناوين: ID, E, N, Z, Code)'],
    ];
    const PRX = PR.map(x => [/^[A-Z][A-Z0-9 ()\/-]*$/.test(x[0]) ? new RegExp('\\b' + x[0] + '\\b', 'gi') : new RegExp(x[0], 'gi'), x[1]]);
    Object.assign(AR, {"Text Along Line (2-Pts)": "نص على خط (نقطتان)", "Text Style (font / height)": "نمط النص (الخط / الارتفاع)", "Pan / Move View": "تحريك العرض", "Toggle Labels": "إظهار/إخفاء التسميات"});
    // v281 (Main): ONE table for every user-visible string. key = the English text, value = {en, ar}.
    // Every key carries both languages; a key with no Arabic is a missing translation, not an English-only screen.
    Object.assign(AR, {"SNAP OFF": "الالتقاط", "SNAP ON": "الالتقاط", "AUTO-SNAP: ON": "الالتقاط", "AUTO-SNAP: OFF": "الالتقاط", "ORTHO": "متعامد", "ORTHO ON": "متعامد"});
    // v283 (Main 01:54): the 15 English-only strings from the format review, as table keys (English + Arabic)
    Object.assign(AR, {
        "+ NEW DRAWING": "\u002b \u0644\u0648\u062d\u0629 \u062c\u062f\u064a\u062f\u0629",
        "Offset X from point (px)": "\u0625\u0632\u0627\u062d\u0629 \u0633 \u0645\u0646 \u0627\u0644\u0646\u0642\u0637\u0629 (px)",
        "Offset Y from point (px)": "\u0625\u0632\u0627\u062d\u0629 \u0635 \u0645\u0646 \u0627\u0644\u0646\u0642\u0637\u0629 (px)",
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
    // prompt, which left "MOVE [2/3]: حدد نقطة الأساس (التقاط)". The command name and its step marker are
    // translated here first, so the whole line is Arabic.
    const CMDARX = {"LEADER": "ملاحظة بسهم", "TEXT-LINE": "نص على خط", "CHAINAGE": "التراكمي", "ANGLE": "زاوية", "PERP DIST": "مسافة عمودية", "INTERVAL": "إزاحة بفترات", "DIVIDE": "تقسيم", "INTERSECT": "تقاطع", "PICK POINT": "اختر نقطة", "LIST": "قائمة", "OSNAP": "الالتقاط", "REPEAT": "تكرار", "QSAVE": "حفظ", "SAVE AS": "حفظ باسم", "IMPORT PREVIEW": "معاينة الاستيراد", "IMPORT REFUSED": "تم رفض الاستيراد", "CUSTOM ZONE ADDED": "تمت إضافة نطاق مخصص", "SHAPEFILE IMPORT ERROR": "خطأ استيراد شيب فايل", "COMMAND": "أمر", "Command failed": "فشل الأمر", "Unknown command": "أمر غير معروف", "DESELECTED": "أُلغي التحديد", "CLEARED": "تم المسح", "PICK": "اختيار"};
    Object.assign(CMDARX, {"PLOT STOPPED": "توقف الرسم", "SELECT": "تحديد", "IMPORT": "استيراد", "KEYPAD": "لوحة الأرقام", "LAYOUT": "التخطيط", "DIMALIGNED": "بُعد مائل", "DROP-PT": "إسقاط نقطة", "STA/OFF": "محطة/إزاحة", "Z-INTERP": "استيفاء المنسوب", "ROT-RECT": "مستطيل مائل", "CIRCLE-DIA": "دائرة بقطر", "SO-ANG": "توقيع (زاوية ومسافة)", "SO-OFF": "توقيع (إزاحة بنقطتين)", "SO-LINE": "توقيع (محطة وإزاحة)", "TRAVERSE": "مضلع", "POLYLINE": "خط متعدد", "GRID": "شبكة", "LICENSE ACTIVE": "الترخيص مفعّل", "NEW DRAWING": "رسم جديد", "OPENED FILE": "تم فتح ملف", "SAVED COPY": "نسخة محفوظة", "SHARE FAILED": "فشل المشاركة", "SAVE FAILED": "فشل الحفظ", "HOT GRIP": "مقبض نشط", "GRIP DRAG": "سحب المقبض", "GRIP EDIT DONE": "تم تعديل المقبض", "GRIP PLACED": "تم وضع المقبض", "ADJUST POINT": "تعديل النقطة", "RECOVERED": "تم الاسترجاع", "RECOVERY RESTORED": "تم استرجاع الحفظ", "DRAFT RESTORED": "تم استرجاع المسودة", "DONE": "تم", "ZONE": "النطاق", "ID": "رقم", "LANGUAGE": "اللغة", "SELECTED": "محدد", "SAVING...": "جارٍ الحفظ...", "COLUMN CHECK": "فحص الأعمدة", "NOT IMPORTED": "لم يتم الاستيراد", "NOTHING FOUND IN": "لا يوجد شيء في", "NO POINTS FOUND in": "لا توجد نقاط في", "OPENING": "جاري الفتح", "SAVED TO DOWNLOADS": "تم الحفظ في التنزيلات", "UNDO": "تراجع", "SUBTRACT": "طرح", "GPS CONVERSION FAILED": "فشل تحويل GPS", "GPS PERMISSION DENIED": "تم رفض إذن الموقع", "GPS UNAVAILABLE": "الموقع غير متاح", "WAITING FOR GPS FIX...": "انتظار إحداثيات GPS...", "OFFLINE GPS STOPPED": "تم إيقاف GPS بدون إنترنت", "OFFLINE GPS": "GPS بدون إنترنت", "GPS": "GPS", "AREA-OFF": "إزاحة مساحة", "Z-INTERP ": "استيفاء المنسوب", "OCR FAILED": "فشل قراءة الصورة", "OCR IMPORT CANCELLED": "أُلغي استيراد الصورة"});
    const CMDAR = { MOVE: 'تحريك', SCALE: 'تحجيم', ROTATE: 'تدوير', COPY: 'نسخ', MIRROR: 'انعكاس', TRIM: 'قص', EXTEND: 'تمديد', OFFSET: 'إزاحة', DELETE: 'حذف', ERASE: 'حذف', LINE: 'خط', PLINE: 'خط متعدد', CIRCLE: 'دائرة', ARC: 'قوس', RECT: 'مستطيل', TEXT: 'نص', JOIN: 'دمج', DIST: 'مسافة', AREA: 'مساحة', STAKE: 'توقيع', PAN: 'تحريك العرض', 'ID POINT': 'تعريف نقطة', MODIFY: 'تعديل' };
    // v274 (Main 14:11): Settings drawer sentences, full Arabic (فصحى); technical terms stay English
    Object.assign(AR, {"One tap loads a whole configuration. Save your own with SAVE CURRENT.": "لمسة واحدة تحمّل إعدادًا كاملًا. احفظ إعدادك الخاص بزر SAVE CURRENT.", "Applies live on the canvas. Brightness/contrast help in direct sun.": "يُطبَّق مباشرةً على لوحة الرسم. السطوع والتباين يفيدان تحت أشعة الشمس المباشرة.", "Default: a menu closes after you pick a command. Pin any menu with its \uD83D\uDCCC button, or switch keep-open ON here.": "الافتراضي: تُغلق القائمة بعد اختيار أمر. ثبّت أي قائمة بزر \uD83D\uDCCC الخاص بها، أو فعّل keep-open من هنا.", "Ask me to save every": "تذكير بالحفظ كل", "Nothing is saved without your tap. Emergency copy goes to a separate recovery slot only.": "لا يُحفظ شيء دون لمسك. تذهب النسخة الطارئة إلى خانة استرداد منفصلة فقط.", "No project saved on this device yet.": "لا يوجد مشروع محفوظ على هذا الجهاز بعد.", "Starts every board command and reports green / red. It checks that each command responds without an error. Numbers are checked by separate hard-number tests.": "يشغّل كل أمر في اللوحة ويعرض النتيجة بالأخضر / الأحمر. يتحقق من أن كل أمر يستجيب دون خطأ. الأرقام تُفحص باختبارات أرقام صلبة منفصلة."});
    // v274: Settings drawer labels (فصحى, technical terms stay English); only keys the dictionary does not have yet
    { const D = {"Presets": "إعدادات جاهزة", "\u2699\uFE0F SETTINGS": "الإعدادات", "SAVE CURRENT AS PRESET": "حفظ الحالي كإعداد جاهز", "Display & Screen": "العرض والشاشة", "Interface Layout": "تخطيط الواجهة", "Side Rail": "الشريط الجانبي", "Folder Sheet": "ورقة المجلدات", "Classic Tabs": "تبويبات كلاسيكية", "Menus": "القوائم", "Auto-close after command": "إغلاق تلقائي بعد الأمر", "Keep menus open": "إبقاء القوائم مفتوحة", "Save & Data": "الحفظ والبيانات", "Reset To App Defaults": "إعادة الضبط إلى افتراضيات التطبيق", "Self-Test": "الاختبار الذاتي", "Run Self-Test": "تشغيل الاختبار الذاتي", "Canvas Background": "خلفية لوحة الرسم", "Text & Labels": "النصوص والتسميات", "Grid": "الشبكة"}; Object.keys(D).forEach(k => { if (!AR[k]) AR[k] = D[k]; }); }
    const ARP = {"Pick 1st Point": "اختر النقطة الأولى","Pick 2nd Point": "اختر النقطة الثانية","Pick 1st Diameter Pt": "اختر نقطة القطر الأولى","Pick 2nd Diameter Pt": "اختر نقطة القطر الثانية","Pick 1st Known Z Pt": "اختر النقطة الأولى بمنسوب معلوم","Pick 2nd Known Z Point": "اختر النقطة الثانية بمنسوب معلوم","Pick 1st Leg Point": "اختر نقطة الضلع الأولى","Pick End Leg Point": "اختر نقطة نهاية الضلع","Pick 1st corner": "اختر الركن الأول","Pick OPPOSITE corner": "اختر الركن المقابل","Pick 2nd extension line origin": "اختر أصل خط الامتداد الثاني","Pick Arrow Tip Point": "اختر نقطة رأس السهم","Pick Backsight Point": "اختر نقطة الإسناد الخلفي","Pick Base End": "اختر نهاية خط الأساس","Pick Base Start": "اختر بداية خط الأساس","Pick Base Point (Snap)": "اختر نقطة الأساس (التقاط)","Pick CENTER point": "اختر نقطة المركز","Pick DIRECTION point": "اختر نقطة الاتجاه","Pick Direction Point P2": "اختر نقطة الاتجاه الثانية","Pick Destination Point (Snap)": "اختر نقطة الهدف (التقاط)","Pick END point or Snap": "اختر نقطة النهاية أو الالتقاط","Pick End Point": "اختر نقطة النهاية","Pick Line 1 End": "اختر نهاية الخط الأول","Pick Line 1 Start": "اختر بداية الخط الأول","Pick Line 2 End": "اختر نهاية الخط الثاني","Pick Line 2 Start": "اختر بداية الخط الثاني","Pick Line End": "اختر نهاية الخط","Pick Line Start": "اختر بداية الخط","Pick Mid Point on Arc": "اختر نقطة منتصف القوس","Pick Point to Project": "اختر النقطة المراد إسقاطها","Pick RADIUS point": "اختر نقطة نصف القطر","Pick Reference P1": "اختر النقطة المرجعية الأولى","Pick START point or Snap": "اختر نقطة البداية أو الالتقاط","Pick Start Point": "اختر نقطة البداية","Pick Station Point": "اختر نقطة المحطة","Pick Target Point": "اختر النقطة الهدف","Pick Text Location": "اختر مكان النص","Pick Vertex (Corner)": "اختر الرأس (الزاوية)","Pick Width Point": "اختر نقطة العرض","Pick corners then tap FINISH": "اختر الأركان ثم اضغط إنهاء","Pick points then tap FINISH": "اختر النقاط ثم اضغط إنهاء","Pick points on screen (default).": "اختر النقاط من الشاشة (الافتراضي).","Pick position on screen": "اختر الموضع على الشاشة","Pick start of text baseline": "اختر بداية سطر النص","Pick the dimension line location (tap on the side you want)": "اختر موضع خط البُعد (اضغط على الجهة المطلوبة)","Pick is not available here": "الاختيار غير متاح هنا","Tap closer to a Line": "اضغط أقرب للخط","Tap closer to a Point": "اضغط أقرب للنقطة","Tap closer to an item": "اضغط أقرب للعنصر","Tap closer to an object": "اضغط أقرب للعنصر","Tap closer to Base Line": "اضغط أقرب لخط الأساس","Tap near Line to stake": "اضغط قرب الخط للتوقيع","Tap near Reference Line": "اضغط قرب الخط المرجعي","Tap near a Line to offset": "اضغط قرب الخط للإزاحة","Tap near a Point to edit": "اضغط قرب النقطة للتعديل","Tap near end of a Line": "اضغط قرب نهاية الخط","Tap near item or ID tag": "اضغط قرب العنصر أو رقم النقطة","Tap near item to move": "اضغط قرب العنصر للنقل","Tap near line end to extend": "اضغط قرب نهاية الخط للتمديد","Tap on a Line to trim": "اضغط على الخط للقص","Tap line segment part to trim": "اضغط على الجزء المراد قصه من الخط","Tap Base Line": "اضغط خط الأساس","Tap Line to divide": "اضغط الخط المراد تقسيمه","Tap an existing POINT on the drawing": "اضغط على نقطة موجودة في الرسم","Tap closed Polygon or Circle": "اضغط مضلعاً مغلقاً أو دائرة","Tap items on screen": "اضغط العناصر على الشاشة","Tap the outer parcel first": "اضغط القطعة الخارجية أولاً","tap the SIDE to offset to": "اضغط الجهة المطلوب الإزاحة إليها","tap DESTINATION point": "اضغط نقطة الهدف","tap DESTINATION (Esc / Finish to end)": "اضغط نقطة الهدف (إنهاء لإنهاء الأمر)","tap 2ND mirror-line point": "اضغط النقطة الثانية لخط الانعكاس","tap NEW length point": "اضغط نقطة الطول الجديدة","tap NEW direction point": "اضغط نقطة الاتجاه الجديدة","tap REFERENCE length point": "اضغط نقطة الطول المرجعية","tap REFERENCE direction point": "اضغط نقطة الاتجاه المرجعية","tap on screen / اختر نقطة من الشاشة": "اختر نقطة من الشاشة","distance must be greater than zero": "المسافة لازم تكون أكبر من صفر","distance too large for this shape": "المسافة أكبر من حجم الشكل","same point ignored (radius 0), pick a different RADIUS point": "نفس النقطة تم تجاهلها (نصف القطر صفر)، اختر نقطة نصف قطر أخرى","same point ignored, pick a different 2nd point": "نفس النقطة تم تجاهلها، اختر نقطة ثانية مختلفة","same point ignored, pick a different END point": "نفس النقطة تم تجاهلها، اختر نقطة نهاية مختلفة","same point ignored, pick a different OPPOSITE corner": "نفس النقطة تم تجاهلها، اختر ركناً مقابلاً مختلفاً","the two points are the same, pick the 2nd point again": "النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى","select objects first": "اختر العناصر أولاً","select 2 or more lines / open polylines": "اختر خطين أو أكثر / خطوطاً متعددة مفتوحة","Select something first": "اختر شيئاً أولاً","Select an element first": "اختر عنصراً أولاً","Select at least one item first": "اختر عنصراً واحداً على الأقل أولاً","Select at least one parcel": "اختر قطعة واحدة على الأقل","Select a text first (Text Size applies to text objects)": "اختر نصاً أولاً (حجم النص يخص عناصر النص)","Select items first (tap or drag a window), then the command": "اختر العناصر أولاً (لمس أو سحب نافذة) ثم الأمر","selection is on hidden layers": "التحديد على طبقات مخفية","nothing at tap (drag a window for many)": "لا يوجد شيء عند اللمس (اسحب نافذة لعدة عناصر)","drag to move the view. Tap an item to select it.": "اسحب لتحريك العرض. اضغط عنصراً لتحديده.","drag it, or tap the new position": "اسحبه أو اضغط الموضع الجديد","drag, release to keep": "اسحب وأفلت للتثبيت","move, release to place (Undo restores)": "حرّك وأفلت للوضع (التراجع يعيد)","enter both numbers": "أدخل الرقمين","choose snap modes": "اختر أوضاع الالتقاط","choose the column order": "اختر ترتيب الأعمدة","check the active zone": "تحقق من النطاق النشط","the drawing zone is not set, nothing plotted": "نطاق الرسم غير محدد، لم يُرسم شيء","the saved data of this drawing was not found on this device": "بيانات هذا الرسم المحفوظة غير موجودة على هذا الجهاز","turn on Location on the phone": "شغّل الموقع في الهاتف","allow Location for this app in phone settings": "اسمح بالموقع لهذا التطبيق من إعدادات الهاتف","permission DENIED.": "تم رفض الإذن.","permission OK, searching for satellites (stay in open sky)...": "الإذن مقبول، جاري البحث عن أقمار (ابقَ في السماء المفتوحة)...","permission OK but NO FIX after 20 s. Turn on phone Location (High accuracy) and go to open sky.": "الإذن مقبول لكن لا إحداثيات بعد 20 ثانية. شغّل موقع الهاتف (دقة عالية) واذهب لمكان مفتوح.","still trying... go to open sky": "ما زال يحاول... اذهب لمكان مفتوح","no answer after 20 s. You did not allow location, or the browser blocks it here.": "لا رد بعد 20 ثانية. لم تسمح بالموقع أو المتصفح يمنعه هنا.","tap ALLOW on the browser location question.": "اضغط سماح على سؤال الموقع في المتصفح.","GPS NOT SUPPORTED ON THIS DEVICE": "الـGPS غير مدعوم على هذا الجهاز","ACQUIRING OFFLINE SATELLITES...": "جاري التقاط أقمار بدون إنترنت...","WAITING FOR GPS FIX... (check Location permission)": "انتظار إحداثيات GPS... (تحقق من إذن الموقع)","OFFLINE GPS STOPPED": "تم إيقاف GPS بدون إنترنت","CANCELLED": "أُلغي","GRIP CANCELLED": "أُلغي المقبض","IMPORT CANCELLED": "أُلغي الاستيراد","REPEAT STOPPED": "تم إيقاف التكرار","NO PREVIOUS COMMAND": "لا يوجد أمر سابق","Command cancelled. Nothing was changed.": "تم إلغاء الأمر. لم يتغير شيء.","3-PT ARC CREATED": "تم إنشاء القوس (3 نقاط)","RECTANGLE CREATED": "تم إنشاء المستطيل","ROTATED RECTANGLE CREATED": "تم إنشاء المستطيل المائل","LEADER ADDED": "تمت إضافة الملاحظة","LINE CREATED. Choose LINE again for the next line": "تم إنشاء الخط. اختر خطاً مرة أخرى للخط التالي","LINE EXTENDED": "تم تمديد الخط","LINE TRIMMED": "تم قص الخط","ITEM DELETED": "تم حذف العنصر","ID POINT TAG DELETED": "تم حذف رقم النقطة","ID PINNED (Use EDIT -> Delete to remove)": "تم تثبيت الرقم (استخدم حذف من تعديل لإزالته)","POLYLINE CLOSED": "تم إغلاق الخط المتعدد","POLYLINE SAVED": "تم حفظ الخط المتعدد","POINT STYLE APPLIED": "تم تطبيق نمط النقطة","POINT STYLE SAVED": "تم حفظ نمط النقطة","TEXT ADDED": "تمت إضافة النص","TEXT ADDED ALONG LINE": "تمت إضافة نص على الخط","TEXT STYLE SAVED": "تم حفظ نمط النص","PROJECT LOADED": "تم تحميل المشروع","PROJECT SAVED TO DEVICE": "تم حفظ المشروع على الجهاز","NEW PROJECT": "مشروع جديد","UNDO DONE": "تم التراجع","REDO DONE": "تمت الإعادة","SELECTION CLEARED": "تم مسح التحديد","READOUT CLEARED": "تم مسح القراءة","REPORT COPIED": "تم نسخ التقرير","RESULT COPIED": "تم نسخ النتيجة","Copied": "تم النسخ","Copy blocked: send a screenshot instead": "النسخ ممنوع: أرسل لقطة شاشة بدلاً منه","Choose a screenshot or photo of a point table": "اختر لقطة شاشة أو صورة لجدول النقاط","No item found at tap": "لا يوجد عنصر عند اللمس","No point found at tap": "لا يوجد نقطة عند اللمس","No boundary in path": "لا يوجد حد في المسار","No closed boundary found at tap": "لا يوجد حد مغلق عند اللمس","No closed parcel at tap": "لا توجد قطعة مغلقة عند اللمس","No intersecting line found": "لا يوجد خط متقاطع","No ID labels": "لا توجد أرقام نقاط","Nothing to export (this scope/format)": "لا يوجد ما يُصدَّر (هذا النطاق/الصيغة)","Lines are parallel (No intersection)": "الخطوط متوازية (لا تقاطع)","Invalid Arc (Collinear points)": "قوس غير صالح (نقاط على استقامة واحدة)","JSON PARSE ERROR": "خطأ في قراءة JSON","NO RECOGNIZED CONTENT": "لا يوجد محتوى معروف","NO SHAPEFILE (.shp) INSIDE": "لا يوجد ملف ‎.shp‎ داخل الملف","PASTE TEXT OR CHOOSE A FILE FIRST": "الصق نصاً أو اختر ملفاً أولاً","Need at least 2 sections (Station Area)": "مطلوب مقطعين على الأقل (مساحة المحطة)","Need at least 3 corners (E N per line)": "مطلوب 3 أركان على الأقل (شرقي شمالي في كل سطر)","Point size must be more than 0": "حجم النقطة لازم يكون أكبر من صفر","Text height must be more than 0": "ارتفاع النص لازم يكون أكبر من صفر","Text height must be a number greater than 0": "ارتفاع النص لازم يكون رقم أكبر من صفر","Type the text first": "اكتب النص أولاً","This is the last open drawing": "هذا آخر رسم مفتوح","Touch & drag crosshair (Auto-Snap ON)": "المس واسحب علامة التقاطع (الالتقاط التلقائي مفعّل)","YOUR DEFAULTS SAVED ON THIS DEVICE": "تم حفظ افتراضياتك على هذا الجهاز","Move the cursor in the direction first, then type the distance.": "حرّك المؤشر في الاتجاه أولاً ثم اكتب المسافة.","pick a first point before Dist+Az": "اختر نقطة أولى قبل المسافة والسمت","pick a first point before dE/dN": "اختر نقطة أولى قبل فرق الشرقي والشمالي","new length is zero, cancelled": "الطول الجديد صفر، تم الإلغاء","reference length is zero, cancelled": "الطول المرجعي صفر، تم الإلغاء","nothing added": "لم يُضف شيء","moved": "تم النقل","non-finite coordinate": "إحداثي غير صالح","SAVE FAILED (storage full?)": "فشل الحفظ (المساحة ممتلئة؟)","Tap on screen": "اضغط على الشاشة","No closed shape (Polygon, Rectangle, Circle) in the selection": "لا يوجد شكل مغلق (مضلع، مستطيل، دائرة) في التحديد","No closed shapes on the board (Polygon, Rectangle, Circle)": "لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)","No parcel inside the outer parcel at tap (a hole outside it is ignored)": "لا توجد قطعة داخل القطعة الخارجية عند اللمس (الفتحة خارجها تُتجاهل)","That parcel is not inside the outer parcel (a hole outside it is ignored)": "هذه القطعة ليست داخل القطعة الخارجية (الفتحة التي خارجها لا تحسب)","No shape at the tap. Tap inside a parcel that lies inside the outer one": "لا يوجد شكل عند اللمس. اضغط داخل قطعة داخلة في القطعة الخارجية"};
    Object.keys(CMDARX).forEach(k => { CMDAR[k] = CMDARX[k]; });
    window.SC_arCmd = function (t) { t = String(t || '').trim().toUpperCase(); return CMDAR[t] || ''; };
    Object.assign(AR, {'SAVE AS / حفظ باسم': 'حفظ باسم', 'Height / Depth (m), negative = cut, 0 = off': 'الارتفاع أو العمق (م)، القيمة السالبة = حفر، 0 = إيقاف', 'SAVE AS': 'حفظ باسم'});
    // v300.3 (Main 15:00): the 20 strings that stayed English in Arabic mode. Each key is the EXACT text the app
    // sends (captured from #cmdPrompt in the live DOM, no ' - Edit > Copy' hint suffix), so the lookup always hits.
    const _n20 = t => String(t || '').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim();
    const PROMPT20 = {};
    [
        ['COPY: SELECT items (tap, or drag a window); COPY continues by itself', 'COPY: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر COPY يكمل تلقائيًا'],
        ['ROTATE: SELECT items (tap, or drag a window); ROTATE continues by itself', 'ROTATE: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر ROTATE يكمل تلقائيًا'],
        ['MIRROR: SELECT items (tap, or drag a window); MIRROR continues by itself', 'MIRROR: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر MIRROR يكمل تلقائيًا'],
        ['SCALE: SELECT items (tap, or drag a window); SCALE continues by itself', 'SCALE: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر SCALE يكمل تلقائيًا'],
        ['JOIN: tap the lines / polylines to join (2 or more), then tap FINISH - continues by itself', 'JOIN: اضغط الخطوط أو الخطوط المتعددة المراد دمجها (اثنان أو أكثر)، ثم اضغط FINISH - يكمل تلقائيًا'],
        ['Precision: 4 decimals (display only)', 'Precision: 4 خانات عشرية (للعرض فقط)'],
        ['GPS BLOCKED: this browser has no location permission for this page. Open the browser Site settings > Location > Allow. [code 1]', 'GPS BLOCKED: لا يوجد إذن موقع لهذه الصفحة في المتصفح. افتح إعدادات الموقع في المتصفح > Location > Allow. [code 1]'],
        ['AREA: Tap each parcel (closed shape), then FINISH (appears after the first parcel)', 'AREA: اضغط كل قطعة (شكل مغلق)، ثم اضغط إنهاء (يظهر بعد أول قطعة)'],
        ['AREA OF SELECTED: SELECT closed shapes (tap, or drag a window), then tap Area of Selected again', 'المنطقة المحددة: حدد الأشكال المغلقة (بلمسة، أو اسحب إطارًا)، ثم اضغط المنطقة المحددة مرة أخرى'],
        ['SUBTRACT [1/2]: tap the OUTER parcel', 'طرح [1/2]: اضغط القطعة الخارجية'],
        ['Pick base on screen', 'اختر الأساس من الشاشة'],
        ['Readings before recording (1-100)', 'عدد القراءات قبل التسجيل (1-100)'],
    ].forEach(p => {
        PROMPT20[p[0]] = p[1]; PROMPT20[_n20(p[0])] = p[1];
        // v300.4 (Main 15:08): the in-drawing SELECT panel strips the "COPY: " prefix before asking, so the body
        // of the sentence needs its own key (the Arabic body is the Arabic line without its command prefix).
        const _pfx = /^[A-Z][A-Z0-9 \/&()+\-]{1,40}?\s*:\s*/;
        const b = p[0].replace(_pfx, ''), ba = p[1].replace(_pfx, '');
        if (b !== p[0]) { PROMPT20[b] = ba; PROMPT20[_n20(b)] = ba; }
    });
    Object.assign(AR, {'Check Duplicates': 'فحص النقاط المكررة', 'Point Size': 'حجم النقطة', 'Traverse': 'المضلع', 'Leveling': 'المناسيب',
        /* v3172 (Main 12:21): «المناسيب» is a budget, not leveling; and two snap rows had no Arabic at all. */
        'Grid Volumes': 'حجوم الشبكة', 'Quadrant (Circle)': 'ربع (دائرة)', 'Node (Point)': 'عقدة (نقطة)', 'Nearest on Line': 'أقرب نقطة على الخط', 'Tangent (Circle)': 'مماس (دائرة)'});
    Object.assign(AR, {'Check Duplicates': 'فحص النقاط المكررة', 'Point Size': 'حجم النقطة', 'Traverse': 'المضلع', 'Leveling': 'المناسيب',
        /* v3172 (Main 12:21): «المناسيب» is a budget, not leveling; and two snap rows had no Arabic at all. */
        'Grid Volumes': 'حجوم الشبكة', 'Quadrant (Circle)': 'ربع (دائرة)', 'Node (Point)': 'عقدة (نقطة)', 'Nearest on Line': 'أقرب نقطة على الخط', 'Tangent (Circle)': 'مماس (دائرة)'});    /* v3274 fix (dev 01:19, item 8): the five Edit step lines were English or mixed inside the Arabic bar. The bar
       shows the Arabic of a prompt when this table has it, so the Arabic lives here, next to the others. */
    Object.assign(PROMPT20, {
        'COPY: tap BASE point': '\u0646\u0633\u062e: \u0627\u0636\u063a\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633',
        'MIRROR [1/2]: tap 1ST mirror-line point': '\u0645\u0631\u0622\u0629 [1/2]: \u0627\u0636\u063a\u0637 \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 \u0644\u062e\u0637 \u0627\u0644\u0645\u0631\u0622\u0629',
        'MIRROR [2/2]: tap 2ND mirror-line point': '\u0645\u0631\u0622\u0629 [2/2]: \u0627\u0636\u063a\u0637 \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u062b\u0627\u0646\u064a\u0629 \u0644\u062e\u0637 \u0627\u0644\u0645\u0631\u0622\u0629',
        'SCALE [1/3]: tap BASE point': '\u062a\u062d\u062c\u064a\u0645 [1/3]: \u0627\u0636\u063a\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0623\u0633\u0627\u0633',
        'SCALE [2/3]: tap REFERENCE length point': '\u062a\u062d\u062c\u064a\u0645 [2/3]: \u0627\u0636\u063a\u0637 \u0646\u0642\u0637\u0629 \u0637\u0648\u0644 \u0627\u0644\u0645\u0631\u062c\u0639',
        'SCALE [3/3]: tap NEW length point': '\u062a\u062d\u062c\u064a\u0645 [3/3]: \u0627\u0636\u063a\u0637 \u0646\u0642\u0637\u0629 \u0627\u0644\u0637\u0648\u0644 \u0627\u0644\u062c\u062f\u064a\u062f'
    });
    window.SC_arPrompt = function (t) {
        t = String(t || '').trim(); if (!t || /[\u0600-\u06FF]/.test(t)) return '';
        { const _e = PROMPT20[t] || PROMPT20[_n20(t)]; if (_e) return _e; }
        for (let fi = 0; fi < PRFULL.length; fi++) { const fm = PRFULL[fi][0].exec(t); if (fm) { const fv = (typeof PRFULL[fi][1] === 'function') ? PRFULL[fi][1].apply(null, fm) : PRFULL[fi][1]; if (fv) return fv; } }
        let o = t, hit = 0, pre = '';
        { const m = o.match(/^([A-Z][A-Z0-9 \/\-]{1,22}?)\s*(\[[^\]]*\])?\s*:\s*/); if (m && CMDAR[m[1].trim()]) { pre = CMDAR[m[1].trim()] + (m[2] ? ' ' + m[2] : '') + ': '; o = o.slice(m[0].length); hit++; } }
        { const k = o.trim(); if (ARP[k]) { o = ARP[k]; hit++; } else { for (let i = 0; i < PRX.length; i++) { const r = PRX[i][0]; r.lastIndex = 0; if (r.test(o)) { r.lastIndex = 0; o = o.replace(r, PRX[i][1]); hit++; } } } }
        // v266: never hand back a half-translated line - if Latin words are left, show the English alone
        const ACR = /\b(GPS|DXF|JSON|GEOJSON|SHP|KMZ|GML|LAS|JSON|ZIP|PDF|CSV|TXT|KML|GPX|SDR|GSI|XML|SCAD|UTM|OCR|DWG|APK|P1|P2|P3|ID|3D|2D|DMS|LIST|QSAVE|ORTHO|SNAP|GRID|ZOOM|PLOT|HATCH|AREA|DIST|POINT|LINE|POLYLINE|CIRCLE|RECTANGLE|LEADER|TEXT|AZIMUTH|TRAVERSE|LEVELING|OFFSET|COPY|MOVE|ROTATE|UNDO|REDO|SAVE|OPEN|NEW)\b/g;
        /* v3191 (Main 14:41): the bar line «RECORDED GPS2 (±5.0m)» stayed English because this guard counted the id
           GPS2 as leftover Latin - ACR matches the bare acronym, not an id with a number on it - and threw away the
           vetted translation. Ids are data, so an acronym followed by digits is stripped like an acronym. */
        if (hit && /(^|[^A-Za-z])[A-Za-z]{2,}([^A-Za-z]|$)/.test(o.replace(/\[[^\]]*\]/g, '').replace(ACR, ' ').replace(/\b[A-Z]{2,}[0-9]+\b/g, ' ').replace(/\b[A-Za-z]{1,2}[0-9]{1,4}\b/g, ' '))) return '';
        return hit ? (pre + o) : '';
    };
    Object.assign(AR, {"Settings": "الإعدادات", "Display": "العرض", "Top icon row": "صف الأيقونات العلوي", "Bottom tabs": "التبويبات السفلية", "Appearance": "المظهر", "Main screen": "الشاشة الرئيسية", "Light": "فاتح", "Dark": "داكن", "Drawing board": "لوحة الرسم", "High Contrast": "تباين عالٍ", "Drawing display": "عرض الرسم", "Default": "افتراضي", "Off": "إيقاف", "Normal": "عادي", "Medium": "متوسط", "Thick": "سميك", "App": "التطبيق", "Layout": "التخطيط", "Lock layout": "قفل التخطيط", "Reset layout": "إعادة ضبط التخطيط", "Loupe (magnifier)": "العدسة (المكبّر)", "Show loupe when holding in a draw command": "إظهار العدسة عند الضغط المطوّل في أمر الرسم", "Help": "مساعدة", "Locked by default so a touch never moves a button. Turn Lock OFF to rearrange: drag any button (top row, left commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST) anywhere on the board.": "مقفل افتراضياً حتى لا يحرّك اللمس أي زر. أوقف القفل لإعادة الترتيب: اسحب أي زر إلى أي مكان على اللوحة."});
    Object.assign(AR, {"Point ID": "رقم النقطة", "Elevation (Z)": "المنسوب (Z)", "Code (Optional)": "الكود (اختياري)", "Coordinates": "إحداثيات", "Easting (E)": "الإحداثي الشرقي (E)", "Northing (N)": "الإحداثي الشمالي (N)"});
    Object.assign(AR, {"Background": "الخلفية", "Grid (squares)": "الشبكة (مربعات)", "On": "تشغيل", "Grid color": "لون الشبكة", "Line weight": "سمك الخط"});
    Object.assign(AR, {"Layers & Selection Manager": "مدير الطبقات والتحديد", "Auto (each command uses its own layer)": "تلقائي (كل أمر يستخدم طبقته)", "+ Add": "+ إضافة", "Select on Screen": "تحديد على الشاشة", "Select Similar": "تحديد المتشابه", "Assign Layer": "تعيين طبقة", "Clear Sel": "مسح التحديد", "Selected Items": "العناصر المحددة", "Zone": "النطاق", "GPS On-Off": "تشغيل/إيقاف GPS", "Save GPS Point": "حفظ نقطة GPS", "Readings": "القراءات", "Go to my location": "الذهاب إلى موقعي", "GPS Test": "اختبار GPS", "Min accuracy": "أقل دقة", "Auto-record": "تسجيل تلقائي"});
    Object.assign(AR, {"Formation": "التشكيل", "Grid": "الشبكة", "Import file": "استيراد ملف", "Plot origin (optional, for PLOT)": "أصل الرسم (اختياري، للرسم)", "CALCULATE": "احسب", "Coordinate Converter": "محول الإحداثيات", "Zone": "النطاق", "DATA": "البيانات", "Choose file": "اختيار ملف", "Template": "قالب", "No data yet. Type, paste or choose a file.": "لا توجد بيانات بعد. اكتب أو الصق أو اختر ملفاً.", "FORMAT": "الصيغة", "Lat/Lon to UTM": "خط العرض/الطول إلى UTM", "UTM to Lat/Lon": "UTM إلى خط العرض/الطول", "Swap the two columns": "تبديل العمودين", "CONVERT": "حوّل"});
    Object.assign(AR, {"Import Text": "استيراد النص", "Text Options...": "خيارات النص...", "Save As / Export": "حفظ باسم / تصدير", "What to save": "ما الذي سيُحفظ", "Format": "الصيغة", "File name": "اسم الملف", "Save location": "مكان الحفظ", "Everything": "الكل", "Selected Only": "المحدد فقط", "Visible Layers": "الطبقات المرئية", "Points Only": "النقاط فقط", "Choose Layers...": "اختيار الطبقات...", "SAVE": "حفظ", "Project": "مشروع", "Excel": "إكسل", "AutoCAD": "أوتوكاد", "Google Earth": "جوجل إيرث", "Google Earth zipped": "جوجل إيرث مضغوط", "Leica": "ليكا", "Sokkia": "سوكيا", "Text": "نص", "XYZ": "XYZ", "Points": "نقاط", "GeoJSON": "GeoJSON", "GPS": "GPS", "JSON": "JSON", "LandXML": "LandXML", "Drawing": "رسم", "Image": "صورة", "Shapefile": "شيب فايل", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Save As (.scad)": "حفظ باسم (.scad)", "Check Dup": "فحص النقاط المكررة", "Easting": "الشرقي", "Northing": "الشمالي", "Code": "الكود", "Elevation": "المنسوب", "Point Size": "حجم النقطة", "Point Style (PDMODE)": "نمط النقطة (PDMODE)", "Point Color": "لون النقطة", "fixed size, does not change when you zoom": "حجم ثابت لا يتغير مع التكبير", "size in meters, grows and shrinks with zoom": "الحجم بالمتر، يكبر ويصغر مع التكبير", "Apply": "تطبيق", "Duplicate Points Found (< 5 mm)": "نقاط مكررة (< 5 مم)", "CHECK DUPLICATES": "فحص النقاط المكررة"});
    Object.assign(AR, {"XYZ (.xyz)": "نقاط XYZ (.xyz)", "GeoJSON (.geojson)": "جيو JSON (.geojson)", "GPS (.gpx)": "نقاط GPS (.gpx)", "JSON (.json)": "ملف JSON (.json)", "LandXML (.xml)": "لاند XML (.xml)", "Project (.scad)": "مشروع (.scad)", "Field (Bright Sun)": "ميداني (شمس ساطعة)", "Office (Dark)": "مكتب (داكن)", "Grid ON": "الشبكة مفعّلة", "Grid OFF": "الشبكة مغلقة", "Line Weight": "سماكة الخط", "Thin": "رقيق", "Bold": "عريض", "Heavy": "ثقيل", "X-Heavy": "ثقيل جدًا", "Text Size Mode": "طريقة حجم النص", "Auto-Scale (m)": "تحجيم تلقائي (م)", "Fixed Pixels": "بكسلات ثابتة", "Declutter Labels": "تنظيف التداخل", "2 min": "دقيقتان", "5 min": "5 دقائق", "10 min": "10 دقائق"});
    const PREF = [["Existing levels: one grid ROW", "المناسيب الحالية: صف واحد من الشبكة في كل سطر، القيم مفصولة بمسافة"], ["Expected order:", "الترتيب المتوقع:"]];
    PREF.push.apply(PREF, [["Or choose a file", "أو اختر ملفًا ⁦(CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, XML, ZIP, SCAD)⁩"], ["Best available:", "الأفضل المتاح: منتقي المجلد أو المشاركة أو التنزيل."], ["Like AutoCAD PDMODE", "مثل PDMODE / PDSIZE في أوتوكاد. حجم النقطة المخزن في DWG لا يُقرأ."]]);
    Object.assign(AR, {"Auto (best)": "تلقائي (الأفضل)", "Choose Folder": "اختيار مجلد", "Share via Apps": "مشاركة عبر التطبيقات", "Quick Download": "تنزيل سريع"});
    Object.assign(AR, {"No": "م", "Type": "النوع", "Layer": "الطبقة", "Area m²": "المساحة م²", "Perim. m": "المحيط م", "TOTAL": "الإجمالي", "Save CSV": "حفظ CSV", "Export CSV": "تصدير CSV", "Import CSV": "استيراد CSV", "Circle": "دائرة", "Rectangle": "مستطيل", "Polyline": "خط متعدد", "Volume m³": "الحجم م³"});
    Object.assign(AR, {"ORTHO: ON": "متعامد", "ORTHO: OFF": "متعامد", "ORTHO ON": "متعامد", "ORTHO": "متعامد", "SNAP: ON": "الالتقاط", "SNAP: OFF": "الالتقاط", "SNAP ON": "الالتقاط", "SNAP OFF": "الالتقاط", "GRID: ON": "الشبكة مفعّلة", "GRID: OFF": "الشبكة مغلقة", "GRID ON": "الشبكة مفعّلة", "GRID OFF": "الشبكة مغلقة"});
    const SEL = '.sc-hm-opt b,#hmPlusMenu button,.sc-hm-nav span,#modalBody td,#modalBody b,#modalBody label,#modalBody th,#modalBody small,.sc-set-title,.sc-note,.sc-set-title,.sc-fm-lbl,.sc-fbtn,.sc-drw-lbl,.sc-chip,.cv2-note,#modalBody span,#modalBody .m-btn,#modalTitle,#modalBody .m-btn,#modalBody b,#modalBody div:not(:has(*)),.sc-sp-body span,.sc-sp-gt,.sc-hm-title,.sc-sp-ht,.sc-sp-th,.sc-sp-dd,.sc-sp-body .sc-note,.sc-sp-body .sc-hm-btn,.sc-hm-dt,.sc-hm-btn,.sc-hm-opt,.sc-hm-dlg label,.sc-st-lb,.sc-hm-tab,.sc-hm-empty,.sc-tb-lb,.sc-dk-lb,.fab-btn .lb,#scBtnColor span:last-child,#scBtnSize span:last-child,#scBtnText span:last-child,#scCmdBar button,#scCmdBar .pr';
    function pass() {
        // v266 (Main 07:48): the Settings page was translated by two layers that disagreed - the language pack
        // replaced the English with Arabic on rows it had a key for, while this file adds an Arabic line under the
        // English. Restore the English inside the page and mark those labels so the pack leaves them alone; the
        // Arabic then comes from the data-ar line only, on every row.
        { const pg = document.getElementById('scSetPage');
          if (pg) {
            const SEL2 = '.sc-sp-row > span,.sc-sp-gt,.sc-hm-btn,.sc-sp-ht,.sc-sp-th,.sc-sp-dd,.sc-sp-dseg,.sc-note,.sc-hm-title';
            pg.querySelectorAll(SEL2).forEach(e => { try { e.setAttribute('data-no-i18n', '1'); } catch (_) {} });
            const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT); let n;
            while ((n = w.nextNode())) { try { if (n.__scO !== undefined && n.nodeValue === n.__scT) n.nodeValue = n.__scO; } catch (_) {} }
          } }
        { const B = { scPsScr: 'تحديد الحجم نسبةً للشاشة', scPsAbs: 'تحديد الحجم بوحدات مطلقة' }; Object.keys(B).forEach(id => { const e = document.getElementById(id); if (e) e.setAttribute('data-ar', B[id]); }); }
        document.querySelectorAll('.sc-sp-body .sc-sp-row > span').forEach(e => {
            // v266: a row label that carries an <svg> icon keeps its text in a text node next to the icon, so read
            // every text node, not only the first child. Background / Grid (squares) / Grid color / Line weight were
            // left without an Arabic line for that reason.
            if (!e.children.length) return;
            let t = ''; e.childNodes.forEach(c => { if (c.nodeType === 3) t += c.nodeValue; }); t = t.trim();
            if (!t) return;
            let a = AR[t] || { Brightness: 'السطوع', Contrast: 'التباين' }[t] || '';
            if (a) e.setAttribute('data-ar', a);
        });
        document.querySelectorAll('#hmPlusMenu button').forEach(e => { if (!e.children.length) return; let t = ''; e.childNodes.forEach(c => { if (c.nodeType === 3) t += c.nodeValue; }); t = t.trim(); if (AR[t]) e.setAttribute('data-ar', AR[t]); });
        document.querySelectorAll(SEL).forEach(e => {
            if (e.children.length) return;
            /* v3132 (Main 09:11): the dock GPS button's label is owned by the state pass further down this file (~3500): it is the
               only writer that knows the GPS state, and its Arabic is its own text, not an ::after line. This dictionary pass used
               to add data-ar="GPS" to it every ~1.5 s, which drew a second "GPS" line under the label. */
            if (e.closest && e.closest('#scDock .sc-dk[data-i="6"]')) return;
            if (e.tagName === 'TD' && !/^[A-Za-z]/.test((e.textContent || '').trim())) { e.removeAttribute('data-ar'); return; }
            if (e.tagName === 'B' && e.parentElement && !e.closest('.sc-hm-opt') && e.parentElement.textContent.trim() !== (e.textContent || '').trim()) { e.removeAttribute('data-ar'); return; }
            const t = (e.textContent || '').trim(); let a = AR[t];
            if (!a) { let m;
                if ((m = /^(\d+) - (.+)$/.exec(t)) && AR[m[2]]) a = m[1] + ' - ' + AR[m[2]];
                else if ((m = /^(.+?) (\(\.\w+\))$/.exec(t)) && AR[m[1]]) a = AR[m[1]] + ' \u2066' + m[2] + '\u2069';
                else if ((m = /^Device backup: (\d+) items? saved\.$/.exec(t))) a = 'نسخة احتياطية على الجهاز: ' + m[1] + ' عنصر محفوظ';
                else if ((m = /^(\d+) item\(s\) will be saved$/.exec(t))) a = 'سيتم حفظ ' + m[1] + ' عنصر';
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
            if (a) {
                // never cause overflow: with a large system font the Arabic line is dropped for that button only
                if (e.getAttribute('data-ar') !== a) e.setAttribute('data-ar', a); // same value: no write, no DOM mutation
            } else if (e.hasAttribute('data-ar') && !(e.closest && e.closest('#scStrip,.sc-cas,#scDock,.sc-hm-dlg'))) e.removeAttribute('data-ar');
        });
    }
    let timer = 0; const sched = () => { if (!timer) timer = setTimeout(() => { timer = 0; try { pass(); } catch (_) {} }, 120); };
    const start = () => { pass(); try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (_) {} };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// v266 (Main 08:23): one shape for dialog titles - English above, Arabic under it, the same as the dock tabs.
window.SC_arExtra = {"Plot Point (Coordinates)":"ارسم النقطة (إحداثيات)","New board":"لوحة جديدة","Point Size":"حجم النقطة","File":"ملف","Ortho (F8)":"متعامد (F8)","LWT line weights":"سماكة الخطوط","Auto-Snap":"الالتقاط التلقائي","Node":"عقدة","Endpoint":"نقطة النهاية","Midpoint":"نقطة المنتصف","Center":"المركز","Intersection":"نقطة التقاطع","Perpendicular":"عمودي على","Tangent":"مماس","Nearest":"الأقرب","Parallel":"موازي","Extension":"امتداد","Quadrant":"ربع","Insertion":"نقطة الإدراج","Snap":"التقاط","Object Snap":"التقاط الكائنات","Grid Snap":"التقاط الشبكة","Polar":"قطبي","Tracking":"تتبع","None":"بدون"};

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
    setInterval(() => { try { fillRows(); } catch (_) { } }, 250);
    setInterval(() => { try { splitSlash(); } catch (_) { } }, 600);
    // v273 (Main, 10:45): the command bar message gets its Arabic line under the English one, from the same prompt
    // translator the other prompts use (the pattern for 'COMMAND: X. Tap on the drawing' is already in PR).
    setInterval(() => { try {
        ['cmdPrompt', 'scPrompt'].forEach(id => { const p = document.getElementById(id); if (p) arPromptLine(p); });
    } catch (_) { } }, 400);
    /* v3042 (Main 23:48): a full inventory of the command-bar messages. Every message a button, a menu item
       or a command can put in the bar gets its Arabic line from this one table/pattern list, so a status line
       such as REDRAWN, SELECTED or the SELECT drag hint never stays English in the Arabic UI. */
    const MSG_AR = {
        'ACQUIRING GPS... (high accuracy first, then low accuracy automatically)': 'جارٍ تحديد الموقع... (دقة عالية أولاً ثم دقة أقل تلقائياً)',
        'AREA: Polygon self-intersects - area not calculated': 'المساحة: المضلع يتقاطع مع نفسه - لم تُحسب المساحة',
        'AREA: at least 3 points are needed': 'المساحة: نحتاج 3 نقاط على الأقل',
        'DIVIDE: number of parts must be 2 or more': 'التقسيم: عدد الأجزاء لازم 2 أو أكثر',
        'EXTEND: the line has zero length (start = end), so there is nothing to extend': 'التمديد: طول الخط صفر (البداية = النهاية)، فلا يوجد ما يُمدد',
        'TRIM: the line has zero length (start = end), so there is nothing to trim': 'القص: طول الخط صفر (البداية = النهاية)، فلا يوجد ما يُقص',
        'MIRROR: the two axis points are the same, so there is no mirror line. Nothing mirrored': 'المرآة: نقطتا المحور متطابقتان، فلا يوجد خط مرآة. لم يُعكس شيء',
        'GPS averaging stopped: zone changed. Nothing recorded. / توقف المتوسط: تغير النطاق. لم تسجل نقطة.': 'توقف متوسط GPS: تغير النطاق. لم تُسجل نقطة.',
        'GPS: no usable readings / لا يوجد قراءات صالحة': 'GPS: لا توجد قراءات صالحة',
        'GPS: start GPS and wait for a fix first / شغّل GPS وانتظر الإشارة': 'GPS: شغّل GPS وانتظر الإشارة أولاً',
        'No in-memory snapshot (the page was reloaded). Open your last saved drawing from Home / لا توجد لقطة، افتح آخر رسم محفوظ من الرئيسية': 'لا توجد لقطة في الذاكرة (أُعيد تحميل الصفحة). افتح آخر رسم محفوظ من الرئيسية',
        'The open is taking very long. Tap Restore last good state if you want to go back / العملية بطيئة، يمكنك استعادة آخر حالة سليمة': 'الفتح يستغرق وقتاً طويلاً. اضغط استعادة آخر حالة سليمة للرجوع',
        'No match / لا توجد نتائج': 'لا توجد نتائج',
        'NOT A LABEL SETUP FILE': 'ليس ملف إعداد تسميات',
        'LABEL SETUP LOADED': 'تم تحميل إعداد التسميات',
        'NOTHING TO SAVE': 'لا يوجد ما يُحفظ',
        'NO POINTS': 'لا توجد نقاط',
        'PASTE INTO THE BOX': 'الصق في الصندوق',
        'OPEN FAILED: not a drawing': 'فشل الفتح: ليس رسماً',
        'REDRAWN': 'أُعيد الرسم',
        'REDONE': 'أُعيد التنفيذ',
        'UNDONE': 'تم التراجع',
        'PAN OFF': 'التحريك متوقف',
        'PAN ON: one finger moves the view, the command stays armed': 'التحريك مفعّل: إصبع واحد يحرك العرض، والأمر يظل جاهزا',
        'SELECT: drag RIGHT = WINDOW (blue, fully inside), drag LEFT = CROSSING': 'تحديد: اسحب لليمين = نافذة (أزرق، الكل داخل)، اسحب لليسار = تقاطع',
        'ORTHO: ON': 'متعامد: مفعّل', 'ORTHO: OFF': 'متعامد: متوقف', 'ORTHO ON': 'متعامد', 'ORTHO': 'متعامد',
        'SNAP: ON': 'الالتقاط: مفعّل', 'SNAP: OFF': 'الالتقاط: متوقف',
        'GRID: ON': 'الشبكة: مفعّلة', 'GRID: OFF': 'الشبكة: مغلقة',
        'GPS: ON': 'GPS: يعمل', 'GPS: OFF': 'GPS: متوقف',
        'READING: ': 'جارٍ القراءة: ', 'WAITING: ': 'في الانتظار: ', 'LAYERS IMPORTED: ': 'الطبقات المستوردة: ',
        'RECOVERED ': 'استُعيد ', 'GPS: ': 'GPS: ', 'GPS [': 'GPS [',
        'NOTHING FOUND IN ': 'لم يُعثر على شيء في ', 'NOTHING IMPORTED from ': 'لم يُستورد شيء من ',
        'NO POINTS FOUND in ': 'لا توجد نقاط في ', 'PLOT STOPPED: could not reproject row ': 'توقف الرسم: تعذر إعادة إسقاط الصف ',
        'POLYLINE: last vertex removed, ': 'الخط المتعدد: حُذف آخر رأس، ',
        'SAVED COPY: Download > ': 'حُفظت نسخة: التنزيل > ', 'SELECTED (hold): ': 'المحدد (مع الاستمرار): ',
        'SUBTRACT [2/2]: OUTER ': 'الطرح [2/2]: الخارجي ', 'DIST: Distance = ': 'المسافة = ',
        'DIST 3D: Z is missing at ': 'مسافة 3D: المنسوب Z غير موجود عند ',
        'ZERO DISTANCE - the two points are the same. Pick the 2nd point again': 'المسافة صفرية، النقطتان متطابقتان. اختر النقطة الثانية مرة أخرى',
        'IMPORT PREVIEW: tap Import to add ': 'معاينة الاستيراد: اضغط استيراد لإضافة ',
        'KML: not exported (KML has no such geometry) - ': 'KML: لم يُصدَّر (KML لا يدعم هذا الشكل) - ',
        'SAVING... / جارٍ الحفظ (': 'جارٍ الحفظ... (',
        'GPS: no usable readings': 'GPS: لا توجد قراءات صالحة',
        'GPS: start GPS and wait for a fix first': 'GPS: شغّل GPS وانتظر الإشارة أولاً',
        '✖ Saved data of': '✖ حُفظت بيانات',
        'ESC': 'إلغاء'
    };
    const MSG_RX = [
        [/^DIST: Distance = /, 'المسافة = '],
        [/^SAVED: ([\s\S]+)$/, 'حُفظ: $1'],
        [/^SAVED COPY: Download > ([\s\S]+)$/, 'حُفظت نسخة: التنزيل > $1'],
        [/^OPENED ([\s\S]+)$/, 'فُتح $1'],
        [/^OPENING: ([\s\S]+)$/, 'جارٍ الفتح: $1'],
        [/^READING: ([\s\S]+)$/, 'جارٍ القراءة: $1'],
        [/^RENAMED: ([\s\S]+)$/, 'أُعيدت التسمية: $1'],
        [/^RECOVERED ([\s\S]+)$/, 'استُعيد $1'],
        [/^LAYERS IMPORTED: ([\s\S]+)$/, 'الطبقات المستوردة: $1'],
        [/^WAITING: ([\s\S]+)$/, 'في الانتظار: $1'],
        [/^RECORDED (\d+) points?$/, 'سُجلت $1 نقطة'],
        [/^SELECTED (\d+)$/, 'حُدد $1'],
        [/^SELECTED \(hold\): ([\s\S]+)$/, 'المحدد (مع الاستمرار): $1'],
        [/^GPS: accuracy ±([\s\S]+)$/, 'GPS: الدقة ±$1'],
        [/^GPS: reading ([\s\S]+)$/, 'GPS: قراءة $1'],
        [/^GPS: this browser has no geolocation at all \[([\s\S]*)$/, 'GPS: هذا المتصفح لا يدعم تحديد الموقع [$1'],
        /* v3219 (Main 18:27): same sentence on the short-message path; the "which" part is Arabic now. */
        [/^DIST 3D: Z is missing at both points\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, d, u) => 'مسافة 3D: المنسوب Z غير موجود عند النقطتين. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + u],
        [/^DIST 3D: Z is missing at the (1st|2nd) point\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, w, d, u) => 'مسافة 3D: المنسوب Z غير موجود عند ' + (w === '1st' ? 'النقطة الأولى' : 'النقطة الثانية') + '. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + u],
        [/^DIST 3D: Z is missing at ([\s\S]+)$/, 'مسافة 3D: المنسوب Z غير موجود عند $1'],
        [/^COPY ended: ?([\s\S]*)$/, 'انتهى النسخ: $1'],
        [/^Could not restore: ?([\s\S]*)$/, 'تعذرت الاستعادة: $1'],
        [/^NOTHING FOUND IN ([\s\S]+)$/, 'لم يُعثر على شيء في $1'],
        [/^NOTHING IMPORTED from ([\s\S]+)$/, 'لم يُستورد شيء من $1'],
        [/^NO POINTS FOUND in ([\s\S]+)$/, 'لا توجد نقاط في $1'],
        [/^QSAVE FAILED: ?([\s\S]*)$/, 'فشل الحفظ السريع: $1'],
        [/^IMPORT PREVIEW: tap Import to add ([\s\S]+)$/, 'معاينة الاستيراد: اضغط استيراد لإضافة $1'],
        [/^IMPORTED 0 POINTS - REFUSED ?([\s\S]*)$/, 'تم استيراد 0 نقطة - مرفوض $1'],
        [/^PLOT STOPPED: could not reproject row ([\s\S]+)$/, 'توقف الرسم: تعذر إعادة إسقاط الصف $1'],
        [/^SUBTRACT \[(\d+\/\d+)\]: OUTER ([\s\S]*)$/, 'الطرح [$1]: الخارجي $2'],
        [/^UNDO: last point removed \(([\s\S]*)$/, 'التراجع: حُذفت آخر نقطة ($1'],
        [/^POLYLINE: last vertex removed, ([\s\S]*)$/, 'الخط المتعدد: حُذف آخر رأس، $1'],
        [/^POLYLINE KEPT \(([\s\S]*)$/, 'احتُفظ بالخط المتعدد ($1'],
        [/^ID: label already exists here \(([\s\S]*)$/, 'المعرّف: التسمية موجودة هنا بالفعل ($1'],
        [/^DELETED the whole block \/ dimension \(([\s\S]*)$/, 'حُذفت الكتلة أو البُعد بالكامل ($1'],
        [/^DRAFT RESTORED \(([\s\S]*)$/, 'استُعيدت المسودة ($1'],
        /* v3167 (Main 12:07): this prefix rule caught the recovery line first and replaced only its start, leaving the
           English tail and a count that skipped the singular/dual/11+ forms. Removed; the whole-sentence rule builds it. */
        [/^RESTORED the state before "([\s\S]*?)"?$/, 'استُعيدت الحالة قبل "$1"'],
        [/^KML: not exported \(KML has no such geometry\) - ([\s\S]*)$/, 'KML: لم يُصدَّر (KML لا يدعم هذا الشكل) - $1'],
        [/^✖ Saved data of ([\s\S]+)$/, '✖ حُفظت بيانات $1'],
        [/^NOT IMPORTED: 2 small numbers per line[\s\S]*$/, 'لم يُستورد: رقمان صغيران في كل سطر'],
        [/^COLUMN CHECK: read as E, N, Z[\s\S]*$/, 'فحص الأعمدة: تُقرأ شرق، شمال، منسوب'],
        [/^SELECT: drag RIGHT = WINDOW[\s\S]*$/, 'تحديد: اسحب لليمين = نافذة (أزرق، الكل داخل)، اسحب لليسار = تقاطع (أخضر متقطع، يلمس). الضغط = اختيار'],
        [/^DIMALIGNED \[(\d\/\d)\]: Pick 2nd extension line origin$/, 'بُعد محاذى [$1]: اختر أصل خط الامتداد الثاني'],
        [/^DIMALIGNED \[(\d\/\d)\]: Pick the dimension line location \(tap on the side you want\)$/, 'بُعد محاذى [$1]: اختر موضع خط البُعد (اضغط على الجهة المطلوبة)'],
        [/^DIMALIGNED: the two points are the same, pick the 2nd point again$/, 'بُعد محاذى: النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى'],
        [/^DIMALIGNED \[(\d\/\d)\]: Pick 2nd extension line origin$/, 'بُعد محاذى [$1]: اختر أصل خط الامتداد الثاني'],
        [/^DIMALIGNED \[(\d\/\d)\]: Pick the dimension line location \(tap on the side you want\)$/, 'بُعد محاذى [$1]: اختر موضع خط البُعد (اضغط على الجهة المطلوبة)'],
        [/^DIMALIGNED: the two points are the same, pick the 2nd point again$/, 'بُعد محاذى: النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى'],
        [/^DIMALIGNED\b([\s\S]*)$/, 'بُعد محاذى$1'],
        [/^TRAVERSE PLOTTED \(([\s\S]*)$/, 'تم رسم المضلع ($1'],
        [/^OPENED FILE: ?([\s\S]*)$/, 'فُتح الملف: $1'],
        [/^RECOVERED (\d+) items?$/, 'استُعيد $1 عنصر'],
        [/^WAITING: (\d+) points?$/, 'في الانتظار: $1 نقطة'],
        [/^✖ Saved data of (\d+) items?$/, '✖ حُفظت بيانات $1 عنصر'],
        [/^UNDO: last point removed \((\d+) left\)$/, 'التراجع: حُذفت آخر نقطة (متبقي $1)'],
        [/^SAVING\.\.\. \/ جارٍ الحفظ \(([\s\S]*)$/, 'جارٍ الحفظ... ($1'],        [/^GRID PLOTTED \(([\s\S]*)$/, 'تم رسم الشبكة ($1'],
        [/^GPS: reading (\d+) sats?\.?$/, 'GPS: قراءة $1 قمر صناعي'],
        [/^DIST: Distance = (\S+), Azimuth = (\S+), Delta X = (\S+), Delta Y = (\S+)  \(display only, nothing saved\)$/, 'المسافة = $1، السمت = $2، فرق شرق = $3، فرق شمال = $4 (للعرض فقط، لا يُحفظ شيء)'],
        [/^OCR: ?([\s\S]*)$/, 'التعرف على النص: $1'],
        [/^GPS averaging stopped: zone changed\. Nothing recorded\.$/, 'توقف متوسط GPS: تغير النطاق. لم تُسجل نقطة'],
        [/^No in-memory snapshot \(the page was reloaded\)\. Open your last saved drawing from Home$/, 'لا توجد لقطة في الذاكرة (أُعيد تحميل الصفحة). افتح آخر رسم محفوظ من الرئيسية'],
        [/^The open is taking very long\. Tap Restore last good state if you want to go back$/, 'الفتح يستغرق وقتاً طويلاً. اضغط استعادة آخر حالة سليمة للرجوع'],
        [/^No match$/, 'لا توجد نتائج']
    ];
    const TAIL_AR = [
        ['Pick 2nd extension line origin', 'اختر أصل خط الامتداد الثاني'],
        ['Pick the dimension line location (tap on the side you want)', 'اختر موضع خط البُعد (اضغط على الجهة المطلوبة)'],
        ['the two points are the same, pick the 2nd point again', 'النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى'],
        ['(display only, nothing saved)', '(للعرض فقط، لا يُحفظ شيء)'],
        ['DIST: Distance = ', 'المسافة = '], ['Azimuth = ', 'السمت = '], ['Delta X = ', 'فرق شرق = '], ['Delta Y = ', 'فرق شمال = '],
        ['OPENED FILE: ', 'فُتح الملف: '], ['(vertices)', '(رؤوس)'], ['FILE:', 'الملف:']
    ];
    function TAILFIX(r) {
        for (let i = 0; i < TAIL_AR.length; i++) r = r.split(TAIL_AR[i][0]).join(TAIL_AR[i][1]);
        r = r.replace(/\b(\d+) items?\b/g, '$1 عنصر').replace(/\b(\d+) points?\b/g, '$1 نقطة')
             .replace(/\b(\d+) left\b/g, 'متبقي $1').replace(/\b(\d+) sats?\b/g, '$1 أقمار').replace(/\bvertices\b/g, 'رؤوس');
        return r;
    }
    function SC_msgAr(t) {
        const raw = String(t || ''); const tr = raw.trim(); if (!tr) return '';
        if (MSG_AR[raw]) return TAILFIX(MSG_AR[raw]);
        if (MSG_AR[tr]) return TAILFIX(MSG_AR[tr]);
        if (MSG_AR[tr + ' ']) return TAILFIX(MSG_AR[tr + ' ']);
        for (let i = 0; i < MSG_RX.length; i++) { if (MSG_RX[i][0].test(tr)) return TAILFIX(tr.replace(MSG_RX[i][0], MSG_RX[i][1])); }
        return '';
    }
    window.SC_msgAr = SC_msgAr;
    /* v3069b (Main 04:51): a distance inside an Arabic warning keeps an Arabic unit word. */
    function arDist(d) { return String(d).replace(/(\d)\s*km\b/, '$1 \u0643\u064a\u0644\u0648\u0645\u062a\u0631').replace(/(\d)\s*m\b/, '$1 \u0645\u062a\u0631'); }
    function arPromptLine(p) { try {
        const t = String(p.innerText || '').trim();
        if (!t) { if (p.hasAttribute('data-ar')) p.removeAttribute('data-ar'); return; }
        if (/[\u0600-\u06FF]/.test(t)) {
            /* v3042: a message that came out half English half Arabic (the older mixed lines) is replaced by the clean Arabic line. */
            if (/[A-Za-z]{2,}/.test(t)) { let mx = ''; try { mx = SC_msgAr(t); } catch (e) { mx = ''; } if (mx && mx !== t) { p.innerText = mx; } }
            if (p.hasAttribute('data-ar')) p.removeAttribute('data-ar'); return; }
        // the generic prompt translator refuses a line with Latin left in it, and the command name must stay English,
        // so this shape is built here: Arabic sentence, English command name.
        let a = '';
        { const m0 = /^NEW DRAWING: (.+)$/.exec(t); if (m0) a = '\u0631\u0633\u0645 \u062c\u062f\u064a\u062f: ' + m0[1]; }
        { const m = /^COMMAND: (.+?)\. Tap on the drawing \(Cancel to exit\)$/.exec(t);
          if (m) { var _nm = m[1]; var _CMDN = { 'AREA OF SELECTED': 'المنطقة المحددة', 'HATCH': 'التهشير', 'AZIMUTH': 'السمت', 'TRAVERSE': 'المضلع', 'LEVELING': 'المناسيب',
              'DIST 2D': 'مسافة 2D', 'POINT': 'نقطة', 'LINE': 'خط', 'AREA': 'مساحة', 'OFFSET': 'إزاحة', 'COPY': 'نسخ', 'MOVE': 'تحريك',
              'ROTATE': 'تدوير', 'TEXT': 'نص', 'LEADER': 'ملاحظة', 'POLYLINE': 'خط متعدد', 'CIRCLE': 'دائرة', 'RECTANGLE': 'مستطيل' };
            if (_CMDN[m[1]]) _nm = _CMDN[m[1]];
            try { if (_nm === m[1]) { var _t2 = window.SC_arPrompt ? window.SC_arPrompt(m[1]) : ''; if (_t2 && _t2 !== m[1]) _nm = _t2; } } catch(e) {}
            a = 'الأمر: ' + _nm + '. اضغط على الرسم (إلغاء للخروج)'; } }
        { const m = /^QSAVE: (.+) saved at (.+)$/.exec(t); if (m) a = 'حفظ سريع: ' + m[1] + ' محفوظ في ' + m[2]; }
        // v3014 (Main 16:35): import messages - the unit words are Arabic, only UTM/DXF codes stay Latin.
        { const m = /^DXF IMPORTED: (\d+) (ENTITY|ENTITIES) \(units: (.+?)\)(.*)$/.exec(t);
          if (m) { const UM = { 'not declared': 'غير معلنة', 'metres': 'متر', 'meters': 'متر', 'feet': 'قدم', 'inches': 'بوصة', 'millimetres': 'مليمتر', 'centimetres': 'سنتيمتر' };
            const u = UM[String(m[3]).trim()] || String(m[3]).trim();
            a = 'تم استيراد DXF: ' + m[1] + ' ' + (m[2] === 'ENTITY' ? 'عنصر' : 'عناصر') + ' (الوحدات: ' + u + ')' + (m[4] || ''); } }
        /* v3069b (Main 04:51): a zone mismatch that also carries a distance. */
        { const m = /WARNING: coordinates look like UTM ([^,]+), drawing is UTM (\S+) - about ([^-]+) away - check before saving/.exec(t);
          if (m) a = t.replace(/WARNING: coordinates look like UTM ([^,]+), drawing is UTM (\S+) - about ([^-]+) away - check before saving/g, function (mm, x, y, d) { return '\u062a\u062d\u0630\u064a\u0631: \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u062a\u0628\u062f\u0648 UTM ' + x + '\u060c \u0648\u0627\u0644\u0631\u0633\u0645 UTM ' + y + ' - \u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u062d\u0648\u0627\u0644\u064a ' + arDist(d) + ' - \u0631\u0627\u062c\u0639 \u0642\u0628\u0644 \u0627\u0644\u062d\u0641\u0638'; }); }
        { const m = /WARNING: coordinates look like UTM ([^,]+), drawing is UTM ([^ ]+) - check before saving/.exec(t);
          if (m) a = t.replace(/WARNING: coordinates look like UTM ([^,]+), drawing is UTM ([^ ]+) - check before saving/,
            'تحذير: الإحداثيات تبدو UTM ' + m[1] + '، والرسم UTM ' + m[2] + ' - راجع قبل الحفظ'); }
        { const m = /^GRID PLOTTED \((\d+)x(\d+) cells, layer (.+)\)$/.exec(t); if (m) a = 'تم رسم الشبكة (' + m[1] + 'x' + m[2] + ' خلية، طبقة ' + m[3] + ')'; }
        /* v3041 (Main 23:04): a bare 'COMMAND: NAME' line had no pattern, so REDRAW stayed English in the Arabic UI.
           Same rule as the other prompts: Arabic sentence, command name translated when we know it. */
        if (!a) { const m = /^COMMAND: ([A-Z0-9][A-Z0-9 .\-]*)$/.exec(t);
          if (m) { const BARE = { 'REDRAW': 'إعادة الرسم', 'REGEN': 'إعادة الرسم', 'ZOOM ALL': 'عرض الكل', 'UNDO': 'تراجع', 'REDO': 'إعادة' };
            let nm = BARE[m[1]] || ''; if (!nm) { try { nm = window.SC_arPrompt ? window.SC_arPrompt(m[1]) : ''; } catch (e) {} }
            if (nm && nm !== m[1]) a = 'الأمر: ' + nm; } }
        if (!a) { try { a = SC_msgAr(t); } catch (e) { a = ''; } }
        if (!a) a = window.SC_arPrompt ? window.SC_arPrompt(t) : '';
        if (!a && window.SC_arPrompt) { const m = /^([A-Z][A-Za-z0-9\- ]{1,22}?)((?: \[\d\/\d\])?):\s+(.+)$/.exec(t); if (m) { const r = window.SC_arPrompt(m[3]); if (r) a = m[1] + m[2] + ': ' + r; } } // v274: command name stays English, the sentence after it is Arabic
        if (a) { try { a = a.replace(/WARNING: coordinates look like UTM ([^,]+), drawing is UTM (\S+) - about ([^-]+) away - check before saving/g,
            function (mm, x, y, d) { return '\u062a\u062d\u0630\u064a\u0631: \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u062a\u0628\u062f\u0648 UTM ' + x + '\u060c \u0648\u0627\u0644\u0631\u0633\u0645 UTM ' + y + ' - \u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u062d\u0648\u0627\u0644\u064a ' + arDist(d) + ' - \u0631\u0627\u062c\u0639 \u0642\u0628\u0644 \u0627\u0644\u062d\u0641\u0638'; });
            a = a.replace(/WARNING: coordinates look like UTM ([^,]+), drawing is UTM ([^ ]+) - check before saving/g,
            function (mm, x, y) { return 'تحذير: الإحداثيات تبدو UTM ' + x + '، والرسم UTM ' + y + ' - راجع قبل الحفظ'; });
            a = a.replace(/WARNING: the file is about (\d+) (km|m) from the nearest point in this drawing - check before saving/g,
            function (mm, x, u) { return 'تحذير: الملف بعيد عن أقرب نقطة في هذا الرسم بحوالي ' + x + ' ' + (u === 'km' ? 'كيلومتر' : 'متر') + ' - راجع قبل الحفظ'; }); } catch (e) {} }
        if (a && a !== t) { if (p.getAttribute('data-ar') !== a) p.setAttribute('data-ar', a); }
        else if (p.hasAttribute('data-ar')) p.removeAttribute('data-ar');
    } catch (_) { } }
    window.SC_arPromptLine = arPromptLine; // v3013: the command bar reuses this exact translator
})();

// ===== js/precise.js =====
// SurveyCAD Pro - PRECISION TOUCH (Phase-7, additive): grip-drag editing,
// adjust-last-point before confirm, long-press magnifier (DWG FastView 3.1 / 3.3.3 / 4.1.1).
(function () {
    const canvas = document.getElementById('cadCanvas');

    // ---------- shared helpers ----------
    function setGrip(ent, i, e, n) {
        if (ent.type === 'point' || ent.type === 'text') { ent.e = e; ent.n = n; return; }
        if (ent.type === 'line' || ent.type === 'leader') { (i === 0 ? ent.p1 : ent.p2).e = e; (i === 0 ? ent.p1 : ent.p2).n = n; return; }
        if (ent.type === 'pline' || ent.type === 'rect') { if (ent.pts[i]) { ent.pts[i].e = e; ent.pts[i].n = n; } return; }
        if (ent.type === 'circle' || ent.type === 'arc') { ent.center.e = e; ent.center.n = n; return; }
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
        if (commit) { cmdPrompt.innerText = activeTool === 'select' ? 'GRIP MOVED (Undo restores)' : 'POINT ADJUSTED'; render(); }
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
    /* v3138 (Main 10:06): a message must never be raised into nothing. Both toast layers ask the live document for the highest
       stacking order in use and sit above it, instead of trusting a constant: the home screen (90000) and the Save As dialog
       (10040) were both beating the notify host (380). The scan skips the toast layers themselves so the value cannot creep. */
    let _zAt = 0, _zVal = 0;
    function topZ() {
        const now = Date.now();
        if (_zVal && now - _zAt < 1000) return _zVal;
        let max = 0;
        try {
            const all = document.body.querySelectorAll('*');
            for (let i = 0; i < all.length; i++) {
                const el = all[i];
                if (el.id === 'scToastHost' || el.id === 'scToast' || (el.parentNode && el.parentNode.id === 'scToastHost')) continue;
                const z = parseInt(getComputedStyle(el).zIndex, 10);
                if (z > max) max = z;
            }
        } catch (_) { }
        _zVal = (max > 0 ? max : 100000) + 10;
        _zAt = now;
        return _zVal;
    }
    window.SC_topZ = topZ;

    /* v3139 (Main 10:11): a message must never cover a dialog's header. When a dialog is on screen the notify layer is shifted
       down by a transform until it starts below that dialog's title line, so the title stays readable. The layer keeps its
       size and the dialog does not move; with no dialog the shift is zero. */
    function dialogHeaderBottom() {
        const ids = ['scSaveAsDlg', 'universalModal', 'scHmDlg'];
        let out = null;
        for (let k = 0; k < ids.length; k++) {
            const el = document.getElementById(ids[k]);
            if (!el) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
            const r = el.getBoundingClientRect();
            if (r.height < 60 || r.width < 60) continue;
            /* the header is the dialog's own top band: every short text block in it counts, so a title wrapped in a header
               bar and the title line itself are both cleared (the import dialog wraps its title in a bar). */
            /* a full-screen overlay (Save As) keeps its card in the middle: the header band starts at the card, not at the overlay */
            let bandTop = r.top;
            try {
                const card = el.firstElementChild;
                if (card) { const cr = card.getBoundingClientRect(); if (cr.height >= 60 && cr.width >= 60) bandTop = cr.top; }
            } catch (_) { }
            let hb = bandTop + 44;
            const cands = el.querySelectorAll('div,span,h1,h2,h3,b,strong,p');
            for (let i = 0; i < cands.length; i++) {
                const c = cands[i];
                const t = (c.textContent || '').trim();
                if (t.length < 3 || t.length > 40) continue;
                const q = c.getBoundingClientRect();
                if (q.height < 8 || q.height > 44) continue;
                if (q.top < bandTop - 2 || q.top > bandTop + 140) continue;
                hb = Math.max(hb, q.bottom);
            }
            /* only the dialog's action buttons are hard obstacles: the header is cleared by sitting above bandTop or below
               headerBottom, and labels in between are free to be covered. */
            const avoid = [];
            try {
                const bts = el.querySelectorAll('button');
                for (let i = 0; i < bts.length; i++) {
                    const q = bts[i].getBoundingClientRect();
                    if (q.height < 20 || q.width < 40) continue;
                    avoid.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
                }
            } catch (_) { }
            /* the header band itself is an obstacle across the full width, so the toast can never sit on the title line */
            avoid.push({ top: bandTop, bottom: hb, left: -100000, right: 100000 });
            if (!out || bandTop < out.cardTop) out = { cardTop: bandTop, bandTop: bandTop, headerBottom: hb, avoid: avoid };
        }
        return out;
    }
    window.SC_dialogHeaderBottom = dialogHeaderBottom;

    /* v3139 (Main 10:13): the one placement rule for a toast while a dialog is up - the band above the dialog's header when it
       fits, otherwise the first clear band scanning down from the top. Returns null when no dialog is open. */
    function toastSpot(th, left, right) {
        const dh = dialogHeaderBottom();
        if (!dh) return null;
        const SH = 8;
        const hit = (t) => {
            for (let i = 0; i < dh.avoid.length; i++) {
                const a = dh.avoid[i];
                if (t - SH < a.bottom && t + th + SH > a.top && left < a.right && right > a.left) return true;
            }
            return false;
        };
        const vh = innerHeight || 820;
        const above = Math.round(dh.bandTop - 8 - th);
        if (above >= 4 && above + th <= vh - 4 && !hit(above)) return above;
        for (let t = 4; t + th <= vh - 4; t += 4) if (!hit(t)) return t;
        return 4;
    }
    window.SC_toastSpot = toastSpot;

    function show(title, body, kind) {
        const item = { t: Date.now(), title, body: body || '', kind: kind || 'info' };
        log.unshift(item); if (log.length > 30) log.pop();
        // same message already on screen: do not stack a duplicate; keep max 2 toasts
        const dupe = [...host().children].find(c => c.dataset.k === title + '|' + (body || ''));
        if (dupe) { dupe.classList.remove('out'); clearTimeout(dupe._to); dupe._to = setTimeout(() => dupe.remove(), 8000); return item; }
        while (host().children.length >= 2) host().firstChild.remove();
        host().style.zIndex = String(topZ());
        const el = document.createElement('div');
        el.dataset.k = title + '|' + (body || '');
        el.className = 'sc-toast sc-toast-' + item.kind;
        el.innerHTML = '<b></b><span></span>';
        el.querySelector('b').innerText = title;
        el.querySelector('span').innerText = body || '';
        el.onclick = () => el.remove();
        host().appendChild(el);
        /* v3139 (Main 10:13): clear of the dialog's header AND its buttons. The band above the header is used when the toast fits
           in it; otherwise the toast goes to the top of the screen. The toast keeps its size, the dialog does not move. */
        try {
            const h = host();
            h.style.transform = '';
            const hr = h.getBoundingClientRect();
            const th = Math.max(24, Math.round(el.getBoundingClientRect().height || 51));
            const target = toastSpot(th, hr.left, hr.left + (hr.width || 222));
            if (target === null) h.style.transform = '';
            else {
                /* over a dialog the toast keeps its box, text and timing but drops its soft drop-shadow, so it paints exactly
                   inside its own rect and cannot tint a dialog button a few pixels away. */
                try { el.style.boxShadow = 'none'; } catch (_) { }
                h.style.transform = 'translateY(' + Math.round(target - hr.top) + 'px)';
            }
        } catch (_) { }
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
    function gate() {
        const ov = document.createElement('div');
        ov.id = 'scPermGate';
        const row = (icon, title, desc) =>
            '<div class="sc-pg-row"><div class="sc-pg-ic">' + icon + '</div><div><b>' + title + '</b><p>' + desc + '</p></div></div>';
        ov.innerHTML =
            '<div class="sc-pg-card">' +
            '<h2>JannahCAD</h2>' +
            '<p class="sc-pg-sub">Before you start, the app asks for these permissions. It works without them, but these features need them:'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">قبل البدء يطلب التطبيق هذه الأذونات. يعمل بدونها لكن هذه الميزات تحتاجها:</span></p>' +
            row((window.SC_ico||(()=>''))('pin'), 'Location (GPS)'+'<span class="sc-pg-ar" dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">الموقع (GPS)</span>', 'Shows your position on the drawing, stakeout guidance, and GPS point capture. Your position never leaves this device.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">يعرض موقعك على الرسم وإرشاد التوقيع والتقاط نقاط GPS. موقعك لا يغادر هذا الجهاز.</span>') +
            row((window.SC_ico||(()=>''))('bell'), 'Notifications'+'<span class="sc-pg-ar" dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">الإشعارات</span>', 'Alerts: app update ready, export finished, GPS signal found or lost. On iPhone this works only if you add the app to your Home Screen.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">تنبيهات: التحديث جاهز، اكتمل التصدير، ظهور أو فقدان إشارة GPS.</span>') +
            row((window.SC_ico||(()=>''))('disk'), 'Local storage'+'<span class="sc-pg-ar" dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">التخزين المحلي</span>', 'Your drawings stay saved on this device. No account, no upload, everything works offline.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">رسوماتك تبقى محفوظة على هذا الجهاز. بدون حساب وبدون رفع، كل شيء يعمل بدون إنترنت.</span>') +
            '<div class="sc-pg-btns">' +
            '<button class="m-btn ok" id="scPgAllow">ALLOW &amp; START<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">السماح والبدء</span></button>' +
            '<button class="m-btn" id="scPgSkip">START WITHOUT<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">البدء بدون أذونات</span></button>' +
            '</div>' +
            '<p class="sc-pg-note">You can change this any time in SETTINGS &gt; Permissions.'+'<span dir="rtl" style="display:block;font-size:.78em;opacity:.85;font-weight:400">يمكنك التغيير في أي وقت من الإعدادات ثم الأذونات.</span></p>' +
            '</div>';
        document.body.appendChild(ov);
        /* v3280 (dev 02:39): every title carries an English node and an Arabic span. When the text dictionary translates the
           English node to Arabic the title shows the same Arabic twice (measured on v3279: «الموقع (GPS)الموقع (GPS)»).
           The span is hidden only where the title itself already reads Arabic, so a title the dictionary does not translate
           keeps its Arabic line. One copy per title. */
        try {
            var _hideDup = function () {
                if ((document.documentElement.getAttribute('data-sc-lang') || '') !== 'ar') return;
                ov.querySelectorAll('.sc-pg-row b').forEach(function (b) {
                    var t = (b.firstChild && b.firstChild.nodeValue) || '';
                    if (/[\u0600-\u06FF]/.test(t)) { var sp = b.querySelector('span.sc-pg-ar'); if (sp) sp.style.display = 'none'; }
                });
            };
            setTimeout(_hideDup, 60); setTimeout(_hideDup, 400); setTimeout(_hideDup, 1200);
        } catch (_) { }
        document.getElementById('scPgAllow').onclick = async () => {
            const btn = document.getElementById('scPgAllow');
            btn.disabled = true; btn.innerText = 'ASKING...';
            const loc = await askLocation();
            const notif = await askNotifications();
            saveState({ loc, notif, at: Date.now() });
            localStorage.setItem(LS_DONE, '1');
            ov.remove();
            show('Permissions saved', 'Location: ' + loc + ' - Notifications: ' + notif, 'ok');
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
            const m = map[v] || ['#694a04', 'NOT SET'];
            return '<span style="background:' + m[0] + ';color:#fff;border-radius:5px;padding:1px 7px;font-size:10px;">' + m[1] + '</span>';
        };
        return '<div class="sc-set-section"><div class="sc-set-title">Permissions &amp; Notifications</div>' +
            '<div class="m-row" style="justify-content:space-between;"><span>' + (window.SC_ico||(()=>''))('pin') + ' Location (GPS)</span>' + chip(s.loc) + '</div>' +
            '<div class="m-row" style="justify-content:space-between;"><span>' + (window.SC_ico||(()=>''))('bell') + ' Notifications</span>' + chip(s.notif) + '</div>' +
            '<label class="m-row" style="justify-content:space-between;"><span data-ar="إيقاف GPS تلقائياً عند الثبات 15 دقيقة بدون لمس">GPS auto-off when stationary 15 min with no touch</span><input type="checkbox" id="scGpsAutoOff"' + (localStorage.getItem('sc_gps_autooff') === '0' ? '' : ' checked') + '></label>' +
            '<div class="m-row"><button class="m-btn blue" id="scPermsAskLoc">Ask Location</button>' +
            '<button class="m-btn blue" id="scPermsAskNotif">Ask Notifications</button></div>' +
            '<div class="m-row"><button class="m-btn" style="background:#30363d;" id="scPermsLog">Notification Log (' + log.length + ')</button></div>' +
            '<div class="sc-note">Location is requested only on this device. On iPhone, notifications work only when the app is added to the Home Screen (iOS 16.4+); in a plain Safari tab they are unsupported.</div></div>';
    }
    function bindPermsSection() {
        const ao = document.getElementById('scGpsAutoOff');
        if (ao) ao.onchange = () => { try { localStorage.setItem('sc_gps_autooff', ao.checked ? '1' : '0'); } catch (_) {} };
        const ask1 = document.getElementById('scPermsAskLoc');
        if (ask1) ask1.onclick = async () => { const v = await askLocation(); saveState({ loc: v }); show('Location', v, v === 'granted' ? 'ok' : 'warn'); closeModal(); setTimeout(() => typeof openDynamicModal==='function' && openDynamicModal('settings'), 50); };
        const ask2 = document.getElementById('scPermsAskNotif');
        if (ask2) ask2.onclick = async () => { const v = await askNotifications(); saveState({ notif: v }); show('Notifications', v, v === 'granted' ? 'ok' : 'warn'); closeModal(); setTimeout(() => typeof openDynamicModal==='function' && openDynamicModal('settings'), 50); };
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
        navigator.serviceWorker.addEventListener('controllerchange', async () => {
            /* v3266 (بند 5): the toast fired on every controllerchange, including a reload with no new build. It now
               compares the live build (js/version.js and the worker cache name sc-vNNNN) with the build this page
               loaded, and stays silent when they are the same. */
            let _nv = '', _nc = '';
            try { const _r = await fetch('js/version.js', { cache: 'no-store' }); const _t = await _r.text(); const _m = _t.match(/v(\d{3,})/); if (_m) _nv = 'v' + _m[1]; } catch (_) { }
            try { const _r2 = await fetch('sw.js', { cache: 'no-store' }); const _t2 = await _r2.text(); const _m2 = _t2.match(/sc-v(\d{3,})/); if (_m2) _nc = 'v' + _m2[1]; } catch (_) { }
            /* the page's own build is set late (b5.js), so wait for it before deciding; with no build to compare
               against, stay silent rather than announce an update that may not exist. */
            let _pv = String(window.SC_VERSION || '');
            for (let _i = 0; _i < 40 && !_pv; _i++) { await new Promise(r => setTimeout(r, 200)); _pv = String(window.SC_VERSION || ''); }
            if (!_pv) return;
            const _diff = (_nv && _nv !== _pv) || (_nc && _nc !== _pv);
            if (!_diff) return;
            show('Update installed / \u062a\u0645 \u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u062d\u062f\u064a\u062b', 'New version active on next load. / \u0627\u0644\u0625\u0635\u062f\u0627\u0631 \u0627\u0644\u062c\u062f\u064a\u062f \u0633\u064a\u0639\u0645\u0644 \u0639\u0646\u062f \u0627\u0644\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062a\u0627\u0644\u064a.', 'ok');
        });
        navigator.serviceWorker.ready.then(reg => {
            reg.addEventListener('updatefound', () => show('Update downloading', 'A new version of JannahCAD is on its way.', 'info'));
        }).catch(() => {});
    }
    // GPS first fix / loss per watch. ONE specific bilingual message per failure, per browser.
    function geoHelp(code) {
        const ua = navigator.userAgent || '';
        /* v3137 (Main): the Arabic interface gets an Arabic-only message. English never appears in an Arabic toast. */
        /* v3156 (Main 11:14): the attribute is not the only witness - SC_lang() knows the setting even before the pack lands. */
        if (document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar')) {
            const samsung0 = /SamsungBrowser/i.test(ua), firefox0 = /Firefox|FxiOS/i.test(ua), ios0 = /iPhone|iPad|iPod/i.test(ua);
            const inApp0 = /FBAN|FBAV|Instagram|Line\/|Telegram|WhatsApp|MiuiBrowser.*Mobile|; wv\)|\bwv\b/i.test(ua);
            if (!window.isSecureContext) return ['\u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639 \u064a\u062d\u062a\u0627\u062c HTTPS', '\u064a\u0639\u0645\u0644 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639 \u0641\u0642\u0637 \u0639\u0628\u0631 \u0631\u0627\u0628\u0637 https. \u0627\u0641\u062a\u062d \u0639\u0646\u0648\u0627\u0646 https.'];
            if (code === 1) {
                let how0;
                if (inApp0) how0 = '\u064a\u0628\u062f\u0648 \u0623\u0646\u0643 \u062a\u0641\u062a\u062d \u0627\u0644\u0631\u0627\u0628\u0637 \u062f\u0627\u062e\u0644 \u062a\u0637\u0628\u064a\u0642 \u0622\u062e\u0631\u060c \u0648\u0647\u0630\u0647 \u0627\u0644\u062a\u0637\u0628\u064a\u0642\u0627\u062a \u062a\u0645\u0646\u0639 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639. \u0627\u0641\u062a\u062d \u0627\u0644\u0631\u0627\u0628\u0637 \u0641\u064a Chrome.';
                else if (ios0) how0 = '\u0645\u0646 \u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a: \u0627\u0644\u062e\u0635\u0648\u0635\u064a\u0629 \u062b\u0645 \u062e\u062f\u0645\u0627\u062a \u0627\u0644\u0645\u0648\u0642\u0639 \u062b\u0645 \u0645\u0648\u0627\u0642\u0639 Safari \u062b\u0645 \u0623\u062b\u0646\u0627\u0621 \u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0627\u0644\u062a\u0637\u0628\u064a\u0642.';
                else if (samsung0) how0 = '\u0627\u0636\u063a\u0637 \u0623\u064a\u0642\u0648\u0646\u0629 \u0627\u0644\u0642\u0641\u0644 \u0641\u064a \u0634\u0631\u064a\u0637 \u0627\u0644\u0639\u0646\u0648\u0627\u0646\u060c \u062b\u0645 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062a\u060c \u062b\u0645 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u062b\u0645 \u0627\u0633\u0645\u062d\u060c \u062b\u0645 \u0627\u0636\u063a\u0637 \u0632\u0631 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.';
                else if (firefox0) how0 = '\u0627\u0636\u063a\u0637 \u0623\u064a\u0642\u0648\u0646\u0629 \u0627\u0644\u0642\u0641\u0644\u060c \u062b\u0645 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062a\u060c \u062b\u0645 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u062b\u0645 \u0627\u0633\u0645\u062d\u060c \u062b\u0645 \u0627\u0636\u063a\u0637 \u0632\u0631 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.';
                else how0 = '\u0627\u0636\u063a\u0637 \u0623\u064a\u0642\u0648\u0646\u0629 \u0627\u0644\u0642\u0641\u0644 \u0628\u062c\u0627\u0646\u0628 \u0627\u0644\u0639\u0646\u0648\u0627\u0646\u060c \u062b\u0645 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062a\u060c \u062b\u0645 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u062b\u0645 \u0627\u0633\u0645\u062d\u060c \u062b\u0645 \u0627\u0636\u063a\u0637 \u0632\u0631 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649. \u0648\u0625\u0630\u0627 \u0643\u0627\u0646 \u0645\u0641\u062a\u0627\u062d \u0627\u0644\u0645\u0648\u0642\u0639 \u0641\u064a \u0627\u0644\u0647\u0627\u062a\u0641 \u0645\u063a\u0644\u0642\u064b\u0627 \u0641\u0627\u0641\u062a\u062d\u0647.';
                return ['\u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u062d\u0638\u0648\u0631', how0];
            }
            if (code === 2) return ['\u0627\u0644\u0645\u0648\u0642\u0639 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d', '\u0644\u0645 \u064a\u0635\u0644 \u0645\u0648\u0642\u0639 \u0645\u0646 \u0627\u0644\u0647\u0627\u062a\u0641. \u0641\u0639\u0651\u0644 \u0627\u0644\u0645\u0648\u0642\u0639 \u0628\u062f\u0642\u0629 \u0639\u0627\u0644\u064a\u0629 \u0648\u0627\u0633\u0645\u062d \u0628\u0647 \u0644\u0647\u0630\u0627 \u0627\u0644\u0645\u062a\u0635\u0641\u062d.'];
            return ['\u0627\u0644\u0628\u062d\u062b \u0639\u0646 \u0645\u0648\u0642\u0639', '\u0644\u0627 \u064a\u0648\u062c\u062f \u0645\u0648\u0642\u0639 \u0628\u0639\u062f. \u0627\u062e\u0631\u062c \u0625\u0644\u0649 \u0645\u0643\u0627\u0646 \u0645\u0643\u0634\u0648\u0641 \u0648\u0627\u0646\u062a\u0638\u0631\u060c \u0648\u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0645\u0633\u062a\u0645\u0631\u0629.'];
        }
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
                if (first) { first = false;
                    if (document.documentElement.getAttribute('data-sc-lang') === 'ar') show('\u062a\u0645 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u0648\u0642\u0639', '\u0627\u0644\u062f\u0642\u0629 \u00b1' + Math.round(pos.coords.accuracy || 0) + ' \u0645\u062a\u0631', 'ok');
                    else show('GPS found', 'Accuracy \u00b1' + Math.round(pos.coords.accuracy || 0) + 'm', 'ok'); }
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
    /* v3143 (Main 10:28): one registry for every geolocation watch this app opens, whichever module opened it.
       Two GPS modules are loaded (b2 toggleOfflineGPS and this file's engine); each used to clear only its own id,
       so watches piled up across On/Off toggles. Now every open id is recorded and OFF clears all of them. */
    try {
        const GW = window.SC_gpsWatch = window.SC_gpsWatch || { ids: [], log: [] };
        if (!window.SC_gpsStopAll) {
            const _w = navigator.geolocation.watchPosition.bind(navigator.geolocation);
            const _c = navigator.geolocation.clearWatch.bind(navigator.geolocation);
            navigator.geolocation.watchPosition = function (ok, err, opts) {
                /* v3152 (Main 11:02): one native watch per ON, whatever calls it. Any watch still open is closed
                   through the public clearWatch before a new one is opened, so the record and the device agree. */
                try { if (GW.ids.length) window.SC_gpsStopAll(); } catch (_) { }
                const id = _w(ok, err, opts);
                try { if (GW.ids.indexOf(id) < 0) GW.ids.push(id); } catch (_) { }
                try { GW.log.push({ t: Date.now(), ev: 'open', id: id, site: (window.__scGpsSite || '?'), open: GW.ids.slice() }); } catch (_) { }
                return id;
            };
            navigator.geolocation.clearWatch = function (id) {
                try { const k = GW.ids.indexOf(id); if (k >= 0) GW.ids.splice(k, 1); } catch (_) { }
                try { GW.log.push({ t: Date.now(), ev: 'close', id: id, site: (window.__scGpsSite || '?'), open: GW.ids.slice() }); } catch (_) { }
                return _c(id);
            };
            window.SC_gpsStopAll = function () {
                const ids = GW.ids.slice(); GW.ids.length = 0;
                ids.forEach(id => {
                    let done = false;
                    try { navigator.geolocation.clearWatch(id); done = true; } catch (_) { }
                    if (!done) { try { _c(id); } catch (_) { } }
                });
                try { GW.log.push({ t: Date.now(), ev: 'stopAll', ids: ids }); } catch (_) { }
                return ids.length;
            };
        }
    } catch (_) { }

    // export finished (any anchor download)
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
        if (this.download) { const _arT = !!(window.SC_lang && SC_lang() === 'ar');
            show(_arT ? 'التصدير جاهز' : 'Export ready', _arT ? (this.download + ' تم تنزيله') : (this.download + ' downloaded'), 'ok'); }
        return origClick.call(this);
    };

    // ---------------- boot ----------------
    window.addEventListener('DOMContentLoaded', () => {
        if (!localStorage.getItem(LS_DONE)) gate();
    });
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
        if (nul > 8) return { err: 'This file is binary, not text. Export it as DXF, CSV or TXT and import that.\nهذا الملف ثنائي وليس نصاً. صدّره كملف DXF أو CSV أو TXT ثم استورده.' };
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
            if (r.err) { note(r.err); return; }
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
    window.parseDXF = async function (raw) {
        const before = entities.length;
        await origDXF.apply(this, arguments);
        let _t4 = performance.now();
        try {
            const L = raw.split(/\r?\n/); let inEnt = false, cur = null, nT = 0, nA = 0;
            const num = v => { if (v === undefined || v === '') return 0; const x = parseFloat(v); return isNaN(x) ? NaN : x; };
            const clean = t => t.replace(/%%%/g, '\u0001').replace(/\\P/g, ' ').replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').replace(/%%[uUoO]/g, '').replace(/%%[dD]/g, '\u00B0').replace(/%%[pP]/g, '\u00B1').replace(/%%[cC]/g, '\u00D8').replace(/\u0001/g, '%').replace(/\s+$/, ''); /* v3053 (Main 02:15): a leading space is part of the text, only the tail is cleaned */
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
                            layer: lay }); nT++;
                    }
                } else if (cur.k === 'ARC') {
                    entities.push({ type: 'arc', center: { e: num(cur['10']), n: num(cur['20']), z: num(cur['30']) }, radius: num(cur['40']), startAngle: -num(cur['50']) * Math.PI / 180, endAngle: -num(cur['51']) * Math.PI / 180, ccw: true, layer: lay }); nA++;
                }
                cur = null;
            };
            for (let i = 0; i + 1 < L.length; i += 2) {
                if (((++window.SC__tc) & 511) === 0 && performance.now() - _t4 > SC_TICK) { await SC_yield(); _t4 = performance.now(); }
                const c = parseInt(L[i].trim(), 10); if (isNaN(c)) continue; const v = (c === 1 || c === 3) ? String(L[i + 1] || '').replace(/[\r\n]+$/, '') : (L[i + 1] || '').trim(); /* v3053 (Main 02:15): group 1 and 3 are TEXT - a leading space belongs to the string */
                if (!inEnt) { if (c === 2 && v === 'ENTITIES') inEnt = true; continue; }
                if (c === 0) { flush(); if (v === 'ENDSEC') { inEnt = false; continue; } if (v === 'TEXT' || v === 'MTEXT' || v === 'ARC') cur = { k: v }; continue; }
                if (cur && !(cur[String(c)] !== undefined && c !== 3)) cur[String(c)] = v;
            }
            flush();
            /* v3084 (Main 06:18): the text/arc counts follow the UI language - Arabic mode said "+ 100000 TEXT, 0 ARC". */
            if (nT || nA) { render(); const _a3 = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
                cmdPrompt.innerText += ' + ' + nT + (_a3 ? ' نص' : ' TEXT') + (_a3 ? '، ' : ', ') + nA + (_a3 ? ' قوس' : ' ARC'); }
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
        /* v3228 (Main 20:25 item 1): the three Arabic faces were declared with local() sources ONLY, so on any phone that does
           not carry Noto Naskh / Noto Kufi / Noto Sans Arabic under exactly that name the face failed to load and document.fonts
           reported an error - the Arabic then painted in the system font. The woff2 files are now in the app (fonts/SCNaskh.woff2,
           SCKufi.woff2, SCSansAr.woff2, OFL) and are the first source, with the old local() names kept as a fallback.
           font-weight:400 700 so one file serves both weights and document.fonts.load('bold ...') resolves. */
        "@font-face{font-family:'SC Naskh';src:url(fonts/SCNaskh.woff2) format('woff2'),local('Noto Naskh Arabic'),local('Droid Naskh Arabic'),local('Droid Arabic Naskh'),local('Traditional Arabic'),local('Geeza Pro'),local('Damascus'),local('Arial');font-weight:400 700;font-display:block;}" +
        "@font-face{font-family:'SC Kufi';src:url(fonts/SCKufi.woff2) format('woff2'),local('Noto Kufi Arabic'),local('Droid Arabic Kufi'),local('Tahoma'),local('Geeza Pro'),local('Arial');font-weight:400 700;font-display:block;}" +
        "@font-face{font-family:'SC SansAr';src:url(fonts/SCSansAr.woff2) format('woff2'),local('Noto Sans Arabic'),local('Roboto'),local('Tahoma'),local('Geeza Pro'),local('Arial');font-weight:400 700;font-display:block;}";
    document.head.appendChild(css);

    /* v3231 (Main 23:01 item 1): the four Arabic faces now load, but the board labels never asked for them - the Latin line
       computed as Arial and the Arabic line as "Noto Naskh Arabic", a family that is not shipped, so the device picked its
       own. One rule puts every board label on SC SansAr, the shipped face that suits a UI: the seven tabs, the right column,
       the four zoom buttons, the palette (colour / size / text), the fabs (ID, GPS, DIST) and ORTHO, plus the Arabic line each
       of them paints through [data-ar]::after. */
    { const st = document.createElement('style'); st.id = 'scV3231Font';
      st.textContent = "#scDock .sc-dk,#scDock .sc-dk .sc-dk-lb,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scBtnColor,#scBtnSize,#scBtnText,#scBtnColor span,#scBtnSize span,#scBtnText span,.fab-container .fab-btn,.fab-container .fab-btn .lb,#scFabGps,#scOrthoPill{font-family:'SC SansAr','Noto Sans Arabic',system-ui,sans-serif !important}"
        + "#scDock .sc-dk .sc-dk-lb[data-ar]::after,.fab-container .fab-btn .lb[data-ar]::after,#scBtnColor [data-ar]::after,#scBtnSize [data-ar]::after,#scBtnText [data-ar]::after,#tbFit[data-ar]::after,#tbUndo[data-ar]::after,#tbRedo[data-ar]::after,#tbRedraw[data-ar]::after,#scOrthoPill[data-ar]::after{font-family:'SC SansAr','Noto Sans Arabic',system-ui,sans-serif !important}";
      document.head.appendChild(st); }
    const FONTS = {
        auto:  { t: 'Auto (Arial + Arabic)', f: "Arial, 'SC Naskh', sans-serif", m: "monospace, 'SC Naskh'" },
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
                '<div class="sc-note">Size follows the text-height setting above (meters at Auto-Scale). Fonts are bundled, work offline.</div>';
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
                [['pan', 'Pan (like a mouse)'], ['window', 'Window select']].map(o => '<button class="sc-chip' + (window.SC_dragMode === o[0] ? ' on' : '') + '" data-d="' + o[0] + '">' + o[1] + '</button>').join('') +
                '</div><div class="sc-note">Two fingers always pan + pinch-zoom, also during commands.</div>';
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
            stepPoints = stepPoints.slice(0, -1);
            cmdPrompt.innerText = 'UNDO: last point removed (' + stepPoints.length + ' kept). Pick the next point.';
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
    function updVer(v) { return String(v == null ? '' : v).trim().replace(/^[^0-9]*/, '').split('.').map(function (x) { return parseInt(x, 10) || 0; }).reduce(function (a, b) { return a * 1000 + b; }, 0); }
    function apply(reg) {
        if (window.SCAndroid) return; // v3099: never inside the APK build
        pending = true;
        if (document.getElementById('scNewVerBar')) return;
        /* v3300 (Main 18:51): the bar follows the channel number, not the worker's waiting state. A fresh install can
           leave a waiting worker while the page is already the newest build, which showed "A new version is ready" on
           a page that had nothing to update. */
        if (!(window.SC_updAvail && updVer(window.SC_updAvail) > updVer(window.SC_VERSION))) return;
        const bar = document.createElement('div'); bar.id = 'scNewVerBar';
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;pointer-events:none;background:#1f6feb;color:#fff;padding:10px 12px;font:bold 14px system-ui,sans-serif;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        const sp = document.createElement('span'); sp.textContent = 'A new version is ready';
        const bt = document.createElement('button'); bt.textContent = 'UPDATE'; bt.style.cssText = 'min-height:44px;padding:0 16px;pointer-events:auto;border:1px solid #30363d;border-radius:8px;background:#238636;color:#fff;font-weight:bold;';
        bt.onclick = () => {
            bt.textContent = '...';
            if (window.SC_dirty && !window.SC_updOK) { window.SC_askSave(() => { window.SC_updOK = true; bt.onclick(); }, null); bt.textContent = 'UPDATE'; return; }
            goUpdate();
        };
        bar.appendChild(sp); bar.appendChild(bt); document.body.appendChild(bar);
    }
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
        if (window.SCAndroid) return; // v3099
        if (!hadCtl) { hadCtl = true; return; }
        if (window.SC_updTap || document.getElementById('scNewVerBar')) return;
        if (!(window.SC_updAvail && updVer(window.SC_updAvail) > updVer(window.SC_VERSION))) { hadCtl = true; return; } /* v3300 */
        pending = true;
        const bar = document.createElement('div'); bar.id = 'scNewVerBar';
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;pointer-events:none;background:#1f6feb;color:#fff;padding:10px 12px;font:bold 14px system-ui,sans-serif;display:flex;gap:8px;align-items:center;justify-content:space-between;';
        const sp = document.createElement('span'); sp.textContent = 'A new version is ready';
        const bt = document.createElement('button'); bt.textContent = 'UPDATE'; bt.style.cssText = 'min-height:44px;padding:0 16px;pointer-events:auto;border:1px solid #30363d;border-radius:8px;background:#238636;color:#fff;font-weight:bold;font-size:14px;';
        bt.onclick = () => {
            if (window.SC_dirty && !window.SC_updOK && window.SC_askSave) { window.SC_askSave(() => { window.SC_updOK = true; bt.onclick(); }, null); return; }
            window.SC_updTap = true; bt.textContent = '...';
            // a new worker already took control here: reload onto it, forced, and check the version that comes back
            const go = () => { try { if (typeof saveProjectLocal === 'function') saveProjectLocal(); } catch (_) {} SC_reloadOnce(null, true); };
            (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => { const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/); const w = updPick(window.SC_updAvail, m && m[1] ? m[1] : ''); if (w) { try { sessionStorage.setItem('sc_upd_want', w); } catch (_) {} } }).catch(() => {}).then(go);
        };
        bar.appendChild(sp); bar.appendChild(bt); document.body.appendChild(bar);
    });
    navigator.serviceWorker.getRegistration().then(reg => { if (reg) watch(reg); }).catch(() => {});
    // v252: the bar must appear from a WAITING worker (a new version never activates itself any more),
    // so attach to the ready registration as well and re-check for a waiting worker on every check.
    try { navigator.serviceWorker.ready.then(reg => watch(reg)).catch(() => {}); } catch (_) {}
    const check = () => {
        // cheap probe only: read js/version.js (a few hundred bytes), never the app itself
        (window.SC_verText ? window.SC_verText() : fetch('js/version.js?_=' + Date.now(), { cache: 'no-store' }).then(r => r.text())).then(t => {
            const m = t.match(/SC_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (!window.SCAndroid && m && m[1] && updVer(m[1]) > updVer(window.SC_VERSION)) { window.SC_updAvail = m[1]; try { if (window.SC_homeRefresh) SC_homeRefresh(); } catch (_) {} apply(null); }
        }).catch(() => {});
        navigator.serviceWorker.getRegistration().then(reg => {
            if (!reg) return;
            if (!regRef) watch(reg);
            if (reg.waiting) apply(reg);           // a version is already waiting: show the bar, never activate it
        }).catch(() => {});
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    /* v3135 (Main 09:48): a session left open must see a new publish without the user doing anything. One small no-store fetch of
       js/version.js a minute is the whole cost; it used to be five minutes. */
    setInterval(check, 60 * 1000);
    // v263+2 (Main 05:44): the check also runs once at boot, 1.2 s after load, so a release published while the app
    // was closed shows its bar on the first screen instead of waiting for a foreground return or five minutes. It is
    // one fetch of js/version.js after the first paint, so the first seconds of the app are not held up.
    const bootCheck = () => setTimeout(() => { try { check(); } catch (_) { } }, 1200);
    if (document.readyState === 'complete') bootCheck(); else window.addEventListener('load', bootCheck);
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
    /* v3342 (Main 06:26 and 06:33): a command that opens a dialog used to leave its name on the command bar
       after the dialog was closed by its own control, and the next tap on the board ran the armed command
       instead of select. Closing a dialog now ends the command the way Area by Coordinates' own Cancel does:
       the bar returns to the resting line in the same place, nothing is drawn, and the next tap behaves as
       from idle. The text, size, position and colour of the bar are untouched. */
    window.SC_restAfterDialog = function () {
        try {
            const p = document.getElementById('cmdPrompt');
            const t = p ? String(p.innerText || '').trim() : '';
            const REST = 'PAN: drag to move the view. Tap an item to select it.';
            const armed = (typeof activeTool !== 'undefined' && activeTool && activeTool !== 'pan' && activeTool !== 'select');
            const RESULT = /(CREATED|MOVED|COPIED|DELETED|ADDED|TRIMMED|EXTENDED|ROTATED|MIRRORED|SCALED|SAVED|PLOTTED|IMPORTED|EXPORTED|STAKED|PROJECTED|RENAMED|FAILED|CANNOT|Cancelled|cancelled|\u062a\u0645 |\u0641\u0634\u0644|\u0644\u0627 \u064a\u0645\u0643\u0646|\u0625\u0644\u063a\u0627\u0621)/;
            if (window.SC_sayUntil && Date.now() < window.SC_sayUntil) return;
            if (!armed && (!t || t === REST || RESULT.test(t))) return;
            try { if (window.SC_keepPending) window.SC_keepPending(); } catch (_) { }
            if (window.SC_enterSelectMode) window.SC_enterSelectMode();
            else if (typeof setPanMode === 'function') setPanMode();
        } catch (_) { }
    };
    b.onclick = () => { closeModal(); try { if (window.SC_stopLaunchWatch) window.SC_stopLaunchWatch(); } catch (_) { } if (window.SC_restAfterDialog) window.SC_restAfterDialog(); };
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
        /* v3301 (Main 20:05, defect 216): Back closes the Save As dialog and cancels it, and the exit dialog
           is never raised while it is open. Same button the user's Cancel taps: no visual change. */
        const sad = document.getElementById('scSaveAsDlg');
        if (sad) { const cb = document.getElementById('scSaNo2'); if (cb) cb.click(); if (document.getElementById('scSaveAsDlg')) sad.remove(); return; }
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
    function doNew() {
        const s = st(); s.current = null; put(s);          // so pagehide cannot overwrite the saved drawing with the empty one
        saveHistory(); entities = []; idTags = []; selectedIndices.clear(); try { SC_resetLayers(); } catch (_) {}
        try { localStorage.removeItem('SurveyCAD_Backup'); } catch (_) {} try { localStorage.removeItem('SC_DraftV1'); } catch (_) {}
        closeModal(); zoomExtents(); render(); cmdPrompt.innerText = 'NEW PROJECT';
    }
    window.newProject = function () {
        if (!entities.length) { doNew(); return; }
        const cur = st().current;
        const d = document.createElement('div'); d.id = 'scNewDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9998;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => `<button id="${id}" style="display:block;width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:${bg};color:#fff;font-size:15px;font-weight:bold;">${t}</button>`;
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);color:#e6edf3;">' +
            '<div style="font-size:17px;font-weight:bold;text-align:center;">مشروع جديد<br>New project</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;text-align:center;">سيتم مسح الرسم الحالي (' + entities.length + ') . هل تريد حفظه؟ / Current drawing (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ') will be cleared.</div>' +
            '<input id="scNewName" placeholder="Name / الاسم" value="' + (cur || '').replace(/"/g, '') + '" style="width:100%;min-height:44px;box-sizing:border-box;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;padding:0 10px;font-size:15px;">' +
            B('scNewSave', 'حفظ ثم جديد / Save then New', '#238636') +
            B('scNewDisc', 'تجاهل / Discard', '#b62324') +
            B('scNewCancel', 'إلغاء / Cancel', '#21262d') + '</div>';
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
    const S = window.SC_gps = { lastErr: null, lastFix: null, mode: '-', tries: 0, log: [], started: 0, gen: 0 };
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
    function say(t) { try { cmdPrompt.innerText = t; } catch (_) {} }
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

    function onFix(pos, mode, gen) {
        /* v3137 (Main): a fix from an older GPS session, or a fix older than the one already on screen, must never move the dot,
           recentre the view, feed a recorded point or overwrite the accuracy line. */
        if (gen != null && gen !== S.gen) { note('late fix dropped (session ' + gen + ' != ' + S.gen + ')'); return; }
        if (gpsWatchId === null) { note('fix dropped: GPS is off'); return; }
        const fixTs = Number(pos.timestamp) || Date.now();
        if (S.lastFix && S.lastFix.fixTs && fixTs < S.lastFix.fixTs) { note('out-of-order fix dropped (' + fixTs + ' < ' + S.lastFix.fixTs + ')'); return; }
        S.lastFix = { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, altitude: pos.coords.altitude, ts: Date.now(), fixTs, mode };
        S.lastErr = S.lastErr && S.lastErr.cleared ? S.lastErr : (S.lastErr ? Object.assign({}, S.lastErr, { cleared: true }) : null);
        S.mode = mode;
        const g = latLonToGrid(pos.coords.latitude, pos.coords.longitude, activeCoordSys);
        if (!isFinite(g.e) || !isFinite(g.n)) { say('GPS CONVERSION FAILED: check the active zone'); return; }
        const first = !liveGpsPos;
        if (S.started && !S.ttff) S.ttff = Date.now() - S.started;
        if(liveGpsPos&&liveGpsPos.sys&&liveGpsPos.sys!==activeCoordSys){S.win=[];S.cur=null;}
        const sm = smooth(g.e, g.n, pos.coords.accuracy, pos.coords.speed);
        liveGpsPos = { e: sm.e, n: sm.n, z: pos.coords.altitude || 0, acc: sm.acc, rawE: g.e, rawN: g.n, rawAcc: pos.coords.accuracy, sys: activeCoordSys };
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
        liveGpsPos={e:g.e,n:g.n,z:f.altitude||0,acc:f.acc,rawE:g.e,rawN:g.n,rawAcc:f.acc,sys:activeCoordSys};
        updateLiveCoords(g.e,g.n,liveGpsPos.z);render();
    };
    async function onErr(err, ctx, gen) {
        if (gen != null && gen !== S.gen) return;
        const code = err && err.code, msg = (err && err.message) || '';
        S.lastErr = { code, name: NAMES[code] || 'UNKNOWN', msg, ts: Date.now(), ctx };
        note('ERR ' + code + ' ' + (NAMES[code] || '') + ' [' + ctx + '] ' + msg);
        const ps = await permState();
        const tail = ' [code ' + code + ' | ' + browser() + ']';
        /* v3261 (Main 16:27): one plain Arabic sentence for every failure the user can hit, in the command bar that
           already exists. No new button, no element moved. The technical line stays in the GPS log only. */
        const _ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar'));
        const _msgAr = code === 1 ? 'تم رفض إذن الموقع. اسمح بالوصول إلى الموقع من إعدادات المتصفح، ثم أعد المحاولة.'
            : code === 2 ? 'تعذر تحديد الموقع: الإحداثيات غير متاحة الآن. اخرج إلى مكان مكشوف ثم أعد المحاولة.'
            : 'تعذر الحصول على إحداثيات. انتظر قليلا، أو اخرج إلى مكان مكشوف، ثم أعد المحاولة.';
        if (code === 1) say(_ar ? _msgAr : ('GPS BLOCKED: this browser has no location permission for this page. Open the browser Site settings > Location > Allow.' + tail));
        else if (!isRealChrome()) say('GPS: ' + (NAMES[code] || 'error') + ' on ' + browser() + '. Phone Location may be ON but this browser cannot get a position. Open this same link in Chrome.' + tail);
        else say(_ar ? _msgAr : ('GPS: ' + (NAMES[code] || 'error') + (ps === 'granted' ? ' (permission is OK)' : '') + '. Go outdoors / open sky and retry.' + tail));
        try { window.SC_sayUntil = Date.now() + 9000; } catch (_) { }   /* hold the sentence: the pan hint rewrites the bar */
    }
    function clear() { if (gpsWatchId !== null) { try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {} } gpsWatchId = null; try { if (window.SC_gpsStopAll) window.SC_gpsStopAll(); } catch (_) { } if (S.retry) { clearTimeout(S.retry); S.retry = null; } S.started = 0; S.ttff = 0; }

    // watch with automatic downgrade high -> low accuracy, retry, no stale watcher
    function startWatch(high) {
        if (gpsWatchId !== null) { try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {} gpsWatchId = null; }
        if (S.retry) { clearTimeout(S.retry); S.retry = null; }   /* v3137: one watch at a time - a pending retry never adds a second */
        const mode = high ? 'high' : 'low';
        const gen = S.gen;
        /* v3149 (Main 10:53): one watch at a time. Several paths reach this (menu row, panel row, accuracy fallback),
           and each used to add a watch of its own. Every start first closes every recorded watch, so one ON = one watch. */
        try { window.__scGpsSite = 'b4.startWatch/' + mode; } catch (_) { }
        try { if (window.SC_gpsStopAll) window.SC_gpsStopAll(); } catch (_) { }
        note('watch start ' + mode);
        gpsWatchId = navigator.geolocation.watchPosition(p => onFix(p, mode, gen), e => {
            onErr(e, 'watch/' + mode, gen);
            if (e.code === 1) { clear(); return; }                  // denied: stop, nothing to retry
            if (high) { startWatch(false); return; }                // code 2/3 on high: fall back to low accuracy
            // low accuracy also failed: keep the watch, retry in 8s (clears stale watcher first)
            S.retry = setTimeout(() => { if (gpsWatchId !== null) startWatch(true); }, 8000);
        }, high ? { enableHighAccuracy: true, maximumAge: 2000, timeout: 12000 } : { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 });
        try { if (window.SC_gpsWatch && gpsWatchId != null && window.SC_gpsWatch.ids.indexOf(gpsWatchId) < 0) window.SC_gpsWatch.ids.push(gpsWatchId); } catch (_) { }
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
            S.gen++;   /* v3137: any callback still in flight from this session is now stale and is dropped */
            clear(); liveGpsPos = null; S.win = []; S.cur = null; locatePending = false; followGps = false; S.lastFix = null; S.started = 0; S.ttff = 0;
            const btn = document.getElementById('btnLocate'); if (btn) btn.classList.remove('tracking');
            say('OFFLINE GPS STOPPED'); render(); return;
        }
        if (!navigator.geolocation) { say('GPS: this browser has no geolocation at all [' + browser() + ']. Open the link in Chrome.'); S.lastErr = { code: 0, name: 'NO_API', msg: 'navigator.geolocation missing', ts: Date.now() }; return; }
        S.gen++; S.tries++; S.started = Date.now(); const gen = S.gen;
        say('ACQUIRING GPS... (high accuracy first, then low accuracy automatically)');
        startWatch(true);   // watchPosition itself triggers the permission question on first call
        S.ttff = 0;
        // v39: quick coarse fix in parallel (cached/network, 4s) so the first position + accuracy shows fast; a better high fix replaces it
        try { navigator.geolocation.getCurrentPosition(p => { if (gen === S.gen && (!S.lastFix || S.lastFix.ts < S.started)) onFix(p, 'low', gen); }, () => {}, { enableHighAccuracy: false, maximumAge: 600000, timeout: 4000 }); } catch (_) {}
        // belt and braces: also ask once directly, so a browser that ignores watch gets a prompt
        direct(true).then(r => { if (gen !== S.gen) return; if (r.pos) onFix(r.pos, 'high', gen); else if (r.err && r.err.code !== 1) { onErr(r.err, 'direct/high', gen); direct(false).then(r2 => { if (gen !== S.gen) return; if (r2.pos) onFix(r2.pos, 'low', gen); else onErr(r2.err, 'direct/low', gen); }); } else onErr(r.err, 'direct/high', gen); });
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
        /* v3176 (Main 12:29): the seven values in this panel were raw booleans and English state words. Keys stay, values
           are Arabic; the watch row states its own state instead of printing true/false. */
        const V = (en, ar) => ARU ? ar : en;
        const _psAr = (v) => ARU ? ({ granted: 'مسموح', denied: 'محظور', prompt: 'يسأل' }[v] || v) : v;
        return [
            L('App version', '\u0625\u0635\u062f\u0627\u0631 \u0627\u0644\u062a\u0637\u0628\u064a\u0642') + ': ' + (window.SC_VERSION || '?'),
            L('Secure context (HTTPS)', '\u0627\u062a\u0635\u0627\u0644 \u0622\u0645\u0646 (HTTPS)') + ': ' + (window.isSecureContext ? V('YES', 'نعم') : V('NO  <- GPS is blocked without HTTPS', 'لا  <- GPS محظور بدون HTTPS')),
            L('navigator.geolocation', '\u0648\u062c\u0648\u062f \u062e\u062f\u0645\u0629 \u0627\u0644\u0645\u0648\u0642\u0639') + ': ' + ('geolocation' in navigator ? V('present', 'موجود') : V('MISSING', 'مفقود')),
            L('Permission state', '\u062d\u0627\u0644\u0629 \u0627\u0644\u0625\u0630\u0646') + ': ' + _psAr(ps),
            L('Browser', '\u0627\u0644\u0645\u062a\u0635\u0641\u062d') + ': ' + browser() + (isRealChrome() ? '' : '  (not plain Chrome)'),
            L('Online', '\u0645\u062a\u0635\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a') + ': ' + (navigator.onLine ? V('YES', 'نعم') : V('NO', 'لا')),
            (ARU ? ((gpsWatchId !== null) ? 'المتابعة نشطة' : 'المتابعة متوقفة') : L('Watch active', '\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0634\u063a\u0627\u0644\u0629') + ': ' + (gpsWatchId !== null)) + ' | ' + L('mode', '\u0627\u0644\u0646\u0645\u0637') + ': ' + S.mode,
            L('Last error', '\u0622\u062e\u0631 \u062e\u0637\u0623') + ': ' + (e ? e.code + ' ' + e.name + ' [' + e.ctx + '] ' + (e.msg || '') + ' (' + fmtAge(e.ts) + (e.cleared ? ', later cleared by a fix' : '') + ')' : V('none', 'لا يوجد')),
            L('First fix in', '\u0623\u0648\u0644 \u0625\u0634\u0627\u0631\u0629 \u0628\u0639\u062f') + ': ' + (S.ttff ? (S.ttff / 1000).toFixed(1) + 's' : '-'),
            L('Last fix', '\u0622\u062e\u0631 \u0625\u0634\u0627\u0631\u0629') + ': ' + (f ? f.lat.toFixed(6) + ', ' + f.lon.toFixed(6) + ' \u00b1' + f.acc.toFixed(0) + 'm (' + f.mode + ', ' + fmtAge(f.ts) + ')' : V('none yet', 'لا يوجد بعد')),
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
            '<div class="sc-note">Take a screenshot of this page and send it. التقط صورة للشاشة وأرسلها.</div>');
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
                /* v3072 (Main 05:09): this timer overwrote the importer's own final line - and the zone warning with it -
                   for every file that reaches its own message (GSI, SDR). It now writes only when nothing better is on the
                   bar, and the zone warning is appended from the imported items whatever path the file took. */
                const _cur = String(cmdPrompt.innerText || '');
                const _hasMsg = /^(IMPORTED|PROJECT|DXF|NOTHING|NO POINTS|OPENED|\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f|\u0644\u0627 \u062a\u0648\u062c\u062f|\u0644\u0645 \u064a\u062a\u0645)/.test(_cur) || _cur.indexOf('WARNING: coordinates') >= 0 || _cur.indexOf('\u062a\u062d\u0630\u064a\u0631:') >= 0;
                /* v3078 (Main 05:34): every status line in one language - the English line, and the Arabic line under it.
                   A .scad file is a project replace, not an import: its own PROJECT LOADED line is kept. */
                /* v3078: the bar is rewritten by the Arabic layer, so an English line left in Arabic mode came out half
                   translated (measured). The line is written in the UI's language only - one language per status line. */
                const _two = (en, ar) => { try { const _a = document.documentElement.getAttribute('data-sc-lang') === 'ar'; cmdPrompt.innerText = _a ? ar : en; } catch (_) { } };
                if (added > 0) {
                    try { zoomExtents(); render(); } catch (_) {}
                    if (!_hasMsg) _two(added + (added === 1 ? ' item' : ' items') + ' imported from ' + file.name + ' (not saved yet - tap Save)',
                        '\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f ' + added + (added === 1 ? ' \u0639\u0646\u0635\u0631' : ' \u0639\u0646\u0627\u0635\u0631') + ' \u0645\u0646 ' + file.name + ' (\u0644\u0645 \u064a\u064f\u062d\u0641\u0638 \u0628\u0639\u062f - \u0627\u0636\u063a\u0637 \u062d\u0641\u0638)');
                } else if (!_hasMsg && !/\.scad$/i.test(file.name)) {
                    /* v3075 (Main 05:19): "no points found" said nothing when every point was a duplicate. The reason and
                       the count are named, in the phrasing the Arabic layer already knows. */
                    const _skp2 = +window.SC_lastImportSkipped || 0, _skl2 = +window.SC_lastImportSkippedLines || 0;
                    _two((_skp2 || _skl2)
                        ? 'NOTHING IMPORTED from ' + file.name + ' | ' + [(_skp2 ? _skp2 + ' duplicate point(s) skipped' : ''), (_skl2 ? _skl2 + ' duplicate line(s) skipped' : '')].filter(Boolean).join(' | ')
                        : 'NO POINTS FOUND in ' + file.name + ' - check the format',
                        (_skp2 || _skl2)
                        ? '\u0644\u0645 \u064a\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f \u0634\u064a\u0621 \u0645\u0646 ' + file.name + ' | ' + [(_skp2 ? '\u062a\u0645 \u062a\u062e\u0637\u064a ' + _skp2 + ' \u0646\u0642\u0637\u0629 \u0645\u0643\u0631\u0631\u0629' : ''), (_skl2 ? '\u062a\u0645 \u062a\u062e\u0637\u064a ' + _skl2 + ' \u062e\u0637 \u0645\u0643\u0631\u0631' : '')].filter(Boolean).join(' \u0648')
                        : '\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u0642\u0627\u0637 \u0641\u064a ' + file.name + ' - \u0631\u0627\u062c\u0639 \u0627\u0644\u0635\u064a\u063a\u0629');
                }
                try { const _zw2 = (window.scZoneOutWarn ? scZoneOutWarn(entities.slice(before), entities.slice(0, before)) : '');
                    if (_zw2 && String(cmdPrompt.innerText || '').indexOf('WARNING: coordinates') < 0 && String(cmdPrompt.innerText || '').indexOf('\u062a\u062d\u0630\u064a\u0631:') < 0) cmdPrompt.innerText = String(cmdPrompt.innerText || '') + ' | ' + _zw2; } catch (_) {}
            } catch (_) {}
        }, 700);
    }
    // .scad replaces the whole drawing: ask first, never silently
    function guardReplace(file, go) {
        if (!/\.scad$/i.test(file.name) || !entities.length) return go();
        const d = document.createElement('div'); d.id = 'scOpenDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:9998;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;';
        const B = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:48px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:15px;font-weight:bold;">' + t + '</button>';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);color:#e6edf3;"><div style="font-size:16px;font-weight:bold;text-align:center;">فتح مشروع / Open project</div>' +
            '<div style="font-size:12px;color:#8b949e;margin:8px 0;text-align:center;">' + file.name + '<br>سيحل محل الرسم الحالي. / It will replace the current drawing.</div>' +
            B('scOpenSave', 'حفظ الحالي أولاً ثم فتح / Save current, then open', '#238636') + B('scOpenRep', 'استبدال / Replace', '#b62324') + B('scOpenNo', 'إلغاء / Cancel', '#21262d') + '</div>';
        document.body.appendChild(d);
        document.getElementById('scOpenNo').onclick = () => d.remove();
        document.getElementById('scOpenRep').onclick = () => { d.remove(); go(); };
        document.getElementById('scOpenSave').onclick = async () => {
            const n = ((await SC_ask('اسم الحفظ / Save name:', 'Drawing ' + new Date().toISOString().slice(0, 10))) || '').trim();
            if (!n) return;
            try { const s = JSON.parse(localStorage.getItem('SC_Drawings')) || { current: null, list: {} }; const _k = (s.list[n] && window.SC_uniqueName) ? window.SC_uniqueName(n, s) : n; s.list[_k] = { entities: entities, idTags: idTags, sys: activeCoordSys, layers: Array.from(layers), updatedAt: Date.now() }; s.current = null; localStorage.setItem('SC_Drawings', JSON.stringify(s)); } catch (_) {}
            d.remove(); go();
        };
    }
    /* v3071 (Main 05:07): two defects in this one line. (1) the bar was set to OPENING AFTER the import ran, so a CSV/SDR
       that finishes synchronously had its final message - and the zone warning with it - overwritten by "OPENING: file";
       the bar is set first now. (2) an exception inside runImport left the bar on OPENING for ever with no reason and no
       count; every exit now ends with a message. */
    function openFileObj(file) { if (!file) return; try { closeModal(); } catch (_) {}
        const _err = e => { const m = 'IMPORT STOPPED: ' + String((e && e.message) || e) + ' - nothing was changed on the board / \u062a\u0648\u0642\u0641 \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f: ' + String((e && e.message) || e) + ' - \u0644\u0645 \u064a\u062a\u063a\u064a\u0631 \u0634\u064a\u0621';
            try { cmdPrompt.innerText = m; } catch (_) {} if (window.SC_toast) { try { SC_toast(m, 9000); } catch (_) {} } };
        /* v3072 (Main 05:09): GSI and SDR reach their own final line and skip runImport's tail, so the zone warning was
           never appended for them. One place after ANY open-path import appends it, whatever path the file took. */
        const _b0 = entities.length;
        const _after = () => { try {
            const zw = (window.scZoneOutWarn ? scZoneOutWarn(entities.slice(_b0), entities.slice(0, _b0)) : '');
            const pr = document.getElementById('cmdPrompt');
            if (zw && pr && String(pr.innerText || '').indexOf('WARNING: coordinates') < 0 && String(pr.innerText || '').indexOf('\u062a\u062d\u0630\u064a\u0631:') < 0) pr.innerText = String(pr.innerText || '') + ' | ' + zw;
        } catch (_) { } };
        const _go = () => { try { const r = runImport(file); if (r && typeof r.then === 'function') r.then(_after, _err); else _after(); } catch (e) { _err(e); } };
        try { cmdPrompt.innerText = 'OPENING: ' + file.name; } catch (_) {}
        try { guardReplace(file, _go); } catch (e) { _err(e); } }
    window.SC_openFileObj = openFileObj;

    // explicit picker (phone file picker, any file type)
    window.SC_openFile = function () {
        let inp = document.getElementById('scOpenInput');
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
    window.SC_toast = function (msg, ms, ar) {
        /* v3084 (Main 06:10): a toast shows ONE language - the UI's own. Callers that pass both (msg, ar) get one line,
           and a string that still holds both (a ' / ' pair or two lines, one Arabic and one not) keeps the UI's language.
           Before this, the Arabic UI showed the English line with the Arabic line under it. */
        const _arUI = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
        const _hasAr = s => /[\u0600-\u06FF]/.test(String(s == null ? '' : s));
        let _txt = ar ? (_arUI ? ar : msg) : msg;
        _txt = String(_txt == null ? '' : _txt);
        if (_hasAr(_txt)) {
            const _p = _txt.indexOf('\n') >= 0 ? _txt.split('\n').filter(x => String(x).trim() !== '') : (_txt.indexOf(' / ') > 0 ? _txt.split(' / ') : null);
            /* v3085 (Main 07:28): three-part lines exist too ('English / values / Arabic'), and they stayed bilingual.
               Pick the part that matches the UI language whatever the number of parts. */
            if (_p && _p.length >= 2) {
                const _pick = _arUI ? _p.slice().reverse().find(x => _hasAr(x)) : _p.find(x => !_hasAr(x) && String(x).trim() !== '');
                if (_pick && String(_pick).trim() !== '') _txt = _pick;
            }
        }
        if (_arUI && !_hasAr(_txt) && window.SC_bi) { const _b = String(window.SC_bi(_txt)).split('\n')[0]; if (_hasAr(_b)) _txt = _b; }
        let t = document.getElementById('scToast'); if (t) t.remove();
        t = document.createElement('div'); t.id = 'scToast';
        /* v3127 (Main 08:18 item 4): the toast sat at bottom 86px, which on a 360x820 phone put it at y 671.7 and it covered
           the command row (y 653..705): the whole status text and 40 of the Enter button's 45px. The bottom offset now clears
           the command row's own top by 8px whenever that row is on screen; elsewhere it keeps the old 86px. It is also
           104px narrower than the screen (52px clear on each side) so it sits in the corridor between the left and right
           tool rails and covers no button at all. */
        const _tb = (function () {
            try {
                const tops = [];
                ['scCmdBar', 'scDwgTabs'].forEach(function (id) {
                    const e = document.getElementById(id); if (!e || !e.getClientRects().length) return;
                    const r = e.getBoundingClientRect(); if (r.height > 6 && r.top > 40) tops.push(r.top);
                });
                if (!tops.length) return 86;
                return Math.max(86, Math.round((innerHeight || 820) - Math.min.apply(null, tops) + 8));
            } catch (_) { return 86; }
        })();
        t.style.cssText = 'pointer-events:none;position:fixed;left:0;right:0;margin:0 auto;width:min(calc(100vw - 104px),420px);bottom:calc(' + _tb + 'px + env(safe-area-inset-bottom,0px));z-index:' + (window.SC_topZ ? window.SC_topZ() : 100500) + ';box-sizing:border-box;background:#161b22;color:#e6edf3;border:1px solid #3fb950;border-radius:12px;padding:10px 14px;font-size:13px;line-height:1.55;white-space:pre-line;box-shadow:0 4px 18px rgba(0,0,0,.6);';
        t.style.whiteSpace = 'pre-line';
        /* v3084 (Main 06:07): the text gets its own element - direction from the first strong character, and a long file name
           wraps inside the box instead of running past it. The box keeps its position, width and padding. */
        const tx = document.createElement('span');
        tx.setAttribute('dir', 'auto');
        tx.style.cssText = 'display:block;max-width:100%;text-align:start;white-space:pre-line;overflow-wrap:anywhere;word-break:break-word;';
        /* v3088 (Main 08:07): a marked run (\u0001 ... \u0001) is a file name or a path: it becomes its own LTR isolated
           box, so it stays one block, its extension cannot be split off, and the Arabic sentence around it stays whole.
           Plain text keeps exactly the same rendering as before. */
        if (_txt.indexOf('\u0001') >= 0) {
            String(_txt).split('\u0001').forEach(function (part, i) {
                if (!part) return;
                if (i % 2 === 1) {
                    const b = document.createElement('bdi');
                    b.setAttribute('dir', 'auto'); /* a Latin name stays LTR, an Arabic name keeps its own direction so its extension sits at its right end */
                    b.style.cssText = 'unicode-bidi:isolate;display:inline-block;max-width:100%;overflow-wrap:anywhere;word-break:break-word;vertical-align:bottom;';
                    b.textContent = part;
                    tx.appendChild(b);
                } else { tx.appendChild(document.createTextNode(part)); }
            });
        } else { tx.textContent = _txt; }
        t.appendChild(tx);
        t.onclick = () => t.remove(); document.body.appendChild(t);
        /* v3139 (Main 10:13): the same placement rule as the notify layer - clear of an open dialog's header and its buttons. */
        try {
            if (window.SC_toastSpot) {
                const r0 = t.getBoundingClientRect();
                const tp = window.SC_toastSpot(Math.max(24, Math.round(r0.height || 40)), r0.left, r0.right);
                if (tp !== null) { t.style.boxShadow = 'none'; t.style.top = tp + 'px'; t.style.bottom = 'auto'; }
            }
        } catch (_) { }
        setTimeout(() => { if (t.parentNode) t.remove(); }, ms || 9000);
        const cv = document.getElementById('cadCanvas'); if (cv) cv.addEventListener('touchstart', () => { if (t.parentNode) t.remove(); }, { once: true, passive: true });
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
        const parts = Object.keys(c).map(k => c[k] + ' ' + k).join(', ');
        let L = 'تم الفتح / Opened: ' + nameUsed + '\n' + added.length + (added.length === 1 ? ' item' : ' items') + ' (' + (parts || 'none') + ') from ' + file.name;
        if (pts.length) {
            const E = pts.map(p => p.e), N = pts.map(p => p.n), f = v => v.toFixed(3);
            let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p.e < e0) e0 = p.e; if (p.e > e1) e1 = p.e; if (p.n < n0) n0 = p.n; if (p.n > n1) n1 = p.n; }
            L += '\nE ' + f(e0) + ' .. ' + f(e1) + '\nN ' + f(n0) + ' .. ' + f(n1);
            const o = outliers(pts); if (o) L += '\n⚠ ' + o + ' point(s) far from the rest (check the file: wrong column or 0,0?)';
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
            const TY = { point: 'نقطة', line: 'خط', polyline: 'خط متعدد', circle: 'دائرة', arc: 'قوس', text: 'نص', rectangle: 'مستطيل', leader: 'ملاحظة بسهم' };
            const par = Object.keys(c).map(k => c[k] + ' ' + (TY[k] || k)).join('، ');
            let A = 'تم الفتح: ' + nameUsed + '\n' + added.length + ' عنصر (' + (par || 'لا شيء') + ') من ' + file.name;
            if (pts.length) {
                let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity;
                pts.forEach(p2 => { if (p2.e < e0) e0 = p2.e; if (p2.e > e1) e1 = p2.e; if (p2.n < n0) n0 = p2.n; if (p2.n > n1) n1 = p2.n; });
                const f2 = v => v.toFixed(3);
                A += '\nE ' + f2(e0) + ' .. ' + f2(e1) + '\nN ' + f2(n0) + ' .. ' + f2(n1);
                const o2 = outliers(pts); if (o2) A += '\n⚠ ' + o2 + ' نقطة بعيدة عن الباقي (راجع الملف: عمود غلط أو 0,0؟)';
            }
            if (txt) {
                const lines2 = txt.split(/\r\n|\r|\n/).filter(l => l.trim());
                const bi2 = badInfo(txt), bad2 = bi2.real.length, dup2 = window.SC_lastImportSkipped || 0;
                A += '\nسطور الملف: ' + lines2.length + (bad2 ? ' | غير مقروء: ' + bad2 : '') + (dup2 ? ' | مكرر واتخطى: ' + dup2 : '');
                const h2 = bi2.hdr ? bi2.head : ''; if (h2) A += '\nالعنوان (لم يُستورد): ' + h2; if (bad2) A += '\nغير مقروء (سطر: نص): ' + bi2.names;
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
    // detect column order from the VALUES (Egypt UTM: E ~100k-900k, N ~2.4M-3.5M) and the shape of the columns
    function detectOrder(txt, delim) {
        if (delim === 'auto') delim = resolveDelim(txt);
        const rawL = txt.split(/\r?\n/), rows = [];
        for (let i = 0; i < rawL.length && rows.length < 2000; i++) { const l = rawL[i]; if (!l || !/\d/.test(digits(l))) continue; const a = splitLine(l, delim); if (a.filter(isNum).length >= 2) rows.push(a); }
        if (rows.length < 1) return null;
        if (rows.length === 1 && !(rows[0].length >= 3 && !isNum(rows[0][0]))) return null; // v263: a one-point export has one data row; accepted only when column 1 is a text id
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
        let first = 'e', second = 'n', why = 'default E,N'; if (typeof window !== 'undefined' && window.__scNoIdBranch && !hasId) why = 'E,N,Z without ID (first column is coordinate-sized, third is a small elevation)';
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
                     : 'the columns are not understood - each line needs two numbers (E, N); pick the column order yourself',
            ar: pipe ? 'الفاصل "|" غير مدعوم - استخدم فاصلة أو فاصلة منقوطة أو تاب أو مسافة'
                     : 'الأعمدة غير مفهومة - كل سطر يحتاج رقمين (E, N)، اختر ترتيب الأعمدة بنفسك'
        };
    }
    window.SC_unreadableWhy = unreadableWhy;
    window.SC_noDetectMsg = function (txt) {
        const w = unreadableWhy(txt);
        /* v3287 (dev 04:30, Main 04:29 item 1): one language per mode. The old line glued an English sentence, an Arabic
           sentence and a second Arabic sentence with ' / ' between them, so Arabic mode read half English. */
        return scIsAr() ? ('تعذّر اكتشاف الأعمدة - لم يتم استيراد شيء: ' + w.ar)
                        : ('Could not detect the columns - nothing imported: ' + w.en);
    };
    function noDetectMsg(txt) { return window.SC_noDetectMsg(txt); }
    function optionsDialog(file, txt, isText, hasBoard) {
        return new Promise(res => {
            { const old = document.getElementById('scImpOpts'); if (old) { const c = old.querySelector('#scIoNo'); if (c) c.click(); else old.remove(); } } // B18: a new Open replaces a dialog left open by an earlier file (that one is cancelled)
            const d = document.createElement('div'); d.id = 'scImpOpts';
            d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;';
            const lab = 'display:block;font-size:12px;color:#8b949e;margin-top:8px;', inp = 'width:100%;box-sizing:border-box;min-height:40px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:8px;padding:6px 8px;font-size:14px;';
            const B = (id, t, bg) => '<button id="' + id + '" style="flex:1;min-height:46px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:14px;font-weight:bold;">' + t + '</button>';
            const rows = isText ? txt.split(/\r?\n/).filter(l => l.trim()).slice(0, 5) : [];
            const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
            d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:14px;width:min(92vw,360px);max-height:92vh;overflow:auto;color:#e6edf3;">' +
                '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">استيراد / Import</div><div style="font-size:11px;color:#8b949e;direction:ltr;word-break:break-all;">' + esc(file.name) + ' | ' + Math.round(file.size / 1024 * 10) / 10 + ' KB</div>' +
                /* v3170 (Main 12:16, row 213): the breadcrumb named the command the user is already in, drifted with the
                   command tree, and stacked a third grey line under the file name. Removed. */
                (isText ? '<div style="font-size:11px;color:#8b949e;margin-top:8px;">البيانات / DATA (first rows):</div><pre id="scIoPrev" style="margin:2px 0;padding:6px;background:#0d1117;border-radius:8px;font-size:11px;direction:ltr;overflow:auto;max-height:110px;">' + esc(rows.join('\n')) + '</pre><div id="scIoParsed" style="font-size:11px;color:#3fb950;"></div>' : '') +
                '<label style="' + lab + '">اسم المشروع / Project name</label><input id="scIoName" dir="auto" style="' + inp + '" value="' + esc(baseName(file.name)).replace(/"/g, '&quot;') + '">' +
                (isText ? '<label style="' + lab + '">ترتيب الأعمدة / Column order</label><select id="scIoOrd" style="' + inp + '">' + Object.keys(ORD).map(k => '<option value="' + k + '">' + (k === 'auto' ? 'Auto-detect / تلقائي' : k) + '</option>').join('') + '</select>' +
                    '<label style="' + lab + '">الفاصل / Delimiter</label><select id="scIoDel" style="' + inp + '"><option value="auto">Auto / تلقائي</option><option value="comma">Comma ,</option><option value="space">Space / Tab</option><option value="semi">Semicolon ;</option></select>' +
                    '<label style="' + lab + '">الوحدات / Units</label><select id="scIoUnit" style="' + inp + '"><option value="m">Meters / متر</option><option value="ftus">US survey feet</option><option value="ft">International feet</option></select>' +
                    '' : '') +
                '<div style="display:flex;gap:6px;margin-top:10px;">' + B('scIoNew', 'مشروع جديد / New project', '#238636') + (hasBoard && !/\.scad$/i.test(file.name) ? B('scIoAdd', 'إضافة / Add to current', '#1f6feb') : '') + '</div>' + '<div style="margin-top:6px;">' + B('scIoNo', 'إلغاء / Cancel', '#21262d').replace('flex:1', 'width:100%') + '</div></div>';
            document.body.appendChild(d);
            const g = id => document.getElementById(id);
            const upd = () => { if (!isText) return; const o = g('scIoOrd').value; const el = g('scIoParsed'); let ord = ORD[o], note = ''; if (o === 'auto') { const dt = detectOrder(txt, g('scIoDel').value); if (!dt) { el.style.color = '#d29922'; /* v3288 (dev 05:12, Main 05:10): this dialog is bilingual in every other label, so the rejection carries the English line and the
                       Arabic line under it - both always, whatever the UI language. The Arabic line is the one Main dictated. */
                    if (decimalCommaAmbiguous(txt)) { el.textContent = 'This file looks like decimal commas with a comma separator - fix the file (semicolons or point decimals) / يبدو أن الملف يستخدم فاصلة عشرية مع فاصلة بين الأعمدة'; return; }
                    { const _w = unreadableWhy(txt); el.style.whiteSpace = 'pre-line'; el.textContent = 'Could not detect the columns - nothing imported: ' + _w.en + '\n' + 'لم يتم التعرف على الأعمدة، لم يُستورد شيء: كل سطر يحتاج رقمين (E, N). اختر ترتيب الأعمدة بنفسك.'; return; } } ord = dt.order; note = 'Detected: ' + dt.key + ' (' + dt.why + ')\n'; } const r = customParse(txt, ord, g('scIoDel').value, g('scIoUnit').value); el.style.color = r.pts.length ? '#3fb950' : '#f85149'; el.style.whiteSpace = 'pre-line'; el.textContent = note + r.pts.length + (r.pts.length === 1 ? ' point' : ' points') + ' | skipped ' + r.skipped.length + '\n' + r.pts.slice(0, 3).map(p => p.id + '  E ' + p.e.toFixed(3) + '  N ' + p.n.toFixed(3) + '  Z ' + p.z.toFixed(3)).join('\n'); };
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
    /* v3092 (Main 12:26): a PDF is not a drawing and not a point table. The text reader used to hand its operators back
       as points (BT, RG, q, <</...) and the bar said "IMPORTED 4 POINTS". It is refused here, before a single byte is
       read, with the same wording a binary file gets: the file is not text, export DXF / CSV / TXT. Data > Import and
       File > Open both call this, so the two funnels can never disagree. */
    window.SC_refuseNotText = function (file) {
        try {
            var n = String((file && file.name) || ''), ty = String((file && file.type) || '').toLowerCase();
            if (!/\.pdf$/i.test(n) && ty !== 'application/pdf') return false;
            /* v3093 (Main 12:40): ONE language per message - the Arabic line in the Arabic UI, the English line in the
               English UI. Both in one block overlapped inside the prompt, so they are never mixed again. */
            var isAr = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar');
            /* v3096 (Main 13:34): one block, Arabic and English together, the interface language first - the same shape
               the binary/PNG refusal has, so a PDF refusal never reads as one language only. */
            var enTxt = 'This PDF is not text. Export it as DXF, CSV or TXT and import that.';
            var arTxt = 'هذا ملف PDF وليس نصاً. صدّره كملف DXF أو CSV أو TXT ثم استورده.';
            var msg = isAr ? (arTxt + ' ' + enTxt) : (enTxt + ' ' + arTxt);
            var paint = function () { try { cmdPrompt.innerText = msg; } catch (_) { } };
            paint();
            /* the command line is rewritten by the idle status writer within a second, so the refusal is said again
               while the toast is still up: File > Open must not look like a file that silently did nothing. */
            setTimeout(paint, 700); setTimeout(paint, 2200);
            if (window.SC_toast) { try { SC_toast(isAr ? ('لم يتم استيراد الملف ' + n + ': صيغة PDF غير مدعومة، الملف ليس نصا. صدّره DXF أو CSV أو TXT واستورده.') : ('PDF NOT IMPORTED: ' + n + ' - not a text file. Export it as DXF, CSV or TXT and import that.'), 12000); } catch (_) { } }
            return true;
        } catch (_) { return false; }
    };
    let busy = Promise.resolve();
    window.SC_openExternal = function (file) { try { const old = document.getElementById('scImpOpts'); if (old) { const c = old.querySelector('#scIoNo'); if (c) c.click(); else old.remove(); } } catch (_) {} /* B18: a new Open cancels an import dialog left open by an earlier file, so the queue does not wait on it forever */ busy = busy.then(() => openExternal(file)).catch(e => say('OPEN FAILED: ' + (e && e.message))); return busy; };
    async function openExternal(file) {
        if (!file) return;
        if (window.SC_refuseNotText && window.SC_refuseNotText(file)) return;
        // #368: no state leaks between files - reset import counters at the start of every open
        window.SC_lastDxfSkipped = []; window.SC_lastImportSkipped = 0; window.SC_lastImportSkippedLines = 0; window.__scSkipLines = []; lastReportAr = ''; window.SC_lastDxfTruncated = 0;
        try { window.SC_importPending = 0; const se = document.getElementById('scTblErr'); if (se) se.remove(); const sd = document.getElementById('scTblDlg'); if (sd) sd.remove(); } catch (_) {} // stale refusal/pending from a previous rejected import must not poison this open
        try { closeModal(); } catch (_) {}
        say('READING: ' + file.name);
        if (window.SC_routeFile) { const handled = await window.SC_routeFile(file, 'pre'); if (handled) return; }
        let txt = ''; try { if (!/\.(scad|zip|kmz|dxf|dwg)$/i.test(file.name)) txt = await readText(file); } catch (_) {}
        if (txt && /^\s*%PDF-/.test(txt.slice(0, 8)) && window.SC_refuseNotText) { if (window.SC_refuseNotText({ name: file.name, type: 'application/pdf' })) return; }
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
        /* v3263 (Main 17:32): the bar said "IMPORTING..." for as long as this dialog waited for a tap, which reads as a
           hang. The line now says what the app is waiting for, and the import lock (b2.js) leaves it alone while the
           dialog is open. */
        const _prevSay = window.SC_sayUntil || 0;   // b5's restFix rewrites any line that is not a result ~0.2 s later
        window.SC_impWaitDlg = 1;
        window.SC_sayUntil = Math.max(_prevSay, Date.now() + 900000);
        say('اختر طريقة الاستيراد من النافذة.');
        const o = await optionsDialog(file, txt, isText, entities.length > 0 || !!s.current);
        window.SC_impWaitDlg = 0;
        window.SC_sayUntil = _prevSay;
        if (!o) { say('OPEN CANCELLED'); return; }
        try { if (entities.length && window.SC_markGood) SC_markGood('open ' + String(file.name).slice(0, 30)); } catch (_) {} // Restore last good state must also work after a text/CSV/SDR/GSI open or Add
        let nm = s.current, nm0 = o.name;
        if (o.mode === 'new') { nm = uniq(o.name, s); window.SC_dwg.newBoard(nm); }
        try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        const before = entities.length;
        const u0 = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0;
        const d0 = !!window.SC_dirty;
        const rollbackHist = () => { try { while (typeof undoStack !== 'undefined' && undoStack && undoStack.length > u0) undoStack.pop(); window.SC_dirty = d0; } catch (_) {} };
        say('OPENING: ' + file.name);
        const opT0 = Date.now(), opIv = setInterval(() => { try { const s = Math.floor((Date.now() - opT0) / 1000); if (s >= 2 && cmdPrompt.innerText.indexOf('OPENING:') === 0) cmdPrompt.innerText = 'OPENING: ' + file.name + ' (' + s + 's)'; } catch (_) {} }, 1000);
        /* v3071 (Main 05:07): if the bar is still on OPENING after 20 s and no import is running, the final message was
           never written. It is written here with what was measured - the count, the reason, the zone warning - so the bar
           never stays on "opening" and a zone warning is never lost. A real import (busy) is left alone. */
        const wdIv = setInterval(() => { try {
            if (Date.now() - opT0 < 20000) return;
            const _pr = document.getElementById('cmdPrompt'); const _t = String((_pr && _pr.innerText) || '');
            if (_t.indexOf('OPENING:') !== 0) { clearInterval(wdIv); return; }
            if (window.SC_importBusy) return;
            clearInterval(wdIv); clearInterval(opIv);
            const added = entities.length - before;
            const _zw = (window.scZoneOutWarn ? scZoneOutWarn(entities.slice(before), entities.slice(0, before)) : '');
            const _en = 'IMPORT STOPPED: no new item was added from ' + file.name + ' - the file was read, the board is unchanged. Items added: ' + added + '.';
            const _ar = '\u062a\u0648\u0642\u0641 \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f: \u0644\u0627 \u064a\u0648\u062c\u062f \u0639\u0646\u0635\u0631 \u062c\u062f\u064a\u062f \u0645\u0646 ' + file.name + ' - \u062a\u0645\u062a \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0645\u0644\u0641 \u0648\u0627\u0644\u0644\u0648\u062d\u0629 \u0643\u0645\u0627 \u0647\u064a. \u0639\u062f\u062f \u0627\u0644\u0645\u0636\u0627\u0641: ' + added + '.';
            say(_en + (_zw ? ' | ' + _zw : ''));
            if (window.SC_toast) { try { SC_toast(_ar + (_zw ? ' | ' + (window.SC_t ? SC_t(_zw) : _zw) : ''), 12000); } catch (_) {} }
        } catch (_) { } }, 1000);
        let how = 'handleFileImport';
        let ord0 = isText ? (o.order === 'auto' ? (detectOrder(txt, o.delim) || {}).order : ORD[o.order]) : null;
        if (isText && !ord0) { const m = (scIsAr() ? 'الاستيراد متوقف: ' : 'IMPORT STOPPED: ') + noDetectMsg(txt); say(m); if (window.SC_toast) SC_toast(window.SC_t(m), 8000); return; }
        if (isText && ord0) { const chk2 = commitCheck(txt, ord0, o.delim, o.unit); if (!chk2.ok) { say(chk2.msg); if (window.SC_toast) SC_toast(chk2.msg, 8000); return; } const r0 = chk2.res; saveHistory(); try { if (window.SC_guardArm) SC_guardArm(); } catch (_) {} r0.pts.forEach(p => entities.push(p)); how = 'route'; window.__scSkipLines = r0.skipped; }
        if (how === 'handleFileImport' && /\.xml$/i.test(file.name) && /<LandXML/i.test(txt) && window.SC_parseLandXML) { const lx = window.SC_parseLandXML(txt); if (lx.length) { saveHistory(); lx.forEach(e => entities.push(e)); } how = 'route'; }
        if (how === 'handleFileImport' && window.SC_routeFile) { const h2 = await window.SC_routeFile(file, 'import'); if (h2) how = 'route'; }
        if (how !== 'route') handleFileImport({ files: { item: () => file, length: 1 } });
        let r;
        if (entities.length > before) r = await waitImport(before);
        else if (isText || !/\.(scad|zip|kmz|dxf|dwg|geojson|json|kml|gpx|sdr|gsi|xml)$/i.test(file.name)) r = document.getElementById('scTblErr') ? 'refused' : 'none'; // text-like files parse synchronously: nothing more is coming, do not wait 25s
        else r = await waitImport(before);
        clearInterval(opIv); clearInterval(wdIv);
        try { if (window.SC_hideHome) window.SC_hideHome(); } catch (_) {}
        if (entities.length > before) {
            const F = v => typeof v === 'number' && isFinite(v) && Math.abs(v) < 1e8;
            const Q = v => v !== null && typeof v === 'object' && F(v.e) && F(v.n);
            const bad = ent => { const t = ent.type; if (t === 'point' || t === 'text') return !(F(ent.e) && F(ent.n) && (ent.z === undefined || (typeof ent.z === 'number' && isFinite(ent.z)))); if (t === 'line') return !(Q(ent.p1) && Q(ent.p2)); if (t === 'circle' || t === 'arc') { if (!Q(ent.center)) return true; if (!(typeof ent.radius === 'number' && isFinite(ent.radius) && ent.radius > 0 && ent.radius < 1e8)) return true; return false; } if (ent.pts) { if (!Array.isArray(ent.pts)) return true; for (let k = 0; k < ent.pts.length; k++) if (!Q(ent.pts[k])) return true; } if (ent.p1 !== undefined && !Q(ent.p1)) return true; if (ent.p2 !== undefined && !Q(ent.p2)) return true; if (ent.center !== undefined && !Q(ent.center)) return true; if (ent.radius !== undefined && !(typeof ent.radius === 'number' && isFinite(ent.radius) && ent.radius > 0 && ent.radius < 1e8)) return true; return false; };
            let nb = 0; for (let k = before; k < entities.length; k++) if (bad(entities[k])) nb++;
            if (nb) { entities.splice(before); try { selectedIndices.clear(); render(); } catch (_) {} const m = 'IMPORT STOPPED: ' + nb + ' item(s) have absurd or invalid coordinates - nothing imported / توقف الاستيراد: إحداثيات غير صالحة - لم يتم استيراد شيء'; rollbackHist(); clearInterval(opIv); say(m); if (window.SC_toast) SC_toast(window.SC_tv('IMPORT STOPPED: {n} item(s) have absurd or invalid coordinates - nothing imported', { n: nb }), 8000); return; }
        }
        if (entities.length > before) {
            window.SC_dwg.saveCurrent(nm);
            try { zoomExtents(); const w0 = screenToWorld(width / 2, height / 2); cursorWorld.e = w0.e; cursorWorld.n = w0.n; updateLiveCoords(w0.e, w0.n, 0); render(); } catch (_) {}
            // v260 (Main, 09:25): wait for the duplicate guard to actually finish, not a fixed 450 ms. Under load the
            // guard was still removing duplicates when this line was written, so OPENED showed the pre-guard count.
            // v260 (Main, 10:09): if the duplicate check has not settled by the cap, do not print a number that can still
            // change. Say the check is running, wait for the guard's own window to close (bounded), then print once.
            let _gw = null;
            try {
                if (window.SC_guardWait) {
                    _gw = await window.SC_guardWait(6000);
                    if (_gw && _gw.settled === false) { say('OPENED ' + nm + ': duplicate check still running...'); _gw = await window.SC_guardWait(12000); }
                } else await new Promise(r => setTimeout(r, 450));
            } catch (_) { await new Promise(r => setTimeout(r, 450)); }
            if (_gw && _gw.settled === false) {
                say('OPENED ' + nm + ': duplicate check still running, count not final (' + (entities.length - before) + ' so far)');
                if (window.SC_toast) SC_toast(window.SC_tv('OPENED {name}: duplicate check still running, count not final ({n} so far)', { name: nm, n: entities.length - before }), 9000);
                return;
            }
            /* v3265 (Main 19:26): the OPENED count was written while items were still landing - a merge of 4 lines into a
               3-point board announced 2 or 3 depending on timing. The line now waits until the board has stopped growing
               for 400 ms (bounded at 3 s), so the number is what this operation actually added. */
            try {
                let _last = -1, _stable = 0, _t0 = Date.now();
                while (Date.now() - _t0 < 3000) {
                    if (entities.length === _last) { _stable += 100; if (_stable >= 400) break; }
                    else { _last = entities.length; _stable = 0; }
                    await new Promise(function (r) { setTimeout(r, 100); });
                }
            } catch (_) { }
            const dups = window.SC_lastImportSkipped || 0, bi1 = badInfo(txt), badLines = bi1.real.length;
            const dxfSk = (window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? window.SC_lastDxfSkipped.join(', ') : '';
            let L = report(file, before, nm + (o.mode === 'add' ? '  (added to current project)' : '') + (o.mode === 'new' && nm !== nm0 ? '  (name existed, added a number)' : ''), txt);
            if (window.SC_dwgReport) { L = window.SC_dwgReport + '\n' + L; window.SC_dwgReport = ''; }
            let tail = '';
            if (window.SC_commentLines) tail += ' | ' + window.SC_commentLines + ' comment line(s) skipped';
            if (badLines) tail += ' | ' + badLines + ' bad line(s) skipped';
            if (dups) tail += ' | ' + dups + ' duplicate point(s) skipped';
            if (badLines) tail += ' | skipped lines: ' + bi1.names;
            if (dxfSk) tail += ' | NOT IMPORTED: ' + dxfSk;
            if (window.SC_lastDxfTruncated) tail += ' | WARNING: file ends abruptly - imported what was readable';
            if (window.SC_lastImportSkippedLines) tail += ' | ' + window.SC_lastImportSkippedLines + ' duplicate line(s) skipped';
            // v300: only files that arrive as projected E/N can be in the wrong UTM zone. GPX/KML/KMZ/GeoJSON carry
            // lat/lon and are converted into the drawing zone here, so their eastings are correct by construction.
            if (!/\.(gpx|kml|kmz|geojson|json)$/i.test(file.name)) { const _zwO = (window.scZoneOutWarn ? window.scZoneOutWarn(entities.slice(before), entities.slice(0, before)) : ''); if (_zwO) tail += ' | ' + _zwO; }
            const _uo = ({ foot: 'feet', inch: 'inches', millimeter: 'millimetres', centimeter: 'centimetres', meter: 'metres' })[(window.SC_unitOf ? window.SC_unitOf() : '')];
            say('OPENED ' + nm + ((/\.[A-Za-z0-9]{1,6}$/.exec(file.name || '') || [''])[0]) + ': ' + (entities.length - before) + ((entities.length - before) === 1 ? ' item' : ' items') + (_uo ? ' (' + _uo + ')' : '') + tail);
            { const isAr2 = document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && SC_lang() === 'ar');
              window.SC_toast(isAr2 && lastReportAr ? lastReportAr : L, 7000, isAr2 ? undefined : (lastReportAr || undefined)); }
            /* v3047 (Main 00:11): the zone warning did not reach the command bar on every import path (a table/CSV import
               into an empty drawing showed none). It is now put on the bar from the imported items themselves, once,
               whatever path the file took. Nothing is converted or moved - the same warning, made reliable. */
            try { const _zwF = (window.scZoneOutWarn ? scZoneOutWarn(entities.slice(before), entities.slice(0, before)) : '');
              if (_zwF) { const _pr = document.getElementById('cmdPrompt');
                if (_pr && String(_pr.innerText || '').indexOf('WARNING: coordinates') < 0 && String(_pr.innerText || '').indexOf('\u062a\u062d\u0630\u064a\u0631:') < 0) _pr.innerText = String(_pr.innerText || '') + ' | ' + _zwF; } } catch (_) {}
        } else {
            rollbackHist();
            window.SC_dwg.saveCurrent(nm);
            /* v3064 (Main 04:30): "NOTHING IMPORTED from t.sdr" alone says nothing. When the file's items were all duplicates
               of what is already on the board, the line now says so with the count, and the toast says it in Arabic. */
            const _skP = (+window.SC_lastImportSkipped || 0) || (+window.SC_sdrDupNote || 0), _skL = +window.SC_lastImportSkippedLines || 0;
            window.SC_sdrDupNote = 0;   /* v3075: the SDR parser's own duplicate count, when the generic counters were reset after it */
            const _whyEn = [(_skP ? _skP + ' duplicate point(s) skipped' : ''), (_skL ? _skL + ' duplicate line(s) skipped' : '')].filter(Boolean).join(' | ');
            const _whyAr = [(_skP ? 'تم تخطي ' + _skP + ' نقطة مكررة' : ''), (_skL ? 'تم تخطي ' + _skL + ' خط مكرر' : '')].filter(Boolean).join(' و');
            /* v3071: the same zone warning the added-items branch carries - a file that imported nothing can still be in
               the wrong zone, and the warning must not depend on which branch was taken. */
            let _zwZ = ''; try { _zwZ = (window.scZoneOutWarn ? scZoneOutWarn(entities.slice(before), entities.slice(0, before)) : '') || ''; } catch (_) {}
            say('NOTHING IMPORTED from ' + file.name + (r === 'refused' ? ' (refused)' : '') + (_whyEn ? ' | ' + _whyEn : '') + ((window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? ' | NOT IMPORTED: ' + window.SC_lastDxfSkipped.join(', ') : '') + (_zwZ ? ' | ' + _zwZ : ''));
            /* v3077 (Main 05:31): the duplicate count is only known after the import guard has swept the board, which is
               later than this line is written - so the line said nothing while the count existed. Re-checked once, and the
               line is rewritten with the reason and the count, English line and Arabic line under it. */
            try { const _nmZ = file.name; setTimeout(() => { try {
                const N = (+window.SC_lastImportSkipped || 0) || (+window.SC_sdrDupNote || 0), L2 = +window.SC_lastImportSkippedLines || 0;
                if (!N && !L2) return;
                const pr = document.getElementById('cmdPrompt'); if (!pr) return;
                const cur = String(pr.innerText || '');
                if (!/NOTHING IMPORTED|استيراد|يُستورد|يستورد/.test(cur)) return;
                if (/duplicate|\u0645\u0643\u0631\u0631/.test(cur)) return;
                const en = 'NOTHING IMPORTED from ' + _nmZ + ' | ' + [(N ? N + ' duplicate point(s) skipped' : ''), (L2 ? L2 + ' duplicate line(s) skipped' : '')].filter(Boolean).join(' | ');
                const ar = '\u0644\u0645 \u064a\u062a\u0645 \u0627\u0633\u062a\u064a\u0631\u0627\u062f \u0634\u064a\u0621 \u0645\u0646 ' + _nmZ + ' | ' + [(N ? '\u062a\u0645 \u062a\u062e\u0637\u064a ' + N + ' \u0646\u0642\u0637\u0629 \u0645\u0643\u0631\u0631\u0629' : ''), (L2 ? '\u062a\u0645 \u062a\u062e\u0637\u064a ' + L2 + ' \u062e\u0637 \u0645\u0643\u0631\u0631' : '')].filter(Boolean).join(' \u0648');
                const _a2 = document.documentElement.getAttribute('data-sc-lang') === 'ar';
                pr.innerText = _a2 ? ar : en;
                try { if (window.SC_toast) window.SC_toast(_a2 ? ar : en, 9000); } catch (_) { }
            } catch (_) { } }, 2000); } catch (_) { }
            const skL = (window.SC_lastDxfSkipped && window.SC_lastDxfSkipped.length) ? window.SC_lastDxfSkipped.join(', ') : '';
            const skAr = skL ? (window.SC_arParts ? window.SC_arParts(skL) : skL) : '';
            if (r !== 'refused') window.SC_toast('Nothing could be imported from ' + file.name + '.' + (_whyEn ? ' ' + _whyEn + '.' : '') + (skL ? ' NOT IMPORTED: ' + skL + '.' : '') + '\nCheck the format.', 12000,
                'تعذر استيراد أي شيء من ' + file.name + '. ' + (_whyAr ? _whyAr + '.' : 'لم يتم العثور على نقاط أو عناصر.') + (skAr ? ' غير مستورد: ' + skAr + '.' : '') + ' راجع الصيغة.');

        }
    }
    // project rename (Data > Rename Project)
    window.SC_renameProject = async function () {
        const s = window.SC_dwg.store(), old = s.current;
        if (!old) { window.SC_toast('Save the project first (Data > Save Project).', 5000); return; }
        const v = await SC_ask((window.SC_inLang && SC_inLang() === 'ar') ? 'اسم جديد:' : 'New project name:', old); if (v === null) { try { if (window.SC_restAfterDialog) window.SC_restAfterDialog(); } catch (_) { } return; }
        const nn = String(v).trim(); if (!nn || nn === old) return;
        const s2 = window.SC_dwg.store(); if (s2.list[nn]) { window.SC_toast(window.SC_tv('Name exists: {name}', { name: nn }), 5000); return; }
        window.SC_dwg.saveCurrent(old); const r = await window.SC_dwg.rename(old, nn);
        if (!r.ok) { window.SC_toast(r.err, 6000); return; }
        try { render(); } catch (_) {}
        say('RENAMED: ' + old + ' -> ' + nn);
    };
    // launch queue (installed PWA file handlers)
    if (window.launchQueue && window.launchQueue.setConsumer) window.launchQueue.setConsumer(async p => { for (const h of (p.files || [])) { try { window.SC_openExternal(await h.getFile()); } catch (_) {} } });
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
    function bulgePts(vs, closed) {
        const out = [], n = vs.length;
        for (let i = 0; i < n; i++) {
            const v = vs[i], w = vs[(i + 1) % n]; out.push([num(v.x), num(v.y), num(v.z)]);
            if (!(i < n - 1 || closed)) continue; const b = num(v.bulge); if (!b) continue;
            const x0 = num(v.x), y0 = num(v.y), x1 = num(w.x), y1 = num(w.y), th = 4 * Math.atan(b), c = Math.hypot(x1 - x0, y1 - y0); if (SC_tol.below(c, SC_tol.M.TINY)) continue;
            const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = (c / 2) * (1 - b * b) / (2 * b), ccx = mx + (-(y1 - y0) / c) * d, ccy = my + ((x1 - x0) / c) * d, rr = Math.hypot(x0 - ccx, y0 - ccy);
            const a0 = Math.atan2(y0 - ccy, x0 - ccx), steps = Math.min(2000, Math.max(2, Math.ceil(Math.abs(th) / (2 * Math.acos(Math.max(0, 1 - 0.0002 / Math.max(rr, 0.0003))) || 0.0001)))); // B13: sagitta <= 0.2 mm, at most 2000 segments
            for (let k = 1; k < steps; k++) { const a = a0 + th * k / steps; out.push([ccx + rr * Math.cos(a), ccy + rr * Math.sin(a), 0]); }
        }
        return out;
    }
    // import a converted database into the current board; returns a report object
    // v283 (Main 02:28): every text that reaches the board is decoded once here - %%C diameter, %%D degree,
    // %%P plus/minus, %%% percent, %%u / %%o toggles - whichever reader produced it (cadkit, MTEXT, multileader, table).
    const ACADT = t => (window.SC_acadText ? window.SC_acadText(t) : t);
    function importDb(db, fileName) {
        const _before = entities.length, _UC = { inch: 1, foot: 2, millimeter: 4, centimeter: 5 }; let _conv = null, _rawUnk = '';
        if (db.meta) { const _u = db.meta.unit || ''; if (_UC[_u] && window.SC_unitFactors && window.SC_unitFactors[_UC[_u]]) { _conv = window.SC_unitFactors[_UC[_u]]; window.SC_dwgUnit = 'meter'; } else { window.SC_dwgUnit = ''; const _r = db.meta.units && typeof db.meta.units.unit === 'string' ? db.meta.units.unit : ''; if (_r && !/^(meter|metre|m|unitless|undefined|none|unknown)$/i.test(_r)) _rawUnk = _r; } } // v274 (Main 15:10): the same factor table as DXF (SC_unitFactors); the four units the reader passes are converted to metres, any other declared unit is left as stored and said so. UNVERIFIED end to end: no real DWG in a non-metre unit was available if (db.meta && db.meta.pdmode != null && !isNaN(+db.meta.pdmode)) { const pm = +db.meta.pdmode, ps = +db.meta.pdsize || 0; window.SC_dwgPd = { mode: pm, size: ps }; }
        const rep = { read: {}, got: {}, skipped: {}, notes: {}, layers: 0 };
        // v257 (21): paper-space layouts are dropped on purpose (model space only), but never silently: the count goes in the report.
        if (db.layouts && db.layouts.n) rep.notes.layouts = db.layouts;
        const lcol = {}, lhid = {};
        (db.tables.LAYER.entries || []).forEach(l => { const k = String(l.name).toUpperCase(); (window.SC_layerCase = window.SC_layerCase || {})[k] = String(l.name); lcol[k] = (l.color && l.color > 0) ? hex(l.color) : '#8b949e'; lhid[k] = !!(l.off || l.frozen || k === 'PNTDESC' || k === 'PNTATTRS'); if ((k === 'PNTDESC' || k === 'PNTATTRS') && !(l.off || l.frozen)) rep.pntdescOff = true; }); // point-description layer (pntdesc) starts hidden, Layers turns it back on
        const blocks = {}; (db.tables.BLOCK_RECORD.entries || []).forEach(b => { blocks[b.name] = b; });
        let curE = null, curBC = null, curIL = null; let seq = 0, curG = '', gseq = 0; const gbase = 'g' + Date.now().toString(36) + '.'; const add = (o, lay) => { if (o && o.type === 'text') { o.thin = o.bold ? 0 : 1; if (curE && curE.sty && !o.sty) o.sty = String(curE.sty); } if (o && o.type === 'text' && /^0[1-4]$/.test(String(o.text)) && String(lay || '').toUpperCase() === '-STR-TEXT TITLE') { o.angle = 0; o.ha = 'center'; o.va = 'middle'; o.sty = 'ROMANS'; o.h = o.h * 1.4; o.wf = 0.75; } const L = String(lay || '0').toUpperCase(); { const LC = (window.SC_layerCase = window.SC_layerCase || {}); if (lay && !LC[L]) LC[L] = String(lay); } if (o) o.dw = 1; if (!layers.has(L)) { layers.set(L, { color: lcol[L] || '#8b949e', visible: !lhid[L] && L !== 'DEFPOINTS', locked: false }); rep.layers++; } o.layer = L; if (o.type === 'pline' && o.color === '#208000' && /DESCRIPTION OF BAR SHAPE/.test(L)) o.color = '#00ff00'; if (curG) o.grp = curG; { const ce = curE; if (ce) { if (ce.ecol != null) o.color = hex(ce.ecol); else if (ce.eblk && curBC) o.color = curBC; else if (curIL && L === '0' && !ce.eblk) o.color = curIL; }  if (ce.lt && (o.type === 'line' || o.type === 'pline' || o.type === 'circle' || o.type === 'arc')) o.lt = ce.lt; if (ce.lw && (o.type === 'line' || o.type === 'pline' || o.type === 'circle' || o.type === 'arc')) o.lw = ce.lw; } if (o.type === 'text' && L === 'S-BEAM-IDEN') { o.bold = 1; o.thin = 0; } entities.push(o); rep.got[o.type] = (rep.got[o.type] || 0) + 1; rep.gl = rep.gl || {}; rep.gl[L] = (rep.gl[L] || 0) + 1; };
        // v284 (Main): a skipped item must be identifiable in the report, not just counted: the layer each one sits on
        // goes with the count (3 multileaders in this file are unreadable, and their layer is the only name they have).
        const skip = (t, why, lay) => { const s = rep.skipped[t] = rep.skipped[t] || { n: 0, why: why, lay: {} }; s.n++; if (lay) s.lay[lay] = (s.lay[lay] || 0) + 1; };
        function ent(e, M, depth) {
            if (e.inv) { rep.notes.invis = (rep.notes.invis || 0) + 1; return; }
            curE = e; curBC = M.bc || null; curIL = M.il || null;
            rep.read[e.type] = (rep.read[e.type] || 0) + 1;
            { const LK = String(e.layer || '0').toUpperCase(); rep.rl = rep.rl || {}; rep.rl[LK] = (rep.rl[LK] || 0) + 1; }
            const id = true; const T = (x, y) => M.f(num(x), num(y));
            const LL = M.L || [Math.cos(M.r || 0), Math.sin(M.r || 0), -Math.sin(M.r || 0), Math.cos(M.r || 0)];
            const TA = th => M.L ? Math.atan2(LL[1] * Math.cos(th) + LL[3] * Math.sin(th), LL[0] * Math.cos(th) + LL[2] * Math.sin(th)) : th + (M.r || 0);
            const MIR = M.L ? (LL[0] * LL[3] - LL[1] * LL[2] < 0) : false;
            const pl = (pts, closed, pw) => { if (pts.length < 2) return; add({ type: 'pline', w: pw > 0 ? pw * M.s : undefined, pts: pts.map(p => { const q = M.f(p[0], p[1]); return { e: q.e, n: q.n, z: p[2] || 0 }; }), closed: !!closed }, e.layer); };
            switch (e.type) {
                case 'LINE': { const a = T(e.startPoint.x, e.startPoint.y), b = T(e.endPoint.x, e.endPoint.y); add({ type: 'line', p1: { e: a.e, n: a.n, z: num(e.startPoint.z) }, p2: { e: b.e, n: b.n, z: num(e.endPoint.z) } }, e.layer); break; }
                case 'LWPOLYLINE': pl(bulgePts(e.vertices || [], e.flag & 1), e.flag & 1, e.pw);
                    if (e.arrow && (e.vertices || []).length > 1) { const v0 = e.vertices[0], v1 = e.vertices[1], dx = num(v1.x) - num(v0.x), dy = num(v1.y) - num(v0.y), d = Math.hypot(dx, dy); if (d > 0) { const sz = Math.min(d * 0.5, 37.5 * (M.s || 1)), ux = dx / d, uy = dy / d, bx = num(v0.x) + ux * sz, by = num(v0.y) + uy * sz, w = sz / 6, pa = T(v0.x, v0.y), pb = T(bx - uy * w, by + ux * w), pc = T(bx + uy * w, by - ux * w); add({ type: 'pline', pts: [{ e: pa.e, n: pa.n, z: 0 }, { e: pb.e, n: pb.n, z: 0 }, { e: pc.e, n: pc.n, z: 0 }], closed: true }, e.layer); } } break;
                case 'POLYLINE2D': case 'POLYLINE3D': pl((e.vertices || []).map(v => [num(v.x), num(v.y), num(v.z)]), e.flag & 1); break;
                case 'CIRCLE': { const c = T(e.center.x, e.center.y); if (id) add({ type: 'circle', center: { e: c.e, n: c.n, z: num(e.center.z) }, radius: e.radius * (M.s || 1) }, e.layer); else pl(tess(num(e.center.x), num(e.center.y), e.radius, 0, 2 * Math.PI, true).map(p => [p[0], p[1], 0]), true); break; }
                case 'ARC': { const c = T(e.center.x, e.center.y); if (id && Math.abs((M.s || 1) - 1) < 1e-9 && !(M.r || 0) && !MIR) add({ type: 'arc', center: { e: c.e, n: c.n, z: num(e.center.z) }, radius: e.radius, startAngle: -e.startAngle, endAngle: -e.endAngle, ccw: true }, e.layer); else pl(tess(num(e.center.x), num(e.center.y), e.radius, e.startAngle, e.endAngle, true).map(p => [p[0], p[1], 0]), false); break; }
                case 'POINT': { if (depth > 0 && String(e.layer || '').toUpperCase() === 'DEFPOINTS') { rep.notes.defpts = (rep.notes.defpts || 0) + 1; break; /* DIMENSION definition points are not survey points (the dimension stays drawn from its block) */ } const c = T(e.position.x, e.position.y); add({ type: 'point', id: '', e: c.e, n: c.n, z: num(e.position.z), code: '', fromFile: true }, e.layer); break; }
                case 'TEXT': { const c = T(e.startPoint.x, e.startPoint.y); add({ type: 'text', text: ACADT(String(e.text)), e: c.e, n: c.n, z: 0, h: num(e.textHeight) * M.s || 1, angle: TA(num(e.rotation)), mir: MIR || undefined, wf: e.wf > 0 && Math.abs(e.wf - 1) > 0.001 ? e.wf : undefined, ha: e.ha, va: e.va }, e.layer); break; }
                case 'RBFILL': add({ type: 'pline', pts: e.pts.map(p => { const q = M.f(p[0], p[1]); return { e: q.e, n: q.n, z: p[2] || 0 }; }), closed: true, hatch: { s: 1 } }, e.layer); rep.notes.rbcr = (rep.notes.rbcr || 0) + 1; break;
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
                        const M2 = { il: (String(e.layer || '0') !== '0' ? (lcol[String(e.layer).toUpperCase()] || null) : (M.il || null)), bc: (e.ecol != null ? hex(e.ecol) : e.eblk ? (M.bc || null) : (lcol[String(e.layer || '0').toUpperCase()] || null)), ident: false, s: M.s * Math.abs(sx), r: M.r + (e.nz < 0 ? Math.PI - rot : rot), L: (() => { const A = M.L || [Math.cos(M.r || 0), Math.sin(M.r || 0), -Math.sin(M.r || 0), Math.cos(M.r || 0)], bx = [e.nz < 0 ? -sx * cs : sx * cs, sx * sn], by = [e.nz < 0 ? sy * sn : -sy * sn, sy * cs]; return [A[0] * bx[0] + A[2] * bx[1], A[1] * bx[0] + A[3] * bx[1], A[0] * by[0] + A[2] * by[1], A[1] * by[0] + A[3] * by[1]]; })(), f: (x, y) => { const lx = (x - num(bp.x)) * sx, ly = (y - num(bp.y)) * sy; return M.f(e.nz < 0 ? ox - (lx * cs - ly * sn) : ox + lx * cs - ly * sn, oy + lx * sn + ly * cs); } };
                        (b.entities || []).forEach(be => ent(be, M2, depth + 1));
                    }
                    { const ibc = (e.ecol != null ? hex(e.ecol) : (lcol[String(e.layer || '0').toUpperCase()] || null)); (e.attribs || []).forEach(a => { if (a && a.ecol == null && a.eblk == null) a.eblk = true; ent(a, Object.assign({}, M, { bc: ibc }), depth); }); } if (depth === 0) curG = ''; rep.read.INSERT--; if (e.isDim) { rep.read.DIMENSION = (rep.read.DIMENSION || 0) + 1; rep.notes.dim = (rep.notes.dim || 0) + 1; } if (e.isTable) { rep.read.ACAD_TABLE = (rep.read.ACAD_TABLE || 0) + 1; rep.notes.table = (rep.notes.table || 0) + 1; } break;
                }
                case 'ATTDEF': case 'UNK_ATTDEF': skip('ATTDEF', 'attribute templates (AutoCAD shows only the inserted values)'); break;
                case 'HATCHOUT': { const ls = (e.loops || []).filter(lp => lp.length >= 2); if (!ls.length) { skip('HATCH', 'hatch has no readable boundary'); break; } const mp = lp => lp.map(p => { const q = M.f(p[0], p[1]); return { e: q.e, n: q.n, z: 0 }; }); let hs = null; if (e.solid) hs = { s: 1 }; else if (e.hpl && e.hpl.length) { hs = { l: e.hpl.slice(0, 4).map(r => { const a = num(r[0]) + M.r, o = M.f(num(r[1]), num(r[2])); const dx = num(r[3]), dy = num(r[4]); return { a: a, ox: o.e, oy: o.n, sp: Math.abs(-dx * Math.sin(num(r[0])) + dy * Math.cos(num(r[0]))) * M.s }; }) };  const _g = e.hpl.slice(0, 4).map(r => ((num(r[0]) * 180 / Math.PI) % 360 + 360) % 360); hs.F = e.hpl.map(r => { const o2 = M.f(num(r[1]), num(r[2])); return { a: num(r[0]) + M.r, ox: o2.e, oy: o2.n, dx: num(r[3]) * M.s, dy: num(r[4]) * M.s, d: r.slice(5).map(v => num(v) * M.s) }; }); if (e.hpl.length >= 5 && [50, 355, 100.45, 46.18].every((v, i) => Math.abs(_g[i] - v) < 0.6)) hs.k = 'conc';  } const first = ls.length; add({ type: 'pline', pts: mp(ls[0]), closed: true, hatch: hs || undefined, hl: (hs && ls.length > 1) ? ls.slice(1).map(mp) : undefined }, e.layer); for (let i = 1; i < ls.length; i++) if (!hs) add({ type: 'pline', pts: mp(ls[i]), closed: true }, e.layer); rep.notes.hatch = (rep.notes.hatch || 0) + 1; if (!hs) rep.notes.hatchNoFill = (rep.notes.hatchNoFill || 0) + 1; break; }
                case 'MESHOUT': { let n = 0; (e.faces || []).forEach(f => { const pts = f.map(i => e.vertices[i]).filter(Boolean).map(v => [num(v.x), num(v.y), num(v.z)]); if (pts.length >= 3) { pl(pts, true); n++; } }); if (!n) skip('MESH', 'mesh has no faces'); break; }
                case 'MLEADOUT': { const c = T(e.p.x, e.p.y); const t = ACADT(String(e.text || '')).replace(/\\P/g, '\n').replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').trim(); if (t) add({ type: 'text', text: t, e: c.e, n: c.n, z: 0, h: (num(e.h) || 2.5) * M.s, angle: num(e.rot) + M.r }, e.layer); (e.lines || []).forEach(ln => pl(ln.map(v => [num(v.x), num(v.y), num(v.z)]), false)); rep.notes.mleader = (rep.notes.mleader || 0) + 1; break; }
                case 'MLINEOUT': pl((e.pts || []).map(v => [num(v[0]), num(v[1]), num(v[2])]), e.closed); rep.notes.mline = (rep.notes.mline || 0) + 1; break;
                case 'TOLOUT': { const c = T(e.p[0], e.p[1]); const t = ACADT(String(e.text || '')).replace(/\{\\F[^;]*;/g, '').replace(/%%v/g, '|').replace(/[{}]/g, '').replace(/\\P|\n/g, ' '); add({ type: 'text', text: t, e: c.e, n: c.n, z: 0, h: (num(e.h) || 2.5) * M.s, angle: M.r }, e.layer); rep.notes.tol = (rep.notes.tol || 0) + 1; break; }
                default: skip(e.type, /^UNK_RBCR/.test(e.type) ? 'Autodesk Structural Detailing (rebar) custom object: its stored drawing could not be decoded in this file. It is not deleted from your original file.' : /^UNK_(XLINE|RAY)$/.test(e.type) ? 'infinite construction line, has no drawable length' : /^UNK_(REGION|3DSOLID|WIPEOUT|LIGHT|SURFACE)$/.test(e.type) ? 'solid / mask object, no 2D linework in this reader' : e.type === 'UNK_ACAD_TABLE' ? 'table could not be placed (position not available)' : e.type === 'UNK_MULTILEADER' ? 'multileader not read by this reader' : e.type === 'UNK_ARC_DIMENSION' ? 'arc dimension not read by this reader' : e.type === 'HATCH' ? 'hatch fill not supported' : e.type === 'DIMENSION' ? 'dimension objects not supported' : e.type === 'VIEWPORT' || e.type === 'WIPEOUT' ? 'not a drawing object' : 'entity type not supported', e.layer);
            }
        }
        const ID = { ident: true, s: 1, r: 0, f: (x, y) => ({ e: x, n: y }) };
        (db.entities || []).forEach(e => { try { ent(e, ID, 0); } catch (err) { skip(e.type, 'error: ' + err.message); } });
        try {
            if (_conv && _conv[0] !== 1 && window.SC_scaleEntitiesToMetres) { window.SC_scaleEntitiesToMetres(entities.slice(_before), _conv[0]); const fs_ = String(+_conv[0].toPrecision(10)); setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file was in {unit}. It was converted to metres (every number multiplied by {f}). Nothing else changed.', { unit: _conv[1], f: fs_ }), 9000); } catch (_) { } }, 1500); }
            else if (_rawUnk) setTimeout(function () { try { if (window.SC_toast) window.SC_toast(window.SC_tv('This file declares the unit {unit}, which JannahCAD cannot convert. The numbers were used exactly as stored (nothing was scaled).', { unit: _rawUnk }), 9000); } catch (_) { } }, 1500);
        } catch (_) { }
        return rep;
    }
    function fmtReport(rep, name) {
        const g = Object.keys(rep.got).map(k => rep.got[k] + ' ' + k).join(', ') || 'nothing';
        let t = 'DWG ' + name + '\nImported: ' + g + (rep.layers ? '\nLayers: ' + rep.layers : '') + (rep.pntdescOff ? '\nLayers PNTDESC and PNTATTRS (point descriptions and attributes) are hidden by default. Turn them on in Layers.' : '');
        if (rep.rl) { const ks = Object.keys(rep.rl).sort((a, b) => rep.rl[b] - rep.rl[a]), gl = rep.gl || {}; t += '\nPer layer (objects read from the file -> items drawn; one object can draw as many items, a hidden layer draws as 0 shown):'; const rbL = k => !!(rep.notes && rep.notes.rbcrObjs && /^AUTOCAD_STRUCTURAL_DETAILING/i.test(k) && !(gl[k] > 0)); ks.slice(0, 14).forEach(k => { t += '\n  ' + k.slice(0, 44) + ': ' + rep.rl[k] + ' -> ' + (gl[k] || 0) + (rbL(k) ? ' (rebar objects: drawn from their stored graphics, see below)' : ''); }); if (ks.length > 14) t += '\n  (+' + (ks.length - 14) + ' more layers)'; const lost = ks.filter(k => !(gl[k] > 0) && !rbL(k)); if (lost.length) t += '\nLayers with objects read but nothing drawn: ' + lost.slice(0, 8).map(k => k.slice(0, 30) + ' (' + rep.rl[k] + ')').join(', ') + (lost.length > 8 ? ', ...' : '') + '. Reasons are listed under Skipped or Hidden.'; }
        const nt = rep.notes || {}, nn = []; if (window.SC_dwgUnit) nn.push('Drawing units: ' + window.SC_dwgUnit + '. Distances, areas and the grid read in drawing units (no conversion), as in AutoCAD'); if (nt.dim) nn.push(nt.dim + ' dimensions drawn from their own lines and text'); if (nt.table) nn.push(nt.table + ' tables drawn (lines and text)'); if (nt.rbcrObjs) nn.push(nt.rbcrObjs + ' rebar objects (Autodesk Structural Detailing) drawn from their stored graphics: ' + nt.rbcrDrawn + ' lines, arcs, circles, fills and texts'); if (nt.rbcrBad) nn.push((nt.rbcrBad === 1 ? '1 rebar graphics record was' : nt.rbcrBad + ' rebar graphics records were') + ' damaged or unreadable and skipped'); if (nt.rbcrSkip) nn.push('rebar graphics not decoded (not drawn): ' + Object.keys(nt.rbcrSkip).map(k => nt.rbcrSkip[k] + ' ' + k).join(', ')); if (nt.invis) nn.push(nt.invis + (nt.invis === 1 ? ' item' : ' items') + ' flagged invisible in the original kept hidden (not drawn, as in AutoCAD)'); if (nt.hatchNoFill) nn.push(nt.hatchNoFill + ' hatches without readable pattern drawn as outline only'); if (nt.mleader) nn.push(nt.mleader + ' multileaders drawn as text and lines'); if (nt.mline) nn.push(nt.mline + ' multilines drawn as one line'); if (nt.tol) nn.push(nt.tol + ' tolerance frames drawn as text'); if (nt.layouts && nt.layouts.n) nn.push(nt.layouts.n + ' paper-space layouts (' + nt.layouts.items + (nt.layouts.items === 1 ? ' item' : ' items') + '' + (nt.layouts.names && nt.layouts.names.length ? ' in ' + nt.layouts.names.join(', ') : '') + ') are not imported: this app draws model space only. They are left in the file unchanged, nothing is lost.');
        if (nn.length) t += '\nDrawn with changes: ' + nn.join('; ');
        if (nt.rbcrFail) t += '\nRebar objects (Autodesk Structural Detailing) were NOT drawn: ' + nt.rbcrFail + '. They are not deleted from your original file.';
        const sk = Object.keys(rep.skipped); if (sk.length) t += '\nSkipped (NOT drawn): ' + sk.map(k => { const s = rep.skipped[k], lk = Object.keys(s.lay || {});
            return s.n + ' ' + k.replace(/^UNK_/, '') + ' (' + s.why + (lk.length ? '; on layer' + (lk.length > 1 ? 's' : '') + ' ' + lk.map(x => x + ' \u00d7' + s.lay[x]).join(', ') : '') + ')'; }).join('; ');
        return t;
    }
    // v263+1 (Main 05:05): the import report card speaks Arabic in the Arabic interface. Same lines, same order, same
    // numbers; layer names, type codes, units and the importer's own reason text stay exactly as the file gives them.
    function isAr() { return document.documentElement.getAttribute('data-sc-lang') === 'ar' || (window.SC_lang && window.SC_lang() === 'ar'); }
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
        if (nt.invis) nn.push(NAR(nt.invis) + ' عنصر معلَّم كغير مرئي في الأصل بقي مخفيًا (لم يُرسم، كما في أوتوكاد)');
        if (nt.hatchNoFill) nn.push(NAR(nt.hatchNoFill) + ' تعبئة HATCH بلا نمط مقروء رُسمت كحدود فقط');
        if (nt.mleader) nn.push(NAR(nt.mleader) + ' خط إشارة متعدد رُسم كنص وخطوط');
        if (nt.mline) nn.push(NAR(nt.mline) + ' خط متعدد MLINE رُسم كخط واحد');
        if (nt.tol) nn.push(NAR(nt.tol) + ' إطار سماحية رُسم كنص');
        if (nt.layouts && nt.layouts.n) nn.push(NAR(nt.layouts.n) + ' تخطيط ورق (paper space) فيه ' + NAR(nt.layouts.items) + ' عنصر' + (nt.layouts.names && nt.layouts.names.length ? ' في ' + nt.layouts.names.join(', ') : '') + ' غير مستورد: التطبيق يرسم النموذج (model space) فقط. وهي باقية في الملف كما هي، لم يُفقد شيء.');
        if (nn.length) t += '\nمرسوم مع تغييرات: ' + nn.join('؛ ');
        if (nt.rbcrFail) t += '\nكائنات الحديد (Autodesk Structural Detailing) لم تُرسم: ' + nt.rbcrFail + '. وهي غير محذوفة من ملفك الأصلي.';
        const sk = Object.keys(rep.skipped);
        if (sk.length) t += '\nمتخطى (لم يُرسم): ' + sk.map(k => { const s = rep.skipped[k], lk = Object.keys(s.lay || {});
            return NAR(s.n) + ' ' + k.replace(/^UNK_/, '') + ' (' + s.why + (lk.length ? '، على ' + (lk.length > 1 ? 'الطبقات ' : 'الطبقة ') + lk.map(x => x + ' ×' + s.lay[x]).join(', ') : '') + ')'; }).join('؛ ');
        return t;
    }
    // ---- v93: progress panel with stages, elapsed time, Cancel, hard timeout ----
    function progressUI(name) {
        let el = document.getElementById('scDwgProg'); if (el) el.remove();
        el = document.createElement('div'); el.id = 'scDwgProg';
        el.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        el.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(90vw,340px);color:#e6edf3;font:14px sans-serif;"><div style="font-weight:bold;margin-bottom:6px;">Opening DWG / فتح DWG</div><div style="font-size:12px;color:#8b949e;word-break:break-all;">' + name.replace(/</g, '&lt;') + '</div><div id="scDwgSt" style="margin:10px 0;">Starting</div><div style="height:6px;background:#21262d;border-radius:3px;overflow:hidden;"><div id="scDwgBar" style="height:100%;width:8%;background:#2ea043;transition:width .4s;"></div></div><pre id="scDwgRep" style="display:none;white-space:pre-wrap;font:12px sans-serif;margin:10px 0 0;max-height:40vh;overflow-y:auto;overflow-x:hidden;overflow-wrap:anywhere;word-break:break-word;"></pre><div id="scDwgDk" data-no-i18n="1" style="height:30px;line-height:30px;margin-top:8px;text-align:center;direction:rtl;font-family:Amiri,serif;font-size:17px;color:#e6c36a;white-space:nowrap;overflow:hidden;opacity:1;transition:opacity .35s;"></div><div id="scDwgEl" style="font-size:12px;color:#8b949e;margin-top:6px;"></div><button id="scDwgBtn" style="display:block;width:100%;min-height:44px;margin-top:10px;border-radius:10px;border:1px solid #30363d;background:#7ee787;color:#0b2a12;font-size:15px;font-weight:bold;">Cancel / إلغاء</button></div>';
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
            stage(msg, key) { const K = ['stage', 'load', 'parse', 'convert', 'import'], ix = K.indexOf(key); if (ix >= 0) { if (ix < maxIx) return; maxIx = ix; } const a = document.getElementById('scDwgSt'), b = document.getElementById('scDwgBar'); if (a) a.innerText = (ix >= 0 ? 'Step ' + (ix + 1) + '/5: ' : '') + msg; if (b) b.style.width = (W[key] || 10) + '%'; },
            done(kind, text, arText) { clearInterval(tick); clearInterval(dkT); { const q = document.getElementById('scDwgDk'); if (q) q.style.display = 'none'; } const a = document.getElementById('scDwgSt'), b = document.getElementById('scDwgBar'), r = document.getElementById('scDwgRep'), n = document.getElementById('scDwgBtn'), q = document.getElementById('scDwgEl');
                if (!a) return; if (q) q.innerText = Math.round((Date.now() - t0) / 1000) + ' s total'; a.innerText = kind === 'OK' ? 'Done / تم' : kind === 'CANCEL' ? 'Cancelled / تم الإلغاء' : kind === 'ZERO' ? '0 items read / لم تقرأ عناصر' : 'FAILED / فشل';
                if (b) { b.style.width = '100%'; b.style.background = kind === 'OK' ? '#2ea043' : '#b62324'; } if (r) { r.style.display = 'block'; r.innerText = text; }
                // v263+1 (Main 05:05): in the Arabic interface the card carries the Arabic report under the English one
                if (r && arText && isAr()) { let ad = document.getElementById('scDwgRepAr'); if (ad) ad.remove(); ad = document.createElement('div'); ad.id = 'scDwgRepAr'; ad.setAttribute('dir', 'rtl'); ad.setAttribute('data-no-i18n', '1'); ad.style.cssText = 'white-space:pre-wrap;font:12px/1.65 "SC Naskh","Noto Naskh Arabic",Amiri,serif;text-align:right;margin-top:10px;padding-top:8px;border-top:1px solid #30363d;max-height:38vh;overflow-y:auto;overflow-wrap:anywhere;'; ad.textContent = arText; r.insertAdjacentElement('afterend', ad); }
                if (n) { n.innerText = 'OK'; n.style.background = '#7ee787'; n.style.color = '#0b2a12'; n.onclick = () => el.remove(); } } };
        document.getElementById('scDwgBtn').onclick = () => { ui.cancelled = true; if (ui.onCancel) ui.onCancel(); };
        return ui;
    }
    function readInWorker(ab, ui, xtra) {
        return new Promise((resolve, reject) => {
            let w = null, finished = false, timer = null;
            const end = fn => v => { if (finished) return; finished = true; clearTimeout(timer); try { w && w.terminate(); } catch (_) {} fn(v); };
            const ok = end(resolve), bad = end(reject);
            ui.onCancel = () => { ui.done('CANCEL', 'You cancelled. Nothing was added.'); bad(new Error('__cancelled__')); };
            const base = new URL('vendor/libredwg/', document.baseURI).href;
            const LIMIT = 240000; // 4 minutes hard limit for the whole read
            timer = setTimeout(() => bad(new Error('timed out after ' + (LIMIT / 1000) + ' s. This phone could not finish reading this file (size ' + Math.round(ab.byteLength / 1024) + ' KB). Use AutoCAD SAVEAS DXF, or send the DXF')), LIMIT);
            try { w = new Worker(new URL('js/dwgworker.js', document.baseURI).href, { type: 'module' }); } catch (e) { return bad(new Error('this phone browser cannot run the reader in the background (' + e.message + ')')); }
            w.onmessage = ev => { const d = ev.data || {}; if (d.stage === 'done') ok(d.db); else if (d.stage === 'error') bad(new Error(d.msg)); else ui.stage(d.msg, d.stage); };
            w.onerror = ev => bad(new Error('the reader stopped: ' + (ev && ev.message || 'worker error')));
            ui.stage('Starting the reader', 'load');
            w.postMessage(Object.assign({ base: base, ab: ab }, xtra || {}), [ab]);
        });
    }
    // router used by openall.js
    window.SC_IMPV = 184;
    window.SC_routeFile = async function (file, phase) {
        const nm = file.name || '';
        let head = ''; try { head = new TextDecoder('latin1').decode(new Uint8Array(await file.slice(0, 6).arrayBuffer())); } catch (_) {}
        const isDwg = /\.dwg$/i.test(nm) || /^AC10\d\d/.test(head);
        if (phase === 'pre') {
            if (/\.(dwf|dwfx|dgn|rvt|skp|ifc|pdf|jpe?g|png|gif|webp|heic|docx?|pptx?|mp4|mov|apk)$/i.test(nm)) { window.SC_toast(window.SC_tv('Format not supported: {name}\nSupported: TXT CSV XYZ PTS PNT DAT NEZ SDR GSI DXF DWG SCAD KML GPX GeoJSON SHP(zip).', { name: nm }) + (/\.dwf/i.test(nm) ? '\n' + window.SC_t('DWF: export DXF or DWG.') : ''), 9000); return true; }
            if (/\.xlsx?$/i.test(nm)) { window.SC_toast(window.SC_tv('Excel files ({name}) are not read.\nSave the sheet as CSV (Save As > CSV UTF-8) and open that.', { name: nm }), 10000); return true; }
            return false;
        }
        if (phase === 'import' && isDwg) {
            // v259: the DWG path pushes entities straight onto the board (importDb below) and never passes through the
            // three entry points js/guard.js wraps, so the duplicate guard never armed here: a file with duplicate points
            // opened silently with them all kept and no count. Arm it before the import so the same file gives the same
            // result from every path (STAIR: 56,555 -> 56,122, 433 skipped).
            try { if (window.SC_guardArm) window.SC_guardArm(); } catch (_) {}
            const ui = progressUI(nm);
            try {
                const ab = await file.arrayBuffer();
                const db = await readInWorker(ab, ui);
                ui.stage('Adding items to the board', 'import');
                await new Promise(r => setTimeout(r, 30));
                saveHistory(); const before = entities.length; const rep = importDb(db, nm);
                /* v3266: the import pushed the entities onto the board but never created a drawing record, so File >
                   Save / Share / Save copy read store().current as null and answered "No drawing is open" while the
                   drawing was on the board. The record is created here, named after the file, so the three commands
                   act on what was imported. Nothing else in the import changes. */
                try { const _s = window.SC_dwg && SC_dwg.store && SC_dwg.store();
                      if (_s && !_s.current && window.SC_dwg && SC_dwg.saveCurrent) {
                          const _nm = (String(nm || 'Import').replace(/\.[A-Za-z0-9]+$/, '') || 'Import').slice(0, 40);
                          SC_dwg.saveCurrent(_nm);
                      } } catch (_) { }
                // v191: rebar objects (RBCR_*) draw from graphics stored inside them. Second, separate pass: if it fails the rest of the drawing is already here and the report says so.
                const rbKeys = Object.keys(rep.skipped).filter(k => /^UNK_RBCR/.test(k));
                if (rbKeys.length) {
                    try {
                        ui.stage('Reading the rebar drawing stored in the file', 'convert');
                        const rdb = await readInWorker(await file.arrayBuffer(), ui, { rbcrOnly: true });
                        if (rdb.entities && rdb.entities.length) {
                            const unitKeep = (window.SC_unitOf ? window.SC_unitOf() : window.SC_dwgUnit); // v256: the second stage has no unit of its own; keep the one the first stage read
                            const rep2 = importDb({ tables: { LAYER: db.tables.LAYER, BLOCK_RECORD: { entries: [] } }, entities: rdb.entities }, nm);
                            window.SC_dwgUnit = unitKeep;
                            rbKeys.forEach(k => { delete rep.skipped[k]; });
                            rep.notes.rbcrDrawn = Object.keys(rep2.got).reduce((n, k) => n + rep2.got[k], 0);
                            Object.keys(rep2.got).forEach(k => { rep.got[k] = (rep.got[k] || 0) + rep2.got[k]; });
                            rep.layers += rep2.layers;
                            rep.notes.rbcrObjs = rdb.meta && rdb.meta.rbcr ? rdb.meta.rbcr.proxyEntities : rbKeys.length;
                            { const rm = rdb.meta && rdb.meta.rbcr; if (rm) { if (rm.bad) rep.notes.rbcrBad = rm.bad; if (rm.skip && Object.keys(rm.skip).length) rep.notes.rbcrSkip = rm.skip; if ((rm.bad || (rm.skip && Object.keys(rm.skip).length)) && window.SC_toast) { try { SC_toast((function () {
                const _b = rm.bad || 0, _sk = Object.keys(rm.skip || {}).map(k => rm.skip[k] + ' ' + k);
                const _en = 'Some rebar graphics could not be drawn' + (_b ? ': ' + _b + (_b === 1 ? ' damaged record' : ' damaged records') : '') + (_sk.length ? (_b ? ', and not decoded: ' : ': not decoded: ') + _sk.join(', ') : '') + '. See the import report.';
                const _ar = '\u0628\u0639\u0636 \u0631\u0633\u0648\u0645\u0627\u062a \u0627\u0644\u062d\u062f\u064a\u062f \u0644\u0645 \u062a\u064f\u0631\u0633\u0645' + (_b ? ': ' + (_b === 1 ? '\u0633\u062c\u0644 \u062a\u0627\u0644\u0641 \u0648\u0627\u062d\u062f' : _b + ' \u0633\u062c\u0644\u0627\u062a \u062a\u0627\u0644\u0641\u0629') : '') + (_sk.length ? (_b ? '\u060c \u0648\u063a\u064a\u0631 \u0645\u0641\u0643\u0648\u0643: ' : ': \u063a\u064a\u0631 \u0645\u0641\u0643\u0648\u0643: ') + _sk.join('\u060c ') : '') + '. \u0631\u0627\u062c\u0639 \u062a\u0642\u0631\u064a\u0631 \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f.';
                return _en + '\n' + _ar;
              })(), 9000); } catch (_) { } } } }
                        }
                    } catch (e) { rep.notes.rbcrFail = String((e && e.message) || e); }
                }
                const added = entities.length - before;
                let note = '';
                if (added > 0) {
                    // layers that are OFF / frozen in the file would make a fully hidden drawing: show them and say so
                    const vis = entities.slice(before).filter(e => { const l = layers.get(String(e.layer || '0').toUpperCase()); return !l || l.visible !== false; }).length;
                    if (vis === 0) { entities.slice(before).forEach(e => { const l = layers.get(String(e.layer || '0').toUpperCase()); if (l) l.visible = true; }); note = '\nAll layers were OFF/frozen in the file; they were turned ON so you can see the drawing.'; }
                    try {
                        const xs = [], ys = [], P = p => { if (p && isFinite(p.e) && isFinite(p.n)) { xs.push(p.e); ys.push(p.n); } };
                        const step = Math.max(1, Math.floor((entities.length - before) / 20000));
                        for (let i = before; i < entities.length; i += step) { const e = entities[i]; P(e); P(e.p1); P(e.p2); P(e.center); if (e.pts) { P(e.pts[0]); P(e.pts[e.pts.length - 1]); } }
                        xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
                        const q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
                        if (xs.length > 50) {
                            const r = { minE: q(xs, .01), maxE: q(xs, .99), minN: q(ys, .01), maxN: q(ys, .99) };
                            const fullS = Math.max(xs[xs.length - 1] - xs[0], ys[ys.length - 1] - ys[0]), robS = Math.max(r.maxE - r.minE, r.maxN - r.minN, 1);
                            if (fullS > 3 * robS) { const m = robS * 0.08; r.minE -= m; r.maxE += m; r.minN -= m; r.maxN += m; r.until = Date.now() + 15000; window.SC_zoomClip = r; note += '\nSome items lie far from the main drawing, so the first view shows the main part. Tap Zoom All to see everything.'; }
                        }
                    } catch (_) {}
                    try { zoomExtents(); } catch (_) {} try { render(); } catch (_) {}
                }
                window.SC_dwgReport = fmtReport(rep, nm) + note;
                const seen = Object.keys(rep.read).map(k => rep.read[k] + ' ' + k).join(', ') || 'none';
                // a DWG read has no comment lines and drops no text lines; objects it cannot draw are listed under the skipped line above,
                // so these two counts are 0 here and are never taken from a previous text import
                const cmtN = 0, incN = 0;
                const arNote = note ? '\n' + String(note).split('\n').filter(Boolean).map(x => /^All layers were OFF/.test(x) ? 'كل الطبقات كانت مغلقة أو مجمدة في الملف؛ تم فتحها حتى ترى الرسم.' : /^Some items lie far/.test(x) ? 'بعض العناصر بعيدة عن الرسم الأساسي، لذلك يعرض العرض الأول الجزء الأساسي. اضغط Zoom All لرؤية كل شيء.' : x).join('\n') : '';
                const arCard = fmtReportAr(rep, nm) + arNote + '\nالعناصر المقروءة من الملف: ' + seen + '\nالعناصر المضافة إلى اللوحة: ' + NAR(added) + '\nأسطر التعليق المتخطاة: ' + NAR(cmtN) + '\nالأسطر الناقصة التي لم تُستورد: ' + NAR(incN) + (added ? '' : '\n0 عناصر: لا شيء قابل للرسم في model space (ورق فقط، أو كائنات غير مدعومة). البديل: AutoCAD SAVEAS DXF.');
                window.SC_dwgReportAr = arCard;
                ui.done(added > 0 ? 'OK' : 'ZERO', window.SC_dwgReport + '\nEntities read from file: ' + seen + '\nItems added to the board: ' + added + (added ? '' : '\n0 ITEMS: nothing drawable in model space (paper space only, or only unsupported objects). Fallback: AutoCAD SAVEAS DXF.'), arCard);
            } catch (e) { if (e && e.message === '__cancelled__') return true; ui.done('ERR', 'DWG could not be read: ' + (e && e.message || e) + '\nThe file itself was not changed.\nاحفظه كـ DXF من AutoCAD ثم افتحه هنا.'); }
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
        if (window.SC_bootUnlock) { try { window.SC_bootUnlock('qsave'); } catch (_) { } }
        /* v3332 (Main 02:48, defects 6/8): after a recovery restore the board is on screen but the store has no current
           name, so SAVE went to SAVE AS and wrote nothing to SC_Drawings (measured on v3331: 539 bytes before and after
           the Enter tap, 4 times). The restore leaves its name here, and a save right after a restore writes the board
           under it instead of opening a dialog. Every other unnamed board still goes to SAVE AS. */
        const nm = cur() || (window.SC_recRestored && window.SC_restoredName ? window.SC_restoredName : null);
        if (!nm) { window.SC_saveAs(); return; }
        window.SC_saveOK = true; window.SC_saveRefused = null;
        window.SC_saveDeferDirty = !!(window.SC_durable && window.SC_durable.commit);
        try { window.SC_dwg.saveCurrent(nm); } finally { window.SC_saveDeferDirty = false; }
        /* v3339 (Main 04:48): a save refused by the shrink guard is not a storage failure. The flag saveCurrent sets lets
           the failure branch below keep SC_dirty as it was: it used to set SC_dirty = true, so a SECOND Save tap on the
           same untouched board walked past the guard and wrote the smaller record - the loss the guard exists to stop. */
        const _shrinkRefused = (window.SC_saveRefused === 'shrink');
        /* v3133 (Main 09:24): no internal flag decides this any more - read back what was actually persisted and compare it with
           memory. The stored string is the only witness that cannot lie; the manager's in-session list is a cache. */
        let _persisted = null;
        try {
            const _o = JSON.parse(localStorage.getItem('SC_Drawings') || 'null');
            const _d = _o && _o.list && _o.list[nm];
            /* v3181 (Main 13:03): a big drawing keeps only a stub in the list - entities empty, the count in items and the
               board itself in the big store - so comparing the stub's entity array with memory always said "not in the
               list" for a heavy board that was in the list and restored from Home. The count of a big record is items. */
            _persisted = !_d ? null : (_d.big ? (typeof _d.items === 'number' ? _d.items : null) : ((_d.entities || []).length));
        } catch (_) { _persisted = null; }
        /* v3275 fix (dev 01:47): device-only now requires the recovery slot to have really taken the data - saveCurrent sets the
           flag from the two writes. With BOTH writes blocked this line still claimed the drawing was saved on the device (measured). */
        const _notInList = (_persisted !== entities.length);
        window.SC_saveDeviceOnly = _notInList && !!window.SC_saveDeviceOnly;
        if (_notInList) { window.SC_saveOK = false; if (!_shrinkRefused) window.SC_dirty = true; window.SC_notInList = true; }
        else { window.SC_notInList = false; } /* v3134: the list is confirmed, the drawing is in it again */
        try { if (window.SC_paintNotInList) window.SC_paintNotInList(); } catch (_) { }
        const pts = entities.filter(e => e.type === 'point').length;
        window.SC_lastSaved = { name: nm, at: Date.now(), items: entities.length };
        /* v3085 (Main 07:29): one language per toast. The Arabic line is written whole at the source (numbers in bdi),
           the English line is unchanged. */
        const _arS = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        const _bd = v => String(v); /* the toast renders text, not HTML - a bdi tag would print literally; the toast's own dir=auto handles the order */
        /* v3153 (Main 11:09): the line says what is true - saved in app memory, no device copy yet - and never
           opens with a failure word. Zero items reads «لا عناصر بعد» instead of «0 عنصر». */
        const _n = entities.length, _p = pts;
        /* v3155 (Main 11:25): one count rule, the same helper the delete line uses - ARN is not in this file's scope,
           which is why 3 read «3 عنصر» here. */
        const _arC = (k, kind) => window.SC_arCount ? window.SC_arCount(k, kind) : (k + (kind === 'point' ? ' نقطة' : ' عنصر'));
        /* v3183 (Main 13:44): a board of two polylines with no point entities read «عنصران (0 نقطة)» - 80 vertices and the
           line said zero points, which reads as nothing saved. The point count is printed only when the board has points;
           with none, the line carries the items alone. */
        const _cnt = _arS
            ? (_n === 0 ? 'لا عناصر بعد' : _arC(_n, 'item') + (_p > 0 ? ' (' + _arC(_p, 'point') + ')' : ''))
            : (_n === 0 ? 'no items yet' : _n + (_n === 1 ? ' item' : ' items') + (_p > 0 ? ' (' + _p + (_p === 1 ? ' point' : ' points') + ')' : ''));
        const msg = _arS
            ? ('محفوظ في ذاكرة التطبيق: ' + nm + ' — ' + _cnt + '. الساعة ' + _bd(hhmmss()) + '.')
            : ('SAVED IN THE APP: ' + nm + '\n' + _cnt + ' at ' + hhmmss());
        /* v3341 (Main 05:51, item 2): the success line said "no copy on the device yet" in the same moment the record was
           written to localStorage and to the durable store, so it claimed no saved version existed when one did. The
           sentence is removed from the success line only; the failure lines keep their own wording and nothing else changes. */
        if (window.SC_saveOK === false) {
            window.SC_lastSaved = null;
            /* v3133 (Main 09:21): the drawings-list write failed but the recovery slot took the data and restores it on the next open.
               Say exactly that: on the device only, not in the drawings list, with the failure styling. Never «محفوظ» on its own. */
            if (window.SC_saveDeviceOnly) {
                if (window.SC_toast) window.SC_toast(_arS
                    ? '\u274c \u062d\u064f\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u0641\u0642\u0637\u060c \u0648\u0644\u0645 \u064a\u064f\u062d\u0641\u0638 \u0641\u064a \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a \u2014 \u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u062c\u0647\u0627\u0632 \u0645\u0645\u062a\u0644\u0626\u0629 \u0623\u0648 \u0645\u062d\u0638\u0648\u0631\u0629'
                    : '\u26a0 SAVED ON THE DEVICE ONLY, NOT IN THE DRAWINGS LIST \u2014 device memory is full or blocked', 9000);
                try { cmdPrompt.innerText = _arS
                    ? ('\u062d\u064f\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u0641\u0642\u0637: ' + nm + ' \u2014 \u0644\u064a\u0633 \u0641\u064a \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a')
                    : ('DEVICE ONLY: ' + nm + ' \u2014 not in the drawings list'); } catch (_) {}
                /* v3136 (Main 09:21): offer the useful next action the same way the full failure does - a real file somewhere. */
                if (!window.SC_qsaveNoAsk) { try { window.SC_saveAs(); } catch (_) { } }
                return nm;
            }
            /* v3339 (Main 04:50): the toast said «ذاكرة الجهاز ممتلئة» for a save the shrink guard refused, and storage was
               not full (measured: the record was 775 bytes before and after the refusal). A refused save now names its real
               cause; the badge, the Save As dialog and the status line keep their wording, size and position. */
            const _why = _shrinkRefused
                ? (_arS ? '✖ لم يُحفظ: النسخة المحفوظة من ' + nm + ' تحتوي عناصر أكثر من اللوحة. لم تُكتب أي بيانات. استخدم Save As لحفظ اللوحة في ملف.'
                        : '✖ NOT SAVED: the saved copy of ' + nm + ' holds more items than the board. Nothing was written. Use Save As to keep the board as a file.')
                : (window.SC_saveBigOnly ? window.SC_tv('⚠ SAVED TO DEVICE BUT NOT IN RECENT LIST: {name}\nStorage list is full. Use Save As to a file to be safe.', { name: nm }) : window.SC_tv('✖ NOT SAVED: {name}\nDevice storage is full. The board is still unsaved. Use Save As to a file.', { name: nm }));
            if (window.SC_toast) window.SC_toast(_why, 9000);
            try { cmdPrompt.innerText = _arS ? ('فشل الحفظ: ' + nm + ' — لم يُحفظ. استخدم Save As لحفظ ملف.') : ('QSAVE FAILED: ' + nm + ' not saved'); } catch (_) {}
            if (!window.SC_qsaveNoAsk) { try { window.SC_saveAs(); } catch (_) {} }
            return nm;
        }
        /* v3302 (Main 20:32, defect 217): Chrome flushes localStorage to disk on a timer (measured: a write lost at 1 s
           and 3 s, kept at 6 s), so a hard kill right after SAVE lost the project while the line already said saved.
           The same record is now committed to IndexedDB and the transaction is awaited; only then is the line written.
           The words, the counts and the styling are unchanged. */
        const _ann = () => { if (window.SC_toast) window.SC_toast(msg, 5000); try { cmdPrompt.innerText = 'QSAVE: ' + nm + ' saved at ' + hhmmss(); } catch (_) {} };
        /* v3340 (Main 05:27): the success line is written only after the durable write has resolved true, which now means the
           record is in IndexedDB and its count matches the board. Before this, the line was written on resolution AND on
           rejection (then(_ann, _ann)) and the resolved value was ignored, so a write that never landed was announced as a
           save. A write that does not land now leaves SC_dirty true and says so; the words of the success line are unchanged. */
        const _failDurable = () => {
            window.SC_saveOK = false; window.SC_dirty = true; window.SC_lastSaved = null;
            try { if (window.SC_paintNotInList) window.SC_paintNotInList(); } catch (_) { }
            if (window.SC_toast) window.SC_toast(_arS
                ? '✖ لم يُحفظ: ' + nm + ' — لم تُكتب نسخة الجهاز. اللوحة ما زالت غير محفوظة.'
                : '✖ NOT SAVED: ' + nm + ' — the device copy did not land. The board is still unsaved.', 9000);
            try { cmdPrompt.innerText = _arS ? ('فشل الحفظ: ' + nm + ' — لم يُحفظ. استخدم Save As لحفظ ملف.') : ('QSAVE FAILED: ' + nm + ' not saved'); } catch (_) { }
        };
        try {
            if (window.SC_durable && window.SC_durable.commit) {
                window.SC_durable.commit(nm).then(ok => { if (ok === true) { window.SC_dirty = false; _ann(); } else { _failDurable(); } },
                                               () => _failDurable());
            } else { window.SC_dirty = false; _ann(); }
        } catch (_) { _failDurable(); }
        /* v3041 (Main 23:03): SAVE saves in place and says so - no Save As dialog. Save As stays its own command.
           The storage-full path above still offers Save As, because that is the only way to save in that case. */
        return nm;
    };
    /* v3340 (Main 05:27, route two): File > Save and the modal Save button call saveCurrent directly, so they never
       reached the durable store and announced success on the localStorage write alone - the write Chrome commits on a
       timer, which a kill at ~6 s can lose while IndexedDB still holds the older record. Both routes now go through this
       gate: the same save, then the same commit, and the dirty flag is cleared only when the commit resolves true (record
       in IndexedDB, count equal to the board). A write that does not land leaves SC_dirty true and says so. */
    window.SC_durableSave = function (nm, after) {
        const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
        window.SC_saveOK = true; window.SC_saveRefused = null;
        window.SC_saveDeferDirty = !!(window.SC_durable && window.SC_durable.commit);
        try { window.SC_dwg.saveCurrent(nm); } finally { window.SC_saveDeferDirty = false; }
        const _done = () => { try { if (after) after(); } catch (_) { } };
        if (window.SC_saveRefused === 'shrink' || window.SC_saveOK === false) { _done(); return nm; }
        if (!(window.SC_durable && window.SC_durable.commit)) { window.SC_dirty = false; _done(); return nm; }
        const _bad = () => {
            window.SC_saveOK = false; window.SC_dirty = true; window.SC_lastSaved = null;
            if (window.SC_toast) window.SC_toast(_ar
                ? '✖ لم يُحفظ: ' + nm + ' — لم تُكتب نسخة الجهاز. اللوحة ما زالت غير محفوظة.'
                : '✖ NOT SAVED: ' + nm + ' — the device copy did not land. The board is still unsaved.', 9000);
            try { cmdPrompt.innerText = _ar ? ('فشل الحفظ: ' + nm + ' — لم يُحفظ. استخدم Save As لحفظ ملف.') : ('QSAVE FAILED: ' + nm + ' not saved'); } catch (_) { }
            _done();
        };
        window.SC_durable.commit(nm).then(ok => { if (ok === true) { window.SC_dirty = false; _done(); } else { _bad(); } }, _bad);
        return nm;
    };
    window.SC_saveAs = function () {
        { const o = document.getElementById('scSaveAsDlg'); if (o) o.remove(); }
        const d = document.createElement('div'); d.id = 'scSaveAsDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        const nm = cur() || ('Site_' + new Date().toISOString().slice(0, 10));
        const opt = (v, t, sel) => '<option value="' + v + '"' + (sel ? ' selected' : '') + '>' + t + '</option>';
        const st = 'width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:15px;padding:0 10px;box-sizing:border-box;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,330px);max-height:calc(100vh - 16px);overflow-y:auto;box-sizing:border-box;color:#e6edf3;">' +
            '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">SAVE AS / حفظ باسم</div>' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">File name / اسم الملف</label><input id="scSaNm" value="' + esc(nm) + '" style="' + st + '">' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">Format / الصيغة</label><select id="scSaFm" style="' + st + '">' +
            opt('scad', 'JannahCAD project (.scad)', true) + opt('dxf', 'AutoCAD DXF (.dxf)') + opt('csv', 'Points CSV (.csv)') + '</select>' +
            '<div id="scSaDest" style="font-size:12px;color:#8b949e;margin-top:8px;line-height:1.5"></div>' +
            '<button id="scSaGo2" style="width:100%;min-height:46px;margin-top:12px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;position:sticky;bottom:54px;z-index:2;">Save / حفظ</button>' +
            '<button id="scSaNo2" style="width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;position:sticky;bottom:0;z-index:2;">Cancel / إلغاء</button></div>';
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
                try { if (window.SC_durable && window.SC_durable.commit) await window.SC_durable.commit(name); } catch (_) { }
                const payload = JSON.stringify({ app: 'SurveyCAD Pro', sys: activeCoordSys, unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter', layers: Array.from(layers), ltypes: window.SC_ltypes || {}, entities: entities, idTags: idTags }, null, entities.length > 3000 ? 0 : 2);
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
            let head = '\u2714 SAVED / \u062A\u0645 \u0627\u0644\u062D\u0641\u0638';
            if (/CANCELLED/i.test(res)) head = '\u2716 NOT SAVED (cancelled) / \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062D\u0641\u0638';
            else if (/FAILED/i.test(res)) head = '\u2716 NOT SAVED / \u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062D\u0641\u0638';
            else if (/^DOWNLOADED/i.test(res)) head += ' (download started)';
            if (window.SC_toast) window.SC_toast(head + '\n' + filename + ' (' + kb + ')\n' + res, 7000);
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
        const de = e - g.e, dn = n - g.n, d = Math.hypot(de, dn);
        const mv = (p, q) => { p.e = q.e + de; p.n = q.n + dn; };
        let txt = 'dE ' + f3(de) + '  dN ' + f3(dn) + '  D ' + f3(d);
        if (ent.type === 'point' || ent.type === 'text') { ent.e = orig.e + de; ent.n = orig.n + dn; }
        else if (ent.type === 'line' || ent.type === 'leader') {
            if (g.k === 'v') { const p = g.i === 0 ? ent.p1 : ent.p2, o = g.i === 0 ? ent.p2 : ent.p1; p.e = e; p.n = n; const L = Math.hypot(ent.p2.e - ent.p1.e, ent.p2.n - ent.p1.n); txt = 'Length ' + f3(L) + '  Az ' + (typeof formatAzimuthDMS === 'function' ? formatAzimuthDMS(ent.p2.e - ent.p1.e, ent.p2.n - ent.p1.n) : ''); }
            else { mv(ent.p1, orig.p1); mv(ent.p2, orig.p2); }
        } else if (ent.type === 'pline' || ent.type === 'rect') {
            const n2 = ent.pts.length;
            if (g.k === 'v') { ent.pts[g.i].e = e; ent.pts[g.i].n = n; const a = ent.pts[(g.i + n2 - 1) % n2], b = ent.pts[(g.i + 1) % n2]; txt = 'Seg ' + f3(Math.hypot(e - a.e, n - a.n)) + ' / ' + f3(Math.hypot(e - b.e, n - b.n)); }
            else { mv(ent.pts[g.i], orig.pts[g.i]); mv(ent.pts[(g.i + 1) % n2], orig.pts[(g.i + 1) % n2]); }
        } else if (ent.type === 'circle') {
            if (g.k === 'c') { mv(ent.center, orig.center); }
            else { ent.radius = Math.max(1e-6, Math.hypot(e - ent.center.e, n - ent.center.n)); txt = 'Radius ' + f3(ent.radius) + '  Dia ' + f3(ent.radius * 2); }
        } else if (ent.type === 'arc') {
            if (g.k === 'c') mv(ent.center, orig.center);
            else { const a = Math.atan2(-(n - ent.center.n), e - ent.center.e); if (g.k === 'sa') ent.startAngle = a; else ent.endAngle = a; txt = 'Radius ' + f3(ent.radius) + '  Angle ' + (a * 180 / Math.PI).toFixed(3) + '\u00B0'; }
        }
        return txt;
    }
    function worldAt(x, y, selfG, selfIdx) {
        let w = screenToWorld(x, y);
        const keep = entities;
        try {
            // snap to everything EXCEPT the entity being edited (AutoCAD does the same), so the grip can never snap to itself
            entities = keep.filter((_, i) => i !== selfIdx);
            window.SC_snapAperture = 24;
            const sn = findAutoSnap(x, y, true);
            window.SC_snapAperture = 0; entities = keep;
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
        p = document.createElement('button'); p.id = 'scGripCancel'; p.textContent = '\u2715 Cancel grip / \u0625\u0644\u063A\u0627\u0621';
        p.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:' + (window.SC_panelTop ? window.SC_panelTop + 80 : (window.SC_notesTop || 100) + 6) + 'px;z-index:9001;min-height:34px;padding:0 14px;border-radius:17px;border:1px solid #f85149;background:#0d1117;color:#f85149;font-weight:bold;font-size:13px;';
        p.onclick = cancel; document.body.appendChild(p);
    }
    function cancel() {
        if (drag && drag.moved) { const ent = entities.at(drag.idx); if (ent) Object.keys(ent).forEach(k => delete ent[k]), Object.assign(ent, clone(drag.orig)); }
        hot = null; drag = null; readout = ''; pill(); try { cmdPrompt.innerText = 'GRIP CANCELLED'; render(); } catch (_) {}
    }
    window.SC_cancelGrip = cancel;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && (hot || drag)) cancel(); }, true);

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
            try { cmdPrompt.innerText = 'HOT GRIP: drag it, or tap the new position'; } catch (_) {}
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
        if (!drag.moved) { saveHistory(); drag.moved = true; }
        fp = { x: t.clientX, y: t.clientY };
        const w = worldAt(t.clientX, t.clientY, drag.g, drag.idx);
        readout = apply(ent, drag.orig, drag.g, w.e, w.n) + (readoutSnap ? '  [' + readoutSnap + ']' : '');
        try { cmdPrompt.innerText = 'GRIP: ' + readout; } catch (_) {}
        render();
    }, { capture: true, passive: false });
    canvas.addEventListener('touchend', e => {
        if (!drag) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const ent = entities.at(drag.idx), d = drag; drag = null;
        if (!ent) { hot = null; pill(); return; }
        if (d.moved) { hot = null; pill(); try { cmdPrompt.innerText = 'GRIP EDIT DONE: ' + readout + '  (Undo restores)'; } catch (_) {} readout = ''; }
        else if (d.place) {
            const ct = e.changedTouches.item(0), w = worldAt(ct.clientX, ct.clientY, d.g, d.idx);
            saveHistory(); readout = apply(ent, d.orig, d.g, w.e, w.n);
            hot = null; pill(); try { cmdPrompt.innerText = 'GRIP PLACED: ' + readout + '  (Undo restores)'; } catch (_) {} readout = '';
        } else if (d.wasHot) { hot = null; pill(); try { cmdPrompt.innerText = 'GRIP CANCELLED'; } catch (_) {} }
        window.SC_skipTap = true;
        render();
    }, { capture: true, passive: false });
    canvas.addEventListener('mousemove', e => { if (activeTool !== 'select' || !selectedIndices.size) { if (hover) { hover = null; render(); } return; } const h = hit(e.clientX, e.clientY), k = h ? h.idx + ':' + h.g.k + h.g.i : null; if (k !== (hover && hover.k)) { hover = h ? { k, idx: h.idx, g: h.g } : null; render(); } });

    const base = render;
    render = function () {
        base();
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
    };
})();

// ===== js/multidwg.js =====
// SurveyCAD Pro - NEW / OPEN / DRAWINGS (AutoCAD-literal, v89).
// NEW: asks a name and the zone (units are meters only), saves the open drawing first, then starts an empty one.
// OPEN: recent drawings (newest first) plus "From device". DRAWINGS: the list of drawings open now, tap to switch, X to close one.
(function () {
    const LSO = 'sc_open_dwgs';
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const D = () => window.SC_dwg;
    const cur = () => { try { return D().store().current; } catch (_) { return null; } };
    function openList() { try { const a = JSON.parse(localStorage.getItem(LSO) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
    function putOpen(a) { try { localStorage.setItem(LSO, JSON.stringify(a)); } catch (_) {} }
    function addOpen(n) { if (!n) return; const a = openList(); if (!a.includes(n)) { a.push(n); putOpen(a); } }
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
    function overlay(id, html) {
        const o = document.getElementById(id); if (o) o.remove();
        const d = document.createElement('div'); d.id = id;
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;';
        d.innerHTML = '<div style="background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(90vw,340px);max-height:84vh;overflow:auto;color:#e6edf3;">' + html + '</div>';
        d.addEventListener('click', e => { if (e.target === d) d.remove(); });
        document.body.appendChild(d); return d;
    }
    const ARnow = () => { try { return window.SC_inLang && SC_inLang() === 'ar'; } catch (_) { return false; } };
    const BI = (en, ar) => ARnow() ? ('<span data-no-i18n style="display:block;line-height:1.25;">' + en + '</span><span data-no-i18n style="display:block;line-height:1.3;font-size:12px;color:#8b949e;">' + ar + '</span>') : en;
    const BTN = (id, t, bg) => '<button id="' + id + '" style="display:block;width:100%;min-height:46px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:' + bg + ';color:#fff;font-size:15px;">' + t + '</button>';
    const INP = 'width:100%;min-height:44px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;font-size:15px;padding:0 10px;box-sizing:border-box;';
    function uniqN(base) { const s = D().store(); let i = 1; while (s.list[base + ' ' + i]) i++; return base + ' ' + i; }
    function uniq(base) { const s = D().store(); let n = base, i = 2; while (s.list[n]) n = base + ' ' + (i++); return n; }

    // ---------- NEW ----------
    window.SC_newDrawing = function () {
        hook();
        const zones = (window.SC_zoneOptsHtml ? window.SC_zoneOptsHtml(activeCoordSys) : '');
        const d = overlay('scNewDwg', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('NEW drawing', 'رسم جديد') + '</div>' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">Name / الاسم</label><input id="scNdName" value="' + esc(uniqN('Drawing')) + '" style="' + INP + '">' +
            '<label style="display:block;font-size:12px;color:#8b949e;margin-top:10px;">Zone / النطاق</label><select id="scNdZone" style="' + INP + 'font-size:13px;text-overflow:ellipsis;">' + zones + '</select>' +
            '<div style="font-size:12px;color:#8b949e;margin-top:8px;">Units: meters. If the drawing now open has unsaved work, you are asked first: Save, Do not save, or Cancel.</div>' +
            BTN('scNdGo', 'Create / إنشاء', '#238636') + BTN('scNdNo', 'Cancel / إلغاء', '#21262d'));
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
        const rows = names.length ? names.map(n => { const e = s.list[n], c = (n === s.current) ? (entities.length) : (e.big ? e.items : (e.entities || []).length), t = e.updatedAt ? new Date(e.updatedAt).toISOString().slice(0, 16).replace('T', ' ') : ''; return '<button class="scOdRow" data-n="' + esc(n) + '" style="display:block;width:100%;text-align:left;min-height:50px;margin-top:6px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;padding:6px 10px;">' + (n === s.current ? '\u25CF ' : '') + esc(n) + '<br><span style="font-size:11px;color:#8b949e;">' + (function(){ var ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar'); if (!ar) return c + (c === 1 ? ' item' : ' items'); if (c === 0) return 'لا عناصر'; if (c === 1) return 'عنصر واحد'; if (c === 2) return 'عنصران'; if (c <= 10) return c + ' عناصر'; return c + ' عنصر'; })() + ' - ' + t + '</span></button>'; }).join('') : '<div style="color:#8b949e;margin-top:8px;">No saved drawings yet.</div>';
        const d = overlay('scOpenDwg', '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">' + BI('OPEN', 'فتح') + '</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">' + BI('Recent drawings', 'الرسومات الأخيرة') + '</div>' + rows + BTN('scOdDev', BI('From device', 'من الجهاز'), '#1f6feb') + BTN('scOdNo', BI('Cancel', 'إلغاء'), '#21262d'));
        d.querySelectorAll('.scOdRow').forEach(b => b.onclick = () => { const n = b.getAttribute('data-n'); d.remove(); if (n === cur()) { toast('Already open: ' + n, 2500); return; } if (cur() && entities.length) D().saveCurrent(cur()); D().openDrawing(n); addOpen(n); try { SC_hideHome && SC_hideHome(); } catch (_) {} toast('OPENED: ' + n + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')', 3000); });
        document.getElementById('scOdNo').onclick = () => d.remove();
        document.getElementById('scOdDev').onclick = () => { d.remove(); if (window.SC_openFile) window.SC_openFile(); };
    };
    // ---------- DRAWINGS (switch / close) ----------
    window.SC_drawingsList = function () {
        hook();
        const a = prune(), s = D().store();
        const rows = a.map(n => '<div style="display:flex;gap:6px;margin-top:6px;"><button class="scDwSw" data-n="' + esc(n) + '" style="flex:1;text-align:left;min-height:48px;border-radius:10px;border:1px solid ' + (n === s.current ? '#238636' : '#30363d') + ';background:#21262d;color:#e6edf3;font-size:14px;padding:4px 10px;">' + (n === s.current ? '\u25CF ' : '') + esc(n) + '<br><span style="font-size:11px;color:#8b949e;">' + (function (_c) { /* v3085 (Main 07:26): one language at the source - the bilingual label lost the number in Arabic. */
            const _ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
            return _ar ? (typeof ARN === 'function' ? ARN(_c, 'عنصر', 'عنصران', 'عناصر') : (_c + ' عنصر'))
                       : (_c + (_c === 1 ? ' item' : ' items')); })( (n === s.current) ? entities.length : ((s.list[n] || {}).big ? (s.list[n].items || 0) : ((s.list[n] || {}).entities || []).length)) + '</span></button><button class="scDwCl" data-n="' + esc(n) + '" style="width:48px;border-radius:10px;border:1px solid #b62324;background:#21262d;color:#f85149;font-size:18px;">\u2715</button></div>').join('');
        const d = overlay('scDwList', (function(){/* v3260 (بند 352): the Arabic UI showed the English line above the Arabic one; here it is Arabic only. */
            if (!ARnow()) return '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">DRAWINGS (' + a.length + ')</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">Tap to switch. \u2715 saves and closes that drawing.</div>';
            return '<div style="font-size:16px;font-weight:bold;color:#58a6ff;">\u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062A (' + a.length + ')</div><div style="font-size:12px;color:#8b949e;margin-top:6px;">\u0627\u0636\u063A\u0637 \u0644\u0644\u062A\u0628\u062F\u064A\u0644. \u2715 \u064A\u062D\u0641\u0638 \u0648\u064A\u063A\u0644\u0642 \u0627\u0644\u0631\u0633\u0645.</div>'; })() + (rows || '<div style="color:#8b949e;margin-top:8px;">None open.</div>') + BTN('scDwNew', BI('New', 'جديد'), '#238636') + BTN('scDwOpen', BI('Open', 'فتح'), '#1f6feb') + BTN('scDwX', BI('Close list', 'إغلاق'), '#21262d'));
        d.querySelectorAll('.scDwSw').forEach(b => b.onclick = () => { const n = b.getAttribute('data-n'); d.remove(); if (n === cur()) return; D().openDrawing(n); toast('SWITCHED to ' + n + ' (' + entities.length + (entities.length === 1 ? ' item' : ' items') + ')', 3000); });
        /* v3148 (Main 10:49): the open list repaints from live state on every mutation, so the count moves on the change. */
        window.SC_dwListRepaint = function () { try { if (document.getElementById('scDwList')) window.SC_drawingsList(); } catch (_) { } };
        d.querySelectorAll('.scDwCl').forEach(b => b.onclick = () => {
            const n = b.getAttribute('data-n'), isCur = n === cur();
            /* v3266 (بند 14): the ✕ asks before it closes the open drawing - Save / Close without saving / Cancel -
               and never saves on its own. Other rows close directly; only the open drawing can lose work. */
            if (isCur && window.SC_askSave && !window.__scCloseOk) {
                window.__scCloseOk = 1;
                const self = b;
                window.SC_askSave(() => { try { self.onclick(); } finally { window.__scCloseOk = 0; } },
                                  () => { window.__scCloseOk = 0; });
                return;
            }
            
            putOpen(openList().filter(x => x !== n));
            const rest = openList().filter(x => D().store().list[x]);
            d.remove();
            if (isCur) { if (rest.length) { D().openDrawing(rest[rest.length - 1]); toast('CLOSED ' + n + ' (saved). Now: ' + rest[rest.length - 1], 3500); } else { const s2 = D().store(); s2.current = null; D().saveStore(s2); entities = []; idTags = []; selectedIndices.clear(); try { render(); } catch (_) {} try { SC_showHome && SC_showHome(); } catch (_) {} } }
            else toast('CLOSED ' + n + ' (it stays saved in Open > recent)', 3500);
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
    window.SC_renderNow = function () { pending = false; inside = true; try { return base.apply(this, arguments); } finally { inside = false; } };
    const wrapped = function () {
        if (inside || !(typeof entities !== 'undefined' && entities.length > 3000)) return base.apply(this, arguments);
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => { if (!pending) return; pending = false; inside = true; try { base(); } catch (e) { console.error(e); } finally { inside = false; } });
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
  // data-i - the Home button (class sc-dk-home) read "🏠 Home" in English and "🏠 Home الرئيسية" in Arabic, so a layout saved in one
  // language was not found in the other. The key is now the element's own class for a dock button, never its label; a dock button
  // still keyed the old way is still found (see savedFor).
  const K = el => el.id || (el.classList.contains('sc-dk') ? (el.dataset.i != null ? 'dk' + el.dataset.i : 'dk:' + el.className.toString().replace(/\s+/g, '.')) : (el.className.toString().replace(/\s+/g, '.') + ':' + (el.innerText || '').trim().slice(0, 12)));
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
    const s = el.style;
    if (el.classList.contains('sc-dk')) { s.setProperty('flex-direction', 'column', 'important'); s.setProperty('align-items', 'center', 'important'); s.setProperty('justify-content', 'center', 'important'); s.setProperty('background', '#161b22', 'important'); s.setProperty('border', '1px solid #30363d', 'important'); s.setProperty('border-radius', '8px', 'important'); }
    /* v3227 (Main 20:15): left, top and width of the seven top tabs belong to spreadTop in b5.js alone. A button it has
       stamped scTopOwned keeps those three numbers; position, height and the touch floor below still apply to it.
       This is the second writer: with the owner only declared (v3222/v3226) this pass still wrote left = tx(i) + 2 and the
       row flipped between 0/53/105/158/210/315 and 2/67/116/165/214/312. */
    const _own = !!(el.dataset && el.dataset.scTopOwned === '1');
    s.setProperty('position', 'fixed', 'important');
    if (!_own) {
        s.setProperty('left', Math.round(x) + 'px', 'important');
        /* v3274 (Main 23:22): the tool row sits at y=82, which is inside the tabs row (it ends at 103). The offset is read
           here, at write time, because at DOMContentLoaded the tabs row has no height yet. Only that one row moves. */
        var _ty = Math.round(y);
        /* v3274 (Main 23:33): the tool row is written from the layout's own number (82 at 360) while the tabs row above it
           grows to 103 in classic mode, so the tools landed inside the tabs. The shift is read from the tabs row's real
           bottom at write time, for the tool-row buttons only, so the row can never sit inside the tabs whatever the
           tabs row's height turns out to be. */
        try {
            var _TR = { tbFit: 1, tbUndo: 1, tbRedo: 1, tbRedraw: 1, scOrthoPill: 1, scQtTog: 1 };
            if (el.id && _TR[el.id]) {
                var _r2 = document.querySelector('.ribbon-row2');
                if (_r2 && getComputedStyle(_r2).display !== 'none') {
                    var _rb = _r2.getBoundingClientRect();
                    if (_rb.height > 0 && _ty < _rb.bottom + 3) _ty = Math.round(_rb.bottom + 3);
                }
            }
        } catch (_) { }
        s.setProperty('top', _ty + 'px', 'important');
    }
    s.setProperty('right', 'auto', 'important'); s.setProperty('bottom', 'auto', 'important');
    if (!_own) s.setProperty('width', '44px', 'important'); /* v3265 (Main 19:09): one square size for every icon button */
    // v266 (Main 08:10): a finger target is never under 44 px high - ID POINT and DIST were laid out at 41
    // v287 (Main 04:46): the touch floor applies to every fixed button here, not only the fab ones. On a short screen
    // the right column computes 42 px; height stays the layout's number and min-height keeps the finger target at 44
    // (min-height beats height, so the box grows 2 px into the 3 px gap - no overlap, no clipping).
    /* v3231 (Main 23:01 item 2): the four zoom buttons are 40x40 and were flipping to 40x44 because this floor lifted their
       min-height to 44 while the icon-size pass writes 40. The floor does not apply to them: they keep the layout's own
       height, so 40x40 has one writer and one size. Every other button keeps the 44 px finger floor. */
    const _zoom = false; /* v3265 (Main 19:09): the four zoom buttons are no exception any more - every icon button is 44x44 */
    const _h = Math.round(h), _minh = _zoom ? _h : ((innerWidth <= 260) ? _h : Math.max(44, _h)); // v308 (Main 13:33): at 240 wide on a short screen the 44 floor made neighbours overlap; there the box keeps the layout's own height. 320/360/412 unchanged
    /* v3234 (Main 23:19 item 1): the four zoom buttons have ONE size owner - enforce() in b5.js writes their 40x40.
       This pass wrote height 44 / min-height 44 on them, which is the 40x40 <-> 40x44 flip. It no longer writes their
       height or min-height; width 40 stays (same number enforce writes). */
    { s.setProperty('height', '44px', 'important'); s.setProperty('min-height', '44px', 'important'); }
    s.setProperty('min-width', '0', 'important');
    s.setProperty('margin', '0', 'important'); s.setProperty('z-index', '75', 'important'); s.setProperty('display', 'flex', 'important');
  }
  /* v3230 (Main 20:31): the seven top tabs have ONE writer of left, top and width - spreadTop in b5.js. This is not a flag
     and not a filter any more: the top-row pass below never calls put(), it calls putBox(), which has no x, y or w to write.
     So there is no code path here that can write those three numbers on a top tab, in any session and in any order. */
  function putBox(el) {
    if (!el) return;
    const s = el.style;
    if (el.classList.contains('sc-dk')) { s.setProperty('flex-direction', 'column', 'important'); s.setProperty('align-items', 'center', 'important'); s.setProperty('justify-content', 'center', 'important'); s.setProperty('background', '#161b22', 'important'); s.setProperty('border', '1px solid #30363d', 'important'); s.setProperty('border-radius', '8px', 'important'); }
    s.setProperty('position', 'fixed', 'important');
    s.setProperty('right', 'auto', 'important'); s.setProperty('bottom', 'auto', 'important');
    const _minh = (innerWidth <= 260) ? 44 : 44;
    s.setProperty('height', '44px', 'important'); s.setProperty('min-height', _minh + 'px', 'important'); s.setProperty('min-width', '0', 'important');
    s.setProperty('margin', '0', 'important'); s.setProperty('z-index', '75', 'important'); s.setProperty('display', 'flex', 'important');
  }
  { const st = document.createElement('style'); st.textContent = '#scrPrec{display:none !important}' + (localStorage.getItem('sc_sketch') === '0' ? '' : '@media (orientation:portrait){body.sc-dock #scStrip{top:calc(126px + var(--sc-dy, 0px)) !important;bottom:auto !important;left:0 !important;right:66px !important;width:auto !important;height:auto !important;max-height:calc(100vh - 142px - var(--sc-dy, 0px)) !important;flex-direction:row !important;flex-wrap:wrap !important;align-content:flex-start !important;overflow-y:auto !important;overflow-x:hidden !important;padding:8px !important}body.sc-dock #scStrip .sc-st{flex:1 1 calc(50% - 6px) !important;max-width:calc(50% - 3px) !important;min-width:0 !important}#scDock .sc-dk-lb{font-size:9px !important;line-height:1.05 !important}}'); document.head.appendChild(st); try { const st2 = document.createElement('style'); st2.textContent = '@media (orientation:portrait) and (max-height:660px){body.sc-dock #scStrip{right:116px !important}}'; document.head.appendChild(st2); } catch (e) {} } // Precision now lives in Edit
  function apply() {
    // v255: this layout is portrait-only. Elements it styles keep their original inline style (saved once, before the first portrait apply) and get it back when the phone is turned to landscape, so the landscape layout is the same as a fresh landscape start (no tool buttons left below the screen).
    const SK = '#scDock .sc-dk,.fab-container .fab-btn,.fab-container,#tbSelect,#tbPan,#tbFit,#tbUndo,#tbRedo,#tbRedraw,#scFabGps,#scZoneChip,#coordDisplay,#snapStatus,.top-ribbon,.ribbon-row3';
    if (innerWidth > innerHeight) {
      try { document.querySelectorAll('[data-sc-sk-o]').forEach(el => { const o = el.dataset.scSkO; if (o) el.setAttribute('style', o); else el.removeAttribute('style'); delete el.dataset.scSkO; }); if (window.SC_landscapeFit) setTimeout(window.SC_landscapeFit, 50); } catch (e) {}
      return;
    }
    if (document.getElementById('scSetPage')) return;
    if (localStorage.getItem('sc_sketch') === '0') return;
    try { document.querySelectorAll(SK).forEach(el => { if (el.dataset.scSkO === undefined) el.dataset.scSkO = el.getAttribute('style') || ''; }); } catch (e) {}
    const W = innerWidth, H = Math.floor((window.visualViewport && window.visualViewport.height) || innerHeight), sv = saved();
    // v274 (Main 13:45): under 325 px the 7 top tabs wrap to two rows (4 + 3), each at least 44 wide; everything below moves down by DY. At 325+ DY is 0 and nothing changes.
    const WRAP = W < 325, RY = 48 + (WRAP ? 48 : 0), DY = (WRAP ? 48 : 0) + 12; window.SC_dy = DY; try { document.documentElement.style.setProperty('--sc-dy', DY + 'px'); } catch (e) {}
    const P = (el, x, y, w, h) => { if (el && !savedFor(sv, el)) put(el, x, y, w, h); };
    /* v3226 (Main 20:05): the Home tab was laid out 47 px high while the six beside it are 44 - measured 45x47 on the
       phone frame. Every top-row button is 44 high now, Home included. Only that number changed. */
    // top row (sketch 1:34): HOME, DATA, AREA, COGO, POINTS, LAYERS, FIELD
    const cw = Math.floor(W / 7); let hw = cw + 14, ow = Math.floor((W - hw) / 6), tGap = 4, tCompact = false;
    // v273 (Main 09:21): every top-row button is at least 44 px wide. When the proportional cells are narrower than that,
    // the row tightens to 1 px gaps and every cell (HOME too) becomes 44 px wide instead of 39.
    if (ow - 4 < 44) { const cell = Math.floor((W - 8) / 7); if (cell >= 44) { ow = cell; hw = Math.max(44, W - 6 * ow); tGap = 1; tCompact = true; } } // v273: HOME keeps the leftover width so its label never wraps (44 px wide cut "Home" into "Hom e")
    const tx = i => tCompact ? 1 + i * (ow + tGap) : (i === 0 ? 0 : hw + (i - 1) * ow), twd = i => (tCompact ? ow : (i === 0 ? hw : ow)) - (tCompact ? 0 : 4), top = [q.home(), q.dk(8), q.dk(11), q.dk(5), q.dk(3), q.dk(10), q.dk(7)];
    top.forEach((el, i) => { const x = tx(i); /* v3230: no geometry here at all - putBox only. spreadTop owns left/top/width. */ putBox(el); if (el && !sv[K(el)]) { const s = el.style, home = i === 0; s.setProperty('background', home ? '#d9a521' : '#2b3340', 'important'); s.setProperty('border', home ? '1px solid #ffd45c' : '1px solid #46505f', 'important'); s.setProperty('border-radius', '6px', 'important'); if (home) { s.setProperty('color', '#10141a', 'important'); s.setProperty('font-weight', '700', 'important'); s.setProperty('box-shadow', '0 0 8px rgba(255,200,60,.45)', 'important'); el.querySelectorAll('*').forEach(c => { c.style.setProperty('color', '#10141a', 'important'); c.style.setProperty('fill', '#10141a', 'important'); c.style.setProperty('stroke', '#10141a', 'important'); }); } } });
    window.SC_panelTop = 126 + DY + Math.round(0.05 * H); // floating selection panel / chips start below the toolbar rows
    window.SC_notesX = W - 6; // GRID / ZOOM notes: far right of row 3
    // row 2 (y 48-80): Z35N chip centred in its own cell under HOME, E/N/Z readout in the middle cells, SNAP ON/OFF centred in its cell under FIELD
    const fx = (el, x, y, w, h, extra) => { if (!el) return; const s = el.style; [['position', 'fixed'], ['left', Math.round(x) + 'px'], ['top', y + 'px'], ['width', Math.round(w) + 'px'], ['height', h + 'px'], ['right', 'auto'], ['margin', '0'], ['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'], ['text-align', 'center'], ['white-space', 'nowrap'], ['padding', '0'], ['z-index', '30']].concat(extra || []).forEach(a => s.setProperty(a[0], a[1], 'important')); };
    { const rb = document.querySelector('.top-ribbon'), r3 = document.querySelector('.ribbon-row3'); if (rb) { rb.style.setProperty('height', '32px', 'important'); rb.style.setProperty('min-height', '32px', 'important'); } if (r3) r3.style.setProperty('height', '31px', 'important'); }
    fx(document.getElementById('scZoneChip'), 6, RY + 6, 44, 32, [['font-size', '10px'], ['color', '#ff4d4d'], ['font-weight', 'bold']]);
    fx(document.getElementById('coordDisplay'), 50, RY + 6, W - 50 - 68, 32, /* v3129 (Main 08:54): the 44-high readout box ran to y 86 and the tools row starts at 82, so ten buttons were clipped by 4px. Same centre, same text place, box now 32 high like the zone chip and the SNAP readout. */ [ ['letter-spacing', '-0.2px'], ['overflow', 'visible'], ['text-overflow', 'clip'], ['padding', '0']]); // v274: the readout's padding is SC_fitCoord's alone (one reserve, never flipped)
    { const _cd = document.getElementById('coordDisplay'); if (_cd) _cd.style.setProperty('padding', '0 ' + (_cd.clientWidth <= 300 ? 4 : 36) + 'px 0 0', 'important'); }
    try { if (window.SC_fitCoord) window.SC_fitCoord(); } catch (e) {} // v274: the readout size is decided by SC_fitCoord (core.js): largest size that fits, never below 8px
    fx(document.getElementById('snapStatus'), W - 68, RY + 6, 64, 32, [['font-size', '9.5px'], ['color', ((typeof snapConfig !== 'undefined' && snapConfig.enabled === false) ? '#ff4d4d' : '#3fb950')], ['overflow', 'visible'], ['text-overflow', 'clip'], ['letter-spacing', '0'], ['justify-content', 'center'], ['padding-right', '0']]); /* v3017: the colour carries the state (green on, red off) */
    // row 3: UNDO REDO REDRAW under DATA/AREA/COGO, SNAP under LAYERS, GPS ON/OFF under FIELD
    const R3 = 82, h3 = 38;
    /* v3217 (Main 17:42): this pass is the OWNER of row 3, so it writes the spread itself: the six items that are in the
       row sit on one top edge (82), with equal gaps, and the last one ends exactly at the right edge. No new writer was
       added - the numbers changed here, in the pass that already owns the row. ORTHO is placed here too, with its own
       31x31 box: put() applies the 44 px finger floor and would lose the size he set. */
    { const _off3 = (typeof SC_classicOff === 'function') ? SC_classicOff() : 0; /* v3274: Classic keeps the tabs row clear */
      const _r3 = [q.id('tbFit'), q.id('tbUndo'), q.id('tbRedo'), q.id('tbRedraw'), q.dk(4), q.id('scOrthoPill')];
      /* v3274 (Main 23:43): ORTHO was 31x31 and ended exactly on the right edge, so its label was cut at 360. It is
         44x44 like the rest of the row now, and the row keeps an 8 px right margin so nothing touches the edge. */
      const _w3 = [40, 40, 40, 40, 45, 44];
      const _tw = _w3.reduce((a, b) => a + b, 0);
      const _gp = _r3.length > 1 ? (W - 8 - _tw) / (_r3.length - 1) : 0;
      let _x = 0;
      _r3.forEach((el, i) => {
        const _l = Math.round(_x); _x += _w3[i] + _gp;
        if (!el || savedFor(sv, el)) return;
        if (i === 5) {
          const o = el.style;
          o.setProperty('position', 'fixed', 'important');
          o.setProperty('left', _l + 'px', 'important'); o.setProperty('top', (82 + ((typeof SC_classicOff === 'function') ? SC_classicOff() : 0)) + 'px', 'important');
          o.setProperty('right', 'auto', 'important'); o.setProperty('bottom', 'auto', 'important');
          o.setProperty('width', '44px', 'important'); o.setProperty('height', '44px', 'important');
          o.setProperty('min-width', '44px', 'important'); o.setProperty('max-width', '44px', 'important');
          o.setProperty('min-height', '44px', 'important'); o.setProperty('max-height', '44px', 'important');
          /* v3291 (defect fix): this wrote el.textContent = 'متعامد' / 'ORTHO' straight onto the button, which deleted the
             <span> the label lives in (and the <small> line under it) on every pass. The pill's label owner is the pill
             itself (b1.js pill(), which also carries the ON word and the bilingual attribute), so the label appeared and
             vanished on alternate passes: in English the span was missing at open and after the first two touches. The
             text is not written here any more; position and size above are unchanged. */
          o.setProperty('z-index', '75', 'important'); o.setProperty('transform', 'none', 'important');
          return;
        }
        P(el, _l, 82 + ((typeof SC_classicOff === 'function') ? SC_classicOff() : 0), _w3[i], 44);
      });
    }
    // left column: ZOOM ALL under the zone chip, precision below it

    // right column, bottom: PAN, DRAW, EDIT, MEAS, DIST, ID, GPS folder
    const RW = 50, RX = W - RW, bh = 41, G = 3, by = H - 7 * (bh + G) - 14 - Math.round(0.2 * 7 * (bh + G));
    // Select added above Pan: 8 buttons, same bottom edge; shrink only if the screen is short
    const bot = H - 84, bh8 = Math.min(44, Math.floor((bot - 130 - DY) / 8) - G), by8 = bot - 8 * (bh8 + G) + G; // v273 (Main 09:21): 41 -> 44 where 8 x 44 still fits; on short screens the 41 px button keeps a 44 px touch area (theme.css v273)
    /* v3130 (Main 09:00): this array placed DIST at [310,598] and the GPS folder at [310,692] - the dock layout's locked values are
       [310,552] and [2.5,539] - so every render wrote them away and the dock layout wrote them back, which is the out-and-back
       flick on every press. Those two are placed by the dock layout and colStyle now, so they are out of this pass. */
    /* v3218 (Main 17:49): the right column's five (Measure, Select, Pan, Draw, Edit) belong to the column pass in b5.js.
       This line wrote Select back to the bottom-anchored by8 = 363 after every click, which is the flick 211 <-> 363. */
    const _colOwned = el => !!(window.SC_colOwned && el && (el.id === 'tbSelect' || el.id === 'tbPan' || (el.classList && el.classList.contains('sc-dk') && /Measure|Draw|Edit|قياس|رسم|تعديل/.test(el.innerText || ''))));
    [q.id('tbSelect'), q.id('tbPan'), q.dk(0), q.dk(1), null, null, q.fab('ID POINT'), null].forEach((el, i) => { if (_colOwned(el)) return; P(el, RX, by8 + i * (bh8 + G), RW, bh8); });
    try { if (window.SC_notesX && typeof render === 'function' && !window._scSkR) { window._scSkR = 1; render(); } } catch (e) {}    try { if (window.SC_fitText) setTimeout(window.SC_fitText, 80); } catch (e) {} // v193: fit labels after the layout is (re)applied
  }
  // GPS folder (bottom of the right column): "GPS Options", its colour follows the GPS state like the GPS button (off grey / waiting amber / fix green)
  setInterval(() => {
    const rest = typeof activeTool !== 'undefined' && activeTool === 'select', tp = document.getElementById('tbPan'), ts = document.getElementById('tbSelect');
    if (tp) tp.classList.toggle('on', (rest && window.SC_dragMode === 'pan') || !!window.SC_panOn);
    if (ts) ts.classList.toggle('on', rest && window.SC_dragMode === 'window' && !window.SC_panOn);
  }, 250);
  setInterval(() => {
    const el = q.dk(6); if (!el) return;
    const on = typeof gpsWatchId !== 'undefined' && gpsWatchId !== null, fix = on && typeof liveGpsPos !== 'undefined' && !!liveGpsPos;
    const col = !on ? '#6e7681' : (fix ? '#3fb950' : '#d29922');
    el.style.setProperty('border-color', col, 'important'); el.style.setProperty('box-shadow', on ? 'inset 0 -3px 0 ' + col : 'none', 'important');
    const lb = el.querySelector('.sc-dk-lb'); const ar = document.documentElement.getAttribute('data-sc-lang') === 'ar';
    /* v3132 (Main 09:11): this pass is the single source of the dock GPS label. It is the only pass that knows the GPS state,
       so it writes the whole label: GPS when off, the state word when on, in the UI language, and 'GPS' stays latin because it
       is a term. The bilingual ::after line is removed for this one button - the Arabic lives in the text now, not under it. */
    const txt = !on ? 'GPS' : (fix ? (ar ? 'ثابت' : 'FIX') : (ar ? 'انتظار' : 'WAIT')); /* v3122 (Main 08:16): state word only, same 10 px as every dock label */ /* v3120 (Main 08:08): visible label shortened - "GPS Options" wrapped to two lines in the 45 px box; size, position, font and command are unchanged */
    if (lb && lb.textContent !== txt) lb.textContent = txt;
    if (lb && lb.hasAttribute('data-ar')) lb.removeAttribute('data-ar');
    if (lb && lb.style.fontSize === '0px') { lb.style.removeProperty('font-size'); lb.style.removeProperty('line-height'); }
  }, 700);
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
        const c = get(), d = document.createElement('div'); d.id = 'scLblDlg';
        d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10040;background:rgba(0,0,0,.7);display:flex;overflow-y:auto;-webkit-overflow-scrolling:touch;';
        const row = (id, t, on) => '<label style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:15px;"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;"> ' + t + '</label>';
        const crow = (id, cid, t, on, col) => '<div style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:15px;"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;"><span style="flex:1">' + t + '</span><input type="color" id="' + cid + '" value="' + col + '" style="width:44px;height:36px;border:0;background:none;"></div>';
        d.innerHTML = '<div style="margin:auto;background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;width:min(88vw,320px);color:#e6edf3;"><div style="font-size:16px;font-weight:bold;color:#58a6ff;">حقول اسم النقطة / Point label fields</div>' +
            crow('scLc', 'scCc', 'Line 1: Code / الكود', c.code, c.cc) + crow('scLn', 'scCn', 'Line 2: Name / الاسم', c.name, c.cn) + crow('scLz', 'scCz', 'Line 3: Elevation Z / المنسوب', c.z, c.cz) +
            '<div style="max-height:calc(100vh - 330px);min-height:60px;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-top:4px;">' +
            sl('scLp', 'Size / الحجم (px, Fixed Pixels)', 5, 60, 1, c.px, 'px') +
            sl('scLhm', 'Height / الارتفاع (m, Auto-Scale)', 0.01, 10, 0.01, c.wh, 'm') +
            '<select id="scLwh" style="width:100%;min-height:36px;border-radius:8px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;font-size:14px;margin-top:4px;"><option value="">Quick heights...</option>' + [0.01,0.02,0.05,0.1,0.15,0.2,0.3,0.5,1,2,3,5,10].map(v => '<option value="' + v + '">' + v + ' m</option>').join('') + '</select>' +
            sl('scLls', 'Line spacing / المسافة بين السطور', 0.8, 3, 0.05, c.ls, '') +
            sl('scLox', 'Offset X from point (px) / إزاحة س من النقطة (px)', -60, 60, 1, c.ox, 'px') +
            sl('scLoy', 'Offset Y from point (px) / إزاحة ص من النقطة (px)', -60, 60, 1, c.oy, 'px') +
            row('scLb', 'Bold text / \u0646\u0635 \u0639\u0631\u064a\u0636', c.bold) + '</div>' +
            '<button id="scLcx" style="width:100%;min-height:42px;margin-top:8px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;font-size:14px;">Cancel / إلغاء</button><button id="scLok" style="width:100%;min-height:46px;margin-top:10px;border-radius:10px;border:0;background:#238636;color:#fff;font-size:15px;font-weight:bold;">OK</button></div>';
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
    const UL = () => ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm';
    const f = v => { const s = (+v).toFixed(typeof PRECISION === 'number' ? PRECISION : 3); return (s.charCodeAt(0) === 45 && +s === 0) ? s.slice(1) : s; }; // a tiny negative shows 0.000, never -0.000
    function pill() { const p = document.getElementById('scTmpClear'); if (p) p.remove(); } // v118: the CLEAR pill is removed. Readouts clear with Redraw (AutoCAD REDRAW removes blips), Esc, or when the next ID/DIST starts.
    function clear() { marks.length = 0; pill(); try { render(); } catch (_) {} try { cmdPrompt.innerText = 'READOUT CLEARED'; } catch (_) {} }
    window.SC_clearReadouts = clear;
    /* v3263 (Main 17:24): a DIST readout used to stay on the board after the user deleted the measured item, pressed
       Undo, or started another command; only a reload cleared it. This silent clearer is called from those three places
       and leaves the bar text alone. SC_clearReadouts above is unchanged. */
    window.SC_clearMarks = function () { try { if (marks.length) { marks.length = 0; render(); } } catch (_) { } };
    
    
    function box(txt, x, y, col) {
        ctx.save(); ctx.font = 'bold 12px ' + (window.SC_fontFamily || 'Arial'); ctx.direction = 'ltr'; ctx.textAlign = 'left';
        const lines = String(txt).split('\n'), w = Math.max.apply(null, lines.map(l => ctx.measureText(l).width)) + 10, h = lines.length * 15 + 6;
        let bx = Math.min(Math.max(4, x + 10), width - w - 4), by = Math.min(Math.max(4, y - h - 6), height - h - 4);
        ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(Math.min(Math.max(x, bx), bx + w), Math.min(Math.max(y, by), by + h)); ctx.stroke();
        ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(13,17,23,.95)'; lines.forEach((l, i) => ctx.strokeText(l, bx + 5, by + 15 + i * 15));
        ctx.fillStyle = '#e6edf3'; lines.forEach((l, i) => ctx.fillText(l, bx + 5, by + 15 + i * 15)); ctx.restore();
    }
    function draw() {
        marks.forEach(m => {
            const a = worldToScreen(m.a.e, m.a.n);
            // hide threshold: overlays keep a fixed screen size and simply disappear when zoomed out too far (DIST: line shorter than 30 px; ID: zoomed out 8x from the pick)
            const off = q => q.x < -20 || q.y < -20 || q.x > width + 20 || q.y > height + 20;
            if (m.b) { const bb = worldToScreen(m.b.e, m.b.n); if (Math.hypot(bb.x - a.x, bb.y - a.y) < 30 || (off(a) && off(bb))) return; } else if (off(a)) return;
            ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5;
            const cross = (s) => { ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, 7); ctx.moveTo(s.x - 10, s.y); ctx.lineTo(s.x + 10, s.y); ctx.moveTo(s.x, s.y - 10); ctx.lineTo(s.x, s.y + 10); ctx.stroke(); };
            cross(a);
            if (m.b) { const b = worldToScreen(m.b.e, m.b.n); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); cross(b);
                { const th = Math.atan2(b.y - a.y, b.x - a.x), L = Math.hypot(b.x - a.x, b.y - a.y), k = Math.min(12, L / 3); ctx.fillStyle = '#00e5ff'; [[a, th], [b, th + Math.PI]].forEach(q => { ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); ctx.lineTo(q[0].x + k * Math.cos(q[1] + 0.35), q[0].y + k * Math.sin(q[1] + 0.35)); ctx.lineTo(q[0].x + k * Math.cos(q[1] - 0.35), q[0].y + k * Math.sin(q[1] - 0.35)); ctx.closePath(); ctx.fill(); }); }
                let ang = Math.atan2(b.y - a.y, b.x - a.x); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
                ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2); ctx.rotate(ang); ctx.font = 'bold 13px ' + (window.SC_fontFamily || 'Arial'); ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.fillStyle = '#00e5ff'; ctx.fillText(m.dist, 0, -5); }
            else box(m.text, a.x, a.y, '#00e5ff');
            ctx.restore();
        });
    }
    function drawIdMarkers() {
        let any = false; const E = entities;
        for (let i = 0; i < E.length; i++) { const e = E[i]; if (!e.idLabel) continue; const q = worldToScreen(e.e, e.n); if (q.x < -20 || q.y < -20 || q.x > width + 20 || q.y > height + 20) continue;
            if (!any) { ctx.save(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2; any = true; }
            ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 7); ctx.moveTo(q.x - 12, q.y); ctx.lineTo(q.x + 12, q.y); ctx.moveTo(q.x, q.y - 12); ctx.lineTo(q.x, q.y + 12); ctx.stroke(); }
        if (any) ctx.restore();
    }
    const o = window.render; window.render = function () { const r = o.apply(this, arguments); try { if (marks.length) draw(); drawIdMarkers(); } catch (_) {} return r; };
    window.SC_idPick = function (pt, snap) {
        let z = snap && typeof snap.z === 'number' && isFinite(snap.z) ? snap.z : (typeof pt.z === 'number' && isFinite(pt.z) ? pt.z : undefined);
        // v262 (Main 17:56): a picked point that carries a Z must show it, not "Z --".
        if (z === undefined) { try { const m = entities.find(e => e && typeof e.z === 'number' && isFinite(e.z) && Math.abs(e.e - pt.e) < 0.005 && Math.abs(e.n - pt.n) < 0.005); if (m) z = m.z; } catch (_) {} }
        const zt = (typeof z === 'number') ? z.toFixed(3) : '--';
        const nm = snap && snap.id ? snap.id + ' ' : '';
        const txt = (snap && snap.id ? snap.id + '\n' : '') + 'E ' + f(pt.e) + '\nN ' + f(pt.n) + '\nZ ' + zt, one = txt.replace(/\n/g, '  ');
        if (entities.some(e => e.idLabel && e.e === pt.e && e.n === pt.n)) { cmdPrompt.innerText = 'ID: label already exists here (' + one + ')'; try { setPanMode(); cmdPrompt.innerText = 'ID: label already exists here (' + one + ')'; } catch (_) {} return; }
        const st = window.SC_drawingTextStyle ? SC_drawingTextStyle() : null;
        saveHistory();
        entities.push({ type: 'text', idLabel: true, e: pt.e, n: pt.n, z: +z || 0, text: txt, h: st ? st.h : 12 / scale, layer: st ? st.layer : 'DESIGN' });
        try { render(); } catch (_) {}
        try { setPanMode(); } catch (_) {} // ID POINT runs once per use, then ends (AutoCAD-style single pick; only COPY repeats)
        cmdPrompt.innerText = 'ID: ' + one + '  ' + ((document.documentElement.getAttribute('data-sc-lang')==='ar') ? '(تمت إضافة نص: احذفه بأمر Erase، أو امسح كل تسميات ID)' : '(text object added: Erase removes it; Clear ID labels removes all)');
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
            let _held = false;
                { const lm = marks[marks.length - 1]; if (!(lm && lm.b && lm.b.e === pt.e && lm.b.n === pt.n)) marks.push({ a: first, b: { e: pt.e, n: pt.n }, dist: f(d) + ' ' + UL(), text: '' }); }
                try { const dz = (pt.z || 0) - (stepPoints.z0 || 0); cmdPrompt.innerText = 'DIST: Distance = ' + f(d) + ', Azimuth = ' + az + ', Delta X = ' + f(de) + ', Delta Y = ' + f(dn) + '  (display only, nothing saved)'; } catch (_) {}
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
        if (stepPoints.length === 1) { cmdPrompt.innerText = 'DIMALIGNED [2/3]: Pick 2nd extension line origin'; return; }
        if (stepPoints.length === 2) {
            const a = stepPoints[0], b = stepPoints[1];
            if (SC_tol.below(Math.hypot(b.e - a.e, b.n - a.n), SC_tol.M.POINT)) { stepPoints = [a]; cmdPrompt.innerText = 'DIMALIGNED: the two points are the same, pick the 2nd point again'; return; }
            cmdPrompt.innerText = 'DIMALIGNED [3/3]: Pick the dimension line location (tap on the side you want)'; return;
        }
        const a = stepPoints[0], b = stepPoints[1], c = stepPoints[2]; stepPoints = new Array();
        const de = b.e - a.e, dn = b.n - a.n, L = Math.hypot(de, dn), ux = de / L, uy = dn / L, nx = -uy, ny = ux;
        let off = (c.e - a.e) * nx + (c.n - a.n) * ny; const sg = off >= 0 ? 1 : -1;
        const px = 1 / (scale || 1), gap = 3 * px, over = 5 * px, ar = 10 * px;
        if (Math.abs(off) < 4 * px) off = sg * 4 * px;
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
        entities.push({ type: 'text', text: (function(){ const s3 = L.toFixed(Pr); return /^-0(\.0*)?$/.test(s3) ? s3.slice(1) : s3; })() + ' ' + UL(), e: (A2.e + B2.e) / 2, n: (A2.n + B2.n) / 2, z: 0, angle: ang, anchor: sg > 0 || true ? 'mid' : 'mid', layer: 'DIMENSIONS' });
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
    window.SC_ensureIds = function () {
        try {
            if (typeof entities === 'undefined' || !entities) return 0;
            let miss = null; const seen = new Set();
            // a COPY / MIRROR / TRIM piece is a clone of its source and carries the same id: for non-point entities the later one gets a new id.
            // Points keep their ids verbatim (duplicate point numbers in survey files are the user's data and are reported elsewhere).
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (!e) continue; if (e.id == null || e.id === '') { (miss || (miss = [])).push(e); } else if (e.type !== 'point') { const _m = /^([A-Za-z]+)\d+$/.exec(String(e.id)); if (_m && PFX[e.type] && _m[1] !== PFX[e.type] && Object.keys(PFX).some(t => PFX[t] === _m[1])) { e.id = ''; (miss || (miss = [])).push(e); continue; } const k = e.type + '|' + e.id; if (seen.has(k)) { e.id = ''; (miss || (miss = [])).push(e); } else seen.add(k); } }
            if (!miss) return 0;
            const used = new Set(); const mx = {};
            for (let i = 0; i < entities.length; i++) { const e = entities[i]; if (e && e.id != null && e.id !== '') { used.add(String(e.id)); const m = /^([A-Za-z]+)(\d+)$/.exec(String(e.id)); if (m) mx[m[1]] = Math.max(mx[m[1]] || 0, +m[2]); } }
            miss.forEach(e => {
                const p = PFX[e.type] || String(e.type || 'E').toUpperCase().slice(0, 3);
                let k = (mx[p] || 0) + 1; while (used.has(p + k)) k++;
                mx[p] = k; e.id = p + k; used.add(e.id);
            });
            return miss.length;
        } catch (_) { return 0; }
    };
    const wrap = name => { const o = window[name]; if (typeof o !== 'function' || o.__ids) return; const w = function () { window.SC_ensureIds(); return o.apply(this, arguments); }; w.__ids = 1; window[name] = w; };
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
                const picking = (typeof stepPoints !== 'undefined' && stepPoints.length > 0); // undo of a picked point keeps its own message
                let has = true;
                try {
                    has = (name === 'undo')
                        ? (typeof undoStack !== 'undefined' && undoStack.length > 0)
                        : (typeof redoStack !== 'undefined' && redoStack.length > 0);
                } catch (_) { has = true; }
                const r = o.apply(this, arguments);
                try {
                    if (!picking) {
                        const n = entities.length, pts = entities.filter(e => e.type === 'point').length, ar = !!(window.SC_lang && SC_lang() === 'ar');
                        /* v3274 fix (dev 01:23): after a save+reload the session history is empty, so nothing is undone,
                           yet the bar still announced "تم التراجع: 3 عنصر". With no history the line now says so instead of
                           claiming a change. The message inside a session with history is untouched. */
                        if (!has) {
                            cmdPrompt.innerText = ar
                                ? (name === 'undo' ? 'لا يوجد ما يُتراجع عنه بعد إعادة التحميل' : 'لا يوجد ما يُعاد بعد إعادة التحميل')
                                : (name === 'undo' ? 'UNDO: nothing to undo after a reload' : 'REDO: nothing to redo after a reload');
                            return r;
                        }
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
const UL = () => ({ millimeter: 'mm', centimeter: 'cm', inch: 'in', foot: 'ft' })[window.SC_dwgUnit] || 'm';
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
            stepPoints.push({ e: pt.e, n: pt.n, z: zAt(pt) });
            const T = kind === '2d' ? 'DIST 2D' : 'DIST 3D (SLOPE)';
            /* v3219 (Main 18:27): step 2 used "(SLOPE)" in the command name and a lower-case "point", so neither the
               command-name translation nor the phrase table matched and the line stayed English after an Arabic step 1.
               Step 2 now carries the same command name as step 1, so it goes through the same translator. */
            const T2 = kind === '2d' ? 'DIST 2D' : '3D DIST'; // v3219: same command name step 1 shows
            if (stepPoints.length === 1) { cmdPrompt.innerText = T2 + ' [2/2]: Pick 2nd Point'; return; }
            const a = stepPoints[0], b = stepPoints[1]; stepPoints = new Array();
            const de = b.e - a.e, dn = b.n - a.n, hd = Math.hypot(de, dn), p = Pr();
            /* v3220 (Main 18:36): this prompt carried the "(SLOPE)" command name, so it stayed English like step 2 did. */
            if (SC_tol.below(hd, SC_tol.M.POINT)) {
                stepPoints = [a];
                /* v3220 (Main 18:36): the command name now matches step 1, and the sentence is Arabic in an Arabic UI.
                   The prompt translator skips a command name that starts with a digit, so the text is set here. */
                const _zdAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
                cmdPrompt.innerText = T2 + ': ' + (_zdAr ? 'المسافة صفرية، النقطتان متطابقتان. اختر النقطة الثانية مرة أخرى' : 'ZERO DISTANCE - the two points are the same. Pick the 2nd point again');
                return;
            } // keep the 1st point armed so the completion wrapper does not wipe the message and drop to select
            let az = ''; try { az = formatAzimuthDMS(de, dn); } catch (_) {}
            let _held = false;
            if (kind === '2d') {
                if (!putMark(a, b, hd.toFixed(p) + ' ' + UL())) { saveHistory(); addDim(a, b, hd.toFixed(p) + ' ' + UL(), 'MEASURE-2D', '#00e5ff'); }
                cmdPrompt.innerText = 'DIST 2D = ' + hd.toFixed(p) + ' ' + UL() + ' | Az ' + az + ' | dE ' + fz(de, p) + ' dN ' + fz(dn, p) + ' ' + UL() + '. Pick 1st point for the next, or FINISH';
            } else if (hasZ(a.z) && hasZ(b.z)) {
                const dz = b.z - a.z, sd = Math.hypot(hd, dz), sl = dz / hd * 100;
                if (!putMark(a, b, sd.toFixed(p) + ' ' + UL() + '  dZ ' + fz(dz, 3) + '  ' + fz(sl, 2) + '%')) { saveHistory(); addDim(a, b, sd.toFixed(p) + ' ' + UL() + '  dZ ' + fz(dz, 3) + '  ' + fz(sl, 2) + '%', 'MEASURE-3D', '#ffd54f'); }
                cmdPrompt.innerText = 'DIST 3D = ' + sd.toFixed(p) + ' ' + UL() + ' | dZ ' + fz(dz, 3) + ' | slope ' + fz(sl, 2) + '%. Pick 1st point for the next, or FINISH';
            } else {
                const which = (!hasZ(a.z) && !hasZ(b.z)) ? 'both points' : (!hasZ(a.z) ? 'the 1st point' : 'the 2nd point');
                /* v3220 (Main 18:36): the label drawn on the canvas said "(Z missing)" in an Arabic UI. The fallback that
                   writes a real dimension into the drawing keeps its English label, so nothing in the drawing changes. */
                const _zAr = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
                const _zlab = hd.toFixed(p) + ' ' + UL() + (_zAr ? '  (المنسوب Z غير موجود)' : '  (Z missing)');
                if (!putMark(a, b, _zlab)) { saveHistory(); addDim(a, b, hd.toFixed(p) + ' ' + UL() + '  (Z missing)', 'MEASURE-3D', '#ffd54f'); }
                /* v3219 (Main 18:27): the line was written and then the completion wrapper put the bar back to «تحريك»
                   before it could be read, so the failure looked silent. Hold the line, the way the readout does. */
                const _zl = 'DIST 3D: Z is missing at ' + which + '. Slope distance, dZ and slope % not computed. Plan distance ' + hd.toFixed(p) + ' ' + UL();
                cmdPrompt.innerText = _zl;
                _held = true;
                try { window.SC_sayUntil = Math.max(window.SC_sayUntil || 0, Date.now() + 8000); } catch (_) {}
                const _keepZ = function () {
                    try {
                        if ((window.SC_sayUntil || 0) <= Date.now()) return;
                        const cur = String(cmdPrompt.innerText || '').trim();
                        if (cur === _zl || /المنسوب/.test(cur)) return;
                        cmdPrompt.innerText = _zl;
                    } catch (_) {}
                };
                try { [150, 400, 800, 1400, 2200, 3400, 5200].forEach(function (ms) { setTimeout(_keepZ, ms); }); } catch (_) {}
                /* v3219 (Main 18:27): the toast was fired before the bar's translation landed, so the Arabic UI toasted
                   the English sentence. Wait for the Arabic line, then toast exactly what the bar shows. */
                try { (function _toastZ(n) {
                    if (document.documentElement.getAttribute('data-sc-lang') !== 'ar' && !(window.SC_lang && window.SC_lang() === 'ar')) { try { if (window.SC_toast) SC_toast(_zl, 7000); } catch (_) {} return; }
                    var cur = String(cmdPrompt.innerText || '').trim();
                    if (/[\u0600-\u06FF]/.test(cur) || n <= 0) { try { if (window.SC_toast) SC_toast(cur, 7000); } catch (_) {} return; }
                    setTimeout(function () { _toastZ(n - 1); }, 120);
                })(10); } catch (_) {}
            }
            try { if (!_held && window.SC_toast) SC_toast(cmdPrompt.innerText.replace(/\. Pick 1st point.*$/, ''), 7000); } catch (_) {}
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
        const r = oa.apply(this, arguments);
        if (three) {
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

/* v300.4 (Main 15:10): in Arabic mode a bilingual string written as "English / عربي" was drawn glued on
   one line and read reversed. This keeps the Arabic side only, on its own line, and gives the GPS BLOCKED
   command line an Arabic sentence whatever code tail it carries. */
(function(){
  if (window.__scAr4) return; window.__scAr4 = 1;
  var AR = /[\u0600-\u06FF]/;
  var SPLIT = /^([^\u0600-\u06FF]*[A-Za-z0-9\)\]])\s*\/\s*([\u0600-\u06FF][\s\S]*)$/;
  var GPSAR = 'GPS مغلق: لا يوجد إذن موقع لهذه الصفحة في المتصفح. افتح إعدادات الموقع > الموقع > السماح.';
  function arOn(){ try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch(e){ return false; } }
  function fix(el){
    if (!el || el.nodeType !== 1) return;
    var t = el.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SCRIPT' || t === 'STYLE' || t === 'OPTION' || t === 'SVG' || t === 'PATH') return;
    if (el.children && el.children.length) return;
    var s = el.textContent || '';
    if (!s) return;
    if (s.indexOf('GPS BLOCKED') === 0) { el.textContent = GPSAR; el.setAttribute('data-ar4','gps'); return; }
    var m = s.match(SPLIT);
    if (m && m[2] && AR.test(m[2]) && !AR.test(m[1])) {
      el.textContent = m[2].replace(/\s+/g,' ').trim();
      el.setAttribute('data-ar4','1');
    }
  }
  function walk(root){
    if (!arOn() || !root) return;
    if (root.nodeType === 3) { fix(root.parentNode); return; }
    if (root.nodeType !== 1) return;
    fix(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = w.nextNode())) fix(n);
  }
  var tm = null, pend = [];
  function flush(){
    tm = null;
    var l = pend; pend = [];
    for (var i = 0; i < l.length; i++) { try { walk(l[i]); } catch(e){} }
    try { polish(); } catch(e){}
  }
  function q(n){ pend.push(n); if (pend.length > 60) pend.shift(); if (!tm) tm = setTimeout(flush, 120); }
  try {
    var mo = new MutationObserver(function(ms){
      if (!arOn()) return;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') { q(m.target.parentNode); }
        else { for (var j = 0; j < m.addedNodes.length; j++) q(m.addedNodes[j]); }
      }
    });
    function boot(){ if (!document.body) return setTimeout(boot, 200); mo.observe(document.body, {childList:true, subtree:true, characterData:true}); walk(document.body); polish(); setTimeout(polish, 900); setTimeout(polish, 2600); }
    boot();
    document.addEventListener('click', function(){ setTimeout(function(){ walk(document.body); polish(); }, 260); }, true);

  /* v300.4: the layout timers rewrite the fab/status label font-size inline (with !important), so the
     Arabic-only rule is enforced here as an inline override as well. */
  /* v3013: the command line is Arabic only in Arabic mode. The app's own prompt translator produces the Arabic
     (SC_arPrompt, the same table the data-ar line uses); here the English text is replaced by it, so no English
     can sit before or beside the Arabic. */
  var PREF_AR = { 'NEW DRAWING': 'رسم جديد', 'NEW PROJECT': 'مشروع جديد', 'DRAWING': 'رسم', 'SAVED': 'تم الحفظ', 'OPENED': 'تم الفتح',
    'AREA OF SELECTED': 'المنطقة المحددة', 'SELECTED': 'المحدد', 'AREA': 'المساحة', 'TOTAL': 'الإجمالي', 'PERIMETER': 'المحيط',
    'VOLUME': 'الحجم', 'LAYER': 'الطبقة', 'POINT': 'نقطة', 'LINE': 'خط', 'POLYLINE': 'خط متعدد', 'CIRCLE': 'دائرة', 'RECTANGLE': 'مستطيل' };
  var PHR_AR = [[/Area of Selected/g, 'المنطقة المحددة'], [/Area of selected/g, 'المنطقة المحددة'], [/Tap on the drawing/gi, 'اضغط على الرسم'], [/^Move \[/, 'نقل ['], [/^Rotate \[/, 'تدوير [']];
  var UM15 = { 'not declared': 'غير معلنة', 'metres': 'متر', 'meters': 'متر', 'feet': 'قدم', 'inches': 'بوصة', 'millimetres': 'مليمتر', 'centimetres': 'سنتيمتر' };
  var MIX = [[/DXF IMPORTED: (\d+) ENTIT(?:Y|IES) \(units: ([^)]+)\)/g, function (mm, n, u) { var _u = UM15[String(u).trim()] || String(u).trim(); return 'تم استيراد DXF: ' + n + ' ' + (n === '1' ? 'عنصر' : 'عناصر') + ' (الوحدات: ' + _u + ')'; }],
    [/WARNING: coordinates look like UTM ([^,]+), drawing is UTM ([^ ]+) - check before saving/g, 'تحذير: الإحداثيات تبدو UTM $1، والرسم UTM $2 - راجع قبل الحفظ'],
    [/WARNING: the file is about (\d+) (km|m) from the nearest point in this drawing - check before saving/g, function (mm, x, u) { return 'تحذير: الملف بعيد عن أقرب نقطة في هذا الرسم بحوالي ' + x + ' ' + (u === 'km' ? 'كيلومتر' : 'متر') + ' - راجع قبل الحفظ'; }],
    [/(\d+) ENTIT(?:Y|IES) imported/gi, '$1 عنصر مستورد']];
  function arCmdLine(){
    if (!arOn()) return;
    var els = document.querySelectorAll('#scCmdBar .pr, #cmdPrompt, #scPrompt');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], t = (el.textContent || '').trim();
      if (!t) continue;
      if (/[\u0600-\u06FF]/.test(t)) {
        /* v3015: a mixed line (English sentence | Arabic) must lose every English sentence. */
        for (var _mi = 0; _mi < MIX.length; _mi++) { t = t.replace(MIX[_mi][0], MIX[_mi][1]); }
        try { var _ap = window.SC_arPrompt ? (window.SC_arPrompt(t) || '') : ''; if (_ap && /[\u0600-\u06FF]/.test(_ap)) t = _ap; } catch (e) {}
        if (t.indexOf('|') > -1) { var _segs = t.split('|'), _keep = [], _hasAr = /[\u0600-\u06FF]/.test(t);
          for (var _si = 0; _si < _segs.length; _si++) { var _sg = _segs[_si].trim(); if (!_sg) continue;
            if (/[\u0600-\u06FF]/.test(_sg)) { _keep.push(_sg); continue; }
            var _sr = ''; try { _sr = window.SC_arPrompt ? (window.SC_arPrompt(_sg) || '') : ''; } catch (e) {}
            if (_sr && /[\u0600-\u06FF]/.test(_sr)) _keep.push(_sr); else if (!_hasAr) _keep.push(_sg); }
          t = _keep.join(' | '); }
        for (var _q = 0; _q < PHR_AR.length; _q++) { t = t.replace(PHR_AR[_q][0], PHR_AR[_q][1]); }
        var m0 = /^([A-Z][A-Z0-9 \/_.\-]{2,40}):\s*([\u0600-\u06FF][\s\S]*)$/.exec(t);
        if (m0) { var _pk = PREF_AR[m0[1].trim()], _rest = m0[2];
          if (_pk && _rest.indexOf(_pk) === 0) { t = _rest; } else { t = (_pk ? _pk + ': ' : '') + _rest; } }  /* v3014: no Latin prefix before Arabic, ever */
        if (t !== (el.textContent || '').trim()) el.textContent = t;
        if (el.hasAttribute('data-ar')) el.removeAttribute('data-ar');
        continue;
      }
      try { if (window.SC_arPromptLine) window.SC_arPromptLine(el); } catch (e) {}
      var _da = el.getAttribute('data-ar');
      if (_da) { el.textContent = _da; el.removeAttribute('data-ar'); continue; }
      var a = '';
      try { a = window.SC_arPrompt ? (window.SC_arPrompt(t) || '') : ''; } catch (e) { a = ''; }
      if (!a) { var m = /^([A-Z][A-Za-z0-9\- ]{1,22}?)((?: \[\d\/\d\])?):\s+(.+)$/.exec(t); if (m && window.SC_arPrompt) { try { var r = window.SC_arPrompt(m[3]); if (r) a = m[1] + (m[2] || '') + ': ' + r; } catch (e) {} } }
      if (a) { el.textContent = a; if (el.hasAttribute('data-ar')) el.removeAttribute('data-ar'); }
    }
  }
  function polish(){
    if (!arOn()) return;
    arCmdLine();
    /* v3016 (Main): SNAP/ORTHO say the mode only, the colour says the state; the ORTHO box is 45x31 and both labels are centred on the coordinate row. */
    try { var _ss0 = document.getElementById('snapStatus'); if (_ss0) { var _s0 = (_ss0.textContent || '').trim(); if (_s0.indexOf('الالتقاط') === 0 && _s0 !== 'الالتقاط') _ss0.textContent = 'الالتقاط';
      try { var _on0 = (typeof snapConfig !== 'undefined') ? (snapConfig.enabled !== false) : true;
        _ss0.style.setProperty('color', _on0 ? '#3fb950' : '#ff4d4d', 'important');
        _ss0.style.setProperty('border-color', _on0 ? '#3fb950' : '#ff4d4d', 'important'); } catch (e) {}
      _ss0.style.setProperty('display','flex','important'); _ss0.style.setProperty('align-items','center','important'); _ss0.style.setProperty('justify-content','center','important'); _ss0.style.setProperty('text-align','center','important'); } } catch(e){}
    try { var _op0 = document.getElementById('scOrthoPill'); if (_op0) { /* v3291: the text normaliser that used to sit here (var _o0 ... _op0.textContent = 'متعامد') wrote the button's textContent and deleted the label span; the label owner is b1.js pill(). Only geometry is written here. */
      _op0.style.setProperty('display','flex','important'); _op0.style.setProperty('align-items','center','important'); _op0.style.setProperty('justify-content','center','important'); _op0.style.setProperty('text-align','center','important'); } } catch(e){}
    try { var _zc0 = document.getElementById('scZoneChip'); if (_zc0) { _zc0.style.setProperty('display','flex','important'); _zc0.style.setProperty('align-items','center','important'); _zc0.style.setProperty('justify-content','center','important'); _zc0.style.setProperty('text-align','center','important'); } } catch(e){}
    /* v3012: the SNAP status line now carries its Arabic text itself, so the Arabic ::after must not draw it twice. */
    try { var _ss = document.getElementById('snapStatus'); if (_ss) { var _t = (_ss.textContent || ''); if (/[\u0600-\u06FF]/.test(_t) && _ss.hasAttribute('data-ar')) _ss.removeAttribute('data-ar'); } } catch(e){}
    var els = document.querySelectorAll('.fab-container .fab-btn .lb[data-ar]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i], a = (e.getAttribute('data-ar') || '').trim();
      if (!a) continue;
      try { if (e.closest('#scFabGps')) continue; } catch(x){}  /* the GPS fab's text is dynamic: it keeps the CSS Arabic line */
      if (e.getAttribute('data-ar4') !== 'solo') e.setAttribute('data-ar4', 'solo');
      if ((e.textContent || '').trim() !== a) e.textContent = a;
    }
  }

  /* v3016 (Main 16:51): the layout timers rewrite the ORTHO pill size and the zone chip offset inline with !important,
     so the required geometry is re-asserted here after them. */
  setInterval(function(){ try { if (!arOn()) return;
    var z = document.getElementById('scZoneChip'); if (z) { if (z.style.marginTop !== '-6px') z.style.setProperty('margin-top','-6px','important'); }
    var _sn = document.getElementById('snapStatus'); if (_sn) { try { var _on1 = (typeof snapConfig !== 'undefined') ? (snapConfig.enabled !== false) : true;
      document.documentElement.setAttribute('data-snap-off', _on1 ? '0' : '1');
      _sn.style.setProperty('color', _on1 ? '#3fb950' : '#ff4d4d', 'important'); _sn.style.setProperty('border-color', _on1 ? '#3fb950' : '#ff4d4d', 'important'); } catch(e){} }
  } catch(e){} }, 400);
  } catch(e){}
})();

/* v3084 (Main 06:25): the two floating buttons (ID POINT, DIST) kept the Arabic label in an English UI, because the
   label was replaced once and never restored when the language changed. They now follow the UI language, in the same
   50x44 box, with the same font: English shows the same words the code uses (ID POINT / DIST), Arabic shows
   «تعريف نقطة» / «مسافة». Text only - no position, size, font or colour change. */
(function () {
    function applyFabLabels() {
        try {
            const ar = (document.documentElement.getAttribute('data-sc-lang') === 'ar') || !!(window.SC_lang && window.SC_lang() === 'ar');
            const set = (btn, en, arT) => {
                if (!btn) return; const lb = btn.querySelector('.lb'); if (!lb) return; /* v3287 (dev 04:41, Main 04:36): a label the dock fit pass shortened stays shortened - this pass put the full Arabic text back and the fit pass cut it again (4 writes, two values, on the ID button). */ if (lb.dataset.fitShort) return;
                const t = ar ? arT : en;
                if (lb.textContent !== t) lb.textContent = t;
                if (ar) { if (lb.getAttribute('data-ar') !== arT) lb.setAttribute('data-ar', arT); } else if (lb.hasAttribute('data-ar')) lb.removeAttribute('data-ar');
            };
            set(document.querySelector('.fab-container .fab-btn.dist'), 'DIST', 'مسافة');
            set(document.querySelector('.fab-container .fab-btn:not(.dist):not(#scFabGps)'), 'ID', 'نقطة'); /* v3120 (Main 08:08): visible English label shortened from "ID POINT"; Arabic and the box are unchanged */
        } catch (_) { }
    }
    window.SC_fabLabels = applyFabLabels;
    const wrapLang = () => { if (typeof window.SC_setLang === 'function' && !window.SC_setLang.__fl) { const o = window.SC_setLang; const w = function () { const r = o.apply(this, arguments); try { setTimeout(applyFabLabels, 30); setTimeout(applyFabLabels, 300); } catch (_) { } return r; }; w.__fl = 1; window.SC_setLang = w; } };
    wrapLang(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { wrapLang(); setTimeout(applyFabLabels, 200); }); else setTimeout(applyFabLabels, 200);
    setInterval(() => { if (window.SC_saveBusy && window.SC_saveBusy()) return; wrapLang(); applyFabLabels(); }, 2500); /* v3244: stands down during a save */
    /* v3121 (Main 08:13): one uniform font for every label in the dock and on the two floating buttons. The fit routine
       shrank some labels below the dock's own size ("ID" sat at 8.4 px, "GPS: OFF" at 9 px), so every such label is put
       back to the dock size. A label that would then overflow its box is left as the fit routine made it, and the change
       never touches a button's size or position. */
    (function () {
        const SZ = 10;
        function fix() {
            try {
                const all = document.querySelectorAll('#scDock .sc-dk-lb, .fab-container .fab-btn .lb');
                all.forEach(lb => {
                    /* v3237 (Main 23:38): a label the bar's fit pass sized on its own (Measure 8.75) is not reset to 10 here. */
                    if (lb.dataset && lb.dataset.scOwnSize) return;
                    const cur = parseFloat(getComputedStyle(lb).fontSize) || 0;
                    if (Math.abs(cur - SZ) < 0.05) return;
                    const prev = lb.style.fontSize, prevI = lb.style.getPropertyPriority('font-size');
                    lb.style.setProperty('font-size', SZ + 'px', 'important');
                    const lh = parseFloat(getComputedStyle(lb).lineHeight) || SZ * 1.2;
                    const lines = Math.max(1, Math.round(lb.clientHeight / lh));
                    const overW = lb.scrollWidth > lb.clientWidth + 1;
                    if (lines > 1 || overW) { if (prev) lb.style.setProperty('font-size', prev, prevI || ''); else lb.style.removeProperty('font-size'); }
                });
            } catch (_) { }
        }
        window.SC_uniformLabels = fix;
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(fix, 400)); else setTimeout(fix, 400);
        setInterval(fix, 700);
    })();
})();
/* v3287 (dev 04:20, Main 04:19 item 2): one pass, one rule - an element whose own visible text is already Arabic never
   gets a second Arabic line from [data-ar]::after. The switch already exists (data-ar4="solo" turns that ::after off in
   theme.css:1200), so this is the layer, not a button-by-button patch. The fabs, the dock and the top bar keep their own
   one-line pass in b5.js and are left alone. */
(function () {
    if (window.__scArDup) return; window.__scArDup = 1;
    var AR = /[\u0600-\u06FF]/;
    var SKIP = '.fab-container,#scDock,#scTopbar';
    function arOn() { try { return document.documentElement.getAttribute('data-sc-lang') === 'ar'; } catch (e) { return false; } }
    function own(el) { try { return (el.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } }
    function pass() {
        if (!arOn()) return;
        document.querySelectorAll('[data-ar]:not([data-ar4])').forEach(function (el) {
            try {
                if (el.closest(SKIP)) return;
                if (!AR.test(own(el))) return;
                if (getComputedStyle(el, '::after').content === 'none') return;
                el.setAttribute('data-ar4', 'solo');
            } catch (e) { }
        });
        document.querySelectorAll('[data-ar][data-ar4="solo"]').forEach(function (el) {
            try { if (el.closest(SKIP)) return; if (!AR.test(own(el))) el.removeAttribute('data-ar4'); } catch (e) { }
        });
    }
    try { window.__scArDupPass = pass; } catch (e) { }
    var q = false;
    try {
        new MutationObserver(function () { if (q) return; q = true; setTimeout(function () { q = false; try { pass(); } catch (e) { } }, 80); })
            .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pass); else setTimeout(pass, 400);
})();

/* ===== v3302 (Main 20:32, defect 217): a save is only "saved" once it is on disk.
   Measured on v3301: localStorage.setItem followed by a hard kill at 1 s and at 3 s lost the record, and the same
   write survived a kill at 6 s. Chrome commits localStorage on a timer, so the line under the board could not be
   trusted. This keeps the same SC_Drawings record in IndexedDB and resolves only when the transaction is complete
   (complete = written), and on the next open it puts a durable copy back when the localStorage copy is missing or
   holds fewer items for that project. Nothing here changes a word, a colour or a position. */
(function () {
    var DB = 'sc_durable', ST = 'p', KEY = 'SC_Drawings', META = 'SC_Drawings__meta';
    function idb() {
        return new Promise(function (res, rej) {
            if (!window.indexedDB) return rej(new Error('no idb'));
            var r = indexedDB.open(DB, 1);
            r.onupgradeneeded = function () { try { r.result.createObjectStore(ST); } catch (_) { } };
            r.onsuccess = function () { res(r.result); };
            r.onerror = function () { rej(r.error || new Error('idb open failed')); };
        });
    }
    function put(key, val, strict) {
        return idb().then(function (db) {
            return new Promise(function (res, rej) {
                /* v3345 (Main 07:12): a plain transaction completes before Chrome flushes to disk, so a hard kill of the
                   browser process lost a write the page had already read back. strict asks for the flush before complete. */
                var tx = strict ? db.transaction(ST, 'readwrite', { durability: 'strict' }) : db.transaction(ST, 'readwrite');
                tx.objectStore(ST).put(val, key);
                tx.oncomplete = function () { try { db.close(); } catch (_) { } res(true); };
                tx.onerror = tx.onabort = function () { try { db.close(); } catch (_) { } rej(tx.error); };
            });
        });
    }
    function get(key) {
        return idb().then(function (db) {
            return new Promise(function (res) {
                var tx = db.transaction(ST, 'readonly'), q = tx.objectStore(ST).get(key);
                q.onsuccess = function () { try { db.close(); } catch (_) { } res(q.result === undefined ? null : q.result); };
                q.onerror = function () { try { db.close(); } catch (_) { } res(null); };
            });
        });
    }
    /* v3340 (Main 05:27): a commit is now a claim that can be checked, and the only thing a save announcement may rest on.
       Three things changed, all inside this one function so no caller has to know:
       (1) commits run one after another through a chain, so an older snapshot can no longer land after a newer one;
       (2) the compare and the write happen in ONE readwrite transaction - the "never write an older record" test now reads
           the stored record's own newest updatedAt inside that transaction instead of a separate meta row that could be
           stale by the time the write ran (two transactions meant a second writer could slip in between);
       (3) after the write the record is read BACK and its count is compared with the board, so true means the record is
           in IndexedDB and holds the board's count. false means it is not, and the reason is left in window.SC_commitWhy. */
    var _chain = Promise.resolve();
    function commit(name) {
        var run = function () { return _commit1(name); };
        _chain = _chain.then(run, run);
        return _chain;
    }
    function _commit1(name) {
        var raw = null, n = 0;
        try { raw = localStorage.getItem('SC_Drawings'); } catch (_) { }
        try { n = (typeof entities !== 'undefined' && entities) ? entities.length : 0; } catch (_) { }
        if (!raw) { window.SC_commitWhy = 'no-record'; return Promise.resolve(false); }
        var nm = name || '';
        return idb().then(function (db) {
            return new Promise(function (res) {
                var tx, st, g, out = null;
                try { tx = db.transaction(ST, 'readwrite'); st = tx.objectStore(ST); g = st.get(KEY); }
                catch (e) { try { db.close(); } catch (_) { } window.SC_commitWhy = 'tx-open:' + ((e && e.message) || e); return res(false); }
                g.onsuccess = function () {
                    var prev = g.result;
                    var _new = 0, _old = 0;
                    try { var o1 = JSON.parse(raw); Object.keys(o1.list || {}).forEach(function (k) { var u = +((o1.list[k] || {}).updatedAt || 0); if (u > _new) _new = u; }); } catch (_) { }
                    try { var o2 = JSON.parse(prev || 'null'); if (o2) Object.keys(o2.list || {}).forEach(function (k) { var u = +((o2.list[k] || {}).updatedAt || 0); if (u > _old) _old = u; }); } catch (_) { }
                    if (prev && _old > _new) { out = 'older'; return; }
                    try { st.put(raw, KEY); } catch (e) { out = 'put:' + ((e && e.message) || e); }
                };
                g.onerror = function () { out = 'read:' + ((g.error && g.error.name) || 'err'); };
                tx.oncomplete = function () {
                    try { db.close(); } catch (_) { }
                    if (out) { window.SC_commitWhy = out; return res(false); }
                    get(KEY).then(function (back) {
                        var ok = false, why = 'readback-missing';
                        try {
                            var o = JSON.parse(back || 'null'), r = o && o.list && o.list[nm];
                            if (r) {
                                var c = r.big ? (typeof r.items === 'number' ? r.items : null) : (r.entities || []).length;
                                if (c === n) { ok = true; why = null; } else { why = 'readback-count:' + c + '/' + n; }
                            }
                        } catch (e) { why = 'readback-parse'; }
                        window.SC_commitWhy = why;
                        if (ok) { window.SC_durableAt = Date.now(); put(META, { name: nm, items: n, at: Date.now() }).catch(function () { }); }
                        res(ok);
                    });
                };
                tx.onerror = tx.onabort = function () { try { db.close(); } catch (_) { } window.SC_commitWhy = 'tx:' + ((tx.error && tx.error.name) || 'abort'); res(false); };
            });
        }).catch(function (e) { window.SC_commitWhy = 'open:' + ((e && e.message) || e); return false; });
    }
    window.SC_durable = { commit: commit, get: get, put: put, putStrict: function (k, v) { return put(k, v, true); } };
    /* v3345 (Main 07:12): a deleted or renamed-away name is recorded in a small marker in both stores, written before the
       list itself, so a boot that finds only an older copy of the list can still know the name was removed. */
    window.SC_delMark = function (nm) {
        try {
            if (!nm) return false;
            var m = {};
            try { m = JSON.parse(localStorage.getItem('SC_Deleted') || '{}') || {}; } catch (_) { m = {}; }
            m[nm] = Date.now();
            var js = JSON.stringify(m);
            try { localStorage.setItem('SC_Deleted', js); } catch (_) { }
            try { if (window.SC_durable && SC_durable.putStrict) SC_durable.putStrict('SC_Deleted', js).catch(function () { }); else if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Deleted', js).catch(function () { }); } catch (_) { }
            return true;
        } catch (_) { return false; }
    };
    window.SC_delMarkGet = function () { try { return JSON.parse(localStorage.getItem('SC_Deleted') || '{}') || {}; } catch (_) { return {}; } };
    /* v3349 (Main 07:20): a save or a rename that writes a record under a name clears that name's marker, so a name
       deleted once can be used again and its recovery keeps working. */
    /* v3350 (Main 07:37): the tombstone filter belongs on the read, not on a boot timer. Every path that reads the list
       to build cards, tabs or an offer passes through this, so a deleted name is never readable for even one frame. */
    window.SC_dropMarked = function (o) {
        try {
            var dm = (window.SC_delMarkGet ? SC_delMarkGet() : {});
            if (!dm || !Object.keys(dm).length || !o || !o.list) return o;
            Object.keys(o.list).forEach(function (k) {
                var r = o.list[k] || {}, t = +(r.updatedAt || r.at || r.ts || 0);
                if (dm[k] && (!t || t <= +dm[k])) { try { delete o.list[k]; } catch (_) { } }
            });
            if (o.current && !o.list[o.current]) { var ks = Object.keys(o.list); o.current = ks.length ? ks[0] : null; }
        } catch (_) { }
        return o;
    };
    window.SC_delUnmark = function (nm) {
        try {
            if (!nm) return false;
            var m = window.SC_delMarkGet ? SC_delMarkGet() : {};
            if (!m || !(nm in m)) return false;
            delete m[nm];
            var js = JSON.stringify(m);
            try { localStorage.setItem('SC_Deleted', js); } catch (_) { }
            try { if (window.SC_durable && SC_durable.putStrict) SC_durable.putStrict('SC_Deleted', js).catch(function () { }); else if (window.SC_durable && SC_durable.put) SC_durable.put('SC_Deleted', js).catch(function () { }); } catch (_) { }
            return true;
        } catch (_) { return false; }
    };
    /* v3328 (/chan/): the two automatic reloads below could land on top of a recovery prompt that was already on screen
       and wipe it without the user touching anything. They now wait while the prompt is displayed and decide after it
       closes: answered -> the prompt has already done the job, so no reload; still unanswered and the record still there
       -> the reload proceeds. */
    function reloadWhenFree(tag, nRec) {
        var tries = 0;
        var shownPrompt = function () {
            try {
                var p = document.getElementById('scRecYes'), um = document.getElementById('universalModal');
                if (!p || !um) return false;
                return getComputedStyle(um).display !== 'none' && um.getBoundingClientRect().height > 2;
            } catch (e) { return false; }
        };
        var go = function () {
            if (shownPrompt()) {
                if (tries < 240) { tries++; setTimeout(go, 500); return; }
                window.SC_durableReload = 'held:' + tag;
                return;
            }
            if (window.SC_recAnswered) { window.SC_durableReload = 'cancelled-answered:' + tag; return; }
            /* v3328 (Main 02:12 item 1): a board in memory that already holds what the record holds has nothing to gain
               from a reload - reloading would only throw away the live board (measured: the recovery tap put 2 items in
               memory and the automatic reload wiped them 233 ms later). */
            /* v3337 (Main 03:56): the guard compared memory with ONE record. Measured on v3336 (cycle C32): the board came
               back with 3 items, the saved record held 2, SC_Recovery held the 3rd, and this path reloaded the page at
               6.8 s and left 2 items. The decision now compares memory against the largest of the three (memory, the
               stored drawing, SC_Recovery), and when another record is bigger it is loaded into the board here. No
               automatic reload happens on this path at all. */
            var nMem = 0; try { nMem = (typeof entities !== 'undefined' && entities) ? entities.length : 0; } catch (e) { nMem = 0; }
            var _recLS = 0, _recObj = null;
            try { _recObj = JSON.parse(localStorage.getItem('SC_Recovery') || 'null'); _recLS = (_recObj && _recObj.entities) ? _recObj.entities.length : 0; } catch (e) { }
            var _savedN = 0, _savedRec = null;
            try { var _st0 = window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store();
                  var _cd0 = _st0 && _st0.current && _st0.list[_st0.current];
                  if (_cd0 && _cd0.entities) { _savedN = _cd0.entities.length; _savedRec = _cd0; } } catch (e) { }
            var _big = null, _bigN = nMem, _bigSrc = 'memory';
            if (_recLS > _bigN) { _big = _recObj; _bigN = _recLS; _bigSrc = 'recovery'; }
            if (_savedN > _bigN) { _big = _savedRec; _bigN = _savedN; _bigSrc = 'drawings'; }
            if ((nRec || 0) > _bigN) { _bigN = nRec; _bigSrc = 'record'; }
            if (_big && Array.isArray(_big.entities) && _big.entities.length) {
                try {
                    entities = _big.entities;
                    if (Array.isArray(_big.idTags)) idTags = _big.idTags;
                    if (_big.sys && typeof activeCoordSys !== 'undefined' && window.COORD_SYSTEMS && COORD_SYSTEMS.has(_big.sys)) activeCoordSys = _big.sys;
                    if (window.SC_restoreLayers) window.SC_restoreLayers(_big.layers);
                    try { if (typeof selectedIndices !== 'undefined' && selectedIndices && selectedIndices.clear) selectedIndices.clear(); } catch (e) { }
                    if (window.SC_resetHistory) window.SC_resetHistory();
                    try { render(); zoomExtents(); } catch (e) { }
                    window.SC_dirty = true;
                    window.SC_durableAdopted = _bigSrc + ':' + _bigN;
                } catch (e) { }
                window.SC_durableReload = 'adopted:' + tag + ':' + _bigSrc + ':' + _bigN;
                try { if (window.SC_bootCommitBoard) window.SC_bootCommitBoard(); } catch (e) { }
                return;
            }
            window.SC_durableReload = 'cancelled-memory:' + tag; return;
        };
        go();
    }
    function restore() {
        /* v3330 (Main 02:18 item 2): the session flag no longer blocks the SC_Recovery branch. It was set once and never
           cleared, so a kill inside the same tab left the durable record unread for the rest of the session and the
           unsaved board vanished without a prompt. The flag now guards the SC_Drawings branch only. */
        /* v3305: the unsaved board lives in SC_Recovery; put it back before anything else reads it. */
        get('SC_Recovery').then(function (R) {
            if (!R) return;
            var L = null; try { L = localStorage.getItem('SC_Recovery'); } catch (_) { }
            if (L === R) return;
            var at = recTsOf(R);
            if (!(at > 0)) return;
            /* v3307: localStorage may hold an OLDER draft; the durable record wins whenever its ts is the newer one.
               (v3306 only filled an empty localStorage, so an older draft stayed in front of the recovery prompt.) */
            var lt = L ? recTsOf(L) : 0;
            if (lt && !(at > lt)) return;
            return get(META).then(function (M) {
            /* v3330 (Main 02:18 item 3): the saved copy's stamp no longer hides a record that holds different or more
               items - that record is work the saved board does not contain, whatever its stamp. */
            var _diff = true;
            try { var _st = window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store();
                  var _cd = _st && _st.current && _st.list[_st.current];
                  var _saved = (_cd && _cd.entities) ? _cd.entities : null;
                  var _rec = (JSON.parse(R).entities) || [];
                  _diff = !_saved || _saved.length !== _rec.length || JSON.stringify(_saved) !== JSON.stringify(_rec);
            } catch (_) { _diff = true; }
            if (M && at <= (+M.at || 0) && !_diff) return; 
            try { localStorage.setItem('SC_Recovery', R); } catch (_) { return; }
            try { sessionStorage.setItem('sc_durable_r', '1'); } catch (_) { }
            reloadWhenFree('recovery', (function () { try { var _o = JSON.parse(R); return (_o && _o.entities) ? _o.entities.length : 0; } catch (e) { return 0; } })()); });
        }).catch(function () { });
        get(KEY).then(function (S) {
            if (!S || typeof S !== 'string') return;
            try { if (sessionStorage.getItem('sc_durable_r') === '1') return; } catch (_) { }
            return get(META).then(function (M) {
                var L = null; try { L = localStorage.getItem('SC_Drawings'); } catch (_) { }
                if (L === S) return;
                var need = false;
                if (!L) need = true;
                else {
                    try {
                        var lo = JSON.parse(L), so = JSON.parse(S), nm = (M && M.name) || (so && so.current) || '';
                        var rec = so && so.list && so.list[nm], have = lo && lo.list && lo.list[nm];
                        var want = rec ? (rec.big ? (+rec.items || 0) : ((rec.entities || []).length)) : (+(M && M.items) || 0);
                        var got = have ? (have.big ? (+have.items || 0) : ((have.entities || []).length)) : -1;
                        /* v3331 (Main 02:32 item 5): the newest copy wins by its own stamp, always. */
                        var tS = rec ? (+(rec.updatedAt || rec.at || 0)) : 0;
                        var tL = have ? (+(have.updatedAt || have.at || 0)) : 0;
                        if (tS > 0 && tL > 0) need = tS > tL;
                        else need = !have || want > got;
                    } catch (_) { need = true; }
                }
                if (!need) return;
                /* v3347 (Main 07:13): the restore put the durable copy back whenever localStorage was missing it, which is
                   exactly the state a delete leaves - so a kill a second after a delete brought the deleted drawing back.
                   A name carrying the delete/rename marker is never put back. */
                try {
                    var _dmk = (window.SC_delMarkGet ? SC_delMarkGet() : {});
                    var _nmk = (M && M.name) || '';
                    if (!_nmk) { try { _nmk = (JSON.parse(S || '{}').current) || ''; } catch (_) { _nmk = ''; } }
                    if (_nmk && _dmk[_nmk]) { window.SC_durableSkipped = _nmk; return; }
                } catch (_) { }
                /* v3328 (/chan/): "more items in IndexedDB" was the only test, so an OLDER IndexedDB copy could overwrite a
                   newer local one. Now both are compared by updatedAt and by item count: the newer one wins; on a conflict
                   (one is newer, the other has more items) neither copy is written and the IndexedDB copy is offered through
                   the recovery prompt instead, so nothing is replaced behind the user's back. */
                try {
                    var lo2 = JSON.parse(L || '{}'), so2 = JSON.parse(S), nm2 = (M && M.name) || (so2 && so2.current) || '';
                    var rWant = so2 && so2.list && so2.list[nm2], rGot = lo2 && lo2.list && lo2.list[nm2];
                    var tWant = rWant ? (+(rWant.updatedAt || rWant.at || rWant.ts || 0)) : (+(M && M.at) || 0);
                    var tGot = rGot ? (+(rGot.updatedAt || rGot.at || rGot.ts || 0)) : 0;
                    var nWant = rWant ? (rWant.big ? (+rWant.items || 0) : ((rWant.entities || []).length)) : (+(M && M.items) || 0);
                    var nGot = rGot ? (rGot.big ? (+rGot.items || 0) : ((rGot.entities || []).length)) : 0;
                    if (tWant && tGot && tWant < tGot) {
                        /* the stored copy is older: it never replaces the local one. If it still holds more items, offer it. */
                        if (nWant > nGot) {
                            try {
                                var rec2 = { v: 1, ts: tWant, cur: nm2, entities: (rWant.entities || []), idTags: rWant.idTags || [],
                                             sys: rWant.sys || '', unit: rWant.unit || 'meter', layers: rWant.layers || [], layCase: rWant.layCase || {} };
                                if (!localStorage.getItem('SC_Recovery')) localStorage.setItem('SC_Recovery', JSON.stringify(rec2));
                                window.SC_durableConflict = { name: nm2, stored: nWant, local: nGot, kept: 'local' };
                            } catch (_) { }
                        }
                        return;
                    }
                    if (tWant && tGot && tWant === tGot && nWant < nGot) return;
                } catch (_) { }
                try { localStorage.setItem('SC_Drawings', S); } catch (_) { return; }
                try { sessionStorage.setItem('sc_durable_r', '1'); } catch (_) { }
                window.SC_durableRestored = true;
                reloadWhenFree('drawings', (typeof want === 'number' ? want : 0));
            });
        }).catch(function () { });
    }
    /* v3305 (Main 21:23): the autosave is OFF by the owner's order (SC_AUTOSAVE_OFF, v3193), so the only record of an
       unsaved board is the recovery writer, which writes localStorage alone every 1.5 s. Both records are now copied to
       IndexedDB as they change, and both are put back on the next open when localStorage lost them. */
    /* v3307 (Main 21:44): measured on v3305/v3306 - the SC_Recovery record in IndexedDB went 464 -> 479 at +3521 ms
       (the board WITH the new item) and back to 464 at +5421 ms, because this mirror copied the older localStorage
       record over the newer durable one. Rule now: a record whose ts is not newer than the one already stored is never
       written. recTs is the newest ts this page has stored, seeded from the durable record at startup. */
    function recTsOf(raw) { try { var o = JSON.parse(raw); return (+(o && o.ts)) || 0; } catch (_) { return 0; } }
    var recTs = 0;
    get('SC_Recovery').then(function (R) { if (R) { var t = recTsOf(R); if (t > recTs) recTs = t; } }).catch(function () { });
    function mirror(key, last) {
        try {
            var raw = localStorage.getItem(key);
            if (!raw || raw === last.v) return last;
            if (key === 'SC_Recovery') {
                var t = recTsOf(raw);
                if (!(t > recTs)) { last.v = raw; return last; }   /* v3307: no older record over a newer one */
                recTs = t;
            }
            last.v = raw;
            put(key, raw).then(function () { return put(key + '__at', Date.now()); }).catch(function () { });
        } catch (_) { }
        return last;
    }
    var wDraw = { v: '' }, wRec = { v: '' };
    var WATCH_MS = 500;
    setInterval(function () { wDraw = mirror('SC_Drawings', wDraw); wRec = mirror('SC_Recovery', wRec); }, WATCH_MS);
    window.SC_durableWatchMs = WATCH_MS;
    /* v3306 (Main 21:38): watching the two keys was not enough. An edit does not change SC_Drawings at all, and the
       recovery writer skips while SC_dirty is false, so a named project's new item reached no storage. This watches the
       BOARD itself - entity count, undo depth and the dirty flag - and writes the recovery record straight to
       IndexedDB when any of them changes. Same record shape the app's own recovery prompt reads. */
    function boardSig() {
        try {
            var n = (typeof entities !== 'undefined' && entities) ? entities.length : 0;
            var u = (typeof undoStack !== 'undefined' && undoStack) ? undoStack.length : 0;
            return n + '|' + u + '|' + (window.SC_dirty ? 1 : 0);
        } catch (_) { return ''; }
    }
    var lastSig = '';
    function boardTick() {
        try {
            var sig = boardSig();
            if (!sig || sig === lastSig) return;
            lastSig = sig;
            if (typeof entities === 'undefined' || !entities || !entities.length) return;
            /* v3328 (/chan/, measured by reading): a save flips SC_dirty to 0, and that alone changed boardSig and produced a
               fresh recovery record for work that is already saved. The recovery record is for unsaved work only. */
            if (window.SC_dirty === false) return;
            var rec = {
                v: 1, ts: Date.now(),
                nm: (window.SC_dwg && window.SC_dwg.store && window.SC_dwg.store().current) || '',
                entities: entities,
                idTags: (typeof idTags !== 'undefined' ? idTags : []),
                sys: (typeof activeCoordSys !== 'undefined' ? activeCoordSys : ''),
                unit: (window.SC_unitOf && window.SC_unitOf()) || 'meter',
                layers: (typeof layers !== 'undefined' ? Array.from(layers) : []),
                ltypes: window.SC_ltypes || {}
            };
            if (rec.ts <= recTs) return;      /* v3307: never replace a newer durable record with an older board */
            /* v3322 (/chan/): a record with no entities never replaces one that has entities. */
            if (!rec.entities || !rec.entities.length) return;
            recTs = rec.ts;
            var raw = JSON.stringify(rec);
            put('SC_Recovery', raw).then(function () { return put('SC_Recovery__at', Date.now()); }).catch(function () { });
        } catch (_) { }
    }
    setInterval(boardTick, WATCH_MS);
    if (document.readyState === 'complete') setTimeout(restore, 1500);
    else window.addEventListener('load', function () { setTimeout(restore, 1500); });
})();
