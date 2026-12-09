// Bilingual labels: the English label stays as it is; a small Arabic line is drawn under it (CSS ::after from data-ar).
// Text content is never changed, so layout, ids and every handler stay the same. Matches the exact English label only.
(function () {
    const AR = {
        'Select': 'تحديد', 'Pan': 'تحريك', 'Undo': 'تراجع', 'Redo': 'إعادة', 'Zoom All': 'عرض الكل', 'Redraw': 'إعادة رسم',
        'ID POINT': 'تعريف نقطة', 'DIST': 'مسافة', 'Home': 'الرئيسية', 'Draw': 'رسم', 'Edit': 'تعديل', 'Measure': 'قياس',
        'Points': 'نقاط', 'Snap': 'التقاط', 'COGO': 'COGO', 'GPS Options': 'خيارات الموقع', 'Field': 'ميداني', 'Data': 'بيانات',
        'Layers': 'طبقات', 'Area': 'مساحة', 'Color': 'لون', 'Size': 'حجم', 'Text': 'نص', 'Enter': 'إدخال'
    };
    Object.assign(AR, {"Open a file": "فتح ملف", "Save As...": "حفظ باسم...", "Import": "استيراد", "Export": "تصدير", "Save copy to Downloads": "حفظ نسخة في التنزيلات", "Notes": "الملاحظات", "Tools": "أدوات", "Untitled": "بدون عنوان", "Survey": "مساحة", "＋ New Board": "＋ لوحة جديدة", "Open File": "فتح ملف", "New Folder": "مجلد جديد", "Favorite": "إضافة للمفضلة", "Remove favorite": "إزالة من المفضلة", "Move to folder": "نقل إلى مجلد", "Share": "مشاركة", "Join": "دمج", "New": "جديد", "Open": "فتح", "Drawings": "الرسومات", "Save": "حفظ", "Save As": "حفظ باسم", "Rename Project": "إعادة تسمية المشروع", "Export Board PDF": "تصدير اللوحة PDF", "Close": "إغلاق", "Pick Points": "اختيار نقاط", "Boundary": "حدود", "Multiple Parcels": "قطع متعددة", "Area of Selected": "مساحة المحدد", "Subtract Areas": "طرح المساحات", "Area by Coordinates": "مساحة بالإحداثيات", "Parcel Table": "جدول القطع", "Height / Depth: OFF": "الارتفاع / العمق: إيقاف", "Grid Volumes": "كميات", "End Area Volumes": "حجوم المقاطع", "Stakeout (Az & Dist)": "توقيع (سمت ومسافة)", "Stakeout (Angle & Dist)": "التوقيع (زاوية ومسافة)", "Stakeout (Delta dE,dN)": "التوقيع (فرق شرقي وشمالي)", "Stakeout (Offset 2-Pts)": "توقيع (إزاحة بنقطتين)", "Stakeout (Line Sta/Off)": "توقيع (محطة وإزاحة على خط)", "Offset by Interval (Sta)": "إزاحة بفترات (محطات)", "Offset by Target Area": "إزاحة بمساحة مطلوبة", "Perp Drop Pt on Line": "إسقاط عمودي على خط", "Station & Offset Query": "استعلام محطة وإزاحة", "Divide Line (Equal)": "تقسيم خط (متساوي)", "Line-Line Intersect": "تقاطع خطين", "2-Point Resection": "تقاطع خلفي بنقطتين", "Z-Interpolate": "استيفاء المنسوب", "Import Points": "استيراد نقاط", "Export Points": "تصدير نقاط", "Point Table": "جدول النقاط", "Paste": "لصق", "Check Duplicates": "فحص التكرار", "Point Size (PDSIZE)": "حجم النقطة (PDSIZE)", "Save Points": "حفظ النقاط", "Board Info": "معلومات اللوحة", "Layers & Selection": "الطبقات والتحديد", "Labels": "التسميات", "Label Fields": "حقول التسمية", "Traverse": "مضلع", "Leveling": "المناسيب", "Coord Converter": "محول الإحداثيات", "Point (Pick / E,N,Z)": "نقطة (اختيار / E,N,Z)", "Line (2-Pts / Snap)": "خط (نقطتان / التقاط)", "Polyline": "خط متعدد", "Rectangle (2-Pts)": "مستطيل (نقطتان)", "Rotated Rect (3-Pts)": "مستطيل مائل (3 نقاط)", "Circle (Center+R)": "دائرة (مركز + نصف قطر)", "Circle (2-Pts Dia)": "دائرة (قطر بنقطتين)", "Arc (3-Pts)": "قوس (3 نقاط)", "Offset (Parallel)": "إزاحة (موازي)", "Leader Note": "ملاحظة بسهم", "Precision (decimals)": "الدقة (كسور عشرية)", "Move Item": "نقل عنصر", "Copy": "نسخ", "Rotate": "تدوير", "Mirror": "مرآة", "Scale": "تحجيم", "Modify Point (E,N,Z)": "تعديل نقطة (E,N,Z)", "Delete Item / ID Tag": "حذف عنصر / رقم النقطة", "Trim Line": "قص خط", "Extend Line": "مد خط", "2D Dist & Azimuth": "مسافة أفقية وسمت", "3D Slope Dist & %": "مسافة مائلة ونسبة %", "Chainage (Cumul)": "التراكمي (Chainage)", "Angle (3-Pts DMS)": "زاوية (3 نقاط د/ق/ث)", "Perp Dist to Line": "مسافة عمودية على خط", "Update": "تحديث", "File": "ملف", "Recent": "الأخيرة", "Favorites": "المفضلة", "All": "الكل", "Files": "الملفات", "No boards yet. Tap +": "لا توجد لوحات بعد. اضغط +"});
    Object.assign(AR, {"Help": "مساعدة", "Reset layout": "إعادة ضبط التخطيط", "Auto (Arial + Arabic)": "تلقائي (Arial + عربي)", "Naskh (Arabic classic)": "نسخ (كلاسيكي)", "Kufi (Arabic modern)": "كوفي (حديث)", "Sans Arabic (clean)": "عربي بسيط", "Mono (CAD style)": "أحادي (نمط CAD)", "OK": "موافق", "Cancel": "إلغاء", "Area by Coordinates": "مساحة بالإحداثيات", "Calculate": "احسب", "Calculate and draw on board": "احسب وارسم على اللوحة", "End Area Volumes": "حجوم المقاطع", "Pick Points": "اختيار نقاط", "Boundary": "حدود", "Multiple Parcels": "قطع متعددة", "Map Zone (UTM)": "نطاق الخريطة (UTM)", "Home (no folder)": "الرئيسية (بدون مجلد)", "Delete": "حذف", "Rename": "إعادة تسمية", "Move to": "نقل إلى", "Location": "الموقع", "Default font": "الخط الافتراضي", "Cell dX (m)": "بعد الخلية dX (م)", "Cell dY (m)": "بعد الخلية dY (م)", "Formation level (m)": "منسوب التشكيل (م)", "Shrink % (fill)": "الانكماش % (ردم)", "Swell % (cut)": "الانتفاخ % (حفر)", "Point size in meters (Absolute Units)": "حجم النقطة بالمتر (وحدات مطلقة)", "Min accuracy to record (filter weak fixes)": "أقل دقة للتسجيل (تجاهل القراءات الضعيفة)", "Auto-record every (track mode)": "تسجيل تلقائي كل (وضع المسار)", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Target Map Zone (For Google Earth / Maps.me):": "نطاق الخريطة الهدف (Google Earth / Maps.me):", "Grid Volumes": "كميات", "Don't save": "لا تحفظ", "Save": "حفظ"});

    // Arabic second line for the running command's prompt (phrase table; unmatched parts such as numbers and IDs are kept).
    const PR = [["SELECT: drag RIGHT = WINDOW.*Tap = pick\\.", "تحديد: اسحب لليمين = نافذة (أزرق، العناصر الواقعة بالكامل داخلها)، اسحب لليسار = تقاطع (أخضر متقطع، العناصر التي تلمسها). اضغط = اختيار عنصر."], ["WINDOW SELECT: (\\d+) item\\(s\\)", (m, n) => "تحديد بالنافذة: " + ARN(n, "عنصر", "عنصران", "عناصر")], ["CROSSING SELECT: (\\d+) item\\(s\\)", (m, n) => "تحديد بالتقاطع: " + ARN(n, "عنصر", "عنصران", "عناصر")], ["SELECTION CLEARED", "تم إلغاء التحديد"], ["(\\d+) item\\(s\\): layer = (.+)", "$1 عنصر: الطبقة = $2"], ["(\\d+) item\\(s\\): color = (.+)", "$1 عنصر: اللون = $2"], ["PAN: drag to move the view\\. Tap an item to select it\\.", "تحريك: اسحب لتحريك العرض. اضغط على عنصر لتحديده."], ["Command cancelled\\. Nothing was changed\\.", "تم إلغاء الأمر. لم يتغير شيء."], ["Pick points on screen \\(default\\)\\.", "اختر النقاط على الشاشة (افتراضي)."], ["Move the cursor in the direction first, then type the distance\\.", "حرّك المؤشر نحو الاتجاه أولاً ثم اكتب المسافة."], ["Tap FINISH, or pick the first point to Close", "اضغط إنهاء، أو اختر النقطة الأولى للإغلاق"], ["Tap closer to an? (item|line|point|Base Line|outer parcel)", "اضغط أقرب إلى $1"], ["Pick 1st Point", "اختر النقطة الأولى"], ["Pick 2nd Point", "اختر النقطة الثانية"], ["Pick Vertex \\(Corner\\)", "اختر الرأس (الركن)"], ["Pick End Leg Point", "اختر نقطة نهاية الضلع"], ["Pick Line End", "اختر نهاية الخط"], ["Pick Target Point", "اختر النقطة المستهدفة"], ["Pick Backsight Point", "اختر نقطة الرؤية الخلفية"], ["Pick Direction Point P2", "اختر نقطة الاتجاه P2"], ["Pick Point to Project", "اختر النقطة للإسقاط"], ["Pick Query Point", "اختر نقطة الاستعلام"], ["Pick Line 1 End", "اختر نهاية الخط 1"], ["Pick Line 2 Start", "اختر بداية الخط 2"], ["Pick Line 2 End", "اختر نهاية الخط 2"], ["Pick 2nd Known Z Point", "اختر النقطة الثانية المعلومة Z"], ["Pick END point or Snap", "اختر نقطة النهاية أو التقط"], ["Pick new START point", "اختر نقطة بداية جديدة"], ["Pick OPPOSITE corner", "اختر الركن المقابل"], ["Pick Base End", "اختر نهاية القاعدة"], ["Pick Width Point", "اختر نقطة العرض"], ["Pick RADIUS point", "اختر نقطة نصف القطر"], ["Pick 2nd Diameter Pt", "اختر النقطة الثانية للقطر"], ["Pick Mid Point on Arc", "اختر نقطة منتصف القوس"], ["Pick End Point", "اختر نقطة النهاية"], ["Pick Text Location", "اختر موقع النص"], ["Pick DIRECTION point", "اختر نقطة الاتجاه"], ["Pick Base Point \\(Snap\\)", "اختر نقطة الأساس (التقاط)"], ["Pick Destination Point \\(Snap\\)", "اختر نقطة الوجهة (التقاط)"], ["Pick 2nd extension line origin", "اختر أصل خط الامتداد الثاني"], ["Pick the dimension line location \\(tap on the side you want\\)", "اختر موضع خط البعد (اضغط على الجهة المطلوبة)"], ["Pick Start point", "اختر نقطة البداية"], ["Pick ", "اختر "], ["tap REFERENCE direction point", "اضغط نقطة اتجاه المرجع"], ["tap NEW direction point", "اضغط نقطة الاتجاه الجديد"], ["tap 2ND mirror-line point", "اضغط النقطة الثانية لخط المرآة"], ["tap REFERENCE length point", "اضغط نقطة طول المرجع"], ["tap NEW length point", "اضغط نقطة الطول الجديد"], ["tap DESTINATION point", "اضغط نقطة الوجهة"], ["tap DESTINATION \\(Esc / Finish to end\\)", "اضغط الوجهة (Esc / إنهاء للانتهاء)"], ["Tap on a Line to trim", "اضغط على خط لقصه"], ["Tap near end of a Line", "اضغط قرب نهاية خط"], ["Tap an existing POINT on the drawing", "اضغط نقطة موجودة على الرسم"], ["drag it, or tap the new position", "اسحبه أو اضغط الموضع الجديد"], ["drag, release to keep", "اسحب ثم ارفع للتثبيت"], ["move, release to place \\(Undo restores\\)", "حرّك ثم ارفع للوضع (تراجع يعيده)"], ["No intersecting line found", "لا يوجد خط متقاطع"], ["No boundary line in path", "لا يوجد خط حدّي في المسار"], ["No item found at tap", "لا يوجد عنصر عند الضغط"], ["No closed boundary found at tap", "لا توجد حدود مغلقة عند الضغط"], ["No closed parcel at tap", "لا توجد قطعة مغلقة عند الضغط"], ["Select at least one parcel", "اختر قطعة واحدة على الأقل"], ["Select an element first", "اختر عنصراً أولاً"], ["Select something first", "اختر شيئاً أولاً"], ["Select at least one item first", "اختر عنصراً واحداً على الأقل أولاً"], ["Select items first \\(tap or drag a window\\), then the command", "اختر العناصر أولاً (اضغط أو اسحب نافذة) ثم الأمر"], ["Lines are parallel \\(No intersection\\)", "الخطان متوازيان (لا يوجد تقاطع)"], ["Invalid Arc \\(Collinear points\\)", "قوس غير صالح (نقاط على استقامة واحدة)"], ["same point ignored", "تم تجاهل النقطة المكررة"], ["Tap closer to a Line", "اضغط أقرب إلى خط"], ["MODE: PAN & ZOOM", "الوضع: تحريك وتكبير"], ["This is the last open drawing", "هذا آخر رسم مفتوح"], ["Nothing to copy", "لا شيء للنسخ"], ["NO PREVIOUS COMMAND", "لا يوجد أمر سابق"], ["SELECTION CLEARED", "تم إلغاء التحديد"], ["UNDO DONE", "تم التراجع"], ["REDO DONE", "تمت الإعادة"], ["RESULT COPIED", "تم نسخ النتيجة"], ["ID POINT TAG DELETED", "تم حذف رقم النقطة"], ["REPEAT STOPPED", "توقف التكرار"], ["GRIP CANCELLED", "تم إلغاء المقبض"], ["READOUT CLEARED", "تم مسح القراءة"], ["LAST PROJECT RESTORED", "تمت استعادة آخر مشروع"], ["PROJECT SAVED TO DEVICE", "تم حفظ المشروع على الجهاز"], ["PROJECT LOADED", "تم تحميل المشروع"], ["NEW PROJECT", "مشروع جديد"], ["OPEN CANCELLED", "تم إلغاء الفتح"], ["IMPORT CANCELLED", "تم إلغاء الاستيراد"], ["SAVE FAILED", "فشل الحفظ"], ["OPEN FAILED", "فشل الفتح"], ["ACQUIRING GPS\\.\\.\\.", "جارٍ الحصول على GPS..."], ["WAITING FOR GPS FIX\\.\\.\\.", "بانتظار تثبيت GPS..."], ["GPS NOT SUPPORTED ON THIS DEVICE", "GPS غير مدعوم على هذا الجهاز"], ["OFFLINE GPS STOPPED", "توقف GPS دون اتصال"], ["CREATED", "تم الإنشاء"], ["ADDED", "تمت الإضافة"], ["DELETED", "تم الحذف"], ["MOVED", "تم النقل"], ["COPIED", "تم النسخ"], ["ROTATED", "تم التدوير"], ["MIRRORED", "تم القلب"], ["SCALED", "تم التحجيم"], ["UPDATED", "تم التحديث"], ["TRIMMED", "تم القص"], ["EXTENDED", "تم المد"], ["PLOTTED", "تم الرسم"], ["SAVED", "تم الحفظ"], ["IMPORTED", "تم الاستيراد"], ["EXPORTED", "تم التصدير"], ["RECORDED", "تم التسجيل"], ["STAKED", "تم التوقيع"], ["PROJECTED", "تم الإسقاط"], ["GENERATED", "تم توليد"], ["DIVIDED INTO", "تم التقسيم إلى"], ["OPENED", "تم الفتح"], ["RENAMED", "تمت إعادة التسمية"], ["CLEARED", "تم المسح"], ["REMOVED", "تمت الإزالة"], ["TOOL: ", "الأداة: "], ["CHECK DUPLICATES", "فحص التكرار"], ["(\\d+) found", "وُجد $1"], ["No closed shapes on the board \\(Polygon, Rectangle, Circle\\)", "لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دائرة)"], ["RECT\\b", "مستطيل"], ["POLYLINE", "خط متعدد"], ["RECTANGLE", "مستطيل"], ["CIRCLE", "دائرة"], ["LEADER", "ملاحظة"], ["CHAINAGE", "التراكمي"], ["PERP DIST", "مسافة عمودية"], ["INTERSECT", "تقاطع"], ["DIVIDE", "تقسيم"], ["INTERVAL", "فترات"], ["OFFSET", "إزاحة"], ["TRIM", "قص"], ["EXTEND", "مد"], ["MOVE", "نقل"], ["MODIFY", "تعديل"], ["ROTATE", "تدوير"], ["MIRROR", "مرآة"], ["SCALE", "تحجيم"], ["COPY", "نسخ"], ["SELECT", "تحديد"], ["TEXT", "نص"], ["ARC", "قوس"], ["LINE", "خط"], ["POINT", "نقطة"], ["AREA", "مساحة"], ["ANGLE", "زاوية"], ["DIST", "مسافة"], ["PARCEL", "قطعة"], ["SUBTRACT", "طرح"], ["GRIP", "مقبض"], ["UNDO", "تراجع"], ["PAN", "تحريك"], ["Tap ", "اضغط "], ["tap ", "اضغط "]];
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
    PR.unshift([" \\| RECORD LINES SKIPPED \\(NOT POINTS\\): (\\d+)", (m, n) => ' | أسطر سجلات متخطاة (ليست نقاط): ' + n]);
    PR.unshift([" \\| LINES NOT RECOGNISED, NOT IMPORTED: (\\d+)", (m, n) => ' | أسطر غير معروفة لم تُستورد: ' + n]);
    PR.unshift(["^CIRCLE R=([0-9.]+)m CREATED$", (m, r) => "تم إنشاء دائرة نصف قطرها " + r + " م"]);
    PR.unshift(["^LINE CREATED\\. Choose LINE again for the next line$", "تم إنشاء خط. اختر خط مرة أخرى للسطر التالي"]);
    /* v3296 (sixth item, Main 08:14): the Line command reads Arabic in both steps and after the draw. Text only. */
    PR.unshift(["^LINE (\\[[0-9]/[0-9]\\]: )", "خط $1"]);
    PR.unshift(["^LINE \\[2/2\\]: Pick END point or Snap$", "خط [2/2]: اختر نقطة النهاية أو الالتقاط"]);
    PR.unshift(["^LINE CREATED\\. Choose LINE again for the next line$", "تم رسم الخط. اختر «خط» لرسم خط آخر"]);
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
    PR.unshift(["^That parcel is not inside the outer parcel \\(a hole outside it is ignored\\)$", "هذه القطعة ليست داخل القطعة الخارجية (تُهمل الفتحة الواقعة خارجها)"]);
    PR.unshift(["^No shape at the tap\\. Tap inside a parcel that lies inside the outer one$", "لا يوجد شكل عند اللمس. اضغط داخل قطعة واقعة داخل القطعة الخارجية"]);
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
    PR.unshift(["^LWT: ON$", "سماكة الخطوط: مفعّل"]);
    PR.unshift(["^LWT: OFF$", "سماكة الخطوط: مغلق"]);
    PR.unshift(["^LIST: SELECT objects \\(tap, or drag a window\\), then type LIST again$", "قائمة: حدد العناصر (بلمسة، أو اسحب إطارًا)، ثم اكتب قائمة مرة أخرى"]);
    PR.unshift(["^LIST: select objects first$", "قائمة: حدد العناصر أولًا"]);
    PR.unshift(["^SELECT objects \\(tap, or drag a window\\), then type LIST again$", "حدد العناصر (بلمسة، أو اسحب إطارًا)، ثم اكتب قائمة مرة أخرى"]);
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
        .replace(/WARNING: file is geographic \(lat\/lon degrees, positions fall in UTM ([^)]+)\) - projected into the drawing zone UTM (\S+)/g, (m, a, b) => 'تحذير: الملف جغرافي (خط طول/عرض) ونقاطه في UTM ' + a + ' - تم إسقاطه على نطاق الرسم UTM ' + b)
        .replace(/^(\d+) duplicate line\(s\) skipped$/g, (m, n) => 'تم تخطي ' + ARN(n, 'خط مكرر', 'خطان مكرران', 'خطوط مكررة'));
    const tailAr = t => arTail(t)
        .replace(/ \| WARNING: coordinates look like UTM (\S+), drawing is UTM (\S+) - check before saving/g, (m, a, b) => ' | تحذير: الإحداثيات تبدو UTM ' + a + ' والرسم UTM ' + b + ' - راجع قبل الحفظ')
        .replace(/ \| WARNING: file is geographic \(lat\/lon degrees, positions fall in UTM ([^)]+)\) - projected into the drawing zone UTM (\S+)/g, (m, a, b) => ' | تحذير: الملف جغرافي (خط طول/عرض) ونقاطه في UTM ' + a + ' - تم إسقاطه على نطاق الرسم UTM ' + b)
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
        /* v3297 (Main 08:29): the duplicate check line of an opened file kept its English tail. Full-line rule, same
           wording as the other Arabic messages; the file name and the count are data and stay as they are. */
        [/^OPENED (.+?): duplicate check still running, count not final \((\d+) so far\)$/, (mm, nm, ct) => 'فُتح ' + nm + ': فحص التكرار لا يزال جارياً، العدد غير نهائي (' + ct + ' حتى الآن)'],
        [/^AREA (\S+)m² CREATED \(Width=(\S+)m\)$/, (m, a, w) => 'AREA: تم إنشاء مساحة ' + a + ' م² (العرض=' + w + ' م)'],
        [/^AREA: (\d+) pts \(Tap FINISH\)$/, (m, n) => 'AREA: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + ' (اضغط إنهاء)'],
        [/^CHAINAGE: (\d+) pts\. Pick next point in order; FINISH shows segment and total distances in metres\.$/, (m, n) => 'CHAINAGE: ' + ARN(n, 'نقطة', 'نقطتان', 'نقاط') + '. اختر النقطة التالية بالترتيب؛ إنهاء يعرض مسافات الأجزاء والإجمالي بالمتر.'],
        [/^Command failed: ?(.*)$/, (m, e) => 'فشل الأمر' + (e ? ': ' + e : '')],
        [/^DIST 3D: Z is missing at (.+)\. Slope distance, dZ and slope % not computed\. Plan distance (\S+) (\S+)$/, (m, w, d, u) => 'DIST 3D: المنسوب Z غير موجود عند ' + w + '. المسافة المائلة وفرق المنسوب والنسبة غير محسوبة. المسافة الأفقية ' + d + ' ' + u],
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
        [/^JOIN: 1 selected - tap at least one more line \/ polyline$/, 'دمج: تم اختيار 1 - اضغط على خط أو خط متعدد آخر على الأقل'],
        [/^JOIN: 1 selected - tap at least one more, then tap FINISH - continues by itself$/, 'دمج: تم اختيار 1 - اضغط خطًا أو خطًا متعددًا آخر على الأقل، ثم اضغط إنهاء - يكمل من تلقاء نفسه'],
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
        [/^RECOVERY RESTORED \((\d+) items\) - not saved yet, tap Save$/, (m, n) => 'تمت استعادة نسخة الطوارئ (' + ARN(n, 'عنصر', 'عنصران', 'عناصر') + ') - لم تُحفظ بعد، اضغط حفظ'],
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
    Object.assign(CMDARX, {"PLOT STOPPED": "توقف الرسم", "SELECT": "تحديد", "IMPORT": "استيراد", "KEYPAD": "لوحة الأرقام", "LAYOUT": "التخطيط", "DIMALIGNED": "بُعد مائل", "DROP-PT": "إسقاط نقطة", "STA/OFF": "محطة/إزاحة", "Z-INTERP": "استيفاء المنسوب", "ROT-RECT": "مستطيل مائل", "CIRCLE-DIA": "دايرة بقطر", "SO-ANG": "توقيع (زاوية ومسافة)", "SO-OFF": "توقيع (إزاحة بنقطتين)", "SO-LINE": "توقيع (محطة وإزاحة)", "TRAVERSE": "مضلع", "POLYLINE": "خط متعدد", "GRID": "شبكة", "LICENSE ACTIVE": "الترخيص مفعّل", "NEW DRAWING": "رسم جديد", "OPENED FILE": "تم فتح ملف", "SAVED COPY": "نسخة محفوظة", "SHARE FAILED": "فشل المشاركة", "SAVE FAILED": "فشل الحفظ", "HOT GRIP": "مقبض نشط", "GRIP DRAG": "سحب المقبض", "GRIP EDIT DONE": "تم تعديل المقبض", "GRIP PLACED": "تم وضع المقبض", "ADJUST POINT": "تعديل النقطة", "RECOVERED": "تم الاسترجاع", "RECOVERY RESTORED": "تم استرجاع الحفظ", "DRAFT RESTORED": "تم استرجاع المسودة", "DONE": "تم", "ZONE": "النطاق", "ID": "رقم", "LANGUAGE": "اللغة", "SELECTED": "محدد", "SAVING...": "جارٍ الحفظ...", "COLUMN CHECK": "فحص الأعمدة", "NOT IMPORTED": "لم يتم الاستيراد", "NOTHING FOUND IN": "لا يوجد شيء في", "NO POINTS FOUND in": "لا توجد نقاط في", "OPENING": "جاري الفتح", "SAVED TO DOWNLOADS": "تم الحفظ في التنزيلات", "UNDO": "تراجع", "SUBTRACT": "طرح", "GPS CONVERSION FAILED": "فشل تحويل GPS", "GPS PERMISSION DENIED": "تم رفض إذن الموقع", "GPS UNAVAILABLE": "الموقع غير متاح", "WAITING FOR GPS FIX...": "انتظار إحداثيات GPS...", "OFFLINE GPS STOPPED": "تم إيقاف GPS بدون إنترنت", "OFFLINE GPS": "GPS بدون إنترنت", "GPS": "GPS", "AREA-OFF": "إزاحة مساحة", "Z-INTERP ": "استيفاء المنسوب", "OCR FAILED": "فشل قراءة الصورة", "OCR IMPORT CANCELLED": "أُلغي استيراد الصورة"});
    const CMDAR = { MOVE: 'تحريك', SCALE: 'تحجيم', ROTATE: 'تدوير', COPY: 'نسخ', MIRROR: 'مرآة', TRIM: 'قص', EXTEND: 'تمديد', OFFSET: 'إزاحة', DELETE: 'حذف', ERASE: 'حذف', LINE: 'خط', PLINE: 'خط متعدد', CIRCLE: 'دايرة', ARC: 'قوس', RECT: 'مستطيل', TEXT: 'نص', JOIN: 'دمج', DIST: 'مسافة', AREA: 'مساحة', STAKE: 'توقيع', PAN: 'تحريك العرض', 'ID POINT': 'تعريف نقطة', MODIFY: 'تعديل', PRECISION: 'الدقة', 'PLOT POINT': 'رسم نقطة' };
    // v274 (Main 14:11): Settings drawer sentences, full Arabic (فصحى); technical terms stay English
    Object.assign(AR, {"One tap loads a whole configuration. Save your own with SAVE CURRENT.": "لمسة واحدة تحمّل إعدادًا كاملًا. احفظ إعدادك الخاص بزر SAVE CURRENT.", "Applies live on the canvas. Brightness/contrast help in direct sun.": "يُطبَّق مباشرةً على لوحة الرسم. السطوع والتباين يفيدان تحت أشعة الشمس المباشرة.", "Default: a menu closes after you pick a command. Pin any menu with its \uD83D\uDCCC button, or switch keep-open ON here.": "الافتراضي: تُغلق القائمة بعد اختيار أمر. ثبّت أي قائمة بزر \uD83D\uDCCC الخاص بها، أو فعّل keep-open من هنا.", "Ask me to save every": "تذكير بالحفظ كل", "Nothing is saved without your tap. Emergency copy goes to a separate recovery slot only.": "لا يُحفظ شيء دون لمسك. تذهب النسخة الطارئة إلى خانة استرداد منفصلة فقط.", "No project saved on this device yet.": "لا يوجد مشروع محفوظ على هذا الجهاز بعد.", "Starts every board command and reports green / red. It checks that each command responds without an error. Numbers are checked by separate hard-number tests.": "يشغّل كل أمر في اللوحة ويعرض النتيجة بالأخضر / الأحمر. يتحقق من أن كل أمر يستجيب دون خطأ. الأرقام تُفحص باختبارات أرقام صلبة منفصلة."});
    // v274: Settings drawer labels (فصحى, technical terms stay English); only keys the dictionary does not have yet
    { const D = {"Presets": "إعدادات جاهزة", "\u2699\uFE0F SETTINGS": "الإعدادات", "SAVE CURRENT AS PRESET": "حفظ الحالي كإعداد جاهز", "Display & Screen": "العرض والشاشة", "Interface Layout": "تخطيط الواجهة", "Side Rail": "الشريط الجانبي", "Folder Sheet": "ورقة المجلدات", "Classic Tabs": "تبويبات كلاسيكية", "Menus": "القوائم", "Auto-close after command": "إغلاق تلقائي بعد الأمر", "Keep menus open": "إبقاء القوائم مفتوحة", "Save & Data": "الحفظ والبيانات", "Reset To App Defaults": "إعادة الضبط إلى افتراضيات التطبيق", "Self-Test": "الاختبار الذاتي", "Run Self-Test": "تشغيل الاختبار الذاتي", "Canvas Background": "خلفية لوحة الرسم", "Text & Labels": "النصوص والتسميات", "Grid": "الشبكة"}; Object.keys(D).forEach(k => { if (!AR[k]) AR[k] = D[k]; }); }
    const ARP = {"Pick 1st Point": "اختر النقطة الأولى","Pick 2nd Point": "اختر النقطة الثانية","Pick 1st Diameter Pt": "اختر نقطة القطر الأولى","Pick 2nd Diameter Pt": "اختر نقطة القطر الثانية","Pick 1st Known Z Pt": "اختر النقطة الأولى بمنسوب معلوم","Pick 2nd Known Z Point": "اختر النقطة الثانية بمنسوب معلوم","Pick 1st Leg Point": "اختر نقطة الضلع الأولى","Pick End Leg Point": "اختر نقطة نهاية الضلع","Pick 1st corner": "اختر الركن الأول","Pick OPPOSITE corner": "اختر الركن المقابل","Pick 2nd extension line origin": "اختر أصل خط الامتداد الثاني","Pick Arrow Tip Point": "اختر نقطة رأس السهم","Pick Backsight Point": "اختر نقطة الإسناد الخلفي","Pick Base End": "اختر نهاية خط الأساس","Pick Base Start": "اختر بداية خط الأساس","Pick Base Point (Snap)": "اختر نقطة الأساس (التقاط)","Pick CENTER point": "اختر نقطة المركز","Pick DIRECTION point": "اختر نقطة الاتجاه","Pick Direction Point P2": "اختر نقطة الاتجاه الثانية","Pick Destination Point (Snap)": "اختر نقطة الهدف (التقاط)","Pick END point or Snap": "اختر نقطة النهاية أو الالتقاط","Pick End Point": "اختر نقطة النهاية","Pick Line 1 End": "اختر نهاية الخط الأول","Pick Line 1 Start": "اختر بداية الخط الأول","Pick Line 2 End": "اختر نهاية الخط الثاني","Pick Line 2 Start": "اختر بداية الخط الثاني","Pick Line End": "اختر نهاية الخط","Pick Line Start": "اختر بداية الخط","Pick Mid Point on Arc": "اختر نقطة منتصف القوس","Pick Point to Project": "اختر النقطة المراد إسقاطها","Pick RADIUS point": "اختر نقطة نصف القطر","Pick Reference P1": "اختر النقطة المرجعية الأولى","Pick START point or Snap": "اختر نقطة البداية أو الالتقاط","Pick Start Point": "اختر نقطة البداية","Pick Station Point": "اختر نقطة المحطة","Pick Target Point": "اختر النقطة الهدف","Pick Text Location": "اختر مكان النص","Pick Vertex (Corner)": "اختر الرأس (الزاوية)","Pick Width Point": "اختر نقطة العرض","Pick corners then tap FINISH": "اختر الأركان ثم اضغط إنهاء","Pick points then tap FINISH": "اختر النقاط ثم اضغط إنهاء","Pick points on screen (default).": "اختر النقاط من الشاشة (الافتراضي).","Pick position on screen": "اختر الموضع على الشاشة","Pick start of text baseline": "اختر بداية سطر النص","Pick the dimension line location (tap on the side you want)": "اختر موضع خط البُعد (اضغط على الجهة المطلوبة)","Pick is not available here": "الاختيار غير متاح هنا","Tap closer to a Line": "اضغط أقرب للخط","Tap closer to a Point": "اضغط أقرب للنقطة","Tap closer to an item": "اضغط أقرب للعنصر","Tap closer to an object": "اضغط أقرب للعنصر","Tap closer to Base Line": "اضغط أقرب لخط الأساس","Tap near Line to stake": "اضغط قرب الخط للتوقيع","Tap near Reference Line": "اضغط قرب الخط المرجعي","Tap near a Line to offset": "اضغط قرب الخط للإزاحة","Tap near a Point to edit": "اضغط قرب النقطة للتعديل","Tap near end of a Line": "اضغط قرب نهاية الخط","Tap near item or ID tag": "اضغط قرب العنصر أو رقم النقطة","Tap near item to move": "اضغط قرب العنصر للنقل","Tap near line end to extend": "اضغط قرب نهاية الخط للتمديد","Tap on a Line to trim": "اضغط على الخط للقص","Tap line segment part to trim": "اضغط على الجزء المراد قصه من الخط","Tap Base Line": "اضغط خط الأساس","Tap Line to divide": "اضغط الخط المراد تقسيمه","Tap an existing POINT on the drawing": "اضغط على نقطة موجودة في الرسم","Tap closed Polygon or Circle": "اضغط مضلعاً مغلقاً أو دايرة","Tap items on screen": "اضغط العناصر على الشاشة","Tap the outer parcel first": "اضغط القطعة الخارجية أولاً","tap the SIDE to offset to": "اضغط الجهة المطلوب الإزاحة إليها","tap DESTINATION point": "اضغط نقطة الهدف","tap DESTINATION (Esc / Finish to end)": "اضغط نقطة الهدف (إنهاء لإنهاء الأمر)","tap 2ND mirror-line point": "اضغط النقطة الثانية لخط الانعكاس","tap NEW length point": "اضغط نقطة الطول الجديدة","tap NEW direction point": "اضغط نقطة الاتجاه الجديدة","tap REFERENCE length point": "اضغط نقطة الطول المرجعية","tap REFERENCE direction point": "اضغط نقطة الاتجاه المرجعية","tap on screen / اختر نقطة من الشاشة": "اختر نقطة من الشاشة","distance must be greater than zero": "المسافة لازم تكون أكبر من صفر","distance too large for this shape": "المسافة أكبر من حجم الشكل","same point ignored (radius 0), pick a different RADIUS point": "نفس النقطة تم تجاهلها (نصف القطر صفر)، اختر نقطة نصف قطر أخرى","same point ignored, pick a different 2nd point": "نفس النقطة تم تجاهلها، اختر نقطة ثانية مختلفة","same point ignored, pick a different END point": "نفس النقطة تم تجاهلها، اختر نقطة نهاية مختلفة","same point ignored, pick a different OPPOSITE corner": "نفس النقطة تم تجاهلها، اختر ركناً مقابلاً مختلفاً","the two points are the same, pick the 2nd point again": "النقطتان متطابقتان، اختر النقطة الثانية مرة أخرى","select objects first": "اختر العناصر أولاً","select 2 or more lines / open polylines": "اختر خطين أو أكثر / خطوطاً متعددة مفتوحة","Select something first": "اختر شيئاً أولاً","Select an element first": "اختر عنصراً أولاً","Select at least one item first": "اختر عنصراً واحداً على الأقل أولاً","Select at least one parcel": "اختر قطعة واحدة على الأقل","Select a text first (Text Size applies to text objects)": "اختر نصاً أولاً (حجم النص يخص عناصر النص)","Select items first (tap or drag a window), then the command": "اختر العناصر أولاً (لمس أو سحب نافذة) ثم الأمر","selection is on hidden layers": "التحديد على طبقات مخفية","nothing at tap (drag a window for many)": "لا يوجد شيء عند اللمس (اسحب نافذة لعدة عناصر)","drag to move the view. Tap an item to select it.": "اسحب لتحريك العرض. اضغط عنصراً لتحديده.","drag it, or tap the new position": "اسحبه أو اضغط الموضع الجديد","drag, release to keep": "اسحب وأفلت للتثبيت","move, release to place (Undo restores)": "حرّك وأفلت للوضع (التراجع يعيد)","enter both numbers": "أدخل الرقمين","choose snap modes": "اختر أوضاع الالتقاط","choose the column order": "اختر ترتيب الأعمدة","check the active zone": "تحقق من النطاق النشط","the drawing zone is not set, nothing plotted": "نطاق الرسم غير محدد، لم يُرسم شيء","the saved data of this drawing was not found on this device": "بيانات هذا الرسم المحفوظة غير موجودة على هذا الجهاز","turn on Location on the phone": "شغّل الموقع في الهاتف","allow Location for this app in phone settings": "اسمح بالموقع لهذا التطبيق من إعدادات الهاتف","permission DENIED.": "تم رفض الإذن.","permission OK, searching for satellites (stay in open sky)...": "الإذن مقبول، جاري البحث عن أقمار (ابقَ في السماء المفتوحة)...","permission OK but NO FIX after 20 s. Turn on phone Location (High accuracy) and go to open sky.": "الإذن مقبول لكن لا إحداثيات بعد 20 ثانية. شغّل موقع الهاتف (دقة عالية) واذهب لمكان مفتوح.","still trying... go to open sky": "ما زال يحاول... اذهب لمكان مفتوح","no answer after 20 s. You did not allow location, or the browser blocks it here.": "لا رد بعد 20 ثانية. لم تسمح بالموقع أو المتصفح يمنعه هنا.","tap ALLOW on the browser location question.": "اضغط سماح على سؤال الموقع في المتصفح.","GPS NOT SUPPORTED ON THIS DEVICE": "الـGPS غير مدعوم على هذا الجهاز","ACQUIRING OFFLINE SATELLITES...": "جاري التقاط أقمار بدون إنترنت...","WAITING FOR GPS FIX... (check Location permission)": "انتظار إحداثيات GPS... (تحقق من إذن الموقع)","OFFLINE GPS STOPPED": "تم إيقاف GPS بدون إنترنت","CANCELLED": "أُلغي","GRIP CANCELLED": "أُلغي المقبض","IMPORT CANCELLED": "أُلغي الاستيراد","REPEAT STOPPED": "تم إيقاف التكرار","NO PREVIOUS COMMAND": "لا يوجد أمر سابق","Command cancelled. Nothing was changed.": "تم إلغاء الأمر. لم يتغير شيء.","3-PT ARC CREATED": "تم إنشاء القوس (3 نقاط)","RECTANGLE CREATED": "تم إنشاء المستطيل","ROTATED RECTANGLE CREATED": "تم إنشاء المستطيل المائل","LEADER ADDED": "تمت إضافة الملاحظة","LINE CREATED. Choose LINE again for the next line": "تم إنشاء الخط. اختر خطاً مرة أخرى للخط التالي","LINE EXTENDED": "تم تمديد الخط","LINE TRIMMED": "تم قص الخط","ITEM DELETED": "تم حذف العنصر","ID POINT TAG DELETED": "تم حذف رقم النقطة","ID PINNED (Use EDIT -> Delete to remove)": "تم تثبيت الرقم (استخدم حذف من تعديل لإزالته)","POLYLINE CLOSED": "تم إغلاق الخط المتعدد","POLYLINE SAVED": "تم حفظ الخط المتعدد","POINT STYLE APPLIED": "تم تطبيق نمط النقطة","POINT STYLE SAVED": "تم حفظ نمط النقطة","TEXT ADDED": "تمت إضافة النص","TEXT ADDED ALONG LINE": "تمت إضافة نص على الخط","TEXT STYLE SAVED": "تم حفظ نمط النص","PROJECT LOADED": "تم تحميل المشروع","PROJECT SAVED TO DEVICE": "تم حفظ المشروع على الجهاز","NEW PROJECT": "مشروع جديد","UNDO DONE": "تم التراجع","REDO DONE": "تمت الإعادة","SELECTION CLEARED": "تم مسح التحديد","READOUT CLEARED": "تم مسح القراءة","REPORT COPIED": "تم نسخ التقرير","RESULT COPIED": "تم نسخ النتيجة","Copied": "تم النسخ","Copy blocked: send a screenshot instead": "النسخ ممنوع: أرسل لقطة شاشة بدلاً منه","Choose a screenshot or photo of a point table": "اختر لقطة شاشة أو صورة لجدول النقاط","No item found at tap": "لا يوجد عنصر عند اللمس","No point found at tap": "لا يوجد نقطة عند اللمس","No boundary in path": "لا يوجد حد في المسار","No closed boundary found at tap": "لا يوجد حد مغلق عند اللمس","No closed parcel at tap": "لا توجد قطعة مغلقة عند اللمس","No intersecting line found": "لا يوجد خط متقاطع","No ID labels": "لا توجد أرقام نقاط","Nothing to export (this scope/format)": "لا يوجد ما يُصدَّر (هذا النطاق/الصيغة)","Lines are parallel (No intersection)": "الخطوط متوازية (لا تقاطع)","Invalid Arc (Collinear points)": "قوس غير صالح (نقاط على استقامة واحدة)","JSON PARSE ERROR": "خطأ في قراءة JSON","NO RECOGNIZED CONTENT": "لا يوجد محتوى معروف","NO SHAPEFILE (.shp) INSIDE": "لا يوجد ملف ‎.shp‎ داخل الملف","PASTE TEXT OR CHOOSE A FILE FIRST": "الصق نصاً أو اختر ملفاً أولاً","Need at least 2 sections (Station Area)": "مطلوب مقطعين على الأقل (مساحة المحطة)","Need at least 3 corners (E N per line)": "مطلوب 3 أركان على الأقل (شرقي شمالي في كل سطر)","Point size must be more than 0": "حجم النقطة لازم يكون أكبر من صفر","Text height must be more than 0": "ارتفاع النص لازم يكون أكبر من صفر","Text height must be a number greater than 0": "ارتفاع النص لازم يكون رقم أكبر من صفر","Type the text first": "اكتب النص أولاً","This is the last open drawing": "هذا آخر رسم مفتوح","Touch & drag crosshair (Auto-Snap ON)": "المس واسحب علامة التقاطع (الالتقاط التلقائي مفعّل)","YOUR DEFAULTS SAVED ON THIS DEVICE": "تم حفظ افتراضياتك على هذا الجهاز","Move the cursor in the direction first, then type the distance.": "حرّك المؤشر في الاتجاه أولاً ثم اكتب المسافة.","pick a first point before Dist+Az": "اختر نقطة أولى قبل المسافة والسمت","pick a first point before dE/dN": "اختر نقطة أولى قبل فرق الشرقي والشمالي","new length is zero, cancelled": "الطول الجديد صفر، تم الإلغاء","reference length is zero, cancelled": "الطول المرجعي صفر، تم الإلغاء","nothing added": "لم يُضف شيء","moved": "تم النقل","non-finite coordinate": "إحداثي غير صالح","SAVE FAILED (storage full?)": "فشل الحفظ (المساحة ممتلئة؟)","Tap on screen": "اضغط على الشاشة","No closed shape (Polygon, Rectangle, Circle) in the selection": "لا يوجد شكل مغلق (مضلع، مستطيل، دايرة) في التحديد","No closed shapes on the board (Polygon, Rectangle, Circle)": "لا توجد أشكال مغلقة على اللوحة (مضلع، مستطيل، دايرة)","No parcel inside the outer parcel at tap (a hole outside it is ignored)": "لا توجد قطعة داخل القطعة الخارجية عند اللمس (الفتحة خارجها تُتجاهل)","That parcel is not inside the outer parcel (a hole outside it is ignored)": "هذه القطعة ليست داخل القطعة الخارجية (تُهمل الفتحة الواقعة خارجها)","No shape at the tap. Tap inside a parcel that lies inside the outer one": "لا يوجد شكل عند اللمس. اضغط داخل قطعة واقعة داخل القطعة الخارجية"};
    Object.keys(CMDARX).forEach(k => { CMDAR[k] = CMDARX[k]; });
    window.SC_arCmd = function (t) { t = String(t || '').trim().toUpperCase(); return CMDAR[t] || ''; };
    Object.assign(AR, {'SAVE AS / حفظ باسم': 'حفظ باسم', 'Height / Depth (m), negative = cut, 0 = off': 'الارتفاع أو العمق (م)، القيمة السالبة = قطع، 0 = إيقاف', 'SAVE AS': 'حفظ باسم'});
    // v300.3 (Main 15:00): the 20 strings that stayed English in Arabic mode. Each key is the EXACT text the app
    // sends (captured from #cmdPrompt in the live DOM, no ' - Edit > Copy' hint suffix), so the lookup always hits.
    const _n20 = t => String(t || '').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim();
    const PROMPT20 = {};
    [
        ['COPY: SELECT items (tap, or drag a window); COPY continues by itself', 'نسخ: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر نسخ يكمل تلقائيًا'],
        ['ROTATE: SELECT items (tap, or drag a window); ROTATE continues by itself', 'تدوير: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر تدوير يكمل تلقائيًا'],
        ['MIRROR: SELECT items (tap, or drag a window); MIRROR continues by itself', 'مرآة: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر مرآة يكمل تلقائيًا'],
        ['SCALE: SELECT items (tap, or drag a window); SCALE continues by itself', 'تحجيم: حدد العناصر (بلمسة، أو اسحب إطارًا)؛ الأمر تحجيم يكمل تلقائيًا'],
        ['JOIN: tap the lines / polylines to join (2 or more), then tap FINISH - continues by itself', 'دمج: اضغط الخطوط أو الخطوط المتعددة المراد دمجها (اثنان أو أكثر)، ثم اضغط إنهاء - يكمل تلقائيًا'],
        ['Precision: 4 decimals (display only)', 'الدقة: 4 خانات عشرية (للعرض فقط)'],
        ['GPS BLOCKED: this browser has no location permission for this page. Open the browser Site settings > Location > Allow. [code 1]', 'GPS BLOCKED: لا يوجد إذن موقع لهذه الصفحة في المتصفح. افتح إعدادات الموقع في المتصفح > Location > Allow. [code 1]'],
        ['AREA: Tap each parcel (closed shape), then FINISH (appears after the first parcel)', 'مساحة: اضغط كل قطعة (شكل مغلق)، ثم اضغط إنهاء (يظهر بعد أول قطعة)'],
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
    Object.assign(AR, {'Check Duplicates': 'فحص التكرارات', 'Point Size': 'حجم النقطة', 'Traverse': 'المضلع', 'Leveling': 'المناسيب'});
    Object.assign(AR, {'Check Duplicates': 'فحص التكرارات', 'Point Size': 'حجم النقطة', 'Traverse': 'المضلع', 'Leveling': 'المناسيب'});    window.SC_arPrompt = function (t) {
        t = String(t || '').trim(); if (!t || /[\u0600-\u06FF]/.test(t)) return '';
        { const _e = PROMPT20[t] || PROMPT20[_n20(t)]; if (_e) return _e; }
        for (let fi = 0; fi < PRFULL.length; fi++) { const fm = PRFULL[fi][0].exec(t); if (fm) { const fv = (typeof PRFULL[fi][1] === 'function') ? PRFULL[fi][1].apply(null, fm) : PRFULL[fi][1]; if (fv) return fv; } }
        let o = t, hit = 0, pre = '';
        /* v3297 (Main 08:20): the head - command name plus its step marker - is looked up in CMDAR whatever its
           case, so a line the app writes as 'Line [2/2]: ...' or 'CIRCLE-DIA [2/2]: ...' comes out wholly Arabic.
           A head with no CMDAR entry keeps today's behaviour exactly: the tail rules still get their chance. */
        { const m = o.match(/^([A-Za-z][A-Za-z0-9 \/\-]{1,22}?)\s*(\[[^\]]*\])?\s*:\s*/);
          if (m) { const _hc = CMDAR[m[1].trim().toUpperCase()]; if (_hc) { pre = _hc + (m[2] ? ' ' + m[2] : '') + ': '; o = o.slice(m[0].length); hit++; } } }
        { const k = o.trim(); if (ARP[k]) { o = ARP[k]; hit++; } else { for (let i = 0; i < PRX.length; i++) { const r = PRX[i][0]; r.lastIndex = 0; if (r.test(o)) { r.lastIndex = 0; o = o.replace(r, PRX[i][1]); hit++; } } } }
        // v266: never hand back a half-translated line - if Latin words are left, show the English alone
        const ACR = /\b(GPS|DXF|JSON|ZIP|PDF|CSV|TXT|KML|GPX|SDR|GSI|XML|SCAD|UTM|OCR|DWG|APK|P1|P2|P3|ID|3D|2D|DMS|LIST|QSAVE|ORTHO|SNAP|GRID|ZOOM|PLOT|HATCH|AREA|DIST|POINT|LINE|POLYLINE|CIRCLE|RECTANGLE|LEADER|TEXT|AZIMUTH|TRAVERSE|LEVELING|OFFSET|COPY|MOVE|ROTATE|UNDO|REDO|SAVE|OPEN|NEW)\b/g;
        if (hit && /(^|[^A-Za-z])[A-Za-z]{2,}([^A-Za-z]|$)/.test(o.replace(/\[[^\]]*\]/g, '').replace(ACR, ' '))) return '';
        return hit ? (pre + o) : '';
    };
    Object.assign(AR, {"Settings": "الإعدادات", "Display": "العرض", "Top icon row": "صف الأيقونات العلوي", "Bottom tabs": "التبويبات السفلية", "Appearance": "المظهر", "Main screen": "الشاشة الرئيسية", "Light": "فاتح", "Dark": "داكن", "Drawing board": "لوحة الرسم", "High Contrast": "تباين عالٍ", "Drawing display": "عرض الرسم", "Default": "افتراضي", "Off": "إيقاف", "Normal": "عادي", "Medium": "متوسط", "Thick": "سميك", "App": "التطبيق", "Layout": "التخطيط", "Lock layout": "قفل التخطيط", "Reset layout": "إعادة ضبط التخطيط", "Loupe (magnifier)": "العدسة (المكبّر)", "Show loupe when holding in a draw command": "إظهار العدسة عند الضغط المطوّل في أمر الرسم", "Help": "مساعدة", "Locked by default so a touch never moves a button. Turn Lock OFF to rearrange: drag any button (top row, left commands, Draw, Edit, Precision, GPS POINT / ID POINT / DIST) anywhere on the board.": "مقفل افتراضياً حتى لا يحرّك اللمس أي زر. أوقف القفل لإعادة الترتيب: اسحب أي زر إلى أي مكان على اللوحة."});
    Object.assign(AR, {"Point ID": "رقم النقطة", "Elevation (Z)": "المنسوب (Z)", "Code (Optional)": "الكود (اختياري)", "Coordinates": "إحداثيات", "Easting (E)": "الإحداثي الشرقي (E)", "Northing (N)": "الإحداثي الشمالي (N)"});
    Object.assign(AR, {"Background": "الخلفية", "Grid (squares)": "الشبكة (مربعات)", "On": "تشغيل", "Grid color": "لون الشبكة", "Line weight": "سمك الخط"});
    Object.assign(AR, {"Layers & Selection Manager": "مدير الطبقات والتحديد", "Auto (each command uses its own layer)": "تلقائي (كل أمر يستخدم طبقته)", "+ Add": "+ إضافة", "Select on Screen": "تحديد على الشاشة", "Select Similar": "تحديد المتشابه", "Assign Layer": "تعيين طبقة", "Clear Sel": "مسح التحديد", "Selected Items": "العناصر المحددة", "Zone": "النطاق", "GPS On-Off": "تشغيل/إيقاف GPS", "Save GPS Point": "حفظ نقطة GPS", "Readings": "القراءات", "Go to my location": "الذهاب إلى موقعي", "GPS Test": "اختبار GPS", "Min accuracy": "أقل دقة", "Auto-record": "تسجيل تلقائي"});
    Object.assign(AR, {"Formation": "التشكيل", "Grid": "الشبكة", "Import file": "استيراد ملف", "Plot origin (optional, for PLOT)": "أصل الرسم (اختياري، للرسم)", "CALCULATE": "احسب", "Coordinate Converter": "محول الإحداثيات", "Zone": "النطاق", "DATA": "البيانات", "Choose file": "اختيار ملف", "Template": "قالب", "No data yet. Type, paste or choose a file.": "لا توجد بيانات بعد. اكتب أو الصق أو اختر ملفاً.", "FORMAT": "الصيغة", "Lat/Lon to UTM": "خط العرض/الطول إلى UTM", "UTM to Lat/Lon": "UTM إلى خط العرض/الطول", "Swap the two columns": "تبديل العمودين", "CONVERT": "حوّل"});
    Object.assign(AR, {"Import Text": "استيراد النص", "Text Options...": "خيارات النص...", "Save As / Export": "حفظ باسم / تصدير", "What to save": "ما الذي سيُحفظ", "Format": "الصيغة", "File name": "اسم الملف", "Save location": "مكان الحفظ", "Everything": "الكل", "Selected Only": "المحدد فقط", "Visible Layers": "الطبقات المرئية", "Points Only": "النقاط فقط", "Choose Layers...": "اختيار الطبقات...", "SAVE": "حفظ", "Project": "مشروع", "Excel": "إكسل", "AutoCAD": "أوتوكاد", "Google Earth": "جوجل إيرث", "Google Earth zipped": "جوجل إيرث مضغوط", "Leica": "ليكا", "Sokkia": "سوكيا", "Text": "نص", "XYZ": "XYZ", "Points": "نقاط", "GeoJSON": "GeoJSON", "GPS": "GPS", "JSON": "JSON", "LandXML": "LandXML", "Drawing": "رسم", "Image": "صورة", "Shapefile": "شيب فايل", "Coordinate System / Zone:": "نظام الإحداثيات / النطاق:", "Save As (.scad)": "حفظ باسم (.scad)", "Check Dup": "فحص التكرار", "Easting": "الشرقي", "Northing": "الشمالي", "Code": "الكود", "Elevation": "المنسوب", "Point Size": "حجم النقطة", "Point Style (PDMODE)": "نمط النقطة (PDMODE)", "Point Color": "لون النقطة", "fixed size, does not change when you zoom": "حجم ثابت لا يتغير مع التكبير", "size in meters, grows and shrinks with zoom": "الحجم بالمتر، يكبر ويصغر مع التكبير", "Apply": "تطبيق", "Duplicate Points Found (< 5 mm)": "نقاط مكررة (< 5 مم)", "CHECK DUPLICATES": "فحص التكرار"});
    const PREF = [["Existing levels: one grid ROW", "المناسيب الحالية: صف واحد من الشبكة في كل سطر، القيم مفصولة بمسافة"], ["Expected order:", "الترتيب المتوقع:"]];
    PREF.push.apply(PREF, [["Or choose a file", "أو اختر ملفًا ⁦(CSV, TXT, DXF, KML, GeoJSON, GPX, SDR, GSI, XML, ZIP, SCAD)⁩"], ["Best available:", "الأفضل المتاح: منتقي المجلد أو المشاركة أو التنزيل."], ["Like AutoCAD PDMODE", "مثل PDMODE / PDSIZE في أوتوكاد. حجم النقطة المخزن في DWG لا يُقرأ."]]);
    Object.assign(AR, {"Auto (best)": "تلقائي (الأفضل)", "Choose Folder": "اختيار مجلد", "Share via Apps": "مشاركة عبر التطبيقات", "Quick Download": "تنزيل سريع"});
    Object.assign(AR, {"No": "م", "Type": "النوع", "Layer": "الطبقة", "Area m²": "المساحة م²", "Perim. m": "المحيط م", "TOTAL": "الإجمالي", "Save CSV": "حفظ CSV", "Export CSV": "تصدير CSV", "Import CSV": "استيراد CSV", "Circle": "دائرة", "Rectangle": "مستطيل", "Polyline": "خط متعدد", "Volume m³": "الحجم م³"});
    const SEL = '.sc-hm-opt b,#hmPlusMenu button,.sc-hm-nav span,#modalBody td,#modalBody b,#modalBody label,#modalBody th,#modalBody small,.sc-set-title,.sc-note,.sc-set-title,.sc-fm-lbl,.sc-fbtn,.sc-chip,.cv2-note,#modalBody span,#modalBody .m-btn,#modalTitle,#modalBody .m-btn,#modalBody b,#modalBody div:not(:has(*)),.sc-sp-body span,.sc-sp-gt,.sc-hm-title,.sc-sp-ht,.sc-sp-th,.sc-sp-dd,.sc-sp-body .sc-note,.sc-sp-body .sc-hm-btn,.sc-hm-dt,.sc-hm-btn,.sc-hm-opt,.sc-hm-dlg label,.sc-st-lb,.sc-hm-tab,.sc-hm-empty,.sc-tb-lb,.sc-dk-lb,.fab-btn .lb,#scBtnColor span:last-child,#scBtnSize span:last-child,#scBtnText span:last-child,#scCmdBar button';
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
            if (e.tagName === 'TD' && !/^[A-Za-z]/.test((e.textContent || '').trim())) { e.removeAttribute('data-ar'); return; }
            if (e.tagName === 'B' && e.parentElement && !e.closest('.sc-hm-opt') && e.parentElement.textContent.trim() !== (e.textContent || '').trim()) { e.removeAttribute('data-ar'); return; }
            const t = (e.textContent || '').trim(); let a = AR[t];
            if (!a) { let m;
                if ((m = /^(\d+) - (.+)$/.exec(t)) && AR[m[2]]) a = m[1] + ' - ' + AR[m[2]];
                else if ((m = /^(.+?) (\(\.\w+\))$/.exec(t)) && AR[m[1]]) a = AR[m[1]]; /* v3280 (dev 03:04): the extension is already in the English line, so repeating it in the Arabic line read as a duplicate
                   («Project (.scad)(scad) مشروع»). The Arabic line now carries the name only. */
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
        /* v3297 (Main 08:20/08:23): the last fallback used to keep the English command name in front of an Arabic
           sentence - that one line is the source of every mixed prompt (Line [2/2], Move:, Extend:, CHAINAGE:, Perp
           Offset:). The head is now translated by the same CMDAR table the dock uses; when CMDAR has no entry for the
           head the line keeps exactly the text it shows today. */
        if (!a && window.SC_arPrompt) { const m = /^([A-Za-z][A-Za-z0-9\-\/ ]{1,22}?)((?: \[\d\/\d\])?):\s+(.+)$/.exec(t);
          if (m) { const r = window.SC_arPrompt(m[3]); if (r) { let _hd = ''; try { _hd = (window.SC_arCmd && window.SC_arCmd(m[1])) || ''; } catch (e) { _hd = ''; } a = (_hd || m[1]) + m[2] + ': ' + r; } } }
        if (a && a !== t) { if (p.getAttribute('data-ar') !== a) p.setAttribute('data-ar', a); }
        else if (p.hasAttribute('data-ar')) p.removeAttribute('data-ar');
    } catch (_) { } }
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
  var PHR_AR = [[/Area of Selected/g, 'المنطقة المحددة'], [/Area of selected/g, 'المنطقة المحددة'], [/Tap on the drawing/gi, 'اضغط على الرسم']];
  var UM15 = { 'not declared': 'غير معلنة', 'metres': 'متر', 'meters': 'متر', 'feet': 'قدم', 'inches': 'بوصة', 'millimetres': 'مليمتر', 'centimetres': 'سنتيمتر' };
  var MIX = [[/DXF IMPORTED: (\d+) ENTIT(?:Y|IES) \(units: ([^)]+)\)/g, function (mm, n, u) { var _u = UM15[String(u).trim()] || String(u).trim(); return 'تم استيراد DXF: ' + n + ' ' + (n === '1' ? 'عنصر' : 'عناصر') + ' (الوحدات: ' + _u + ')'; }],
    [/WARNING: coordinates look like UTM ([^,]+), drawing is UTM ([^ ]+) - check before saving/g, 'تحذير: الإحداثيات تبدو UTM $1، والرسم UTM $2 - راجع قبل الحفظ'],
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
      _op0.style.setProperty('width','45px','important'); _op0.style.setProperty('height','31px','important'); _op0.style.setProperty('padding','0','important'); _op0.style.setProperty('font-size','9.5px','important');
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
    var o = document.getElementById('scOrthoPill'); if (o) { o.style.setProperty('width','45px','important'); o.style.setProperty('min-width','45px','important'); o.style.setProperty('max-width','45px','important'); o.style.setProperty('height','31px','important'); o.style.setProperty('min-height','31px','important'); o.style.setProperty('max-height','31px','important'); }
    var z = document.getElementById('scZoneChip'); if (z) { if (z.style.marginTop !== '-6px') z.style.setProperty('margin-top','-6px','important'); }
    var _sn = document.getElementById('snapStatus'); if (_sn) { try { var _on1 = (typeof snapConfig !== 'undefined') ? (snapConfig.enabled !== false) : true;
      document.documentElement.setAttribute('data-snap-off', _on1 ? '0' : '1');
      _sn.style.setProperty('color', _on1 ? '#3fb950' : '#ff4d4d', 'important'); _sn.style.setProperty('border-color', _on1 ? '#3fb950' : '#ff4d4d', 'important'); } catch(e){} }
    try { var _cd = document.getElementById('coordDisplay'), _ot = document.getElementById('scOrthoPill');
      if (_cd && _ot) { var _cb = _cd.getBoundingClientRect(); var _ob = _ot.getBoundingClientRect();
        if (_ob.top < _cb.bottom + 3 && _ob.bottom > _cb.top) { _ot.style.setProperty('top', Math.round(_cb.bottom + 4) + 'px', 'important'); } } } catch(e){}
  } catch(e){} }, 400);
  } catch(e){}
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
