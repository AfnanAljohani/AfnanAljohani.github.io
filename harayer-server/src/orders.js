import { price, clip, UserError, CONFIG, KNOWLEDGE } from './data.js';
import { PROVIDERS } from './providers.js';
const DAYS = 180 * 86400, MIN = CONFIG.PAYMENTS.MIN_INSTALLMENTS;
const newId = () => 'HR' + [...crypto.getRandomValues(new Uint8Array(10))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
export const validId = id => /^HR[A-Z0-9]{10}$/.test(id || '');
const put = (env, o) => env.ORDERS.put('o:' + o.id, JSON.stringify(o), { expirationTtl: DAYS, metadata: { at: o.at, status: o.status } });
export const get = (env, id) => validId(id) ? env.ORDERS.get('o:' + id, 'json') : null;
export const methods = env => Object.keys(PROVIDERS).filter(k => PROVIDERS[k].ready(env));

export async function checkout(env, body, origin, mobile) {
  const p = Object.hasOwn(PROVIDERS, body?.method) ? PROVIDERS[body.method] : null;
  if (!p?.ready(env)) throw new UserError('طريقة الدفع هذي غير متوفرة الآن');
  const { lines, total } = price(body.items, body.addons);
  if (body.expected_total !== total) throw new UserError('السعر تغيّر. حدّثي الصفحة وراجعي طلبك');
  if (p.min && total < MIN) throw new UserError(`تابي وتمارا للطلبات من ${MIN} ريال وفوق`);
  const c = body.customer || {}, d = body.delivery || {};
  const area = KNOWLEDGE.area.status(clip(d.district, 60)); // ما ندفّع أحد على حي ما نوصله
  if (area !== 'yes') throw new UserError(area === 'soon' ? 'ما نوصل هالحي للحين، شويات ونجيكم' : 'اختاري حيّك من القائمة');
  const customer = { name: clip(c.name, 80), phone: clip(c.phone, 15), email: clip(c.email, 120) };
  if (!customer.name) throw new UserError('اكتبي اسمك');
  if (!/^(05|9665|\+9665)\d{8}$/.test(customer.phone)) throw new UserError('رقم الجوال غير صحيح');
  if (p.min && !/^\S+@\S+\.\S+$/.test(customer.email)) throw new UserError('الإيميل غير صحيح');
  const o = { id: newId(), at: new Date().toISOString(), status: 'pending', method: body.method, lines, total, customer, mobile,
    delivery: { city: clip(d.city, 40) || 'جدة', district: clip(d.district, 60), date: clip(d.date, 10), time: clip(d.time, 5), to: clip(d.to, 80), toPhone: clip(d.toPhone, 15), hideSender: !!d.hideSender, card: clip(d.card, 250), notes: clip(d.notes, 300), extras: clip(d.extras, 500) } };
  const u = { back: `${origin}/api/return/${o.id}`, hook: who => `${origin}/api/webhook/${who}?order=${o.id}` };
  const { ref, url } = await p.create(env, o, u);
  o.ref = ref; await put(env, o);
  return { id: o.id, url };
}
/** يسأل المزوّد ويحدّث الطلب. آمن لو تكرر. والطلب المدفوع ما يرجع لورا. */
export async function refresh(env, id) {
  const o = await get(env, id);
  if (!o || o.status === 'paid' || o.status === 'review') return o;
  const s = await PROVIDERS[o.method].check(env, o);
  if (s !== o.status) { o.status = s; if (s === 'paid') o.paidAt = new Date().toISOString(); await put(env, o); }
  return o;
}
/* صفحة الطلبات لصاحبات المتجر: /api/admin */
export async function adminPage(env) {
  const e = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), S = { paid: 'مدفوع', pending: 'بانتظار الدفع', failed: 'ما تم', review: 'راجعيه يدويًا' };
  const keys = []; let cursor;
  do { const l = await env.ORDERS.list({ prefix: 'o:', cursor }); keys.push(...l.keys); cursor = l.list_complete ? null : l.cursor; } while (cursor && keys.length < 3000);
  keys.sort((a, b) => (b.metadata?.at || '').localeCompare(a.metadata?.at || ''));
  const os = (await Promise.all(keys.slice(0, 40).map(k => env.ORDERS.get(k.name, 'json')))).filter(Boolean);
  return `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>طلبات حراير</title>
<style>body{font:16px/1.7 system-ui;background:#F7F0E4;color:#2B1B20;max-width:760px;margin:auto;padding:16px}article{background:#FBF7F1;border:1px solid #E4D6C6;border-radius:12px;padding:14px;margin:12px 0;overflow-wrap:anywhere}p{margin:4px 0}.paid{color:#4A6B2A}</style>
<h1>آخر الطلبات</h1>${os.map(o => `<article><p><b dir="ltr">${e(o.id)}</b> · <b class="${e(o.status)}">${e(S[o.status])}</b> · ${e(o.total)} ريال · ${e(o.method)}</p><p>${o.lines.map(l => `${e(l.name)} × ${l.qty}`).join('، ')}</p><p>${e(o.customer.name)} · <span dir="ltr">${e(o.customer.phone)}</span></p><p>التوصيل: ${e(o.delivery.city)} ${e(o.delivery.district)} · ${e(o.delivery.date)} ${e(o.delivery.time)}${o.delivery.to ? ` · المستلم: ${e(o.delivery.to)} ${e(o.delivery.toPhone)}` : ''}${o.delivery.hideSender ? ' · <b>اسم المهدي مخفي</b>' : ''}</p>${o.delivery.extras ? `<p>الإضافات: ${e(o.delivery.extras)}</p>` : ''}${o.delivery.card ? `<p>البطاقة: «${e(o.delivery.card)}»</p>` : ''}${o.delivery.notes ? `<p>ملاحظات: ${e(o.delivery.notes)}</p>` : ''}</article>`).join('') || '<p>ما فيه طلبات للحين.</p>'}</html>`;
}
