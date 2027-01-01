/* مدخل الخادم. كل رابط يبدأ بـ /api يجي هنا. */
import Anthropic from '@anthropic-ai/sdk';
import { UserError } from './data.js';
import { checkout, refresh, methods, validId, adminPage } from './orders.js';
import { runAgent } from './agent.js';

const MAX = 20000;
const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
async function readJson(req) {
  const t = await req.text(); if (t.length > MAX) throw new UserError('الطلب كبير');
  try { return JSON.parse(t); } catch { throw new UserError('الطلب غير صحيح'); }
}
async function sameText(a, b) { // مقارنة بوقت ثابت
  const h = s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(x => new Uint8Array(x));
  const [x, y] = await Promise.all([h(a), h(b)]); let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0;
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname.replace(/^\/api/, ''), origin = req.headers.get('Origin');
    const allowed = [url.origin, ...String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)];
    const cors = origin && origin !== url.origin && allowed.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST' } : {};
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    const limited = async b => b && !(await b.limit({ key: ip })).success;
    const browserOnly = () => { if (!origin || !allowed.includes(origin)) throw new UserError('غير مسموح'); };
    try {
      if (req.method === 'GET' && path === '/methods') return json({ methods: methods(env), test: env.PAYMENTS_MODE !== 'live' }, 200, cors);
      if (req.method === 'POST' && path === '/checkout') {
        browserOnly(); if (await limited(env.PAY_LIMIT)) return json({ error: 'محاولات كثيرة. انتظري دقيقة' }, 429, cors);
        return json(await checkout(env, await readJson(req), url.origin, /Mobi/.test(req.headers.get('User-Agent') || '')), 200, cors);
      }
      let m;
      if (req.method === 'GET' && (m = path.match(/^\/order\/(\w+)$/))) {
        const o = validId(m[1]) ? await refresh(env, m[1]) : null;
        return o ? json({ id: o.id, status: o.status === 'review' ? 'pending' : o.status, total: o.total }, 200, cors) : json({ error: 'not found' }, 404, cors);
      }
      if (req.method === 'GET' && (m = path.match(/^\/return\/(\w+)$/))) return validId(m[1]) ? new Response(null, { status: 302, headers: { Location: `/#order-${m[1]}` } }) : json({}, 404);
      if (req.method === 'POST' && (m = path.match(/^\/webhook\/(moyasar|tabby|tamara)$/))) {
        // الإشعار مجرد تنبيه: ناخذ منه رقم الطلب بس، ونسأل المزوّد بأنفسنا. فإشعار مزوّر ما يسوي شي.
        let id = url.searchParams.get('order');
        if (!id) { const b = await readJson(req); id = b?.order_reference_id || b?.order?.reference_id; }
        if (validId(id)) await refresh(env, id);
        return json({ ok: true });
      }
      if (req.method === 'POST' && path === '/agent') {
        browserOnly(); if (!env.ANTHROPIC_API_KEY) return json({ error: 'off' }, 503, cors);
        if (await limited(env.AGENT_LIMIT)) return json({ error: 'slow down' }, 429, cors);
        const out = await runAgent(env, new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 20000 }), await readJson(req));
        return out ? json(out, 200, cors) : json({ error: 'fallback' }, 502, cors);
      }
      if (req.method === 'GET' && path === '/admin') {
        const ask = () => new Response('محتاجة كلمة المرور', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="harayer"', 'Content-Type': 'text/plain; charset=utf-8' } });
        if (!env.ADMIN_PASSWORD) return json({ error: 'off' }, 404);
        if (await limited(env.PAY_LIMIT)) return json({ error: 'slow down' }, 429);
        let pass = ''; try { pass = atob((req.headers.get('Authorization') || '').replace(/^Basic /, '')).split(':').slice(1).join(':'); } catch { }
        if (!pass || !(await sameText(pass, env.ADMIN_PASSWORD))) return ask();
        return new Response(await adminPage(env), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' } });
      }
      return json({ error: 'not found' }, 404, cors);
    } catch (e) {
      if (e instanceof UserError) return json({ error: e.message }, 400, cors);
      if (e?.user) return json({ error: e.user }, 400, cors);
      console.error(path, e?.message);
      return json({ error: 'صار خطأ عندنا. جرّبي بعد شوي' }, 502, cors);
    }
  }
};
