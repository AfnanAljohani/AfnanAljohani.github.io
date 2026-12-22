// Import the AI KAUST track from ../kaust-exam/index.html into data/kaust.json.
//   node tools/import_kaust.js            (run from the study-hub folder)
// The old page keeps its content in JS arrays; this evaluates only those arrays
// (no DOM code) and reshapes them for the study hub.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'kaust-exam', 'index.html'), 'utf8');
const s = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).sort((a, b) => b.length - a.length)[0];
const seg = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('missing ' + a); return s.slice(i, j); };
let src = s.slice(0, s.indexOf('/* ---------- language')).replace(/^\s*\{/, '');
src += seg('const W=', 'const card=') + seg('const Q=[', 'const qAr=') + seg('const TIPS=[', "\n$('#fastTips')")
  + seg('const FQ=[', '\nlet dr=null') + seg('const MMC=', 'let mmK=') + seg('const SUM={', '\nconst nm=')
  + '\nmodule.exports={PY,LA,AI,Q,LN,SN,QA,TIPS,FQ,MM,SUM,R};';
global.document = { querySelector: () => ({}), querySelectorAll: () => [], documentElement: {}, getElementById: () => ({}) };
global.localStorage = { getItem: () => null, setItem: () => {} };
const tmp = path.join(require('os').tmpdir(), 'kaust_data_' + process.pid + '.js');
fs.writeFileSync(tmp, src);
const D = JSON.parse(JSON.stringify(require(tmp), (k, v) => typeof v === 'function' ? v() : v));
fs.unlinkSync(tmp);

const sec = id => (html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`)) || [''])[0];
const pair = (h) => { const a = h.match(/<span class="ar">([\s\S]*?)<\/span>/), e = h.match(/<span class="en">([\s\S]*?)<\/span>/); return { ar: a ? a[1] : '', en: e ? e[1] : '' }; };
const lead = id => pair((sec(id).match(/<p>([\s\S]*?)<\/p>/) || ['', ''])[1]);
const ov = sec('overview');
const overviewHtml = ov.slice(ov.indexOf('<div class="tiles">'), ov.lastIndexOf('</section>')).trim();
const fastSec = sec('fast');

const T = { py: ['بايثون', 'Python', 'python', '#3fe0ff', D.PY], la: ['الجبر الخطي', 'Linear Algebra', 'linear', '#5cf0b4', D.LA], ai: ['الذكاء الاصطناعي', 'Artificial Intelligence', 'ai', '#ffc65c', D.AI] };
const units = Object.entries(T).map(([id, [ar, en, sid, acc, cards]], i) => ({
  id, kind: 'topic', n: i + 1, acc, title: { ar, en }, bigIdea: lead(sid),
  cards: cards.map(c => ({ t: { ar: c.t[0], en: c.t[1] }, p: c.p.map(x => ({ ar: x[0], en: x[1] })), tr: c.tr ? { ar: c.tr[0], en: c.tr[1] } : null, s: c.s || [] })),
  sum: D.SUM[id] ? { title: { ar: D.SUM[id][0][0], en: D.SUM[id][0][1] }, rows: D.SUM[id][1].map(r => ({ h: { ar: r[0], en: r[1] }, b: { ar: r[2], en: r[3] } })) } : null,
  map: { root: { ar, en }, branches: (D.MM[id] ? D.MM[id][1] : []).map(([h, items], j) => ({ id: id + '-b' + j, label: { ar: h[0], en: h[1] }, children: items.map((x, k) => ({ id: id + '-b' + j + '-' + k, label: { ar: x[0], en: x[1] } })) })) },
  slides: [], code: [], posts: [], concepts: [], inCode: [], mistakes: [], quiz: []
}));

const out = {
  id: 'kaust', name: { ar: 'AI KAUST', en: 'AI KAUST' },
  sub: { ar: 'تخصص الذكاء الاصطناعي · أكاديمية كاوست', en: 'KAUST Academy · AI Specialization' },
  unitWord: { ar: 'موضوع', en: 'topic' },
  note: { ar: 'المحتوى منقول من موقع مذاكرة اختبار المرحلة الأولى.', en: 'Imported from the stage 1 exam prep site.' },
  ref: '../kaust-exam/', overviewHtml, units,
  maps: units.map(u => ({ key: u.id, title: u.title, branches: u.map.branches.map(b => ({ h: b.label, items: b.children.map(c => c.label) })) })),
  sections: Object.fromEntries(Object.entries(D.SN).filter(([k]) => !['all', 'mis'].includes(k)).map(([k, v]) => [k, { ar: v[0], en: v[1] }])),
  mistakesKey: 'kq_mis',
  questions: D.Q.map((q, i) => ({ id: i, sec: q.s, lvl: q.l || 'm', q: q.q, c: q.c || '', o: q.o, a: q.a, e: { ar: q.e[0], en: q.e[1] }, tq: D.QA[i] ? D.QA[i][0] : '', to: D.QA[i] && D.QA[i][1] ? D.QA[i][1] : null })),
  fast: {
    note: pair((fastSec.match(/<p[^>]*>([\s\S]*?)<\/p>/) || ['', ''])[1]),
    pace: [{ v: '67s', ar: 'لكل سؤال بالمتوسط', en: 'per question on average' }, { v: '40s', ar: 'هدفك للسؤال السهل', en: 'target for easy ones' }, { v: '5 min', ar: 'آخر الوقت للمراجعة', en: 'kept for the final check' }],
    tips: D.TIPS.map(([h, l]) => ({ h: { ar: h[0], en: h[1] }, items: l.map(x => ({ ar: x[0], en: x[1] })) })),
    drill: D.FQ.map(q => ({ sec: q.s, q: q.q, tq: q.qa || '', c: q.c || '', o: q.o, a: q.a, f: { ar: q.f[0], en: q.f[1] } }))
  },
  library: D.R.map(([h, items]) => ({ h: { ar: h[0], en: h[1] }, items: items.map(([u, n, d, p]) => ({ url: u, name: Array.isArray(n) ? { ar: n[0], en: n[1] } : n, d: d && d[0] ? { ar: d[0], en: d[1] } : null, prio: !!p })) })),
  telegramNote: { ar: 'الملفات اللي بدون رابط انشاركت في قروبات تيليجرام حق كاوست.', en: 'Files without a link were shared in the KAUST Telegram groups.' }
};
fs.writeFileSync(path.join(__dirname, '..', 'data', 'kaust.json'), JSON.stringify(out));
console.log('kaust.json:', units.length, 'topics,', out.questions.length, 'questions,', out.fast.drill.length, 'drill,', out.library.length, 'library groups');
