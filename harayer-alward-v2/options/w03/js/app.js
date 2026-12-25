/* المنطق الرئيسي للموقع: التنقل، الكتالوج، الطلبات، تنسيق الباقة، الدبش */
{
const C = window.STORE_CONFIG, K = window.CATALOG, KN = window.KNOWLEDGE, A = window.ART, WA = window.WA;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = (arr, id) => arr.find(x => x.id === id);
const pal = id => byId(K.palettes, id) || K.palettes[0];
const wrapOf = id => byId(K.wraps, id) || K.wraps[0];
const money = p => p == null ? 'اطلبي السعر' : Number(p).toLocaleString('ar-SA') + ' ' + C.CURRENCY;
const kindLabel = k => ({ illustration: 'رسم توضيحي', inspiration: 'صورة إلهام', shop: 'من أعمالنا' }[k] || '');
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const niceDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };

let toastT;
window.toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };

function photo(b, cls = 'ph') { // صورة الباقة: حقيقية لو موجودة، وإلا رسم
  const img = b.image || {};
  const inner = img.src ? `<img src="${esc(img.src)}" alt="${esc(b.name)}" style="width:100%;border-radius:12px;display:block">`
    : A.bouquet({ colors: pal(b.palette).colors, wrap: wrapOf(b.wrap).color, size: b.size, label: 'رسم توضيحي لباقة ' + b.name });
  return `<div class="${cls}">${kindLabel(img.kind) ? `<span class="kind">${kindLabel(img.kind)}</span>` : ''}${inner}</div>`;
}
const card = b => `<a class="card" href="#bouquet-${esc(b.id)}">${photo(b)}<div class="bd"><h3>${esc(b.name)}</h3>
 <p class="small muted" style="margin:0">${esc(b.occasions.map(o => byId(K.occasions, o)?.label).filter(Boolean).join(' · '))}</p>
 <div class="row"><span class="price">${money(b.price)}</span><span class="tag">${esc(pal(b.palette).label)}</span></div></div></a>`;

/* ───── الإعدادات العامة ───── */
function applyConfig() {
  document.title = C.STORE_NAME + ' — W03 جهاز العروس';
  $$('[data-store-name]').forEach(e => e.textContent = C.STORE_NAME);
  $$('[data-store-short]').forEach(e => e.textContent = C.STORE_NAME_SHORT);
  $$('[data-store-short-svg]').forEach(e => e.textContent = C.STORE_NAME_SHORT);
  $$('[data-bot-name]').forEach(e => e.textContent = C.BOT_NAME);
  $$('[data-demo]').forEach(e => e.hidden = !K.demo);
  $('#footHours').textContent = 'ساعات العمل: ' + C.WORKING_HOURS;
  $('#yr').textContent = new Date().getFullYear();
  $$('[data-wa-direct]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    const msg = `السلام عليكم، عندي استفسار عن ${C.STORE_NAME} 🌷`;
    if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg));
    else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷');
  }));
}

/* ───── التنقل ───── */
const VIEWS = ['home', 'shop', 'bouquet', 'custom', 'dabsh'];
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let view = h, scrollTo = null;
  if (h.startsWith('bouquet-')) { view = 'bouquet'; renderBouquet(h.slice(8)); }
  else if (h === 'faq') { view = 'home'; scrollTo = '#faqBand'; }
  else if (h === 'dabsh-request') { view = 'dabsh'; scrollTo = '#dabsh-form-anchor'; }
  if (!VIEWS.includes(view)) view = 'home';
  $$('section[data-view]').forEach(s => s.classList.toggle('on', s.dataset.view === view));
  document.body.dataset.view = view;
  $$('.nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + h || (h === 'home' && a.getAttribute('href') === '#home')));
  $$('.nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
  if (view === 'custom') renderBuilder();
  requestAnimationFrame(() => scrollTo ? $(scrollTo).scrollIntoView() : window.scrollTo(0, 0));
}

/* ───── الرئيسية ───── */
function renderHome() {
  const hp = $('#heroPic'); if (hp) hp.insertAdjacentHTML('beforeend', `<img class="art" src="assets/illustrations/hero-bouquet.svg" alt="رسم توضيحي لباقة ورد عنابية ووردية مربوطة بشريطة حرير" width="600" height="720">`);
  const ft = $('#featured'); if (ft) ft.innerHTML = K.bouquets.slice(0, +(ft.dataset.count || 4)).map(card).join('');
  const dt = $('#dabshTeaser'); if (dt) dt.innerHTML = A.dabsh(K.dabsh[2].palette, 'رسم توضيحي لصينية دبش عنابية');
  const fq = $('#faqList'); if (fq) fq.innerHTML = KN.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  $$('[data-open-bot]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); $('#botFab').click(); }));
}

/* ───── الكتالوج مع التصفية ───── */
const filt = { occ: 'all', col: 'all', bud: 'all' };
function chips(el, list, key) {
  el.innerHTML = [{ id: 'all', label: 'الكل' }, ...list].map(o => `<button type="button" class="chip" data-k="${key}" data-v="${esc(o.id)}" aria-pressed="${filt[key] === o.id}">${esc(o.label)}</button>`).join('');
}
function renderShop() {
  chips($('#fOcc'), K.occasions, 'occ'); chips($('#fCol'), K.palettes, 'col'); chips($('#fBud'), K.budgets, 'bud');
  const bud = byId(K.budgets, filt.bud), prev = K.budgets[K.budgets.indexOf(bud) - 1];
  const items = K.bouquets.filter(b => (filt.occ === 'all' || b.occasions.includes(filt.occ)) && (filt.col === 'all' || b.palette === filt.col)
    && (filt.bud === 'all' || (b.price != null && b.price <= bud.max && b.price > (prev ? prev.max : 0))));
  $('#resultCount').textContent = items.length + ' باقة';
  $('#shopGrid').innerHTML = items.length ? items.map(card).join('')
    : `<div class="empty"><p>ما فيه باقة بهالاختيارات حاليًا.</p><a class="btn" href="#custom">نسّقي باقة على ذوقك</a></div>`;
}
document.addEventListener('click', e => {
  const c = e.target.closest('.chip[data-k]'); if (!c) return;
  filt[c.dataset.k] = c.dataset.v; renderShop();
});

/* ───── صفحة الباقة + نموذج الطلب ───── */
function deliveryFields(prefix, st = {}) {
  const d = KN.delivery;
  return `
  <div class="two">
   <div class="f"><label class="req" for="${prefix}Name">اسمك</label><input id="${prefix}Name" name="name" autocomplete="name" value="${esc(st.name)}" required><span class="err"></span></div>
   <div class="f"><label for="${prefix}To">اسم المستلم <span class="hint">(اختياري)</span></label><input id="${prefix}To" name="to" value="${esc(st.to)}"></div>
  </div>
  <div class="two">
   <div class="f"><label class="req" for="${prefix}City">المدينة</label><select id="${prefix}City" name="city" required>${d.cities.map(c => `<option ${st.city === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="أخرى" ${st.city === 'أخرى' ? 'selected' : ''}>مدينة أخرى (نأكد لك)</option></select></div>
   <div class="f"><label class="req" for="${prefix}Dist">الحي</label><input id="${prefix}Dist" name="district" list="districts" value="${esc(st.district)}" required><span class="err"></span></div>
  </div>
  <div class="two">
   <div class="f"><label class="req" for="${prefix}Date">تاريخ التوصيل</label><input type="date" id="${prefix}Date" name="date" min="${todayISO()}" value="${esc(st.date)}" required><span class="err"></span></div>
   <div class="f"><span class="lbl req" id="${prefix}SlotL">الوقت المفضل</span><div class="radios" role="radiogroup" aria-labelledby="${prefix}SlotL">${d.slots.map((s, i) => `<input type="radio" id="${prefix}S${i}" name="slot" value="${esc(s)}" ${st.slot === s ? 'checked' : ''}><label for="${prefix}S${i}">${esc(s)}</label>`).join('')}</div><span class="err" data-for="slot"></span></div>
  </div>`;
}
function readForm(f) { const o = {}; new FormData(f).forEach((v, k) => o[k] = String(v).trim()); return o; }
function validate(f, rules) {
  let ok = true;
  $$('.err', f).forEach(e => e.textContent = '');
  rules.forEach(([name, msg]) => {
    const els = f.elements[name]; const v = els && (els.value ?? '');
    if (!String(v).trim()) {
      ok = false;
      const err = $(`.err[data-for="${name}"]`, f) || (els.closest ? els.closest('.f')?.querySelector('.err') : null) || (els[0] && els[0].closest('.f').querySelector('.err'));
      if (err) err.textContent = msg;
    }
  });
  if (!ok) { const first = $$('.err', f).find(e => e.textContent); first?.closest('.f')?.querySelector('input,select,textarea')?.focus(); }
  return ok;
}

let orderState = {};
function renderBouquet(id) {
  const b = byId(K.bouquets, id), el = $('#bouquetPage');
  if (!b) { el.innerHTML = `<div class="empty"><p>ما لقينا هالباقة.</p><a class="btn" href="#shop">رجوع للباقات</a></div>`; return; }
  if (orderState.id !== id) orderState = { id };
  el.innerHTML = `<a class="back" href="#shop">→ كل الباقات</a>
  <div class="split" style="margin-top:8px">
   <div>${photo(b, 'big-ph')}</div>
   <div>
    <h1 style="margin-bottom:6px">${esc(b.name)}</h1>
    <p class="price" style="font-size:24px;margin:0 0 8px">${money(b.price)}</p>
    <p>${esc(b.desc)}</p>
    <p class="small muted">الألوان: ${esc(pal(b.palette).label)} · الحجم: ${esc(byId(K.sizes, b.size)?.label)} · التغليف: ${esc(wrapOf(b.wrap).label)}</p>
    ${K.demo ? '<p class="demo">سعر وصورة تجريبية للعرض</p>' : ''}
    <h2 style="font-size:24px;margin-top:18px">تفاصيل التوصيل</h2>
    <form id="orderForm" novalidate>
     ${deliveryFields('o', orderState)}
     <div class="f"><label for="oCard">نص بطاقة الإهداء <span class="hint">(اختياري)</span></label>
      <textarea id="oCard" name="card" maxlength="250" placeholder="مثال: كل عام وأنتِ أجمل ما في أيامي 🌷">${esc(orderState.card)}</textarea>
      <span class="hint"><span id="oCardN">0</span>/250 — نطبعها بخط مرتب على بطاقة مجانية</span></div>
     <div class="card-preview" id="oCardPrev" hidden></div>
     <div class="f"><label for="oNotes">ملاحظات <span class="hint">(اختياري)</span></label><input id="oNotes" name="notes" value="${esc(orderState.notes)}" placeholder="مثل: اتصلوا قبل الوصول"></div>
     <button class="btn" style="width:100%">راجعي الطلب</button>
    </form>
    <div id="orderSummary"></div>
   </div>
  </div>`;
  const f = $('#orderForm'), ta = $('#oCard');
  const upd = () => { $('#oCardN').textContent = ta.value.length; const p = $('#oCardPrev'); p.hidden = !ta.value.trim(); p.textContent = ta.value; };
  ta.addEventListener('input', upd); upd();
  f.addEventListener('input', () => Object.assign(orderState, readForm(f)));
  f.addEventListener('submit', e => {
    e.preventDefault(); Object.assign(orderState, readForm(f));
    if (!validate(f, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري التاريخ'], ['slot', 'اختاري الوقت']])) return;
    if (orderState.date < todayISO()) { $('#oDate').closest('.f').querySelector('.err').textContent = 'اختاري تاريخ من اليوم وطالع'; return; }
    showOrderSummary(b);
  });
}
function bouquetMessage(b, s) {
  return [`*طلب باقة — ${C.STORE_NAME}* 🌷`, '',
  `الباقة: ${b.name}`, `السعر المعروض: ${money(b.price)}`,
  `الاسم: ${s.name}`, s.to ? `المستلم: ${s.to}` : null,
  `المدينة والحي: ${s.city} — ${s.district}`,
  `موعد التوصيل: ${niceDate(s.date)} (${s.slot})`,
  s.card ? `\nنص البطاقة:\n«${s.card}»` : 'نص البطاقة: بدون',
  s.notes ? `ملاحظات: ${s.notes}` : null, '',
  'أرجو تأكيد التوفر والموعد وطريقة الدفع.'].filter(x => x !== null).join('\n');
}
function summaryBox(target, rows, cardText, msg, editFn, label) {
  const box = document.createElement('div'); box.className = 'summary'; box.tabIndex = -1;
  box.innerHTML = `<h3>ملخص طلبك</h3><dl>${rows.filter(r => r[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
   ${cardText ? `<div class="lbl" style="margin-bottom:4px">بطاقة الإهداء</div><div class="card-preview"></div>` : ''}
   <p class="notice">بعد ما توصلنا رسالتك، يراجع فريق المتجر الطلب ويأكد لك التوفر والموعد والسعر النهائي.</p>`;
  if (cardText) $('.card-preview', box).textContent = cardText;
  const acts = WA.actions(msg, label);
  const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'btn ghost'; edit.textContent = 'تعديل الطلب';
  edit.addEventListener('click', editFn); acts.insertBefore(edit, acts.children[1] || null);
  box.append(acts);
  const pre = document.createElement('details'); pre.innerHTML = '<summary>نص الرسالة اللي بتنرسل</summary><pre style="white-space:pre-wrap;padding:0 18px 16px;margin:0;font:14px/1.7 var(--body)"></pre>';
  $('pre', pre).textContent = msg; pre.style.marginTop = '12px'; box.append(pre);
  target.replaceChildren(box); box.focus(); box.scrollIntoView({ block: 'start' });
}
function showOrderSummary(b) {
  const s = orderState, f = $('#orderForm');
  f.hidden = true;
  summaryBox($('#orderSummary'), [['الباقة', b.name], ['السعر', money(b.price)], ['الاسم', s.name], ['المستلم', s.to], ['المدينة والحي', s.city + ' — ' + s.district], ['الموعد', niceDate(s.date) + ' — ' + s.slot], ['ملاحظات', s.notes]],
    s.card, bouquetMessage(b, s), () => { $('#orderSummary').innerHTML = ''; f.hidden = false; $('#oName').focus(); });
}

/* ───── نسّقي باقتك ───── */
const STEPS = ['المناسبة', 'الألوان', 'الحجم والتغليف', 'الميزانية والتفاصيل', 'التوصيل والملخص'];
const bs = { step: 0, occasion: '', palette: '', size: '', wrap: '', budget: '', idea: '' };
function liveCard() {
  const p = bs.palette ? pal(bs.palette) : { colors: ['#E4D6C6', '#D9CFBC', '#EFE6DA'] };
  $('#livePic').innerHTML = A.bouquet({ colors: p.colors, wrap: bs.wrap ? wrapOf(bs.wrap).color : '#F4E8DC', size: bs.size || 'm', label: 'معاينة باقتك' });
  const rows = [['المناسبة', byId(K.occasions, bs.occasion)?.label], ['الألوان', bs.palette && pal(bs.palette).label], ['الحجم', byId(K.sizes, bs.size)?.label],
  ['التغليف', bs.wrap && wrapOf(bs.wrap).label], ['الميزانية', byId(K.budgets, bs.budget)?.label && byId(K.budgets, bs.budget).label + ' ' + C.CURRENCY]];
  $('#liveList').innerHTML = rows.map(([k, v]) => `<li><span>${k}</span><b>${esc(v || '—')}</b></li>`).join('');
}
function optButtons(list, key, render) {
  return `<div class="swatches" role="group">${list.map(o => `<button type="button" class="sw" data-set="${key}" data-v="${esc(o.id)}" aria-pressed="${bs[key] === o.id}">${render(o)}</button>`).join('')}</div>`;
}
function renderBuilder() {
  $('#bSteps').innerHTML = STEPS.map((_, i) => `<span class="${i <= bs.step ? 'on' : ''}"></span>`).join('');
  const el = $('#builder'), st = bs.step;
  let body = `<p class="small muted" style="margin:0">الخطوة ${st + 1} من ${STEPS.length}</p><h2 style="font-size:26px">${STEPS[st]}</h2>`;
  if (st === 0) body += optButtons(K.occasions, 'occasion', o => esc(o.label));
  if (st === 1) body += optButtons(K.palettes, 'palette', o => `<span class="dots">${o.colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span>${esc(o.label)}`);
  if (st === 2) body += `<div class="lbl" style="margin-bottom:8px">حجم الباقة</div>` + optButtons(K.sizes, 'size', o => `${esc(o.label)}<br><span class="hint">${esc(o.note)} · من ${money(o.from)}</span>`)
    + `<div class="lbl" style="margin:18px 0 8px">نوع التغليف</div>` + optButtons(K.wraps, 'wrap', o => `<span class="dots"><i style="background:${esc(o.color)};width:40px;border-radius:8px"></i></span>${esc(o.label)}`);
  if (st === 3) body += `<div class="lbl" style="margin-bottom:8px">الميزانية التقريبية (${C.CURRENCY})</div>` + optButtons(K.budgets, 'budget', o => esc(o.label))
    + `<div class="f" style="margin-top:18px"><label for="bIdea">وش التفاصيل اللي في بالك؟</label><textarea id="bIdea" maxlength="400" placeholder="مثل: أبيها مرتفعة، فيها ورد أبيض صغير، وشريطة عنابية">${esc(bs.idea)}</textarea></div>`;
  if (st === 4) body += `<form id="customForm" novalidate>${deliveryFields('c', bs)}
    <div class="f"><label for="cCard">نص بطاقة الإهداء <span class="hint">(اختياري)</span></label><textarea id="cCard" name="card" maxlength="250">${esc(bs.card)}</textarea></div>
    <button class="btn" style="width:100%">جهّزي الطلب</button></form><div id="customSummary"></div>`;
  const need = [bs.occasion, bs.palette, bs.size && bs.wrap, bs.budget][st];
  body += `<div class="nav-steps">${st > 0 ? '<button type="button" class="btn ghost" id="bPrev">→ السابق</button>' : '<span></span>'}
    ${st < 4 ? `<button type="button" class="btn" id="bNext" ${need ? '' : 'disabled'}>التالي ←</button>` : ''}</div>`;
  el.innerHTML = body; liveCard();
  $('#bPrev')?.addEventListener('click', () => { saveIdea(); bs.step--; renderBuilder(); $('#builder h2').focus?.(); });
  $('#bNext')?.addEventListener('click', () => { saveIdea(); bs.step++; renderBuilder(); });
  const cf = $('#customForm');
  if (cf) {
    cf.addEventListener('input', () => Object.assign(bs, readForm(cf)));
    cf.addEventListener('submit', e => {
      e.preventDefault(); Object.assign(bs, readForm(cf));
      if (!validate(cf, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري التاريخ'], ['slot', 'اختاري الوقت']])) return;
      cf.hidden = true;
      summaryBox($('#customSummary'), [['المناسبة', byId(K.occasions, bs.occasion)?.label], ['الألوان', pal(bs.palette).label], ['الحجم', byId(K.sizes, bs.size)?.label], ['التغليف', wrapOf(bs.wrap).label],
      ['الميزانية', byId(K.budgets, bs.budget)?.label + ' ' + C.CURRENCY], ['التفاصيل', bs.idea], ['الاسم', bs.name], ['المدينة والحي', bs.city + ' — ' + bs.district], ['الموعد', niceDate(bs.date) + ' — ' + bs.slot]],
        bs.card, customMessage(), () => { $('#customSummary').innerHTML = ''; cf.hidden = false; $('#cName').focus(); });
    });
  }
}
function saveIdea() { const t = $('#bIdea'); if (t) bs.idea = t.value.trim(); }
function customMessage() {
  return [`*طلب تنسيق باقة خاصة — ${C.STORE_NAME}* 🌷`, '',
  `المناسبة: ${byId(K.occasions, bs.occasion)?.label}`, `الألوان: ${pal(bs.palette).label}`,
  `الحجم: ${byId(K.sizes, bs.size)?.label} (${byId(K.sizes, bs.size)?.note})`, `التغليف: ${wrapOf(bs.wrap).label}`,
  `الميزانية: ${byId(K.budgets, bs.budget)?.label} ${C.CURRENCY}`, bs.idea ? `التفاصيل: ${bs.idea}` : null, '',
  `الاسم: ${bs.name}`, bs.to ? `المستلم: ${bs.to}` : null, `المدينة والحي: ${bs.city} — ${bs.district}`, `موعد التوصيل: ${niceDate(bs.date)} (${bs.slot})`,
  bs.card ? `\nنص البطاقة:\n«${bs.card}»` : null, '', 'أرجو تأكيد التوفر والسعر.'].filter(x => x !== null).join('\n');
}
document.addEventListener('click', e => {
  const b = e.target.closest('.sw[data-set]'); if (!b) return;
  bs[b.dataset.set] = b.dataset.v; saveIdea();
  $$(`.sw[data-set="${b.dataset.set}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
  const need = [bs.occasion, bs.palette, bs.size && bs.wrap, bs.budget][bs.step];
  if ($('#bNext')) $('#bNext').disabled = !need;
  liveCard();
});

/* ───── الدبش ───── */
const ds = { ref: '' };
function renderDabsh() {
  $('#dabshHero').insertAdjacentHTML('beforeend', A.dabsh(K.dabsh[0].palette, 'رسم توضيحي لصينية دبش عاجية'));
  $('#inspGrid').innerHTML = K.dabsh.map(d => `<button type="button" class="insp" data-ref="${esc(d.id)}" aria-pressed="false">
    <div class="ph"><span class="kind">إلهام</span>${A.dabsh(d.palette, 'إلهام: ' + d.name)}</div>
    <div class="bd"><b>${esc(d.name)}</b><p class="small muted" style="margin:2px 0 6px">${esc(d.note)}</p><span class="pick">اختاريه كمرجع</span></div></button>`).join('');
  $('#inspGrid').addEventListener('click', e => {
    const b = e.target.closest('.insp'); if (!b) return;
    ds.ref = ds.ref === b.dataset.ref ? '' : b.dataset.ref;
    $$('.insp').forEach(x => { const on = x.dataset.ref === ds.ref; x.setAttribute('aria-pressed', on); $('.pick', x).textContent = on ? 'تم الاختيار ✓' : 'اختاريه كمرجع'; });
    $('#dRefShow').textContent = ds.ref ? byId(K.dabsh, ds.ref).name : 'لم تختاري مرجع (اختياري)';
    toast(ds.ref ? 'انضاف المرجع لطلب الاستشارة' : 'شلنا المرجع');
  });
  const f = $('#dabshForm');
  f.innerHTML = `
   <div class="two">
    <div class="f"><label class="req" for="dName">اسمك</label><input id="dName" name="name" autocomplete="name" required><span class="err"></span></div>
    <div class="f"><label class="req" for="dDate">تاريخ المناسبة</label><input type="date" id="dDate" name="date" min="${todayISO()}" required><span class="err"></span></div>
   </div>
   <div class="two">
    <div class="f"><label class="req" for="dCity">المدينة</label><input id="dCity" name="city" value="${esc(C.CITY)}" required><span class="err"></span></div>
    <div class="f"><label class="req" for="dCount">عدد القطع التقريبي</label><input id="dCount" name="count" type="number" inputmode="numeric" min="1" max="500" placeholder="مثال: ٢٠" required><span class="err"></span></div>
   </div>
   <div class="f"><span class="lbl" id="dColL">الألوان اللي تفكرين فيها</span><div class="radios" role="group" aria-labelledby="dColL">${K.palettes.slice(0, 5).map((p, i) => `<input type="checkbox" id="dC${i}" name="colors" value="${esc(p.label)}"><label for="dC${i}">${esc(p.label)}</label>`).join('')}</div>
    <input name="colorsOther" placeholder="أو اكتبي ألوانك: مثل سكري مع ذهبي" style="margin-top:8px" aria-label="ألوان أخرى"></div>
   <div class="f"><label for="dBudget">الميزانية <span class="hint">(اختياري)</span></label><input id="dBudget" name="budget" placeholder="مثال: من ٣٠٠٠ إلى ٤٠٠٠ ريال"></div>
   <div class="f"><span class="lbl">التنسيق المرجعي</span><span class="hint" id="dRefShow">لم تختاري مرجع (اختياري)</span></div>
   <div class="f"><label for="dNotes">تفاصيل إضافية <span class="hint">(اختياري)</span></label><textarea id="dNotes" name="notes" maxlength="500" placeholder="نوع القطع، عدد الصواني، أي فكرة في بالك"></textarea></div>
   <button class="btn" style="width:100%">جهّزي طلب الاستشارة</button>`;
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(f, [['name', 'اكتبي اسمك'], ['date', 'اختاري تاريخ المناسبة'], ['city', 'اكتبي المدينة'], ['count', 'اكتبي عدد تقريبي']])) return;
    const s = readForm(f); s.colors = $$('input[name=colors]:checked', f).map(x => x.value).concat(s.colorsOther ? [s.colorsOther] : []).join('، ');
    const ref = ds.ref ? byId(K.dabsh, ds.ref).name : '';
    const msg = [`*طلب استشارة دبش العروس — ${C.STORE_NAME}* 💍`, '', `الاسم: ${s.name}`, `تاريخ المناسبة: ${niceDate(s.date)}`, `المدينة: ${s.city}`,
    `عدد القطع التقريبي: ${s.count}`, `الألوان: ${s.colors || 'نتشاور فيها'}`, `الميزانية: ${s.budget || 'غير محددة'}`, ref ? `التنسيق المرجعي من معرض الإلهام: ${ref}` : null,
    s.notes ? `تفاصيل: ${s.notes}` : null, '', K.dabshPricesApproved ? 'أبي أحجز استشارة.' : 'أبي عرض سعر للتجهيز.'].filter(x => x !== null).join('\n');
    f.hidden = true;
    summaryBox($('#dabshSummary'), [['الاسم', s.name], ['تاريخ المناسبة', niceDate(s.date)], ['المدينة', s.city], ['عدد القطع', s.count], ['الألوان', s.colors], ['الميزانية', s.budget], ['المرجع', ref], ['تفاصيل', s.notes]],
      '', msg, () => { $('#dabshSummary').innerHTML = ''; f.hidden = false; $('#dName').focus(); }, K.dabshPricesApproved ? 'أرسلي طلب الاستشارة عبر واتساب' : 'اطلبي عرض سعر عبر واتساب');
  });
}

/* ───── تشغيل ───── */
document.body.insertAdjacentHTML('beforeend', `<datalist id="districts">${KN.delivery.districts.map(d => `<option value="${esc(d)}">`).join('')}</datalist>`);
$('#menuBtn').addEventListener('click', () => { const n = $('#nav'); const o = n.classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); });
applyConfig(); renderHome(); renderShop(); renderDabsh();
window.addEventListener('hashchange', route); route();
window.APP = { esc, byId, pal, money, card };
}
