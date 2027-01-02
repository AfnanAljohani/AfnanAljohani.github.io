/* النسخة السعودية: باقات من ديرتنا، وأكواب حراير، وتزيين السيارات.
   البيانات كلها في data/catalog.js (heritage و cups و cars)، وهنا الرسم والطلب بس. */
window.SAUDI = (() => {
  const C = window.STORE_CONFIG, K = window.CATALOG, CU = K.cups, CA = K.cars;
  const $ = s => document.querySelector(s);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ar = n => Number(n).toLocaleString('ar-SA', { useGrouping: false });
  const by = (l, id) => l.find(x => x.id === id);
  const isoPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
  const dayTxt = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long' }); };
  const send = msg => window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg));

  /* ───── رسم الكوب ───── */
  let uid = 0;
  function cupSvg({ style, phrase, tone, fill }) {
    const t = by(CU.tones, tone), id = 'cp' + (++uid), dark = t.ink === '#FBF7F1';
    const mid = phrase.lastIndexOf(' ', Math.ceil(phrase.length / 2) + 1), rows = phrase.length > 10 && mid > 0 ? [phrase.slice(0, mid), phrase.slice(mid + 1)] : [phrase];
    const size = Math.min(rows.length > 1 ? 19 : 24, 168 / Math.max(...rows.map(r => r.length), 4));
    const art = style === 'logo'
      ? `<g transform="translate(117 205)" style="color:${t.ink};--leaf:${dark ? '#C9CF9E' : '#5E7B3A'}"><use href="#logo" width="66" height="101"/></g>
         <text x="150" y="333" text-anchor="middle" font-size="22" font-weight="700" fill="${t.ink}">حراير الورد</text>`
      : `<path d="M150 335C112 306 84 278 84 247c0-21 15-35 33-35 15 0 27 9 33 23 6-14 18-23 33-23 18 0 33 14 33 35 0 31-28 59-66 88z" fill="${t.heart}"/>
         <path d="M150 323c-32-25-57-50-57-76 0-16 11-26 24-26 14 0 26 10 33 27 7-17 19-27 33-27 13 0 24 10 24 26 0 26-25 51-57 76z" fill="none" stroke="${t.heartInk}" stroke-opacity=".65" stroke-width="1.3"/>
         ${rows.map((r, i) => `<text x="150" y="${(262 + size / 3 + (i - (rows.length - 1) / 2) * size * 1.25).toFixed(1)}" text-anchor="middle" font-size="${size.toFixed(1)}" font-weight="700" fill="${t.heartInk}">${esc(r)}</text>`).join('')}
         <g transform="translate(139 344)" style="color:${t.ink};--leaf:${dark ? '#C9CF9E' : '#5E7B3A'}"><use href="#logo" width="22" height="34"/></g>`;
    const top = fill === 'flowers'
      ? `<g>${[[92, 128, 30, 0], [208, 128, 30, 1], [120, 96, 34, 1], [180, 96, 34, 0], [150, 70, 32, 2], [150, 122, 38, 2], [104, 152, 24, 2], [196, 152, 24, 2]].map(([x, y, r, c], i) =>
        `${i < 5 ? `<use href="#leaf" x="-10" y="-40" width="20" height="80" transform="translate(${x + (x < 150 ? -18 : 18)} ${y - 16}) rotate(${x < 150 ? -38 : x > 150 ? 38 : 0}) scale(.8)" style="color:#5E7B3A"/>` : ''}<use href="#rose" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" style="color:${['#7A1F3D', '#D9A3A8', '#F3E4DA'][c]}"/>`).join('')}</g>`
      : `<ellipse cx="150" cy="161" rx="84" ry="14" fill="#3A1D12"/><ellipse cx="150" cy="163" rx="76" ry="10" fill="#6B3A22"/>
         <g class="cup-steam" fill="none" stroke="#C9B3A4" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M128 138c-12-18 12-26 0-46"/><path d="M156 134c-12-20 12-30 0-52"/><path d="M182 138c-10-16 10-24 0-42"/></g>`;
    return `<svg viewBox="0 0 300 430" class="cup3d" role="img" aria-label="كوب ${esc(t.label)} ${style === 'logo' ? 'عليه شعار حراير الورد' : 'عليه قلب مكتوب فيه ' + esc(phrase)}" font-family="El Messiri,Tahoma,sans-serif">
      <defs><linearGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".24"/><stop offset=".2" stop-color="#000" stop-opacity=".03"/><stop offset=".38" stop-color="#fff" stop-opacity=".3"/><stop offset=".7" stop-color="#000" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <radialGradient id="${id}s"><stop offset="0" stop-color="#2B1B20" stop-opacity=".4"/><stop offset="1" stop-color="#2B1B20" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="156" cy="404" rx="112" ry="20" fill="url(#${id}s)"/>
      <ellipse cx="150" cy="160" rx="92" ry="18" fill="${t.in}"/>
      ${fill === 'flowers' ? '' : top}
      ${fill === 'flowers' ? top : ''}
      <path d="M58 160c8 24 176 24 184 0L218 392c-4 15-132 15-136 0z" fill="${t.body}"/>${art}
      <path d="M58 160c8 24 176 24 184 0L218 392c-4 15-132 15-136 0z" fill="url(#${id})"/>
      <path d="M58 160c8 24 176 24 184 0" fill="none" stroke="${t.rim}" stroke-width="8" stroke-linecap="round"/>
     </svg>`;
  }

  // «ورد مع قهوة»: كوب ورد وجنبه كوب قهوة بنفس التصميم
  const stage = () => { const s = { ...cup, phrase: phraseOf() }; return cup.fill === 'both' ? `<div class="cup-pair">${cupSvg({ ...s, fill: 'flowers' })}${cupSvg({ ...s, fill: 'coffee' })}</div>` : cupSvg(s); };
  const chips = (key, list, cur, sw) => list.map(o => `<button type="button" class="chip${sw ? ' col-sw' : ''}" data-sa="${key}" data-v="${esc(o.id)}" aria-pressed="${o.id === cur}">${sw ? `<i style="background:${sw(o)}"></i>` : ''}${esc(o.label)}</button>`).join('');
  const group = (title, html) => `<h3 class="col-lbl">${title}</h3><div class="col-opts" role="group" aria-label="${title}">${html}</div>`;

  /* ───── صفحة الأكواب ───── */
  const cup = { style: 'heart', phrase: CU.phrases[0], own: '', tone: 'ivory', fill: 'coffee', qty: CU.qty[0], date: '', notes: '' };
  const phraseOf = () => cup.own.trim() || cup.phrase;
  function renderCups() {
    const min = isoPlus(CU.days);
    $('#cupsPage').innerHTML = `<p class="crumb"><a href="#sections">الأقسام</a> ‹ أكواب حراير</p>
     <div class="studio"><div class="studio-pic"><div id="cupStage">${stage()}</div><span class="kind">موك أب للتصميم</span></div>
     <div class="studio-bd"><span class="eyebrow">قهوة ووردة وكلمة حلوة</span><h1>${esc(CU.title)}</h1><p class="muted">${esc(CU.lead)}</p>
      <p class="lead-time"><b>${ar(CU.days)} أيام</b><span>نحتاجها لتجهيز طلبك، وبعدها يوصلك.</span></p>
      ${group('تصميم الكوب', chips('cup.style', CU.styles, cup.style))}
      <div id="cupPhrase"${cup.style === 'logo' ? ' hidden' : ''}>${group('أكواب الأغاني: اختاري أغنيتك', CU.phrases.map(p => `<button type="button" class="chip" data-sa="cup.phrase" data-v="${esc(p)}" aria-pressed="${!cup.own && p === cup.phrase}">${esc(p)}</button>`).join(''))}
       <div class="f"><label for="cupOwn">أو اكتبي كلمتك <span class="hint">(لين ${ar(CU.maxOwn)} حرف)</span></label><input id="cupOwn" maxlength="${CU.maxOwn}" value="${esc(cup.own)}" placeholder="مثل: صباح الغلا"></div></div>
      ${group('لون الكوب', chips('cup.tone', CU.tones, cup.tone, o => o.body))}
      ${group('وش تبين داخله؟', chips('cup.fill', CU.fills, cup.fill))}
      ${group('كم العدد؟', chips('cup.qty', CU.qty.map(q => ({ id: q, label: ar(q) })), cup.qty))}
      <div class="f"><label for="cupDate">متى تبينها؟ <span class="hint">(أقرب موعد ${dayTxt(min)})</span></label><input type="date" id="cupDate" min="${min}" value="${esc(cup.date)}"><span class="err" id="cupErr" role="alert"></span></div>
      <div class="f"><label for="cupNotes">ملاحظاتك <span class="hint">(اختياري)</span></label><input id="cupNotes" maxlength="200" value="${esc(cup.notes)}" placeholder="مثل: لعزيمة تخرج"></div>
      <p class="col-price">${CU.price == null ? 'السعر نأكده لك على واتساب' : 'من ' + ar(CU.price) + ' ' + C.CURRENCY}</p>
      <button type="button" class="btn" data-sa-send="cup"><svg width="18" height="18" aria-hidden="true"><use href="#i-wa"/></svg>اطلبي أكوابك</button>
     </div></div>
     ${CU.photo ? `<figure class="cup-real">${cupPhoto()}<figcaption>أكواب حراير الورد</figcaption></figure>` : ''}
     ${K.collections.coffee ? `<a class="wide-link" href="#col-coffee"><img src="${esc(K.collections.coffee.items[0].photos[3].src)}" alt="بوكس قهوة الضيافة مع أكوابه" loading="lazy" width="800" height="800"><span><b>عندك جَمعة؟</b><span>بوكس قهوة الضيافة يجي بصنبور ومعه أكوابه «كل ما نسنس»، أبيض أو وردي.</span><em>شوفي البوكس ‹</em></span></a>` : ''}`;
  }
  function sendCup() {
    const min = isoPlus(CU.days), err = $('#cupErr');
    if (!cup.date || cup.date < min) { err.textContent = cup.date ? `نحتاج ${ar(CU.days)} أيام للتجهيز. أقرب موعد ${dayTxt(min)}` : 'اختاري التاريخ'; $('#cupDate').focus(); return; }
    err.textContent = '';
    send([`*طلب أكواب — ${C.STORE_NAME}* ☕🌷`, '', `التصميم: ${by(CU.styles, cup.style).label}`, cup.style === 'heart' ? `الكلمة على القلب: «${phraseOf()}»` : null,
      `لون الكوب: ${by(CU.tones, cup.tone).label}`, `داخل الكوب: ${by(CU.fills, cup.fill).label}`, `العدد: ${cup.qty}${cup.fill === 'both' ? ' (كل واحد كوب ورد ومعه كوب قهوة)' : ''}`, `التاريخ: ${dayTxt(cup.date)}`, cup.notes.trim() ? `ملاحظات: ${cup.notes.trim()}` : null, '',
      `التجهيز ${ar(CU.days)} أيام حسب الموقع. أرجو إرسال السعر وتأكيد الموعد.`].filter(x => x !== null).join('\n'));
  }

  /* ───── رسم السيارة ───── */
  const SHAPE = {
    sedan: { body: 'M40 214c0-22 8-34 30-39l78-15c34-31 62-46 108-46 54 0 86 15 120 46l70 9c26 4 36 16 36 38v14c0 7-5 11-12 11H52c-8 0-12-4-12-11z', glass: 'M172 158c24-20 46-30 78-31v34zM262 127c38 1 62 10 88 32l-88 2z', hood: [[66, 172], [88, 164], [110, 160], [132, 154]], back: [[404, 164], [424, 168], [442, 176]], top: [[200, 126], [250, 113], [300, 117]], grips: [[238, 180], [326, 180]] },
    suv: { body: 'M40 212c0-28 8-42 32-47l66-12 34-52c6-9 14-13 26-13h196c16 0 25 5 31 18l24 52c8 6 13 16 13 30v24c0 7-5 11-12 11H52c-8 0-12-4-12-11z', glass: 'M166 150l28-42c3-4 7-6 12-6h42v50zM260 102h62v50h-62zM334 102h50c8 0 12 2 15 9l16 41h-81z', hood: [[62, 166], [84, 157], [106, 153], [130, 148]], back: [[436, 150], [446, 170], [448, 192]], top: [[214, 88], [290, 86], [366, 88]], grips: [[236, 176], [318, 176]] },
    van: { body: 'M40 212c0-28 6-42 26-50l42-14 42-52c7-9 16-13 28-13h234c20 0 32 8 36 28l12 62c2 10 2 20 2 32v18c0 7-5 11-12 11H52c-8 0-12-4-12-11z', glass: 'M134 146l34-42c4-4 8-6 13-6h37v50zM230 98h86v50h-86zM328 98h80c9 0 14 4 16 12l8 38H328z', hood: [[58, 170], [78, 160], [100, 153], [120, 146]], back: [[450, 130], [456, 156], [458, 184]], top: [[200, 84], [290, 81], [380, 84]], grips: [[232, 176], [330, 176]] }
  };
  function carSvg(s) {
    const t = SHAPE[s.type], paint = by(CA.paints, s.paint).hex, pal = by(K.palettes, s.palette).colors, has = id => s.spots.includes(id);
    const bunch = (pts, r) => pts.map(([x, y], i) => `<use href="#leaf" width="20" height="80" transform="translate(${x - 8} ${y - r * 1.9}) rotate(${i % 2 ? 24 : -24} 10 40) scale(${(r / 26).toFixed(2)})" style="color:#5E7B3A"/><use href="#rose" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" style="color:${pal[i % pal.length]}"/>`).join('');
    const wheel = x => `<circle cx="${x}" cy="226" r="29" fill="#201A1C"/><circle cx="${x}" cy="226" r="18" fill="#C9C4BF"/><circle cx="${x}" cy="226" r="6" fill="#6B6461"/>`;
    return `<svg viewBox="0 0 520 290" class="car3d" role="img" aria-label="رسم سيارة ${esc(by(CA.types, s.type).label)} مزيّنة بورد ${esc(by(K.palettes, s.palette).label)}">
      <ellipse cx="260" cy="254" rx="232" ry="13" fill="#000" opacity=".14"/>
      <path d="${t.body}" fill="${paint}" stroke="#2B1B20" stroke-opacity=".28" stroke-width="2"/><path d="M44 198H480" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="${t.glass}" fill="#3B3F45"/><path d="${t.glass}" fill="#fff" opacity=".14"/>
      <path d="M46 186h20l-4 12H43z" fill="#FFF3CF"/>${wheel(124)}${wheel(396)}
      <g stroke="#000" stroke-opacity=".3" stroke-width="4" stroke-linecap="round">${t.grips.map(([x, y]) => `<path d="M${x} ${y}h18"/>`).join('')}</g>
      ${has('hood') ? `<path d="M52 190C88 168 116 158 ${s.type === 'sedan' ? '164 150' : '152 138'}" fill="none" stroke="${pal[0]}" stroke-width="5" stroke-linecap="round"/>${bunch(t.hood, 17)}` : ''}
      ${has('doors') ? bunch(t.grips.map(([x, y]) => [x + 8, y + 2]), 11) : ''}${has('back') ? bunch(t.back, 15) : ''}${has('roof') ? bunch(t.top, 14) : ''}
     </svg>`;
  }

  /* ───── صفحة السيارات ───── */
  const car = { event: CA.events[0].id, type: 'sedan', paint: 'white', palette: 'burgundy', spots: ['hood', 'doors'], date: '', place: '', notes: '' };
  function renderCars() {
    const min = isoPlus(1);
    $('#carsPage').innerHTML = `<p class="crumb"><a href="#sections">الأقسام</a> ‹ تزيين السيارات</p>
     <div class="studio"><div class="studio-pic wide"><div id="carStage">${carSvg(car)}</div><span class="kind">رسم توضيحي</span></div>
     <div class="studio-bd"><span class="eyebrow">زفّتكم تبدأ من الباب</span><h1>${esc(CA.title)}</h1><p class="muted">${esc(CA.lead)}</p>
      <p class="lead-time"><b>السعر</b><span>${esc(CA.priceNote)}</span></p>
      ${group('وش المناسبة؟', chips('car.event', CA.events, car.event))}
      ${group('نوع السيارة', chips('car.type', CA.types, car.type))}
      ${group('لون السيارة', chips('car.paint', CA.paints, car.paint, o => o.hex))}
      ${group('ألوان الورد', chips('car.palette', K.palettes, car.palette, o => o.colors[0]))}
      ${group('وين نحط الورد؟', CA.spots.map(o => `<button type="button" class="chip" data-sa="car.spots" data-v="${o.id}" aria-pressed="${car.spots.includes(o.id)}">${esc(o.label)}</button>`).join(''))}
      <div class="two"><div class="f"><label for="carDate">تاريخ المناسبة</label><input type="date" id="carDate" min="${min}" value="${esc(car.date)}"><span class="err" id="carErr" role="alert"></span></div>
      <div class="f"><label for="carPlace">الحي <span class="hint">(اختياري)</span></label><input id="carPlace" maxlength="60" value="${esc(car.place)}" placeholder="مثل: أبحر الشمالية"></div></div>
      <div class="f"><label for="carNotes">نوع سيارتك بالضبط وملاحظاتك <span class="hint">(يساعدنا نحدد السعر)</span></label><input id="carNotes" maxlength="200" value="${esc(car.notes)}"></div>
      <button type="button" class="btn" data-sa-send="car"><svg width="18" height="18" aria-hidden="true"><use href="#i-wa"/></svg>اطلبي سعر سيارتك</button>
     </div></div>
     ${CA.photos.length ? `<h2>أفكار لسيارتكم</h2><div class="car-photos">${CA.photos.map(p => `<figure><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"><figcaption>${esc(p.label)}</figcaption></figure>`).join('')}</div>` : ''}`;
  }
  function sendCar() {
    const err = $('#carErr');
    if (!car.date || car.date < isoPlus(1)) { err.textContent = car.date ? 'اختاري تاريخ جاي' : 'اختاري التاريخ'; $('#carDate').focus(); return; }
    err.textContent = '';
    const spots = CA.spots.filter(o => car.spots.includes(o.id)).map(o => o.label).join('، ');
    send([`*طلب تزيين سيارة — ${C.STORE_NAME}* 🚗🌷`, '', `المناسبة: ${by(CA.events, car.event).label}`, `السيارة: ${by(CA.types, car.type).label}، لونها ${by(CA.paints, car.paint).label}`, car.notes.trim() ? `التفاصيل: ${car.notes.trim()}` : null,
      `ألوان الورد: ${by(K.palettes, car.palette).label}`, `مكان الورد: ${spots || 'على ذوقكم'}`, `التاريخ: ${dayTxt(car.date)}`, car.place.trim() ? `الحي: ${car.place.trim()}` : null, '',
      'أرجو إرسال السعر حسب السيارة وتأكيد الموعد. وبرسل لكم صورة السيارة.'].filter(x => x !== null).join('\n'));
  }

  const NOTE = ''; // كانت علامة «صورة توضيحية» فوق الصور، وانشالت بطلب أفنان ٢ يناير
  const cupPhoto = () => `<svg class="cup-photo" viewBox="0 0 844 633" preserveAspectRatio="xMidYMid slice" role="img" aria-label="كوبين قهوة من حراير الورد: كوب عاجي بقلب عنابي مكتوب عليه كل ما نسنس، وكوب عنابي بشعار حراير الورد"><image href="${esc(CU.photo)}" width="844" height="633"/>
     <g fill="#FBF7F1" text-anchor="middle" font-size="19" font-weight="700" opacity=".94"><text x="300" y="376">كل ما</text><text x="300" y="398">نسنس</text></g>
     <g transform="translate(506 318)" style="color:#FBF7F1;--leaf:#C9CF9E" opacity=".92"><use href="#logo" width="74" height="113"/></g><text x="543" y="462" text-anchor="middle" font-size="24" font-weight="700" fill="#FBF7F1" opacity=".92">حراير الورد</text></svg>`;

  /* ───── الرئيسية ───── */
  function home() {
    const H = K.heritage.filter(h => K.bouquets.some(b => b.id === h.id && !b.hidden));
    $('#heritageRail').innerHTML = H.map(h => { const b = by(K.bouquets, h.id), src = b.images?.find(i => i.src)?.src || b.cover || b.image?.src || h.img; return `<a class="her" href="#bouquet-${esc(b.id)}"><span class="her-ph"><img src="${esc(src)}" alt="${esc(b.name)}" loading="lazy"></span><b>${esc(b.name)}</b><span>${esc(h.note)}</span></a>`; }).join('');
    // صورة الأكواب من قوقل فلو، وفوقها شعارنا وعبارتنا الحقيقية كطبقة واضحة (الذكاء يخرّب الكتابة العربية)
    $('#homeCups').innerHTML = CU.photo ? cupPhoto() + NOTE : [{ style: 'heart', phrase: 'كل ما نسنس', tone: 'ivory', fill: 'coffee' }, { style: 'logo', phrase: '', tone: 'burg', fill: 'flowers' }].map(cupSvg).join('');
    $('#homeCar').innerHTML = CA.photos.length ? `<img src="${esc(CA.photos[0].src)}" alt="${esc(CA.photos[0].alt)}" loading="lazy">${NOTE}` : carSvg(car);
  }

  document.addEventListener('click', e => {
    const s = e.target.closest('[data-sa-send]'); if (s) return s.dataset.saSend === 'cup' ? sendCup() : sendCar();
    const b = e.target.closest('[data-sa]'); if (!b) return;
    const [who, key] = b.dataset.sa.split('.'), v = b.dataset.v, o = who === 'cup' ? cup : car;
    if (key === 'spots') { car.spots = car.spots.includes(v) ? car.spots.filter(x => x !== v) : [...car.spots, v]; b.setAttribute('aria-pressed', car.spots.includes(v)); }
    else {
      o[key] = v;
      if (key === 'phrase') { cup.own = ''; $('#cupOwn').value = ''; }
      document.querySelectorAll(`[data-sa="${b.dataset.sa}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      if (key === 'style') $('#cupPhrase').hidden = v === 'logo';
    }
    draw(who);
  });
  const draw = who => who === 'cup' ? $('#cupStage').innerHTML = stage() : $('#carStage').innerHTML = carSvg(car);
  document.addEventListener('input', e => {
    const m = { cupOwn: [cup, 'own'], cupDate: [cup, 'date'], cupNotes: [cup, 'notes'], carDate: [car, 'date'], carPlace: [car, 'place'], carNotes: [car, 'notes'] }[e.target.id]; if (!m) return;
    m[0][m[1]] = e.target.value;
    if (e.target.id === 'cupOwn') { document.querySelectorAll('[data-sa="cup.phrase"]').forEach(x => x.setAttribute('aria-pressed', !cup.own.trim() && x.dataset.v === cup.phrase)); draw('cup'); }
  });
  return { home, view: v => v === 'cups' ? renderCups() : v === 'cars' ? renderCars() : null };
})();
