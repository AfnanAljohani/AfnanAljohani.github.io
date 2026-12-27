/* Afnan's AI Study Hub — plain JS, hash routes.
   Data: data/kaust.json (imported from ../kaust-exam) and data/innovatics.json (built by tools/). */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const L = (ar, en) => `<span class="ar">${ar}</span><span class="en">${en ?? ar}</span>`;
const T = o => o ? L(o.ar ?? o.en, o.en ?? o.ar) : '';        // our own bilingual content (may hold <code>)
const bidiCode = t => t.replace(/[A-Za-z_][\w.]*\([^()\s]*\)/g, m => `<bdi dir="ltr">${m}</bdi>`); // keep f(x) readable inside Arabic
const TE = o => o ? L(bidiCode(esc(o.ar ?? o.en)), esc(o.en ?? o.ar)) : ''; // escaped bilingual text
const lang = () => document.documentElement.lang;
const tx = o => !o ? '' : typeof o === 'string' ? o : (o[lang()] || o.en || o.ar || '');
const strip = h => String(h ?? '').replace(/<[^>]+>/g, '');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const API = location.hostname === 'afnan-aljohani.vercel.app' ? '/api/study-chat' : 'https://afnan-aljohani.vercel.app/api/study-chat';

let TR = {}, ORDER = ['kaust', 'innovatics'], cur = null, ATH = null, PYAR = null;
const langHooks = [];

/* ---------- language ---------- */
function setLang(l) {
  const h = document.documentElement; h.lang = l; h.dir = l === 'ar' ? 'rtl' : 'ltr';
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  $$('[data-ph-ar]').forEach(e => e.placeholder = e.dataset['ph' + (l === 'ar' ? 'Ar' : 'En')]);
  store.set('sh_lang', l);
  langHooks.forEach(f => { try { f(); } catch (e) {} });
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));

/* ---------- progress ---------- */
const doneAll = () => store.get('sh_done', {});
const isDone = (tr, u) => (doneAll()[tr.id] || []).includes(u.id);
function toggleDone(tr, u) {
  const d = doneAll(), a = new Set(d[tr.id] || []);
  a.has(u.id) ? a.delete(u.id) : a.add(u.id);
  d[tr.id] = [...a]; store.set('sh_done', d);
}
const doneCount = tr => tr.units.filter(u => isDone(tr, u)).length;
const unitHash = (tr, u) => `#${tr.id}-${u.kind === 'week' ? 'week-' + u.n : 'topic-' + u.id}`;
const unitName = (tr, u) => u.kind === 'week' ? { ar: `الأسبوع ${u.n}`, en: `Week ${u.n}` } : u.title;
const findUnit = (tr, v) => tr.units.find(u => u.id === v || (u.kind === 'week' && String(u.n) === v));
const ring = (done, total, acc) => {
  const r = 40, c = 2 * Math.PI * r, p = total ? done / total : 0;
  return `<div class="ring" role="img" aria-label="${done}/${total}"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="${r}" fill="none" stroke="#1f2c44" stroke-width="8"/><circle cx="46" cy="46" r="${r}" fill="none" stroke="${acc}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * p} ${c}"/></svg><b>${done}/${total}</b></div>`;
};

/* ---------- views ---------- */
function view(key, fn, after) {
  if (cur !== key) {
    langHooks.length = 0;
    $('#app').innerHTML = fn(); cur = key;
    window.scrollTo(0, 0);
    after && after();
  }
  $$('#topnav a').forEach(a => a.removeAttribute('aria-current'));
}
function mark(v) { const a = $(`#topnav a[data-v="${v}"]`); a && a.setAttribute('aria-current', 'page'); }

function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (h === 'ask') { view('ask', renderAskPage, () => mountChat($('#chatpage'), true)); return mark('ask'); }
  if (h === 'calendar' && CALD) { view('calendar', renderCalendar, afterCalendar); return mark('calendar'); }
  const pm = h.match(/^python-ar(?:-(.+))?$/);
  if (pm && PYAR) {
    const ls = pm[1] && PYAR.lessons.find(l => l.id === pm[1]);
    if (ls) { view(h, () => renderPyLesson(ls), () => afterPyLesson(ls)); return mark('python-ar'); }
    view('python-ar', renderPyTrack, afterPyTrack); mark('python-ar');
    const el = pm[1] && document.getElementById(h);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }));
    return;
  }
  if (h === 'interviews') { view('interviews', renderInterviews, afterInterviews); return mark('interviews'); }
  if (h === 'trainees') { view('trainees', renderTrainees); return mark('trainees'); }
  const am = h.match(/^athar(?:-(.+))?$/);
  if (am && ATH) {
    view('athar', renderAthar, afterAthar); mark('athar');
    const el = am[1] && document.getElementById(h);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }));
    return;
  }
  const m = h.match(/^(kaust|innovatics)(?:-(.+))?$/);
  if (!m || !TR[m[1]]) { view('home', renderHome, afterHome); return mark('home'); }
  const tr = TR[m[1]], rest = m[2] || '';
  const sm = rest.match(/^week-(\d+)-s(\d+(?:\.\d+)?)$/);
  if (sm) {
    const unit = findUnit(tr, sm[1]), se = unit && (unit.sessions || []).find(x => x.id === sm[2]);
    if (se) { view(h, () => renderSession(tr, unit, se), () => afterSession(tr, unit, se)); return mark(se.ihsan ? 'ihsan' : tr.id); }
  }
  const u = rest.match(/^(?:week|topic)-(.+)$/);
  if (u) {
    const unit = findUnit(tr, u[1]);
    if (unit) { view(h, () => renderUnit(tr, unit), () => afterUnit(tr, unit)); return mark(tr.id); }
  }
  view('track-' + tr.id, () => renderTrack(tr), () => afterTrack(tr));
  mark(rest === 'ihsan' ? 'ihsan' : tr.id);
  if (rest) {
    const el = document.getElementById(tr.id + '-' + rest);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }));
  }
}

/* ---------- home ---------- */
function netSVG() {
  const W = 600, H = 460, ins = [];
  const k = TR.kaust.units.slice(0, 4), v = TR.innovatics.units.slice(0, 5);
  const place = (arr, tr, y0, y1, col) => arr.forEach((u, i) => ins.push({ tr, u, col, x: 92, y: arr.length === 1 ? (y0 + y1) / 2 : y0 + (y1 - y0) * i / (arr.length - 1) }));
  place(k, TR.kaust, 70, 190, '#3fe0ff'); place(v, TR.innovatics, 280, 400, '#5cf0b4'); ins.forEach(a => a.x = 236);
  const hid = [90, 185, 280, 375].map(y => ({ x: 400, y })), out = { x: 540, y: 235 };
  let e = '', p = '', n = '', t = '';
  ins.forEach((a, i) => hid.forEach((b, j) => {
    e += `<line class="edge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    if ((i + j) % 3 === 0) p += `<line class="pulse" stroke="${a.col}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" style="animation-delay:${((i * 4 + j) % 9) * 0.31}s"/>`;
  }));
  hid.forEach((b, j) => { e += `<line class="edge" x1="${b.x}" y1="${b.y}" x2="${out.x}" y2="${out.y}"/>`; p += `<line class="pulse" stroke="#ffc65c" x1="${b.x}" y1="${b.y}" x2="${out.x}" y2="${out.y}" style="animation-delay:${j * 0.5}s"/>`; });
  ins.forEach(a => {
    const d = isDone(a.tr, a.u);
    n += `<a href="${unitHash(a.tr, a.u)}"><circle cx="${a.x}" cy="${a.y}" r="11" fill="${d ? a.col : '#0d1422'}" stroke="${a.col}" stroke-width="2.5" class="${d ? 'done' : ''}" style="color:${a.col}"/></a>`;
    const lb = a.u.kind === 'week' ? { ar: `أسبوع ${a.u.n} · ${a.u.title.ar}`, en: `W${a.u.n} · ${a.u.title.en}` } : a.u.title;
    const cut = x => x.length > 24 ? x.slice(0, 23) + '…' : x;
    t += `<text class="nlab" x="${a.x - 18}" y="${a.y + 4}" text-anchor="end"><tspan class="ar">${esc(cut(lb.ar))}</tspan><tspan class="en">${esc(cut(lb.en))}</tspan></text>`;
  });
  hid.forEach(b => n += `<circle cx="${b.x}" cy="${b.y}" r="8" fill="#101a2c" stroke="#3a5478" stroke-width="2"/>`);
  n += `<circle cx="${out.x}" cy="${out.y}" r="26" fill="#101a2c" stroke="#ffc65c" stroke-width="3" style="filter:drop-shadow(0 0 12px #ffc65c)"/>`;
  t += `<text x="${out.x}" y="${out.y + 52}" text-anchor="middle"><tspan class="ar">أفنان</tspan><tspan class="en">Afnan</tspan></text>`;
  t += `<text class="lab" x="236" y="40" text-anchor="end">AI KAUST</text><text class="lab" x="236" y="250" text-anchor="end">AI InnovatiCS</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="AI KAUST and AI InnovatiCS feeding into Afnan">${e}${p}${n}${t}</svg>`;
}
function trackCard(tr) {
  const acc = tr.id === 'kaust' ? '#3fe0ff' : '#5cf0b4', next = tr.units.find(u => !isDone(tr, u)) || tr.units[0];
  const links = sectionsOf(tr).map(s => `<a href="#${tr.id}-${s.k}">${T(s.t)}</a>`).join('');
  return `<article class="trk" style="--acc:${acc}">
    <header>${tr.logo ? `<span class="logo"><img src="${tr.logo}" alt="InnovatiCS"></span>` : `<span class="mark">AI</span>`}
      <div><h3>${esc(tr.name.en)}</h3><p>${TE(tr.sub)}</p></div></header>
    <div class="mid">${ring(doneCount(tr), tr.units.length, acc)}
      <dl><dt>${L(tr.id === 'kaust' ? 'مواضيع' : 'أسابيع', tr.id === 'kaust' ? 'Topics' : 'Weeks')}</dt><dd>${tr.units.length}</dd>
      <dt>${L('أسئلة تدريب', 'Practice MCQs')}</dt><dd>${tr.questions.length}</dd>
      <dt>${L('تدريب الدقيقة', 'Drill questions')}</dt><dd>${tr.fast.drill.length}</dd>
      <dt>${L('خرائط ذهنية', 'Mind maps')}</dt><dd>${tr.maps.length}</dd></dl></div>
    ${next ? `<p class="nx">${L('التالي:', 'Next up:')} <a href="${unitHash(tr, next)}">${T(unitName(tr, next))}${next.kind === 'week' ? ' · ' + TE(next.title) : ''}</a></p>` : ''}
    ${tr.demo ? `<span class="tag am" style="align-self:flex-start">${L('محتوى تجريبي', 'Demo content')}</span>` : ''}
    <div class="secLinks">${links}</div>
    <a class="go open" href="#${tr.id}">${L('افتحي المسار', 'Open track')}&nbsp;<bdi>${esc(tr.name.en)}</bdi></a>
  </article>`;
}
function renderHome() {
  const nq = ORDER.reduce((s, k) => s + TR[k].questions.length, 0), nu = ORDER.reduce((s, k) => s + TR[k].units.length, 0);
  return `<section class="band hero">
    <div>
      <span class="lbl">00 · study hub</span>
      <h1>${L('مكان واحد لمذاكرة <b>الذكاء الاصطناعي</b>', 'One place to study <b>AI</b>')}</h1>
      <p class="lead">${L('مسارين: <b>AI KAUST</b> و<b>AI InnovatiCS</b>. ملخص لكل أسبوع، والسلايدات، وأكواد البايثون، وخرائط ذهنية، وأسئلة مع ترجمتها، وشات بوت يجاوب من ملفاتك. ومعها مسار <b>بايثون بالعربي</b>، وخانة <b>المقابلات</b>، وخانة مجتمع <b>أثر</b>.', 'Two tracks: <b>AI KAUST</b> and <b>AI InnovatiCS</b>. A summary for every week, the slides, the Python code, mind maps, questions with translation, and a chatbot that answers from your files. Plus <b>Python in Arabic</b>, an <b>Interviews</b> tab and the <b>Athar</b> community.')}</p>
      <div class="srch"><input id="q" type="search" autocomplete="off" data-ph-ar="ابحثي في المسارين: سلايد، كود، مفهوم…" data-ph-en="Search both tracks: slides, code, concepts…" aria-label="Search"><ul class="sres" id="sres"></ul></div>
      <div class="stats"><div><b>2</b><span>${L('مسار', 'tracks')}</span></div><div><b>${nu}</b><span>${L('أسبوع وموضوع', 'weeks & topics')}</span></div><div><b>${nq}</b><span>${L('سؤال تدريب', 'practice questions')}</span></div></div>
    </div>
    <div class="net">${netSVG()}</div>
  </section>
  <section class="band" id="tracks"><span class="lbl">01 · tracks</span>
    <h2>${L('اختاري المسار', 'Pick a track')}</h2>
    <div class="tracks">${ORDER.map(k => trackCard(TR[k])).join('')}${PYAR ? pyCard() : ''}${interviewCard()}${ATH ? atharCard() : ''}${trnCard()}</div>
    ${calCard()}
  </section>`;
}
function afterHome() {
  setLang(lang());
  const q = $('#q'); let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => {
    const v = q.value.trim(); if (v.length < 2) return $('#sres').innerHTML = '';
    const r = search(v, 'all', 8);
    $('#sres').innerHTML = r.length ? r.map(c => `<li><a href="${c.href}"><b>${TE(c.label)}</b><span class="x">${esc(snippet(c, v))}</span></a></li>`).join('')
      : `<li class="empty">${L('ما لقيت شي بهالكلمة. جربي كلمة ثانية أو بالإنجليزي.', 'Nothing found. Try another word, or English.')}</li>`;
  }, 160); });
}

/* ---------- track page ---------- */
function sectionsOf(tr) {
  const s = [{ k: 'overview', t: { ar: 'نظرة عامة', en: 'Overview' } }];
  if (tr.ihsan) s.push({ k: 'ihsan', t: { ar: 'د. إحسان', en: 'Dr. Ihsan' } });
  s.push({ k: 'weeks', t: tr.id === 'kaust' ? { ar: 'المواضيع', en: 'Topics' } : { ar: 'الأسابيع', en: 'Weeks' } },
    { k: 'maps', t: { ar: 'الخرائط الذهنية', en: 'Mind maps' } }, { k: 'quiz', t: { ar: 'تدرّب', en: 'Practice' } },
    { k: 'fast', t: { ar: 'الحل السريع', en: 'Fast solving' } }, { k: 'sim', t: { ar: 'محاكي الاختبار', en: 'Exam simulator' } },
    { k: 'library', t: { ar: 'المكتبة', en: 'Library' } }, { k: 'ask', t: { ar: 'اسأل', en: 'Ask' } });
  return s;
}
const head = (tr, i, k, title, p, extra = '') => `<span class="lbl">${pad(i)} · ${k}</span><div class="secHead"><div><h2>${title}</h2>${p ? `<p>${p}</p>` : ''}</div>${extra}</div>`;

function renderTrack(tr) {
  const secs = sectionsOf(tr);
  const body = secs.map((s, i) => `<section class="band" id="${tr.id}-${s.k}">${SEC[s.k](tr, i + 1, s)}</section>`).join('');
  return `<section class="band thead">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${esc(tr.name.en)}</span></nav>
    <span class="lbl">track · ${tr.id}</span>
    <h1>${esc(tr.name.en)}</h1>
    <p class="lead">${TE(tr.sub)}${tr.ref ? ` · <a href="${tr.ref}">${L('الموقع الأصلي', 'Original site')}</a>` : ''}</p>
    ${tr.note ? `<div class="${tr.demo ? 'demo' : 'small'}">${tr.demo ? `<b>${L('تجريبي:', 'Demo:')}</b> ` : ''}${TE(tr.note)}</div>` : ''}
  </section>
  <nav class="nav" aria-label="Sections"><div class="in">${secs.map((s, i) => `<a href="#${tr.id}-${s.k}">${pad(i + 1)} ${T(s.t)}</a>`).join('')}</div></nav>
  ${body}`;
}
const SEC = {
  overview(tr, i) {
    if (tr.overviewHtml) return head(tr, i, 'overview', L('الاختبار باختصار', 'The exam at a glance')) + tr.overviewHtml;
    const o = tr.overview;
    return head(tr, i, 'overview', L('المسار باختصار', 'The track at a glance')) +
      `<div class="tiles">${o.tiles.map(t => `<div class="tile"><div class="k">${TE(t.k)}</div><div class="v">${TE(t.v)}</div><p>${TE(t.p)}</p></div>`).join('')}</div>
      <div class="two"><div class="box"><h3><i></i>${L('مؤكد', 'Confirmed')}</h3><ul>${o.confirmed.map(x => `<li>${TE(x)}</li>`).join('')}</ul></div>
      <div class="box q"><h3><i></i>${L('للحين مو معروف', 'Still unknown')}</h3><ul>${o.unknown.map(x => `<li>${TE(x)}</li>`).join('')}</ul></div></div>
      <h3 class="h3s"><span class="n">↳</span>${L(`الأسابيع كلها (${tr.units.length})`, `All weeks (${tr.units.length})`)}</h3>
      <ol class="prio p3">${tr.units.map(u => `<li><b><a href="${unitHash(tr, u)}">${T(unitName(tr, u))}</a></b><span>${TE(u.title)}</span></li>`).join('')}</ol>`;
  },
  ihsan(tr, i) {
    const ih = tr.ihsan, nq = tr.questions.filter(q => q.ihsan).length;
    const types = [...new Set(ih.files.map(f => f.type))];
    const files = ih.files.length ? `<div class="filters" id="${tr.id}-ihf">${['all', ...types].map(t => `<button class="chip" data-ihf="${t}" aria-pressed="${t === 'all'}">${t === 'all' ? L('الكل', 'All') : TE(KINDL[t] || KINDL.other)}</button>`).join('')}</div>
      <ul class="posts" id="${tr.id}-ihlist">${ih.files.map(f => `<li data-type="${esc(f.type)}"><time>${T(sectionLabel(tr, f.unit))}${f.session ? ' · S' + esc(f.session) : ''} · ${TE(KINDL[f.type] || KINDL.other)}</time><p>${f.url ? `<a class="dlf" href="${esc(f.url)}" download><code>${esc(f.name)}</code><span class="dli" aria-hidden="true">⬇</span></a>` : `<code>${esc(f.name)}</code>`}</p></li>`).join('')}</ul>`
      : `<p class="empty">${L('لما ترفعين ملفات القناة والمنصة، أي ملف أو سلايد عليه اسم د. إحسان يطلع هنا تلقائيًا. وتقدرين تحددين ملفاته بالاسم في <code>data/instructors.json</code>.', 'Once the channel and platform files are uploaded, every file or deck with Dr. Ihsan\'s name shows up here. You can also list his files by name in <code>data/instructors.json</code>.')}</p>`;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const cd = t => { const m = t.match(/\d{4}-\d{2}-\d{2}/); if (!m) return ''; const d = Math.round((new Date(m[0] + 'T00:00') - today) / 864e5); return d >= 0 ? `<span class="cd">${L(`باقي ${d} يوم`, `${d} days left`)}</span>` : ''; };
    const posts = ih.posts.length ? `<ul class="posts">${ih.posts.map(p => `<li><time>${esc(p.date)} ${cd(p.text)}</time><p>${esc(p.text)}</p></li>`).join('')}</ul>`
      : `<p class="empty">${L('لما ترفعين تصدير قناة تيليجرام، منشوراته (المواعيد، التسليمات، النصائح) تنجمع هنا، الأحدث أولًا.', 'Once the Telegram channel export is added, his posts (deadlines, submissions, tips) collect here, newest first.')}</p>`;
    const ses = (ih.sessions || []).map(x => { const u = findUnit(tr, String(x.n)), se = u && (u.sessions || []).find(y => y.id === x.id); return se ? sessCard(tr, u, se) : ''; }).join('');
    return head(tr, i, 'dr. ihsan', L('د. إحسان', 'Dr. Ihsan'), L('كل اللي يخص المدرّب في مكان واحد: جلساته، ملفاته، تنبيهاته، وأسئلة على أسلوبه.', 'Everything from the instructor in one place: his sessions, files, alerts, and questions in his style.')) +
      (CALD ? weekCircles(tr, true) : '') +
      (ses ? `<h3 class="h3s"><span class="n">↳</span>${L('جلساته في البرنامج', 'His sessions in the program')}</h3><div class="sessg">${ses}</div>` : '') +
      `<div class="ih"><div class="pf"><div class="av">${esc(ih.initials)}</div><h3>${TE(ih.name)}</h3><p class="small">${L('مدرّب برنامج Build AI', 'Build AI instructor')}</p>
        <dl>${ih.profile.map(f => `<div><dt>${TE(f.k)}</dt><dd>${f.items && f.items.length ? `<ul class="teach">${f.items.map(x => `<li>${TE(x)}</li>`).join('')}</ul>` : f.v ? TE(f.v) : `<span class="tag">${L('يُضاف لاحقًا', 'add later')}</span>`}</dd></div>`).join('')}</dl></div>
      <div class="cols">
        <div class="box"><h3><i></i>${L('ملفاته وسلايداته', 'His files & slides')}</h3>${files}</div>
        <div class="box"><h3><i></i>${L('ملاحظاته وتنبيهاته', 'His notes & alerts')}</h3>
          <div class="pin"><b>${L('وش يركّز عليه د. إحسان', 'What Dr. Ihsan emphasizes')}</b>${ih.emphasis.length ? `<ul>${ih.emphasis.map(p => `<li>${typeof p.text === 'object' ? TE(p.text) : esc(p.text)}</li>`).join('')}</ul>` : `<p class="small" style="margin:4px 0 0">${L('أي منشور له فيه «مهم» أو «الاختبار» يتثبّت هنا.', 'Any post of his that says "important" or "exam" gets pinned here.')}</p>`}</div>${posts}</div>
        <div class="box" style="grid-column:1/-1"><h3><i></i>${L('أسئلة على أسلوبه', 'Practice in his style')}</h3>
          ${nq ? `<p>${L(`${nq} سؤال مبني على ملفاته واختباراته.`, `${nq} questions built from his files and quizzes.`)}</p><button class="go" data-goq="${tr.id}|ihsan">${L('ابدئي التدريب', 'Start practice')}</button>`
            : `<p class="empty">${L('تنبني من سلايداته وأي كويز أو واجب عطاه، وبنفس طريقته في الأسئلة، مع زر الترجمة وحفظ الأخطاء.', 'Built from his slides and any quiz or assignment he gave, in his question style, with translation and saved mistakes.')}</p>`}</div>
      </div></div>`;
  },
  weeks(tr, i, s) {
    return head(tr, i, tr.id === 'kaust' ? 'topics' : 'weeks', T(s.t), tr.id === 'kaust' ? L('كل موضوع فيه ملخص وكروت وخريطة.', 'Each topic has a summary, cards and a map.') : L('كل أسبوع: ملخص، سلايدات، كود، خريطة مفاهيم، وإعلانات.', 'Each week: summary, slides, code, concept map and announcements.')) +
      (tr.id === 'innovatics' && CALD ? weekCircles(tr, false) : `<div class="unitgrid">${tr.units.map(u => `<a class="uc" href="${unitHash(tr, u)}" style="--acc:${u.acc}">
        ${isDone(tr, u) ? `<span class="ok">✓ ${L('خلصت', 'done')}</span>` : ''}
        <h3><span class="n">${u.kind === 'week' ? u.n : u.n}</span>${u.kind === 'week' ? TE(u.title) : TE(u.title)}</h3>
        <p>${T(u.bigIdea)}</p>
        <div class="meta">${u.dates ? `<span class="tag mi">${fmtD(u.dates.from)} – ${fmtD(u.dates.to)}</span>` : ''}${u.sessions ? `<span class="tag">${u.sessions.length} ${L('جلسات', 'sessions')}</span>` : ''}${u.counts ? `<span class="tag">${u.counts.slides} ${L('سلايدات', 'decks')} · ${u.counts.code} ${L('كود', 'code')}</span>` : ''}${u.sessions && u.sessions.some(x => x.ihsan) ? `<span class="tag am">Dr. Ihsan</span>` : ''}${u.slides.length ? `<span class="tag">${u.slides.length} ${L('شريحة', 'slides')}</span>` : ''}${u.code.length ? `<span class="tag mi">${u.code.length} ${L('كود', 'code')}</span>` : ''}${u.posts.length ? `<span class="tag am">${u.posts.length} ${L('إعلان', 'posts')}</span>` : ''}${u.cards ? `<span class="tag">${u.cards.length} ${L('كرت', 'cards')}</span>` : ''}</div>
      </a>`).join('')}</div>`) + (tr.unsorted && tr.unsorted.length ? `<div class="box" style="margin-top:16px"><h3><i></i>${L('ملفات بدون أسبوع', 'Unsorted')}</h3><ul>${tr.unsorted.map(x => `<li>${esc(x.name)} <span class="small">${esc(x.hint)}</span></li>`).join('')}</ul></div>` : '');
  },
  maps(tr, i) {
    return head(tr, i, 'mind maps', L('الخرائط الذهنية', 'Mind maps'), L('مركز وفروع مرقّمة، مبنية من المحتوى نفسه.', 'A center with numbered branches, built from the content itself.')) +
      `<div class="mmtabs" id="${tr.id}-mmtabs"></div><div id="${tr.id}-mm"></div>`;
  },
  quiz(tr, i) {
    return head(tr, i, 'practice', L(`تدرّب: ${tr.questions.length} سؤال MCQ`, `Practice: ${tr.questions.length} MCQs`),
      L('الأسئلة بالإنجليزي مثل الاختبار، وزر «ترجمة» يطلع لك السؤال بالعربي. اختاري جواب ويطلع الشرح، واللي تغلطين فيه ينحفظ في «أخطائي». هذي أسئلة تدريب، مو من الاختبار الرسمي.', 'Questions are in English like the exam; "Translate" shows the Arabic. Pick an answer to see the explanation; wrong answers are saved under "Mistakes". Practice questions, not official exam questions.')) +
      `<div class="filters" id="${tr.id}-qf"></div><div class="filters" id="${tr.id}-ql"></div>
      <div class="qwrap"><div class="qbox" id="${tr.id}-qbox"></div><div class="score" id="${tr.id}-qscore"></div></div>`;
  },
  fast(tr, i) {
    const pace = store.get('sh_pace_' + tr.id, null) || tr.fast.pace.map(p => p.v);
    return head(tr, i, 'speed', L('الحل السريع: دقيقة لكل سؤال', 'Fast solving: one minute per question'), TE(tr.fast.note)) +
      `<div class="pace paced">${tr.fast.pace.map((p, j) => `<div><b contenteditable="true" spellcheck="false" data-pace="${j}" aria-label="${esc(p.en)}">${esc(pace[j] ?? p.v)}</b>${L(esc(p.ar), esc(p.en))}</div>`).join('')}</div>
      <p class="small">${L('تقدرين تعدلين الأرقام فوق بالضغط عليها.', 'Tap the numbers above to edit them.')}</p>
      ${tr.fast.tips.length ? `<div class="fastgrid">${tr.fast.tips.map(t => `<div class="box"><h3>${T(t.h)}</h3><ul>${t.items.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}
      <div class="drill" id="${tr.id}-drill"></div>`;
  },
  sim(tr, i) {
    return head(tr, i, 'exam simulator', L('محاكي الاختبار حسب المستوى', 'Exam simulator by level'), L('أسئلة متنوعة بدون تصحيح أثناء الحل، مثل الاختبار الحقيقي. في الآخر النتيجة لكل قسم ومراجعة الأخطاء مع الشرح.', 'Mixed questions with no feedback while you answer, like the real exam. At the end: a score per section and a review of every wrong answer.')) +
      `<div class="levels">${['e', 'm', 'h'].map(l => { const n = tr.questions.filter(q => q.lvl === l).length; return `<div class="lv" data-l="${l}"><div class="bars"><i></i><i></i><i></i></div><h3>${LVL[l]}</h3><p>${L(`${n} سؤال بهالمستوى`, `${n} questions at this level`)}</p><button class="go" data-sim="${tr.id}|${l}" ${n ? '' : 'disabled'}>${L('ابدئي', 'Start')}</button></div>`; }).join('')}</div>
      <div class="simrun" id="${tr.id}-simrun"></div>`;
  },
  library(tr, i) {
    return head(tr, i, 'library', L('مكتبة المصادر كاملة', 'Full resource library'), `${TE(tr.telegramNote)} ${L('PRIORITY يعني ابدئي فيه.', 'PRIORITY means start here.')}`) +
      `<div class="lib">${tr.library.map(g => `<div class="grp"><h3>${TE(g.h)}</h3><ul>${g.items.map(it => {
        const nm = typeof it.name === 'string' ? `<code>${esc(it.name)}</code>` : TE(it.name);
        const safe = it.url && /^(https:\/\/|content\/|ihsan\/)/.test(it.url);
        return `<li><b>${it.prio ? '<span class="star">PRIORITY</span>' : ''}${safe ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${nm}</a>` : nm}</b>${it.d ? `<small>${TE(it.d)}</small>` : ''}</li>`;
      }).join('')}</ul></div>`).join('')}</div>`;
  },
  ask(tr, i) {
    const st = tr.units.flatMap(u => (u.starters && (u.starters[lang()] || u.starters.en)) || []).slice(0, 6);
    return head(tr, i, 'ask', L('اسألي ملفات المسار', 'Ask this track\'s files'), L('الشات بوت يجاوب من السلايدات والكود والمنشورات بس، ويحط المصدر مع كل جواب.', 'The chatbot answers only from the slides, code and posts, with a source for every answer.')) +
      `<div class="secLinks">${st.map(q => `<button class="chip" data-askq="${esc(q)}" data-scope="${tr.id}">${esc(q)}</button>`).join('')}</div>
      <button class="go" style="margin-top:14px" data-askopen="${tr.id}">${L('افتحي الشات على هذا المسار', 'Open the chat on this track')}</button>`;
  }
};
const LVL = { e: L('مبتدئ', 'Beginner'), m: L('متوسط', 'Intermediate'), h: L('صعب', 'Hard') };
const sectionLabel = (tr, sec) => tr.sections[sec] || { ar: sec, en: sec };

function afterTrack(tr) {
  setLang(lang());
  mmRender(tr); qBuild(tr); qRender(tr); drRender(tr);
  const p = $('#app');
  p.querySelectorAll('[data-pace]').forEach(b => b.addEventListener('input', () => {
    const v = [...p.querySelectorAll('[data-pace]')].map(x => x.textContent.trim()); store.set('sh_pace_' + tr.id, v);
  }));
  p.querySelectorAll('[data-sim]').forEach(b => b.addEventListener('click', () => startSim(tr, b.dataset.sim.split('|')[1])));
  p.querySelectorAll('[data-goq]').forEach(b => b.addEventListener('click', () => goPractice(tr, b.dataset.goq.split('|')[1])));
  p.querySelectorAll('[data-ihf]').forEach(b => b.addEventListener('click', () => {
    p.querySelectorAll('[data-ihf]').forEach(x => x.setAttribute('aria-pressed', x === b));
    p.querySelectorAll(`#${tr.id}-ihlist li`).forEach(li => li.hidden = b.dataset.ihf !== 'all' && li.dataset.type !== b.dataset.ihf);
  }));
  p.querySelectorAll('[data-askq]').forEach(b => b.addEventListener('click', () => openChat(b.dataset.scope, b.dataset.askq)));
  p.querySelectorAll('[data-opensess]').forEach(b => b.addEventListener('click', () => openSession(...b.dataset.opensess.split('|'))));
  p.querySelectorAll('[data-askopen]').forEach(b => b.addEventListener('click', () => openChat(b.dataset.askopen)));
}

/* ---------- mind maps ---------- */
const MMC = ['#3fe0ff', '#5cf0b4', '#ffc65c', '#ff6b81', '#b48cff', '#7fb3ff', '#ff9f5c', '#5ce1c6'];
const mmK = {};
function mmRender(tr) {
  const tabs = $(`#${tr.id}-mmtabs`); if (!tabs) return;
  const k = mmK[tr.id] || tr.maps[0]?.key; mmK[tr.id] = k;
  tabs.innerHTML = tr.maps.map(m => `<button class="chip" data-mm="${m.key}" aria-pressed="${m.key === k}">${TE(m.title)}</button>`).join('');
  tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { mmK[tr.id] = b.dataset.mm; mmRender(tr); }));
  const m = tr.maps.find(x => x.key === k); if (!m) return;
  const center = m.center || m.title;
  $(`#${tr.id}-mm`).innerHTML = `<div class="mmc">${TE(center)}</div><div class="mmg">${m.branches.map((b, i) => `<div class="mmb" style="--c:${MMC[i % MMC.length]}"><h4><span class="n">${pad(i + 1)}</span>${T(b.h)}</h4><ul>${b.items.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
}

/* ---------- practice ---------- */
const QS = {};
const mistakes = tr => store.get(tr.mistakesKey, []);
function qState(tr) { return QS[tr.id] || (QS[tr.id] = { f: 'all', lv: 'all', list: [], i: 0, ans: {}, tr: lang() === 'ar' }); }
function qPool(tr, f, lv) {
  const mis = mistakes(tr);
  return tr.questions.map((q, i) => i).filter(i => {
    const q = tr.questions[i];
    const okF = f === 'all' || (f === 'mis' ? mis.includes(q.id) : f === 'ihsan' ? q.ihsan : q.sec === f);
    return okF && (lv === 'all' || q.lvl === lv);
  });
}
function qBuild(tr) { const s = qState(tr); s.i = 0; s.ans = {}; s.list = shuffle(qPool(tr, s.f, s.lv)); }
function goPractice(tr, f) {
  const s = qState(tr); s.f = f; qBuild(tr); if (cur === 'track-' + tr.id) qRender(tr);
  if (location.hash === '#' + tr.id + '-quiz') document.getElementById(tr.id + '-quiz')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  else location.hash = tr.id + '-quiz';
}
function qRender(tr) {
  const box = $(`#${tr.id}-qbox`); if (!box) return;
  const s = qState(tr), mis = mistakes(tr);
  const fl = ['all', ...Object.keys(tr.sections), 'mis'];
  $(`#${tr.id}-qf`).innerHTML = fl.map(k => {
    const n = k === 'all' ? tr.questions.length : k === 'mis' ? mis.length : tr.questions.filter(q => q.sec === k).length;
    const lb = k === 'all' ? L('الكل', 'All') : k === 'mis' ? L('أخطائي', 'Mistakes') : TE(tr.sections[k]);
    return `<button class="chip" data-f="${k}" aria-pressed="${s.f === k}">${lb}<span class="c">${n}</span></button>`;
  }).join('') + (s.f === 'ihsan' ? `<button class="chip" aria-pressed="true">Dr. Ihsan</button>` : '');
  $(`#${tr.id}-ql`).innerHTML = ['all', 'e', 'm', 'h'].map(l => `<button class="chip" data-lv="${l}" aria-pressed="${s.lv === l}">${l === 'all' ? L('كل المستويات', 'All levels') : LVL[l]}</button>`).join('') +
    `<button class="chip trbtn" data-trt aria-pressed="${s.tr}">${L('ترجمة', 'Translate')}</button>`;
  $$(`#${tr.id}-qf [data-f]`).forEach(b => b.addEventListener('click', () => { s.f = b.dataset.f; qBuild(tr); qRender(tr); }));
  $$(`#${tr.id}-ql [data-lv]`).forEach(b => b.addEventListener('click', () => { s.lv = b.dataset.lv; qBuild(tr); qRender(tr); }));
  $(`#${tr.id}-ql [data-trt]`).addEventListener('click', () => { s.tr = !s.tr; qRender(tr); });
  if (!s.list.length) { box.innerHTML = `<p class="empty">${s.f === 'mis' ? L('ما عندك أخطاء محفوظة. كفو!', 'No saved mistakes. Nice!') : L('ما فيه أسئلة بهالفلتر.', 'No questions for this filter.')}</p>`; qScore(tr); return; }
  const id = s.list[s.i], q = tr.questions[id], picked = s.ans[id];
  const qa = s.tr && q.tq ? `<p class="qar" dir="rtl">${esc(q.tq)}</p>` : '';
  const oa = j => s.tr && q.to && q.to[j] && q.to[j] !== q.o[j] ? `<small class="oar" dir="rtl">${esc(q.to[j])}</small>` : '';
  const isCode = tr.id === 'kaust' && q.sec === 'py';
  box.innerHTML = `<div class="qmeta"><span>${s.i + 1} / ${s.list.length} · ${TE(sectionLabel(tr, q.sec))}</span><span>${LVL[q.lvl] || ''}</span></div>
    <p class="qtext">${esc(q.q)}</p>${qa}${q.c ? `<pre><code>${esc(q.c)}</code></pre>` : ''}
    <div class="opts">${q.o.map((o, j) => `<button class="opt ${picked != null ? (j === q.a ? 'right' : j === picked ? 'wrong' : '') : ''}" data-j="${j}" ${picked != null ? 'disabled' : ''}><span class="k">${'ABCD'[j]}</span><span class="ot">${isCode ? `<code>${esc(o)}</code>` : esc(o)}${oa(j)}</span></button>`).join('')}</div>
    <div class="exp ${picked != null ? 'on' : ''}">${picked != null ? `<b>${picked === q.a ? L('صح ✓', 'Correct ✓') : L('خطأ ✗', 'Not quite ✗')}</b> ${T(q.e)}${q.session ? ` <button class="sl" data-opensess="${tr.id}|${q.sec}|${esc(q.session)}">S${esc(q.session)}${q.slide ? ' · p' + q.slide : ''}</button>` : q.slide ? ` <button class="sl" data-open="${tr.id}|${q.sec}|${q.slide}">${L('شريحة', 'Slide')} ${q.slide}</button>` : ''}` : ''}</div>
    <div class="qnav"><button class="go" data-qn="-1" ${s.i ? '' : 'disabled'}>${L('السابق', 'Previous')}</button><button class="go" data-qn="1" ${s.i < s.list.length - 1 ? '' : 'disabled'}>${L('التالي', 'Next')}</button><button class="go" data-qn="0">${L('خلط من جديد', 'Reshuffle')}</button></div>`;
  box.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
    const j = +b.dataset.j; s.ans[id] = j;
    const m = new Set(mistakes(tr)); j === q.a ? m.delete(q.id) : m.add(q.id); store.set(tr.mistakesKey, [...m]);
    qRender(tr);
  }));
  box.querySelectorAll('[data-qn]').forEach(b => b.addEventListener('click', () => { const d = +b.dataset.qn; if (!d) qBuild(tr); else s.i = Math.max(0, Math.min(s.list.length - 1, s.i + d)); qRender(tr); }));
  box.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openSlide(...b.dataset.open.split('|'))));
  box.querySelectorAll('[data-opensess]').forEach(b => b.addEventListener('click', () => openSession(...b.dataset.opensess.split('|'))));
  qScore(tr);
}
function qScore(tr) {
  const s = qState(tr), e = Object.entries(s.ans), ok = e.filter(([k, v]) => tr.questions[k].a === v).length, pct = e.length ? Math.round(ok / e.length * 100) : 0;
  $(`#${tr.id}-qscore`).innerHTML = `<div class="small">${L('نتيجتك بهالجولة', 'This round')}</div><div class="big">${pct}%</div><div class="bar"><i style="width:${pct}%"></i></div>
    <dl><dt>${L('جاوبتي', 'Answered')}</dt><dd>${e.length} / ${s.list.length}</dd><dt>${L('صح', 'Correct')}</dt><dd>${ok}</dd><dt>${L('أخطائي المحفوظة', 'Saved mistakes')}</dt><dd>${mistakes(tr).length}</dd></dl>
    <p class="small">${L('الأخطاء تنحفظ في جهازك بس.', 'Mistakes are saved on this device only.')}</p>`;
}

/* ---------- one-minute drill ---------- */
const DR = {};
function drRender(tr) {
  const b = $(`#${tr.id}-drill`); if (!b) return;
  const dr = DR[tr.id], F = tr.fast.drill;
  if (!dr) {
    b.innerHTML = `<h3 style="margin-top:0">${L('تدريب الدقيقة الواحدة', 'One-minute drill')}</h3><p>${L(`${F.length} سؤال. لكل سؤال ٦٠ ثانية، وبعدها تشوفين طريقة الحل السريع.`, `${F.length} questions. 60 seconds each, then you see the fast way to solve it.`)}</p><button class="go" data-dr="start" ${F.length ? '' : 'disabled'}>${L('ابدئي', 'Start')}</button>`;
  } else if (dr.i >= dr.list.length) {
    const avg = dr.t.length ? Math.round(dr.t.reduce((a, c) => a + c, 0) / dr.t.length) : 0;
    b.innerHTML = `<h3 style="margin-top:0">${L('خلصتي!', 'Done!')}</h3><div class="res3"><div><b>${dr.ok}/${dr.list.length}</b>${L('صح', 'correct')}</div><div><b>${avg}s</b>${L('متوسط الوقت', 'average time')}</div><div><b>${dr.t.filter(x => x <= 40).length}</b>${L('تحت ٤٠ ثانية', 'under 40 s')}</div></div><button class="go" data-dr="start">${L('من جديد', 'Again')}</button>`;
  } else {
    const q = F[dr.list[dr.i]], a = dr.ans;
    b.innerHTML = `<div class="simtop"><span>${dr.i + 1} / ${dr.list.length} · ${TE(sectionLabel(tr, q.sec))}</span><span class="clock ${dr.left <= 15 ? 'low' : ''}" id="${tr.id}-clk">${dr.left}s</span></div>
      <p class="qtext">${esc(q.q)}</p>${q.tq && lang() === 'ar' ? `<p class="qar" dir="rtl">${esc(q.tq)}</p>` : ''}${q.c ? `<pre><code>${esc(q.c)}</code></pre>` : ''}
      <div class="opts">${q.o.map((o, j) => `<button class="opt ${a != null ? (j === q.a ? 'right' : j === a ? 'wrong' : '') : ''}" data-dj="${j}" ${a != null ? 'disabled' : ''}><span class="k">${'ABCD'[j]}</span><span class="ot">${esc(o)}</span></button>`).join('')}</div>
      <div class="fastm ${a != null ? 'on' : ''}"><b>${L('الحل السريع:', 'Fast way:')}</b> ${T(q.f)}</div>
      <div class="qnav">${a != null ? `<button class="go" data-dr="next">${L('التالي', 'Next')}</button>` : ''}<button class="go" data-dr="stop">${L('إيقاف', 'Stop')}</button></div>`;
  }
  b.querySelectorAll('[data-dr]').forEach(x => x.addEventListener('click', () => {
    const c = x.dataset.dr;
    if (c === 'start') { DR[tr.id] = { list: shuffle(F.map((q, i) => i)), i: 0, ok: 0, t: [], ans: null, left: 60 }; drQ(tr); }
    else if (c === 'next') { DR[tr.id].i++; drQ(tr); }
    else { clearInterval(DR[tr.id]?.timer); DR[tr.id] = null; drRender(tr); }
  }));
  b.querySelectorAll('[data-dj]').forEach(x => x.addEventListener('click', () => drPick(tr, +x.dataset.dj)));
}
function drQ(tr) {
  const dr = DR[tr.id]; clearInterval(dr.timer); dr.ans = null; dr.left = 60; dr.t0 = Date.now();
  if (dr.i < dr.list.length) dr.timer = setInterval(() => {
    dr.left = 60 - Math.floor((Date.now() - dr.t0) / 1000);
    const c = document.getElementById(tr.id + '-clk'); if (c) { c.textContent = Math.max(0, dr.left) + 's'; c.classList.toggle('low', dr.left <= 15); }
    if (dr.left <= 0) drPick(tr, -1);
  }, 250);
  drRender(tr);
}
function drPick(tr, j) {
  const dr = DR[tr.id]; if (!dr || dr.ans != null) return; clearInterval(dr.timer);
  dr.ans = j; dr.t.push(Math.min(60, Math.round((Date.now() - dr.t0) / 1000)));
  if (j === tr.fast.drill[dr.list[dr.i]].a) dr.ok++;
  drRender(tr);
}

/* ---------- exam simulator ---------- */
const SIM = {};
const fmt = ms => { const s = Math.floor(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
function startSim(tr, l) {
  const secs = Object.keys(tr.sections);
  const per = tr.id === 'kaust' ? 5 : Math.max(2, Math.ceil(10 / secs.length));
  const list = secs.flatMap(x => shuffle(tr.questions.map((q, i) => i).filter(i => tr.questions[i].lvl === l && tr.questions[i].sec === x)).slice(0, per));
  if (!list.length) return;
  clearInterval(SIM[tr.id]?.timer);
  const sim = SIM[tr.id] = { l, list: shuffle(list), i: 0, ans: {}, t0: Date.now(), done: false };
  sim.timer = setInterval(() => { const c = document.getElementById(tr.id + '-simclk'); if (c && !sim.done) c.textContent = fmt(Date.now() - sim.t0); }, 1000);
  simRender(tr);
  $(`#${tr.id}-simrun`).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}
function simRender(tr) {
  const r = $(`#${tr.id}-simrun`), sim = SIM[tr.id]; if (!r || !sim) return;
  r.classList.add('on');
  if (sim.done) {
    clearInterval(sim.timer);
    const secs = [...new Set(sim.list.map(i => tr.questions[i].sec))];
    const ok = sim.list.filter(i => sim.ans[i] === tr.questions[i].a).length;
    const wrong = sim.list.filter(i => sim.ans[i] !== tr.questions[i].a);
    r.innerHTML = `<div class="simtop"><span>${LVL[sim.l]}</span><span>${fmt(sim.t1 - sim.t0)}</span></div>
      <div class="big" style="margin-top:10px">${ok} / ${sim.list.length}</div>
      <div class="res3">${secs.map(x => { const ids = sim.list.filter(i => tr.questions[i].sec === x); const k = ids.filter(i => sim.ans[i] === tr.questions[i].a).length; return `<div><b>${k}/${ids.length}</b>${TE(sectionLabel(tr, x))}</div>`; }).join('')}</div>
      <h3>${L('مراجعة الأخطاء', 'Review your mistakes')}</h3>
      <ul class="rev">${wrong.map(i => { const q = tr.questions[i]; return `<li><div class="qq">${esc(q.q)}${q.c ? `<pre><code>${esc(q.c)}</code></pre>` : ''}</div><div class="aa">${L('جوابك:', 'Yours:')} <s>${sim.ans[i] != null ? esc(q.o[sim.ans[i]]) : '—'}</s> · ${L('الصح:', 'Correct:')} <b>${esc(q.o[q.a])}</b></div><div>${T(q.e)}</div></li>`; }).join('') || `<li>${L('ولا غلطة! 🎯', 'No mistakes! 🎯')}</li>`}</ul>
      <div class="qnav"><button class="go" data-sx="again">${L('محاولة جديدة', 'Try again')}</button></div>`;
  } else {
    const id = sim.list[sim.i], q = tr.questions[id];
    r.innerHTML = `<div class="simtop"><span>${sim.i + 1} / ${sim.list.length} · ${LVL[sim.l]}</span><span id="${tr.id}-simclk">${fmt(Date.now() - sim.t0)}</span></div>
      <div class="prog"><i style="width:${sim.i / sim.list.length * 100}%"></i></div>
      <p class="qtext">${esc(q.q)}</p>${q.c ? `<pre><code>${esc(q.c)}</code></pre>` : ''}
      <div class="opts">${q.o.map((o, j) => `<button class="opt" data-sj="${j}" ${sim.ans[id] === j ? 'style="border-color:var(--cy)"' : ''}><span class="k">${'ABCD'[j]}</span><span class="ot">${esc(o)}</span></button>`).join('')}</div>
      <div class="qnav"><button class="go" data-sx="prev" ${sim.i ? '' : 'disabled'}>${L('السابق', 'Previous')}</button><button class="go" data-sx="finish">${L('إنهاء وتصحيح', 'Finish & grade')}</button></div>`;
  }
  r.querySelectorAll('[data-sj]').forEach(b => b.addEventListener('click', () => {
    const id = sim.list[sim.i], j = +b.dataset.sj; sim.ans[id] = j;
    const q = tr.questions[id], m = new Set(mistakes(tr)); if (j !== q.a) { m.add(q.id); store.set(tr.mistakesKey, [...m]); }
    if (sim.i < sim.list.length - 1) sim.i++; else { sim.done = true; sim.t1 = Date.now(); }
    simRender(tr);
  }));
  r.querySelectorAll('[data-sx]').forEach(b => b.addEventListener('click', () => {
    const c = b.dataset.sx;
    if (c === 'prev') sim.i--; else if (c === 'finish') { sim.done = true; sim.t1 = Date.now(); } else return startSim(tr, sim.l);
    simRender(tr);
  }));
}

/* ---------- unit (week / topic) page ---------- */
const UT = {}; // tab state per unit
function unitTabs(u) {
  const t = [{ k: 'sum', t: { ar: 'الملخص', en: 'Summary' } }];
  if (u.slides.length) t.push({ k: 'slides', t: { ar: 'السلايدات', en: 'Slides' } });
  if (u.code.length) t.push({ k: 'code', t: { ar: 'الكود', en: 'Code' } });
  if (u.sessions && u.sessions.length) t.push({ k: 'files', t: { ar: 'الجلسات والملفات', en: 'Sessions & files' } });
  if (u.map) t.push({ k: 'map', t: { ar: 'خريطة المفاهيم', en: 'Concept map' } });
  if (u.posts.length) t.push({ k: 'posts', t: { ar: 'الإعلانات', en: 'Announcements' } });
  return t;
}
function renderUnit(tr, u) {
  const i = tr.units.indexOf(u), prev = tr.units[i - 1], next = tr.units[i + 1];
  const st = UT[tr.id + u.id] || (UT[tr.id + u.id] = { tab: 'sum', slide: 1, file: 0, hl: null });
  const done = doneCount(tr);
  return `<section class="band thead" style="--acc:${u.acc}">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <a href="#${tr.id}">${esc(tr.name.en)}</a> › <span>${T(unitName(tr, u))}</span></nav>
    <span class="lbl">${u.kind === 'week' ? 'week ' + pad(u.n) : 'topic · ' + u.id}</span>
    <h1>${TE(u.title)}</h1>
    ${u.bigIdea && (u.bigIdea.ar || u.bigIdea.en) ? `<p class="lead">${T(u.bigIdea)}</p>` : ''}
    ${tr.demo ? `<div class="demo"><b>${L('تجريبي:', 'Demo:')}</b> ${TE(tr.note)}</div>` : ''}
    <div class="acts"><button class="go ${isDone(tr, u) ? 'on' : ''}" id="udone">${isDone(tr, u) ? L('✓ خلصته', '✓ Done') : L('علّمي إنه خلص', 'Mark as done')}</button>
      ${tr.questions.some(q => q.sec === u.id) ? `<button class="go" id="uprac">${L('تدرّبي على هذا', 'Practice this')}</button>` : ''}
      <button class="go" id="uask">${L('اسألي عنه', 'Ask about it')}</button>
      ${prev ? `<a class="go" href="${unitHash(tr, prev)}">${L('→ السابق', '← Previous')}</a>` : ''}${next ? `<a class="go" href="${unitHash(tr, next)}">${L('التالي ←', 'Next →')}</a>` : ''}</div>
  </section>
  <div class="ribbon"><div class="in">
    <span class="here">${L('أنتِ هنا:', 'You are here:')} <b>${esc(tr.name.en)} · ${T(unitName(tr, u))}</b> (${i + 1}/${tr.units.length})</span>
    <span class="pb" title="${done}/${tr.units.length}"><i style="width:${tr.units.length ? done / tr.units.length * 100 : 0}%"></i></span>
    <span class="small">${done}/${tr.units.length} ${L('خلصت', 'done')}</span>
    <div class="tabs" role="tablist">${unitTabs(u).map(t => `<button class="chip" role="tab" data-tab="${t.k}" aria-pressed="${st.tab === t.k}">${T(t.t)}</button>`).join('')}</div>
  </div></div>
  <section class="band" style="padding-top:20px;--acc:${u.acc}"><div class="tabp" id="tabp"></div></section>`;
}
function afterUnit(tr, u) {
  setLang(lang());
  const st = UT[tr.id + u.id];
  $$('.ribbon [data-tab]').forEach(b => b.addEventListener('click', () => setTab(tr, u, b.dataset.tab)));
  $('#udone').addEventListener('click', () => { toggleDone(tr, u); cur = null; route(); });
  const pr = $('#uprac'); pr && pr.addEventListener('click', () => goPractice(tr, u.id));
  $('#uask').addEventListener('click', () => openChat(tr.id + ':' + u.id));
  tabRender(tr, u, st.tab);
}
function setTab(tr, u, k, opts = {}) {
  const st = UT[tr.id + u.id]; st.tab = k; Object.assign(st, opts);
  $$('.ribbon [data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === k));
  tabRender(tr, u, k);
}
function openSession(trId, unitId, sid) {
  const tr = TR[trId], u = findUnit(tr, unitId); if (!u) return;
  const st = UT[tr.id + u.id] || (UT[tr.id + u.id] = { tab: 'sum', slide: 1, file: 0, hl: null });
  st.tab = 'files'; st.sess = sid;
  const h = unitHash(tr, u);
  if (location.hash === h && cur === h.slice(1)) setTab(tr, u, 'files', { sess: sid }); else location.hash = h;
  closeChat();
}
function openSlide(trId, unitId, n) {
  const tr = TR[trId], u = findUnit(tr, unitId); if (!u || !u.slides.length) return;
  const st = UT[tr.id + u.id] || (UT[tr.id + u.id] = { tab: 'sum', slide: 1, file: 0, hl: null });
  st.tab = 'slides'; st.slide = +n || 1;
  const h = unitHash(tr, u);
  if (location.hash === h && cur === h.slice(1)) setTab(tr, u, 'slides', { slide: st.slide }); else location.hash = h;
  closeChat();
}
function tabRender(tr, u, k) {
  const p = $('#tabp'), st = UT[tr.id + u.id];
  langHooks.length = 0;
  if (k === 'sum') { p.innerHTML = u.kind === 'topic' ? sumTopic(tr, u) : sumWeek(tr, u); }
  if (k === 'slides') { p.innerHTML = slidesView(tr, u); slidesWire(tr, u); }
  if (k === 'code') { p.innerHTML = codeView(tr, u); codeWire(tr, u); }
  if (k === 'map') { p.innerHTML = `<div class="cm"><div class="cv2" id="cmv"><div class="zm"><button data-z="1.25" aria-label="Zoom in">+</button><button data-z="0.8" aria-label="Zoom out">−</button><button data-z="0" aria-label="Reset">⟲</button></div></div><aside class="info" id="cmi"></aside></div><div class="qnav"><button class="btn" id="cmpng">${L('تنزيل PNG', 'Download PNG')}</button></div>`; cmap(tr, u); }
  if (k === 'files') { p.innerHTML = filesView(tr, u); const f = st.sess && document.getElementById('sess-' + st.sess); if (f) { f.classList.add('flash'); f.scrollIntoView({ block: 'start' }); } st.sess = null; }
  if (k === 'posts') p.innerHTML = `<ul class="posts">${u.posts.map(x => `<li><time>${esc(x.date)}${x.ihsan ? ' · Dr. Ihsan' : ''}</time><p>${esc(x.text)}</p></li>`).join('')}</ul>`;
  p.querySelectorAll('[data-sl]').forEach(b => b.addEventListener('click', () => setTab(tr, u, 'slides', { slide: +b.dataset.sl })));
  p.querySelectorAll('[data-sess]').forEach(b => b.addEventListener('click', () => setTab(tr, u, 'files', { sess: b.dataset.sess })));
  p.querySelectorAll('[data-file]').forEach(b => b.addEventListener('click', () => setTab(tr, u, 'code', { file: +b.dataset.file, hl: b.dataset.hl || null })));
}
const slideBtn = (n, has) => n && has ? `<button class="sl" data-sl="${n}">${L('شريحة', 'Slide')} ${n}</button>` : '';
const sessTag = x => x === 'labs' ? L('اللاب', 'Lab') : x === 'week' ? L('ملفات الأسبوع', 'Week files') : 'S' + esc(x);
const srcChip = (it, u) => u.slides.length ? slideBtn(it.slide, true) : it.session ? `<button class="sl" data-sess="${esc(it.session)}"${it.deck ? ` title="${esc(it.deck)}"` : ''}>${sessTag(it.session)}${it.slide ? ' · p' + esc(it.slide) : ''}</button>` : '';
const fmtD = d => { if (!d) return ''; const x = new Date(d + 'T00:00'); return x.toLocaleDateString(lang() === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
const KINDL = { slides: { ar: 'سلايدات', en: 'Slides' }, code: { ar: 'كود', en: 'Code' }, data: { ar: 'داتا', en: 'Data' }, doc: { ar: 'مستند', en: 'Doc' }, report: { ar: 'تقرير', en: 'Report' }, tableau: { ar: 'Tableau', en: 'Tableau' }, image: { ar: 'صورة', en: 'Image' }, other: { ar: 'ملف', en: 'File' } };
const dlBar = u => `<div class="dlbar"><div><b>${L('ملفات هالأسبوع متاحة للتحميل', 'This week\'s files are available to download')}</b><p class="small">${TE(u.download.label)}</p></div><a class="go" href="${esc(u.download.url)}" download>${L('تحميل الكل', 'Download all')} <span class="small"><bdi dir="ltr">zip · ${esc(u.download.size)}</bdi></span></a></div>`;
function figsView(u) {
  if (!u.figures || !u.figures.length) return '';
  return `<h3 class="h3s" id="figs"><span class="n">↳</span>${L('الصور والشرح', 'Figures explained')}</h3>
    <div class="figs">${u.figures.map((f, i) => `<figure class="fig" id="fig-${i + 1}"><a class="fimg" href="${esc(f.orig || f.src)}" target="_blank" rel="noopener"><img src="${esc(f.src)}" alt="${esc(f.title.en)}" loading="lazy"></a>
      <figcaption><div class="fh"><span class="sid">S${esc(f.session)}</span><h4>${TE(f.title)}</h4></div><p>${TE(f.text)}</p>${f.read && f.read.length ? `<b class="rh">${L('كيف تقرئينها', 'How to read it')}</b><ul>${f.read.map(x => `<li>${TE(x)}</li>`).join('')}</ul>` : ''}
      <div class="ft"><button class="sl" data-sess="${esc(f.session)}">${L('ملفات الجلسة', 'Session files')}</button><a class="sl" href="${esc(f.orig || f.src)}" download>${L('تحميل الصورة الأصلية', 'Download original')}</a></div></figcaption></figure>`).join('')}</div>`;
}
function fileRows(fs) {
  return `<ul class="flist">${fs.map(f => `<li class="k-${esc(f.kind)}"><span class="tag">${TE(KINDL[f.kind] || KINDL.other)}</span>${f.url ? `<a class="dlf" href="${esc(f.url)}" download title="${lang() === 'ar' ? 'تحميل' : 'Download'}"><code>${esc(f.name)}</code><span class="dli" aria-hidden="true">⬇</span></a>` : `<code>${esc(f.name)}</code>`}<span class="small">${f.pages ? `${f.pages} ${L('صفحة', 'pages')} · ` : ''}<bdi dir="ltr">${esc(f.size)}</bdi>${f.student ? ' · ' + L('عرض مجموعة طلاب', 'student group deck') : ''}</span></li>`).join('')}</ul>`;
}
function filesView(tr, u) {
  return `${u.download ? dlBar(u) : `<p class="small">${L(`الملفات الأصلية عندك في مجلد الأسبوع ${u.n} المضغوط، وما انرفعت على الموقع. هنا أسماؤها مرتبة حسب الجلسات.`, `The original files are in your week ${u.n} zip folder and aren't published here. This lists them by session.`)}</p>`}
    ${u.sessions.map(se => `<section class="sess" id="sess-${esc(se.id)}"><div class="sh"><span class="sid">S${esc(se.id)}</span><div><h3>${TE(se.title)}</h3><p class="small">${se.date ? fmtD(se.date) + ' · ' : ''}${esc(se.who || '')}${se.mode ? ' · ' + esc(se.mode) : ''}${se.ihsan ? ` <a class="tag am" href="#innovatics-ihsan">Dr. Ihsan</a>` : ''}</p></div></div>
      ${se.summary ? `<p><a class="sl" href="${sessHash(tr, u, se.id)}">${L('ادخلي الجلسة ←', 'Open session →')}</a>${se.download ? ` <a class="sl" href="${esc(se.download.url)}" download>⬇ ${L('تحميل ملفات الجلسة', 'Download session files')} <bdi dir="ltr">zip · ${esc(se.download.size)}</bdi></a>` : ''}</p>` : ''}${se.files.length ? fileRows(se.files) : `<p class="small">${L('ما فيه ملفات لهالجلسة.', 'No files for this session.')}</p>`}</section>`).join('')}
    ${(u.extras || []).map(g => `<section class="sess" id="sess-${esc(g.key)}"><div class="sh"><span class="sid">+</span><div><h3>${TE(g.h)}</h3></div></div>${fileRows(g.files)}</section>`).join('')}`;
}
const TYP = { definition: { ar: 'تعريف', en: 'Definition' }, formula: { ar: 'قانون', en: 'Formula' }, code: { ar: 'كود', en: 'Code' }, watch: { ar: 'انتبهي', en: 'Watch out' }, tip: { ar: 'نصيحة', en: 'Tip' } };
function crossRefs(tr, u, c) {
  const out = [], name = (c.name.en || '').replace(/\(.*?\)|:.*$/g, '').trim().toLowerCase();
  ORDER.forEach(k => TR[k].units.forEach(v => {
    if (v === u) return;
    const ids = v.concepts.map(x => x.id).concat(v.tags || []);
    const txt = v.kind === 'topic' ? JSON.stringify(v.cards.map(cd => [cd.t.en, cd.p.map(x => x.en)])).toLowerCase() : '';
    if (ids.includes(c.id) || (name.length >= 6 && txt.includes(name))) out.push(`<a href="${unitHash(TR[k], v)}">${esc(TR[k].name.en.replace('AI ', ''))} · ${T(unitName(TR[k], v))}</a>`);
  }));
  return out.length ? `<span class="also">${L('موجود كمان في:', 'Also in:')} ${out.join('، ')}</span>` : '';
}
function codeLines(file, from, to) {
  if (!file) return '';
  if (file.kind === 'ipynb') return '';
  const lines = file.content.split('\n');
  return `<div class="code">${lines.slice(from - 1, to).map((l, i) => `<span class="ln hl" data-n="${from + i}">${esc(l)}</span>`).join('')}</div>`;
}
function icHtml(u) {
  return u.inCode.map(x => {
    const fi = u.code.findIndex(f => f.name === x.file), f = u.code[fi], c = u.concepts.find(y => y.id === x.concept);
    if (x.snippet) return `<div class="snip"><div class="hd"><b>${c ? TE(c.name) : esc(x.concept)}</b><span class="btn" title="${L('اسم النوتبوك في ملفات الأسبوع', 'Notebook name in the week files')}"><code>${esc(x.file)}</code>${x.session ? ' · ' + sessTag(x.session) : ''}</span></div><p>${TE(x.text)}</p><div class="code">${hlLines(x.snippet).map((l, i) => `<span class="ln" data-n="${i + 1}">${l}</span>`).join('')}</div><p class="small">${L('مثال قصير مكتوب للتوضيح.', 'A short example written for illustration.')}</p></div>`;
    const body = f && f.kind === 'ipynb' && x.cell ? `<div class="code">${(f.cells[x.cell - 1]?.source || '').split('\n').map((l, i) => `<span class="ln hl" data-n="${i + 1}">${esc(l)}</span>`).join('')}</div>` : codeLines(f, x.lines?.[0], x.lines?.[1]);
    if (fi < 0) return '';
    return `<div class="snip"><div class="hd"><b>${c ? TE(c.name) : esc(x.concept)}</b><button class="btn" data-file="${fi}" data-hl="${x.lines ? x.lines.join('-') : x.cell ? 'c' + x.cell : ''}"><code>${esc(x.file)}</code> ${x.lines ? `· L${x.lines[0]}${x.lines[1] !== x.lines[0] ? '–' + x.lines[1] : ''}` : x.cell ? `· cell ${x.cell}` : ''}</button></div><p>${TE(x.text)}</p>${body}</div>`;
  }).join('');
}
function sumWeek(tr, u) {
  const has = u.slides.length > 0;
  if (!u.ready) return `<p class="empty">${L('ملخص هذا الأسبوع ينكتب من السلايدات بعد ما تنرفع.', 'This week\'s summary is written from the slides once they are uploaded.')}</p>`;
  const sess = (u.sessions || []).filter(se => se.summary);
  const ic = icHtml(u);
  return `<div class="bigi"><span class="lbl">1 · the big idea</span>${TE(u.bigIdea)}</div>${u.download ? dlBar(u) : ''}
    ${sess.length ? `<h3 class="h3s"><span class="n">↳</span>${L('جلسات الأسبوع', 'This week\'s sessions')}</h3>
    <div class="sessg">${sess.map(se => sessCard(tr, u, se)).join('')}</div>` : ''}
    ${figsView(u)}
    <h3 class="h3s"><span class="n">2</span>${L('المفاهيم الأساسية', 'Key concepts')}</h3>
    <div class="ccs">${u.concepts.map(c => `<article class="cc" data-t="${c.type}"><span class="ty">${TE(TYP[c.type])}</span><h4>${TE(c.name)}</h4>${c.formula ? `<div class="fx">${esc(c.formula)}</div>` : ''}<p>${TE(c.text)}</p><div class="ft">${srcChip(c, u)}${crossRefs(tr, u, c)}</div></article>`).join('')}</div>
    ${ic ? `<h3 class="h3s"><span class="n">3</span>${L('في الكود', 'In code')}</h3>${ic}` : ''}
    <h3 class="h3s"><span class="n">4</span>${L('أخطاء شائعة', 'Common mistakes')}</h3>
    <ul class="mis">${u.mistakes.map(m => `<li><span>${TE(m.text)}</span>${srcChip(m, u)}</li>`).join('')}</ul>
    <h3 class="h3s"><span class="n">5</span>${L('اختبري نفسك', 'Test yourself')}</h3>
    <div class="tq">${u.quiz.map((q, i) => `<details><summary>${i + 1}. ${TE(q.q)}</summary><div class="an"><span>${TE(q.a)}</span>${srcChip(q, u)}</div></details>`).join('')}</div>`;
}
function sumTopic(tr, u) {
  return `${u.sum ? `<div class="sum" style="--acc:${u.acc}"><h3>${TE(u.sum.title)}</h3><dl>${u.sum.rows.map(r => `<div class="r"><dt>${T(r.h)}</dt><dd>${T(r.b)}</dd></div>`).join('')}</dl></div>` : ''}
    <div class="topics" style="--acc:${u.acc}">${u.cards.map((c, i) => `<article class="tc"><h3><span class="n">${i + 1}</span>${T(c.t)}</h3><ul>${c.p.map(x => `<li>${T(x)}</li>`).join('')}</ul>${c.tr ? `<div class="trap"><b>${L('فخ:', 'Trap:')}</b> ${T(c.tr)}</div>` : ''}${c.s && c.s.length ? `<div class="src"><span class="t">${L('المصادر', 'Sources')}</span><ul>${c.s.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}</article>`).join('')}</div>
    ${tr.questions.some(q => q.sec === u.id) ? `<div class="qnav" style="margin-top:20px"><button class="go" id="tprac">${L('تدرّبي على هذا الموضوع', 'Practice this topic')}</button></div>` : ''}`;
}

/* slides */
function slidesView(tr, u) {
  const st = UT[tr.id + u.id], n = Math.min(Math.max(1, st.slide || 1), u.slides.length), s = u.slides[n - 1];
  return `<div class="sv" id="sv"><div class="stage"><img id="svimg" src="${esc(s.img)}" alt="${esc(s.deck)} · ${n}"></div>
    <div class="ctl"><div class="grp2"><button class="btn" data-sv="-1" aria-label="Previous slide">${L('→', '←')}</button><span class="cnt" id="svcnt">${n} / ${u.slides.length}</span><button class="btn" data-sv="1" aria-label="Next slide">${L('←', '→')}</button></div>
    <div class="grp2"><button class="btn" id="svtx">${L('نص الشريحة', 'Slide text')}</button><button class="btn" id="svfs">${L('ملء الشاشة', 'Fullscreen')}</button>${(u.decks || []).map(d => d.pdf ? `<a class="btn" href="${esc(d.pdf)}" download>${L('تنزيل PDF', 'Download PDF')}</a>` : '').join('')}</div></div>
    <p class="stxt" id="svt"></p>
    <div class="thumbs" id="svth">${u.slides.map((x, i) => `<button data-to="${i + 1}" aria-current="${i + 1 === n}" aria-label="${i + 1}"><img loading="lazy" src="${esc(x.img)}" alt=""></button>`).join('')}</div></div>`;
}
function slidesWire(tr, u) {
  const st = UT[tr.id + u.id];
  const go = n => {
    n = Math.min(Math.max(1, n), u.slides.length); st.slide = n; const s = u.slides[n - 1];
    $('#svimg').src = s.img; $('#svcnt').textContent = `${n} / ${u.slides.length}`; $('#svt').textContent = s.text;
    $$('#svth button').forEach(b => b.setAttribute('aria-current', +b.dataset.to === n));
    const tb = $(`#svth button[data-to="${n}"]`); tb && tb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  go(st.slide || 1);
  $$('[data-sv]').forEach(b => b.addEventListener('click', () => go(st.slide + (+b.dataset.sv))));
  $$('#svth button').forEach(b => b.addEventListener('click', () => go(+b.dataset.to)));
  $('#svtx').addEventListener('click', () => $('#svt').classList.toggle('on'));
  $('#svfs').addEventListener('click', () => { const e = $('#sv'); (document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen?.())?.catch?.(() => {}); });
  KEY = e => { if (!$('#sv') || /input|textarea/i.test(e.target.tagName)) return; const rtl = lang() === 'ar'; if (e.key === 'ArrowRight') go(st.slide + (rtl ? -1 : 1)); if (e.key === 'ArrowLeft') go(st.slide + (rtl ? 1 : -1)); };
}
let KEY = null; addEventListener('keydown', e => KEY && KEY(e));

/* code */
function hlLines(code) {
  let html = esc(code);
  if (window.hljs) { try { html = hljs.highlight(code, { language: 'python' }).value; } catch (e) {} }
  const out = [], open = [];
  html.split('\n').forEach(line => {
    let s = open.join('') + line;
    (line.match(/<span[^>]*>|<\/span>/g) || []).forEach(t => t === '</span>' ? open.pop() : open.push(t));
    out.push(s + '</span>'.repeat(open.length));
  });
  return out;
}
function codeView(tr, u) {
  const st = UT[tr.id + u.id], fi = Math.min(st.file || 0, u.code.length - 1), f = u.code[fi];
  const [a, b] = (st.hl && !String(st.hl).startsWith('c') ? st.hl.split('-').map(Number) : [0, -1]);
  const cellHl = st.hl && String(st.hl).startsWith('c') ? +st.hl.slice(1) : 0;
  let body;
  if (f.kind === 'ipynb') {
    body = f.cells.map((c, ci) => c.type === 'markdown'
      ? `<div class="cell"><div class="md">${esc(c.source).split('\n').map(l => /^#+\s/.test(l) ? `<h3>${l.replace(/^#+\s/, '')}</h3>` : l ? `<p>${l}</p>` : '').join('')}</div></div>`
      : `<div class="cell"><span class="small">In [${ci + 1}]</span><div class="code">${hlLines(c.source).map((l, i) => `<span class="ln ${cellHl === ci + 1 ? 'hl' : ''}" data-n="${i + 1}">${l}</span>`).join('')}</div>${c.outputs.map(o => `<div class="out">${esc(o)}</div>`).join('')}</div>`).join('');
  } else {
    body = `<div class="code" id="cbody">${hlLines(f.content).map((l, i) => `<span class="ln ${i + 1 >= a && i + 1 <= b ? 'hl' : ''}" data-n="${i + 1}">${l}</span>`).join('')}</div>`;
  }
  return `<div class="cv"><div class="files">${u.code.map((c, i) => `<button class="chip" data-cf="${i}" aria-pressed="${i === fi}"><code>${esc(c.name)}</code></button>`).join('')}</div>
    <div class="bar2"><b>${esc(f.name)}</b><div class="grp2" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="ccopy">${L('نسخ', 'Copy')}</button><a class="btn" href="${esc(f.path)}" download>${L('تنزيل الملف', 'Download file')}</a><button class="btn" id="czip">${L('تنزيل الأسبوع .zip', 'Download week .zip')}</button></div></div>
    ${body}</div>`;
}
function codeWire(tr, u) {
  const st = UT[tr.id + u.id], f = u.code[Math.min(st.file || 0, u.code.length - 1)];
  $$('[data-cf]').forEach(b => b.addEventListener('click', () => setTab(tr, u, 'code', { file: +b.dataset.cf, hl: null })));
  $('#ccopy').addEventListener('click', async e => {
    const txt = f.kind === 'ipynb' ? f.cells.filter(c => c.type === 'code').map(c => c.source).join('\n\n') : f.content;
    try { await navigator.clipboard.writeText(txt); e.target.textContent = lang() === 'ar' ? 'تم النسخ ✓' : 'Copied ✓'; } catch (err) { e.target.textContent = '✗'; }
  });
  $('#czip').addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
      const z = new JSZip();
      for (const c of u.code) z.file(c.name, await (await fetch(c.path)).blob());
      const blob = await z.generateAsync({ type: 'blob' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${tr.id}-${u.kind === 'week' ? 'week-' + pad(u.n) : u.id}.zip`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (err) { btn.textContent = '✗'; }
    btn.disabled = false;
  });
  const h = $('#tabp .ln.hl'); h && h.scrollIntoView({ block: 'center' });
}
const loadScript = src => new Promise((res, rej) => { if ([...document.scripts].some(s => s.src === src)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });


/* ---------- sessions: compact cards + a page per session ---------- */
const sessHash = (tr, u, sid) => `${unitHash(tr, u)}-s${sid}`;
function sessCard(tr, u, se) {
  const nc = (u.concepts || []).filter(c => c.session === se.id).length, ng = (u.figures || []).filter(f => f.session === se.id).length, nf = (se.files || []).length;
  const meta = [se.date ? fmtD(se.date) : '', se.who && !se.ihsan ? esc(se.who) : ''].filter(Boolean).join(' · ');
  return `<a class="sc scl" href="${sessHash(tr, u, se.id)}"><div class="sh"><span class="sid">S${esc(se.id)}</span><div><h4>${TE(se.title)}</h4><span class="small">${meta}</span>${se.ihsan ? ' <span class="tag am">Dr. Ihsan</span>' : ''}</div></div>
    <div class="scm">${nc ? `<span>${L('مفاهيم', 'concepts')} ${nc}</span>` : ''}${ng ? `<span>${L('صور مشروحة', 'figures')} ${ng}</span>` : ''}${nf ? `<span>${L('ملفات', 'files')} ${nf}</span>` : ''}${se.download ? `<span class="dlok">⬇ ${L('للتحميل', 'downloadable')}</span>` : ''}</div>
    <span class="enter">${L('ادخلي الجلسة ←', 'Open session →')}</span></a>`;
}
const shortL = o => { const f = t => { if (!t) return t; const c = t.search(/[:：]/); if (c > 3 && c < 44) return t.slice(0, c); return t.split(/\s+/).slice(0, 4).join(' '); }; return { ar: f(o.ar || o.en), en: f(o.en || o.ar) }; };
function sessMap(u, se) {
  const br = [], on = x => x.session === se.id;
  const cs = (u.concepts || []).filter(on);
  if (cs.length) br.push({ id: 'c', label: { ar: 'المفاهيم', en: 'Concepts' }, def: { ar: 'مفاهيم هذه الجلسة. اضغطي على أي مفهوم لتقرئي تعريفه.', en: 'This session\'s concepts. Tap one to read its definition.' }, children: cs.map((c, i) => ({ id: 'c' + i, label: c.name, def: c.text })) });
  ((u.map && u.map.branches) || []).forEach((b, bi) => {
    const ch = (b.children || []).filter(on);
    if (ch.length || on(b)) br.push({ id: 'm' + bi, label: b.label, def: b.def, children: ch.map((c, i) => ({ id: `m${bi}-${i}`, label: c.label, def: c.def })) });
  });
  if ((se.points || []).length) br.push({ id: 'p', label: { ar: 'أفكار الجلسة', en: 'Key ideas' }, def: se.summary, children: se.points.slice(0, 5).map((p, i) => ({ id: 'p' + i, label: shortL(p), def: p })) });
  const ms = (u.mistakes || []).filter(on);
  if (ms.length) br.push({ id: 'x', label: { ar: 'انتبهي', en: 'Watch out' }, def: { ar: 'أخطاء شائعة في هذه الجلسة.', en: 'Common mistakes in this session.' }, children: ms.map((m, i) => ({ id: 'x' + i, label: shortL(m.text), def: m.text })) });
  if (se.hw) br.push({ id: 'h', label: { ar: 'الواجب', en: 'Homework' }, def: se.hw, children: [] });
  return { root: se.title, branches: br };
}
function smmView(mm) {
  if (!mm.branches.length) return `<p class="small">${L('ما فيه محتوى كافٍ لخريطة هالجلسة.', 'Not enough content for a map of this session.')}</p>`;
  return `<div class="smm"><div class="smm-root">${TE(mm.root)}</div><div class="smm-brs">${mm.branches.map((b, i) => `<div class="smm-b" style="--c:${MMC[(i + 1) % MMC.length]}"><button class="smm-h" data-k="${i}">${TE(b.label)}</button>${b.children.length ? `<ul>${b.children.map((c, j) => `<li><button data-k="${i}-${j}">${TE(c.label)}</button></li>`).join('')}</ul>` : ''}</div>`).join('')}</div>
    <div class="smm-info" id="smmi" aria-live="polite"><p class="small">${L('اضغطي على أي فكرة أو فرع عشان يطلع شرحه هنا.', 'Tap any idea or branch to see its explanation here.')}</p></div></div>`;
}
function renderSession(tr, u, se) {
  const ss = (u.sessions || []).filter(x => x.summary || (x.files || []).length), i = ss.indexOf(se), prev = ss[i - 1], next = ss[i + 1];
  const on = x => x.session === se.id, v = { ...u, concepts: u.concepts.filter(on), inCode: u.inCode.filter(on), mistakes: u.mistakes.filter(on), quiz: u.quiz.filter(on), figures: (u.figures || []).filter(on) };
  const meta = [se.date ? fmtD(se.date) : '', se.who ? esc(se.who) : '', se.mode ? esc(se.mode) : ''].filter(Boolean).join(' · ');
  const ic = icHtml(v), nq = tr.questions.filter(q => q.sec === u.id && q.session === se.id).length;
  let n = 0; const H = (ar, en, id = '') => `<h3 class="h3s"${id ? ` id="${id}"` : ''}><span class="n">${++n}</span>${L(ar, en)}</h3>`;
  return `<section class="band thead" style="--acc:${u.acc}">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <a href="#${tr.id}">${esc(tr.name.en)}</a> › <a href="${unitHash(tr, u)}">${T(unitName(tr, u))}</a> › <span>S${esc(se.id)}</span></nav>
    <span class="lbl">session ${esc(se.id)} · week ${pad(u.n)}</span>
    <h1>${TE(se.title)}</h1>
    <p class="small smeta">${meta}${se.ihsan ? ' <a class="tag am" href="#innovatics-ihsan">Dr. Ihsan</a>' : ''}</p>
    <div class="acts"><a class="go" href="${unitHash(tr, u)}">${L('↩ رجوع للأسبوع', '↩ Back to the week')}</a>
      ${se.download ? `<a class="go on" href="${esc(se.download.url)}" download>⬇ ${L('تحميل ملفات الجلسة', 'Download session files')} <span class="small"><bdi dir="ltr">zip · ${esc(se.download.size)}</bdi></span></a>` : ''}
      <button class="go" id="sask">${L('اسألي عنها', 'Ask about it')}</button>
      ${prev ? `<a class="go" href="${sessHash(tr, u, prev.id)}">${L('→ الجلسة السابقة', '← Previous session')}</a>` : ''}${next ? `<a class="go" href="${sessHash(tr, u, next.id)}">${L('الجلسة التالية ←', 'Next session →')}</a>` : ''}</div>
  </section>
  <section class="band" style="padding-top:20px;--acc:${u.acc}"><div class="sesp">
    ${se.summary ? `<div class="bigi"><span class="lbl">${L('ملخص الجلسة', 'session summary')}</span>${TE(se.summary)}</div>` : ''}
    ${(se.points || []).length ? H('أهم النقاط', 'Key points') + `<ul class="spts">${se.points.map(p => `<li>${TE(p)}</li>`).join('')}</ul>` : ''}
    ${se.hw ? `<p class="hw shw"><b>${L('🏠 الواجب', '🏠 Homework')}</b> ${TE(se.hw)}</p>` : ''}
    ${H('خريطة الفهم الذهنية', 'Mind map')}
    ${smmView(sessMap(u, se))}
    ${figsView(v)}
    ${v.concepts.length ? H('المفاهيم', 'Concepts') + `<div class="ccs">${v.concepts.map(c => `<article class="cc" data-t="${c.type}"><span class="ty">${TE(TYP[c.type])}</span><h4>${TE(c.name)}</h4>${c.formula ? `<div class="fx">${esc(c.formula)}</div>` : ''}<p>${TE(c.text)}</p></article>`).join('')}</div>` : ''}
    ${ic ? H('في الكود', 'In code') + ic : ''}
    ${v.mistakes.length ? H('أخطاء شائعة', 'Common mistakes') + `<ul class="mis">${v.mistakes.map(m => `<li><span>${TE(m.text)}</span></li>`).join('')}</ul>` : ''}
    ${v.quiz.length ? H('اختبري نفسك', 'Test yourself') + `<div class="tq">${v.quiz.map((q, k) => `<details><summary>${k + 1}. ${TE(q.q)}</summary><div class="an"><span>${TE(q.a)}</span></div></details>`).join('')}</div>` : ''}
    ${H('ملفات الجلسة', 'Session files', 'sfiles')}
    ${se.download ? `<div class="dlbar"><div><b>${L('ملفات هالجلسة متاحة للتحميل', 'This session\'s files are available to download')}</b><p class="small">${TE(se.download.label)}</p></div><a class="go" href="${esc(se.download.url)}" download>${L('تحميل الكل', 'Download all')} <span class="small"><bdi dir="ltr">zip · ${esc(se.download.size)}</bdi></span></a></div>` : ''}
    ${(se.files || []).length ? fileRows(se.files) : `<p class="small">${L('ما فيه ملفات لهالجلسة.', 'No files for this session.')}</p>`}
    <div class="qnav" style="margin-top:18px">${nq ? `<button class="go" id="sprac">${L(`تدرّبي (${nq} سؤال من هالجلسة ضمن أسئلة الأسبوع)`, `Practice (${nq} questions from this session in the week set)`)}</button>` : ''}<a class="go" href="${unitHash(tr, u)}">${L('↩ رجوع للأسبوع', '↩ Back to the week')}</a></div>
  </div></section>`;
}
function afterSession(tr, u, se) {
  setLang(lang());
  const mm = sessMap(u, se), info = $('#smmi');
  $$('.smm [data-k]').forEach(b => b.addEventListener('click', () => {
    const [i, j] = b.dataset.k.split('-').map(Number), br = mm.branches[i], n = j >= 0 ? br.children[j] : br;
    $$('.smm [data-k]').forEach(x => x.classList.toggle('on', x === b));
    info.innerHTML = `<h4>${TE(n.label)}</h4>${n.def ? `<p>${TE(n.def)}</p>` : ''}${j >= 0 ? `<p class="small">${L('من فرع:', 'Branch:')} ${TE(br.label)}</p>` : ''}`;
  }));
  $$('.sesp [data-sess]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.sess; if (t === se.id) $('#sfiles').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); else if ((u.sessions || []).some(x => x.id === t)) location.hash = sessHash(tr, u, t); }));
  $('#sask').addEventListener('click', () => openChat(tr.id + ':' + u.id));
  const pr = $('#sprac'); pr && pr.addEventListener('click', () => goPractice(tr, u.id));
}

/* ---------- week circles 1–40 (whole program plan) ---------- */
function weekCircles(tr, ihsanOnly) {
  const ws = [...new Set(CALD.sessions.map(r => r.w).filter(Boolean))].sort((a, b) => a - b);
  const t = todayK();
  const curW = (CALD.sessions.find(r => r.d >= t) || {}).w;
  const topic = w => { const rs = CALD.sessions.filter(r => r.w === w); if (rs.some(isExamR)) return { ar: 'اختبارات', en: 'Exams' }; const x = (rs[0] || {}).t || ''; return { ar: x, en: x }; };
  const cells = ws.map(w => {
    const u = tr.units.find(x => x.kind === 'week' && x.n === w && x.ready);
    const ihs = u ? (u.sessions || []).filter(x => x.ihsan) : [];
    const active = ihsanOnly ? ihs.length > 0 : !!u;
    const lab = active && u ? (ihsanOnly && ihs.length === 1 ? ihs[0].title : u.title) : topic(w);
    const href = !active ? '' : ihsanOnly && ihs.length === 1 ? sessHash(tr, u, ihs[0].id) : unitHash(tr, u);
    const cls = `wc${active ? ' on' : ''}${w === curW ? ' now' : ''}${u && isDone(tr, u) ? ' done' : ''}`;
    const inner = `<span class="ring"><b>${w}</b></span><span class="wt">${active ? TE(lab) : T(lab)}</span>${w === curW ? `<span class="wnow">${L('الأسبوع الحالي', 'this week')}</span>` : ''}`;
    return active ? `<a class="${cls}" href="${href}" style="--acc:${u.acc}" title="${esc(lab.en || '')}">${inner}</a>` : `<div class="${cls}" title="${esc((lab.en || '').slice(0, 80))}">${inner}</div>`;
  }).join('');
  const n = ihsanOnly ? tr.units.filter(u => u.ready && (u.sessions || []).some(x => x.ihsan)).length : tr.units.filter(u => u.ready).length;
  const legend = ihsanOnly ? L(`الملوّن = أسبوع درّسنا فيه د. إحسان (${n} من ${ws.length})، والباهت ما درّس فيه.`, `Coloured = a week Dr. Ihsan taught us (${n} of ${ws.length}); faded = he didn't teach that week.`)
    : L(`الملوّن = أسبوع ملخصه موجود (${n} من ${ws.length})، والباهت لسه ما وصلت ملفاته. اضغطي على أي دائرة ملوّنة.`, `Coloured = a week with notes (${n} of ${ws.length}); faded = files not in yet. Tap any coloured circle.`);
  return `${ihsanOnly ? `<h3 class="h3s"><span class="n">↳</span>${L('أسابيعه في البرنامج', 'His weeks in the program')}</h3>` : ''}<p class="small wlegend">${legend}</p><div class="wcirc${ihsanOnly ? ' ih' : ''}">${cells}</div>`;
}

/* ---------- trainees: summaries and websites (filled in later) ---------- */
let TRN = null;
function renderTrainees() {
  const sm = (TRN && TRN.summaries) || [], st = (TRN && TRN.sites) || [];
  const nm = x => typeof x === 'object' ? TE(x) : esc(x || '');
  const card = (x, kind) => `<article class="trn"><h4>${nm(x.title || x.name)}</h4>${x.name && x.title ? `<p class="small">${esc(x.name)}${x.week ? ` · ${L('الأسبوع', 'week')} ${esc(x.week)}` : ''}</p>` : ''}${x.desc ? `<p>${nm(x.desc)}</p>` : ''}${x.url && /^https:\/\//.test(x.url) ? `<a class="go" href="${esc(x.url)}" target="_blank" rel="noopener">${kind === 'site' ? L('افتحي الموقع ↗', 'Open site ↗') : L('افتحي الملخص ↗', 'Open summary ↗')}</a>` : ''}</article>`;
  const empty = (ar, en) => `<p class="empty">${L(ar, en)}</p>`;
  return `<section class="band thead">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${L('المتدربين', 'Trainees')}</span></nav>
    <span class="lbl">trainees · summaries & sites</span>
    <h1>${L('ملخصات المتدربين ومواقعهم', 'Trainee summaries & websites')}</h1>
    <p class="lead">${L('ملخصات ومواقع زملاء دفعة الذكاء الاصطناعي في مكان واحد، مع اسم صاحب كل عمل.', 'Summaries and websites from the AI batch, in one place, each credited to its author.')}</p>
  </section>
  <section class="band"><h3 class="h3s"><span class="n">1</span>${L('ملخصات المتدربين', 'Trainee summaries')} <span class="small">(${sm.length})</span></h3>
    ${sm.length ? `<div class="trng">${sm.map(x => card(x, 'sum')).join('')}</div>` : empty('لسه ما انضافت ملخصات. أول ما توصلني أحطها هنا، كل ملخص باسم صاحبه.', 'No summaries yet. They will appear here, each with its author\'s name.')}
    <h3 class="h3s"><span class="n">2</span>${L('مواقع المتدربين', 'Trainee websites')} <span class="small">(${st.length})</span></h3>
    ${st.length ? `<div class="trng">${st.map(x => card(x, 'site')).join('')}</div>` : empty('لسه ما انضافت مواقع. أول ما توصلني الروابط أحطها هنا.', 'No websites yet. Links will appear here once they are added.')}
  </section>`;
}
function trnCard() {
  const n = TRN ? (TRN.summaries || []).length + (TRN.sites || []).length : 0;
  return `<article class="trk xtra" style="--acc:#b48cff"><span class="lbl">trainees</span><h3>${L('ملخصات المتدربين ومواقعهم', 'Trainee summaries & sites')}</h3><p>${n ? L(`${n} عمل من زملاء الدفعة.`, `${n} items from the batch.`) : L('تنضاف قريبًا: ملخصات زملاء الدفعة ومواقعهم.', 'Coming soon: summaries and websites from the batch.')}</p><a class="go" href="#trainees">${L('افتحي', 'Open')}</a></article>`;
}

/* concept map (radial tree, pan + zoom) */
function cmap(tr, u, m = u.map, fname = u.id, o = {}) {
  const box = $('#cmv'), info = $('#cmi');
  const nodes = [{ id: 'root', label: m.root, x: 0, y: 0, d: 0, col: '#3fe0ff' }], edges = [];
  const B = m.branches, R1 = o.R1 || 200, R2 = o.R2 || 360;
  B.forEach((b, i) => {
    const ang = -Math.PI / 2 + i * 2 * Math.PI / B.length, col = MMC[(i + 1) % MMC.length];
    nodes.push({ id: b.id, label: b.label, def: b.def, slide: b.slide, x: R1 * Math.cos(ang), y: R1 * Math.sin(ang), d: 1, col }); edges.push(['root', b.id, col]);
    const ch = b.children || [], spread = Math.min(o.cap || 1.0, 2 * Math.PI / B.length * (o.sp || 0.85));
    ch.forEach((c, j) => {
      const a2 = ang + (ch.length === 1 ? 0 : -spread / 2 + spread * j / (ch.length - 1)), r2 = R2 + (j % 2 ? (o.alt || 70) : 0);
      nodes.push({ id: c.id, label: c.label, def: c.def, slide: c.slide, x: r2 * Math.cos(a2), y: r2 * Math.sin(a2), d: 2, col }); edges.push([b.id, c.id, col]);
    });
  });
  const by = Object.fromEntries(nodes.map(n => [n.id, n]));
  const vb = o.vb ? { ...o.vb } : { x: -600, y: -520, w: 1200, h: 1040 }, init = { ...vb };
  const draw = () => {
    const l = lang();
    const lab = n => { const t = n.label[l] || n.label.en; return t.length > 26 ? t.slice(0, 25) + '…' : t; };
    const svg = `<svg id="cmsvg" xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}"><rect x="-2000" y="-2000" width="4000" height="4000" fill="#0d1422"/>
      ${edges.map(([a, b, c]) => `<path d="M${by[a].x},${by[a].y} Q${(by[a].x + by[b].x) / 2 * 0.9},${(by[a].y + by[b].y) / 2 * 0.9} ${by[b].x},${by[b].y}" fill="none" stroke="${c}" stroke-opacity=".55" stroke-width="2"/>`).join('')}
      ${nodes.map(n => { const t = lab(n), w = Math.max(80, t.length * (n.d ? 9.6 : 13) + 30), h = n.d ? 44 : 60;
        return `<g class="nd" data-id="${n.id}" tabindex="0"><rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${n.d === 2 ? '#101a2c' : n.d ? '#13223a' : '#0f2a3a'}" stroke="${n.col}" stroke-width="${n.d ? 2 : 3}"/><text x="${n.x}" y="${n.y + (n.d ? 6 : 8)}" text-anchor="middle" fill="#e8eef8" font-family="Space Grotesk, IBM Plex Sans Arabic, sans-serif" font-size="${n.d ? 16 : 22}" font-weight="${n.d === 2 ? 500 : 700}">${esc(t)}</text></g>`; }).join('')}</svg>`;
    const old = box.querySelector('svg'); old ? old.outerHTML = svg : box.insertAdjacentHTML('beforeend', svg);
    box.querySelectorAll('g.nd').forEach(g => { const f = () => pick(by[g.dataset.id]); g.addEventListener('click', f); g.addEventListener('keydown', e => e.key === 'Enter' && f()); });
  };
  const pick = n => {
    info.innerHTML = `<h4>${TE(n.label)}</h4>${n.def ? `<p>${TE(n.def)}</p>` : ''}${n.slide && u.slides.length ? `<button class="sl" data-sl="${n.slide}">${L('افتحي شريحة', 'Open slide')} ${n.slide}</button>` : ''}`;
    info.querySelectorAll('[data-sl]').forEach(b => b.addEventListener('click', () => setTab(tr, u, 'slides', { slide: +b.dataset.sl })));
  };
  info.innerHTML = `<h4>${TE(m.root)}</h4><p class="small">${L('اضغطي على أي عقدة عشان تشوفين تعريفها ومصدرها. اسحبي للتحريك، وكبّري بالعجلة أو الأزرار.', 'Tap a node to see its definition and source. Drag to move; zoom with the wheel or the buttons.')}</p>`;
  draw(); langHooks.push(draw);
  const setVB = () => box.querySelector('svg').setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  const zoom = (k, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2) => { if (!k) { Object.assign(vb, init); return setVB(); } const nw = Math.min(3000, Math.max(250, vb.w / k)), r = nw / vb.w; vb.x = cx - (cx - vb.x) * r; vb.y = cy - (cy - vb.y) * r; vb.w = nw; vb.h = vb.h * r; setVB(); };
  box.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => zoom(+b.dataset.z)));
  box.addEventListener('wheel', e => { e.preventDefault(); const r = box.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 0.87, vb.x + (e.clientX - r.left) / r.width * vb.w, vb.y + (e.clientY - r.top) / r.height * vb.h); }, { passive: false });
  let drag = null;
  box.addEventListener('pointerdown', e => { if (e.target.closest('button,g.nd')) return; drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (!drag) return; const r = box.getBoundingClientRect(); vb.x = drag.vx - (e.clientX - drag.x) / r.width * vb.w; vb.y = drag.vy - (e.clientY - drag.y) / r.height * vb.h; setVB(); });
  box.addEventListener('pointerup', () => drag = null);
  $('#cmpng').addEventListener('click', () => {
    const svg = box.querySelector('svg').cloneNode(true); svg.setAttribute('viewBox', `${init.x} ${init.y} ${init.w} ${init.h}`); svg.setAttribute('width', 2080); svg.setAttribute('height', 1840);
    const img = new Image(), url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
    img.onload = () => { const c = document.createElement('canvas'); c.width = 2080; c.height = 1840; c.getContext('2d').drawImage(img, 0, 0); URL.revokeObjectURL(url);
      c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${tr.id}-${fname}-mind-map.png`; a.click(); }); };
    img.src = url;
  });
}

/* ---------- smart calendar (program plan from the AI Club screen) ---------- */
let CALD = null;
const CS = { month: null, sel: null };
const isoD = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayD = k => new Date(k + 'T00:00');
const todayK = () => isoD(new Date());
const calRow = k => CALD.sessions.find(r => r.d === k);
const calHol = k => CALD.holidays.find(h => k >= h.from && k <= h.to);
const calEv = k => CALD.events.filter(e => e.d === k);
const isExamR = r => r && /^Exam/.test(r.s);
const isProjR = r => r && /SFT-101|AIT-111/.test(r.unit);
const ucol = r => isExamR(r) ? '#ffc65c' : (CALD.colors[r?.unit] || '#93a4bc');
const hijri = (d, o) => { try { return new Intl.DateTimeFormat((lang() === 'ar' ? 'ar-SA' : 'en') + '-u-ca-islamic-umalqura-nu-latn', o).format(d); } catch (e) { return ''; } };
const MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const DOW = { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
const weekUnit = w => TR.innovatics && TR.innovatics.units.find(u => u.n === w && u.ready);
const sessOf = (r) => { const u = weekUnit(r?.w); if (!u) return null; const s = (u.sessions || []).find(x => x.date === r.d); return s ? { u, s } : { u }; };
function calStatus(k, r) {
  const t = todayK(), hol = calHol(k);
  if (hol) return ['hol', L('إجازة', 'Day off')];
  if (isExamR(r) || calEv(k).some(e => e.kind === 'exam')) return ['exam', L('اختبار', 'Exam')];
  if (!r) return ['none', L('ما فيه جلسة', 'No session')];
  return k < t ? ['done', L('تمت', 'Done')] : k === t ? ['now', L('اليوم', 'Today')] : ['soon', L('قادمة', 'Upcoming')];
}
function calNext() {
  const t = todayK(), up = CALD.sessions.filter(r => r.d >= t && !calHol(r.d));
  const ex = CALD.sessions.find(r => r.d >= t && isExamR(r)), hol = CALD.holidays.find(h => h.to >= t);
  return { now: up[0], ex, hol, days: k => Math.round((dayD(k) - dayD(t)) / 864e5) };
}
function calCard() {
  if (!CALD) return '';
  const n = calNext(), r = n.now, t = todayK();
  const lbl = r ? (r.d === t ? L('اليوم', 'Today') : `${L('الجلسة الجاية', 'Next session')} · ${fmtD(r.d)}`) : '';
  return `<a class="calcard" href="#calendar">
    <div class="cc-ic" aria-hidden="true"><b>${new Date().getDate()}</b><span>${esc(MON[lang()][new Date().getMonth()]).slice(0, 12)}</span></div>
    <div class="cc-tx"><span class="lbl">smart calendar</span><h3>${L('التقويم الذكي', 'Smart calendar')}</h3>
      ${r ? `<p><span class="tag mi">${lbl}</span> <b>${esc(r.t)}</b> <span class="small">· ${esc(r.who || '')}${r.s && !isExamR(r) ? ' · S' + esc(r.s) : ''}</span></p>` : ''}
      <p class="small">${n.ex ? L(`${n.ex.s} بعد ${n.days(n.ex.d)} يوم`, `${n.ex.s} in ${n.days(n.ex.d)} days`) : ''}${n.hol ? ` · ${TE(n.hol.name)} ${n.days(n.hol.from) > 0 ? L(`بعد ${n.days(n.hol.from)} يوم`, `in ${n.days(n.hol.from)} days`) : L('الحين', 'now')}` : ''}</p></div>
    <span class="go">${L('افتحي التقويم', 'Open calendar')}</span></a>`;
}
function renderCalendar() {
  const t = todayK();
  if (!CS.month) { const d = new Date(); CS.month = new Date(d.getFullYear(), d.getMonth(), 1); CS.sel = t; }
  return `<section class="band calv">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${L('التقويم الذكي', 'Smart calendar')}</span></nav>
    <div class="secHead"><div><span class="lbl">smart calendar · program plan</span><h1 id="caltitle"></h1>
      <p class="lead">${L('خطة برنامج الذكاء الاصطناعي يوم بيوم: الجلسات، المدرّبين، الإجازات والاختبارات. أي يوم من الأسابيع اللي لها ملخص يوديك لملخص جلسته.', 'The AI program plan day by day: sessions, instructors, holidays and exams. Any day in a week that has notes links to its session summary.')}</p></div>
      <div class="calnav"><button class="btn" data-cm="-1" aria-label="Previous month">${L('→', '←')}</button><button class="btn" data-cm="0">${L('اليوم', 'Today')}</button><button class="btn" data-cm="1" aria-label="Next month">${L('←', '→')}</button><a class="btn" href="${esc(CALD.source)}" target="_blank" rel="noopener">${L('شاشة التقويم الكاملة ↗', 'Full calendar screen ↗')}</a></div></div>
    <div class="cmonths" id="cmonths"></div>
    <div class="legend"><span><i style="background:#ffc65c"></i>${L('اختبار', 'Exam')}</span><span><i style="background:#5cf0b4"></i>${L('مشروع', 'Project')}</span><span><i style="background:#ff6b81"></i>${L('إجازة', 'Holiday')}</span><span><i style="background:#3fe0ff"></i>${L('له ملخص بالموقع', 'Has a summary here')}</span></div>
    <div class="calw"><div class="calmain"><div class="cdow" id="cdow"></div><div class="cgrid" id="cgrid"></div><div class="clist" id="clist"></div></div><aside class="cside" id="cside"></aside></div>
  </section>`;
}
function calDraw() {
  const t = todayK(), m = CS.month.getMonth(), y = CS.month.getFullYear(), last = new Date(y, m + 1, 0);
  const h1 = hijri(CS.month, { month: 'long' }), h2 = hijri(last, { month: 'long', year: 'numeric' });
  $('#caltitle').innerHTML = `${L('التقويم', 'Calendar')} · ${esc(MON[lang()][m])} ${y} <small class="hj">${esc(h1 === h2.split(' ')[0] ? h2 : h1 + ' – ' + h2)}</small>`;
  const first = dayD(CALD.sessions[0].d), end = dayD(CALD.sessions[CALD.sessions.length - 1].d), months = [];
  for (let x = new Date(first.getFullYear(), first.getMonth(), 1); x <= end; x = new Date(x.getFullYear(), x.getMonth() + 1, 1)) months.push(x);
  $('#cmonths').innerHTML = months.map(x => { const km = isoD(x).slice(0, 7), ex = CALD.sessions.some(r => r.d.startsWith(km) && isExamR(r));
    return `<button class="chip ${km < t.slice(0, 7) ? 'past' : ''}" data-mo="${km}" aria-pressed="${km === isoD(CS.month).slice(0, 7)}">${esc(MON[lang()][x.getMonth()])} <span class="c">${String(x.getFullYear()).slice(2)}</span>${ex ? ' •' : ''}</button>`; }).join('');
  $('#cmonths [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('#cdow').innerHTML = DOW[lang()].map((d, i) => `<span class="${i > 4 ? 'wk' : ''}">${esc(d)}</span>`).join('');
  const start = new Date(y, m, 1); start.setDate(1 - start.getDay()); const cells = [];
  for (const x = new Date(start); x <= last || x.getDay() !== 0; x.setDate(x.getDate() + 1)) cells.push(new Date(x));
  $('#cgrid').innerHTML = cells.map(x => {
    const k = isoD(x), r = calRow(k), hol = calHol(k), ev = calEv(k), st = calStatus(k, r), link = r && sessOf(r);
    const cls = ['cd', x.getMonth() !== m ? 'oth' : '', k === t ? 'today' : '', k < t ? 'past' : '', x.getDay() > 4 ? 'wk' : '', hol ? 'hol' : '', st[0] === 'exam' ? 'exam' : '', isProjR(r) && !hol ? 'proj' : '', link ? 'has' : '', k === CS.sel ? 'sel' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-d="${k}" style="--u:${ucol(r)}"><span class="cdt"><b>${x.getDate()}</b><small>${esc(hijri(x, { day: 'numeric' }))}</small></span>
      ${x.getDay() === 0 && r ? `<span class="cwk">W${r.w}</span>` : ''}${hol ? `<span class="chol">${TE(hol.name)}</span>` : ''}${ev.map(e => `<span class="cev ${e.kind}">${TE(e.t)}</span>`).join('')}
      ${r && !hol ? `<span class="cs"><b>${isExamR(r) ? esc(r.s) : esc(r.unit || '')}</b>${esc(r.t)}</span>` : ''}</button>`;
  }).join('');
  const inM = cells.filter(x => x.getMonth() === m && (calRow(isoD(x)) || calHol(isoD(x)) && x.getDay() < 5));
  $('#clist').innerHTML = inM.map(x => { const k = isoD(x), r = calRow(k), hol = calHol(k), st = calStatus(k, r);
    return `<button type="button" class="cl ${k === t ? 'today' : ''} ${k < t ? 'past' : ''} ${st[0]} ${k === CS.sel ? 'sel' : ''}" data-d="${k}" style="--u:${ucol(r)}"><span class="cld"><b>${x.getDate()}</b>${esc(DOW[lang()][x.getDay()])}</span><span class="clt">${hol ? `<em>${TE(hol.name)}</em>` : ''}${r && !hol ? `<b>${esc(r.t)}</b><small>${esc(r.who || r.s)}</small>` : ''}</span></button>`; }).join('') || `<p class="empty">${L('ما فيه جلسات بهالشهر.', 'No sessions this month.')}</p>`;
  calSide();
  $$('.calv [data-d]').forEach(b => b.addEventListener('click', () => { CS.sel = b.dataset.d; const d = dayD(CS.sel); if (d.getMonth() !== CS.month.getMonth()) CS.month = new Date(d.getFullYear(), d.getMonth(), 1); calDraw(); }));
  $$('#cmonths [data-mo]').forEach(b => b.addEventListener('click', () => { CS.month = dayD(b.dataset.mo + '-01'); const t2 = todayK(); CS.sel = t2.startsWith(b.dataset.mo) ? t2 : b.dataset.mo + '-01'; calDraw(); }));
}
function calSide() {
  const k = CS.sel, x = dayD(k), r = calRow(k), hol = calHol(k), st = calStatus(k, r), link = r && sessOf(r), t = todayK();
  let h = `<div class="csd"><b>${x.getDate()}</b><div><strong>${esc(DOW[lang()][x.getDay()])}</strong><span>${esc(MON[lang()][x.getMonth()])} ${x.getFullYear()}</span><span class="hj">${esc(hijri(x, { day: 'numeric', month: 'long', year: 'numeric' }))}</span></div><span class="tag st-${st[0]}">${st[1]}</span></div>`;
  if (hol) h += `<p class="chol2">${TE(hol.name)}</p>`;
  h += calEv(k).map(e => `<div class="cev2 ${e.kind}"><b>${TE(e.t)}</b>${e.time ? `<span class="small"> · ${esc(e.time)}</span>` : ''}</div>`).join('');
  if (r) {
    h += `<div class="ctop" style="--u:${ucol(r)}"><span class="small">${esc(r.unit ? r.unit + ' · ' : '')}${isExamR(r) ? esc(r.s) : 'Session ' + esc(r.s)} · ${L('الأسبوع', 'Week')} ${r.w}</span><b>${esc(r.t)}</b>
      <span class="small">${esc(r.who || '')}${r.mode ? ' · ' + esc(r.mode) : ''}</span>${/ihsan/i.test(r.who) ? ` <a class="tag am" href="#innovatics-ihsan">Dr. Ihsan</a>` : ''}</div>`;
    if (link) h += `<div class="qnav">${link.s ? `<button class="go" data-calsess="${link.u.id}|${esc(link.s.id)}">${L('ملخص الجلسة', 'Session summary')} S${esc(link.s.id)}</button>` : ''}<a class="go" href="${unitHash(TR.innovatics, link.u)}">${L('ملخص الأسبوع', 'Week summary')} ${link.u.n}</a></div>`;
    else if (r.w <= 40 && !isExamR(r)) h += `<p class="small">${L('ملخص هذا الأسبوع ينضاف لما ترفعين ملفاته.', 'This week\'s summary gets added once its files are uploaded.')}</p>`;
  } else if (!hol) h += `<p class="small">${x.getDay() > 4 ? L('عطلة نهاية الأسبوع.', 'Weekend.') : L('ما فيه جلسة بخطة البرنامج.', 'Nothing in the program plan.')}</p>`;
  const ws = new Date(x); ws.setDate(x.getDate() - x.getDay());
  h += `<h4>${L('أسبوعها', 'That week')}</h4><ul class="cwkl">${[0, 1, 2, 3, 4].map(i => { const y = new Date(ws); y.setDate(ws.getDate() + i); const kk = isoD(y), rr = calRow(kk), hh = calHol(kk);
    return `<li class="${kk === k ? 'sel' : ''} ${kk < t ? 'past' : ''}" data-d="${kk}"><span>${esc(DOW[lang()][y.getDay()])} ${y.getDate()}</span><b>${hh ? TE(hh.name) : rr ? esc(rr.t) : '—'}</b></li>`; }).join('')}</ul>`;
  const m = CS.month.getMonth(), y = CS.month.getFullYear();
  const ms = CALD.sessions.filter(rr => { const dd = dayD(rr.d); return dd.getMonth() === m && dd.getFullYear() === y && !calHol(rr.d); }), done = ms.filter(rr => rr.d < t).length;
  h += `<div class="res3"><div><b>${ms.length}</b>${L('جلسة بالشهر', 'sessions')}</div><div><b>${done}</b>${L('تمت', 'done')}</div><div><b>${ms.length - done}</b>${L('باقية', 'to go')}</div></div>`;
  $('#cside').innerHTML = h;
  $$('#cside [data-d]').forEach(b => b.addEventListener('click', () => { CS.sel = b.dataset.d; calDraw(); }));
  $$('#cside [data-calsess]').forEach(b => b.addEventListener('click', () => { const [u, sid] = b.dataset.calsess.split('|'); openSession('innovatics', u, sid); }));
}
function afterCalendar() {
  setLang(lang());
  $$('.calv [data-cm]').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.cm; if (!n) { const d = new Date(); CS.month = new Date(d.getFullYear(), d.getMonth(), 1); CS.sel = todayK(); } else CS.month = new Date(CS.month.getFullYear(), CS.month.getMonth() + n, 1); calDraw(); }));
  calDraw(); langHooks.length = 0; langHooks.push(calDraw);
}

/* ---------- retrieval index (search + chat) ---------- */
let IDX = [], DF = {};
const AR_DIA = /[\u064B-\u0652\u0640]/g;
const norm = s => String(s).toLowerCase().replace(AR_DIA, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const STOP = new Set('the a an of to in is are and or for on with what how why does do it this that be by as at from which when who explain line اللي في من على عن الى إلى و او أو ما ماذا لماذا كيف هل وش ليش هو هي هذا هذه ذا يعني ابي اشرح لي سطر'.split(' '));
const toks = s => norm(strip(s)).split(/[^a-z0-9\u0621-\u064a_]+/).filter(t => t && !STOP.has(t)).map(t => t.length > 4 && t.startsWith('ال') ? t.slice(2) : t);
function buildIndex() {
  IDX = [];
  const add = (c) => { c.tk = toks(c.text + ' ' + (c.extra || '')); c.tf = {}; c.tk.forEach(t => c.tf[t] = (c.tf[t] || 0) + 1); IDX.push(c); };
  ORDER.forEach(k => { const tr = TR[k]; tr.units.forEach(u => {
    const base = unitHash(tr, u), un = unitName(tr, u), sc = [k, k + ':' + u.id];
    const lab = (x) => ({ ar: `${tr.name.en.replace('AI ', '')} · ${un.ar} · ${x.ar}`, en: `${tr.name.en.replace('AI ', '')} · ${un.en} · ${x.en}` });
    u.slides.forEach(s => add({ tr: k, unit: u.id, slide: s.n, label: lab({ ar: `شريحة ${s.n}`, en: `Slide ${s.n}` }), text: s.text.replace(/SAMPLE DECK.*$/m, '').replace(/^\s*\d+\s*\/\s*\d+\s*$/gm, '').trim(), href: base, scope: sc }));
    u.code.forEach((f, fi) => add({ tr: k, unit: u.id, file: fi, label: lab({ ar: f.name, en: f.name }), text: (f.kind === 'ipynb' ? f.cells.map(c => c.source + '\n' + c.outputs.join('\n')).join('\n') : f.content).slice(0, 4000), href: base, scope: sc, code: true }));
    u.posts.forEach(p => add({ tr: k, unit: u.id, label: lab({ ar: `منشور تيليجرام ${p.date}`, en: `Telegram post, ${p.date}` }), text: p.text, href: base, scope: p.ihsan ? sc.concat('ihsan') : sc }));
    const ihs = new Set((u.sessions || []).filter(x => x.ihsan).map(x => x.id));
    const scS = x => x && ihs.has(x) ? sc.concat('ihsan') : sc;
    const sl = x => x ? { ar: `جلسة ${x}`, en: `Session ${x}` } : { ar: 'الملخص', en: 'Summary' };
    u.concepts.forEach(c => add({ tr: k, unit: u.id, slide: c.slide, session: c.session, label: lab(sl(c.session)), text: `${c.name.en}: ${c.formula || ''} ${c.text.en}`, extra: `${c.name.ar} ${c.text.ar}`, href: base, scope: scS(c.session) }));
    (u.sessions || []).filter(x => x.summary).forEach(x => add({ tr: k, unit: u.id, session: x.id, label: lab({ ar: `جلسة ${x.id} · ${x.title.ar}`, en: `Session ${x.id} · ${x.title.en}` }), text: `${x.title.en}. ${x.summary.en} ${(x.points || []).map(y => y.en).join(' ')}`, extra: `${x.title.ar} ${x.summary.ar} ${(x.points || []).map(y => y.ar).join(' ')} ${x.who || ''}`, href: base, scope: scS(x.id) }));
    (u.mistakes || []).forEach(m => add({ tr: k, unit: u.id, session: m.session, label: lab({ ar: 'أخطاء شائعة', en: 'Common mistakes' }), text: m.text.en, extra: m.text.ar, href: base, scope: scS(m.session) }));
    (u.quiz || []).forEach(q => add({ tr: k, unit: u.id, session: q.session, label: lab({ ar: 'اختبري نفسك', en: 'Test yourself' }), text: `${q.q.en} ${q.a.en}`, extra: `${q.q.ar} ${q.a.ar}`, href: base, scope: scS(q.session) }));
    (u.inCode || []).filter(x => x.snippet).forEach(x => add({ tr: k, unit: u.id, session: x.session, label: lab({ ar: `كود · ${x.file}`, en: `Code · ${x.file}` }), text: `${x.text.en}\n${x.snippet}`, extra: x.text.ar, href: base, scope: scS(x.session), code: true }));
    if (u.map && u.kind === 'week') u.map.branches.forEach(b => add({ tr: k, unit: u.id, session: b.session, label: lab({ ar: 'خريطة المفاهيم', en: 'Concept map' }), text: [b.label.en, b.def?.en, ...(b.children || []).map(c => `${c.label.en}: ${c.def?.en || ''}`)].join('. '), extra: [b.label.ar, b.def?.ar, ...(b.children || []).map(c => `${c.label.ar} ${c.def?.ar || ''}`)].join(' '), href: base, scope: scS(b.session) }));
    (u.cards || []).forEach(cd => add({ tr: k, unit: u.id, label: lab({ ar: strip(cd.t.ar), en: strip(cd.t.en) }), text: strip(cd.t.en + '\n' + cd.p.map(x => x.en).join('\n') + (cd.tr ? '\nTrap: ' + cd.tr.en : '')), extra: strip(cd.t.ar + ' ' + cd.p.map(x => x.ar).join(' ') + (cd.tr ? ' ' + cd.tr.ar : '')), href: base, scope: sc }));
    if (u.sum) u.sum.rows.forEach(r => add({ tr: k, unit: u.id, label: lab({ ar: 'الملخص: ' + strip(r.h.ar), en: 'Summary: ' + strip(r.h.en) }), text: strip(r.h.en + ': ' + r.b.en), extra: strip(r.h.ar + ' ' + r.b.ar), href: base, scope: sc }));
  }); });
  DF = {}; IDX.forEach(c => Object.keys(c.tf).forEach(t => DF[t] = (DF[t] || 0) + 1));
}
function search(q, scope = 'all', k = 8) {
  const qt = [...new Set(toks(q))]; if (!qt.length) return [];
  const N = IDX.length;
  return IDX.filter(c => scope === 'all' || c.scope.includes(scope)).map(c => {
    let s = 0; qt.forEach(t => { const tf = c.tf[t] || 0; if (tf) s += (1 + Math.log(tf)) * Math.log(1 + N / DF[t]); else if (t.length >= 4) { const hit = Object.keys(c.tf).find(x => x.startsWith(t)); if (hit) s += 0.5 * Math.log(1 + N / DF[hit]); } });
    return { c, s: s / Math.sqrt(1 + c.tk.length / 60) };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k).map(x => x.c);
}
function snippet(c, q) {
  const t = c.text.replace(/\s+/g, ' ').trim(), qt = toks(q), low = norm(t);
  let i = -1; for (const w of qt) { i = low.indexOf(w); if (i >= 0) break; }
  i = Math.max(0, i - 60); return (i ? '…' : '') + t.slice(i, i + 200) + (t.length > i + 200 ? '…' : '');
}

/* ---------- chat ---------- */
const CH = { msgs: [], scope: 'all', busy: false, noted: false };
function scopes() {
  const o = [['all', { ar: 'كل المسارات', en: 'All tracks' }]];
  ORDER.forEach(k => { const tr = TR[k]; o.push([k, { ar: tr.name.en, en: tr.name.en }]); if (k === 'innovatics') o.push(['ihsan', { ar: 'د. إحسان', en: 'Dr. Ihsan' }]);
    tr.units.forEach(u => o.push([k + ':' + u.id, { ar: `  ${tr.name.en.replace('AI ', '')} · ${unitName(tr, u).ar}`, en: `  ${tr.name.en.replace('AI ', '')} · ${unitName(tr, u).en}` }])); });
  return o;
}
function mountChat(el, page) {
  el.classList.toggle('page', !!page);
  const st = (() => { const [k, u] = CH.scope.split(':'); const tr = TR[k]; if (!tr) return []; const us = u ? [findUnit(tr, u)] : tr.units; return us.flatMap(x => (x?.starters && (x.starters[lang()] || x.starters.en)) || []).slice(0, 3); })();
  el.innerHTML = `<header><b>${L('اسأل الملفات', 'Ask my files')}</b><select id="${page ? 'pscope' : 'cscope'}" aria-label="Scope">${scopes().map(([v, t]) => `<option value="${v}" ${v === CH.scope ? 'selected' : ''}>${esc(tx(t))}</option>`).join('')}</select>${page ? '' : `<button class="x" type="button" aria-label="Close">✕</button>`}</header>
    <div class="msgs" aria-live="polite">${chatMsgs()}</div>
    ${st.length ? `<div class="st">${st.map(q => `<button type="button" data-st="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
    <form><input class="inp" name="q" autocomplete="off" required data-ph-ar="اكتبي سؤالك…" data-ph-en="Type your question…" placeholder="${lang() === 'ar' ? 'اكتبي سؤالك…' : 'Type your question…'}" aria-label="Question"><button type="submit">${L('أرسل', 'Send')}</button></form>`;
  el.querySelector('select').addEventListener('change', e => { CH.scope = e.target.value; mountChat(el, page); });
  el.querySelector('.x')?.addEventListener('click', closeChat);
  el.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => ask(b.dataset.st, el, page)));
  el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const v = e.target.q.value.trim(); if (v) { e.target.q.value = ''; ask(v, el, page); } });
  wireCites(el);
  const m = el.querySelector('.msgs'); m.scrollTop = m.scrollHeight;
}
function chatMsgs() {
  const hello = `<div class="msg a">${L('أهلًا! اسأليني عن أي شي في السلايدات والكود والمنشورات، وأجاوبك من ملفاتك بس ومع المصدر.', 'Hi! Ask me about anything in the slides, code and posts. I answer only from your files, with sources.')}<span class="note">Built by Afnan Aljohani</span></div>`;
  return hello + CH.msgs.map(m => m.role === 'user' ? `<div class="msg u">${esc(m.text)}</div>` : `<div class="msg a">${m.html}</div>`).join('') + (CH.busy ? `<div class="msg a"><span class="dots">${L('أدوّر في ملفاتك', 'Searching your files')}</span></div>` : '');
}
const citeA = (c) => `<a class="cite" href="${c.href}" data-cite="${c.tr}|${c.unit}|${c.slide || ''}|${c.file ?? ''}|${c.session || ''}">${esc(tx(c.label))}</a>`;
function wireCites(el) {
  el.querySelectorAll('[data-cite]').forEach(a => a.addEventListener('click', e => {
    const [k, u, sl, fi, se] = a.dataset.cite.split('|');
    const hasSl = findUnit(TR[k], u)?.slides.length;
    if (sl && hasSl) { e.preventDefault(); openSlide(k, u, sl); }
    else if (se) { e.preventDefault(); openSession(k, u, se); }
    else if (fi !== '') { e.preventDefault(); const tr = TR[k], un = findUnit(tr, u); const s = UT[tr.id + un.id] || (UT[tr.id + un.id] = { tab: 'sum', slide: 1, file: 0, hl: null }); s.tab = 'code'; s.file = +fi; location.hash = unitHash(tr, un); cur = null; route(); closeChat(); }
    else closeChat();
  }));
}
function fmtAnswer(text, src) {
  let h = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
  return h.replace(/\[S(\d+)\]/g, (m, n) => src[n - 1] ? citeA(src[n - 1]) : '');
}
async function ask(q, el, page) {
  if (CH.busy) return;
  CH.msgs.push({ role: 'user', text: q }); CH.busy = true; mountChat(el, page);
  const src = search(q, CH.scope, 8);
  let html;
  if (!src.length) {
    html = L('ما لقيت هالشي في الملفات المرفوعة. جربي تصيغين السؤال بكلمات من السلايد، أو غيّري النطاق فوق.', 'I couldn\'t find that in the uploaded files. Try words from the slides, or change the scope above.');
  } else {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ q, lang: lang(), history: CH.msgs.slice(-7, -1).map(m => ({ role: m.role, text: m.text || strip(m.html).slice(0, 1500) })),
          sources: src.map((c, i) => ({ id: 'S' + (i + 1), label: tx(c.label), text: c.text.slice(0, 1800) })) }) });
      clearTimeout(to);
      if (!r.ok) throw new Error(r.status);
      const d = await r.json(); if (!d.answer) throw new Error('empty');
      html = fmtAnswer(d.answer, src);
    } catch (e) {
      html = L('هذا اللي لقيته في ملفاتك:', 'Here is what your files say:') + src.slice(0, 3).map(c => `<span class="q">${esc(snippet(c, q))}<br>${citeA(c)}</span>`).join('') +
        (CH.noted ? '' : `<span class="note">${L('الإجابات الذكية الكاملة تشتغل بعد إضافة مفتاح الـAPI في Vercel.', 'Full AI answers turn on once the API key is added in Vercel.')}</span>`);
      CH.noted = true;
    }
  }
  CH.busy = false; CH.msgs.push({ role: 'assistant', html, text: strip(html) });
  mountChat(el, page);
  if (!page) el.querySelector('input')?.focus({ preventScroll: true });
}
function openChat(scope, q) {
  if (scope) CH.scope = scope;
  const el = $('#chat'); el.classList.add('on'); mountChat(el, false);
  if (q) ask(q, el, false); else el.querySelector('input').focus();
}
function closeChat() { $('#chat').classList.remove('on'); }
$('#fab').addEventListener('click', () => $('#chat').classList.contains('on') ? closeChat() : openChat());
addEventListener('keydown', e => { if (e.key === 'Escape') closeChat(); });
function renderAskPage() {
  return `<section class="band"><nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${L('اسأل', 'Ask')}</span></nav>
    <span class="lbl">ask · rag</span><h1>${L('اسألي ملفاتك', 'Ask your files')}</h1>
    <p class="lead">${L('يدوّر في السلايدات والكود والمنشورات والملخصات حق المسارين، ويجاوب منها بس، ويحط رابط المصدر. إذا الجواب مو موجود يقولك.', 'It searches the slides, code, posts and summaries of both tracks, answers only from them, and links each source. If the answer isn\'t there, it says so.')}</p>
    <section class="chat" id="chatpage"></section></section>`;
}



/* ---------- بايثون بالعربي (InnovatiCS Week 2 notebooks, published unchanged) ---------- */
const PYNB = 'python-ar/notebooks/';
const PYLAB = { url: 'python-ar/InnovatiCS_Week_2_Python_Arabic_Interactive.html', title: 'مختبر بايثون التفاعلي',
  kpis: [[11, 'درس', 'lessons'], [66, 'مفهوم', 'concepts'], [848, 'مثال من الدفاتر', 'examples from the notebooks']] };
const pyDone = () => store.get('sh_pyar_done', []);
const pyHash = l => `#python-ar-${l.id}`;
const kb = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1e3) + ' KB';
function pyCard() {
  const ls = PYAR.lessons, done = pyDone().filter(id => ls.some(l => l.id === id)).length, next = ls.find(l => !pyDone().includes(l.id)) || ls[0];
  return `<article class="trk xtra pyc" style="--acc:#ffd43b">
    <header><span class="mark">Py</span><div><h3>${L('بايثون بالعربي', 'Python in Arabic')}</h3><p>${L('دروس بايثون مع تعليقات عربية على الكود', 'Python lessons with Arabic code comments')}</p></div></header>
    <div class="mid">${ring(done, ls.length, '#ffd43b')}
      <dl><dt>${L('دروس', 'Lessons')}</dt><dd>${ls.length}</dd>
      <dt>${L('خلايا كود', 'Code cells')}</dt><dd>${ls.reduce((s, l) => s + l.code, 0)}</dd>
      <dt>${L('دفاتر للتحميل', 'Notebooks to download')}</dt><dd>${ls.length}</dd></dl></div>
    ${next ? `<p class="nx">${L('التالي:', 'Next up:')} <a href="${pyHash(next)}">${esc(next.n)} · ${L(esc(next.title.ar || next.title.en), esc(next.title.en))}</a></p>` : ''}
    <div class="secLinks"><a href="#python-ar-lab">${L('المختبر التفاعلي', 'Interactive lab')}</a><a href="#python-ar-lessons">${L('الدروس', 'Lessons')}</a></div>
    <p class="by">InnovatiCS AI · Educational Material</p>
    <a class="go open" href="#python-ar">${L('افتحي المسار', 'Open track')}&nbsp;<bdi>${L('بايثون بالعربي', 'Python in Arabic')}</bdi></a>
  </article>`;
}
function renderPyTrack() {
  const ls = PYAR.lessons, d = pyDone();
  return `<section class="band thead pyt">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${L('بايثون بالعربي', 'Python in Arabic')}</span></nav>
    <span class="lbl">track · python-ar</span>
    <h1>${L('بايثون بالعربي', 'Python in Arabic')}</h1>
    <p class="lead">${L(`دفاتر الأسبوع 2 من InnovatiCS: ${ls.length} درس بايثون، الشرح بالإنجليزي وكل سطر كود معه تعليق بالعربي. اقرئي الدرس هنا أو حمّلي الدفتر وشغّليه في Jupyter.`, `InnovatiCS Week 2 notebooks: ${ls.length} Python lessons, explained in English with an Arabic comment on every line of code. Read a lesson here, or download the notebook and run it in Jupyter.`)}</p>
    <p class="credit"><bdi dir="ltr">${esc(PYAR.source)}</bdi> · ${L('الدفاتر منشورة كما هي بدون تعديل.', 'Notebooks published as is, unchanged.')}</p>
  </section>
  <nav class="nav" aria-label="Sections"><div class="in"><a href="#python-ar-lab">01 ${L('المختبر التفاعلي', 'Interactive lab')}</a><a href="#python-ar-lessons">02 ${L('الدروس', 'Lessons')}</a></div></nav>
  <section class="band pylab" id="python-ar-lab"><span class="lbl">01 · interactive lab</span>
    <h2>${L('المختبر التفاعلي', 'Interactive lab')} <small>${esc(PYLAB.title)}</small></h2>
    <p class="lead">${L('نفس دروس الأسبوع 2 بشكل تفاعلي: استكشفي المفهوم، اقرئي الكود مع تعليقاته العربية، توقّعي الناتج قبل ما تشوفينه، وبعدين اختبري نفسك.', 'The same Week 2 lessons, interactive: explore each concept, read the code with its Arabic comments, predict the output before you reveal it, then test yourself.')}</p>
    ${kpiList(PYLAB.kpis, 'big three')}
    <div class="qnav"><a class="go" href="${PYLAB.url}" target="_blank" rel="noopener">${L('افتحي المختبر بصفحة كاملة', 'Open the lab full page')} ↗</a><button class="go ghost" type="button" id="labfull">${L('ملء الشاشة', 'Full screen')}</button><a class="go ghost" href="${PYLAB.url}" download>${L('تحميل الملف', 'Download file')} <span class="small"><bdi dir="ltr">.html</bdi></span></a></div>
    <div class="ivframe labframe"><iframe id="labf" src="${PYLAB.url}" title="${esc(PYLAB.title)}" loading="lazy"></iframe></div>
    <p class="credit"><bdi dir="ltr">InnovatiCS AI • EWA</bdi> · ${L('الملف منشور كما هو بدون تعديل، وتقدّمك فيه ينحفظ في متصفحك.', 'The file is published as is, unchanged; your progress in it is saved in your browser.')}</p>
  </section>
  <section class="band pylist" id="python-ar-lessons"><span class="lbl">02 · lessons</span>
    <h2>${L('الدروس', 'Lessons')} <span class="c">${d.filter(id => ls.some(l => l.id === id)).length}/${ls.length}</span></h2>
    <ol class="pyl">${ls.map(l => `<li class="${d.includes(l.id) ? 'done' : ''}">
      <a class="pyn" href="${pyHash(l)}">${esc(l.n)}</a>
      <div class="pyb"><h3><a href="${pyHash(l)}">${L(esc(l.title.ar || l.title.en), esc(l.title.en))}</a> <small dir="ltr">${esc(l.title.en)}</small></h3>
        ${l.objectives ? `<p lang="ar" dir="rtl">${esc(l.objectives)}</p>` : ''}
        ${l.journey.length ? `<div class="secLinks">${l.journey.map(j => `<span class="f" dir="ltr">${esc(j)}</span>`).join('')}</div>` : ''}
        <p class="small">${l.code} ${L('خلية كود', 'code cells')} · ${l.cells} ${L('خلية', 'cells')}${l.inputs ? ` · ${l.inputs} ${L('تطلب إدخال', 'ask for input')}` : ''}</p></div>
      <div class="pya"><a class="go" href="${pyHash(l)}">${L('اقرئي الدرس', 'Read lesson')}</a><a class="go ghost" href="${PYNB}${encodeURIComponent(l.file)}" download>${L('تحميل', 'Download')} <span class="small"><bdi dir="ltr">ipynb · ${kb(l.size)}</bdi></span></a></div>
    </li>`).join('')}</ol>
  </section>`;
}
function afterPyTrack() {
  setLang(lang());
  $('#labfull')?.addEventListener('click', () => { const f = $('#labf'); (f.requestFullscreen || f.webkitRequestFullscreen || (() => window.open(PYLAB.url, '_blank'))).call(f); });
}
function renderPyLesson(l) {
  const ls = PYAR.lessons, i = ls.indexOf(l), prev = ls[i - 1], nxt = ls[i + 1], done = pyDone().includes(l.id);
  return `<section class="band thead pyt">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <a href="#python-ar">${L('بايثون بالعربي', 'Python in Arabic')}</a> › <span>${esc(l.n)}</span></nav>
    <span class="lbl">lesson · ${esc(l.n)}</span>
    <h1>${L(esc(l.title.ar || l.title.en), esc(l.title.en))} <small dir="ltr">${esc(l.n)} ${esc(l.title.en)}</small></h1>
    ${l.objectives ? `<p class="lead" lang="ar" dir="rtl">${esc(l.objectives)}</p>` : ''}
    <div class="qnav"><a class="go" href="${PYNB}${encodeURIComponent(l.file)}" download>${L('تحميل الدفتر', 'Download notebook')} <span class="small"><bdi dir="ltr">ipynb · ${kb(l.size)}</bdi></span></a>
      <button class="go ghost ${done ? 'on' : ''}" type="button" id="pydone">${done ? L('✓ خلصت الدرس', '✓ Lesson done') : L('علّمي إنه خلص', 'Mark as done')}</button></div>
    <p class="credit"><bdi dir="ltr">${esc(PYAR.source)}</bdi> · ${L('الدرس معروض كما هو في الدفتر.', 'The lesson is shown exactly as in the notebook.')}</p>
  </section>
  <section class="band nbview"><div id="nbcells" class="nbcells"><p class="loading">${L('جاري تحميل الدرس…', 'Loading the lesson…')}</p></div>
    <div class="qnav pynav">${prev ? `<a class="go ghost" href="${pyHash(prev)}">→ ${esc(prev.n)} ${L(esc(prev.title.ar), esc(prev.title.en))}</a>` : ''}${nxt ? `<a class="go" href="${pyHash(nxt)}">${esc(nxt.n)} ${L(esc(nxt.title.ar), esc(nxt.title.en))} ←</a>` : ''}</div>
  </section>`;
}
// whole-line comments that contain Arabic get their own direction, so the Arabic reads in order
function pyLines(code) {
  const raw = code.split('\n'), hl = hlLines(code);
  return raw.map((ln, i) => {
    const m = ln.match(/^(\s*)(#.*)$/);
    if (!(m && /[\u0600-\u06FF]/.test(m[2]))) return hl[i] ?? esc(ln);
    // keep code names such as type() or set3.add() left-to-right inside the Arabic sentence
    let out = '', k = 0;
    m[2].replace(/[A-Za-z_]\w*(?:\([^)]*\)|\[[^\]]*\]|\.[A-Za-z_]\w*)*/g, (t, at) => { out += esc(m[2].slice(k, at)) + `<bdi dir="ltr">${esc(t)}</bdi>`; k = at + t.length; return t; });
    return `${m[1]}<span class="cmt" dir="auto">${out + esc(m[2].slice(k))}</span>`;
  });
}
function afterPyLesson(l) {
  setLang(lang());
  $('#pydone')?.addEventListener('click', e => {
    const d = new Set(pyDone()); d.has(l.id) ? d.delete(l.id) : d.add(l.id); store.set('sh_pyar_done', [...d]);
    const on = d.has(l.id); e.currentTarget.classList.toggle('on', on);
    e.currentTarget.innerHTML = on ? L('✓ خلصت الدرس', '✓ Lesson done') : L('علّمي إنه خلص', 'Mark as done'); setLang(lang());
  });
  fetch(`data/python-ar/${encodeURIComponent(l.id)}.json`).then(r => r.json()).then(d => {
    const box = $('#nbcells'); if (!box) return;
    let ci = 0;
    box.innerHTML = d.cells.map(c => c.t === 'm' ? `<div class="nbmd" dir="auto">${c.h}</div>`
      : `<div class="cell"><span class="small">In [${++ci}]${c.in ? ' · ' + L('تطلب إدخال', 'asks for input') : ''}</span><div class="code">${pyLines(c.s).map((x, i) => `<span class="ln" data-n="${i + 1}">${x}</span>`).join('')}</div></div>`).join('');
    setLang(lang());
  }).catch(() => { const box = $('#nbcells'); if (box) box.innerHTML = `<p class="loading">${L('ما قدرت أحمّل الدرس. حدّثي الصفحة.', 'Could not load the lesson. Please refresh.')}</p>`; });
}

/* ---------- interviews (Dr. Mo Medwani's tool, published unchanged) ---------- */
const IVW = { url: 'interviews/ace-the-interview.html', title: 'Ace the AI & Data Science Interview',
  kpis: [[530, 'سؤال مع إجابته', 'questions with answers'], [64, 'رسمة تفاعلية', 'interactive visuals'], [112, 'سؤال اختبار بدرجة', 'scored quiz items'], [232, 'مسألة برمجة', 'coding problems']] };
const kpiList = (k, cls = '') => `<ul class="kpis ${cls}">${k.map(([n, ar, en]) => `<li><b>${n}</b><span>${L(ar, en)}</span></li>`).join('')}</ul>`;
function interviewCard() {
  return `<article class="trk xtra" style="--acc:#ffc65c">
    <header><span class="mark">IQ</span><div><h3>${L('المقابلات', 'Interviews')}</h3><p>${IVW.title}</p></div></header>
    ${kpiList(IVW.kpis)}
    <p class="by">${L('إعداد د. مو مدواني · InnovatiCS AI', 'Prepared by Dr. Mo Medwani · InnovatiCS AI')}</p>
    <a class="go open" href="#interviews">${L('افتحي المقابلات', 'Open Interviews')}</a>
  </article>`;
}
function renderInterviews() {
  const inside = [['٥٣٠ سؤال مقابلة مع إجابات واضحة', '530 interview questions with clear answers'], ['٦٤ رسمة تفاعلية', '64 interactive visuals'],
    ['تدريب SQL وبطاقات مراجعة واختبارات', 'SQL practice, flashcards and quizzes'], ['مقابلات تجريبية بوقت، وخطة مذاكرة حسب موعد مقابلتك', 'Timed mock interviews and a study plan based on your interview date']];
  const how = [['ابدئي من تبويب Start', 'Start with the Start tab'], ['اختاري الوظيفة اللي تستهدفينها', 'Choose your target role'],
    ['تدربي شوي كل يوم', 'Practice a little every day'], ['قولي إجاباتك بصوت عالي', 'Say your answers out loud']];
  return `<section class="band thead ivw">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${L('المقابلات', 'Interviews')}</span></nav>
    <span class="lbl">03 · interviews</span>
    <h1>${L('المقابلات', 'Interviews')}</h1>
    <p class="lead"><b>${IVW.title}</b>: ${L('أداة د. مو مدواني للاستعداد لمقابلات وظائف الذكاء الاصطناعي وعلم البيانات. شاركها مع الدفعة واحنا نقرب من آخر أسابيع البرنامج.', 'Dr. Mo Medwani\'s tool for AI and data science job interviews, shared with the cohort as the program enters its final weeks.')}</p>
    ${kpiList(IVW.kpis, 'big')}
    <div class="two ivtwo">
      <div class="box"><h3>${L('وش فيها', 'What\'s inside')}</h3><ul>${inside.map(([a, e]) => `<li>${L(a, e)}</li>`).join('')}</ul></div>
      <div class="box"><h3>${L('كيف تبدين', 'How to start')}</h3><ol>${how.map(([a, e]) => `<li>${L(a, e)}</li>`).join('')}</ol></div>
    </div>
    <div class="qnav"><a class="go" href="${IVW.url}" target="_blank" rel="noopener">${L('افتحي الأداة بصفحة كاملة', 'Open the tool full page')} ↗</a><button class="go ghost" type="button" id="ivfull">${L('ملء الشاشة', 'Full screen')}</button></div>
  </section>
  <section class="band ivbox">
    <div class="ivframe"><iframe id="ivf" src="${IVW.url}" title="${IVW.title}" loading="lazy"></iframe></div>
    <p class="credit"><bdi dir="ltr">© 2026 InnovatiCS AI · Prepared by Dr. Mo Medwani, InnovatiCS AI, Atlanta, USA.</bdi> ${L('الأداة منشورة كما هي بدون أي تعديل، وتقدّمك فيها ينحفظ في متصفحك.', 'The tool is published as is, unchanged; your progress in it is saved in your browser.')}</p>
  </section>`;
}
function afterInterviews() {
  setLang(lang());
  $('#ivfull')?.addEventListener('click', () => { const f = $('#ivf'); (f.requestFullscreen || f.webkitRequestFullscreen || (() => window.open(IVW.url, '_blank'))).call(f); });
}

/* ---------- أثر | Impact AI Community ---------- */
const AR_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const EN_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayL = iso => { const [y, m, d] = iso.split('-').map(Number); return L(`${d} ${AR_MON[m - 1]} ${y}`, `${d} ${EN_MON[m - 1]} ${y}`); };
function atharLogo(size = 54) {
  const arc = r => { const k = r * Math.SQRT1_2; return `<path d="M${50 - k} ${64 - k}A${r} ${r} 0 0 1 ${50 + k} ${64 - k}"/>`; };
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Athar logo"><circle cx="50" cy="50" r="48" fill="#22B0AC"/><g fill="none" stroke="#EAF2F4" stroke-width="6.5" stroke-linecap="round">${arc(15)}${arc(26)}${arc(37)}</g><circle cx="50" cy="64" r="7.5" fill="#F26E3C"/></svg>`;
}
const athNews = () => ATH.news.reduce((s, d) => s + d.items.length, 0);
function atharCard() {
  const last = ATH.issues.find(i => i.status === 'out');
  return `<article class="trk xtra athc" style="--acc:#22B0AC">
    <header><span class="alogo">${atharLogo()}</span><div><h3>${L('أثر', 'Athar')}</h3><p>Impact AI Community</p></div></header>
    <p class="slogan">${esc(ATH.about.slogan.ar)} <span class="mono">· ${esc(ATH.about.slogan.en)}</span></p>
    ${kpiList([[athNews(), 'خبر في أخبار أثر', 'news items'], [ATH.news.length, 'يوم أخبار', 'days of news'], [last ? last.n : '—', 'آخر عدد من النشرة', 'latest newsletter issue']])}
    <div class="secLinks"><a href="#athar-news">${L('أخبار أثر اليومية', 'Daily news')}</a><a href="#athar-issues">${L('نشرة أثر', 'Athar newsletter')}</a><a href="${ATH.links.channel}" target="_blank" rel="noopener">${L('قناة التليقرام', 'Telegram channel')}</a></div>
    <a class="go open" href="#athar">${L('افتحي أثر', 'Open Athar')}</a>
  </article>`;
}
function renderAthar() {
  const a = ATH.about, lk = ATH.links, secs = ATH.sections, secName = k => secs.find(s => s.k === k) || { ar: k, en: k };
  const cnt = k => ATH.news.reduce((s, d) => s + d.items.filter(i => k === 'all' || i.sec === k).length, 0);
  const chips = [{ k: 'all', ar: 'الكل', en: 'All' }, ...secs].filter(s => cnt(s.k)).map(s => `<button class="chip" data-af="${s.k}" aria-pressed="${s.k === 'all'}">${L(s.ar, s.en)}<span class="c">${cnt(s.k)}</span></button>`).join('');
  const issues = ATH.issues.map(i => `<article class="issue ${i.status}">
      <span class="no">${L('العدد', 'Issue')} <b>${i.n}</b></span>
      <h3>${L('نشرة أثر', 'Athar newsletter')}</h3>
      <p class="dt">${dayL(i.date)}${i.pages ? ` · ${i.pages} ${L('صفحة', 'pages')}` : ''}${i.sections ? ` · ${i.sections} ${L('أقسام', 'sections')}` : ''}</p>
      <p>${TE(i.note)}</p>
      ${i.status === 'out' ? `<a class="go" href="${lk.channel}" target="_blank" rel="noopener">${L('حمّليها من القناة', 'Get it in the channel')} ↗</a>` : `<span class="tag">${L('قريبًا', 'Coming soon')}</span>`}
    </article>`).join('');
  const days = ATH.news.map(d => `<div class="aday"><h3>${dayL(d.date)}</h3><ul>${d.items.map(i => `<li data-sec="${i.sec}">
      <span class="tag s-${i.sec}">${L(secName(i.sec).ar, secName(i.sec).en)}</span>
      <p lang="ar" dir="rtl">${esc(i.text)}</p>
      ${i.src.length ? `<p class="srcs">${i.src.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join(' · ')}</p>` : ''}</li>`).join('')}</ul></div>`).join('');
  return `<section class="band thead athar">
    <nav class="crumbs"><a href="#home">${L('الرئيسية', 'Home')}</a> › <span>${L('أثر', 'Athar')}</span></nav>
    <div class="ahero">
      <span class="alogo big">${atharLogo(96)}</span>
      <div>
        <span class="lbl">04 · athar</span>
        <h1>${esc(a.name)}</h1>
        <p class="slogan">${esc(a.slogan.ar)} <span class="mono">· ${esc(a.slogan.en)}</span></p>
        <p class="lead">${TE(a.intro)}</p>
      </div>
    </div>
    <div class="two ivtwo">
      <div class="box"><h3>${L('وش تلقى في أثر', 'What you\'ll find in Athar')}</h3><ul>${a.offers.map(o => `<li>${TE(o)}</li>`).join('')}</ul><p class="small">${TE(a.motto)}</p></div>
      <div class="box ajoin"><h3>${L('انضمي لنا', 'Join us')}</h3>
        <a class="go" href="${lk.channel}" target="_blank" rel="noopener">${L('قناة أثر على التليقرام', 'Athar Telegram channel')} ↗</a>
        <a class="go ghost" href="${lk.join}" target="_blank" rel="noopener">${L('نموذج الانضمام', 'Join form')} ↗</a>
        <p class="small">${L('للاستفسارات:', 'Questions:')} <a href="${lk.contact}" target="_blank" rel="noopener" dir="ltr">${esc(lk.contactHandle)}</a></p></div>
    </div>
  </section>
  <nav class="nav" aria-label="Sections"><div class="in"><a href="#athar-issues">01 ${L('نشرة أثر', 'Newsletter')}</a><a href="#athar-news">02 ${L('أخبار أثر اليومية', 'Daily news')}</a></div></nav>
  <section class="band" id="athar-issues"><span class="lbl">01 · newsletter</span>
    <h2>${L('نشرة أثر', 'Athar newsletter')}</h2>
    <p class="lead">${L('عدد جديد كل خميس، فيه أهم أخبار الذكاء الاصطناعي في الأسبوع، بنسختين: المختصرة والكاملة.', 'A new issue every Thursday with the week\'s top AI news, in two editions: short and full.')}</p>
    <div class="issues">${issues}</div>
  </section>
  <section class="band" id="athar-news"><span class="lbl">02 · daily news</span>
    <h2>${L('أخبار أثر اليومية', 'Athar daily news')}</h2>
    <p class="lead">${L('أهم أخبار الذكاء الاصطناعي كل يوم، مقسّمة على أقسام النشرة، ومع كل خبر مصدره.', 'The day\'s top AI news, sorted into the newsletter\'s sections, each with its source.')} <span class="en">${'(The news is written in Arabic.)'}</span></p>
    <div class="filters" id="athf">${chips}</div>
    <div class="adays">${days}</div>
  </section>`;
}
function afterAthar() {
  setLang(lang());
  $('#athf')?.addEventListener('click', e => {
    const b = e.target.closest('[data-af]'); if (!b) return;
    $$('#athf .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    const k = b.dataset.af;
    $$('.adays li').forEach(li => li.hidden = k !== 'all' && li.dataset.sec !== k);
    $$('.adays .aday').forEach(d => d.hidden = ![...d.querySelectorAll('li')].some(li => !li.hidden));
  });
}

/* ---------- boot ---------- */
document.addEventListener('click', e => { const b = e.target.closest('#tprac'); if (b) { const m = location.hash.match(/^#(kaust|innovatics)-topic-(.+)$/); if (m) goPractice(TR[m[1]], m[2]); } });
setLang(store.get('sh_lang', 'ar'));
Promise.all(ORDER.map(k => fetch(`data/${k}.json`).then(r => { if (!r.ok) throw new Error(k); return r.json(); })))
  .then(async arr => { arr.forEach(d => TR[d.id] = d); try { const r = await fetch('data/calendar.json'); if (r.ok) CALD = await r.json(); } catch (e) {} try { const r = await fetch('data/athar.json'); if (r.ok) ATH = await r.json(); } catch (e) {} try { const r = await fetch('data/trainees.json'); if (r.ok) TRN = await r.json(); } catch (e) {} try { const r = await fetch('data/python-ar.json'); if (r.ok) PYAR = await r.json(); } catch (e) {} buildIndex(); addEventListener('hashchange', route); route(); })
  .catch(() => { $('#app').innerHTML = `<p class="loading">${L('ما قدرت أحمّل البيانات. حدّثي الصفحة.', 'Could not load the data. Please refresh.')}</p>`; });
}
