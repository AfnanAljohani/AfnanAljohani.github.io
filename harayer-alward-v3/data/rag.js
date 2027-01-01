/* =========================================================
   RAG: بحث المساعدة داخل ملفات حراير.
   ١) يقسّم المعلومات إلى مقاطع صغيرة: من الكتالوج، الأسئلة الشائعة، الإعدادات، و harayer-files.js
   ٢) يرتّب المقاطع حسب قربها من سؤال الزبونة (BM25 مع توحيد الكتابة العربية)
   ٣) بدون خادم: المساعدة ترد بالمقطع نفسه. ومع الخادم: الذكاء يقرأ المقاطع ويصيغ الجواب منها
   يشتغل بنفس الكود في المتصفح والخادم. ما تحتاجين تعدّلين هنا، عدّلي ملفات المعلومات.
   ========================================================= */
window.RAG = ((C, K, KN, FILES) => {
  const norm = t => String(t ?? '').toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set(norm('في من على عن الى مع هل ما وش ايش شنو كيف كم متى وين ليش مين انا انت انتم هو هي هذا هذي ذا اللي الي ابي ابغى ابغا اريد عندكم عندك عندي لكم لي لك لو اذا بس او ولا لا ايه يا ان كل شي شيء فيه فيها ممكن اقدر تقدرون تسوون يكون تكون حق حقت عليه عليها وش يعني معنى سؤال لين بعد قبل هلا مرحبا السلام عليكم طيب يعني مره جدا حراير حرائر ورد الورد باقه باقات الباقه الباقات').split(' '));
  // كلمات بنفس المعنى. الأولى هي المعتمدة
  const SYN = {};
  ['مسكه بوكيه مسكات', 'عروس عرايس عرائس العروسه زفاف', 'صناعي صناعيه اصطناعي بلاستيك', 'سعر اسعار بكم تكلفه سعرها', 'دفع ادفع الدفع تحويل سداد احول', 'كرت بطاقه كروت بطاقات اهداء', 'مقاس قياس حجم ابعاد مقاسات طول عرض ارتفاع', 'دوام ساعات تفتحون تسكرون مفتوح تقفلون', 'قهوه جك كوفي', 'شوكلت شوكولاته شوكولا حلا', 'تواصل رقم رقمكم جوال ايميل بريد', 'انستقرام انستا انستغرام', 'توصيل توصلون توصلوا يوصل توصل', 'فازه فازات مركن اصيص سطل', 'تغليف ورق تلفون', 'عبارات عباره كلام جمله', 'يعيش يذبل يدوم تذبل يجلس عنايه اهتم', 'روشان روشن دريشه شباك', 'الوان لون اللون', 'مكونات مكوناتها محتوي محتواها فيها', 'اضافات اضافه اضيف', 'ميداليه ميداليات سلسله', 'حجز طلب اطلب احجز', 'ملكه خطوبه خطبه', 'مولود مواليد ولاده بيبي', 'موسم مواسم رمضان العيد توزيعات شعبنه']
    .forEach(l => { const w = l.split(' ').map(stem); w.forEach(x => { SYN[x] = w[0]; }); });
  function stem(w) {
    w = norm(w);
    if (w.length > 4) w = w.replace(/^(وال|بال|فال|كال|لل|ال)(?=...)/, '');
    if (w.length > 4) w = w.replace(/^و(?=....)/, '').replace(/^ال(?=...)/, '');
    if (w.length > 4) w = w.replace(/(كم|ها|هم|نا|ات|ين|ون|يه)$/, '');
    return w.length > 3 ? w.replace(/[هيك]$/, '') : w;
  }
  const toks = t => norm(t).split(' ').filter(w => w.length > 1 && !STOP.has(w)).map(stem).map(w => SYN[w] || w);

  const ar = n => Number(n).toLocaleString('ar-SA'), money = b => b.price == null ? 'سعرها نأكده لك على واتساب' : `${b.priceFrom ? 'من ' : ''}${ar(b.price)} ريال`;
  const on = x => !x.flag || C[x.flag], list = a => a.join('، '), L = [], add = (src, title, text, ask, go, id) => text && L.push({ src, title, text, ask: ask || '', go, id });

  FILES.forEach(f => add('ملفات حراير', f.title, f.text, f.ask, f.go));
  KN.faq.filter(on).forEach(f => add('الأسئلة الشائعة', f.q, f.a, (f.keywords || []).join(' '), f.go));
  add('بيانات المتجر', 'ساعات العمل', `ساعات العمل: ${C.WORKING_HOURS}.`, 'دوام متى تفتحون الجمعة اليوم');
  add('بيانات المتجر', 'العناية بالورد الطبيعي', (KN.care || []).join(' '), 'عناية موية شمس مكيف ساق يعيش يذبل');
  const drawn = ['catalog', 'designs', 'flowers', 'occasions', 'custom'];
  K.sections.filter(s => on(s) && !drawn.includes(s.id)).forEach(s => add('الأقسام', s.name, `${s.name}: ${s.note}.`, s.note, [s.name, s.go || '#sections']));
  add('الأقسام', 'خدمات مو متاحة الآن', [!C.SHOW_DABSH && 'دبش العروس', !C.SHOW_CARS && 'تزيين السيارات', !C.SHOW_LOOSE_FLOWERS && 'الورد المنثور', !C.SHOW_GARLANDS && 'سلاسل وأطواق الورد'].filter(Boolean).join(' و') + ' مو متاحة حاليًا. تابعينا في إنستقرام ويوصلك الجديد.', 'دبش سيارة سيارات تزيين منثور سلاسل أطواق');
  Object.entries(K.collections || {}).forEach(([cid, c]) => c.items.filter(i => !/^#bouquet-/.test(i.link || '')).forEach(i => add(c.title, i.name, `${i.name}: ${i.desc} ${i.details?.length ? 'فيها: ' + list(i.details) + '. ' : ''}${i.price == null ? 'السعر نأكده لك على واتساب.' : 'السعر ' + money(i) + '.'}`, `${c.title} ${i.badge || ''}`, ['شوفي ' + c.title, '#col-' + cid])));
  const x = K.addons.extras;
  add('الإضافات', 'إضافات الهدية', `تقدرين تضيفين لباقتك: ${list(x.map(e => e.label + (e.price ? ` بـ${ar(e.price)} ريال` : ' (السعر نأكده على واتساب)')))}.`, 'اضافة أكريليك اسم حسب الاختيار تغريسة كوب شوكلت هدية معها');
  add('الإضافات', 'عبارات التغريسات', `من عبارات التغريسات: ${list(K.addons.picks.slice(0, 9))}. ولو تبين عبارة ثانية اكتبيها لنا في الطلب.`, 'تغريسة تغريسات عبارة ستيكر');
  add('الإضافات', 'كروت الإهداء', `عندنا كروت لكل مناسبة: ${list(K.addons.cards.slice(0, 15))}. الكرت مجاني مع كل باقة وتكتبين فيه رسالتك.`, 'كرت بطاقة أنواع تصميم آية');
  add('الإضافات', 'عبارات أكواب القهوة', `عبارات الأكواب: ${list(K.designs.cupStickers.map(s => s.label))}.`, 'كوب أكواب أغنية أغاني ستيكر قهوة');
  K.occasions.forEach(o => K.cardMessages[o.id] && add('عبارات الكرت', `وش أكتب في كرت ${o.label}؟`, `هذي عبارات لكرت «${o.label}»:\n${K.cardMessages[o.id].map(m => '• ' + m).join('\n')}`, 'اكتب عبارة عبارات رسالة كرت بطاقة ' + o.label));
  add('تنسيق باقتك', 'أحجام الباقة', `الأحجام لما تنسّقين باقتك: ${list(K.sizes.map(s => `${s.label} (${s.note})`))}.`, 'حجم أحجام صغيرة كبيرة وسط كم وردة عدد', ['نسّقي باقتك', '#custom']);
  add('تنسيق باقتك', 'التغليف', `خيارات التغليف: ${list(K.wraps.map(w => w.label))}.`, 'تغليف ورق لون أسود كرافت فازة أنواع', ['نسّقي باقتك', '#custom']);
  add('تنسيق باقتك', 'ألوان الورد', `الألوان المتوفرة: ${list(K.palettes.map(p => p.label))}.`, 'الوان لون متوفرة', ['نسّقي باقتك', '#custom']);
  const occ = Object.fromEntries(K.occasions.map(o => [o.id, o.label])), pal = Object.fromEntries(K.palettes.map(p => [p.id, p.label]));
  K.bouquets.filter(b => b.real && !b.hidden).forEach(b => add('الباقات', b.name, `${b.name}: ${money(b)}. ${b.desc}${b.contents?.length ? ' فيها: ' + list(b.contents.map(c => (c.count > 1 ? ar(c.count) + ' ' : '') + c.flower)) + '.' : ''}${b.dims ? ` مقاس المركن: ${b.dims}.` : ""}`, `${b.code} ${pal[b.palette] || ''} ${(b.occasions || []).map(o => occ[o]).join(' ')}`, ['شوفي الباقة', '#bouquet-' + b.id], b.id));

  // الفهرس: العنوان وزنه أعلى من كلمات البحث، وكلمات البحث أعلى من النص
  const docs = L.map(d => { const tf = {}; [[d.title, 3], [d.ask, 2], [d.text, 1]].forEach(([t, w]) => new Set(toks(t)).forEach(k => { tf[k] = (tf[k] || 0) + w; })); return { d, tf, len: Object.keys(tf).length }; });
  const df = {}; docs.forEach(x => Object.keys(x.tf).forEach(k => { df[k] = (df[k] || 0) + 1; }));
  const N = docs.length, avg = docs.reduce((s, x) => s + x.len, 0) / N, idf = k => Math.log(1 + (N - (df[k] || 0) + .5) / ((df[k] || 0) + .5));

  /** يرجع أقرب المقاطع. cover = كم من سؤالها موجود فعلًا في المقطع (من ٠ إلى ١)، وتحت الحد نقول «ما عندي جواب» بدل ما نخترع */
  function search(q, n = 4, min = .5) {
    const ks = [...new Set(toks(q))]; if (!ks.length) return [];
    const all = ks.reduce((s, k) => s + idf(k), 0);
    return docs.map(x => {
      let s = 0, hit = 0;
      for (const k of ks) { const f = x.tf[k]; if (!f) continue; const w = idf(k); hit += w; s += w * f * 2.2 / (f + 1.2 * (.4 + .6 * x.len / avg)); }
      return { ...x.d, score: s, cover: hit / all };
    }).filter(r => r.cover >= min).sort((a, b) => b.score * b.cover - a.score * a.cover).slice(0, n);
  }
  const context = (q, n = 4) => search(q, n, .25).map(r => `[${r.src}: ${r.title}]${r.id ? ` (id: ${r.id})` : ''} ${r.text}`).join('\n');
  return { search, context, size: N, chunks: L };
})(window.STORE_CONFIG, window.CATALOG, window.KNOWLEDGE, window.HARAYER_FILES || []);
