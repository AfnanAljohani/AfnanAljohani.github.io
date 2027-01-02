/* =========================================================
   الكتالوج والخيارات — عدّلي الباقات والأسعار من هنا
   price: السعر بالريال (اكتبي null إذا السعر غير معتمد ويظهر «اطلبي السعر»)
   image.kind: "illustration" رسم توضيحي | "inspiration" صورة إلهام | "shop" من أعمال المحل
   لو أضفتي صورة حقيقية: image: { src: "assets/photos/xxx.jpg", kind: "shop" }
   ========================================================= */
window.CATALOG = {
  demo: true, // يظهر وسم «بيانات تجريبية» لين تعتمدين الأسعار الحقيقية — غيّريه إلى false

  // أسعار الدبش: لين ما تعتمد، زر الدبش يكون «اطلبي عرض سعر»
  dabshPricesApproved: false,

  // المناسبات المعتمدة
  occasions: [
    { id: "love", label: "حب" },
    { id: "engagement", label: "خطوبة" },
    { id: "birthday", label: "عيد ميلاد" },
    { id: "anniversary", label: "عيد زواج سعيد" },
    { id: "newborn", label: "مواليد السعادة" },
    { id: "friend", label: "صديقتي" },
    { id: "newhome", label: "منزل مبارك" },
    { id: "success", label: "مبروك النجاح" },
    { id: "graduation", label: "مبروك التخرج" },
    { id: "getwell", label: "الحمد لله على السلامة" }
  ],

  // ألوان الورد — تظهر كعينات مرئية في «نسّقي باقتك»
  palettes: [
    { id: "fuchsia", label: "فوشي ووردي", colors: ["#C2185B", "#E8A0B4", "#D81B3C", "#F6C9D3"] },
    { id: "sunny", label: "أصفر وبرتقالي", colors: ["#F2B705", "#F28C28", "#FFD54F", "#9CB548"] },
    { id: "burgundy", label: "عنابي فخم", colors: ["#7A2338", "#9B3550", "#B96F7E", "#E8CFC6"] },
    { id: "blush", label: "وردي ناعم", colors: ["#E8CFC6", "#C98B95", "#F3DFD8", "#B96F7E"] },
    { id: "white", label: "أبيض كريمي", colors: ["#F6F1E7", "#E9E1D1", "#FFFFFF", "#D9CFBC"] },
    { id: "peach", label: "خوخي دافئ", colors: ["#F0B79A", "#F6D2BE", "#E39A7B", "#FBE7DA"] },
    { id: "lilac", label: "ليلكي هادئ", colors: ["#B9A3C9", "#D8C9E3", "#9C84B3", "#EEE6F3"] },
    { id: "mixed", label: "ألوان مبهجة", colors: ["#E8A33D", "#C98B95", "#F6F1E7", "#7A2338"] }
  ],

  sizes: [
    { id: "s", label: "صغيرة", note: "من ٧ إلى ٩ ورود", from: 150 },
    { id: "m", label: "وسط", note: "من ١٢ إلى ١٥ وردة", from: 230 },
    { id: "l", label: "كبيرة", note: "من ٢٠ إلى ٢٥ وردة", from: 360 },
    { id: "xl", label: "فخمة", note: "٣٥ وردة وأكثر", from: 550 }
  ],

  wraps: [
    { id: "vase", label: "فازة سيراميك بيضاء", color: "#F4F0EA" },
    { id: "ivory", label: "ورق عاجي مطفي", color: "#F4E8DC" },
    { id: "blush", label: "ورق وردي باهت", color: "#EBCFC6" },
    { id: "kraft", label: "ورق كرافت طبيعي", color: "#C9A27E" },
    { id: "black", label: "ورق أسود أنيق", color: "#2B2326" }
  ],

  budgets: [
    { id: "b1", label: "أقل من ٢٠٠", max: 200 },
    { id: "b2", label: "من ٢٠٠ إلى ٣٥٠", max: 350 },
    { id: "b3", label: "من ٣٥٠ إلى ٦٠٠", max: 600 },
    { id: "b4", label: "أكثر من ٦٠٠", max: 99999 }
  ],

  bouquets: [
    // ───── باقات ندى ومشاعل (القروب، ٣٠ ديسمبر ٢٠٢٦ و١ يناير ٢٠٢٧) ─────
    // الأسعار من القروب. الأسماء مقترحة وتنتظر اعتماد مشاعل وندى.
    // dims = مقاس المركن بالإنش، وما ينكتب إلا للي وصل مقاسه.
    { id: "arous-alhijaz", code: "HR-034", contents: [{ flower: "جوري أحمر", count: 15 }, { flower: "شريطة ساتان عاجية", count: 1 }, { flower: "ميدالية حراير", count: 1 }], name: "عروس الحجاز", badge: "جديد", price: 200, palette: "burgundy", wrap: "ivory", wrapLabel: "مسكة عروس بشريطة ساتان", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["love", "engagement", "anniversary"],
      desc: "مسكة عروس من ١٥ وردة جوري أحمر، بشريطة ساتان عاجية وميدالية حراير.",
      cover: "assets/photos/arous-alhijaz.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/arous-alhijaz.jpg", kind: "ai-edit" }
      ] },
    { id: "aqd-alqiran", code: "HR-044", contents: [], name: "باقة عقد القران", badge: "جديد", price: 990, priceFrom: true, palette: "white", wrap: "ivory", wrapLabel: "التغليف حسب اختيارك", size: "xl", real: true, dims: null, buyUrl: "",
      occasions: ["engagement", "anniversary"],
      desc: "باقة كبيرة لعقد القران، ننسّقها حسب ألوانكم وعدد الورد اللي تختارونه. السعر يبدأ من ٩٩٠ ريال ونأكده معك.",
      // بدون صورة لين تتصور باقتكم (صورة القروب من حساب ثاني)
      images: [] },
    { id: "alrawaq", code: "HR-035", contents: [{ flower: "جوري أبيض", count: null }, { flower: "أغصان خضراء", count: null }, { flower: "فازة بنقشة أقواس", count: 1 }], name: "الرواق", badge: "جديد", price: 230, palette: "white", wrap: "vase", wrapLabel: "فازة بيضاء بنقشة أقواس", size: "m", real: true, dims: "١٨ × ١١ إنش", buyUrl: "",
      occasions: ["newhome", "newborn", "getwell"],
      desc: "ورد أبيض مع أغصان خضراء ناعمة، في فازة بيضاء منقوشة بالأقواس وشريطة شفافة.",
      cover: "assets/photos/alrawaq.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alrawaq.jpg", kind: "ai-edit" }
      ] },
    { id: "almirkaz", code: "HR-036", contents: [{ flower: "جوري أحمر", count: null }, { flower: "أقحوان عنابي", count: null }, { flower: "أغصان خضراء", count: null }, { flower: "فازة بيضاء", count: 1 }], name: "المركاز", badge: "جديد", price: 230, palette: "burgundy", wrap: "vase", wrapLabel: "فازة بيضاء", size: "m", real: true, dims: "١٨ × ١٢ إنش", buyUrl: "",
      occasions: ["love", "anniversary", "newhome"],
      desc: "ورد أحمر وأقحوان عنابي مع لمسات خضراء، في فازة بيضاء ناعمة.",
      cover: "assets/photos/almirkaz.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/almirkaz.jpg", kind: "ai-edit" }
      ] },
    { id: "alsadu", code: "HR-037", contents: [{ flower: "زنبق أبيض", count: null }, { flower: "جوري خوخي", count: null }, { flower: "ورد بنفسجي", count: null }, { flower: "مركن أبيض", count: 1 }], name: "السدو", badge: "جديد", price: 245, palette: "peach", wrap: "vase", wrapLabel: "مركن أبيض مخطط", size: "l", real: true, dims: "١٨ × ١٦ إنش", buyUrl: "",
      occasions: ["birthday", "newborn", "success"],
      desc: "زنبق أبيض مع ورد خوخي وبنفسجي، في مركن أبيض عريض.",
      cover: "assets/photos/alsadu.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alsadu.jpg", kind: "ai-edit" }
      ] },
    { id: "alshemagh", code: "HR-038", contents: [{ flower: "جوري أحمر", count: null }, { flower: "قرنفل عنابي", count: null }, { flower: "ورق أسود منقّط", count: 1 }], name: "الشماغ", badge: "جديد", price: 110, palette: "burgundy", wrap: "black", wrapLabel: "ورق أسود منقّط", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["love", "success", "graduation"],
      desc: "ورد أحمر وقرنفل عنابي مع لمسة خضراء، بورق أسود منقّط بالأبيض.",
      cover: "assets/photos/alshemagh.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alshemagh.jpg", kind: "ai-edit" }
      ] },
    { id: "alkhuzama", code: "HR-039", contents: [{ flower: "جوري بنفسجي", count: null }, { flower: "أقحوان بنفسجي", count: null }, { flower: "زنبق", count: null }, { flower: "ورق ليلكي", count: 1 }], name: "الخزامى", badge: "جديد", price: 90, palette: "lilac", wrap: "ivory", wrapLabel: "ورق ليلكي منقّط", size: "s", real: true, dims: null, buyUrl: "",
      occasions: ["friend", "birthday", "getwell"],
      desc: "ورد وأقحوان بنفسجي مع زنبق وأوراق خضراء، بورق ليلكي وشريطة بنفس اللون.",
      cover: "assets/photos/alkhuzama.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alkhuzama.jpg", kind: "ai-edit" }
      ] },
    { id: "aldana", code: "HR-040", contents: [{ flower: "جوري أحمر", count: null }, { flower: "أوراق خضراء", count: null }, { flower: "سطل أبيض", count: 1 }], name: "الدانة", badge: "جديد", price: 110, palette: "burgundy", wrap: "vase", wrapLabel: "سطل أبيض بيد حبل", size: "s", real: true, dims: "١١ × ١٠ إنش", buyUrl: "",
      occasions: ["love", "birthday", "friend"],
      desc: "ورد أحمر مع أوراق خضراء في سطل أبيض عليه قلب ذهبي.",
      cover: "assets/photos/aldana.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/aldana.jpg", kind: "ai-edit" }
      ] },
    { id: "alaqiq", code: "HR-041", contents: [{ flower: "جوري أحمر", count: null }, { flower: "فازة زجاج", count: 1 }], name: "العقيق", badge: "جديد", price: 180, palette: "burgundy", wrap: "vase", wrapLabel: "فازة زجاج بحزام خشبي", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["love", "anniversary", "newhome"],
      desc: "ورد أحمر كبير في فازة زجاج شفافة بحزام خشبي.",
      cover: "assets/photos/alaqiq.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alaqiq.jpg", kind: "ai-edit" }
      ] },
    { id: "alkhoos", code: "HR-042", contents: [{ flower: "ورد وردي", count: null }, { flower: "ورد كريمي", count: null }, { flower: "أوكالبتوس", count: null }, { flower: "سلة خوص", count: 1 }], name: "الخوص", badge: "جديد", price: 250, palette: "blush", wrap: "kraft", wrapLabel: "سلة خوص", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["newborn", "birthday", "newhome"],
      desc: "ورد وردي وكريمي صغير مع أوكالبتوس، في سلة خوص.",
      cover: "assets/photos/alkhoos.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alkhoos.jpg", kind: "ai-edit" }
      ] },
    { id: "alwaal", code: "HR-043", contents: [{ flower: "جوري أبيض", count: null }, { flower: "زنبق أبيض", count: null }, { flower: "فازة كحلية", count: 1 }], name: "الوعل", badge: "جديد", price: 190, palette: "white", wrap: "vase", wrapLabel: "فازة كحلية بقطعة ذهبية", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newhome", "success", "anniversary"],
      desc: "ورد أبيض وزنبق أبيض في فازة كحلية عليها قطعة وعل ذهبية.",
      cover: "assets/photos/alwaal.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alwaal.jpg", kind: "ai-edit" }
      ] },
    { id: "alhawdaj", code: "HR-045", contents: [{ flower: "ورد وردي", count: null }, { flower: "أوكالبتوس", count: null }, { flower: "أصيص بأرجل خشب", count: 1 }], name: "الهودج", badge: "جديد", price: 230, palette: "blush", wrap: "vase", wrapLabel: "أصيص وردي بأرجل خشب", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newborn", "birthday", "friend"],
      desc: "ورد وردي ناعم مع أوكالبتوس، في أصيص وردي بأرجل خشب.",
      cover: "assets/photos/alhawdaj.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/alhawdaj.jpg", kind: "ai-edit" }
      ] },

    // ───── الباقات السابقة ─────
    { id: "qalb-alharayer", code: "HR-030", contents: [{ flower: "جوري أحمر", count: 100 }, { flower: "ورق أسود", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "قلب الحراير", price: 699, palette: "burgundy", wrap: "black", size: "xl", real: true, dims: null, buyUrl: "",
      occasions: ["love", "anniversary", "engagement"],
      desc: "١٠٠ وردة جوري أحمر منسقة على شكل قلب، بورق أسود وشريطة عنابية. للحظات الكبيرة.",
      cover: "assets/photos/qalb-alharayer.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/qalb-alharayer.jpg", kind: "ai" }
      ] },
    { id: "baby-rose-wardi", code: "HR-032", contents: [{ flower: "بيبي روز وردي (فرع)", count: 15 }, { flower: "ورق وردي باهت", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "بيبي روز الوردي", price: 99, palette: "blush", wrap: "blush", size: "s", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "friend", "newborn"],
      desc: "١٥ فرع بيبي روز وردي بورق وردي باهت وشريطة عنابية. ناعمة وسعرها حلو.",
      cover: "assets/photos/baby-rose-wardi.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/baby-rose-wardi.jpg", kind: "ai" }
      ] },
    { id: "naqa-alabyad", code: "HR-033", contents: [{ flower: "جوري أبيض", count: 20 }, { flower: "ورق عاجي", count: 1 }, { flower: "شريطة ساتان كريمية", count: 1 }], name: "نقاء الجوري الأبيض", price: 159, palette: "white", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newborn", "getwell", "newhome"],
      desc: "٢٠ وردة جوري أبيض بورق عاجي وشريطة ساتان كريمية. هادية وفخمة.",
      cover: "assets/photos/naqa-alabyad.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/naqa-alabyad.jpg", kind: "ai" }
      ] },
    { id: "dalal-alzanbaq", code: "HR-031", contents: [{ flower: "زنبق وردي", count: 3 }, { flower: "جوري وردي", count: 7 }, { flower: "جوري خوخي صغير", count: 6 }, { flower: "أقحوان أخضر", count: 6 }, { flower: "ورق عاجي", count: 1 }], name: "دلال الزنبق", price: 169, palette: "blush", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "newborn", "friend"],
      desc: "زنبق وردي مع جوري وردي وخوخي ولمسة أقحوان أخضر، بورق عاجي وربطة رافيا. ناعمة ومنعشة.",
      cover: "assets/photos/dalal-alzanbaq.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/dalal-alzanbaq.jpg", kind: "ai" }
      ] },
    { id: "mudhila", code: "HR-001", contents: [{ flower: "بيبي روز فوشي ووردي فاتح", count: null }, { flower: "قرنفل فوشي", count: null }, { flower: "أسترومريا", count: null }, { flower: "أغصان خضراء", count: null }, { flower: "فازة سيراميك بيضاء", count: 1 }], name: "مذهلة", price: 170, palette: "fuchsia", wrap: "vase", size: "m", real: true, dims: "٢٠ × ١٥ إنش", buyUrl: "",
      occasions: ["love", "birthday", "friend", "anniversary"],
      desc: "بيبي روز فوشي ووردي فاتح، مع قرنفل فوشي وأسترومريا وأغصان خضراء، في فازة سيراميك بيضاء مخططة.",
      cover: "assets/photos/mudhila-v3.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/mudhila-v3.jpg", kind: "ai-edit" }
      ] },
    { id: "nihayat", code: "HR-002", contents: [{ flower: "جوري برتقالي", count: null }, { flower: "بيبي روز أصفر", count: null }, { flower: "سوليداغو", count: null }, { flower: "فازة سيراميك بيضاء", count: 1 }], name: "النهايات السعيدة", price: 170, palette: "sunny", wrap: "vase", size: "m", real: true, dims: "٢٠ × ١٥ إنش", buyUrl: "",
      occasions: ["getwell", "success", "friend", "birthday"],
      desc: "جوري برتقالي وبيبي روز أصفر مع أغصان سوليداغو خضراء، في فازة سيراميك بيضاء مخططة. باقة مبهجة للسلامة والنجاح.",
      cover: "assets/photos/nihayat-v3.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/nihayat-v3.jpg", kind: "ai-edit" }
      ] },
    { id: "shams-jeddah", code: "HR-015", contents: [{ flower: "دوار الشمس", count: 5 }, { flower: "جوري أصفر", count: 9 }, { flower: "كرات خضراء", count: 6 }, { flower: "أوكالبتوس", count: 1 }, { flower: "ورق كرافت", count: 1 }], name: "شمس جدة", price: 149, palette: "sunny", wrap: "kraft", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["success", "friend", "graduation"],
      desc: "دوار الشمس مع جوري أصفر وكرات خضراء بورق كرافت. باقة مبهجة للنجاح والصديقة.",
      cover: "assets/photos/shams-jeddah.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/shams-jeddah.jpg", kind: "ai" }
      ] },
    { id: "nasma-khadra", code: "HR-016", contents: [{ flower: "جوري أبيض", count: 5 }, { flower: "هيليبوروس أخضر", count: 7 }, { flower: "توت أخضر", count: 1 }, { flower: "أغصان زيتون", count: 1 }, { flower: "ورق أخضر", count: 1 }], name: "نسمة خضراء", price: 139, palette: "white", wrap: "kraft", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["getwell", "newhome", "friend"],
      desc: "جوري أبيض مع زهر أخضر وأغصان زيتون بورق أخضر. هادية ومنعشة، تناسب السلامة والبيت الجديد.",
      cover: "assets/photos/nasma-khadra.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/nasma-khadra.jpg", kind: "ai" }
      ] },
    { id: "matar-albalad", code: "HR-017", contents: [{ flower: "توليب أبيض", count: 9 }, { flower: "موسكاري أزرق", count: 6 }, { flower: "أوكالبتوس", count: 1 }, { flower: "ورق أزرق فاتح", count: 1 }], name: "مطر البلد", price: 159, palette: "white", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newborn", "getwell", "friend"],
      desc: "توليب أبيض مع موسكاري أزرق وأوكالبتوس بورق أزرق فاتح. ناعمة ومنعشة، حلوة للمولود.",
      cover: "assets/photos/matar-albalad.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/matar-albalad.jpg", kind: "ai" }
      ] },
    { id: "dala-alfawania", code: "HR-018", contents: [{ flower: "فاوانيا وردي", count: 5 }, { flower: "جوري حديقة فوشي", count: 6 }, { flower: "بازلاء عطرية", count: 8 }, { flower: "ورق وردي", count: 1 }], name: "دلع الفاوانيا", price: 229, palette: "fuchsia", wrap: "blush", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["love", "engagement", "birthday"],
      desc: "فاوانيا وردي مع جوري حديقة فوشي وبازلاء عطرية بورق وردي. باقة دلع للخطوبة والحب.",
      cover: "assets/photos/dala-alfawania.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/dala-alfawania.jpg", kind: "ai" }
      ] },
    { id: "shaqaiq-albahr", code: "HR-019", contents: [{ flower: "شقائق النعمان البيضاء", count: 7 }, { flower: "رانونكولس أبيض", count: 5 }, { flower: "أغصان زيتون", count: 1 }, { flower: "ورق أخضر", count: 1 }], name: "شقائق البحر", price: 179, palette: "white", wrap: "kraft", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newhome", "success", "friend"],
      desc: "شقائق نعمان بيضاء بقلب كحلي مع رانونكولس أبيض وزيتون. أنيقة وبسيطة.",
      cover: "assets/photos/shaqaiq-albahr.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/shaqaiq-albahr.jpg", kind: "ai" }
      ] },
    { id: "saif-alcalla", code: "HR-020", contents: [{ flower: "كالا برتقالي", count: 6 }, { flower: "جوري أصفر", count: 12 }, { flower: "مونستيرا", count: 3 }, { flower: "ورق كرافت", count: 1 }], name: "صيف الكالا", price: 169, palette: "sunny", wrap: "kraft", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["success", "graduation", "birthday"],
      desc: "كالا برتقالي مع جوري أصفر وأوراق مونستيرا بورق كرافت. صيفية وتفتح النفس.",
      cover: "assets/photos/saif-alcalla.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/saif-alcalla.jpg", kind: "ai" }
      ] },
    { id: "souq-albahar", code: "HR-021", contents: [{ flower: "جوري أصفر", count: 4 }, { flower: "رانونكولس برتقالي", count: 4 }, { flower: "ليسيانثوس بنفسجي", count: 4 }, { flower: "أعواد قرفة", count: 1 }, { flower: "ورق كرافت", count: 1 }], name: "سوق البهار", price: 159, palette: "mixed", wrap: "kraft", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["friend", "birthday", "newhome"],
      desc: "جوري أصفر ورانونكولس برتقالي وليسيانثوس بنفسجي مع لمسة قرفة. دافية وألوانها مبهجة.",
      cover: "assets/photos/souq-albahar.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/souq-albahar.jpg", kind: "ai" }
      ] },
    { id: "layali-albalad", code: "HR-022", contents: [{ flower: "جوري أبيض", count: 15 }, { flower: "دلفينيوم أزرق", count: 5 }, { flower: "سعف ذهبي", count: 3 }, { flower: "ورق أزرق فاتح", count: 1 }, { flower: "شريطة ذهبية", count: 1 }], name: "ليالي البلد", price: 259, palette: "white", wrap: "ivory", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["anniversary", "engagement", "success"],
      desc: "جوري أبيض مع دلفينيوم أزرق وسعف ذهبي، بورق أزرق وشريطة ذهبية. فخمة للمناسبات.",
      cover: "assets/photos/layali-albalad.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/layali-albalad.jpg", kind: "ai" }
      ] },
    { id: "ward-alhadiqa", code: "HR-023", contents: [{ flower: "جوري حديقة وردي", count: 15 }, { flower: "ورق عاجي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "ورد الحديقة", price: 199, palette: "blush", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["love", "birthday", "anniversary"],
      desc: "١٥ جوري حديقة وردي بورق عاجي وشريطة عنابية. ناعمة وكلاسيكية.",
      cover: "assets/photos/ward-alhadiqa.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/ward-alhadiqa.jpg", kind: "ai" }
      ] },
    { id: "orchid-allail", code: "HR-024", contents: [{ flower: "أوركيد فوشي (فرع)", count: 4 }, { flower: "ورق أسود", count: 1 }, { flower: "شريطة سوداء", count: 1 }], name: "أوركيد الليل", price: 299, palette: "lilac", wrap: "black", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["anniversary", "success", "newhome"],
      desc: "٤ فروع أوركيد فوشي بورق أسود أنيق. مميزة وتعيش أيام أطول.",
      cover: "assets/photos/orchid-allail.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/orchid-allail.jpg", kind: "ai" }
      ] },
    { id: "turab-albalad", code: "HR-025", contents: [{ flower: "جوري برتقالي", count: 4 }, { flower: "قرنفل خوخي", count: 4 }, { flower: "سعف مجفف", count: 2 }, { flower: "سنابل مجففة", count: 1 }, { flower: "ورق كرافت", count: 1 }], name: "غبار الورد", price: 189, palette: "peach", wrap: "kraft", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newhome", "friend", "success"],
      desc: "جوري برتقالي وقرنفل خوخي مع سعف وسنابل مجففة بورق كرافت. ألوانها ترابية دافية.",
      cover: "assets/photos/turab-albalad.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/turab-albalad.jpg", kind: "ai" }
      ] },
    { id: "izz-almajlis", code: "HR-026", contents: [{ flower: "جوري عنابي", count: 8 }, { flower: "جوري كريمي صغير", count: 12 }, { flower: "سوليداغو", count: 1 }, { flower: "سعف ذهبي", count: 2 }, { flower: "فازة سيراميك بيضاء", count: 1 }], name: "عزّ المجلس", price: 269, palette: "burgundy", wrap: "vase", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["newhome", "anniversary", "success"],
      desc: "جوري عنابي وكريمي مع سوليداغو وسعف ذهبي في فازة سيراميك بيضاء. تزين المجلس.",
      cover: "assets/photos/izz-almajlis.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/izz-almajlis.jpg", kind: "ai" }
      ] },
    { id: "alwan-alrabee", code: "HR-027", contents: [{ flower: "رانونكولس ملون", count: 18 }, { flower: "ورق أبيض", count: 1 }], name: "ألوان الربيع", price: 179, palette: "mixed", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "friend", "newborn"],
      desc: "١٨ رانونكولس بألوان الوردي والبرتقالي والأصفر والأبيض بورق أبيض. مفرحة.",
      cover: "assets/photos/alwan-alrabee.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/alwan-alrabee.jpg", kind: "ai" }
      ] },
    { id: "hams-almarjan", code: "HR-028", contents: [{ flower: "فاوانيا مرجاني", count: 5 }, { flower: "رانونكولس أبيض", count: 4 }, { flower: "دلفينيوم أزرق", count: 6 }, { flower: "أستيلبي", count: 3 }, { flower: "ورق عاجي", count: 1 }], name: "همس المرجان", price: 249, palette: "peach", wrap: "ivory", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["love", "engagement", "birthday"],
      desc: "فاوانيا مرجاني مع دلفينيوم أزرق ورانونكولس أبيض بورق عاجي. ألوان ناعمة ومميزة.",
      cover: "assets/photos/hams-almarjan.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/hams-almarjan.jpg", kind: "ai" }
      ] },
    { id: "corniche-jeddah", code: "HR-029", contents: [{ flower: "هايدرنجا زرقاء", count: 2 }, { flower: "ليسيانثوس أبيض", count: 8 }, { flower: "أوكالبتوس", count: 1 }, { flower: "ورق شفاف", count: 1 }], name: "كورنيش جدة", price: 189, palette: "white", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newborn", "getwell", "newhome"],
      desc: "هايدرنجا زرقاء مع ليسيانثوس أبيض وأوكالبتوس بورق شفاف. باردة ومنعشة مثل البحر.",
      cover: "assets/photos/corniche-jeddah.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/corniche-jeddah.jpg", kind: "ai" }
      ] },
    // ───── باقات حقيقية من أعمال حراير ─────
    // images: أول صورة هي اللي تظهر بالكرت. kind: "shop" صورة حقيقية | "ai" صورة توضيحية بالذكاء الاصطناعي
    // dims: مقاس المركن بالإنش — اكتبيه مثل "١٨ × ١١ إنش" أو خليه null لين ينقاس
    // price: null لين تعتمد لائحة الأسعار (يظهر «اطلبي السعر»)
    // buyUrl: رابط المنتج في سلة — لما ينحط يطلع زر «ادفعي الآن» (Apple Pay ومدى عبر سلة)

    // الاسم مقترح — غيّريه براحتك
    { hidden: true, id: "hams", code: "HR-003", contents: [{ flower: "جوري وردي طويل", count: null }, { flower: "سوليداغو", count: null }, { flower: "كرت تهنئة", count: 1 }], name: "همس وردي", price: 99, palette: "blush", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["success", "graduation", "friend", "birthday"],
      desc: "جوري وردي طويل مع أغصان سوليداغو خضراء، ملفوف بورق أبيض مطفي، ومعه كرت تهنئة باسم اللي تحبينه.",
      cover: "assets/photos/hams-1-bg.jpg", coverKind: "ai-edit",
      images: [
        { src: "assets/photos/hams-1-bg.jpg", kind: "ai-edit" },
        { src: "assets/photos/hams-1.jpg", kind: "shop" },
        { src: "assets/photos/hams-2-edit.jpg", kind: "shop" }
      ] },
    { hidden: true, id: "ghala", code: "HR-004", contents: [{ flower: "جوري أحمر", count: null }, { flower: "سوليداغو", count: null }, { flower: "شريطة عنابية", count: 1 }, { flower: "كرت بعبارتك", count: 1 }], name: "جوري الغلا", price: 119, palette: "burgundy", wrap: "black", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["love", "getwell", "anniversary"],
      desc: "جوري أحمر مع سوليداغو أخضر، ملفوف بورق رمادي داكن وشريطة عنابية، ومعه كرت بعبارتك.",
      images: [
        { src: "assets/photos/ghala-1.jpg", kind: "shop" }
      ] },

    // ───── باقات الكتالوج (صور توضيحية بالذكاء الاصطناعي بأسلوب استوديو حراير) ─────
    { id: "lamsa-red", code: "HR-005", contents: [{ flower: "جوري أحمر", count: 15 }, { flower: "ورق أسود مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "لمسة الجوري الأحمر", price: 119, palette: "burgundy", wrap: "black", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["love", "engagement", "anniversary"],
      desc: "١٥ وردة جوري أحمر ملفوفة بورق أسود مطفي وشريطة حرير عنابية. هدية الحب الكلاسيكية.",
      cover: "assets/photos/lamsa-red.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-red.jpg", kind: "ai" }
      ] },
    { id: "lamsa-pink", code: "HR-006", contents: [{ flower: "جوري وردي فاتح", count: 15 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "لمسة الجوري الوردي", price: 119, palette: "blush", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "friend", "newborn", "success"],
      desc: "١٥ وردة جوري وردي ناعم ملفوفة بورق أبيض مطفي وشريطة حرير عنابية. رقيقة تناسب كل فرحة.",
      cover: "assets/photos/lamsa-pink.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-pink.jpg", kind: "ai" }
      ] },

    // الأسعار مقترحة (مثل جوري بالعدد في config.js) وتحتاج اعتماد مشاعل وندى
    { id: "hekaya-red", code: "HR-007", contents: [{ flower: "جوري أحمر", count: 35 }, { flower: "ورق أسود مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "حكاية الجوري الأحمر", price: 219, palette: "burgundy", wrap: "black", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["love", "engagement", "anniversary"],
      desc: "٣٥ وردة جوري أحمر ملفوفة بورق أسود مطفي وشريطة عنابية. حكاية حب ما تنسى.",
      cover: "assets/photos/hekaya-red.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/hekaya-red.jpg", kind: "ai" }
      ] },
    { id: "lamsa-orange", code: "HR-008", contents: [{ flower: "جوري برتقالي", count: 15 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "لمسة الجوري البرتقالي", price: 119, palette: "sunny", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["success", "graduation", "friend"],
      desc: "١٥ وردة جوري برتقالي بورق أبيض وشريطة عنابية. لون يفتح النفس ويبارك بالنجاح.",
      cover: "assets/photos/lamsa-orange.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-orange.jpg", kind: "ai" }
      ] },
    { id: "lamsa-yellow", code: "HR-009", contents: [{ flower: "جوري أصفر", count: 15 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "لمسة الجوري الأصفر", price: 119, palette: "sunny", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["friend", "getwell", "success"],
      desc: "١٥ وردة جوري أصفر بورق أبيض وشريطة عنابية. فرحة صغيرة لصديقتك أو لمن تبين تقولين له سلامتك.",
      cover: "assets/photos/lamsa-yellow.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-yellow.jpg", kind: "ai" }
      ] },
    { id: "lamsa-deep", code: "HR-010", contents: [{ flower: "جوري وردي غامق", count: 15 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "لمسة الجوري الوردي الغامق", price: 119, palette: "fuchsia", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "love", "friend"],
      desc: "١٥ وردة جوري وردي غامق بورق أبيض وشريطة عنابية. ناعمة وفيها دلع.",
      cover: "assets/photos/lamsa-deep.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-deep.jpg", kind: "ai" }
      ] },
    { id: "lamsa-purple", code: "HR-011", contents: [{ flower: "جوري بنفسجي", count: 15 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "لمسة الجوري البنفسجي", price: 119, palette: "lilac", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "anniversary", "friend"],
      desc: "١٥ وردة جوري بنفسجي بورق أبيض وشريطة عنابية. لون مميز لذوق مميز.",
      cover: "assets/photos/lamsa-purple.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-purple.jpg", kind: "ai" }
      ] },
    { id: "lamsa-white", code: "HR-012", contents: [{ flower: "جوري أبيض", count: 15 }, { flower: "ورق عاجي", count: 1 }, { flower: "شريطة حرير كريمية", count: 1 }], name: "لمسة الجوري الأبيض", price: 119, palette: "white", wrap: "ivory", size: "m", real: true, dims: null, buyUrl: "",
      occasions: ["newborn", "newhome", "getwell"],
      desc: "١٥ وردة جوري أبيض بورق عاجي وشريطة كريمية. هادية ونقية تناسب المولود والبيت الجديد.",
      cover: "assets/photos/lamsa-white.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/lamsa-white.jpg", kind: "ai" }
      ] },
    { id: "hekaya-pink", code: "HR-013", contents: [{ flower: "جوري وردي فاتح", count: 35 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "حكاية الجوري الوردي", price: 219, palette: "blush", wrap: "ivory", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["birthday", "newborn", "engagement"],
      desc: "٣٥ وردة جوري وردي ناعم بورق أبيض وشريطة عنابية. باقة كبيرة تملا القلب.",
      cover: "assets/photos/hekaya-pink.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/hekaya-pink.jpg", kind: "ai" }
      ] },
    { id: "hekaya-deep", code: "HR-014", contents: [{ flower: "جوري وردي غامق", count: 35 }, { flower: "ورق أبيض مطفي", count: 1 }, { flower: "شريطة حرير عنابية", count: 1 }], name: "حكاية الجوري الوردي الغامق", price: 219, palette: "fuchsia", wrap: "ivory", size: "l", real: true, dims: null, buyUrl: "",
      occasions: ["love", "birthday", "anniversary"],
      desc: "٣٥ وردة جوري وردي غامق بورق أبيض وشريطة عنابية. حضور فخم لمناسبة تستاهل.",
      cover: "assets/photos/hekaya-deep.jpg", coverKind: "ai",
      images: [
        { src: "assets/photos/hekaya-deep.jpg", kind: "ai" }
      ] },

    // ───── باقات تجريبية (رسومات) — احذفيها لما تتصور الباقات الحقيقية ─────
    { id: "nada", name: "ندى الصباح", price: 165, palette: "blush", wrap: "ivory", size: "s",
      occasions: ["birthday", "friend", "newborn"],
      desc: "ورد جوري وردي ناعم مع أغصان أوكالبتوس، ملفوف بورق عاجي وشريطة حرير.",
      image: { kind: "illustration" } },
    { id: "safwa", name: "صفوة العنابي", price: 320, palette: "burgundy", wrap: "black", size: "m",
      occasions: ["love", "anniversary", "engagement"],
      desc: "جوري عنابي غامق بتنسيق دائري، ورق أسود مطفي وشريطة حرير عنابية.",
      image: { kind: "illustration" } },
    { id: "lulu", name: "لولو", price: 190, palette: "white", wrap: "blush", size: "s",
      occasions: ["newborn", "getwell", "friend"],
      desc: "ورد أبيض كريمي مع جبسوفيلا، لطيف لاستقبال المواليد والزيارات.",
      image: { kind: "illustration" } },
    { id: "farha", name: "فرحة تخرج", price: 185, palette: "mixed", wrap: "kraft", size: "s",
      occasions: ["graduation", "birthday"],
      desc: "ألوان مبهجة مع شريطة تخرج، وبطاقة تهنئة باسم الخريجة.",
      image: { kind: "illustration" } },
    { id: "hams", name: "همس الليلك", price: 240, palette: "lilac", wrap: "ivory", size: "m",
      occasions: ["birthday", "love", "friend"],
      desc: "ليسيانثس وورد ليلكي بدرجات هادئة، مناسب للهدايا الرقيقة.",
      image: { kind: "illustration" } },
    { id: "ghaima", name: "غيمة خوخ", price: 275, palette: "peach", wrap: "blush", size: "m",
      occasions: ["birthday", "newborn", "friend"],
      desc: "ورد خوخي وكريمي بتنسيق منفوش يشبه الغيمة.",
      image: { kind: "illustration" } },
    { id: "malika", name: "ملكة الحرير", price: 480, palette: "burgundy", wrap: "ivory", size: "l",
      occasions: ["love", "anniversary"],
      desc: "باقة كبيرة من الجوري العنابي والوردي، بشريطة حرير طويلة وبطاقة مخصصة.",
      image: { kind: "illustration" } },
    { id: "salamtk", name: "سلامتك", price: 150, palette: "white", wrap: "kraft", size: "s",
      occasions: ["getwell", "friend"],
      desc: "باقة صغيرة هادئة بالأبيض والأخضر، رائحتها خفيفة ومناسبة للزيارات.",
      image: { kind: "illustration" } },
    { id: "fakhr", name: "فخر التخرج", price: 360, palette: "burgundy", wrap: "kraft", size: "l",
      occasions: ["graduation", "love"],
      desc: "باقة كبيرة بالعنابي والعاجي مع لمسة ذهبية للتخرج.",
      image: { kind: "illustration" } }
  ],

  // ───── أقسام المتجر ─────
  // go: رابط داخل الموقع (مثل "#shop") — أو اتركيه "" ويصير الطلب عبر واتساب برسالة جاهزة
  sections: [
    { id: "occasions", icon: "gift", name: "المناسبات", note: "حب، خطوبة، عيد ميلاد، عيد زواج، مواليد، صديقتي، منزل مبارك، نجاح، تخرج، الحمد لله على السلامة", go: "#shop" },
    { flag: "SHOW_DABSH", id: "dabsh", icon: "dabsh", name: "حراير دبش العروسة", note: "تنسيق دبش العروسة ونقله من بيتها لبيت الزوجية", go: "#dabsh" },
    { id: "bridal", icon: "bride", name: "مسكات العرائس", note: "مسكات عروس من الورد الطبيعي أو الصناعي", go: "#col-bridal" },
    { id: "seasons", icon: "moon", name: "المواسم والتوزيعات", note: "توزيعات العيد (ورد صناعي بجودة عالية مع شوكلت)، شعبنة، رمضان، وعيد الأم", go: "" },
    { id: "boxes", icon: "box", name: "بوكسات ورد وشوكلت", note: "ورد طبيعي أو صناعي مع شوكلت فاخر — تبدأ من ١٠٠ ريال", go: "" },
    { id: "cups", icon: "cup", name: "أكواب حراير", note: "قهوة أو ورد في كوب عليه كلمتك أو شعار حراير الورد. التجهيز ٧ أيام", go: "#cups" },
    { id: "jug", icon: "jug", name: "بوكس قهوة الضيافة", note: "جك قهوة في بوكس مع أكوابه للجمعات، أبيض أو وردي", go: "#col-coffee" },
    { id: "catalog", icon: "box", name: "كتالوج باقات حراير", note: "١٢٢ باقة بأسماء حراير: جوري، بيبي روز، توليب، نوع واحد وتشكيلات مشكّلة", go: "#catalog" },
    { id: "designs", icon: "vase", name: "٢٠٠ تشكيلة باقة", note: "تشكيلات مرسومة بأشكال وألوان وتغليف مختلف — اختاري وحدة ونسويها لك", go: "#designs" },
    { id: "flowers", icon: "flower", name: "مكتبة ورد حراير", note: "٤٠٠ وردة بأنواع وألوان وأشكال — اختاري وردك ونرتّبه لك", go: "#flowers" },
    { id: "songs", icon: "music", name: "باقات الأغاني", note: "باقات بأسماء أغاني، ونطبع لك الأغنية اللي تبينها — اطلبي قبلها بيومين", go: "" },
    // جاهزة ومخفية لين توصل صورها وأسعارها: غيّري القيمة في config.js إلى true
    { flag: "SHOW_LOOSE_FLOWERS", id: "loose", icon: "flower", name: "الورد المنثور", note: "ورد منثور للبيع وللعرض", go: "" },
    { flag: "SHOW_GARLANDS", id: "garlands", icon: "flower", name: "سلاسل وأطواق الورد", note: "سلاسل وأطواق ورد لمناسباتك", go: "" },
    { id: "custom", icon: "vase", name: "صمّمي هديتك", note: "اختاري الفازة ونوع الورد وألوانه بنفسك", go: "#custom" },
    { id: "vip", icon: "crown", name: "باقات VIP", note: "تنسيقات ضخمة وفخمة من ٢٠٠ إلى ١٠٠٠ وردة لمناسباتك الكبيرة", go: "#col-vip" },
    { id: "artificial", icon: "flower", name: "الورد الصناعي", note: "باقات وفازات ورد صناعي تعيش معك طويلًا", go: "" },
    { id: "rare", icon: "gem", name: "الباقات النادرة", note: "صُنعت مرة وحدة بس — كل قطعة ما تتكرر", go: "#col-rare" },
    { id: "money", icon: "gift", name: "باقات المواجيب", note: "باقة ورد ومعها مبلغ ٢٠٠ أو ٥٠٠ ريال", go: "#col-money" },
    { flag: "SHOW_CARS", id: "cars", icon: "car", name: "تزيين السيارات", note: "سيارة العريس وأخته، الملكة، التخرج والمواليد. السعر يتحدد حسب السيارة", go: "#cars" }
  ],

  // ───── باقات من ديرتنا (الرئيسية) ─────
  // المعاني مكتوبة للمراجعة: تعتمدها مشاعل وندى قبل الافتتاح
  heritage: [
    { id: "alrawaq", note: "أقواس البيوت القديمة وظلّها" },
    { id: "almirkaz", note: "جلسة أهل الحارة في الحجاز" },
    { id: "alsadu", note: "نسيج البادية بيدين أمهاتنا" },
    { id: "alshemagh", note: "هيبة الأحمر اللي نعرفها" },
    { id: "alkhuzama", note: "زهرة البر بعد المطر" },
    { id: "alhawdaj", note: "محمل العروس أيام أول" },
    { id: "alkhoos", note: "سعف النخل المجدول" },
    { id: "aldana", note: "اللؤلؤة الكبيرة عند أهل البحر" },
    { id: "alaqiq", note: "حجر الخواتم الأحمر" },
    { id: "alwaal", note: "الوعل اللي في جبالنا" }
  ],

  // ───── أكواب حراير ─────
  cups: {
    photo: "assets/photos/cups-hero.jpg", // صورة الأكواب الواقعية (من قوقل فلو)
    title: "أكواب حراير",
    lead: "كوب عليه قلب باسم أغنية تحبينها، أو بكلمتك، أو بشعار حراير الورد. قهوة للعزيمة، أو ورد صغير هدية، أو الاثنين سوا.",
    days: 7,        // أيام التجهيز
    price: null,    // حطي أقل سعر لما يعتمد، مثل 15. والحين مكتوب «السعر نأكده لك على واتساب»
    maxOwn: 16,
    qty: [6, 12, 24, 50, 100],
    styles: [{ id: "heart", label: "قلب بأغنية أو كلمة" }, { id: "logo", label: "شعار حراير الورد" }],
    phrases: ["كل ما نسنس", "بنت النور", "البرواز", "ليلة خميس", "أبعاد", "الأماكن", "شبيه الريح", "على البال", "مذهلة"],
    fills: [{ id: "coffee", label: "قهوة" }, { id: "flowers", label: "ورد" }, { id: "both", label: "ورد مع قهوة" }],
    tones: [
      { id: "ivory", label: "عاجي", body: "#FBF4E9", in: "#E5D8C5", rim: "#FFFDF8", ink: "#7A1F3D", heart: "#7A1F3D", heartInk: "#FBF7F1" },
      { id: "burg", label: "عنابي", body: "#7A1F3D", in: "#4A1226", rim: "#9B3550", ink: "#FBF7F1", heart: "#FBF7F1", heartInk: "#7A1F3D" },
      { id: "blush", label: "وردي", body: "#EFCFCB", in: "#D5AAA6", rim: "#F8E3E0", ink: "#7A1F3D", heart: "#7A1F3D", heartInk: "#FBF7F1" }
    ]
  },

  // ───── تزيين السيارات ─────
  cars: {
    title: "تزيين السيارات",
    lead: "نزيّن سيارة الفرح بورد طبيعي وشرايط حرير. اختاري الشكل، وشوفيه على السيارة قدامك.",
    priceNote: "يتحدد حسب السيارة وكمية الورد، ونرسله لك على واتساب.",
    events: [{ id: "groom", label: "سيارة العريس" }, { id: "sister", label: "سيارة أخت العريس" }, { id: "milka", label: "ملكة" }, { id: "grad", label: "تخرج" }, { id: "baby", label: "مولود" }, { id: "eid", label: "عيد" }],
    types: [{ id: "sedan", label: "سيدان" }, { id: "suv", label: "جيب" }, { id: "van", label: "عائلية" }],
    paints: [{ id: "white", label: "أبيض", hex: "#F7F4EF" }, { id: "black", label: "أسود", hex: "#2A2527" }, { id: "silver", label: "فضي", hex: "#B9BBBE" }, { id: "other", label: "لون ثاني", hex: "#8A6F5A" }],
    spots: [{ id: "hood", label: "الكبوت" }, { id: "doors", label: "مقابض الأبواب" }, { id: "roof", label: "السقف" }, { id: "back", label: "الخلف" }],
    photos: [      // صور مصنوعة في قوقل فلو، مو من شغلنا الفعلي. لما تتصور سياراتكم بدّلي الصور هنا
      { src: "assets/photos/car-groom.jpg", label: "سيارة العريس", alt: "سيارة بيضاء مزينة بورد عنابي ووردي وعاجي قدام بيت قديم برواشين في البلد" },
      { src: "assets/photos/car-suv.jpg", label: "جيب العايلة", alt: "جيب أسود على كبوته ورد عنابي وعاجي وشرايط حرير على مقابض الأبواب" },
      { src: "assets/photos/car-trunk.jpg", label: "مفاجأة الشنطة", alt: "شنطة سيارة مليانة ورد وصناديق هدايا بشرايط عنابية" }
    ]
  },

  // ───── المجموعات الخاصة: VIP • النادرة • المواجيب ─────
  // الأسعار مقترحة (متوسطة إلى رخيصة لسوق جدة) وتحتاج اعتماد مشاعل وندى.
  // img: حطي مسار صورة حقيقية لما تتصور، مثل "assets/photos/vip-1.jpg" — بدون صورة يظهر كرت أنيق بدون رسم.
  // sold: true للقطعة النادرة اللي انباعت (تظهر رمادية ومكتوب «انباعت»).
  collections: {
    bridal: {
      title: "مسكات العرائس", icon: "bride",
      lead: "مسكات من الورد الطبيعي أو الصناعي، كل وحدة معها ميدالية حراير. اختاري المسكة ونرتّب معك الألوان والموعد.",
      badge: "طبيعي",
      items: [
        { id: "maska-red", name: "عروس الحجاز", price: 200, img: "assets/photos/arous-alhijaz.jpg", desc: "مسكة جوري أحمر كلاسيكية بشريطة ساتان عاجية.", details: ["١٥ جوري أحمر", "ميدالية حراير"], link: "#bouquet-arous-alhijaz" },
        // أسعار الثلاث وعدد الورد فيها ما وصلت — null يظهر «اسألي عن السعر»
        { id: "maska-calla", name: "مسكة الكالا والأوركيد", price: null, img: "assets/photos/maska-calla.jpg", desc: "كالا وأوركيد أبيض ينزل بنعومة مع جبسوفيلا.", details: ["كالا أبيض", "أوركيد أبيض", "ميدالية حراير"] },
        { id: "maska-tulip", name: "مسكة التوليب الأبيض", price: null, img: "assets/photos/maska-tulip.jpg", desc: "توليب أبيض ملموم بشريطة ساتان.", details: ["توليب أبيض", "ميدالية حراير"] },
        { id: "maska-pearl", name: "مسكة اللؤلؤ", badge: "صناعي", price: null, img: "assets/photos/maska-pearl.jpg", desc: "ورد أبيض صناعي بقلوب لؤلؤ، تبقى معك ذكرى.", details: ["ورد صناعي", "لؤلؤ", "ميدالية حراير"] }
      ],
      special: "عندك مسكة في بالك؟ أرسلي لنا الفكرة ونجهّزها"
    },
    vip: {
      title: "باقات VIP", icon: "crown",
      lead: "تنسيقات ضخمة وفخمة للمناسبات الكبيرة: ملكة، زواج، مولود، أو مفاجأة ما تنتسى. نجهزها بالطلب قبل ٤٨ ساعة على الأقل.",
      badge: "VIP",
      items: [
        { id: "vip-malika", name: "الملكة", price: 1490, img: "", desc: "٢٠٠ وردة جوري أحمر في بوكس دائري فاخر بشريطة حرير عنابية.", details: ["٢٠٠ جوري", "بوكس فاخر", "كرت بعبارتك"] },
        { id: "vip-omr", name: "ليلة العمر", price: 1990, img: "", desc: "٣٠٠ وردة مشكّلة بالأبيض والوردي على ستاند عالي، تنفع للكوشة والاستقبال.", details: ["٣٠٠ وردة", "ستاند عالي", "توصيل وتركيب"] },
        { id: "vip-qasr", name: "قصر الورد", price: 2990, img: "", desc: "٥٠٠ وردة جوري بلون تختارينه، في تنسيق ضخم يملى المكان.", details: ["٥٠٠ جوري", "لون من اختيارك", "توصيل وتركيب"] },
        { id: "vip-alf", name: "ألف ليلة", price: 4990, img: "", desc: "١٠٠٠ وردة جوري — أضخم باقة عندنا، للمناسبة اللي تستاهل كل شي.", details: ["١٠٠٠ جوري", "تنسيق خاص", "توصيل وتركيب"] }
      ],
      special: "عندك فكرة أكبر؟ اطلبي تنسيق خاص على ذوقك"
    },
    rare: {
      title: "الباقات النادرة", icon: "gem",
      lead: "كل باقة هنا صُنعت مرة وحدة بس، بفازة أو قطعة ما تتكرر. إذا انباعت ما ترجع.",
      badge: "قطعة وحدة • ما تتكرر",
      items: [
        { id: "rare-roshan", name: "لؤلؤة الروشن", price: 349, img: "", sold: false, desc: "فازة سيراميك منقوشة باليد بنقش الروشن الحجازي، مع أوركيد أبيض.", details: ["فازة منقوشة باليد", "أوركيد أبيض", "قطعة وحدة"] },
        { id: "rare-ghuroob", name: "حرير الغروب", price: 279, img: "", sold: false, desc: "جوري برتقالي وخوخي في صندوق خشب عتيق من سوق جدة القديم.", details: ["صندوق خشب عتيق", "جوري برتقالي", "قطعة وحدة"] },
        { id: "rare-hamsa", name: "همسة البلد", price: 229, img: "", sold: false, desc: "فازة زجاج ملوّن قديمة مع ورد مجفف يعيش معك سنين.", details: ["فازة زجاج قديمة", "ورد مجفف", "قطعة وحدة"] }
      ]
    },
    money: {
      title: "باقات المواجيب", icon: "gift",
      lead: "باقة ورد ومعها مبلغ المواجيب مرتب داخلها — للعيد، النجاح، المولود، أو العروس. اختاري الباقة والمبلغ ونجهزها لك.",
      badge: "ورد + مبلغ",
      amounts: [200, 500],
      note: "المبلغ يندفع مع الطلب ويتحط داخل الباقة بشكل مرتب. لمبلغ ثاني اكتبيه لنا بالواتساب.",
      items: [
        { id: "money-ward", name: "مواجيب الورد", price: 69, img: "", desc: "بوكيه صغير من البيبي روز، والمبلغ مطوي بين الورد.", details: ["بيبي روز", "المبلغ بين الورد", "كرت تهنئة"] },
        { id: "money-fakhama", name: "مواجيب الفخامة", price: 99, img: "", desc: "بوكيه جوري وسط، والفلوس مطوية على شكل ورد.", details: ["جوري", "الفلوس على شكل ورد", "كرت تهنئة"] },
        { id: "money-eid", name: "مواجيب العيد", price: 129, img: "", desc: "بوكس ورد فخم، والمبلغ في ظرف حراير الورد داخل البوكس.", details: ["بوكس ورد", "ظرف حراير الورد", "كرت تهنئة"] }
      ]
    },
    // بوكس قهوة الضيافة — الصور توضيحية (kind: "ai")، لما تتصور القطعة الحقيقية غيّريها إلى "shop".
    coffee: {
      title: "بوكس قهوة الضيافة", icon: "jug",
      lead: "قهوة جاهزة للجمعات في بوكس بصنبور ومعه أكوابه، بقلوب حراير العنابية. التجهيز ياخذ ٧ أيام وبعدها يوصلك.",
      badge: "للضيافة",
      items: [
        {
          id: "coffee-box", name: "بوكس القهوة", noun: "المنتج",
          price: null, // ينتظر اعتماد مشاعل وندى — null يظهر «اطلبي السعر»
          desc: "اختاري لون البوكس والعبارة اللي على الأكواب، ونأكد لك التفاصيل على واتساب.",
          details: [], // عبّيها بعد التأكيد: عدد الأكواب، السعة، نوع القهوة
          colors: [
            { id: "white", label: "أبيض", hex: "#FFFFFF" },
            { id: "pink", label: "وردي", hex: "#F3D3D8" }
          ],
          photos: [
            { src: "assets/photos/coffee-box-white.jpg", kind: "ai", color: "white", alt: "بوكس قهوة أبيض بصنبور وأكواب عليها قلب عنابي" },
            { src: "assets/photos/coffee-box-pink.jpg", kind: "ai", color: "pink", alt: "بوكس قهوة وردي بصنبور وأكواب عليها قلب عنابي" },
            { src: "assets/photos/coffee-box-both.jpg", kind: "ai", alt: "بوكس القهوة باللونين: الأبيض والوردي جنب بعض" },
            { src: "assets/photos/coffee-box-scene.jpg", kind: "ai", alt: "بوكس القهوة الأبيض على طاولة ضيافة مع ورد وأكواب قهوة" }
          ],
          phrases: true, phraseDefault: "كل ما نسنس" // العبارات من designs.cupStickers
        }
      ]
    }
  },

  // ───── إضافات الطلب ─────
  addons: {
    picks: ["أحبك", "مبروك الخطوبة", "كل عام وأنت بخير", "عيد زواج سعيد", "مبروك المولود", "لأجمل صديقة",
      "منزل مبارك", "مبروك النجاح", "مبروك التخرج", "الحمد لله على السلامة", "كل عام وأنتِ أمي", "رمضان كريم",
      "عيدكم مبارك", "شعبنة سعيدة", "مبروك يا عروس", "شكرًا", "يا هلا بالمولود", "حراير الورد"],
    cards: ["حب", "خطوبة", "عيد ميلاد", "عيد زواج", "مواليد", "صديقتي", "منزل مبارك (مع الآية)", "مبروك النجاح",
      "مبروك التخرج", "الحمد لله على السلامة", "عيد الأم", "رمضان", "العيد", "شعبنة", "مبروك يا عروس", "بطاقة إهداء عامة"],
    // «كمّلي هديتك» — منتجات حراير فقط (بدون أسماء ماركات)
    extras: [
      { id: "cup", label: "كوب ورد مع قهوة" },
      { id: "choco", label: "بوكس شوكلت فاخر" },
      // أسعار القروب. field: خانة تكتب فيها الزبونة النص المطلوب
      { id: "acrylic", label: "عبارة أكريليك", price: 15, field: "اكتبي العبارة" },
      { id: "name", label: "اسم حسب اختيارك", price: 99, field: "اكتبي الاسم" }
    ]
  },

  // عبارات جاهزة لبطاقة الإهداء حسب المناسبة (تضغطها الزائرة وتنكتب بالبطاقة)
  cardMessages: {
    love: ["أنت أجمل صدفة في عمري 🤍", "وجودك يكفيني فرحًا", "كل يوم معك عيد"],
    engagement: ["مبروك الخطوبة، الله يتمم لكم على خير", "بداية حلوة لعمر أحلى", "ألف مبروك يا أحلى عروس"],
    birthday: ["كل عام وأنتِ بخير وفرح", "سنة حلوة يا جميلة 🎂", "عسى أيامك كلها ورد"],
    anniversary: ["عيد زواج سعيد، وعقبال مية سنة", "كل سنة وأنت نصي الحلو", "معك صار العمر أحلى"],
    newborn: ["الحمد لله على سلامتك، ويتربى بعزكم", "حياك الله يا نور البيت", "مبروك المولود، جعله من الصالحين"],
    friend: ["لأجمل صديقة في الدنيا 🌷", "شكرًا لأنك موجودة دايم", "صداقتك نعمة"],
    newhome: ["منزل مبارك، وعسى أيامكم فيه كلها خير", "الله يبارك لكم في بيتكم الجديد", "بيت عامر بالفرح"],
    success: ["مبروك النجاح، تستاهلين كل خير", "فخورة فيك جدًا", "هذي البداية والجاي أحلى"],
    graduation: ["مبروك التخرج يا بطلة 🎓", "تعبك ما راح، ألف مبروك", "فخورين فيك، وعقبال الماجستير"],
    getwell: ["الحمد لله على السلامة، ما تشوفين شر", "طهور إن شاء الله", "شفاك الله وعافاك"]
  },

  // «ساعديني أختار» — لمين الهدية؟ والمناسبات الأقرب لكل اختيار
  recipients: [
    { id: "mom", label: "أمي", occ: ["birthday", "getwell", "success", "newhome"] },
    { id: "partner", label: "زوجتي / زوجي", occ: ["love", "anniversary", "birthday"] },
    { id: "friend", label: "صديقتي", occ: ["friend", "birthday", "graduation", "success"] },
    { id: "baby", label: "مولود جديد", occ: ["newborn"] },
    { id: "coworker", label: "زميلة", occ: ["success", "friend", "newhome", "getwell"] },
    { id: "sick", label: "أحد مريض", occ: ["getwell"] }
  ],


  // ───── تصاميم حراير المطبوعة (من ملفات الطباعة) ─────
  designs: {
    cards: [
      { id: "love", label: "حب", img: "assets/designs/card-love.jpg" },
      { id: "engagement", label: "خطوبة", img: "assets/designs/card-engagement.jpg" },
      { id: "birthday", label: "عيد ميلاد", img: "assets/designs/card-birthday.jpg" },
      { id: "anniversary", label: "عيد زواج", img: "assets/designs/card-anniversary.jpg" },
      { id: "newborn", label: "مواليد", img: "assets/designs/card-newborn.jpg" },
      { id: "friend", label: "صديقتي", img: "assets/designs/card-friend.jpg" },
      { id: "newhome", label: "منزل مبارك (مع الآية)", img: "assets/designs/card-newhome.jpg" },
      { id: "success", label: "مبروك النجاح", img: "assets/designs/card-success.jpg" },
      { id: "graduation", label: "مبروك التخرج", img: "assets/designs/card-graduation.jpg" },
      { id: "getwell", label: "الحمد لله على السلامة", img: "assets/designs/card-getwell.jpg" },
      { id: "mother", label: "عيد الأم", img: "assets/designs/card-mother.jpg" },
      { id: "ramadan", label: "رمضان", img: "assets/designs/card-ramadan.jpg" },
      { id: "eid", label: "العيد", img: "assets/designs/card-eid.jpg" },
      { id: "shaabana", label: "شعبنة", img: "assets/designs/card-shaabana.jpg" },
      { id: "bride", label: "مبروك يا عروس", img: "assets/designs/card-bride.jpg" }
    ],
    picks: [
      { label: "كل عام وأنت بخير", img: "assets/designs/pick-01.png" },
      { label: "مبروك الخطوبة", img: "assets/designs/pick-02.png" },
      { label: "أحبك", img: "assets/designs/pick-03.png" },
      { label: "لأجمل صديقة", img: "assets/designs/pick-04.png" },
      { label: "مبروك المولود", img: "assets/designs/pick-05.png" },
      { label: "عيد زواج سعيد", img: "assets/designs/pick-06.png" },
      { label: "مبروك التخرج", img: "assets/designs/pick-07.png" },
      { label: "مبروك النجاح", img: "assets/designs/pick-08.png" },
      { label: "منزل مبارك", img: "assets/designs/pick-09.png" },
      { label: "رمضان كريم", img: "assets/designs/pickb-01.png" },
      { label: "كل عام وأنتِ أمي", img: "assets/designs/pickb-02.png" },
      { label: "الحمد لله على السلامة", img: "assets/designs/pickb-03.png" },
      { label: "مبروك يا عروس", img: "assets/designs/pickb-04.png" },
      { label: "شعبنة سعيدة", img: "assets/designs/pickb-05.png" },
      { label: "عيدكم مبارك", img: "assets/designs/pickb-06.png" },
      { label: "حراير الورد", img: "assets/designs/pickb-07.png" },
      { label: "يا هلا بالمولود", img: "assets/designs/pickb-08.png" },
      { label: "شكرًا", img: "assets/designs/pickb-09.png" }
    ],
    cupStickers: [
      { label: "كل ما نسنس", img: "assets/designs/cupsticker-01.png" },
      { label: "بنت النور", img: "assets/designs/cupsticker-02.png" },
      { label: "البرواز", img: "assets/designs/cupsticker-03.png" },
      { label: "ليلة خميس", img: "assets/designs/cupsticker-04.png" },
      { label: "أبعاد", img: "assets/designs/cupsticker-05.png" },
      { label: "الأماكن", img: "assets/designs/cupsticker-06.png" },
      { label: "شبيه الريح", img: "assets/designs/cupsticker-07.png" },
      { label: "على البال", img: "assets/designs/cupsticker-08.png" },
      { label: "مذهلة", img: "assets/designs/cupsticker-09.png" }
    ]
  },
  // آراء العملاء — حطي هنا آراء حقيقية فقط (القسم مخفي إذا القائمة فاضية)
  // مثال: { name: "أم سارة", g: "f", stars: 5, text: "الباقة وصلت أحلى من الصورة", bouquet: "mudhila" }   g: "f" بنت أو "m" ولد
  reviews: [],

  // صور إلهام الدبش — مرجع للأفكار وليست من أعمال المحل
  dabsh: [
    { id: "d-ivory", name: "عاجي وذهبي", palette: ["#F6F1E7", "#D8BE8A", "#E9E1D1"], note: "صواني مرايا وصناديق عاجية بشرائط ذهبية" },
    { id: "d-rose", name: "وردي باهت", palette: ["#EBCFC6", "#F7ECE7", "#C98B95"], note: "صناديق مخمل وردي وتغليف تول" },
    { id: "d-burg", name: "عنابي ملكي", palette: ["#7A2338", "#E8CFC6", "#D8BE8A"], note: "صناديق عنابية بشرائط حرير وورد طبيعي" },
    { id: "d-sage", name: "أخضر زيتوني", palette: ["#8E9468", "#F4EEE2", "#C9CF9E"], note: "طابع طبيعي بأغصان زيتون وورق كرافت" },
    { id: "d-lilac", name: "ليلكي ناعم", palette: ["#C9B8D8", "#F2ECF6", "#E8CFC6"], note: "صواني أكريليك شفافة مع ورد ليلكي" },
    { id: "d-black", name: "أسود ونحاسي", palette: ["#2B2326", "#C08A6A", "#F4E8DC"], note: "صناديق سوداء بلمسات نحاسية فخمة" }
  ]
};

/* ما نعرض شي فاضي: أي باقة أو قطعة بدون صورة تختفي من نفسها، وترجع أول ما تنحط صورتها. */
(K => {
  K.bouquets.forEach(b => { if (!b.cover && !(b.images || []).some(i => i.src) && !b.image?.src) b.hidden = true; });
  for (const [id, c] of Object.entries(K.collections || {})) {
    c.items = c.items.filter(i => i.img || (i.photos || []).length);
    if (!c.items.length) delete K.collections[id];
  }
  K.sections = K.sections.filter(s => !/^#col-/.test(s.go || '') || K.collections[s.go.slice(5)]);
})(window.CATALOG);
