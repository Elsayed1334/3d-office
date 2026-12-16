/* مكتب ٣D — الترجمة (عربي/إنجليزي) + الأيقونات */
(function () {
  'use strict';

  var DICT = {
    ar: {
      'brand.tag': 'اعرض المكتب للعميل — من برّه أو من جوّه',
      'nav.walk': 'ادخل جوه', 'nav.outside': 'شوفه من برّه', 'nav.cust': 'تخصيص',
      'nav.tools': 'أدوات', 'nav.ar': 'AR', 'nav.share': 'لينك العميل',
      'walkHint': 'اسحب بإيدك عشان تبص حوالين · العصاية عشان تمشي · أو WASD',
      'warn.weak': 'المشهد بيتقلل تفاصيله تلقائيًا على الأجهزة الضعيفة.',
      'common.close': '✕ اقفل', 'common.download': '⬇️ نزّل', 'common.sar': 'ريال',
      'common.cancel': 'إلغاء', 'common.meters': 'م', 'common.cm': 'سم',

      'cust.title': 'تخصيص المكتب',
      'cust.sub': 'كل تغيير بيظهر فورًا على المشهد، وبيتحفظ على جهازك.',
      'cust.name': 'اسم المكتب', 'cust.walls': 'لون الحوائط', 'cust.floor': 'الأرضية',
      'cust.floorWood': 'خشب', 'cust.floorTile': 'سيراميك', 'cust.floorCarpet': 'سجاد',
      'cust.wood': 'لون الأثاث', 'cust.metal': 'لون المعدن (الأرجل والمقابض)',
      'cust.light': 'الإضاءة', 'cust.lightDay': '☀️ نهار', 'cust.lightWarm': '🌤 دافئ',
      'cust.lightEvening': '🌇 مساء', 'cust.lightNight': '🌙 ليل',
      'cust.intensity': 'شدة الإضاءة',
      'cust.logo': 'لوجو المكتب (بيظهر على الحيطة)', 'cust.upload': '📷 ارفع اللوجو',
      'cust.clear': 'امسح',
      'cust.logoHint': 'أفضل نتيجة: صورة مربّعة أو عريضة بخلفية شفافة (PNG). بنصغّرها تلقائيًا عشان الصفحة تفضل سريعة.',
      'cust.placed': 'القطع اللي في المكتب',
      'cust.placedHint': 'دوس على أي قطعة في المشهد عشان تحرّكها أو تلفّها أو تشيلها.',
      'cust.reset': '🔄 استعادة الشكل الافتراضي',
      'cust.empty': 'المكتب فاضي — ضيف قطع من «المنتجات».',
      'cust.resetDone': 'رجعنا الشكل الافتراضي',

      'tools.title': 'أدوات العرض',
      'tools.sub': 'كل اللي تحتاجه عشان تعرض المكتب على العميل وتقفل البيعة.',
      'tool.tour': 'جولة داخل المكتب', 'tool.tourSub': 'مشي تلقائي بالكاميرا',
      'tool.gallery': 'معرض صور', 'tool.gallerySub': 'صور من زوايا المكتب',
      'tool.measure': 'قياس المسافات', 'tool.measureSub': 'دوس نقطتين وتعرف المسافة',
      'tool.compare': 'قبل / بعد', 'tool.compareSub': 'الأصلي جنب تصميمك',
      'tool.size': 'جرّب المقاس', 'tool.sizeSub': 'شخص بطولك جنب الأثاث',
      'tool.pano': 'مشاركة ٣٦٠', 'tool.panoSub': 'صورة بانوراما تدور',
      'tool.templates': 'نماذج جاهزة', 'tool.templatesSub': '٤ مكاتب جاهزة بضغطة',
      'tool.quote': 'عرض سعر واتساب', 'tool.quoteSub': 'فاتورة القطع على واتساب',
      'tool.qr': 'QR التصميم', 'tool.qrSub': 'كود يفتح التصميم',
      'tool.pdf': 'تصدير PDF', 'tool.pdfSub': 'عرض سعر بصور',
      'tool.glb': 'تحميل 3D (GLB)', 'tool.glbSub': 'ملف يفتح في أي برنامج',
      'tool.products': 'المنتجات', 'tool.productsSub': 'القطع والأسعار',

      'prod.size': 'المقاس', 'prod.mat': 'الخامة',
      'prod.add': '➕ أضف قطعة زي دي', 'prod.move': '✥ حرّكها', 'prod.rotate': '⟳ لفّها ٤٥°',
      'prod.remove': '🗑 شيلها', 'prod.ar': '📱 شوف القطعة في مكانك (AR)',
      'prod.note': 'السعر والمقاسات توضيحية للعرض — تتغيّر من بيانات المنتجات.',
      'prod.added': 'القطعة اتضافت للمكتب',
      'prod.removed': 'القطعة اتشالت',
      'prod.moved': 'حرّك القطعة: دوس على المكان الجديد على الأرض',
      'prod.rotated': 'القطعة اتلفّت',
      'list.title': 'كل القطع المتاحة', 'list.sub': 'دوس على أي قطعة تشوف المقاس والخامة والسعر، وتضيفها للمكتب.',

      'share.title': 'لينك جاهز للعميل',
      'share.sub': 'اللينك بيفتح نفس الشكل اللي ظبطته: الاسم، الألوان، الأرضية، وكل قطعة ومكانها — من غير سيرفر ومن غير حساب.',
      'share.subNoLogo': 'اللينك بيفتح نفس الاسم والألوان والقطع، بس اللوجو حجمه كبير على اللينك فمش جواه — لو محتاج اللوجو مع العميل، ابعته له كصورة مع اللينك.',
      'share.client': 'اسم العميل (للحفظ عندك)', 'share.link': 'اللينك',
      'share.copy': '📋 نسخ', 'share.wa': '💬 واتساب', 'share.qr': '🔳 QR للتصميم',
      'share.save': '💾 احفظ النسخة', 'share.saved': 'النسخ المحفوظة',
      'share.empty': 'مفيش نسخ محفوظة لسه', 'share.copied': 'اللينك اتنسخ',
      'share.copyManual': 'انسخ اللينك بإيدك من الصندوق', 'share.savedToast': 'اتحفظت نسخة',
      'share.openToast': 'فتحنا نسخة', 'share.waText': 'شوف مكتبك بتصميم ٣D: ',
      'share.fromLink': 'دي نسخة مخصصة ليك — تقدر تدوس «تخصيص» وتغيّر أي حاجة',

      'ar.title': 'شوف المكتب في مكانك',
      'ar.subXr': 'جهازك بيدعم الواقع المعزز. هتفتح الكاميرا، وحرّك الموبايل لحد ما تلاقي الأرض، وبعدين دوس عشان تحط الشكل في مكانك بالحجم الحقيقي.',
      'ar.subNoXr': 'المتصفح ده مش بيدعم الواقع المعزز الحقيقي (WebXR). الواقع المعزز الحقيقي بيشتغل على أندرويد بـChrome مع ARCore. تقدر تجرّب عرض تقديري على الكاميرا.',
      'ar.subIos': 'الآيفون ما بيدعمش الواقع المعزز جوه المتصفح (آبل مش بتفعّل WebXR في سفاري). عندك بديلين: عرض تقديري على كاميرا موبايلك، أو تنزيل ملف الموديل (GLB) وتفتحه في أي تطبيق بيدعم AR على الآيفون.',
      'ar.start': '📱 ابدأ', 'ar.startXr': '📱 ابدأ AR', 'ar.startCam': '📷 جرّب على الكاميرا (تقديري)',
      'ar.glb': '⬇️ نزّل ملف 3D (GLB)',
      'ar.hintXr': 'الشكل بيتحط على الأرض بالحجم الحقيقي (مصغّر ١٦ مرة عشان يدخل في الغرفة).',
      'ar.hintCam': 'العرض التقديري بيحط الشكل على صورة الكاميرا بس من غير تثبيت على الأرض — للتوضيح بس.',
      'ar.hintIos': 'ملف GLB بيفتح في تطبيقات الـAR على الآيفون، أو تبعته لمكتب التصميم.',
      'ar.tip': 'حرّك الموبايل لحد ما تظهر الدايرة على الأرض، وبعدين دوس في أي مكان عشان تحط الشكل.',
      'ar.tipCam': 'اسحب بإيدك عشان تلف الشكل · حرّك الشريط عشان تكبّر وتصغّر',
      'ar.placed': 'اتحط في مكانه ✓',
      'ar.denied': 'انت رفضت إذن الكاميرا. من إعدادات المتصفح (أيقونة القفل جنب العنوان) اسمح بالكاميرا وجرّب تاني.',
      'ar.noCam': 'مفيش كاميرا متاحة على الجهاز ده.',
      'ar.busy': 'الكاميرا مشغولة في تطبيق تاني — اقفله وجرّب تاني.',
      'ar.insecure': 'الكاميرا بتشتغل بس على اتصال آمن (https). افتح اللينك من جديد.',
      'ar.unsupported': 'المتصفح ده مش بيسمح بفتح الكاميرا من الصفحة دي — افتحها في Safari أو Chrome نفسه مش من جوه تطبيق تاني.',
      'ar.fail': 'مش قادر أفتح الكاميرا.',
      'ar.xrFail': 'الـAR مشتغلش على الجهاز ده — جرّب الكاميرا التقديرية.',
      'ar.xrErr': 'المتصفح رفض تشغيل الواقع المعزز',
      'ar.tryCam': 'جرّب العرض التقديري على الكاميرا.',
      'ar.exiting': 'قفلنا الـAR',

      'quote.title': 'عرض سعر جاهز',
      'quote.sub': 'بيتحسب من القطع اللي في المكتب دلوقتي. ابعته للعميل على واتساب بضغطة.',
      'quote.client': 'اسم العميل', 'quote.vat': 'أضف ضريبة القيمة المضافة ١٥٪',
      'quote.copy': '📋 انسخ النص', 'quote.wa': '💬 واتساب',
      'quote.subtotal': 'الإجمالي قبل الضريبة', 'quote.vatLine': 'ضريبة القيمة المضافة ١٥٪',
      'quote.total': 'الإجمالي', 'quote.items': 'القطع', 'quote.empty': 'مفيش قطع في المكتب — ضيف قطع الأول.',
      'quote.head': 'عرض سعر', 'quote.date': 'التاريخ', 'quote.design': 'شوف التصميم ٣D',
      'quote.note': 'الأسعار توضيحية وقابلة للتغيير.', 'quote.copied': 'النص اتنسخ',

      'qr.title': 'QR التصميم',
      'qr.sub': 'العميل يمسح الكود بكاميرا موبايله، التصميم يفتح عنده بنفس الشكل والألوان.',
      'qr.note': 'الكود بيحمل الألوان والقطع والترتيب — من غير اللوجو (حجمه أكبر من سعة الكود).',
      'qr.download': '⬇️ نزّل الصورة', 'qr.copy': '📋 انسخ اللينك',
      'qr.tooLong': 'التصميم كبير على الكود — شيل اللوجو أو قلّل القطع وجرّب تاني.',

      'tpl.title': 'نماذج مكاتب جاهزة',
      'tpl.sub': 'اختار نموذج وابدأ منه — وتقدر تعدّل أي حاجة بعده.',
      'tpl.apply': 'طبّق النموذج', 'tpl.applied': 'اتطبّق نموذج',
      'tpl.exec.name': 'مكتب تنفيذي', 'tpl.exec.desc': 'مكتب مدير في النص، كراسي ضيوف، كنبة استقبال، وخزائن ملفات.',
      'tpl.reception.name': 'استقبال', 'tpl.reception.desc': 'كونتر استقبال قصاد الباب، كنب استراحة، ومكتب للاستقبال.',
      'tpl.meeting.name': 'غرفة اجتماعات', 'tpl.meeting.desc': 'طاولة اجتماعات كبيرة في النص بـ٨ كراسي وخزائن.',
      'tpl.startup.name': 'مساحة عمل (ستارت أب)', 'tpl.startup.desc': '٦ مكاتب عمل + كراسي، كنبة راحة، ونباتات.',

      'gal.title': 'معرض صور المكتب',
      'gal.sub': 'صور من زوايا مختلفة — نزّلها أو استخدمها في عرض السعر.',
      'gal.shot': '📸 صوّر الزاوية الحالية', 'gal.empty': 'لسه مفيش صور — دوس «صوّر الزاوية الحالية» أو «جولة».',
      'gal.took': 'الصورة اتضافت للمعرض', 'gal.shotDone': 'التقطنا ٤ صور للمكتب',
      'gal.del': 'امسح الصورة',

      'msr.title': 'قياس المسافات',
      'msr.sub': 'دوس على الأرض نقطتين، والتطبيق يقولك المسافة بالمتر. المساحة الكلية للمكتب: ١٦ × ١٢ = ١٩٢ م².',
      'msr.clear': '🧹 امسح القياسات', 'msr.done': '✓ خلصت',
      'msr.start': 'دوس على الأرض عشان تحدد النقطة الأولى',
      'msr.second': 'دوس على النقطة التانية',
      'msr.result': 'المسافة', 'msr.empty': 'مفيش قياسات لسه',
      'msr.area': 'مساحة المكتب ١٦ × ١٢ = ١٩٢ م²',

      'size.title': 'جرّب المقاس',
      'size.sub': 'شخص بطولك واقف جنب الأثاث — عشان تتأكد إن المقاسات مناسبة للمكتب.',
      'size.height': 'الطول', 'size.show': '👤 ورّيني الشخص', 'size.hide': 'اخفيه',
      'size.shown': 'الشخص واقف في المكتب',

      'cmp.after': 'تصميمك', 'cmp.before': 'الأصلي',
      'cmp.tip': 'اسحب الخط في النص عشان تقارن',

      'pano.tip': 'اسحب بإيدك عشان تبص حوالين المكتب',
      'pano.download': '⬇️ نزّل الصورة', 'pano.link': '🔗 لينك ٣٦٠',
      'pano.building': 'بنبني صورة ٣٦٠…',
      'pano.ready': 'صورة ٣٦٠ جاهزة — اسحب لتبص حوالين',
      'pano.linkCopied': 'لينك ٣٦٠ اتنسخ — اللي يفتحه يشوف التصميم ويلف حوالينه',
      'pano.fail': 'مش قادر أبني صورة ٣٦٠ على الجهاز ده',

      'tour.pause': '⏸ وقف', 'tour.play': '▶️ كمّل', 'tour.exit': '✕ خروج',
      'tour.1.title': 'الاستقبال', 'tour.1.text': 'أول ما العميل يدخل بيشوف الكونتر والكنب — هنا بياخد الانطباع الأول.',
      'tour.2.title': 'مكاتب العمل', 'tour.2.text': 'ثلاث محطات عمل بإضاءة طبيعية من الشباك، وكل محطة فيها مساحة كابلات.',
      'tour.3.title': 'غرفة الاجتماعات', 'tour.3.text': 'طاولة بتسع ٨ كراسي، والخزائن جنب الحيطة في متناول الإيد.',
      'tour.4.title': 'ركن المدير', 'tour.4.text': 'مكتب المدير في النص قصاد الباب، بكراسي ضيوف قدامه.',
      'tour.5.title': 'نظرة عامة', 'tour.5.text': 'كده المكتب كله: ١٦ × ١٢ متر = ١٩٢ م². تقدر تخصّص أي حاجة من «تخصيص».',

      'toast.glbDone': 'ملف GLB اتنزّل — يفتح في Blender أو أي عارض 3D',
      'toast.glbFail': 'مش قادر أصدّر الملف على الجهاز ده',
      'toast.pdfDone': 'الـPDF اتنزّل',
      'toast.pdfFail': 'مش قادر أعمل PDF على الجهاز ده',
      'toast.lang': 'اللغة اتغيرت',
      'glb.title': 'تحميل المكتب كملف 3D',
      'glb.sub': 'ملف GLB فيه كل القطع والألوان — يفتح في Blender أو Sketchfab أو أي برنامج 3D.'
    },

    en: {
      'brand.tag': 'Show your office to clients — outside or inside',
      'nav.walk': 'Step inside', 'nav.outside': 'View outside', 'nav.cust': 'Customize',
      'nav.tools': 'Tools', 'nav.ar': 'AR', 'nav.share': 'Client link',
      'walkHint': 'Drag to look around · joystick to walk · or WASD',
      'warn.weak': 'Detail is reduced automatically on low-end devices.',
      'common.close': '✕ Close', 'common.download': '⬇️ Download', 'common.sar': 'SAR',
      'common.cancel': 'Cancel', 'common.meters': 'm', 'common.cm': 'cm',

      'cust.title': 'Customize the office',
      'cust.sub': 'Every change shows instantly on the scene and is saved on your device.',
      'cust.name': 'Office name', 'cust.walls': 'Wall color', 'cust.floor': 'Floor',
      'cust.floorWood': 'Wood', 'cust.floorTile': 'Ceramic', 'cust.floorCarpet': 'Carpet',
      'cust.wood': 'Furniture color', 'cust.metal': 'Metal color (legs and handles)',
      'cust.light': 'Lighting', 'cust.lightDay': '☀️ Day', 'cust.lightWarm': '🌤 Warm',
      'cust.lightEvening': '🌇 Evening', 'cust.lightNight': '🌙 Night',
      'cust.intensity': 'Light intensity',
      'cust.logo': 'Office logo (shown on the wall)', 'cust.upload': '📷 Upload logo',
      'cust.clear': 'Remove',
      'cust.logoHint': 'Best result: a square or wide PNG with a transparent background. It is downscaled automatically to keep the page fast.',
      'cust.placed': 'Items in the office',
      'cust.placedHint': 'Tap any item in the scene to move it, rotate it, or remove it.',
      'cust.reset': '🔄 Restore the default design',
      'cust.empty': 'The office is empty — add items from “Products”.',
      'cust.resetDone': 'Default design restored',

      'tools.title': 'Presentation tools',
      'tools.sub': 'Everything you need to present the office to a client and close the deal.',
      'tool.tour': 'Guided tour', 'tool.tourSub': 'Automatic camera walk',
      'tool.gallery': 'Photo gallery', 'tool.gallerySub': 'Shots from office angles',
      'tool.measure': 'Measure distances', 'tool.measureSub': 'Tap two points, get the distance',
      'tool.compare': 'Before / after', 'tool.compareSub': 'Original next to your design',
      'tool.size': 'Try the scale', 'tool.sizeSub': 'A person next to the furniture',
      'tool.pano': '360 share', 'tool.panoSub': 'A panorama you can look around',
      'tool.templates': 'Ready templates', 'tool.templatesSub': '4 offices in one tap',
      'tool.quote': 'WhatsApp quote', 'tool.quoteSub': 'Itemised quote to WhatsApp',
      'tool.qr': 'Design QR', 'tool.qrSub': 'A code that opens the design',
      'tool.pdf': 'Export PDF', 'tool.pdfSub': 'Quotation with photos',
      'tool.glb': 'Download 3D (GLB)', 'tool.glbSub': 'Opens in any 3D app',
      'tool.products': 'Products', 'tool.productsSub': 'Items and prices',

      'prod.size': 'Size', 'prod.mat': 'Material',
      'prod.add': '➕ Add another one', 'prod.move': '✥ Move it', 'prod.rotate': '⟳ Rotate 45°',
      'prod.remove': '🗑 Remove it', 'prod.ar': '📱 See it in your space (AR)',
      'prod.note': 'Prices and sizes are illustrative — they come from the product data.',
      'prod.added': 'Item added to the office',
      'prod.removed': 'Item removed',
      'prod.moved': 'Tap the new spot on the floor to place it',
      'prod.rotated': 'Item rotated',
      'list.title': 'All available items', 'list.sub': 'Tap any item for its size, material and price, and add it to the office.',

      'share.title': 'A link ready for the client',
      'share.sub': 'The link opens the exact design you built: name, colors, floor and every item in place — no server, no account.',
      'share.subNoLogo': 'The link carries the name, colors and items, but the logo is too large for a link — send it as an image alongside the link.',
      'share.client': 'Client name (saved on your device)', 'share.link': 'Link',
      'share.copy': '📋 Copy', 'share.wa': '💬 WhatsApp', 'share.qr': '🔳 Design QR',
      'share.save': '💾 Save this version', 'share.saved': 'Saved versions',
      'share.empty': 'No saved versions yet', 'share.copied': 'Link copied',
      'share.copyManual': 'Copy the link from the box', 'share.savedToast': 'Version saved',
      'share.openToast': 'Opened version', 'share.waText': 'See your office in 3D: ',
      'share.fromLink': 'This is a custom version for you — tap “Customize” to change anything',

      'ar.title': 'See the office in your space',
      'ar.subXr': 'Your device supports augmented reality. The camera opens, move the phone until you find the floor, then tap to place it at real size.',
      'ar.subNoXr': 'This browser does not support real WebXR augmented reality (that needs Chrome on Android with ARCore). You can still try the camera preview.',
      'ar.subIos': 'iPhone does not run WebXR inside the browser (Apple does not enable it in Safari). Two options: the camera preview, or download the 3D file (GLB) and open it in any AR app on the iPhone.',
      'ar.start': '📱 Start', 'ar.startXr': '📱 Start AR', 'ar.startCam': '📷 Camera preview (approx.)',
      'ar.glb': '⬇️ Download 3D file (GLB)',
      'ar.hintXr': 'The model sits on the floor at real size (scaled down 16× so it fits the room).',
      'ar.hintCam': 'The preview overlays the model on the camera image without anchoring it to the floor — for illustration only.',
      'ar.hintIos': 'The GLB file opens in AR apps on the iPhone, or send it to your design team.',
      'ar.tip': 'Move the phone until the ring appears on the floor, then tap to place it.',
      'ar.tipCam': 'Drag to spin the model · use the slider to scale it',
      'ar.placed': 'Placed ✓',
      'ar.denied': 'Camera permission was declined. Allow the camera from the browser settings (the lock icon next to the address) and try again.',
      'ar.noCam': 'No camera is available on this device.',
      'ar.busy': 'The camera is busy in another app — close it and try again.',
      'ar.insecure': 'The camera only works over a secure (https) connection. Reload the page.',
      'ar.unsupported': 'This browser does not allow the camera from this page — open it in Safari or Chrome itself, not inside another app.',
      'ar.fail': 'Could not open the camera.',
      'ar.xrFail': 'AR did not start on this device — try the camera preview.',
      'ar.xrErr': 'The browser refused to start AR',
      'ar.tryCam': 'Try the camera preview.',
      'ar.exiting': 'AR closed',

      'quote.title': 'Ready quotation',
      'quote.sub': 'Calculated from the items currently in the office. Send it to the client on WhatsApp in one tap.',
      'quote.client': 'Client name', 'quote.vat': 'Add 15% VAT',
      'quote.copy': '📋 Copy text', 'quote.wa': '💬 WhatsApp',
      'quote.subtotal': 'Subtotal', 'quote.vatLine': 'VAT 15%',
      'quote.total': 'Total', 'quote.items': 'Items', 'quote.empty': 'No items in the office — add some first.',
      'quote.head': 'Quotation', 'quote.date': 'Date', 'quote.design': 'See the 3D design',
      'quote.note': 'Prices are illustrative and subject to change.', 'quote.copied': 'Text copied',

      'qr.title': 'Design QR',
      'qr.sub': 'The client scans the code with the phone camera and the design opens with the same colors and items.',
      'qr.note': 'The code carries the colors, items and layout — without the logo (it is larger than a QR can hold).',
      'qr.download': '⬇️ Download image', 'qr.copy': '📋 Copy link',
      'qr.tooLong': 'The design is too large for the code — remove the logo or some items and try again.',

      'tpl.title': 'Ready office templates',
      'tpl.sub': 'Pick a template to start from — then change anything you like.',
      'tpl.apply': 'Apply template', 'tpl.applied': 'Template applied',
      'tpl.exec.name': 'Executive office', 'tpl.exec.desc': 'A manager desk at the centre, guest chairs, a reception sofa and file cabinets.',
      'tpl.reception.name': 'Reception', 'tpl.reception.desc': 'A reception counter facing the door, lounge sofas and a reception desk.',
      'tpl.meeting.name': 'Meeting room', 'tpl.meeting.desc': 'A large meeting table at the centre with 8 chairs and cabinets.',
      'tpl.startup.name': 'Startup workspace', 'tpl.startup.desc': 'Six workstations with chairs, a lounge sofa and plants.',

      'gal.title': 'Office photo gallery',
      'gal.sub': 'Shots from different angles — download them or use them in the quote.',
      'gal.shot': '📸 Shoot the current angle', 'gal.empty': 'No photos yet — tap “Shoot the current angle” or take the tour.',
      'gal.took': 'Photo added to the gallery', 'gal.shotDone': 'Captured 4 office photos',
      'gal.del': 'Delete photo',

      'msr.title': 'Measure distances',
      'msr.sub': 'Tap two points on the floor and the app tells you the distance in metres. Total office area: 16 × 12 = 192 m².',
      'msr.clear': '🧹 Clear measurements', 'msr.done': '✓ Done',
      'msr.start': 'Tap the floor to set the first point',
      'msr.second': 'Tap the second point',
      'msr.result': 'Distance', 'msr.empty': 'No measurements yet',
      'msr.area': 'Office area 16 × 12 = 192 m²',

      'size.title': 'Try the scale',
      'size.sub': 'A person your height standing next to the furniture — check the sizes work.',
      'size.height': 'Height', 'size.show': '👤 Show the person', 'size.hide': 'Hide',
      'size.shown': 'The person is standing in the office',

      'cmp.after': 'Your design', 'cmp.before': 'Original',
      'cmp.tip': 'Drag the line to compare',

      'pano.tip': 'Drag to look around the office',
      'pano.download': '⬇️ Download image', 'pano.link': '🔗 360 link',
      'pano.building': 'Building the 360 image…',
      'pano.ready': '360 image ready — drag to look around',
      'pano.linkCopied': '360 link copied — anyone who opens it sees the design and can look around',
      'pano.fail': 'Could not build the 360 image on this device',

      'tour.pause': '⏸ Pause', 'tour.play': '▶️ Play', 'tour.exit': '✕ Exit',
      'tour.1.title': 'Reception', 'tour.1.text': 'The first thing a client sees: the counter and the waiting sofas.',
      'tour.2.title': 'Workstations', 'tour.2.text': 'Three workstations with daylight from the window and cable space at each.',
      'tour.3.title': 'Meeting area', 'tour.3.text': 'A table for eight, with the cabinets within arm’s reach.',
      'tour.4.title': 'Manager corner', 'tour.4.text': 'The manager desk faces the door, with guest chairs in front.',
      'tour.5.title': 'Overview', 'tour.5.text': 'The whole office: 16 × 12 m = 192 m². Change anything from “Customize”.',

      'toast.glbDone': 'GLB downloaded — opens in Blender or any 3D viewer',
      'toast.glbFail': 'Could not export the file on this device',
      'toast.pdfDone': 'PDF downloaded',
      'toast.pdfFail': 'Could not build the PDF on this device',
      'toast.lang': 'Language changed',
      'glb.title': 'Download the office as a 3D file',
      'glb.sub': 'A GLB file with all the items and colors — opens in Blender, Sketchfab or any 3D app.'
    }
  };

  var lang = 'ar';
  var listeners = [];

  function t(key, fallback) {
    var d = DICT[lang] || DICT.ar;
    if (d[key] != null) return d[key];
    if (DICT.ar[key] != null) return DICT.ar[key];
    return fallback != null ? fallback : key;
  }

  function apply() {
    var i, el, list;
    list = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < list.length; i++) {
      el = list[i];
      var k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    }
    list = document.querySelectorAll('[data-i18n-ph]');
    for (i = 0; i < list.length; i++) {
      el = list[i];
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    }
  }

  function setLang(l, silent) {
    lang = (l === 'en') ? 'en' : 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('office3d_lang', lang); } catch (e) {}
    apply();
    var btns = document.querySelectorAll('#langPill button');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', btns[i].getAttribute('data-lang') === lang);
    if (!silent) for (var j = 0; j < listeners.length; j++) { try { listeners[j](lang); } catch (e) {} }
  }

  function onChange(fn) { listeners.push(fn); }

  /* ---------------- أيقونات SVG ---------------- */
  var ICONS = {
    walk: '<circle cx="13" cy="4" r="2"/><path d="M13 6.5 10 11l2 2 1 6"/><path d="M10 11 7 13"/><path d="M13 9.5 17 12"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.6 1.1-2.2 2.2-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    cube: '<path d="M12 3 20 7.5v9L12 21 4 16.5v-9L12 3z"/><path d="M4 7.5 12 12l8-4.5"/><path d="M12 12v9"/>',
    link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10.5a4 4 0 0 0-5.7 0L5.7 13a4 4 0 0 0 5.7 5.7l1-1"/>',
    play: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5 16 12l-6 3.5z"/>',
    camera: '<path d="M4 8.5h2.5L8 6.5h8L17.5 8.5H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.2"/>',
    ruler: '<rect x="2.5" y="8.5" width="19" height="7" rx="1.5" transform="rotate(-45 12 12)"/><path d="M9 9l1.5 1.5M12 6l1.5 1.5M15 9l1.5 1.5"/>',
    split: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M12 4.5v15"/><path d="M8 10.5 6 12l2 1.5M16 10.5 18 12l-2 1.5"/>',
    person: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7"/><path d="M8.5 11h7"/><path d="M12 15l-2.5 6M12 15l2.5 6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.4 2.5 14.6 0 17-2.5-2.4-2.5-14.6 0-17z"/>',
    layout: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 10h17"/><path d="M10 10v9.5"/>',
    receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    qr: '<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><path d="M14.5 14.5h2.5v2.5h-2.5zM19.5 19.5h1M14.5 20.5h2"/>',
    pdf: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5V8h4"/><path d="M9.5 15.5h5"/>',
    download: '<path d="M12 4v10"/><path d="M8 10.5 12 14.5l4-4"/><path d="M4.5 17.5v2h15v-2"/>',
    sofa: '<path d="M4.5 11.5V9a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v2.5"/><path d="M3 12.5a1.8 1.8 0 0 1 3.6 0V16h10.8v-3.5a1.8 1.8 0 0 1 3.6 0V19H3z"/>'
  };

  function paintIcons(root) {
    var list = (root || document).querySelectorAll('.ic[data-ic]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i], k = el.getAttribute('data-ic');
      if (!ICONS[k] || el.getAttribute('data-painted')) continue;
      el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        'stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</svg>';
      el.setAttribute('data-painted', '1');
    }
  }

  window.I18N = { t: t, setLang: setLang, apply: apply, onChange: onChange, paintIcons: paintIcons, ICONS: ICONS,
    get lang() { return lang; } };
})();
