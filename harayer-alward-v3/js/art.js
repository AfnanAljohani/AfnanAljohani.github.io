/* رسومات أصلية مولّدة بالكود (SVG) — تُستخدم كصور توضيحية لين تضيفين صور المحل الحقيقية */
(function () {
  function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
  function mix(c, amt) { // amt >0 يفتّح، <0 يغمّق
    const t = amt > 0 ? 255 : 0, a = Math.abs(amt);
    return '#' + hex(c).map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join('');
  }
  let uid = 0;

  // مواقع الورد لكل حجم (x, y, قطر)
  const LAYOUT = {
    s: [[150, 112, 92], [232, 106, 90], [112, 168, 82], [270, 166, 84], [190, 164, 100]],
    m: [[128, 104, 84], [200, 84, 92], [272, 104, 84], [96, 160, 80], [300, 160, 80], [160, 160, 96], [240, 162, 96]],
    l: [[110, 98, 80], [176, 74, 86], [244, 76, 86], [306, 100, 80], [80, 152, 76], [326, 156, 76], [140, 146, 92], [270, 146, 92], [205, 150, 104]],
    xl: [[96, 96, 74], [154, 66, 80], [214, 56, 82], [274, 70, 80], [324, 100, 74], [66, 150, 72], [344, 152, 72], [120, 144, 86], [290, 144, 86], [178, 120, 92], [236, 122, 92], [205, 170, 96]]
  };
  const LEAVES = [[70, 120, -42], [340, 116, 40], [140, 46, -16], [270, 44, 18], [205, 30, 0]];

  function bouquet(opts) {
    const p = opts.colors, w = opts.wrap || '#F4E8DC', size = opts.size || 'm';
    const id = 'bq' + (++uid);
    const ribbon = w === '#2B2326' ? '#E8CFC6' : '#7A2338';
    const ribbonD = mix(ribbon, -0.25), ribbonL = mix(ribbon, 0.25);
    const roses = LAYOUT[size] || LAYOUT.m;
    let leaves = LEAVES.map(([x, y, r]) =>
      `<use href="#leaf" x="${x - 14}" y="${y - 10}" width="28" height="108" transform="rotate(${r} ${x} ${y + 44})" color="${r % 2 ? '#5F6A3A' : '#7E8653'}"/>`).join('');
    let rs = roses.map(([x, y, d], i) =>
      `<use href="#rose" x="${x - d / 2}" y="${y - d / 2}" width="${d}" height="${d}" color="${p[i % p.length]}"/>`).join('');
    return `<svg viewBox="0 0 410 470" role="img" aria-label="${opts.label || 'رسم توضيحي لباقة ورد'}" class="art">
<defs><linearGradient id="${id}w" x1="0" x2="1"><stop offset="0" stop-color="${mix(w, -0.08)}"/><stop offset=".5" stop-color="${mix(w, 0.1)}"/><stop offset="1" stop-color="${mix(w, -0.12)}"/></linearGradient>
<linearGradient id="${id}r" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${ribbon}"/><stop offset=".45" stop-color="${ribbonL}"/><stop offset=".55" stop-color="${ribbon}"/><stop offset="1" stop-color="${ribbonD}"/></linearGradient></defs>
<ellipse cx="205" cy="456" rx="110" ry="10" fill="#2B1B20" opacity=".1"/>
<path d="M58 170 L205 450 L352 170 C300 140 110 140 58 170Z" fill="${mix(w, -0.16)}"/>
${leaves}${rs}
<path d="M48 206 C96 194 136 206 162 228 L205 450Z" fill="url(#${id}w)"/>
<path d="M362 206 C314 194 274 206 248 228 L205 450Z" fill="url(#${id}w)"/>
<path d="M110 226 C150 216 186 220 205 234 C224 220 260 216 300 226 L205 450Z" fill="${mix(w, 0.14)}"/>
<path d="M205 234 L205 450" stroke="${mix(w, -0.25)}" stroke-width="1.2" opacity=".6"/>
<path d="M166 342 C186 350 224 350 244 342 L240 366 C222 373 188 373 170 366Z" fill="url(#${id}r)"/>
<path d="M205 354 C182 326 150 328 152 348 C155 366 184 364 205 354Z" fill="url(#${id}r)"/>
<path d="M205 354 C228 326 260 328 258 348 C255 366 226 364 205 354Z" fill="url(#${id}r)"/>
<path d="M199 358 C192 384 178 404 166 424 L174 421 L175 430 C188 408 200 386 207 360Z" fill="url(#${id}r)"/>
<path d="M211 358 C218 388 232 408 248 426 L241 424 L240 432 C224 412 212 390 203 360Z" fill="${ribbonD}"/>
<ellipse cx="205" cy="355" rx="9" ry="7.5" fill="${ribbonD}"/>
</svg>`;
  }

  // صينية دبش: صناديق مغلفة بشرائط
  function dabsh(pal, label) {
    const [a, b, c] = pal, id = 'db' + (++uid);
    const box = (x, y, w, h, col, rib) => `
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${col}"/>
<rect x="${x}" y="${y}" width="${w}" height="${h * 0.22}" rx="4" fill="${mix(col, -0.08)}"/>
<rect x="${x + w / 2 - 5}" y="${y}" width="10" height="${h}" fill="${rib}"/>
<path d="M${x + w / 2} ${y} c-14 -16 -30 -10 -24 2 c4 8 16 4 24 -2z M${x + w / 2} ${y} c14 -16 30 -10 24 2 c-4 8 -16 4 -24 -2z" fill="${rib}"/>`;
    return `<svg viewBox="0 0 400 300" role="img" aria-label="${label || 'إلهام لتنسيق دبش'}" class="art">
<defs><linearGradient id="${id}t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(c, 0.2)}"/><stop offset="1" stop-color="${mix(c, -0.12)}"/></linearGradient></defs>
<ellipse cx="200" cy="262" rx="176" ry="26" fill="#2B1B20" opacity=".1"/>
<ellipse cx="200" cy="246" rx="172" ry="34" fill="url(#${id}t)"/>
<ellipse cx="200" cy="240" rx="160" ry="28" fill="${mix(c, 0.3)}"/>
${box(66, 150, 96, 84, a, b)}${box(236, 160, 100, 74, b, a)}${box(150, 104, 104, 112, mix(a, 0.12), mix(b, -0.1))}
<use href="#rose" x="70" y="206" width="42" height="42" color="${b}"/><use href="#rose" x="300" y="208" width="38" height="38" color="${a === '#F6F1E7' ? '#E8CFC6' : a}"/>
<use href="#leaf" x="104" y="208" width="12" height="44" transform="rotate(60 110 230)" color="#7E8653"/>
<use href="#leaf" x="286" y="208" width="12" height="44" transform="rotate(-60 292 230)" color="#7E8653"/>
</svg>`;
  }

  window.ART = { bouquet, dabsh, mix };
})();
