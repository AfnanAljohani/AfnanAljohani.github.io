// مصدر واحد للأسعار: نفس ملف الموقع، بس نسخته داخل الخادم هي اللي تحسب المبلغ.
import './shim.js';
import '../../harayer-alward-v3/config.js';
import '../../harayer-alward-v3/data/catalog.js';
import '../../harayer-alward-v3/data/knowledge.js';
import '../../harayer-alward-v3/data/harayer-files.js';
import '../../harayer-alward-v3/data/rag.js';
const w = globalThis.window;
export const CONFIG = w.STORE_CONFIG, CATALOG = w.CATALOG, KNOWLEDGE = w.KNOWLEDGE, RAG = w.RAG;
if (!globalThis.__hadWindow) delete globalThis.window;
delete globalThis.__hadWindow;

export const BOUQUETS = CATALOG.bouquets.filter(b => b.real && !b.hidden);
export const bouquet = id => BOUQUETS.find(b => b.id === id);
const extra = id => CATALOG.addons.extras.find(x => x.id === id);

export class UserError extends Error {}
const int = (v, max) => Number.isInteger(v) && v >= 1 && v <= max;
export const clip = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n);

/** يحسب المبلغ من قائمة الخادم. يرفض أي شي سعره غير نهائي. */
export function price(items, addons) {
  if (!Array.isArray(items) || !items.length || items.length > 30) throw new UserError('السلة فاضية');
  const lines = items.map(i => {
    const b = bouquet(i?.id);
    if (!b) throw new UserError('باقة في سلتك ما عادت متوفرة. حدّثي الصفحة');
    if (!Number.isInteger(b.price) || b.price <= 0 || b.priceFrom) throw new UserError(`سعر «${b.name}» يتأكد على واتساب`);
    if (!int(i.qty, 20)) throw new UserError('الكمية غير صحيحة');
    return { id: b.id, name: b.name, code: b.code, qty: i.qty, unit: b.price };
  });
  for (const a of Array.isArray(addons) ? addons.slice(0, 10) : []) {
    const x = extra(a?.id);
    if (!x || !Number.isInteger(x.price)) throw new UserError('فيه إضافة سعرها يتأكد على واتساب');
    const t = clip(a.text, 40);
    lines.push({ id: 'x-' + x.id, name: x.label + (t ? `: ${t}` : ''), code: 'X-' + x.id, qty: 1, unit: x.price });
  }
  return { lines, total: lines.reduce((s, l) => s + l.unit * l.qty, 0) };
}
