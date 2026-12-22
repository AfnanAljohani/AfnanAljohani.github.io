// Study chatbot for /study-hub/ (Afnan's AI Study Hub).
// The page searches the course files in the browser and posts the question with the best
// matching passages here; this function asks Claude to answer ONLY from those passages and
// to cite them as [S1], [S2]… The API key stays on the server:
// set ANTHROPIC_API_KEY in the Vercel project's Environment Variables
// (optional: STUDY_CHAT_MODEL to pick another Claude model).
// Without the key the function answers 503 and the page falls back to showing the passages.

const ALLOWED = new Set(['https://afnanaljohani.github.io', 'https://afnan-aljohani.vercel.app']);
const MAX_BYTES = 64 * 1024;

function allowedOrigin(o) {
  return ALLOWED.has(o) || /^https:\/\/afnan-aljohani-[a-z0-9-]+\.vercel\.app$/.test(o);
}

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BYTES) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); return; }
      parts.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error', reject);
  });
}

const clip = (s, n) => String(s || '').slice(0, n);

const SYSTEM = `You are the study assistant on Afnan Aljohani's AI Study Hub (tracks: AI KAUST and AI InnovatiCS).
Rules:
- Answer ONLY from the SOURCES in the user's message. Do not add outside facts.
- Cite every claim with the source tag in square brackets, e.g. [S1] or [S2][S3].
- If the sources don't contain the answer, say clearly that you couldn't find it in the uploaded materials. Never guess.
- Reply in the language of the question. In Arabic answers, keep technical terms in English in parentheses, e.g. معدّل التعلّم (Learning Rate).
- Be short and organized: a direct answer first, then a few bullet points if useful.
- When asked about code, explain it line by line using the code in the sources.`;

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  const ok = allowedOrigin(origin);
  if (ok) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  if (!ok) return send(res, 403, { error: 'forbidden' });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return send(res, 503, { error: 'not_configured' });

  let body;
  try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, e.code === 413 ? 413 : 400, { error: 'bad_body' }); }
  const q = clip(body && body.q, 1500).trim();
  const sources = Array.isArray(body && body.sources) ? body.sources.slice(0, 10) : [];
  if (!q || !sources.length) return send(res, 400, { error: 'missing_question_or_sources' });

  const history = (Array.isArray(body.history) ? body.history.slice(-6) : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.text)
    .map((m) => ({ role: m.role, content: clip(m.text, 2000) }));
  while (history.length && history[0].role !== 'user') history.shift();
  if (history.length && history[history.length - 1].role === 'user') history.pop();

  const src = sources.map((s, i) => `[S${i + 1}] ${clip(s.label, 120)}\n${clip(s.text, 2000)}`).join('\n\n');
  const messages = [...history, { role: 'user', content: `SOURCES:\n${src}\n\nQUESTION: ${q}` }];

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.STUDY_CHAT_MODEL || 'claude-sonnet-5-5', max_tokens: 900, system: SYSTEM, messages }),
    });
    if (!r.ok) return send(res, 502, { error: 'upstream', status: r.status });
    const d = await r.json();
    const answer = (d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim();
    if (!answer) return send(res, 502, { error: 'empty' });
    return send(res, 200, { answer });
  } catch (e) {
    return send(res, 502, { error: 'upstream_failed' });
  }
};
