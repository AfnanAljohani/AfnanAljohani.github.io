/* مساعدة المتجر. وضعين:
   ١) بدون خادم: ترد من data/knowledge.js و data/catalog.js، وتضيف للسلة. مجانية.
   ٢) إيجنت ذكاء اصطناعي: لما ينكتب AGENT_API في config.js. ولو تعطل الخادم ترجع للوضع الأول لحالها. */
{
const C = window.STORE_CONFIG, K = window.CATALOG, KN = window.KNOWLEDGE, WA = window.WA, AP = window.APP;
const $ = s => document.querySelector(s);

// توحيد الكتابة العربية: بدون تشكيل، همزات موحدة، أرقام لاتينية
function norm(t) {
  return String(t || '').toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[؟،؛]|[^؀-ۿa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
const has = (t, words) => words.some(w => t.includes(norm(w)));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

const OCC = { graduation: ['تخرج', 'خريج', 'تخرجت'], birthday: ['ميلاد', 'بيرثدي', 'عيد ميلاد'], newborn: ['مولود', 'ولاده', 'بيبي', 'ولدت', 'مواليد'],
  love: ['حب', 'حبيب', 'زوجتي', 'رومانس', 'زوجي', 'اعتذار', 'اسف'], engagement: ['خطوبه', 'خطبه', 'ملكه', 'خطيبتي'], anniversary: ['زواج', 'ذكري', 'عيد زواج'],
  friend: ['صديقتي', 'صديقه', 'صاحبتي', 'شكر', 'تقدير', 'معلم', 'مدير'], newhome: ['منزل', 'بيت جديد', 'سكن جديد', 'مبارك'], success: ['نجاح', 'نجحت', 'ترقيه'],
  getwell: ['مريض', 'سلامتك', 'مستشفي', 'عمليه', 'شفاء', 'سلامه', 'خطاك السوء'] };
const COL = { fuchsia: ['فوشي', 'فوشيا'], sunny: ['اصفر', 'برتقالي'], burgundy: ['احمر', 'عنابي', 'خمري'], blush: ['وردي', 'بينك', 'زهري'], white: ['ابيض', 'سكري', 'كريمي'], peach: ['خوخي', 'مشمشي'], lilac: ['بنفسجي', 'ليلكي', 'موف', 'لافندر'] };
const WORDNUM = [['خمسميه', 500], ['خمس ميه', 500], ['اربعميه', 400], ['اربع ميه', 400], ['ثلاثميه', 300], ['ثلاث ميه', 300], ['ثلثميه', 300], ['ميتين', 200], ['مئتين', 200], ['ميه', 100], ['مئه', 100], ['الف', 1000]];

function budget(t) {
  const m = t.match(/\d{2,5}/); if (m) return +m[0];
  for (const [w, v] of WORDNUM) if (t.includes(w)) return v;
  return 0;
}
const pick = (map, t) => Object.keys(map).find(k => has(t, map[k]));

let pending = '';
// سؤال جديد مو اسم حي: فيه رقم أو كلمة من كلمات الأسئلة الثانية
const newTopic = t => /\d/.test(t) || t.split(' ').some(w => ['كم', 'بكم', 'وش', 'كيف', 'متي', 'ليش', 'ابي', 'ابغي', 'عندكم', 'وين'].includes(w))
  || has(t, ['سعر', 'اسعار', 'ريال', 'باقه', 'باقات', 'بوكيه', 'هديه', 'دفع', 'طلبي', 'الغاء', 'استرجاع', 'دوام', 'شكرا', 'موظف', 'نفس اليوم', 'رسوم', 'مسكه', 'اكواب', 'سياره', 'قهوه']);
function reply(raw) {
  raw = raw.replace(/^\s*(و?عليكم\s+)?(ال)?سلام(\s+عليكم)?(\s+ورحم[ةه] الله)?(\s+وبركاته)?[\s،,.]+(?=\S.{3,})/, ''); // «السلام عليكم، كم سعر…» نجاوب على السؤال نفسه
  const t = norm(raw), o = { hours: C.WORKING_HOURS, city: C.CITY, cur: C.CURRENCY, min: Math.min(...K.bouquets.map(b => b.price || 1e9)), fee: KN.delivery.fee, now: KN.area.now };
  const A = KN.answers;

  if (pending === 'district' && !KN.area.find(raw)) { const c = command(t); if (c) { pending = ''; return c; } }
  if (pending === 'district' && !KN.area.find(raw) && !KN.area.inText(raw) && newTopic(t)) pending = '';
  if (pending === 'district') { pending = ''; const r = district(raw, t, o, true); if (r) return r; }

  // السلام والترحيب أول، عشان «سلام» ما تنفهم «الحمد لله على السلامة»
  if (/^((و?عليكم )?(ال)?سلام( عليكم)?( ورحمه الله)?( وبركاته)?|هلا( والله)?|ياهلا|يا هلا|مرحبا|اهلا|اهلين|هاي|صباح (الخير|النور|الورد)|مساء (الخير|النور|الورد))$/.test(t)) return { text: (/سلام/.test(t) ? 'وعليكم السلام ورحمة الله 🌷 ' : 'يا هلا والله 🌷 ') + 'أنا المساعدة الآلية لحراير الورد. وش المناسبة اللي تبين لها ورد؟' };
  if (has(t, ['موظف', 'انسان', 'شخص حقيقي', 'اشخاص حقيقي', 'خدمه العملاء', 'اكلم احد', 'اكلمكم'])) return { text: 'أبشري، اضغطي الزر وينفتح لك واتساب المتجر، ويرد عليك أحد من فريقنا وقت الدوام.', ask: lastAsk(raw) };

  // ما عندنا سياسة استرجاع مكتوبة للحين، فما نوعد بشي. لما تعتمدونها اكتبوها هنا
  if (has(t, ['وين طلبي', 'وصل طلبي', 'يوصل طلبي', 'طلبي وصل', 'طلبي تاخر', 'تاخر طلبي', 'حاله طلبي', 'حاله الطلب', 'تتبع'])) return { text: 'متابعة الطلبات عن طريق واتساب. راسلينا من نفس المحادثة اللي أرسلتي منها طلبك، ونقول لك وين وصل 🌷', ask: raw };
  if (has(t, ['استرجاع', 'ارجاع', 'ترجيع', 'استبدال', 'الغاء', 'الغي', 'كنسل', 'ارجع الباقه', 'ارجع الورد', 'ارجع الطلب', 'ترجعون'])) return { text: 'الإلغاء والاسترجاع يأكده لك فريق المتجر على واتساب حسب طلبك. أرسلي لهم سؤالك من الزر.', ask: raw };
  if (!C.SAME_DAY_DELIVERY && (has(t, ['نفس اليوم', 'مستعجل', 'بسرعه']) || (has(t, ['توصل', 'توصيل', 'يوصل']) && t.split(' ').some(w => ['اليوم', 'الحين', 'الليله'].includes(w))))) return { text: 'ما نقدر نوعدك بنفس اليوم من هنا. اختاري التاريخ والساعة اللي تناسبك، والمتجر يأكد لك الموعد على واتساب.', ask: raw };
  if (/^(كم |بكم |وش )?(ال)?(سعر|اسعار)(كم)?( كم| لو سمحتي| لو سمحتوا)?$/.test(t)) return { text: o.min >= 1e9 ? A.unknown : fill(A.prices, o), acts: [['شوفي كل الباقات', '#shop']] };
  if (/^(كم|بكم|وش) ?(سعر|اسعار|اسعاركم)? ?(ال)?(ورد|باقات|باقه|بوكيه|بوكيهات|اسعار|اسعاركم|عندكم)?$/.test(t) && has(t, ['كم', 'سعر', 'اسعار'])) return { text: o.min >= 1e9 ? A.unknown : fill(A.prices, o), acts: [['شوفي كل الباقات', '#shop']] };
  // أسئلة المعلومات (ليش، الفرق، المقاس...) تروح لملفات حراير أول
  // «وش أكتب لـ…»: عبارات المناسبة نفسها، عشان المريض ما تطلع له عبارات المواليد
  if (has(t, ['اكتب', 'عبارات', 'عباره'])) { const oc = pick(OCC, t), r = oc && fromFiles('عبارات كرت ' + K.occasions.find(x => x.id === oc).label, .4); if (r) return r; }
  const info = has(t, ['وش يعني', 'معني', 'ليش', 'الفرق', 'فرق بين', 'مقاس', 'مكونات', 'وش فيها', 'قصه', 'اكتب', 'عبارات', 'عباره', 'انواع', 'اضافات', 'الميداليه', 'ذكري لي', 'ذكروني', 'كيف اختار', 'محتاره']);
  if (info) { const r = fromFiles(raw, .5); if (r) return r; }

  const cmd = command(t); if (cmd) return cmd;

  if (has(t, ['دبش', 'جهاز العروس', 'جهاز عروس']) && !C.SHOW_DABSH) return { text: 'هالخدمة مو متاحة حاليًا. عندنا مسكات عرايس طبيعية وصناعية لو تبين تشوفينها 🌷', acts: [['شوفي المسكات', '#col-bridal']] };
  if (C.SHOW_DABSH && has(t, ['دبش', 'صواني', 'صناديق', 'جهاز العروس', 'جهاز عروس', 'شبكه العروس']))
    return { text: A.dabsh, acts: [['افتحي نموذج الاستشارة', '#dabsh-request'], ['شوفي معرض الإلهام', '#dabsh']] };

  if (has(t, ['توصلون', 'توصلوا', 'توصيل', 'توصل', 'حيي', 'حينا', 'منطقتي', 'منطقه', 'تغطون', 'الحي']) && !has(t, ['نفس اليوم', 'اليوم', 'كم رسوم', 'رسوم', 'مجاني', 'ببلاش', 'كم سعر', 'بكم'])) {
    const r = district(raw, t, o, false); if (r) return r;
    pending = 'district'; return { text: fill(A.deliveryAsk, o) };
  }
  if (has(t, ['موقعكم', 'وينكم', 'لوكيشن', 'وين محلكم', 'وين المحل'])) return { text: fill(A.location, o) };
  if (has(t, ['رسوم التوصيل', 'سعر التوصيل', 'كم التوصيل', 'رسوم', 'التوصيل مجاني', 'توصيل مجاني', 'التوصيل بكم', 'بكم التوصيل', 'التوصيل ببلاش'])) return { text: KN.delivery.fee + '.' };

  for (const [words, id] of [[['كوب', 'اكواب', 'نسنس'], '#cups'], [['سياره', 'سيارات', 'سيارتي', 'سيارتنا'], '#cars']]) if (has(t, words)) { const f = KN.faq.find(x => x.go?.[1] === id && (!x.flag || C[x.flag])); if (f) return { text: f.a, acts: [f.go] }; }

  if (has(t, ['قهوه', 'جك', 'بوكس الضيافه'])) return {
    text: 'عندنا بوكس قهوة الضيافة: قهوة في بوكس بصنبور ومعه أكوابه، بلون أبيض أو وردي، وتختارين العبارة على الأكواب. التجهيز ياخذ ٧ أيام، والسعر والتفاصيل يأكدها لك المتجر على واتساب 🌷',
    acts: [['شوفي بوكس القهوة', '#col-coffee'], ['أكواب حراير', '#cups']] };

  const occ = pick(OCC, t), col = pick(COL, t), bud = budget(t);
  const wantsFlowers = has(t, ['اقترح', 'رشح', 'وش تنصح', 'ابي باقه', 'ابغى باقه', 'ابي ورد', 'ابغى ورد', 'ابي هديه', 'ابغى هديه', 'وش عندكم', 'ابي بوكيه']);
  const notReco = has(t, ['يعيش', 'يذبل', 'العنايه', 'انسق', 'تنسيق', 'بنفسي', 'على ذوقي']);
  if (!notReco && (occ || col || bud || wantsFlowers)) return recommend(occ, col, bud, o);

  if (has(t, ['انسق', 'تنسيق باقه', 'على ذوقي', 'بنفسي', 'اختار الالوان', 'باقه خاصه', 'مخصص']))
    return { text: A.custom, acts: [['ابدئي تنسيق باقتك', '#custom']] };

  { const r = fromFiles(raw, .75); if (r) return r; }
  for (const f of KN.faq) if (has(t, f.keywords)) return { text: f.a, acts: f.go ? [f.go] : undefined };

  if (has(t, ['دوام', 'ساعات', 'متي تفتحون', 'تفتحون', 'تسكرون', 'مفتوح', 'الساعه كم'])) return { text: fill(A.hours, o) };
  if (has(t, ['وين موقعكم', 'موقعكم', 'وينكم', 'العنوان', 'لوكيشن', 'استلام', 'اجي لكم'])) return { text: fill(A.location, o) };
  if (has(t, ['سعر', 'اسعار', 'بكم', 'كم سعر', 'غالي'])) return { text: o.min >= 1e9 ? 'أسعار الباقات يأكدها لك فريق المتجر على واتساب حسب الباقة والحجم 🌷' : fill(A.prices, o), acts: [['شوفي كل الباقات', '#shop']] };
  if (has(t, ['شكرا', 'يعطيك العافيه', 'تسلمين', 'مشكوره', 'ثانكس'])) return { text: A.thanks };
  if (has(t, ['السلام', 'هلا', 'مرحبا', 'هاي', 'صباح', 'مساء']) && t.split(' ').length <= 4) return { text: greet() };

  return fromFiles(raw, .58) || { text: A.unknown, ask: raw };
}
// RAG بدون خادم: أقرب مقطع من ملفات حراير، ومعه اسم مصدره
function fromFiles(q, min) {
  const r = window.RAG?.search(q, 1, min)[0]; if (!r) return null;
  if (r.id) last = r.id;
  return { text: r.text, acts: r.go ? [r.go] : undefined, add: r.id, src: r.src };
}

const greet = () => fill(KN.answers.greeting, { bot: C.BOT_NAME });
// أطول اسم مطابق أول، عشان «لمسة الجوري الوردي الغامق» ما تنحسب «الوردي»
const findBouquet = t => [...K.bouquets].sort((a, b) => b.name.length - a.name.length).find(b => t.includes(norm(b.name)) || (b.code && t.includes(norm(b.code))));
let last = ''; // آخر باقة انذكرت
function command(t) {
  const b = findBouquet(t); if (b) last = b.id;
  if (has(t, ['ضيفي', 'اضيفي', 'حطي', 'ضيفيها', 'حطيها']) && (b || last) && !has(t, ['كرت', 'بطاقه'])) {
    const x = b || AP.byId(K.bouquets, last), m = t.replace(norm(x.name), '').match(/(?:^|\s)(\d{1,2})(?=\s|$)/), q = Math.max(1, Math.min(20, m ? +m[1] : 1));
    AP.addToCart(x.id, q); return { text: `أضفت «${x.name}»${q > 1 ? ' × ' + q.toLocaleString('ar-SA') : ''} لسلتك 🌷`, acts: [['افتحي السلة وكمّلي الطلب', '#cart']] };
  }
  if (has(t, ['سلتي', 'السله', 'وش طلبت'])) {
    const c = AP.cart(); if (!c.length) return { text: 'سلتك فاضية للحين. قولي لي المناسبة والميزانية وأقترح لك.' };
    return { text: 'في سلتك:\n' + c.map(i => { const y = AP.byId(K.bouquets, i.id); return `• ${y.name} × ${i.qty.toLocaleString('ar-SA')}: ${AP.lineTotal(y, i.qty)}`; }).join('\n'), acts: [['كمّلي الطلب', '#cart']] };
  }
  if (b) return { text: `${b.name}: ${AP.lineTotal(b, 1)}\n${b.desc}`, acts: [['شوفي الباقة', '#bouquet-' + b.id]], add: b.id };
  return null;
}

function district(raw, t, o, explicit) {
  const AR = KN.area, hit = (explicit && AR.find(raw)) || AR.inText(raw);
  if (hit) return AR.isOn(hit) ? { text: fill(KN.answers.deliveryYes, { ...o, d: hit }), acts: [['اختاري باقة', '#shop']] } : { text: fill(KN.answers.deliverySoon, { ...o, d: hit }), ask: 'بلّغوني لما توصلون حي ' + hit };
  if (/(^|\s)[لب]?ابحر(\s|$)/.test(t)) return { text: fill(KN.answers.deliveryYes, { ...o, d: AR.now }), acts: [['اختاري باقة', '#shop']] };
  // حاول يلقط اسم الحي بعد كلمة «حي»
  const m = raw.match(/حي\s+([؀-ۿ ]{2,25})/);
  const name = m ? m[1].trim().replace(/[؟?!.]+$/, '') : (explicit ? raw.trim().replace(/[؟?!.]+$/, '') : '');
  if (name && name.length <= 25) return { text: fill(KN.answers.deliveryNo, { ...o, d: name }), ask: 'توصلون لحي ' + name + '؟' };
  return null;
}

function recommend(occ, col, bud, o) {
  let list = K.bouquets.filter(b => b.price != null);
  const f1 = list.filter(b => (!occ || b.occasions.includes(occ)) && (!col || b.palette === col) && (!bud || b.price <= bud));
  let text, items = f1;
  const what = [occ && K.occasions.find(x => x.id === occ).label, col && K.palettes.find(x => x.id === col).label, bud && ('ميزانية ' + bud + ' ' + o.cur)].filter(Boolean).join(' و') || 'طلبك';
  if (f1.length) text = fill(KN.answers.suggest, { what });
  else {
    items = list.filter(b => (!bud || b.price <= bud) && (!occ || b.occasions.includes(occ)));
    if (!items.length) items = list.filter(b => !bud || b.price <= bud);
    if (!items.length) items = [...list].sort((a, b) => a.price - b.price);
    text = KN.answers.noMatch;
  }
  items = items.sort((a, b) => (bud ? b.price - a.price : a.price - b.price)).slice(0, 3);
  return { text, acts: items.map(b => [b.name + ' — ' + AP.lineTotal(b, 1), '#bouquet-' + b.id]).concat([['أنسّق باقة على ذوقي', '#custom']]) };
}

/* ───── واجهة المحادثة ───── */
// آخر أسئلة الزبونة، عشان الموظفة تفهم الموضوع بدون ما تعيد الزبونة كلامها
function lastAsk(extra) { const q = hist.filter(m => m.role === 'user').map(m => m.text).filter(x => !/^(و?عليكم )?(ال)?سلام|^هلا|^مرحبا|موظف/.test(norm(x))).slice(-4); return q.length ? q.map(x => '• ' + x).join('\n') : (extra || 'أبي أتكلم مع موظفة'); }
const chat = $('#chat'), log = $('#chatLog'), fab = $('#botFab'), input = $('#chatIn');
function add(who, text, acts, ask, addId, src) {
  const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text;
  if (who === 'b' && C.VOICE_API) { const s = document.createElement('button'); s.type = 'button'; s.className = 'say'; mark(s); s.addEventListener('click', () => say(text, s)); m.append(s); if (voiceOn) say(text, s); }
  if (src) { const s = document.createElement('small'); s.className = 'src'; s.textContent = 'من: ' + src; m.append(s); }
  if (acts?.length || ask || addId) {
    const box = document.createElement('div'); box.className = 'acts';
    (acts || []).forEach(([label, href]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', () => { location.hash = href; if (matchMedia('(max-width:760px)').matches) toggle(false); }); box.append(b); });
    if (addId) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'أضيفيها للسلة'; b.addEventListener('click', () => { AP.addToCart(addId, 1); add('b', 'انضافت لسلتك 🌷', [['افتحي السلة', '#cart']]); }); box.append(b); }
    if (ask) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = WA.ready() ? 'أرسلي سؤالي للمتجر عبر واتساب' : 'جهّزي سؤالي للواتساب';
      b.addEventListener('click', async () => {
        const msg = `السلام عليكم، عندي سؤال لـ ${C.STORE_NAME}:\n${ask}`;
        if (WA.ready()) { window.open(WA.link(msg), '_blank', 'noopener'); return; }
        const ok = await WA.copy(msg);
        add('b', (ok ? 'نسخت لك السؤال ✓ ' : '') + 'التواصل عبر واتساب بيتفعّل قريبًا، وتقدرين ترسلينه لهم أول ما يتفعّل.');
      });
      box.append(b);
    }
    m.append(box);
  }
  log.append(m); log.scrollTop = log.scrollHeight;
}
/* ───── الصوت: هيوماين فويس عن طريق خادمنا (المفتاح ما يوصل المتصفح) ───── */
const SPK = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>';
const ICO = { idle: SPK + '<path d="M15 9a4.2 4.2 0 0 1 0 6M17.6 6.4a8 8 0 0 1 0 11.2"/>', off: SPK + '<path d="m15.5 9.5 5 5m0-5-5 5"/>', play: '<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>' };
const ico = k => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
// شكل أيقونة الرد: idle تنتظر، load تجهّز الصوت، play شغّالة، err ما توفر الصوت
function mark(b, st = 'idle') {
  const t = { idle: 'اسمعي الرد بصوت نورة', load: 'نجهّز الصوت', play: 'وقّفي الصوت', err: 'الصوت مو متاح الحين، جربي مرة ثانية' }[st];
  b.innerHTML = ico(st === 'play' ? 'play' : st === 'err' ? 'off' : 'idle') + (st === 'err' ? '<span>الصوت مو متاح الحين</span>' : '');
  b.dataset.st = st; b.title = t; b.setAttribute('aria-label', t);
}
const player = new Audio(); let voiceOn = false, turn = 0;
try { voiceOn = !!C.VOICE_API && localStorage.getItem('hr_voice') === '1'; } catch (e) { }
async function say(text, btn, file) { // file: مقطع مسجّل جاهز بدل ما نطلبه من الخادم
  if (!player.paused && player.btn === btn) { turn++; player.pause(); mark(btn); return; }
  const my = ++turn; player.pause(); if (player.btn) mark(player.btn);
  player.btn = btn; mark(btn, 'load');
  try {
    let url = file;
    if (!file) { const r = await fetch(C.VOICE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    if (!r.ok) throw 0; url = URL.createObjectURL(await r.blob()); } if (my !== turn) { URL.revokeObjectURL(url); mark(btn); return; }
    if (player.url) URL.revokeObjectURL(player.url); player.url = url; player.src = url;
    player.onended = () => { mark(btn); };
    await player.play(); mark(btn, 'play');
  } catch (e) { if (my === turn) mark(btn, 'err'); }
}
/* شاشة الترحيب: صورة الشخصية كبيرة وزر البداية، مثل المساعدين الرقميين */
function stage() {
  const s = document.createElement("div"); s.className = "stage";
  s.innerHTML = `<div class="stage-t"><b></b><span>أساعدك تختارين وردك</span></div><img src="${C.BOT_STAGE.replace(/"/g, "")}" alt=""><div class="stage-b"><small>مساعدة آلية، وصورتي مصنوعة بالذكاء الاصطناعي</small><button type="button" class="stage-go">ابدئي المحادثة</button></div>`;
  s.querySelector("b").textContent = C.BOT_NAME;
  s.querySelector(".stage-go").addEventListener("click", () => { s.remove(); input.focus(); const b = log.querySelector('.say.hi'); if (b) say('', b, C.GREETING_AUDIO); });
  chat.append(s);
}
function toggle(open) {
  chat.classList.toggle('on', open); document.body.classList.toggle('chat-open', open);
  fab.setAttribute('aria-expanded', open);
  if (open) {
    if (!log.children.length) {
      if (C.BOT_STAGE) stage();
      add("b", greet());
      if (C.GREETING_AUDIO && !C.VOICE_API) { const b = document.createElement('button'); b.type = 'button'; b.className = 'say hi'; mark(b); b.addEventListener('click', () => say('', b, C.GREETING_AUDIO)); log.lastChild.append(b); }
    }
    setTimeout(() => (chat.querySelector(".stage-go") || input).focus(), 50);
  }
  else { turn++; player.pause(); if (player.btn) mark(player.btn); fab.focus(); }
}
/* ───── إيجنت الذكاء الاصطناعي (الخادم) ─────
   نرسل آخر المحادثة والسلة. الخادم يرجّع نص + أوامر محدودة ننفذها هنا، وكل أمر نتأكد منه قبل التنفيذ. */
const hist = []; let busy = false;
async function agent() {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000);
  try {
    const res = await fetch(C.AGENT_API, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-12), cart: AP.cart() }) });
    if (!res.ok) return null;
    const j = await res.json(); if (!j || typeof j.text !== 'string' || !j.text.trim()) return null;
    const acts = []; let ask = '';
    for (const a of (Array.isArray(j.actions) ? j.actions : []).slice(0, 6)) {
      const b = a.id && AP.byId(K.bouquets, a.id);
      if (a.type === 'add_to_cart' && b) { AP.addToCart(b.id, Math.max(1, Math.min(20, a.qty | 0))); acts.push(['افتحي السلة', '#cart']); }
      else if (a.type === 'show_bouquet' && b) acts.push([`${b.name} — ${AP.lineTotal(b, 1)}`, '#bouquet-' + b.id]);
      else if (a.type === 'open_cart') acts.push(['كمّلي الطلب والدفع', '#cart']);
      else if (a.type === 'handoff') ask = String(a.summary || '').slice(0, 500);
    }
    return { text: j.text, acts: acts.filter((x, i) => acts.findIndex(y => y[1] === x[1]) === i), ask };
  } catch (e) { return null; } finally { clearTimeout(to); }
}
async function send(text) {
  text = text.trim(); if (!text || busy) return;
  chat.querySelector(".stage")?.remove();
  add('u', text); hist.push({ role: 'user', text });
  let r = null;
  if (C.AGENT_API) {
    busy = true; const w = document.createElement('div'); w.className = 'msg b typing'; w.textContent = 'أدوّر لك…'; log.append(w); log.scrollTop = log.scrollHeight;
    r = await agent(); w.remove(); busy = false;
  } else await new Promise(k => setTimeout(k, 250));
  r = r || reply(text);
  hist.push({ role: 'assistant', text: r.text });
  add('b', r.text, r.acts, r.ask, r.add, r.src);
}

fab.addEventListener('click', () => toggle(!chat.classList.contains('on')));
$('#chatClose').addEventListener('click', () => toggle(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('on')) toggle(false); });
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; send(v); });
['أبي ورد تخرج بحدود ٢٠٠', 'أبي بوكس قهوة للضيافة', 'توصلون لحيّي؟', 'عندكم مسكات عرايس؟', 'أبي أنسّق باقتي', 'كم يعيش الورد؟', 'وش أكتب في كرت التخرج؟', 'وش يعني الروشان؟'].forEach(q => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.addEventListener('click', () => send(q)); $('#chatQuick').append(b);
});
if (WA.ready()) { const h = $('#humanBtn'); h.hidden = false; h.addEventListener('click', () => window.open(WA.link(`السلام عليكم، أبي أتكلم مع موظفة من ${C.STORE_NAME} 🌷\nكنت أسأل المساعدة عن:\n${lastAsk()}`), '_blank', 'noopener')); }
if (C.VOICE_API) { const b = $('#voiceTg'), f = () => { b.setAttribute('aria-pressed', voiceOn); b.innerHTML = ico(voiceOn ? 'idle' : 'off'); b.title = voiceOn ? 'القراءة التلقائية شغّالة' : 'خلي نورة تقرأ كل رد'; }; b.hidden = false; f();
  b.addEventListener('click', () => { voiceOn = !voiceOn; if (!voiceOn) { turn++; player.pause(); } try { localStorage.setItem('hr_voice', voiceOn ? '1' : '0'); } catch (e) { } f(); }); }
if (C.AGENT_API) $('#botSub').textContent = 'مساعدة ذكاء اصطناعي — لا تكتبين بيانات بطاقتك هنا';
window.BOT = { reply, norm, send, toggle };
}
