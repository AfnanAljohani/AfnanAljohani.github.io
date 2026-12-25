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

  occasions: [
    { id: "love", label: "حب وتقدير" },
    { id: "birthday", label: "عيد ميلاد" },
    { id: "graduation", label: "تخرج" },
    { id: "newborn", label: "مولود" },
    { id: "wedding", label: "زواج وملكة" },
    { id: "thanks", label: "شكر" },
    { id: "sorry", label: "اعتذار" },
    { id: "getwell", label: "سلامتك" }
  ],

  // ألوان الورد — تظهر كعينات مرئية في «نسّقي باقتك»
  palettes: [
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
    { id: "nada", name: "ندى الصباح", price: 165, palette: "blush", wrap: "ivory", size: "s",
      occasions: ["birthday", "thanks", "newborn"],
      desc: "ورد جوري وردي ناعم مع أغصان أوكالبتوس، ملفوف بورق عاجي وشريطة حرير.",
      image: { kind: "illustration" } },
    { id: "safwa", name: "صفوة العنابي", price: 320, palette: "burgundy", wrap: "black", size: "m",
      occasions: ["love", "wedding", "sorry"],
      desc: "جوري عنابي غامق بتنسيق دائري، ورق أسود مطفي وشريطة حرير عنابية.",
      image: { kind: "illustration" } },
    { id: "lulu", name: "لولو", price: 190, palette: "white", wrap: "blush", size: "s",
      occasions: ["newborn", "getwell", "thanks"],
      desc: "ورد أبيض كريمي مع جبسوفيلا، لطيف لاستقبال المواليد والزيارات.",
      image: { kind: "illustration" } },
    { id: "farha", name: "فرحة تخرج", price: 185, palette: "mixed", wrap: "kraft", size: "s",
      occasions: ["graduation", "birthday"],
      desc: "ألوان مبهجة مع شريطة تخرج، وبطاقة تهنئة باسم الخريجة.",
      image: { kind: "illustration" } },
    { id: "hams", name: "همس الليلك", price: 240, palette: "lilac", wrap: "ivory", size: "m",
      occasions: ["birthday", "love", "thanks"],
      desc: "ليسيانثس وورد ليلكي بدرجات هادئة، مناسب للهدايا الرقيقة.",
      image: { kind: "illustration" } },
    { id: "ghaima", name: "غيمة خوخ", price: 275, palette: "peach", wrap: "blush", size: "m",
      occasions: ["birthday", "newborn", "thanks"],
      desc: "ورد خوخي وكريمي بتنسيق منفوش يشبه الغيمة.",
      image: { kind: "illustration" } },
    { id: "malika", name: "ملكة الحرير", price: 480, palette: "burgundy", wrap: "ivory", size: "l",
      occasions: ["love", "wedding"],
      desc: "باقة كبيرة من الجوري العنابي والوردي، بشريطة حرير طويلة وبطاقة مخصصة.",
      image: { kind: "illustration" } },
    { id: "salamtk", name: "سلامتك", price: 150, palette: "white", wrap: "kraft", size: "s",
      occasions: ["getwell", "thanks"],
      desc: "باقة صغيرة هادئة بالأبيض والأخضر، رائحتها خفيفة ومناسبة للزيارات.",
      image: { kind: "illustration" } },
    { id: "fakhr", name: "فخر التخرج", price: 360, palette: "burgundy", wrap: "kraft", size: "l",
      occasions: ["graduation", "love"],
      desc: "باقة كبيرة بالعنابي والعاجي مع لمسة ذهبية للتخرج.",
      image: { kind: "illustration" } }
  ],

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
