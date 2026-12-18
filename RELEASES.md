# JannahCAD — published versions (2026-12-16)

Each line: version · commit · what changed. Every published version is tagged `vNNNN`:
`git fetch --tags && git checkout v3466 -- docs/site`  ·  `git log --oneline v3463..v3466 -- docs/site`

| Version | Commit | Change |
|---|---|---|
| v3488 | `CODE` | 22:20 · إصلاح ضياع بيانات: بطاقة البداية «My Survey» كانت بتكتب لوحة فاضية على الرسمة المحفوظة بنفس الاسم أثناء الإقلاع. دلوقتي الاسم اللي عليه عناصر بيتفتح بدل ما يتكتب عليه، وفتحة الاسترجاع مابتمسحش غير بعد حفظ ناجح مؤكد، وأي فتحة مطابقة لرسمة محفوظة بتتشال بدل ما تتعرض. |
| v3490 | `CODE` | 11:35 · إصلاح الإزاحة: اللمسة بتنزل في مكان الإصبع بالظبط (كانت مرفوعة 42 بكسل = 4,168 وحدة على لوحة 25,445 عنصر). + الحفظ بقى صادق: الرسمات الكبيرة بتتأكد من كتابة الجهاز قبل ما تقول «اتحفظ»، واللي مش بتدخل بتقول «NOT SAVED» بالحجم وأكبر عنصر. + إصلاح GPS القديم + نوع خط GPX/GeoJSON + تأكيد تغيير المنطقة. |
| v3491 | `CODE` | 15:36 · سرعة: الـpan بقى 29 إطار/ث (كان 2.5) بتحريك الإطار المخزّن بالكومبوزيتور · زمن الأمر نزل من ~960 لـ~275 مللي (الـUndo بقى تفاضلي: 784.5→0.1 مللي) · رسم العناصر الجديدة فوق الإطار الموجود بدل إعادة رسم 15,430 عملية · صفر فرق بصري على 320/360/412. |
| v3492 | `CODE` | 16:50 · سرعة الأوامر: الزمن المحسوس نزل من ~275 لـ~75 مللي. ترقيم العناصر بقى تفاضلي (كان 305 مللي لكل أمر)، ونسخة الإطار المخزّن بقت خارج مسار الأمر (كانت 352 مللي). صفر فرق بصري على 320/360/412. |
| v3493 | `CODE` | 17:47 · زوم فوري: أثناء البينش الصورة بتتكبر بترانسفورم CSS على الكانفس (الكومبوزيتور) وإعادة البناء بعد 200 مللي سكون — زمن الزوم نزل من 361 لـ45-67 مللي. + كاش النمط في حلقة الرسم (صفر فرق بصري على 320/360/412). |
| v3494 | `CODE` | 18:50 · سرعة: إصلاح مستطيل الضرر (clip + نفس حلقة الرسم + تخطّي العناصر اللي بره المستطيل). تحريك 567→61 مللي · تعديل 546→51 · Redo 698→169 · Zoom 361→34 · Zoom extents 395→135 · حذف 619→215 · Undo 750→412 (لسه). صفر فرق بصري على 320/360/412. |
| v3495 | `CODE` | 19:08 · سرعة: الـUndo/Redo بقوا إصلاح مستطيل ضرر (الفارق بين الحالة الحالية والمرجوعة). حذف 215→162-181 · Undo 412→145-355 · Redo 169→162-185 · تعديل 51→41 · تحريك 61→67 · Zoom 34 · extents 64. صفر فرق بصري على 320/360/412. |
| v3496 | `CODE` | 20:20 · سرعة: شيل حد الـ12 عنصر من فرق الضرر (بقى 2000) فبقى الـUndo/Redo صح على أي عدد عناصر: عنصر واحد 215/283 · 15 عنصر 195/95 · 50 عنصر 161/98 مللي، والعدد والحالة رجعوا صح في التلاتة. صفر فرق بصري على 320/360/412. |
| v3497 | `CODE` | 21:36 · إصلاحات وظيفية (صفر تغيير شكلي): Data › Open مع DXF بقى يستورد عبر نفس مسار Import Points وقال رسالة واضحة للملف التالف والـbinary · اختصار PT بقى POINT (كان بيروح Line) · شيل ٥ اختصارات ميتة (do/el/xl/ml/al) وبقت Unknown بدل ما تنفّذ أمر غلط · زر SAVE بقى ليه مهلة ١٢ ثانية ومسار بديل، فبقى بينزّل الملف ويقول مكانه بدل ما يعلّق ساكت. البوابات 8/8 · 131/131 زر · صفر فرق بصري. |
| v3498 | `CODE` | 23:00 · إصلاحات مسارات الملفات (صفر تغيير شكلي): Data › Open › From device بقى يشتغل لما SC_openFile تتنادى من غير arguments، والملف المختار بيكتب سطر «FILE PICKED» فورًا · أي مسار بيرجع «مفيش ملف» بقى يقول رسالة · طابور الفتح بقى محدود بمهلة ١.٥ ثانية فملف جديد مايتعلّقش ورا نافذة قديمة · زر SAVE بيقول فورًا «REVIEW: اضغط CONFIRM SAVE» (رسالة + توست) والتأكيد بيكتب «SAVING» قبل أي انتظار، والملف بينزل في أقل من ثانية بعد التأكيد. 8/8 · 131/131 زر. |
| v3499 | `CODE` | 00:10 · سرعة الفتح: بناء عناصر الـDWG بقى على دفعات ٤٠٠٠ مع رسم تدريجي — الرسمة ١٢٫٧ ميجا بقت تبان عند **~٦٫٥ ث** بدل ١٢٫١ ث (الإجمالي لحد سطر OPENED ~١٣٫٣ ث). حارس التكرار بيشتغل على كل دفعة قبل رسمها (بيستنى تمريرته)، وبذرة الفهرس بقت في arm() مش كسولة. العدد ثابت ٥/٥ على التلات رسمات (25,445 · 14,658 · 50,436) والإحداثيات مطابقة وبصمة الكانفس مطابقة لـv3498 على 320/360/412 · 8/8 · 131/131 زر. |
| v3487 | `CODE` | 20:31 · فحص التقاطع الذاتي بقى مسح مرتّب على حدود الأضلاع بدل كل ضلع × كل ضلع: نفس النتيجة بالحرف ونفس السماحية ونفس استثناءات الأضلاع المجاورة. Parcel Table على رسمة 50,430 عنصر: 9,076.3 → 495.4 مللي، وحساب كل الـ9,582 شكل 8,661.1 → 183.3 مللي، وأكبر مضلع 2,338.1 → 13.4 مللي بنفس المساحة والمحيط. |
| v3486 | `eccf19b` | 19:28 · نص DXF بيرجع حرف بحرف: المسافات الأولى والتالية كانت بتتشال في ثلاث نقاط أثناء الاستيراد (b4.js:1013 و1036 وb5.js:203). الكودان 1 و3 (النص نفسه) بقوا بيتخزنوا زي ما هما، وأي كود تاني لسه بيتشال زي الأول. |
| v3485 | `d7de219` | 18:41 · مفتاح تكرار النقطة بقى فيه الطبقة: نقطتين متطابقتين على طبقتين مختلفتين الاتنين بيفضلوا (كانت واحدة بتتشال بصمت)، ونفس الطبقة + نفس الإحداثيات لسه بتتشال. مفتاح الخط/البوليلاين ما اتغيّرش. |
| v3484 | `85630ef` | 17:48 · زر Home بيتدرج أول ما الدوك يتوجد بدل 1.9 ثانية بعد التحميل: كان بيدخل من غير هندسة فياخد عرض الدوك كله ويزحزح كل جيرانه 1-2px عند ~3.2 ثانية. قياس قبل/بعد (٥ ثواني، 320/عربي): ٦ أزرار بتتحرك → صفر. بوابة ١ صفر فرق 320/360/412. |
| v3483 | `77ed686` | 17:17 · splitSlash (b4) بقى على مراقب DOM مع تأخير 40ms بدل فحص ١١ محددًا كل 600ms طول الجلسة. اختبار وظيفي: عنصر «Options / خيارات» بيتقسّم فعليًا في ≤160ms (كان لازم ينتظر 600ms). |
| v3482 | `d41087a` | 16:55 · سلسلة إطار واحدة مشتركة لكل فحوص البصمة (شريط الرسومات، علامة الحفظ، شريط الخيارات، أيقونة GPS) بفحص كل 250ms جوه rAF: استدعاءات الإطار 1049→521 (−50%) وكتب الستايل 774→724. اتشالت سلسلتان كانتا مسجّلتين مرتين (b1 وb3). |
| v3481 | `de5d0c6` | 16:11 · بولّ الشريط السفلي بقى على الإطار وببصمة من حالة الرسومات (قائمة الرسومات + التاب النشط) بدل نص الشريط — إنشاء رسم جديد بقى يظهر في الشريط في نفس الإطار بدل 600ms، واختبار الإنشاء الفعلي نجح |
| v3480 | `4a6ea17` | 15:52 · إصلاح عاجل: رجع بولّ الشريط السفلي (sync/colStyle) لنسخة v3478 — تحويله في v3479 كان بيستخدم نص الشريط نفسه كبصمة تغيير، فما كانش بيتحدّث أبدًا ورسم جديد ماكانش بيظهر في الشريط. الاختبار: إنشاء رسم «TestA» بقى يظهر في الشريط تاني |
| v3479 | `9c24f77` | 15:42 · أربع بولّات بمنطق بقت event-driven: تسميات العربي fillRows (MutationObserver + سمة اللغة)، سطر الرسالة العربي arPromptLine (مراقب على عنصر الرسالة)، الشريط السفلي sync/colStyle (إطار + بصمة)، شريط الخيارات refreshBarChrome (إطار + بصمة) — الشغل بعد التحميل 371→334ms وسيط، و99/99 أمر و131/131 زر شغالين |
| v3478 | `c4f7f14` | 15:22 · ثلاث بولّات بصرية (لون GPS/pan 250+700ms، تلوين Close 500ms، نقطة الحفظ 500ms) بقت تشتغل على أول إطار وبس عند تغيّر القيم اللي بتقراها (+تِك أمان كل 2 ثانية للدوك المعاد بناؤه) — الشغل بعد التحميل (TimerFire+Layout من 1.5 لـ8ث) 308→251ms وسيط عند 320 عربي |
| v3477 | `eaa3f5e` | 14:53 · دفعة الإقلاع (kick) كانت بتشغّل ست باسّات تنسيق كاملة (0/100/250/500/900/1500ms) حتى لو مفيش تغيير، والباس الواحد ~40ms — بقت تشتغل بس لو العلم dirty مرفوع زي __scFlush — الشغل بعد التحميل (TimerFire+Layout من 1.5 لـ8ث) نزل من 390 لـ278ms وسيط عند 320 عربي |
| v3476 | `64d8ba2` | 14:16 · باسّات الإقلاع (إطار الأزرار + تخطيط الشريط + مزامنة الدوك) بقت تدخل طابور واحد وتُنفّذ في أول إطار بدل ثلاث مرات متزامنة — وسيط التحميل 356→303ms عند 320 عربي و302→267ms عند 360 إنجليزي (10 تشغيلات لكل تهيئة) |
| v3475 | `7b32e65` | 13:49 · باس ضبط الليبلات الرأسي (__scBlockFit) بقى يقرأ مستطيل الزر مرة واحدة بدل مرتين — قراءات getBoundingClientRect في الإقلاع 9251→7478 عند 320 عربي و8778→7292 عند 360 إنجليزي؛ محاولة كاش ارتفاعات الليبلات اتلغت لأنها غيّرت مقاسات عند 412 إنجليزي |
| v3474 | `8ef537d` | 13:12 · حساب مقاس ليبلات الشريط: عرض الزر وقائمة الكلمات بقوا يتقروا مرة لكل عنصر قبل حلقة المقاسات (10→6 بخطوة 0.25) بدل كل خطوة — قراءات getBoundingClientRect جوه الدالة 462→108 نداء وزمنها 4.6→1.9ms عند 320 عربي، والمقاس المختار متطابق (--sc-fit-dock 7px و--sc-fit-quick 8px) على 320/360/412 |
| v3473 | `9dde944` | 12:33 · باس الإطار (outline) بقى يقرأ قيمتين inline الأول وبيتخطى العنصر لو الاتنين مضبوطين، وشال قراءة المقاس خالص — نداءات getBoundingClientRect من الباس 1544→0 عند 320 عربي، وزمن القراءات الكلي في الإقلاع 258→112.5ms و360 إنجليزي 103→78.2ms، والراحة 20 ثانية 65.3→37.5ms |
| v3472 | `4ae761a` | 12:17 · اسم تبويب GPS بقى «GPS Options» زي ليبل الزر، فالنقرة مابقتش تعيد كتابة الليبل بنص أقصر — الرعشة 17 تبديل→0 في 300 عينة/60 ثانية، الليبل ثابت 7px، ليبل الـfab 13px، جدول الدوك 12 زر صفر فروق على 320/360/412 |
| v3471 | `beb75c8` | 11:37 · سرعة التحميل: نتيجة قياس عرض الليبل (probe) في b5.js:4941 بقت محفوظة بمفتاح (النص + الخط + letter-spacing + المساحة + مقاس البداية) بدل إعادة القياس كل باس — قراءات getBoundingClientRect عند 320 نزلت 147.4→131.0ms، ومقاسات الليبلات ومتغيّرات --sc-fit زي ما هي |
| v3470 | `bd9c357` | 11:02 · سرعة التحميل: قياس عرض كلمة الليبل في b3.js:2256 بقى بـcanvas بدل إنشاء span وقياسه وإزالته — قراءات getBoundingClientRect نزلت من 18109/441.9ms لـ14639/136.2ms عند 320، ومقاسات كل الليبلات ومتغيّرات --sc-fit زي ما هي بالحرف (0 فرق) |
| v3469 | `301b2bf` | 09:52 · الصف الثاني من أيقونات الشريط +1px: `scale(r2[i], 42*k, 40, I2+1)` في b5.js:5227 — الأيقونات 13.2→14.2 (320) و14.84→15.84 (360) و17→18 (412)، ومستطيلات الأزرار والليبلات زي ما هي بالظبط، 0 تداخل و0 قصّ |
| v3468 | `11c1f4e` | 09:12 · PAN hint shortened so it stops clipping at 360: «تحريك: اسحب لنقل العرض. اضغط لتحديد عنصر.» (182→164px في صندوق 174px، والخط التلقائي 7.7→8.25px عند 360 و8.25→9.9px عند 412) — b4.js + bilabel.js + i18n/ar.json، بدون أي تغيير في أي عنصر |
| v3467 | `5de440c` | 08:45 · MSA language pass: 83 Egyptian-colloquial strings replaced with فصحى across i18n/ar.json, lang/ar.js, b4/bilabel/b5/b1/b3/draw/dock/freshness — gate 7 = 0، بدون أي تغيير في المقاس أو المكان أو اللون |
| v3466 | `c9d5762` | 21:05 · drop the v3464 modalBody padding-bottom — the sticky Save/Cancel row sits at the bottom of the scroll area again (no button or row metrics changed) |
| v3465 | `1d1ad13` | 19:46 · GPS fab label stops flickering (upd writes the existing .sc-en span + Arabic data-ar from the app's own menu words); no visual change to the button |
| v3464 | `466d781` | 16:10 · the export dialog's scroll area ends above the Save/Cancel bar (0 px overlap at 320/360/412) |
| v3463 | `46ea550` | 15:44 · coordDisplay writes only when the coordinate string changes (0 diffs on the 69-element dump, live update proven) |
| v3462 | `7d74b18` | 14:41 · the yellow hint never sits on an open folder strip's rows (free column right of the strip, or hidden); 0 px overlap measured |
| v3461 | `4ac2bb8` | 14:09 · fit() no longer refits an unchanged button (Home style writes 33/s -> 0.5/s, dump 0 diffs) |
| v3460 | `a6d0ee9` | 13:49 · GPS dock colour guard compares against its own last write (Chrome serialises #6e7681 to rgb()), idle setProperty 1.4/s -> 0 |
| v3459 | `a014cbb` | 13:40 · the move-hint pass no longer writes the cached size back (idle 5.6 -> 1.4 writes/s) and --sc-fit-dock is written only when it changes; zero visual ... |
| v3458 | `dc26c34` | 13:28 · option 3 for the GPS Options dock button with a real span (English takes no space, Arabic line centred under the icon); zero visual diff on the 69-... |
| v3457 | `b5b37dc` | 12:43 · drop the leftover transparent rule |
| v3456 | `69d933b` | 12:37 · version bump |
| v3455 | `8c292af` | 12:24 · version bump |
| v3454 | `ad847cc` | 12:14 · GPS Options label raised 8px inside its button (English -5.9, Arabic +0.9 vs +2.1/+4.9 before); scFabGps left as it was |
| v3453 | `065f7d7` | 12:01 · version bump for the label-observer fix |
| v3452 | `5360723` | 11:46 · b3 right-column tick settles once per button box (idle writes 20.3 -> 13.5/s, zero visual diff) |
| v3451 | `0fb3b1b` | 11:44 · block-fit no longer shrinks a label fitLabels owns (write storm at rest 58 -> 20 per second, zero visual diff on the 69-element dump) |
| v3450 | `a0bdc21` | 11:34 · fitLabels is the only owner of a dock label's line box (b3 tick no longer writes over it); fitLabels cache key no longer reads the rendered box |
| v3449 | `3add2ad` | 10:48 · service worker auto-update in the same session (poll + update check + guarded reload fallback) |
| v3448 | `cb4ec1b` | 10:41 · single-owner board layout (saved positions no longer override core row), no button hidden, idle-loop fixes, SW auto-update |
| v3447 | `ae0a977` | 09:34 · the ribbon row sits on a whole pixel and the shell top bar draws its 1px line on a whole pixel - the half-pixel edges that read as shaking borders ... |
| v3446 | `4b4714d` | 09:07 · one writer for every bar label size - fitLabels owns the dock/ribbon/topbar labels, the Arabic line is 0.6em and the text box starts below the icon... |
| v3445 | `ede1714` | 06:23 · button content stays inside its button - the label height budget counts the Arabic line, ribbon icons sit 4 px lower inside the button, and any lab... |

Earlier versions (before 2026-12-16) are not listed; every commit subject starts with its version number.

How a version is published: bump the version in `js/b5.js` (SC_VERSION), `js/version.js`, `sw.js` (CACHE_NAME) and `update.json`, then push `docs/site`. Pages serves it and the service worker updates open clients within ~2 s.
