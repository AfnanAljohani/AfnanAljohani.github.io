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
  BOT_NAME: "حراير الورد",
  // صورة المساعدة في الزر وأعلى المحادثة. شخصية خيالية مولّدة بالذكاء الاصطناعي
  BOT_AVATAR: "assets/bot/harayer-face.jpg",
  // الصورة الكبيرة في شاشة الترحيب داخل المحادثة. فارغ = تفتح المحادثة مباشرة
  BOT_STAGE: "assets/bot/harayer-welcome.webp",

  // عبارة المتجر المعتمدة
  SLOGAN: "نحن نعمل من فرحتك وردًا منسوجًا بالحرير",

  // هل تظهر العبارة في أول شاشة؟ (انحذفت بطلب القروب ١ يناير، وباقية في الفوتر لين تقررون)
  SLOGAN_IN_HERO: false,

  // ───────── الإطلاق التجريبي ─────────
  // true = شريط «نسخة تجريبية» فوق الموقع، ورسائل الواتساب يكون أولها «طلب تجريبي». false = مقفول، وما تشوف الزبونة أي كلام عن التجربة
  TRIAL_MODE: false,

  // ───────── خدمات مخفية الآن (غيّري إلى true عشان ترجع) ─────────
  SHOW_DABSH: false,          // دبش العروس — مؤجل
  SHOW_CARS: true,            // تزيين السيارات: رجعت في النسخة السعودية
  SHOW_LOOSE_FLOWERS: false,  // الورد المنثور — ينتظر الصور والأسعار
  SHOW_GARLANDS: false,       // سلاسل وأطواق الورد — ينتظر الصور والأسعار
  SAME_DAY_DELIVERY: false,   // وعد التوصيل بنفس اليوم

  // ───────── الدفع الإلكتروني ─────────
  PAYMENTS: {
    // وين يصير الدفع:
    // "whatsapp" = النسخة ١: الطلب يروح واتساب برسالة «أتممت طلبي!! باقي الدفع» وترسلون رابط الدفع
    // "salla"    = النسخة ٢: الدفع من متجر سلة فقط (حطي buyUrl لكل باقة في data/catalog.js)
    // "server"   = دفع داخل الموقع عن طريق الخادم (لاحقًا)
    // وقت التجربة تقدرين تفتحين النسختين بالرابط: ‎?pay=1‎ أو ‎?pay=2
    MODE: "whatsapp",
    BANK_TRANSFER: true,       // يطلع خيار التحويل البنكي جنب Apple Pay
    // تطلع بشعارها ومكتوب «قريبًا». لما يتفعّل Apple Pay احذفي "apple" من هنا، ويصير هو الخيار الأول
    SOON: ["apple", "tabby", "tamara"],
    // رابط الخادم. فارغ = الخادم ما اشتغل، والزبونة تختار طريقة الدفع ونكملها معها على واتساب.
    // بعد النشر على Cloudflare اكتبي: "/api"   (المفاتيح السرية ما تنكتب هنا أبدًا، مكانها إعدادات الخادم)
    API: "",
    MIN_INSTALLMENTS: 200      // تابي وتمارا من هالمبلغ وفوق
  },

  // ───────── إيجنت الذكاء الاصطناعي ─────────
  // فارغ = المساعدة ترد من ملف المعرفة (مجاني). بعد تشغيل الخادم اكتبي: "/api/agent"
  AGENT_API: "",
  // صوت المساعدة من هيوماين فويس. فارغ = بدون صوت. بعد تشغيل الخادم ومفتاح هيوماين اكتبي: "/api/voice"
  VOICE_API: "",

  // ───────── رقم الواتساب ─────────
  // اتركيه فارغًا "" لين يعتمد الرقم.
  // بعد الاعتماد اكتبيه بالصيغة الدولية بدون + أو مسافات أو صفر بالبداية.
  // مثال: "9665XXXXXXXX"  (12 رقم يبدأ بـ 966)
  WHATSAPP_NUMBER: "966566071713",

  // ───── متجر سلة (بديل) ─────
  // رابط متجر سلة بعد ما يجهز (مثل "https://salla.sa/harayer"). ولكل باقة تقدرين تحطين buyUrl برابط المنتج في سلة داخل data/catalog.js
  SALLA_STORE_URL: "",

  // بيانات تظهر للزائرة — عدّليها قبل الإطلاق
  CITY: "جدة",
  WORKING_HOURS: "يوميًا من ١٠ صباحًا إلى ١١ مساءً، والجمعة من ٤ عصرًا",
  // حسابات التواصل: اسم الحساب بس بدون @. الفاضي ما يطلع في الموقع
  INSTAGRAM: "Hrayralwrd",
  TIKTOK: "Hrayralwrd",
  EMAIL: "Hrayralwrd@gmail.com",

  // ───── ميزات تحتاج تأكيد من صاحبات المتجر (مطفية لين تعتمد) ─────
  // آخر ساعة لطلبات التوصيل بنفس اليوم بصيغة 24 ساعة مثل "14:00" — فارغ = ما يظهر العداد
  SAME_DAY_CUTOFF: "",
  // خيار «رسالة فيديو أو صوت برمز QR على الكرت» — true لتفعيله
  VIDEO_QR_MESSAGE: false,
  // قسم «اشتراك ورد حراير» (أسبوعي / كل أسبوعين / شهري) — true لتفعيله
  SUBSCRIPTIONS: false,

  // ───── مقطع بداية الموقع (فوق كل شي) ─────
  // فارغ = يختفي المقطع ويرجع الموقع يبدأ من الروشان
  // الواضح (HD) هو الأساس، والخفيف يشتغل لحاله مع النت الضعيف أو وضع توفير البيانات
  GATE_VIDEO_HD: "assets/video/gate-hd.mp4",            // الجوال 1080×1920
  GATE_VIDEO_WIDE_HD: "assets/video/gate-wide-hd.mp4",  // الكمبيوتر 1920×1080 (لقطات جديدة من قوقل فلو)
  GATE_VIDEO: "assets/video/gate.mp4",            // الخفيف للجوال
  GATE_VIDEO_WIDE: "assets/video/gate-wide.mp4",  // الخفيف للكمبيوتر
  GATE_POSTER: "assets/video/gate-poster.jpg",
  GATE_POSTER_WIDE: "assets/video/gate-wide-poster.jpg",
  // على الكمبيوتر: من أي ثانية، وأي ارتفاع من اللقطة يبان (0 فوق، 100 تحت). عدّليها لو تغيّر المقطع
  GATE_FOCUS: [[0, 50]],
  GATE_LOGO_AT: 7.5,                              // الثانية اللي يبدأ فيها الشعار (الجوال)
  GATE_LOGO_AT_WIDE: 12.7,                          // نفسها لمقطع الكمبيوتر

  // ───── أول شاشة ─────
  // الروشان: الشباك ينفتح وينزل منه الورد (صور جاهزة في assets/roshan) — false = يرجع فيديو التنسيق HERO_VIDEO
  HERO_ROSHAN: true,
  HERO_ROSHAN_LABEL: "",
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
  // الأسعار مقترحة (متوسطة إلى رخيصة) وتحتاج اعتماد
  ROSES_BY_COUNT: { enabled: true, flowers: [
    { id: "rose", label: "جوري", colors: ["أحمر", "وردي", "وردي غامق", "فوشي", "بنفسجي", "أبيض", "أصفر", "برتقالي"], counts: [15, 35, 50, 100], prices: { "15": 119, "35": 219, "50": 299, "100": 549 } },
    { id: "spray", label: "بيبي روز", colors: ["وردي", "أحمر", "خوخي", "أبيض", "ليلكي", "فوشي", "أصفر", "برتقالي"], counts: [15, 30, 50, 75], prices: { "15": 99, "30": 169, "50": 249, "75": 329 } }
  ] },
  // «ما أعرف العنوان، تواصلوا مع المستلم» في نموذج الطلب
  NO_ADDRESS_DELIVERY: false,
  // بنر المواسم: [{ id: "ramadan", title: "رمضان كريم", line: "توزيعات رمضان", image: "", link: "#sections", from: "2027-02-08", to: "2027-03-09" }]
  CAMPAIGNS: [],
  // بيانات الثقة في الفوتر — تظهر لما تنكتب
  CR_NUMBER: "7040330867",
  VAT_NUMBER: "",
  POLICIES: { delivery: "", exchange: "", privacy: "" },

  // عملة العرض
  CURRENCY: "ر.س"
};

// وقت التجربة بس: ‎?pay=1 أو ‎?pay=2 يبدّل نسخة الدفع في متصفحك أنتِ
(() => {
  const C = window.STORE_CONFIG;
  if (!C.TRIAL_MODE || typeof location === 'undefined' || typeof sessionStorage === 'undefined') return;
  const M = { 1: 'whatsapp', 2: 'salla' };
  try {
    const q = new URLSearchParams(location.search).get('pay');
    if (M[q]) sessionStorage.setItem('pay', q);
    const v = M[sessionStorage.getItem('pay')]; if (v) C.PAYMENTS.MODE = v;
  } catch (e) { }
})();
