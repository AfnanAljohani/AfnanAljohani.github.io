/* مكتبة ورد حراير — ٨ أنواع × ١٠ ألوان × ٥ أشكال = ٤٠٠ وردة مرسومة (رسوم أصلية بالكود، مو صور) */
(function () {
  const TYPES = [
    { id: 'rose', label: 'جوري' }, { id: 'tulip', label: 'توليب' }, { id: 'daisy', label: 'أقحوان' }, { id: 'carnation', label: 'قرنفل' },
    { id: 'lily', label: 'ليليام' }, { id: 'sunflower', label: 'دوّار الشمس' }, { id: 'hydrangea', label: 'هيدرانجيا' }, { id: 'lisianthus', label: 'ليسيانثس' }
  ];
  const COLORS = [
    { id: 'red', label: 'أحمر', hex: '#C62839' }, { id: 'burgundy', label: 'عنابي', hex: '#7A1F3D' }, { id: 'pink', label: 'وردي', hex: '#F2AFC2' },
    { id: 'fuchsia', label: 'فوشي', hex: '#C2185B' }, { id: 'white', label: 'أبيض', hex: '#FBF7F1' }, { id: 'yellow', label: 'أصفر', hex: '#F2C230' },
    { id: 'orange', label: 'برتقالي', hex: '#EE8530' }, { id: 'peach', label: 'خوخي', hex: '#F3B08F' }, { id: 'lilac', label: 'ليلكي', hex: '#B39BD0' },
    { id: 'cream', label: 'كريمي', hex: '#EBDDBE' }
  ];
  const SHAPES = [
    { id: 'bud', label: 'برعم' }, { id: 'half', label: 'نص متفتحة' }, { id: 'open', label: 'متفتحة' },
    { id: 'leafy', label: 'مع ورق' }, { id: 'spray', label: 'فرع ثلاثي' }
  ];
  const shade = (hex, k) => { // k<0 أغمق، k>0 أفتح
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
    const f = c => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
    return '#' + [f(r), f(g), f(b)].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join('');
  };
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 360 / n, i)).join('');
  const LINE = '#4A1426';
  // رأس الوردة حول (0,0) بنصف قطر تقريبي ٢٦
  function head(type, c) {
    const d = shade(c, -.28), l = shade(c, .35), white = c === '#FBF7F1', st = white ? ` stroke="#D9C9B8" stroke-width="1"` : '';
    switch (type) {
      case 'rose': return `<circle r="25" fill="${c}"${st}/>${ring(5, a => `<ellipse rx="13" ry="9" cx="0" cy="-13" transform="rotate(${a})" fill="${shade(c, -.08)}"${st}/>`)}<circle r="13" fill="${c}"${st}/><path d="M-7 2 C-8 -8 6 -10 7 -1 C8 6 -3 8 -4 1 C-4 -3 2 -4 2 0" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round"/>`;
      case 'tulip': return `<path d="M-17 12 C-22 -8 -14 -24 -6 -26 C-2 -18 2 -18 6 -26 C14 -24 22 -8 17 12 C10 18 -10 18 -17 12 Z" fill="${c}"${st}/><path d="M-6 -26 C-2 -10 -2 6 0 16 M6 -26 C2 -10 2 6 0 16" fill="none" stroke="${d}" stroke-width="1.6"/><path d="M-17 12 C-12 -4 -8 -14 -6 -26" fill="none" stroke="${l}" stroke-width="2" opacity=".7"/>`;
      case 'daisy': return ring(14, a => `<ellipse rx="5.5" ry="16" cy="-14" transform="rotate(${a})" fill="${c}"${white ? ' stroke="#D9C9B8" stroke-width=".8"' : ''}/>`) + `<circle r="9" fill="${c === '#F2C230' ? '#7A4A1E' : '#E8A33D'}"/><circle r="9" fill="none" stroke="${LINE}" stroke-opacity=".2"/>`;
      case 'carnation': { let p = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 21 : 26; p += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
        let q = ''; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = i % 2 ? 10 : 15; q += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
        return `<path d="${p}Z" fill="${c}"${st}/><path d="${q}Z" fill="${shade(c, -.12)}"${st}/><circle r="5" fill="${d}" opacity=".5"/>`; }
      case 'lily': return ring(6, a => `<path d="M0 0 C-9 -10 -6 -24 0 -30 C6 -24 9 -10 0 0 Z" transform="rotate(${a})" fill="${c}"${st}/><path d="M0 -4 V-24" transform="rotate(${a})" stroke="${d}" stroke-width="1.2"/>`) + ring(6, a => `<path d="M0 0 L0 -13" transform="rotate(${a + 30})" stroke="#5E7B3A" stroke-width="1.2"/><circle cy="-14" r="2.2" transform="rotate(${a + 30})" fill="#9A4B1E"/>`);
      case 'sunflower': return ring(18, a => `<ellipse rx="4.5" ry="13" cy="-19" transform="rotate(${a})" fill="${c}"${white ? ' stroke="#D9C9B8" stroke-width=".8"' : ''}/>`) + `<circle r="12" fill="#5A3A1E"/>${ring(10, a => `<circle cy="-7" r="1.4" transform="rotate(${a})" fill="#8A5A2E"/>`)}`;
      case 'hydrangea': { const pts = [[0, 0], [-12, -6], [12, -6], [0, -14], [-12, 8], [12, 8], [0, 14], [-20, 2], [20, 2], [-7, -22], [7, -22], [-20, -12], [20, -12]];
        return `<circle r="26" fill="${shade(c, -.1)}"${st}/>` + pts.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 23})">${ring(4, a => `<ellipse rx="3.6" ry="5.4" cy="-4.6" transform="rotate(${a})" fill="${i % 3 ? c : l}"${white ? ' stroke="#D9C9B8" stroke-width=".6"' : ''}/>`)}<circle r="1.4" fill="${d}"/></g>`).join(''); }
      case 'lisianthus': return ring(5, a => `<path d="M0 0 C-16 -6 -18 -24 -6 -28 C0 -30 6 -28 6 -28 C18 -24 16 -6 0 0 Z" transform="rotate(${a})" fill="${c}"${st}/>`) + ring(5, a => `<path d="M0 -2 C-4 -10 -2 -18 0 -20" transform="rotate(${a})" fill="none" stroke="${d}" stroke-width="1"/>`) + `<circle r="6" fill="${l}"/><circle r="2.5" fill="#5E7B3A"/>`;
    }
    return '';
  }
  const LEAF = (x, y, rot, s = 1) => `<path d="M0 0 C6 -8 18 -10 26 -4 C18 4 6 4 0 0 Z" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="#6F8F45"/><path d="M0 0 L22 -4" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="#4E6B2E" stroke-width="1"/>`;
  const STEM = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + 4} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="#5E7B3A" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const SEPAL = (x, y, s) => `<path d="M${x - 9 * s} ${y + 14 * s} L${x} ${y + 26 * s} L${x + 9 * s} ${y + 14 * s} L${x + 4 * s} ${y + 20 * s} L${x} ${y + 12 * s} L${x - 4 * s} ${y + 20 * s} Z" fill="#6F8F45"/>`;
  // وردة كاملة بساقها: viewBox 0 0 100 140
  function flower(typeId, shapeId, hex, label) {
    let g = '';
    const at = (x, y, s, t = typeId) => `<g transform="translate(${x} ${y}) scale(${s})">${head(t, hex)}</g>`;
    if (shapeId === 'bud') g = STEM(50, 138, 50, 64) + LEAF(50, 110, -30, .8) + SEPAL(50, 52, .9) + `<g transform="translate(50 56) scale(.42 .55)">${head(typeId, hex)}</g>`;
    if (shapeId === 'half') g = STEM(50, 138, 50, 60) + LEAF(50, 112, -150, .8) + at(50, 52, .7);
    if (shapeId === 'open') g = STEM(50, 138, 50, 62) + at(50, 50, 1);
    if (shapeId === 'leafy') g = STEM(50, 138, 50, 62) + LEAF(50, 120, -25, 1.3) + LEAF(50, 100, -155, 1.2) + LEAF(50, 84, -35, .9) + at(50, 50, .95);
    if (shapeId === 'spray') g = STEM(50, 138, 50, 80) + STEM(50, 92, 26, 52) + STEM(50, 86, 74, 46) + STEM(50, 80, 50, 36) + LEAF(50, 118, -30, .9) + at(26, 50, .5) + at(74, 44, .5) + at(50, 32, .55);
    return `<svg viewBox="0 0 100 140" class="fl-svg" role="img" aria-label="${label}">${g}</svg>`;
  }
  const ALL = [];
  TYPES.forEach(t => COLORS.forEach(c => SHAPES.forEach(s => ALL.push({ id: `${t.id}-${c.id}-${s.id}`, type: t.id, color: c.id, shape: s.id, name: `${t.label} ${c.label}`, shapeLabel: s.label, hex: c.hex }))));
  ALL.forEach((f, i) => f.n = i + 1);
  window.FLOWERS = { TYPES, COLORS, SHAPES, ALL, head, flower, shade, svgFor: f => flower(f.type, f.shape, f.hex, `${f.name} — ${f.shapeLabel}`) };
})();
