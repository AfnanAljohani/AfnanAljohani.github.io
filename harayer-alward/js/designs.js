/* ٢٠٠ تشكيلة باقة مرسومة: ٥ أنواع تغليف × ٨ ألوان × ٥ أحجام — رسوم أصلية بالكود */
(function () {
  const F = window.FLOWERS, K = window.CATALOG;
  const CONTAINERS = [
    { id: 'vase', label: 'فازة سيراميك' }, { id: 'wrap', label: 'مغلّفة بالورق' }, { id: 'box', label: 'بوكس' },
    { id: 'basket', label: 'سلة' }, { id: 'glass', label: 'فازة زجاج طويلة' }
  ];
  const SIZES = [
    { id: 'mini', label: 'صغيرة', n: 7 }, { id: 'mid', label: 'وسط', n: 11 }, { id: 'big', label: 'كبيرة', n: 16 },
    { id: 'lux', label: 'فخمة', n: 23 }, { id: 'tall', label: 'مرتفعة', n: 12 }
  ];
  const FIRST = ['همس', 'نسمة', 'دلال', 'غيمة', 'لمسة', 'سحر', 'رقة', 'بهجة', 'ضحكة', 'حكاية', 'نغمة', 'شروق', 'غروب', 'ندى', 'مطر', 'عطر', 'وهج', 'صفو', 'فجر', 'سهر'];
  const SECOND = ['الورد', 'الحرير', 'جدة', 'الروشان', 'البحر', 'الصباح', 'المساء', 'الربيع', 'القمر', 'الياسمين'];
  const TYPES = F.TYPES.map(t => t.id);
  const WRAPC = { wrap: ['#F4E8DC', '#C9A27E', '#2B2326', '#EBCFC6', '#FBF7F1'], box: ['#7A1F3D', '#2B2326', '#F4E8DC', '#EBCFC6', '#5E7B3A'] };
  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const LEAF = (x, y, r, s) => `<path d="M0 0 C6 -8 18 -10 26 -4 C18 4 6 4 0 0 Z" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="#6F8F45"/>`;
  function container(c, i, cx, base) {
    if (c === 'vase') return `<path d="M${cx - 44} ${base - 58} C${cx - 52} ${base - 20} ${cx - 34} ${base} ${cx - 24} ${base} H${cx + 24} C${cx + 34} ${base} ${cx + 52} ${base - 20} ${cx + 44} ${base - 58} Z" fill="#F7F1E8" stroke="#D9C9B8" stroke-width="1.5"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${cx - 36 + k * 9} ${base - 54} Q${cx - 38 + k * 9.5} ${base - 26} ${cx - 30 + k * 7.5} ${base - 3}" stroke="#E4D6C6" stroke-width="1.2" fill="none"/>`).join('')}<path d="M${cx - 6} ${base - 38} v-8 q6 -6 12 0 v8 z" fill="none" stroke="#7A1F3D" stroke-width="1.4"/>`;
    if (c === 'glass') return `<path d="M${cx - 22} ${base - 80} H${cx + 22} L${cx + 18} ${base} H${cx - 18} Z" fill="#DCEBE6" fill-opacity=".55" stroke="#B9CFC8" stroke-width="1.5"/><path d="M${cx - 18} ${base - 40} H${cx + 18}" stroke="#9CC0B4" stroke-opacity=".6"/>${[-10, -3, 4, 11].map(x => `<path d="M${cx + x} ${base - 2} V${base - 82}" stroke="#5E7B3A" stroke-width="1.6"/>`).join('')}`;
    if (c === 'box') { const col = WRAPC.box[i % 5]; return `<rect x="${cx - 46}" y="${base - 50}" width="92" height="50" rx="6" fill="${col}"/><rect x="${cx - 50}" y="${base - 56}" width="100" height="12" rx="4" fill="${col}" stroke="rgba(0,0,0,.15)"/><path d="M${cx - 50} ${base - 30} H${cx + 50}" stroke="#D8BE8A" stroke-width="3"/>`; }
    if (c === 'basket') return `<path d="M${cx - 48} ${base - 46} H${cx + 48} L${cx + 40} ${base} H${cx - 40} Z" fill="#C9A27E"/>${[0, 1, 2, 3].map(k => `<path d="M${cx - 46 + k * 2} ${base - 38 + k * 11} H${cx + 46 - k * 2}" stroke="#A47E58" stroke-width="2"/>`).join('')}<path d="M${cx - 44} ${base - 46} C${cx - 40} ${base - 150} ${cx + 40} ${base - 150} ${cx + 44} ${base - 46}" fill="none" stroke="#A47E58" stroke-width="4"/>`;
    // wrap: ورق مغلّف مخروطي
    const col = WRAPC.wrap[i % 5];
    return `<path d="M${cx - 66} ${base - 120} L${cx - 8} ${base} L${cx + 8} ${base} L${cx + 66} ${base - 120} L${cx + 30} ${base - 96} L${cx} ${base - 124} L${cx - 30} ${base - 96} Z" fill="${col}" stroke="rgba(0,0,0,.12)"/><path d="M${cx - 18} ${base - 34} q18 10 36 0 M${cx} ${base - 32} l-14 18 M${cx} ${base - 32} l14 18" stroke="#7A1F3D" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  function svg(d) {
    const R = rnd(d.n * 131 + 7), base0 = d.colors && d.colors[0], pal = base0 ? [base0, F.shade(base0, -.12), F.shade(base0, .12)] : (K.palettes.find(p => p.id === d.palette) || K.palettes[0]).colors;
    const size = SIZES.find(s => s.id === d.size), cx = 100, base = 236;
    const domeY = { wrap: 118, glass: 150, basket: 186, box: 182, vase: 178 }[d.container];
    const tall = d.size === 'tall', n = size.n, rw = { mini: 42, mid: 56, big: 68, lux: 80, tall: 50 }[d.size];
    let heads = '', leaves = '';
    for (let k = 0; k < 9; k++) leaves += LEAF(cx + (R() - .5) * rw * 1.6, domeY - R() * rw * .5, (R() * 360) | 0, .9);
    const pts = [];
    for (let k = 0; k < n; k++) {
      const a = Math.PI + (k + .5) / n * Math.PI + (R() - .5) * .25, rr = rw * Math.sqrt(.2 + R() * .8);
      pts.push([cx + Math.cos(a) * rr * 1.05, domeY + Math.sin(a) * rr * (tall ? 1.7 : .9) + 6]);
    }
    pts.sort((p1, p2) => p1[1] - p2[1]);
    pts.forEach(([x, y], k) => {
      const t = d.types[k % d.types.length], c = pal[k % pal.length], s = (d.size === 'lux' ? .5 : d.size === 'mini' ? .62 : .58) * (.85 + R() * .3);
      heads += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})">${F.head(t, c)}</g>`;
    });
    const back = d.container === 'basket' ? container('basket', d.n, cx, base) : '';
    return `<svg viewBox="0 0 200 240" class="dz-svg" role="img" aria-label="رسم تشكيلة ${d.name}">${back}${leaves}${heads}${d.container === 'basket' ? '' : container(d.container, d.n, cx, base)}</svg>`;
  }
  const ALL = [];
  let i = 0;
  CONTAINERS.forEach(c => K.palettes.forEach(p => SIZES.forEach(s => {
    const R = rnd(i * 17 + 3), t1 = TYPES[(i * 3) % 8], t2 = TYPES[(i * 5 + 2) % 8], t3 = TYPES[(i * 7 + 5) % 8];
    ALL.push({ n: i + 1, id: 'dz' + (i + 1), name: `${FIRST[i % 20]} ${SECOND[Math.floor(i / 20) % 10]}`, container: c.id, containerLabel: c.label, palette: p.id, size: s.id, sizeLabel: s.label, types: R() > .5 ? [t1, t2, t3] : [t1, t2] });
    i++;
  })));
  window.DESIGNS = { ALL, CONTAINERS, SIZES, svg };
})();
