/* مزوّدي الدفع. كل واحد له: create (يفتح صفحة دفع) و check (يسأل المزوّد نفسه عن الحالة).
   check هو المصدر الوحيد لكلمة "paid". ما نصدّق رابط الرجوع ولا محتوى الإشعار.
   المراجع: docs.moyasar.com · docs.tabby.ai · docs.tamara.co */
const TEST = env => env.PAYMENTS_MODE !== 'live';
async function call(url, auth, body) {
  const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { Authorization: auth, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, j };
}
const fail = (who, r) => { throw new Error(`${who} ${r.status}`); }; // بدون محتوى الرد عشان ما تنكتب بيانات الزبونة في السجل
const https = (who, u) => { if (!/^https:\/\//.test(u || '')) throw new Error(who + ' no url'); return u; };
const isSAR = (amount, cur, total) => Number(amount) === total && cur === 'SAR';
const phone = p => '+966' + p.replace(/\D/g, '').replace(/^(966|0)/, '');

/* ميسّر: Apple Pay ومدى والبطاقات */
const moyasar = {
  ready: env => !!env.MOYASAR_SECRET_KEY && (!TEST(env) || env.MOYASAR_SECRET_KEY.startsWith('sk_test_')),
  auth: env => 'Basic ' + btoa(env.MOYASAR_SECRET_KEY + ':'),
  async create(env, o, u) {
    const r = await call('https://api.moyasar.com/v1/invoices', this.auth(env), {
      amount: o.total * 100, currency: 'SAR', description: `حراير الورد - طلب ${o.id}`, // المبلغ بالهللة
      callback_url: u.hook('moyasar'), success_url: u.back, back_url: u.back });
    if (!r.ok || !r.j?.id) fail('moyasar', r);
    return { ref: r.j.id, url: https('moyasar', r.j.url) };
  },
  async check(env, o) {
    const r = await call(`https://api.moyasar.com/v1/invoices/${encodeURIComponent(o.ref)}`, this.auth(env));
    if (!r.ok) fail('moyasar', r);
    if (r.j.status === 'paid') return isSAR(r.j.amount, r.j.currency, o.total * 100) ? 'paid' : 'review';
    return ['failed', 'canceled', 'expired', 'voided'].includes(r.j.status) ? 'failed' : 'pending';
  }
};

/* تابي */
const tabby = {
  min: true,
  ready: env => !!env.TABBY_SECRET_KEY && !!env.TABBY_MERCHANT_CODE && (!TEST(env) || env.TABBY_SECRET_KEY.startsWith('sk_test')),
  auth: env => 'Bearer ' + env.TABBY_SECRET_KEY,
  async create(env, o, u) {
    const r = await call('https://api.tabby.sa/api/v2/checkout', this.auth(env), {
      payment: { amount: o.total.toFixed(2), currency: 'SAR', description: `طلب ${o.id}`,
        buyer: { name: o.customer.name, email: o.customer.email, phone: phone(o.customer.phone) },
        shipping_address: { city: o.delivery.city, address: o.delivery.district || o.delivery.city, zip: '00000' },
        order: { reference_id: o.id, items: o.lines.map(l => ({ title: l.name, quantity: l.qty, unit_price: l.unit.toFixed(2), category: 'Flowers', reference_id: l.code })) },
        buyer_history: { registered_since: o.at, loyalty_level: 0 }, order_history: [] },
      lang: 'ar', merchant_code: env.TABBY_MERCHANT_CODE, merchant_urls: { success: u.back, cancel: u.back, failure: u.back } });
    if (!r.ok) fail('tabby', r);
    if (r.j?.status !== 'created') {
      const why = r.j?.configuration?.products?.installments?.rejection_reason;
      const e = new Error('tabby rejected'); e.user = why === 'order_amount_too_high' ? 'المبلغ أعلى من حد تابي الحالي لك. جرّبي طريقة ثانية' : why === 'order_amount_too_low' ? 'المبلغ أقل من حد تابي. جرّبي طريقة ثانية' : 'تابي ما وافق على هالعملية. جرّبي طريقة دفع ثانية'; throw e;
    }
    if (!r.j.payment?.id) throw new Error('tabby no payment id');
    return { ref: r.j.payment.id, url: https('tabby', r.j.configuration?.available_products?.installments?.[0]?.web_url) };
  },
  async check(env, o) {
    const base = `https://api.tabby.sa/api/v2/payments/${encodeURIComponent(o.ref)}`;
    let r = await call(base, this.auth(env)); if (!r.ok) fail('tabby', r);
    let s = String(r.j.status).toUpperCase();
    if (['AUTHORIZED', 'CLOSED'].includes(s) && !isSAR(r.j.amount, r.j.currency, o.total)) return 'review';
    if (s === 'AUTHORIZED') { // محجوز: لازم نحصّله. reference_id ثابت عشان التكرار ما يحصّل مرتين
      r = await call(base + '/captures', this.auth(env), { amount: o.total.toFixed(2), reference_id: o.id });
      if (r.status === 409) return 'pending'; if (!r.ok) fail('tabby capture', r);
      s = String(r.j.status).toUpperCase();
    }
    const got = (r.j.captures || []).reduce((a, c) => a + Number(c.amount), 0);
    if (['AUTHORIZED', 'CLOSED'].includes(s)) return got === o.total ? 'paid' : 'review';
    return ['REJECTED', 'EXPIRED'].includes(s) ? 'failed' : 'pending';
  }
};

/* تمارا: نأكد الطلب (authorise)، والتحصيل من لوحة تمارا عند تسليم الباقة */
const sar = amount => ({ amount, currency: 'SAR' });
const tamara = {
  min: true,
  base: env => TEST(env) ? 'https://api-sandbox.tamara.co' : 'https://api.tamara.co',
  ready: env => !!env.TAMARA_TOKEN,
  auth: env => 'Bearer ' + env.TAMARA_TOKEN,
  async create(env, o, u) {
    const [first, ...rest] = o.customer.name.split(/\s+/), c = { first_name: first, last_name: rest.join(' ') || first, phone_number: phone(o.customer.phone) };
    const r = await call(this.base(env) + '/checkout', this.auth(env), {
      order_reference_id: o.id, total_amount: sar(o.total), shipping_amount: sar(0), tax_amount: sar(0), country_code: 'SA', locale: 'ar_SA', description: `حراير الورد - طلب ${o.id}`,
      consumer: { ...c, email: o.customer.email },
      shipping_address: { ...c, line1: o.delivery.district || o.delivery.city, city: o.delivery.city, country_code: 'SA' },
      items: o.lines.map(l => ({ reference_id: l.id, type: 'Physical', name: l.name, sku: l.code, quantity: l.qty, unit_price: sar(l.unit), total_amount: sar(l.unit * l.qty) })),
      merchant_url: { success: u.back, failure: u.back, cancel: u.back, notification: u.hook('tamara') }, platform: 'harayer-web', is_mobile: !!o.mobile, risk_assessment: {} });
    if (!r.ok || !r.j?.order_id) fail('tamara', r);
    return { ref: r.j.order_id, url: https('tamara', r.j.checkout_url) };
  },
  async check(env, o) {
    const id = encodeURIComponent(o.ref), r = await call(`${this.base(env)}/merchants/orders/${id}`, this.auth(env));
    if (!r.ok) fail('tamara', r);
    const DONE = ['authorised', 'partially_captured', 'fully_captured'];
    if (DONE.includes(r.j.status)) return 'paid';
    if (r.j.status === 'approved') {
      const a = await call(`${this.base(env)}/orders/${id}/authorise`, this.auth(env), {});
      if (a.status === 409) return 'pending'; if (!a.ok) fail('tamara authorise', a);
      if (!DONE.includes(a.j.status)) return 'pending';
      return isSAR(a.j.authorized_amount?.amount, a.j.authorized_amount?.currency, o.total) ? 'paid' : 'review';
    }
    return ['declined', 'expired', 'canceled'].includes(r.j.status) ? 'failed' : 'pending';
  }
};
export const PROVIDERS = { card: moyasar, tabby, tamara };
