/* «حريرة» — مساعدة المتجر. تشتغل فورًا بدون اشتراك أو مفتاح API،
   وتعتمد على data/knowledge.js و data/catalog.js */
{
const C = window.STORE_CONFIG, K = window.CATALOG, KN = window.KNOWLEDGE, WA = window.WA, AP = window.APP;
const $ = s => document.querySelector(s);

// توحيد الكتابة العربية: بدون تشكيل، همزات موحدة، أرقام لاتينية
function norm(t) {
  return String(t || '').toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[^؀-ۿa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
const has = (t, words) => words.some(w => t.includes(norm(w)));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

const OCC = { graduation: ['تخرج', 'خريج', 'تخرجت'], birthday: ['ميلاد', 'بيرثدي', 'عيد ميلاد'], newborn: ['مولود', 'ولاده', 'بيبي', 'ولدت', 'مواليد'],
  love: ['حب', 'حبيب', 'زوجتي', 'رومانس', 'زوجي', 'اعتذار', 'اسف'], engagement: ['خطوبه', 'خطبه', 'ملكه', 'خطيبتي'], anniversary: ['زواج', 'ذكري', 'عيد زواج', 'عرس'],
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
function reply(raw) {
  const t = norm(raw), o = { hours: C.WORKING_HOURS, city: C.CITY, cur: C.CURRENCY, min: Math.min(...K.bouquets.map(b => b.price || 1e9)), fee: KN.delivery.fee };
  const A = KN.answers;

  if (pending === 'district') { pending = ''; const r = district(raw, t, o, true); if (r) return r; }

  if (has(t, ['دبش', 'صواني', 'صناديق', 'جهاز العروس', 'جهاز عروس', 'شبكه العروس']))
    return { text: A.dabsh, acts: [['افتحي نموذج الاستشارة', '#dabsh-request'], ['شوفي معرض الإلهام', '#dabsh']] };

  if (has(t, ['توصلون', 'توصلوا', 'توصيل', 'توصل', 'حيي', 'حينا', 'منطقتي', 'منطقه', 'تغطون', 'الحي']) && !has(t, ['نفس اليوم', 'اليوم', 'كم رسوم', 'رسوم'])) {
    const r = district(raw, t, o, false); if (r) return r;
    pending = 'district'; return { text: fill(A.deliveryAsk, o) };
  }
  if (has(t, ['رسوم التوصيل', 'سعر التوصيل', 'كم التوصيل', 'رسوم'])) return { text: KN.delivery.fee + '.' };

  if (has(t, ['قهوه', 'جك', 'بوكس الضيافه'])) return {
    text: 'عندنا بوكس قهوة الضيافة: قهوة في بوكس بصنبور ومعه أكوابه، بلون أبيض أو وردي، وتختارين العبارة على الأكواب. السعر والتفاصيل يأكدها لك المتجر على واتساب 🌷',
    acts: [['شوفي بوكس القهوة', '#col-coffee'], ['أكواب ورد مع قهوة', '#sections']] };

  const occ = pick(OCC, t), col = pick(COL, t), bud = budget(t);
  const wantsFlowers = has(t, ['اقترح', 'رشح', 'وش تنصح', 'ابي باقه', 'ابغى باقه', 'ابي ورد', 'ابغى ورد', 'ابي هديه', 'ابغى هديه', 'وش عندكم', 'ابي بوكيه']);
  const notReco = has(t, ['يعيش', 'يذبل', 'العنايه', 'انسق', 'تنسيق', 'بنفسي', 'على ذوقي']);
  if (!notReco && (occ || col || bud || wantsFlowers)) return recommend(occ, col, bud, o);

  if (has(t, ['انسق', 'تنسيق باقه', 'على ذوقي', 'بنفسي', 'اختار الالوان', 'باقه خاصه', 'مخصص']))
    return { text: A.custom, acts: [['ابدئي تنسيق باقتك', '#custom']] };

  for (const f of KN.faq) if (has(t, f.keywords)) return { text: f.a };

  if (has(t, ['دوام', 'ساعات', 'متي تفتحون', 'تفتحون', 'تسكرون', 'مفتوح', 'الساعه كم'])) return { text: fill(A.hours, o) };
  if (has(t, ['وين موقعكم', 'موقعكم', 'وينكم', 'العنوان', 'لوكيشن', 'استلام', 'اجي لكم'])) return { text: fill(A.location, o) };
  if (has(t, ['سعر', 'اسعار', 'بكم', 'كم سعر', 'غالي'])) return { text: o.min >= 1e9 ? 'أسعار الباقات يأكدها لك فريق المتجر على واتساب حسب الباقة والحجم 🌷' : fill(A.prices, o), acts: [['شوفي كل الباقات', '#shop']] };
  if (has(t, ['شكرا', 'يعطيك العافيه', 'تسلمين', 'مشكوره', 'ثانكس'])) return { text: A.thanks };
  if (has(t, ['السلام', 'هلا', 'مرحبا', 'هاي', 'صباح', 'مساء']) && t.split(' ').length <= 4) return { text: A.greeting };

  return { text: A.unknown, ask: raw };
}

function district(raw, t, o, explicit) {
  const ds = KN.delivery.districts;
  const hit = ds.find(d => t.includes(norm(d)) || t.includes(norm(d).replace(/^ال/, '')));
  if (hit) return { text: fill(KN.answers.deliveryYes, { ...o, d: hit }), acts: [['اختاري باقة', '#shop']] };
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
  return { text, acts: items.map(b => [b.name + ' — ' + AP.money(b.price), '#bouquet-' + b.id]).concat([['أنسّق باقة على ذوقي', '#custom']]) };
}

/* ───── واجهة المحادثة ───── */
const chat = $('#chat'), log = $('#chatLog'), fab = $('#botFab'), input = $('#chatIn');
function add(who, text, acts, ask) {
  const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text;
  if (acts?.length || ask) {
    const box = document.createElement('div'); box.className = 'acts';
    (acts || []).forEach(([label, href]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', () => { location.hash = href; if (matchMedia('(max-width:760px)').matches) toggle(false); }); box.append(b); });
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
function toggle(open) {
  chat.classList.toggle('on', open); document.body.classList.toggle('chat-open', open);
  fab.setAttribute('aria-expanded', open);
  if (open) {
    if (!log.children.length) {
      const w = document.createElement('div'); w.className = 'bot-welcome'; w.setAttribute('aria-hidden', 'true');
      w.innerHTML = C.BOT_AVATAR ? `<img src="${C.BOT_AVATAR.replace(/"/g, '')}" alt="">` : '<svg style="width:44px;height:62px;--leaf:#6B7F3A"><use href="#logo"/></svg>';
      log.append(w); add('b', KN.answers.greeting.replace('حريرة', C.BOT_NAME));
    }
    setTimeout(() => input.focus(), 50);
  }
  else fab.focus();
}
async function send(text) {
  text = text.trim(); if (!text) return;
  log.querySelector('.bot-welcome')?.remove();
  add('u', text);
  let r = reply(text);
  if (r.ask && C.BOT_AI_ENDPOINT) { // اختياري: خادم ذكاء اصطناعي خاص بالمتجر
    try { const res = await fetch(C.BOT_AI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, knowledge: KN, catalog: K }) });
      const j = await res.json(); if (j && j.answer) r = { text: String(j.answer) }; } catch (e) { }
  }
  setTimeout(() => add('b', r.text, r.acts, r.ask), 250);
}
fab.addEventListener('click', () => toggle(!chat.classList.contains('on')));
$('#chatClose').addEventListener('click', () => toggle(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('on')) toggle(false); });
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; send(v); });
['أبي ورد تخرج بحدود ٢٠٠', 'أبي بوكس قهوة للضيافة', 'توصلون لحيّي؟', 'كيف أطلب تنسيق دبشي؟', 'أبي أنسّق باقتي', 'كم يعيش الورد؟'].forEach(q => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.addEventListener('click', () => send(q)); $('#chatQuick').append(b);
});
window.BOT = { reply, norm, send, toggle };
}
