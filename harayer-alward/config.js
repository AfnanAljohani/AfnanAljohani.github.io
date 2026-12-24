/* =========================================================
   إعدادات المتجر — حراير الورد
   كل شيء تبين تغيّرينه بسرعة موجود هنا.
   ========================================================= */
window.STORE_CONFIG = {
  // اسم المتجر كما يظهر في الموقع والرسائل (تقدرين تغيّرينه)
  STORE_NAME: "حراير الورد",
  STORE_NAME_SHORT: "حراير",
  STORE_NAME_EN: "Harayer Al-Ward",

  // اسم المساعدة داخل الموقع
  BOT_NAME: "حرائر",

  // عبارة المتجر المعتمدة
  SLOGAN: "نحن نعمل من فرحتك وردًا منسوجًا بالحرير",

  // ───────── رقم الواتساب ─────────
  // اتركيه فارغًا "" لين يعتمد الرقم.
  // بعد الاعتماد اكتبيه بالصيغة الدولية بدون + أو مسافات أو صفر بالبداية.
  // مثال: "9665XXXXXXXX"  (12 رقم يبدأ بـ 966)
  WHATSAPP_NUMBER: "966566071713",

  // ───── الدفع الإلكتروني ─────
  // رابط متجر سلة بعد ما يجهز (مثل "https://salla.sa/harayer"). ولكل باقة تقدرين تحطين buyUrl برابط المنتج في سلة داخل data/catalog.js
  SALLA_STORE_URL: "",

  // بيانات تظهر للزائرة — عدّليها قبل الإطلاق
  CITY: "جدة",
  WORKING_HOURS: "يوميًا من ١٠ صباحًا إلى ١١ مساءً، والجمعة من ٤ عصرًا",
  INSTAGRAM: "",          // مثال: "harayer.alward"

  // ───── ميزات تحتاج تأكيد من صاحبات المتجر (مطفية لين تعتمد) ─────
  // آخر ساعة لطلبات التوصيل بنفس اليوم بصيغة 24 ساعة مثل "14:00" — فارغ = ما يظهر العداد
  SAME_DAY_CUTOFF: "",
  // خيار «رسالة فيديو أو صوت برمز QR على الكرت» — true لتفعيله
  VIDEO_QR_MESSAGE: false,
  // قسم «اشتراك ورد حراير» (أسبوعي / كل أسبوعين / شهري) — true لتفعيله
  SUBSCRIPTIONS: false,

  // ───── أول شاشة ─────
  // الروشان: الشباك ينفتح وينزل منه الورد (صور جاهزة في assets/roshan) — false = يرجع فيديو التنسيق HERO_VIDEO
  HERO_ROSHAN: true,
  HERO_ROSHAN_LABEL: "صورة توضيحية",
  // لما يجهز مقطع الروشان من Google Flow حطي مساره هنا وياخذ مكان الصور لحاله. يشتغل مرة وحدة ويوقف على آخر لقطة
  // مثال: "assets/video/roshan-1080.mp4" و "assets/video/roshan.mp4" (طولي للجوال) و "assets/video/roshan-poster.jpg"
  ROSHAN_VIDEO_WIDE: "",
  ROSHAN_VIDEO: "",
  ROSHAN_POSTER: "",

  // مقطع بنر «نسّقي باقتك» تحت أول شاشة — فارغ = يظهر العنوان بدون فيديو
  BUILDER_VIDEO: "assets/video/hero.mp4",
  BUILDER_VIDEO_WIDE: "assets/video/hero-1080.mp4",
  BUILDER_POSTER: "assets/video/hero-poster.jpg",
  BUILDER_LABEL: "فيديو توضيحي",

  // فيديو أول شاشة لو انطفى الروشان — فارغ = تظهر صورة HERO_POSTER ثابتة
  HERO_VIDEO: "assets/video/hero.mp4",
  HERO_POSTER: "assets/video/hero-poster.jpg",
  HERO_VIDEO_LABEL: "فيديو توضيحي",
  // نسخة عرضية 16:9 للشاشات الكبيرة (أوضح بكامل الصفحة) — فارغ = يستخدم HERO_VIDEO
  HERO_VIDEO_WIDE: "assets/video/hero-1080.mp4",

  // مقطع مشهد «المشغل» — فارغ = المشهد مخفي لين يوصل المقطع
  S2_VIDEO: "",
  // مشهد «من أعمالنا» (الباقات الكبيرة) — false = مخفي لين تتعدل خلفيات الصور
  SHOW_SPOTLIGHT: false,

  // فيديو الشريطة في مشهد «وصلت» — فارغ = ترجع رسمة الهدية
  // مقطع قسم «تسوّقي حسب القسم» وصفحة الأقسام (يتكرر ذهاب وإياب) — اتركيه "" عشان يرجع العنوان العادي
  SECTIONS_VIDEO: "assets/video/sections.mp4",
  SECTIONS_POSTER: "assets/video/sections-poster.jpg",
  GIFT_VIDEO: "assets/video/ribbon.mp4",
  GIFT_POSTER: "assets/video/ribbon-poster.jpg",

  // فيديو التنسيق في «رحلة الهدية» (مثل "assets/video/tanseeq.mp4") — فارغ = تظهر صورة حقيقية مكانه
  WORKSHOP_VIDEO: "assets/video/hero.mp4",
  WORKSHOP_POSTER: "assets/video/hero-poster.jpg",

  // الرسومات التوضيحية (باقات مرسومة، ٢٠٠ تشكيلة، مكتبة الورد، رسومات الكتالوج)
  // false = الموقع يعرض صور حقيقية بس، والأقسام المرسومة تختفي لين توصل صورها
  SHOW_ILLUSTRATIONS: false,

  // ───── المرحلة ٢ (مطفية لين تعتمد ماما مشاعل وندى) ─────
  // جوري بالعدد: صفحة #roses لاختيار النوع واللون والعدد والتغليف
  // اقتراح من كتالوج حراير (للتأكيد قبل التفعيل):
  //   flowers: [{ id: "rose", label: "جوري", colors: ["أحمر","وردي","وردي غامق","فوشي","بنفسجي","أبيض","أصفر","برتقالي"], counts: [15,35,50,100], prices: {} },
  //             { id: "spray", label: "بيبي روز", colors: ["وردي","أحمر","خوخي","أبيض","ليلكي","فوشي","أصفر","برتقالي"], counts: [15,30,50,75], prices: {} }]
  //   prices مثال: { "15": 150, "35": 290 } — السعر الناقص يظهر «اطلبي السعر»
  //   photos اختياري لكل لون: { "أحمر": "assets/photos/rose-red.jpg" } — بدون صورة يظهر مربع اللون
  ROSES_BY_COUNT: { enabled: false, flowers: [] },
  // «ما أعرف العنوان، تواصلوا مع المستلم» في نموذج الطلب
  NO_ADDRESS_DELIVERY: false,
  // بنر المواسم: [{ id: "ramadan", title: "رمضان كريم", line: "توزيعات رمضان", image: "", link: "#sections", from: "2027-02-08", to: "2027-03-09" }]
  CAMPAIGNS: [],
  // بيانات الثقة في الفوتر — تظهر لما تنكتب
  CR_NUMBER: "",
  VAT_NUMBER: "",
  POLICIES: { delivery: "", exchange: "", privacy: "" },

  // عملة العرض
  CURRENCY: "ر.س",

  // مساعد ذكاء اصطناعي اختياري (غير مطلوب) — اتركيه فارغًا
  // لو ربطتيه لاحقًا بخادمك الخاص، المساعدة ترجع له فقط إذا ما لقت إجابة في الملف.
  BOT_AI_ENDPOINT: ""
};
