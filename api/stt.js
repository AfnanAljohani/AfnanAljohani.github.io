// Speech-to-text for the portfolio's voice assistant.
// The browser records one short spoken question as WAV and posts it here; this function forwards it
// to HUMAIN Voice fast transcription and returns the text. The API key stays on the server:
// set HUMAIN_VOICE_API_KEY in the Vercel project's Environment Variables.

const ALLOWED = new Set(['https://afnanaljohani.github.io', 'https://afnan-aljohani.vercel.app']);
const MAX_BYTES = 3 * 1024 * 1024; // ~90 s of 16 kHz mono WAV; questions are a few seconds
const LANGS = new Set(['ar', 'en', 'codeswitch']);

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
    req.on('end', () => resolve(Buffer.concat(parts)));
    req.on('error', reject);
  });
}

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

  const key = process.env.HUMAIN_VOICE_API_KEY;
  if (!key) return send(res, 503, { error: 'not_configured' });

  let audio;
  try { audio = await readBody(req); } catch (e) { return send(res, e.code === 413 ? 413 : 400, { error: 'bad_body' }); }
  if (audio.length < 1000) return send(res, 400, { error: 'empty_audio' });

  const url = new URL(req.url, 'http://x');
  const lang = LANGS.has(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'codeswitch';

  const form = new FormData();
  form.append('file', new Blob([audio], { type: 'audio/wav' }), 'question.wav');
  const id = require('crypto').randomUUID();

  let upstream;
  try {
    upstream = await fetch(`https://api.voice.humain.com/realtime/http/stt?id=${id}&language=${lang}`, {
      method: 'POST', headers: { 'X-Api-Key': key }, body: form, signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    return send(res, 504, { error: 'upstream_unreachable' });
  }
  const raw = await upstream.text();
  if (!upstream.ok) return send(res, 502, { error: 'upstream', status: upstream.status });

  // NDJSON: partial records, then one with is_final: true
  let text = '', final = false;
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    try { const j = JSON.parse(line); if (typeof j.transcription === 'string') text = j.transcription; if (j.is_final) final = true; } catch (_) {}
  }
  return send(res, 200, { text: text.trim(), final });
};
