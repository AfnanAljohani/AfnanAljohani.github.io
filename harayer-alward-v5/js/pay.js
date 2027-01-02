/* الدفع — يعرض طرق الدفع في ملخص الطلب، ويكلّم الخادم لو كان شغّال.
   ما فيه أي مفتاح سري هنا. السعر النهائي يحسبه الخادم من قائمته، والمتصفح يرسل رقم الباقة والكمية بس. */
window.PAY = (() => {
  const MODE = ['salla', 'server'].includes(window.STORE_CONFIG.PAYMENTS?.MODE) ? window.STORE_CONFIG.PAYMENTS.MODE : 'whatsapp';
  const LOGO = { apple: ['apple-pay.svg', 'Apple Pay', 42, 27], tabby: ['tabby.svg', '', 40, 28], tamara: ['tamara.png', '', 80, 26] };
  const logo = id => LOGO[id] ? `<img class="pl" src="assets/pay/${LOGO[id][0]}" alt="${LOGO[id][1]}" width="${LOGO[id][2]}" height="${LOGO[id][3]}">` : '';
  const SOON = (window.STORE_CONFIG.PAYMENTS?.SOON || []).filter(x => LOGO[x]), NAMES = { apple: 'Apple Pay', tabby: 'تابي', tamara: 'تمارا' };
  const soonRows = ids => SOON.filter(x => ids.includes(x)).map(id => `<div class="pay-o off"><span><b>${NAMES[id]}</b><small>قريبًا</small></span>${logo(id)}</div>`).join('');
  // سطر الشعارات في صفحة الباقة
  const strip = () => `<div class="pay-strip"><span>الدفع:</span>${SOON.includes('apple') ? '<b>تحويل بنكي</b>' : logo('apple')}${SOON.map(id => `<span class="ps">${logo(id)}<small>${NAMES[id]} قريبًا</small></span>`).join('')}</div>`;
  const WA_METHODS = [
    ...(SOON.includes('apple') ? [] : [{ id: 'apple', label: 'Apple Pay', head: 'أتممت طلبي!! باقي الدفع', send: 'أرسلي الطلب وكمّلي الدفع على واتساب', note: 'نأكد طلبك ونرسل لك رابط الدفع على واتساب' }]),
    ...(window.STORE_CONFIG.PAYMENTS?.BANK_TRANSFER || SOON.includes('apple') ? [{ id: 'transfer', label: 'تحويل بنكي', head: 'طلبت طلبي وأبي أحوّل لكم الآن!', send: 'أرسلي الطلب وحوّلي عن طريق واتساب', note: 'نرسل لك بيانات التحويل على واتساب' }] : [])
  ];
  const waM = m => WA_METHODS.find(x => x.id === m) || WA_METHODS[0];
  /* رسالة الواتساب: أول سطر يوضح للفريق إن الطلب كامل وباقي الدفع */
  const compose = (msg, m) => MODE === 'server' ? (m ? msg + `\nطريقة الدفع: ${label(m)}` : msg)
    : `*${MODE === 'salla' ? 'أتممت طلبي!! باقي الدفع' : waM(m).head}* 🌷\n\n${msg}\n${MODE === 'salla' ? 'الدفع: عن طريق سلة' : 'طريقة الدفع: ' + waM(m).label}`;
  const sendLabel = m => MODE === 'salla' ? '١. أرسلي تفاصيل التوصيل على واتساب' : MODE === 'server' ? '' : waM(m).send;
  function waSection(onChange) {
    const box = document.createElement('fieldset'); box.className = 'pay';
    box.innerHTML = `<legend>طريقة الدفع</legend><div class="pay-list">${soonRows(['apple'])}${WA_METHODS.map((m, i) => `<label class="pay-o"><input type="radio" name="payMethod" value="${m.id}" ${i ? '' : 'checked'}><span><b>${m.label}</b><small>${m.note}</small></span>${logo(m.id)}</label>`).join('')}${soonRows(['tabby', 'tamara'])}</div>`;
    box.addEventListener('change', e => { if (e.target.name === 'payMethod') onChange(e.target.value); });
    onChange(WA_METHODS[0].id); return box;
  }
  function sallaSection(onChange) {
    const box = document.createElement('fieldset'); box.className = 'pay';
    box.innerHTML = `<legend>الدفع عن طريق سلة</legend><p class="pay-how">خطوتين بس: ترسلين تفاصيل التوصيل، وبعدها تدفعين في متجرنا على سلة.</p><div class="pay-list"><div class="pay-o"><span><b>Apple Pay</b><small>تختارينه في صفحة سلة</small></span>${logo('apple')}</div>${soonRows(['tabby', 'tamara'])}</div>`;
    onChange('salla'); return box;
  }
  /* الخطوة ٢ في نسخة سلة. رابط سلة يدفع باقة وحدة بسعرها، فغير كذا يرسل الفريق رابط واحد للطلب كامل */
  function sallaStep(order, box) {
    if (MODE !== 'salla') return null;
    const el = document.createElement('div'); el.className = 'pay-salla';
    const it = order.items[0], b = window.CATALOG.bouquets.find(x => x.id === it?.id), url = /^https:\/\/\S+$/.test(b?.buyUrl || '') ? b.buyUrl : '';
    const one = order.items.length === 1 && it.qty === 1 && !order.addons.length && order.exact;
    if (order.state.noAddr) el.innerHTML = '<p class="notice">٢. نتأكد من حي المستلم، وبعدها نرسل لك رابط الدفع من سلة على واتساب.</p>';
    else if (!one) el.innerHTML = '<p class="notice">٢. طلبك فيه أكثر من قطعة أو سعر يحتاج تأكيد، فنرسل لك رابط دفع واحد من سلة على واتساب.</p>';
    else if (!url) el.innerHTML = '<button type="button" class="btn pay" disabled>٢. ادفعي في سلة</button><p class="hint">رابط هالباقة في سلة ما انضاف للحين، فنرسل لك رابط الدفع على واتساب.</p>';
    else {
      el.innerHTML = '<button type="button" class="btn pay" disabled>٢. ادفعي في سلة</button><p class="hint">يشتغل بعد ما ترسلين التفاصيل، عشان ما يضيع عنوان الهدية وموعدها.</p>';
      box.addEventListener('click', e => {
        if (!e.target.closest('.actions a[href^="https://api.whatsapp.com/"]') || el.querySelector('a')) return;
        el.innerHTML = '<a class="btn pay" target="_blank" rel="noopener">٢. ادفعي في سلة</a>'; el.querySelector('a').href = url;
      });
    }
    return el;
  }
  const C = window.STORE_CONFIG, P = C.PAYMENTS || {}, API = String(P.API || '').replace(/\/$/, ''), MIN = P.MIN_INSTALLMENTS || 200;
  const num = n => Number(n).toLocaleString('ar-SA');
  const METHODS = [
    { id: 'whatsapp', label: 'تحويل بنكي', note: 'نرسل لك بيانات التحويل على واتساب بعد تأكيد الطلب' },
    { id: 'card', label: 'Apple Pay ومدى والبطاقات', note: 'صفحة دفع آمنة من ميسّر' },
    { id: 'tabby', label: 'تابي', note: 'قسّميها على ٤ دفعات', min: MIN, email: true },
    { id: 'tamara', label: 'تمارا', note: 'قسّميها على دفعات', min: MIN, email: true }
  ];
  let enabled = null; // الطرق المفعّلة في الخادم
  async function load() {
    if (!API || enabled) return enabled || [];
    try { const r = await fetch(API + '/methods'); enabled = r.ok ? (await r.json()).methods || [] : []; } catch (e) { enabled = []; }
    return enabled;
  }
  const label = id => METHODS.find(m => m.id === id)?.label || '';

  /* order: { items:[{id,qty}], addons:[{id,text}], total, exact, state } — onChange(method) يحدّث رسالة الواتساب */
  function section(order, onChange) {
    if (MODE === 'whatsapp') return waSection(onChange);
    if (MODE === 'salla') return sallaSection(onChange);
    const box = document.createElement('fieldset'); box.className = 'pay';
    let chosen = 'whatsapp';
    const draw = live => {
      box.innerHTML = `<legend>طريقة الدفع</legend><div class="pay-list">${METHODS.map(m => {
        const low = m.min && order.total < m.min, offline = m.id !== 'whatsapp' && API && !live.includes(m.id);
        const wait = m.id !== 'whatsapp' && (!order.exact || order.state.noAddr), dis = wait || low || offline;
        const note = wait ? (order.exact ? 'يتوفر بعد ما نتأكد من حي المستلم' : 'يتوفر بعد ما نأكد لك السعر النهائي') : low ? `للطلبات من ${num(m.min)} ${C.CURRENCY} وفوق` : offline ? 'غير متوفر حاليًا' : m.note;
        return `<label class="pay-o${dis ? ' off' : ''}"><input type="radio" name="payMethod" value="${m.id}" ${m.id === chosen ? 'checked' : ''} ${dis ? 'disabled' : ''}><span><b>${m.label}</b><small>${note}</small></span>${logo(m.id === 'card' ? 'apple' : m.id)}</label>`;
      }).join('')}</div><div class="pay-more"></div>`;
      more();
    };
    const more = () => {
      const m = METHODS.find(x => x.id === chosen), el = box.querySelector('.pay-more');
      onChange(m.id);
      if (m.id === 'whatsapp') { el.innerHTML = ''; return; }
      if (!API) { el.innerHTML = `<p class="notice">الدفع بـ${m.label} يشتغل بعد ربط حسابات المتجر. أرسلي الطلب على واتساب واختيارك ينكتب فيه، وما ينخصم منك شي الآن.</p>`; return; }
      el.innerHTML = `<div class="two"><div class="f"><label class="req" for="payPhone">جوالك</label><input id="payPhone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05xxxxxxxx"><span class="err"></span></div>
       ${m.email ? '<div class="f"><label class="req" for="payEmail">إيميلك</label><input id="payEmail" type="email" autocomplete="email" dir="ltr"><span class="err"></span></div>' : ''}</div>
       <button type="button" class="btn pay-go">ادفعي ${num(order.total)} ${C.CURRENCY}</button>
       <p class="hint">رسوم التوصيل تتأكد معك على واتساب، وما هي ضمن هالمبلغ.</p><p class="err pay-err" role="alert"></p>`;
      el.querySelector('.pay-go').addEventListener('click', e => go(e.currentTarget, el, m));
    };
    async function go(btn, el, m) {
      const ph = el.querySelector('#payPhone'), em = el.querySelector('#payEmail'), err = el.querySelector('.pay-err');
      const bad = (i, t) => { i.closest('.f').querySelector('.err').textContent = t; i.setAttribute('aria-invalid', 'true'); i.focus(); };
      el.querySelectorAll('.err').forEach(x => x.textContent = ''); el.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
      if (!/^(05|9665|\+9665)\d{8}$/.test(ph.value.replace(/\s/g, ''))) return bad(ph, 'اكتبي رقم جوال سعودي صحيح');
      if (em && !/^\S+@\S+\.\S+$/.test(em.value.trim())) return bad(em, 'اكتبي إيميل صحيح');
      const s = order.state, t = btn.textContent; btn.disabled = true; btn.textContent = 'لحظة…';
      try {
        const r = await fetch(API + '/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          method: m.id, items: order.items, addons: order.addons, expected_total: order.total,
          customer: { name: s.name, phone: ph.value.replace(/\s/g, ''), email: em ? em.value.trim() : '' },
          delivery: { city: s.city, district: s.noAddr ? '' : s.district, date: s.date, time: s.time, to: s.to, toPhone: s.toPhone, hideSender: s.from === 'مخفي', card: s.card, notes: s.notes, extras: order.extrasText } }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !/^https:\/\//.test(j.url || '')) throw new Error(j.error || '');
        location.assign(j.url);
      } catch (e) {
        err.textContent = e.message && /[\u0600-\u06FF]/.test(e.message) ? e.message : 'ما قدرنا نفتح صفحة الدفع. جرّبي مرة ثانية أو أرسلي الطلب على واتساب.';
        btn.disabled = false; btn.textContent = t;
      }
    }
    box.addEventListener('change', e => { if (e.target.name === 'payMethod') { chosen = e.target.value; more(); } });
    draw([]); if (API) load().then(draw);
    return box;
  }

  /* صفحة #order-<الرقم>: تسأل الخادم عن الحالة. ما نصدّق الرابط نفسه أبدًا */
  async function orderPage(id, el, { esc, money, onPaid }) {
    const show = (h, p, extra = '') => { el.innerHTML = `<div class="summary"><h1>${h}</h1><p>${p}</p><p class="small muted">رقم الطلب: <b dir="ltr">${esc(id)}</b></p><div class="actions">${extra}</div></div>`; };
    const wa = t => window.WA.ready() ? `<a class="btn" target="_blank" rel="noopener" href="${esc(window.WA.link(t))}">تواصلي معنا على واتساب</a>` : '';
    if (!API || !/^HR[A-Z0-9]{10}$/.test(id)) return show('ما لقينا هالطلب', 'تأكدي من الرابط أو تواصلي معنا.', wa('السلام عليكم، أسأل عن طلب'));
    show('نتأكد من الدفع…', 'ثواني بس.');
    for (let i = 0; i < 6; i++) {
      let o = null; try { const r = await fetch(`${API}/order/${id}`); if (r.status === 404) return show('ما لقينا هالطلب', 'تأكدي من الرابط أو تواصلي معنا.', wa('السلام عليكم، أسأل عن طلب رقم ' + id)); o = r.ok ? await r.json() : null; } catch (e) { }
      if (location.hash !== '#order-' + id) return;
      if (o?.status === 'paid') { onPaid(); return show('وصلنا طلبك وتم الدفع 🌷', `المبلغ: <b>${money(o.total)}</b>. نأكد لك موعد التوصيل على واتساب.`, wa(`السلام عليكم، دفعت طلبي رقم ${id} وأبي تأكيد الموعد`)); }
      if (o?.status === 'failed') return show('ما تم الدفع', 'ما انخصم منك شي حسب مزوّد الدفع. سلتك موجودة وتقدرين تجربين طريقة ثانية.', '<a class="btn" href="#cart">ارجعي للسلة</a>');
      await new Promise(r => setTimeout(r, 2500));
    }
    show('ما وصلنا تأكيد الدفع للحين', 'لو ما كمّلتي الدفع، ارجعي للسلة وجرّبي. ولو انخصم منك المبلغ لا تدفعين مرة ثانية، وتواصلي معنا.', '<a class="btn ghost" href="#cart">ارجعي للسلة</a>' + wa('السلام عليكم، أسأل عن دفع طلب رقم ' + id));
  }
  return { mode: MODE, strip, compose, sendLabel, sallaStep, section, label, orderPage, MIN, live: !!API };
})();
