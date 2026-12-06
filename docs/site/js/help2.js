// StakeCAD Survey - help (?) for Labels, Layers, Points, COGO, Area and file buttons where data is saved/imported.
(function () {
    const $ = id => document.getElementById(id);
    const sec = (t, x) => '<h4>' + t + '</h4><p>' + x + '</p>';
    // ---- help overlay (English + Arabic per section) ----
    // Each section is shown in English then Arabic, section by section (both languages next to each other). Falls back to the old two-block layout if sections do not pair up.
    function bilingual(en, ar) {
        const A = document.createElement('div'), B = document.createElement('div'); A.innerHTML = en; B.innerHTML = ar;
        const ha = A.querySelectorAll('h4'), hb = B.querySelectorAll('h4');
        if (!ha.length || ha.length !== hb.length) return '<div class="h2en" style="direction:ltr;text-align:left">' + en + '</div><hr style="border-color:#30363d"><div class="h2ar sc-ar-only" lang="ar" style="direction:rtl;text-align:right">' + ar + '</div>';
        let out = '';
        for (let i = 0; i < ha.length; i++) {
            out += '<div class="h2en" style="direction:ltr;text-align:left">' + ha[i].outerHTML + ha[i].nextElementSibling.outerHTML + '</div>' +
                '<div class="h2ar sc-ar-only" lang="ar" style="direction:rtl;text-align:right">' + hb[i].outerHTML + hb[i].nextElementSibling.outerHTML + '</div><hr style="border-color:#30363d">';
        }
        return out;
    }
    function showHelp(en, ar) {
        en = (en == null ? '' : String(en)); ar = (ar == null ? '' : String(ar)); // v273: a missing text is empty, never the word "undefined"
        if (!en && !ar) { en = '<h4>Help</h4><p>No help text for this screen.</p>'; ar = '<h4>مساعدة</h4><p>لا يوجد شرح لهذه الشاشة.</p>'; }
        const old = $('scHelp2'); if (old) old.remove();
        const p = document.createElement('div'); p.id = 'scHelp2'; p.setAttribute('data-no-i18n', '1');
        p.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:100060;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center';
        p.innerHTML = '<div class="h2box" style="width:min(92vw,400px);max-height:86vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#161b22;border:1px solid #58a6ff;border-radius:14px;padding:12px;color:#e6edf3;font-size:12px;line-height:1.55">' +
            '<button type="button" id="scHelp2X" class="m-btn blue" style="width:100%;min-height:44px">Close<span class="sc-ar-only"> / إغلاق</span></button>' +
            bilingual(en, ar) + '</div>';
        p.querySelectorAll('h4').forEach(h => { h.style.cssText = 'color:#58a6ff;margin:10px 0 3px;font-size:13px'; });
        p.querySelectorAll('p,li').forEach(h => { h.style.cssText = 'margin:2px 0;font-size:12px'; });
        document.body.appendChild(p);
        $('scHelp2X').onclick = () => p.remove(); p.addEventListener('click', e => { if (e.target === p) p.remove(); });
    }
    window.SC_showHelp = showHelp;
    function qBtn(fn, style) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'sc-help2'; b.textContent = '?'; b.title = 'Help / مساعدة'; b.setAttribute('aria-label', 'Help');
        b.style.cssText = 'width:44px;height:44px;min-width:44px;border-radius:22px;border:1px solid #58a6ff;background:#161b22;color:#58a6ff;font-size:19px;font-weight:bold;padding:0;' + (style || '');
        b.onclick = e => { e.stopPropagation(); e.preventDefault(); fn(); }; return b;
    }
    // ---- help texts ----
    const D = {};
    D.labels = [
        sec('Labels: what it does', 'Chooses what is written next to every point and how big it is. Changes show on the drawing at once.') +
        sec('Line 1 / 2 / 3', 'Line 1 = Code, Line 2 = Name (point ID), Line 3 = Elevation Z. Tick a line to show it. The color square beside it sets that line color. A field the point does not have is skipped.') +
        sec('Size (px, Fixed Pixels)', 'The text keeps the same size on the screen at any zoom. Moving it switches the labels to fixed size.') +
        sec('Height (m, Auto-Scale)', 'The text has a real height in meters, so it grows when you zoom in. Quick height gives common values. Moving it switches the labels to auto-scale.') +
        sec('Line spacing, Offset X / Y', 'Space between the lines, and the shift of the label from the point in pixels.') +
        sec('Bold text', 'Draws the label in bold.') +
        sec('OK / Cancel', 'OK keeps the settings. Cancel (or tapping outside) puts back the settings you had before.') +
        sec('File', 'Save setup writes the label settings to a file. Load setup reads such a file back.') +
        sec('Example', 'Tick Name and Z only, set Size 12 px: every point shows its ID and level, 12 px high.'),
        sec('الملصقات (Labels): ماذا تفعل', 'تختار ما يُكتب بجانب كل نقطة وحجمه. التغييرات تظهر على الرسم فورًا.') +
        sec('السطر 1 / 2 / 3', 'السطر 1 = الكود، السطر 2 = الاسم (رقم النقطة)، السطر 3 = المنسوب Z. علّم السطر لإظهاره. المربع الملون بجانبه يحدد لون السطر. الحقل غير الموجود في النقطة يُتخطى.') +
        sec('الحجم (px بكسل ثابت)', 'النص يبقى بنفس الحجم على الشاشة مهما كبّرت. تحريكه يحوّل الملصقات إلى حجم ثابت.') +
        sec('الارتفاع (م، تكبير تلقائي)', 'للنص ارتفاع حقيقي بالمتر فيكبر عند التكبير. الارتفاع السريع يعطي قيمًا شائعة. تحريكه يحوّل الملصقات إلى تكبير تلقائي.') +
        sec('تباعد السطور، الإزاحة X / Y', 'المسافة بين السطور، وإزاحة الملصق عن النقطة بالبكسل.') +
        sec('خط عريض', 'يرسم الملصق بخط عريض.') +
        sec('موافق / إلغاء', 'موافق يحفظ الإعدادات. إلغاء (أو الضغط خارج النافذة) يرجّع الإعدادات السابقة.') +
        sec('الملف', 'Save setup يكتب إعدادات الملصقات في ملف. Load setup يقرأ ملفًا كهذا.') +
        sec('مثال', 'علّم الاسم وZ فقط واضبط الحجم 12 px: كل نقطة تُظهر رقمها ومنسوبها بارتفاع 12 بكسل.')];
    D.layers = [
        sec('Layers & Selection: what it does', 'Controls the layers of the drawing and moves selected items between them.') +
        sec('Layer list', 'Each row shows the layer name in its color and how many items it holds. VISIBLE / HIDDEN switches the layer on or off on the drawing.') +
        sec('New layer: name, color, + Add', 'Type a name (it is made UPPER CASE), pick a color, tap + Add.') +
        sec('Selected Items', 'Shows how many items are selected. Select on Screen lets you tap items on the drawing. Select Similar adds every item with the same type, layer and color (text: same height) as the selected ones.') +
        sec('Assign Layer', 'Moves all selected items to the layer chosen in the list. Undo is available.') +
        sec('Clear Sel / Close', 'Clear Sel empties the selection. Close shuts the window.') +
        sec('File', 'Export CSV saves the layer list (name, color, visible, item count). Import CSV adds or updates layers from such a file (name, color, visible).') +
        sec('Example', 'Select 5 points on screen, choose layer STAKE, tap Assign Layer.'),
        sec('الطبقات والتحديد: ماذا تفعل', 'تتحكم في طبقات الرسم وتنقل العناصر المحددة بينها.') +
        sec('قائمة الطبقات', 'كل صف يعرض اسم الطبقة بلونها وعدد عناصرها. VISIBLE / HIDDEN تظهر الطبقة أو تخفيها على الرسم.') +
        sec('طبقة جديدة: الاسم واللون و + Add', 'اكتب اسمًا (يتحول إلى حروف كبيرة)، اختر لونًا، اضغط + Add.') +
        sec('العناصر المحددة', 'يعرض عدد العناصر المحددة. Select on Screen تتيح لك الضغط على العناصر في الرسم. Select Similar تضيف كل عنصر له نفس النوع والطبقة واللون (النص: نفس الارتفاع) مثل المحدد.') +
        sec('Assign Layer', 'تنقل كل العناصر المحددة إلى الطبقة المختارة في القائمة. التراجع متاح.') +
        sec('Clear Sel / Close', 'Clear Sel تفرّغ التحديد. Close تغلق النافذة.') +
        sec('الملف', 'Export CSV يحفظ قائمة الطبقات (الاسم واللون والظهور وعدد العناصر). Import CSV يضيف أو يحدّث الطبقات من ملف كهذا (الاسم، اللون، الظهور).') +
        sec('مثال', 'حدّد 5 نقاط على الشاشة، اختر الطبقة STAKE، اضغط Assign Layer.')];
    D.points = [
        sec('Points (Project Data): what it does', 'The table of all points in the project, with the project save buttons.') +
        sec('Coordinate System / Zone', 'Sets the zone used for the project (for example UTM 35N). It changes the zone, it does not move the points.') +
        sec('Save', 'Saves the project on this device. It is restored when you open the app again.') +
        sec('Save As (.scad)', 'Writes the full project to a file, so you can choose where it goes and share it.') +
        sec('New', 'Clears everything and starts an empty project. Use Save As first if you need the old one.') +
        sec('Check Dup', 'Finds points that are doubled (same place).') +
        sec('Table', 'ID, Easting, Northing, Z, Code of every point.') +
        sec('File', 'Import file opens the Import window (CSV, TXT, DXF, KML and more). Export CSV saves this table as ID,E,N,Z,Code.'),
        sec('النقاط (بيانات المشروع): ماذا تفعل', 'جدول بكل نقاط المشروع مع أزرار حفظ المشروع.') +
        sec('نظام الإحداثيات / النطاق', 'يحدد النطاق المستخدم للمشروع (مثل UTM 35N). يغيّر النطاق ولا يحرّك النقاط.') +
        sec('Save', 'يحفظ المشروع على هذا الجهاز ويُستعاد عند فتح التطبيق مرة أخرى.') +
        sec('Save As (.scad)', 'يكتب المشروع كاملًا في ملف، فتختار مكانه وتشاركه.') +
        sec('New', 'يمسح كل شيء ويبدأ مشروعًا فارغًا. استخدم Save As أولًا إن احتجت القديم.') +
        sec('Check Dup', 'يجد النقاط المكررة (في نفس المكان).') +
        sec('الجدول', 'الرقم وE وN وZ والكود لكل نقطة.') +
        sec('الملف', 'Import file يفتح نافذة الاستيراد (CSV وTXT وDXF وKML وغيرها). Export CSV يحفظ هذا الجدول بصيغة ID,E,N,Z,Code.')];
    D.areaCoords = [
        sec('Area by Coordinates', 'Type or paste the corners of a parcel and get area and perimeter.') +
        sec('Input', 'One corner per line: E N. A name before them is allowed (ID E N). A third number (Z) is ignored. Order the corners around the parcel. At least 3 corners.') +
        sec('Calculate', 'Shows area (m²), perimeter (m) and Egyptian units (Fed, Kirat, Sahm; 1 Fed = 4200.833 m²). With a Height / Depth set, it also shows Volume = Area x Height.') +
        sec('Calculate and draw on board', 'Same, and draws the parcel as a closed polyline on layer AREA.') +
        sec('File', 'Paste reads the clipboard. Import file reads a CSV or TXT. Save CSV writes the corners as ID,E,N.') +
        sec('Example', '0 0, 50 0, 50 30, 0 30 gives 1500 m² and perimeter 160 m.'),
        sec('المساحة بالإحداثيات', 'اكتب أو الصق أركان القطعة لتحصل على المساحة والمحيط.') +
        sec('الإدخال', 'ركن في كل سطر: E N. يجوز اسم قبلهما (الرقم E N). الرقم الثالث (Z) يُهمل. رتّب الأركان حول القطعة. 3 أركان على الأقل.') +
        sec('Calculate', 'يعرض المساحة (م²) والمحيط (م) والوحدات المصرية (فدان، قيراط، سهم؛ الفدان = 4200.833 م²). مع تحديد الارتفاع أو العمق يعرض أيضًا الحجم = المساحة × الارتفاع.') +
        sec('Calculate and draw on board', 'نفس الشيء ويرسم القطعة كخط متعدد مغلق في طبقة AREA.') +
        sec('الملف', 'Paste يقرأ الحافظة. Import file يقرأ ملف CSV أو TXT. Save CSV يكتب الأركان بصيغة ID,E,N.') +
        sec('مثال', '0 0 و50 0 و50 30 و0 30 تعطي 1500 م² ومحيط 160 م.')];
    D.endArea = [
        sec('End Area Volumes', 'Volume of earthworks between cross-sections along a road or channel.') +
        sec('Input', 'One section per line: Station and Area (m²). Sections are sorted by station.') +
        sec('Rule', 'Volume between two sections = (A1 + A2) / 2 x distance between the stations. The total is the sum.') +
        sec('File', 'Paste, Import file and Save CSV (sections with the volume of each interval).') +
        sec('Example', '0 12.5 and 20 15.0 gives (12.5 + 15) / 2 x 20 = 275 m³.'),
        sec('كميات المساحات الطرفية', 'حجم أعمال الحفر بين القطاعات العرضية على طريق أو قناة.') +
        sec('الإدخال', 'قطاع في كل سطر: المحطة والمساحة (م²). تُرتّب القطاعات حسب المحطة.') +
        sec('القاعدة', 'الحجم بين قطاعين = (A1 + A2) / 2 × المسافة بين المحطتين. الإجمالي هو المجموع.') +
        sec('الملف', 'Paste وImport file وSave CSV (القطاعات مع حجم كل فترة).') +
        sec('مثال', '0 12.5 و20 15.0 تعطي (12.5 + 15) / 2 × 20 = 275 م³.')];
    D.areaMenu = [
        sec('Area', 'Choose a method. Height / Depth (m) is optional: when it is above 0, results also show Volume = Area x Height.') +
        sec('Pick Points', 'Tap the corners, then FINISH.') + sec('Boundary', 'Tap a closed polygon, rectangle or circle.') + sec('Multiple Parcels', 'Tap each closed shape, then FINISH. Shows each parcel and the total.'),
        sec('المساحة', 'اختر طريقة. الارتفاع أو العمق (م) اختياري: إذا زاد عن 0 تعرض النتائج أيضًا الحجم = المساحة × الارتفاع.') +
        sec('Pick Points', 'اضغط الأركان ثم FINISH.') + sec('Boundary', 'اضغط على مضلع أو مستطيل أو دائرة مغلقة.') + sec('Multiple Parcels', 'اضغط كل شكل مغلق ثم FINISH. يعرض كل قطعة والإجمالي.')];
    D.parcel = [
        sec('Parcel Table', 'Lists every closed shape on the drawing (polyline, rectangle, circle): type, layer, area and perimeter, then the total. With Height / Depth set it adds a Volume column. Save CSV writes the table to a file you choose.'),
        sec('جدول القطع', 'يسرد كل شكل مغلق في الرسم (خط متعدد ومستطيل ودائرة): النوع والطبقة والمساحة والمحيط ثم الإجمالي. مع تحديد الارتفاع أو العمق يضيف عمود الحجم. Save CSV يكتب الجدول في ملف تختاره.')];
    D.soAz = [
        sec('Stakeout (Azimuth & Dist)', 'Computes and plots a point from a base point, an azimuth and a distance.') +
        sec('Fields', 'Base Easting / Northing: the known point. Azimuth: decimal degrees, clockwise from North (90 = East). Horizontal Distance in meters.') +
        sec('Rule', 'E = E0 + D x sin(Az), N = N0 + D x cos(Az). The point is plotted with code SO_AZ.') +
        sec('Example', 'Base 1000, 2000, azimuth 90, distance 50 gives 1050, 2000.'),
        sec('التوقيع (سمت ومسافة)', 'يحسب نقطة وينزلها من نقطة أساس وسمت ومسافة.') +
        sec('الحقول', 'شرقي وشمالي الأساس: النقطة المعلومة. السمت: درجات عشرية مع عقارب الساعة من الشمال (90 = شرق). المسافة الأفقية بالمتر.') +
        sec('القاعدة', 'E = E0 + D × sin(Az)، N = N0 + D × cos(Az). تُنزَّل النقطة بالكود SO_AZ.') +
        sec('مثال', 'الأساس 1000، 2000 والسمت 90 والمسافة 50 تعطي 1050، 2000.')];
    D.soDl = [
        sec('Stakeout (Delta dE, dN)', 'Plots a point shifted from a base point by east and north amounts.') +
        sec('Fields', 'Base E, N. Delta E (+East / -West). Delta N (+North / -South), in meters.') +
        sec('Rule', 'E = E0 + dE, N = N0 + dN. Code SO_DL.') + sec('Example', 'Base 1000, 2000 with dE 5 and dN -3 gives 1005, 1997.'),
        sec('التوقيع (فرق شرقي وشمالي)', 'ينزّل نقطة مزاحة عن نقطة أساس بمقدار شرقي وشمالي.') +
        sec('الحقول', 'شرقي وشمالي الأساس. Delta E (+شرق / -غرب). Delta N (+شمال / -جنوب) بالمتر.') +
        sec('القاعدة', 'E = E0 + dE، N = N0 + dN. الكود SO_DL.') + sec('مثال', 'الأساس 1000، 2000 مع dE = 5 وdN = -3 يعطي 1005، 1997.')];
    D.resect = [
        sec('2-Point Distance Resection', 'Finds your station when you know two points and measured the distance to each.') +
        sec('Fields', 'E1, N1 and D1 for point 1. E2, N2 and D2 for point 2. Distances in meters.') +
        sec('Result', 'Two circles cross in two places, so there are two solutions: Option A and Option B (points STN_A and STN_B). Pick the one on the correct side. If the distances cannot meet, it says the distances are invalid.') +
        sec('Example', 'P1 0,0 D1 5 and P2 6,0 D2 5 give 3,4 and 3,-4.'),
        sec('القطع العكسي بمسافتين', 'يجد محطتك عندما تعرف نقطتين وقست المسافة إلى كل منهما.') +
        sec('الحقول', 'E1 وN1 وD1 للنقطة 1. E2 وN2 وD2 للنقطة 2. المسافات بالمتر.') +
        sec('النتيجة', 'الدائرتان تتقاطعان في مكانين فيوجد حلان: Option A وOption B (النقطتان STN_A وSTN_B). اختر الحل في الجهة الصحيحة. إذا لم تلتقِ المسافتان يقول إن المسافات غير صحيحة.') +
        sec('مثال', 'P1 0,0 وD1 5 وP2 6,0 وD2 5 تعطي 3,4 و3,-4.')];
    D.gridvol = null; // registered in calc2.js
    // ---- folder help (commands that work on the drawing and ask in the prompt bar) ----
    const I = (en, ar) => ['<li><b>' + en[0] + '</b>: ' + en[1] + '</li>', '<li dir="rtl"><b>' + ar[0] + '</b>: ' + ar[1] + '</li>'];
    function list(title, titleAr, items) { return [sec(title, 'Tap the command, then follow the prompt line. Esc cancels.') + '<ul>' + items.map(i => i[0][0]).join('') + '</ul>', sec(titleAr, 'اضغط الأمر ثم اتبع سطر التعليمات. Esc يلغي.') + '<ul>' + items.map(i => i[1][0]).join('') + '</ul>']; }
    const it = (en, ar) => { const x = I(en, ar); return [[x[0]], [x[1]]]; };
    D.fArea = list('Area & Volume: every command', 'المساحة والكميات: كل الأوامر', [
        it(['Pick Points', 'tap the corners, then FINISH. Shows area, perimeter and Egyptian units.'], ['Pick Points', 'اضغط الأركان ثم FINISH. يعرض المساحة والمحيط والوحدات المصرية.']),
        it(['Boundary', 'tap a closed polygon, rectangle or circle. Shows its area and perimeter.'], ['Boundary', 'اضغط مضلعًا أو مستطيلًا أو دائرة مغلقة. يعرض مساحته ومحيطه.']),
        it(['Multiple Parcels', 'tap each closed shape, then FINISH. Shows every parcel and the total, and writes P1, P2... labels on layer AREA.'], ['Multiple Parcels', 'اضغط كل شكل مغلق ثم FINISH. يعرض كل قطعة والإجمالي ويكتب P1 وP2... في طبقة AREA.']),
        it(['Area of Selected', 'first select closed shapes, then run it. Gives the total of the selected ones.'], ['Area of Selected', 'حدّد أشكالًا مغلقة أولًا ثم شغّله. يعطي إجمالي المحدد.']),
        it(['Subtract Areas', 'tap the outer parcel, then each hole, then FINISH. Shows the net area (outer minus holes).'], ['Subtract Areas', 'اضغط القطعة الخارجية ثم كل فتحة ثم FINISH. يعرض الصافي (الخارجية ناقص الفتحات).']),
        it(['Area by Coordinates', 'type or paste E N corners. Its own ? explains it.'], ['Area by Coordinates', 'اكتب أو الصق أركان E N. زر ? الخاص به يشرحه.']),
        it(['Parcel Table', 'all closed shapes with areas, Save CSV.'], ['Parcel Table', 'كل الأشكال المغلقة مع المساحات وSave CSV.']),
        it(['Height / Depth', 'a number in meters (0 = off). When above 0 every area result also shows Volume = Area x Height.'], ['Height / Depth', 'رقم بالمتر (0 = إيقاف). إذا زاد عن 0 تعرض كل نتائج المساحة أيضًا الحجم = المساحة × الارتفاع.']),
        it(['Grid Volumes', 'cut and fill on a grid against a formation level. Its own ? explains it.'], ['Grid Volumes', 'حفر وردم على شبكة مقابل منسوب تشطيب. زر ? الخاص به يشرحه.']),
        it(['End Area Volumes', 'volume between cross-sections. Its own ? explains it.'], ['End Area Volumes', 'الحجم بين القطاعات. زر ? الخاص به يشرحه.'])]);
    D.fCogo = list('COGO: every command', 'COGO: كل الأوامر', [
        it(['Stakeout (Az & Dist)', 'dialog: base point, azimuth (decimal degrees from North), distance. Plots the point (SO_AZ).'], ['Stakeout (Az & Dist)', 'نافذة: نقطة الأساس والسمت (درجات عشرية من الشمال) والمسافة. تنزّل النقطة (SO_AZ).']),
        it(['Stakeout (Angle & Dist)', 'pick the station, pick the backsight, then type the turn angle to the right from the backsight (decimal degrees) and the horizontal distance. Plots SO_ANG.'], ['Stakeout (Angle & Dist)', 'اختر المحطة ثم النقطة الخلفية، ثم اكتب زاوية الدوران لليمين من الخلفية (درجات عشرية) والمسافة الأفقية. تنزّل SO_ANG.']),
        it(['Stakeout (Delta dE,dN)', 'dialog: base point and east / north shifts. Plots SO_DL.'], ['Stakeout (Delta dE,dN)', 'نافذة: نقطة الأساس وفروق الشرق والشمال. تنزّل SO_DL.']),
        it(['Stakeout (Offset 2-Pts)', 'pick P1 and P2 (the reference line), then type the distance from P1 toward P2 and the perpendicular offset (+ right, - left). Plots SO_OFF.'], ['Stakeout (Offset 2-Pts)', 'اختر P1 وP2 (خط المرجع) ثم اكتب المسافة من P1 نحو P2 والإزاحة العمودية (+ يمين، - يسار). تنزّل SO_OFF.']),
        it(['Stakeout (Line Sta/Off)', 'tap near an existing line, then type the station along it (from the line first point) and the offset (+ right, - left). Plots STA_OFF.'], ['Stakeout (Line Sta/Off)', 'اضغط قرب خط موجود ثم اكتب المحطة عليه (من أول نقطة في الخط) والإزاحة (+ يمين، - يسار). تنزّل STA_OFF.']),
        it(['Offset by Interval (Sta)', 'tap near a line, type the interval (m) and the offset. Creates points every interval from the start, plus the end point (code INTV, layer POINTS).'], ['Offset by Interval (Sta)', 'اضغط قرب خط واكتب الفاصل (م) والإزاحة. ينشئ نقاطًا كل فاصل من البداية مع نقطة النهاية (الكود INTV، طبقة POINTS).']),
        it(['Offset by Target Area', 'tap a base line, type the required area (m²) and the side R or L. Draws a rectangle on that side whose width = area / line length (layer DESIGN) and plots its two far corners.'], ['Offset by Target Area', 'اضغط خط أساس واكتب المساحة المطلوبة (م²) والجهة R أو L. يرسم مستطيلًا في تلك الجهة عرضه = المساحة / طول الخط (طبقة DESIGN) وينزل ركنيه البعيدين.']),
        it(['Perp Drop Pt on Line', 'pick the line start, the line end, then the point. Plots the foot of the perpendicular (PERP) and reports the offset. The line is treated as endless.'], ['Perp Drop Pt on Line', 'اختر بداية الخط ونهايته ثم النقطة. ينزّل أسفل العمود (PERP) ويعرض الإزاحة. الخط يُعتبر ممتدًا بلا نهاية.']),
        it(['Station & Offset Query', 'pick the line start, the line end, then any point. Shows its station along the line and its offset (Right or Left). Plots nothing.'], ['Station & Offset Query', 'اختر بداية الخط ونهايته ثم أي نقطة. يعرض محطتها على الخط وإزاحتها (يمين أو يسار). لا ينزّل شيئًا.']),
        it(['Divide Line (Equal)', 'tap a line, type the number of equal parts (2 or more). Plots the points between (code DIV), Z interpolated.'], ['Divide Line (Equal)', 'اضغط خطًا واكتب عدد الأجزاء المتساوية (2 أو أكثر). ينزّل النقاط بينها (الكود DIV) مع استيفاء Z.']),
        it(['Line-Line Intersect', 'pick line 1 start and end, then line 2 start and end. Lines are extended; plots the crossing (INT) and shows E, N. Parallel lines give a message.'], ['Line-Line Intersect', 'اختر بداية ونهاية الخط 1 ثم بداية ونهاية الخط 2. الخطان يمتدان؛ ينزّل نقطة التقاطع (INT) ويعرض E وN. الخطان المتوازيان يعطيان رسالة.']),
        it(['2-Point Resection', 'dialog: two known points and the distance to each. Gives two solutions (STN_A, STN_B). Its own ? explains it.'], ['2-Point Resection', 'نافذة: نقطتان معلومتان والمسافة إلى كل منهما. يعطي حلين (STN_A وSTN_B). زر ? الخاص به يشرحه.']),
        it(['Z-Interpolate', 'pick two points with known Z, then the target point; type Z1 and Z2 (the point Z is offered). Z is interpolated by horizontal distance. Plots Z_INT.'], ['Z-Interpolate', 'اختر نقطتين معلومتي Z ثم النقطة الهدف؛ اكتب Z1 وZ2 (يُقترح Z النقطة). يُستوفى Z حسب المسافة الأفقية. ينزّل Z_INT.'])]);
    D.fField = list('Field Modules', 'وحدات الحقل', [
        it(['Traverse', 'legs in, 4 steps (Input, Review, Check, Result), Bowditch or Transit. Its own ? explains it.'], ['Traverse', 'إدخال الأضلاع، 4 خطوات (إدخال، مراجعة، فحص، نتيجة)، Bowditch أو Transit. زر ? الخاص به يشرحه.']),
        it(['Leveling', 'Rise & Fall or HPC, checks, misclosure and adjusted RLs. Its own ? explains it.'], ['Leveling', 'Rise & Fall أو HPC، الفحوص وخطأ الإقفال والمناسيب المعدلة. زر ? الخاص به يشرحه.']),
        it(['Coord Converter', 'Lat/Lon and UTM, one point or a file. Its own ? explains it.'], ['Coord Converter', 'خط العرض/الطول وUTM، نقطة أو ملف. زر ? الخاص به يشرحه.'])]);
    D.fData = list('Data & Layers', 'البيانات والطبقات', [
        it(['Point Table (DATA)', 'all points with Save, Save As, New, Check Dup. Its own ? explains it.'], ['Point Table (DATA)', 'كل النقاط مع Save وSave As وNew وCheck Dup. زر ? الخاص به يشرحه.']),
        it(['Layers & Selection', 'layers on / off, new layer, select and assign. Its own ? explains it.'], ['Layers & Selection', 'تشغيل / إيقاف الطبقات، طبقة جديدة، تحديد ونقل. زر ? الخاص به يشرحه.']),
        it(['Check Duplicates', 'finds points placed twice at the same spot.'], ['Check Duplicates', 'يجد النقاط المنزلة مرتين في نفس المكان.'])]);
    // modal titles
    const R = window.SC_registerHelp;
    if (R) {
        R(/^Layers & Selection Manager/, D.layers[0], D.layers[1]); R(/^Project Data/, D.points[0], D.points[1]);
        R(/^Stakeout \(Azimuth/, D.soAz[0], D.soAz[1]); R(/^Stakeout \(Delta/, D.soDl[0], D.soDl[1]);
        R(/^2-Point Distance Resection/, D.resect[0], D.resect[1]); R(/^Parcel Table/, D.parcel[0], D.parcel[1]);
    }
    // ---- file helpers ----
    const say = t => { try { cmdPrompt.innerText = t; } catch (_) {} };
    const save = (txt, name, mime) => Promise.resolve(window.SC_saveFile(txt, name, mime || 'text/csv', 'auto')).then(m => say(String(m || ('SAVED ' + name))));
    async function readFile(accept) { return new Promise(res => { const f = document.createElement('input'); f.type = 'file'; f.accept = accept || '.csv,.txt,.dat,.xyz,.pts,.json,text/*'; f.onchange = async () => { const x = f.files[0]; if (!x) return res(null); try { res(window.SC_readText ? await window.SC_readText(x) : await x.text()); } catch (e) { alert('Could not read the file: ' + e.message); res(null); } }; f.click(); }); }
    async function readClip() { try { return await navigator.clipboard.readText(); } catch (_) { return null; } }
    function fbtn(label, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sc-fbtn m-btn'; b.textContent = label; b.style.cssText = 'flex:1 1 30%;min-height:44px;font-size:12px;padding:2px 4px'; b.onclick = fn; return b; }
    function fileRow(items, host, before) { if (host.querySelector('.sc-frow')) return; const r = document.createElement('div'); r.className = 'sc-frow'; r.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0'; items.forEach(i => r.appendChild(fbtn(i[0], i[1]))); if (before) host.insertBefore(r, before); else host.appendChild(r); }
    const numTxt = s => parseFloat(String(s).replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0)).replace(',', '.'));
    const csvq = s => '"' + String(s).replace(/"/g, '""') + '"';
    const taFile = (ta, nm, csvFn) => [['Paste / لصق', async () => { const t = await readClip(); if (t) { ta.value = t; ta.dispatchEvent(new Event('input')); } else { ta.focus(); say('PASTE INTO THE BOX'); } }],
        ['Import file / استيراد ملف', async () => { const t = await readFile(); if (t != null) { ta.value = t; ta.dispatchEvent(new Event('input')); } }],
        ['Save CSV / حفظ CSV', () => { const c = csvFn(); if (!c) { say('NOTHING TO SAVE'); return; } save(c, nm); }]];
    // per-dialog enhancement, run when a dialog appears
    function enhance(root) {
        // sc-hm-dlg dialogs
        root.querySelectorAll && root.querySelectorAll('.sc-hm-dlg').forEach(d => {
            if (d.dataset.h2) return; const dt = d.querySelector('.sc-hm-dt'), box = d.querySelector('.sc-hm-dbox'); if (!dt || !box) return;
            const t = dt.textContent; let key = null;
            if (d.querySelector('#acTxt') || /^Area by Coordinates/.test(t)) key = 'areaCoords'; else if (d.querySelector('#eaTxt') || /^End Area Volumes/.test(t)) key = 'endArea'; else if (/^Area \//.test(t)) key = 'areaMenu'; // v274: identify by the dialog's own fields, not its English title (the Arabic title never matched)
            if (!key) return; d.dataset.h2 = 1; box.style.position = 'relative'; dt.style.paddingRight = '46px';
            const q = qBtn(() => showHelp(D[key][0], D[key][1]), 'position:absolute;top:8px;right:8px;z-index:3'); box.appendChild(q);
            if (key === 'areaCoords') { const ta = d.querySelector('#acTxt'); fileRow(taFile(ta, 'AreaCorners.csv', () => { const rows = []; ta.value.split(/\r?\n/).forEach(l => { const k = l.trim().split(/[\s,;\t]+/).filter(Boolean); const nums = k.filter(x => /^[-+]?[\d\u0660-\u0669\u06F0-\u06F9.,]+$/.test(x)); const nn = (nums.length >= 3 && nums.length === k.length) ? nums.slice(1) : nums; if (nn.length >= 2) rows.push([nums.length >= 3 && nums.length === k.length ? k[0] : (k.length > nn.length ? k[0] : 'P' + (rows.length + 1)), numTxt(nn[0]), numTxt(nn[1])]); }); return rows.length ? 'ID,E,N\n' + rows.map(r => csvq(r[0]) + ',' + r[1] + ',' + r[2]).join('\n') + '\n' : ''; }), box, ta.nextSibling); }
            if (key === 'endArea') { const ta = d.querySelector('#eaTxt'); fileRow(taFile(ta, 'EndAreaVolumes.csv', () => { const rows = []; ta.value.split(/\r?\n/).forEach(l => { const n = l.trim().split(/[\s,;\t]+/).map(numTxt).filter(v => !isNaN(v)); if (n.length >= 2) rows.push({ s: n[0], a: n[1] }); }); if (rows.length < 2) return ''; rows.sort((x, y) => x.s - y.s); let tot = 0, c = 'From_Sta,To_Sta,Length_m,Volume_m3\n'; for (let k = 1; k < rows.length; k++) { const L = rows[k].s - rows[k - 1].s, v = (rows[k].a + rows[k - 1].a) / 2 * L; tot += v; c += rows[k - 1].s + ',' + rows[k].s + ',' + L.toFixed(3) + ',' + v.toFixed(3) + '\n'; } return c + 'TOTAL,,,' + tot.toFixed(3) + '\n'; }), box, ta.nextSibling); }
        });
        // labels dialog
        const lb = root.id === 'scLblDlg' ? root : (root.querySelector && root.querySelector('#scLblDlg'));
        if (lb && !lb.dataset.h2) {
            lb.dataset.h2 = 1; const box = lb.firstElementChild; box.style.position = 'relative'; const title = box.firstElementChild; if (title) title.style.paddingRight = '46px';
            box.appendChild(qBtn(() => showHelp(D.labels[0], D.labels[1]), 'position:absolute;top:8px;right:8px;z-index:3'));
            const K = 'sc_ptlabel2'; const ok = $('scLok');
            fileRow([['Save setup / حفظ الإعداد', () => save(localStorage.getItem(K) || JSON.stringify(window.SC_ptLabelCfg ? window.SC_ptLabelCfg() : {}), 'LabelSetup.json', 'application/json')],
                ['Load setup / فتح إعداد', async () => { const t = await readFile('.json,application/json,text/*'); if (t == null) return; try { const o = JSON.parse(t); if (typeof o !== 'object' || !o) throw 0; localStorage.setItem(K, JSON.stringify(o)); lb.remove(); try { render(); } catch (_) {} window.SC_openLabelFields(); say('LABEL SETUP LOADED'); } catch (_) { say('NOT A LABEL SETUP FILE'); } }]], box, ok);
        }
        // modals: layers / points / grid volumes
        const mb = $('modalBody');
        if (mb && root.contains && (root === document.body || root.contains(mb) || root.id === 'universalModal' || mb.contains(root))) modalFiles();
        // command panel head
        root.querySelectorAll && root.querySelectorAll('.sc-cmd-head').forEach(h => {
            if (h.querySelector('.sc-help2')) return; const p = h.querySelector('.sc-cmd-path'); if (!p) return;
            const last = p.textContent.split(' / ').pop().trim(); const key = { 'Area & Volume': 'fArea', 'COGO': 'fCogo', 'Field Modules': 'fField', 'Data & Layers': 'fData' }[last]; if (!key) return;
            const close = h.querySelector('.sc-cmd-close'); h.insertBefore(qBtn(() => showHelp(D[key][0], D[key][1]), 'flex:0 0 44px'), close);
        });
    }
    function modalFiles() {
        const mb = $('modalBody'), tt = ($('modalTitle') || {}).textContent || ''; if (!mb) return;
        const m = $('universalModal'); const ttl = (m && m.querySelector('h3,.modal-title,#modalTitle')) || null; const title = ttl ? ttl.textContent : tt;
        if (mb.querySelector('.sc-frow')) return;
        if (/^Layers & Selection/.test(title) || mb.querySelector('#newLayName')) {
            const last = mb.lastElementChild; fileRow([['Export CSV / تصدير CSV', () => { let c = 'Layer,Color,Visible,Items\n'; layers.forEach((v, k) => { c += csvq(k) + ',' + v.color + ',' + (v.visible ? 1 : 0) + ',' + entities.filter(x => x.layer === k).length + '\n'; }); save(c, 'Layers.csv'); }],
                ['Import CSV / استيراد CSV', async () => { const t = await readFile(); if (t == null) return; let n = 0; t.split(/\r?\n/).forEach((l, i) => { const f = l.split(/[,;\t]/).map(x => x.trim().replace(/^"|"$/g, '')); if (!f[0] || (i === 0 && /^layer$/i.test(f[0]))) return; const nm = f[0].toUpperCase(); const col = /^#[0-9a-fA-F]{6}$/.test(f[1] || '') ? f[1] : (layers.get(nm) || {}).color || '#ff7b72'; const vis = f[2] === undefined || f[2] === '' ? true : !/^(0|false|no|hidden)$/i.test(f[2]); const o = layers.get(nm) || { locked: false }; o.color = col; o.visible = vis; layers.set(nm, o); n++; }); try { render(); } catch (_) {} openLayersModal(); say('LAYERS IMPORTED: ' + n); }]], mb, last);
        } else if (/^Project Data/.test(title) || mb.querySelector('#sysSelect')) {
            const last = mb.lastElementChild; fileRow([['Import file / استيراد ملف', () => { try { closeModal(); } catch (_) {} openDynamicModal('import'); }],
                ['Export CSV / تصدير CSV', () => { const pts = entities.filter(x => x.type === 'point'); if (!pts.length) { say('NO POINTS'); return; } save('ID,E,N,Z,Code\n' + pts.map(p => csvq(p.id) + ',' + p.e.toFixed(PRECISION) + ',' + p.n.toFixed(PRECISION) + ',' + (+p.z || 0).toFixed(3) + ',' + csvq(p.code || '')).join('\n') + '\n', 'Points.csv'); }]], mb, last);
        } else if (mb.querySelector('#fmGvGrid')) {
            const ta = mb.querySelector('#fmGvGrid'); fileRow([['Paste / لصق', async () => { const t = await readClip(); if (t) ta.value = t; else { ta.focus(); say('PASTE INTO THE BOX'); } }], ['Import file / استيراد ملف', async () => { const t = await readFile(); if (t != null) ta.value = t; }]], ta.parentNode, ta.nextSibling);
        }
    }
    let q = false;
    const mo = new MutationObserver(() => { if (q) return; q = true; setTimeout(() => { q = false; try { enhance(document.body); } catch (e) { console.warn('help2', e); } }, 60); });
    mo.observe(document.body, { childList: true, subtree: true });
    window.SC_help2Run = () => enhance(document.body);
})();
